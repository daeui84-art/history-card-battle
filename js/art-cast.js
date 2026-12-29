// 교과서 인물 카드 그림. 옷, 머리, 모자, 수염, 물건을 짧은 글로 조합해 그린다.
// 예: 'rR =gt %3 gl <book:실록 >brush'  →  붉은 도포, 갓, 수염, 안경, 왼손에 책, 오른손에 붓
//   옷   첫 글자는 종류(아래 WEAR), 둘째 글자는 색(아래 COL)
//   =모자[:색]   ~머리모양[:머리색]   %수염번호   <왼손 물건[:글자나 색]   >오른손 물건
//   up 물건을 치켜든 자세, calm 눈 감은 얼굴
//   fe 여성 얼굴, fr 매서운 눈썹, sm 웃음, gl 안경, s2 s3 피부색, kid 어린이
import { pen, armor, helmet, P, ell, box, form, tube, line, SKIN, HAIR, GOLD, robe, face, bun, gat, sides, GRAY, STEEL, CREAM, INK, FONT, glow, tint, lipsOf, fist, hold as grip } from './art.js';

const COL = {
  R: ['#c9402e', '#8c2418', '#f08a72'], B: ['#35618f', '#1d3c5e', '#83aed6'], G: ['#4c8a52', '#2c5a35', '#98c896'], Y: ['#e0b13c', '#a87a1c', '#f8e19a'], P: ['#75507f', '#4a2f54', '#ae8bb8'],
  W: CREAM, K: ['#3a3440', '#1d1922', '#80778a'], N: ['#8f6240', '#5c3c24', '#c39a74'], S: ['#7f909e', '#546370', '#b9c7d2'], O: ['#d9822f', '#99531a', '#f5b877'], T: ['#2f7f78', '#1a4f4b', '#7cc4ba'], I: ['#e3a7ae', '#b8727d', '#fbdde0']
};
const WOOD = ['#a4683a', '#6f4220', '#d79b69'], STRAW = ['#e0bd78', '#ae8340', '#f6e2b0'];
const SKINS = { s1: [...SKIN], s2: ['#d9a070', '#ab7044', '#f0c79e'], s3: ['#96623f', '#673e25', '#bf8c66'] };
const HAIRS = { k: [...HAIR], n: ['#6b452c', '#432818', '#9a7050'], y: ['#d9ac55', '#a17629', '#f4d897'], r: ['#a9552c', '#743317', '#d58a5c'], g: GRAY };
const put = (c, x, y, r, fn) => { c.save(); c.translate(x, y); c.rotate(r); fn(); c.restore(); };
const text = (c, t, x, y, size, col = INK, max = 200) => { c.fillStyle = col; c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, max); };
const star = (c, x, y, r, col = GOLD) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); form(c, p, ...col, 4, 5); };

/* ---------- 옷 ---------- */
const BODY = 'M276 376 Q230 388 214 428 Q202 480 194 542 L446 542 Q438 480 426 428 Q410 388 364 376 Q320 398 276 376Z';
function sleeves(c, col, y = 0) { form(c, P('M258 382 Q206 390 188 432 Q164 474 150 512 Q176 530 214 514 Q222 474 246 440Z'), ...col, 14); form(c, P('M382 382 Q434 390 452 432 Q476 474 490 512 Q464 530 426 514 Q418 474 394 440Z'), ...col, 14); fist(c, 184, 490 + y); fist(c, 456, 490 + y); }
const jacket = (c, col) => { form(c, P(BODY), ...col, 18); sleeves(c, col); };
// 용보 가슴의 금실 용: 똬리를 튼 몸, 등 비늘, 구름, 뿔 달린 머리
const dragon = c => {
  c.save(); c.translate(320, 446); c.lineCap = c.lineJoin = 'round'; const D = '#8a4c12', L = '#ffe9a0', M = '#d99a2b';
  c.lineWidth = 2; c.strokeStyle = D; c.stroke(ell(0, 0, 42)); c.lineWidth = 1; c.stroke(ell(0, 0, 38.5));
  const at = t => { const a = -2.5 - t * 6.6, r = 27 - t * 19 + Math.sin(t * 19) * 2.4; return [Math.cos(a) * r, Math.sin(a) * r, a]; }, thick = t => 5.6 * (1 - t) ** .6 + .8;
  c.fillStyle = D; for (let i = 1; i < 26; i++) { const [x, y, a] = at(i / 28), w = thick(i / 28) + 3.6; c.beginPath(); c.moveTo(x + Math.cos(a - .16) * 3, y + Math.sin(a - .16) * 3); c.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w); c.lineTo(x + Math.cos(a + .16) * 3, y + Math.sin(a + .16) * 3); c.fill(); }
  for (const [col, g, o] of [[D, 1.3, 0], [M, 0, 0], [L, -2.6, -1]]) { c.fillStyle = col; for (let i = 0; i <= 90; i++) { const [x, y] = at(i / 90), w = thick(i / 90) + g; if (w > .3) c.fill(ell(x + o, y + o, w)); } }
  c.strokeStyle = D; c.lineWidth = .8; for (let i = 3; i < 34; i++) { const [x, y, a] = at(i / 38), w = thick(i / 38) * .8; c.beginPath(); c.arc(x, y, w, a - 1.2 + 1.57, a + 1.2 + 1.57); c.stroke(); }
  c.lineWidth = 2; for (const [t, d] of [[.17, 1], [.36, 1], [.52, 1]]) { const [x, y, a] = at(t); for (const q of [-.5, 0, .5]) c.stroke(P(`M${x + Math.cos(a) * 5} ${y + Math.sin(a) * 5} l${Math.cos(a + q) * 9 * d} ${Math.sin(a + q) * 9 * d}`)); }
  const [hx, hy] = at(0); c.translate(hx + 3, hy - 3); c.rotate(-.35); c.lineWidth = 1.4; c.strokeStyle = D; c.fillStyle = M;
  for (const d of ['M-4 -5 Q-12 -10 -15 -4', 'M-1 -7 Q-6 -16 -13 -14']) { c.lineWidth = 3; c.stroke(P(d)); } c.lineWidth = 1.4;
  const head = P('M-8 -4 Q-2 -11 6 -7 Q12 -8 18 -4 Q20 0 15 1 L6 1 L15 5 Q12 9 4 8 Q-6 9 -8 -4Z'); c.fill(head); c.stroke(head); c.stroke(P('M17 -3 Q25 -6 26 2')); c.stroke(P('M13 6 Q18 12 14 17')); c.fillStyle = '#fff6d8'; c.fill(ell(3, -3.4, 2.4)); c.fillStyle = '#2a1510'; c.fill(ell(3.6, -3.2, 1.2)); c.restore();
};
const WEAR = {
  r: (c, col) => robe(c, col, col === COL.W ? '#c9b48f' : '#fff6e0'), // 두루마기, 도포, 서아시아 긴 옷
  a: (c, col) => armor(c, col, col === COL.R ? '#f1d9a0' : '#d93a26', col === COL.Y ? STEEL : GOLD), // 갑옷
  d(c, col) { robe(c, col, '#fff6e0'); form(c, ell(320, 446, 46), ...GOLD, 9); dragon(c); }, // 임금 옷
  t(c, col) { form(c, P(BODY), ...CREAM, 18); sleeves(c, SKIN); form(c, P('M250 380 Q214 420 204 530 L448 530 Q430 440 392 384 Q330 440 250 380Z'), ...CREAM, 14); form(c, P('M390 380 Q300 420 236 530 L330 530 Q360 440 416 396Z'), ...col, 12); }, // 그리스 로마
  s(c, col) { jacket(c, col); form(c, P('M284 384 L320 470 L356 384Z'), ...CREAM, 6, 6); form(c, P('M311 398 L329 398 L334 452 L320 470 L306 452Z'), ...(col === COL.R ? COL.K : COL.R), 5, 5); form(c, P('M282 380 L262 412 L282 424 L318 482 L300 420Z'), ...col, 6, 6); form(c, P('M358 380 L378 412 L358 424 L322 482 L340 420Z'), ...col, 6, 6); }, // 양복
  m(c, col) { jacket(c, col); form(c, P('M282 378 L320 394 L358 378 L362 402 L320 414 L278 402Z'), ...col, 6, 6); line(c, 'M320 414 L320 528', 6); for (const y of [434, 466, 498]) for (const x of [290, 350]) form(c, ell(x, y, 8), ...GOLD, 3, 4); for (const s of [-1, 1]) { form(c, ell(320 + s * 98, 398, 36, 15, s * .35), ...GOLD, 6, 6); for (const d of [-22, -8, 6]) line(c, `M${320 + s * (98 - d)} 408 l0 16`, 5, '#d9942a'); } }, // 군복
  f(c, col) { jacket(c, col); line(c, 'M320 420 L320 528', 6); for (const y of [440, 470, 500]) form(c, ell(320, y, 7), ...GOLD, 3, 4); for (let i = 0; i < 9; i++) form(c, ell(230 + i * 22.5, 400 + Math.sin(i / 8 * Math.PI) * 14, 20, 17), ...CREAM, 6, 5); }, // 주름 깃
  k(c, col) { jacket(c, col); form(c, P('M286 384 L354 384 L362 530 L278 530Z'), ...CREAM, 8, 6); for (const y of [456, 486, 514]) form(c, ell(320, y, 6), ...GOLD, 3, 4); form(c, P('M286 380 Q320 402 354 380 L346 416 L336 408 L332 440 L320 424 L308 440 L304 408 L294 416Z'), '#fff', '#d8cdbb', null, 6, 6); }, // 긴 겉옷과 목 장식
  c(c, col) { form(c, P(BODY), ...COL.S, 18); sleeves(c, COL.S); form(c, P('M394 382 Q300 420 206 500 L196 530 L446 530 Q420 440 414 390Z'), ...col, 14); line(c, 'M402 402 Q306 440 226 520', 5, col[1]); line(c, 'M418 440 Q352 460 296 526', 5, col[1]); form(c, ell(390, 400, 14), ...GOLD, 5, 6); }, // 승려
  q(c, col) { jacket(c, col); line(c, 'M320 388 Q352 420 392 424', 6); form(c, box(272, 424, 96, 84, 6), ...GOLD, 6, 6); form(c, box(284, 436, 72, 60, 4), ...COL.B, 5, 4); line(c, 'M296 480 Q320 446 344 480', 6, '#ffe08a'); for (let i = 0; i < 9; i++) form(c, ell(262 + i * 14.5, 398 + Math.sin(i / 8 * Math.PI) * 26, 8), ...COL.R, 3, 4); }, // 청나라 관리
  e(c, col) { jacket(c, col); form(c, P('M250 376 Q320 420 390 376 Q450 400 456 440 Q320 494 184 440 Q190 400 250 376Z'), ...CREAM, 12); for (const [x, y] of [[226, 420], [266, 440], [308, 452], [350, 446], [392, 434], [424, 412], [250, 404], [382, 402], [330, 424], [290, 420]]) line(c, `M${x} ${y} l0 9`, 6); form(c, ell(320, 418, 15), ...GOLD, 5, 6); }, // 서양 임금 망토
  g(c, col) { form(c, P('M262 380 Q250 440 214 530 L426 530 Q390 440 378 380Z'), ...col, 18); sleeves(c, col); form(c, P('M262 380 Q320 420 378 380 L392 398 Q320 446 248 398Z'), ...CREAM, 6, 6); form(c, ell(320, 426, 11), ...GOLD, 4, 5); }, // 서양 여성 옷
  j(c, col) { jacket(c, col); form(c, P('M286 380 L320 410 L354 380 L372 392 L340 432 L320 414 L300 432 L268 392Z'), ...CREAM, 5, 6); line(c, 'M320 418 L320 528', 6); for (const y of [450, 480, 510]) form(c, ell(332, y, 6), ...GOLD, 2, 4); } // 학생복, 일옷
};

