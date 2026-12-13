// 黄果+糖心+抖阴三大类合并 Worker（单文件，控制台粘贴部署，无绑定、无存储）
//
// 同时提供：
//   GET /widget.js  动态生成的 Rex 模块（三大类，导入地址填本 Worker 的 /widget.js）
//   GET /img?url=   黄果封面解密；/img?src=douyin&url= 抖阴封面解密（.bnc AES-128-ECB）
//   GET /tx/*       糖心接口（推荐/频道/标签/榜单/演员/搜索/详情/播放，索引与目录缓存解析）
//   GET /dy/*       抖阴接口（推荐/分类/黑料/标签/榜单/搜索/详情/播放，加密信封解析）
//   GET /           状态页（当前状态 + 可展开详细信息）
//   GET /health     排查 JSON：密钥来源、源版本、常量提取缺失项
// 可选变量：
//   IMG_TOKEN        封面防滥用令牌；不设则开放。设了之后用
//                    /widget.js?token=<IMG_TOKEN> 导入，令牌会自动注入模块常量；
//                    直接 /widget.js 生成的模块不带令牌，封面会 401。
//   HG_MANIFEST_URL  自定义黄果源 JSON 地址；不设则用内置 jsDelivr/unpkg 镜像
//   TX_MANIFEST_URL  自定义糖心源 JSON 地址；不设则用内置 hub 地址
//   DY_MANIFEST_URL  自定义抖阴源 JSON 地址；不设则用内置 hub 地址
//
// 自动适配（朋友更新源后无需重新部署本 Worker）：
//   黄果封面 key/iv/算法/CDN 域名、模块版本、origin 域名、分类、协议名、
//   scope 名、端点路径、公开头、专题/标签/吃瓜分类筛选清单；糖心频道/标签/演员；
//   抖阴频道/分类清单、域名、接口口令（从站方 bundle 发现）与封面 img_key
//   （从站方首页 runtime config 发现）—— 从最新源 JSON 与接口提取注入；
//   提取失败回落内置模板并在 /health 标注 missing。
//   信封结构本身（黄果握手/HKDF/AAD、抖阴信封）若大改，模板需重新适配，
//   /health 的 missing 会出现 *Format(changed?) 提示。
// 存储：无。源 JSON 只用内存 + Cache API 缓存，不需 D1/KV。
const BUILTIN = {
  algorithm: 'aes-128-cbc',
  key: 'f5d965df75336270',
  iv: '97b60394abc2fbe1',
  version: 'builtin',
  hosts: ['pic.hfdqcn.cn'],
  suffixes: ['.hfdqcn.cn']
};
const MANIFEST_URLS = [
  'https://fastly.jsdelivr.net/npm/hghg-src@latest/hg.json',
  'https://cdn.jsdelivr.net/npm/hghg-src@latest/hg.json',
  'https://unpkg.com/hghg-src@latest/hg.json'
];
const CONFIG_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

let memoryConfig = null;      // {config, fetchedAt}
let memorySource = null;      // {json, sourceUrl, fetchedAt} 完整 hg.json
let configPromise = null;     // 并发去重
let lastFetchError = '';

function sniffType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
  return null;
}

function textResponse(body, status) {
  return new Response(body, {status, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
}

// key/iv 编码适配：长度等于期望字节数按 ASCII 原始字节（现行格式）；
// 否则尝试 hex（2 倍长度）或 base64 解码后长度匹配。
function decodeSecret(text, expectedBytes) {
  const s = String(text == null ? '' : text).trim();
  if (!s) return null;
  if (s.length === expectedBytes) return new TextEncoder().encode(s);
  if (/^[0-9a-fA-F]+$/.test(s) && s.length === expectedBytes * 2) {
    const out = new Uint8Array(expectedBytes);
    for (let i = 0; i < expectedBytes; i++) out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
    return out;
  }
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    if (bin.length === expectedBytes) {
      const out = new Uint8Array(expectedBytes);
      for (let i = 0; i < expectedBytes; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
  } catch (_) {}
  return null;
}

// 算法适配：aes-128/192/256-cbc|gcm|ctr（WebCrypto 支持范围）
function parseAlgorithm(raw) {
  const m = /^aes[-_ ]?(128|192|256)[-_ ]?(cbc|gcm|ctr)$/i.exec(String(raw || '').trim());
  if (!m) return null;
  return {bits: Number(m[1]), mode: m[2].toLowerCase(),
          name: 'AES-' + m[2].toUpperCase(), label: 'aes-' + m[1] + '-' + m[2].toLowerCase()};
}

function hostOf(value) {
  const s = String(value == null ? '' : value).trim().toLowerCase();
  if (!s) return '';
  try { return new URL(/^https?:\/\//.test(s) ? s : 'https://' + s).hostname; } catch (_) { return ''; }
}

// 从 manifest 收集允许的图片域名：imageDecrypt 内声明的 host/cdn/origin 类字段
// + network.mediaOrigins/origins 的精确域名；再叠加内置已知 CDN 后缀。
function collectHosts(manifest, imageDecrypt) {
  const hosts = new Set(BUILTIN.hosts);
  const add = (v) => { const h = hostOf(v); if (h) hosts.add(h); };
  const addAll = (v) => { if (Array.isArray(v)) v.forEach(add); else add(v); };
  if (imageDecrypt && typeof imageDecrypt === 'object') {
    for (const k of ['host', 'hosts', 'cdn', 'cdns', 'domain', 'domains',
                     'origin', 'origins', 'mediaOrigin', 'mediaOrigins', 'baseUrl', 'imageHost']) {
      if (k in imageDecrypt) addAll(imageDecrypt[k]);
    }
  }
  const network = manifest && manifest.network;
  if (network && typeof network === 'object') {
    addAll(network.mediaOrigins);
    addAll(network.origins);
  }
  return [...hosts];
}

function configFromManifest(json, sourceUrl) {
  const manifest = json && json.manifest;
  const dec = manifest && manifest.media && manifest.media.imageDecrypt;
  if (!dec || typeof dec !== 'object') return null;
  const algo = parseAlgorithm(dec.algorithm || 'aes-128-cbc');
  if (!algo) return null;
  const keyBytes = decodeSecret(dec.key, algo.bits / 8);
  const ivBytes = decodeSecret(dec.iv, algo.mode === 'gcm' ? 12 : 16) ||
                  (algo.mode === 'gcm' ? decodeSecret(dec.iv, 16) : null);
  if (!keyBytes || !ivBytes) return null;
  return {
    source: 'dynamic',
    algorithm: algo,
    keyBytes, ivBytes,
    keyFingerprint: String(dec.key) + '|' + String(dec.iv) + '|' + algo.label,
    version: String(manifest.version || ''),
    manifestId: String(manifest.id || ''),
    sourceUrl,
    hosts: collectHosts(manifest, dec),
    suffixes: BUILTIN.suffixes.slice(),
    updatedAt: new Date().toISOString()
  };
}

function builtinConfig() {
  const algo = parseAlgorithm(BUILTIN.algorithm);
  return {
    source: 'builtin',
    algorithm: algo,
    keyBytes: decodeSecret(BUILTIN.key, algo.bits / 8),
    ivBytes: decodeSecret(BUILTIN.iv, 16),
    keyFingerprint: BUILTIN.key + '|' + BUILTIN.iv + '|' + algo.label,
    version: BUILTIN.version,
    manifestId: '',
    sourceUrl: '',
    hosts: BUILTIN.hosts.slice(),
    suffixes: BUILTIN.suffixes.slice(),
    updatedAt: ''
  };
}

async function fetchWithTimeout(url, init) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, Object.assign({}, init, {signal: controller.signal}));
  } finally {
    clearTimeout(timer);
  }
}

function manifestCacheKey(origin) {
  return new Request(origin + '/__hg_manifest_cache');
}

async function readCachedManifest(origin) {
  try {
    if (typeof caches === 'undefined' || !caches.default) return null;
    const hit = await caches.default.match(manifestCacheKey(origin));
    if (!hit) return null;
    const fetchedAt = Number(hit.headers.get('x-hg-fetched-at') || 0);
    if (!fetchedAt || Date.now() - fetchedAt > CONFIG_TTL_MS) return null;
    const json = await hit.json();
    return {json, fetchedAt};
  } catch (_) { return null; }
}

async function writeCachedManifest(origin, jsonText) {
  try {
    if (typeof caches === 'undefined' || !caches.default) return;
    await caches.default.put(manifestCacheKey(origin), new Response(jsonText, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600',
        'x-hg-fetched-at': String(Date.now())
      }
    }));
  } catch (_) {}
}

async function loadConfig(env, origin, forceRefresh) {
  const now = Date.now();
  if (!forceRefresh && memoryConfig && now - memoryConfig.fetchedAt < CONFIG_TTL_MS) {
    return memoryConfig.config;
  }
  if (!forceRefresh && configPromise) return configPromise;

  const task = (async () => {
    if (!forceRefresh) {
      const cached = await readCachedManifest(origin);
      if (cached) {
        memorySource = {json: cached.json, sourceUrl: 'cache-api', fetchedAt: cached.fetchedAt};
        const cfg = configFromManifest(cached.json, 'cache-api');
        if (cfg) {
          cfg.updatedAt = new Date(cached.fetchedAt).toISOString();
          memoryConfig = {config: cfg, fetchedAt: cached.fetchedAt};
          return cfg;
        }
      }
    }
    const urls = [];
    if (env && env.HG_MANIFEST_URL) urls.push(String(env.HG_MANIFEST_URL));
    for (const u of MANIFEST_URLS) if (!urls.includes(u)) urls.push(u);
    let lastError = '';
    for (const url of urls) {
      try {
        // forceRefresh 时加时间戳绕过 CDN 边缘缓存，拿刚发布的版本
        const fetchUrl = forceRefresh ? url + (url.includes('?') ? '&' : '?') + '_=' + Date.now() : url;
        const resp = await fetchWithTimeout(fetchUrl, {
          headers: {'User-Agent': 'huangguo-img-worker', Accept: 'application/json'}
        });
        if (!resp.ok) { lastError = url + ' -> HTTP ' + resp.status; continue; }
        const text = await resp.text();
        const parsedJson = JSON.parse(text);
        memorySource = {json: parsedJson, sourceUrl: url, fetchedAt: Date.now()};
        const cfg = configFromManifest(parsedJson, url);
        if (!cfg) { lastError = url + ' -> manifest 无可用 imageDecrypt'; continue; }
        memoryConfig = {config: cfg, fetchedAt: Date.now()};
        lastFetchError = '';
        await writeCachedManifest(origin, text);
        return cfg;
      } catch (e) {
        lastError = url + ' -> ' + (e && e.message || e);
      }
    }
    lastFetchError = lastError;
    // 拉取失败：有旧的动态配置先用旧的，否则回落内置
    if (memoryConfig && memoryConfig.config.source === 'dynamic') return memoryConfig.config;
    const cfg = builtinConfig();
    memoryConfig = {config: cfg, fetchedAt: Date.now()};
    return cfg;
  })();

  if (!forceRefresh) {
    configPromise = task.finally(() => { configPromise = null; });
    return configPromise;
  }
  return task;
}

// 图片 CDN 域名轮换发现：站点首页 #crypto-image-config 里声明 cdn.webp 的
// base/hosts（源 code 同款机制），白名单未命中时拉一次合并进当前配置。
async function discoverImageHosts(config) {
  const origins = config.hosts
    .filter(h => !h.endsWith('.hfdqcn.cn') && h !== 'pic.hfdqcn.cn')
    .map(h => 'https://' + h);
  if (!origins.length) origins.push('https://huangguoai.com');
  for (const origin of origins) {
    try {
      const resp = await fetchWithTimeout(origin + '/', {
        headers: {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'}
      });
      if (!resp.ok) continue;
      const html = await resp.text();
      const m = html.match(/<script[^>]*id=["']crypto-image-config["'][^>]*>([\s\S]*?)<\/script>/i);
      if (!m) continue;
      const cfg = JSON.parse(m[1]);
      const w = cfg && cfg.cdn && cfg.cdn.webp;
      if (!w || w.enabled !== true || !Array.isArray(w.hosts)) continue;
      const found = new Set(config.hosts);
      for (const h of w.hosts) { const host = hostOf(h); if (host) found.add(host); }
      const baseHost = hostOf(w.base);
      if (baseHost) found.add(baseHost);
      if (cfg.cdnDomain) { const host = hostOf(cfg.cdnDomain); if (host) found.add(host); }
      config.hosts = [...found];
      return true;
    } catch (_) {}
  }
  return false;
}

async function tryDecrypt(config, cipher) {
  const key = await crypto.subtle.importKey(
    'raw', config.keyBytes, {name: config.algorithm.name}, false, ['decrypt']);
  const params = config.algorithm.mode === 'ctr'
    ? {name: 'AES-CTR', counter: config.ivBytes, length: 128}
    : {name: config.algorithm.name, iv: config.ivBytes};
  const plain = await crypto.subtle.decrypt(params, key, cipher);
  const bytes = new Uint8Array(plain);
  const type = sniffType(bytes);
  return type ? {plain, type} : null;
}

async function handleImg(request, env, url) {
  const token = env && env.IMG_TOKEN ? String(env.IMG_TOKEN) : '';
  if (token && url.searchParams.get('token') !== token) {
    return textResponse('unauthorized: token 不对或未带 token', 401);
  }
  // 抖阴封面（.bnc AES-128-ECB）由合并 Worker 的抖阴段处理；
  // 独立封面 Worker 无该段时 typeof 守卫跳过，仍只解黄果封面。
  if (url.searchParams.get('src') === 'douyin' && typeof handleDyImg === 'function') {
    return handleDyImg(request, env, url);
  }
  const target = url.searchParams.get('url') || '';
  let targetUrl;
  try { targetUrl = new URL(target); } catch (_) {
    return textResponse('bad request: url 参数缺失或不合法', 400);
  }
  if (targetUrl.protocol !== 'https:') {
    return textResponse('forbidden: 只允许 https 图片地址', 403);
  }

  let config = await loadConfig(env, url.origin, false);
  const hostAllowed = (cfg) => {
    const host = targetUrl.hostname.toLowerCase();
    return cfg.hosts.includes(host) || cfg.suffixes.some(s => host.endsWith(s));
  };
  if (!hostAllowed(config)) {
    // 可能是 CDN 域名刚轮换、本地配置还是旧的：强制刷新 manifest 再判一次，
    // 仍未命中则去站点首页 crypto-image-config 发现当前图片 CDN 域名
    config = await loadConfig(env, url.origin, true);
    if (!hostAllowed(config)) await discoverImageHosts(config);
    if (!hostAllowed(config)) {
      return textResponse('forbidden: 只允许黄果图片 CDN 域名（' + targetUrl.hostname + ' 不在白名单）', 403);
    }
  }

  // 缓存键去掉 auth_key 等查询参数，同一封面只解密一次
  let cache = null, cacheKey = null;
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      cache = caches.default;
      cacheKey = new Request(url.origin + '/img' + targetUrl.pathname);
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    }
  } catch (_) { cache = null; }

  const upstream = await fetchWithTimeout(targetUrl.toString(), {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'Referer': 'https://huangguoai.com/'
    }
  });
  if (!upstream.ok) return textResponse('upstream ' + upstream.status, 502);
  const cipher = await upstream.arrayBuffer();
  if (!cipher.byteLength) return textResponse('upstream 返回空内容', 502);
  if (config.algorithm.mode === 'cbc' && cipher.byteLength % 16 !== 0) {
    return textResponse('upstream 不是加密图片（长度异常）', 502);
  }

  let result = null;
  try { result = await tryDecrypt(config, cipher); } catch (_) { result = null; }
  if (!result) {
    // 解密失败：可能密钥刚轮换而本地缓存还是旧的，强制刷新 manifest 再试一次
    const fresh = await loadConfig(env, url.origin, true);
    if (fresh.keyFingerprint !== config.keyFingerprint) {
      config = fresh;
      try { result = await tryDecrypt(config, cipher); } catch (_) { result = null; }
    }
  }
  if (!result) {
    return textResponse(
      'decrypt failed: 解密失败（当前密钥来源 ' + config.source +
      (config.version ? '，manifest 版本 ' + config.version : '') +
      '，已尝试刷新 manifest）', 502);
  }

  const response = new Response(result.plain, {
    headers: {
      'Content-Type': result.type,
      'Content-Length': String(result.plain.byteLength),
      'Cache-Control': 'public, max-age=604800, immutable',
      'Access-Control-Allow-Origin': '*',
      'x-hg-key-source': config.source
    }
  });
  if (cache && cacheKey) {
    try { await cache.put(cacheKey, response.clone()); } catch (_) {}
  }
  return response;
}

