// 온라인 화면: 랜덤 대전, 방 대전, 비밀 대전 고르기, 방 안, 상대를 찾았다는 창
import { createHall, MAX } from './hall.js';

const FAIL = '연결하지 못했어요. 인터넷이 되는지 확인하고 다시 해 보세요. 학교나 회사 인터넷은 막혀 있을 수 있어요.', WHY = { none: '그런 방이 없어요. 번호를 다시 확인해 주세요.', full: `방이 꽉 찼어요. 한 방에는 ${MAX}명까지 들어가요.`, out: '방장이 내보내서 들어갈 수 없어요.', old: '게임 버전이 서로 달라요. 모두 새로고침한 다음 다시 해 보세요.', fail: FAIL, closed: '방장이 방을 닫았어요.', lost: '방과 연결이 끊겼어요.' };
// deps: { cards, $, sfx, toast, nick(), deck(), decks(), listOf(deck), setDeck(id), busy(), begin(판) }
export function createHallView({ cards, $, sfx, toast, nick, deck, decks, listOf, setDeck, begin, home }) {
  const hall = createHall(cards), box = $('net-d'), list = $('net-l'), low = $('net-new'), pill = $('queue'), found = $('match-d'); let view = '', note = '', turn = 0, tick = 0, kept = '', quiet = false, solo = false; // solo: 랜덤 대전이었는지
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }, say = t => { $('net-m').textContent = t; $('net-m').hidden = !t; };
  const button = (text, fn, cls = '') => { const b = make('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }, tell = () => hall.use(nick(), listOf(deck()), deck().name);
  const title = (t, back) => { $('net-t').textContent = t; low.hidden = !back; low.textContent = back?.[0] || ''; low.onclick = back?.[1] || null; };
  const show = () => { if (!box.open) box.showModal(); }, here = v => box.open && view === v;
  const shut = () => { if (box.open) { quiet = true; box.close(); } // 닫혔다는 알림은 조금 뒤에 온다
    view = ''; hall.look(false); };
  box.addEventListener('close', () => { if (quiet) { quiet = false; return; } turn++; if (hall.room && !hall.room.match) { hall.leave(); toast('방에서 나왔어요.'); } view = ''; hall.look(false); });

  /* ---------- 고르기 ---------- */
  function menu(text = '') {
    view = 'menu'; kept = ''; note = text; title('온라인 대전'); say(text); list.className = 'kinds3'; const item = (name, line, fn) => { const b = button('', fn), s = make('small', '', line); b.append(make('b', '', name), s); return b; };
    list.replaceChildren(item('랜덤 대전', '상대를 저절로 찾아 줘요. 기다리는 동안 다른 것을 해도 돼요', search), item('방 대전', '열린 방에 들어가거나 방을 만들어요. 누구나 들어와요', openList), item('비밀 대전', '초대한 친구만 들어와요. 여럿이 들어와 구경할 수 있어요', secret)); show(); hall.look(true);
    if (hall.queued) { list.firstChild.querySelector('b').textContent = '랜덤 대전 찾는 중'; list.firstChild.disabled = true; } count();
  }
  const count = () => { if (view === 'menu' && !note) say(hall.waiting ? `지금 랜덤 대전을 기다리는 사람이 ${hall.waiting}명 있어요.` : ''); };
  function search() { tell(); shut(); hall.queue(true); toast((listOf(deck()).length === 30 ? '30장 빠른 대전 ' : '') + '상대를 찾고 있어요. 다른 화면에 가 있어도 상대가 잡히면 알려 줄게요.'); }
  function openList(text = '') {
    view = 'list'; kept = ''; note = typeof text === 'string' ? text : ''; title('방 대전', ['뒤로', () => menu()]); show(); hall.look(true); rooms();
  }
  function rooms() {
    if (!here('list')) return; const l = hall.rooms, k = JSON.stringify([l, hall.keeping, hall.down, note]); say(note || (l.length ? '들어갈 방을 고르거나 방을 만드세요.' : hall.down ? FAIL : '아직 열린 방이 없어요. 방을 만들면 모두의 목록에 보여요.')); if (k === kept) return; kept = k; list.className = '';
    list.replaceChildren(button('방 만들기', () => create(true), 'send'), ...l.map(r => { const b = button(`${r.name} 님의 방`, () => enter(r.code)), s = make('span', '', r.old ? '새로고침 필요' : r.n >= MAX ? '꽉 찼어요' : `${r.playing ? '대전 중, 구경하기' : '들어가기'} · ${r.n}/${MAX}명`); b.disabled = r.old || r.n >= MAX; b.append(s); return b; }));
  }
  function secret(text = '') {
    view = 'secret'; title('비밀 대전', ['뒤로', () => menu()]); say(typeof text === 'string' && text || '방을 만들어 친구에게 링크를 보내거나, 친구가 알려 준 방 번호를 넣으세요.'); hall.look(false); list.className = ''; const form = make('form', 'code'), i = make('input'), go = make('button', '', '들어가기'); i.inputMode = 'numeric'; i.maxLength = 7; i.placeholder = '방 번호 6자리'; i.setAttribute('aria-label', '방 번호 6자리'); i.autocomplete = 'off'; form.append(i, go);
    form.onsubmit = e => { e.preventDefault(); const n = i.value.replace(/\D/g, ''); if (n.length !== 6) return say('방 번호 여섯 자리를 넣어 주세요.'); enter(n); }; list.replaceChildren(button('비밀 방 만들기', () => create(false), 'send'), form); show();
  }
  const waiting = (t, back) => { view = 'wait'; const mine = ++turn; list.className = ''; list.replaceChildren(); say(t); title('온라인 대전', ['취소', () => { turn++; hall.leave(); back(); }]); show(); return () => turn === mine && box.open; };
  async function create(open) {
    hall.queue(false); tell(); const back = open ? openList : secret, ok = waiting('방을 만드는 중이에요', back); try { const n = await hall.host(open); if (n && ok()) room(); } catch { if (ok()) back(FAIL); }
  }
  async function enter(code, patient = false) { // patient: 초대 링크로 왔을 때. 방장이 메신저를 보느라 잠깐 끊겨 있을 수 있어 2분 동안 다시 찾는다
    hall.queue(false); tell(); const back = patient ? menu : view === 'secret' ? secret : openList, ok = waiting(patient ? '친구 방에 들어가는 중이에요' : '방에 들어가는 중이에요', back); let r;
    for (const end = Date.now() + (patient ? 120000 : 15000); ;) { r = await hall.join(code); if (!ok()) return; if (r === 'ok') return room(); if (r !== 'fail' && !(r === 'none' && patient) || Date.now() > end) break; if (patient) say('친구 방을 찾고 있어요. 친구가 게임 화면으로 돌아오면 이어져요.'); await new Promise(f => setTimeout(f, 2000)); if (!ok()) return; }
    hall.leave(); back(patient && r === 'none' ? '친구 방이 닫혀 있어요. 친구에게 새 초대 링크를 부탁해 주세요.' : WHY[r] || FAIL);
  }

  /* ---------- 방 안 ---------- */
  function room() { view = 'room'; kept = ''; note = ''; hall.look(false); show(); draw(); }
  function draw() {
    const r = hall.room; if (!r || r.match || view !== 'room') return; const k = JSON.stringify([r, deck().id, decks().length]); if (k === kept) return; kept = k; const boss = r.host === hall.uid, two = r.seats.map(id => r.people.find(p => p.id === id)), full = two.every(Boolean), odd = full && two[0].of !== two[1].of, watchers = r.people.filter(p => !r.seats.includes(p.id));
    title(r.open ? '방 대전' : '비밀 대전', ['방에서 나가기', () => { hall.leave(); r.open ? openList() : secret(); }]);
    say(odd && !r.playing ? '두 사람의 덱 장수가 달라요. 아래에서 60장끼리나 30장끼리로 맞춰 주세요.' : r.playing ? '대전하고 있어요. 끝나면 다음 판을 할 수 있어요.' : boss ? r.people.length < 2 ? r.open ? '사람을 기다리는 중이에요. 이 화면을 열어 두면 누구나 들어올 수 있어요.' : '친구에게 초대 링크를 보내고 이 화면을 열어 두세요.' : full ? '이름을 눌러 싸울 두 사람을 바꿀 수 있어요. 나머지는 구경해요.' : '싸울 두 사람을 고르세요.' : '방장이 싸울 두 사람을 고르면 시작해요. 나머지는 구경해요.');
    const top = make('div', 'roomtop'); top.append(make('span', '', `방 번호 ${r.code}`), button('초대 링크 보내기', () => invite(r.code)));
    const seats = make('div', 'seats'); seats.append(...two.flatMap((p, n) => { const s = make('div', p ? 'seat2' : 'seat2 none'); s.append(make('b', '', p?.name || '빈자리'), make('small', '', p ? `${p.deckName} · ${p.of}장` : '')); return n ? [make('i', '', '대'), s] : [s]; }));
    const folk = make('ul', 'folk'); folk.append(...r.people.map(p => { const li = make('li'), on = r.seats.includes(p.id), b = boss ? button('', () => hall.choose(p.id)) : make('span', 'who'); if (boss) { b.setAttribute('aria-pressed', on); b.disabled = r.playing; } b.append(make('b', '', p.name + (p.id === hall.uid ? ' (나)' : '')), make('small', '', [p.id === r.host && '방장', p.away ? '연결이 끊김' : on ? '대전' : '관전'].filter(Boolean).join(' · '))); li.append(b); if (boss && p.id !== hall.uid) { const x = button('내보내기', () => hall.kick(p.id), 'kick'); x.setAttribute('aria-label', `${p.name} 님 내보내기`); li.append(x); } return li; }));
    const pick = make('label', 'mydeck2', '내 덱'), sel = make('select'); sel.append(...[60, 30].map(of => { const g = make('optgroup'); g.label = of === 30 ? '30장 빠른 대전 덱' : '60장 덱'; g.append(...decks().filter(d => (d.of || 60) === of).map(d => { const o = make('option', '', of === 30 ? `${d.name} (30장)` : d.name); o.value = d.id; o.selected = d.id === deck().id; return o; })); return g; }).filter(g => g.children.length)); sel.onchange = () => { setDeck(sel.value); tell(); kept = ''; draw(); }; pick.append(sel);
    const out = [top, seats, folk, pick]; if (boss) { const b = button(watchers.length ? `대전 시작 (구경 ${watchers.length}명)` : '대전 시작', () => { if (!hall.start()) toast('싸울 두 사람이 모두 이어져 있어야 해요.'); }, 'send'); b.disabled = !full || odd || r.playing || two.some(p => p?.away); out.push(b); } const at = document.activeElement?.closest?.('.folk li'), n = at ? [...at.parentNode.children].indexOf(at) : -1; list.className = 'inroom'; list.replaceChildren(...out); if (n >= 0) folk.children[n]?.querySelector('button')?.focus();
  }
  async function invite(n) { // 휴대폰은 메신저를 고르는 창을 띄우고, 안 되면 주소를 복사한다
    const url = `${location.origin}${location.pathname}#room=${n}`, text = `${nick()} 님이 역사 카드 배틀에 초대했어요!`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ title: '역사 카드 배틀', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('초대 링크를 복사했어요. 친구에게 붙여 넣어 보내세요.'); } catch { const i = make('input', 'link'); i.readOnly = true; i.value = url; i.setAttribute('aria-label', '초대 링크'); list.querySelector('.link')?.remove(); list.append(i); i.focus(); i.select(); toast('아래 주소를 길게 눌러 복사해 주세요.'); }
  }

  /* ---------- 랜덤 대전 ---------- */
  function clock() { const on = !!hall.queued; pill.hidden = !on; clearInterval(tick); if (!on) return; const t = () => { const s = Math.floor((Date.now() - hall.queued) / 1000); $('queue-t').textContent = `상대 찾는 중 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; t(); tick = setInterval(t, 1000); }
  $('queue-x').onclick = () => hall.queue(false); let bar = 0; const name0 = document.title;
  const closeFound = () => { clearInterval(bar); document.title = name0; if (found.open) { found.sure = true; found.close(); } };
  hall.onmatch = (m, again) => {
    if (!m) { const was = found.open; closeFound(); if (was) toast(again ? '상대가 받지 않았어요. 다시 찾고 있어요.' : '대전을 받지 않아서 찾기를 멈췄어요.'); return; }
    $('match-a').textContent = nick(); $('match-b').textContent = m.name; $('match-m').textContent = '지금 바로 시작할까요?'; $('match-yes').hidden = $('match-no').hidden = false; $('match-yes').disabled = false; found.sure = false; if (!found.open) found.showModal(); $('match-yes').focus(); sfx(4); document.title = '상대를 찾았어요!'; if (document.hidden) navigator.vibrate?.([200, 100, 200]); const end = Date.now() + m.ms; clearInterval(bar); bar = setInterval(() => { const left = end - Date.now(); $('match-t').style.transform = `scaleX(${Math.max(0, left / m.ms)})`; if (left <= 0) clearInterval(bar); }, 100);
  };
  $('match-yes').onclick = () => { hall.answer(true); $('match-m').textContent = '상대가 받기를 기다리는 중이에요'; $('match-yes').hidden = $('match-no').hidden = true; }; const refuse = () => { closeFound(); hall.answer(false); }; $('match-no').onclick = refuse; found.addEventListener('cancel', e => { e.preventDefault(); if (!$('match-no').hidden) refuse(); });

  hall.onroom = () => { if (view === 'room') draw(); }; hall.onlist = () => { count(); rooms(); }; hall.onqueue = clock;
  hall.onclose = why => { if (view === 'room') menu(WHY[why] || WHY.closed); else if (!document.body.matches('.fighting')) toast(WHY[why] || WHY.closed); };
  hall.onstart = m => { solo = m.match; closeFound(); if (m.match) hall.begun(); shut(); begin(m); };
  return { hall, menu, enter, tell, close: shut,
    after() { // 대전 화면에서 나왔을 때
      const r = hall.room; if (solo) { if (r) hall.leave(); return home(); } r ? room() : menu('방이 닫혔어요.'); } };
}
