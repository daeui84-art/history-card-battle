// 숨은 역할. 카드에는 적지 않고, 체력과 기력과 피해와 효과로만 은근히 드러난다. 숫자는 여기서만 고치면 된다
// tank 몸이 튼튼하지만 공격에 기력이 많이 든다 / dealer 기력이 적게 들고 세며 놓은 차례에도 진화하지만, 끝까지 진화하기 전에는 약하다
// healer 아픈 카드를 낫게 한다 / helper 카드와 기력을 모은다 / foil 상대를 방해한다 / even 두루 무난하다
import { FEATS } from './feats.js';
import { PLAINLY, deedOf, pick } from './variants.js';

const NAMED = Object.fromEntries(Object.entries({
  tank: '광개토대왕비,강감찬,문무왕,최영,김구,을지문덕,양만춘,김시민,권율,계백,항우,포졸,호위 무사,만리장성 병사,스파르타 전사,레오니다스,기사,로마 군단병,스모 선수,판금 기사,병사(방패),금군,근위병,영주,참호병,옥졸',
  dealer: '이순신,광개토대왕,안중근,윤봉길,김좌진,홍범도,알렉산드로스,나폴레옹,칭기즈 칸,관우,김유신,최무선,닌자,사무라이,산적,해적,해적 선장,카우보이,검투사,검은 수염,헨리 모건,빌리 더 키드,연산군,병사(총),병사(활),병사(칼),화승총병,별기군,독립군,광복군,저격수,낙하산병,로닌,용병,척탄병,견습 기사',
  healer: '허준,의원,의녀,나이팅게일,슈바이처,석가모니,헬렌 켈러,지석영,장기려,산타클로스,위생병,이발사 외과의,유모,비구니', helper: '세종대왕,장영실,에디슨,정약용,신사임당,제갈량,중인,인쇄공,사서,통신병,은행가',
  foil: '클레오파트라,서희,선덕여왕,광대,무당,궁정 광대,장녹수,임사홍,소매치기,마술사,점성술사', even: '병사(창),병사(대포),전차병,서얼,유관순,잔 다르크,왕건,태조 이성계,변학도,상나라 주왕,유자광'
}).flatMap(([r, l]) => l.split(',').map(n => [n, r])));
const BY = { guard: ['tank'], hit: ['dealer', 'dealer', 'dealer', 'dealer', 'tank', 'tank', 'tank', 'even', 'even', 'even'], energy: ['tank', 'tank', 'helper', 'helper', 'helper', 'even', 'even', 'dealer'], crowd: ['dealer', 'dealer', 'helper', 'even', 'even', 'healer'], heal: ['healer'], dream: ['healer', 'healer', 'foil'], draw: ['helper', 'helper', 'helper', 'helper', 'even', 'healer'], work: ['helper', 'helper', 'tank'], trade: ['helper', 'helper', 'even'], scout: ['dealer', 'foil', 'foil', 'helper', 'even'], charm: ['foil', 'foil', 'foil', 'healer'], talk: ['foil', 'foil', 'tank'], dark: ['foil', 'dealer'] };
const ROLES = new Map(); // 특성만 있는 카드는 둘째 기술이 없으므로 처음 정한 역할을 이름으로 기억한다
export const roleOf = b => { if (!ROLES.has(b.name)) ROLES.set(b.name, judge(b)); return ROLES.get(b.name); };
const judge = b => { const l = BY[deedOf(b.moves[1].name, b.look).deed], r = b.role || NAMED[b.name] || l[pick(b.name + '역할') % l.length]; return r === 'dealer' && PLAINLY.includes(b.name) ? 'even' : r; }; // 딜러는 진화해야 강해지므로 진화하지 못하는 인물은 딜러가 아니다
// 진화 단계: 2 위업까지, 1 활약까지, 0 진화하지 않는 인물(처음부터 조금 더 강하다). 악인은 모두 진화한다
export const lineOf = b => b.steps ?? (FEATS[b.name] ? 2 : b.bad ? 1 : PLAINLY.includes(b.name) || pick(b.name + '진화') % 100 < (b.kind === 'folk' ? 50 : 24) && roleOf(b) !== 'dealer' ? 0 : 1);

