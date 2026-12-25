# LinkedIn Workflows

## Switch from Curious Coder or HarvestAPI in 10 seconds

**From $0.049/1K LinkedIn jobs, all-in, $0 start, no login. 18x cheaper than the most used LinkedIn jobs scraper on Apify.** Across the five jobs below the gap is 3x to 26x. For the first row, change one Actor ID and keep your input:

```diff
- run = client.actor("curious_coder/linkedin-jobs-scraper").call(run_input=run_input)
+ run = client.actor("deepmine/linkedin-jobs-search").call(run_input=run_input)
```

| Job | You use today | Preternix Actor | Starter | Business | Cheaper |
| --- | --- | --- | ---: | ---: | ---: |
| Jobs | `curious_coder/linkedin-jobs-scraper` | [`deepmine/linkedin-jobs-search`](https://apify.com/deepmine/linkedin-jobs-search) | $1.00 to **$0.055** | $1.00 to **$0.049** | **18x** |
| Profiles | `harvestapi/linkedin-profile-scraper` | [`deepmine/linkedin-profile-scraper`](https://apify.com/deepmine/linkedin-profile-scraper) | $4.00 to **$0.29** | $3.20 to **$0.29** | **11x** |
| Companies | `harvestapi/linkedin-company` | [`deepmine/linkedin-company-scraper`](https://apify.com/deepmine/linkedin-company-scraper) | $4.00 to **$0.25** | $2.50 to **$0.20** | **12x** |
| People search, full profiles | `harvestapi/linkedin-profile-search` | [`deepmine/linkedin-people-search`](https://apify.com/deepmine/linkedin-people-search) | $4.00 to **$0.15** | $3.20 to **$0.12** | **26x** |
| Posts of a profile | `harvestapi/linkedin-profile-posts` | [`deepmine/linkedin-profile-posts`](https://apify.com/deepmine/linkedin-profile-posts) | $2.00 to **$0.59** | $1.50 to **$0.49** | **3x** |

USD per 1,000 results, Apify Store list prices checked December 24, 2026. "Cheaper" is the smallest gap over the Free, Starter, Scale and Business plans, rounded down. Start fees and add-ons of the other Actors are left out. HarvestAPI's people search also charges for each search page.

**Input mapping, first row:** `urls`, `keywords`, `location`, `geoId`, `distance`, `datePosted`, `companyIds`, `scrapeCompany` and `limitPerSource` are read as they are. Job details and company details are in the price. `autoConvertToAiSearch` has no match here and is skipped.

What you pay on each plan, with a $0 start fee:

| Preternix price per 1,000 | Free | Starter | Scale | Business |
| --- | ---: | ---: | ---: | ---: |
| `deepmine/linkedin-jobs-search` (LinkedIn jobs) | $0.055 | $0.055 | $0.052 | $0.049 |
| `deepmine/linkedin-profile-scraper` (profiles) | $0.29 | $0.29 | $0.29 | $0.29 |
| `deepmine/linkedin-company-scraper` (companies) | $0.25 | $0.25 | $0.22 | $0.20 |
| `deepmine/linkedin-people-search` (people) | $0.15 | $0.15 | $0.12 | $0.12 |
| `deepmine/linkedin-profile-posts` (posts) | $0.59 | $0.59 | $0.55 | $0.49 |

You need an Apify account and token to run the Actors. The other rows can use different field names, so check the [input guides](migrations/README.md) before you switch them.

**Ready to import:** [n8n](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/n8n/linkedin-jobs.json), [Make](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/make/linkedin-jobs.json) and [MCP](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/mcp/linkedin-jobs.json) files for this job, the [switch guide](https://preternix.com/switch/linkedin/) on [preternix.com](https://preternix.com), or [all templates](https://preternix.com/templates/).

Search public LinkedIn jobs, build a list of companies that are hiring, and track new posts from people and companies. This kit includes [input converters](migrations/), two [n8n templates](#import-an-n8n-workflow), Python and Node.js quickstarts, and an [Apify MCP configuration](mcp/server.json).

> **Running 100k+ rows a month?** Email [enterprise@preternix.com](mailto:enterprise@preternix.com) for a free 1,000-row side-by-side test and a Business plan cost projection.

### Switch from Valig, Lergassy, ScrapeVerse or Automation Lab in 10 seconds

Change the Actor ID the same way. The last column says what happens to a saved input.

<!-- price-sync: ignore -->
| Job | You use today | Change to | Starter | Business | Cheaper | Your input |
| --- | --- | --- | ---: | ---: | ---: | --- |
| Company search, full details | `harvestapi/linkedin-company-search` | [`deepmine/linkedin-company-search`](https://apify.com/deepmine/linkedin-company-search) | $4.00 to **$0.69** | $2.50 to **$0.49** | **5x** | `searchQuery` and `industryIds` are read as they are. Always send a `searchQuery`, and use a city in `locations`, not a country |
| Company employees, basic profile | `harvestapi/linkedin-company-employees` | [`deepmine/linkedin-company-employees`](https://apify.com/deepmine/linkedin-company-employees) | $3.00 to **$0.95** | $1.50 to **$0.65** | **2.3x** | `companies`, `jobTitles` and `locations` are read as they are |
| Company posts | `harvestapi/linkedin-company-posts` | [`deepmine/linkedin-company-posts`](https://apify.com/deepmine/linkedin-company-posts) | $2.00 to **$0.35** | $1.50 to **$0.25** | **5x** | `targetUrls`, `maxPosts` and `postedLimit` are read as they are |
| Post search | `harvestapi/linkedin-post-search` | [`deepmine/linkedin-post-search`](https://apify.com/deepmine/linkedin-post-search) | $2.00 to **$0.25** | $1.50 to **$0.23** | **6x** | `searchQueries`, `postedLimit` and `sortBy` are read as they are |
| LinkedIn jobs by keyword | `valig/linkedin-jobs-scraper` | [`deepmine/linkedin-jobs-search`](https://apify.com/deepmine/linkedin-jobs-search) | $0.36 to **$0.055** | $0.28 to **$0.049** | **5x** | `keywords`, `location`, `datePosted`, `companyName`, `limit` and 7 more are read as they are |
| LinkedIn jobs at companies you name | `valig/linkedin-jobs-scraper` | [`deepmine/linkedin-company-jobs-scraper`](https://apify.com/deepmine/linkedin-company-jobs-scraper) | $0.36 to **$0.16** | $0.28 to **$0.12** | **2.2x** | Put the names or IDs from `companyName` and `companyId` into `companies`. `limit` keeps its name |
| LinkedIn profiles | `lergassy/linkedin-profile-scraper` | [`deepmine/linkedin-profile-scraper`](https://apify.com/deepmine/linkedin-profile-scraper) | $3.00 to **$0.29** | $3.00 to **$0.29** | **10x** | `profileUrls` keeps its name |
| LinkedIn jobs at companies you name | `curious_coder/linkedin-jobs-scraper` | [`deepmine/linkedin-company-jobs-scraper`](https://apify.com/deepmine/linkedin-company-jobs-scraper) | $1.00 to **$0.16** | $1.00 to **$0.12** | **6x** | `companyIds` is read as it is. Or put company links in `companies` |
| LinkedIn job details by link | `curious_coder/linkedin-jobs-scraper` | [`deepmine/linkedin-job-details-scraper`](https://apify.com/deepmine/linkedin-job-details-scraper) | $1.00 to **$0.15** | $1.00 to **$0.115** | **6x** | Paste job links or IDs into `jobUrls` |
| Company profiles, lowest price | `scrapeverse/linkedin-company-profile-scraper` | [`deepmine/linkedin-company-scraper`](https://apify.com/deepmine/linkedin-company-scraper) | $1.20 to **$0.25** | $1.20 to **$0.20** | **4x** | Put your links in `companies` |
| Company profiles, funding and open jobs | `scrapeverse/linkedin-company-profile-scraper` | [`deepmine/linkedin-company-pages`](https://apify.com/deepmine/linkedin-company-pages) | $1.20 to **$0.40** | $1.20 to **$0.29** | **3x** | `urls` is read as it is |
| LinkedIn company employees | `automation-lab/linkedin-company-employees-scraper` | [`deepmine/linkedin-company-employees`](https://apify.com/deepmine/linkedin-company-employees) | $3.50 to **$0.95** | $2.80 to **$0.65** | **3x** | Use our field names: `companies`, `jobTitles` and `locations` |
| LinkedIn company posts | `automation-lab/linkedin-company-posts-scraper` | [`deepmine/linkedin-company-posts`](https://apify.com/deepmine/linkedin-company-posts) | $0.90 to **$0.35** | $0.50 to **$0.25** | **2x** | Use our field names: `companies` and `maxPostsPerCompany` |

USD per 1,000 results, Apify Store list prices checked December 24, 2026. "Cheaper" is the smallest gap over the Free, Starter, Scale and Business plans, rounded down. Start fees and add-ons of the other Actors are left out. From January 2, 2027, the Apify Store record of `automation-lab/linkedin-company-employees-scraper` shows $8.00 on Free, $8.00 on Starter, $7.20 on Scale and $6.40 on Business per 1,000 employees. Compare a small run with the columns your code reads before you move a schedule.

## Copy-paste quickstart

<!-- price-sync: actor=deepmine/linkedin-jobs-search -->
**Price, checked December 24, 2026:** [LinkedIn Jobs Scraper](https://apify.com/deepmine/linkedin-jobs-search) costs $0.055 on Free and $0.049 on Business per 1,000 jobs, with no start fee.

Each snippet runs it by its permanent Actor ID, `0IXbIKrdAJaQ1rQVM`, which stays the same even if the Actor is renamed. `maxTotalChargeUsd` stops the run at $0.05, well above what this small test costs.

Copy your `APIFY_TOKEN` from the [Apify integrations settings](https://console.apify.com/settings/integrations) first.

**Python** (`pip install "apify-client>=2.5"`)

```python
import os
from decimal import Decimal

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])
run = client.actor("0IXbIKrdAJaQ1rQVM").call(  # LinkedIn Jobs Scraper
    run_input={
        "keywords": "data analyst",
        "location": "United States",
        "postedWithin": "past24Hours",
        "maxResults": 10,
    },
    max_total_charge_usd=Decimal("0.05"),
)
if not isinstance(run, dict):  # apify-client 3 returns an object
    run = {"defaultDatasetId": run.default_dataset_id}
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item)
```

**Node.js or TypeScript** (`npm install apify-client`, save as `quickstart.mjs` or `quickstart.mts`)

```typescript
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
const run = await client.actor('0IXbIKrdAJaQ1rQVM').call( // LinkedIn Jobs Scraper
  {
    keywords: 'data analyst',
    location: 'United States',
    postedWithin: 'past24Hours',
    maxResults: 10,
  },
  { maxTotalChargeUsd: 0.05 },
);
const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(items);
```

**cURL** (waits for the run, then prints the dataset as JSON)

```bash
curl -sS -X POST "https://api.apify.com/v2/acts/0IXbIKrdAJaQ1rQVM/run-sync-get-dataset-items?maxTotalChargeUsd=0.05" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"keywords":"data analyst","location":"United States","postedWithin":"past24Hours","maxResults":10}'
```

**n8n** (copy the block, click the canvas, press Ctrl+V)

```json
{
  "nodes": [
    {
      "parameters": {
        "method": "POST",
        "url": "https://api.apify.com/v2/acts/0IXbIKrdAJaQ1rQVM/run-sync-get-dataset-items?maxTotalChargeUsd=0.05",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpBearerAuth",
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "{\"keywords\":\"data analyst\",\"location\":\"United States\",\"postedWithin\":\"past24Hours\",\"maxResults\":10}",
        "options": {
          "timeout": 310000
        }
      },
      "id": "eb8e0c9f-bd0b-5698-a694-bf3b34b5e84b",
      "name": "LinkedIn Jobs Scraper",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.2,
      "position": [
        0,
        0
      ]
    }
  ],
  "connections": {}
}
```

Open the node and create a **Bearer Auth** credential with your Apify token. Every result row becomes one n8n item.

**Make** (add the **HTTP** app, module **Make a request**)

| Setting | Value |
| --- | --- |
| URL | `https://api.apify.com/v2/acts/0IXbIKrdAJaQ1rQVM/run-sync-get-dataset-items?maxTotalChargeUsd=0.05` |
| Method | `POST` |
| Header | Name `Authorization`, value `Bearer YOUR_APIFY_TOKEN` |
| Body type | `Raw`, content type `JSON (application/json)` |
| Request content | `{"keywords":"data analyst","location":"United States","postedWithin":"past24Hours","maxResults":10}` |
| Parse response | `Yes` |
| Timeout | `300` |

Add an **Iterator** on `Data` to get one bundle per row. The n8n node and the Make module wait up to 5 minutes. For longer runs, start the run with `/runs` and read its dataset when it has finished.

**Claude, Cursor and other MCP clients** (sign in to Apify when asked)

```json
{
  "mcpServers": {
    "apify-linkedin-jobs-search": {
      "type": "http",
      "url": "https://mcp.apify.com/?tools=call-actor,deepmine/linkedin-jobs-search"
    }
  }
}
```

`call-actor` is the tool that accepts a spend cap, so ask your assistant to cap the run at $0.05.

Ready inputs in [examples/presets](examples/presets), each checked against the Actor's input schema on December 24, 2026:

- [`quickstart.json`](examples/presets/quickstart.json): the input above, 10 US data analyst jobs from the last 24 hours.
- [`remote-engineering-jobs.json`](examples/presets/remote-engineering-jobs.json): 50 remote backend jobs from the last week.
- [`hiring-companies-london.json`](examples/presets/hiring-companies-london.json): 25 London sales jobs with company details.

The same ID is on the Actor's **API** tab in Apify Console. The name `deepmine/linkedin-jobs-search` works too (`deepmine~linkedin-jobs-search` in REST URLs).

## Choose a LinkedIn Actor

The input keys below are starting points. Open the linked Store input schema for the full set of fields and limits.

| Actor | When to use it | Start with |
| --- | --- | --- |
| [Jobs Search](https://apify.com/deepmine/linkedin-jobs-search/input-schema) | Search by title, skill, location or company, keep only jobs new since the last run, or reuse job search URLs | `keywords`, `location`, `postedWithin`, `companies`, `monitorName`, `maxResults`, or `searchUrls` |
| [Job Details Scraper](https://apify.com/deepmine/linkedin-job-details-scraper/input-schema) | Read individual job listings by URL or ID | `jobUrls`, `maxJobs` |
| [Hiring Leads](https://apify.com/deepmine/linkedin-hiring-leads/input-schema) | Find companies with multiple open roles in a region | `keywords`, `location`, `minOpenRoles`, `maxCompanies` |
| [People Search](https://apify.com/deepmine/linkedin-people-search/input-schema) | Discover public profiles by role, location or employer | `title`, `location`, `company`, `maxResults` |
| [Profile Scraper](https://apify.com/deepmine/linkedin-profile-scraper/input-schema) | Read known public profiles | `profileUrls`, `maxProfiles` |
| [Profile Finder](https://apify.com/deepmine/linkedin-profile-finder/input-schema) | Match names and optional employer, title, school or location hints to profiles | `people` or `csv`, plus `location` and `includeProfile` |
| [Company Scraper](https://apify.com/deepmine/linkedin-company-scraper/input-schema) | Read company details from a URL, name or domain | `companies`, `maxCompanies` |
| [Company Search](https://apify.com/deepmine/linkedin-company-search/input-schema) | Discover companies by keyword and location | `searchKeywords`, `searchLocation`, `maxResultsPerSearch` |
| [Company Pages](https://apify.com/deepmine/linkedin-company-pages/input-schema) | Collect LinkedIn company pages | `companies`, `maxCompanies` |
| [Company Employees](https://apify.com/deepmine/linkedin-company-employees/input-schema) | Find people listed at a company | `companies`, `title`, `maxResults` |
| [Company Data Enrichment](https://apify.com/deepmine/company-data-enrichment/input-schema) | Add optional company facts to a list of businesses | `companies`, `includeFunding`, `includeRecentJobs` |
| [Post Scraper](https://apify.com/deepmine/linkedin-post-scraper/input-schema) | Read specific public posts | `postUrls`, `includeComments` |
| [Profile Posts](https://apify.com/deepmine/linkedin-profile-posts/input-schema) | Read a person's public posts, or schedule it with `postedLimit: "24h"` as a daily watch | `profileUrls`, `maxPosts`, `postedLimit` |
| [Company Posts](https://apify.com/deepmine/linkedin-company-posts/input-schema) | Read posts from known company pages | `companies`, `maxPostsPerCompany`, `postedLimit` |
| [Ad Library](https://apify.com/deepmine/linkedin-ad-library/input-schema) | Search public ads by advertiser, keyword or payer | `searchTerms`, `searchType`, `countries`, `maxAdsPerSearch` |

## Run a jobs search in Python or Node.js

Set `APIFY_TOKEN` to an [Apify API token](https://console.apify.com/settings/integrations) in your shell or secret manager. From the repository root, run either example:

```bash
python3 examples/linkedin_jobs.py
node examples/linkedin-jobs.mjs
```

The examples require Python 3.10+ or Node.js 22+ and no additional packages. Both use [the same input](examples/linkedin-jobs.json) and print one row per line as JSON. The sample starts a billable Actor run for up to ten job cards, with a $0.10 charge cap. To fetch job page details, set `includeDetails` to `true` and check the [Store pricing](https://apify.com/deepmine/linkedin-jobs-search/pricing). Check the run in Apify Console before retrying a timed-out request.

## Import an n8n workflow

1. In n8n, create a workflow and choose **Import from File**. Select a template below.
2. Create a **Bearer Auth** credential for Apify and select it on both **Read** nodes. Edit each node's JSON body to set your search or targets. Each Actor request caps charges at $0.10 and returns at most 100 rows.
3. Configure the destinations below. A manual execution starts two billable Actor runs and can write to connected destinations. Start with test destinations and keep executions from overlapping.
4. Publish when ready. Both schedules use UTC.

### Hiring leads to Google Sheets and HubSpot or Clay

Import [Hiring leads to Sheets and CRM](n8n/linkedin-hiring-leads-sheets-crm.json) for a daily 09:00 UTC pull. The workflow uses Hiring Leads to qualify companies, then adds up to five distinct job links from both datasets. It matches by LinkedIn company slug or ID and skips unverified company matches. Keep the keyword, location and date window aligned across both inputs. If you change `minOpenRoles`, update the threshold in **Qualify and deduplicate companies** too.

Connect Google Sheets in **Upsert Companies in Google Sheets**, select your spreadsheet, and create a tab named `Hiring Leads`. Paste these tab-separated headers in cell A1:

```text
lead_key	company	company_url	open_roles	industry	newest_posted_at	job_titles	job_urls
```

The sheet upserts by `lead_key`. To send the same row to HubSpot or Clay, enable **Send to HubSpot or Clay webhook**, replace its URL with your HTTPS receiver, and select the authentication it requires. Use a HubSpot incoming workflow webhook if your plan provides one, a Clay webhook source, or your own receiver. Configure the receiver to upsert by `lead_key`; a qualified company can appear in more than one scheduled run.

### Thought leader alerts with a Notion archive

Import [Thought leader monitor to Slack and Notion](n8n/linkedin-thought-leader-monitor-slack.json). It reads a recent slice of each selected profile and company feed every six hours. On the first run, it includes recent posts in that slice. Later scheduled runs send one digest for up to 20 unseen posts, keyed by LinkedIn post ID or URL.

- Select a Slack OAuth2 credential and channel in **Post Slack digest**. Give the app access to the channel.
- Share a Notion data source with an integration that can read and insert pages. Set a Bearer Auth credential for that integration on both Notion nodes. Replace the data source ID in the query URL and the archive request body.
- Create Notion properties `Name` (title), `Post Key` (text), `Post URL` (URL), `Excerpt` (text), and `Posted` (date). The workflow checks `Post Key` before inserting a page.

The template reads both feeds again so a destination error can be retried within the lookback. n8n saves the 30-day deduplication history after a successful scheduled run. Manual tests do not save history. If Slack succeeds and Notion fails, a retry can repeat the Slack digest; existing Notion pages are skipped. High-volume feeds may need larger limits or shorter polling intervals to cover every post.

## Connect an AI agent with MCP

Merge the entry in [mcp/server.json](mcp/server.json) into a client that supports remote MCP over HTTP, such as Cursor's `.cursor/mcp.json`. For a client that takes a URL directly, copy the `url` value and sign in to Apify when prompted. The configuration selects the main LinkedIn Actors and the tools for fetching Actor details, starting runs and reading dataset items. For Claude Code, this repo also includes the [LinkedIn skill](.claude/skills/preternix-linkedin/SKILL.md).

Example prompt: “Check LinkedIn Jobs Search's input schema. Draft an input for up to ten data engineer jobs in the United States posted in the past week. Show me the budget before starting a run. Keep the LinkedIn URL on every result.”

This kit is [MIT licensed](LICENSE). Use public records and follow the terms for the services you connect.
