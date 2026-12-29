// 카드팩을 고르는 곳: 로비 왼쪽 하늘. 구름마다 카드팩이나 덱 상자가 떠 있고, 고르면 앞으로 튀어나온다
import * as THREE from '../vendor/three.module.js';
import { FONT } from './cards.js';
import { boxParts, shapeOf } from './box-shape.js';
import { createClouds } from './clouds.js';

const W = 1.5, H = 2.16, DEEP = .54, GX = 2.5, GY = 3.62, TAN = 2 * Math.tan(17 * Math.PI / 180), MAX = 40;
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = v => Math.min(1, Math.max(0, v));

export function createShop(scene) {
  const root = new THREE.Group(), field = new THREE.Group(); root.visible = false; root.rotation.y = Math.PI / 2; scene.add(root); root.add(field);
  const sky = createClouds(root, [[-13, -6, -26, 2.6], [-4, -7, -25, 3], [5, -6.6, -26, 3.2], [14, -6, -25, 2.7], [-17, 2.5, -29, 1.8], [17, 4, -29, 2], [-8, 7, -31, 1.4], [9, 7.4, -31, 1.4], [-9, -6.3, -12, 1.5], [9, -6.4, -12, 1.6], [0, -6.8, -12, 1.5]]);
  const tex = k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const sheet = side => { // 불룩한 봉투의 한 면
    const g = new THREE.PlaneGeometry(W, H, 14, 16), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = uv.getX(i) * 2 - 1, y = uv.getY(i) * 2 - 1; p.setZ(i, side * (.012 + .15 * Math.pow(Math.max(0, 1 - x * x), .7) * Math.max(0, 1 - Math.pow(Math.abs(y) / .86, 3)))); } g.computeVertexNormals(); return g; };
  const front = sheet(1), rear = sheet(-1), touch = new THREE.BoxGeometry(W + .3, H + 1.2, .8), tag = new THREE.PlaneGeometry(2.36, .92), hidden = new THREE.MeshBasicMaterial({ visible: false });
  const glowMap = (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,205,.95)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return tex(k); })();
  const spots = Array.from({ length: MAX }, (_, n) => {
    const g = new THREE.Group(), pack = new THREE.Group(), label = document.createElement('canvas'), lm = tex(label), glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.6), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, opacity: 0, depthWrite: false, fog: false })); label.width = 590; label.height = 230;
    const plate = new THREE.Mesh(tag, new THREE.MeshBasicMaterial({ map: lm, transparent: true, fog: false })), area = new THREE.Mesh(touch, hidden); plate.position.set(0, -H / 2 - .68, .45); area.position.y = -.4; area.userData.n = n; glow.position.z = -.6; g.add(pack, plate, area, glow); g.visible = false; field.add(g); return { g, pack, label, lm, plate, area, glow, mats: [], over: 0, born: 0 };
  });
  let puffs = null, items = [], cols = 5, hover = -1, t = 0, chosen = -1, at = 0, back = -9, tall = 12, view = null, D = 14, U = .01, shown = 2, room = 0, goal = 0, here = 0, hold = null, slip = 0; // goal, here: 아래로 넘긴 만큼, room: 넘길 수 있는 끝
  function write(s, d) { // 이름표
    const c = s.label.getContext('2d'); c.clearRect(0, 0, 590, 230); c.fillStyle = 'rgba(47,38,33,.86)'; c.beginPath(); c.roundRect(6, 6, 578, 218, 34); c.fill(); c.strokeStyle = '#c2a067'; c.lineWidth = 5; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff6e0'; c.font = `72px ${FONT}`; c.fillText(d.name, 295, 64, 540); c.fillStyle = '#e8d6ba'; c.font = `44px ${FONT}`; c.fillText(d.line, 295, 130, 540); c.fillStyle = '#f3cf6a'; c.font = `40px ${FONT}`; c.fillText(d.count, 295, 184, 540); s.lm.needsUpdate = true;
  }
  const strip = s => { for (const m of s.mats) { m.map?.dispose(); m.dispose(); } s.mats = []; s.pack.clear(); };
  function dress(s, d) { // 그림이 준비된 팩이나 상자를 만든다. art: { front, side, color }
    strip(s); const lit = k => { const map = tex(k); return new THREE.MeshLambertMaterial({ fog: false, map, emissiveMap: map, emissive: '#3d3935' }); }, f = lit(d.art.front), c = new THREE.MeshLambertMaterial({ fog: false, color: d.art.color }); s.mats.push(f, c); if (d.art.side) { const e = lit(d.art.side); s.mats.push(e); const b = boxParts(d.p, W, H, DEEP), skin = [f, e, c]; s.pack.add(new THREE.Mesh(b.body, skin), new THREE.Mesh(b.cap, skin)); } else { c.side = f.side = THREE.DoubleSide; s.pack.add(new THREE.Mesh(front, f), new THREE.Mesh(rear, c)); } s.born = t; s.ready = true;
  }
  const go = y => { goal = Math.min(room, Math.max(0, y)); }, seat = n => { const r = Math.floor(n / cols), many = Math.min(cols, items.length - r * cols); return [(n % cols - (many - 1) / 2) * GX, ((shown - 1) / 2 - r) * GY + .45]; };
  function place() { // 화면에 모두 들어오게 거리를 맞춘다
    if (!view || !items.length) return; const rows = Math.ceil(items.length / cols); shown = rows > view.rows ? view.rows + .34 : rows; room = Math.max(0, rows - shown) * GY; const u = Math.max((cols * GX + .3) / (view.w - 16), (shown * GY + .5) / (view.h - view.top - view.bottom)); U = u; go(goal); // 줄이 많으면 다음 줄이 조금 보이게 한다
    D = u * view.h / TAN; tall = view.h * u; field.position.set(0, (view.bottom - view.top) / 2 * u, -D); sky.mesh.position.set(0, -(view.h * u / 2 - 4.35), -(D - 14)); if (puffs) { field.remove(puffs.mesh); puffs.mesh.dispose(); } puffs = createClouds(field, items.map((_, n) => { const [x, y] = seat(n); return [x, y - H / 2 - .3, -.55, .5]; })); items.forEach((_, n) => { const [x, y] = seat(n); spots[n].g.position.set(x, y, 0); });
  }
  return {
    root, aim: { x: 0, y: 0, z: -7, rx: 0 }, gone: false, // aim: 고른 팩이 멈출 자리(카메라 기준), gone: 뜯는 장면이 이어받았는지
    set(list) { if (chosen >= 0 && root.visible) back = t; else if (list[0]?.p !== items[0]?.p || !root.visible) goal = here = 0; items = list.slice(0, MAX); hover = chosen = -1; spots.forEach((s, n) => { const d = items[n]; s.g.visible = !!d; s.ready = false; strip(s); if (d) { write(s, d); if (d.art) { dress(s, d); if (back === t) s.born = -9; } } }); place(); }, ready(n) { if (items[n]?.art) dress(spots[n], items[n]); },
    layout(pos, v, c0) { view = v; cols = c0; root.position.copy(pos); place(); }, hover(n) { hover = n; }, get more() { return room > 0; }, scroll(px) { if (chosen < 0) go(goal + px * U); }, see(n) { const y = Math.floor(n / cols) * GY; if (y < goal) go(y); else if (y + GY > goal + shown * GY) go(y + GY - shown * GY); }, grab() { hold = goal; slip = 0; }, drag(px) { if (hold == null || chosen >= 0) return; const was = goal; go(hold - px * U); slip = slip * .6 + (goal - was) * .4; }, letGo() { if (hold != null && chosen < 0) go(goal + slip * 12); hold = null; }, choose(n) { chosen = n; at = t; },
    hit: ray => ray.intersectObjects(spots.filter(s => s.g.visible).map(s => s.area))[0]?.object.userData.n ?? -1,
    update(dt, calm, px, py) {
      if (!root.visible) return; t += dt; here = calm ? goal : ease(here, goal, 14, dt); const T = calm ? 0 : t; sky.update(T); puffs?.update(T * 1.4); const rise = n => { const wait = (n % cols) * .035 + Math.floor(n / cols) * .05; if (chosen >= 0) { const q = clamp((t - at - wait) / .75); return calm ? 1 : q * q * q; } const q = clamp((t - back - wait) / .9); return calm ? 0 : Math.pow(1 - q, 3); }, far = tall + H; if (puffs) puffs.mesh.position.y = here + rise(0) * far;
      items.forEach((d, n) => { const s = spots[n], me = n === chosen; s.over = ease(s.over, n === hover && chosen < 0 || me ? 1 : 0, 9, dt); const grow = calm ? 1 : clamp((t - s.born) * 2.4), in1 = 1 - Math.pow(1 - grow, 3), out = me ? clamp((t - at) / .8) : 0, up = me ? 0 : rise(n), o = out * out * (3 - 2 * out); s.pack.visible = !!s.ready && !(me && this.gone); const [x, y0] = seat(n), y = y0 + here, a = this.aim, F = field.position; s.g.position.set(x, y + up * far, 0); const off = room ? (y - .45 - (shown - 1) / 2 * GY) / (GY * .8) : 0, k = me ? 1 : 1 - clamp(off); s.g.scale.setScalar(Math.max(.01, k)); s.g.visible = up < .995 && k > .02; // 제목 밑으로 들어간 줄은 작아지며 사라진다
        s.g.rotation.z = up * (n % 2 ? .5 : -.5);
        s.pack.position.set((a.x - x) * o, (Math.sin(T * 1.3 + n * 1.7) * .07 + s.over * .12) * (1 - o) + (a.y - y - F.y) * o, s.over * .5 * (1 - o) + (a.z - F.z - (d.art?.side ? .387 * shapeOf(d.p).size[2] - .02 : 0)) * o); s.pack.scale.setScalar(Math.max(.01, in1) * (1 + s.over * .08 * (1 - o) + .434 * o)); s.pack.rotation.set(s.over * py * .2 * (1 - o) + a.rx * o, ((d.art?.side ? -.42 : 0) * (1 - s.over) + Math.sin(T * .8 + n) * .1 + s.over * px * .35) * (1 - o) + (1 - in1) * 3 + o * Math.PI * 2, 0); s.glow.material.opacity = s.over * .55 * (1 - o); s.plate.visible = !me || out < .1; });
    }
  };
}
