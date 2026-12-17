WidgetMetadata = {
  id: 'wsyzy.makka', title: '无损云', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖', version: '1.0.5', requiredVersion: '0.0.7',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_wsyzy.png',
  description: '无损云资源：分类片库、搜索、详情选集与 HLS 播放，可设置前置代理；自动从 HLS 清单识别画质（4K/1080P/720P）；支持按 TMDB 聚合到 Rex/Forward 详情页。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'proxy', title: '前置代理根地址（可选）', type: 'input', value: '',
    description: '填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、支持 Range，并重写 HLS 清单。'}],
  // 站点 provide API 的 t 只认子分类 id，父分类（电影/电视剧/综艺/动漫）返回空，
  // 所以分类枚举直接列子分类，全部不带 t。
  modules: [{id: 'catalog', title: '无损云片库', functionName: 'loadList', cacheDuration: 600, params: [
    {name: 'category', title: '分类', type: 'enumeration', value: 'all', enumOptions: [
      {title: '全部', value: 'all'},
      {title: '电影 · 动作片', value: '6'},
      {title: '电影 · 喜剧片', value: '7'},
      {title: '电影 · 爱情片', value: '8'},
      {title: '电影 · 科幻片', value: '9'},
      {title: '电影 · 恐怖片', value: '10'},
      {title: '电影 · 剧情片', value: '11'},
      {title: '电影 · 战争片', value: '12'},
      {title: '电影 · 纪录片', value: '20'},
      {title: '电影 · 动画片', value: '39'},
      {title: '电影 · 4K电影', value: '62'},
      {title: '电影 · Netflix电影', value: '71'},
      {title: '电视剧 · 国产剧', value: '13'},
      {title: '电视剧 · 欧美剧', value: '14'},
      {title: '电视剧 · 韩剧', value: '15'},
      {title: '电视剧 · 日剧', value: '16'},
      {title: '电视剧 · 港剧', value: '17'},
      {title: '电视剧 · 台剧', value: '18'},
      {title: '电视剧 · 泰剧', value: '19'},
      {title: '电视剧 · 海外剧', value: '23'},
      {title: '电视剧 · Netflix自制剧', value: '72'},
      {title: '综艺 · 大陆综艺', value: '25'},
      {title: '综艺 · 日韩综艺', value: '26'},
      {title: '综艺 · 港台综艺', value: '27'},
      {title: '综艺 · 欧美综艺', value: '28'},
      {title: '综艺 · 演唱会', value: '47'},
      {title: '动漫 · 国产动漫', value: '29'},
      {title: '动漫 · 日韩动漫', value: '30'},
      {title: '动漫 · 欧美动漫', value: '31'},
      {title: '动漫 · 港台动漫', value: '44'},
      {title: '动漫 · 海外动漫', value: '45'},
      {title: '短剧 · 爽文短剧', value: '54'},
      {title: '短剧 · 反转爽剧', value: '65'},
      {title: '短剧 · 古装仙侠', value: '66'},
      {title: '短剧 · 年代穿越', value: '67'},
      {title: '短剧 · 脑洞悬疑', value: '68'},
      {title: '短剧 · 现代都市', value: '69'},
      {title: '影视解说', value: '53'}
    ]},
    {name: 'page', title: '页码', type: 'page'}
  ]},
  {id: 'loadResource', title: '无损云播放线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}],
  search: {id: 'search', title: '搜索无损云', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 站点多域名：联想搜索在 wsyzy.cc，provide API 在 api.wsyzy.net，
// 图片在 wsyzy.org，播放清单在接口返回的 CDN 域名（不写死、原样使用）。
// provide API 的 wd 搜索被站方关了（返回「暂不支持搜索」），搜索走联想接口，
// 再用 ac=detail 批量 ids 一次拉全详情（含年份/选集/片源），顺带过滤无片源空壳。
const API = 'https://api.wsyzy.net/api.php/provide/vod/';
const SUGGEST = 'https://wsyzy.cc/index.php/ajax/suggest';
const SITE = 'https://wsyzy.cc/';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY = 'wsyzy.proxy';
const IMAGE_HEADERS = {'User-Agent': UA, Referer: SITE};
const MEDIA_HEADERS = {'User-Agent': UA};
const DETAIL_TTL = 5 * 60 * 1000, DETAIL_MAX = 30;
// 内存缓存只是进程内加速：调用可能在新运行环境执行，不能依赖它，
// 正确性只靠重新请求；Rex 层缓存由 detailCacheDuration / cacheDuration 负责。
const detailCache = new Map();
const matchCache = new Map();

function clean(value) {
  return String(value == null ? '' : value)
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function http(value) { return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || '')); }
function prefix(value) {
  const p = clean(value).replace(/\/+$/, '');
  if (!p && !clean(value)) return '';
  if (!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(p)) {
    throw Error('[无损云] 请填写有效的前置代理根地址，不要包含查询参数');
  }
  return p + '/';
}
async function storeGet() {
  const storage = Widget.storage;
  if (!storage) return undefined;
  if (typeof storage.getItem === 'function') return await storage.getItem(PROXY_KEY);
  if (typeof storage.get === 'function') return await storage.get(PROXY_KEY);
  return undefined;
}
async function storeSet(value) {
  const storage = Widget.storage;
  if (!storage) return;
  if (typeof storage.setItem === 'function') { await storage.setItem(PROXY_KEY, value); return; }
  if (typeof storage.set === 'function') await storage.set(PROXY_KEY, value);
}
async function setting(params, required) {
  if (params && params.proxy != null) {
    const p = prefix(params.proxy);
    if (required && !p) throw Error('[无损云] 该条目使用前置代理，请刷新片库');
    await storeSet(p);
    return p;
  }
  const p = prefix(await storeGet());
  if (required && !p) throw Error('[无损云] 前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function target(arg) {
  if (typeof arg === 'string') return {value: arg, params: {}};
  if (arg && typeof arg === 'object') return {value: arg.link != null ? arg.link : arg.id, params: arg};
  return {value: undefined, params: {}};
}
function via(p, url) {
  if (!http(url)) throw Error('[无损云] 无效的资源地址');
  return !p || url.startsWith(p) ? url : p + url;
}
function image(value, p) {
  let url = clean(value);
  if (!url) return '';
  if (url.startsWith('//')) url = 'https:' + url;
  return http(url) ? via(p, url) : '';
}
function pageOf(value) { return positive(value) ? Number(value) : 1; }
function owned(raw) {
  const match = /^wsyzy:(detail|play):([1-9]\d*)(?::([1-9]\d*))?(?::(via))?$/.exec(String(raw || ''));
  if (!match) return null;
  return {kind: match[1], id: match[2], episode: match[3] ? Number(match[3]) : 0, via: !!match[4]};
}
async function getJson(url, p) {
  let response;
  try {
    response = await Widget.http.get(via(p, url), {allow_redirects: !p,
      headers: {'User-Agent': UA, Referer: SITE}});
  } catch (error) {
    throw Error('[无损云] 接口请求失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[无损云] 接口请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[无损云] 接口返回 HTTP ' + status);
  let data = response && response.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (error) { throw Error('[无损云] 接口未返回 JSON'); }
  }
  if (!data || Number(data.code) !== 1 || !Array.isArray(data.list)) throw Error('[无损云] 接口返回了无效数据');
  return data;
}
function endpoint(fields) {
  return API + '?' + Object.keys(fields).filter(key => fields[key] !== '' && fields[key] != null)
    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(String(fields[key]))).join('&');
}
async function videolist(fields, p) { return getJson(endpoint({ac: 'videolist', ...fields}), p); }
// ac=detail 支持 ids 逗号批量，一次拉多个条目的完整详情（返回顺序不保证，按 id 对齐）
async function detailByIds(ids, p) {
  const wanted = [...new Set(ids.map(String).filter(positive))];
  if (!wanted.length) return [];
  const data = await getJson(endpoint({ac: 'detail', ids: wanted.join(',')}), p);
  const byId = new Map(data.list.map(vod => [String(vod.vod_id), vod]));
  return wanted.map(id => byId.get(id)).filter(Boolean);
}
// 联想搜索只有 id+name+pic（无年份/片源信息），最多 20 条、无分页
async function suggest(keyword, p) {
  const data = await getJson(SUGGEST + '?mid=1&wd=' + encodeURIComponent(keyword), p);
  return data.list.filter(row => positive(row && row.id) && clean(row.name));
}
// 无片源空壳：vod_play_url 里没有任何 http 地址。片库/搜索/聚合都过滤，
// 出现的就必须能播（gz360 的教训）。
function hasSources(vod) { return /https?:\/\//.test(String((vod && vod.vod_play_url) || '')); }
function episodeNumber(label, index) {
  const match = /(?:第\s*)?(\d+)\s*(?:集|话|話|回)/.exec(String(label || '')) || /^(\d+)$/.exec(String(label || ''));
  return match ? Number(match[1]) : index;
}
function mediaTypeOf(vod, episodes) {
  const parent = Number(vod.type_id_1 || 0);
  if (parent === 1) return 'movie';
  if (episodes && episodes.length === 1 && !/集|话|話|回|期/.test(episodes[0].label || '')) return 'movie';
  if (!episodes && parent === 4 && !/集|话|話|回|期/.test(clean(vod.vod_remarks))) return 'movie';
  return 'tv';
}
function itemOf(vod, episodes, p) {
  const id = String(vod.vod_id || '');
  if (!positive(id)) return null;
  const link = 'wsyzy:detail:' + id + (p ? ':via' : '');
  const score = Number(vod.vod_score), rating = Number.isFinite(score) && score > 0 ? score : undefined;
  const year = String(vod.vod_year || '').slice(0, 4);
  return {
    id: link, link, type: 'url', title: clean(vod.vod_name) || ('无损云影片 ' + id),
    posterPath: image(vod.vod_pic, p), headers: IMAGE_HEADERS,
    mediaType: mediaTypeOf(vod, episodes),
    description: clean(vod.vod_content || vod.vod_blurb),
    ...(rating ? {rating} : {}), genreTitle: clean(vod.type_name),
    releaseDate: /^(?:19|20)\d{2}$/.test(year) ? year : '',
    durationText: clean(vod.vod_remarks)
  };
}
function parseGroups(vod) {
  const names = String(vod.vod_play_from || '').split('$$$');
  const blocks = String(vod.vod_play_url || '').split('$$$');
  const groups = [];
  for (let index = 0; index < blocks.length; index++) {
    const entries = [];
    for (const raw of blocks[index].split('#')) {
      const text = String(raw || '').trim();
      if (!text) continue;
      const cut = text.indexOf('$');
      const label = clean(cut >= 0 ? text.slice(0, cut) : '正片') || ('第' + (entries.length + 1) + '集');
      const url = clean(cut >= 0 ? text.slice(cut + 1) : text);
      if (!http(url)) continue;
      entries.push({label, url, episode: episodeNumber(label, entries.length + 1)});
    }
    if (!entries.length) continue;
    groups.push({name: clean(names[index]) || ('线路' + (groups.length + 1)), entries});
  }
  return groups;
}
function buildEpisodes(groups) {
  if (!groups.length) return [];
  let base = groups[0];
  for (const group of groups) if (group.entries.length > base.entries.length) base = group;
  return base.entries.map((entry, index) => {
    const sources = [];
    for (const group of groups) {
      const positional = group.entries[index];
      const candidate = positional && positional.label === entry.label ? positional :
        (group.entries.length === base.entries.length ? positional : group.entries.find(item => item.label === entry.label));
      if (candidate) sources.push({name: group.name, url: candidate.url});
    }
    return {label: entry.label, episode: entry.episode, sources};
  }).filter(episode => episode.sources.length);
}
async function fetchSeries(id, p) {
  const list = await detailByIds([id], p);
  const vod = list[0];
  if (!vod) throw Error('[无损云] 没有找到影片 ' + id);
  return {vod, episodes: buildEpisodes(parseGroups(vod))};
}
async function series(id, p) {
  const now = Date.now(), cacheKey = id + (p ? ':via' : ''), hit = detailCache.get(cacheKey);
  if (hit && hit.promise && now - hit.at < DETAIL_TTL) return await hit.promise;
  if (detailCache.size >= DETAIL_MAX) detailCache.delete(detailCache.keys().next().value);
  const entry = {at: now, promise: fetchSeries(id, p)};
  detailCache.set(cacheKey, entry);
  try { return await entry.promise; }
  catch (error) { detailCache.delete(cacheKey); throw error; }
}

/* ---------------------------------------------- TMDB 跨模块聚合匹配
   站点没有 TMDB ID。Rex/Forward 在任意 TMDB 详情页会带 tmdbId/type/season/episode 调用
   loadResource；这里反向用 TMDB 元数据在站内检索同名条目，校验类型/年份/季，再按集解析。
   关键差异：TMDB 不分季（一部剧一个 ID），本站按季拆条目（「xxx第二季」是独立条目，
   年份是该季播出年）。所以剧集先用「剧名+第N季」检索，再用季号过滤；
   年份按该季播出年（TMDB season air_date）校验 ±1，拿不到季年份时只要求
   不早于首播年——拿首播年 ±1 卡会误杀晚 ≥2 年的季。
   本站搜索只有联想接口（id+name+pic，无年份）：先按标题分/季号/解说预告过滤排序，
   只对排名靠前的少数候选批量拉详情校验年份与片源，控制请求数。 */
function normTitle(value) { return String(value == null ? '' : value).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ''); }
function stripQuality(value) {
  return String(value == null ? '' : value)
    .replace(/普通话版?|国语版?|粤语版?|日语版?|英语版?|中配版?|原声版?|台配版?|港配版?/g, '')
    .replace(/未删减版?|修复版?|重映版?|完整版|导演剪辑版|加更版|会员版|抢先版|高清版?|超清版?|蓝光版?|tc版?/gi, '')
    .replace(/\b(?:hd|bluray|blu-ray|web-?dl|hdtv|4k|2160p|1080p|720p)\b/gi, '');
}
function baseTitle(value) {
  return normTitle(stripQuality(value).replace(/第\s*(?:[0-9]+|[一二三四五六七八九十]+)\s*[季部篇]/g, ''));
}
function cnNumber(text) {
  const digits = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9};
  if (text === '十') return 10;
  if (text.length === 1) return digits[text] || 0;
  if (text[0] === '十') return 10 + (digits[text[1]] || 0);
  if (text[1] === '十') return (digits[text[0]] || 0) * 10 + (digits[text[2]] || 0);
  return 0;
}
function seasonOf(value) {
  const match = /第\s*([0-9]+|[一二三四五六七八九十]+)\s*[季部期]/.exec(String(value || ''));
  if (!match) return 1;
  return /^\d+$/.test(match[1]) ? Number(match[1]) : (cnNumber(match[1]) || 1);
}
function mediaKindOf(vod) { return Number(vod.type_id_1 || 0) === 1 ? 'movie' : 'tv'; }
function episodeCount(vod) {
  let max = 0;
  for (const block of String(vod.vod_play_url || '').split('$$$')) {
    const count = block.split('#').filter(item => String(item).trim()).length;
    if (count > max) max = count;
  }
  return max;
}
function titleScore(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.6 + 0.35 * Math.min(a.length, b.length) / Math.max(a.length, b.length);
  const grams = text => { const out = new Set(); for (let i = 0; i < text.length - 1; i++) out.add(text.slice(i, i + 2)); if (text.length === 1) out.add(text); return out; };
  const ga = grams(a), gb = grams(b); let shared = 0;
  for (const g of ga) if (gb.has(g)) shared++;
  return ga.size && gb.size ? shared / (ga.size + gb.size - shared) : 0;
}
async function tmdbMeta(tmdbId, type) {
  if (!Widget.tmdb || typeof Widget.tmdb.get !== 'function') return null;
  const res = await Widget.tmdb.get(type + '/' + tmdbId, {params: {language: 'zh-CN'}});
  if (!res) return null;
  const title = clean(type === 'movie' ? (res.title || res.original_title) : (res.name || res.original_name));
  const original = clean(type === 'movie' ? res.original_title : res.original_name);
  const date = String((type === 'movie' ? res.release_date : res.first_air_date) || '');
  if (!title && !original) return null;
  return {title, original, year: Number(date.slice(0, 4)) || 0};
}
function toCnNumber(n) {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n < 10) return digits[n];
  if (n < 20) return '十' + (n % 10 ? digits[n % 10] : '');
  if (n < 100) return digits[Math.floor(n / 10)] + '十' + (n % 10 ? digits[n % 10] : '');
  return String(n);
}
async function tmdbSeasonYear(tmdbId, season) {
  if (!Widget.tmdb || typeof Widget.tmdb.get !== 'function') return 0;
  try {
    const res = await Widget.tmdb.get('tv/' + tmdbId + '/season/' + season, {params: {language: 'zh-CN'}});
    return Number(String((res && res.air_date) || '').slice(0, 4)) || 0;
  } catch (error) { return 0; }
}
function seasonFromParams(params) {
  if (positive(params.season)) return Number(params.season);
  // season 缺失时从剧名/分集名里的「第N季」兜底提取，避免永远默认第 1 季串季
  for (const value of [params.seriesName, params.episodeName]) {
    if (/第\s*(?:[0-9]+|[一二三四五六七八九十]+)\s*[季部期]/.test(String(value || ''))) return seasonOf(value);
  }
  return 1;
}
async function matchVodByTmdb(params, p) {
  const tmdbId = positive(params.tmdbId) ? String(params.tmdbId) :
    (positive(params.id) && ['movie', 'tv'].includes(params.type) ? String(params.id) : '');
  if (!tmdbId) return null;
  const type = params.type === 'movie' ? 'movie' : 'tv';
  const season = type === 'tv' ? seasonFromParams(params) : 0;
  const cacheKey = type + '.' + tmdbId + '.s' + season + (p ? ':via' : '');
  if (matchCache.has(cacheKey)) return matchCache.get(cacheKey) || null;
  let meta;
  try { meta = await tmdbMeta(tmdbId, type); } catch (error) { matchCache.set(cacheKey, false); return null; }
  if (!meta) { matchCache.set(cacheKey, false); return null; }
  const seasonYear = type === 'tv' ? await tmdbSeasonYear(tmdbId, season) : 0;
  const targetBase = baseTitle(meta.title || meta.original);
  const queries = [];
  if (type === 'tv') {
    // 本站按季拆条目，先搜「剧名+第N季」直达该季条目，
    // 避免只搜剧名时目标季被同系列条目挤出联想结果
    const base = meta.title || clean(params.seriesName);
    if (base) queries.push(base + '第' + toCnNumber(season) + '季');
  }
  for (const value of [clean(params.seriesName), meta.title, meta.original]) {
    if (value && !queries.includes(value)) queries.push(value);
  }
  // 联想结果只有 id+name：先按标题分（精确>包含>相似）/季号/解说预告过滤排序
  const seen = new Map();
  for (const query of queries) {
    let rows;
    try { rows = await suggest(query, p); } catch (error) { continue; }
    for (const row of rows) {
      const id = String(row.id), name = clean(row.name);
      if (seen.has(id)) continue;
      if (/解说|预告/.test(name) && !/解说|预告/.test(meta.title || '')) continue;
      const score = titleScore(targetBase, baseTitle(name));
      if (score < 0.72) continue;
      if (type === 'tv' && seasonOf(name) !== season) continue;
      seen.set(id, {id, name, score});
    }
    // 已有满分候选就不再多搜，省请求
    if ([...seen.values()].some(c => c.score >= 0.999)) break;
  }
  const ranked = [...seen.values()].sort((a, b) => b.score - a.score).slice(0, 8);
  let best = null;
  if (ranked.length) {
    // 只对排名靠前的候选批量拉详情，校验年份/类型/片源
    let details = [];
    try { details = await detailByIds(ranked.map(c => c.id), p); } catch (error) { details = []; }
    const byId = new Map(details.map(vod => [String(vod.vod_id), vod]));
    const expectedYear = seasonYear || meta.year;
    let bestScore = 0, bestYearDiff = Infinity;
    for (const cand of ranked) {
      const vod = byId.get(cand.id);
      if (!vod || !hasSources(vod)) continue;
      const year = Number(String(vod.vod_year || '').slice(0, 4));
      if (type === 'tv') {
        // 站内条目年份是该季播出年：按季年份 ±1 校验；拿不到季年份时
        // 只要求不早于首播年（防同名旧剧），不用首播年 ±1 误杀后面的季
        if (seasonYear) { if (year && Math.abs(year - seasonYear) > 1) continue; }
        else if (meta.year && year && year < meta.year - 1) continue;
      } else {
        if (mediaKindOf(vod) !== 'movie' && episodeCount(vod) !== 1) continue;
        if (meta.year && year && Math.abs(year - meta.year) > 1) continue;
      }
      const yearDiff = year && expectedYear ? Math.abs(year - expectedYear) : 999;
      if (cand.score > bestScore || (cand.score === bestScore && yearDiff < bestYearDiff)) {
        bestScore = cand.score; bestYearDiff = yearDiff; best = vod;
      }
    }
  }
  if (matchCache.size >= DETAIL_MAX) matchCache.delete(matchCache.keys().next().value);
  matchCache.set(cacheKey, best || false);
  return best;
}
function selectEpisode(episodes, params) {
  if (!episodes.length) return null;
  const want = positive(params.episode) ? Number(params.episode) : 0;
  if (!want) return episodes[0];
  return episodes.find(episode => episode.episode === want) || episodes[want - 1] || null;
}
function streamsOf(episode) {
  const candidates = [], seen = new Set();
  for (const source of episode.sources) {
    if (!http(source.url) || seen.has(source.url)) continue;
    seen.add(source.url);
    candidates.push({name: source.name, url: source.url});
  }
  return candidates;
}
// ---- 画质识别 ----
// 本站清单是主清单，带 #EXT-X-STREAM-INF RESOLUTION（实测 2580x1080），
// 直接读最高档；Rex 按 name/description 里的关键词归类画质，两个字段都要带上，
// 否则只写线路名会被归到"其他"；画质未知时不编造。
function qualityLabelForHeight(height) {
  const h = Number(height) || 0;
  if (h >= 2160) return '4K';
  if (h >= 1440) return '2K';
  if (h >= 1080) return '1080P';
  if (h >= 720) return '720P';
  if (h >= 480) return '480P';
  if (h >= 360) return '360P';
  return '';
}
// 主清单可能有多个清晰度档位，取最高档；单档媒体清单没有 RESOLUTION 时返回 ''。
function qualityFromPlaylist(text) {
  let bestH = 0, bestBw = 0;
  const re = /RESOLUTION=(\d+)x(\d+)/g;
  let m;
  while ((m = re.exec(String(text || '')))) {
    const h = Number(m[2]), w = Number(m[1]);
    // 竖屏视频（短剧 1080x1920）按宽度定档，否则会误标 2K
    const effH = w >= h ? h : w;
    const bwM = /BANDWIDTH=(\d+)/.exec(String(text || '').slice(Math.max(0, m.index - 200), m.index));
    const bw = bwM ? Number(bwM[1]) : 0;
    if (effH > bestH || (effH === bestH && bw > bestBw)) { bestH = effH; bestBw = bw; }
  }
  return qualityLabelForHeight(bestH);
}
// 兜底：只在清单里没有 RESOLUTION 时用。数字必须带 p 后缀或是 WxH 写法，
// 裸数字不算（vod id、集数里都可能出现 720/1280，会误标）；中文词是
// 行业惯用约数，只有清单给不出时才用，别把它当成实测分辨率。
function qualityFromText(text) {
  const t = String(text || '').toLowerCase();
  if (/(2160p|3840x2160|4k|uhd)/.test(t)) return '4K';
  if (/(1440p|2560x1440|2k)/.test(t)) return '2K';
  if (/(1080p|1920x1080)/.test(t)) return '1080P';
  if (/(720p|1280x720)/.test(t)) return '720P';
  if (/(480p|854x480)/.test(t)) return '480P';
  if (/蓝光|超清/.test(t)) return '1080P';
  if (/高清|\bhd\b|hd中字/.test(t)) return '1080P';
  return '';
}
// 分片地址里的码率目录兜底（/3000k/ 这类）：3000k=1080P 是同类站实测，
// 其余档位按常见 HLS 码率阶梯推断。
function qualityFromSegmentBitrate(text) {
  const m = /\/(\d+)k\/[^\s"']*\.ts/i.exec(String(text || ''));
  if (!m) return '';
  const kbps = Number(m[1]);
  if (kbps >= 4500) return '4K';
  if (kbps >= 2500) return '1080P';
  if (kbps >= 1200) return '720P';
  if (kbps >= 700) return '480P';
  if (kbps > 0) return '360P';
  return '';
}
// 地址里的画质只认带 p 的写法（如 /720p/、_1080p.m3u8），
// 裸数字（vod id、token 里都可能出现 720/1280）不算，否则会误标。
function qualityFromUrl(url) {
  const m = /(?:^|[^0-9a-z])(2160p|1440p|1080p|720p|480p|360p|4k|2k)(?:[^0-9a-z]|$)/i.exec(String(url || '').toLowerCase());
  if (!m) return '';
  const q = m[1].toLowerCase();
  if (q === '4k') return '4K';
  if (q === '2k') return '2K';
  return q.toUpperCase();
}
async function buildStreams(candidates, episode, p, hint) {
  // 分批解析线路，每批最多 3 条并行，避免线路多时同时发起大量 HLS 请求
  const results = [];
  for (let i = 0; i < candidates.length; i += 3) {
    const batch = await Promise.all(candidates.slice(i, i + 3).map(async source => {
      try {
        const url = via(p, source.url);
        let text = '';
        if (/\.m3u8(?:[?#]|$)/i.test(source.url)) {
          // m3u8 线路只拉一次清单：代理模式校验与读画质共用同一份文本。
          // 非代理时拉取失败或不是 HLS 不丢弃线路（拉不到清单不等于播不了，
          // 播放器会自行直连），退回文字/地址画质；
          // 代理模式校验行为不变，拉不到或校验不过仍丢弃该线路。
          try { text = await getText(p, url); } catch (error) { if (p) throw error; }
          if (p) await checkHLS(p, url, new Set(), text);
          else if (!/^\s*#EXTM3U\b/.test(text)) text = '';
        }
        // 画质优先级：清单 RESOLUTION > 分片码率目录 > 线路名/集名/备注文字 > 地址画质词
        const quality = qualityFromPlaylist(text) ||
          qualityFromSegmentBitrate(text) ||
          qualityFromText(source.name + ' ' + episode.label + ' ' + (hint || '')) ||
          qualityFromUrl(source.url);
        const line = source.name === 'wsym3u8' ? '无损云' : (source.name || '无损云');
        return {
          name: quality ? quality + ' · ' + line : line,
          description: episode.label + (quality ? ' · ' + quality : ''), url,
          customHeaders: MEDIA_HEADERS, headers: MEDIA_HEADERS, playerType: 'app'
        };
      } catch (error) {
        return {error: clean(error && error.message) || '[无损云] 播放线路解析失败'};
      }
    }));
    results.push(...batch);
  }
  const streams = results.filter(item => item && item.url);
  if (!streams.length) {
    const failure = results.find(item => item && item.error);
    if (failure) throw Error(failure.error);
  }
  return streams;
}
async function getText(p, url, referer) {
  let response;
  try {
    response = await Widget.http.get(via(p, url), {allow_redirects: !p,
      headers: {'User-Agent': UA, Referer: referer || SITE}});
  } catch (error) {
    throw Error('[无损云] 请求失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[无损云] 请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[无损云] 前置代理返回 HTTP ' + status);
  if (typeof (response && response.data) !== 'string') throw Error('[无损云] 前置代理未返回文本');
  return response.data;
}
// 播放器仍会自行请求子清单和分片；仅代理入口不足以阻止这些请求直连。
function childURL(base, ref) {
  if (!ref || /[\s\\{}]/.test(ref)) throw Error('[无损云] 不支持动态或非法 HLS 引用');
  if (http(ref)) return ref;
  if (ref.startsWith('//')) return base.split(':')[0] + ':' + ref;
  if (/^[\w+.-]+:/.test(ref)) throw Error('[无损云] 不支持该 HLS URI');
  const origin = base.match(/^https?:\/\/[^/]+/i)[0], path = ref.split(/[?#]/)[0];
  if (!path) return base.split(/[?#]/)[0] + ref;
  const parts = path.startsWith('/') ? [''] : base.slice(origin.length).split(/[?#]/)[0].split('/').slice(0, -1);
  for (const part of (path.startsWith('/') ? path.slice(1) : path).split('/')) {
    const dot = part.replace(/%2e/ig, '.');
    if (dot === '.') continue;
    if (dot === '..') { if (parts.length > 1) parts.pop(); } else parts.push(part);
  }
  return origin + parts.join('/') + ref.slice(path.length);
}
async function checkHLS(proxy, entry, seen = new Set(), preText) {
  if (seen.has(entry)) return;
  if (seen.size >= 32) throw Error('[无损云] HLS 子清单过多');
  seen.add(entry);
  // buildStreams 已拉过顶层清单时直接复用，不再重复请求；递归子清单时再拉
  const text = preText != null ? preText : await getText(proxy, entry);
  if (!/^\s*#EXTM3U\b/.test(text)) throw Error('[无损云] 前置代理未返回 HLS 清单');
  let nextList = false, master = false, end = false;
  const children = new Set();
  function check(ref, list) {
    const resolved = childURL(entry, ref);
    if (!resolved.startsWith(proxy) || !http(resolved.slice(proxy.length))) {
      throw Error('[无损云] HLS 含未中转的地址：请启用代理的播放列表重写');
    }
    if (list) children.add(resolved);
  }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (!line.startsWith('#')) {
      check(line, nextList || /\.m3u8(?:[?#]|$)/i.test(line));
      nextList = false;
      continue;
    }
    if (/^#EXT-X-STREAM-INF:/.test(line)) { master = true; nextList = true; }
    if (line === '#EXT-X-ENDLIST') end = true;
    if (line.startsWith('#EXT-X-')) {
      const tag = line.split(':')[0].slice(7);
      if (!/^(?:VERSION|INDEPENDENT-SEGMENTS|START|STREAM-INF|MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF|SESSION-KEY|KEY|MAP|TARGETDURATION|MEDIA-SEQUENCE|DISCONTINUITY-SEQUENCE|DISCONTINUITY|ENDLIST|PLAYLIST-TYPE|I-FRAMES-ONLY|PROGRAM-DATE-TIME|GAP|BITRATE|BYTERANGE)$/.test(tag)) {
        throw Error('[无损云] 代理模式不接受未验证的 HLS 标签：' + tag);
      }
      const uris = /(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;
      let match;
      while ((match = uris.exec(line))) check(match[1], /^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      if (/[:,]\s*[\w-]*URI\s*=/i.test(line.replace(uris, ''))) throw Error('[无损云] 不支持该 HLS URI 格式');
    } else if (/^#EXT/i.test(line) && !/^#(?:EXTM3U$|EXTINF:)/.test(line)) {
      throw Error('[无损云] 不支持该 HLS 扩展');
    }
  }
  if (!master && !end) throw Error('[无损云] 代理模式下仅支持可预检的点播清单');
  for (const sub of children) await checkHLS(proxy, sub, seen);
}

// ---- 搜索单集聚合 ----
// 采集站把单集当独立 vod 条目（如「第498集《剧名》…」），搜索原样返回会淹没整剧。
// 识别须双信号：标题命中单集模式 且 播放条目恰好 1 集；剧名提取保守，宁漏勿误伤整剧。
function singleEpisodeOf(title) {
const text = clean(title);
if (!text || /解说|预告|花絮/.test(text)) return null;
let m = /^第\s*(\d+)\s*(?:集|话|話|回|期)\s*(?:[（(]\s*(上|中|下)\s*[）)]|(上|中|下))?\s*[《\u3010]([^\u300b\u3011]{2,60})[》\u3011]/.exec(text);
if (m) return {series: clean(m[4]), episode: Number(m[1]), sub: m[2] || m[3] || ''};
m = /^[《\u3010]([^\u300b\u3011]{2,60})[》\u3011]\s*第\s*(\d+)\s*(?:集|话|話|回|期)\s*(?:[（(]\s*(上|中|下)\s*[）)]|(上|中|下))?(?:\s|[-—:：]|$)/.exec(text);
if (m) return {series: clean(m[1]), episode: Number(m[2]), sub: m[3] || m[4] || ''};
m = /^一口气看完\s*[\u3010《]([^\u3011》]{2,60})[\u3011》]\s*[（(](\d+)[）)]/.exec(text);
if (m) return {series: clean(m[1]), episode: Number(m[2]), part: true};
m = /^([^《》\u3010\u3011:：]{2,60}?)\s*[:：]\s*第\s*(\d+)\s*(?:集|话|話|回|期)\s*(?:[（(]\s*(上|中|下)\s*[）)]|(上|中|下))?(?:\s|[-—]|$)/.exec(text);
if (m &&!/第\s*\d+\s*(?:集|话|話|回|期)/.test(m[1])) return {series: clean(m[1]), episode: Number(m[2]), sub: m[3] || m[4] || ''};
m = /^([^《》\u3010\u3011]{2,60}?)\s+第\s*(\d+)\s*(?:集|话|話|回|期)\s*(?:[（(]\s*(上|中|下)\s*[）)]|(上|中|下))?(?:\s|[-—:：]|$)/.exec(text);
if (m &&!/第\s*\d+\s*(?:集|话|話|回|期)/.test(m[1])) return {series: clean(m[1]), episode: Number(m[2]), sub: m[3] || m[4] || ''};
m = /^([^《》\u3010\u3011:：]{2,60}?)第\s*(\d+)\s*(?:集|话|話|回|期)\s*(上|中|下)?(?:\s|[-—:：]|$)/.exec(text);
if (m &&!/第\s*\d+\s*(?:集|话|話|回|期)/.test(m[1])) return {series: clean(m[1]), episode: Number(m[2]), sub: m[3] || ''};
return null;
}
function aggNorm(value) { return clean(value).replace(/[\s·・:：,，.。!！?？'"“”‘’\-—_]/g, '').toLowerCase();}

// 无剧名单集（如「83下：…」「137上：…」「第12集 …」）：标题不带剧名，
// 只能用搜索关键词作剧名聚合；关键词太短/泛词时不聚合，防误伤。
function bareEpisodeOf(title) {
const text = clean(title);
if (!text || /解说|预告|花絮/.test(text)) return null;
let m = /^(?:第\s*)?(\d{1,4})\s*(上|中|下)\s*(?:集\s*)?[:：\-—]/.exec(text);
if (m) return {episode: Number(m[1]), sub: m[2]};
m = /^第\s*(\d{1,4})\s*(?:集|话|話|回|期)\s*(?:[（(]\s*(上|中|下)\s*[）)]|(上|中|下))?(?:\s*[:：\-—]|\s+\S|$)/.exec(text);
if (m) return {episode: Number(m[1]), sub: m[2] || m[3] || ''};
m = /^(\d{1,4})\s*(?:集|话|話|回|期)\s*(上|中|下)?\s*[:：\-—]/.exec(text);
if (m) return {episode: Number(m[1]), sub: m[2] || ''};
m = /^EP\s*(\d{1,4})(?:\s*[:：\-—]|\s+\S|$)/i.exec(text);
if (m) return {episode: Number(m[1]), sub: ''};
return null;
}
function aggKeywordOk(keyword) {
const key = aggNorm(keyword);
if (key.length < 3 || /^\d+$/.test(key)) return false;
return !/^(电视剧|短剧|漫剧|动漫|动画|电影|综艺|纪录片|最新|热门|推荐|全部|合集|更新|国产剧|韩剧|美剧|日剧|港剧|台剧|泰剧)$/.test(key);
}
function epKeyOf(parsed) { return parsed.episode + (parsed.sub || '');}
function subOrderOf(parsed) { return parsed.sub === '上' ? 0 : parsed.sub === '中' ? 1 : parsed.sub === '下' ? 2 : 0;}
function singleRowOf(row, keyword) {
if (!row ||!row.vod ||!Array.isArray(row.episodes) || row.episodes.length!== 1) return null;
if (row.episodes[0] && row.episodes[0].extra) return null;
const parsed = singleEpisodeOf(row.vod.vod_name);
if (parsed && parsed.series && parsed.episode > 0) return parsed;
const bare = bareEpisodeOf(row.vod.vod_name);
if (bare && bare.episode > 0 && aggKeywordOk(keyword)) return {series: clean(keyword), episode: bare.episode, sub: bare.sub, bare: true};
return null;
}
function aggBadge(count) { return '单集合集 · 共' + count + '集';}
function aggItemOf(firstRow, series, count, p) {
const base = itemOf(firstRow.vod, firstRow.itemEpisodes !== undefined ? firstRow.itemEpisodes : firstRow.episodes, p);
if (!base) return null;
const link = 'wsyzy:agg:' + encodeURIComponent(series) + (p? ':via': '');
const badge = aggBadge(count);
return {...base, id: link, link, title: series, mediaType: 'tv',
subtitle: badge, episodeText: badge, durationText: badge,
description: badge + (base.description? ' · ' + base.description: '')};
}
// rows: [{vod, episodes}]，整剧条目原样保留顺序；同剧单集只在首个单集位置出一条合集。
function aggregateSearch(rows, p, keyword) {
const groups = new Map();
for (const row of rows) {
const parsed = singleRowOf(row, keyword);
row._single = parsed;
if (!parsed) continue;
const key = aggNorm(parsed.series);
if (!groups.has(key)) groups.set(key, {series: parsed.series, episodes: new Set()});
groups.get(key).episodes.add(epKeyOf(parsed));
}
if (!groups.size) return rows.map(row => itemOf(row.vod, row.itemEpisodes !== undefined ? row.itemEpisodes : row.episodes, p)).filter(Boolean);
const emitted = new Set(), out = [];
for (const row of rows) {
if (!row._single) {
const item = itemOf(row.vod, row.itemEpisodes !== undefined ? row.itemEpisodes : row.episodes, p);
if (item) out.push(item);
continue;
}
const key = aggNorm(row._single.series);
if (emitted.has(key)) continue;
emitted.add(key);
const group = groups.get(key);
const item = aggItemOf(row, group.series, group.episodes.size, p);
if (item) out.push(item);
}
return out;
}
// 合集详情：每集仍指向原单集 vod 的 play 链接，播放链与整剧详情完全一致；
// 同集多条单集 = 多线路，逐条列出供选择。按集号排序。
function buildAggDetail(rows, series, p) {
const sorted = rows.slice().sort((a, b) =>
(a.parsed.episode - b.parsed.episode) || (subOrderOf(a.parsed) - subOrderOf(b.parsed)) || (Number(a.vod.vod_id) - Number(b.vod.vod_id)));
const distinct = new Set(sorted.map(row => epKeyOf(row.parsed)));
const item = aggItemOf(sorted[0], series, distinct.size, p);
if (!item) return [];
const perEpisode = new Map();
for (const row of sorted) perEpisode.set(epKeyOf(row.parsed), (perEpisode.get(epKeyOf(row.parsed)) || 0) + 1);
const seenPerEpisode = new Map();
item.episodeItems = sorted.map(row => {
const ep = row.parsed.episode;
const epKey = epKeyOf(row.parsed);
const lineIndex = (seenPerEpisode.get(epKey) || 0) + 1;
seenPerEpisode.set(epKey, lineIndex);
const multi = perEpisode.get(epKey) > 1;
const label = (row.parsed.part? '第' + ep + '部分': '第' + ep + '集' + (row.parsed.sub || '')) + (multi? ' · 线路' + lineIndex: '');
const playIndex = Math.max(1, (row.episodes || []).length? 1: 1);
const link = 'wsyzy:play:' + row.vod.vod_id + ':' + playIndex + (p? ':via': '');
return {id: link, link, type: 'url', title: label, posterPath: item.posterPath,
headers: IMAGE_HEADERS, mediaType: 'tv', episode: ep};
});
return item;
}
async function aggDetail(series, p) {
const rows = await collectSingles(series, p);
if (!rows.length) throw Error('[无损云] 没有找到「' + series + '」的单集条目');
return buildAggDetail(rows, series, p);
}

// 联想搜索无分页（最多 20 条），按剧名重搜一次收集单集。
async function collectSingles(series, p) {
const target = aggNorm(series), out = [];
const rows = await suggest(series, p);
if (!rows.length) return out;
const details = await detailByIds(rows.map(row => row.id), p);
for (const vod of details.filter(hasSources)) {
const row = {vod, episodes: buildEpisodes(parseGroups(vod))};
const parsed = singleRowOf(row, series);
if (parsed && aggNorm(parsed.series) === target) out.push({...row, parsed});
}
return out;
}

async function loadList(params = {}) {
  try {
    const p = await setting(params);
    const category = clean(params.category || 'all');
    const data = await videolist({t: category === 'all' ? '' : category, pg: pageOf(params.page)}, p);
    return data.list.filter(hasSources).map(vod => itemOf(vod, null, p)).filter(Boolean);
  } catch (error) {
    throw Error(clean(error && error.message) || '[无损云] 分类加载失败');
  }
}
async function search(params = {}) {
  const keyword = clean(params.keyword);
  if (!keyword) return [];
  // 联想搜索无分页，最多 20 条；第 2 页起直接返回空
  if (pageOf(params.page) > 1) return [];
  try {
    const p = await setting(params);
    const rows = await suggest(keyword, p);
    if (!rows.length) return [];
    // 批量拉详情补全年份/备注并过滤无片源空壳，保持联想排序
    const details = await detailByIds(rows.map(row => row.id), p);
    return aggregateSearch(details.filter(hasSources).map(vod => ({vod, episodes: buildEpisodes(parseGroups(vod)), itemEpisodes: null})), p, keyword);
  } catch (error) {
    throw Error(clean(error && error.message) || '[无损云] 搜索失败');
  }
}
async function loadDetail(raw) {
  const {value, params} = target(raw);
  const aggMatch = /^wsyzy:agg:(.+?)(?::via)?$/.exec(String(value || ''));
  if (aggMatch) {
    try {
      const p = await setting(params, /:via$/.test(String(value)));
      return await aggDetail(decodeURIComponent(aggMatch[1]), p);
    } catch (error) {
      throw Error(clean(error && error.message) || '[无损云] 合集详情加载失败');
    }
  }
  const key = owned(value);
  if (!key || key.kind !== 'detail') throw Error('[无损云] 无法识别的详情链接');
  try {
    const p = await setting(params, key.via);
    const result = await series(key.id, p);
    const item = itemOf(result.vod, result.episodes, p);
    if (!item) return [];
    item.episodeItems = result.episodes.map((episode, index) => ({
      id: 'wsyzy:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''),
      link: 'wsyzy:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''), type: 'url',
      title: episode.label, posterPath: item.posterPath, headers: IMAGE_HEADERS, mediaType: item.mediaType,
      episode: episode.episode
    }));
    return item;
  } catch (error) {
    throw Error(clean(error && error.message) || '[无损云] 详情加载失败');
  }
}
async function loadResource(arg = {}) {
  const {value, params} = target(arg);
  const key = owned(value);
  try {
    const p = await setting(params, key && key.via);
    if (key && key.id) {
      const result = await series(key.id, p);
      if (key.kind === 'play' && !key.episode) return [];
      const index = key.kind === 'play' ? key.episode - 1 : (positive(params.episode) ? Number(params.episode) - 1 : 0);
      const episode = result.episodes[index];
      if (!episode) return [];
      const candidates = streamsOf(episode);
      if (!candidates.length) return [];
      return await buildStreams(candidates, episode, p, result.vod.vod_remarks);
    }
    const vod = await matchVodByTmdb(params, p);
    if (!vod) { console.log('[无损云] TMDB 未匹配到资源', {tmdbId: params.tmdbId, type: params.type, season: params.season, episode: params.episode}); return []; }
    const episode = selectEpisode(buildEpisodes(parseGroups(vod)), params);
    if (!episode) return [];
    const candidates = streamsOf(episode);
    if (!candidates.length) return [];
    return await buildStreams(candidates, episode, p, vod.vod_remarks);
  } catch (error) {
    throw Error(clean(error && error.message) || '[无损云] 播放线路解析失败');
  }
}
