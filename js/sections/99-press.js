/* A transparent print pass. The compositor blends the shader with the live page,
   including the model, so titles remain selectable and links keep their hit areas. */
(() => {
  const layer=document.querySelector('.grain'), canvas=document.createElement('canvas');
  const side=512, tile=document.createElement('canvas');
  tile.width=tile.height=side;
  const ctx=tile.getContext('2d'), paper=ctx.createImageData(side,side);
  let seed=1959;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<paper.data.length;i+=4){
    const value=124+(noise()+noise()-1)*119;
    paper.data[i]=paper.data[i+1]=paper.data[i+2]=value;
    paper.data[i+3]=255;
  }
  ctx.putImageData(paper,0,0);
  for(let i=0;i<1300;i++){
    const x=side*noise(),y=side*noise(),d=2+noise()*11;
    ctx.strokeStyle=noise()<.46?'#19171346':'#fbfaf443';
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+d*.4,y+1,x+d,y+noise()*6-3);ctx.stroke();
  }
  function fallback(){
    canvas.remove();
    layer.dataset.press='paper';
    layer.style.backgroundImage='url('+tile.toDataURL()+')';
  }
  if(TS.reduce)return fallback();
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl)return fallback();

  const vertex=`#version 300 es
    void main(){
      vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(p,0.,1.);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D sheet;
    uniform vec2 size;
    uniform float edge;
    out vec4 color;
    float fibre(vec2 p){return texture(sheet,p/512.).r-.5;}
    void main(){
      vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
      vec2 uv=p/size;
      float grain=fibre(p);
      float stock=fibre(p*vec2(.085,.18));
      float tooth=fibre(p*vec2(.24,.91)+stock);
      // A soft impression travels along the boundary of each new spread.
      float y=uv.y-edge+stock*.002;
      float pressure=exp(-abs(y)*18.);
      float screen=sin(1.34*p.x+.62*p.y)*sin(1.34*p.y-.62*p.x);
      float density=.499+grain*.93+stock*.17+tooth*.29+screen*(.044+.17*pressure);
      density+=pressure*(.17*sin(y*44.)-.061)-.048*dot(uv-.5,uv-.5);
      color=vec4(vec3(density)+vec3(.012,.002,-.018),1.);
    }`;
  const seams=[...document.querySelectorAll('main .scene,main .chap,.rumors-out,.gen--people,.foot')];
  let pending=false, uniform, lastEdge;
  function paint(){
    pending=false;
    if(document.hidden||gl.isContextLost()||!canvas.isConnected)return;
    const w=innerWidth,h=innerHeight,ratio=Math.min(1,Math.sqrt(2350000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    let edge=-2;
    for(const seam of seams){
      const y=(seam.parentElement.classList.contains('pin-spacer')?seam.parentElement:seam).getBoundingClientRect().top/h;
      if(y>-.32 && y<1.32 && Math.abs(y-.5)<Math.abs(edge-.5))edge=y;
    }
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;
      gl.viewport(0,0,width,height);
      gl.uniform2f(uniform.size,width,height);
    }else if(edge===lastEdge)return;
    lastEdge=edge;
    gl.uniform1f(uniform.edge,edge);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function request(){
    if(canvas.isConnected&&!pending){ pending=true;requestAnimationFrame(paint); }
  }
  function boot(){
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback();
    gl.useProgram(program);
    uniform={size:gl.getUniformLocation(program,'size'),edge:gl.getUniformLocation(program,'edge')};
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
    layer.style.backgroundImage='none';layer.appendChild(canvas);
    layer.dataset.press='webgl';
    canvas.width=0;lastEdge=null;paint();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',boot);
  boot();
  for(const name of ['scroll','resize','pageshow','load'])addEventListener(name,request,{passive:true});
  document.addEventListener('visibilitychange',request);
  ScrollTrigger.addEventListener('refresh',request);
})();
