// 카드 데이터와 카드 앞뒷면. 교과서 인물은 cast-korea.js, cast-world.js에 한 줄씩 적으면 됩니다.
// 여기 CARDS에 직접 적는 카드는 그림 파일에도 함수 하나가 필요합니다.
// 체력, 기술, 피해, 아이템 효과는 규칙이 정해지기 전의 임시값입니다.
import { ART, FONT, INK, P, ell, box, samtaegeuk, glow, tint } from './art.js';
import FOLK from './art-folk.js';
import ITEM from './art-item.js';
import ITEM_MORE from './art-item-more.js';
import ITEMS, { HOME, MORE_ITEMS, SECRET } from './cast-item.js';
import { drawCast } from './art-cast.js';
import { memeOf } from './memes.js';
import PLACES, { placeEffect } from './cast-place.js';
import { drawPlace } from './art-place.js';
import { GEARS, HELPS, GEAR_ERAS, HELP_ERAS, rowsOf, SKILL_GEAR, skillOf, RANGE } from './cast-tool.js';
import { GEAR_ART, drawHelp } from './art-tool.js';
import { ITEM_NEW, GEAR_NEW } from './art-new.js';
import { ITEM_EXTRA, GEAR_EXTRA } from './art-extra.js';
import { ITEM_WORLD, GEAR_WORLD } from './art-world.js';
import { KOREA_EXTRA, WORLD_EXTRA, JOBS_EXTRA, PLACES_EXTRA, ITEMS_EXTRA, GEARS_EXTRA, HELPS_EXTRA, ITEMS_GROW, ITEMS_WORLD, GEARS_WORLD, HELPS_WORLD, JOBS_MORE } from './cast-extra.js';
import { KOREA_NEW, WORLD_NEW, JOBS_NEW, PLACES_NEW, ITEMS_NEW, GEARS_NEW, HELPS_NEW } from './cast-new.js';
import { ITEM_FRESH, GEAR_FRESH } from './art-fresh.js';
import { ITEMS_KIT, GEARS_KIT, HELPS_KIT } from './cast-kit.js';
import { ITEM_KIT, GEAR_KIT } from './art-kit.js';
import { SEED, BRANCHES } from './branch.js';
import KOREA from './cast-korea.js';
import WORLD from './cast-world.js';
import { SKILLS, SKILLS_MORE, ITEM_SKILLS, ALT } from './cast-skills.js';
import { photoOf, drawPhoto } from './photos.js';
import { featOf, SHORT_FEATS, POWER } from './feats.js';
import { DUOS } from './duos.js';
import { KOREA_LATE, WORLD_LATE, PLACES_LATE } from './cast-late.js';
import FITS from './cast-fit.js';
import { AGAIN } from './again.js';
import { withTrait, widen, SAY, traitOf, SHIELD } from './traits.js';
import { statsOf, EARLY, onDuty, fitEffects, lineOf, reachOf, REACH, SHORT } from './roles.js';
import { giveFalls } from './fall.js';
import { VERSION, BAD_VERSION, FINISH, PLAINLY, deedOf, lookFor, backdrop, prism, coat, metalRim, giveEffects, giveRisks, canvas } from './variants.js';
import { KOREA_BAD, WORLD_BAD, ALSO_BAD } from './cast-villain.js';
import { KOREA_MORE, WORLD_MORE, JOBS } from './cast-more.js';
export { FONT, samtaegeuk, VERSION, BAD_VERSION, FINISH };
export const W = 640, H = 896;
export const TYPES = {
  fire:  { label: '불',   main: '#9c4f3d', deep: '#5f2c21', sky: ['#dcb797', '#b57a5c'], hill: ['#8a4836', '#5f2c21'] },
  water: { label: '물',   main: '#5b7286', deep: '#36495a', sky: ['#d8dad5', '#9fb0b8'], hill: ['#6f8799', '#4c6273'] },
  wood:  { label: '나무', main: '#6b7651', deep: '#434c33', sky: ['#e8dccd', '#c7b5a0'], hill: ['#8b9470', '#626c4a'] },
  metal: { label: '쇠',   main: '#77716b', deep: '#45403c', sky: ['#e5dfd6', '#b5aea6'], hill: ['#958e86', '#6a645e'] },
  earth: { label: '흙',   main: '#957140', deep: '#644a26', sky: ['#ecdfc4', '#cdb58a'], hill: ['#a98a5a', '#7c6138'] },
  item:  { label: '템',   main: '#806a78', deep: '#4c3c47', sky: ['#e9ded8', '#bfaeb2'], hill: ['#9c8792', '#6d5964'] },
  place: { label: '곳',   main: '#5f7a78', deep: '#374b4a', sky: ['#efe6d2', '#a9c0c0'], hill: ['#8b9a78', '#66775e'] },
  gear:  { label: '구',   main: '#8a5a3c', deep: '#54331f', sky: ['#f0dcc0', '#cda27a'], hill: ['#a9764e', '#7a5032'] },
  help:  { label: '원',   main: '#4f7a68', deep: '#2c4a3e', sky: ['#eaf0dc', '#a9c9b4'], hill: ['#86a878', '#5f8260'] },
  energy: { label: '기',  main: '#b5852f', deep: '#6f4b14', sky: ['#fbeab8', '#dcae52'], hill: ['#c4963f', '#96702a'] }
};
const BASIC = [
  { id: 'gwanggaeto', no: 1, name: '광개토대왕', type: 'fire', rare: 3, hp: 100, line: '고구려의 땅을 크게 넓힌 왕.',
    moves: [{ cost: 1, name: '창 휘두르기', dmg: 20 }, { cost: 3, name: '철기병 돌격', dmg: 60 }] },
  { id: 'yisunsin', no: 2, name: '이순신', type: 'water', rare: 3, hp: 90, line: '한산도 앞바다에서 학익진을 펼쳤다.',
    moves: [{ cost: 1, name: '화살 한 발', dmg: 20 }, { cost: 3, name: '학익진', dmg: 70 }] },
  { id: 'seondeok', no: 3, name: '선덕여왕', type: 'wood', rare: 2, hp: 80, line: '신라의 첫 여왕. 첨성대를 세웠다.',
    moves: [{ cost: 1, name: '모란꽃', dmg: 10 }, { cost: 2, name: '첨성대 별빛', dmg: 50 }] },
  { id: 'jangyeongsil', no: 4, name: '장영실', type: 'metal', rare: 2, hp: 80, line: '스스로 시각을 알리는 자격루를 만들었다.',
    moves: [{ cost: 1, name: '톱니바퀴', dmg: 20 }, { cost: 2, name: '자격루', dmg: 40 }] },
  { id: 'sejong', no: 5, name: '세종대왕', type: 'earth', rare: 3, hp: 100, line: '백성을 위해 훈민정음을 만들었다.',
    moves: [{ cost: 1, name: '책 읽기', dmg: 10 }, { cost: 3, name: '훈민정음', dmg: 60 }] },
  { id: 'gyebaek', no: 6, name: '계백', type: 'fire', rare: 1, hp: 90, line: '황산벌에서 오천 결사대를 이끌었다.',
    moves: [{ cost: 1, name: '칼 내리치기', dmg: 20 }, { cost: 3, name: '황산벌 결사대', dmg: 50 }] },
  { id: 'choemuseon', no: 7, name: '최무선', type: 'fire', rare: 1, hp: 70, line: '화약을 만들어 왜구를 물리쳤다.',
    moves: [{ cost: 1, name: '불화살', dmg: 20 }, { cost: 3, name: '화포 발사', dmg: 60 }] },
  { id: 'eulji', no: 8, name: '을지문덕', type: 'water', rare: 2, hp: 90, line: '살수에서 수나라 대군을 물리쳤다.',
    moves: [{ cost: 1, name: '시 한 수', dmg: 10 }, { cost: 3, name: '살수대첩', dmg: 60 }] },
  { id: 'jangbogo', no: 9, name: '장보고', type: 'water', rare: 1, hp: 80, line: '청해진을 세우고 바닷길을 지켰다.',
    moves: [{ cost: 1, name: '돛 올리기', dmg: 10 }, { cost: 2, name: '청해진 함대', dmg: 40 }] },
  { id: 'saimdang', no: 10, name: '신사임당', type: 'wood', rare: 1, hp: 70, line: '풀과 벌레를 살아 있는 듯 그렸다.',
    moves: [{ cost: 1, name: '붓질', dmg: 10 }, { cost: 2, name: '초충도', dmg: 40 }] },
  { id: 'gimjeongho', no: 11, name: '김정호', type: 'wood', rare: 1, hp: 80, line: '우리 땅을 담은 대동여지도를 만들었다.',
    moves: [{ cost: 1, name: '길 찾기', dmg: 10 }, { cost: 2, name: '대동여지도', dmg: 40 }] },
  { id: 'gimyusin', no: 12, name: '김유신', type: 'metal', rare: 1, hp: 90, line: '신라의 삼국 통일을 이끈 장군.',
    moves: [{ cost: 1, name: '칼 휘두르기', dmg: 20 }, { cost: 3, name: '화랑의 기세', dmg: 50 }] },
  { id: 'jeongyakyong', no: 13, name: '정약용', type: 'metal', rare: 1, hp: 80, line: '거중기를 설계하고 목민심서를 썼다.',
    moves: [{ cost: 1, name: '목민심서', dmg: 20 }, { cost: 3, name: '거중기', dmg: 50 }] },
  { id: 'ganggamchan', no: 14, name: '강감찬', type: 'earth', rare: 2, hp: 100, line: '귀주에서 거란군을 크게 물리쳤다.',
    moves: [{ cost: 1, name: '활쏘기', dmg: 20 }, { cost: 3, name: '귀주대첩', dmg: 60 }] },
  { id: 'yugwansun', no: 15, name: '유관순', type: 'earth', rare: 2, hp: 80, line: '3·1 운동 때 만세를 불렀다.',
    moves: [{ cost: 1, name: '태극기', dmg: 20 }, { cost: 2, name: '만세 함성', dmg: 50 }] },
  // 옛날 사람들
  { id: 'nobi', no: 16, kind: 'folk', name: '노비', type: 'earth', rare: 1, hp: 60, line: '고된 일을 하며 자유를 꿈꾸었다.',
    moves: [{ cost: 1, name: '비질', dmg: 10 }, { cost: 2, name: '힘껏 일하기', dmg: 30 }] },
  { id: 'sanjeok', no: 17, kind: 'folk', name: '산적', type: 'metal', rare: 1, hp: 80, line: '깊은 산길에서 나그네를 노린다.',
    moves: [{ cost: 1, name: '으름장', dmg: 10 }, { cost: 2, name: '도끼 휘두르기', dmg: 40 }] },
  { id: 'daejang', no: 18, kind: 'folk', name: '대장장이', type: 'fire', rare: 1, hp: 80, line: '쇠를 달구고 두드려 연장을 만든다.',
    moves: [{ cost: 1, name: '망치질', dmg: 20 }, { cost: 2, name: '달군 쇠', dmg: 40 }] },
  { id: 'bongsu', no: 19, kind: 'folk', name: '봉수꾼', type: 'fire', rare: 1, hp: 60, line: '불과 연기로 급한 소식을 알린다.',
    moves: [{ cost: 1, name: '횃불', dmg: 20 }, { cost: 2, name: '봉화 올리기', dmg: 30 }] },
  { id: 'onggi', no: 20, kind: 'folk', name: '옹기장이', type: 'fire', rare: 1, hp: 70, line: '숨 쉬는 그릇 옹기를 굽는다.',
    moves: [{ cost: 1, name: '흙 반죽', dmg: 10 }, { cost: 2, name: '가마 불길', dmg: 40 }] },
  { id: 'eobu', no: 21, kind: 'folk', name: '어부', type: 'water', rare: 1, hp: 70, line: '바다에 나가 고기를 잡는다.',
    moves: [{ cost: 1, name: '낚싯대', dmg: 10 }, { cost: 2, name: '그물 던지기', dmg: 30 }] },
  { id: 'haenyeo', no: 22, kind: 'folk', name: '해녀', type: 'water', rare: 2, hp: 80, line: '맨몸으로 바다에 들어가 전복을 딴다.',
    moves: [{ cost: 1, name: '숨비소리', dmg: 10 }, { cost: 2, name: '깊은 물질', dmg: 50 }] },
  { id: 'baetsagong', no: 23, kind: 'folk', name: '뱃사공', type: 'water', rare: 1, hp: 70, line: '나루터에서 사람을 태워 건네준다.',
    moves: [{ cost: 1, name: '노 젓기', dmg: 20 }, { cost: 2, name: '거센 물살', dmg: 30 }] },
  { id: 'nongbu', no: 24, kind: 'folk', name: '농부', type: 'wood', rare: 1, hp: 70, line: '봄에 심고 가을에 거둔다.',
    moves: [{ cost: 1, name: '낫질', dmg: 20 }, { cost: 2, name: '풍년', dmg: 30 }] },
  { id: 'namukkun', no: 25, kind: 'folk', name: '나무꾼', type: 'wood', rare: 1, hp: 80, line: '지게에 나무를 가득 지고 내려온다.',
    moves: [{ cost: 1, name: '도끼질', dmg: 20 }, { cost: 3, name: '나뭇짐 던지기', dmg: 40 }] },
  { id: 'uiwon', no: 26, kind: 'folk', name: '의원', type: 'wood', rare: 2, hp: 70, line: '아픈 사람을 살피고 약을 짓는다.',
    moves: [{ cost: 1, name: '침 놓기', dmg: 10 }, { cost: 2, name: '탕약 달이기', dmg: 40 }] },
  { id: 'pojol', no: 27, kind: 'folk', name: '포졸', type: 'metal', rare: 1, hp: 80, line: '마을을 돌며 도둑을 잡는다.',
    moves: [{ cost: 1, name: '육모방망이', dmg: 20 }, { cost: 2, name: '오랏줄', dmg: 30 }] },
  { id: 'bobusang', no: 28, kind: 'folk', name: '보부상', type: 'metal', rare: 1, hp: 70, line: '장터를 돌며 물건을 판다.',
    moves: [{ cost: 1, name: '봇짐 휘두르기', dmg: 10 }, { cost: 2, name: '장날', dmg: 30 }] },
  { id: 'yangban', no: 29, kind: 'folk', name: '양반', type: 'earth', rare: 1, hp: 60, line: '글을 읽고 체면을 중히 여긴다.',
    moves: [{ cost: 1, name: '헛기침', dmg: 10 }, { cost: 2, name: '부채 바람', dmg: 30 }] },
  { id: 'gwangdae', no: 30, kind: 'folk', name: '광대', type: 'earth', rare: 2, hp: 70, line: '탈을 쓰고 춤추며 사람들을 웃긴다.',
    moves: [{ cost: 1, name: '재주넘기', dmg: 20 }, { cost: 3, name: '탈춤', dmg: 50 }] },
  // 아이템
  { id: 'jumeokbap', no: 31, kind: 'item', name: '주먹밥', type: 'item', rare: 1, line: '길 떠날 때 챙기는 든든한 한 끼.', effect: '내 카드 한 장의 체력을 20 회복하고 덱에서 기력 카드 1장을 가져온다.' },
  { id: 'tangyak', no: 32, kind: 'item', name: '탕약', type: 'item', rare: 1, line: '쓰지만 몸에 좋다.', effect: '내 카드 한 장의 체력을 40 회복하고 다음에 받는 피해를 10 줄인다.' },
  { id: 'yeopjeon', no: 33, kind: 'item', name: '엽전 꾸러미', type: 'item', rare: 1, line: '상평통보를 줄에 꿰었다.', effect: '덱에서 카드 2장을 뽑는다.' },
  { id: 'bangpae', no: 34, kind: 'item', name: '방패', type: 'item', rare: 1, line: '화살을 막아 주는 둥근 방패.', effect: '다음에 받는 피해를 20 줄이고 내 앞 카드의 체력을 20 회복한다.' },
  { id: 'hwal', no: 35, kind: 'item', name: '활과 화살', type: 'item', rare: 1, line: '멀리서도 과녁을 맞힌다.', effect: '이번 차례 피해가 10 늘어나고 상대 벤치 카드 한 장에 피해 10을 준다.' },
  { id: 'jipsin', no: 36, kind: 'item', name: '짚신', type: 'item', rare: 1, line: '볏짚으로 엮은 가벼운 신발.', effect: '앞에 있는 카드를 다른 카드와 바꾸고 이번 차례 피해가 10 늘어난다.' },
  { id: 'tal', no: 37, kind: 'item', name: '하회탈', type: 'item', rare: 1, line: '안동 하회마을에 전해 온 나무 탈.', effect: '상대 손의 카드 2장을 보고 이번 차례 피해가 10 늘어난다.' },
  { id: 'buk', no: 38, kind: 'item', name: '큰북', type: 'item', rare: 1, line: '둥둥 울리면 힘이 솟는다.', effect: '이번 차례 피해가 10 늘어나고 내 벤치 카드 모두의 체력을 10씩 회복한다.' },
  { id: 'bonghwa', no: 39, kind: 'item', name: '봉화', type: 'item', rare: 1, line: '산꼭대기에서 불로 소식을 전한다.', effect: '이번 차례에 불 카드의 피해가 30 늘어난다.' },
  { id: 'cheugugi', no: 40, kind: 'item', name: '측우기', type: 'item', rare: 2, line: '세종 때 만든, 비의 양을 재는 기구.', effect: '내 카드에 기력을 1개 더 붙이고 내 벤치 카드 모두의 체력을 10씩 회복한다.' },
  { id: 'haesigye', no: 41, kind: 'item', name: '해시계', type: 'item', rare: 2, line: '그림자로 시각을 아는 앙부일구.', effect: '덱 위의 카드 3장의 순서를 바꾸고 다음 내 차례에 카드 1장을 더 뽑는다.' },
  { id: 'mapae', no: 42, kind: 'item', name: '마패', type: 'item', rare: 2, line: '나랏일로 말을 빌릴 때 보이는 패.', effect: '덱에서 인물 카드 1장을 골라 가져온다.' },
  { id: 'singijeon', no: 43, kind: 'item', name: '신기전', type: 'item', rare: 2, line: '화약의 힘으로 날아가는 화살.', effect: '상대 카드에 피해 30을 준다.' },
  { id: 'geobukseon', no: 44, kind: 'item', name: '거북선', type: 'item', rare: 3, line: '이순신이 앞세운 돌격선.', effect: '이번 차례에 물 카드의 피해가 30 늘어난다.' },
  { id: 'geumgwan', no: 45, kind: 'item', name: '신라 금관', type: 'item', rare: 3, line: '나뭇가지 모양 장식과 굽은옥이 달렸다.', effect: '앞에 있는 카드의 체력을 50 늘린다.' }
];
// 희귀도: 별 개수. 카드 테두리 아래 별과 뽑기 확률에 쓰인다
export const KIND = { hero: '한국사', world: '세계사', folk: '백성·직업', place: '장소', item: '아이템', gear: '도구', help: '지원' };
export const isPerson = c => ['hero', 'world', 'folk'].includes(c.kind); // 체력과 기술이 있는 카드
const ERA = { gwanggaeto: 0, seondeok: 0, gyebaek: 0, eulji: 0, gimyusin: 0, jangbogo: 1, choemuseon: 2, ganggamchan: 2, jangyeongsil: 3, sejong: 3, yisunsin: 3, saimdang: 3, gimjeongho: 4, jeongyakyong: 4, yugwansun: 6 };
export const ERAS = { hero: [], world: [], folk: [], place: [], item: [], gear: GEAR_ERAS, help: HELP_ERAS };
const LETTER = { 불: 'fire', 물: 'water', 나무: 'wood', 쇠: 'metal', 흙: 'earth' };
const addCast = (kind, table) => {
  let era = ''; const cast = [];
  for (const row of table.trim().split('\n')) {
    if (row[0] === '#') { era = row.slice(1); if (!ERAS[kind].includes(era)) ERAS[kind].push(era); continue; }
    const [name, tag, line, m1, m2, look, ...more] = row.replace(/^\*/, '').split('|'), rare = +tag.slice(-1), n = cast.length;
    // 체력과 피해는 희귀도에 맞춘 임시값
    cast.push({ id: name, no: BASIC.length + n + 1, kind, era, name, type: LETTER[tag.slice(0, -1)], rare, line, look, hp: 50 + rare * 10 + n % 3 * 10,
      moves: [{ cost: 1, name: m1, dmg: 10 + n % 2 * 10 }, { cost: rare === 3 ? 3 : 2, name: m2, dmg: 20 + rare * 10 + (n >> 1) % 2 * 10 }], ...(more.length && { more }) });
  }
  BASIC.push(...cast);
};
for (const [kind, table] of [['hero', KOREA], ['world', WORLD], ['hero', KOREA_MORE], ['world', WORLD_MORE], ['folk', JOBS]]) addCast(kind, table);
const addPlaces = text => { let era = ''; for (const row of text.trim().split('\n')) { // 장소: 체력과 기술 대신, 아이템처럼 한 번 사용하는 효과가 있다
  if (row[0] === '#') { era = row.slice(1); if (!ERAS.place.includes(era)) ERAS.place.push(era); continue; }
  const [name, sort, rare, line, art] = row.split('|'); BASIC.push({ id: name, no: BASIC.length + 1, kind: 'place', era, name, type: 'place', rare: +rare, line, sort, art, effect: placeEffect(name, sort, 0) });
} };
addPlaces(PLACES);
const addItems = text => { let era = ''; for (const row of text.trim().split('\n')) { // 아이템: 버전마다 효과가 하나씩
  if (row[0] === '#') { era = row.slice(1); if (!ERAS.item.includes(era)) ERAS.item.push(era); continue; }
  const [name, rare, line, e0, e1, e2, deed] = row.split('|'); BASIC.push({ id: name, no: BASIC.length + 1, kind: 'item', era, name, type: 'item', rare: +rare, line, effect: e0, uses: [e1, e2], deed });
} };
addItems(ITEMS);
addCast('hero', KOREA_BAD); addCast('world', WORLD_BAD);
const addTools = (kind, text) => { for (const { art, ...c } of rowsOf(text)) { if (c.era === '기술 도구') { c.skill = skillOf(c.effect); c.effect = SKILL_GEAR; } BASIC.push({ id: c.name, no: BASIC.length + 1, kind, type: kind, ...c, ...(art && { scene: art }) }); } };
addTools('gear', GEARS); addTools('help', HELPS);
addItems(MORE_ITEMS);
addCast('hero', KOREA_EXTRA); addCast('world', WORLD_EXTRA); addCast('folk', JOBS_EXTRA); addPlaces(PLACES_EXTRA); addItems(ITEMS_EXTRA); addTools('gear', GEARS_EXTRA); addTools('help', HELPS_EXTRA); addItems(ITEMS_GROW); addItems(ITEMS_WORLD); addTools('gear', GEARS_WORLD); addTools('help', HELPS_WORLD); addCast('folk', JOBS_MORE);
addCast('hero', KOREA_NEW); addCast('world', WORLD_NEW); addCast('folk', JOBS_NEW); addPlaces(PLACES_NEW); addItems(ITEMS_NEW); addTools('gear', GEARS_NEW); addTools('help', HELPS_NEW);
for (const c of BASIC) if (SECRET.includes(c.name)) c.secret = true;
for (const c of BASIC) { c.kind ||= 'hero'; if (c.more && c.era === '악인' || ALSO_BAD.includes(c.name)) c.bad = true; if (c.kind === 'item') c.era ||= HOME[c.id]; if (c.id in ERA) c.era = ERAS.hero[ERA[c.id]]; else if (c.kind === 'folk') c.era ||= ERAS.folk[0]; }
// 한 이름에 버전 3장. 버전마다 배경과 옷, 자세, 기술, 체력이 다르고, 카드마다 겉모습(FINISH)이 더 있다
const table = text => Object.fromEntries(text.trim().split(/[\/\n]/).filter(Boolean).map(e => { const k = e.indexOf(':'); return [e.slice(0, k), e.slice(k + 1).split(/,(?! )/)]; })), MORE = { ...table(SKILLS), ...table(SKILLS_MORE) }, TOOL = table(ITEM_SKILLS);
// 긴 기술 이름은 옆으로 눌리지 않게 글자를 줄인다
const titled = (c, text, x, y, w, size) => { c.font = `${size}px ${FONT}`; const r = c.measureText(text).width / w; if (r > 1.05) c.font = `${Math.round(Math.max(size * .62, size / r))}px ${FONT}`; c.fillText(text, x, y, w); };
const act = (m, look) => ({ ...m, ...deedOf(m.name, look) });
// 다른 카드를 지켜 주는 특성이 있는 인물은 자기 체력이 적다
const guarded = (b, c) => { if (traitOf(b)?.[0] === SHIELD) c.hp = Math.max(40, Math.round(c.hp * .7 / 10) * 10); };
function edition(b, version) {
  const look = b.look || ALT[b.id], c = { ...b, base: b.id, version, id: version ? `${b.id}~${version + 1}` : b.id };
  if (b.kind === 'place') { c.effect = placeEffect(b.name, b.sort, version); c.deed = 'guard'; return c; }
  if (b.kind === 'gear' || b.kind === 'help') { c.deed = b.kind === 'gear' ? 'guard' : 'draw'; return c; }
  if (b.kind === 'item') { if (version) c.effect = (b.uses || TOOL[b.name])[version - 1]; c.deed ||= { yeopjeon: 'trade', tangyak: 'heal', jumeokbap: 'heal', bangpae: 'guard', hwal: 'hit', singijeon: 'hit', geobukseon: 'scout', jipsin: 'scout', haesigye: 'draw', cheugugi: 'draw', tal: 'charm', buk: 'charm', bonghwa: 'crowd', mapae: 'talk', geumgwan: 'energy' }[b.id]; return c; }
  const [m1, m2] = b.moves, [deed3, deed4] = b.more || MORE[b.name];
  const { hp, cost, dmg, quick, reach } = statsOf(b, version), two = [{ name: version === 1 || version === 3 ? deed3 : m1.name, cost: cost[0], dmg: dmg[0] }, { name: version === 2 ? deed4 : m2.name, cost: cost[1], dmg: dmg[1] }].map(m => act(m, look)); // 체력과 기력과 피해는 숨은 역할(roles.js)이 정한다
  c.hp = hp; c.reach = reach; const step = lineOf(b); if (version === 3) c.step = step; if (version % 2 && step && reachOf(b, version === 3 && step > 1 ? 1 : 0) !== reach) c.turned = true; if (quick && version !== 1) c.quick = true; // quick: 놓은 차례에도 한 번 진화한다
  if (version === 3) { // 위업: 활약에서 한 번 더 진화한 카드. 체력이 아주 높고, 기술 두 개 밑에 한 번만 쓰는 위업 기술이 더 있다. 쓰러지면 상대가 2점을 얻는다
    const f = featOf(b.name), [deed, power, effect, risk] = POWER[f.power]; c.deed = deed; c.moves = giveRisks([...withTrait(b, giveFalls(b, fitEffects(b, 3, giveEffects(two)), reach)), { cost: 3, name: f.name, dmg: power + EARLY.feat[step], deed, effect, risk, once: true }]); guarded(b, c); c.look = lookFor(look, 3, b.no, deed); return c;
  }
  // 특성과 기술이 다 있는 인물은 체력이 조금 적다
  c.moves = withTrait(b, onDuty(b, version, giveRisks(giveFalls(b, fitEffects(b, version, giveEffects(two)), reach)))); if (c.moves.length < 2) c.reach = null; if (c.moves[0].trait) if (c.moves.length > 1) c.hp -= traitOf(b)[0].startsWith('이 카드를 공격한 카드는') ? 30 : 10; guarded(b, c); c.deed = act({ name: version === 1 ? deed3 : m2.name }, look).deed;
  if (look && (version || b.look)) c.look = lookFor(look, version, b.no, c.deed); return c;
}
// 같은 인물의 다른 기본 카드(again.js). 버전 번호는 4와 5이고, 역할과 체력은 '이름 2'처럼 따로 정한다. 진화 단계는 원래 인물을 따른다
const again = [], AGAIN_AT = new Map();
for (const row of AGAIN.split('\n')) { const [name, line, one, two, look] = row.split('|'), b = BASIC.find(x => x.name === name), version = AGAIN_AT.get(name) ?? 4; AGAIN_AT.set(name, version + 1); const c = edition({ ...b, name: `${name} ${version - 2}`, line, look, moves: [{ ...b.moves[0], name: one }, { ...b.moves[1], name: two }], more: b.more || MORE[name], steps: lineOf(b) }, 0); delete c.steps; delete c.more; if (b.more) c.more = b.more; again.push({ ...c, name, version, id: `${b.id}~${version + 1}` }); }
const EDITIONS = BASIC.map(b => (featOf(b.name) && !SHORT_FEATS[b.name] ? [0, 1, 2, 3] : [0, 1, 2]).map(v => edition(b, v))), LOOKS = ['', ...Object.keys(FINISH)];
// 효과와 범위가 같은 인물끼리는 어느 한쪽이 모든 수치에서 낫거나 똑같지 않게, 체력과 피해를 조금씩 맞바꾼다(체력 20 = 피해 10). 한 인물의 모든 단계를 같이 옮긴다
const SWAPS = []; for (let h = -5; h <= 3; h += .5) for (let a = -3; a < 6; a++) for (let b = -3; b < 6; b++) if (Math.abs(h + a + b) < 8) SWAPS.push([h, a, b]); SWAPS.sort((x, y) => Math.abs(x[0] + x[1] + x[2]) - Math.abs(y[0] + y[1] + y[2]) || Math.max(...x.map(Math.abs)) - Math.max(...y.map(Math.abs)) || x.reduce((s, n) => s + n * n, 0) - y.reduce((s, n) => s + n * n, 0));
const keyOf = c => c.moves.filter(m => !m.once).map(m => [m.effect, m.risk, m.trait].join()).join('|') + c.reach, beats = (a, b) => a.hp >= b.hp && !!a.quick >= !!b.quick && a.moves.every((m, k) => m.once || !b.moves[k] || (m.dmg || 0) >= (b.moves[k].dmg || 0) && (m.cost || 0) <= (b.moves[k].cost || 0));
const shiftBy = ([h, ...d], c) => { const hits = c.moves.filter(m => m.dmg && !m.once), moves = c.moves.map(m => { const n = hits.indexOf(m); return n < 0 ? m : { ...m, dmg: m.dmg + 10 * d[n] }; }), hp = c.hp + 20 * h; return hp < 40 || d.some((n, k) => n && !hits[k]) || moves.some((m, k) => m.dmg < 10 && c.moves[k].dmg || m.dmg > 90 && c.moves[k].dmg < 100) ? null : { ...c, hp, moves }; };
// 어느 만큼 맞바꾸는지 찾는 일은 오래 걸려, 미리 찾아 cast-fit.js에 적어 둔다(작업/bake-fit.mjs, stamp.py가 부른다). 비어 있으면 그 자리에서 찾는다
const FIT = FITS ? FITS.split(' ') : null; let fitAt = 0; export const FOUND = []; const found = f => { if (FIT) return FIT[fitAt++].split(',').map(Number); const v = f(); FOUND.push(v.join()); return v; };
const swapped = (c, k) => k < 0 || !SWAPS[k].some(Boolean) ? c : shiftBy(SWAPS[k], c), firstOf = (c, ok) => { if (ok(c)) return -1; for (let k = 0; k < SWAPS.length; k++) if (ok(shiftBy(SWAPS[k], c))) return k; return -2; }; // -1: 그대로, -2: 알맞은 것이 없음
// 한 인물의 모든 단계를 정한다: [둘째 기술을 더했는지, 모두 같이 옮긴 만큼, 아니면 단계마다 옮긴 만큼]
const settled = (b, e, whole, each) => { const [w, k, ...l] = found(() => { let k = whole(e), w = 0; if (k < 0 && e[0].moves.length < 2) { w = 1; widen(b); k = whole(e = e.map(c => edition(b, c.version))); } return k < 0 ? [w, k, ...each(e)] : [w, k]; }); if (w) { widen(b); e = e.map(c => edition(b, c.version)); } return e.map((c, n) => swapped(c, k < 0 ? l[n] : k)); };
{
  const seen = new Map(), fits = l => l.every(c => c && !(seen.get(c.version + keyOf(c)) || []).some(x => beats(x, c) || beats(c, x)));
  const whole = e => SWAPS.findIndex(s => fits(s.some(Boolean) ? e.map(c => shiftBy(s, c)) : e)), each = e => e.map(c => SWAPS.findIndex(s => fits([s.some(Boolean) ? shiftBy(s, c) : c])));
  const note = (key, c) => { if (!FIT) seen.has(key) ? seen.get(key).push(c) : seen.set(key, [c]); };
  for (const at of EDITIONS.keys()) { if (!EDITIONS[at][0].moves) continue; const l = EDITIONS[at] = settled(BASIC[at], EDITIONS[at], whole, each); if (!FIT) for (const c of l) note(c.version + keyOf(c), c); }
  // 짧은 진화의 위업은 나중에 더해, 먼저 있던 카드의 숫자를 바꾸지 않는다
  BASIC.forEach((b, at) => { if (!SHORT_FEATS[b.name]) return; const c = edition(b, 3), key = c.version + keyOf(c) + c.step, same = seen.get(key) || [], ok = n => n && !same.some(x => beats(x, n) || beats(n, x)), n = swapped(c, found(() => [firstOf(c, ok)])[0]); EDITIONS[at].push(n); note(key, n); });
  // 다른 기본 카드도 나중에 더한다. 원래 기본 카드와 체력이 같지 않게 한다
  again.forEach((c, at) => { const key = '0' + keyOf(c), same = seen.get(key) || [], hp = EDITIONS.find(e => e[0].id === c.base)[0].hp, ok = n => n && n.hp !== hp && !same.some(x => beats(x, n) || beats(n, x)); const [k] = found(() => [firstOf(c, ok)]), n = k === -2 && c.hp === hp ? { ...c, hp: hp + 10 } : swapped(c, k); again[at] = n; note(key, n); });
}
// 합심 카드. 이름은 '왼쪽 & 오른쪽'이고 버전은 하나뿐이다. pair는 두 사람의 id
DUOS.forEach((d, n) => { const [a, b] = d.pair.map(x => BASIC.find(c => c.name === x)), id = `${a.name} & ${b.name}`; EDITIONS.push([{ ...d, id, base: id, name: id, no: BASIC.length + n + 1, kind: a.kind, era: a.era, type: LETTER[d.type], rare: 5, version: 0, duo: true, bad: a.bad && b.bad, pair: [a.id, b.id] }]); });
again.forEach((c, n) => { c = again[n] = { ...c, no: BASIC.length + DUOS.length + n + 1 }; });
// 나중에 더한 도구, 지원, 아이템. 카드 번호는 앞의 카드들 다음부터 붙인다
let last = BASIC.length + DUOS.length + again.length;
{ const from = BASIC.length; addTools('gear', GEARS_KIT); addTools('help', HELPS_KIT); addItems(ITEMS_KIT); for (const b of BASIC.splice(from)) { b.no = ++last; EDITIONS.push([0, 1, 2].map(v => edition(b, v))); } }
// 갈래 진화(branch.js). 갈래 카드는 이름이 따로 있는 1진화 카드이고, from이 진화하기 전 기본 카드의 id다
{
  const row = text => { const [name, tag, role, line, one, two, look] = text.split('|'); return { id: name, name, no: ++last, type: LETTER[tag.slice(0, -1)], rare: +tag.slice(-1), role, line, look, moves: [{ name: one }, { name: two }], more: [one, two], steps: 1 }; }, plain = ({ role, steps, more, turned, ...c }) => c;
  const taken = new Map(), people = [...EDITIONS.flat(), ...again].filter(c => c.moves && !c.duo), keyed = c => (c.version > 3 ? 0 : c.version) + keyOf(c);
  const place = c => swapped(c, found(() => { const key = keyed(c), same = taken.get(key) || people.filter(x => keyed(x) === key), ok = n => n && !same.some(x => beats(x, n) || beats(n, x)), k = firstOf(c, ok); taken.set(key, [...same, swapped(c, k)]); return [k]; })[0]); // 효과가 같은 다른 카드보다 모든 수치에서 낫거나 못하지 않게 한다
  EDITIONS.push([plain(place(edition({ ...row(SEED), kind: 'folk', era: ERAS.folk[0] }, 0)))]);
  for (const text of BRANCHES.split('\n')) { const cut = text.indexOf('|'); if (text[0] === '+') { const b = { ...row(text.slice(cut + 1)), kind: 'folk', era: ERAS.folk[+text[1]] }; widen(b); EDITIONS.push([plain(place(edition(b, 0)))]); continue; } const old = EDITIONS.find(e => e[0].name === text.slice(0, cut))[0], b = { ...row(text.slice(cut + 1)), kind: old.kind, era: old.era }; widen(b); const c = place(edition(b, 1)); EDITIONS.push([{ ...plain(c), base: c.name, id: c.name, version: 0, from: old.id, ...(c.reach && old.reach && c.reach !== old.reach && { turned: true }) }]); }
  // 다섯 번째로 더한 인물과 장소(cast-late.js, 12-29). 앞의 카드 번호와 숫자는 그대로 두고 맨 뒤에 붙인다. 한 인물의 모든 단계를 되도록 같이 옮긴다
  const from = BASIC.length, free = c => { const key = keyed(c); if (!taken.has(key)) taken.set(key, people.filter(x => keyed(x) === key)); return !taken.get(key).some(x => beats(x, c) || beats(c, x)); }, keep = c => { free(c); taken.get(keyed(c)).push(c); };
  const whole = e => SWAPS.findIndex(s => (s.some(Boolean) ? e.map(c => shiftBy(s, c)) : e).every(c => c && free(c))), each = e => { const l = []; return e.map(c => { const least = c.version % 2 ? l[c.version >> 1].hp : 0, k = SWAPS.findIndex(s => { const n = s.some(Boolean) ? shiftBy(s, c) : c; return n && n.hp >= least && free(n); }); l.push(swapped(c, k)); return k; }); }; // 진화하면 체력이 줄지 않게 한다
  addCast('hero', KOREA_LATE); addCast('world', WORLD_LATE); addPlaces(PLACES_LATE);
  for (const b of BASIC.splice(from)) { b.no = ++last; let e = (featOf(b.name) ? [0, 1, 2, 3] : [0, 1, 2]).map(v => edition(b, v)); if (e[0].moves) { e = settled(b, e, whole, each); if (!FIT) e.forEach(keep); } EDITIONS.push(e); }
}
const ALL = [...EDITIONS, ...again.map(c => [c])];
// 효과와 자세는 원래 기술 이름으로 정하고, 이름만 마지막에 유명한 밈과 명대사로 바꾼다(memes.js)
for (const e of EDITIONS) for (const c of e) if (c.moves) c.moves = c.moves.map(m => ({ ...m, name: memeOf(c.name, m.name) }));
// BASE: 이름마다 기본 카드 한 장. CARDS: 버전과 겉모습까지 나눈 모든 카드(앞부분은 BASE와 같은 순서)
export const BASE = EDITIONS.map(e => e[0]);
export const CARDS = [...BASE]; export const PRINTS = {}; // PRINTS[이름 id][버전][겉모습] = CARDS 번호
BASE.forEach((b, i) => { PRINTS[b.id] = [{ '': i }, {}, {}, ...(!b.duo && featOf(b.name) ? [{}] : [])]; });
for (const c of again) PRINTS[c.base][c.version] = {};
// 활약과 위업은 보통 겉모습이 없고 언제나 빛난다. 진화하지 않는 인물(roles.js lineOf)은 활약이 없다
// 아이템과 도구와 지원은 기본 버전만 있고 먹그림도 없다
const lacks = (c, finish) => ['item', 'gear', 'help'].includes(c.kind) && (c.version > 0 || finish === 'ink' || c.secret && finish);
const dull = c => c.kind === 'place' && PLAINLY.includes(c.name); // 아픈 역사의 장소는 겉모습을 꾸미지 않는다
export const alwaysShiny = c => c.kind !== 'place' && (c.version === 1 || c.version === 3);
for (const e of ALL) for (const c of e) for (const finish of LOOKS) { if ((!finish && (!c.version || alwaysShiny(c))) || (finish && dull(c)) || (c.version === 1 && isPerson(c) && !lineOf(c)) || lacks(c, finish) || (c.duo && finish !== 'rainbow') || (c.version === 3 && (finish === 'gold' || finish === 'ink'))) continue; PRINTS[c.base][c.version][finish] = CARDS.length; CARDS.push(finish ? { ...c, finish, id: `${c.id}@${finish}` } : c); }
// 기력 카드: 대전에서 손에 뽑아 인물 카드에 붙인다. 뽑기 팩에는 없고 덱에만 넣는다
export const ENERGY = CARDS.length; CARDS.push({ id: 'energy', base: 'energy', name: '기력', kind: 'energy', type: 'energy', version: 0, rare: 1, no: 0, era: '기력', effect: '내 차례마다 한 번, 내 인물 카드 한 장에 붙인다.', line: '기술을 쓰게 하는 힘.' });
// 카드 위에서 움직이는 빛의 세기와 무늬 번호
export const prizeOf = c => c.duo ? 3 : c.version === 3 ? 2 : 1; // 쓰러지면 상대가 얻는 점수
export const wholeFoil = c => c.version === 3 || !!c.duo; // 위업은 반짝임이 카드 전체를 덮는다
export const shineOf = c => c.secret ? [1.6, 2] : dull(c) ? [0, 0] : c.finish ? { holo: [1.5, 1], rainbow: [1.7, 2], gold: [1.4, 3], ink: [0, 0] }[c.finish] : [c.version === 3 || c.duo ? 1.6 : [0, .25, .9, 1.5][c.rare], 0];
// 빛나는 카드의 테두리와 옆면: 홀로그램과 무지개는 은색, 먹그림과 금박과 위업은 검은색 홀로그램
export const rimOf = c => c.version === 3 || c.duo || c.secret ? 'black' : c.finish === 'holo' || c.finish === 'rainbow' ? 'silver' : c.finish ? 'black' : '';
export const wow = c => c.version === 3 || c.duo || c.secret ? 4 : Math.max(c.rare, { holo: 2, ink: 2, gold: 3, rainbow: 3 }[c.finish] || 1); // 뽑을 때 얼마나 화려하게 보여 줄지
// 진화: 기본 → 활약(1진화) → 위업(2진화). 짧은 위업은 step에 단계가 적혀 있다(0 바로 내는 기본 위업, 1 기본에서 바로 진화하는 1진화 위업). 달밤은 진화하지 않는 기본 단계이고, 아이템과 장소는 진화가 없다
const grows = isPerson;
export const stageOf = c => grows(c) ? c.from ? 1 : c.version === 3 ? c.step ?? 2 : c.version === 1 ? 1 : 0 : 0;
export const rootOf = c => c.version > 3 ? 0 : c.version; // 다른 기본 카드도 진화할 때는 기본 카드로 친다
export const underOf = c => stageOf(c) > 1 ? 1 : 0; // 진화 카드가 올라갈 수 있는 버전
export const parentOf = c => c.from || c.base; // 진화하기 전 카드의 이름 id. 갈래 카드만 자기 이름과 다르다
export const branchesOf = c => rootOf(c) || c.from ? [] : BASE.filter(b => b.from === c.base); // 이 기본 카드가 진화할 수 있는 갈래
export const beforeOf = c => stageOf(c) ? Object.values(PRINTS[parentOf(c)][underOf(c)])[0] : null; // 진화하기 전 카드의 번호
export const versionName = (c, v = c.version) => c.duo ? '합심' : c.from ? '갈래' : c.kind === 'place' && v === 1 ? '노을' : (c.bad ? BAD_VERSION : VERSION)[v]; // 장소는 활약 대신 노을
// 같은 인물이라도 기본 카드가 여럿이면 저마다 다른 카드로 센다. BASICS: 팩에서 저마다 한 장으로 치는 기본 카드
export const BASICS = BASE.flatMap(b => [b, ...[4, 5].filter(v => PRINTS[b.id][v]).map(v => CARDS[Object.values(PRINTS[b.id][v])[0]])]);
// 내 카드에 따로 거는 카드들. 버전과 먹그림은 서로 다른 카드이고, 보통·홀로그램·금박·무지개만 한 카드의 다른 모습으로 묶는다. printsOf: 묶인 모습들의 번호, singleOf: 어느 카드에 드는지, titleOf: 찾기에 쓰는 이름
const GROUPS = new Map(), GROUP_OF = new Map();
for (const b of BASE) for (const v of [0, 4, 5, 1, 3, 2]) for (const ink of [false, true]) { const l = Object.entries(PRINTS[b.id][v] || {}).filter(([k]) => (k === 'ink') === ink).map(([, i]) => i); if (!l.length) continue; const id = CARDS[l[0]].id; GROUPS.set(id, l); for (const i of l) GROUP_OF.set(CARDS[i].id, id); }
export const SINGLES = [...GROUPS.values()].map(l => CARDS[l[0]]), printsOf = c => GROUPS.get(c.id), singleOf = c => GROUP_OF.get(c.id);
export const titleOf = c => [c.name, c.version && c.version < 4 ? versionName(c) : '', c.finish === 'ink' ? FINISH.ink : ''].filter(Boolean).join(' · ');
export const fullName = c => c.name; // 화면에서는 버전과 겉모습이 달라도 모두 이름만 부른다
export const labelOf = c => [c.name, c.version && c.version < 4 ? versionName(c) : '', c.finish ? FINISH[c.finish] : ''].filter(Boolean).join(' · '); // 화면을 읽어 주는 기능에만 쓰는 이름
export const RARE = { 1: '일반', 2: '희귀', 3: '전설', 4: '위업', 5: '합심' };

