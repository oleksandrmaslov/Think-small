(() => {
  const { $, reduce }=TS;
  const slider=$('#weeks'), sheet=$('.savings__stamps');
  if(!slider)return;
  const cells=Array.from({length:Number(slider.max)},()=>{
    const stamp=document.createElement('i');
    stamp.textContent='5';
    sheet.append(stamp);
    return stamp;
  });
  let count=0, manual=false;
  function set(n){
    for(let i=Math.min(n,count);i<Math.max(n,count);i++)cells[i].classList.toggle('paid',i<n);
    count=n;
    slider.value=n;
    $('#stampCount').value=n+' / '+slider.max;
    $('#saved').value=n*5;
    slider.setAttribute('aria-valuetext',n+TS.t(' из 198, сумма ')+n*5+' RM');
  }
  slider.addEventListener('input',()=>{manual=true;set(+slider.value)});
  set(+slider.value);
  if(!reduce)window.addEventListener('load',()=>{
    const book=$('.savings__book');
    ScrollTrigger.create({trigger:book,start:'top 94%',end:'center 38%',onUpdate:({progress})=>{
      if(!manual)set(Math.round(198*progress));
    }});
  });
})();
