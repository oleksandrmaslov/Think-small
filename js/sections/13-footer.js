/* The colophon is an optional leaf, not another chapter after the period. */
(() => {
  const dialog=TS.$('#credits');
  TS.$('.credits').addEventListener('click',()=>{
    TS.lenis?.stop();
    dialog.showModal();
  });
  TS.$('.credits-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>TS.lenis?.start());
})();
