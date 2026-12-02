"""Print up to ten LinkedIn job rows as JSON Lines using the Apify API."""

import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


URL = (
    "https://api.apify.com/v2/acts/deepmine~linkedin-jobs-search/"
    "run-sync-get-dataset-items?timeout=120&maxTotalChargeUsd=0.10&limit=10"
)


def main():
    token = os.getenv("APIFY_TOKEN", "").strip()
    if not token:
        raise SystemExit("Set APIFY_TOKEN in your environment first.")
    request = Request(
        URL,
        data=Path(__file__).with_name("linkedin-jobs.json").read_bytes(),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=150) as response:
            rows = json.load(response)
    except HTTPError as error:
        raise SystemExit(f"Apify request failed (HTTP {error.code}). Check your run in Apify Console.") from None
    except (URLError, TimeoutError, ValueError):
        raise SystemExit("Could not read the response. Check Apify Console before running again.") from None
    if not isinstance(rows, list):
        raise SystemExit("Expected a dataset array from Apify.")
    for row in rows:
        print(json.dumps(row, ensure_ascii=False))


if __name__ == "__main__":
    main()
