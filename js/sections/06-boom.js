// The house grows in the headline. The car keeps its scale all the way across the baseline.
(() => {
  const {section}=TS;
  section('success', el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=108%',pin:true,scrub:.38}})
      .from('.scale-ad em',{scale:.39,duration:.75},.06)
      .from('.scale-sill img',{x:()=>-innerWidth*.7,duration:.82},0)
      .from('.scale-sill p',{clipPath:'inset(0 100% 0 0)',duration:.36},.53)
      .to({},{duration:.18});
  });
  section('small',el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=110%',pin:true,scrub:.38}})
      .from('.question em',{xPercent:20,duration:.6},0)
      .from('.question span:nth-child(3)',{xPercent:-18,duration:.6},0)
      .from('.question img',{xPercent:-260,duration:.7,ease:'power3.out'},.22)
      .from('.question span:last-child',{clipPath:'inset(0% 100% 0% 0%)',duration:.43},.5)
      .to({},{duration:.19});
  });
})();
