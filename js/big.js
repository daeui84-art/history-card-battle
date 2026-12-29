// 카드 한 장을 화면 가득 크게 본다. 마우스나 손가락을 움직이면 카드가 기울고 빛이 따라온다
import { FINE, atScale } from './variants.js';
import { CARDS, W, H, drawFace, drawCreature, fullName, labelOf } from './cards.js';
import { loadPhoto, loadSmall } from './photos.js';

const $ = id => document.getElementById(id); let list = [], at = 0, use = null, turn = 0;
const lean = (x = .5, y = .5, e = $('bigcard')) => { const s = e.style; s.setProperty('--rx', (.5 - y) * 22 + 'deg'); s.setProperty('--ry', (x - .5) * 28 + 'deg'); s.setProperty('--mx', x * 100 + '%'); s.setProperty('--my', y * 100 + '%'); };
// 카드 i를 k에 흐리게 먼저 그리고 점점 또렷하게 그린다. ok가 거짓이 되면 멈춘다
export async function paintCard(k, i, ok) {
  const c = CARDS[i], paint = f => atScale(f, () => { const cr = drawCreature(c), a = drawFace(c, cr); k.width = a.width; k.height = a.height; const g = k.getContext('2d'); g.drawImage(a, 0, 0); g.drawImage(cr, 0, 0); }), rest = ms => new Promise(r => setTimeout(r, ms));
  k.parentElement.dataset.shine = c.finish && c.finish !== 'ink' ? c.finish : ''; lean(.5, .5, k.parentElement); await loadSmall(c); if (!ok()) return; paint(.3);
  await loadPhoto(c); for (const f of [.75, FINE]) { await rest(120); if (!ok()) return; paint(f); }
}
// 마우스나 손가락을 따라 카드 b가 기운다
export function tilting(b) {
  b.onpointermove = e => { const r = b.parentElement.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, in01 = v => Math.min(1, Math.max(0, v)); lean(in01((e.clientX - (r.left + r.width / 2)) / w + .5), in01((e.clientY - (r.top + r.height / 2)) / h + .5), b); }; b.onpointerleave = () => lean(.5, .5, b);
}
async function show() {
  const i = list[at], c = CARDS[i], k = $('bigpic'); $('big-t').textContent = fullName(c); k.setAttribute('aria-label', labelOf(c)); $('bigprev').hidden = $('bignext').hidden = list.length < 2; $('biguse').hidden = !use;
  const mine = ++turn; await paintCard(k, i, () => mine === turn);
}
const step = n => { if (list.length > 1) { at = (at + n + list.length) % list.length; show(); } };
// cards: 카드 번호들, i: 처음 볼 카드, name과 fn: 아래에 더 놓을 단추
export function openBig(cards, i, name, fn) { list = [...new Set(cards)]; at = Math.max(0, list.indexOf(i)); use = fn; $('biguse').textContent = name || ''; show(); if (!$('big-d').open) $('big-d').showModal(); }
$('bigprev').onclick = () => step(-1); $('bignext').onclick = () => step(1); $('biguse').onclick = () => { $('big-d').close(); use?.(list[at]); };
$('big-d').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
$('big-d').addEventListener('click', e => { if (e.target === $('big-d') || e.target.id === 'bigroom') $('big-d').close(); });
tilting($('bigcard'));
