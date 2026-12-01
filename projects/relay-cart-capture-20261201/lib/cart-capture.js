'use strict';
/* Blueprint cart follow-up capture (2026-12-01).
 * Copies the contact the browser already posts with AddToCart to the private
 * cart store, and a lead key only for InitiateCheckout / Purchase so the person
 * drops off the call list. Never throws, never logs, never changes the Meta event. */
const crypto = require('crypto');
const STAGES = ['AddToCart', 'InitiateCheckout', 'Purchase'];
const HOSTS = ['longevitylifeacademy.pages.dev', 'www.longevitylifeacademy.com', 'longevitylifeacademy.com'];
const TESTER = /(^|[._+-])(test|qa)([._+-]|\d*@)|gitter|^abcdef@|@gita-agency\.com$|@eteachergroup\.com$/i;
const digits = (v) => (/^\d{6,20}$/.test(String(v || '')) ? String(v) : '');

function build(req, body) {
  if (!req || req.method !== 'POST' || !body || typeof body !== 'object' || Array.isArray(body)) return null;
  const stage = String(body.event_name || '');
  if (!STAGES.includes(stage)) return null;
  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) return null;
  let q = null, host = '', path = '';
  try { const u = new URL(String(body.url || '')); q = u.searchParams; host = u.hostname; path = u.pathname; } catch (_) { return null; }
  if (!HOSTS.includes(host) || /masterclass/i.test(path)) return null;
  if (body.content_name && !/blueprint/i.test(String(body.content_name))) return null;
  const row = {
    stage,
    id: String(body.event_id || '').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80) || crypto.randomUUID(),
    at: Date.now(),
    key: crypto.createHash('sha256').update(email).digest('hex').slice(0, 32),
  };
  if (stage !== 'AddToCart') return row;
  const h = req.headers || {};
  const ad = digits(q.get('utm_content')) || digits(q.get('creative'));
  return Object.assign(row, {
    email,
    phone: String(body.phone || '').replace(/\D/g, '').slice(0, 18),
    fn: String(body.fn || '').slice(0, 40),
    ln: String(body.ln || '').slice(0, 40),
    country: String(body.country || h['x-vercel-ip-country'] || '').trim().slice(0, 2),
    state: String(body.st || h['x-vercel-ip-country-region'] || '').trim().slice(0, 12),
    ad,
    adset: digits(q.get('utm_term')),
    campaign: digits(q.get('utm_campaign')),
    paid: /^fb\.1\.\d+\..{8,}/.test(String(body.fbc || '')) && !!ad,
    test: body.test_event_code !== undefined || body.test_mode === true || TESTER.test(email),
  });
}

async function cartCapture(req, body) {
  try {
    const url = process.env.CART_CAPTURE_URL, key = process.env.CART_CAPTURE_KEY;
    if (!url || !key) return false;
    const row = build(req, body);
    if (!row) return false;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-cart-key': key },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(900),
    });
    return r.ok;
  } catch (_) { return false; }
}
module.exports = cartCapture;
module.exports.build = build;