/* ---------- 머리 ---------- */
const CAP = 'M200 292 Q188 168 320 164 Q452 168 440 292 Q426 240 320 226 Q214 240 200 292Z';
const HAIRDO = { // [얼굴 뒤, 얼굴 앞]
  short: [0, c => form(c, P('M200 288 Q184 160 316 156 Q456 158 440 288 Q430 250 410 232 Q330 244 262 212 Q216 240 200 288Z'), ...HAIR, 11)],
  part: [0, c => { form(c, P('M200 292 Q184 156 320 154 Q458 158 440 292 Q428 252 414 238 Q330 236 268 196 Q222 230 200 292Z'), ...HAIR, 11); line(c, 'M268 196 Q276 172 292 160', 5, HAIR[1]); }],
  bald: [0, c => { form(c, P('M208 306 Q184 286 196 236 Q214 236 222 262 Q222 290 208 306Z'), ...HAIR, 7); form(c, P('M432 306 Q456 286 444 236 Q426 236 418 262 Q418 290 432 306Z'), ...HAIR, 7); }],
  none: [0, 0],
  long: [c => form(c, P('M206 220 Q146 320 178 430 Q210 450 240 420 L400 420 Q430 450 462 430 Q494 320 434 220Z'), ...HAIR, 12), c => { form(c, P('M200 312 Q178 160 318 156 Q462 160 440 312 Q440 246 322 190 Q206 246 200 312Z'), ...HAIR, 11); line(c, 'M321 164 L321 190', 4, HAIR[1]); }],
  curly: [0, c => { for (const [x, y, r] of [[206, 262, 26], [214, 222, 31], [244, 188, 34], [286, 170, 35], [332, 166, 36], [376, 176, 35], [414, 204, 33], [432, 242, 29], [434, 276, 22]]) form(c, ell(x, y, r), ...HAIR, 9, 6); form(c, P('M222 240 Q320 176 420 240 Q400 200 320 190 Q240 200 222 240Z'), ...HAIR, 0, 0); }],
  bob: [c => form(c, P('M206 224 Q164 310 190 392 L450 392 Q476 310 434 224Z'), ...HAIR, 12), c => form(c, P('M200 306 Q182 158 320 156 Q458 158 440 306 Q436 240 400 234 L240 234 Q204 240 200 306Z'), ...HAIR, 11)],
  up: [c => form(c, ell(320, 152, 62, 48), ...HAIR, 11), c => form(c, P('M200 304 Q184 170 320 166 Q456 170 440 304 Q432 232 320 210 Q208 232 200 304Z'), ...HAIR, 11)],
  tower: [c => { form(c, P('M214 240 Q190 40 320 34 Q450 40 426 240Z'), ...HAIR, 16); for (const s of [-1, 1]) for (const y of [300, 344]) form(c, ell(320 + s * 124, y, 24, 20), ...HAIR, 7, 6); }, c => { form(c, P('M202 300 Q200 170 320 164 Q440 170 438 300 Q424 226 320 208 Q216 226 202 300Z'), ...HAIR, 11); line(c, 'M250 190 Q240 110 280 70 M390 190 Q400 110 360 70', 5, HAIR[1]); }],
  jjok: [c => { line(c, 'M112 270 L214 282', 13); line(c, 'M112 270 L214 282', 6, '#7fc4b0'); form(c, ell(106, 270, 13), '#7fc4b0', '#3f8a78', null, 4, 5); form(c, ell(196, 276, 36, 42), ...HAIR, 9); }, c => { form(c, P('M204 316 Q180 176 320 172 Q460 176 436 316 Q432 236 322 206 Q208 236 204 316Z'), ...HAIR, 11); line(c, 'M321 180 L321 204', 4, '#8a7478'); }],
  bun: [0, bun],
  topknot: [0, c => { form(c, P(CAP), ...HAIR, 10); form(c, P('M296 170 Q292 132 320 124 Q348 132 344 170Z'), ...HAIR, 7); line(c, 'M298 162 L342 162', 9, '#d9942a'); }],
  queue: [c => { line(c, 'M428 330 Q486 410 452 520', 26); line(c, 'M428 330 Q486 410 452 520', 15, HAIR[0]); }, 0],
  samurai: [0, c => { HAIRDO.bald[1](c); form(c, P('M306 186 Q300 128 320 120 Q340 128 334 186Z'), ...HAIR, 7); line(c, 'M306 168 L334 168', 8, '#fbf3e2'); }]
};

