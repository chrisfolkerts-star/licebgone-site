/* v3 page behaviour.
   1) Nav menu on narrow screens (the logo and the quote pill stay; the five links fold away).
   2) Hero pause: stops and restarts the field-guide loop. Hidden under reduced motion,
      where clips.js shows the poster only.
   3) The #group drawn sequence (#seq): building -> the group -> the loupe on the one missed
      contact. Plays ONCE when half of it is on screen, about 3.6 s a beat, then rests on the last
      beat. Dots step it, Replay runs it again. No loop. Without JS, or with reduced motion, the
      last drawing shows with all three captions. */
(function(){
'use strict';
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1 nav */
var nb=document.querySelector('.nav-menu'),nav=document.getElementById('nav');
if(nb&&nav){
 nb.addEventListener('click',function(){var o=nav.classList.toggle('open');nb.setAttribute('aria-expanded',o?'true':'false');nb.textContent=o?'Close':'Menu';});
 Array.prototype.forEach.call(nav.querySelectorAll('a'),function(a){a.addEventListener('click',function(){nav.classList.remove('open');nb.setAttribute('aria-expanded','false');nb.textContent='Menu';});});
}

/* 2 hero pause */
var hp=document.querySelector('.hero-pause'),hv=document.querySelector('.hero-media video');
if(hp&&hv&&!still){
 hp.hidden=false;var paused=false;
 hp.addEventListener('click',function(){
  paused=!paused;hp.setAttribute('aria-pressed',paused?'true':'false');hp.textContent=paused?'Play':'Pause';
  if(paused){try{hv.pause();}catch(e){}hv.dataset.held='1';}
  else{delete hv.dataset.held;var p=hv.play();if(p&&p.catch)p.catch(function(){});}
 });
 /* clips.js restarts loops that come back on screen; respect a pause */
 hv.addEventListener('play',function(){if(hv.dataset.held){try{hv.pause();}catch(e){}}});
}

/* 3 the sequence */
var seq=document.getElementById('seq');
if(!seq||still)return;
var dots=seq.querySelectorAll('.sc-dots button'),ctl=seq.querySelector('.seq-ctl'),T=[],beat=3,played=false;
seq.classList.add('js');ctl.hidden=false;
function show(b){beat=b;seq.classList.remove('b1','b2','b3');seq.classList.add('b'+b);
 for(var i=0;i<dots.length;i++)dots[i].setAttribute('aria-current',i===b-1?'step':'false');}
function clear(){T.forEach(clearTimeout);T=[];}
function run(){clear();show(1);T.push(setTimeout(function(){show(2);},3600));T.push(setTimeout(function(){show(3);},7600));}
Array.prototype.forEach.call(dots,function(d,i){d.addEventListener('click',function(){clear();show(i+1);});});
seq.querySelector('.seq-replay').addEventListener('click',run);
show(1);
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!played){played=true;run();io.disconnect();}});},{threshold:.5});
 io.observe(seq.querySelector('.seq-stage'));
}else{run();}
})();
