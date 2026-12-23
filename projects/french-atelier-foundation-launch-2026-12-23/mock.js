const mode=process.env.MODE
if(u.hostname==='www.paypal.com'){await r.fulfill({contentType:'application/javascript',body:'window.paypal={Buttons:opts=>({render:()=>window.pp=opts})}'});return true}
if(u.hostname==='static.airwallex.com'&&mode!=='missing'){
await r.fulfill({contentType:'application/javascript',body:"window.AirwallexComponentsSDK={init:async()=>{},createElement:async()=>({on:(k,v)=>(window.hooks??={})[k]=v,mount:x=>{window.boxWidth=x.getBoundingClientRect().width;setTimeout(()=>hooks.ready(),100)}})}"});return true}
if(!data)return false
let out={ok:true,events_received:1,queued:true}
const ids={OrderId:99999991,StudentId:99999992,PreferredCourseId:events.find(x=>x.ProductID)?.PreferredCourseId}
if(s==='/api/lead/ecomm')out=ids
if(s==='/api/checkout/details')out={...ids,PaymentID:99999993,AmountToCharge:mode==='price'?89:79,NumOfPayments:4,OrderCoursePrice:795,PaymentPerMonth:179,CurrencyCode:'USD',Airwallex:{paymentIntentId:'local',amount:79,currency:'USD',clientSecret:'local'},AirwallexOptions:{mode:'recurring',customer_id:'local',payment_consent:{}},PreferredCourseId:mode==='class'?123:ids.PreferredCourseId}
if(s==='/api/checkout/details'&&mode==='wrongorder')out.OrderId++
await r.fulfill({json:out,headers:{'access-control-allow-origin':'*'}});return true
