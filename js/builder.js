// 덱 만들기: 뽑아서 가진 카드로 60장 덱이나 30장 덱(빠른 대전용)을 짠다. 고칠 때마다 저절로 저장한다
import { CARDS, ENERGY, TYPES, fullName, labelOf, stageOf, underOf, rootOf, parentOf } from './cards.js';
import { openBig } from './big.js';

const RULE = { 60: { SIZE: 60, SAME: 4, FEAT: 3, TEAM: 2, MEN: 30, HELP: 6, GEAR: 3, ITEM: 4, PLACE: 2, FUEL: 15 }, 30: { SIZE: 30, SAME: 2, FEAT: 2, TEAM: 1, MEN: 14, HELP: 3, GEAR: 1, ITEM: 3, PLACE: 1, FUEL: 8 } }, ruleOf = d => RULE[d?.of === 30 ? 30 : 60], MOST = 24; // 덱 장수, 같은 카드 장수, 위업 카드를 모두 합친 장수, 합심 카드를 모두 합친 장수, 만들 수 있는 덱 수
const $ = id => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const INDEX = new Map(CARDS.map((c, i) => [c.id, i])), kindOf = c => ['item', 'place', 'gear', 'help', 'energy'].includes(c.kind) ? c.kind : stageOf(c) ? 'grown' : 'basic', same = c => c.base + '~' + c.version;
const total = d => Object.values(d.cards).reduce((a, b) => a + b, 0), entries = d => Object.entries(d.cards).filter(([id, n]) => n > 0 && INDEX.has(id)).map(([id, n]) => [INDEX.get(id), n]);
const feats = d => entries(d).reduce((s, [i, n]) => s + (CARDS[i].version === 3 ? n : 0), 0);
const teams = d => entries(d).reduce((s, [i, n]) => s + (CARDS[i].duo ? n : 0), 0);
const RANK = { basic: 0, grown: 1, item: 2, place: 3, gear: 4, help: 5, energy: 6 }, order = ([a], [b]) => Math.min(RANK[kindOf(CARDS[a])], 1.5) - Math.min(RANK[kindOf(CARDS[b])], 1.5) || RANK[kindOf(CARDS[a])] > 1 && RANK[kindOf(CARDS[a])] - RANK[kindOf(CARDS[b])] || CARDS[a].base.localeCompare(CARDS[b].base) || CARDS[a].version - CARDS[b].version;
export const ready = d => total(d) === ruleOf(d).SIZE && feats(d) <= ruleOf(d).FEAT && teams(d) <= ruleOf(d).TEAM && entries(d).some(([i]) => kindOf(CARDS[i]) === 'basic');
// 대전에서 쓰는 모양으로 바꾼다. top은 대표로 보여 줄 카드
export const toDeck = d => { const l = entries(d).sort(order), top = [...l].sort(([a], [b]) => !!CARDS[b].duo - !!CARDS[a].duo || (CARDS[b].version === 3) - (CARDS[a].version === 3) || RANK[kindOf(CARDS[a])] - RANK[kindOf(CARDS[b])] || CARDS[b].rare - CARDS[a].rare)[0]; return { id: d.id, name: d.name, deck: true, mine: true, of: ruleOf(d).SIZE, cards: l, top: top ? top[0] : ENERGY, size: total(d), ok: ready(d) }; };

