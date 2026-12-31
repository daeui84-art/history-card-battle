// 60장으로 짜인 덱과 상자 그림. 새 덱은 DECKS에 하나 더하면 된다
import { shapeOf } from './box-shape.js';
import { BASE, CARDS, ENERGY, PRINTS, FONT, versionName, drawFace, drawCreature } from './cards.js';

// 2026-12-26 처음부터 다시 짰다. 덱마다 이기는 방법(plan)이 하나씩 있고, 그 방법을 돕는 특성과 카드를 모았다
// ai: AI만 쓰는 덱(뽑기에 나오지 않고, 전에 뜯었어도 내 덱으로 고를 수 없다)
// gift: 처음 시작할 때 선물로만 받는 덱(뽑기에 나오지 않는다)
// plain: 침략자와 독재자의 덱, star와 mate: 묶음 맨 위에 오는 두 주인공, men: 이름과 장수(기본-1진화-2진화), rest: 아이템 / 장소 / 도구 / 지원. 띄어쓰기는 _로 적고, 60장이 되게 나머지를 기력으로 채운다
export const DECKS = [
  { id: 'd-yi', name: '이순신 덱', line: '바다를 지켜라', star: '이순신', mate: '이사부', tone: ['#5f8fb0', '#2f5a7a', '#16324a'], plan: '바다의 힘을 모아 여러 장을 한꺼번에 때리는 덱',
    men: '이순신4-2-2 이사부3-2-1 수군3-1 문무왕2-1 뱃사공3 허준2-1',
    rest: '거북선2 비격진천뢰 화차 동의보감 쑥과_마늘2 / 한산도 울돌목 / 대신기전 두정갑 언월도 / 신문고2 의병_봉기 유인_작전 과거_시험 인재_등용 유레카' },
  { id: 'd-sejong', name: '세종대왕 덱', line: '한글과 과학의 힘', star: '세종대왕', mate: '장영실', tone: ['#cf6a4e', '#96392a', '#561d17'], plan: '내 차례마다 더 뽑고 기력을 더 붙여 크게 키우는 덱',
    men: '세종대왕4-2-2 장영실3-2-1 최윤덕3 박연3-1 정도전2-1 이황2-1 황희2',
    rest: '훈민정음_해례본 자격루 측우기2 쑥과_마늘2 어사화 / 경복궁 성균관 / 여의주2 언월도 / 신문고 집현전_학사들2 훈민정음_반포 스승의_가르침 과거_시험' },
  { id: 'd-gwang', name: '광개토대왕 덱', line: '만주를 달려라', star: '광개토대왕', mate: '을지문덕', tone: ['#c99a4a', '#8d6228', '#4f3514'], plan: '튼튼한 앞열로 밀어붙이며 빠르게 공격하는 덱',
    men: '광개토대왕4-2-2 을지문덕3-2-1 주몽2-1 우거왕3 온조2-1 박제상2-1 소수림왕2',
    rest: '활과_화살 갑옷 인삼 칠지도 쑥과_마늘 / 광개토대왕릉비 장군총 / 군마 팽배 언월도 / 신문고 와신상담 두레 과거_시험 불씨_나누기' },
  { id: 'd-yu', name: '유관순 덱', line: '대한 독립 만세', star: '유관순', mate: '안중근', tone: ['#8f857c', '#5b524b', '#302a26'], plan: '서로 힘을 북돋아 함께할수록 강해지는 덱',
    men: '유관순4-2-2 안중근3-2-1 강주룡3-1 김구2-1 이준2-1 이봉창2-1 심훈2',
    rest: '태극기2 독립_선언서 쑥과_마늘2 / 탑골_공원 상하이_임시_정부_청사 / 나팔 약주머니 언월도 / 신문고 만민_공동회 의병_봉기2 다시_모인_의병 과거_시험' },
  { id: 'd-khan', name: '칭기즈 칸 덱', line: '초원을 넘어 세계로', star: '칭기즈 칸', mate: '쿠빌라이 칸', tone: ['#8ea565', '#576b38', '#2f3d1d'], plan: '한 장에 기력을 몰아주고 뒷열까지 휩쓰는 덱',
    men: '칭기즈_칸4-2-2 쿠빌라이_칸3-2-1 티무르3-1 살리타3-1 야율아보기 이븐_바투타2',
    rest: '풍차2 비단 나침반 쑥과_마늘2 / 자금성 만리장성 / 군마 여의주 등자 / 신문고2 비단길_교역 모내기 불씨_나누기 유레카' },
  { id: 'd-napo', name: '나폴레옹 덱', line: '혁명의 불꽃', star: '나폴레옹', mate: '조지 워싱턴', tone: ['#7c86b8', '#465089', '#242a50'], plan: '놓고 진화할 때마다 상대를 때리고, 낙향으로 다시 꺼내는 덱',
    men: '나폴레옹4-2-2 조지_워싱턴3-2-1 들라크루아2-1 산마르틴3-1 볼리바르3 올랭프_드_구주2-1',
    rest: '천도복숭아2 쑥과_마늘 증기_기관 몽유도원도 / 개선문 바스티유_감옥 / 언월도 군마 가시_방패 / 신문고2 낙향2 르네상스 권토중래 인재_등용' },
  { id: 'd-cleo', name: '클레오파트라 덱', line: '나일강의 여왕', star: '클레오파트라', mate: '람세스 2세', tone: ['#5fa39a', '#2f6f69', '#173f3c'], plan: '상대의 지원 카드를 막고 단단히 버티는 덱',
    men: '클레오파트라4-2-2 람세스_2세3-2-1 이집트_서기관2 하트셉수트2-1 투탕카멘3-1 아크나톤2-1',
    rest: '황금_가면 파피루스 로제타석2 / 기자의_대피라미드 아부심벨_신전 / 판금_갑옷 여의주 곱은옥_목걸이 / 신문고 암호_해독 어사_출두 모내기 유레카' },
  { id: 'd-edison', name: '에디슨 덱', line: '번쩍이는 발명', star: '에디슨', mate: '테슬라', tone: ['#a48ab5', '#6b5180', '#3a2a49'], plan: '아이템을 되풀이해 쓰며 조금씩 깎아 내는 덱',
    men: '에디슨4-2-2 테슬라3-2-1 맥스웰3-1 와트2-1 벤저민_프랭클린3-1 애덤_스미스2 라이트_형제2',
    rest: '전구 전화기 증기_기관 축음기 다이너마이트 쑥과_마늘 / 자유의_여신상 에펠탑 / 여의주 풀무 / 신문고2 산업_혁명 대장간 물산_장려_운동 유레카' },
  { id: 'd-choe', name: '최영 덱', line: '고려를 지켜라', star: '최영', mate: '공민왕', tone: ['#c2a35a', '#6f6a3c', '#2d3222'], plan: '오래 버티며 회복하고 반격하는 덱',
    men: '최영4-2-2 공민왕3-2-1 일연3-1 강감찬3-1 최무선2-1 태조_이성계3-1 정몽주',
    rest: '신라_금관 고려청자 금속_활자 인삼 쑥과_마늘2 / 해인사 만월대 / 무예도보통지 가시_방패 두정갑 / 신문고2 진대법 과거_시험 온고지신 인재_등용' },
  { id: 'd-alex', name: '알렉산드로스 덱', line: '세상 끝까지', star: '알렉산드로스', mate: '카이사르', tone: ['#d3a574', '#9a5234', '#451c17'], plan: '적은 기력으로 먼저 때리고 군단이 뒤를 받치는 덱',
    men: '알렉산드로스4-2-2 카이사르3-2-1 로마_군단병3 스파르타_전사2 아리스토텔레스2-1 검투사2-1',
    rest: '글라디우스 월계관 트로이_목마 로마_주사위 쑥과_마늘2 / 파르테논_신전 페르세폴리스 / 로마_방패 언월도 군마 / 신문고2 헬레니즘 과거_시험 유레카' },
  { id: 'd-king', name: '마틴 루서 킹 덱', line: '나에게는 꿈이 있습니다', star: '마틴 루서 킹', mate: '간디', tone: ['#c98a5a', '#7a4a3a', '#33201f'], plan: '많이 뽑고 동료를 가득 세워 함께 나아가는 덱',
    men: '마틴_루서_킹4-2-2 간디3-2-1 해리엇_터브먼3-2 로자_파크스2-1 왕가리_마타이2-1 참정권_운동가2-1',
    rest: '인권_선언문 전화기 종이 라디오 쑥과_마늘2 / 링컨_기념관 금문교 / 나팔 비단_주머니 부적 / 신문고 만민_공동회 과거_시험 다시_모인_의병 유레카' },
  { id: 'd-pirate', name: '검은 수염 덱', line: '바다의 무법자들', star: '검은 수염', mate: '헨리 모건', tone: ['#5d7f86', '#2f4b57', '#131f2b'], plan: '쓰러질수록 거세지고 쓰러뜨리면 더 뽑는 덱',
    men: '검은_수염4-2-2 헨리_모건3-2-1 해적3-1 해적_선장3-1 캡틴_키드2-1 빌리_더_키드2-1',
    rest: '보물_상자2 나침반 쑥과_마늘2 / 런던탑 이스터섬 / 화약통 가죽_갑옷 전리품_자루 / 신문고2 와신상담2 권토중래 인재_등용' },
  { id: 'd-tyrant', name: '동탁 덱', line: '폭군들의 시대', star: '동탁', mate: '네로', tone: ['#a34a35', '#5f2420', '#260e12'], plan: '쓰러지면서도 상대에게 큰 피해를 돌려주는 덱',
    men: '동탁4-2-2 네로3-2-1 이반_4세3-1 블라드_3세2-1 조고3-1 상나라_주왕3-1',
    rest: '황금_가면 옥새 비단 쑥과_마늘 / 콜로세움 만리장성 / 장창 두정갑 여의주 / 신문고2 권토중래 다시_모인_의병 과거_시험 유레카' },
  { id: 'd-yeonsan', name: '연산군 덱', line: '권세의 끝', star: '연산군', mate: '장녹수', tone: ['#8a5a86', '#4d2f52', '#211427'], plan: '도구를 막고 기력을 되살려 센 기술을 거듭 쓰는 덱',
    men: '연산군4-2-2 장녹수3-2-1 임견미3-1 조병갑3-1 유자광3-1 김종직3',
    rest: '고려청자 옥새 어사화 쑥과_마늘2 / 창덕궁 청령포 / 언월도 여의주2 / 신문고2 유레카 과거_시험 인재_등용 급보' },
  { id: 'd-nolbu', name: '놀부 덱', line: '욕심은 끝이 없다', star: '놀부', mate: '변학도', tone: ['#b9853f', '#6b3d22', '#291410'], plan: '상대의 기력과 손을 빼앗으며 센 기술을 쓰는 덱',
    men: '놀부4-2-2 변학도3-2-1 산적3-2 사또2-1 이방2 도둑2-1',
    rest: '엽전_꾸러미 보물_상자 비단 증기_기관 쑥과_마늘2 / 하회마을 종로_시전_거리 / 쇠갈고리 전리품_자루 언월도 / 신문고2 암호_해독2 어사_출두 권토중래 유레카' },
  { id: 'd-capone', name: '알 카포네 덱', line: '뒷골목의 왕', star: '알 카포네', mate: '찰스 폰지', tone: ['#6c7078', '#363a44', '#14161d'], plan: '맷집으로 버티다가 묵직한 한 방을 날리는 덱',
    men: '알_카포네4-2-2 찰스_폰지3-2-1 빌리_더_키드3-1 도둑3-1 은행가2 소매치기2-1',
    rest: '조총 다이너마이트 송나라_지폐 증기_기관 쑥과_마늘2 / 자유의_여신상 타워_브리지 / 화약통 여의주2 / 신문고2 흉년 와신상담 과거_시험 불씨_나누기' },
  { id: 'd-axis', name: '히틀러 덱', line: '독재는 반드시 무너진다', plain: true, star: '히틀러', mate: '무솔리니', tone: ['#5d5854', '#3a3633', '#191716'], plan: '센 한 방에 기대지만 그만큼 스스로 무너지는 덱',
    men: '히틀러4-2-2 무솔리니3-2-1 괴벨스3-1 도조_히데키3-1 프랑코2-1 히로히토2-1',
    rest: '보물_상자 조총 증기_기관 쑥과_마늘2 / 콜로세움 베를린_장벽 / 여의주 사인검 판금_갑옷 / 신문고2 암호_해독 급보 과거_시험 불씨_나누기' },
  // 키워드 덱: 한 사람이 아니라 key와 어울리는 카드로만 짠다. icon: 상자 창문에 보이는 카드, pals: 상자에 함께 서는 두 사람
  { id: 'k-gun', key: '총포', name: '총포 덱', line: '총과 대포', star: '홍범도', mate: '나폴레옹', pals: ['최무선', '병사(총)'], icon: '천자총통', tone: ['#a08a5c', '#5f5534', '#2a2716'], plan: '총과 대포를 쏘는 카드만 모아 기력을 쏟아부으며 크게 때리는 덱',
    men: '홍범도4-2-2 나폴레옹3-2-1 병사(총)3-1 병사(대포)3-1 전차병2 의병2 포수3',
    rest: '화차 키푸 조총 증기_기관 쑥과_마늘2 / 초지진 남한산성 / 천자총통 홍이포 대신기전 / 신문고2 훈련도감 불씨_나누기 산업_혁명 유레카' },
  { id: 'k-folk', key: '백성', name: '백성 덱', line: '일하는 사람들', star: '전봉준', mate: '바우덕이', pals: ['농부', '대장장이'], icon: '호패', tone: ['#c4a05a', '#7d5a2c', '#392612'], plan: '백성과 직업 카드를 마음껏 불러 모으고 함께 회복하는 덱',
    men: '전봉준3-2-2 바우덕이2-1-1 목수2 각수2-1 짚신_장수2-1 농부2 어부2 뱃사공2 숯장이',
    rest: '호패2 측우기 증기_기관 태극기 쑥과_마늘2 / 하회마을 폼페이 / 보부상_장부 언월도 판금_갑옷 / 신문고 훈련도감 두레 장날 진대법' },
  { id: 'k-silla', key: '신라', name: '신라 덱', line: '천 년의 나라', star: '선덕여왕', mate: '진흥왕', pals: ['화랑', '김유신'], icon: '신라 금관', tone: ['#c98f8a', '#8a4a55', '#401f2c'], plan: '신라 사람과 신라 유물로만 짜서 회복과 공격을 고루 하는 덱',
    men: '선덕여왕3-2-1 진흥왕2-1-1 이사부2-1-1 화랑3-2 김유신2-1 관창2-1 원효2 사다함3',
    rest: '신라_금관 금동_대향로 주령구 증기_기관 쑥과_마늘2 / 첨성대 동궁과_월지 / 만파식적 청룡검 곱은옥_목걸이 / 신문고2 과거_시험 인재_등용 스승의_가르침 유레카' },
  { id: 'k-heal', key: '치료', name: '치료 덱', line: '아픈 사람 곁으로', star: '나이팅게일', mate: '허준', pals: ['의녀', '히포크라테스'], icon: '침통', tone: ['#d9c9ae', '#9a7f6a', '#4a3a33'], plan: '의사와 간호사가 내 카드를 끊임없이 치료하며 끝까지 버티는 덱',
    men: '나이팅게일3-2-1 이태석2-1-1 허준2-1-1 의원2-1 의녀2 위생병3 간호병3 장기려2-1 지석영2',
    rest: '페니실린2 동의보감 탕약 쑥과_마늘2 / 불국사 산치_대탑 / 침통 약주머니 부적 / 신문고2 진대법 명예혁명 과거_시험 유레카' },
  { id: 'k-three', key: '삼국지', name: '삼국지 덱', line: '세 나라 이야기', star: '제갈량', mate: '관우', pals: ['유비', '조조'], icon: '청룡검', tone: ['#7fae93', '#3c6e58', '#17362d'], plan: '위, 촉, 오의 영웅이 힘과 꾀를 모아 싸우는 덱',
    men: '제갈량3-2-1 관우3-2-1 조조3-2-1 유비4 장비3-1 손권2 화타2',
    rest: '죽간 불화살 칠지도 증기_기관 쑥과_마늘2 / 병마용갱 만리장성 / 손자병법 청룡검 쇠뇌 / 신문고2 유인_작전 안개_작전 인재_등용 과거_시험 유레카' },
  { id: 'k-knight', key: '기사', name: '기사 덱', line: '성을 지키는 맹세', star: '아서왕', mate: '잔 다르크', pals: ['기사', '견습 기사'], icon: '판금 갑옷', tone: ['#a9b3bd', '#586577', '#232b3a'], plan: '갑옷 두른 기사들이 앞을 막고 성벽 뒤에서 함께 찌르는 덱',
    men: '아서왕3-2-2 잔_다르크3-1-1 기사3 견습_기사3-1 영주2 이사벨_1세3 카롤루스_대제2-1 대장장이',
    rest: '월계관 투석기 증기_기관 장궁 쑥과_마늘2 / 노트르담_대성당 노이슈반슈타인성 / 판금_갑옷 장창 언월도 / 신문고2 인재_등용 과거_시험 불씨_나누기 유레카' },
  { id: 'k-art', key: '예술', name: '예술 덱', line: '붓과 음표', star: '고흐', mate: '베토벤', pals: ['모차르트', '비발디'], icon: '별이 빛나는 밤', tone: ['#6f93c4', '#33538f', '#152348'], plan: '그림과 음악으로 상대를 잠재우고 방해하는 덱',
    men: '고흐3-2-1 베토벤3-2-1 레오나르도_다빈치2-1-1 비발디3 보티첼리2 슈베르트 쇼팽2-1 조각가2 모차르트2-1',
    rest: '별이_빛나는_밤 모나리자 가야금 증기_기관 쑥과_마늘2 / 피렌체_대성당 시드니_오페라_하우스 / 거문고 언월도 두정갑 / 신문고2 르네상스 인재_등용 과거_시험 유레카' },
  { id: 'k-space', key: '우주', name: '우주 덱', line: '별을 향해', star: '닐 암스트롱', mate: '아인슈타인', pals: ['우주 비행사', '갈릴레이'], icon: '인공위성', tone: ['#8d7fc0', '#443a7a', '#17143a'], plan: '별을 본 사람과 우주로 간 사람이 기력을 모아 쏘아 올리는 덱',
    men: '닐_암스트롱4-2-2 아인슈타인2-1-1 우주_비행사3-1 유리_가가린2-1 케플러2 갈릴레이2 코페르니쿠스2 캐서린_존슨2',
    rest: '인공위성 혼천의 아스트롤라베 망원경 쑥과_마늘2 / 스톤헨지 첨성대 / 여의주2 언월도 / 신문고2 아폴로_계획2 스승의_가르침 과거_시험 유레카' },
  { id: 'k-shell', ai: true, key: '날탄', name: '날탄 덱', line: '한 발만 맞아라', star: '최무선', mate: '병사(방패)', pals: ['병사(대포)', '나세'], icon: '날탄', tone: ['#b8794a', '#6b3a24', '#26140f'], plan: '앞에서 버티고 상대를 묶어 둔 뒤 날탄을 거듭 쏘아 한 방에 쓰러뜨리는 덱',
    men: '최무선4-2-2 병사(방패)4 병사(대포)3-1 나세3 전차병2 포수2',
    rest: '날탄4 사진기2 나전_칠기함2 쑥과_마늘 / 초지진 울돌목 / 천자총통 판금_갑옷 / 날탄_장전3 신문고2 대장간2 유레카2' },
  { id: 'd-start', gift: true, name: '시작 덱', line: '모든 이야기의 첫걸음', star: '단군왕검', mate: '선덕여왕', tone: ['#7fb5a0', '#3f7a69', '#1b3f37'], plan: '처음을 연 인물들이 모인 덱. 튼튼한 단군왕검이 앞을 막고, 뒤에서 뽑고 회복하며 차근차근 키우는 덱',
    men: '단군왕검3-2-1 선덕여왕2-1-1 라이트_형제3-2 허준2-1 의병3 농부3',
    rest: '쑥과_마늘2 주먹밥2 주먹도끼 월계관 / 참성단 암사동_선사_유적 / 가죽_갑옷 언월도 / 신문고2 인재_등용2 스승의_가르침 과거_시험 유레카' },
  // AI만 쓰는 새 카드 덱(12-30). 12-29에 더한 인물(cast-late.js)로 짰다
  { id: 'a-states', ai: true, key: '고대 중국', name: '고대 중국 덱', line: '황하에서 시작된 이야기', star: '우임금', mate: '공자', pals: ['치우', '염파'], icon: '죽간', tone: ['#a9905c', '#6d4f2f', '#2c1d14'], plan: '튼튼한 장수가 앞을 막고, 우임금이 두 줄을 함께 때리는 덱',
    men: '우임금4-2-2 공자3-2-1 치우3-2 염파3 범려2-1 여불위2-1 전단3',
    rest: '죽간 청동_세발솥 고대_전차 증기_기관 쑥과_마늘2 / 병마용갱 만리장성 / 두정갑 여의주 언월도 / 신문고2 인재_등용 과거_시험 불씨_나누기 유레카' },
  { id: 'a-general', ai: true, key: '대장군', name: '대장군 덱', line: '말 위에서 천하를 보다', star: '위청', mate: '장료', pals: ['이광', '감녕'], icon: '고대 전차', tone: ['#b5654a', '#74322a', '#2f1316'], plan: '말 탄 장수들이 상대의 약한 곳을 골라 파고드는 덱',
    men: '위청4-2-2 장료3-2-1 이광2-1 여몽2-1 감녕2-1 반고2 하후돈3 장중경2',
    rest: '고대_전차 불화살 활과_화살 증기_기관 쑥과_마늘2 / 막고굴 황산벌 / 군마 전리품_자루 청룡검 / 신문고2 인재_등용 과거_시험 의병_봉기 유레카' },
  { id: 'a-sea-mid', ai: true, key: '지중해', name: '지중해 덱', line: '바다를 둘러싼 도시들', star: '아그리파', mate: '에파메이논다스', pals: ['호라티우스 코클레스', '아우렐리아누스'], icon: '그리스의 불', tone: ['#7fa0a8', '#3f6470', '#182c36'], plan: '단단한 방패 뒤에서 기력을 모아 한꺼번에 밀어붙이는 덱',
    men: '아그리파4-2-2 에파메이논다스3-2-1 아우렐리아누스3-1 파비우스_막시무스2-1 호라티우스_코클레스2-1 베스파시아누스2 로물루스2',
    rest: '올리브 월계관 그리스의_불 증기_기관 쑥과_마늘2 / 마라톤_평원 로마_포럼 / 로마_방패 언월도 군마 / 신문고2 과거_시험 불씨_나누기 인재_등용 유레카' },
  { id: 'a-castle', ai: true, key: '중세', name: '중세 덱', line: '성벽 너머의 함성', star: '헨리 5세', mate: '얀 지슈카', pals: ['빌헬름 텔', '고드프루아'], icon: '석궁', tone: ['#8f97a8', '#4b5268', '#1b1f30'], plan: '다칠수록 거세지고 쓰러진 동료의 몫까지 되갚는 덱',
    men: '헨리_5세4-2-2 얀_지슈카3-2-1 해럴드_고드윈슨2-1 고드프루아2-1 에드워드_흑태자2-1 빌헬름_텔2-1 올가2-1',
    rest: '석궁 장궁 대헌장 증기_기관 쑥과_마늘2 / 몽생미셸 런던탑 / 결사대_머리띠 사슬_장갑 언월도 / 신문고2 와신상담 인재_등용 과거_시험 유레카' },
  { id: 'a-africa', ai: true, key: '아프리카', name: '아프리카 덱', line: '큰 대륙의 왕들', star: '세츠와요', mate: '투트모세 3세', pals: ['에자나', '시바의 여왕'], icon: '앙크', tone: ['#d19a52', '#8f4f2a', '#3b1c14'], plan: '맷집 좋은 왕들이 앞에서 버티며 동료를 가득 불러 모으는 덱',
    men: '세츠와요4-2-2 투트모세_3세3-2-1 사모리_투레3-1 에자나2-1 손니_알리2-1 네페르타리2-1 랄리벨라2',
    rest: '앙크 스카라베 사자의_서 증기_기관 쑥과_마늘2 / 그레이트_짐바브웨 킬리만자로산 / 파라오의_지팡이 여의주 언월도 / 신문고2 나일강의_범람 불씨_나누기 과거_시험 유레카' },
  { id: 'a-voyage', ai: true, key: '항해', name: '항해 덱', line: '수평선 저 너머로', star: '카메하메하 1세', mate: '하이레딘 바르바로사', pals: ['헨리 허드슨', '베링'], icon: '육분의', tone: ['#5fa0b5', '#2b6280', '#10283e'], plan: '새 바다를 찾아 나서며 닿는 곳마다 골라 때리는 덱',
    men: '카메하메하_1세4-2-2 하이레딘_바르바로사3-2-1 베링3-1 헨리_허드슨3-2 피리_레이스2-1 샹플랭2-1 릴리우오칼라니2-1',
    rest: '육분의 나침반 세계_지도첩 증기_기관 쑥과_마늘2 / 베네치아 알렉산드리아_등대 / 삼지창 언월도 로마_방패 / 신문고2 대항해_시대 세계_일주 과거_시험 유레카' },
  { id: 'a-lab', ai: true, key: '실험실', name: '실험실 덱', line: '오늘은 성공할지도 몰라', star: '마르코니', mate: '윌리엄 허셜', pals: ['보일', '토리첼리'], icon: '현미경', tone: ['#a6b58a', '#5c7152', '#232f25'], plan: '전파와 별빛으로 상대의 기력과 손을 흩뜨리며 버티는 덱',
    men: '마르코니4-2-2 윌리엄_허셜3-2-1 디젤3-1 헤르츠3 토리첼리2-1 보일2-1 몽골피에_형제3',
    rest: '현미경 열기구 전신기 증기_기관 쑥과_마늘2 / 옥스퍼드_대학 달의_고요의_바다 / 여의주 언월도 회중시계 / 신문고2 전기_시대 실패는_성공의_어머니 과거_시험 유레카' },
  { id: 'a-song', ai: true, key: '노래', name: '노래 덱', line: '모두 함께 불러요', star: '마이클 잭슨', mate: '드보르자크', pals: ['유재하', '송흥록'], icon: '축음기', tone: ['#c58aa6', '#7a4468', '#2f1830'], plan: '노래로 상대를 재우고 다친 동료를 달래며 이어 가는 덱',
    men: '마이클_잭슨4-2-2 드보르자크3-2-1 송흥록2-1 유재하2-1 빌리_홀리데이2-1 파가니니2-1 신해철3 에디트_피아프2-1',
    rest: '축음기 라디오 가야금 증기_기관 쑥과_마늘2 / 시드니_오페라_하우스 서울_올림픽_주경기장 / 거문고 장구 언월도 / 신문고2 판소리_한마당 인재_등용 과거_시험 유레카' },
  { id: 'a-story', ai: true, key: '이야기', name: '이야기 덱', line: '책장을 넘기면', star: '톨킨', mate: '황순원', pals: ['린드그렌', '루이스 캐럴'], icon: '구텐베르크 성경', tone: ['#c9b48c', '#7c6248', '#30241d'], plan: '책장을 넘기듯 카드를 뽑고 힘을 모아 단숨에 뒤집는 덱',
    men: '톨킨4-2-2 황순원3-2-1 미야자와_겐지3-1 루이스_캐럴2-1 린드그렌2-1 애거사_크리스티2-1 윤석중2-1',
    rest: '구텐베르크_성경 타자기 안경 증기_기관 쑥과_마늘2 / 바티칸_도서관 구텐베르크_인쇄소 / 깃펜 여의주 언월도 / 신문고2 사가독서 스승의_가르침 과거_시험 유레카' },
  { id: 'a-free', ai: true, key: '독립군', name: '독립군 덱', line: '빼앗긴 들에 봄을', star: '이상룡', mate: '정세권', pals: ['이화림', '윤세주'], icon: '태극기', tone: ['#7d9b8c', '#40604f', '#182821'], plan: '한 사람이 놓일 때마다 힘을 보태 끝까지 함께하는 덱',
    men: '이상룡4-2-2 정세권3-2-1 이화림3-1 윤세주3 신규식2-1 어윤희2-1 김동삼2 이시영2',
    rest: '태극기2 독립_선언서 증기_기관 쑥과_마늘2 / 봉오동 정동_교회 / 나팔 언월도 군기 / 신문고2 의병_봉기 다시_모인_의병 과거_시험 유레카' },
  { id: 'a-goryeo', ai: true, key: '고려', name: '고려 덱', line: '북쪽 성을 지켜라', star: '송문주', mate: '강감찬', pals: ['이색', '박술희'], icon: '투석기', tone: ['#9c8a68', '#5a4c3c', '#231c1a'], plan: '선비와 장수가 손을 맞잡고 앞뒤를 함께 때리는 덱',
    men: '송문주4-2-2 강감찬3-2-1 이색3-1 이존오2-1 정몽주2-1 복지겸3-1 박술희2-1',
    rest: '투석기 활과_화살 고려청자 증기_기관 쑥과_마늘2 / 귀주성 항파두리 / 두정갑 언월도 청룡검 / 신문고2 산성_방어전 인재_등용 과거_시험 유레카' },
  { id: 'a-imjin', ai: true, key: '임진왜란', name: '임진왜란 덱', line: '일곱 해를 버티다', star: '정충신', mate: '이원익', pals: ['정운', '이장손'], icon: '비격진천뢰', tone: ['#b07a5a', '#6a3f36', '#2a1719'], plan: '기력을 넉넉히 모아 앞줄을 막고 화포로 되받아치는 덱',
    men: '정충신4-2-2 이원익3-2-1 정운3-1 황진3 이장손2-1 박진2-1 최경회2-1',
    rest: '비격진천뢰 승자총통 징비록 증기_기관 쑥과_마늘2 / 진주성 행주산성 / 천자총통 두정갑 언월도 / 신문고2 의병_봉기 아직_열두_척 과거_시험 유레카' },
];
const print = (name, version = 0) => { const b = BASE.find(b => b.name === name); if (!b) throw new Error(`덱에 없는 이름: ${name}`); const all = PRINTS[b.id][version]; return all[''] ?? all.holo; }; // 활약과 위업은 홀로그램
for (const d of DECKS) d.deck = true;
export const SHELF = DECKS.filter(d => !d.ai && !d.gift); // 뽑기에 놓는 덱 상자
const read = t => { const [, name, n] = t.match(/^(.*?)(\d(?:-\d)*)?$/) || []; return [name.replaceAll('_', ' '), (n || '1').split('-').map(Number)]; };
// 덱에 든 카드: [카드 번호, 장수]. 60장 덱은 모두 60장, 30장 덱(whole이 있는 덱)은 모두 30장
export const listOf = d => d.cards ||= d.whole ? halve(d.whole) : (l => [...l, [ENERGY, 60 - l.reduce((s, [, n]) => s + n, 0)]])([...d.men.split(' ').flatMap(t => { const [name, n] = read(t); return n.map((k, v) => [print(name, [0, 1, 3][v]), k]); }), ...d.rest.split(/[ /]+/).map(t => { const [name, [k]] = read(t); return [print(name), k]; })]);
// 30장 덱(사용자 요청 12-31: 빨리 끝나는 30장 덱 전투, 덱은 60장과 30장 따로). 60장 덱의 두 주인공과 앞에 적힌 인물부터 줄여 담아, 그 상자를 가진 사람은 30장 덱도 쓸 수 있다
const SHORT = { // 줄이기만 하면 너무 약하거나 센 덱은 따로 짠다(작업/quick-tune.mjs로 고름)
  'd-sejong': { men: '세종대왕2-1-1 정도전2-1 황희2 박연2-1', rest: '훈민정음_해례본 자격루 / 경복궁 / 언월도 여의주 / 집현전_학사들 신문고 훈민정음_반포' },
  'k-three': { men: '제갈량2-2-1 관우2-1 화타2 손권2 장비2', rest: '증기_기관 쑥과_마늘 / 만리장성 / 청룡검 / 과거_시험 신문고' },
  'k-folk': { men: '전봉준2-2-1 바우덕이2-1-1 숯장이1 뱃사공2', rest: '증기_기관 측우기 쑥과_마늘 / 폼페이 / 언월도 / 두레 진대법 훈련도감' },
  'd-capone': { men: '알_카포네2-2 은행가2 소매치기2-1 도둑2-1', rest: '송나라_지폐 다이너마이트 증기_기관 쑥과_마늘 / 자유의_여신상 / 여의주 / 신문고 흉년 와신상담 과거_시험' },
  'k-heal': { men: '나이팅게일2-1 이태석2-1 장기려2 지석영2 허준2-1', rest: '페니실린 쑥과_마늘 동의보감 / 산치_대탑 / 부적 약주머니 / 신문고 진대법 명예혁명 과거_시험' },
  'd-edison': { men: '에디슨2-2-1 와트2-1 라이트_형제2 맥스웰2-1', rest: '축음기 전화기 다이너마이트 / 자유의_여신상 / 물산_장려_운동 신문고 산업_혁명 대장간' },
  'd-yi': { men: '이순신2-2 뱃사공2 문무왕2-1 수군2', rest: '화차 비격진천뢰 거북선 동의보감 / 한산도 / 언월도 두정갑 / 신문고 유인_작전' },
  'k-gun': { men: '홍범도2-1-1 나폴레옹2-1-1 의병2 전차병2 포수2', rest: '화차 증기_기관 쑥과_마늘 / 초지진 / 훈련도감 유레카 신문고' },
  'd-alex': { men: '알렉산드로스2-1 카이사르2-2 검투사2-1 스파르타_전사2', rest: '글라디우스 월계관 트로이_목마 로마_주사위 / 페르세폴리스 / 유레카 과거_시험 헬레니즘' },
  'a-voyage': { men: '카메하메하_1세2-2-2 베링2-1 릴리우오칼라니2 샹플랭2-1', rest: '나침반 세계_지도첩 육분의 쑥과_마늘 / 베네치아 / 삼지창 / 유레카 신문고' }
};
function halve(d) {
  const s = SHORT[d.id] || d.short; if (s) return (l => [...l, [ENERGY, 30 - l.reduce((s, [, n]) => s + n, 0)]])([...s.men.split(' ').flatMap(t => { const [name, n] = read(t); return n.map((k, v) => [print(name, [0, 1, 3][v]), k]); }), ...s.rest.split(/[ /]+/).map(t => { const [name, [k]] = read(t); return [print(name), k]; })].filter(([, n]) => n)); // 승률이 너무 낮거나 높아 따로 짠 덱
  const out = new Map(), add = (i, n) => { if (n > 0) out.set(i, (out.get(i) || 0) + n); }, lines = d.men.split(' ').map(read), size = () => [...out.values()].reduce((a, b) => a + b, 0), rest = d.rest.split(' / ').map(g => g.split(' ').map(t => { const [name, [k]] = read(t); return [print(name), k]; }));
  lines.forEach(([name, n], at) => { const most = at < 2 ? [2, at ? 1 : 2, 1] : [2, 1, 0]; if (size() < 13) n.forEach((k, v) => add(print(name, [0, 1, 3][v]), Math.min(k, most[v]))); });
  const [items = [], places = [], gears = [], helps = []] = rest, take = (l, n) => { for (const most of [1, 2]) for (const [i, k] of l) { const has = out.get(i) || 0; if (n > 0 && has < Math.min(most, k)) { add(i, 1); n--; } } }; take(helps, 3); take(items, 3); take(gears, 1); take(places, 1); add(ENERGY, 30 - size()); return [...out];
}
export const QUICK = DECKS.map(d => ({ ...d, id: d.id + '-30', whole: d, of: 30 }));
export const allOf = d => listOf(d).flatMap(([i, n]) => Array(n).fill(i));
export function showOf(d) { // 합친 덱을 한 장씩 넘겨 볼 때의 차례: 묶음 맨 위 카드 두 장 뒤에 나머지 58장을 섞는다
  const first = tops(d), rest = allOf(d); for (const i of first) rest.splice(rest.indexOf(i), 1);
  for (let k = rest.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [rest[k], rest[j]] = [rest[j], rest[k]]; } return [...first, ...rest];
}
const peak = d => d.plain ? 1 : 3; // plain: 침략자와 독재자의 덱. 상자와 묶음 맨 위에는 악행 카드를 두고 꾸미지 않는다
export const tops = d => [print(d.star, peak(d)), print(d.mate, peak(d))]; // 30장 묶음 두 개의 맨 위 카드
export const faceOf = d => CARDS[d.top ?? print(d.star, peak(d))];
export const deckText = d => { const n = {}; for (const [i, k] of listOf(d)) { const c = i === ENERGY ? '기력' : { item: '아이템', place: '장소', gear: '도구', help: '지원' }[CARDS[i].kind] || '인물'; n[c] = (n[c] || 0) + k; } return `${d.plan}\n뽑기가 아니라 정해진 60장이 들어 있어요(30장 대전용 덱도 함께 쓸 수 있어요): ${Object.entries(n).map(([t, k]) => `${t} ${k}장`).join(', ')}\n${d.men.split(' ').map(t => read(t)[0]).join(', ')}`; };

