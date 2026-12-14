/* A single ink screen for the inspection loupe and the photograph hidden in
   the period. Sample the source, not a screenshot of the document. */
(() => {
  const {$,$$,reduce}=TS;
  const sample=document.createElement('canvas'), read=sample.getContext('2d',{willReadFrequently:true});
  if(!read)return;
  function screen(image,cx,cy,w,h,cols,rows,profile){
    sample.width=cols;sample.height=rows;
    // The cover plate has uniform quarter-alpha. Read its unpremultiplied
    // colour channels just as the SVG print filter does.
    if(!profile){read.fillStyle='#fff';read.fillRect(0,0,cols,rows)}
    read.drawImage(image,cx-w/2,cy-h/2,w,h,0,0,cols,rows);
    const data=read.getImageData(0,0,cols,rows).data;
    const dots=[];
    for(let i=0;i<cols*rows;i++){
      const luma=(data[i*4]*.3+data[i*4+1]*.6+data[i*4+2]*.1)/255;
      const ink=Math.min(1,profile?(1.02-1.2*luma):1-luma);
      if(data[i*4+3]&&ink>.02)dots.push([i%cols+.5-cols/2,Math.floor(i/cols)+.5-rows/2,.545*Math.sqrt(ink)]);
    }
    return dots;
  }
  function paper(canvas,w,h){
    const dpi=Math.min(2,devicePixelRatio,Math.sqrt(4e6/(w*h)));
    canvas.width=w*dpi;canvas.height=h*dpi;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(dpi,0,0,dpi,canvas.width/2,canvas.height/2);
    ctx.fillStyle='#151719';return ctx;
  }
  function print(ctx,dots,step,edge=Infinity){
    ctx.beginPath();
    for(const [x,y,r,d=0] of dots){
      if(d>=edge)continue;
      const a=step*r*Math.min(1,(edge-d)*5);
      ctx.moveTo(x*step+a,y*step);
      ctx.arc(x*step,y*step,a,0,Math.PI*2);
    }
    ctx.fill();
  }
  const car=$('.hero__car img'), canvas=$('.last-photo'), stop=$('.last-stop');
  const state={progress:0};
  let ctx,dots,w,h,step;
  function prepare(){
    if(!car.naturalWidth)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    ctx=paper(canvas,w,h);
    const size=Math.min(w*.93,h*2.03);
    const cols=w<650?113:183, rows=Math.round(cols*.421);
    step=size/cols;
    dots=screen(car,car.naturalWidth*.505,car.naturalHeight*.57,car.naturalWidth*.696,
      car.naturalWidth*.696*rows/cols,cols,rows,true);
    for(const dot of dots)dot.push(Math.hypot(dot[0],dot[1])*1.9/cols);
  }
  function draw(){
    if(!ctx||w!==canvas.clientWidth||h!==canvas.clientHeight)prepare();
    if(!ctx)return;
    ctx.clearRect(-w/2,-h/2,w,h);
    if(state.progress>0)print(ctx,dots,step,state.progress*1.25);
  }
  function reveal(visible){
    stop.classList.toggle('showing',visible);
    gsap.to(state,{progress:+visible,duration:reduce?0:visible?.86:.5,ease:'power2.inOut',overwrite:true,onUpdate:draw});
  }
  // The travelling full stop can pass under a stationary cursor. Only reveal
  // on a deliberate mouse movement or an explicit tap / keyboard action.
  stop.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!stop.disabled&&!stop.classList.contains('showing'))reveal(true);
  });
  stop.addEventListener('pointerleave',()=>{if(stop.getAttribute('aria-pressed')!=='true')reveal(false)});
  function press(show){
    stop.setAttribute('aria-pressed',String(show));
    stop.setAttribute('aria-label',TS.t(show?'Свернуть фотографию «жука»':'Рассмотреть точку'));
    reveal(show);
  }
  stop.addEventListener('click',()=>press(stop.getAttribute('aria-pressed')!=='true'));
  stop.addEventListener('dismiss',()=>press(false));
  $('.last-page').addEventListener('click',e=>{
    if(stop.getAttribute('aria-pressed')==='true'&&!e.target.closest('button,a'))press(false);
  });
  // The pinned sheet resizes after the window. Return to the dot on an
  // orientation change rather than stretching an old print over a new sheet.
  const refit=()=>{
    if(!ctx||(w===canvas.clientWidth&&h===canvas.clientHeight))return;
    if(stop.classList.contains('showing'))press(false);
    if(state.progress)draw();
  };
  if('ResizeObserver' in window)new ResizeObserver(refit).observe(canvas);
  else addEventListener('resize',refit);
  if(reduce)return;

  const lens=document.createElement('canvas');
  lens.className='press-lens';lens.setAttribute('aria-hidden','true');
  document.body.appendChild(lens);
  let frame=0,source,x,y;
  const hide=()=>{lens.classList.remove('open');cancelAnimationFrame(frame);frame=0};
  function inspect(){
    frame=0;
    if(!source.naturalWidth)return;
    const r=source.getBoundingClientRect();
    const fit=getComputedStyle(source).objectFit==='cover'?
      Math.min(source.naturalWidth/r.width,source.naturalHeight/r.height):source.naturalWidth/r.width;
    const size=Math.round(Math.min(288,Math.max(145,innerWidth*.193),innerHeight*.44));
    const c=paper(lens,size,size);
    const range=size*fit/2.35;
    const field=screen(source,source.naturalWidth/2+(x-r.x-r.width/2)*fit,
      source.naturalHeight/2+(y-r.y-r.height/2)*fit,range,range,53,53,source===car);
    print(c,field,size/53);
    Object.assign(lens.style,{width:size+'px',height:size+'px',transform:'translate('+x+'px,'+y+'px)'});
    lens.classList.add('open');
  }
  // Only where a closer look pays off: the Cadillac fins the copy asks you to
  // inspect and the hand-painted Beetle. The Lemon plate has its own loupe.
  for(const area of $$('.preface figure:first-of-type,.gen--people figure')){
    function move(e){
      if(e.pointerType==='touch'&&!e.buttons)return;
      source=$('img',area);
      x=e.clientX;y=e.clientY;
      if(!frame)frame=requestAnimationFrame(inspect);
    }
    for(const name of ['pointermove','pointerdown'])area.addEventListener(name,move,{passive:true});
    for(const name of ['pointerleave','pointerup','pointercancel'])area.addEventListener(name,hide);
  }
  for(const name of ['scroll','blur','resize','keydown'])addEventListener(name,hide,{passive:true});
})();
