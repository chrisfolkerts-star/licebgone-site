/* Gallons stepper: the − and + buttons move the gallons field by one case (4 gallons),
   then fire the field's input event so site.js recomputes the total. */
(function(){
'use strict';
var f=document.getElementById('quote-form');if(!f)return;
var g=f.elements.gallons;
Array.prototype.forEach.call(f.querySelectorAll('.step'),function(b){
 b.addEventListener('click',function(){
  var n=Math.floor(Number(g.value))||0,d=Number(b.getAttribute('data-step'));
  n=Math.round(n/4)*4+d;n=Math.max(4,Math.min(2000,n));
  g.value=n;g.dispatchEvent(new Event('input',{bubbles:true}));
 });
});
})();
