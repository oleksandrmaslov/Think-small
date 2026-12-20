/* The word and the car share a boundary. Twice the line springs back.
   On the last shove the type runs out of room and the Beetle turns to look at us. */
(() => {
  const model=TS.markCar('rumors',910,-1.83,1);
  TS.section('rumors',el=>{
    const word=TS.$('.block-type',el),car=TS.$('.beetle-mark',el);
    const letters=TS.$$('.sort',word);
    const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=188%',pin:true,scrub:.32,invalidateOnRefresh:true}});
    gsap.from(letters,{y:TS.typeOut(1),stagger:.06,ease:'power3.out',scrollTrigger:{
      trigger:el.parentElement,start:'top 78%',end:'top top',scrub:.2}});
    tl.fromTo(word,{scaleX:1.53},{scaleX:1.4,duration:.58},.2)
      .fromTo(car,{xPercent:80},{xPercent:49,duration:.56,ease:'power2.in'},.22)
      .fromTo(model,{yaw:-3.16},{yaw:-3.1,duration:.49},.31);
    // Each contact sends a short compression wave back through the sorts.
    function shove(at,indent,rest,x,back){
      tl.to(word,{scaleX:indent,duration:.13,ease:'power2.out'},at)
        .to(word,{scaleX:rest,duration:.25,ease:'back.out(1.7)'},at+.13)
        .to(car,{xPercent:x,rotation:3,duration:.13,ease:'power2.out'},at)
        .to(car,{xPercent:back,rotation:0,duration:.26,ease:'power2.out'},at+.13)
        .to(model,{roll:-.03,pitch:.06,duration:.12},at)
        .to(model,{roll:0,pitch:.035,duration:.25},at+.12)
        .to(letters,{yPercent:i=>i%2?-6:5,duration:.1,stagger:{each:.022,from:'end'},repeat:1,yoyo:true},at);
    }
    shove(.78,1.30,1.35,34,73);
    tl.to(car,{xPercent:40,duration:.24,ease:'power2.in'},1.18);
    shove(1.42,1.18,1.25,18,56);
    tl.to(car,{xPercent:27,duration:.2,ease:'power2.in'},1.83)
      .to(car,{xPercent:0,duration:.34,ease:'power3.out'},2.03)
      .to(word,{scaleX:1,duration:.39,ease:'back.out(1.45)'},2.03)
      .to(letters.at(-1),{rotation:-7,yPercent:2,scaleY:.91,duration:.22,ease:'power3.out'},2.04)
      .to(model,{yaw:-1.83,duration:.54},2.16)
      .from('.tall h2 em',{clipPath:'inset(0 100% 0 0)',duration:.42},1.95)
      .from('.tall p',{clipPath:'inset(0 100% 0 0)',duration:.32},2.52)
      .to({},{duration:.37});
  });
})();
