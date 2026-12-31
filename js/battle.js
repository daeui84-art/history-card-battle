// 컴퓨터와 대전하는 화면. 규칙과 컴퓨터의 생각은 battle-rules.js에 있고, 여기서는 판을 그리고 누른 것을 전해 준다
import { CARDS, PRINTS, ENERGY, TYPES, fullName, labelOf, versionName, stageOf, rootOf, beforeOf, underOf, branchesOf, prizeOf, drawBack } from './cards.js';
import { Game, LINE, CELLS, deepIn, isBasic, isGrown, isTool, isHelp, isGear, costOf, mustWait, movesOf, rangeOf, shifted, traitOf, topOf, left, maxOf, all, row, comboOf, fits, GEAR, UNLUCKY } from './battle-rules.js';
import { REACH, SHORT, cellMap } from './roles.js';
import { SAY } from './traits.js';
import { allOf } from './decks.js';
import { openBig, paintCard, tilting } from './big.js';
import { createSparks } from './spark.js';
import { styleOf, launch, impact, windUp } from './strike.js';
import { createCoin } from './coin.js';
import { sfx } from './pack.js';
import { seeded } from './online.js';

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
// 넓은 배치를 쓸지: 큰 화면이거나, 가로로 눕힌 휴대폰. index.html의 @media와 같은 기준
const roomy = () => innerWidth > 820 || innerWidth > 640 && innerWidth / innerHeight >= 1.6;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// 화면이 가려지거나 그림 장치가 말썽이면 움직임이 끝났다는 소식이 안 올 수 있어, 정해진 시간이 조금 지나면 끝난 것으로 친다
const fin = a => { const t = a.effect?.getComputedTiming?.().endTime; return Promise.race([a.finished.catch(() => {}), sleep((Number.isFinite(t) ? t : 2000) + 500)]); };
class Quit extends Error { stop = true; } // stop: 고장이 아니라 일부러 멈춘 것

