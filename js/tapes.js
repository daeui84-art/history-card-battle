// 저장 칸 여섯 개. 하나하나가 3D 비디오테이프이고, 고르면 앞으로 나온다. 저장된 내용은 main.js가 알려 준다
import * as THREE from '../vendor/three.module.js';
import { FONT } from './cards.js';

const N = 6, W = 2.34, H = 1.28, D = .3, PX = 400; // PX: 1칸을 그리는 점의 수
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const COLORS = ['#b8574a', '#5b7f9c', '#6f8f5a', '#c69a45', '#83648f', '#4f8a84']; // 칸마다 다른 이름표 줄 색

function label(c, d, n) { // 테이프 앞면: 위는 이름표, 아래는 릴이 보이는 창
  const w = W * PX, h = H * PX, col = COLORS[n]; c.clearRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4b413a'); g.addColorStop(1, '#2d2622'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, w, h, 34); c.fill();
  c.strokeStyle = 'rgba(255,240,220,.12)'; c.lineWidth = 4; c.beginPath(); c.roundRect(12, 12, w - 24, h - 24, 26); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) c.fillRect(24, 330 + i * 17, 26, 7), c.fillRect(w - 50, 330 + i * 17, 26, 7); // 손에 잡히는 홈
  const x = 34, y = 30, lw = w - 68, lh = 262; c.save(); c.beginPath(); c.roundRect(x, y, lw, lh, 14); c.clip();
  c.fillStyle = d.used ? '#f4ead8' : '#d8ccb9'; c.fillRect(x, y, lw, lh); c.fillStyle = d.used ? col : '#a89885'; c.fillRect(x, y, lw, 22); c.fillRect(x, y + 30, lw, 6); c.fillRect(x, y + lh - 14, lw, 14);
  c.strokeStyle = 'rgba(90,64,44,.16)'; c.lineWidth = 2; for (const l of [156, 224]) { c.beginPath(); c.moveTo(x + 226, y + l); c.lineTo(x + lw - 20, y + l); c.stroke(); }
  if (d.pic) c.drawImage(d.pic, d.pic.width * .06, d.pic.height * .13, d.pic.width * .88, d.pic.width * .88, x + 18, y + 52, 184, 184);
  else { c.setLineDash([14, 12]); c.lineWidth = 6; c.strokeStyle = '#8d7d6b'; c.beginPath(); c.roundRect(x + 24, y + 56, 172, 172, 16); c.stroke(); c.setLineDash([]); c.fillStyle = '#8d7d6b'; c.font = `130px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', x + 110, y + 146); }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#2f2621'; const tx = x + 228, tw = lw - 250;
  if (d.used) { c.font = `88px ${FONT}`; c.fillText(d.name, tx, y + 134, tw); c.font = `56px ${FONT}`; c.fillStyle = '#5a463a'; c.fillText(d.count, tx, y + 212, tw); } else { c.font = `84px ${FONT}`; c.fillText('새로 시작', tx, y + 134, tw); c.font = `56px ${FONT}`; c.fillStyle = '#6b5a4b'; c.fillText('빈 테이프', tx, y + 212, tw); }
  c.restore(); c.fillStyle = '#15110f'; c.beginPath(); c.roundRect(96, 316, w - 192, 160, 30); c.fill(); c.fillStyle = '#f4ead8'; c.font = `92px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n + 1), w / 2, 402);
}

