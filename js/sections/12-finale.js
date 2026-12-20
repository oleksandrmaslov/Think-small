/* Compare the measured reading distance with the single page that prompted it. */
(() => {
  const { $, $$, reduce }=TS;
  const scene=$('.finale'), count=$('.edition__count'), unit=$('.edition__unit');
  const stop=$('.last-stop'), car=$('.last-page .beetle-mark'), poster=$('.archive-stack button');
  const model=TS.markCar('finale',1200,-.08);
  model.visibility=0;

  const plural={select:n=>TS.lang==='ru'?new Intl.PluralRules('ru').select(n):n===1?'one':'many'};
  function number(screens){
    const digits=String(Math.max(1,Math.round(screens)));
    const ending=TS.t({one:'экран',few:'экрана',many:'экранов'}[plural.select(+digits)]);
    if(unit.dataset.count===digits)return;
    const run=count.firstElementChild;
    while(run.childElementCount>digits.length+1)run.firstChild.remove();
    while(run.childElementCount<=digits.length)run.prepend(run.firstChild.cloneNode());
    [...digits].forEach((d,i)=>run.children[i].textContent=d);
    unit.dataset.count=digits;
    unit.textContent=ending+'.';
    $('.edition h2').setAttribute('aria-label',TS.t('Я потратил на эту историю')+' '+digits+' '+ending+'.');
    TS.fitType(count);
  }
  function printProofs(){
    const proofs=TS.chapters.map((_,i)=>TS.proof(i));
    const top=proofs.at(-1), plate=document.createElement('span');
    plate.className='reader-proof';
    plate.innerHTML='<div class="print-car"><img src="img/hero-car.png" alt=""></div>';
    top.querySelector('img').replaceWith(plate);
    const scale=$('#scale');
    function preview(){
      $('.print-car',plate).style.width=scale.value+'%';
      $('header span:last-child',top).textContent=scale.value+'%';
    }
    preview();
    scale.addEventListener('input',preview);
    return proofs;
  }
  if(reduce){
    const layout=()=>number((scene.getBoundingClientRect().top+scrollY)/innerHeight);
    window.addEventListener('load',()=>{
      layout();
      const f=$('.gather');
      f.append(...printProofs());
      $('.edition').append(f);
    });
    window.addEventListener('resize',layout);
    return;
  }
  TS.section('finale',el=>{
    const proofs=printProofs();
    $('.gather').append(...proofs);
    const footer=$('.colophon'), anchor=$('.last-line i'), stack=$('.archive-stack');
    const page=$('.last-page'), target={drive:0,park:0,center:0};
    // Specify the optical centre explicitly. Browsers decompose half-pixel
    // CSS translations differently when the scaled image has an odd width.
    gsap.set([car,stop],{x:0,y:0,xPercent:-50,yPercent:-50});
    const place=gsap.quickSetter(car,'x','px'), rise=gsap.quickSetter(car,'y','px');
    const dotX=gsap.quickSetter(stop,'x','px'), dotY=gsap.quickSetter(stop,'y','px');
    let w,h,x,y,road;
    function frame(){
      const {drive,park,center}=target;
      place((-0.26+drive*.94)*w*(1-park)+x*park);
      const fall=park**4;
      rise(road*(1-fall)+y*fall);
      dotX(x+(w/2-x)*center);
      dotY(y+(h/2-y)*center);
    }
    function measure(st){
      const a=anchor.getBoundingClientRect(), r=page.getBoundingClientRect();
      w=r.width;h=r.height;
      x=a.x+a.width/2-r.x;y=a.y+a.height/2-r.y;
      road=$('.last-line').getBoundingClientRect().top-r.y-car.clientHeight*.64;
      number(st.start/innerHeight);
      frame();
    }
    const tl=gsap.timeline({defaults:{ease:'power3.inOut'},scrollTrigger:{
      trigger:el,pin:true,start:'top top',end:'+=488%',scrub:.32,onRefresh:measure
    }});
    // A fan of the same seven proofs as the index. The first leaf contains the original ad.
    tl.fromTo(proofs,{rotation:0,xPercent:0,yPercent:0},
        {rotation:i=>(i-3)*5,xPercent:i=>(i-3)*5.35,yPercent:i=>-i*1.25,stagger:.054,duration:.72,ease:'power3.out'},0)
      // The digits are rebuilt when the screen count changes, so animate a variable on the block,
      // not the digit nodes: a rebuilt digit could otherwise stay parked out of sight.
      .fromTo(count,{'--lift':1},{'--lift':0,duration:.7,ease:'power3.out'},0)
      .fromTo('.edition__unit',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.64},.26)
      .to(proofs,{rotation:0,xPercent:0,yPercent:0,duration:.75,stagger:.042},1.23)
      .fromTo('.original',{clipPath:'inset(0 0 0 100%)'},{visibility:'visible',clipPath:'inset(0 0 0 0%)',duration:1.04},1.52)
      .fromTo(stack,{'--pass':0},{'--pass':1,duration:1.09},1.54)
      .to(proofs,{y:"-165vh",rotation:i=>-7+i*2,stagger:{each:.125,from:'end'},duration:.62,ease:'power2.in'},2.29)
      .from('.original em',{clipPath:'inset(0 100% 0 0)',duration:.72},2.64)
      .set(page,{visibility:'visible'},4.06)
      .fromTo(page,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:.95},4.06)
      .from('.last-line span',{yPercent:104,duration:.74,ease:'power3.out'},4.5)
      .to(model,{visibility:1,duration:.01},4.79)
      .to(target,{drive:1,duration:1.03,ease:'power2.out'},4.78)
      .to(model,{yaw:-.98,duration:.75},5.12)
      .to(target,{park:1,duration:.91},5.88)
      .to(car,{scale:.093,duration:.85},5.88)
      .to(model,{yaw:-1.57,duration:.52},5.92)
      .to(model,{visibility:0,duration:.12},6.53)
      .to(car,{opacity:0,duration:.12},6.53)
      .fromTo(stop,{scale:0},{scale:1,duration:.31,ease:'back.out(1.7)'},6.47)
      .to('.last-line span',{yPercent:106,duration:.56,ease:'power3.in'},7.17)
      .to(target,{center:1,duration:.94},7.49)
      .from(footer,{yPercent:175,duration:.64,ease:'power3.out'},8.04)
      .to({},{duration:.38});
    function render(){
      frame();
      const t=tl.time();
      poster.inert=t<3.41||t>4.18;
      footer.inert=t<8.39;
      if(stop.disabled!==(t<8.39)){
        stop.disabled=t<8.39;
        if(stop.disabled)stop.dispatchEvent(new Event('dismiss'));
      }
    }
    tl.eventCallback('onUpdate',render);
    measure(tl.scrollTrigger);render();
    $('.replay').addEventListener('click',()=>{
      const {start,end}=tl.scrollTrigger;
      TS.lenis.scrollTo(start,{immediate:true,force:true});
      tl.scrollTrigger.getTween()?.progress?.(1);
      TS.lenis.scrollTo(end,{duration:13,easing:t=>t});
    });
  });
})();
