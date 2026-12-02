"""Convert supported Actor inputs locally. No network access or dependencies."""

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit


PROFILE = "harvestapi/linkedin-profile-scraper"
COMPANY = "harvestapi/linkedin-company"
POSTS = "harvestapi/linkedin-profile-posts"
JOBS = "curious_coder/linkedin-jobs-scraper"
TARGETS = {
    PROFILE: "deepmine/linkedin-profile-scraper",
    COMPANY: "deepmine/linkedin-company-scraper",
    POSTS: "deepmine/linkedin-profile-posts",
    JOBS: "deepmine/linkedin-jobs-search",
}
NO_EMAIL = "Profile details no email ($4 per 1k)"
IDENTIFIER = r"[A-Za-z0-9_.%\-]+"
HOST = r"(?:[A-Za-z]{2,3}\.)?linkedin\.com"
JOB_DATES = ("anyTime", "past24Hours", "pastWeek", "pastMonth")
POST_DATES = ("any", "1h", "24h", "week", "month", "3months", "6months", "year")
JOB_URL_KEYS = set("keywords location geoId f_C f_TPR f_AL f_EA distance f_WT position pageNum".split())


def allowed(data, names):
    if set(data).difference(names.split()):
        raise ValueError("Input has unsupported fields. See the migration guide.")


def string(value, key):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{key} must be a non-empty string.")
    return value.strip()


def strings(data, key):
    values = data.get(key, [])
    if not isinstance(values, list):
        raise ValueError(f"{key} must be an array of strings.")
    return [string(value, key) for value in values]


def boolean(data, key, default):
    value = data.get(key, default)
    if type(value) is not bool:
        raise ValueError(f"{key} must be a boolean.")
    return value


def integer(value, key, low, high=2**53 - 1):
    if type(value) not in (int, float) or not low <= value <= high or value % 1:
        raise ValueError(f"{key} must be an integer from {low} to {high}.")
    return int(value)


def choice(value, key, choices):
    if value not in choices:
        raise ValueError(f"{key} has an unsupported value.")
    return value


def linkedin_page(value, path):
    return re.fullmatch(rf"https://{HOST}/{path}/{IDENTIFIER}/?(?:[?#][^\s]*)?", value, re.I)


def convert_profile(data):
    allowed(data, "profileScraperMode queries urls publicIdentifiers profileIds")
    if data.get("profileScraperMode", NO_EMAIL) != NO_EMAIL or strings(data, "profileIds"):
        raise ValueError("Email lookup and opaque profile IDs have no direct equivalent.")
    urls = strings(data, "urls")
    identifiers = strings(data, "publicIdentifiers")
    queries = strings(data, "queries")
    if (any(not linkedin_page(url, "in") for url in urls)
            or any(not re.fullmatch(IDENTIFIER, value) for value in identifiers)
            or any(not linkedin_page(value, "in") and not re.fullmatch(IDENTIFIER, value) for value in queries)):
        raise ValueError("Use LinkedIn /in/ URLs or public identifiers.")
    profiles = list(dict.fromkeys(urls + identifiers + queries))
    if not profiles:
        raise ValueError("Provide at least one profile URL or public identifier.")
    return {"profileUrls": profiles}


def convert_company(data):
    allowed(data, "companies searches")
    companies = strings(data, "companies")
    keywords = strings(data, "searches")
    if any(not linkedin_page(url, "company") for url in companies):
        raise ValueError("companies must contain LinkedIn /company/ URLs.")
    if not companies and not keywords:
        raise ValueError("Provide at least one company URL or search term.")
    return {**({"companies": companies} if companies else {}),
            **({"searchKeywords": keywords} if keywords else {})}


def convert_posts(data):
    allowed(data, "targetUrls maxPosts postedLimit includeReposts includeQuotePosts scrapeReactions scrapeComments contextCountry")
    if (not boolean(data, "includeQuotePosts", True)
            or boolean(data, "scrapeReactions", False)
            or boolean(data, "scrapeComments", False)
            or data.get("contextCountry", "any") != "any"):
        raise ValueError("Quote suppression, reactions, comments and regional context do not map.")
    urls = strings(data, "targetUrls")
    if not urls or any(not linkedin_page(url, "in") for url in urls):
        raise ValueError("Use one or more LinkedIn /in/ URLs for profile posts.")
    return {
        "profileUrls": urls,
        "maxPosts": integer(data.get("maxPosts", 10), "maxPosts", 0, 100_000),
        "postedLimit": choice(data.get("postedLimit", "any"), "postedLimit", POST_DATES),
        "includeReposts": boolean(data, "includeReposts", True),
    }


