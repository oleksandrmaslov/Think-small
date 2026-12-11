/* The Beetle: one real 3D model that travels through the whole page, printed.
   It is rendered off-screen, then redrawn as halftone dots on a full-screen layer.
   Model: "VW Beetle" by LucasPresoto, CC-BY-4.0, https://sketchfab.com/3d-models/vw-beetle-3d29ae085bc34e848fde037f42ef6d7b
   (textures removed, geometry quantized). */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import glb64 from '../model/beetle.glb.js';

const TS = window.TS;
const st = TS.car;
const canvas = document.querySelector('.car-canvas');
const fail = () => document.body.classList.add('no-gl');
const $ = (s) => document.querySelector(s);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const FRONT = -Math.PI / 2; // yaw at which the car faces the reader

try {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const FOV = 16, DIST = 20, LENGTH = 4;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  camera.position.set(0, 0, DIST);
  const WORLD_H = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(-3, 6, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(5, 3, -6); scene.add(rim);

  const car = new THREE.Group(); scene.add(car);
  const wheels = [];
  let ready = false;

  const mats = {
    body: new THREE.MeshPhongMaterial({ color: 0x8a8a8a, specular: 0xffffff, shininess: 60 }),
    detail: new THREE.MeshPhongMaterial({ color: 0xc8c8c8, specular: 0xffffff, shininess: 90 }),
    wheel: new THREE.MeshPhongMaterial({ color: 0x3a3a3a, specular: 0xaaaaaa, shininess: 30 }),
  };

  const bin = Uint8Array.from(atob(glb64), (c) => c.charCodeAt(0)).buffer;
  new GLTFLoader().parse(bin, '', (gltf) => {
    const model = gltf.scene;
    model.traverse((o) => {
      if (!o.isMesh) return;
      const n = (o.material && o.material.name) || '';
      o.material = /Chassi/i.test(n) ? mats.body : /Wheel/i.test(n) ? mats.wheel : mats.detail;
    });
    model.rotation.y = -Math.PI / 2; // length along x, nose to the right
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const s = LENGTH / box.getSize(new THREE.Vector3()).x;
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const holder = new THREE.Group(); holder.add(model); holder.scale.setScalar(s); car.add(holder);
    model.traverse((o) => { // re-centre each wheel so it spins around its own axle
      if (!o.isMesh || !/Wheel/i.test(o.parent.name + o.name)) return;
      o.geometry.computeBoundingBox();
      const gb = o.geometry.boundingBox, gc = gb.getCenter(new THREE.Vector3()), gs = gb.getSize(new THREE.Vector3());
      o.geometry.translate(-gc.x, -gc.y, -gc.z); o.position.add(gc);
      wheels.push({ o, axis: gs.x <= gs.y && gs.x <= gs.z ? 'x' : gs.y <= gs.z ? 'y' : 'z' });
    });
    ready = true;
    document.body.classList.add('has-3d');
  }, fail);

  /* halftone pass */
  const target = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: true });
  const post = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const U = { t: { value: target.texture }, res: { value: new THREE.Vector2() }, m: { value: new THREE.Vector2(-999, -999) }, cell: { value: 6 }, reveal: { value: 0 }, bleed: { value: 0 }, ink: { value: new THREE.Vector3(.176, .176, .176) } };
  post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D t;uniform vec2 res;uniform vec2 m;uniform float cell;uniform float reveal;uniform float bleed;uniform vec3 ink;
      float dark(vec2 px){vec2 q=px/res;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;vec4 s=texture2D(t,q);float l=pow(dot(s.rgb,vec3(.299,.587,.114)),.45);return s.a*(.04+.96*smoothstep(1.02,.2,l));}
      void main(){vec2 px=v*res;float a=.7854;float cs=cos(a),sn=sin(a);
        vec2 g=vec2(cs*px.x-sn*px.y,sn*px.x+cs*px.y)/cell;vec2 id=floor(g)+.5;
        vec2 c=vec2(cs*id.x+sn*id.y,-sn*id.x+cs*id.y)*cell;
        float d=dark(c);float md=distance(c,m);float near=exp(-md*md/(res.x*res.x*.008));
        float r=sqrt(d)*cell*.74*reveal*(1.+near*bleed*.9);
        float al=smoothstep(r+1.,r-1.,distance(px,c))*step(.01,d);
        gl_FragColor=vec4(ink*al,al);}`,
  })));

  let dpr = 1, vw = 1, vh = 1;
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false);
    target.setSize(Math.round(vw * dpr), Math.round(vh * dpr));
    U.res.value.set(vw * dpr, vh * dpr);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
  };
  size(); window.addEventListener('resize', size);

  /* pointer: the car leans towards the cursor and the ink swells under it */
  const ptr = { x: 0, y: 0, mx: -999, my: -999, bleed: 0, on: 0 };
  window.addEventListener('pointermove', (e) => {
    ptr.x = (e.clientX / vw) * 2 - 1; ptr.y = (e.clientY / vh) * 2 - 1;
    ptr.mx = e.clientX * dpr; ptr.my = (vh - e.clientY) * dpr; ptr.on = 1;
  });
  document.addEventListener('pointerleave', () => { ptr.on = 0; ptr.x = 0; ptr.y = 0; });

  /* ---------- choreography ----------
     Each zone returns a pose in viewport pixels plus a weight (0..1). Zones are blended in `order`,
     later ones over earlier ones, so the car flies from one composition to the next as you scroll.
     Zones are registered with TS.carZone(order, fn) here and in js/sections/*.js (see CONVENTIONS.md). */
  const through = (r) => clamp01((vh - r.top) / (vh + r.height)); // 0 when an element enters at the bottom, 1 when it has left at the top
  const DEF = { pitch: 0, roll: 0, reveal: 1, ink: 0 };
  const mix = (a, b, t) => {
    if (t <= 0) return a;
    const o = {};
    for (const k in a) o[k] = lerp(a[k], b[k] === undefined ? DEF[k] : b[k], t);
    let dy = (b.yaw - a.yaw) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
    o.yaw = a.yaw + dy * t; // turn the short way round
    return o;
  };
  const ctx = { st, lerp, smooth, clamp01, through, FRONT, vw: 1, vh: 1, u: 1 };
  const heroStage = $('.hero .stage');

  // "уже уверенно катился по европейским дорогам": drives straight through the headline
  const elDrive = $('.drive');
  TS.carZone(410, (c) => {
    const d = elDrive.getBoundingClientRect();
    if (d.top > c.vh * 1.2 || d.bottom < -c.vh * 0.4) return null;
    const t = clamp01((c.vh * 1.05 - d.top) / (c.vh * 1.25));
    return { x: lerp(-0.22 * c.vw, 1.25 * c.vw, t), y: d.top + d.height * 0.5, w: 330 * c.u, yaw: -0.08, weight: 1 };
  });
  // "Но в США он выглядел чужаком.": turns to face the reader
  const elAlien = $('[data-car="alien"]');
  TS.carZone(420, (c) => {
    const a = elAlien.getBoundingClientRect(); const t = through(a);
    return { x: a.right + 255 * c.u, y: a.top + a.height * 0.5 - 30 * c.u, w: 450 * c.u, yaw: lerp(-0.45, FRONT + 0.12, smooth(0.2, 0.7, t)), pitch: 0.05, weight: smooth(0.12, 0.32, t) * (1 - smooth(0.72, 0.9, t)) };
  });
  // "— и тут он.": very small, right after the word
  const elHe = $('[data-car="he"]');
  TS.carZone(430, (c) => {
    const h = elHe.getBoundingClientRect(); const t = through(h);
    return { x: h.right + 80 * c.u, y: h.top + h.height * 0.52, w: 118 * c.u, yaw: -0.75, pitch: 0.12, weight: smooth(0.16, 0.36, t) * (1 - smooth(0.74, 0.92, t)) };
  });
  // "Маленький, круглый. Почти карикатурный.": a slow turntable
  const elSpin = $('[data-car="spin"]');
  TS.carZone(440, (c) => {
    const s = elSpin.getBoundingClientRect(); const sp = clamp01((c.vh * 1.3 - s.top) / (c.vh * 1.6));
    if (s.top < -c.vh * 3) return null;
    return { x: s.left, y: s.top, w: 600 * c.u, yaw: -0.7 - sp * Math.PI * 2, pitch: 0.1, weight: smooth(0.05, 0.3, sp) };
  });
  // "Думай скромнее": shrinks with the headline into the corner of the sheet, like the ad
  const elBold = $('.bold'), elBoldStage = $('.bold .stage');
  TS.carZone(500, (c) => {
    const b = elBold.getBoundingClientRect(); const bs = elBoldStage.getBoundingClientRect();
    if (bs.bottom < -c.vh * 2) return null;
    const bp = smooth(0, 0.45, st.boldP);
    return { x: lerp(1010, 276, bp) * c.u, y: bs.top + lerp(250, 231, bp) * c.u, w: lerp(760, 168, bp) * c.u, yaw: lerp(-0.7, -0.95, bp), pitch: 0.14, reveal: 1 - smooth(0, -c.vh * 0.5, bs.bottom), weight: smooth(c.vh * 0.75, 0, b.top) };
  });
  // "Никто не идеален": faces the reader, leaning on a flat tyre
  const elNobody = $('.nobody');
  TS.carZone(700, (c) => {
    const n = elNobody.getBoundingClientRect();
    if (n.top > c.vh * 1.2 || n.bottom < -c.vh) return null;
    return { x: n.left + 1050 * c.u, y: n.top + 545 * c.u, w: 640 * c.u, yaw: FRONT + 0.2, pitch: 0.04, roll: 0.075, reveal: 1 - smooth(c.vh * 0.55, c.vh * 0.2, n.bottom), weight: smooth(c.vh * 0.95, c.vh * 0.3, n.top) };
  });

  const pose = () => {
    const u = vw / 1440; ctx.vw = vw; ctx.vh = vh; ctx.u = u;
    // hero: big side view; drives in after the loader, drives off as "Think" shrinks
    const hs = heroStage.getBoundingClientRect();
    const i = st.intro, hp = st.heroP;
    let p = { x: 720 * u - (1 - i) * 1500 * u + hp * hp * 1800 * u, y: hs.top + 470 * u, w: 940 * u, yaw: -0.12 + (1 - i) * 1.2 - hp * hp * 0.7, pitch: 0, roll: 0, ink: 0, reveal: hs.bottom > 0 ? Math.min(1, i * 4) : 0 };
    for (const z of TS.carZones) {
      let r = null;
      try { r = z.fn(ctx); } catch (e) { r = null; }
      if (r && r.weight > 0) p = mix(p, r, Math.min(1, r.weight));
    }
    return p;
  };

  let yaw = 0, pitch = 0, spin = 0, lastX = null, lightInk = false;
  const tick = () => {
    requestAnimationFrame(tick);
    if (!ready) return;
    const p = pose();
    if (p.reveal < 0.004) { if (U.reveal.value !== 0) { U.reveal.value = 0; renderer.setRenderTarget(null); renderer.clear(); } lastX = p.x; return; }
    const k = WORLD_H / vh; // world units per CSS pixel on the car's plane
    yaw += (ptr.x * 0.22 - yaw) * 0.06; pitch += (ptr.y * 0.07 - pitch) * 0.06;
    ptr.bleed += (ptr.on - ptr.bleed) * 0.08;
    car.position.set((p.x - vw / 2) * k, -(p.y - vh / 2) * k, 0);
    car.scale.setScalar((p.w * k) / LENGTH);
    car.rotation.set(p.pitch + pitch, p.yaw + yaw, p.roll);
    if (lastX !== null) spin += ((p.x - lastX) / (p.w * 0.075)) * Math.cos(p.yaw);
    lastX = p.x;
    wheels.forEach((w) => { w.o.rotation[w.axis] = spin; });
    U.m.value.set(ptr.mx, ptr.my); U.bleed.value = ptr.bleed;
    U.cell.value = Math.min(6.2, Math.max(2.3, p.w / (vw / 1440) / 150)) * dpr * (vw / 1440);
    U.reveal.value = p.reveal;
    const light = p.ink > 0.5; // light ink on dark sections
    if (light !== lightInk) { lightInk = light; canvas.style.mixBlendMode = light ? 'screen' : 'multiply'; U.ink.value.setScalar(light ? .86 : .176); }
    renderer.setRenderTarget(target); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(post, postCam);
  };
  tick();
} catch (e) { console.warn(e); fail(); }
