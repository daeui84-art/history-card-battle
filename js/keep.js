// 한 번 그린 작은 카드를 이 기기에 간직한다. 다음부터는 큰 사진을 받거나 다시 그리지 않고 바로 꺼내 쓴다
// 카드 그림을 만드는 파일이 바뀌면 STAMP(작업/stamp.py가 적는다)가 달라져, 예전 그림을 모두 비우고 새로 그린다. 저장이 막힌 브라우저에서는 늘 새로 그린다
import { STAMP } from './stamp.js';

const MOST = 1500, wrap = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = mode => open().then(db => db.transaction('art', mode).objectStore('art'));
let box = null, count = 0; const open = () => box ||= (async () => {
  const ask = indexedDB.open('cardgame-art', 1); ask.onupgradeneeded = () => ask.result.createObjectStore('art'); const db = await wrap(ask), art = db.transaction('art', 'readwrite').objectStore('art');
  if (await wrap(art.get('stamp')) !== STAMP) { await wrap(art.clear()); await wrap(art.put(STAMP, 'stamp')); } count = await wrap(art.count()); return db;
})();
export const recall = id => Promise.race([seek(id), new Promise(r => setTimeout(r, 2500, null))]); // 간직한 그림. 없거나 오래 걸리면 null
async function seek(id) {
  try { const b = await wrap((await store('readonly')).get(id)); return b ? await createImageBitmap(b) : null; } catch { return null; }
}
const line = []; let busy = false;
export function remember(id, canvas) { line.push([id, canvas]); if (!busy) { busy = true; setTimeout(save, 400); } }
async function save() { // 화면이 바쁘지 않게 하나씩 간직한다
  while (line.length) { const [id, k] = line.shift(); try { const b = await new Promise(r => k.toBlob(r, 'image/webp', .9)); if (!b) continue; const art = await store('readwrite'); if (++count > MOST) { await wrap(art.clear()); await wrap(art.put(STAMP, 'stamp')); count = 1; } await wrap(art.put(b, id)); } catch { line.length = 0; } await new Promise(r => setTimeout(r, 60)); }
  busy = false;
}
