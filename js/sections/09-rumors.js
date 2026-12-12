(() => {
  TS.section('rumors', el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=105%',pin:true,scrub:.4}})
      .from('.tall h2 span:nth-child(2)',{xPercent:24,duration:.44},0)
      .from('.tall h2 em',{clipPath:'inset(0 0 0 100%)',duration:.51},.15)
      .from('.tall p',{clipPath:'inset(0 100% 0 0)',duration:.32},.61)
      .to({},{duration:.18});
  });
})();
