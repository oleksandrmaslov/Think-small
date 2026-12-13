(() => {
  const { $, section }=TS;
  const page=$('.nobody');
  // The archival driver and car share one exposure. The preceding live model
  // leaves with its paper, even if the following shot is already in view.
  TS.carZone(705,c=>{
    const r=page.getBoundingClientRect();
    if(r.top>c.vh||r.bottom < -c.vh)return null;
    return {x:c.vw/2,y:r.top,w:240*c.u,yaw:0,reveal:0,weight:1};
  });
  section('nobody',()=>{
    const photo=$('.flat-photo img');
    gsap.from(photo,{clipPath:'inset(0 0 0 85%)',ease:'power2.out',scrollTrigger:{
      trigger:page,start:'top bottom',end:'top 18%',scrub:.22}});
    // The line loses air on its right edge, as the car in the ad does.
    gsap.fromTo('.flat-caption',{rotation:-3.2,yPercent:-14},{rotation:0,yPercent:0,
      transformOrigin:'left bottom',ease:'power2.out',scrollTrigger:{
        trigger:'.flat-caption',start:'top bottom',end:'bottom 97%',scrub:.18}});
  });
})();