export function createBuilder({ have, owned, store, watch, pour, onBattle }) {
  let decks = [];
  function load() { // 저장 칸을 고를 때마다 그 칸의 덱을 읽는다
    now = null; decks = []; try { decks = JSON.parse(store.get('mydecks')) || []; } catch {}
    for (const d of decks) for (const id of Object.keys(d.cards)) { const n = id === 'energy' ? d.cards[id] : Math.min(d.cards[id], have[id] || 0); if (n > 0) d.cards[id] = n; else delete d.cards[id]; } // 없어진 카드는 뺀다
    for (const d of decks) for (const [i] of entries(d)) { const id = CARDS[i].id, over = feats(d) - ruleOf(d).FEAT; if (over > 0 && CARDS[i].version === 3 && (d.cards[id] -= Math.min(over, d.cards[id])) <= 0) delete d.cards[id]; } // 예전에 위업을 더 넣은 덱은 넘친 만큼 뺀다
  }
  let now = null, tab = 'all'; const save = () => store.set('mydecks', JSON.stringify(decks)), sameCount = c => entries(now).reduce((s, [i, n]) => s + (same(CARDS[i]) === same(c) ? n : 0), 0);
  const seen = watch($('b-cards')), seenList = watch($('build-d')), pic = (i, eye = seen) => { const k = make('canvas'); k.width = k.height = 1; k.card = CARDS[i]; k.setAttribute('role', 'img'); k.setAttribute('aria-label', labelOf(CARDS[i])); eye.observe(k); return k; };
  const tell = t => { $('b-tell').textContent = t; };
  function why(i) { const { SIZE, SAME, FEAT, TEAM } = ruleOf(now), c = CARDS[i], n = now.cards[c.id] || 0; if (total(now) >= SIZE) return SIZE + '장이 다 찼어요. 바꾸려면 먼저 한 장을 빼 주세요'; if (i === ENERGY) return ''; if (n >= (have[c.id] || 0)) return `${fullName(c)} 카드는 가진 ${n}장을 모두 넣었어요`; if (c.version === 3 && feats(now) >= FEAT) return `위업 카드는 덱에 모두 합쳐 ${FEAT}장까지만 넣을 수 있어요`; if (c.duo && teams(now) >= TEAM) return `합심 카드는 덱에 모두 합쳐 ${TEAM}장까지만 넣을 수 있어요`; if (c.secret && n) return `${c.name} 카드는 덱에 1장만 넣을 수 있어요`; if (sameCount(c) >= SAME) return `같은 카드는 ${SAME}장까지 넣을 수 있어요`; return ''; }
  function add(i, n = 1) { const id = CARDS[i].id; if (n > 0) { const no = why(i); if (no) return tell(no); } now.cards[id] = (now.cards[id] || 0) + n; if (now.cards[id] <= 0) delete now.cards[id]; save(); tell(`${fullName(CARDS[i])} ${n > 0 ? '넣었어요' : '뺐어요'}`); panel(); marks(); }
  // 가진 카드 가운데서 남은 칸을 알맞게 채운다: 60장 덱이면 인물 30장, 아이템 4장, 장소 2장, 도구 3장, 지원 6장, 기력 15장쯤
  function fill() {
    const { SIZE, SAME, FEAT, TEAM, MEN, HELP, GEAR, ITEM, PLACE, FUEL } = ruleOf(now), l = owned(), count = f => entries(now).reduce((s, [i, n]) => s + (f(kindOf(CARDS[i])) ? n : 0), 0), people = k => k === 'basic' || k === 'grown', room = () => SIZE - total(now), put = (i, most) => { while (room() > 0 && sameCount(CARDS[i]) < (CARDS[i].secret ? 1 : most) && (CARDS[i].version !== 3 || feats(now) < FEAT) && (!CARDS[i].duo || teams(now) < TEAM) && (now.cards[CARDS[i].id] || 0) < (have[CARDS[i].id] || 0)) now.cards[CARDS[i].id] = (now.cards[CARDS[i].id] || 0) + 1; };
    const lines = new Map(); for (const i of l) if (people(kindOf(CARDS[i]))) (lines.get(parentOf(CARDS[i])) || lines.set(parentOf(CARDS[i]), []).get(parentOf(CARDS[i]))).push(i);
    const worth = ([base, x]) => { const v = new Set(x.map(i => CARDS[i].from ? 1 : rootOf(CARDS[i]))), inDeck = entries(now).some(([i]) => CARDS[i].base === base); return (v.has(0) ? 0 : v.has(2) ? -40 : x.some(i => !stageOf(CARDS[i])) ? 0 : -500) + !!CARDS[x[0]].duo * 90 + (v.has(3) && v.has(0) && x.some(i => stageOf(CARDS[i]) === 1 && CARDS[i].version === 3)) * 70 + inDeck * 200 + (v.has(0) && v.has(1)) * 60 + (v.has(0) && v.has(1) && v.has(3)) * 80 + CARDS[x[0]].rare * 5 + x.reduce((s, i) => s + (have[CARDS[i].id] || 0), 0); }, best = [...lines].sort((a, b) => worth(b) - worth(a));
    const has = (base, v) => entries(now).some(([i]) => CARDS[i].base === base && rootOf(CARDS[i]) === v);
    for (const [base, x] of best) { if (count(people) >= MEN) break; for (const v of [0, 4, 5, 2, 3]) for (const i of x) if (CARDS[i].version === v && !stageOf(CARDS[i]) && count(people) < MEN) put(i, Math.min(SAME, 3)); for (const v of [1, 0, 3]) for (const i of x) if (CARDS[i].version === v && stageOf(CARDS[i]) && has(base, underOf(CARDS[i])) && count(people) < MEN) put(i, 2); }
    for (const [k, most] of [['help', HELP], ['gear', GEAR], ['item', ITEM], ['place', PLACE]]) for (const each of [1, 2, SAME]) for (const i of l) if (kindOf(CARDS[i]) === k && count(x => x === k) < most) put(i, each);
    const e = Math.min(room(), Math.max(0, FUEL - (now.cards.energy || 0))); if (e) now.cards.energy = (now.cards.energy || 0) + e;
    for (const i of l) if (kindOf(CARDS[i]) !== 'grown') put(i, SAME); const more = Math.min(room(), Math.max(0, Math.round(SIZE / 3) - (now.cards.energy || 0))); if (more > 0) now.cards.energy = (now.cards.energy || 0) + more;
    save(); tell(room() ? `가진 카드가 모자라 ${room()}장이 비었어요. 카드 뽑기로 더 모아 주세요` : '남은 칸을 채웠어요'); panel(); marks();
  }
  function cards() { // 가진 카드
    const word = $('b-find').value.trim().replace(/\s/g, ''), list = owned().filter(i => (tab === 'all' || kindOf(CARDS[i]) === tab) && (!word || CARDS[i].name.replace(/\s/g, '').includes(word))); seen.disconnect();
    $('b-tabs').replaceChildren(...[['all', '전체'], ['basic', '인물 기본'], ['grown', '활약·위업'], ['item', '아이템'], ['place', '장소'], ['gear', '도구'], ['help', '지원']].map(([k, n]) => { const b = make('button', '', n); b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; cards(); }; return b; }));
    $('b-cards').scrollTop = 0; pour($('b-cards'), list, i => { const w = make('div'), b = make('button'), t = make('small'), z = make('button', 'eye', '크게'); b.append(pic(i)); b.onclick = () => add(i); z.onclick = () => openBig(list, i, '덱에 넣기', x => add(x)); z.setAttribute('aria-label', `${labelOf(CARDS[i])} 크게 보기`); w.i = i; w.t = t; w.append(b, t, z); mark(w); return w; }, () => {}); if (!list.length) $('b-cards').append(make('p', '', '여기에 맞는 카드가 아직 없어요.'));
  }
  const mark = w => { const c = CARDS[w.i], n = now.cards[c.id] || 0; w.t.textContent = n ? `${have[c.id]}장 중 ${n}장` : `${have[c.id]}장`; w.classList.toggle('in', n > 0); }, marks = () => { for (const w of $('b-cards').children) if (w.t) mark(w); };
  const stepper = (i, n) => { const s = make('span', 'step'), a = make('button', '', '−'), b = make('button', '', '+'); a.setAttribute('aria-label', `${labelOf(CARDS[i])} 한 장 빼기`); b.setAttribute('aria-label', `${labelOf(CARDS[i])} 한 장 더 넣기`); a.disabled = !n; a.onclick = () => add(i, -1); b.onclick = () => add(i); s.append(a, make('b', '', n), b); return s; };
  function panel() { // 지금 짜고 있는 덱
    const { SIZE, FEAT, TEAM, FUEL } = ruleOf(now), small = SIZE < 60, l = entries(now).filter(([i]) => i !== ENERGY).sort(order), n = total(now), sum = f => l.reduce((s, [i, k]) => s + (f(kindOf(CARDS[i])) ? k : 0), 0), names = new Set(l.map(([i]) => CARDS[i].base + '~' + rootOf(CARDS[i]))), notes = [feats(now) && `위업 카드 ${feats(now)} / ${FEAT}장`, teams(now) && `합심 카드 ${teams(now)} / ${TEAM}장`].filter(Boolean);
    $('b-count').textContent = `${n} / ${SIZE}장`; $('b-count').classList.toggle('ok', ready(now)); $('b-show').textContent = `내 덱 ${n}장`;
    if (n === SIZE && !sum(k => k === 'basic')) notes.push('기본 인물 카드가 한 장은 있어야 대전할 수 있어요.'); if (n >= SIZE / 3 && (now.cards.energy || 0) < FUEL - (small ? 2 : 3)) notes.push(`기력 카드가 적어요. ${FUEL}장쯤이 알맞아요.`); if (n === SIZE && sum(k => k === 'basic') > 0 && sum(k => k === 'basic') < (small ? 5 : 8)) notes.push('기본 인물이 적어서 시작이 어려울 수 있어요.');
    const lone = l.filter(([i]) => { const c = CARDS[i]; return stageOf(c) && !names.has(`${parentOf(c)}~${underOf(c)}`); }).map(([i]) => fullName(CARDS[i])); if (lone.length) notes.push(`${[...new Set(lone)].slice(0, 3).join(', ')}: 진화하기 전 카드가 덱에 없어요.`);
    $('b-note').replaceChildren(...notes.map(t => make('p', '', t))); $('b-energy').replaceChildren(make('span', '', '기력 카드 (마음껏)'), stepper(ENERGY, now.cards.energy || 0));
    $('b-list').replaceChildren(...l.map(([i, k]) => { const r = make('div', 'line'), c = CARDS[i], a = make('button', 'nm', fullName(c)); if (c.hp) a.append(make('small', '', ` 체력 ${c.hp}`)); a.setAttribute('aria-label', labelOf(c)); a.style.borderColor = TYPES[c.type].main; a.onclick = () => openBig(l.map(([x]) => x), i); r.append(a, stepper(i, k)); return r; })); $('b-sum').textContent = `인물 ${sum(k => k === 'basic' || k === 'grown')} · 아이템 ${sum(k => k === 'item')} · 장소 ${sum(k => k === 'place')} · 도구 ${sum(k => k === 'gear')} · 지원 ${sum(k => k === 'help')} · 기력 ${now.cards.energy || 0}`; $('b-fill').disabled = n >= SIZE; $('b-clear').disabled = !n; $('b-fight').disabled = !ready(now);
  }
  function edit(d) { now = d; tab = 'all'; $('b-find').value = ''; $('b-name').value = d.name; $('b-home').hidden = true; $('b-edit').hidden = false; $('b-edit').classList.remove('deckside'); tell(`${d.of === 30 ? '빠른 대전용 30장 덱이에요. 같은 카드는 2장, 위업은 2장까지예요. ' : ''}카드를 누르면 덱에 들어가요. 고친 것은 저절로 저장돼요`); panel(); cards(); }
  function home() { // 만든 덱 목록
    now = null; $('b-cards').run = null; seen.disconnect(); seenList.disconnect(); $('b-cards').replaceChildren(); $('b-edit').hidden = true; $('b-home').hidden = false; $('b-new').disabled = $('b-new30').disabled = decks.length >= MOST; $('b-empty').hidden = decks.length > 0;
    $('b-decks').replaceChildren(...decks.map(d => { const x = toDeck(d), w = make('div'), t = make('div', 'dn', d.name), s = make('small', x.ok ? 'ok' : '', x.ok ? `${x.of}장 완성` : `아직 ${x.size}/${x.of}장`), e = make('button', '', '고치기'), del = make('button', 'del', '지우기'); e.onclick = () => edit(d); del.onclick = () => { if (!del.sure) { del.sure = true; del.textContent = '정말 지우기'; setTimeout(() => { del.sure = false; del.textContent = '지우기'; }, 4000); return; } decks = decks.filter(q => q !== d); save(); home(); }; w.append(pic(x.top, seenList), t, s, e, del); return w; }));
  }
  const fresh = of => () => { const name = of === 30 ? '빠른 덱' : '내 덱'; let n = 1; while (decks.some(d => d.name === `${name} ${n}`)) n++; const d = { id: 'my-' + Date.now().toString(36), name: `${name} ${n}`, ...(of === 30 && { of }), cards: {} }; decks.push(d); save(); edit(d); }; $('b-new').onclick = fresh(60); $('b-new30').onclick = fresh(30);
  $('b-back').onclick = home; $('b-find').oninput = cards; $('b-fill').onclick = fill; $('b-name').oninput = () => { now.name = $('b-name').value.trim().slice(0, 12) || '이름 없는 덱'; save(); };
  $('b-clear').onclick = () => { const b = $('b-clear'); if (!b.sure) { b.sure = true; b.textContent = '정말 비우기'; setTimeout(() => { b.sure = false; b.textContent = '모두 빼기'; }, 4000); return; } b.sure = false; b.textContent = '모두 빼기'; now.cards = {}; save(); tell('덱을 비웠어요'); panel(); marks(); };
  $('b-show').onclick = () => $('b-edit').classList.add('deckside'); $('b-pick').onclick = () => $('b-edit').classList.remove('deckside'); $('b-fight').onclick = () => { $('build-d').close(); onBattle(now.id); };
  $('build-d').addEventListener('close', () => { seen.disconnect(); seenList.disconnect(); });
  return { load, open() { home(); $('build-d').showModal(); }, list: () => decks.map(toDeck) };
}
