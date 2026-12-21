/* Experience tabs + moments strip: play muted video loops only while visible (and on the active tab); tap the speaker for sound. */
(function(){
  var vids=[].slice.call(document.querySelectorAll('video[data-auto]'));
  if(!vids.length)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen=new WeakMap();
  function want(v){var p=v.closest('.panel');return !!seen.get(v)&&(!p||p.classList.contains('active'))&&!document.hidden;}
  function sync(){
    vids.forEach(function(v){
      if(reduce){v.controls=true;return;}
      if(want(v)){ if(v.preload==='none')v.preload='auto'; var pr=v.play(); if(pr&&pr.catch)pr.catch(function(){}); }
      else if(!v.paused){v.pause();}
    });
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){seen.set(e.target,e.isIntersecting);});sync();},{threshold:.35});
    vids.forEach(function(v){io.observe(v);});
  }else{vids.forEach(function(v){seen.set(v,true);});sync();}
  document.querySelectorAll('.panel').forEach(function(p){
    new MutationObserver(sync).observe(p,{attributes:true,attributeFilter:['class']});
  });
  document.addEventListener('visibilitychange',sync);
  document.querySelectorAll('.vid-snd').forEach(function(b){
    b.addEventListener('click',function(){
      var v=b.parentNode.querySelector('video'); if(!v)return;
      v.muted=!v.muted;
      b.setAttribute('aria-pressed',String(!v.muted));
      b.setAttribute('aria-label',v.muted?'Turn sound on':'Turn sound off');
      b.innerHTML='<i class="fa-solid '+(v.muted?'fa-volume-xmark':'fa-volume-high')+'"></i>';
      if(v.paused&&!reduce)v.play().catch(function(){});
    });
  });
})();
