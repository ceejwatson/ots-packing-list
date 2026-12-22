const ts = require('typescript');
const fs = require('fs');
const assert = require('node:assert/strict');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { allPins, batches, duePins, pinFeed, pinLink } = require('../lib/pins.ts');
const { campaignPattern, detectSource, publicPages } = require('../lib/analytics-events.ts');

assert.equal(new Set(allPins.map(p => p.id)).size, allPins.length, 'pin ids must be unique');
for (const pin of allPins) {
  assert.match(pin.id, campaignPattern); assert.ok(publicPages.includes(pin.page), pin.id);
  assert.ok(pin.title.length <= 100 && pin.description.length <= 500, `${pin.id} is too long for Pinterest`);
  assert.ok(pin.lines.length >= 3 && pin.lines.length <= 7, pin.id);
  assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(pin)), `${pin.id} has a dash character`);
  const link = new URL(pinLink(pin));
  assert.equal(link.hostname, 'otspackinglist.com');
  assert.deepEqual(detectSource(link.search, '', link.hostname), { channel: 'pinterest', campaign: pin.id });
}
const pins = batches[0].pins; const at = Date.parse('2027-01-03T15:00:00Z');
assert.deepEqual(duePins(at, [{ start: null, pins }]), [], 'unapproved pins must never go out');
assert.equal((pinFeed(at, [{ start: null, pins }]).match(/<item>/g) || []).length, 0);
assert.deepEqual(duePins(at - 1, [{ start: '2027-01-01', pins }]).map(d => d.pin.id), [pins[1].id, pins[0].id]);
assert.equal(duePins(at, [{ start: '2027-01-01', pins }]).length, 3);
assert.equal(duePins(Date.parse('2028-01-01'), [{ start: '2027-01-01', pins }]).length, pins.length);
const feed = pinFeed(at, [{ start: '2027-01-01', pins }]);
assert.ok(feed.includes('utm_source=pinterest&#38;utm_campaign=')); assert.ok(!/&(?!#\d+;)/.test(feed));
console.log(`PASS: ${allPins.length} pins, limits, tracking links, approval gate, daily schedule and feed escaping.`);
