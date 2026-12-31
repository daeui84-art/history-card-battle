import { FINE, atScale } from './variants.js';
import { CARDS, BASE, SINGLES, printsOf, singleOf, titleOf, PRINTS, VERSION, FINISH, fullName, labelOf, versionName, stageOf, beforeOf, wow, TYPES, RARE, KIND, ERAS, FONT, drawFace, drawCreature } from './cards.js';
import { startIntro, switchScene, fadeScene } from './intro.js';
import { sfx } from './pack.js';
import { hasPhoto, photoOf, loadPhoto, loadSmall, sharp, drawPhoto, creditOf } from './photos.js';
import { PACKS, packOf, inPack, pull, hasFeat, drawPack, cardsOn } from './packs.js';
import { createBeat } from './beat.js';
import { createAim } from './aim.js';
import { createJail } from './jail.js'; import { createExam } from './exam.js';
import { createHub } from './plays.js';
import { createTrip } from './trip.js';
import { createMarket } from './market.js';
import { createPurse, PAY, SHORT, FULL, MAKES, costOf, won } from './purse.js';
import { DECKS, QUICK, SHELF, listOf, allOf, showOf, faceOf, deckText, drawBox, drawSide } from './decks.js';
import { createFilm } from './film.js';
import { createMusic, LOUD } from './music.js';
import { recall, remember } from './keep.js';
import { createBattle } from './battle.js';
import { createOnline } from './online.js'; import { createHallView } from './hall-view.js';
import { openBig } from './big.js'; import { createGuide, createLesson, lessonDecks } from './lesson.js'; import { createBook } from './rules.js';
import { createBuilder } from './builder.js';
import { createCardRoom } from './cardroom.js';
const $ = id => document.getElementById(id);
// 저장: 컴퓨터에 적어 두고, 막혀 있으면 창을 닫을 때까지만 기억한다. disk는 모든 칸이 함께 쓰는 값, store는 지금 고른 저장 칸의 값
const memo = new Map(), disk = {
  get(k) { if (memo.has(k)) return memo.get(k); try { return localStorage.getItem('cardgame.' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('cardgame.' + k, v); memo.delete(k); } catch { memo.set(k, String(v)); } }, // 자리가 모자라 적지 못한 새 값은 memo에 두고 그것을 먼저 읽는다
  drop(k) { memo.delete(k); try { localStorage.removeItem('cardgame.' + k); } catch {} }
};
const canSave = (() => { try { localStorage.setItem('cardgame.test', 1); localStorage.removeItem('cardgame.test'); return true; } catch { return false; } })();
const SLOTS = 6, KEYS = ['owned', 'mydecks', 'nick', 'main', 'faces', 'pack', 'decks', 'mydeck', 'level', 'at', 'stage', 'friend', 'frienddeck', 'aideck', 'purse', 'beat', 'aim', 'jail', 'jailat', 'jaildeaths', 'jailwho', 'exam', 'examseen', 'trip', 'taught', 'span', 'mydeck30', 'frienddeck30', 'aideck30']; let slot = 0; // slot: 1~6, 아직 고르지 않았으면 0
const store = { get: k => slot ? disk.get(`${slot}.${k}`) : null, set(k, v) { if (slot) disk.set(`${slot}.${k}`, v); } };
if (!disk.get('slots')) { if (disk.get('owned')) for (const k of KEYS) { const v = disk.get(k); if (v != null) disk.set(`1.${k}`, v); } disk.set('slots', 1); } // 저장 칸이 없던 때의 기록은 1번 칸으로 옮긴다. 예전 기록은 만약을 위해 지우지 않는다
// 엽전과 한지 조각. 값이 바뀌면 화면마다 있는 주머니의 숫자도 바꾼다
const purse = createPurse(store, DECKS.find(d => d.gift), () => { for (const [k, v] of [['.coins', purse.coins], ['.bits', purse.bits]]) document.querySelectorAll('.purse ' + k).forEach(b => { b.textContent = won(v); }); document.querySelectorAll('.purse').forEach(b => b.setAttribute('aria-label', `엽전 ${won(purse.coins)}냥, 한지 조각 ${won(purse.bits)}개`)); $('gift').hidden = !purse.gifts; $('gift').textContent = `시작 선물 ${purse.gifts}개`; });
// 가진 카드: { 카드 id: 장수 }. 처음에는 앞의 다섯 장으로 시작한다
const have = {};
// 활약과 위업의 보통 카드, 아이템의 활약과 달밤과 먹그림이 없어졌으므로, 예전에 뽑은 것은 같은 이름의 가장 비슷한 카드로 바꿔 준다
const IDS = new Set(CARDS.map(c => c.id)), renew = id => { const [print, finish] = id.split('@'), base = print.split('~')[0]; return [id, `${print}@holo`, `${base}@${finish}`, finish && `${base}@holo`, base].find(k => IDS.has(k)) || null; };
function readCards() {
for (const id in have) delete have[id]; try { Object.assign(have, JSON.parse(store.get('owned'))); } catch {}
for (const id of Object.keys(have)) { const to = renew(id); if (to !== id) { if (to) have[to] = (have[to] || 0) + have[id]; delete have[id]; } }
try { // 만들어 둔 덱에 든 카드도 같은 방법으로 바꾼다. 같은 카드는 4장까지만 넣는다
  const mine = JSON.parse(store.get('mydecks')); let old = false;
  for (const d of mine || []) { const sum = {}, cards = {}; for (const [id, n] of Object.entries(d.cards)) { const to = id === 'energy' ? id : renew(id); if (to !== id) old = true; if (!to) continue; const key = to.split('@')[0], k = id === 'energy' ? n : Math.min(n, 4 - (sum[key] || 0)); if (k > 0) { cards[to] = (cards[to] || 0) + k; sum[key] = (sum[key] || 0) + k; } } d.cards = cards; }
  if (old) store.set('mydecks', JSON.stringify(mine));
} catch {}
for (const c of CARDS.slice(0, 5)) have[c.id] ||= 1;
}
readCards();
// 같은 이름의 카드끼리 이어지도록 이름, 버전, 겉모습 순서로 늘어놓는다
const LINE = BASE.flatMap(b => PRINTS[b.id].flatMap(v => Object.values(v)));
const owned = () => LINE.filter(i => have[CARDS[i].id] > 0);
// 로비 진열대: 직접 고른 카드가 고른 순서대로 선다. 아직 고르지 않았으면 대표 카드와 가장 귀한 카드들이 선다
const MOST = 10, NUM = new Map(CARDS.map((c, i) => [c.id, i])); let stage = [];
function readStage() {
  let ids = null; try { ids = JSON.parse(store.get('stage')); } catch {}
  stage = [...new Set((ids || []).map(id => NUM.get(renew(id))).filter(i => i != null && have[CARDS[i].id]))].slice(0, MOST);
  if (stage.length) return; const rank = i => (CARDS[i].version === 3 || CARDS[i].duo) * 50 + CARDS[i].rare * 10 + ['ink', 'holo', 'gold', 'rainbow'].indexOf(CARDS[i].finish), names = new Set([CARDS[main].base]); stage = [main];
  for (const i of owned().sort((a, b) => rank(b) - rank(a))) { if (stage.length >= 5) break; if (!names.has(CARDS[i].base)) { names.add(CARDS[i].base); stage.push(i); } }
}
const myMain = () => Math.max(0, CARDS.findIndex(c => c.id === renew(store.get('main') || '') && have[c.id]));
let nick = '플레이어1', main = myMain(), shown = main, lobby = null; readStage();

// 글꼴이 준비된 뒤에 카드 글씨를 그린다 (오래 걸리면 기본 글꼴로)
const letters = '1진화2진화악행악명도구지원대가노을재생두근다음아이템위인백성전체카드팩장목민심서' + [...new Set(JSON.stringify([CARDS.filter(c => !c.finish), VERSION, FINISH, PACKS, DECKS]))].join('') + '뚜껑상자뜯은안었어요붙이는위인카드배틀엽전한지조각냥모은시작처음한번만받아요역사' + JSON.stringify(TYPES) + '체력0123456789ㄱㄴㅏㅣ';
await Promise.race([document.fonts.load(`40px ${FONT}`, letters).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);

function profile() {
  $('nick').textContent = nick;
  const c = $('face').getContext('2d'), T = TYPES[CARDS[main].type]; c.fillStyle = T.sky[0]; c.fillRect(0, 0, 96, 96); const mine = main; if (!sharp(CARDS[main])) loadPhoto(CARDS[main]).then(ok => { if (ok && mine === main) profile(); }); if (photoOf(CARDS[main])) return drawPhoto(c, CARDS[main], 0, 0, 96, 96, 1.5);
  c.drawImage(drawCreature(CARDS[main], true), 150 * FINE, 100 * FINE, 340 * FINE, 340 * FINE, 0, 2, 96, 96);
}
function caption(i) {
  shown = i; const c = CARDS[i]; $('cardname').textContent = fullName(c); $('cardtype').textContent = (['item', 'gear', 'help'].includes(c.kind) ? KIND[c.kind] + ' · ' + c.era : c.kind === 'place' ? c.era + ' · ' + c.sort : (c.era ? c.era + ' · ' : '') + TYPES[c.type].label + (stageOf(c) ? '' : ' 속성')) + (stageOf(c) ? ` · ${stageOf(c)}진화` : c.version === 3 ? ' · 진화 없이' : '') + (c.version === 3 ? '' : ' · ' + RARE[c.rare]); $('cardtype').style.background = TYPES[c.type].deep;
  $('setmain').disabled = i === main; $('setmain').textContent = i === main ? '대표 카드' : '대표로 정하기';
}
function setMain(i) { main = i; store.set('main', CARDS[i].id); profile(); caption(shown); }

try {
  const { createLobby } = await import('./lobby.js');
  lobby = createLobby($('stage'), { onSelect: caption, cards: stage, onTape: n => pickSlot(n), onInsert: n => play(n), onRoom: n => cardRoom.tap(n), onShop: n => buy(n) });
  lobby.select(main); window.lobby = lobby;
  const fit = () => { const wide = innerWidth > 820, inPack = document.body.classList.contains('pack'), n = $('menu').getBoundingClientRect(); for (const [k, id] of [['title', 'start'], ['slots', 'slotui']]) if (document.body.classList.contains(k)) return lobby.setInset(0, innerHeight - $(id).getBoundingClientRect().top + 14, k === 'title' ? $('title').firstElementChild.getBoundingClientRect().bottom - 20 : 0); if (inPack) return lobby.setInset(0, innerHeight - $('packui').getBoundingClientRect().top - 10); lobby.setInset(wide ? innerWidth - n.left : 0, wide ? 70 : innerHeight - $('caption').getBoundingClientRect().top - 20); };
  lobby.fit = fit; fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
} catch (e) { // 3D를 못 쓰는 컴퓨터: 카드 그림만 보여 준다
  console.warn('3D 화면을 켤 수 없음', e); document.body.classList.add('flat'); $('no3d').hidden = false; $('no3d').querySelector('button').onclick = () => { $('no3d').hidden = true; };
  const show = async i => { caption(i); await loadPhoto(CARDS[i]); if (shown !== i) return; const f = drawFace(CARDS[i], drawCreature(CARDS[i])); f.getContext('2d').drawImage(drawCreature(CARDS[i]), 0, 0); $('plain').replaceChildren(f); };
  lobby = { select: show, next() { show(stage[(stage.indexOf(shown) + 1) % stage.length]); }, prev() { show(stage[(stage.indexOf(shown) + stage.length - 1) % stage.length]); }, flip() {}, setCards() { show(stage.includes(shown) ? shown : stage[0]); } }; show(main); $('flip').hidden = true;
}
caption(main); profile();

$('next').onclick = () => lobby.next(); $('prev').onclick = () => lobby.prev(); $('flip').onclick = () => lobby.flip(); $('enlarge').onclick = () => openBig(stage, shown, '대표로 정하기', i => { lobby.select(i); setMain(i); }); $('setmain').onclick = () => setMain(shown);
addEventListener('keydown', e => { if (document.body.matches('.intro,.title,.slots,.pack,.room,.shop,.beat,.choose,.prep,.fighting') || document.querySelector('dialog[open]') || e.target.closest?.('input')) return; if (e.key === 'ArrowRight') lobby.next(); if (e.key === 'ArrowLeft') lobby.prev(); });
for (const [btn, dlg] of [['mine', 'mine-d'], ['me', 'me-d'], ['set', 'set-d']]) $(btn).onclick = () => { if (btn === 'me') $('nickname').value = nick; if (btn === 'set') quality(); if (btn === 'mine') { if (cardRoom) { cardRoom.open(); filmCheck(); return; } album(); } $(dlg).showModal(); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.close')) d.close(); }));

$('meform').onsubmit = e => { e.preventDefault(); const v = $('nickname').value.trim().slice(0, 8); if (!v) return; nick = v; store.set('nick', v); profile(); $('me-d').close(); };
// 내 카드: 종류와 시대로 나누어 본다. 아직 없는 카드는 물음표로
// 카드가 수백 장이라, 화면에 보이는 칸만 그리고 벗어난 칸은 비운다
const thumbs = new Map(); let tab = 'all', era = '';
const TW = 320, TH = 448;
const mini = (card, f, w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d'); c.imageSmoothingQuality = 'high'; atScale(f, () => { const cr = drawCreature(card); c.drawImage(drawFace(card, cr), 0, 0, w, h); c.drawImage(cr, 0, 0, w, h); }); t.fine = sharp(card); t.done = t.fine && f > .5; return t; };
function thumb(card) { // 또렷한 작은 카드. 사진이 덜 왔을 때 그린 것은 사진이 오면 다시 그린다
  let t = thumbs.get(card.id); if (t) thumbs.delete(card.id); if (!t || !t.fine && sharp(card)) { t = mini(card, .75, TW, TH); if (t.fine) remember(card.id, t); }
  thumbs.set(card.id, t); if (thumbs.size > 160) thumbs.delete(thumbs.keys().next().value); return t;
}
const asks = new Map(); // 간직해 둔 그림이 있으면 꺼내 놓고 true
function warm(card) {
  if (thumbs.get(card.id)?.fine) return Promise.resolve(true); let w = asks.get(card.id); if (w) return w;
  asks.set(card.id, w = recall(card.id).then(b => { asks.delete(card.id); if (!b) return false; if (thumbs.get(card.id)?.fine) return true; const t = document.createElement('canvas'); t.width = TW; t.height = TH; t.getContext('2d').drawImage(b, 0, 0); b.close(); t.fine = t.done = true; thumbs.delete(card.id); thumbs.set(card.id, t); if (thumbs.size > 160) thumbs.delete(thumbs.keys().next().value); return true; })); return w;
}
const ready = card => warm(card).then(ok => ok || loadPhoto(card)), rough = card => warm(card).then(ok => ok || loadSmall(card)); // thumb와 quick을 부르기 전에 기다릴 것
const blurs = new Map(); function quick(card) { // 먼저 보일 흐린 카드. 아주 작게 그려서 빠르다
  const done = thumbs.get(card.id); if (done?.fine) return done; let t = blurs.get(card.id); if (!t) { t = mini(card, .25, 160, 224); if (photoOf(card) || !hasPhoto(card)) blurs.set(card.id, t); if (blurs.size > 400) blurs.delete(blurs.keys().next().value); } return t;
}
const step = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
async function thumbSoft(card) { // 또렷한 작은 카드를 세 번에 나누어 그린다(그림, 카드, 줄이기). 그 사이에 화면이 움직일 수 있다
  const old = thumbs.get(card.id); if (old && (old.fine || !sharp(card))) return old; const cr = atScale(.75, () => drawCreature(card)); await step(); const a = atScale(.75, () => drawFace(card, cr)); await step(); if (thumbs.get(card.id)?.fine) return thumbs.get(card.id);
  const t = document.createElement('canvas'); t.width = TW; t.height = TH; const c = t.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, TW, TH); c.drawImage(cr, 0, 0, TW, TH); t.fine = t.done = sharp(card); if (t.fine) remember(card.id, t); thumbs.delete(card.id); thumbs.set(card.id, t); if (thumbs.size > 160) thumbs.delete(thumbs.keys().next().value); return t;
}
const wait = new Map(); let busy = false; const kick = () => { if (wait.size && !busy) { busy = true; requestAnimationFrame(work); } };
const inOrder = () => { for (const k of wait.keys()) if (!k.isConnected) wait.delete(k); return [...wait].sort(([a], [b]) => a.compareDocumentPosition(b) & 4 ? -1 : 1); }; // 위에서 아래로, 왼쪽에서 오른쪽으로
async function work() { // 흐린 카드를 순서대로 모두 채우고, 그다음 한 장씩 또렷하게 바꾼다. 화면이 멈추지 않게 조금씩 한다
  const t0 = performance.now(), put = (k, t) => { k.width = TW; k.height = TH; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, TW, TH); }, line = inOrder(), blank = line.filter(([k]) => !k.rough);
  try {
    if (blank.length) for (const [k, card] of blank) { if (performance.now() - t0 > 5) break; if (!k.got) { await k.asked; if (k.off || !k.isConnected) continue; } k.rough = true; const t = quick(card); put(k, t); if (t.done) wait.delete(k); }
    else if (line.length) { const [k, card] = line[0]; line.slice(1, 4).forEach(([, c]) => ready(c)); await ready(card); const t = await thumbSoft(card); if (!k.off && wait.get(k) === card) { put(k, t); wait.delete(k); } }
  } finally { busy = false; kick(); }
}
function pour(box, list, make, done) { // 긴 목록을 한꺼번에 만들지 않고, 위에서부터 조금씩 이어 붙인다
  const run = box.run = {}; let n = 0; box.replaceChildren(); const more = () => { if (box.run !== run) return; box.append(...list.slice(n, n += n ? 90 : 48).map(make)); done(); if (n < list.length) step().then(more); }; more();
}
const watch = root => new IntersectionObserver(list => { for (const { target: k, isIntersecting } of list) { k.off = !isIntersecting; if (isIntersecting) { k.got = k.rough = false; k.asked = rough(k.card).then(() => { k.got = true; }); wait.set(k, k.card); kick(); } else { wait.delete(k); k.width = k.height = 1; } } }, { root, rootMargin: '300px' }), seen = watch($('mine-d'));
const prints = b => printsOf(b).map(i => CARDS[i]), WORTH = ['rainbow', 'gold', 'holo', 'ink', undefined];
const best = b => prints(b).filter(c => have[c.id]).sort((x, y) => (y.version === 3) - (x.version === 3) || WORTH.indexOf(x.finish) - WORTH.indexOf(y.finish) || x.version - y.version)[0]; // 가진 것 가운데 가장 귀한 카드
// 내 카드에 보일 카드: 이름마다 직접 고를 수 있고, 고르지 않으면 가장 귀한 카드가 나온다
let faces = {};
const faceCard = b => (have[faces[b.id]] && prints(b).find(c => c.id === faces[b.id])) || best(b);
const chips = (box, list, now, pick) => box.replaceChildren(...list.map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', key === now); b.onclick = () => { pick(key); album(); box.querySelector('[aria-pressed=true]').focus(); }; return b; }));
function album() {
  const word = $('find').value.trim().replace(/[\s·]/g, ''), any = b => printsOf(b).some(i => have[CARDS[i].id]), of = (c, key) => key === 'all' || (key === 'bad' ? c.bad : key === 'duo' ? c.duo : c.kind === key), inTab = SINGLES.filter(c => of(c, tab) && (!era || c.era === era) && (!word || (any(c) && titleOf(c).replace(/[\s·]/g, '').includes(word)))), got = l => l.filter(any).length;
  $('count').textContent = `모은 카드 ${got(SINGLES)} / ${SINGLES.length}, 겉모습까지 ${owned().length} / ${LINE.length}`; const part = (name, l) => `${name} ${got(l)}/${l.length}`;
  chips($('tabs'), [['all', '전체'], ...Object.entries(KIND), ['bad', '악인'], ['duo', '합심']].map(([key, name]) => [key, part(name, SINGLES.filter(c => of(c, key)))]), tab, key => { tab = key; era = ''; });
  $('eras').hidden = !ERAS[tab]; if (ERAS[tab]) chips($('eras'), [['', ['item', 'gear', 'help'].includes(tab) ? '모든 종류' : '모든 시대'], ...ERAS[tab].map(e => [e, part(e, SINGLES.filter(c => c.kind === tab && c.era === e))])], era, key => { era = key; });
  $('none').hidden = inTab.length > 0; seen.disconnect(); wait.clear();
  $('cards').replaceChildren(...inTab.map(card => {
    const b = document.createElement('button'), top = faceCard(card), n = prints(card).filter(c => have[c.id]).length;
    if (n) { const k = document.createElement('canvas'); k.width = k.height = 1; k.card = top; k.setAttribute('role', 'img'); k.setAttribute('aria-label', titleOf(card)); b.append(k); seen.observe(k); b.onclick = () => detail(card); const t = document.createElement('span'); t.textContent = `${n}/${prints(card).length}`; b.append(t); }
    else { const q = document.createElement('i'); q.textContent = '?'; b.setAttribute('aria-label', '아직 없는 카드'); b.append(q); b.disabled = true; }
    b.setAttribute('aria-current', card.id === singleOf(CARDS[main])); return b;
  }));
}
$('find').oninput = album;
// 한 이름의 모든 버전과 겉모습
function detail(card) {
  $('ot').textContent = card.name; const all = PRINTS[card.base], shows = [card.version];
  $('versions').replaceChildren(...shows.map(v => {
    const list = all[v];
    if (!Object.keys(list).length) return '';
    const s = document.createElement('section'), h = document.createElement('h3'), grid = document.createElement('div'); const rank = stageOf({ ...card, version: v }); h.textContent = versionName(card, v) + (rank ? ` · ${rank}진화 (${card.from ? CARDS[beforeOf(card)].name : versionName(card, rank - 1)}에서)` : ''); grid.className = 'grid';
    grid.append(...Object.entries(list).filter(([, i]) => printsOf(card).includes(i)).map(([finish, i]) => {
      const c = CARDS[i], n = have[c.id] || 0, b = document.createElement('button'), k = document.createElement(n ? 'canvas' : 'i'), t = document.createElement('small'); t.textContent = (FINISH[finish] || '보통') + (n > 1 ? ` ${n}장` : '');
      if (n) { k.width = k.height = 1; k.card = c; k.setAttribute('role', 'img'); k.setAttribute('aria-label', labelOf(c)); wait.set(k, c); b.onclick = () => openBig(printsOf(card).filter(x => have[CARDS[x].id]), i, '진열대에 올리기', x => { if (!putStage(x)) return; $('one-d').close(); $('mine-d').close(); }); } else { k.textContent = '?'; b.disabled = true; }
      b.setAttribute('aria-current', i === main); b.append(k, t); if (!n) return b;
      const cell = document.createElement('div'), pick = document.createElement('button'), on = faceCard(card) === c; pick.className = 'face'; pick.textContent = on ? '표시 중' : '표시하기'; pick.setAttribute('aria-pressed', on); pick.setAttribute('aria-label', `${labelOf(c)} 카드를 내 카드에 ${pick.textContent}`);
      pick.onclick = () => { faces[card.id] = c.id; store.set('faces', JSON.stringify(faces)); $('versions').querySelectorAll('.face').forEach(x => { x.textContent = x === pick ? '표시 중' : '표시하기'; x.setAttribute('aria-pressed', x === pick); }); album(); }; cell.append(b, pick); return cell;
    })); s.append(h, grid); return s;
  }));
  const own = card.version === 3 && creditOf(card.base + '~4'), list = (card.duo ? card.pair.map((id, k) => [['왼쪽', '오른쪽'][k], creditOf(id)]) : [['이', card.version < 4 && (own || creditOf(card.base))]]).filter(([, cr]) => cr); $('credit').hidden = !list.length;
  $('credit').replaceChildren(...list.map(([who, cr]) => {
    const p = document.createElement('span'); p.textContent = `${who} 카드의 그림: ${cr.author} · ${cr.license}`;
    if (cr.url) { const a = document.createElement('a'); a.href = cr.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '위키미디어 공용에서 원본 보기'; p.append(' · ', a); } return p;
  }));
  $('one-d').showModal(); kick();
}

// 3D를 쓸 수 있으면 내 카드는 로비 오른쪽의 방에서 본다. 쓸 수 없으면 위의 창으로 본다
const cardRoom = lobby.room ? createCardRoom(lobby, { have, best, faceCard, thumb: thumbSoft, quick, ready, rough, setFace(b, c) { faces[b.id] = c.id; store.set('faces', JSON.stringify(faces)); }, isMain: i => i === main, onStage: i => stage.includes(i), make: i => craft(i), costOf: i => costOf(CARDS[i]), canMake: i => MAKES.some(l => l.includes(i)) && (have[CARDS[i].id] || 0) < FULL, act: { stage: i => putStage(i) && (toast(`${fullName(CARDS[i])} 카드를 로비 진열대에 올렸어요`), true), main: i => setMain(i) }, onLeave() { lobby.fit(); filmCheck(); setTimeout(() => $('mine').focus({ preventScroll: true }), 750); } }) : null;

/* 로비 진열대: 무대에 세울 카드를 직접 고른다 */
const saveStage = () => { store.set('stage', JSON.stringify(stage.map(i => CARDS[i].id))); lobby.setCards(stage); caption(shown); };
function putStage(i) { // 진열대에 올리고 앞으로 보낸다
  if (!stage.includes(i)) { if (stage.length >= MOST) { toast(`진열대에는 ${MOST}장까지 올려요. 먼저 한 장을 빼 주세요`); return false; } stage = [...stage, i]; saveStage(); }
  lobby.select(i); return true;
}
/* 한지 조각으로 카드 만들기 */
const MADE = ['기본', '활약', '달밤', '위업', '합심'], eyeMake = watch($('make-d')); let makeV = 0, makeK = 'all';
function making() {
  const word = $('mk-find').value.trim().replace(/\s/g, ''), can = i => (have[CARDS[i].id] || 0) < FULL, all = MAKES[makeV].filter(can), of = (c, key) => key === 'all' || (key === 'bad' ? c.bad : key === 'duo' ? c.duo : c.kind === key), kinds = [['all', '전체'], ...Object.entries(KIND), ['bad', '악인'], ['duo', '합심']].filter(([k]) => all.some(i => of(CARDS[i], k))); if (!kinds.some(([k]) => k === makeK)) makeK = 'all';
  const row = (box, list, now, pick) => box.replaceChildren(...list.map(([k, t]) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', k === now); b.onclick = () => { pick(k); making(); $('make-d').scrollTop = 0; box.querySelector('[aria-pressed=true]')?.focus(); }; return b; }));
  row($('mk-vers'), MADE.map((t, v) => [v, t]), makeV, v => { makeV = v; }); row($('mk-kinds'), kinds, makeK, k => { makeK = k; }); makeText();
  const none = i => !have[CARDS[i].id], list = all.filter(i => of(CARDS[i], makeK) && (!word || CARDS[i].name.replace(/\s/g, '').includes(word))).sort((a, b) => none(b) - none(a)); eyeMake.disconnect(); $('mk-none').hidden = list.length > 0; // 아직 없는 카드가 먼저 온다
  pour($('mk-cards'), list, i => { const c = CARDS[i], b = document.createElement('button'), k = document.createElement('canvas'), t = document.createElement('b'), s = document.createElement('small'); k.width = k.height = 1; k.card = c; b.card = i; t.textContent = c.name; b.append(k, t, s); eyeMake.observe(k); makeMark(b); b.onclick = () => openBig([i], i, `조각 ${won(costOf(c))}개로 만들기`, () => craft(i)); return b; }, () => {});
}
const makeText = () => { $('mk-n').textContent = `한지 조각 ${won(purse.bits)}개가 있어요. 한 카드는 ${FULL}장까지 만들 수 있고, 금박과 무지개와 비밀 카드는 뽑기에서만 나와요.`; };
const makeMark = b => { const c = CARDS[b.card], n = have[c.id] || 0, can = purse.bits >= costOf(c); b.className = can ? 'can' : 'far'; b.lastChild.textContent = `조각 ${won(costOf(c))}개${n ? ` · ${n}장 있음` : ''}`; b.setAttribute('aria-label', `${labelOf(c)}, ${b.lastChild.textContent}`); };
function craft(i) { // 조각을 내고 카드 한 장을 만든다
  const c = CARDS[i]; if ((have[c.id] || 0) >= FULL) return toast(`${fullName(c)} 카드는 이미 ${FULL}장 있어요`), false; if (!purse.make(have, i)) return toast(`한지 조각이 ${won(costOf(c) - purse.bits)}개 모자라요. 같은 카드가 ${FULL}장을 넘으면 조각이 돼요`), false;
  store.set('owned', JSON.stringify(have)); sfx(wow(c)); toast(`${fullName(c)} 카드를 만들었어요!`); makeText(); for (const b of $('mk-cards').children) if (b.card === i && have[c.id] >= FULL) b.remove(); else makeMark(b); cardRoom?.refresh(); if ($('mine-d').open) album(); return true;
}
const openMake = () => { $('purse-d').close(); $('mk-find').value = ''; making(); $('make-d').showModal(); $('make-d').scrollTop = 0; }; $('mk-find').oninput = making; $('r-make').onclick = $('m-make').onclick = $('pu-make').onclick = openMake;
document.querySelectorAll('.purse').forEach(b => { b.onclick = () => {
  const c = n => `${won(n)}냥`, rows = [['엽전 모으기', `AI와 결투: 이기면 ${c(PAY.ai.win)}, 지면 ${c(PAY.ai.lose)}`, `온라인 결투: 이기면 ${c(PAY.net.win)}, 지면 ${c(PAY.net.lose)}`, `30장 빠른 대전은 한 판이 짧아서 AI와 결투는 ${c(PAY.ai.win * SHORT)}과 ${c(PAY.ai.lose * SHORT)}, 온라인은 ${c(PAY.net.win * SHORT)}과 ${c(PAY.net.lose * SHORT)}이에요.`, `날마다 첫 승리에 ${c(PAY.first)}을 더 받아요. 중간에 그만두거나 한 기기로 둘이 하면 받지 못해요.`], ['엽전 쓰기', '카드팩과 덱 상자를 사요. 값은 팩마다 적혀 있어요. 장터 가게에서는 날마다 바뀌는 카드 여덟 장을 한 장씩 골라 사요. 처음 시작할 때는 7장짜리 시작 카드 팩 두 개와 시작 덱 하나를 선물로 받아요.'], ['한지 조각', `같은 카드가 ${FULL}장을 넘으면 넘친 카드는 조각이 돼요. 일반 5개, 희귀 20개, 전설 60개, 위업 150개예요.`, '조각을 모으면 원하는 카드를 골라 만들어요. 일반 40개, 희귀 120개, 전설 400개, 위업 1,000개가 들어요.']];
  $('pu-l').replaceChildren(...rows.flatMap(([h, ...l]) => [Object.assign(document.createElement('h3'), { textContent: h }), ...l.map(t => Object.assign(document.createElement('p'), { textContent: t }))])); $('purse-d').showModal();
}; });
const eyeShow = watch($('show-d')); let first = '';
function showcase() {
  const cell = (i, on) => { const b = document.createElement('button'), k = document.createElement('canvas'); k.width = k.height = 1; k.card = CARDS[i]; b.card = i; b.append(k); eyeShow.observe(k); b.onclick = on; return b; };
  const word = $('s-find').value.trim().replace(/\s/g, ''), start = new Set(first.split(',').map(Number)), list = owned().filter(i => !word || CARDS[i].name.replace(/\s/g, '').includes(word)).sort((a, b) => start.has(b) - start.has(a)); eyeShow.disconnect(); // 이미 올린 카드가 맨 앞에 온다
  const marks = () => {
    $('s-count').textContent = `${stage.length} / ${MOST}장`;
    $('s-now').replaceChildren(...stage.map((i, n) => { const b = cell(i, () => { drop(i); ($('s-now').children[Math.min(n, stage.length - 1)] || $('s-find')).focus(); }); b.setAttribute('aria-label', `${labelOf(CARDS[i])} 진열대에서 빼기`); b.append(Object.assign(document.createElement('i'), { textContent: '빼기' })); return b; }));
    for (const b of $('s-cards').children) if (b.card != null) b.setAttribute('aria-pressed', stage.includes(b.card));
  };
  const drop = i => { if (stage.length < 2) return toast('진열대에는 한 장은 있어야 해요'); stage = stage.filter(x => x !== i); saveStage(); marks(); };
  pour($('s-cards'), list, i => { const b = cell(i, () => { if (stage.includes(i)) return drop(i); if (putStage(i)) marks(); }); b.setAttribute('aria-label', labelOf(CARDS[i])); b.setAttribute('aria-pressed', stage.includes(i)); return b; }, () => {}); $('s-none').hidden = list.length > 0; marks();
}
$('s-find').oninput = showcase; $('arrange').onclick = () => { $('s-find').value = ''; first = stage.join(); showcase(); $('show-d').showModal(); $('show-d').scrollTop = 0; };

/* 카드 뽑기 */
let giving = false, fresh = [], extra = [], shelfTab = 'pack';
// 상황에 맞는 안내와 버튼만 보인다
const packText = (msg, ...shows) => { $('packmsg').textContent = msg; for (const id of ['draw', 'tear', 'next1', 'showall', 'join', 'whole', 'other', 'home']) $(id).hidden = !shows.includes(id); };
const packWait = held => { if (held !== true) lobby.pack?.show(); const more = giving ? ['home'] : ['other', 'home'], head = giving ? `시작 선물 ${4 - purse.gifts}/3 · ` : ''; if (lobby.pack) packText(head + (kind.deck ? '뚜껑의 점선을 쭉 그어 여세요' : '위쪽 점선을 쭉 그어 뜯으세요'), 'tear', ...more); else { $('draw').textContent = kind.deck ? '상자 열기' : '뽑기'; packText(giving ? head + kind.name : purse.label(kind), 'draw', ...more); } };
// 팩 고르기
let kind = packOf(null), opened = {}; // opened: 덱마다 뜯은 상자 수
let baked = null; const picture = async src => { const m = new Image(); m.src = src; await m.decode(); const k = document.createElement('canvas'); k.width = m.width; k.height = m.height; k.getContext('2d').drawImage(m, 0, 0); return k; }; // 미리 그려 둔 팩과 상자 그림(js/art-box.js)
if (location.search === '?bake') window.bakeArt = async () => { await document.fonts.ready; const out = {}, url = k => k.toDataURL('image/webp', .9); for (const p of [...PACKS, ...DECKS]) { p.shop = null; const a = await artOf(p); if (p.ai) { out[p.id] = { front: url((await import('./box-view.js')).boxView(p, drawBox(p), drawSide(p))) }; continue; } out[p.id] = { front: url(a.front), ...(a.side && { side: url(a.side), view: url((await import('./box-view.js')).boxView(p, drawBox(p), drawSide(p))) }) }; } return out; };
const artOf = async p => { if (p.shop) return p.shop; if (location.search !== '?bake') try { baked ||= (await import('./art-box.js')).default; const a = baked[p.id]; if (a) return p.shop = { front: await picture(a.front), ...(a.side && { side: await picture(a.side), view: await picture(a.view) }), color: p.tone[p.deck ? 2 : 1] }; } catch { baked = {}; } for (const c of p.deck ? [faceOf(p)] : cardsOn(p)) await loadPhoto(c); return p.shop ||= p.deck ? { front: half(atScale(.8, () => drawBox(p))), side: narrow(drawSide(p)), color: p.tone[2] } : { front: shrink(atScale(.8, () => drawPack(p))), color: p.tone[1] }; }; const half = k => { const n = document.createElement('canvas'); n.width = k.width / 2; n.height = k.height / 2; const c = n.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(k, 0, 0, n.width, n.height); return n; }, narrow = k => { const n = document.createElement('canvas'); n.width = 128; n.height = 496; n.getContext('2d').drawImage(k, 0, 0, 128, 496); return n; };
let goods = [], shelfAt = 0, taking = false;
function shelf() { // 로비 왼쪽 하늘에 카드팩과 덱 상자를 띄운다
  if (!lobby.shop) return shelfFlat(); document.body.classList.remove('pack', 'taken'); document.body.classList.add('shop'); taking = false; const all = shelfTab === 'deck' ? SHELF : PACKS, mine = ++shelfAt;
  goods = all.map(p => ({ p, name: p.name, line: p.line, art: p.shop, count: `${purse.label(p)} · ${p.deck ? (opened[p.id] ? `뜯은 상자 ${opened[p.id]}개` : p.key ? '키워드 덱 60장' : '카드 60장') : (l => `모은 ${l.filter(best).length}/${l.length}`)(inPack(p))}` })); lobby.setMode('shop'); lobby.shop.set(goods); filmCheck();
  $('kinds').replaceChildren(...[['pack', '카드팩 5장'], ['deck', '덱 상자 60장']].map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', key === shelfTab); b.onclick = () => { shelfTab = key; shelf(); $('kinds').querySelector('[aria-pressed=true]').focus(); }; return b; }));
  shopFit();
  $('p-list').replaceChildren(...goods.map((d, n) => { const b = document.createElement('button'); b.textContent = `${d.name}, ${d.line}, ${d.count}`; b.onclick = () => buy(n); b.onfocus = () => { lobby.shop.hover(n); lobby.shop.see(n); }; b.onblur = () => lobby.shop.hover(-1); return b; }));
  (async () => { for (const [n, d] of goods.entries()) { if (d.art) continue; d.art = await artOf(d.p); if (mine !== shelfAt) return; lobby.shop.ready(n); await new Promise(r => setTimeout(r, 30)); } })();
}
const shopFit = () => { if (!document.body.classList.contains('shop')) return; const n = goods.length, wide = innerWidth > innerHeight; lobby.setShop({ top: $('p-top').getBoundingClientRect().bottom + 6, bottom: innerHeight - $('p-tell').getBoundingClientRect().top + 6, cols: wide ? Math.max(Math.min(Math.ceil(n / 2), 7), 5) : 3, rows: wide ? 2 : 4 }); $('p-tell').textContent = lobby.shop.more ? '위아래로 밀면 더 있어요' : '대전을 하면 엽전을 받아요'; }; addEventListener('resize', shopFit);
function buy(n) { // 고른 팩은 앞으로 나오고 다른 팩은 위로 날아간다. 그 자리 공중에서 바로 뜯는다
  if (taking || !goods[n]?.art || poor(goods[n].p)) return; taking = true; lobby.shop.choose(n); sfx('pass'); document.body.classList.add('taken', 'pack'); document.body.classList.remove('shop'); packStart(goods[n].p, true); setTimeout(() => document.body.classList.remove('taken'), 850);
}
const unshop = () => { shelfAt++; document.body.classList.remove('shop', 'taken'); document.body.classList.add('back'); setTimeout(() => document.body.classList.remove('back'), 850); lobby.setMode('ring'); lobby.fit?.(); filmCheck(); setTimeout(() => $('packs').focus({ preventScroll: true }), 900); }; $('p-home').onclick = unshop; $('stage').addEventListener('wheel', e => { if (document.body.classList.contains('shop')) lobby.shop.scroll(e.deltaY * (e.deltaMode === 1 ? 36 : 1)); }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('shop') && !taking && !document.querySelector('dialog[open]')) unshop(); });
function shelfFlat() {
  $('kinds2').replaceChildren(...[['pack', '카드팩 5장'], ['deck', '덱 상자 60장']].map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', key === shelfTab); b.onclick = () => { shelfTab = key; shelfFlat(); $('kinds2').querySelector('[aria-pressed=true]').focus(); }; return b; }));
  $('shelf').replaceChildren(...(shelfTab === 'deck' ? SHELF : PACKS).map(p => {
    const b = document.createElement('button'), k = document.createElement('canvas'), n = document.createElement('b'), t = document.createElement('span'), s = document.createElement('small'), all = p.deck ? [] : inPack(p); k.width = 344; k.height = 496; k.pack = p;
    n.textContent = p.name; t.textContent = p.line; s.textContent = `${purse.label(p)} · ${p.deck ? (opened[p.id] ? `뜯은 상자 ${opened[p.id]}개` : '카드 60장') : `모은 ${all.filter(best).length}/${all.length}`}`; b.append(k, n, t, s); b.onclick = () => { if (poor(p)) return; $('packs-d').close(); packStart(p); }; return b;
  }));
  const todo = [...$('shelf').querySelectorAll('canvas')], step = async () => { const k = todo.shift(); if (!k?.isConnected) return; const p = k.pack; const a = await artOf(p), f = a.view || a.front, c = k.getContext('2d'), z = Math.min(344 / f.width, 496 / f.height); c.imageSmoothingQuality = 'high'; c.drawImage(f, (344 - f.width * z) / 2, (496 - f.height * z) / 2, f.width * z, f.height * z); requestAnimationFrame(step); }; requestAnimationFrame(step);
  if (!$('packs-d').open) $('packs-d').showModal();
}
const shrink = big => { const k = document.createElement('canvas'); k.width = 344; k.height = 496; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(big, 0, 0, 344, 496); return k; };
const poor = p => { const n = purse.lack(p); if (n) toast(`엽전이 ${won(n)}냥 모자라요. AI와 결투에서 이기면 ${PAY.ai.win}냥, 져도 ${PAY.ai.lose}냥을 받아요`); return n > 0; }; // 엽전이 모자라면 알려 준다
async function packStart(p, air, gift = false) { giving = gift; kind = p; if (!gift) store.set('pack', p.id); if (p.deck && !air) await loadPhoto(faceOf(p)); rates(); document.body.classList.add('pack'); lobby.setMode?.('pack', p); $('plain').classList.remove('row'); packWait(air); filmCheck(); lobby.fit?.(); }
const rates = () => { $('rates').hidden = !kind.deck; $('rates').textContent = kind.deck ? deckText(kind) : ''; }; // 덱 상자에만 무엇이 들었는지 적는다. 카드팩의 확률 글은 사용자 요청으로 지웠다(12-29)
const giveStart = () => packStart(purse.gift, false, true); // 새로 시작한 사람이 받는 시작 카드 팩 두 개와 시작 덱을 차례로 뜯는다
function packEnd() { document.body.classList.remove('pack', 'taken'); if (lobby.shop) { document.body.classList.add('back'); setTimeout(() => document.body.classList.remove('back'), 850); } $('plain').classList.remove('row'); lobby.setMode?.('ring'); lobby.select(shown); filmCheck(); lobby.fit?.(); }
function take() { // 값을 치르고 카드 다섯 장을 뽑아 바로 저장한다
  if (giving) purse.opened(); else if (!purse.pay(kind)) return null; const got = kind.deck ? allOf(kind) : pull(kind, Math.random, purse.sure), show = kind.deck ? showOf(kind) : got, before = { ...have }; fresh = show.map((i, k) => !before[CARDS[i].id] && show.indexOf(i) === k);
  if (kind.deck) { opened[kind.id] = (opened[kind.id] || 0) + 1; store.set('decks', JSON.stringify(opened)); }
  if (giving && kind.deck) store.set('mydeck', kind.id); if (!giving && !kind.deck && hasFeat(kind)) purse.saw(got.some(i => CARDS[i].version === 3)); extra = purse.gain(have, got); rates(); store.set('owned', JSON.stringify(have)); for (const i of show) loadPhoto(CARDS[i]); return show;
}
const scraps = () => { const l = extra.filter(Boolean); return l.length ? `. 넘치는 카드 ${l.length}장은 한지 조각 ${won(l.reduce((a, b) => a + b))}개가 되었어요` : ''; };
function finished() {
  if (giving) { $('draw').textContent = purse.gift?.deck ? '시작 덱 뜯기' : '다음 팩 뜯기'; return packText(kind.deck ? `${kind.name}이 내 덱이 되었어요. 대전하기에서 바로 쓸 수 있어요` : `새 카드 ${fresh.filter(Boolean).length}장을 얻었어요`, ...(kind.deck ? ['whole'] : []), ...(purse.gifts ? ['draw'] : []), 'home'); }
  if (kind.deck) { $('draw').textContent = `한 상자 더 ${purse.label(kind)}`; return packText(`${kind.name} 60장을 모두 넘겨 봤어요${scraps()}`, 'whole', 'draw', 'other', 'home'); } const n = fresh.filter(Boolean).length; $('draw').textContent = `한 번 더 뽑기 ${purse.label(kind)}`; packText((n ? `새 카드 ${n}장을 얻었어요` : '모두 가지고 있던 카드예요') + scraps(), 'draw', 'other', 'home'); }
function whole() { // 덱에 든 60장을 장수와 함께 모두 보여 준다
  $('dt').textContent = `${kind.name} 60장`; $('decklist').replaceChildren(...listOf(kind).map(([i, n]) => { const b = document.createElement('div'), k = document.createElement('canvas'), t = document.createElement('small'); k.width = k.height = 1; k.card = CARDS[i]; k.setAttribute('role', 'img'); k.setAttribute('aria-label', labelOf(CARDS[i])); t.textContent = `${CARDS[i].name} ${n}장`; b.append(k, t); wait.set(k, CARDS[i]); return b; }));
  $('deck-d').showModal(); kick();
}
$('whole').onclick = whole; $('join').onclick = () => lobby.pack.join();
$('draw').onclick = () => {
  if (giving && purse.gift !== kind) return giveStart(); if (giving && lobby.pack) return packWait(); if (!giving && poor(kind)) return; if (lobby.pack) return packWait();
  $('plain').classList.add('row'); $('plain').replaceChildren(...take().map(i => { const cr = drawCreature(CARDS[i]), f = drawFace(CARDS[i], cr); f.getContext('2d').drawImage(cr, 0, 0); return f; })); finished();
};
lobby.pack?.on({
  cut: () => sfx('cut'), torn() { sfx('tear'); lobby.pack.fill(take()); packText('두근두근'); },
  flip(i, k) { sfx(wow(CARDS[i])); if (kind.deck) return packText(`${k + 1}/${fresh.length}  ${fullName(CARDS[i])}${fresh[k] ? ' · 새 카드' : ''}`, 'next1', 'whole', 'home'); packText(`${k + 1}/${fresh.length}  ${fullName(CARDS[i])}${stageOf(CARDS[i]) ? ` · ${stageOf(CARDS[i])}진화` : ''}${CARDS[i].version === 3 ? '' : ' · ' + RARE[CARDS[i].rare]}${fresh[k] ? ' · 새 카드' : ''}${extra[k] ? ` · 조각 ${extra[k]}개로` : ''}`, 'next1', ...(k < fresh.length - 1 ? ['showall'] : [])); },
  two() { packText('30장 묶음이 두 개 들어 있어요. 하나로 합쳐 보세요', 'join'); }, join() { sfx('tear'); packText('합치는 중'); },
  pass() { sfx('pass'); if (kind.deck) return; $('packmsg').textContent = '다음 카드는?'; }, sum() { sfx('pass'); finished(); }
});
$('packs').onclick = () => purse.gifts ? giveStart() : shelf(); $('other').onclick = shelf; $('home').onclick = packEnd; $('tear').onclick = () => lobby.pack.tear(); $('next1').onclick = () => lobby.pack.pass(-1); $('showall').onclick = () => lobby.pack.all();
addEventListener('keydown', e => { if (document.body.classList.contains('pack') && lobby.pack && !document.querySelector('dialog[open]')) { if (e.key === 'ArrowLeft') lobby.pack.pass(-1); if (e.key === 'ArrowRight') lobby.pack.pass(1); } });

/* 대전하기: 상대 고르기 → (비디오 화면, 그림 불러오기) → 덱 고르기 → 싸우기 */
let myDeck = DECKS[0], level = 1, friendDeck = DECKS[1], aiDeck = null, duel = false, far = false, turnTo = 0; const battle = createBattle($('arena'), thumb, ready, () => { document.body.classList.remove('fighting'); if (moving) return; if (touring) return change('switch', () => { document.body.classList.add('beat'); trip.open(trip.stage); }, () => { touring = false; trip.after(); }); if (webGame) { webGame = false; change('switch', () => { if (hv.hall.room && !hv.hall.room.match) { far = true; duel = false; document.body.classList.add('prep'); lineup(); lobby.setMode?.('battle'); } else { lobby.setMode?.('ring'); lobby.fit?.(); } }, () => hv.after()); return; } lobby.setMode?.('ring'); lobby.fit?.(); filmCheck(); if (teaching) { const won = teaching === 2; teaching = 0; if (won) setTimeout(() => { if (changing || document.body.classList.contains('fighting') || document.querySelector('dialog[open]')) return; book.open(0, () => setTimeout(lobbyTour, 300)); }, 700); } });
const builder = createBuilder({ have, owned, store, watch, pour, onBattle(id) { useDeck(id); $('battle').click(); } }); $('build').onclick = () => builder.open();
// 싸울 수 있는 내 덱: 상자를 뜯어서 얻은 덱과 직접 만든 덱(사용자 결정). AI는 아무 덱이나 쓴다
// 60장 대전과 30장 빠른 대전(사용자 요청 12-31). 덱도 고른 것도 따로 기억한다. 60장 상자를 가진 사람은 그 30장 덱도 쓴다
let span = 60; const spanOf = d => d?.of || 60, keyFor = k => span === 30 ? k + '30' : k, setSpan = n => { span = n; store.set('span', n); }, useDeck = id => { const d = decks().find(d => d.id === id); setSpan(spanOf(d)); store.set(keyFor('mydeck'), id); };
const mineOnly = d => !!d && !d.ai && (d.mine || opened[(d.whole || d).id] > 0), myDecks = (n = 0) => decks().filter(d => mineOnly(d) && d.ok !== false && (!n || spanOf(d) === n));
const frame1 = () => new Promise(r => setTimeout(r)), decks = () => [...builder.list(), ...DECKS, ...QUICK], foe = () => store.get('friend') || '친구';
let touring = false; // 역사 여행의 한 판을 싸우는 중
// 튜토리얼: 정해진 카드로 하는 연습 대전 뒤에 로비를 둘러본다. teaching: 1 배우는 중, 2 끝까지 마침
const book = createBook($('rules-d'), (i, k) => { const paint = () => { if (!k.isConnected) return; const t = thumb(CARDS[i]); k.width = t.width; k.height = t.height; k.getContext('2d').drawImage(t, 0, 0); }; ready(CARDS[i]).then(paint, paint); });
let teaching = 0; const guide = window.guide = createGuide(), lesson = window.lesson = createLesson(guide), TAUGHT = 300; // 처음 마쳤을 때만 받는 엽전
function teach() { if (changing) return; $('teach-d').close(); const [a, b] = lessonDecks(), kinds = [...new Set([...a, ...b])]; if (store.get('taught') !== 'done') store.set('taught', 'seen'); change('switch', () => { document.body.classList.remove('choose'); document.body.classList.add('fighting'); lobby.setMode?.('battle'); teaching = 1; battle.start(a, b, { level: 0, sharp: true, name: nick, lesson }); }, undefined, { page: true, async wait() { await Promise.all(kinds.map(i => ready(CARDS[i]))); for (const i of kinds) { thumb(CARDS[i]); await frame1(); } } }); }
function lobbyTour() { if (document.body.classList.contains('fighting') || changing || document.querySelector('dialog[open]')) return; const at = id => () => $(id); guide.tour([
  { t: '카드 뽑기', p: '엽전으로 카드팩과 덱 상자를 뜯어 새 카드를 모아요.', to: at('packs') }, { t: '내 카드', p: '모은 카드를 크게 보고, 로비에 세울 카드도 골라요.', to: at('mine') }, { t: '덱 만들기', p: '가진 카드로 나만의 60장 덱이나 빠른 대전용 30장 덱을 만들어요.', to: at('build') },
  { t: '엽전 벌기', p: '리듬 게임, 활쏘기, 감옥탈출, 과거 시험을 하고 엽전을 벌어요.', to: at('earn') }, { t: '장터 가게', p: '엽전으로 원하는 카드를 골라 살 수 있어요.', to: at('stall') }, { t: '대전하기', p: '이제 진짜로 겨뤄 볼 차례예요. 처음에는 역사 여행이나 쉬운 AI부터 해 보세요!', to: at('battle') }], () => $('battle').focus({ preventScroll: true })); }
$('vs-learn').onclick = $('teach-yes').onclick = () => teach(); $('teach-no').onclick = () => { store.set('taught', 'seen'); $('teach-d').close(); $('battle').click(); }; $('teach-d').addEventListener('close', () => { if (store.get('taught') === 'new') store.set('taught', 'seen'); });
$('battle').onclick = () => { if (!myDecks().length) { toast('가진 덱이 없어요. 시작 덱을 먼저 뜯어 보세요'); purse.need(); return giveStart(); } if (store.get('taught') === 'new') return $('teach-d').showModal(); document.body.classList.add('choose'); $('vs-trip').querySelector('small').textContent = trip.line(); filmCheck(); $('vs-ai').focus({ preventScroll: true }); };
const unchoose = () => { document.body.classList.remove('choose'); filmCheck(); $('battle').focus({ preventScroll: true }); }; $('vs-back').onclick = unchoose;
addEventListener('keydown', e => { if (e.key === 'Escape' && !changing && !document.querySelector('dialog[open]')) { if (document.body.classList.contains('choose')) unchoose(); else if (document.body.classList.contains('prep')) $('prep-back').click(); } });
// 덱 상자 그림: 한 번 그려 두고 다시 쓴다
const boxArt = new Map(); const boxOf = d => boxArt.get((d.whole || d).id); async function drawBoxes() { for (const d of decks()) { if (d.mine || d.whole || boxArt.has(d.id)) continue; const a = await artOf(d); boxArt.set(d.id, a.view || a.front); await frame1(); } for (const d of builder.list()) { await ready(faceOf(d)); thumb(faceOf(d)); await frame1(); } }
const copy = k => { const n = document.createElement('canvas'); n.width = k.width; n.height = k.height; n.getContext('2d').drawImage(k, 0, 0); return n; };
function toPrep(two, net = false, then = () => {}) { duel = two; far = net; change('switch', () => { document.body.classList.remove('choose'); document.body.classList.add('prep'); lineup(); lobby.setMode?.('battle'); }, () => { $('prep-decks').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); then(); }, { page: true, async wait() { await drawBoxes(); if (document.body.classList.contains('prep')) lineup(); } }); }
// 역사 여행: 시대를 따라가며 정해진 덱과 겨루는 캠페인. 이기면 다음 시대가 열린다
const trip = window.trip = createTrip($('trip'), { store, purse, sfx, ready, thumb, boxOf, drawBoxes, myDecks: () => myDecks(60), own(i) { const [n] = purse.gain(have, [i]); store.set('owned', JSON.stringify(have)); cardRoom?.refresh(); return n; },
  onLeave: () => change('switch', () => { trip.close(); document.body.classList.remove('beat'); lobby.setMode?.('ring'); lobby.fit?.(); }, () => $('battle').focus({ preventScroll: true })),
  onFight({ mine, deck, level, sharp }) { const kinds = [...new Set([...allOf(mine), ...allOf(deck)])]; touring = true; change('switch', () => { trip.close(); document.body.classList.remove('beat'); document.body.classList.add('fighting'); lobby.setMode?.('battle'); battle.start(mine, deck, { level, sharp, name: nick, home: '지도로' }); }, undefined, { page: true, async wait() { await Promise.all(kinds.map(i => ready(CARDS[i]))); for (const i of kinds) { thumb(CARDS[i]); await frame1(); } } }); } });
$('vs-trip').onclick = () => change('switch', () => { document.body.classList.remove('choose'); document.body.classList.add('beat'); lobby.setMode?.('battle'); trip.open(); }, undefined, { page: true, wait: () => drawBoxes() });
$('vs-ai').onclick = () => toPrep(false); $('vs-man').onclick = () => toPrep(true); $('vs-net').onclick = () => { if (hv) hv.hall.connect(); else online.connect(); toPrep(false, true); };
function lineup() {
  span = store.get('span') === '30' ? 30 : 60; const all = decks().filter(d => spanOf(d) === span), ok = d => d && d.ok !== false, find = (k, or) => { const d = all.find(d => d.id === store.get(keyFor(k))); return ok(d) ? d : or; }; const own = myDecks(span); myDeck = find('mydeck', own[0]); if (!mineOnly(myDeck)) myDeck = own[0]; friendDeck = find('frienddeck', own[1] || own[0]); if (!mineOnly(friendDeck)) friendDeck = own[1] || own[0]; aiDeck = find('aideck', null); turnTo = 0; $('prep').classList.toggle('duel', duel); $('prep').classList.toggle('net', far); $('side-b').disabled = far; $('fight').textContent = far ? invite ? '친구 방에 들어가기' : hv ? '이 덱으로 대전' : '상대 찾기' : '결투 시작'; $('prep-t').textContent = far ? '온라인 결투' : duel ? '한 기기로 둘이' : 'AI와 결투'; $('friend').value = store.get('friend') || '';
  const any = document.createElement('button'); any.className = 'any'; any.deck = null; any.innerHTML = '<span class="box3"><i>?</i></span><b>아무 덱이나</b><small>싸울 때마다 바뀌어요</small>'; any.onclick = () => { aiDeck = null; store.set(keyFor('aideck'), ''); marks(); }; // AI의 덱을 고를 때만 보인다
  $('prep-decks').replaceChildren(any, ...all.map(d => { // 덱 상자. 마우스를 올리면 돌아간다
    const b = document.createElement('button'), box = document.createElement('span'), t = document.createElement('b'), n = document.createElement('small'), a = boxOf(d); box.className = 'box3'; b.deck = d;
    if (a) { const f = copy(a); f.className = 'f'; box.append(f); box.classList.add('shot'); } else if (!d.mine || !thumbs.get(faceOf(d).id)?.fine) { box.classList.add('own'); box.style.background = d.tone?.[1] || '#8a7a6c'; } else { const f = copy(thumb(faceOf(d))); f.className = 'f card'; box.append(f); box.classList.add('own'); }
    t.textContent = d.name; n.textContent = d.ok === false ? `${d.size}/${span}장, 아직 못 써요` : d.mine ? '내가 만든 덱' : d.ai ? 'AI만 쓰는 덱' : span === 30 ? `${d.line} · 30장` : d.line; b.disabled = !ok(d); b.append(box, t, n); b.onclick = () => { if (turnTo && !duel) { aiDeck = d; store.set(keyFor('aideck'), d.id); } else if (turnTo) { friendDeck = d; store.set(keyFor('frienddeck'), d.id); } else { myDeck = d; store.set(keyFor('mydeck'), d.id); if (duel) turnTo = 1; } marks(); }; return b;
  }));
  $('span').replaceChildren(...[[60, '60장 대전', '7점 먼저'], [30, '30장 빠른 대전', '4점 먼저']].map(([n, t, s]) => { const b = document.createElement('button'), m = document.createElement('small'); m.textContent = s; b.append(t, m); b.setAttribute('aria-pressed', n === span); b.onclick = () => { if (n === span) return; setSpan(n); lineup(); $('span').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }; return b; }));
  $('level').replaceChildren(...['쉬운 AI', '보통 AI'].map((n, k) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', k === level); b.onclick = () => { level = k; store.set('level', k); [...$('level').children].forEach(x => x.setAttribute('aria-pressed', x === b)); }; return b; })); $('prep-decks').scrollTop = 0; marks();
}
function marks() { // 누가 어느 덱을 골랐는지
  const theirs = far ? undefined : duel ? friendDeck : aiDeck, them = far ? '상대' : duel ? foe() : 'AI', now = turnTo ? theirs : myDeck; $('prep-decks').firstChild.hidden = duel || !turnTo; for (const b of $('prep-decks').children) { if (b.deck) b.hidden = (duel || !turnTo) && !mineOnly(b.deck); b.setAttribute('aria-pressed', b.deck === now); b.dataset.who = [b.deck === myDeck && (duel ? nick : '내 덱'), b.deck === theirs && (duel || b.deck || turnTo) && them].filter(Boolean).join(', '); }
  $('prep-m').textContent = far ? hv ? '내가 쓸 덱을 고르고 이 덱으로 대전을 누르세요' : '내가 쓸 덱을 고르고 상대 찾기를 누르세요' : duel ? `${turnTo ? foe() : nick} 님이 쓸 덱을 내가 가진 덱에서 고르세요` : turnTo ? 'AI가 쓸 덱을 고르세요' : '내 덱을 고르세요. 새 덱은 덱 상자를 뜯거나 직접 만들어 얻어요'; for (const [id, who, d] of [['side-a', nick, myDeck], ['side-b', them, theirs]]) { $(id).querySelector('b').textContent = who; $(id).querySelector('small').textContent = d ? d.name : far ? '상대가 직접 골라요' : '아무 덱이나'; } $('side-a').setAttribute('aria-pressed', !turnTo); $('side-b').setAttribute('aria-pressed', !!turnTo);
}
$('side-a').onclick = () => { turnTo = 0; marks(); }; $('side-b').onclick = () => { turnTo = 1; marks(); if (!duel) $('prep-decks').scrollTop = 0; }; $('friend').oninput = () => { store.set('friend', $('friend').value.trim().slice(0, 8)); marks(); }; $('rules').onclick = () => book.open();
$('prep-back').onclick = () => change('switch', () => { document.body.classList.remove('prep'); lobby.setMode?.('ring'); lobby.fit?.(); }, () => $('battle').focus({ preventScroll: true }));
$('fight').onclick = () => {
  if (far) return findFoe();
  const others = (span === 30 ? QUICK : DECKS).filter(d => d !== myDeck), other = duel ? friendDeck : aiDeck || others[Math.floor(Math.random() * others.length)], mine = myDeck, kinds = [...new Set([...allOf(mine), ...allOf(other)])];
  change('switch', () => { document.body.classList.remove('prep'); document.body.classList.add('fighting'); lobby.setMode?.('battle'); battle.start(mine, other, { level, name: nick, friend: duel ? foe() === nick ? foe() + ' 2' : foe() : '' }); }, undefined, { page: true, async wait() { await Promise.all(kinds.map(i => ready(CARDS[i]))); for (const i of kinds) { thumb(CARDS[i]); await frame1(); } } });
}; window.battle = battle;
// 두 기기로 하는 대전: 한 사람이 방을 만들고 다른 사람이 그 방을 누르면 시작한다
let hv = null, webGame = false, moving = false; const online = createOnline(CARDS.length), netSay = t => { $('net-m').textContent = t; };
async function findFoe() {
  if (hv) { if (!invite) return hv.menu(); const n = invite; dropInvite(); $('fight').textContent = '이 덱으로 대전'; return hv.enter(n, true); }
  const d = $('net-d'); $('net-l').replaceChildren(); $('net-new').hidden = true; netSay('연결하는 중이에요'); if (!d.open) d.showModal(); const ok = await online.connect(); if (!d.open) return;
  if (!ok) return netSay('지금 이 화면에서는 다른 기기와 이을 수 없어요. 두 기기 모두 Claude에 로그인하고 이 게임을 열었는지 확인해 주세요.'); if (invite) { const n = invite; dropInvite(); $('fight').textContent = '상대 찾기'; enterRoom(n, true); } else if (online.coded) codeRooms(); else openRooms();
}
function openRooms(note = '') { // 지금 열려 있는 방
  $('net-new').hidden = false; $('net-new').textContent = '방 만들기'; $('net-new').onclick = async () => { $('net-l').replaceChildren(); $('net-new').textContent = '취소'; $('net-new').onclick = () => { online.stop(); openRooms(); }; netSay(`${nick} 님의 방을 열었어요. 상대도 이 게임을 열고 대전하기, 온라인 결투, 상대 찾기를 차례로 누른 다음 이 방을 고르면 시작해요.`); meet(await online.host(nick, allOf(myDeck))); };
  online.onrooms = () => {
    const l = online.rooms(); netSay(note || (l.length ? '들어갈 방을 고르거나 방을 만드세요.' : '아직 열린 방이 없어요. 한 사람이 방을 만들면 다른 기기의 이 자리에 보여요.')); const key = JSON.stringify(l); if ($('net-l').key === key && $('net-l').children.length === l.length) return; $('net-l').key = key;
    $('net-l').replaceChildren(...l.map(r => { const b = document.createElement('button'), s = document.createElement('span'); b.textContent = `${r.name} 님의 방`; const other = r.of !== allOf(myDeck).length; s.textContent = r.old ? '새로고침 필요' : `${r.of}장 덱 · ${other ? '덱을 바꿔야 해요' : '들어가기'}`; b.disabled = r.old || other; b.append(s); b.onclick = async () => { $('net-l').replaceChildren(); $('net-new').hidden = true; netSay('방에 들어가는 중이에요'); const got = await online.join(r.peer, nick, allOf(myDeck)); if (got) meet(got); else if ($('net-d').open) openRooms('그 방은 닫혔거나 다른 사람이 먼저 들어갔어요. 다른 방을 고르세요.'); }; return b; }));
  };
}
// 초대 링크: 주소 끝의 #room=방 번호. 인터넷 사이트로 연 게임에만 있다
const WEB = !!window.makeRoom && /^https?:$/.test(location.protocol), OTHER_GAME = '두 사람의 게임 파일이 달라요. 같은 파일로 열어 주세요.'; let invite = WEB && /^#room=(\d{6})$/.exec(location.hash)?.[1] || '', visit = 0;
const dropInvite = () => { invite = ''; if (location.hash) history.replaceState(null, '', location.pathname + location.search); document.body.classList.remove('invited'); $('start').textContent = '시작하기'; };
// 초대받은 사람은 저장 칸을 고르지 않고 바로 결투 준비로 간다. 덱이 없으면 선물 가운데 시작 덱부터 받는다
function answer() {
  const used = Array.from({ length: SLOTS }, (_, n) => n + 1).filter(n => disk.get(`${n}.owned`) != null).sort((a, b) => (+disk.get(`${b}.at`) || 0) - (+disk.get(`${a}.at`) || 0))[0];
  change('fade', () => { enter(used || 1); if (!myDecks().length) { const d = purse.deckNow(); opened[d.id] = (opened[d.id] || 0) + 1; store.set('decks', JSON.stringify(opened)); store.set('mydeck', d.id); purse.gain(have, allOf(d)); store.set('owned', JSON.stringify(have)); toast('시작 덱을 선물로 받았어요. 이 덱으로 결투해요!'); } }, () => { hv.hall.connect(); toPrep(false, true, () => { if (invite && new Set(myDecks().map(d => (d.whole || d).id)).size === 1) findFoe(); /* 60장과 30장은 같은 덱 하나로 센다 */ }); });
}
if (invite) { document.body.classList.add('invited'); $('start').textContent = '초대받은 결투 하기'; }
addEventListener('hashchange', () => { if (WEB && /^#room=\d{6}$/.test(location.hash) && !document.body.matches('.fighting')) location.reload(); });
const NET_FAIL = '연결하지 못했어요. 인터넷이 되는지 확인하고 다시 해 보세요. 학교나 회사 인터넷은 막혀 있을 수 있어요.';
function codeRooms(note = '') { // HTML 파일로 할 때: 방 번호를 알려 주고 들어온다
  const room = online.coded, form = document.createElement('form'), box = document.createElement('input'), go = document.createElement('button'); netSay(note || '방을 만들거나, 상대가 알려 준 방 번호를 넣으세요.'); $('net-new').hidden = false; $('net-new').textContent = '방 만들기';
  form.className = 'code'; box.inputMode = 'numeric'; box.maxLength = 4; box.placeholder = '방 번호 4자리'; box.setAttribute('aria-label', '방 번호 4자리'); box.autocomplete = 'off'; go.textContent = '들어가기'; form.append(box, go); $('net-l').key = ''; $('net-l').replaceChildren(form);
  const wait = t => { $('net-l').replaceChildren(); $('net-new').textContent = '취소'; $('net-new').onclick = () => { online.stop(); codeRooms(); }; netSay(t); }, here = () => $('net-d').open && !$('net-d').started;
  $('net-new').onclick = async () => { wait('방을 만드는 중이에요'); let n; try { n = await room.open(); } catch { if (here()) codeRooms(NET_FAIL); return; } if (!n || !here()) return; const b = document.createElement('b'); b.className = 'number'; b.textContent = n; $('net-l').replaceChildren(b); netSay('상대에게 이 방 번호를 알려 주세요. 상대가 온라인 결투에서 번호를 넣으면 시작해요.'); meet(await online.host(nick, allOf(myDeck))); };
  form.onsubmit = e => { e.preventDefault(); const n = box.value.replace(/\D/g, ''); if (n.length !== 4) return netSay('방 번호 네 자리를 넣어 주세요.'); enterRoom(n); };
}
const inNet = () => $('net-d').open && !$('net-d').started;
async function enterRoom(n, patient = false) { // patient: 초대 링크로 왔을 때. 방을 연 사람이 메신저를 보느라 잠깐 끊겨 있을 수 있어 2분 동안 다시 찾는다
  const room = online.coded, mine = ++visit, here = () => inNet() && mine === visit, back = t => { online.stop(); codeRooms(t); }; $('net-l').key = ''; $('net-l').replaceChildren(); $('net-new').hidden = false; $('net-new').textContent = '취소'; $('net-new').onclick = () => { visit++; back(); }; netSay(patient ? '친구 방에 들어가는 중이에요' : '방에 들어가는 중이에요');
  let got; for (const end = Date.now() + 120000; ;) { got = await room.enter(n); if (!here()) return; if (got !== 'none' || !patient || Date.now() > end) break; netSay('친구 방을 찾고 있어요. 친구가 게임 화면으로 돌아오면 이어져요.'); await new Promise(r => setTimeout(r, 2500)); if (!here()) return; }
  if (got !== 'ok') return back(got === 'none' ? patient ? '친구 방이 닫혀 있어요. 친구에게 새 초대 링크를 부탁해 주세요.' : '그런 방이 없어요. 번호를 다시 확인해 주세요.' : got === 'full' ? '이미 다른 사람이 들어간 방이에요.' : NET_FAIL);
  const [r] = online.rooms(), same = r?.of === allOf(myDeck).length, m = r && !r.old && same && await online.join(r.peer, nick, allOf(myDeck)); if (m) meet(m); else if (here()) back(r?.old ? OTHER_GAME : r && !same ? `상대는 ${r.of}장 덱으로 기다려요. 이 창을 닫고 ${r.of}장 덱을 고른 다음 다시 들어가 주세요.` : '그 방에 들어가지 못했어요. 다시 해 보세요.');
}
async function meet({ link, side, seed, name, deck }) {
  const mine = allOf(myDeck), us = side && name === nick ? nick + ' 2' : nick, them = !side && name === nick ? name + ' 2' : name, two = side ? [deck, mine] : [mine, deck], kinds = [...new Set([...mine, ...deck])]; $('net-d').started = true; $('net-d').close(); sfx(3); while (changing) await new Promise(r => setTimeout(r, 100));
  change('switch', () => { document.body.classList.remove('prep'); document.body.classList.add('fighting'); lobby.setMode?.('battle'); battle.start(...two, { name: side ? them : us, friend: side ? us : them, online: { link, side, seed } }); }, undefined, { page: true, async wait() { await Promise.all(kinds.map(i => ready(CARDS[i]))); for (const i of kinds) { thumb(CARDS[i]); await frame1(); } } });
}
$('net-d').addEventListener('close', () => { if (hv) return; if (!$('net-d').started) online.stop(); $('net-d').started = false; });

// 인터넷 사이트로 연 게임: 랜덤 대전, 방 대전, 비밀 대전(hall.js). 상대가 잡히면 어느 화면에 있든 대전으로 넘어간다
if (WEB) hv = createHallView({ cards: CARDS.length, $, sfx, toast, nick: () => nick, deck: () => { if (!mineOnly(myDeck)) lineup(); return myDeck; }, decks: myDecks, listOf: allOf, setDeck(id) { useDeck(id); lineup(); }, home() { $('battle').focus({ preventScroll: true }); },
  async begin({ link, side, seed, names, decks: two, match }) {
    const kinds = [...new Set(two.flat())]; sfx(3); while (changing) await pause(100); if (link.status === 'gone' && !link.behind) { if (!match) hv.after(); return; }
    change('switch', () => { clearAll(); webGame = true; document.body.classList.add('fighting'); lobby.setMode?.('battle'); battle.start(...two, { name: names[0], friend: names[1], online: { link, side: Math.max(0, side), seed, eye: side < 0, room: !match } }); }, undefined, { page: true, async wait() { await Promise.all(kinds.map(i => ready(CARDS[i]))); for (const i of kinds) { thumb(CARDS[i]); await frame1(); } } });
  } }); window.hv = hv;
function clearAll() { // 지금 열려 있는 화면을 모두 접는다
  moving = true; const b = document.body.classList; try { if (b.contains('fighting')) battle.leave(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (b.contains('pack')) packEnd(); if (b.contains('shop')) unshop(); if (cardRoom?.live) cardRoom.leave(); if (b.contains('beat')) { shut(); market.close(); lobby.land?.(null); lobby.dive?.(0); } } catch (e) { console.error(e); } taking = false; b.remove('choose', 'prep', 'beat', 'trade', 'shop', 'pack', 'taken', 'back', 'beating', 'aiming', 'exam'); moving = false;
}

// 숫자 5를 잇달아 세 번 누르면 모든 카드를 네 장씩 얻는다(덱에 넣을 수 있는 만큼)
let fives = [];
function gainAll() {
  for (const i of LINE) have[CARDS[i].id] = Math.max(have[CARDS[i].id] || 0, 4); store.set('owned', JSON.stringify(have)); if ($('mine-d').open) album(); cardRoom?.refresh(); if ($('packs-d').open) shelfFlat(); if (document.body.classList.contains('shop')) shelf(); sfx(4);
  toast(`모든 카드 ${LINE.length}가지를 네 장씩 얻었어요!`);
}
function toast(text) {
  const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(t.timer); t.timer = setTimeout(() => { t.hidden = true; }, 2200 + text.length * 70); if (!t.showPopover) return; t.popover = 'manual'; t.hidePopover(); t.showPopover();
}
addEventListener('keydown', e => { if (e.repeat || e.target.closest?.('input')) return; if (e.key !== '5') { fives = []; return; } fives = [...fives.filter(x => e.timeStamp - x < 2000), e.timeStamp]; if (fives.length < 3 || document.body.matches('.intro,.title,.slots,.pack,.shop,.beat,.choose,.prep,.fighting') || $('build-d').open) return; fives = []; gainAll(); });

const film = createFilm($('film'), $('stage')); $('filmon').checked = disk.get('film') !== 'off'; // 로비 첫 화면에서만: 다른 창이 열려 있으면 끈다
const filmCheck = () => film.set($('filmon').checked && !document.querySelector('dialog[open]') && !document.body.matches('.intro,.pack,.room,.shop,.beat,.choose,.prep,.fighting')); filmCheck();
const eyes = new MutationObserver(filmCheck); document.querySelectorAll('dialog').forEach(d => eyes.observe(d, { attributes: true, attributeFilter: ['open'] }));
// 화질: 자동은 컴퓨터 빠르기에 맞추고, 나머지는 고른 대로 고정한다
const LOOKS = [['auto', '자동', 0, '컴퓨터 빠르기에 맞춰 저절로 정해요. 느려질 때만 조금 낮추고, 빨라지면 다시 올려요.'], ['low', '낮음', .7, '가장 가볍게 움직여요. 게임이 끊길 때 골라 보세요.'], ['mid', '보통', 1.5, '글씨가 또렷하고 대부분의 컴퓨터에서 부드러워요.'], ['high', '높음', 2, '더 선명해요. 느린 컴퓨터에서는 끊길 수 있어요.'], ['max', '최고', 3, '가장 선명해요. 그래픽 성능이 좋은 컴퓨터에 알맞아요.']];
function quality(pick) {
  if (pick) disk.set('quality', pick); const now = LOOKS.find(l => l[0] === disk.get('quality')) || LOOKS[0]; if (pick || !quality.on) { quality.on = true; lobby.setQuality?.(now[2]); }
  $('looks').replaceChildren(...LOOKS.map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', key === now[0]); b.onclick = () => { quality(key); $('looks').querySelector('[aria-pressed=true]').focus(); }; return b; })); $('look-t').textContent = now[3] + (lobby.dots ? ` 지금 3D 화면은 ${lobby.dots()}칸으로 그려요.` : '');
}
// 음악: 화면에 맞는 곡을 고르고, 크기는 모든 저장 칸이 함께 쓴다
const heard = l => { if (l) disk.set('song', JSON.stringify(l)); const t = music?.title, b = $('song-next'), off = !t; $('song').textContent = t ? `지금 나오는 곡: ${t}` : disk.get('music') === 'off' ? '음악을 껐어요.' : '곧 음악이 나와요.'; b.setAttribute('aria-disabled', off); };
let music = null; music = createMusic(disk.get('music'), (() => { try { return JSON.parse(disk.get('song')) || {}; } catch { return {}; } })(), heard); $('song-next').onclick = () => { if (music.title) music.next(); };
const tuneOf = b => b.matches('.intro,.beating') ? '' : b.matches('.fighting,.prep,.aiming') ? 'battle' : 'walk'; let scene = null;
const listen = () => { const n = tuneOf(document.body); if (n !== scene) { scene = n; music.scene(n); } }; new MutationObserver(listen).observe(document.body, { attributes: true, attributeFilter: ['class'] });
$('arena').addEventListener('pay', e => { if (teaching) { teaching = e.detail.won ? 2 : 1; const fresh = e.detail.won && store.get('taught') !== 'done'; if (fresh) { purse.earn(TAUGHT); store.set('taught', 'done'); } $('over-p').hidden = false; $('over-p').textContent = `${fresh ? `상으로 엽전 ${TAUGHT}냥을 받았어요. ` : ''}대전 중에 카드를 누르면 설명을 볼 수 있어요.`; return; } const l = purse.reward(e.detail.won, e.detail.net, e.detail.short); $('over-p').hidden = false; $('over-p').textContent = `엽전 ${won(l.reduce((s, [, n]) => s + n, 0))}냥을 받았어요${l.length > 1 ? ` (${l.map(([t, n]) => `${t} ${n}냥`).join(', ')})` : ''}`; if (touring) { const t = trip.result(e.detail); if (t) $('over-p').append(document.createElement('br'), t); } });
$('arena').addEventListener('fight', () => music.scene('battle')); $('arena').addEventListener('result', e => music.once(e.detail ? 'win' : 'lose')); window.music = music;
function loudness(pick) {
  if (pick) { disk.set('music', pick); music.set(pick); } const now = LOUD.some(l => l[0] === disk.get('music')) ? disk.get('music') : 'mid';
  heard(); $('louds').replaceChildren(...LOUD.map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', key === now); b.onclick = () => { loudness(key); $('louds').querySelector('[aria-pressed=true]').focus(); }; return b; }));
}
loudness(); quality();
// 길놀이: 엽전을 버는 리듬게임. 노는 동안에는 배경 음악과 뒤쪽 무대를 쉬게 한다
const loudOf = () => LOUD.find(l => l[0] === disk.get('music'))?.[2] ?? .42;
const shut = () => { hub.close(); for (const p of Object.values(plays)) p.close(); }, unplay = () => { const from = Object.keys(plays).find(k => !$(k).hidden); shut(); if (hub.land) { lobby.setMode('ring'); lobby.land(hub.land); } hub.open(from); }; // 놀이에서 나오면 놀이 고르는 화면으로
const beat = window.beat = createBeat($('beat'), { store, disk, earn: n => purse.earn(n), volume: () => Math.min(1, (loudOf() || .42) * 1.5), quiet: () => !loudOf(), onPlay: on => document.body.classList.toggle('beating', on), onLeave: unplay });
// 활쏘기: 과녁을 맞히는 놀이
const aim = window.aim = createAim($('aim'), { store, earn: n => purse.earn(n), onPlay: on => document.body.classList.toggle('aiming', on), onLeave: unplay });
// 감옥탈출: 물건을 골라 탈옥하는 놀이
const jail = window.jail = createJail($('jail'), { store, earn: n => purse.earn(n), onPlay: on => document.body.classList.toggle('aiming', on), onLeave: unplay });
// 과거 시험: 역사 문제를 푸는 놀이
const byName = new Map(BASE.map(b => [b.name, b])), exam = window.exam = createExam($('exam'), { store, earn: n => purse.earn(n), onPlay: on => document.body.classList.toggle('exam', on), onLeave: unplay, async card(name) { const b = byName.get(name); if (!b) return null; await Promise.race([ready(b), pause(4000)]); return thumb(b); } });
const plays = { beat, aim, jail, exam }, hub = window.hub = createHub($('hub'), { lobby, sfx, onPick: k => { shut(); lobby.land?.(null); lobby.setMode?.('battle'); plays[k].open(); }, onLeave: () => travel(false, SKY) });
// 장터 가게: 엽전으로 카드를 한 장씩 고른다
const market = window.market = createMarket($('market'), { purse, have: () => have, own(i) { const c = CARDS[i]; have[c.id] = (have[c.id] || 0) + 1; store.set('owned', JSON.stringify(have)); cardRoom?.refresh(); }, watch, openBig, toast, sfx, lobby, onLeave: () => travel(false, GROUND) });
const pause = ms => new Promise(r => setTimeout(r, ms));
const GROUND = { room: market, dive: 1, button: 'stall' }, SKY = { room: hub, dive: -1, button: 'earn' };
async function travel(go, { room, dive, button }) { // 구름 속을 지나 땅 위의 장터로 내려가거나, 더 높은 하늘로 올라간다(엽전 벌기). 돌아올 때는 거꾸로 움직인다
  if (changing) return; const out = () => { room.close(); document.body.classList.remove('beat', 'trade'); lobby.setMode?.('ring'); lobby.fit?.(); }, focus = () => $(button).focus({ preventScroll: true });
  if (go ? !lobby.info || lobby.calm : !room.land) return go ? change('switch', () => { document.body.classList.add('beat'); lobby.setMode?.('battle'); room.open(); filmCheck(); }) : change('switch', () => { out(); filmCheck(); }, focus);
  changing = true; const mist = $('mist'); document.body.classList.add('changing'); if (go) mist.classList.add('on');
  try {
    if (go) { document.body.classList.add('beat', 'trade'); film.set(false); sfx('pass'); lobby.dive(dive); await pause(620); const land = room.prepare(); await pause(260); if (!land) { lobby.dive(0); lobby.setMode('battle'); document.body.classList.remove('trade'); return room.open(); } room.open(); lobby.land(land); const fall = land.fall(true); mist.classList.remove('on'); await fall; }
    else { const rise = room.land.fall(false, 1000); await pause(560); mist.classList.add('on'); await rise; lobby.land(null); out(); lobby.dive(0); mist.classList.remove('on'); await pause(500); }
  } catch (e) { console.error(e); lobby.land(null); lobby.dive(0); out(); } finally { mist.classList.remove('on'); changing = false; document.body.classList.remove('changing'); filmCheck(); if (!go) focus(); }
}
$('stall').onclick = () => travel(true, GROUND);
$('earn').onclick = () => travel(true, SKY);
$('stillon').checked = disk.get('motion') === 'less'; $('stillon').onchange = e => { disk.set('motion', e.target.checked ? 'less' : 'full'); location.reload(); };
$('filmon').onchange = e => { disk.set('film', e.target.checked ? 'on' : 'off'); filmCheck(); };
/* 첫 화면과 저장 칸 */
const readJSON = (k, or) => { try { return JSON.parse(store.get(k)) || or; } catch { return or; } };
function enter(n) { // n번 칸의 기록을 불러와 로비로 들어간다
  slot = n; if (disk.get(`${n}.owned`) == null) store.set('taught', 'new'); readCards(); purse.load(disk.get(`${n}.owned`) == null); faces = readJSON('faces', {}); opened = readJSON('decks', {}); nick = store.get('nick') || `플레이어${n}`; level = store.get('level') === '0' ? 0 : 1; kind = SHELF.find(d => d.id === store.get('pack')) || packOf(store.get('pack')); tab = 'all'; era = ''; $('find').value = '';
  store.set('owned', JSON.stringify(have)); store.set('at', Date.now()); builder.load(); main = myMain(); readStage(); lobby.setCards(stage); lobby.select(stage.includes(main) ? main : stage[0]); caption(shown); profile();
  lobby.setMode?.('ring'); document.body.classList.remove('title', 'slots', 'picked'); lobby.fit?.(); filmCheck(); if (!canSave) toast(window.makeRoom ? '이 브라우저는 모은 카드를 저장하지 못해요. 끄기 전에 설정에서 저장 파일을 받아 두세요.' : '이 브라우저는 모은 카드를 저장하지 못해요. 창을 닫으면 사라져요.');
}
let picked = 0, changing = false; // picked: 고른 칸. 0이면 아직 안 고름
const change = (kind, onMid, onDone = () => {}, more = {}) => { // 비디오 화면이 지지직거리는 동안 장면을 바꾼다
  if (changing) return; if (!lobby.info) { (more.wait?.() || Promise.resolve()).finally(() => { onMid(); onDone(); }); return; } changing = true; document.body.classList.add('changing'); film.set(false); let went = false, ended = false; const mid = onMid; onMid = () => { if (went) return; went = true; try { mid(); } catch (e) { console.error(e); } };
  const late = setTimeout(() => { lobby.override = null; $('vhs').getContext?.('2d')?.clearRect(0, 0, $('vhs').width, $('vhs').height); onMid(); end(); }, 15000); // 3D 그림이 멈춰 장면이 안 바뀌면 그냥 넘어간다
  const end = () => { if (ended) return; ended = true; clearTimeout(late); changing = false; document.body.classList.remove('changing'); filmCheck(); onDone(); }; if (kind === 'fade') fadeScene({ onMid, onDone: end }); else switchScene(lobby, $('vhs'), { ...more, kind, onMid, onDone: end });
};
function slotInfo(n) { // 그 칸에 저장된 내용
  if (disk.get(`${n}.owned`) == null) return { n, used: false }; const keep = slot; slot = n;
  const names = new Set(Object.keys(readJSON('owned', {})).map(id => singleOf({ id: renew(id) })).filter(Boolean)), id = renew(store.get('main') || ''), at = +store.get('at'), out = { n, used: true, name: store.get('nick') || `플레이어${n}`, card: CARDS.find(c => c.id === id) || CARDS[0], count: `모은 카드 ${names.size}/${SINGLES.length}`, day: at ? new Date(at).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '에 플레이' : '' };
  slot = keep; return out;
}
function drawTapes() { // 테이프 이름표를 그리고, 화면을 읽어 주는 프로그램과 키보드를 위한 단추도 같은 순서로 둔다
  const list = Array.from({ length: SLOTS }, (_, i) => slotInfo(i + 1)); for (const d of list) if (d.used) d.pic = quick(d.card); lobby.tapes?.set(list);
  Promise.all(list.map(d => d.used && ready(d.card).then(() => { d.pic = thumb(d.card); return true; }))).then(l => { if (l.some(x => x === true)) lobby.tapes?.set(list); });
  $('slots').replaceChildren(...list.map((d, i) => { const b = document.createElement('button'); b.textContent = d.used ? `${d.n}번 칸 ${d.name}, ${d.count}` : `${d.n}번 칸, 비어 있음`; b.onclick = () => pickSlot(i); b.onfocus = () => lobby.tapes?.hover(i); b.onblur = () => lobby.tapes?.hover(-1); return b; }));
}
function slotText(msg, ...buttons) { // buttons: [글, 할 일, 모양]
  $('slotmsg').textContent = msg; $('slotgo').replaceChildren(...buttons.map(([t, fn, cls]) => { const b = document.createElement('button'); b.textContent = t; if (cls) b.className = cls; b.onclick = fn; return b; })); lobby.fit?.();
}
function play(i) { if (changing) return; lobby.tapes?.insert(i); change('tape', () => enter(i + 1), () => purse.gifts ? giveStart() : $('battle').focus({ preventScroll: true })); } // 테이프가 기계에 들어가고 그 칸으로 시작한다
function pickSlot(i, focus = true) { // i: 0~5, 빈 곳을 누르면 -1
  if (changing) return; picked = i < 0 ? 0 : i + 1; lobby.tapes?.pick(i); document.body.classList.toggle('picked', picked > 0); const back = ['다른 칸', () => { const old = picked; pickSlot(-1); $('slots').children[old - 1]?.focus(); }];
  if (!picked) return slotText(lobby.tapes ? '테이프를 끌어 비디오 기계에 꽂으면 시작해요' : '저장 칸을 고르세요', ['처음 화면', () => change('switch', toTitle, () => $('start').focus())]);
  const d = slotInfo(picked);
  if (d.used) slotText([`${d.n}번 칸`, d.name, d.count, d.day].filter(Boolean).join(' · '), ['이어 하기', () => play(i), 'go'], ['지우기', () => { slotText(`${d.n}번 칸 ${d.name}의 카드와 덱을 모두 지울까요? 되돌릴 수 없어요`, ['지우기', () => { for (const k of KEYS) disk.drop(`${d.n}.${k}`); if (slot === d.n) slot = 0; drawTapes(); pickSlot(-1); $('slots').children[i].focus(); }, 'bad'], ['취소', () => pickSlot(i)]); $('slotgo').lastChild.focus(); }], back);
  else slotText(`${d.n}번 칸은 비어 있어요`, ['새로 시작', () => play(i), 'go'], back);
  if (focus) $('slotgo').firstChild.focus({ preventScroll: true });
}
function toTitle() { hv?.hall.queue(false); document.body.classList.remove('slots', 'picked'); document.body.classList.add('title'); lobby.setMode?.('ring'); lobby.fit?.(); }
function toSlots() { hv?.hall.queue(false); document.body.classList.remove('title'); document.body.classList.add('slots'); drawTapes(); lobby.setMode?.('slots'); pickSlot(-1); lobby.fit?.(); }
$('start').onclick = () => invite ? answer() : change('fade', toSlots, () => pickSlot(-1)); $('totitle').onclick = () => { $('me-d').close(); change('switch', toTitle, () => $('start').focus()); }; window.enterSlot = enter;
addEventListener('keydown', e => { if (e.key === 'Escape' && picked && document.body.classList.contains('slots')) pickSlot(-1); });
// 저장 파일: 여섯 칸의 기록을 파일로 받아 두었다가 다른 기기나 다른 파일에서 불러온다. HTML 파일로 묶은 게임에만 있다
const SHARED = ['slots', 'film', 'quality', 'music', 'aideck']; $('save-out').hidden = $('save-in').hidden = !window.makeRoom;
const saved = () => { const data = {}; for (const k of [...SHARED, ...Array.from({ length: SLOTS }, (_, n) => KEYS.map(k => `${n + 1}.${k}`)).flat()]) { const v = disk.get(k); if (v != null) data[k] = v; } return JSON.stringify({ game: 'wiin-card', data }); };
$('save-out').onclick = () => {
  const a = document.createElement('a'), url = 'data:application/json;charset=utf-8,' + encodeURIComponent(saved()); // 파일로 연 화면에서는 blob 주소를 쓰면 파일 이름이 사라진다
  a.href = url; a.download = 'wiin-card-save.json'; document.body.append(a); a.click(); a.remove(); $('save-t').textContent = '내려받기 폴더에 wiin-card-save.json 파일이 생겨요. 이 파일을 불러오면 카드와 덱이 돌아와요.';
};
$('save-in').onclick = () => $('save-file').click();
$('save-file').onchange = async () => { const f = $('save-file').files[0]; $('save-file').value = ''; if (f) bring(await f.text()); };
// 옮기기 글자: 파일을 못 주고받는 화면(지금 게임 링크)에서 다른 사이트로 기록을 옮길 때 쓴다
// 대전이 멈춘 적이 있으면 그때의 상태를 복사해 줄 수 있다(battle.js rescue)
const stuckNote = () => { try { return localStorage.getItem('cardgame.stuck') || ''; } catch { return ''; } }; new MutationObserver(() => { if ($('set-d').open) $('stuck-copy').hidden = !stuckNote(); }).observe($('set-d'), { attributes: true, attributeFilter: ['open'] });
$('stuck-copy').onclick = async () => { const a = $('save-text'); a.value = stuckNote(); a.hidden = false; $('save-put').hidden = true; try { await navigator.clipboard.writeText(a.value); $('save-t').textContent = '멈춤 기록을 복사했어요. 만든 사람에게 붙여 넣어 보내 주세요.'; } catch { a.select(); $('save-t').textContent = '위의 글을 모두 골라 복사해 주세요.'; } };
$('save-copy').onclick = async () => { const a = $('save-text'); a.value = saved(); a.hidden = false; $('save-put').hidden = true; try { await navigator.clipboard.writeText(a.value); $('save-t').textContent = '기록을 복사했어요. 옮길 게임의 설정에서 붙여넣기를 누르고 붙여 넣으세요.'; } catch { a.focus(); a.select(); $('save-t').textContent = document.execCommand?.('copy') ? '기록을 복사했어요. 옮길 게임의 설정에서 붙여넣기를 누르고 붙여 넣으세요.' : '아래 글자를 모두 골라 복사한 다음, 옮길 게임의 설정에서 붙여넣기를 누르고 붙여 넣으세요.'; } };
$('save-paste').onclick = () => { const a = $('save-text'); a.value = ''; a.hidden = $('save-put').hidden = false; $('save-sure').hidden = true; $('save-t').textContent = '복사해 둔 기록을 아래 칸에 붙여 넣고 가져오기를 누르세요.'; a.focus(); }; $('save-put').onclick = () => bring($('save-text').value.trim());
$('set-d').addEventListener('close', () => { $('save-text').value = $('save-t').textContent = ''; $('save-text').hidden = $('save-put').hidden = $('save-sure').hidden = true; });
function bring(raw) {
  const t = $('save-t'); $('save-sure').hidden = true; let list; try { const j = JSON.parse(raw); if (j.game !== 'wiin-card') throw 0; list = Object.entries(j.data).filter(([k, v]) => typeof v === 'string' && (SHARED.includes(k) || /^[1-6]\./.test(k) && KEYS.includes(k.slice(2)))); if (!list.some(([k]) => k.endsWith('.owned'))) throw 0; } catch { t.textContent = '이 게임의 기록이 아니에요. 처음부터 끝까지 모두 옮겼는지 확인해 주세요.'; return; }
  t.textContent = '지금 이 게임의 기록이 모두 가져온 기록으로 바뀌어요. 되돌릴 수 없어요.'; $('save-sure').hidden = false; $('save-sure').onclick = () => { $('save-sure').hidden = true; slot = 0; for (let n = 1; n <= SLOTS; n++) for (const k of KEYS) disk.drop(`${n}.${k}`); for (const [k, v] of list) disk.set(k, v); t.textContent = ''; $('set-d').close(); toast('기록을 가져왔어요. 저장 칸을 고르세요.'); change('switch', toSlots, () => pickSlot(-1)); };
}
// 대전하다가 실수로 창을 닫거나 새로고침하면 한 번 묻는다
addEventListener('beforeunload', e => { if (window.makeRoom && document.body.matches('.fighting') && battle.game && !battle.eye && !$('over-b').open) e.preventDefault(); });
// 기억 장치가 모자라 3D 그림이 멈추면 저절로 되살아나기를 기다리고, 안 되면 알려 준다
$('stage').addEventListener('webglcontextlost', () => { const n = setTimeout(() => toast('그림을 그리는 장치가 멈췄어요. 기록은 남아 있으니 게임을 새로 열어 주세요.'), 5000); $('stage').addEventListener('webglcontextrestored', () => { clearTimeout(n); lobby.fit?.(); }, { once: true }); });
// 시작 연출. 3D를 못 쓰는 컴퓨터에서는 바로 로비를 보여 준다
const reveal = () => { document.body.classList.remove('intro'); };
if (lobby.info) {
  startIntro(lobby, $('vhs'), { onReveal: reveal, onDone: filmCheck });
} else { reveal(); filmCheck(); }
document.body.classList.add('ready'); listen();
