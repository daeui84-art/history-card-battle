// 시작 연출: 하얀 화면에 비디오 넣는 소리 → 잠깐 지지직 → 로비
import { FONT } from './cards.js';

const WHITE = 2.2, STATIC = 2.75, END = 4.4; // 게임을 켠 순간부터 잰 시간(초)
const R = Math.random, clamp = v => Math.min(1, Math.max(0, v));

// 테이프 돌아가는 소리, 덜컥, 지지직. 아주 작게.
// 브라우저가 소리를 막으면 화면만 진행하고, 누르거나 키를 치면 그 순간부터 장면에 맞춰 소리가 난다.
function sound(kind = 'intro') {
  let A = null, armed = false;
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return { sync() {}, stop() {} }; }
  const wake = () => A.resume().catch(() => {}), types = ['pointerdown', 'keydown']; for (const k of types) addEventListener(k, wake, true);
  function schedule(T) {
    const out = A.createGain(), now = A.currentTime; out.gain.value = .16; out.connect(A.destination);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    // t: 장면 시간. 이미 지난 부분은 건너뛴다
    const play = (t, len, v, attack, make) => {
      const start = Math.max(0, t - T), rem = t + len - T - start; if (rem < .04) return;
      const g = A.createGain(), at = now + start; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + Math.min(attack, rem / 2)); g.gain.exponentialRampToValueAtTime(.0001, at + rem); g.connect(out);
      const n = make(g, at, rem); n.start(at); n.stop(at + rem + .05);
    };
    const noise = (t, len, v, f, q, attack) => play(t, len, v, attack, g => { const n = A.createBufferSource(), b = A.createBiquadFilter(); n.buffer = buf; n.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; n.connect(b).connect(g); return n; });
    const tone = (t, len, v, f, to, type) => play(t, len, v, .01, (g, at, rem) => { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + rem); o.connect(g); return o; });
    if (kind !== 'intro') { const m = kind === 'tape' ? .3 : 0; if (m) noise(0, .4, .5, 1100, .9, .12); tone(m, .14, 1, 130, 48, 'sine'); noise(m, .07, 1, 1800, .8, .005); noise(m + .1, 1.7, .5, 3800, .4, .04); tone(m + .1, 1.3, .12, 58, 92, 'sawtooth'); return; } // 덜컥, 지지직
    noise(.15, .75, .5, 1100, .9, .25); noise(.55, .06, .5, 2600, 1, .004); // 테이프가 밀려 들어감
    tone(1, .16, 1, 130, 48, 'sine'); noise(1, .08, 1, 1800, .8, .005); tone(1.14, .13, .7, 95, 45, 'sine'); // 덜컥
    tone(1.25, 1.5, .14, 58, 92, 'sawtooth'); noise(1.3, 1, .22, 3200, .5, .3); noise(WHITE, 1.9, .5, 3800, .4, .04); // 모터가 돌고 지지직
  }
  return {
    sync(T) { if (!armed && A.state === 'running') { armed = true; schedule(T); } },
    stop() { for (const k of types) removeEventListener(k, wake, true); A.close().catch(() => {}); }
  };
}

