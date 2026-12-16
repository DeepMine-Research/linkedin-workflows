---
name: preternix-linkedin
description: Choose DeepMine LinkedIn Actors, prepare Apify input, migrate existing scrapers, or set up LinkedIn jobs, hiring and post monitoring workflows.
---

# LinkedIn workflows

Use this skill for public LinkedIn jobs, people, companies, posts, and ads on Apify. Start from the [Actor directory](../../../README.md) and use the linked input schema or the MCP details tool to check input keys before writing a request.

- For job discovery, choose `deepmine/linkedin-jobs-search`. Use a small `maxResults` and keep optional details disabled unless the user needs them.
- For companies hiring several people, use `deepmine/linkedin-hiring-leads`. Its `keywords` field is an array; Jobs Search uses a string.
- For discovery by job title or employer, choose `deepmine/linkedin-people-search`. For known profile URLs, choose `deepmine/linkedin-profile-scraper`.
- For known LinkedIn company pages or domains, choose `deepmine/linkedin-company-scraper`.
- For feeds, choose `deepmine/linkedin-profile-posts` or `deepmine/linkedin-company-posts` as appropriate. For recurring profile checks, schedule `deepmine/linkedin-profile-posts` with `postedLimit` set to `24h`.
- For known post URLs, choose `deepmine/linkedin-post-scraper`. For public ads, choose `deepmine/linkedin-ad-library`.

For a supported competitor input, see the [migration guides](../../../migrations/). Convert the JSON locally and show any fields that require manual review. For a recurring delivery, start with one of the [n8n templates](../../../n8n/) and explain which destination credentials the user must connect.

Before starting a billable run, identify the Actor, input, size limit, optional paid fields and maximum charge. If the user only asked for a draft or preview, return the proposed input. When a run is requested, check its status and read its dataset. Keep canonical LinkedIn URLs with the results and treat missing fields as unknown.
