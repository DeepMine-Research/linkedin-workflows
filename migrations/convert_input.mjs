import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const PROFILE = 'harvestapi/linkedin-profile-scraper';
const COMPANY = 'harvestapi/linkedin-company';
const POSTS = 'harvestapi/linkedin-profile-posts';
const JOBS = 'curious_coder/linkedin-jobs-scraper';
const NO_EMAIL = 'Profile details no email ($4 per 1k)';
const IDENTIFIER = /^[A-Za-z0-9_.%-]+$/;
const HOST = '(?:[a-z]{2,3}\\.)?linkedin\\.com';
const JOB_DATES = ['anyTime', 'past24Hours', 'pastWeek', 'pastMonth'];
const POST_DATES = ['any', '1h', '24h', 'week', 'month', '3months', '6months', 'year'];
const JOB_URL_KEYS = new Set('keywords location geoId f_C f_TPR f_AL f_EA distance f_WT position pageNum'.split(' '));

const get = (data, key, fallback) => Object.hasOwn(data, key) ? data[key] : fallback;

function fail(message) {
  throw new Error(message);
}

function allowed(data, names) {
  const fields = names.split(' ');
  if (Object.keys(data).some((key) => !fields.includes(key))) {
    fail('Input has unsupported fields. See the migration guide.');
  }
}

function string(value, key) {
  if (typeof value !== 'string' || !value.trim()) fail(key + ' must be a non-empty string.');
  return value.trim();
}

function strings(data, key) {
  const values = get(data, key, []);
  if (!Array.isArray(values)) fail(key + ' must be an array of strings.');
  return values.map((value) => string(value, key));
}

function boolean(data, key, fallback) {
  const value = get(data, key, fallback);
  if (typeof value !== 'boolean') fail(key + ' must be a boolean.');
  return value;
}

function integer(value, key, low, high = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < low || value > high) {
    fail(key + ' must be an integer from ' + low + ' to ' + high + '.');
  }
  return value;
}

function choice(value, key, choices) {
  if (!choices.includes(value)) fail(key + ' has an unsupported value.');
  return value;
}

function linkedinPage(value, path) {
  return new RegExp('^https://' + HOST + '/' + path + '/[a-z0-9_.%-]+/?(?:[?#][^\\s]*)?$', 'i').test(value);
}

function convertProfile(data) {
  allowed(data, 'profileScraperMode queries urls publicIdentifiers profileIds');
  if (get(data, 'profileScraperMode', NO_EMAIL) !== NO_EMAIL || strings(data, 'profileIds').length) {
    fail('Email lookup and opaque profile IDs have no direct equivalent.');
  }
  const urls = strings(data, 'urls');
  const identifiers = strings(data, 'publicIdentifiers');
  const queries = strings(data, 'queries');
  if (urls.some((value) => !linkedinPage(value, 'in'))
      || identifiers.some((value) => !IDENTIFIER.test(value))
      || queries.some((value) => !linkedinPage(value, 'in') && !IDENTIFIER.test(value))) {
    fail('Use LinkedIn /in/ URLs or public identifiers.');
  }
  const profiles = [...new Set([...urls, ...identifiers, ...queries])];
  if (!profiles.length) fail('Provide at least one profile URL or public identifier.');
  return { profileUrls: profiles };
}

function convertCompany(data) {
  allowed(data, 'companies searches');
  const companies = strings(data, 'companies');
  const keywords = strings(data, 'searches');
  if (companies.some((value) => !linkedinPage(value, 'company'))) {
    fail('companies must contain LinkedIn /company/ URLs.');
  }
  if (!companies.length && !keywords.length) fail('Provide at least one company URL or search term.');
  return {
    ...(companies.length ? { companies } : {}),
    ...(keywords.length ? { searchKeywords: keywords } : {}),
  };
}

function convertPosts(data) {
  allowed(data, 'targetUrls maxPosts postedLimit includeReposts includeQuotePosts scrapeReactions scrapeComments contextCountry');
  if (!boolean(data, 'includeQuotePosts', true)
      || boolean(data, 'scrapeReactions', false)
      || boolean(data, 'scrapeComments', false)
      || get(data, 'contextCountry', 'any') !== 'any') {
    fail('Quote suppression, reactions, comments and regional context do not map.');
  }
  const urls = strings(data, 'targetUrls');
  if (!urls.length || urls.some((value) => !linkedinPage(value, 'in'))) {
    fail('Use one or more LinkedIn /in/ URLs for profile posts.');
  }
  return {
    profileUrls: urls,
    maxPosts: integer(get(data, 'maxPosts', 10), 'maxPosts', 0, 100_000),
    postedLimit: choice(get(data, 'postedLimit', 'any'), 'postedLimit', POST_DATES),
    includeReposts: boolean(data, 'includeReposts', true),
  };
}

