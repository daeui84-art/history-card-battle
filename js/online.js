// 두 기기로 하는 대전의 연결. 같은 게임 주소를 연 기기끼리 자기 상태(presence)를 주고받는다.
// 상태는 가끔 건너뛰어 도착하므로, 상대가 받았다고 알려 줄 때까지 보낼 말을 상태 안에 계속 넣어 둔다
import { STAMP } from './stamp.js';

const rand = () => Math.floor(Math.random() * 2 ** 31), text = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const goodDeck = (l, size) => Array.isArray(l) && (l.length === 60 || l.length === 30) && l.every(i => Number.isInteger(i) && i >= 0 && i < size);
export const seeded = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // 두 기기에서 똑같이 나오는 무작위 수

export function createOnline(cards) { // cards: 카드가 모두 몇 장인지
  let room = null, opening = null, state = null, watch = null, link = null; const put = s => { state = s; return room?.presence({ duel: s }).catch(() => {}); };
  const others = () => room ? room.peers().filter(p => !p.sameTab && p.kind !== 'agent') : [], me = () => room?.peers().find(p => p.sameTab)?.peer, duelOf = p => p?.presence?.duel && typeof p.presence.duel === 'object' ? p.presence.duel : null;
  const rooms = () => others().map(p => ({ peer: p.peer, d: duelOf(p) })).filter(({ d }) => d?.st === 'open').map(({ peer, d }) => ({ peer, name: text(d.n, 8) || '친구', old: d.v !== STAMP, of: d.of === 30 ? 30 : 60 }));
  function look() { link?.look(); watch?.(); }
  async function connect() { // 이을 수 없는 화면이면 false. window.makeRoom은 HTML 파일로 묶은 게임에만 있다
    if (room) return true; opening ||= (async () => { const r = window.makeRoom ? await window.makeRoom() : await window.claude?.use?.('room').catch?.(() => null); if (!r) return false; room = r; r.onPeers(look, () => { room = null; opening = null; link?.dead(); watch?.(); }); r.onConnection(look); return true; })().catch(() => false);
    const ok = await Promise.race([opening, new Promise(f => setTimeout(f, 20000, false))]); if (!ok && !room) opening = null; return ok;
  }
  function stop() { watch = null; if (link) { link.close(); link = null; } else if (state) put(null); room?.quit?.(); }

  // 방을 열고 들어오는 사람을 기다린다. 돌려주는 값은 { link, side, seed, name, deck }
  const host = (name, deck) => new Promise(done => {
    if (!room.coded) stop(); put({ st: 'open', n: name, v: STAMP, of: deck.length }); watch = () => {
      const p = others().find(p => { const d = duelOf(p); return d?.st === 'join' && d.to === me() && d.v === STAMP && goodDeck(d.deck, cards) && d.deck.length === deck.length; }); if (!p) return; watch = null;
      const d = duelOf(p), sid = rand(), seed = rand(); link = tie(p.peer, sid, { st: 'play', to: p.peer, sid, seed, n: name, deck }); done({ link, side: 0, seed, name: text(d.n, 8) || '친구', deck: d.deck }); }; watch(); });
  // 열린 방에 들어간다. 다른 사람이 먼저 들어갔거나 방이 사라지면 null
  const join = (peer, name, deck) => new Promise(done => {
    if (!room.coded) stop(); put({ st: 'join', to: peer, n: name, deck, v: STAMP }); watch = () => {
      const d = duelOf(others().find(p => p.peer === peer)); if (d?.st === 'open') return; watch = null;
      if (d?.st !== 'play' || d.to !== me() || !goodDeck(d.deck, cards) || !Number.isInteger(d.sid) || !Number.isInteger(d.seed)) { put(null); return done(null); }
      link = tie(peer, d.sid, { st: 'play', to: peer, sid: d.sid }); done({ link, side: 1, seed: d.seed, name: text(d.n, 8) || '친구', deck: d.deck }); }; watch(); });

  function tie(peer, sid, base) { // 짝이 된 두 기기 사이의 길. 보낸 차례대로 빠짐없이 도착한다
    let sent = 0, got = 0, wait = [], inbox = [], taker = null, status = 'on', timer = 0, met = false; const flush = () => { const q = []; let size = 0; for (const m of wait) { size += JSON.stringify(m).length; if (size > 2400) break; q.push(m); } put({ ...base, q, a: got }); };
    const tell = s => { if (status === s || status === 'gone') return; status = s; l.onstatus?.(s); }, give = () => { if (taker && inbox.length) { const f = taker; taker = null; f(inbox.shift()); } };
    const l = {
      get status() { return status; }, onstatus: null, send(m) { wait.push([++sent, m]); flush(); }, take(f) { taker = f; give(); }, drop() { taker = null; }, clear() { inbox = []; taker = null; },
      look() {
        if (status === 'gone' || !room) return; const p = others().find(p => p.peer === peer), d = duelOf(p), off = !room.connected();
        if (!p || off) { timer ||= setTimeout(() => { timer = 0; const back = others().some(p => p.peer === peer); if (!room?.connected()) tell('off'); else if (!back) tell('lost'); }, 2500); return; }
        clearTimeout(timer); timer = 0; if (d?.st === 'play' && d.sid === sid) met = true; else { if (met || d?.st !== 'join') tell('gone'); return; } // 상대가 그만두었다
        tell('on'); let news = false; for (const m of Array.isArray(d.q) ? d.q : []) if (Array.isArray(m) && m[0] === got + 1) { got++; inbox.push(m[1]); news = true; }
        const n = wait.length; wait = wait.filter(m => !(m[0] <= d.a)); if (news || wait.length !== n) flush(); give();
      },
      dead() { tell('off'); }, close() { clearTimeout(timer); status = 'gone'; l.onstatus = taker = null; if (link === l) link = null; put({ st: 'bye' }); if (room?.coded) room.quit(); }
    }; flush(); setTimeout(look); return l;
  }
  return { connect, rooms, host, join, stop, get coded() { return room?.coded ? room : null; }, set onrooms(f) { watch = f; f?.(); }, get link() { return link; } };
}
