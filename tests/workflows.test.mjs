import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { convert } from '../migrations/convert_input.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));
const hiring = json('n8n/linkedin-hiring-leads-sheets-crm.json');
const monitor = json('n8n/linkedin-thought-leader-monitor-slack.json');
const notEmpty = (workflow, node) => workflow.nodes.find((item) => item.name === node);
const body = (rows) => ({json: {body: rows}});
const evaluate = (workflow, name, scope) => {
  const result = vm.runInNewContext('(function () {' + notEmpty(workflow, name).parameters.jsCode + '\n})()', scope);
  return JSON.parse(JSON.stringify(result));
};

const PROFILE = 'harvestapi/linkedin-profile-scraper';
const COMPANY = 'harvestapi/linkedin-company';
const POSTS = 'harvestapi/linkedin-profile-posts';
const JOBS = 'curious_coder/linkedin-jobs-scraper';

test('both converters agree on every guide example and common failure modes', () => {
  const documented = [
    ['from-harvestapi.md', [PROFILE, COMPANY, POSTS]],
    ['from-curious-coder-jobs.md', [JOBS, JOBS]],
  ];
  const runPython = (source, input) => spawnSync('python3', [
    'migrations/convert_input.py', source, '-',
  ], {cwd: root, encoding: 'utf8', input: JSON.stringify(input)});
  for (const [guide, sources] of documented) {
    const examples = [...read('migrations/' + guide).matchAll(/^\x60{3}json\n([\s\S]+?)^\x60{3}$/gm)]
      .map((match) => JSON.parse(match[1]));
    assert.equal(examples.length, sources.length * 2);
    for (const [i, source] of sources.entries()) {
      const before = examples[i * 2];
      const after = examples[i * 2 + 1];
      assert.deepEqual(convert(source, before), after);
      const result = runPython(source, before);
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(JSON.parse(result.stdout), after);
    }
  }

  const failures = [
    [PROFILE, {queries: ['satyanadella'], profileScraperMode: 'Profile details + email search ($10 per 1k)'}],
    [PROFILE, {profileIds: ['opaque']}],
    [COMPANY, {searches: 'Google'}],
    [POSTS, {targetUrls: ['https://www.linkedin.com/in/satyanadella/'], scrapeReactions: true}],
    [JOBS, {keywords: 'engineer', limitPerSource: 0}],
    [JOBS, {keywords: 'engineer', distance: 101}],
    [JOBS, {urls: ['https://www.linkedin.com/jobs/search/?keywords=analyst&f_JT=F']}],
    [JOBS, {urls: ['https://www.linkedin.com/jobs/search/?keywords=analyst&f_TPR=r10']}],
    [JOBS, {urls: ['https://www.linkedin.com/jobs/search/?position=1&pageNum=0']}],
    [JOBS, {keywords: 'engineer', unwantedField: 1}],
  ];
  for (const [source, input] of failures) {
    assert.throws(() => convert(source, input));
    const result = runPython(source, input);
    assert.equal(result.status, 2, result.stderr);
    assert.equal(result.stdout, '');
  }
});

test('all JSON parses, workflow edges resolve and Actor requests are bounded', () => {
  function checkJSON(dir) {
    for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      if (entry.isDirectory()) checkJSON(dir + entry.name + '/');
      else if (entry.name.endsWith('.json')) json(dir + entry.name);
    }
  }
  checkJSON('./');
  for (const workflow of [hiring, monitor]) {
    assert.equal(workflow.active, false);
    const names = new Set(workflow.nodes.map((node) => node.name));
    assert.equal(names.size, workflow.nodes.length);
    for (const [source, connections] of Object.entries(workflow.connections)) {
      assert.ok(names.has(source));
      for (const connection of connections.main.flat()) assert.ok(names.has(connection.node));
    }
    const actorNodes = workflow.nodes.filter((item) => item.parameters.url?.includes('api.apify.com'));
    assert.equal(actorNodes.length, 2);
    for (const { parameters } of actorNodes) {
      const url = new URL(parameters.url);
      assert.equal(url.searchParams.get('maxTotalChargeUsd'), '0.10');
      assert.equal(url.searchParams.get('limit'), '100');
      assert.equal(parameters.genericAuthType, 'httpBearerAuth');
    }
  }
  assert.equal(notEmpty(hiring, 'Send to HubSpot or Clay webhook').disabled, true);
});

