// 카드 그림 부품과 위인 그림. 백성은 art-folk.js, 아이템은 art-item.js에 있다
export const FONT = '"Jua","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
export const INK = '#2c1712';
/* ---------- 그리기 도구 ---------- */
const P = s => new Path2D(s);
const ell = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, 7); return p; };
const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const moved = (p, dx, dy) => { const q = new Path2D(); q.rect(-2000, -2000, 5000, 5000); q.addPath(p, new DOMMatrix().translate(dx, dy)); return q; };
// 물감처럼 칠한다. 빛은 왼쪽 위에서 온다: 그늘과 밝은 면을 여러 겹으로 얇게 겹쳐 둥근 느낌을 내고, 선은 가늘게 긋는다
const LINEN = '#2b1a14', pen = { k: 1 }; // pen.k: 선 굵기. 얼굴과 머리는 만화처럼 굵게 긋는다
function form(c, p, fill, shade, light, d = 16, line = 7) {
  c.save(); c.fillStyle = fill; c.fill(p); c.clip(p);
  const soft = (col, k, n, a) => { c.fillStyle = col; c.globalAlpha = a; for (let i = 1; i <= n; i++) c.fill(moved(p, k * i, k * i), 'evenodd'); };
  if (shade && d) soft(shade, -d * .34, 6, .27); if (light && d) soft(light, d * .2, 5, .2);
  if (d > 4 && (fill === HAIR[0] || fill === '#e4ddd2')) strands(c, light || '#fff', shade);
  else if (d > 4 && (fill === GOLD[0] || fill === '#8796a6')) gleam(c, light);
  c.restore();
  if (line) { c.save(); c.globalAlpha = .82; c.lineWidth = Math.max(1.6, line * .42 * pen.k); c.strokeStyle = LINEN; c.lineJoin = 'round'; c.stroke(p); c.restore(); }
}
function strands(c, light, shade) { // 머리카락과 수염의 결
  c.lineCap = 'round'; for (let i = -46; i <= 46; i++) { const a = i / 46, b = Math.sin(i * 12.9) * 6; c.beginPath(); c.moveTo(320 + a * 60 + b, 60); c.bezierCurveTo(320 + a * 150, 150, 320 + a * 185 + b, 300, 320 + a * 120 + b * 2, 540); c.globalAlpha = i % 3 ? .3 : .22; c.strokeStyle = i % 3 ? shade || '#000' : light; c.lineWidth = i % 3 ? 2.2 : 1.6; c.stroke(); }
}
function gleam(c, light) { // 금속의 번쩍임
  c.globalAlpha = .34; c.strokeStyle = light || '#fff'; for (let i = -6; i < 16; i++) { c.lineWidth = i % 3 ? 5 : 15; c.beginPath(); c.moveTo(i * 62 - 60, 700); c.lineTo(i * 62 + 190, -260); c.stroke(); }
}
function tube(c, p, w, fill, shade, light) {
  c.lineCap = c.lineJoin = 'round';
  for (const [lw, col, dx, dy] of [[w + 5, LINEN, 0, 0], [w, shade, 0, 0], [w * .9, tint(fill, .45), -w * .03, -w * .03], [w * .76, tint(fill, .7), -w * .08, -w * .08], [w * .56, fill, -w * .13, -w * .13], [w * .3, tint(light, .35), -w * .2, -w * .2], [w * .12, tint(light, .6), -w * .24, -w * .24]]) {
    c.save(); c.translate(dx, dy); c.lineWidth = lw; c.strokeStyle = col; c.stroke(p); c.restore();
  }
}
const clearOf = k => k[0] === '#' ? tint(k, 0) : k.replace(/[\d.]+\)$/, '0)');
const glow = (c, x, y, r, col, a = 1, ry = r) => { c.save(); c.translate(x, y); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, clearOf(col)); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
const tint = (hex, a) => { const h = hex.slice(1), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function eye(c, x, y, r, iris) {
  form(c, ell(x, y, r * .86, r), '#fffdf6', null, null, 0, 6);
  c.fillStyle = iris; c.fill(ell(x + r * .08, y + r * .1, r * .62, r * .76));
  c.fillStyle = INK; c.fill(ell(x + r * .1, y + r * .14, r * .38, r * .5));
  c.fillStyle = '#fff'; c.fill(ell(x - r * .2, y - r * .3, r * .25)); c.fill(ell(x + r * .32, y + r * .4, r * .11));
}
const line = (c, p, w = 7, col = INK) => { c.lineCap = c.lineJoin = 'round'; c.lineWidth = col === INK && w <= 9 ? w * .5 * pen.k : w; c.strokeStyle = col; c.stroke(P(p)); };
const cheek = (c, x, y, col) => { c.fillStyle = col; c.fill(ell(x, y, 22, 14)); };

/* ---------- 카드 속 인물 ---------- */
const hold = { left: false, right: false }; // 물건을 든 쪽은 물건과 함께 손을 그리므로 옷에서는 그리지 않는다
const fist = (c, x, y, s = x < 320 ? -1 : 1) => { if (y > 480 && (s < 0 ? hold.left : hold.right)) return; c.save(); c.translate(x, y); c.scale(s * .84, .84); form(c, P('M-22 -8 Q-24 -24 -6 -25 L14 -23 Q25 -20 24 -4 L22 12 Q18 25 0 25 Q-20 24 -22 -8Z'), ...SKIN, 9, 5); for (const k of [-11, 0, 11]) line(c, `M-20 ${k} Q-6 ${k + 3} 6 ${k - 1}`, 2.2, '#8d4a2f'); form(c, P('M-8 -26 Q8 -32 20 -22 Q24 -10 12 -10 Q0 -10 -8 -16Z'), ...SKIN, 4, 4); c.restore(); };
const SKIN = ['#ffdcb4', '#eeb388', '#fff0d8'], HAIR = ['#33272a', '#1b1316', '#6a5558'];
const GOLD = ['#ffd23f', '#d9942a', '#fff3b0'];
function robe(c, col, trim) { // 넓은 소매의 옷과 깃
  form(c, P('M276 376 Q230 388 214 428 Q202 480 194 542 L446 542 Q438 480 426 428 Q410 388 364 376 Q320 398 276 376Z'), ...col, 18);
  form(c, P('M258 382 Q206 390 188 432 Q164 474 150 512 Q176 530 214 514 Q222 474 246 440Z'), ...col, 14); form(c, P('M382 382 Q434 390 452 432 Q476 474 490 512 Q464 530 426 514 Q418 474 394 440Z'), ...col, 14);
  form(c, P('M270 380 L320 446 L370 380 L392 384 L326 474 L314 474 L248 384Z'), trim, null, null, 0, 6);
  fist(c, 184, 490); fist(c, 456, 490);
}
// 만화 얼굴: 큰 눈, 동그란 볼, 단순한 코와 입 (사용자 결정)
function face(c, o = {}) {
  form(c, ell(206, 306, 21, 27), ...SKIN, 7); form(c, ell(434, 306, 21, 27), ...SKIN, 7);
  form(c, P('M320 184 Q436 184 436 294 Q432 404 320 406 Q208 404 204 294 Q204 184 320 184Z'), ...SKIN, 16);
  if (o.calm) for (const x of [266, 374]) line(c, `M${x - 26} 302 Q${x} 326 ${x + 26} 302`, 9); else { eye(c, 266, 304, 29, o.iris || '#8a4a22'); eye(c, 374, 304, 29, o.iris || '#8a4a22'); }
  const b = o.brow || 11; line(c, `M234 ${266 + (o.fierce ? -8 : 0)} Q264 ${o.fierce ? 252 : 246} 292 ${o.fierce ? 272 : 262}`, b, HAIR[0]); line(c, `M406 ${266 + (o.fierce ? -8 : 0)} Q376 ${o.fierce ? 252 : 246} 348 ${o.fierce ? 272 : 262}`, b, HAIR[0]);
  cheek(c, 230, 346, '#ffb59a'); cheek(c, 410, 346, '#ffb59a'); line(c, 'M314 330 Q320 336 327 330', 6, '#c47d52');
}
function lipsOf(c) { c.fillStyle = '#c0493a'; c.fill(ell(320, 376, 14, 5)); }
function beard(c, long) {
  form(c, P(`M250 372 Q274 384 296 378 Q320 390 344 378 Q366 384 390 372 Q384 ${402 + long * .5} 320 ${412 + long} Q256 ${402 + long * .5} 250 372Z`), ...HAIR, 8);
  form(c, P('M320 348 Q288 338 264 366 Q294 374 320 360 Q346 374 376 366 Q352 338 320 348Z'), ...HAIR, 5, 6);
  lipsOf(c, 'no');
}
export const ART = {
  gwanggaeto(c) {
    // 망토와 창
    form(c, P('M234 384 Q140 420 120 534 L520 534 Q500 420 406 384Z'), '#ffb52e', '#d1801a', '#ffe08a', 14);
    c.save(); c.translate(486, 330); c.rotate(.12); form(c, box(-9, -110, 18, 310, 8), '#8a4f22', '#5f3315', null, 5); form(c, P('M0 -206 Q36 -156 20 -104 L-20 -104 Q-36 -156 0 -206Z'), '#e8eef2', '#94a2b0', '#fff', 8); form(c, box(-26, -112, 52, 18, 8), ...GOLD, 5, 6); c.restore();
    const red = ['#d93a26', '#971f14', '#ff8468'];
    form(c, P('M240 380 Q212 460 206 530 L434 530 Q428 460 400 380Z'), ...red, 18);
    c.lineWidth = 5; c.strokeStyle = '#7a170e'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6 + y % 2; x++) { c.beginPath(); c.arc(248 + x * 29 - (y % 2) * 14, 414 + y * 24, 14, .2, 2.94); c.stroke(); }
    form(c, box(212, 470, 216, 24, 8), ...GOLD, 6); form(c, ell(320, 482, 23), ...GOLD, 7);
    form(c, P('M256 382 Q176 386 166 446 Q196 468 238 446Z'), ...GOLD, 10); form(c, P('M384 382 Q464 386 474 446 Q444 468 402 446Z'), ...GOLD, 10);
    form(c, ell(192, 482, 27, 25), ...SKIN, 7); form(c, ell(480, 470, 27, 25), ...SKIN, 7);
    face(c, { fierce: 1, brow: 15 }); beard(c, 10);
    // 머리와 불꽃 금관
    form(c, P('M200 288 Q190 170 320 164 Q450 170 440 288 Q424 236 320 232 Q216 236 200 288Z'), ...HAIR, 10);
    form(c, P('M206 236 Q204 170 178 142 Q216 146 236 176 Q236 130 262 104 Q276 128 282 158 Q296 98 320 66 Q344 98 358 158 Q364 128 378 104 Q404 130 404 176 Q424 146 462 142 Q436 170 434 236 Q320 206 206 236Z'), ...GOLD, 12);
    form(c, ell(320, 170, 17, 23), '#e23b2a', '#971f14', '#ffb0a0', 6, 5); for (const x of [250, 390]) form(c, ell(x, 194, 10), '#38b6d9', '#1c7fae', null, 4, 4);
  },
  yisunsin(c) {
    // 칼
    c.save(); c.translate(484, 400); c.rotate(.2); form(c, P('M-13 40 Q-20 -130 12 -262 Q26 -130 15 40Z'), '#eef4f7', '#9fb0bf', '#fff', 8); form(c, box(-30, 34, 62, 16, 7), ...GOLD, 5, 6); form(c, box(-12, 48, 25, 82, 9), '#7a2c1c', '#4d170e', null, 6); c.restore();
    const blue = ['#2b6fb8', '#164474', '#7fb9ea'];
    form(c, P('M276 376 Q230 388 214 428 Q202 480 194 542 L446 542 Q438 480 426 428 Q410 388 364 376 Q320 398 276 376Z'), ...blue, 18);
    line(c, 'M320 400 L320 528', 6); line(c, 'M206 496 Q320 512 434 496', 12, '#d93a26');
    for (const [x, y] of [[262, 418], [292, 436], [348, 436], [378, 418], [250, 456], [286, 470], [354, 470], [390, 456]]) form(c, ell(x, y, 8), ...GOLD, 3, 4);
    form(c, P('M264 380 Q204 382 184 430 Q172 452 166 474 Q196 488 230 474 Q238 446 252 424Z'), ...blue, 12); form(c, P('M376 380 Q436 382 456 430 Q468 452 474 474 Q444 488 410 474 Q402 446 388 424Z'), ...blue, 12);
    line(c, 'M172 452 Q200 466 230 452', 9, '#d93a26'); line(c, 'M468 452 Q440 466 410 452', 9, '#d93a26');
    fist(c, 188, 490); fist(c, 478, 482);
    form(c, P('M262 376 Q320 412 378 376 L390 398 Q320 440 250 398Z'), '#d93a26', '#971f14', '#ff8468', 7, 6);
    face(c, { fierce: 1, brow: 13 }); beard(c, 26);
    // 투구
    form(c, P('M206 256 Q170 290 180 380 Q214 384 226 350 Q226 296 236 262Z'), ...blue, 9); form(c, P('M434 256 Q470 290 460 380 Q426 384 414 350 Q414 296 404 262Z'), ...blue, 9);
    for (const [x, y] of [[200, 312], [200, 346], [440, 312], [440, 346]]) form(c, ell(x, y, 7), ...GOLD, 3, 4);
    form(c, P('M320 104 Q286 74 300 40 Q320 58 340 40 Q354 74 320 104Z'), '#e23b2a', '#971f14', '#ff9a86', 7);
    form(c, P('M200 260 Q200 124 320 112 Q440 124 440 260Z'), '#3d4a5e', '#222b39', '#8796ab', 16);
    form(c, P('M304 112 L336 112 L342 254 L298 254Z'), ...GOLD, 6, 6); form(c, box(306, 88, 28, 28, 8), ...GOLD, 6, 6);
    form(c, P('M184 262 Q320 208 456 262 Q444 284 424 272 Q320 236 216 272 Q196 284 184 262Z'), ...GOLD, 8);
  },
  seondeok(c) {
    // 긴 머리
    form(c, P('M206 230 Q150 340 176 470 Q220 500 250 460 L390 460 Q420 500 464 470 Q490 340 434 230Z'), ...HAIR, 12);
    robe(c, ['#3f9a4b', '#226433', '#94d68f'], '#ffc0cb');
    form(c, P('M296 466 L344 466 L356 530 L284 530Z'), '#ff9bb0', '#d9607e', '#ffd3dc', 7, 6);
    // 모란
    c.save(); c.translate(466, 440); line(c, 'M0 20 L-6 72', 9, '#226433');
    for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * .8976); form(c, ell(0, -30, 21, 27), '#ff7f9c', '#d94c70', '#ffc3cf', 7, 5); c.restore(); } for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566 + .3); form(c, ell(0, -13, 12, 15), '#ffb3c2', '#ef7f99', null, 4, 4); c.restore(); } form(c, ell(0, 0, 9), ...GOLD, 3, 4); c.restore();
    face(c, { brow: 8, iris: '#2f8a52' }); line(c, 'M300 364 Q320 382 340 364', 9, '#d2374a');
    for (const s of [-1, 1]) { line(c, `M${320 + s * 86} 282 l${s * 13} -11`, 7); }
    form(c, P('M202 300 Q186 176 320 172 Q454 176 438 300 Q430 240 320 222 Q210 240 202 300Z'), ...HAIR, 10);
    // 신라 금관: 나뭇가지 세움 장식과 굽은옥
    for (const x of [246, 320, 394]) { const y = x === 320 ? 66 : 92, p = P(`M${x - 8} 214 L${x - 8} ${y + 78} L${x - 32} ${y + 78} L${x - 32} ${y + 44} L${x - 18} ${y + 44} L${x - 18} ${y + 62} L${x - 8} ${y + 62} L${x - 8} ${y + 34} L${x - 28} ${y + 34} L${x - 28} ${y + 4} L${x - 14} ${y + 4} L${x - 14} ${y + 18} L${x - 8} ${y + 18} L${x} ${y - 14} L${x + 8} ${y + 18} L${x + 14} ${y + 18} L${x + 14} ${y + 4} L${x + 28} ${y + 4} L${x + 28} ${y + 34} L${x + 8} ${y + 34} L${x + 8} ${y + 62} L${x + 18} ${y + 62} L${x + 18} ${y + 44} L${x + 32} ${y + 44} L${x + 32} ${y + 78} L${x + 8} ${y + 78} L${x + 8} 214Z`); form(c, p, ...GOLD, 5, 6); }
    form(c, P('M200 238 Q204 204 320 196 Q436 204 440 238 L436 262 Q320 222 204 262Z'), ...GOLD, 8);
    for (const x of [236, 278, 320, 362, 404]) form(c, ell(x, 216 + Math.abs(x - 320) * .16, 9), '#2fae8c', '#17705a', '#a8f0d8', 4, 4);
    for (const x of [196, 444]) { line(c, `M${x} 250 L${x} 350`, 6, '#d9942a'); for (const y of [276, 306]) form(c, ell(x, y, 8), ...GOLD, 3, 4); form(c, P(`M${x - 9} 346 Q${x + 16} 340 ${x + 13} 364 Q${x + 8} 384 ${x - 10} 382 Q${x + 2} 368 ${x - 9} 362Z`), '#2fae8c', '#17705a', null, 4, 5); }
  },
  jangyeongsil(c) {
    // 뒤쪽 톱니바퀴
    const gear = (x, y, r, n, col) => { const p = new Path2D(); for (let i = 0; i < n * 4; i++) { const a = (i + .5) * Math.PI / (n * 2), q = i % 4 < 2 ? r : r * .8; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); form(c, p, ...col, 12); form(c, ell(x, y, r * .42), '#5b6675', '#3b4452', null, 6, 6); };
    gear(490, 216, 78, 10, GOLD); gear(138, 340, 56, 8, ['#c98a5a', '#8d5a34', '#efc39c']);
    robe(c, ['#6f8fa8', '#47637b', '#b3cedf'], '#fff6e0');
    form(c, box(204, 470, 232, 20, 8), '#3a2c2a', '#1b1316', null, 5, 6); form(c, box(298, 464, 44, 32, 7), ...GOLD, 6, 6);
    // 망치
    c.save(); c.translate(474, 456); c.rotate(.3); form(c, box(-9, -92, 18, 136, 7), '#a4683a', '#6f4220', '#d79b69', 5, 6); form(c, box(-46, -126, 92, 46, 10), '#9aa8b7', '#626f7e', '#dfe8ef', 9); c.restore(); form(c, ell(470, 482, 26, 23), ...SKIN, 7);
    // 두루마리 설계도
    form(c, box(132, 448, 96, 58, 8), '#fff6e0', '#e3c99b', null, 8, 6); c.lineWidth = 4; c.strokeStyle = '#47637b'; c.stroke(ell(166, 477, 15)); line(c, 'M192 466 L214 466', 4, '#47637b'); line(c, 'M192 480 L214 480', 4, '#47637b'); form(c, ell(222, 492, 23, 20), ...SKIN, 7);
    face(c, { brow: 10 }); form(c, P('M320 352 Q296 346 276 362 Q300 370 320 360 Q340 370 364 362 Q344 346 320 352Z'), ...HAIR, 4, 5);
    form(c, P('M296 372 Q320 380 344 372 Q340 392 320 392 Q300 392 296 372Z'), '#8c2a22', null, null, 0, 5);
    line(c, 'M206 254 Q196 280 204 300', 9, HAIR[0]); line(c, 'M434 254 Q444 280 436 300', 9, HAIR[0]);
    // 사모
    const hat = ['#3a3440', '#1d1922', '#80778a'];
    form(c, P('M222 214 Q130 184 104 212 Q106 246 222 240Z'), ...hat, 8); form(c, P('M418 214 Q510 184 536 212 Q534 246 418 240Z'), ...hat, 8);
    form(c, P('M244 214 Q238 104 320 100 Q402 104 396 214Z'), ...hat, 14);
    form(c, P('M198 260 Q194 184 320 176 Q446 184 442 260 Q320 214 198 260Z'), ...hat, 12);
  },
  sejong(c) {
    robe(c, ['#d93a26', '#971f14', '#ff8468'], '#fff6e0');
    form(c, ell(320, 446, 46), ...GOLD, 9); c.lineWidth = 7; c.strokeStyle = '#a8641a'; c.lineCap = 'round'; c.stroke(P('M296 458 Q292 424 322 424 Q350 426 340 448 Q326 464 314 448')); c.fillStyle = '#a8641a'; c.fill(ell(342, 430, 6));
    face(c, { brow: 11 }); beard(c, 20);
    line(c, 'M206 254 Q196 280 204 300', 9, HAIR[0]); line(c, 'M434 254 Q444 280 436 300', 9, HAIR[0]);
    // 익선관
    const hat = ['#3a3440', '#1d1922', '#80778a'];
    form(c, ell(284, 116, 25, 48, -.12), ...hat, 9); form(c, ell(356, 116, 25, 48, .12), ...hat, 9);
    form(c, P('M240 214 Q236 112 320 108 Q404 112 400 214Z'), ...hat, 14);
    form(c, P('M198 260 Q194 184 320 176 Q446 184 442 260 Q320 214 198 260Z'), ...hat, 12);
    // 훈민정음 책
    form(c, P('M186 470 Q256 454 320 480 Q384 454 454 470 L462 542 Q386 526 320 550 Q254 526 178 542Z'), '#1f6fa8', '#124a7d', null, 8);
    form(c, P('M196 458 Q262 446 320 470 Q378 446 444 458 L450 528 Q380 514 320 538 Q260 514 190 528Z'), '#fffaf0', '#ead2a6', null, 9, 6); line(c, 'M320 472 L320 536', 5);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `40px ${FONT}`; c.fillText('ㄱㄴ', 256, 492); c.fillText('ㅏㅣ', 384, 492);
    fist(c, 188, 504); form(c, ell(452, 504, 24, 21), ...SKIN, 7);
  }
};

