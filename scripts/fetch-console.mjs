// 콘솔(PS5 · Xbox Series X|S · Nintendo Switch) 게임 목록을 RAWG 에서 미리 받아 data/console/games.js 로 저장합니다.
//   node scripts/fetch-console.mjs
// API 키: 환경 변수 RAWG_KEY 또는 저장소 바깥의 ../.rawg-key 파일. 키는 결과 파일에 들어가지 않습니다.
// 주의: RAWG 약관은 데이터 재배포를 제한합니다. data/console/ 은 허용 여부를 확인하기 전까지 커밋하지 않습니다.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const key = (process.env.RAWG_KEY || await readFile(new URL('../.rawg-key', root), 'utf8')).replace(/^\uFEFF/, '').trim();
const PLATFORM = { 187: 'ps5', 186: 'xbox', 7: 'switch2', 4: 'pc' };   // RAWG 는 Switch 2 를 따로 구분하지 않음
const GENRES = ['Action', 'Adventure', 'RPG', 'Strategy', 'Simulation', 'Sports', 'Racing', 'Indie', 'Casual', 'Massively Multiplayer'];
const MODE = { singleplayer: 'single', multiplayer: 'multi', 'co-op': 'coop', pvp: 'pvp' };
const SUB = { fps: 'fps', 'third-person-shooter': 'tps', shooter: 'shooter', 'battle-royale': 'battleroyale', horror: 'horror', puzzle: 'puzzle',
  platformer: 'platformer', fighting: 'fighting', 'rogue-like': 'roguelike', roguelike: 'roguelike', 'rogue-lite': 'roguelike',
  'souls-like': 'soulslike', metroidvania: 'metroidvania', 'open-world': 'openworld', survival: 'survival', sandbox: 'sandbox',
  'turn-based': 'turnbased', 'city-builder': 'citybuilder', 'story-rich': 'storyrich' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let requests = 0;
async function api(params) {
  const url = 'https://api.rawg.io/api/games?' + new URLSearchParams({ ...params, key });
  for (let n = 1; ; n++) {
    requests++;
    const res = await fetch(url, { headers: { 'User-Agent': 'GameFinder-script' }, signal: AbortSignal.timeout(60000) }).catch(() => null);
    if (res && res.ok) return res.json();
    if (n >= 4) throw new Error('RAWG request failed: ' + (res ? res.status : 'network'));   // 키가 담긴 주소는 출력하지 않음
    await sleep(5000 * n);
  }
}

const games = new Map();
const uniq = (a) => [...new Set(a.filter(Boolean))];
function add(g) {
  const p = uniq((g.platforms || []).map((x) => PLATFORM[x.platform.id]));
  if (!p.some((x) => x !== 'pc') || (g.tags || []).some((t) => t.slug === 'nsfw')) return;
  const slugs = (g.genres || []).map((x) => x.slug).concat((g.tags || []).map((x) => x.slug));
  games.set(g.id, {
    id: g.id, slug: g.slug, name: g.name, released: g.released || '', image: g.background_image || '', metacritic: g.metacritic || 0, added: g.added || 0,
    genres: (g.genres || []).map((x) => x.name).filter((x) => GENRES.includes(x)),
    tags: uniq(slugs.map((s) => MODE[s])), sub: uniq(slugs.map((s) => SUB[s])), platforms: p
  });
}

const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date();
for (const id of [187, 186, 7]) {
  for (const [query, pages] of [[{ ordering: '-added' }, 25], [{ ordering: '-added', dates: '2025-01-01,' + iso(today) }, 15]]) {
    for (let page = 1; page <= pages; page++) {
      const data = await api({ ...query, platforms: id, page, page_size: 40 });
      data.results.forEach(add);
      if (!data.next) break;
      await sleep(500);
    }
  }
  console.log(PLATFORM[id], '완료 · 누적', games.size);
}

const items = [...games.values()].sort((a, b) => b.added - a.added);
await mkdir(new URL('data/console/', root), { recursive: true });
await writeFile(new URL('data/console/games.js', root),
  '// 자동 생성(scripts/fetch-console.mjs) — 직접 고치지 마세요. 데이터·이미지: RAWG (https://rawg.io)\n' +
  '(window.GameFinder = window.GameFinder || {}).consoleData = ' + JSON.stringify({ updatedAt: today.toISOString(), items }) + ';\n');
console.log('저장', items.length, '개 · 요청', requests, '회');
