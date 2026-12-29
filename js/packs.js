// 카드팩 종류: 들어 있는 카드, 확률, 봉투 그림. 새 팩은 PACKS에 한 줄 더하면 된다
import { BASE, BASICS, CARDS, PRINTS, VERSION, BAD_VERSION, FINISH, FONT, drawFace, drawCreature } from './cards.js';
import { featOf } from './feats.js';

const NORMAL = { 1: 70, 2: 24, 3: 6 }, LAST = { 2: 70, 3: 20, 4: 10 }, TEAM = { 2: 67, 3: 19, 4: 10, 5: 4 }, NOFEAT = { 2: 80, 3: 20 };
const MIXED = { 0: 60, 1: 20, 2: 20 }, LOOKS = { '': 85.6, holo: 10, ink: 4, gold: .3, rainbow: .1 };
// tone: 봉투 색 [밝은 쪽, 가운데, 어두운 쪽], disc: 뒤 동그라미 색, who: 왼쪽, 오른쪽, 가운데 인물
export const PACKS = [
  { id: 'all', name: '기본 카드 팩', line: '모든 카드가 나와요', has: () => true, tone: ['#8d6a54', '#6b4a3a', '#4a342a'], disc: ['#d8cab5', '#b7a693'], fan: ['첨성대', '거북선', '여의주', '유레카', '세종대왕'] },
  { id: 'korea', name: '한국사 팩', line: '한국 역사 인물만', has: c => c.kind === 'hero', tone: ['#a0604a', '#7d4031', '#522920'], disc: ['#e3d2b8', '#c4a988'], who: ['단군왕검', 'seondeok', 'eulji'] },
  { id: 'world', name: '세계사 팩', line: '세계 역사 인물만', has: c => c.kind === 'world', tone: ['#6f8798', '#4d6374', '#33434f'], disc: ['#dcd8cb', '#aab4b6'], who: ['칭기즈 칸', '클레오파트라', '나폴레옹'] },
  { id: 'joseon', name: '조선 팩', line: '조선 시대 인물만', has: c => /^조선/.test(c.era || ''), tone: ['#7d8a62', '#5a6646', '#3b4530'], disc: ['#e2dcc3', '#b8b791'], who: ['정조', 'saimdang', 'yisunsin'] },
  { id: 'modern', name: '근대·독립 팩', line: '근대와 독립운동 인물만', has: c => c.era === '근대' || c.era === '일제 강점기', tone: ['#77706a', '#544e49', '#37322e'], disc: ['#efe6d6', '#c3b6a4'], who: ['안중근', '김구', 'yugwansun'] },
  { id: 'bad', name: '악인 팩', line: '역사와 이야기 속 악인만', has: c => c.bad && !c.duo, tone: ['#6a4552', '#46303b', '#241820'], disc: ['#c9a9a0', '#8d6a6c'], who: ['동탁', '블라드 3세', '검은 수염'] },
  { id: 'folk', name: '백성·아이템 팩', line: '옛 직업과 아이템만', has: c => c.kind === 'folk' || c.kind === 'item', last: NOFEAT, tone: ['#a88a58', '#80663c', '#564326'], disc: ['#e9dcbd', '#c8b184'], who: ['sanjeok', 'haenyeo', 'gwangdae'] },
  { id: 'gear', name: '도구·지원 팩', line: '도구와 지원 카드만', has: c => c.kind === 'gear' || c.kind === 'help', last: NOFEAT, tone: ['#8a6a4c', '#4f6b5c', '#2b4238'], disc: ['#efe2c6', '#b9cdb6'], who: ['판금 갑옷', '여의주', '집현전 학사들'] },
  { id: 'place', name: '장소 팩', line: '역사 속 장소만', has: c => c.kind === 'place', last: NOFEAT, tone: ['#7f9a97', '#577370', '#364a49'], disc: ['#efe6d2', '#c3c9b4'], who: ['첨성대', '만리장성', '경복궁'] },
  { id: 'moon', name: '달밤 팩', line: '다섯 장 모두 달밤 버전', has: c => !['item', 'gear', 'help'].includes(c.kind), last: NOFEAT, version: { 2: 100 }, tone: ['#5b5f82', '#3f4263', '#282a42'], disc: ['#ffeebb', '#ecd592'], who: ['나이팅게일', 'jangyeongsil', 'sejong'] },
  { id: 'shine', name: '반짝이 팩', line: '다섯 장 모두 특별한 겉모습', has: c => 'holo' in PRINTS[c.id][0], last: NOFEAT, finish: { holo: 73, ink: 25, gold: 1.5, rainbow: .5 }, tone: ['#a08cae', '#7a6d92', '#54506f'], disc: ['#fdf6ff', '#d9cfe6'], who: ['진시황제', '클레오파트라', 'gwanggaeto'] }
];
// 새 저장 칸으로 시작할 때만 받는 7장짜리 팩. 파는 곳에는 놓지 않는다
export const START = { id: 'start', name: '시작 카드 팩', line: '처음 한 번만 받아요', size: 7, has: () => true, tone: ['#c79a4e', '#94692e', '#5a3d1a'], disc: ['#fff3d2', '#e6c98d'], who: ['yugwansun', 'yisunsin', 'sejong'] };
const RAREST = .1; // 비밀 카드가 카드 한 장마다 나올 확률(%). 무지개와 같다
export const packOf = id => PACKS.find(p => p.id === id) || PACKS[0];
export const inPack = p => p.list ||= BASE.filter(p.has);
const singles = p => p.all ||= BASICS.filter(s => inPack(p).some(b => b.id === s.base)); // 다른 기본 카드까지 모두
const tables = p => ({ normal: NORMAL, last: p.last || (inPack(p).some(c => c.duo) ? TEAM : LAST), version: p.version || MIXED, finish: p.finish || LOOKS });

