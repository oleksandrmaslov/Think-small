(() => {
  const {section}=TS;
  const house=TS.markCar('success',692,-.08);
  section('success',el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=107%',pin:true,scrub:.38}})
      .from('.scale-ad .sort',{scaleY:.54,duration:.69,stagger:.065},0)
      .from('.scale-ad em',{scale:.51,duration:.83},.12)
      .from('.scale-sill .beetle-mark',{xPercent:()=>innerHeight>innerWidth?-79:-295,duration:.99},0)
      .from(house,{yaw:-.72,duration:.6},.08)
      .from('.scale-sill p',{clipPath:'inset(0 100% 0 0)',duration:.38},.69)
      .to({},{duration:.18});
  });
})();
