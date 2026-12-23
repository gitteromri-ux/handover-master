const fs=require('fs'),a=require('assert/strict'),mod=require('./proposed/fa-capi.js'),prev=require('./baseline/fa-capi.js')
let req={method:'POST',headers:{origin:mod.ORIGIN,'user-agent':'offline-browser'}}
let now=Date.now()
for (const name of process.argv.slice(2)){
 const arr=JSON.parse(fs.readFileSync('events'+name+'.json')),ev=arr.filter(e=>e.event_name)
 a(ev.length>=6);a.equal(new Set(ev.map(e=>e.event_id)).size,ev.length)
 for(const x of ev){
  a(mod.isFaRequest(req,x))
  const y=mod.buildEvent(x,req,now)
  a(y.event);a.equal(x.event_id,y.event.event_id);a.equal(x.event_name,y.event.event_name)
  a.equal(x.fbc,y.event.user_data.fbc);a.equal(x.fbp,y.event.user_data.fbp)
  if(x.content_ids)a.deepEqual(y.event.custom_data.content_ids,['fa-course'])
  if(x.value)a.equal(y.event.custom_data.value,79)
  if(x.event_name==='Purchase'){a.equal(y.event.event_id,x.order_id);a.equal(y.event.user_data.em[0].length,64);a.equal(y.event.user_data.ph[0].length,64)}
  if(!['Enroll_Click','Pay_Click'].includes(x.event_name)){
   const old={...x,url:mod.ORIGIN+'/enroll-checkout.html'}
   a.deepEqual(mod.buildEvent(old,req,now),prev.buildEvent(old,req,now))
  }
 }
 console.log(name,ev.length,'matched',ev.filter(x=>x.event_name==='Purchase').length,'purchases')
}
for(const path of ['/','/course-store-fake','/course-store/child'])a(!mod.isFaRequest(req,{source:'french-atelier',url:mod.ORIGIN+path}))
a(!mod.isFaRequest(req,{source:'french-atelier',url:'https://example.org/course-store'}))
a(!mod.isFaRequest({...req,headers:{origin:'https://example.org'}},{source:'french-atelier',url:mod.ORIGIN+'/course-store'}))
