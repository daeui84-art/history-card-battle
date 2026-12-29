// 아이템 카드 그림
import { P, ell, box, form, tube, line, GOLD, STEEL, CREAM, INK, samtaegeuk } from './art.js';
const WOOD = ['#a4683a', '#6f4220', '#d79b69'], STRAW = ['#e0bd78', '#ae8340', '#f6e2b0'], RED = ['#d93a26', '#971f14', '#ff8468'], JADE = ['#7fc4b0', '#3f8a78', '#c5ece0'], BRONZE = ['#a8895c', '#705634', '#dcc398'], STONE = ['#a9a196', '#756d63', '#d6cfc5'];
const flame = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); form(c, P('M0 40 Q-52 32 -40 -22 Q-30 -8 -22 -16 Q-30 -62 10 -92 Q8 -58 30 -42 Q38 -54 34 -66 Q62 -20 40 18 Q26 40 0 40Z'), '#f0702c', '#c23f18', '#ffb36b', 9); form(c, P('M2 34 Q-22 26 -12 -6 Q0 -14 2 -34 Q26 -8 20 16 Q14 32 2 34Z'), '#ffd95a', null, null, 0, 0); c.restore(); };
const bowl = (c, y, col) => { form(c, P(`M148 ${y} L492 ${y} Q486 ${y + 128} 384 ${y + 146} L380 ${y + 166} L260 ${y + 166} L256 ${y + 146} Q154 ${y + 128} 148 ${y}Z`), ...col, 18); };

