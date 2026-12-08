// PlayStation Store 월간 다운로드 순위(PS5)를 PlayStation 공식 블로그에서 받아 data/charts/psn-ps5.js 로 저장합니다.
//   node scripts/fetch-psn-chart.mjs        (Node 18+, API 키 불필요)
//
// - 출처: https://blog.playstation.com/tag/top-downloads/ 의 가장 최근 "PlayStation Store: <월>'s top downloads" 글
// - 글에는 지역별(US/Canada, EU 또는 Asia 등) 2열 표가 있고, 그중 "PS5 Games" 표만 사용합니다. (PS4·PS VR2·무료 게임 표는 쓰지 않음)
// - 월 1회 발표되는 순위라 실시간이 아닙니다. 순위에는 이름만 있고 판매량·다운로드 수는 공개되지 않습니다.
// - 블로그 구조가 바뀌어 표를 못 찾으면 파일을 건드리지 않고 오류로 끝납니다. (예전 파일 유지)
// - 사이트가 `<script>` 로 읽도록 .js 로 저장합니다 (file:// 에서도 동작). 이름 → 게임 연결은 사이트가 합니다.

import { writeFile, mkdir } from 'node:fs/promises';

const OUT = new URL('../data/charts/psn-ps5.js', import.meta.url);
const TAG = 'https://blog.playstation.com/tag/top-downloads/';
const UA = 'Mozilla/5.0 (compatible; GameFinder-portfolio-data-script)';

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };
function text(html) {
  return html.replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ').trim();
}

function regionOf(header) {
  const h = header.toLowerCase();
  if (h.includes('us') || h.includes('canada')) return { id: 'us', label: '미국·캐나다' };
  if (h.includes('eu')) return { id: 'eu', label: '유럽' };
  if (h.includes('asia')) return { id: 'asia', label: '아시아' };
  return { id: h.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'etc', label: header };
}

// 1) 목록 페이지에서 가장 최근 글(주소의 날짜 기준) 찾기
const tagHtml = await get(TAG);
const posts = new Map();
for (const m of tagHtml.matchAll(/<a[^>]+href="(https:\/\/blog\.playstation\.com\/(\d{4})\/(\d{2})\/(\d{2})\/[^"#?]+)"[^>]*>\s*([^<]{5,160}?)\s*<\/a>/g)) {
  const title = text(m[5]);
  if (!/top downloads/i.test(title) || /top downloads of \d{4}/i.test(title)) continue;   // 연간 결산은 제외
  posts.set(m[1], { url: m[1], date: `${m[2]}-${m[3]}-${m[4]}`, title });
}
const latest = [...posts.values()].sort((a, b) => b.date.localeCompare(a.date))[0];
if (!latest) throw new Error('최근 "top downloads" 글을 찾지 못했습니다 (블로그 구조가 바뀐 것 같습니다)');
console.log('최근 글:', latest.date, latest.title);

// 2) 글에서 "PS5 Games" 표 읽기
const html = await get(latest.url);
const article = (html.match(/<article[\s\S]*?<\/article>/) || [html])[0];
const h2 = article.search(/<h2[^>]*>\s*(?:<strong>)?\s*PS5 Games/i);
if (h2 < 0) throw new Error('"PS5 Games" 제목을 찾지 못했습니다');
const tableHtml = (article.slice(h2).match(/<table[\s\S]*?<\/table>/) || [])[0];
if (!tableHtml) throw new Error('PS5 표를 찾지 못했습니다');

const headers = [...(tableHtml.match(/<thead[\s\S]*?<\/thead>/) || [''])[0].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => text(m[1]));
const rows = [...(tableHtml.match(/<tbody[\s\S]*?<\/tbody>/) || [''])[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
  .map(r => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => text(c[1])));
if (!headers.length || !rows.length || rows.some(r => r.length !== headers.length)) throw new Error('표 모양이 예상과 다릅니다: ' + JSON.stringify({ headers, rows: rows.length }));

const regions = headers.map((h, i) => ({ ...regionOf(h), header: h, items: rows.map(r => r[i]).filter(Boolean) }));

// 3) "November 2026" → 2026-11
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const mm = latest.title.toLowerCase().match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})/);
const month = mm ? `${mm[2]}-${String(MONTHS.indexOf(mm[1]) + 1).padStart(2, '0')}` : '';

const data = { source: 'PlayStation Blog', title: latest.title, month, postUrl: latest.url, publishedAt: latest.date, fetchedAt: new Date().toISOString(), regions };
await mkdir(new URL('./', OUT), { recursive: true });
await writeFile(OUT, '// 자동 생성 파일 — scripts/fetch-psn-chart.mjs 가 만듭니다. 직접 고치지 마세요.\n(window.GameFinder = window.GameFinder || {}).psnChart = ' + JSON.stringify(data) + ';\n');
console.log(`완료: ${month} PS5 순위 — ${regions.map(r => `${r.label} ${r.items.length}개`).join(', ')} → data/charts/psn-ps5.js`);
