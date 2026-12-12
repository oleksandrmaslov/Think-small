(() => {
  const {$}=TS, strip=$('.details'), finale=$('.finale');
  if(TS.reduce)return;
  ScrollTrigger.config({ignoreMobileResize:true});
  // A phone rotation changes all the page heights before the current poster.
  // Remember the active pin's fraction until its new start and end are known.
  let measuredWidth=innerWidth, bookmark;
  addEventListener('resize',()=>{
    if(innerWidth===measuredWidth)return;
    measuredWidth=innerWidth;
    if(bookmark||!TS.lenis||TS.lenis.isStopped)return;
    // At the last pixel ScrollTrigger releases the pin, but the dot is
    // still the reader's place. Carry it across an orientation change too.
    const pin=ScrollTrigger.getAll().find(st=>st.pin&&(st.isActive||
      (st.pin===finale && st.progress>=.999)));
    if(pin)bookmark={pin,progress:pin.progress};
  },{capture:true,passive:true});
  for(const type of ['wheel','touchstart','keydown','pointerdown']){
    addEventListener(type,()=>{bookmark=null},{capture:true,passive:true});
  }
  ScrollTrigger.addEventListener('refresh',()=>{
    if(!bookmark)return;
    const {pin,progress}=bookmark;
    bookmark=null;
    if(!pin.enabled||TS.lenis.isStopped)return;
    TS.lenis.resize();
    TS.lenis.scrollTo(Math.round(pin.start+progress*(pin.end-pin.start)),{immediate:true});
    ScrollTrigger.update();
    pin.getTween()?.progress?.(1);
  });
  // Hold a photograph against the moving edge of its paper, then let it leave at reading speed.
  function registerCuts(){
    if(!$('.finale').parentElement.classList.contains('pin-spacer'))return;
    ScrollTrigger.removeEventListener('refresh',registerCuts);
    gsap.from('.details img',{yPercent:6,stagger:.09,ease:'power2.out',scrollTrigger:{trigger:strip,start:'top bottom',end:'top 30%',scrub:.38}});
    gsap.from('.details figure div',{clipPath:'inset(0% 0% 70% 0%)',stagger:.08,scrollTrigger:{trigger:strip,start:'top bottom',end:'top 30%',scrub:.32}});
    gsap.from('.wilt',{clipPath:'inset(0 0 0 76%)',ease:'power2.out',scrollTrigger:{trigger:'.wilt',start:'top 94%',end:'top 28%',scrub:.32}});
    // A masked crop opens out from the text column. Its lower edge becomes New York.
    gsap.from('.arrival',{marginLeft:'25.7%',marginRight:'1.4%',ease:'none',
      scrollTrigger:{trigger:$('.war-next').parentElement,start:'top bottom',end:'top top',scrub:true}});
    // Let each pinned spread linger beneath the leading edge of the next page.
    // The spacer remains the measuring surface so reverse scrolling matches the forward cut.
    const cuts=[
      ['hero','.stage',.27], ['horizon-line','.horizon-line__img',.22],
      ['war-next','.arrival-page',.25], ['parking','.parking__page',.22],
      ['bold','.composition',.22], ['success','.scale-ad',.25],
      ['small','.paradox',.24], ['lemon','.stage',.14], ['rumors','.tall',.3],
      ['shapes','.shapes-print',.23]
    ];
    for(const [name,target,drift] of cuts){
      const scene=$('[data-section="'+name+'"]');
      const surface=scene.parentElement;
      if(!surface.classList.contains('pin-spacer'))continue;
      gsap.to($(target,scene),{y:()=>innerHeight*drift,ease:'none',scrollTrigger:{
        trigger:surface,start:'bottom bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true
      }});
    }
    requestAnimationFrame(()=>{
      ScrollTrigger.refresh();
      // Resolve shared links after the pins add their full scroll distances.
      const jumpToHash=()=>{
        const target=document.getElementById(location.hash.slice(1));
        if(target?.matches('main > .flow,.scene'))requestAnimationFrame(()=>{
          TS.lenis.resize();
          TS.goChapter(target);
        });
      };
      jumpToHash();
      addEventListener('hashchange',jumpToHash);
    });
  }
  ScrollTrigger.addEventListener('refresh',registerCuts);
})();
