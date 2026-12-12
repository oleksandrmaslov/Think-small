(() => {
  const { $, $$ } = TS;
  const chrome=$('.chrome'), menu=$('.menu'), viewer=$('.viewer');
  let prev=0, trigger;
  addEventListener('scroll',()=>{
    if(Math.abs(scrollY-prev)<4 && scrollY>0)return;
    chrome.classList.toggle('at-cover',scrollY<8);
    chrome.classList.toggle('reading',scrollY>90 && scrollY>prev);
    prev=scrollY;
  },{passive:true});
  function sync(){
    const viewing=!viewer.hidden, browsing=menu.getAttribute('aria-hidden')==='false';
    $('main').inert=viewing||browsing;
    chrome.inert=viewing;
    menu.inert=!browsing;
    document.documentElement.style.overflow=viewing||browsing?'hidden':'';
    if(viewing) {
      const sheet=$('.viewer__sheet'), archive=trigger?.dataset.archive;
      sheet.href=archive||$('.viewer__poster').src;
      sheet.querySelector('span').textContent=archive?'Архив Volkswagen ↗':'В полном размере ↗';
      sheet.setAttribute('aria-label',archive?'Открыть архив Volkswagen в новой вкладке':'Открыть изображение в полном размере в новой вкладке');
      $('.viewer__close').focus({preventScroll:true});
    }
    else if(browsing) $('.menu__list a[aria-current],.menu__list a.selected').focus({preventScroll:true});
    else if(trigger) trigger.focus({preventScroll:true});
  }
  const watch=new MutationObserver(sync);
  watch.observe(viewer,{attributes:true,attributeFilter:['hidden']});
  watch.observe(menu,{attributes:true,attributeFilter:['aria-hidden']});
  $$('.burger,button.poster-thumb').forEach(b=>b.addEventListener('click',()=>trigger=b));
  sync();
})();
function fitWideStages(){
  document.documentElement.style.setProperty('--fit',Math.min(1,innerHeight/(innerWidth* .56)));
}
fitWideStages();
addEventListener('resize',fitWideStages);
