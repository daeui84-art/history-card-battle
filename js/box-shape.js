// 덱 상자는 모두 네모 상자. 덱마다 너비, 높이, 깊이와 뚜껑이 다르다. 가게(shop.js)와 뜯는 장면(pack.js)이 같이 쓴다
import * as THREE from '../vendor/three.module.js';

// size: 보통 상자에 견준 너비, 높이, 깊이. cut: 뚜껑이 시작하는 높이(0~1). lid: 뚜껑 무늬(decks.js lidOn)
const SHAPES = {
  'd-yi': { size: [1.16, .94, 1.2], cut: .82, lid: 'shell' }, 'd-sejong': { size: [1, 1.08, 1.1], cut: .84, lid: 'tile' }, 'd-gwang': { size: [.84, 1.14, 1.2], cut: .9, lid: 'stone' }, 'd-yu': { size: [1, 1.04, 1], cut: .84, lid: 'brick' },
  'd-khan': { size: [1.2, .9, 1.3], cut: .74, lid: 'felt' }, 'd-napo': { size: [.98, 1.08, 1.1], cut: .82, lid: 'hat' }, 'd-cleo': { size: [1.12, 1.04, 1], cut: .84, lid: 'gold' }, 'd-edison': { size: [1.04, 1.02, 1.3], cut: .86, lid: 'glass' },
  'd-choe': { size: [1.06, 1.06, 1.05], cut: .88, lid: 'steel' }, 'd-pirate': { size: [1.28, .8, 1.5], cut: .64, lid: 'wood' }, 'd-tyrant': { size: [1.08, 1, 1.35], cut: .85, lid: 'brick' }, 'd-yeonsan': { size: [.92, 1.12, 1.2], cut: .88, lid: 'drum' },
  'k-gun': { size: [1.1, .98, 1.3], cut: .8, lid: 'strap' }, 'k-folk': { size: [1.02, 1.06, 1.15], cut: .83, lid: 'straw' }, 'k-silla': { size: [.88, 1.12, 1.05], cut: .87, lid: 'crown' }, 'k-heal': { size: [1.14, .96, 1.25], cut: .8, lid: 'cloth' },
  'k-three': { size: [1.18, .92, 1.1], cut: .84, lid: 'slip' }, 'k-knight': { size: [.9, 1.1, 1.3], cut: .86, lid: 'mail' }, 'd-alex': { size: [1.08, 1.04, 1.2], cut: .85, lid: 'marble' }, 'k-art': { size: [1.22, .88, 1], cut: .81, lid: 'paint' },
  'k-space': { size: [.86, 1.13, 1.1], cut: .88, lid: 'night' }, 'd-king': { size: [1.1, 1, 1.05], cut: .84, lid: 'quilt' }, 'd-nolbu': { size: [1.04, .98, 1.5], cut: .77, lid: 'sack' }, 'd-capone': { size: [.96, 1.07, 1.25], cut: .86, lid: 'fedora' },
  'd-start': { size: [1.02, 1, 1.15], cut: .82, lid: 'dawn' },
  'k-shell': { size: [1.14, 1.08, 1.4], cut: .78, lid: 'steel' },
  'a-states': { size: [1.08, 1.02, 1.2], cut: 0.84, lid: 'slip' }, 'a-general': { size: [1.16, 0.96, 1.3], cut: 0.8, lid: 'strap' }, 'a-sea-mid': { size: [1.12, 1, 1.1], cut: 0.85, lid: 'marble' }, 'a-castle': { size: [0.92, 1.1, 1.25], cut: 0.86, lid: 'stone' }, 'a-africa': { size: [1.14, 0.98, 1.2], cut: 0.82, lid: 'gold' }, 'a-voyage': { size: [1.24, 0.9, 1.35], cut: 0.74, lid: 'wood' }, 'a-lab': { size: [0.94, 1.08, 1.15], cut: 0.87, lid: 'glass' }, 'a-song': { size: [1.18, 0.94, 1.05], cut: 0.83, lid: 'drum' }, 'a-story': { size: [1.02, 1.06, 1.3], cut: 0.86, lid: 'quilt' }, 'a-free': { size: [1, 1.08, 1.1], cut: 0.85, lid: 'brick' }, 'a-goryeo': { size: [1.1, 1.02, 1.25], cut: 0.83, lid: 'tile' }, 'a-imjin': { size: [1.2, 0.98, 1.2], cut: 0.81, lid: 'shell' }
}, PLAIN = { size: [1, 1, 1], cut: .925, lid: 'plain' };
export const shapeOf = d => SHAPES[d?.id] || PLAIN;
const made = new Map();
// 상자의 몸통과 뚜껑. W, H, D는 보통 상자의 크기. 좌표의 가운데는 상자 한가운데. 묶음: 0 앞면, 1 옆면, 2 무늬 없는 면. 맞닿는 면은 비워 둔다
export function boxParts(d, W, H, D) {
  const key = `${d.id}/${W}`; if (made.has(key)) return made.get(key); const s = shapeOf(d), w = W * s.size[0], h = H * s.size[1], e = D * s.size[2];
  const part = (v0, v1, open) => { const g = new THREE.BoxGeometry(w, h * (v1 - v0), e), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + uv.getY(i) * (v1 - v0)); g.translate(0, h * ((v0 + v1) / 2 - .5), 0); g.clearGroups(); [1, 1, 2, 2, 0, 2].forEach((m, k) => { if (k !== open) g.addGroup(k * 6, 6, m); }); return g; };
  const o = { body: part(0, s.cut, 2), cap: part(s.cut, 1, 3), w, h, d: e, seam: (s.cut - .5) * h }; made.set(key, o); return o;
}
