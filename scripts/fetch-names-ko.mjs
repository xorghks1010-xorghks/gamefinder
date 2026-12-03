// 게임의 한국어 이름·별칭을 Wikidata(CC0)에서 받아 data/names/ko.js 로 저장합니다. 한글 검색에 씁니다.
//   node scripts/fetch-names-ko.mjs
import { writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HANGUL = /[가-힣]/;

// Wikidata 공식 SPARQL 은 이 조회에서 시간 초과(504)·속도 제한(429)이 나서, 같은 데이터를 제공하는 QLever(프라이부르크 대학)를 씀
const ENDPOINT = 'https://qlever.cs.uni-freiburg.de/api/wikidata';
async function sparql(query) {
  for (let n = 1; ; n++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST', signal: AbortSignal.timeout(90000),
        headers: { 'User-Agent': 'GameFinder-script/1.0', Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ query })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return JSON.parse(await res.text()).results.bindings;
    } catch (e) {
      console.log('조회 실패:', e.message.slice(0, 80), '- 시도', n);
      if (n >= 3) throw new Error('query failed');
      await sleep(10000);
    }
  }
}

// P31 = 비디오 게임(Q7889). 영어 이름과 한국어 이름(대표 이름 + 별칭)이 모두 있는 것
const rows = await sparql(`PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
SELECT ?g ?en ?ko WHERE {
  ?g wdt:P31 wd:Q7889 . ?g rdfs:label ?en . FILTER(LANG(?en) = "en")
  { ?g rdfs:label ?ko } UNION { ?g skos:altLabel ?ko } FILTER(LANG(?ko) = "ko")
}`);
const games = new Map();
for (const r of rows) {
  if (!HANGUL.test(r.ko.value)) continue;
  const g = games.get(r.g.value) || { en: r.en.value, ko: [] };
  if (!g.ko.includes(r.ko.value)) g.ko.push(r.ko.value);
  games.set(r.g.value, g);
}
const items = [...games.values()].map((g) => [g.en, ...g.ko]).sort((a, b) => a[0].localeCompare(b[0]));
if (items.length < 100) throw new Error('결과가 너무 적어 저장하지 않음: ' + items.length);
await mkdir(new URL('data/names/', root), { recursive: true });
await writeFile(new URL('data/names/ko.js', root),
  '// 자동 생성(scripts/fetch-names-ko.mjs) — 직접 고치지 마세요. 출처: Wikidata (CC0)\n' +
  '(window.GameFinder = window.GameFinder || {}).koNames = ' + JSON.stringify({ updatedAt: new Date().toISOString(), items }) + ';\n');
console.log('저장', items.length, '개 게임');