def validate_jobs_url(value):
    if not re.fullmatch(rf"https://{HOST}/jobs/(?:search|search-results)/?\?[^\s#]+", value, re.I):
        raise ValueError("urls must contain public LinkedIn job search URLs.")
    pairs = parse_qsl(urlsplit(value).query, keep_blank_values=True)
    params = dict(pairs)
    if len(params) != len(pairs) or set(params).difference(JOB_URL_KEYS):
        raise ValueError("Job search URL has unsupported or duplicate parameters.")
    if not any(params.get(key, "").strip() for key in ("keywords", "location", "geoId", "f_C")):
        raise ValueError("Each job search URL needs a keyword, location, geoId or company.")
    patterns = {"geoId": r"[0-9]{1,12}", "f_C": r"[0-9]{1,12}(?:,[0-9]{1,12})*",
                "f_TPR": r"r[0-9]{2,9}", "f_WT": r"[123](?:,[123])*",
                "f_AL": "true|false", "f_EA": "true|false", "distance": r"[0-9]{1,3}(?:\.0)?"}
    if any(key in params and not re.fullmatch(pattern, params[key]) for key, pattern in patterns.items()):
        raise ValueError("Job search URL has an invalid filter value.")
    if "f_TPR" in params and int(params["f_TPR"][1:]) < 60:
        raise ValueError("Job search URL time window must be at least 60 seconds.")


def convert_jobs(data):
    allowed(data, "urls keywords location geoId distance datePosted companyIds under10Applicants autoConvertToAiSearch scrapeCompany limitPerSource splitByLocation splitCountry")
    if boolean(data, "splitByLocation", False) or "splitCountry" in data:
        raise ValueError("City splitting has no direct equivalent.")
    boolean(data, "autoConvertToAiSearch", True)
    urls = strings(data, "urls")
    output = {
        "maxResults": integer(data.get("limitPerSource", 1000), "limitPerSource", 1),
        "includeDetails": True,
        "includeCompanyDetails": boolean(data, "scrapeCompany", True),
    }
    if urls:
        for url in urls:
            validate_jobs_url(url)
        return {"searchUrls": urls, **output}
    for key in ("keywords", "location", "geoId"):
        if key in data and data[key] != "":
            output[key] = string(data[key], key)
    if "geoId" in output and not re.fullmatch(r"[0-9]{1,12}", output["geoId"]):
        raise ValueError("geoId must be numeric.")
    companies = strings(data, "companyIds")
    if any(not re.fullmatch(r"[0-9]{1,12}", company) for company in companies):
        raise ValueError("companyIds must contain numeric ID strings.")
    if companies:
        output["companies"] = companies
    if not any(key in output for key in ("keywords", "location", "geoId", "companies")):
        raise ValueError("Provide a job search URL, keyword, location, geoId or company.")
    if "distance" in data:
        output["distance"] = integer(data["distance"], "distance", 1, 100)
    output["under10Applicants"] = boolean(data, "under10Applicants", False)
    output["postedWithin"] = choice(data.get("datePosted", "anyTime"), "datePosted", JOB_DATES)
    return output


CONVERTERS = {PROFILE: convert_profile, COMPANY: convert_company, POSTS: convert_posts, JOBS: convert_jobs}


def convert(source, data):
    if source not in CONVERTERS:
        raise ValueError("Unsupported source Actor.")
    if not isinstance(data, dict):
        raise ValueError("Input must be a JSON object.")
    return CONVERTERS[source](data)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", choices=TARGETS)
    parser.add_argument("file", help="JSON input file, or - for standard input")
    args = parser.parse_args()
    try:
        raw = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8")
        output = convert(args.source, json.loads(raw))
    except (OSError, UnicodeError, json.JSONDecodeError):
        parser.exit(2, "Could not read a valid JSON input.\n")
    except ValueError as error:
        parser.exit(2, f"{error}\n")
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