// 비디오 화면 효과: 지지직(snow), 화면이 잡힘(settle)
function createVhs(overlay) {
  const c = overlay.getContext('2d'); let w = 0, h = 0;
  const noise = document.createElement('canvas'); noise.width = noise.height = 256;
  { const g = noise.getContext('2d'), d = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x += 2) { const v = 60 + R() * 165; for (const i of [(y * 256 + x) * 4, (y * 256 + x + 1) * 4]) { d.data[i] = v; d.data[i + 1] = v * .97; d.data[i + 2] = v * .92; d.data[i + 3] = 255; } } g.putImageData(d, 0, 0); }
  const tile = a => { c.globalAlpha = a; const ox = R() * 256, oy = R() * 256; for (let y = -oy; y < h; y += 256) for (let x = -ox; x < w; x += 256) c.drawImage(noise, x, y); c.globalAlpha = 1; };
  const streak = (y, n, a) => { c.fillStyle = `rgba(250,246,238,${a})`; for (let i = 0; i < n; i++) c.fillRect(R() * w, y + (R() - .5) * 16, 8 + R() * 60, 1 + R() * 1.6); };
  function osd(a, sec) { c.globalAlpha = a; const s = Math.max(20, h * .062), m = s * 1.1; c.font = `${s}px ${FONT}`; c.textBaseline = 'top'; c.textAlign = 'left'; const n = String(Math.max(0, Math.floor(sec))).padStart(2, '0');
    for (const [o, col] of [[1.5, 'rgba(30,22,18,.75)'], [0, '#fffaf0']]) { c.fillStyle = col; c.fillText('재생', m + o, m + o); const x = m + s * 2.15 + o, y = m + o; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * .75, y + s * .42); c.lineTo(x, y + s * .84); c.fill(); c.fillText(`00:00:${n}`, m + o, h - m - s + o); } c.globalAlpha = 1; }
  function size() { const k = Math.min(1, 640 / Math.max(innerWidth, innerHeight)); w = Math.round(innerWidth * k); h = Math.round(innerHeight * k); if (overlay.width !== w || overlay.height !== h) { overlay.width = w; overlay.height = h; } c.clearRect(0, 0, w, h); overlay.style.opacity = 1; }
  function snow(q, white, sec) { // 신호 없는 화면
    c.fillStyle = '#8f857b'; c.fillRect(0, 0, w, h); tile(.8); c.fillStyle = `rgba(255,255,255,${.7 * white})`; c.fillRect(0, 0, w, h);
    const y = (q * 1.5 % 1) * h; c.fillStyle = 'rgba(38,30,25,.45)'; c.fillRect(0, y, w, h * .14); streak(y, 26, .8); streak(h * .82, 10, .6); osd(1, sec);
  }
  function settle(stage, q, T, sec) { // q 0: 심하게 흔들림, 1: 깨끗한 화면
    const s = Math.pow(1 - q, 1.6), g = c.createLinearGradient(0, 0, 0, h); [['#897e74', 0], ['#b8ada1', .48], ['#dcd2c5', .82], ['#cbbba8', 1]].forEach(([col, p]) => g.addColorStop(p, col));
    c.fillStyle = g; c.fillRect(0, 0, w, h); const roll = Math.pow(clamp(1 - q / .42), 2) * h * .9; c.drawImage(stage, 0, roll, w, h); if (roll > 1) { c.drawImage(stage, 0, roll - h, w, h); c.fillStyle = 'rgba(30,23,19,.85)'; c.fillRect(0, roll - h * .04, w, h * .05); }
    c.globalAlpha = .4 * s; c.drawImage(overlay, 7, 0); c.globalAlpha = 1; // 번진 색
    for (let y = 0; y < h; y += 7) { const d = (Math.sin(y * .05 + T * 9) * 7 + (R() - .5) * 9) * s * s; if (Math.abs(d) > .6) c.drawImage(overlay, 0, y, w, 7, d, y, w, 7); }
    for (const [o, z] of [[0, 1], [.55, .7]]) { const y = ((T * .42 + o) % 1) * h, H = h * .07 * z; for (let i = 0; i < H; i += 3) c.drawImage(overlay, 0, y + i, w, 3, (R() - .3) * 46 * s, y + i, w, 3); streak(y + H / 2, 26 * s, .75 * s + .1); }
    streak(h * .95, 16 * s, .7 * s); tile(.5 * s * s + .08 * s); c.fillStyle = `rgba(30,23,19,${.13 * (1 - q)})`; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    osd(clamp((.6 - q) * 7), sec); overlay.style.opacity = clamp((1 - q) * 4);
  }
  function veil(q, T, sec) { // 단추와 글자가 있는 화면 위에 얹는 지지직. q 0: 거의 가림, 1: 깨끗함
    const s = Math.pow(1 - q, 1.5); c.clearRect(0, 0, w, h); c.fillStyle = `rgba(143,133,123,${.9 * s * s})`; c.fillRect(0, 0, w, h); tile(.85 * s); for (const [o, z] of [[0, 1], [.55, .7]]) { const y = ((T * .42 + o) % 1) * h; c.fillStyle = `rgba(38,30,25,${.4 * s})`; c.fillRect(0, y, w, h * .1 * z); streak(y, 26 * s, .8 * s); } c.fillStyle = `rgba(30,23,19,${.16 * s})`; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1); osd(clamp((.7 - q) * 5), sec); overlay.style.opacity = 1;
  }
  return { size, snow, settle, veil, white() { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); }, clear() { c.clearRect(0, 0, overlay.width, overlay.height); } };
}

