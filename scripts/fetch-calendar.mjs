/*
 * 출시 캘린더 데이터 받기 — 신작 페이지(#/new)의 월간 캘린더용
 *   node scripts/fetch-calendar.mjs   (Node 18+, API 키 불필요, 요청 약 40회·1분 안팎)
 *
 * 출처: Steam 공개 API IStoreQueryService/Query (브라우저는 CORS 때문에 직접 못 읽어 미리 받아 둠)
 *   - 출시 예정: coming_soon_only + sort 13(인기 출시 예정순) 상위 UPCOMING_MAX 개
 *       · 정확한 날짜가 있는 게임(coming_soon_display = date_full)만 날짜 칸에 넣음
 *       · 월만 정해진 게임(date_month)은 그 달의 "이달 중 출시" 목록으로
 *       · 분기·연도·'출시 예정'·'발표 예정'은 날짜를 알 수 없어 넣지 않음
 *   - 최근 출시: released_only + sort 20(최근 출시 인기순) 상위 RECENT_MAX 개 중
 *       지난달 1일 이후 출시 + Steam 리뷰 MIN_REVIEWS 개 이상 (출시 RECENT_GRACE_DAYS 일 이내는 MIN_REVIEWS_NEW 개 이상)
 *   - 날짜: 한국 시간(Asia/Seoul) 기준 — Steam 맞춤 캘린더(보는 사람의 시간대)와 같음.
 *       (Steam 상점 페이지의 출시일 글자는 미국 태평양 시간 기준이라, 밤에 출시되는 게임은 하루 다르게 보일 수 있음. 예: 레이튼 교수와 증기의 신세계 = 상점 12/9, 한국 12/10 00시)
 *   - 범위: Steam 이 사람마다 추천하는 게임(찜·라이브러리·취향)은 공개 목록에 없어 가져올 수 없음 — 공개 인기순 목록만 사용
 *   - 이름·소개: 한국어(Steam 이 한국어 이름을 주는 게임만 한국어)
 *   - 세부 분류: Steam 태그 중 가중치 상위 SUB_TOP_N 개 안의 태그만 (scripts/fetch-tags.mjs 와 같은 17개 분류)
 *
 * 결과 (img 는 data/catalog/images.js 와 같은 형식 — 해시가 든 파일 경로):
 *   data/calendar/releases.js → GameFinder.calendarData = { asOf, from(YYYY-MM), to(YYYY-MM), items: [...] }   ← 캘린더 화면(메인·신작)
 *     item = { id, n(이름), d(YYYY-MM-DD) | m(YYYY-MM), r(1 = 출시됨), p(인기 순서, 작을수록 인기), s[세부 분류 id], k[태그 이름 최대 3개], img{ t, h(가로), s(작은 캡슐) } }
 *   data/calendar/details.js → GameFinder.calendarDetail = { <id>: { desc, dev, c(세로 표지), r(키아트) } }          ← 게임 상세 페이지에서만 불러옴(메인을 가볍게)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'data', 'calendar');
const OUT_JS = path.join(OUT_DIR, 'releases.js');
const OUT_DETAIL = path.join(OUT_DIR, 'details.js');
const UA = 'GameFinder-portfolio/1.0 (static site data refresh)';
const API = 'https://api.steampowered.com/IStoreQueryService/Query/v1/';

const UPCOMING_MAX = 2000;       // 정확한 날짜가 있는 게임: 상위 500개 중 약 76개 → 2000개 중 약 140개
const RECENT_MAX = 1500;         // 지난달 이후 출시·리뷰 50+: 상위 800개 중 약 200개 → 1500개 중 약 280개
const PAGE = 100;
const MIN_REVIEWS = 50;          // 신작 페이지의 기존 기준과 같음
const MIN_REVIEWS_NEW = 10;      // 막 출시된 게임은 리뷰가 쌓이기 전이라 기준을 낮춤
const RECENT_GRACE_DAYS = 7;
const SUB_TOP_N = 8;
// 성인 게임 제외: Steam 콘텐츠 표시 3(성인 전용 성적 콘텐츠)·4(잦은 노출·성적 콘텐츠)가 있는 게임
// (1 '일부 노출'과 사용자 태그 'Sexual Content'·'Nudity' 는 위처 3·사이버펑크·GTA 같은 일반 게임도 해당돼 기준으로 쓰지 않음)
const ADULT_DESCRIPTORS = [3, 4];
const TZ = 'Asia/Seoul';

// scripts/fetch-tags.mjs 의 SUB 와 같은 대응표 (사이트의 세부 분류 id → Steam 태그 영어 이름)
const SUB = {
  fps: ['FPS'], tps: ['Third-Person Shooter'], shooter: ['Shooter'], battleroyale: ['Battle Royale'],
  horror: ['Horror'], puzzle: ['Puzzle'], platformer: ['Platformer', '2D Platformer', '3D Platformer'],
  fighting: ['Fighting'], roguelike: ['Roguelike', 'Roguelite', 'Roguelike Deckbuilder', 'Action Roguelike'],
  soulslike: ['Souls-like'], metroidvania: ['Metroidvania'], openworld: ['Open World'], survival: ['Survival'],
  sandbox: ['Sandbox'], turnbased: ['Turn-Based Strategy', 'Turn-Based Combat', 'Turn-Based Tactics', 'Turn-Based'],
  citybuilder: ['City Builder'], storyrich: ['Story Rich']
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) return res.json();
    if (i >= tries) throw new Error(`HTTP ${res.status} ${url.slice(0, 120)}`);
    await sleep(res.status === 429 ? 60000 : 3000);
  }
}

async function tagNames(lang) {
  const j = await getJson(`https://api.steampowered.com/IStoreService/GetTagList/v1/?language=${lang}`);
  const map = {};
  for (const t of j.response?.tags || []) map[t.tagid] = t.name;
  return map;
}

async function query(filters, sort, max) {
  const out = [];
  for (let start = 0; start < max; start += PAGE) {
    const input = {
      query: { start, count: PAGE, sort, filters: { ...filters, type_filters: { include_games: true } } },
      context: { language: 'koreana', country_code: 'KR' },
      data_request: { include_basic_info: true, include_release: true, include_tag_count: 20, include_assets: true, include_reviews: true }
    };
    const j = await getJson(API + '?input_json=' + encodeURIComponent(JSON.stringify(input)));
    const items = j.response?.store_items || [];
    out.push(...items);
    if (items.length < PAGE) break;
    await sleep(800);
  }
  return out;
}

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const dayOf = (unix) => dayFmt.format(new Date(unix * 1000));   // YYYY-MM-DD (한국 시간)
// 월만 정해진 게임은 Steam 이 그 달 말일(미국 태평양 시간)로 저장해 한국 시간으로 바꾸면 다음 달 1일이 될 수 있음 → 월은 태평양 시간으로 계산
const pacificFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
const monthOf = (unix) => pacificFmt.format(new Date(unix * 1000)).slice(0, 7);

function img(a) {
  if (!a) return null;
  const t = String(a.last_modified || (a.asset_url_format || '').match(/\?t=(\d+)/)?.[1] || '');
  const o = { t };
  if (a.library_capsule) o.c = a.library_capsule;
  if (a.header) o.h = a.header;
  if (a.library_hero) o.r = a.library_hero;
  if (a.small_capsule) o.s = a.small_capsule;
  return Object.keys(o).length > 1 ? o : null;
}

function subsOf(it, en) {
  const top = (it.tags || []).slice().sort((a, b) => b.weight - a.weight).slice(0, SUB_TOP_N).map((t) => en[t.tagid]);
  return Object.keys(SUB).filter((id) => SUB[id].some((name) => top.includes(name)));
}

function isAdult(it) {
  return (it.content_descriptorids || []).some((c) => ADULT_DESCRIPTORS.includes(c));
}

function row(it, en, ko, p) {
  const tags = (it.tags || []).slice().sort((a, b) => b.weight - a.weight);
  const o = {
    id: String(it.appid || it.id),
    n: (it.name || '').trim(),
    p,
    s: subsOf(it, en),
    k: tags.map((t) => ko[t.tagid] || en[t.tagid]).filter(Boolean).slice(0, 3)
  };
  const desc = (it.basic_info?.short_description || '').trim();
  if (desc) o.desc = desc;
  const dev = (it.basic_info?.developers || []).map((d) => d.name).filter(Boolean)[0];
  if (dev) o.dev = dev;
  const im = img(it.assets);
  if (im) o.img = im;
  return o;
}

async function main() {
  const [en, ko] = [await tagNames('english'), await tagNames('koreana')];
  console.log(`태그 이름 ${Object.keys(en).length}개`);

  const now = Date.now() / 1000;
  const today = dayOf(now);
  const [y, m] = today.split('-').map(Number);
  const from = (m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`) + '-01';   // 지난달 1일
  const limit = `${y + 2}${today.slice(4)}`;                                                    // 2년 뒤까지만

  const upcoming = await query({ released_only: false, coming_soon_only: true }, 13, UPCOMING_MAX);
  const recent = await query({ released_only: true }, 20, RECENT_MAX);
  console.log(`받음: 출시 예정 ${upcoming.length}개, 최근 출시 인기 ${recent.length}개`);

  const byId = new Map();
  const stat = { day: 0, month: 0, skippedVague: 0, released: 0, adult: 0 };
  const adultNames = [];
  const notAdult = (it) => { if (!isAdult(it)) return true; stat.adult++; adultNames.push(it.name); return false; };

  recent.filter(notAdult).forEach((it, i) => {
    const t = it.release?.steam_release_date || it.release?.original_release_date;
    if (!t || it.release?.is_coming_soon) return;
    const d = dayOf(t);
    if (d < from || d > today) return;
    const reviews = it.reviews?.summary_filtered?.review_count || 0;
    const fresh = now - t < RECENT_GRACE_DAYS * 86400;
    if (reviews < (fresh ? MIN_REVIEWS_NEW : MIN_REVIEWS)) return;
    const o = row(it, en, ko, i);
    o.d = d; o.r = 1;
    if (!o.n || byId.has(o.id)) return;
    byId.set(o.id, o); stat.released++;
  });

  upcoming.filter(notAdult).forEach((it, i) => {
    const rel = it.release || {};
    const disp = rel.coming_soon_display;
    const o = row(it, en, ko, i);
    if (!o.n || byId.has(o.id)) return;
    if (disp === 'date_full' && rel.steam_release_date) { o.d = dayOf(rel.steam_release_date); stat.day++; }
    else if (disp === 'date_month' && rel.steam_release_date) { o.m = monthOf(rel.steam_release_date); stat.month++; }
    else { stat.skippedVague++; return; }
    if ((o.d || o.m + '-31') < from) return;   // 날짜가 지났는데 아직 '출시 예정'인 게임(연기)은 제외
    if ((o.d || o.m + '-01') > limit) return;  // 2099-12-31 같은 임시 날짜 제외
    byId.set(o.id, o);
  });

  const items = [...byId.values()].sort((a, b) => (a.d || a.m).localeCompare(b.d || b.m) || a.p - b.p);
  const months = items.map((x) => (x.d || x.m).slice(0, 7));
  const out = {
    asOf: today,
    from: from.slice(0, 7),
    to: months.reduce((a, b) => (b > a ? b : a), from.slice(0, 7)),
    items
  };

  await mkdir(OUT_DIR, { recursive: true });
  // 상세 페이지에서만 쓰는 필드(소개·개발사·큰 이미지 경로)는 details.js 로 옮김
  const detail = {};
  for (const x of items) {
    const d = {};
    if (x.desc) d.desc = x.desc;
    if (x.dev) d.dev = x.dev;
    if (x.img?.c) d.c = x.img.c;
    if (x.img?.r) d.r = x.img.r;
    if (Object.keys(d).length) detail[x.id] = d;
    delete x.desc; delete x.dev;
    if (x.img) { delete x.img.c; delete x.img.r; }
  }
  const HEAD = '// 자동 생성 파일 — scripts/fetch-calendar.mjs 가 만듭니다. 직접 고치지 마세요.\n(window.GameFinder = window.GameFinder || {}).';
  await writeFile(OUT_JS, HEAD + 'calendarData = ' + JSON.stringify(out) + ';\n', 'utf8');
  await writeFile(OUT_DETAIL, HEAD + 'calendarDetail = ' + JSON.stringify(detail) + ';\n', 'utf8');
  console.log(`완료: ${items.length}개 저장 (최근 출시 ${stat.released}, 날짜 확정 ${stat.day}, 월만 확정 ${stat.month}, 날짜 불명확 제외 ${stat.skippedVague}, 성인 게임 제외 ${stat.adult}) — ${out.from} ~ ${out.to}`);
  if (process.env.SHOW_ADULT) console.log('성인 게임 제외 목록:', adultNames.join(' | '));
}

main().catch((e) => { console.error(e); process.exit(1); });