const put = (c, t, x, y, size, fill, edge, max) => { c.font = `${size}px ${FONT}`; c.lineJoin = 'round'; c.lineWidth = size * .2; c.strokeStyle = edge; c.strokeText(t, x, y, max); c.fillStyle = fill; c.fillText(t, x, y, max); };
function cracks(c, w, h) { // 금이 간 돌벽
  c.save(); c.lineCap = c.lineJoin = 'round'; for (const [x0, y0, a0, n] of [[0, 180, .5, 9], [w, 260, 2.6, 9], [90, h - 60, -1.1, 7], [w - 60, h - 160, -2.2, 7]]) for (const [dx, col, lw] of [[3, 'rgba(255,246,224,.12)', 5], [0, 'rgba(12,9,8,.7)', 6]]) { let x = x0, y = y0, a = a0; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + dx, y + dx); for (let i = 0; i < n; i++) { a = a0 + Math.sin(i * 2.7 + x0) * .8; x += Math.cos(a) * 46; y += Math.sin(a) * 46; c.lineTo(x + dx, y + dx); if (i % 3 === 1) { c.lineTo(x + Math.cos(a + 1.2) * 50 + dx, y + Math.sin(a + 1.2) * 50 + dx); c.moveTo(x + dx, y + dx); } } c.stroke(); } c.restore();
}
// 상자마다 그림과 창문의 자리. 모두 상자 너비와 높이에 견준 값. hero: 얼굴 자리 x, y와 크기, win: 창문 모양, x, y, 너비, 기울기, seal: 60장 표시, name과 line: 글자 자리 x, y와 가장 긴 너비, back: 바탕 무늬
const LOOKS = {
  'd-yi': { hero: [.68, .43, 1.25], win: ['round', .27, .5, .4, 0], seal: [.85, .69, .8], name: [.5, .84, .74], line: [.5, .945, .6], back: 'wave' },
  'd-sejong': { hero: [.5, .36, 1.05], win: ['door', .5, .665, .44, 0], seal: [.84, .6, .72], name: [.5, .89, .86], line: [.5, .225, .8], back: 'lattice' },
  'd-gwang': { hero: [.5, .67, 1.2], win: ['rect', .5, .3, .5, 0], seal: [.8, .5, .72], name: [.5, .87, .9], line: [.5, .965, .9], back: 'mount' },
  'd-yu': { hero: [.32, .42, 1.2], win: ['arch', .71, .56, .42, 0], seal: [.2, .75, .75], name: [.5, .87, .92], line: [.5, .245, .8], back: 'rays' },
  'd-khan': { hero: [.32, .55, 1.0], win: ['round', .68, .56, .33, 0], seal: [.5, .38, .62], name: [.5, .83, .86], line: [.5, .94, .7], back: 'field' },
  'd-napo': { hero: [.67, .44, 1.15], win: ['diamond', .32, .5, .42, 0], seal: [.79, .72, .75], name: [.5, .855, .72], line: [.5, .935, .7], back: 'stripe' },
  'd-cleo': { hero: [.5, .37, .72], win: ['tri', .5, .635, .5, 0], seal: [.8, .72, .62], name: [.5, .85, .84], line: [.5, .935, .8], back: 'brick' },
  'd-edison': { hero: [.32, .5, 1.1], win: ['round', .69, .46, .46, 0], seal: [.83, .7, .75], name: [.5, .835, .8], line: [.5, .93, .7], back: 'rays' },
  'd-choe': { hero: [.3, .47, 1.2], win: ['shield', .71, .42, .44, 0], seal: [.84, .72, .75], name: [.5, .835, .8], line: [.5, .93, .72], back: 'cross' },
  'd-pirate': { hero: [.19, .62, .85], win: ['wide', .62, .6, .5, 0], seal: [.9, .74, .56], name: [.5, .85, .84], line: [.5, .945, .7], back: 'plank' },
  'd-tyrant': { hero: [.5, .4, 1.3], win: ['rect', .22, .68, .3, .07], seal: [.8, .7, .8], name: [.5, .885, .9], line: [.5, .205, .8], back: 'brick' },
  'd-yeonsan': { hero: [.5, .29, .95], win: ['round', .5, .675, .5, 0], seal: [.85, .55, .6], name: [.5, .87, .86], line: [.5, .955, .7], back: 'stripe' },
  'k-gun': { hero: [.36, .56, 1.0], pals: [[.12, .44, .5], [.58, .42, .5]], win: ['ticket', .84, .4, .26, .05], seal: [.85, .68, .7], name: [.5, .85, .8], line: [.5, .945, .6], back: 'mount' },
  'k-folk': { hero: [.5, .59, .88], pals: [[.2, .42, .58], [.8, .42, .58]], win: ['oval', .5, .29, .19, 0], seal: [.86, .74, .66], name: [.5, .87, .8], line: [.5, .955, .6], back: 'field' },
  'k-silla': { hero: [.5, .68, .85], pals: [[.2, .6, .55], [.8, .6, .55]], win: ['round', .5, .3, .5, 0], seal: [.85, .45, .64], name: [.5, .885, .8], line: [.5, .965, .6], back: 'star' },
  'k-heal': { hero: [.3, .52, .95], pals: [[.58, .36, .5], [.86, .38, .5]], win: ['flower', .72, .63, .34, 0], seal: [.1, .74, .6], name: [.5, .865, .8], line: [.5, .952, .6], back: 'weave' },
  'k-three': { hero: [.68, .5, 1.0], pals: [[.42, .42, .55], [.92, .42, .55]], win: ['tall', .16, .52, .22, 0], seal: [.88, .74, .62], name: [.5, .865, .7], line: [.5, .952, .6], back: 'bamboo' },
  'k-knight': { hero: [.5, .38, .85], pals: [[.2, .5, .55], [.8, .5, .55]], win: ['shield', .5, .67, .34, 0], seal: [.85, .74, .62], name: [.5, .89, .7], line: [.5, .967, .7], back: 'cross' },
  'd-alex': { hero: [.67, .52, 1.15], win: ['hex', .28, .42, .44, 0], seal: [.16, .7, .64], name: [.5, .85, .9], line: [.5, .945, .6], back: 'rays' },
  'k-art': { hero: [.24, .54, .95], pals: [[.52, .64, .5], [.78, .64, .5]], win: ['wide', .66, .4, .46, -.05], seal: [.93, .72, .56], name: [.5, .86, .6], line: [.5, .95, .5], back: 'swirl' },
  'k-space': { hero: [.5, .7, .85], pals: [[.2, .6, .52], [.8, .6, .52]], win: ['star', .5, .33, .58, 0], seal: [.86, .48, .62], name: [.5, .885, .8], line: [.5, .965, .6], back: 'star' },
  'd-king': { hero: [.33, .44, 1.15], win: ['arch', .74, .5, .34, 0], seal: [.5, .7, .62], name: [.5, .85, .92], line: [.5, .945, .84], back: 'rays' },
  'd-nolbu': { hero: [.62, .45, 1.25], win: ['round', .22, .62, .34, 0], seal: [.86, .72, .7], name: [.5, .87, .74], line: [.5, .955, .72], back: 'coin' },
  'd-capone': { hero: [.35, .5, 1.1], win: ['rect', .75, .47, .36, .06], seal: [.5, .72, .62], name: [.5, .86, .9], line: [.5, .95, .66], back: 'pin' },
  'd-start': { hero: [.33, .5, 1.15], win: ['egg', .75, .47, .36, .04], seal: [.5, .73, .62], name: [.5, .855, .8], line: [.5, .945, .8], back: 'sprout' },
  'k-shell': { hero: [.32, .5, 1.05], pals: [[.68, .66, .5], [.9, .66, .5]], win: ['diamond', .74, .34, .44, 0], seal: [.12, .74, .6], name: [.5, .87, .7], line: [.5, .955, .6], back: 'rays' },
  'a-states': { hero: [.5, .4, 1.05], pals: [[.17, .56, .5], [.83, .56, .5]], win: ['tall', .5, .64, .17, 0], seal: [.86, .73, .6], name: [.5, .865, .86], line: [.5, .95, .7], back: 'bamboo' },
  'a-general': { hero: [.64, .47, 1.15], pals: [[.12, .4, .48], [.36, .38, .46]], win: ['hex', .24, .62, .34, 0], seal: [.88, .73, .62], name: [.5, .86, .8], line: [.5, .95, .7], back: 'stripe' },
  'a-sea-mid': { hero: [.36, .5, 1.05], pals: [[.68, .66, .46], [.9, .66, .46]], win: ['arch', .77, .38, .36, 0], seal: [.12, .73, .58], name: [.5, .86, .8], line: [.5, .945, .7], back: 'wave' },
  'a-castle': { hero: [.5, .55, 1.05], pals: [[.16, .5, .5], [.84, .5, .5]], win: ['diamond', .5, .29, .26, 0], seal: [.87, .74, .6], name: [.5, .87, .7], line: [.5, .955, .7], back: 'brick' },
  'a-africa': { hero: [.32, .46, 1.15], pals: [[.66, .33, .46], [.9, .34, .46]], win: ['round', .77, .61, .34, 0], seal: [.5, .74, .56], name: [.5, .87, .84], line: [.5, .955, .7], back: 'sprout' },
  'a-voyage': { hero: [.66, .5, 1.05], pals: [[.14, .66, .46], [.38, .67, .46]], win: ['egg', .25, .46, .27, .05], seal: [.9, .73, .58], name: [.5, .86, .66], line: [.5, .95, .7], back: 'plank' },
  'a-lab': { hero: [.5, .6, .9], pals: [[.17, .54, .5], [.83, .54, .5]], win: ['oval', .5, .275, .22, 0], seal: [.84, .28, .58], name: [.5, .885, .74], line: [.5, .965, .7], back: 'coin' },
  'a-song': { hero: [.34, .58, 1.0], pals: [[.64, .68, .46], [.88, .68, .46]], win: ['flower', .73, .42, .4, 0], seal: [.13, .36, .58], name: [.5, .87, .6], line: [.5, .955, .7], back: 'swirl' },
  'a-story': { hero: [.68, .52, 1.05], pals: [[.14, .38, .46], [.36, .36, .46]], win: ['door', .25, .62, .36, -.04], seal: [.9, .3, .56], name: [.5, .87, .74], line: [.5, .955, .7], back: 'lattice' },
  'a-free': { hero: [.5, .5, 1.1], pals: [[.15, .42, .5], [.85, .42, .5]], win: ['wide', .5, .72, .34, 0], seal: [.88, .7, .56], name: [.5, .88, .78], line: [.5, .965, .7], back: 'weave' },
  'a-goryeo': { hero: [.35, .5, 1.1], pals: [[.68, .36, .48], [.92, .36, .48]], win: ['shield', .77, .6, .3, 0], seal: [.12, .73, .58], name: [.5, .865, .88], line: [.5, .95, .7], back: 'cross' },
  'a-imjin': { hero: [.63, .53, 1.05], pals: [[.13, .69, .44], [.34, .7, .44]], win: ['ticket', .24, .42, .3, -.05], seal: [.9, .74, .58], name: [.5, .87, .84], line: [.5, .955, .7], back: 'wave' }
};
function ground(c, w, h, kind, d) { // 바탕 무늬
  c.save(); c.strokeStyle = c.fillStyle = 'rgba(255,246,224,.13)'; c.lineWidth = 7; const line = (...p) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.stroke(); };
  if (kind === 'rays') { c.translate(w * d.hero[0], h * d.hero[1]); for (let i = 0; i < 22; i++) { c.rotate(Math.PI / 11); c.globalAlpha = i % 2 ? 1 : .5; c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -76); c.lineTo(1300, 70); c.fill(); } }
  if (kind === 'wave') for (let y = 0; y < 22; y++) for (let x = -1; x < 11; x++) for (const r of [16, 34, 50]) { c.beginPath(); c.arc(x * 100 + y % 2 * 50, 160 + y * 46, r, Math.PI, 0); c.stroke(); }
  if (kind === 'lattice') for (let i = -20; i < 40; i++) { line([i * 62, 0], [i * 62 + h, h]); line([i * 62, 0], [i * 62 - h, h]); }
  if (kind === 'mount') for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += w / 8) c.lineTo(x, h * (.36 + i * .1) - Math.abs(Math.sin(x * .011 + i * 2.1)) * 130); c.lineTo(w, h); c.fill(); }
  if (kind === 'field') for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * (.42 + i * .07) + Math.sin(x * .009 + i * 1.7) * 30); c.lineTo(w, h); c.fill(); }
  if (kind === 'stripe') for (let i = 0; i < 12; i += 2) c.fillRect(i * w / 11, 0, w / 11, h);
  if (kind === 'cross') { c.lineWidth = 60; line([w / 2, 0], [w / 2, h]); line([0, h * .42], [w, h * .42]); c.lineWidth = 7; for (let i = 1; i < 9; i++) { c.beginPath(); c.arc(w / 2, h * .42, i * 80, 0, 7); c.stroke(); } }
  if (kind === 'brick') for (let y = 0; y < 26; y++) { line([0, y * 46], [w, y * 46]); for (let x = 0; x < 11; x++) line([x * 96 + y % 2 * 48, y * 46], [x * 96 + y % 2 * 48, y * 46 + 46]); }
  if (kind === 'star') for (let i = 0; i < 90; i++) { const x = i * 197 % w, y = i * 331 % h, z = 5 + i % 4 * 5; c.globalAlpha = i % 3 ? .9 : 1; c.beginPath(); for (let a = 0; a < 8; a++) { const q = a % 2 ? z * .35 : z * 1.6; c.lineTo(x + Math.cos(a * Math.PI / 4) * q, y + Math.sin(a * Math.PI / 4) * q); } c.fill(); if (i % 9 === 0) { c.lineWidth = 4; line([x, y], [(i + 1) * 197 % w, (i + 1) * 331 % h]); } }
  if (kind === 'swirl') for (let i = 0; i < 14; i++) { const x = i * 263 % w, y = i * 419 % h; c.lineWidth = 13; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x, y, 26 + q * 32, i + q * .9, i + q * .9 + 4.4); c.stroke(); } }
  if (kind === 'coin') for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { const X = x * 130 + y % 2 * 65, Y = 40 + y * 98; c.beginPath(); c.arc(X, Y, 42, 0, 7); c.stroke(); c.strokeRect(X - 12, Y - 12, 24, 24); }
  if (kind === 'weave') for (let y = 0; y < 22; y++) for (let x = 0; x < 20; x++) c.fillRect(x * 52 + (x + y) % 2 * 4, y * 52, (x + y) % 2 ? 44 : 10, (x + y) % 2 ? 10 : 44);
  if (kind === 'bamboo') for (let x = 0; x < 13; x++) { c.fillRect(x * 74 + 8, 0, 34, h); for (let y = 0; y < 9; y++) { const Y = y * 150 + x * 53 % 150; line([x * 74 + 2, Y], [x * 74 + 48, Y]); if ((x + y) % 3 === 0) { c.beginPath(); c.ellipse(x * 74 + 78, Y - 26, 44, 11, -.6, 0, 7); c.fill(); } } }
  if (kind === 'sprout') for (let y = 0; y < 9; y++) for (let x = 0; x < 7; x++) { const X = x * 122 + y % 2 * 61 + 10, Y = 90 + y * 118; line([X, Y + 38], [X, Y]); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(X + q * 21, Y - 8, 25, 12, q * -.5, 0, 7); c.fill(); } }
  if (kind === 'pin') for (let x = 0; x < w; x += 38) c.fillRect(x, 0, 5, h);
  if (kind === 'plank') for (let y = 0; y < 14; y++) { line([0, y * 74], [w, y * 74]); for (let i = 0; i < 3; i++) { c.lineWidth = 3; line([(i * 331 + y * 173) % w, y * 74 + 22 + i * 14], [(i * 331 + y * 173) % w + 190, y * 74 + 22 + i * 14]); c.lineWidth = 7; } }
  c.restore();
}
function lidOn(c, w, top, kind, d) { // 뚜껑의 빛깔과 무늬
  const gold = '#f1d58a', B = { shell: ['#6f8a5a', '#2f4430'], tile: ['#5d6a70', '#262e33'], stone: ['#a8a196', '#5e5850'], brick: [d.tone[1], d.tone[2]], felt: ['#efe6d2', '#b9a888'], hat: ['#39406a', '#171a33'], gold: ['#f6dc8c', '#b07f2c'], glass: ['#f7e6b0', '#c99e52'], steel: ['#aeb2ac', '#565a54'], wood: ['#8a5c3a', '#4a2c1b'], drum: ['#f0e4cc', '#c0a67e'], strap: ['#8b7a4c', '#4b4326'], straw: ['#dcb86c', '#a37a38'], crown: ['#f8dd8a', '#b98228'], cloth: ['#fbf3e4', '#d3c1a6'], slip: ['#c9b06a', '#7f6a34'], mail: ['#8d969c', '#434b52'], marble: ['#f1e9da', '#b5a78f'], paint: ['#3a5fa3', '#1a2f63'], night: ['#3c3380', '#110e30'], quilt: ['#b8643c', '#6b3426'], sack: ['#b23c34', '#6d1c1f'], dawn: ['#fbe7b4', '#e3a45c'], fedora: ['#4a4d55', '#1f2127'], plain: [d.tone[2], d.tone[2]] }[kind], g = c.createLinearGradient(0, 0, 0, top); g.addColorStop(0, B[0]); g.addColorStop(1, B[1]); c.save(); c.beginPath(); c.rect(0, 0, w, top); c.clip(); c.fillStyle = g; c.fillRect(0, 0, w, top); c.strokeStyle = 'rgba(20,12,8,.4)'; c.lineWidth = 6;
  if (kind === 'shell') for (let y = 0; y < 6; y++) for (let x = -1; x < 12; x++) { const X = x * 90 + y % 2 * 45, Y = y * 52; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(X + Math.sin(i * Math.PI / 3) * 48, Y + Math.cos(i * Math.PI / 3) * 34); c.closePath(); c.stroke(); }
  if (kind === 'tile') { c.lineWidth = 9; for (let x = 0; x < w; x += 34) { c.beginPath(); c.moveTo(w / 2 + (x - w / 2) * .7, 0); c.lineTo(w / 2 + (x - w / 2) * 1.2, top); c.stroke(); } for (let x = 0; x < w; x += 34) { c.fillStyle = gold; c.beginPath(); c.arc(x + 8, top - 16, 11, 0, 7); c.fill(); } }
  if (kind === 'brick') for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) c.strokeRect(x * 92 - y % 2 * 46, y * 40, 92, 40);
  if (kind === 'felt') { c.strokeStyle = '#9c5a3c'; c.lineWidth = 10; for (let x = -2; x < 18; x++) { c.beginPath(); c.moveTo(x * 64, top); c.lineTo(x * 64 + 32, top - 40); c.lineTo(x * 64 + 64, top); c.stroke(); } }
  if (kind === 'hat') { c.strokeStyle = gold; c.lineWidth = 14; c.beginPath(); c.moveTo(0, top - 12); c.lineTo(w, top - 12); c.stroke(); for (const [r, t] of [[52, '#b8473a'], [36, '#fff6e0'], [20, '#465089']]) { c.fillStyle = t; c.beginPath(); c.arc(w / 2, top * .36, r, 0, 7); c.fill(); } }
  if (kind === 'stone') { c.fillStyle = 'rgba(40,32,26,.16)'; for (let i = 0; i < 40; i++) c.fillRect(i * 157 % w, i * 61 % top, 26 + i % 5 * 9, 5); }
  if (kind === 'steel') for (let x = 30; x < w; x += 78) { c.fillStyle = '#e9e4d4'; c.beginPath(); c.arc(x, 24, 11, 0, 7); c.fill(); }
  if (kind === 'wood') { for (let y = 0; y < top; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#c99b45'; for (const x of [.06, .86]) c.fillRect(w * x, 0, w * .08, top); }
  if (kind === 'drum') { c.strokeStyle = '#a3412e'; c.lineWidth = 12; for (let x = 0; x < w; x += 70) { c.beginPath(); c.moveTo(x, top); c.lineTo(x + 35, 20); c.lineTo(x + 70, top); c.stroke(); } }
  if (kind === 'strap') for (const x of [.24, .76]) { c.fillStyle = '#5a3a22'; c.fillRect(w * x - 34, 0, 68, top); c.fillStyle = gold; c.fillRect(w * x - 44, top * .42, 88, 52); c.fillStyle = '#5a3a22'; c.fillRect(w * x - 26, top * .42 + 14, 52, 24); }
  if (kind === 'straw') for (let y = 0; y < 5; y++) for (let x = -1; x < 26; x++) { c.lineWidth = 8; c.beginPath(); c.moveTo(x * 38, y * 48 + 48); c.lineTo(x * 38 + 38, y * 48); c.stroke(); }
  if (kind === 'crown') for (let x = w * .1; x < w; x += w * .2) { c.strokeStyle = '#8d5a1a'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, top); c.lineTo(x, 18); for (const y of [.25, .55]) { c.moveTo(x - 38, top * y - 26); c.lineTo(x - 38, top * y + 8); c.lineTo(x + 38, top * y + 8); c.lineTo(x + 38, top * y - 26); } c.stroke(); c.fillStyle = '#4f9c7c'; for (const y of [.42, .74]) { c.beginPath(); c.ellipse(x, top * y, 11, 16, .4, 0, 7); c.fill(); } }
  if (kind === 'cloth') { c.strokeStyle = 'rgba(120,84,60,.35)'; for (let x = 0; x < w; x += 44) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 18, top / 2, x, top); c.stroke(); } c.fillStyle = '#c4574a'; c.beginPath(); const x = w / 2, y = top * .4; c.moveTo(x, y + 52); c.bezierCurveTo(x - 92, y - 10, x - 44, y - 66, x, y - 22); c.bezierCurveTo(x + 44, y - 66, x + 92, y - 10, x, y + 52); c.fill(); }
  if (kind === 'slip') { for (let x = 0; x < w; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, top); c.stroke(); } c.strokeStyle = '#8c3426'; c.lineWidth = 10; for (const y of [.28, .32, .72, .76]) { c.beginPath(); c.moveTo(0, top * y); c.lineTo(w, top * y); c.stroke(); } }
  if (kind === 'mail') { c.strokeStyle = 'rgba(235,240,242,.5)'; c.lineWidth = 5; for (let y = 0; y < 12; y++) for (let x = -1; x < 32; x++) { c.beginPath(); c.arc(x * 30 + y % 2 * 15, y * 21, 15, 0, 7); c.stroke(); } }
  if (kind === 'marble') { for (let x = 26; x < w; x += 52) { const f = c.createLinearGradient(x - 20, 0, x + 20, 0); f.addColorStop(0, 'rgba(80,60,40,.35)'); f.addColorStop(.5, 'rgba(255,255,255,.35)'); f.addColorStop(1, 'rgba(80,60,40,.2)'); c.fillStyle = f; c.fillRect(x - 20, 44, 40, top); } c.fillStyle = '#e4d7c0'; c.fillRect(0, 0, w, 38); c.fillStyle = 'rgba(60,40,26,.35)'; c.fillRect(0, 38, w, 7); }
  if (kind === 'paint') for (let i = 0; i < 90; i++) { c.strokeStyle = ['#f3cf6a', '#8fb4dd', '#5b86c2', '#24427f', '#dfe6e0'][i % 5]; c.lineWidth = 9; const x = i * 149 % w, y = i * 67 % top; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 26, y - 18, x + 56, y); c.stroke(); }
  if (kind === 'night') { c.fillStyle = '#fff6e0'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(i * 173 % w, i * 59 % top, 2 + i % 4 * 1.6, 0, 7); c.fill(); } c.strokeStyle = gold; c.lineWidth = 7; for (const a of [-.5, .5]) { c.beginPath(); c.ellipse(w / 2, top * .45, 130, 40, a, 0, 7); c.stroke(); } c.fillStyle = gold; c.beginPath(); c.arc(w / 2, top * .45, 17, 0, 7); c.fill(); }
  if (kind === 'quilt') for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) { c.fillStyle = ['#d8a24e', '#7a8f5a', '#b84f3c', '#4f7184', '#e6d3ac'][(x * 2 + y * 3) % 5]; c.fillRect(x * 62, y * 50, 58, 46); c.fillStyle = 'rgba(255,246,224,.4)'; c.beginPath(); c.moveTo(x * 62, y * 50); c.lineTo(x * 62 + 58, y * 50); c.lineTo(x * 62, y * 50 + 46); c.fill(); }
  if (kind === 'sack') { for (let x = 0; x < w; x += 58) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 30, top * .4, x + 6, top); c.stroke(); } c.strokeStyle = gold; c.lineWidth = 14; c.beginPath(); c.moveTo(0, top * .62); c.lineTo(w, top * .62); c.stroke(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + q * 46, top * .62, 42, 22, q * .4, 0, 7); c.stroke(); } }
  if (kind === 'dawn') for (const [y, t] of [[.5, '#c98a52'], [.66, '#7d9a72'], [.82, '#3f7a69']]) { c.fillStyle = t; c.beginPath(); c.moveTo(0, top); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, top * y + Math.sin(x * .012 + y * 21) * top * .12); c.lineTo(w, top); c.fill(); }
  if (kind === 'fedora') { c.fillStyle = '#0f1014'; c.fillRect(0, top * .5, w, top * .34); c.fillStyle = '#a33a32'; c.fillRect(0, top * .5, w, 8); }
  c.fillStyle = gold; if (kind !== 'plain' && kind !== 'tile') c.fillRect(0, top - 9, w, 9); c.restore();
}
const FRAME = { // 창문 모양. w, h의 가운데가 0
  rect: (p, w, h) => p.roundRect(-w / 2, -h / 2, w, h, 14), wide: (p, w, h) => p.roundRect(-w / 2, -h / 2, w, h, 26), round: (p, w) => p.arc(0, 0, w / 2, 0, 7), diamond: (p, w, h) => { p.moveTo(0, -h / 2); p.lineTo(w / 2, 0); p.lineTo(0, h / 2); p.lineTo(-w / 2, 0); p.closePath(); },
  arch: (p, w, h) => { p.moveTo(-w / 2, h / 2); p.lineTo(-w / 2, -h / 2 + w / 2); p.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0); p.lineTo(w / 2, h / 2); p.closePath(); }, tri: (p, w, h) => { p.moveTo(-w * .3, -h / 2); p.lineTo(w * .3, -h / 2); p.lineTo(w / 2, h / 2); p.lineTo(-w / 2, h / 2); p.closePath(); },
  door: (p, w, h) => { const b = w * .2; p.moveTo(-w / 2 + b, -h / 2); p.lineTo(w / 2 - b, -h / 2); p.lineTo(w / 2, -h / 2 + b); p.lineTo(w / 2, h / 2 - b); p.lineTo(w / 2 - b, h / 2); p.lineTo(-w / 2 + b, h / 2); p.lineTo(-w / 2, h / 2 - b); p.lineTo(-w / 2, -h / 2 + b); p.closePath(); },
  shield: (p, w, h) => { p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2); p.lineTo(w / 2, 0); p.quadraticCurveTo(w / 2, h * .32, 0, h / 2); p.quadraticCurveTo(-w / 2, h * .32, -w / 2, 0); p.closePath(); },
  egg: (p, w, h) => { p.moveTo(0, -h / 2); p.bezierCurveTo(w * .34, -h / 2, w / 2, -h * .06, w / 2, h * .14); p.bezierCurveTo(w / 2, h * .38, w * .28, h / 2, 0, h / 2); p.bezierCurveTo(-w * .28, h / 2, -w / 2, h * .38, -w / 2, h * .14); p.bezierCurveTo(-w / 2, -h * .06, -w * .34, -h / 2, 0, -h / 2); p.closePath(); },
  oval: (p, w, h) => p.ellipse(0, 0, w / 2, h / 2, 0, 0, 7), tall: (p, w, h) => p.roundRect(-w / 2, -h / 2, w, h, w / 2), hex: (p, w, h) => { for (let i = 0; i < 6; i++) p.lineTo(Math.sin(i * Math.PI / 3) * w * .577, Math.cos(i * Math.PI / 3) * h / 2); p.closePath(); },
  flower: (p, w) => { for (let i = 0; i <= 72; i++) { const a = i * Math.PI / 36, r = w * (.44 + .06 * Math.cos(a * 6)); p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); }, star: (p, w) => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = w * (i % 2 ? .39 : .5); p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); },
  ticket: (p, w, h) => { const b = w * .09; p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2); for (let i = 0; i < 5; i++) p.lineTo(w / 2 - (i % 2 ? 0 : b), -h / 2 + h * (i + 1) / 6); p.lineTo(w / 2, h / 2); p.lineTo(-w / 2, h / 2); for (let i = 0; i < 5; i++) p.lineTo(-w / 2 + (i % 2 ? 0 : b), h / 2 - h * (i + 1) / 6); p.closePath(); }
}, TALL = { egg: 1.28, oval: 1.3, tall: 1.9, hex: 1.1, flower: 1, star: 1, ticket: 1.2,  rect: 1.4, wide: .62, round: 1, diamond: 1.3, arch: 1.35, tri: .78, door: 1, shield: 1.2 };
function seal(c, x, y, s, key) { c.save(); c.translate(x, y); c.rotate(.1); c.scale(s, s); c.fillStyle = '#f1d58a'; c.beginPath(); for (let i = 0; i < 32; i++) { const r = i % 2 ? 84 : 96; c.lineTo(Math.cos(i * Math.PI / 16) * r, Math.sin(i * Math.PI / 16) * r); } c.fill(); c.fillStyle = '#9c3a29'; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fill(); put(c, key ? '키워드' : '60장', 0, -10, key ? 48 : 58, '#fff6e0', '#561d17'); put(c, '덱', 0, 38, 34, '#fff6e0', '#561d17'); c.restore(); }
// 상자 앞면. 모양은 box-shape.js, 그림과 창문의 자리는 LOOKS
export function drawBox(d) {
  if (d.plain) return drawPlain(d); const L = LOOKS[d.id], S = shapeOf(d), k = document.createElement('canvas'), w = k.width = Math.round(688 * S.size[0]), h = k.height = Math.round(992 * S.size[1]), c = k.getContext('2d'), hero = CARDS[print(d.star, 1)], card = d.key ? CARDS[print(d.icon)] : ['tri', 'hex'].includes(LOOKS[d.id].win[0]) ? hero : faceOf(d), top = Math.round(h * (1 - S.cut));
  const g = c.createRadialGradient(w * L.hero[0], h * L.hero[1], 40, w * L.hero[0], h * L.hero[1], 800); d.tone.forEach((t, i) => g.addColorStop(i / 2, t)); c.fillStyle = g; c.fillRect(0, 0, w, h); ground(c, w, h, L.back, L);
  c.save(); c.shadowColor = 'rgba(20,12,8,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 12; for (const [who, [x, y, z]] of [...(d.pals || []).map((n, i) => [CARDS[print(n)], L.pals[i]]), [hero, L.hero]]) c.drawImage(drawCreature(who, true), w * x - 320 * z, h * y - 300 * z, 640 * z, 896 * z); c.restore();
  const y0 = Math.min(L.name[1], L.line[1] > .5 ? L.line[1] : 1) * h, low = c.createLinearGradient(0, y0 - 230, 0, y0 - 30); low.addColorStop(0, 'rgba(0,0,0,0)'); low.addColorStop(1, d.tone[2]); if (L.line[1] !== .5) { c.fillStyle = low; c.fillRect(0, y0 - 230, w, h); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; const [kind, x, y, ww, turn] = L.win, W = ww * w, H = W * TALL[kind], seen = kind === 'rect' ? card : { ...card, bare: true }, face = drawFace(seen, drawCreature(seen)); face.getContext('2d').drawImage(drawCreature(seen), 0, 0); // bare: 진화 이름표를 뺀다
  const cut = grow => { const p = new Path2D(); FRAME[kind](p, W + grow, H + grow); return p; }; c.save(); c.translate(w * x, h * y); c.rotate(turn); c.shadowColor = 'rgba(20,12,8,.6)'; c.shadowBlur = 22; c.fillStyle = '#f1d58a'; c.fill(cut(32)); c.shadowColor = 'transparent'; c.fillStyle = '#1d1512'; c.fill(cut(12)); c.clip(cut(0)); c.imageSmoothingQuality = 'high';
  if (kind === 'rect') c.drawImage(face, -W / 2, -H / 2, W, H); else { const s = Math.max(W / 560, H / 420); c.drawImage(face, -320 * s, -(kind === 'wide' ? 300 : kind === 'tri' ? 345 : 320) * s, 640 * s, 896 * s); } // 네모 창은 카드 한 장, 다른 창은 인물 그림만 보인다
  c.fillStyle = 'rgba(255,255,255,.17)'; c.beginPath(); c.moveTo(-W * .06, -H / 2); c.lineTo(W * .2, -H / 2); c.lineTo(-W * .3, H / 2); c.lineTo(-W * .56, H / 2); c.fill(); c.restore();
  seal(c, w * L.seal[0], h * L.seal[1], L.seal[2], d.key); lidOn(c, w, top, S.lid, d);
  put(c, d.line, w * L.line[0], h * L.line[1], 50, '#fff6e0', d.tone[2], w * L.line[2]); put(c, d.name, w * L.name[0], h * L.name[1], 112, '#fff6e0', '#2c1712', w * L.name[2]);
  return k;
}
function drawPlain(d) { // 침략자와 독재자의 상자: 금 간 돌벽에 카드 한 장, 꾸미지 않은 네모 상자
  const k = document.createElement('canvas'), w = k.width = 688, h = k.height = 992, c = k.getContext('2d'), card = faceOf(d), g = c.createRadialGradient(w * .56, 380, 40, w * .56, 380, 760); d.tone.forEach((t, i) => g.addColorStop(i / 2, t)); c.fillStyle = g; c.fillRect(0, 0, w, h); cracks(c, w, h);
  const low = c.createLinearGradient(0, 520, 0, h); low.addColorStop(0, 'rgba(0,0,0,0)'); low.addColorStop(.75, d.tone[2]); c.fillStyle = low; c.fillRect(0, 520, w, h - 520); c.textAlign = 'center'; c.textBaseline = 'middle';
  const cw = 400, ch = 560, face = drawFace(card, drawCreature(card)); face.getContext('2d').drawImage(drawCreature(card), 0, 0); c.save(); c.translate(w / 2, 470); c.rotate(-.03); c.fillStyle = '#8d857c'; c.beginPath(); c.roundRect(-cw / 2 - 16, -ch / 2 - 16, cw + 32, ch + 32, 20); c.fill(); c.fillStyle = '#1d1512'; c.beginPath(); c.roundRect(-cw / 2 - 7, -ch / 2 - 7, cw + 14, ch + 14, 14); c.fill(); c.imageSmoothingQuality = 'high'; c.drawImage(face, -cw / 2, -ch / 2, cw, ch); c.restore();
  seal(c, 590, 730, 1); put(c, d.name, w / 2, 884, 112, '#fff6e0', '#2c1712', w - 60); put(c, d.line, w / 2, 124, 46, '#fff6e0', d.tone[2], w - 80); c.fillStyle = d.tone[2]; c.fillRect(0, 0, w, 74); put(c, '역사 카드 배틀', w / 2, 40, 44, '#f1d58a', '#2c1712'); c.fillStyle = '#f1d58a'; c.fillRect(0, h - 22, w, 22); return k;
}
export function drawSide(d) {
  const S = shapeOf(d), k = document.createElement('canvas'), w = k.width = 256, h = k.height = Math.round(992 * S.size[1]), top = Math.round(h * (1 - S.cut)), c = k.getContext('2d'), g = c.createLinearGradient(0, 0, 0, h); d.tone.forEach((t, i) => g.addColorStop(i / 2, t)); c.fillStyle = g; c.fillRect(0, 0, w, h); if (!d.plain) ground(c, w, h, LOOKS[d.id].back, LOOKS[d.id]);
  c.save(); c.scale(.5, 1); lidOn(c, w * 2, top, S.lid, d); c.restore(); if (d.plain) { c.fillStyle = '#f1d58a'; c.fillRect(0, h - 22, w, 22); } c.save(); c.translate(w / 2, top + (h - top) / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; put(c, d.name, 0, 0, 92, '#fff6e0', '#2c1712', (h - top) * .72); c.restore(); return k;
}
