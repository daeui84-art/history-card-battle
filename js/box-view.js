// 덱 고르기 화면에 쓸 상자 그림을 비스듬한 각도에서 한 장씩 찍는다. bake.mjs가 돌릴 때만 쓴다
import * as THREE from '../vendor/three.module.js';
import { boxParts } from './box-shape.js';

let R;
export function boxView(d, front, side) {
  R ||= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(420, 520); R.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 420 / 520, .1, 50), g = new THREE.Group(), lit = k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t }); }, b = boxParts(d, 1.5, 2.16, .54), skin = [lit(front), lit(side), new THREE.MeshLambertMaterial({ color: d.tone[2] })];
  g.add(new THREE.Mesh(b.body, skin), new THREE.Mesh(b.cap, skin)); g.rotation.y = -.42; scene.add(g, new THREE.AmbientLight('#fff', 2.1)); const sun = new THREE.DirectionalLight('#fff3dd', 1.7); sun.position.set(-1.5, 3, 5); scene.add(sun);
  cam.position.set(0, .75, 6.5); cam.lookAt(0, .02, 0); R.render(scene, cam); const k = document.createElement('canvas'); k.width = 420; k.height = 520; k.getContext('2d').drawImage(R.domElement, 0, 0); return k;
}
