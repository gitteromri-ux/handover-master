const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict');
process.chdir(__dirname);
const src=fs.readFileSync('/tmp/fa-repo/course-store.html','utf8');
const key=Buffer.from('9W0nwbVy6Ch9I8cRelBl_nsGBn-FrZbGmUjNMyAyAw0','base64url');
const boxes=src.match(/'([\w+/=]{10000,})'/g); assert.equal(boxes.length,2);
function unpack(v){const b=Buffer.from(v.slice(1,-1),'base64'),d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(0,12));d.setAuthTag(b.subarray(-16));return Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString()}
function pack(s){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv);const v="'"+Buffer.concat([iv,c.update(s),c.final(),c.getAuthTag()]).toString('base64')+"'";assert.equal(unpack(v),s);return v}
let result=src,n=0;
for(const box of boxes){ let s=unpack(box); if(!s.includes('function mountAirwallex(')) continue;
  fs.writeFileSync('pay.before.html',s);
  const A='<style>html body#fa #fa-pay#fa-pay#fa-pay#fa-pay,'; assert.equal(s.split(A).length,2);
  const RULE='/* Bank verification (3-D Secure) window: the house mobile stylesheet forces iframe{height:auto!important}, which cut it to 150px. */#threeDs iframe{height:100%!important}';
  const t=s.replace(A,'<style>'+RULE+'html body#fa #fa-pay#fa-pay#fa-pay#fa-pay,');
  assert.equal(t.length,s.length+RULE.length); fs.writeFileSync('pay.after.html',t);
  result=result.replace(box,pack(t)); n++; }
assert.equal(n,1);
// only the pay box changed
const b2=result.match(/'([\w+/=]{10000,})'/g); assert.equal(b2.length,2);
const other=boxes.find(b=>!unpack(b).includes('function mountAirwallex(')); assert(result.includes(other));
const strip=x=>{let y=x;for(const b of x.match(/'([\w+/=]{10000,})'/g)) if(unpack(b).includes('function mountAirwallex(')) y=y.replace(b,'PAYBOX');return y};
assert.equal(strip(result),strip(src));
fs.writeFileSync('candidate-3ds.html',result); console.log('OK',src.length,result.length);
