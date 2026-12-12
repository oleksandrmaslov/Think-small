/* The final line of type has room for a car. Set it in ink as a full stop. */
(() => {
  const { $, $$ }=TS;
  const model=TS.markCar('finale',1200,-.12);
  model.visibility=0;
  TS.section('finale',el=>{
    const stop=$('.last-stop',el),car=$('.beetle-mark',el),frames=$$('.last-proof div',el);
    const portrait=()=>matchMedia('(max-aspect-ratio:1/1)').matches;
    const tl=gsap.timeline({defaults:{ease:'power3.inOut'},scrollTrigger:{
      trigger:el,pin:true,start:'top top',end:'+=396%',scrub:.38,invalidateOnRefresh:true
    }});
    tl.from('.last-lead .sort',{scaleY:.62,stagger:.046,duration:.65,ease:'power3.out'},0)
      .set('.last-proof',{visibility:'visible'},1)
      .from(frames,{xPercent:i=>portrait()?(i%2?101:-101):0,yPercent:i=>portrait()?0:i%2?101:-101,
        stagger:.074,duration:.78},1)
      .from('.last-proof img',{scale:1.17,duration:1.18,stagger:.045,ease:'power2.out'},1.22)
      .set('.last-page',{visibility:'visible'},2.36)
      .to(frames,{yPercent:i=>portrait()?0:i%2?-101:101,xPercent:i=>portrait()?(i%2?-101:101):0,
        duration:.84,stagger:{each:.07,from:'center'}},2.36)
      .from('.last-page .sort',{yPercent:i=>i<5?-103:103,duration:.68,stagger:.045,ease:'power3.out'},2.57)
      .to(model,{visibility:1,duration:.12},3.12)
      .from(car,{xPercent:135,duration:.78,ease:'power3.out'},3.12)
      .fromTo(model,{yaw:-2.95},{yaw:-1.55,duration:.9},3.42)
      .to('.last-page .block-type+span',{scaleX:()=>portrait() ? .87:1.18,duration:.66},4.75)
      .to(car,{scale:.085,left:()=>portrait()?'69%':'75%',top:()=>portrait()?'74%':'93%',duration:.9},4.41)
      .to(model,{visibility:0,duration:.18},5.04)
      .to(car,{opacity:0,duration:.18},5.04)
      .fromTo(stop,{scale:0,left:()=>portrait()?'91%':'88%',top:()=>portrait()?'74%':'93%'},{scale:1,duration:.32,ease:'back.out(2)'},5)
      .to('.last-page .sort',{yPercent:i=>i<5?-104:104,stagger:{each:.046,from:'end'},duration:.65,ease:'power3.in'},5.58)
      .to(stop,{left:'50%',top:'50%',duration:1},5.86)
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