// 공격 범위: 인물마다 때릴 수 있는 상대 전투판의 칸이 다르다. cells는 카드가 선 자리에서 본 왼쪽 앞, 바로 앞, 오른쪽 앞(1 때리는 칸, 2 골라서 때리는 칸). 화면에는 맨 아래에 내 카드를 그리고 그 앞의 두 줄을 그린다
export const REACH = {
  front: { name: '바로 앞', cells: [0, 1, 0], text: '바로 앞 카드만 공격해요' }, right: { name: '오른쪽 앞', cells: [0, 0, 1], text: '자기 오른쪽 앞 카드만 공격해요' }, left: { name: '왼쪽 앞', cells: [1, 0, 0], text: '자기 왼쪽 앞 카드만 공격해요' },
  pick: { name: '골라서 1장', cells: [2, 2, 2], text: '바로 앞과 그 양옆 카드 중 하나를 골라 공격해요' }, side: { name: '앞 빼고 1장', cells: [2, 0, 2], text: '바로 앞 카드를 빼고 그 양옆 카드 중 하나를 골라 공격해요' }, two: { name: '세 칸 중 두 칸', cells: [0, 1, 1], text: '앞 세 칸 중 두 칸(바로 앞과 오른쪽 앞)을 동시에 공격해요' }, all: { name: '앞 3칸 모두', cells: [1, 1, 1], text: '바로 앞과 그 양옆 카드를 모두 동시에 공격해요' }, // all은 도구로만 얻는다
  // 앞열과 뒷열을 나누어 때리는 방식. back은 뒷열 세 칸이고, back이 있으면 거기 그린 칸만 때린다(앞열이 비어도 뒷열로 넘어가지 않는다)
  near: { name: '앞 칸만', cells: [0, 1, 0], back: [0, 0, 0], text: '바로 앞 칸의 카드만 공격해요. 뒷열은 공격할 수 없어요' }, over: { name: '1칸 넘어 1장', cells: [0, 0, 0], back: [0, 1, 0], text: '바로 앞 1칸을 넘어 그다음 칸의 카드만 공격해요. 앞열에 서면 상대 뒷열, 뒷열에 서면 상대 앞열이에요' },
  far: { name: '1칸 넘어 골라', cells: [0, 0, 0], back: [2, 2, 2], text: '앞 1칸을 넘어 그다음 줄의 3칸 중 하나를 골라 공격해요. 앞열에 서면 상대 뒷열, 뒷열에 서면 상대 앞열이에요' }, rear: { name: '1칸 넘어 모두', cells: [0, 0, 0], back: [1, 1, 1], text: '앞 1칸을 넘어 그다음 줄의 3칸을 모두 동시에 공격해요. 앞열에 서면 상대 뒷열, 뒷열에 서면 상대 앞열이에요' },
  pierce: { name: '앞뒤 함께', cells: [0, 1, 0], back: [0, 1, 0], text: '바로 앞 칸과 그 뒤 칸의 카드를 동시에 공격해요' }
};
// 카드와 판에 짧게 적는 말: 어디를 | 어떻게
export const SHORT = { front: '바로 앞|1장', right: '오른쪽 앞|1장', left: '왼쪽 앞|1장', pick: '앞 3칸|1장 고르기', side: '양옆 앞|1장 고르기', two: '세 칸 중|두 칸 공격', all: '세 칸|모두 맞음', near: '앞 칸만|뒷열은 못 때림', over: '1칸 넘어|1장', far: '1칸 넘어|1장 고르기', rear: '1칸 넘어|모두 맞음', pierce: '앞뒤 2칸|모두 맞음' };
export const MANY = ['two', 'pierce', 'rear']; // 한 번에 여러 장을 때리는 방식
export function cellMap({ cells, back }) { // 창과 판에 붙이는 6칸 표시. 맨 아래가 내 카드, 그 위가 바로 앞줄, 맨 위가 그다음 줄(앞이 비면 닿는 칸은 흐리게)
  const e = document.createElement('span'); e.className = 'cellmap'; e.setAttribute('aria-hidden', 'true'); e.append(...[...(back || cells), ...cells, 'no', 'me', 'no'].map((v, k) => { const i = document.createElement('i'); i.className = `c${v}${k < 3 && !back ? ' far' : ''}`; return i; })); return e;
}
const AIM = Object.fromEntries(Object.entries({ two: '이순신,윤봉길,최무선,광개토대왕,유관순,을지문덕', pick: '이제현,무솔리니,이봉창,토머스 제퍼슨,안중근,홍범도,궁수,나폴레옹,제갈량,세종대왕,클레오파트라,검은 수염,빌리 더 키드,연산군', front: '강감찬,권율,검투사,스모 선수,기사,레오니다스', side: '닌자,김좌진,칭기즈 칸', right: '관우,사무라이', left: '카우보이' }).flatMap(([r, l]) => l.split(',').map(n => [n, r])));
const WAYS = { tank: 'front front front right left two', dealer: 'pick pick side right left two front', healer: 'pick front right left side', helper: 'pick pick front right left side', foil: 'side side pick right left two', even: 'front pick right left side two' };
// 진화하면 범위가 바뀌기도 한다. 기본, 활약, 위업 차례. 이름을 정하지 않은 인물은 단계마다 절반쯤이 NEXT 중 하나로 바뀐다
const PATH = { 이순신: 'front two two', 광개토대왕: 'right side two', 을지문덕: 'front two two', 유관순: 'front two two', 안중근: 'pick pick pick', 나폴레옹: 'front pick two', '칭기즈 칸': 'left left side', 강감찬: 'front front two', 김유신: 'right pick two', 알렉산드로스: 'front side two', 세종대왕: 'pick pick two', 제갈량: 'side pick two', 홍범도: 'front pick pick', 김좌진: 'side two two', '잔 다르크': 'front pick two' };
Object.assign(PATH, { '병사(총)': 'front pick pick', '병사(활)': 'over far far', '병사(창)': 'pierce pierce pierce', '병사(칼)': 'near front front', '병사(방패)': 'near near near', '병사(대포)': 'over far far', 저격수: 'far far far', '우주 비행사': 'pick pick pick', 전차병: 'pierce pierce pierce', 낙하산병: 'far far far' }); // 새 직업
Object.assign(PATH, { // 앞열과 뒷열을 나누어 때리는 인물. 싸운 방식에 맞춰 골랐다
  최무선: 'over far rear', 네로: 'pierce pierce rear', '칭기즈 칸': 'left over pierce', 양만춘: 'over far far', 곽재우: 'over over far', 궁수: 'far far far', 닌자: 'over far far', 기사: 'pierce pierce pierce', 관우: 'right pierce pierce', 레오니다스: 'near near pierce', '스파르타 전사': 'near near near', 검투사: 'near near near', '스모 선수': 'near near near', 계백: 'near near pierce', 항우: 'near pierce pierce', 카우보이: 'left far far'
});
// 그 밖의 인물은 넷 중 하나쯤이 새 방식을 갖는다. 어느 것인지는 역할에 따른다
const SPLIT = { tank: 'near near near pierce', dealer: 'over far pierce rear', healer: 'near far', helper: 'far over rear', foil: 'over far rear', even: 'near over pierce far' };
const NEXT = { near: 'front pierce', over: 'far pierce rear', far: 'rear pick', rear: 'far pierce', pierce: 'two far', front: 'right left side pick two', right: 'pick side two', left: 'pick side two', side: 'pick two pick', pick: 'two side', two: 'pick side' };
const SPAN = { pick: [0, -10], side: [10, 10], front: [0, 10], left: [10, 20], right: [10, 20], near: [10, 20], over: [10, 20], far: [10, 0] }; // 공격 범위마다 1스킬, 2스킬 피해에 더하는 값
export function reachOf(b, version = 0) {
  const path = PATH[b.name]?.split(' '), stage = version === 3 ? lineOf(b) : version === 1 ? 1 : 0; if (path) return path[stage]; const l = WAYS[roleOf(b)].split(' '); const own = SPLIT[roleOf(b)].split(' '); let r = AIM[b.name] || (pick(b.name + '앞뒤 범위') % 100 < 25 ? own[pick(b.name + '앞뒤 방식') % own.length] : l[pick(b.name + '범위') % l.length]);
  for (let n = 1; n <= stage; n++) if (pick(b.name + '바뀐 범위' + n) % 100 < 50) { const m = NEXT[r].split(' '); r = m[pick(b.name + '다음 범위' + n) % m.length]; } return r;
}

