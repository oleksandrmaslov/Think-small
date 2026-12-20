/* The savings book fills as you scroll: the page holds still while every week glues one more
   5-mark stamp in, until the book is full at 990 RM. No control to drag. */
(() => {
  const { $ }=TS;
  const sheet=$('.savings__stamps'), counter=$('#stampCount'), saved=$('#saved'), track=$('.savings__track');
  if(!sheet)return;
  const MAX=198;
  const cells=Array.from({length:MAX},()=>{
    const stamp=document.createElement('i');
    stamp.textContent='5';
    sheet.append(stamp);
    return stamp;
  });
  let count=0;
  const set=(n)=>{
    n=Math.max(0,Math.min(MAX,Math.round(n)));
    if(n===count)return;
    for(let i=Math.min(n,count);i<Math.max(n,count);i++)cells[i].classList.toggle('paid',i<n);
    count=n;
    counter.value=n+' / '+MAX;
    saved.value=n*5;
    if(track)track.style.setProperty('--fill',n/MAX);
  };
  if(TS.reduce)set(MAX);
  TS.stamps={set,MAX};
})();
