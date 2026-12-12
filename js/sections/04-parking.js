(() => {
  const { $, section }=TS;
  const slider=$('#maneuver'), auto=$('.curb__auto'), restart=$('.parking__control button');
  if(!slider)return;
  let manual=false;
  const drive={t:1};
  const position=t=>{
    drive.t=t;
    const k=Math.min(1,t/.85), eased=k*k*(3-2*k);
    auto.style.transform=`translateY(${(1-eased)*-83}%)`;
    auto.parentNode.style.setProperty('--shift', (1-eased)*.83+'em');
    auto.style.clipPath=`inset(2% 2% ${2+96*(1-eased)}% 2%)`;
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
