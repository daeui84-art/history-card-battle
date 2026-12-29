// 엽전 벌기의 첫 화면: 구름 위 하늘에 놀이들이 3D 네모로 떠 있고 하나를 눌러 들어간다(사용자 결정). 3D를 못 쓰거나 움직임을 줄인 기기에서는 한 줄에 늘어놓는다
import { coin, SMALL, LARGE } from './beat.js';
import { mark } from './aim.js';
import { person, icon } from './jail-draw.js';
import { scroll, brush } from './exam.js';
export function createHub(root, { lobby, sfx, onPick, onLeave }) {
  const list = root.querySelector('.g-list'), DRAW = {
    beat(g) { g.lineJoin = 'round'; for (const [w, col, y] of [[74, '#2a1b13', 9], [70, '#f3e4c4', 0], [54, '#d3b98c', 0]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(-20, 215 + y); g.lineTo(150, 215 + y); g.lineTo(150, 125 + y); g.lineTo(330, 125 + y); g.lineTo(330, 215 + y); g.lineTo(520, 215 + y); g.stroke(); } g.drawImage(coin(SMALL), 90, 155, 120, 120); g.drawImage(coin(LARGE), 170, 55, 140, 140); },
    aim(g) { mark(g, 240, 150, 100); g.save(); g.translate(262, 164); g.rotate(-2.2); g.lineCap = 'round'; for (const [w, c] of [[13, '#2a1b13'], [7, '#d9b27a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-150, 0); g.lineTo(0, 0); g.stroke(); } g.fillStyle = '#c23b22'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-150, 0); g.lineTo(-172, s * 19); g.lineTo(-130, s * 17); g.lineTo(-106, 0); g.fill(); } g.restore(); },
    jail(g) { g.save(); g.translate(240, 290); g.scale(1.6, 1.6); person(g, { kind: 'me', mood: 'happy', x: 0 }, 0, true); g.restore(); for (let x = 50; x < 460; x += 72) { if (x > 180 && x < 290) continue; g.fillStyle = '#6b4a30'; g.strokeStyle = '#2a1b13'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, -10, 26, 340, 5); g.fill(); g.stroke(); } g.save(); g.translate(330, 235); g.rotate(.5); icon(g, 'spoon'); g.restore(); },
    exam(g) { scroll(g, 222, 158, 1.25); brush(g, 402, 176, 1.25, .5); }
  };
  const flat = [...list.querySelectorAll('button')], how = root.querySelector('.g-how'), air = root.querySelector('.hb-sky'), spots = [...air.querySelectorAll('button')]; let drawn = false, land = null, busy = false;
  const leave = () => { if (!busy) onLeave(); }, paint = (k, name) => { k.width = 480; k.height = 300; DRAW[name](k.getContext('2d')); return k; }, see = (l, on) => { spots.forEach((b, n) => { const p = l[n]; b.style.transform = `translate(${p.x}px,${p.y}px)`; b.style.width = b.style.height = p.s + 'px'; }); air.classList.toggle('near', on); };
  let fresh = false; // 놀이에서 Esc로 막 돌아왔을 때 같은 누름이 로비까지 나가지 않게
  root.querySelector('.g-home').onclick = leave; addEventListener('keydown', e => { if (!root.hidden && !fresh && e.key === 'Escape') leave(); }); flat.forEach(b => { b.onclick = () => onPick(b.dataset.play); });
  spots.forEach((b, n) => { const over = on => land?.over(n, on); b.onpointerenter = e => { if (e.pointerType === 'mouse') over(true); }; b.onpointerleave = () => over(false); b.onfocus = () => over(b.matches(':focus-visible')); b.onblur = () => over(false);
    b.onclick = async () => { if (busy || !air.matches('.near')) return; busy = true; sfx('pass'); await land.choose(n); busy = false; if (!root.hidden) onPick(b.dataset.play); }; });
  return {
    get land() { return land; },
    prepare() { if (!land && lobby.heaven && !lobby.calm) try { const top = [coin(SMALL), coin(LARGE), coin(SMALL)]; land = lobby.heaven({ faces: flat.map((b, n) => ({ pic: paint(document.createElement('canvas'), b.dataset.play), top: top[n % 3], a: b.style.getPropertyValue('--a'), b: b.style.getPropertyValue('--b') })), onSee: see }); } catch (e) { console.error(e); } land?.resize(innerWidth, innerHeight, 76); return land; }, // 하늘을 짓는다. 못 쓰면 null
    open(from) { fresh = true; setTimeout(() => { fresh = false; }); if (!drawn && !land) { drawn = true; flat.forEach(b => paint(b.querySelector('canvas'), b.dataset.play)); } root.hidden = false; root.classList.toggle('land', !!land); list.hidden = how.hidden = !!land; air.hidden = !land; if (from) land?.back(); const l = land ? spots : flat; (l.find(b => b.dataset.play === from) || (land ? root.querySelector('.g-home') : l[0])).focus({ preventScroll: true }); },
    close() { root.hidden = true; spots.forEach((_, n) => land?.over(n, false)); }
  };
}
