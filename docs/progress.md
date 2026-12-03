# GameFinder 진행 기록

> 다음 작업을 시작할 때 이 파일을 먼저 읽고, 작업이 끝나면 맨 아래 "작업 로그"에 추가한 뒤 "다음에 할 일"을 갱신합니다.
> 기준 문서: `plan.md` (기획서, 04장 = 디자인 개선 계획) / `gamefinder-project-plan.html` (기획서 HTML)
> 코드 위치: `gamefinder/` (정적 사이트, 빌드 없음 — `index.html`을 브라우저로 열면 동작)

## 현재 상태 (2026-11-19 기준)

> 최신(25차): **이미지 누락 수정(Steam 해시 주소) + 세부 분류(FPS·TPS·공포 등, SteamSpy 태그) — 배포됨(`12b8a66`, 2026-11-19).** 아래 25차 참고.
>
> 이전(24차): **AI 추천 `#/ai` 구현(자체 추천 알고리즘) — 이제 메뉴의 모든 페이지가 구현됨. 배포됨(`51aecbf`, 2026-11-19).** 아래 24차 참고.
>
> 이전: 19차 **할인 게임**, 20차 **신작 + 목록 페이지 공통화**, 21차 **인기 순위(Steam 인기 차트 기반)**, 22차 **검색**, 23차 **게임 찾기(미리 받은 카탈로그)** — **전부 배포됨(`a4c251e`, 2026-11-19)**. 아래 참고. **남은 '준비 중' 페이지는 AI 추천(`#/ai`) 하나.**

메인 화면(SCR-001)의 디자인 개선 1~5차는 **코드상 구현 완료**, 6차(전체 점검)는 **일부 완료**.

| 차수 | 내용 | 상태 | 관련 파일 |
|---|---|---|---|
| 1차 | Hero (3슬라이드, 오버레이, CTA, 자동재생·드래그·키보드) | 완료 | `js/components/hero.js`, `css/hero.css`, `data/hero-slides.js` |
| 2차 | 인기 TOP 5 (1위 강조 비대칭 그리드) | 완료 | `game-section.js`(layout:rank), `sections.css`, `game-card.css` |
| 3차 | AI 소개 섹션 (다크 + 블루·퍼플, 궤도 비주얼) | 완료 | `ai-intro.js`, `ai-intro.css` |
| 4차 | 게임 카드 공통화 (rank/latest/feature/row/default, 스켈레톤, 이미지 폴백) | 완료 | `game-card.js`, `game-card.css` |
| 5차 | 장르·플랫폼 탐색 (이미지 타일 + 칩) | 완료 | `explore.js`, `sections.css` |
| 7차 | **임팩트 모션 추가** (Hero 시차·커서 빛, 카드 틸트·빛 반사, 카드 순차 등장, 할인율 카운트업) | 완료 | `js/components/motion.js`, `css/motion.css` |
| 8차 | **AI 섹션 인터랙티브 데모** (취향 칩 클릭 → 예시 추천 3개 + 이유) | 완료 | `ai-intro.js`, `ai-intro.css` |
| 9차 | **전체 다크 톤 변경** (섹션 `#0a1222`↔`#0e1a35` 교차, 면 `#111f3f`) | 완료 | `css/base.css`(색 토큰), `sections.css`, `game-card.css` |
| 6차 | 전체 점검 (모바일 / 키보드 접근성 / 성능 / 오류 상태) | **일부 완료** | 아래 "6차 점검 결과" 참고 |

## 7차: 임팩트 모션 (포트폴리오용으로 단조로워 보여서 추가)

- **Hero**: 마우스 움직임에 배경 이미지·장식(궤도/SALE·TOP 글자)·텍스트가 서로 다른 속도로 움직이는 시차 + 커서를 따라다니는 은은한 빛
- **카드**: 인기/최신/대표할인 카드가 마우스 위치에 따라 기울어지고(최대 4~7도) 빛이 반사됨. 가로형 할인 카드는 제외
- **스크롤**: 섹션이 보이면 카드가 90ms 간격으로 순서대로 올라오며 등장
- **숫자**: 대표 할인 카드의 `-50%`가 0부터 올라감 (0.9초)
- 마우스 전용(`hover:hover` + `pointer:fine`)이고 `prefers-reduced-motion` 이면 모두 꺼짐 → 터치 기기·모션 줄이기에서는 기존 화면 그대로
- 검증: Chrome 원격제어로 실제 마우스 이동 → `--px`, 틸트 `--rx/--ry`, 카운트업(-33% → -50%) 값 확인, 1440px/390px 레이아웃 확인

## 9차: 전체 다크 톤

- `base.css` 색 토큰을 다크로 교체: `--bg #0a1222`, `--bg-alt #0e1a35`(교차 섹션), `--bg-soft #111f3f`(카드·타일·칩 면), `--text #e8edf7`, `--heading #f4f7fd`(새로 추가, 제목용), `--muted #9aa7c0`, `--line #26345a`, `color-scheme: dark`
- 주의: `--navy`는 이제 **배경용**(카드 media 배경, 알림, 할인 배지 등)으로만 쓰고, 제목 글자색은 `--heading`을 씀
- 개별 수정: 가로형 할인 카드(흰 → `--bg-soft`), 탐색 타일·장르 칩·호버(네이비 → 블루), 알림(`.gf-notice`), 할인 섹션 점 패턴(흰색 점), Epic Games 점 색, 섹션 라벨(`--blue` 3.96:1 → `--blue-soft` 9.5:1)
- 검증: 데스크톱 1440px 전체 / 모바일 390px 캡처 확인, 대비 계산(보조 글자 6.7:1 이상)
- 안 건드림: Hero, AI 섹션, 헤더, 푸터(원래 다크). 백업 `gamefinder-backup-2026-11-15/`는 **다크 톤 변경 직전**(모션·AI 데모 포함) 버전이라 되돌리고 싶으면 이걸로 복원
- 후속 확인 완료(2026-11-15): 오류(`?mock=error`)·빈(`?mock=empty`) 상태 화면, 실제 CheapShark 데이터 화면 모두 다크 톤에서 정상. 오류 화면 '다시 시도' 버튼 글자는 `--blue-soft`로, 일반 카드 호버 제목색도 `--blue-soft`로 수정. 포커스 링도 `--blue-soft`. (실제 키보드 이동은 아직 수동 확인 전)
- 성능(일부): `index.html`에 preconnect(jsdelivr·steam CDN·cheapshark) + 첫 Hero 이미지 preload 추가, `hero.js` 첫 슬라이드 이미지 `fetchpriority=high`(나머지 low)·`decoding=async`. **preload 주소(첫 슬라이드의 Steam hero 이미지)는 `data/hero-slides.js` 첫 슬라이드와 같아야 함** (바꾸면 같이 수정). Lighthouse 실측은 아직 안 함

## 8차: AI 섹션 인터랙티브 데모

- 취향 문구 3개(`스토리가 탄탄한 RPG` / `혼자 즐기는 힐링 게임` / `친구와 함께하는 협동 액션`)를 `<button aria-pressed>`로 변경. 누르면 0.65초 "취향을 분석하는 중…" 후 예시 추천 3개(커버·제목·추천 이유) 표시, 같은 칩을 다시 누르면 해제. 처음엔 첫 번째 칩이 선택된 상태
- **실제 AI 호출 아님**: 칩별 게임 3개와 이유는 `ai-intro.js`의 `DEMOS`에 하드코딩, 게임 정보는 `data/mock/games.js`에서 id로 조회. 화면에 "예시 미리보기" 배지 + 안내 문구 표시. 적합도 점수는 만들지 않음
- 선택 상태는 색뿐 아니라 ✓ 표시·굵기로도 구분, 결과 영역 `aria-live="polite"`, 모션 줄이기 시 분석 연출 생략
- 기획서 `plan.md` 04-3 AI 추천 소개 행의 "클릭 기능 추가하지 않음"을 위 내용으로 수정함
- 검증: Chrome 원격제어로 실제 클릭 → 선택/분석중/결과/해제 상태와 JS 오류 없음 확인, 1440px·390px 화면 확인
- 나중에 할 일: 실제 AI 추천 페이지(`#/ai`)를 만들면 이 데모의 문구·결과와 톤을 맞출 것. 추천 이유 문구는 직접 쓴 예시이니 필요하면 수정

## 25차: 이미지 누락 수정 + 세부 분류(FPS·TPS·공포 등) (2026-11-19, 배포됨 `12b8a66`)

### A. Steam 이미지 주소가 바뀐 문제 (사용자 지적: 게임 찾기에서 AION 2 이미지가 없음)
- **원인**: Steam 이 **최근 출시작부터 이미지 주소에 해시를 넣는 방식으로 변경**함. 예전 `…/apps/<번호>/header.jpg`·`library_600x900.jpg`·`library_hero.jpg`·`capsule_231x87.jpg` 는 AION 2(2026-10)에서 **전부 404**, 실제 주소는 `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/<번호>/<해시>/header.jpg?t=…`. 우리 사이트는 번호만으로 예전 주소를 만들어서 **카탈로그 583개 중 50개(약 9%)가 이미지가 하나도 없었음**(표지 404 71개, 가로 404 51개) — 게임 찾기만이 아니라 인기 순위·최신 게임 등 CheapShark 썸네일이 없는 곳 전부 해당
- **해결**: Steam **`IStoreBrowseService/GetItems`**(API 키 불필요, **100개씩** 조회, `include_assets`)가 정확한 파일 경로(해시 포함)를 줌. **`scripts/fetch-images.mjs`** 가 카탈로그·차트·국내 선정작·`data/steam` 게임(583개)을 조회해 **예전 주소가 실제로 404 인 게임만**(해시 주소를 쓰더라도 예전 주소가 아직 열리는 게임은 제외 — 263개 중 72개만) `data/catalog/images.js`(`GF.imageData`, **15KB**, `{ t, c(표지), h(가로), r(키아트), s(작은 캡슐) }` 경로만 저장)로 저장. `index.html` 이 이 파일을 `<script>` 로 먼저 불러오고, `game-service.js` 의 `steamCover`/`steamArt` 가 **있으면 그 주소를 쓰고 없으면 예전 규칙**, `steamThumb` 이 작은 캡슐을 마지막 대체 이미지(`thumbImage`)로 제공(카탈로그·차트·국내 선정작·CheapShark 항목). AI 추천 화면 이미지도 같은 주소 사용(표지 → 가로 → 작은 캡슐 순 대체)
- **검증 (Chrome, 583개 전부 실제 로드)**: 수정 전 방식 **이미지 없음 50개 → 수정 후 0개**, 50개 모두 해시 주소로 해결. AION 2 카드 표지 정상 표시. **한계**: 이 파일은 **스냅샷**이라 카탈로그·차트에 새 게임이 늘면 `node scripts/fetch-images.mjs` 를 다시 실행해야 함(자동 갱신 워크플로에 추가해 둠, 미커밋). 카탈로그 밖 게임(CheapShark 신작·할인 목록)은 CheapShark 가 주는 작은 캡슐(thumb)이 대체 — 세로 표지가 없으면 흐린 캡슐로 보임(BAIONLENJA 같은 경우, 기존 동작)

