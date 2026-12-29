// 카드 뽑기의 3D 장면과 소리. 팩 종류와 확률은 packs.js, 값은 purse.js에 있다.
import * as THREE from '../vendor/three.module.js';
import { CARDS, shineOf, wow, samtaegeuk } from './cards.js';
import { PACKS, drawPack, cardsOn } from './packs.js';
import { boxParts } from './box-shape.js';
import { drawBox, drawSide, tops, faceOf } from './decks.js';
import { loadPhoto } from './photos.js';

const clamp = v => Math.min(1, Math.max(0, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const canvas = (w, h, fn) => { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function createPack(scene, kit) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  // 봉투
  const W = 2.15, H = 3.1, pack = new THREE.Group(); root.add(pack);
  const wrap = p => { const t = new THREE.CanvasTexture(drawPack(p)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; let kind = null;
  const rear = canvas(344, 496, (c, w, h) => { c.fillStyle = '#c9c0b6'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); samtaegeuk(c, 90); c.restore(); });
  const CUT = .925, sheet = (v0, v1, side) => { // v0~v1 높이만큼의 볼록한 봉투 면
    const g = new THREE.PlaneGeometry(W, H * (v1 - v0), 16, 20), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const v = v0 + uv.getY(i) * (v1 - v0), u = uv.getX(i), x = u * 2 - 1, y = v * 2 - 1, edge = v > .999 || v < .001 ? (Math.round(u * 16) % 2) * .04 * Math.sign(y) : 0; p.setZ(i, side * (.02 + .2 * Math.pow(Math.max(0, 1 - x * x), .7) * Math.max(0, 1 - Math.pow(Math.abs(y) / .86, 3)))); p.setY(i, (v - .5) * H - edge); uv.setY(i, v); }
    g.computeVertexNormals(); return g;
  };
  const fm = new THREE.MeshPhongMaterial({ shininess: 60, specular: '#5f5247', side: THREE.DoubleSide }), rm = new THREE.MeshLambertMaterial({ map: rear, side: THREE.DoubleSide });
  const top = new THREE.Group(); pack.add(new THREE.Mesh(sheet(0, CUT, 1), fm), new THREE.Mesh(sheet(0, CUT, -1), rm), top); pack.children[0].position.y = pack.children[1].position.y = 0;
  top.add(new THREE.Mesh(sheet(CUT, 1, 1), fm), new THREE.Mesh(sheet(CUT, 1, -1), rm));

  // 60장 덱 상자: 몸통과 뒤로 젖혀지는 뚜껑. 모양은 덱마다 다르다(box-shape.js)
  const deck = new THREE.Group(), lid = new THREE.Group(), DEEP = .78; deck.visible = false; pack.add(deck); let CUTY = (CUT - .5) * H, reach = W; // CUTY: 뜯는 줄의 높이, reach: 그곳의 너비
  const face = new THREE.MeshPhongMaterial({ shininess: 50, specular: '#4a4038' }), side = new THREE.MeshLambertMaterial(), plain = new THREE.MeshLambertMaterial(), inside = new THREE.MeshLambertMaterial({ color: '#cbbda6', side: THREE.BackSide }), skins = [face, side, plain];
  const tab = new THREE.Shape(); tab.moveTo(-.42, 0); tab.lineTo(-.34, .3); tab.lineTo(.34, .3); tab.lineTo(.42, 0); const slot = new THREE.Path(); slot.absellipse(0, .16, .15, .05, 0, 7); tab.holes.push(slot); const hang = new THREE.Mesh(new THREE.ShapeGeometry(tab, 20), new THREE.MeshLambertMaterial({ color: '#efe4cf', side: THREE.DoubleSide }));
  function mould(p) { // 고른 덱의 상자 모양으로 바꾼다
    if (!p.deck) { CUTY = (CUT - .5) * H; reach = W; return; } const b = boxParts(p, W, H, DEEP), group = new THREE.Group(); CUTY = b.seam; reach = b.w; deck.clear(); lid.clear(); deck.position.z = .02 - b.d / 2; lid.position.set(0, b.seam, -b.d / 2); group.position.set(0, -b.seam, b.d / 2); 
    group.add(new THREE.Mesh(b.cap, skins), new THREE.Mesh(b.cap, inside)); hang.position.set(0, b.h / 2, .01 - b.d / 2); group.add(hang); lid.add(group); deck.add(new THREE.Mesh(b.body, skins), new THREE.Mesh(b.body, inside), lid);
  }
  let rough = null; const skinOf = (p, quick) => { rough = quick && p.shop ? p : null; const front = rough ? p.shop.front : null, t = k => { const x = new THREE.CanvasTexture(k); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }; if (p.deck) { face.map?.dispose(); side.map?.dispose(); face.map = t(front || drawBox(p)); side.map = t(rough ? p.shop.side : drawSide(p)); face.needsUpdate = side.needsUpdate = true; plain.color.set(p.tone[2]); } else { fm.map?.dispose(); fm.map = front ? t(front) : wrap(p); fm.needsUpdate = true; rm.color.set(p.tone[1]); } };

  // 빛
  const glowMap = canvas(256, 256, c => { const g = c.createRadialGradient(128, 128, 8, 128, 128, 128); g.addColorStop(0, 'rgba(255,250,236,1)'); g.addColorStop(.35, 'rgba(255,232,186,.6)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const rayMap = canvas(512, 512, c => { c.translate(256, 256); const g = c.createRadialGradient(0, 0, 20, 0, 0, 256); g.addColorStop(0, 'rgba(255,240,205,.95)'); g.addColorStop(1, 'rgba(255,225,170,0)'); c.fillStyle = g; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 256, i * Math.PI / 7, i * Math.PI / 7 + .2); c.fill(); } });
  const light = (map, s, parent) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, opacity: 0 })); parent.add(o); return o; };
  const back = light(rayMap, 9, root), flash = light(glowMap, 5, root); flash.renderOrder = 5; back.renderOrder = -1;

  const BN = 90, bits = new THREE.InstancedMesh(new THREE.CircleGeometry(.055, 5), new THREE.MeshBasicMaterial({ color: '#f3d692', side: THREE.DoubleSide, fog: false }), BN), dummy = new THREE.Object3D(), parts = Array.from({ length: BN }, () => ({ life: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, r: 0 })); bits.frustumCulled = false; root.add(bits); let bitAt = 0;
  const burst = (x, y, z, n, v) => { for (let i = 0; i < n; i++) { const p = parts[bitAt = (bitAt + 1) % BN], a = Math.random() * 6.28, s = v * (.4 + Math.random()); Object.assign(p, { life: 1, x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 1.2, r: Math.random() * 6 }); } };

  // 덱 상자에 든 30장 묶음 두 개와, 합칠 때 번갈아 겹치는 카드들
  const pages = canvas(64, 128, (c, w, h) => { c.fillStyle = '#efe6d6'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { c.fillStyle = x % 8 ? '#cdbfa8' : '#a99a82'; c.fillRect(x, 0, 1.5, h); } }), pagesH = pages.clone(); pagesH.center.set(.5, .5); pagesH.rotation = Math.PI / 2;
  const bandMap = canvas(512, 128, (c, w, h) => { c.fillStyle = '#7a4b37'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1d58a'; c.fillRect(0, 8, w, 6); c.fillRect(0, h - 14, w, 6); c.fillStyle = '#fff6e0'; c.font = '74px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('카드 30장', w / 2, h / 2 + 4); }), bandSide = new THREE.MeshLambertMaterial({ color: '#7a4b37' });
  const THICK = .42, pileG = new THREE.BoxGeometry(1.96, 2.76, THICK), sideX = new THREE.MeshLambertMaterial({ map: pages }), sideY = new THREE.MeshLambertMaterial({ map: pagesH }), blank = new THREE.MeshLambertMaterial({ color: '#8d6a54' });
  const piles = [-1, 1].map(dir => { const g = new THREE.Group(), band = new THREE.Mesh(new THREE.BoxGeometry(2.04, .5, THICK + .1), [bandSide, bandSide, bandSide, bandSide, new THREE.MeshBasicMaterial({ map: bandMap }), bandSide]); g.add(new THREE.Mesh(pileG, [sideX, sideX, sideY, sideY, blank, blank]), band); band.position.set(0, -.55, .02); g.visible = false; root.add(g); return { g, band, dir, card: null }; });
  const edge = new THREE.MeshLambertMaterial({ color: '#efe6d6' }), leaf = new THREE.MeshLambertMaterial({ map: canvas(196, 276, (c, w, h) => { c.fillStyle = '#8d6a54'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe6d6'; c.fillRect(8, 8, w - 16, 26); c.fillRect(8, 172, w - 16, 96); c.fillStyle = '#bfae97'; c.fillRect(8, 40, w - 16, 126); c.fillStyle = '#a99a82'; for (const y of [192, 226]) { c.fillRect(20, y, 110, 8); c.fillRect(152, y - 3, 24, 14); } }) });
  const riffle = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.76, .025), [edge, edge, edge, edge, leaf, leaf]); m.visible = false; root.add(m); return m; }); let J = -1, near = 1;

  let slots = [], T = -1, t = 0, box = { w: 9, y: 1.6 }, state = 'wait', cur = 0, since = 0, events = {}, drag = null, cut = null, still = false;
  const C = { x: 0, y: 1.75, z: 1.1 };
  function place(k) { // 마지막에 뽑은 카드를 모아 보여 주는 자리. 넓으면 한 줄, 좁으면 두 줄(3장 + 2장, 4장 + 3장)
    const n = slots.length, a = Math.ceil(n / 2); if (box.w > 7) { const s = Math.min(.86, box.w * .94 / (2.16 * n)); return [(k - (n - 1) / 2) * 2.16 * s, C.y, C.z, s]; }
    const s = Math.min(.8, box.w * .95 / (2.17 * a)), up = k < a; return [(up ? k - (a - 1) / 2 : k - a - (n - a - 1) / 2) * 2.16 * s, box.y + (up ? 1.48 : -1.48) * s, C.z, s];
  }
  // 뜯는 줄: 점선, 그은 자리의 빛, 손짓을 알려 주는 빛점
  const dash = canvas(512, 32, c => { c.fillStyle = '#fff8e6'; for (let x = 6; x < 512; x += 32) c.fillRect(x, 11, 18, 9); });
  const guide = light(dash, 1, pack), seam = light(glowMap, 1, pack), tip = light(glowMap, .7, pack); const aim = () => { guide.scale.set(reach * 1.02, .17, 1); guide.position.set(0, CUTY, .16); seam.position.set(0, CUTY, .2); tip.position.set(0, CUTY, .24); }; aim(); for (const m of [guide, seam, tip]) m.renderOrder = 4;
  const strips = top.children.map(m => ({ p: m.geometry.attributes.position, home: m.geometry.attributes.position.array.slice() }));
  function peel() { // 그은 만큼 윗부분이 말려 올라간다
    const [a, b, dir] = cut || [0, 0, 1];
    for (const { p, home } of strips) {
      for (let i = 0; i < p.count; i++) { const x = home[i * 3], y = home[i * 3 + 1], u = x / W + .5, k = cut && u >= a && u <= b ? clamp((dir > 0 ? b - u : u - a) / .7) : 0; p.setXYZ(i, x - dir * k * k * .1, y + k * k * .34 + k * .05, home[i * 3 + 2] + k * k * .55); }
      p.needsUpdate = true;
    }
  }
  const clear = () => { for (const s of slots) { root.remove(s.g); s.card?.free(); } slots = []; for (const p of piles) { p.g.visible = false; if (p.card) { p.g.remove(p.card.tilt); p.card.free(); p.card = null; } } J = -1; near = 1; };
  const dress = s => { if (s.card) return; s.card = kit.make(s.i); s.g.add(s.card.tilt); s.g.visible = true; }, undress = s => { if (!s.card) return; s.g.remove(s.card.tilt); s.card.free(); s.card = null; };
  function join() { if (state !== 'two') return; state = 'join'; J = 0; drag = null; events.join?.(); }
  function torn() { if (state !== 'wait' || t < 0) return; cut = [0, 1, cut?.[2] || 1]; state = 'tear'; T = 0; drag = null; burst(0, C.y + CUTY, C.z + .5, 34, 2.4); events.torn?.(); }
  function pass(dir) { // 앞 카드를 옆으로 넘긴다
    const s = slots[cur]; if (state !== 'stack' || !s?.open) return false;
    s.gone = dir; drag = null; cur++; since = 0; if (cur === slots.length) { state = 'sum'; events.sum?.(); } else events.pass?.(cur); return true;
  }
  return {
    root, get state() { return state; }, get current() { return cur; }, on(e) { events = e; }, setBox(b) { box = b; }, pass, join, tear: torn,
    get shown() { return root.visible && t >= 0; }, spot: C,
    // hold: 고른 팩이 날아오는 동안(초) 기다렸다가 그 자리에서 이어받는다
    show(p = kind || PACKS[0], hold = 0) { if (p !== kind) { skinOf(p, true); kind = p; mould(p); aim(); } still = hold > 0; deck.visible = !!p.deck; for (const o of [...piles.map(x => x.g), ...riffle]) o.visible = false; pack.children[0].visible = pack.children[1].visible = !p.deck; clear(); T = -1; t = -hold; cur = 0; since = 0; state = 'wait'; cut = drag = null; root.visible = true; pack.visible = true; peel(); },
    hide() { clear(); root.visible = false; T = -1; state = 'wait'; },
    fill(list) { slots = list.map((i, k) => { const g = new THREE.Group(), rare = wow(CARDS[i]), glow = light(rare > 2 ? rayMap : glowMap, 4.8, g); glow.position.z = -.12; g.position.set(0, C.y - .2, C.z - k * .02); g.scale.setScalar(.72); root.add(g); return { g, card: null, glow, k, i, rare, open: false, hop: 0, gone: 0 }; }); if (kind.deck) tops(kind).forEach((i, k) => { const p = piles[k]; p.card = kit.make(i); if (!shineOf(CARDS[i])[0]) p.card.shine.visible = false; p.card.tilt.position.set(0, 0, THICK / 2 + .03); p.g.add(p.card.tilt); p.g.position.set(0, C.y - .2, C.z - .5); p.g.scale.setScalar(.7); }); else slots.forEach(dress); }, // 덱은 앞의 몇 장만 그려 두고 넘기면서 이어 그린다
    all() { if (state !== 'stack') return; for (const s of slots.slice(cur)) s.open = true; cur = slots.length; state = 'sum'; events.sum?.(); }, // 남은 카드를 한꺼번에 보기
    // x, y: 카드팩이 있는 깊이의 장면 좌표
    pointer(kind, x, y) {
      if (t < 0) return false; if (state === 'wait') {
        const near = Math.abs(y - (C.y + CUTY)) < .5, u = clamp(x / reach + .5), inside = Math.abs(x) < reach / 2 + .35;
        if (kind === 'down') { drag = { x, u, on: near && inside }; return near && inside; }
        if (kind === 'up') { drag = null; return false; }
        if (!drag) return near && inside;
        if (!near) { drag.on = false; return false; } if (!inside && !drag.on) return false;
        if (!drag.on) { drag.on = true; drag.u = u; }
        const lo = Math.min(drag.u, u), hi = Math.max(drag.u, u);
        if (hi - lo > .004) { // 이어서 그은 구간만 합친다
          if (!cut) cut = [lo, hi, u >= drag.u ? 1 : -1]; else if (lo <= cut[1] + .12 && hi >= cut[0] - .12) { cut[0] = Math.min(cut[0], lo); cut[1] = Math.max(cut[1], hi); }
          drag.u = u; peel(); burst((u - .5) * reach, C.y + CUTY, C.z + .45, 2, 1.3); events.cut?.(); if (cut[1] - cut[0] > .86) torn();
        } return true;
      }
      if (state === 'two') { // 한 묶음을 다른 묶음 쪽으로 끌거나 눌러서 합친다
        if (kind === 'down') { drag = { x, side: Math.sign(x) || 1, far: 0 }; return true; } if (!drag) return Math.abs(y - C.y) < 1.6;
        if (kind === 'move') { const d = (drag.x - x) * drag.side; drag.far = Math.max(drag.far, Math.abs(d)); near = 1 - clamp(d / 1.7) * .8; if (near < .45) join(); return true; }
        if (kind === 'up' && drag.far < .08) join(); drag = null; near = 1; return true;
      }
      if (state === 'stack') {
        const s = slots[cur]; if (kind === 'down') { drag = { x, dx: 0, far: 0 }; return true; }
        if (kind === 'move') { if (drag) { drag.dx = x - drag.x; drag.far = Math.max(drag.far, Math.abs(drag.dx)); } return !!s?.open; }
        if (drag) { const d = drag; drag = null; if (Math.abs(d.dx) > .55) pass(Math.sign(d.dx)); else if (kind === 'up' && d.far < .08) pass(-1); }
      } return false;
    },
    update(dt, cam) {
      if (!root.visible) return; t += dt; if (T >= 0) T += dt; since += dt; if (rough && t > .9 && state === 'wait' && !drag) { const p = rough; rough = null; Promise.all((p.deck ? [faceOf(p)] : cardsOn(p)).map(c => loadPhoto(c))).then(() => { if (kind === p && state === 'wait') skinOf(p); }); } // 미리 그려 둔 흐린 포장을 또렷한 것으로 바꾼다
      const tilt = -Math.atan2(cam.position.y - C.y, cam.position.z - C.z) * .8, enter = smooth(t / .6), come = still ? 1 : enter, off = smooth(T / .45), gone = smooth((T - .55) / .5), idle = state === 'wait' && !cut ? 1 : 0;
      pack.position.set(0, C.y + (1 - come) * 3.5 + Math.sin(t * 1.6) * .03 * idle - gone * 4.6, C.z); pack.rotation.set(tilt, Math.sin(t * .9) * (kind.deck ? .38 : .1) * idle + (1 - come) * 3, 0); pack.scale.setScalar(1 - gone * .8); pack.visible = gone < 1 && t >= 0;
      const dir = cut?.[2] || 1; top.position.set(dir * off * 1.7, off * 1.5, off * .6); top.rotation.z = -dir * off * 1.3; top.visible = !kind.deck && off < 1; lid.rotation.x = -((cut ? cut[1] - cut[0] : 0) * .22 + off * 1.9);
      guide.material.opacity = state === 'wait' ? enter * (.8 + .2 * Math.sin(t * 4)) : 0; const sweep = (t * .55) % 1.35;
      tip.material.opacity = idle * enter * clamp(sweep * 8) * clamp((1.1 - sweep) * 6); tip.position.x = (clamp(sweep) - .5) * reach;
      const [a, b] = cut || [0, 0]; seam.position.x = ((a + b) / 2 - .5) * reach; seam.scale.set(Math.max(.01, (b - a) * reach * 1.25), .34, 1); seam.material.opacity = cut ? .95 * (1 - off) : 0;
      back.position.set(0, C.y, C.z - 1.2); back.rotation.z = t * .12; back.material.opacity = T < 0 ? .3 * enter : .3 + .5 * off * (1 - smooth((T - 1) / .8));
      flash.position.set(0, C.y + 1.2 * (1 - gone), C.z + .6); flash.material.opacity = smooth(T / .25) * (1 - smooth((T - .4) / .7)) * .9; flash.scale.setScalar(.6 + off * 1.2);
      if (state === 'tear' && T > 1.25) { state = kind.deck ? 'two' : 'stack'; since = 0; if (state === 'two') events.two?.(); }
      if (J >= 0) J += dt; if (state === 'join' && J > 1.5) { state = 'stack'; since = 0; }
      const show2 = kind.deck && (state === 'tear' && T > .1 || state === 'two' || state === 'join'), ps = Math.min(1, box.w / 5.4), slide = smooth((J - .1) / .5), fold = smooth((J - .45) / .8);
      for (const p of piles) { p.g.visible = !!show2 && fold < 1; if (!p.g.visible) continue; const up = state === 'tear', k = drag ? 30 : 7, q = p.g.position, tx = up ? p.dir * .02 : p.dir * (state === 'join' ? 1.5 - slide * .35 : (.15 + near * 1.12)) * ps; q.set(ease(q.x, tx, k, dt), ease(q.y, up ? (T < .3 ? C.y - .2 : C.y + 1) : C.y, 7, dt), C.z - (up ? .5 : 0)); p.g.scale.setScalar(ease(p.g.scale.x, up ? .7 : ps, 7, dt)); p.g.rotation.set(tilt, p.dir * (up ? 0 : -.3) * (1 - slide), state === 'join' ? p.dir * -.12 * Math.sin(slide * Math.PI) : 0); p.g.scale.z = p.g.scale.x * Math.max(.05, 1 - fold); p.band.scale.setScalar(state === 'join' ? Math.max(.001, 1 - smooth(J / .3)) : 1); }
      riffle.forEach((m, k) => { const w = clamp((J - .45 - k * .038) / .22), dir = k % 2 ? 1 : -1; m.visible = state === 'join' && J > .45 && w > 0; m.position.set(dir * (1 - smooth(w)) * 1.25 * ps, C.y + Math.sin(w * Math.PI) * .35, C.z - .2 + k * .024); m.rotation.set(tilt, dir * (1 - w) * -.5, dir * (1 - w) * -.18); m.scale.setScalar(ps); });
      const big = Math.min(1.18, box.w * .74 / 2), s0 = slots[cur];
      if (state === 'stack' && s0 && !s0.open && since > [0, .12, .2, .3, .45][s0.rare] * (kind.deck && cur > 1 ? .4 : 1)) { s0.open = true; s0.hop = 1; if (s0.rare > 1) burst(0, C.y, C.z + .9, s0.rare > 3 ? 90 : s0.rare > 2 ? 46 : 20, s0.rare > 2 ? 3.4 : 2.2); events.flip?.(s0.i, cur); }
      for (const s of slots) {
        if (kind.deck) { const on = state === 'stack' && s.k >= cur - 1 && s.k < cur + 4; if (on) dress(s); else { undress(s); s.g.visible = s.glow.visible = false; continue; } s.glow.visible = true; }
        const d = s.k - cur, now = state === 'stack' && d === 0; let x = 0, y = C.y, z = C.z, sc = big, rz = 0, k = 9;
        if (state === 'tear') { sc = .72; y = T < .3 ? C.y - .2 : C.y + 1; z = C.z - s.k * .02; k = 7; }
        else if (state === 'sum') { [x, y, z, sc] = place(s.k); y += Math.sin(t * 1.4 + s.k) * .03; k = 6; }
        else if (s.gone) { x = s.gone * (box.w / 2 + 2.4); y = C.y + .3; z = C.z + .9; rz = -s.gone * .5; k = 6; }
        else { x = d * .035; y = C.y + d * .045; z = C.z - d * .07; if (now) { z += .25; if (drag && s.open) { x = drag.dx; rz = -drag.dx * .13; k = 40; } } }
        const p = s.g.position; p.set(ease(p.x, x, k, dt), ease(p.y, y, k, dt), ease(p.z, z, k, dt)); s.g.scale.setScalar(ease(s.g.scale.x, sc, k, dt)); s.g.rotation.z = ease(s.g.rotation.z, rz, k, dt); s.g.rotation.x = tilt;
        s.hop = ease(s.hop, 0, 4, dt); s.card.tilt.position.z = s.hop * .9; s.g.visible = T > .1;
        s.card.tilt.rotation.y = (now || state === 'sum' ? Math.sin(t * .9 + s.k) * .09 : 0) + (now && drag ? drag.dx * .22 : 0);
        s.card.shine.material.uniforms.power.value = shineOf(CARDS[s.i])[0] * .33; const seen = s.open ? 1 : 0, hint = now ? smooth(since / .5) : 0;
        s.glow.material.opacity = ease(s.glow.material.opacity, (now ? Math.max(hint * .7, seen) : state === 'sum' ? seen * .8 : 0) * [0, 0, .6, 1, 1][s.rare], 8, dt); s.glow.rotation.z = s.rare > 2 ? t * .4 : 0;
      }
      parts.forEach((p, i) => { if (p.life > 0) { p.life -= dt * .8; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 3 * dt; } dummy.position.set(p.x, p.life > 0 ? p.y : -99, p.z); dummy.rotation.set(t * 4 + p.r, t * 3 + p.r, 0); dummy.scale.setScalar(Math.max(.01, p.life) * 1.3); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); }); bits.instanceMatrix.needsUpdate = true;
    }
  };
}

// 뜯는 소리, 뒤집는 소리, 희귀 카드 소리. 작게.
let A = null, lastCut = 0;
// 공격하는 소리: 방식마다 다르다(strike.js)
const slide = ({ A, now, out }, type, f0, f1, len, v, t = 0) => { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, now + t); o.frequency.exponentialRampToValueAtTime(f1, now + t + len); o.connect(out(t, len, v)); o.start(now + t); o.stop(now + t + len); };
const FIGHT = { blade: x => { x.hiss(0, .16, .1, 5200); slide(x, 'triangle', 2600, 900, .16, .025); }, thump: x => { x.hiss(0, .14, .07, 700); }, gallop: x => [0, .09, .2, .29].forEach(t => x.hiss(t, .06, .09, 420)), arrow: x => { x.hiss(0, .2, .09, 3400); slide(x, 'triangle', 420, 180, .1, .04); }, rocket: x => { x.hiss(0, .34, .08, 1800); slide(x, 'sine', 300, 900, .3, .025); }, shot: x => { x.hiss(0, .07, .2, 1800); x.thud(240, .1, .14); }, boom: x => { x.thud(120, .3, .24); x.hiss(0, .2, .13, 600); }, whoosh: x => x.hiss(0, .26, .08, 1100), fire: x => { x.hiss(0, .4, .09, 800); x.hiss(.08, .3, .05, 2200); }, chime: x => [1319, 1760, 2093].forEach((f, i) => x.note(i * .05, f, .35, .025)), rumble: x => { slide(x, 'sine', 70, 40, .4, .16); x.hiss(0, .4, .07, 240); }, zap: x => { slide(x, 'sawtooth', 1400, 90, .16, .045); x.hiss(0, .14, .11, 4200); }, splash: x => { x.hiss(0, .36, .1, 900); x.hiss(.08, .3, .07, 2400); }, paper: x => { x.hiss(0, .09, .07, 3800); x.hiss(.1, .1, .06, 3000); }, music: x => [523, 659, 784].forEach((f, i) => x.note(i * .07, f, .3, .04)), coin: x => [1568, 2093, 1865].forEach((f, i) => x.note(i * .06, f, .22, .03)), drum: x => { x.thud(130, .22, .2); x.hiss(0, .08, .05, 900); }, dark: x => { slide(x, 'sine', 180, 60, .45, .1); x.hiss(0, .4, .04, 400); } };
export function sfx(kind) {
  try {
    A ||= new (window.AudioContext || window.webkitAudioContext)(); A.resume(); const now = A.currentTime;
    const out = (t, len, v) => { const g = A.createGain(); g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(v, now + t + .012); g.gain.exponentialRampToValueAtTime(.0001, now + t + len); g.connect(A.destination); return g; };
    const hiss = (t, len, v, f) => { const b = A.createBuffer(1, Math.ceil(A.sampleRate * len), A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = A.createBufferSource(), q = A.createBiquadFilter(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; s.connect(q).connect(out(t, len, v)); s.start(now + t); };
    const note = (t, f, len, v) => { const o = A.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(out(t, len, v)); o.start(now + t); o.stop(now + t + len); };
    const thud = (f, len, v) => { const o = A.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f * .35, now + len); o.connect(out(0, len, v)); o.start(now); o.stop(now + len); };
    if (FIGHT[kind]) FIGHT[kind]({ hiss, note, thud, A, now, out }); else if (kind === 'hit') { thud(190, .16, .16); hiss(0, .1, .13, 2400); } else if (kind === 'dab') { hiss(0, .09, .07, 700); thud(120, .07, .05); } else if (kind === 'nail') { note(.27, 2900, .5, .12); note(.28, 4350, .35, .07); note(.46, 3300, .3, .06); } else if (kind === 'heavy') { thud(150, .34, .26); hiss(0, .22, .16, 1500); hiss(.05, .3, .06, 500); } else if (kind === 'ko') { thud(110, .5, .24); hiss(.02, .4, .1, 700); [392, 311, 233].forEach((f, i) => note(.08 + i * .1, f, .3, .04)); } else if (kind === 'heal') [784, 988, 1175].forEach((f, i) => note(i * .07, f, .4, .035)); else if (kind === 'cut') { if (now - lastCut > .06) { lastCut = now; hiss(0, .08, .06, 3600); } } else if (kind === 'tear') { hiss(0, .4, .12, 3000); hiss(.6, .3, .05, 900); } else if (kind === 'pass') hiss(0, .14, .06, 1300); else if (kind === 1) hiss(0, .09, .09, 1900); else { hiss(0, .09, .09, 1900); (kind === 4 ? [392, 523, 659, 784, 1047, 1319, 1568] : kind === 3 ? [523, 659, 784, 1047, 1319] : [587, 784, 988]).forEach((f, i) => note(.16 + i * .08, f, .55, .05)); }
  } catch {}
}
