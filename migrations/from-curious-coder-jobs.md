# Migrate from Curious Coder LinkedIn Jobs Scraper

Switch from [Curious Coder LinkedIn Jobs Scraper](https://apify.com/curious_coder/linkedin-jobs-scraper/input-schema) to [DeepMine LinkedIn Jobs Search](https://apify.com/deepmine/linkedin-jobs-search/input-schema). Use `curious_coder/linkedin-jobs-scraper` as the source argument to the [converter](README.md).

## Keyword and location search

Before:

```json
{
  "keywords": "data engineer",
  "location": "London, United Kingdom",
  "geoId": "102257491",
  "distance": 25,
  "datePosted": "pastWeek",
  "companyIds": ["1441"],
  "under10Applicants": true,
  "limitPerSource": 25,
  "scrapeCompany": false
}
```

After:

```json
{
  "keywords": "data engineer",
  "location": "London, United Kingdom",
  "geoId": "102257491",
  "distance": 25,
  "postedWithin": "pastWeek",
  "companies": ["1441"],
  "under10Applicants": true,
  "maxResults": 25,
  "includeDetails": true,
  "includeCompanyDetails": false
}
```

`geoId` takes precedence over location. The converter turns on job page details and maps `scrapeCompany` to `includeCompanyDetails`. It uses the source defaults of any time and company details enabled when those inputs are omitted, with a cap of 1,000 jobs per search when no limit is given. Set a smaller limit and a run budget for your first comparison.

## Search by URL

Before:

```json
{
  "urls": ["https://www.linkedin.com/jobs/search/?keywords=data%20engineer&geoId=102257491&f_TPR=r86400"],
  "autoConvertToAiSearch": false,
  "limitPerSource": 10,
  "scrapeCompany": false
}
```

After:

```json
{
  "searchUrls": ["https://www.linkedin.com/jobs/search/?keywords=data%20engineer&geoId=102257491&f_TPR=r86400"],
  "maxResults": 10,
  "includeDetails": true,
  "includeCompanyDetails": false
}
```

When URLs are supplied, the converter follows the source's precedence and uses the filters in the URLs instead of the separate search fields. It preserves supported search URLs without AI rewriting. The URL needs a keyword, location, geo ID or company filter. Copy simple public search URLs; if a URL carries unsupported filters or tracking fields, review them before converting. Job type and experience filters can be set with DeepMine's `employmentTypes` and `experienceLevels` inputs. City splitting requires separate searches. Distances of 0 or more than 100 miles in the scalar input need a manual decision.

## Price comparison

At Bronze as of December 2, 2026, [Curious Coder](https://apify.com/curious_coder/linkedin-jobs-scraper/pricing) listed $1.00 per 1,000 job rows, plus a $0.00005 start event per GB with a one-event minimum. [DeepMine Jobs Search](https://apify.com/deepmine/linkedin-jobs-search/pricing) listed $0.28 per 1,000 job rows with no start event, plus $0.05 per 1,000 job detail events and $0.05 per 1,000 company detail events. The examples enable job details, for $0.33 if 1,000 job rows and all 1,000 job detail events are delivered. Rate tiers and field coverage can differ, so compare both at the same settings and inspect returned columns before changing your workflow.
