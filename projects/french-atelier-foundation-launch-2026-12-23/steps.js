p.setDefaultTimeout(6500)
await p.frameLocator('iframe[title*="tuition"]').locator('.buy').click()
for(let [id,v] of Object.entries({fn:'Sample',ln:'Example',em:'example@example.com',ph:'2025550147'}))await p.fill('#fa-ck-'+id,v)
await p.selectOption('#fa-ck-co','US')
await p.selectOption('#fa-ck-st','NY')
await p.locator('.fa-ck-submit').first().click({force:!!process.env.WK})
await p.waitForTimeout(500)
console.log('classes',await p.locator('.jan').innerText({timeout:1200}).catch(()=>p.locator('.fa-ck-body').innerText()))
let cl=p.locator('[name=fa-ck-time]').nth(+(process.env.N||0))
await cl.evaluate(x=>x.click())
const first=await p.evaluate(()=>window.fbq?.queue?.map(a=>[a[1],a[3]?.eventID])||[])
await p.click('#fa-ck-pay',{force:!!process.env.WK})
await p.waitForTimeout(1800)
await dump('payment')
console.log('DISPLAY',await p.evaluate(()=>[document.querySelector('#payStatus')?.innerText,document.querySelector('#sumSub')?.innerText,location.pathname,window.innerWidth,document.documentElement.scrollWidth]))
console.log('BEFORE',await p.evaluate(()=>[window.boxWidth,document.body.innerText.slice(-390),window.fbq?.queue?.map(x=>x[1])]))
console.log('LOCK',await p.evaluate(async mode=>{
 if(mode?.startsWith('pp')){
 document.querySelector('[data-tab=paypal]').click()
 await pp.createOrder({},{order:{create:async()=>1}})
 await pp.onApprove({},{order:{capture:async()=>({status:'COMPLETED',purchase_units:[{payments:{captures:[{id:'test',status:'COMPLETED',amount:{value:mode==='ppbad'?80:79,currency_code:'USD'}}]}}]})}})
 return document.getElementById('payStatus').innerText
 }
 if(!window.hooks)return 'no-card'
 hooks.clickConfirmButton?.();hooks.submit?.()
 if(mode==='cancel'){hooks.cancel();return window.FA_PAYMENT_LOCKED}
 if(['error','unknown','retry','late','reload'].includes(mode)){
 hooks.error({detail:{error:{code:['unknown','late','reload'].includes(mode)?'NETWORK_ERROR':'authentication_declined'}}})
 if(mode!=='retry'&&mode!=='late')return JSON.stringify([window.FA_PAYMENT_LOCKED,document.getElementById('payStatus').innerText])
 if(mode==='retry'){
 if(window.FA_PAYMENT_LOCKED)throw Error('retry blocked')
 hooks.submit()
 }
 }
 let e={detail:{intent:{id:mode==='mismatch'?'different':'local',amount:79,currency:'USD',status:'SUCCEEDED'}}}
 hooks.success(e);hooks.success(e)
 return JSON.stringify([window.FA_PAYMENT_LOCKED,document.getElementById('payStatus').innerText])
},process.env.MODE))
await p.waitForTimeout(350)
for(let n=0;n<50&&events.filter(e=>e.event_name==='ViewContent').length<2;n++)await p.waitForTimeout(100)
if(process.env.MODE==='reload'){
 first.push(...await p.evaluate(()=>window.fbq.queue.map(a=>[a[1],a[3]?.eventID])))
 await p.reload();await p.waitForTimeout(1600);console.log('RELOAD',events.filter(e=>e.ProductID).length,await p.evaluate(()=>[!!window.hooks,document.querySelector('#payStatus')?.innerText]))
}
const ord=events.find(x=>x.ProductID), ev=events.filter(x=>x.event_name),q=await p.evaluate(()=>window.fbq?.queue?.map(x=>[x[1],x[3]?.eventID])||[])
console.log('CHECK',process.env.MODE,ev.every(x=>first.concat(q).some(y=>y[0]===x.event_name&&y[1]===x.event_id)),ev.every(x=>!x.content_ids||x.content_ids.join()==='fa-course'),ev.every(x=>x.fbc?.endsWith('.TESTonlyAbC123_xY-Z')),decodeURIComponent(ord.DynamicParameters).includes('79 then 4 payments of 179 Total 795'),await p.evaluate(()=>document.querySelector('#fallbackBox')?.innerText?.slice(0,115)))
console.log('RESULT',ord?.GroupNum,ord?.PreferredCourseId,ord?.FirstPayment,ord?.LeftToPay,ev.map(x=>x.event_name+':'+x.value).join(','),new Set(ev.map(x=>x.fbc)).size,ev.slice(2).every(x=>q.some(y=>y[1]===x.event_id)),await p.evaluate(()=>window.boxWidth),events.filter(x=>x.PaymentMethod).length)
