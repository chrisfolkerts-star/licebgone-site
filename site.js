(function(){
'use strict';
var C=window.LBG||{},price=Number(C.price)||99.95,caseSize=Number(C.caseSize)||4;
var isSet=function(v){return !!v&&!/PLACEHOLDER|example\.invalid/i.test(v);};
var email=C.quoteEmail||'',info=C.infoEmail||'';
var money=function(n){n=Math.round(n*100)/100;var d=n%1?2:0;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:2});};
var $=function(id){return document.getElementById(id);};
var all=function(sel,fn){Array.prototype.forEach.call(document.querySelectorAll(sel),fn);};
var missing=[];

all('[data-price]',function(e){e.textContent=money(price);});
all('[data-case]',function(e){e.textContent=money(price*caseSize);});
if(C.photo)all('[data-photo]',function(e){e.src=C.photo;});
all('[data-year]',function(e){e.textContent=new Date().getFullYear();});

// Email links. A placeholder address is shown as a marked blank and is not clickable.
all('[data-mail]',function(e){
 var which=e.getAttribute('data-mail'),a=which==='info'?info:email;
 if(isSet(a)){e.textContent=a;e.href='mailto:'+a;}
 else{e.removeAttribute('href');e.className='blank';e.textContent=which==='info'?'[[BLANK: questions email address]]':'[[BLANK: quote email address]]';}
});
if(!isSet(email))missing.push('quote email address');
if(!isSet(info))missing.push('questions email address');

// Seller details. Empty ones are shown as marked blanks.
var fills={sellerName:"seller's legal name",sellerAddress:'business mailing address',sellerPhone:'phone number',sellerState:'governing state',liveDate:'date this page goes live'};
Object.keys(fills).forEach(function(k){
 var v=(C[k]||'').trim();
 all('[data-fill="'+k+'"]',function(e){if(v){e.textContent=v;if(e.hasAttribute('data-tel')){var d=v.replace(/\D/g,'');e.href='tel:+'+(d.length===10?'1'+d:d);}}else{e.removeAttribute('href');e.className='blank';e.textContent='[[BLANK: '+fills[k]+']]';}});
 if(!v)missing.push(fills[k]);
});
var inPage=document.querySelectorAll('main .blank:not([data-fill]):not([data-mail]), main .check').length;

// Draft bar: shows while anything is still blank, and names what is missing.
if(missing.length||inPage){
 var bar=document.createElement('p');bar.className='draft';bar.id='draft-bar';bar.setAttribute('role','note');
 bar.textContent='Draft copy. Not live. Still blank: '+missing.concat(inPage?[inPage+' marked item'+(inPage===1?'':'s')+' on this page']:[]).join(', ')+'.';
 document.body.prepend(bar);
}

var form=$('quote-form');if(!form)return;
var gallons=form.elements.gallons;
function count(){var n=Math.floor(Number(gallons.value));return n>=4&&n<=2000&&n%4===0?n:0;}
function total(){var n=count();$('total').textContent=n?money(n*price):'—';var cases=Math.floor(n/caseSize),loose=n%caseSize;
 $('total-note').textContent=n?((cases?cases+(cases===1?' case of four':' cases of four'):'')+(cases&&loose?' and ':'')+(loose?loose+(loose===1?' single gallon':' single gallons'):'')+'. Plus shipping, shown in your written quote.'):'Enter gallons in cases of 4 (4, 8, 12 …).';}
gallons.addEventListener('input',total);total();
function fail(text,field){var e=$('form-error');e.textContent=text;e.hidden=false;if(field)field.focus();}

form.addEventListener('submit',function(ev){
 ev.preventDefault();$('form-error').hidden=true;var f=form.elements,n=count();
 if(!n)return fail('Enter gallons in cases of 4 (4, 8, 12 …).',f.gallons);
 if(!f.name.value.trim())return fail('Please add your name.',f.name);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()))return fail('Please add an email address we can reply to.',f.email);
 if(!f.ship.value.trim())return fail('Please add the shipping city, state and ZIP so we can prepare your quote.',f.ship);
 var pay=form.querySelector('input[name="pay"]:checked').value;
 var subject='Lice B Gone quote request: '+n+(n===1?' gallon':' gallons');
 var lines=['Quote request','','Gallons: '+n,'Product total: '+money(n*price)+' ('+money(price)+' each), plus shipping','Payment: '+pay,'Name: '+f.name.value.trim(),'Organization: '+(f.org.value.trim()||'-'),'Email: '+f.email.value.trim(),'Phone: '+(f.phone.value.trim()||'-'),'Ship to: '+f.ship.value.trim(),'Notes: '+(f.notes.value.trim()||'-')];
 var body=lines.join('\n');
 // To the quote address, with the questions address copied (1 Dec 2026).
 var href='mailto:'+email+'?'+(isSet(info)?'cc='+encodeURIComponent(info)+'&':'')+'subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 // No outside service: the request is written into the visitor's own email app. Nothing leaves this page by itself.
 form.hidden=true;
 $('sent-to').textContent=email;$('sent-to').className=isSet(email)?'':'blank';
 if($('sent-cc')){$('sent-cc').textContent=info;$('sent-cc').className=isSet(info)?'':'blank';}
 $('sent-subject').textContent=subject;$('sent-body').textContent=body;
 $('open-mail').href=href;
 $('sent').hidden=false;$('sent').scrollIntoView({block:'start'});
 window.LBG_lastMailto=href;
 if(!C.noAutoOpen)location.href=href;
});
var copy=$('copy-req');
if(copy)copy.addEventListener('click',function(){
 var text='To: '+$('sent-to').textContent+($('sent-cc')?'\nCc: '+$('sent-cc').textContent:'')+'\nSubject: '+$('sent-subject').textContent+'\n\n'+$('sent-body').textContent;
 var ok=function(){copy.textContent='Copied';};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,function(){copy.textContent='Press and hold the text to copy';});}
 else{var r=document.createRange();r.selectNodeContents($('sent-body'));var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok();}catch(e){copy.textContent='Press and hold the text to copy';}}
});
var again=$('edit-req');
if(again)again.addEventListener('click',function(){$('sent').hidden=true;form.hidden=false;form.scrollIntoView({block:'start'});});
})();
