// 감옥탈출의 사람과 물건 그림. 물건은 가운데가 (0,0)이고 대략 -50~50 크기, 사람은 발끝이 (0,0)이다
const TAU = Math.PI * 2, INK = '#2a1b13';
const tool = g => ({
  path(d, fill, w = 5, line = INK) { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = line; g.stroke(p); } },
  oval(x, y, a, b, fill, w = 5, r = 0) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } },
  text(s, x, y, size, col = '#fff4d8', line = INK) { g.font = `${size}px Jua, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * .2; g.strokeStyle = line; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
});
export const ICON = {
  sack(d) { d.path('M-46 30Q-54-14-14-22L-26-44L0-32L26-44L14-22Q54-14 46 30Q0 46-46 30Z', '#b8543c'); d.path('M-16-22Q0-14 16-22', '', 5, '#ffe28a'); d.oval(-16, 8, 5, 5, '#f4d9a0', 0); d.oval(14, 14, 5, 5, '#f4d9a0', 0); },
  spoon(d) { d.path('M-4-8L-4 46Q0 50 4 46L4-8Z', '#d9a85a', 4); d.oval(0, -26, 17, 23, '#f0c878', 4); d.oval(-4, -30, 6, 10, '#ffeec0', 0); },
  hole(d) { d.oval(0, 0, 58, 17, '#7a5a3c', 5); d.oval(0, 2, 44, 11, '#1a100a', 0); },
  key(d) { d.path('M-14 0H44M26 0V18M42 0V18', '', 15); d.path('M-14 0H44M26 0V18M42 0V18', '', 8, '#ffd970'); d.oval(-28, 0, 17, 17, '', 15); const g = d.g; g.lineWidth = 8; g.strokeStyle = '#ffd970'; g.stroke(); },
  coins(d) { d.path('M-40 24Q0-50 40 24', '', 5, '#a83a28'); for (const [x, y] of [[-32, 18], [-12, -4], [14, -4], [33, 18], [0, 24]]) { d.oval(x, y, 17, 17, '#dcae4c', 4); d.path(`M${x - 5} ${y - 5}h10v10h-10Z`, INK, 0); } },
  oil(d) { d.path('M-10-44H10V-24Q34-10 30 22Q28 44 0 44Q-28 44-30 22Q-34-10-10-24Z', '#8a5a34'); d.path('M-20 8H20V30H-20Z', '#f4e4c0', 3); d.text('참', 0, 20, 19, INK, '#f4e4c0'); d.path('M-14-46H14V-36H-14Z', '#5a3420', 4); },
  drum(d) { d.path('M-44-30L-10-9V9L-44 30ZM44-30L10-9V9L44 30Z', '#b8442c'); d.path('M-10-9H10V9H-10Z', '#7a2a1c', 4); d.oval(-46, 0, 10, 32, '#f4e4c0'); d.oval(46, 0, 10, 32, '#f4e4c0'); d.path('M-36-22L36 22M-36 22L36-22', '', 3, '#ffe28a'); },
  shoe(d) { d.path('M-46 12Q-44-16-18-14L-8 2Q24-10 44 6Q50 22 36 24H-36Q-46 22-46 12Z', '#d9b25c'); d.path('M-34 14H34M-12 6L-20 20M4 4L-2 20M20 6L16 20', '', 3, '#8a6320'); },
  table(d) { d.path('M-110-46H110L100-32H-100Z', '#7a4a2c'); d.path('M-86-32L-96 0H-80L-70-32ZM86-32L96 0H80L70-32Z', '#5c3420'); for (const [x, c] of [[-72, '#c0563f'], [-38, '#6f8a5c'], [40, '#d9b25c'], [74, '#b87a4a']]) { d.path(`M${x - 17}-58H${x + 17}L${x + 11}-46H${x - 11}Z`, '#f4ecdc', 4); d.oval(x, -61, 14, 6, c, 3); } },
  bath(d) { d.oval(0, -78, 150, 24, '#8fc0c8'); d.path('M-150-78Q-150 0-120 4H120Q150 0 150-78Q100-52 0-52Q-100-52-150-78Z', '#9a6238'); d.path('M-138-36Q0-4 138-36', '', 6, '#5c3420'); for (const x of [-70, 0, 76]) d.path(`M${x}-108q-12-14 0-28t0-28`, '', 6, '#ffffffaa'); },
  water(d) { d.path('M-70 300L-60-20Q-80-60-40-66Q-24-100 8-84Q48-96 54-56Q84-40 60-10L70 300Z', '#7ab4c8'); d.path('M-30 280L-26-10M10 280L6-40M38 280L34 0', '', 7, '#d6f0f4'); },
  rock(d) { d.path('M-60 0Q-76-60-34-94Q8-122 46-88Q78-52 62 0Z', '#8a8078', 6); d.path('M-34-70Q-10-92 20-84M-46-24L-20-34L-10-18M24-46L42-32', '', 5, '#c2b8ac'); },
  cake(d) { d.path('M-40 4V20Q0 40 40 20V4Z', '#e8c9a8'); d.oval(0, 2, 40, 17, '#fff4e4'); d.oval(0, 0, 7, 5, '#c0563f', 0); d.path('M-20-4Q-10-10 0-10M12 8Q22 6 26 2', '', 3, '#d9a890'); },
  bomb(d) { d.path('M-26-24H26L32 30Q0 42-32 30Z', '#8a5a34'); d.path('M-28-6H28M-30 14H30', '', 5, '#3a281d'); d.path('M0-24Q4-44 22-42', '', 5); d.oval(24, -43, 7, 7, '#ff8a3a', 0); d.oval(24, -43, 3, 3, '#fff3c0', 0); d.text('화약', 0, 5, 20); },
  seeds(d) { for (let i = 0; i < 46; i++) d.oval((i * 37 % 100) - 50, (i * 61 % 90) - 45, 6, 4, i % 3 ? '#f4dca0' : '#4a3a2c', 2, i); },
  cage(d) { d.path('M-70-120H70V-104H-70ZM-70-10H70V4H-70Z', '#6b4a30'); for (let x = -62; x < 70; x += 24) d.path(`M${x}-104H${x + 10}V-10H${x}Z`, '#8a6340', 4); },
  line(d) { d.path('M-190-10Q0 24 190-10', '', 4, '#d8c49c'); for (const [x, c] of [[-130, '#7a95ac'], [120, '#c08a7a']]) d.path(`M${x - 30} 0H${x + 30}V70H${x - 30}Z`, c, 4); },
  clothes(d) { d.path('M-16-44L-50-26L-40 0L-28-6L-34 46H34L28-6L40 0L50-26L16-44L0-28Z', '#a8c4b0'); d.path('M0-28L-12 6M0-28L6-4L20 14M6-4L-6 16', '', 5, '#b8442c'); },
  charm(d) { d.path('M-18-44H18V44H-18Z', '#f3cf6a', 4); d.path('M-9-30H9M0-34V-12M-10-10H10L-8 8H10L-6 28M8 16V32', '', 5, '#b8301c'); },
  ladle(d) { d.path('M-4-50H5V14H-4Z', '#8a6340', 4); d.path('M-28 8H28Q26 44 0 44Q-26 44-28 8Z', '#b8bcc0'); },
  hat(d) { d.oval(0, 10, 58, 13, '#2b2320'); d.oval(0, 6, 40, 7, '#4a3f39', 0); d.path('M-24 6L-19-40Q0-46 19-40L24 6Q0 14-24 6Z', '#2b2320'); d.path('M-23-3Q0 5 23-3', '', 5, '#8a6a48'); d.path('M-14-34L-17-10', '', 4, '#6a5a50'); },
  mask(d) { tiger(d, 0, 0, 1); },
  kite(d) { d.path('M-40-52H40V52H-40Z', '#f8f0dc'); d.path('M-40-52H40V-26H-40Z', '#b8442c', 3); d.path('M-40 28H40V52H-40Z', '#35506a', 3); d.oval(0, 2, 17, 17, '#17110d', 0); d.path('M-40-52L40 52M40-52L-40 52', '', 2, '#8a6340'); },
  jar(d) { d.path('M-28-84Q-72-56-50-10Q-44 0-28 2H28Q44 0 50-10Q72-56 28-84Z', '#8a4e30'); d.oval(0, -85, 33, 10, '#5a3020'); d.path('M-42-48Q-20-36 0-38', '', 5, '#c08860'); },
  head(d) { d.oval(-10, 4, 28, 28, '#f2cda6'); d.path('M-37 0Q-30-32-6-26Q14-24 17-4Q-10-16-37 0Z', INK, 0); d.path('M30-30L40-42M34-10L50-12M30 14L44 24', '', 7, '#ffd970'); d.path('M-6 0L4 10M4 0L-6 10', '', 4); },
  front(d) { d.path('M-40-13H6V-34L44 0L6 34V13H-40Z', '#ffd970'); }, up(d) { d.path('M-13 40V-6H-34L0-44L34-6H13V40Z', '#ffd970'); }, down(d) { d.path('M-13-40V6H-34L0 44L34 6H13V-40Z', '#ffd970'); },
  mole(d) { d.oval(0, 6, 34, 36, '#6a5548'); d.oval(0, 14, 19, 15, '#d8bca4', 3); d.oval(0, 6, 8, 6, '#e07a7a', 3); d.oval(-15, -8, 3, 4, INK, 0); d.oval(15, -8, 3, 4, INK, 0); d.path('M-12 24L-24 34M12 24L24 34', '', 6, '#f0c8a8'); },
  dance(d) { d.path('M-10 34V-22L34-32V20', '', 9); d.oval(-20, 34, 14, 10, '#ff9a6a'); d.oval(24, 22, 14, 10, '#ffd970'); },
  run(d) { ICON.shoe(d); d.path('M-50-20H-30M-54-34H-24M-46 38H-16', '', 5, '#ffd970'); },
  roar(d) { d.path('M-44-14Q-44-40-12-40H22Q46-40 46-12Q46 16 18 16H-6L-26 38L-22 14Q-44 10-44-14Z', '#fff4e0'); d.text('어흥', 1, -11, 29, '#b8442c', '#fff4e0'); },
  dunno(d) { d.oval(0, 0, 40, 40, '#7a95ac'); d.text('?', 0, 3, 58); },
  roof(d) { d.path('M-52 8Q-24-6-10-34H10Q24-6 52 8L46 18H-46Z', '#4e5a66'); d.path('M-32 18H32V42H-32Z', '#e8d8b8'); d.path('M-8 42V24H8V42', '#6b4a30', 4); },
  bird(d) { d.path('M-52 24L-14-2Q-6-30 16-30Q34-28 34-10Q32 22 2 24Q-12 24-20 14Z', '#26262e'); d.path('M-6 6Q8-6 26 4Q22 22 2 22Q-6 18-6 6Z', '#f4f0e8', 0); d.path('M33-18L50-12L33-8Z', '#d9a441', 4); d.oval(21, -17, 4, 4, '#fff', 0); d.path('M0 24V36M10 23V36', '', 4); },
  jump(d) { d.path('M-36-38Q20-46 20 8H38L12 42L-14 8H4Q4-24-36-24Z', '#ffd970'); }
};
Object.assign(ICON, { butt: ICON.head, sesame: ICON.seeds, kitchen: ICON.ladle });
function tiger(d, x, y, k) { const g = d.g; g.save(); g.translate(x, y); g.scale(k, k); d.oval(-28, -30, 12, 12, '#e8963c'); d.oval(28, -30, 12, 12, '#e8963c'); d.oval(0, 0, 43, 39, '#f0a848'); d.oval(0, 17, 22, 15, '#fff4e0', 3); d.path('M0-38V-20M-13-35L-9-21M13-35L9-21M-41-4H-28M-39 9L-27 7M41-4H28M39 9L27 7', '', 5); d.oval(-16, -6, 9, 10, '#fff', 3); d.oval(16, -6, 9, 10, '#fff', 3); d.oval(-14, -5, 4, 5, INK, 0); d.oval(14, -5, 4, 5, INK, 0); d.path('M-7 7H7L0 14Z', '#c0563f', 3); d.path('M-12 20Q0 30 12 20', '', 4); d.path('M-8 22L-6 30L-3 24M8 22L6 30L3 24', '#fff', 2); g.restore(); }
export function icon(g, kind) { const d = tool(g); d.g = g; g.save(); g.lineJoin = g.lineCap = 'round'; ICON[kind](d); g.restore(); }
const BODY = { me: ['#f4ecdc', '#8a6a48', '#efe6d4'], guard: ['#33485e', '#a83a28', '#e9dfd0'], sato: ['#7a3a5a', '#ffd970', '#e9dfd0'], cook: ['#c08a5a', '#f4ecdc', '#6b5a7a'] };
export function person(g, o, t, calm) { // 키는 150쯤
  const d = tool(g), [robe, belt, legs] = BODY[o.kind], r = 58, b = o.move && !calm ? Math.abs(Math.sin(t * 13)) * 7 : calm ? 0 : Math.sin(t * 2.4 + o.x) * 1.2, L = o.move && !calm ? Math.sin(t * 13) * 13 : 0; d.g = g; g.lineJoin = g.lineCap = 'round'; const dead = o.soot;
  g.translate(0, -r * .85 - b); d.path(`M-20 24V${46 + L * .5}H-4V24M4 24V${46 - L * .5}H20V24`, dead ? '#4a4440' : legs); d.path('M-20-12Q-38 24-32 37H32Q38 24 20-12Z', dead ? '#5a524c' : robe); d.path('M-29 8H29V17H-30Z', belt, 0); if (o.kind === 'me' || o.kind === 'cook') d.path('M0-10L-7 8', '', 4, '#8a6a4866');
  const w = o.mood === 'shock' ? -26 : o.mood === 'happy' && o.move ? -10 : 16; for (const k of [-1, 1]) { d.path(`M${k * 22}-4L${k * 38} ${w + 2}`, '', 16); d.path(`M${k * 22}-4L${k * 38} ${w + 2}`, '', 10, dead ? '#5a524c' : robe); d.oval(k * 39, w + 4, 6, 6, '#f2cda6', 3); } if (o.kind === 'guard' && !o.armed) { d.path('M40 26L48-30', '', 12); d.path('M40 26L48-30', '', 7, '#a83a28'); }
  g.translate(0, -r * .56); if (o.mask) { tiger(d, 0, -4, .86); return; } d.oval(0, 0, 31, 29, dead ? '#6a5f58' : '#f2cda6'); d.oval(-17, 9, 5, 3, '#e8927a77', 0); d.oval(21, 9, 5, 3, '#e8927a77', 0);
  const m = o.mood || 'normal'; for (const x of [-7, 15]) { if (m === 'dizzy') d.path(`M${x - 5}-5L${x + 5} 5M${x + 5}-5L${x - 5} 5`, '', 4); else if (m === 'shock') { d.oval(x, -2, 8, 10, '#fff', 3); d.oval(x, -2, 2.5, 3, INK, 0); } else if (m === 'happy') d.path(`M${x - 5} 2Q${x}-6 ${x + 5} 2`, '', 4); else { d.oval(x, 0, 3.4, 5, INK, 0); if (m === 'mad') d.path(x < 0 ? 'M-15-12L-2-6' : 'M23-12L10-6', '', 5); if (m === 'sad') d.path(x < 0 ? 'M-13-7L-4-12' : 'M21-7L12-12', '', 4); } }
  if (m === 'happy') d.path('M-3 10Q4 22 11 10Z', '#a83a28', 3); else if (m === 'shock') d.oval(4, 15, 5, 7, '#7a2a1c', 3); else if (m === 'normal') d.path('M0 13H8', '', 4); else d.path('M-3 16Q4 9 11 16', '', 4);
  if (o.kind === 'guard' || o.kind === 'sato') { if (o.kind === 'sato') d.path('M-6 18Q4 26 14 18L4 48Z', '#3a342e', 3); d.oval(0, -19, o.kind === 'sato' ? 52 : 47, 10, '#231a16', 3); d.path('M-22-20Q-22-50 0-50Q22-50 22-20Z', '#231a16', 3); d.oval(0, -52, 7, 7, o.kind === 'sato' ? '#ffd970' : '#c23b22', 3); } else if (o.kind === 'cook') { d.path('M-32-2Q-36-32 0-33Q36-32 32-2Q16-18 0-18Q-16-18-32-2Z', INK, 0); d.oval(-24, -27, 14, 11, INK, 0); d.path('M-30-12Q0-28 30-12', '', 7, '#c0563f'); } else { d.path('M-31-3Q-30-31 0-31Q30-31 31-3Q14-15 0-15Q-16-15-31-3Z', INK, 0); d.oval(0, -37, 9, 11, INK, 0); d.path('M-29-9Q0-21 29-9', '', 6, '#d8c49c'); if (m === 'sad') d.path('M-33-4L-42 4M33-2L43 6M-8-32L-18-46', '', 4); }
  if (o.hat) { g.translate(0, -22); ICON.hat(d); } if (o.shiny) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; for (const [x, y] of [[-20, -10], [18, 40], [-14, 62]]) { g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.moveTo(x, y - 7); g.lineTo(x, y + 7); g.stroke(); } }
}
export function beast(g, o, t, calm) { const d = tool(g); d.g = g; g.lineJoin = g.lineCap = 'round'; const L = o.move && !calm ? Math.sin(t * 13) * 12 : 0; for (const [x, k] of [[-62, 1], [-34, -1], [22, 1], [46, -1]]) d.path(`M${x} -36L${x + L * k * .7} 0H${x + 16 + L * k * .7}V-36Z`, '#e8963c'); d.path('M-78-60Q-120-70-112-112', '', 16); d.path('M-78-60Q-120-70-112-112', '', 10, '#f0a848'); d.oval(-10, -58, 74, 36, '#f0a848'); d.path('M-50-88L-44-64M-26-93L-22-68M0-93L2-68M-58-32L-50-48M-30-24L-26-42', '', 7); tiger(d, 62, -96, 1.15); }