export const hasFeat = p => 4 in tables(p).last; // 위업이나 악명이 나올 수 있는 팩인지
export function pull(p = PACKS[0], random = Math.random, sure = false) { // sure: 마지막 카드를 위업으로 정해 둔다
  const hidden = inPack(p).filter(c => c.secret), t = tables(p), roll = table => { let r = random() * 100, key; for (key of Object.keys(table)) if ((r -= table[key]) < 0) break; return key; };
  const size = p.size || 5; return Array.from({ length: size }, (_, n) => { // 희귀도 → 버전 → 카드 → 겉모습 차례로 정한다
    const must = sure && n === size - 1 && 4 in t.last; if (!must && hidden.length && random() * 100 < RAREST) return PRINTS[hidden[Math.floor(random() * hidden.length)].id][0][''];
    const rare = must ? 4 : +roll(n === size - 1 ? t.last : t.normal), feat = rare === 4, v = feat ? 3 : +roll(t.version), pool = (v ? inPack(p) : singles(p)).filter(c => feat ? !c.duo && featOf(c.name) : c.rare === rare && !c.secret && (!c.from || v === 1)); // 갈래 카드는 활약과 함께 나온다
    const one = pool[Math.floor(random() * pool.length)], all = PRINTS[one.base]; let prints = all[v || one.version || 0]; if (!Object.keys(prints).length) prints = all[0]; // 같은 인물의 다른 기본 카드도 저마다 한 장으로 친다
    if ('' in prints && t.finish['']) return prints[roll(t.finish)] ?? prints['']; // 보통 겉모습이 없는 카드도 금박과 무지개는 똑같이 드물고, 나머지를 홀로그램과 먹그림이 나눈다
    const shiny = Object.keys(prints), top = shiny.filter(k => k === 'gold' || k === 'rainbow'), low = shiny.filter(k => !top.includes(k)), left = 100 - top.reduce((s, k) => s + (t.finish[k] || 0), 0), sum = low.reduce((s, k) => s + (t.finish[k] || 0), 0);
    return prints[roll(Object.fromEntries(shiny.map(k => [k, top.includes(k) ? t.finish[k] || 0 : (t.finish[k] || 0) / sum * left])))];
  });
}
export function ratesText(p) {
  const t = tables(p), VERSIONS = p.id === 'place' ? VERSION.map((v, i) => i === 1 ? '노을' : v) : p.id === 'bad' ? BAD_VERSION : VERSION, say = (table, names) => Object.entries(table).filter(([k]) => names[k]).map(([k, v]) => `${names[k]} ${v}%`).join(', '), R = { 1: '일반', 2: '희귀', 3: '전설', 4: p.id === 'bad' ? '악명' : '위업', 5: '합심' };
  return `1~${(p.size || 5) - 1}번째 카드: ${say(t.normal, R)} / ${p.size || 5}번째 카드: ${say(t.last, R)}\n버전: ${say(t.version, VERSIONS)} / 겉모습: ${say(t.finish, FINISH)}${p.id !== 'place' && (t.version[1] || t.last[4]) ? p.id === 'bad' ? '\n악행과 악명은 빛나는 겉모습으로 나와요. 침략자와 독재자의 악행 카드는 빛나지 않아요. 기본에서 악행, 악행에서 악명으로 진화해요' : `\n${t.last[4] ? '활약과 위업은' : '활약은'} 언제나 빛나는 겉모습으로 나와요. 기본에서 활약, 활약에서 위업으로 진화해요${t.last[4] ? '. 진화 없이 바로 내는 위업과 한 번만 진화하는 위업도 있어요' : ''}${inPack(p).some(c => c.from) && t.version[1] ? '\n갈래 카드는 활약 자리에서 나와요. 한 기본 카드가 여러 갈래 가운데 하나로 진화해요' : ''}${t.last[5] ? '\n합심은 두 위인이 함께 나오는 카드예요' : ''}${inPack(p).some(c => PRINTS[c.id][4]) && t.version[0] ? '\n이름이 같아도 기술과 그림이 다르면 서로 다른 카드예요' : ''}` : ''}${inPack(p).some(c => c.kind === 'item' || c.kind === 'gear') ? '\n아이템과 도구, 지원은 기본 버전만 있고, 먹그림이 없어요' : ''}${inPack(p).some(c => c.secret) ? `\n비밀 카드 ${inPack(p).filter(c => c.secret).map(c => c.name).join(', ')}: 카드 한 장마다 ${RAREST}%` : ''}`;
}

