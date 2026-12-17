WidgetMetadata = {
  id: 'zhenxiang.makka', title: '臻享解析', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖', version: '1.0.4', requiredVersion: '0.0.7',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_vip.png',
  description: '各平台VIP解析（臻享线）：腾讯视频、爱奇艺、优酷、芒果TV、B站片源一站聚合，热门剧集、电影、综艺、动漫同步更新。支持分类片库、搜索、详情选集与 TMDB 聚合，自动识别画质，可设置前置代理。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'proxy', title: '前置代理根地址（可选）', type: 'input', value: '',
    description: '填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、支持 Range，并重写 HLS 清单。'}],
  modules: [{id: 'catalog', title: '臻享解析片库', functionName: 'loadList', cacheDuration: 600, params: [
    {name: 'category', title: '分类', type: 'enumeration', value: 'all', enumOptions: [
      {title: '全部', value: 'all'}, {title: '电影', value: '1'}, {title: '连续剧', value: '2'},
      {title: '综艺', value: '3'}, {title: '动漫', value: '4'}, {title: '少儿', value: '5'},
      {title: '纪录片', value: '6'}, {title: '短剧', value: '7'}
    ]},
    {name: 'page', title: '页码', type: 'page'}
  ]},
  {id: 'loadResource', title: '臻享解析线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}],
  search: {id: 'search', title: '搜索臻享解析', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 链路分工：TW 官采站只提供平台集页 URL，臻享解析（aibox 接口0）把平台页解析成 m3u8。
const TW_API = 'https://cj.tianwe.cn/api.php/provide/vod/';
const AIBOX_SITE = 'https://aibox.eu.org';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY = 'zhenxiang.proxy';
const API_DOMAIN_KEY = 'zhenxiang.apiDomain'; // 与 proxy 键分开存，互不覆盖
const API_DOMAIN_TTL = 24 * 60 * 60 * 1000; // 解析接口域名一天查一次，失败时立即重查
const IMAGE_HEADERS = {'User-Agent': UA};
const MEDIA_HEADERS = {'User-Agent': UA};
const DETAIL_TTL = 5 * 60 * 1000, DETAIL_MAX = 30;
const detailCache = new Map();
const matchCache = new Map();
const PLATFORMS = {
  qq: {name: '腾讯', hosts: ['v.qq.com']},
  qiyi: {name: '爱奇艺', hosts: ['www.iqiyi.com', 'iqiyi.com']},
  youku: {name: '优酷', hosts: ['v.youku.com', 'www.youku.com', 'youku.com']},
  bilibili: {name: 'B站', hosts: ['www.bilibili.com', 'bilibili.com', 'm.bilibili.com']},
  mgtv: {name: '芒果', hosts: ['www.mgtv.com', 'mgtv.com']}
};
const PLATFORM_ORDER = ['qq', 'qiyi', 'youku', 'mgtv', 'bilibili'];

function clean(value) {
  return String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function http(value) { return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || '')); }
function prefix(value) {
  const p = clean(value).replace(/\/+$/, '');
  if (!p && !clean(value)) return '';
  if (!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(p)) {
    throw Error('[臻享解析] 请填写有效的前置代理根地址，不要包含查询参数');
  }
  return p + '/';
}
async function storeGet(key) {
  const storage = Widget.storage;
  if (!storage) return undefined;
  if (typeof storage.getItem === 'function') return await storage.getItem(key || PROXY_KEY);
  if (typeof storage.get === 'function') return await storage.get(key || PROXY_KEY);
  return undefined;
}
async function storeSet(value, key) {
  const storage = Widget.storage;
  if (!storage) return;
  if (typeof storage.setItem === 'function') { await storage.setItem(key || PROXY_KEY, value); return; }
  if (typeof storage.set === 'function') await storage.set(key || PROXY_KEY, value);
}
async function setting(params, required) {
  if (params && params.proxy != null) {
    const p = prefix(params.proxy);
    if (required && !p) throw Error('[臻享解析] 该条目使用前置代理，请刷新片库');
    await storeSet(p);
    return p;
  }
  const p = prefix(await storeGet());
  if (required && !p) throw Error('[臻享解析] 前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function target(arg) {
  if (typeof arg === 'string') return {value: arg, params: {}};
  if (arg && typeof arg === 'object') return {value: arg.link != null ? arg.link : arg.id, params: arg};
  return {value: undefined, params: {}};
}
function via(p, url) {
  if (!http(url)) throw Error('[臻享解析] 无效的资源地址');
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
  const match = /^zx:(detail|play):([1-9]\d*)(?::([1-9]\d*))?(?::(via))?$/.exec(String(raw || ''));
  if (!match) return null;
  return {kind: match[1], id: match[2], episode: match[3] ? Number(match[3]) : 0, via: !!match[4]};
}
function queryString(fields) {
  return Object.keys(fields).filter(key => fields[key] !== '' && fields[key] != null)
    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(String(fields[key]))).join('&');
}
// timeout 只有 Widget.http.request 能设置；臻享 resolve 实测 1.3–2.3s
async function requestRaw(p, url, options = {}) {
  let response;
  try {
    response = await Widget.http.request({
      url: via(p, url), method: options.method || 'GET',
      params: options.params, data: options.data,
      headers: {'User-Agent': UA, ...(options.headers || {})},
      timeout: options.timeout || 30, allow_redirects: !p, decodable: false,
      base64Data: !!options.base64Data
    });
  } catch (error) {
    throw Error('[臻享解析] ' + (options.label || '请求') + '失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[臻享解析] 请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[臻享解析] ' + (options.label || '请求') + '返回 HTTP ' + status);
  return response;
}
async function getText(p, url, options = {}) {
  const response = await requestRaw(p, url, options);
  if (typeof (response && response.data) !== 'string') throw Error('[臻享解析] 未返回文本');
  return response.data;
}
async function getJson(p, url, options = {}) {
  const response = await requestRaw(p, url, options);
  let data = response && response.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (error) { throw Error('[臻享解析] 接口未返回 JSON'); }
  }
  return data;
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function twApi(fields, p) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await getJson(p, TW_API + '?' + queryString(fields), {label: 'TW采集接口', timeout: 20});
      if (!data || Number(data.code) !== 1 || !Array.isArray(data.list)) throw Error('[臻享解析] TW采集接口返回了无效数据');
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
          source.url === entry.source.url)) {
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
  const link = 'zx:detail:' + id + (p ? ':via' : '');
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
  if (!vod) throw Error('[臻享解析] 没有找到影片 ' + id);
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
   TW 没有 TMDB ID。Rex 在 TMDB 详情页带 tmdbId/type/season/episode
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
      catch (error) { return {result: null, searched: false}; } // TW 不可用时直接放弃，不逐个查询重试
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

// ---- base64/字节工具（meta 域名与解析响应解密共用） ----
function bytes64(s) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const text = String(s || '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z\d+/]+={0,2}$/.test(text)) throw Error('[臻享解析] base64 数据无效');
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
function selectEpisode(episodes, params) {
  const playable = episodes.filter(episode => !episode.extra);
  if (!playable.length) return null;
  const want = positive(params.episode) ? Number(params.episode) : 0;
  if (!want) return playable[0];
  return playable.find(episode => episode.episode === want) || playable[want - 1] || null;
}

// ---- 臻享解析：抓 aibox 页面 meta 拿 API 域名（子域名轮换）→ ECDH+HKDF+AES-GCM 解密响应 ----
// 接口域名缓存：内存 + Widget.storage 持久化 24 小时（Rex 上下文重建也不丢），
// 过期或 resolve 失败才重抓 meta；并发多线共用同一次抓取，不重复请求
let apiBaseCache = {base: '', at: 0};
let apiBaseInflight = null;
async function fetchApiBase(p) {
  const html = await getText(p, AIBOX_SITE + '/', {label: '臻享解析页', timeout: 30});
  const match = /<meta[^>]+name=["']x-r2["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']x-r2["']/i.exec(html);
  if (!match) throw Error('[臻享解析] 解析页未下发接口域名');
  const base = bytesToUtf8(bytes64(match[1])).replace(/\/+$/, '');
  if (!http(base)) throw Error('[臻享解析] 解析接口域名无效');
  apiBaseCache = {base, at: Date.now()};
  try { await storeSet(JSON.stringify(apiBaseCache), API_DOMAIN_KEY); } catch (error) { /* 存不下就只用内存缓存 */ }
  return base;
}
async function zhenxiangApiBase(p, force) {
  const now = Date.now();
  if (!force && apiBaseCache.base && now - apiBaseCache.at < API_DOMAIN_TTL) return apiBaseCache.base;
  if (!force) {
    try {
      const raw = await storeGet(API_DOMAIN_KEY);
      const saved = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (saved && http(saved.base) && now - Number(saved.at || 0) < API_DOMAIN_TTL) {
        apiBaseCache = {base: saved.base, at: Number(saved.at)};
        return saved.base;
      }
    } catch (error) { /* 持久缓存读不到就走抓取 */ }
  }
  if (!apiBaseInflight) {
    apiBaseInflight = fetchApiBase(p).finally(() => { apiBaseInflight = null; });
  }
  return await apiBaseInflight;
}
function b64url(bytes) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    out += chars[a >> 2] + chars[((a & 3) << 4) | ((b || 0) >> 4)];
    if (b != null) out += chars[((b & 15) << 2) | ((c || 0) >> 6)];
    if (c != null) out += chars[c & 63];
  }
  return out;
}
function randomBytes32() {
  const out = new Uint8Array(32);
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
  if (c && typeof c.getRandomValues === 'function') { c.getRandomValues(out); return out; }
  for (let i = 0; i < 32; i++) out[i] = Math.floor(Math.random() * 256);
  return out;
}
async function resolveZhenxiangOnce(platformUrl, p, forceBase) {
  const base = await zhenxiangApiBase(p, forceBase);
  const p256 = ZhenCrypto.p256;
  let priv = randomBytes32();
  while (!p256.utils.isValidSecretKey(priv)) priv = randomBytes32();
  const pub = p256.getPublicKey(priv, false);
  const page = AIBOX_SITE + '/?url=' + encodeURIComponent(platformUrl);
  const response = await requestRaw(p, base + '/public/resolve', {
    label: '臻享解析接口', method: 'POST', timeout: 30, base64Data: true,
    data: {page_url: platformUrl},
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/vnd.soplayer.v1;key=' + b64url(pub),
      Origin: AIBOX_SITE, Referer: via(p, page)
    }
  });
  if (typeof response.data !== 'string' || !response.data) throw Error('[臻享解析] 解析接口未返回数据');
  let buf;
  try { buf = bytes64(response.data); } catch (error) { throw Error('[臻享解析] 解析响应格式无效'); }
  if (buf.length < 79) throw Error('[臻享解析] 解析响应过短');
  let data;
  try {
    const shared = p256.getSharedSecret(priv, buf.slice(1, 66)).slice(1);
    const key = ZhenCrypto.hkdf(ZhenCrypto.sha256, shared, undefined,
      asciiBytes('SoPlayer response v1'), 32);
    const plain = ZhenCrypto.gcm(key, buf.slice(66, 78), buf.slice(0, 78)).decrypt(buf.slice(78));
    data = JSON.parse(bytesToUtf8(plain));
  } catch (error) {
    throw Error('[臻享解析] 解析响应解密失败');
  }
  const stream = clean(data && data.line && data.line.url);
  if (!http(stream)) throw Error('[臻享解析] 未返回有效播放地址');
  return stream;
}
async function resolveZhenxiang(platformUrl, p) {
  try {
    return await resolveZhenxiangOnce(platformUrl, p, false);
  } catch (error) {
    // 域名刚抓过还失败多半是接口临时 502，直接重试 resolve，不再重抓 meta；
    // 域名是旧缓存才可能是轮换，清缓存重抓 meta 再试。只重试一次，不无限重试
    if (apiBaseCache.base && Date.now() - apiBaseCache.at < 60 * 1000) {
      return await resolveZhenxiangOnce(platformUrl, p, false);
    }
    apiBaseCache = {base: '', at: 0};
    return await resolveZhenxiangOnce(platformUrl, p, true);
  }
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
  if (!ref || /[\s\\{}]/.test(ref)) throw Error('[臻享解析] 不支持动态或非法 HLS 引用');
  if (http(ref)) return ref;
  if (ref.startsWith('//')) return base.split(':')[0] + ':' + ref;
  if (/^[\w+.-]+:/.test(ref)) throw Error('[臻享解析] 不支持该 HLS URI');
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
  if (seen.size >= 32) throw Error('[臻享解析] HLS 子清单过多');
  seen.add(entry);
  const text = preText != null ? preText : await getText(proxy, entry, {label: 'HLS清单', timeout: 40});
  if (!/^\s*#EXTM3U\b/.test(text)) throw Error('[臻享解析] 前置代理未返回 HLS 清单');
  let nextList = false, master = false, end = false;
  const children = new Set();
  function check(ref, list) {
    const resolved = childURL(entry, ref);
    if (!resolved.startsWith(proxy) || !http(resolved.slice(proxy.length))) {
      throw Error('[臻享解析] HLS 含未中转的地址：请启用代理的播放列表重写');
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
        throw Error('[臻享解析] 代理模式不接受未验证的 HLS 标签：' + tag);
      }
      const uris = /(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;
      let match;
      while ((match = uris.exec(line))) check(match[1], /^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      if (/[:,]\s*[\w-]*URI\s*=/i.test(line.replace(uris, ''))) throw Error('[臻享解析] 不支持该 HLS URI 格式');
    } else if (/^#EXT/i.test(line) && !/^#(?:EXTM3U$|EXTINF:)/.test(line)) {
      throw Error('[臻享解析] 不支持该 HLS 扩展');
    }
  }
  if (!master && !end) throw Error('[臻享解析] 代理模式下仅支持可预检的点播清单');
  for (const sub of children) await checkHLS(proxy, sub, seen);
}
// 逐线解析并分批并行（每批 3 条）；单线失败跳过，全部失败把原因带回去
async function buildStreams(episode, p, hint) {
  const candidates = [], seen = new Set();
  for (const source of episode.sources) {
    const key = source.platform + '|' + source.url;
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(source);
  }
  const results = [];
  for (let i = 0; i < candidates.length; i += 3) {
    results.push(...await Promise.all(candidates.slice(i, i + 3).map(async source => {
      try {
        const streamUrl = await resolveZhenxiang(source.url, p);
        const url = via(p, streamUrl);
        let text = '';
        if (p && /\.m3u8(?:[?#]|$)/i.test(streamUrl.split(/[?#]/)[0])) {
          // 仅代理模式拉清单做中转校验。非代理不拉：实测四平台清单 97–174KB、
          // 无 RESOLUTION/码率信号，拉取只拖慢出流且流地址有效期短，画质走文字信号
          text = await getText(p, url, {label: 'HLS清单', timeout: 25});
          await checkHLS(p, url, new Set(), text);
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
        return {error: clean(error && error.message) || '[臻享解析] 解析失败'};
      }
    })));
  }
  return {
    streams: results.filter(item => item && item.url),
    errors: results.filter(item => item && item.error).map(item => item.error)
  };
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
const link = 'zx:agg:' + encodeURIComponent(series) + (p? ':via': '');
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
const link = 'zx:play:' + row.vod.vod_id + ':' + playIndex + (p? ':via': '');
return {id: link, link, type: 'url', title: label, posterPath: item.posterPath,
headers: IMAGE_HEADERS, mediaType: 'tv', episode: ep};
});
return item;
}
async function aggDetail(series, p) {
const rows = await collectSingles(series, p);
if (!rows.length) throw Error('[臻享解析] 没有找到「' + series + '」的单集条目');
return buildAggDetail(rows, series, p);
}

// 按剧名重搜收集单集：翻页封顶 8 页，vod_id 去重，无新条目提前停。
async function collectSingles(series, p) {
const target = aggNorm(series), seen = new Set(), out = [];
for (let pg = 1; pg <= 8; pg++) {
let data;
try { data = await twApi({ac: 'list', wd: series, pg, pagesize: 50}, p);} catch (error) { break;}
const rows = (data.list || []).filter(hasVipFlag).filter(vod =>!seen.has(String(vod.vod_id)));
if (!rows.length) break;
rows.forEach(vod => seen.add(String(vod.vod_id)));
const details = await batchDetails(rows.map(vod => vod.vod_id), p);
for (const vod of details) {
const row = {vod, episodes: buildEpisodes(parseGroups(vod))};
const parsed = singleRowOf(row, series);
if (parsed && aggNorm(parsed.series) === target) out.push({...row, parsed});
}
if ((data.list || []).length < 20) break;
}
return out;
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
    throw Error(clean(error && error.message) || '[臻享解析] 分类加载失败');
  }
}
async function search(params = {}) {
  const keyword = clean(params.keyword);
  if (!keyword) return [];
  try {
    const p = await setting(params);
    const data = await twApi({ac: 'list', wd: keyword, pg: pageOf(params.page), pagesize: 50}, p);
    const rows = data.list.filter(hasVipFlag);
    if (!rows.length) return [];
    // ac=list 只有基本字段，批量详情补海报/年份并确认确有平台 VIP 线
    const details = await batchDetails(rows.map(vod => vod.vod_id), p);
    if (!details.length) return rows.map(vod => itemOf(vod, null, p)).filter(Boolean);
    return aggregateSearch(details.map(vod => ({vod, episodes: buildEpisodes(parseGroups(vod))})).filter(row => row.episodes.length), p, keyword);
  } catch (error) {
    throw Error(clean(error && error.message) || '[臻享解析] 搜索失败');
  }
}
async function loadDetail(raw) {
  const {value, params} = target(raw);
  const aggMatch = /^zx:agg:(.+?)(?::via)?$/.exec(String(value || ''));
  if (aggMatch) {
    try {
      const p = await setting(params, /:via$/.test(String(value)));
      return await aggDetail(decodeURIComponent(aggMatch[1]), p);
    } catch (error) {
      throw Error(clean(error && error.message) || '[臻享解析] 合集详情加载失败');
    }
  }
  const key = owned(value);
  if (!key || key.kind !== 'detail') throw Error('[臻享解析] 无法识别的详情链接');
  try {
    const p = await setting(params, key.via);
    const result = await series(key.id, p);
    const item = itemOf(result.vod, result.episodes, p);
    if (!item) return [];
    item.episodeItems = result.episodes.map((episode, index) => ({
      id: 'zx:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''),
      link: 'zx:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''), type: 'url',
      title: episode.label, posterPath: item.posterPath, headers: IMAGE_HEADERS,
      mediaType: item.mediaType, episode: episode.episode
    }));
    return item;
  } catch (error) {
    throw Error(clean(error && error.message) || '[臻享解析] 详情加载失败');
  }
}
async function loadResource(arg = {}) {
  const {value, params} = target(arg);
  const key = owned(value);
  const p = await setting(params, key && key.via);
  // 与 TW 详情/匹配并行预热接口域名（有 24h 缓存时只是读 storage），冷启动不串行等 meta 页
  zhenxiangApiBase(p, false).catch(() => {});
  if (key && key.id) {
    const result = await series(key.id, p);
    const episode = key.kind === 'play'
      ? result.episodes[key.episode - 1]
      : selectEpisode(result.episodes, params);
    if (!episode) throw Error('[臻享解析] 没有对应集');
    const built = await buildStreams(episode, p, result.vod.vod_remarks);
    if (built.streams.length) return built.streams;
    throw Error(built.errors[0] || '[臻享解析] 全部解析线路失败');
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
        console.log('[臻享解析] 线路解析失败', built.errors);
      }
    }
    console.log('[臻享解析] TMDB 未匹配到可解析资源',
      {tmdbId: params.tmdbId, type: params.type, season: params.season, episode: params.episode});
    return [];
  } catch (error) {
    console.log('[臻享解析] 聚合解析失败', clean(error && error.message));
    return [];
  }
}

