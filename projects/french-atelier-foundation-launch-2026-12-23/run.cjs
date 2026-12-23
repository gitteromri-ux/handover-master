const pw=require('/home/user/node_modules/playwright'),fs=require('fs'),cp=require('child_process')
process.chdir(__dirname)
const url=new URL(fs.readFileSync('adlink','utf8'))
url.search='?cid=116980&adGroupID=108761&utm_source=Facebook&utm_medium=Topic&utm_campaign=120251205793250546&utm_term=120251212250640546&utm_content=120252148169950546&creative=120252148169950546&placement=instagram_feed&fbclid=TESTonlyAbC123_xY-Z'
;(async()=>{
const wk=process.env.WK, b=await (wk?pw.webkit:pw.chromium).launch({executablePath:wk?'/home/user/.cache/ms-playwright/webkit-2370/pw_run.sh':pw.chromium.executablePath(),args:wk?[]:['--no-sandbox']})
try{
let p=await b.newPage({viewport:{width:+process.env.W||390,height:850},serviceWorkers:'block',timezoneId:'America/New_York',isMobile:!process.env.W})
const events=[],logs=[]
p.on('console',m=>{if(m.text().match(/pixel|facebook|refused|fbq/i))console.log('warning',m.text().split('?')[0].slice(0,130))})
p.on('pageerror',e=>console.log('err',e.message.slice(0,90)))
await p.route('**/*',async r=>{
const req=r.request(),u=new URL(req.url()),s=u.pathname
if(process.env.PIX&&/facebook|fbcdn/.test(u.hostname))console.log('META',u.hostname,s.slice(0,55))
if(process.env.PIX&&u.hostname==='connect.facebook.net'&&s.endsWith('/fbevents.js'))return r.fulfill({path:'pixel.tmp',contentType:'application/javascript'})
if(process.env.PIX&&u.hostname==='connect.facebook.net'&&s.startsWith('/signals/config/4075596186030950')){
if(!fs.existsSync('matched.tmp')&&!u.href.includes('invite'))cp.execFileSync('curl',['-fsSL','--max-time','10',u.href,'-o','matched.tmp'])
return r.fulfill({path:'matched.tmp',contentType:'application/javascript'})}
if(s==='/tr/'||s==='/tr'){let q=new URLSearchParams(u.search||req.postData());logs.push([q.get('ev'),q.get('eid'),q.get('fbc'),q.get('fbp')]);return r.fulfill({status:204})}
if(req.method()==='GET'&&u.origin===url.origin&&(/\.(css|js|html)$/.test(s)||s==='/course-store'||s==='/')){
let file=s==='/course-store'?(process.env.TESTFILE||'candidate.html'):'asset'+s.replaceAll('/','_')
if(!fs.existsSync(file))cp.execFileSync('curl',['-fsSL','--max-time','8',u.origin+s,'-o',file])
return r.fulfill({path:file,contentType:s.endsWith('.js')?'application/javascript':s.endsWith('.css')?'text/css':'text/html'})}
if(req.resourceType()==='image'||req.resourceType()==='font'||req.resourceType()==='media')return r.abort()
let data;try{data=req.postDataJSON()}catch{}
if(data){events.push(data);console.log('POST',s,data.event_name||data.eventName||Object.keys(data).slice(0,5))}
else if(req.resourceType()==='script'||req.resourceType()==='fetch')console.log('blocked',u.hostname,s.slice(0,65))
if(fs.existsSync('mock.js')&&await eval('(async()=>{'+fs.readFileSync('mock.js','utf8')+'})()'))return
return r.fulfill({status:200,contentType:'application/json',body:'{}',headers:{'access-control-allow-origin':'*'}})
})
await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1100)
const dump=async(n)=>{await p.waitForTimeout(450);fs.writeFileSync(n+'.html',await p.content());console.log(n,new URL(p.url()).pathname,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.innerText.slice(0,420),[...document.scripts].filter(s=>s.src).map(s=>s.src.split('?')[0].split('/').pop()),document.cookie.includes('TESTonly')]))}
await dump('land')
if(fs.existsSync('steps.js'))await eval('(async()=>{'+fs.readFileSync('steps.js','utf8')+'})()')
fs.writeFileSync('events'+(process.env.MODE||process.env.N||'')+'.json',JSON.stringify(events))
console.log('PIX',JSON.stringify(logs.map(([name,id,c,b])=>[name,events.some(x=>x.event_id===id&&x.event_name===name&&x.fbc===c&&x.fbp===b)])))
}finally{await b.close()}
})()
