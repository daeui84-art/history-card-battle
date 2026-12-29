// 같은 이름의 다른 카드: 버전(기본, 활약, 달밤)마다 다른 배경과 자세, 겉모습(홀로그램, 무지개 등)을 그린다
import { P, ell, line } from './art.js';
export const VERSION = ['기본', '활약', '달밤', '위업', '기본', '기본'], BAD_VERSION = ['기본', '악행', '달밤', '악명', '기본', '기본']; // 악인은 활약과 위업을 악행과 악명이라고 부른다
// 전쟁과 학살, 독재로 많은 사람을 해친 인물과 아픈 역사가 있는 곳은 반짝이는 겉모습으로 꾸미지 않는다
export const PLAINLY = ['히틀러', '무솔리니', '스탈린', '레오폴드 2세', '프랑코', '히로히토', '이토 히로부미', '스티븐스', '전두환', '이완용', '송병준', '박제순', '미우라 고로', '데라우치', '괴벨스', '도조 히데키', '폴 포트', '이디 아민', '서대문 형무소', '옛 전남도청'];
export const FINISH = { holo: '홀로그램', ink: '먹그림', gold: '금박', rainbow: '무지개' };

/* 기술 효과: 기술 이름에 담긴 행동으로 정한다. [종류, 낱말, 효과] 순서대로 처음 맞는 것을 쓴다 */
const DEEDS = [
  ['dark', /만행|학살|탄압|수탈|나치|유대인|파시|검은 셔츠|침략|삼청|분서|독재자?$|긴 독재|비밀경찰|숙청|약탈|민주화 탄압|벙커|게르니카|진주만/, '상대 손에서 카드 1장을 버리게 한다.'],
  ['heal', /치료|의학|의보감|의서|동의|종두|접종|환자|병원|병 막|괴혈병|간호|침술|약초|탕약|인삼|산삼|심봤다|나눔|나누기|기부|돕기|구하기|구제|구휼|돌보|사랑|자비|백신|페니실린|죽 |밥|빵|케이크|떡|엿|냄새|맥주|구이|찻집|차 한|차 따|커피|국수|요리|수라|신선로|검은 수프|감자|배추|감귤|주먹|혜민|의창|제위보|의사|체질|출산|잔치|먹기|만찬|따뜻|적십자|마비산|저온|보험|수당|봉사$|오병이어|오아시스|살균/, '내 카드의 체력을 20 회복한다.'],
  ['talk', /외교|동맹|담판|조약|협상|평화|회담|회의|공의회|합작|화친|사신|사절|보빙사|혼인|만남|만나기|편지|설득|국서|통역|통신사|선물|화해|우정|친구|약속|강화 회의|교류|손잡|방문|포기하지|나의 이야기|부르다|여보세요|전갈|중매|손님|맞이|답장|토론|대화|공정|지혜의 재판|지혜의 말|말 듣기|주막/, '상대의 다음 피해를 20 줄인다.'],
  ['trade', /무역|상인|상단|돈|통보|은병|은행|경제|장사|기차|열차|기관|증기|전구|전신|전화|전보|부호|축음기|발명|특허|시장|장터|금화|황금|금덩|팔기|흥정|거래|바꾸기|수레|자명종|운하|철도|철갑|공장|비녀|향신료|소금|염전|후추|응축기|압착기|엑스선|콩|기계|독트린|만국 박람회|영감/, '덱에서 아이템 1장을 가져온다.'],
  ['crowd', /운동|봉기|만세|의병|독립|연설|단결|외침|행진|해방|시위|부흥|병사 모으기|부흥군|혁명|의용|결사|결심|격문|집회|함성|신원|노동|파업|불매|민주|참정권|광장|토지|상소|승리|브이|영차|장단|합창|삼각산|저항|권리|버스|상품|노비 풀|노비 해방|자유|흑인|체포|투쟁|동포|애국단|광복군|열사|종지기|깨우기|댕댕|종$/, '내 편 카드 1장마다 피해가 10 늘어난다.'],
  ['hit', /전투|대첩|정벌|돌격|공격|칼|검법|검술|환도|창술|창 |활|도끼|의거|대포|화포|포격|사격|함포|정복|원정|해전|격퇴|탈환|되찾기|화살|결투|습격|침략|침공|함락|격파|전쟁|백발|일격|사냥|반란|진압|폭탄|점령|철기|기병|기마|장군|싸우|싸움|처단|돌파|약탈|무기|기습|매복|게릴라|유격|함대|수군|거북선|소탕|몰아내|물리치|정변|권총|총$|한 발|번개|다이너마이트|메치기|밀어내기|철사장|봉술|취권|돌진|맞서기|베기|톱질|하늘의 발톱|십자군|학익진|화통|호랑이|도둑 쫓|왜군|던지기|화약|군단|상륙|지팡이 휘/, '동전이 앞면이면 피해가 20 늘어난다.'],
  ['guard', /산성|평양성|안시성|곽주성|만리장성|장성|방어|지키|방패|요새|항전|막기|물막이|성벽|버티|수도원|9성|6진|4군|강동 6주|쌓기|견디|거부|절개|단심|충성|경계|순찰|보초|봉쇄|척화|붕대|도성|피란|격리|쇄국|굳은|신발|당직|다리$/, '다음에 받는 피해를 20 줄인다.'],
  ['scout', /탐험|항해|발견|관찰|관측|여행|지도|순례|항로|바다|별|천문|망원경|유람|달리기|추적|추격|비행|도착|해협|망명|유배|떠돌|갈라파고스|지구|보스토크|달 착륙|길$|뱃길|산길|길목|고개|배$|나루|건너기|폭풍|등대|빛$|돋보기|범인|수사|안개|비단길|서쪽으로|동쪽으로|북극|남극|나침반|노 젓기|물질|숨비|파도|봉화|연기|앙부일구|측우기|사막|대륙|예언|엿보|엿듣|변장|첩자|초원|낚시|가는 배|오르기|날아|날리기|타기/, '덱 위의 카드 3장을 미리 본다.'],
  ['charm', /그림|노래|연주|독주|춤|음악|교향곡|협주곡|소나타|녹턴|전주곡|서곡|행진곡|시$|시 |시인|풍자|웃음|콧수염|자화상|벽화|초상|흉상|미술|화가|몽유|금강전도|세한도|미인도|인왕|씨름|가락|곡$|타령|아리랑|제례악|꽃|향가|처용|탈춤|피리|거문고|가야금|타지마할|연회|축제|재주|공중제비|광대|줄타기|극장|모던|시티|열연|변사|비너스|모나리자|눈빛|미소|찰칵|사진|비단|노을|피에타|다비드|연못|단청|항아리|서동요|나비/, '상대의 앞 카드를 잠들게 한다.'],
  ['draw', /책|학문|학교|학원|대학|서$|연구|글|논$|론$|설$|기록|일기|편찬|가르치|교육|실록|이론|공부|쓰기|읽기|서당|학당|향교|집현전|국자감|경전|불경|경$|록$|사기$|유사$|번역|학$|법칙|정리|만유인력|사과|피타고라스|만물은 수|점과 선|증명|문자|사상|배움|스승|제자|선언|법전|사전|비문|순수비|언어|외국어|천자문|논설|신문|족보|채점|방언|프린키피아|도표|계산|잠언|소요유|훈민|노벨상|개론|수업|강의|붓/, '카드를 1장 뽑는다.'],
  ['energy', /개혁|법|제도|정책|설치|폐지|철폐|건국|선포|통일|천도|왕|황제|군주|독재|등용|과거|제$|정비|나라|제국|헌법|신전|궁|건설|세우기|칙령|연호|건원|파문|훈요|시무|정치|국가|총독|왕후|관등|재상|결의|삼권|상비군|부마국|응방|어사|판결|작두/, '기력을 1개 더 붙인다.'],
  ['work', /망치|달군|대장간|일하|비질|만들기|짓기|다듬기|새기기|담금질|물레|모내기|꼬기|나르기|끌기|굽기|설계|바느질|재봉|정질|대패|꾸리기|심기|채집|실 |석탑|목탑|대탑|피라미드|가위|일$|매 |꿩|양 털|지게|물|잿물|땀|손놀림|가마|들보|수선|닦기/, '내 다른 카드에 기력을 1개 붙인다.'],
  ['dream', /./, '내 카드 1장의 체력을 10 회복하고 잠을 깨운다.']
];
const HOLD = { sword: 'hit', spear: 'hit', bow: 'hit', axe: 'hit', gun: 'hit', cannon: 'hit', bomb: 'hit', trident: 'hit', halberd: 'hit', castle: 'guard', shield: 'guard', wall: 'guard', chain: 'crowd', torch: 'crowd', flag: 'crowd', taegeuk: 'crowd', ship: 'scout', map: 'scout', globe: 'scout', scope: 'scout', horse: 'scout', plane: 'scout', orbit: 'scout', palette: 'charm', brush: 'charm', note: 'charm', zither: 'charm', fan: 'charm', flower: 'charm', medicine: 'heal', bowl: 'heal', heart: 'heal', dove: 'talk', scroll: 'energy', crown: 'energy', scepter: 'energy', book: 'draw', tome: 'draw', paper: 'draw', quill: 'draw', coin: 'trade', gear: 'trade', train: 'trade' };
export function deedOf(name, look = '') { // 낱말로 알 수 없으면 손에 든 물건으로 정한다
  let d = DEEDS.find(x => x[1].test(name)); if (d[0] === 'dream') for (const [, w] of look.matchAll(/[<>](\w+)/g)) if (HOLD[w]) { d = DEEDS.find(x => x[0] === HOLD[w]); break; }
  return { deed: d[0], effect: d[2] };
}
// 같은 종류의 행동이라도 효과가 여러 가지다. DEEDS에 적힌 효과까지 넷 가운데 기술 이름에 따라 하나를 고른다
const WILD = '나도 다치며 세게 때린다.'; // 카드에는 적지 않는다. giveRisks가 늘어난 피해를 숫자에 합치고 내가 받는 피해만 남긴다
const MORE_EFFECTS = {
  dark: ['상대 카드 1장의 기력을 1개 없앤다.', '상대 앞 카드에 다음 차례 피해 20을 준다.', '상대의 덱 위 카드 1장을 버린다.'],
  heal: ['내 카드 모두의 체력을 10 회복한다.', '준 피해의 절반만큼 체력을 회복한다.', '잠든 내 카드를 모두 깨운다.'],
  talk: ['상대는 다음 차례에 앞 카드를 바꿀 수 없다.', '상대 손에 있는 카드를 한 장 본다.', '내 앞 카드를 다른 카드와 바꾼다.'],
  trade: ['손에 든 카드 1장을 버리고 2장을 뽑는다.', '버린 아이템 1장을 손으로 가져온다.', '카드를 1장씩 서로 뽑는다.'],
  crowd: ['덱에서 인물 카드 1장을 가져온다.', '내 카드가 더 적으면 피해가 30 늘어난다.', '다음 차례 내 편의 피해가 10 늘어난다.'],
  hit: ['상대 뒤 카드 1장에도 피해 10을 준다.', '상대 체력이 절반 아래면 피해가 30 늘어난다.', WILD],
  guard: ['다음에 받는 피해를 절반으로 줄인다.', '뒤에 있는 내 카드를 피해에서 지킨다.', '공격한 상대에게 피해 10을 되돌려 준다.'],
  scout: ['덱 위 2장 가운데 1장을 손으로 가져온다.', '상대 손의 카드를 모두 본다.', '앞 카드를 바꿀 때 기력이 들지 않는다.'],
  charm: ['상대의 다음 공격은 앞면일 때만 맞는다.', '상대 앞 카드를 뒤 카드와 바꾼다.', '동전이 앞면이면 상대가 한 차례 쉰다.'],
  draw: ['덱에서 원하는 카드 1장을 맨 위에 올린다.', '카드를 2장 뽑고 1장을 버린다.', '손에 든 카드가 5장이 될 때까지 뽑는다.'],
  energy: ['붙은 기력 1개마다 피해가 10 늘어난다.', '다음 차례에 기력을 2개 붙일 수 있다.', '버린 기력 1개를 다시 붙인다.'],
  work: ['내 카드 2장에 기력을 1개씩 나누어 붙인다.', '다음 차례에 내 피해가 20 늘어난다.', '덱에서 기력 1개를 찾아 붙인다.'],
  dream: ['동전이 앞면이면 카드를 1장 뽑는다.', '다음 차례에 받는 피해가 10 줄어든다.', '내 카드 1장의 체력을 20 회복한다.']
};
const EFFECTS = Object.fromEntries(DEEDS.map(d => [d[0], [d[2], ...MORE_EFFECTS[d[0]]]]));
export const pick = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return (h ^ h >>> 9) >>> 0; };
// 한 카드의 두 기술은 효과가 서로 다르다. 첫째 기술은 셋에 하나쯤 효과가 없고, 그 대신 피해가 10 크다
export function giveEffects([a, b]) {
  if (!b.once) b = { ...b, effect: EFFECTS[b.deed][pick(b.name) % 4] };
  if (!b.once && pick(a.name + '첫째') % 3 === 0) return [{ ...a, effect: '', dmg: a.dmg + 10 }, b];
  const list = EFFECTS[a.deed]; let n = pick(a.name) % 4; while (list[n] === b.effect) n = (n + 1) % 4;
  return [{ ...a, effect: list[n] }, b];
}