function moonlit(c, seed) { // 보름달과 별
  for (let i = 0; i < 90; i++) { const x = 42 + (i * .618 + seed * .13) % 1 * 556, y = 126 + ((i * .755 + seed * .29) % 1) ** 1.3 * 240, r = i % 11 ? .7 + i % 3 * .45 : 2; if (r > 1.9) glow(c, x, y, 11, 'rgba(210,222,255,.8)'); c.fillStyle = i % 5 ? '#eef0ff' : '#ffe9b8'; c.globalAlpha = .35 + i % 4 * .2; c.fill(ell(x, y, r)); } c.globalAlpha = 1;
  const x = seed % 2 ? 500 : 140, y = 206; glow(c, x, y, 230, 'rgba(255,240,196,.6)'); const g = c.createRadialGradient(x - 14, y - 16, 6, x, y, 50); g.addColorStop(0, '#fffbe8'); g.addColorStop(.8, '#f6e3ae'); g.addColorStop(1, '#d9bd7c'); c.fillStyle = g; c.fill(ell(x, y, 48)); for (const [a, b, r] of [[-15, -8, 12], [13, 8, 15], [-6, 22, 8], [18, -20, 7], [-26, 14, 6]]) glow(c, x + a, y + b, r * 1.5, 'rgba(176,146,88,.55)');
}
// 배경: 안개 낀 산이 겹겹이 멀어지는 그림. 하늘빛은 속성마다, 산과 나무와 지붕의 모양은 카드마다 다르다
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const rough = (x, s) => { let v = 0, a = 1, f = .008; for (let k = 0; k < 6; k++) { v += a * Math.sin(x * f + s * (k + 1.7) * 2.3 + Math.sin(x * f * .6 + s + k) * 1.4); a *= .52; f *= 2.07; } return v; };
function scenery(c, T, seed, night) {
  c.save(); c.beginPath(); c.rect(40, 122, 560, 418); c.clip(); const top = mix(T.sky[0], '#2b2320', .3), low = night || T.rich ? T.sky[1] : mix(T.sky[1], '#fff1d2', .45), g = c.createLinearGradient(0, 122, 0, 480); g.addColorStop(0, top); g.addColorStop(.5, mix(top, low, .6)); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(40, 122, 560, 418);
  const sx = 170 + seed * 97 % 300, sy = 210 + seed * 31 % 60; if (night) moonlit(c, seed); else { glow(c, sx, sy, 330, 'rgba(255,240,205,.85)'); glow(c, sx, sy, 74, 'rgba(255,252,238,.95)'); }
  c.globalAlpha = 1; for (let i = 0; i < 16; i++) { const x = 20 + (i * 151 + seed * 67) % 620, y = 140 + (i * 47 + seed * 29) % 130, w = 70 + i * 37 % 90; glow(c, x, y, w, night ? 'rgba(170,180,225,.13)' : i % 3 ? 'rgba(255,248,232,.34)' : 'rgba(90,66,56,.16)', 1, 8 + i % 4 * 5); } // 구름
  for (let r = 0; r < 5; r++) { // 먼 산부터 가까운 산까지
    const t = r / 4, base = 316 + r * 44, col = mix(mix(low, T.hill[0], .28 + t * .42), T.hill[1], t * .75), amp = 34 - r * 4.5; c.beginPath(); c.moveTo(40, 540); for (let x = 40; x <= 600; x += 3) c.lineTo(x, base - rough(x * (1 + r * .12), seed * 1.3 + r * 7.1) * amp + Math.abs(x - 320) * -.05); c.lineTo(600, 540); c.closePath();
    const m = c.createLinearGradient(0, base - 70, 0, base + 86); m.addColorStop(0, mix(col, '#1d1512', .12)); m.addColorStop(1, mix(col, low, .62 - t * .4)); c.fillStyle = m; c.fill(); c.save(); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 44 + i * 12.4, y = base - rough(x * (1 + r * .12), seed * 1.3 + r * 7.1) * amp; c.strokeStyle = i % 2 ? 'rgba(255,240,215,.13)' : 'rgba(30,18,14,.13)'; c.lineWidth = 2 + i % 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 20, x + (i % 5 - 2) * 9, y + 46 + i % 4 * 10); c.stroke(); } c.restore();
    if (r === 3) grove(c, seed, base, mix(col, '#1a1411', .42)); if (r < 4) for (let i = 0; i < 4; i++) glow(c, 60 + (i * 173 + seed * 41 + r * 90) % 540, base + 40, 170, tint(low, .5 - t * .2), 1, 24); // 골짜기의 안개
  }
  glow(c, 320, 330, 236, night ? 'rgba(150,165,230,.3)' : 'rgba(255,246,226,.36)', 1, 226); for (let i = 0; i < 24; i++) { c.fillStyle = 'rgba(255,244,214,.7)'; c.globalAlpha = .25 + i % 4 * .15; c.fill(ell(48 + (i * .618 + seed * .37) % 1 * 544, 140 + (i * .755 + seed * .21) % 1 * 380, .9 + i % 3 * .7)); } c.globalAlpha = 1;
  const v = c.createRadialGradient(320, 320, 190, 320, 330, 390); v.addColorStop(0, 'rgba(30,18,12,0)'); v.addColorStop(1, 'rgba(30,18,12,.5)'); c.fillStyle = v; c.fillRect(40, 122, 560, 418); c.restore();
}
// 활약과 달밤과 위업의 배경. 바깥 풍경은 기술의 분위기에 맞는 하늘빛으로, 실내는 뒤로 흐릿하게 물러난 그림으로 그린다
const MOOD = { hit: [['#5a2018', '#f0a052'], ['#8a3a28', '#2e130e']], guard: [['#5d6b7a', '#e3ddd0'], ['#6f706c', '#34332f']], crowd: [['#8c5238', '#ffdca0'], ['#9a6246', '#3c251b']], scout: [['#3f6f8c', '#ffe6bd'], ['#4f7d92', '#1e3a4b']], energy: [['#6b5a86', '#ffe2b0'], ['#7d6a80', '#332a3c']], heal: [['#6f9470', '#fbf3cf'], ['#7f9c6c', '#33472c']], dream: [['#b0607a', '#ffe6b8'], ['#b0707a', '#4a2a3a']], talk: [['#6a8598', '#fbeed2'], ['#7d8f94', '#333f46']] }; MOOD.dark = [['#2a1c34', '#a0586a'], ['#54364c', '#1a1020']];
function stage(c, card, T) {
  const seed = card.no * 3 + card.version;
  if (card.version === 2) { scenery(c, { sky: ['#0d1430', '#4c5688'], hill: ['#39426c', '#12152a'] }, seed, true); return; }
  const m = MOOD[card.deed]; if (!m) { const k = canvas(W, H); backdrop(k.getContext('2d'), card, T); c.save(); c.beginPath(); c.rect(40, 122, 560, 418); c.clip(); c.filter = 'blur(3px)'; c.drawImage(k, 0, 0, W, H, -6, 90, W + 12, H + 17); c.filter = 'none'; glow(c, 190, 170, 380, 'rgba(255,232,180,.6)'); const v = c.createRadialGradient(320, 300, 130, 320, 330, 390); v.addColorStop(0, 'rgba(24,14,10,0)'); v.addColorStop(1, 'rgba(24,14,10,.72)'); c.fillStyle = v; c.fillRect(40, 122, 560, 418); c.restore(); return; }
  scenery(c, { sky: m[0], hill: m[1], rich: true }, seed); if (card.deed === 'hit' || card.deed === 'dark') { c.save(); c.beginPath(); c.rect(40, 122, 560, 418); c.clip(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 46; i++) { const x = 44 + (i * .618 + seed * .31) % 1 * 552, y = 160 + (i * .755 + seed * .17) % 1 * 380, r = 1.4 + i % 4; glow(c, x, y, r * 5, card.deed === 'hit' ? 'rgba(255,150,50,.8)' : 'rgba(190,120,255,.6)'); c.fillStyle = '#ffe6ae'; c.fill(ell(x, y, r * .6, r)); } glow(c, 320, 560, 330, card.deed === 'hit' ? 'rgba(255,110,40,.7)' : 'rgba(130,70,190,.6)', 1, 130); c.restore(); }
}
function grove(c, seed, y, col) { // 산기슭의 소나무나 기와지붕
  c.save(); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round'; const kind = seed % 3, X = seed % 2 ? 92 : 548, s = seed % 2 ? 1 : -1;
  if (kind < 2) for (const [dx, h] of [[0, 1], [58 * s, .66], [-34 * s, .5]]) { const x = X + dx; c.lineWidth = 9 * h; c.beginPath(); c.moveTo(x, y + 70); c.quadraticCurveTo(x + 16 * s * h, y - 20 * h, x - 4 * s, y - 96 * h); c.stroke(); for (let k = 0; k < 6; k++) { const px = x + (k % 2 ? 1 : -1) * (30 - k * 3) * h, py = y - (18 + k * 17) * h; c.globalAlpha = .92; c.fill(ell(px, py, (42 - k * 4) * h, (12 - k * .6) * h)); c.fill(ell(px + 10 * h, py - 7 * h, (26 - k * 3) * h, 10 * h)); } }
  else for (const [dx, w, dy] of [[0, 84, 0], [92 * s, 54, 26]]) { const x = X + dx, b = y + dy; c.fill(P(`M${x - w} ${b - 26} Q${x - w * .7} ${b - 34} ${x - w * .52} ${b - 66} L${x + w * .52} ${b - 66} Q${x + w * .7} ${b - 34} ${x + w} ${b - 26} L${x + w * .9} ${b - 16} L${x - w * .9} ${b - 16}Z`)); c.fillRect(x - w * .66, b - 18, w * 1.32, 90); c.fillStyle = 'rgba(255,214,130,.75)'; for (const q of [-.42, -.08, .26]) c.fillRect(x + w * q, b - 4, w * .17, 22); c.fillStyle = col; }
  c.restore();
}
// 위업 카드는 그림이 카드를 꽉 채운다. 이름과 체력은 인물보다 앞에 온다
const outlined = (c, t, x, y, size, align, max) => { c.font = `${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .24; c.strokeStyle = '#2c1c16'; c.strokeText(t, x, y, max); c.fillStyle = '#fff6e0'; c.fillText(t, x, y, max); };
const dusk = c => { const g = c.createLinearGradient(0, 480, 0, H); g.addColorStop(0, 'rgba(35,22,16,0)'); g.addColorStop(.2, 'rgba(35,22,16,.74)'); g.addColorStop(1, 'rgba(35,22,16,.92)'); c.fillStyle = g; c.fillRect(0, 480, W, H - 480); };
function featCreature(card, photo) {
  const k = canvas(W, H), c = k.getContext('2d'), T = TYPES[card.type]; c.save(); if (!photo) { c.beginPath(); c.rect(20, 20, W - 40, H - 40); c.clip(); c.translate(320, 572); c.scale(1.04, 1.04); c.translate(-320, -540); if (card.duo) both(c, card); else drawCast(c, card.look); } c.restore(); if (!photo) { const g = c.createLinearGradient(0, 470, 0, 548); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, 470, W, H); } // 기술 글자를 가리지 않게 아래로 갈수록 사라진다
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(128,108,92,.16)'; c.fillRect(0, 0, W, H); dusk(c); c.globalCompositeOperation = 'source-over';
  const out = coat(k, card.finish, true), o = out.getContext('2d');
  o.save(); o.translate(92, 88); o.rotate(-.06); o.fillStyle = T.deep; o.fill(box(-52, -44, 104, 88, 14)); o.strokeStyle = '#fff6e0'; o.lineWidth = 4; o.stroke(box(-45, -37, 90, 74, 10)); o.font = `42px ${FONT}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff6e0'; o.fillText(versionName(card), 0, 2); o.restore();
  if (card.duo) { const [a, b] = card.name.split(' & '); outlined(o, a, 158, 58, 42, 'left', 250); outlined(o, '& ' + b, 158, 106, 42, 'left', 290); } else outlined(o, card.name, 158, 72, 56, 'left', 270); outlined(o, `체력 ${card.hp}`, 602, 74, 40, 'right'); return out;
}
// 합심 카드의 두 사람. 실제 그림이 없으면 나란히 그린다
function both(c, card) { card.pair.map(id => pictureOf(BASE.find(b => b.id === id))).forEach((draw, i) => { c.save(); c.translate(i ? 214 : -52, i ? 88 : 116); c.scale(.8, .8); draw(c, drawCast); c.restore(); }); }
function featFace(card, creature) {
  const photo = photoOf(card);
  const T = TYPES[card.type], k = canvas(W, H), c = k.getContext('2d'), rim = c.createLinearGradient(0, 0, W, H); for (let i = 0; i <= 8; i++) rim.addColorStop(i / 8, i % 2 ? '#fff3c0' : '#c9992f');
  c.fillStyle = rim; c.fillRect(0, 0, W, H); c.save(); c.clip(box(22, 22, W - 44, H - 44, 26));
  if (photo && card.duo) { drawPhoto(c, card, 0, 118, W, 582, .7, .4); c.fillStyle = T.deep; c.fillRect(0, 0, W, 134); c.fillStyle = rim; c.fillRect(0, 130, W, 6); } else if (photo) drawPhoto(c, card, 0, 0, W, 700, .5); // 합심은 이름이 두 줄이라, 얼굴을 가리지 않게 이름 자리를 따로 둔다
  if (!photo) { c.save(); c.translate(-368, -262); c.scale(2.15, 2.15); stage(c, card, T); c.restore(); }
  c.filter = 'blur(9px) brightness(0)'; c.globalAlpha = .3; c.drawImage(creature, 13, 15); c.filter = 'none'; c.globalAlpha = 1; dusk(c);
  if (card.finish === 'holo' || card.duo) { // 홀로그램을 카드 전체에 깔되, 얼굴 둘레는 비워 그림이 잘 보이게 한다
    const h = canvas(W, H), x = h.getContext('2d'); x.save(); x.translate(-368, -262); x.scale(2.15, 2.15); prism(x, W, H, card.no, .8); x.restore(); const g = x.createRadialGradient(320, 300, 110, 320, 300, 330); g.addColorStop(0, 'rgba(0,0,0,.94)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, W, H); c.globalCompositeOperation = photo ? 'soft-light' : 'overlay'; c.globalAlpha = .9; c.drawImage(h, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  } c.restore();
  const [a, b, f] = card.moves; c.textBaseline = 'middle'; c.fillStyle = T.deep; c.fill(box(34, 736, 572, 90, 16)); c.strokeStyle = rim; c.lineWidth = 4; c.stroke(box(34, 736, 572, 90, 16)); c.fillStyle = '#f3d692'; c.fill(box(50, 717, 112, 32, 16)); c.fillStyle = T.deep; c.font = `22px ${FONT}`; c.textAlign = 'center'; c.fillText(versionName(card) + ' 기술', 106, 734);
  for (const [m, y] of [[a, 580], [b, 664], [f, 784]]) {
    if (m.trait) { badge(c, m, 40, y); c.textAlign = 'left'; c.fillStyle = '#fff6e0'; c.font = `36px ${FONT}`; told(c, m, 164, y - 15, 430, 36, 21); continue; }
    for (let n = 0; n < m.cost; n++) { c.fillStyle = T.main; c.fill(ell(62 + n * 31, y, 13)); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(ell(58 + n * 31, y - 4, 4)); }
    const x = m.cost > 3 ? 178 : 158;
    c.textAlign = 'left'; c.fillStyle = '#fff6e0'; const both = m.effect && m.risk, cut = card.duo && m.once && m.effect.indexOf('면 ') + 1; if (cut) { titled(c, m.name, x, y - 23, 498 - x, 33); c.font = `20px ${FONT}`; c.globalAlpha = .92; [m.effect.slice(0, cut), m.effect.slice(cut + 1)].forEach((t, k) => c.fillText(t, x, y + 5 + k * 22, 503 - x)); c.globalAlpha = 1; c.textAlign = 'right'; c.font = `50px ${FONT}`; c.fillText(m.dmg, 592, y + 2); continue; } titled(c, m.name, x, both ? y - 27 : m.risk ? y - 17 : m.effect ? y - 17 : y + 2, 498 - x, both ? 32 : 36); c.font = `${both ? 21 : 23}px ${FONT}`; c.globalAlpha = .92; c.fillText(m.effect, x, both ? y + 4 : y + 22, 503 - x); c.globalAlpha = 1; if (m.risk) { c.fillStyle = '#ffb49c'; c.fillText('대가: ' + m.risk, x, both ? y + 30 : y + 22, 503 - x); c.fillStyle = '#fff6e0'; } c.textAlign = 'right'; c.font = `50px ${FONT}`; c.fillText(m.dmg, 592, y + 2);
  }
  c.font = `22px ${FONT}`; c.textAlign = 'left'; c.fillStyle = '#f3d692'; c.fillText(versionName(card) + ` 기술은 한 번만. 쓰러지면 상대가 ${prizeOf(card)}점.`, 42, 844, 478 - aimTag(c, card, 544, 845, 19)); c.textAlign = 'right'; c.fillText(String(card.no).padStart(3, '0'), 598, 844);
  return metalRim(coat(k, card.finish, false, true), rimOf(card), card.no);
}
// 실제 그림이 있는 카드는 떠 있는 인물 층을 비운다. drawn이 참이면 언제나 그린 그림을 준다
function pills(c, card, right) { // 버전과 겉모습 이름표. right를 주면 그 자리에서 왼쪽으로 놓는다
  c.save(); c.font = `24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [['악인', card.bad], [versionName(card), card.version], [FINISH[card.finish], card.finish]].filter(p => p[1]).map(p => [p[0], c.measureText(p[0]).width + 28]);
  let x = right ? right - L.reduce((a, p) => a + p[1] + 8, -8) : 54; for (const [t, w] of L) { c.fillStyle = 'rgba(44,28,22,.78)'; c.fill(box(x, 134, w, 36, 18)); c.fillStyle = '#fff6e0'; c.fillText(t, x + w / 2, 153); x += w + 8; } c.restore();
}
function evolved(k, card) { // 그림 왼쪽 위: 이전 단계의 얼굴과 "○○에서 진화"
  const rank = stageOf(card); if (!rank || card.bare) return k; const c = k.getContext('2d'), T = TYPES[card.type], old = CARDS[beforeOf(card)], from = drawCreature(old, true), x = 88, y = rank > 1 ? 188 : 172, say = rank > 1 ? [`${old.name} ${versionName(old)}`, '에서 진화'] : [old.name + '에서 진화'], max = rank > 1 ? 150 : 262, tall = rank > 1 ? 34 : 22; // 위업은 얼굴을 가리지 않게 두 줄
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; let size = 25; const wide = () => Math.max(...say.map(t => c.measureText(t).width)); do c.font = `${size}px ${FONT}`; while (wide() > max && size-- > 15); const w = wide();
  c.fillStyle = T.deep; c.strokeStyle = '#fff6e0'; c.lineWidth = 3; c.fill(box(x, y - tall, w + 62, tall * 2, 22)); c.stroke(box(x, y - tall, w + 62, tall * 2, 22)); c.fillStyle = '#fff6e0'; c.textAlign = 'left'; c.textBaseline = 'middle'; say.forEach((t, k) => c.fillText(t, x + 46, y + 2 + (k - (say.length - 1) / 2) * 28));
  c.fill(ell(x, y, 42)); c.fillStyle = T.sky[1]; c.fill(ell(x, y, 37)); c.save(); c.clip(ell(x, y, 37)); c.drawImage(from, 140, 130, 360, 360, x - 41, y - 39, 82, 82); c.restore(); c.strokeStyle = T.deep; c.stroke(ell(x, y, 37));
  const ty = y + tall + 15; c.font = `25px ${FONT}`; c.textAlign = 'center'; const gold = c.createLinearGradient(0, ty - 18, 0, ty + 18); (rank > 1 ? ['#ffe9a6', '#d29a35'] : ['#ffffff', '#b9bec4']).forEach((t, i) => gold.addColorStop(i, t)); c.fillStyle = gold; c.strokeStyle = '#2c1c16'; c.lineWidth = 3; c.fill(box(x + 34, ty - 18, 92, 36, 12)); c.stroke(box(x + 34, ty - 18, 92, 36, 12)); c.fillStyle = '#2c1c16'; c.fillText(`${rank}진화`, x + 80, ty + 2); // 위인도 악인도 같은 자리: 1진화는 은색, 2진화는 금색
  if (rank === 1 && card.version !== 3) pills(c, card, 588); return k;
}
function aimTag(c, card, right, y, half = 36) { // 공격 범위: 맨 아래 하늘색 세모가 이 카드, 그 위가 바로 앞줄, 맨 위가 그다음 줄. 빨강은 맞는 칸, 노랑은 하나를 고르는 칸, 빈 테두리는 닿지 않는 칸, 옅은 칸은 앞이 비면 닿는 칸. 차지한 너비를 돌려준다
  const r = REACH[card.reach]; if (!r) return 0; const [where, how] = SHORT[card.reach].split('|'), slim = half < 30, z = half / 36, wide = 28 * z, high = 17 * z, gap = 4 * z, picks = [...r.cells, ...(r.back || [])].includes(2), HIT = '#ff6b4a', PICK = '#ffcf3f'; c.save(); c.textAlign = 'left'; c.textBaseline = 'middle';
  const big = slim ? 21 : 27, small = slim ? 21 : 21; c.font = `${big}px ${FONT}`; const w1 = c.measureText(where).width; c.font = `${small}px ${FONT}`; const w2 = c.measureText(how).width, grid = (wide + gap) * 3 + 14 * z, w = grid + (slim ? w1 + 8 + w2 : Math.max(w1, w2)) + 16, x = right - w;
  c.fillStyle = 'rgba(38,24,19,.92)'; c.fill(box(x, y - half, w, half * 2, 15 * z)); if (card.turned) { c.strokeStyle = '#f3c64e'; c.lineWidth = 3; c.stroke(box(x, y - half, w, half * 2, 15 * z)); } // 진화하면서 범위가 바뀐 카드는 금색 테두리
  const top = y - (high * 3 + gap * 2) / 2, cx = k => x + 11 * z + k * (wide + gap), put = (k, row, v, a) => { const b = box(cx(k), top + row * (high + gap), wide, high, 4 * z); c.globalAlpha = a; if (!v) { c.strokeStyle = 'rgba(255,246,224,.38)'; c.lineWidth = 2; c.stroke(b); return; } c.fillStyle = v === 1 ? HIT : PICK; c.fill(b); if (a < 1) return; c.fillStyle = v === 1 ? '#fff' : '#3b2a22'; c.beginPath(); c.arc(cx(k) + wide / 2, top + row * (high + gap) + high / 2, 4 * z, 0, 7); c.fill(); };
  r.cells.forEach((near, k) => [r.back ? r.back[k] : near, near].forEach((v, row) => put(k, row, v, !row && v && !r.back ? .38 : 1))); c.globalAlpha = 1;
  const mx = cx(1) + wide / 2, my = top + 2 * (high + gap); c.fillStyle = '#8fd0f5'; c.beginPath(); c.moveTo(mx, my - 1); c.lineTo(mx + 13 * z, my + high); c.lineTo(mx - 13 * z, my + high); c.closePath(); c.fill();
  c.fillStyle = '#fff6e0'; c.font = `${big}px ${FONT}`; c.fillText(where, x + grid + 4, slim ? y + 1 : y - 14); c.fillStyle = picks ? PICK : '#ff9a7e'; c.font = `${small}px ${FONT}`; c.fillText(how, x + grid + 4 + (slim ? w1 + 8 : 0), slim ? y + 1 : y + 17); c.restore(); return w;
}
// 특성 이름과 글. 글이 길면 두 줄로 나눈다
const told = (c, m, x, y, w, big, small) => {
  c.font = `${small}px ${FONT}`; let rows = [m.effect]; if (c.measureText(m.effect).width > w * 1.04) { const l = m.effect.split(' '), n = l.map((_, k) => k).slice(1).map(k => [Math.max(c.measureText(l.slice(0, k).join(' ')).width, c.measureText(l.slice(k).join(' ')).width), k]).sort((a, b) => a[0] - b[0])[0][1]; rows = [l.slice(0, n).join(' '), l.slice(n).join(' ')]; }
  titled(c, m.name, x, y - (rows[1] ? 27 : 15), w, rows[1] ? big - 4 : big); c.font = `${small}px ${FONT}`; c.globalAlpha = .88; rows.forEach((t, k) => c.fillText(t, x, y + (rows[1] ? 9 + k * (small + 4) : 25), w)); c.globalAlpha = 1;
};
const badge = (c, m, x, y) => { c.save(); c.font = `23px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = m.trait === 'active' ? '#b8432f' : '#4d6b58'; c.fill(box(x, y - 32, 108, 64, 14)); c.fillStyle = '#fff6e0'; c.fillText('특성', x + 54, y - 12); c.fillText(SAY[m.trait], x + 54, y + 15); c.restore(); }; // 기력 대신 붙는 특성 표시
Object.assign(GEAR_ART, GEAR_NEW, GEAR_EXTRA, GEAR_WORLD, GEAR_FRESH, GEAR_KIT);
const pictureOf = b => (c, cast) => b.look ? cast(c, b.look) : ({ ...ART, ...FOLK, ...ITEM, ...ITEM_MORE, ...ITEM_NEW, ...ITEM_EXTRA, ...ITEM_WORLD, ...ITEM_FRESH, ...ITEM_KIT })[b.id](c);
function sceneOf(card) { const [a, b, thing] = card.scene.split(',').map(n => pictureOf(BASE.find(x => x.name === n))); return { looks: [a, b], thing }; }
function energyOrb() { // 기력 카드의 그림: 빛나는 삼태극 구슬
  const k = canvas(W, H), c = k.getContext('2d'), g = c.createRadialGradient(320, 330, 60, 320, 330, 205); g.addColorStop(0, 'rgba(255,248,214,.95)'); g.addColorStop(.7, 'rgba(255,214,110,.55)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(40, 122, 560, 418);
  c.save(); c.translate(320, 330); c.strokeStyle = '#fff6da'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, -152); c.lineTo(0, i % 2 ? -172 : -188); c.stroke(); } c.fillStyle = '#7a5318'; c.fill(ell(0, 0, 134)); c.fillStyle = '#fff6e0'; c.fill(ell(0, 0, 124)); samtaegeuk(c, 112); c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(-34, -56, 52, 30, -.6, 0, 7); c.fill(); c.restore(); return k;
}
export function drawCreature(card, drawn) { if (card.kind === 'energy') return energyOrb(); const photo = !drawn && photoOf(card); if (card.version === 3 || card.duo) return drawn ? featCreature(card, photo) : evolved(featCreature(card, photo), card); const k = canvas(W, H), c = k.getContext('2d'); if (photo) return evolved(k, card); const v = card.version; c.translate(320, v === 2 ? 556 : v ? 552 : 540); if (v === 1 && !card.art) c.rotate(card.no % 2 ? -.045 : .045); const z = card.art && v === 1 ? .84 : v === 2 ? .8 : v ? .95 : .88; c.scale(z, z); c.translate(-320, -540); if (card.kind === 'item' && v) { c.translate(320, 330); c.rotate(v === 1 ? -.2 : .14); c.scale(v === 1 ? 1.06 : .92, v === 1 ? 1.06 : .92); c.translate(-320, -330); } if (card.art) drawPlace(c, card.art); else if (card.look || ALT[card.base] && isPerson(card)) { drawCast(c, card.look || ALT[card.base]); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 537, W, H); } else if (card.scene) drawHelp(c, sceneOf(card)); else if (card.kind === 'gear') GEAR_ART[card.base](c); else ({ ...ART, ...FOLK, ...ITEM, ...ITEM_MORE, ...ITEM_NEW, ...ITEM_EXTRA, ...ITEM_WORLD, ...ITEM_FRESH, ...ITEM_KIT })[card.base](c);
  // 회갈색을 얇게 덮는다
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(128,108,92,.24)'; c.fillRect(0, 0, W, H); const done = coat(k, card.finish, true); return drawn ? done : evolved(done, card);
}