// ==================== /widget.js 动态模块生成 ====================
// 模板为 Rex 模块 huangguo.js 参数化版；生成时从最新 hg.json 提取
// manifest（版本/origin/分类）与源 code 常量（协议/scope/端点/公开头）注入。
// 提取不到的字段回落内置默认值并在 /health 的 widget.extraction.missing 标注。
// 无存储设计：源 JSON 只用内存 + Cache API 缓存（同封面配置），不需 D1/KV。
const MODULE_TEMPLATE = "var WidgetMetadata = {\n  id: 'huangguo.makka', title: '黄果糖心抖阴短剧', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖',\n  version: '__HG_VERSION__', requiredVersion: '0.0.7',\n  contentType: 'shortDrama', continuousPlay: true,\n  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_huangguo.png',\n  description: '黄果+糖心+抖阴三大类（黄果源 __HG_SRC_VERSION__ / 糖心源 __TX_SRC_VERSION__ / 抖阴源 __DY_SRC_VERSION__，由 Worker 动态生成）：黄果短剧、漫剧、原创与吃瓜视频，糖心Vlog频道、标签与演员主页，抖阴分类、黑料与标签；推荐、分类、按标签筛选、榜单、专题、吃瓜、黑料、演员与三源搜索，详情选集连播。黄果、糖心、抖阴免账号可看；填写黄果账号密码可同步黄果登录态。',\n  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,\n  globalParams: [\n    {name: 'username', title: '黄果账号（可选）', type: 'input', value: '', description: '黄果免账号可看；填写后自动登录同步收藏/历史等账号状态。'},\n    {name: 'password', title: '黄果密码（可选）', type: 'input', value: ''},\n  ],\n  modules: [\n    {id: 'huangguo', title: '黄果', functionName: 'loadHuangguoBoard', cacheDuration: 300, params: [\n      {name: 'board', title: '板块', type: 'enumeration', value: 'home', enumOptions: [\n        {title: '推荐', value: 'home'}, {title: '分类', value: 'category'},\n        {title: '按标签筛选', value: 'tags'}, {title: '榜单', value: 'rankings'},\n        {title: '专题', value: 'topics'}, {title: '吃瓜', value: 'chigua'}]},\n      {name: 'hgSort', title: '排序', type: 'enumeration', value: 'recommend', belongTo: {paramName: 'board', value: ['home']}, enumOptions: [\n        {title: '推荐', value: 'recommend'}, {title: '最新', value: 'newest'}, {title: '热门', value: 'hot'}]},\n      {name: 'hgCate', title: '分类', type: 'enumeration', value: '__HG_CATE_DEFAULT__', belongTo: {paramName: 'board', value: ['category']}, enumOptions: __HG_CATEGORIES__},\n      {name: 'hgCateSort', title: '排序', type: 'enumeration', value: 'latest', belongTo: {paramName: 'board', value: ['category']}, enumOptions: [\n        {title: '最新', value: 'latest'}, {title: '热门', value: 'hot'},\n        {title: '随机', value: 'random'}]},\n      {name: 'hgTag', title: '标签', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['tags']}, description: '默认全部剧集，选标签后只看该标签', enumOptions: [\n        {title: '全部标签', value: ''}]},\n      {name: 'hgTagSort', title: '排序', type: 'enumeration', value: 'latest', belongTo: {paramName: 'board', value: ['tags']}, enumOptions: [\n        {title: '最新', value: 'latest'}, {title: '热门', value: 'hot'}]},\n      {name: 'hgKind', title: '榜单', type: 'enumeration', value: 'hot', belongTo: {paramName: 'board', value: ['rankings']}, enumOptions: [\n        {title: '热播榜', value: 'hot'}, {title: '推荐榜', value: 'recommend'}, {title: '潜力榜', value: 'potential'}]},\n      {name: 'topic', title: '专题', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['topics']}, enumOptions: [\n        {title: '全部专题', value: ''}]},\n      {name: 'postCate', title: '分类', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['chigua']}, enumOptions: __HG_POST_CATEGORIES__},\n      {name: 'postSort', title: '排序', type: 'enumeration', value: 'latest', belongTo: {paramName: 'board', value: ['chigua']}, enumOptions: [\n        {title: '最新', value: 'latest'}, {title: '热门', value: 'hot'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'tangxin', title: '糖心', functionName: 'loadTangxinBoard', cacheDuration: 300, params: [\n      {name: 'board', title: '板块', type: 'enumeration', value: 'home', enumOptions: [\n        {title: '推荐', value: 'home'}, {title: '分类', value: 'category'},\n        {title: '按标签筛选', value: 'tags'}, {title: '榜单', value: 'rankings'},\n        {title: '演员', value: 'actors'}]},\n      {name: 'txSort', title: '排序', type: 'enumeration', value: 'featured', belongTo: {paramName: 'board', value: ['home']}, enumOptions: [\n        {title: '首页精选', value: 'featured'}, {title: '最新上架', value: 'latest'}]},\n      {name: 'txCate', title: '频道', type: 'enumeration', value: 'latest', belongTo: {paramName: 'board', value: ['category']}, enumOptions: (typeof __TX_CHANNELS__!=='undefined'?__TX_CHANNELS__:[{title:'最新上架',value:'latest'}])},\n      {name: 'txTag', title: '标签', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['tags']}, description: '默认全部视频，选标签后只看该标签', enumOptions: (typeof __TX_TAGS__!=='undefined'?__TX_TAGS__:[{title:'全部标签',value:''}])},\n      {name: 'txKind', title: '榜单', type: 'enumeration', value: 'hot', belongTo: {paramName: 'board', value: ['rankings']}, enumOptions: [\n        {title: '站内热门', value: 'hot'}, {title: '首页精选', value: 'recommend'}, {title: '最新上架', value: 'potential'}]},\n      {name: 'txActor', title: '演员', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['actors']}, description: '默认全部演员最新上架，选演员后只看该演员作品', enumOptions: (typeof __TX_ACTORS__!=='undefined'?__TX_ACTORS__:[{title:'全部演员',value:''}])},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'douyin', title: '抖阴', functionName: 'loadDouyinBoard', cacheDuration: 300, params: [\n      {name: 'board', title: '板块', type: 'enumeration', value: 'home', enumOptions: [\n        {title: '推荐', value: 'home'}, {title: '分类', value: 'category'},\n        {title: '黑料', value: 'scandal'}, {title: '按标签筛选', value: 'tags'},\n        {title: '榜单', value: 'rankings'}]},\n      {name: 'dySort', title: '排序', type: 'enumeration', value: 'recommend', belongTo: {paramName: 'board', value: ['home']}, enumOptions: [\n        {title: '推荐流', value: 'recommend'}, {title: '最新上架', value: 'latest'}]},\n      {name: 'dyCate', title: '分类', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['category']}, description: '默认全部分类最新上架，选分类后只看该分类', enumOptions: (typeof __DY_CATEGORIES__!=='undefined'?__DY_CATEGORIES__:[{title:'全部',value:''}])},\n      {name: 'dyScandal', title: '黑料分类', type: 'enumeration', value: 'scandal_all', belongTo: {paramName: 'board', value: ['scandal']}, enumOptions: (typeof __DY_SCANDAL__!=='undefined'?__DY_SCANDAL__:[{title:'全部黑料',value:'scandal_all'}])},\n      {name: 'dyTag', title: '标签', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['tags']}, description: '默认全部视频，选标签后只看该标签', enumOptions: (typeof __DY_TAGS__!=='undefined'?__DY_TAGS__:[{title:'全部标签',value:''}])},\n      {name: 'dyKind', title: '榜单', type: 'enumeration', value: 'recommend', belongTo: {paramName: 'board', value: ['rankings']}, enumOptions: [\n        {title: '推荐榜', value: 'recommend'}, {title: '最新榜', value: 'latest'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'loadResource', title: '播放线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}\n  ],\n  search: {id: 'search', title: '搜索黄果糖心抖阴', functionName: 'search', params: [\n    {name: 'keyword', title: '关键词', type: 'input'},\n    {name: 'source', title: '来源', type: 'enumeration', value: 'all', enumOptions: [\n      {title: '全部', value: 'all'}, {title: '黄果', value: 'huangguo'}, {title: '糖心', value: 'tangxin'},\n      {title: '抖阴', value: 'douyin'}]},\n    {name: 'page', title: '页码', type: 'page'}]}\n};\n\n// 黄果源协议 dx150-edge-v1：public scope 匿名 JSON 快路径；\n// dynamic/playback/user scope 走 ECDH P-256 + HKDF-SHA256 + AES-256-GCM 加密信封。\nconst HG_CFG = __HG_CFG_JSON__;\nconst PROTOCOL = HG_CFG.protocol;\nconst DEFAULT_ORIGIN = HG_CFG.origin;\nconst UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';\nconst CFG_KEY = 'huangguo.config';\nconst TOKEN_KEY = 'huangguo.token';\nconst sessions = {};\n\nfunction clean(v) { return String(v == null ? '' : v).trim(); }\nfunction positive(v) { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }\nfunction pageOf(params) { return Math.max(1, positive(params && params.page) || 1); }\n\nfunction rememberConfig(params) {\n  if (!params || typeof params !== 'object') return;\n  const cfg = {};\n  for (const k of ['username', 'password']) {\n    if (typeof params[k] === 'string' && params[k]) cfg[k] = params[k];\n  }\n  if (!Object.keys(cfg).length) return;\n  try {\n    const old = JSON.parse(Widget.storage.get(CFG_KEY) || '{}');\n    Widget.storage.set(CFG_KEY, JSON.stringify(Object.assign(old, cfg)));\n  } catch (_) {}\n}\nfunction config(params) {\n  rememberConfig(params);\n  let stored = {};\n  try { stored = JSON.parse(Widget.storage.get(CFG_KEY) || '{}'); } catch (_) {}\n  const merged = Object.assign({}, stored, params || {});\n  let origin = DEFAULT_ORIGIN;\n  if (!/^https?:\\/\\//i.test(origin)) origin = 'https://' + origin;\n  let imgWorker = clean(HG_CFG.imgWorker);\n  if (imgWorker && !/^https?:\\/\\//i.test(imgWorker)) imgWorker = 'https://' + imgWorker;\n  return {origin: origin.replace(/\\/+$/, ''), username: clean(merged.username),\n    password: String(merged.password || ''),\n    imgWorker: imgWorker.replace(/\\/+$/, ''),\n    imgToken: clean(HG_CFG.imgToken)};\n}\nfunction storedToken() {\n  try { return clean(Widget.storage.get(TOKEN_KEY)); } catch (_) { return ''; }\n}\n\n// ---- bytes / base64 / utf8 ----\nconst B64C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';\nfunction bytesToB64(bytes, urlSafe) {\n  let out = '';\n  for (let i = 0; i < bytes.length; i += 3) {\n    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;\n    const n = (a << 16) | (b << 8) | c;\n    out += B64C[(n >> 18) & 63] + B64C[(n >> 12) & 63] +\n      (i + 1 < bytes.length ? B64C[(n >> 6) & 63] : '=') +\n      (i + 2 < bytes.length ? B64C[n & 63] : '=');\n  }\n  return urlSafe ? out.replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '') : out;\n}\nfunction b64ToBytes(text) {\n  const s = String(text || '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');\n  const out = [];\n  let buf = 0, bits = 0;\n  for (const ch of s) {\n    const v = B64C.indexOf(ch);\n    if (v < 0) continue;\n    buf = (buf << 6) | v; bits += 6;\n    if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); }\n  }\n  return new Uint8Array(out);\n}\nfunction utf8Bytes(text) {\n  const encoded = encodeURIComponent(String(text));\n  const out = [];\n  for (let i = 0; i < encoded.length; i++) {\n    if (encoded[i] === '%') { out.push(parseInt(encoded.slice(i + 1, i + 3), 16)); i += 2; }\n    else out.push(encoded.charCodeAt(i));\n  }\n  return new Uint8Array(out);\n}\nfunction bytesToUtf8(bytes) {\n  let encoded = '';\n  for (const b of bytes) encoded += '%' + ('0' + b.toString(16)).slice(-2);\n  try { return decodeURIComponent(encoded); } catch (_) { return ''; }\n}\nfunction randomBytes32() {\n  const out = new Uint8Array(32);\n  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : null;\n  if (c && typeof c.getRandomValues === 'function') { c.getRandomValues(out); return out; }\n  for (let i = 0; i < 32; i++) out[i] = Math.floor(Math.random() * 256);\n  return out;\n}\n\n// ---- HTTP ----\nasync function postJson(url, body, headers) {\n  let response;\n  try {\n    response = await Widget.http.request({\n      method: 'POST', url, timeout: 20,\n      headers: Object.assign({'Content-Type': 'application/json', Accept: 'application/json',\n        'User-Agent': UA}, headers || {}),\n      data: JSON.stringify(body)\n    });\n  } catch (error) {\n    throw Error('[黄果短剧] 请求失败：' + (clean(error && error.message) || '网络错误'));\n  }\n  let data = response && response.data;\n  if (typeof data === 'string') {\n    try { data = JSON.parse(data); } catch (_) { throw Error('[黄果短剧] 接口未返回 JSON'); }\n  }\n  return data;\n}\nfunction unwrap(body) {\n  if (body && typeof body === 'object' && Number(body.status) === 1) return body.data;\n  const msg = body && (body.msg || body.message || body.error);\n  throw Error('[黄果短剧] ' + (clean(msg) || '接口返回失败'));\n}\nfunction sortQuery(path) {\n  const idx = path.indexOf('?');\n  if (idx < 0) return path;\n  const pairs = path.slice(idx + 1).split('&').filter(Boolean)\n    .sort((a, b) => (a.split('=')[0] < b.split('=')[0] ? -1 : 1));\n  return path.slice(0, idx) + '?' + pairs.join('&');\n}\nasync function publicCall(cfg, path) {\n  const body = await postJson(cfg.origin + '/api/' + HG_CFG.scopes.public + '/request',\n    {method: 'GET', path: sortQuery(path), body: '', content_type: ''},\n    {[HG_CFG.publicHeader]: '1', Referer: cfg.origin + '/'});\n  return unwrap(body);\n}\n\nasync function handshake(cfg, scope) {\n  const p256 = HgCrypto.p256;\n  let priv = randomBytes32();\n  while (!p256.utils.isValidSecretKey(priv)) priv = randomBytes32();\n  const pub = p256.getPublicKey(priv, false);\n  const h = await postJson(cfg.origin + '/api/' + scope + '/request',\n    {v: 1, type: 'hello', client_pub: bytesToB64(pub, true)}, {Referer: cfg.origin + '/'});\n  if (!h || h.v !== 1 || h.type !== 'hello' || !h.server_pub || !h.salt) {\n    throw Error('[黄果短剧] 加密握手失败');\n  }\n  const shared = p256.getSharedSecret(priv, b64ToBytes(h.server_pub)).slice(1);\n  const info = PROTOCOL + '\\n' + scope + '\\n' + h.site + '\\n' + h.kid + '\\n' + h.sid;\n  const salt = b64ToBytes(h.salt);\n  const sess = {\n    info, kid: h.kid, sid: h.sid, seq: 0,\n    reqKey: HgCrypto.hkdf(HgCrypto.sha256, shared, salt, utf8Bytes(info + '\\nreq'), 32),\n    resKey: HgCrypto.hkdf(HgCrypto.sha256, shared, salt, utf8Bytes(info + '\\nres'), 32),\n    offset: Number(h.server_time || 0) - Math.floor(Date.now() / 1000),\n    expiresAt: Math.floor(Date.now() / 1000) + Math.max(30, Number(h.expires_at || 0) - Number(h.server_time || 0))\n  };\n  sessions[scope] = sess;\n  return sess;\n}\nasync function encryptedCall(cfg, scope, method, path, bodyObj, useAuth, retry) {\n  let sess = sessions[scope];\n  if (!sess || sess.expiresAt < Math.floor(Date.now() / 1000) + 8 || sess.seq >= 16000) {\n    sess = await handshake(cfg, scope);\n  }\n  const seq = ++sess.seq;\n  const ts = Math.floor(Date.now() / 1000) + sess.offset;\n  const hasBody = bodyObj !== undefined && bodyObj !== null;\n  const envelope = {method, path,\n    body: hasBody ? bytesToB64(utf8Bytes(JSON.stringify(bodyObj))) : '',\n    content_type: hasBody ? 'application/json' : ''};\n  const packet = {request: envelope};\n  const token = useAuth ? storedToken() : '';\n  if (token) packet.authorization = 'Bearer ' + token;\n  const nonce = new Uint8Array(12);\n  nonce[8] = (seq >>> 24) & 255; nonce[9] = (seq >>> 16) & 255;\n  nonce[10] = (seq >>> 8) & 255; nonce[11] = seq & 255;\n  const ct = HgCrypto.gcm(sess.reqKey, nonce, utf8Bytes(sess.info + '\\nreq\\n' + seq + '\\n' + ts))\n    .encrypt(utf8Bytes(JSON.stringify(packet)));\n  let resEnv;\n  try {\n    resEnv = await postJson(cfg.origin + '/api/' + scope + '/request',\n      {v: 1, type: 'call', kid: sess.kid, sid: sess.sid, seq, ts, ciphertext: bytesToB64(ct, true)},\n      {Referer: cfg.origin + '/'});\n  } catch (error) {\n    if (!retry) { delete sessions[scope]; return encryptedCall(cfg, scope, method, path, bodyObj, useAuth, true); }\n    throw error;\n  }\n  if (!resEnv || resEnv.error || resEnv.type !== 'result' || resEnv.seq !== seq) {\n    if (!retry) { delete sessions[scope]; return encryptedCall(cfg, scope, method, path, bodyObj, useAuth, true); }\n    throw Error('[黄果短剧] 加密接口错误：' + clean(resEnv && resEnv.error));\n  }\n  const plain = HgCrypto.gcm(sess.resKey, nonce, utf8Bytes(sess.info + '\\nres\\n' + seq + '\\n' + ts))\n    .decrypt(b64ToBytes(resEnv.ciphertext));\n  const inner = JSON.parse(bytesToUtf8(plain));\n  const text = inner.body ? bytesToUtf8(b64ToBytes(inner.body)) : '';\n  if (Number(inner.status) === 401) throw Error('[黄果短剧] 登录已失效，请检查账号密码');\n  let parsed = null;\n  try { parsed = text ? JSON.parse(text) : null; } catch (_) {}\n  return unwrap(parsed);\n}\n\nlet loginPromise = null;\nasync function ensureLogin(cfg) {\n  if (storedToken() || !cfg.username || !cfg.password) return;\n  if (!loginPromise) {\n    loginPromise = (async () => {\n      const data = await encryptedCall(cfg, HG_CFG.scopes.user, 'POST', HG_CFG.endpoints.login,\n        {username: cfg.username, password: cfg.password}, false);\n      const token = clean(data && (data.token || data.access_token));\n      if (token) { try { Widget.storage.set(TOKEN_KEY, token); } catch (_) {} }\n    })().catch(() => {}).finally(() => { loginPromise = null; });\n  }\n  await loginPromise;\n}\n\n// ---- 条目映射 ----\nfunction detailLink(id) { return 'huangguo:detail:' + id; }\nfunction playLink(id, ep) { return 'huangguo:play:' + id + ':' + ep; }\nfunction coverUrl(cfg, rawCover) {\n  const cover = clean(rawCover);\n  if (!cfg || !cfg.imgWorker || !/^https?:\\/\\//i.test(cover)) return '';\n  return cfg.imgWorker + '/img?url=' + encodeURIComponent(cover) +\n    (cfg.imgToken ? '&token=' + encodeURIComponent(cfg.imgToken) : '');\n}\nfunction cardItem(cfg, raw, rankPrefix) {\n  const id = positive(raw && (raw.id || raw.video_id));\n  if (!id || !clean(raw.title)) return null;\n  const eps = positive(raw.episode_count || raw.total_episodes);\n  const parts = [];\n  if (rankPrefix) parts.push(rankPrefix);\n  if (clean(raw.cate_name)) parts.push(clean(raw.cate_name));\n  if (eps) parts.push('共' + eps + '集');\n  if (raw.is_finished) parts.push('已完结');\n  else if (eps) parts.push('连载中');\n  if (Number(raw.score) > 0) parts.push('评分 ' + raw.score);\n  const tags = Array.isArray(raw.tags) ? raw.tags.filter(Boolean) : [];\n  const item = {\n    id: detailLink(id), link: detailLink(id), type: 'url', mediaType: 'tv',\n    title: clean(raw.title), subtitle: parts.join(' · '),\n    description: clean(raw.description),\n    coverRatio: 0.75,\n    genreTitle: tags.join(' / '),\n    genreItems: tags.map(t => ({id: String(t), title: String(t)})),\n    durationText: eps ? '共' + eps + '集' : '', episodeText: eps ? '共' + eps + '集' : ''\n  };\n  // 封面为 AES-128-CBC 加密图，Rex 无法解密；填了封面解密 Worker 才下发封面。\n  const poster = coverUrl(cfg, raw.cover);\n  if (poster) { item.posterPath = poster; item.coverUrl = poster; }\n  const author = raw.author && clean(raw.author.name);\n  if (author) item.peoples = [{name: author, role: '作者'}];\n  const created = clean(raw.created_at).slice(0, 10);\n  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(created) && created <= new Date().toISOString().slice(0, 10)) {\n    item.releaseDate = created;\n  }\n  return item;\n}\nfunction cardList(cfg, data) {\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map(raw => cardItem(cfg, raw)).filter(Boolean);\n}\n\nasync function loadHuangguoHome(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const sort = clean(params && params.sort);\n  let path = HG_CFG.endpoints.videos + '?page=' + page + '&size=24';\n  if (sort === 'newest') path += '&sort=new';\n  else if (sort === 'hot') path += '&sort=hot';\n  return cardList(cfg, await publicCall(cfg, path));\n}\nasync function loadHuangguoCategory(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const cate = clean(params && params.cate) || 'ai-duanju';\n  const sortValue = clean(params && params.sort);\n  const sort = sortValue === 'hot' ? '&sort=hot'\n    : sortValue === 'random' ? '&sort=random' : '';\n  const originalCate = cate === 'original-manju' ? 'ai-manju'\n    : cate === 'original-duanju' ? 'ai-duanju' : '';\n  const path = cate === 'original'\n    ? HG_CFG.endpoints.videos + '?is_original=1&page=' + page + '&size=24' + sort\n    : originalCate\n      ? HG_CFG.endpoints.category + '/' + originalCate + '?is_original=1&page=' + page + '&size=24' + sort\n      : HG_CFG.endpoints.category + '/' + encodeURIComponent(cate) + '?page=' + page + '&size=24' + sort;\n  // 随机排序源走 dynamic 加密 scope，public 快路径会 400\n  const data = sortValue === 'random'\n    ? await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET', path, null, false)\n    : await publicCall(cfg, path);\n  return cardList(cfg, data);\n}\nasync function loadHuangguoRankings(params) {\n  const cfg = config(params);\n  const kind = ['hot', 'recommend', 'potential'].includes(clean(params && params.kind))\n    ? clean(params.kind) : 'hot';\n  const data = await publicCall(cfg, HG_CFG.endpoints.ranks + '/' + kind);\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map((raw, i) => cardItem(cfg, raw, '第' + (positive(raw.rank) || i + 1) + '名')).filter(Boolean);\n}\nasync function loadTopics(params) {\n  // 专题是分类不是剧：只走筛选参数出专题内剧集列表，不出专题卡\n  // （专题卡点开会被宿主当成一部剧详情，无播放源）。\n  const cfg = config(params);\n  const page = pageOf(params);\n  let topic = clean(params && params.topic);\n  if (!topic) {\n    // 参数清单注入失败时的兜底：现拉专题列表，默认第一个专题\n    const data = await publicCall(cfg, HG_CFG.endpoints.topics + '?size=100');\n    const items = data && Array.isArray(data.items) ? data.items : [];\n    const first = items.find(t => clean(t.slug));\n    if (!first) return [];\n    topic = clean(first.slug);\n  }\n  const data = await publicCall(cfg,\n    HG_CFG.endpoints.topics + '/' + encodeURIComponent(topic) + '?page=' + page + '&size=24');\n  return cardList(cfg, data && data.videos);\n}\nasync function loadHuangguoTags(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const tagCate = clean(params && params.tagCate);\n  // 只读当前标签组的参数：belongTo 隐藏的其他组旧值仍会传入，不能误用\n  const tag = clean(params && params.tag) ||\n    (tagCate ? clean(params && params['tag_' + tagCate]) : '');\n  const sort = clean(params && params.sort) === 'hot' ? 'hot' : 'latest';\n  if (tag) {\n    const data = await publicCall(cfg,\n      HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(tag) + '?page=' + page + '&size=24&sort=' + sort);\n    return cardList(cfg, data);\n  }\n  // 全部标签 = 不筛选，出全部剧集列表；不出标签墙卡\n  // （标签卡点开同样会被宿主当成一部剧详情，无播放源）。\n  let path = HG_CFG.endpoints.videos + '?page=' + page + '&size=24';\n  if (sort === 'hot') path += '&sort=hot';\n  return cardList(cfg, await publicCall(cfg, path));\n}\n// ---- 吃瓜（posts 帖子，只出带视频的，纯图文帖过滤掉）----\n// 列表接口无视频字段/过滤参数（实测），只能逐条 playback 检查 videos 个数；\n// 约两成纯图文，故列表多拉一些再过滤补满一页。检查结果内存缓存。\nconst postVideoCache = new Map();\nasync function postHasVideo(cfg, id) {\n  if (postVideoCache.has(id)) return postVideoCache.get(id);\n  try {\n    const play = await encryptedCall(cfg, 'playback', 'POST',\n      HG_CFG.endpoints.posts + '/' + id + HG_CFG.endpoints.playbackSuffix, {}, true);\n    const has = !!(play && Array.isArray(play.videos) && play.videos.length);\n    postVideoCache.set(id, has);\n    return has;\n  } catch (_) { return null; }\n}\nasync function filterVideoPosts(cfg, items) {\n  const list = (Array.isArray(items) ? items : []).filter(raw => positive(raw && raw.id));\n  if (!list.length) return list;\n  const results = new Array(list.length);\n  results[0] = await postHasVideo(cfg, positive(list[0].id)); // 先单发建会话，再并行\n  for (let i = 1; i < list.length; i += 8) {\n    const batch = list.slice(i, i + 8);\n    const got = await Promise.all(batch.map(raw => postHasVideo(cfg, positive(raw.id))));\n    got.forEach((v, j) => { results[i + j] = v; });\n  }\n  if (results.every(v => v === null)) return list; // 全失败（网络/登录）不误杀整页\n  return list.filter((_, i) => results[i] === true);\n}\nfunction postDetailLink(id) { return 'huangguo:post:' + id; }\nfunction postPlayLink(id, num) { return 'huangguo:postplay:' + id + ':' + num; }\nfunction postCardItem(cfg, raw) {\n  const id = positive(raw && raw.id);\n  if (!id || !clean(raw.title)) return null;\n  const tags = (Array.isArray(raw.tags) ? raw.tags : [])\n    .map(t => clean(t)).filter(t => t && !t.includes('黄果'));\n  const parts = ['吃瓜视频'];\n  if (Number(raw.hot) > 0) parts.push('热度 ' + raw.hot);\n  const item = {\n    id: postDetailLink(id), link: postDetailLink(id), type: 'url', mediaType: 'tv',\n    title: clean(raw.title), subtitle: parts.join(' · '),\n    description: clean(raw.desc),\n    coverRatio: 0.75,\n    genreTitle: tags.join(' / '),\n    genreItems: tags.map(t => ({id: t, title: t}))\n  };\n  const poster = coverUrl(cfg, raw.cover);\n  if (poster) { item.posterPath = poster; item.coverUrl = poster; }\n  const author = raw.author && clean(raw.author.name);\n  if (author) item.peoples = [{name: author, role: '作者'}];\n  const created = clean(raw.created_at).slice(0, 10);\n  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(created) && created <= new Date().toISOString().slice(0, 10)) {\n    item.releaseDate = created;\n  }\n  return item;\n}\nfunction postCardList(cfg, data) {\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map(raw => postCardItem(cfg, raw)).filter(Boolean);\n}\nasync function loadChigua(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const cate = clean(params && params.postCate);\n  const sort = clean(params && params.sort) === 'hot' ? 'hot' : 'latest';\n  const path = cate\n    ? HG_CFG.endpoints.postCategory + '/' + encodeURIComponent(cate) + '?page=' + page + '&size=36&sort=' + sort\n    : HG_CFG.endpoints.posts + '?page=' + page + '&size=36&sort=' + sort;\n  const data = await publicCall(cfg, path);\n  const withVideo = await filterVideoPosts(cfg, data && data.items);\n  return postCardList(cfg, {items: withVideo}).slice(0, 24);\n}\nfunction stripHtml(html) {\n  return clean(String(html || '')\n    .replace(/<img[^>]*>/gi, ' ')\n    .replace(/<[^>]+>/g, ' ')\n    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')\n    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '\"')\n    .replace(/\\s+/g, ' '));\n}\nasync function fetchPostDetail(cfg, id) {\n  await ensureLogin(cfg);\n  const raw = await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET', HG_CFG.endpoints.posts + '/' + id, null, true);\n  const item = postCardItem(cfg, Object.assign({}, raw, {id}));\n  if (!item) throw Error('[黄果短剧] 吃瓜详情为空');\n  const text = clean(raw.desc) || stripHtml(raw.content);\n  if (text) item.description = text.length > 600 ? text.slice(0, 600) + '…' : text;\n  // 视频个数以 playback 为准：多数 1 个，少数纯图文帖 0 个\n  let videoCount = 1, imageOnly = false;\n  try {\n    const play = await encryptedCall(cfg, 'playback', 'POST',\n      HG_CFG.endpoints.posts + '/' + id + HG_CFG.endpoints.playbackSuffix, {}, true);\n    const videos = play && Array.isArray(play.videos) ? play.videos : [];\n    videoCount = videos.length;\n    imageOnly = videoCount === 0;\n    postVideoCache.set(id, !imageOnly);\n  } catch (_) {}\n  const count = Math.max(1, videoCount);\n  item.episodeItems = Array.from({length: count}, (_, i) => {\n    const num = i + 1;\n    const link = postPlayLink(id, num);\n    return {\n      id: link, link, type: 'url', mediaType: 'tv', episode: num,\n      title: imageOnly ? '图文帖（无视频）' : (count > 1 ? '视频' + num : '正片'),\n      subtitle: imageOnly ? '该帖只有图文，没有视频' : '吃瓜视频',\n      coverRatio: 0.75, posterPath: item.posterPath || '', coverUrl: item.coverUrl || ''\n    };\n  });\n  try {\n    const latest = await publicCall(cfg, HG_CFG.endpoints.posts + '?page=1&size=13&sort=latest');\n    const relRaw = await filterVideoPosts(cfg, latest && latest.items);\n    const rel = postCardList(cfg, {items: relRaw}).filter(entry => entry.link !== item.link).slice(0, 12);\n    if (rel.length) item.relatedItems = rel;\n  } catch (_) {}\n  return item;\n}\n\n// ---- 糖心Vlog（数据走 Worker 的 /tx/* 接口）----\n// 封面/HLS 均为 CDN 直链未加密、免账号；Worker 负责索引/标签/演员云缓存解析。\n// id 是 slug 字符串，全程不转 Number。\nfunction tangxinDetailLink(id) { return 'tangxin:detail:' + id; }\nfunction tangxinPlayLink(id) { return 'tangxin:play:' + id; }\nasync function tangxinCall(cfg, path) {\n  if (!cfg.imgWorker) {\n    throw Error('[糖心Vlog] 未配置 Worker 地址：请通过 Worker 的 /widget.js 导入模块，或在模块参数里填写封面解密 Worker 地址');\n  }\n  const url = cfg.imgWorker + path +\n    (cfg.imgToken ? (path.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(cfg.imgToken) : '');\n  let response;\n  try {\n    response = await Widget.http.request({\n      method: 'GET', url, timeout: 20,\n      headers: {Accept: 'application/json', 'User-Agent': UA}\n    });\n  } catch (error) {\n    throw Error('[糖心Vlog] 请求失败：' + (clean(error && error.message) || '网络错误'));\n  }\n  let data = response && response.data;\n  if (typeof data === 'string') {\n    try { data = JSON.parse(data); } catch (_) { throw Error('[糖心Vlog] 接口未返回 JSON'); }\n  }\n  if (data && clean(data.error)) throw Error('[糖心Vlog] ' + clean(data.error));\n  const status = Number(response && (response.statusCode || response.status || 200));\n  if (status < 200 || status >= 300) throw Error('[糖心Vlog] 接口返回 HTTP ' + status);\n  return data;\n}\nfunction formatDuration(sec) {\n  const n = positive(sec);\n  if (!n) return '';\n  const h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60;\n  const mm = h ? String(m).padStart(2, '0') : String(m);\n  return (h ? h + ':' : '') + mm + ':' + String(s).padStart(2, '0');\n}\nfunction tangxinCardItem(raw, rankPrefix) {\n  const id = clean(raw && raw.id);\n  if (!id || !clean(raw.title)) return null;\n  const parts = [];\n  if (rankPrefix) parts.push(rankPrefix);\n  if (clean(raw.author)) parts.push(clean(raw.author));\n  const dur = formatDuration(raw.duration);\n  if (dur) parts.push(dur);\n  const tags = (Array.isArray(raw.tags) ? raw.tags : [])\n    .map(t => clean(t && typeof t === 'object' ? (t.name || t.title) : t)).filter(Boolean);\n  const item = {\n    id: tangxinDetailLink(id), link: tangxinDetailLink(id), type: 'url', mediaType: 'tv',\n    title: clean(raw.title), subtitle: parts.join(' · '),\n    description: clean(raw.description),\n    coverRatio: 0.75,\n    genreTitle: tags.join(' / '),\n    genreItems: tags.map(t => ({id: t, title: t})),\n    durationText: dur, episodeText: '正片'\n  };\n  const poster = clean(raw.cover);\n  if (/^https?:\\/\\//i.test(poster)) { item.posterPath = poster; item.coverUrl = poster; }\n  if (clean(raw.author)) item.peoples = [{name: clean(raw.author), role: '作者'}];\n  return item;\n}\nfunction tangxinCardList(data, withRank) {\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map((raw, i) => tangxinCardItem(raw,\n    withRank ? '第' + (positive(raw && raw.rank) || i + 1) + '名' : '')).filter(Boolean);\n}\nasync function loadTangxinHome(params) {\n  const cfg = config(params);\n  const sort = clean(params && params.sort) === 'latest' ? 'latest' : 'featured';\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/home?sort=' + sort + '&page=' + pageOf(params)));\n}\nasync function loadTangxinCategory(params) {\n  const cfg = config(params);\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/category?cate=' + encodeURIComponent(clean(params && params.cate) || 'latest') +\n    '&page=' + pageOf(params)));\n}\nasync function loadTangxinTags(params) {\n  const cfg = config(params);\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/tags?tag=' + encodeURIComponent(clean(params && params.tag)) +\n    '&page=' + pageOf(params)));\n}\nasync function loadTangxinRankings(params) {\n  const cfg = config(params);\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/rank?kind=' + encodeURIComponent(clean(params && params.kind) || 'hot') +\n    '&page=' + pageOf(params)), true);\n}\nasync function loadTangxinActors(params) {\n  const cfg = config(params);\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/actors?actor=' + encodeURIComponent(clean(params && params.txActor)) +\n    '&page=' + pageOf(params)));\n}\nasync function fetchTangxinDetail(cfg, id) {\n  const raw = await tangxinCall(cfg, '/tx/detail?id=' + encodeURIComponent(id));\n  if (!raw || typeof raw !== 'object') throw Error('[糖心Vlog] 详情为空');\n  const item = tangxinCardItem(Object.assign({}, raw, {id: clean(raw.id) || id}));\n  if (!item) throw Error('[糖心Vlog] 详情为空');\n  const detailId = clean(raw.id) || id;\n  const link = tangxinPlayLink(detailId);\n  item.episodeItems = [{\n    id: link, link, type: 'url', mediaType: 'tv', episode: 1,\n    title: '正片', subtitle: formatDuration(raw.duration),\n    coverRatio: 0.75, posterPath: item.posterPath || '', coverUrl: item.coverUrl || ''\n  }];\n  const rel = tangxinCardList({items: raw.related})\n    .filter(entry => entry.link !== item.link).slice(0, 12);\n  if (rel.length) item.relatedItems = rel;\n  return item;\n}\nasync function loadTangxinResource(cfg, key) {\n  try {\n    const data = await tangxinCall(cfg, '/tx/play?id=' + encodeURIComponent(key.id));\n    const url = clean(data && data.url);\n    if (!/^https?:\\/\\//i.test(url)) {\n      throw Error('[糖心Vlog] ' + (clean(data && data.error) || '未返回可用播放地址'));\n    }\n    const headers = {'User-Agent': UA, Referer: 'https://tangxinvlog.app/'};\n    return [{\n      name: clean(data.name) || '糖心Vlog · HLS',\n      description: clean(data.description) || '正片 · 糖心Vlog',\n      url, playerType: 'app', customHeaders: headers, headers\n    }];\n  } catch (error) {\n    const message = clean(error && error.message) || '未知错误';\n    return [{\n      name: '⚠ ' + message,\n      description: '播放加载失败，请截图反馈这条错误',\n      url: (cfg.imgWorker || cfg.origin) + '/',\n      customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}\n    }];\n  }\n}\n\n// ---- Worker JSON 接口通用调用（糖心/抖阴数据走 Worker）----\nasync function workerJsonCall(cfg, path, label, postBody) {\n  if (!cfg.imgWorker) {\n    throw Error('[' + label + '] 未配置 Worker 地址：请通过 Worker 的 /widget.js 导入模块，或在模块参数里填写封面解密 Worker 地址');\n  }\n  const url = cfg.imgWorker + path +\n    (cfg.imgToken ? (path.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(cfg.imgToken) : '');\n  let response;\n  try {\n    response = await Widget.http.request({\n      method: postBody ? 'POST' : 'GET', url, timeout: 25,\n      headers: Object.assign({Accept: 'application/json', 'User-Agent': UA},\n        postBody ? {'Content-Type': 'application/json'} : {}),\n      data: postBody ? JSON.stringify(postBody) : undefined\n    });\n  } catch (error) {\n    throw Error('[' + label + '] 请求失败：' + (clean(error && error.message) || '网络错误'));\n  }\n  let data = response && response.data;\n  if (typeof data === 'string') {\n    try { data = JSON.parse(data); } catch (_) { throw Error('[' + label + '] 接口未返回 JSON'); }\n  }\n  const status = Number(response && (response.statusCode || response.status || 200));\n  if (status < 200 || status >= 300) {\n    throw Error('[' + label + '] ' + (clean(data && data.error) || ('接口返回 HTTP ' + status)));\n  }\n  return data;\n}\n\n// ---- 抖阴（数据走 Worker 的 /dy/* 接口）----\n// 免账号，三条 HLS 线路直连；封面为 .bnc 加密图（AES-128-ECB），\n// 经 Worker /img?src=douyin 解密下发（token 注入同黄果封面）。\nfunction douyinDetailLink(id, kind) {\n  return 'douyin:' + (kind === 'post' ? 'post' : 'detail') + ':' + id;\n}\nfunction douyinPlayLink(id, kind, ep) {\n  return 'douyin:' + (kind === 'post' ? 'postplay' : 'play') + ':' + id + ':' + (ep || 1);\n}\nfunction douyinCall(cfg, path) {\n  return workerJsonCall(cfg, path, '抖阴');\n}\nfunction douyinCoverUrl(cfg, rawCover) {\n  const cover = clean(rawCover);\n  if (!/^https?:\\/\\//i.test(cover)) return '';\n  if (/\\.bnc($|\\?)/i.test(cover)) {\n    if (!cfg || !cfg.imgWorker) return '';\n    return cfg.imgWorker + '/img?src=douyin&url=' + encodeURIComponent(cover) +\n      (cfg.imgToken ? '&token=' + encodeURIComponent(cfg.imgToken) : '');\n  }\n  return cover;\n}\nfunction douyinCardItem(cfg, raw, rankPrefix) {\n  const id = clean(raw && raw.id);\n  if (!id || !clean(raw.title)) return null;\n  const kind = clean(raw.kind) === 'post' ? 'post' : 'movie';\n  const parts = [];\n  if (rankPrefix) parts.push(rankPrefix);\n  if (kind === 'post') parts.push('黑料');\n  if (clean(raw.author)) parts.push(clean(raw.author));\n  const dur = formatDuration(raw.duration);\n  if (dur) parts.push(dur);\n  if (kind === 'post' && positive(raw.episode_count) > 1) {\n    parts.push(positive(raw.episode_count) + '个片段');\n  }\n  const tags = (Array.isArray(raw.tags) ? raw.tags : []).filter(Boolean);\n  const item = {\n    id: douyinDetailLink(id, kind), link: douyinDetailLink(id, kind),\n    type: 'url', mediaType: 'tv',\n    title: clean(raw.title), subtitle: parts.join(' · '),\n    description: clean(raw.description),\n    coverRatio: 0.75,\n    genreTitle: tags.join(' / '),\n    genreItems: tags.map(t => ({id: String(t), title: String(t)})),\n    durationText: dur, episodeText: kind === 'post' && positive(raw.episode_count) > 1\n      ? positive(raw.episode_count) + '个片段' : '正片'\n  };\n  const poster = douyinCoverUrl(cfg, raw.cover);\n  if (poster) { item.posterPath = poster; item.coverUrl = poster; }\n  if (clean(raw.author)) item.peoples = [{name: clean(raw.author), role: '作者'}];\n  return item;\n}\nfunction douyinCardList(cfg, data, withRank) {\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map((raw, i) => douyinCardItem(cfg, raw,\n    withRank ? '第' + (positive(raw && raw.rank) || i + 1) + '名' : '')).filter(Boolean);\n}\nasync function loadDouyinHome(params) {\n  const cfg = config(params);\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/home?sort=' + encodeURIComponent(clean(params && params.sort) || 'recommend') +\n    '&page=' + pageOf(params)));\n}\nasync function loadDouyinCategory(params) {\n  const cfg = config(params);\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/category?cate=' + encodeURIComponent(clean(params && params.cate)) +\n    '&page=' + pageOf(params)));\n}\nasync function loadDouyinScandal(params) {\n  const cfg = config(params);\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/scandal?cate=' + encodeURIComponent(clean(params && params.cate) || 'scandal_all') +\n    '&page=' + pageOf(params)));\n}\nasync function loadDouyinTags(params) {\n  const cfg = config(params);\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/tags?tag=' + encodeURIComponent(clean(params && params.tag)) +\n    '&page=' + pageOf(params)));\n}\nasync function loadDouyinRankings(params) {\n  const cfg = config(params);\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/rank?kind=' + encodeURIComponent(clean(params && params.kind) || 'recommend') +\n    '&page=' + pageOf(params)), true);\n}\nasync function fetchDouyinDetail(cfg, id, kind) {\n  const raw = await douyinCall(cfg,\n    '/dy/detail?id=' + encodeURIComponent(id) + '&kind=' + encodeURIComponent(kind));\n  if (!raw || typeof raw !== 'object') throw Error('[抖阴] 详情为空');\n  const item = douyinCardItem(cfg, Object.assign({}, raw,\n    {id: clean(raw.id) || id, kind}));\n  if (!item) throw Error('[抖阴] 详情为空');\n  const detailId = clean(raw.id) || id;\n  const episodes = Array.isArray(raw.episodes) && raw.episodes.length\n    ? raw.episodes : [{ep: 1, title: '正片'}];\n  item.episodeItems = episodes.map((ep, i) => {\n    const num = positive(ep.ep) || i + 1;\n    const link = douyinPlayLink(detailId, kind, num);\n    return {\n      id: link, link, type: 'url', mediaType: 'tv', episode: num,\n      title: clean(ep.title) || '正片',\n      subtitle: formatDuration(raw.duration),\n      coverRatio: 0.75, posterPath: item.posterPath || '', coverUrl: item.coverUrl || ''\n    };\n  });\n  const rel = douyinCardList(cfg, {items: raw.related})\n    .filter(entry => entry.link !== item.link).slice(0, 12);\n  if (rel.length) item.relatedItems = rel;\n  return item;\n}\nasync function loadDouyinResource(cfg, key) {\n  try {\n    const data = await douyinCall(cfg,\n      '/dy/play?id=' + encodeURIComponent(key.id) +\n      '&kind=' + encodeURIComponent(key.kind === 'douyinPostPlay' ? 'post' : 'movie') +\n      '&ep=' + (key.episode || 1));\n    const lines = (data && Array.isArray(data.lines) ? data.lines : [])\n      .filter(line => /^https?:\\/\\//i.test(clean(line && line.url)));\n    if (!lines.length) {\n      throw Error('[抖阴] ' + (clean(data && data.error) || '未返回可用播放地址'));\n    }\n    const headers = {'User-Agent': UA, Referer: 'https://douyin.net/'};\n    return lines.map(line => ({\n      name: clean(line.name) || '抖阴 · HLS',\n      description: '正片 · 抖阴',\n      url: clean(line.url), playerType: 'app',\n      customHeaders: headers, headers\n    }));\n  } catch (error) {\n    const message = clean(error && error.message) || '未知错误';\n    return [{\n      name: '⚠ ' + message,\n      description: '播放加载失败，请截图反馈这条错误',\n      url: (cfg.imgWorker || cfg.origin) + '/',\n      customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}\n    }];\n  }\n}\n\n// ---- omni 路由：最外层三大类子模块，板块参数选板块，筛选 belongTo 跟着板块切换 ----\n// 只读当前板块的参数：belongTo 隐藏的其他板块旧值仍会传入，不能误用。\nasync function loadHuangguoBoard(params) {\n  const board = clean(params && params.board) || 'home';\n  if (board === 'category') {\n    return loadHuangguoCategory(Object.assign({}, params,\n      {cate: clean(params && params.hgCate), sort: clean(params && params.hgCateSort)}));\n  }\n  if (board === 'tags') {\n    return loadHuangguoTags(Object.assign({}, params,\n      {tag: clean(params && params.hgTag), sort: clean(params && params.hgTagSort)}));\n  }\n  if (board === 'rankings') {\n    return loadHuangguoRankings(Object.assign({}, params, {kind: clean(params && params.hgKind)}));\n  }\n  if (board === 'topics') return loadTopics(params);\n  if (board === 'chigua') {\n    return loadChigua(Object.assign({}, params, {sort: clean(params && params.postSort)}));\n  }\n  return loadHuangguoHome(Object.assign({}, params, {sort: clean(params && params.hgSort)}));\n}\nasync function loadTangxinBoard(params) {\n  const board = clean(params && params.board) || 'home';\n  if (board === 'category') {\n    return loadTangxinCategory(Object.assign({}, params, {cate: clean(params && params.txCate)}));\n  }\n  if (board === 'tags') {\n    return loadTangxinTags(Object.assign({}, params, {tag: clean(params && params.txTag)}));\n  }\n  if (board === 'rankings') {\n    return loadTangxinRankings(Object.assign({}, params, {kind: clean(params && params.txKind)}));\n  }\n  if (board === 'actors') return loadTangxinActors(params);\n  return loadTangxinHome(Object.assign({}, params, {sort: clean(params && params.txSort)}));\n}\nasync function loadDouyinBoard(params) {\n  const board = clean(params && params.board) || 'home';\n  if (board === 'category') {\n    return loadDouyinCategory(Object.assign({}, params, {cate: clean(params && params.dyCate)}));\n  }\n  if (board === 'scandal') {\n    return loadDouyinScandal(Object.assign({}, params, {cate: clean(params && params.dyScandal)}));\n  }\n  if (board === 'tags') {\n    return loadDouyinTags(Object.assign({}, params, {tag: clean(params && params.dyTag)}));\n  }\n  if (board === 'rankings') {\n    return loadDouyinRankings(Object.assign({}, params, {kind: clean(params && params.dyKind)}));\n  }\n  return loadDouyinHome(Object.assign({}, params, {sort: clean(params && params.dySort)}));\n}\nasync function searchHuangguo(cfg, keyword, page) {\n  const data = await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET',\n    HG_CFG.endpoints.search + '?q=' + encodeURIComponent(keyword) + '&page=' + page + '&size=24&type=video', null, false);\n  return cardList(cfg, data);\n}\nasync function searchTangxin(cfg, keyword, page) {\n  return tangxinCardList(await tangxinCall(cfg,\n    '/tx/search?q=' + encodeURIComponent(keyword) + '&page=' + page));\n}\nasync function searchDouyin(cfg, keyword, page) {\n  return douyinCardList(cfg, await douyinCall(cfg,\n    '/dy/search?q=' + encodeURIComponent(keyword) + '&page=' + page));\n}\nfunction labelSearchSource(items, source) {\n  items.forEach(item => {\n    item.subtitle = source + (item.subtitle ? ' · ' + item.subtitle : '');\n  });\n  return items;\n}\nasync function search(params) {\n  const cfg = config(params);\n  const keyword = clean(params && params.keyword);\n  if (!keyword) return [];\n  const page = pageOf(params);\n  const source = clean(params && params.source) || 'all';\n  if (source === 'huangguo') return labelSearchSource(await searchHuangguo(cfg, keyword, page), '黄果');\n  if (source === 'tangxin') return labelSearchSource(await searchTangxin(cfg, keyword, page), '糖心');\n  if (source === 'douyin') return labelSearchSource(await searchDouyin(cfg, keyword, page), '抖阴');\n  // 全部：三边并行各查，一边失败不拖垮其他边；标题不加前缀，subtitle 标来源\n  const settle = p => p.then(value => ({ok: true, value}), error => ({ok: false, error}));\n  const results = await Promise.all([\n    settle(searchHuangguo(cfg, keyword, page)),\n    settle(searchTangxin(cfg, keyword, page)),\n    settle(searchDouyin(cfg, keyword, page))\n  ]);\n  if (results.every(r => !r.ok)) throw results[0].error;\n  const labels = ['黄果', '糖心', '抖阴'];\n  return results.reduce((all, r, i) =>\n    all.concat(labelSearchSource(r.ok ? r.value : [], labels[i])), []);\n}\n\nfunction parseLink(value) {\n  const text = clean(value);\n  let m = /^huangguo:detail:(\\d+)$/.exec(text);\n  if (m) return {kind: 'detail', id: Number(m[1])};\n  m = /^huangguo:play:(\\d+):(\\d+)$/.exec(text);\n  if (m) return {kind: 'play', id: Number(m[1]), episode: Number(m[2])};\n  m = /^huangguo:topic:(.+)$/.exec(text);\n  if (m) return {kind: 'topic', slug: m[1]};\n  m = /^huangguo:tag:(.+)$/.exec(text);\n  if (m) return {kind: 'tag', tag: m[1]};\n  m = /^huangguo:post:(\\d+)$/.exec(text);\n  if (m) return {kind: 'post', id: Number(m[1])};\n  m = /^huangguo:postplay:(\\d+):(\\d+)$/.exec(text);\n  if (m) return {kind: 'postplay', id: Number(m[1]), episode: Number(m[2])};\n  // 糖心 id 是 slug 字符串\n  m = /^tangxin:detail:(.+)$/.exec(text);\n  if (m) return {kind: 'tangxinDetail', id: m[1]};\n  m = /^tangxin:play:(.+)$/.exec(text);\n  if (m) return {kind: 'tangxinPlay', id: m[1], episode: 1};\n  // 抖阴 id 是 hex 字符串，黑料帖单独 kind\n  m = /^douyin:detail:(.+)$/.exec(text);\n  if (m) return {kind: 'douyinDetail', id: m[1]};\n  m = /^douyin:play:(.+):(\\d+)$/.exec(text);\n  if (m) return {kind: 'douyinPlay', id: m[1], episode: Number(m[2])};\n  m = /^douyin:post:(.+)$/.exec(text);\n  if (m) return {kind: 'douyinPost', id: m[1]};\n  m = /^douyin:postplay:(.+):(\\d+)$/.exec(text);\n  if (m) return {kind: 'douyinPostPlay', id: m[1], episode: Number(m[2])};\n  return null;\n}\nasync function fetchDetail(cfg, id) {\n  await ensureLogin(cfg);\n  const raw = await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET', HG_CFG.endpoints.videos + '/' + id, null, true);\n  const item = cardItem(cfg, Object.assign({}, raw, {id}));\n  if (!item) throw Error('[黄果短剧] 详情为空');\n  const episodes = Array.isArray(raw.episodes) ? raw.episodes : [];\n  const list = episodes.length ? episodes\n    : Array.from({length: positive(raw.episode_count || raw.total_episodes) || 1},\n        (_, i) => ({ep_num: i + 1, title: '第' + (i + 1) + '集'}));\n  item.episodeItems = list.map((ep, i) => {\n    const num = positive(ep.ep_num) || i + 1;\n    const link = playLink(id, num);\n    const title = clean(ep.title);\n    return {\n      id: link, link, type: 'url', mediaType: 'tv', episode: num,\n      title: title && title.length <= 40 ? title : '第' + num + '集',\n      subtitle: positive(ep.duration) ? Math.round(ep.duration / 60 * 10) / 10 + ' 分钟' : '',\n      coverRatio: 0.75, posterPath: item.posterPath || '', coverUrl: item.coverUrl || ''\n    };\n  });\n  try {\n    const related = await publicCall(cfg, HG_CFG.endpoints.videos + '/' + id + '/related');\n    const rel = cardList(cfg, related).filter(entry => entry.link !== item.link).slice(0, 12);\n    if (rel.length) item.relatedItems = rel;\n  } catch (_) {}\n  return item;\n}\nasync function loadDetail(arg) {\n  const value = typeof arg === 'string' ? arg : (arg && (arg.link || arg.id));\n  const key = parseLink(value);\n  if (!key) throw Error('[黄果短剧] 无法识别的详情链接');\n  const cfg = config(typeof arg === 'object' ? arg : null);\n  if (key.kind === 'tangxinDetail' || key.kind === 'tangxinPlay') {\n    const item = await fetchTangxinDetail(cfg, key.id);\n    if (key.kind === 'tangxinDetail') return item;\n    const episode = item.episodeItems[0];\n    if (!episode) return [];\n    return Object.assign({}, episode, {description: item.description, genreTitle: item.genreTitle});\n  }\n  if (key.kind === 'douyinDetail' || key.kind === 'douyinPlay' ||\n      key.kind === 'douyinPost' || key.kind === 'douyinPostPlay') {\n    const postKind = key.kind === 'douyinPost' || key.kind === 'douyinPostPlay';\n    const item = await fetchDouyinDetail(cfg, key.id, postKind ? 'post' : 'movie');\n    if (key.kind === 'douyinDetail' || key.kind === 'douyinPost') return item;\n    const episode = item.episodeItems.find(entry => entry.episode === key.episode) ||\n      item.episodeItems[0];\n    if (!episode) return [];\n    return Object.assign({}, episode, {description: item.description, genreTitle: item.genreTitle});\n  }\n  if (key.kind === 'topic' || key.kind === 'tag') {\n    // 旧版专题/标签卡链接兜底：专题是分类不是剧，不能把专题本身当详情\n    // （无播放源）。落到专题内第一部剧的完整详情，相关推荐为其余剧集。\n    const path = key.kind === 'topic'\n      ? HG_CFG.endpoints.topics + '/' + encodeURIComponent(key.slug) + '?page=1&size=100'\n      : HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(key.tag) + '?page=1&size=100&sort=latest';\n    const data = await publicCall(cfg, path);\n    const items = cardList(cfg, key.kind === 'topic' ? (data && data.videos) : data);\n    if (!items.length) return [];\n    const first = parseLink(items[0].link);\n    const detail = await fetchDetail(cfg, first.id);\n    const rest = items.slice(1, 25);\n    if (rest.length) detail.relatedItems = rest;\n    return detail;\n  }\n  if (key.kind === 'post' || key.kind === 'postplay') {\n    const post = await fetchPostDetail(cfg, key.id);\n    if (key.kind === 'post') return post;\n    const ep = post.episodeItems.find(entry => entry.episode === key.episode);\n    if (!ep) return [];\n    return Object.assign({}, ep, {description: post.description, genreTitle: post.genreTitle});\n  }\n  const item = await fetchDetail(cfg, key.id);\n  if (key.kind === 'detail') return item;\n  const episode = item.episodeItems.find(entry => entry.episode === key.episode);\n  if (!episode) return [];\n  return Object.assign({}, episode, {description: item.description, genreTitle: item.genreTitle});\n}\n\nasync function loadResource(arg) {\n  const params = (arg && typeof arg === 'object') ? arg : {};\n  let key = parseLink(params.link || params.id);\n  if (!key) return [];\n  const cfg = config(params);\n  if (key.kind === 'tangxinDetail' || key.kind === 'tangxinPlay') {\n    return loadTangxinResource(cfg, key);\n  }\n  if (key.kind === 'douyinDetail' || key.kind === 'douyinPlay' ||\n      key.kind === 'douyinPost' || key.kind === 'douyinPostPlay') {\n    return loadDouyinResource(cfg, {\n      id: key.id,\n      kind: (key.kind === 'douyinPost' || key.kind === 'douyinPostPlay')\n        ? 'douyinPostPlay' : 'douyinPlay',\n      episode: (key.kind === 'douyinPlay' || key.kind === 'douyinPostPlay')\n        ? key.episode : (positive(params.episode) || 1)\n    });\n  }\n  if (key.kind === 'topic' || key.kind === 'tag') {\n    // 旧版专题/标签卡链接兜底：播专题内第一部剧第 1 集，不返回空源\n    const path = key.kind === 'topic'\n      ? HG_CFG.endpoints.topics + '/' + encodeURIComponent(key.slug) + '?page=1&size=24'\n      : HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(key.tag) + '?page=1&size=24&sort=latest';\n    const data = await publicCall(cfg, path);\n    const items = cardList(cfg, key.kind === 'topic' ? (data && data.videos) : data);\n    if (!items.length) return [];\n    key = {kind: 'play', id: parseLink(items[0].link).id, episode: 1};\n  }\n  if (key.kind === 'post' || key.kind === 'postplay') {\n    const num = key.kind === 'postplay' ? key.episode : (positive(params.episode) || 1);\n    try {\n      await ensureLogin(cfg);\n      const data = await encryptedCall(cfg, 'playback', 'POST',\n        HG_CFG.endpoints.posts + '/' + key.id + HG_CFG.endpoints.playbackSuffix, {}, true);\n      const videos = data && Array.isArray(data.videos) ? data.videos : [];\n      const headers = {'User-Agent': UA, Referer: cfg.origin + '/'};\n      if (data && data.cdn && clean(data.cdn.authKey) && clean(data.cdn.authValue)) {\n        headers[clean(data.cdn.authKey)] = clean(data.cdn.authValue);\n      }\n      const streams = [];\n      videos.forEach((v, i) => {\n        const url = clean(v && v.url);\n        if (!/^https?:\\/\\//i.test(url) || streams.some(s => s.url === url)) return;\n        streams.push({\n          name: '黄果吃瓜' + (videos.length > 1 ? ' · 视频' + (i + 1) : ' · HLS'),\n          description: '吃瓜视频' + (videos.length > 1 ? ' ' + (i + 1) + '/' + videos.length : ''),\n          url, playerType: 'app', customHeaders: headers, headers});\n      });\n      // 选中的视频排第一\n      if (num > 1 && streams[num - 1]) streams.unshift(streams.splice(num - 1, 1)[0]);\n      if (!streams.length) throw Error('[黄果短剧] 该吃瓜帖是图文帖，没有视频');\n      return streams;\n    } catch (error) {\n      const message = clean(error && error.message) || '未知错误';\n      return [{\n        name: '⚠ ' + message,\n        description: '吃瓜视频加载失败，请截图反馈这条错误',\n        url: cfg.origin + '/',\n        customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}\n      }];\n    }\n  }\n  const episode = key.kind === 'play' ? key.episode : (positive(params.episode) || 1);\n  try {\n    await ensureLogin(cfg);\n    let data = null, lastError = null;\n    try {\n      data = await encryptedCall(cfg, HG_CFG.scopes.playback, 'POST',\n        HG_CFG.endpoints.videos + '/' + key.id + '/episodes/' + episode + HG_CFG.endpoints.playbackSuffix, {}, true);\n    } catch (error) { lastError = error; }\n    const streams = [];\n    const push = (name, url) => {\n      if (/^https?:\\/\\//i.test(clean(url)) && !streams.some(s => s.url === clean(url))) {\n        streams.push({name, description: '第' + episode + '集 · 黄果短剧',\n          url: clean(url), playerType: 'app',\n          customHeaders: {'User-Agent': UA, Referer: cfg.origin + '/'},\n          headers: {'User-Agent': UA, Referer: cfg.origin + '/'}});\n      }\n    };\n    if (data) {\n      push('黄果短剧 · HLS', data.streams && data.streams.main);\n      push('黄果短剧 · HEVC', data.streams && data.streams.hevc);\n      push('黄果短剧', data.video_url);\n      push('黄果短剧 · HEVC', data.video_url_hevc);\n    }\n    if (!streams.length) {\n      try {\n        const legacy = await encryptedCall(cfg, HG_CFG.scopes.playback, 'GET',\n          HG_CFG.endpoints.videos + '/' + key.id + HG_CFG.endpoints.legacyPlay + '?ep=' + episode + '&page_texts=0', null, true);\n        if (legacy) {\n          push('黄果短剧 · HLS', legacy.streams && legacy.streams.main);\n          push('黄果短剧', legacy.video_url);\n        }\n      } catch (error) { lastError = lastError || error; }\n    }\n    if (!streams.length) {\n      throw Error(clean(lastError && lastError.message) || '[黄果短剧] 未返回可用播放地址（可能需登录或该集锁定）');\n    }\n    return streams;\n  } catch (error) {\n    const message = clean(error && error.message) || '未知错误';\n    return [{\n      name: '⚠ ' + message,\n      description: '第' + episode + '集加载失败，请截图反馈这条错误',\n      url: cfg.origin + '/video/' + key.id,\n      customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}\n    }];\n  }\n}\n\n/* Bundled @noble/curves 2.5.0 (P-256), @noble/ciphers 2.5.0 (AES-GCM), @noble/hashes 2.5.0 (SHA-256/HKDF)\nThe MIT License (MIT)\n\nCopyright (c) 2022 Paul Miller (https://paulmillr.com)\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.*/\nvar HgCrypto=(()=>{var me=Object.defineProperty;var Hf=Object.getOwnPropertyDescriptor;var Df=Object.getOwnPropertyNames;var Ff=Object.prototype.hasOwnProperty;var Mf=(t,e,f)=>e in t?me(t,e,{enumerable:!0,configurable:!0,writable:!0,value:f}):t[e]=f;var qf=(t,e)=>{for(var f in e)me(t,f,{get:e[f],enumerable:!0})},Cf=(t,e,f,n)=>{if(e&&typeof e==\"object\"||typeof e==\"function\")for(let r of Df(e))!Ff.call(t,r)&&r!==f&&me(t,r,{get:()=>e[r],enumerable:!(n=Hf(e,r))||n.enumerable});return t};var Pf=t=>Cf(me({},\"__esModule\",{value:!0}),t);var k=(t,e,f)=>Mf(t,typeof e!=\"symbol\"?e+\"\":e,f);var Hr={};qf(Hr,{gcm:()=>jf,hkdf:()=>gf,p256:()=>yf,sha256:()=>Te});var zf=t=>t/2**32|0,Zf=t=>t>>>0;function _n(t,e,f,n){let r=zf(f),o=Zf(f);t.setUint32(e,n?o:r,n),t.setUint32(e+4,n?r:o,n)}function Ee(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name===\"Uint8Array\"&&\"BYTES_PER_ELEMENT\"in t&&t.BYTES_PER_ELEMENT===1}var ce=t=>t?`\"${t}\" `:\"\";function mt(t,e=\"\"){if(typeof t!=\"number\")throw new TypeError(ce(e)+\"expected number, got \"+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(ce(e)+\"expected integer >= 0, got \"+t);return t}function Be(t,e=\"outputLen\"){if(mt(t,e),t>=2**29)throw new RangeError(ce(e)+\"expected fewer than 2^29 bytes\");return t}function Tn(t,e=\"\"){if(typeof t!=\"boolean\")throw new TypeError(ce(e)+\"expected boolean, got type=\"+typeof t);return t}function Ut(t,e,f=\"\"){if(Ee(t)&&(e===void 0||t.length===e))return t;e!==void 0&&mt(e,\"length\");let n=Ee(t),r=e!==void 0?` of length ${e}`:\"\",o=n?`length=${t.length}`:`type=${typeof t}`,i=ce(f)+\"expected Uint8Array\"+r+\", got \"+o;throw n?new RangeError(i):new TypeError(i)}function Qt(t){if(typeof t!=\"function\"||typeof t.create!=\"function\")throw new TypeError(\"expected hash wrapped by utils.createHasher\");if(Object.prototype.hasOwnProperty.call(t,\"tupleMode\")&&t.tupleMode)throw new TypeError(\"expected a byte-stream hash\");if(mt(t.outputLen),mt(t.blockLen),t.outputLen<1||t.blockLen<1)throw new Error(\"hash blockLen / outputLen must be >= 1\")}function Jt(t,e=!0){if(e!==!0&&e!==!1)throw new TypeError('\"checkFinished\" expected boolean, got type='+typeof e);if(t.destroyed)throw new Error(\"hash was destroyed\");if(e&&t.finished)throw new Error(\"digest() was already called\")}function Ae(t,e){Ut(t,void 0,\"output\");let f=e.outputLen;if(!(t.length>=f))throw new RangeError('\"output\" expected length >= '+f)}function qt(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}function $e(t){return new DataView(t.buffer,t.byteOffset,t.byteLength)}var vn=typeof Uint8Array.from([]).toHex==\"function\"&&typeof Uint8Array.fromHex==\"function\",Vf=Array.from({length:256},(t,e)=>e.toString(16).padStart(2,\"0\"));function Oe(t){if(Ut(t),vn)return t.toHex();let e=[],f=\"\";for(let n of t)e.push(Vf[n]),e.length===4096&&(f+=e.join(\"\"),e.length=0);return f+e.join(\"\")}function Rn(t){return t>=48&&t<=57?t-48:t>=65&&t<=70?t-55:t>=97&&t<=102?t-87:void 0}function Ke(t){if(typeof t!=\"string\")throw new TypeError(\"hex string expected, got \"+typeof t);if(vn)try{return Uint8Array.fromHex(t)}catch(r){throw r instanceof SyntaxError?new RangeError(r.message):r}let e=t.length,f=e/2;if(e%2)throw new RangeError(\"hex string expected, got unpadded hex of length \"+e);let n=new Uint8Array(f);for(let r=0,o=0;r<f;r++,o+=2){let i=Rn(t.charCodeAt(o)),s=Rn(t.charCodeAt(o+1));if(i===void 0||s===void 0){let c=t[o]+t[o+1];throw new RangeError('hex string expected, got non-hex character \"'+c+'\" at index '+o)}n[r]=i*16+s}return n}function In(...t){let e=0;for(let n=0;n<t.length;n++){let r=t[n];Ut(r),e+=r.length}let f=new Uint8Array(e);for(let n=0,r=0;n<t.length;n++){let o=t[n];f.set(o,r),r+=o.length}return f}function Sn(t,e){try{return Be(t.outputLen),t.update(e).digest()}catch(f){throw t.destroy(),f}}function Ln(t){let e;try{return e=new Uint8Array(Be(t.outputLen)),t.digestInto(e),e}catch(f){throw e&&qt(e),t.destroy(),f}}function Un(t,e,f,n=!1){let r=Uint8Array.prototype,o=Object.getPrototypeOf,i=ArrayBuffer.isView,s=Object.prototype.hasOwnProperty,c=Object.getOwnPropertyDescriptor(o(r),Symbol.toStringTag).get;return Object.freeze(Object.assign((l,h)=>n&&h!==void 0||!i(l)||o(l)!==r||c.call(l)!==\"Uint8Array\"||s.call(l,\"length\")||s.call(l,\"buffer\")||s.call(l,\"byteOffset\")||s.call(l,\"byteLength\")||l.length>e?t(l,h):f(l,l.length),t))}function $f(t,e,f){let n=e(void 0);return t.outputLen=n.outputLen,t.blockLen=n.blockLen,t.canXOF=n.canXOF,t.create=r=>e(r),f&&Object.assign(t,f),Object.freeze(t)}function Nn(t,e){return $f((n,r)=>{let o=t(r);try{return o.update(n).digest()}catch(i){throw o.destroy(),i}},t,e)}function kn(t=32){mt(t,\"bytesLength\");let e=typeof globalThis==\"object\"?globalThis.crypto:null;if(typeof e?.getRandomValues!=\"function\")throw new Error(\"crypto.getRandomValues must be defined\");if(t>65536)throw new RangeError(`\"bytesLength\" expected <= 65536, got ${t}`);return e.getRandomValues(new Uint8Array(t))}var jn=t=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,t])});var _e=class{constructor(e,f,n,r){k(this,\"blockLen\");k(this,\"outputLen\");k(this,\"canXOF\",!1);k(this,\"padOffset\");k(this,\"isLE\");k(this,\"buffer\");k(this,\"view\");k(this,\"finished\",!1);k(this,\"length\",0);k(this,\"pos\",0);k(this,\"destroyed\",!1);mt(e,\"blockLen\"),mt(f,\"outputLen\"),mt(n,\"padOffset\"),Tn(r,\"isLE\"),this.blockLen=e,this.outputLen=f,this.padOffset=n,this.isLE=r,this.buffer=new Uint8Array(e),this.view=$e(this.buffer)}update(e){Jt(this),Ut(e);let{view:f,buffer:n,blockLen:r}=this,o=e.length,i=!1;for(let s=0;s<o;){let c=Math.min(r-this.pos,o-s);if(c===r){if(o-s<2*r&&e.byteLength-s>=r){n.set(o===r?e:e.subarray(s,s+r)),this.process(f,0),n.fill(0),s+=r,i=!0;continue}let u=$e(e);for(;r<=o-s;s+=r)this.process(u,s);i=!0;continue}n.set(s===0&&c===o?e:e.subarray(s,s+c),this.pos),this.pos+=c,s+=c,this.pos===r&&(this.process(f,0),this.pos=0,i=!0)}return this.length+=e.length,i&&this.roundClean(),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let{buffer:f,view:n,blockLen:r,isLE:o}=this,{pos:i}=this;f[i++]=128,f.fill(0,i),this.padOffset>r-i&&(this.process(n,0),f.fill(0)),_n(n,r-8,this.length*8,o),this.process(n,0),this.roundClean();let s=this.outputLen,c=s/4,u=this.get();if(s%4||c>u.length)throw new Error(\"invalid outputLen\");for(let l=0,h=0;l<c;l++,h+=4){let a=u[l];o?(e[h]=a,e[h+1]=a>>>8,e[h+2]=a>>>16,e[h+3]=a>>>24):(e[h]=a>>>24,e[h+1]=a>>>16,e[h+2]=a>>>8,e[h+3]=a)}}digest(){let{buffer:e,outputLen:f}=this;this.digestInto(e);let n=e.slice(0,f);return this.destroy(),n}_cloneIntoMeta(e){let{buffer:f,length:n,finished:r,destroyed:o,pos:i}=this;return e.destroyed=o,e.finished=r,e.length=n,e.pos=i,i&&e.buffer.set(f),e}clone(){return this._cloneInto()}};function Ye(t,e,f){let n=0;for(let r=2,o=0;o<t.length;r++){let i=2;for(;r%i;)i++;if(i===r){let s=e(r)%1*4294967296|0;t[o++]=s,n=(n<<5)-n+s|0}}if(n!==f)throw new Error(\"invalid SHA2 constants\");return t}var Xe=Ye(new Uint32Array(8),Math.sqrt,-1516613119);var Hn=Ye(new Int32Array(64),Math.cbrt,-366505483),Re=new Int32Array(new ArrayBuffer(64)),We=!1;function Kf(t,e,f){t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f}var Yf=new Int32Array(8);function Dn(t,e){let f=t[0],n=t[1],r=t[2],o=t[3],i=t[4],s=t[5],c=t[6],u=t[7],l=0,h=0;for(let a=0;a<64;a+=2){let d=a&15,p=e[d];if(a>=16){let S=e[d+1&15],N=e[d+14&15];p=(p+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[d+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[d]=p}l=((u+Hn[a]|0)+p|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0;let m=a+1&15,y=e[m];if(a>=16){let S=e[m+1&15],N=e[m+14&15];y=(y+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[m+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[m]=y}l=((u+Hn[a+1]|0)+y|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0}t[0]=f+t[0]|0,t[1]=n+t[1]|0,t[2]=r+t[2]|0,t[3]=o+t[3]|0,t[4]=i+t[4]|0,t[5]=s+t[5]|0,t[6]=c+t[6]|0,t[7]=u+t[7]|0}function Xf(t,e,f,n,r,o){o.set(f);for(let s=0;;s+=64){let c=Math.min(64,Math.max(0,e-s)),u=0;for(;u+4<=c;u+=4){let d=s+u;r[u>>>2]=t[d]<<24|t[d+1]<<16|t[d+2]<<8|t[d+3]}for(let d=u>>>2;d<16;d++)r[d]=0;let l=0,h=24;for(;u<c;u++,h-=8)l|=t[s+u]<<h;e>=s&&c<64&&(r[u>>>2]=l|128<<h);let a=e-s<56;if(a&&(r[15]=e*8),Dn(o,r),a)break}let i=new Uint8Array(n);for(let s=0;s<n;s+=4)Kf(i,s,o[s>>>2]);return i}function Wf(t,e,f,n){let r=!We,o=r?Re:new Int32Array(16),i=r?Yf:new Int32Array(8);r&&(We=!0);try{return Xf(t,e,f,n,o,i)}finally{for(let s=0;s<16;s++)o[s]=0;for(let s=0;s<8;s++)i[s]=0;r&&(We=!1)}}function Gf(t,e){let f=t.outputLen;return Un(t,119,(n,r)=>Wf(n,r,e,f))}var Ge=class extends _e{constructor(f,n){super(64,f,8,!1);k(this,\"S\");let r=new Int32Array(8);r.set(n),this.S=r}get(){return this.S}_cloneInto(f){return(f||(f=new this.constructor)).S.set(this.S),this._cloneIntoMeta(f)}process(f,n){for(let r=0;r<16;r++,n+=4)Re[r]=f.getInt32(n,!1);Dn(this.S,Re)}roundClean(){for(let f=0;f<16;f++)Re[f]=0}destroy(){this.destroyed=!0,this.buffer.fill(0);for(let f=0;f<8;f++)this.S[f]=0}},Qe=class extends Ge{constructor(){super(32,Xe)}};var Te=Gf(Nn(()=>new Qe,jn(1)),Xe);function Ie(t,e,f=()=>{}){if(!Array.isArray(t))throw new TypeError(`\"${e}\" expected array, got type=${typeof t}`);for(let n=0;n<t.length;n++)f(t[n],`${e}[${n}]`);return t}var wt=(t,e,f)=>Ut(t,e,f),Yt=mt;function qn(t,e=\"\"){if(typeof t!=\"string\"){let f=e&&`\"${e}\" `;throw new TypeError(f+\"expected string, got type=\"+typeof t)}return t}function $t(t,e=\"object\"){if(t===null||typeof t!=\"object\"||Array.isArray(t)||ArrayBuffer.isView(t)||Object.prototype.toString.call(t)!==\"[object Object]\")throw new TypeError(e===\"object\"?\"expected valid options object\":`\"${e}\" expected object, got type=${typeof t}`);return t}var Fn=(t,e)=>Object.prototype.hasOwnProperty.call(t,e);function at(t,e){let f=t;if(Fn(f,e))return t[e];if(e in f){for(let n=Object.getPrototypeOf(f);n!==null;n=Object.getPrototypeOf(n))if(Fn(n,e)){if(n===Object.prototype)return;throw new TypeError(`param \"${String(e)}\" is invalid: expected own property`)}}}function te(t,e){if(typeof t!=\"function\")throw new TypeError(`\"${e}\" is invalid: expected function, got ${typeof t}`);return t}var Je=Oe,zt=(...t)=>In(...t),Se=t=>Ke(t),ne=Ee,Le=t=>kn(t),ve=BigInt(0),Mn=BigInt(1),Qf=t=>t?`\"${t}\" `:\"\";function Tt(t,e=\"\"){if(typeof t!=\"boolean\")throw new TypeError(Qf(e)+\"expected boolean, got type=\"+typeof t);return t}function Ue(t){if(typeof t==\"bigint\"){if(!Kt(t))throw new RangeError(\"positive bigint expected, got \"+t)}else Yt(t);return t}function le(t,e=\"\"){if(typeof t!=\"number\"){let f=e&&`\"${e}\" `;throw new TypeError(f+\"expected number, got type=\"+typeof t)}if(!Number.isSafeInteger(t)){let f=e&&`\"${e}\" `;throw new RangeError(f+\"expected safe integer, got \"+t)}}function ue(t){let e=Ue(t).toString(16);return e.length&1?\"0\"+e:e}function Cn(t){if(typeof t!=\"string\")throw new TypeError(\"hex string expected, got \"+typeof t);return t===\"\"?ve:BigInt(\"0x\"+t)}function Ct(t){return Cn(Oe(t))}function tn(t){return Cn(Oe(Jf(Ut(t)).reverse()))}function Ne(t,e){if(mt(e),e===0)throw new Error(\"zero output length is invalid\");t=Ue(t);let f=e*2,n=t.toString(16);if(n.length>f)throw new RangeError(\"number is too large\");return Ke(n.padStart(f,\"0\"))}function en(t,e){return Ne(t,e).reverse()}function Jf(t){return Uint8Array.from(wt(t))}function Kt(t){return typeof t==\"bigint\"&&ve<=t}function nn(t,e,f){return Kt(t)&&Kt(e)&&Kt(f)&&e<=t&&t<f}function fn(t,e,f,n){if(!nn(e,f,n))throw new RangeError(\"expected valid \"+t+\": \"+f+\" <= n < \"+n+\", got \"+e)}function fe(t){if(t<ve)throw new Error(\"expected non-negative bigint, got \"+t);return t===ve?0:t.toString(2).length}var ae=t=>(Yt(t,\"n\"),(Mn<<BigInt(t))-Mn);function Pn(t,e,f){if(mt(t,\"hashLen\"),mt(e,\"qByteLen\"),typeof f!=\"function\")throw new TypeError(\"hmacFn must be a function\");let n=y=>new Uint8Array(y),r=Uint8Array.of(),o=Uint8Array.of(0),i=Uint8Array.of(1),s=1e3,c=n(t),u=n(t),l=0,h=()=>{c.fill(1),u.fill(0),l=0},a=(...y)=>f(u,zt(c,...y)),d=(y=r)=>{u=a(o,y),c=a(),y.length!==0&&(u=a(i,y),c=a())},p=()=>{if(l++>=s)throw new Error(\"drbg: tried max amount of iterations\");let y=0,S=[];for(;y<e;){c=a();let N=c.slice();S.push(N),y+=c.length}return zt(...S)};return(y,S)=>{h(),d(y);let N;for(;(N=S(p()))===void 0;)d();return h(),N}}function Ht(t,e={},f={},n=\"object\"){$t(t,n),$t(e,\"fields\"),$t(f,\"optFields\");function r(i,s,c){let u=n===\"object\"?`param \"${String(i)}\"`:`\"${n}.${String(i)}\"`,l;if(!c&&s===\"function\")l=t[i];else try{l=at(t,i)}catch{throw new TypeError(`${u} is invalid: expected own property`)}if(c&&l===void 0)return;let h=typeof l;if(h!==s||l===null)throw new TypeError(`${u} is invalid: expected ${s}, got ${h}`)}let o=(i,s)=>Object.entries(i).forEach(([c,u])=>r(c,u,s));o(e,!1),o(f,!0)}var Et=BigInt(0),ot=BigInt(1),Xt=BigInt(2),$n=BigInt(3),rn=BigInt(4),Kn=BigInt(5),tr=BigInt(7),Yn=BigInt(8),er=BigInt(9),nr=BigInt(15),Xn=BigInt(16),fr=BigInt(\"0x10000000000000000\");function Nt(t,e){if(e<=Et)throw new Error(\"mod: expected positive modulus, got \"+e);let f=t%e;return f>=Et?f:e+f}function Wn(t,e,f){if(f<=ot)throw new Error(\"pow: expected modulus > 1, got \"+f);if(typeof e!=\"bigint\")throw new TypeError(\"invalid exponent: expected bigint, got \"+typeof e);if(e<Et)throw new Error(\"invalid exponent, negatives unsupported\");if(e===Et)return ot;if(e===ot)return t;let n=t%f;if(n<Et&&(n+=f),e<fr){let s=ot;for(;e>Et;)e&ot&&(s=s*n%f),n=n*n%f,e>>=ot;return s}let r=[];for(;e>Et;)r.push(Number(e&nr)),e>>=rn;let o=new Array(16);o[0]=ot,o[1]=n;for(let s=2;s<16;s++)o[s]=o[s-1]*n%f;let i=o[r[r.length-1]];for(let s=r.length-2;s>=0;s--){i=i*i%f,i=i*i%f,i=i*i%f,i=i*i%f;let c=r[s];c!==0&&(i=i*o[c]%f)}return i}function zn(t,e){if(t===Et)throw new Error(\"invert: expected non-zero number\");if(e<=ot)throw new Error(\"invert: expected modulus > 1, got \"+e);let f=Nt(t,e),n=e,r=Et,o=ot;for(;f!==Et;){let s=n/f,c=n-f*s,u=r-o*s;n=f,f=c,r=o,o=u}if(n!==ot)throw new Error(\"invert: does not exist\");return Nt(r,e)}function Gn(t,e){if(e<=ot)throw new Error(\"invertCt: expected prime modulus > 1, got \"+e);let f=Nt(t,e);if(f===Et)throw new Error(\"invertCt: expected non-zero number\");let n=Wn(f,e-Xt,e);if(Nt(f*n,e)!==ot)throw new Error(\"invertCt: does not exist\");return n}function on(t,e,f){let n=t;if(!n.eql(n.sqr(e),f))throw new Error(\"Cannot find square root\")}function sn(t,e){if((t&ot)===Et)throw new Error(e+\": expected odd modulus, got \"+t)}function Qn(t,e){let f=t,n=(f.ORDER+ot)/rn,r=f.pow(e,n);return on(f,r,e),r}function rr(t,e){let f=t,n=(f.ORDER-Kn)/Yn,r=f.mul(e,Xt),o=f.pow(r,n),i=f.mul(e,o),s=f.mul(f.mul(i,Xt),o),c=f.mul(i,f.sub(s,f.ONE));return on(f,c,e),c}function or(t){let e=je(t),f=Jn(t),n=f(e,e.neg(e.ONE)),r=f(e,n),o=f(e,e.neg(n)),i=(t+tr)/Xn;return((s,c)=>{let u=s,l=u.pow(c,i),h=u.mul(l,n),a=u.mul(l,r),d=u.mul(l,o),p=u.eql(u.sqr(h),c),m=u.eql(u.sqr(a),c);l=u.cmov(l,h,p),h=u.cmov(d,a,m);let y=u.eql(u.sqr(h),c),S=u.cmov(l,h,y);return on(u,S,c),S})}function Jn(t){if(t<$n)throw new Error(\"sqrt is not defined for small field\");sn(t,\"tonelliShanks\");let e=t-ot,f=0;for(;e%Xt===Et;)e/=Xt,f++;let n=Xt,r=je(t);for(;Zn(r,n)===1;)if(n++>1e3)throw new Error(\"Cannot find square root: probably non-prime P\");if(f===1)return Qn;let o=r.pow(n,e),i=(e+ot)/Xt;return function(c,u){let l=c;if(l.is0(u))return u;if(Zn(l,u)!==1)throw new Error(\"Cannot find square root\");let h=f,a=l.mul(l.ONE,o),d=l.pow(u,e),p=l.pow(u,i);for(;!l.eql(d,l.ONE);){if(l.is0(d))throw new Error(\"Cannot find square root: probably non-prime P\");let m=1,y=l.sqr(d);for(;!l.eql(y,l.ONE);)if(m++,y=l.sqr(y),m===h)throw new Error(\"Cannot find square root\");let S=ot<<BigInt(h-m-1),N=l.pow(a,S);h=m,a=l.sqr(N),d=l.mul(d,a),p=l.mul(p,N)}return p}}function sr(t){return sn(t,\"Fp.sqrt\"),t%rn===$n?Qn:t%Yn===Kn?rr:t%Xn===er?or(t):Jn(t)}var ir=[\"create\",\"isValid\",\"is0\",\"neg\",\"inv\",\"sqrt\",\"sqr\",\"eql\",\"add\",\"sub\",\"mul\",\"pow\",\"div\",\"addN\",\"subN\",\"mulN\",\"sqrN\"];function re(t){if($t(t,\"field\"),typeof t.ORDER!=\"bigint\")throw new TypeError('param \"ORDER\" is invalid: expected bigint, got '+typeof t.ORDER);le(t.BYTES,\"BYTES\"),le(t.BITS,\"BITS\");for(let e of ir)te(t[e],\"field.\"+e);if(t.BYTES<1||t.BITS<1)throw new Error(\"invalid field: expected BYTES/BITS > 0\");if(t.ORDER<=ot)throw new Error(\"invalid field: expected ORDER > 1, got \"+t.ORDER);return t}function cn(t,e,f=!1){re(t),Ie(e,\"nums\"),Tt(f,\"passZero\");let n=t,r=new Array(e.length).fill(f?n.ZERO:void 0),o=e.reduce((s,c,u)=>n.is0(c)?s:(r[u]=s,n.mul(s,c)),n.ONE),i=n.inv(o);return e.reduceRight((s,c,u)=>n.is0(c)?s:(r[u]=n.mul(s,r[u]),n.mul(s,c)),i),r}function Zn(t,e){re(t);let f=t;sn(f.ORDER,\"FpLegendre\");let n=(f.ORDER-ot)/Xt,r=f.pow(e,n),o=f.eql(r,f.ONE),i=f.eql(r,f.ZERO),s=f.eql(r,f.neg(f.ONE));if(!o&&!i&&!s)throw new Error(\"invalid Legendre symbol result\");return o?1:i?0:-1}function cr(t,e){if(e!==void 0&&Yt(e),t<=Et)throw new Error(\"invalid n length: expected positive n, got \"+t);if(e!==void 0&&e<1)throw new Error(\"invalid n length: expected positive bit length, got \"+e);let f=fe(t);if(e!==void 0&&e<f)throw new Error(`invalid n length: expected nBitLength (${e}) >= bitLen(n) (${f})`);let n=e!==void 0?e:f,r=Math.ceil(n/8);return{nBitLength:n,nByteLength:r}}var Vn=new WeakMap,ke=class{constructor(e,f={}){k(this,\"ORDER\");k(this,\"BITS\");k(this,\"BYTES\");k(this,\"isLE\");k(this,\"ZERO\",Et);k(this,\"ONE\",ot);k(this,\"_lengths\");k(this,\"_mod\");if(e<=ot)throw new Error(\"invalid field: expected ORDER > 1, got \"+e);let n;this.isLE=!1,Ht(f,{},{BITS:\"number\",sqrt:\"function\",isLE:\"boolean\",allowedLengths:\"object\",modFromBytes:\"boolean\"});let r=at(f,\"BITS\"),o=at(f,\"sqrt\"),i=at(f,\"isLE\"),s=at(f,\"allowedLengths\"),c=at(f,\"modFromBytes\");typeof r==\"number\"&&(n=r),typeof o==\"function\"&&Object.defineProperty(this,\"sqrt\",{value:o,enumerable:!0}),typeof i==\"boolean\"&&(this.isLE=i),s&&(this._lengths=Object.freeze(s.slice())),typeof c==\"boolean\"&&(this._mod=c);let{nBitLength:u,nByteLength:l}=cr(e,n);if(l>2048)throw new Error(\"invalid field: expected ORDER of <= 2048 bytes\");this.ORDER=e,this.BITS=u,this.BYTES=l,Object.freeze(this)}create(e){return Nt(e,this.ORDER)}isValid(e){if(typeof e!=\"bigint\")throw new TypeError(\"invalid field element: expected bigint, got \"+typeof e);return Et<=e&&e<this.ORDER}is0(e){return e===Et}isValidNot0(e){return!this.is0(e)&&this.isValid(e)}isOdd(e){return(e&ot)===ot}neg(e){return Nt(-e,this.ORDER)}eql(e,f){return e===f}sqr(e){return Nt(e*e,this.ORDER)}add(e,f){return Nt(e+f,this.ORDER)}sub(e,f){return Nt(e-f,this.ORDER)}mul(e,f){return Nt(e*f,this.ORDER)}pow(e,f){return Wn(e,f,this.ORDER)}div(e,f){return Nt(e*zn(f,this.ORDER),this.ORDER)}sqrN(e){return e*e}addN(e,f){return e+f}subN(e,f){return e-f}mulN(e,f){return e*f}inv(e){return zn(e,this.ORDER)}sqrt(e){let f=Vn.get(this);return f||Vn.set(this,f=sr(this.ORDER)),f(this,e)}toBytes(e){return this.isLE?en(e,this.BYTES):Ne(e,this.BYTES)}fromBytes(e,f=!1){wt(e),Tt(f,\"skipValidation\");let{_lengths:n,BYTES:r,isLE:o,ORDER:i,_mod:s}=this;if(n){if(e.length<1||!n.includes(e.length)||e.length>r)throw new Error(\"Field.fromBytes: expected \"+n+\" bytes, got \"+e.length);let u=new Uint8Array(r);u.set(e,o?0:u.length-e.length),e=u}if(e.length!==r)throw new Error(\"Field.fromBytes: expected \"+r+\" bytes, got \"+e.length);let c=o?tn(e):Ct(e);if(s&&(c=Nt(c,i)),!f&&!this.isValid(c))throw new Error(\"invalid field element: outside of range 0..ORDER\");return c}invertBatch(e){return cn(this,e,!0)}cmov(e,f,n){return Tt(n,\"condition\"),n?f:e}};function je(t,e={}){return Object.freeze(ke.prototype),new ke(t,e)}function tf(t){if(typeof t!=\"bigint\")throw new Error(\"field order must be bigint\");if(t<=ot)throw new Error(\"field order must be greater than 1\");let e=fe(t-ot);return Math.ceil(e/8)}function He(t){let e=tf(t);return e+Math.ceil(e/2)}function ln(t,e,f=!1){wt(t),Tt(f,\"isLE\");let n=t.length,r=tf(e),o=Math.max(He(e),16);if(n<o||n>1024)throw new Error(\"expected \"+o+\"-1024 bytes of input, got \"+n);let i=f?tn(t):Ct(t),s=Nt(i,e-ot)+ot;return f?en(s,r):Ne(s,r)}var hn=BigInt(0),he=BigInt(1),lr=BigInt(4),un=16,ef=128,ur=5,nf=2**31;function oe(t){let e=t;if(typeof e!=\"function\")throw new TypeError('\"Point\" expected constructor, got type='+typeof t);te(e.fromAffine,\"Point.fromAffine\"),te(e.fromBytes,\"Point.fromBytes\"),te(e.fromHex,\"Point.fromHex\"),$t(e.BASE,\"Point.BASE\"),$t(e.ZERO,\"Point.ZERO\"),re(e.Fp),re(e.Fn)}function rf(t,e){oe(t),of(e,t);let f=cn(t.Fp,e.map(n=>n.Z));return e.map((n,r)=>t.fromAffine(n.toAffine(f[r])))}function ar(t,e,f=1){if(Yt(t,\"windowSize\"),t<f||t>e)throw new RangeError(\"invalid window size, expected [\"+f+\"..\"+e+\"], got W=\"+t)}function hr(t,e){let f=t*(4*e+128);if(f>nf)throw new RangeError(\"invalid window size: table would need ~\"+Math.ceil(f/2**20)+\" MiB, max \"+nf/2**20+\" MiB\")}function dn(t,e){if(t!==void 0){te(t,\"randomBytes\");try{let f=t(e);if(!ne(f)||f.length!==e)return}catch{return}return t}}function of(t,e){Ie(t,\"points\"),t.forEach((f,n)=>{if(!(f instanceof e))throw new Error(\"invalid point at index \"+n)})}function dr(t,e,f){if(!Array.isArray(t))throw new Error(\"array of scalars expected\");t.forEach((n,r)=>{if(!(f===void 0?e.isValid(n):Kt(n)&&n<f))throw new Error(\"invalid scalar at index \"+r)})}var sf=new WeakMap;function an(t){return sf.get(t)||1}function xr(t,e){let f=t.double(),n=[t];for(let r=1;r<e;r++)n.push(n[r-1].add(f));return n}function pr(t,e){let f=2**e,n=f/2,r=BigInt(f-1),o=[];for(;t>hn;){let i=0;t&he&&(i=Number(t&r),i>=n&&(i-=f),t-=BigInt(i)),o.push(i),t>>=he}return o}function yr(t,e,f){let n=2**e,r=n/2,o=BigInt(n-1),i=BigInt(e),s=[];for(let c=0;c<f;c++){let u=Number(t&o);t>>=i,u>r&&(u-=n,t+=he),s.push(u)}if(t!==hn)throw new Error(\"invalid wnaf\");return s}function gr(t,e,f){let n=0;for(let o of f)n=Math.max(n,o.length);let r=t;for(let o=n-1;o>=0;o--){o!==n-1&&(r=r.double());for(let i=0;i<f.length;i++){let s=f[i][o];if(s){let c=e[i][Math.abs(s)-1>>1];r=r.add(s<0?c.negate():c)}}}return r}var De=class{constructor(e,f){k(this,\"Point\");k(this,\"BASE\");k(this,\"ZERO\");k(this,\"randomBytes\");k(this,\"wnafPrecomputes\",new WeakMap);k(this,\"baseCanBeBlinded\");k(this,\"bits\");oe(e),this.randomBytes=dn(f,un),this.Point=e,this.BASE=e.BASE,this.ZERO=e.ZERO,this.bits=e.Fn.BITS}buildWnafTable(e,f,n){let r=Math.ceil(n/f)+1,o=2**(f-1),i=[],s=e;for(let c=0;c<r;c++){let u=s;for(let l=0;l<o;l++)i.push(u),u=u.add(s);s=i[i.length-1].double()}return{W:f,bits:n,windows:r,comp:i}}wnafCachedCT(e,f){let{W:n,windows:r,comp:o}=e,i=2**(n-1),s=yr(f,n,r),c=this.ZERO,u=this.BASE;for(let l=0;l<r;l++){let h=s[l],a=l*i,d=Math.abs(h)-1,p=o[a];for(let y=1;y<i;y++)p=y===d?o[a+y]:p;let m=p.negate();h===0?u=u.add(o[a]):c=c.add(h<0?m:p)}return{p:c,f:u}}getWnafPrecomputes(e,f,n,r){let o=this.wnafPrecomputes.get(f),i=o?.find(s=>s.W===e&&s.bits===n);return i||(i=this.buildWnafTable(f,e,n),typeof r==\"function\"&&(i={...i,comp:r(i.comp)}),o||(o=[],this.wnafPrecomputes.set(f,o)),o.push(i)),i}assertPoint(e){if(!(e instanceof this.Point))throw new TypeError('\"point\" expected Point instance, got type='+typeof e)}validateMulInput(e,f){if(this.assertPoint(e),!nn(f,he,this.Point.Fn.ORDER))throw new Error(\"invalid scalar\")}runCT(e,f,n,r){let o=an(e);return o===1?this.fixedWindowCT(e,f,n):this.wnafCachedCT(this.getWnafPrecomputes(o,e,n,r),f)}mulCT(e,f,n){return this.validateMulInput(e,f),this.runCT(e,f,this.bits,n)}mulCTBlinded(e,f,n){if(this.validateMulInput(e,f),this.randomBytes===void 0)throw new Error(\"randomBytes is required for scalar blinding\");let r=this.Point.Fn.BITS+ef,o=this.randomBytes(un);if(!ne(o)||o.length!==un)throw new Error(\"randomBytes returned invalid byte array\");o[0]=o[0]&63|128;let i=f+Ct(o)*this.Point.Fn.ORDER;return this.runCT(e,i,r,n)}fixedWindowCT(e,f,n){let r=ur,o=1<<r,i=ae(r),s=new Array(o);s[0]=this.ZERO;for(let l=1;l<o;l++)s[l]=s[l-1].add(e);let c=Math.ceil(n/r),u=this.ZERO;for(let l=c-1;l>=0;l--){if(l!==c-1)for(let d=0;d<r;d++)u=u.double();let h=Number(f>>BigInt(l*r)&i),a=s[0];for(let d=1;d<o;d++)a=d===h?s[d]:a;u=u.add(a)}return{p:u,f:u}}shouldBlind(e,f){return this.randomBytes===void 0?!1:f===he?!0:e!==this.BASE?!1:(this.baseCanBeBlinded===void 0&&(this.baseCanBeBlinded=this.mulUnsafe(this.BASE,this.Point.Fn.ORDER).is0()),this.baseCanBeBlinded)}mulSecret(e,f,n,r){return this.shouldBlind(e,n)?this.mulCTBlinded(e,f,r):this.mulCT(e,f,r)}mulUnsafe(e,f,n){if(this.assertPoint(e),!Kt(f))throw new Error(\"invalid scalar\");let r=an(e);if(r===1||f>=this.Point.Fn.ORDER)return Fe(this.Point,[e],[f],!0);let o=this.getWnafPrecomputes(r,e,this.bits,n);return this.wnafCachedCT(o,f).p}setWindowSize(e,f){this.assertPoint(e),ar(f,this.bits);let n=Math.ceil((this.bits+ef)/f)+1;hr(n*2**(f-1),this.Point.Fp.BYTES),sf.set(e,f),this.wnafPrecomputes.delete(e)}hasWindowSize(e){return an(e)!==1}};function Fe(t,e,f,n=!1){if(oe(t),of(e,t),Tt(n,\"allowOversized\"),dr(f,t.Fn,n?t.Fn.ORDER**lr:void 0),e.length!==f.length)throw new Error(\"arrays of points and scalars must have equal length\");let r=e.map(i=>xr(i,4)),o=f.map(i=>pr(i,4));return gr(t.ZERO,r,o)}function ff(t,e,f){if(e){if(e.ORDER!==t)throw new Error(\"Field.ORDER must match order: Fp == p, Fn == n\");return re(e),e}else return je(t,{isLE:f})}function cf(t,e,f={},n){if(t!==\"weierstrass\"&&t!==\"edwards\")throw new Error('expected curve type \"weierstrass\" or \"edwards\"');if(n===void 0&&(n=t===\"edwards\"),!e||typeof e!=\"object\")throw new Error(`expected valid ${t} CURVE object`);Ht(f);let r=t===\"weierstrass\"?\"b\":\"d\",o={};for(let c of[\"p\",\"n\",\"h\",\"Gx\",\"Gy\",\"a\",r]){let u=at(e,c);u!==void 0&&(o[c]=u)}for(let c of[\"p\",\"n\",\"h\"]){let u=o[c];if(!(Kt(u)&&u!==hn))throw new Error(`CURVE.${c} must be positive bigint`)}let i=ff(o.p,at(f,\"Fp\"),n),s=ff(o.n,at(f,\"Fn\"),n);for(let c of[\"Gx\",\"Gy\",\"a\",r])if(!i.isValid(o[c]))throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);return e=Object.freeze({...e,...o}),{CURVE:e,Fp:i,Fn:s}}function lf(t,e){return function(n){let r=t(n);return{secretKey:r,publicKey:e(r)}}}var Me=class{constructor(e,f){k(this,\"oHash\");k(this,\"iHash\");k(this,\"blockLen\");k(this,\"outputLen\");k(this,\"canXOF\",!1);k(this,\"finished\",!1);k(this,\"destroyed\",!1);if(Qt(e),Ut(f,void 0,\"key\"),this.iHash=e.create(),typeof this.iHash.update!=\"function\")throw new Error(\"expected Hash instance\");this.blockLen=this.iHash.blockLen,this.outputLen=this.iHash.outputLen;let n=this.blockLen,r=new Uint8Array(n),o,i;try{if(f.length>n){let s=e.create();try{o=new Uint8Array(Be(s.outputLen)),s.update(f).digestInto(o)}finally{s.destroy()}}r.set(o??f);for(let s=0;s<r.length;s++)r[s]^=54;this.iHash.update(r),this.oHash=i=e.create();for(let s=0;s<r.length;s++)r[s]^=106;i.update(r)}catch(s){throw this.iHash.destroy(),i?.destroy(),s}finally{qt(r),o&&qt(o)}}update(e){return Jt(this),this.iHash.update(e),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let f=e.subarray(0,this.outputLen);this.iHash.digestInto(f),this.oHash.update(f),this.oHash.digestInto(f),this.destroy()}digest(){return Jt(this),Ln(this)}_cloneInto(e){let f=e;e||(e=Object.create(Object.getPrototypeOf(this),{}));let{oHash:n,iHash:r,finished:o,destroyed:i,blockLen:s,outputLen:c,canXOF:u}=this;return e=e,e.finished=o,e.destroyed=i,e.blockLen=s,e.outputLen=c,e.canXOF=u,e.oHash=n._cloneInto(f?.oHash),e.iHash=r._cloneInto(f?.iHash),e}clone(){return this._cloneInto()}destroy(){this.destroyed=!0,this.oHash.destroy(),this.iHash.destroy()}},de=(()=>{let t=((e,f,n)=>Sn(new Me(e,f),n));return t.create=(e,f)=>new Me(e,f),t})();var wr=BigInt(0),xn=class extends Error{constructor(e=\"\"){super(e)}},Zt={Err:xn,_tlv:{encode:(t,e)=>{let{Err:f}=Zt;if(le(t,\"tag\"),t<0||t>255)throw new f(\"tlv.encode: wrong tag\");if(qn(e,\"data\"),e.length&1)throw new f(\"tlv.encode: unpadded data\");let n=e.length/2,r=ue(n);if(r.length/2&128)throw new f(\"tlv.encode: long form length too big\");let o=n>127?ue(r.length/2|128):\"\";return ue(t)+o+r+e},decode(t,e){let{Err:f}=Zt;e=wt(e,void 0,\"DER data\");let n=0;if(t<0||t>255)throw new f(\"tlv.decode: wrong tag\");if(e.length<2||e[n++]!==t)throw new f(\"tlv.decode: wrong tlv\");let r=e[n++],o=!!(r&128),i=0;if(!o)i=r;else{let c=r&127;if(!c)throw new f(\"tlv.decode(long): indefinite length not supported\");if(c>4)throw new f(\"tlv.decode(long): byte length is too big\");let u=e.subarray(n,n+c);if(u.length!==c)throw new f(\"tlv.decode: length bytes not complete\");if(u[0]===0)throw new f(\"tlv.decode(long): zero leftmost byte\");for(let l of u)i=i<<8|l;if(n+=c,i<128)throw new f(\"tlv.decode(long): not minimal encoding\")}let s=e.subarray(n,n+i);if(s.length!==i)throw new f(\"tlv.decode: wrong value length\");return{v:s,l:e.subarray(n+i)}}},_int:{encode(t){let{Err:e}=Zt;if(Ue(t),t<wr)throw new e(\"integer: negative integers are not allowed\");let f=ue(t);if(Number.parseInt(f[0],16)&8&&(f=\"00\"+f),f.length&1)throw new e(\"unexpected DER parsing assertion: unpadded hex\");return f},decode(t){let{Err:e}=Zt;if(t.length<1)throw new e(\"invalid signature integer: empty\");if(t[0]&128)throw new e(\"invalid signature integer: negative\");if(t.length>1&&t[0]===0&&!(t[1]&128))throw new e(\"invalid signature integer: unnecessary leading zero\");return Ct(t)}},toSig(t,e){let{Err:f,_int:n,_tlv:r}=Zt;if(e!==void 0&&(Yt(e,\"maxScalarBytes\"),e<1))throw new f(\"invalid signature: maxScalarBytes must be positive\");let o=wt(t,void 0,\"signature\"),{v:i,l:s}=r.decode(48,o);if(s.length)throw new f(\"invalid signature: left bytes after parsing\");let{v:c,l:u}=r.decode(2,i),{v:l,l:h}=r.decode(2,u);if(h.length)throw new f(\"invalid signature: left bytes after parsing\");if(e!==void 0&&(c.length>e||l.length>e))throw new f(\"invalid signature: integer too large\");return{r:n.decode(c),s:n.decode(l)}},hexFromSig(t){let{_tlv:e,_int:f}=Zt;Ht(t,{r:\"bigint\",s:\"bigint\"},{},\"sig\");let n=e.encode(2,f.encode(t.r)),r=e.encode(2,f.encode(t.s)),o=n+r;return e.encode(48,o)}},qe=(Object.freeze(Zt._tlv),Object.freeze(Zt._int),Object.freeze(Zt));var uf=(t,e)=>(t+(t>=0?e:-e)/af)/e;function br(t,e,f){fn(\"scalar\",t,Vt,f);let[[n,r],[o,i]]=e,s=uf(i*t,f),c=uf(-r*t,f),u=t-s*n-c*o,l=-s*r-c*i,h=u<Vt,a=l<Vt;h&&(u=-u),a&&(l=-l);let d=ae(Math.ceil(fe(f)/2))+ee;if(u<Vt||u>=d||l<Vt||l>=d)throw new Error(\"splitScalar (endomorphism): failed for k\");return{k1neg:h,k1:u,k2neg:a,k2:l}}function yn(t){if(typeof t!=\"string\")throw new TypeError(\"Signature format must be a string, got type=\"+typeof t);if(![\"compact\",\"recovered\",\"der\"].includes(t))throw new RangeError('Signature format must be \"compact\", \"recovered\", or \"der\"');return t}function pn(t,e){Ht(t);let f={};for(let n of Object.keys(e)){let r=at(t,n);f[n]=r===void 0?e[n]:r}return Tt(f.lowS,\"lowS\"),Tt(f.prehash,\"prehash\"),f.format!==void 0&&yn(f.format),f}var Vt=BigInt(0),ee=BigInt(1),af=BigInt(2),Ce=BigInt(3),mr=BigInt(4);function hf(t,e={}){let f=cf(\"weierstrass\",t,e),n=f.Fp,r=f.Fn,o=f.CURVE,{h:i,n:s}=o;Ht(e,{},{allowInfinityPoint:\"boolean\",clearCofactor:\"function\",isTorsionFree:\"function\",fromBytes:\"function\",toBytes:\"function\",endo:\"object\",randomBytes:\"function\"});let c=at(e,\"endo\"),u=at(e,\"allowInfinityPoint\"),l=at(e,\"clearCofactor\"),h=at(e,\"isTorsionFree\"),a=at(e,\"fromBytes\"),d=at(e,\"toBytes\"),p=at(e,\"randomBytes\")??Le,m;if(c){let w=at(c,\"beta\"),x=at(c,\"basises\");if(!n.is0(o.a)||typeof w!=\"bigint\"||!Array.isArray(x))throw new Error('invalid endo: expected \"beta\": bigint and \"basises\": array');m={beta:w,basises:x.map(g=>[...g])}}let y=xf(n,r);function S(){if(!n.isOdd)throw new Error(\"compression is not supported: Field does not have .isOdd()\")}function N(w,x,g){if(x.is0()){if(!u)throw new RangeError(\"bad point: ZERO\");return Uint8Array.of(0)}let{x:b,y:T}=x.toAffine(),I=n.toBytes(b);if(Tt(g,\"isCompressed\"),g){S();let v=!n.isOdd(T);return zt(df(v),I)}else return zt(Uint8Array.of(4),I,n.toBytes(T))}function st(w){wt(w,void 0,\"Point\");let{publicKey:x,publicKeyUncompressed:g}=y,b=w.length,T=w[0],I=w.subarray(1);if(u&&b===1&&T===0)return{x:n.ZERO,y:n.ZERO};if(b===x&&(T===2||T===3)){let v=n.fromBytes(I);if(!n.isValid(v))throw new RangeError(\"bad point: is not on curve, wrong x\");let L=ht(v),H;try{H=n.sqrt(L)}catch(F){let ct=F instanceof Error?\": \"+F.message:\"\";throw new RangeError(\"bad point: is not on curve, sqrt error\"+ct)}if(n.is0(H))throw new RangeError(\"bad point: y=0\");S();let X=n.isOdd(H);return(T&1)===1!==X&&(H=n.neg(H)),{x:v,y:H}}else if(b===g&&T===4){let v=n.BYTES,L=n.fromBytes(I.subarray(0,v)),H=n.fromBytes(I.subarray(v,v*2));if(!It(L,H))throw new RangeError(\"bad point: is not on curve\");if(n.is0(H))throw new RangeError(\"bad point: y=0\");return{x:L,y:H}}else throw new RangeError(`bad point: got length ${b}, expected compressed=${x} or uncompressed=${g}`)}let bt=d===void 0?N:d,Bt=a===void 0?st:a,vt=n.mul(o.b,Ce),pt=n.is0(o.a)?w=>n.ZERO:w=>n.mul(o.a,w),Pt=n.eql(o.a,n.neg(n.mul(n.ONE,Ce))),Ot=o.b;function ht(w){let x=n.sqr(w),g=n.mul(x,w);return n.add(n.add(g,n.mul(w,o.a)),o.b)}function It(w,x){let g=n.sqr(x),b=ht(w);return n.eql(g,b)}if(!It(o.Gx,o.Gy))throw new Error(\"bad curve params: generator point\");let St=n.mul(n.pow(o.a,Ce),mr),jt=n.mul(n.sqr(o.b),BigInt(27));if(n.is0(n.add(St,jt)))throw new Error(\"bad curve params: a or b\");function Y(w,x,g=!1){if(!n.isValid(x)||g&&n.is0(x))throw new RangeError(`bad point coordinate ${w}`);return typeof x==\"object\"&&x!==null?n.create(x):x}function it(w){if(!(w instanceof xt))throw new Error(\"Weierstrass Point expected\")}function dt(w){if(!m||!m.basises)throw new Error(\"no endo\");return br(w,m.basises,r.ORDER)}function _t(w,x,g,b){if(!r.isValid(b))throw new RangeError(\"invalid scalar: out of range\");if(m){let{k1neg:T,k1:I,k2neg:v,k2:L}=dt(b),H=new xt(n.mul(g.X,m.beta),g.Y,g.Z);w.push(T?g.negate():g,v?H.negate():H),x.push(I,L)}else w.push(g),x.push(b)}let At=new WeakSet,R=class R{constructor(x,g,b){k(this,\"X\");k(this,\"Y\");k(this,\"Z\");this.X=Y(\"x\",x),this.Y=Y(\"y\",g,!0),this.Z=Y(\"z\",b),Object.freeze(this)}static CURVE(){return o}static fromAffine(x){let{x:g,y:b}=x||{};if(!x||!n.isValid(g)||!n.isValid(b))throw new Error(\"invalid affine point\");if(x instanceof R)throw new Error(\"projective point not allowed\");return n.is0(g)&&n.is0(b)?R.ZERO:new R(g,b,n.ONE)}static fromBytes(x){let g=R.fromAffine(Bt(wt(x,void 0,\"point\")));return g.assertValidity(),g}static fromHex(x){return R.fromBytes(Se(x))}get x(){return this.toAffine().x}get y(){return this.toAffine().y}precompute(x=6,g=!0){return Tt(g,\"isLazy\"),Lt.setWindowSize(this,x),g||this.multiply(Ce),this}assertValidity(){let x=this;if(x.is0()){if(u&&n.is0(x.X)&&n.is0(x.Z))return;throw new RangeError(\"bad point: ZERO\")}if(At.has(x))return;let{X:g,Y:b,Z:T}=x,I=n.sqr(T),v=n.mul(n.sqr(b),T),L=n.mul(n.sqr(g),g),H=n.add(n.add(L,pt(n.mul(g,I))),n.mul(o.b,n.mul(I,T)));if(!n.eql(v,H))throw new RangeError(\"bad point: equation left != right\");if(!x.isTorsionFree())throw new RangeError(\"bad point: not in prime-order subgroup\");At.add(x)}hasEvenY(){let{y:x}=this.toAffine();if(!n.isOdd)throw new Error(\"Field doesn't support isOdd\");return!n.isOdd(x)}equals(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x,H=n.eql(n.mul(g,L),n.mul(I,T)),X=n.eql(n.mul(b,L),n.mul(v,T));return H&&X}negate(){return new R(this.X,n.neg(this.Y),this.Z)}double(){let{X:x,Y:g,Z:b}=this;if(Pt){let F=n.sqr(x),ct=n.sqr(g),ft=n.sqr(b),ut=n.mul(x,g);ut=n.addN(ut,ut);let U=n.mul(x,b);U=n.addN(U,U);let V=n.mul(Ot,ft);V=n.subN(V,U);let lt=n.addN(V,V);return V=n.addN(lt,V),lt=n.subN(ct,V),V=n.addN(ct,V),V=n.mul(lt,V),lt=n.mul(lt,ut),ut=n.addN(ft,ft),ft=n.addN(ft,ut),U=n.mul(Ot,U),U=n.subN(U,ft),U=n.subN(U,F),ut=n.addN(U,U),U=n.addN(U,ut),ut=n.addN(F,F),F=n.addN(ut,F),F=n.subN(F,ft),F=n.mul(F,U),V=n.add(V,F),F=n.mul(g,b),F=n.addN(F,F),U=n.mul(F,U),lt=n.sub(lt,U),U=n.mul(F,ct),U=n.add(U,U),U=n.add(U,U),new R(lt,V,U)}let T=n.ZERO,I=n.ZERO,v=n.ZERO,L=n.mul(x,x),H=n.mul(g,g),X=n.mul(b,b),K=n.mul(x,g);return K=n.add(K,K),v=n.mul(x,b),v=n.add(v,v),T=pt(v),I=n.mul(vt,X),I=n.add(T,I),T=n.sub(H,I),I=n.add(H,I),I=n.mul(T,I),T=n.mul(K,T),v=n.mul(vt,v),X=pt(X),K=n.sub(L,X),K=pt(K),K=n.add(K,v),v=n.add(L,L),L=n.add(v,L),L=n.add(L,X),L=n.mul(L,K),I=n.add(I,L),X=n.mul(g,b),X=n.add(X,X),L=n.mul(X,K),T=n.sub(T,L),v=n.mul(X,H),v=n.add(v,v),v=n.add(v,v),new R(T,I,v)}add(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x;if(Pt){let lt=n.mul(g,I),yt=n.mul(b,v),gt=n.mul(T,L),Mt=n.addN(g,b),Rt=n.addN(I,v);Mt=n.mul(Mt,Rt),Rt=n.addN(lt,yt),Mt=n.subN(Mt,Rt),Rt=n.addN(b,T);let rt=n.addN(v,L);Rt=n.mul(Rt,rt),rt=n.addN(yt,gt),Rt=n.subN(Rt,rt),rt=n.addN(g,T);let j=n.addN(I,L);rt=n.mul(rt,j),j=n.addN(lt,gt),j=n.subN(rt,j);let q=n.mul(Ot,gt);return rt=n.subN(j,q),q=n.addN(rt,rt),rt=n.addN(rt,q),q=n.subN(yt,rt),rt=n.addN(yt,rt),j=n.mul(Ot,j),yt=n.addN(gt,gt),gt=n.addN(yt,gt),j=n.subN(j,gt),j=n.subN(j,lt),yt=n.addN(j,j),j=n.addN(yt,j),yt=n.addN(lt,lt),lt=n.addN(yt,lt),lt=n.subN(lt,gt),yt=n.mul(Rt,j),gt=n.mul(lt,j),j=n.mul(rt,q),j=n.add(j,gt),rt=n.mul(Mt,rt),rt=n.sub(rt,yt),q=n.mul(Rt,q),yt=n.mul(Mt,lt),q=n.add(q,yt),new R(rt,j,q)}let H=n.ZERO,X=n.ZERO,K=n.ZERO,F=n.mul(g,I),ct=n.mul(b,v),ft=n.mul(T,L),ut=n.add(g,b),U=n.add(I,v);ut=n.mul(ut,U),U=n.add(F,ct),ut=n.sub(ut,U),U=n.add(g,T);let V=n.add(I,L);return U=n.mul(U,V),V=n.add(F,ft),U=n.sub(U,V),V=n.add(b,T),H=n.add(v,L),V=n.mul(V,H),H=n.add(ct,ft),V=n.sub(V,H),K=pt(U),H=n.mul(vt,ft),K=n.add(H,K),H=n.sub(ct,K),K=n.add(ct,K),X=n.mul(H,K),ct=n.add(F,F),ct=n.add(ct,F),ft=pt(ft),U=n.mul(vt,U),ct=n.add(ct,ft),ft=n.sub(F,ft),ft=pt(ft),U=n.add(U,ft),F=n.mul(ct,U),X=n.add(X,F),F=n.mul(V,U),H=n.mul(ut,H),H=n.sub(H,F),F=n.mul(ut,ct),K=n.mul(V,K),K=n.add(K,F),new R(H,X,K)}subtract(x){return it(x),this.add(x.negate())}is0(){return this.equals(R.ZERO)}multiply(x){if(!r.isValidNot0(x))throw new RangeError(\"invalid scalar: out of range\");let{p:g,f:b}=Lt.mulSecret(this,x,i,Ft);return Ft([g,b])[0]}multiplyUnsafe(x){let g=this,b=x;if(!r.isValid(b))throw new RangeError(\"invalid scalar: out of range\");if(b===Vt||g.is0())return R.ZERO;if(b===ee)return g;if(Lt.hasWindowSize(this))return Lt.mulUnsafe(g,b,Ft);let T=[],I=[];return _t(T,I,g,b),Fe(R,T,I)}mulAddUnsafe(x,g,b){it(g);let T=[],I=[];return _t(T,I,this,x),_t(T,I,g,b),Fe(R,T,I)}toAffine(x){let g=this,b=x;if(b!=null&&!n.isValid(b))throw new RangeError('\"invertedZ\" expected valid field element');let{X:T,Y:I,Z:v}=g;if(n.eql(v,n.ONE))return{x:T,y:I};let L=g.is0();b==null&&(b=L?n.ONE:n.inv(v));let H=n.mul(T,b),X=n.mul(I,b),K=n.mul(v,b);if(L)return{x:n.ZERO,y:n.ZERO};if(!n.eql(K,n.ONE))throw new Error(\"invZ was invalid\");return{x:H,y:X}}isTorsionFree(){return i===ee?!0:h?h(R,this):Lt.mulUnsafe(this,s).is0()}clearCofactor(){return i===ee?this:l?l(R,this):i<r.ORDER?this.multiplyUnsafe(i):Lt.mulUnsafe(this,i,Ft)}isSmallOrder(){return i===ee?this.is0():this.clearCofactor().is0()}toBytes(x=!0){return Tt(x,\"isCompressed\"),this.assertValidity(),bt(R,this,x)}toHex(x=!0){return Je(this.toBytes(x))}toString(){return`<Point ${this.is0()?\"ZERO\":this.toHex()}>`}};k(R,\"BASE\",new R(o.Gx,o.Gy,n.ONE)),k(R,\"ZERO\",new R(n.ZERO,n.ONE,n.ZERO)),k(R,\"Fp\",n),k(R,\"Fn\",r);let xt=R,Ft=w=>rf(xt,w),Lt=new De(xt,p);return Lt.bits>=6&&xt.BASE.precompute(6),Object.freeze(xt.prototype),Object.freeze(xt),xt}function df(t){return Uint8Array.of(t?2:3)}function xf(t,e){return{secretKey:e.BYTES,publicKey:1+t.BYTES,publicKeyUncompressed:1+2*t.BYTES,publicKeyHasPrefix:!0,signature:2*e.BYTES}}function Er(t,e={}){oe(t),Ht(e,{},{randomBytes:\"function\"});let{Fn:f}=t,n=at(e,\"randomBytes\")??Le,r=Object.assign(xf(t.Fp,f),{seed:Math.max(He(f.ORDER),16)});function o(d){try{let p=f.fromBytes(d);return f.isValidNot0(p)}catch{return!1}}function i(d,p){let{publicKey:m,publicKeyUncompressed:y}=r;p!==void 0&&Tt(p,\"isCompressed\");try{let S=d.length;return p===!0&&S!==m||p===!1&&S!==y?!1:!t.fromBytes(d).is0()}catch{return!1}}function s(d){return d=d===void 0?n(r.seed):d,ln(wt(d,r.seed,\"seed\"),f.ORDER)}function c(d,p=!0){return t.BASE.multiply(f.fromBytes(d)).toBytes(p)}function u(d){let{secretKey:p,publicKey:m,publicKeyUncompressed:y}=r,S=f._lengths;if(!ne(d))return;let N=wt(d,void 0,\"key\").length,st=N===m||N===y,bt=N===p||!!S?.includes(N);if(!(st&&bt))return st}function l(d,p,m=!0){if(u(d)===!0)throw new Error(\"first arg must be private key\");if(u(p)===!1)throw new Error(\"second arg must be public key\");let y=f.fromBytes(d),S=t.fromBytes(p);if(S.is0())throw new Error(\"invalid public key: point at infinity\");return S.multiply(y).toBytes(m)}let h={isValidSecretKey:o,isValidPublicKey:i,randomSecretKey:s},a=lf(s,c);return Object.freeze(h),Object.freeze(r),Object.freeze({getPublicKey:c,getSharedSecret:l,keygen:a,Point:t,utils:h,lengths:r})}function pf(t,e,f={}){oe(t);let n=e;Qt(n),Ht(f,{},{hmac:\"function\",lowS:\"boolean\",randomBytes:\"function\",bits2int:\"function\",bits2int_modN:\"function\"});let r=Object.create(null);for(let R of[\"hmac\",\"lowS\",\"randomBytes\",\"bits2int\",\"bits2int_modN\"]){let w=at(f,R);w!==void 0&&(r[R]=w)}let o=r.randomBytes===void 0?Le:r.randomBytes,i=r.hmac===void 0?(R,w)=>de(n,R,w):r.hmac,{Fp:s,Fn:c}=t,{ORDER:u,BITS:l}=c,h=He(u),a=dn(o,h),{keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S}=Er(t,r),N={prehash:!0,lowS:typeof r.lowS==\"boolean\"?r.lowS:!0,format:\"compact\",extraEntropy:!1},st=u*af+ee<s.ORDER;function bt(R){let w=u>>ee;return R>w}function Bt(R,w){if(!c.isValidNot0(w))throw new Error(`invalid signature ${R}: out of range 1..Point.Fn.ORDER`);return w}function vt(){if(!s.isOdd)throw new Error(\"Field doesn't support isOdd\")}function pt(R,w,x){return vt(),(R===x?0:2)|Number(s.isOdd(w))}function Pt(){if(st)throw new Error('\"recovered\" sig type is not supported for cofactor >2 curves')}function Ot(R,w){yn(w);let x=S.signature,g=w===\"compact\"?x:w===\"recovered\"?x+1:void 0;return wt(R,g)}class ht{constructor(w,x,g){k(this,\"r\");k(this,\"s\");k(this,\"recovery\");if(this.r=Bt(\"r\",w),this.s=Bt(\"s\",x),g!=null){if(Pt(),![0,1,2,3].includes(g))throw new Error(\"invalid recovery id\");this.recovery=g}Object.freeze(this)}static fromBytes(w,x=N.format){Ot(w,x);let g;if(x===\"der\"){if(w.length>2*c.BYTES+16)throw new qe.Err(\"invalid signature: DER signature too long\");let{r:v,s:L}=qe.toSig(wt(w),c.BYTES+1);return new ht(v,L)}x===\"recovered\"&&(g=w[0],x=\"compact\",w=w.subarray(1));let b=S.signature/2,T=w.subarray(0,b),I=w.subarray(b,b*2);return new ht(c.fromBytes(T),c.fromBytes(I),g)}static fromHex(w,x){return this.fromBytes(Se(w),x)}assertRecovery(){let{recovery:w}=this;if(w==null)throw new Error(\"invalid recovery id: must be present\");return w}addRecoveryBit(w){return new ht(this.r,this.s,w)}recoverPublicKey(w){let{r:x,s:g}=this,b=this.assertRecovery(),T=b===2||b===3?x+u:x;if(!s.isValid(T))throw new Error(\"invalid recovery id: sig.r+curve.n != R.x\");let I=s.toBytes(T),v=t.fromBytes(zt(df((b&1)===0),I)),L=c.inv(T),H=St(wt(w,void 0,\"msgHash\")),X=c.create(-H*L),K=c.create(g*L),F=t.BASE.mulAddUnsafe(X,v,K);if(F.is0())throw new Error(\"invalid recovery: point at infinify\");return F.assertValidity(),F}hasHighS(){return bt(this.s)}toBytes(w=N.format){if(yn(w),w===\"der\")return Se(qe.hexFromSig(this));let{r:x,s:g}=this,b=c.toBytes(x),T=c.toBytes(g);return w===\"recovered\"?(Pt(),zt(Uint8Array.of(this.assertRecovery()),b,T)):zt(b,T)}toHex(w){return Je(this.toBytes(w))}}Object.freeze(ht.prototype),Object.freeze(ht);let It=r.bits2int===void 0?function(w){if(w.length>8192)throw new Error(\"input is too large\");let x=Ct(w),g=w.length*8-l;return g>0?x>>BigInt(g):x}:r.bits2int,St=r.bits2int_modN===void 0?function(w){return c.create(It(w))}:r.bits2int_modN,jt=ae(l);function Y(R){return fn(\"num < 2^\"+l,R,Vt,jt),c.toBytes(R)}function it(R,w){return wt(R,void 0,\"message\"),w?wt(n(R),void 0,\"prehashed message\"):R}function dt(R,w,x){let{lowS:g,prehash:b,extraEntropy:T,format:I}=pn(x,N);R=it(R,b);let v=St(R),L=c.fromBytes(w);if(!c.isValidNot0(L))throw new Error(\"invalid private key\");let H=[Y(L),Y(v)];if(T!==!1){let ct=T===!0?o(S.secretKey):T;H.push(wt(ct,void 0,\"extraEntropy\"))}let X=zt(...H),K=v;function F(ct){let ft=It(ct);if(!c.isValidNot0(ft))return;let ut=t.BASE.multiply(ft).toAffine(),U=c.create(ut.x);if(U===Vt)return;let V;if(a!==void 0){let gt=Ct(ln(a(h),u)),Mt=c.inv(c.mul(gt,ft)),Rt=c.mul(gt,K),rt=c.mul(gt,L);V=c.create(Mt*c.create(Rt+rt*U))}else{let gt=Gn(ft,u);V=c.create(gt*c.create(K+U*L))}if(V===Vt)return;let lt=pt(ut.x,ut.y,U),yt=V;return g&&bt(V)&&(yt=c.neg(V),lt^=1),new ht(U,yt,st?void 0:lt)}return{seed:X,k2sig:F,format:I}}function _t(R,w,x={}){let{seed:g,k2sig:b,format:T}=dt(R,w,x);return Pn(n.outputLen,c.BYTES,i)(g,b).toBytes(T)}let At;function xt(){if(At!==void 0)return At;let R=[],w=[[t.BASE,!0],[t.BASE,!1],[t.ZERO,!0]];for(let[x,g]of w)try{let b=x.toBytes(g).length;R.includes(b)||R.push(b)}catch{}return At=R}function Ft(R,w,x,g={}){let{lowS:b,prehash:T,format:I}=pn(g,N);x=wt(x,void 0,\"publicKey\");let v=xt();if(!v.includes(x.length))throw new RangeError(`\"publicKey\" expected Uint8Array of length ${v.join(\" or \")}, got length=${x.length}`);if(w=it(w,T),!ne(R)){let L=R instanceof ht?\", use sig.toBytes()\":\"\";throw new TypeError(\"verify expects Uint8Array signature\"+L)}Ot(R,I);try{let L=ht.fromBytes(R,I),H=t.fromBytes(x);if(H.is0()||b&&L.hasHighS())return!1;let{r:X,s:K}=L,F=St(w),ct=c.inv(K),ft=c.create(F*ct),ut=c.create(X*ct),U=t.BASE.mulAddUnsafe(ft,H,ut);if(U.is0())return!1;let V=U.toAffine();return!(c.create(V.x)!==X||I===\"recovered\"&&L.recovery!==pt(V.x,V.y,X))}catch{return!1}}function Lt(R,w,x={}){let{prehash:g}=pn(x,N);return w=it(w,g),ht.fromBytes(R,\"recovered\").recoverPublicKey(w).toBytes()}return Object.freeze({keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S,Point:t,sign:_t,verify:Ft,recoverPublicKey:Lt,Signature:ht,hash:n})}var Br={p:BigInt(\"0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff\"),n:BigInt(\"0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551\"),h:BigInt(1),a:BigInt(\"0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc\"),b:BigInt(\"0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b\"),Gx:BigInt(\"0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296\"),Gy:BigInt(\"0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5\")};var Ar=hf(Br),yf=pf(Ar,Te);var xe=Uint8Array.of(0),Or=Uint8Array.of();function _r(t,e,f,n=32,r){Qt(t),mt(n,\"length\"),Ut(e,void 0,\"prk\");let o=t.outputLen;if(e.length<o)throw new Error('\"prk\" must be at least HashLen octets');if(n>255*o)throw new Error(\"Length must be <= 255*HashLen\");let i=Math.ceil(n/o);if(f===void 0?f=Or:Ut(f,void 0,\"info\"),!i)return r&&qt(e),new Uint8Array;let s=r&&i===1?e:new Uint8Array(i*o),{iHash:c,oHash:u}=de.create(t,e),l=r?e:new Uint8Array(o),h=i>1?r?.iHash||t.create():void 0;for(let d=0;d<i-1;d++){xe[0]=d+1;let p=c._cloneInto(h);d&&p.update(l),p.update(f).update(xe).digestInto(l),u._cloneInto(h).update(l).digestInto(l),s.set(l,o*d)}if(xe[0]=i,i>1&&c.update(l),c.update(f).update(xe).digestInto(l),u.update(l).digestInto(l),s.set(l,o*(i-1)),c.destroy(),u.destroy(),h?.destroy(),l!==s&&qt(l),qt(xe),n===s.length)return s;let a=s.slice(0,n);return qt(s),a}var gf=(t,e,f,n,r)=>{Qt(t),mt(r,\"length\"),f===void 0&&(f=new Uint8Array(t.outputLen));let o=de.create(t,f).update(e);return _r(t,o.digest(),n,r,o)};function gn(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name===\"Uint8Array\"&&\"BYTES_PER_ELEMENT\"in t&&t.BYTES_PER_ELEMENT===1}var wn=t=>t?`\"${t}\" `:\"\";function wf(t,e=\"\"){if(typeof t!=\"number\")throw new TypeError(wn(e)+\"expected number, got \"+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(wn(e)+\"expected integer >= 0, got \"+t);return t}function Dt(t,e,f=\"\"){if(gn(t)&&(e===void 0||t.length===e))return t;e!==void 0&&wf(e,\"length\");let n=gn(t),r=e!==void 0?` of length ${e}`:\"\",o=n?`length=${t.length}`:`type=${typeof t}`,i=wn(f)+\"expected Uint8Array\"+r+\", got \"+o;throw n?new RangeError(i):new TypeError(i)}function bf(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}var mf=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function W(t){return t<<24&4278190080|t<<8&16711680|t>>>8&65280|t>>>24&255}function Ef(t,e){if(t=Dt(t),e=Dt(e),t.length!==e.length)return!1;let f=0;for(let n=0;n<t.length;n++)f|=t[n]^e[n];return f===0}function bn(t,e,f=0){for(let n=f;n<t.length;n++)if(gn(t[n]))throw new TypeError(e?\"AAD expected as a single argument\":\"AAD not supported\")}function Rr(t){if(!t)return!0;let e=new Error(\"cannot encrypt() twice with same key + nonce\");throw Object.defineProperty(e,\"code\",{value:\"ERR_CIPHER_ENCRYPT_TWICE\"}),e}var Bf=(t,e)=>{function f(n,...r){if(Dt(n,void 0,\"key\"),t.nonceLength!==void 0){let h=r[0];Dt(h,t.varSizeNonce?void 0:t.nonceLength,\"nonce\"),r[0]=Af(h)}let o=t.tagLength,i=t.nonceLength!==void 0?1:0;t.withAAD||bn(r,!1,i),t.withAAD&&r[i]!==void 0&&Dt(r[i],void 0,\"AAD\");let s=e(n,...r),c=(h,a)=>{if(a!==void 0){if(h!==2)throw new TypeError(\"cipher output not supported\");Dt(a,void 0,\"output\")}},u=!1;return{encrypt(h,a){return u=Rr(u),Dt(h,void 0,\"data\"),c(s.encrypt.length,a),s.encrypt(h,a)},decrypt(h,a){if(Dt(h,void 0,\"data\"),o&&h.length<o)throw new Error('\"ciphertext\" expected length >= tagLength='+o);return c(s.decrypt.length,a),s.decrypt(h,a)}}}return Object.assign(f,t),f};function Af(t){Dt(t);let e=new Uint8Array(t.length);return e.set(t),e}var ye=16,Tr=512,vr=(()=>{let t=new Int32Array(256);for(let e=0;e<256;e++){let f=0;for(let n=0;n<8;n++)e&1<<n&&(f^=3774873600>>>7-n);t[e]=f}return t})(),C=new Int32Array(1024),P=new Int32Array(1024),z=new Int32Array(1024),Z=new Int32Array(1024),D=new Int32Array(4),kt=new Uint8Array(ye),Wt=(t,e)=>t[e]<<24|t[e+1]<<16|t[e+2]<<8|t[e+3],Gt=(t,e)=>t[e+3]<<24|t[e+2]<<16|t[e+1]<<8|t[e],Pe=(t,e,f)=>{t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f};function Ir(t,e,f,n,r,o,i,s,c,u){let l=1<<o;for(let h=0;h<r;h++){let a=h*l;t[a]=0,e[a]=0,f[a]=0,n[a]=0;for(let d=l>>>1;d>=1;d>>>=1){let p=a+d;t[p]=i,e[p]=s,f[p]=c,n[p]=u;let m=-(u&1);u=u>>>1|c<<31,c=c>>>1|s<<31,s=s>>>1|i<<31,i=i>>>1^3774873600&m}for(let d=2;d<l;d<<=1){let p=a+d,m=t[p],y=e[p],S=f[p],N=n[p];for(let st=1;st<d;st++){let bt=a+st,Bt=p+st;t[Bt]=m^t[bt],e[Bt]=y^e[bt],f[Bt]=S^f[bt],n[Bt]=N^n[bt]}}}}function pe(t,e,f,n,r,o,i,s,c){let u=0,l=0,h=0,a=0;for(let d=3;d>=0;d--){let p=d===3?c:d===2?s:d===1?i:o;if(r){if(d<3){let st=a;a=h,h=l,l=u^st<<31^st<<30^st<<25,u=st^st>>>1^st>>>2^st>>>7}let m=p>>>24,y=(p>>>16&255)+256,S=(p>>>8&255)+512,N=(p&255)+768;u^=t[m]^t[y]^t[S]^t[N],l^=e[m]^e[y]^e[S]^e[N],h^=f[m]^f[y]^f[S]^f[N],a^=n[m]^n[y]^n[S]^n[N]}else for(let m=0;m<4;m++){let y=vr[a&255];a=a>>>8|h<<24,h=h>>>8|l<<24,l=l>>>8|u<<24,u=u>>>8^y;let S=p>>>4&15,N=(p&15)+16;u^=t[S]^t[N],l^=e[S]^e[N],h^=f[S]^f[N],a^=n[S]^n[N],p>>>=8}}D[0]=u,D[1]=l,D[2]=h,D[3]=a}function Of(t,e,f){let n=D[0],r=D[1],o=D[2],i=D[3];if(f)for(let s=0;s<e;s+=16){let c=i>>>24^t[s+3],u=((i>>>16^t[s+2])&255)+256,l=((i>>>8^t[s+1])&255)+512,h=((i^t[s])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+7],u=((o>>>16^t[s+6])&255)+256,l=((o>>>8^t[s+5])&255)+512,h=((o^t[s+4])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+11],u=((r>>>16^t[s+10])&255)+256,l=((r>>>8^t[s+9])&255)+512,h=((r^t[s+8])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s+15],u=((n>>>16^t[s+14])&255)+256,l=((n>>>8^t[s+13])&255)+512,h=((n^t[s+12])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}else for(let s=0;s<e;s+=16){let c=i>>>24^t[s+12],u=((i>>>16^t[s+13])&255)+256,l=((i>>>8^t[s+14])&255)+512,h=((i^t[s+15])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+8],u=((o>>>16^t[s+9])&255)+256,l=((o>>>8^t[s+10])&255)+512,h=((o^t[s+11])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+4],u=((r>>>16^t[s+5])&255)+256,l=((r>>>8^t[s+6])&255)+512,h=((r^t[s+7])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s],u=((n>>>16^t[s+1])&255)+256,l=((n>>>8^t[s+2])&255)+512,h=((n^t[s+3])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}D[0]=n,D[1]=r,D[2]=o,D[3]=i}function _f(t,e,f,n,r){D[0]=0,D[1]=0,D[2]=0,D[3]=0;let o=r>Tr;return Ir(C,P,z,Z,o?4:2,o?8:4,t,e,f,n),o?1024:32}function Rf(){D[0]=0,D[1]=0,D[2]=0,D[3]=0}function se(t,e,f){let n=e.length,r=n-n%ye;if(r>0)if(t===1024)Of(e,r,f);else for(let o=0;o<r;o+=ye)f?pe(C,P,z,Z,!1,D[0]^Gt(e,o+12),D[1]^Gt(e,o+8),D[2]^Gt(e,o+4),D[3]^Gt(e,o)):pe(C,P,z,Z,!1,D[0]^Wt(e,o),D[1]^Wt(e,o+4),D[2]^Wt(e,o+8),D[3]^Wt(e,o+12));if(r<n){kt.fill(0),kt.set(e.subarray(r));try{t===1024?Of(kt,ye,f):f?pe(C,P,z,Z,!1,D[0]^Gt(kt,12),D[1]^Gt(kt,8),D[2]^Gt(kt,4),D[3]^Gt(kt,0)):pe(C,P,z,Z,!1,D[0]^Wt(kt,0),D[1]^Wt(kt,4),D[2]^Wt(kt,8),D[3]^Wt(kt,12))}finally{kt.fill(0)}}}function ze(t,e,f,n,r){pe(C,P,z,Z,t===1024,D[0]^e,D[1]^f,D[2]^n,D[3]^r)}function Tf(){return D}function mn(t,e,f,n,r,o,i){Pe(t,e,D[0]^f),Pe(t,e+4,D[1]^n),Pe(t,e+8,D[2]^r),Pe(t,e+12,D[3]^o),i&&t.subarray(e,e+ye).reverse()}function En(t){D.fill(0),kt.fill(0),C.fill(0,0,t),P.fill(0,0,t),z.fill(0,0,t),Z.fill(0,0,t)}var An=16;var Sr=283;function Lr(t){if(![16,24,32].includes(t.length))throw new Error('\"aes key\" expected Uint8Array of length 16/24/32, got length='+t.length)}function On(t){return t<<1^Sr&-(t>>7)}function vf(t,e){let f=0;for(;e>0;e>>=1)f^=t&-(e&1),t=On(t);return f}var $=(()=>{let t=new Uint8Array(256);for(let f=0,n=1;f<256;f++,n^=On(n))t[f]=n;let e=new Uint8Array(256);e[0]=99;for(let f=0;f<255;f++){let n=t[255-f];n|=n<<8,e[t[f]]=(n^n>>4^n>>5^n>>6^n>>7^99)&255}return bf(t),e})();var Ur=t=>t<<24|t>>>8,Nr=t=>t<<8|t>>>24,Ve=t=>{let e=new Int32Array(256);for(let f=0;f<256;f++){let n=$[f],r=vf(n,3)<<24|n<<16|n<<8|vf(n,2);for(let o=0;o<t;o++)r=Nr(r);e[f]=r}return e},B=Ve(0),O=Ve(1),_=Ve(2),A=Ve(3);var kr=(()=>{let t=new Uint8Array(16);for(let e=0,f=1;e<16;e++,f=On(f))t[e]=f;return t})(),E=new Int32Array(60),M=new Int32Array(4),ge=new Int32Array(1024),ie=new Uint8Array(An),Bn=new Uint8Array(An),be=(t,e)=>t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24,we=(t,e,f)=>{t[e]=f,t[e+1]=f>>>8,t[e+2]=f>>>16,t[e+3]=f>>>24},If=t=>$[t&255]|$[t>>>8&255]<<8|$[t>>>16&255]<<16|$[t>>>24]<<24;function Sf(t,e){Dt(t,void 0,\"aes key\"),Lr(t);let f=t.length,n=f>>>2,r=f+28;for(let o=0,i=0;o<n;o++,i+=4)e[o]=be(t,i);for(let o=n;o<r;o++){let i=e[o-1];o%n===0?i=If(Ur(i))^kr[o/n-1]:n>6&&(o&7)===4&&(i=If(i)),e[o]=e[o-n]^i}return r}function Ze(t,e,f,n,r){let o=r-4;t^=E[0],e^=E[1],f^=E[2],n^=E[3];let i=0,s=0,c=0,u=0;for(let l=4;l<o-4;l+=8)i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[l],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[l+1],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[l+2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[l+3],t=B[i&255]^O[s>>>8&255]^_[c>>>16&255]^A[u>>>24]^E[l+4],e=B[s&255]^O[c>>>8&255]^_[u>>>16&255]^A[i>>>24]^E[l+5],f=B[c&255]^O[u>>>8&255]^_[i>>>16&255]^A[s>>>24]^E[l+6],n=B[u&255]^O[i>>>8&255]^_[s>>>16&255]^A[c>>>24]^E[l+7];i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[o-4],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[o-3],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[o-2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[o-1],M[0]=($[i&255]|$[s>>>8&255]<<8|$[c>>>16&255]<<16|$[u>>>24]<<24)^E[o],M[1]=($[s&255]|$[c>>>8&255]<<8|$[u>>>16&255]<<16|$[i>>>24]<<24)^E[o+1],M[2]=($[c&255]|$[u>>>8&255]<<8|$[i>>>16&255]<<16|$[s>>>24]<<24)^E[o+2],M[3]=($[u&255]|$[i>>>8&255]<<8|$[s>>>16&255]<<16|$[c>>>24]<<24)^E[o+3]}function jr(t,e,f,n,r,o,i,s,c,u,l,h,a){let d=E[a],p=E[a+1],m=E[a+2],y=E[a+3],S=E[a+4],N=E[a+5],st=E[a+6],bt=E[a+7],Bt=E[a+8],vt=E[a+9],pt=E[a+10],Pt=E[a+11],Ot=E[a+12],ht=E[a+13],It=E[a+14],St=E[a+15],jt=E[a+16],Y=E[a+17],it=E[a+18],dt=E[a+19],_t=E[a+20],At=E[a+21],xt=E[a+22],Ft=E[a+23],Lt=E[a+24],R=E[a+25],w=E[a+26],x=E[a+27],g=E[a+28],b=E[a+29],T=E[a+30],I=E[a+31],v=E[12],L=E[13],H=E[14],X=E[15],K=E[16],F=E[17],ct=E[18],ft=E[19],ut=E[20],U=E[21],V=E[22],lt=E[23],yt=E[24],gt=E[25],Mt=E[26],Rt=E[27];for(;l<h;l+=4,o++){let rt=t^(s?B[o^i]:A[o^i]),j=e^B[rt&255],q=f^A[rt>>>24],et=n^_[rt>>>16&255],nt=r^O[rt>>>8&255],G=0,Q=0,J=0,tt=0;a>12&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^v,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^L,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^H,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^X,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^K,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^F,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^ct,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^ft,a>20&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^ut,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^U,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^V,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^lt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^yt,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^gt,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^Mt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Rt)),G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^d,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^p,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^m,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^y,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^S,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^N,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^st,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^bt,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Bt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^vt,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^pt,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^Pt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^Ot,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^ht,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^It,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^St,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^jt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^Y,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^it,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^dt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^_t,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^At,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^xt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Ft,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Lt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^R,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^w,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^x,u[l]=c[l]^($[G&255]|$[Q>>>8&255]<<8|$[J>>>16&255]<<16|$[tt>>>24]<<24)^g,u[l+1]=c[l+1]^($[Q&255]|$[J>>>8&255]<<8|$[tt>>>16&255]<<16|$[G>>>24]<<24)^b,u[l+2]=c[l+2]^($[J&255]|$[tt>>>8&255]<<8|$[G>>>16&255]<<16|$[Q>>>24]<<24)^T,u[l+3]=c[l+3]^($[tt&255]|$[G>>>8&255]<<8|$[Q>>>16&255]<<16|$[J>>>24]<<24)^I}}function Lf(t,e,f,n,r,o,i,s,c,u){let l=(e?n:W(i))>>>0;if(u<=8){for(let Y=0;Y<u;Y+=4)if(e?n=l:i=W(l),Ze(n,r,o,i,t),c[Y]=s[Y]^M[0],c[Y+1]=s[Y+1]^M[1],c[Y+2]=s[Y+2]^M[2],c[Y+3]=s[Y+3]^M[3],l=l+1>>>0,!f&&!e&&l===0){let it=W(o)+1>>>0;if(o=W(it),it===0){let dt=W(r)+1>>>0;r=W(dt),dt===0&&(n=W(W(n)+1>>>0))}}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i;return}let h=E[0],a=E[1],d=E[2],p=E[3],m=E[4],y=E[5],S=E[6],N=E[7],st=E[8],bt=E[9],Bt=E[10],vt=E[11],pt=t-32,Pt=e?h&255:p>>>24,Ot,ht,It,St;if(e){let Y=r^a,it=o^d,dt=i^p;Ot=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^m,ht=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^y,It=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^S,St=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^N}else{let Y=n^h,it=r^a,dt=o^d;Ot=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^m,ht=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^y,It=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^S,St=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^N}let jt=0;for(;jt<u;){let Y=l&255,it=256-Y<<2,dt=jt+it<u?jt+it:u,_t,At,xt;if(e){let b=l^h;_t=ht^A[b>>>24],At=It^_[b>>>16&255],xt=St^O[b>>>8&255]}else{let b=W(l)^p;_t=ht^_[b>>>16&255],At=It^O[b>>>8&255],xt=St^B[b&255]}let Ft=O[_t>>>8&255]^_[At>>>16&255]^A[xt>>>24]^st,Lt=B[_t&255]^O[At>>>8&255]^_[xt>>>16&255]^bt,R=B[At&255]^O[xt>>>8&255]^A[_t>>>24]^Bt,w=B[xt&255]^_[_t>>>16&255]^A[At>>>24]^vt;jr(Ot,Ft,Lt,R,w,Y,Pt,e,s,c,jt,dt,pt);let x=dt-jt>>>2,g=l+x>>>0;if(!f&&!e&&g<l){let b=W(o)+1>>>0;if(o=W(b),b===0){let L=W(r)+1>>>0;r=W(L),L===0&&(n=W(W(n)+1>>>0))}let T=n^h,I=r^a,v=o^d;Ot=B[T&255]^O[I>>>8&255]^_[v>>>16&255]^m,ht=B[I&255]^O[v>>>8&255]^A[T>>>24]^y,It=B[v&255]^_[T>>>16&255]^A[I>>>24]^S,St=O[T>>>8&255]^_[I>>>16&255]^A[v>>>24]^N}l=g,jt=dt}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i}var Uf=1073741824;function Nf(t,e,f,n,r,o,i,s,c){let u=s.length,l=u-u%An;if(l>0)if(mf&&((s.byteOffset|c.byteOffset)&3)===0){let h=0;for(;h<l;){let a=l-h>Uf?Uf:l-h,d=a>>>2,p=new Int32Array(s.buffer,s.byteOffset+h,d),m=new Int32Array(c.buffer,c.byteOffset+h,d);Lf(t,e,f,n,r,o,i,p,m,d),n=M[0],r=M[1],o=M[2],i=M[3],h+=a}}else try{let h=0;for(;h<l;){let a=l-h>4096?4096:l-h,d=a>>>2;for(let p=0,m=h;p<d;p++,m+=4)ge[p]=be(s,m);Lf(t,e,f,n,r,o,i,ge,ge,d),n=M[0],r=M[1],o=M[2],i=M[3];for(let p=0,m=h;p<d;p++,m+=4)we(c,m,ge[p]);h+=a}}finally{ge.fill(0)}if(l<u){Ze(n,r,o,i,t);try{we(ie,0,M[0]),we(ie,4,M[1]),we(ie,8,M[2]),we(ie,12,M[3]);for(let h=l,a=0;h<u;h++,a++)c[h]=s[h]^ie[a]}finally{ie.fill(0)}}M[0]=n,M[1]=r,M[2]=o,M[3]=i}function kf(t,e,f,n){let r=e*8,o=f*8,i=Math.floor(r/4294967296)|0,s=r|0,c=Math.floor(o/4294967296)|0,u=o|0;n?ze(t,c,u,i,s):ze(t,i,s,c,u)}var jf=Bf({blockSize:16,nonceLength:12,tagLength:16,withAAD:!0,varSizeNonce:!0},function(e,f,n,...r){if(bn(r,!0),f.length<8)throw new Error(\"aes/gcm: invalid nonce length\");let o=16,i=f.length===12;function s(c,u){let l=n?n.length:0;Ze(0,0,0,0,c);let h=i?u+l:u+l+f.length,a=_f(W(M[0]),W(M[1]),W(M[2]),W(M[3]),h),d,p,m,y;if(i)d=be(f,0),p=be(f,4),m=be(f,8),y=16777216;else{se(a,f,!1);let vt=f.length*8;ze(a,0,0,Math.floor(vt/4294967296)|0,vt|0);let pt=Tf();d=W(pt[0]),p=W(pt[1]),m=W(pt[2]),y=W(pt[3]),Rf()}Ze(d,p,m,y,c);let S=W(M[0]),N=W(M[1]),st=W(M[2]),bt=W(M[3]),Bt=W(W(y)+1>>>0);return{wipeLen:a,aadLen:l,j0:d,j1:p,j2:m,c3:Bt,tm0:S,tm1:N,tm2:st,tm3:bt}}return{encrypt(c){let u=c.length,l=0;try{let h=Sf(e,E),a=new Uint8Array(u+o),d=s(h,u);l=d.wipeLen;let p=a.subarray(0,u);return Nf(h,!1,!0,d.j0,d.j1,d.j2,d.c3,c,p),n&&d.aadLen&&se(l,n,!1),u&&se(l,p,!1),kf(l,d.aadLen,u,!1),mn(a,u,d.tm0,d.tm1,d.tm2,d.tm3,!1),a}finally{E.fill(0),M.fill(0),l&&En(l)}},decrypt(c){let u=c.subarray(0,-o),l=c.subarray(-o),h=u.length,a=0;try{let d=Sf(e,E),p=s(d,h);if(a=p.wipeLen,n&&p.aadLen&&se(a,n,!1),h&&se(a,u,!1),kf(a,p.aadLen,h,!1),mn(Bn,0,p.tm0,p.tm1,p.tm2,p.tm3,!1),!Ef(Bn,l))throw new Error(\"aes-gcm: invalid tag\");let m=new Uint8Array(h);return Nf(d,!1,!0,p.j0,p.j1,p.j2,p.c3,u,m),m}finally{E.fill(0),M.fill(0),Bn.fill(0),a&&En(a)}}}});return Pf(Hr);})();\n\n";
const FALLBACK_CFG = {
  protocol: 'dx150-edge-v1',
  origin: 'https://huangguoai.com',
  scopes: {public: 'public', dynamic: 'dynamic', playback: 'playback', user: 'user'},
  publicHeader: 'X-HG-Public-JSON',
  endpoints: {
    videos: '/api/videos', category: '/api/videos/category', ranks: '/api/ranks',
    topics: '/api/topics', tags: '/api/tags', tagVideos: '/api/videos/tag', search: '/api/search',
    posts: '/api/posts', postCategory: '/api/posts/category', postCategories: '/api/site/categories/post',
    login: '/api/account/loginByPassword', playbackSuffix: '/playback', legacyPlay: '/play'
  },
  categories: [
    {title: '短剧', value: 'ai-duanju'}, {title: '漫剧', value: 'ai-manju'},
    {title: '全部原创', value: 'original'}, {title: '原创漫剧', value: 'original-manju'},
    {title: '原创短剧', value: 'original-duanju'}
  ],
  srcVersion: 'builtin'
};
const CATE_LABELS = {'ai-duanju': '短剧', 'ai-manju': '漫剧', 'ai-mogai': 'AI魔改',
  'ai-huanlian': 'AI换脸', 'original': '全部原创'};

