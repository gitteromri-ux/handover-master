// Blueprint cart capture store. Private: every route needs a secret.
import { DurableObject } from 'cloudflare:workers';
export class CartStore extends DurableObject {
  async add(key, row) { await this.ctx.storage.put(key, row); return true; }
  async all() { return [...(await this.ctx.storage.list({ prefix: 'e:' })).values()]; }
  async purgeChecks() { const m = await this.ctx.storage.list({ prefix: 'e:' }); const k = [...m.entries()].filter(([, r]) => /^qa-check-/.test(r.id)).map(([key]) => key); if (k.length) await this.ctx.storage.delete(k); return k.length; }
}
const enc = new TextEncoder();
async function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y); let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}
const STAGES = ['AddToCart', 'InitiateCheckout', 'Purchase', 'OptOut'];
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f"]/g, ' ').trim().slice(0, n);
const num = (v) => (/^\d{1,20}$/.test(String(v == null ? '' : v)) ? String(v) : '');
const word = (v) => txt(v, 40).replace(/[^A-Za-z' -]/g, '').replace(/^[' -]+/, '');
function clean(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const s = String(b.stage || ''); if (!STAGES.includes(s)) return null;
  const k = String(b.key || ''); if (!/^[0-9a-f]{32}$/.test(k)) return null;
  const t = Number(b.at); if (!Number.isFinite(t) || Math.abs(Date.now() - t) > 15 * 60 * 1000) return null;
  const id = txt(b.id, 80).replace(/[^A-Za-z0-9_.-]/g, '') || crypto.randomUUID();
  const r = { t, id, s, k };
  if (s === 'AddToCart') {
    const e = txt(b.email, 120).toLowerCase().replace(/^[=+\-@]+/, '');
    if (!/^[^@\s,]+@[^@\s,]+\.[^@\s,]+$/.test(e)) return null;
    Object.assign(r, {
      e, p: String(b.phone || '').replace(/\D/g, '').slice(0, 18), fn: word(b.fn), ln: word(b.ln),
      c: txt(b.country, 2).toUpperCase().replace(/[^A-Z]/g, ''), st: txt(b.state, 12).toUpperCase().replace(/[^A-Z0-9-]/g, ''),
      ad: num(b.ad), as: num(b.adset), cp: num(b.campaign), paid: b.paid === true, test: b.test === true,
    });
  }
  return r;
}
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function il(t) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
function phone(d) {
  if (!d) return '';
  if (d.length === 11 && d[0] === '1') return `+1 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length < 8) return `tel ${d}`;
  return `+${d.slice(0, -7)} ${d.slice(-7, -4)} ${d.slice(-4)}`;
}
const B = (v) => (v ? 'TRUE' : 'FALSE');
function line(r) {
  const when = il(r.t);
  const c = r.s === 'AddToCart'
    ? [when, [cap(r.fn), cap(r.ln)].filter(Boolean).join(' '), phone(r.p), r.c, r.ad, r.as, r.k, '', '', '', cap(r.fn), cap(r.ln), r.e, r.cp, 'Not recorded', when, 'Not sent', '', '', r.s, B(r.paid), B(r.test), B(!!r.c)]
    : [when, '', '', '', '', '', r.k, '', '', '', '', '', '', '', '', when, '', '', '', r.s, '', '', ''];
  return c.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '') + '"').join(',');
}
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const store = (env) => env.STORE.get(env.STORE.idFromName('carts'));
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'POST' && u.pathname === '/ingest') {
      if (!(await same(req.headers.get('x-cart-key') || '', env.INGEST_KEY))) return out({ ok: false }, 401);
      let b; try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch (_) { return out({ ok: false }, 400); }
      const r = clean(b); if (!r) return out({ ok: false }, 400);
      await store(env).add(`e:${String(r.t).padStart(15, '0')}:${r.id}`, r);
      return out({ ok: true });
    }
    if (req.method === 'GET' && u.pathname === '/export.csv') {
      if (!(await same(u.searchParams.get('k') || '', env.EXPORT_KEY))) return new Response('', { status: 401 });
      const rows = (await store(env).all()).filter((r) => r && r.s);
      rows.sort((a, b) => a.t - b.t);
      return new Response(rows.map(line).join('\r\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if (req.method === 'POST' && u.pathname === '/purge-checks') {
      if (!(await same(req.headers.get('x-cart-key') || '', env.INGEST_KEY))) return out({ ok: false }, 401);
      return out({ ok: true, removed: await store(env).purgeChecks() });
    }
    return new Response('', { status: 404 });
  },
};
