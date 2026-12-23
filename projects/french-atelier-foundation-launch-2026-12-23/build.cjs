const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict')
process.chdir(__dirname)
process.umask(0o077)
const src=fs.readFileSync('origin.html','utf8')
const key=Buffer.from(new URLSearchParams(new URL(fs.readFileSync('adlink','utf8')).hash.slice(1)).get('invite'),'base64url')
const boxes=src.match(/'([\w+/=]{10000,})'/g)
assert.equal(boxes.length,2)
function unpack(v){
 const b=Buffer.from(v.slice(1,-1),'base64'),d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(0,12))
 d.setAuthTag(b.subarray(-16))
 return Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString()
}
function pack(s){
 const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv)
 const v="'"+Buffer.concat([iv,c.update(s),c.final(),c.getAuthTag()]).toString('base64')+"'"
 assert.equal(unpack(v),s);return v
}
function sub(s,a,b){
 if(s.split(a).length!==2)throw Error('Anchor count '+(s.split(a).length-1)+': '+a.slice(0,60))
 return s.replace(a,()=>b)
}
let result=src
for(let box of boxes){
 let s=unpack(box)
 const pay=s.includes('function mountAirwallex(')
 console.log(pay?'payment':'landing',s.length)
 const replace=(a,b)=>{s=sub(s,a,b)}
 replace("content_ids: Object.keys(PLANS), content_type: 'product', content_name: PRODUCT_NAME","content_ids: ['fa-course'], content_type: 'product', content_name: PLANS['fa-course'].content_name")
 replace("vc.content_name = PRODUCT_NAME;", "vc.content_name = vcData.content_name;")
 replace("root.fbq('track', name, pixelData,", "root.fbq(opts && opts.custom ? 'trackCustom' : 'track', name, pixelData,")
 replace("track: track, release: RELEASE,",`action: function(name) {
      try {
        if (name !== 'Enroll_Click' && name !== 'Pay_Click') return;
        var id='fa_'+name+'_'+pageSession+'_'+(++actionCount);
        var payload=basePayload(name,id,identity(''));
        var data={content_ids:['fa-course'],content_type:'product',content_name:PLANS['fa-course'].content_name,product_line:PRODUCT_LINE};
        Object.assign(payload,data);
        return dispatch(name,data,payload,{custom:true});
      } catch (ignore) {}
    },
    track: track, release: RELEASE,`)
 replace('var pvQueued = false;', 'var actionCount = 0, pvQueued = false;')
 replace("'x', String(p.numberOfPayments), 'Total'", "'then', String(p.numberOfPayments - 1), 'payments', 'of', String(p.monthly), 'Total'")
 if(!pay){
 replace("if(e.data==='enroll-course'&&Date.now()<sale)document.querySelector('[data-fa-buy]').click();",`if(e.data==='enroll-course'&&Date.now()<sale){
  try{window.FA_META.action('Enroll_Click')}catch(ignore){}
  document.querySelector('[data-fa-buy]').click();
 }`)
 }else{
 replace('function mountAirwallex(details, v){',`var uncertain=false, paypalBusy=false;
  window.addEventListener('pagehide',function(){
    if(ids && window.FA_PAYMENT_LOCKED && !paid)rememberResult('pending');
  });
  window.addEventListener('pageshow',function(e){
    if(e.persisted && ids && window.FA_PAYMENT_LOCKED && !paid)holdPayment();
  });
  function rememberResult(state){
    try { sessionStorage.setItem('fa_foundation_result_'+ids.orderid,state); } catch(ignore){}
  }
  function holdPayment(){
    uncertain=true;
    rememberResult('pending');
    window.FA_PAYMENT_LOCKED=true;
    $('payTabs').style.display='none';
    $('cardBox').style.display='none';
    $('paypalBox').style.display='none';
    $('payStatus').style.display='';
    status('Payment status is not confirmed. Do not pay again. Contact '+CFG.advisorEmail+' with order #'+ids.orderid+'.','warn');
  }
  function mountAirwallex(details, v){`)
 replace("ids = _ids; status('Loading your secure payment form…');",`ids = _ids;
    var previous='';
    try {previous=sessionStorage.getItem('fa_foundation_result_'+ids.orderid);}catch(ignore){}
    if(previous){ holdPayment(); if(previous==='paid')status('Payment already received for order #'+ids.orderid+'. Do not pay again.','ok');return; }
    status('Loading your secure payment form…');`)
 replace("if (!details) throw new Error('DETAILS_FAILED');","if(uncertain)return; if (!details) throw new Error('DETAILS_FAILED');")
 replace("function lockPayment(){ window.FA_PAYMENT_LOCKED=true; }",`function lockPayment(){
      if(paid || quoteChanged || window.FA_PAYMENT_LOCKED) return;
      window.FA_PAYMENT_LOCKED=true;
      try{window.FA_META.action('Pay_Click')}catch(ignore){}
    }`)
 replace("window.FA_PAYMENT_LOCKED = true;\n        return orderReady",`window.FA_PAYMENT_LOCKED = true;
        try{window.FA_META.action('Pay_Click')}catch(ignore){}
        return orderReady`)
 const errorLine=s.split('\n').find(l=>l.includes("dropIn.on('error', function(evt)"))
 replace(errorLine,`    dropIn.on('cancel',function(){
      if(quoteChanged || paid || uncertain || paypalBusy)return;
      window.FA_PAYMENT_LOCKED=false;
      status('Payment cancelled. You can try again or choose another payment method.','ready');
    });
    dropIn.on('error', function(evt){
      if(quoteChanged || paid || uncertain || paypalBusy)return;
      clearTimeout(readyTimer);
      var err=evt && evt.detail && (evt.detail.error||evt.detail)||{};
      var code=String(err.code||'').toLowerCase();
      var msg=String(err.message||'').trim().toLowerCase();
      var declined=/^(authentication_declined|card_declined|issuer_declined|payment_declined|declined_by_issuer|insufficient_funds|card_expired|expired_card)$/.test(code)||
        (!code && /^(declined|card declined|payment declined|your card was declined)[.!]?$/.test(msg));
      var invalid=/^(invalid_cvc|invalid_cvv|invalid_card_number|invalid_expiry_date|invalid_card_details)$/.test(code);
      if(declined||invalid){
        window.FA_PAYMENT_LOCKED=false;
        status(invalid?'Please check your card details and try again.':code==='authentication_declined'?'Your bank did not confirm this payment. Please try the verification again or use another card.':'Your payment was declined. Please check your card details or use another payment method.','warn');
      }else if(window.FA_PAYMENT_LOCKED){
        holdPayment();
      }else{
        status('Please check the payment form. If the problem continues, contact '+CFG.advisorEmail+'.','warn');
      }
    });`)
 replace("if (paid) return;\n      paid = true;",`if (paid || quoteChanged) return;
      clearTimeout(readyTimer);
      var confirmation=evt && evt.detail && evt.detail.intent;
      if(confirmation && ((confirmation.id && confirmation.id!==v.intentId) ||
          (confirmation.status && confirmation.status!=='SUCCEEDED') ||
          (confirmation.currency && confirmation.currency!=='USD') ||
          (confirmation.amount!=null && Number(confirmation.amount)!==cardSnapshot.amount))){
        holdPayment();
        return;
      }
      paid = true; rememberResult('paid');`)
 replace("paid=true; window.FA_PAYMENT_LOCKED=false;", "paid=true; rememberResult('paid'); window.FA_PAYMENT_LOCKED=false;")
 replace('return orderReady.then(function(){ ppSnapshot=', 'paypalBusy=true; return orderReady.then(function(){ ppSnapshot=')
 replace('window.FA_PAYMENT_LOCKED=false; throw e;', 'paypalBusy=false; window.FA_PAYMENT_LOCKED=false; throw e;')
 replace('if(!started)window.FA_PAYMENT_LOCKED=false;', 'if(!started&&paypalBusy){paypalBusy=false;window.FA_PAYMENT_LOCKED=false;}')
 replace('if (!started) { window.FA_PAYMENT_LOCKED=false;', 'if (!started && paypalBusy) { paypalBusy=false;window.FA_PAYMENT_LOCKED=false;')
 replace("if (!ok) { st.textContent = 'We could not verify the PayPal payment result for order #' + ids.orderid + '. Do not pay again. Contact ' + CFG.advisorEmail + '.'; return; }","if(!ok){holdPayment();return;}")
 replace("st.textContent = 'We could not confirm the PayPal payment status. Do not pay again. Contact ' + CFG.advisorEmail + '.';", "if(!paid)holdPayment();")
 replace("clearTimeout(readyTimer); if(quoteChanged)return;", "clearTimeout(readyTimer); if(quoteChanged||paid||uncertain)return;")
 replace("if(!quoteChanged)status('The secure card form", "if(!quoteChanged&&!paid&&!uncertain)status('The secure card form")
 replace("if (!window.paypal || !window.paypal.Buttons) { paypalRendered = false; st.textContent = 'Loading PayPal…'; setTimeout(renderPayPal, 600); return; }", "if (!window.paypal || !window.paypal.Buttons) { paypalRendered=false; if((renderPayPal.tries=(renderPayPal.tries||0)+1)>20){st.textContent='PayPal could not load. Please choose another payment method or contact '+CFG.advisorEmail+'.';return;} st.textContent='Loading PayPal…';setTimeout(renderPayPal,600);return; }")
 }
 result=sub(result,box,pack(s))
}
fs.writeFileSync('candidate.html',result)