export default {
  jumeokbap(c) {
    form(c, ell(320, 480, 214, 44), ...WOOD, 14); form(c, ell(320, 468, 184, 30), '#8a5530', null, null, 0, 0);
    for (const [x, y] of [[214, 404], [426, 404], [320, 298]]) { form(c, ell(x, y, 96, 88), '#fffaf0', '#dccfb8', '#fff', 18); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 14 + i * 4.4; form(c, ell(x + Math.cos(a) * r, y + Math.sin(a) * r * .9, 6, 4, a), ['#3d4a38', '#c98a3a', '#7d9a5c'][i % 3], null, null, 0, 0); } }
  },
  tangyak(c) {
    for (const [x, h] of [[250, 0], [320, -26], [390, 0]]) line(c, `M${x} ${290 + h} Q${x - 28} ${254 + h} ${x} ${220 + h} Q${x + 28} ${186 + h} ${x} ${150 + h}`, 15, '#f4ede2');
    bowl(c, 338, CREAM); form(c, ell(320, 338, 172, 38), '#fbf3e2', '#cbb995', null, 0); form(c, ell(320, 342, 146, 27), '#5d3520', '#3b1f12', '#8f5c3d', 7, 5); line(c, 'M196 410 Q256 436 320 436 Q384 436 444 410', 9, '#35618f'); form(c, ell(320, 440, 21), '#35618f', null, null, 0, 0);
    form(c, ell(486, 520, 44, 24, -.2), '#c99a5c', '#8a6330', null, 8, 6); form(c, P('M116 520 Q150 486 172 506 Q206 494 204 520 Q172 526 164 542 Q142 532 116 536Z'), '#e3c08a', '#ad8449', null, 7, 6);
  },
  yeopjeon(c) {
    line(c, 'M96 250 Q180 160 320 330 Q440 470 548 400', 22); line(c, 'M96 250 Q180 160 320 330 Q440 470 548 400', 12, '#c0452f');
    const coin = (x, y, r, t) => { c.save(); c.translate(x, y); c.rotate(t); form(c, ell(0, 0, r), ...BRONZE, 13); c.lineWidth = 5; c.strokeStyle = '#705634'; c.stroke(ell(0, 0, r * .8)); form(c, box(-r * .24, -r * .24, r * .48, r * .48, 2), '#4b3a24', null, null, 0, 6); c.fillStyle = '#4d3a20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${r * .4}px serif`; for (const [ch, a, b] of [['常', 0, -.52], ['平', 0, .54], ['通', .54, 0], ['寶', -.54, 0]]) c.fillText(ch, a * r, b * r); c.restore(); };
    coin(180, 214, 74, -.3); coin(262, 288, 82, .2); coin(434, 442, 78, .5); coin(346, 376, 96, -.1);
  },
  bangpae(c) {
    form(c, ell(320, 332, 196, 200), ...WOOD, 20); c.lineWidth = 9; c.strokeStyle = '#6f4220'; c.stroke(ell(320, 332, 168, 172)); form(c, ell(320, 332, 138, 142), ...RED, 14); form(c, ell(320, 332, 88), ...CREAM, 8); c.save(); c.translate(320, 332); samtaegeuk(c, 70); c.restore(); for (let i = 0; i < 12; i++) form(c, ell(320 + Math.cos(i * .5236) * 182, 332 + Math.sin(i * .5236) * 186, 11), ...GOLD, 4, 5);
  },
  hwal(c) {
    line(c, 'M206 142 L206 530', 5, '#fff6e0'); tube(c, P('M206 142 Q250 150 262 200 Q360 250 360 336 Q360 422 262 472 Q250 522 206 530'), 24, ...WOOD); form(c, box(340, 294, 40, 84, 12), ...RED, 7);
    c.save(); c.translate(320, 336); line(c, 'M-170 0 L190 0', 17); line(c, 'M-170 0 L190 0', 8, '#d9b27a'); form(c, P('M186 -26 L248 0 L186 26 L200 0Z'), ...STEEL, 6); for (const s of [-1, 1]) form(c, P(`M-168 ${s * 4} L-196 ${s * 32} L-138 ${s * 32} L-108 ${s * 4}Z`), ...CREAM, 5, 6); c.restore();
  },
  geobukseon(c) {
    for (const x of [232, 408]) { form(c, box(x - 6, 96, 12, 200, 4), ...WOOD, 4, 5); form(c, P(`M${x + 6} 112 Q${x + 96} 130 ${x + 84} 248 L${x + 6} 256Z`), ...CREAM, 10, 6); for (const y of [152, 200]) line(c, `M${x + 10} ${y} L${x + 84} ${y + 5}`, 4, '#b98a4a'); }
    form(c, P('M150 330 Q180 232 330 232 Q484 232 508 330Z'), '#6f7d58', '#475236', '#a9b691', 16); c.lineWidth = 5; c.strokeStyle = '#475236'; for (const [x, y] of [[214, 300], [270, 284], [330, 280], [390, 284], [446, 300], [244, 262], [300, 252], [360, 252], [416, 264]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * 1.047) * 24, y + Math.sin(i * 1.047) * 18); c.closePath(); c.stroke(); } for (const x of [190, 236, 282, 330, 378, 424, 470]) form(c, P(`M${x - 8} ${250 + Math.pow((x - 330) / 26, 2)} l8 -30 l8 30Z`), ...STEEL, 4, 5);
    form(c, P('M122 326 L536 326 L516 400 L146 400Z'), ...WOOD, 12); for (const x of [188, 254, 320, 386, 452]) { form(c, box(x - 21, 344, 42, 36, 6), '#3b2418', null, null, 0, 6); form(c, ell(x, 363, 12), ...STEEL, 4, 5); } form(c, P('M140 400 L520 400 Q500 486 452 498 L210 498 Q160 486 140 400Z'), '#8a5530', '#5a3218', '#bd8558', 12);
    form(c, P('M138 352 Q88 350 80 300 Q44 296 40 262 Q52 230 96 236 Q112 212 132 226 Q150 250 146 284 Q152 306 166 326Z'), ...RED, 11); form(c, ell(98, 256, 9), '#ffd95a', null, null, 0, 5); line(c, 'M46 276 Q70 284 88 276', 6); form(c, ell(30, 250, 18, 12), '#efe8dc', null, null, 0, 0);
    form(c, P('M60 500 Q116 474 172 500 Q228 526 284 500 Q340 474 396 500 Q452 526 508 500 Q548 482 584 496 L584 552 L60 552Z'), '#6f9db3', '#467086', '#cfe6ee', 9, 6);
  },
  cheugugi(c) {
    for (const [x, y] of [[140, 150], [210, 110], [300, 80], [420, 104], [500, 160], [120, 260], [528, 270], [360, 130]]) form(c, P(`M${x} ${y - 24} Q${x + 18} ${y + 4} ${x} ${y + 16} Q${x - 18} ${y + 4} ${x} ${y - 24}Z`), '#8fc4dc', '#568fae', '#e4f5fb', 5, 5);
    form(c, P('M176 420 L464 420 L490 540 L150 540Z'), ...STONE, 18); form(c, P('M176 420 L212 392 L428 392 L464 420Z'), '#c9c2b7', '#968e83', null, 6); form(c, P('M238 196 L402 196 L402 404 Q320 430 238 404Z'), ...BRONZE, 18); for (const y of [262, 334]) line(c, `M240 ${y} Q320 ${y + 24} 400 ${y}`, 9, '#705634'); form(c, ell(320, 196, 82, 25), '#dcc398', '#a8895c', null, 6); form(c, ell(320, 200, 62, 15), '#4d86a4', '#2f6179', null, 5, 4); c.fillStyle = '#5b544b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '46px serif'; c.fillText('測雨臺', 320, 484);
  },
  haesigye(c) {
    for (const [x, r] of [[196, -.12], [444, .12], [320, 0]]) { c.save(); c.translate(x, 470); c.rotate(r); form(c, P('M-22 -40 L22 -40 L16 60 L30 76 L-30 76 L-16 60Z'), ...BRONZE, 8); c.restore(); }
    form(c, P('M112 270 L528 270 Q520 470 320 476 Q120 470 112 270Z'), ...BRONZE, 20); form(c, ell(320, 270, 210, 78), '#dcc398', '#a8895c', null, 10); const p = ell(320, 276, 172, 57); form(c, p, '#6d5636', '#49381f', null, 14, 6); c.save(); c.clip(p); for (let i = -4; i <= 4; i++) line(c, `M${320 + i * 20} 210 Q${320 + i * 44} 270 ${320 + i * 34} 340`, 4, '#dcc398'); for (const y of [252, 276, 300]) line(c, `M148 ${y} Q320 ${y + 26} 492 ${y}`, 3, '#dcc398'); c.restore();
    form(c, P('M320 330 L302 322 L340 214Z'), ...GOLD, 5, 6); form(c, ell(476, 128, 38), '#ffd95a', '#e39b2c', '#fff3b0', 9); for (let i = 0; i < 10; i++) { const a = i * .628; line(c, `M${476 + Math.cos(a) * 52} ${128 + Math.sin(a) * 52} L${476 + Math.cos(a) * 70} ${128 + Math.sin(a) * 70}`, 8, '#e39b2c'); }
  },
  jipsin(c) {
    for (const [x, y, r] of [[222, 340, -.16], [418, 340, .16]]) { c.save(); c.translate(x, y); c.rotate(r); form(c, P('M0 -190 Q84 -180 82 -60 Q72 0 78 90 Q74 180 0 184 Q-74 180 -78 90 Q-72 0 -82 -60 Q-84 -180 0 -190Z'), ...STRAW, 16); const q = P('M0 -40 Q50 -40 48 30 Q52 146 0 148 Q-52 146 -48 30 Q-50 -40 0 -40Z'); form(c, q, '#9a743a', '#6d4f22', null, 11, 6); for (const s of [-1, 0, 1]) line(c, `M${s * 52} -122 L${s * 30} -44`, 7, '#ae8340'); for (const v of [30, 80, 126]) line(c, `M-44 ${v} L44 ${v}`, 6, '#c79a52'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) line(c, `M${s * 76} ${-70 + i * 40} l${-s * 20} 12`, 6, '#ae8340'); line(c, 'M-46 -30 Q0 -4 46 -30', 9, '#c0452f'); c.restore(); }
  },
  mapae(c) {
    line(c, 'M320 160 Q250 60 320 50 Q390 60 320 160', 18); line(c, 'M320 160 Q250 60 320 50 Q390 60 320 160', 9, '#c0452f'); form(c, P('M286 170 Q286 128 320 128 Q354 128 354 170Z'), ...BRONZE, 7); form(c, ell(320, 340, 186), ...BRONZE, 20); c.lineWidth = 7; c.strokeStyle = '#705634'; c.stroke(ell(320, 340, 156));
    const horse = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); form(c, P('M-70 8 Q-74 -34 -30 -36 L18 -36 Q34 -46 42 -78 L52 -94 L60 -80 L88 -54 L80 -40 L60 -44 Q58 -6 48 10 L54 62 L38 62 L30 20 L-30 20 L-34 62 L-50 62 L-50 18 Q-62 16 -66 8 Q-88 24 -84 48 Q-104 12 -70 8Z'), '#8a6c42', '#5c4425', '#d4b888', 6, 6 / s); c.restore(); }; horse(312, 266, .86); horse(232, 392, .7); horse(396, 392, .7);
  },
  bonghwa(c) {
    form(c, P('M168 544 L206 330 L434 330 L472 544Z'), ...STONE, 20); for (const y of [382, 436, 490]) line(c, `M${206 - (y - 330) * .17} ${y} L${434 + (y - 330) * .17} ${y}`, 6, '#756d63'); for (const [x, y] of [[270, 332], [356, 332], [310, 384], [240, 386], [402, 386], [274, 438], [366, 438], [226, 492], [322, 492], [416, 492]]) line(c, `M${x} ${y} l0 50`, 6, '#756d63'); form(c, box(186, 306, 268, 38, 8), '#c9c2b7', '#968e83', null, 9); form(c, P('M286 544 L286 480 Q320 446 354 480 L354 544Z'), '#3b322c', null, null, 0, 6); flame(c, 252, 254, 1.2); flame(c, 398, 254, 1.2); flame(c, 322, 232, 2);
  },
  tal(c) {
    form(c, P('M320 130 Q500 136 500 300 Q502 460 392 500 Q320 524 248 500 Q138 460 140 300 Q140 136 320 130Z'), '#c98a52', '#94592c', '#ebb886', 24); line(c, 'M178 258 Q230 206 292 250', 18); line(c, 'M462 258 Q410 206 348 250', 18); line(c, 'M186 312 Q236 270 288 312', 14); line(c, 'M454 312 Q404 270 352 312', 14); form(c, P('M300 268 Q292 356 266 370 Q320 412 374 370 Q348 356 340 268Z'), '#dba06a', '#a66a38', '#f4cba0', 9); form(c, P('M200 400 Q320 454 440 400 Q424 482 320 486 Q216 482 200 400Z'), '#4d1712', null, null, 0, 8); form(c, P('M246 422 Q320 450 394 422 L386 442 Q320 466 254 442Z'), '#fff6e0', null, null, 0, 4); for (const s of [-1, 1]) { line(c, `M${320 + s * 142} 352 Q${320 + s * 160} 386 ${320 + s * 136} 420`, 8, '#94592c'); c.fillStyle = '#d9583e'; c.fill(ell(320 + s * 136, 354, 20)); } c.fill(ell(320, 196, 19)); for (const s of [-1, 1]) { line(c, `M${320 + s * 180} 330 Q${320 + s * 226} 380 ${320 + s * 204} 470`, 13, '#c0452f'); }
  },
  buk(c) {
    form(c, P('M150 190 Q110 330 150 470 L490 470 Q530 330 490 190Z'), ...RED, 20); for (let i = 0; i < 8; i++) line(c, `M${166 + i * 44} 200 L${188 + i * 40} 462`, 6, i % 2 ? '#971f14' : '#ffcf6b'); form(c, ell(320, 192, 176, 62), ...CREAM, 14); c.save(); c.translate(320, 192); c.scale(1, .35); samtaegeuk(c, 96); c.restore(); for (let i = 0; i < 14; i++) form(c, ell(320 + Math.cos(i * .4488) * 164, 192 + Math.sin(i * .4488) * 55, 8), ...GOLD, 3, 4); form(c, P('M150 470 Q320 540 490 470 L486 494 Q320 562 154 494Z'), ...WOOD, 7);
    for (const [x, r] of [[190, -.75], [450, .75]]) { c.save(); c.translate(x, 110); c.rotate(r); form(c, box(-9, -90, 18, 160, 8), ...WOOD, 5, 6); form(c, ell(0, 70, 24, 28), ...CREAM, 7); c.restore(); }
  },
  geumgwan(c) {
    for (const [x, y] of [[320, 110], [216, 138], [424, 138]]) { let d = `M${x - 11} 400`; const L = [[-11, y + 170], [-46, y + 170], [-46, y + 116], [-28, y + 116], [-28, y + 146], [-11, y + 146], [-11, y + 96], [-42, y + 96], [-42, y + 42], [-24, y + 42], [-24, y + 72], [-11, y + 72]]; for (const [a, b] of L) d += ` L${x + a} ${b}`; d += ` L${x} ${y - 6}`; for (const [a, b] of [...L].reverse()) d += ` L${x - a} ${b}`; form(c, P(d + ` L${x + 11} 400Z`), ...GOLD, 6); for (const yy of [y + 130, y + 210]) form(c, P(`M${x - 8} ${yy} q18 -8 17 12 q-4 18 -18 16 q8 -10 1 -16Z`), ...JADE, 4, 4); }
    form(c, P('M128 386 Q320 322 512 386 L504 446 Q320 384 136 446Z'), ...GOLD, 12); for (const x of [172, 222, 271, 320, 369, 418, 468]) form(c, ell(x, 398 + Math.pow((x - 320) / 32, 2) * 1.1 - 21, 13), ...JADE, 5, 5); for (const x of [140, 500]) { line(c, `M${x} 440 L${x} 530`, 8, '#d9942a'); for (const y of [466, 494]) form(c, ell(x, y, 10), ...GOLD, 4, 5); form(c, P(`M${x - 13} 520 q30 -8 28 20 q-6 28 -32 24 q14 -14 4 -24Z`), ...JADE, 5, 5); }
  },
  singijeon(c) {
    for (const [x, y] of [[520, 110], [420, 74], [560, 210]]) { c.save(); c.translate(x, y); c.rotate(.78); line(c, 'M0 0 L0 200', 13); line(c, 'M0 0 L0 200', 6, '#d9b27a'); form(c, P('M-14 4 L0 -36 L14 4Z'), ...STEEL, 5); form(c, box(-15, 34, 30, 74, 7), ...RED, 6, 6); flame(c, 0, 138, -.55); c.restore(); }
    form(c, box(128, 300, 250, 150, 14), ...WOOD, 14); for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { form(c, ell(156 + x * 39, 332 + y * 42, 13), '#3b2418', null, null, 0, 5); form(c, ell(156 + x * 39, 332 + y * 42, 5), '#c4d0dc', null, null, 0, 0); } line(c, 'M370 420 L560 500', 24); line(c, 'M370 420 L560 500', 13, '#8a5530');
    form(c, ell(254, 472, 78), ...WOOD, 14); form(c, ell(254, 472, 54), '#d8cab5', '#a89885', null, 8, 6); for (let i = 0; i < 4; i++) { const a = i * .785 + .3; line(c, `M${254 - Math.cos(a) * 54} ${472 - Math.sin(a) * 54} L${254 + Math.cos(a) * 54} ${472 + Math.sin(a) * 54}`, 13, '#8a5530'); } form(c, ell(254, 472, 17), ...STEEL, 5, 6);
  }
};