// 대가: 피해가 100 이상인 기술은 쓸 때마다 큰 대가를 치른다. 기술의 종류에 어울리는 것 가운데 이름으로 고른다. 하는 일은 battle-rules.js의 RISK
const SELF = '나도 피해 40을 받는다.', SELF2 = '나도 피해 80을 받는다.', MILL = '내 덱 위의 카드 4장을 버린다.', WAIT = '한 차례 힘을 모아야 쓸 수 있다.', TEAM = '내 다른 카드 모두에게 피해 20을 준다.', EMPTY = '붙은 기력을 모두 버린다.', NAP = '쓰고 나면 이 카드가 잠든다.', HAND = '손에 든 카드 2장을 버린다.', TIRED = '다음 내 차례에 이 카드는 공격할 수 없다.';
const RISKS = { hit: [SELF, WAIT, EMPTY, TIRED, TEAM], guard: [TIRED, WAIT, SELF], crowd: [TEAM, HAND, SELF], draw: [MILL, HAND, NAP], scout: [MILL, HAND, TIRED], energy: [EMPTY, WAIT, MILL], heal: [NAP, MILL, EMPTY], talk: [HAND, TIRED, MILL], charm: [NAP, EMPTY, TEAM], trade: [HAND, MILL] };
export function giveRisks(moves) {
  const taken = new Set(); return moves.map(m => { if (m.effect === WILD) { const dmg = m.dmg + 20; m = { ...m, effect: '', dmg, risk: dmg >= 180 ? SELF2 : dmg >= 100 ? SELF : '나도 피해 10을 받는다.' }; } if (m.risk) { taken.add(m.risk); return m; } if (m.dmg < 100) return m; const list = m.dmg >= 180 ? [WAIT, EMPTY, SELF2] : RISKS[m.deed] || RISKS.hit; let n = pick(m.name + '대가') % list.length; if (taken.has(list[n])) n = (n + 1) % list.length; taken.add(list[n]); return { ...m, risk: list[n] }; });
}

