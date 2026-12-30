// 3D 로비 장면. 화면 버튼과의 연결은 main.js에 있습니다.
import * as THREE from '../vendor/three.module.js';
import { RIM, RIM_ROUND } from './variants.js';
import { loadPhoto, loadSmall, photoOf } from './photos.js';
import { FINE, atScale } from './variants.js';
import { createPack } from './pack.js';
import { createTapes } from './tapes.js';
import { createRoom } from './room.js';
import { createShop } from './shop.js';
import { createClouds } from './clouds.js';
import { createBazaar } from './bazaar.js';
import { createSky } from './sky.js';
import { CARDS, W, H, shineOf, wholeFoil, rimOf, drawFace, drawBack, drawCreature, samtaegeuk } from './cards.js';

const CW = 2, CH = 2.8, STEP = Math.PI * 2 / 5; // 무대에는 한 번에 다섯 장
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function createLobby(canvas, { onSelect, cards: first, onTape, onInsert, onRoom, onShop }) {
  // 지난번에 느렸던 컴퓨터는 그때 맞춘 해상도로 바로 시작하고, 가장자리 다듬기도 끈다
  const keep = v => { try { if (v === undefined) return +localStorage['cardgame.ratio'] || 0; localStorage['cardgame.ratio'] = v; } catch {} return 0; }, before = keep();
  const gl = new THREE.WebGLRenderer({ canvas, antialias: !(before && before < 1), alpha: true, powerPreference: 'high-performance' });
  let quality = 0; // 0이면 자동, 숫자면 고른 배율로 고정
  const best = () => quality || Math.min(2, Math.max(devicePixelRatio, 1.5)); // 보통 모니터에서도 1.5배로 촘촘하게 그려 카드 글씨를 또렷하게 한다
  let ratio = best(); if (before && before < ratio) ratio = Math.max(.5, before); else { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); if (e && /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(e.UNMASKED_RENDERER_WEBGL))) ratio = .75; } // 그래픽 장치 없이 그리는 컴퓨터는 처음부터 가볍게
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .1, 120);
  scene.fog = new THREE.Fog('#c4b9ad', 16, 62);
  scene.add(new THREE.HemisphereLight('#fff8ee', '#8f8478', 2.3));
  const sun = new THREE.DirectionalLight('#fff3e6', 2.2); sun.position.set(-6, 9, 7); scene.add(sun);
  const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
  const tex = k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const paint = (w, h, fn) => { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); return tex(k); };
  const mesh = (g, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };

  /* 큰북 무대 */
  const stage = new THREE.Group(); scene.add(stage);
  const R = 4.3;
  const band = paint(1024, 256, (c, w, h) => {
    c.fillStyle = '#7a4e3e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6b6259'; c.fillRect(0, 0, w, 58); c.fillRect(0, h - 58, w, 58);
    c.fillStyle = '#ebe1d1'; c.fillRect(0, 58, w, 9); c.fillRect(0, h - 67, w, 9);
    for (let i = 0; i < 8; i++) {
      const x = i * 128 + 64;
      ['#c0a172', '#6c7c88', '#ebe1d1', '#94523f'].forEach((col, j) => { c.fillStyle = col; for (let p = 0; p < 6; p++) { c.save(); c.translate(x, 128); c.rotate(p * Math.PI / 3); c.beginPath(); c.ellipse(0, -(30 - j * 7), 17 - j * 3.6, 24 - j * 5, 0, 0, 7); c.fill(); c.restore(); } });
      for (const y of [28, h - 28]) { c.fillStyle = '#c0a172'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = '#ebe1d1'; c.beginPath(); c.arc(x + 64, y, 9, 0, 7); c.fill(); }
    }
  });
  band.wrapS = THREE.RepeatWrapping; band.repeat.x = 5;
  const profile = [[R, 0], [R + .34, -.42], [R + .42, -.85], [R + .34, -1.28], [R, -1.7]].map(p => new THREE.Vector2(...p)).reverse();
  mesh(new THREE.LatheGeometry(profile, 72), new THREE.MeshLambertMaterial({ map: band }), 0, 0, 0, stage);
  const skin = paint(1024, 1024, c => {
    c.fillStyle = '#c3b7a8'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512);
    const g = c.createRadialGradient(-120, -120, 60, 0, 0, 512); g.addColorStop(0, '#d3c8ba'); g.addColorStop(1, '#a8998a'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 512, 0, 7); c.fill();
    c.lineWidth = 12; c.strokeStyle = '#7a4e3e'; c.beginPath(); c.arc(0, 0, 440, 0, 7); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#6b6259'; c.beginPath(); c.arc(0, 0, 420, 0, 7); c.stroke();
    samtaegeuk(c, 270);
  });
  const top = mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshLambertMaterial({ map: skin }), 0, .01, 0, stage); top.rotation.x = -Math.PI / 2;
  const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 18, 12), new THREE.MeshPhongMaterial({ color: '#c49c5c', specular: '#fff0c8', shininess: 70 }), 48), M = new THREE.Matrix4();
  for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24; studs.setMatrixAt(i, M.makeTranslation(Math.cos(a) * (R - .16), .03, Math.sin(a) * (R - .16))); } stage.add(studs);
  for (const [y, r, q] of [[.015, R + .02, .055], [-1.7, R + .02, .06], [-.42, R + .345, .03], [-1.28, R + .345, .03]]) { mesh(new THREE.LatheGeometry(Array.from({ length: 11 }, (_, i) => new THREE.Vector2(r + Math.cos(i * Math.PI / 5) * q, Math.sin(i * Math.PI / 5) * q)), 120), new THREE.MeshPhongMaterial({ color: '#b98d4c', specular: '#fff0c8', shininess: 60 }), 0, y, 0, stage); }

  /* 구름과 산 */
  const clouds = createClouds(scene, [...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return [Math.sin(a) * 4.9, -2.3, Math.cos(a) * 4.5, 1.25 + (i % 3) * .2]; }),
    [-10, -2.6, -4, 2], [10, -2.8, -5, 2.2], [-15, 3.4, -20, 1.7], [15, 5.2, -24, 2], [-5, 7.6, -26, 1.4], [0, -4.6, -13, 3.4], [-15, -4.5, -15, 3.4], [15, -4.6, -14, 3.6], [-7, -3.6, 4, 1.5], [7.4, -3.7, 4, 1.5]]);
  // 수묵 산수화처럼 겹겹이 놓인 산. 아래로 갈수록 안개에 잠긴다
  const ridge = (seed, tone, mist, high, pines) => paint(2048, 640, (c, w, h) => {
    const r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(seed), top = [], hills = Array.from({ length: 9 }, () => [r() * w, 70 + r() * 150, (.35 + r() * .65) * high]);
    for (let x = 0; x <= w; x += 4) { let y = 30; for (const [m, s, a] of hills) { const d = Math.min(Math.abs(x - m), w - Math.abs(x - m)) / s; y = Math.max(y, a * h * Math.pow(Math.max(0, 1 - d * .42), 1.7)); } y += Math.sin(x * .031 + seed) * 7 + Math.sin(x * .083 + seed * 2) * 4 + Math.sin(x * .19) * 2; top.push(h - y); }
    c.beginPath(); c.moveTo(0, h); top.forEach((y, i) => c.lineTo(i * 4, y)); c.lineTo(w, h); c.closePath(); c.save(); c.clip(); const g = c.createLinearGradient(0, h * (1 - high), 0, h); g.addColorStop(0, tone); g.addColorStop(1, mist); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { const k = Math.floor(r() * top.length), y0 = top[k] + Math.pow(r(), 2) * 150, L = 14 + r() * 46, lean = (r() - .5) * 20; c.strokeStyle = r() < .65 ? 'rgba(48,40,36,.10)' : 'rgba(255,246,230,.12)'; c.lineWidth = 1 + r() * 3.5; c.beginPath(); c.moveTo(k * 4, y0); c.quadraticCurveTo(k * 4 + lean * .3, y0 + L * .5, k * 4 + lean, y0 + L); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(48,40,36,.22)'; c.lineWidth = 2.5; c.beginPath(); top.forEach((y, i) => c.lineTo(i * 4, y)); c.stroke();
    for (let i = 0; i < pines; i++) { const k = Math.floor(r() * top.length), x = k * 4, y = top[k] + 4, s = 9 + r() * 12; c.fillStyle = 'rgba(62,56,50,.72)'; c.fillRect(x - 1.5, y - s * 1.6, 3, s * 1.7); for (const [q, m] of [[1.7, .55], [1.2, .85], [.7, 1.05]]) { c.beginPath(); c.ellipse(x + (r() - .5) * 5, y - s * q, s * m, s * .26, 0, 0, 7); c.fill(); } }
    c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, h * .52, 0, h); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); c.fillStyle = f; c.fillRect(0, 0, w, h); for (const [x0, x1] of [[0, 190], [w, w - 190]]) { const e = c.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, w, h); }
  });
  const far = new THREE.Group(); scene.add(far); const picture = (map, w, h, x, y, z, order, o) => { const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, ...o }), x, y, z, far); m.renderOrder = order; return m; };
  const moon = paint(256, 256, c => { const g = c.createRadialGradient(128, 128, 40, 128, 128, 128); g.addColorStop(0, 'rgba(255,246,222,.95)'); g.addColorStop(.36, 'rgba(255,243,214,.9)'); g.addColorStop(.4, 'rgba(255,240,205,.34)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  picture(moon, 13, 13, -14, 8, -40, -9); picture(ridge(11, '#a89d92', '#c6bbae', .95, 0), 74, 22, 0, 2.6, -37, -8); const mid = picture(ridge(29, '#8d8278', '#bdb1a4', .82, 26), 66, 19, 2, .4, -31, -7), close = picture(ridge(47, '#6f655c', '#b3a698', .62, 60), 58, 17, -1, -1.4, -25, -6);

  /* 청사초롱 */
  const lanterns = [];
  const silk = paint(256, 256, (c, w) => { c.fillStyle = '#94523f'; c.fillRect(0, 0, w, 150); c.fillStyle = '#5f6f7c'; c.fillRect(0, 150, w, 106); c.fillStyle = 'rgba(255,244,214,.5)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 3, 256); c.fillStyle = '#c7a975'; c.fillRect(0, 144, w, 10); });
  const silkMat = new THREE.MeshLambertMaterial({ map: silk, emissive: '#ffffff', emissiveMap: silk, emissiveIntensity: .6 }), gold = new THREE.MeshPhongMaterial({ color: '#c0a172', specular: '#ffe9b8', shininess: 40 }), wood = lam('#3f302a');
  const lg = new THREE.LatheGeometry([[.36, -.49], [.42, -.36], [.45, -.12], [.45, .12], [.42, .36], [.36, .49]].map(p => new THREE.Vector2(...p)), 40), cap = new THREE.LatheGeometry([[0, -.06], [.44, -.06], [.48, 0], [.44, .06], [0, .06]].map(p => new THREE.Vector2(...p)), 36), cord = new THREE.CylinderGeometry(.018, .018, 9), tas = new THREE.LatheGeometry([[0, -.3], [.1, -.3], [.085, .02], [.04, .1], [.075, .17], [.03, .25], [0, .26]].map(p => new THREE.Vector2(...p)), 14);
  const halo = paint(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,140,.75)'); g.addColorStop(.4, 'rgba(255,196,120,.26)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), haloMat = new THREE.MeshBasicMaterial({ map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .75 }), haloG = new THREE.PlaneGeometry(2.9, 2.9);
  for (const [x, y, z, s] of [[-5, 2.9, -1.5, 1.1], [-6.8, 4.6, -4, 1.1], [4.7, 3.7, -1.6, 1.1], [6.8, 4.8, -4.2, 1.1], [-3.3, 5.5, -5.4, 1], [3.4, 5.7, -5.6, 1]]) {
    const g = new THREE.Group(); g.position.set(x, y + 9 * s, z); g.scale.setScalar(s); scene.add(g);
    mesh(lg, silkMat, 0, -9, 0, g); mesh(haloG, haloMat, 0, -9, -.5, g); mesh(cap, wood, 0, -8.48, 0, g); mesh(cap, wood, 0, -9.52, 0, g); mesh(cord, wood, 0, -4, 0, g); mesh(tas, gold, 0, -9.85, 0, g); lanterns.push(g);
  }

  /* 꽃잎 */
  const PN = 42, petals = new THREE.InstancedMesh(new THREE.CircleGeometry(.075, 7), new THREE.MeshBasicMaterial({ color: '#dcc4b4', side: THREE.DoubleSide }), PN), dummy = new THREE.Object3D();
  const seeds = Array.from({ length: PN }, () => [Math.random() * 16 - 8, Math.random() * 9, Math.random() * 9 - 6, Math.random() * 6]); petals.frustumCulled = false; scene.add(petals);

  /* 카드 */
  const shape = new THREE.Shape(), r = .13, x0 = -CW / 2, y0 = -CH / 2;
  shape.moveTo(x0 + r, y0).lineTo(-x0 - r, y0).absarc(-x0 - r, y0 + r, r, -Math.PI / 2, 0).lineTo(-x0, -y0 - r).absarc(-x0 - r, -y0 - r, r, 0, Math.PI / 2).lineTo(x0 + r, -y0).absarc(x0 + r, -y0 - r, r, Math.PI / 2, Math.PI).lineTo(x0, y0 + r).absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  const faceG = new THREE.ShapeGeometry(shape, 8), uv = faceG.attributes.uv, pos = faceG.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / CW + .5, pos.getY(i) / CH + .5);
  const bodyG = new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: false, curveSegments: 8 }); bodyG.translate(0, 0, -.025);
  const layerG = new THREE.PlaneGeometry(CW, CH), edge = lam('#ebe1d1'), backMap = tex(drawBack());
  const flat = o => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
  const blob = paint(128, 128, c => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(70,25,10,.55)'); g.addColorStop(1, 'rgba(70,25,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  // 보는 각도에 따라 색이 흐르는 반짝이 코팅
  const foil = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { power: { value: .3 }, kind: { value: 0 }, rim: { value: 0 }, whole: { value: 0 } }, // rim 0 없음, 1 은색, 2 검은색 테두리. kind 0 보통, 1 홀로그램, 2 무지개, 3 금박
    vertexShader: 'varying vec2 u;varying vec3 v;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);v=transpose(mat3(modelMatrix))*normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec2 u;varying vec3 v;uniform float power;uniform float kind;uniform float rim;uniform float whole;
      vec3 hue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
      void main(){vec2 t=normalize(v).xy;float s=u.x*.9+u.y*.6+t.x*1.7+t.y*1.1;
      float band=pow(.5+.5*sin(s*6.2832),5.);
      vec2 g=fract(u*vec2(20.,28.))-.5;float dia=smoothstep(.36,.1,abs(g.x)+abs(g.y));
      float rnd=fract(sin(dot(floor(u*vec2(20.,28.)),vec2(12.99,78.23)))*43758.5);
      float tw=pow(.5+.5*sin(rnd*40.+t.x*14.+t.y*11.),10.);
      float art=step(.0625,u.x)*step(u.x,.9375)*step(.397,u.y)*step(u.y,.864);
      float text=smoothstep(.03,.075,u.x)*smoothstep(.97,.925,u.x)*max(smoothstep(.07,.13,u.y)*smoothstep(.41,.36,u.y),smoothstep(.85,.89,u.y)*smoothstep(.985,.95,u.y));
      float m=mix(1.,mix(.12,.34,whole),text);float calm=mix(1.,.14+.86*smoothstep(.12,.46,length((u-vec2(.5,.65))*vec2(1.,1.15))),whole);art=max(art,whole);
      vec3 c=hue(s*1.3)*(band*.75+dia*tw*(.5+art));
      if(kind>2.5){float r=pow(.5+.5*sin(s*9.),7.);c=vec3(1.,.78,.36)*(r*.8+dia*tw*1.2);}
      else if(kind>1.5){float w=.5+.5*sin(u.y*9.+u.x*3.+t.x*9.);c=hue(u.y*.9-u.x*.5+t.x*1.4+t.y)*(.3+.45*w*w)+vec3(dia*tw*1.3);}
      else if(kind>.5){vec2 q=abs(fract(vec2(u.x+u.y*1.4,u.x-u.y*1.4)*7.)-.5);float edge=smoothstep(.4,.5,max(q.x,q.y));float ring=pow(.5+.5*sin(length(u-vec2(.5,.63))*34.-t.x*12.-t.y*8.),4.);
        c=hue(s*2.2+ring*.2)*(band*.6+edge*.55+ring*.5)*(.25+art*.85)+vec3(dia*tw*1.2*art);}
      c*=power*m*calm;
      if(rim>.5){ // 테두리: 조각마다 다른 때에 빛나고, 무지개 띠가 카드를 따라 돈다
        vec2 px=(u-.5)*vec2(${W}.,${H}.),q=abs(px)-vec2(${W / 2 - RIM - RIM_ROUND}.,${H / 2 - RIM - RIM_ROUND}.);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-${RIM_ROUND}.;
        vec2 cell=u*vec2(20.,28.),k=floor(cell),w=fract(cell);float side=step(1.,w.x+1.-w.y),rn=fract(sin(dot(k+side*.37,vec2(27.17,61.7)))*4375.5);
        float glint=pow(.5+.5*sin(rn*6.28+t.x*11.+t.y*9.),4.),run=pow(.5+.5*sin(atan(px.y,px.x)*2.+t.x*6.-t.y*5.),3.);
        vec3 h=hue(s*1.8+rn*.35);vec3 edge=rim>1.5?h*(.07+glint*.5+run*.42)+vec3(glint*run*.4):(h-.35)*(.1+glint*.36+run*.3)+vec3(glint*run*.6);
        float on=smoothstep(-1.,1.,d),near=smoothstep(-46.,0.,d)*(1.-on); // 테두리 안쪽 색 테에도 빛이 번진다
        c=mix(c,edge,on)+h*near*(.06+run*.24)*m;}
      gl_FragColor=vec4(max(c,0.),1.);}` });

  // 빛나는 카드의 옆면. 은색이나 검은색 금속에 무지개빛이 흐른다
  const metalSide = dark => new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 p;varying vec3 n;varying vec3 v;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 p;varying vec3 n;varying vec3 v;void main(){float s=p.x*.5+p.y*.6+dot(n,v)*1.6+v.x*1.4;vec3 h=.5+.5*cos(6.2832*(s+vec3(0.,.33,.67)));float g=pow(.5+.5*sin(s*9.),3.);
      gl_FragColor=vec4(${dark ? 'vec3(.05,.05,.07)+h*(.18+g*.7)' : 'mix(vec3(.62,.65,.69),h,.35)+vec3(g*.4)'},1.);}` });
  const sides = { '': edge, silver: metalSide(false), black: metalSide(true) };

  const cards = [];
  // 카드 그림은 처음 보일 때 그린다. 앞면과 뒷면이 있는 카드 한 장을 make로 만든다
  // 카드가 많아도 느려지지 않게, 최근에 본 카드 그림만 남기고 오래된 것은 지운다
  const KEEP = 16, skins = new Map();
  // 처음에는 작고 흐리게 그려 바로 보이고, 조금 뒤 두 번에 걸쳐 또렷하게 바꾼다
  const LOOKS = [.3, .75, FINE], put = (t, k) => { t.dispose(); t.image = k; t.needsUpdate = true; }; let clock = 0, honing = false;
  const skinOf = i => {
    let k = skins.get(i); if (k) skins.delete(i); else atScale(LOOKS[0], () => { const art = drawCreature(CARDS[i]), mine = k = { face: tex(drawFace(CARDS[i], art)), pop: tex(art), level: 0, at: clock }; if (!photoOf(CARDS[i])) loadSmall(CARDS[i]).then(() => { if (skins.get(i) === mine && !mine.level && photoOf(CARDS[i])) atScale(LOOKS[0], () => { const a = drawCreature(CARDS[i]); put(mine.pop, a); put(mine.face, drawFace(CARDS[i], a)); }); }); });
    skins.set(i, k);
    for (const [old, s] of skins) { if (skins.size <= KEEP) break; if (cards[old]?.g.visible) continue; if (cards[old]) { scene.remove(cards[old].g, cards[old].shadow); cards[old].free(); cards[old] = null; } s.face.dispose(); s.pop.dispose(); skins.delete(old); }
    return k;
  };
  async function sharpen(dt) { // 가장 흐린 카드부터, 한 번에 한 겹씩만 그려 화면이 끊기지 않게 한다
    clock += dt; if (honing) return; const [i, k] = [...skins].reverse().filter(([, k]) => k.level < 2 && !k.wait && clock - k.at > [.12, .5][k.level]).sort((a, b) => a[1].level - b[1].level)[0] || []; if (!k) return;
    if (!k.ready) { k.wait = true; loadPhoto(CARDS[i]).then(() => { k.wait = false; k.ready = true; }); return; }
    honing = true; const f = LOOKS[k.level + 1], next = () => new Promise(r => setTimeout(r, 16)); try { const a = atScale(f, () => drawCreature(CARDS[i])); await next(); const b = atScale(f, () => drawFace(CARDS[i], a)); await next(); if (skins.get(i) === k) { put(k.pop, a); put(k.face, b); } k.level++; k.at = clock; } finally { honing = false; }
  }
  const make = i => {
    const tilt = new THREE.Group(), k = skinOf(i), mats = [flat({ map: k.face }), foil(), flat({ map: k.pop, transparent: true, depthWrite: false })]; mats.forEach((m, n) => { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = [0, -2, -1][n]; }); mats[1].uniforms.kind.value = shineOf(CARDS[i])[1]; mats[1].uniforms.whole.value = +wholeFoil(CARDS[i]); mats[1].uniforms.rim.value = ['', 'silver', 'black'].indexOf(rimOf(CARDS[i]));
    const body = mesh(bodyG, sides[rimOf(CARDS[i])], 0, 0, 0, tilt); mesh(faceG, mats[0], 0, 0, .0275, tilt);
    mesh(faceG, backMat, 0, 0, -.0275, tilt).rotation.y = Math.PI;
    const shine = mesh(faceG, mats[1], 0, 0, .031, tilt); shine.renderOrder = 1; if (wholeFoil(CARDS[i])) shine.renderOrder = 3;
    const pop = mesh(layerG, mats[2], 0, 0, .029, tilt); pop.renderOrder = 2;
    return { tilt, body, shine, pop, free() { mats.forEach(m => m.dispose()); } };
  };
  const backMat = flat({ map: backMap });
  const cardAt = i => cards[i] ||= (() => {
    const g = new THREE.Group(), card = make(i); g.add(card.tilt); scene.add(g); card.body.userData.i = i;
    const shadow = mesh(new THREE.PlaneGeometry(2.7, 1.3), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, fog: false })); shadow.rotation.x = -Math.PI / 2;
    return { g, ...card, shadow };
  })();
  const air = new THREE.Group(), airBack = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), spot = new THREE.Vector3(); air.matrixAutoUpdate = false; scene.add(air); let sky = false; // air: 카드팩을 뜯는 자리. sky면 왼쪽 하늘의 공중에서 뜯는다
  const pack = createPack(air, { make }), tapes = createTapes(scene), room = createRoom(scene, { faceG, bodyG, sides, foil, backMat, make }), shop = createShop(scene);

  /* 상태와 조작 */
  // list: 진열한 카드 번호들. ring은 list에서 앞에 나온 자리(실수)이고 끝과 처음이 이어진다
  let list = first, sel = list[0], ring = 0, ringTo = 0, spin = 0, spinTo = 0, px = 0, py = 0, drag = null, t = 0, view = { x: 0, y: 0, top: 0 }, mode = 'ring', gather = 0;
  let bazaar = null, heaven = null, land = null, dive = 0, diveTo = 0, eyeY = 0; // land: 로비 대신 그리는 곳(구름 아래 장터나 구름 위 하늘), dive: 구름 속으로 내려간 만큼(위로 올라가면 음수)
  let turn = 0, base = { pitch: 0, x: 0, y: 0 }, hall = { top: 110, bottom: 30, cols: 6 }, store = { top: 110, bottom: 30, cols: 5 }; // turn: 0 로비, 1 오른쪽의 내 카드, -1 왼쪽의 카드팩
  const intro = { v: calm ? 1 : 0 }, wrap = d => { const n = list.length; return d - Math.round(d / n) * n; };
  function select(i, tell = true) {
    const k = list.indexOf(i); if (k < 0) return; const d = wrap(k - ringTo); sel = i; ringTo += d;
    if (d) { spin -= Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spinTo = 0; } if (tell) onSelect(i);
  }
  const step1 = d => select(list[((list.indexOf(sel) + d) % list.length + list.length) % list.length]);
  const flip = () => { spinTo = Math.round(spinTo / Math.PI) * Math.PI + Math.PI; };
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const deep = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.3), at = new THREE.Vector3();
  const toPack = (kind, e) => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); ray.ray.applyMatrix4(airBack); if (!ray.ray.intersectPlane(deep, at)) return; const grab = pack.pointer(kind, at.x, at.y); canvas.style.cursor = grab ? (e.buttons ? 'grabbing' : 'grab') : ''; };
  const hit = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray.intersectObjects(cards.filter(c => c?.g.visible).map(c => c.body))[0]?.object.userData.i; };
  const onTapes = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return tapes.hit(ray); };
  const onHall = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return room.hit(ray); };
  const onShelf = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return shop.hit(ray); };
  canvas.addEventListener('pointerdown', e => { if (mode === 'shop') { drag = { n: turn === -1 ? onShelf(e) : -1, y: e.clientY, on: false }; shop.grab(); canvas.setPointerCapture(e.pointerId); return; } if (mode === 'room') { drag = { x: e.clientX, y: e.clientY, n: turn === 1 ? onHall(e) : -1, on: false }; if (room.picked < 0) room.grab(); canvas.setPointerCapture(e.pointerId); return; } if (mode === 'slots') { drag = { tape: onTapes(e), x: e.clientX, y: e.clientY, on: false }; canvas.setPointerCapture(e.pointerId); return; } if (mode === 'pack') { canvas.setPointerCapture(e.pointerId); return toPack('down', e); } const i = hit(e); drag = { x: e.clientX, from: spinTo, i, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1;
    if (mode === 'pack') { for (const q of e.getCoalescedEvents?.() || []) toPack('move', q); return toPack('move', e); }
    if (mode === 'shop' && drag) { const dy = e.clientY - drag.y; if (Math.abs(dy) > 7 && shop.more) drag.on = true; if (drag.on) { shop.hover(-1); shop.drag(dy); canvas.style.cursor = 'grabbing'; } return; }
    if (mode === 'shop') { const n = e.pointerType === 'mouse' && turn === -1 ? onShelf(e) : -1; shop.hover(n); canvas.style.cursor = n < 0 ? '' : 'pointer'; return; }
    if (mode === 'room' && drag) { const dy = e.clientY - drag.y; if (Math.abs(dy) > 7) drag.on = true; if (drag.on && room.picked < 0) { room.hover(-1); room.drag(dy); canvas.style.cursor = 'grabbing'; } return; }
    if (mode === 'room') { const n = e.pointerType === 'mouse' && turn === 1 ? onHall(e) : -1; room.hover(n); canvas.style.cursor = n === -1 ? '' : 'pointer'; return; }
    if (mode === 'slots' && drag) { if (drag.tape < 0) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { drag.on = true; tapes.grab(drag.tape); } if (drag.on) { onTapes(e); tapes.move(ray); canvas.style.cursor = 'grabbing'; } return; }
    if (mode === 'slots') { const n = e.pointerType === 'mouse' ? onTapes(e) : -1; tapes.hover(n); canvas.style.cursor = n < 0 ? '' : 'grab'; return; }
    if (drag) { drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x)); if (drag.i === sel && drag.moved > 6) spinTo = drag.from + (e.clientX - drag.x) * .012; }
    else if (e.pointerType === 'mouse') { const i = hit(e); canvas.style.cursor = i == null ? '' : 'pointer'; }
  });
  const up = e => { if (mode === 'shop') { const d = drag; drag = null; shop.letGo(); canvas.style.cursor = ''; if (d && !d.on && d.n >= 0 && e.type === 'pointerup' && d.n === onShelf(e)) onShop(d.n); return; } if (mode === 'room') { const d = drag; drag = null; room.letGo(); canvas.style.cursor = ''; if (!d || turn !== 1 || e.type !== 'pointerup' || d.on) return; if (d.n === onHall(e)) onRoom(d.n); return; } if (mode === 'slots') { const d = drag; drag = null; if (!d) return; canvas.style.cursor = ''; if (d.on) { if (tapes.release() && e.type === 'pointerup') onInsert(d.tape); } else if (e.type === 'pointerup' && d.tape === onTapes(e)) onTape(d.tape); return; } if (mode === 'pack') return toPack(e.type === 'pointerup' ? 'up' : 'cancel', e); if (!drag) return; const d = drag; drag = null; if (e.type === 'pointerup' && d.moved <= 6 && d.i != null) { if (d.i === sel) flip(); else select(d.i); } else spinTo = Math.round(spinTo / Math.PI) * Math.PI; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(ratio); gl.setSize(w, h, false);
    const free = { w: w - view.x, h: h - view.y - view.top }, a = free.w / free.h; // 메뉴에 가리지 않는 영역에 무대를 맞춘다
    cam.aspect = w / h;
    tapes.layout(a > 1.15); const box = tapes.size(), need = mode === 'slots' ? Math.max(box.h, box.w / a) * h / free.h : Math.max((mode === 'pack' ? 4.3 : 5.1) * h / free.h, (a < .9 ? 3.2 : 5.6) / a * h / free.h);
    const eye = mode === 'slots' ? tapes.y : 1.5; cam.position.set(0, eye + 1.4, 2 + need / (2 * Math.tan(cam.fov * Math.PI / 360))); eyeY = cam.position.y; base = { pitch: -Math.atan2(1.4, cam.position.z), x: view.x / 2, y: (view.y - view.top) / 2 };
    room.layout(cam.position, { w, h, top: hall.top, bottom: hall.bottom }, hall.cols); shop.layout(cam.position, { w, h, top: store.top, bottom: store.bottom, rows: store.rows || 9 }, store.cols); look();
    const seen = 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - 1.1) * cam.aspect * free.w / w; pack.setBox({ w: seen, y: 1.7 });
    // 로비에서 보이던 모습 그대로 왼쪽 하늘에 옮긴다
    const u = 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - 1.1) / h, p = cam.position; M2.makeRotationX(base.pitch).setPosition(p).invert(); M1.makeTranslation(-base.x * u, base.y * u, 0).multiply(M2); spot.copy(pack.spot).applyMatrix4(M1); Object.assign(shop.aim, { x: spot.x, y: spot.y, z: spot.z, rx: -Math.atan2(p.y - pack.spot.y, p.z - pack.spot.z) * .8 - base.pitch });
    if (sky) air.matrix.makeRotationY(Math.PI / 2).setPosition(p).multiply(M1); else air.matrix.identity(); air.matrixWorldNeedsUpdate = true; airBack.copy(air.matrix).invert();
  }
  function look() { // 고개를 돌린 만큼 카메라를 맞춘다
    cam.position.y = eyeY - dive * Math.abs(dive) * 7;
    const w = canvas.clientWidth, h = canvas.clientHeight, a = Math.abs(turn), k = a * a * (3 - 2 * a); cam.rotation.set(base.pitch * (1 - k) - dive * .28, -Math.sign(turn) * k * Math.PI / 2, 0, 'YXZ'); cam.setViewOffset(w, h, base.x * (1 - k), base.y * (1 - k), w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const s = turn < 0 ? k * Math.PI / 2 : 0; sun.position.set(-6 * Math.cos(s) + 7 * Math.sin(s), 9, 6 * Math.sin(s) + 7 * Math.cos(s)); // 왼쪽을 볼 때도 앞에서 빛이 온다
  }
  new ResizeObserver(() => { resize(); bazaar?.resize(canvas.clientWidth, canvas.clientHeight); heaven?.resize(canvas.clientWidth, canvas.clientHeight); }).observe(canvas);

  function update(dt) {
    if (dive !== diveTo) { const go = dt / .85; dive = Math.abs(diveTo - dive) <= go ? diveTo : dive + Math.sign(diveTo - dive) * go; look(); }
    if (land) { land.update(dt); sharpen(dt); return; }
    t += dt; intro.v = Math.min(1, intro.v + dt / 1.5);
    ring = ease(ring, ringTo, 6, dt); spin = ease(spin, spinTo, drag ? 22 : 7, dt);
    const T = calm ? 0 : t, side = mode === 'room' ? 1 : mode === 'shop' || mode === 'pack' && sky ? -1 : 0;
    if (turn !== side) { const go = dt / (side ? 1.5 : 1.2); turn = calm || Math.abs(side - turn) <= go ? side : turn + Math.sign(side - turn) * go; look(); if (!turn) { room.clear(); room.root.visible = shop.root.visible = false; } }
    clouds.mesh.visible = petals.visible = far.visible = Math.abs(turn) !== 1; mid.position.x = 2 - px * .5; close.position.x = -1 - px * 1.1; pack.update(dt, cam); shop.gone = pack.shown; room.update(dt, calm, px, py); shop.update(dt, calm, px, py); sharpen(dt);
    if (Math.abs(turn) === 1) return; // 옆을 다 보고 있으면 뒤에 있는 무대는 쉰다
    gather = ease(gather, mode === 'pack' || mode === 'slots' ? 1 : 0, 5, dt); tapes.update(dt, cam, calm, px, py);
    const near = (i, k) => Math.min(1, Math.max(0, (2.7 - Math.abs(wrap(k - ring))) * 2.5)) * (1 - gather), shows = list.map(near);
    for (const c of cards) if (c) c.g.visible = c.shadow.visible = shows[list.indexOf(c.body.userData.i)] >= .01;
    list.forEach((i, k) => {
      const rel = wrap(k - ring), show = shows[k]; if (!(show >= .01)) return;
      const c = cardAt(i), slot = ((Math.round(rel) % 5) + 5) % 5, a = rel * STEP; c.g.visible = c.shadow.visible = true;
      const f = Math.pow(Math.max(0, 1 - Math.abs(rel)), 1.5), q = Math.min(1, Math.max(0, intro.v * 2.1 - slot * .22)), drop = Math.pow(1 - q, 3);
      const bob = Math.sin(T * 1.5 + i * 1.7) * .05, me = i === sel;
      c.g.position.set(Math.sin(a) * 3.15, 1.62 + f * .28 + bob + drop * 9 + gather * 5, Math.cos(a) * 2.5 - .9 + f * .35);
      c.g.rotation.y = a * .2; c.g.scale.setScalar((.84 + f * .42) * (.3 + .7 * show));
      c.tilt.rotation.y = (me ? spin : 0) + f * (px * .32 + Math.sin(T * .8) * .1) + drop * 5;
      c.tilt.rotation.x = f * (py * .2 + Math.sin(T * .6 + 1) * .03);
      c.shine.material.uniforms.power.value = (.1 + f * .2) * shineOf(CARDS[i])[0];
      c.shadow.position.set(c.g.position.x, .02 + slot * .001, c.g.position.z + .1); c.shadow.scale.setScalar(.8 + f * .3); c.shadow.material.opacity = q * .9 * show;
    });
    lanterns.forEach((l, i) => { l.rotation.z = Math.sin(T * .9 + i * 1.3) * .035; });
    clouds.update(T);
    seeds.forEach(([x, y, z, s], i) => { const yy = ((y - T * .42) % 9 + 9) % 9 - 1.5; dummy.position.set(x + Math.sin(T * .7 + s) * .7, yy, z); dummy.rotation.set(T + s, T * .7 + s, s); dummy.scale.setScalar(1 + (i % 3) * .3); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix); }); petals.instanceMatrix.needsUpdate = true;
  }
  // override: 시작 연출처럼 로비 대신, 또는 로비 위에 그리는 장면
  const api = { override: null };
  const step = dt => { api.override?.advance(dt); if (!api.override || api.override.showLobby) update(dt); };
  const show = () => { if (api.override && !api.override.showLobby) api.override.paint(gl, canvas); else if (land) gl.render(land.scene, land.cam); else gl.render(scene, cam); api.override?.after(canvas); };
  // 계속 느린 컴퓨터에서만 해상도를 조금씩 낮추고, 반 배 아래로는 낮추지 않는다(사용자 요청 12-31 "렉 줄여"). 카드를 그리느라 잠깐 멈춘 것은 세지 않고, 다시 빨라지면 되돌린다
  let last = 0, times = [], calmFor = 0, tooMuch = 9, running = true, id = 0;
  function frame(now) {
    if (!running) return; id = requestAnimationFrame(frame);
    const ms = now - last; if (ms < 12) return; last = now; // 1초에 60번 남짓이면 충분하다
    if (ms > 400 && !api.override || mode === 'battle' && !api.override) return; // 대전 중에는 뒤에 가린 무대를 쉬게 한다
    step(Math.min(ms / 1000, .05)); show();
    if (quality) return; times.push(ms); if (times.length < 24) return; const mid = times.sort((a, b) => a - b)[times.length >> 1]; times = [];
    if (mid > 26 && ratio > .5) { tooMuch = ratio; calmFor = 0; ratio = Math.max(.5, ratio * Math.max(.6, Math.min(.88, Math.sqrt(18 / mid)))); keep(ratio.toFixed(2)); resize(); }
    else if (mid < 20 && ratio < best() && ++calmFor >= 12) { calmFor = 0; if (ratio + .25 < tooMuch) { ratio = Math.min(best(), ratio + .25); keep(ratio.toFixed(2)); resize(); } else tooMuch += .1; } // 느렸던 해상도는 한참 뒤에만 다시 해 본다
  }
  id = requestAnimationFrame(frame);
  return Object.assign(api, {
    calm, dive(to) { diveTo = +to; }, land(place) { land = place || null; }, heaven(o) { if (!heaven) { heaven = createSky(o); heaven.resize(canvas.clientWidth, canvas.clientHeight); } return heaven; }, bazaar(onSee) { if (!bazaar) { bazaar = createBazaar({ make, onSee }); bazaar.resize(canvas.clientWidth, canvas.clientHeight); } return bazaar; },
    tapes, room, shop, select, flip, next: () => step1(1), prev: () => step1(-1), pack,
    // 진열한 카드가 바뀌었을 때: 앞에 나온 카드가 남아 있으면 그대로 두고, 빠졌으면 첫 카드를 앞에 세운다
    setCards(l) { list = l; if (!list.includes(sel)) { sel = list[0]; spin = spinTo = 0; onSelect(sel); } ring = ringTo = list.indexOf(sel); }, setMode(m, kind) { if (m === 'slots' || mode === 'slots') gather = m === 'slots' ? 1 : 0; tapes.show(m === 'slots'); if (m === 'room') room.root.visible = true; else if (mode === 'room') room.drop(); if (m === 'shop') shop.root.visible = true; const held = m === 'pack' && mode === 'shop'; sky = m === 'pack' && (held || sky); mode = m; drag = null; canvas.style.cursor = ''; if (m === 'pack') pack.show(kind, held && !calm ? .8 : 0); else pack.hide(); resize(); },
    setHall(h) { hall = h; resize(); }, setShop(s) { store = s; resize(); }, setInset(x, y, top = 0) { view = { x, y, top }; resize(); },
    draw(seconds) { running = false; cancelAnimationFrame(id); for (let s = 0; s < seconds; s += .04) step(.04); show(); }, // 확인용: 멈춘 채 한 장면만 그리기
    info: () => gl.info.render, sharp: () => ratio, dots() { return `${canvas.width} × ${canvas.height}`; }, setQuality(q) { quality = q; ratio = best(); times = []; calmFor = 0; tooMuch = 9; resize(); }
  });
}
