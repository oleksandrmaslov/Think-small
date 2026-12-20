/* Each word fits its own piece of the grid. Split before the section timelines
   are built, then measure the printed capitals again when the webfont lands. */
(() => {
  const { $, $$, section }=TS;
  const blocks=$$('.block-type');
  // Measure ink, including the overshoot of rounded capitals, not the line box.
  const metrics=document.createElement('canvas').getContext('2d');
  const fit=el=>{
    const run=el.firstElementChild;
    if(!run?.offsetWidth||!el.clientHeight)return;
    const style=getComputedStyle(run);
    metrics.font=style.fontSize+' '+style.fontFamily;
    const ink=metrics.measureText(run.textContent.toUpperCase());
    const height=ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent;
    const baseline=run.lastElementChild.offsetTop;
    if(height&&baseline)run.style.setProperty('--raise',ink.actualBoundingBoxAscent-baseline+'px');
    run._ink=height||run.offsetHeight; // local px of printed ink: the distance that hides a letter completely
    run.style.transform='scale('+el.clientWidth/run.offsetWidth+','+el.clientHeight/(height||run.offsetHeight)+')';
  };
  TS.fitType=fit;
  /* Offset that puts a letter fully outside its block, so a reveal starts from nothing, not from a cropped
     sliver. yPercent measures the line box (0.7em), and the DAMN capitals print taller than that. */
  TS.typeOut=(dir=1)=>(i,t)=>{
    const d=typeof dir==='function'?dir(i):dir, run=t.parentElement;
    return d*((run&&run._ink)||t.offsetHeight*1.2)*1.06;
  };
  const measure=new ResizeObserver(entries=>entries.forEach(entry=>fit(entry.target)));
  blocks.forEach(el=>{
    const run=document.createElement('span');
    for(const letter of el.textContent){
      const ch=document.createElement('i');
      ch.className='sort';ch.textContent=letter;run.append(ch);
    }
    const baseline=document.createElement('span');
    baseline.style.display='inline-block';
    run.append(baseline);
    el.replaceChildren(run);measure.observe(el);fit(el);
  });
  document.fonts.ready.then(()=>blocks.forEach(fit));
  document.fonts.load('400 200px Giant','СЛУХИ').then(()=>blocks.forEach(fit)).catch(()=>{});

  // The press marks double as position references for the fixed WebGL camera.
  // Never blend across long gaps between unrelated scenes.
  const strip=$('.details'), end=$('.small'), stranger=$('.alien [data-car="alien"]');
  TS.carZone(690,c=>{
    const top=strip.getBoundingClientRect().top;
    if(end.getBoundingClientRect().bottom<0)return null;
    // On a tall screen the next photo strip enters while "чужаком" is still
    // in the middle of the page. Keep the car on its line until the ink exits.
    const a=stranger.getBoundingClientRect();
    if(a.bottom>0 && a.top<c.vh){
      const gap=c.vw-a.right, y=a.top+a.height*.45;
      return {x:a.right+gap*.46,y,w:Math.min(gap*.80,390*c.u),
        yaw:c.lerp(-.25,c.FRONT+.1,c.smooth(.90,.32,y/c.vh)),pitch:.07,
        reveal:c.smooth(.95,.75,y/c.vh)*c.smooth(.04,.18,y/c.vh),weight:1};
    }
    if(top>c.vh*1.35 && a.top>=c.vh)return null;
    // Fade out whatever car is still on screen instead of cutting it mid-drive.
    return {x:c.vw*.5,y:top,w:240*c.u,yaw:0,reveal:0,weight:c.smooth(c.vh*1.35,c.vh*.9,top)};
  });
  TS.markCar=(name,order,yaw,ink=0)=>{
    const anchor=$('.'+name+' .beetle-mark');
    const pose={yaw,pitch:.035,roll:0,ink,visibility:1};
    TS.carZone(order,c=>{
      const r=anchor.getBoundingClientRect();
      if(r.bottom<0 || r.top>c.vh)return null;
      const y=r.top+r.height/2;
      return {...pose,x:r.left+r.width/2,y,w:r.width,weight:1,
        reveal:pose.visibility*c.smooth(-5,r.height*.34,y)*c.smooth(c.vh+5,c.vh-r.height*.34,y)};
    });
    return pose;
  };
  const bold=TS.markCar('bold',691,-.06);
  section('bold',el=>{
    const pin=gsap.timeline({defaults:{ease:'power3.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=138%',pin:true,scrub:.38,invalidateOnRefresh:true}});
    gsap.from('.composition .sort',{y:TS.typeOut(i=>i%2?1:-1),duration:.55,stagger:.045,ease:'power3.out',
      scrollTrigger:{trigger:el.parentElement,start:'top 83%',end:'top top',scrub:.2}});
    pin.from('.composition .block-type',{scaleX:()=>matchMedia("(orientation: portrait)").matches?1:2.08,duration:.75},.08)
      .from('.composition .beetle-mark',{xPercent:215,duration:.74},.07)
      .from(bold,{yaw:-1.6,duration:.61},.22)
      .from('.composition h2 > *',{clipPath:'inset(100% 0% 0% 0%)',stagger:.1,duration:.47},.32)
      .from('.composition p,.composition button',{clipPath:'inset(0 0 100% 0)',duration:.4},.64)
      .to({},{duration:.21});
  });
})();
