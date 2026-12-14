(() => {
  const { $ }=TS, sample=$('.epi__sample'), scale=$('#scale');
  const update=()=>{
    sample.style.width=scale.value+'%';
    sample.style.left=(8+(96-scale.value)*.09)+'%';
    scale.setAttribute('aria-valuetext',scale.value+'%');
    $('.epi__edit output').value=scale.value+'%';
    $('.epi__reset').textContent=TS.t(scale.value==='22'?'Увеличить снова':'Размер, как в объявлении');
  };
  scale.addEventListener('input',update);
  $('.epi__reset').addEventListener('click',()=>{scale.value=scale.value==='22'?82:22;update()});
  update();
  TS.carZone(1100,c=>{
    const r=sample.getBoundingClientRect();
    if(r.top>c.vh*1.3 || r.bottom<0)return null;
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width*.96,
      yaw:-.1-(96-scale.value)/100,pitch:.1,weight:c.smooth(1.25,.94,r.top/c.vh)};
  });
})();
