const assert = require('assert');
process.env.META_PIXEL_ID = '1'; process.env.META_CAPI_TOKEN = 't';
const NOW = 1796150000000; Date.now = () => NOW;
const orig = require('/tmp/cartcap/orig/api/meta/capi.js');
const next = require('/tmp/relay-src/api/meta/capi.js');
function mkRes() { const r = { h: {}, code: 200, body: undefined, ended: false };
  r.setHeader = (k, v) => { r.h[k.toLowerCase()] = v; }; r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; r.ended = true; return r; }; r.end = () => { r.ended = true; return r; }; return r; }
async function run(mod, req, capMode) {
  const calls = { meta: [], cap: [] };
  global.fetch = async (url, o) => {
    if (String(url).startsWith('https://graph.facebook.com/')) { calls.meta.push(JSON.parse(o.body)); return { ok: true, status: 200, json: async () => ({ events_received: 1, fbtrace_id: 'trace' }) }; }
    calls.cap.push({ url: String(url), key: o.headers['x-cart-key'], body: JSON.parse(o.body) });
    if (capMode === 'throw') throw new Error('down');
    if (capMode === 'slow') await new Promise((r) => setTimeout(r, 3000));
    return { ok: capMode !== '500', status: capMode === '500' ? 500 : 200 };
  };
  const res = mkRes(); const t0 = process.hrtime.bigint(); await mod(JSON.parse(JSON.stringify(req)), res);
  return { res, calls, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
}
const Q = '?cid=118149&adGroupID=108814&utm_source=Facebook&utm_campaign=52668266203628&utm_term=52668268711228&utm_content=52683018696028&creative=52683018696028&fbclid=IwAR0abcDEF123456789xyz';
const person = { email: 'Jane.Doe@Example.com', phone: '12015550123', fn: 'jane', ln: 'doe', st: 'nj', country: 'us', external_id: 'x1', fbp: 'fb.1.1796150000000.123456789', fbc: 'fb.1.1796150000000.IwAR0abcDEF123456789xyz', value: 79, currency: 'USD', content_name: 'Longevity Blueprint', content_ids: ['bp'], content_type: 'product', contents: [{ id: 'bp', quantity: 1, item_price: 79 }] };
const mk = (origin, url, ev, extra) => ({ method: 'POST', headers: { origin, 'user-agent': 'UA', 'x-forwarded-for': '203.0.113.9', 'x-vercel-ip-country': 'US', 'x-vercel-ip-country-region': 'NJ' }, body: Object.assign({ event_name: ev, event_id: 'lla_' + ev.toLowerCase() + '_1', url }, person, extra || {}) });
const P = 'https://longevitylifeacademy.pages.dev', C = 'https://www.longevitylifeacademy.com';
const cases = [
  ['pages AddToCart', mk(P, P + '/' + Q, 'AddToCart'), 1],
  ['pages InitiateCheckout', mk(P, P + '/' + Q, 'InitiateCheckout'), 1],
  ['pages Purchase', mk(P, P + '/checkout.html' + Q, 'Purchase', { order_id: '8097464' }), 1],
  ['com AddToCart', mk(C, C + '/' + Q, 'AddToCart'), 1],
  ['com AddToCart string body', (() => { const r = mk(C, C + '/' + Q, 'AddToCart'); r.body = JSON.stringify(r.body); return r; })(), 1],
  ['com PageView', mk(C, C + '/', 'PageView'), 0],
  ['julie AddToCart', mk(C, C + '/julie-masterclass/' + Q, 'AddToCart', { content_name: 'Julie Masterclass' }), 0],
  ['no email AddToCart', mk(C, C + '/' + Q, 'AddToCart', { email: '' }), 0],
  ['test_mode AddToCart', mk(C, C + '/' + Q, 'AddToCart', { test_mode: true }), 1],
  ['OPTIONS', { method: 'OPTIONS', headers: { origin: C }, body: undefined }, 0],
  ['GET', { method: 'GET', headers: { origin: C }, body: undefined }, 0],
  ['unknown event', mk(C, C + '/', 'Nope'), 0],
];
(async () => {
  process.env.CART_CAPTURE_URL = 'https://cap.example/ingest'; process.env.CART_CAPTURE_KEY = 'k'.repeat(64);
  for (const [name, req, wantCap] of cases) for (const mode of ['ok', 'throw', '500']) {
    const a = await run(orig, req, mode), b = await run(next, req, mode);
    assert.deepStrictEqual(b.calls.meta, a.calls.meta, name + ' meta payload changed');
    assert.strictEqual(b.res.code, a.res.code, name + ' status'); assert.deepStrictEqual(b.res.body, a.res.body, name + ' body');
    const ha = Object.assign({}, a.res.h), hb = Object.assign({}, b.res.h); delete ha['x-lla-release']; delete hb['x-lla-release'];
    assert.deepStrictEqual(hb, ha, name + ' headers'); assert.strictEqual(a.calls.cap.length, 0);
    assert.strictEqual(b.calls.cap.length, wantCap, name + ' capture count ' + b.calls.cap.length);
  }
  const atc = (await run(next, cases[0][1], 'ok')).calls.cap[0];
  assert.strictEqual(atc.url, 'https://cap.example/ingest'); assert.strictEqual(atc.key, 'k'.repeat(64));
  assert.deepStrictEqual(atc.body, { stage: 'AddToCart', id: 'lla_addtocart_1', at: NOW, key: require('crypto').createHash('sha256').update('jane.doe@example.com').digest('hex').slice(0, 32), email: 'jane.doe@example.com', phone: '12015550123', fn: 'jane', ln: 'doe', country: 'us', state: 'nj', ad: '52683018696028', adset: '52668268711228', campaign: '52668266203628', paid: true, test: false });
  const ic = (await run(next, cases[1][1], 'ok')).calls.cap[0].body, pu = (await run(next, cases[2][1], 'ok')).calls.cap[0].body;
  assert.deepStrictEqual(Object.keys(ic).sort(), ['at', 'id', 'key', 'stage']); assert.strictEqual(ic.key, atc.body.key); assert.strictEqual(pu.stage, 'Purchase'); assert.strictEqual(pu.key, atc.body.key);
  assert.strictEqual((await run(next, cases[8][1], 'ok')).calls.cap[0].body.test, true);
  const organic = mk(C, C + '/', 'AddToCart', { fbc: '' }); assert.strictEqual((await run(next, organic, 'ok')).calls.cap[0].body.paid, false);
  const slowA = await run(next, cases[0][1], 'slow'); assert.strictEqual(slowA.res.code, 200); assert.ok(slowA.ms < 1500, 'slow store bounded ' + slowA.ms);
  delete process.env.CART_CAPTURE_URL; assert.strictEqual((await run(next, cases[0][1], 'ok')).calls.cap.length, 0);
  console.log('RELAY TESTS PASSED:', cases.length * 3, 'old-vs-new comparisons; slow-store AddToCart', Math.round(slowA.ms), 'ms');
  process.exit(0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