// 역할마다 [체력, 첫째 기술 기력, 피해, 둘째 기술 기력, 피해]. 차례대로 기본, 활약, 위업. 희귀도와 이름에 따라 조금씩 달라진다
// 2026-12-26 포켓몬 카드 스칼렛·바이올렛 11개 묶음의 인물 카드 수치(가운데 값)에 맞춰 다시 정했다: 진화하는 기본 체력 70, 피해 10/20/50(기력 1/2/3), 1진화 체력 110~140, 피해 30/60/100/130, 점수를 2점 주는 2진화 체력 320, 피해 60/160/160
const TABLE = {
  tank: [[80, 2, 20, 4, 60], [120, 2, 40, 4, 100], [330, 2, 60, 4, 150]],
  dealer: [[40, 1, 20, 2, 40], [70, 1, 30, 2, 80], [280, 1, 70, 2, 150]],
  healer: [[50, 1, 10, 2, 20], [80, 1, 20, 2, 40], [290, 1, 50, 3, 110]],
  helper: [[50, 1, 10, 2, 30], [80, 1, 30, 2, 50], [290, 1, 50, 3, 110]],
  foil: [[50, 1, 10, 2, 20], [80, 1, 20, 2, 50], [280, 1, 50, 3, 110]],
  even: [[60, 1, 10, 3, 50], [90, 1, 30, 3, 90], [300, 1, 60, 3, 150]]
};
const BONUS = { tank: [20, 20], dealer: [20, 10], healer: [30, 10], helper: [30, 10], foil: [30, 10], even: [20, 10] }; // 위업이 없는 인물이 마지막 단계에서 더 받는 [체력, 둘째 기술 피해]
const PLAIN = [40, 10];
const MULTI = { two: .4, pierce: .45, rear: .35 }; // 여러 장을 함께 때리면 한 장마다 주는 피해. 사용자 결정(12-26)으로 .6, .75, .75에서 크게 줄임
export const EARLY = { hp: [.64, .84], dmg: [.65, .82], feat: [0, 20, 40] }; // 기본 위업과 1진화 위업은 빨리 나오는 만큼 2진화 위업보다 약하다. feat는 위업 기술 피해에 더하는 값
export function statsOf(b, version) {
  const role = roleOf(b), line = lineOf(b), stage = { 0: 0, 1: 1, 2: 0, 3: 2 }[version], [hp, c1, d1, c2, d2] = TABLE[role][stage], h = pick(b.name + '수치'), last = stage === line && line < 2 ? BONUS[role] : [0, 0];
  const s = { role, line, quick: role === 'dealer' && line > 0, hp: hp + b.rare * 10 + h % 2 * 10 + last[0], cost: [c1, c2], dmg: [d1, d2 + (h >> 1) % 2 * (stage ? 10 : 0) + last[1]] };
  if (version === 3 && line < 2) { s.hp = Math.round(s.hp * EARLY.hp[line] / 10) * 10; s.dmg = s.dmg.map(d => Math.round(d * EARLY.dmg[line] / 10) * 10); }
  if (stage && PLAINLY.includes(b.name)) { s.hp += PLAIN[0]; s.dmg[0] += PLAIN[1]; s.dmg[1] += PLAIN[1]; } // 악명도 특성도 없는 독재자와 침략자는 마지막 진화가 조금 더 세야 다른 덱과 세기가 맞는다
  if (line === 0 && version !== 3) { s.hp += 30; s.dmg[0] += 10; s.dmg[1] += 20; } if (version === 2) { s.hp += 20; s.dmg[1] = Math.max(10, s.dmg[1] - 10); } 
  s.reach = reachOf(b, version); // 넓게 때리면 피해가 조금 아쉽고, 때릴 수 있는 칸이 좁으면 피해가 조금 세다
  if (MANY.includes(s.reach)) s.dmg = s.dmg.map(d => Math.max(10, Math.round(d * MULTI[s.reach] / 10) * 10)); else { const [one, main] = SPAN[s.reach] || [0, 0]; s.dmg = [Math.max(10, s.dmg[0] + one), Math.max(20, s.dmg[1] + main)]; }
  if (['over', 'far', 'rear'].includes(s.reach)) s.hp += 10; // 앞열을 못 때리는 인물은 조금 더 오래 버틴다
  if (version === 1 || version === 3 && line) { const was = statsOf(b, version === 3 ? line - 1 : 0); const cut = MANY.includes(s.reach) && !MANY.includes(was.reach) ? .5 : 1; s.dmg = s.dmg.map((d, k) => Math.max(d, Math.round(was.dmg[k] * cut / 10) * 10)); } // 진화해도 피해가 줄지 않는다. 한 장만 때리다가 여러 장을 때리게 되면 절반까지 줄 수 있다
  return s; // 달밤은 체력이 높고 공격이 약하다
}

