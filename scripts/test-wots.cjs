const ts = require('typescript');
const fs = require('fs');
const assert = require('node:assert/strict');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { wotsItems } = require('../lib/wots-data.ts');
const { AMAZON_ASSOCIATE_ID, defaultOTSPackingList, getAmazonLink } = require('../lib/packing-list-data.ts');
const { amazonItems, parseEvent } = require('../lib/analytics-events.ts');

assert.equal(new Set(wotsItems.map(i => i.id)).size, wotsItems.length);
assert.equal(new Set(amazonItems.map(i => i.id)).size, amazonItems.length);
const ots = new Map(defaultOTSPackingList.map(i => [i.id, i]));
for (const item of wotsItems) {
  // The card shows the notes in place of the quantity, so the two must agree.
  const min = item.notes?.match(/Min: (\d+)/);
  if (min) assert.equal(Number(min[1]), item.quantity, item.id);
  assert.ok(!/OTS/.test((item.notes ?? '').replace(/WOTS/g, '')), item.id);
  if (item.aafes_only || !(item.amazon_asin || item.amazon_search)) continue;
  assert.deepEqual(new URL(getAmazonLink(item.amazon_search, item.amazon_asin)).searchParams.getAll('tag'), [AMAZON_ASSOCIATE_ID]);
  assert.ok(parseEvent({ event: 'amazon_click', page: '/warrant-officer', channel: 'direct', item: item.id }), item.id);
  if (ots.has(item.id)) assert.equal(item.amazon_asin, ots.get(item.id).amazon_asin);
}
console.log('PASS: warrant officer ids, quantities, affiliate tags and click tracking.');
