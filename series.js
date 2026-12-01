/* 1) The spread explainer (#spread-x): five steps over one SVG drawing.
   Without JS, or with reduced motion, the drawing shows its last step and all five captions
   stay as a list. With JS it steps: on its own every few seconds while it is on screen
   (pause button; any tap on the controls stops the timer), or by Back / Next / the dots.
   2) The films (.film-play): nothing loads until a film is tapped. Then the poster link is
   swapped for a muted, playsinline player with controls. Without JS the link opens the mp4. */
(function(){
'use strict';
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* spread explainer */
var box=document.getElementById('spread-x');
if(box&&!still){
 var svg=box.querySelector('.spread-svg'),ctl=box.querySelector('.spread-ctl'),
  steps=box.querySelectorAll('.spread-steps li'),dots=box.querySelectorAll('.sc-dots button'),
  pause=box.querySelector('.sc-pause'),n=steps.length,at=0,timer=null,running=true,seen=false;
 box.classList.add('js');ctl.hidden=false;
 function show(i){
  at=(i+n)%n;
  var c='spread-svg at'+(at+1);for(var k=1;k<=at+1;k++)c+=' on'+k;
  svg.setAttribute('class',c);
  for(var j=0;j<n;j++){steps[j].classList.toggle('cur',j===at);dots[j].setAttribute('aria-current',j===at?'step':'false');}
 }
 function tick(){show(at+1);arm();}
 function arm(){clearTimeout(timer);if(running&&seen)timer=setTimeout(tick,at===n-1?9000:5200);}
 function stop(){running=false;clearTimeout(timer);pause.textContent='Play';}
 box.querySelector('.sc-prev').addEventListener('click',function(){stop();show(at-1);});
 box.querySelector('.sc-next').addEventListener('click',function(){stop();show(at+1);});
 Array.prototype.forEach.call(dots,function(d,i){d.addEventListener('click',function(){stop();show(i);});});
 pause.addEventListener('click',function(){
  if(running){stop();}else{running=true;pause.textContent='Pause';arm();}
 });
 show(0);
 if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){es.forEach(function(e){seen=e.isIntersecting;if(seen)arm();else clearTimeout(timer);});},{threshold:.35}).observe(box);
 }else{seen=true;arm();}
}

/* films */
var links=document.querySelectorAll('a.film-play');
Array.prototype.forEach.call(links,function(a){
 a.addEventListener('click',function(ev){
  var v=document.createElement('video');
  if(!v.canPlayType||!v.canPlayType('video/mp4'))return; /* let the link open the file */
  ev.preventDefault();
  v.controls=true;v.muted=true;v.defaultMuted=true;v.playsInline=true;
  v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('preload','none');
  v.setAttribute('poster',a.getAttribute('data-poster'));
  v.setAttribute('aria-label',(a.getAttribute('aria-label')||'Film').replace(/^Play /,''));
  v.className='film-video';v.src=a.getAttribute('href');
  v.addEventListener('play',function(){
   Array.prototype.forEach.call(document.querySelectorAll('video.film-video'),function(o){if(o!==v){try{o.pause();}catch(x){}}});
  });
  a.parentNode.replaceChild(v,a);
  var p=v.play();if(p&&p.catch)p.catch(function(){});
  try{v.focus();}catch(x){}
 });
});
})();
