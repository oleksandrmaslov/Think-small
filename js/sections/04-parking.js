(() => {
  const { $, section }=TS;
  const slider=$('#maneuver'), auto=$('.curb__auto'), restart=$('.parking__control button');
  if(!slider)return;
  let manual=false;
  const drive={t:1}, road=$('.curb');
  const position=t=>{
    // Reverse on an S curve, then edge forward to centre the car.
    drive.t=t;
    const u=Math.min(1,t/.85), f=u*u*(3-2*u);
    const x=884-410*u+40*Math.max(0,(t-.85)/.15), y=203-170*f;
    const angle=Math.atan2(840*u*(1-u),410)*180/Math.PI;
    auto.setAttribute('transform',`translate(${x} ${y}) rotate(${angle} 206 76)`);
    road.style.setProperty('--pan',Math.min(0,-5+18*t)+'%');
    road.style.setProperty('--measured',Math.max(0,10*t-9));
    slider.value=Math.round(t*100);
    const caption=t>=.95?'Сначала ↺':'Встать на место →';
    if(restart.textContent!==caption)restart.textContent=caption;
  };
  position(1);
  slider.addEventListener('input',()=>{manual=true;gsap.killTweensOf(drive);position(slider.value/100)});
  restart.addEventListener('click',()=>{
    manual=true;
    gsap.to(drive,{t:slider.value>=95?0:1,duration:TS.reduce?0:1.65,ease:'power2.inOut',overwrite:true,onUpdate:()=>position(drive.t)});
  });
  section('parking',el=>{
    const movement={t:0};
    position(0);
    gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:'+=125%',pin:true,scrub:.55}})
      .to(movement,{t:1,duration:.85,ease:'power1.inOut',onUpdate:()=>{if(!manual)position(movement.t)}},.04)
      .to({},{duration:.19});
  });
})();