export function createTapes(scene) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const s = new THREE.Shape(), r = .085, a = W / 2, b = H / 2; s.moveTo(-a + r, -b).lineTo(a - r, -b).absarc(a - r, -b + r, r, -Math.PI / 2, 0).lineTo(a, b - r).absarc(a - r, b - r, r, 0, Math.PI / 2).lineTo(-a + r, b).absarc(-a + r, b - r, r, Math.PI / 2, Math.PI).lineTo(-a, -b + r).absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const bodyG = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 8 }); bodyG.translate(0, 0, -D / 2);
  const shell = new THREE.MeshPhongMaterial({ color: '#3f3630', shininess: 34, specular: '#5a4f47' }), front = new THREE.PlaneGeometry(W, H), hub = new THREE.MeshLambertMaterial({ color: '#efe6d6' }), dark = new THREE.MeshLambertMaterial({ color: '#3a2a22' }), glass = new THREE.MeshPhongMaterial({ color: '#ffffff', transparent: true, opacity: .1, shininess: 90, depthWrite: false });
  const disc = r => new THREE.CylinderGeometry(r, r, .02, 32).rotateX(Math.PI / 2), tooth = new THREE.BoxGeometry(.03, .06, .03), Z = D / 2 + .03;
  const tapes = Array.from({ length: N }, (_, n) => {
    const g = new THREE.Group(), k = document.createElement('canvas'); k.width = W * PX; k.height = H * PX; const map = new THREE.CanvasTexture(k); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const body = new THREE.Mesh(bodyG, shell), face = new THREE.Mesh(front, new THREE.MeshLambertMaterial({ map, transparent: true })); face.position.z = Z - .003; g.add(body, face); body.userData.n = n;
    const reels = [-1, 1].map((side, i) => { // 테이프가 감긴 릴. 왼쪽이 더 많이 감겨 있다
      const o = new THREE.Group(); o.position.set(side * .56, -.35, Z + .008); const roll = new THREE.Mesh(disc(i ? .125 : .175), dark), h = new THREE.Mesh(disc(.092), hub), hole = new THREE.Mesh(disc(.056), dark); h.position.z = .008; hole.position.z = .014; o.add(roll, h, hole);
      for (let q = 0; q < 6; q++) { const t = new THREE.Mesh(tooth, hub), z = q * Math.PI / 3; t.position.set(Math.cos(z) * .058, Math.sin(z) * .058, .016); t.rotation.z = z + Math.PI / 2; o.add(t); } g.add(o); return o; });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(W - .48, .4), glass); pane.position.set(0, -.35, Z + .05); g.add(pane); root.add(g);
    return { g, k, map, body, reels, over: 0, pick: 0, x: 0, y: 0 };
  });
  /* 비디오 기계: 테이프를 끌어 앞의 구멍에 꽂으면 시작한다 */
  const deck = new THREE.Group(), DW = 3.5, DH = .78, DD = 1.5; root.add(deck);
  const panel = document.createElement('canvas'); panel.width = 1400; panel.height = 312; const pm = new THREE.CanvasTexture(panel); pm.colorSpace = THREE.SRGBColorSpace; pm.anisotropy = 8;
  function dial(text) { // 앞면: 테이프 구멍, 시계, 단추
    const c = panel.getContext('2d'), w = 1400, h = 312, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a5f56'); g.addColorStop(.5, '#4a413a'); g.addColorStop(1, '#332c27'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#c2a067'; c.fillRect(0, h - 20, w, 6);
    c.fillStyle = '#0e0b09'; c.beginPath(); c.roundRect(268, 34, 864, 134, 16); c.fill(); c.strokeStyle = '#8a7a68'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#211b17'; c.fillRect(284, 48, 832, 44);
    c.fillStyle = '#10201c'; c.beginPath(); c.roundRect(500, 192, 400, 86, 12); c.fill(); c.fillStyle = '#8df0c4'; c.font = `62px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 700, 238);
    for (const [x, col] of [[90, '#b8574a'], [180, '#efe6d6'], [1220, '#efe6d6'], [1310, '#efe6d6']]) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, 108, 36, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, 102, 31, 0, 7); c.fill(); } c.fillStyle = '#2f2621'; c.beginPath(); c.moveTo(1210, 84); c.lineTo(1240, 102); c.lineTo(1210, 120); c.fill(); c.fillRect(1297, 90, 26, 26); c.fillStyle = '#efe6d6'; c.font = `40px ${FONT}`; c.fillText('전원', 135, 214); c.fillText('재생', 1265, 214); pm.needsUpdate = true;
  }
  const metal = new THREE.MeshPhongMaterial({ color: '#4d443d', shininess: 40, specular: '#6a5f56' }), frontM = new THREE.MeshLambertMaterial({ map: pm }), chest = new THREE.Mesh(new THREE.BoxGeometry(DW, DH, DD), [metal, metal, metal, metal, frontM, metal]); chest.position.z = -DD / 2; deck.add(chest);
  for (const x of [-1, 1]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .12, 16), dark); foot.position.set(x * 1.4, -DH / 2 - .05, -.3); deck.add(foot); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(864 / 400, 134 / 400), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, depthWrite: false, fog: false })); glow.position.set(0, .137, .006); deck.add(glow); let lit = 0, clock = '';
  const SLOT = .137, plane = new THREE.Plane(), nv = new THREE.Vector3(), pv = new THREE.Vector3(), qv = new THREE.Vector3();

  let cols = 3, picked = -1, hover = -1, t = 0, goneAt = -1, going = -1, big = 1.5, held = -1, near = false; const S = .8, born = { at: 0 }, grab = { x: 0, y: 0 };
  const high = () => cols === 3 ? 4.05 : 5.1, deckY = () => -high() / 2 + DH / 2 + .05; // 테이프는 가운데에 모으고, 기계는 그 아래에 둔다
  return {
    root, tapes, get y() { return cols === 3 ? 2.2 : 2.75; }, size: () => cols === 3 ? { w: 7, h: high() + .3 } : { w: 4.5, h: high() + .3 }, get deck() { return deck; },
    layout(wide) { cols = wide ? 3 : 2; big = wide ? 1.4 : 1.55; },
    set(list) { list.forEach((d, n) => { const o = tapes[n]; label(o.k.getContext('2d'), d, n); o.map.needsUpdate = true; }); },
    show(on) { root.visible = on; picked = hover = goneAt = going = held = -1; near = false; born.at = t; for (const o of tapes) o.pick = o.over = o.hold = 0; },
    pick(n) { picked = n; }, hover(n) { hover = n; }, insert(n = picked) { goneAt = t; going = n; held = -1; },
    // 테이프 잡기: grab으로 잡고, move로 옮기고, 놓을 때 기계 앞이면 참을 준다
    grab(n) { held = n; near = false; }, move(ray) { if (held < 0) return; root.updateMatrixWorld(); nv.set(0, 0, 1).transformDirection(root.matrixWorld); plane.setFromNormalAndCoplanarPoint(nv, root.localToWorld(pv.set(0, 0, .8))); if (!ray.ray.intersectPlane(plane, qv)) return; root.worldToLocal(qv); grab.x = qv.x; grab.y = qv.y; near = Math.abs(grab.x) < 1.7 && grab.y < deckY() + .85 && grab.y > deckY() - 1; }, release() { const ok = near; held = -1; near = false; return ok; },
    hit: ray => ray.intersectObjects((picked < 0 ? tapes : [tapes[picked]]).map(o => o.body))[0]?.object.userData.n ?? -1,
    update(dt, cam, calm, px, py) {
      if (!root.visible) return; t += dt; const Y = cols === 3 ? 2.2 : 2.75; root.position.set(0, Y, 1.3); root.rotation.x = -Math.atan2(cam.position.y - Y, cam.position.z - 1.3); const rows = N / cols, away = picked >= 0 ? 1 : 0, lift = (DH + .3) / 2, dy = deckY();
      deck.position.set(0, dy, .75); const word = goneAt >= 0 ? '재생' : near ? '넣으세요' : '비디오'; if (word !== clock) dial(clock = word); lit = ease(lit, near ? .75 : held >= 0 ? .3 + (calm ? 0 : Math.sin(t * 5) * .15) : 0, 10, dt); glow.material.opacity = lit; glow.visible = lit > .01;
      tapes.forEach((o, n) => {
        const c = n % cols - (cols - 1) / 2, q = (rows - 1) / 2 - Math.floor(n / cols), me = n === picked, mine = n === held; o.pick = ease(o.pick, me ? 1 : 0, 7, dt); o.over = ease(o.over, n === hover && !away ? 1 : 0, 10, dt); o.away = ease(o.away || 0, away && !me ? 1 : 0, 6, dt); o.hold = ease(o.hold || 0, mine ? 1 : 0, 13, dt);
        const p = o.pick, k = o.hold, bob = calm ? 0 : Math.sin(t * 1.3 + n * 1.4) * .03, start = calm ? 1 : Math.min(1, Math.max(0, (t - born.at - n * .07) * 2)), drop = Math.pow(1 - start, 3), out = 1 + o.away * 1.9;
        let x = c * 2.16 * (1 - p) * out, y = q * 1.24 * (1 - p) * out + lift + bob + drop * 4 + p * .05, z = p * .9 + o.over * .25 - o.away * .8, s = S + (big - S) * p + o.over * .04, rx = (o.over + p) * py * .16, ry = (calm ? 0 : Math.sin(t * .8 + n) * .05) + (o.over + p) * px * .3 + (1 - start) * 2.4;
        if (mine) { o.hx = grab.x; o.hy = grab.y; } if (k > .001) { const toDeck = mine && near ? 1 : 0; o.lay = ease(o.lay || 0, toDeck, 9, dt); x += (o.hx - x) * k; y += (o.hy - y) * k; z += (1.5 - z) * k; s += (.86 - s) * k; ry *= 1 - k; rx = rx * (1 - k) - o.lay * 1.05 * k; } else o.lay = 0; // 기계 가까이 가면 눕는다
        if (goneAt >= 0 && n === going) { // 구멍 앞에 맞춘 다음 안으로 밀려 들어간다
          if (!o.from) o.from = { x: o.g.position.x, y: o.g.position.y, z: o.g.position.z, s: o.g.scale.x, r: o.g.rotation.x }; const f = o.from, a = Math.min(1, (t - goneAt) / .32), b = Math.min(1, Math.max(0, (t - goneAt - .32) / .4)), e = a * a * (3 - 2 * a), i = b * b * (3 - 2 * b), flat = -Math.PI / 2 + .02;
          x = f.x * (1 - e); y = f.y + (dy + SLOT - f.y) * e; z = f.z + (.75 + .62 - f.z) * e - i * 1.3; s = f.s + (S - f.s) * e; rx = f.r + (flat - f.r) * e; ry = 0;
        } else o.from = null;
        o.g.position.set(x, y, z); o.g.scale.setScalar(s); o.g.visible = o.away < .97; o.g.rotation.set(rx, ry, 0);
        for (const w of o.reels) w.rotation.z -= dt * (calm ? 0 : .25 + o.over * 2.5 + p * 2 + k * 2);
      });
    }
  };
}