export function startIntro(lobby, overlay, { onReveal, onDone }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tv = createVhs(overlay), audio = sound(); let T = 0, shown = false, over = false;
  function vhs(stage) {
    tv.size(); if (T < WHITE) return tv.white();
    if (T < STATIC) { const q = (T - WHITE) / (STATIC - WHITE); return tv.snow(q, 1 - clamp(q * 4), T - WHITE); }
    tv.settle(stage, (T - STATIC) / (END - STATIC), T, T - WHITE); // 화면이 잡히면서 로비가 나타난다
  }
  function finish() { if (over) return; over = true; lobby.override = null; tv.clear(); setTimeout(audio.stop, 600); if (!shown) onReveal(); onDone(); }
  lobby.override = {
    get showLobby() { return T >= STATIC; },
    advance(dt) { audio.sync(T); T += dt; if (calm && T > WHITE) return finish(); if (T >= STATIC + .7 && !shown) { shown = true; onReveal(); } if (T >= END) finish(); },
    paint() {},
    after(stage) { vhs(stage); }
  };
}

// page: 단추와 글자로 된 화면으로 바꿀 때. wait: 그림을 불러오는 약속. 끝날 때까지(길어도 9초) 지지직거린다
// 화면 바꾸기: 화면이 일그러지다가 지지직거리고, 그 사이에 장면을 바꾼 뒤 다시 화면이 잡힌다
// 노이즈와 지지직 소리 없이 조용히 어두워졌다가 다음 화면이 나타난다
export function fadeScene({ onMid, onDone }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, k = document.createElement('div'); k.style.cssText = 'position:fixed;inset:0;z-index:60;background:#2f2621'; document.body.append(k); const go = (a, b, ms) => k.animate([{ opacity: a }, { opacity: b }], { duration: calm ? 1 : ms, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
  go(0, 1, 260).then(() => { onMid(); return new Promise(r => setTimeout(r, 90)); }).then(() => go(1, 0, 480)).then(() => { k.remove(); onDone(); });
}
export function switchScene(lobby, overlay, { kind = 'switch', page = false, wait, onMid, onDone }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { (wait ? Promise.race([wait(), new Promise(r => setTimeout(r, 9000))]) : Promise.resolve()).finally(() => { onMid(); onDone(); }); return; }
  const tv = createVhs(overlay), audio = sound(kind), OUT = kind === 'tape' ? .95 : .45, SNOW = OUT + .5, FIN = SNOW + 1.4; let T = 0, mid = false, ready = !wait, held = 0;
  if (wait) { wait().catch(() => {}).then(() => { ready = true; }); setTimeout(() => { ready = true; }, 9000); }
  lobby.override = {
    get showLobby() { return T < OUT + .1 || T > SNOW - .1 ; }, // 지지직거리는 동안에는 가려진 3D 장면을 쉬게 해 그림을 빨리 불러온다
    advance(dt) { audio.sync(T); T += dt; if (!ready && T > OUT + .4) { held += T - OUT - .4; T = OUT + .4; } if (T >= OUT + .2 && !mid) { mid = true; onMid(); } if (T >= FIN) { lobby.override = null; tv.clear(); setTimeout(audio.stop, 600); onDone(); } },
    paint() {},
    after(stage) { if (!lobby.override) return; tv.size(); if (page && (T < OUT || T >= SNOW)) return tv.veil(T < OUT ? 1 - T / OUT : (T - SNOW) / (FIN - SNOW), T, T + held); if (T < OUT) tv.settle(stage, .97 - .75 * Math.pow(T / OUT, 1.5), T, T); else if (T < SNOW) tv.snow(((T - OUT) / (SNOW - OUT) + held * .9) % 1, 1 - clamp((T - OUT) * 6), T + held); else tv.settle(stage, (T - SNOW) / (FIN - SNOW), T, T); }
  };
}
