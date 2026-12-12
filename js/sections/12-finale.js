/* The final line of type has room for a car. Set it in ink as a full stop. */
(() => {
  const { $, $$ }=TS;
  const model=TS.markCar('finale',1200,-.12);
  model.visibility=0;
  TS.section('finale',el=>{
    const stop=$('.last-stop',el),car=$('.beetle-mark',el),frames=$$('.last-proof div',el);
    // CSS maps these unitless movements to the current orientation, even mid-scroll.
    const tl=gsap.timeline({defaults:{ease:'power3.inOut'},scrollTrigger:{
      trigger:el,pin:true,start:'top top',end:'+=396%',scrub:.38
    }});
    tl.from('.last-lead .sort',{scaleY:.62,stagger:.046,duration:.65,ease:'power3.out'},0)
      .set('.last-proof',{visibility:'visible'},1)
      .fromTo(frames,{'--feed':-1},{'--feed':0,stagger:.074,duration:.78},1)
      .from('.last-proof img',{scale:1.17,duration:1.18,stagger:.045,ease:'power2.out'},1.22)
      .set('.last-page',{visibility:'visible'},2.36)
      .to(frames,{'--feed':1,duration:.84,stagger:{each:.07,from:'center'}},2.36)
      .from('.last-page .sort',{yPercent:i=>i<5?-103:103,duration:.68,stagger:.045,ease:'power3.out'},2.57)
      .to(model,{visibility:1,duration:.12},3.12)
      .fromTo(car,{'--drive':1},{'--drive':0,duration:.78,ease:'power3.out'},3.12)
      .fromTo(model,{yaw:-2.95},{yaw:-1.55,duration:.9},3.42)
      .to('.last-page .block-type+span',{'--expand':1,duration:.66},4.75)
      .to(car,{'--park':1,duration:.9},4.41)
      .to(model,{visibility:0,duration:.18},5.04)
      .to(car,{opacity:0,duration:.18},5.04)
      .fromTo(stop,{'--size':0},{'--size':1,duration:.32,ease:'back.out(2)'},5)
      .to('.last-page .sort',{yPercent:i=>i<5?-104:104,stagger:{each:.046,from:'end'},duration:.65,ease:'power3.in'},5.58)
      .fromTo(stop,{'--center':0},{'--center':1,duration:1},5.86)
      .to({},{duration:.52});
    tl.eventCallback('onUpdate',()=>{
      const disabled=tl.time()<6.8;
      if(disabled!==stop.disabled)stop.disabled=disabled;
    });
    stop.addEventListener('click',()=>{
      const {start,end}=tl.scrollTrigger;
      TS.lenis.scrollTo(start,{immediate:true,force:true});
      tl.scrollTrigger.getTween()?.progress?.(1);
      TS.lenis.scrollTo(end,{duration:9,easing:t=>t});
    });
  });
})();
