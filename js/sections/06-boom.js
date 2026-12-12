(() => {
  const {section}=TS;
  const house=TS.markCar('success',692,-.08);
  const gap=TS.markCar('small',693,-1.34);
  section('success',el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=130%',pin:true,scrub:.38}})
      .from('.scale-ad .sort',{scaleY:.1,duration:.74,stagger:.065},0)
      .from('.scale-ad em',{scale:.51,duration:.83},.12)
      .from('.scale-sill .beetle-mark',{xPercent:()=>innerHeight>innerWidth?-175:-345,duration:.99},0)
      .from(house,{yaw:-.72,duration:.6},.08)
      .from('.scale-sill p',{clipPath:'inset(0 100% 0 0)',duration:.38},.69)
      .to({},{duration:.18});
  });
  section('small',el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=125%',pin:true,scrub:.4}})
      .from('.paradox .sort',{yPercent:59,stagger:.09,duration:.49,ease:'power3.out'},0)
      .from('.paradox .block-type',{scaleX:1.75,duration:.65},.27)
      .from('.question em',{clipPath:'inset(0 100% 0 0)',duration:.42},.23)
      .from('.question span:nth-child(3)',{xPercent:135,duration:.57},.38)
      .from('.paradox .beetle-mark',{xPercent:227,duration:.58},.37)
      .from(gap,{yaw:-2.92,duration:.55},.65)
      .from('.question span:last-child',{clipPath:'inset(0 100% 0 0)',duration:.41},.84)
      .to({},{duration:.18});
  });
})();