### B. 세부 분류 (사용자 질문: FPS·TPS 같은 건슈터를 왜 전부 '액션'으로 묶었나)
- **원인**: 카탈로그는 Steam 공식 **장르**(Action·Adventure·RPG·Strategy·Simulation·Sports·Racing·Indie·Casual·MMO 등 10여 개)를 씀 — FPS·공포·퍼즐·오픈 월드·소울라이크는 **장르가 아니라 사용자가 투표로 붙이는 "태그"**. (CS2=Action, PUBG=Action/Adventure/MMO, ELDEN RING=Action/RPG)
- **데이터**: **SteamSpy**(`steamspy.com/api.php?request=appdetails`, 키 불필요, 초당 1회, CORS 없음)가 태그와 득표 수를 줌 — **`scripts/fetch-tags.mjs`** 가 583개를 받아(약 12분, 이후엔 60일 지난/새 게임만) **`data/catalog/tags.js`**(사이트용: 게임 id → 세부 분류 id 목록, 12KB)와 **`tags-known.json`**(원본 득표 캐시 190KB — 있으면 기준값을 바꿔도 다시 안 받고 `node scripts/fetch-tags.mjs` 만 다시 돌려 tags.js 재생성)를 만듦. 출처: SteamSpy
- **17개 세부 분류**: FPS·3인칭 슈터(TPS)·슈터·배틀로얄·공포·퍼즐·플랫폼·격투·로그라이크·소울라이크·메트로배니아·오픈 월드·생존·샌드박스·턴제·도시 건설·스토리 중심(SteamSpy 태그 이름과의 대응표 `SUB`). **인정 기준: 그 게임의 최다 득표 태그의 40% 이상 득표 + 득표 순위 상위 10개 + 최소 50표**(`RATIO`/`TOP_N`/`MIN_VOTES`). 0.3/12·0.4/10·0.5/8·0.6/8 을 비교해 0.4/10 선택(DOOM 이 공포·Fallout 3 이 FPS 로 나오는 오분류가 줄고, Deep Rock Galactic 같은 경계 게임이 빠짐). 결과: 397개 게임에 분류가 붙음(FPS 57·슈터 58·TPS 19·소울라이크 14·공포 40·오픈 월드 56·배틀로얄 3 …), 186개는 해당 없음
- **게임 찾기**: 새 필터 그룹 **'세부 분류'**(17개 칩, 여러 개 선택 OR, 다른 그룹과 AND). 결과 카드 meta 에 장르 뒤로 세부 분류 최대 2개(예: "액션, FPS, 슈터 · 2012년 출시 · 리뷰 …"). 예: FPS 57개, TPS 19개, FPS+멀티플레이 37개, FPS+RPG 6개(Cyberpunk 2077·Borderlands 2·Deus Ex·BioShock·Supraland), 소울라이크 14개, 공포+협동 7개, FPS 또는 TPS 75개
- **메인 '장르·플랫폼 탐색' 타일**: Horror·FPS·Puzzle 타일이 그동안 '아직 제공하지 않아요'였는데 이제 `#/find?sub=horror|fps|puzzle` 로 **실제 동작**(`data/mock/games.js` GENRES 에 `find` 추가, `explore.js` 가 `g.find || {genre: g.id}` 사용). 콘솔 플랫폼 타일만 여전히 안내
- **검색·게임 찾기 키워드의 분류 단어**(`TAG_WORDS`에 17개 추가, 22차 방식): `fps`·`1인칭 슈터`·`tps`·`3인칭슈터`·`슈터`·`건슈터`·`총게임`·`배틀로얄`·`공포`·`호러`·`퍼즐`·`플랫포머`·`격투`·`로그라이크`·`소울라이크`·`메트로배니아`·`오픈월드`·`생존`·`서바이벌`·`샌드박스`·`턴제`·`도시건설`·`스토리 중심` 등
- **AI 추천 알고리즘 개선**(`recommend.js`): 세부 분류를 특징으로 추가 — 가중치 **장르 30% + 세부 분류 18% + 플레이 방식 12% + 근접도 22% + 평가 12% + 인기 6%**, 선택 게임에 세부 분류가 없으면 장르 점수로 대체, 이유 문장에 "FPS·슈터 분류도 선택하신 게임들과 같아요" 추가. **효과**: 협동 FPS 취향(Left 4 Dead 2·Helldivers 2·Deep Rock) 추천이 Quake·Marvel vs Capcom(엉뚱) → Quake·Half-Life·Rainbow Six·CoD·DOOM(전부 FPS)로, 소울라이크 취향 → DARK SOULS II·Phantom Blade Zero·Armored Core VI, 공포 → The Last of Us II·Half-Life: Alyx·Dead Space, 로그라이크 → Hades II·Nuclear Throne·Brotato
- **한계/주의**: 태그는 **사용자 투표라 정확한 분류가 아니라 "많은 사람이 그렇게 느낀다"**(예: Cyberpunk 2077 은 FPS 득표가 최다 태그의 68% 라 FPS 로 분류됨 — 1인칭 시점이라서). 하단 안내문에 명시. 득표가 적은 게임은 분류가 안 붙음. 다른 플랫폼(콘솔)은 여전히 없음. SteamSpy 는 비공식·무료 서비스라 사라지거나 정책이 바뀔 수 있음(그래도 받아 둔 파일은 계속 동작)

## 24차: AI 추천 페이지 `#/ai` (2026-11-19, 배포됨 `51aecbf`)

