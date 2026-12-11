// Preserve a printed, motion-free edition if WebGL is unavailable or unwanted.
const canvas = document.querySelector('.car-canvas');
const fallback = () => {
  document.body.classList.remove('has-3d');
  document.body.classList.add('no-gl');
};
if (TS.reduce || !canvas.getContext('webgl2', {alpha:true})) fallback();
else {
  canvas.addEventListener('webglcontextlost',fallback);
  canvas.addEventListener('webglcontextrestored',()=>{
    document.body.classList.replace('no-gl','has-3d');
  });
  import('./scene3d.js').catch(fallback);
}
