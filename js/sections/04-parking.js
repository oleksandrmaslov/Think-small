// The bay is typeset in em. Keep both the model and print fallback locked to
// this exact line, even after rewrapping or reversing the pinned paragraph.
(() => {
  const { $, section }=TS;
  const bay=$('.parking-bay'), state=$('.parking__control output'), track=$('.parking__track');
  const curb=bay.parentElement, el=$('.parking');
  const drive={t:0};
  // Scroll is the only control: the paragraph holds while the Beetle backs into the gap.
  function position(t){
    drive.t=t;
    const caption=t>=.95?TS.t('На месте'):t<=.01?TS.t('Свободное место'):Math.round(t*100)+TS.t('% манёвра');
    if(state.textContent!==caption)state.textContent=caption;
    curb.style.setProperty('--park',t);
    track.style.setProperty('--fill',t);
  }
  position(TS.reduce?1:0);
  section('parking',()=>{
    const movement={t:0};
    // Keep the pin in document order on rotation. In a short landscape window
    // the paragraph scrolls through normally, with the car already parked.
    const sync=()=>position(TS.reduce||innerHeight<480?1:movement.t);
    sync();
    gsap.timeline({scrollTrigger:{trigger:el,start:'top top',pin:true,scrub:.39,
      end:()=>innerHeight<480?'+=1':'+=105%',onRefresh:sync}})
      .to(movement,{t:1,duration:.85,ease:'power1.inOut',onUpdate:sync},.04)
      .to({},{duration:.19});
  });

  TS.carZone(405,c=>{
    const row=el.getBoundingClientRect();
    if(row.top>=c.vh||row.bottom<=0)return null;
    // Same car length as the neighbours (ic-side.png is 118 px wide, the car 107 of it).
    // At the end the 3D print hands over to that same icon, so the parked car matches exactly.
    const r=bay.getBoundingClientRect(),t=drive.t,ico=curb.querySelector('img.ico').getBoundingClientRect();
    const turn=c.smooth(.08,.84,t), settle=c.smooth(.68,1,t);
    // The front turns away as the driver backs in and corrects once.
    return {x:r.x+r.width*(.72-.26*turn+.04*settle),y:c.lerp(r.y+r.height*.44,ico.y+ico.height*.52,t),
      w:ico.width*107/118,yaw:c.lerp(c.FRONT,.13,turn)-.16*settle,
      pitch:.22-.19*t,reveal:c.smooth(.015,.18,t)*(1-c.smooth(.9,1,t))*(1.13-.13*c.smooth(480,920,c.vw)),weight:1};
  });
})();