test('hiring joins on IDs, removes duplicates and keeps only qualified companies', () => {
  const jobs = [
    {companyId: '123', companyUrl: 'https://www.linkedin.com/company/123', title: 'Backend engineer',
      jobUrl: 'https://www.linkedin.com/jobs/view/backend-engineer-345/?trk=search'},
    {companyUrl: 'https://www.linkedin.com/company/other', title: 'Other engineer',
      jobUrl: 'https://www.linkedin.com/jobs/view/678'},
  ];
  const leads = [
    {companyId: '123', linkedinUrl: 'https://uk.linkedin.com/company/EXAMPLE/', company: 'Example', openRoles: 2,
      sampleJobs: [{url: 'https://www.linkedin.com/jobs/view/345/', title: 'Engineer'}]},
    {companyId: '123', linkedinUrl: 'https://www.linkedin.com/company/123/', company: 'Example', openRoles: 3,
      sampleJobs: [{url: 'https://www.linkedin.com/jobs/view/456', title: 'Data engineer'}]},
    {linkedinUrl: 'https://www.linkedin.com/company/small/', company: 'Small', openRoles: 1},
    {linkedinUrl: 'https://linkedin.com.example.com/company/other/', company: 'Other', openRoles: 9},
    {},
  ];
  const run = (rows) => evaluate(hiring, 'Qualify and deduplicate companies', {
    $: () => ({first: () => body(jobs)}), $input: {first: () => body(rows)},
  });
  assert.deepEqual(run(leads), [{json: {
    lead_key: 'linkedin:company:example', company: 'Example', company_url: 'https://www.linkedin.com/company/example',
    open_roles: 3, industry: '', newest_posted_at: '', job_titles: 'Backend engineer • Data engineer',
    job_urls: 'https://www.linkedin.com/jobs/view/345\nhttps://www.linkedin.com/jobs/view/456',
  }}]);
  assert.deepEqual(run([]), []);
  assert.throws(() => run({error: {message: 'Actor failed'}}), /dataset arrays/);
});

test('monitor combines shapes, deduplicates activities and preserves source URLs', () => {
  const profiles = [
    {activityId: '123', author: {name: '<!here>'}, postedAt: {date: '2026-12-01T12:00:00Z'},
      text: 'A real post', linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:123/'},
    {postUrl: 'https://www.linkedin.com/posts/sample-post', author: {name: 'Public Author'}},
    {postUrl: 'https://linkedin.com.example.com/posts/bad', text: 'Not a LinkedIn post'},
  ];
  const companies = [
    {postUrl: 'https://www.linkedin.com/posts/company_post-activity-123-x', companyName: 'Example'},
    {activityUrn: 'urn:li:activity:456', companyName: 'Example', postedAt: '2026-12-01T13:00:00Z'},
    {postUrl: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:789/?trk=feed', companyName: 'Example'},
  ];
  const history = {linkedinSeen: {'old': 1}};
  const run = () => evaluate(monitor, 'Find new posts', {
    $: () => ({first: () => body(profiles)}), $input: {first: () => body(companies)},
    $getWorkflowStaticData: () => history,
  });
  const posts = run();
  assert.deepEqual(posts.map(({json}) => json.post_key), [
    'linkedin:post:456', 'linkedin:post:123', 'linkedin:post:/posts/sample-post', 'linkedin:post:789',
  ]);
  assert.equal(posts[1].json.post_url, 'https://www.linkedin.com/feed/update/urn:li:activity:123/');
  assert.equal(posts[1].json.posted_at, '2026-12-01T12:00:00.000Z');
  assert.equal(posts[3].json.post_url, 'https://www.linkedin.com/feed/update/urn:li:ugcPost:789/');
  assert.deepEqual(run(), []);
  assert.ok(!Object.hasOwn(history.linkedinSeen, 'old'));
  const [digest] = evaluate(monitor, 'Build Slack digest', {$input: {all: () => posts}});
  assert.match(digest.json.text, /&lt;!here&gt;/);
  assert.doesNotMatch(digest.json.text, /<!here>/);

  const toArchive = evaluate(monitor, 'Keep unarchived posts', {
    $input: {all: () => [{json: {results: [{id: 'existing'}]}}, {json: {results: []}}]},
    $: () => ({itemMatching: (index) => posts[index]}),
  });
  assert.deepEqual(toArchive, [{json: posts[1].json, pairedItem: {item: 1}}]);
});
