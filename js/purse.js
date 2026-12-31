// 엽전과 한지 조각: 대전하면 엽전을 받아 카드팩을 사고, 겹친 카드는 한지 조각이 되어 원하는 카드를 만드는 데 쓴다
import { CARDS, BASE, PRINTS } from './cards.js';
import { START as START_PACK } from './packs.js';

export const START = 500, FULL = 4, WAIT = 10; // 처음 받는 엽전, 한 카드를 모으는 장수, 위업이 안 나올 수 있는 가장 긴 팩 수
export const SHORT = .6, PAY = { ai: { win: 500, lose: 200 }, net: { win: 700, lose: 300 }, first: 300 };
const PRICE = { all: 100, moon: 300, shine: 300, pack: 150, deck: 3000 }, BITS = { 1: 5, 2: 20, 3: 60, 4: 150, 5: 180 }, COST = { 1: 40, 2: 120, 3: 400, 4: 1000, 5: 1200 };
export const rank = c => c.version === 3 ? 4 : c.rare, spare = c => c.id !== 'energy'; // 기력 카드는 덱에 몇 장이든 넣으므로 조각이 되지 않는다
export const bitsOf = c => BITS[rank(c)] || BITS[1], costOf = c => COST[rank(c)] || COST[1];
export const won = n => n.toLocaleString('ko-KR');
export const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// 조각으로 만들 수 있는 카드: 버전마다 가장 흔한 겉모습 하나. 금박, 무지개, 비밀 카드는 뽑기에서만 나온다
export const madeOf = (b, v) => { const l = !b.secret && b.id !== 'energy' && PRINTS[b.id][v]; return l ? l[''] ?? l.holo ?? l.ink : undefined; };
export const MAKES = [...[0, 1, 2, 3].map(v => BASE.flatMap(b => b.duo ? [] : b.from ? v === 1 ? [madeOf(b, 0)] : [] : (v ? [v] : [0, 4, 5]).map(k => madeOf(b, k))).filter(i => i != null)), BASE.filter(b => b.duo).map(b => madeOf(b, 0))]; // 맨 끝은 합심 카드

// first: 처음 시작할 때 선물로 주는 '시작 덱'
export function createPurse(store, first, onChange = () => {}) {
  let p; const save = () => { store.set('purse', JSON.stringify(p)); onChange(); };
  const num = (v, or) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : or;
  const me = {
    load(fresh) { // fresh: 비어 있던 저장 칸. 시작 카드 팩 두 개와 시작 덱을 선물로 받는다
       let o = null; try { o = JSON.parse(store.get('purse')); } catch {} o ||= {}; p = { coins: num(o.coins, START), bits: num(o.bits, 0), dry: num(o.dry, 0), win: o.win || '', gifts: fresh ? 3 : num(o.gifts, 0), stall: fresh ? null : o.stall || null, early: !fresh && !!o.early }; save(); },
    get coins() { return p.coins; }, get bits() { return p.bits; }, get left() { return Math.max(1, WAIT + 1 - p.dry); }, get sure() { return p.dry >= WAIT; }, get gifts() { return p.gifts; }, get gift() { return !p.gifts ? null : p.gifts > 1 || p.early ? START_PACK : first; }, opened() { p.gifts--; save(); }, deckNow() { me.need(); p.gifts--; p.early = p.gifts > 0; save(); return first; }, need() { if (!p.gifts) { p.gifts = 1; save(); } }, // need: 덱이 하나도 없는 예전 저장 칸에 시작 덱을 준다
    // left: 이 안에 위업이 꼭 나온다, gifts: 아직 안 뜯은 시작 선물 수, gift: 다음에 뜯을 것
    price: d => d.deck ? PRICE.deck : PRICE[d.id] || PRICE.pack,
    label: d => `${won(me.price(d))}냥`,
    lack: d => Math.max(0, me.price(d) - p.coins),
    pay(d) { // 값을 치른다. 모자라면 false
      const n = me.price(d); if (n > p.coins) return false; p.coins -= n; save(); return true;
    },
    saw(feat) { p.dry = feat ? 0 : p.dry + 1; save(); }, // 위업이 나올 수 있는 팩을 뜯은 뒤
    gain(have, got) { // 얻은 카드를 넣는다. 다섯 장째부터는 조각이 된다. 카드마다 받은 조각 수를 돌려준다
      const out = got.map(i => { const c = CARDS[i], n = have[c.id] || 0; if (n >= FULL && spare(c)) return bitsOf(c); have[c.id] = n + 1; return 0; }), sum = out.reduce((a, b) => a + b, 0); if (sum) { p.bits += sum; save(); } return out;
    },
    get stall() { return p.stall; }, set stall(v) { p.stall = v; save(); }, // 장터 가게에 오늘 나온 물건
    spend(n) { if (n > p.coins) return false; p.coins -= n; save(); return true; },
    earn(n) { p.coins += num(n, 0); save(); }, // 놀이로 번 엽전
    scrap(n) { p.bits += num(n, 0); save(); }, // 상으로 받은 한지 조각
    make(have, i) { const c = CARDS[i], n = costOf(c); if (n > p.bits || (have[c.id] || 0) >= FULL) return false; p.bits -= n; have[c.id] = (have[c.id] || 0) + 1; save(); return true; },
    reward(win, net, short) { // short: 30장 빠른 대전. 한 판이 짧은 만큼 상도 조금 적다
      // 대전이 끝나면 받는 엽전. [까닭, 엽전]
      const t = net ? PAY.net : PAY.ai, l = [[win ? '이긴 상' : '끝까지 싸운 상', Math.round((win ? t.win : t.lose) * (short ? SHORT : 1))]]; if (win && p.win !== day()) { p.win = day(); l.push(['오늘 첫 승리', PAY.first]); } p.coins += l.reduce((s, [, n]) => s + n, 0); save(); return l;
    }
  };
  return me;
}
