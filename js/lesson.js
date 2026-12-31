// 튜토리얼: 정해진 카드로 하는 짧은 연습 대전과 로비 둘러보기. 한 번에 한 가지만 시키고, 시킨 것만 할 수 있어 길을 잃지 않는다
import { CARDS, ENERGY, stageOf } from './cards.js';
import { DECKS, allOf } from './decks.js';
import { LINE, all, row, topOf } from './battle-rules.js';

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const find = (name, version = 0) => CARDS.findIndex(c => c.name === name && c.version === version);

// 말풍선, 테두리, 끌어 보이는 손가락. where: { from, to } 화면의 요소를 돌려주는 함수
export function createGuide() {
  const box = make('div'), n = make('small'), t = make('b'), p = make('p'), b = make('button', 'big'), x = make('button', 'gd-x', '그만 보기'), rings = [make('i', 'gd-ring'), make('i', 'gd-ring')], hand = make('span', 'gd-hand'); box.id = 'guide'; box.setAttribute('role', 'status'); box.hidden = hand.hidden = true; rings.forEach(r => { r.hidden = true; });
  hand.innerHTML = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 30V9a5 5 0 0 1 10 0v15l11 3q6 2 5 8l-2 12q-1 7-8 7H22q-5 0-8-4L5 38q-3-4 1-6 3-2 6 1z" fill="#fff" stroke="#3a241a" stroke-width="3" stroke-linejoin="round"/></svg>'; hand.setAttribute('aria-hidden', 'true');
  const row1 = make('div', 'gd-row'); row1.append(x, b); box.append(n, t, p, row1); document.body.append(...rings, hand, box);
  let now = null, was = '', move = null; const rect = e => { // 접힌 손 카드는 서로 겹쳐 있어, 눈에 보이고 잡을 수 있는 데만 가리킨다
    const r = e?.getBoundingClientRect?.(); if (!r || !r.width) return null; const next = e.matches('#hand:not(.open)>.held') && e.nextElementSibling?.getBoundingClientRect(), left = Math.max(0, r.left), top = r.top, right = Math.min(innerWidth, r.right), bottom = next ? Math.max(top + 20, Math.min(r.bottom, next.top)) : r.bottom; return { left, top, right, bottom, width: right - left, height: bottom - top }; };
  const over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  function lay() { // 가리키는 것을 가장 덜 가리는 자리에 말풍선을 둔다
    if (!now) return; const from = rect(now.from?.()), to = rect(now.to?.()), key = [from, to].map(r => r ? [r.left, r.top, r.width].map(Math.round).join() : '-').join('|') + innerWidth + innerHeight + now.t; if (key === was) return; was = key;
    [from, to].forEach((r, k) => { const e = rings[k]; e.hidden = !r; if (r) Object.assign(e.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); });
    const w = box.offsetWidth, h = box.offsetHeight, W = innerWidth, H = innerHeight, g = 12, mid = (W - w) / 2, spots = [[mid, 64], [mid, H - h - g], [mid, (H - h) / 2], [W - w - g, 64], [W - w - g, (H - h) / 2], [g, 64], [g, H - h - g], [W - w - g, H - h - g]], way = from && to && { left: Math.min(from.left, to.left), right: Math.max(from.right, to.right), top: Math.min(from.top, to.top), bottom: Math.max(from.bottom, to.bottom) };
    const also = rect(now.also?.()), cost = ([l, y]) => { const r = { left: l, top: y, right: l + w, bottom: y + h }; return [from, to, also].reduce((s, q) => s + (q ? over(r, q) * 9 : 0), 0) + (way ? over(r, way) : 0); }, best = spots.map((s, k) => [cost(s) + k * 40, s]).sort((a, b) => a[0] - b[0])[0][1]; box.style.left = Math.max(6, best[0]) + 'px'; box.style.top = Math.max(6, best[1]) + 'px';
    move?.cancel(); move = null; hand.hidden = !(from && to && now.drag); if (!hand.hidden) { const at = r => `translate(${r.left + r.width / 2 - 14}px,${r.top + r.height / 2 - 6}px)`; move = hand.animate([{ transform: at(from) + ' scale(1.15)', opacity: 0 }, { transform: at(from) + ' scale(1)', opacity: 1, offset: .15 }, { transform: at(to) + ' scale(1)', opacity: 1, offset: .75 }, { transform: at(to) + ' scale(1.15)', opacity: 0 }], { duration: 2100, iterations: Infinity, easing: 'ease-in-out' }); }
  }
  setInterval(lay, 120); addEventListener('resize', () => { was = ''; });
  const hide = () => { if (!now) return; now = null; was = ''; box.hidden = hand.hidden = true; rings.forEach(r => { r.hidden = true; }); move?.cancel(); move = null; };
  return { hide, rect, get step() { return now; },
    show(s) { if (now === s) return; now = s; was = ''; n.textContent = s.n || ''; n.hidden = !s.n; t.textContent = s.t; p.textContent = s.p || ''; p.hidden = !s.p; b.hidden = !s.go; b.textContent = s.go || ''; b.onclick = () => s.next?.(); x.hidden = !s.stop; x.onclick = () => s.stop?.(); box.hidden = false; lay(); if (s.go) b.focus({ preventScroll: true }); },
    tour(list, done = () => {}) { const go = k => { if (k >= list.length) { hide(); return done(); } this.show({ ...list[k], n: `${k + 1} / ${list.length}`, go: k === list.length - 1 ? '시작하기' : '다음', next: () => go(k + 1), stop: k === list.length - 1 ? null : () => { hide(); done(); } }); }; go(0); } };
}

