/* A fixed table of contents and a separate stack of seven photographic proofs. */
(() => {
  const { $, $$, reduce } = TS;
  const menu=$('.menu'), burger=$('.burger'), deck=$('.menu__deck');
  const links=$$('.menu__list a'), rows=$$('.menu__list li');
  const pictures=['cadillac.png','02-line.jpg','03-ruins.png','beetle-front.png','08-lemon-scan.webp','10-hippie.png','poster-think-small.png'];
  let open=false, selected=-1, timeline, proofs;
  function makeProofs(){
    proofs=links.map((a,i)=>{
      const card=document.createElement('div');
      card.className='menu__proof';
      const [,title,date]=TS.chapters[i];
      card.innerHTML='<header><span>Volkswagen</span><span>'+date+'</span></header>'+
        '<img src="img/'+pictures[i]+'" alt=""><div><strong>0'+(i+1)+'</strong><span>'+title+'</span></div>';
      deck.appendChild(card);
      return card;
    });
  }
  function select(index){
    if(selected===index || !open)return;
    const prev=proofs[selected];
    selected=index;
    links.forEach((a,i)=>a.classList.toggle('selected',i===index));
    const next=proofs[index];
    proofs.forEach(p=>{p.style.zIndex=p===next?2:p===prev?1:0});
    gsap.killTweensOf(proofs);
    gsap.set(proofs,{visibility:'hidden'});
    if(prev)gsap.set(prev,{visibility:'visible',clipPath:'inset(0 0 0 0)',rotation:0});
    gsap.fromTo(next,{visibility:'visible',clipPath:'inset(100% 0 0 0)',rotation:3},
      {clipPath:'inset(0% 0 0 0)',rotation:0,duration:reduce||!prev?0:.46,ease:'power3.inOut'});
  }
  function set(v){
    if(v===open)return;
    open=v;
    if(!proofs)makeProofs();
    timeline?.kill();
    burger.setAttribute('aria-expanded',v);
    burger.setAttribute('aria-label',v?'Закрыть меню':'Меню');
    menu.setAttribute('aria-hidden',!v);
    if(v){
      let current=0;
      links.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=innerHeight*.45)current=i});
      links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
      selected=-1;
      select(current);
      menu.classList.add('open');
      TS.lenis?.stop();
      timeline=gsap.timeline({defaults:{ease:'power3.out'}})
        .fromTo('.menu__bg',{scaleY:0},{scaleY:1,duration:.52,ease:'power3.inOut'})
        .fromTo('.menu__inner',{opacity:0},{opacity:1,duration:.15},.29)
        .fromTo(rows,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.48,stagger:.042},.32)
        .fromTo(deck,{yPercent:25,rotation:-9},{yPercent:0,rotation:-3,duration:.82},.25);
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
  links.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>select(i));
    a.addEventListener('focus',()=>select(i));
    a.addEventListener('click',e=>{
      const target=$(a.hash);
      if(!target)return;
      e.preventDefault();
      set(false);
      // Turn directly to the chosen folio behind the closed sheet.
      requestAnimationFrame(()=>{
        const row=(target.closest('.pin-spacer')||target).previousElementSibling;
        if(TS.lenis)TS.lenis.scrollTo(row,{immediate:true,force:true});
        else row.scrollIntoView();
        target.tabIndex=-1;
        target.focus({preventScroll:true});
      });
    });
  });
})();
