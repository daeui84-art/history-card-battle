// 인터넷 사이트로 연 게임의 온라인: 랜덤 대전, 모두가 보는 방, 비밀 방, 관전.
// 우리 서버는 없다. PeerJS 공개 서버는 기기끼리 서로를 찾아 줄 때만 쓰고, 그 뒤에는 기기끼리 직접 이야기한다.
// 방: 방장의 기기에 모두가 이어지고, 방장이 두 사람의 수를 차례대로 적은 기록(log)을 모두에게 돌린다. 늦게 온 사람도 기록을 처음부터 따라 하면 같은 판이 된다.
// 광장: 방 목록과 랜덤 대전 줄을 맡는 자리. 정해진 이름을 먼저 얻은 기기가 맡고, 그 기기가 나가면 다른 기기가 이어받는다
import { STAMP } from './stamp.js';

const VER = window.BUILD || STAMP, PRE = 'history-card-battle-', PLAZA = [0, 1, 2].map(n => `${PRE}plaza-${n}`), GRACE = window.HALL_GRACE || 45000, ANSWER = 12000; export const MAX = 8;
const rand = () => Math.floor(Math.random() * 2 ** 31), tag = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join(''), text = (v, n) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '', wait = ms => new Promise(r => setTimeout(r, ms)), obj = m => m && typeof m === 'object';

