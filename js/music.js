// 배경 음악. 2~3분짜리 곡 여러 개를 차례로 돌려 가며 들려준다. 곡은 작업/music/songs.py가 직접 연주해 만든 것(남의 곡이 아님)
// 브라우저는 처음 한 번 누르기 전까지 소리를 막으므로, 그때까지 기다렸다가 시작한다
const LISTS = { // 평소(로비·내 카드·카드 뽑기)에 도는 곡과 대전에서 도는 곡
  walk: [['s1', '구름 위의 산책'], ['s2', '통통 튀는 엽전'], ['s3', '달빛 내린 강가'], ['s4', '장터 가는 길'], ['s5', '기와 위의 봄비'], ['s6', '별 헤는 서당']],
  battle: [['s7', '몰아치는 북소리'], ['s8', '한산 앞바다'], ['s9', '마지막 한 장'], ['s10', '성벽 위의 깃발']]
};
export const LOUD = [['off', '끔', 0], ['soft', '작게', .2], ['mid', '보통', .42], ['loud', '크게', .75]];
export function createMusic(level, last = {}, change = () => {}) { // last: 목록마다 마지막으로 들은 곡, change: 곡이 바뀔 때 알림
  let A = null, out = null, volume = 0, want = '', now = null, turn = 0, single = null, timer = 0; const kept = new Map();
  const load = name => { // 긴 곡은 풀면 크므로 지금 곡과 다음 곡만 남긴다
    if (!kept.has(name)) kept.set(name, import(`./music/${name}.js`).then(m => { const s = atob(m.default), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new OfflineAudioContext(2, 1, 32000).decodeAudioData(b.buffer); }).catch(e => { kept.delete(name); throw e; }));
    const got = kept.get(name); kept.delete(name); kept.set(name, got); const long = [...kept.keys()].filter(k => k[0] === 's'); if (long.length > 2) kept.delete(long[0]); return got;
  };
  const follow = list => { const l = LISTS[list]; return l[(l.findIndex(x => x[0] === last[list]) + 1) % l.length]; };
  const start = buffer => { const g = A.createGain(), s = A.createBufferSource(); s.buffer = buffer; s.connect(g).connect(out); s.start(); return { g, s }; };
  const fade = (x, to, sec) => { const t = A.currentTime; x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(to, t + sec); if (!to) x.s.stop(t + sec + .05); };
  const drop = sec => { clearTimeout(timer); if (now) { const x = now; now = null; x.s.onended = null; fade(x, 0, sec); change(); } };
  async function go() {
    if (!A || A.state !== 'running' || !volume || now?.list === want) return; const id = ++turn, list = want; drop(1); if (!list) return;
    const [key, title] = follow(list);
    try {
      const b = await load(key); if (id !== turn || list !== want || !volume) return; now = { list, key, title, ...start(b) }; last[list] = key; change(last);
      now.g.gain.value = 0; fade(now, 1, list === 'battle' ? .3 : .8);
      now.s.onended = () => { now = null; go(); }; // 곡이 끝나면 다음 곡
      timer = setTimeout(() => load(follow(list)[0]).catch(() => {}), Math.max(0, b.duration - 25) * 1000); // 다음 곡은 끝나기 조금 전에 미리 받는다
    } catch { if (id === turn) { last[list] = key; timer = setTimeout(go, 20000); } /* 소리를 못 읽어도 게임은 계속하고, 조금 뒤 다음 곡을 불러 본다 */ }
  }
  const awake = async () => { if (!volume || document.hidden) return; try { if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = volume; out.connect(A.destination); A.onstatechange = go; } if (A.state !== 'running') await A.resume(); if (!now) go(); } catch { /* 소리를 못 쓰는 기기 */ } };
  let asked = false; const touch = () => { if (A?.state === 'running' && (now || asked)) return; asked = true; awake().finally(() => { asked = A?.state === 'running'; }); };
  for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, touch, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) A?.suspend().catch(() => {}); else awake(); }); // 다른 앱으로 가면 멈춘다
  const music = {
    get key() { return now?.key || ''; }, get title() { return now?.title || ''; }, get state() { return A?.state || 'none'; }, node: () => [A, out, now],
    scene(name) { if (name === want) return; want = name; if (single) { if (name) fade(single, 0, .4); single = null; } go(); },
    next() { if (!A || !volume) return; const l = want; drop(.4); want = ''; music.scene(l); },
    async once(name) { want = ''; go(); if (!A || !volume) return; try { const id = turn, b = await load(name); if (id !== turn || want) return; single = start(b); } catch { /* 위와 같다 */ } }, // 이겼을 때와 졌을 때 한 번만
    set(key) { volume = (LOUD.find(l => l[0] === key) || LOUD[2])[2]; if (out) out.gain.setTargetAtTime(volume, A.currentTime, .08); if (!volume) { turn++; if (A) drop(.3); } else if (A) awake(); }
  };
  music.set(level); return music;
}
