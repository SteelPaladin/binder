// Binder's go-between. It holds the API keys, turns five sources into one card format, and serves artwork.
//   GET /search?m=all|film|tv|book|comic|album|game&q=...   up to 20 cards per type
//   GET /match?m=...&t=title&y=year&by=person               the best card for a known title
//   GET /item/film/123                                      a film or show with its director or creator
//   GET /img/<source>/<s|l>/<id>                            artwork, with headers that let Binder draw it
//   GET /health                                             which sources have keys
const UA = 'Binder/1.2 (https://github.com/SteelPaladin/binder)';
const DAY = 86400, TYPES = ['film', 'tv', 'book', 'comic', 'album', 'game'];
// Popularity needed for Common, Uncommon, Rare and Ultra rare. Anything lower is Secret rare.
const CUTS = { film: [5000, 1500, 400, 80], tv: [2000, 600, 200, 60], book: [1500, 300, 80, 15], comic: [140, 50, 15, 5], album: [1500000, 500000, 150000, 30000], game: [1000, 300, 100, 30] };
const GENRES = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV film', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi', 10766: 'Soap', 10767: 'Talk', 10768: 'War' };

class Problem extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const tier = (m, n) => { const i = CUTS[m].findIndex(c => n >= c); return i < 0 ? 4 : i; };
const year = d => +String(d || '').slice(0, 4) || null;
const round = (n, k) => n ? Math.round(n * k) / k : null;

async function get(url, init = {}) {
  const r = await fetch(url, { ...init, headers: { accept: 'application/json', 'user-agent': UA, ...init.headers }, signal: AbortSignal.timeout(9000) });
  if (r.status == 404) { await r.body?.cancel(); throw new Problem(404, 'not_found'); }
  if (!r.ok) { await r.body?.cancel(); throw new Problem(r.status == 429 || r.status == 503 ? 503 : 502, r.status == 401 || r.status == 403 ? 'key_refused' : r.status == 429 || r.status == 503 ? 'source_busy' : 'source_error'); }
  return r.json();
}
// One card. n is the popularity count, word is its unit.
function card(m, id, o) { const n = o.n || 0; return { id: `${m}-${id}`, m, t: o.t, y: o.y, by: o.by || '', ...(o.g && { g: 1 }), s: o.s, x: o.x, p: `${n.toLocaleString('en-GB')} ${n == 1 ? o.word.slice(0, -1) : o.word}`, n, r: tier(m, n), ...(o.img && { img: o.img }), ...(o.wide && { wide: o.wide }) }; }

