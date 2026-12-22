const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const assert = require('node:assert/strict');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) { return resolve.call(this, request.startsWith('@/') ? path.join(__dirname, '..', request.slice(2)) : request, ...rest); };
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { detectSource, parseEvent, counterFields } = require('../lib/analytics-events.ts');
const { adminAuthorized } = require('../lib/admin-auth.ts');
const { buildReport } = require('../lib/analytics-report.ts');

async function main() {
  const own = 'otspackinglist.com';
  assert.deepEqual(detectSource('?utm_source=Pinterest&utm_campaign=jan-pin', '', own), { channel: 'pinterest', campaign: 'jan-pin' });
  assert.deepEqual(detectSource('', 'https://www.google.com/', own), { channel: 'search' });
  assert.deepEqual(detectSource('', 'https://out.reddit.com/x', own), { channel: 'reddit' });
  assert.deepEqual(detectSource('', 'https://notreddit.com/', own), { channel: 'referral' });
  assert.deepEqual(detectSource('', `https://${own}/faqs`, own), { channel: 'direct' });
  assert.deepEqual(detectSource('?utm_source=junk&utm_campaign=<script>', '', own), { channel: 'referral' });

  const click = { event: 'amazon_click', page: '/', channel: 'pinterest', campaign: 'jan-pin', item: 'laptop' };
  assert.deepEqual(parseEvent({ ...click, email: 'dropped' }), click);
  for (const bad of [null, [], { ...click, item: 'nope' }, { ...click, item: undefined }, { ...click, page: '/admin' }, { ...click, channel: 'made-up' }, { ...click, campaign: 'a|b' }, { ...click, event: 'page_view' }]) assert.equal(parseEvent(bad), null);
  assert.deepEqual(counterFields(click), ['c', 'c|page|/', 'c|channel|pinterest', 'c|campaign|pinterest/jan-pin', 'c|item|laptop']);

  const key = 'k'.repeat(24); const basic = v => `Basic ${Buffer.from(v).toString('base64')}`;
  delete process.env.ADMIN_KEY; assert.equal(adminAuthorized('Bearer '), false);
  process.env.ADMIN_KEY = 'short'; assert.equal(adminAuthorized('Bearer short'), false);
  process.env.ADMIN_KEY = key;
  assert.equal(adminAuthorized(`Bearer ${key}`), true); assert.equal(adminAuthorized(basic(`me:${key}`)), true);
  for (const bad of [null, '', key, 'Bearer nope', basic(key), basic('me:nope')]) assert.equal(adminAuthorized(bad), false);

  process.env.KV_REST_API_URL = 'https://example.invalid'; process.env.KV_REST_API_TOKEN = 't';
  const now = Date.parse('2026-12-22T12:00:00Z');
  const days = { '2026-12-22': ['v', '10', 'c', '3', 'v|channel|pinterest', '10', 'c|channel|pinterest', '3', 'c|item|laptop', '3'], '2026-12-15': ['v', '5'], '2026-12-08': ['v', '99'] };
  global.fetch = async (_url, o) => ({ ok: true, json: async () => JSON.parse(o.body).map(c => ({ result: c[0] === 'GET' ? null : days[c[1].split(':').pop()] || [] })) });
  const report = await buildReport(7, now);
  assert.deepEqual(report.totals, { views: 10, clicks: 3 }); assert.deepEqual(report.previous, { views: 5, clicks: 0 });
  assert.equal(report.daily.length, 7); assert.equal(report.daily[6].date, '2026-12-22');
  assert.deepEqual(report.channels, [{ name: 'pinterest', views: 10, clicks: 3 }]);
  assert.equal(report.products[0].id, 'laptop'); assert.match(report.products[0].link, /tag=otspackinglis-20/);
  global.fetch = async () => ({ ok: false, status: 500 }); await assert.rejects(buildReport(7, now));
  console.log('PASS: visit sources, event validation, counters, dashboard sign-in, report totals and storage failures.');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