- **중요한 결정: "AI"는 외부 AI(LLM)가 아니라 자체 추천 알고리즘** — 이 사이트는 정적 사이트(GitHub Pages)라 **API 키를 숨길 서버가 없어서** 브라우저에서 LLM 을 부르면 키가 누구에게나 노출됨. 기획서는 'AI가 DB 후보 중 5개를 고르고 gameId·score·reason 만 반환'이라 했는데, **같은 원칙(후보는 실제 카탈로그 안에서만, 적합도는 실제 계산값, 게임명을 지어내지 않음)을 지키는 규칙 기반 계산**으로 대체함. 화면 하단 안내문에 "추천은 외부 AI 서비스가 아니라 GameFinder가 직접 계산합니다"를 명시. 메뉴·소개 섹션의 'AI 추천' 이름은 그대로. **실제 LLM 을 붙이려면 서버(또는 서버리스 함수)가 필요** — 나중에 `recommend.js` 결과를 후보로 넘기는 형태로 확장 가능
- **4단계 화면** (`js/components/ai-page.js`, `css/ai-page.css`): ① **플랫폼** — PC/PS5/Xbox/Switch 2 카드(선택: 파란 테두리+체크). **PC 만 선택 가능**, 콘솔은 '게임 데이터 준비 중'으로 비활성(데이터 없음). PC 기본 선택, 해제하면 '다음' 비활성 ② **좋아하는 게임 3~10개** — 게임명(영어) 검색 + '많이 하는 게임' 12개, 고른 게임 목록(삭제 ×), `n / 10` 카운터, 3개 미만이면 '추천 받기' 비활성, 10개면 나머지 추가 비활성. 모바일은 고른 게임이 위 ③ **분석** — 동그란 스피너 + 3단계 체크리스트(약 1.9초, **계산 자체는 즉시 끝나지만 어떤 기준으로 계산하는지 보여주려고 순서대로 표시**; 모션 줄이기면 바로 결과) ④ **추천 결과 5개** — 순위·표지·제목·장르·**추천 이유 3줄**·**적합도 % + 막대**·'상세보기'(카드 전체 클릭), 선택한 게임 표시, '다시 고르기'/'처음부터'
- **알고리즘** (`js/services/recommend.js`, 순수 함수 `GF.recommend(catalogItems, selectedIds, {count})`): 선택한 게임들의 **특징 빈도**(예: 3개 중 3개가 RPG → 1.0)와 후보의 장르·플레이 방식을 **코사인 유사도**로 비교. 점수 = 장르 유사도 42% + 플레이 방식 유사도 18% + 선택 게임과의 근접도(Jaccard 최대값) 22% + Metacritic 12% + 인기(리뷰 수 로그) 6%. 고른 게임·리뷰 없는 게임은 제외. **적합도 = 점수×100(1~99)**, 이유 문장은 계산에 쓴 근거(겹친 장르·방식·가장 비슷한 선택 게임·평가)로만 생성(한국어 조사 문제를 피하려고 조사가 필요 없는 문장 형태 — "‘ELDEN RING’ 게임과 …"). node 에서 실제 카탈로그로 검증: 소울라이크 취향(Elden Ring·Dark Souls III·Hades) → Borderlands 2·DARK SOULS II·Hades II·Nioh 2·Monster Hunter: World, 전략 취향 → Total War·Panzer Corps, RPG 취향(Elden·Baldur's·Cyberpunk) → Witcher 3·Disco Elysium·Persona 5·Fallout 3. 선택 0개/없는 id 도 오류 없음, 결과는 적합도 내림차순
- **주소·뒤로가기**: 1·2단계는 메모리, **결과는 주소에 저장** `#/ai?platform=pc&games=<id>,<id>,<id>` → 공유 가능. 브라우저 **뒤로가기 = '다시 고르기'(고른 게임 유지한 2단계)**, 앞으로가기 = 결과. 상세 갔다 오면 결과 복원, 다른 화면 갔다 와도 문서 제목 복원. 잘못된 주소(게임 3개 미만·없는 id·`<script>`)는 2단계로 보내고 "주소의 게임을 찾지 못했거나 3개보다 적어요" 안내(HTML 삽입 없음 확인)
- **구조 변경**: `main.js` 에 `GF.pageFactories[route]`(목록 형태가 아닌 맞춤 페이지를 만드는 함수) 지원 추가 — `addPage(route, create)` 로 목록 페이지와 같은 방식으로 `<main id="page-ai">` 등록(show/hide/destroy 인터페이스). `route-notice.js` 도 이를 구현된 경로로 취급 → **이제 메뉴의 모든 항목이 구현되어 '준비 중' 안내는 알 수 없는 주소에서만 뜸**. `game-service.js` 에 `getCatalog`·`catalogGame` 노출, `game-card.js` 에 `airec` 카드 추가
- **한계**: 카탈로그(약 600개) 안에서만 추천. 장르·플레이 방식·평점 기반이라 **분위기·스토리·그래픽 같은 취향은 반영 못 함**(안내문에 명시). 장르가 같으면 점수가 비슷해 비슷한 게임들이 같은 적합도(예: 90%)로 나옴. 콘솔 플랫폼 없음. 게임 선택은 영어 이름 검색(한글 이름 검색은 보류 중)
- **검증 (Chrome CDP, 실데이터)**: 1단계(PC 선택·해제 시 다음 비활성·콘솔 3개 비활성)→2단계(검색 `elden`·결과 없음 안내·3개 선택 시 추천 활성·2개로 줄이면 비활성·10개 상한에서 나머지 4개 비활성)→분석 화면→결과 5개(이유 3줄·적합도)·**뒤로가기(고른 3개 유지)·앞으로가기·카드 클릭→상세→뒤로 복원·처음부터**·잘못된 주소 3종·메인 소개 섹션 CTA(`#/ai`)·메뉴 클릭('준비 중' 안내 없음, 메뉴 활성 표시)·**http 와 file:// 결과 동일**·1440/375px 가로 넘침 없음·**기존 할인·신작·순위·찾기·검색 회귀 통과**·JS 오류 없음

## 23차: 게임 찾기 페이지 `#/find` + 게임 카탈로그 (2026-11-19, 커밋 전 — 22차까지 중 21차는 `125025d` 로컬 커밋, 22·23차는 미커밋, 전부 배포 전)

- **화면**: 장르(**여러 개 선택, 같은 그룹은 OR**) · 플레이 방식(싱글플레이/멀티플레이/협동/PvP, 여러 개 선택 OR) · 가격(전체/무료/유료) 칩 + 게임명 키워드 + 정렬(인기순=리뷰 많은 순 / 평점순=Metacritic / 최신순 / 이름순) + 24개씩 더 보기. **서로 다른 그룹은 AND**(기획서 규칙). 개수는 **"게임 전체 172개 중 24개 표시 · 기준일 2026.11.18"**. 결과는 `result` 카드(커버·출처·제목·'장르 · 출시연도 · Steam 리뷰 수'·오른쪽 '무료'/Metacritic 점수). 필터 상태는 주소에 저장(`#/find?genre=rpg,action&mode=coop&price=free&sort=score&q=...`), 상세 갔다 오면 복원, 결과 없으면 '필터 초기화'
- **데이터 = 미리 받아 둔 카탈로그**: CheapShark 는 장르를 주지 않고 Steam API 는 CORS 로 못 읽어서 → **`scripts/fetch-catalog.mjs`**(`node scripts/fetch-catalog.mjs`)가 후보 게임의 Steam `appdetails`(장르·`categories`→플레이 방식·출시일·Metacritic·리뷰 수·무료 여부)를 받아 **`data/catalog/games.js`**(사이트가 `<script>` 로 읽음, 약 100KB, 583개 — 처음엔 `games.json` 이었으나 file:// 문제로 변경)에 저장. **`known.json`** 은 다음 실행에서 이미 받은 게임을 건너뛰기 위한 내부 캐시(사이트는 안 읽음). 후보 = 인기 차트 + CheapShark Metacritic 상위 8페이지 + 국내 선정작 + `data/steam` = 584개. **처음 한 번 약 17분**(요청 사이 1.7초), 이후엔 30일 지난 게임·새 게임만 받음. 속도 제한(429)이면 60초 대기, 25개마다 저장해서 끊겨도 이어서 받음. 게임이 아닌 항목(DLC·소프트웨어)·정보 없음 1개 제외
- **장르 분포**(Steam 기준): Action 331 / Adventure 274 / Indie 263 / RPG 172 / Strategy 104 / Simulation 93 / Casual 67 / MMO 23 / Sports 17 / Racing 11. 플레이 방식: 싱글 547 / 멀티 220 / 협동 150 / PvP 113. 무료 36, Metacritic 있음 409. 장르 없음 4·출시일 없음 1
- **목록 페이지 공통 컴포넌트 확장 (`list-page.js`)**: `groups`(칩 그룹 여러 개, `multi`·`title`), `unsupported(params)`(못 다루는 필터면 목록 대신 이유 표시), 응답의 `total`('전체 N개 중 M개'). 기존 `chips` 줄임 표기는 그대로 동작(할인·신작·순위·검색 회귀 검증 통과). 파일 맨 위 주석에 설정 설명 정리됨
- **메인 '플랫폼·장르 탐색' 타일 연결**: 장르 id 가 Steam 장르와 맞는 것(rpg·action·strategy·adventure·simulation·sports·racing)은 필터가 걸림. **데이터가 없는 것은 이유를 안내**: `?genre=horror|fps|puzzle`(Steam 장르가 아니라 사용자 태그라 없음), `?platform=ps5|xbox|switch2`(PC 데이터만 있음) → '‘Horror’ 장르는 아직 제공하지 않아요' / '현재는 PC(Steam) 게임 데이터만 제공해서 PlayStation 5 게임은 찾을 수 없어요' + '전체 게임 보기' 버튼. `?platform=pc` 는 전체 목록. (타일을 지우거나 SteamSpy 태그로 공포·FPS·퍼즐을 채우는 건 나중에 결정)
- **갱신 방법**: `node scripts/fetch-catalog.mjs` 후 `data/catalog` 커밋·배포. 자동 갱신 워크플로(`.github/workflows/update-steam-data.yml`)에 카탈로그 단계를 추가해 뒀지만 그 파일은 토큰 권한 문제로 아직 미커밋
- **한계**: 전체 게임이 아니라 **인기 PC 게임 약 600개**(하단 안내문에 명시). 영어 이름 키워드만(한글 이름 검색은 보류 — 22차 참고). 가격은 카탈로그에 없음(무료 여부만). 플랫폼 필터 없음. 장르는 Steam 기준이라 '공포'·'FPS'·'퍼즐' 없음. 오래된 정보는 기준일 표시로 알림
- **검증 (Chrome CDP, 전체 583개)**: 기본 '전체 583개 중 24개'·끝까지 더 보기 **583개 중복 0**·다중 선택 OR(RPG 172, RPG+Action 412)·AND(RPG+협동 45, 스포츠+무료 2, 유료+PvP 91)·**브라우저 표시 개수가 파일을 직접 계산한 값과 8개 조합 모두 일치**·정렬 4종·키워드(`ELDEN` 1개)·결과 없음+초기화·잘못된 쿼리 보정·메인 타일(`platform=ps5`·`genre=horror` 안내, `platform=pc`·`genre=rpg` 정상)·카드 클릭→상세→뒤로가기 복원·`?mock=1`·1440/375px 가로 넘침 없음·JS 오류 없음. 할인 모바일 칩이 한 줄 유지되는지도 회귀 확인

## 22차: 검색 페이지 `#/search` (2026-11-19, 커밋 전 — 21차까지는 `125025d` 로컬 커밋, 배포 전)

- **흐름**: 헤더 검색창에서 제출 → `#/search?q=<검색어>` (헤더가 원래 쓰던 `routes.searchHref`). 검색 페이지 안에도 검색창이 있음(모바일 편의). 어느 쪽으로 검색해도 두 입력창이 같은 검색어를 보여줌(헤더는 `header.js` `onRoute`에서 동기화). 검색어가 없으면 요청 없이 안내 문구. 문서 제목 '‘elden’ 검색 — GameFinder'. 결과는 20개씩 더 보기
- **파일**: `game-service.js`(`searchAll`·`getSearchList(q, offset)`), `game-card.js`(`result` 카드), `list-page.js`에 **검색어 지원 추가**(`cfg.query`, `descFor`, `docTitleFor`, `empty`를 함수로, 빈 검색어 안내), `page-configs.js`(`search` 설정), `route-notice.js`(검색 시 '준비 중' 안내 제거), `header.js`, CSS
- **세 곳을 함께 검색해서 합침**: ① **CheapShark 제목 검색**(`/deals?title=&storeID=1,25&pageSize=60`, 같은 게임은 가장 싼 스토어 한 줄) ② **Steam 인기 차트의 이름**(CS2·Dota 2 같은 **무료 게임은 CheapShark에 없어서** 차트에서 찾음) ③ **FreeToGame**(무료 온라인 게임, 국내 게임 포함). 제목·Steam appid 로 중복 제거. 결과는 `searchCache`에 보관(더 보기·재방문 때 재요청 없음)
- **CheapShark 제목 검색의 함정 (실측)**: 단어 **중간까지 일치**(`elden` → `Hirschfelden`), **한글처럼 못 찾는 검색어엔 엉뚱한 목록**을 돌려줌 → **제목에 검색어(정규화)가 실제로 들어간 것만** 남기고 **관련도순** 정렬: 0 정확히 같음 / 1 제목이 검색어로 시작 / 2 단어가 검색어로 시작 / 3 단어 중간 포함, 같으면 리뷰 수·접속자 많은 순. (예: `elden` → ELDEN RING, NIGHTREIGN, Elden Gunfire 2 … / `dota` → Dota 2, Dotage, Dota Underlords …)
- **한글 검색은 일부만**: 게임 이름이 전부 영어라 한글로는 못 찾음. 단 **편집 선정 국내 인기작 5개**는 한글 별칭(`KR_ALIASES`: 배틀그라운드·배그, 로스트아크·로아, 검은사막, 메이플스토리·메이플, 던전앤파이터·던파)으로 찾음 — 별칭을 늘리려면 `KR_ALIASES`에 추가. 결과 없음 문구와 하단 안내문에 "영어 이름으로 검색" 명시
- **결과 카드(`result`)**: 작은 커버 + 출처 칩(Steam / Epic Games / 국내 온라인) + 제목 + 장르·리뷰 수(또는 'Steam 인기 N위'·'무료 온라인 게임') + 오른쪽 가격(현재가, 할인 중이면 정가·-%)·무료 게임은 '무료'·가격 정보 없으면 비움. 크기는 `clamp()` 반응형
- **한계**: CheapShark 는 최대 60건만 받음(흔한 검색어는 일부만). 가격 정보가 없는 국내 선정작(Lost Ark 등)은 오른쪽 칸이 빔. 부분 철자(`elde`)는 단어 중간 일치라 나오지만 오타 교정·유사어 검색 없음. 장르·플랫폼 필터 없음. 검색 요청 중 가격 검색만 실패하고 다른 출처에도 없으면 오류(다시 시도)
- **보류 중 — 한글 이름 검색 ('엘든링' 등)**: 지금은 영어 이름 + 별칭 5개만 한글로 찾음. 조사 결과: **Steam은 한국어 상점에서도 대부분 영어 이름 그대로**(ELDEN RING·Stardew Valley·Cyberpunk 2077 확인)라 Steam 데이터로는 불가, Steam 상점 검색 API는 CORS 로 불가. **위키데이터(P1733 = Steam appid)에 한국어 이름이 있음**(샘플 20개 중 17개, '배그'·'레데리 2' 같은 줄임말 포함; Metacritic 풀 중간 인기 게임은 약 43%, SPARQL 180개 요청에 23초라 **스크립트로 미리 받아야 함**, CORS 는 열려 있음). **계획안**: `scripts/fetch-names-ko.mjs`(후보 = 인기 차트 + Metacritic 상위 8페이지 + `data/steam` + 국내 선정작) → `data/names/ko.json`(appid → 영어 제목·한국어 이름들), 한글 검색어일 때만 이 파일을 읽어 영어 제목으로 바꿔 기존 검색에 연결, 결과 카드에 한국어 이름 병기, 직접 쓴 별칭(`KR_ALIASES`)으로 줄임말·누락 유명작 보완. 띄어쓰기는 정규화(`normTitle`)로 무시. **사용자가 보류시킴(2026-11-19) — 다시 하려면 이 계획으로 진행**
- **태그(분류) 단어 검색 보강 (사용자 지적으로 수정, 23차 커밋 `c752aa3` 이후 미커밋)**: 검색창·게임 찾기 키워드가 **게임 이름만** 찾아서 `rpg` → 이름에 RPG 가 든 게임(RPG Tycoon·RPGolf), `액션`·`협동`·`무료` → 0개였음(칩 필터는 정상이었음). **고침**: `game-service.js`의 `TAG_WORDS`(장르 10 + 플레이 방식 4 + 무료, 영어·한글·줄임말 사전: rpg/롤플레잉, action/액션, co-op/coop/협동/협력, free/무료/f2p, mmo/mmorpg, pvp/대전 …)와 `tagOf(q)`·`catalogHasTag`. **공백·하이픈을 뺀 소문자가 "정확히 같을 때만"** 분류로 인식(그래서 `freeman`·`elden`은 영향 없음). **검색(`#/search`)**: 분류 이름이면 카탈로그에서 그 분류의 인기 게임(리뷰 많은 순, 최대 100)을 **제목 일치 결과보다 먼저** 보여주고, 목록 위에 "분류로 검색했어요: RPG 장르 게임을 인기순으로 먼저 보여드려요. [게임 찾기에서 조합해서 보기]"(→ `#/find?genre=rpg`) 안내. **게임 찾기 키워드(`q`)**: 제목 일치 **또는** 그 분류에 해당하는 게임(`rpg`→172개, `액션`→331, `협동`→150, `무료`→36). `list-page.js`에 `notice`(목록 위 안내, 링크는 `#/` 주소만 허용) 추가. **부수 효과: `액션`·`협동`·`무료`·`인디` 같은 한글 분류 단어는 보류 중인 한글 이름 검색과 별개로 이미 동작함** (게임 *이름*의 한글 검색은 여전히 보류). 안내문·플레이스홀더·검색 prompt 문구도 수정
- **게임 찾기 키워드가 카탈로그 밖 게임을 못 찾던 문제 수정 (사용자 지적, 미커밋)**: 게임 찾기는 미리 받은 **583개 카탈로그 안에서만** 찾는데 검색(`#/search`)은 CheapShark 전체에서 찾아서, `lethal company`·`sekiro`·`schedule i` 처럼 카탈로그에 없는 게임이 게임 찾기에서 0개였음(카탈로그 후보가 Metacritic 상위 8페이지 위주라 점수 없는 인기 인디 게임이 빠짐; GTA 는 이름이 'Grand Theft Auto'라 `gta` 는 어디서도 안 나옴). 카탈로그에 있는 게임도 `hades` 가 2개 vs 검색 12개로 적었음. **고침**(`getFindList`): **키워드만 있고 칩 필터가 없고 분류 단어가 아니면** `searchAll(q)` 결과 중 카탈로그에 없는 것(최대 40개)을 **맨 뒤에 보충**(장르·평점·출시일이 없어 정렬에서 제외) + 안내 "인기 게임 목록(약 600개)에 없는 게임도 함께 보여드려요…". **칩 필터가 걸려 있으면** 장르 정보가 없어 보충하지 않고 안내 "…인기 게임 약 600개 안에서만 찾았어요. 전체 게임에서 찾으려면 [검색에서 ‘q’ 찾기]"(→ `#/search?q=`)를 결과가 0개여도 표시. 분류 단어(`rpg` 등)는 보충 없이 카탈로그만. 하단 안내문 수정. 검증: `lethal company`·`sekiro`·`schedule`·`hades`(12개)·`grand theft`(9개)·`elden`(5개) 정상, 더 보기 끝까지 42개 중복 0, 안내 링크로 검색 이동 확인. **근본 해결(후보 늘리기)은 안 함** — 카탈로그를 더 키우려면 후보 출처를 늘려야 하고(Metacritic 풀 38페이지 전체 ≈ 2,280개 ≈ 65분, 그래도 점수 없는 게임은 빠짐) 용량도 커짐
- **`file://` 로 직접 열면 게임 찾기가 "게임 정보를 불러오지 못했습니다"로 항상 실패하던 문제 수정 (사용자 지적, 미커밋)**: `index.html` 을 더블클릭해 열면 브라우저가 로컬 `.json` 읽기(`fetch`)를 막음(`net::ERR_FAILED [CORS CorsDisabledScheme]`). 그래서 **게임 찾기는 항상 실패**(카탈로그 필수), **인기 순위는 차트를 못 읽어 리뷰 수 순위로 조용히 대체**, 메인 TOP 5 도 대체, 검색의 분류 단어 기능도 조용히 빠졌음. 서버(GitHub Pages·`python -m http.server`)에서는 정상이라 배포 환경에선 문제없었음. **고침**: 사이트가 읽는 데이터 파일을 `.json` → **`.js`** 로 바꿔 `<script>` 로 불러옴(스크립트 태그는 file:// 에서도 허용 — `hero-slides.js` 와 같은 방식). `game-service.js`의 `loadDataScript(src, key)`(필요할 때 `<script>` 를 만들어 로드, 같은 파일은 한 번만, 실패하면 다음에 재시도) → `getChart()` = `data/charts/steam-most-played.js`(`GF.chartData`), `getCatalog()` = `data/catalog/games.js`(`GF.catalogData`). 메인 시작 때 항상 받는 게 아니라 **필요할 때 지연 로드**. **스크립트가 `.js` 를 생성**: `fetch-charts.mjs`(JSON 은 이름 캐시·원본으로 유지 + JS 는 이름 캐시를 뺀 사이트용), `fetch-catalog.mjs`(`games.js` 만 사이트용, `known.json` 은 내부 캐시; 예전 `games.json` 은 삭제). 생성 파일 맨 위에 "자동 생성 — 직접 고치지 마세요" 주석. 검증: **file:// 과 http:// 에서 결과 동일** — 메인 TOP 5(CS2·Dota 2·PUBG·국내 2), 게임 찾기 583개·RPG+협동 45개·`lethal` 9개, 검색 `rpg`(분류 안내)·`dota`, 인기 순위(접속자 수·변동·기준일), JS 오류 없음. **여전히 file:// 에서 못 읽는 것**: `data/steam/<appid>.json`(상세 페이지의 한국어 소개·스크린샷·요구사항 보강) — 없으면 기존 방식으로 표시하도록 돼 있어 조용히 빠질 뿐 오류는 아님(필요하면 같은 방식으로 `.js` 화 가능)
- **동그란 로딩(스피너) 추가 (사용자 요청, 미커밋)**: 목록 페이지(할인·신작·인기 순위·검색·게임 찾기)에서 처음 불러오는 동안 **회색 뼈대(스켈레톤) 대신 동그란 스피너 + 문구**를 보여줌(`list-page.js`의 `showLoading`, `cfg.loadingText`: 검색 '검색 중…', 게임 찾기 '게임을 찾는 중…', 그 외 '불러오는 중…'). **0.25초 뒤에 나타나도록**(CSS `gf-fade-in` 지연) 해서 금방 끝나는 요청(캐시)에서 깜빡이지 않음. '더 보기' 버튼도 불러오는 동안 작은 스피너 + '불러오는 중…'(비활성). `role="status"` 문구가 있어 스크린리더에도 알려지고 `aria-busy` 유지. **`prefers-reduced-motion` 이면 돌지 않고 문구로만 알림**. 메인 섹션들의 스켈레톤(`game-card.js` `skeleton`)은 그대로. 검증(`?mock=slow` 1.5초): 0.12초 시점엔 `opacity:0`, 0.8초 시점에 스피너·문구 표시·회전(transform 변화) 확인, 4개 페이지 모두 정상, 완료 후 로딩 사라지고 결과 표시, 더 보기 버튼 스피너 확인, JS 오류 없음
- **검증 (Chrome CDP, 실데이터)**: 헤더 검색창 제출→결과(`elden` 5개, 관련도순)·`dota`(Dota 2 무료 1등)·`counter`(CS2 무료 1등 +20개)·`cyber`(20개 → 더 보기 40개)·`로아`/`배그`(국내 선정작)·`엘든`/`zzzzqx`(결과 없음 안내)·`<b>x</b>`(HTML 이스케이프됨)·빈 검색어 안내·페이지 안 검색창·두 입력창 동기화·카드 클릭→상세→뒤로가기 복원·`?mock=1|error`·1440/375px 가로 넘침 없음·JS 오류 없음

## 21차: 인기 순위 페이지 `#/rank` — Steam 인기 차트 기반 (2026-11-19, 커밋 전 — 20차까지는 `8a771b9` 로컬 커밋, 배포 전)

- **화면**: Steam 공식 인기 차트 **TOP 100**(실제 98개)을 20개씩 더 보기. **한 줄형 순위 카드**(`game-card.js`의 `rankrow`): 순위 숫자(1~3위 `--blue-soft`) + 작은 커버 + 제목·장르·**최대 동시접속 N명** + 오른쪽 **지난주 대비 순위 변동**(▲5 초록 / ▼1 빨강 / – / NEW 파랑 — 색뿐 아니라 기호·숫자·sr-only 문장 병행). 개수 옆에 **기준일**(`2026.11.17`) 표시(`list-page.js`가 `load` 결과의 `asOf`를 표시). 필터 없음. 크기는 `clamp()` 반응형. 메인 인기 섹션 '전체보기'·메뉴 '인기 순위' 연결
- **데이터 출처 (처음엔 리뷰 수 기준이었다가 사용자 요청으로 변경)**: **Steam 공식 `ISteamChartsService/GetMostPlayedGames`**(API 키 불필요, 하루 단위 집계) — 순위·지난주 순위(`last_week_rank`)·최대 동시접속자(`peak_in_game`). 응답에 **게임 이름이 없고 appid 뿐**이라 이름은 Steam 상점 `appdetails`(`filters=basic&l=english&cc=us`)로 받음. **CORS 헤더가 없어 브라우저가 직접 못 읽음** → 스크립트가 미리 받아 파일로 저장
- **파일**: `scripts/fetch-charts.mjs`(`node scripts/fetch-charts.mjs`, Node 18+) → `data/charts/steam-most-played.json`(원본·이름 캐시) + **`steam-most-played.js`(사이트가 읽음)**(`rollupDate`·`items[{rank, appid, name, lastWeekRank, peak, isFree}]`·`known`(이름 캐시: 다음 실행에서 모르는 게임만 1.5초 간격으로 받음)). 첫 실행 약 2.5분(100개 이름), 이후엔 거의 즉시. **`data/steam/`과 분리**(fetch-steam.mjs 가 목록에 없는 파일을 지우기 때문). `game-service.js`: `getChart()`, `chartGame()`, `getRankList(offset)`, 메인 `livePopular`
- **메인 인기 TOP 5 도 차트 기준으로 바뀜**: 1~3위 Counter-Strike 2 / Dota 2 / PUBG + 편집 선정 국내 2개(Lost Ark, Black Desert, 'KR' 표시). 메인 안내문 수정. 순위 페이지와 같은 소스라 어긋나지 않음. 국내 선정이 PUBG와 겹치면 건너뜀(기존 로직)
- **대체 동작**: 차트 파일이 없거나 읽기 실패하면 **Steam 리뷰 수 기준**(Metacritic 상위 8페이지 후보 풀 `popularPool`, Steam 긍정 평가 % 표시, 변동 없음)으로 자동 대체 — 파일을 치워서 확인함(1위 Baldur's Gate 3). 차트가 있으면 풀 요청 8개는 보내지 않음
- **상세 페이지 보강**: 차트의 무료 게임(CS2·Dota 2 등)은 CheapShark 가격도·저장된 Steam 파일도 없을 수 있어 **이름을 차트에서도 찾음**(`steamDetail`의 `chartRow`). 또 `free` 판정을 "Steam이 알려준 값(차트·저장 상세) 우선, 없으면 가격 정보 없음=무료" 로 바꿔서 **유료인데 가격 정보가 없는 게임(PEAK)이 '무료 플레이'로 보이던 문제 수정**(이제 '가격 정보가 없습니다')
- **알아둘 것**: (1) **실시간이 아님** — 스크립트를 돌린 시점의 하루 집계. **갱신하려면 `node scripts/fetch-charts.mjs` 실행 후 `data/charts` 커밋·배포**(자동 갱신 워크플로 `.github/workflows/update-steam-data.yml`에 차트 단계를 추가해 뒀지만 그 파일은 토큰 권한 문제로 아직 미커밋). (2) 숫자는 `peak_in_game`(게임 플레이 중 최대 동시접속), **순위는 Steam 자체 집계라 숫자 크기와 일치하지 않는 경우가 있음**(예: 5위 Wallpaper Engine 112,186 < 6위 Deadlock 191,135 — 게임이 아닌 앱을 켜두는 경우) → 하단 안내문에 명시. (3) 상위권이 무료·장수 게임(CS2·Dota 2·PUBG)이라 예전 리뷰 수 순위와 모양이 많이 다름. (4) 게임이 아닌 항목(모드 등)과 이름을 못 받은 항목은 제외 → 순위 번호가 건너뜀(현재 78, 95위 없음). (5) 기획서의 '1000위'는 차트가 100위까지라 못 함. 플랫폼·장르 필터는 여전히 없음
- **검증 (Chrome CDP)**: 98개·순번 오름차순(1~100, 78·95 제외)·변동 표시 3종(상승 34/하락 51/동일 13)·기준일 표시·메인 TOP 5 차트 기준·CS2/Dota 2/PEAK 상세 정상·카드 클릭→상세→뒤로가기 복원·차트 파일 없을 때 리뷰 수 순위로 대체(파일 원복 확인)·1440/375px 가로 넘침 없음·JS 오류 없음

## 20차: 신작 페이지 `#/new` + 목록 페이지 공통화 (2026-11-19, **로컬만 수정, 배포 전**)

- **공통화**: 19차의 할인 페이지 코드를 `js/components/list-page.js`(`createListPage(root, cfg)`)로 일반화하고, 페이지마다 다른 부분은 `js/components/page-configs.js`의 설정(제목·칩·정렬·카드 종류·`load`·안내문)만 두게 함. `main.js`가 설정마다 `<main id="page-<route>">`를 만들어 상세 뒤에 붙임 → **새 목록 페이지(인기 순위 등)는 `page-configs.js`에 설정 하나만 추가하면 됨**(+ `game-service.js`에 데이터 함수). `index.html`의 `<main id="page">`는 삭제, `route-notice.js`는 `GF.pageConfigs`에 있는 경로를 자동으로 구현된 것으로 취급
- **신작 화면**: **필터 없음**(사용자 요청으로 국내 게임을 빼서 출처 칩도 삭제) + **한 줄형 신작 카드**(`game-card.js`의 새 타입 `release`: 작은 커버 + 출처·제목·장르/리뷰 수 + **출시일 배지** 월.일/연도) + 더 보기. 출시일 내림차순. 할인 페이지와 같은 크기 반응형(`clamp`)·% 여백. **NEW 배지는 뺌**(목록 전체가 최근작이라 전부 NEW 가 됨)
- **데이터** (`game-service.js` `getReleaseList(cursor)`): CheapShark `sortBy=Release` — **앞쪽에 미래 날짜가 많고 한 페이지(60개)가 며칠치뿐**(첫 페이지: 출시된 것 16개, 리뷰 50개 이상 5개)이라, 한 번 요청에 API 페이지를 **최대 3개 이어서 받아 최소 16개**를 채움(`steamReleaseChunk`). 기준은 메인 최신과 같음(리뷰 50개 이상, 오늘 이전). `cursor = {p}`. FreeToGame은 **장르 채우기에만** 사용(실패하면 장르 없이 표시). **국내 온라인 게임은 신작 페이지에 넣지 않음**(처음엔 날짜 구간에 맞춰 끼워 넣었다가 사용자 요청으로 삭제). 메인의 '최신 게임' 섹션은 그대로 국내 게임 3개를 섞음(`domesticRecent`는 메인용으로 유지)
- **플랫폼·장르 필터는 만들지 않음**: 기획서에는 있지만 데이터가 없음(CheapShark는 PC만, 장르는 FreeToGame과 제목이 겹치는 일부 게임에만 있음). 필터를 만들어도 대부분 빈 결과라 오해를 줌 → 페이지 하단 안내문에 이유 표시. **게임 찾기(`#/find`)를 만들 때 장르 데이터(RAWG/IGDB)와 함께 다룰 것**
- **검증 (Chrome CDP, 실데이터)**: 기본 37개·더 보기(→71개)·**날짜 내림차순 71개 전부 정확**·전부 Steam(국내 0개)·옛 주소 `?origin=kr`은 무시·메인 최신 게임 섹션은 국내 3개 그대로·카드 클릭→상세→뒤로가기(복원)·메인 '전체보기'→`#/new`(메뉴 '신작' 활성)·할인 페이지 회귀(`#/sale?store=25&sort=savings` 24개)·`#/find`는 '준비 중' 안내, `#/new`는 안내 없음·`?mock=1|empty|error`·1440/768/375/320px 가로 넘침 없음·JS 오류 없음. **검증 팁: 같은 문서에서 주소만 바꾸는 `Page.navigate`는 새로고침이 아니라 옛 JS가 남음 → `about:blank`을 거쳐 이동할 것**
- 한계: 한 게임의 커버가 없으면 블러 캡슐 이미지(메인과 동일). 출시일은 Steam 기준이라 CheapShark 날짜가 틀린 게임이 섞일 수 있음. 한 게임이 여러 스토어에 있어도 Steam 기준 하나만 표시

## 19차: 할인 게임 페이지 `#/sale` (2026-11-19, **로컬만 수정, 배포 전**)

- **화면**: 상단 제목 + 스토어 필터(전체/Steam/Epic Games, 버튼 `aria-pressed`) + 정렬 select(추천순·할인율 높은 순·가격 낮은 순·가격 높은 순) + 가로형 할인 카드 **한 줄에 한 게임**(목록 폭은 `.gf-page .container` 최대 1040px) + **더 보기** 버튼. **카드 안의 이미지·글씨·간격은 `clamp()`로 화면 폭에 따라 같이 줄어듦**(이미지 124→72px, 제목 21→15px, 가격 28→18px, 할인 배지 24→15px — 글씨 최소값은 가독성 때문에 15/18/15px에서 멈춤). 좌우 여백은 `--gutter`(960px 이하 %)를 그대로 사용. 상태: 로딩 스켈레톤 / 빈 결과(필터가 걸려 있으면 '필터 초기화') / 오류('다시 시도') / 더 보기 실패(인라인 재시도). 메인 할인 섹션의 '전체보기'가 여기로 연결됨
- **파일**: `js/components/list-page.js`(공통 화면·상태 — 20차에서 sale-page.js 를 일반화), `css/list-page.css`, `game-service.js`의 `getSaleList({store, sort, page}) → {items, hasMore}`(`dealGame()`으로 메인 할인과 변환 공통화), `routes.js`의 `currentQuery()`, `main.js`의 화면 전환을 **메인/목록 페이지들/상세**로 일반화(`viewEls`, `scrollOf`), `route-notice.js`가 목록 페이지를 구현된 경로로 취급
- **CheapShark 주의 (실측)**: `desc=1`은 "기본 방향을 뒤집는" 옵션. DealRating·Savings는 기본이 **높은 순**, Price는 기본이 **낮은 순** → 가격 높은 순일 때만 `desc=1`. (`sortBy=Savings&desc=1` 은 할인율 오름차순이 됨). **CLI(curl)는 설명적인 User-Agent 없으면 400** — 브라우저는 상관없음
- **필터 기준**: `onSale=1&lowerPrice=1&steamRating=70`(메인은 5달러·75%) — $1 미만과 Steam 긍정 70% 미만 제외(페이지 하단에 안내). `pageSize=24`. 더 보기는 `pageNumber` 증가, **`hasMore` = 원본 응답이 24개 이상이면 true**(총 페이지 수 헤더를 못 읽어서 번호 페이지 대신 더 보기 방식). 같은 게임(`gameID`)은 페이지 안·페이지 간 중복 제거 → 한 게임은 한 스토어 가격만 보임(비교는 상세에서)
- **주소 = 상태**: 필터·정렬은 `#/sale?store=25&sort=savings` 로 저장(기본값은 생략) → 공유·뒤로가기로 복원, 잘못된 값은 기본값으로 보정. 더 보기 횟수는 주소에 안 넣음. 상세에서 뒤로 돌아오면 **불러온 목록(48개)과 스크롤 위치 그대로 복원**, 다른 화면에서 오면 맨 위 + 제목에 포커스
- **접근성**: 문서 제목 '할인 게임 — GameFinder', 개수 `role="status"`, 더 보기 후 새 카드 첫 링크로 포커스 이동, 로딩 중 `aria-busy`, select에 label, 칩·select 터치 영역 44px, 칩 흰 글씨/파랑 4.7:1
- **검증 (Chrome CDP, 실데이터)**: 기본 24개·Epic만(전부 Epic)·가격 낮은 순(오름차순)·할인율(-95%부터)·더 보기(24→48)·카드 클릭→상세→뒤로가기(48개·스크롤 900 복원)·메인 '전체보기'→#/sale(제목 포커스)·`?mock=empty|error|slow`·잘못된 쿼리 보정·키보드 Tab 순서(칩→select→카드)·1440/768/375/320px 가로 넘침 없음·JS 오류 없음. 모바일에서 'Epic Games' 칩이 두 줄로 꺾여 `nowrap`으로 수정
- **한계/나중에**: 스토어는 Steam·Epic만(CheapShark의 다른 스토어는 Steam 이미지가 없어 제외). 가격은 USD. 일부 게임은 세로 커버가 없어 블러 캡슐 이미지로 보임(메인과 동일). 총 개수·번호 페이지 없음. **신작·인기 순위 페이지는 이 구조(`viewEls`·`createSalePage`)를 본떠서 추가** — 같은 목록 코드는 그때 공통 컴포넌트로 분리 권장

## 18차: 반응형 여백 %·카드 글씨 반응형·접근성 개선 (2026-11-19, 배포됨)

- **좌우 여백 %**: 960px 이하 `--gutter`를 px → 화면 폭 **4%**, 600px 이하 **5%**(데스크톱 32px 유지, `--container` 최대 폭 때문). 가로 스크롤 갤러리(`.gf-list--gallery`)는 컨테이너 밖으로 여백만큼 삐져나오는 구조라 %의 기준 폭이 달라져 보정 변수 `--gutter-in`(= 4%/0.92, 5%/0.9)을 새로 둠 (`base.css`, `sections.css`)
- **카드 위 글씨가 사진을 가려서**: 인기 카드 순위 숫자·국가 칩(KR 등)·1위 칩, 최신 카드 날짜 배지·NEW 배지를 **원래 크기를 최대값으로 하는 `clamp()`** 로 바꿔 화면이 줄면 같이 작아지게 함(위치·패딩도). 600px 이하 순위 숫자 오버라이드는 삭제 (`game-card.css`)
- **접근성 점검 후 수정** (코드 검토 기준, Lighthouse·스크린리더 실측은 아직):
  1. 최신 카드 날짜 배지 `small` 색 `--muted` → `#475569`(흰 배경 대비 2.42 → 약 7.6:1), 최소 10px
  2. 날짜·NEW 배지는 `aria-hidden`, 대신 제목 뒤 sr-only로 "— 2026년 11월 15일 출시, 신작" 읽어줌
  3. Hero **일시정지/재생 버튼** 추가(`.gf-hero__pause`, 44px, `userPaused` 상태, 멈춘 동안 호버·포커스로도 재생 안 됨) (`hero.js`, `hero.css`)
  4. Hero 점(dot) 터치 영역 24 → **44px**(보이는 바 4px은 그대로, `bottom` 보정)
  5. **카드 링크를 제목에만** 걸고 카드 전체 클릭은 `.gf-card__stretch::after`로 구현: 인기·최신·기본 카드 모두 `<a>` → `<article>`+`<h3><a>`(할인 카드는 원래 이 방식). 포커스는 `:focus-within`, 클릭 영역 `z-index: 5`, 인기·최신 포커스 링 밝은 색
  6. `game-section.js`: 본문 `aria-live` 제거 → sr-only `role="status"` 문구("… N개를 불러왔습니다" / 오류·빈 결과)만 알림
- **브라우저 검증 완료 (2026-11-19, Chrome CDP, 1440/768/375px)**: 가로 넘침 없음, 갤러리 첫 카드 왼쪽이 컨테이너 여백과 일치(375px: 19px/18.75px), JS 오류 없음, 상태 문구 3개 정상, `aria-live` 본문 0개, Hero 일시정지 동작(멈춘 채 6.5초 동안 슬라이드 유지, 재생 복귀), 최신 카드 링크 이름 "제목 — 날짜 출시, 신작", 기본 카드 말줄임 동작. **검증 중 버그 2건 발견·수정**: ① 인기 카드는 정보 영역이 `position:absolute` 라 클릭 영역(`::after`)이 그 안에 갇혀 **사진을 눌러도 이동 안 됨** → `inset:-1000px`로 카드(overflow:hidden) 전체를 덮음 ② 그러면 포커스 링이 잘리고 outline 은 이미지 레이어 밑에 깔려 안 보임 → 카드 `::before`(z-index 6)에 `inset box-shadow`로 링을 그림(`:has(.gf-card__stretch:focus-visible)`). 수정 후 인기 5장·최신 카드 클릭 이동 전부 통과
- **작은 글씨 키움 (2026-11-19)**: 최소 크기 — 날짜 배지 연도 10→11px, NEW 10→11px, 날짜 배지 기준 10→11px, 인기 카드 칩 11→12px, AI '예시 미리보기' 배지 11→12px. 12~12.5px 보조 글씨는 13px로(스토어 이름, 예시 데이터 배지, 섹션·AI 안내 문구, 할인 표 머리글, 상세 출처 문구, AI 플로팅 칩). 사진이 가려지는 정도는 화면 확인 필요
- **보조 글씨 14px 통일 (2026-11-19)**: 위에서 13px로 올린 보조 글씨(스토어 이름·예시 데이터 배지·섹션/AI 안내·AI 배지·플로팅 칩·할인 표 머리글·상세 출처 등)를 14px로, 푸터 저작권·출처 문구(`.gf-footer__copy/credit`)도 13→14px. 사진 위 배지(날짜·NEW 11px, 인기 칩 12px)와 카드 메타(13px)는 그대로
- 남은 접근성: 실제 키보드 이동·200% 확대·NVDA 읽기, Lighthouse/axe 실측. 흰/밝은 배경 위에 `--muted`를 쓴 곳이 더 있는지 확인 필요
- 주의: 카드가 `<article>`로 바뀌어 `.gf-card:focus-visible` 같은 카드 자체 포커스 스타일은 더 이상 안 먹음(링크 `::after`가 대신함). 틸트·호버 확대·갤러리 스크롤 스냅이 그대로인지, 기본 카드 긴 제목 말줄임이 되는지 **화면에서 확인 필요**

## 17차: 로고·Home 동작 다듬기 (2026-11-15, 배포됨 `6da54db`)

- 로고(헤더·푸터)와 Home 메뉴: **상세에서 누르면 메인 맨 위로**, **이미 메인이면 부드럽게 맨 위로 스크롤**(모션 줄이기 설정이면 즉시). "← 목록으로" 버튼·브라우저 뒤로가기는 **보던 위치로 복원** 그대로. `main.js`의 `onHomeClick`
- 검증: Chrome 원격제어로 8가지 경우(상세→로고/Home/푸터 로고=0, 목록으로/뒤로가기=700 복원, 메인에서 로고/Home=0) 통과

## 16차: Steam 상세 정보 미리 받아 저장 (2026-11-15, 배포됨 `6da54db`)

- **문제**: Steam 유료 게임은 상세 페이지에 소개·스크린샷·요구사항이 없었음. Steam API(`store.steampowered.com/api/appdetails`)는 데이터는 주지만 CORS 헤더가 없어 **브라우저가 직접 못 읽음**(서버에서는 정상)
- **해결**: 미리 받아서 파일로 저장 → 같은 사이트 파일이라 CORS 문제 없음
  - `scripts/fetch-steam.mjs`(Node 18+, 패키지 없음): CheapShark 인기 12·최신 12·할인 10 + 편집 선정 국내 5개 = 약 39개를 `l=koreana&cc=kr`로 받아 `data/steam/<appId>.json`(+`index.json`)에 저장. 요청 사이 1.5초 대기, 실패는 건너뜀, 대상에서 빠진 파일은 삭제. 저장 항목: 이름·설명(`descLang` ko/en)·장르·개발사·퍼블리셔·스크린샷(thumb/full 8장)·최소 요구사항(항목명 한국어)·한국어 지원 여부
  - **실행 결과**: 39개 중 35개 저장(약 209KB). **로스트아크·검은사막·메이플스토리·던전앤파이터는 Steam이 한국 지역에서 정보를 주지 않아 파일 없음**(한국 퍼블리셔 직접 서비스) → 직접 쓴 한국어 소개로 대체
  - `game-service.js`: `getSteamStatic(appId)`로 파일을 읽음. **없으면 예전 방식으로 그대로 표시**(안전). 소개 우선순위 = 직접 쓴 한국어 > Steam 설명(한국어/영문) > FreeToGame 영문. 스크린샷·개발사·퍼블리셔·요구사항·장르도 Steam 데이터 우선, 스크린샷은 `{thumb, full}` 형태로 통일
  - `game-detail.js`: 소개 출처 문구 세분화(직접 작성 / Steam 한국어 / Steam 영문 / FreeToGame), 영문이면 번역 버튼, 게임 정보에 '한국어 지원' 행, **Steam 스토어 위젯은 맨 아래로**('Steam 스토어')
  - `.github/workflows/update-steam-data.yml`: 매일 04:17(KST) 자동 실행 + 수동 실행 가능, 변경되면 `data/steam`만 커밋·push
- 결과 예: Baldur's Gate 3(영문 소개+번역 버튼, 스크린샷 8, 요구사항 7), ELDEN RING(한국어 소개), PUBG(직접 쓴 소개+Steam 스크린샷)
- **자동 갱신 워크플로 미배포**: `.github/workflows/update-steam-data.yml` 은 로컬에만 있고 **git에 커밋하지 않음**(untracked). 이유: `gh` 토큰에 `workflow` 권한이 없어 push 하면 거부됨. 올리려면 사용자가 `gh auth refresh -s workflow`(브라우저 인증) 후 커밋·push. 그 전까지 `data/steam`은 `node scripts/fetch-steam.mjs`를 직접 실행해 갱신하고 커밋해야 함
- **(참고) 배포 전 알아둘 것**: (1) 워크플로 파일을 push하려면 GitHub 토큰에 `workflow` 권한이 필요함 — 현재 `gh` 토큰엔 없음 → 배포 시 `gh auth refresh -s workflow`(사용자가 브라우저 인증) 필요, 아니면 워크플로 파일만 빼고 push. (2) GitHub Actions 가 만든 커밋으로 Pages가 다시 빌드되는지는 **첫 실행 후 확인 필요**(미검증). (3) `file://`로 열면 `data/steam` 읽기가 막혀 예전 방식으로 보임 — 확인은 `python -m http.server`로. (4) 자동 갱신 대상은 갱신 시점의 CheapShark 목록이라, 그 사이 메인에 새로 뜨는 게임은 파일이 없을 수 있음(그 경우 기존 방식으로 표시)
- 한계: Steam 약관상 대량 수집 금지 → 메인에 나오는 소수만 받음. 파일에 없는 게임(예: 무료 게임 CS2)은 CheapShark deal 이 없어 상세가 '찾을 수 없음'으로 나옴(기존 한계)

## 15차: 상세 소개글 한국어화 (2026-11-15, 배포됨 `6da54db`)

- **B. 직접 쓴 한국어 소개**: 편집 선정 국내 인기작 5개(PUBG·로스트아크·검은사막·메이플스토리·던전앤파이터)는 `game-service.js`의 `KR_PICKS[].ko`에 짧은 요약을 직접 작성. 상세 페이지에서 영문 대신 이걸 보여주고 "소개는 GameFinder가 직접 작성한 요약입니다" 표시. **내용(출시 시기 등)은 제 지식 기반이라 사실 확인 필요 — 연도 같은 단정은 일부러 피했음. 문구를 고치려면 `KR_PICKS`의 `ko`를 수정**
- **A. Chrome 내장 번역(Translator API)**: FreeToGame 영문 소개에만 적용. 영어→한국어 사용 가능하면 "한국어로 번역" 버튼이 보임. 모델이 이미 있으면(`available`) 자동 번역, 내려받아야 하면(`downloadable`) **버튼 클릭 시** 시작(사용자 클릭 필요) + 진행률 표시. 번역본에는 "Chrome 내장 번역으로 자동 번역한 글… 부정확할 수 있음" 표시, "원문 보기 (English)"로 되돌리기 가능. 미지원 브라우저·실패 시 영문 그대로(실패 안내 문구). 번역은 브라우저 안에서만 처리되어 글이 외부로 나가지 않음
- 검증: 한국어 소개 5개 표시, 가짜 번역기로 4개 시나리오(내려받기 필요/자동/원문 복귀/실패) 통과, **실제 Chrome 번역도 성공**(약 5초, 자연스러움). 번역 끝난 뒤 늦게 오는 진행률이 버튼 글자를 덮어쓰는 버그를 찾아 수정
- 한계: Chrome(및 Translator API 지원 브라우저)에서만 번역 가능. Steam 위젯 글은 Steam이 한국어로 제공(`l=koreana`). FreeToGame에 없는 국내 게임(예: 검은사막)은 직접 쓴 소개로 보강됨
- **배포 규칙**: 사용자가 "배포해줘"라고 할 때까지 push하지 않음(메모리에도 기록). 이 15차는 로컬에서만 수정됨

## 14차: 게임 상세 페이지 `#/game/<id>` (2026-11-15)

- **라우팅**: 같은 페이지에서 메인(`<main id="main">`) ↔ 상세(`<main id="detail">`) 전환(`main.js`의 `onRoute`). 메인에서 상세로 갈 때 스크롤 위치를 저장해 **뒤로가기 시 복원**. 주소창에 `#/game/...`을 직접 입력해도 동작. 카드 링크는 기존 `gameHref(id)` 그대로. `routes.js`에 `currentGameId()` 추가, `route-notice.js`는 `#/game/`을 구현된 경로로 취급(안내 문구도 수정)
- **파일**: `js/components/game-detail.js`(화면), `css/game-detail.css`(스타일), `game-service.js`의 `getGameDetail(id)`(데이터)
- **id 종류**: 숫자 = Steam appId / `ftg-<번호>` = FreeToGame 게임(국내 최신 목록의 카드) / 그 외 = 예시 데이터(`?mock=`)
- **화면 구성**: 상단 배너(Steam hero 이미지, 제목, 장르·PC·출시일 칩, Steam 긍정%·Metacritic, 'Steam에서 보기'/'무료로 플레이하기' 버튼) / 본문(스토어 정보 = **Steam 공식 스토어 위젯 iframe**, 소개, 스크린샷, 최소 시스템 요구사항) / 사이드(게임 정보, **스토어별 가격 비교 표** + 최저가 표시 + 역대 최저가). 데이터가 없는 섹션은 숨김. 로딩 스켈레톤 · 없는 게임(`notfound`) · 오류(다시 시도) 상태, 접근성(h1 포커스 이동, 문서 제목 변경)
- **데이터 출처**: CheapShark(`/deals?steamAppID`, `/games?id`, `/stores`) + FreeToGame(`/api/game?id` — 설명(영문)·스크린샷·요구사항) + Steam 위젯. **Steam 유료 게임은 소개·스크린샷을 가져올 방법이 없어**(Steam API는 브라우저 호출 불가) 위젯(Steam 제공)으로 대신함. 소개 글은 FreeToGame 영문
- **발견·주의**: (1) 브라우저에서 CheapShark `/games?steamAppID=` 만 `Failed to fetch`(curl로는 성공) → 제목으로 `/games?title=` 검색 후 steamAppID 일치 항목을 고름. 실제 브라우저로 테스트해야 잡히는 문제였음. (2) `dealID`는 API가 이미 인코딩해서 주므로 **그대로** 붙여야 함 → 기존 할인 카드의 `encodeURIComponent` 이중 인코딩을 `dealUrl()`로 수정. **스토어 이동 링크가 실제 상품 페이지로 가는지는 CheapShark 봇 확인(Cloudflare) 때문에 자동 테스트로 확인하지 못함 → 직접 클릭해서 확인 필요**
- 검증: Chrome 원격제어로 카드 클릭→상세→뒤로가기(스크롤 600 복원), 직접 주소 진입(Steam 유료 / 국내 PUBG / FreeToGame / 없는 게임 / 예시 데이터), 1440px·390px. JS 오류 없음
- 한계: '관련 게임'·리뷰·한국어 설명 없음. 인기 TOP5의 KR 게임 중 FreeToGame에 없는 게임(검은사막 등)은 설명 없이 위젯만 나올 수 있음

## 12차: 국내 온라인 게임 데이터 합치기 (FreeToGame, 2026-11-15)

- 요구: **국내 온라인 게임 전용 섹션은 만들지 말고**, 기존 섹션에 비교해서 함께 넣기
- 데이터: **FreeToGame**(`https://www.freetogame.com/api/games?platform=pc`) — 무료·키 불필요·CORS 허용. **조건: 출처 링크 표기**(푸터 `.gf-footer__credit`에 링크 추가함). 국내 게임 약 41개(메이플스토리·로스트아크·리니지2·마비노기·Aion 2 등), 단 **무료(F2P) 게임만**, 설명 영어, 인기 지표 없음
- **합친 곳**
  - **최신 게임**: 최근 1년 내 출시된 국내 PC 게임(개발사·퍼블리셔가 국내 회사)을 **최대 3개**, Steam 목록의 3·6·8번째 자리에 섞음(출시일로만 정렬하면 맨 끝으로 밀려 스크롤해야 보여서). 카드 메타에 `· 국내` 표시. 현재 예: Vampir, Aion 2, RF Online Next. Steam과 제목이 같은 게임은 Steam 쪽만 사용(중복 제거, `normTitle`)
  - **장르 보강**: 제목이 같은 Steam 게임(예: Counter-Strike 2, PUBG)에 FreeToGame 장르를 채움(인기·최신 목록)
- **인기 TOP 5 (13차에서 추가)**: 실제 순위 데이터는 섞을 수 없어서, **1~3위는 Steam 리뷰 수 기준 실제 순위**, **4·5번째 자리에 편집 선정 국내 인기작 2개**(현재 PUBG, Lost Ark)를 섞음. 순위 숫자 대신 `KR`, 평점 칩 없음, 메타에 `· 국내`. 섹션 제목은 "글로벌 인기 게임 TOP 5" → **"인기 게임 TOP 5"** 로 변경(국내 게임이 섞여서). 전체 순위 페이지(`#/rank`, 기획서의 '글로벌 인기 순위')는 미구현이라 이름 그대로임. 후보 목록 `KR_PICKS`(PUBG·Lost Ark·Black Desert·MapleStory·Dungeon Fighter Online, 모두 Steam 이미지 확인함)에서 앞 2개를 쓰고 이미 Steam 순위에 있으면 건너뜀. 섹션 안내 문구에 "KR 표시 2개는 편집 선정으로 순위에 포함되지 않음" 명시. **사람이 고른 목록이라 실시간 순위가 아님 — 바꾸려면 `game-service.js`의 `KR_PICKS`/`KR_PICK_COUNT` 수정**
- **합치지 않은 곳**: 할인(FreeToGame은 무료 게임이라 해당 없음). 인기 순위 자체의 '비교'는 불가(FreeToGame엔 리뷰 수가 없음)
- 구현: `game-service.js`(`fetchCached` 일반화, `getFtg`, `domesticRecent`, `fillGenres`, `KR_COMPANY` 정규식, `DOMESTIC_MAX=3`, `DOMESTIC_WINDOW_DAYS=365`), `game-card.js`(`origin==='KR'`이면 `국내`), `main.js`(최신 섹션 안내 문구), `footer.js`(출처 링크)
- **FreeToGame 실패 시 안전**: 요청이 막혀도 `[]`로 대체되어 Steam 8개만 정상 표시됨(차단 테스트로 확인)
- 주의: 국내 판별은 개발사·퍼블리셔 이름 정규식(`KR_COMPANY`)이라 틀릴 수 있음(Guild Wars는 제외 목록에 있음). 국내 게임 이미지는 FreeToGame 썸네일(365×206)
- 나중에: 국내 모바일 게임은 iTunes Search API(키 불필요, CORS 허용), 장르·이미지 보강은 RAWG(무료 키, 출처 링크 필수)를 후보로 검토. 게임트릭스(PC방 순위)는 공개 API 근거를 못 찾아 사용하지 않음

## 11차: 이미지 교체 → **원복됨** (2026-11-15)

> **현재 상태: 원복 완료.** Hero·장르 이미지는 다시 Steam 아트워크를 쓰고 `assets/` 폴더는 없음. 아래는 당시 시도한 내용이며, 다시 하고 싶으면 커밋 `e3aa040`에 SVG 10장과 코드 변경이 그대로 남아 있음(`git show e3aa040`). 원복 커밋으로 되돌렸으므로 필요하면 `git revert <원복 커밋>`으로 재적용 가능.

- **Hero 배경 3장**(`assets/hero/ai.svg`, `sale.svg`, `rank.svg`)과 **장르 타일 7장**(`assets/genre/rpg·action·horror·fps·strategy·adventure·simulation.svg`)을 **직접 그린 오리지널 SVG**로 교체. 게임 아트워크(Cyberpunk/Hades/ELDEN RING 등 Steam hero 이미지) 사용 제거 → 저작권 문제 없음
- 내용: AI = 별자리 같은 네트워크+중심 구체(보라), 할인 = 황금 할인 태그(앰버), 순위 = 별 달린 순위 막대(블루), 장르 = 성/슬래시/달밤 숲/조준경/육각 지도/산/농장 일러스트
- `data/hero-slides.js`(image·imageAlt), `data/mock/games.js`(GENRES.image), `index.html`(preload) 수정. 대체 텍스트(alt)도 새 그림에 맞게 변경
- **남긴 것: 게임 카드 표지(Steam CDN `library_600x900` 등)**. 실제 게임 목록을 보여주는 데이터라 유지. 그림을 바꾸려면 `assets/`의 SVG를 같은 파일명으로 덮어쓰면 됨(Hero는 1920×1000, 장르는 800×500 비율)
- SVG 생성 스크립트는 임시 폴더에만 있었고 저장소에는 없음. 수정이 필요하면 SVG를 직접 편집

## 10차: 키보드·태블릿 점검 (2026-11-15, 배포 주소에서 실제 입력으로 검증)

- Tab 이동 30단계: 건너뛰기 링크 → 로고 → 메뉴 → 검색 → Hero CTA·화살표·점 → 인기 전체보기 → 카드 → 최신 화살표·카드 순으로 논리적, 모든 단계 `:focus-visible` 윤곽선 표시 확인
- Hero 방향키(→ ←) 슬라이드 전환, 모바일 메뉴 Esc 닫힘 + 포커스가 토글 버튼으로 복귀 확인
- 태블릿 768px: 가로 넘침 없음, 레이아웃 정상. **문제 1건 수정**: Hero 좌우 화살표가 라벨/제목과 겹침 → 960px 이하에서 하단 오른쪽(점 줄)으로 이동 (`css/hero.css`). 600px 이하는 원래 화살표 숨김(스와이프)
- 검증 스크립트는 임시 폴더에 만들어 썼고 저장소에는 없음(다시 필요하면 Chrome `--remote-debugging-port` + Node 내장 WebSocket으로 재작성)

## 6차 점검 결과

확인 완료 (OK)
- JS 전 파일 문법 검사 통과 (`node --check`)
- 데스크톱 1440px / 모바일 390px 화면 확인 — 레이아웃 깨짐 없음 (모바일 햄버거 메뉴, Hero 줄바꿈, 인기 1위 카드 정상)
- `prefers-reduced-motion` 처리: 모든 CSS 파일(footer 제외) + hero/section 스크립트에 있음
- `:focus-visible` 전역 + 컴포넌트별 있음, 건너뛰기 링크(skip-link), `aria-live`, `aria-current`, Hero `inert` 처리 있음
- Loading(스켈레톤) / Empty / Error(다시 시도) 상태 구현됨 — `?mock=slow | empty | error` 로 확인 가능
- 이미지 실패 시 대체 이미지 → 그라데이션 폴백 동작 구현됨

이번에 수정한 것
- `css/base.css`: `--muted` `#6b7280` → `#5b6472` (연한 파랑 배경 `#f4f7fc` 위 대비 4.50 → 5.57, 작은 글자 기준 안전하게)
- `js/services/game-service.js`: API 요청 10초 제한 시간(`AbortController`) 추가 → 응답이 없을 때 로딩이 끝나지 않고 "다시 시도" 오류 화면으로 전환

## 다음에 할 일 (우선순위 순)

00. **19~23차 할인·신작·인기 순위·검색·게임 찾기 페이지**: 자동 검증은 끝남. 실제 폰에서 필터·더 보기 느낌 확인 후 사용자에게 배포 여부를 물어볼 것(차트 데이터는 스크립트를 돌려야 갱신됨 — 21차 '알아둘 것' 참고). 페이지 구현은 모두 끝남 — 이후는 아래 후보: 한글 이름 검색(보류 중, 22차)·카탈로그 확대·자동 갱신 워크플로 배포·이미지 라이선스·실제 LLM 연동(서버 필요)
0. **18차 변경 화면 확인** (데스크톱·태블릿·모바일 자동 검증은 끝남 — 위 18차 참고. 남은 것은 실제 폰·눈으로 보기): 375px·768px에서 좌우 여백 %와 갤러리 좌우 정렬, 카드 위 숫자·배지 크기, Hero 일시정지 버튼·점 줄 위치, 카드 클릭·키보드 포커스·긴 제목 말줄임. 이상 없으면 사용자에게 **배포 여부를 물어볼 것**(배포는 "배포해줘" 전까지 금지)
1. **실제 기기 수동 점검** (자동 점검은 끝남 — 아래 '10차' 참고). 남은 것: 실제 폰에서 Hero 스와이프·최신 게임 가로 스크롤 손맛 확인
2. **성능**: (2026-11-24 Lighthouse 12 실측, 배포 주소 — 27차 로그 참고) 모바일 성능 64·데스크톱 73, 접근성·SEO 100, 권장사항 96. CLS·favicon(28차)·Hero 이미지 지연(29차)은 배포·재측정 완료(33차). 모바일 LCP 는 5.6s(devtools 방식)로 일부 개선. 남은 것: ①모바일 LCP 추가 개선 — 웹폰트 로딩 시점 변경(30차 실험, 현재 방식 유지로 둠) ②렌더 차단 CSS·JS ③Steam 이미지 형식·크기
3. **이미지 라이선스**: `data/hero-slides.js`(Hero 3장)·`data/mock/games.js`(장르 타일 7장)의 Steam 아트워크는 개발용 임시. 공개 상태이므로 사용 조건 확인/교체 필요. SVG 교체(11·26차)와 무료 라이선스 사진 교체(34차) 모두 **사용자 요청으로 원복**함. 34차 사진과 패치는 `gamefinder-photos-backup-2026-12-03/`에 보관
4. **`footer.css`에 `prefers-reduced-motion` 없음** — footer에 애니메이션이 없으면 그대로 두어도 됨
5. **아직 없는 페이지** (구현: 메인 `#/`, 게임 상세 `#/game/:id`, 할인 게임 `#/sale`, 신작 `#/new`, 인기 순위 `#/rank`, 검색 `#/search`, 게임 찾기 `#/find`, AI 추천 `#/ai`) — **메뉴의 모든 페이지가 구현됨**. 남은 건 데이터·품질 개선(아래 6번·보류 항목) — 구현 시 `js/components/route-notice.js`의 `IMPLEMENTED` 배열에 추가
6. **데이터**: 장르 정보는 CheapShark에 없음 → 12차에서 FreeToGame과 제목이 겹치는 게임만 부분 보강. 전체를 채우려면 RAWG/IGDB 연동 필요(`game-service.js`의 `genres`). 인기 순위는 실제 순위가 아니라 "Metacritic 75+ / Steam 긍정 80%+ 중 리뷰 수 순" 기준

## 배포 (GitHub Pages)

- **사이트 주소: https://xorghks1010-xorghks.github.io/gamefinder/** (2026-11-15 배포, `main` 브랜치 루트 기준)
- 코드를 수정한 뒤 `cd gamefinder && git add -A && git commit && git push` 하면 1~2분 뒤 자동 반영됨
- 공개 저장소라 코드와 `docs/`가 누구에게나 보임. Hero·카드의 Steam 아트워크는 개발용 임시 이미지이므로 공개 상태에서 **라이선스 확인/교체**가 더 급해짐
- 배포 주소에서 CheapShark 실데이터 로딩 정상 확인(카드 39개, 오류 없음)

## 알아둘 것

- 개발용 URL 파라미터: `index.html?mock=slow|empty|error` → 예시 데이터/로딩/빈/오류 상태 확인
- 모션 검증 스크립트: 헤드리스 `--screenshot`은 가상 시간 때문에 transition·rAF 가 멈춰 부정확함 → Chrome `--remote-debugging-port` + Node(v26, 내장 WebSocket)로 실제 시간 측정 (예: 스크래치패드 `cdp.js`, 재작성 필요)
- 로컬 화면 확인 방법: Chrome 헤드리스는 창 폭이 약 500px 아래로 안 줄어서 모바일은 `390px` 폭 iframe에 넣어 찍어야 정확함
- git: `gamefinder/` 안에 **전용 저장소**가 있음 (`cd gamefinder && git log`). 첫 커밋 `56304f9` (2026-11-15), GitHub 연결됨(`origin` = https://github.com/xorghks1010-xorghks/gamefinder, **공개** 저장소). 기획서·진행 기록의 **작업용 원본은 상위 폴더**(`plan.md`, `gamefinder-project-plan.html`, `gamefinder-progress.md`)이고, 저장소 `gamefinder/docs/`에는 커밋 시점 **복사본**이 들어 있음 → 다음 커밋 때 상위 원본을 `docs/`에 다시 복사해서 함께 커밋할 것 (`progress.md`는 이름이 다름). 상위 저장소(my-portfolio)에서는 `gamefinder/`가 별도 저장소라 추적하지 않음
- 백업: `gamefinder-backup-2026-11-15/` = **9차(다크 톤) 작업 직전** 버전 (모션·AI 데모 포함, 다크 톤 미포함). 이전 백업은 삭제하고 새로 만듦. `gamefinder.7z`는 11/10 옛 압축본(그대로 둠)
- `CLAUDE.md`의 포트폴리오(스타일 D) 내용은 **별개 작업**이다. 이번 gamefinder 작업과 섞지 말 것. (`style-d-dark.html`은 반응형 CSS만 보완해 둠)

## 작업 로그

- **2026-11-15** — 1~5차 구현 상태를 코드로 확인. 6차 점검 중 명도 대비(`--muted`)와 API 타임아웃을 수정. 데스크톱/모바일 화면 캡처로 레이아웃 확인. 이 기록 파일 생성. (같은 날 포트폴리오 `style-d-dark.html`에 모바일 반응형 CSS도 추가 — 별개 작업)
- **2026-11-15 (이어서)** — 기존 백업 폴더 삭제 후 현재 버전으로 재생성. 7차 모션(motion.js/motion.css) 추가 및 실측 검증. 모바일 390px 확인.
- **2026-11-15 (이어서 2)** — AI 섹션 인터랙티브 데모(8차) 구현·검증, plan.md 04-3 수정.
- **2026-11-15 (이어서 3)** — 백업을 현재 버전으로 교체 후 9차 전체 다크 톤 적용·검증, plan.md 04-2 색상 표 갱신.
- **2026-11-15 (이어서 4)** — 다크 톤 후속 확인(오류·빈·실데이터 화면) 완료, 소소한 색 수정, Hero 이미지 preload/preconnect 적용.
- **2026-11-15 (이어서 5)** — gamefinder 전용 git 저장소 생성, 첫 커밋(31개 파일).
- **2026-11-15 (이어서 6)** — GitHub 공개 저장소 생성·push, GitHub Pages 배포(주소는 위 '배포' 참고).
- **2026-11-15 (이어서 7)** — 키보드·태블릿 점검(10차) 완료, 태블릿 Hero 화살표 겹침 수정.
- **2026-11-15 (이어서 8)** — 11차 이미지 교체: Hero·장르 이미지를 자체 제작 SVG 10장으로 교체(게임 표지는 유지).
- **2026-11-15 (이어서 9)** — 사용자 요청으로 11차 이미지 교체를 원복(Hero·장르 모두 Steam 아트워크로 복구, `assets/` 삭제). 이력은 `e3aa040`에 보존.
- **2026-11-15 (이어서 10)** — 12차: FreeToGame 국내 온라인 게임을 최신 게임 목록에 합치고 장르 보강, 출처 링크 추가.
- **2026-11-15 (이어서 11)** — 13차: 인기 TOP 5 에 편집 선정 국내 인기작 2개(KR 표시) 섞기.
- **2026-11-15 (이어서 12)** — 인기 섹션 제목에서 '글로벌' 삭제.
- **2026-11-15 (이어서 13)** — 14차: 게임 상세 페이지 구현(라우팅·가격 비교·Steam 위젯·FreeToGame 상세), 할인 링크 dealID 이중 인코딩 수정.
- **2026-11-15 (이어서 14)** — 15차: 상세 소개글 한국어화(국내 인기작 직접 작성 5개 + Chrome 내장 번역). 배포·커밋 보류 중.
- **2026-11-15 (이어서 15)** — 16차: Steam 상세 정보 미리 받아 저장(스크립트·35개 데이터·사이트 연동·자동 갱신 워크플로). 배포·커밋 보류 중.
- **2026-11-15 (이어서 16)** — 17차: 로고·Home 클릭 동작 다듬기. 배포·커밋 보류 중.
- **2026-11-15 (이어서 17)** — 15~17차 배포(`6da54db`), 배포 주소에서 상세(소개·스크린샷·요구사항·번역 버튼)·로고 동작 확인. 자동 갱신 워크플로는 토큰 권한 문제로 보류.
- **2026-11-19** — 18차: 반응형 좌우 여백을 %로, 카드 위 숫자·배지 크기를 clamp 반응형으로, 접근성 점검 후 6개 항목 수정(날짜 배지 대비·읽기, Hero 일시정지 버튼, 점 터치 크기, 카드 링크를 제목으로, aria-live 범위). 코드 검토·문법 검사만 했고 브라우저 확인·커밋·배포 전.
- **2026-11-19 (이어서)** — 18차 배포(`24cfffd`), 배포 주소에서 새 CSS 반영 확인. 검증 중 찾은 인기 카드 클릭·포커스 링 버그 2건과 작은 글씨 14px 통일 포함. 자동 갱신 워크플로(`.github/`)는 토큰 권한 문제로 이번에도 제외.
- **2026-11-19 (이어서 2)** — 19차: 할인 게임 페이지(`#/sale`) 구현·검증(스토어 필터·정렬 4종·더 보기·상태 화면·주소 상태 복원), 화면 전환을 3개 뷰로 일반화. 배포·커밋 전.
- **2026-11-19 (이어서 3)** — 20차: 신작 페이지(`#/new`) 구현·검증, 할인 페이지 코드를 `list-page.js` + `page-configs.js` 설정 방식으로 공통화, 신작용 카드(`release`) 추가. 배포·커밋 전.
- **2026-11-19 (이어서 4)** — 21차: 인기 순위 페이지(`#/rank`) 구현·검증(TOP 100, 순위 카드 `rankrow`), 메인·순위가 같은 후보 풀(Metacritic 상위 8페이지)을 쓰도록 변경해 메인 3위가 Cyberpunk 2077로 바뀜. 커밋·배포 전.
- **2026-11-19 (이어서 5)** — 21차 변경: 인기 순위를 리뷰 수 기준에서 **Steam 공식 인기 차트 기준**으로 교체(순위 변동·기준일 포함), `scripts/fetch-charts.mjs`·`data/charts/` 추가, 메인 TOP 5 도 차트 기준으로, 상세의 무료 게임 이름·'무료 플레이' 오표시 수정. 차트가 없으면 리뷰 수 순위로 대체. 커밋·배포 전.
- **2026-11-19 (이어서 6)** — 22차: 검색 페이지(`#/search`) 구현·검증(CheapShark·인기 차트·FreeToGame 합쳐 관련도순, 한글 별칭 5개, 검색어 지원을 `list-page.js`에 추가). 커밋·배포 전.
- **2026-11-19 (이어서 7)** — 한글 이름 검색은 사용자가 보류(22차에 계획 기록). 23차: 게임 찾기 페이지(`#/find`) 구현·검증, `scripts/fetch-catalog.mjs` 로 인기 게임 583개 카탈로그(`data/catalog/`) 수집(약 17분), 목록 페이지 컴포넌트에 칩 그룹 여러 개·다중 선택·'지원하지 않는 필터' 안내·전체 개수 표시 추가. 커밋·배포 전.
- **2026-11-19 (이어서 8)** — 사용자 지적: 태그(장르·플레이 방식) 단어로 검색하면 안 나옴 → 재현 후 수정(검색·게임 찾기 키워드가 분류 단어를 인식, 검색에 안내 박스). 22차 항목에 기록. 커밋 전.
- **2026-11-19 (이어서 9)** — 사용자 지적: 게임 찾기에서 검색이 안 나옴 → 재현(카탈로그 밖 게임 0개) 후 수정(키워드 검색이 전체 검색으로 보충, 칩 필터 시 안내+검색 링크). 22차 항목에 기록. 커밋 전.
- **2026-11-19 (이어서 10)** — 사용자 지적: 검색이 안 되고 계속 '게임 정보를 불러오지 못했습니다' → 원인은 file:// 에서 로컬 JSON 을 못 읽는 것(게임 찾기 항상 실패, 순위 조용히 대체). 차트·카탈로그를 `.js` 로 바꿔 `<script>` 로 로드, 스크립트도 `.js` 생성. file://·http:// 동일 동작 확인. 22차 항목에 기록. 커밋 전.
- **2026-11-19 (이어서 11)** — 사용자 요청: 검색이 오래 걸리면 동그란 로딩 표시 → 목록 페이지 로딩을 스피너로 교체(0.25초 지연, 더 보기 버튼 포함, 모션 줄이기 대응). 22차 항목에 기록. 커밋 전.
- **2026-11-19 (이어서 12)** — 19~23차 + 검색 보강 **배포**(`8a771b9`·`125025d`·`c752aa3`·`a4c251e`, `24cfffd..a4c251e`). 배포 주소에서 확인: 메인 TOP 5(CS2·Dota 2·PUBG·국내 2)·메인 최신 8/할인 카드·할인 24·신작 38·인기 순위(접속자 수·변동·기준일)·게임 찾기 583개(RPG+협동 45)·검색(`elden` 5·`rpg` 20)·`lethal` 9·상세 CS2·PEAK('가격 정보가 없습니다') 모두 정상, **CheapShark 속도 제한 오류 없음**(메인 인기 섹션은 차트 사용으로 요청 증가 없음), JS 오류 없음. 콘솔에 남는 것: `favicon.ico` 404(원래 없음)·이미지 `ERR_BLOCKED_BY_ORB`(Steam 표지가 없는 게임의 대체 이미지 시도, 폴백 처리됨). 자동 갱신 워크플로(`.github/`)는 여전히 토큰 권한 문제로 미배포. `docs/progress.md` 복사본은 다음 커밋 때 다시 복사.
- **2026-11-19 (이어서 13)** — 24차: AI 추천 페이지(`#/ai`) 구현·검증(4단계 마법사, 자체 추천 알고리즘 `recommend.js`, 결과 주소 저장·공유). 정적 사이트라 실제 LLM 대신 규칙 기반으로 구현(안내문에 명시). `main.js` 맞춤 페이지 등록(`pageFactories`) 추가. 커밋·배포 전.
- **2026-11-19 (이어서 14)** — 24차 AI 추천 **배포**(`51aecbf`, `a4c251e..51aecbf`). 배포 주소에서 실제 클릭으로 확인: 메인 CTA·메뉴 → 1단계(PC 선택 가능·콘솔 비활성, '준비 중' 안내 없음) → 2단계 3개 선택 → 결과 5개(Borderlands 2 90%·DARK SOULS II·Hades II·Nioh 2·Monster Hunter: World) → 공유 주소 직접 접속 정상 → 할인 24·신작 38·순위·찾기 583·검색 20·메인 TOP 5 회귀 정상, JS 오류 없음. 이제 메뉴의 모든 페이지가 배포됨. `docs/progress.md` 복사본은 다음 커밋 때 다시 복사.
- **2026-11-19 (이어서 15)** — 사용자 지적 2건: (1) 게임 찾기에서 AION 2 이미지가 없음 → Steam 이 최근 출시작 이미지 주소를 해시 방식으로 바꿨음, `fetch-images.mjs` + `images.js` 로 50개 누락 → 0개. (2) FPS·TPS 가 전부 '액션' → SteamSpy 태그로 17개 세부 분류(`fetch-tags.mjs`, `tags.js`) 추가, 게임 찾기 필터·검색 단어·메인 타일·AI 추천에 반영. 커밋·배포 전.
- **2026-11-19 (이어서 16)** — 25차 **배포**(`12b8a66`, `51aecbf..12b8a66`). 배포 주소에서 확인: **583개 전부 이미지 로드(누락 0개)**·AION 2 카드 표지 정상·인기 순위 98개 카드 이미지 전부 정상(스크롤하며 확인 — 처음 6개가 비어 보인 건 `loading=lazy` 지연 로딩 때문)·세부 분류 필터(FPS 57·TPS 19·FPS+멀티 37·소울라이크 14·공포 40)·검색 `fps`·메인 타일 3개 링크·AI 추천·메인 TOP 5·할인 24·신작 38 정상, JS 오류 없음. `docs/progress.md` 복사본은 다음 커밋 때 다시 복사.
- **2026-11-24 (26차)** — 이미지 라이선스: 커밋 `e3aa040`의 SVG 10장(`assets/hero`·`assets/genre`)을 복원하고 `hero-slides.js`·`data/mock/games.js`·`index.html`(preload) 경로를 다시 SVG로 교체(이전 원복 이후 코드가 바뀌어 `git revert` 대신 수동 적용, `find` 필터 등 최신 코드 유지). 푸터 문구를 '게임 표지 이미지: Steam… · 배너·장르 일러스트: GameFinder 제작'으로 수정. 미커밋·미배포.
- **2026-11-24 (26차 원복)** — 사용자 요청으로 26차 이미지 교체(SVG)·푸터 문구 수정을 전부 원복. Hero·장르 타일은 다시 Steam 아트워크, `assets/` 없음. 코드는 `12b8a66` 상태와 동일.
- **2026-11-24 (27차)** — Lighthouse 12 실측(배포 주소, 코드 수정 없음). 모바일(느린 4G·4배 CPU): 성능 **64**·접근성 100·권장사항 96·SEO 100, FCP 2.9s·**LCP 7.7s**·TBT 240ms·CLS 0·TTI 10.7s. 데스크톱: 성능 **73**·FCP 0.8s·LCP 1.3s·TBT 0·**CLS 0.73**. 원인: ①LCP 요소는 첫 Hero 이미지(218KB)인데 로드에만 7s — 전체 전송 2.1MB 중 Steam 이미지 1.6MB(요청 78개, 이미지 22개)가 대역폭을 나눠 씀 ②CLS 는 `section#ai`(페이지 3744px 아래)가 위쪽 섹션의 카드 로드 뒤 밀려서 발생(스켈레톤 높이와 실제 높이 불일치 추정) ③렌더 차단: Pretendard CSS(jsdelivr, 약 1.4s 추정)·CSS/JS 파일 다수(약 1.4s) ④이미지 형식·크기 절감 추정 약 1.4MB(Hero 2번째 464KB) ⑤`/favicon.ico` 404(콘솔 오류, 권장사항 96의 원인) ⑥캐시 TTL 10분(GitHub Pages 고정). 리포트 파일은 스크래치패드 `lh/`(임시).
- **2026-12-01 (28차)** — CLS·favicon 수정. **CLS 원인**(27차의 '스켈레톤 높이 불일치' 추정은 틀림): JS 실행 전 Hero·섹션이 비어 있어 `#ai` 가 첫 화면에 그려졌다가 밀림. 수정: `hero.css` 에 `.gf-hero:empty` 높이(화면 폭별로 viewport 와 동일하게), `sections.css` 에 빈 섹션 `min-height:100vh`. 목록 페이지(`#/sale`·`#/new` 등, 수정 전 0.46~0.54)는 `list-page.css` 에서 `.gf-page{min-height:100vh}`, 로딩 중 개수 줄 자리 확보·하단 안내문 숨김. `favicon.svg`(헤더 게임패드 로고) 추가. 로컬 측정(헤드리스 Chrome, JS 400ms 지연): 메인 1350px 0.73→0, 390px 0.47→0, 768·1920px 0, `#/sale`·`#/new`·`#/rank`·`#/find`·`#/search?q=elden` 0(`?q=rpg` 는 분류 안내 박스 때문에 0.02), JS 오류·404 없음. Lighthouse 재측정은 안 함. **커밋·배포 전.**
- **2026-12-01 (29차)** — 모바일 LCP 개선: 숨어 있는 Hero 2·3번째 이미지(464KB·199KB)가 첫 이미지(218KB)와 동시에 내려와 대역폭을 나눠 씀 → `hero.js` 에서 `data-src` 로 두었다가 첫 이미지 로드(성공·실패) 후, 또는 슬라이드 전환·끌기 시 받음. 로컬 Lighthouse 12 모바일(`--throttling-method=devtools`, **HTTP/2+gzip**, 각 3회 중앙값): LCP **7.7s → 5.6s**, 점수 62 → 65. 수정 전 값이 배포 실측(7.7s)과 일치. **측정 주의**: HTTP/1.1 로컬 서버에서는 JS 가 늦게 실행돼 경합이 재현되지 않고(차이 없음), 기본 시뮬레이션 방식은 반대로(7.7→9.9s) 나옴. PC·모바일에서 슬라이드 3장 로드·CLS 0·JS 오류 없음 확인. **커밋·배포 전.**
- **2026-12-01 (30차, 실험만 — 프로젝트 코드 변경 없음)** — 29차 이후 첫 Hero 이미지와 가장 많이 겹치는 것은 웹폰트(약 315KB). 인기 2위 카드 이미지(404KB)는 첫 이미지가 거의 끝난 뒤에 받아 효과가 작을 것으로 판단. 임시 복사본 실험(HTTP/2+gzip, devtools throttling, 3회 중앙값): 현재 LCP 5.6s/63점 · 폰트 CSS `media=print` 비동기 5.6s/64점(효과 없음) · **`load` 이후에 폰트 CSS 추가 3.5s/70점**(TBT 412→654ms, 실험실 CLS 0). 대가: 느린 회선에서 처음 몇 초는 시스템 글꼴로 보이다가 Pretendard 로 바뀜. **적용 여부는 사용자 결정 대기.**
- **2026-12-01 (31차)** — 30차 폰트 방식은 선택이 없어 추천안(현재 유지)대로. **데이터 갱신**: 스크립트 5개 실행(steam → charts → catalog → tags → images). 차트 집계일 11/17 → **11/30**(98개, 7개 교체), 카탈로그 583 → **574개**(28개 빠지고 19개 추가), 세부 분류 403/602, 이미지 주소 82개, `data/steam` 상세는 대상 교체로 21개 삭제·18개 추가(5개 appid 는 Steam 이 정보를 안 줌). 확인: 메인·순위·찾기·FPS 필터·검색·상세 JS 오류 없음, 카탈로그 574개 모두 표지 또는 가로 이미지 있음. **알아둘 것**: 카탈로그 후보가 매번 바뀌는 목록(차트·`data/steam`·Metacritic 상위 8페이지)이라 갱신하면 ARK: Survival Ascended·FINAL FANTASY VII REBIRTH·Sifu·Far Cry 4 같은 게임도 빠짐(`known.json` 에는 남음) — 한 번 받은 게임을 유지하도록 바꿀지 검토. **커밋·배포 전.**
- **2026-12-01 (32차)** — 카탈로그 유지 수정: `scripts/fetch-catalog.mjs` 후보를 "지금의 후보 + 예전에 받은 게임(`known.json`, skip 제외)"으로 바꿈. 갱신 때 Steam 이 정보를 안 주면 예전 정보를 유지. 빼려면 `known.json` 에 `"skip": true`. 재생성 결과 574 → **602개**(31차에서 빠진 28개 복구, 중복 0), 태그 403개, 이미지 주소 갱신. 602개 모두 표지/가로 이미지 확인. 개수는 갱신할수록 조금씩 늘고, 30일마다 전체 재수집(약 17분). **커밋·배포 전.**
- **2026-12-01 (33차)** — 28·29·31·32차 **배포**(`9839ea2`·`27541c1`·`25182af`, `12b8a66..25182af`, Pages 빌드 완료. 위 항목들의 '커밋·배포 전'은 이 시점에 해소). `.github/` 는 이번에도 제외. 배포 주소 확인: 메인(1350·390px)·할인·신작·순위·찾기·검색·AI·상세 CLS 0·JS 오류·404 없음, 카탈로그 602개. **Lighthouse 12(3회)**: 데스크톱(simulate) 성능 92~95·LCP 1.5~1.8s·CLS 0(27차 73점·CLS 0.73) / 모바일 **devtools** 방식(27차와 같은 방식) LCP 7.7 → **5.4~5.7s**, 성능 63~65(27차 64 — 점수는 그대로, TBT 240 → 390~440ms) / 모바일 simulate 방식은 66~68점·LCP 7.9~8.6s(수정 전 같은 방식 측정값 없음) / 접근성·권장사항·SEO 100(권장사항 96 → 100). `docs/progress.md` 복사본에는 33차가 없음 → 다음 커밋 때 다시 복사.
- **2026-12-03 (34차)** — Hero 3장·장르 타일 7장을 Steam 아트워크에서 **무료 라이선스 사진**(CC0·퍼블릭 도메인 표시, WebP, 합계 약 760KB)으로 교체(사용자 선택). 수정: `hero-slides.js`, `data/mock/games.js`, `index.html`(preload), `footer.js`(출처 문구·링크), 새 폴더 `assets/photos/`(`credits.html` 포함). file:// 로 1440·390px 확인: 사진 10장 로드, 가로 넘침·JS 예외 없음. Hero 이미지가 작아졌지만(2·3번째 464→107KB, 199→70KB) LCP 재측정은 안 함. **커밋·배포 전.**
- **2026-12-03 (34차 원복)** — 사용자 요청으로 34차 사진 교체를 원복(코드는 `25182af` 상태). 사진 10장·`credits.html`·변경 패치는 상위 폴더 `gamefinder-photos-backup-2026-12-03/`에 보관.
- **2026-12-03 (35차)** — 콘솔 게임(PS5·Xbox Series X|S·Switch) 추가, RAWG 사용. `scripts/fetch-console.mjs`(키: `my-portfolio/.rawg-key`, 요청 92회) → `data/console/games.js` 2,263개(PS5 1196·Xbox 1062·Switch 1493, RAWG 는 Switch 2 미구분). 검색·게임 찾기(플랫폼 칩)·상세(`#/game/rawg-<id>`)·메인 플랫폼 타일·푸터 출처 연결, 악센트 무시 검색(pokemon→Pokémon). 가격 정보 없음, AI 추천은 PC 만. file:// Chrome 으로 확인, JS 예외 없음. **커밋·배포 전. `data/console/` 은 `.git/info/exclude` 로 제외 — RAWG 약관의 재배포 제한 때문에 허용 여부를 문의한 뒤 결정.** 데이터 없이 코드만 배포하면 콘솔 필터가 오류 화면이 됨.
- **2026-12-03 (36차)** — **한글 검색** 추가(22차 보류분 재개). `scripts/fetch-names-ko.mjs`(Wikidata CC0 데이터를 QLever 로 조회 — 공식 SPARQL 은 504·429) → `data/names/ko.js` 5,531개 게임, 직접 관리 사전 `data/korean-aliases.js`(시리즈명·줄임말). `game-service.js` `nameQuery()` 가 검색·게임 찾기에 적용, 결과 카드에 한국어 이름 병기(있는 게임만). AI 추천의 게임 고르기 검색은 아직 영어만. file:// Chrome 확인. **커밋·배포 전**(35차 콘솔 작업과 같은 파일을 수정함 — 따로 배포하려면 분리 필요).
