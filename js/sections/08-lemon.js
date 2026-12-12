(() => {
  const { $, reduce }=TS;
  const sec=$('.lemon'), anchor=$('.lemon__inspection'), button=$('.lemon__toggle');
  const camera={approach:reduce?1:0,inside:0};
  // The lens samples the photograph. The flaw itself was hidden inside.
  const svg=$('.lemon__dash'), lens=$('.lemon__lens'), glass=$('.lemon__sample'), sample=$('use',glass);
  const point={x:556,y:223};
  function locate(){
    lens.setAttribute('transform',`translate(${point.x} ${point.y})`);
    glass.setAttribute('transform',lens.getAttribute('transform'));
    sample.setAttribute('transform',`scale(1.85) translate(${-point.x} ${-point.y})`);
  }
  lens.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    gsap.killTweensOf(point);
    lens.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove',e=>{
    if(!sec.classList.contains('inside')||(!lens.hasPointerCapture(e.pointerId)&&e.pointerType!=='mouse'))return;
    gsap.killTweensOf(point);
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    point.x=gsap.utils.clamp(112,791,pos.x);
    point.y=gsap.utils.clamp(106,304,pos.y);
    locate();
  });
  function reset(){
    gsap.killTweensOf(point);
    gsap.to(point,{x:556,y:223,duration:reduce?0:.65,ease:'power3.inOut',onUpdate:locate});
  }
  lens.addEventListener('lostpointercapture',reset);
  svg.addEventListener('pointerleave',e=>{if(!lens.hasPointerCapture(e.pointerId))reset()});
  locate();
  let manual=false;
  function show(inside){
    sec.classList.toggle('inside',inside);
    button.setAttribute('aria-expanded',inside);
    button.textContent=inside?'Вернуться к машине':'Рассмотреть снимок';
    $('#verdict').hidden=!inside;
    gsap.to(camera,{inside:+inside,duration:reduce?0:.74,ease:'power3.inOut',overwrite:'auto'});
  }
  button.addEventListener('click',()=>{manual=true;show(!sec.classList.contains('inside'))});
  TS.section('lemon',()=>{
    gsap.from('.lemon h2',{clipPath:'inset(0 100% 0 0)',duration:.68,ease:'power3.out',scrollTrigger:{trigger:sec,start:'top 70%',toggleActions:'play none none reverse'}});
    gsap.timeline({scrollTrigger:{trigger:sec,start:'top top',end:'+=140%',scrub:.65,pin:true,
      onUpdate:s=>{if(!manual && (s.progress>.64)!==sec.classList.contains('inside'))show(s.progress>.64)}
    }})
      .to(camera,{approach:1,duration:.39,ease:'power2.inOut'},.07)
      // Let the reader inspect the car before the dashboard takes its place.
      .to({},{duration:.54},.46);
  });
  TS.carZone(810,c=>{
    const r=anchor.getBoundingClientRect();
    if(r.top>c.vh*1.3 || r.bottom<0)return null;
    const k=camera.approach;
    return {x:r.left+r.width*(.5-.04*k),y:r.top+r.height/2,w:r.width*(.92+.05*k),
      yaw:c.lerp(-.18,c.FRONT+.52,k),pitch:.07,reveal:1-camera.inside,
      weight:c.smooth(1.18,.92,r.top/c.vh)};
  });
})();
