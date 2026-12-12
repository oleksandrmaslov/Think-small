(() => {
  const { $, reduce }=TS;
  const sec=$('.lemon'), anchor=$('.lemon__inspection'), button=$('.lemon__toggle');
  const camera={approach:reduce?1:0,inside:0};
  let manual=false;
  function show(inside){
    sec.classList.toggle('inside',inside);
    button.setAttribute('aria-expanded',inside);
    button.textContent=inside?'Вернуться к машине':'Заглянуть в салон';
    $('#verdict').hidden=!inside;
    gsap.to(camera,{inside:+inside,duration:reduce?0:.74,ease:'power3.inOut',overwrite:true});
  }
  button.addEventListener('click',()=>{manual=true;show(!sec.classList.contains('inside'))});
  TS.section('lemon',()=>{
    gsap.timeline({scrollTrigger:{trigger:sec,start:'top top',end:'+=140%',scrub:.65,pin:true,
      onUpdate:s=>{if(!manual && (s.progress>.64)!==sec.classList.contains('inside'))show(s.progress>.64)}
    }})
      .from('.lemon h2',{yPercent:12,duration:.24,ease:'power3.out'},0)
      .to(camera,{approach:1,duration:.39,ease:'power2.inOut'},.07)
      // Let the reader inspect the car before the dashboard takes its place.
      .to({},{duration:.54},.46);
  });
  TS.carZone(810,c=>{
    const r=anchor.getBoundingClientRect();
    if(r.top>c.vh*1.3 || r.bottom<0)return null;
    const k=camera.approach;
    return {x:r.left+r.width*(.5-.04*k),y:r.top+r.height/2,w:r.width*(.92+.12*k+.38*camera.inside),
      yaw:c.lerp(-.18,c.FRONT+.52,k),pitch:.07,reveal:1-camera.inside,
      weight:c.smooth(1.18,.92,r.top/c.vh)};
  });
})();
