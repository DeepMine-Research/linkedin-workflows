import { readFile } from 'node:fs/promises';

const url = 'https://api.apify.com/v2/acts/deepmine~linkedin-jobs-search/run-sync-get-dataset-items?timeout=120&maxTotalChargeUsd=0.10&limit=10';

async function main() {
  const token = process.env.APIFY_TOKEN?.trim();
  if (!token) throw new Error('Set APIFY_TOKEN in your environment first.');
  const input = await readFile(new URL('./linkedin-jobs.json', import.meta.url), 'utf8');
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: input,
      signal: AbortSignal.timeout(150_000),
    });
  } catch {
    throw new Error('Could not read the response. Check Apify Console before running again.');
  }
  if (!response.ok) throw new Error(`Apify request failed (HTTP ${response.status}). Check your run in Apify Console.`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Expected a dataset array from Apify.');
  for (const row of rows) console.log(JSON.stringify(row));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
