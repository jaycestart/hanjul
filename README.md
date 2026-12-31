# 둘이 한 줄
https://jaycestart.github.io/hanjul/

줄로 묶인 두 사람이 서로 다른 기기에서 만나(또는 컴퓨터 친구와 혼자서), 떠 있는 장애물을 밟고 땅에서 달까지(화면 숫자는 높이×10, 구역 5개, 깃발 19개) 오르는 2인 협동 게임.

- 시점은 네온 닌자처럼 등 뒤에서 앞을 보는 3인칭. 길은 앞(+z)으로 이어지며 올라간다(길이 336). WASD/화살표 걷기, Space 점프·줄 오르기(버티기 단추는 2026-12-29 없앰: 가만히 서 있으면 저절로 버티고 매달린 친구를 끌어올림, 고리는 뛰면 저절로 잡음), 혼자 하기에서는 E 기다려/따라와, Q·Tab 자리 바꾸기
- `src/level.js` 장애물 배치(n(틈,높이,옆,폭,길이)) · `src/sim.js` 3D 물리(그림 없음, 같은 입력이면 같은 결과) · `src/roll.js` 되감기 온라인 · `src/link.js` 방 번호 연결 · `src/view.js`(시점·줄·장애물)·`world.js`(마을→도시→눈산→구름→우주 배경)·`mat.js`(사진 무늬 25겹을 고르는 재질)·`assets.js`(그림 불러오기)·`buddy.js`(혼자 하기의 컴퓨터 친구: 같은 물리로 몇 초 앞을 미리 해 보고 되는 방법만 쓴다)·`post.js`(번짐·햇살·색)·`props.js`(장애물 모형)·`chars.js` 그림 · `src/main.js` 메뉴와 조작
- `node build.mjs` → `play.html` 한 파일
- 물리나 배치를 바꾸면 `link.js` 의 VER 를 올린다(두 기기의 버전이 다르면 어긋난다)

## 시험
- `node tools/climb.mjs` 깃발마다 다음 깃발까지 오를 수 있는지(약 20초). `SOLO=1` 이면 혼자 하기
- 줄 없이 혼자(`s.one`): 둘째 사람을 첫째와 겹쳐 두고 줄을 끈다. 이단 점프(dj), 단추는 4초(HOLD), 승강기는 탄 쪽이 올라감. 저장은 `sv.one` 에 따로, 랭킹 점수는 안 보냄
- `node tools/one.mjs` 줄 없이 혼자: 발판마다 성공 비율과 땅에서 달까지 한 번에(→ route-one.json) · `shot.mjs tools/onekeys.mjs` 진짜 화면으로
- `node tools/pair.mjs [깃발]` 사람처럼 차례대로 오르며 컴퓨터 친구와 함께 오르는지 · `follow.mjs` 모든 발판에서 친구가 따라오는 시간 · `alone.mjs` 무작위로 찾기
- `node tools/lag.mjs` 지연을 흉내 내 두 기기가 같은지
- `SET=0|1|2|3 node tools/net.mjs tools/net2.mjs <폴더>` 진짜 연결로 두 화면(넷을 동시에 돌리면 약 1분). climb 를 먼저 돌려 route.json 을 새로 만들 것
- `node tools/shot.mjs tools/keys.mjs|touch.mjs|look.mjs <폴더>` 키보드·터치·구역 사진
- `Q='?net=relay&lose=.05' node tools/net.mjs tools/relay.mjs <폴더>` 중계 쪽지를 일부러 잃어버려도 이어지는지
- `node tools/shot.mjs tools/perf.mjs <폴더>` 그래픽카드 시간(혼자 돌릴 것, `OFF=구역` 이면 요소별 비중) · `tools/hitch.mjs` 구역이 바뀔 때 멈칫하는지
- 터치 시험은 `TOUCH=1` 을 붙인다
- `src/account.js` RIFTARC 계정에 기록 저장. 구역을 지날 때와 달에 도착할 때 `PV.play` 로 등반 점수를 알린다. `node tools/shot.mjs tools/portal.mjs <폴더> hanjul/index.html` 로 시험
- three.js(MIT)와 PeerJS(MIT)를 `vendor/` 에 넣어 쓴다. 사람은 Microsoft Rocketbox(MIT, `licenses/`), 재질·하늘·나무는 Poly Haven(CC0). 만드는 방법은 `art/`, 원본은 `downloads/`(저장소에는 안 올림)