const KING = find('단군왕검'), KING2 = find('단군왕검', 1), WING = find('라이트 형제'), RICE = find('주먹밥'), FOE = find('병사(칼)');
// 손과 덱의 차례. 처음 다섯 장 뒤로는 차례마다 한 장씩 뽑는 카드
const MINE = [KING, ENERGY, ENERGY, RICE, KING2, WING, ENERGY, ENERGY], THEIRS = [FOE, ENERGY, ENERGY, ENERGY, ENERGY, FOE, ENERGY, ENERGY];
export const lessonDecks = () => { const a = allOf(DECKS.find(d => d.id === 'd-start')), b = [...Array(20).fill(FOE), ...Array(40).fill(ENERGY)]; a.name = '시작 덱'; b.name = '연습 상대'; return [a, b]; };

// 대전 화면(battle.js)이 부른다. kit: { root, unit, seat, held, say, state() }
export function createLesson(guide) {
  let g = null, kit = null, at = 0, dry = null, deep = 0, timer = 0, steps = [];
  const me = () => g.s[0], king = () => all(me()).find(u => topOf(u).name === '단군왕검'), foes = () => row(g.s[1]), hit = u => { const k = topOf(u).moves.findIndex((_, k) => g.usable(me(), k, u)); return k < 0 ? null : g.targets(g.s[1], u, k)[0]; };
  const good = (u, k) => { const f = me().field, n = f.indexOf(u), t = f[k]; f[k] = u; f[n] = t; try { return !!hit(u); } finally { f[n] = u; f[k] = t; } }, kingEl = () => kit.unit(king()), foeEl = () => kit.unit(king() && hit(king()) || foes()[0]), cell = () => { const u = king(), k = u && g.steps(u).find(k => good(u, k)); return k == null ? null : kit.seat(0, k); };
  const plan = () => [
    { t: '카드 대전을 배워 볼까요?', p: '상대 카드를 쓰러뜨려 점수를 모으는 놀이예요. 직접 해 보면 4분이면 배워요.', go: '시작하기' },
    { do: 'first', t: '첫 카드를 놓아요', p: '왼쪽 손에 든 단군왕검 카드를 잡아서, 빛나는 칸까지 끌어다 놓으세요.', from: () => kit.held(KING), to: () => kit.seat(0, 1) },
    { do: 'place', ok: i => i === WING, t: '벤치에도 한 장 놓아요', p: '라이트 형제 카드를 벤치로 끌어다 놓으세요. 벤치는 다음에 싸울 카드가 기다리는 자리예요.', from: () => kit.held(WING), to: () => kit.seat(0, 6), line: false },
    { do: 'attach', ok: u => u === king(), t: '기력을 붙여요', p: '기술을 쓰려면 기력이 필요해요. 기력 카드를 단군왕검 위에 끌어다 놓으세요. 한 차례에 한 장만 붙일 수 있어요.', from: () => kit.held(ENERGY), to: kingEl },
    { do: 'end', t: '차례를 마쳐요', p: '맨 처음 차례에는 공격할 수 없어요. 차례 마치기를 누르세요.', to: () => kit.root.querySelector('#done') },
    { t: '이건 진화 카드예요', p: '왼쪽 위 작은 그림이 이전 단계예요. 그래서 빈칸에는 못 놓고, 내 단군왕검 위에만 놓을 수 있어요.', go: '다음', to: () => kit.held(KING2), also: kingEl },
    { t: '놓은 차례에는 진화할 수 없어요', p: '단군왕검은 지난 차례에 놓았으니 이제 진화할 수 있어요. 자기 첫 차례에도 진화할 수 없어요.', go: '알겠어요', to: kingEl },
    { do: 'grow', t: '카드를 진화시켜요', p: '활약 카드를 단군왕검 위에 끌어다 놓으세요. 체력이 늘고 기술이 세져요.', from: () => kit.held(KING2), to: kingEl },
    { t: '진화는 한 차례에 한 번이에요', p: '방금 진화한 카드는 다음 내 차례에 위업으로 또 진화할 수 있어요. 다른 카드는 이번 차례에도 진화할 수 있어요. 받은 피해와 붙인 기력은 그대로 남아요.', go: '알겠어요', to: kingEl },
    { do: 'use', ok: i => i === RICE, t: '아이템을 써요', p: '주먹밥을 판 가운데로 끌어다 놓으세요. 다친 카드를 회복하고 기력 카드도 한 장 가져와요. 아이템은 몇 장이든 쓸 수 있어요.', from: () => kit.held(RICE), to: kingEl },
    { t: '카드마다 쓰는 횟수가 달라요', p: '아이템과 도구는 한 차례에 몇 장이든 써요. 지원과 장소는 한 장씩만 써요. 도구는 인물 한 장에 하나만 붙어요.', go: '알겠어요' },
    { do: 'attach', ok: u => u === king(), t: '기력을 한 장 더 붙여요', p: '단군왕검의 첫 번째 기술에는 기력이 2개 필요해요.', from: () => kit.held(ENERGY), to: kingEl },
    { t: '공격 범위를 보세요', p: '카드마다 때릴 수 있는 칸이 달라요. 화살표가 가리키는 칸이 지금 닿는 곳이에요. 단군왕검은 바로 앞 카드를 때려요.', go: '알겠어요', from: kingEl, to: foeEl },
    { do: 'attack', t: '이제 공격해요!', p: '단군왕검을 잡아서 상대 카드 위에 놓으세요. 올려놓으면 입힐 피해가 빨간 숫자로 보여요. 공격하면 내 차례가 끝나요.', from: kingEl, to: foeEl },
    { t: '1점을 얻었어요!', p: '상대 카드를 쓰러뜨리면 점수를 얻어요. 7점을 먼저 모으거나, 상대 카드를 모두 쓰러뜨리면 이겨요. 위업은 2점, 합심은 3점이에요. 30장 빠른 대전은 4점이면 이겨요.', go: '다음', to: () => kit.root.querySelector('#mybar .pts') },
    { do: 'step', ok: (u, k) => u === king() && good(u, k), t: '자리를 옮겨요', p: '남은 상대가 바로 앞에 없어서 닿지 않아요. 단군왕검을 빛나는 옆 칸으로 끌어서 옮기세요. 한 차례에 한 번 할 수 있고 기력은 안 들어요.', from: kingEl, to: cell, also: foeEl },
    { do: 'attack', t: '마지막 공격이에요', p: '이제 닿아요. 단군왕검을 상대 카드 위에 놓아 끝내세요!', from: kingEl, to: foeEl }];
  const step = () => steps[at], next = () => { at++; guide.hide(); }, WHY = '지금은 손가락이 알려 주는 것을 따라 해 보세요';
  function tick() {
    if (!g) return; const s = step(), mode = kit.state(); if (!s || mode === 'busy') return guide.hide();
    if (mode === 'foe') return guide.show(wait1); if (mode === 'ready' && s.do === 'first' || mode === 'first' && s.do && s.do !== 'first') return guide.hide(); guide.show(s);
  }
  const wait1 = { t: '상대 차례예요', p: '상대가 무엇을 하는지 보고 있으면 돼요.' };
  const may = (name, ...a) => { const s = step(); return !!s && s.do === name && (!s.ok || s.ok(...a)) && (name !== 'place' || a[1] === s.line); };
  async function foeTurn() { // 연습 상대가 하는 일은 정해져 있다: 한 장 더 놓고, 기력을 붙여 한 번 때린다
    const m = g.me, u = m.field[1]; await g.beat(900); if (g.n === 2) await g.place(FOE, true, 0); if (g.canAttach && row(m)[0]) await g.attach(u || row(m)[0]); await g.beat(500);
    const t = g.n === 2 && u && g.usable(m, 0, u) && g.targets(g.foe, u, 0)[0]; if (t) { await g.ui.reveal?.(u, 0, t); await g.attack(0, u, t); } else { g.say(`${m.name}: 차례를 마쳤어요`); await g.beat(900); }
  }
  return {
    WHY, may, get at() { return at; }, get step() { return step(); },
    begin(game, k) {
      g = game; kit = k; at = deep = 0; dry = null; steps = plan(); const acts = steps.filter(s => s.do); steps.forEach(s => { s.drag = !!s.do; if (s.do) s.n = `${acts.indexOf(s) + 1} / ${acts.length}`; else s.next = next; }); g.first = g.turn = 0;
      const sort = (s, want) => { const d = s.deck, top = []; for (const i of want) { const n = d.indexOf(i); if (n >= 0) top.push(...d.splice(n, 1)); } d.unshift(...top); }, mix = g.mix.bind(g);
      g.mix = async s => { await mix(s); if (s === me()) sort(s, [ENERGY, ENERGY]); };
      g.setup = async () => { sort(g.s[0], MINE); sort(g.s[1], THEIRS); await g.beat(300); await Promise.all(g.s.map(s => g.draw(s, 5))); for (const s of [g.s[1], g.s[0]]) { const [i, n] = s === me() ? await g.ui.first(0) : [FOE, 1]; s.hand.splice(s.hand.indexOf(i), 1); s.field[n] = g.newUnit(i); g.fx('place', s.field[n]); await g.beat(400); } next(); g.say('내가 먼저 시작해요'); await g.beat(700); };
      g.think = foeTurn;
      for (const name of ['place', 'advance', 'step', 'grow', 'attach', 'equip', 'use', 'retreat', 'attack', 'perform']) { const old = g[name].bind(g); g[name] = (...a) => {
        if (dry) { dry.ok ||= may(name, ...a); return; } if (deep || g.turn !== 0) return old(...a); if (!may(name, ...a)) { kit.say(WHY); return Promise.resolve(); }
        deep++; const now = at; return old(...a).then(out => { if (at === now) next(); return out; }).finally(() => { deep--; }); }; }
      clearInterval(timer); timer = setInterval(tick, 150);
    },
    test(fn) { dry = { ok: false }; try { fn(); return dry.ok; } catch { return false; } finally { dry = null; } }, // 이 자리에 놓으면 지금 배울 일이 되는지
    passed(name) { if (may(name)) { next(); return true; } kit.say(WHY); return false; },
    stop() { clearInterval(timer); g = null; guide.hide(); }
  };
}
