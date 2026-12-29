// 갈래 진화: 한 기본 카드가 여러 1진화 카드 가운데 하나로 진화한다. 어느 길로 갈지는 대전 중에 손에 든 카드로 정한다.
// 한 줄: 이전 단계 이름|이름|속성과 희귀도|숨은 역할(roles.js)|설명|기술 1|기술 2|그림 말(art-cast.js). 새 줄은 맨 뒤에 붙인다. 가운데에 넣으면 카드 번호가 밀린다. 앞이 +0(우리나라)이나 +1(세계)이면 갈래를 위해 새로 만드는 기본 카드다.
// 갈래 카드는 이름이 따로 있는 1진화 카드이고, 위업으로는 진화하지 않는다.
export const SEED = '서당 학동|나무1|helper|커서 무엇이 될지 아무도 모르는 아이.|하늘 천 따 지|장래 희망 말하기|gP ~jjok kid sm <book:천자문'; // 갈래를 위해 새로 만든 기본 카드
export const BRANCHES = `서당 학동|장원 급제자|흙3|helper|과거에서 일등을 해 어사화를 꽂은 젊은이.|삼일 유가 행진|일필휘지 답안|rG =fl %1 sm <scroll:장원 >brush
서당 학동|무과 급제자|불3|dealer|활쏘기와 말타기로 무과에 붙은 젊은이.|말 위에서 활쏘기|단칼에 짚단 베기|aR =jl:R %1 fr <bow >sword
서당 학동|새내기 의관|나무2|healer|혜민서에서 첫 환자를 맞은 의관.|떨리는 첫 진맥|밤새 달인 탕약|rT =gt sm <medicine
서당 학동|떠돌이 시인|물2|foil|삿갓 하나 쓰고 팔도를 떠도는 시인.|밥 한 그릇에 시 한 수|양반 놀리는 시|rW =sg %2 sm <paper:시 >staff
서당 학동|발명 소년|쇠2|helper|뜯고 붙이고 돌려 보는 게 취미인 아이.|시계 뜯어보기|저절로 도는 물레방아|jB ~jjok kid sm gl <gear >hammer
서당 학동|만석꾼 거상|흙2|even|조선 팔도의 물건을 모두 꿰고 있는 상인.|매점매석|전 재산 풀어 구휼하기|rP =gt %3 sm <coin:만석 >scales
서당 학동|산골 도사|물3|foil|구름을 부르고 축지법을 쓴다는 도인.|축지법|구름 위로 숨기|rS =jg ~long:g %5 <lotus >staff
서당 학동|소년 의병|불2|dealer|책 대신 죽창을 든 어린 의병.|책 덮고 일어서기|새벽 기습|jW =bd:R kid fr <flag:R-의병 >spear
노비|면천된 양인|나무2|helper|노비 문서를 불태우고 제 이름을 얻은 사람.|노비 문서 태우기|내 이름으로 살기|jW =bd:B %1 sm <paper:양인
노비|봉기한 노비|불3|dealer|왕후장상의 씨가 따로 있느냐고 외친 사람.|왕후장상의 씨|개경 북산의 약속|jK =bd:R %3 fr <torch >axe
노비|외거 노비 부자|흙2|even|부지런히 땅을 일궈 주인보다 넉넉해진 노비.|새벽 별 보고 일하기|곡식 바치고 신분 사기|jY =sg %2 sm <coin >gift
노비|관노 기술자|쇠2|helper|손재주 하나로 궁궐까지 불려 간 노비.|고장 난 것 고치기|임금 앞의 솜씨|jG =bd:K %1 sm <gear >hammer
농부|동학 농민군|불3|dealer|사람이 곧 하늘이라 외치며 일어난 농민.|앉으면 죽산 서면 백산|황토현 전투|jW =bd:Y %3 fr <flag:Y-보국 >spear
농부|광작 부농|흙2|even|모내기로 일손을 줄여 넓은 땅을 일군 농민.|이모작 하기|곳간 가득 쌀가마|jB =sg %4 sm <coin >gift
농부|둔전병|쇠2|tank|싸움이 없을 때는 밭을 갈던 국경의 병사.|밭 갈다 창 들기|국경의 겨울나기|aN =jl:K %3 fr <shield >spear
농부|농사직설 노인|나무2|healer|오랜 경험을 나라의 농사책에 담아 준 노인.|비 냄새 맡기|아픈 땅 살리기|rN =sg ~:g %5 sm <book:농사 >cane
화랑|풍월주|흙3|even|수백 낭도를 거느린 화랑의 우두머리.|낭도 불러 모으기|풍월도의 맹세|aP =sl %1 sm <flag:P-화랑 >sword
화랑|선봉에 선 낭도|불2|dealer|물러서지 않겠다며 맨 앞으로 달려 나간 낭도.|임전무퇴|홀로 적진 돌파|aR =kr:R fr >spear
화랑|향가 짓는 낭도|물2|foil|달을 보며 노래를 지어 부른 낭도.|달빛 아래 향가|혜성을 쫓는 노래|rI =kr:B sm <note >fan
화랑|산천을 도는 낭도|나무2|healer|이름난 산과 강을 돌며 몸을 닦은 낭도.|맑은 샘물 마시기|바위에 새긴 이름|rG =kr:G sm <stone:화랑 >staff
성균관 유생|판서 대감|쇠3|helper|여섯 관청 가운데 하나를 맡은 높은 관리.|결재 도장 찍기|인사 발령|rR =sa:K ~:g %4 <paper:결재 >brush
성균관 유생|사림의 스승|나무2|healer|벼슬을 마다하고 서원에서 제자를 기른 선비.|제자의 글 고치기|서원에 부는 바람|rW =jg ~:g %5 sm <book:성리
성균관 유생|실학에 눈뜬 선비|흙2|even|책 속의 말보다 백성의 밥을 먼저 생각한 선비.|수레와 벽돌 살피기|쓸모 있는 학문|rB =gt %1 gl <gear >book:실학
성균관 유생|술꾼이 된 한량|물1|foil|시험에 떨어지고 주막을 떠돈 선비.|외상 술값|취해서 쓴 명문장|rO =gt %2 sm <jar >fan
개화기 여학생|병원의 첫 여의사|나무3|healer|남의 나라 말로 의학을 배워 돌아온 의사.|나귀 타고 왕진|밤낮없는 수술|gW ~bob fe sm gl <medicine
개화기 여학생|신여성 화가|불2|foil|캔버스 앞에 선 새 시대의 여성.|자화상 그리기|세계 일주 스케치|gR =bl:K ~bob fe sm <palette >brush
개화기 여학생|비밀 연락원|물2|foil|쪽지 하나에 목숨을 걸고 국경을 넘은 사람.|치마 속 쪽지|기차에서 따돌리기|gK =kf:N fe fr <paper:극비
개화기 여학생|하늘을 난 여성|쇠3|dealer|복엽기를 몰고 하늘을 난 비행사.|구름 뚫고 오르기|공중 급강하|jN =hood:N ~bob fe sm <plane
견습 기사|왕실 근위 기사|쇠3|tank|왕의 침실 문 앞을 지키는 기사.|한 발도 비키지 않기|왕의 방패|aB =kn:B fr <shield >spear
견습 기사|흑기사|불3|dealer|문장을 가리고 나타나는 수수께끼의 기사.|투구 속의 눈빛|이름 없는 일격|aK =kn:K fr >sword
견습 기사|떠돌이 기사|흙1|even|섬길 주군을 찾아 길을 떠난 기사.|주막에서 다툼 말리기|풍차에 덤비기|aN ~:n %2 sm <horse >spear
견습 기사|구호 기사|나무2|healer|다친 순례자를 돌보던 기사 수도회의 기사.|붕대 감아 주기|순례길 지키기|aW =hood:W %1 sm <cross >medicine
항해사|함대 제독|쇠3|tank|수십 척의 배를 깃발 하나로 움직이는 장군.|깃발 신호|전열 갖춰 포격|mB =bc:K ~:g fr <flag:B-제독 >scope
항해사|신대륙 무역 선장|물2|helper|바다 건너 물건을 가득 싣고 돌아온 선장.|향신료 싣기|황금보다 비싼 후추|kG =tr:G %2 sm <ship >coin
항해사|사략선 선장|불2|dealer|왕의 허가장을 들고 적의 배만 노린 선장.|왕의 허가장|옆구리에 포 쏘기|kR =tr:R %3 fr <cannon >sword
항해사|항로를 연 개척자|흙3|foil|아무도 가지 않은 바닷길을 처음 지나간 사람.|별자리로 길 찾기|폭풍의 곶 넘기|kY =bl:K %4 <map >compass
연금술사|근대 화학자|쇠3|helper|저울로 재고 이름 붙여 화학을 연 과학자.|정확히 무게 재기|새 원소 발견|kW =wg gl <flask >scales
연금술사|황금에 미친 연금술사|불2|dealer|탑에 틀어박혀 금만 만들려 한 사람.|펄펄 끓는 가마|거의 다 됐는데 폭발|rK =sp:P ~long:g %5 fr <flask >torch
연금술사|마을 약제사|나무2|healer|물약 만드는 솜씨를 아픈 이에게 쓴 사람.|쓴 약 달게 만들기|해독제 조제|rG =hood:G %1 sm <jar >medicine
연금술사|수은을 마신 도인|물1|foil|늙지 않는 약이라 믿고 수은을 마신 사람.|수상한 은빛 물|몽롱한 연기 피우기|rP ~long:g %5 calm <flask >bowl
로마 군단병|백인대장|쇠3|tank|포도나무 지팡이로 백 명을 이끈 지휘관.|줄 맞춰 전진|거북 등 방패 진|aR =gh:R fr <shield >staff
로마 군단병|독수리 기수|불2|even|군단의 황금 독수리를 목숨처럼 지킨 기수.|독수리 깃발 들기|깃발을 향해 뛰어들기|aY =jr fr <bird >flag:R-SPQR
로마 군단병|개선장군|흙3|dealer|네 마리 말이 끄는 전차로 로마에 돌아온 장군.|개선 행진|왔노라 보았노라|tP =lw fr <horse >sword
로마 군단병|농장주가 된 노병|나무1|healer|스물다섯 해를 싸우고 땅을 받은 군인.|포도밭 가꾸기|옛 전우에게 빵 나누기|tG =lw ~:g %3 sm <bread >jar
병사(칼)|검객|불2|dealer|이름을 숨기고 세상을 떠도는 칼잡이.|눈 감고 베기|꽃잎 가르기|rK =gt fr calm >sword
병사(칼)|내금위장|쇠3|tank|임금 곁을 지키는 무사들의 우두머리.|임금 앞을 막아서기|한밤의 궁궐 순찰|aB =jl:B %3 fr <lantern >sword
병사(칼)|상처투성이 노장|흙2|even|수십 번의 싸움에서 살아 돌아온 장수.|흉터의 기억|마지막 돌격 명령|aN =hm:N ~:g %4 fr <flag:R-진격 >sword
병사(칼)|칼춤 추는 무희|물2|foil|두 자루 칼로 검무를 추는 춤꾼.|눈길 빼앗는 검무|칼끝에 핀 꽃|gR =jd fe sm <sword >sword
음유 시인|궁정 음악가|흙2|helper|왕의 만찬에서 새 곡을 올린 음악가.|왕에게 바친 소나타|밤새 고친 악보|kP =wg sm <note >quill
음유 시인|오페라의 주인공|불3|foil|높은 음 하나로 극장을 울린 가수.|천장을 뚫는 고음|앙코르 다섯 번|kR =bw sm <star >flower
음유 시인|거리의 악사|나무1|healer|장터 모퉁이에서 지친 이를 달래는 연주자.|모자 속 동전 한 닢|눈물 닦아 주는 노래|jN =rh:N ~:n sm <harp
음유 시인|전설을 쓴 시인|물2|even|떠도는 이야기를 모아 긴 시로 남긴 사람.|옛 영웅 이야기|천 줄의 서사시|rB =lw ~:g %4 <open:서사 >quill
+1|길드 견습공|흙1|helper|스승의 작업장에서 일을 배우는 아이.|빗자루질부터 하기|어깨너머로 배우기|jN =mf:N ~:n kid sm <gear >hammer
길드 견습공|갑옷 명장|쇠3|tank|왕의 몸에 꼭 맞는 갑옷을 짓는 장인.|망치로 판금 펴기|화살도 튕기는 갑옷|aS =mf:K ~:n %3 <shield >hammer
길드 견습공|열쇠 장인|쇠2|foil|열지 못할 자물쇠가 없는 장인.|딸깍 자물쇠 열기|비밀 금고 만들기|sN =be:K ~:n %1 gl <gear >magnifier
길드 견습공|대성당 석공장|흙3|even|백 년 걸릴 성당의 첫 돌을 놓은 장인.|주춧돌 놓기|하늘로 솟는 첨탑|jB =bl:N %4 <castle >hammer
길드 견습공|색유리 화가|물2|healer|빛으로 그림을 그리는 유리 장인.|납 틀에 색유리 끼우기|창으로 드는 무지개|jP =nh:R ~:r sm <sun >brush
길드 견습공|과자 장인|나무2|healer|설탕으로 성까지 만드는 제과 장인.|갓 구운 과자 나누기|설탕으로 지은 성|jW =ch ~:y sm <bread >gift
길드 견습공|길드 우두머리|흙3|helper|장인들의 값과 규칙을 정하는 어른.|회비 걷기|도시와 담판 짓기|eR =nh:K ~:g %4 <coin >scepter
길드 견습공|떠돌이 수선공|나무1|helper|냄비든 구두든 뚝딱 고치며 다니는 사람.|구멍 난 냄비 때우기|헌것을 새것처럼|jG =fd:N ~:r %2 sm <pot >hammer
길드 견습공|자동 인형 제작자|불3|foil|태엽으로 움직이는 인형을 만든 장인.|태엽 감기|인형들의 행진|fK =tp:K ~:g gl <gear >star
+0|신참 훈련병|불1|even|군화 끈도 아직 서툰 새내기 병사.|좌향좌 우향우|첫 야간 보초|mG =bk:N kid sm <lunch >gun
신참 훈련병|백전노장 상사|쇠3|tank|어떤 싸움에서도 부대원을 살려 온 상사.|엎드려!|마지막까지 남기|mG =st:G %3 fr <medal >gun
신참 훈련병|돌격대 분대장|불3|dealer|맨 앞에서 뛰는 분대장.|나를 따르라|고지 점령|mN =st:G ~:k fr <flag:R-돌격 >gun
신참 훈련병|취사반장|나무2|healer|삼백 명의 밥을 한 솥에 짓는 병사.|뜨끈한 국 한 그릇|잔칫날 특식|jW =ch %1 sm <pot >bowl
신참 훈련병|암호 해독병|물3|helper|적의 암호를 풀어내는 병사.|신호 엿듣기|밤새 암호 풀기|mB =hood:G gl <telegraph >quill
신참 훈련병|공병대 다리장이|흙2|even|강물 위에 하룻밤 새 다리를 놓는 병사.|통나무 나르기|하룻밤에 놓은 다리|jG =ml:Y %2 <bridge >hammer
신참 훈련병|군견 훈련사|나무2|foil|냄새로 적을 찾는 개와 함께 뛰는 병사.|기다려!|냄새로 뒤쫓기|mN =mc:N sm <bread >lasso
신참 훈련병|군악대 지휘자|물2|healer|행진곡으로 지친 발을 움직이게 한다.|힘찬 나팔 소리|마지막 행진곡|mR =mc:R %1 sm <drum >baton
신참 훈련병|잠수함 함장|쇠3|dealer|깊은 바닷속에서 숨죽여 기다리는 함장.|잠망경 올려|소리 없는 어뢰|mK =mc:W %4 fr <ship >scope
산적|녹림의 두령|불3|dealer|산을 통째로 차지한 산적 우두머리.|통행세 내놔|산채 총공격|aK =bd:R %5 fr <axe >sword
산적|의로운 도적|나무3|helper|탐관오리의 곳간만 터는 도적.|곳간 문 부수기|빼앗은 쌀 돌려주기|jB =bd:K ~:k <gift >sword
산적|마음 고쳐먹은 농부|흙2|healer|산을 내려와 밭을 일구는 옛 산적.|칼 녹여 호미로|첫 가을걷이|jY =sg %3 sm <cabbage >axe
산적|산길 안내인|물1|foil|모르는 샛길이 없는 옛 산적.|샛길로 새기|안개 속 따돌리기|jN =mg:N %2 <lantern >staff
대장장이|명검 장인|쇠3|dealer|백 번 접어 두드린 칼을 만드는 장인.|쇠 백 번 접기|머리카락도 베는 날|jK =bd:R %3 fr <torch >sword
대장장이|종 만드는 장인|물2|healer|십 리 밖까지 울리는 종을 부어 만든다.|쇳물 붓기|은은한 종소리|jB =bd:K %4 calm <bell >hammer
대장장이|농기구 장인|나무2|helper|온 마을 호미와 낫을 도맡은 장인.|무뎌진 낫 갈기|호미 백 자루|jG =bd:N %1 sm <iron >axe
대장장이|총통 장인|불3|even|쇠를 부어 화포를 만드는 장인.|화약 재기|천둥 같은 첫 발|jR =bd:K %3 fr <cannon >torch
어부|고래와 맞선 어부|물3|dealer|작은 배로 큰 고래를 쫓은 어부.|작살 겨누기|사흘 밤낮 줄다리기|jB =bd:W %3 fr <ship >trident
어부|만선의 선주|흙2|helper|배 열 척을 거느린 부자 어부.|그물 가득 끌어올리기|만선 깃발 올리기|rB =gt %2 sm <coin >flag:R
어부|등대를 켜는 노인|나무2|healer|바다에서 돌아올 배를 위해 불을 켠다.|기름 붓고 불 켜기|길 잃은 배 부르기|jW =bd:N ~:g %4 calm <lighthouse >lantern
어부|용왕을 만난 어부|물2|foil|바닷속 궁궐에 다녀왔다고 우기는 어부.|거짓말 같은 이야기|용궁에서 받은 상자|jP =sg sm <gift >oar
나무꾼|선녀를 만난 나무꾼|물2|foil|날개옷을 숨긴 이야기 속 나무꾼.|날개옷 숨기기|하늘 두레박 타기|jW =bd:B sm <silk >axe
나무꾼|금도끼 주인|흙3|helper|정직해서 도끼 세 자루를 받은 나무꾼.|제 것은 쇠도끼예요|금도끼 은도끼|jY =bd:Y sm <gift >axe
나무꾼|숯가마 주인|불2|even|참나무로 단단한 숯을 굽는 사람.|가마에 불 지피기|사흘 구운 참숯|jK =bd:K %2 <chimney >torch
나무꾼|나무 심는 사람|나무2|healer|벤 만큼 다시 심는 나무꾼.|어린나무 심기|숲이 된 민둥산|jG =sg %4 sm <lotus >stone
의원|침술의 달인|쇠3|healer|바늘 하나로 앉은뱅이를 일으킨 의원.|손목 맥 짚기|아홉 가지 침|rW =jg %4 calm <medicine >quill
의원|약초밭 의원|나무2|helper|약값 대신 약초 심을 땅을 받은 의원.|약초 캐기|가난한 이의 약방|rG =sg %2 sm <ginseng >bowl
의원|독을 다루는 의원|물3|foil|독도 알맞게 쓰면 약이 된다고 믿는다.|독버섯 달이기|독으로 독 다스리기|rP =hood:K %1 <flask >medicine
의원|종두 의원|불2|even|천연두를 막으려 마을을 돈 의원.|팔 걷어 보세요|마을 전체 접종|sW =bl:K %1 gl <gift >flask
포졸|포도대장|쇠3|tank|도성의 도둑을 모두 떨게 한 대장.|도성 문 닫아걸기|물샐틈없는 그물|mB =jl:K %3 fr <flag:B-포도 >sword
포졸|명탐정 포졸|물2|foil|발자국 하나로 범인을 맞히는 포졸.|발자국 재 보기|범인은 이 안에 있소|jB =jl:K gl <magnifier >lantern
포졸|순라군|나무2|even|밤새 북촌 골목을 도는 포졸.|딱딱이 치기|통금 어긴 자 잡기|jK =jl:N %1 <lantern >spear
포졸|육모 방망이 고수|불2|dealer|방망이 하나로 열을 상대하는 포졸.|방망이 빙빙 돌리기|정강이 후려치기|jR =jl:R fr <chain >baton
보부상|보부상 접장|흙3|helper|팔도 보부상을 이끄는 우두머리.|사발통문 돌리기|팔도 장돌림 모으기|rN =sg %3 <paper:통문 >staff
보부상|비단길 상인|물2|even|나귀 끌고 사막까지 건너간 장사꾼.|비단 펼쳐 보이기|사막 건너 흥정|rY =tb:R %1 sm <camel >silk
보부상|구두쇠 갑부|쇠2|tank|천장에 매단 굴비만 쳐다보며 밥을 먹는다.|굴비 한 번 보기|절대 안 쓰는 쌈짓돈|rK =gt %4 fr <coin:짠 >lantern
보부상|소식 전하는 장수|나무1|foil|물건보다 소문을 더 많이 파는 장수.|옆 마을 소문 풀기|귀 솔깃한 소식|jB =sg sm <paper:소문 >drum
양반|몰락한 양반|나무1|foil|족보만 남아 짚신을 삼는 양반.|에헴 기침하기|물 마시고 이 쑤시기|rW =jg %4 <shoe >cane
양반|개화한 양반|물3|helper|상투를 자르고 바다를 건너간 양반.|상투 자르기|유학길에 오르기|sK =tp:K %1 gl <globe >cane
양반|사랑방 주인|흙2|healer|지나는 나그네를 모두 재워 주는 양반.|밥상 하나 더 차리기|사랑방 이야기판|rB =jg %3 sm <bowl >fan
양반|붕당의 우두머리|불3|foil|상소 한 장으로 조정을 뒤집는 양반.|벌 떼 같은 상소|환국 일으키기|rR =sa %4 fr <scroll:상소 >fan
광대|남사당 꼭두쇠|불3|helper|유랑 놀이패를 이끄는 우두머리.|놀이판 벌이기|여섯 마당 한꺼번에|jR =bd:Y %2 sm <drum >flag:Y
광대|판소리 명창|물3|healer|폭포 앞에서 소리를 얻은 소리꾼.|폭포 앞 득음|눈물 쏙 빼는 대목|rI =gt %1 <drum >fan
광대|왕을 놀린 광대|나무2|foil|임금 앞에서 임금 흉내를 낸 광대.|임금님 흉내|웃기지 못하면 큰일|dR =ik %2 sm <crown >fan
광대|접시돌리기 명인|흙1|even|막대 끝에서 접시 열 개를 돌린다.|접시 하나 더|아슬아슬 열 개째|jY =bd:B sm <bowl >staff
선비|청렴한 정승|나무3|healer|비 새는 집에 산 정승.|우산 받치고 앉기|녹봉 나누어 주기|rW =sa %4 sm <paper:청렴 >brush
선비|북벌론자|불3|dealer|붓을 놓고 칼을 간 선비.|와신상담|북쪽으로 진군하라|aB =jg %3 fr <map >sword
선비|책만 보는 바보|물2|helper|추운 방에서 책으로 바람을 막은 선비.|햇살 따라 책 읽기|책 이만 권째|rB =yg:K gl calm <tome >book:또책
선비|풍류 선비|흙2|foil|달과 술과 거문고를 벗 삼은 선비.|달 보고 한잔|거문고로 답하기|rP =gt %2 sm <zither >fan
암행어사|마패 든 어사|쇠3|dealer|마패를 번쩍 들고 관아로 들이닥친다.|마패 번쩍|문서 창고 봉하기|rB =gt %2 fr up <coin:마패 >scroll:봉서
암행어사|거지꼴 어사|나무2|foil|누더기를 걸치고 고을을 엿보는 어사.|찬밥 얻어먹기|잔칫상 뒤엎기|jN =sg %5 <skull >cane
암행어사|억울함 푸는 어사|물2|healer|옥에 갇힌 사람부터 만나는 어사.|옥문 열어 주기|눈물의 재심|rG =gt %1 sm <chain >scroll:무죄
암행어사|역졸 거느린 어사|불2|tank|산 너머에 역졸 백 명을 숨겨 둔 어사.|부채로 신호하기|육모 방망이 물결|rK =gt %3 fr <horse >fan
궁녀|제조상궁|쇠3|helper|궁녀 수백 명을 이끄는 가장 높은 상궁.|대전 살림 살피기|서릿발 같은 꾸중|rG ~up fe <chain >scroll:명부
궁녀|수라간 큰손|나무2|healer|임금의 열두 첩 밥상을 책임진다.|기미 상궁의 한 입|대왕의 생신 잔치|rI ~jjok fe sm <pot >bowl
궁녀|임금의 후궁|불3|foil|눈짓 하나로 궁궐 바람을 바꾼다.|고운 눈웃음|임금께 귓속말하기|rR ~up fe sm <flower >fan
궁녀|수놓는 침방 나인|물1|even|바늘 끝으로 학을 날게 하는 궁녀.|한 땀 한 땀|살아 있는 학 무늬|rB ~jjok fe <silk >scissors
의녀|어의가 된 의녀|나무3|healer|여인의 몸으로 임금을 진료한 의원.|비단 너머 맥 짚기|임금을 살린 한 첩|gP ~jjok fe <medicine >scroll:어명
의녀|거문고 타는 의녀|불2|foil|침통과 거문고를 함께 든 의녀.|잔치 자리 진맥|거문고로 재우기|gR ~up fe sm <zither >medicine
의녀|마을 산파|물2|helper|온 동네 아이를 받아 낸 할머니.|뜨거운 물 가져와요|응애 하는 첫 울음|gW ~jjok:g fe sm <bowl >lantern
의녀|죄인 잡는 의녀|쇠2|dealer|양반집 안방까지 뒤지던 의녀.|안방 수색하기|숨긴 비단 찾아내기|gB ~jjok fe fr <silk >lantern
화원|어진 화사|흙3|helper|임금의 얼굴을 그린 으뜸 화가.|터럭 하나까지 닮게|임금 앞의 붓끝|rR =sa %3 <scroll:어진 >brush
화원|풍속 화가|나무2|healer|씨름판과 서당을 그린 화가.|장터 풍경 담기|웃음 나는 그림 한 폭|jB =gt %2 sm <paper:씨름 >brush
화원|떠돌이 민화꾼|물1|even|까치와 호랑이를 그려 파는 화가.|까치 호랑이|복 들어오는 그림|jN =sg %1 sm <bird >brush
화원|고집불통 화가|불3|dealer|눈밭에 맨발로 서서 붓을 휘두른 화가.|손가락으로 그리기|붓을 꺾어 버리다|jK =fd:K ~long %5 fr <jar >brush
조총병|명사수 포수장|쇠3|dealer|백 보 밖 엽전도 맞히는 사수.|숨 멈추고 겨누기|백 보 밖 엽전 맞히기|jB =jl:K %2 fr <star >gun
조총병|삼단 사격 교관|불2|even|세 줄로 쉬지 않고 쏘게 가르친다.|첫째 줄 발사|둘째 줄 셋째 줄|aR =jl:R %3 fr <flag:R-발사 >gun
조총병|화약 장인|흙2|helper|흙에서 염초를 구워 내는 기술자.|마루 밑 흙 긁기|염초 굽기|jY =bd:K %1 <bomb >pot
조총병|멀리 떠난 원정병|물3|tank|강을 넘어 낯선 적과 싸운 총병.|강 건너 북쪽으로|강가의 일제 사격|aB =mg:N %2 fr <map >gun
의병|의병장|불3|helper|글 읽다가 격문을 쓰고 일어선 선비.|격문 띄우기|모두 일어나시오|rB =gt %3 fr <scroll:격문 >sword
의병|번개 의병장|쇠3|dealer|강가에 숨었다가 번개처럼 치고 빠진다.|강가에 숨기|번개처럼 치고 빠지기|aR =hm %2 fr <horse >sword
의병|돌 나르는 아낙|흙2|tank|치마폭에 돌을 담아 성벽으로 나른다.|치마폭에 돌 담기|성벽 위 돌벼락|gW ~jjok fe fr <stone >stone
의병|밥 짓는 의병|나무1|healer|연기를 숨기며 주먹밥을 짓는 의병.|주먹밥 뭉치기|몰래 피운 아궁이|jN =kf:W fe sm <ricecake >pot
파발꾼|기발꾼|불2|dealer|말을 갈아타며 하루 삼백 리를 달린다.|역마 갈아타기|하루 삼백 리|jR =jl:R fr <horse >flag:R
파발꾼|비밀 문서 전령|물3|foil|머리카락 속에 편지를 숨긴 전령.|상투 속 쪽지|가짜 편지 흘리기|jK =bd:K %1 <paper:비밀 >lantern
파발꾼|축지법 도인|나무3|foil|천 리를 하룻밤에 걷는다는 사람.|땅 접어 걷기|천 리를 한 걸음에|rW =sg ~:g %4 calm <moon >staff
파발꾼|우체사 집배원|흙1|helper|말 대신 두 발로 편지를 돌리는 사람.|편지 왔습니다|비 오는 날에도 배달|mK =mc:R %1 sm <paper:편지 >bus
포수|호랑이 사냥꾼|불3|dealer|호랑이를 코앞에서 기다린 포수.|호랑이 발자국 재기|열 걸음 앞 한 발|jN =mg:N %3 fr <lantern >gun
포수|덫 놓는 사냥꾼|흙2|foil|숲길 곳곳에 올가미를 놓는 사냥꾼.|올가미 숨기기|함정으로 몰기|jG =mg:K %1 <chain >lasso
포수|산을 지키는 포수|나무2|tank|새끼 밴 짐승은 쏘지 않는 포수.|산신께 절하기|숲의 문지기|jW =mg:N ~:g %4 <sun >gun
포수|명포수의 딸|쇠2|dealer|아버지의 총을 물려받은 사냥꾼.|눈밭에 엎드리기|바람 읽고 당기기|jR =mg:N ~jjok fe fr <hawk >gun
도공|청자 장인|물3|healer|비 갠 하늘빛을 그릇에 담은 장인.|학 무늬 새겨 넣기|비 갠 하늘빛|jT =bd:B %3 calm <vase >brush
도공|달항아리 장인|흙3|tank|두 그릇을 맞붙여 둥근 달을 만든다.|두 쪽 맞붙이기|둥근 달항아리|jW =bd:W ~:g %4 <moon >vase
도공|완벽주의 도공|불2|dealer|마음에 안 들면 모두 깨 버리는 도공.|이것도 아니야!|가마째 부수기|jR =bd:R %3 fr <vase >hammer
도공|바다 건너간 도공|나무2|helper|낯선 땅에서도 가마를 연 도공.|낯선 흙 빚어 보기|고향 그리는 찻사발|jK =bd:N %1 <ship >tea
도둑|괴도|물3|foil|훔치기 전에 편지를 보내는 도둑.|예고장 보내기|달빛 속으로 사라지기|sK =tp:K ~:n sm <paper:예고 >cane
도둑|도굴꾼|흙2|helper|옛 무덤에서 보물을 캐내는 도둑.|삽으로 파기|저주받은 황금|jN =fd:N %2 <lamp >axe
도둑|손 씻은 도둑|나무2|healer|훔친 것을 밤마다 돌려놓는 옛 도둑.|몰래 되돌려 놓기|이제는 야경꾼|jB =bd:W sm <gift >lantern
도둑|담 넘기 명수|쇠2|dealer|기왓장 소리도 내지 않는 도둑.|기와 위 살금살금|눈 깜짝할 새 싹쓸이|jK =nj fr <gift >scissors
수도사|필사 수도사|물2|helper|평생 책 한 권을 베껴 쓴 수도사.|금물로 첫 글자 쓰기|평생 베낀 책 한 권|rN ~bald:n gl calm <tome >quill
수도사|치즈 만드는 수도사|나무1|healer|수도원 지하에서 치즈를 익힌다.|치즈 뒤집기|지하실의 비법|rW ~bald:y %1 sm <bread >jar
수도사|성전 기사단원|쇠3|tank|기도와 칼을 함께 익힌 수도사.|순례자 호위하기|흰 망토의 돌격|aS =kn fr <shield >sword
수도사|종교 재판관|불3|foil|말 한마디로 사람을 떨게 한 재판관.|수상한 책 압수|대답을 들어 봅시다|kR =hood:K %1 fr <book:금서 >torch
사무라이|검의 달인|불3|dealer|나무칼 하나로 예순 번을 이긴 검객.|두 칼 뽑기|노로 만든 목검|rK ~samurai %3 fr <oar >sword
사무라이|성주|쇠3|tank|천수각에서 영지를 내려다보는 영주.|성문 닫기|천수각의 북소리|aB =jh %2 fr <castle >fan
사무라이|다도 스승|나무2|healer|칼을 내려놓고 차를 끓이는 사람.|찻잔 돌려 쥐기|꽃 한 송이 꽂기|rG ~samurai:g %4 calm <tea >flower
사무라이|칼 찬 관리|흙2|helper|평화로운 때라 장부만 보는 무사.|장부 적기|칼집에 쌓인 먼지|rB ~samurai gl <book:장부 >brush
닌자|그림자 두목|물3|foil|아무도 얼굴을 본 적 없는 두목.|연기 속에 숨기|그림자 묶기|aK =nj fr <moon >shuriken
닌자|여닌자|불3|dealer|부채 속에 칼날을 숨긴 닌자.|부채 속 칼날|꽃잎 뒤의 표창|rP =nj fe fr <fan >shuriken
닌자|약장수 닌자|나무2|helper|약 상자를 메고 정보를 모은다.|수면 약 섞기|장터에서 엿듣기|jG =sg sm <medicine >paper:지도
닌자|불꽃 닌자|흙2|even|화약을 다루는 데 으뜸인 닌자.|연막 터뜨리기|밤하늘 불꽃놀이|jR =nj fr <bomb >torch
해적|보물 사냥꾼|흙3|helper|지도 한 장 들고 섬을 뒤지는 해적.|엑스 표시 찾기|모래 속 보물 상자|jB =tr:K ~:n %2 sm <map >coin
해적|유령선 선원|물3|foil|안개 속을 떠도는 배의 선원.|안개 뿜기|한밤의 뱃노래|jS =bd:K ~:g %5 calm <ship >lantern
해적|갑판장|쇠2|tank|돛과 밧줄과 군기를 맡은 해적.|갑판 닦아!|돛대에 매달리기|jN =bd:R ~bald %3 fr <chain >hammer
해적|두 자루 총잡이|불3|dealer|양손에 권총을 든 해적.|양손에 권총|갑판 위 난투|kR =bd:R ~long:r fe fr <gun >gun
바이킹|피오르의 족장|쇠3|tank|긴 배 스무 척을 거느린 족장.|뿔잔 높이 들기|방패 벽 세우기|aB =vk ~:r %5 fr <shield >axe
바이킹|광전사|불3|dealer|곰 가죽을 쓰고 미친 듯 싸우는 전사.|방패 물어뜯기|곰처럼 날뛰기|aN =mg:N ~:y %5 fr <axe >axe
바이킹|신대륙 첫 발자국|물2|even|콜럼버스보다 먼저 바다를 건넜다.|북극성 따라가기|포도의 땅 발견|jB =vk ~:y %5 sm <ship >compass
바이킹|룬 새기는 노인|나무2|healer|돌에 옛 글자와 노래를 새긴다.|돌에 룬 새기기|신들의 노래|rS =hood:B ~:g %5 calm <stone >hammer
궁수|신궁|쇠3|dealer|날아가는 기러기 눈을 맞힌다는 궁수.|버들잎 맞히기|화살 위에 화살|aB =hm %2 fr <arrow >bow
궁수|말 탄 궁수|불2|dealer|달리는 말에서 뒤로 돌아 쏜다.|고삐 놓고 달리기|뒤돌아 쏘기|jR =kr:R fr <horse >bow
궁수|활터 스승|나무2|healer|숨 고르는 법부터 가르치는 노인.|숨 고르기|마음으로 쏘기|rW =gt ~:g %4 calm <bow >fan
궁수|봉화대 궁수|흙1|helper|높은 산에서 불화살로 소식을 알린다.|불화살 쏘아 올리기|산에서 산으로|jN =jl:K %1 <torch >bow
승병|승병장|쇠3|helper|산속 절에서 승병을 불러 모은 장수.|나라 위해 일어서라|칠백 승병의 돌격|cR ~none %4 fr <flag:Y-승병 >staff
승병|무쇠 목탁 스님|흙2|tank|커다란 무쇠 목탁을 휘두르는 스님.|무쇠 울리기|무쇠 목탁 휘두르기|cY ~none fr <bell >hammer
승병|성 쌓는 스님|나무2|even|돌을 날라 산성을 쌓은 스님.|돌 지고 오르기|산성 마무리하기|cG =sg sm <wall >stone
승병|상처 돌보는 스님|물2|healer|싸움이 끝난 들판을 도는 스님.|상처 싸매기|적군도 돌보기|cB ~none calm <medicine >lotus
사관|목숨 건 사관|불3|foil|적지 말라는 말까지 적은 사관.|낱낱이 적기|적지 말라 하셨다|rR =sa fr <book:사초 >brush
사관|실록 지킴이|흙3|tank|실록을 지고 깊은 산으로 피한 사람.|책 궤짝 짊어지기|산속 서고 지키기|jN =sg %2 fr <book:실록 >lantern
사관|야사 모으는 이|물2|helper|정사에 없는 이야기만 모으는 사람.|뒷이야기 적기|아무도 몰랐던 진실|rP =gt gl sm <open:야사 >brush
사관|역사를 고친 관리|쇠2|foil|힘 있는 사람 뜻대로 글을 고친 관리.|한 줄 지우기|없던 일로 만들기|rK =sa %3 <scissors >scroll:수정
심마니|산삼 캔 심마니|나무3|healer|백 년 묵은 산삼을 만난 심마니.|심봤다!|백 년 묵은 뿌리|jG =kf:W %3 sm up <ginseng >axe
심마니|산신령을 본 심마니|물2|foil|꿈에 흰 수염 노인을 만난 심마니.|꿈풀이 하기|안개 속의 노인|jW =bd:W %2 calm <bird >staff
심마니|버섯 박사|흙1|even|먹을 버섯과 독버섯을 척척 가린다.|버섯 냄새 맡기|이건 먹으면 큰일|jN =sg gl <cotton >pot
심마니|약초 시장 큰손|쇠2|helper|심마니들의 약초를 모두 사들인다.|무게 달아 보기|약령시 열기|rN =gt %2 sm <scales >ginseng
이야기꾼|전기수|물3|healer|가장 궁금한 데서 이야기를 멈춘다.|여기서 멈추기|엽전 던져야 다음 편|rB =gt %1 sm <open:소설 >fan
이야기꾼|무서운 이야기꾼|불2|foil|듣고 나면 뒷간에 못 가게 만든다.|촛불 끄기|네 뒤에 누가 있다|jK =gt %3 fr <skull >lantern
이야기꾼|소설가|나무2|helper|들은 이야기를 책으로 묶은 사람.|첫 문장 고치기|밤새워 쓴 결말|rG =jg gl <book:소설 >brush
이야기꾼|그림책 할머니|흙1|healer|그림을 넘기며 이야기를 들려준다.|그림 한 장 넘기기|모두 함께 웃기|jY ~jjok:g fe sm <paper:그림 >bird
검투사|자유를 얻은 검투사|나무3|tank|나무 검을 받고 자유인이 된 검투사.|나무 검 받기|이제는 관중석에서|tG =lw %2 sm <chain >sword
검투사|그물 검투사|물2|foil|그물과 삼지창으로 싸우는 검투사.|그물로 옭아매기|삼지창 찌르기|tB ~curly fr <lasso >trident
검투사|콜로세움의 챔피언|불3|dealer|서른 번을 싸워 서른 번 이긴 검투사.|관중 함성 끌어내기|서른 번째 승리|aR =gh fr <shield >sword
검투사|맹수 조련사|흙2|even|사자와 눈싸움을 하는 검투사.|눈싸움하기|사자 우리 열기|tY ~short:n %3 fr <torch >lasso
스파르타 전사|협곡의 삼백 전사|불3|tank|좁은 길에서 물러서지 않은 전사.|좁은 길 막기|와서 가져가라|aR =gh %3 fr <shield >spear
스파르타 전사|팔랑크스 지휘관|쇠3|helper|방패를 겹쳐 벽을 만드는 지휘관.|방패 겹치기|한 몸처럼 전진|aB =gh %4 <flag:R >spear
스파르타 전사|소년단 교관|흙2|even|맨발로 겨울을 나게 하는 교관.|맨발로 달리기|찬물 목욕|tR ~short %3 fr <baton >shield
스파르타 전사|스파르타의 여인|나무2|healer|방패를 들고 돌아오라던 어머니.|방패 건네주기|들고 오든 실려 오든|gR ~up fe fr <shield >bread
이집트 서기관|파라오의 재상|흙3|helper|나일강의 곡식을 모두 헤아린 재상.|곡식 창고 재기|피라미드 설계도|tW =pn s2 <scales >paper
이집트 서기관|상형 문자 조각가|물2|even|신전 벽에 글자를 새기는 사람.|새 모양 글자 새기기|천 년 가는 기록|tB ~bob s2 <stone >hammer
이집트 서기관|별 보는 신관|쇠2|foil|별을 보고 강이 넘칠 날을 맞힌다.|별 뜨는 날 세기|강물이 넘치리라|tP ~none s2 calm <star >staff
이집트 서기관|파피루스 의사|나무2|healer|꿀과 약초로 상처를 고친 의사.|꿀 발라 주기|두루마리 처방|tG ~bob s2 sm <jar >scroll
카우보이|황야의 총잡이|불3|dealer|해 질 녘 결투에 나선 총잡이.|해 질 녘 마주 서기|먼저 뽑는 쪽|kN =fd:K ~:n %3 fr <gun >gun
카우보이|로데오 챔피언|흙2|even|날뛰는 소 위에서 버티는 카우보이.|한 손으로 버티기|팔 초의 승부|jR =fd:W ~:y sm <star >lasso
카우보이|역마차 강도|쇠2|foil|달리는 마차를 세우는 무법자.|손 들어!|금고 싣고 달아나기|kK =fd:K ~:n %1 fr <gift >gun
카우보이|목장 주인|나무2|tank|소 천 마리를 거느린 목장 주인.|울타리 치기|소 떼 몰고 천 리|jG =fd:N ~:g %2 sm <horse >lasso
탐정|안락의자 명탐정|물3|helper|의자에 앉아서도 범인을 맞힌다.|차 마시며 듣기|앉아서 푼 사건|sP =bl:K %1 calm <tea >cane
탐정|변장의 명수|나무2|foil|수염 하나로 딴사람이 되는 탐정.|가짜 수염 붙이기|사실은 나였다|sG =mf:N %7 sm <paper:신분증 >magnifier
탐정|과학 수사관|쇠2|even|지문과 가루로 범인을 잡는 탐정.|지문 뜨기|머리카락 한 올|sB ~part gl <flask >magnifier
탐정|뒷골목 형사|불2|dealer|중절모를 눌러쓴 거친 형사.|골목 끝까지 쫓기|수갑 채우기|sN =fd:K %1 fr <chain >lantern
비행사|하늘의 에이스|불3|dealer|구름 속에서 적기를 떨어뜨린 조종사.|구름 속에 숨기|꼬리 물고 늘어지기|jR =hood:N fr <plane >medal
비행사|대서양 횡단 비행사|물3|tank|서른 시간 넘게 혼자 난 조종사.|기름 가득 싣기|서른 시간의 비행|jB =hood:N ~:y sm <plane >map
비행사|우편 비행사|나무2|helper|폭풍 속에도 편지를 나른 조종사.|편지 자루 싣기|별 보며 야간 비행|kN =hood:N gl <paper:편지 >plane
비행사|곡예비행사|흙2|foil|날개 위에 서서 손을 흔드는 조종사.|날개 위에 서기|연기로 글씨 쓰기|jY =hood:R fe sm <flag:Y >plane
기사|용을 무찌른 기사|불3|dealer|용의 비늘 틈을 찌른 전설의 기사.|비늘 틈 노리기|용의 심장 찌르기|aR =kn fr <shield >spear
기사|원탁의 기사|물3|helper|둥근 탁자에 자리를 얻은 기사.|둥근 탁자에 앉기|성배를 찾아서|aB =cw:R %2 <crown >sword
기사|창 시합 우승자|흙2|even|손수건 하나 걸고 달리는 기사.|손수건 받기|정면충돌|aY =kn sm <horse >spear
기사|검은 숲의 은둔자|나무2|healer|갑옷을 벗고 숲으로 들어간 기사.|갑옷 내려놓기|숲속 오두막|rG =hood:G %4 calm <lantern >staff
몽골 전사|천호장|쇠3|tank|기병 천 명을 이끄는 대장.|천 명 줄 세우기|초원 뒤덮는 말발굽|aK =mg:N %5 fr <horse >sword
몽골 전사|매 부리는 전사|나무2|foil|매를 날려 적을 먼저 찾는 전사.|매 날리기|하늘에서 내려다보기|jB =mg:N ~queue %1 <hawk >bow
몽골 전사|역참 전령|물2|dealer|말을 갈아타며 대륙을 가로지른다.|방울 울리며 달리기|대륙 가로지르기|jR =mg:R fr <horse >scroll
몽골 전사|초원의 목자|흙1|healer|전쟁터에서 돌아와 양을 치는 사람.|마유주 나누기|게르 앞 모닥불|rN =mg:N %4 sm <sheep >bowl
낙타 상인|사막의 부호|흙3|helper|금을 뿌려 금값을 떨어뜨린 부자.|금가루 뿌리기|오아시스 통째로 사기|rY =tb:W s3 %3 <coin >scepter
낙타 상인|신드바드 뱃사람|물3|dealer|일곱 번 떠나 일곱 번 돌아온 상인.|거대한 새에 매달리기|일곱 번째 항해|jR =tb:R s2 %2 sm <ship >sword
낙타 상인|오아시스 지기|나무2|healer|목마른 나그네에게 물을 내주는 이.|시원한 물 한 그릇|대추야자 그늘|rG =tb:G s2 %4 sm <bowl >jar
낙타 상인|신기루 길잡이|불2|foil|신기루와 진짜 길을 가려내는 사람.|모래 냄새 맡기|신기루로 이끌기|rO =tb:K s2 %1 <camel >lantern
궁정 요리사|연회의 총주방장|불3|helper|왕의 잔치 백 가지 요리를 지휘한다.|불 더 올려!|백 가지 요리|jW =ch %7 fr <pot >bell
궁정 요리사|독 감별사|물2|foil|왕보다 먼저 맛보는 요리사.|먼저 한 입|독이 든 수프|jG =ch gl <bowl >flask
궁정 요리사|골목 식당 주인|나무2|healer|궁궐을 나와 작은 식당을 연 요리사.|따끈한 수프 한 그릇|외상은 내일까지|jR =ch %1 sm <bread >pot
궁정 요리사|빵의 명인|흙2|even|새벽마다 온 거리를 깨우는 빵 굽는 이.|밤새 반죽하기|돌덩이 같은 빵|jN =ch ~:y sm <bread >oar
조각가|대리석의 거장|쇠3|tank|돌 속에 갇힌 사람을 꺼낸다는 조각가.|돌 속 모습 보기|삼 년 깎은 거인상|jW ~curly:n %5 fr <stone >hammer
조각가|움직이는 조각가|물2|foil|바람에 흔들리는 조각을 만든다.|철사 구부리기|바람 타는 조각|jB =be:K %1 sm <orbit >scissors
조각가|기념비 조각가|흙2|helper|광장마다 동상을 세우는 조각가.|청동 녹이기|광장의 제막식|sN =be:N %2 <horse >hammer
조각가|나무 인형 할아버지|나무2|healer|깎은 인형에게 말을 거는 할아버지.|인형 눈 그려 넣기|살아난 나무 인형|jG =mf:B ~:g %4 gl sm <heart >saw
마술사|탈출 마술사|쇠3|tank|쇠사슬에 묶여 물속에서 빠져나온다.|쇠사슬 묶기|물탱크 대탈출|sB ~part up <chain >star
마술사|비둘기 마술사|나무2|healer|모자에서 비둘기를 꺼내는 마술사.|소매에서 비둘기|손수건 끝없이 뽑기|sK =tp:K %1 sm <dove >scepter
마술사|최면술사|물3|foil|시계를 흔들어 잠들게 하는 마술사.|시계 흔들기|당신은 졸립니다|sP =tp:P %3 fr <moon >compass
마술사|불 뿜는 마술사|불2|dealer|입에서 불기둥을 뿜는 마술사.|기름 머금기|불기둥 뿜기|jR =tb:R %1 fr <flask >torch
신문 기자|특종 기자|불3|dealer|누구보다 먼저 현장에 뛰어드는 기자.|수첩 들고 뛰기|내일 아침 일면|sN =fd:N sm <paper:특종 >quill
신문 기자|종군 기자|쇠2|tank|총알 사이에서 사진을 찍는 기자.|참호 속 셔터|전쟁을 멈춘 사진|jG =st:G %1 <camera >mic
신문 기자|신문사 편집장|흙2|helper|빨간 펜으로 기사를 자르는 편집장.|빨간 줄 긋기|마감 오 분 전|sK ~bald %2 gl fr <press >quill
신문 기자|네 컷 만평가|물2|foil|그림 한 칸으로 권력자를 놀린다.|코 크게 그리기|웃음 속의 가시|sG =be:K gl sm <paper:만평 >brush
우주 비행사|달에 선 우주인|쇠3|even|고요한 바다에 발자국을 남긴 우주인.|고요의 바다 착륙|달에 꽂은 깃발|jW =sh <moon >flag:B
우주 비행사|우주 정거장 대장|물3|helper|지구를 하루 열여섯 번 도는 대장.|창밖 지구 보기|열여섯 번의 해돋이|jB ~short sm <globe >telegraph
우주 비행사|우주 정비사|흙2|healer|우주선 밖에서 나사를 조이는 사람.|나사 하나 조이기|우주에서 고친 엔진|jY =sh <gear >hammer
우주 비행사|별로 떠난 탐사대원|나무2|foil|돌아오는 길이 없는 탐사에 나선 이.|신호 보내기|끝없는 어둠 속으로|jK =sh calm <rocket >star
고고학자|황금 가면 발굴자|흙3|helper|모래 속에서 계단 하나를 찾아냈다.|열여섯 계단 내려가기|놀라운 것들이 보입니다|jN =fd:N %2 <lamp >brush
고고학자|채찍 든 모험가|불3|dealer|무덤의 함정을 뛰어넘는 고고학자.|굴러오는 바위 피하기|채찍으로 건너기|kN =fd:N %1 sm <crown >lasso
고고학자|공룡 화석 연구가|나무2|tank|커다란 뼈를 하나씩 맞추는 사람.|뼛조각 맞추기|거대한 이빨|jG =fd:W gl <stone >hammer
고고학자|고대 문자 해독가|물2|foil|세 가지 글자가 적힌 돌을 푼 사람.|세 글자 견주기|이천 년 만의 첫 문장|sB ~part:n gl <stone:A >magnifier
훈장|호랑이 훈장|불2|dealer|기침 소리에도 아이들이 얼어붙는다.|어디까지 외웠느냐|종아리 걷어라|rK =jg %3 fr <book:천자문 >cane
훈장|서원의 원장|흙3|helper|팔도에서 제자가 모이는 서원 원장.|새벽 강의|제자 삼백 명|rW =jg ~:g %4 calm <tome >brush
훈장|한글 가르치는 훈장|나무2|healer|아낙과 아이에게 우리글을 가르친다.|가갸거겨|하룻밤에 깨치는 글|rG =gt sm <paper:가나다 >brush
훈장|졸고 있는 훈장|물1|foil|책을 펴면 제일 먼저 조는 훈장.|꾸벅꾸벅|꿈속에서 하는 수업|rB =jg %2 calm <book:논어 >fan`;
