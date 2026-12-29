// 내 카드가 있는 곳: 로비 오른쪽 하늘. 구름 위에 뜬 커다란 나무 판에 카드가 모두 걸려 있고, 휠이나 끌기로 판 전체가 위아래로 움직인다. 고른 카드는 앞으로 튀어나온다
// 카메라 자리를 중심으로 놓는다(root의 +z가 카메라 쪽, x가 오른쪽). 화면의 어느 자리에 보일지는 화면 점 단위로 정한다
import * as THREE from '../vendor/three.module.js';
import { CARDS, shineOf, wholeFoil, rimOf } from './cards.js';
import { createClouds } from './clouds.js';

const CW = 2, CH = 2.8, GX = 2.34, GY = 3.2, EDGE = .55, TAN = 2 * Math.tan(17 * Math.PI / 180); // TAN: 거리 1에서 보이는 세로 길이(시야각 34도)
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createRoom(scene, { faceG, bodyG, sides, foil, backMat, make }) {
  const root = new THREE.Group(); root.visible = false; root.rotation.y = -Math.PI / 2; scene.add(root);
  const add = (g, m, parent = root) => { const o = new THREE.Mesh(g, m); parent.add(o); return o; }, lam = o => new THREE.MeshLambertMaterial(o);
  // 구름: 판 뒤와 아래, 화면 아래 양쪽 앞
  const sky = createClouds(root, [[-13, -5.4, -24, 2.6], [-5, -6.2, -23, 3], [4, -6, -24, 3.2], [13, -5.2, -23, 2.7], [-17, 1.5, -27, 1.8], [17, 3.4, -28, 2], [-9, 5.8, -29, 1.4], [10, 6.6, -30, 1.3], [0, -7.4, -19, 3.2], [-8, -5, -11.5, 1.5], [8, -5.1, -11.5, 1.6], [-3.6, -5.1, -11, 1.25], [3.4, -5.2, -11, 1.3], [0, -5.5, -10.5, 1.2]]);

  /* 나무 판 */
  const board = new THREE.Group(), unit = new THREE.BoxGeometry(1, 1, 1), panelMat = lam({}), plain = lam({ color: '#6b4d3a' }), rim = lam({ color: '#54352a' }), gold = lam({ color: '#c2a067' }); root.add(board);
  const panel = add(unit, [plain, plain, plain, plain, panelMat, plain], board), rails = [-1, 1].map(() => add(unit, rim, board)), ends = [1, -1].map(() => add(unit, rim, board)), knobs = Array.from({ length: 4 }, () => add(unit, gold, board)); let cols = 0;
  function paintRow(c0) { // 카드 한 줄이 걸리는 무늬. 줄 수만큼 되풀이한다
    if (c0 === cols) return; cols = c0; const W = 1024, k = document.createElement('canvas'), px = W / (cols * GX + EDGE), H = Math.round(GY * px), c = k.getContext('2d'); k.width = W; k.height = H; c.fillStyle = '#8a6a50'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const y = (i * 37.7) % H; c.strokeStyle = i % 3 ? 'rgba(40,22,12,.1)' : 'rgba(255,230,195,.09)'; c.lineWidth = 1 + i % 3; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * .3, y + (i % 7 - 3) * 3, W * .6, y - (i % 5 - 2) * 3, W, y); c.stroke(); }
    for (let n = 0; n < cols; n++) { const x = W / 2 + (n - (cols - 1) / 2) * GX * px, a = CW * px + 10, b = CH * px + 10; c.fillStyle = 'rgba(38,22,14,.42)'; c.strokeStyle = 'rgba(255,226,180,.3)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - a / 2, H / 2 - b / 2, a, b, 13); c.fill(); c.stroke(); }
    panelMat.map?.dispose(); const t = panelMat.map = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapT = THREE.RepeatWrapping; panelMat.needsUpdate = true;
  }

  /* 판에 걸린 카드: 보이는 줄만큼만 만들어 두고 돌려쓴다. 뒷면으로 있다가 그림이 준비되면 앞으로 뒤집힌다 */
  const cells = []; const cell = () => {
    const g = new THREE.Group(), k = document.createElement('canvas'), map = new THREE.CanvasTexture(k); k.width = 320; k.height = 448; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const body = add(bodyG, sides[''], g), face = add(faceG, new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false }), g), rear = add(faceG, backMat, g), shine = add(faceG, foil(), g); face.position.z = .0285; rear.position.z = -.0285; rear.rotation.y = Math.PI; shine.position.z = .034; shine.renderOrder = 1; g.visible = false; board.add(g);
    const c = { g, k, map, body, face, rear, shine, n: -1, i: null, level: 0, turn: Math.PI, to: Math.PI, over: 0 }; body.userData.c = c; return c;
  };
  let list = [], draw = null, busy = [false, false], t = 0, hero = null, going = [], hover = -1, view = null, since = 0, spot = null, U = .013, D = 14, topY = 4, room = 6, rows = 1, now = 0, goal = 0, hold = null, slip = 0, tell = null;
  const seat = n => [(n % cols - (cols - 1) / 2) * GX, -EDGE / 2 - GY / 2 - Math.floor(n / cols) * GY], most = () => Math.max(0, rows * GY + EDGE + .5 - room), go = v => { goal = clamp(v, 0, most()); };
  function size() { rows = Math.max(1, Math.ceil(list.length / cols)); const w = cols * GX + EDGE, h = rows * GY + EDGE; panel.scale.set(w, h, .16); panel.position.set(0, -h / 2, -.12); if (panelMat.map) panelMat.map.repeat.set(1, h / GY); if (panelMat.map) panelMat.map.offset.y = -EDGE / 2 / GY; rails.forEach((o, i) => { o.scale.set(.26, h + .3, .4); o.position.set((i * 2 - 1) * (w / 2 + .1), -h / 2, 0); }); ends.forEach((o, i) => { o.scale.set(w + .5, .26, .4); o.position.set(0, i ? -h - .1 : .1, 0); }); knobs.forEach((o, i) => { o.scale.set(.42, .42, .46); o.position.set((i % 2 * 2 - 1) * (w / 2 + .1), i < 2 ? .1 : -h - .1, 0); }); go(goal); }
  function show(c, art) { const card = CARDS[c.i], x = c.k.getContext('2d'), u = c.shine.material.uniforms, shiny = shineOf(card)[0]; x.clearRect(0, 0, 320, 448); x.imageSmoothingQuality = 'high'; x.drawImage(art, 0, 0, 320, 448); c.map.needsUpdate = true; c.body.material = sides[rimOf(card)]; c.shine.visible = shiny > 0; u.kind.value = shineOf(card)[1]; u.whole.value = +wholeFoil(card); u.rim.value = ['', 'silver', 'black'].indexOf(rimOf(card)); u.power.value = shiny * .11; c.to = 0; }
  // 화면에 보이는 줄부터, 위에서 아래로 그리고 왼쪽에서 오른쪽으로 한 장씩 건다. 한 화면(프레임)에 한 장만 그려 끊기지 않게 한다
  const unseen = c => { const y = seat(c.n)[1] + now; return y - GY / 2 > .3 || y + GY / 2 < -room ? 1 : 0; }, inOrder = l => l.map(c => [unseen(c), c]).sort((a, b) => a[0] - b[0] || a[1].n - b[1].n).map(x => x[1]);
  async function load(level) { // 0: 흐린 그림을 재빨리 걸고, 1: 다 걸리면 흐린 카드를 또렷하게 바꾼다
    if (busy[level] || !draw || Math.abs(goal - now) > GY * (level ? .5 : 6) || level && (since < .9 || cells.some(c => c.n >= 0 && !c.level))) return;
    const [c, ...next] = inOrder(cells.filter(c => c.n >= 0 && c.level === level && (level || c.turn > 2.6))); if (!c) return; const i = c.i; next.slice(0, level ? 3 : 10).forEach(c => level ? draw.ready(c.i) : draw.small(c.i)); // 다음 카드의 그림도 미리 부른다
    busy[level] = true; try { await (level ? draw.ready(i) : draw.small(i)); const art = level ? await draw.get(i) : draw.quick(i); if (c.i !== i || c.n < 0 || c.level !== level) return; show(c, art); c.level = art.done ? 2 : level + 1; } finally { busy[level] = false; }
  }
  const aim = () => { if (!view || !spot) return [0, 0, -6]; const u = CH / spot.high; return [(spot.x - view.w / 2) * u, -(spot.y - view.h / 2) * u, -u * view.h / TAN]; }; // 고른 카드가 설 자리
  const dim = add(new THREE.PlaneGeometry(80, 60), new THREE.MeshBasicMaterial({ color: '#120c08', transparent: true, opacity: 0, depthWrite: false, fog: false })); dim.renderOrder = 4; dim.visible = false; let shade = 0;
  const free = h => { root.remove(h.g); h.card.free(); };
  function pick(n, i = list[n]) { // n번 자리의 카드를 앞으로 꺼낸다. 이미 꺼낸 카드가 있으면 같은 자리에서 i번 카드로 바꾼다
    if (hero && n === hero.n) { if (hero.i === i) return; const old = hero.card; hero.card = make(i); hero.g.remove(old.tilt); old.free(); hero.g.add(hero.card.tilt); hero.i = i; hero.flip = Math.PI * 2; hero.flipTo = 0; return; }
    drop(); if (n < 0) return; const g = new THREE.Group(), card = make(i), [x, y] = seat(n); g.add(card.tilt); g.position.set(x, y + board.position.y, board.position.z + .1); root.add(g); hero = { n, i, g, card, flip: Math.PI * 2, flipTo: 0, hop: 1 };
  }
  function drop() { if (hero) going.push(hero); hero = null; }
  return {
    root, get picked() { return hero ? hero.n : -1; }, pick, drop, hover(n) { hover = n; }, flip() { if (hero) hero.flipTo += Math.PI; }, set spot(s) { spot = s; },
    // l: 걸 카드 번호 모두. how.small과 how.quick은 흐린 그림, how.ready와 how.get은 또렷한 그림을 준비하고 준다
    deal(l, how, keep) { list = l; draw = how; if (!root.visible) since = 0; if (!keep) now = goal = 0; if (cols) size(); }, get art() { return [1, 2].map(l => cells.filter(c => c.n >= 0 && c.level >= l).length); },
    clear() { for (const h of [hero, ...going]) if (h) free(h); hero = null; going = []; },
    onScroll(fn) { tell = fn; }, get at() { return most() ? goal / most() : 0; }, set at(v) { go(v * most()); }, get long() { return rows; },
    scroll(px) { go(goal + px * U); }, see(n) { const y = -seat(n)[1]; if (y - GY / 2 < goal || y + GY / 2 > goal + room) go(y - room / 2); }, grab() { hold = goal; slip = 0; }, drag(px) { if (hold != null) { const was = goal; go(hold - px * U); slip = slip * .6 + (goal - was) * .4; } }, letGo() { if (hold != null) go(goal + slip * 12); hold = null; },
    layout(pos, v, c0) { // v: 화면 크기와 위쪽 글자가 끝나는 자리 top
      view = v; paintRow(c0); U = (cols * GX + EDGE + 1.1) / (v.w - (v.w > 820 ? 70 : 34)); D = U * v.h / TAN; root.position.copy(pos); topY = (v.h / 2 - v.top) * U - .3; room = (v.h - v.top - v.bottom) * U; board.position.set(-(v.w > 820 ? 14 : 9) * U, 0, -D); sky.mesh.position.set(0, -(v.h * U / 2 - 5.9), -(D - 14)); dim.position.set(0, 0, -D + 1.1); size();
      const need = cols * (Math.ceil((v.h * U) / GY) + 2); while (cells.length < need) cells.push(cell()); while (cells.length > need) { const c = cells.pop(); board.remove(c.g); c.map.dispose(); c.face.material.dispose(); c.shine.material.dispose(); } for (const c of cells) c.n = -1;
    },
    hit(ray) { const o = ray.intersectObjects([...(hero ? [hero.card.body] : []), ...cells.filter(c => c.g.visible && !c.to).map(c => c.body)])[0]?.object; return !o ? -1 : hero && o === hero.card.body ? 'hero' : o.userData.c.n; },
    update(dt, calm, px, py) {
      if (!root.visible) return; t += dt; since += dt; const T = calm ? 0 : t, quick = calm ? 40 : 1, was = now; now = ease(now, goal, hold != null ? 26 : 11 * quick, dt); if (Math.abs(now - was) > .0005) tell?.(); sky.update(T);
      const bob = Math.sin(T * .8) * .05; board.position.y = topY + now + bob; board.rotation.z = Math.sin(T * .5) * .004 / Math.max(1, rows / 2); const start = Math.max(0, Math.floor((now - (view ? view.top * U : 1)) / GY)) * cols;
      cells.forEach((c, k) => {
        const n = start + (((k - start) % cells.length) + cells.length) % cells.length; if (c.n !== n || c.i !== list[n]) { const same = c.i != null && c.i === list[n] && !c.to; c.n = n < list.length ? n : -1; c.i = list[n] ?? null; if (!same) { c.turn = c.to = Math.PI; c.level = 0; } }
        const out = c.n < 0 || hero?.n === c.n || going.some(h => h.n === c.n); c.g.visible = !out; if (out) return; const [x, y] = seat(c.n), far = Math.abs(y + board.position.y) > view.h * U / 2 + CH; c.g.visible = !far;
        c.turn = ease(c.turn, c.to, 8 * quick, dt); c.over = ease(c.over, c.n === hover && !hero ? 1 : 0, 11, dt); const flat = c.turn < .02; c.rear.visible = !flat; c.face.visible = c.turn < 1.7;
        c.g.position.set(x, y, .06 + c.over * .5 + Math.sin(c.turn) * .9); c.g.scale.setScalar(1 + c.over * .06); c.g.rotation.set(c.over * py * .2, c.turn + c.over * px * .3, 0);
      }); load(0); load(1);
      const [hx, hy, hz] = aim();
      if (hero) { const p = hero.g.position, k = 7 * quick; p.set(ease(p.x, hx, k, dt), ease(p.y, hy, k, dt), ease(p.z, hz + hero.hop * 1.2, k, dt)); hero.hop = ease(hero.hop, 0, 3.4, dt); hero.flip = ease(hero.flip, hero.flipTo, 6 * quick, dt); hero.g.rotation.set(py * .16 + Math.sin(T * .7) * .03, hero.flip + px * .3 + Math.sin(T * .9) * .09, 0); hero.card.shine.material.uniforms.power.value = .3 * shineOf(CARDS[hero.i])[0]; }
      going = going.filter(h => { const [x, y] = seat(h.n), p = h.g.position, X = x + board.position.x, Y = y + board.position.y, Z = board.position.z + .06, k = 9 * quick; p.set(ease(p.x, X, k, dt), ease(p.y, Y, k, dt), ease(p.z, Z, k, dt)); h.g.rotation.set(0, ease(h.g.rotation.y % (Math.PI * 2), 0, 9, dt), 0); if (Math.abs(p.z - Z) > .12) return true; free(h); return false; });
      shade = ease(shade, hero ? .55 : 0, 6, dt); dim.material.opacity = shade; dim.visible = shade > .01;
    }
  };
}
