/* A fixed table of contents and a separate stack of seven photographic proofs. */
(() => {
  const { $, $$, reduce } = TS;
  const menu=$('.menu'), burger=$('.burger'), deck=$('.menu__deck');
  const links=$$('.menu__list a'), labels=$$('.menu__list b');
  const pictures=['cadillac.png','02-line.jpg','03-ruins.png','beetle-front.png','08-lemon-scan.webp','10-hippie.png','poster-think-small.png'];
  let open=false, selected=-1, timeline, proofs;
  // Match the longest line to the type column, keeping a single face and size.
  const fit=()=>{
    const measure=Math.min(1.38,...labels.map(b=>b.parentElement.clientWidth/Math.max(1,b.offsetWidth)));
    menu.style.setProperty('--measure',measure);
  };
  new ResizeObserver(fit).observe($('.menu__list'));
  document.fonts.ready.then(fit);
  TS.proof=i=>{
      const card=document.createElement('div');
      card.className='menu__proof';
      const [,title,date]=TS.chapters[i];
      card.innerHTML='<header><span>Volkswagen</span><span>'+date+'</span></header>'+
        '<img decoding="async" loading="lazy" src="img/'+pictures[i]+'" alt=""><div><strong>0'+(i+1)+'</strong><span>'+title+'</span></div>';
      return card;
  };
  function makeProofs(){
    proofs=links.map((a,i)=>{
      const card=TS.proof(i);
      deck.appendChild(card);
      return card;
    });
  }
  function select(index){
    if(selected===index || !open)return;
    const previous=selected,prev=proofs[previous];
    selected=index;
    links.forEach((a,i)=>a.classList.toggle('selected',i===index));
    const next=proofs[index];
    proofs.forEach(p=>{p.style.zIndex=p===next?2:p===prev?1:0});
    gsap.killTweensOf(proofs);
    gsap.set(proofs,{visibility:'hidden'});
    if(prev)gsap.set(prev,{visibility:'visible',clipPath:'inset(0 0 0 0)',rotation:0});
    gsap.fromTo(next,{visibility:'visible',clipPath:index>previous?'inset(100% 0 0 0)':'inset(0 0 100% 0)',rotation:0},
      {clipPath:'inset(0% 0 0 0)',rotation:0,duration:reduce||!prev?0:.29,ease:'power3.inOut'});
  }
  function set(v){
    if(v===open)return;
    open=v;
    if(!proofs)makeProofs();
    timeline?.kill();
    burger.setAttribute('aria-expanded',v);
    burger.setAttribute('aria-label',TS.t(v?'Закрыть меню':'Меню'));
    menu.setAttribute('aria-hidden',!v);
    if(v){
      let current=0;
      links.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=innerHeight*.45)current=i});
      links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
      fit();
      selected=-1;
      select(current);
      menu.classList.add('open');
      TS.lenis?.stop();
      timeline=gsap.timeline({defaults:{ease:'power3.out'}})
        .fromTo('.menu__bg',{scaleY:0},{scaleY:1,duration:.38,ease:'power3.inOut'})
        .fromTo('.menu__inner',{opacity:0},{opacity:1,duration:.11},.19)
        .fromTo('.menu__list i',{clipPath:'inset(0% 0 100% 0)'},{clipPath:'inset(0% 0 0% 0)',duration:.36,stagger:.027},.19)
        .fromTo(deck,{yPercent:25,rotation:-9},{yPercent:0,rotation:-3,duration:.56},.15);
    }else{
      timeline=gsap.timeline({onComplete:()=>menu.classList.remove('open')})
        .to('.menu__inner',{opacity:0,duration:.16})
        .to('.menu__bg',{scaleY:0,duration:.46,ease:'power3.inOut'},.1);
      TS.lenis?.start();
    }
    if(reduce)timeline.progress(1);
  }
  burger.addEventListener('click',()=>set(!open));
  window.addEventListener('keydown',e=>{
    if(!open)return;
    if(e.key==='Escape')set(false);
    const idx=links.indexOf(document.activeElement);
    if(idx>=0 && ['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      links[(idx+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus();
    }
    if(e.key==='Tab'&&((!e.shiftKey&&idx===links.length-1)||(e.shiftKey&&document.activeElement===burger))){
      e.preventDefault();
      (e.shiftKey?links.at(-1):burger).focus();
    }
  });
  // Chapter jumps must not run the entire film backwards across every pin.
  TS.goChapter=target=>{
    const surface=target.closest('.pin-spacer')||target;
    const row=surface.previousElementSibling;
    const destination=row?.matches('.chap')?row:surface;
    const y=destination.getBoundingClientRect().top+scrollY;
    if(TS.lenis)TS.lenis.scrollTo(Math.round(y),{immediate:true,force:true});
    else destination.scrollIntoView();
    ScrollTrigger.update();
    ScrollTrigger.getAll().forEach(st=>st.getTween()?.progress?.(1));
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  };
  $$('.hero__start,.brand,.colophon a,.foot a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const target=$(a.hash);
    if(!target)return;
    e.preventDefault();
    if(a.closest("dialog"))a.closest("dialog").close();
    TS.goChapter(target);
  }));
  links.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>select(i));
    a.addEventListener('focus',()=>select(i));
    a.addEventListener('click',e=>{
      const target=$(a.hash);
      if(!target)return;
      e.preventDefault();
      set(false);
      // Turn directly to the chosen folio behind the closed sheet.
      requestAnimationFrame(()=>TS.goChapter(target));
    });
  });
})();