function extractWidgetCfg(json) {
  const cfg = JSON.parse(JSON.stringify(FALLBACK_CFG));
  const missing = [];
  const manifest = json && json.manifest;
  const code = json && typeof json.code === 'string' ? json.code : '';
  if (!manifest) missing.push('manifest');
  if (manifest) {
    if (manifest.version) cfg.srcVersion = String(manifest.version);
    else missing.push('manifest.version');
    const origins = manifest.network && manifest.network.origins;
    if (Array.isArray(origins) && origins[0]) cfg.origin = String(origins[0]).replace(/\/+$/, '');
    else missing.push('manifest.network.origins');
    const channels = manifest.catalog && manifest.catalog.channels;
    if (Array.isArray(channels)) {
      // 分类子模块不展示 AI魔改/AI换脸（han 定），生成注入时排除这两类
      const excludedCates = new Set(['ai-mogai', 'ai-huanlian']);
      const cats = channels.filter(c => c && c.id && c.kind === 'video' &&
          !excludedCates.has(String(c.id)) &&
          !['AI魔改', 'AI换脸'].includes(String(c.label || '')))
        .map(c => ({title: CATE_LABELS[c.id] || String(c.label || c.id), value: String(c.id)}));
      if (cats.length) {
        const seen = new Set(cats.map(c => c.value));
        for (const extra of FALLBACK_CFG.categories) {
          if (!seen.has(extra.value)) cats.push(extra);
        }
        const order = FALLBACK_CFG.categories.map(c => c.value);
        cats.sort((a, b) => {
          const ia = order.indexOf(a.value), ib = order.indexOf(b.value);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        cfg.categories = cats;
      }
      else missing.push('manifest.catalog.channels(video)');
    } else missing.push('manifest.catalog.channels');
  }
  const grab = (re, apply, label) => {
    const m = code.match(re);
    if (m) apply(m); else missing.push(label);
  };
  grab(/const PROTOCOL\s*=\s*["']([^"']+)["']/, m => { cfg.protocol = m[1]; }, 'code.PROTOCOL');
  // scope 角色：按调用点语义提取（home->public, search->dynamic, playback, login->user）
  grab(/edgeCall\(\s*["']([\w-]+)["']\s*,\s*["']GET["']\s*,\s*["']\/api\/videos\?/,
    m => { cfg.scopes.public = m[1]; }, 'code.scope.public');
  grab(/edgeCall\(\s*["']([\w-]+)["']\s*,\s*["']GET["']\s*,\s*[^)]*\/api\/search\?/,
    m => { cfg.scopes.dynamic = m[1]; }, 'code.scope.dynamic');
  grab(/edgeCall\(\s*["']([\w-]+)["']\s*,\s*["']POST["']\s*,\s*\x60\/api\/videos\/\$\{[^}]+\}\/episodes\//,
    m => { cfg.scopes.playback = m[1]; }, 'code.scope.playback');
  grab(/edgeCall\(\s*["']([\w-]+)["']\s*,\s*["']POST["']\s*,\s*["'](\/api\/account\/[\w]+)["']/,
    m => { cfg.scopes.user = m[1]; cfg.endpoints.login = m[2]; }, 'code.scope.user/login');
  grab(/["'](X-[\w-]*Public[\w-]*)["']\s*:/, m => { cfg.publicHeader = m[1]; }, 'code.publicHeader');
  const ep = (re, key, label) => grab(re, m => { cfg.endpoints[key] = m[1]; }, label);
  ep(/["'\x60](\/api\/videos)\?page=/, 'videos', 'code.endpoints.videos');
  ep(/["'\x60](\/api\/videos\/category)\//, 'category', 'code.endpoints.category');
  ep(/["'\x60](\/api\/ranks)\//, 'ranks', 'code.endpoints.ranks');
  ep(/["'\x60](\/api\/topics)[?"'\x60]/, 'topics', 'code.endpoints.topics');
  ep(/["'\x60](\/api\/search)\?/, 'search', 'code.endpoints.search');
  ep(/["'\x60](\/api\/tags)["'\x60]/, 'tags', 'code.endpoints.tags');
  ep(/["'\x60](\/api\/videos\/tag)\//, 'tagVideos', 'code.endpoints.tagVideos');
  ep(/\x60(\/api\/posts)\?page=/, 'posts', 'code.endpoints.posts');
  ep(/\x60(\/api\/posts\/category)\//, 'postCategory', 'code.endpoints.postCategory');
  ep(/["'](\/api\/site\/categories\/post)["']/, 'postCategories', 'code.endpoints.postCategories');
  // 信封格式校验：HKDF info 与 AAD 拼接格式变了模板就跟不上，标注出来
  if (!/\$\{PROTOCOL\}\\n\$\{scope\}\\n\$\{h\.site\}\\n\$\{h\.kid\}\\n\$\{h\.sid\}/.test(code)) {
    missing.push('code.hkdfInfoFormat(changed?)');
  }
  if (!/aadUtf8:\s*\x60\$\{sess\.info\}\\nres\\n/.test(code)) {
    missing.push('code.aadFormat(changed?)');
  }
  if (!/type:\s*["']hello["']/.test(code) || !/client_pub/.test(code)) {
    missing.push('code.handshakeFormat(changed?)');
  }
  return {cfg, missing};
}

async function loadSource(env, origin, forceRefresh) {
  // 复用封面配置的拉取与缓存：loadConfig 会把完整 hg.json 存入 memorySource
  await loadConfig(env, origin, forceRefresh);
  if (memorySource && memorySource.json) return memorySource;
  return null;
}

// 专题/标签清单：生成时现拉接口注入筛选参数，随源更新；拉不到则回落
// 「全部」单选项，模块运行时现拉接口兜底（专题默认第一个、标签出全部剧集）。
let memoryCatalog = null; // {topics, tagGroups, fetchedAt}
async function fetchCatalog(cfg, force) {
  if (!force && memoryCatalog && Date.now() - memoryCatalog.fetchedAt < 3600e3) {
    return memoryCatalog;
  }
  const pub = async path => {
    const pairs = path.includes('?')
      ? path.split('?')[1].split('&').filter(Boolean).sort() : [];
    const sorted = path.split('?')[0] + (pairs.length ? '?' + pairs.join('&') : '');
    const resp = await fetch(cfg.origin + '/api/' + cfg.scopes.public + '/request', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', [cfg.publicHeader]: '1',
        Referer: cfg.origin + '/'},
      body: JSON.stringify({method: 'GET', path: sorted, body: '', content_type: ''})
    });
    const body = await resp.json();
    if (!body || Number(body.status) !== 1) throw new Error('catalog status ' + (body && body.status));
    return body.data;
  };
  const [topicsData, tagsData, postCatsData] = await Promise.all([
    pub(cfg.endpoints.topics + '?size=100'),
    pub(cfg.endpoints.tags),
    pub(cfg.endpoints.postCategories).catch(() => null)
  ]);
  const topics = (topicsData && Array.isArray(topicsData.items) ? topicsData.items : [])
    .filter(t => t && t.slug && t.title)
    .map(t => ({title: String(t.title), value: String(t.slug)}));
  const tagGroups = (tagsData && Array.isArray(tagsData.categories) ? tagsData.categories : [])
    .map(g => ({
      code: String(g.code || '').replace(/[^\w-]/g, ''),
      name: String(g.name || g.code || ''),
      tags: (Array.isArray(g.tags) ? g.tags : [])
        .map(t => String(t && t.name || '')).filter(Boolean)
    }))
    .filter(g => g.code && g.tags.length);
  const postCategories = (postCatsData && Array.isArray(postCatsData.items) ? postCatsData.items : [])
    .filter(c => c && c.route && c.name)
    .map(c => ({title: String(c.name), value: String(c.route)}));
  if (!topics.length && !tagGroups.length && !postCategories.length) throw new Error('catalog empty');
  memoryCatalog = {topics, tagGroups, postCategories, fetchedAt: Date.now()};
  return memoryCatalog;
}

function renderWidget(cfg, workerOrigin, imgToken, catalog, tx, txCatalogData, dy, dyCatalogData) {
  const version = /^\d+\.\d+\.\d+$/.test(cfg.srcVersion) ? cfg.srcVersion : '1.0.2';
  const cateDefault = cfg.categories.some(c => c.value === 'ai-duanju')
    ? 'ai-duanju' : cfg.categories[0].value;
  const cfgJson = JSON.stringify({
    protocol: cfg.protocol, origin: cfg.origin, scopes: cfg.scopes,
    publicHeader: cfg.publicHeader, endpoints: cfg.endpoints,
    imgWorker: workerOrigin, imgToken: imgToken || ''
  });
  const topics = catalog ? catalog.topics : [];
  const tagGroups = catalog ? catalog.tagGroups : [];
  // 专题是分类：不设「全部专题」、不出专题卡，默认选中第一个专题直接出剧集；
  // 清单拉不到时回落单选项，模块运行时现拉取第一个专题。
  const topicOptions = topics.length ? topics : [{title: '全部专题', value: ''}];
  const topicDefault = topics.length ? topics[0].value : '';
  // han 定设计：「按标签筛选」单参数，默认全部剧集，选标签出该标签剧集。
  // 161 个标签带分组前缀平铺一个筛选里；同名标签跨组只留一条（过滤结果相同）。
  const seenTags = new Set();
  const tagOptions = [{title: '全部标签', value: ''}];
  for (const g of tagGroups) {
    for (const name of g.tags) {
      if (seenTags.has(name)) continue;
      seenTags.add(name);
      tagOptions.push({title: '【' + g.name + '】' + name, value: name});
    }
  }
  const postCateOptions = [{title: '全部吃瓜', value: ''}]
    .concat(catalog && catalog.postCategories && catalog.postCategories.length
      ? catalog.postCategories
      : [{title: '热门吃瓜', value: 'remen-chigua'}, {title: 'AI原创', value: 'ai-yuanchuang'}]);
  const optOpt = (tpl, name, opts, fallbackTitle, fallbackValue) => tpl.split(
    "(typeof " + name + "!=='undefined'?" + name + ":[{title:'" + fallbackTitle + "',value:'" + fallbackValue + "'}])").join(JSON.stringify(opts));
  const txOpts = txModuleOptions(tx ? tx.cfg : TX_FALLBACK, txCatalogData);
  const dyOpts = dyModuleOptions(dy ? dy.cfg : DY_FALLBACK, dyCatalogData);
  let rendered = MODULE_TEMPLATE
    .split('__TX_SRC_VERSION__').join(tx ? tx.cfg.version : TX_FALLBACK.version)
    .split('__DY_SRC_VERSION__').join(dy ? dy.cfg.version : DY_FALLBACK.version);
  rendered = optOpt(rendered, '__TX_CHANNELS__', txOpts.channelOptions, '最新上架', 'latest');
  rendered = optOpt(rendered, '__TX_TAGS__', txOpts.tagOptions, '全部标签', '');
  rendered = optOpt(rendered, '__TX_ACTORS__', txOpts.actorOptions, '全部演员', '');
  rendered = optOpt(rendered, '__DY_CATEGORIES__', dyOpts.categoryOptions, '全部', '');
  rendered = optOpt(rendered, '__DY_SCANDAL__', dyOpts.scandalOptions, '全部黑料', 'scandal_all');
  rendered = optOpt(rendered, '__DY_TAGS__', dyOpts.tagOptions, '全部标签', '');
  return rendered
    .split('__HG_POST_CATEGORIES__').join(JSON.stringify(postCateOptions))
    .split('__HG_VERSION__').join(version)
    .split('__HG_SRC_VERSION__').join(cfg.srcVersion)
    .split('__HG_CATE_DEFAULT__').join(cateDefault)
    .split('__HG_CATEGORIES__').join(JSON.stringify(cfg.categories))
    .split('__HG_CFG_JSON__').join(cfgJson)
    .replace(/\{name: 'topic', title: '专题', type: 'enumeration', value: '', belongTo: \{paramName: 'board', value: \['topics'\]\}, enumOptions: \[[\s\S]*?\]\}/,
      "{name: 'topic', title: '专题', type: 'enumeration', value: " +
        JSON.stringify(topicDefault) + ', belongTo: {paramName: \'board\', value: [\'topics\']}, enumOptions: ' + JSON.stringify(topicOptions) + '}')
    .replace(/{name: 'hgTag', title: '标签', type: 'enumeration', value: '', belongTo: \{paramName: 'board', value: \['tags'\]\}, description: '[^']*', enumOptions: \[[\s\S]*?\]\}/,
      "{name: 'hgTag', title: '标签', type: 'enumeration', value: '', belongTo: {paramName: 'board', value: ['tags']}, " +
        "description: '默认全部剧集，选标签后只看该标签', enumOptions: " +
        JSON.stringify(tagOptions) + '}');
}

async function handleWidget(request, env, url) {
  const force = url.searchParams.get('refresh') === '1';
  const source = await loadSource(env, url.origin, force);
  const {cfg, missing} = source
    ? extractWidgetCfg(source.json)
    : {cfg: JSON.parse(JSON.stringify(FALLBACK_CFG)), missing: ['source-fetch-failed']};
  // 设了 IMG_TOKEN 时，带对 token 访问 widget.js 才把令牌注入模块默认值，
  // 避免令牌随公开的 widget.js 泄露；不带 token 生成的模块封面会 401。
  const envToken = env && env.IMG_TOKEN ? String(env.IMG_TOKEN) : '';
  const imgToken = envToken && url.searchParams.get('token') === envToken ? envToken : '';
  let catalog = null;
  try { catalog = await fetchCatalog(cfg, force); }
  catch (_) { missing.push('catalog-fetch-failed'); }
  const tx = await txLoad(env, force);
  if (tx.missing.length) missing.push(...tx.missing);
  let txCatalogData = null;
  try { txCatalogData = await txCatalog(tx.cfg, force); }
  catch (_) { missing.push('tangxin.catalog-fetch-failed'); }
  const dy = await dyLoad(env, force);
  if (dy.missing.length) missing.push(...dy.missing);
  let dyCatalogData = null;
  try { dyCatalogData = await dyCatalog(dy.cfg, force); }
  catch (_) { missing.push('douyin.catalog-fetch-failed'); }
  const body = renderWidget(cfg, url.origin, imgToken, catalog, tx, txCatalogData,
    dy, dyCatalogData);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
  const etag = '"' + [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) + '"';
  const headers = {
    'Content-Type': 'application/javascript; charset=utf-8',
    'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
    'Access-Control-Allow-Origin': '*',
    ETag: etag,
    'x-hg-src-version': cfg.srcVersion,
    'x-tx-src-version': tx.cfg.version,
    'x-dy-src-version': dy.cfg.version,
    'x-hg-extraction-missing': missing.length ? missing.join(',') : 'none'
  };
  if (request.headers.get('If-None-Match') === etag) {
    return new Response(null, {status: 304, headers});
  }
  return new Response(body, {headers});
}

// ==================== 糖心Vlog（第二大类）====================
// 糖心源为静态站 tangxinvlog.app：首页/标签页/演员页 HTML 卡片 +
// /search-index.json 全站索引（约 2MB），封面与 HLS 均为 CDN 直链未加密、
// 免账号。本 Worker /tx/* 负责拉取解析与缓存（索引/标签云/演员云内存缓存
// 1 小时），模块只拿 JSON；常量（BASE/MEDIA/INDEX_URL/UA/CHANNELS）运行时
// 从最新源 JSON 提取注入，提取失败回落内置 TX_FALLBACK 并在
// /health tangxin.extractionMissing 标注。
const TX_MANIFEST_URL = 'https://hub.zxsos.codes/s/com.zaka.tangxin-vlog.json';
const TX_FALLBACK = {
  version: 'builtin', name: '糖心Vlog',
  base: 'https://tangxinvlog.app',
  media: 'https://t.5gcdn.xyz/videos',
  indexUrl: 'https://tangxinvlog.app/search-index.json',
  ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
  channels: [
    {id: 'latest', label: '最新上架', kind: 'index'},
    {id: 'featured', label: '首页精选', kind: 'home'}
  ]
};
let txMemory = null; // {cfg, missing, fetchedAt, source}
let txIndexCache = null; // {entries, fetchedAt}
let txCatalogCache = null; // {tags, actors, fetchedAt}

function txExtract(json) {
  const cfg = JSON.parse(JSON.stringify(TX_FALLBACK));
  const missing = [];
  const manifest = json && json.manifest;
  const code = json && typeof json.code === 'string' ? json.code : '';
  if (manifest && manifest.version) cfg.version = String(manifest.version);
  else missing.push('tangxin.version');
  if (manifest && manifest.name) cfg.name = String(manifest.name);
  const origins = manifest && manifest.network && manifest.network.origins;
  if (Array.isArray(origins) && origins[0]) cfg.base = String(origins[0]).replace(/\/+$/, '');
  const mediaOrigins = manifest && manifest.network && manifest.network.mediaOrigins;
  if (Array.isArray(mediaOrigins) && mediaOrigins[0]) {
    cfg.media = String(mediaOrigins[0]).replace(/\/+$/, '') + '/videos';
  }
  const grabStr = (name, key) => {
    const m = new RegExp('(?:var |,)\\s*' + name + '="([^"]*)"').exec(code);
    if (m && m[1]) cfg[key] = m[1]; else missing.push('tangxin.' + key);
  };
  grabStr('BASE', 'base'); grabStr('MEDIA', 'media'); grabStr('UA', 'ua');
  // INDEX_URL 在源里是 BASE+"/search-index.json" 拼接式，单独提取后缀
  const idx = /INDEX_URL=BASE\+"([^"]+)"/.exec(code);
  if (idx) cfg.indexUrl = cfg.base + idx[1];
  else if (/INDEX_URL="([^"]+)"/.test(code)) cfg.indexUrl = /INDEX_URL="([^"]+)"/.exec(code)[1];
  else missing.push('tangxin.indexUrl');
  // CHANNELS 数组字面量（键未加引号），手动解析对象字段；
  // Workers 禁止字符串生成代码，不能用 Function 求值源代码片段。
  const ci = code.indexOf('CHANNELS=[');
  if (ci >= 0) {
    const segment = code.slice(ci, ci + 20000);
    const end = segment.indexOf('];');
    const body = end >= 0 ? segment.slice(0, end) : segment;
    const channels = [];
    const channelRe = /\{id:"([^"]+)",label:"([^"]+)",icon:"[^"]*",kind:"([^"]+)"(?:,tag:"([^"]*)")?\}/g;
    let cm;
    while ((cm = channelRe.exec(body)) && channels.length < 100) {
      const channel = {id: cm[1], label: cm[2], kind: cm[3]};
      if (cm[4]) channel.tag = cm[4];
      channels.push(channel);
    }
    if (channels.length) cfg.channels = channels;
    else missing.push('tangxin.channels');
  } else missing.push('tangxin.channels');
  if (!cfg.channels || !cfg.channels.length) {
    const ch = manifest && manifest.catalog && manifest.catalog.channels;
    if (Array.isArray(ch) && ch.length) cfg.channels = ch;
  }
  // 结构哨兵：关键解析函数不在源里说明站点结构大改
  for (const fn of ['parseCards', 'parseTagCloud', 'parseActorCloud', 'parseDetail', 'scanIndex']) {
    if (!code.includes('function ' + fn)) missing.push('tangxin.' + fn + 'Format(changed?)');
  }
  return {cfg, missing};
}
async function txLoad(env, force) {
  if (!force && txMemory && Date.now() - txMemory.fetchedAt < 3600e3) return txMemory;
  const url = (env && env.TX_MANIFEST_URL) || TX_MANIFEST_URL;
  try {
    const resp = await fetchWithTimeout(url, {headers: {'User-Agent': 'Mozilla/5.0'}});
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const json = await resp.json();
    const {cfg, missing} = txExtract(json);
    txMemory = {cfg, missing, fetchedAt: Date.now(), source: 'dynamic'};
  } catch (e) {
    if (!txMemory) {
      txMemory = {cfg: JSON.parse(JSON.stringify(TX_FALLBACK)),
        missing: ['tangxin.source-fetch-failed'], fetchedAt: Date.now(), source: 'builtin'};
    }
  }
  return txMemory;
}

// ---- 糖心站点抓取/解析（逻辑对齐源 code）----
function txStripTags(s) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/\s+/g, ' ').trim();
}
function txDurSec(v) {
  if (typeof v === 'number') return v;
  const parts = String(v || '').trim().split(':');
  let n = 0;
  for (const p of parts) n = n * 60 + (parseInt(p, 10) || 0);
  return n;
}
async function txText(cfg, url) {
  const resp = await fetchWithTimeout(url, {headers: {
    Accept: 'text/html,application/json,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9', 'User-Agent': cfg.ua, Referer: cfg.base + '/'}});
  if (!resp.ok) throw new Error('站点返回 HTTP ' + resp.status);
  return await resp.text();
}
function txCover(cfg, cover, slug) {
  let r = String(cover || '').trim();
  if (!r && slug) r = cfg.media + '/' + slug + '/cover.jpg';
  if (r.startsWith('//')) r = 'https:' + r;
  if (r.startsWith('http://')) r = 'https://' + r.slice(7);
  return r;
}
function txParseCards(cfg, html) {
  const out = [];
  const chunks = String(html || '').split('<article class="card"');
  for (let i = 1; i < chunks.length; i++) {
    const c = chunks[i];
    const href = /href="\/v\/([^"\/]+)\/"/.exec(c);
    if (!href) continue;
    const slug = href[1];
    const titleM = /<h3 class="title"[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(c);
    const imgM = /<img[^>]*src="([^"]+)"/.exec(c);
    const durM = /<span class="duration"[^>]*>\s*([^<]+?)\s*<\/span>/.exec(c);
    const nickM = /<a class="nickname"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(c);
    const author = nickM ? txStripTags(nickM[2]).replace(/^@/, '') : '';
    out.push({
      id: slug, title: txStripTags(titleM ? titleM[1] : '') || (cfg.name + ' ' + slug),
      cover: txCover(cfg, imgM ? imgM[1] : '', slug), tags: [],
      duration: txDurSec(durM ? durM[1] : ''), author,
      description: author ? '作者：' + author : '', episode_count: 1
    });
  }
  return out;
}
async function txIndex(cfg) {
  if (txIndexCache && Date.now() - txIndexCache.fetchedAt < 1800e3) return txIndexCache.entries;
  const text = await txText(cfg, cfg.indexUrl);
  const entries = JSON.parse(text);
  if (!Array.isArray(entries)) throw new Error('索引格式异常');
  txIndexCache = {entries, fetchedAt: Date.now()};
  return entries;
}
function txIndexCard(cfg, e) {
  const slug = String(e[0] || '');
  const author = txStripTags(e[2] || '');
  return {
    id: slug, title: txStripTags(e[1] || '') || (cfg.name + ' ' + slug),
    cover: txCover(cfg, '', slug),
    tags: (Array.isArray(e[3]) ? e[3] : []).slice(0, 6).map(t => txStripTags(t)).filter(Boolean),
    duration: txDurSec(e[4] || ''), author,
    description: String(e[5] || (author ? '作者：' + author : '')).slice(0, 220),
    episode_count: 1
  };
}
async function txLatestPage(cfg, page, size) {
  const entries = await txIndex(cfg);
  const start = (page - 1) * size;
  return {items: entries.slice(start, start + size).map(e => txIndexCard(cfg, e)),
    total: entries.length};
}
async function txFeaturedPage(cfg, page, size) {
  const html = await txText(cfg, cfg.base + '/');
  const seen = new Set(), all = [];
  for (const card of txParseCards(cfg, html)) {
    if (!seen.has(card.id)) { seen.add(card.id); all.push(card); }
  }
  const start = (page - 1) * size;
  return {items: all.slice(start, start + size), total: all.length};
}
function txTagPath(tag) {
  const t = String(tag || '').trim();
  if (!t) return '/tag/';
  return '/tag/' + (/%[0-9A-Fa-f]{2}/.test(t) ? t : encodeURIComponent(t)) + '/';
}
async function txTagPage(cfg, tag, page) {
  const html = await txText(cfg, cfg.base + txTagPath(tag) + (page > 1 ? page + '/' : ''));
  const totalM = /共\s*([\d,]+)\s*部视频/.exec(html);
  return {items: txParseCards(cfg, html),
    total: totalM ? parseInt(totalM[1].replace(/,/g, ''), 10) : 0};
}
async function txActorPage(cfg, slug, page) {
  const s = String(slug || '').trim();
  const path = '/a/' + (/%[0-9A-Fa-f]{2}/.test(s) ? s : encodeURIComponent(s)) + '/' +
    (page > 1 ? page + '/' : '');
  const html = await txText(cfg, cfg.base + path);
  const totalM = /共\s*([\d,]+)\s*部/.exec(html);
  return {items: txParseCards(cfg, html),
    total: totalM ? parseInt(totalM[1].replace(/,/g, ''), 10) : 0};
}
async function txCatalog(cfg, force) {
  if (!force && txCatalogCache && Date.now() - txCatalogCache.fetchedAt < 3600e3) {
    return txCatalogCache;
  }
  const [tagHtml, actorHtml] = await Promise.all([
    txText(cfg, cfg.base + '/tag/'), txText(cfg, cfg.base + '/a/')]);
  const tags = [];
  const tagRe = /<a href="\/tag\/([^"]+)\/"[^>]*>\s*<span class="name"[^>]*>\s*([^<]+?)\s*<\/span>\s*<span class="num"[^>]*>\s*([\d,]+)\s*<\/span>/g;
  let m;
  while ((m = tagRe.exec(tagHtml)) && tags.length < 500) {
    tags.push({slug: m[1], name: txStripTags(m[2]),
      count: parseInt(m[3].replace(/,/g, ''), 10) || 0});
  }
  const actors = [];
  const actorRe = /<a href="\/a\/([^"]+)\/"[^>]*>\s*<span class="name"[^>]*>\s*([^<]*?)\s*<\/span>\s*<span class="num"[^>]*>\s*([\d,]*)\s*<\/span>/g;
  while ((m = actorRe.exec(actorHtml)) && actors.length < 3000) {
    const name = txStripTags(m[2]);
    if (name) actors.push({slug: m[1], name,
      count: parseInt(String(m[3] || '').replace(/,/g, ''), 10) || 0});
  }
  if (!tags.length && !actors.length) throw new Error('糖心目录为空');
  txCatalogCache = {tags, actors, fetchedAt: Date.now()};
  return txCatalogCache;
}
function txChannel(cfg, id) {
  const t = String(id || '').trim();
  const channels = cfg.channels || [];
  return channels.find(c => c.id === t || c.label === t || (c.tag && c.tag === t)) ||
    (t ? {id: 'tag-' + t, label: t, kind: 'tag', tag: t} : channels[0]);
}
async function txChannelPage(cfg, channel, page, size) {
  if (!channel || channel.kind === 'index') return txLatestPage(cfg, page, size);
  if (channel.kind === 'home') return txFeaturedPage(cfg, page, size);
  return txTagPage(cfg, channel.tag || channel.id, page);
}
async function txSearch(cfg, keyword, page, size) {
  const words = String(keyword || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return {items: [], total: 0};
  const entries = await txIndex(cfg);
  const scored = [];
  for (const e of entries) {
    const title = String(e[1] || '').toLowerCase();
    const author = String(e[2] || '').toLowerCase();
    const desc = String(e[5] || '').toLowerCase();
    const tags = (Array.isArray(e[3]) ? e[3] : []).join(' ').toLowerCase();
    let score = 0, ok = true;
    for (const w of words) {
      let u = 0;
      if (title.includes(w)) u += 6;
      if (author.includes(w)) u += 5;
      if (tags.includes(w)) u += 4;
      if (desc.includes(w)) u += 1;
      if (!u) { ok = false; break; }
      score += u;
    }
    if (ok) scored.push({score, entry: e});
    if (scored.length >= 800) break;
  }
  scored.sort((a, b) => b.score - a.score);
  const start = (page - 1) * size;
  return {items: scored.slice(start, start + size).map(s => txIndexCard(cfg, s.entry)),
    total: scored.length};
}
function txIsoDur(v) {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/.exec(String(v || ''));
  if (!m) return 0;
  return 86400 * (parseInt(m[1], 10) || 0) + 3600 * (parseInt(m[2], 10) || 0) +
    60 * (parseInt(m[3], 10) || 0) + Math.round(parseFloat(m[4] || '0') || 0);
}
async function txDetail(cfg, slug) {
  const html = await txText(cfg, cfg.base + '/v/' + encodeURIComponent(slug) + '/');
  let ld = null;
  const ldRe = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = ldRe.exec(html))) {
    try {
      const j = JSON.parse(m[1]);
      if (j && j['@type'] === 'VideoObject') { ld = j; break; }
    } catch (_) {}
  }
  let title = ld && ld.name ? String(ld.name) : '';
  if (!title) {
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    title = txStripTags(h1 ? h1[1] : '') || (cfg.name + ' ' + slug);
  }
  let duration = ld && ld.duration ? txIsoDur(ld.duration) : 0;
  if (!duration) {
    const d = /<span class="duration"[^>]*>\s*([^<]+?)\s*<\/span>/.exec(html);
    duration = txDurSec(d ? d[1] : '');
  }
  let author = txStripTags((ld && ld.creator && ld.creator.name) || '');
  if (!author) {
    const nick = /<a class="nickname"[^>]*>([\s\S]*?)<\/a>/.exec(html);
    author = txStripTags(nick ? nick[1] : '').replace(/^@/, '');
  }
  const tags = [];
  const tagRe = /<a class="tag"[^>]*>\s*([^<]+?)\s*<\/a>/g;
  while ((m = tagRe.exec(html))) {
    const t = txStripTags(m[1]);
    if (t && !tags.includes(t)) tags.push(t);
  }
  if (!tags.length && ld && ld.keywords) {
    for (const t of String(ld.keywords).split(',')) {
      const v = txStripTags(t);
      if (v && !tags.includes(v)) tags.push(v);
    }
  }
  let description = txStripTags((ld && ld.description) || '');
  if (!description) {
    const meta = /<meta name="description" content="([^"]*)"/.exec(html);
    description = txStripTags(meta ? meta[1] : '');
  }
  const related = txParseCards(cfg, html).filter(c => c.id !== slug).slice(0, 12);
  let playUrl = (ld && ld.contentUrl) || (cfg.media + '/' + slug + '/index.m3u8');
  if (playUrl.startsWith('http://')) playUrl = 'https://' + playUrl.slice(7);
  return {
    id: slug, title, cover: txCover(cfg, ld && ld.thumbnailUrl, slug), tags,
    duration, author, description: description.slice(0, 1200),
    episode_count: 1, related, playUrl
  };
}
function txJson(data, status) {
  return new Response(JSON.stringify(data), {status: status || 200, headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store'}});
}
async function handleTangxin(request, env, url) {
  const envToken = env && env.IMG_TOKEN ? String(env.IMG_TOKEN) : '';
  if (envToken && url.searchParams.get('token') !== envToken) {
    return txJson({error: 'unauthorized'}, 401);
  }
  const {cfg} = await txLoad(env, false);
  const q = url.searchParams;
  const page = Math.max(1, parseInt(q.get('page') || '1', 10) || 1);
  const size = 24;
  try {
    switch (url.pathname) {
      case '/tx/home': {
        const sort = q.get('sort') === 'latest' ? 'latest' : 'featured';
        const r = sort === 'latest'
          ? await txLatestPage(cfg, page, size)
          : await txFeaturedPage(cfg, page, size);
        return txJson(r);
      }
      case '/tx/category':
        return txJson(await txChannelPage(cfg, txChannel(cfg, q.get('cate')), page, size));
      case '/tx/tags': {
        const tag = q.get('tag') || '';
        if (!tag) return txJson(await txLatestPage(cfg, page, size));
        const channel = txChannel(cfg, tag);
        if (channel && channel.kind !== 'tag') return txJson(await txChannelPage(cfg, channel, page, size));
        return txJson(await txTagPage(cfg, tag, page));
      }
      case '/tx/rank': {
        // 源 rank 映射：hot=原创频道序，recommend=首页精选，potential=最新上架序
        const kind = q.get('kind') || 'hot';
        const r = kind === 'recommend' ? await txFeaturedPage(cfg, page, size)
          : kind === 'potential' ? await txLatestPage(cfg, page, size)
          : await txTagPage(cfg, '原创', page);
        r.items = r.items.map((item, i) => ({...item, rank: (page - 1) * size + i + 1}));
        return txJson(r);
      }
      case '/tx/actors': {
        const actor = q.get('actor') || '';
        if (!actor) return txJson(await txLatestPage(cfg, page, size));
        return txJson(await txActorPage(cfg, actor, page));
      }
      case '/tx/search':
        return txJson(await txSearch(cfg, q.get('q') || '', page, size));
      case '/tx/detail': {
        const id = q.get('id') || '';
        if (!id) return txJson({error: '缺少影片 ID'}, 400);
        return txJson(await txDetail(cfg, id));
      }
      case '/tx/play': {
        const id = q.get('id') || '';
        if (!id) return txJson({error: '缺少影片 ID'}, 400);
        const d = await txDetail(cfg, id);
        return txJson({id, title: d.title, url: d.playUrl,
          name: cfg.name + ' · HLS', description: '正片 · ' + cfg.name,
          duration: d.duration});
      }
      default:
        return txJson({error: 'not found'}, 404);
    }
  } catch (e) {
    return txJson({error: String(e && e.message || e)}, 502);
  }
}
// 生成模块时注入的糖心筛选选项（频道/全部标签/全部演员，一次做全）
function txModuleOptions(cfg, catalog) {
  const channelOptions = (cfg.channels || []).map(c => ({title: c.label, value: c.id}));
  const tagOptions = [{title: '全部标签', value: ''}];
  const seen = new Set();
  for (const t of (catalog && catalog.tags) || []) {
    if (seen.has(t.name)) continue;
    seen.add(t.name);
    tagOptions.push({title: t.count ? t.name + '（' + t.count + '）' : t.name, value: t.name});
  }
  const actorOptions = [{title: '全部演员', value: ''}];
  for (const a of (catalog && catalog.actors) || []) {
    actorOptions.push({title: a.count ? a.name + '（' + a.count + '）' : a.name, value: a.slug});
  }
  return {channelOptions, tagOptions, actorOptions};
}

// ==================== 抖阴 ====================
// 抖阴源接口为加密信封：POST {host}/api/{endpoint}，body =
// base64(IV16 || AES-256-CBC(key, IV, gzip(JSON{data,token:'',deviceId})))，
// key = HMAC-SHA256(口令, requestId 的 hex 字节)；响应同构 base64 信封，
// 解密后 gunzip 得 JSON{status,data}。口令/版本号从站方首页 bundle 自动
// 发现（源 code 的 discoverKey 同款正则），发现失败回落源内置口令；
// 本段先用缓存/内置口令，解密或接口拒绝时再发现新口令重试一次，避免
// 每次冷启动都拉约 900KB 的 bundle。免账号，播放为三条 HLS 线路直连
// （相对路径 /api/m3u8/p/... 补 host；分片 AES-128 key 在播放列表内）。
// 封面为 .bnc 加密图（AES-128-ECB 整文件，key 为站方 runtime config 的
// img_key）：本段下发原始 cover URL，模块指向 Worker /img?src=douyin
// 解密出图（见下方抖阴封面解密段，img_key 从站方首页动态发现）。
// 常量运行时从最新源 JSON 提取注入，提取失败回落 DY_FALLBACK 并在
// /health douyin.extractionMissing 标注。信封用 WebCrypto +
// CompressionStream 原生实现，不用字符串生成代码。
const DY_MANIFEST_URL = 'https://hub.zxsos.codes/s/com.zaka.douyin-net.json';
const DY_FALLBACK = {
  version: 'builtin', name: '抖阴',
  hosts: ['https://odwpx1vt.32duzx8p.com', 'https://douyin.net'],
  ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
  secretFallback: 'x3t8rvtaescfe38s',
  versionFallback: '1.0.0',
  channels: [
    {id: 'scandal_all', label: '黑料', kind: 'scandal', cat: ''},
    {id: 'scandal_19', label: '最新黑料', kind: 'scandal', cat: '19'},
    {id: 'scandal_41', label: '调教虐爱', kind: 'scandal', cat: '41'},
    {id: 'scandal_59', label: '制服诱惑', kind: 'scandal', cat: '59'},
    {id: 'scandal_99', label: '吃瓜热点', kind: 'scandal', cat: '99'},
    {id: 'scandal_43', label: '网红黑料', kind: 'scandal', cat: '43'},
    {id: 'scandal_38', label: '淫妻女友', kind: 'scandal', cat: '38'},
    {id: 'scandal_70', label: '高颜女神', kind: 'scandal', cat: '70'},
    {id: 'scandal_63', label: '人渣曝光', kind: 'scandal', cat: '63'},
    {id: 'scandal_21', label: '反差母狗', kind: 'scandal', cat: '21'},
    {id: 'scandal_28', label: '萝莉纯爱', kind: 'scandal', cat: '28'},
    {id: 'scandal_24', label: '绿友换妻', kind: 'scandal', cat: '24'},
    {id: 'scandal_39', label: '户外露出', kind: 'scandal', cat: '39'},
    {id: 'scandal_60', label: '诱惑模特', kind: 'scandal', cat: '60'},
    {id: 'scandal_31', label: '骚男骚女', kind: 'scandal', cat: '31'},
    {id: 'scandal_76', label: '明星黑料', kind: 'scandal', cat: '76'},
    {id: 'scandal_100', label: '多人派对', kind: 'scandal', cat: '100'},
    {id: 'scandal_62', label: 'Cosplay', kind: 'scandal', cat: '62'},
    {id: 'scandal_77', label: '学生校园', kind: 'scandal', cat: '77'},
    {id: 'scandal_61', label: '异国风情', kind: 'scandal', cat: '61'},
    {id: 'scandal_95', label: '女同', kind: 'scandal', cat: '95'},
    {id: 'scandal_89', label: '名人艳照', kind: 'scandal', cat: '89'},
    {id: 'scandal_91', label: '写真', kind: 'scandal', cat: '91'},
    {id: 'scandal_57', label: '经验交流', kind: 'scandal', cat: '57'},
    {id: 'scandal_40', label: '偷怕抄底', kind: 'scandal', cat: '40'},
    {id: 'scandal_80', label: '强奸', kind: 'scandal', cat: '80'},
    {id: 'recommend', label: '推荐', kind: 'recommend'},
    {id: 'latest', label: '最新', kind: 'selected', cate: ''},
    {id: '巨乳', label: '巨乳', kind: 'selected', cate: 'cat_id_9'},
    {id: '嫩妹', label: '嫩妹', kind: 'selected', cate: 'cat_id_22'},
    {id: '人妻', label: '人妻', kind: 'selected', cate: 'tag_id_833,879,889'},
    {id: '吃瓜', label: '吃瓜', kind: 'selected', cate: 'cat_id_19'},
    {id: '反差', label: '反差', kind: 'selected', cate: 'tag_id_843'},
    {id: '网红', label: '网红', kind: 'selected', cate: 'cat_id_21'},
    {id: '抖音风', label: '抖音风', kind: 'selected', cate: 'cat_id_12'},
    {id: 'COS', label: 'COS', kind: 'selected', cate: 'cat_id_20'},
    {id: '综艺', label: '综艺', kind: 'selected', cate: 'cat_id_24'},
    {id: 'cat_id_16', label: '内射', kind: 'selected', cate: 'cat_id_16'},
    {id: 'cat_id_17', label: '姐弟', kind: 'selected', cate: 'cat_id_17'},
    {id: 'cat_id_23', label: '学生', kind: 'selected', cate: 'cat_id_23'},
    {id: 'cat_id_7', label: '私拍写真', kind: 'selected', cate: 'cat_id_7'},
    {id: 'tag_id_100', label: '姐姐', kind: 'selected', cate: 'tag_id_100'},
    {id: 'tag_id_101', label: '母子', kind: 'selected', cate: 'tag_id_101'},
    {id: 'tag_id_13', label: '姐弟2', kind: 'selected', cate: 'tag_id_13'},
    {id: 'tag_id_17', label: '抖音剧情', kind: 'selected', cate: 'tag_id_17'},
    {id: 'tag_id_25', label: '网红初恋', kind: 'selected', cate: 'tag_id_25'},
    {id: 'tag_id_30', label: '网红初恋2', kind: 'selected', cate: 'tag_id_30'},
    {id: 'tag_id_33', label: '鹤本', kind: 'selected', cate: 'tag_id_33'},
    {id: 'tag_id_38', label: '主播走光', kind: 'selected', cate: 'tag_id_38'},
    {id: 'tag_id_4', label: '写真', kind: 'selected', cate: 'tag_id_4'},
    {id: 'tag_id_55', label: '户外露出', kind: 'selected', cate: 'tag_id_55'},
    {id: 'tag_id_57', label: 'JK自慰', kind: 'selected', cate: 'tag_id_57'},
    {id: 'tag_id_68', label: '酒店制服', kind: 'selected', cate: 'tag_id_68'},
    {id: 'tag_id_74', label: '绿帽剧情', kind: 'selected', cate: 'tag_id_74'},
    {id: 'tag_id_99', label: '兄妹2', kind: 'selected', cate: 'tag_id_99'},
    {id: 'tag_id_54', label: '反差校园', kind: 'selected', cate: 'tag_id_54'},
    {id: 'tag_id_56', label: '兄妹', kind: 'selected', cate: 'tag_id_56'},
    {id: 'tag_id_106', label: '官场瓜', kind: 'selected', cate: 'tag_id_106'},
    {id: 'tag_id_61', label: '校园黑料', kind: 'selected', cate: 'tag_id_61'},
    {id: 'tag_id_66', label: 'JK抄底', kind: 'selected', cate: 'tag_id_66'},
    {id: 'tag_id_102', label: '白虎', kind: 'selected', cate: 'tag_id_102'},
    {id: 'tag_id_5', label: 'PMV绿帽', kind: 'selected', cate: 'tag_id_5'},
    {id: 'tag_id_51', label: '护士', kind: 'selected', cate: 'tag_id_51'}
  ],
  endpoints: {
    selected: 'movie/selected', recommend: 'movie/recommend',
    search: 'search/movie', detail: 'movie/detail',
    hotKeywords: 'movie/hotKeywords',
    postList: 'post/list', postDetail: 'post/detail'
  }
};
let dyMemory = null; // {cfg, missing, fetchedAt, source}
let dyCatalogCache = null; // {genres, fetchedAt}
let dyKeyCache = null; // {secret, version, from, fetchedAt}
let dyHostFail = {}; // host -> fail timestamp

function dyParseChannels(code) {
  const out = [];
  const re = /\{id:"([^"]+)",label:"([^"]+)",icon:"[^"]*",kind:"([^"]+)"(?:,(cat|cate):"([^"]*)")?\}/g;
  let m;
  while ((m = re.exec(code)) && out.length < 200) {
    const channel = {id: m[1], label: m[2], kind: m[3]};
    if (m[4]) channel[m[4]] = m[5] || '';
    out.push(channel);
  }
  return out;
}
function dyExtract(json) {
  const cfg = JSON.parse(JSON.stringify(DY_FALLBACK));
  const missing = [];
  const manifest = json && json.manifest;
  const code = json && typeof json.code === 'string' ? json.code : '';
  if (manifest && manifest.version) cfg.version = String(manifest.version);
  else missing.push('douyin.version');
  if (manifest && manifest.name) cfg.name = String(manifest.name);
  const hostsM = /HOSTS=\[([^\]]+)\]/.exec(code);
  if (hostsM) {
    const hosts = [...hostsM[1].matchAll(/"([^"]+)"/g)]
      .map(m => m[1].replace(/\/+$/, '')).filter(h => /^https:\/\//.test(h));
    if (hosts.length) cfg.hosts = hosts;
    else missing.push('douyin.hosts');
  } else missing.push('douyin.hosts');
  const uaM = /UA="([^"]+)"/.exec(code);
  if (uaM) cfg.ua = uaM[1]; else missing.push('douyin.ua');
  const secretM = /SECRET_FALLBACK="([^"]+)"/.exec(code);
  if (secretM) cfg.secretFallback = secretM[1];
  else missing.push('douyin.secretFallback');
  const versionM = /VERSION_FALLBACK="([^"]+)"/.exec(code);
  if (versionM) cfg.versionFallback = versionM[1];
  else missing.push('douyin.versionFallback');
  const channels = dyParseChannels(code);
  if (channels.length >= 10) cfg.channels = channels;
  else missing.push('douyin.channels');
  for (const key of Object.keys(DY_FALLBACK.endpoints)) {
    const ep = DY_FALLBACK.endpoints[key];
    if (!code.includes('apiPost("' + ep + '"')) {
      missing.push('douyin.endpoints.' + key);
    }
  }
  // 结构哨兵：信封/口令发现关键函数不在源里说明协议大改
  for (const fn of ['discoverKey', 'deriveKey', 'apiOnce', 'channelPage']) {
    if (!code.includes('function ' + fn)) missing.push('douyin.' + fn + 'Format(changed?)');
  }
  return {cfg, missing};
}
async function dyLoad(env, force) {
  if (!force && dyMemory && Date.now() - dyMemory.fetchedAt < 3600e3) return dyMemory;
  const url = (env && env.DY_MANIFEST_URL) || DY_MANIFEST_URL;
  try {
    const resp = await fetchWithTimeout(url, {headers: {'User-Agent': 'Mozilla/5.0'}});
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const json = await resp.json();
    const {cfg, missing} = dyExtract(json);
    dyMemory = {cfg, missing, fetchedAt: Date.now(), source: 'dynamic'};
  } catch (e) {
    if (!dyMemory) {
      dyMemory = {cfg: JSON.parse(JSON.stringify(DY_FALLBACK)),
        missing: ['douyin.source-fetch-failed'], fetchedAt: Date.now(), source: 'builtin'};
    }
  }
  return dyMemory;
}

// ---- 抖阴信封（对齐源 code apiOnce/deriveKey/discoverKey）----
async function dyStreamBytes(stream) {
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function dyGzip(bytes) {
  const stream = new Blob([bytes]).stream()
    .pipeThrough(new CompressionStream('gzip'));
  return dyStreamBytes(stream);
}
async function dyGunzip(bytes) {
  const stream = new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return dyStreamBytes(stream);
}
function dyB64Encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
function dyB64Decode(text) {
  const binary = atob(String(text).replace(/[^A-Za-z0-9+/=]/g, ''));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}
async function dyDiscoverKey(cfg) {
  if (dyKeyCache && dyKeyCache.from === 'bundle' &&
      Date.now() - dyKeyCache.fetchedAt < 6 * 3600e3) {
    return dyKeyCache;
  }
  const host = dyPickHost(cfg);
  const homeResp = await fetchWithTimeout(host + '/', {headers: {
    Accept: 'text/html,application/javascript,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9', 'User-Agent': cfg.ua,
    Referer: host + '/'}});
  if (!homeResp.ok) throw new Error('抖阴首页 HTTP ' + homeResp.status);
  const html = await homeResp.text();
  const scriptM = /<script[^>]*type="module"[^>]*src="([^"]+\.js)"/.exec(html);
  if (!scriptM) throw new Error('抖阴 bundle 入口未找到');
  let bundleUrl = scriptM[1];
  if (bundleUrl.startsWith('//')) bundleUrl = 'https:' + bundleUrl;
  else if (bundleUrl.startsWith('/')) bundleUrl = host + bundleUrl;
  const bundleResp = await fetchWithTimeout(bundleUrl, {headers: {
    Accept: 'text/html,application/javascript,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9', 'User-Agent': cfg.ua,
    Referer: host + '/'}});
  if (!bundleResp.ok) throw new Error('抖阴 bundle HTTP ' + bundleResp.status);
  const bundle = await bundleResp.text();
  let m = /['"]([a-z0-9]{16})['"]\s*,\s*_0x[0-9a-fA-F]+=\s*['"](\d+\.\d+\.\d+)['"]/
    .exec(bundle);
  if (!m) {
    let idx = bundle.indexOf("'1.0.0'");
    if (idx < 0) idx = bundle.indexOf('"1.0.0"');
    if (idx > 0) {
      const near = /['"]([a-z0-9]{16})['"]/
        .exec(bundle.slice(Math.max(0, idx - 400), idx + 24));
      if (near) m = [null, near[1], '1.0.0'];
    }
  }
  if (!m) throw new Error('抖阴 bundle 里没找到口令');
  dyKeyCache = {secret: m[1], version: m[2], from: 'bundle', fetchedAt: Date.now()};
  return dyKeyCache;
}
function dyPickHost(cfg) {
  const now = Date.now();
  for (const host of cfg.hosts) {
    if (!dyHostFail[host] || now - dyHostFail[host] > 300e3) return host;
  }
  return cfg.hosts[0];
}
async function dyApiOnce(cfg, host, endpoint, data, keyInfo) {
  const requestId = crypto.randomUUID();
  const idBytes = new Uint8Array(16);
  const hex = requestId.replace(/-/g, '');
  for (let i = 0; i < 16; i++) idBytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  const hmacKey = await crypto.subtle.importKey('raw',
    new TextEncoder().encode(keyInfo.secret),
    {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const keyBytes = new Uint8Array(
    await crypto.subtle.sign('HMAC', hmacKey, idBytes));
  const aesKey = await crypto.subtle.importKey('raw', keyBytes,
    {name: 'AES-CBC'}, false, ['encrypt', 'decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(16));
  const plain = await dyGzip(new TextEncoder().encode(JSON.stringify({
    data: data || {}, token: '', deviceId: crypto.randomUUID()
  })));
  const cipher = new Uint8Array(await crypto.subtle.encrypt(
    {name: 'AES-CBC', iv}, aesKey, plain));
  const bodyBytes = new Uint8Array(16 + cipher.length);
  bodyBytes.set(iv, 0);
  bodyBytes.set(cipher, 16);
  const resp = await fetchWithTimeout(host + '/api/' + endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', Accept: 'application/json',
      time: String(Date.now()).slice(0, 11),
      version: keyInfo.version || cfg.versionFallback,
      deviceType: 'web', requestId, language: 'zh-cn',
      Origin: host, Referer: host + '/', 'User-Agent': cfg.ua
    },
    body: dyB64Encode(bodyBytes)
  });
  const text = (await resp.text()).trim();
  if (!resp.ok) throw new Error('抖阴接口 HTTP ' + resp.status);
  if (!text) throw new Error('抖阴返回空数据');
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(text)) {
    throw new Error('抖阴返回非信封数据');
  }
  const raw = dyB64Decode(text);
  const decrypted = new Uint8Array(await crypto.subtle.decrypt(
    {name: 'AES-CBC', iv: raw.slice(0, 16)}, aesKey, raw.slice(16)));
  let jsonText;
  try {
    jsonText = new TextDecoder().decode(await dyGunzip(decrypted));
  } catch (_) {
    jsonText = new TextDecoder().decode(decrypted);
  }
  const json = JSON.parse(jsonText);
  if (json && json.status === 'n') throw new Error(json.error || '抖阴接口拒绝');
  return json && json.data !== undefined ? json.data : json;
}
async function dyApi(cfg, endpoint, data) {
  let keyInfo = dyKeyCache || {
    secret: cfg.secretFallback, version: cfg.versionFallback, from: 'builtin'
  };
  let lastError = null;
  for (let attempt = 0; attempt < cfg.hosts.length; attempt++) {
    const host = dyPickHost(cfg);
    try {
      try {
        return await dyApiOnce(cfg, host, endpoint, data, keyInfo);
      } catch (e) {
        // 口令可能已轮换：从 bundle 发现新口令重试一次（对齐源 looksLikeKeyProblem）
        if (keyInfo.from === 'bundle') throw e;
        const discovered = await dyDiscoverKey(cfg).catch(() => null);
        if (!discovered ||
            (discovered.secret === keyInfo.secret &&
             discovered.version === keyInfo.version)) {
          throw e;
        }
        keyInfo = discovered;
        return await dyApiOnce(cfg, host, endpoint, data, keyInfo);
      }
    } catch (e) {
      lastError = e;
      const message = String(e && e.message || e);
      if (/HTTP 0|fetch|network|timeout|abort/i.test(message)) {
        dyHostFail[host] = Date.now();
        continue;
      }
      throw e;
    }
  }
  throw new Error('抖阴接口没连上：所有域名都失败（' +
    String(lastError && lastError.message || lastError) + '）');
}

// ---- 抖阴条目映射 ----
function dyStripTags(s) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function dyMetric(v) {
  const t = String(v == null ? '' : v).replace(/[,\s]/g, '').trim();
  const m = /^([\d.]+)([kKwW万]|亿)?$/.exec(t);
  if (!m) return parseInt(t, 10) || 0;
  const n = parseFloat(m[1]);
  if (!isFinite(n)) return 0;
  return Math.round(n * (m[2] === '亿' ? 1e8
    : (m[2] === 'w' || m[2] === 'W' || m[2] === '万') ? 1e4
    : (m[2] === 'k' || m[2] === 'K') ? 1e3 : 1));
}
function dyDurSec(v) {
  if (typeof v === 'number') return v;
  let n = 0;
  for (const part of String(v || '').trim().split(':')) {
    n = n * 60 + (parseInt(part, 10) || 0);
  }
  return n;
}
function dyTagNames(tags) {
  const out = [];
  for (const t of Array.isArray(tags) ? tags : []) {
    const name = dyStripTags(typeof t === 'string' ? t : t && t.name);
    if (name && !out.includes(name) && out.length < 8) out.push(name);
  }
  return out;
}
function dyAuthor(raw) {
  let user = (raw && (raw.user || raw.user_id)) || {};
  if (Array.isArray(user)) user = user[0] || {};
  return dyStripTags(user.nickname || user.username || '');
}
function dyCard(raw) {
  if (!raw || raw.isAd === 'y' || raw.isAd === true || raw.isAd === 1) return null;
  const id = String(raw.id || raw.lid || '');
  if (!id) return null;
  const tags = dyTagNames(raw.tags);
  return {
    id, kind: 'movie',
    title: dyStripTags(raw.name || raw.title || '抖阴 ' + id),
    cover: dyCoverOf(raw.img) || dyHeadico(raw),
    description: dyStripTags(raw.description || '').slice(0, 220) ||
      (tags.length ? '题材：' + tags.join(' / ') : ''),
    tags, duration: dyDurSec(raw.duration),
    author: dyAuthor(raw), heat: dyMetric(raw.click),
    episode_count: 1
  };
}
function dyPostCard(raw) {
  if (!raw || !raw.id) return null;
  const videos = Array.isArray(raw.videos) ? raw.videos : [];
  // 纯图文黑料帖过滤掉（同黄果吃瓜口径），只出带视频的
  if (!videos.length) return null;
  const tags = dyTagNames(raw.tags);
  return {
    id: String(raw.id), kind: 'post',
    title: dyStripTags(raw.title || '').slice(0, 80) || '抖阴黑料',
    cover: dyPostCover(raw),
    description: dyStripTags(raw.content || '').slice(0, 220),
    tags, duration: 0,
    author: dyAuthor(raw), heat: dyMetric(raw.click),
    episode_count: videos.length
  };
}
function dyChannel(cfg, id) {
  const t = String(id || '').trim();
  if (!t) return null;
  return cfg.channels.find(c => c.id === t || c.label === t || c.cate === t) ||
    (/^(cat|tag)_id_/.test(t)
      ? {id: t, label: t, kind: 'selected', cate: t}
      : {id: t, label: t, kind: 'selected', cate: 'cat_id_' + t});
}
async function dyChannelPage(cfg, channel, page) {
  if (channel && channel.kind === 'scandal') {
    const data = {page: String(page), page_size: '60'};
    if (channel.cat) data.cat_id = String(channel.cat);
    const result = await dyApi(cfg, cfg.endpoints.postList, data);
    const items = ((result && (result.data || result.list)) || [])
      .map(dyPostCard).filter(Boolean).slice(0, 24);
    return {items, total: Number(result && result.total) || 0};
  }
  if (channel && channel.kind === 'recommend') {
    const result = await dyApi(cfg, cfg.endpoints.recommend,
      {page: String(page), page_size: '24'});
    return {items: ((result && (result.data || result.list)) || [])
      .map(dyCard).filter(Boolean),
      total: Number(result && result.total) || 0};
  }
  const result = await dyApi(cfg, cfg.endpoints.selected, {
    cate_id: channel ? (channel.cate || '') : '',
    page: String(page), page_size: '24'
  });
  return {items: ((result && (result.data || result.list)) || [])
    .map(dyCard).filter(Boolean),
    total: Number(result && result.total) || 0};
}
async function dyCatalog(cfg, force) {
  if (!force && dyCatalogCache && Date.now() - dyCatalogCache.fetchedAt < 3600e3) {
    return dyCatalogCache;
  }
  const result = await dyApi(cfg, cfg.endpoints.selected,
    {cate_id: '', page: '1', page_size: '1'});
  const genres = ((result && result.filter) || [])
    .filter(f => f && f.code && f.code !== 'all' && f.name)
    .map(f => ({name: dyStripTags(f.name), code: String(f.code)}));
  if (!genres.length) throw new Error('抖阴分类目录为空');
  dyCatalogCache = {genres, fetchedAt: Date.now()};
  return dyCatalogCache;
}
function dyAbsUrl(cfg, value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (url.startsWith('//')) return 'https:' + url;
  if (/^https?:\/\//i.test(url)) return url;
  return dyPickHost(cfg) + (url.startsWith('/') ? url : '/' + url);
}
async function dyDetail(cfg, id, kind) {
  if (kind === 'post') {
    const raw = await dyApi(cfg, cfg.endpoints.postDetail, {id: String(id)});
    if (!raw || !raw.id) throw new Error('黑料帖子不存在或已下架');
    const videos = (Array.isArray(raw.videos) ? raw.videos : [])
      .map(v => dyAbsUrl(cfg, v && v.url)).filter(Boolean);
    const card = dyPostCard(Object.assign({}, raw, {videos: raw.videos})) || {
      id: String(raw.id), kind: 'post', title: dyStripTags(raw.title || '抖阴黑料'),
      cover: dyPostCover(raw), description: dyStripTags(raw.content || '').slice(0, 220),
      tags: dyTagNames(raw.tags), duration: 0, author: dyAuthor(raw),
      heat: dyMetric(raw.click), episode_count: videos.length
    };
    return Object.assign({}, card, {
      episodes: videos.length > 1
        ? videos.map((_, i) => ({ep: i + 1, title: '片段 ' + (i + 1)}))
        : [{ep: 1, title: '正片'}],
      related: []
    });
  }
  const raw = await dyApi(cfg, cfg.endpoints.detail, {id: String(id)});
  if (!raw || !(raw.id || raw.lid)) throw new Error('抖阴详情为空');
  const card = dyCard(raw);
  const linkItems = [];
  for (const group of Array.isArray(raw.links) ? raw.links : []) {
    for (const item of (group && group.items) || []) {
      if (item && item.id) {
        linkItems.push({id: String(item.id), name: String(item.name || '')});
      }
    }
  }
  const related = (Array.isArray(raw.recommend_items) ? raw.recommend_items : [])
    .filter(item => item && (!item.type || item.type === 'video'))
    .map(dyCard).filter(Boolean).slice(0, 12);
  return Object.assign({}, card, {
    description: dyStripTags(raw.description || '').slice(0, 1200) ||
      card.description,
    episodes: linkItems.length > 1
      ? linkItems.map((item, i) =>
          ({ep: i + 1, title: item.name || '第' + (i + 1) + '集'}))
      : [{ep: 1, title: '正片'}],
    related
  });
}
async function dyPlay(cfg, id, kind, ep) {
  if (kind === 'post') {
    const raw = await dyApi(cfg, cfg.endpoints.postDetail, {id: String(id)});
    const videos = (Array.isArray(raw && raw.videos) ? raw.videos : [])
      .map(v => dyAbsUrl(cfg, v && v.url)).filter(Boolean);
    if (!videos.length) throw new Error('这个黑料没有视频（纯图文帖）');
    const lines = videos.map((url, i) => ({
      name: videos.length > 1 ? '抖阴黑料 · 片段 ' + (i + 1) : '抖阴黑料 · HLS',
      url
    }));
    const selected = Math.min(Math.max(1, ep), lines.length) - 1;
    if (selected > 0) lines.unshift(lines.splice(selected, 1)[0]);
    return {lines, title: dyStripTags(raw.title || '')};
  }
  let raw = await dyApi(cfg, cfg.endpoints.detail, {id: String(id)});
  if (ep > 1) {
    const linkItems = [];
    for (const group of Array.isArray(raw && raw.links) ? raw.links : []) {
      for (const item of (group && group.items) || []) {
        if (item && item.id) linkItems.push(String(item.id));
      }
    }
    if (linkItems.length >= ep && linkItems[ep - 1] !== String(id)) {
      raw = await dyApi(cfg, cfg.endpoints.detail, {id: linkItems[ep - 1]});
    }
  }
  const lines = [];
  for (const play of Array.isArray(raw && raw.play_links) ? raw.play_links : []) {
    const url = dyAbsUrl(cfg, play && play.m3u8_url);
    if (url && !lines.some(line => line.url === url)) {
      lines.push({name: '抖阴 · ' + String(play.name || '线路' + (lines.length + 1)), url});
    }
    const hevc = dyAbsUrl(cfg, play && play.hevc_url);
    if (hevc && !lines.some(line => line.url === hevc)) {
      lines.push({name: '抖阴 · HEVC', url: hevc});
    }
  }
  if (!lines.length) throw new Error('这部片子没有可用播放线路');
  return {lines, title: dyStripTags(raw.name || '')};
}
function dyJson(data, status) {
  return new Response(JSON.stringify(data), {status: status || 200, headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store'}});
}
async function handleDouyin(request, env, url) {
  const envToken = env && env.IMG_TOKEN ? String(env.IMG_TOKEN) : '';
  if (envToken && url.searchParams.get('token') !== envToken) {
    return dyJson({error: 'unauthorized'}, 401);
  }
  const {cfg} = await dyLoad(env, false);
  const q = url.searchParams;
  const page = Math.max(1, parseInt(q.get('page') || '1', 10) || 1);
  try {
    switch (url.pathname) {
      case '/dy/home': {
        const channel = q.get('sort') === 'latest'
          ? dyChannel(cfg, 'latest') : dyChannel(cfg, 'recommend');
        return dyJson(await dyChannelPage(cfg, channel, page));
      }
      case '/dy/category': {
        const cate = q.get('cate') || '';
        return dyJson(await dyChannelPage(cfg,
          cate ? dyChannel(cfg, cate) : null, page));
      }
      case '/dy/scandal': {
        const cate = q.get('cate') || 'scandal_all';
        return dyJson(await dyChannelPage(cfg, dyChannel(cfg, cate), page));
      }
      case '/dy/tags': {
        const tag = q.get('tag') || '';
        return dyJson(await dyChannelPage(cfg,
          tag ? dyChannel(cfg, tag) : null, page));
      }
      case '/dy/rank': {
        const channel = q.get('kind') === 'latest'
          ? dyChannel(cfg, 'latest') : dyChannel(cfg, 'recommend');
        const result = await dyChannelPage(cfg, channel, page);
        result.items = result.items.map((item, i) =>
          Object.assign({}, item, {rank: (page - 1) * 24 + i + 1}));
        return dyJson(result);
      }
      case '/dy/search': {
        const result = await dyApi(cfg, cfg.endpoints.search, {
          keywords: q.get('q') || '', page: String(page), page_size: '24'
        });
        return dyJson({
          items: ((result && (result.data || result.list)) || [])
            .map(dyCard).filter(Boolean),
          total: Number(result && result.total) || 0
        });
      }
      case '/dy/detail': {
        const id = q.get('id') || '';
        if (!id) return dyJson({error: '缺少影片 ID'}, 400);
        return dyJson(await dyDetail(cfg, id, q.get('kind') || 'movie'));
      }
      case '/dy/play': {
        const id = q.get('id') || '';
        if (!id) return dyJson({error: '缺少影片 ID'}, 400);
        const ep = Math.max(1, parseInt(q.get('ep') || '1', 10) || 1);
        return dyJson(await dyPlay(cfg, id, q.get('kind') || 'movie', ep));
      }
      default:
        return dyJson({error: 'not found'}, 404);
    }
  } catch (e) {
    return dyJson({error: String(e && e.message || e)}, 502);
  }
}

// ---- 抖阴封面解密（/img?src=douyin&url=<.bnc>）----
// .bnc 为 AES-128-ECB 整文件加密（Pkcs7），key 是站方 runtime config 的
// img_key（16 字符 UTF8）。站方前端组件 decryptBase64(base64, img_key)
// 同款算法；WebCrypto 不支持 ECB，这里用纯 JS AES-128 解密实现
// （无字符串生成代码，Workers 兼容）。img_key 动态发现：拉站方首页
// Nuxt payload（__NUXT_DATA__ devalue 数组）里 img_key 指向的字符串，
// 内存缓存 1 小时；发现失败回落内置当前值；解密失败强制刷新 key 重试
// 一次（仿黄果封面机制），站方轮换 key 后无需重新部署。
const DY_IMG_KEY_FALLBACK = '525202f9149e061d';
const DY_COVER_SUFFIXES = ['.jdyxch.site'];
const dyCoverHosts = new Set(['bgmw.jdyxch.site']); // 接口实际下发的封面域名（运行时学习）
let dyImgKeyCache = null; // {key, from: 'dynamic'|'builtin', fetchedAt}
let dyImgKeyPromise = null;

function dyCoverOf(value) {
  let t = String(value == null ? '' : value).trim();
  if (!t) return '';
  if (t.startsWith('//')) t = 'https:' + t;
  else if (/^http:\/\//i.test(t)) t = 'https://' + t.slice(7);
  // 去缩略图后缀拿原图（源 coverOf/coverHiRes 口径）
  t = t.replace(/-small(\.[a-z0-9]+)$/i, '$1')
       .replace(/[-_](small|thumb|mini)(\.[a-z0-9]+)$/i, '$2');
  if (!/^https:\/\//i.test(t)) return '';
  if (/\.bnc($|\?)/i.test(t)) {
    try { dyCoverHosts.add(new URL(t).hostname.toLowerCase()); } catch (_) {}
  }
  return t;
}
function dyHeadico(raw) {
  let user = (raw && (raw.user || raw.user_id)) || {};
  if (Array.isArray(user)) user = user[0] || {};
  return dyCoverOf(user.headico || '');
}
function dyPostCover(raw) {
  const images = Array.isArray(raw && raw.images) ? raw.images : [];
  const videos = Array.isArray(raw && raw.videos) ? raw.videos : [];
  return dyCoverOf(images[0] && images[0].url) ||
    dyCoverOf(videos[0] && videos[0].img) || dyHeadico(raw);
}

// 纯 JS AES-128 解密（ECB 逐块）。S 盒由 GF(2^8) 求逆 + 仿射变换生成，
// 不嵌大表；只做解密方向（InvShiftRows/InvSubBytes/InvMixColumns）。
let dyAesTables = null;
function dyGfMul(a, b) {
  let r = 0;
  while (b) {
    if (b & 1) r ^= a;
    a = (a << 1) ^ (a & 0x80 ? 0x11b : 0);
    b >>= 1;
  }
  return r & 0xff;
}
function dyAesInit() {
  if (dyAesTables) return dyAesTables;
  const sbox = new Uint8Array(256), invSbox = new Uint8Array(256);
  for (let x = 0; x < 256; x++) {
    let inv = 0;
    if (x) {
      inv = 1;
      for (let i = 0; i < 254; i++) inv = dyGfMul(inv, x); // x^254 = x^-1
    }
    const rot = (v, n) => ((v << n) | (v >> (8 - n))) & 0xff;
    const s = (inv ^ rot(inv, 1) ^ rot(inv, 2) ^ rot(inv, 3) ^ rot(inv, 4) ^ 0x63) & 0xff;
    sbox[x] = s;
    invSbox[s] = x;
  }
  const mul = {};
  for (const coef of [9, 11, 13, 14]) {
    mul[coef] = new Uint8Array(256);
    for (let x = 0; x < 256; x++) mul[coef][x] = dyGfMul(x, coef);
  }
  dyAesTables = {sbox, invSbox, mul};
  return dyAesTables;
}
function dyAes128EcbDecrypt(cipher, keyBytes) {
  const {sbox, invSbox, mul} = dyAesInit();
  // 密钥扩展：44 个字（176 字节轮密钥）
  const wk = new Uint8Array(176);
  wk.set(keyBytes.subarray(0, 16));
  const rcon = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
  for (let i = 4; i < 44; i++) {
    let t0 = wk[(i - 1) * 4], t1 = wk[(i - 1) * 4 + 1],
        t2 = wk[(i - 1) * 4 + 2], t3 = wk[(i - 1) * 4 + 3];
    if (i % 4 === 0) {
      const r = t0;
      t0 = sbox[t1] ^ rcon[i / 4 - 1]; t1 = sbox[t2]; t2 = sbox[t3]; t3 = sbox[r];
    }
    wk[i * 4] = wk[(i - 4) * 4] ^ t0;
    wk[i * 4 + 1] = wk[(i - 4) * 4 + 1] ^ t1;
    wk[i * 4 + 2] = wk[(i - 4) * 4 + 2] ^ t2;
    wk[i * 4 + 3] = wk[(i - 4) * 4 + 3] ^ t3;
  }
  const out = new Uint8Array(cipher.length);
  const s = new Uint8Array(16), tmp = new Uint8Array(16);
  const addRoundKey = round => {
    for (let i = 0; i < 16; i++) s[i] ^= wk[round * 16 + i];
  };
  for (let block = 0; block < cipher.length; block += 16) {
    s.set(cipher.subarray(block, block + 16));
    addRoundKey(10);
    for (let round = 9; round >= 1; round--) {
      // InvShiftRows：行 r 右移 r（状态按列主序 s[r + 4c]）
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) tmp[r + 4 * c] = s[r + 4 * ((c - r + 4) % 4)];
      }
      for (let i = 0; i < 16; i++) s[i] = invSbox[tmp[i]]; // InvSubBytes
      addRoundKey(round);
      // InvMixColumns
      for (let c = 0; c < 4; c++) {
        const a0 = s[4 * c], a1 = s[4 * c + 1], a2 = s[4 * c + 2], a3 = s[4 * c + 3];
        s[4 * c]     = mul[14][a0] ^ mul[11][a1] ^ mul[13][a2] ^ mul[9][a3];
        s[4 * c + 1] = mul[9][a0]  ^ mul[14][a1] ^ mul[11][a2] ^ mul[13][a3];
        s[4 * c + 2] = mul[13][a0] ^ mul[9][a1]  ^ mul[14][a2] ^ mul[11][a3];
        s[4 * c + 3] = mul[11][a0] ^ mul[13][a1] ^ mul[9][a2]  ^ mul[14][a3];
      }
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) tmp[r + 4 * c] = s[r + 4 * ((c - r + 4) % 4)];
    }
    for (let i = 0; i < 16; i++) s[i] = invSbox[tmp[i]];
    addRoundKey(0);
    out.set(s, block);
  }
  return out;
}
function dySniffType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
  return null;
}
function dyDecryptBnc(cipher, imgKey) {
  const keyBytes = new TextEncoder().encode(String(imgKey || ''));
  if (keyBytes.length !== 16) return null;
  if (!cipher.length || cipher.length % 16 !== 0) return null;
  const plain = dyAes128EcbDecrypt(cipher, keyBytes);
  const pad = plain[plain.length - 1];
  if (pad < 1 || pad > 16 || pad > plain.length) return null;
  for (let i = plain.length - pad; i < plain.length; i++) {
    if (plain[i] !== pad) return null;
  }
  const body = plain.subarray(0, plain.length - pad);
  const type = dySniffType(body);
  return type ? {plain: body, type} : null;
}
function dyValidImgKey(v) {
  return typeof v === 'string' && new TextEncoder().encode(v).length === 16 ? v : '';
}
function dyParseImgKey(html) {
  const m = /<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (m) {
    try {
      const arr = JSON.parse(m[1]);
      if (Array.isArray(arr)) {
        for (const el of arr) {
          if (el && typeof el === 'object' && !Array.isArray(el) && 'img_key' in el) {
            const v = typeof el.img_key === 'number' ? arr[el.img_key] : el.img_key;
            const key = dyValidImgKey(v);
            if (key) return key;
          }
        }
      }
    } catch (_) {}
  }
  const direct = /"img_key"\s*:\s*"([^"]+)"/.exec(html);
  return direct ? dyValidImgKey(direct[1]) : '';
}
async function dyFetchImgKey(cfg) {
  const hosts = [dyPickHost(cfg), ...cfg.hosts.filter(h => h !== dyPickHost(cfg))];
  for (const host of hosts) {
    try {
      const resp = await fetchWithTimeout(host + '/', {headers: {
        Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9', 'User-Agent': cfg.ua,
        Referer: host + '/'}});
      if (!resp.ok) continue;
      const key = dyParseImgKey(await resp.text());
      if (key) return key;
    } catch (_) {}
  }
  return '';
}
async function dyImgKey(cfg, force) {
  if (!force && dyImgKeyCache && Date.now() - dyImgKeyCache.fetchedAt < 3600e3) {
    return dyImgKeyCache;
  }
  if (!force && dyImgKeyPromise) return dyImgKeyPromise;
  const task = (async () => {
    const discovered = await dyFetchImgKey(cfg).catch(() => '');
    if (discovered) {
      dyImgKeyCache = {key: discovered, from: 'dynamic', fetchedAt: Date.now()};
    } else if (dyImgKeyCache && dyImgKeyCache.from === 'dynamic') {
      dyImgKeyCache.fetchedAt = Date.now(); // 发现失败先用旧的动态 key
    } else {
      dyImgKeyCache = {key: DY_IMG_KEY_FALLBACK, from: 'builtin', fetchedAt: Date.now()};
    }
    return dyImgKeyCache;
  })();
  if (!force) {
    dyImgKeyPromise = task.finally(() => { dyImgKeyPromise = null; });
    return dyImgKeyPromise;
  }
  return task;
}
async function handleDyImg(request, env, url) {
  const token = env && env.IMG_TOKEN ? String(env.IMG_TOKEN) : '';
  if (token && url.searchParams.get('token') !== token) {
    return textResponse('unauthorized: token 不对或未带 token', 401);
  }
  let targetUrl;
  try { targetUrl = new URL(url.searchParams.get('url') || ''); } catch (_) {
    return textResponse('bad request: url 参数缺失或不合法', 400);
  }
  const host = targetUrl.hostname.toLowerCase();
  const hostAllowed = dyCoverHosts.has(host) ||
    DY_COVER_SUFFIXES.some(suffix => host.endsWith(suffix));
  if (targetUrl.protocol !== 'https:' || targetUrl.username || targetUrl.password ||
      (targetUrl.port && targetUrl.port !== '443') ||
      !/\.bnc$/i.test(targetUrl.pathname) || !hostAllowed) {
    return textResponse('forbidden: 只允许抖阴封面 CDN 的 https .bnc 地址（' + host + '）', 403);
  }
  let cache = null, cacheKey = null;
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      cache = caches.default;
      cacheKey = new Request(url.origin + '/img/douyin/' + host + targetUrl.pathname);
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    }
  } catch (_) { cache = null; }
  const {cfg} = await dyLoad(env, false);
  const upstream = await fetchWithTimeout(targetUrl.toString(), {headers: {
    'User-Agent': cfg.ua, Referer: dyPickHost(cfg) + '/'}});
  if (!upstream.ok) return textResponse('upstream ' + upstream.status, 502);
  const cipher = new Uint8Array(await upstream.arrayBuffer());
  if (!cipher.length || cipher.length % 16 !== 0 || cipher.length > 8 * 1024 * 1024) {
    return textResponse('upstream 不是抖阴加密封面（长度异常）', 502);
  }
  let keyInfo = await dyImgKey(cfg, false);
  let result = dyDecryptBnc(cipher, keyInfo.key);
  if (!result) {
    // 解密失败：可能 img_key 刚轮换而本地缓存还是旧的，强制刷新再试一次
    const fresh = await dyImgKey(cfg, true);
    if (fresh.key !== keyInfo.key) {
      keyInfo = fresh;
      result = dyDecryptBnc(cipher, keyInfo.key);
    }
  }
  if (!result) {
    return textResponse('decrypt failed: 抖阴封面解密失败（key 来源 ' +
      keyInfo.from + '，已尝试刷新站方首页 img_key）', 502);
  }
  const response = new Response(result.plain, {headers: {
    'Content-Type': result.type,
    'Content-Length': String(result.plain.byteLength),
    'Cache-Control': 'public, max-age=604800, immutable',
    'Access-Control-Allow-Origin': '*',
    'x-dy-key-source': keyInfo.from
  }});
  if (cache && cacheKey) {
    try { await cache.put(cacheKey, response.clone()); } catch (_) {}
  }
  return response;
}

// 生成模块时注入的抖阴筛选选项（分类/黑料/标签，一次做全）
function dyModuleOptions(cfg, catalog) {
  const categoryOptions = [{title: '全部', value: ''}];
  for (const c of cfg.channels) {
    if (c.kind === 'selected' && c.id !== 'latest') {
      categoryOptions.push({title: c.label, value: c.id});
    }
  }
  const scandalOptions = [{title: '全部黑料', value: 'scandal_all'}];
  for (const c of cfg.channels) {
    if (c.kind === 'scandal' && c.id !== 'scandal_all') {
      scandalOptions.push({title: c.label, value: c.id});
    }
  }
  const tagOptions = [{title: '全部标签', value: ''}];
  const genres = (catalog && catalog.genres) || [];
  if (genres.length) {
    for (const g of genres) tagOptions.push({title: g.name, value: g.code});
  } else {
    for (const c of cfg.channels) {
      if (c.kind === 'selected' && c.id !== 'latest' && c.cate) {
        tagOptions.push({title: c.label, value: c.cate});
      }
    }
  }
  return {categoryOptions, scandalOptions, tagOptions};
}


// ==================== 根页面状态 + /health ====================
// 根路径返回状态页：平时只显示当前状态，详细信息在可展开区里；
// /health 保持 JSON 接口不变，两者共用 collectStatus 现查判定。
function escHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 封面解密自检：用当前 key/iv/算法加密一段 JPEG 头再走 tryDecrypt 解回，
// 验证 WebCrypto 解密链路与当前密钥参数可用（不代表上游封面一定可达）。
async function decryptSelfTest(config) {
  try {
    const plain = new Uint8Array(32);
    plain[0] = 0xff; plain[1] = 0xd8; plain[2] = 0xff; plain[3] = 0xe0;
    const key = await crypto.subtle.importKey(
      'raw', config.keyBytes, {name: config.algorithm.name}, false, ['encrypt']);
    const params = config.algorithm.mode === 'ctr'
      ? {name: 'AES-CTR', counter: config.ivBytes, length: 128}
      : {name: config.algorithm.name, iv: config.ivBytes};
    const cipher = await crypto.subtle.encrypt(params, key, plain);
    const result = await tryDecrypt(config, cipher);
    return !!result;
  } catch (_) { return false; }
}

async function collectStatus(env, url, withCatalog) {
  let config = null;
  try { config = await loadConfig(env, url.origin, false); } catch (_) {}
  const source = memorySource;
  const ext = source ? extractWidgetCfg(source.json)
    : {cfg: FALLBACK_CFG, missing: ['source-fetch-failed']};
  const missing = ext.missing.slice();
  let catalog = memoryCatalog;
  if (withCatalog) {
    try { catalog = await fetchCatalog(ext.cfg, false); }
    catch (_) { if (!missing.includes('catalog-fetch-failed')) missing.push('catalog-fetch-failed'); }
  }
  const tx = await txLoad(env, false);
  let txCatalogData = txCatalogCache;
  if (withCatalog) {
    try { txCatalogData = await txCatalog(tx.cfg, false); } catch (_) {}
  }
  const dy = await dyLoad(env, false);
  let dyCatalogData = dyCatalogCache;
  if (withCatalog) {
    try { dyCatalogData = await dyCatalog(dy.cfg, false); } catch (_) {}
  }
  const decryptOk = config ? await decryptSelfTest(config) : false;
  const formatBroken = missing.some(m => /Format(changed?)|source-fetch-failed/.test(m));
  const moduleState = !source ? 'fail' : (missing.length ? 'warn' : 'ok');
  const healthState = (moduleState === 'ok' && decryptOk &&
      config && config.source === 'dynamic' && !lastFetchError)
    ? 'ok' : ((source && decryptOk && !formatBroken) ? 'warn' : 'fail');
  return {config, source, cfg: ext.cfg, missing, catalog, decryptOk, tx, txCatalogData,
          dy, dyCatalogData,
          moduleState, healthState, formatBroken};
}

function statusLabel(state, okText, warnText, failText) {
  return state === 'ok' ? okText : (state === 'warn' ? warnText : failText);
}

function renderHome(env, url, st) {
  const importUrl = url.origin + '/widget.js';
  const rexUrl = 'https://rexnow.tv/widget/?url=' + encodeURIComponent(importUrl);
  const tokenRequired = !!(env && env.IMG_TOKEN);
  const cfg = st.cfg, config = st.config, catalog = st.catalog;
  const topicsCount = catalog ? catalog.topics.length : 0;
  const tagGroups = catalog ? catalog.tagGroups.map(g => g.name + ':' + g.tags.length) : [];
  const tagsTotal = catalog ? catalog.tagGroups.reduce((n, g) => n + g.tags.length, 0) : 0;
  const decryptText = st.decryptOk
    ? '成功' + (config && config.source === 'builtin' ? '（内置密钥）' : '')
    : '失败';
  const decryptState = st.decryptOk ? (config && config.source === 'dynamic' ? 'ok' : 'warn') : 'fail';
  const healthText = statusLabel(st.healthState, '健康', '降级', '异常');
  const healthLabel = statusLabel(st.healthState, '运行正常', '部分降级', '需要排查');
  const row = (k, v) => '<div class="kv"><span>' + escHtml(k) + '</span><b>' +
    escHtml(v == null || v === '' ? '—' : v) + '</b></div>';
  const statusCard = (name, state, value, meta) =>
    '<div class="stat"><div class="stat-top"><span class="stat-name">' + escHtml(name) + '</span>' +
    '<i class="dot ' + state + '"></i></div>' +
    '<div class="stat-value ' + state + '">' + escHtml(value) + '</div>' +
    '<div class="stat-meta">' + escHtml(meta) + '</div></div>';
  const details =
    row('源版本', cfg.srcVersion) +
    row('密钥来源', config ? config.source : 'unknown') +
    row('解密算法', config ? config.algorithm.label : '') +
    row('Manifest 版本', config ? config.version : '') +
    row('Manifest ID', config ? config.manifestId : '') +
    row('Manifest 地址', config ? config.sourceUrl : '') +
    row('配置更新时间', config ? config.updatedAt : '') +
    row('协议', cfg.protocol) +
    row('线路域名', cfg.origin) +
    row('Scopes', Object.keys(cfg.scopes).map(k => k + '=' + cfg.scopes[k]).join(' · ')) +
    row('分类', cfg.categories.map(c => c.title).join('、')) +
    row('专题数量', topicsCount) +
    row('标签分组', tagGroups.join(' · ')) +
    row('标签总数', tagsTotal) +
    row('吃瓜分类', catalog && catalog.postCategories ? catalog.postCategories.map(c => c.title).join('、') : '') +
    row('提取缺失', st.missing.length ? st.missing.join(', ') : '无') +
    row('图片域名白名单', config ? config.hosts.join(', ') : '') +
    row('最近拉取错误', lastFetchError || '无') +
    row('糖心源版本', st.tx ? st.tx.cfg.version : '') +
    row('糖心源状态', st.tx ? st.tx.source : '') +
    row('糖心频道', st.tx ? st.tx.cfg.channels.map(c => c.label).join('、') : '') +
    row('糖心标签/演员', st.txCatalogData ? st.txCatalogData.tags.length + ' 标签 · ' + st.txCatalogData.actors.length + ' 演员' : '') +
    row('糖心提取缺失', st.tx && st.tx.missing.length ? st.tx.missing.join(', ') : '无') +
    row('抖阴源版本', st.dy ? st.dy.cfg.version : '') +
    row('抖阴源状态', st.dy ? st.dy.source : '') +
    row('抖阴频道', st.dy ? st.dy.cfg.channels.length + ' 频道（分类 ' + st.dy.cfg.channels.filter(c => c.kind === 'selected').length + ' · 黑料 ' + st.dy.cfg.channels.filter(c => c.kind === 'scandal').length + '）' : '') +
    row('抖阴标签', st.dyCatalogData ? st.dyCatalogData.genres.length + ' 标签' : '') +
    row('抖阴口令来源', dyKeyCache ? dyKeyCache.from : 'builtin（未发现）') +
    row('抖阴封面解密', 'AES-128-ECB · img_key 来源 ' + (dyImgKeyCache ? dyImgKeyCache.from : '未加载（首次封面请求时发现）')) +
    row('抖阴提取缺失', st.dy && st.dy.missing.length ? st.dy.missing.join(', ') : '无') +
    row('令牌保护', tokenRequired ? '已开启' : '未开启');
  const tokenNote = tokenRequired
    ? '<p class="note note-warn">封面令牌保护已开启：导入地址需要带 <code>?token=...</code>，否则封面会 401。</p>'
    : '<p class="note">复制地址后填入 Rex 模块导入；也可以直接点「导入 Rex」。</p>';
  const html = `<!DOCTYPE html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<title>黄果糖心抖阴 · Worker</title>
<link rel="icon" type="image/png" href="https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_huangguo.png">
<link rel="apple-touch-icon" href="https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_huangguo.png">
<style>
:root{
  --bg:#08090d;--panel:#11131a;--panel2:#181b24;--elev:#1e222d;
  --hair:rgba(255,255,255,.07);--hair2:rgba(255,255,255,.12);
  --txt:#f3f5f9;--sub:#9aa0b0;--dim:#636a7c;
  --acc:#5b8cff;--acc-deep:#3f6fe0;--acc-soft:rgba(91,140,255,.13);--acc-soft2:rgba(91,140,255,.22);
  --ok:#34d399;--warn:#fbbf24;--err:#fb7185;--violet:#a78bfa;
  --r-lg:18px;--r:14px;--r-sm:10px;
  --sh:0 1px 2px rgba(0,0,0,.35),0 10px 28px -14px rgba(0,0,0,.6);
  --sh-lg:0 2px 6px rgba(0,0,0,.4),0 24px 60px -18px rgba(0,0,0,.7);
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html,body{min-height:100%;background:var(--bg);color:var(--txt);
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
  font-size:14px;line-height:1.55;-webkit-font-smoothing:antialiased}
body{min-height:100vh;padding:0 16px 34px;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;
  background:radial-gradient(900px 420px at 50% -12%,var(--acc-soft),transparent 64%),
             radial-gradient(700px 360px at 100% 12%,rgba(167,139,250,.10),transparent 62%)}
body::after{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.35;
  background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),
                   linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);
  background-size:44px 44px;mask-image:linear-gradient(180deg,rgba(0,0,0,.65),transparent 70%)}
::selection{background:var(--acc-soft2);color:#fff}
.shell{position:relative;z-index:1;width:100%;max-width:720px;margin:0 auto}
header{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px 2px 18px}
.brand{display:flex;align-items:center;gap:11px;min-width:0}
.brand-mark{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;
  flex:none;overflow:hidden}
.brand-mark img{width:100%;height:100%;object-fit:contain;display:block}
.brand-copy{min-width:0}
.brand-name{font-size:15px;font-weight:700;letter-spacing:.02em;white-space:nowrap;line-height:1.2}
.brand-name span{font-size:9px;color:var(--dim);letter-spacing:.16em;margin-left:5px;font-weight:600}
.brand-sub{font-size:11px;color:var(--dim);margin-top:3px;white-space:nowrap}
.live-pill{display:inline-flex;align-items:center;gap:7px;flex:none;padding:7px 11px;border:1px solid var(--hair);
  border-radius:999px;background:rgba(24,27,36,.7);color:var(--sub);font-size:11.5px;white-space:nowrap}
.dot{width:7px;height:7px;border-radius:50%;flex:none;background:var(--dim);display:inline-block}
.dot.ok{background:var(--ok);box-shadow:0 0 0 3px rgba(52,211,153,.12);animation:pulse 2.4s infinite}
.dot.warn{background:var(--warn);box-shadow:0 0 0 3px rgba(251,191,36,.12)}
.dot.fail{background:var(--err);box-shadow:0 0 0 3px rgba(251,113,133,.12)}
@keyframes pulse{0%,100%{box-shadow:0 0 0 3px rgba(52,211,153,.10)}50%{box-shadow:0 0 0 6px rgba(52,211,153,0)}}
.hero{position:relative;overflow:hidden;padding:27px 24px 24px;border:1px solid var(--hair2);border-radius:22px;
  background:linear-gradient(180deg,rgba(24,27,36,.96),rgba(17,19,26,.98));box-shadow:var(--sh-lg)}
.hero:before{content:"";position:absolute;inset:-36% 18% auto;height:260px;pointer-events:none;
  background:radial-gradient(circle,rgba(91,140,255,.20),transparent 68%)}
.hero>*{position:relative}
.eyebrow{display:flex;align-items:center;gap:8px;color:var(--acc);font-size:10px;font-weight:700;
  letter-spacing:.18em;text-transform:uppercase}
.eyebrow:before{content:"";width:18px;height:1px;background:var(--acc);opacity:.8}
h1{margin-top:12px;font-size:30px;line-height:1.15;letter-spacing:-.02em;font-weight:760}
.sub{margin-top:9px;max-width:34em;color:var(--sub);font-size:13.5px;line-height:1.65}
.meta-line{display:flex;flex-wrap:wrap;gap:7px;margin-top:17px}
.meta-line span{padding:5px 9px;border:1px solid var(--hair);border-radius:999px;background:rgba(255,255,255,.025);
  color:var(--dim);font-size:10.5px;letter-spacing:.02em}
.panel{position:relative;margin-top:14px;padding:18px;border:1px solid var(--hair);border-radius:var(--r-lg);
  background:linear-gradient(180deg,rgba(24,27,36,.88),rgba(17,19,26,.94));box-shadow:var(--sh);
  backdrop-filter:blur(10px)}
.panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.kicker{color:var(--dim);font-size:9.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
h2{margin-top:5px;font-size:17px;line-height:1.25;font-weight:700;letter-spacing:-.01em}
.tag{flex:none;padding:5px 8px;border:1px solid var(--hair);border-radius:7px;background:rgba(255,255,255,.025);
  color:var(--dim);font-size:10.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.mini-link{flex:none;color:var(--acc);text-decoration:none;font-size:11px;padding-top:3px}
.mini-link:hover{text-decoration:underline}
.urlbox{margin-top:14px;padding:11px 12px;border:1px solid var(--hair);border-radius:12px;background:#0b0d12}
.url-label{display:block;color:var(--dim);font-size:10px;letter-spacing:.06em;margin-bottom:5px}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
#importUrl{display:block;color:#e8edff;font-size:12.5px;line-height:1.55;word-break:break-all}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:10px 14px;
  border-radius:var(--r-sm);font-family:inherit;font-size:13.5px;font-weight:650;line-height:1.2;
  text-decoration:none;cursor:pointer;transition:transform .12s,filter .15s,border-color .15s,background .15s}
.btn:active{transform:scale(.98)}
.btn.primary{background:linear-gradient(180deg,var(--acc),var(--acc-deep));border:1px solid rgba(255,255,255,.10);
  color:#fff;box-shadow:0 8px 22px -10px var(--acc)}
.btn.primary:hover{filter:brightness(1.08)}
.btn.ghost{background:var(--panel2);border:1px solid var(--hair2);color:var(--sub)}
.btn.ghost:hover{border-color:var(--acc);color:var(--acc);background:var(--acc-soft)}
.btn.copied{color:var(--ok);border-color:rgba(52,211,153,.35);background:rgba(52,211,153,.10)}
.btn-arrow{font-size:14px;line-height:1;opacity:.9}
.note{margin-top:11px;color:var(--dim);font-size:11.5px;line-height:1.6}
.note code{color:var(--sub);background:rgba(255,255,255,.05);padding:1px 4px;border-radius:4px}
.note-warn{color:#d7b56a}
.status-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}
.stat{padding:14px 13px 13px;border:1px solid var(--hair);border-radius:var(--r);background:rgba(255,255,255,.024)}
.stat-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.stat-name{color:var(--sub);font-size:11.5px}
.stat-value{margin-top:9px;font-size:17px;font-weight:750;line-height:1.2;letter-spacing:-.01em}
.stat-value.ok{color:var(--ok)}.stat-value.warn{color:var(--warn)}.stat-value.fail{color:var(--err)}
.stat-meta{margin-top:6px;color:var(--dim);font-size:10.5px;line-height:1.45;word-break:break-word}
details.panel{padding:0;overflow:hidden}
summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:16px 18px;cursor:pointer;user-select:none;font-size:13.5px;font-weight:650}
summary::-webkit-details-marker{display:none}
.summary-sub{color:var(--dim);font-size:10.5px;font-weight:400;margin-left:8px}
.chev{color:var(--dim);font-size:18px;line-height:1;transition:transform .2s;transform:rotate(0)}
details[open] .chev{transform:rotate(90deg)}
.details-body{padding:0 18px 14px;border-top:1px solid var(--hair)}
.kv{display:grid;grid-template-columns:92px minmax(0,1fr);gap:12px;padding:10px 0;
  border-bottom:1px solid rgba(255,255,255,.055);font-size:12.5px;line-height:1.5}
.kv:last-child{border-bottom:0}
.kv span{color:var(--dim)}
.kv b{font-weight:500;color:var(--txt);word-break:break-word}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:18px 3px 0;
  color:var(--dim);font-size:10.5px;letter-spacing:.02em}
@media(max-width:560px){
  body{padding:0 12px 28px}
  header{padding:16px 2px 14px}
  .brand-mark{width:34px;height:34px;border-radius:11px;font-size:10px}
  .brand-name{font-size:13.5px}.brand-sub{font-size:10px}
  .hero{padding:22px 18px 20px;border-radius:18px}
  h1{font-size:26px}
  .sub{font-size:12.5px}
  .panel{padding:15px;border-radius:16px}
  h2{font-size:16px}
  .status-grid{grid-template-columns:1fr;gap:8px}
  .stat{display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:10px;padding:12px 13px}
  .stat-top{display:contents}
  .stat-name{grid-column:1;grid-row:1}
  .stat-top .dot{grid-column:2;grid-row:1;justify-self:end}
  .stat-value{grid-column:1;grid-row:2;margin-top:2px;font-size:15px}
  .stat-meta{grid-column:1/-1;grid-row:3;margin-top:4px}
  .actions{grid-template-columns:1fr}
  .kv{grid-template-columns:82px minmax(0,1fr);gap:10px;font-size:12px}
  footer{padding-top:14px}
}
@media(max-width:380px){
  .brand-sub{display:none}.live-pill{padding:6px 9px;font-size:10.5px}
  h1{font-size:24px}.hero{padding:20px 16px 18px}
}
@media(prefers-reduced-motion:reduce){
  *,*:before,*:after{animation:none!important;transition:none!important}
}
</style>
</head>
<body>
<main class="shell">
  <header>
    <div class="brand">
      <div class="brand-mark"><img src="https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_huangguo.png" alt="黄果短剧" width="38" height="38"></div>
      <div class="brand-copy">
        <div class="brand-name">黄果糖心抖阴<span>WORKER</span></div>
        <div class="brand-sub">三大类动态模块 · 封面解密</div>
      </div>
    </div>
    <div class="live-pill"><i class="dot ${st.healthState}"></i>${escHtml(healthLabel)}</div>
  </header>

  <section class="hero">
    <div class="eyebrow">Cloudflare Worker</div>
    <h1>黄果糖心抖阴</h1>
    <p class="sub">黄果+糖心+抖阴三大类动态模块，黄果/抖阴封面解密 + 糖心索引解析 + 抖阴信封解析，源更新自动适配，无需重新部署。</p>
    <div class="meta-line"><span>单文件部署</span><span>无绑定 / 无存储</span><span>自动适配</span></div>
  </section>

  <section class="panel">
    <div class="panel-head">
      <div><div class="kicker">Rex Module</div><h2>导入到 Rex</h2></div>
      <span class="tag">/widget.js</span>
    </div>
    <div class="urlbox"><span class="url-label">模块导入地址</span><code id="importUrl">${escHtml(importUrl)}</code></div>
    <div class="actions">
      <a class="btn primary" id="rexBtn" href="${escHtml(rexUrl)}" target="_blank" rel="noopener noreferrer">导入 Rex <span class="btn-arrow">↗</span></a>
      <button class="btn ghost" type="button" id="copyBtn">复制导入地址</button>
    </div>
    ${tokenNote}
  </section>

  <section class="panel">
    <div class="panel-head">
      <div><div class="kicker">Live Status</div><h2>运行状态</h2></div>
      <a class="mini-link" href="/health" target="_blank" rel="noopener noreferrer">/health ↗</a>
    </div>
    <div class="status-grid">
      ${statusCard('黄果模块', st.moduleState, statusLabel(st.moduleState, '正常', '降级', '异常'), '源 ' + cfg.srcVersion + ' · 封面解密' + decryptText)}
      ${statusCard('糖心模块', st.tx && st.tx.source === 'dynamic' && !st.tx.missing.length ? 'ok' : (st.tx ? 'warn' : 'fail'), st.tx && st.tx.source === 'dynamic' ? '正常' : '降级', '源 ' + (st.tx ? st.tx.cfg.version : '—') + (st.txCatalogData ? ' · ' + st.txCatalogData.tags.length + ' 标签 · ' + st.txCatalogData.actors.length + ' 演员' : ''))}
      ${statusCard('抖阴模块', st.dy && st.dy.source === 'dynamic' && !st.dy.missing.length ? 'ok' : (st.dy ? 'warn' : 'fail'), st.dy && st.dy.source === 'dynamic' ? '正常' : '降级', '源 ' + (st.dy ? st.dy.cfg.version : '—') + (st.dy ? ' · ' + st.dy.cfg.channels.length + ' 频道 · 封面解密' : ''))}
      ${statusCard('排查状态', st.healthState, healthText, 'GET /health')}
    </div>
  </section>

  <details class="panel">
    <summary><span>运行详情<span class="summary-sub">密钥、源与配置</span></span><span class="chev">›</span></summary>
    <div class="details-body">${details}</div>
  </details>

  <footer><span>黄果糖心抖阴 Worker</span><span>自动适配 · 无存储</span></footer>
</main>
<script>
(function(){
  var btn=document.getElementById('copyBtn'),url=document.getElementById('importUrl');
  if(!btn||!url)return;
  btn.addEventListener('click',async function(){
    var text=url.textContent.trim(),old=btn.textContent;
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text)}
      else{throw new Error('no clipboard')}
    }catch(e){
      try{var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
        document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}
      catch(_){btn.textContent='复制失败';setTimeout(function(){btn.textContent=old},1600);return}
    }
    btn.textContent='已复制';btn.classList.add('copied');
    setTimeout(function(){btn.textContent=old;btn.classList.remove('copied')},1600);
  });
})();
</` + `script>
</body>
</html>`;
  return new Response(html, {headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  }});
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/tx/')) return await handleTangxin(request, env, url);
      if (url.pathname.startsWith('/dy/')) return await handleDouyin(request, env, url);
      if (url.pathname === '/img') return await handleImg(request, env, url);
      if (url.pathname === '/widget.js') return await handleWidget(request, env, url);
      if (url.pathname === '/health') {
        const st = await collectStatus(env, url, false);
        const config = st.config, ext = {cfg: st.cfg, missing: st.missing};
        return new Response(JSON.stringify({
          ok: true,
          tokenRequired: !!(env && env.IMG_TOKEN),
          keySource: config ? config.source : 'unknown',
          algorithm: config ? config.algorithm.label : '',
          manifestVersion: config ? config.version : '',
          manifestId: config ? config.manifestId : '',
          manifestUrl: config ? config.sourceUrl : '',
          configUpdatedAt: config ? config.updatedAt : '',
          allowedHosts: config ? config.hosts : [],
          lastFetchError: lastFetchError || undefined,
          widget: {
            url: url.origin + '/widget.js',
            srcVersion: ext.cfg.srcVersion,
            protocol: ext.cfg.protocol,
            origin: ext.cfg.origin,
            scopes: ext.cfg.scopes,
            categories: ext.cfg.categories.map(c => c.value),
            topics: memoryCatalog ? memoryCatalog.topics.length : 0,
            tagGroups: memoryCatalog ? memoryCatalog.tagGroups.map(g => g.name + ':' + g.tags.length) : [],
            tagsTotal: memoryCatalog
              ? memoryCatalog.tagGroups.reduce((n, g) => n + g.tags.length, 0) : 0,
            postCategories: memoryCatalog && memoryCatalog.postCategories
              ? memoryCatalog.postCategories.map(c => c.value) : [],
            extractionMissing: ext.missing
          },
          tangxin: st.tx ? {
            srcVersion: st.tx.cfg.version,
            source: st.tx.source,
            channels: st.tx.cfg.channels.map(c => c.id),
            tagsTotal: txCatalogCache ? txCatalogCache.tags.length : 0,
            actorsTotal: txCatalogCache ? txCatalogCache.actors.length : 0,
            extractionMissing: st.tx.missing
          } : null,
          douyin: st.dy ? {
            srcVersion: st.dy.cfg.version,
            source: st.dy.source,
            channelsTotal: st.dy.cfg.channels.length,
            categoryChannels: st.dy.cfg.channels.filter(c => c.kind === 'selected').length,
            scandalChannels: st.dy.cfg.channels.filter(c => c.kind === 'scandal').length,
            tagsTotal: dyCatalogCache ? dyCatalogCache.genres.length : 0,
            keyFrom: dyKeyCache ? dyKeyCache.from : 'builtin',
            imgCoverDecrypt: 'aes-128-ecb',
            imgKeyFrom: dyImgKeyCache ? dyImgKeyCache.from : 'not-loaded',
            extractionMissing: st.dy.missing
          } : null
        }), {headers: {'Content-Type': 'application/json'}});
      }
      if (url.pathname === '/') {
        const st = await collectStatus(env, url, true);
        return renderHome(env, url, st);
      }
    } catch (e) {
      return textResponse('error: ' + (e && e.message || e), 500);
    }
    return textResponse('not found', 404);
  }
};