/* Films and TV: TMDB */
const tmdb = (env, path) => { if (!env.TMDB_TOKEN) throw new Problem(503, 'no_key'); return get('https://api.themoviedb.org/3' + path, { headers: { authorization: `Bearer ${env.TMDB_TOKEN}` } }); };
const file = p => p ? 'tmdb/' + p.replace(/^\//, '') : '';
function screen(m, d) {
  const people = m == 'film' ? (d.credits?.crew || []).filter(c => c.job == 'Director').map(c => c.name) : (d.created_by || []).map(c => c.name);
  const genres = [...new Set((d.genres ? d.genres.map(g => GENRES[g.id] || g.name) : (d.genre_ids || []).map(g => GENRES[g])).filter(Boolean))].slice(0, 3).join(', ');
  return card(m, 'tmdb-' + d.id, { t: d.title || d.name, y: year(d.release_date || d.first_air_date), by: m == 'film' && people.length ? people.slice(0, 2).join(' and ') : genres, g: m == 'film' && !people.length, s: round(d.vote_average, 10), x: 10, n: d.vote_count, word: 'votes', img: file(d.poster_path), wide: file(d.backdrop_path) });
}
const tmdbKind = m => m == 'film' ? 'movie' : 'tv';
const screenSearch = m => async (env, q) => (await tmdb(env, `/search/${tmdbKind(m)}?include_adult=false&query=${encodeURIComponent(q)}`)).results.map(d => screen(m, d));
const screenItem = async (env, m, id) => screen(m, await tmdb(env, `/${tmdbKind(m)}/${id}${m == 'film' ? '?append_to_response=credits' : ''}`));

/* Games: IGDB, signed in through Twitch. The token belongs to the app, not to any visitor, so it can be shared. */
let token = null;
async function igdbToken(env) {
  if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) throw new Problem(503, 'no_key'); if (token && token.until > Date.now()) return token.value;
  const j = await get('https://id.twitch.tv/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: env.TWITCH_CLIENT_ID, client_secret: env.TWITCH_CLIENT_SECRET, grant_type: 'client_credentials' }) });
  token = { value: j.access_token, until: Date.now() + (j.expires_in - 3600) * 1000 }; return token.value;
}
async function gameSearch(env, q) {
  const auth = await igdbToken(env), body = `search "${q.replace(/["\\;]/g, ' ')}"; fields name,first_release_date,cover.image_id,artworks.image_id,screenshots.image_id,total_rating,total_rating_count,involved_companies.developer,involved_companies.company.name; where version_parent = null; limit 20;`;
  const list = await get('https://api.igdb.com/v4/games', { method: 'POST', body, headers: { 'client-id': env.TWITCH_CLIENT_ID, authorization: `Bearer ${auth}` } });
  return list.map(d => card('game', 'igdb-' + d.id, { t: d.name, y: d.first_release_date ? new Date(d.first_release_date * 1000).getUTCFullYear() : null, by: (d.involved_companies || []).find(c => c.developer)?.company?.name, s: d.total_rating ? Math.round(d.total_rating) : null, x: 100, n: d.total_rating_count, word: 'ratings', img: d.cover ? 'igdb/' + d.cover.image_id : '', wide: (d.artworks || d.screenshots || [])[0] ? 'igdb/' + (d.artworks || d.screenshots)[0].image_id : '' }));
}

/* Books and comics: Open Library */
const COMIC = /comic|graphic novel|manga/i;
const shelf = m => async (env, q, by) => { // with an author we already know what it is, so search on that alone
  const p = new URLSearchParams({ q: m == 'comic' && !by ? `${q} subject:(comics OR "graphic novels" OR manga)` : q, limit: '25', fields: 'key,title,author_name,first_publish_year,cover_i,ratings_average,readinglog_count,subject' }); if (by) p.set('author', by);
  const docs = (await get('https://openlibrary.org/search.json?' + p)).docs || [];
  return docs.filter(d => (by || d.readinglog_count || d.ratings_average) && (by || m == 'comic' || !(d.subject || []).slice(0, 12).some(s => COMIC.test(s)))).slice(0, 20).map(d => card(m, 'ol-' + d.key.split('/').pop().toLowerCase(), { t: d.title, y: d.first_publish_year || null, by: d.author_name?.[0], s: round(d.ratings_average, 100), x: 5, n: d.readinglog_count, word: 'readers', img: d.cover_i ? 'ol/' + d.cover_i : '' }));
};

/* Albums: MusicBrainz for the details, ListenBrainz for popularity, Cover Art Archive for sleeves */
const wait = ms => new Promise(r => setTimeout(r, ms));
async function musicbrainz(params) { // it allows about one request a second and often asks callers to come back
  for (let i = 0; ; i++) try { return await get('https://musicbrainz.org/ws/2/release-group?' + new URLSearchParams({ fmt: 'json', ...params })); } catch (e) { if (e.code != 'source_busy' || i > 1) throw e; await wait(1100 + i * 900); }
}
async function albumSearch(env, q, by) {
  const esc = s => s.replace(/[+\-&|!(){}\[\]^"~*?:\\/]/g, '\\$&');
  const found = (await musicbrainz(by ? { limit: '15', query: `releasegroup:"${esc(q)}" AND artist:"${esc(by)}"` } : { limit: '50', dismax: 'true', query: q }))['release-groups'] || [];
  const groups = found.filter(g => by || (['Album', 'EP'].includes(g['primary-type']) && !(g['secondary-types'] || []).some(t => /Interview|Audiobook|Spokenword/.test(t)))).slice(0, 30); if (!groups.length) return [];
  const heard = {}; try { for (const p of await get('https://api.listenbrainz.org/1/popularity/release-group', { method: 'POST', body: JSON.stringify({ release_group_mbids: groups.map(g => g.id) }), headers: { 'content-type': 'application/json' } })) heard[p.release_group_mbid] = p.total_listen_count || 0; } catch (e) { console.warn(JSON.stringify({ source: 'listenbrainz', error: String(e.message) })); }
  return groups.map(g => card('album', 'mb-' + g.id, { t: g.title, y: year(g['first-release-date']), by: (g['artist-credit'] || []).map(a => a.name + (a.joinphrase || '')).join(''), s: null, x: 10, n: heard[g.id], word: 'plays', img: 'caa/' + g.id }));
}

const SEARCH = { film: screenSearch('film'), tv: screenSearch('tv'), game: gameSearch, book: shelf('book'), comic: shelf('comic'), album: albumSearch };

async function search(env, m, q) {
  const list = m == 'all' ? TYPES : [m], done = await Promise.allSettled(list.map(k => SEARCH[k](env, q))), items = [], missing = {};
  done.forEach((d, i) => { if (d.status == 'fulfilled') items.push(...d.value.filter(c => c.t).sort((a, b) => b.n - a.n)); else { missing[list[i]] = d.reason.code || 'source_error'; console.warn(JSON.stringify({ search: list[i], error: String(d.reason.message) })); } });
  if (!items.length && Object.keys(missing).length == list.length) throw new Problem(503, missing[list[0]]); return { items, missing };
}
// Picks the result with the same title, nearest year and, when known, the same person.
async function match(env, m, t, y, by) {
  const query = t.replace(/\s*\([^)]*\)$/, ''), named = by && ['book', 'comic', 'album'].includes(m); let list = await SEARCH[m](env, query, named ? by : ''); if (!list.length && named) list = await SEARCH[m](env, `${query} ${by}`);
  const want = flat(query), who = flat(by || ''); let best = null, top = 0;
  for (const c of list) { const got = flat(c.t); let k = got == want ? 60 : got.startsWith(want + ' ') || want.startsWith(got + ' ') ? 34 : 0; if (!k) continue; const gap = y && c.y ? Math.abs(y - c.y) : 5; k += gap == 0 ? 25 : gap == 1 ? 18 : gap < 4 ? 6 : named ? 0 : -25; if (who && flat(c.by).includes(who.split(' ').pop())) k += 15; k += Math.min(8, Math.log10(1 + c.n) * 1.4) + (c.img ? 3 : 0); if (k > top) { top = k; best = c; } }
  if (!best || top < 45) throw new Problem(404, 'no_match'); return m == 'film' ? screenItem(env, m, best.id.split('-').pop()) : best;
}

/* Artwork: only known hosts and strict ids, so this can't be used to fetch anything else */
const ART = {
  tmdb: [/^[A-Za-z0-9]+\.(?:jpg|png)$/, (s, id) => `https://image.tmdb.org/t/p/${s == 's' ? 'w342' : 'w780'}/${id}`],
  igdb: [/^[a-z0-9_]+$/i, (s, id) => `https://images.igdb.com/igdb/image/upload/${s == 's' ? 't_cover_big' : 't_720p'}/${id}.jpg`],
  ol: [/^\d+$/, (s, id) => `https://covers.openlibrary.org/b/id/${id}-${s == 's' ? 'M' : 'L'}.jpg?default=false`],
  caa: [/^[0-9a-f-]{36}$/, (s, id) => `https://coverartarchive.org/release-group/${id}/front-${s == 's' ? 250 : 500}`]
};
async function image(src, size, id) {
  const a = Object.hasOwn(ART, src) && ART[src]; if (!a || !a[0].test(id)) throw new Problem(404, 'not_found'); const r = await fetch(a[1](size, id), { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(12000) }), type = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\/(jpeg|png|webp|gif)/.test(type)) { await r.body?.cancel(); throw new Problem(r.status >= 500 || r.status == 429 ? 503 : 404, 'no_art'); }
  return new Response(r.body, { headers: { 'content-type': type, 'cache-control': `public, max-age=${30 * DAY}`, 'x-content-type-options': 'nosniff' } });
}

async function route(request, env) {
  const url = new URL(request.url), q = k => (url.searchParams.get(k) || '').trim().slice(0, 120), json = (b, age) => Response.json(b, { headers: { 'cache-control': age ? `public, max-age=${age}` : 'no-store' } }); let hit;
  if (url.pathname == '/health') return json({ ok: true, films_tv: !!env.TMDB_TOKEN, games: !!(env.TWITCH_CLIENT_ID && env.TWITCH_CLIENT_SECRET), books_comics: true, albums: true });
  if (hit = url.pathname.match(/^\/img\/([a-z]+)\/([sl])\/([\w.-]{1,80})$/)) return image(hit[1], hit[2], hit[3]);
  if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') || 'none' })).success) throw new Problem(429, 'slow_down');
  if (hit = url.pathname.match(/^\/item\/(film|tv)\/(\d{1,9})$/)) return json(await screenItem(env, hit[1], hit[2]), 7 * DAY);
  const m = q('m'); if (url.pathname == '/search') { if ((m != 'all' && !TYPES.includes(m)) || q('q').length < 2) throw new Problem(400, 'bad_request'); const r = await search(env, m, q('q')); return json(r, Object.keys(r.missing).length ? 0 : DAY); }
  if (url.pathname == '/match') { if (!TYPES.includes(m) || !q('t')) throw new Problem(400, 'bad_request'); return json(await match(env, m, q('t'), +q('y') || 0, q('by')), 14 * DAY); }
  throw new Problem(404, 'not_found');
}

export default {
  async fetch(request, env) {
    const head = { 'access-control-allow-origin': env.SITE || '*', 'access-control-allow-methods': 'GET' }; if (request.method == 'OPTIONS') return new Response(null, { status: 204, headers: head });
    let r; try { if (request.method != 'GET' && request.method != 'HEAD') throw new Problem(405, 'get_only'); r = await route(request, env); }
    catch (e) { const known = e instanceof Problem; if (!known) console.error(JSON.stringify({ path: new URL(request.url).pathname, error: String(e) })); const code = known ? e.code : e.name == 'TimeoutError' ? 'source_busy' : 'unexpected'; r = Response.json({ error: code }, { status: known ? e.status : e.name == 'TimeoutError' ? 503 : 500, headers: { 'cache-control': ['no_match', 'no_art'].includes(code) && e.status == 404 ? `public, max-age=${DAY}` : 'no-store' } }); }
    for (const k in head) r.headers.set(k, head[k]); return r;
  }
};
