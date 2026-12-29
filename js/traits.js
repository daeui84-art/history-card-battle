// 특성. 첫째 기술 대신 가진 능력이다. passive는 판에 있으면 저절로 되고, active는 내 차례에 한 번 눌러서 쓰며 공격하지 않아도 되고 차례도 끝나지 않는다
// 패시브가 하는 일은 여기에, 액티브가 하는 일은 battle-rules.js의 ACT에 있다
import { pick, deedOf, PLAINLY } from './variants.js';
import { roleOf, lineOf } from './roles.js';

// 카드를 뽑거나 상대에게 무엇을 하는 특성은 모두 저절로 되는 패시브이고, 여러 장이 있어도 한 번만 되면 글 끝에 (중첩 불가)를 붙인다(사용자 결정). 액티브는 고를 것이 있을 때만 쓴다
// 이 카드에: hit 주는 피해, less 받는 피해 줄이기, thorn 되돌려 주기, drain 때린 카드의 기력 없애기, sturdy 한 번에 안 쓰러짐, burst 쓰러뜨린 카드에 피해, loot 쓰러뜨리면 뽑기, pass 쓰러지면 기력 넘기기, enter 놓거나 진화할 때
// 내 편에: aura 다른 카드에 주는 도움, face 바로 앞 상대의 피해 줄이기, freeAll 기력 없이 바꾸기, walk 한 번 더 이동. 앞열에서 막기: noHelp 지원, noGear 도구, noGrow 앞열 진화
// 내 차례가 시작될 때(battle-rules.js dawn): draw, fill, power 벤치에 기력, refuel, mend, snipe, sting, gnaw, hand 피해 옮기기
export const PASSIVE = {
  '내 차례마다 카드를 1장 더 뽑는다. (중첩 불가)': { draw: 1 }, '내 차례에 손이 4장보다 적으면 4장이 될 때까지 뽑는다. (중첩 불가)': { fill: 4 }, '내 차례마다 덱의 기력 카드 1장을 벤치 카드에 붙인다. (중첩 불가)': { power: 1 }, '내 차례마다 버린 기력 카드 1장을 이 카드에 붙인다. (중첩 불가)': { refuel: 1 },
  '내 차례마다 내 카드 모두의 체력을 10 회복한다. (중첩 불가)': { mend: 10 }, '내 차례마다 가장 약해진 상대 앞줄 카드에 피해 20을 준다. (중첩 불가)': { snipe: 20 }, '내 차례마다 다친 상대 카드 모두에게 피해 10을 준다. (중첩 불가)': { sting: 10 }, '내 차례마다 이 카드 바로 앞의 상대 카드에 피해 20을 준다. (중첩 불가)': { gnaw: 20 }, '내 차례마다 내 카드의 피해 20을 상대 앞줄 카드로 옮긴다. (중첩 불가)': { hand: 20 },
  '이 카드가 앞열에 있으면 상대는 지원 카드를 쓸 수 없다.': { noHelp: true }, '이 카드가 앞열에 있으면 상대는 도구 카드를 붙일 수 없다.': { noGear: true }, '이 카드가 앞열에 있으면 상대의 앞열 카드는 진화할 수 없다.': { noGrow: true }, '바로 앞에 선 상대 카드가 주는 피해를 30 줄인다. (중첩 불가)': { face: 30 },
  '받은 피해 20마다 주는 피해가 10 늘어난다. 60까지 늘어난다.': { hit: u => Math.min(60, Math.floor(u.hurt / 20) * 10) }, '지난 상대 차례에 내 카드가 쓰러졌다면 피해가 80 늘어난다.': { hit: (u, k, t, half, grown, { g, m }) => m.fell && m.fell === g.n - 1 ? 80 : 0 }, '위업과 악명 카드에게 피해를 70 더 준다.': { hit: (u, k, t, half, grown, { top }) => top === 3 ? 70 : 0 }, '내 벤치 카드가 3장 이상이면 피해가 50 늘어난다.': { hit: (u, k, t, half, grown, { m }) => m.back.length >= 3 ? 50 : 0 }, '이 카드에 붙은 기력 1개마다 피해가 10 늘어난다.': { hit: u => Math.min(50, u.en * 10) },
  '다치지 않았을 때 받는 피해를 60 줄인다.': { less: (by, t) => t.hurt ? 0 : 60 }, '위업과 악명 카드에게 받는 피해를 60 줄인다.': { less: (by, t, top) => top === 3 ? 60 : 0 }, '다치지 않았다면 한 번에 쓰러지지 않고 체력 10이 남는다.': { sturdy: true }, '이 카드를 공격한 카드에 피해 30을 준다.': { thorn: 30 }, '이 카드를 공격한 카드는 기력 1개를 잃는다.': { drain: 1 }, '공격받아 쓰러지면 공격한 카드에 피해 70을 준다.': { burst: 70 },
  '상대를 쓰러뜨리면 카드를 3장 뽑는다.': { loot: 3 }, '쓰러지면 붙은 기력을 모두 내 다른 카드로 넘긴다.': { pass: true }, '판에 놓거나 진화할 때마다 카드를 1장 뽑는다.': { enter: 'draw' }, '판에 놓거나 진화할 때마다 덱의 기력 카드 2장을 붙인다.': { enter: 'fuel' }, '판에 놓거나 진화할 때마다 상대 앞줄 카드에 피해 30을 준다.': { enter: 'zap' }, '판에 놓거나 진화할 때마다 버린 아이템 카드 1장을 가져온다.': { enter: 'salvage' },
  '내 카드는 모두 기력 없이 벤치 카드와 바꾼다. (중첩 불가)': { freeAll: true }, '내 차례마다 이동을 한 번 더 할 수 있다. (중첩 불가)': { walk: true }, '내 다른 카드의 피해가 20 늘어난다. (중첩 불가)': { aura: { hit: () => 20 } }, '내 다른 카드가 받는 피해를 20 줄인다. (중첩 불가)': { aura: { less: () => 20 } }
};
const P = Object.keys(PASSIVE), by = k => P.find(t => k in PASSIVE[t]), on = k => P.find(t => PASSIVE[t].enter === k), says = w => P.find(t => t.includes(w)), CURE = '내 카드 한 장의 체력을 40 회복한다.', MOVE = '내 카드에 붙은 기력 1개를 다른 카드로 옮긴다.', PAIN = '이 카드가 피해 30을 받고 버린 기력 2장을 내 카드에 붙인다.', TRADE = '전투판에 있는 내 카드 두 장의 자리를 바꾼다.';
export const ACTIVE = [CURE, MOVE, PAIN, TRADE];
export const SHIELD = '내 다른 카드가 받는 피해를 20 줄인다. (중첩 불가)'; const CHEER = '내 다른 카드의 피해가 20 늘어난다. (중첩 불가)';
const FIT = { // 역할마다 어울리는 특성
  tank: [says('다치지 않았을 때'), by('sturdy'), by('thorn'), by('face'), by('noGrow'), says('위업과 악명 카드에게 받는'), by('burst')], dealer: [says('받은 피해 20마다'), says('지난 상대 차례'), says('피해를 70 더'), by('loot'), says('붙은 기력 1개마다'), on('zap'), by('gnaw')],
  healer: [CURE, by('mend'), by('hand'), PAIN], helper: [by('draw'), by('fill'), by('refuel'), by('power'), on('salvage'), on('draw'), MOVE, by('pass')], foil: [by('noHelp'), by('noGear'), by('drain'), by('snipe'), by('sting'), TRADE, by('freeAll'), by('walk')], even: [CHEER, SHIELD, says('내 벤치 카드가'), on('fuel'), by('burst')]
};
const ONLY = { healer: [CURE, by('mend'), by('hand')], helper: [by('draw'), by('fill'), by('power'), by('refuel'), MOVE], foil: [by('snipe'), by('sting'), by('noHelp'), SHIELD, CHEER] }; // 둘째 기술 없이 특성만 있는 인물
const NAMED = { 허준: CURE, 장영실: by('refuel'), 제갈량: TRADE, 유관순: CHEER, 클레오파트라: by('noHelp'), 김구: SHIELD, 나이팅게일: by('mend'), 방정환: CHEER, 이순신: '', 세종대왕: by('draw'), 강감찬: '', 광개토대왕: '', '칭기즈 칸': '', '병사(총)': '', '병사(대포)': '', 척탄병: '', 저격수: '', 화승총병: '', 서얼: '', 집사: '', '신문팔이 소년': '' };
const MORE = { 의녀: CURE, 의원: by('mend'), 대장장이: MOVE, 농부: by('refuel'), 악공: CHEER, 광대: by('sting'), 훈장: by('draw'), 이야기꾼: by('fill') }; // 특성만 있는 인물로 정해 둔 사람
const GOT = new Map();
export function traitOf(b) { if (!GOT.has(b.name)) GOT.set(b.name, choose(b)); return GOT.get(b.name); } // [효과 글, 특성만 있는지]. 없으면 null
function choose(b) {
  if (PLAINLY.includes(b.name)) return null; // 독재·침략 인물에게는 특별한 능력을 주지 않는다
  if (MORE[b.name]) return [MORE[b.name], true]; if (b.name in NAMED) return NAMED[b.name] ? [NAMED[b.name], false] : null;
  const r = roleOf(b), h = pick(b.name + '특성') % 100, n = pick(b.name + '특성 고르기'); if (h < 9 && ONLY[r] && lineOf(b) < 2 && !b.moves.some(m => deedOf(m.name, b.look).deed === 'hit')) return [ONLY[r][n % ONLY[r].length], true]; return h < 30 ? [FIT[r][n % FIT[r].length], false] : null;
}
export const widen = b => { const t = traitOf(b); if (t) GOT.set(b.name, [t[0], false]); }; // 같은 특성만 있는 인물이 이미 있으면 둘째 기술도 갖는다
// 첫째 기술 자리에 특성을 넣는다. 이름은 첫째 기술의 이름을 그대로 쓴다
export function withTrait(b, moves) { const t = traitOf(b); if (!t) return moves; const a = { name: moves[0].name, deed: moves[0].deed, trait: PASSIVE[t[0]] ? 'passive' : 'active', effect: t[0], cost: 0, dmg: 0 }; return t[1] ? [a] : [a, ...moves.slice(1)]; }
export const SAY = { passive: '패시브', active: '액티브' };