function validateJobsUrl(value) {
  if (!new RegExp('^https://' + HOST + '/jobs/(?:search|search-results)/?\\?[^\\s#]+$', 'i').test(value)) {
    fail('urls must contain public LinkedIn job search URLs.');
  }
  const pairs = [...new URL(value).searchParams];
  const params = new Map(pairs);
  if (params.size !== pairs.length || [...params.keys()].some((key) => !JOB_URL_KEYS.has(key))) {
    fail('Job search URL has unsupported or duplicate parameters.');
  }
  if (!['keywords', 'location', 'geoId', 'f_C'].some((key) => params.get(key)?.trim())) {
    fail('Each job search URL needs a keyword, location, geoId or company.');
  }
  const patterns = {
    geoId: /^[0-9]{1,12}$/, f_C: /^[0-9]{1,12}(?:,[0-9]{1,12})*$/,
    f_TPR: /^r[0-9]{2,9}$/, f_WT: /^[123](?:,[123])*$/,
    f_AL: /^(?:true|false)$/, f_EA: /^(?:true|false)$/, distance: /^[0-9]{1,3}(?:\.0)?$/,
  };
  if (Object.entries(patterns).some(([key, pattern]) => params.has(key) && !pattern.test(params.get(key)))) {
    fail('Job search URL has an invalid filter value.');
  }
  if (params.has('f_TPR') && Number(params.get('f_TPR').slice(1)) < 60) {
    fail('Job search URL time window must be at least 60 seconds.');
  }
}

function convertJobs(data) {
  allowed(data, 'urls keywords location geoId distance datePosted companyIds under10Applicants autoConvertToAiSearch scrapeCompany limitPerSource splitByLocation splitCountry');
  if (boolean(data, 'splitByLocation', false) || Object.hasOwn(data, 'splitCountry')) {
    fail('City splitting has no direct equivalent.');
  }
  boolean(data, 'autoConvertToAiSearch', true);
  const urls = strings(data, 'urls');
  const output = {
    maxResults: integer(get(data, 'limitPerSource', 1000), 'limitPerSource', 1),
    includeDetails: true,
    includeCompanyDetails: boolean(data, 'scrapeCompany', true),
  };
  if (urls.length) {
    urls.forEach(validateJobsUrl);
    return { searchUrls: urls, ...output };
  }
  for (const key of ['keywords', 'location', 'geoId']) {
    if (Object.hasOwn(data, key) && data[key] !== '') output[key] = string(data[key], key);
  }
  if (output.geoId && !/^[0-9]{1,12}$/.test(output.geoId)) fail('geoId must be numeric.');
  const companies = strings(data, 'companyIds');
  if (companies.some((id) => !/^[0-9]{1,12}$/.test(id))) fail('companyIds must contain numeric ID strings.');
  if (companies.length) output.companies = companies;
  if (!['keywords', 'location', 'geoId', 'companies'].some((key) => Object.hasOwn(output, key))) {
    fail('Provide a job search URL, keyword, location, geoId or company.');
  }
  if (Object.hasOwn(data, 'distance')) output.distance = integer(data.distance, 'distance', 1, 100);
  output.under10Applicants = boolean(data, 'under10Applicants', false);
  output.postedWithin = choice(get(data, 'datePosted', 'anyTime'), 'datePosted', JOB_DATES);
  return output;
}

const converters = new Map([
  [PROFILE, convertProfile], [COMPANY, convertCompany], [POSTS, convertPosts], [JOBS, convertJobs],
]);

export function convert(source, data) {
  if (!converters.has(source)) fail('Unsupported source Actor.');
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('Input must be a JSON object.');
  return converters.get(source)(data);
}

function main() {
  const [source, file, ...extra] = process.argv.slice(2);
  if (!source || !file || extra.length) {
    fail('Usage: node migrations/convert_input.mjs <source-actor> <json-file|->');
  }
  let data;
  try {
    data = JSON.parse(readFileSync(file === '-' ? 0 : file, 'utf8'));
  } catch {
    fail('Could not read a valid JSON input.');
  }
  console.log(JSON.stringify(convert(source, data), null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
