// 카드 종류와 세부 규칙 책. 튜토리얼 끝과 '대전 규칙' 단추에서 본다(사용자 요청 12-31 "세부 규칙도 전부 알려주게")
// 규칙(battle-rules.js)을 바꾸면 이 글도 함께 고칠 것
import { CARDS } from './cards.js';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const card = (name, version = 0) => CARDS.findIndex(c => c.name === name && c.version === version);
export const PAGES = [
  { name: '이기는 법', cards: [], text: ['상대 카드를 쓰러뜨리면 1점, 위업 카드면 2점, 합심 카드면 3점이에요.', '60장 대전은 7점, 30장 빠른 대전은 4점을 먼저 얻으면 이겨요.', '상대의 전투판과 벤치에 카드가 한 장도 없으면 바로 이겨요.', '내 차례가 시작될 때 덱에 뽑을 카드가 없으면 져요.'] },
  { name: '차례', cards: [], text: ['내 차례가 되면 덱에서 카드 1장을 저절로 뽑아요.', '한 차례에 한 번만: 기력 붙이기, 지원 카드, 장소 카드, 옆 칸으로 이동, 벤치와 자리 바꾸기.', '한 차례에 몇 번이든: 인물 놓기, 아이템 쓰기, 도구 붙이기, 서로 다른 카드 진화시키기.', '공격하면 차례가 바로 끝나요. 다른 일을 다 한 다음 마지막에 공격하세요.', '맨 처음 차례에는 공격할 수 없고, 두 사람 모두 자기 첫 차례에는 진화할 수 없어요.'] },
  { name: '인물', cards: [card('단군왕검'), card('이순신')], tag: '기본 카드', text: ['기본 카드는 빈칸에 바로 놓을 수 있어요. 전투판 6칸과 벤치 4칸이 있어요.', '전투판에 있는 카드만 공격해요. 벤치는 기다리는 자리예요.', '카드 위 오른쪽 숫자가 체력이에요. 받은 피해가 체력만큼 쌓이면 쓰러져요.', '쓰러진 카드와 거기에 붙은 카드는 모두 트래시로 가요.'] },
  { name: '진화', cards: [card('단군왕검'), card('단군왕검', 1), card('단군왕검', 3)], arrow: true, text: ['진화 카드는 빈칸에 못 놓아요. 왼쪽 위 작은 그림에 적힌 이전 단계 카드 위에만 놓아요.', '순서는 기본, 활약, 위업이에요. 악인은 활약과 위업을 악행과 악명이라고 불러요.', '카드 한 장은 한 차례에 한 번만 진화해요. 활약이 된 카드는 다음 내 차례에 위업이 될 수 있어요.', '이번 차례에 놓은 카드도 진화할 수 없어요. 다음 내 차례까지 기다려야 해요. 이순신처럼 놓은 차례에 바로 진화하는 인물도 있어요.', '다른 카드라면 같은 차례에 여러 장을 진화시켜도 돼요.', '진화해도 받은 피해, 붙인 기력, 도구는 그대로 남아요. 잠든 카드는 깨어나요.', '진화하면 공격 범위가 바뀌는 인물도 있어요. 갈래 카드는 여러 모습 가운데 하나로 진화해요.'] },
  { name: '위업과 합심', cards: [card('단군왕검', 3), card('이순신 & 권율')], text: ['위업 카드는 체력이 많고 위업 기술이 하나 더 있어요. 위업 기술은 카드 한 장이 한 번만 쓸 수 있어요.', '위업은 바로 내는 것, 기본에서 진화하는 것, 활약에서 진화하는 것이 있어요. 빨리 낼수록 조금 약해요.', '합심은 두 위인이 함께 나오는 카드예요. 진화 없이 바로 놓아요.', '대신 쓰러지면 위업은 2점, 합심은 3점을 상대에게 줘요.'] },
  { name: '기력', cards: [card('기력')], text: ['기술을 쓰려면 기력이 필요해요. 기술 앞의 동그라미 수만큼 붙어 있어야 해요.', '기력 카드는 한 차례에 한 장만 붙여요. 아이템이나 특성으로 더 붙일 수도 있어요.', '공격해도 기력은 없어지지 않아요. 기력을 잃는 기술은 카드에 적혀 있어요.', '카드 뒤에 겹쳐진 기력 카드를 세면 몇 개인지 알 수 있어요.'] },
  { name: '공격', cards: [], text: ['카드마다 때릴 수 있는 칸이 달라요. 카드 맨 아래의 작은 그림이 공격 범위예요. 빨간 칸은 때리는 칸, 노란 칸은 골라 때리는 칸이에요.', '닿는 칸에 상대가 없으면 공격할 수 없어요. 옆 칸이나 앞뒤 칸으로 옮겨 보세요.', '뒷열 카드는 앞에 카드가 있으면 바로 앞줄 공격을 받지 않아요. 1칸을 건너뛰는 공격과 여러 카드에 닿는 효과는 조심하세요.', '위업 기술과 합심 기술은 앞줄 어디든 골라 써요.', '피해가 100 이상인 기술에는 대가가 있어요. 나도 다치거나, 카드를 버리거나, 한 차례 쉬어야 해요.', '기술에 스스로 쓰러진다고 적혀 있으면, 그렇게 쓰러져도 상대가 점수를 얻어요.'] },
  { name: '이동', cards: [], text: ['전투판 카드 한 장을 앞, 뒤, 왼쪽, 오른쪽 한 칸으로 옮길 수 있어요. 한 차례에 한 번이고 기력은 안 들어요.', '옮길 칸에 내 카드가 있으면 서로 자리를 바꿔요.', '전투판 카드와 벤치 카드를 바꾸는 것도 한 차례에 한 번이에요. 이때는 전투판 카드의 기력 1개를 써요.', '전투판에 빈칸이 있으면 벤치 카드는 그냥 나올 수 있어요.', '잠든 카드는 옮기거나 바꿀 수 없어요.'] },
  { name: '잠듦', cards: [], text: ['잠든 카드는 공격과 이동을 할 수 없어요.', '내 차례가 시작될 때 동전을 던져 앞면이면 깨어나요.', '진화하거나 벤치로 들어가면 바로 깨어나요.'] },
  { name: '특성', cards: [card('장영실'), card('세종대왕')], text: ['첫째 기술 대신 특성이 있는 인물이 있어요.', '패시브는 판에 있으면 저절로 돼요.', '액티브는 내 차례에 눌러서 써요. 벤치에서도 쓸 수 있고, 써도 차례가 끝나지 않아요.', '효과가 같은 액티브는 한 차례에 한 번만 돼요.', '특성만 있고 기술이 없는 인물은 공격할 수 없어요.'] },
  { name: '아이템', cards: [card('주먹밥'), card('날탄')], text: ['아이템은 한 차례에 몇 장이든 써요. 쓰면 트래시로 가요.', '진화 아이템을 쓰면 단계를 건너뛰거나 덱에서 바로 진화할 수 있어요. 그래도 놓은 차례와 첫 차례에는 안 돼요.', '어떤 아이템은 같은 차례에 함께 쓰면 특수 조합이 돼요. 간장게장과 귤을 함께 써 보세요.', '날탄은 상대 칸 하나를 노리는 아주 드문 아이템이에요. 다음 내 차례가 시작될 때 그 칸에 피해 310을 줘요.'] },
  { name: '지원', cards: [card('신문고')], text: ['지원은 카드를 뽑거나 손과 덱을 바꾸는 카드예요.', '한 차례에 한 장만 쓸 수 있으니 가장 필요한 것을 고르세요.'] },
  { name: '장소', cards: [card('경복궁')], text: ['장소는 아이템처럼 쓰고 트래시로 가요.', '한 차례에 한 장만 쓸 수 있어요.'] },
  { name: '도구', cards: [card('언월도'), card('등자')], text: ['도구는 인물에 붙이는 장비예요. 한 사람에 하나만 붙여요.', '여러 인물에게는 한 차례에 몇 장이든 붙일 수 있어요.', '그 인물이 쓰러질 때까지 남아요.', '기술 도구는 기술을 하나 늘려 주고, 범위 도구는 때리는 칸을 바꿔요. 때리는 칸이 늘면 피해가 줄고, 칸이 줄면 피해가 늘어요.'] },
  { name: '덱 만들기', cards: [], text: ['60장 덱: 같은 카드 4장, 위업 3장, 합심 2장까지 넣어요.', '30장 덱: 같은 카드 2장, 위업 2장, 합심 1장까지 넣어요.', '기력 카드는 마음껏 넣어요. 날탄은 1장만 넣을 수 있어요.', '진화 카드를 넣을 때는 이전 단계 카드도 꼭 함께 넣으세요.'] },
  { name: '조작', cards: [], text: ['카드는 끌어서 놓아요. 인물은 빈칸에, 기력과 도구와 진화 카드는 내 인물 위에, 아이템과 장소와 지원은 판 아무 데나 놓아요.', '내 인물을 상대 카드 위에 놓으면 공격해요. 올려놓고 있으면 입힐 피해가 빨간 숫자로 보여요.', '기술 단추를 상대 카드에 끌어다 놓으면 그 기술로 공격해요.', '카드를 누르면 크게 보여요. 휴대폰은 카드를 누르고, 컴퓨터는 마우스를 올리면 닿는 칸도 보여요.', '트래시를 누르면 쓴 카드를 볼 수 있어요.'] }
];
// d: 책이 들어갈 dialog. draw(i, canvas): 카드 i를 그린다
export function createBook(d, draw) {
  const tabs = d.querySelector('#rb-tabs'), pics = d.querySelector('#rb-cards'), h = d.querySelector('#rb-t'), l = d.querySelector('#rb-l'), n = d.querySelector('#rb-n'), prev = d.querySelector('#rb-prev'), next = d.querySelector('#rb-next'); let at = 0, done = null;
  tabs.append(...PAGES.map((p, k) => { const b = make('button', '', p.name); b.onclick = () => show(k); return b; }));
  function show(k) {
    at = Math.max(0, Math.min(PAGES.length - 1, k)); const p = PAGES[at], list = p.cards.filter(i => i >= 0); [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === at)); tabs.scrollTo?.({ left: tabs.children[at].offsetLeft - tabs.clientWidth / 2 + 50, behavior: 'smooth' });
    h.textContent = p.name; n.textContent = `${at + 1} / ${PAGES.length}`; l.replaceChildren(...p.text.map(t => make('li', '', t))); pics.hidden = !list.length; pics.classList.toggle('grow', !!p.arrow); pics.replaceChildren(...list.map(i => { const k = make('canvas'); k.width = 240; k.height = 336; k.setAttribute('role', 'img'); k.setAttribute('aria-label', CARDS[i].name); draw(i, k); return k; }));
    prev.disabled = !at; next.textContent = at < PAGES.length - 1 ? '다음' : '다 봤어요'; d.querySelector('#rb-body').scrollTop = 0;
  }
  prev.onclick = () => show(at - 1); next.onclick = () => at < PAGES.length - 1 ? show(at + 1) : d.close(); d.addEventListener('close', () => { const f = done; done = null; f?.(); });
  return { open(k = 0, then = null) { done = then; show(k); d.showModal(); }, get at() { return at; } };
}
