// 내 카드 방의 글자와 단추. 3D 판과 카드는 room.js에 있다
import { CARDS, SINGLES, printsOf, singleOf, titleOf, FINISH, KIND, ERAS, TYPES, RARE, fullName, versionName, stageOf, beforeOf, branchesOf } from './cards.js';
import { REACH, cellMap } from './roles.js';
import { SAY } from './traits.js';
import { hasPhoto, creditOf } from './photos.js';
import { openBig } from './big.js';

const $ = id => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// have: 가진 장수, best: 그 이름에서 가진 것 가운데 가장 귀한 카드, faceCard: 판에 걸 카드, setFace: 판에 걸 카드 정하기, act: 로비에서 할 일
export function createCardRoom(lobby, { have, best, faceCard, setFace, thumb, quick, ready, rough, isMain, onStage, act, make: craft, costOf, canMake, onLeave }) {
  const num = new Map(CARDS.map((c, i) => [c.id, i])); let tab = 'all', era = '', list = [], at = -1, shown = null, live = false, lastFind = 0;
  const art = { small: i => rough(CARDS[i]), quick: i => quick(CARDS[i]), ready: i => ready(CARDS[i]), get: i => thumb(CARDS[i]) }, cards = () => list.map(b => num.get(faceCard(b).id));
  function fit() { // 화면 너비에 맞춰 한 줄에 거는 장수를 정한다
    if (!live) return; const top = $('r-top').getBoundingClientRect().bottom + 12; lobby.setHall({ top, bottom: 100, cols: innerWidth > 820 ? Math.max(4, Math.min(8, Math.round(innerWidth / 200))) : innerWidth > 560 ? 4 : 3 }); spot(); bar();
  }
  function bar() { const s = $('r-bar2'); s.hidden = lobby.room.long < 2; if (document.activeElement !== s || !s.matches(':active')) s.value = Math.round(lobby.room.at * 1000); } // 오른쪽의 긴 손잡이
  function spot() { // 튀어나온 카드가 설 자리. 넓은 화면은 왼쪽, 좁은 화면은 설명 판 위
    const r = $('r-info'), wide = innerWidth > 820, w = wide ? r.offsetLeft : innerWidth, h = wide ? innerHeight : r.offsetTop, high = Math.min(h * .88, w * .8 * 1.4, 760); lobby.room.spot = { x: w / 2 + (wide ? w * .06 : 0), y: h / 2 + 2, high };
  }
  const chips = (box, all, now, pick) => box.replaceChildren(...all.map(([key, name]) => { const b = make('button', '', name); b.setAttribute('aria-pressed', key === now); b.onclick = () => { pick(key); refresh(); box.querySelector('[aria-pressed=true]')?.focus(); }; return b; }));
  function refresh(keep) { // 종류, 시대, 이름으로 고른 카드 목록. 가진 카드만 건다
    const word = $('r-find').value.trim().replace(/[\s·]/g, ''), of = (c, key) => key === 'all' || (key === 'bad' ? c.bad : key === 'duo' ? c.duo : c.kind === key), any = b => printsOf(b).some(i => have[CARDS[i].id]), count = l => `${l.filter(any).length}/${l.length}`;
    list = SINGLES.filter(c => of(c, tab) && (!era || c.era === era) && any(c) && (!word || titleOf(c).replace(/[\s·]/g, '').includes(word)));
    chips($('r-tabs'), [['all', '전체'], ...Object.entries(KIND), ['bad', '악인'], ['duo', '합심']].map(([key, name]) => [key, `${name} ${count(SINGLES.filter(c => of(c, key)))}`]), tab, key => { tab = key; era = ''; });
    $('r-era').hidden = !ERAS[tab]; if (ERAS[tab]) $('r-era').replaceChildren(...[['', '모두 보기'], ...ERAS[tab].map(e => [e, `${e} ${count(SINGLES.filter(c => c.kind === tab && c.era === e))}`])].map(([v, t]) => { const o = make('option', '', t); o.value = v; o.selected = v === era; return o; }));
    draw(keep);
  }
  function draw(keep) {
    close(); const now = cards(); lobby.room.deal(now, art, keep); $('r-n').textContent = list.length ? `${list.length}가지` : '여기에 맞는 카드가 없어요';
    $('r-cards').replaceChildren(...now.map((i, n) => { const b = make('button', '', titleOf(CARDS[i])); b.onclick = () => open(n); b.onfocus = () => { lobby.room.see(n); lobby.room.hover(n); }; b.onblur = () => lobby.room.hover(-1); return b; })); bar();
  }
  function close(focus) { if (at < 0) return; const n = at; at = -1; shown = null; lobby.room.pick(-1); document.body.classList.remove('picked'); if (focus) $('r-cards').children[n]?.focus({ preventScroll: true }); }
  function open(n) { const i = cards()[n]; if (i == null) return; if (n === at) return; at = n; document.body.classList.add('picked'); info(i); spot(); lobby.room.pick(n, i); $('r-close').focus({ preventScroll: true }); }
  function swap(i) { lobby.room.pick(at, i); info(i); $('r-vers').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }
  function info(i) { // 반투명 검정 판. 줄마다 차례로 글자가 써진다
    shown = i; const c = CARDS[i], base = SINGLES.find(b => b.id === singleOf(c)), rows = [], line = (tag, cls, text) => { const e = make(tag, 'ln ' + cls, text); rows.push(e); return e; }, dots = n => { const s = make('span', 'dots'); for (let k = 0; k < n; k++) s.append(make('i')); s.setAttribute('aria-label', `기력 ${n}개`); s.setAttribute('role', 'img'); return s; };
    const title = line('h2', '', c.name); title.id = 'r-name'; const kind = ['item', 'gear', 'help'].includes(c.kind) ? [KIND[c.kind], c.era] : c.kind === 'place' ? [c.era, c.sort] : [c.era, `${TYPES[c.type].label} 속성`]; line('p', 'sub', [...kind, versionName(c), c.finish && FINISH[c.finish], c.version === 3 ? '' : RARE[c.rare], `${have[c.id] || 0}장 있음`].filter((x, n, l) => x && l.indexOf(x) === n).join(' · '));
    if (c.hp) { const p = line('p', 'hp2', '체력 '); p.append(make('b', '', c.hp)); if (stageOf(c)) p.append(make('span', '', ` ${titleOf(CARDS[beforeOf(c)]).replace(' · ', ' ')}에서 진화`)); else if (c.version === 3) p.append(make('span', '', ' 진화 없이 바로 내요')); } { const l = branchesOf(c); if (l.length) line('p', 'eff', `갈래 진화: ${l.map(b => b.name).join(', ')} 가운데 하나로 진화할 수 있어요.`); } if (c.duo) line('p', 'eff', '두 위인이 함께 싸워요. 쓰러지면 상대가 3점을 얻어요.');
    if (c.effect) line('p', 'eff', c.effect);
    for (const m of c.skill ? [c.skill] : c.moves || []) { const d = line('div', 'mv2' + (m.once ? ' feat' : '')), head = make('div', 'hd'); if (m.trait) head.append(make('span', 'tag ' + m.trait, `특성 ${SAY[m.trait]}`)); else head.append(dots(m.cost)); head.append(make('b', '', m.name)); if (!m.trait) head.append(make('strong', '', m.dmg)); d.append(head); if (m.once) d.append(make('small', '', versionName(c) + ' 기술, 한 번만 쓸 수 있어요')); if (m.effect) d.append(make('small', '', m.effect)); if (m.risk) d.append(make('small', 'cost', `대가: ${m.risk}`)); }
    if (c.reach) line('p', 'far aimrow', `공격 범위: ${REACH[c.reach].text}`).prepend(cellMap(REACH[c.reach])); if (c.line) line('p', 'story', c.line);
    const own = printsOf(base).filter(x => have[CARDS[x].id]), vers = line('div', 'vers'); vers.id = 'r-vers'; vers.append(make('span', '', `모은 모습 ${own.length}/${printsOf(base).length}`)); vers.append(...own.map(x => { const v = CARDS[x], b = make('button', '', FINISH[v.finish] || '보통'); b.setAttribute('aria-pressed', x === i); b.onclick = () => { if (x !== shown) swap(x); }; return b; }));
    const does = $('r-does'); does.replaceChildren(); const add = (name, fn, off, cls) => { const b = make('button', cls, name); b.disabled = off; b.onclick = fn; does.append(b); }; const hung = faceCard(base).id === c.id;
    add('크게 보기', () => openBig(own, i)); add(onStage(i) ? '진열 중' : '진열대에 올리기', () => { if (act.stage(i)) info(i); }, onStage(i), 'go'); if (own.length > 1) add(hung ? '판에 걸린 모습' : '이 모습으로 걸기', () => { setFace(base, c); lobby.room.deal(cards(), art, true); info(i); }, hung); add(isMain(i) ? '대표 카드' : '대표로 정하기', () => { act.main(i); info(i); }, isMain(i)); if (canMake(i)) add(`조각 ${costOf(i)}개로 한 장 더`, () => { if (craft(i)) info(i); }, false);
    for (const cr of c.duo ? c.pair.map(creditOf) : [c.version === 3 && creditOf(c.base + '~4') || creditOf(c.base)]) if (cr && hasPhoto(c)) { const p = line('p', 'credit', `그림: ${cr.author} · ${cr.license}`); if (cr.url) { const a = make('a', '', '원본 보기'); a.href = cr.url; a.target = '_blank'; a.rel = 'noopener'; p.append(' · ', a); } }
    rows.forEach((e, n) => e.style.setProperty('--n', n)); $('r-text').replaceChildren(...rows); $('r-text').scrollTop = 0;
  }
  function leave() { close(); live = false; document.body.classList.remove('room', 'picked'); document.body.classList.add('back'); setTimeout(() => document.body.classList.remove('back'), 850); lobby.setMode('ring'); onLeave(); }
  $('r-home').onclick = leave; $('r-bar2').oninput = e => { lobby.room.at = e.target.value / 1000; }; lobby.room.onScroll(bar); $('r-close').onclick = () => close(true); $('r-find').oninput = () => { clearTimeout(lastFind); lastFind = setTimeout(refresh, 160); }; $('r-era').onchange = e => { era = e.target.value; refresh(); $('r-era').focus(); };
  addEventListener('resize', fit); $('stage').addEventListener('wheel', e => { if (live && at < 0) lobby.room.scroll(e.deltaY * (e.deltaMode === 1 ? 36 : 1)); }, { passive: true });
  addEventListener('keydown', e => { if (!live || document.querySelector('dialog[open]') || e.target.closest?.('input,select')) return; if (e.key === 'Escape') return at >= 0 ? close(true) : leave(); const roll = { ArrowDown: 160, ArrowUp: -160, PageDown: 520, PageUp: -520, Home: -1e6, End: 1e6 }[e.key]; if (at < 0) { if (roll) { e.preventDefault(); lobby.room.scroll(roll); } return; } const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = at + d; if (d && to >= 0 && to < list.length) { lobby.room.see(to); open(to); } });
  return {
    get live() { return live; }, leave, refresh() { if (live) refresh(true); }, tap(n) { if (n === 'hero') lobby.room.flip(); else if (at >= 0) close(); else if (n >= 0) open(n); },
    open() { live = true; tab = 'all'; era = ''; at = -1; $('r-find').value = ''; document.body.classList.remove('picked'); document.body.classList.add('room'); lobby.setMode('room'); refresh(); fit(); setTimeout(() => $('r-home').focus({ preventScroll: true }), 900); }
  };
}
