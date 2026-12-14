// Look through the original 1960 printing plate. Even at full magnification
// the flaw in the glove compartment is invisible from this side of the glass.
(() => {
  const { $, reduce }=TS;
  const sec=$('.inspection'),button=$('.lemon__toggle'),answer=$('#verdict');
  const svg=$('.lemon__dash'),lens=$('.lemon__lens'),glass=$('.lemon__sample'),sample=$('use',glass);
  const point={x:415,y:182},path={t:.54};
  let exploring=false;
  function locate(x,y){
    point.x=gsap.utils.clamp(129,771,x);
    point.y=gsap.utils.clamp(129,465,y);
    const at='translate('+point.x+' '+point.y+')';
    lens.setAttribute('transform',at);
    glass.setAttribute('transform',at);
    sample.setAttribute('transform','scale(2.22) translate('+(-point.x)+' '+(-point.y)+')');
  }
  function sweep(){
    if(!exploring)locate(206+path.t*500,366-216*Math.sin(Math.PI*path.t));
  }
  sweep();
  function look(e){
    const matrix=svg.getScreenCTM();
    if(!matrix)return;
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    exploring=true;
    locate(pos.x,pos.y);
  }
  svg.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    // Capture only when starting on glass, allowing vertical touch scrolling elsewhere.
    if(e.target===lens)lens.setPointerCapture(e.pointerId);
    look(e);
  });
  svg.addEventListener('pointermove',e=>{
    if(e.isPrimary&&(lens.hasPointerCapture(e.pointerId)||e.pointerType==='mouse'))look(e);
  });
  svg.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!d)return;
    e.preventDefault();exploring=true;
    locate(point.x+35*d[0],point.y+35*d[1]);
  });
  button.addEventListener('click',()=>{
    const open=answer.hidden;
    answer.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    $('span',button).textContent=TS.t(open?'Скрыть ответ':'Что нашёл контролёр?');
    if(open&&!reduce)gsap.fromTo($('.inspection__lines'),{clipPath:'inset(0 100% 0 0)'},
      {clipPath:'inset(0 0% 0 0)',duration:.55,ease:'power2.out',overwrite:true});
    // This sheet reads at normal scroll speed. Changing its depth moves later pins.
    if(!reduce){TS.lenis.resize();ScrollTrigger.refresh()}
  });
  TS.section('lemon',()=>{
    gsap.fromTo(path,{t:0},{t:1,ease:'none',onUpdate:sweep,scrollTrigger:{
      trigger:svg,start:'top 92%',end:'bottom 18%',scrub:.32,onLeave:()=>{exploring=false;sweep()},
      onLeaveBack:()=>{exploring=false;sweep()}}});
    gsap.from('.ship img',{yPercent:-18,ease:'none',scrollTrigger:{
      trigger:'.inspection__quote',start:'top bottom',end:'bottom 35%',scrub:true}});
  });
})();
