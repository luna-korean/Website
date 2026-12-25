/* Luna interstitial (Mondiad zone 86245). Kill switch: ON=false
   Every trusted tap on the two buttons is a load ATTEMPT. Mondiad itself
   decides whether to show (once per page load, then a 24h cap). Its flags
   are never read or cleared here. */
(function(){try{
var ON=true;if(!ON)return;
var SRC='https://ss.hokmnd.com/interstitial.js',ID='dd9cbbd6-02cc-439a-b846-180812ef56e5',KEY='luna-int-next';
var onChallenge=/daily-challenge\.html$/.test(location.pathname);
var armed=false,ad=null,media=[];
var proto=window.HTMLMediaElement&&HTMLMediaElement.prototype;
if(proto){var play=proto.play;proto.play=function(){
  if(media.indexOf(this)<0)media.push(this);
  var r=play.apply(this,arguments);if(ad)this.pause();return r;};}
function playing(){
  return media.concat([].slice.call(document.querySelectorAll('audio,video'))).some(function(a){return !a.paused&&!a.ended&&!a.error})
    ||!!(window.speechSynthesis&&speechSynthesis.speaking);
}
function quiet(){
  media.concat([].slice.call(document.querySelectorAll('audio'))).forEach(function(a){try{if(!a.paused)a.pause()}catch(e){}});
  try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
}
/* The ad overlay is a bare full-screen fixed <div> added to <body>. */
function isAd(el){
  if(el.nodeType!==1||el.tagName!=='DIV'||el.id||el.className)return false;
  var s=getComputedStyle(el),b=el.getBoundingClientRect();
  return s.position==='fixed'&&b.width>=innerWidth*.9&&b.height>=innerHeight*.9;
}
function watch(){
  if(watch.on||!window.MutationObserver)return;watch.on=true;
  new MutationObserver(function(list){
    list.forEach(function(m){
      [].forEach.call(m.addedNodes,function(n){
        if(!armed||ad||!isAd(n))return;
        ad=n;quiet();
        try{history.pushState(Object.assign({},history.state,{lunaAd:1}),'')}catch(e){}
      });
      [].forEach.call(m.removedNodes,function(n){
        if(n!==ad)return;
        ad=null;
        if(history.state&&history.state.lunaAd)history.back();
      });
    });
  }).observe(document.body,{childList:true});
}
/* Android Back closes the ad first. */
addEventListener('popstate',function(){if(ad&&!(history.state&&history.state.lunaAd)){var n=ad;ad=null;n.remove()}});
function attempt(){
  try{
    if(!navigator.onLine||playing())return;
    watch();armed=true;
    var old=document.getElementById('lunaInt');if(old)old.remove();
    var s=document.createElement('script');s.id='lunaInt';s.async=true;s.src=SRC;
    s.setAttribute('data-mndintid',ID);
    s.onerror=function(){s.remove()};
    document.body.appendChild(s);
  }catch(e){}
}
if(onChallenge){
  /* The tap happened on the home page, which unloads at once: attempt here. */
  var t=0;try{t=+sessionStorage.getItem(KEY)||0;sessionStorage.removeItem(KEY)}catch(e){}
  if(t&&Date.now()-t<30000)attempt();
}else{
  document.addEventListener('click',function(e){
    if(!e.isTrusted||!e.target.closest)return;
    if(e.target.closest('#nxGo')){try{sessionStorage.setItem(KEY,String(Date.now()))}catch(x){}}
    else if(e.target.closest('.nx-nv[data-nx="stories"]'))attempt();
  },true);
}
}catch(e){}})();
