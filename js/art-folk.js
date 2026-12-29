// 옛날 사람(백성) 카드 그림
import { P, ell, box, form, tube, line, eye, robe, face, beard, bun, gat, sides, SKIN, HAIR, GOLD, STEEL, CREAM, GRAY, INK } from './art.js';
const WOOD = ['#a4683a', '#6f4220', '#d79b69'], STRAW = ['#e0bd78', '#ae8340', '#f6e2b0'], BLACK = ['#3a3440', '#1d1922', '#80778a'], RED = ['#d93a26', '#971f14', '#ff8468'], HEMP = ['#cdb78f', '#99825a', '#e9dabb'];
const hand = (c, x, y) => form(c, ell(x, y, 26, 24), ...SKIN, 7);
const smile = c => form(c, P('M294 360 Q320 370 346 360 Q340 390 320 390 Q300 390 294 360Z'), '#8c2a22', null, null, 0, 5);
const small = c => line(c, 'M300 366 Q320 382 340 366', 7, '#a8483a');
const stache = c => form(c, P('M320 352 Q296 346 276 362 Q300 370 320 360 Q340 370 364 362 Q344 346 320 352Z'), ...HAIR, 4, 5);
function band(c, col) { form(c, P('M202 256 Q320 200 438 256 L436 282 Q320 228 204 282Z'), ...col, 7); form(c, P('M434 262 L484 244 L478 272 L494 292 L438 282Z'), ...col, 6, 6); }
function satgat(c) { const p = P('M104 252 Q250 150 320 76 Q390 150 536 252 Q320 312 104 252Z'); form(c, p, ...STRAW, 16); c.save(); c.clip(p); for (const x of [130, 200, 262, 320, 378, 440, 510]) line(c, `M320 76 L${x} 300`, 4, '#b98d49'); line(c, 'M190 196 Q320 236 450 196', 4, '#b98d49'); c.restore(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(p); }
function paeraengi(c, cotton) { form(c, P('M238 214 Q236 104 320 100 Q404 104 402 214Z'), ...STRAW, 13); form(c, ell(320, 226, 164, 38), ...STRAW, 10); for (const y of [136, 170]) line(c, `M${250 - (y - 136) * .2} ${y} Q320 ${y + 18} ${390 + (y - 136) * .2} ${y}`, 4, '#b98d49'); line(c, 'M236 204 Q320 232 404 204', 9, '#7a4a30'); if (cotton) for (const x of [226, 414]) form(c, ell(x, 184, 32, 28), '#fffaf0', '#d9cdb9', null, 9); }
const axe = (c, x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); form(c, box(-9, -130, 18, 230, 8), ...WOOD, 5, 6); form(c, P('M-10 -126 L52 -148 Q74 -96 52 -50 L-10 -74Z'), ...STEEL, 9); c.restore(); };
const flame = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); form(c, P('M0 40 Q-52 32 -40 -22 Q-30 -8 -22 -16 Q-30 -62 10 -92 Q8 -58 30 -42 Q38 -54 34 -66 Q62 -20 40 18 Q26 40 0 40Z'), '#f0702c', '#c23f18', '#ffb36b', 9); form(c, P('M2 34 Q-22 26 -12 -6 Q0 -14 2 -34 Q26 -8 20 16 Q14 32 2 34Z'), '#ffd95a', null, null, 0, 0); c.restore(); };

