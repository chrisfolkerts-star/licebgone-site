/* 1) The spread explainer (#spread-x): five steps over one SVG drawing.
   Without JS, or with reduced motion, the drawing shows its last step and all five captions
   stay as a list. With JS it steps on its own every few seconds while on screen (Pause; any tap
   on the controls stops the timer), or by Back / Next / the dots.
   "Play with narration" (v3): plays audio/spread-explainer-narration.m4a, only on a tap, never
   on its own, and the steps follow the audio clock (cue starts in data-cues). Any step control,
   or the button again, stops it. Narration is an interim voice reading the on-screen captions.
   Under reduced motion the button still works: the steps change with the voice, without fades.
   2) The films (.film-play): nothing loads until a film is tapped. Then the poster link is
   swapped for a playsinline player with controls, started WITH sound (the tap is the gesture).
   The "Sound on / off" toggle sets that for every player. Without JS the link opens the mp4. */
(function(){
'use strict';
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* spread explainer */
var box=document.getElementById('spread-x');
if(box){
 var svg=box.querySelector('.spread-svg'),ctl=box.querySelector('.spread-ctl'),
  steps=box.querySelectorAll('.spread-steps li'),dots=box.querySelectorAll('.sc-dots button'),
  pause=box.querySelector('.sc-pause'),nar=box.querySelector('.narrate'),n=steps.length,at=0,timer=null,running=!still,seen=false,
  cues=(box.getAttribute('data-cues')||'').split(',').map(Number),audio=null;
 box.classList.add('js');ctl.hidden=false;
 if(still){pause.hidden=true;}
 function show(i){
  at=(i+n)%n;
  var c='spread-svg at'+(at+1);for(var k=1;k<=at+1;k++)c+=' on'+k;
  svg.setAttribute('class',c);
  for(var j=0;j<n;j++){steps[j].classList.toggle('cur',j===at);dots[j].setAttribute('aria-current',j===at?'step':'false');}
 }
 function tick(){show(at+1);arm();}
 function arm(){clearTimeout(timer);if(running&&seen&&!audio)timer=setTimeout(tick,at===n-1?9000:5200);}
 function stop(){running=false;clearTimeout(timer);pause.textContent='Play';}
 function stopVoice(){if(!audio)return;try{audio.pause();}catch(e){}audio=null;box.classList.remove('narrating');
  nar.setAttribute('aria-pressed','false');nar.querySelector('.nr-t').textContent='Play with narration';}
 function manual(i){stopVoice();stop();show(i);}
 box.querySelector('.sc-prev').addEventListener('click',function(){manual(at-1);});
 box.querySelector('.sc-next').addEventListener('click',function(){manual(at+1);});
 Array.prototype.forEach.call(dots,function(d,i){d.addEventListener('click',function(){manual(i);});});
 pause.addEventListener('click',function(){
  stopVoice();
  if(running){stop();}else{running=true;pause.textContent='Pause';arm();}
 });
 if(nar&&cues.length===n&&box.getAttribute('data-audio')){
  nar.hidden=false;
  nar.addEventListener('click',function(){
   if(audio){stopVoice();return;}
   stop();
   audio=new Audio(box.getAttribute('data-audio'));audio.preload='auto';
   var a=audio;
   box.classList.add('narrating');nar.setAttribute('aria-pressed','true');nar.querySelector('.nr-t').textContent='Stop narration';
   show(0);
   a.addEventListener('timeupdate',function(){if(a!==audio)return;var t=a.currentTime,k=0;for(var j=0;j<n;j++)if(t>=cues[j])k=j;if(k!==at)show(k);});
   a.addEventListener('ended',function(){if(a===audio)stopVoice();});
   a.addEventListener('error',function(){if(a===audio)stopVoice();});
   /* only one sound at a time: pause any film */
   Array.prototype.forEach.call(document.querySelectorAll('video.film-video'),function(o){try{o.pause();}catch(x){}});
   var p=a.play();if(p&&p.catch)p.catch(function(){stopVoice();});
  });
 }
 show(still?n-1:0);
 if(!still){
  if('IntersectionObserver' in window){
   new IntersectionObserver(function(es){es.forEach(function(e){seen=e.isIntersecting;if(seen)arm();else clearTimeout(timer);});},{threshold:.35}).observe(box);
  }else{seen=true;arm();}
 }
 window.LBG_stopNarration=stopVoice;
}

/* films */
var sound=true,tog=document.querySelector('.sound-toggle');
function players(){return document.querySelectorAll('video.film-video');}
if(tog){
 tog.hidden=false;
 tog.addEventListener('click',function(){
  sound=!sound;tog.setAttribute('aria-pressed',sound?'true':'false');
  tog.querySelector('.st-t').textContent=sound?'Sound on':'Sound off';
  Array.prototype.forEach.call(players(),function(v){v.muted=!sound;});
 });
}
var links=document.querySelectorAll('a.film-play');
Array.prototype.forEach.call(links,function(a){
 a.addEventListener('click',function(ev){
  var v=document.createElement('video');
  if(!v.canPlayType||!v.canPlayType('video/mp4'))return; /* let the link open the file */
  ev.preventDefault();
  v.controls=true;v.playsInline=true;v.muted=!sound;
  v.setAttribute('playsinline','');v.setAttribute('preload','auto');
  v.setAttribute('poster',a.getAttribute('data-poster'));
  v.setAttribute('aria-label',(a.getAttribute('aria-label')||'Film').replace(/^Play /,''));
  v.className='film-video';v.src=a.getAttribute('href');
  v.addEventListener('play',function(){
   if(window.LBG_stopNarration)window.LBG_stopNarration();
   Array.prototype.forEach.call(players(),function(o){if(o!==v){try{o.pause();}catch(x){}}});
  });
  v.addEventListener('volumechange',function(){
   /* the player's own mute button sets the section toggle too */
   if(tog&&v.muted===sound){sound=!v.muted;tog.setAttribute('aria-pressed',sound?'true':'false');tog.querySelector('.st-t').textContent=sound?'Sound on':'Sound off';}
  });
  a.parentNode.replaceChild(v,a);
  var p=v.play();
  if(p&&p.catch)p.catch(function(){v.muted=true;var q=v.play();if(q&&q.catch)q.catch(function(){});});
  try{v.focus();}catch(x){}
 });
});
})();
