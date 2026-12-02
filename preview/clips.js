/* Motion. 1) Loops: each <figure data-clip> holds a poster photo and a muted, looping <video>
   whose file is in data-mp4. A clip loads and plays only while it is on screen.
   2) Explainers: each <article class="explainer" data-src> gets its animated explainer page
   (explainers/*.html, stage only) in an iframe, loaded when it nears the screen. Not on phones.
   With reduced motion, or if a file is missing or cannot play, the poster photo and the
   drawn explainer stay. */
(function(){
'use strict';
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(still)return;
var hasIO='IntersectionObserver' in window;

/* explainers */
/* On phones the explainer's caption bar fills a small frame, so phones keep the drawn panels. */
var wide=!(window.matchMedia&&window.matchMedia('(max-width:600px)').matches);
var exs=wide?Array.prototype.slice.call(document.querySelectorAll('.explainer[data-src]')):[];
if(exs.length){
 var wrap=exs[0].parentNode;wrap.classList.add('live');
 exs.forEach(function(a){
  var box=document.createElement('div');box.className='ex-stage';
  a.insertBefore(box,a.firstChild);a.classList.add('live');
  a._load=function(){if(a._loaded)return;a._loaded=true;
   var f=document.createElement('iframe');f.src=a.getAttribute('data-src')+'?capture=1';
   f.title=a.getAttribute('data-title')||'Animated explainer';f.setAttribute('tabindex','-1');
   f.loading='lazy';box.appendChild(f);};
 });
 if(!hasIO)exs.forEach(function(a){a._load();});
 else{var eio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target._load();eio.unobserve(e.target);}});},{rootMargin:'400px 0px'});
  exs.forEach(function(a){eio.observe(a);});}
}

/* loops */
var vids=Array.prototype.slice.call(document.querySelectorAll('[data-clip] video[data-mp4]'));
function arm(v){
 if(v._armed)return;v._armed=true;
 var box=v.parentNode;
 var hide=function(){v.hidden=true;box.classList.remove('playing');try{v.pause();}catch(e){}};
 v.addEventListener('error',hide);
 v.addEventListener('playing',function(){box.classList.add('playing');});
 var ph=v.getAttribute('data-mp4-phone'),s=document.createElement('source');s.type='video/mp4';s.src=(ph&&window.matchMedia&&window.matchMedia('(max-width:860px)').matches)?ph:v.getAttribute('data-mp4');
 s.addEventListener('error',hide);
 v.muted=true;v.appendChild(s);v.load();
}
function play(v){arm(v);var p=v.play();if(p&&p.catch)p.catch(function(){});}
if(!hasIO){vids.forEach(play);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){
 var v=e.target;if(e.isIntersecting)play(v);else if(v._armed){try{v.pause();}catch(x){}}
});},{rootMargin:'200px 0px'});
vids.forEach(function(v){io.observe(v);});
})();