/* ---------- 모자 ---------- */
const LOW = 'M198 260 Q194 184 320 176 Q446 184 442 260 Q320 214 198 260Z';
const crownPath = 'M206 236 Q204 170 178 142 Q216 146 236 176 Q236 130 262 104 Q276 128 282 158 Q296 98 320 66 Q344 98 358 158 Q364 128 378 104 Q404 130 404 176 Q424 146 462 142 Q436 170 434 236 Q320 206 206 236Z';
const HAT = {
  jl(c, col) { form(c, ell(320, 246, 186, 40), ...COL.K, 14); form(c, P('M222 240 Q218 140 320 134 Q422 140 418 240 Q320 266 222 240Z'), ...COL.K, 16); line(c, 'M224 234 Q320 262 416 234', 13, col === COL.K ? '#b8372a' : col[0]); line(c, 'M320 134 Q392 120 420 176', 9, '#c9402e'); form(c, P('M404 168 Q440 176 434 226 Q412 232 400 208Z'), ...COL.R, 6, 5); form(c, ell(320, 134, 13), ...GOLD, 4, 5); line(c, 'M206 262 Q204 330 236 372 M434 262 Q436 330 404 372', 5, '#3a3440'); }, // 전립(벙거지)
  st(c, col) { form(c, P('M206 254 Q204 144 320 140 Q436 144 434 254 Q448 262 462 280 Q320 244 178 280 Q192 262 206 254Z'), ...col, 18); line(c, 'M208 250 Q320 222 432 250', 5, col[1]); line(c, 'M214 276 Q214 340 262 388 M426 276 Q426 340 378 388', 6, '#5c3c24'); }, // 철모
  sx(c, col) { HAT.st(c, col); form(c, ell(320, 200, 34, 30), ...CREAM, 4, 4); line(c, 'M320 182 V218 M301 200 H339', 11, '#c9402e'); }, // 위생병 철모
  ml(c, col) { form(c, P('M208 250 Q206 146 320 142 Q434 146 432 250 L456 262 Q320 236 184 262Z'), ...col, 18); line(c, 'M320 144 V236', 9, col[1]); form(c, box(286, 178, 68, 52, 12), ...COL.K, 6, 6); glow(c, 320, 204, 60, 'rgba(255,236,150,.9)', 1, 60); form(c, ell(320, 204, 21), '#fff3b0', '#ffd23f', '#ffffff', 3, 5); }, // 광부 안전모
  fu(c, col) { form(c, P('M204 262 Q176 60 320 54 Q464 60 436 262 Q320 226 204 262Z'), ...COL.K, 22); for (let i = 0; i < 26; i++) line(c, `M${216 + i * 83 % 200} ${90 + i * i * 17 % 128} q5 12 1 24`, 5, i % 2 ? '#5a5464' : '#17141c'); line(c, 'M210 266 Q204 330 252 380 Q320 412 388 380 Q436 330 430 266', 6, '#d9942a'); }, // 곰털 모자
  ik(c, k) { form(c, ell(284, 116, 25, 48, -.12), ...k, 9); form(c, ell(356, 116, 25, 48, .12), ...k, 9); form(c, P('M240 214 Q236 112 320 108 Q404 112 400 214Z'), ...k, 14); form(c, P(LOW), ...k, 12); sides(c); }, // 익선관
  sa(c, k) { form(c, P('M222 214 Q130 184 104 212 Q106 246 222 240Z'), ...k, 8); form(c, P('M418 214 Q510 184 536 212 Q534 246 418 240Z'), ...k, 8); form(c, P('M244 214 Q238 104 320 100 Q402 104 396 214Z'), ...k, 14); form(c, P(LOW), ...k, 12); sides(c); }, // 사모
  bk(c, k) { form(c, box(92, 200, 140, 22, 11), ...k, 6); form(c, box(408, 200, 140, 22, 11), ...k, 6); form(c, P('M238 214 L248 108 Q320 92 392 108 L402 214Z'), ...k, 14); form(c, P(LOW), ...k, 12); sides(c); }, // 복두
  gt(c) { sides(c); gat(c); },
  jg(c, k) { form(c, P('M232 220 L224 92 L268 132 L320 70 L372 132 L416 92 L408 220Z'), ...k, 12); form(c, P('M206 258 L196 150 L250 196 L320 142 L390 196 L444 150 L434 258 Q320 218 206 258Z'), ...k, 12); sides(c); }, // 정자관
  yg(c, k) { form(c, P('M206 254 L222 112 Q320 74 418 112 L434 254 Q320 214 206 254Z'), ...k, 14); line(c, 'M320 88 L320 226', 5); line(c, 'M268 98 L260 234 M372 98 L380 234', 4, k[2]); sides(c); }, // 유건, 학자 두건
  kr(c, k) { form(c, P(CAP), ...HAIR, 10); for (const s of [-1, 1]) put(c, 320 + s * 58, 176, s * .5, () => { form(c, P('M-10 0 Q-34 -70 0 -132 Q34 -70 10 0Z'), ...CREAM, 10); line(c, 'M0 -4 L0 -98', 5, '#8a7a66'); }); form(c, P('M236 214 Q246 120 320 114 Q394 120 404 214Z'), ...k, 13); form(c, P(LOW), ...k, 11); form(c, ell(320, 204, 20), ...GOLD, 6, 6); }, // 깃 꽂은 모자
  gm(c) { form(c, P('M200 288 Q190 170 320 164 Q450 170 440 288 Q424 236 320 232 Q216 236 200 288Z'), ...HAIR, 10); form(c, P(crownPath), ...GOLD, 12); form(c, ell(320, 170, 17, 23), ...COL.R, 6, 5); }, // 불꽃 금관
  bj(c, k) { form(c, P(CAP), ...HAIR, 10); form(c, P('M232 214 Q240 118 320 112 Q400 118 408 214Z'), ...k, 13); form(c, P(LOW), ...k, 11); for (const s of [-1, 1]) form(c, P(`M${320 + s * 26} 214 Q${320 + s * 20} 150 ${320 + s * 46} 92 Q${320 + s * 84} 106 ${320 + s * 66} 136 Q${320 + s * 92} 150 ${320 + s * 66} 172 Q${320 + s * 72} 200 ${320 + s * 46} 214Z`), ...GOLD, 7, 6); }, // 백제 관 꾸미개
  sl(c) { form(c, P(CAP), ...HAIR, 10); for (const x of [250, 320, 390]) { const y = x === 320 ? 70 : 96; form(c, P(`M${x - 8} 214 L${x - 8} ${y + 78} L${x - 30} ${y + 78} L${x - 30} ${y + 44} L${x - 16} ${y + 44} L${x - 16} ${y + 62} L${x - 8} ${y + 62} L${x - 8} ${y + 32} L${x - 26} ${y + 32} L${x - 26} ${y} L${x - 12} ${y} L${x - 12} ${y + 16} L${x} ${y - 14} L${x + 12} ${y + 16} L${x + 12} ${y} L${x + 26} ${y} L${x + 26} ${y + 32} L${x + 8} ${y + 32} L${x + 8} ${y + 62} L${x + 16} ${y + 62} L${x + 16} ${y + 44} L${x + 30} ${y + 44} L${x + 30} ${y + 78} L${x + 8} ${y + 78} L${x + 8} 214Z`), ...GOLD, 5, 6); } form(c, P('M200 238 Q204 204 320 196 Q436 204 440 238 L436 262 Q320 222 204 262Z'), ...GOLD, 8); for (const x of [236, 278, 320, 362, 404]) form(c, ell(x, 216 + Math.abs(x - 320) * .16, 9), '#2fae8c', '#17705a', null, 4, 4); }, // 신라 금관
  hm(c, k) { helmet(c, STEEL, GOLD, COL.R, k); }, // 투구
  bd(c, k) { bun(c); form(c, P('M202 256 Q320 200 438 256 L436 282 Q320 228 204 282Z'), ...k, 7); form(c, P('M434 262 L484 244 L478 272 L494 292 L438 282Z'), ...k, 6, 6); }, // 머리띠
  jd(c) { form(c, P('M204 316 Q180 176 320 172 Q460 176 436 316 Q432 236 322 206 Q208 236 204 316Z'), ...HAIR, 11); form(c, P('M256 200 Q252 120 320 112 Q388 120 384 200 Q320 178 256 200Z'), ...COL.K, 11); for (const [x, col] of [[282, COL.R], [320, GOLD], [358, COL.T]]) form(c, ell(x, 158, 12), ...col, 4, 5); for (const x of [226, 414]) line(c, `M${x} 200 L${x} 320`, 7, '#d9942a'); }, // 족두리
  sg(c) { const p = P('M104 252 Q250 150 320 76 Q390 150 536 252 Q320 312 104 252Z'); form(c, p, ...STRAW, 16); for (const x of [200, 262, 320, 378, 440]) line(c, `M320 84 L${x} 262`, 4, '#b98d49'); }, // 삿갓
  mg(c, k) { form(c, P('M208 330 Q180 270 206 214 L246 230 L238 340Z'), ...COL.N, 9); form(c, P('M432 330 Q460 270 434 214 L394 230 L402 340Z'), ...COL.N, 9); form(c, P('M222 214 Q250 120 320 76 Q390 120 418 214Z'), ...k, 13); form(c, P('M196 254 Q190 196 320 186 Q450 196 444 254 Q320 222 196 254Z'), ...COL.N, 11); form(c, ell(320, 78, 14), ...COL.R, 5, 6); }, // 털모자
  mj(c, k) { form(c, P(CAP), ...HAIR, 10); form(c, P('M250 210 L256 140 L384 140 L390 210Z'), ...k, 10); form(c, P('M204 252 Q204 206 320 196 Q436 206 436 252 Q320 216 204 252Z'), ...GOLD, 8); form(c, P('M176 112 L464 112 L484 142 L156 142Z'), ...k, 8); for (const x of [176, 206, 236, 404, 434, 464]) for (const y of [156, 174, 192, 210]) form(c, ell(x, y, 6), ...(y % 4 ? COL.R : GOLD), 2, 3); }, // 면류관
  cq(c, k) { form(c, P('M230 214 Q250 128 320 118 Q390 128 410 214Z'), ...COL.R, 13); form(c, ell(320, 110, 15, 17), ...GOLD, 5, 6); form(c, P('M182 258 Q176 192 220 182 Q320 224 420 182 Q464 192 458 258 Q320 222 182 258Z'), ...k, 12); sides(c); }, // 청나라 모자
  eb(c, k) { form(c, P('M206 256 Q204 200 246 192 L262 70 Q320 34 366 84 L394 192 Q436 200 434 256 Q320 214 206 256Z'), ...k, 13); line(c, 'M250 196 Q320 176 390 196', 5, k[2]); line(c, 'M214 256 Q214 350 300 408 M426 256 Q426 350 340 408', 5, '#fbf3e2'); }, // 일본 에보시
  jh(c, k) { form(c, P('M262 150 Q180 130 186 40 Q230 100 290 122Z'), ...GOLD, 8); form(c, P('M378 150 Q460 130 454 40 Q410 100 350 122Z'), ...GOLD, 8); helmet(c, k, GOLD, 0, k); form(c, ell(320, 170, 24), ...GOLD, 6, 6); }, // 일본 투구
  tb(c, k) { form(c, P('M194 262 Q160 150 252 116 Q320 84 392 116 Q480 150 446 262 Q320 214 194 262Z'), ...k, 16); line(c, 'M206 238 Q300 150 430 158 M212 188 Q300 116 400 124 M250 238 Q360 196 444 216', 6, k[1]); form(c, ell(320, 196, 17, 20), ...COL.R, 5, 6); form(c, P('M320 176 Q300 120 334 78 Q352 120 320 176Z'), ...GOLD, 7, 6); }, // 터번
  fz(c, k) { form(c, P('M222 246 L250 112 Q320 94 390 112 L418 246 Q320 208 222 246Z'), ...k, 13); line(c, 'M320 104 Q400 110 416 178', 6); form(c, ell(417, 188, 9, 18), ...COL.K, 4, 5); sides(c); }, // 페즈
  kf(c, k) { form(c, P('M196 420 Q160 260 204 200 Q240 146 320 146 Q400 146 436 200 Q480 260 444 420 L406 400 Q440 300 418 236 Q320 200 222 236 Q200 300 234 400Z'), ...k, 13); line(c, 'M206 216 Q320 172 434 216', 18); line(c, 'M206 216 Q320 172 434 216', 9, '#d9942a'); }, // 머릿수건
  pn(c) { const st = P('M208 236 Q150 330 170 440 L250 440 L226 300 Q320 210 414 300 L390 440 L470 440 Q490 330 432 236 Q420 150 320 146 Q220 150 208 236Z'); form(c, st, ...GOLD, 13); c.save(); c.clip(st); for (let i = 0; i < 8; i++) { line(c, `M${140 + i * 6} ${280 + i * 24} L250 ${270 + i * 24}`, 9, '#2b5f94'); line(c, `M${500 - i * 6} ${280 + i * 24} L390 ${270 + i * 24}`, 9, '#2b5f94'); } line(c, 'M220 210 Q320 150 420 210 M240 178 Q320 130 400 178', 9, '#2b5f94'); c.restore(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(st); form(c, P('M320 214 Q298 170 320 134 Q342 170 320 214Z'), ...GOLD, 6, 6); }, // 파라오
  cw(c) { form(c, P(CAP), ...HAIR, 10); form(c, P('M216 220 L204 116 L258 158 L320 92 L382 158 L436 116 L424 220 Q320 188 216 220Z'), ...GOLD, 11); for (const [x, y] of [[204, 112], [320, 88], [436, 112]]) form(c, ell(x, y, 12), ...COL.R, 4, 5); for (const x of [258, 320, 382]) form(c, ell(x, 192, 10), ...(x === 320 ? COL.R : COL.B), 4, 4); }, // 서양 왕관
  lw(c) { HAIRDO.short[1](c); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -.1 - i * .23; form(c, ell(320 + s * Math.cos(a) * 124, 262 + Math.sin(a) * 104, 11, 23, s * (.5 - i * .24)), ...COL.G, 5, 5); } }, // 월계관
  dm(c) { HAIRDO.short[1](c); line(c, 'M206 236 Q320 176 434 236', 21); line(c, 'M206 236 Q320 176 434 236', 11, '#ffd23f'); form(c, ell(320, 206, 14), ...COL.R, 4, 5); }, // 머리띠관
  wg(c) { form(c, P('M200 300 Q180 150 320 146 Q460 150 440 300 Q430 226 320 206 Q210 226 200 300Z'), ...GRAY, 12); for (const s of [-1, 1]) for (const y of [268, 304, 340]) form(c, ell(320 + s * 124, y, 27, 19), ...GRAY, 7, 6); }, // 흰 가발
  bw(c) { for (const s of [-1, 1]) for (const [x, y] of [[126, 216], [142, 256], [146, 300], [140, 346], [126, 388]]) form(c, ell(320 + s * x, y, 33, 29), ...HAIR, 9, 6); form(c, P('M198 300 Q170 130 300 128 L320 146 L340 128 Q470 130 442 300 Q434 216 320 192 Q206 216 198 300Z'), ...HAIR, 13); }, // 큰 곱슬 가발
  bc(c, k) { sides(c); form(c, P('M142 246 Q170 110 320 92 Q470 110 498 246 Q410 196 320 200 Q230 196 142 246Z'), ...k, 15); line(c, 'M166 220 Q210 128 320 112 Q430 128 474 220', 7, '#ffd23f'); form(c, ell(320, 156, 20), ...COL.R, 5, 6); form(c, ell(320, 156, 9), ...CREAM, 2, 0); }, // 이각모
  tr(c, k) { HAIRDO.short[1](c); form(c, P('M150 226 Q236 190 256 132 Q320 104 384 132 Q404 190 490 226 Q400 236 320 262 Q240 236 150 226Z'), ...k, 13); line(c, 'M166 224 Q250 232 320 254 Q390 232 474 224', 6, '#ffd23f'); }, // 삼각모
  tp(c, k) { sides(c); form(c, P('M236 218 L228 66 Q320 48 412 66 L404 218Z'), ...k, 15); form(c, ell(320, 226, 138, 30), ...k, 10); line(c, 'M238 192 Q320 212 402 192', 15, '#8a5a44'); }, // 실크해트
  mc(c, k) { sides(c); form(c, P('M196 204 Q190 120 320 112 Q450 120 444 204 Q320 172 196 204Z'), ...k, 13); form(c, P('M214 240 L210 200 Q320 170 430 200 L426 240 Q320 208 214 240Z'), ...COL.R, 7); form(c, P('M214 240 Q320 206 426 240 Q420 268 320 262 Q220 268 214 240Z'), ...COL.K, 7); star(c, 320, 158, 22); }, // 군모
  fd(c, k) { sides(c); form(c, P('M236 218 Q236 104 290 108 Q320 126 350 108 Q404 104 404 218Z'), ...k, 13); form(c, ell(320, 226, 156, 32), ...k, 10); line(c, 'M238 196 Q320 218 402 196', 15, k[1]); }, // 중절모
  be(c, k) { HAIRDO.long[1](c); form(c, P('M196 238 Q170 120 330 118 Q480 124 446 232 Q320 196 196 238Z'), ...k, 13); star(c, 320, 180, 20); }, // 베레모
  mf(c, k) { sides(c); form(c, P('M176 236 Q160 130 320 124 Q490 130 464 236 Q320 188 176 236Z'), ...k, 14); form(c, P('M200 262 Q200 218 320 208 Q440 218 440 262 Q320 228 200 262Z'), ...k, 8); }, // 납작한 모자
  mi(c) { form(c, P('M214 244 Q210 130 320 40 Q430 130 426 244 Q320 206 214 244Z'), ...CREAM, 14); form(c, P('M306 66 L334 66 L338 222 L302 222Z'), ...GOLD, 5, 5); form(c, P('M212 252 Q214 212 320 200 Q426 212 428 252 Q320 218 212 252Z'), ...GOLD, 7); }, // 교황, 주교 모자
  kn(c) { helmet(c, STEEL, STEEL, COL.R, STEEL); }, // 서양 투구
  gh(c) { form(c, P('M206 262 Q190 330 214 396 L250 372 Q232 320 236 264Z'), ...GOLD, 9); form(c, P('M434 262 Q450 330 426 396 L390 372 Q408 320 404 264Z'), ...GOLD, 9); form(c, P('M200 170 Q230 40 330 48 Q440 60 456 196 Q400 120 320 116 Q240 120 200 170Z'), ...COL.R, 12); form(c, P('M200 262 Q196 128 320 116 Q444 128 440 262 Q320 212 200 262Z'), ...GOLD, 14); }, // 그리스 투구
  nh(c, k) { sides(c); form(c, P('M206 254 L226 154 Q320 130 414 154 L434 254 Q320 214 206 254Z'), ...k, 12); line(c, 'M228 184 Q320 160 412 184', 5, k[1]); }, // 배 모양 모자
  hd(c, k) { form(c, P('M186 420 Q140 180 320 130 Q500 180 454 420 L414 396 Q446 210 320 200 Q194 210 226 396Z'), ...k, 15); }, // 두건, 베일
  sp(c, k) { helmet(c, k, GOLD, 0, k); form(c, P('M308 118 L320 58 L332 118Z'), ...GOLD, 6, 6); form(c, ell(320, 182, 28, 24), ...GOLD, 7, 6); }, // 뾰족 투구
  hood(c, k) { form(c, P('M200 262 Q180 118 330 112 Q462 118 440 262 L470 330 L436 300 Q420 220 320 214 Q224 220 200 262Z'), ...k, 13); },
  ft(c, k) { for (let i = -4; i <= 4; i++) put(c, 320, 250, i * .27, () => { form(c, P('M-9 -80 Q-26 -150 0 -200 Q26 -150 9 -80Z'), ...(i % 2 ? CREAM : k), 8, 6); line(c, 'M0 -90 L0 -170', 4, '#8a7a66'); }); form(c, P(CAP), ...HAIR, 10); form(c, P('M202 256 Q320 200 438 256 L436 282 Q320 228 204 282Z'), ...COL.R, 7); for (const x of [250, 320, 390]) form(c, ell(x, 244 - (x === 320 ? 6 : 0), 9), ...GOLD, 3, 4); }, // 깃털 머리 장식
  vk(c) { for (const s of [-1, 1]) form(c, P(`M${320 + s * 104} 200 Q${320 + s * 186} 190 ${320 + s * 176} 84 Q${320 + s * 140} 140 ${320 + s * 92} 160Z`), ...CREAM, 9); form(c, P('M200 262 Q196 128 320 116 Q444 128 440 262 Q320 212 200 262Z'), ...STEEL, 14); form(c, P('M304 118 L336 118 L342 232 L298 232Z'), ...GOLD, 6, 6); form(c, P('M190 264 Q320 208 450 264 L446 240 Q320 186 194 240Z'), ...GOLD, 7, 6); sides(c); }, // 바이킹 투구
  ch(c) { form(c, ell(262, 130, 58, 50), ...CREAM, 12); form(c, ell(378, 130, 58, 50), ...CREAM, 12); form(c, ell(320, 104, 66, 56), ...CREAM, 12); form(c, P('M216 250 L226 160 Q320 184 414 160 L424 250 Q320 208 216 250Z'), ...CREAM, 10); sides(c); }, // 요리사 모자
  rh(c, k) { sides(c); form(c, P('M190 250 Q220 130 330 122 L500 214 Q380 206 190 250Z'), ...k, 13); put(c, 250, 180, -.7, () => form(c, P('M0 10 Q-22 -50 6 -110 Q26 -50 0 10Z'), ...COL.R, 7, 6)); }, // 깃 달린 세모 모자
  js(c) { for (const [s, k] of [[-1, 'R'], [1, 'Y']]) { form(c, P(`M320 120 Q${320 + s * 130} 90 ${320 + s * 176} 230 Q${320 + s * 110} 190 ${320 + s * 122} 262 Q${320 + s * 60} 220 320 216Z`), ...COL[k], 12); form(c, ell(320 + s * 178, 240, 17), ...GOLD, 5, 6); } }, // 어릿광대 모자
  pl(c) { form(c, P('M204 240 Q200 180 320 176 Q440 180 436 240 L442 330 Q430 404 320 410 Q210 404 198 330Z'), ...COL.N, 14); for (const x of [262, 378]) { form(c, ell(x, 292, 34), ...GOLD, 6, 6); c.fillStyle = '#cfe6ee'; c.fill(ell(x, 292, 22)); } form(c, P('M286 316 Q320 296 354 316 Q352 400 324 474 Q288 400 286 316Z'), ...COL.W, 11); line(c, 'M306 340 L312 340 M330 340 L336 340', 7); HAT.fd(c, COL.K); }, // 새 부리 가면
  nj(c) { form(c, P('M196 330 Q182 150 320 146 Q458 150 444 330 Q440 410 320 414 Q200 410 196 330Z'), ...COL.K, 14); c.save(); c.clip(P('M226 286 Q320 260 414 286 L414 334 Q320 346 226 334Z')); face(c, { fierce: 1, brow: 14 }); c.restore(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(P('M226 286 Q320 260 414 286 L414 334 Q320 346 226 334Z')); form(c, P('M206 246 Q320 206 434 246 L432 270 Q320 230 208 270Z'), ...STEEL, 6, 6); }, // 복면
  jr(c) { const k = COL.O; for (const s of [-1, 1]) form(c, ell(320 + s * 98, 150, 30), ...k, 8); form(c, P('M194 330 Q170 130 320 124 Q470 130 446 330 L418 300 Q420 232 320 222 Q220 232 222 300Z'), ...k, 14); for (const [x, y] of [[250, 176], [300, 150], [350, 156], [396, 182], [212, 250], [428, 250], [320, 188]]) form(c, ell(x, y, 11), ...COL.K, 0, 0); for (const x of [262, 306, 334, 378]) form(c, P(`M${x - 9} 226 L${x} 256 L${x + 9} 226Z`), ...CREAM, 2, 4); }, // 재규어 가죽
  sh(c) { const p = P('M176 300 Q176 128 320 124 Q464 128 464 300 Q464 420 320 424 Q176 420 176 300Z'); p.addPath(ell(320, 300, 108, 92)); c.fillStyle = CREAM[0]; c.fill(p, 'evenodd'); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(P('M176 300 Q176 128 320 124 Q464 128 464 300 Q464 420 320 424 Q176 420 176 300Z')); c.stroke(ell(320, 300, 108, 92)); line(c, 'M238 262 Q256 232 290 222', 9, '#fff'); form(c, box(160, 270, 26, 64, 8), ...COL.R, 5, 6); form(c, box(454, 270, 26, 64, 8), ...COL.R, 5, 6); }, // 우주 헬멧
  bl(c, k) { sides(c); form(c, P('M232 216 Q226 96 320 92 Q414 96 408 216Z'), ...k, 15); form(c, ell(320, 222, 128, 26), ...k, 9); line(c, 'M234 194 Q320 214 406 194', 13, '#8a5a44'); }, // 둥근 모자
  nr(c) { form(c, P(CAP), ...HAIR, 10); form(c, P('M224 214 Q220 136 320 130 Q420 136 416 214 Q320 178 224 214Z'), ...CREAM, 11); }, // 간호 모자
  fl(c) { form(c, P(CAP), ...HAIR, 10); for (const [x, y, k, r] of [[236, 200, 'I', 26], [278, 168, 'R', 32], [330, 156, 'Y', 32], [380, 174, 'I', 30], [414, 208, 'R', 25]]) { for (let i = 0; i < 6; i++) form(c, ell(x + Math.cos(i * 1.047) * r * .6, y + Math.sin(i * 1.047) * r * .6, r * .5), ...COL[k], 4, 4); form(c, ell(x, y, r * .3), ...GOLD, 2, 3); } }, // 꽃 머리
  bh(c) { for (let r = 0; r < 4; r++) for (let i = 0; i <= 9 - r; i++) { const a = Math.PI + (i + .5) * Math.PI / (10 - r), q = 118 - r * 28; form(c, ell(320 + Math.cos(a) * q, 258 + Math.sin(a) * (q * .78), 15), ...HAIR, 4, 4); } form(c, ell(320, 140, 38, 28), ...HAIR, 8); form(c, ell(320, 176, 8), ...GOLD, 2, 3); } // 부처 머리
};

/* ---------- 수염 ---------- */
const stache = c => form(c, P('M320 350 Q290 342 266 364 Q296 374 320 360 Q344 374 374 364 Q350 342 320 350Z'), ...HAIR, 5, 6);
const lips = c => { c.fillStyle = '#c0493a'; c.fill(ell(320, 376, 14, 5)); };
const full = long => c => { form(c, P(`M212 312 Q222 368 262 358 Q296 348 320 356 Q344 348 378 358 Q418 368 428 312 Q446 ${380 + long * .4} 390 ${412 + long * .6} Q320 ${430 + long} 250 ${412 + long * .6} Q194 ${380 + long * .4} 212 312Z`), ...HAIR, 11); form(c, P('M288 372 Q320 386 352 372 Q344 394 320 394 Q296 394 288 372Z'), '#8c3a2c', null, null, 0, 4); };
const BEARD = {
  1: c => { stache(c); line(c, 'M306 380 Q320 387 334 380', 6, '#a8483a'); },
  2: c => { stache(c); lips(c); form(c, P('M298 390 Q320 396 342 390 Q340 430 320 442 Q300 430 298 390Z'), ...HAIR, 5, 6); },
  3: c => { form(c, P('M250 372 Q274 384 296 378 Q320 390 344 378 Q366 384 390 372 Q384 414 320 432 Q256 414 250 372Z'), ...HAIR, 8); form(c, P('M320 348 Q288 338 264 366 Q294 374 320 360 Q346 374 376 366 Q352 338 320 348Z'), ...HAIR, 5, 6); lips(c); },
  4: c => { form(c, P('M248 370 Q274 384 296 378 Q320 390 344 378 Q366 384 392 370 Q396 450 320 496 Q244 450 248 370Z'), ...HAIR, 11); form(c, P('M320 348 Q288 338 260 368 Q294 376 320 360 Q346 376 380 368 Q352 338 320 348Z'), ...HAIR, 5, 6); lips(c); },
  5: c => { form(c, P('M320 350 Q288 344 262 360 Q242 366 230 344 Q230 382 268 380 Q300 378 320 362 Q340 378 372 380 Q410 382 410 344 Q398 366 378 360 Q352 344 320 350Z'), ...HAIR, 6, 6); line(c, 'M308 386 Q320 391 332 386', 6, '#a8483a'); },
  6: c => { form(c, box(302, 344, 36, 22, 5), ...HAIR, 4, 5); line(c, 'M298 384 Q320 376 342 384', 7, '#a8483a'); },
  7: c => { for (const s of [-1, 1]) form(c, P(`M${320 + s * 114} 292 Q${320 + s * 126} 372 ${320 + s * 74} 392 Q${320 + s * 66} 366 ${320 + s * 92} 346 Q${320 + s * 100} 320 ${320 + s * 100} 292Z`), ...HAIR, 7, 6); line(c, 'M300 372 Q320 382 340 372', 7, '#a8483a'); },
  8: full(8), 9: full(52)
};
const MOUTH = { fe: c => { line(c, 'M302 364 Q320 380 338 364', 8, '#c8404a'); for (const s of [-1, 1]) line(c, `M${320 + s * 86} 282 l${s * 13} -11`, 7); }, sm: c => form(c, P('M294 360 Q320 370 346 360 Q340 390 320 390 Q300 390 294 360Z'), '#8c2a22', null, null, 0, 5), fr: c => line(c, 'M300 376 Q320 368 340 376', 7, '#a8483a'), no: c => line(c, 'M300 366 Q320 380 340 366', 7, '#a8483a') };

/* ---------- 손에 든 물건. 손 자리가 (0, 0) ---------- */
const pole = (c, up, down = 60, w = 14) => form(c, box(-w / 2, -up, w, up + down, 6), ...WOOD, 4, 5);
const sheet = (c, col = CREAM) => form(c, P('M-54 -62 Q0 -72 54 -62 L56 34 Q0 24 -56 34Z'), ...col, 8, 6);
const cloth = (c, col, t) => { form(c, P('M8 -214 Q60 -238 96 -212 Q120 -198 140 -210 L140 -122 Q112 -108 88 -124 Q56 -144 8 -122Z'), ...col, 9, 6); if (t) text(c, t, 74, -170, 44, col === CREAM ? INK : '#fff6e0', 110); };
const THING = {
  sword: c => put(c, 0, -50, 0, () => { form(c, P('M-12 10 Q-18 -110 10 -210 Q24 -110 13 10Z'), '#eef4f7', '#9fb0bf', '#fff', 7, 6); form(c, box(-28, 6, 58, 14, 6), ...GOLD, 5, 6); form(c, box(-10, 18, 21, 62, 8), '#7a2c1c', '#4d170e', null, 5, 6); }),
  spear: c => { pole(c, 190, 80); form(c, P('M0 -262 Q30 -222 15 -184 L-15 -184 Q-30 -222 0 -262Z'), ...STEEL, 8, 6); line(c, 'M-10 -180 Q-26 -160 -18 -140 M10 -180 Q26 -160 18 -140', 7, '#d93a26'); },
  bow: c => { line(c, 'M-10 -140 L-10 110', 4, '#fff6e0'); tube(c, P('M-10 -140 Q-36 -110 -8 -64 Q18 0 -8 44 Q-36 80 -10 110'), 12, ...WOOD); },
  arrow: c => { pole(c, 170, 50, 9); form(c, P('M0 -206 L16 -166 L-16 -166Z'), ...STEEL, 5, 5); for (const s of [-1, 1]) form(c, P(`M0 20 L${s * 18} 34 L${s * 18} 62 L0 48Z`), ...COL.R, 4, 4); },
  axe: c => { pole(c, 150); form(c, P('M-8 -146 L46 -168 Q68 -118 46 -72 L-8 -96Z'), ...STEEL, 8, 6); },
  staff: c => { pole(c, 170, 70); form(c, ell(0, -190, 32), ...GOLD, 7, 6); c.fillStyle = '#cdb99c'; c.fill(ell(0, -190, 17)); for (const s of [-1, 1]) { c.lineWidth = 6; c.strokeStyle = '#d9942a'; c.stroke(ell(s * 30, -166, 11)); } },
  cane: c => { line(c, 'M0 70 L0 -100 Q0 -140 36 -132', 17); line(c, 'M0 70 L0 -100 Q0 -140 36 -132', 8, '#a4683a'); },
  scepter: c => { form(c, box(-7, -110, 14, 170, 6), ...GOLD, 4, 5); form(c, ell(0, -130, 26), ...COL.R, 7, 6); form(c, P('M-6 -160 h12 v-12 h12 v-12 h-12 v-12 h-12 v12 h-12 v12 h12Z'), ...GOLD, 3, 4); },
  trident: c => { pole(c, 150); line(c, 'M-26 -210 L-26 -170 Q-26 -150 0 -150 Q26 -150 26 -170 L26 -210 M0 -220 L0 -150', 15); line(c, 'M-26 -210 L-26 -170 Q-26 -150 0 -150 Q26 -150 26 -170 L26 -210 M0 -220 L0 -150', 7, '#cfdae3'); },
  gun: c => { form(c, box(-9, -200, 18, 200, 6), ...STEEL, 5, 6); form(c, P('M-14 -60 L14 -60 L30 70 L-18 70Z'), ...WOOD, 8, 6); },
  flag(c, a = 'R') { const [col, t] = a.split('-'); pole(c, 226, 66); cloth(c, COL[col], t); },
  taegeuk(c) { pole(c, 226, 66); form(c, box(8, -222, 146, 98, 3), '#fffdf6', '#e3dccb', null, 5, 6); put(c, 81, -173, .58, () => { c.fillStyle = '#c93a35'; c.fill(ell(0, 0, 24)); c.fillStyle = '#23508e'; c.beginPath(); c.arc(0, 0, 24, 0, Math.PI); c.fill(); c.fill(ell(12, 0, 12)); c.fillStyle = '#c93a35'; c.fill(ell(-12, 0, 12)); }); const bars = (x, y, r, on) => put(c, 81 + x, -173 + y, r, () => { c.fillStyle = INK; on.forEach((solid, i) => { const yy = (i - 1) * 7 - 2; if (solid) c.fillRect(-11, yy, 22, 4); else { c.fillRect(-11, yy, 9, 4); c.fillRect(2, yy, 9, 4); } }); }); bars(-49, -29, -.98, [1, 1, 1]); bars(49, 29, -.98, [0, 0, 0]); bars(49, -29, .98, [0, 1, 0]); bars(-49, 29, .98, [1, 0, 1]); },
  brush: c => put(c, 0, 0, .1, () => { form(c, box(-7, -90, 14, 130, 6), ...STRAW, 4, 5); form(c, P('M-12 -86 L12 -86 Q14 -118 0 -142 Q-14 -118 -12 -86Z'), ...COL.K, 4, 5); }),
  quill: c => put(c, 0, 0, .3, () => { form(c, P('M0 24 Q-34 -70 14 -170 Q44 -80 0 24Z'), ...CREAM, 9, 6); line(c, 'M0 40 Q0 -60 12 -140', 5, '#8a7a66'); }),
  hammer: c => { pole(c, 110); form(c, box(-44, -142, 88, 46, 9), ...STEEL, 8, 6); },
  torch: c => { pole(c, 90, 50, 18); form(c, P('M0 -88 Q-44 -96 -32 -142 Q-24 -130 -18 -136 Q-24 -176 8 -204 Q8 -172 26 -158 Q50 -128 32 -102 Q20 -88 0 -88Z'), '#f0702c', '#c23f18', '#ffb36b', 8, 6); c.fillStyle = '#ffd95a'; c.fill(ell(2, -112, 12, 20)); },
  fan: c => put(c, 0, 4, 0, () => { for (let i = 0; i < 9; i++) put(c, 0, 0, -.95 + i * .24, () => form(c, P('M-4 0 L-18 -124 Q0 -132 18 -124 L4 0Z'), i % 2 ? '#fff9ea' : '#efe0c2', null, null, 0, 5)); }),
  flower(c, a = 'I') { line(c, 'M0 40 Q-6 -20 0 -60', 9, '#2c5a35'); form(c, ell(-20, -8, 20, 10, .5), ...COL.G, 4, 5); for (let i = 0; i < 7; i++) put(c, 0, -76, i * .8976, () => form(c, ell(0, -27, 18, 23), ...COL[a], 6, 5)); form(c, ell(0, -76, 13), ...GOLD, 4, 5); },
  book(c, t = '') { form(c, box(-58, -76, 116, 118, 8), ...COL.B, 9, 6); form(c, box(-40, -62, 42, 88, 4), '#fff6e0', null, null, 0, 4); [...t].slice(0, 4).forEach((ch, i, l) => text(c, ch, -19, -18 + (i - (l.length - 1) / 2) * (l.length > 3 ? 21 : 26), l.length > 3 ? 21 : 26)); line(c, 'M46 -70 L46 36', 4, '#83aed6'); },
  tome(c, t = '') { form(c, box(-56, -78, 112, 120, 8), ...COL.N, 9, 6); form(c, box(-44, -66, 88, 96, 5), ...GOLD, 0, 4); form(c, box(-36, -58, 72, 80, 4), ...COL.N, 0, 0); text(c, t, 0, -18, 28, '#ffe9a8', 68); }, // 서양 책
  scroll(c, t = '') { sheet(c); for (const y of [-68, 30]) form(c, box(-68, y - 9, 136, 18, 8), ...WOOD, 5, 5); text(c, t, 0, -18, 36, INK, 100); },
  paper(c, t = '') { form(c, box(-54, -80, 108, 124, 4), ...CREAM, 7, 6); text(c, t, 0, -52, 28, INK, 96); for (const y of [-26, -10, 6, 22]) line(c, `M-38 ${y} L38 ${y}`, 4, '#a3937e'); },
  open(c, t = '') { form(c, P('M-66 -50 Q-30 -64 0 -46 Q30 -64 66 -50 L68 26 Q30 14 0 32 Q-30 14 -68 26Z'), ...CREAM, 8, 6); line(c, 'M0 -46 L0 30', 5); text(c, [...t].slice(0, 2).join(''), -33, -16, 26, INK, 52); text(c, [...t].slice(2, 4).join(''), 33, -16, 26, INK, 52); },
  map: c => { sheet(c, STRAW); line(c, 'M-34 -50 Q-10 -30 -24 -8 Q0 6 -12 24', 5, '#5d8fb0'); line(c, 'M20 -56 Q0 -26 30 -8 Q14 8 30 22', 6, '#6b7f55'); for (const [x, y] of [[-6, -34], [10, 4], [38, -34]]) { c.fillStyle = '#c0452f'; c.fill(ell(x, y, 5)); } },
  globe: c => { form(c, ell(0, -24, 50), '#6f9fbd', '#44718e', '#b6d8e8', 11); form(c, P('M-34 -44 Q-14 -66 2 -50 Q8 -30 -12 -24 Q-26 -24 -34 -44Z'), ...COL.G, 0, 0); form(c, P('M10 -20 Q34 -34 38 -12 Q26 14 12 6Z'), ...COL.G, 0, 0); form(c, box(-24, 28, 48, 14, 6), ...WOOD, 4, 5); },
  ship: c => { form(c, box(-5, -118, 10, 100, 4), ...WOOD, 3, 5); form(c, P('M8 -112 Q58 -90 50 -36 L8 -36Z'), ...CREAM, 8, 6); form(c, P('M-8 -100 Q-44 -78 -40 -36 L-8 -36Z'), ...CREAM, 8, 6); form(c, P('M-66 -26 Q0 -8 70 -28 Q62 30 34 32 L-36 32 Q-58 28 -66 -26Z'), ...WOOD, 10, 6); },
  cannon: c => { put(c, 0, -24, -.25, () => { form(c, box(-66, -25, 120, 50, 18), ...STEEL, 9, 6); form(c, box(42, -31, 22, 62, 7), ...STEEL, 6, 6); }); form(c, ell(-12, 18, 26), ...WOOD, 7, 6); form(c, ell(-12, 18, 7), ...COL.K, 0, 0); },
  cross: c => { form(c, P('M-10 40 L-10 -56 L-42 -56 L-42 -78 L-10 -78 L-10 -118 L12 -118 L12 -78 L44 -78 L44 -56 L12 -56 L12 40Z'), ...GOLD, 7, 6); },
  crown: c => form(c, P('M-56 20 L-64 -58 L-26 -24 L0 -76 L26 -24 L64 -58 L56 20Z'), ...GOLD, 10, 6),
  apple: c => { form(c, P('M0 -50 Q-54 -74 -52 -16 Q-40 36 0 26 Q40 36 52 -16 Q54 -74 0 -50Z'), ...COL.R, 11, 6); line(c, 'M0 -50 Q2 -70 14 -80', 7); form(c, ell(28, -70, 18, 9, -.4), ...COL.G, 4, 5); },
  scope: c => put(c, 0, -20, .7, () => { form(c, box(-15, -60, 30, 100, 6), ...GOLD, 7, 6); form(c, box(-22, -136, 44, 84, 7), ...WOOD, 9, 6); form(c, ell(0, -136, 22, 9), '#a9d5dc', null, null, 0, 5); }),
  lamp: c => { form(c, P('M-26 -40 Q-30 -96 0 -100 Q30 -96 26 -40Z'), '#ffe9a8', '#f0b93f', '#fff', 8, 6); form(c, box(-24, -42, 48, 22, 6), ...STEEL, 5, 5); },
  coin(c, t = '원') { form(c, ell(0, -26, 48), ...GOLD, 11); form(c, ell(0, -26, 34), ...GOLD, 0, 4); text(c, t, 0, -24, 34, '#8a5a1a', 56); },
  scales: c => { line(c, 'M0 34 L0 -96 M-52 -84 L52 -84', 15); line(c, 'M0 34 L0 -96 M-52 -84 L52 -84', 7, '#ffd23f'); for (const s of [-1, 1]) { line(c, `M${s * 52} -84 l-20 48 M${s * 52} -84 l20 48`, 4); form(c, P(`M${s * 52 - 28} -36 Q${s * 52} 0 ${s * 52 + 28} -36Z`), ...GOLD, 5, 5); } },
  gear: c => { const p = new Path2D(); for (let i = 0; i < 40; i++) { const a = (i + .5) * Math.PI / 20, q = i % 4 < 2 ? 54 : 42; p.lineTo(Math.cos(a) * q, -26 + Math.sin(a) * q); } p.closePath(); form(c, p, ...STEEL, 9, 6); form(c, ell(0, -26, 18), ...COL.K, 0, 5); },
  train: c => { form(c, box(-60, -36, 84, 44, 14), ...COL.K, 8, 6); form(c, box(14, -78, 48, 86, 6), ...COL.R, 8, 6); form(c, box(24, -66, 28, 26, 4), '#cfe6ee', null, null, 0, 4); form(c, box(-48, -76, 18, 42, 4), ...COL.K, 5, 5); for (const x of [-42, -8, 38]) form(c, ell(x, 16, 18), ...GOLD, 5, 6); for (const [x, y, r] of [[-30, -92, 13], [-12, -110, 17]]) form(c, ell(x, y, r), ...CREAM, 4, 4); },
  engine: c => { form(c, box(-60, -70, 44, 100, 10), ...COL.O, 8, 6); form(c, ell(26, -6, 40), ...STEEL, 8, 6); form(c, ell(26, -6, 9), ...COL.K, 0, 0); line(c, 'M-38 -84 L30 -72 L26 -6', 13); line(c, 'M-38 -84 L30 -72 L26 -6', 6, '#d9942a'); },
laptop(c) { form(c, P('M-62 20 L-48 -62 H48 L62 20Z'), ...COL.S, 8, 6); form(c, box(-42, -54, 84, 62, 4), '#24404f', '#16303c', null, 0, 4); for (const [y, w] of [[-42, 40], [-28, 56], [-14, 30]]) line(c, `M-32 ${y} h${w}`, 5, '#8fe0b0'); form(c, P('M-70 20 H70 L78 40 H-78Z'), ...COL.S, 6, 6); },
  phone: c => { form(c, box(-12, -66, 24, 98, 7), ...COL.K, 6, 6); form(c, P('M-34 -100 L34 -100 L14 -64 L-14 -64Z'), ...GOLD, 6, 6); form(c, box(-34, 26, 68, 14, 6), ...WOOD, 4, 5); },
  telegraph: c => { form(c, box(-62, 4, 124, 26, 6), ...WOOD, 6, 6); line(c, 'M-40 -10 L44 -26', 14); line(c, 'M-40 -10 L44 -26', 6, '#ffd23f'); form(c, ell(46, -36, 17, 13), ...COL.K, 5, 6); text(c, '· – ·', 0, -72, 46, '#5a4034'); },
  palette: c => { form(c, P('M-60 -20 Q-50 -80 10 -76 Q70 -66 60 -16 Q50 10 24 -2 Q4 -6 8 16 Q4 36 -24 28 Q-58 14 -60 -20Z'), ...STRAW, 9, 6); for (const [x, y, k] of [[-34, -30, 'R'], [-14, -54, 'Y'], [18, -54, 'B'], [40, -32, 'G'], [-32, 0, 'P']]) form(c, ell(x, y, 10), ...COL[k], 3, 0); },
  guitar: c => put(c, 0, 0, .35, () => { form(c, box(-8, -170, 16, 120, 4), ...WOOD, 4, 5); form(c, box(-14, -192, 28, 30, 5), ...COL.K, 4, 5); form(c, P('M0 -66 Q-34 -66 -28 -30 Q-52 -10 -42 24 Q-24 50 0 48 Q24 50 42 24 Q52 -10 28 -30 Q34 -66 0 -66Z'), ...STRAW, 10, 6); form(c, ell(0, -6, 13), ...COL.K, 0, 0); }),
  zither: c => put(c, 0, -20, -.35, () => { form(c, box(-110, -26, 200, 52, 12), ...WOOD, 9, 6); for (const y of [-14, -5, 4, 13]) line(c, `M-100 ${y} L80 ${y}`, 3, '#fff6e0'); for (let i = 0; i < 6; i++) line(c, `M${-60 + i * 22} -18 L${-50 + i * 22} 18`, 5, '#fbf3e2'); }),
  dove: c => { form(c, P('M-58 -20 Q-30 -30 -14 -14 Q-10 -80 34 -96 Q30 -58 40 -44 Q62 -50 70 -34 L54 -28 Q46 18 0 16 Q-28 14 -58 -20Z'), ...CREAM, 10, 6); c.fillStyle = INK; c.fill(ell(50, -36, 4)); line(c, 'M68 -30 Q84 -22 96 -30', 5, '#4c8a52'); },
  chain: c => { for (const [x, y, r] of [[-40, -30, .5], [40, -30, -.5]]) { c.lineWidth = 19; c.strokeStyle = INK; c.stroke(ell(x, y, 30, 17, r)); c.lineWidth = 8; c.strokeStyle = '#cfdae3'; c.stroke(ell(x, y, 30, 17, r)); } star(c, 0, -34, 22); }, // 끊어진 사슬
  pagoda: c => { for (let i = 0; i < 4; i++) { const w = 60 - i * 11, y = 26 - i * 34; form(c, box(-w * .55, y - 28, w * 1.1, 28, 2), ...COL.S, 5, 5); form(c, P(`M${-w} ${y - 24} Q0 ${y - 40} ${w} ${y - 24} L${w * .7} ${y - 38} L${-w * .7} ${y - 38}Z`), ...COL.S, 5, 5); } form(c, ell(0, -124, 8, 14), ...GOLD, 3, 4); },
  temple: c => { form(c, box(-64, 16, 128, 18, 3), ...CREAM, 5, 5); for (const x of [-48, -20, 8, 36]) form(c, box(x, -46, 14, 62, 3), ...CREAM, 4, 5); form(c, P('M-70 -46 L0 -96 L70 -46Z'), ...CREAM, 8, 6); },
  mosque: c => { form(c, P('M-34 -16 Q-52 -62 0 -96 Q52 -62 34 -16Z'), ...COL.T, 9, 6); form(c, box(-44, -18, 88, 52, 3), ...CREAM, 6, 6); form(c, P('M-14 34 L-14 6 Q0 -14 14 6 L14 34Z'), ...COL.K, 0, 5); for (const x of [-62, 62]) { form(c, box(x - 8, -66, 16, 100, 4), ...CREAM, 4, 5); form(c, P(`M${x - 11} -64 L${x} -94 L${x + 11} -64Z`), ...COL.T, 4, 5); } },
  castle: c => { form(c, box(-56, -46, 112, 80, 3), ...COL.S, 9, 6); for (const x of [-56, -24, 8, 40]) form(c, box(x, -64, 20, 22, 2), ...COL.S, 4, 5); form(c, P('M-18 34 L-18 0 Q0 -22 18 0 L18 34Z'), ...WOOD, 5, 5); },
  wheel: c => { c.lineWidth = 25; c.strokeStyle = INK; c.stroke(ell(0, -30, 44)); c.lineWidth = 12; c.strokeStyle = '#ffd23f'; c.stroke(ell(0, -30, 44)); for (let i = 0; i < 4; i++) put(c, 0, -30, i * Math.PI / 4, () => line(c, 'M-38 0 L38 0', 6, '#d9942a')); form(c, ell(0, -30, 12), ...GOLD, 3, 5); },
  lotus: c => { for (const [r, l] of [[-.9, 62], [.9, 62], [-.45, 78], [.45, 78], [0, 86]]) put(c, 0, 16, r, () => form(c, P(`M0 0 Q-26 ${-l * .55} 0 ${-l} Q26 ${-l * .55} 0 0Z`), ...COL.I, 7, 6)); },
  bowl: c => { form(c, P('M-56 -28 L56 -28 Q50 34 0 34 Q-50 34 -56 -28Z'), ...COL.K, 11, 6); form(c, ell(0, -28, 56, 13), '#fff9ea', '#e3d5b8', null, 4, 5); },
  skull: c => { form(c, P('M-46 0 Q-52 -74 0 -76 Q52 -74 46 0 Q24 30 0 30 Q-24 30 -46 0Z'), ...STRAW, 10, 6); c.fillStyle = '#7fa9bd'; c.fill(ell(0, -10, 34, 12)); }, // 바가지
  cotton: c => { line(c, 'M0 44 Q-6 0 0 -30 M0 10 Q26 -10 40 -30', 7, '#6f4a2a'); for (const [x, y] of [[0, -54], [46, -44]]) for (const [a, b] of [[-14, 6], [14, 6], [0, -12]]) form(c, ell(x + a, y + b, 19), ...CREAM, 6, 5); },
  tea: c => { form(c, P('M-40 -30 L40 -30 Q36 26 0 26 Q-36 26 -40 -30Z'), ...COL.T, 9, 6); line(c, 'M-14 -46 Q-24 -62 -14 -78 M12 -46 Q2 -62 12 -78', 6, '#f4ede2'); },
  lunch: c => { form(c, box(-46, -40, 92, 64, 14), ...STEEL, 9, 6); line(c, 'M-44 -18 L44 -18', 5); form(c, box(56, -62, 34, 88, 12), ...STEEL, 7, 6); }, // 도시락과 물통
  bomb: c => { form(c, ell(0, -20, 38), ...COL.K, 11, 6); form(c, box(-11, -66, 22, 14, 3), ...STEEL, 4, 5); line(c, 'M0 -66 Q10 -88 30 -86', 6, '#a4683a'); star(c, 38, -88, 13); },
  mic: c => { line(c, 'M0 50 L0 -50', 13); line(c, 'M0 50 L0 -50', 5, '#cfdae3'); form(c, ell(0, -76, 24, 32), ...STEEL, 8, 6); line(c, 'M-20 -82 L20 -82 M-22 -68 L22 -68', 4); },
  star: c => star(c, 0, -30, 52),
  heart: c => form(c, P('M0 26 Q-66 -20 -50 -58 Q-26 -86 0 -50 Q26 -86 50 -58 Q66 -20 0 26Z'), ...COL.R, 11, 6),
  sun: c => { for (let i = 0; i < 10; i++) put(c, 0, -30, i * .6283, () => form(c, P('M-9 -40 L0 -66 L9 -40Z'), ...GOLD, 3, 4)); form(c, ell(0, -30, 38), ...COL.O, 9, 6); },
  orbit: c => { form(c, ell(0, -30, 20), ...GOLD, 6, 6); c.lineWidth = 5; c.strokeStyle = '#5a4034'; for (const r of [-.5, .5]) c.stroke(ell(0, -30, 62, 25, r)); form(c, ell(-52, -52, 11), ...COL.B, 4, 5); form(c, ell(54, -6, 9), ...COL.R, 4, 5); },
  press: c => { form(c, box(-54, -92, 14, 124, 4), ...WOOD, 4, 5); form(c, box(40, -92, 14, 124, 4), ...WOOD, 4, 5); form(c, box(-62, -104, 124, 20, 5), ...WOOD, 5, 6); form(c, box(-8, -84, 16, 44, 3), ...STEEL, 4, 5); form(c, box(-38, -42, 76, 16, 4), ...WOOD, 4, 5); form(c, box(-46, -8, 92, 18, 3), ...CREAM, 4, 5); },
  wall: c => { form(c, P('M-68 34 L-68 -22 L-24 -48 L20 -30 L68 -62 L68 34Z'), ...COL.S, 10, 6); form(c, box(-22, -86, 40, 50, 3), ...COL.S, 6, 6); line(c, 'M-60 8 L60 -8 M-56 -8 L-26 -24', 4, '#546370'); },
  bridge: c => { line(c, 'M-66 10 Q0 -76 66 10', 24); line(c, 'M-66 10 Q0 -76 66 10', 12, '#b9c7d2'); line(c, 'M-60 28 Q-30 18 0 28 Q30 38 60 28', 7, '#7fa9bd'); },
  medicine: c => { form(c, P('M-34 -34 Q-52 34 0 34 Q52 34 34 -34Z'), ...COL.O, 10, 6); form(c, box(-24, -58, 48, 26, 7), ...COL.N, 5, 6); text(c, '약', 0, 4, 34, '#fff6e0'); },
  horse: c => { form(c, P('M-50 34 Q-46 -40 -6 -70 L-10 -98 L10 -82 Q52 -62 62 -22 Q58 0 36 -4 L10 -14 Q18 14 28 34Z'), ...COL.N, 11, 6); c.fillStyle = INK; c.fill(ell(22, -48, 5)); line(c, 'M-8 -76 Q-42 -46 -50 12', 13, '#3a2418'); },
  hawk: c => { form(c, P('M-10 34 Q-40 0 -20 -46 Q-12 -84 20 -80 Q40 -76 38 -58 L52 -48 L34 -44 Q40 6 -10 34Z'), ...COL.N, 10, 6); c.fillStyle = INK; c.fill(ell(22, -62, 5)); form(c, P('M34 -60 L54 -48 L34 -46Z'), ...GOLD, 3, 4); },
  bird: c => { form(c, P('M-60 -30 Q-20 -30 0 -10 Q10 -50 44 -44 L62 -34 L46 -28 Q40 20 -6 18 Q-40 10 -60 -30Z'), ...STRAW, 9, 6); c.fillStyle = INK; c.fill(ell(42, -34, 4)); },
  stone(c, t = '') { form(c, P('M-46 40 L-50 -60 Q-44 -96 0 -98 Q44 -96 50 -60 L46 40Z'), ...COL.S, 11, 6); [...t].slice(0, 3).forEach((ch, i, l) => text(c, ch, 0, -28 + (i - (l.length - 1) / 2) * 36, 34, '#2c2a2a')); },
  bus: c => { form(c, box(-66, -60, 132, 74, 12), ...COL.Y, 9, 6); for (const x of [-54, -20, 14]) form(c, box(x, -48, 28, 26, 4), '#cfe6ee', null, null, 0, 4); for (const x of [-36, 34]) form(c, ell(x, 16, 16), ...COL.K, 4, 6); },
  iron: c => { form(c, box(-28, -100, 20, 130, 5), ...STEEL, 5, 6); form(c, P('M-44 -100 Q-18 -128 24 -110 L58 -84 L20 -84 L-8 -84Z'), ...STEEL, 6, 6); },
  sewing: c => { form(c, box(-62, 14, 124, 20, 5), ...WOOD, 5, 6); form(c, P('M-50 14 L-50 -62 L48 -62 L48 -12 L30 -12 L30 -34 L-20 -34 L-20 14Z'), ...COL.K, 7, 6); form(c, ell(58, -48, 16), ...GOLD, 4, 5); line(c, 'M39 -12 L39 12', 4); },
  medal: c => { form(c, P('M-24 -100 L-6 -100 L8 -50 L-10 -50Z'), ...COL.R, 4, 5); form(c, P('M24 -100 L6 -100 L-8 -50 L10 -50Z'), ...COL.B, 4, 5); form(c, ell(0, -20, 34), ...GOLD, 9, 6); star(c, 0, -20, 18); },
  shield: c => { form(c, P('M-52 -84 Q0 -104 52 -84 Q58 10 0 42 Q-58 10 -52 -84Z'), ...COL.R, 11, 6); form(c, ell(0, -32, 20), ...GOLD, 6, 6); },
  halberd: c => { pole(c, 200, 80); form(c, P('M-8 -196 L-8 -262 Q70 -270 44 -170 Q30 -200 8 -190Z'), ...STEEL, 8, 6); form(c, box(-15, -196, 30, 14, 5), ...GOLD, 4, 5); },
  baton: c => { line(c, 'M0 20 L14 -140', 13); line(c, 'M0 20 L14 -140', 6, '#fbf3e2'); form(c, ell(-2, 26, 11, 15), ...WOOD, 4, 5); },
  lasso: c => { c.lineWidth = 15; c.strokeStyle = INK; c.stroke(ell(4, -130, 44, 26)); c.lineWidth = 7; c.strokeStyle = '#c99a5c'; c.stroke(ell(4, -130, 44, 26)); line(c, 'M0 20 Q-20 -40 -10 -108', 14); line(c, 'M0 20 Q-20 -40 -10 -108', 7, '#c99a5c'); },
  drum: c => { form(c, box(-48, -66, 96, 90, 22), ...COL.R, 10, 6); form(c, ell(0, -62, 48, 17), ...CREAM, 5, 6); for (const x of [-30, 0, 30]) line(c, `M${x - 12} -38 L${x} 16 L${x + 12} -38`, 4, '#ffd23f'); },
  note: c => { line(c, 'M-26 6 L-26 -84 L36 -100 L36 -10', 17); line(c, 'M-26 6 L-26 -84 L36 -100 L36 -10', 8, '#5a4034'); form(c, ell(-40, 8, 21, 16, -.3), ...COL.K, 5, 6); form(c, ell(22, -8, 21, 16, -.3), ...COL.K, 5, 6); },
  harp: c => { form(c, P('M-40 30 Q-60 -90 -20 -108 Q30 -120 46 -76 L30 -70 Q14 -98 -12 -88 Q-34 -70 -22 30Z'), ...GOLD, 8, 6); line(c, 'M-24 26 L40 -74', 13); line(c, 'M-24 26 L40 -74', 6, '#ffd23f'); for (const t of [.25, .5, .75]) line(c, `M${-24 + 64 * t} ${26 - 100 * t} L${-26 + 40 * t} ${-60 - 22 * t}`, 3, '#8a7a66'); },
  piano: c => { form(c, box(-62, -76, 124, 60, 8), ...COL.K, 9, 6); form(c, box(-62, -20, 124, 30, 3), ...CREAM, 5, 6); for (let i = 0; i < 6; i++) { c.fillStyle = INK; c.fillRect(-50 + i * 19, -20, 9, 17); } form(c, box(-54, 10, 12, 26, 3), ...COL.K, 3, 5); form(c, box(42, 10, 12, 26, 3), ...COL.K, 3, 5); },
  film: c => { form(c, box(-54, -46, 84, 70, 8), ...COL.K, 9, 6); for (const x of [-34, 10]) form(c, ell(x, -66, 25), ...STEEL, 6, 6); form(c, P('M30 -24 L58 -42 L58 18 L30 0Z'), ...STEEL, 5, 6); },
  camera: c => { form(c, box(-56, -66, 112, 80, 10), ...WOOD, 9, 6); form(c, ell(0, -26, 30), ...COL.K, 7, 6); c.fillStyle = '#a9d5dc'; c.fill(ell(0, -26, 16)); form(c, box(26, -92, 28, 26, 4), ...GOLD, 5, 5); for (const x of [-34, 34]) line(c, `M${x} 14 L${x * 1.4} 42`, 7, '#6f4220'); },
  jar(c) { form(c, P('M-26 -78 L26 -78 Q28 -62 40 -48 Q66 -4 34 34 L-34 34 Q-66 -4 -40 -48 Q-28 -62 -26 -78Z'), ...COL.N, 12, 6); form(c, box(-32, -88, 64, 16, 7), ...COL.N, 4, 6); line(c, 'M-44 -20 Q0 -4 44 -20', 5, '#d9a274'); },
  vase(c) { form(c, P('M-16 -92 L16 -92 Q14 -72 32 -58 Q62 -26 24 34 L-24 34 Q-62 -26 -32 -58 Q-14 -72 -16 -92Z'), '#9fc0ae', '#668c7a', '#d5e8dc', 12, 6); form(c, ell(0, -26, 19), ...CREAM, 0, 4); line(c, 'M-10 -22 Q0 -42 12 -28', 4, '#546370'); },
  scissors: c => { for (const s of [-1, 1]) { put(c, 0, -44, s * .35, () => form(c, P('M-7 30 L-4 -66 L5 -66 L7 30Z'), ...STEEL, 5, 5)); c.lineWidth = 15; c.strokeStyle = INK; c.stroke(ell(s * -22, 6, 17, 22, s * -.3)); c.lineWidth = 7; c.strokeStyle = '#cfdae3'; c.stroke(ell(s * -22, 6, 17, 22, s * -.3)); } },
  ricecake: c => { form(c, ell(0, 20, 62, 15), ...WOOD, 6, 6); for (const [x, y, k] of [[-30, 0, 'W'], [4, 2, 'I'], [36, 0, 'G'], [-12, -26, 'G'], [20, -26, 'W']]) form(c, ell(x, y, 21, 17), ...COL[k], 7, 5); },
  ginseng: c => { line(c, 'M0 -50 L0 -84', 6, '#4c8a52'); for (const [x, y] of [[-20, -92], [20, -92], [0, -108]]) form(c, ell(x, y, 17, 11), ...COL.G, 4, 5); form(c, P('M-14 -52 Q0 -62 14 -52 Q24 -20 12 0 L30 38 L8 14 L2 46 L-8 14 L-30 36 L-14 -4 Q-24 -24 -14 -52Z'), ...STRAW, 8, 6); },
  shoe: c => form(c, P('M-54 -46 Q-30 -54 -14 -30 Q10 -8 46 -10 Q70 -2 60 20 L-52 20 Q-62 -10 -54 -46Z'), ...COL.K, 10, 6),
  saw: c => put(c, 0, -20, -.5, () => { form(c, P('M-70 -22 L50 -30 L50 14 L40 4 L30 14 L20 4 L10 14 L0 4 L-10 14 L-20 4 L-30 14 L-40 4 L-50 14 L-60 4 L-70 10Z'), ...STEEL, 6, 5); form(c, box(46, -36, 34, 56, 10), ...WOOD, 6, 6); }),
  butterfly: c => { for (const s of [-1, 1]) { form(c, ell(s * 32, -48, 31, 26, s * .6), ...COL.O, 8, 6); form(c, ell(s * 24, -4, 22, 19, s * -.4), ...COL.Y, 6, 6); form(c, ell(s * 36, -50, 9), ...CREAM, 0, 3); } line(c, 'M0 -56 L0 16 M0 -56 L-14 -80 M0 -56 L14 -80', 8); },
  cabbage: c => { form(c, ell(0, -20, 52, 46), ...COL.G, 12, 6); form(c, P('M0 26 Q-34 -10 -12 -58 Q4 -70 16 -56 Q34 -10 0 26Z'), '#e4edc4', '#aac487', '#fff', 8, 5); line(c, 'M0 22 L2 -50', 5, '#aac487'); },
  pea: c => put(c, 0, -26, -.4, () => { form(c, P('M-72 0 Q0 -46 72 0 Q0 46 -72 0Z'), ...COL.G, 9, 6); for (const x of [-36, -12, 12, 36]) form(c, ell(x, 0, 12), '#c5dd86', '#8fb04e', '#fff', 5, 4); }),
  pyramid: c => { form(c, P('M-70 34 L0 -92 L70 34Z'), ...STRAW, 14, 6); line(c, 'M-50 -2 L50 -2 M-30 -38 L30 -38 M-16 34 L-10 -2 M22 34 L18 -2 M0 -2 L0 -38', 4, '#ae8340'); },
  triangle: c => { form(c, P('M-56 30 L-56 -80 L60 30Z'), ...GOLD, 10, 6); form(c, P('M-34 10 L-34 -28 L6 10Z'), ...CREAM, 3, 5); },
  elephant: c => { form(c, P('M-60 34 Q-66 -56 -6 -62 Q20 -90 52 -62 Q76 -40 66 4 Q64 34 80 34 L58 40 Q44 30 44 -4 L24 -6 L24 34 L2 34 L0 8 L-28 8 L-30 34Z'), ...COL.S, 12, 6); form(c, ell(12, -38, 20, 26), ...COL.S, 7, 5); c.fillStyle = INK; c.fill(ell(46, -48, 5)); form(c, P('M44 -12 Q60 -6 66 -22 L48 -26Z'), ...CREAM, 2, 4); },
  camel: c => { form(c, P('M-58 34 L-52 -20 Q-46 -84 -22 -40 Q-4 -92 16 -36 Q30 -20 34 -50 Q34 -86 60 -84 L76 -70 L56 -64 Q56 -6 28 4 L26 34 L12 34 L8 8 L-34 8 L-42 34Z'), ...STRAW, 10, 6); c.fillStyle = INK; c.fill(ell(56, -76, 4)); },
  sheep: c => { for (const [x, y] of [[-34, -20], [-16, -44], [12, -46], [32, -22], [0, -8], [-22, 0], [20, 0]]) form(c, ell(x, y, 24), ...CREAM, 7, 5); form(c, ell(46, -44, 19, 23), ...COL.K, 6, 5); c.fillStyle = '#fff'; c.fill(ell(52, -48, 4)); for (const x of [-22, 18]) form(c, box(x, 16, 10, 24, 3), ...COL.K, 0, 5); },
  flask: c => { form(c, P('M-14 -94 L14 -94 L14 -52 L50 18 Q52 34 36 34 L-36 34 Q-52 34 -50 18 L-14 -52Z'), '#dcebec', '#a9c8cc', '#fff', 8, 6); form(c, P('M-30 -18 L30 -18 L48 18 Q48 30 34 30 L-34 30 Q-48 30 -48 18Z'), ...COL.G, 8, 0); for (const [x, y] of [[-8, 0], [14, 12], [2, -34]]) form(c, ell(x, y, 6), '#fff', null, null, 0, 0); },
  bulb: c => { for (let i = 0; i < 7; i++) put(c, 0, -46, -1.9 + i * .63, () => line(c, 'M0 -56 L0 -74', 7, '#ffd23f')); form(c, P('M-16 -4 Q-20 -20 -34 -34 Q-46 -90 0 -94 Q46 -90 34 -34 Q20 -20 16 -4Z'), '#ffeaa0', '#f0b93f', '#fff', 10, 6); form(c, box(-17, -4, 34, 28, 5), ...STEEL, 5, 6); },
  bolt: c => form(c, P('M14 -112 L-40 -26 L-6 -26 L-20 40 L44 -50 L8 -50 L30 -112Z'), ...GOLD, 9, 6),
  plane: c => { form(c, box(-66, -78, 132, 16, 6), ...CREAM, 5, 6); form(c, box(-66, -28, 132, 16, 6), ...CREAM, 5, 6); for (const x of [-46, 46]) line(c, `M${x} -62 L${x} -28`, 6); form(c, P('M-22 -52 L22 -52 L14 22 L-14 22Z'), ...COL.R, 8, 6); form(c, box(-30, 14, 60, 13, 5), ...CREAM, 4, 5); line(c, 'M-30 -96 L30 -90', 9, '#6f4220'); },
  rocket: c => { form(c, P('M-20 14 L-46 34 L-28 -20Z'), ...COL.R, 5, 6); form(c, P('M20 14 L46 34 L28 -20Z'), ...COL.R, 5, 6); form(c, P('M0 -116 Q40 -70 26 16 L-26 16 Q-40 -70 0 -116Z'), ...CREAM, 10, 6); form(c, ell(0, -50, 14), ...COL.B, 5, 6); form(c, P('M-14 16 L0 48 L14 16Z'), ...COL.O, 4, 5); },
  moon: c => { form(c, ell(0, -28, 52), '#e9dfb8', '#b9ab7a', '#fff', 13, 6); for (const [x, y, r] of [[-18, -46, 11], [18, -20, 14], [-14, -4, 8]]) form(c, ell(x, y, r), '#cbbd8c', null, null, 0, 0); },
  sunflower: c => { line(c, 'M0 44 L0 -10', 9, '#2c5a35'); for (let i = 0; i < 12; i++) put(c, 0, -42, i * .5236, () => form(c, ell(0, -38, 10, 21), ...GOLD, 4, 5)); form(c, ell(0, -42, 25), ...COL.N, 7, 6); },
  bell: c => { form(c, P('M-52 20 Q-30 0 -30 -44 Q-28 -88 0 -90 Q28 -88 30 -44 Q30 0 52 20Z'), ...GOLD, 11, 6); form(c, ell(0, 28, 13), ...COL.K, 4, 5); form(c, box(-9, -108, 18, 20, 6), ...GOLD, 4, 5); },
  windmill: c => { form(c, P('M-30 34 L-18 -46 L18 -46 L30 34Z'), ...CREAM, 8, 6); form(c, P('M-24 -44 L0 -78 L24 -44Z'), ...COL.R, 6, 6); for (let i = 0; i < 4; i++) put(c, 0, -46, i * 1.571 + .5, () => form(c, box(-3, -66, 18, 58, 2), ...STRAW, 4, 5)); form(c, ell(0, -46, 8), ...COL.K, 0, 4); },
  bread: c => { form(c, P('M-60 20 Q-72 -46 0 -48 Q72 -46 60 20Z'), ...COL.O, 12, 6); for (const x of [-28, 0, 28]) line(c, `M${x - 6} -34 L${x + 6} -8`, 7, '#f8e19a'); },
  pot: c => { form(c, P('M-52 -30 L52 -30 Q52 34 0 34 Q-52 34 -52 -30Z'), ...STEEL, 11, 6); form(c, box(-60, -42, 120, 16, 7), ...STEEL, 5, 6); line(c, 'M-20 -58 Q-30 -74 -20 -90 M14 -58 Q4 -74 14 -90', 7, '#f4ede2'); },
  compass: c => { form(c, ell(0, -28, 50), ...GOLD, 10, 6); form(c, ell(0, -28, 36), ...CREAM, 0, 5); put(c, 0, -28, .6, () => { form(c, P('M-9 0 L0 -32 L9 0Z'), ...COL.R, 0, 3); form(c, P('M-9 0 L0 32 L9 0Z'), ...COL.B, 0, 3); }); },
  lighthouse: c => { form(c, P('M-28 36 L-18 -60 L18 -60 L28 36Z'), ...CREAM, 8, 6); form(c, P('M-24 4 L-21 -26 L21 -26 L24 4Z'), ...COL.R, 6, 5); form(c, box(-22, -88, 44, 28, 4), '#ffe9a8', '#f0b93f', '#fff', 5, 6); form(c, P('M-28 -88 L0 -116 L28 -88Z'), ...COL.R, 5, 6); },
  shuriken: c => { for (let i = 0; i < 4; i++) put(c, 0, -30, i * 1.571 + .3, () => form(c, P('M-15 -8 L0 -60 L15 -8Z'), ...STEEL, 6, 6)); form(c, ell(0, -30, 13), ...COL.K, 0, 5); },
  silk: c => { form(c, P('M-56 -66 Q-20 -86 14 -66 Q44 -48 58 -66 L58 22 Q30 40 0 22 Q-34 4 -56 24Z'), ...COL.I, 11, 6); line(c, 'M-20 -70 Q-26 -20 -18 8 M24 -58 Q18 -14 26 28', 5, '#b8727d'); },
  knot: c => { line(c, 'M-54 -72 L54 -72', 16); line(c, 'M-54 -72 L54 -72', 8, '#c99a5c'); for (const [x, k] of [[-40, 'R'], [-14, 'Y'], [12, 'B'], [38, 'G']]) { line(c, `M${x} -66 L${x} 30`, 10); line(c, `M${x} -66 L${x} 30`, 5, COL[k][0]); for (const y of [-36, -4]) form(c, ell(x, y + x * .2, 7), ...COL[k], 2, 4); } },
  chimney: c => { form(c, box(-28, -40, 56, 74, 3), ...COL.R, 8, 6); form(c, box(-36, -56, 72, 20, 4), ...COL.R, 6, 6); line(c, 'M-26 -16 L26 -16 M-26 8 L26 8', 4, '#8c2418'); for (const [x, y, r] of [[4, -74, 14], [22, -96, 18]]) form(c, ell(x, y, r), ...COL.S, 5, 5); },
  magnifier: c => { line(c, 'M14 0 L42 38', 21); line(c, 'M14 0 L42 38', 11, '#a4683a'); form(c, ell(-6, -36, 42), ...GOLD, 8, 6); form(c, ell(-6, -36, 29), '#d9edf0', '#a9d5dc', '#fff', 6, 5); },
  lantern: c => { line(c, 'M0 30 L0 -128 L26 -128', 13); line(c, 'M0 30 L0 -128 L26 -128', 6, '#a4683a'); const g = c.createRadialGradient(26, -76, 6, 26, -76, 80); g.addColorStop(0, 'rgba(255,226,150,.8)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(-54, -156, 160, 160); form(c, box(2, -106, 48, 30, 10), ...COL.R, 7, 6); form(c, box(2, -78, 48, 30, 10), ...COL.B, 7, 6); line(c, 'M26 -48 L26 -26', 5, '#d9942a'); },
  oar: c => { pole(c, 160, 30); form(c, P('M-12 26 L12 26 L24 60 L20 120 L-20 120 L-24 60Z'), ...WOOD, 7, 6); },
  gift: c => { form(c, box(-44, -46, 88, 72, 5), ...COL.R, 9, 6); line(c, 'M0 -46 L0 26 M-44 -12 L44 -12', 9, '#ffd23f'); form(c, ell(-16, -56, 16, 10, .4), ...GOLD, 4, 5); form(c, ell(16, -56, 16, 10, -.4), ...GOLD, 4, 5); }
};
const TALL = new Set('sword spear bow arrow axe staff cane scepter trident gun flag taegeuk brush quill hammer torch fan flower guitar oar cross mic scope halberd baton lasso lantern'.split(' '));

/* 얼굴을 그리지 않는 카드: 건물과 빛으로 나타낸다 */
const SCENE = {
  kaaba(c) { for (let i = 0; i < 12; i++) put(c, 320, 330, i * .5236, () => form(c, P('M-10 -150 L0 -250 L10 -150Z'), ...GOLD, 0, 0)); form(c, P('M170 260 L470 260 L470 520 L170 520Z'), ...COL.K, 18); form(c, box(170, 312, 300, 34, 2), ...GOLD, 6, 6); form(c, box(350, 396, 66, 124, 4), ...GOLD, 8, 6); form(c, P('M356 118 Q290 110 282 172 Q290 234 356 226 Q318 210 316 172 Q318 134 356 118Z'), ...GOLD, 7, 6); star(c, 372, 172, 22); },
  mosque(c) { form(c, P('M356 98 Q290 90 282 152 Q290 214 356 206 Q318 190 316 152 Q318 114 356 98Z'), ...GOLD, 7, 6); put(c, 320, 470, 0, () => { c.scale(2.3, 2.3); THING.mosque(c); }); }
};

const TORSO = P(BODY); TORSO.addPath(P('M258 382 Q206 390 188 432 Q164 474 150 512 Q176 530 214 514 Q222 474 246 440Z')); TORSO.addPath(P('M382 382 Q434 390 452 432 Q476 474 490 512 Q464 530 426 514 Q418 474 394 440Z'));
function folds(c, col, kind) { // 옷 주름과 턱 아래 그늘
  c.save(); c.clip(TORSO); c.lineCap = 'round'; const L = (d, w, k, a) => { for (let i = 3; i > 0; i--) { c.globalAlpha = a; c.lineWidth = w * i * .5; c.strokeStyle = k; c.stroke(P(d)); } };
  for (const s of [-1, 1]) { const X = d => 320 + s * d; for (const [d, w] of [[`M${X(96)} 404 Q${X(78)} 460 ${X(92)} 540`, 9], [`M${X(62)} 452 Q${X(48)} 492 ${X(58)} 544`, 7], [`M${X(152)} 428 Q${X(128)} 450 ${X(108)} 446`, 7], [`M${X(162)} 454 Q${X(138)} 474 ${X(112)} 466`, 6], [`M${X(26)} 486 Q${X(22)} 512 ${X(30)} 544`, 6]]) { L(d, w, col[1], .2); c.save(); c.translate(-6, -3); L(d, w * .5, col[2], .15); c.restore(); } }
  if (kind === 'r' || kind === 'd' || kind === 'g') { c.globalAlpha = .17; c.lineWidth = 1.8; c.strokeStyle = col[2]; for (let r = 0; r < 5; r++) for (let i = -4; i <= 4; i++) { const x = 320 + i * 44 + r % 2 * 22, y = 404 + r * 34; c.stroke(ell(x, y, 12)); c.stroke(ell(x, y, 5)); for (let q = 0; q < 4; q++) c.stroke(P(`M${x + Math.cos(q * 1.571) * 5} ${y + Math.sin(q * 1.571) * 5} L${x + Math.cos(q * 1.571) * 12} ${y + Math.sin(q * 1.571) * 12}`)); } c.globalAlpha = 1; } // 비단 무늬
  glow(c, 320, 384, 84, 'rgba(24,12,8,.55)', 1, 44); glow(c, 430, 520, 150, 'rgba(24,12,8,.3)', 1, 110); c.restore();
}
export function drawCast(c, look) {
  if (look[0] === '@') return SCENE[look.slice(1)](c);
  const o = { hair: ['', 'k'], flags: new Set() }, [wear, ...rest] = look.split(' ');
  for (const w of rest) { const [k, ...a] = w.slice(1).split(':'), v = [k, a.join(':') || undefined]; if (w[0] === '=') o.hat = v; else if (w[0] === '~') o.hair = [k, a[0] || 'k']; else if (w[0] === '%') o.beard = +k; else if (w[0] === '<') o.left = v; else if (w[0] === '>') o.right = v; else o.flags.add(w); }
  const has = k => o.flags.has(k), keep = [[...SKIN], [...HAIR]], set = (to, from) => from.forEach((v, i) => { to[i] = v; }), kid = has('kid');
  set(SKIN, SKINS[has('s3') ? 's3' : has('s2') ? 's2' : 's1']); set(HAIR, HAIRS[o.hair[1]]); // 부품들이 함께 쓰는 살색과 머리색을 잠시 바꾼다
  c.save();
  try {
    c.translate(320, 540); c.scale(1.08, 1.08); if (kid) c.scale(.86, .86); c.translate(-320, -540); // 만화처럼 머리가 크고 몸은 작게
    const style = HAIRDO[o.hair[0]] || (o.hat ? [0, 0] : HAIRDO.short), z = kid ? .92 : .84, head = fn => { c.save(); pen.k = 1.9; c.translate(320, 372); c.scale(z, z * 1.04); c.translate(-320, -412); fn(); pen.k = 1; c.restore(); };
    if (style[0]) head(() => style[0](c));
    const lift = has('up') ? 58 : 0, wide = kid ? .86 : 1; c.save(); c.translate(320, 0); c.scale(wide, 1); c.translate(-320, 0); form(c, P('M290 356 L350 356 L356 392 Q320 424 284 392Z'), ...SKIN, 10, 5); grip.left = !!o.left; grip.right = !!o.right; WEAR[wear[0]](c, COL[wear[1]]); grip.left = grip.right = false; folds(c, COL[wear[1]], wear[0]); c.restore();
    c.save(); c.clip(P('M290 330 L350 330 L354 376 Q320 402 286 376Z')); form(c, P('M293 330 L347 330 L352 376 Q320 400 288 376Z'), ...SKIN, 10, 0); glow(c, 324, 352, 44, 'rgba(70,28,16,.75)', 1, 30); c.restore(); // 목
    const hold = ([name, arg], x, r, up) => { // 물건을 치켜들면 팔도 함께 그린다
      const tall = TALL.has(name), y = tall ? 0 : up / 2; if (up) { const s = Math.sign(x - 320), hx = x + s * (tall ? -8 : 22), p = P(`M${320 + s * 92} 430 Q${320 + s * 150} 470 ${hx} ${488 - up}`); tube(c, p, 42, ...COL[wear[1]]); x = hx; }
      put(c, x, (tall ? 482 : 458) - up + y * .2, (tall ? r : r * .5) * (up && !tall ? 1.8 : 1), () => { c.scale(.88, .88); THING[name](c, arg); }); fist(c, x, (tall ? 484 : 498) - up, Math.sign(x - 320));
    };
    head(() => {
      face(c, { calm: has('calm'), fierce: has('fr'), lady: has('fe'), kid, wide: kid, brow: has('fe') ? 8 : has('fr') ? 14 : 11 });
      const mood = has('fe') ? 'fe' : has('sm') ? 'sm' : has('fr') ? 'fr' : 'no'; if (o.beard) BEARD[o.beard](c); else MOUTH[mood](c);
      const hat = () => { if (o.hat) HAT[o.hat[0]](c, COL[o.hat[1] || 'K']); else if (style[1]) style[1](c); };
      c.save(); c.clip(P('M212 300 Q208 182 320 180 Q432 182 428 300 L400 320 L240 320Z')); c.globalAlpha = .25; glow(c, 320, 222, 130, 'rgba(60,24,12,.8)', 1, 34); c.restore(); hat(); // 모자와 앞머리가 이마에 드리운 그늘
      if (has('gl')) { for (const x of [266, 374]) { c.lineWidth = 6; c.strokeStyle = '#3a2417'; c.stroke(ell(x, 304, 38, 36)); } line(c, 'M304 300 Q320 292 336 300 M228 298 L208 292 M412 298 L432 292', 6); }
    });
    if (o.left) hold(o.left, 152, -.1, o.right ? 0 : lift); if (o.right) hold(o.right, /flag|taegeuk/.test(o.right[0]) ? 440 : 488, .1, lift);
  } finally { set(SKIN, keep[0]); set(HAIR, keep[1]); c.restore(); }
}
export const lookWords = { WEAR, COL, HAIRDO, HAT, BEARD, THING, SCENE }; // 검사용
