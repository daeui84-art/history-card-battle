// 3D 동전. 네모 구멍이 있는 엽전을 던져 돌리고, 판에 떨어져 튕긴 뒤 나온 면을 들어 보여 준다
import * as THREE from '../vendor/three.module.js';
import { FONT } from './art.js';

const HOLE = .27, THICK = .13, S = 512;
const disc = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); const h = new THREE.Path(); h.moveTo(-HOLE, -HOLE); h.lineTo(-HOLE, HOLE); h.lineTo(HOLE, HOLE); h.lineTo(HOLE, -HOLE); h.lineTo(-HOLE, -HOLE); s.holes.push(h); return s; };
const sheet = draw => { const k = document.createElement('canvas'); k.width = k.height = S; const c = k.getContext('2d'); c.translate(S / 2, S / 2); c.scale(S / 2, S / 2); draw(c); return k; };
const SIGN = { // 튀어나온 무늬: 앞면은 상평통보, 뒷면은 해와 달과 별
  front(c) { c.font = `.5px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = (t, x, y) => { c.save(); c.translate(x, y); c.scale(.01, .01); c.font = `46px ${FONT}`; c.fillText(t, 0, 0); c.restore(); }; w('상', 0, -.55); w('평', 0, .59); w('통', .57, .02); w('보', -.57, .02); },
  back(c) {
    c.beginPath(); c.arc(0, -.56, .17, 0, 7); c.fill(); c.beginPath(); c.arc(0, .56, .2, .35, Math.PI - .35); c.quadraticCurveTo(0, .62, .188, .628); c.fill();
    for (const x of [-.57, .57]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .075 : .18; c.lineTo(x + Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
  }
};
const rims = c => { c.lineWidth = .11; c.beginPath(); c.arc(0, 0, .935, 0, 7); c.stroke(); c.lineWidth = .07; c.strokeRect(-HOLE - .035, -HOLE - .035, HOLE * 2 + .07, HOLE * 2 + .07); };
function skin(side) {
  const high = sheet(c => { c.fillStyle = '#555'; c.fillRect(-1, -1, 2, 2); c.filter = 'blur(2px)'; c.fillStyle = c.strokeStyle = '#fff'; rims(c); SIGN[side](c); });
  const color = sheet(c => { c.fillStyle = side === 'front' ? '#a8742c' : '#8d6a45'; c.fillRect(-1, -1, 2, 2); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? '#0000000f' : '#ffffff12'; c.beginPath(); c.arc(Math.sin(i * 7.1) * Math.cos(i), Math.cos(i * 3.7), .03 + i % 5 * .02, 0, 7); c.fill(); } c.fillStyle = c.strokeStyle = side === 'front' ? '#f6d58a' : '#e3c39a'; c.shadowColor = '#3a2208'; c.shadowBlur = 9; rims(c); SIGN[side](c); });
  const tex = k => { const t = new THREE.CanvasTexture(k); t.repeat.set(.5, .5); t.offset.set(.5, .5); t.anisotropy = 8; return t; }, map = tex(color); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, bumpMap: tex(high), bumpScale: 5, metalness: .55, roughness: .36 });
}

export function createCoin(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(32, 1, .1, 60); eye.position.set(0, 4.6, 8.2); eye.lookAt(0, 1.15, 0);
  const env = new THREE.CanvasTexture(sheet(c => { const g = c.createLinearGradient(0, -1, 0, 1); for (const [t, k] of [[0, '#fff8e6'], [.3, '#d9c3a0'], [.48, '#7a5c43'], [.55, '#3b2a20'], [1, '#6b4a33']]) g.addColorStop(t, k); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.fillStyle = '#fff'; c.fillRect(-.6, -.72, .3, .34); c.fillRect(.3, -.6, .16, .4); })); env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromEquirectangular(env).texture; pm.dispose(); scene.environmentIntensity = .85;
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6); sun.position.set(-3, 7, 5); scene.add(sun, new THREE.AmbientLight('#ffe9cc', .5));
  const coin = new THREE.Group(), body = new THREE.ExtrudeGeometry(disc(.97), { depth: THICK, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 72 }); body.translate(0, 0, -THICK / 2); coin.add(new THREE.Mesh(body, new THREE.MeshStandardMaterial({ color: '#c08a3e', metalness: .7, roughness: .34 })));
  const plate = new THREE.ShapeGeometry(disc(.975), 72); for (const side of ['front', 'back']) { const p = new THREE.Mesh(plate, skin(side)); if (side === 'back') p.rotation.x = Math.PI; p.position.z = (side === 'front' ? 1 : -1) * (THICK / 2 + .032); coin.add(p); } scene.add(coin);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: new THREE.CanvasTexture(sheet(c => { const g = c.createRadialGradient(0, 0, .1, 0, 0, 1); g.addColorStop(0, 'rgba(20,10,4,.75)'); g.addColorStop(.5, 'rgba(20,10,4,.4)'); g.addColorStop(1, 'rgba(20,10,4,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); })) })); shade.rotation.x = -Math.PI / 2; scene.add(shade);
  const FLAT = -Math.PI / 2, SHOW = -.5, REST = THICK / 2 + .04, mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t), part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // t는 0~1. 던지기(0~.5), 튕기며 눕기(.5~.74), 들어서 보여 주기(.78~1)
  function pose(ok, t) {
    const up = ok ? 0 : Math.PI, a = part(t, 0, .5), b = part(t, .5, .64), d = part(t, .64, .74), e = soft(part(t, .78, 1));
    let y = REST + (a < 1 ? 11 * a * (1 - a) + .5 * (1 - a) : b < 1 ? 2.4 * b * (1 - b) : .5 * d * (1 - d)), x = FLAT + up - Math.PI * 2 * (a < 1 ? mix(6, 1, a) : b < 1 ? 1 - b : 0), z = 0, turn = 0;
    if (a >= 1 && t < .78) z = Math.sin((t - .5) * 60) * .16 * (1 - part(t, .5, .77)); y = mix(y, 1.5, e); x = mix(x, SHOW + up, e); turn = Math.sin(e * Math.PI) * .5; coin.position.set(mix(mix(-1.1, .1, a), 0, e), y, mix(.4, 0, a)); coin.rotation.set(x, z, turn * .3, 'YXZ'); coin.scale.setScalar(mix(.92, 1.32, e));
    const h = Math.min(1, y / 3); shade.position.set(coin.position.x + h * .3, 0, coin.position.z); shade.scale.setScalar(.72 + h * .5); shade.material.opacity = 1 - h * .8; gl.render(scene, eye);
  }
  let id = 0;
  return {
    pose, size() { const w = canvas.clientWidth || 360; gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.setSize(w, w, false); },
    // hit: 판에 닿을 때마다 부른다
    flip(ok, ms, hit) { cancelAnimationFrame(id); this.size(); return new Promise(done => { const t0 = performance.now(), knocks = [.5, .64, .74]; const step = now => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); while (knocks.length && t >= knocks[0]) { knocks.shift(); hit?.(knocks.length); } pose(ok, t); if (t < 1) id = requestAnimationFrame(step); else done(); }; id = requestAnimationFrame(step); }); }
  };
}
