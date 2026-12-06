(function(){
'use strict';
var root=document.documentElement;
function read(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function write(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var style=read('iano-style')==='anime'?'anime':'classic';
var theme=read('iano-theme')==='light'?'light':'dark';
root.setAttribute('data-style',style);root.setAttribute('data-theme',theme);

var toggle=document.createElement('button');
toggle.type='button';toggle.className='blog-style-tgl';
function sync(){
  var is=root.getAttribute('data-style')==='anime';
  toggle.textContent=is?'Classic':'Anime'; toggle.setAttribute('aria-pressed',is?'true':'false');
  toggle.setAttribute('aria-label',is?'Switch to classic style':'Switch to anime style');
}
sync();toggle.addEventListener('click',function(){
  var is=root.getAttribute('data-style')==='anime';
  root.setAttribute('data-style',is?'classic':'anime');write('iano-style',is?'classic':'anime');sync();
});
document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(toggle);});

var lb=document.createElement('div');lb.className='blog-lightbox';lb.innerHTML='<button type="button" aria-label="Close image">×</button><img alt="">';
document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(lb);});
function openImage(src,alt){var img=lb.querySelector('img');img.src=src||'';img.alt=alt||'';lb.classList.add('open');}
lb.addEventListener('click',function(e){if(e.target===lb||e.target.closest('button'))lb.classList.remove('open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('open');});

document.addEventListener('DOMContentLoaded',function(){
  var targets='a,button,.post,.hero-img,.img-grid img,.dealer-card img';
  document.querySelectorAll(targets).forEach(function(el){
    el.addEventListener('pointerdown',function(){if(root.getAttribute('data-style')!=='anime'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;el.animate([{transform:'scale(1)'},{transform:'scale(.94) rotate(-1deg)'},{transform:'scale(1.02)'},{transform:'scale(1)'}],{duration:260,easing:'linear'});});
    el.addEventListener('click',function(){
      if(root.getAttribute('data-style')!=='anime'||matchMedia('(prefers-reduced-motion: reduce)').matches||!window.SakugaFX)return;
      var fx=window.SakugaFX,r=el.getBoundingClientRect(),x=r.left+scrollX+r.width*.5,y=r.top+scrollY+r.height*.5;
      fx.burst(x,y,{r:Math.min(30,r.width*.12),spikes:9,life:.26});
      fx.ticks(x,y,{n:3,r:Math.min(18,r.width*.16),len:7,life:.24});
      fx.kira(x+r.width*.35,y-r.height*.28,{r:6,life:.30});
    });
  });
  document.querySelectorAll('img.hero-img,img.img-grid img,.dealer-card img,.post-img').forEach(function(img){
    img.addEventListener('click',function(e){if(root.getAttribute('data-style')==='anime') {e.preventDefault();openImage(img.currentSrc||img.src,img.alt);}});
  });
});
})();
