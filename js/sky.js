// 구름 위 높은 하늘: 엽전 벌기 놀이가 공중에 뜬 3D 네모로 떠 있고, 네모를 누르면 그 놀이가 시작된다(사용자 결정). 놀이를 여는 일은 plays.js와 main.js가 한다
import * as THREE from '../vendor/three.module.js';
import { createClouds } from './clouds.js';

const LOW = 26, FAR = 9, INK = '#2c1712', clamp = v => Math.min(1, Math.max(0, v)), soft = v => { const k = clamp(v); return k * k * (3 - 2 * k); }, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const canvas = (w, h, fn) => { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); return k; };
const tex = k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// faces: [{ pic(480 × 300 그림), a, b(바탕색), top(윗면 그림) }]
export function createSky({ faces, onSee }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .1, 200), v = new THREE.Vector3(), unit = Math.tan(17 * Math.PI / 180) * 2;
  scene.fog = new THREE.Fog('#dccbb2', 26, 80); scene.add(new THREE.HemisphereLight('#fff6e8', '#b39c84', 2.3)); const sun = new THREE.DirectionalLight('#fff0d2', 2.1); sun.position.set(5, 9, 8); scene.add(sun);
  const plane = (map, w, h, x, y, z, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, fog: false, ...o })); m.position.set(x, y, z); return m; };
  const back = plane(tex(canvas(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7f7a80'); g.addColorStop(.4, '#a89d97'); g.addColorStop(.7, '#d6c2a6'); g.addColorStop(1, '#efdcba'); c.fillStyle = g; c.fillRect(0, 0, w, h); })), 260, 120, 0, 0, -95); cam.add(back); scene.add(cam);
  const glow = plane(tex(canvas(256, 256, c => { const g = c.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(255,246,222,1)'); g.addColorStop(.24, 'rgba(255,243,212,1)'); g.addColorStop(.27, 'rgba(255,238,200,.42)'); g.addColorStop(1, 'rgba(255,232,190,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); })), 34, 34, 21, 13, -80, { transparent: true, depthWrite: false }); scene.add(glow);
  const sea = createClouds(scene, Array.from({ length: 30 }, (_, i) => [-42 + (i % 10) * 9.2 + (i % 3) * 2, -8.2 - (i % 4) * .5 - Math.floor(i / 10) * .3, -16 - Math.floor(i / 10) * 13 - (i % 2) * 4, 2.9 + (i * 7 % 5) * .35])), wisps = createClouds(scene, [[-13, 2.4, -30, 1], [12, -.6, -34, 1.1], [3, 6.4, -46, 1.3], [-22, 7, -52, 1.6], [24, 3.4, -50, 1.4]]), pass = createClouds(scene, [[-6, -15, -4, 2.2], [6, -19, -5, 2.4], [0, -23, -9, 2.8], [-9, -10, -12, 2.2], [9, -12, -13, 2.4]]);

  /* 놀이 네모 */
  const face = (a, b, draw) => new THREE.MeshLambertMaterial({ map: tex(canvas(512, 512, c => { c.fillStyle = INK; c.fillRect(0, 0, 512, 512); c.fillStyle = '#f3e7cf'; c.beginPath(); c.roundRect(9, 9, 494, 494, 20); c.fill(); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, a); g.addColorStop(1, b); c.beginPath(); c.roundRect(38, 38, 436, 436, 26); c.fillStyle = g; c.fill(); c.save(); c.clip(); draw(c); c.restore(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); })), emissive: '#fff1da', emissiveIntensity: .06 });
  const cube = new THREE.BoxGeometry(1, 1, 1), boxes = faces.map(({ pic, top, a, b }, n) => { const g = new THREE.Group(), front = face(a, b, c => c.drawImage(pic, 60, 0, 360, 300, 38, 74, 436, 363)), lid = face(a, b, c => c.drawImage(top, 126, 126, 260, 260)), m = new THREE.Mesh(cube, [front, front, lid, lid, front, front]); g.add(m); cam.add(g); return { g, m, seed: n * 2.1, hot: 0, over: false }; });
  // 멀리 떠다니는 작은 네모
  const plain = [['#b98a4e', '#8a5f34'], ['#7f8a94', '#566069'], ['#a8604a', '#7a3f30']].map(([a, b]) => face(a, b, () => {})), bits = Array.from({ length: 9 }, (_, n) => { const m = new THREE.Mesh(cube, plain[n % 3]), s = .45 + (n % 4) * .22; m.scale.setScalar(s); m.position.set(-22 + n * 5.6, -3.4 + (n * 5 % 7) * 1.35, -32 - (n % 3) * 6); scene.add(m); return { m, y: m.position.y, seed: n * 1.3 }; });

  let size = { w: 1, h: 1, top: 0 }, lay = [], side = 100, t = 0, height = -LOW, sink = null, born = null, pick = null;
  const spot = (o, x, y, d) => { v.set(x / size.w * 2 - 1, 1 - y / size.h * 2, .5).applyMatrix4(cam.projectionMatrixInverse); o.position.set(v.x / -v.z * d, v.y / -v.z * d, -d); return d * unit / size.h; };
  function plan() { // 넓은 화면은 옆으로 한 줄, 좁은 화면은 두 개씩 두 줄로
    const { w, h, top } = size, free = h - top, n = boxes.length; if (w / h > 1.05) { side = Math.min(w * .15, free * .42); const gap = Math.min(w * .235, side * 1.75); lay = boxes.map((_, i) => ({ x: w / 2 + (i - (n - 1) / 2) * gap, y: top + free * (i % 2 ? .37 : .41) })); } else { const rows = Math.ceil(n / 2); side = Math.min(w * .32, free / rows - 130); lay = boxes.map((_, i) => ({ x: w / 2 + (i % 2 ? .245 : -.245) * w, y: top + free * (Math.floor(i / 2) + .5) / rows - 46 + (i % 2 ? 14 : 0) })); }
  }
  function place() { const k = -height / LOW; cam.position.set(0, height, 0); cam.rotation.set(.42 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * (1 - k * .4), 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  const drop = () => { const p = pick; pick = null; p?.done(); };
  return {
    scene, cam, get busy() { return !!pick; },
    resize(w, h, top = size.top) { size = { w, h, top }; cam.aspect = w / h; plan(); place(); },
    // 올라오기와 내려가기. 다 되면 끝난다
    fall(on, ms = 1900) { return new Promise(done => { const from = on ? -LOW : height; height = from; if (on) born = null; sink = { from, to: on ? 0 : -LOW, t: 0, ms: ms / 1000, done }; place(); setTimeout(() => { if (sink?.done === done) { height = sink.to; sink = null; place(); } done(); }, ms + 900); }); },
    over(n, on) { boxes[n].over = on; }, back() { pick = null; born = t - 9; height = 0; sink = null; place(); },
    // 고른 네모가 한 바퀴 돌며 눈앞으로 다가온다
    choose(n) { drop(); return new Promise(done => { pick = { n, t: 0, done }; setTimeout(() => { if (pick?.done === done) drop(); }, 2500); }); },
    update(dt) {
      t += dt; if (sink) { sink.t += dt; const k = clamp(sink.t / sink.ms), e = sink.to ? k * k * k : 1 - Math.pow(1 - k, 3); height = sink.from + (sink.to - sink.from) * e; if (k >= 1) { const d = sink.done; sink = null; d(); } } place(); sea.update(t); wisps.update(t); if (height < -1) pass.update(t); pass.mesh.visible = height < -1;
      for (const b of bits) { b.m.position.y = b.y + Math.sin(t * .6 + b.seed) * .35; b.m.rotation.set(t * .16 + b.seed, t * .22 + b.seed, 0); }
      const here = height > -1.2; if (here) born ??= t; if (pick) pick.t += dt;
      const list = boxes.map((b, n) => { const p = lay[n], q = born == null ? 0 : clamp((t - born - n * .12) * 1.6), grow = 1 - Math.pow(1 - q, 3), me = pick?.n === n, k = me ? soft(pick.t / .75) : 0, off = pick && !me ? soft(pick.t / .4) : 0, bob = Math.sin(t * 1.3 + b.seed) * side * .045; b.hot = ease(b.hot, b.over ? 1 : 0, 9, dt);
        const x = p.x + (size.w / 2 - p.x) * k, y = p.y + bob + (1 - grow) * size.h * .5 + (size.h / 2 - p.y) * k + off * size.h * .9, u = spot(b.g, x, y, FAR), s = side * (1 + b.hot * .1 + k * 1.6) * u * .86; b.g.visible = here; b.g.scale.setScalar(Math.max(.01, s)); const turn = Math.sin(t * .7 + b.seed) * .3 * (1 - b.hot * .7) * (1 - k); b.m.rotation.set((.34 + Math.sin(t * .9 + b.seed) * .05) * (1 - k), turn + (1 - grow) * 4 + k * Math.PI * 2, 0); return { x: p.x - side / 2, y: p.y - side / 2, s: side }; });
      if (pick && pick.t > .85) drop(); onSee?.(list, here && !pick);
    }
  };
}
