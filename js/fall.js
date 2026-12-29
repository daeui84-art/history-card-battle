// 악인의 몰락 기술: 권세가 무너지는 이야기의 기술은 쓰는 카드도 쓰러지거나 다치고, 그 대신 피해가 커지거나 카드를 뽑거나 상대의 손을 줄인다
// 무너짐(DOWN)은 이 카드가 쓰러져 상대가 점수를 얻으므로 이득이 크고, 다침(HURT)은 이득이 작다
export const DOWN = '이 카드도 쓰러진다.', HURT = '나도 피해 30을 받는다.';
const HAND = '상대 손에서 카드 1장을 버리게 한다.', HANDS = '상대 손에서 카드 2장을 버리게 한다.', TWO = '카드를 2장 뽑는다.', THREE = '카드를 3장 뽑는다.';
const KIND = { // [늘어나는 피해, 효과, 대가, 가장 적은 기력]
  '무너짐 피해': [100, '', DOWN, 3], '무너짐 뽑기': [60, THREE, DOWN, 3], '무너짐 버리기': [60, HANDS, DOWN, 3],
  '다침 피해': [50, '', HURT, 1], '다침 뽑기': [30, TWO, HURT, 1], '다침 버리기': [30, HAND, HURT, 1]
};
const FALLS = Object.fromEntries(Object.entries({
  '무너짐 피해': '궁궐의 마지막 밤,역모가 들통난 밤,무너지는 상나라,경비대의 배신,텅 빈 금고,오크라코크의 밤',
  '무너짐 뽑기': '무너진 권세,무너지는 진나라,물에 빠진 보물,도깨비의 벌,달빛 도주,앨커트래즈 감옥,무너진 거짓말,슬픈 밤,네바강의 밤,샌프란시스코역,무조건 항복',
  '무너짐 버리기': '최영의 심판,분노한 백성,암행어사 출두,도쿄 재판,밀림 속 도망,몰락의 밤,하얼빈역,법정에 선 권력,빼앗긴 콩고,불타는 로마,베를린 함락,무너진 파시즘',
  '다침 피해': '삼별초 공격,제비 다리 부러뜨리기,여포를 양아들로,한밤의 기습,아들 앞의 후회,파나마 습격,조선 침략,종단 정책,불붙은 수염,침략 전쟁,에스파냐 내전,어머니의 진실',
  '다침 뽑기': '유배지의 밤,재물 긁어모으기,쫓겨난 정승,한밤의 도망,생일잔치,미오성의 보물,외로운 귀양길,대헌장 서명,보물 지도의 밤,감옥 탈출,돌려막기,사우디로 망명,이자겸의 난,무지개 꿈,배 가라앉히기,황금 욕심,그믐밤 담 넘기,흥청망청',
  '다침 버리기': '몰래 꾸민 일,억지 세금,이재명의 의거,풀려난 범인,105인 사건,낙양 불태우기,무릎 꿇은 동상,금서 불태우기,노브고로드 약탈,탈세,책 불태우기,대숙청,폭군,파시즘 독재'
}).flatMap(([k, l]) => l.split(',').map(n => [n, k])));
export const fallOf = m => KIND[FALLS[m.name]];
// 한 카드에 몰락 기술이 둘이면 둘째에만 붙인다. 두 장을 함께 때리는 카드는 늘어나는 피해도 적다
export function giveFalls(b, moves, reach) {
  if (!b.bad) return moves; const last = moves.findLastIndex(m => !m.trait && !m.once && fallOf(m));
  return moves.map((m, k) => { if (k !== last) return m; const [more, effect, risk, cost] = fallOf(m); return { ...m, dmg: m.dmg + (['two', 'pierce', 'rear'].includes(reach) ? Math.round(more * .06) * 10 : more), effect: effect === moves[1 - k]?.effect ? '' : effect, risk, cost: Math.max(cost, m.cost) }; });
}
