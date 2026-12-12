WidgetMetadata = {
  id: 'vipparse.makka', title: 'VIP解析', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖', version: '1.0.3', requiredVersion: '0.0.7',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_vip.png',
  description: '各平台官方VIP解析：腾讯视频、爱奇艺、优酷、芒果TV、B站官方片源一站聚合，热门剧集、电影、综艺、动漫同步更新。支持分类片库、搜索、详情选集与 TMDB 聚合，自动识别画质，可设置前置代理。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'proxy', title: '前置代理根地址（可选）', type: 'input', value: '',
    description: '填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、支持 Range，并重写 HLS 清单。'}],
  modules: [{id: 'catalog', title: 'VIP解析片库', functionName: 'loadList', cacheDuration: 600, params: [
    {name: 'category', title: '分类', type: 'enumeration', value: 'all', enumOptions: [
      {title: '全部', value: 'all'}, {title: '电影', value: '1'}, {title: '连续剧', value: '2'},
      {title: '综艺', value: '3'}, {title: '动漫', value: '4'}, {title: '少儿', value: '5'},
      {title: '纪录片', value: '6'}, {title: '短剧', value: '7'}
    ]},
    {name: 'page', title: '页码', type: 'page'}
  ]},
  {id: 'loadResource', title: 'VIP解析线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}],
  search: {id: 'search', title: '搜索VIP解析', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 链路分工：TW 官采站只提供平台集页 URL，789 只负责把平台页解析成 m3u8；
// TW 无结果或无 VIP 线时，再用 kpkuang 的快搜/详情/embed 帧取平台 URL 后备。
const TW_API = 'https://cj.tianwe.cn/api.php/provide/vod/';
const KP_SITE = 'https://www.kpkuang.fun';
const KP_SEARCH = 'https://kpdata.flixfiend.top/esearch/index';
const PARSE_SITE = 'https://api-api.789jiexi.net';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY = 'vipparse.proxy';
const IMAGE_HEADERS = {'User-Agent': UA};
const MEDIA_HEADERS = {'User-Agent': UA};
const DETAIL_TTL = 5 * 60 * 1000, DETAIL_MAX = 30;
const detailCache = new Map();
const kpDetailCache = new Map();
const matchCache = new Map();
const PLATFORMS = {
  qq: {name: '腾讯', hosts: ['v.qq.com']},
  qiyi: {name: '爱奇艺', hosts: ['www.iqiyi.com', 'iqiyi.com']},
  youku: {name: '优酷', hosts: ['v.youku.com', 'www.youku.com', 'youku.com']},
  bilibili: {name: 'B站', hosts: ['www.bilibili.com', 'bilibili.com', 'm.bilibili.com']},
  // 芒果排最后：789 上游当前对芒果返回失败，先让可解析的平台出流
  mgtv: {name: '芒果', hosts: ['www.mgtv.com', 'mgtv.com']}
};
const PLATFORM_ORDER = ['qq', 'qiyi', 'youku', 'bilibili', 'mgtv'];

function clean(value) {
  return String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function http(value) { return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || '')); }
function prefix(value) {
  const p = clean(value).replace(/\/+$/, '');
  if (!p && !clean(value)) return '';
  if (!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(p)) {
    throw Error('[VIP解析] 请填写有效的前置代理根地址，不要包含查询参数');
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
    if (required && !p) throw Error('[VIP解析] 该条目使用前置代理，请刷新片库');
    await storeSet(p);
    return p;
  }
  const p = prefix(await storeGet());
  if (required && !p) throw Error('[VIP解析] 前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function target(arg) {
  if (typeof arg === 'string') return {value: arg, params: {}};
  if (arg && typeof arg === 'object') return {value: arg.link != null ? arg.link : arg.id, params: arg};
  return {value: undefined, params: {}};
}
function via(p, url) {
  if (!http(url)) throw Error('[VIP解析] 无效的资源地址');
  return !p || url.startsWith(p) ? url : p + url;
}
function image(value, p, base) {
  let url = clean(value);
  if (!url) return '';
  if (url.startsWith('//')) url = 'https:' + url;
  else if (!http(url)) url = (base || 'https://cj.tianwe.cn/') + url.replace(/^\/+/, '');
  return http(url) ? via(p, url) : '';
}
function pageOf(value) { return positive(value) ? Number(value) : 1; }
function owned(raw) {
  const match = /^vip:(detail|play):([1-9]\d*)(?::([1-9]\d*))?(?::(via))?$/.exec(String(raw || ''));
  if (!match) return null;
  return {kind: match[1], id: match[2], episode: match[3] ? Number(match[3]) : 0, via: !!match[4]};
}
function queryString(fields) {
  return Object.keys(fields).filter(key => fields[key] !== '' && fields[key] != null)
    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(String(fields[key]))).join('&');
}
// timeout 只有 Widget.http.request 能设置；789 解析耗时 5–11s，给足 40s 上限
async function requestRaw(p, url, options = {}) {
  let response;
  try {
    response = await Widget.http.request({
      url: via(p, url), method: options.method || 'GET',
      params: options.params, data: options.data,
      headers: {'User-Agent': UA, ...(options.headers || {})},
      timeout: options.timeout || 30, allow_redirects: !p, decodable: false
    });
  } catch (error) {
    throw Error('[VIP解析] ' + (options.label || '请求') + '失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[VIP解析] 请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[VIP解析] ' + (options.label || '请求') + '返回 HTTP ' + status);
  return response;
}
async function getText(p, url, options = {}) {
  const response = await requestRaw(p, url, options);
  if (typeof (response && response.data) !== 'string') throw Error('[VIP解析] 未返回文本');
  return response.data;
}
async function getJson(p, url, options = {}) {
  const response = await requestRaw(p, url, options);
  let data = response && response.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (error) { throw Error('[VIP解析] 接口未返回 JSON'); }
  }
  return data;
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function twApi(fields, p) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await getJson(p, TW_API + '?' + queryString(fields), {label: 'TW采集接口', timeout: 20});
      if (!data || Number(data.code) !== 1 || !Array.isArray(data.list)) throw Error('[VIP解析] TW采集接口返回了无效数据');
      return data;
    } catch (error) {
      lastError = error;
      if (/HTTP 4\d\d/.test(clean(error && error.message))) break;
      if (attempt < 1) await sleep(800);
    }
  }
  throw lastError;
}
function platformOfFlag(flag) {
  const key = clean(flag).toLowerCase();
  return PLATFORMS[key] ? key : '';
}
function platformOfUrl(url) {
  const match = /^https?:\/\/([^/?#]+)/i.exec(String(url || ''));
  if (!match) return '';
  const host = match[1].toLowerCase().split(':')[0];
  for (const key of PLATFORM_ORDER) if (PLATFORMS[key].hosts.includes(host)) return key;
  return '';
}
function hasVipFlag(vod) {
  return String((vod && vod.vod_play_from) || '').split(/\$\$\$|,/).some(flag => platformOfFlag(flag)); // ac=list 多线用逗号分隔，详情用 $$$
}
function episodeNumber(label, index) {
  const text = clean(label);
  const match = /(?:第\s*)?(\d+)\s*(?:集|话|話|回|期)/.exec(text) || /^(\d+)$/.exec(text);
  return match ? Number(match[1]) : index;
}
function episodeLabel(label, index) {
  const text = clean(label);
  if (/^\d+$/.test(text)) return '第' + Number(text) + '集';
  return text || ('第' + index + '集');
}
function isExtraLabel(label) {
  return /彩蛋|花絮|预告|特辑|幕后|速看|解说|深度解读|reaction|PV|CM/i.test(clean(label));
}
function parseGroups(vod) {
  const names = String(vod.vod_play_from || '').split('$$$');
  const blocks = String(vod.vod_play_url || '').split('$$$');
  const groups = [];
  for (let index = 0; index < blocks.length; index++) {
    const flag = platformOfFlag(names[index]);
    if (!flag) continue; // 只认平台 VIP 线，普通 m3u8 线不要
    const entries = [];
    for (const raw of blocks[index].split('#')) {
      const text = String(raw || '').trim();
      if (!text) continue;
      const cut = text.indexOf('$');
      const rawLabel = clean(cut >= 0 ? text.slice(0, cut) : '正片');
      const url = clean(cut >= 0 ? text.slice(cut + 1) : text);
      const platform = platformOfUrl(url);
      if (!http(url) || !platform) continue;
      const position = entries.length + 1;
      entries.push({
        label: episodeLabel(rawLabel, position), rawLabel,
        episode: episodeNumber(rawLabel, position),
        source: {platform, name: PLATFORMS[platform].name, url}
      });
    }
    if (entries.length) groups.push({platform: flag, entries});
  }
  return groups;
}
// 多平台线路按集号取并集对齐；彩蛋/花絮等 extras 单独成项，不冒充正片集号
function buildEpisodes(groups) {
  const byKey = new Map();
  for (const group of groups) {
    group.entries.forEach((entry, index) => {
      const key = isExtraLabel(entry.rawLabel || entry.label)
        ? 'extra:' + normTitle(entry.label)
        : 'ep:' + entry.episode;
      if (!byKey.has(key)) byKey.set(key, {label: entry.label, episode: entry.episode, extra: key.startsWith('extra:'), sources: []});
      const episode = byKey.get(key);
      if (/^第\d+集$/.test(entry.label)) episode.label = entry.label;
      else if (/正片/.test(entry.label) && !/^第\d+集$/.test(episode.label)) episode.label = '正片';
      if (!episode.sources.some(source => source.platform === entry.source.platform &&
          (source.url || '') === (entry.source.url || '') &&
          JSON.stringify(source.kp || null) === JSON.stringify(entry.source.kp || null))) {
        episode.sources.push(entry.source);
      }
    });
  }
  return Array.from(byKey.values())
    .map(episode => ({...episode, sources: episode.sources.sort((a, b) =>
      PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform))}))
    .filter(episode => episode.sources.length)
    .sort((a, b) => (a.extra - b.extra) || (a.episode - b.episode));
}
function mediaTypeOf(vod, episodes) {
  const typeId = Number(vod.type_id || 0), typeName = clean(vod.type_name);
  if (typeId === 1 || /电影|剧场/.test(typeName)) return 'movie';
  if (episodes && episodes.length === 1 && !episodes[0].extra &&
      !/集|话|話|回|期/.test(episodes[0].label || '')) return 'movie';
  return 'tv';
}
function itemOf(vod, episodes, p) {
  const id = String(vod.vod_id || '');
  if (!positive(id)) return null;
  const link = 'vip:detail:' + id + (p ? ':via' : '');
  const score = Number(vod.vod_score), rating = Number.isFinite(score) && score > 0 ? score : undefined;
  const year = String(vod.vod_year || vod.vod_pubdate || '').slice(0, 10);
  return {
    id: link, link, type: 'url', title: clean(vod.vod_name) || ('VIP影片 ' + id),
    posterPath: image(vod.vod_pic, p), headers: IMAGE_HEADERS,
    mediaType: mediaTypeOf(vod, episodes),
    description: clean(vod.vod_content || vod.vod_blurb),
    ...(rating ? {rating} : {}), genreTitle: clean(vod.type_name),
    releaseDate: /^(?:19|20)\d{2}/.test(year) ? year : '',
    durationText: clean(vod.vod_remarks)
  };
}
async function fetchSeries(id, p) {
  const data = await twApi({ac: 'detail', ids: String(id)}, p);
  const vod = data.list.find(item => String(item.vod_id) === String(id));
  if (!vod) throw Error('[VIP解析] 没有找到影片 ' + id);
  return {vod, episodes: buildEpisodes(parseGroups(vod)), source: 'tw'};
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
async function batchDetails(ids, p) {
  const wanted = [...new Set(ids.map(String).filter(positive))];
  if (!wanted.length) return [];
  let list = [];
  try {
    const data = await twApi({ac: 'detail', ids: wanted.join(',')}, p);
    list = data.list || [];
  } catch (error) { list = []; }
  const found = new Map(list.map(vod => [String(vod.vod_id), vod]));
  const missing = wanted.filter(id => !found.has(id));
  for (let i = 0; i < missing.length; i += 3) {
    const rows = await Promise.all(missing.slice(i, i + 3).map(async id => {
      try { return (await series(id, p)).vod; } catch (error) { return null; }
    }));
    for (const vod of rows) if (vod) found.set(String(vod.vod_id), vod);
  }
  return wanted.map(id => found.get(id)).filter(Boolean);
}

/* ---------------------------------------------- TMDB 跨模块聚合匹配
   TW/kpkuang 都没有 TMDB ID。Rex 在 TMDB 详情页带 tmdbId/type/season/episode
   调用 loadResource；这里反向按剧名在采集站检索，校验标题/季/年份后取平台集页。
   TMDB 不分季、采集站按季拆条目：先搜「剧名+第N季」，年份按该季播出年校验。 */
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
function titleScore(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.6 + 0.35 * Math.min(a.length, b.length) / Math.max(a.length, b.length);
  const grams = text => { const out = new Set(); for (let i = 0; i < text.length - 1; i++) out.add(text.slice(i, i + 2)); if (text.length === 1) out.add(text); return out; };
  const ga = grams(a), gb = grams(b); let shared = 0;
  for (const g of ga) if (gb.has(g)) shared++;
  return ga.size && gb.size ? shared / (ga.size + gb.size - shared) : 0;
}
function isVariantTitle(name, targetName) {
  const variant = /解说|速看|预告|特别版|花絮|彩蛋|深度解读|特辑|幕后|reaction/i;
  return variant.test(clean(name)) && !variant.test(clean(targetName));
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
  for (const value of [params.seriesName, params.episodeName]) {
    if (/第\s*(?:[0-9]+|[一二三四五六七八九十]+)\s*[季部期]/.test(String(value || ''))) return seasonOf(value);
  }
  return 1;
}
function matchQueries(params, meta, type, season) {
  const queries = [];
  if (type === 'tv') {
    const base = meta.title || clean(params.seriesName);
    if (base) queries.push(base + '第' + toCnNumber(season) + '季');
  }
  for (const value of [clean(params.seriesName), meta.title, meta.original]) {
    if (value && !queries.includes(value)) queries.push(value);
  }
  return queries;
}
function yearAccepted(year, type, meta, seasonYear) {
  if (!year) return true;
  if (type === 'tv') {
    if (seasonYear) return Math.abs(year - seasonYear) <= 1;
    return !meta.year || year >= meta.year - 1;
  }
  return !meta.year || Math.abs(year - meta.year) <= 1;
}
async function matchTwByTmdb(params, meta, type, season, seasonYear, p) {
  const targetBase = baseTitle(meta.title || meta.original);
  const targetName = meta.title || clean(params.seriesName);
  const queries = matchQueries(params, meta, type, season);
  const found = new Map();
  let searched = false;
  for (let qi = 0; qi < queries.length; qi++) {
    for (let pg = 1; pg <= 2; pg++) {
      let data;
      try { data = await twApi({ac: 'list', wd: queries[qi], pg}, p); searched = true; }
      catch (error) { return {result: null, searched: false}; } // TW 不可用时立刻切 kpkuang，不逐个查询重试
      if (!data.list.length) break;
      for (const vod of data.list) {
        const id = String(vod.vod_id || '');
        if (!positive(id) || found.has(id)) continue;
        if (!hasVipFlag(vod)) continue;
        if (isVariantTitle(vod.vod_name, targetName)) continue;
        const score = titleScore(targetBase, baseTitle(vod.vod_name));
        if (score < 0.72) continue;
        if (type === 'tv' && seasonOf(vod.vod_name) !== season) continue;
        found.set(id, {vod, score, queryIndex: qi});
      }
      if ([...found.values()].some(row => row.score >= 0.999)) break;
    }
    if ([...found.values()].some(row => row.score >= 0.999)) break;
  }
  const candidates = [...found.values()]
    .sort((a, b) => (b.score - a.score) || (a.queryIndex - b.queryIndex))
    .slice(0, 8);
  if (!candidates.length) return {result: null, searched};
  const details = await batchDetails(candidates.map(row => row.vod.vod_id), p);
  const byId = new Map(details.map(vod => [String(vod.vod_id), vod]));
  const expectedYear = seasonYear || meta.year;
  let best = null, bestScore = 0, bestYearDiff = Infinity;
  for (const row of candidates) {
    const vod = byId.get(String(row.vod.vod_id));
    if (!vod) continue;
    const episodes = buildEpisodes(parseGroups(vod));
    if (!episodes.length) continue;
    const year = Number(String(vod.vod_year || '').slice(0, 4));
    if (!yearAccepted(year, type, meta, seasonYear)) continue;
    if (type === 'movie' && mediaTypeOf(vod, episodes) !== 'movie' &&
        episodes.filter(episode => !episode.extra).length !== 1) continue;
    const yearDiff = year && expectedYear ? Math.abs(year - expectedYear) : 999;
    if (row.score > bestScore || (row.score === bestScore && yearDiff < bestYearDiff)) {
      bestScore = row.score; bestYearDiff = yearDiff;
      best = {vod, episodes, source: 'tw'};
    }
  }
  return {result: best, searched};
}

// ---- kpkuang 后备：快搜 → 详情 VIP 线 tab → embed 帧取平台 URL ----
function bytes64(s) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const text = String(s || '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z\d+/]+={0,2}$/.test(text)) throw Error('[VIP解析] base64 数据无效');
  const out = []; let bits = 0, value = 0;
  for (const ch of text) {
    if (ch === '=') break;
    value = (value << 6) | chars.indexOf(ch); bits += 6;
    if (bits >= 8) { bits -= 8; out.push((value >> bits) & 255); }
  }
  return Uint8Array.from(out);
}
function asciiBytes(text) { return Uint8Array.from(String(text), ch => ch.charCodeAt(0)); }
function bytesToUtf8(bytes) {
  return decodeURIComponent(Array.from(bytes, b => '%' + b.toString(16).padStart(2, '0')).join(''));
}
async function kpSearch(keyword, p) {
  const callback = 'kpSearch' + Math.random().toString(36).slice(2);
  const url = KP_SEARCH + '?' + queryString({kw: keyword, callback, ts: Date.now()});
  // 快搜校验 Referer，不带会恒返回 code 0 空结果
  const text = await getText(p, url, {label: 'kpkuang快搜', timeout: 30,
    headers: {Referer: KP_SITE + '/'}});
  const match = /\{[\s\S]*\}/.exec(text);
  if (!match) return [];
  let body;
  try { body = JSON.parse(match[0]); } catch (error) { return []; }
  if (!body || Number(body.code) !== 1 || !body.js) return [];
  let rows;
  try { rows = JSON.parse(bytesToUtf8(bytes64(body.js))); } catch (error) { return []; }
  return (Array.isArray(rows) ? rows : []).map(row => {
    const data = row && row.data ? row.data : {};
    return {
      id: String(row && row.id || ''), name: clean(data.vod_name),
      year: Number(String(data.vod_year || '').slice(0, 4)) || 0,
      pic: clean(data.vod_douban_cover || data.vod_imdb_poster || data.vod_pic),
      remarks: clean(data.vod_remarks || data.vod_update)
    };
  }).filter(row => positive(row.id) && row.name);
}
async function fetchKpDetail(id, p) {
  const html = await getText(p, KP_SITE + '/voddetail/' + id + '.html',
    {label: 'kpkuang详情', timeout: 40, headers: {Referer: KP_SITE + '/'}});
  if (!Widget.html || typeof Widget.html.load !== 'function') throw Error('[VIP解析] HTML 解析不可用');
  const $ = Widget.html.load(html), lines = [];
  $('[data-provider][data-label]').each((_, element) => {
    const panel = $(element);
    const label = clean(panel.attr('data-label'));
    const provider = platformOfFlag(panel.attr('data-provider'));
    if (!provider || !/VIP解析/.test(label)) return;
    const entries = [];
    panel.find('a[href*="/vodplay/"]').each((__, anchor) => {
      const href = String($(anchor).attr('href') || '');
      const match = /\/vodplay\/([1-9]\d*)-([1-9]\d*)-([1-9]\d*)\.html/.exec(href);
      if (!match || match[1] !== String(id)) return;
      const rawLabel = clean($(anchor).text());
      const position = entries.length + 1;
      entries.push({
        label: episodeLabel(rawLabel, position), rawLabel,
        episode: episodeNumber(rawLabel, position),
        source: {platform: provider, name: PLATFORMS[provider].name,
          kp: {id: match[1], sid: match[2], nid: match[3]}}
      });
    });
    if (entries.length) lines.push({platform: provider, label, entries});
  });
  return {id: String(id), lines, episodes: buildEpisodes(lines)};
}
async function kpDetail(id, p) {
  const now = Date.now(), cacheKey = id + (p ? ':via' : ''), hit = kpDetailCache.get(cacheKey);
  if (hit && hit.promise && now - hit.at < DETAIL_TTL) return await hit.promise;
  if (kpDetailCache.size >= DETAIL_MAX) kpDetailCache.delete(kpDetailCache.keys().next().value);
  const entry = {at: now, promise: fetchKpDetail(id, p)};
  kpDetailCache.set(cacheKey, entry);
  try { return await entry.promise; }
  catch (error) { kpDetailCache.delete(cacheKey); throw error; }
}
async function matchKp(params, meta, type, season, seasonYear, p) {
  const targetBase = baseTitle(meta.title || meta.original);
  const targetName = meta.title || clean(params.seriesName);
  const queries = matchQueries(params, meta, type, season);
  const found = new Map();
  for (let qi = 0; qi < queries.length; qi++) {
    let rows = [];
    try { rows = await kpSearch(queries[qi], p); } catch (error) { rows = []; }
    for (const row of rows) {
      if (found.has(row.id) || isVariantTitle(row.name, targetName)) continue;
      const score = titleScore(targetBase, baseTitle(row.name));
      if (score < 0.72) continue;
      if (type === 'tv' && seasonOf(row.name) !== season) continue;
      if (!yearAccepted(row.year, type, meta, seasonYear)) continue;
      found.set(row.id, {...row, score, queryIndex: qi});
    }
    if ([...found.values()].some(row => row.score >= 0.999)) break;
  }
  const expectedYear = seasonYear || meta.year;
  const candidates = [...found.values()]
    .sort((a, b) => (b.score - a.score) ||
      ((a.year && expectedYear ? Math.abs(a.year - expectedYear) : 999) -
       (b.year && expectedYear ? Math.abs(b.year - expectedYear) : 999)) ||
      (a.queryIndex - b.queryIndex))
    .slice(0, 4);
  for (let i = 0; i < candidates.length; i += 3) {
    const batch = await Promise.all(candidates.slice(i, i + 3).map(async row => {
      try {
        const detail = await kpDetail(row.id, p);
        if (!detail.episodes.length) return null;
        if (type === 'movie' && detail.episodes.filter(episode => !episode.extra).length !== 1 &&
            !/电影|剧场/.test(row.name)) return null;
        return {vod: {vod_id: row.id, vod_name: row.name, vod_year: row.year || '',
          vod_pic: row.pic, vod_remarks: row.remarks}, episodes: detail.episodes, source: 'kpkuang'};
      } catch (error) { return null; }
    }));
    const hit = batch.find(Boolean);
    if (hit) return hit;
  }
  return null;
}
function selectEpisode(episodes, params) {
  const playable = episodes.filter(episode => !episode.extra);
  if (!playable.length) return null;
  const want = positive(params.episode) ? Number(params.episode) : 0;
  if (!want) return playable[0];
  return playable.find(episode => episode.episode === want) || playable[want - 1] || null;
}

// ---- 789 解析：GET 配置页取 url/time/key → POST api.php → AES 解密 m3u8 ----
async function kpPlatformUrl(source, p) {
  const kp = source.kp;
  const embed = KP_SITE + '/vodplay/' + kp.id + '-' + kp.sid + '-' + kp.nid + '.html?embed=1';
  const html = await getText(p, embed, {label: 'kpkuang播放页', timeout: 40,
    headers: {Referer: KP_SITE + '/voddetail/' + kp.id + '.html'}});
  let frameUrl = '';
  const script = /<script[^>]+id=["']al-playback-config["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (script) {
    try { frameUrl = clean(JSON.parse(script[1]).frameUrl); } catch (error) { frameUrl = ''; }
  }
  if (!frameUrl) {
    const match = /"frameUrl"\s*:\s*"((?:\\.|[^"\\])*)"/.exec(html);
    if (match) {
      try { frameUrl = JSON.parse('"' + match[1] + '"'); } catch (error) { frameUrl = match[1].replace(/\\\//g, '/'); }
    }
  }
  const cut = frameUrl.indexOf('?url=');
  if (cut < 0) throw Error('[VIP解析] kpkuang播放页未给出平台地址');
  let platformUrl = frameUrl.slice(cut + 5);
  try { platformUrl = decodeURIComponent(platformUrl); } catch (error) { /* 未编码时原样使用 */ }
  if (!http(platformUrl) || !platformOfUrl(platformUrl)) throw Error('[VIP解析] kpkuang平台地址无效');
  return platformUrl;
}
async function parse789(platformUrl, p) {
  const page = PARSE_SITE + '/jiexi.php?url=' + encodeURIComponent(platformUrl);
  const html = await getText(p, page, {label: '789解析页', timeout: 40});
  const configMatch = /var\s+config\s*=\s*\{([\s\S]*?)\}\s*;/.exec(html);
  const config = configMatch ? configMatch[1] : html;
  const field = name => {
    const match = new RegExp('["\']' + name + '["\']\\s*:\\s*["\']([^"\']*)["\']').exec(config);
    return match ? match[1] : '';
  };
  const url = field('url'), time = field('time'), key = field('key');
  if (!url || !time || !key) throw Error('[VIP解析] 789解析页未下发配置');
  const body = await getJson(p, PARSE_SITE + '/api.php', {
    label: '789解析接口', method: 'POST', timeout: 40,
    params: {url, time, key}, headers: {Referer: via(p, page)}
  });
  if (!body || String(body.code) !== '200' || !body.url) {
    throw Error('[VIP解析] 789解析失败' + (body && body.msg ? '：' + clean(body.msg) : ''));
  }
  let stream;
  try {
    stream = bytesToUtf8(VipAES.cbc(asciiBytes('ARTPLAYERliUlanG'), asciiBytes('ArtplayerliUlanG'))
      .decrypt(bytes64(body.url)));
  } catch (error) {
    throw Error('[VIP解析] 789解析结果解密失败');
  }
  stream = clean(stream).replace(/http:\/\//g, 'https://');
  if (!http(stream)) throw Error('[VIP解析] 789未返回有效播放地址');
  return stream;
}

// ---- 画质识别：RESOLUTION > 分片码率 > 收紧文字 > 地址画质词，无信号不标 ----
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
function qualityFromPlaylist(text) {
  let bestH = 0, bestBw = 0;
  const re = /RESOLUTION=(\d+)x(\d+)/g;
  let m;
  while ((m = re.exec(String(text || '')))) {
    const h = Number(m[2]), w = Number(m[1]);
    const effH = w >= h ? h : w; // 竖屏按宽度定档，避免 1080x1920 误标 2K
    const bwM = /BANDWIDTH=(\d+)/.exec(String(text || '').slice(Math.max(0, m.index - 200), m.index));
    const bw = bwM ? Number(bwM[1]) : 0;
    if (effH > bestH || (effH === bestH && bw > bestBw)) { bestH = effH; bestBw = bw; }
  }
  return qualityLabelForHeight(bestH);
}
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
function qualityFromUrl(url) {
  const m = /(?:^|[^0-9a-z])(2160p|1440p|1080p|720p|480p|360p|4k|2k)(?:[^0-9a-z]|$)/i.exec(String(url || '').toLowerCase());
  if (!m) return '';
  const q = m[1].toLowerCase();
  if (q === '4k') return '4K';
  if (q === '2k') return '2K';
  return q.toUpperCase();
}
function childURL(base, ref) {
  if (!ref || /[\s\\{}]/.test(ref)) throw Error('[VIP解析] 不支持动态或非法 HLS 引用');
  if (http(ref)) return ref;
  if (ref.startsWith('//')) return base.split(':')[0] + ':' + ref;
  if (/^[\w+.-]+:/.test(ref)) throw Error('[VIP解析] 不支持该 HLS URI');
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
  if (seen.size >= 32) throw Error('[VIP解析] HLS 子清单过多');
  seen.add(entry);
  const text = preText != null ? preText : await getText(proxy, entry, {label: 'HLS清单', timeout: 40});
  if (!/^\s*#EXTM3U\b/.test(text)) throw Error('[VIP解析] 前置代理未返回 HLS 清单');
  let nextList = false, master = false, end = false;
  const children = new Set();
  function check(ref, list) {
    const resolved = childURL(entry, ref);
    if (!resolved.startsWith(proxy) || !http(resolved.slice(proxy.length))) {
      throw Error('[VIP解析] HLS 含未中转的地址：请启用代理的播放列表重写');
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
        throw Error('[VIP解析] 代理模式不接受未验证的 HLS 标签：' + tag);
      }
      const uris = /(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;
      let match;
      while ((match = uris.exec(line))) check(match[1], /^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      if (/[:,]\s*[\w-]*URI\s*=/i.test(line.replace(uris, ''))) throw Error('[VIP解析] 不支持该 HLS URI 格式');
    } else if (/^#EXT/i.test(line) && !/^#(?:EXTM3U$|EXTINF:)/.test(line)) {
      throw Error('[VIP解析] 不支持该 HLS 扩展');
    }
  }
  if (!master && !end) throw Error('[VIP解析] 代理模式下仅支持可预检的点播清单');
  for (const sub of children) await checkHLS(proxy, sub, seen);
}
// 逐线解析并分批并行（每批 3 条）；单线失败跳过，全部失败把原因带回去
async function buildStreams(episode, p, hint) {
  const candidates = [], seen = new Set();
  for (const source of episode.sources) {
    const key = source.platform + '|' + (source.url || JSON.stringify(source.kp || {}));
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(source);
  }
  const results = [];
  for (let i = 0; i < candidates.length; i += 3) {
    results.push(...await Promise.all(candidates.slice(i, i + 3).map(async source => {
      try {
        const platformUrl = source.url || await kpPlatformUrl(source, p);
        const streamUrl = await parse789(platformUrl, p);
        const url = via(p, streamUrl);
        let text = '';
        if (/\.m3u8(?:[?#]|$)/i.test(streamUrl.split(/[?#]/)[0])) {
          // 清单只拉一次：代理校验与读画质共用；非代理拉取失败不丢流
          try { text = await getText(p, url, {label: 'HLS清单', timeout: p ? 25 : 15}); }
          catch (error) { if (p) throw error; }
          if (p) await checkHLS(p, url, new Set(), text);
          else if (!/^\s*#EXTM3U\b/.test(text)) text = '';
        }
        const quality = qualityFromPlaylist(text) || qualityFromSegmentBitrate(text) ||
          qualityFromText(source.name + ' ' + episode.label + ' ' + (hint || '')) ||
          qualityFromUrl(streamUrl);
        const line = source.name + 'VIP解析';
        return {
          name: quality ? quality + ' · ' + line : line,
          description: episode.label + (quality ? ' · ' + quality : ''),
          url, customHeaders: MEDIA_HEADERS, headers: MEDIA_HEADERS, playerType: 'app'
        };
      } catch (error) {
        return {error: clean(error && error.message) || '[VIP解析] 解析失败'};
      }
    })));
  }
  return {
    streams: results.filter(item => item && item.url),
    errors: results.filter(item => item && item.error).map(item => item.error)
  };
}
async function kpFallbackStreams(params, meta, type, season, seasonYear, p) {
  const hit = await matchKp(params, meta, type, season, seasonYear, p);
  if (!hit) return {streams: [], errors: ['[VIP解析] kpkuang后备未匹配到VIP线路']};
  const episode = selectEpisode(hit.episodes, params);
  if (!episode) return {streams: [], errors: ['[VIP解析] kpkuang后备没有对应集']};
  return await buildStreams(episode, p, hit.vod.vod_remarks);
}

async function loadList(params = {}) {
  try {
    const p = await setting(params);
    const category = clean(params.category || 'all');
    const data = await twApi({ac: 'videolist', t: category === 'all' ? '' : category,
      pg: pageOf(params.page)}, p);
    const rows = data.list.some(vod => vod.vod_play_from != null)
      ? data.list.filter(hasVipFlag) : data.list;
    return rows.map(vod => itemOf(vod, buildEpisodes(parseGroups(vod)), p)).filter(Boolean);
  } catch (error) {
    throw Error(clean(error && error.message) || '[VIP解析] 分类加载失败');
  }
}
async function search(params = {}) {
  const keyword = clean(params.keyword);
  if (!keyword) return [];
  try {
    const p = await setting(params);
    const data = await twApi({ac: 'list', wd: keyword, pg: pageOf(params.page)}, p);
    const rows = data.list.filter(hasVipFlag);
    if (!rows.length) return [];
    // ac=list 只有基本字段，批量详情补海报/年份并确认确有平台 VIP 线
    const details = await batchDetails(rows.map(vod => vod.vod_id), p);
    if (!details.length) return rows.map(vod => itemOf(vod, null, p)).filter(Boolean);
    return details
      .map(vod => ({vod, episodes: buildEpisodes(parseGroups(vod))}))
      .filter(row => row.episodes.length)
      .map(row => itemOf(row.vod, row.episodes, p)).filter(Boolean);
  } catch (error) {
    throw Error(clean(error && error.message) || '[VIP解析] 搜索失败');
  }
}
async function loadDetail(raw) {
  const {value, params} = target(raw);
  const key = owned(value);
  if (!key || key.kind !== 'detail') throw Error('[VIP解析] 无法识别的详情链接');
  try {
    const p = await setting(params, key.via);
    const result = await series(key.id, p);
    const item = itemOf(result.vod, result.episodes, p);
    if (!item) return [];
    item.episodeItems = result.episodes.map((episode, index) => ({
      id: 'vip:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''),
      link: 'vip:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''), type: 'url',
      title: episode.label, posterPath: item.posterPath, headers: IMAGE_HEADERS,
      mediaType: item.mediaType, episode: episode.episode
    }));
    return item;
  } catch (error) {
    throw Error(clean(error && error.message) || '[VIP解析] 详情加载失败');
  }
}
async function loadResource(arg = {}) {
  const {value, params} = target(arg);
  const key = owned(value);
  const p = await setting(params, key && key.via);
  if (key && key.id) {
    const result = await series(key.id, p);
    const episode = key.kind === 'play'
      ? result.episodes[key.episode - 1]
      : selectEpisode(result.episodes, params);
    if (!episode) throw Error('[VIP解析] 没有对应集');
    const built = await buildStreams(episode, p, result.vod.vod_remarks);
    if (built.streams.length) return built.streams;
    // TW 线解析全失败时，用剧名去 kpkuang 后备再取一次平台地址
    const meta = {title: clean(result.vod.vod_name), original: '',
      year: Number(String(result.vod.vod_year || '').slice(0, 4)) || 0};
    const type = mediaTypeOf(result.vod, result.episodes);
    const season = type === 'tv' ? seasonOf(result.vod.vod_name) : 0;
    const fallbackParams = {...params, seriesName: clean(result.vod.vod_name),
      episode: String(episode.episode)};
    const fallback = await kpFallbackStreams(fallbackParams, meta, type, season, meta.year, p)
      .catch(error => ({streams: [], errors: [clean(error && error.message)]}));
    if (fallback.streams.length) return fallback.streams;
    throw Error(built.errors[0] || fallback.errors[0] || '[VIP解析] 全部解析线路失败');
  }
  // TMDB 聚合路径：全部失败返回 []，不把解析错误抛给详情页
  try {
    const tmdbId = positive(params.tmdbId) ? String(params.tmdbId) :
      (positive(params.id) && ['movie', 'tv'].includes(params.type) ? String(params.id) : '');
    if (!tmdbId) return [];
    const type = params.type === 'movie' ? 'movie' : 'tv';
    const season = type === 'tv' ? seasonFromParams(params) : 0;
    const cacheKey = type + '.' + tmdbId + '.s' + season + (p ? ':via' : '');
    let meta;
    try { meta = await tmdbMeta(tmdbId, type); } catch (error) { return []; }
    if (!meta) return [];
    const seasonYear = type === 'tv' ? await tmdbSeasonYear(tmdbId, season) : 0;
    let hit = matchCache.has(cacheKey) ? matchCache.get(cacheKey) : null;
    if (!hit) {
      const matched = await matchTwByTmdb(params, meta, type, season, seasonYear, p);
      hit = matched.result;
      if (hit || matched.searched) {
        if (matchCache.size >= DETAIL_MAX) matchCache.delete(matchCache.keys().next().value);
        matchCache.set(cacheKey, hit || false);
      }
    }
    if (hit) {
      const episode = selectEpisode(hit.episodes, params);
      if (episode) {
        const built = await buildStreams(episode, p, hit.vod.vod_remarks);
        if (built.streams.length) return built.streams;
        console.log('[VIP解析] TW线路解析失败，切kpkuang后备', built.errors);
      }
    }
    const fallback = await kpFallbackStreams(params, meta, type, season, seasonYear, p);
    if (fallback.streams.length) return fallback.streams;
    console.log('[VIP解析] TMDB 未匹配到可解析资源',
      {tmdbId: params.tmdbId, type: params.type, season: params.season, episode: params.episode},
      fallback.errors);
    return [];
  } catch (error) {
    console.log('[VIP解析] 聚合解析失败', clean(error && error.message));
    return [];
  }
}

/* Bundled @noble/ciphers 1.3.0
The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)
Copyright (c) 2016 Thomas Pornin <pornin@bolet.org>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.*/
var VipAES=(()=>{var S=Object.defineProperty;var $=Object.getOwnPropertyDescriptor;var G=Object.getOwnPropertyNames;var J=Object.prototype.hasOwnProperty;var Q=(t,n)=>{for(var e in n)S(t,e,{get:n[e],enumerable:!0})},X=(t,n,e,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of G(n))!J.call(t,r)&&r!==e&&S(t,r,{get:()=>n[r],enumerable:!(o=$(n,r))||o.enumerable});return t};var tt=t=>X(S({},"__esModule",{value:!0}),t);var ht={};Q(ht,{cbc:()=>W});function nt(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"}function x(t,...n){if(!nt(t))throw new Error("Uint8Array expected");if(n.length>0&&!n.includes(t.length))throw new Error("Uint8Array expected of length "+n+", got length="+t.length)}function m(t){return new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4))}function T(...t){for(let n=0;n<t.length;n++)t[n].fill(0)}var et=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function M(t,n){return t.buffer===n.buffer&&t.byteOffset<n.byteOffset+n.byteLength&&n.byteOffset<t.byteOffset+t.byteLength}function C(t,n){if(M(t,n)&&t.byteOffset<n.byteOffset)throw new Error("complex overlap of input and output is not supported")}var P=(t,n)=>{function e(o,...r){if(x(o),!et)throw new Error("Non little-endian hardware is not yet supported");if(t.nonceLength!==void 0){let i=r[0];if(!i)throw new Error("nonce / iv required");t.varSizeNonce?x(i):x(i,t.nonceLength)}let s=t.tagLength;s&&r[1]!==void 0&&x(r[1]);let u=n(o,...r),l=(i,a)=>{if(a!==void 0){if(i!==2)throw new Error("cipher output not supported");x(a)}},c=!1;return{encrypt(i,a){if(c)throw new Error("cannot encrypt() twice with same key + nonce");return c=!0,x(i),l(u.encrypt.length,a),u.encrypt(i,a)},decrypt(i,a){if(x(i),s&&i.length<s)throw new Error("invalid ciphertext length: smaller than tagLength="+s);return l(u.decrypt.length,a),u.decrypt(i,a)}}}return Object.assign(e,t),e};function K(t,n,e=!0){if(n===void 0)return new Uint8Array(t);if(n.length!==t)throw new Error("invalid output length, expected "+t+", got: "+n.length);if(e&&!B(n))throw new Error("invalid output, must be aligned");return n}function B(t){return t.byteOffset%4===0}function v(t){return Uint8Array.from(t)}var U=16;var ot=283;function N(t){return t<<1^ot&-(t>>7)}function _(t,n){let e=0;for(;n>0;n>>=1)e^=t&-(n&1),t=N(t);return e}var O=(()=>{let t=new Uint8Array(256);for(let e=0,o=1;e<256;e++,o^=N(o))t[e]=o;let n=new Uint8Array(256);n[0]=99;for(let e=0;e<255;e++){let o=t[255-e];o|=o<<8,n[t[e]]=(o^o>>4^o>>5^o>>6^o>>7^99)&255}return T(t),n})(),rt=O.map((t,n)=>O.indexOf(n)),ct=t=>t<<24|t>>>8,I=t=>t<<8|t>>>24;function k(t,n){if(t.length!==256)throw new Error("Wrong sbox length");let e=new Uint32Array(256).map((f,i)=>n(t[i])),o=e.map(I),r=o.map(I),s=r.map(I),u=new Uint32Array(256*256),l=new Uint32Array(256*256),c=new Uint16Array(256*256);for(let f=0;f<256;f++)for(let i=0;i<256;i++){let a=f*256+i;u[a]=e[f]^o[i],l[a]=r[f]^s[i],c[a]=t[f]<<8|t[i]}return{sbox:t,sbox2:c,T0:e,T1:o,T2:r,T3:s,T01:u,T23:l}}var z=k(O,t=>_(t,3)<<24|t<<16|t<<8|_(t,2)),j=k(rt,t=>_(t,11)<<24|_(t,13)<<16|_(t,9)<<8|_(t,14)),st=(()=>{let t=new Uint8Array(16);for(let n=0,e=1;n<16;n++,e=N(e))t[n]=e;return t})();function V(t){x(t);let n=t.length;if(![16,24,32].includes(n))throw new Error("aes: invalid key size, should be 16, 24 or 32, got "+n);let{sbox2:e}=z,o=[];B(t)||o.push(t=v(t));let r=m(t),s=r.length,u=c=>E(e,c,c,c,c),l=new Uint32Array(n+28);l.set(r);for(let c=s;c<l.length;c++){let f=l[c-1];c%s===0?f=u(ct(f))^st[c/s-1]:s>6&&c%s===4&&(f=u(f)),l[c]=l[c-s]^f}return T(...o),l}function it(t){let n=V(t),e=n.slice(),o=n.length,{sbox2:r}=z,{T0:s,T1:u,T2:l,T3:c}=j;for(let f=0;f<o;f+=4)for(let i=0;i<4;i++)e[f+i]=n[o-f-4+i];T(n);for(let f=4;f<o-4;f++){let i=e[f],a=E(r,i,i,i,i);e[f]=s[a&255]^u[a>>>8&255]^l[a>>>16&255]^c[a>>>24]}return e}function A(t,n,e,o,r,s){return t[e<<8&65280|o>>>8&255]^n[r>>>8&65280|s>>>24&255]}function E(t,n,e,o,r){return t[n&255|e&65280]|t[o>>>16&255|r>>>16&65280]<<16}function H(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=z,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,e,o,r),w=t[c++]^A(u,l,e,o,r,n),g=t[c++]^A(u,l,o,r,n,e),h=t[c++]^A(u,l,r,n,e,o);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,e,o,r),a=t[c++]^E(s,e,o,r,n),b=t[c++]^E(s,o,r,n,e),d=t[c++]^E(s,r,n,e,o);return{s0:i,s1:a,s2:b,s3:d}}function ft(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=j,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,r,o,e),w=t[c++]^A(u,l,e,n,r,o),g=t[c++]^A(u,l,o,e,n,r),h=t[c++]^A(u,l,r,o,e,n);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,r,o,e),a=t[c++]^E(s,e,n,r,o),b=t[c++]^E(s,o,e,n,r),d=t[c++]^E(s,r,o,e,n);return{s0:i,s1:a,s2:b,s3:d}}function lt(t){if(x(t),t.length%U!==0)throw new Error("aes-(cbc/ecb).decrypt ciphertext should consist of blocks with size "+U)}function ut(t,n,e){x(t);let o=t.length,r=o%U;if(!n&&r!==0)throw new Error("aec/(cbc-ecb): unpadded plaintext with disabled padding");B(t)||(t=v(t));let s=m(t);if(n){let l=U-r;l||(l=U),o=o+l}e=K(o,e),C(t,e);let u=m(e);return{b:s,o:u,out:e}}function at(t,n){if(!n)return t;let e=t.length;if(!e)throw new Error("aes/pcks5: empty ciphertext not allowed");let o=t[e-1];if(o<=0||o>16)throw new Error("aes/pcks5: wrong padding");let r=t.subarray(0,-o);for(let s=0;s<o;s++)if(t[e-s-1]!==o)throw new Error("aes/pcks5: wrong padding");return r}function gt(t){let n=new Uint8Array(16),e=m(n);n.set(t);let o=U-t.length;for(let r=U-o;r<U;r++)n[r]=o;return e}var W=P({blockSize:16,nonceLength:16},function(n,e,o={}){let r=!o.disablePadding;return{encrypt(s,u){let l=V(n),{b:c,o:f,out:i}=ut(s,r,u),a=e,b=[l];B(a)||b.push(a=v(a));let d=m(a),p=d[0],y=d[1],w=d[2],g=d[3],h=0;for(;h+4<=c.length;)p^=c[h+0],y^=c[h+1],w^=c[h+2],g^=c[h+3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g;if(r){let L=gt(s.subarray(h*4));p^=L[0],y^=L[1],w^=L[2],g^=L[3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g}return T(...b),i},decrypt(s,u){lt(s);let l=it(n),c=e,f=[l];B(c)||f.push(c=v(c));let i=m(c);u=K(s.length,u),B(s)||f.push(s=v(s)),C(s,u);let a=m(s),b=m(u),d=i[0],p=i[1],y=i[2],w=i[3];for(let g=0;g+4<=a.length;){let h=d,L=p,q=y,D=w;d=a[g+0],p=a[g+1],y=a[g+2],w=a[g+3];let{s0:F,s1:Y,s2:Z,s3:R}=ft(l,d,p,y,w);b[g++]=F^h,b[g++]=Y^L,b[g++]=Z^q,b[g++]=R^D}return T(...f),at(u,r)}}});return tt(ht);})();
/*! Bundled license information:

@noble/ciphers/esm/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/