export function createHall(cards) {
  const Peer = window.PeerJS, option = window.PEER_SERVER || {}, uid = tag(), key = tag(), lines = new Set(); let self = null, opening = null, mine = { name: '', deck: [], deckName: '' };
  const goodDeck = l => Array.isArray(l) && (l.length === 60 || l.length === 30) && l.every(i => Number.isInteger(i) && i >= 0 && i < cards), good = m => m.v === VER && goodDeck(m.deck);
  const api = { room: null, link: null, rooms: [], waiting: 0, queued: 0, onroom() {}, onlist() {}, onstart() {}, onclose() {}, onmatch() {}, onqueue() {}, uid };

  /* ---------- 기기 사이의 길 ---------- */
  function peer(id) { // 찾아 주는 서버에 이름을 알린다. 이름이 이미 쓰이고 있으면 'taken'
    return new Promise((ok, no) => { const p = id ? new Peer(id, option) : new Peer(option); let up = false; const late = setTimeout(() => { p.destroy(); no(new Error('timeout')); }, 15000);
      p.on('open', () => { clearTimeout(late); up = true; ok(p); }); p.on('error', e => { if (up) return; clearTimeout(late); p.destroy(); e.type === 'unavailable-id' ? ok('taken') : no(e); });
      p.on('disconnected', () => { if (up && !p.destroyed) setTimeout(() => again(p), 2000); }); });
  }
  const again = p => { if (p && !p.destroyed && p.disconnected) try { p.reconnect(); } catch { /* 다음에 다시 */ } };
  const ensure = () => self && !self.destroyed ? (again(self), Promise.resolve(self)) : opening ||= peer().then(p => { p.on('connection', c => guest(c, true)); return self = p; }).finally(() => { opening = null; });
  function dial(id, ms = 9000) { // 'none'은 그런 이름의 기기가 없음, null은 이어지지 않음
    return new Promise(ok => { const p = self, c = p.disconnected ? null : p.connect(id, { reliable: true }); if (!c) return ok(null); let done = false; const l = line(c), end = v => { if (done) return; done = true; clearTimeout(t); p.off('error', bad); if (v !== l) l.close(); ok(v); }, bad = e => { if (e.type === 'peer-unavailable' && String(e.message).endsWith(id)) end('none'); }, t = setTimeout(() => end(null), ms); p.on('error', bad); c.on('open', () => end(l)); c.on('error', () => end(null)); });
  }
  let beat = 0; function line(c) { // 길 하나. 4초마다 서로 살아 있는지 확인하고, 한동안 조용하면 끊긴 것으로 본다
    const l = { seen: Date.now(), shut: false, onmsg: null, onclose: null, send(m) { try { if (c.open) c.send(m); } catch (e) { console.error(e); } }, close() { if (l.shut) return; l.shut = true; lines.delete(l); setTimeout(() => c.close(), 400); l.onclose?.(); } }; lines.add(l);
    c.on('data', m => { l.seen = Date.now(); if (!obj(m) || l.shut) return; if (m.t === 'ping') return l.send({ t: 'pong' }); if (m.t !== 'pong') l.onmsg?.(m); }); c.on('close', l.close); c.on('error', l.close);
    beat ||= setInterval(() => { for (const l of [...lines]) Date.now() - l.seen > 14000 ? l.close() : l.send({ t: 'ping' }); }, 4000); return l;
  }
  function pipe() { // 내 기기 안에서 이어진 길 한 쌍: 내가 광장을 맡았을 때 쓴다
    const mk = () => ({ shut: false, send(m) { const o = this.other; setTimeout(() => { if (!o.shut) o.onmsg?.(m); }); }, close() { if (this.shut) return; this.shut = true; this.onclose?.(); this.other.close(); } }), a = mk(), b = mk(); a.other = b; b.other = a; return [a, b];
  }
  const wake = () => { if (document.visibilityState === 'visible') [self, K?.p, H?.p].forEach(again); }; document.addEventListener('visibilitychange', wake); addEventListener('online', wake);
  addEventListener('pagehide', e => { if (e.persisted) return; leave(); [self, K?.p, H?.p].forEach(p => p?.destroy()); });

  /* ---------- 대전 한 판의 길 ---------- */
  function tie(sid, side, foe, up) { // side가 -1이면 관전. take(f, s)는 s번 사람이 한 일을 차례대로 하나씩 받는다
    const queue = [[], []], takers = [null, null]; let got = 0, sent = 0, owed = [], status = 'on'; const give = () => { for (const s of [0, 1]) if (takers[s] && queue[s].length) { const f = takers[s]; takers[s] = null; f(queue[s].shift()); } };
    const tell = s => { if (status === s || status === 'gone') return; status = s; l.onstatus?.(s); }, l = {
      sid, side, foe, why: '', lose: -1, onstatus: null, get status() { return status; }, get behind() { return queue[0].length + queue[1].length; }, get got() { return got; }, tell,
      send(m) { if (side < 0 || status === 'gone') return; const o = { t: 'm', sid, k: sent++, m }; owed.push(o); up(o); }, take(f, s = 1 - side) { takers[s] = f; give(); }, drop() { takers.fill(null); }, clear() { queue[0] = []; queue[1] = []; takers.fill(null); },
      feed(n, list) { if (!Array.isArray(list)) return; list.forEach((e, i) => { if (n + i !== got || !Array.isArray(e)) return; got++; if (e[0] === side) owed.shift(); else queue[e[0] ? 1 : 0].push(e[1]); }); give(); },
      resend() { owed.forEach(up); }, done() { up({ t: 'done', sid }); }, gone(why, lose = -1) { l.why = why; l.lose = lose; tell('gone'); }, close() { l.onstatus = null; takers.fill(null); if (status !== 'gone') up({ t: 'quit', sid }); status = 'gone'; if (api.link === l) api.link = null; }
    }; return l;
  }
  function begin(g, up) { // g: { sid, seed, names, decks, ids, log }
    const side = g.ids.indexOf(uid), l = api.link = tie(g.sid, side, g.ids[1 - side], up); l.feed(0, g.log); api.onstart({ link: l, side, seed: g.seed, names: g.names, decks: g.decks, match: api.room.match }); feel();
  }
  const feel = () => { const l = api.link, r = api.room; if (!l || !r) return; if (l.side < 0) return l.tell('on'); const p = r.people.find(p => p.id === l.foe); l.tell(p?.away ? 'lost' : 'on'); }; // 상대가 이어져 있는지

  /* ---------- 내가 방장일 때 ---------- */
  let H = null; const share = m => { for (const p of H.people) p.line?.send(m); };
  function view() { // 모두가 보는 방의 모습
    const r = { code: H.code, open: H.open, match: H.match, host: uid, seats: [...H.seats], playing: !!H.game && !H.game.over, people: H.people.map(p => ({ id: p.id, name: p.name, deckName: p.deckName, of: p.deck.length, away: !!p.away })) }; return r;
  }
  function publish(fill) { if (!H) return; if (fill) seat(); share({ t: 'room', r: view() }); api.room = view(); feel(); api.onroom(); announce(); }
  const seat = () => { const has = id => H.people.some(p => p.id === id); H.seats = H.seats.map(id => has(id) ? id : null); for (const p of H.people) { if (H.seats.includes(p.id) || H.off.has(p.id)) continue; const k = H.seats.indexOf(null); if (k >= 0) H.seats[k] = p.id; } }; // 빈자리는 온 차례대로 채운다
  const me = () => ({ id: uid, key, name: mine.name, deck: mine.deck, deckName: mine.deckName, line: null });
  async function host(open) { // 방을 연다. 방 번호를 돌려준다
    leave(); const turn = visit; for (let k = 0; k < 8; k++) { const code = String(Math.floor(1e5 + Math.random() * 9e5)), p = await peer(PRE + code); if (p === 'taken') continue; if (turn !== visit) { p.destroy(); return ''; } H = { code, open, match: false, p, people: [me()], seats: [uid, null], off: new Set(), ban: new Set(), game: null }; p.on('connection', c => guest(c, false)); publish(true); if (open) plaza(); return code; } throw new Error('busy');
  }
  function guest(c, direct) { // 새로 이어진 사람. direct: 방 번호가 아니라 내 기기로 바로 온 사람(랜덤 대전 상대)
    const l = line(c); let who = null; const no = why => { l.send({ t: 'bye', why }); setTimeout(l.close, 300); }, late = setTimeout(l.close, 15000);
    l.onmsg = m => {
      if (who) return heard(who, m); if (m.t !== 'hi') return l.close(); clearTimeout(late); if (!H || direct !== H.match || direct && m.tag !== H.tag) return no('none'); if (m.v !== VER) return no('old'); if (!goodDeck(m.deck) || typeof m.id !== 'string' || typeof m.key !== 'string' || m.id.length > 20 || m.id === uid) return no('none');
      let p = H.people.find(p => p.id === m.id); if (p ? p.key !== m.key : H.ban.has(m.id)) return no('out'); if (!p) { if (H.people.length >= (H.match ? 2 : MAX)) return no('full'); p = { id: m.id, key: m.key }; H.people.push(p); }
      const old = p.line; p.line = l; p.name = text(m.name, 8) || '친구'; p.deck = m.deck; p.deckName = text(m.deckName, 20); p.away = 0; clearTimeout(p.out); who = p; if (old && old !== l) old.close(); publish(true);
      const g = H.game; if (g && m.sid === g.sid) l.send({ t: 'log', sid: g.sid, n: m.got | 0, e: g.log.slice(m.got | 0) }); else if (g && !g.over) l.send({ t: 'start', g: pack(g) }); if (H.match) met();
    };
    l.onclose = () => { clearTimeout(late); const p = who; if (!H || !p || p.line !== l) return; p.line = null; p.away = Date.now(); clearTimeout(p.out); p.out = setTimeout(() => remove(p), GRACE); publish(); };
  }
  function remove(p) { if (!H || !H.people.includes(p)) return; clearTimeout(p.out); H.people = H.people.filter(q => q !== p); H.off.delete(p.id); forfeit(p.id); p.line?.close(); p.line = null; if (H.match) return dropMatch(); publish(true); }
  const forfeit = id => { const g = H?.game, s = g ? g.ids.indexOf(id) : -1; if (s < 0) return; const over = g.over; H.game = null; share({ t: 'end', sid: g.sid, lose: over ? -1 : s, why: 'left' }); if (api.link?.sid === g.sid) api.link.gone('left', over ? -1 : s); publish(); };
  function heard(p, m) { // 방에 있는 사람이 한 말
    const g = H?.game, on = g && m.sid === g.sid; if (!H) return;
    if (m.t === 'm') { const s = on ? g.ids.indexOf(p.id) : -1; if (s < 0 || m.k !== g.count[s] || !Array.isArray(m.m) || JSON.stringify(m.m).length > 6000 || g.log.length > 6000) return; g.count[s]++; const e = [s, m.m], n = g.log.push(e) - 1; if (m.m[0] === 'again') g.over = false; share({ t: 'log', sid: g.sid, n, e: [e] }); if (api.link?.sid === g.sid) api.link.feed(n, [e]); }
    else if (m.t === 'done') { if (on && g.ids.includes(p.id) && !g.over) { g.over = true; publish(); } }
    else if (m.t === 'quit') { if (on) forfeit(p.id); }
    else if (m.t === 'deck') { if (goodDeck(m.deck)) { p.deck = m.deck; p.deckName = text(m.deckName, 20); publish(); } }
    else if (m.t === 'yes') { p.yes = true; bothYes(); }
    else if (m.t === 'leave') remove(p);
  }
  const pack = g => ({ sid: g.sid, seed: g.seed, names: g.names, decks: g.decks, ids: g.ids, log: g.log });
  function start() { // 방장이 고른 두 사람의 판을 연다
    const two = H?.seats.map(id => H.people.find(p => p.id === id)); if (!two || two.some(p => !p || p.away) || two[0].deck.length !== two[1].deck.length || H.game && !H.game.over) return false; const names = two.map(p => p.name); if (names[0] === names[1]) names[1] += ' 2';
    const g = H.game = { sid: rand(), seed: rand(), names, decks: two.map(p => p.deck), ids: two.map(p => p.id), log: [], count: [0, 0], over: false }; share({ t: 'start', g: pack(g) }); publish(); begin(g, m => H && heard(H.people[0], m)); return true;
  }
  function choose(id) { // 싸울 사람을 고르거나 뺀다
    if (!H || H.game && !H.game.over) return; const k = H.seats.indexOf(id); if (k >= 0) { H.seats[k] = null; H.off.add(id); } else { H.off.delete(id); const e = H.seats.indexOf(null); if (e < 0) { H.off.add(H.seats[1]); H.seats[1] = id; } else H.seats[e] = id; } publish();
  }
  const kick = id => { const p = H?.people.find(p => p.id === id); if (!p || id === uid) return; H.ban.add(id); p.line?.send({ t: 'bye', why: 'out' }); remove(p); };

  /* ---------- 다른 사람의 방에 있을 때 ---------- */
  let G = null, visit = 0; const up = m => G?.line?.send(m);
  // to: 이을 기기의 이름. 돌려주는 값은 'ok', 'none', 'full', 'out', 'old', 'fail'
  async function join(to, more = {}) { try { await ensure(); } catch { return 'fail'; } if (G?.to !== to) { leave(); G = { to, more, line: null }; } const g = G, r = await knock(g); if (r !== 'ok' && G === g && !api.room) G = null; return G === g || r !== 'ok' ? r : 'fail'; }
  async function knock(g) {
    const l = await dial(g.to); if (G !== g) { if (l?.send) l.close(); return 'fail'; } if (!l || l === 'none') return l || 'fail'; g.line = l; const k = api.link;
    return new Promise(ok => { const late = setTimeout(() => { l.close(); ok('fail'); }, 9000); let bye = ''; l.onclose = () => { clearTimeout(late); ok(bye || 'fail'); if (G !== g || g.line !== l) return; g.line = null; if (api.room) bye ? lost(bye) : back(g); };
      l.onmsg = m => { if (G !== g) return;
        if (m.t === 'room' && obj(m.r) && Array.isArray(m.r.people)) { const first = !api.room; api.room = clean(m.r); clearTimeout(late); ok('ok'); if (api.link && first === false) feel(); api.onroom(); if (first) announce(); }
        else if (m.t === 'bye') { bye = ['old', 'full', 'out', 'closed'].includes(m.why) ? m.why : 'none'; l.close(); }
        else if (m.t === 'start' && obj(m.g) && api.room) { const g = m.g; if (!Array.isArray(g.decks) || g.decks.length !== 2 || !g.decks.every(goodDeck) || g.decks[0].length !== g.decks[1].length || !Number.isInteger(g.sid) || !Number.isInteger(g.seed) || !Array.isArray(g.ids) || !Array.isArray(g.names) || api.link?.sid === g.sid) return; g.names = g.names.map(n => text(n, 10) || '친구'); begin(g, up); }
        else if (m.t === 'log' && api.link?.sid === m.sid) api.link.feed(m.n, m.e);
        else if (m.t === 'end' && api.link?.sid === m.sid) api.link.gone('left', m.lose);
        else if (m.t === 'go') g.more.go?.(); };
      l.send({ t: 'hi', id: uid, key, v: VER, name: mine.name, deck: mine.deck, deckName: mine.deckName, tag: g.more.tag, sid: k?.sid, got: k?.got }); setTimeout(() => k?.sid && api.link === k && k.resend(), 0); });
  }
  const clean = r => ({ code: text(r.code, 8), open: !!r.open, match: !!r.match, host: r.host, seats: Array.isArray(r.seats) ? r.seats.slice(0, 2) : [], playing: !!r.playing, people: r.people.slice(0, MAX).filter(obj).map(p => ({ id: p.id, name: text(p.name, 8) || '친구', deckName: text(p.deckName, 20), of: p.of === 30 ? 30 : 60, away: !!p.away })) });
  async function back(g) { // 끊기면 다시 잇는다
    api.link?.tell('cut'); for (const end = Date.now() + GRACE; G === g && Date.now() < end;) { const r = await ensure().then(() => knock(g), () => 'fail'); if (G !== g || r === 'ok') return; if (r === 'out' || r === 'full' || r === 'old') return lost(r); await wait(2000); } if (G === g) lost('lost');
  }
  function lost(why) { const l = api.link, foe = l && l.side >= 0 && api.room?.host === l.foe; G = null; api.room = null; l?.gone(foe ? 'left' : 'room', foe ? 1 - l.side : -1); announce(); api.onclose(why); }
  function leave() { // 방에서 나간다. 방장이면 방이 닫힌다
    visit++; const g = G, h = H; G = H = null; api.room = null; if (g) { g.line?.send({ t: 'leave' }); g.line?.close(); } if (h) { for (const p of h.people) { clearTimeout(p.out); p.line?.send({ t: 'bye', why: 'closed' }); p.line?.close(); } const q = h.p; if (q) setTimeout(() => q.destroy(), 500); } if (api.link) api.link.gone('room'); announce();
  }
  function use(name, deck, deckName) { mine = { name, deck, deckName }; if (H) { Object.assign(H.people[0], mine); publish(); } else if (G) up({ t: 'deck', deck, deckName }); }

  /* ---------- 광장: 방 목록과 랜덤 대전 줄 ---------- */
  let K = null, shops = new Map(), busy = false, looking = false, want = false, skip = [], pair = null, scan = 0; const need = () => looking || want || !!(H?.open);
  const announce = () => { const m = { t: 'here', v: want && !H?.open && mine.deck.length === 30 ? VER + '-30' : VER, /* 랜덤 대전은 버전이 같은 사람끼리 짝짓는다. 30장 덱은 30장 덱끼리 */ peer: self?.id, want, look: looking, skip, room: H?.open ? { code: H.code, name: mine.name, n: H.people.length, playing: !!H.game && !H.game.over } : null }; for (const l of shops.values()) l.send(m); if (need() && !shops.size) plaza(); };
  function visitShop(n, l) { shops.set(n, l); l.rooms = []; l.wait = 0; l.onclose = () => { if (shops.get(n) !== l) return; shops.delete(n); merge(); if (need()) setTimeout(plaza, 300); }; l.onmsg = m => { if (m.t === 'list' && Array.isArray(m.rooms)) { l.rooms = m.rooms.slice(0, 60).filter(r => obj(r) && /^\d{6}$/.test(r.code)).map(r => ({ code: r.code, name: text(r.name, 8) || '친구', n: r.n | 0, playing: !!r.playing, old: r.v !== VER })); l.wait = m.wait | 0; merge(); } else if (m.t === 'match') matched(m); }; }
  const merge = () => { const all = new Map(); let w = 0; for (const l of shops.values()) { for (const r of l.rooms) if (r.code !== H?.code) all.set(r.code, r); w = Math.max(w, l.wait); } api.rooms = [...all.values()]; api.waiting = w; api.onlist(); };
  async function plaza() { // 광장을 찾아가고, 아무도 맡지 않았으면 내가 맡는다
    if (busy) return; busy = true; clearTimeout(scan); try { for (let round = 0; need() && round < 6; round++) { await ensure(); const found = await Promise.all(PLAZA.map((id, n) => K?.n === n || shops.has(n) ? 'here' : dial(id, 7000))); found.forEach((l, n) => { if (l?.send) visitShop(n, l); }); if (shops.size) break;
      const n = found.indexOf('none'); if (n < 0) { await wait(1500); continue; } const p = await peer(PLAZA[n]); if (p === 'taken') { await wait(400); continue; } keep(p, n); break; } api.down = false; } catch (e) { api.down = true; } finally { busy = false; }
    announce(); merge(); if (need()) scan = setTimeout(plaza, shops.size ? 25000 : 5000);
  }
  function keep(p, n) { // 광장을 맡는다. 창을 닫을 때까지 맡는다
    K = { p, n, folk: new Map() }; const enter = l => { K.folk.set(l, { want: false }); l.onclose = () => { K.folk.delete(l); tidy(); }; l.onmsg = m => { if (m.t !== 'here') return; const r = m.room, was = K.folk.get(l); K.folk.set(l, { v: text(m.v, 40), peer: text(m.peer, 60), want: !!m.want, look: !!m.look, at: m.want && was?.want ? was.at : Date.now(), skip: Array.isArray(m.skip) ? m.skip.slice(-20) : [], room: obj(r) && /^\d{6}$/.test(r.code) ? { code: r.code, name: text(r.name, 8), n: r.n | 0, playing: !!r.playing, v: text(m.v, 40) } : null }); tidy(); }; };
    p.on('connection', c => { const l = line(c); enter(l); }); p.on('close', () => { if (K?.p === p) K = null; }); const [a, b] = pipe(); enter(a); visitShop(n, b);
  }
  let due = 0; function tidy() { // 줄 선 사람을 둘씩 짝짓고 목록을 돌린다
    const line2 = [...K.folk].filter(([, d]) => d.want && d.peer).sort((a, b) => a[1].at - b[1].at); while (line2.length) { const [l, d] = line2.shift(), k = line2.findIndex(([, e]) => e.v === d.v && e.peer !== d.peer && !e.skip.includes(d.peer) && !d.skip.includes(e.peer)); if (k < 0) continue; const [[m, e]] = line2.splice(k, 1), t = tag(); d.want = e.want = false; l.send({ t: 'match', tag: t, host: true, peer: e.peer }); m.send({ t: 'match', tag: t, host: false, peer: d.peer }); }
    due ||= setTimeout(() => { due = 0; if (!K) return; const all = [...K.folk], m = { t: 'list', rooms: all.map(([, d]) => d.room).filter(Boolean), wait: all.filter(([, d]) => d.want).length }; for (const [l, d] of all) if (d.look || d.want) l.send(m); }, 250);
  }

  /* ---------- 랜덤 대전 ---------- */
  function queue(on) { const was = want; want = on; if (on && !was) { api.queued = Date.now(); skip = []; } if (!on) { api.queued = 0; if (pair) { const p = pair; pair = null; clearTimeout(p.late); if (api.room?.match || H?.match || G?.to === p.peer) leave(); } } api.onqueue(); announce(); if (on) plaza(); }
  async function matched(m) { // 짝이 정해졌다. 먼저 두 기기를 잇고, 이어지면 수락을 묻는다
    if (!want || pair || api.room) { announce(); return; } want = false; const p = pair = { peer: m.peer, tag: m.tag, yes: false, shown: false }; announce(); p.late = setTimeout(() => dropMatch(), 14000);
    if (m.host) { leave(); H = { code: '', open: false, match: true, tag: m.tag, p: null, people: [me()], seats: [uid, null], off: new Set(), ban: new Set(), game: null }; api.room = view(); return; }
    for (let k = 0; k < 4 && pair === p; k++) { const r = await join(m.peer, { tag: m.tag, go() { met(); } }); if (r === 'ok') return met(); await wait(700); } if (pair === p) dropMatch();
  }
  function met() { const p = pair; if (!p || p.shown) return; p.shown = true; clearTimeout(p.late); const foe = api.room?.people.find(q => q.id !== uid); p.late = setTimeout(() => dropMatch(), ANSWER + 1500); api.onmatch({ name: foe?.name || '친구', ms: ANSWER }); }
  function answer(yes) { const p = pair; if (!p?.shown) return; if (!yes) { queue(false); return; } p.yes = true; if (H) { H.people[0].yes = true; bothYes(); } else up({ t: 'yes' }); }
  const bothYes = () => { if (H?.match && !H.game && H.people.length === 2 && H.people.every(p => p.yes)) { H.seats = H.people.map(p => p.id); start(); } };
  function dropMatch() { // 짝이 깨졌다. 나는 수락했거나 아직 묻기 전이었으면 다시 줄을 선다
    const p = pair; if (!p) { if (H?.match) leave(); return; } pair = null; clearTimeout(p.late); const redo = p.yes || !p.shown; if (!p.shown) skip.push(p.peer); leave(); if (redo) { want = true; } else api.queued = 0; api.onmatch(null, redo); api.onqueue(); announce(); if (redo) plaza();
  }
  const begun = () => { if (pair) { clearTimeout(pair.late); pair = null; } api.queued = 0; api.onqueue(); };

  Object.defineProperty(api, 'keeping', { get: () => K?.n ?? -1 }); return Object.assign(api, { connect: () => ensure().then(() => true, () => false), host, join: code => join(PRE + code), leave, start, choose, kick, use, queue, answer, begun, cut() { G?.line?.close(); },  look(on) { looking = on; announce(); if (on) plaza(); } });
}