// 같은 초상화라도 활약은 노을빛과 빛줄기, 달밤은 푸른 밤과 보름달로 달라 보이게 한다
function portrait(c, card) {
  const v = card.version, low = v === 1 ? .54 : .42, [fx, fy] = drawPhoto(c, card, 40, 122, 560, 418, 1, low); if (!v) return;
  const wash = (mode, a, stops, x0 = 40, y0 = 122, x1 = 600, y1 = 540) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = g; c.fillRect(40, 122, 560, 418); };
  c.save();
  if (v === 1 && PLAINLY.includes(card.name)) wash('multiply', .8, ['#8d8078', '#3d332f'], 320, 122, 320, 540); // 침략자와 독재자에게는 욱일기처럼 보일 수 있는 빛줄기를 넣지 않는다
  else if (v === 1) {
    wash('color', .36, ['#f0a54a', '#c9583a']); wash('soft-light', .45, ['#ffe2a0', '#a83a26']);
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .18; c.fillStyle = '#ffd98a'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = .06 + i * .175; c.moveTo(40, 122); c.arc(40, 122, 760, a, a + .075); } c.fill();
    wash('multiply', .55, ['#ffffff', '#ffffff', '#c06a45'], 320, 122, 320, 540);
  } else {
    wash('color', .6, ['#4d64a8', '#33407c']); wash('multiply', .72, ['#93a3dc', '#5f6cb0'], 320, 122, 320, 540);
    const [x, y] = [fx > 420 ? 112 : 528, 214], g = c.createRadialGradient(x, y, 20, x, y, 170); g.addColorStop(0, 'rgba(255,240,190,.75)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.globalCompositeOperation = 'screen'; c.globalAlpha = 1; c.fillStyle = g; c.fillRect(40, 122, 560, 418);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff1c4'; c.fill(ell(x, y, 40)); c.fillStyle = 'rgba(214,190,130,.45)'; for (const [a, b, r] of [[-13, -9, 9], [12, 6, 12], [-6, 18, 6]]) c.fill(ell(x + a, y + b, r));
    c.fillStyle = '#fff6da'; for (let i = 0; i < 16; i++) { const s = i * 2.4 + card.no; c.globalAlpha = .4 + i % 3 * .2; c.fill(ell(60 + (Math.sin(s * 7.1) * .5 + .5) * 520, 136 + (Math.sin(s * 3.7) * .5 + .5) * 130, 1.6 + i % 3)); }
  }
  c.restore(); // 얼굴 둘레는 본래 색을 살려 누구인지 잘 보이게 한다
  const k = canvas(W, H), x = k.getContext('2d'), g = x.createRadialGradient(fx, fy, 50, fx, fy, 175); drawPhoto(x, card, 40, 122, 560, 418, 1, low); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, W, H); c.save(); c.globalAlpha = v === 1 ? .8 : .6; c.drawImage(k, 0, 0); c.restore();
}
export function drawFace(card, creature) {
  if (card.version === 3 || card.duo) return featFace(card, creature);
  const T = TYPES[card.type], k = canvas(W, H), c = k.getContext('2d');
  c.fillStyle = '#f1e7d6'; c.fillRect(0, 0, W, H);
  c.fillStyle = T.main; c.fill(box(20, 20, W - 40, H - 40, 26));
  // 단청 무늬 테
  c.save(); c.clip(box(20, 20, W - 40, H - 40, 26)); c.strokeStyle = T.deep; c.globalAlpha = .45; c.lineWidth = 4;
  for (let y = 0; y < 20; y++) for (let x = 0; x < 14; x++) for (const r of [9, 19]) { c.beginPath(); c.arc(x * 50 + (y % 2) * 25, y * 48 + 24, r, Math.PI, 0); c.stroke(); }
  c.restore();
  c.save(); c.clip(box(40, 122, 560, 418, 18)); const photo = photoOf(card); if (photo) portrait(c, card); else if (card.art && card.version === 1) scenery(c, { sky: ['#f8d08c', '#b9563f'], hill: ['#7d4a42', '#53322f'] }, card.no); else if (card.version || card.from) stage(c, card, T); else scenery(c, card.bad ? { sky: ['#a98a86', '#4a3540'], hill: ['#54414a', '#2f232b'] } : T, card.no); if (card.finish === 'holo') { c.save(); if (photo) c.globalCompositeOperation = 'soft-light'; prism(c, W, H, card.no, photo ? .3 : .5); c.restore(); }
  c.filter = 'blur(7px) brightness(0)'; c.globalAlpha = .28; c.drawImage(creature, 12, 14); c.filter = 'none'; c.restore();
  c.lineWidth = 8; c.strokeStyle = '#f1e7d6'; c.stroke(box(40, 122, 560, 418, 18));
  // 이름표
  c.fillStyle = '#f1e7d6'; c.fill(box(40, 38, 560, 70, 35));
  c.fillStyle = T.main; c.fill(ell(76, 73, 28)); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff'; c.font = `30px ${FONT}`; c.fillText(T.label, 76, 75, 46);
  c.textAlign = 'left'; c.fillStyle = INK; c.font = `44px ${FONT}`; c.fillText(card.name, 118, 76, card.effect ? 340 : 312);
  if (card.effect) { c.textAlign = 'right'; c.font = `32px ${FONT}`; c.fillStyle = T.main; c.fillText(KIND[card.kind] || '붙이는 카드', 574, 76); }
  else {
  c.textAlign = 'right'; c.fillStyle = T.main; c.font = `48px ${FONT}`; c.fillText(card.hp, 576, 76);
  const hw = c.measureText(String(card.hp)).width; c.fillStyle = INK; c.font = `24px ${FONT}`; c.fillText('체력', 568 - hw, 80);
  }
  // 기술
  c.fillStyle = '#f1e7d6'; c.fill(box(40, 560, 560, card.skill ? 66 : 230, 18));
  if (card.skill) skillStrip(c, card.skill, T); else if (card.effect) { // 효과 글을 낱말 단위로 줄바꿈
    c.textAlign = 'center'; c.fillStyle = INK; const range = RANGE[card.effect]; c.font = `${range ? 30 : 40}px ${FONT}`; const rows = ['']; for (const w of card.effect.split(' ')) { const t = rows.at(-1) ? rows.at(-1) + ' ' + w : w; if (c.measureText(t).width > 490) rows.push(w); else rows[rows.length - 1] = t; }
    if (range) { rows.forEach((t, i) => c.fillText(t, 320, 614 + (i - (rows.length - 1) / 2) * 34)); rangeMap(c, range); }
    else rows.forEach((t, i) => c.fillText(t, 320, 677 + (i - (rows.length - 1) / 2) * 54));
  } else {
  const alone = card.moves.length < 2; card.moves.forEach((m, i) => {
    const y = alone ? 675 : 618 + i * 114; if (m.trait) { badge(c, m, 60, y); c.textAlign = 'left'; c.fillStyle = INK; told(c, m, 188, y, 396, alone ? 46 : 40, alone ? 27 : 24); return; }
    for (let n = 0; n < m.cost; n++) { c.fillStyle = T.main; c.fill(ell(76 + n * 38, y, 16)); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(ell(71 + n * 38, y - 5, 5)); }
    c.textAlign = 'left'; c.fillStyle = INK; const x = m.cost > 3 ? 220 : 196, both = m.effect && m.risk, max = (m.dmg > 99 ? 470 : 496) - x; titled(c, m.name, x, both ? y - 27 : m.effect || m.risk ? y - 11 : y + 3, (m.dmg > 99 ? 474 : 490) - x, both ? 36 : 40); c.font = `23px ${FONT}`; c.globalAlpha = .82; c.fillText(m.effect, x, both ? y + 5 : y + 26, max); c.globalAlpha = 1; if (m.risk) { c.fillStyle = '#a83a26'; c.fillText('대가: ' + m.risk, x, both ? y + 33 : y + 26, max); } // 대가는 붉은 글씨
    c.textAlign = 'right'; c.font = `54px ${FONT}`; c.fillStyle = T.deep; c.fillText(m.dmg, 574, y + 3);
  });
  if (!alone) { c.strokeStyle = T.main; c.globalAlpha = .4; c.lineWidth = 3; c.beginPath(); c.moveTo(62, 675); c.lineTo(578, 675); c.stroke(); c.globalAlpha = 1; }
  }
  c.save(); if (card.skill) c.translate(0, -170); // 기술 도구는 설명이 기술보다 위에 온다
  c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `25px ${FONT}`; const end = 584 - Math.max(48, card.rare * 28), room = end - 58 - aimTag(c, card, end, 831); // 설명, 공격 범위, 별 순서로 놓는다. 설명이 길면 두 줄로 나눈다
  if (!card.reach) c.fillText(card.line, 46, 828, 516 - card.rare * 28); else if (c.measureText(card.line).width <= room * 1.08) c.fillText(card.line, 46, 828, room);
  else { c.font = `22px ${FONT}`; const w = card.line.split(' '), wide = n => Math.max(c.measureText(w.slice(0, n).join(' ')).width, c.measureText(w.slice(n).join(' ')).width), cut = w.map((_, n) => n).slice(1).sort((a, b) => wide(a) - wide(b))[0]; [w.slice(0, cut), w.slice(cut)].forEach((l, n) => c.fillText(l.join(' '), 46, 816 + n * 25, room)); }
  c.font = `25px ${FONT}`;
  c.textAlign = 'right'; c.fillText(String(card.no).padStart(3, '0'), 594, 842);
  for (let i = 0; i < card.rare; i++) { c.save(); c.translate(582 - i * 28, 811); c.scale(.85, .85); c.fillStyle = '#ffd76a'; c.strokeStyle = T.deep; c.lineWidth = 7; c.lineJoin = 'round'; const p = P('M0 -15 L4.5 -5 L15 -4 L7 3.5 L9.5 14 L0 8 L-9.5 14 L-7 3.5 L-15 -4 L-4.5 -5Z'); c.stroke(p); c.fill(p); c.restore(); } // 희귀도 별
  c.restore();
  // 버전과 겉모습 이름표
  if (!stageOf(card)) pills(c, card.version > 3 ? { ...card, version: 0 } : card);
  const done = coat(k, card.finish), rim = rimOf(card); return rim ? metalRim(done, rim, card.no) : done;
}
// 범위 도구: 맨 아래 '나'에서 본 6칸 가운데 어디가 바뀌는지. 흐린 윗줄은 앞이 비면 닿는 칸. 운제는 그 뒤의 벤치 줄도 그린다
function rangeMap(c, r) {
  const put = (x, y, w, h, v) => { c.fillStyle = ['rgba(44,28,22,.16)', '#ec6a4c', '#f3c64e', '#6f9a5a', '#b5a998', '#8fc3e8'][v]; c.fill(box(x - w / 2, y - h / 2, w, h, 9)); if (v) { c.strokeStyle = INK; c.lineWidth = 4; c.stroke(box(x - w / 2, y - h / 2, w, h, 9)); } if (v > 2) { c.fillStyle = v === 5 ? INK : '#fff'; c.font = `${v === 5 ? 22 : 36}px ${FONT}`; c.fillText(v === 3 ? '+' : v === 4 ? '×' : '나', x, y + 2); } };
  if (r.back) { for (let k = 0; k < 4; k++) put(230 + k * 60, 676, 48, 28, 3); for (let k = 0; k < 6; k++) put(256 + k % 3 * 64, k < 3 ? 708 : 738, 54, 24, 0); put(320, 768, 54, 24, 5); } else { r.cells.forEach((v, k) => { c.globalAlpha = v ? .45 : .7; put(236 + k * 84, 680, 72, 31, v); c.globalAlpha = 1; put(236 + k * 84, 718, 72, 33, v); }); put(320, 756, 72, 31, 5); }
}
// 기술 도구의 맨 아래 기술 칸. 인물 카드 밑에 겹쳐 놓으면 이 부분만 밖으로 보이므로 크게 적는다
function skillStrip(c, m, T) {
  const note = [m.effect, m.risk && '대가: ' + m.risk].filter(Boolean).join(' '); c.textAlign = 'center'; c.fillStyle = INK; c.font = `28px ${FONT}`; c.fillText(SKILL_GEAR, 320, 595, 520);
  c.fillStyle = '#fff6e0'; c.fill(box(34, 692, 572, 172, 18)); c.strokeStyle = '#d9942a'; c.lineWidth = 6; c.stroke(box(34, 692, 572, 172, 18));
  const y = note ? 748 : 780; for (let n = 0; n < m.cost; n++) { c.fillStyle = T.main; c.fill(ell(68 + n * 36, y, 16)); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(ell(63 + n * 36, y - 5, 5)); }
  const x = 60 + m.cost * 36; c.textAlign = 'right'; c.fillStyle = T.deep; c.font = `84px ${FONT}`; c.fillText(m.dmg, 588, y + 4); const w = c.measureText(String(m.dmg)).width; c.textAlign = 'left'; c.fillStyle = INK; c.font = `68px ${FONT}`; c.fillText(m.name, x, y + 4, 574 - w - x);
  if (note) { c.fillStyle = m.risk ? '#a83a26' : INK; c.textAlign = 'center'; c.font = `30px ${FONT}`; c.fillText(note, 320, 828, 540); }
}
export function drawBack() {
  const k = canvas(W, H), c = k.getContext('2d'); c.fillStyle = '#f1e7d6'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#6b6259'; c.fill(box(20, 20, W - 40, H - 40, 26)); c.save(); c.clip(box(20, 20, W - 40, H - 40, 26));
  c.strokeStyle = '#544c45'; c.lineWidth = 6; for (let y = 0; y < 20; y++) for (let x = 0; x < 12; x++) for (const r of [12, 24]) { c.beginPath(); c.arc(x * 60 + (y % 2) * 30, y * 50 + 26, r, Math.PI, 0); c.stroke(); }
  c.restore();
  c.save(); c.translate(320, 448);
  Object.values(TYPES).slice(0, 5).forEach((T, i) => { c.save(); c.rotate(i * 1.2566); c.fillStyle = '#f1e7d6'; c.fill(ell(0, -216, 58)); c.fillStyle = T.main; c.fill(ell(0, -216, 48)); c.translate(0, -216); c.rotate(-i * 1.2566); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `44px ${FONT}`; c.fillText(T.label, 0, 3, 74); c.restore(); });
  c.fillStyle = '#f1e7d6'; c.fill(ell(0, 0, 142)); samtaegeuk(c, 126); c.restore(); return k;
}
