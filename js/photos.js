// 실제 초상화와 옛 그림. 인물은 모든 버전에, 장소는 노을과 달밤에도 쓰고, 아이템은 기본 버전만 있다. 그림 파일은 js/photo/에 여섯 명씩 묶여 있고, 필요할 때만 불러온다
import { PHOTOS, CREDITS } from './photo-list.js'; // PHOTOS는 이름 id: [파일 번호, 얼굴 가로 위치, 얼굴 세로 위치, 키울 배율], CREDITS는 이름 id: [원본 파일, 만든 사람, 저작권]
export const creditOf = id => { const c = CREDITS[id]; return c && { author: c[1] || '작가 미상', license: c[2] === 'Public domain' ? '저작권 없음' : c[2], url: c[0] && (c[0].startsWith('http') ? c[0] : 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c[0])) }; };
const ROOM = globalThis.matchMedia?.('(pointer:coarse)').matches ? 30 : 60; // 큰 사진을 한꺼번에 들고 있을 장수. 휴대폰은 기억 장치가 작아 줄인다
const got = new Map(); // id → { img, wait }
const twins = c => c.pair.map(id => ({ kind: 'hero', version: 0, base: id })); // 합심 카드는 두 사람의 그림을 함께 쓴다
export const hasPhoto = c => c.duo ? !c.drawn && twins(c).every(hasPhoto) : c.version < 4 && (!c.version || ['hero', 'world', 'folk', 'place'].includes(c.kind)) && c.base in PHOTOS;
const keyOf = c => c.version && `${c.base}~${c.version + 1}` in PHOTOS ? `${c.base}~${c.version + 1}` : c.base; // 위업에만 쓰는 그림이 따로 있으면 그것을 쓴다
export function loadPhoto(c) { // 그림이 준비되면 true. 불러오지 못하면 false이고, 그때는 그린 그림을 쓴다
  if (!hasPhoto(c)) return Promise.resolve(false); if (c.duo) return Promise.all(twins(c).map(loadPhoto)).then(l => l.every(Boolean));
  const key = keyOf(c); let g = got.get(key); if (g) { got.delete(key); got.set(key, g); return g.wait; }
  g = { img: null }; got.set(key, g);
  const n = PHOTOS[key][0]; g.wait = import(`./photo/g${Math.ceil(n.slice(1) / 6)}.js`).then(async m => { const i = new Image(); i.src = m[n]; await i.decode(); g.img = i; return true; }).catch(() => false);
  for (const [k, v] of got) { if (got.size <= ROOM) break; if (v.img) got.delete(k); } // 오래된 그림은 내려놓는다
  return g.wait;
}
// 흰 종이에 먹으로 찍은 옛 그림은 새하얗게 떠 보여서 오래된 한지 빛을 입힌다
const PAPER = new Set(['백거이', '관우', 'eulji', '장비', '설총', '화타', '인삼', '잉카 전령', '샤카 줄루', '히파티아', '온조', '앤 보니', '제갈량', '그레고리우스 7세', '진 시황제', '설리번 선생님', '스파르타 전사', '키루스 2세']);
// 큰 사진이 오기 전에는 아주 작은 흐린 사진을 먼저 쓴다. 모두 한 파일(js/photo-small.js)에 있어 금방 온다
const small = new Map(); let pocket = null;
export function loadSmall(c) { // 흐린 사진이라도 쓸 수 있게 되면 끝난다
  if (!hasPhoto(c) || photoOf(c)) return Promise.resolve(); if (c.duo) return Promise.all(twins(c).map(loadSmall)); const key = keyOf(c); let g = small.get(key); if (g) return g.wait; small.set(key, g = { img: null });
  return g.wait = (pocket ||= import('./photo-small.js').then(m => m.default)).then(async all => { const i = new Image(); i.src = 'data:image/webp;base64,' + all[PHOTOS[key][0]]; await i.decode(); g.img = i; }).catch(() => {});
}
export const sharp = c => !hasPhoto(c) || c.duo && twins(c).every(sharp) || !c.duo && !!got.get(keyOf(c))?.img; // 큰 사진까지 준비됐는지
export const photoOf = c => c.duo ? hasPhoto(c) && twins(c).map(photoOf).every(Boolean) && photoOf(twins(c)[0]) || null : hasPhoto(c) ? got.get(keyOf(c))?.img || small.get(keyOf(c))?.img || null : null;
export function drawPhoto(c, card, x, y, w, h, close = 1, low = .42) { // 얼굴이 보이게 잘라 칸을 가득 채운다. low는 얼굴이 놓일 높이. 얼굴의 자리를 돌려준다
  if (card.duo) return drawTwo(c, card, x, y, w, h, close, low);
  const i = photoOf(card), [, fx, fy, zoom = 1] = PHOTOS[keyOf(card)], s = Math.max(w / i.width, h / i.height) * (1 + (zoom - 1) * close), sw = w / s, sh = h / s;
  const sx = Math.min(i.width - sw, Math.max(0, fx * i.width - sw / 2)), sy = Math.min(i.height - sh, Math.max(0, fy * i.height - sh * low)); c.drawImage(i, sx, sy, sw, sh, x, y, w, h);
  if (PAPER.has(card.base)) { const g = c.createRadialGradient(x + w / 2, y + h * .4, w * .1, x + w / 2, y + h * .5, w * .85); g.addColorStop(0, '#f3dfb4'); g.addColorStop(1, '#c39a62'); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); }
  return [x + (fx * i.width - sx) * s, y + (fy * i.height - sy) * s];
}
// 두 사람의 그림을 비스듬한 금빛 선으로 나누어 나란히 놓는다. 두 그림을 한 장면처럼 섞지 않는다
function drawTwo(c, card, x, y, w, h, close, low) {
  const top = x + w * .56, end = x + w * .44; twins(card).forEach((p, i) => { c.save(); c.beginPath(); c.moveTo(top, y); c.lineTo(end, y + h); if (i) { c.lineTo(x + w, y + h); c.lineTo(x + w, y); } else { c.lineTo(x, y + h); c.lineTo(x, y); } c.closePath(); c.clip(); drawPhoto(c, p, i ? x + w * .44 : x, y, w * .56, h, close, low); c.restore(); });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; for (const [s, col] of [[.022, '#2c1c16'], [.013, '#e0b050'], [.005, '#fff6da']]) { c.lineWidth = w * s; c.strokeStyle = col; c.beginPath(); c.moveTo(top, y); c.lineTo(end, y + h); c.stroke(); } c.restore();
  return [x + w / 2, y + h * low];
}
