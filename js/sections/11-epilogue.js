/* «Попробуйте сами»: the page holds while the Beetle on the proof shrinks from a catalogue photo
   to the size Krone gave it in the ad. Scroll is the only control; the finale's top proof follows. */
(() => {
  const { $ }=TS, sample=$('.epi__sample'), scale=$('#scale');
  const FROM=82, TO=22;
  const width=$('.epi__width output'), track=$('.epi__track'), note=$('.epi__note');
  const ask=note.textContent;
  const set=(v)=>{
    v=Math.round(v);
    if(String(v)===scale.value && width.value)return;
    scale.value=v;
    sample.style.width=v+'%';
    sample.style.left=(8+(96-v)*.09)+'%';
    width.value=v+'%';
    track.style.setProperty('--fill',(FROM-v)/(FROM-TO));
    const done=v<=TO;
    const text=done?TS.t('Размер, как в объявлении')+'.':ask;
    if(note.textContent!==text)note.textContent=text;
    scale.dispatchEvent(new Event('input'));
  };
  set(TS.reduce?TO:FROM);
  TS.section('epilogue',el=>{
    if(TS.reduce)return;
    const s={v:FROM};
    gsap.timeline({scrollTrigger:{trigger:$('.epi__layout',el),start:'top 12%',end:'+=120%',pin:el,scrub:.35,invalidateOnRefresh:true}})
      .to(s,{v:TO,duration:1,ease:'power1.inOut',onUpdate:()=>set(s.v)})
      .to({},{duration:.2});
  });
  TS.carZone(1100,c=>{
    const r=sample.getBoundingClientRect();
    if(r.top>c.vh*1.3 || r.bottom<0)return null;
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width*.96,
      yaw:-.03,pitch:.035,weight:c.smooth(1.25,.94,r.top/c.vh)};
  });
})();
