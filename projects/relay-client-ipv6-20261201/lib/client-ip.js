/* 2026-12-01: client IP for Meta. The relay host has no IPv6 address, so it can only ever see a
 * visitor's IPv4, while the Pixel reports their IPv6. When the browser supplies its own public
 * IPv6 (client_ip_v6) we forward that; anything missing or invalid falls back to the request IP
 * exactly as before. */
const net = require('net');

function publicV6(value) {
  const s = String(value || '').trim();
  if (!s || s.length > 45 || !net.isIPv6(s)) return '';
  const l = s.toLowerCase();
  if (l === '::' || l === '::1' || l.startsWith('::ffff:') || /^(fe[89ab]|f[cd]|ff)/.test(l)) return '';
  return s;
}

module.exports = function clientIp(req, body) {
  return publicV6(body && body.client_ip_v6) ||
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    String(req.headers['x-real-ip'] || '').trim() ||
    undefined;
};
module.exports.publicV6 = publicV6;
