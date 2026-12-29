// 활쏘기: 나타나는 과녁을 재빨리 눌러 맞히는 에임테스트. 엽전을 번다(사용자 요청)
import { sfx } from './pack.js';
import { createSparks } from './spark.js';
import { logOf, payFor } from './beat.js';

// count 과녁 수, size 화면에 견준 반지름, least 가장 작은 반지름, life 떠 있는 시간(초), most 함께 뜨는 수, move 움직이는 과녁의 비율, jars 쏘면 안 되는 장독 수, lights 등불(놓칠 수 있는 수)
export const FIELDS = [
  { id: 'a1', name: '활터의 아침', level: '쉬움', line: '가만히 있는 큰 과녁', count: 30, size: .085, least: 34, life: 1.9, most: 1, move: 0, jars: 0, lights: 7, pay: [20, 30, 40], tone: ['#8a8560', '#5c5a3c'] },
  { id: 'a2', name: '흔들리는 과녁', level: '보통', line: '좌우와 위아래로 움직임', count: 36, size: .072, least: 31, life: 1.7, most: 1, move: .7, jars: 0, lights: 6, pay: [35, 52, 70], tone: ['#8d6a5a', '#5f4238'] },
  { id: 'a3', name: '장독대 옆 활쏘기', level: '어려움', line: '두 개씩 나오고 장독은 피하기', count: 44, size: .06, least: 28, life: 1.45, most: 2, move: .45, jars: 10, lights: 6, pay: [55, 82, 110], tone: ['#6f8794', '#435966'] }
];
const STARS = [0, .7, .85], FIX = 15, STRAY = .3, TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
// 한 발의 점수: 맞힌 것 .5, 가운데일수록 .25까지, 빠를수록 .25까지. far 0(가운데)~1(가장자리), used 0~1(떠 있던 시간)
export const worth = (far, used) => .5 + .25 * clamp((1 - far) / .55, 0, 1) + .25 * clamp((1 - used) / .55, 0, 1);

export function mark(g, x, y, r) { g.save(); g.translate(x, y); g.fillStyle = '#2a1c1466'; g.beginPath(); g.ellipse(r * .06, r * .12, r, r, 0, 0, TAU); g.fill(); for (const [k, col] of [[1, '#5a3a26'], [.93, '#f6ead0'], [.72, '#35506a'], [.54, '#f6ead0'], [.36, '#b8442c'], [.12, '#ffe9b0']]) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.fill(); } g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(-r * .3, -r * .42, r * .42, r * .22, -.6, 0, TAU); g.fill(); g.restore(); }

