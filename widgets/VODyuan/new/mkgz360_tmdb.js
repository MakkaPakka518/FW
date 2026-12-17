WidgetMetadata = {
  id: 'gz360.makka', title: '瓜子影视', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖', version: '1.0.5', requiredVersion: '0.0.7',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_guazi.png',
  description: '瓜子影视：分类片库、搜索、详情选集与 HLS 播放，可设置前置代理；自动识别画质（4K/1080P/720P）；支持按 TMDB 聚合到 Rex/Forward 详情页。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'proxy', title: '前置代理根地址（可选）', type: 'input', value: '',
    description: '填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、支持 Range，并重写 HLS 清单。'}],
  modules: [{id: 'catalog', title: '瓜子片库', functionName: 'loadList', cacheDuration: 600, params: [
    {name: 'category', title: '分类', type: 'enumeration', value: '0', enumOptions: [
      {title: '全部', value: '0'},
      {title: '电影', value: '1'},
      {title: '连续剧', value: '2'},
      {title: '综艺', value: '3'},
      {title: '动漫', value: '4'},
      {title: '短剧', value: '64'}
    ]},
    {name: 'sort', title: '排序', type: 'enumeration', value: 'd_id', enumOptions: [
      {title: '综合', value: 'd_id'}, {title: '最新', value: 'd_addtime'}, {title: '高分', value: 'd_score'}
    ]},
    {name: 'year', title: '年份', type: 'input', value: '', description: '留空全部；可填 2026'},
    {name: 'page', title: '页码', type: 'page'}
  ]},
  {id: 'loadResource', title: '瓜子播放线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}],
  search: {id: 'search', title: '搜索瓜子', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 站点是 Nuxt SPA，数据走加密 API：POST JSON {params: hex}，hex 是请求 JSON
// 经 AES-128-CBC（固定 key/iv，PKCS7）加密后的密文；响应 {code,msg,data}，
// data 是同样的 hex 密文，解密后是 JSON。无登录即可用片库/搜索/详情/播放。
const API = 'https://haiwaiapi.1fc8ab0.com/Pc';
const SITE = 'https://gz360.tv/';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY = 'gz360.proxy';
const IMAGE_HEADERS = {'User-Agent': UA, Referer: SITE};
const MEDIA_HEADERS = {'User-Agent': UA};
const DETAIL_TTL = 5 * 60 * 1000, DETAIL_MAX = 30;
// 内存缓存只是进程内加速：调用可能在新运行环境执行，不能依赖它，
// 正确性只靠重新请求；Rex 层缓存由 detailCacheDuration / cacheDuration 负责。
const detailCache = new Map();
const matchCache = new Map();

function clean(value) {
  return String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function http(value) { return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || '')); }
function prefix(value) {
  const p = clean(value).replace(/\/+$/, '');
  if (!p && !clean(value)) return '';
  if (!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(p)) {
    throw Error('[瓜子影视] 请填写有效的前置代理根地址，不要包含查询参数');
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
    if (required && !p) throw Error('[瓜子影视] 该条目使用前置代理，请刷新片库');
    await storeSet(p);
    return p;
  }
  const p = prefix(await storeGet());
  if (required && !p) throw Error('[瓜子影视] 前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function target(arg) {
  if (typeof arg === 'string') return {value: arg, params: {}};
  if (arg && typeof arg === 'object') return {value: arg.link != null ? arg.link : arg.id, params: arg};
  return {value: undefined, params: {}};
}
function via(p, url) {
  if (!http(url)) throw Error('[瓜子影视] 无效的资源地址');
  return !p || url.startsWith(p) ? url : p + url;
}
function image(value, p) {
  let url = clean(value);
  if (!url) return '';
  if (url.startsWith('//')) url = 'https:' + url;
  return http(url) ? via(p, url) : '';
}
function pageOf(value) { return positive(value) ? Number(value) : 1; }
function yearOf(value) {
  const text = clean(value);
  if (!text) return '';
  if (!/^(?:19|20)\d{2}$/.test(text)) throw Error('[瓜子影视] 年份请填 2026 这样的四位年份');
  return text;
}
function owned(raw) {
  const match = /^gz360:(detail|play):([1-9]\d*)(?::([1-9]\d*))?(?::(via))?$/.exec(String(raw || ''));
  if (!match) return null;
  return {kind: match[1], id: match[2], episode: match[3] ? Number(match[3]) : 0, via: !!match[4]};
}

// ---- 接口加解密（AES-128-CBC，key/iv 为站点前端固定值）----
const AES_KEY = '181cc88340ae5b2b', AES_IV = '4423d1e2773476ce';
function asciiBytes(text) { return Uint8Array.from(String(text), ch => ch.charCodeAt(0)); }
function utf8Bytes(text) {
  const encoded = encodeURIComponent(String(text)), out = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === '%') { out.push(parseInt(encoded.slice(i + 1, i + 3), 16)); i += 2; }
    else out.push(encoded.charCodeAt(i));
  }
  return Uint8Array.from(out);
}
function bytesToUtf8(bytes) {
  return decodeURIComponent(Array.from(bytes, b => '%' + b.toString(16).padStart(2, '0')).join(''));
}
function toHex(bytes) { return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(''); }
function fromHex(hex) {
  const text = String(hex || '').replace(/\s+/g, ''), out = new Uint8Array(text.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(text.slice(i * 2, i * 2 + 2), 16);
  return out;
}
function aes() { return GzAES.cbc(asciiBytes(AES_KEY), asciiBytes(AES_IV)); }
async function api(path, data, p) {
  let response;
  try {
    response = await Widget.http.post(via(p, API + path),
      {params: toHex(aes().encrypt(utf8Bytes(JSON.stringify(data || {}))))},
      {allow_redirects: !p, headers: {'User-Agent': UA, Referer: SITE, Origin: 'https://gz360.tv'}});
  } catch (error) {
    throw Error('[瓜子影视] 接口请求失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[瓜子影视] 接口请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[瓜子影视] 接口返回 HTTP ' + status);
  let body = response && response.data;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (error) { throw Error('[瓜子影视] 接口未返回 JSON'); }
  }
  if (!body || Number(body.code) !== 200) {
    throw Error('[瓜子影视] 接口返回错误' + (body && body.msg ? '：' + clean(body.msg) : ''));
  }
  if (typeof body.data === 'string' && body.data) {
    try { return JSON.parse(bytesToUtf8(aes().decrypt(fromHex(body.data)))); }
    catch (error) { throw Error('[瓜子影视] 接口数据解密失败'); }
  }
  return body.data;
}
async function conditionList(fields, p) {
  const data = await api('/Search/GetConditionList', fields, p);
  return data && Array.isArray(data.list) ? data.list : [];
}
// 站点最新条目常是只有元数据、还没上片源的空壳（播放列表为空），
// 列表响应里的 vurlList 能直接看出来：空数组 = 无片源。
// 片库/搜索/聚合都过滤掉这类条目，出现的就必须能播；
// 字段缺失时不误杀（未知按有片源处理）。
function hasSources(vod) {
  return !Array.isArray(vod && vod.vurlList) || vod.vurlList.length > 0;
}

function episodeLabel(name, sort) {
  const text = clean(name);
  if (/^\d+$/.test(text)) return '第' + Number(text) + '集';
  return text || ('第' + sort + '集');
}
function buildEpisodes(urls) {
  // 同一 sort 出现多条即多条线路（不同分辨率/来源），按 sort 归组为一集
  const groups = new Map();
  for (const entry of Array.isArray(urls) ? urls : []) {
    const url = clean(entry && entry.url);
    if (!http(url)) continue;
    const sort = Number(entry.sort) || groups.size + 1;
    if (!groups.has(sort)) {
      const label = episodeLabel(entry.name, sort);
      const match = /(?:第\s*)?(\d+)\s*(?:集|话|話|回|期)/.exec(label);
      groups.set(sort, {label, episode: match ? Number(match[1]) : sort, sources: []});
    }
    groups.get(sort).sources.push({name: clean(entry.name), url, resolution: clean(entry.resolution)});
  }
  return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]).map(([, episode]) => episode)
    .filter(episode => episode.sources.length);
}
function mediaTypeOf(vod, episodes) {
  if (Number(vod.t_id) === 1) return 'movie';
  if (episodes && episodes.length === 1 && !/集|话|話|回|期/.test(episodes[0].label || '')) return 'movie';
  return 'tv';
}
function itemOf(vod, episodes, p) {
  const id = String(vod.vod_id || '');
  if (!positive(id)) return null;
  const link = 'gz360:detail:' + id + (p ? ':via' : '');
  const score = Number(vod.vod_scroe), rating = Number.isFinite(score) && score > 0 ? score : undefined;
  const tags = Array.isArray(vod.tags) ? vod.tags : (Array.isArray(vod.videoTag) ? vod.videoTag : []);
  const year = String(vod.vod_year || '').slice(0, 4);
  return {
    id: link, link, type: 'url', title: clean(vod.vod_name) || ('瓜子影片 ' + id),
    posterPath: image(vod.vod_pic || vod.pic, p), headers: IMAGE_HEADERS,
    mediaType: mediaTypeOf(vod, episodes),
    description: clean(vod.vod_use_content),
    ...(rating ? {rating} : {}), genreTitle: tags.map(clean).filter(Boolean).join(' · '),
    releaseDate: /^(?:19|20)\d{2}$/.test(year) ? year : '',
    durationText: clean(vod.new_continue || vod.vod_continu || vod.vod_title)
  };
}
async function fetchSeries(id, p) {
  const [info, playlist] = await Promise.all([
    api('/Resource/GetVodInfo', {vod_id: Number(id)}, p),
    // pageSize 0 = 全部集数；默认分页会截断长剧
    api('/Resource/GetOnePlayList', {vod_id: Number(id), pageSize: 0, page: 1}, p)
  ]);
  const vod = info && info.vodInfo;
  if (!vod || String(vod.vod_id) !== String(id)) throw Error('[瓜子影视] 没有找到影片 ' + id);
  return {vod, episodes: buildEpisodes(playlist && playlist.urls)};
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
   vod_year 是该季播出年）。所以剧集先用「剧名+第N季」检索，再用季号过滤；
   年份按该季播出年（TMDB season air_date）校验 ±1，拿不到季年份时只要求
   不早于首播年——拿首播年 ±1 卡会误杀距首播 ≥2 年的季。电影仍按年份（±1）校验。
   本站搜索结果里混有「解说版/预告」条目，标题相似度和季号都可能蒙混过关，
   目标本身不是解说/预告时直接排除。找不到对应季则放弃，避免串集串片；
   每关键词最多翻到第 2 页。 */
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
    // 避免只搜剧名时目标季被同系列条目挤出前两页
    const base = meta.title || clean(params.seriesName);
    if (base) queries.push(base + '第' + toCnNumber(season) + '季');
  }
  for (const value of [clean(params.seriesName), meta.title, meta.original]) {
    if (value && !queries.includes(value)) queries.push(value);
  }
  const expectedYear = seasonYear || meta.year;
  let best = null, bestScore = 0, bestYearDiff = Infinity;
  for (const query of queries) {
    // 每关键词最多翻到第 2 页：第一页没找到足够可信的匹配时再翻一页，
    // 避免目标排在 20 条之外就直接 miss；已接近满分就不再翻页。
    for (let pg = 1; pg <= 2; pg++) {
      let list;
      try { list = await conditionList({keywords: query, page: pg, pageSize: 20}, p); } catch (error) { break; }
      if (!list.length) break;
      for (const vod of list) {
        if (!hasSources(vod)) continue;
        if (/解说|预告/.test(clean(vod.vod_name)) && !/解说|预告/.test(meta.title || '')) continue;
        const score = titleScore(targetBase, baseTitle(vod.vod_name));
        if (score < 0.72) continue;
        const year = Number(String(vod.vod_year || '').slice(0, 4));
        if (type === 'tv') {
          if (seasonOf(vod.vod_name) !== season) continue;
          // 站内条目年份是该季播出年：按季年份 ±1 校验；拿不到季年份时
          // 只要求不早于首播年（防同名旧剧），不用首播年 ±1 误杀后面的季
          if (seasonYear) { if (year && Math.abs(year - seasonYear) > 1) continue; }
          else if (meta.year && year && year < meta.year - 1) continue;
        } else {
          const vurlCount = Array.isArray(vod.vurlList) ? vod.vurlList.length : 0;
          if (Number(vod.t_id) !== 1 && vurlCount !== 1) continue;
          if (meta.year && year && Math.abs(year - meta.year) > 1) continue;
        }
        const yearDiff = year && expectedYear ? Math.abs(year - expectedYear) : 999;
        if (score > bestScore || (score === bestScore && yearDiff < bestYearDiff)) {
          bestScore = score; bestYearDiff = yearDiff; best = vod;
        }
      }
      if (best && bestScore >= 0.9) break;
    }
    if (best && bestScore >= 0.999) break;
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

// ---- 画质识别 ----
// Rex 按流的 name/description 里的关键词归类画质，没有画质词就归到"其他"，
// 所以两个字段都要带上画质词；画质未知时不编造。
// 本站清单是单档位媒体清单，没有 #EXT-X-STREAM-INF RESOLUTION，分片也是
// 相对路径没有码率目录；可靠信号是播放列表接口给的 resolution 字段
// （如 "1080"），清单信号只作更高优先级的兜底校验。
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
    const bwM = /BANDWIDTH=(\d+)/.exec(String(text || '').slice(Math.max(0, m.index - 200), m.index));
    const bw = bwM ? Number(bwM[1]) : 0;
    if (h > bestH || (h === bestH && bw > bestBw)) { bestH = h; bestBw = bw; }
  }
  return qualityLabelForHeight(bestH);
}
// 兜底文字判断：数字必须带 p 后缀或是 WxH 写法，裸数字不算
// （vod id、集数里都可能出现 720/1280，会误标）；中文词是行业惯用约数，
// 只有清单和接口字段都给不出时才用，别把它当成实测分辨率。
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
// 分片地址里的码率目录（如 /3000k/xxx.ts）是部分采集站唯一的画质档位，
// 清单本身没有 RESOLUTION 时用它兜底，档位按常见 HLS 码率阶梯推断。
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
async function buildStreams(episode, p) {
  // 分批解析线路，每批最多 3 条并行，避免线路多时同时发起大量请求
  const results = [];
  const candidates = [], seen = new Set();
  for (const source of episode.sources) {
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    candidates.push(source);
  }
  for (let i = 0; i < candidates.length; i += 3) {
    results.push(...await Promise.all(candidates.slice(i, i + 3).map(async source => {
      try {
        const url = via(p, source.url);
        let text = '';
        if (/\.m3u8(?:[?#]|$)/i.test(source.url)) {
          // m3u8 线路只拉一次清单：代理模式校验与读画质共用同一份文本。
          // 非代理时拉取失败或不是 HLS 不丢弃线路（拉不到清单不等于播不了，
          // 播放器会自行直连），退回接口 resolution/文字/地址画质；
          // 代理模式校验行为不变，拉不到或校验不过仍丢弃该线路。
          try { text = await getText(p, url); } catch (error) { if (p) throw error; }
          if (p) await checkHLS(p, url, new Set(), text);
          else if (!/^\s*#EXTM3U\b/.test(text)) text = '';
        }
        // 画质优先级：清单 RESOLUTION > 分片码率目录 > 接口 resolution 字段
        // > 线路名/集名文字 > 地址画质词
        const quality = qualityFromPlaylist(text) || qualityFromSegmentBitrate(text) ||
          (/^\d+$/.test(source.resolution) ? qualityLabelForHeight(Number(source.resolution)) : '') ||
          qualityFromText(source.name + ' ' + episode.label) || qualityFromUrl(source.url);
        return {
          name: quality ? quality + ' · 瓜子影视' : '瓜子影视',
          description: episode.label + (quality ? ' · ' + quality : ''), url,
          customHeaders: MEDIA_HEADERS, headers: MEDIA_HEADERS, playerType: 'app'
        };
      } catch (error) {
        return {error: clean(error && error.message) || '[瓜子影视] 播放线路解析失败'};
      }
    })));
  }
  const streams = results.filter(item => item && item.url);
  if (!streams.length) {
    const failure = results.find(item => item && item.error);
    if (failure) throw Error(failure.error);
  }
  return streams;
}

async function getText(p, url) {
  let response;
  try {
    response = await Widget.http.get(via(p, url), {allow_redirects: !p,
      headers: {'User-Agent': UA, Referer: SITE}});
  } catch (error) {
    throw Error('[瓜子影视] 请求失败：' + (clean(error && error.message) || '网络错误'));
  }
  if (p && http(response && response.url) && !response.url.startsWith(p)) {
    throw Error('[瓜子影视] 请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) throw Error('[瓜子影视] 返回 HTTP ' + status);
  if (typeof (response && response.data) !== 'string') throw Error('[瓜子影视] 未返回文本');
  return response.data;
}
// 播放器仍会自行请求子清单和分片；仅代理入口不足以阻止这些请求直连。
function childURL(base, ref) {
  if (!ref || /[\s\\{}]/.test(ref)) throw Error('[瓜子影视] 不支持动态或非法 HLS 引用');
  if (http(ref)) return ref;
  if (ref.startsWith('//')) return base.split(':')[0] + ':' + ref;
  if (/^[\w+.-]+:/.test(ref)) throw Error('[瓜子影视] 不支持该 HLS URI');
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
  if (seen.size >= 32) throw Error('[瓜子影视] HLS 子清单过多');
  seen.add(entry);
  // buildStreams 已拉过顶层清单时直接复用，不再重复请求；递归子清单时再拉
  const text = preText != null ? preText : await getText(proxy, entry);
  if (!/^\s*#EXTM3U\b/.test(text)) throw Error('[瓜子影视] 前置代理未返回 HLS 清单');
  let nextList = false, master = false, end = false;
  const children = new Set();
  function check(ref, list) {
    const resolved = childURL(entry, ref);
    if (!resolved.startsWith(proxy) || !http(resolved.slice(proxy.length))) {
      throw Error('[瓜子影视] HLS 含未中转的地址：请启用代理的播放列表重写');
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
        throw Error('[瓜子影视] 代理模式不接受未验证的 HLS 标签：' + tag);
      }
      const uris = /(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;
      let match;
      while ((match = uris.exec(line))) check(match[1], /^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      if (/[:,]\s*[\w-]*URI\s*=/i.test(line.replace(uris, ''))) throw Error('[瓜子影视] 不支持该 HLS URI 格式');
    } else if (/^#EXT/i.test(line) && !/^#(?:EXTM3U$|EXTINF:)/.test(line)) {
      throw Error('[瓜子影视] 不支持该 HLS 扩展');
    }
  }
  if (!master && !end) throw Error('[瓜子影视] 代理模式下仅支持可预检的点播清单');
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
const link = 'gz360:agg:' + encodeURIComponent(series) + (p? ':via': '');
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
const link = 'gz360:play:' + row.vod.vod_id + ':' + playIndex + (p? ':via': '');
return {id: link, link, type: 'url', title: label, posterPath: item.posterPath,
headers: IMAGE_HEADERS, mediaType: 'tv', episode: ep};
});
return item;
}
async function aggDetail(series, p) {
const rows = await collectSingles(series, p);
if (!rows.length) throw Error('[瓜子影视] 没有找到「' + series + '」的单集条目');
return buildAggDetail(rows, series, p);
}

// 按剧名重搜收集单集：翻页封顶 10 页 x 50，vod_id 去重，无新条目提前停。
async function collectSingles(series, p) {
const target = aggNorm(series), seen = new Set(), out = [];
for (let pg = 1; pg <= 10; pg++) {
let list;
try { list = await conditionList({keywords: series, page: pg, pageSize: 50}, p);} catch (error) { break;}
const rows = list.filter(hasSources).filter(vod =>!seen.has(String(vod.vod_id)));
if (!rows.length) break;
rows.forEach(vod => seen.add(String(vod.vod_id)));
for (const vod of rows) {
const row = {vod, episodes: Array.isArray(vod.vurlList)? buildEpisodes(vod.vurlList): null};
const parsed = singleRowOf(row, series);
if (parsed && aggNorm(parsed.series) === target) out.push({...row, parsed});
}
if (list.length < 50) break;
}
return out;
}

async function loadList(params = {}) {
  try {
    const p = await setting(params);
    const tid = ['0', '1', '2', '3', '4', '64'].includes(String(params.category)) ? Number(params.category) : 0;
    const sort = ['d_id', 'd_addtime', 'd_score'].includes(String(params.sort)) ? String(params.sort) : 'd_id';
    const fields = {tid, sort, page: pageOf(params.page), pageSize: 50};
    const year = yearOf(params.year);
    if (year) fields.year = year;
    // 多取一页量再过滤无片源空壳，避免过滤后一页只剩几条
    const list = await conditionList(fields, p);
    return list.filter(hasSources).map(vod => itemOf(vod, null, p)).filter(Boolean);
  } catch (error) {
    throw Error(clean(error && error.message) || '[瓜子影视] 分类加载失败');
  }
}
async function search(params = {}) {
  const keyword = clean(params.keyword);
  if (!keyword) return [];
  try {
    const p = await setting(params);
    const list = await conditionList({keywords: keyword, page: pageOf(params.page), pageSize: 50}, p);
    return aggregateSearch(list.filter(hasSources).map(vod => ({vod, episodes: Array.isArray(vod.vurlList) ? buildEpisodes(vod.vurlList) : null, itemEpisodes: null})), p, keyword);
  } catch (error) {
    throw Error(clean(error && error.message) || '[瓜子影视] 搜索失败');
  }
}
async function loadDetail(raw) {
  const {value, params} = target(raw);
  const aggMatch = /^gz360:agg:(.+?)(?::via)?$/.exec(String(value || ''));
  if (aggMatch) {
    try {
      const p = await setting(params, /:via$/.test(String(value)));
      return await aggDetail(decodeURIComponent(aggMatch[1]), p);
    } catch (error) {
      throw Error(clean(error && error.message) || '[瓜子影视] 合集详情加载失败');
    }
  }
  const key = owned(value);
  if (!key || key.kind !== 'detail') throw Error('[瓜子影视] 无法识别的详情链接');
  try {
    const p = await setting(params, key.via);
    const result = await series(key.id, p);
    const item = itemOf(result.vod, result.episodes, p);
    if (!item) return [];
    item.episodeItems = result.episodes.map((episode, index) => ({
      id: 'gz360:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''),
      link: 'gz360:play:' + key.id + ':' + (index + 1) + (p ? ':via' : ''), type: 'url',
      title: episode.label, posterPath: item.posterPath, headers: IMAGE_HEADERS, mediaType: item.mediaType,
      episode: episode.episode
    }));
    return item;
  } catch (error) {
    throw Error(clean(error && error.message) || '[瓜子影视] 详情加载失败');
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
      return await buildStreams(episode, p);
    }
    const vod = await matchVodByTmdb(params, p);
    if (!vod) { console.log('[瓜子影视] TMDB 未匹配到资源', {tmdbId: params.tmdbId, type: params.type, season: params.season, episode: params.episode}); return []; }
    const result = await series(String(vod.vod_id), p);
    const episode = selectEpisode(result.episodes, params);
    if (!episode) return [];
    return await buildStreams(episode, p);
  } catch (error) {
    throw Error(clean(error && error.message) || '[瓜子影视] 播放线路解析失败');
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
var GzAES=(()=>{var S=Object.defineProperty;var $=Object.getOwnPropertyDescriptor;var G=Object.getOwnPropertyNames;var J=Object.prototype.hasOwnProperty;var Q=(t,n)=>{for(var e in n)S(t,e,{get:n[e],enumerable:!0})},X=(t,n,e,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of G(n))!J.call(t,r)&&r!==e&&S(t,r,{get:()=>n[r],enumerable:!(o=$(n,r))||o.enumerable});return t};var tt=t=>X(S({},"__esModule",{value:!0}),t);var ht={};Q(ht,{cbc:()=>W});function nt(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"}function x(t,...n){if(!nt(t))throw new Error("Uint8Array expected");if(n.length>0&&!n.includes(t.length))throw new Error("Uint8Array expected of length "+n+", got length="+t.length)}function m(t){return new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4))}function T(...t){for(let n=0;n<t.length;n++)t[n].fill(0)}var et=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function M(t,n){return t.buffer===n.buffer&&t.byteOffset<n.byteOffset+n.byteLength&&n.byteOffset<t.byteOffset+t.byteLength}function C(t,n){if(M(t,n)&&t.byteOffset<n.byteOffset)throw new Error("complex overlap of input and output is not supported")}var P=(t,n)=>{function e(o,...r){if(x(o),!et)throw new Error("Non little-endian hardware is not yet supported");if(t.nonceLength!==void 0){let i=r[0];if(!i)throw new Error("nonce / iv required");t.varSizeNonce?x(i):x(i,t.nonceLength)}let s=t.tagLength;s&&r[1]!==void 0&&x(r[1]);let u=n(o,...r),l=(i,a)=>{if(a!==void 0){if(i!==2)throw new Error("cipher output not supported");x(a)}},c=!1;return{encrypt(i,a){if(c)throw new Error("cannot encrypt() twice with same key + nonce");return c=!0,x(i),l(u.encrypt.length,a),u.encrypt(i,a)},decrypt(i,a){if(x(i),s&&i.length<s)throw new Error("invalid ciphertext length: smaller than tagLength="+s);return l(u.decrypt.length,a),u.decrypt(i,a)}}}return Object.assign(e,t),e};function K(t,n,e=!0){if(n===void 0)return new Uint8Array(t);if(n.length!==t)throw new Error("invalid output length, expected "+t+", got: "+n.length);if(e&&!B(n))throw new Error("invalid output, must be aligned");return n}function B(t){return t.byteOffset%4===0}function v(t){return Uint8Array.from(t)}var U=16;var ot=283;function N(t){return t<<1^ot&-(t>>7)}function _(t,n){let e=0;for(;n>0;n>>=1)e^=t&-(n&1),t=N(t);return e}var O=(()=>{let t=new Uint8Array(256);for(let e=0,o=1;e<256;e++,o^=N(o))t[e]=o;let n=new Uint8Array(256);n[0]=99;for(let e=0;e<255;e++){let o=t[255-e];o|=o<<8,n[t[e]]=(o^o>>4^o>>5^o>>6^o>>7^99)&255}return T(t),n})(),rt=O.map((t,n)=>O.indexOf(n)),ct=t=>t<<24|t>>>8,I=t=>t<<8|t>>>24;function k(t,n){if(t.length!==256)throw new Error("Wrong sbox length");let e=new Uint32Array(256).map((f,i)=>n(t[i])),o=e.map(I),r=o.map(I),s=r.map(I),u=new Uint32Array(256*256),l=new Uint32Array(256*256),c=new Uint16Array(256*256);for(let f=0;f<256;f++)for(let i=0;i<256;i++){let a=f*256+i;u[a]=e[f]^o[i],l[a]=r[f]^s[i],c[a]=t[f]<<8|t[i]}return{sbox:t,sbox2:c,T0:e,T1:o,T2:r,T3:s,T01:u,T23:l}}var z=k(O,t=>_(t,3)<<24|t<<16|t<<8|_(t,2)),j=k(rt,t=>_(t,11)<<24|_(t,13)<<16|_(t,9)<<8|_(t,14)),st=(()=>{let t=new Uint8Array(16);for(let n=0,e=1;n<16;n++,e=N(e))t[n]=e;return t})();function V(t){x(t);let n=t.length;if(![16,24,32].includes(n))throw new Error("aes: invalid key size, should be 16, 24 or 32, got "+n);let{sbox2:e}=z,o=[];B(t)||o.push(t=v(t));let r=m(t),s=r.length,u=c=>E(e,c,c,c,c),l=new Uint32Array(n+28);l.set(r);for(let c=s;c<l.length;c++){let f=l[c-1];c%s===0?f=u(ct(f))^st[c/s-1]:s>6&&c%s===4&&(f=u(f)),l[c]=l[c-s]^f}return T(...o),l}function it(t){let n=V(t),e=n.slice(),o=n.length,{sbox2:r}=z,{T0:s,T1:u,T2:l,T3:c}=j;for(let f=0;f<o;f+=4)for(let i=0;i<4;i++)e[f+i]=n[o-f-4+i];T(n);for(let f=4;f<o-4;f++){let i=e[f],a=E(r,i,i,i,i);e[f]=s[a&255]^u[a>>>8&255]^l[a>>>16&255]^c[a>>>24]}return e}function A(t,n,e,o,r,s){return t[e<<8&65280|o>>>8&255]^n[r>>>8&65280|s>>>24&255]}function E(t,n,e,o,r){return t[n&255|e&65280]|t[o>>>16&255|r>>>16&65280]<<16}function H(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=z,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,e,o,r),w=t[c++]^A(u,l,e,o,r,n),g=t[c++]^A(u,l,o,r,n,e),h=t[c++]^A(u,l,r,n,e,o);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,e,o,r),a=t[c++]^E(s,e,o,r,n),b=t[c++]^E(s,o,r,n,e),d=t[c++]^E(s,r,n,e,o);return{s0:i,s1:a,s2:b,s3:d}}function ft(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=j,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,r,o,e),w=t[c++]^A(u,l,e,n,r,o),g=t[c++]^A(u,l,o,e,n,r),h=t[c++]^A(u,l,r,o,e,n);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,r,o,e),a=t[c++]^E(s,e,n,r,o),b=t[c++]^E(s,o,e,n,r),d=t[c++]^E(s,r,o,e,n);return{s0:i,s1:a,s2:b,s3:d}}function lt(t){if(x(t),t.length%U!==0)throw new Error("aes-(cbc/ecb).decrypt ciphertext should consist of blocks with size "+U)}function ut(t,n,e){x(t);let o=t.length,r=o%U;if(!n&&r!==0)throw new Error("aec/(cbc-ecb): unpadded plaintext with disabled padding");B(t)||(t=v(t));let s=m(t);if(n){let l=U-r;l||(l=U),o=o+l}e=K(o,e),C(t,e);let u=m(e);return{b:s,o:u,out:e}}function at(t,n){if(!n)return t;let e=t.length;if(!e)throw new Error("aes/pcks5: empty ciphertext not allowed");let o=t[e-1];if(o<=0||o>16)throw new Error("aes/pcks5: wrong padding");let r=t.subarray(0,-o);for(let s=0;s<o;s++)if(t[e-s-1]!==o)throw new Error("aes/pcks5: wrong padding");return r}function gt(t){let n=new Uint8Array(16),e=m(n);n.set(t);let o=U-t.length;for(let r=U-o;r<U;r++)n[r]=o;return e}var W=P({blockSize:16,nonceLength:16},function(n,e,o={}){let r=!o.disablePadding;return{encrypt(s,u){let l=V(n),{b:c,o:f,out:i}=ut(s,r,u),a=e,b=[l];B(a)||b.push(a=v(a));let d=m(a),p=d[0],y=d[1],w=d[2],g=d[3],h=0;for(;h+4<=c.length;)p^=c[h+0],y^=c[h+1],w^=c[h+2],g^=c[h+3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g;if(r){let L=gt(s.subarray(h*4));p^=L[0],y^=L[1],w^=L[2],g^=L[3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g}return T(...b),i},decrypt(s,u){lt(s);let l=it(n),c=e,f=[l];B(c)||f.push(c=v(c));let i=m(c);u=K(s.length,u),B(s)||f.push(s=v(s)),C(s,u);let a=m(s),b=m(u),d=i[0],p=i[1],y=i[2],w=i[3];for(let g=0;g+4<=a.length;){let h=d,L=p,q=y,D=w;d=a[g+0],p=a[g+1],y=a[g+2],w=a[g+3];let{s0:F,s1:Y,s2:Z,s3:R}=ft(l,d,p,y,w);b[g++]=F^h,b[g++]=Y^L,b[g++]=Z^q,b[g++]=R^D}return T(...f),at(u,r)}}});return tt(ht);})();
/*! Bundled license information:

@noble/ciphers/esm/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/