export function createBattle(root, thumb, ready, onLeave) {
  const $ = q => root.querySelector(q), pace = { ms: 1 }; let g = null, units = new Map(), chosen = null, ask = null, act = null, stops = new Set(), school = null, quit = false, round = 0, last = null, spread = false, dropped = false, moved = false, drag = null, first = null, known = null, enter = null, box = { w: 0, h: 0, rise: 20 }, busy = false, next = null, seen = 0;
  // V: 화면 아래쪽에 앉은 사람의 번호. 컴퓨터와 할 때는 언제나 0이고, 두 사람이 할 때는 차례마다 바뀐다. 화면 코드의 side는 0이 아래쪽(나), 1이 위쪽(상대)이다
  let V = 0, duo = false, veil = false, net = null, eye = false; const S = side => g.s[side ^ V], both2 = () => [S(0), S(1)]; // veil: 화면을 넘기기 전이거나 구경하는 중이라 손 카드를 가린다. eye: 남의 대전을 구경하는 중
  const paint = (k, i) => { if (k.card === i) return; try { const t = thumb(CARDS[i]); k.width = t.width; k.height = t.height; k.getContext('2d').drawImage(t, 0, 0); k.card = i; } catch (e) { console.error(e); } }; // 그림 한 장을 못 그려도 판은 이어 간다
  const face = i => { const k = make('canvas'); paint(k, i); k.setAttribute('role', 'img'); k.setAttribute('aria-label', labelOf(CARDS[i])); return k; };
  // 멈추면 기다리던 것을 모두 끝낸다
  const until = fn => new Promise((ok, no) => { if (quit) return no(new Quit()); const stop = () => no(new Quit()); stops.add(stop); fn(v => { stops.delete(stop); ok(v); }); });
  const open = d => { if (!d.open) d.showModal(); }, close = d => { d.need = false; if (d.open) d.close(); };
  // 꼭 골라야 하는 창. Esc나 휴대폰의 뒤로 가기를 거듭 누르면 브라우저가 창을 억지로 닫는데, 그러면 고를 방법이 없어 판이 멈추므로 다시 연다
  const must = d => { d.need = true; d.onclose = () => { if (d.need && !root.hidden) d.showModal(); }; open(d); };
  // 보여 주기만 하는 연출은 고장 나거나 너무 오래 걸려도 판을 멈추지 않는다
  const extra = (fn, most) => async (...a) => { if (eye && pace.ms < .01) return alive(); let n; try { await Promise.race([fn(...a), new Promise(f => { n = setTimeout(f, most); })]); } catch (e) { if (e.stop) throw e; console.error(e); } finally { clearTimeout(n); $('#coin').hidden = $('#reveal').hidden = true; } alive(); };

  /* ---------- 판 ---------- */
  // 화면을 꽉 채우는 비스듬한 판. 위로 갈수록 좁아져 남는 두 모서리에 안내와 기술 단추를 둔다. 앞줄이 전투판 3칸, 뒷줄이 벤치 4칸, 옆에 덱과 트래시 칸이 있다. 상대 쪽은 위아래만 뒤집고, 덱과 트래시는 모두 오른쪽에 둔다
  const FAR = 1800; // 눈과 판 사이의 거리
  function spot(side, k) { // k: 0~2 전투판 앞열, 3~5 뒷열, 6~9 벤치, 'deck' 덱, 'used' 트래시
    if (V && typeof k !== 'string' && k < CELLS) k = k - k % LINE + LINE - 1 - k % LINE; // 자리를 바꿔 앉으면 왼쪽과 오른쪽이 바뀐다
    const { w, h, c, wide, pull } = box, pile = typeof k === 'string', cell = !pile && k < CELLS, n = k - CELLS, s = c * (pile ? .84 : cell ? .95 : wide ? .72 : .84);
    // 넓은 화면은 벤치를 왼쪽에 두 줄로, 좁은 화면은 전투판 뒤에 한 줄로 둔다. row: 가운데 줄에서 몇째 줄인지
    const row = pile ? (k === 'used' ? 0 : wide ? 1 : 2) : cell ? Math.floor(k / LINE) : wide ? Math.floor(n / 2) : 2, x = pile ? (wide ? 2.85 : 2.22) * c : cell ? (k % LINE - 1) * (wide ? 1.27 : 1.26) * c + (wide ? .52 : -.5) * c : wide ? (n % 2 * .86 - 3.02) * c : (n - 1.5) * 1.03 * c - .5 * c;
    const last = wide ? 1 : 2, back = h / 2 - (wide ? .92 : .8) * c, front = wide ? back - (h / 2 - 1.5 * c) * (side ? .87 : .79) : (side ? .8 : .98) * c, y = front + (back - front) * row / last; return { x: w / 2 + x * pull, y: h / 2 + (side ? -y : y), s };
  }
  function measure() { // 왼쪽 끝의 손 카드 자리만 조금 비우고 판으로 채운다
    const f = $('#field'), W = f.clientWidth, H = f.clientHeight - 8; if (H <= 0) return; const wide = roomy(), lean = wide ? 55 : 32, sin = Math.sin(lean * Math.PI / 180), cos = Math.cos(lean * Math.PI / 180), L = wide ? 64 : 20, R = !wide ? 6 : W < 1200 ? 84 : 16, top = wide ? H * .07 : 18;
    const l = (H - top) * FAR / (FAR * cos + top * sin), base = wide ? 7 : 5.55, c = Math.min((W - L - R) / base, l / (wide ? 7.9 : 9.9), 260), h = Math.min(l, c * 11), pull = Math.min(1.25, (W - L - R) / base / c), w = c * base * pull, cx = L + (W - L - R) / 2; box = { w, h, c, wide, pull, rise: wide ? 20 : 10 }; // 위쪽 끝이 화면 위 끝에 닿는 길이가 l
    const t = $('#table'), v = $('#scene'); v.style.perspective = FAR + 'px'; v.style.perspectiveOrigin = `${cx}px 0`; t.style.width = w + 'px'; t.style.height = h + 'px'; t.style.left = cx - w / 2 + 'px'; t.style.transform = `rotateX(${lean}deg)`;
    root.querySelectorAll('.seat').forEach(e => { const k = e.dataset.k, p = spot(+e.dataset.side, isNaN(k) ? k : +k); e.style.width = p.s + 'px'; e.style.transform = `translate(${p.x - p.s / 2}px,${p.y - p.s * .7}px)`; }); t.style.setProperty('--fs', Math.round(Math.max(13, c * .18)) + 'px'); if (g) draw();
  }
  const seatOf = (s, u) => s.field.includes(u) ? s.field.indexOf(u) : CELLS + s.back.indexOf(u);
  function element(u, side, n) {
    let e = units.get(u); if (e) return e; e = make('button', 'unit'); const inner = make('span', 'in'), cells = make('span', 'cells'), k = make('canvas'), hp = make('span', 'hp'), bar = make('i'), num = make('b'), en = make('span', 'en'), nap = make('span', 'nap', '잠듦'), gear = make('span', 'en gear'); hp.append(bar, num); inner.append(k, hp, en, gear, nap); e.append(inner); e.cells = cells; cells.append(make('span')); $('#board').append(cells); e.off = () => { e.remove(); cells.remove(); e.low?.remove(); }; e.k = k; e.bar = bar; e.num = num; e.en = en; e.gear = gear; e.inner = inner; e.side = side;
    const p = spot(side, dropped ? n : 1); e.style.transform = dropped ? `translate(${p.x - p.s / 2}px,${p.y - p.s * .7}px) translateZ(60px)` : `translate(${box.w / 2 - p.s / 2}px,${side ? -p.s * 1.6 : box.h + 40}px) translateZ(60px)`; e.style.width = p.s + 'px'; const tap = () => tapUnit(u, side); e.onclick = tap; e.onpointerenter = ev => { if (ev.pointerType === 'mouse' && !drag) peek(u); }; e.onpointerleave = ev => { if (ev.pointerType === 'mouse' && look1 === u) peek(null); }; e.onfocus = () => { if (e.matches(':focus-visible')) peek(u); }; e.onblur = () => { if (look1 === u) peek(null); }; e.onpointerdown = ev => { if (ev.pointerType !== 'mouse') peek(u); grab(ev, { u, e, tap, fixed: !!side }); }; $('#board').append(e); units.set(u, e); e.getBoundingClientRect(); return e;
  }
  // 기술 도구는 인물 카드 밑에 겹쳐 놓고, 맨 아래의 기술 칸이 카드 아래로 보이게 한다. 돌려주는 값은 인물 카드를 띄울 높이
  function under(e, u, p) {
    const i = u.gear, on = i != null && !!CARDS[i].skill; if (!on) { e.low?.remove(); e.low = null; return 0; }
    if (!e.low) { e.low = make('span', 'low'); const k = face(i); k.setAttribute('aria-hidden', 'true'); e.low.append(k); $('#board').append(e.low); run(k, [{ transform: 'translateY(-24%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 600); }
    const out = p.s * (box.wide ? .325 : .41), high = p.s * 1.4; paint(e.low.firstChild, i); e.low.style.width = p.s + 'px'; e.low.style.height = high + 'px'; e.low.style.zIndex = e.style.zIndex; e.low.style.transform = `translate(${p.x - p.s / 2}px,${p.y + p.s * .7 - high + out}px) translateZ(2px) rotateX(-${box.rise}deg)`; return out * Math.sin(box.rise * Math.PI / 180);
  }
  // 붙인 도구와 기력 카드는 인물 카드 바로 뒤에 겹쳐 두고, 위와 오른쪽 모서리가 계단처럼 한 장씩 보이게 한다. 기력은 숫자로 적지 않으므로 여기서 세어 본다(사용자 결정). 도구가 맨 앞이고, 많으면 사이를 좁힌다
  function tuck(e, cards, p, room, lift = 0) {
    const n = cards.length, c = e.cells, tilt = box.rise, pile = c.firstElementChild, step = Math.min(.15, room / Math.max(1, n)) * p.s, high = p.s * 1.4 + step * n, side = Math.min(.075, .24 / Math.max(1, n)) * p.s; while (pile.children.length > n) pile.firstElementChild.remove();
    while (pile.children.length < n) { const k = face(cards[0]); k.setAttribute('aria-hidden', 'true'); pile.prepend(k); run(k, [{ opacity: 0 }, { opacity: 1 }], 500); }
    c.style.width = p.s + 'px'; c.style.height = high + 'px'; c.style.zIndex = e.style.zIndex; c.style.transform = `translate(${p.x - p.s / 2}px,${p.y + p.s * .7 - high}px) translateZ(${3 + lift}px) rotateX(-${tilt}deg)`; [...pile.children].forEach((k, i) => { paint(k, cards[i]); k.style.top = step * i + 'px'; k.style.left = side * (n - i) + 'px'; k.classList.toggle('orb', cards[i] === ENERGY); });
  }
  /* ---------- 덱에서 꺼내고 넣고 섞는 연출 ---------- */
  const at = e => { const b = e.getBoundingClientRect(), f = root.getBoundingClientRect(); return { x: b.left - f.left + b.width / 2, y: b.top - f.top + b.height / 2, w: b.width || 40 }; };
  const deckOf = side => $(`.seat[data-side="${side}"][data-k=deck]`), trashOf = side => $(`.seat[data-side="${side}"][data-k=used]`);
  const handAt = side => { if (side) { const b = $('#backs'), p = at(b); return b.getClientRects().length ? { ...p, w: 24 } : { x: root.clientWidth / 2, y: 20, w: 24 }; } const h = root.clientHeight; return { x: 30, y: h * .62, w: box.c * .6 }; };
  const fan = (k, n) => { const W = root.clientWidth, w = Math.min(200, W * .4, box.c * 1.45), step = Math.min(w * 1.06, (W * .86 - w) / Math.max(1, n - 1)); return { x: W / 2 + (k - (n - 1) / 2) * step, y: root.clientHeight * .44, w }; }; // 가운데에 펼쳐 보이는 자리
  // 카드 한 장이 정해진 자리를 차례로 지나간다. stops: [자리, 언제(0~1), 앞면이 보이는지]
  function fly(i, way, ms, wait = 0) {
    const e = make('span', 'fly'), w = Math.max(...way.map(s => s[0].w)), b = make('canvas'); b.width = 240; b.height = 336; b.getContext('2d').drawImage(back, 0, 0, 240, 336); e.append(b); if (i != null) { const f = face(i); f.removeAttribute('role'); f.className = 'front'; e.append(f); } e.style.width = w + 'px'; root.append(e);
    const a = e.animate(way.map(([p, offset, up, tilt = 0]) => ({ offset, transform: `translate(${p.x - w / 2}px,${p.y - w * .7}px) perspective(900px) scale(${p.w / w}) rotateZ(${tilt}deg) rotateY(${up ? 180 : 0}deg)` })), { duration: Math.max(1, ms * pace.ms), delay: wait * pace.ms, easing: 'ease-in-out', fill: 'both' }), end = () => { stops.delete(end); e.remove(); }; stops.add(end); return fin(a).then(end, end);
  }
  const alive = () => { if (quit) throw new Quit(); };
  const above = p => ({ ...p, y: p.y - p.w * .75, w: p.w * 1.08 }); // 덱 윗장을 들어 올린 자리
  async function drawCards(side, list) { // 덱 윗장을 한 장씩 꺼내 손으로 가져온다. 내 카드는 가운데에서 뒤집어 보여 준다
    draw(); const from = at(deckOf(side)), to = handAt(side), n = list.length, gap = n > 3 ? 110 : 170; list.forEach((_, k) => setTimeout(() => { if (!quit && !root.hidden) sfx('pass'); }, k * gap * pace.ms));
    await Promise.all(list.map((i, k) => side || veil ? fly(null, [[from, 0, false], [above(from), .3, false], [to, 1, false]], 620, k * gap) : fly(i, [[from, 0, false], [above(from), .18, false], [fan(k, n), .5, true], [fan(k, n), .76, true], [to, 1, true, 50]], 1250, k * gap))); alive(); enter = 'slot';
  }
  // 덱에서 카드를 찾는 연출(사용자 결정): 덱을 꺼내 뒤집고, 살짝 펼치고, 해당되는 카드만 떠오른다. 떠 있는 카드를 바로 눌러 가져온다
  // cards: 펼칠 카드. 덱 전체에서 찾을 때는 덱에서 고르게 뽑은 몇 장에 해당되는 카드를 섞어 보여 준다(덱에 놓인 순서는 드러나지 않게 정렬한다)
  function openDeck(side, cards) {
    const W = root.clientWidth, H = root.clientHeight, w = Math.min(170, W * .3, H * .24), n = cards.length, from = at(deckOf(side)), list = cards.map(i => { const e = make('span', 'fly'), b = make('canvas'), f = face(i); b.width = 240; b.height = 336; b.getContext('2d').drawImage(back, 0, 0, 240, 336); f.removeAttribute('role'); f.className = 'front'; e.style.width = w + 'px'; e.append(b, f); root.append(e); return e; });
    const put = (p, up) => `translate(${p.x - w / 2}px,${p.y - w * .7}px) perspective(900px) scale(${p.w / w}) rotateZ(${p.a || 0}deg) rotateY(${up ? 180 : 0}deg)`, clear = () => { stops.delete(clear); list.forEach(e => e.remove()); }; stops.add(clear);
    const heap = (p, k) => ({ ...p, x: p.x + k * .5, y: p.y - k * 1.1 }), arc = (k, y) => { const a = n > 1 ? (k / (n - 1) - .5) * Math.min(54, n * 7) : 0, r = a * Math.PI / 180, R = w * 3.4; return { x: W / 2 + Math.sin(r) * R, y: y + (1 - Math.cos(r)) * R, w, a }; };
    const go = (to, ms, gap = 0) => Promise.all(list.map((e, k) => { const t = to(k), a = e.animate([{ transform: e.now || t }, { transform: t }], { duration: Math.max(1, ms * pace.ms), delay: k * gap * pace.ms, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }); e.now = t; return fin(a); }));
    const mid = { x: W / 2, y: H * .5, w }, low = H - w * .3;
    return { list, arc: k => arc(k, H * .5), rest: k => arc(k, low), clear,
      async show() { go(k => put(heap(from, k), false), 0); sfx('pass'); await go(k => put(heap(mid, k), false), 380); alive(); await go(k => put(heap(mid, k), true), 420, 6); alive(); sfx('pass'); await go(k => put(arc(k, H * .5), true), 380); alive(); },
      down: () => go(k => put(arc(k, low), true), 450),
      async hide() { await go(k => put(heap(mid, k), true), 300); alive(); await go(k => put(heap(mid, k), false), 320, 4); alive(); sfx('pass'); await go(k => put(heap(from, k), false), 340); clear(); } };
  }
  const byKind = (a, b) => !!CARDS[a].effect - !!CARDS[b].effect || CARDS[a].no - CARDS[b].no || CARDS[a].version - CARDS[b].version || a - b;
  async function fromDeck(list, title, n) { // n이 0이면 보기만 한다
    draw(); const cut = [0, 1].find(k => known?.[k].deck > S(k).deck.length), side = cut ?? 0, rest = [...S(0).deck], whole = cut == null && list.every(i => { const k = rest.indexOf(i); if (k < 0) return false; rest.splice(k, 1); return true; });
    const kinds = [...new Set(list)].sort(byKind), some = whole ? rest.filter(i => !kinds.includes(i)).sort(byKind) : [], room = Math.max(5, 16 - kinds.length), step = Math.max(1, some.length / room), cards = [...kinds, ...some.filter((_, k) => Math.floor(k / step) !== Math.floor((k - 1) / step))].sort(byKind);
    const d = $('#pick-b'), pack = openDeck(side, cards), W = root.clientWidth, H = root.clientHeight, one = pack.list.map((e, k) => ({ e, i: cards[k], k })).filter(x => kinds.includes(x.i)), got = [], num = i => list.filter(x => x === i).length; let box1 = [];
    const away = (b, p) => { const r = at(b); return `translate(${p.x - r.x}px,${p.y - r.y}px) scale(${p.w / r.w}) rotate(${p.a || 0}deg)`; }, slide = (b, from, to, ms, wait = 0) => fin(b.animate([from, to], { duration: Math.max(1, ms * pace.ms), delay: wait * pace.ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }));
    try {
      await pack.show(); $('#pick-l').replaceChildren(); $('#pick-t').textContent = n > 1 ? `${title} ${n}장` : title; const ask0 = () => n ? (got.length ? `${n - got.length}장 더 누르세요` : n > 1 ? `떠 있는 카드 ${n}장을 누르세요` : '떠 있는 카드를 누르세요') + ($('#pick-l').scrollHeight > $('#pick-l').clientHeight + 8 ? '. 위아래로 밀면 더 있어요' : '') : '다 봤으면 확인을 누르세요', tell = t => { $('#pick-m').textContent = t; }; tell(ask0()); $('#pick-ok').hidden = !!n;
      // 카드 크기: 모두 한 화면에 들어오는 가장 큰 크기. 너무 작아지면 위아래로 밀어 본다
      const wide = W * .92, high = H * .8 - 120, fit = c => { const col = Math.max(1, Math.floor((wide + 14) / (c + 14))); return Math.ceil(kinds.length / col) * (c * 1.4 + 14) <= high; }; let c = Math.min(230, W * .4); while (c > Math.min(118, W * .27) && !fit(c)) c -= 4; d.style.setProperty('--cw', c + 'px'); let over = null;
      const out = await until(done => {
        box1 = one.map(({ i, k }) => { const b = make('button'), pic = face(i), many = num(i); pic.style.animationDelay = `${-k * .37}s`; b.append(pic); if (many > 1) b.append(make('i', '', `${many}장`)); b.i = i; b.k = k; const show = () => { over = b; tell(`${CARDS[i].name}: ${hint(i)}`); }; b.setAttribute('aria-label', `${labelOf(CARDS[i])}${many > 1 ? ` ${many}장` : ''}. ${hint(i)}`);
          b.onpointerenter = e => { if (e.pointerType === 'mouse') show(); }; b.onpointerleave = e => { if (e.pointerType === 'mouse') tell(ask0()); }; b.onfocus = () => { if (b.matches(':focus-visible')) show(); };
          b.onclick = e => { if (got.length >= n && n) return; if (!n || e.pointerType === 'touch' && over !== b) { show(); box1.forEach(x => x.classList.toggle('now', x === b)); if (n) tell(`${CARDS[i].name}: ${hint(i)} 한 번 더 누르면 골라요`); return; } got.push(i); sfx('pass'); b.classList.add('got'); over = null; b.disabled = got.filter(x => x === i).length >= many; if (got.length === n) done(got); else tell(ask0()); }; return b; });
        $('#pick-l').replaceChildren(...box1); $('#pick-ok').onclick = () => done(got); d.oncancel = e => { e.preventDefault(); if (!n) done(got); }; d.classList.add('float', 'rise'); must(d); $('#pick-l').scrollTop = 0; document.activeElement?.blur?.(); $('#pick-l').classList.toggle('long', $('#pick-l').scrollHeight > $('#pick-l').clientHeight + 8); tell(ask0());
        one.forEach(x => { x.e.style.visibility = 'hidden'; }); pack.down(); Promise.all(box1.map((b, k) => slide(b, { transform: away(b, pack.arc(b.k)) }, { transform: 'none' }, 520, Math.min(k * 45, 400)))).then(() => d.classList.remove('rise'));
      });
      // 고른 카드는 갈 곳으로, 나머지는 펼친 덱으로 돌아간다
      const goal = /가져올/.test(title) ? handAt(0) : /놓을 인물/.test(title) ? { x: W / 2, y: H * .55, w: 60 } : /버릴/.test(title) ? at(trashOf(side)) : { ...pack.rest(0), x: W / 2 };
      box1.forEach(b => b.getAnimations().forEach(a => a.finish())); d.classList.add('leave'); await Promise.all(box1.map(b => { const mine = out.includes(b.i), p = mine ? goal : pack.rest(b.k); return slide(b, { transform: 'none' }, { transform: away(b, p) }, mine ? 520 : 360); })); alive();
      one.forEach(x => { if (!out.includes(x.i) || num(x.i) > out.filter(y => y === x.i).length) x.e.style.visibility = ''; }); close(d); d.classList.remove('float', 'rise', 'leave'); await pack.hide(); alive();
      if (cut != null) known[cut].deck += list.length - out.length; if (/가져올/.test(title)) enter = 'slot'; return out;
    } finally { pack.clear(); close(d); d.classList.remove('float', 'rise', 'leave'); }
  }
  async function putIn(side, list, from) { // 덱에 넣는다. from은 카드가 있던 자리, list의 null은 뒷면만 보이는 카드
    const l = list.slice(0, 8), to = at(deckOf(side)); if (!l.length) return; sfx('pass'); await Promise.all(l.map((i, k) => fly(i, [[from(k, l.length), 0, i != null], [above(to), .7, false], [to, 1, false]], 620, k * 90)));
  }
  async function mix(side) { // 덱을 옆으로 꺼내 둘로 나누고 번갈아 끼워 섞은 뒤 제자리에 놓는다
    const grown = known && S(side).deck.length > known[side].deck; draw(); if (grown) await sleep(900 * pace.ms); alive(); const e = deckOf(side), d = at(e), w = d.w * 1.15, c = { x: Math.min(d.x, root.clientWidth - w * 1.5), y: d.y - w * .1, w }, n = 12, half = s => ({ ...c, x: c.x + s * w * .72 }); e.classList.add('mixing'); [180, 520, 860].forEach(t => setTimeout(() => { if (!quit && !root.hidden) sfx('pass'); }, t * pace.ms));
    const pile = (p, k) => ({ ...p, y: p.y - k * 1.6 }); try { await Promise.all(Array.from({ length: n }, (_, k) => { const s = k % 2 ? 1 : -1, z = k < n / 2 ? -1 : 1, t = k / n * .1; return fly(null, [[pile(d, k), 0, false], [pile(half(z), k % 6), .18, false, z * 8], [pile(c, k), .36 + t, false], [pile(half(s), k >> 1), .6, false, s * 8], [pile(c, k), .76 + t, false], [pile(d, k), 1, false]], 1350); })); } finally { e.classList.remove('mixing'); } alive();
  }
  // 규칙이 카드를 옮기고 나면, 바로 전과 견주어 덱을 오간 카드를 움직여 보여 준다
  function trace() {
    const now = both2().map(s => ({ deck: s.deck.length, hand: s.hand.length, trash: s.trash.length, en: new Map(all(s).map(u => [u, u.en])) })), was = known; known = now; if (!was) return;
    now.forEach((a, side) => { const b = was[side], d = a.deck - b.deck, h = a.hand - b.hand, t = a.trash - b.trash, s = S(side);
      if (d > 0) { const p = t < 0 ? at(trashOf(side)) : h < 0 ? handAt(side) : null; putIn(side, Array(Math.min(d, 8)).fill(null), p ? () => p : side ? () => handAt(side) : fan).catch(() => {}); }
      else if (d < 0 && t > 0 && h <= 0) s.trash.slice(-Math.min(t, -d, 6)).forEach((i, k) => fly(i, [[at(deckOf(side)), 0, false], [above(at(deckOf(side))), .4, true], [at(trashOf(side)), 1, true]], 650, k * 110));
      else if (d < 0 && h > 0 && side) Array.from({ length: Math.min(h, -d, 4) }, (_, k) => fly(null, [[at(deckOf(1)), 0, false], [above(at(deckOf(1))), .3, false], [handAt(1), 1, false]], 620, k * 120));
      else if (d < 0 && h <= 0) for (const [u, en] of a.en) if (en > (b.en.get(u) ?? en) && units.get(u)) for (let k = 0; k < Math.min(en - b.en.get(u), -d); k++) fly(ENERGY, [[at(deckOf(side)), 0, false], [above(at(deckOf(side))), .35, true], [at(units.get(u)), 1, true]], 700, k * 120);
      if (!side && h > 0 && !enter) enter = d < 0 ? at(deckOf(0)) : t < 0 ? at(trashOf(0)) : null; });
  }
  function draw() {
    if (!g) return; show1(trace)(); const seen = new Set(), tight = both2().some(s => all(s).some(u => u.gear != null && CARDS[u.gear].skill)); // 기술 도구가 나와 있으면 기술 칸이 가려지지 않게 뒤에 겹친 카드의 사이를 좁힌다
    both2().forEach((s, side) => {
      all(s).forEach(u => { seen.add(u); }); all(s).forEach(show1(u => { const n = seatOf(s, u), line = n < CELLS, e = element(u, side, n), c = topOf(u), p = spot(side, n), hp = left(u); paint(e.k, u.stack.at(-1)); e.style.width = p.s + 'px'; e.style.transform = `translate(${p.x - p.s / 2}px,${p.y - p.s * .7}px) translateZ(6px) rotateX(-${box.rise}deg)`; e.style.zIndex = n < LINE ? 3 : line ? 2 : 1; const low = under(e, u, p); if (low) e.style.transform = `translate(${p.x - p.s / 2}px,${p.y - p.s * .7}px) translateZ(${6 + low}px) rotateX(-${box.rise}deg)`; e.classList.toggle('mine', u === chosen && side === 0 && g.turn === V);
        e.num.textContent = `${hp}`; e.bar.style.width = hp / maxOf(u) * 100 + '%'; e.bar.style.background = hp > maxOf(u) / 2 ? '#7f9a5c' : hp > maxOf(u) / 4 ? '#d79a3c' : '#c2513c'; e.en.textContent = [u.ready != null && '힘 모음', u.tired > g.n && '지침'].filter(Boolean).join(' · '); e.en.hidden = !e.en.textContent; e.gear.textContent = u.gear == null ? '' : CARDS[u.gear].name; const range = u.gear != null && rangeOf(u); if (range?.changed) { e.gear.append(cellMap(range)); } e.gear.hidden = u.gear == null || !!low; tuck(e, [...Array(u.en).fill(ENERGY), ...(u.gear == null || low ? [] : [u.gear])], p, tight ? .13 : line ? side ? .2 : .27 : .24, low); e.en.style.background = TYPES[c.type].deep; e.classList.toggle('asleep', u.sleep); e.classList.toggle('aimed', line && g.of(s).shells.some(x => x.k === n));
        e.classList.toggle('ready', !side && mine() && !ask && g.canTrait(u)); e.setAttribute('aria-label', `${side ? '상대' : '내'} ${n < LINE ? '전투판 앞열' : line ? '전투판 뒷열' : '벤치'} 카드 ${labelOf(c)}, 체력 ${hp}, 기력 ${u.en}${u.gear == null ? '' : `, 도구 ${CARDS[u.gear].name}`}${u.sleep ? ', 잠듦' : ''}${e.classList.contains('aimed') ? ', 날탄이 노리는 자리' : ''}`); const can = ask?.kind === 'unit' && ask.list.includes(u); e.classList.toggle('can', can); e.classList.toggle('dim', ask?.kind === 'unit' && !can); }));
      for (let k = 0; k < CELLS; k++) $(`.seat[data-side="${side}"][data-k="${k}"]`).classList.toggle('aimed', !s.field[k] && g.of(s).shells.some(x => x.k === k));
      const b = $(side ? '#foebar' : '#mybar'); b.classList.toggle('on', g.turn === (side ^ V)); b.querySelector('.name').textContent = s.name; b.querySelector('.pts').replaceChildren(...Array.from({ length: g.goal }, (_, k) => make('i', k < s.points ? 'got' : ''))); b.querySelector('.pts').setAttribute('aria-label', `${s.points}점`); b.querySelector('.left').textContent = `손 ${s.hand.length}장`;
      const deck = $(`.seat[data-side="${side}"][data-k=deck]`), used = $(`.seat[data-side="${side}"][data-k=used]`); deck.lastElementChild.textContent = `덱 ${s.deck.length}`; deck.classList.toggle('full', s.deck.length > 0); deck.style.setProperty('--deep', Math.ceil(s.deck.length / 6) + 'px'); used.lastElementChild.textContent = `트래시 ${s.trash.length}`; used.classList.toggle('full', s.trash.length > 0); used.disabled = !s.trash.length; if (s.trash.length) paint(used.firstElementChild, s.trash.at(-1)); used.onclick = () => { if (!ask) openBig([...s.trash].reverse(), s.trash.at(-1)); };
    });
    for (const [u, e] of units) if (!seen.has(u)) { units.delete(u); e.off(); }
    marks();
    $('#backs').replaceChildren(...S(1).hand.slice(0, 10).map(() => make('i')));
    show1(hand)(); enter = null; show1(buttons)();
  }
  // 공격 범위 표시: 마우스를 올린 카드(내 카드든 상대 카드든), 없으면 내가 고른 카드가 닿는 칸에 테두리를 두른다
  let look1 = null, idea = null, armed = null, threat = null, hintNow = ''; // 마우스를 올린 카드, 끌고 있는 카드를 놓으면 닿을 칸
  const marks = () => { try { marks0(); } catch (e) { console.error(e); } };
  function marks0() {
    if (!g) { $('#shots')?.replaceChildren(); return; } const sure = !ask && !first && picked(), aim = threat || (drag ? idea?.aim : (!look1 || look1 === sure?.u) && sure); if (aim) return aiming(aim); for (const e of units.values()) e.querySelector('.ouch')?.remove(); const over = look1 && units.has(look1) ? look1 : null, u = idea ? null : over || (mine() && !first ? pickOne() : null), foe = u && !all(S(0)).includes(u), z = idea?.z || (u ? g.zone(u) : {});
    for (const [x, e] of units) e.classList.toggle('peek', x === over);
    for (const side of [0, 1]) for (let k = 0; k < CELLS; k++) { const v = side === (foe ? 0 : 1) ? z[k] : 0, t = S(side).field[k]; for (const e of [$(`.seat[data-side="${side}"][data-k="${k}"]`), t && units.get(t)]) if (e) { e.classList.toggle('hit1', v === 1); e.classList.toggle('hit2', v === 2); } }
    const from = idea?.el || u && units.get(u); arrows(from, Object.keys(z).map(k => [spotAt(foe ? 0 : 1, k), z[k]]), idea?.card || u, !idea && !over, new Set(Object.keys(z).map(k => k >= LINE)).size);
  }
  const spotAt = (side, k) => { const t = S(side).field[k]; return t && units.get(t) || $(`.seat[data-side="${side}"][data-k="${k}"]`); };
  const NUM = ['', '한', '두', '세', '네', '다섯', '여섯'];
  // 때리는 카드에서 맞는 칸으로 화살표를 그린다. 굵은 빨강은 맞는 칸, 노란 점선은 그중 하나를 고르는 칸
  function arrows(from, list, u, calm, rows) {
    let s = $('#shots'); if (!from || !list.length) { s?.replaceChildren(); return; } const N = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); return e; }; if (!s) { s = el('svg', { id: 'shots', 'aria-hidden': 'true' }); root.append(s); }
    const R = root.getBoundingClientRect(), mid = e => { const b = e.getBoundingClientRect(); return { x: b.x - R.x + b.width / 2, y: b.y - R.y + b.height / 2, w: b.width, h: b.height }; }, a = mid(from), out = [];
    for (const [e, v] of list) {
      const b = mid(e), up = b.y < a.y ? -1 : 1, x0 = a.x, y0 = a.y + up * a.h * .42, x1 = b.x, y1 = b.y - up * b.h * (v === 1 ? .48 : .14), bend = (x1 - x0) * .12, cx = (x0 + x1) / 2 - bend, cy = (y0 + y1) / 2 + up * Math.min(24, Math.abs(y1 - y0) * .2), t = Math.atan2(y1 - cy, x1 - cx), size = Math.max(11, a.w * .13), wide = Math.max(5, a.w * .055), tx = x1 - Math.cos(t) * size, ty = y1 - Math.sin(t) * size, d = `M${x0} ${y0}Q${cx} ${cy} ${tx} ${ty}`, tint = v === 1 ? '#ff4b2e' : '#ffc21f', head = [[x1, y1], [tx - Math.sin(t) * size * .8, ty + Math.cos(t) * size * .8], [tx + Math.sin(t) * size * .8, ty - Math.cos(t) * size * .8]].map(p => p.join()).join(' ');
      out.push(el('path', { d, class: 'rim', 'stroke-width': wide + 5 }), el('polygon', { points: head, class: 'rim', 'stroke-width': 6 }), el('path', { d, stroke: tint, 'stroke-width': wide, class: v === 1 ? 'sure' : 'may', 'stroke-dasharray': v === 1 ? '' : `${wide * 1.7} ${wide * 1.5}` }), el('polygon', { points: head, fill: tint }));
    }
    const picks = list.length > 1 && list.some(l => l[1] === 2), sure = list.filter(l => l[1] === 1).length, text = picks ? '하나 고르기' : sure < 2 ? '' : rows > 1 ? `앞뒤 ${NUM[sure]} 칸 모두` : sure < LINE ? `세 칸 중 ${NUM[sure]} 칸` : '세 칸 모두'; if (text) { const w = text.length * 13 + 22, g = el('g', { transform: `translate(${a.x} ${a.y}) scale(${roomy() ? 1 : .8})` }), t = el('text', { 'text-anchor': 'middle', y: 6 }); t.textContent = text; g.append(el('rect', { x: -w / 2, y: -14, width: w, height: 28, rx: 14, fill: picks ? '#ffc21f' : '#ff4b2e' }), t); g.setAttribute('class', picks ? 'pick' : ''); out.push(g); }
    s.classList.toggle('calm', !!calm); s.replaceChildren(...out);
  }
  // 기술을 고른 뒤 공격하기 전: 맞을 카드는 빨갛게, 고를 수 있는 카드는 노랗게 두른다. 입을 피해 숫자는 내 카드나 기술을 상대 카드 위에 올려놓았을 때만 붙인다(사용자 결정)
  function aiming({ u, k, at }) {
    const by = all(S(0)).includes(u) ? 1 : 0, foes = g.targets(S(by), u, k), wait = mustWait(u, k), over = by && drag && foes.includes(at), main = foes.includes(at) ? at : foes.length < 2 || g.sweeps(u, k) && !foes.some(t => S(by).back.includes(t)) ? foes[0] : null, z = g.zone(u, k), hits = main ? g.forecast(u, k, main) : new Map();
    for (const side of [0, 1]) for (let n = 0; n < CELLS; n++) { const e = $(`.seat[data-side="${side}"][data-k="${n}"]`), v = side === by ? z[n] : 0; e.classList.toggle('hit1', v === 1); e.classList.toggle('hit2', v === 2); }
    { const l = []; for (const [n, v] of Object.entries(z)) l.push([spotAt(by, n), v]); for (const t of new Set([...foes, ...hits.keys()])) if (!S(by).field.includes(t) && units.get(t)) l.push([units.get(t), 2]); arrows(units.get(u), main && hits.size ? [...hits.keys()].filter(t => units.get(t)).map(t => [units.get(t), 1]) : l, u); }
    for (const [t, e] of units) {
      const d = hits.get(t) || foes.includes(t) && g.forecast(u, k, t).get(t); let o = e.querySelector('.ouch'); e.classList.toggle('hit1', hits.has(t)); e.classList.toggle('hit2', !!d && !hits.has(t)); e.classList.toggle('peek', t === u);
      if (!over || !hits.has(t) || wait) { o?.remove(); continue; } if (!o) { o = make('b', 'ouch'); e.querySelector('.in').append(o); } o.textContent = d[0] === d[1] ? `-${d[0]}` : `${d[0]}~${d[1]}`; o.classList.toggle('long', d[0] !== d[1]);
    }
  }
  // 끌고 있는 카드를 그 자리에 놓았을 때 닿을 칸. 진화나 도구면 바뀐 범위로 셈한다
  function foresee({ i, u, k: skill }, el) {
    if (skill != null) return { aim: { u, k: skill, at: all(S(1)).find(x => units.get(x) === el) } }; const m = S(0), side = g.s.indexOf(m), t = all(m).find(x => units.get(x) === el), n = t ? m.field.indexOf(t) : +(el?.dataset?.k ?? -1), cell = el && n >= 0 && n < CELLS;
    if (u && m.field.includes(u) && (!cell || t === u)) { const k = first ? null : skillOf(u); return k == null ? { z: g.zone(u) } : { aim: { u, k, at: all(S(1)).find(x => units.get(x) === el) } }; }
    if (!cell) return { z: {} }; const card = u || (isBasic(i) ? g.newUnit(i) : !t ? null : isGrown(i) ? { ...t, stack: [...t.stack, i] } : isGear(i) ? { ...t, gear: i } : t); return { z: card ? g.zoneIf(side, n, card) : {}, el, card };
  }
  const peek = u => { if (look1 !== u) { look1 = u; marks(); } };
  const mine = () => !eye && (!!act || busy) && g?.turn === V; // busy: 내가 시킨 일을 하는 중. 이때 끌어다 놓은 것은 next에 두었다가 이어서 한다
  const pickOne = () => { const m = S(0), l = row(m); if (!l.includes(chosen)) chosen = l.find(u => g.canAttack(m, u)) || l[0] || null; return chosen; };
  const usableCard = i => g.canPlace(i) || g.growable(i).length > 0 || isTool(i) && g.canUse(i) || g.gearable(i).length > 0 || i === ENERGY && g.canAttach;
  // 손에 든 카드는 화면 왼쪽 끝에 살짝 나와 있고, 누르면 가운데에 크게 펼쳐진다
  function hand() {
    const h = $('#hand'), list = veil ? [] : S(0).hand, n = list.length, W = root.clientWidth, H = root.clientHeight, wide = roomy(), old = [...h.children], pool = new Map(); old.forEach(e => { const l = pool.get(e.i) || []; l.push(e); pool.set(e.i, l); }); if (!n) spread = false;
    const per = Math.min(n, wide ? (n > 8 ? Math.ceil(n / 2) : 8) : n < 5 ? 2 : 3) || 1, rows = Math.ceil(n / per), cw = spread ? Math.min((W - 32) / per - 14, ((H - 150) / rows - 14) / 1.4, 230) : wide ? Math.min(150, H * .2) : 74, ch = cw * 1.4, high = rows * (ch + 14) - 14, from = wide ? Math.max(H * .3, 232) : H * .24, step = Math.min(cw * .5, (H * (wide ? .97 : .66) - from - cw) / Math.max(1, n - 1)), y0 = wide ? H * .97 - cw - step * (n - 1) : from;
    const next = list.map((i, k) => {
      let e = pool.get(i)?.shift(); const fresh = !e; if (!e) { e = make('button', 'held'); e.append(face(i)); e.i = i; e.style.transform = enter?.w ? `translate(${enter.x - cw / 2}px,${enter.y - ch / 2}px)` : `translate(${W}px,${H * .7}px)`; if (enter === 'slot') e.style.transition = 'none'; h.append(e); e.getBoundingClientRect(); }
      const line = Math.floor(k / per), many = Math.min(per, n - line * per), x = W / 2 + (k % per - many / 2) * (cw + 14) + 7, y = (H - high) / 2 + 26 + line * (ch + 14);
      const tap = e.onclick = () => { if (spread) openCard(i); else unfold(true); }; e.onpointerdown = ev => grab(ev, { i, e, tap }); e.classList.toggle('away', drag?.e === e); e.setAttribute('aria-label', spread ? labelOf(CARDS[i]) : `손에 든 ${labelOf(CARDS[i])}, 누르면 펼치기`); e.style.width = cw + 'px'; e.style.zIndex = k;
      e.style.transform = spread ? `translate(${x}px,${y}px)` : `translate(${-ch * (wide ? .56 : .62)}px,${y0 + step * k}px) translate(${(ch - cw) / 2}px,${(cw - ch) / 2}px) rotate(90deg)`; e.classList.toggle('can', first ? isBasic(i) : mine() && usableCard(i)); if (fresh && enter === 'slot') { e.getBoundingClientRect(); e.style.transition = ''; } return e; });
    old.forEach(e => { if (!next.includes(e)) e.remove(); }); h.classList.toggle('open', spread); $('#fold').hidden = !spread; $('#fold b').textContent = `내 손에 든 카드 ${n}장`;
    const tag = $('#peek'); tag.hidden = spread || !n; tag.textContent = `손 ${n}장`; tag.style.top = y0 - 42 + 'px';
  }
  function unfold(on) { spread = on && !ask; if (g) hand(); if (spread) sfx('pass'); }
  /* ---------- 끌어서 놓기 ---------- */
  // 끄는 것(손 카드 i 또는 내 카드 u)을 놓을 수 있는 곳: [빛낼 칸이나 카드, 놓으면 할 일]. 칸이 board면 판 어디에 놓아도 된다
  // 튜토리얼에서는 지금 배우는 것만 빛난다
  const places = what => { const l = places0(what); return !school || ask ? l : first ? l.filter((_, n) => n === 1) : l.filter(([, fn]) => school.test(fn)); };
  function places0({ i, u, k: skill }) {
    const m = S(0), list = [], seat = (n, fn) => list.push([$(`.seat[data-side="0"][data-k="${n}"]`), fn]), on = (x, fn) => list.push([units.get(x), fn]); if (first) { if (i != null && isBasic(i)) m.field.forEach((x, n) => seat(n, () => first([i, n]))); return list; } if (ask) return ask.kind === 'unit' && ask.list.includes(u) && skill == null && all(m).includes(u) ? [['board', () => tapUnit(u, 0)]] : list; if (!mine()) return list;
    if (skill != null) { for (const t of g.targets(S(1), u, skill)) on(t, () => g.attack(skill, u, t)); return list; }
    if (u) {
      const bench = m.back.includes(u);
      if (g.canAdvance(u)) m.field.forEach((x, n) => { if (!x) seat(n, () => g.advance(u, n)); });
      for (const k of g.steps(u)) m.field[k] ? on(m.field[k], () => g.step(u, k)) : seat(k, () => g.step(u, k)); // 한 차례에 한 번 이동
      if (bench) { for (const f of row(m)) if (g.canRetreat(f)) on(f, () => g.retreat(f, u)); } else if (g.canRetreat(u)) for (const x of m.back) on(x, () => g.retreat(u, x));
      const k = skillOf(u); if (k != null) for (const t of g.targets(S(1), u, k)) on(t, () => g.attack(k, u, t)); // 상대에게 놓으면 공격
    } else if (i === ENERGY) { if (g.canAttach) for (const x of all(m)) on(x, () => g.attach(x)); }
    else if (isBasic(i)) { if (g.canPlace(i, true)) m.field.forEach((x, n) => { if (!x) seat(n, () => g.place(i, true, n)); }); if (g.canPlace(i, false)) for (let n = m.back.length; n < 4; n++) seat(CELLS + n, () => g.place(i, false)); }
    else if (isGrown(i)) for (const x of g.growable(i)) on(x, () => g.grow(i, x));
    else if (isGear(i)) for (const x of g.gearable(i)) on(x, () => g.equip(i, x));
    else if (g.canUse(i)) list.push(['board', () => g.use(i)]);
    return list;
  }
  function whyGrow(i) { // 진화할 수 없는 까닭을 꼭 집어 알려 준다
    const c = CARDS[i], from = CARDS[beforeOf(c)], l = all(S(0)), t = l.filter(u => fits(i, u)), full = `${underOf(c) ? versionName(from) + ' ' : ''}${from.name}`; if (g.held(i)) return '이 카드는 상대의 효과로 이번 차례에 쓸 수 없어요';
    if (!t.length) return underOf(c) && l.some(u => topOf(u).base === c.base && !stageOf(topOf(u))) ? `먼저 ${versionName(from)}으로 진화한 다음 차례에 놓을 수 있어요` : `진화 카드예요. 판에 있는 ${full} 카드 위에만 놓을 수 있어요`;
    if (g.n <= 2) return '첫 차례에는 진화할 수 없어요'; const old = t.filter(u => u.born < g.n); if (!old.length) return t.some(u => u.stack.length > 1) ? '방금 진화한 카드예요. 한 차례에 한 번만 진화할 수 있어요' : '이번 차례에 놓은 카드예요. 다음 내 차례부터 진화할 수 있어요'; return '상대 특성 때문에 앞열 카드는 진화할 수 없어요';
  }
  const whyNot = ({ i, u }) => school ? school.WHY : first ? '진화 카드가 아닌 인물 카드를 먼저 놓으세요' : !mine() ? '내 차례에 옮길 수 있어요' : u && mine() && S(0).field.includes(u) && movesOf(u).some((_, k) => g.blank(u, k)) ? '닿는 칸에 상대가 없어요. 다른 칸으로 옮겨 보세요' : u ? stay(u) : i === ENERGY ? '이번 차례에는 이미 기력을 붙였어요' : isBasic(i) ? '빈칸이 없어요' : isGrown(i) ? whyGrow(i) : isGear(i) && CARDS[i].era === '범위 도구' && all(S(0)).some(x => x.gear == null) ? '공격 범위가 달라지는 인물이 없어요' : isGear(i) && GEAR[CARDS[i].effect].fit && all(S(0)).some(x => x.gear == null) ? '이 도구에 맞는 인물이 없어요' : isGear(i) ? '도구는 카드 한 장에 하나씩만 붙여요' : isHelp(i) ? (S(0).helps <= 0 ? '지원 카드는 한 차례에 한 장만 써요' : '지금은 쓸 수 없어요') : g.spare(i) <= 0 ? '장소는 한 차례에 한 장만 써요' : '지금은 쓸 수 없어요';
  const stay = u => { const m = S(0); return m.stuck >= g.n ? '상대의 효과로 이번 차례에는 옮길 수 없어요' : u.sleep ? '잠든 카드는 옮길 수 없어요' : m.back.includes(u) ? '앞줄에 빈칸이 없어요. 전투판 카드와는 한 차례에 한 번만 바꿀 수 있어요' : m.stepped ? '이번 차례에는 이미 옮겼어요. 이동은 한 차례에 한 번이에요' : '지금은 옮길 수 없어요'; };
  // 누르기는 브라우저의 click을 기다리지 않고 손을 뗀 자리로 직접 알아낸다. 휴대폰은 카드를 끈 바로 뒤에 누르거나 다른 손가락이 화면에 닿아 있으면 click을 보내지 않는다(12-29에 찾은 버그)
  let letGo = null, stirred = 0, eaten = 0; addEventListener('pointerdown', () => { eaten = 0; }, true); addEventListener('click', e => { if (e.detail > 0 && Date.now() < eaten) { eaten = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  function grab(ev, what) {
    if (!g || ev.button > 0 || !ev.isPrimary && drag && Date.now() - stirred < 700) return; moved = false; letGo?.(); /* 손을 뗀 것을 놓쳐 끌던 카드가 남아 있으면 먼저 놓는다. 화면 가장자리에 다른 손가락이 닿아 있어도 누르고 끌 수 있다 */
    const x0 = ev.clientX, y0 = ev.clientY, slop = ev.pointerType === 'mouse' ? 9 : 14, still = what.fixed || ask && !(what.u && what.k == null && ask.kind === 'unit' && ask.list.includes(what.u)); let goal = null, ghost = null, list = [], away = false; stirred = Date.now();
    const near = (x, y) => { // 손끝에 걸린 곳. 여러 곳이면 한가운데가 가장 가까운 곳
      let best = null, far = 1e9; const f = $('#field').getBoundingClientRect();
      for (const t of list) { if (t[0] === 'board') { if (x > f.left + (box.wide ? 130 : 70) && y > f.top && y < f.bottom) best = t; continue; } const b = t[0].getBoundingClientRect(), pad = b.width * .18, d = Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2); if (x > b.left - pad && x < b.right + pad && y > b.top - pad && y < b.bottom + pad && d < far) { best = t; far = d; } } return best; };
    const lift = () => {
      moved = true; drag = what; spread = false; if (what.k != null) { armed = null; chosen = what.u; } ghost = what.k != null ? what.e.cloneNode(true) : face(what.u ? what.u.stack.at(-1) : what.i); ghost.id = 'drag'; ghost.removeAttribute('role'); ghost.style.pointerEvents = 'none'; ghost.style.width = what.k != null ? Math.min(210, what.e.offsetWidth) + 'px' : box.c * .92 + 'px'; ghost.classList.toggle('skill', what.k != null); root.append(ghost); try { list = places(what); } catch (x) { console.error(x); list = []; } show1(hand)(); what.e.classList.add('away'); for (const [e] of list) (e === 'board' ? $('#board') : e).classList.add('aim'); if (!list.length) say(show1(whyNot)(what) || '지금은 옮길 수 없어요'); idea = show1(foresee)(what, null); marks(); sfx('pass'); };
    const move = e => { if (e.pointerId !== ev.pointerId) return; if (e.pointerType === 'mouse' && !(e.buttons & 1)) return stop(); /* 창 밖에서 손을 뗌 */ stirred = Date.now(); if (!ghost) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < slop) return; away = true; if (still) return; lift(); } ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-60%) rotate(${Math.max(-9, Math.min(9, e.movementX * .6))}deg)`; const t = near(e.clientX, e.clientY); if (what.k != null) ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,40%)`; else if (what.u && all(S(1)).some(x => units.get(x) === t?.[0])) ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-12%) scale(.7)`; /* 때릴 상대의 피해 숫자를 가리지 않게 */ if (t !== goal) { if (goal) (goal[0] === 'board' ? $('#board') : goal[0]).classList.remove('over'); goal = t; if (t) (t[0] === 'board' ? $('#board') : t[0]).classList.add('over'); idea = show1(foresee)(what, t && t[0] !== 'board' ? t[0] : null); marks(); } };
    const end = e => {
      if (e && e.pointerId !== ev.pointerId) return; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', stop); stops.delete(stop); if (letGo === stop) letGo = null; if (!ghost) { if (e && !away && g && !root.hidden) { eaten = Date.now() + 500; moved = false; show1(what.tap)(); } return; }
      ghost.remove(); if (goal && !goal[0].isConnected && goal[0] !== 'board') goal = null; for (const [t] of list) (t === 'board' ? $('#board') : t).classList.remove('aim', 'over'); what.e.classList.remove('away'); drag = idea = null; if (g) marks(); setTimeout(() => { moved = false; }, 0); if (!g) return;
      if (goal && first) { dropped = true; goal[1](); setTimeout(() => { dropped = false; }, 60); } else if (goal && ask) goal[1](); else if (goal && mine() && !ask) { const to = goal; go(async () => { dropped = true; try { return await to[1](); } finally { dropped = false; } }); } else hand(); if (!goal && list.length && e && !ask) say('빛나는 칸이나 카드 위에 놓으면 옮겨져요');
    };
    const stop = () => { goal = null; end(); };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', stop); stops.add(stop); letGo = stop;
  }
  // 끌던 그림이나 내려놓다 만 창이 남아 판을 가리면 치운다
  let sunk = 0; setInterval(() => { if (!g || root.hidden) return; if (!letGo && (drag || moved || $('#drag'))) { $('#drag')?.remove(); drag = idea = null; moved = false; root.querySelectorAll('.aim,.over').forEach(e => e.classList.remove('aim', 'over')); marks(); } const d = $('#card-b'); sunk = d.open && d.matches('.down') ? sunk + 1 : 0; if (sunk > 1) { close(d); returnCard(); } }, 1000);
  // 카드를 여러 번 눌러도 아무 일도 없으면 화면을 스스로 고친다(사용자 신고 12-31 "멈추고 카드들 선택이 안되는 버그"). 그때의 상태는 적어 두어 설정에서 복사할 수 있다
  let deaf = 0, deafAt = 0, unjam = null; const trail = [], pulse = () => [g?.n, g?.turn, !!ask, !!first, !!drag, spread, chosen?.id, armed?.k, $('#say').textContent, $('#hand').children.length, [...document.querySelectorAll('dialog[open]')].map(d => d.id + d.className).join()].join('|');
  const state = why => ({ why, at: new Date().toISOString(), size: [innerWidth, innerHeight, devicePixelRatio], n: g?.n, turn: g?.turn, V, act: !!act, busy, next: !!next, ask: ask?.kind, first: !!first, quit, moved, drag: !!drag, letGo: !!letGo, spread, idle: Date.now() - seen, hidden: document.hidden, open: [...document.querySelectorAll('dialog[open]')].map(d => `${d.id}.${d.className}${d.need ? '!' : ''}`), over: ['#reveal', '#coin', '#pass', '#must'].filter(q => !$(q).hidden), body: document.body.className, say: $('#say').textContent, me: g && all(S(0)).map(u => [topOf(u).name, topOf(u).version, seatOf(S(0), u), left(u), u.en, u.gear != null && CARDS[u.gear].name, u.sleep, u.tired]), foe: g && all(S(1)).map(u => [topOf(u).name, seatOf(S(1), u), left(u)]), trail: trail.slice(-24) });
  const keepNote = s => { try { localStorage.setItem('cardgame.stuck', JSON.stringify(s)); } catch {} };
  addEventListener('error', e => { trail.push(`고장 ${e.message}`); }); addEventListener('unhandledrejection', e => { if (!e.reason?.stop) trail.push(`고장 ${e.reason?.message || e.reason}`); });
  { const old = console.error; console.error = (...a) => { trail.push('고장 ' + a.map(x => x?.stack?.split('\n').slice(0, 3).join(' ') || String(x)).join(' ').slice(0, 260)); if (trail.length > 60) trail.splice(0, 30); old.apply(console, a); }; }
  addEventListener('pointerdown', e => {
    if (!g || root.hidden || e.button > 0) return; const x = e.clientX, y = e.clientY, hit = [...units].find(([, el]) => { const b = el.k.getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom; }), was = pulse(), t = e.target; trail.push(`${Math.round(performance.now())} 누름 ${Math.round(x)},${Math.round(y)} ${t.id || t.className?.baseVal || t.className || t.tagName} ${hit ? topOf(hit[0]).name : ''}`); if (trail.length > 60) trail.splice(0, 30);
    const d = document.querySelector('dialog[open]'); if (!hit || d && !d.matches('.down') && d.getClientRects().length && getComputedStyle(d).opacity > .1 && d.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) { deaf = 0; return; } // 창이 떠 있으면 카드가 안 눌리는 것이 맞다
    let moves = false; const see = () => { if (drag || pulse() !== was) moves = true; }, up = () => { removeEventListener('pointerup', up, true); removeEventListener('pointermove', see, true); const round1 = round; setTimeout(() => { see(); if (!g || round1 !== round) return; if (moves) { deaf = 0; return; } const now = Date.now(); deaf = now - deafAt < 8000 ? deaf + 1 : 1; deafAt = now; if (deaf >= 3) { deaf = 0; rescue('카드를 세 번 눌러도 그대로'); } }, 700); };
    addEventListener('pointerup', up, true); addEventListener('pointermove', see, true);
  }, true);
  function rescue(why) { // 판의 규칙은 그대로 두고 화면만 처음부터 다시 그린다. 일이 오래 멈춰 있으면 그 일도 접는다
    keepNote(state(why)); const jammed = busy && !act && !waits() && Date.now() - seen > 4000; letGo?.(); $('#drag')?.remove(); drag = idea = threat = look1 = null; moved = false; eaten = 0; if (!first) $('#must').hidden = !ask; $('#reveal').hidden = $('#coin').hidden = true;
    for (const d of document.querySelectorAll('dialog[open]')) if (!d.need) { d.classList.remove('down'); close(d); } returnCard(); for (const e of units.values()) e.off(); units = new Map(); $('#hand').replaceChildren(); root.querySelectorAll('.aim,.over,.away,.taken').forEach(e => e.classList.remove('aim', 'over', 'away', 'taken')); dropped = true; try { measure(); } finally { dropped = false; } if (jammed && !net) unjam?.(); say('화면을 다시 정리했어요. 이어서 해 주세요');
  }
  let doneAt = -1; // 할 일이 없다고 알려 준 차례
  function buttons() {
    const m = S(0), on = mine() && !ask, free = on && !!act, u = pickOne(), sure = picked(), bar = $('#acts'); const cells = m.hand.filter(i => i === ENERGY).length; $('#power').disabled = !on || !g.canAttach; $('#power').textContent = !cells ? '기력 카드 없음' : m.power > 0 ? `기력 붙이기 (${cells}장)` : '기력 붙였음'; $('#power').classList.toggle('hot', on && g.canAttach); $('#done').disabled = !on; const idle = free && !school && !drag && !m.hand.some(i => places({ i }).length) && !all(m).some(u => g.canTrait(u) || places({ u }).length); $('#done').classList.toggle('hot', idle); if (idle && doneAt !== g.n) { doneAt = g.n; say('할 수 있는 일을 다 했어요. 차례 마치기를 눌러 주세요'); }
    $('#who').textContent = u ? `${topOf(u).name}의 기술` : '';
    bar.replaceChildren(...(u ? movesOf(u) : []).map((a, k) => { if (a.trait) { const b = make('button', 'move trait ' + a.trait); b.append(make('span', 'mn', a.name), make('span', 'md', SAY[a.trait]), make('small', '', a.trait === 'active' && (u.spent === g.n || S(0).spent?.[a.effect] === g.n) ? '이번 차례에 썼어요' : a.effect)); b.disabled = !on || !g.canTrait(u); b.onclick = () => go(() => g.perform(u)); return b; } const b = make('button', 'move' + (a.once ? ' feat' : a.gear ? ' gearmv' : '')), ok = on && g.usable(m, k, u), now = g.shown(u, k), cost = costOf(u, a), orbs = make('span', 'orbs'), same = sure?.u === u && sure.k === k; // 기력은 카드처럼 구슬로, 그 아래에 기술 설명
      orbs.append(...Array.from({ length: cost }, (_, n) => make('i', n < u.en ? '' : 'no'))); orbs.style.setProperty('--orb', TYPES[topOf(u).type].main); const line = make('span', 'mt'); line.append(orbs, make('span', 'mn', a.name)); b.append(line, make('span', 'md', `${now.dmg}`));
      const why = a.once && u.done ? '이미 썼어요' : g.blank(u, k) ? '닿는 칸에 상대가 없어요' : same ? '상대 카드에 끌어다 놓으세요' : now.note, tell = [a.effect, a.once && '한 번만 쓸 수 있다.'].filter(Boolean).join(' '); if (tell) b.append(make('small', '', tell)); if (a.risk) b.append(make('small', 'risk', '대가: ' + a.risk)); if (why) b.append(make('small', 'why', why));
      b.disabled = !ok; b.classList.toggle('armed', same); b.setAttribute('aria-pressed', same); b.setAttribute('aria-label', `${a.name}, 피해 ${now.dmg}, 기력 ${cost}개. ${[tell, a.risk && '대가: ' + a.risk, why].filter(Boolean).join(' ')}`); const tap = b.onclick = () => pickSkill(u, k); b.onpointerdown = ev => grab(ev, { u, k, e: b, tap }); return b; }));
  }
  // 공격은 카드를 상대에게 끌어다 놓아야만 한다(사용자 결정). 기술 단추는 쓸 기술을 고르고 닿는 범위와 피해를 미리 보여 준다
  const canHit = (u, k) => mine() && !ask && g.usable(S(0), k, u), picked = () => armed && S(0).field.includes(armed.u) && canHit(armed.u, armed.k) ? armed : null;
  function skillOf(u) { // 끌어다 놓으면 쓸 기술: 골라 둔 기술, 없으면 지금 쓸 수 있는 가장 센 기술(한 번뿐인 기술과 힘을 모아야 하는 기술은 나중)
    if (picked()?.u === u) return armed.k; const rank = k => g.shown(u, k).dmg - (movesOf(u)[k].once ? 2000 : 0) - (mustWait(u, k) ? 1000 : 0); return movesOf(u).map((_, k) => k).filter(k => canHit(u, k)).sort((x, y) => rank(y) - rank(x))[0] ?? null;
  }
  function pickSkill(u, k) { armed = picked()?.u === u && armed.k === k ? null : { u, k }; chosen = u; look1 = null; draw(); say(armed ? `${movesOf(u)[k].name}: 상대 카드에 끌어다 놓으세요` : hintNow); }
  const say = t => { seen = Date.now(); $('#say').textContent = t; };

  /* ---------- 고르기 ---------- */
  function tapUnit(u, side) {
    if (ask?.kind === 'unit') { if (!ask.list.includes(u)) return openCard(u.stack.at(-1), u, side); ask.got.push(u); ask.list = ask.list.filter(x => x !== u); if (ask.got.length >= ask.n) ask.done(ask.got); else draw(); return; }
    if (!side && S(0).field.includes(u)) { chosen = u; if (armed?.u !== u) armed = null; draw(); } openCard(u.stack.at(-1), u, side);
  }
  async function chooseUnit(list, title, n = 1, cancel = false) {
    if (duo && !cancel && list[0] && all(S(1)).includes(list[0]) && title.startsWith('전투판에')) title = `${S(1).name} 님, ${title}`;
    const before = $('#say').textContent; close($('#card-b')); spread = false; say(n > 1 ? `${title} ${n}장을 누르세요` : `${title}를 누르세요`.replace('회복할 카드를', '체력을 회복할 카드를')); $('#cancel').hidden = !cancel; $('#acts').hidden = $('#who').hidden = true; const big = $('#must'); big.textContent = $('#say').textContent; big.hidden = false; sfx(2);
    try { return await until(done => { ask = { kind: 'unit', list: [...list], n, got: [], done }; draw(); $('#cancel').onclick = () => done([]); }); } finally { ask = null; $('#must').hidden = true; $('#cancel').hidden = true; $('#acts').hidden = $('#who').hidden = false; say(before); draw(); }
  }
  // 두 사람이 한 화면에서 번갈아 할 때: 화면을 가리고 다음 사람에게 넘긴다. 단추를 누르면 그 사람 쪽에서 본 판으로 바뀐다
  async function handOver(who, why) {
    veil = true; draw(); const p = $('#pass'); $('#pass-n').textContent = `${g.s[who].name} 차례예요`; $('#pass-m').textContent = why; p.hidden = false; $('#pass-ok').focus();
    try { await until(done => { $('#pass-ok').onclick = () => done(); }); V = who; veil = false; chosen = armed = known = enter = null; spread = false; for (const e of units.values()) e.off(); units = new Map(); $('#hand').replaceChildren(); dropped = true; measure(); dropped = false; } finally { p.hidden = true; }
  }
  async function chooseFirst(who = 0) {
    if (net && (eye || who !== V)) { say(`${g.s[who].name} 님이 첫 카드를 고르고 있어요`); const [i, k] = await hear(who, 'first'); if (!g.s[who].hand.includes(i) || !isBasic(i) || !(k >= 0 && k < LINE)) apart(); return [i, k]; }
    if (duo) await handOver(who, '첫 카드를 고를 거예요. 상대는 화면을 보지 마세요'); // 첫 카드도 손에서 끌어서 앞줄에 놓는다
    say('왼쪽의 인물 카드를 앞줄 빈칸으로 끌어다 놓으세요. 첫 카드예요'); try { const got = await until(done => { first = done; draw(); }); net?.link.send(['first', ...got]); return got; } finally { first = null; if (duo) { veil = true; draw(); } }
  }
  const pickCards = (list, title, n, deck) => deck ? fromDeck(list, title, n).catch(e => { if (e.stop) throw e; console.error(e); return chooseCard(list, title, n); }) : chooseCard(list, title, n);
  const lookCards = (list, title, deck) => deck ? fromDeck(list, title, 0).catch(e => { if (e.stop) throw e; console.error(e); return look(list, title); }) : look(list, title);
  async function chooseCard(list, title, n) { // 같은 카드는 한 칸에 모아 장수를 적는다
    const d = $('#pick-b'), got = [], kinds = new Map(); for (const i of list) kinds.set(i, (kinds.get(i) || 0) + 1); $('#pick-t').textContent = n > 1 ? `${title} ${n}장` : title;
    $('#pick-m').textContent = n > 1 ? `아직 ${n}장 더 고르세요` : '한 장을 누르세요'; $('#pick-ok').hidden = true;
    const order = [...kinds.keys()].sort((a, b) => !!CARDS[a].effect - !!CARDS[b].effect || CARDS[a].no - CARDS[b].no || CARDS[a].version - CARDS[b].version);
    try { return await until(done => { $('#pick-l').replaceChildren(...order.map(i => { const b = make('button'), t = make('small', '', kinds.get(i) > 1 ? `${CARDS[i].name} ${kinds.get(i)}장` : CARDS[i].name); b.append(face(i), t, make('em', '', hint(i))); b.onclick = () => { if (got.length >= n) return; got.push(i); const rest = kinds.get(i) - got.filter(x => x === i).length; b.classList.add('got'); b.disabled = rest <= 0; if (got.length === n) done(got); else $('#pick-m').textContent = `아직 ${n - got.length}장 더 고르세요`; }; return b; })); d.oncancel = e => e.preventDefault(); must(d); }); } finally { close(d); }
  }
  const hint = i => { const c = CARDS[i]; return c.effect ? c.effect : stageOf(c) ? `${stageOf(c)}진화 · 체력 ${c.hp}` : `체력 ${c.hp}`; };
  async function look(list, title) { const d = $('#pick-b'); $('#pick-t').textContent = title; $('#pick-m').textContent = '다 봤으면 확인을 누르세요'; $('#pick-ok').hidden = false; $('#pick-l').replaceChildren(...list.map(i => { const b = make('div'); b.append(face(i), make('small', '', CARDS[i].name), make('em', '', hint(i))); return b; })); try { await until(done => { $('#pick-ok').onclick = done; d.oncancel = e => { e.preventDefault(); done(); }; must(d); }); } finally { close(d); } }

  // 카드를 판이나 손에서 가져와 관찰한다. 가운데에 그 카드, 옆에 함께 붙은 카드(진화 전, 도구, 겹친 기력)를 늘어놓고, 검은 판에는 카드만 봐서는 알 수 없는 것과 할 수 있는 일만 적는다(사용자 결정)
  let turnView = 0, held = null, now = 0; const flat = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function view(i) { const n = ++turnView, k = $('#viewpic'); k.setAttribute('aria-label', labelOf(CARDS[i])); k.card = i; paintCard(k, i, () => n === turnView && $('#card-b').open); $('#hang').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.i === i)); }
  const gap = (from, to) => { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`; };
  function fetchCard(e) { // e: 가져올 판이나 손의 카드. 가져온 동안 그 자리는 비어 있다
    held = null; if (!e || flat) return; run($('#viewroom'), [{ transform: gap(e, $('#viewcard')) + ' rotateX(38deg)' }, { transform: 'none' }], 460, 'cubic-bezier(.2,.8,.3,1)'); run($('#hang'), [{ opacity: 0, transform: 'translateX(-60px)' }, { opacity: 0, transform: 'translateX(-60px)', offset: .45 }, { opacity: 1, transform: 'none' }], 700); run($('#card-i'), [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], 620); held = e.closest('.unit') || e; held.classList.add('taken'); held.cells?.classList.add('taken'); sfx('pass');
  }
  // 상대가 공격하기 전에 카드를 들어 올려 어떤 기술인지 보여 주고 다시 내려놓는다(사용자 결정). 맞을 카드와 피해도 함께 보인다. 누르면 바로 넘어간다
  async function reveal(u, k, t) {
    const e = units.get(u), box = $('#reveal'), m = movesOf(u)[k]; if (!e || pace.ms < 1) return; threat = { u, k, at: t }; look1 = null; marks(); const pic = $('#rv-pic'); $('#rv-n').textContent = m.name; $('#rv-d').textContent = (([a, b]) => b ? `피해 ${a === b ? a : `${a}~${b}`}` : '')(g.forecast(u, k, t).get(t) || [0, 0]); $('#rv-t').textContent = m.effect || ''; $('#rv-t').hidden = !m.effect;
    box.hidden = false; paintCard(pic, u.stack.at(-1), () => !box.hidden); e.classList.add('taken'); e.cells?.classList.add('taken'); sfx('pass'); const card = $('#rv-card'), at = gap(e.inner, card), note = $('#rv-note'); let skip; const tap = new Promise(f => { skip = f; box.onclick = f; });
    const wait = ms => until(done => { const n = setTimeout(done, ms); tap.then(() => { clearTimeout(n); done(); }); });
    try { if (!flat) card.animate([{ transform: at + ' rotateX(38deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); note.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 560); await wait(m.effect ? 2300 : 1800); note.style.opacity = 0; if (!flat) { card.animate([{ transform: 'none' }, { transform: at + ' rotateX(38deg)' }], { duration: 340, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }); await until(done => setTimeout(done, 340)); } }
    finally { box.hidden = true; note.style.opacity = ''; card.getAnimations().forEach(a => a.cancel()); e.classList.remove('taken'); e.cells?.classList.remove('taken'); threat = null; if (g) marks(); }
  }
  const putDown = () => lower().catch(e => { console.error(e); close($('#card-b')); });
  async function lower() { // 관찰을 끝내면 카드를 원래 자리에 내려놓는다
    const d = $('#card-b'), e = held?.inner || held; if (!d.open || d.matches('.down')) return; if (!e?.isConnected || flat) return close(d); if ($('#viewpic').card !== now) view(now);
    d.classList.add('down'); const v = $('#viewcard'); v.style.setProperty('--rx', '0deg'); v.style.setProperty('--ry', '0deg'); for (const x of ['#hang', '#card-i']) $(x).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    const a = $('#viewroom').animate([{ transform: 'none' }, { transform: gap(e, v) + ' translateY(-46px) rotateX(20deg)', offset: .78, easing: 'ease-in' }, { transform: gap(e, v) + ' rotateX(38deg)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }); await Promise.race([a.finished.catch(() => {}), new Promise(f => setTimeout(f, 600))]); close(d); sfx('pass');
  }
  function returnCard() { const d = $('#card-b'); d.classList.remove('down'); for (const x of ['#hang', '#card-i', '#viewroom']) $(x).getAnimations().forEach(a => a.cancel()); turnView++; if (!held) return; const e = held; held = null; e.classList.remove('taken'); e.cells?.classList.remove('taken'); }
  function besides(i, u) { // 함께 붙은 카드들
    const list = !u ? [] : [...u.stack.slice(0, -1).reverse().map(x => [x, '진화 전']), ...(u.gear == null ? [] : [[u.gear, '도구']])], one = ([x, name]) => { const b = make('button', 'by'); b.i = x; b.append(face(x), make('small', '', name)); b.setAttribute('aria-label', `${name} ${labelOf(CARDS[x])} 보기`); b.onclick = () => view($('#viewpic').card === x ? i : x); return b; }, l = list.map(one);
    if (u?.en) { const b = make('div', 'by orbs'), pile = make('span', 'fan'); b.setAttribute('role', 'img'); b.setAttribute('aria-label', `기력 카드 ${u.en}장`); pile.style.setProperty('--n', u.en); pile.append(...Array.from({ length: u.en }, (_, k) => { const c = face(ENERGY); c.setAttribute('aria-hidden', 'true'); c.style.setProperty('--k', k); return c; })); b.append(pile, make('small', '', '기력')); l.push(b); }
    $('#hang').replaceChildren(...l); $('#hang').hidden = !l.length; $('#card-w').dataset.by = Math.min(3, l.length);
  }
  function openCard(i, u, side = 0) { // 공격과 이동은 끌어서만 하므로 여기에는 단추가 없다
    if (!g) return; if (u && !both2().some(s => all(s).includes(u))) u = null; /* 방금 쓰러져 판에서 사라진 카드 */ const c = CARDS[i], d = $('#card-b'), todo = [], info = $('#card-i'), line = (t, cls) => make('p', cls, t), rows = [], from = u ? units.get(u)?.inner : [...$('#hand').children].find(e => e.i === i); d.setAttribute('aria-label', labelOf(c));
    if (u) {
      const hp = left(u), max = maxOf(u); if (hp !== c.hp || max !== c.hp) rows.push(line(hp < max ? `다쳐서 체력이 ${hp} 남았어요. 다 나으면 ${max}이에요.` : `지금 체력은 ${hp}이에요.`, 'now'));
      if (u.sleep) rows.push(line('잠들어서 공격할 수 없어요.')); if (u.burn) rows.push(line(`차례가 끝날 때 피해 ${u.burn}을 받아요.`)); if (u.tired >= g.n) rows.push(line('지쳐서 이번에는 공격할 수 없어요.')); if (u.ready != null && movesOf(u)[u.ready]) rows.push(line(`힘을 다 모아서 '${movesOf(u)[u.ready].name}' 기술을 쓸 수 있어요.`));
      if (deepIn(S(side), u)) rows.push(line(shifted(u) ? '뒷열에 있어요. 넘는 1칸이 내 앞열이라 여기서는 상대 앞열을 공격해요.' : '뒷열에 있어요. 앞에 카드가 있으면 바로 앞줄 공격을 받지 않아요.'));
      const r = rangeOf(u); if (r?.changed) { const p = line(`지금 공격 범위: ${r.text}.`, 'aimrow'); p.prepend(cellMap(r)); rows.push(p); }
      movesOf(u).forEach((m, k) => { if (m.trait) { if (!side && (u.spent === g.n || S(0).spent?.[m.effect] === g.n)) rows.push(line(`특성 '${m.name}'은 이번 차례에 썼어요.`.replace(/([가-힣])'은/, (_, x) => x + "'" + ((x.charCodeAt(0) - 44032) % 28 ? '은' : '는')))); return; } const s = g.shown(u, k), cost = costOf(u, m), l = [s.dmg !== m.dmg && `피해 ${s.dmg}`, s.note && `함께 맞는 ${s.note}`, cost !== m.cost && `기력 ${cost}개`, m.once && u.done ? '이미 썼어요' : g.blank(u, k) && '닿는 칸에 상대가 없어요'].filter(Boolean); if (l.length) rows.push(line(`${m.name}: 지금은 ${l.join(', ')}`)); });
    }
    if ((c.version === 3 || c.duo) && c.reach) rows.push(line(`${versionName(c)} 기술은 앞줄 어디든 골라 써요.`));
    const later = c.reach && c.version !== 2 ? [1, 3].map(v => [v, CARDS[Object.values(PRINTS[c.base]?.[v] || {})[0]]]).filter(([v, n]) => v > rootOf(c) && n?.reach && (c.version > 3 ? n.reach !== c.reach : n.turned) && (!rootOf(c) || stageOf(n) > 1)).map(([v, n]) => `${versionName(n)}은 '${REACH[n.reach].name}'`) : []; if (later.length) rows.push(line(`진화하면 범위가 바뀌어요. ${later.join(', ')}`)); const forks = branchesOf(c); if (forks.length) rows.push(line(`갈래 진화: ${forks.map(b => b.name).join(', ')} 가운데 하나로 진화할 수 있어요.`)); if (c.quick && !stageOf(c)) rows.push(line('놓은 차례에도 바로 진화할 수 있어요.'));
    if (!u) { if (isHelp(i)) rows.push(line('지원 카드는 한 차례에 한 장만 써요.')); if (isGear(i)) rows.push(line('인물 한 장에 하나씩 붙이고, 쓰러질 때까지 남아요.')); const x = comboOf(i); if (x) rows.push(line(`특수 조합 '${x.title}': 같은 차례에 ${x.names.filter(n => n !== c.name).join(', ')}도 쓰면 ${x.text}`, 'combo')); }
    if (u && !side && mine() && !ask) movesOf(u).forEach((m, k) => { // 지금 쓸 수 있는 특성만 단추로
      if (!m.trait || !g.canTrait(u)) return; const b = make('button', `mv hit trait ${m.trait}`); b.append(make('b', '', m.name), make('span', '', '특성 쓰기')); b.onclick = () => { close(d); go(() => g.perform(u)); }; todo.push(b); });
    const add = (name, fn, ok = true) => { const b = make('button', 'big', name); b.disabled = !ok; b.onclick = () => { close(d); go(fn); }; todo.push(b); }, m = S(0), can = mine() && !ask;
    if (!u && can) {
      if (i === ENERGY) add(g.canAttach ? '붙이기' : '이번 차례에는 이미 붙였어요', feed, g.canAttach);
      else if (isBasic(i)) { if (g.canPlace(i, true)) add('전투판에 놓기', () => g.place(i, true)); if (g.canPlace(i, false)) add('벤치에 놓기', () => g.place(i, false)); if (!g.canPlace(i)) add('빈칸이 없어요', null, false); }
      else if (isGrown(i)) { const t = g.growable(i); add(t.length ? '진화시키기' : whyGrow(i), async () => { const [x] = t.length > 1 ? await chooseUnit(t, '진화시킬 카드', 1, true) : t; if (x) await g.grow(i, x); }, t.length > 0); }
      else if (isGear(i)) { const t = g.gearable(i); add(t.length ? '붙이기' : '붙일 카드가 없어요', async () => { const [x] = t.length > 1 ? await chooseUnit(t, '도구를 붙일 카드', 1, true) : t; if (x) await g.equip(i, x); }, t.length > 0); }
      else add(g.canUse(i) ? '사용하기' : g.spare(i) <= 0 ? '이번 차례에는 더 쓸 수 없어요' : '지금은 쓸 수 없어요', () => g.use(i), g.canUse(i));
    }
    if (first && !u && isBasic(i)) { const b = make('button', 'big', '전투판에 놓기'); b.onclick = () => { close(d); spread = false; first?.([i, 1]); }; todo.push(b); }
    if (u && !side && can) { if (g.canAttach) add('기력 카드 붙이기', () => g.attach(u)); if (m.field.includes(u) && m.stepped) rows.push(line('이번 차례에는 이미 한 번 이동했어요.')); }
    info.replaceChildren(...rows, ...todo); info.hidden = !rows.length && !todo.length; returnCard(); now = i; besides(i, u); open(d); view(i); fetchCard(from);
  }

  async function feed() { const list = all(S(0)), [u] = list.length > 1 ? await chooseUnit(list, '기력을 붙일 카드', 1, true) : list; if (u) await g.attach(u); }

  /* ---------- 차례 ---------- */
  function go(fn) { if (ask) return; if (!act) { if (busy) { next = fn; spread = false; show1(draw)(); } return; } const done = act; act = null; busy = true; spread = false; show1(draw)(); done(fn); }
  /* ---------- 두 기기로 할 때 ---------- */
  // 두 기기가 같은 무작위 수로 같은 판을 저마다 돌린다. 내가 고른 것만 보내고, 상대가 고른 것을 받아 똑같이 따라 한다
  const DEEDS = ['place', 'advance', 'step', 'grow', 'attach', 'equip', 'use', 'retreat', 'attack', 'perform'], seat1 = u => { for (const [n, s] of g.s.entries()) { const f = s.field.indexOf(u), b = s.back.indexOf(u); if (f >= 0) return { s: n, f }; if (b >= 0) return { s: n, b }; } return null; }, unitAt = p => { const s = g.s[p.s]; return (p.f != null ? s?.field[p.f] : s?.back[p.b]) || apart(); };
  const mark = () => { let h = 7; for (const c of JSON.stringify([g.n, g.turn, ...g.s.map(s => [s.deck, s.hand, s.trash, s.points, ...[...s.field, ...s.back].map(u => u && [u.stack, u.hurt, u.en, u.gear, u.sleep])])])) h = h * 31 + c.charCodeAt(0) | 0; return h; }; // 두 판이 같은지 견주는 수
  const apart = () => { throw new Error('두 기기의 판이 달라졌어요'); };
  async function hear(who, ...kinds) { // who번 사람이 한 일을 기다린다. 늦게 구경하러 왔으면 밀린 장면을 빠르게 넘긴다
    if (eye) { const late = net.link.behind > 3; pace.ms = late ? .001 : 1; $('#net').hidden = !late; if (late) $('#net').textContent = '지금 장면까지 빠르게 따라가는 중이에요'; else status(net.link.status); }
    const m = await until(done => net.link.take(done, who)); if (!Array.isArray(m) || !kinds.includes(m[0])) apart(); return m.slice(1); }
  function wire(game) {
    let deep = 0; net.acted = false; const mineSide = s => !eye && game.s.indexOf(s) === V;
    for (const name of DEEDS) { const old = game[name].bind(game); game[name] = async (...a) => { const top = !deep && !eye && game.turn === V; if (top) net.link.send(['do', mark(), name, a.map(x => x && typeof x === 'object' ? seat1(x) : x ?? null)]); deep++; try { const out = await old(...a); if (top) net.acted = out === true; return out; } finally { deep--; } }; }
    const ask2 = (old, kind) => async (side, list, title, n = 1, ...more) => {
      n = Math.min(n, list.length); if (!n || kind === 'unit' && list.length <= n) return old(side, list, title, n, ...more);
      if (mineSide(side)) { const got = await old(side, list, title, n, ...more); net.link.send([kind, ...got.map(x => list.indexOf(x))]); return got; }
      const was = $('#say').textContent; say(`${side.name} 님이 고르고 있어요`); const got = await hear(game.s.indexOf(side), kind); say(was); if (got.length !== n || got.some(k => list[k] === undefined)) apart(); return got.map(k => list[k]); };
    game.pick = ask2(game.pick.bind(game), 'pick'); game.pickUnit = ask2(game.pickUnit.bind(game), 'unit'); const show = game.show.bind(game); game.show = async (side, ...a) => { if (mineSide(side)) return show(side, ...a); };
  }
  async function follow(game) { // 상대의 차례: 상대가 한 일을 받아 그대로 한다
    for (;;) {
      const [h, name, a] = await hear(game.turn, 'do'); if (h !== mark()) apart(); if (name === 'end') return; if (!DEEDS.includes(name) || !Array.isArray(a)) apart(); const l = a.map(x => x && typeof x === 'object' ? unitAt(x) : x);
      if (name === 'attack' && game.usable(game.me, l[0], l[1]) && l[2]) await reveal(l[1], l[0], l[2]); if (await game[name](...l) === true) return; await beat(0);
    }
  }
  async function human(game) {
    if (net && (eye || game.turn !== V)) return follow(game); // 사람의 차례: 공격하거나 차례를 마칠 때까지 하나씩 받아서 한다
    next = null; try {
      for (;;) {
        let fn = next; next = null; if (!fn) { busy = false; fn = await until(done => { act = done; show1(draw)(); if (!game.guided) { game.guided = true; armed = null; say(hintNow = '카드는 끌어서 놓고 옮겨요. 기술을 상대 카드에 끌어다 놓으면 공격해요'); } }); } act = null; busy = true; if (net) net.acted = false; let out;
        try { out = await guard(fn()); } catch (e) { if (e.stop || net) throw e; console.error(e); ask = null; say('그 일은 끝까지 하지 못했어요. 이어서 해 주세요'); } if (out === true) { if (net && !net.acted) net.link.send(['do', mark(), 'end', []]); return; } await beat(0);
      }
    } finally { act = next = null; busy = false; }
  }
  // 마지막 안전장치: 고르기를 기다리는 것도 아닌데 8초 넘게 아무 일도 없으면 그 일을 접고 판을 이어 간다. 두 기기로 할 때는 판이 어긋날 수 있어 쓰지 않는다
  const HUSH = 8000, waits = () => !!(act || ask || first || $('#pass').hidden === false || [...root.querySelectorAll('dialog[open]')].some(d => d.need));
  function guard(work) {
    if (net) return work; let n; seen = Date.now(); const jam = new Promise((_, no) => { unjam = () => no(new Error('멈춘 일을 접었어요')); n = setInterval(() => { const t = Date.now(); if (waits() || document.hidden) seen = t; else if (t - seen > HUSH) no(new Error('오래 멈춰 있어서 건너뛰었어요')); }, 1000); }); return Promise.race([work, jam]).finally(() => { clearInterval(n); unjam = null; });
  }
  async function beat(ms) { seen = Date.now(); if (quit) throw new Quit(); show1(draw)(); if (ms) await sleep(ms * pace.ms); if (quit) throw new Quit(); }

  /* ---------- 움직임 ---------- */
  const pop = (e, text, cls) => { if (!e) return; const p = make('span', 'pop ' + cls, text); e.append(p); setTimeout(() => p.remove(), 1100); };
  const run = (e, frames, ms, easing = 'ease-out') => { try { return e?.animate?.(frames, { duration: ms * pace.ms, easing }); } catch (x) { console.error(x); } };
  const both = (e, ...how) => { if (e) { run(e.cells.firstElementChild, ...how); run(e.inner, ...how); } }; // 뒤에 겹친 기력 카드도 함께 움직인다
  const sparks = createSparks($('#sparks'), { calm: matchMedia('(prefers-reduced-motion:reduce)').matches }), fest = createSparks($('#fest'), { calm: matchMedia('(prefers-reduced-motion:reduce)').matches });
  let blow = null, hitter = null, dealt = new Map(); // hitter: 지금 때리는 카드, dealt: 카드마다 상대에게 준 피해
  const shake = p => run($('#scene'), [{ transform: 'none' }, { transform: `translate(${-7 * p}px,${5 * p}px)` }, { transform: `translate(${6 * p}px,${-4 * p}px)` }, { transform: `translate(${-3 * p}px,${2 * p}px)` }, { transform: 'none' }], 320);
  function shine(kind, u, n, e) { // 불꽃과 소리. 판의 규칙에는 손대지 않는다
    if (kind === 'lunge') { hitter = u; blow = null; } else if (kind === 'use' || kind === 'trait' || kind === 'shell') hitter = null; if (!e || pace.ms < .1) { if (kind === 'hurt') tally(u, n); return; }
    const p = at(e), s = p.w, tint = x => TYPES[topOf(x).type].main;
    if (kind === 'hurt') { tally(u, n); const k = Math.min(1, n / 160); if (blow && blow.by === hitter && blow.on.has(u)) impact(sparks.add, blow.st, p.x, p.y, s, k, sparks.spray, u === blow.main); else sparks.hit(p.x, p.y, s, hitter ? tint(hitter) : '#ff8a4c', k); if (n >= 60) shake(.5 + k); sfx(n >= 90 ? 'heavy' : 'hit'); }
    else if (kind === 'heal') { sparks.heal(p.x, p.y, s); sfx('heal'); } else if (kind === 'charge' || kind === 'focus') sparks.charge(p.x, p.y, s, tint(u)); else if (kind === 'grow') sparks.grow(p.x, p.y, s, tint(u), prizeOf(topOf(u)) > 1); else if (kind === 'trait' || kind === 'gear') sparks.charge(p.x, p.y, s, '#ffd977'); else if (kind === 'down') { sparks.fall(p.x, p.y, s, tint(u)); sfx('ko'); shake(1); }
  }
  let mineOnce = new Set(); // 쓰러져 판에서 사라진 뒤에도 내 카드였는지 알 수 있게 한다
  const tally = (u, n) => { if (hitter && all(S(0)).includes(hitter)) mineOnce.add(hitter); if (hitter && all(S(0)).includes(hitter) !== all(S(0)).includes(u)) dealt.set(hitter, (dealt.get(hitter) || 0) + n); };
  function fx(kind, u, n) {
    const e = units.get(u); shine(kind, u, n, e);
    if (kind === 'hurt') { pop(e, `-${n}`, 'bad'); run(e?.inner, [{ transform: 'none', filter: 'brightness(2)' }, { transform: 'translateX(-9px) rotate(-3deg)' }, { transform: 'translateX(8px) rotate(2deg)' }, { transform: 'none', filter: 'none' }], 420); }
    else if (kind === 'heal') pop(e, `+${n}`, 'good'); else if (kind === 'charge') { pop(e, `기력 +${n}`, 'good'); run(e?.inner, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], 380); sfx('pass'); }
    else if (kind === 'gear') { draw(); pop(e, CARDS[n].name, 'good'); run(e?.inner, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], 480); sfx(2); }
    else if (kind === 'trait') { pop(e, n.name, 'good'); run(e?.inner, [{ filter: 'brightness(1)', transform: 'none' }, { filter: 'brightness(1.7) saturate(1.4)', transform: 'scale(1.07)' }, { filter: 'brightness(1)', transform: 'none' }], 750); sfx(2); }
    else if (kind === 'focus') { pop(e, '힘 모으기', 'good'); run(e?.inner, [{ filter: 'brightness(1)', transform: 'none' }, { filter: 'brightness(1.8)', transform: 'scale(1.08)' }, { filter: 'brightness(1)', transform: 'none' }], 900); sfx(3); }
    else if (kind === 'miss') pop(e, '막음', 'bad'); else if (kind === 'sleep') pop(e, '잠듦', 'bad'); else if (kind === 'wake') pop(e, '깨어남', 'good'); else if (kind === 'draw' || kind === 'place' || kind === 'swap') sfx('pass');
    else if (kind === 'lunge') { // 방식마다 카드의 몸짓과 날아가는 것이 다르다(strike.js)
      const me = S(e?.side ? 1 : 0), from = spot(e?.side ? 1 : 0, seatOf(me, u)), to = spot(e?.side ? 0 : 1, seatOf(g.of(me), n.to)), dx = to.x - from.x, dy = to.y - from.y, st = styleOf(topOf(u), n, n.way), T = windUp(n), tier = st.tier, far = Math.hypot(dx, dy) || 1, X = dx / far, Y = dy / far, h = 40 + tier * 14; if (e) e.style.zIndex = e.cells.style.zIndex = 9; blow = { st, by: u, main: n.to, on: new Set(n.all || [n.to]) };
      if (e && pace.ms >= .1) { const tos = [...blow.on].map(t => units.get(t)).filter(Boolean).map(at); if (tos.length) { const id = round, { W, H } = sparks.size; launch(sparks.add, st, at(e), tos, T / 1000 * pace.ms, { W, H, sound: (k, t) => setTimeout(() => { if (!quit && !root.hidden && id === round) sfx(k); }, t * 1000) }); } }
      const move = (x, y, z, more = '') => `translate3d(${x}px,${y}px,${z}px) ${more}`, hit = Math.min(.8, T / (T + 380)), tilt = st.curve & 1 ? 1 : -1, frames = st.near ? {
        slash: [move(-X * 20, -Y * 20, h, `rotate(${-10 * tilt}deg) scale(1.06)`), move(dx * .72, dy * .72, h + 30, `rotate(${(8 + tier * 5) * tilt}deg) scale(${1.1 + tier * .04})`)], claw: [move(-X * 26, -Y * 26, h + 20, 'scale(1.1)'), move(dx * .76, dy * .76, h + 40, `rotate(${-14 * tilt}deg) scale(1.16)`)], punch: [move(-X * (26 + tier * 10), -Y * (26 + tier * 10), 20, 'scale(.94)'), move(dx * .8, dy * .8, h + 20, 'scale(1.2)')], ram: [move(-X * (40 + tier * 12), -Y * (40 + tier * 12), 10, `rotate(${3 * tilt}deg)`), move(dx * .86, dy * .86, 30, `scale(${1.08 + tier * .05})`)]
      }[st.kind] : [[move(-X * 14, -Y * 14, h, `scale(${1.05 + tier * .03})`), move(-X * (18 + tier * 8), -Y * (18 + tier * 8), h, 'scale(1.04)')], [move(0, -16, h + 20, `rotate(${5 * tilt}deg) scale(1.08)`), move(X * 18, Y * 18, h, `rotate(${-5 * tilt}deg) scale(1.05)`)], [move(0, -24 - tier * 8, h + 30, `scale(${1.08 + tier * .04})`), move(0, -18 - tier * 8, h + 30, `scale(${1.1 + tier * .04})`)], [move(0, -10, h, `rotateY(${180 + 180 * (tier > 1)}deg) scale(1.08)`), move(0, -10, h, `rotateY(360deg) scale(1.06)`)]][st.pose];
      both(e, [{ transform: 'none' }, { transform: frames[0], offset: hit * (st.near ? .62 : .5), easing: st.near ? 'cubic-bezier(.6,0,.9,.4)' : 'ease-in-out' }, { transform: frames[1], offset: hit }, { transform: 'none' }], T + 380, 'ease-in-out'); if (n.once) banner(n.name, '위업 기술', 1250);
    }
    else if (kind === 'grow') { draw(); run(e?.inner, [{ transform: 'rotateY(0) scale(1)', filter: 'brightness(3)' }, { transform: 'rotateY(180deg) scale(1.3)', filter: 'brightness(2.4)', offset: .5 }, { transform: 'rotateY(360deg) scale(1)', filter: 'brightness(1)' }], 1000, 'ease-in-out'); if (topOf(u).turned) pop(e, '범위 바뀜', 'good'); sfx(prizeOf(topOf(u)) > 1 ? 4 : 3); }
    else if (kind === 'lock') { draw(); pop(e, '조준', 'bad'); sfx(2); }
    else if (kind === 'shell') { // 가느다란 탄이 쏜 사람 쪽에서 날아와 꽂힌다
      const side = n.side ^ V, to = at(e || $(`.seat[data-side="${side}"][data-k="${n.k}"]`)), w = root.clientWidth, h = root.clientHeight, from = { x: w / 2 + (to.x < w / 2 ? 1 : -1) * w * .2, y: side ? h + 90 : -90 }, a = Math.atan2(to.y - from.y, to.x - from.x), s = make('span', 'shell'), boom = make('span', 'boom'), end = () => { stops.delete(end); s.remove(); boom.remove(); }; stops.add(end); root.append(s, boom); boom.style.left = to.x + 'px'; boom.style.top = to.y + 'px';
      s.animate([{ transform: `translate(${from.x}px,${from.y}px) rotate(${a}rad)` }, { transform: `translate(${to.x}px,${to.y}px) rotate(${a}rad)` }], { duration: Math.max(1, 460 * pace.ms), easing: 'ease-in', fill: 'both' }); sfx('tear');
      boom.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.1)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(.7)', offset: .25 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.6)' }], { duration: Math.max(1, 620 * pace.ms), delay: 440 * pace.ms, fill: 'both' }); setTimeout(end, 1100 * pace.ms + 100); setTimeout(() => { s.remove(); if (!quit && !root.hidden) { sfx(4); run($('#scene'), [{ transform: 'none' }, { transform: 'translate(-9px,6px)' }, { transform: 'translate(8px,-5px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'none' }], 380); } }, 460 * pace.ms);
    }
    else if (kind === 'down') { pop(e, `${n}점`, 'bad'); both(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(30px) rotate(14deg) scale(.7)', opacity: 0 }], 900, 'ease-in'); }
    else if (kind === 'combo') { banner(n.title, `특수 조합: ${n.names.join(' + ')}`, 1900); run($('#table'), [{ filter: 'none' }, { filter: 'hue-rotate(70deg) saturate(1.8)', offset: .3 }, { filter: 'none' }], 1500); sfx(4); }
    else if (kind === 'use') { const w = $('#used'); w.replaceChildren(face(n)); run(w, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .2 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.8)' }], 1250); sfx(2); }
  }
  function banner(text, small = '', ms = 1000) { const b = $('#flag'); b.replaceChildren(make('small', '', small), make('b', '', text)); run(b, [{ opacity: 0, transform: 'translate(-60%,-50%)' }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .25 }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .75 }, { opacity: 0, transform: 'translate(-40%,-50%)' }], ms); }
  // 3D 엽전. 3D를 쓸 수 없는 기기에서는 글자가 적힌 납작한 동전이 돈다
  let penny; const mint = () => { if (penny === undefined) try { penny = createCoin($('#coin canvas')); } catch { penny = null; $('#coin').classList.add('flat'); } return penny; };
  async function coin(ok) {
    const c = $('#coin'), flat = c.querySelector('span'), note = c.lastElementChild; c.hidden = false; flat.textContent = ok ? '앞' : '뒤'; note.textContent = ''; sfx('pass');
    if (mint()) await until(done => penny.flip(ok, 1900 * pace.ms, n => sfx(n > 1 ? 1 : 'pass')).then(done)).finally(() => { if (quit) c.hidden = true; });
    else { run(flat, [{ transform: 'translateY(0) rotateX(0)' }, { transform: 'translateY(-90px) rotateX(900deg)', offset: .5 }, { transform: 'translateY(0) rotateX(1800deg)' }], 850, 'ease-in-out'); await sleep(880 * pace.ms); }
    note.textContent = ok ? '앞면이에요!' : '뒷면이에요'; await sleep(850 * pace.ms); c.hidden = true; if (quit) throw new Quit();
  }

  const show1 = fn => (...a) => { try { return fn(...a); } catch (e) { if (e.stop) throw e; console.error(e); } };
  const ui = { guard, reveal: extra(reveal, 6000), pick: pickCards, first: chooseFirst, draw: extra((side, l) => drawCards(side ^ V, l), 6000), mix: extra(side => mix(side ^ V), 5000), pickUnit: (l, t, n) => chooseUnit(l, t, n), show: lookCards, coin: extra(coin, 6000), fx: show1(fx), say, beat, async turn(who) { if (duo) { await handOver(who, '상대는 화면을 보지 마세요'); banner(`${g.s[who].name} 차례`); return say(`${g.s[who].name} 차례예요`); } banner(eye ? `${g.s[who].name} 차례` : who ^ V ? '상대 차례' : '내 차례'); if (eye) say(`${g.s[who].name} 님의 차례예요`); else if (who === V) say('내 차례예요'); else if (net) say(`${g.s[who].name} 님의 차례예요. 카드를 내는 동안 기다려 주세요`); } };
  const over = (title, text, won, again = true, pay = false) => { school?.stop(); // pay: 한 사람이 끝까지 겨룬 판이면 엽전을 받는다
    $('#over-p').hidden = true; if (pay) root.dispatchEvent(new CustomEvent('pay', { detail: { won, net: !!net, short: !!g && g.goal < 7, foe: g ? S(1).points : 0, turns: g ? g.n : 0 } })); $('#over-b').className = won ? 'win' : 'lose'; { const best = [...dealt].filter(([u]) => duo || eye || all(S(0)).includes(u) || mineOnce.has(u)).sort((a, b) => b[1] - a[1])[0], b = $('#over-c'); b.hidden = !best; if (best) b.replaceChildren(face(best[0].stack.at(-1)), make('small', '', `가장 많이 때린 카드 ${topOf(best[0]).name}`)); } $('#over-t').textContent = title; $('#over-m').textContent = text; $('#again').hidden = !again; $('#again').disabled = false; sfx(won ? 4 : 1); root.dispatchEvent(new CustomEvent('result', { detail: won })); must($('#over-b')); if (won) fest.party(); };
  // friend: 같은 기기에서 함께 하는 사람 이름. 없으면 컴퓨터와 한다. online: 두 기기로 할 때 { link, side, seed }. side는 내 번호이고 a, b는 0번과 1번의 덱
  async function start(a, b, { level = 1, name = '나', friend = '', online = null, sharp = false, home = '', lesson = null } = {}) { // sharp: 컴퓨터의 운을 깎지 않는다, home: 끝난 뒤 돌아가는 단추의 이름
    root.dispatchEvent(new Event('fight')); last = [a, b, { level, name, friend, online, sharp, home, lesson }]; school?.stop(); school = null; quit = false; net = online; V = net ? net.side : 0; duo = !!friend && !net; eye = !!net?.eye; veil = duo || eye; if (eye) pace.ms = 1; root.classList.toggle('eye', eye); $('#over-home').textContent = net?.room ? '방으로' : home || '로비로'; $('#quit').textContent = eye ? '관전 그만' : '그만두기'; $('#quit-t').textContent = eye ? '구경을 그만둘까요?' : '대전을 그만둘까요?'; $('#quit-b p').textContent = eye ? '방에는 그대로 남아요.' : net ? '내가 진 것이 돼요.' : '지금 판은 저장되지 않아요.'; $('#pass').hidden = true; const id = ++round; for (const e of units.values()) e.off(); units = new Map(); chosen = armed = threat = first = known = enter = null; hitter = null; dealt = new Map(); mineOnce = new Set(); act = ask = next = null; busy = false; sparks.stop(); fest.stop(); spread = false; $('#hand').replaceChildren(); $('#acts').replaceChildren(); $('#net').hidden = true; close($('#over-b')); root.hidden = false; g = null; say('카드를 꺼내는 중이에요');
    if (net) { wake(); net.over = false; net.link.onstatus = status; status(net.link.status); if (quit) return; }
    const list = d => Array.isArray(d) ? d : allOf(d), kinds = [...new Set([...list(a), ...list(b)])]; await Promise.race([Promise.all(kinds.map(i => ready(CARDS[i]).catch(() => {}))), sleep(9000)]); if (quit || id !== round) return;
    const game = new Game([list(a), list(b)], [name, friend || `컴퓨터 · ${b.name}`], ui, { level, bots: duo || net ? [] : [1], ...(!duo && !net && !sharp && { luck: [, UNLUCKY] }), ...(net && { random: seeded(net.seed) }) }); g = game; if (net) wire(game); if (lesson) (school = lesson).begin(game, { root, say, unit: u => units.get(u), seat: (side, k) => $(`.seat[data-side="${side}"][data-k="${k}"]`), held: i => [...$('#hand').children].find(e => e.i === i), state: () => root.querySelector('dialog[open]') || ask || drag || !$('#coin').hidden ? 'busy' : first ? 'first' : act ? 'ready' : g?.turn === 1 && $('#reveal').hidden ? 'foe' : 'busy' }); measure();
    try {
      const won = await game.play(human), me = won === V, who = /^\d/.test(game.why); if (net) { net.over = true; net.link.done?.(); } draw();
      if (eye) { pace.ms = 1; return over(`${game.s[won].name} 승리!`, `${who ? `${game.s[won].name}: ` : ''}${game.why}. ${game.s[won].points} 대 ${game.s[1 - won].points}`, true, false); }
      over(duo ? `${game.s[won].name} 승리!` : me ? '이겼어요!' : '졌어요', `${who ? (duo || net && !me ? `${game.s[won].name}: ` : me ? '내가 ' : '컴퓨터가 ') : ''}${game.why}. ${duo ? `${game.s[won].points} 대 ${game.s[1 - won].points}` : `${S(0).points} 대 ${S(1).points}`}`, duo || me, !lesson && !net?.room && net?.link.status !== 'gone', !duo);
    } catch (e) { if (!(e instanceof Quit)) { if (net && !quit) { net.over = true; net.link.close(); over('대전이 멈췄어요', net.room ? '두 기기의 판이 달라져서 이어 갈 수 없어요. 방으로 돌아가 다시 시작해 주세요' : '두 기기의 판이 달라져서 이어 갈 수 없어요. 방을 다시 만들어 주세요', false, false); } else if (!quit) over('대전에 문제가 생겼어요', '이 판은 이어 갈 수 없어요. 한 판 더를 누르면 바로 새로 시작해요', false); console.error(e); } }
  }
  // 두 기기로 하는 동안 휴대폰 화면이 저절로 꺼져 연결이 끊기지 않게 한다
  let lamp = null; async function wake() { try { if (net && !document.hidden && (!lamp || lamp.released)) lamp = await navigator.wakeLock?.request('screen'); if (!net) lamp?.release(); } catch {} } document.addEventListener('visibilitychange', () => { if (net) wake(); });
  function status(s) { // 상대와 이어져 있는지 알려 준다
    if (!net) return; const b = $('#net'), T = { off: '인터넷이 끊겼어요. 다시 이어지기를 기다려요', lost: '상대의 연결이 끊겼어요. 돌아오기를 기다려요', cut: '방과 연결이 끊겼어요. 다시 잇는 중이에요' }; b.hidden = !T[s]; b.textContent = T[s] || ''; if (s !== 'gone') return;
    if (net.over) { $('#again').hidden = true; $('#over-m').textContent += eye || net.link.why === 'room' ? '' : ' 상대가 방을 나갔어요.'; return; } net.over = quit = true; for (const f of [...stops]) f(); stops.clear(); act = ask = first = null; root.querySelectorAll('dialog').forEach(d => close(d)); { pace.ms = 1; const { why, lose } = net.link; if (why === 'room') over('대전이 끝났어요', '방이 닫혀서 이 판은 여기까지예요', false, false); else if (eye) over(g?.s[1 - lose] ? `${g.s[1 - lose].name} 승리!` : '대전이 끝났어요', '상대가 대전을 그만두었어요', true, false); else over('이겼어요!', '상대가 대전을 그만두었어요', true, false, true); }
  }
  async function again() { // 두 기기로 할 때는 둘 다 눌러야 다시 시작한다
    if (!net) return start(...last); const m = net, id = round, n = Math.floor(Math.random() * 2 ** 31); $('#again').disabled = true; $('#over-m').textContent = '상대도 한 판 더를 누르면 시작해요'; m.link.send(['again', n]); const [, k] = await new Promise(f => m.link.take(f)); if (id !== round || net !== m || root.hidden) return; m.seed = n ^ k; start(...last);
  }
  function leave() { quit = true; school?.stop(); school = null; if (eye) pace.ms = 1; eye = false; if (net) { const l = net.link; net.over = true; net = null; l.close(); lamp?.release().catch(() => {}); lamp = null; } for (const s of [...stops]) s(); stops.clear(); act = ask = first = next = null; busy = false; root.querySelectorAll('dialog').forEach(d => close(d)); g = null; root.hidden = true; onLeave?.(); }
  const back = drawBack(); root.querySelectorAll('.seat[data-k=deck] canvas').forEach(k => { k.width = 240; k.height = 336; k.getContext('2d').drawImage(back, 0, 0, 240, 336); });
  $('#peek').onclick = () => unfold(true); $('#fold').onclick = () => unfold(false); addEventListener('keydown', e => { if (e.key === 'Escape' && spread && !root.querySelector('dialog[open]')) unfold(false); });
  $('#power').onclick = () => go(feed);
  $('#done').onclick = () => (!school || school.passed('end')) && go(async () => { say('차례를 마쳤어요'); return true; });
  $('#quit').onclick = () => open($('#quit-b')); $('#quit-no').onclick = () => close($('#quit-b')); $('#quit-yes').onclick = $('#over-home').onclick = leave; $('#again').onclick = again;
  $('#card-b').addEventListener('click', e => { if (['card-b', 'card-w', 'viewroom', 'hang'].includes(e.target.id) || e.target.closest('.close')) putDown(); }); $('#card-b').addEventListener('cancel', e => { e.preventDefault(); putDown(); }); $('#card-b').addEventListener('close', returnCard); tilting($('#viewcard'));
  $('#over-b').addEventListener('cancel', e => e.preventDefault()); new ResizeObserver(() => { if (!root.hidden) measure(); }).observe($('#field'));
  return { start, leave, pace, run: go, put: v => first?.(v), // run과 put은 검사할 때만 쓴다
    get game() { return g; }, get side() { return V; }, get eye() { return eye; }, get waiting() { return !!act; }, get asking() { return ask; }, fx, get penny() { return mint(); }, get placing() { return !!first; }, state, rescue };
}