// 역할에 어울리는 효과. 기술 이름의 종류가 이미 어울리면 그대로 두고, 아니면 여기서 이름에 따라 고른다
const FIT = { tank: ['guard'], dealer: ['hit'], helper: ['draw', 'energy', 'work', 'trade'], foil: ['charm', 'dark', 'talk'], even: null };
const OWN = {
  tank: ['상대는 다음 차례에 이 카드만 공격할 수 있다.', '다음에 받는 피해를 20 줄인다.', '상대는 다음 차례에 이 카드만 공격할 수 있다.', '공격한 상대에게 피해 10을 되돌려 준다.', '다음에 받는 피해를 절반으로 줄인다.'],
  dealer: ['상대 체력이 절반 아래면 피해가 30 늘어난다.', '동전이 앞면이면 피해가 20 늘어난다.', '상대 뒤 카드 1장에도 피해 10을 준다.'],
  helper: ['카드를 1장 뽑는다.', '내 다른 카드에 기력을 1개 붙인다.', '덱에서 인물 카드 1장을 가져온다.', '덱에서 기력 1개를 찾아 붙인다.', '카드를 2장 뽑고 1장을 버린다.'],
  foil: ['상대의 앞 카드를 잠들게 한다.', '상대 카드 1장의 기력을 1개 없앤다.', '상대의 다음 공격은 앞면일 때만 맞는다.', '상대 손에서 카드 1장을 버리게 한다.', '상대의 다음 피해를 20 줄인다.', '상대 앞 카드에 다음 차례 피해 20을 준다.']
};
const HEAL = [['내 카드 한 장의 체력을 30 회복한다.', '내 카드 두 장의 체력을 20씩 회복한다.', '내 카드 모두의 체력을 10씩 회복한다.'], ['내 카드 한 장의 체력을 50 회복한다.', '내 카드 두 장의 체력을 30씩 회복한다.', '내 카드 모두의 체력을 20씩 회복한다.'], ['내 카드 한 장의 체력을 70 회복한다.', '내 카드 모두의 체력을 30씩 회복한다.']];
export function fitEffects(b, version, moves) {
  const role = roleOf(b), stage = { 0: 0, 1: 1, 2: 0, 3: 2 }[version]; let got = '';
  return moves.map((m, k) => {
    if (!m.effect || m.once) return m; const other = moves[1 - k].effect, choose = l => { let n = pick(m.name + role) % l.length; while (l[n] === other || l[n] === got) n = (n + 1) % l.length; return got = l[n]; };
    if (role === 'healer') return { ...m, effect: choose(HEAL[stage]) };
    if (role === 'tank' && k === 0) return { ...m, effect: choose(OWN.tank) };
    if (!FIT[role] || FIT[role].includes(m.deed)) return m; return { ...m, effect: choose(OWN[role]) };
  });
}

