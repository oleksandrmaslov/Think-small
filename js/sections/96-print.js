(() => {
  const { $, $$ } = TS;
  const chrome=$('.chrome'), menu=$('.menu'), viewer=$('.viewer');
  let prev=scrollY, travel=0, trigger, idle;
  function header(){
    const delta=scrollY-prev;
    travel=delta*travel<0?delta:travel+delta;
    prev=scrollY;
    chrome.classList.toggle('at-cover',scrollY<8);
    if(scrollY<=90||travel<-15)chrome.classList.remove('reading');
    else if(travel>44)chrome.classList.add('reading');
    clearTimeout(idle);
    if(scrollY>90)idle=setTimeout(()=>{if(!chrome.matches(":has(:hover,:focus-visible)"))chrome.classList.add("reading")},1850);
  }
  header();
  addEventListener('scroll',header,{passive:true});
  addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && e.clientY<90 && e.clientX>innerWidth*.85){
      chrome.classList.remove('reading');
      travel=0;
    }
  },{passive:true});
  addEventListener('blur',()=>gsap.set($('.cursor'),{scale:0,overwrite:true}));
  function sync(){
    const viewing=!viewer.hidden, browsing=menu.getAttribute('aria-hidden')==='false';
    $('main').inert=viewing||browsing;
    chrome.inert=viewing;
    menu.inert=!browsing;
    document.documentElement.style.overflow=viewing||browsing?'hidden':'';
    if(viewing) {
      const sheet=$('.viewer__sheet'), archive=trigger?.dataset.archive;
      sheet.href=archive||$('.viewer__poster').src;
      sheet.querySelector('span').textContent=TS.t(archive?'Архив Volkswagen ↗':'В полном размере ↗');
      sheet.setAttribute('aria-label',TS.t(archive?'Открыть архив Volkswagen в новой вкладке':'Открыть изображение в полном размере в новой вкладке'));
      $('.viewer__close').focus({preventScroll:true});
    }
    else if(browsing) $('.menu__list a[aria-current],.menu__list a.selected').focus({preventScroll:true});
    else if(trigger) trigger.focus({preventScroll:true});
  }
  // Keep the keyboard in the open proof, even when the last control is a link off site.
  document.addEventListener('keydown',e=>{
    if(viewer.hidden||e.key!=='Tab')return;
    const first=$('.viewer__close'),last=$('.viewer__sheet');
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  });
  const watch=new MutationObserver(sync);
  watch.observe(viewer,{attributes:true,attributeFilter:['hidden']});
  watch.observe(menu,{attributes:true,attributeFilter:['aria-hidden']});
  // Capture before the viewer opens. Its mutation observer can run between
  // click listeners, which would otherwise reuse the previous ad's link.
  $$('.burger,button.poster-thumb').forEach(b=>b.addEventListener('click',()=>trigger=b,true));
  sync();
})();
function fitWideStages(){
  document.documentElement.style.setProperty('--fit',Math.min(1,innerHeight/(innerWidth* .56)));
}
fitWideStages();
addEventListener('resize',fitWideStages);
