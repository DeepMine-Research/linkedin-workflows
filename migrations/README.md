# Migrate a LinkedIn Actor input

Use the local converters to turn an existing Apify input into a JSON body for a DeepMine Actor. Both versions read the same source format and print only the converted body to standard output. They make no network requests. Use Python 3.10+ or Node.js 22+.

| Source Actor | Target Actor | Guide |
| --- | --- | --- |
| `harvestapi/linkedin-profile-scraper` | `deepmine/linkedin-profile-scraper` | [HarvestAPI profiles](from-harvestapi.md#profile-details) |
| `harvestapi/linkedin-company` | `deepmine/linkedin-company-scraper` | [HarvestAPI companies](from-harvestapi.md#company-details) |
| `harvestapi/linkedin-profile-posts` | `deepmine/linkedin-profile-posts` | [HarvestAPI profile posts](from-harvestapi.md#profile-posts) |
| `curious_coder/linkedin-jobs-scraper` | `deepmine/linkedin-jobs-search` | [Curious Coder jobs](from-curious-coder-jobs.md) |

```bash
python3 migrations/convert_input.py harvestapi/linkedin-profile-scraper input.json
node migrations/convert_input.mjs harvestapi/linkedin-profile-scraper input.json
```

Use `-` in place of the filename to read JSON from standard input. On invalid or unsupported input, the converter prints a message to standard error and exits with status 2. Check the guide for fields that need a manual decision.

Replace the Actor name in your workflow, then paste the converted JSON into its input body. Credentials, schedules, run limits, and webhook settings are configured separately. Compare a few known URLs before switching production tasks: output columns, field coverage, ordering and chargeable events can differ. Keep the original input until your destination accepts the new rows.

Run the offline checks with `python3 -m unittest discover -s tests` and `node --test tests/workflows.test.mjs`.