// 직업에 꼭 맞는 기술. 총과 대포를 쏘는 직업은 쏠 때마다 붙은 기력을 써 버리고, 그만큼 세게 때린다(사용자 요청). [첫째 기술에 더하는 피해, 대가, 둘째 기술에 더하는 피해, 대가, 둘째 기술의 효과]
const SPEND = '붙은 기력 1개를 버린다.', SPEND2 = '붙은 기력 2개를 버린다.', DUTY = { 서얼: [0, 0, -20, '', '손에 든 카드가 상대보다 적으면 피해가 40 늘어난다.'], 통신병: [0, 0, 0, 0, '덱에서 지원 카드 1장을 가져온다.'], 소매치기: [0, 0, 0, 0, '상대 덱 위의 카드 3장을 보고 1장을 버린다.'], 중인: [0, 0, 0, 0, '덱에서 도구 카드 1장을 가져온다.'], 인쇄공: [0, 0, 0, 0, '덱에서 카드 2장을 뽑는다.'], '병사(활)': [0, 0, 0, 0, '상대 뒤 카드 1장에도 피해 10을 준다.'] };
for (const n of ['병사(총)', '화승총병', '별기군', '독립군', '광복군', '저격수']) DUTY[n] = [10, SPEND, 20, SPEND, '']; for (const n of ['병사(대포)', '전차병', '척탄병']) DUTY[n] = [0, 0, 40, SPEND2, '']; DUTY.저격수 = [0, SPEND, 10, SPEND2, ''];
export function onDuty(b, version, moves) {
  const d = DUTY[b.name]; if (!d) return moves; return moves.map((m, k) => { const [more, risk] = d.slice(k * 2, k * 2 + 2), effect = k ? d[4] ?? m.effect : risk ? '' : m.effect; return { ...m, dmg: m.dmg + more, effect, ...(risk !== 0 && { risk }) }; });
}