/* 여러 인물이 함께 쓰는 부품 */
function scales(c, col) { // 비늘 갑옷의 조각
  c.save(); c.clip(P('M276 376 Q230 388 214 428 Q202 480 194 542 L446 542 Q438 480 426 428 Q410 388 364 376 Q320 398 276 376Z')); for (let r = 0; r < 9; r++) for (let i = -6; i <= 6; i++) { const x = 320 + i * 22 + r % 2 * 11, y = 396 + r * 17; form(c, P(`M${x - 10} ${y - 8} L${x + 10} ${y - 8} L${x + 10} ${y + 6} Q${x} ${y + 15} ${x - 10} ${y + 6}Z`), col[0], col[1], col[2], 5, 3); } c.restore();
}
function armor(c, col, sash, stud = GOLD) {
  form(c, P('M258 382 Q206 390 188 432 Q164 474 150 512 Q176 530 214 514 Q222 474 246 440Z'), ...(sash === '#d93a26' ? STEEL : ['#5b3d2c', '#38231a', '#8d6a52']), 12); form(c, P('M382 382 Q434 390 452 432 Q476 474 490 512 Q464 530 426 514 Q418 474 394 440Z'), ...(sash === '#d93a26' ? STEEL : ['#5b3d2c', '#38231a', '#8d6a52']), 12);
  form(c, P('M276 376 Q230 388 214 428 Q202 480 194 542 L446 542 Q438 480 426 428 Q410 388 364 376 Q320 398 276 376Z'), ...col, 18); line(c, 'M320 400 L320 528', 6); scales(c, col); line(c, 'M202 500 Q320 516 438 500', 13, sash);
  for (const [x, y] of [[262, 418], [378, 418]]) form(c, ell(x, y, 7), ...stud, 3, 4);
  form(c, P('M264 380 Q204 382 184 430 Q172 452 166 474 Q196 488 230 474 Q238 446 252 424Z'), ...col, 12); form(c, P('M376 380 Q436 382 456 430 Q468 452 474 474 Q444 488 410 474 Q402 446 388 424Z'), ...col, 12); line(c, 'M172 464 Q200 476 232 462', 8, sash); line(c, 'M468 464 Q440 476 408 462', 8, sash);
  fist(c, 188, 490); fist(c, 478, 482);
}
function helmet(c, dome, trim, plume, flap) {
  form(c, P('M206 256 Q170 290 180 380 Q214 384 226 350 Q226 296 236 262Z'), ...flap, 9); form(c, P('M434 256 Q470 290 460 380 Q426 384 414 350 Q414 296 404 262Z'), ...flap, 9);
  if (plume) form(c, P('M322 112 Q296 60 350 30 Q344 58 384 52 Q352 74 336 112Z'), ...plume, 9);
  form(c, P('M200 260 Q200 130 320 112 Q440 130 440 260Z'), ...dome, 16); line(c, 'M262 142 Q240 190 244 240', 6); line(c, 'M378 142 Q400 190 396 240', 6);
  form(c, ell(320, 114, 18, 16), ...trim, 6, 6); form(c, P('M184 262 Q320 208 456 262 Q444 284 424 272 Q320 236 216 272 Q196 284 184 262Z'), ...trim, 8);
}
function sword(c, x = 484, y = 400, r = .2) { c.save(); c.translate(x, y); c.rotate(r); form(c, P('M-13 40 Q-20 -130 12 -262 Q26 -130 15 40Z'), '#eef4f7', '#9fb0bf', '#fff', 8); form(c, box(-30, 34, 62, 16, 7), ...GOLD, 5, 6); form(c, box(-12, 48, 25, 82, 9), '#7a2c1c', '#4d170e', null, 6); c.restore(); }
function gat(c) { // 갓
  const k = ['#3a3440', '#1d1922', '#80778a']; form(c, P('M250 224 L262 92 Q320 76 378 92 L390 224Z'), ...k, 12); form(c, ell(320, 226, 196, 40), ...k, 10); form(c, P('M252 214 Q320 238 388 214 L386 194 Q320 214 254 194Z'), '#6f5b4d', null, null, 0, 4);
  line(c, 'M214 254 Q214 340 262 400', 6); line(c, 'M426 254 Q426 340 378 400', 6);
}
const sides = c => { line(c, 'M206 254 Q196 280 204 300', 9, HAIR[0]); line(c, 'M434 254 Q444 280 436 300', 9, HAIR[0]); };
const bun = c => { form(c, ell(320, 142, 30, 36), ...HAIR, 8); form(c, P('M200 288 Q190 172 320 166 Q450 172 440 288 Q428 232 320 222 Q212 232 200 288Z'), ...HAIR, 10); };
const GRAY = ['#e4ddd2', '#b9afa2', '#fff'], STEEL = ['#8796a6', '#57636f', '#cfdae3'], CREAM = ['#fbf3e2', '#dccbb0', '#fff'];
Object.assign(ART, {
  gyebaek(c) {
    sword(c); armor(c, ['#8c3b2e', '#5a2019', '#c8705d'], '#f1d9a0', STEEL); face(c, { fierce: 1, brow: 16 }); beard(c, 34);
    line(c, 'M392 322 l22 34', 6, '#c47d52'); helmet(c, STEEL, ['#b98a4a', '#7f5a28', '#e6c48c'], ['#6b4a86', '#43295a', '#a488bd'], ['#8c3b2e', '#5a2019', '#c8705d']);
  },
  choemuseon(c) {
    robe(c, ['#c4632c', '#8a3f17', '#eb9a63'], '#fff6e0'); face(c, { brow: 13 }); beard(c, 16); sides(c);
    const k = ['#3a3440', '#1d1922', '#80778a']; form(c, box(108, 196, 130, 26, 13), ...k, 6); form(c, box(402, 196, 130, 26, 13), ...k, 6); form(c, P('M236 214 L246 100 Q320 84 394 100 L404 214Z'), ...k, 14); form(c, P('M200 262 Q196 188 320 178 Q444 188 440 262 Q320 216 200 262Z'), ...k, 12);
    // 화포와 불꽃
    c.save(); c.translate(320, 484); c.rotate(-.16); form(c, box(-150, -36, 286, 72, 26), ...STEEL, 14); for (const x of [-116, -44, 40]) form(c, box(x, -42, 22, 84, 8), ...GOLD, 6, 6); form(c, box(118, -46, 32, 92, 10), ...STEEL, 8); form(c, ell(150, 0, 12, 30), '#241c1a', null, null, 0, 5); line(c, 'M-128 -38 Q-150 -74 -176 -62', 8, '#8a5a30'); c.restore();
    c.save(); c.translate(148, 446); form(c, P('M0 -44 L11 -13 L42 -18 L20 6 L34 36 L2 22 L-26 40 L-20 8 L-44 -10 L-12 -13Z'), '#ffd23f', '#f08a24', '#fff3b0', 8, 6); c.restore();
    form(c, ell(236, 512, 27, 22), ...SKIN, 7); form(c, ell(404, 494, 27, 22), ...SKIN, 7);
  },
  eulji(c) {
    armor(c, ['#2f7f78', '#1a4f4b', '#7cc4ba'], '#f1d9a0'); face(c, { fierce: 1, brow: 14 }); beard(c, 30); sides(c);
    // 새 깃털을 꽂은 고구려 모자
    for (const s of [-1, 1]) { c.save(); c.translate(320 + s * 58, 176); c.rotate(s * .5); form(c, P('M-10 0 Q-34 -70 0 -132 Q34 -70 10 0Z'), ...CREAM, 10); line(c, 'M0 -4 L0 -98', 5, '#8a7a66'); form(c, P('M-15 -92 Q-8 -118 0 -132 Q8 -118 15 -92 Q0 -82 -15 -92Z'), '#d93a26', null, null, 0, 4); c.restore(); }
    form(c, P('M236 214 Q246 120 320 114 Q394 120 404 214Z'), '#8a4f2c', '#5c3018', '#c08a62', 13); form(c, P('M200 262 Q196 188 320 178 Q444 188 440 262 Q320 216 200 262Z'), '#8a4f2c', '#5c3018', '#c08a62', 11); form(c, ell(320, 204, 20), ...GOLD, 6, 6);
    // 활
    c.lineCap = 'round'; line(c, 'M500 292 L500 548', 4, '#fff6e0'); tube(c, P('M500 292 Q470 320 492 360 Q520 420 492 480 Q470 520 500 548'), 13, '#a4683a', '#6f4220', '#d79b69'); form(c, ell(492, 440, 27, 25), ...SKIN, 7);
  },
  jangbogo(c) {
    robe(c, ['#35618f', '#1d3c5e', '#83aed6'], '#f1d9a0'); face(c, { brow: 14 }); beard(c, 18); bun(c); form(c, P('M202 256 Q320 200 438 256 L436 280 Q320 226 204 280Z'), '#d93a26', '#971f14', '#ff8468', 7);
    // 돛단배
    form(c, box(313, 376, 12, 110, 4), '#8a5a30', '#5f3a1a', null, 4, 5); form(c, P('M330 380 Q408 402 398 466 L330 466Z'), ...CREAM, 10, 6); form(c, P('M308 392 Q246 412 254 466 L308 466Z'), ...CREAM, 10, 6); for (const y of [414, 440]) line(c, `M334 ${y} L396 ${y + 3}`, 4, '#b98a4a');
    form(c, P('M200 480 Q320 504 446 476 Q436 540 386 544 L250 544 Q208 538 200 480Z'), '#a4683a', '#6f4220', '#d79b69', 12); line(c, 'M222 512 Q320 526 426 508', 5, '#6f4220'); form(c, ell(196, 500, 25, 22), ...SKIN, 7); form(c, ell(450, 498, 25, 22), ...SKIN, 7);
  },
  saimdang(c) {
    robe(c, ['#e3a7ae', '#b8727d', '#fbdde0'], '#fff6e0'); form(c, P('M296 466 L344 466 L350 530 L290 530Z'), '#7d3c5c', '#54233c', '#b27595', 7, 6);
    face(c, { brow: 8 }); line(c, 'M302 364 Q320 380 338 364', 8, '#c8404a');
    for (const s of [-1, 1]) line(c, `M${320 + s * 86} 282 l${s * 13} -11`, 7);
    line(c, 'M112 262 L214 276', 13); line(c, 'M112 262 L214 276', 6, '#7fc4b0'); form(c, ell(108, 262, 13), '#7fc4b0', '#3f8a78', null, 4, 5); form(c, ell(196, 270, 38, 44), ...HAIR, 9);
    form(c, P('M204 316 Q180 176 320 172 Q460 176 436 316 Q432 236 322 206 Q208 236 204 316Z'), ...HAIR, 11); line(c, 'M321 180 L321 204', 4, '#8a7478');
    // 붓과 풀벌레 그림
    form(c, box(158, 440, 156, 104, 8), ...CREAM, 8, 6); line(c, 'M176 528 Q204 494 196 466', 6, '#4c8a4a'); form(c, ell(214, 480, 18, 9, -.6), '#6cae5c', null, null, 0, 4); form(c, ell(194, 462, 13), '#7d4a86', null, null, 0, 4); for (const s of [-1, 1]) form(c, ell(264 + s * 13, 482, 12, 17, s * .5), '#f0a63a', '#c7781b', null, 4, 4); line(c, 'M264 470 L264 500', 5); form(c, ell(180, 512, 24, 20), ...SKIN, 7);
    c.save(); c.translate(452, 454); c.rotate(.35); form(c, box(-7, -122, 14, 130, 6), '#c99a5c', '#8a6330', null, 4, 5); form(c, P('M-12 8 L12 8 Q14 34 0 56 Q-14 34 -12 8Z'), '#33272a', '#1b1316', null, 4, 5); c.restore(); form(c, ell(462, 440, 25, 23), ...SKIN, 7);
  },
  gimjeongho(c) {
    robe(c, CREAM, '#c9b48f'); face(c, { brow: 11 }); beard(c, 22); sides(c); gat(c);
    // 지도
    form(c, P('M176 448 Q320 432 464 448 L470 538 Q320 522 170 538Z'), '#f4e3bd', '#d2b57f', '#fff', 10); c.save(); c.clip(P('M176 448 Q320 432 464 448 L470 538 Q320 522 170 538Z'));
    line(c, 'M214 458 Q252 478 236 502 Q262 520 250 540', 6, '#5d8fb0'); line(c, 'M300 444 Q284 480 322 494 Q306 514 330 534', 7, '#6b7f55'); line(c, 'M322 494 Q362 480 392 500', 6, '#6b7f55'); line(c, 'M400 452 Q432 478 410 506 Q430 524 422 540', 6, '#5d8fb0'); for (const [x, y] of [[272, 470], [352, 462], [372, 520], [282, 518], [440, 478]]) { c.fillStyle = '#c0452f'; c.fill(ell(x, y, 6)); } c.restore();
    for (const x of [160, 460]) form(c, box(x, 436, 22, 112, 9), '#a4683a', '#6f4220', '#d79b69', 6, 6); form(c, ell(170, 498, 25, 22), ...SKIN, 7); form(c, ell(472, 498, 25, 22), ...SKIN, 7);
  },
  gimyusin(c) {
    sword(c, 486, 392, .16); armor(c, ['#5f7486', '#3c4d5b', '#a9bfcf'], '#d93a26'); form(c, ell(320, 438, 34), ...GOLD, 8); c.save(); c.translate(320, 438); samtaegeuk(c, 21); c.restore();
    face(c, { fierce: 1, brow: 12 }); form(c, P('M320 352 Q296 346 276 362 Q300 370 320 360 Q340 370 364 362 Q344 346 320 352Z'), ...HAIR, 4, 5); line(c, 'M302 380 Q320 390 338 380', 7, '#a8483a');
    helmet(c, GOLD, ['#d93a26', '#971f14', '#ff8468'], ['#fbf3e2', '#cdbb9d', '#fff'], ['#5f7486', '#3c4d5b', '#a9bfcf']);
  },
  jeongyakyong(c) {
    // 거중기 도르래
    line(c, 'M500 96 L500 440', 6, '#8a6a48'); line(c, 'M462 96 L462 330', 6, '#8a6a48'); form(c, box(440, 70, 84, 26, 8), '#a4683a', '#6f4220', '#d79b69', 6, 6); form(c, ell(481, 140, 34), '#c99a5c', '#8a6330', '#edcb99', 8); form(c, ell(481, 140, 9), '#3b322c', null, null, 0, 4);
    robe(c, ['#8fa3b5', '#617588', '#cfdce6'], '#fff6e0'); face(c, { brow: 11 }); beard(c, 26); sides(c);
    const k = ['#3a3440', '#1d1922', '#80778a']; form(c, P('M232 220 L224 92 L268 132 L320 70 L372 132 L416 92 L408 220Z'), ...k, 12); form(c, P('M206 258 L196 150 L250 196 L320 142 L390 196 L444 150 L434 258 Q320 218 206 258Z'), ...k, 12);
    // 책
    c.save(); c.translate(230, 486); c.rotate(-.08); form(c, box(-70, -58, 140, 112, 8), '#35618f', '#1d3c5e', '#83aed6', 9); form(c, box(-46, -44, 50, 84, 4), '#fff6e0', null, null, 0, 4); c.fillStyle = INK; c.font = `25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('목민', -21, -16); c.fillText('심서', -21, 14); c.restore(); form(c, ell(176, 512, 25, 22), ...SKIN, 7); form(c, ell(486, 442, 26, 24), ...SKIN, 7);
  },
  ganggamchan(c) {
    // 떨어지는 별
    line(c, 'M560 70 Q528 96 500 132', 12, '#ffe9a8'); c.save(); c.translate(484, 156); c.rotate(.3); form(c, P('M0 -46 L13 -15 L46 -13 L20 8 L29 41 L0 22 L-29 41 L-20 8 L-46 -13 L-13 -15Z'), ...GOLD, 9); c.restore();
    armor(c, ['#b5802f', '#7d5316', '#e8bf77'], '#8f2f22', STEEL); face(c, { fierce: 1, brow: 14 });
    form(c, P('M248 370 Q274 384 296 378 Q320 390 344 378 Q366 384 392 370 Q392 440 320 478 Q248 440 248 370Z'), ...GRAY, 11); form(c, P('M320 348 Q288 338 260 368 Q294 376 320 360 Q346 376 380 368 Q352 338 320 348Z'), ...GRAY, 5, 6); c.fillStyle = '#c0493a'; c.fill(ell(320, 376, 15, 6)); line(c, 'M234 258 Q264 244 292 264', 9, '#e4ddd2'); line(c, 'M406 258 Q376 244 348 264', 9, '#e4ddd2');
    helmet(c, ['#6d5a4a', '#43352a', '#a8917c'], GOLD, ['#d93a26', '#971f14', '#ff9a86'], ['#b5802f', '#7d5316', '#e8bf77']);
    line(c, 'M150 380 L150 560', 4, '#fff6e0'); tube(c, P('M150 360 Q182 392 158 430 Q128 470 158 520 Q180 540 150 566'), 12, '#a4683a', '#6f4220', '#d79b69'); form(c, ell(160, 470, 26, 24), ...SKIN, 7);
  },
  yugwansun(c) {
    form(c, P('M206 250 Q176 330 206 392 L434 392 Q464 330 434 250Z'), ...HAIR, 12); robe(c, CREAM, '#fff'); form(c, P('M250 490 L390 490 L404 534 L236 534Z'), '#3a3440', '#1d1922', '#80778a', 8);
    form(c, P('M312 456 L334 456 L344 524 L322 528Z'), '#3a3440', '#1d1922', null, 5, 5); form(c, P('M320 452 L282 500 L302 510 L332 466Z'), '#3a3440', '#1d1922', null, 5, 5);
    face(c, { brow: 9 }); form(c, P('M296 362 Q320 370 344 362 Q340 390 320 390 Q300 390 296 362Z'), '#8c2a22', null, null, 0, 5);
    form(c, P('M202 300 Q186 176 320 172 Q454 176 438 300 Q430 226 330 206 Q216 226 202 300Z'), ...HAIR, 10); line(c, 'M330 180 L330 204', 4, '#8a7478');
    // 태극기
    c.save(); c.translate(486, 300); c.rotate(.1); form(c, box(-66, -150, 12, 320, 5), '#a4683a', '#6f4220', null, 4, 5); form(c, box(-56, -146, 156, 104, 3), '#fffdf6', '#e3dccb', null, 5, 6); c.translate(22, -94); c.rotate(.58);
    c.fillStyle = '#c93a35'; c.fill(ell(0, 0, 26)); c.fillStyle = '#23508e'; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI); c.fill(); c.fill(ell(13, 0, 13)); c.fillStyle = '#c93a35'; c.fill(ell(-13, 0, 13)); c.rotate(-.58);
    const bars = (x, y, r, on) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = INK; on.forEach((solid, i) => { const yy = (i - 1) * 7 - 2; if (solid) c.fillRect(-12, yy, 24, 4); else { c.fillRect(-12, yy, 10, 4); c.fillRect(2, yy, 10, 4); } }); c.restore(); };
    bars(-52, -31, -.98, [1, 1, 1]); bars(52, 31, -.98, [0, 0, 0]); bars(52, -31, .98, [0, 1, 0]); bars(-52, 31, .98, [1, 0, 1]); c.restore(); form(c, ell(436, 428, 26, 24), ...SKIN, 7);
  }
});

export function samtaegeuk(c, R) {
  ['#94523f', '#6c7c88', '#c7a975'].forEach((col, i) => {
    c.save(); c.rotate(i * 2.0944); c.fillStyle = col; c.beginPath(); c.arc(0, 0, R, 0, 2.0944);
    c.arc(Math.cos(2.0944) * R / 2, Math.sin(2.0944) * R / 2, R / 2, 2.0944, 2.0944 + Math.PI, true);
    c.arc(R / 2, 0, R / 2, Math.PI, 0); c.fill(); c.restore();
  });
}
export { pen, fist, hold, glow, tint, lipsOf, armor, helmet, sword, P, ell, box, form, tube, eye, line, SKIN, HAIR, GOLD, robe, face, beard, sides, bun, gat, GRAY, STEEL, CREAM };
