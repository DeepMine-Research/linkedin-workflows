# Migrate from HarvestAPI LinkedIn Actors

These examples use the exact input field names of the linked Actors. Choose the matching [converter source name](README.md) and replace the Actor slug in your integration.

## Profile details

Switch from [HarvestAPI Profile Scraper](https://apify.com/harvestapi/linkedin-profile-scraper/input-schema) to [DeepMine Profile Scraper](https://apify.com/deepmine/linkedin-profile-scraper/input-schema).

Before:

```json
{
  "profileScraperMode": "Profile details no email ($4 per 1k)",
  "queries": ["https://www.linkedin.com/in/williamhgates/"],
  "publicIdentifiers": ["satyanadella"]
}
```

After:

```json
{
  "profileUrls": ["satyanadella", "https://www.linkedin.com/in/williamhgates/"]
}
```

The converter combines `urls`, `publicIdentifiers` and `queries`. Public identifiers are the parts after `/in/`. Resolve opaque `profileIds` to public URLs first. Email search has no direct equivalent. Validate the profile identity, current role, and any optional sections your downstream workflow needs.

## Company details

Switch from [HarvestAPI Company Details](https://apify.com/harvestapi/linkedin-company/input-schema) to [DeepMine Company Scraper](https://apify.com/deepmine/linkedin-company-scraper/input-schema).

Before:

```json
{
  "companies": ["https://www.linkedin.com/company/microsoft/"],
  "searches": ["Google"]
}
```

After:

```json
{
  "companies": ["https://www.linkedin.com/company/microsoft/"],
  "searchKeywords": ["Google"]
}
```

`searchKeywords` runs a keyword search and can return multiple companies. Use a confirmed company URL when you need a specific match. Review the current company result and any optional website contact events before migrating.

## Profile posts

Switch from [HarvestAPI Profile Posts](https://apify.com/harvestapi/linkedin-profile-posts/input-schema) to [DeepMine Profile Posts](https://apify.com/deepmine/linkedin-profile-posts/input-schema).

Before:

```json
{
  "targetUrls": ["https://www.linkedin.com/in/satyanadella/"],
  "maxPosts": 5,
  "postedLimit": "week",
  "includeReposts": false
}
```

After:

```json
{
  "profileUrls": ["https://www.linkedin.com/in/satyanadella/"],
  "maxPosts": 5,
  "postedLimit": "week",
  "includeReposts": false
}
```

The converter accepts profile URLs only. Use [Company Posts](https://apify.com/deepmine/linkedin-company-posts/input-schema) for company feeds or [Post Scraper](https://apify.com/deepmine/linkedin-post-scraper/input-schema) for individual post links. Review absolute date cutoffs, quote filters, regional settings, comment scraping and reaction scraping separately. For larger historical requests, coverage depends on what is public and what the archive has indexed.

## Compare published prices

USD per 1,000 delivered base results. DeepMine prices checked December 15, 2026; HarvestAPI prices as of December 2, 2026. Check current prices before switching.

| Base result | HarvestAPI Bronze | DeepMine Bronze | HarvestAPI Diamond | DeepMine Diamond |
| --- | ---: | ---: | ---: | ---: |
| [Profile details](https://apify.com/harvestapi/linkedin-profile-scraper/pricing), without email | $4.00 | $1.29 | $2.20 | $0.99 |
| [Company details](https://apify.com/harvestapi/linkedin-company/pricing) | $4.00 | $1.39 | $1.20 | $0.99 |
| [Profile posts](https://apify.com/harvestapi/linkedin-profile-posts/pricing) | $2.00 | $0.59 | $0.80 | $0.49 |

HarvestAPI publishes a separate $10 per 1,000 profile details with email rate. Neither profile detail listing shows a start charge. HarvestAPI lists start events for company details and profile posts, and separate reaction, comment and empty-result charges for profile posts. DeepMine company details can charge one company event for a completed run with no results, and website contacts are an optional event. See the DeepMine Store pricing for [profiles](https://apify.com/deepmine/linkedin-profile-scraper/pricing), [companies](https://apify.com/deepmine/linkedin-company-scraper/pricing), and [posts](https://apify.com/deepmine/linkedin-profile-posts/pricing).