export default {
  nobi(c) {
    c.save(); c.translate(486, 340); c.rotate(.14); form(c, box(-8, -170, 16, 250, 7), ...WOOD, 4, 6); form(c, P('M-16 70 L16 70 L52 190 L-52 190Z'), ...STRAW, 11); for (const x of [-26, 0, 26]) line(c, `M${x * .4} 86 L${x} 186`, 4, '#ae8340'); line(c, 'M-20 92 L20 92', 9, '#7a4a30'); c.restore();
    robe(c, HEMP, '#efe4cb'); form(c, box(352, 470, 44, 40, 4), '#b39a74', '#8a7350', null, 5, 5); line(c, 'M348 482 l10 0 M348 498 l10 0 M390 482 l10 0 M390 498 l10 0', 3); face(c, { brow: 11 }); small(c); bun(c); band(c, CREAM); hand(c, 480, 446);
  },
  sanjeok(c) {
    axe(c, 492, 380, .2);
    const FUR = ['#7a5437', '#4d321f', '#a87d5a']; form(c, P('M238 380 Q204 460 192 532 L448 532 Q436 460 402 380Z'), '#8b8074', '#5d544b', '#b6aca0', 16);
    form(c, P('M250 378 Q170 384 148 452 L170 446 L172 474 L196 454 L204 486 L226 462 L232 520 L252 498 L268 528 L286 420Z'), ...FUR, 13); form(c, P('M390 378 Q470 384 492 452 L470 446 L468 474 L444 454 L436 486 L414 462 L408 520 L388 498 L372 528 L354 420Z'), ...FUR, 13);
    face(c, { fierce: 1, brow: 19 }); form(c, P('M212 316 Q222 372 262 356 Q296 348 320 356 Q344 348 378 356 Q418 372 428 316 Q444 380 414 414 L404 402 L390 436 L370 418 L350 450 L320 426 L290 450 L270 418 L250 436 L236 402 L226 414 Q196 380 212 316Z'), ...HAIR, 11); form(c, P('M282 376 Q320 394 358 376 Q350 406 320 406 Q290 406 282 376Z'), '#8c2a22', null, null, 0, 5); form(c, P('M298 383 l9 14 l9 -11Z'), '#fff', null, null, 0, 3);
    line(c, 'M236 324 l26 30', 6, '#c47d52'); bun(c); band(c, RED); hand(c, 486, 460); hand(c, 178, 492);
  },
  daejang(c) {
    robe(c, ['#8a6a55', '#5e4536', '#b5937c'], '#efe4cb'); form(c, P('M262 418 L378 418 L396 532 L244 532Z'), '#5f4030', '#3d271c', '#8a6550', 10);
    face(c, { fierce: 1, brow: 15 }); beard(c, 6); bun(c); band(c, RED);
    form(c, P('M170 494 L410 494 L400 516 Q340 520 340 552 L240 552 Q240 520 186 514Z'), ...STEEL, 9); c.save(); c.translate(280, 482); c.rotate(-.03); form(c, P('M-124 -10 L84 -12 L116 0 L84 12 L-124 10Z'), '#ff9a3c', '#e0521c', '#ffe08a', 6, 6); c.restore();
    c.save(); c.translate(462, 420); c.rotate(-.5); form(c, box(-9, -84, 18, 140, 7), ...WOOD, 5, 6); form(c, box(-50, -122, 100, 50, 10), ...STEEL, 9); c.restore(); hand(c, 466, 440); hand(c, 150, 480);
    for (const [x, y] of [[330, 440], [368, 456], [350, 418], [240, 452]]) form(c, P(`M${x} ${y - 10} L${x + 4} ${y - 3} L${x + 11} ${y} L${x + 4} ${y + 3} L${x} ${y + 10} L${x - 4} ${y + 3} L${x - 11} ${y} L${x - 4} ${y - 3}Z`), '#ffd95a', null, null, 0, 3);
  },
  bongsu(c) {
    robe(c, ['#a8573a', '#733320', '#d68a6b'], '#efe4cb'); face(c, { brow: 13 }); stache(c); small(c); sides(c); paeraengi(c);
    form(c, box(480, 300, 20, 200, 8), ...WOOD, 5, 6); form(c, P('M462 282 L518 282 L508 322 L472 322Z'), ...STEEL, 6, 6); flame(c, 490, 244, 1.05); hand(c, 488, 446);
    form(c, P('M92 540 L104 430 L196 430 L208 540Z'), '#a09488', '#6e645a', '#cdc3b8', 11); for (const y of [464, 500]) line(c, `M100 ${y} L202 ${y}`, 5, '#6e645a'); flame(c, 150, 392, .95);
  },
  onggi(c) {
    robe(c, ['#b08a68', '#7d5d42', '#d9b795'], '#efe4cb'); face(c, { brow: 12 }); smile(c); stache(c); bun(c); band(c, CREAM);
    form(c, P('M252 424 L388 424 L396 444 Q452 480 414 548 L226 548 Q188 480 244 444Z'), '#7b3f27', '#4c2416', '#b9704f', 18); form(c, box(242, 410, 156, 24, 11), '#7b3f27', '#4c2416', '#b9704f', 6); line(c, 'M226 486 Q258 470 290 486 Q322 502 354 486 Q386 470 414 486', 7, '#d9a274'); hand(c, 210, 488); hand(c, 430, 488);
  },
  eobu(c) {
    robe(c, ['#7f97a6', '#546b7a', '#b5c9d4'], '#efe4cb'); face(c, { brow: 14 }); beard(c, 12); satgat(c);
    line(c, 'M452 520 Q500 330 560 170', 13); line(c, 'M452 520 Q500 330 560 170', 6, '#c08a50'); line(c, 'M560 170 L560 330', 3, '#fff6e0');
    form(c, P('M560 326 Q600 360 582 420 L604 456 L560 444 L520 456 L540 420 Q520 360 560 326Z'), '#8fb0c0', '#5a7d90', '#d3e6ee', 11); form(c, ell(549, 366, 7), INK, null, null, 0, 0); for (const y of [392, 412]) line(c, `M548 ${y} Q560 ${y + 9} 572 ${y}`, 4, '#5a7d90'); hand(c, 466, 474);
  },
  haenyeo(c) {
    form(c, ell(150, 452, 66, 62), '#e8a24c', '#b87224', '#ffd49a', 13); line(c, 'M96 432 Q150 474 206 432 M150 392 L150 512', 5, '#8a5320');
    robe(c, BLACK, '#efe4cb'); form(c, P('M270 380 L320 446 L370 380 L352 372 L288 372Z'), ...CREAM, 5, 6); face(c, { brow: 10 }); smile(c);
    form(c, P('M200 300 Q188 164 320 160 Q452 164 440 300 Q428 240 320 226 Q212 240 200 300Z'), ...CREAM, 13); form(c, P('M434 246 L486 262 L470 288 L484 316 L436 290Z'), ...CREAM, 7, 6);
    form(c, ell(320, 208, 82, 34), '#5b4a40', '#3a2d26', null, 7); form(c, ell(320, 206, 64, 21), '#a9d5dc', '#6fa7b2', '#eefafb', 7, 5);
    form(c, P('M424 470 Q428 396 494 398 Q548 412 534 466 Q508 512 456 502Z'), '#8d7a86', '#5d4d58', '#c7b8c2', 11); form(c, P('M444 466 Q452 420 492 422 Q520 434 510 462 Q486 488 456 482Z'), '#f1e2d6', '#d0b0b8', '#fff', 8, 5); hand(c, 442, 498);
  },
  baetsagong(c) {
    robe(c, ['#6d8596', '#465b69', '#a3b9c7'], CREAM[0]); face(c, { brow: 13 }); form(c, P('M248 370 Q274 384 296 378 Q320 390 344 378 Q366 384 392 370 Q388 424 320 446 Q252 424 248 370Z'), ...GRAY, 9); form(c, P('M320 348 Q288 338 264 366 Q294 374 320 360 Q346 374 376 366 Q352 338 320 348Z'), ...GRAY, 5, 6); satgat(c);
    c.save(); c.translate(492, 380); c.rotate(.12); form(c, box(-9, -230, 18, 300, 8), ...WOOD, 5, 6); form(c, P('M-14 60 L14 60 L30 100 L26 190 L-26 190 L-30 100Z'), ...WOOD, 9); c.restore(); hand(c, 482, 436);
    form(c, P('M84 512 Q140 490 196 512 Q252 534 310 512 Q370 490 430 512 Q490 534 556 512 L556 566 L84 566Z'), '#7fa9bd', '#4d7a92', '#cfe6ee', 8, 6);
  },
  nongbu(c) {
    robe(c, CREAM, '#cdb78f'); form(c, P('M246 382 Q320 430 394 382 L402 408 Q320 458 238 408Z'), '#8fae7a', '#5f7c4d', '#c3d8b3', 7, 6); face(c, { brow: 13 }); smile(c); satgat(c);
    c.save(); c.translate(486, 420); c.rotate(.2); for (let i = -3; i <= 3; i++) { line(c, `M0 70 Q${i * 8} -20 ${i * 24} -104`, 7, '#c9a24a'); for (let k = 0; k < 4; k++) form(c, ell(i * (24 + k * 3) + 5, -104 + k * 21 + Math.abs(i) * 5, 7, 12, i * .2), '#ffd76a', '#cf9a2e', null, 3, 4); } form(c, box(-26, -4, 52, 22, 8), ...RED, 5, 6); c.restore(); hand(c, 480, 470);
    c.save(); c.translate(156, 440); c.rotate(-.25); form(c, P('M0 -14 Q-64 -44 -44 -118 Q-26 -62 26 -52 Q22 -26 0 -14Z'), ...STEEL, 8); form(c, box(-10, -22, 20, 92, 8), ...WOOD, 5, 6); c.restore(); hand(c, 164, 478);
  },
  namukkun(c) {
    for (const [x, y, r] of [[176, 184, -.5], [466, 184, .5], [214, 150, -.3], [430, 150, .3], [146, 232, -.75], [496, 232, .75], [262, 122, -.12], [378, 122, .12]]) { c.save(); c.translate(x, y); c.rotate(r); form(c, box(-19, -58, 38, 150, 10), ...WOOD, 9); form(c, ell(0, -58, 19, 12), '#f0cf9c', '#c99a5c', null, 4, 5); c.restore(); }
    line(c, 'M196 210 L170 540', 18); line(c, 'M196 210 L170 540', 9, '#8a5a30'); line(c, 'M444 210 L470 540', 18); line(c, 'M444 210 L470 540', 9, '#8a5a30');
    robe(c, ['#9fae88', '#6d7b58', '#ccd8ba'], '#efe4cb'); line(c, 'M252 390 L262 500', 15, '#7a5a38'); line(c, 'M388 390 L378 500', 15, '#7a5a38'); face(c, { brow: 13 }); smile(c); bun(c); band(c, ['#6f8f5c', '#4a663a', '#a9c494']); axe(c, 494, 446, .1); hand(c, 488, 494);
  },
  uiwon(c) {
    robe(c, ['#b9c4a6', '#87947a', '#dfe6d2'], '#fff6e0'); face(c, { brow: 9 }); form(c, P('M262 372 Q290 384 320 378 Q350 384 378 372 Q380 448 320 486 Q260 448 262 372Z'), ...GRAY, 10); form(c, P('M320 348 Q288 338 260 368 Q294 376 320 360 Q346 376 380 368 Q352 338 320 348Z'), ...GRAY, 5, 6); sides(c); gat(c);
    form(c, P('M112 470 L228 470 Q248 546 206 552 L134 552 Q92 546 112 470Z'), '#7b4a30', '#4c2a1a', '#b5805f', 12); form(c, box(104, 456, 132, 22, 10), '#fff6e0', '#d9c7a4', null, 5, 6); line(c, 'M228 496 L276 480', 17); line(c, 'M228 496 L276 480', 8, '#7b4a30'); for (const x of [142, 170, 198]) line(c, `M${x} 440 Q${x - 14} 420 ${x} 402 Q${x + 14} 384 ${x} 366`, 7, '#f4ede2'); hand(c, 270, 490);
    c.save(); c.translate(482, 440); for (const r of [-.55, -.15, .25, .6]) { c.save(); c.rotate(r); line(c, 'M0 44 L0 -60', 6, '#54713f'); for (const y of [-64, -36, -8]) { form(c, ell(-14, y, 15, 9, .5), '#7fa761', '#55783e', null, 4, 4); form(c, ell(14, y - 8, 15, 9, -.5), '#7fa761', '#55783e', null, 4, 4); } c.restore(); } c.restore(); hand(c, 478, 486);
  },
  pojol(c) {
    robe(c, ['#36465c', '#1f2b3b', '#7288a3'], '#d93a26'); form(c, P('M262 420 L378 420 L390 532 L250 532Z'), '#4e6a8c', '#304863', '#88a5c4', 9); line(c, 'M212 494 Q320 512 428 494', 13, '#d93a26'); face(c, { fierce: 1, brow: 14 }); stache(c); small(c); sides(c);
    form(c, P('M244 214 Q240 112 320 108 Q400 112 396 214Z'), ...BLACK, 13); form(c, ell(320, 222, 158, 38), ...BLACK, 10); line(c, 'M242 200 Q320 228 398 200', 10, '#d93a26'); form(c, P('M318 112 Q300 66 350 46 Q340 72 384 78 Q352 94 336 116Z'), ...RED, 8); 
    c.save(); c.translate(486, 420); c.rotate(.28); form(c, P('M-12 70 L-24 -136 L24 -136 L12 70Z'), '#b5432c', '#7c2616', '#e08367', 9); line(c, 'M-6 -128 L-3 60', 4, '#7c2616'); form(c, box(-15, 58, 30, 30, 7), ...GOLD, 5, 6); c.restore(); hand(c, 476, 474); for (const r of [34, 22]) { c.lineWidth = 15; c.strokeStyle = INK; c.stroke(ell(166, 476, r + 6, r)); c.lineWidth = 7; c.strokeStyle = '#d93a26'; c.stroke(ell(166, 476, r + 6, r)); } hand(c, 190, 494);
  },
  bobusang(c) {
    form(c, box(158, 268, 324, 216, 26), '#b98a5a', '#825a34', '#e2bd92', 14); for (const y of [320, 420]) line(c, `M164 ${y} L476 ${y}`, 8, '#6f4a2a'); form(c, ell(150, 330, 46, 40), '#c5786a', '#8f4a3e', '#e8aca0', 10); form(c, ell(492, 330, 46, 40), '#7f97a6', '#546b7a', '#b5c9d4', 10);
    robe(c, CREAM, '#cdb78f'); line(c, 'M254 390 L330 520', 17, '#7a5a38'); face(c, { brow: 12 }); smile(c); stache(c); sides(c); paeraengi(c, 1); form(c, box(474, 330, 16, 220, 7), ...WOOD, 4, 6); hand(c, 480, 460);
  },
  yangban(c) {
    robe(c, ['#a9c0cc', '#7790a0', '#dbe8ee'], '#fff6e0'); line(c, 'M250 452 Q320 474 390 452', 9, '#7d3c5c'); line(c, 'M330 462 L340 530 M316 462 L308 524', 7, '#7d3c5c'); face(c, { brow: 8 }); for (const x of [266, 374]) form(c, P(`M${x - 30} 304 Q${x - 26} 270 ${x} 270 Q${x + 26} 270 ${x + 30} 304 Q${x} 290 ${x - 30} 304Z`), SKIN[0], null, null, 0, 5);
    line(c, 'M306 356 Q270 356 252 392', 6, HAIR[0]); line(c, 'M334 356 Q370 356 388 392', 6, HAIR[0]); form(c, P('M306 386 Q320 392 334 386 L324 456 L318 456Z'), ...HAIR, 4, 5); line(c, 'M306 374 Q322 368 338 376', 6, '#a8483a'); sides(c); gat(c);
    c.save(); c.translate(478, 480); for (let i = 0; i < 9; i++) { c.save(); c.rotate(-.95 + i * .24); form(c, P('M-4 0 L-20 -148 Q0 -158 20 -148 L4 0Z'), i % 2 ? '#fff9ea' : '#efe0c2', null, null, 0, 5); c.restore(); } c.restore(); c.save(); c.translate(478, 480); form(c, ell(0, -96, 17), '#c0452f', null, null, 0, 0); c.restore(); hand(c, 476, 484);
  },
  gwangdae(c) {
    robe(c, ['#e6c25a', '#b38a2a', '#f8e6a6'], '#d93a26'); form(c, P('M176 398 Q90 300 84 190 Q124 210 142 260 Q170 340 236 402Z'), ...CREAM, 13); form(c, P('M464 398 Q550 300 556 190 Q516 210 498 260 Q470 340 404 402Z'), ...CREAM, 13); for (const [x, y, col] of [[150, 316, '#d93a26'], [172, 350, '#35618f'], [490, 316, '#d93a26'], [468, 350, '#35618f']]) line(c, `M${x - 22} ${y + 12} L${x + 22} ${y - 14}`, 11, col);
    bun(c); form(c, P('M320 176 Q442 180 444 290 Q446 396 370 420 Q320 436 270 420 Q194 396 196 290 Q198 180 320 176Z'), '#c98a52', '#94592c', '#ebb886', 18);
    line(c, 'M222 262 Q258 226 300 256', 13); line(c, 'M418 262 Q382 226 340 256', 13); line(c, 'M228 298 Q262 270 296 298', 11); line(c, 'M412 298 Q378 270 344 298', 11); form(c, P('M306 268 Q300 330 284 340 Q320 366 356 340 Q340 330 334 268Z'), '#dba06a', '#a66a38', '#f4cba0', 7, 6);
    form(c, P('M240 356 Q320 392 400 356 Q388 410 320 412 Q252 410 240 356Z'), '#4d1712', null, null, 0, 6); form(c, P('M272 372 Q320 390 368 372 L362 384 Q320 400 278 384Z'), '#fff6e0', null, null, 0, 3); line(c, 'M222 330 Q212 350 226 372', 6, '#94592c'); line(c, 'M418 330 Q428 350 414 372', 6, '#94592c'); for (const x of [230, 410]) { c.fillStyle = '#d9583e'; c.fill(ell(x, 328, 14)); } c.fill(ell(320, 222, 13));
  }
};
