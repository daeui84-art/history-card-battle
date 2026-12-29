// 뭉게구름. 구름이 많아도 한 번에 그려 가볍다. list: [x, y, z, 크기]
import * as THREE from '../vendor/three.module.js';

const PUFFS = [[0, 0, 0, 1], [1.1, -.15, .1, .78], [-1.1, -.12, 0, .82], [.5, .45, -.2, .74], [-.45, .38, -.1, .66], [1.95, -.32, 0, .5], [-1.95, -.3, .1, .52]];
const ball = new THREE.IcosahedronGeometry(1, 5), mat = new THREE.MeshLambertMaterial({ color: '#bdb3a9', emissive: '#d8c4b0', emissiveIntensity: .1, vertexColors: true }), M = new THREE.Matrix4();
{ // 아래쪽은 그늘지고 위쪽은 따뜻하게 밝다. 겉은 살짝 울퉁불퉁하다
  const p = ball.attributes.position, tint = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.min(1, Math.max(0, y * .62 + .55)), s = k * k * (3 - 2 * k); tint.set([.74 + .32 * s, .72 + .31 * s, .74 + .26 * s], i * 3); p.setXYZ(i, ...[x, y, z].map(v => v * (1 + .035 * Math.sin(x * 5 + y * 3) * Math.sin(z * 5 - y * 4)))); }
  ball.setAttribute('color', new p.constructor(tint, 3));
}
export function createClouds(parent, list) {
  const mesh = new THREE.InstancedMesh(ball, mat, list.length * PUFFS.length), seeds = list.map(() => Math.random() * 6); mesh.frustumCulled = false; parent.add(mesh);
  const update = T => { let n = 0; list.forEach(([x, y, z, s], i) => { const X = x + Math.sin(T * .16 + seeds[i]) * .45, Y = y + Math.sin(T * .3 + seeds[i]) * .1; for (const [a, b, c, r] of PUFFS) { M.makeScale(r * s, r * s * .8, r * s).setPosition(X + a * s, Y + b * s, z + c * s); mesh.setMatrixAt(n++, M); } }); mesh.instanceMatrix.needsUpdate = true; };
  update(0); return { mesh, update };
}