/* ---------- 버전별 그림 말 바꾸기 ---------- */
const DYE = 'RBGPTOSNYIWK', PLAIN = 'KNSBGT'; // 옷 색. 양복, 군복은 차분한 색만
export function lookFor(look, version, seed, deed) {
  if (!version || look[0] === '@') return look;
  let words = look.split(' '); const wear = words[0][0], pool = ('sjmk'.includes(wear) ? PLAIN : DYE).replace(words[0][1], '');
  if (version < 3) words[0] = wear + pool[(seed * 7 + version * 5) % pool.length]; // 위업은 원래 옷 그대로
  if (version !== 2) { words = words.filter(w => w !== 'sm' && w !== 'fr'); words.push(['hit', 'guard', 'crowd'].includes(deed) ? 'fr' : 'sm', 'up'); }
  else { words = words.filter(w => w !== 'sm' && w !== 'fr').map(w => w[0] === '<' ? '>' + w.slice(1) : w[0] === '>' ? '<' + w.slice(1) : w); words.push('calm'); if (!words.some(w => w[0] === '<')) words.push('<lantern'); else if (!words.some(w => w[0] === '>')) words.push('>lantern'); }
  return words.join(' ');
}

/* ---------- 배경. 그림 칸은 (40, 122)부터 560 x 418 ---------- */
const fillRect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const poly = (c, col, s) => { c.fillStyle = col; c.fill(P(s)); };
const sky = (c, a, b) => { const g = c.createLinearGradient(0, 122, 0, 540); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(40, 122, 560, 418); };
const rays = (c, seed, col, alpha) => { c.save(); c.globalAlpha = alpha; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13 + seed % 7; c.moveTo(320 + Math.cos(a) * 170, 330 + Math.sin(a) * 170); c.arc(320, 330, 480, a, a + .05 + (i * 7 + seed) % 5 * .025); } c.fill(); c.restore(); };
const STAGE = {
  hit(c, T, s) { sky(c, '#7d3b2c', '#e2a468'); rays(c, s, '#ffe3b0', .5); for (let i = 0; i < 9; i++) { const x = 60 + i * 65 + (s * 13 + i * 29) % 30, h = 40 + (i * 37 + s) % 60; poly(c, i % 2 ? '#5e2519' : '#7a3322', `M${x - 34} 540 Q${x - 26} ${520 - h} ${x} ${470 - h} Q${x + 30} ${520 - h} ${x + 34} 540Z`); } for (let i = 0; i < 6; i++) { const x = 70 + i * 100, y = 150 + (i * 53 + s * 7) % 130; line(c, `M${x} ${y} l46 26`, 5, '#4a1d13'); poly(c, '#4a1d13', `M${x + 58} ${y + 33} l-20 -2 l8 -14Z`); } },
  guard(c, T, s) { sky(c, '#7f909e', '#d9d5cb'); const w = '#6f675f', d = '#544d47'; fillRect(c, w, 40, 300, 560, 240); for (let x = 40; x < 600; x += 70) fillRect(c, w, x, 262, 42, 42); c.strokeStyle = d; c.lineWidth = 4; c.beginPath(); for (let r = 0; r < 6; r++) { c.moveTo(40, 330 + r * 38); c.lineTo(600, 330 + r * 38); for (let x = 60 + r % 2 * 40; x < 600; x += 80) { c.moveTo(x, 330 + r * 38); c.lineTo(x, 368 + r * 38); } } c.stroke(); for (const x of [96, 544]) { fillRect(c, '#5a4034', x - 4, 150, 8, 116); poly(c, T.main, `M${x + 4} 152 L${x + 62} 172 L${x + 4} 196Z`); } },
  crowd(c, T, s) { sky(c, '#c98f6a', '#f0ddc0'); rays(c, s, '#fff', .35); for (let i = 0; i < 9; i++) { const x = 62 + i * 65, y = 178 + (i * 41 + s * 11) % 90; fillRect(c, '#5a4034', x - 3, y, 7, 330); poly(c, i % 3 ? '#f7efdf' : T.main, `M${x + 4} ${y} q26 -14 52 0 v36 q-26 14 -52 0Z`); } for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { c.fillStyle = r ? '#5b4538' : '#80634f'; c.fill(ell(58 + i * 54 - r * 24, 462 + r * 44, 27, 30)); c.fillRect(28 + i * 54 - r * 24, 482 + r * 44, 60, 80); } },
  scout(c, T, s) { sky(c, '#7fa3b8', '#f1dfc0'); c.fillStyle = '#fff3cf'; c.fill(ell(150 + s % 5 * 85, 214, 44)); for (const [x, y, k] of [[110, 190, 1], [430, 168, 1.3], [540, 236, .9]]) { c.fillStyle = 'rgba(255,255,255,.75)'; for (const d of [-30, 0, 30]) c.fill(ell(x + d * k, y - (d ? 0 : 12), 30 * k, 20 * k)); } poly(c, '#6b7f66', 'M40 400 Q120 330 210 400Z'); poly(c, '#7d9076', 'M430 400 Q510 310 600 400Z'); for (let r = 0; r < 4; r++) { c.fillStyle = ['#5d8398', '#4f7389', '#426379', '#365467'][r]; c.beginPath(); c.moveTo(40, 540); for (let x = 40; x <= 600; x += 10) c.lineTo(x, 392 + r * 36 + Math.sin(x * .05 + r * 2 + s) * 9); c.lineTo(600, 540); c.fill(); } },
  draw(c, T, s) { fillRect(c, '#5d4334', 40, 122, 560, 418); const K = ['#8c4434', '#35618f', '#6b7651', '#b08a3e', '#75507f', '#d8cab5', '#4f6d74']; for (let r = 0; r < 4; r++) { let x = 52, i = 0; while (x < 580) { const w = 18 + (i * 13 + r * 7 + s) % 18, h = 64 + (i * 19 + r * 5) % 24; fillRect(c, K[(i * 3 + r + s) % 7], x, 222 + r * 104 - h, w, h); fillRect(c, 'rgba(255,240,200,.5)', x + 3, 222 + r * 104 - h + 12, w - 6, 5); x += w + 3; i++; } fillRect(c, '#3d2a20', 40, 222 + r * 104, 560, 12); } c.save(); c.globalAlpha = .5; const g = c.createRadialGradient(320, 330, 30, 320, 330, 260); g.addColorStop(0, '#ffeab8'); g.addColorStop(1, 'rgba(255,234,184,0)'); c.fillStyle = g; c.fillRect(40, 122, 560, 418); c.restore(); },
  energy(c, T, s) { sky(c, T.sky[1], T.sky[0]); rays(c, s, '#fff', .3); poly(c, '#44403c', 'M40 268 Q110 250 140 190 L500 190 Q530 250 600 268 L600 292 L40 292Z'); for (let x = 150; x < 500; x += 22) line(c, `M${x} 194 L${320 + (x - 320) * 1.45} 284`, 4, '#5f5953'); fillRect(c, '#8c3f30', 40, 292, 560, 26); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#4f7a6c' : '#d9b45f'; c.fill(ell(60 + i * 40, 305, 11)); } for (const x of [66, 176, 440, 550]) fillRect(c, '#94523f', x - 13, 318, 26, 222); fillRect(c, '#b9ab97', 40, 500, 560, 40); fillRect(c, '#a0927e', 40, 516, 560, 6); },
  charm(c, T, s) { fillRect(c, '#54373f', 40, 122, 560, 418); c.save(); c.globalAlpha = .55; poly(c, '#ffe9b8', 'M230 122 L410 122 L560 540 L80 540Z'); c.restore(); poly(c, '#a98a6a', 'M40 484 L600 484 L600 540 L40 540Z'); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 320 + d * (270 - i * 34); poly(c, i % 2 ? '#8f3a35' : '#a94a42', `M${x - 24} 122 L${x + 24} 122 Q${x + 18 + d * 14} 340 ${x + 22} 510 L${x - 22} 510 Q${x - 18 + d * 14} 340 ${x - 24} 122Z`); } for (let i = 0; i < 8; i++) { c.fillStyle = '#b8554b'; c.beginPath(); c.arc(75 + i * 70, 122, 38, 0, Math.PI); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,240,205,.8)'; c.fill(ell(130 + (i * 97 + s * 31) % 380, 190 + (i * 67 + s * 17) % 250, 5)); } },
  heal(c, T, s) { sky(c, '#a9bf9d', '#eee6cb'); c.save(); c.globalAlpha = .5; c.fillStyle = '#fff'; c.fill(ell(320, 320, 210)); c.restore(); poly(c, '#7d9468', 'M40 450 Q200 400 330 444 Q460 486 600 430 L600 540 L40 540Z'); for (let i = 0; i < 16; i++) { const x = 54 + i * 37, y = 446 + (i * 31 + s) % 60; line(c, `M${x} ${y + 40} L${x} ${y}`, 5, '#54713f'); c.fillStyle = ['#f3efe0', '#e3a7ae', '#e8c766'][(i + s) % 3]; for (let k = 0; k < 5; k++) c.fill(ell(x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 7)); c.fillStyle = '#b9812e'; c.fill(ell(x, y, 5)); } for (let i = 0; i < 7; i++) { const x = 80 + (i * 83 + s * 19) % 480, y = 160 + (i * 59 + s * 7) % 190; fillRect(c, 'rgba(255,255,255,.85)', x - 4, y - 14, 8, 28); fillRect(c, 'rgba(255,255,255,.85)', x - 14, y - 4, 28, 8); } },
  trade(c, T, s) { sky(c, '#cdb58a', '#f3e6c8'); for (let i = 0; i < 3; i++) { const x = 46 + i * 188; fillRect(c, '#6f4f38', x, 262, 10, 278); fillRect(c, '#6f4f38', x + 162, 262, 10, 278); fillRect(c, '#8d6a4c', x, 432, 172, 108); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#f7efdf' : ['#a94a42', '#5b7286', '#6b7651'][(i + s) % 3]; c.beginPath(); c.moveTo(x - 6 + k * 31, 210); c.lineTo(x + 25 + k * 31, 210); c.lineTo(x + 25 + k * 31, 262); c.arc(x + 9.5 + k * 31, 262, 15.5, 0, Math.PI); c.fill(); } for (let k = 0; k < 7; k++) { c.fillStyle = ['#d9822f', '#c9402e', '#8b9470', '#e0b13c'][(k + i) % 4]; c.fill(ell(x + 20 + k * 22, 424 - k % 2 * 10, 14)); } } },
  work(c, T, s) { fillRect(c, '#b99a76', 40, 122, 560, 418); c.strokeStyle = '#a08260'; c.lineWidth = 4; c.beginPath(); for (let x = 96; x < 600; x += 56) { c.moveTo(x, 122); c.lineTo(x, 470); } c.stroke(); fillRect(c, '#7b5840', 40, 214, 560, 14); for (let i = 0; i < 8; i++) { const x = 72 + i * 70, k = (i + s) % 4; line(c, `M${x} 214 L${x} ${150 + k * 8}`, 8, '#5a4034'); if (k === 0) fillRect(c, '#77706a', x - 20, 138, 40, 22); else if (k === 1) poly(c, '#77706a', `M${x} 150 l24 -20 l4 34Z`); else if (k === 2) { c.fillStyle = '#a4683a'; c.fill(ell(x, 176, 20, 30)); } else { c.fillStyle = '#d9b45f'; c.fill(ell(x, 172, 17)); } } fillRect(c, '#8a6243', 40, 470, 560, 70); fillRect(c, '#a87a55', 40, 462, 560, 16); const g = c.createLinearGradient(420, 122, 200, 480); g.addColorStop(0, 'rgba(255,236,186,.6)'); g.addColorStop(1, 'rgba(255,236,186,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(400, 122); c.lineTo(560, 122); c.lineTo(380, 540); c.lineTo(110, 540); c.fill(); },
  dream(c, T, s) { sky(c, '#d98e78', '#f7dfae'); c.fillStyle = '#fff0c4'; c.fill(ell(320, 330, 150)); rays(c, s, '#fff6dc', .4); for (let i = 0; i < 8; i++) { const x = 70 + (i * 89 + s * 23) % 500, y = 160 + (i * 47 + s * 11) % 200; c.fillStyle = `rgba(255,255,255,${.35 + i % 3 * .15})`; for (const d of [-22, 0, 22]) c.fill(ell(x + d, y - (d ? 0 : 9), 22, 14)); } poly(c, '#b5705e', 'M40 450 Q160 380 290 440 Q420 392 600 446 L600 540 L40 540Z'); poly(c, '#97584b', 'M40 490 Q240 440 420 486 Q520 500 600 478 L600 540 L40 540Z'); },
  talk(c, T, s) { sky(c, '#9fb0b8', '#efe3cc'); for (const [x, y, k] of [[120, 210, 1.2], [510, 190, 1.4], [330, 160, 1]]) { c.fillStyle = 'rgba(255,255,255,.7)'; for (const d of [-32, 0, 32]) c.fill(ell(x + d * k, y - (d ? 0 : 14), 32 * k, 22 * k)); } for (const [x, d, col] of [[92, 1, T.main], [548, -1, '#5b7286']]) { fillRect(c, '#5a4034', x - 5, 160, 10, 380); poly(c, col, `M${x} 164 q${d * 50} -16 ${d * 110} 6 l0 70 q${d * -60} -16 ${d * -110} 0Z`); c.fillStyle = '#f7efdf'; c.fill(ell(x + d * 56, 202, 17)); } fillRect(c, '#8c5a44', 40, 474, 560, 66); fillRect(c, '#a87458', 40, 466, 560, 16); }
};
STAGE.dark = STAGE.hit;
function night(c, T, s) {
  sky(c, '#1f2740', '#6d6a86'); for (let i = 0; i < 34; i++) { c.fillStyle = i % 4 ? 'rgba(255,248,220,.75)' : '#ffe9a8'; c.fill(ell(50 + (i * 97 + s * 41) % 540, 134 + (i * 61 + s * 23) % 230, 1.6 + i % 3)); }
  const mx = s % 2 ? 480 : 160; const g = c.createRadialGradient(mx, 214, 30, mx, 214, 150); g.addColorStop(0, 'rgba(255,240,190,.75)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(40, 122, 560, 418); c.fillStyle = '#ffeebb'; c.fill(ell(mx, 214, 52)); c.fillStyle = '#ecd592'; c.fill(ell(mx - 14, 204, 10)); c.fill(ell(mx + 16, 228, 13));
  poly(c, '#3f4260', 'M40 430 Q130 330 230 420 Q330 340 430 424 Q520 350 600 410 L600 540 L40 540Z'); poly(c, '#2c2e47', 'M40 470 Q200 430 330 466 Q470 500 600 452 L600 540 L40 540Z');
  c.save(); c.globalAlpha = .85; if (s % 3 === 0) for (const x of [70, 560]) { fillRect(c, '#22233a', x - 6, 330, 12, 210); for (let k = 0; k < 4; k++) poly(c, '#22233a', `M${x} ${300 + k * 38} l${46 + k * 9} 56 l${-92 - k * 18} 0Z`); } else if (s % 3 === 1) { poly(c, '#22233a', 'M380 430 Q420 420 436 384 L556 384 Q572 420 600 430 L600 446 L380 446Z'); fillRect(c, '#22233a', 404, 446, 180, 94); for (const x of [428, 476, 524]) fillRect(c, '#ffd98a', x, 460, 28, 34); } else { c.strokeStyle = '#22233a'; c.lineWidth = 13; c.stroke(P('M40 170 Q130 190 190 156 M112 180 Q130 220 170 232')); for (let i = 0; i < 9; i++) { c.fillStyle = '#d9a3ad'; c.fill(ell(60 + (i * 47) % 140, 160 + (i * 29) % 76, 9)); } } c.restore();
}
export function backdrop(c, card, T) { const s = card.no * 3 + card.version; if (card.version !== 2) STAGE[card.deed](c, T, s); else night(c, T, s); }

/* ---------- 겉모습 ---------- */
// 카드 그림판. 좌표는 640 x 896 그대로 쓰고 실제로는 FINE배로 촘촘하게 그린다
export let FINE = 1.5;
export function atScale(f, fn) { const old = FINE; FINE = f; try { return fn(); } finally { FINE = old; } } // 작게 보일 그림은 처음부터 작게 그려 시간을 아낀다
export const canvas = (w, h) => {
  const F = FINE, k = document.createElement('canvas'), c = k.getContext('2d'); k.width = Math.round(w * FINE); k.height = Math.round(h * FINE); k.fine = FINE; k.wide = w; k.tall = h; c.scale(FINE, FINE); if (F < 1) c.imageSmoothingQuality = 'high';
  const set = c.setTransform.bind(c), draw = c.drawImage.bind(c); c.setTransform = (a, b, d, e, x, y) => set(a * F, b * F, d * F, e * F, x * F, y * F);
  c.drawImage = (i, ...a) => { const f = i.fine; if (!f) return draw(i, ...a); if (a.length === 2) return draw(i, a[0], a[1], i.wide, i.tall); if (a.length === 8) for (let n = 0; n < 4; n++) a[n] *= f; draw(i, ...a); }; return k;
};
const HUES = ['#ff9aa2', '#ffc58f', '#fff3a0', '#a8ecb0', '#9adcf5', '#b3b0ff', '#f3a6e6'];
const spectrum = (c, W, H, turns = 1) => { const g = c.createLinearGradient(0, 0, W, H * .8), n = HUES.length * turns; for (let i = 0; i <= n; i++) g.addColorStop(i / n, HUES[i % HUES.length]); return g; };
// 그림 칸을 채우는 홀로그램 무늬
// 빛나는 카드의 바깥 테두리: 은색이나 검은색 금속 위에 홀로그램 조각. 모서리는 더 두껍다
export const RIM = 26, RIM_ROUND = 48; // 3D에서 흐르는 빛(lobby.js의 foil)도 같은 모양을 쓴다
export function metalRim(k, metal, seed) {
  const c = k.getContext('2d'), W = k.wide, H = k.tall, dark = metal === 'black'; c.save();
  const ring = new Path2D(); ring.rect(0, 0, W, H); ring.roundRect(RIM, RIM, W - RIM * 2, H - RIM * 2, RIM_ROUND); c.clip(ring, 'evenodd');
  const g = c.createLinearGradient(0, 0, W, H); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, dark ? (i % 2 ? '#3a3b46' : '#0d0d12') : (i % 2 ? '#f4f6f9' : '#8f969f')); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) for (const up of [0, 1]) { const n = (x * 7 + y * 13 + up * 97 + seed * 31) / 32 | 0; c.fillStyle = HUES[n % HUES.length]; c.globalAlpha = (dark ? .05 : .08) + n % 4 * (dark ? .07 : .1); c.beginPath(); c.moveTo(x + up * 32, y + up * 32); c.lineTo(x + 32, y); c.lineTo(x, y + 32); c.fill(); }
  c.globalAlpha = 1; c.restore(); c.lineWidth = 4; c.strokeStyle = dark ? '#8a8d9c' : '#fbfcfe'; c.beginPath(); c.roundRect(RIM, RIM, W - RIM * 2, H - RIM * 2, RIM_ROUND); c.stroke(); return k;
}
export function prism(c, W, H, seed, soft = 1) { // soft: 실제 그림 위에서는 얼굴이 보이게 약하게
  c.save(); c.globalAlpha = .62; c.fillStyle = spectrum(c, W, H, 2); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .9 * soft;
  for (let y = 0; y < 14; y++) for (let x = 0; x < 13; x++) { const u = 40 + x * 46 + y % 2 * 23, v = 130 + y * 32; c.fillStyle = (x * 7 + y * 5 + seed) % 3 ? '#fff' : '#9a8fb0'; c.beginPath(); c.moveTo(u, v - 16); c.lineTo(u + 23, v); c.lineTo(u, v + 16); c.lineTo(u - 23, v); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const x = 60 + (i * 131 + seed * 37) % 520, y = 140 + (i * 83 + seed * 13) % 380, r = 7 + i % 4 * 5; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
  c.restore();
}
export function coat(k, finish, figure, full) { // 다 그린 그림에 색을 입힌다. figure는 배경이 투명한 인물 그림
  if (!finish || finish === 'holo') return k; const W = k.wide, H = k.tall, out = canvas(W, H), c = out.getContext('2d'); c.drawImage(k, 0, 0);
  const lay = (mode, alpha, fill) => { c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.fillStyle = fill; c.fillRect(0, 0, W, H); };
  if (finish === 'rainbow') {
    if (!figure && !full) { c.save(); c.beginPath(); c.rect(40, 122, 560, 418); c.clip(); lay('screen', .3, spectrum(c, W, H)); c.restore(); } // 그림 칸만 밝게 해서 색이 살아나게 한다
    lay('color', figure ? .16 : full ? .5 : .85, spectrum(c, W, H)); lay('soft-light', figure ? .35 : full ? .75 : .55, spectrum(c, H, W, 2));
    if (!figure) { // 얼굴 둘레는 본래 그림을 다시 얹어 누구인지 또렷하게 보이게 한다
      const keep = canvas(W, H), x = keep.getContext('2d'), g = x.createRadialGradient(320, 290, 60, 320, 290, 270); x.drawImage(k, 0, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .7; c.drawImage(keep, 0, 0);
    }
  }
  else if (finish === 'gold') { const g = c.createLinearGradient(0, 0, W, H); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#fff2b8' : '#a87418'); lay('color', figure ? .72 : .95, '#e2a92c'); lay('soft-light', figure ? .45 : .8, g); }
  else { lay('saturation', 1, '#808080'); lay('multiply', figure ? .5 : 1, '#efe6d4'); lay('soft-light', .35, '#000'); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(k, 0, 0); c.globalCompositeOperation = 'source-over'; return out;
}