/* Bundled @noble/curves 2.5.0 (P-256), @noble/ciphers 2.5.0 (AES-GCM), @noble/hashes 2.5.0 (SHA-256/HKDF)
The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.*/
var ZhenCrypto=(()=>{var me=Object.defineProperty;var Hf=Object.getOwnPropertyDescriptor;var Df=Object.getOwnPropertyNames;var Ff=Object.prototype.hasOwnProperty;var Mf=(t,e,f)=>e in t?me(t,e,{enumerable:!0,configurable:!0,writable:!0,value:f}):t[e]=f;var qf=(t,e)=>{for(var f in e)me(t,f,{get:e[f],enumerable:!0})},Cf=(t,e,f,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of Df(e))!Ff.call(t,r)&&r!==f&&me(t,r,{get:()=>e[r],enumerable:!(n=Hf(e,r))||n.enumerable});return t};var Pf=t=>Cf(me({},"__esModule",{value:!0}),t);var k=(t,e,f)=>Mf(t,typeof e!="symbol"?e+"":e,f);var Hr={};qf(Hr,{gcm:()=>jf,hkdf:()=>gf,p256:()=>yf,sha256:()=>Te});var zf=t=>t/2**32|0,Zf=t=>t>>>0;function _n(t,e,f,n){let r=zf(f),o=Zf(f);t.setUint32(e,n?o:r,n),t.setUint32(e+4,n?r:o,n)}function Ee(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in t&&t.BYTES_PER_ELEMENT===1}var ce=t=>t?`"${t}" `:"";function mt(t,e=""){if(typeof t!="number")throw new TypeError(ce(e)+"expected number, got "+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(ce(e)+"expected integer >= 0, got "+t);return t}function Be(t,e="outputLen"){if(mt(t,e),t>=2**29)throw new RangeError(ce(e)+"expected fewer than 2^29 bytes");return t}function Tn(t,e=""){if(typeof t!="boolean")throw new TypeError(ce(e)+"expected boolean, got type="+typeof t);return t}function Ut(t,e,f=""){if(Ee(t)&&(e===void 0||t.length===e))return t;e!==void 0&&mt(e,"length");let n=Ee(t),r=e!==void 0?` of length ${e}`:"",o=n?`length=${t.length}`:`type=${typeof t}`,i=ce(f)+"expected Uint8Array"+r+", got "+o;throw n?new RangeError(i):new TypeError(i)}function Qt(t){if(typeof t!="function"||typeof t.create!="function")throw new TypeError("expected hash wrapped by utils.createHasher");if(Object.prototype.hasOwnProperty.call(t,"tupleMode")&&t.tupleMode)throw new TypeError("expected a byte-stream hash");if(mt(t.outputLen),mt(t.blockLen),t.outputLen<1||t.blockLen<1)throw new Error("hash blockLen / outputLen must be >= 1")}function Jt(t,e=!0){if(e!==!0&&e!==!1)throw new TypeError('"checkFinished" expected boolean, got type='+typeof e);if(t.destroyed)throw new Error("hash was destroyed");if(e&&t.finished)throw new Error("digest() was already called")}function Ae(t,e){Ut(t,void 0,"output");let f=e.outputLen;if(!(t.length>=f))throw new RangeError('"output" expected length >= '+f)}function qt(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}function $e(t){return new DataView(t.buffer,t.byteOffset,t.byteLength)}var vn=typeof Uint8Array.from([]).toHex=="function"&&typeof Uint8Array.fromHex=="function",Vf=Array.from({length:256},(t,e)=>e.toString(16).padStart(2,"0"));function Oe(t){if(Ut(t),vn)return t.toHex();let e=[],f="";for(let n of t)e.push(Vf[n]),e.length===4096&&(f+=e.join(""),e.length=0);return f+e.join("")}function Rn(t){return t>=48&&t<=57?t-48:t>=65&&t<=70?t-55:t>=97&&t<=102?t-87:void 0}function Ke(t){if(typeof t!="string")throw new TypeError("hex string expected, got "+typeof t);if(vn)try{return Uint8Array.fromHex(t)}catch(r){throw r instanceof SyntaxError?new RangeError(r.message):r}let e=t.length,f=e/2;if(e%2)throw new RangeError("hex string expected, got unpadded hex of length "+e);let n=new Uint8Array(f);for(let r=0,o=0;r<f;r++,o+=2){let i=Rn(t.charCodeAt(o)),s=Rn(t.charCodeAt(o+1));if(i===void 0||s===void 0){let c=t[o]+t[o+1];throw new RangeError('hex string expected, got non-hex character "'+c+'" at index '+o)}n[r]=i*16+s}return n}function In(...t){let e=0;for(let n=0;n<t.length;n++){let r=t[n];Ut(r),e+=r.length}let f=new Uint8Array(e);for(let n=0,r=0;n<t.length;n++){let o=t[n];f.set(o,r),r+=o.length}return f}function Sn(t,e){try{return Be(t.outputLen),t.update(e).digest()}catch(f){throw t.destroy(),f}}function Ln(t){let e;try{return e=new Uint8Array(Be(t.outputLen)),t.digestInto(e),e}catch(f){throw e&&qt(e),t.destroy(),f}}function Un(t,e,f,n=!1){let r=Uint8Array.prototype,o=Object.getPrototypeOf,i=ArrayBuffer.isView,s=Object.prototype.hasOwnProperty,c=Object.getOwnPropertyDescriptor(o(r),Symbol.toStringTag).get;return Object.freeze(Object.assign((l,h)=>n&&h!==void 0||!i(l)||o(l)!==r||c.call(l)!=="Uint8Array"||s.call(l,"length")||s.call(l,"buffer")||s.call(l,"byteOffset")||s.call(l,"byteLength")||l.length>e?t(l,h):f(l,l.length),t))}function $f(t,e,f){let n=e(void 0);return t.outputLen=n.outputLen,t.blockLen=n.blockLen,t.canXOF=n.canXOF,t.create=r=>e(r),f&&Object.assign(t,f),Object.freeze(t)}function Nn(t,e){return $f((n,r)=>{let o=t(r);try{return o.update(n).digest()}catch(i){throw o.destroy(),i}},t,e)}function kn(t=32){mt(t,"bytesLength");let e=typeof globalThis=="object"?globalThis.crypto:null;if(typeof e?.getRandomValues!="function")throw new Error("crypto.getRandomValues must be defined");if(t>65536)throw new RangeError(`"bytesLength" expected <= 65536, got ${t}`);return e.getRandomValues(new Uint8Array(t))}var jn=t=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,t])});var _e=class{constructor(e,f,n,r){k(this,"blockLen");k(this,"outputLen");k(this,"canXOF",!1);k(this,"padOffset");k(this,"isLE");k(this,"buffer");k(this,"view");k(this,"finished",!1);k(this,"length",0);k(this,"pos",0);k(this,"destroyed",!1);mt(e,"blockLen"),mt(f,"outputLen"),mt(n,"padOffset"),Tn(r,"isLE"),this.blockLen=e,this.outputLen=f,this.padOffset=n,this.isLE=r,this.buffer=new Uint8Array(e),this.view=$e(this.buffer)}update(e){Jt(this),Ut(e);let{view:f,buffer:n,blockLen:r}=this,o=e.length,i=!1;for(let s=0;s<o;){let c=Math.min(r-this.pos,o-s);if(c===r){if(o-s<2*r&&e.byteLength-s>=r){n.set(o===r?e:e.subarray(s,s+r)),this.process(f,0),n.fill(0),s+=r,i=!0;continue}let u=$e(e);for(;r<=o-s;s+=r)this.process(u,s);i=!0;continue}n.set(s===0&&c===o?e:e.subarray(s,s+c),this.pos),this.pos+=c,s+=c,this.pos===r&&(this.process(f,0),this.pos=0,i=!0)}return this.length+=e.length,i&&this.roundClean(),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let{buffer:f,view:n,blockLen:r,isLE:o}=this,{pos:i}=this;f[i++]=128,f.fill(0,i),this.padOffset>r-i&&(this.process(n,0),f.fill(0)),_n(n,r-8,this.length*8,o),this.process(n,0),this.roundClean();let s=this.outputLen,c=s/4,u=this.get();if(s%4||c>u.length)throw new Error("invalid outputLen");for(let l=0,h=0;l<c;l++,h+=4){let a=u[l];o?(e[h]=a,e[h+1]=a>>>8,e[h+2]=a>>>16,e[h+3]=a>>>24):(e[h]=a>>>24,e[h+1]=a>>>16,e[h+2]=a>>>8,e[h+3]=a)}}digest(){let{buffer:e,outputLen:f}=this;this.digestInto(e);let n=e.slice(0,f);return this.destroy(),n}_cloneIntoMeta(e){let{buffer:f,length:n,finished:r,destroyed:o,pos:i}=this;return e.destroyed=o,e.finished=r,e.length=n,e.pos=i,i&&e.buffer.set(f),e}clone(){return this._cloneInto()}};function Ye(t,e,f){let n=0;for(let r=2,o=0;o<t.length;r++){let i=2;for(;r%i;)i++;if(i===r){let s=e(r)%1*4294967296|0;t[o++]=s,n=(n<<5)-n+s|0}}if(n!==f)throw new Error("invalid SHA2 constants");return t}var Xe=Ye(new Uint32Array(8),Math.sqrt,-1516613119);var Hn=Ye(new Int32Array(64),Math.cbrt,-366505483),Re=new Int32Array(new ArrayBuffer(64)),We=!1;function Kf(t,e,f){t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f}var Yf=new Int32Array(8);function Dn(t,e){let f=t[0],n=t[1],r=t[2],o=t[3],i=t[4],s=t[5],c=t[6],u=t[7],l=0,h=0;for(let a=0;a<64;a+=2){let d=a&15,p=e[d];if(a>=16){let S=e[d+1&15],N=e[d+14&15];p=(p+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[d+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[d]=p}l=((u+Hn[a]|0)+p|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0;let m=a+1&15,y=e[m];if(a>=16){let S=e[m+1&15],N=e[m+14&15];y=(y+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[m+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[m]=y}l=((u+Hn[a+1]|0)+y|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0}t[0]=f+t[0]|0,t[1]=n+t[1]|0,t[2]=r+t[2]|0,t[3]=o+t[3]|0,t[4]=i+t[4]|0,t[5]=s+t[5]|0,t[6]=c+t[6]|0,t[7]=u+t[7]|0}function Xf(t,e,f,n,r,o){o.set(f);for(let s=0;;s+=64){let c=Math.min(64,Math.max(0,e-s)),u=0;for(;u+4<=c;u+=4){let d=s+u;r[u>>>2]=t[d]<<24|t[d+1]<<16|t[d+2]<<8|t[d+3]}for(let d=u>>>2;d<16;d++)r[d]=0;let l=0,h=24;for(;u<c;u++,h-=8)l|=t[s+u]<<h;e>=s&&c<64&&(r[u>>>2]=l|128<<h);let a=e-s<56;if(a&&(r[15]=e*8),Dn(o,r),a)break}let i=new Uint8Array(n);for(let s=0;s<n;s+=4)Kf(i,s,o[s>>>2]);return i}function Wf(t,e,f,n){let r=!We,o=r?Re:new Int32Array(16),i=r?Yf:new Int32Array(8);r&&(We=!0);try{return Xf(t,e,f,n,o,i)}finally{for(let s=0;s<16;s++)o[s]=0;for(let s=0;s<8;s++)i[s]=0;r&&(We=!1)}}function Gf(t,e){let f=t.outputLen;return Un(t,119,(n,r)=>Wf(n,r,e,f))}var Ge=class extends _e{constructor(f,n){super(64,f,8,!1);k(this,"S");let r=new Int32Array(8);r.set(n),this.S=r}get(){return this.S}_cloneInto(f){return(f||(f=new this.constructor)).S.set(this.S),this._cloneIntoMeta(f)}process(f,n){for(let r=0;r<16;r++,n+=4)Re[r]=f.getInt32(n,!1);Dn(this.S,Re)}roundClean(){for(let f=0;f<16;f++)Re[f]=0}destroy(){this.destroyed=!0,this.buffer.fill(0);for(let f=0;f<8;f++)this.S[f]=0}},Qe=class extends Ge{constructor(){super(32,Xe)}};var Te=Gf(Nn(()=>new Qe,jn(1)),Xe);function Ie(t,e,f=()=>{}){if(!Array.isArray(t))throw new TypeError(`"${e}" expected array, got type=${typeof t}`);for(let n=0;n<t.length;n++)f(t[n],`${e}[${n}]`);return t}var wt=(t,e,f)=>Ut(t,e,f),Yt=mt;function qn(t,e=""){if(typeof t!="string"){let f=e&&`"${e}" `;throw new TypeError(f+"expected string, got type="+typeof t)}return t}function $t(t,e="object"){if(t===null||typeof t!="object"||Array.isArray(t)||ArrayBuffer.isView(t)||Object.prototype.toString.call(t)!=="[object Object]")throw new TypeError(e==="object"?"expected valid options object":`"${e}" expected object, got type=${typeof t}`);return t}var Fn=(t,e)=>Object.prototype.hasOwnProperty.call(t,e);function at(t,e){let f=t;if(Fn(f,e))return t[e];if(e in f){for(let n=Object.getPrototypeOf(f);n!==null;n=Object.getPrototypeOf(n))if(Fn(n,e)){if(n===Object.prototype)return;throw new TypeError(`param "${String(e)}" is invalid: expected own property`)}}}function te(t,e){if(typeof t!="function")throw new TypeError(`"${e}" is invalid: expected function, got ${typeof t}`);return t}var Je=Oe,zt=(...t)=>In(...t),Se=t=>Ke(t),ne=Ee,Le=t=>kn(t),ve=BigInt(0),Mn=BigInt(1),Qf=t=>t?`"${t}" `:"";function Tt(t,e=""){if(typeof t!="boolean")throw new TypeError(Qf(e)+"expected boolean, got type="+typeof t);return t}function Ue(t){if(typeof t=="bigint"){if(!Kt(t))throw new RangeError("positive bigint expected, got "+t)}else Yt(t);return t}function le(t,e=""){if(typeof t!="number"){let f=e&&`"${e}" `;throw new TypeError(f+"expected number, got type="+typeof t)}if(!Number.isSafeInteger(t)){let f=e&&`"${e}" `;throw new RangeError(f+"expected safe integer, got "+t)}}function ue(t){let e=Ue(t).toString(16);return e.length&1?"0"+e:e}function Cn(t){if(typeof t!="string")throw new TypeError("hex string expected, got "+typeof t);return t===""?ve:BigInt("0x"+t)}function Ct(t){return Cn(Oe(t))}function tn(t){return Cn(Oe(Jf(Ut(t)).reverse()))}function Ne(t,e){if(mt(e),e===0)throw new Error("zero output length is invalid");t=Ue(t);let f=e*2,n=t.toString(16);if(n.length>f)throw new RangeError("number is too large");return Ke(n.padStart(f,"0"))}function en(t,e){return Ne(t,e).reverse()}function Jf(t){return Uint8Array.from(wt(t))}function Kt(t){return typeof t=="bigint"&&ve<=t}function nn(t,e,f){return Kt(t)&&Kt(e)&&Kt(f)&&e<=t&&t<f}function fn(t,e,f,n){if(!nn(e,f,n))throw new RangeError("expected valid "+t+": "+f+" <= n < "+n+", got "+e)}function fe(t){if(t<ve)throw new Error("expected non-negative bigint, got "+t);return t===ve?0:t.toString(2).length}var ae=t=>(Yt(t,"n"),(Mn<<BigInt(t))-Mn);function Pn(t,e,f){if(mt(t,"hashLen"),mt(e,"qByteLen"),typeof f!="function")throw new TypeError("hmacFn must be a function");let n=y=>new Uint8Array(y),r=Uint8Array.of(),o=Uint8Array.of(0),i=Uint8Array.of(1),s=1e3,c=n(t),u=n(t),l=0,h=()=>{c.fill(1),u.fill(0),l=0},a=(...y)=>f(u,zt(c,...y)),d=(y=r)=>{u=a(o,y),c=a(),y.length!==0&&(u=a(i,y),c=a())},p=()=>{if(l++>=s)throw new Error("drbg: tried max amount of iterations");let y=0,S=[];for(;y<e;){c=a();let N=c.slice();S.push(N),y+=c.length}return zt(...S)};return(y,S)=>{h(),d(y);let N;for(;(N=S(p()))===void 0;)d();return h(),N}}function Ht(t,e={},f={},n="object"){$t(t,n),$t(e,"fields"),$t(f,"optFields");function r(i,s,c){let u=n==="object"?`param "${String(i)}"`:`"${n}.${String(i)}"`,l;if(!c&&s==="function")l=t[i];else try{l=at(t,i)}catch{throw new TypeError(`${u} is invalid: expected own property`)}if(c&&l===void 0)return;let h=typeof l;if(h!==s||l===null)throw new TypeError(`${u} is invalid: expected ${s}, got ${h}`)}let o=(i,s)=>Object.entries(i).forEach(([c,u])=>r(c,u,s));o(e,!1),o(f,!0)}var Et=BigInt(0),ot=BigInt(1),Xt=BigInt(2),$n=BigInt(3),rn=BigInt(4),Kn=BigInt(5),tr=BigInt(7),Yn=BigInt(8),er=BigInt(9),nr=BigInt(15),Xn=BigInt(16),fr=BigInt("0x10000000000000000");function Nt(t,e){if(e<=Et)throw new Error("mod: expected positive modulus, got "+e);let f=t%e;return f>=Et?f:e+f}function Wn(t,e,f){if(f<=ot)throw new Error("pow: expected modulus > 1, got "+f);if(typeof e!="bigint")throw new TypeError("invalid exponent: expected bigint, got "+typeof e);if(e<Et)throw new Error("invalid exponent, negatives unsupported");if(e===Et)return ot;if(e===ot)return t;let n=t%f;if(n<Et&&(n+=f),e<fr){let s=ot;for(;e>Et;)e&ot&&(s=s*n%f),n=n*n%f,e>>=ot;return s}let r=[];for(;e>Et;)r.push(Number(e&nr)),e>>=rn;let o=new Array(16);o[0]=ot,o[1]=n;for(let s=2;s<16;s++)o[s]=o[s-1]*n%f;let i=o[r[r.length-1]];for(let s=r.length-2;s>=0;s--){i=i*i%f,i=i*i%f,i=i*i%f,i=i*i%f;let c=r[s];c!==0&&(i=i*o[c]%f)}return i}function zn(t,e){if(t===Et)throw new Error("invert: expected non-zero number");if(e<=ot)throw new Error("invert: expected modulus > 1, got "+e);let f=Nt(t,e),n=e,r=Et,o=ot;for(;f!==Et;){let s=n/f,c=n-f*s,u=r-o*s;n=f,f=c,r=o,o=u}if(n!==ot)throw new Error("invert: does not exist");return Nt(r,e)}function Gn(t,e){if(e<=ot)throw new Error("invertCt: expected prime modulus > 1, got "+e);let f=Nt(t,e);if(f===Et)throw new Error("invertCt: expected non-zero number");let n=Wn(f,e-Xt,e);if(Nt(f*n,e)!==ot)throw new Error("invertCt: does not exist");return n}function on(t,e,f){let n=t;if(!n.eql(n.sqr(e),f))throw new Error("Cannot find square root")}function sn(t,e){if((t&ot)===Et)throw new Error(e+": expected odd modulus, got "+t)}function Qn(t,e){let f=t,n=(f.ORDER+ot)/rn,r=f.pow(e,n);return on(f,r,e),r}function rr(t,e){let f=t,n=(f.ORDER-Kn)/Yn,r=f.mul(e,Xt),o=f.pow(r,n),i=f.mul(e,o),s=f.mul(f.mul(i,Xt),o),c=f.mul(i,f.sub(s,f.ONE));return on(f,c,e),c}function or(t){let e=je(t),f=Jn(t),n=f(e,e.neg(e.ONE)),r=f(e,n),o=f(e,e.neg(n)),i=(t+tr)/Xn;return((s,c)=>{let u=s,l=u.pow(c,i),h=u.mul(l,n),a=u.mul(l,r),d=u.mul(l,o),p=u.eql(u.sqr(h),c),m=u.eql(u.sqr(a),c);l=u.cmov(l,h,p),h=u.cmov(d,a,m);let y=u.eql(u.sqr(h),c),S=u.cmov(l,h,y);return on(u,S,c),S})}function Jn(t){if(t<$n)throw new Error("sqrt is not defined for small field");sn(t,"tonelliShanks");let e=t-ot,f=0;for(;e%Xt===Et;)e/=Xt,f++;let n=Xt,r=je(t);for(;Zn(r,n)===1;)if(n++>1e3)throw new Error("Cannot find square root: probably non-prime P");if(f===1)return Qn;let o=r.pow(n,e),i=(e+ot)/Xt;return function(c,u){let l=c;if(l.is0(u))return u;if(Zn(l,u)!==1)throw new Error("Cannot find square root");let h=f,a=l.mul(l.ONE,o),d=l.pow(u,e),p=l.pow(u,i);for(;!l.eql(d,l.ONE);){if(l.is0(d))throw new Error("Cannot find square root: probably non-prime P");let m=1,y=l.sqr(d);for(;!l.eql(y,l.ONE);)if(m++,y=l.sqr(y),m===h)throw new Error("Cannot find square root");let S=ot<<BigInt(h-m-1),N=l.pow(a,S);h=m,a=l.sqr(N),d=l.mul(d,a),p=l.mul(p,N)}return p}}function sr(t){return sn(t,"Fp.sqrt"),t%rn===$n?Qn:t%Yn===Kn?rr:t%Xn===er?or(t):Jn(t)}var ir=["create","isValid","is0","neg","inv","sqrt","sqr","eql","add","sub","mul","pow","div","addN","subN","mulN","sqrN"];function re(t){if($t(t,"field"),typeof t.ORDER!="bigint")throw new TypeError('param "ORDER" is invalid: expected bigint, got '+typeof t.ORDER);le(t.BYTES,"BYTES"),le(t.BITS,"BITS");for(let e of ir)te(t[e],"field."+e);if(t.BYTES<1||t.BITS<1)throw new Error("invalid field: expected BYTES/BITS > 0");if(t.ORDER<=ot)throw new Error("invalid field: expected ORDER > 1, got "+t.ORDER);return t}function cn(t,e,f=!1){re(t),Ie(e,"nums"),Tt(f,"passZero");let n=t,r=new Array(e.length).fill(f?n.ZERO:void 0),o=e.reduce((s,c,u)=>n.is0(c)?s:(r[u]=s,n.mul(s,c)),n.ONE),i=n.inv(o);return e.reduceRight((s,c,u)=>n.is0(c)?s:(r[u]=n.mul(s,r[u]),n.mul(s,c)),i),r}function Zn(t,e){re(t);let f=t;sn(f.ORDER,"FpLegendre");let n=(f.ORDER-ot)/Xt,r=f.pow(e,n),o=f.eql(r,f.ONE),i=f.eql(r,f.ZERO),s=f.eql(r,f.neg(f.ONE));if(!o&&!i&&!s)throw new Error("invalid Legendre symbol result");return o?1:i?0:-1}function cr(t,e){if(e!==void 0&&Yt(e),t<=Et)throw new Error("invalid n length: expected positive n, got "+t);if(e!==void 0&&e<1)throw new Error("invalid n length: expected positive bit length, got "+e);let f=fe(t);if(e!==void 0&&e<f)throw new Error(`invalid n length: expected nBitLength (${e}) >= bitLen(n) (${f})`);let n=e!==void 0?e:f,r=Math.ceil(n/8);return{nBitLength:n,nByteLength:r}}var Vn=new WeakMap,ke=class{constructor(e,f={}){k(this,"ORDER");k(this,"BITS");k(this,"BYTES");k(this,"isLE");k(this,"ZERO",Et);k(this,"ONE",ot);k(this,"_lengths");k(this,"_mod");if(e<=ot)throw new Error("invalid field: expected ORDER > 1, got "+e);let n;this.isLE=!1,Ht(f,{},{BITS:"number",sqrt:"function",isLE:"boolean",allowedLengths:"object",modFromBytes:"boolean"});let r=at(f,"BITS"),o=at(f,"sqrt"),i=at(f,"isLE"),s=at(f,"allowedLengths"),c=at(f,"modFromBytes");typeof r=="number"&&(n=r),typeof o=="function"&&Object.defineProperty(this,"sqrt",{value:o,enumerable:!0}),typeof i=="boolean"&&(this.isLE=i),s&&(this._lengths=Object.freeze(s.slice())),typeof c=="boolean"&&(this._mod=c);let{nBitLength:u,nByteLength:l}=cr(e,n);if(l>2048)throw new Error("invalid field: expected ORDER of <= 2048 bytes");this.ORDER=e,this.BITS=u,this.BYTES=l,Object.freeze(this)}create(e){return Nt(e,this.ORDER)}isValid(e){if(typeof e!="bigint")throw new TypeError("invalid field element: expected bigint, got "+typeof e);return Et<=e&&e<this.ORDER}is0(e){return e===Et}isValidNot0(e){return!this.is0(e)&&this.isValid(e)}isOdd(e){return(e&ot)===ot}neg(e){return Nt(-e,this.ORDER)}eql(e,f){return e===f}sqr(e){return Nt(e*e,this.ORDER)}add(e,f){return Nt(e+f,this.ORDER)}sub(e,f){return Nt(e-f,this.ORDER)}mul(e,f){return Nt(e*f,this.ORDER)}pow(e,f){return Wn(e,f,this.ORDER)}div(e,f){return Nt(e*zn(f,this.ORDER),this.ORDER)}sqrN(e){return e*e}addN(e,f){return e+f}subN(e,f){return e-f}mulN(e,f){return e*f}inv(e){return zn(e,this.ORDER)}sqrt(e){let f=Vn.get(this);return f||Vn.set(this,f=sr(this.ORDER)),f(this,e)}toBytes(e){return this.isLE?en(e,this.BYTES):Ne(e,this.BYTES)}fromBytes(e,f=!1){wt(e),Tt(f,"skipValidation");let{_lengths:n,BYTES:r,isLE:o,ORDER:i,_mod:s}=this;if(n){if(e.length<1||!n.includes(e.length)||e.length>r)throw new Error("Field.fromBytes: expected "+n+" bytes, got "+e.length);let u=new Uint8Array(r);u.set(e,o?0:u.length-e.length),e=u}if(e.length!==r)throw new Error("Field.fromBytes: expected "+r+" bytes, got "+e.length);let c=o?tn(e):Ct(e);if(s&&(c=Nt(c,i)),!f&&!this.isValid(c))throw new Error("invalid field element: outside of range 0..ORDER");return c}invertBatch(e){return cn(this,e,!0)}cmov(e,f,n){return Tt(n,"condition"),n?f:e}};function je(t,e={}){return Object.freeze(ke.prototype),new ke(t,e)}function tf(t){if(typeof t!="bigint")throw new Error("field order must be bigint");if(t<=ot)throw new Error("field order must be greater than 1");let e=fe(t-ot);return Math.ceil(e/8)}function He(t){let e=tf(t);return e+Math.ceil(e/2)}function ln(t,e,f=!1){wt(t),Tt(f,"isLE");let n=t.length,r=tf(e),o=Math.max(He(e),16);if(n<o||n>1024)throw new Error("expected "+o+"-1024 bytes of input, got "+n);let i=f?tn(t):Ct(t),s=Nt(i,e-ot)+ot;return f?en(s,r):Ne(s,r)}var hn=BigInt(0),he=BigInt(1),lr=BigInt(4),un=16,ef=128,ur=5,nf=2**31;function oe(t){let e=t;if(typeof e!="function")throw new TypeError('"Point" expected constructor, got type='+typeof t);te(e.fromAffine,"Point.fromAffine"),te(e.fromBytes,"Point.fromBytes"),te(e.fromHex,"Point.fromHex"),$t(e.BASE,"Point.BASE"),$t(e.ZERO,"Point.ZERO"),re(e.Fp),re(e.Fn)}function rf(t,e){oe(t),of(e,t);let f=cn(t.Fp,e.map(n=>n.Z));return e.map((n,r)=>t.fromAffine(n.toAffine(f[r])))}function ar(t,e,f=1){if(Yt(t,"windowSize"),t<f||t>e)throw new RangeError("invalid window size, expected ["+f+".."+e+"], got W="+t)}function hr(t,e){let f=t*(4*e+128);if(f>nf)throw new RangeError("invalid window size: table would need ~"+Math.ceil(f/2**20)+" MiB, max "+nf/2**20+" MiB")}function dn(t,e){if(t!==void 0){te(t,"randomBytes");try{let f=t(e);if(!ne(f)||f.length!==e)return}catch{return}return t}}function of(t,e){Ie(t,"points"),t.forEach((f,n)=>{if(!(f instanceof e))throw new Error("invalid point at index "+n)})}function dr(t,e,f){if(!Array.isArray(t))throw new Error("array of scalars expected");t.forEach((n,r)=>{if(!(f===void 0?e.isValid(n):Kt(n)&&n<f))throw new Error("invalid scalar at index "+r)})}var sf=new WeakMap;function an(t){return sf.get(t)||1}function xr(t,e){let f=t.double(),n=[t];for(let r=1;r<e;r++)n.push(n[r-1].add(f));return n}function pr(t,e){let f=2**e,n=f/2,r=BigInt(f-1),o=[];for(;t>hn;){let i=0;t&he&&(i=Number(t&r),i>=n&&(i-=f),t-=BigInt(i)),o.push(i),t>>=he}return o}function yr(t,e,f){let n=2**e,r=n/2,o=BigInt(n-1),i=BigInt(e),s=[];for(let c=0;c<f;c++){let u=Number(t&o);t>>=i,u>r&&(u-=n,t+=he),s.push(u)}if(t!==hn)throw new Error("invalid wnaf");return s}function gr(t,e,f){let n=0;for(let o of f)n=Math.max(n,o.length);let r=t;for(let o=n-1;o>=0;o--){o!==n-1&&(r=r.double());for(let i=0;i<f.length;i++){let s=f[i][o];if(s){let c=e[i][Math.abs(s)-1>>1];r=r.add(s<0?c.negate():c)}}}return r}var De=class{constructor(e,f){k(this,"Point");k(this,"BASE");k(this,"ZERO");k(this,"randomBytes");k(this,"wnafPrecomputes",new WeakMap);k(this,"baseCanBeBlinded");k(this,"bits");oe(e),this.randomBytes=dn(f,un),this.Point=e,this.BASE=e.BASE,this.ZERO=e.ZERO,this.bits=e.Fn.BITS}buildWnafTable(e,f,n){let r=Math.ceil(n/f)+1,o=2**(f-1),i=[],s=e;for(let c=0;c<r;c++){let u=s;for(let l=0;l<o;l++)i.push(u),u=u.add(s);s=i[i.length-1].double()}return{W:f,bits:n,windows:r,comp:i}}wnafCachedCT(e,f){let{W:n,windows:r,comp:o}=e,i=2**(n-1),s=yr(f,n,r),c=this.ZERO,u=this.BASE;for(let l=0;l<r;l++){let h=s[l],a=l*i,d=Math.abs(h)-1,p=o[a];for(let y=1;y<i;y++)p=y===d?o[a+y]:p;let m=p.negate();h===0?u=u.add(o[a]):c=c.add(h<0?m:p)}return{p:c,f:u}}getWnafPrecomputes(e,f,n,r){let o=this.wnafPrecomputes.get(f),i=o?.find(s=>s.W===e&&s.bits===n);return i||(i=this.buildWnafTable(f,e,n),typeof r=="function"&&(i={...i,comp:r(i.comp)}),o||(o=[],this.wnafPrecomputes.set(f,o)),o.push(i)),i}assertPoint(e){if(!(e instanceof this.Point))throw new TypeError('"point" expected Point instance, got type='+typeof e)}validateMulInput(e,f){if(this.assertPoint(e),!nn(f,he,this.Point.Fn.ORDER))throw new Error("invalid scalar")}runCT(e,f,n,r){let o=an(e);return o===1?this.fixedWindowCT(e,f,n):this.wnafCachedCT(this.getWnafPrecomputes(o,e,n,r),f)}mulCT(e,f,n){return this.validateMulInput(e,f),this.runCT(e,f,this.bits,n)}mulCTBlinded(e,f,n){if(this.validateMulInput(e,f),this.randomBytes===void 0)throw new Error("randomBytes is required for scalar blinding");let r=this.Point.Fn.BITS+ef,o=this.randomBytes(un);if(!ne(o)||o.length!==un)throw new Error("randomBytes returned invalid byte array");o[0]=o[0]&63|128;let i=f+Ct(o)*this.Point.Fn.ORDER;return this.runCT(e,i,r,n)}fixedWindowCT(e,f,n){let r=ur,o=1<<r,i=ae(r),s=new Array(o);s[0]=this.ZERO;for(let l=1;l<o;l++)s[l]=s[l-1].add(e);let c=Math.ceil(n/r),u=this.ZERO;for(let l=c-1;l>=0;l--){if(l!==c-1)for(let d=0;d<r;d++)u=u.double();let h=Number(f>>BigInt(l*r)&i),a=s[0];for(let d=1;d<o;d++)a=d===h?s[d]:a;u=u.add(a)}return{p:u,f:u}}shouldBlind(e,f){return this.randomBytes===void 0?!1:f===he?!0:e!==this.BASE?!1:(this.baseCanBeBlinded===void 0&&(this.baseCanBeBlinded=this.mulUnsafe(this.BASE,this.Point.Fn.ORDER).is0()),this.baseCanBeBlinded)}mulSecret(e,f,n,r){return this.shouldBlind(e,n)?this.mulCTBlinded(e,f,r):this.mulCT(e,f,r)}mulUnsafe(e,f,n){if(this.assertPoint(e),!Kt(f))throw new Error("invalid scalar");let r=an(e);if(r===1||f>=this.Point.Fn.ORDER)return Fe(this.Point,[e],[f],!0);let o=this.getWnafPrecomputes(r,e,this.bits,n);return this.wnafCachedCT(o,f).p}setWindowSize(e,f){this.assertPoint(e),ar(f,this.bits);let n=Math.ceil((this.bits+ef)/f)+1;hr(n*2**(f-1),this.Point.Fp.BYTES),sf.set(e,f),this.wnafPrecomputes.delete(e)}hasWindowSize(e){return an(e)!==1}};function Fe(t,e,f,n=!1){if(oe(t),of(e,t),Tt(n,"allowOversized"),dr(f,t.Fn,n?t.Fn.ORDER**lr:void 0),e.length!==f.length)throw new Error("arrays of points and scalars must have equal length");let r=e.map(i=>xr(i,4)),o=f.map(i=>pr(i,4));return gr(t.ZERO,r,o)}function ff(t,e,f){if(e){if(e.ORDER!==t)throw new Error("Field.ORDER must match order: Fp == p, Fn == n");return re(e),e}else return je(t,{isLE:f})}function cf(t,e,f={},n){if(t!=="weierstrass"&&t!=="edwards")throw new Error('expected curve type "weierstrass" or "edwards"');if(n===void 0&&(n=t==="edwards"),!e||typeof e!="object")throw new Error(`expected valid ${t} CURVE object`);Ht(f);let r=t==="weierstrass"?"b":"d",o={};for(let c of["p","n","h","Gx","Gy","a",r]){let u=at(e,c);u!==void 0&&(o[c]=u)}for(let c of["p","n","h"]){let u=o[c];if(!(Kt(u)&&u!==hn))throw new Error(`CURVE.${c} must be positive bigint`)}let i=ff(o.p,at(f,"Fp"),n),s=ff(o.n,at(f,"Fn"),n);for(let c of["Gx","Gy","a",r])if(!i.isValid(o[c]))throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);return e=Object.freeze({...e,...o}),{CURVE:e,Fp:i,Fn:s}}function lf(t,e){return function(n){let r=t(n);return{secretKey:r,publicKey:e(r)}}}var Me=class{constructor(e,f){k(this,"oHash");k(this,"iHash");k(this,"blockLen");k(this,"outputLen");k(this,"canXOF",!1);k(this,"finished",!1);k(this,"destroyed",!1);if(Qt(e),Ut(f,void 0,"key"),this.iHash=e.create(),typeof this.iHash.update!="function")throw new Error("expected Hash instance");this.blockLen=this.iHash.blockLen,this.outputLen=this.iHash.outputLen;let n=this.blockLen,r=new Uint8Array(n),o,i;try{if(f.length>n){let s=e.create();try{o=new Uint8Array(Be(s.outputLen)),s.update(f).digestInto(o)}finally{s.destroy()}}r.set(o??f);for(let s=0;s<r.length;s++)r[s]^=54;this.iHash.update(r),this.oHash=i=e.create();for(let s=0;s<r.length;s++)r[s]^=106;i.update(r)}catch(s){throw this.iHash.destroy(),i?.destroy(),s}finally{qt(r),o&&qt(o)}}update(e){return Jt(this),this.iHash.update(e),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let f=e.subarray(0,this.outputLen);this.iHash.digestInto(f),this.oHash.update(f),this.oHash.digestInto(f),this.destroy()}digest(){return Jt(this),Ln(this)}_cloneInto(e){let f=e;e||(e=Object.create(Object.getPrototypeOf(this),{}));let{oHash:n,iHash:r,finished:o,destroyed:i,blockLen:s,outputLen:c,canXOF:u}=this;return e=e,e.finished=o,e.destroyed=i,e.blockLen=s,e.outputLen=c,e.canXOF=u,e.oHash=n._cloneInto(f?.oHash),e.iHash=r._cloneInto(f?.iHash),e}clone(){return this._cloneInto()}destroy(){this.destroyed=!0,this.oHash.destroy(),this.iHash.destroy()}},de=(()=>{let t=((e,f,n)=>Sn(new Me(e,f),n));return t.create=(e,f)=>new Me(e,f),t})();var wr=BigInt(0),xn=class extends Error{constructor(e=""){super(e)}},Zt={Err:xn,_tlv:{encode:(t,e)=>{let{Err:f}=Zt;if(le(t,"tag"),t<0||t>255)throw new f("tlv.encode: wrong tag");if(qn(e,"data"),e.length&1)throw new f("tlv.encode: unpadded data");let n=e.length/2,r=ue(n);if(r.length/2&128)throw new f("tlv.encode: long form length too big");let o=n>127?ue(r.length/2|128):"";return ue(t)+o+r+e},decode(t,e){let{Err:f}=Zt;e=wt(e,void 0,"DER data");let n=0;if(t<0||t>255)throw new f("tlv.decode: wrong tag");if(e.length<2||e[n++]!==t)throw new f("tlv.decode: wrong tlv");let r=e[n++],o=!!(r&128),i=0;if(!o)i=r;else{let c=r&127;if(!c)throw new f("tlv.decode(long): indefinite length not supported");if(c>4)throw new f("tlv.decode(long): byte length is too big");let u=e.subarray(n,n+c);if(u.length!==c)throw new f("tlv.decode: length bytes not complete");if(u[0]===0)throw new f("tlv.decode(long): zero leftmost byte");for(let l of u)i=i<<8|l;if(n+=c,i<128)throw new f("tlv.decode(long): not minimal encoding")}let s=e.subarray(n,n+i);if(s.length!==i)throw new f("tlv.decode: wrong value length");return{v:s,l:e.subarray(n+i)}}},_int:{encode(t){let{Err:e}=Zt;if(Ue(t),t<wr)throw new e("integer: negative integers are not allowed");let f=ue(t);if(Number.parseInt(f[0],16)&8&&(f="00"+f),f.length&1)throw new e("unexpected DER parsing assertion: unpadded hex");return f},decode(t){let{Err:e}=Zt;if(t.length<1)throw new e("invalid signature integer: empty");if(t[0]&128)throw new e("invalid signature integer: negative");if(t.length>1&&t[0]===0&&!(t[1]&128))throw new e("invalid signature integer: unnecessary leading zero");return Ct(t)}},toSig(t,e){let{Err:f,_int:n,_tlv:r}=Zt;if(e!==void 0&&(Yt(e,"maxScalarBytes"),e<1))throw new f("invalid signature: maxScalarBytes must be positive");let o=wt(t,void 0,"signature"),{v:i,l:s}=r.decode(48,o);if(s.length)throw new f("invalid signature: left bytes after parsing");let{v:c,l:u}=r.decode(2,i),{v:l,l:h}=r.decode(2,u);if(h.length)throw new f("invalid signature: left bytes after parsing");if(e!==void 0&&(c.length>e||l.length>e))throw new f("invalid signature: integer too large");return{r:n.decode(c),s:n.decode(l)}},hexFromSig(t){let{_tlv:e,_int:f}=Zt;Ht(t,{r:"bigint",s:"bigint"},{},"sig");let n=e.encode(2,f.encode(t.r)),r=e.encode(2,f.encode(t.s)),o=n+r;return e.encode(48,o)}},qe=(Object.freeze(Zt._tlv),Object.freeze(Zt._int),Object.freeze(Zt));var uf=(t,e)=>(t+(t>=0?e:-e)/af)/e;function br(t,e,f){fn("scalar",t,Vt,f);let[[n,r],[o,i]]=e,s=uf(i*t,f),c=uf(-r*t,f),u=t-s*n-c*o,l=-s*r-c*i,h=u<Vt,a=l<Vt;h&&(u=-u),a&&(l=-l);let d=ae(Math.ceil(fe(f)/2))+ee;if(u<Vt||u>=d||l<Vt||l>=d)throw new Error("splitScalar (endomorphism): failed for k");return{k1neg:h,k1:u,k2neg:a,k2:l}}function yn(t){if(typeof t!="string")throw new TypeError("Signature format must be a string, got type="+typeof t);if(!["compact","recovered","der"].includes(t))throw new RangeError('Signature format must be "compact", "recovered", or "der"');return t}function pn(t,e){Ht(t);let f={};for(let n of Object.keys(e)){let r=at(t,n);f[n]=r===void 0?e[n]:r}return Tt(f.lowS,"lowS"),Tt(f.prehash,"prehash"),f.format!==void 0&&yn(f.format),f}var Vt=BigInt(0),ee=BigInt(1),af=BigInt(2),Ce=BigInt(3),mr=BigInt(4);function hf(t,e={}){let f=cf("weierstrass",t,e),n=f.Fp,r=f.Fn,o=f.CURVE,{h:i,n:s}=o;Ht(e,{},{allowInfinityPoint:"boolean",clearCofactor:"function",isTorsionFree:"function",fromBytes:"function",toBytes:"function",endo:"object",randomBytes:"function"});let c=at(e,"endo"),u=at(e,"allowInfinityPoint"),l=at(e,"clearCofactor"),h=at(e,"isTorsionFree"),a=at(e,"fromBytes"),d=at(e,"toBytes"),p=at(e,"randomBytes")??Le,m;if(c){let w=at(c,"beta"),x=at(c,"basises");if(!n.is0(o.a)||typeof w!="bigint"||!Array.isArray(x))throw new Error('invalid endo: expected "beta": bigint and "basises": array');m={beta:w,basises:x.map(g=>[...g])}}let y=xf(n,r);function S(){if(!n.isOdd)throw new Error("compression is not supported: Field does not have .isOdd()")}function N(w,x,g){if(x.is0()){if(!u)throw new RangeError("bad point: ZERO");return Uint8Array.of(0)}let{x:b,y:T}=x.toAffine(),I=n.toBytes(b);if(Tt(g,"isCompressed"),g){S();let v=!n.isOdd(T);return zt(df(v),I)}else return zt(Uint8Array.of(4),I,n.toBytes(T))}function st(w){wt(w,void 0,"Point");let{publicKey:x,publicKeyUncompressed:g}=y,b=w.length,T=w[0],I=w.subarray(1);if(u&&b===1&&T===0)return{x:n.ZERO,y:n.ZERO};if(b===x&&(T===2||T===3)){let v=n.fromBytes(I);if(!n.isValid(v))throw new RangeError("bad point: is not on curve, wrong x");let L=ht(v),H;try{H=n.sqrt(L)}catch(F){let ct=F instanceof Error?": "+F.message:"";throw new RangeError("bad point: is not on curve, sqrt error"+ct)}if(n.is0(H))throw new RangeError("bad point: y=0");S();let X=n.isOdd(H);return(T&1)===1!==X&&(H=n.neg(H)),{x:v,y:H}}else if(b===g&&T===4){let v=n.BYTES,L=n.fromBytes(I.subarray(0,v)),H=n.fromBytes(I.subarray(v,v*2));if(!It(L,H))throw new RangeError("bad point: is not on curve");if(n.is0(H))throw new RangeError("bad point: y=0");return{x:L,y:H}}else throw new RangeError(`bad point: got length ${b}, expected compressed=${x} or uncompressed=${g}`)}let bt=d===void 0?N:d,Bt=a===void 0?st:a,vt=n.mul(o.b,Ce),pt=n.is0(o.a)?w=>n.ZERO:w=>n.mul(o.a,w),Pt=n.eql(o.a,n.neg(n.mul(n.ONE,Ce))),Ot=o.b;function ht(w){let x=n.sqr(w),g=n.mul(x,w);return n.add(n.add(g,n.mul(w,o.a)),o.b)}function It(w,x){let g=n.sqr(x),b=ht(w);return n.eql(g,b)}if(!It(o.Gx,o.Gy))throw new Error("bad curve params: generator point");let St=n.mul(n.pow(o.a,Ce),mr),jt=n.mul(n.sqr(o.b),BigInt(27));if(n.is0(n.add(St,jt)))throw new Error("bad curve params: a or b");function Y(w,x,g=!1){if(!n.isValid(x)||g&&n.is0(x))throw new RangeError(`bad point coordinate ${w}`);return typeof x=="object"&&x!==null?n.create(x):x}function it(w){if(!(w instanceof xt))throw new Error("Weierstrass Point expected")}function dt(w){if(!m||!m.basises)throw new Error("no endo");return br(w,m.basises,r.ORDER)}function _t(w,x,g,b){if(!r.isValid(b))throw new RangeError("invalid scalar: out of range");if(m){let{k1neg:T,k1:I,k2neg:v,k2:L}=dt(b),H=new xt(n.mul(g.X,m.beta),g.Y,g.Z);w.push(T?g.negate():g,v?H.negate():H),x.push(I,L)}else w.push(g),x.push(b)}let At=new WeakSet,R=class R{constructor(x,g,b){k(this,"X");k(this,"Y");k(this,"Z");this.X=Y("x",x),this.Y=Y("y",g,!0),this.Z=Y("z",b),Object.freeze(this)}static CURVE(){return o}static fromAffine(x){let{x:g,y:b}=x||{};if(!x||!n.isValid(g)||!n.isValid(b))throw new Error("invalid affine point");if(x instanceof R)throw new Error("projective point not allowed");return n.is0(g)&&n.is0(b)?R.ZERO:new R(g,b,n.ONE)}static fromBytes(x){let g=R.fromAffine(Bt(wt(x,void 0,"point")));return g.assertValidity(),g}static fromHex(x){return R.fromBytes(Se(x))}get x(){return this.toAffine().x}get y(){return this.toAffine().y}precompute(x=6,g=!0){return Tt(g,"isLazy"),Lt.setWindowSize(this,x),g||this.multiply(Ce),this}assertValidity(){let x=this;if(x.is0()){if(u&&n.is0(x.X)&&n.is0(x.Z))return;throw new RangeError("bad point: ZERO")}if(At.has(x))return;let{X:g,Y:b,Z:T}=x,I=n.sqr(T),v=n.mul(n.sqr(b),T),L=n.mul(n.sqr(g),g),H=n.add(n.add(L,pt(n.mul(g,I))),n.mul(o.b,n.mul(I,T)));if(!n.eql(v,H))throw new RangeError("bad point: equation left != right");if(!x.isTorsionFree())throw new RangeError("bad point: not in prime-order subgroup");At.add(x)}hasEvenY(){let{y:x}=this.toAffine();if(!n.isOdd)throw new Error("Field doesn't support isOdd");return!n.isOdd(x)}equals(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x,H=n.eql(n.mul(g,L),n.mul(I,T)),X=n.eql(n.mul(b,L),n.mul(v,T));return H&&X}negate(){return new R(this.X,n.neg(this.Y),this.Z)}double(){let{X:x,Y:g,Z:b}=this;if(Pt){let F=n.sqr(x),ct=n.sqr(g),ft=n.sqr(b),ut=n.mul(x,g);ut=n.addN(ut,ut);let U=n.mul(x,b);U=n.addN(U,U);let V=n.mul(Ot,ft);V=n.subN(V,U);let lt=n.addN(V,V);return V=n.addN(lt,V),lt=n.subN(ct,V),V=n.addN(ct,V),V=n.mul(lt,V),lt=n.mul(lt,ut),ut=n.addN(ft,ft),ft=n.addN(ft,ut),U=n.mul(Ot,U),U=n.subN(U,ft),U=n.subN(U,F),ut=n.addN(U,U),U=n.addN(U,ut),ut=n.addN(F,F),F=n.addN(ut,F),F=n.subN(F,ft),F=n.mul(F,U),V=n.add(V,F),F=n.mul(g,b),F=n.addN(F,F),U=n.mul(F,U),lt=n.sub(lt,U),U=n.mul(F,ct),U=n.add(U,U),U=n.add(U,U),new R(lt,V,U)}let T=n.ZERO,I=n.ZERO,v=n.ZERO,L=n.mul(x,x),H=n.mul(g,g),X=n.mul(b,b),K=n.mul(x,g);return K=n.add(K,K),v=n.mul(x,b),v=n.add(v,v),T=pt(v),I=n.mul(vt,X),I=n.add(T,I),T=n.sub(H,I),I=n.add(H,I),I=n.mul(T,I),T=n.mul(K,T),v=n.mul(vt,v),X=pt(X),K=n.sub(L,X),K=pt(K),K=n.add(K,v),v=n.add(L,L),L=n.add(v,L),L=n.add(L,X),L=n.mul(L,K),I=n.add(I,L),X=n.mul(g,b),X=n.add(X,X),L=n.mul(X,K),T=n.sub(T,L),v=n.mul(X,H),v=n.add(v,v),v=n.add(v,v),new R(T,I,v)}add(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x;if(Pt){let lt=n.mul(g,I),yt=n.mul(b,v),gt=n.mul(T,L),Mt=n.addN(g,b),Rt=n.addN(I,v);Mt=n.mul(Mt,Rt),Rt=n.addN(lt,yt),Mt=n.subN(Mt,Rt),Rt=n.addN(b,T);let rt=n.addN(v,L);Rt=n.mul(Rt,rt),rt=n.addN(yt,gt),Rt=n.subN(Rt,rt),rt=n.addN(g,T);let j=n.addN(I,L);rt=n.mul(rt,j),j=n.addN(lt,gt),j=n.subN(rt,j);let q=n.mul(Ot,gt);return rt=n.subN(j,q),q=n.addN(rt,rt),rt=n.addN(rt,q),q=n.subN(yt,rt),rt=n.addN(yt,rt),j=n.mul(Ot,j),yt=n.addN(gt,gt),gt=n.addN(yt,gt),j=n.subN(j,gt),j=n.subN(j,lt),yt=n.addN(j,j),j=n.addN(yt,j),yt=n.addN(lt,lt),lt=n.addN(yt,lt),lt=n.subN(lt,gt),yt=n.mul(Rt,j),gt=n.mul(lt,j),j=n.mul(rt,q),j=n.add(j,gt),rt=n.mul(Mt,rt),rt=n.sub(rt,yt),q=n.mul(Rt,q),yt=n.mul(Mt,lt),q=n.add(q,yt),new R(rt,j,q)}let H=n.ZERO,X=n.ZERO,K=n.ZERO,F=n.mul(g,I),ct=n.mul(b,v),ft=n.mul(T,L),ut=n.add(g,b),U=n.add(I,v);ut=n.mul(ut,U),U=n.add(F,ct),ut=n.sub(ut,U),U=n.add(g,T);let V=n.add(I,L);return U=n.mul(U,V),V=n.add(F,ft),U=n.sub(U,V),V=n.add(b,T),H=n.add(v,L),V=n.mul(V,H),H=n.add(ct,ft),V=n.sub(V,H),K=pt(U),H=n.mul(vt,ft),K=n.add(H,K),H=n.sub(ct,K),K=n.add(ct,K),X=n.mul(H,K),ct=n.add(F,F),ct=n.add(ct,F),ft=pt(ft),U=n.mul(vt,U),ct=n.add(ct,ft),ft=n.sub(F,ft),ft=pt(ft),U=n.add(U,ft),F=n.mul(ct,U),X=n.add(X,F),F=n.mul(V,U),H=n.mul(ut,H),H=n.sub(H,F),F=n.mul(ut,ct),K=n.mul(V,K),K=n.add(K,F),new R(H,X,K)}subtract(x){return it(x),this.add(x.negate())}is0(){return this.equals(R.ZERO)}multiply(x){if(!r.isValidNot0(x))throw new RangeError("invalid scalar: out of range");let{p:g,f:b}=Lt.mulSecret(this,x,i,Ft);return Ft([g,b])[0]}multiplyUnsafe(x){let g=this,b=x;if(!r.isValid(b))throw new RangeError("invalid scalar: out of range");if(b===Vt||g.is0())return R.ZERO;if(b===ee)return g;if(Lt.hasWindowSize(this))return Lt.mulUnsafe(g,b,Ft);let T=[],I=[];return _t(T,I,g,b),Fe(R,T,I)}mulAddUnsafe(x,g,b){it(g);let T=[],I=[];return _t(T,I,this,x),_t(T,I,g,b),Fe(R,T,I)}toAffine(x){let g=this,b=x;if(b!=null&&!n.isValid(b))throw new RangeError('"invertedZ" expected valid field element');let{X:T,Y:I,Z:v}=g;if(n.eql(v,n.ONE))return{x:T,y:I};let L=g.is0();b==null&&(b=L?n.ONE:n.inv(v));let H=n.mul(T,b),X=n.mul(I,b),K=n.mul(v,b);if(L)return{x:n.ZERO,y:n.ZERO};if(!n.eql(K,n.ONE))throw new Error("invZ was invalid");return{x:H,y:X}}isTorsionFree(){return i===ee?!0:h?h(R,this):Lt.mulUnsafe(this,s).is0()}clearCofactor(){return i===ee?this:l?l(R,this):i<r.ORDER?this.multiplyUnsafe(i):Lt.mulUnsafe(this,i,Ft)}isSmallOrder(){return i===ee?this.is0():this.clearCofactor().is0()}toBytes(x=!0){return Tt(x,"isCompressed"),this.assertValidity(),bt(R,this,x)}toHex(x=!0){return Je(this.toBytes(x))}toString(){return`<Point ${this.is0()?"ZERO":this.toHex()}>`}};k(R,"BASE",new R(o.Gx,o.Gy,n.ONE)),k(R,"ZERO",new R(n.ZERO,n.ONE,n.ZERO)),k(R,"Fp",n),k(R,"Fn",r);let xt=R,Ft=w=>rf(xt,w),Lt=new De(xt,p);return Lt.bits>=6&&xt.BASE.precompute(6),Object.freeze(xt.prototype),Object.freeze(xt),xt}function df(t){return Uint8Array.of(t?2:3)}function xf(t,e){return{secretKey:e.BYTES,publicKey:1+t.BYTES,publicKeyUncompressed:1+2*t.BYTES,publicKeyHasPrefix:!0,signature:2*e.BYTES}}function Er(t,e={}){oe(t),Ht(e,{},{randomBytes:"function"});let{Fn:f}=t,n=at(e,"randomBytes")??Le,r=Object.assign(xf(t.Fp,f),{seed:Math.max(He(f.ORDER),16)});function o(d){try{let p=f.fromBytes(d);return f.isValidNot0(p)}catch{return!1}}function i(d,p){let{publicKey:m,publicKeyUncompressed:y}=r;p!==void 0&&Tt(p,"isCompressed");try{let S=d.length;return p===!0&&S!==m||p===!1&&S!==y?!1:!t.fromBytes(d).is0()}catch{return!1}}function s(d){return d=d===void 0?n(r.seed):d,ln(wt(d,r.seed,"seed"),f.ORDER)}function c(d,p=!0){return t.BASE.multiply(f.fromBytes(d)).toBytes(p)}function u(d){let{secretKey:p,publicKey:m,publicKeyUncompressed:y}=r,S=f._lengths;if(!ne(d))return;let N=wt(d,void 0,"key").length,st=N===m||N===y,bt=N===p||!!S?.includes(N);if(!(st&&bt))return st}function l(d,p,m=!0){if(u(d)===!0)throw new Error("first arg must be private key");if(u(p)===!1)throw new Error("second arg must be public key");let y=f.fromBytes(d),S=t.fromBytes(p);if(S.is0())throw new Error("invalid public key: point at infinity");return S.multiply(y).toBytes(m)}let h={isValidSecretKey:o,isValidPublicKey:i,randomSecretKey:s},a=lf(s,c);return Object.freeze(h),Object.freeze(r),Object.freeze({getPublicKey:c,getSharedSecret:l,keygen:a,Point:t,utils:h,lengths:r})}function pf(t,e,f={}){oe(t);let n=e;Qt(n),Ht(f,{},{hmac:"function",lowS:"boolean",randomBytes:"function",bits2int:"function",bits2int_modN:"function"});let r=Object.create(null);for(let R of["hmac","lowS","randomBytes","bits2int","bits2int_modN"]){let w=at(f,R);w!==void 0&&(r[R]=w)}let o=r.randomBytes===void 0?Le:r.randomBytes,i=r.hmac===void 0?(R,w)=>de(n,R,w):r.hmac,{Fp:s,Fn:c}=t,{ORDER:u,BITS:l}=c,h=He(u),a=dn(o,h),{keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S}=Er(t,r),N={prehash:!0,lowS:typeof r.lowS=="boolean"?r.lowS:!0,format:"compact",extraEntropy:!1},st=u*af+ee<s.ORDER;function bt(R){let w=u>>ee;return R>w}function Bt(R,w){if(!c.isValidNot0(w))throw new Error(`invalid signature ${R}: out of range 1..Point.Fn.ORDER`);return w}function vt(){if(!s.isOdd)throw new Error("Field doesn't support isOdd")}function pt(R,w,x){return vt(),(R===x?0:2)|Number(s.isOdd(w))}function Pt(){if(st)throw new Error('"recovered" sig type is not supported for cofactor >2 curves')}function Ot(R,w){yn(w);let x=S.signature,g=w==="compact"?x:w==="recovered"?x+1:void 0;return wt(R,g)}class ht{constructor(w,x,g){k(this,"r");k(this,"s");k(this,"recovery");if(this.r=Bt("r",w),this.s=Bt("s",x),g!=null){if(Pt(),![0,1,2,3].includes(g))throw new Error("invalid recovery id");this.recovery=g}Object.freeze(this)}static fromBytes(w,x=N.format){Ot(w,x);let g;if(x==="der"){if(w.length>2*c.BYTES+16)throw new qe.Err("invalid signature: DER signature too long");let{r:v,s:L}=qe.toSig(wt(w),c.BYTES+1);return new ht(v,L)}x==="recovered"&&(g=w[0],x="compact",w=w.subarray(1));let b=S.signature/2,T=w.subarray(0,b),I=w.subarray(b,b*2);return new ht(c.fromBytes(T),c.fromBytes(I),g)}static fromHex(w,x){return this.fromBytes(Se(w),x)}assertRecovery(){let{recovery:w}=this;if(w==null)throw new Error("invalid recovery id: must be present");return w}addRecoveryBit(w){return new ht(this.r,this.s,w)}recoverPublicKey(w){let{r:x,s:g}=this,b=this.assertRecovery(),T=b===2||b===3?x+u:x;if(!s.isValid(T))throw new Error("invalid recovery id: sig.r+curve.n != R.x");let I=s.toBytes(T),v=t.fromBytes(zt(df((b&1)===0),I)),L=c.inv(T),H=St(wt(w,void 0,"msgHash")),X=c.create(-H*L),K=c.create(g*L),F=t.BASE.mulAddUnsafe(X,v,K);if(F.is0())throw new Error("invalid recovery: point at infinify");return F.assertValidity(),F}hasHighS(){return bt(this.s)}toBytes(w=N.format){if(yn(w),w==="der")return Se(qe.hexFromSig(this));let{r:x,s:g}=this,b=c.toBytes(x),T=c.toBytes(g);return w==="recovered"?(Pt(),zt(Uint8Array.of(this.assertRecovery()),b,T)):zt(b,T)}toHex(w){return Je(this.toBytes(w))}}Object.freeze(ht.prototype),Object.freeze(ht);let It=r.bits2int===void 0?function(w){if(w.length>8192)throw new Error("input is too large");let x=Ct(w),g=w.length*8-l;return g>0?x>>BigInt(g):x}:r.bits2int,St=r.bits2int_modN===void 0?function(w){return c.create(It(w))}:r.bits2int_modN,jt=ae(l);function Y(R){return fn("num < 2^"+l,R,Vt,jt),c.toBytes(R)}function it(R,w){return wt(R,void 0,"message"),w?wt(n(R),void 0,"prehashed message"):R}function dt(R,w,x){let{lowS:g,prehash:b,extraEntropy:T,format:I}=pn(x,N);R=it(R,b);let v=St(R),L=c.fromBytes(w);if(!c.isValidNot0(L))throw new Error("invalid private key");let H=[Y(L),Y(v)];if(T!==!1){let ct=T===!0?o(S.secretKey):T;H.push(wt(ct,void 0,"extraEntropy"))}let X=zt(...H),K=v;function F(ct){let ft=It(ct);if(!c.isValidNot0(ft))return;let ut=t.BASE.multiply(ft).toAffine(),U=c.create(ut.x);if(U===Vt)return;let V;if(a!==void 0){let gt=Ct(ln(a(h),u)),Mt=c.inv(c.mul(gt,ft)),Rt=c.mul(gt,K),rt=c.mul(gt,L);V=c.create(Mt*c.create(Rt+rt*U))}else{let gt=Gn(ft,u);V=c.create(gt*c.create(K+U*L))}if(V===Vt)return;let lt=pt(ut.x,ut.y,U),yt=V;return g&&bt(V)&&(yt=c.neg(V),lt^=1),new ht(U,yt,st?void 0:lt)}return{seed:X,k2sig:F,format:I}}function _t(R,w,x={}){let{seed:g,k2sig:b,format:T}=dt(R,w,x);return Pn(n.outputLen,c.BYTES,i)(g,b).toBytes(T)}let At;function xt(){if(At!==void 0)return At;let R=[],w=[[t.BASE,!0],[t.BASE,!1],[t.ZERO,!0]];for(let[x,g]of w)try{let b=x.toBytes(g).length;R.includes(b)||R.push(b)}catch{}return At=R}function Ft(R,w,x,g={}){let{lowS:b,prehash:T,format:I}=pn(g,N);x=wt(x,void 0,"publicKey");let v=xt();if(!v.includes(x.length))throw new RangeError(`"publicKey" expected Uint8Array of length ${v.join(" or ")}, got length=${x.length}`);if(w=it(w,T),!ne(R)){let L=R instanceof ht?", use sig.toBytes()":"";throw new TypeError("verify expects Uint8Array signature"+L)}Ot(R,I);try{let L=ht.fromBytes(R,I),H=t.fromBytes(x);if(H.is0()||b&&L.hasHighS())return!1;let{r:X,s:K}=L,F=St(w),ct=c.inv(K),ft=c.create(F*ct),ut=c.create(X*ct),U=t.BASE.mulAddUnsafe(ft,H,ut);if(U.is0())return!1;let V=U.toAffine();return!(c.create(V.x)!==X||I==="recovered"&&L.recovery!==pt(V.x,V.y,X))}catch{return!1}}function Lt(R,w,x={}){let{prehash:g}=pn(x,N);return w=it(w,g),ht.fromBytes(R,"recovered").recoverPublicKey(w).toBytes()}return Object.freeze({keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S,Point:t,sign:_t,verify:Ft,recoverPublicKey:Lt,Signature:ht,hash:n})}var Br={p:BigInt("0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff"),n:BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551"),h:BigInt(1),a:BigInt("0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc"),b:BigInt("0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b"),Gx:BigInt("0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296"),Gy:BigInt("0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5")};var Ar=hf(Br),yf=pf(Ar,Te);var xe=Uint8Array.of(0),Or=Uint8Array.of();function _r(t,e,f,n=32,r){Qt(t),mt(n,"length"),Ut(e,void 0,"prk");let o=t.outputLen;if(e.length<o)throw new Error('"prk" must be at least HashLen octets');if(n>255*o)throw new Error("Length must be <= 255*HashLen");let i=Math.ceil(n/o);if(f===void 0?f=Or:Ut(f,void 0,"info"),!i)return r&&qt(e),new Uint8Array;let s=r&&i===1?e:new Uint8Array(i*o),{iHash:c,oHash:u}=de.create(t,e),l=r?e:new Uint8Array(o),h=i>1?r?.iHash||t.create():void 0;for(let d=0;d<i-1;d++){xe[0]=d+1;let p=c._cloneInto(h);d&&p.update(l),p.update(f).update(xe).digestInto(l),u._cloneInto(h).update(l).digestInto(l),s.set(l,o*d)}if(xe[0]=i,i>1&&c.update(l),c.update(f).update(xe).digestInto(l),u.update(l).digestInto(l),s.set(l,o*(i-1)),c.destroy(),u.destroy(),h?.destroy(),l!==s&&qt(l),qt(xe),n===s.length)return s;let a=s.slice(0,n);return qt(s),a}var gf=(t,e,f,n,r)=>{Qt(t),mt(r,"length"),f===void 0&&(f=new Uint8Array(t.outputLen));let o=de.create(t,f).update(e);return _r(t,o.digest(),n,r,o)};function gn(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in t&&t.BYTES_PER_ELEMENT===1}var wn=t=>t?`"${t}" `:"";function wf(t,e=""){if(typeof t!="number")throw new TypeError(wn(e)+"expected number, got "+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(wn(e)+"expected integer >= 0, got "+t);return t}function Dt(t,e,f=""){if(gn(t)&&(e===void 0||t.length===e))return t;e!==void 0&&wf(e,"length");let n=gn(t),r=e!==void 0?` of length ${e}`:"",o=n?`length=${t.length}`:`type=${typeof t}`,i=wn(f)+"expected Uint8Array"+r+", got "+o;throw n?new RangeError(i):new TypeError(i)}function bf(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}var mf=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function W(t){return t<<24&4278190080|t<<8&16711680|t>>>8&65280|t>>>24&255}function Ef(t,e){if(t=Dt(t),e=Dt(e),t.length!==e.length)return!1;let f=0;for(let n=0;n<t.length;n++)f|=t[n]^e[n];return f===0}function bn(t,e,f=0){for(let n=f;n<t.length;n++)if(gn(t[n]))throw new TypeError(e?"AAD expected as a single argument":"AAD not supported")}function Rr(t){if(!t)return!0;let e=new Error("cannot encrypt() twice with same key + nonce");throw Object.defineProperty(e,"code",{value:"ERR_CIPHER_ENCRYPT_TWICE"}),e}var Bf=(t,e)=>{function f(n,...r){if(Dt(n,void 0,"key"),t.nonceLength!==void 0){let h=r[0];Dt(h,t.varSizeNonce?void 0:t.nonceLength,"nonce"),r[0]=Af(h)}let o=t.tagLength,i=t.nonceLength!==void 0?1:0;t.withAAD||bn(r,!1,i),t.withAAD&&r[i]!==void 0&&Dt(r[i],void 0,"AAD");let s=e(n,...r),c=(h,a)=>{if(a!==void 0){if(h!==2)throw new TypeError("cipher output not supported");Dt(a,void 0,"output")}},u=!1;return{encrypt(h,a){return u=Rr(u),Dt(h,void 0,"data"),c(s.encrypt.length,a),s.encrypt(h,a)},decrypt(h,a){if(Dt(h,void 0,"data"),o&&h.length<o)throw new Error('"ciphertext" expected length >= tagLength='+o);return c(s.decrypt.length,a),s.decrypt(h,a)}}}return Object.assign(f,t),f};function Af(t){Dt(t);let e=new Uint8Array(t.length);return e.set(t),e}var ye=16,Tr=512,vr=(()=>{let t=new Int32Array(256);for(let e=0;e<256;e++){let f=0;for(let n=0;n<8;n++)e&1<<n&&(f^=3774873600>>>7-n);t[e]=f}return t})(),C=new Int32Array(1024),P=new Int32Array(1024),z=new Int32Array(1024),Z=new Int32Array(1024),D=new Int32Array(4),kt=new Uint8Array(ye),Wt=(t,e)=>t[e]<<24|t[e+1]<<16|t[e+2]<<8|t[e+3],Gt=(t,e)=>t[e+3]<<24|t[e+2]<<16|t[e+1]<<8|t[e],Pe=(t,e,f)=>{t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f};function Ir(t,e,f,n,r,o,i,s,c,u){let l=1<<o;for(let h=0;h<r;h++){let a=h*l;t[a]=0,e[a]=0,f[a]=0,n[a]=0;for(let d=l>>>1;d>=1;d>>>=1){let p=a+d;t[p]=i,e[p]=s,f[p]=c,n[p]=u;let m=-(u&1);u=u>>>1|c<<31,c=c>>>1|s<<31,s=s>>>1|i<<31,i=i>>>1^3774873600&m}for(let d=2;d<l;d<<=1){let p=a+d,m=t[p],y=e[p],S=f[p],N=n[p];for(let st=1;st<d;st++){let bt=a+st,Bt=p+st;t[Bt]=m^t[bt],e[Bt]=y^e[bt],f[Bt]=S^f[bt],n[Bt]=N^n[bt]}}}}function pe(t,e,f,n,r,o,i,s,c){let u=0,l=0,h=0,a=0;for(let d=3;d>=0;d--){let p=d===3?c:d===2?s:d===1?i:o;if(r){if(d<3){let st=a;a=h,h=l,l=u^st<<31^st<<30^st<<25,u=st^st>>>1^st>>>2^st>>>7}let m=p>>>24,y=(p>>>16&255)+256,S=(p>>>8&255)+512,N=(p&255)+768;u^=t[m]^t[y]^t[S]^t[N],l^=e[m]^e[y]^e[S]^e[N],h^=f[m]^f[y]^f[S]^f[N],a^=n[m]^n[y]^n[S]^n[N]}else for(let m=0;m<4;m++){let y=vr[a&255];a=a>>>8|h<<24,h=h>>>8|l<<24,l=l>>>8|u<<24,u=u>>>8^y;let S=p>>>4&15,N=(p&15)+16;u^=t[S]^t[N],l^=e[S]^e[N],h^=f[S]^f[N],a^=n[S]^n[N],p>>>=8}}D[0]=u,D[1]=l,D[2]=h,D[3]=a}function Of(t,e,f){let n=D[0],r=D[1],o=D[2],i=D[3];if(f)for(let s=0;s<e;s+=16){let c=i>>>24^t[s+3],u=((i>>>16^t[s+2])&255)+256,l=((i>>>8^t[s+1])&255)+512,h=((i^t[s])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+7],u=((o>>>16^t[s+6])&255)+256,l=((o>>>8^t[s+5])&255)+512,h=((o^t[s+4])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+11],u=((r>>>16^t[s+10])&255)+256,l=((r>>>8^t[s+9])&255)+512,h=((r^t[s+8])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s+15],u=((n>>>16^t[s+14])&255)+256,l=((n>>>8^t[s+13])&255)+512,h=((n^t[s+12])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}else for(let s=0;s<e;s+=16){let c=i>>>24^t[s+12],u=((i>>>16^t[s+13])&255)+256,l=((i>>>8^t[s+14])&255)+512,h=((i^t[s+15])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+8],u=((o>>>16^t[s+9])&255)+256,l=((o>>>8^t[s+10])&255)+512,h=((o^t[s+11])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+4],u=((r>>>16^t[s+5])&255)+256,l=((r>>>8^t[s+6])&255)+512,h=((r^t[s+7])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s],u=((n>>>16^t[s+1])&255)+256,l=((n>>>8^t[s+2])&255)+512,h=((n^t[s+3])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}D[0]=n,D[1]=r,D[2]=o,D[3]=i}function _f(t,e,f,n,r){D[0]=0,D[1]=0,D[2]=0,D[3]=0;let o=r>Tr;return Ir(C,P,z,Z,o?4:2,o?8:4,t,e,f,n),o?1024:32}function Rf(){D[0]=0,D[1]=0,D[2]=0,D[3]=0}function se(t,e,f){let n=e.length,r=n-n%ye;if(r>0)if(t===1024)Of(e,r,f);else for(let o=0;o<r;o+=ye)f?pe(C,P,z,Z,!1,D[0]^Gt(e,o+12),D[1]^Gt(e,o+8),D[2]^Gt(e,o+4),D[3]^Gt(e,o)):pe(C,P,z,Z,!1,D[0]^Wt(e,o),D[1]^Wt(e,o+4),D[2]^Wt(e,o+8),D[3]^Wt(e,o+12));if(r<n){kt.fill(0),kt.set(e.subarray(r));try{t===1024?Of(kt,ye,f):f?pe(C,P,z,Z,!1,D[0]^Gt(kt,12),D[1]^Gt(kt,8),D[2]^Gt(kt,4),D[3]^Gt(kt,0)):pe(C,P,z,Z,!1,D[0]^Wt(kt,0),D[1]^Wt(kt,4),D[2]^Wt(kt,8),D[3]^Wt(kt,12))}finally{kt.fill(0)}}}function ze(t,e,f,n,r){pe(C,P,z,Z,t===1024,D[0]^e,D[1]^f,D[2]^n,D[3]^r)}function Tf(){return D}function mn(t,e,f,n,r,o,i){Pe(t,e,D[0]^f),Pe(t,e+4,D[1]^n),Pe(t,e+8,D[2]^r),Pe(t,e+12,D[3]^o),i&&t.subarray(e,e+ye).reverse()}function En(t){D.fill(0),kt.fill(0),C.fill(0,0,t),P.fill(0,0,t),z.fill(0,0,t),Z.fill(0,0,t)}var An=16;var Sr=283;function Lr(t){if(![16,24,32].includes(t.length))throw new Error('"aes key" expected Uint8Array of length 16/24/32, got length='+t.length)}function On(t){return t<<1^Sr&-(t>>7)}function vf(t,e){let f=0;for(;e>0;e>>=1)f^=t&-(e&1),t=On(t);return f}var $=(()=>{let t=new Uint8Array(256);for(let f=0,n=1;f<256;f++,n^=On(n))t[f]=n;let e=new Uint8Array(256);e[0]=99;for(let f=0;f<255;f++){let n=t[255-f];n|=n<<8,e[t[f]]=(n^n>>4^n>>5^n>>6^n>>7^99)&255}return bf(t),e})();var Ur=t=>t<<24|t>>>8,Nr=t=>t<<8|t>>>24,Ve=t=>{let e=new Int32Array(256);for(let f=0;f<256;f++){let n=$[f],r=vf(n,3)<<24|n<<16|n<<8|vf(n,2);for(let o=0;o<t;o++)r=Nr(r);e[f]=r}return e},B=Ve(0),O=Ve(1),_=Ve(2),A=Ve(3);var kr=(()=>{let t=new Uint8Array(16);for(let e=0,f=1;e<16;e++,f=On(f))t[e]=f;return t})(),E=new Int32Array(60),M=new Int32Array(4),ge=new Int32Array(1024),ie=new Uint8Array(An),Bn=new Uint8Array(An),be=(t,e)=>t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24,we=(t,e,f)=>{t[e]=f,t[e+1]=f>>>8,t[e+2]=f>>>16,t[e+3]=f>>>24},If=t=>$[t&255]|$[t>>>8&255]<<8|$[t>>>16&255]<<16|$[t>>>24]<<24;function Sf(t,e){Dt(t,void 0,"aes key"),Lr(t);let f=t.length,n=f>>>2,r=f+28;for(let o=0,i=0;o<n;o++,i+=4)e[o]=be(t,i);for(let o=n;o<r;o++){let i=e[o-1];o%n===0?i=If(Ur(i))^kr[o/n-1]:n>6&&(o&7)===4&&(i=If(i)),e[o]=e[o-n]^i}return r}function Ze(t,e,f,n,r){let o=r-4;t^=E[0],e^=E[1],f^=E[2],n^=E[3];let i=0,s=0,c=0,u=0;for(let l=4;l<o-4;l+=8)i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[l],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[l+1],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[l+2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[l+3],t=B[i&255]^O[s>>>8&255]^_[c>>>16&255]^A[u>>>24]^E[l+4],e=B[s&255]^O[c>>>8&255]^_[u>>>16&255]^A[i>>>24]^E[l+5],f=B[c&255]^O[u>>>8&255]^_[i>>>16&255]^A[s>>>24]^E[l+6],n=B[u&255]^O[i>>>8&255]^_[s>>>16&255]^A[c>>>24]^E[l+7];i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[o-4],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[o-3],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[o-2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[o-1],M[0]=($[i&255]|$[s>>>8&255]<<8|$[c>>>16&255]<<16|$[u>>>24]<<24)^E[o],M[1]=($[s&255]|$[c>>>8&255]<<8|$[u>>>16&255]<<16|$[i>>>24]<<24)^E[o+1],M[2]=($[c&255]|$[u>>>8&255]<<8|$[i>>>16&255]<<16|$[s>>>24]<<24)^E[o+2],M[3]=($[u&255]|$[i>>>8&255]<<8|$[s>>>16&255]<<16|$[c>>>24]<<24)^E[o+3]}function jr(t,e,f,n,r,o,i,s,c,u,l,h,a){let d=E[a],p=E[a+1],m=E[a+2],y=E[a+3],S=E[a+4],N=E[a+5],st=E[a+6],bt=E[a+7],Bt=E[a+8],vt=E[a+9],pt=E[a+10],Pt=E[a+11],Ot=E[a+12],ht=E[a+13],It=E[a+14],St=E[a+15],jt=E[a+16],Y=E[a+17],it=E[a+18],dt=E[a+19],_t=E[a+20],At=E[a+21],xt=E[a+22],Ft=E[a+23],Lt=E[a+24],R=E[a+25],w=E[a+26],x=E[a+27],g=E[a+28],b=E[a+29],T=E[a+30],I=E[a+31],v=E[12],L=E[13],H=E[14],X=E[15],K=E[16],F=E[17],ct=E[18],ft=E[19],ut=E[20],U=E[21],V=E[22],lt=E[23],yt=E[24],gt=E[25],Mt=E[26],Rt=E[27];for(;l<h;l+=4,o++){let rt=t^(s?B[o^i]:A[o^i]),j=e^B[rt&255],q=f^A[rt>>>24],et=n^_[rt>>>16&255],nt=r^O[rt>>>8&255],G=0,Q=0,J=0,tt=0;a>12&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^v,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^L,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^H,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^X,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^K,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^F,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^ct,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^ft,a>20&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^ut,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^U,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^V,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^lt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^yt,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^gt,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^Mt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Rt)),G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^d,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^p,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^m,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^y,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^S,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^N,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^st,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^bt,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Bt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^vt,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^pt,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^Pt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^Ot,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^ht,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^It,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^St,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^jt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^Y,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^it,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^dt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^_t,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^At,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^xt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Ft,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Lt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^R,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^w,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^x,u[l]=c[l]^($[G&255]|$[Q>>>8&255]<<8|$[J>>>16&255]<<16|$[tt>>>24]<<24)^g,u[l+1]=c[l+1]^($[Q&255]|$[J>>>8&255]<<8|$[tt>>>16&255]<<16|$[G>>>24]<<24)^b,u[l+2]=c[l+2]^($[J&255]|$[tt>>>8&255]<<8|$[G>>>16&255]<<16|$[Q>>>24]<<24)^T,u[l+3]=c[l+3]^($[tt&255]|$[G>>>8&255]<<8|$[Q>>>16&255]<<16|$[J>>>24]<<24)^I}}function Lf(t,e,f,n,r,o,i,s,c,u){let l=(e?n:W(i))>>>0;if(u<=8){for(let Y=0;Y<u;Y+=4)if(e?n=l:i=W(l),Ze(n,r,o,i,t),c[Y]=s[Y]^M[0],c[Y+1]=s[Y+1]^M[1],c[Y+2]=s[Y+2]^M[2],c[Y+3]=s[Y+3]^M[3],l=l+1>>>0,!f&&!e&&l===0){let it=W(o)+1>>>0;if(o=W(it),it===0){let dt=W(r)+1>>>0;r=W(dt),dt===0&&(n=W(W(n)+1>>>0))}}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i;return}let h=E[0],a=E[1],d=E[2],p=E[3],m=E[4],y=E[5],S=E[6],N=E[7],st=E[8],bt=E[9],Bt=E[10],vt=E[11],pt=t-32,Pt=e?h&255:p>>>24,Ot,ht,It,St;if(e){let Y=r^a,it=o^d,dt=i^p;Ot=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^m,ht=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^y,It=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^S,St=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^N}else{let Y=n^h,it=r^a,dt=o^d;Ot=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^m,ht=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^y,It=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^S,St=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^N}let jt=0;for(;jt<u;){let Y=l&255,it=256-Y<<2,dt=jt+it<u?jt+it:u,_t,At,xt;if(e){let b=l^h;_t=ht^A[b>>>24],At=It^_[b>>>16&255],xt=St^O[b>>>8&255]}else{let b=W(l)^p;_t=ht^_[b>>>16&255],At=It^O[b>>>8&255],xt=St^B[b&255]}let Ft=O[_t>>>8&255]^_[At>>>16&255]^A[xt>>>24]^st,Lt=B[_t&255]^O[At>>>8&255]^_[xt>>>16&255]^bt,R=B[At&255]^O[xt>>>8&255]^A[_t>>>24]^Bt,w=B[xt&255]^_[_t>>>16&255]^A[At>>>24]^vt;jr(Ot,Ft,Lt,R,w,Y,Pt,e,s,c,jt,dt,pt);let x=dt-jt>>>2,g=l+x>>>0;if(!f&&!e&&g<l){let b=W(o)+1>>>0;if(o=W(b),b===0){let L=W(r)+1>>>0;r=W(L),L===0&&(n=W(W(n)+1>>>0))}let T=n^h,I=r^a,v=o^d;Ot=B[T&255]^O[I>>>8&255]^_[v>>>16&255]^m,ht=B[I&255]^O[v>>>8&255]^A[T>>>24]^y,It=B[v&255]^_[T>>>16&255]^A[I>>>24]^S,St=O[T>>>8&255]^_[I>>>16&255]^A[v>>>24]^N}l=g,jt=dt}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i}var Uf=1073741824;function Nf(t,e,f,n,r,o,i,s,c){let u=s.length,l=u-u%An;if(l>0)if(mf&&((s.byteOffset|c.byteOffset)&3)===0){let h=0;for(;h<l;){let a=l-h>Uf?Uf:l-h,d=a>>>2,p=new Int32Array(s.buffer,s.byteOffset+h,d),m=new Int32Array(c.buffer,c.byteOffset+h,d);Lf(t,e,f,n,r,o,i,p,m,d),n=M[0],r=M[1],o=M[2],i=M[3],h+=a}}else try{let h=0;for(;h<l;){let a=l-h>4096?4096:l-h,d=a>>>2;for(let p=0,m=h;p<d;p++,m+=4)ge[p]=be(s,m);Lf(t,e,f,n,r,o,i,ge,ge,d),n=M[0],r=M[1],o=M[2],i=M[3];for(let p=0,m=h;p<d;p++,m+=4)we(c,m,ge[p]);h+=a}}finally{ge.fill(0)}if(l<u){Ze(n,r,o,i,t);try{we(ie,0,M[0]),we(ie,4,M[1]),we(ie,8,M[2]),we(ie,12,M[3]);for(let h=l,a=0;h<u;h++,a++)c[h]=s[h]^ie[a]}finally{ie.fill(0)}}M[0]=n,M[1]=r,M[2]=o,M[3]=i}function kf(t,e,f,n){let r=e*8,o=f*8,i=Math.floor(r/4294967296)|0,s=r|0,c=Math.floor(o/4294967296)|0,u=o|0;n?ze(t,c,u,i,s):ze(t,i,s,c,u)}var jf=Bf({blockSize:16,nonceLength:12,tagLength:16,withAAD:!0,varSizeNonce:!0},function(e,f,n,...r){if(bn(r,!0),f.length<8)throw new Error("aes/gcm: invalid nonce length");let o=16,i=f.length===12;function s(c,u){let l=n?n.length:0;Ze(0,0,0,0,c);let h=i?u+l:u+l+f.length,a=_f(W(M[0]),W(M[1]),W(M[2]),W(M[3]),h),d,p,m,y;if(i)d=be(f,0),p=be(f,4),m=be(f,8),y=16777216;else{se(a,f,!1);let vt=f.length*8;ze(a,0,0,Math.floor(vt/4294967296)|0,vt|0);let pt=Tf();d=W(pt[0]),p=W(pt[1]),m=W(pt[2]),y=W(pt[3]),Rf()}Ze(d,p,m,y,c);let S=W(M[0]),N=W(M[1]),st=W(M[2]),bt=W(M[3]),Bt=W(W(y)+1>>>0);return{wipeLen:a,aadLen:l,j0:d,j1:p,j2:m,c3:Bt,tm0:S,tm1:N,tm2:st,tm3:bt}}return{encrypt(c){let u=c.length,l=0;try{let h=Sf(e,E),a=new Uint8Array(u+o),d=s(h,u);l=d.wipeLen;let p=a.subarray(0,u);return Nf(h,!1,!0,d.j0,d.j1,d.j2,d.c3,c,p),n&&d.aadLen&&se(l,n,!1),u&&se(l,p,!1),kf(l,d.aadLen,u,!1),mn(a,u,d.tm0,d.tm1,d.tm2,d.tm3,!1),a}finally{E.fill(0),M.fill(0),l&&En(l)}},decrypt(c){let u=c.subarray(0,-o),l=c.subarray(-o),h=u.length,a=0;try{let d=Sf(e,E),p=s(d,h);if(a=p.wipeLen,n&&p.aadLen&&se(a,n,!1),h&&se(a,u,!1),kf(a,p.aadLen,h,!1),mn(Bn,0,p.tm0,p.tm1,p.tm2,p.tm3,!1),!Ef(Bn,l))throw new Error("aes-gcm: invalid tag");let m=new Uint8Array(h);return Nf(d,!1,!0,p.j0,p.j1,p.j2,p.c3,u,m),m}finally{E.fill(0),M.fill(0),Bn.fill(0),a&&En(a)}}}});return Pf(Hr);})();