export const cardsOn = p => (p.fan || []).map(n => CARDS[Object.values(PRINTS[BASE.find(b => b.name === n).id][0])[0]]); // 봉투에 그려지는 카드
function fanOut(c, w, p) { // 기본 카드 팩: 장소, 아이템, 도구, 지원, 인물 카드를 부채처럼 펼친다
  c.save(); c.beginPath(); c.rect(0, 74, w, 668); c.clip(); c.imageSmoothingQuality = 'high'; const s = .43, all = cardsOn(p);
  [[-.44, 0], [.44, 1], [-.22, 2], [.22, 3], [0, 4]].forEach(([a, i]) => { const f = drawFace(all[i], drawCreature(all[i])); f.getContext('2d').drawImage(drawCreature(all[i]), 0, 0); c.save(); c.translate(w / 2, 962); c.rotate(a); c.shadowColor = 'rgba(30,18,12,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.drawImage(f, -320 * s, -780 - (a ? 0 : 24), 640 * s, 896 * s); c.restore(); }); c.restore();
}
// 봉투 앞면
export function drawPack(p) {
  const k = document.createElement('canvas'), w = k.width = 688, h = k.height = 992, c = k.getContext('2d');
  const g = c.createLinearGradient(0, 0, w, h); p.tone.forEach((t, i) => g.addColorStop(i / 2, t)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (p.id === 'shine') { const r = c.createLinearGradient(0, 0, w, h); ['#ff9aa2', '#fff3a0', '#a8ecb0', '#9adcf5', '#b3b0ff', '#f3a6e6'].forEach((t, i) => r.addColorStop(i / 5, t)); c.globalAlpha = .55; c.fillStyle = r; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
  c.strokeStyle = 'rgba(241,231,214,.13)'; c.lineWidth = 7; for (let y = 0; y < 20; y++) for (let x = 0; x < 13; x++) for (const r of [12, 25]) { c.beginPath(); c.arc(x * 60 + (y % 2) * 30, y * 52 + 26, r, Math.PI, 0); c.stroke(); }
  if (p.id === 'moon' || p.id === 'shine') for (let i = 0; i < 26; i++) { const x = (i * 157 + 40) % w, y = 100 + (i * 211) % 520, r = 5 + i % 4 * 4; c.fillStyle = 'rgba(255,248,220,.85)'; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
  c.fillStyle = p.disc[0]; c.beginPath(); c.arc(w / 2, 470, 268, 0, 7); c.fill(); c.fillStyle = p.disc[1]; c.beginPath(); c.arc(w / 2, 470, 240, 0, 7); c.fill();
  if (p.fan) fanOut(c, w, p); else {
  const look = id => { const n = PRINTS[id] || PRINTS[BASE.find(b => b.name.replace(/ /g, '') === id.replace(/ /g, '')).id]; return CARDS[p.id === 'moon' ? n[2][''] : p.id === 'shine' ? n[0].holo : n[0]['']]; };
  c.save(); c.beginPath(); c.rect(0, 0, w, 742); c.clip(); [[6, 168, .62], [284, 168, .62], [72, 150, .86]].forEach(([x, y, s], i) => c.drawImage(drawCreature(look(p.who[i]), true), x, y, 640 * s, 896 * s)); c.restore(); }
  c.fillStyle = '#f1e7d6'; c.beginPath(); c.roundRect(50, 640, w - 100, 190, 26); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#422c22'; c.font = `106px ${FONT}`; c.fillText(p.name, w / 2, 718, w - 130); c.font = `44px ${FONT}`; c.fillStyle = '#7a4b37'; c.fillText(`카드 ${p.size || 5}장`, w / 2, 794);
  for (const y of [0, h - 74]) { c.fillStyle = '#c7a975'; c.fillRect(0, y, w, 74); c.fillStyle = 'rgba(70,45,30,.35)'; for (let x = 0; x < w; x += 20) c.fillRect(x, y, 8, 74); }
  return k;
}