export function createAim(root, { store, earn, onPlay, onLeave }) {
  const $ = q => root.querySelector(q), canvas = $('.g-c'), c = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fx = createSparks($('.g-fx'), { calm }), log = logOf(store, 'aim');
  let field = FIELDS[0], mode = 'menu', W = 0, H = 0, R = 40, t = 0, last = 0, id = 0, line = [], alive = [], gone = [], shots = [], pops = [], sum = 0, done = 0, strays = 0, combo = 0, top = 0, lights = 0, wait = 0, count = 0, times = [], round = 0, A = null, wall = null;

  /* ---------- 소리 ---------- */
  function twang(hit) { // 시위 소리와 과녁에 꽂히는 소리
    try { A ||= new (window.AudioContext || window.webkitAudioContext)(); if (A.state !== 'running') A.resume(); const now = A.currentTime, ding = (f0, f1, at, sec, v, type) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, now + at); o.frequency.exponentialRampToValueAtTime(f1, now + at + sec); g.gain.setValueAtTime(v, now + at); g.gain.exponentialRampToValueAtTime(.001, now + at + sec); o.connect(g).connect(A.destination); o.start(now + at); o.stop(now + at + sec); }; ding(320, 130, 0, .12, .1, 'triangle'); if (hit === 'jar') { ding(1900, 700, .06, .22, .1, 'square'); ding(900, 300, .08, .2, .1, 'triangle'); } else if (hit) { ding(190, 70, .06, .14, .32, 'sine'); if (hit > .92) ding(1320, 1300, .07, .28, .07, 'sine'); } } catch { /* 소리를 못 쓰는 기기 */ }
  }

  /* ---------- 놀이 ---------- */
  function begin(f) {
    round++; field = f; mode = 'play'; t = 0; last = 0; alive = []; gone = []; shots = []; pops = []; times = []; sum = done = strays = combo = top = 0; lights = f.lights; wait = 0; count = 3; fx.stop(); line = [...Array(f.count).fill('mark'), ...Array(f.jars).fill('jar')]; for (let i = line.length - 1; i > 3; i--) { const j = 3 + Math.floor(Math.random() * (i - 2)); [line[i], line[j]] = [line[j], line[i]]; } // 처음 셋은 언제나 과녁
    root.classList.add('playing'); $('#am-over').hidden = $('#am-hold').hidden = true; onPlay(true); tell(f.jars ? '과녁만 쏘고 장독은 쏘지 마세요' : '과녁이 나타나면 바로 누르세요'); fit(); hud(); loop();
  }
  const place = m => { if (!m.move) return [m.x, m.y]; const a = Math.sin((t - m.at) * m.speed + m.turn) * m.reach; return m.move === 'x' ? [m.x + a, m.y] : [m.x, m.y + a]; };
  function spawn() {
    const kind = line.shift(), r = R * (kind === 'jar' ? 1.05 : 1), move = kind === 'mark' && Math.random() < field.move ? (Math.random() < .6 ? 'x' : 'y') : '', reach = move ? R * rnd(1.3, 2.2) : 0, mx = r + 12 + (move === 'x' ? reach : 0), my = r + (move === 'y' ? reach : 0); let x = 0, y = 0;
    for (let k = 0; k < 40; k++) { x = rnd(mx, W - mx); y = rnd(74 + my, H - 60 - my); if (alive.every(m => { const [a, b] = place(m); return Math.hypot(a - x, b - y) > (r + m.r) * 1.3 + reach + m.reach; }) && (!gone.length || Math.hypot(gone.at(-1).x - x, gone.at(-1).y - y) > R * 2.4)) break; }
    alive.push({ kind, x, y, r, move, reach, speed: rnd(2.2, 3), turn: rnd(0, TAU), at: t, life: field.life * (kind === 'jar' ? .95 : 1) });
  }
  function shoot(x, y, touch) {
    if (mode !== 'play' || count > 0) return; const now = performance.now(); let best = null, near = 9; for (const m of alive) { const [a, b] = place(m), d = Math.hypot(x - a, y - b) / (m.r + (touch && m.kind === 'mark' ? 9 : 2)); if (d <= 1 && d < near) { near = d; best = m; } } // 손가락은 조금 넉넉하게
    shots.push({ x, y, t: now, hit: !!best }); if (!best) { strays++; combo = 0; twang(0); pop('빗나갔어요', '#ffd0b8', x, y - 20); hud(); return; }
    alive = alive.filter(m => m !== best); const [a, b] = place(best); gone.push({ ...best, x: a, y: b, end: now, dx: x - a, dy: y - b, how: 'hit' });
    if (best.kind === 'jar') { twang('jar'); fx.hit(a, b, best.r * 1.6, '#9a5a38', 1); fault('장독이 깨졌어요', a, b - best.r); return; }
    const used = t - best.at, v = worth(near, used / best.life); times.push(used); sum += v; done++; combo++; top = Math.max(top, combo); twang(v); fx.hit(a, b, best.r * 1.3, v > .92 ? '#ffe28a' : '#e8a070', v > .92 ? .8 : .4); pop(v > .92 ? '명중!' : v > .75 ? '좋아요' : '맞았어요', v > .92 ? '#ffe28a' : '#fff3d6', a, b - best.r - 14); if (combo % FIX === 0 && lights < field.lights) { lights++; pop('등불을 되찾았어요', '#ffcf6a', a, b - best.r - 44); } if (done === 2) tell(''); hud();
  }
  function fault(text, x, y) { combo = 0; lights--; pop(text, '#ff9a80', x, y); root.classList.remove('jolt'); void root.offsetWidth; root.classList.add('jolt'); hud(); if (lights <= 0) end(false); }
  const pop = (text, color, x, y) => { pops.push({ text, color, x: clamp(x, 90, W - 90), y: Math.max(y, 90), t: performance.now() }); if (pops.length > 6) pops.shift(); };
  const score = () => clamp((sum - strays * STRAY) / field.count, 0, 1);
  function end(won) {
    mode = 'end'; const my = round, acc = score(), stars = !won ? 0 : acc >= STARS[2] ? 3 : acc >= STARS[1] ? 2 : 1; let n = 0, first = 0; if (won) { ({ n, first } = log.win(field, stars, acc)); if (n + first) earn(n + first); }
    setTimeout(() => { if (my !== round) return; result(won, stars, acc, n, first); }, won ? 700 : 900);
  }
  function result(won, stars, acc, n, first) {
    cancelAnimationFrame(id); id = 0; if (won) { fx.party(); sfx(4); } const mean = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0, full = (log.read().paid[field.id] || 0) >= field.pay[2];
    $('#am-r-t').textContent = won ? '과녁을 다 쏘았어요!' : '등불이 모두 꺼졌어요'; $('.g-stars').replaceChildren(...[1, 2, 3].map(k => { const i = document.createElement('i'); i.className = k <= stars ? 'on' : ''; i.textContent = '★'; return i; })); $('.g-stars').hidden = !won; $('.g-stars').setAttribute('aria-label', `별 ${stars}개`);
    $('#am-r-m').textContent = won ? `점수 ${Math.floor(acc * 100)}점 · 평균 ${mean.toFixed(2)}초 · 잇달아 ${top}번 · 빗나간 화살 ${strays}발` : `과녁 ${field.count}개 가운데 ${done}개를 맞혔어요. 다시 해 볼까요?`;
    $('.g-pay').hidden = !won; $('.g-pay').textContent = n + first ? `엽전 ${n + first}냥을 받았어요${first ? ` (별 셋 첫 상 ${first}냥)` : ''}` : full ? '오늘 여기서 받을 엽전은 다 받았어요' : '전보다 별을 더 받으면 엽전을 더 받아요'; $('#am-over').hidden = false; $('#am-again').focus({ preventScroll: true });
  }
  function hold() { if (mode !== 'play') return; mode = 'held'; $('#am-hold').hidden = false; $('#am-go').focus({ preventScroll: true }); }
  function go() { if (mode !== 'held') return; $('#am-hold').hidden = true; mode = 'play'; count = 3; last = 0; }
  function toMenu() { round++; cancelAnimationFrame(id); id = 0; mode = 'menu'; fx.stop(); root.classList.remove('playing', 'jolt'); $('#am-over').hidden = $('#am-hold').hidden = true; onPlay(false); menu(); }

  /* ---------- 화면 글 ---------- */
  const tell = s => { $('.g-say').textContent = s; };
  function hud() { $('.g-lights').replaceChildren(...Array.from({ length: field.lights }, (_, k) => { const i = document.createElement('i'); i.className = k < lights ? 'on' : ''; return i; })); $('.g-lights').setAttribute('aria-label', `남은 등불 ${lights}개`); $('.g-combo').textContent = combo > 4 ? `${combo}번 잇달아` : ''; $('.g-bar').style.setProperty('--p', 1 - (line.length + alive.length) / (field.count + field.jars)); }
  function menu() {
    const l = log.read(); $('.g-list').replaceChildren(...FIELDS.map(f => { const b = document.createElement('button'), best = l.best[f.id], left = Math.max(0, f.pay[2] - (l.paid[f.id] || 0)); b.style.setProperty('--a', f.tone[0]); b.style.setProperty('--b', f.tone[1]); const put = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; b.append(e); return e; }; b.append(picture(f)); put('em', 'lv', f.level); put('b', '', f.name); put('small', '', f.line); put('span', 'st', '').append(...[1, 2, 3].map(k => { const i = document.createElement('i'); i.textContent = '★'; i.className = k <= (best?.stars || 0) ? 'on' : ''; return i; })); put('span', 'won', left ? `오늘 ${left}냥까지` : '오늘 엽전은 다 받았어요'); b.setAttribute('aria-label', `${f.name}, ${f.level}. ${f.line}. 가장 잘한 별 ${best?.stars || 0}개. ${left ? `오늘 ${left}냥까지 받을 수 있어요` : '오늘 엽전은 다 받았어요'}`); b.onclick = () => begin(f); return b; }));
  }
  function picture(f) { const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = 480; k.height = 210; if (f.id === 'a1') mark(g, 240, 104, 74); else if (f.id === 'a2') { g.globalAlpha = .25; mark(g, 130, 104, 56); g.globalAlpha = .5; mark(g, 190, 104, 56); g.globalAlpha = 1; mark(g, 260, 104, 56); } else { mark(g, 165, 90, 46); jar(g, 255, 122, 48); mark(g, 340, 80, 46); } k.setAttribute('aria-hidden', 'true'); return k; }

  /* ---------- 그리기 ---------- */
  function jar(g, x, y, r) { g.save(); g.translate(x, y); const f = g.createLinearGradient(-r, 0, r, 0); f.addColorStop(0, '#5a3322'); f.addColorStop(.35, '#a9683f'); f.addColorStop(1, '#4a281a'); g.fillStyle = f; g.beginPath(); g.moveTo(-r * .5, -r * .72); g.bezierCurveTo(-r * 1.25, -r * .3, -r * 1.05, r * .6, -r * .5, r * .95); g.lineTo(r * .5, r * .95); g.bezierCurveTo(r * 1.05, r * .6, r * 1.25, -r * .3, r * .5, -r * .72); g.closePath(); g.fill(); g.strokeStyle = '#2e1810'; g.lineWidth = Math.max(2, r * .05); g.stroke(); g.fillStyle = '#7b4a30'; g.beginPath(); g.ellipse(0, -r * .74, r * .62, r * .17, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#ffffff35'; g.beginPath(); g.moveTo(-r * .72, -r * .05); g.quadraticCurveTo(-r * .4, r * .12, 0, r * .1); g.stroke(); g.restore(); }
  function fit() { const d = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); R = Math.max(field.least, Math.min(64, Math.min(W, H) * field.size)); for (const m of alive) { m.x = clamp(m.x, m.r + m.reach, W - m.r - m.reach); m.y = clamp(m.y, 74 + m.r + m.reach, H - 60 - m.r - m.reach); } backdrop(d); }
  function backdrop(d) { // 활터 풍경은 한 번만 그려 둔다
    wall = document.createElement('canvas'); wall.width = canvas.width; wall.height = canvas.height; const g = wall.getContext('2d'); g.scale(d, d); const hill = (y, h, f, p, a, b) => { const q = g.createLinearGradient(0, y - h, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, y + Math.sin(x / 1100 * TAU * f + p) * h * .6 + Math.sin(x / 1100 * TAU * f * 2.7 + p * 2) * h * .3); g.lineTo(W, H); g.fill(); };
    hill(H * .5, H * .13, 1.6, 1, '#a39584', '#b9a78f'); hill(H * .64, H * .09, 2.2, 3, '#8b7f6c', '#9c8d74'); hill(H * .8, H * .035, 1, 0, '#8c8460', '#5f5a3e'); g.strokeStyle = '#4c492f66'; g.lineWidth = 2; for (let i = 0; i < W / 9; i++) { const x = (i * 97.3) % W, y = H * .86 + (i * 53.7 % 1000) / 1000 * H * .14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 5 - 2) * 2, y - 9 - i % 7); g.stroke(); }
    for (const [x, s] of [[W * .06, 1], [W * .95, 1.25]]) { g.save(); g.translate(x, H * .86); g.scale(s, s); g.strokeStyle = '#4b3527'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, -60, -4, -140); g.stroke(); for (const [a, b, w] of [[-34, -120, 44], [30, -96, 36], [2, -160, 48]]) { g.fillStyle = '#4f5a3c'; g.beginPath(); g.ellipse(a, b, w, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#66724c'; g.beginPath(); g.ellipse(a - 4, b - 5, w * .8, 10, 0, 0, TAU); g.fill(); } g.restore(); }
  }
  function arrow(x, y, k, a) { // k 0~1: 아래에서 날아와 꽂힌다
    const sx = W / 2 + (x - W / 2) * .55, sy = H + 60, ang = Math.atan2(y - sy, x - sx), px = sx + (x - sx) * k, py = sy + (y - sy) * k, l = 74; c.save(); c.globalAlpha = a; c.translate(px, py); c.rotate(ang); c.lineCap = 'round'; c.strokeStyle = '#3a281d'; c.lineWidth = 6; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, 0); c.stroke(); c.strokeStyle = '#d9b27a'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#b8442c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-l + 2, 0); c.lineTo(-l - 10, s * 9); c.lineTo(-l + 12, s * 8); c.lineTo(-l + 24, 0); c.fill(); } c.restore();
  }
  function paint() {
    const now = performance.now(); c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.drawImage(wall, 0, 0, W, H);
    for (const m of alive) { const [x, y] = place(m), age = t - m.at, k = age / m.life, s = calm ? 1 : Math.min(1, age / .1) * (1 + .12 * Math.max(0, 1 - Math.abs(age - .1) / .08)), r = m.r * s; c.globalAlpha = k > .88 ? clamp((1 - k) / .12, .25, 1) : 1; (m.kind === 'jar' ? jar : mark)(c, x, y, r); if (m.kind === 'mark') { c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#2a1b1377'; c.beginPath(); c.arc(x, y, m.r + 6, 0, TAU); c.stroke(); c.strokeStyle = k > .65 ? '#ff8a6a' : '#fff3d6'; c.beginPath(); c.arc(x, y, m.r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(1 - k, 0, 1)); c.stroke(); } } c.globalAlpha = 1;
    gone = gone.filter(m => now - m.end < 420); for (const m of gone) { const k = (now - m.end) / 420; if (m.how === 'late') { c.globalAlpha = (1 - k) * .5; mark(c, m.x, m.y, m.r * (1 - k * .5)); continue; } if (m.kind === 'jar') continue; const fall = Math.max(0, k - .35) / .65, y = m.y + fall * fall * 60; c.globalAlpha = 1 - fall; mark(c, m.x, y, m.r * (1 + .1 * (1 - k))); arrow(m.x + m.dx, y + m.dy, Math.min(1, k * 420 / 70), 1 - fall); }
    shots = shots.filter(s => now - s.t < 300); for (const s of shots) if (!s.hit) arrow(s.x, s.y, Math.min(1, (now - s.t) / 70), 1 - (now - s.t) / 300);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#2a1b13'; pops = pops.filter(q => now - q.t < 700); for (const q of pops) { const k = (now - q.t) / 700; c.globalAlpha = 1 - k * k; c.font = '25px Jua, sans-serif'; c.lineWidth = 6; c.strokeText(q.text, q.x, q.y - k * 24); c.fillStyle = q.color; c.fillText(q.text, q.x, q.y - k * 24); } c.globalAlpha = 1;
    if (count > 0) { const n = Math.ceil(count); c.font = '100px Jua, sans-serif'; c.lineWidth = 14; c.strokeText(n, W / 2, H * .42); c.fillStyle = '#ffe28a'; c.fillText(n, W / 2, H * .42); }
  }
  function loop() {
    cancelAnimationFrame(id); const tick = now => { id = requestAnimationFrame(tick); if (mode === 'held') return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
      if (mode === 'play') { if (count > 0) count -= dt * 1.4; else { t += dt; wait -= dt; for (const m of [...alive]) if (mode === 'play' && t - m.at > m.life) { alive = alive.filter(q => q !== m); const [x, y] = place(m); if (m.kind === 'mark') { gone.push({ ...m, x, y, end: performance.now(), how: 'late' }); fault('놓쳤어요', x, y - m.r); } else hud(); } if (mode === 'play' && line.length && alive.length < field.most && wait <= 0) { spawn(); wait = field.most > 1 ? .28 : .16; } if (mode === 'play' && !line.length && !alive.length) end(true); } } paint(); }; id = requestAnimationFrame(tick);
  }

  root.addEventListener('pointerdown', e => { if (mode !== 'play' || e.button > 0 || e.target.closest('button')) return; e.preventDefault(); const b = canvas.getBoundingClientRect(); shoot(e.clientX - b.left, e.clientY - b.top, e.pointerType === 'touch'); });
  addEventListener('keydown', e => { if (root.hidden || e.key !== 'Escape') return; if (mode === 'play') hold(); else if (mode === 'held') go(); else if (mode === 'end' && !$('#am-over').hidden) toMenu(); else if (mode === 'menu') onLeave(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); }); addEventListener('blur', () => hold()); addEventListener('resize', () => { if (!root.hidden && mode !== 'menu') { fit(); paint(); } });
  $('.g-stop').onclick = hold; $('#am-go').onclick = go; $('#am-out').onclick = $('#am-list').onclick = toMenu; $('#am-again').onclick = $('#am-re').onclick = () => begin(field); $('.g-home').onclick = () => onLeave();
  return { open() { root.hidden = false; toMenu(); $('.g-list button')?.focus({ preventScroll: true }); }, close() { toMenu(); root.hidden = true; }, get mode() { return mode; }, get marks() { return count > 0 ? [] : alive.map(m => ({ kind: m.kind, p: place(m), r: m.r, age: t - m.at })); }, get lights() { return lights; } }; // 뒤의 것들은 검사할 때 쓴다
}
