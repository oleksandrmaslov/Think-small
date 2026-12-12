/* The tail enters from the right, the nose from the left. */
TS.section('preface',el=>{
  TS.$$('figure',el).forEach((frame,i)=>{
    const timeline=gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{
      trigger:frame,start:'top 94%',end:'top 48%',scrub:.23
    }});
    timeline.from(frame,{clipPath:i?'inset(0 84% 0 0)':'inset(0 0 0 84%)'},0)
      .from(TS.$('img',frame),{scale:1.3,transformOrigin:i?'50% 44%':'23% 45%'},0);
  });
});
