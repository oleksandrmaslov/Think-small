// The bay is typeset in em. Keep both the model and print fallback locked to
// this exact line, even after rewrapping or reversing the pinned paragraph.
(() => {
  const { $, section }=TS;
  const slider=$('#maneuver'), bay=$('.parking-bay'), restart=$('.parking__control button');
  const curb=bay.parentElement, el=$('.parking');
  const drive={t:1};
  let manual=false;
  function position(t){
    drive.t=t;
    slider.value=Math.round(t*100);
    const caption=TS.t(t>=.95?'Сначала ↺':'Встать на место →');
    if(restart.textContent!==caption)restart.textContent=caption;
    slider.setAttribute('aria-valuetext',t>=.95?TS.t('На месте'):t<=.01?TS.t('Свободное место'):slider.value+TS.t('% манёвра'));
    curb.style.setProperty('--park',t);
  }
  position(1);
  slider.addEventListener('input',()=>{
    manual=true;gsap.killTweensOf(drive);position(slider.value/100);
  });
  restart.addEventListener('click',()=>{
    manual=true;
    gsap.to(drive,{t:slider.value>=95?0:1,duration:TS.reduce?0:1.55,ease:'power2.inOut',overwrite:true,onUpdate:()=>position(drive.t)});
  });
  section('parking',()=>{
    const movement={t:0};
    // Keep the pin in document order on rotation. In a short landscape window
    // the paragraph scrolls through normally, with the car already parked.
    const sync=()=>{if(!manual)position(innerHeight<480?1:movement.t)};
    sync();
    gsap.timeline({scrollTrigger:{trigger:el,start:'top top',pin:true,scrub:.39,
      end:()=>innerHeight<480?'+=1':'+=105%',onRefresh:sync}})
      .to(movement,{t:1,duration:.85,ease:'power1.inOut',onUpdate:sync},.04)
      .to({},{duration:.19});
  });

  TS.carZone(405,c=>{
    const row=el.getBoundingClientRect();
    if(row.top>=c.vh||row.bottom<=0)return null;
    const r=bay.getBoundingClientRect(),t=drive.t;
    const turn=c.smooth(.08,.84,t), settle=c.smooth(.68,1,t);
    // The front turns away as the driver backs in and corrects once.
    return {x:r.x+r.width*(.72-.26*turn+.04*settle),y:r.y+r.height*(.44+.10*t),
      w:r.width*.75,yaw:c.lerp(c.FRONT,.13,turn)-.16*settle,
      pitch:.22-.16*t,reveal:c.smooth(.015,.18,t)*(1.13-.13*c.smooth(480,920,c.vw)),weight:1};
  });
})();
