// 과거 시험: 역사 문제를 풀어 엽전을 버는 놀이(사용자 결정). 옛날 과장처럼 초가 다 타기 전에 답을 고른다
import { sfx } from './pack.js';
import { createSparks } from './spark.js';
import { logOf } from './beat.js';
import { QUIZ } from './quiz.js';

export const EXAMS = [
  { id: 'e1', name: '소과', level: '쉬움', line: '선비가 처음 보는 시험', sec: 25, pay: [20, 30, 40], tone: ['#8a7a52', '#5a4c30'], paper: '#f7edd6' },
  { id: 'e2', name: '대과', level: '보통', line: '벼슬길에 오르는 큰 시험', sec: 25, pay: [35, 52, 70], tone: ['#5f7486', '#3a4a57'], paper: '#b5402c' },
  { id: 'e3', name: '전시', level: '어려움', line: '임금 앞에서 보는 마지막 시험', sec: 30, pay: [55, 82, 110], tone: ['#96543f', '#5e3022'], paper: '#b5402c' }
];
export const COUNT = 10, STARS = [6, 8, 10]; const TAU = Math.PI * 2, INK = '#2a1b13', shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// 두루마리와 붓. 놀이 고르는 화면과 시험 고르는 화면에 쓴다
export function scroll(g, x, y, s, seal = true) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#f7edd6'; g.fillRect(-105, -62, 210, 124); g.strokeRect(-105, -62, 210, 124); for (const k of [-1, 1]) { g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(k * 112 - 13, -80, 26, 160, 9); g.fill(); g.stroke(); g.fillStyle = '#d9a441'; g.beginPath(); g.roundRect(k * 112 - 9, -92, 18, 15, 5); g.roundRect(k * 112 - 9, 77, 18, 15, 5); g.fill(); g.stroke(); }
  g.strokeStyle = '#4a3a2e'; g.lineCap = 'round'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { const px = 66 - i * 30; g.beginPath(); for (let k = 0; k < 4 - (i === 3); k++) { g.moveTo(px - 7, -42 + k * 22); g.lineTo(px + 7, -44 + k * 22); if (k % 2) { g.moveTo(px, -49 + k * 22); g.lineTo(px, -37 + k * 22); } } g.stroke(); }
  if (seal) { g.fillStyle = '#c23b22'; g.beginPath(); g.roundRect(-88, 14, 36, 36, 6); g.fill(); g.strokeStyle = '#ffe3cf'; g.lineWidth = 4; g.strokeRect(-80, 22, 20, 20); }
  g.restore();
}
export function brush(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.fillStyle = '#c9954f'; g.beginPath(); g.roundRect(-9, -150, 18, 118, 7); g.fill(); g.stroke(); g.fillStyle = '#7a2f22'; g.beginPath(); g.roundRect(-11, -40, 22, 16, 4); g.fill(); g.stroke(); g.fillStyle = '#2f2621'; g.beginPath(); g.moveTo(-10, -24); g.quadraticCurveTo(-15, 0, 0, 24); g.quadraticCurveTo(15, 0, 10, -24); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// card(이름): 풀이 옆에 보일 카드의 그림을 약속으로 돌려준다
export function createExam(root, { store, earn, onPlay, onLeave, card }) {
  const $ = q => root.querySelector(q), canvas = $('.g-c'), c = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fx = createSparks($('.g-fx'), { calm }), log = logOf(store, 'exam'), decks = EXAMS.map(() => []);
  let exam = EXAMS[0], mode = 'menu', list = [], at = 0, right = 0, missed = [], left = 0, last = 0, id = 0, round = 0, W = 0, H = 0, wall = null;
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- 시험 ---------- */
  function begin(e) {
    round++; exam = e; const n = EXAMS.indexOf(e), pool = decks[n]; if (pool.length < COUNT) { const kept = new Set(pool); pool.push(...shuffle(QUIZ[n].filter(q => !kept.has(q)))); } list = pool.splice(0, COUNT); // 모든 문제가 한 번씩 나온 뒤에 다시 섞는다
    at = right = 0; missed = []; fx.stop(); root.classList.add('playing'); $('#ex-paper').style.visibility = ''; $('#ex-over').hidden = $('#ex-hold').hidden = true; onPlay(true); fit(); ask(); loop();
  }
  function ask() {
    const q = list[at]; mode = 'play'; left = exam.sec; last = 0; $('#ex-n').textContent = `${exam.name} ${at + 1}/${COUNT}`; $('#ex-r').textContent = `맞힌 문제 ${right}`; $('#ex-q').textContent = q.q; $('#ex-why').hidden = true; $('#ex-paper').classList.remove('done'); $('#ex-paper').scrollTop = 0;
    $('#ex-a').replaceChildren(...shuffle([q.a, ...q.no]).map((t, k) => { const b = make('button'); b.append(make('i', '', k + 1), make('span', '', t)); b.text0 = t; b.onclick = () => pick(b); return b; })); if (!calm) $('#ex-paper').animate?.([{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 320, easing: 'ease-out' }); $('#ex-q').focus({ preventScroll: true });
  }
  function pick(b) { // b가 없으면 시간이 다 된 것
    if (mode !== 'play') return; mode = 'told'; const q = list[at], ok = b?.text0 === q.a, my = round, n = at; for (const x of $('#ex-a').children) { x.disabled = true; if (x.text0 === q.a) x.className = 'yes'; else if (x === b) x.className = 'no'; else x.className = 'dim'; }
    if (ok) { right++; sfx(3); if (b) { const r = b.getBoundingClientRect(); fx.hit(r.left + 40, r.top + r.height / 2, 60, '#ffe28a', .7); } } else { missed.push(q); sfx('pass'); } $('#ex-r').textContent = `맞힌 문제 ${right}`;
    $('#ex-mark').textContent = ok ? '맞았어요!' : b ? '아쉬워요' : '초가 다 탔어요'; $('#ex-mark').className = ok ? 'ok' : ''; $('#ex-t').textContent = (ok ? '' : `답은 ${q.a}. `) + q.why; $('#ex-next').textContent = at + 1 < COUNT ? '다음 문제' : '결과 보기'; $('#ex-why').hidden = false; $('#ex-paper').classList.add('done');
    const k = $('#ex-card'); k.hidden = !q.card; k.width = 240; k.height = 335; k.removeAttribute('aria-label'); if (q.card) Promise.resolve(card(q.card)).then(p => { if (!p || my !== round || n !== at || mode !== 'told') return; const g = k.getContext('2d'), z = Math.min(240 / p.width, 335 / p.height), w = p.width * z, h = p.height * z; g.imageSmoothingQuality = 'high'; g.drawImage(p, (240 - w) / 2, (335 - h) / 2, w, h); k.setAttribute('aria-label', `${q.card} 카드`); }).catch(() => {});
    $('#ex-next').focus({ preventScroll: true }); $('#ex-why').scrollIntoView?.({ block: 'nearest' });
  }
  function next() { if (mode !== 'told') return; if (++at < COUNT) return ask(); end(); }
  function end() {
    mode = 'end'; cancelAnimationFrame(id); id = 0; $('#ex-paper').style.visibility = 'hidden'; const stars = STARS.filter(n => right >= n).length; let n = 0, first = 0; if (stars) { ({ n, first } = log.win(exam, stars, right / COUNT)); if (n + first) earn(n + first); fx.party(); sfx(4); }
    const full = (log.read().paid[exam.id] || 0) >= exam.pay[2], k = $('#ex-pass'); k.hidden = !stars; if (stars) pass(k, stars); $('#ex-r-t').textContent = stars === 3 ? '장원이에요!' : stars ? '합격했어요!' : '아쉽게 떨어졌어요';
    $('.g-stars').hidden = !stars; $('.g-stars').replaceChildren(...[1, 2, 3].map(k => { const i = make('i', k <= stars ? 'on' : '', '★'); return i; })); $('.g-stars').setAttribute('aria-label', `별 ${stars}개`); $('#ex-r-m').textContent = `${COUNT}문제 가운데 ${right}문제를 맞혔어요.${stars ? '' : ` ${STARS[0]}문제부터 합격이에요.`}`;
    $('.g-pay').hidden = !stars; $('.g-pay').textContent = n + first ? `엽전 ${n + first}냥을 받았어요${first ? ` (별 셋 첫 상 ${first}냥)` : ''}` : full ? '오늘 여기서 받을 엽전은 다 받았어요' : '전보다 별을 더 받으면 엽전을 더 받아요';
    const note = $('#ex-note'); note.hidden = !missed.length; note.replaceChildren(make('b', '', '틀린 문제'), ...missed.map(q => { const p = make('p'); p.append(make('span', '', q.q), make('strong', '', q.a)); return p; })); $('#ex-over').hidden = false; $('#ex-over').scrollTop = 0; $('#ex-again').focus({ preventScroll: true });
  }
  function pass(k, stars) { // 합격 증서. 소과는 흰 종이(백패), 대과와 전시는 붉은 종이(홍패)
    k.width = 460; k.height = 210; const g = k.getContext('2d'), dark = exam.paper !== '#f7edd6', col = dark ? '#fff1d0' : INK, who = store.get('nick') || '선비'; g.fillStyle = exam.paper; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(6, 6, 448, 198, 10); g.fill(); g.stroke(); g.strokeStyle = dark ? '#f1c9a0' : '#b99b6a'; g.lineWidth = 3; g.strokeRect(20, 20, 420, 170); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '26px Jua, sans-serif'; g.fillText(dark ? '홍패' : '백패', 230, 50); let size = 46; do g.font = `${size--}px Jua, sans-serif`; while (g.measureText(who).width > 270); g.fillText(who, 230, 100); g.font = '28px Jua, sans-serif'; g.fillText(`${exam.name} ${stars === 3 ? '장원' : '합격'}`, 230, 154); g.save(); g.translate(392, 146); g.rotate(-.1); g.fillStyle = dark ? '#ffe28a' : '#c23b22'; g.beginPath(); g.roundRect(-26, -26, 52, 52, 7); g.fill(); g.fillStyle = dark ? '#8a2f1f' : '#fff1d0'; g.font = '19px Jua, sans-serif'; g.fillText('급', 0, -11); g.fillText('제', 0, 12); g.restore(); k.setAttribute('aria-label', `${who} 님의 ${exam.name} 합격 증서`);
  }
  function hold() { if (mode !== 'play') return; mode = 'held'; $('#ex-hold').hidden = false; $('#ex-paper').style.visibility = 'hidden'; $('#ex-go').focus({ preventScroll: true }); } // 멈춘 동안 문제를 가린다
  function go() { if (mode !== 'held') return; mode = 'play'; last = 0; $('#ex-hold').hidden = true; $('#ex-paper').style.visibility = ''; }
  function toMenu() { round++; cancelAnimationFrame(id); id = 0; mode = 'menu'; fx.stop(); $('#ex-paper').style.visibility = ''; root.classList.remove('playing'); $('#ex-over').hidden = $('#ex-hold').hidden = true; onPlay(false); menu(); }
  function menu() {
    const l = log.read(); $('.g-list').replaceChildren(...EXAMS.map((f, n) => { const b = make('button'), best = l.best[f.id], left = Math.max(0, f.pay[2] - (l.paid[f.id] || 0)), put = (tag, cls, text) => { const e = make(tag, cls, text); b.append(e); return e; }; b.style.setProperty('--a', f.tone[0]); b.style.setProperty('--b', f.tone[1]); const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = 480; k.height = 210; k.setAttribute('aria-hidden', 'true'); if (n === 2) hall(g, 240, 176, .8); else scroll(g, 240, 106, .78, true); if (n < 2) brush(g, 316, 138, .8, .5); if (n === 1) hat(g, 160, 176, .95); b.append(k); put('em', 'lv', f.level); put('b', '', f.name); put('small', '', f.line);
      put('span', 'st', '').append(...[1, 2, 3].map(k => make('i', k <= (best?.stars || 0) ? 'on' : '', '★'))); put('span', 'won', left ? `오늘 ${left}냥까지` : '오늘 엽전은 다 받았어요'); b.setAttribute('aria-label', `${f.name}, ${f.level}. ${f.line}. 가장 잘한 별 ${best?.stars || 0}개. ${left ? `오늘 ${left}냥까지 받을 수 있어요` : '오늘 엽전은 다 받았어요'}`); b.onclick = () => begin(f); return b; }));
  }

  /* ---------- 그리기 ---------- */
  function hat(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#2a2320'; g.strokeStyle = '#110c0a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 46, 13, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-21, -2); g.lineTo(-17, -44); g.quadraticCurveTo(0, -51, 17, -44); g.lineTo(21, -2); g.quadraticCurveTo(0, 7, -21, -2); g.fill(); g.stroke(); g.restore(); }
  function hall(g, x, y, s) { // 임금이 앉는 큰 전각
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; const box = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }; box(-170, -8, 340, 24, '#bcae98'); box(-150, -28, 300, 20, '#cfc2ac'); box(-124, -92, 248, 64, '#8a4a36'); for (let i = 0; i < 6; i++) box(-124 + i * 47.5 - 5, -92, 11, 64, '#6b2f22'); box(-26, -84, 52, 56, '#f0d9a0');
    const roof = (w, y, h) => { g.fillStyle = '#4c5a5c'; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(-w * .72, y - h * .3, -w * .56, y - h); g.lineTo(w * .56, y - h); g.quadraticCurveTo(w * .72, y - h * .3, w, y); g.quadraticCurveTo(0, y - h * .32, -w, y); g.fill(); g.stroke(); }; roof(176, -86, 44); box(-82, -140, 164, 16, '#6f8a6a'); roof(120, -134, 42); g.restore();
  }
  function man(g, x, y, s, k) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = ['#e9dfcc', '#d8d6d0', '#dccbb0', '#c9d0cf'][k % 4]; g.beginPath(); g.moveTo(-40, 36); g.quadraticCurveTo(-42, -8, -15, -16); g.lineTo(15, -16); g.quadraticCurveTo(42, -8, 40, 36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3a2b22'; g.beginPath(); g.ellipse(0, -26, 15, 17, 0, 0, TAU); g.fill(); hat(g, 0, -34, .82); g.restore(); } // 돌아앉은 선비
  function fit() {
    const d = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); wall = document.createElement('canvas'); wall.width = canvas.width; wall.height = canvas.height; const g = wall.getContext('2d'); g.scale(d, d); const s = Math.min(1.7, Math.max(.8, W / 760)), base = H * .4;
    g.fillStyle = '#9a8b78'; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= W; x += 8) g.lineTo(x, base - 34 * s - Math.sin(x / W * 7 + 1) * 26 * s - Math.sin(x / W * 17) * 9 * s); g.lineTo(W, base); g.fill(); hall(g, W / 2, base, s); const q = g.createLinearGradient(0, base, 0, H); q.addColorStop(0, '#d8c7a6'); q.addColorStop(1, '#a58f6c'); g.fillStyle = q; g.fillRect(0, base + 14 * s, W, H); g.strokeStyle = '#8d785833'; g.lineWidth = 3; for (let y = base + 40 * s, k = 1; y < H; y += 26 * k, k *= 1.25) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let r = 0; r < 4; r++) { const z = s * (.42 + r * .2), y = base + (52 + r * r * 26 + r * 44) * s, gap = 118 * z, n = Math.ceil(W / gap / 2) + 1; for (let i = -n; i <= n; i++) man(g, W / 2 + (i + (r % 2) * .5) * gap, y, z, i * 7 + r * 3 + 99); }
  }
  function paint(now) { // 남은 시간은 타 들어가는 초로 보인다
    c.clearRect(0, 0, W, H); if (wall) c.drawImage(wall, 0, 0, W, H); const k = Math.max(0, left / exam.sec), r = $('#ex-candle').getBoundingClientRect(), b = root.getBoundingClientRect(), x = r.left - b.left + r.width / 2, y = r.bottom - b.top, h = (r.height - 26) * k; $('#ex-sec').textContent = Math.ceil(left); $('#ex-candle').classList.toggle('low', left <= 5 && mode === 'play');
    candle.width = 64; candle.height = 168; const g = candle.getContext('2d'); g.lineWidth = 4; g.strokeStyle = INK; g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(8, 150, 48, 14, 5); g.fill(); g.stroke(); const t = 150 - 108 * k; g.fillStyle = '#f3e6cb'; g.beginPath(); g.roundRect(19, t, 26, 150 - t, 5); g.fill(); g.stroke(); if (k > 0) { const f = calm ? 0 : Math.sin(now / 90) * 2; for (const [w, hh, col] of [[11, 28, '#ff9a3c'], [6, 17, '#ffe28a']]) { g.fillStyle = col; g.beginPath(); g.moveTo(32, t - 4); g.quadraticCurveTo(32 - w * 1.5, t - 6, 32 + f, t - 4 - hh); g.quadraticCurveTo(32 + w * 1.5, t - 6, 32, t - 4); g.fill(); } }
  }
  const candle = $('#ex-candle canvas');
  function loop() { cancelAnimationFrame(id); const my = round, tick = now => { if (my !== round || mode === 'end' || mode === 'menu') return; id = requestAnimationFrame(tick); if (mode === 'play') { if (last) left = Math.max(0, left - Math.min(.25, (now - last) / 1000)); last = now; if (left <= 0) pick(null); } else last = 0; paint(now); }; id = requestAnimationFrame(tick); }

  addEventListener('keydown', e => {
    if (root.hidden) return; if (e.key === 'Escape') { if (mode === 'play') hold(); else if (mode === 'held') go(); else if (mode === 'end' || mode === 'told') toMenu(); else if (mode === 'menu') onLeave(); return; }
    if (mode === 'play' && /^[1-4]$/.test(e.key) && !e.repeat) pick($('#ex-a').children[e.key - 1]);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); }); addEventListener('resize', () => { if (!root.hidden && mode !== 'menu') fit(); });
  $('.g-stop').onclick = () => mode === 'told' ? toMenu() : hold(); $('#ex-go').onclick = go; $('#ex-out').onclick = $('#ex-list').onclick = toMenu; $('#ex-again').onclick = () => begin(exam); $('#ex-next').onclick = next; $('.g-home').onclick = () => onLeave();
  return { open() { root.hidden = false; toMenu(); $('.g-list button')?.focus({ preventScroll: true }); }, close() { toMenu(); root.hidden = true; }, get mode() { return mode; }, get now() { return list[at]; }, hurry(n) { left = n; } }; // 뒤의 것들은 검사할 때 쓴다
}
