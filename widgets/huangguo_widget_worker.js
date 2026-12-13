// 黄果短剧合并 Worker（单文件，控制台粘贴部署，无绑定、无存储）
//
// 同时提供：
//   GET /widget.js  动态生成的 Rex 模块（导入地址填本 Worker 的 /widget.js）
//   GET /img?url=   封面解密（模块封面地址自动指向本 Worker）
//   GET /           状态页（当前状态 + 可展开详细信息）
//   GET /health     排查 JSON：密钥来源、源版本、常量提取缺失项
// 可选变量：
//   IMG_TOKEN        封面防滥用令牌；不设则开放。设了之后用
//                    /widget.js?token=<IMG_TOKEN> 导入，令牌会自动注入模块常量；
//                    直接 /widget.js 生成的模块不带令牌，封面会 401。
//   HG_MANIFEST_URL  自定义源 JSON 地址；不设则用内置 jsDelivr/unpkg 镜像
//
// 自动适配（朋友更新源后无需重新部署本 Worker）：
//   封面 key/iv/算法/CDN 域名、模块版本、origin 域名、分类、协议名、
//   scope 名、端点路径、公开头、专题与标签筛选清单 —— 从最新 hg.json 与接口
//   提取注入；提取失败回落内置模板并在 /health 标注 missing。
//   信封结构本身（握手字段/HKDF info/AAD 格式）若大改，模板需重新适配，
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
const MODULE_TEMPLATE = "var WidgetMetadata = {\n  id: 'huangguo.makka', title: '黄果短剧', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖',\n  version: '__HG_VERSION__', requiredVersion: '0.0.7',\n  contentType: 'shortDrama', continuousPlay: true,\n  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_huangguo.png',\n  description: '黄果短剧（源 __HG_SRC_VERSION__，由 Worker 动态生成）：短剧、漫剧、AI魔改、AI换脸与原创内容，首页推荐、分类、榜单、专题与搜索，详情选集连播。免账号可看；填写账号密码可同步登录态。',\n  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,\n  globalParams: [\n    {name: 'username', title: '账号（可选）', type: 'input', value: '', description: '免账号可看；填写后自动登录同步收藏/历史等账号状态。'},\n    {name: 'password', title: '密码（可选）', type: 'input', value: ''},\n  ],\n  modules: [\n    {id: 'home', title: '黄果推荐', functionName: 'loadHome', cacheDuration: 300, params: [\n      {name: 'sort', title: '排序', type: 'enumeration', value: 'recommend', enumOptions: [\n        {title: '推荐', value: 'recommend'}, {title: '最新', value: 'newest'}, {title: '热门', value: 'hot'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'category', title: '黄果分类', functionName: 'loadCategory', cacheDuration: 300, params: [\n      {name: 'cate', title: '分类', type: 'enumeration', value: '__HG_CATE_DEFAULT__', enumOptions: __HG_CATEGORIES__},\n      {name: 'sort', title: '排序', type: 'enumeration', value: 'latest', enumOptions: [\n        {title: '最新', value: 'latest'}, {title: '热门', value: 'hot'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'tags', title: '按标签筛选', functionName: 'loadTags', cacheDuration: 300, params: [\n      {name: 'tag', title: '标签', type: 'enumeration', value: '', description: '默认全部剧集，选标签后只看该标签', enumOptions: [\n        {title: '全部标签', value: ''}]},\n      {name: 'sort', title: '排序', type: 'enumeration', value: 'latest', enumOptions: [\n        {title: '最新', value: 'latest'}, {title: '热门', value: 'hot'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'rankings', title: '黄果榜单', functionName: 'loadRankings', cacheDuration: 600, params: [\n      {name: 'kind', title: '榜单', type: 'enumeration', value: 'hot', enumOptions: [\n        {title: '热播榜', value: 'hot'}, {title: '推荐榜', value: 'recommend'}, {title: '潜力榜', value: 'potential'}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'topics', title: '黄果专题', functionName: 'loadTopics', cacheDuration: 600, params: [\n      {name: 'topic', title: '专题', type: 'enumeration', value: '', enumOptions: [\n        {title: '全部专题', value: ''}]},\n      {name: 'page', title: '页码', type: 'page'}]},\n    {id: 'loadResource', title: '黄果线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}\n  ],\n  search: {id: 'search', title: '搜索黄果短剧', functionName: 'search', params: [\n    {name: 'keyword', title: '关键词', type: 'input'},\n    {name: 'page', title: '页码', type: 'page'}]}\n};\n\n// 黄果源协议 dx150-edge-v1：public scope 匿名 JSON 快路径；\n// dynamic/playback/user scope 走 ECDH P-256 + HKDF-SHA256 + AES-256-GCM 加密信封。\nconst HG_CFG = __HG_CFG_JSON__;\nconst PROTOCOL = HG_CFG.protocol;\nconst DEFAULT_ORIGIN = HG_CFG.origin;\nconst UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';\nconst CFG_KEY = 'huangguo.config';\nconst TOKEN_KEY = 'huangguo.token';\nconst sessions = {};\n\nfunction clean(v) { return String(v == null ? '' : v).trim(); }\nfunction positive(v) { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }\nfunction pageOf(params) { return Math.max(1, positive(params && params.page) || 1); }\n\nfunction rememberConfig(params) {\n  if (!params || typeof params !== 'object') return;\n  const cfg = {};\n  for (const k of ['username', 'password']) {\n    if (typeof params[k] === 'string' && params[k]) cfg[k] = params[k];\n  }\n  if (!Object.keys(cfg).length) return;\n  try {\n    const old = JSON.parse(Widget.storage.get(CFG_KEY) || '{}');\n    Widget.storage.set(CFG_KEY, JSON.stringify(Object.assign(old, cfg)));\n  } catch (_) {}\n}\nfunction config(params) {\n  rememberConfig(params);\n  let stored = {};\n  try { stored = JSON.parse(Widget.storage.get(CFG_KEY) || '{}'); } catch (_) {}\n  const merged = Object.assign({}, stored, params || {});\n  let origin = DEFAULT_ORIGIN;\n  if (!/^https?:\\/\\//i.test(origin)) origin = 'https://' + origin;\n  let imgWorker = clean(HG_CFG.imgWorker);\n  if (imgWorker && !/^https?:\\/\\//i.test(imgWorker)) imgWorker = 'https://' + imgWorker;\n  return {origin: origin.replace(/\\/+$/, ''), username: clean(merged.username),\n    password: String(merged.password || ''), imgWorker: imgWorker.replace(/\\/+$/, ''),\n    imgToken: clean(HG_CFG.imgToken)};\n}\nfunction storedToken() {\n  try { return clean(Widget.storage.get(TOKEN_KEY)); } catch (_) { return ''; }\n}\n\n// ---- bytes / base64 / utf8 ----\nconst B64C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';\nfunction bytesToB64(bytes, urlSafe) {\n  let out = '';\n  for (let i = 0; i < bytes.length; i += 3) {\n    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;\n    const n = (a << 16) | (b << 8) | c;\n    out += B64C[(n >> 18) & 63] + B64C[(n >> 12) & 63] +\n      (i + 1 < bytes.length ? B64C[(n >> 6) & 63] : '=') +\n      (i + 2 < bytes.length ? B64C[n & 63] : '=');\n  }\n  return urlSafe ? out.replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '') : out;\n}\nfunction b64ToBytes(text) {\n  const s = String(text || '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');\n  const out = [];\n  let buf = 0, bits = 0;\n  for (const ch of s) {\n    const v = B64C.indexOf(ch);\n    if (v < 0) continue;\n    buf = (buf << 6) | v; bits += 6;\n    if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); }\n  }\n  return new Uint8Array(out);\n}\nfunction utf8Bytes(text) {\n  const encoded = encodeURIComponent(String(text));\n  const out = [];\n  for (let i = 0; i < encoded.length; i++) {\n    if (encoded[i] === '%') { out.push(parseInt(encoded.slice(i + 1, i + 3), 16)); i += 2; }\n    else out.push(encoded.charCodeAt(i));\n  }\n  return new Uint8Array(out);\n}\nfunction bytesToUtf8(bytes) {\n  let encoded = '';\n  for (const b of bytes) encoded += '%' + ('0' + b.toString(16)).slice(-2);\n  try { return decodeURIComponent(encoded); } catch (_) { return ''; }\n}\nfunction randomBytes32() {\n  const out = new Uint8Array(32);\n  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : null;\n  if (c && typeof c.getRandomValues === 'function') { c.getRandomValues(out); return out; }\n  for (let i = 0; i < 32; i++) out[i] = Math.floor(Math.random() * 256);\n  return out;\n}\n\n// ---- HTTP ----\nasync function postJson(url, body, headers) {\n  let response;\n  try {\n    response = await Widget.http.request({\n      method: 'POST', url, timeout: 20,\n      headers: Object.assign({'Content-Type': 'application/json', Accept: 'application/json',\n        'User-Agent': UA}, headers || {}),\n      data: JSON.stringify(body)\n    });\n  } catch (error) {\n    throw Error('[黄果短剧] 请求失败：' + (clean(error && error.message) || '网络错误'));\n  }\n  let data = response && response.data;\n  if (typeof data === 'string') {\n    try { data = JSON.parse(data); } catch (_) { throw Error('[黄果短剧] 接口未返回 JSON'); }\n  }\n  return data;\n}\nfunction unwrap(body) {\n  if (body && typeof body === 'object' && Number(body.status) === 1) return body.data;\n  const msg = body && (body.msg || body.message || body.error);\n  throw Error('[黄果短剧] ' + (clean(msg) || '接口返回失败'));\n}\nfunction sortQuery(path) {\n  const idx = path.indexOf('?');\n  if (idx < 0) return path;\n  const pairs = path.slice(idx + 1).split('&').filter(Boolean)\n    .sort((a, b) => (a.split('=')[0] < b.split('=')[0] ? -1 : 1));\n  return path.slice(0, idx) + '?' + pairs.join('&');\n}\nasync function publicCall(cfg, path) {\n  const body = await postJson(cfg.origin + '/api/' + HG_CFG.scopes.public + '/request',\n    {method: 'GET', path: sortQuery(path), body: '', content_type: ''},\n    {[HG_CFG.publicHeader]: '1', Referer: cfg.origin + '/'});\n  return unwrap(body);\n}\n\nasync function handshake(cfg, scope) {\n  const p256 = HgCrypto.p256;\n  let priv = randomBytes32();\n  while (!p256.utils.isValidSecretKey(priv)) priv = randomBytes32();\n  const pub = p256.getPublicKey(priv, false);\n  const h = await postJson(cfg.origin + '/api/' + scope + '/request',\n    {v: 1, type: 'hello', client_pub: bytesToB64(pub, true)}, {Referer: cfg.origin + '/'});\n  if (!h || h.v !== 1 || h.type !== 'hello' || !h.server_pub || !h.salt) {\n    throw Error('[黄果短剧] 加密握手失败');\n  }\n  const shared = p256.getSharedSecret(priv, b64ToBytes(h.server_pub)).slice(1);\n  const info = PROTOCOL + '\\n' + scope + '\\n' + h.site + '\\n' + h.kid + '\\n' + h.sid;\n  const salt = b64ToBytes(h.salt);\n  const sess = {\n    info, kid: h.kid, sid: h.sid, seq: 0,\n    reqKey: HgCrypto.hkdf(HgCrypto.sha256, shared, salt, utf8Bytes(info + '\\nreq'), 32),\n    resKey: HgCrypto.hkdf(HgCrypto.sha256, shared, salt, utf8Bytes(info + '\\nres'), 32),\n    offset: Number(h.server_time || 0) - Math.floor(Date.now() / 1000),\n    expiresAt: Math.floor(Date.now() / 1000) + Math.max(30, Number(h.expires_at || 0) - Number(h.server_time || 0))\n  };\n  sessions[scope] = sess;\n  return sess;\n}\nasync function encryptedCall(cfg, scope, method, path, bodyObj, useAuth, retry) {\n  let sess = sessions[scope];\n  if (!sess || sess.expiresAt < Math.floor(Date.now() / 1000) + 8 || sess.seq >= 16000) {\n    sess = await handshake(cfg, scope);\n  }\n  const seq = ++sess.seq;\n  const ts = Math.floor(Date.now() / 1000) + sess.offset;\n  const hasBody = bodyObj !== undefined && bodyObj !== null;\n  const envelope = {method, path,\n    body: hasBody ? bytesToB64(utf8Bytes(JSON.stringify(bodyObj))) : '',\n    content_type: hasBody ? 'application/json' : ''};\n  const packet = {request: envelope};\n  const token = useAuth ? storedToken() : '';\n  if (token) packet.authorization = 'Bearer ' + token;\n  const nonce = new Uint8Array(12);\n  nonce[8] = (seq >>> 24) & 255; nonce[9] = (seq >>> 16) & 255;\n  nonce[10] = (seq >>> 8) & 255; nonce[11] = seq & 255;\n  const ct = HgCrypto.gcm(sess.reqKey, nonce, utf8Bytes(sess.info + '\\nreq\\n' + seq + '\\n' + ts))\n    .encrypt(utf8Bytes(JSON.stringify(packet)));\n  let resEnv;\n  try {\n    resEnv = await postJson(cfg.origin + '/api/' + scope + '/request',\n      {v: 1, type: 'call', kid: sess.kid, sid: sess.sid, seq, ts, ciphertext: bytesToB64(ct, true)},\n      {Referer: cfg.origin + '/'});\n  } catch (error) {\n    if (!retry) { delete sessions[scope]; return encryptedCall(cfg, scope, method, path, bodyObj, useAuth, true); }\n    throw error;\n  }\n  if (!resEnv || resEnv.error || resEnv.type !== 'result' || resEnv.seq !== seq) {\n    if (!retry) { delete sessions[scope]; return encryptedCall(cfg, scope, method, path, bodyObj, useAuth, true); }\n    throw Error('[黄果短剧] 加密接口错误：' + clean(resEnv && resEnv.error));\n  }\n  const plain = HgCrypto.gcm(sess.resKey, nonce, utf8Bytes(sess.info + '\\nres\\n' + seq + '\\n' + ts))\n    .decrypt(b64ToBytes(resEnv.ciphertext));\n  const inner = JSON.parse(bytesToUtf8(plain));\n  const text = inner.body ? bytesToUtf8(b64ToBytes(inner.body)) : '';\n  if (Number(inner.status) === 401) throw Error('[黄果短剧] 登录已失效，请检查账号密码');\n  let parsed = null;\n  try { parsed = text ? JSON.parse(text) : null; } catch (_) {}\n  return unwrap(parsed);\n}\n\nlet loginPromise = null;\nasync function ensureLogin(cfg) {\n  if (storedToken() || !cfg.username || !cfg.password) return;\n  if (!loginPromise) {\n    loginPromise = (async () => {\n      const data = await encryptedCall(cfg, HG_CFG.scopes.user, 'POST', HG_CFG.endpoints.login,\n        {username: cfg.username, password: cfg.password}, false);\n      const token = clean(data && (data.token || data.access_token));\n      if (token) { try { Widget.storage.set(TOKEN_KEY, token); } catch (_) {} }\n    })().catch(() => {}).finally(() => { loginPromise = null; });\n  }\n  await loginPromise;\n}\n\n// ---- 条目映射 ----\nfunction detailLink(id) { return 'huangguo:detail:' + id; }\nfunction playLink(id, ep) { return 'huangguo:play:' + id + ':' + ep; }\nfunction coverUrl(cfg, rawCover) {\n  const cover = clean(rawCover);\n  if (!cfg || !cfg.imgWorker || !/^https?:\\/\\//i.test(cover)) return '';\n  return cfg.imgWorker + '/img?url=' + encodeURIComponent(cover) +\n    (cfg.imgToken ? '&token=' + encodeURIComponent(cfg.imgToken) : '');\n}\nfunction cardItem(cfg, raw, rankPrefix) {\n  const id = positive(raw && (raw.id || raw.video_id));\n  if (!id || !clean(raw.title)) return null;\n  const eps = positive(raw.episode_count || raw.total_episodes);\n  const parts = [];\n  if (rankPrefix) parts.push(rankPrefix);\n  if (clean(raw.cate_name)) parts.push(clean(raw.cate_name));\n  if (eps) parts.push('共' + eps + '集');\n  if (raw.is_finished) parts.push('已完结');\n  else if (eps) parts.push('连载中');\n  if (Number(raw.score) > 0) parts.push('评分 ' + raw.score);\n  const tags = Array.isArray(raw.tags) ? raw.tags.filter(Boolean) : [];\n  const item = {\n    id: detailLink(id), link: detailLink(id), type: 'url', mediaType: 'tv',\n    title: clean(raw.title), subtitle: parts.join(' · '),\n    description: clean(raw.description),\n    coverRatio: 0.75,\n    genreTitle: tags.join(' / '),\n    genreItems: tags.map(t => ({id: String(t), title: String(t)})),\n    durationText: eps ? '共' + eps + '集' : '', episodeText: eps ? '共' + eps + '集' : ''\n  };\n  // 封面为 AES-128-CBC 加密图，Rex 无法解密；填了封面解密 Worker 才下发封面。\n  const poster = coverUrl(cfg, raw.cover);\n  if (poster) { item.posterPath = poster; item.coverUrl = poster; }\n  const author = raw.author && clean(raw.author.name);\n  if (author) item.peoples = [{name: author, role: '作者'}];\n  const created = clean(raw.created_at).slice(0, 10);\n  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(created) && created <= new Date().toISOString().slice(0, 10)) {\n    item.releaseDate = created;\n  }\n  return item;\n}\nfunction cardList(cfg, data) {\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map(raw => cardItem(cfg, raw)).filter(Boolean);\n}\n\nasync function loadHome(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const sort = clean(params && params.sort);\n  let path = HG_CFG.endpoints.videos + '?page=' + page + '&size=24';\n  if (sort === 'newest') path += '&sort=new';\n  else if (sort === 'hot') path += '&sort=hot';\n  return cardList(cfg, await publicCall(cfg, path));\n}\nasync function loadCategory(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const cate = clean(params && params.cate) || 'ai-duanju';\n  const sort = clean(params && params.sort) === 'hot' ? '&sort=hot' : '';\n  const path = cate === 'original'\n    ? HG_CFG.endpoints.videos + '?is_original=1&page=' + page + '&size=24' + sort\n    : HG_CFG.endpoints.category + '/' + encodeURIComponent(cate) + '?page=' + page + '&size=24' + sort;\n  return cardList(cfg, await publicCall(cfg, path));\n}\nasync function loadRankings(params) {\n  const cfg = config(params);\n  const kind = ['hot', 'recommend', 'potential'].includes(clean(params && params.kind))\n    ? clean(params.kind) : 'hot';\n  const data = await publicCall(cfg, HG_CFG.endpoints.ranks + '/' + kind);\n  const items = data && Array.isArray(data.items) ? data.items : [];\n  return items.map((raw, i) => cardItem(cfg, raw, '第' + (positive(raw.rank) || i + 1) + '名')).filter(Boolean);\n}\nasync function loadTopics(params) {\n  // 专题是分类不是剧：只走筛选参数出专题内剧集列表，不出专题卡\n  // （专题卡点开会被宿主当成一部剧详情，无播放源）。\n  const cfg = config(params);\n  const page = pageOf(params);\n  let topic = clean(params && params.topic);\n  if (!topic) {\n    // 参数清单注入失败时的兜底：现拉专题列表，默认第一个专题\n    const data = await publicCall(cfg, HG_CFG.endpoints.topics + '?size=100');\n    const items = data && Array.isArray(data.items) ? data.items : [];\n    const first = items.find(t => clean(t.slug));\n    if (!first) return [];\n    topic = clean(first.slug);\n  }\n  const data = await publicCall(cfg,\n    HG_CFG.endpoints.topics + '/' + encodeURIComponent(topic) + '?page=' + page + '&size=24');\n  return cardList(cfg, data && data.videos);\n}\nasync function loadTags(params) {\n  const cfg = config(params);\n  const page = pageOf(params);\n  const tagCate = clean(params && params.tagCate);\n  // 只读当前标签组的参数：belongTo 隐藏的其他组旧值仍会传入，不能误用\n  const tag = clean(params && params.tag) ||\n    (tagCate ? clean(params && params['tag_' + tagCate]) : '');\n  const sort = clean(params && params.sort) === 'hot' ? 'hot' : 'latest';\n  if (tag) {\n    const data = await publicCall(cfg,\n      HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(tag) + '?page=' + page + '&size=24&sort=' + sort);\n    return cardList(cfg, data);\n  }\n  // 全部标签 = 不筛选，出全部剧集列表；不出标签墙卡\n  // （标签卡点开同样会被宿主当成一部剧详情，无播放源）。\n  let path = HG_CFG.endpoints.videos + '?page=' + page + '&size=24';\n  if (sort === 'hot') path += '&sort=hot';\n  return cardList(cfg, await publicCall(cfg, path));\n}\nasync function search(params) {\n  const cfg = config(params);\n  const keyword = clean(params && params.keyword);\n  if (!keyword) return [];\n  const page = pageOf(params);\n  const data = await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET',\n    HG_CFG.endpoints.search + '?q=' + encodeURIComponent(keyword) + '&page=' + page + '&size=24&type=video', null, false);\n  return cardList(cfg, data);\n}\n\nfunction parseLink(value) {\n  const text = clean(value);\n  let m = /^huangguo:detail:(\\d+)$/.exec(text);\n  if (m) return {kind: 'detail', id: Number(m[1])};\n  m = /^huangguo:play:(\\d+):(\\d+)$/.exec(text);\n  if (m) return {kind: 'play', id: Number(m[1]), episode: Number(m[2])};\n  m = /^huangguo:topic:(.+)$/.exec(text);\n  if (m) return {kind: 'topic', slug: m[1]};\n  m = /^huangguo:tag:(.+)$/.exec(text);\n  if (m) return {kind: 'tag', tag: m[1]};\n  return null;\n}\nasync function fetchDetail(cfg, id) {\n  await ensureLogin(cfg);\n  const raw = await encryptedCall(cfg, HG_CFG.scopes.dynamic, 'GET', HG_CFG.endpoints.videos + '/' + id, null, true);\n  const item = cardItem(cfg, Object.assign({}, raw, {id}));\n  if (!item) throw Error('[黄果短剧] 详情为空');\n  const episodes = Array.isArray(raw.episodes) ? raw.episodes : [];\n  const list = episodes.length ? episodes\n    : Array.from({length: positive(raw.episode_count || raw.total_episodes) || 1},\n        (_, i) => ({ep_num: i + 1, title: '第' + (i + 1) + '集'}));\n  item.episodeItems = list.map((ep, i) => {\n    const num = positive(ep.ep_num) || i + 1;\n    const link = playLink(id, num);\n    const title = clean(ep.title);\n    return {\n      id: link, link, type: 'url', mediaType: 'tv', episode: num,\n      title: title && title.length <= 40 ? title : '第' + num + '集',\n      subtitle: positive(ep.duration) ? Math.round(ep.duration / 60 * 10) / 10 + ' 分钟' : '',\n      coverRatio: 0.75, posterPath: item.posterPath || '', coverUrl: item.coverUrl || ''\n    };\n  });\n  try {\n    const related = await publicCall(cfg, HG_CFG.endpoints.videos + '/' + id + '/related');\n    const rel = cardList(cfg, related).filter(entry => entry.link !== item.link).slice(0, 12);\n    if (rel.length) item.relatedItems = rel;\n  } catch (_) {}\n  return item;\n}\nasync function loadDetail(arg) {\n  const value = typeof arg === 'string' ? arg : (arg && (arg.link || arg.id));\n  const key = parseLink(value);\n  if (!key) throw Error('[黄果短剧] 无法识别的详情链接');\n  const cfg = config(typeof arg === 'object' ? arg : null);\n  if (key.kind === 'topic' || key.kind === 'tag') {\n    // 旧版专题/标签卡链接兜底：专题是分类不是剧，不能把专题本身当详情\n    // （无播放源）。落到专题内第一部剧的完整详情，相关推荐为其余剧集。\n    const path = key.kind === 'topic'\n      ? HG_CFG.endpoints.topics + '/' + encodeURIComponent(key.slug) + '?page=1&size=100'\n      : HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(key.tag) + '?page=1&size=100&sort=latest';\n    const data = await publicCall(cfg, path);\n    const items = cardList(cfg, key.kind === 'topic' ? (data && data.videos) : data);\n    if (!items.length) return [];\n    const first = parseLink(items[0].link);\n    const detail = await fetchDetail(cfg, first.id);\n    const rest = items.slice(1, 25);\n    if (rest.length) detail.relatedItems = rest;\n    return detail;\n  }\n  const item = await fetchDetail(cfg, key.id);\n  if (key.kind === 'detail') return item;\n  const episode = item.episodeItems.find(entry => entry.episode === key.episode);\n  if (!episode) return [];\n  return Object.assign({}, episode, {description: item.description, genreTitle: item.genreTitle});\n}\n\nasync function loadResource(arg) {\n  const params = (arg && typeof arg === 'object') ? arg : {};\n  let key = parseLink(params.link || params.id);\n  if (!key) return [];\n  const cfg = config(params);\n  if (key.kind === 'topic' || key.kind === 'tag') {\n    // 旧版专题/标签卡链接兜底：播专题内第一部剧第 1 集，不返回空源\n    const path = key.kind === 'topic'\n      ? HG_CFG.endpoints.topics + '/' + encodeURIComponent(key.slug) + '?page=1&size=24'\n      : HG_CFG.endpoints.tagVideos + '/' + encodeURIComponent(key.tag) + '?page=1&size=24&sort=latest';\n    const data = await publicCall(cfg, path);\n    const items = cardList(cfg, key.kind === 'topic' ? (data && data.videos) : data);\n    if (!items.length) return [];\n    key = {kind: 'play', id: parseLink(items[0].link).id, episode: 1};\n  }\n  const episode = key.kind === 'play' ? key.episode : (positive(params.episode) || 1);\n  try {\n    await ensureLogin(cfg);\n    let data = null, lastError = null;\n    try {\n      data = await encryptedCall(cfg, HG_CFG.scopes.playback, 'POST',\n        HG_CFG.endpoints.videos + '/' + key.id + '/episodes/' + episode + HG_CFG.endpoints.playbackSuffix, {}, true);\n    } catch (error) { lastError = error; }\n    const streams = [];\n    const push = (name, url) => {\n      if (/^https?:\\/\\//i.test(clean(url)) && !streams.some(s => s.url === clean(url))) {\n        streams.push({name, description: '第' + episode + '集 · 黄果短剧',\n          url: clean(url), playerType: 'app',\n          customHeaders: {'User-Agent': UA, Referer: cfg.origin + '/'},\n          headers: {'User-Agent': UA, Referer: cfg.origin + '/'}});\n      }\n    };\n    if (data) {\n      push('黄果短剧 · HLS', data.streams && data.streams.main);\n      push('黄果短剧 · HEVC', data.streams && data.streams.hevc);\n      push('黄果短剧', data.video_url);\n      push('黄果短剧 · HEVC', data.video_url_hevc);\n    }\n    if (!streams.length) {\n      try {\n        const legacy = await encryptedCall(cfg, HG_CFG.scopes.playback, 'GET',\n          HG_CFG.endpoints.videos + '/' + key.id + HG_CFG.endpoints.legacyPlay + '?ep=' + episode + '&page_texts=0', null, true);\n        if (legacy) {\n          push('黄果短剧 · HLS', legacy.streams && legacy.streams.main);\n          push('黄果短剧', legacy.video_url);\n        }\n      } catch (error) { lastError = lastError || error; }\n    }\n    if (!streams.length) {\n      throw Error(clean(lastError && lastError.message) || '[黄果短剧] 未返回可用播放地址（可能需登录或该集锁定）');\n    }\n    return streams;\n  } catch (error) {\n    const message = clean(error && error.message) || '未知错误';\n    return [{\n      name: '⚠ ' + message,\n      description: '第' + episode + '集加载失败，请截图反馈这条错误',\n      url: cfg.origin + '/video/' + key.id,\n      customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}\n    }];\n  }\n}\n\n/* Bundled @noble/curves 2.5.0 (P-256), @noble/ciphers 2.5.0 (AES-GCM), @noble/hashes 2.5.0 (SHA-256/HKDF)\nThe MIT License (MIT)\n\nCopyright (c) 2022 Paul Miller (https://paulmillr.com)\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.*/\nvar HgCrypto=(()=>{var me=Object.defineProperty;var Hf=Object.getOwnPropertyDescriptor;var Df=Object.getOwnPropertyNames;var Ff=Object.prototype.hasOwnProperty;var Mf=(t,e,f)=>e in t?me(t,e,{enumerable:!0,configurable:!0,writable:!0,value:f}):t[e]=f;var qf=(t,e)=>{for(var f in e)me(t,f,{get:e[f],enumerable:!0})},Cf=(t,e,f,n)=>{if(e&&typeof e==\"object\"||typeof e==\"function\")for(let r of Df(e))!Ff.call(t,r)&&r!==f&&me(t,r,{get:()=>e[r],enumerable:!(n=Hf(e,r))||n.enumerable});return t};var Pf=t=>Cf(me({},\"__esModule\",{value:!0}),t);var k=(t,e,f)=>Mf(t,typeof e!=\"symbol\"?e+\"\":e,f);var Hr={};qf(Hr,{gcm:()=>jf,hkdf:()=>gf,p256:()=>yf,sha256:()=>Te});var zf=t=>t/2**32|0,Zf=t=>t>>>0;function _n(t,e,f,n){let r=zf(f),o=Zf(f);t.setUint32(e,n?o:r,n),t.setUint32(e+4,n?r:o,n)}function Ee(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name===\"Uint8Array\"&&\"BYTES_PER_ELEMENT\"in t&&t.BYTES_PER_ELEMENT===1}var ce=t=>t?`\"${t}\" `:\"\";function mt(t,e=\"\"){if(typeof t!=\"number\")throw new TypeError(ce(e)+\"expected number, got \"+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(ce(e)+\"expected integer >= 0, got \"+t);return t}function Be(t,e=\"outputLen\"){if(mt(t,e),t>=2**29)throw new RangeError(ce(e)+\"expected fewer than 2^29 bytes\");return t}function Tn(t,e=\"\"){if(typeof t!=\"boolean\")throw new TypeError(ce(e)+\"expected boolean, got type=\"+typeof t);return t}function Ut(t,e,f=\"\"){if(Ee(t)&&(e===void 0||t.length===e))return t;e!==void 0&&mt(e,\"length\");let n=Ee(t),r=e!==void 0?` of length ${e}`:\"\",o=n?`length=${t.length}`:`type=${typeof t}`,i=ce(f)+\"expected Uint8Array\"+r+\", got \"+o;throw n?new RangeError(i):new TypeError(i)}function Qt(t){if(typeof t!=\"function\"||typeof t.create!=\"function\")throw new TypeError(\"expected hash wrapped by utils.createHasher\");if(Object.prototype.hasOwnProperty.call(t,\"tupleMode\")&&t.tupleMode)throw new TypeError(\"expected a byte-stream hash\");if(mt(t.outputLen),mt(t.blockLen),t.outputLen<1||t.blockLen<1)throw new Error(\"hash blockLen / outputLen must be >= 1\")}function Jt(t,e=!0){if(e!==!0&&e!==!1)throw new TypeError('\"checkFinished\" expected boolean, got type='+typeof e);if(t.destroyed)throw new Error(\"hash was destroyed\");if(e&&t.finished)throw new Error(\"digest() was already called\")}function Ae(t,e){Ut(t,void 0,\"output\");let f=e.outputLen;if(!(t.length>=f))throw new RangeError('\"output\" expected length >= '+f)}function qt(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}function $e(t){return new DataView(t.buffer,t.byteOffset,t.byteLength)}var vn=typeof Uint8Array.from([]).toHex==\"function\"&&typeof Uint8Array.fromHex==\"function\",Vf=Array.from({length:256},(t,e)=>e.toString(16).padStart(2,\"0\"));function Oe(t){if(Ut(t),vn)return t.toHex();let e=[],f=\"\";for(let n of t)e.push(Vf[n]),e.length===4096&&(f+=e.join(\"\"),e.length=0);return f+e.join(\"\")}function Rn(t){return t>=48&&t<=57?t-48:t>=65&&t<=70?t-55:t>=97&&t<=102?t-87:void 0}function Ke(t){if(typeof t!=\"string\")throw new TypeError(\"hex string expected, got \"+typeof t);if(vn)try{return Uint8Array.fromHex(t)}catch(r){throw r instanceof SyntaxError?new RangeError(r.message):r}let e=t.length,f=e/2;if(e%2)throw new RangeError(\"hex string expected, got unpadded hex of length \"+e);let n=new Uint8Array(f);for(let r=0,o=0;r<f;r++,o+=2){let i=Rn(t.charCodeAt(o)),s=Rn(t.charCodeAt(o+1));if(i===void 0||s===void 0){let c=t[o]+t[o+1];throw new RangeError('hex string expected, got non-hex character \"'+c+'\" at index '+o)}n[r]=i*16+s}return n}function In(...t){let e=0;for(let n=0;n<t.length;n++){let r=t[n];Ut(r),e+=r.length}let f=new Uint8Array(e);for(let n=0,r=0;n<t.length;n++){let o=t[n];f.set(o,r),r+=o.length}return f}function Sn(t,e){try{return Be(t.outputLen),t.update(e).digest()}catch(f){throw t.destroy(),f}}function Ln(t){let e;try{return e=new Uint8Array(Be(t.outputLen)),t.digestInto(e),e}catch(f){throw e&&qt(e),t.destroy(),f}}function Un(t,e,f,n=!1){let r=Uint8Array.prototype,o=Object.getPrototypeOf,i=ArrayBuffer.isView,s=Object.prototype.hasOwnProperty,c=Object.getOwnPropertyDescriptor(o(r),Symbol.toStringTag).get;return Object.freeze(Object.assign((l,h)=>n&&h!==void 0||!i(l)||o(l)!==r||c.call(l)!==\"Uint8Array\"||s.call(l,\"length\")||s.call(l,\"buffer\")||s.call(l,\"byteOffset\")||s.call(l,\"byteLength\")||l.length>e?t(l,h):f(l,l.length),t))}function $f(t,e,f){let n=e(void 0);return t.outputLen=n.outputLen,t.blockLen=n.blockLen,t.canXOF=n.canXOF,t.create=r=>e(r),f&&Object.assign(t,f),Object.freeze(t)}function Nn(t,e){return $f((n,r)=>{let o=t(r);try{return o.update(n).digest()}catch(i){throw o.destroy(),i}},t,e)}function kn(t=32){mt(t,\"bytesLength\");let e=typeof globalThis==\"object\"?globalThis.crypto:null;if(typeof e?.getRandomValues!=\"function\")throw new Error(\"crypto.getRandomValues must be defined\");if(t>65536)throw new RangeError(`\"bytesLength\" expected <= 65536, got ${t}`);return e.getRandomValues(new Uint8Array(t))}var jn=t=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,t])});var _e=class{constructor(e,f,n,r){k(this,\"blockLen\");k(this,\"outputLen\");k(this,\"canXOF\",!1);k(this,\"padOffset\");k(this,\"isLE\");k(this,\"buffer\");k(this,\"view\");k(this,\"finished\",!1);k(this,\"length\",0);k(this,\"pos\",0);k(this,\"destroyed\",!1);mt(e,\"blockLen\"),mt(f,\"outputLen\"),mt(n,\"padOffset\"),Tn(r,\"isLE\"),this.blockLen=e,this.outputLen=f,this.padOffset=n,this.isLE=r,this.buffer=new Uint8Array(e),this.view=$e(this.buffer)}update(e){Jt(this),Ut(e);let{view:f,buffer:n,blockLen:r}=this,o=e.length,i=!1;for(let s=0;s<o;){let c=Math.min(r-this.pos,o-s);if(c===r){if(o-s<2*r&&e.byteLength-s>=r){n.set(o===r?e:e.subarray(s,s+r)),this.process(f,0),n.fill(0),s+=r,i=!0;continue}let u=$e(e);for(;r<=o-s;s+=r)this.process(u,s);i=!0;continue}n.set(s===0&&c===o?e:e.subarray(s,s+c),this.pos),this.pos+=c,s+=c,this.pos===r&&(this.process(f,0),this.pos=0,i=!0)}return this.length+=e.length,i&&this.roundClean(),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let{buffer:f,view:n,blockLen:r,isLE:o}=this,{pos:i}=this;f[i++]=128,f.fill(0,i),this.padOffset>r-i&&(this.process(n,0),f.fill(0)),_n(n,r-8,this.length*8,o),this.process(n,0),this.roundClean();let s=this.outputLen,c=s/4,u=this.get();if(s%4||c>u.length)throw new Error(\"invalid outputLen\");for(let l=0,h=0;l<c;l++,h+=4){let a=u[l];o?(e[h]=a,e[h+1]=a>>>8,e[h+2]=a>>>16,e[h+3]=a>>>24):(e[h]=a>>>24,e[h+1]=a>>>16,e[h+2]=a>>>8,e[h+3]=a)}}digest(){let{buffer:e,outputLen:f}=this;this.digestInto(e);let n=e.slice(0,f);return this.destroy(),n}_cloneIntoMeta(e){let{buffer:f,length:n,finished:r,destroyed:o,pos:i}=this;return e.destroyed=o,e.finished=r,e.length=n,e.pos=i,i&&e.buffer.set(f),e}clone(){return this._cloneInto()}};function Ye(t,e,f){let n=0;for(let r=2,o=0;o<t.length;r++){let i=2;for(;r%i;)i++;if(i===r){let s=e(r)%1*4294967296|0;t[o++]=s,n=(n<<5)-n+s|0}}if(n!==f)throw new Error(\"invalid SHA2 constants\");return t}var Xe=Ye(new Uint32Array(8),Math.sqrt,-1516613119);var Hn=Ye(new Int32Array(64),Math.cbrt,-366505483),Re=new Int32Array(new ArrayBuffer(64)),We=!1;function Kf(t,e,f){t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f}var Yf=new Int32Array(8);function Dn(t,e){let f=t[0],n=t[1],r=t[2],o=t[3],i=t[4],s=t[5],c=t[6],u=t[7],l=0,h=0;for(let a=0;a<64;a+=2){let d=a&15,p=e[d];if(a>=16){let S=e[d+1&15],N=e[d+14&15];p=(p+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[d+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[d]=p}l=((u+Hn[a]|0)+p|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0;let m=a+1&15,y=e[m];if(a>=16){let S=e[m+1&15],N=e[m+14&15];y=(y+((S>>>7|S<<25)^(S>>>18|S<<14)^S>>>3)|0)+(e[m+9&15]+((N>>>17|N<<15)^(N>>>19|N<<13)^N>>>10)|0)|0,e[m]=y}l=((u+Hn[a+1]|0)+y|0)+(c^i&(s^c))|0,l=l+((i>>>6|i<<26)^(i>>>11|i<<21)^(i>>>25|i<<7))|0,h=((f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10))+(f&n^r&(f^n))|0,u=c,c=s,s=i,i=o+l|0,o=r,r=n,n=f,f=l+h|0}t[0]=f+t[0]|0,t[1]=n+t[1]|0,t[2]=r+t[2]|0,t[3]=o+t[3]|0,t[4]=i+t[4]|0,t[5]=s+t[5]|0,t[6]=c+t[6]|0,t[7]=u+t[7]|0}function Xf(t,e,f,n,r,o){o.set(f);for(let s=0;;s+=64){let c=Math.min(64,Math.max(0,e-s)),u=0;for(;u+4<=c;u+=4){let d=s+u;r[u>>>2]=t[d]<<24|t[d+1]<<16|t[d+2]<<8|t[d+3]}for(let d=u>>>2;d<16;d++)r[d]=0;let l=0,h=24;for(;u<c;u++,h-=8)l|=t[s+u]<<h;e>=s&&c<64&&(r[u>>>2]=l|128<<h);let a=e-s<56;if(a&&(r[15]=e*8),Dn(o,r),a)break}let i=new Uint8Array(n);for(let s=0;s<n;s+=4)Kf(i,s,o[s>>>2]);return i}function Wf(t,e,f,n){let r=!We,o=r?Re:new Int32Array(16),i=r?Yf:new Int32Array(8);r&&(We=!0);try{return Xf(t,e,f,n,o,i)}finally{for(let s=0;s<16;s++)o[s]=0;for(let s=0;s<8;s++)i[s]=0;r&&(We=!1)}}function Gf(t,e){let f=t.outputLen;return Un(t,119,(n,r)=>Wf(n,r,e,f))}var Ge=class extends _e{constructor(f,n){super(64,f,8,!1);k(this,\"S\");let r=new Int32Array(8);r.set(n),this.S=r}get(){return this.S}_cloneInto(f){return(f||(f=new this.constructor)).S.set(this.S),this._cloneIntoMeta(f)}process(f,n){for(let r=0;r<16;r++,n+=4)Re[r]=f.getInt32(n,!1);Dn(this.S,Re)}roundClean(){for(let f=0;f<16;f++)Re[f]=0}destroy(){this.destroyed=!0,this.buffer.fill(0);for(let f=0;f<8;f++)this.S[f]=0}},Qe=class extends Ge{constructor(){super(32,Xe)}};var Te=Gf(Nn(()=>new Qe,jn(1)),Xe);function Ie(t,e,f=()=>{}){if(!Array.isArray(t))throw new TypeError(`\"${e}\" expected array, got type=${typeof t}`);for(let n=0;n<t.length;n++)f(t[n],`${e}[${n}]`);return t}var wt=(t,e,f)=>Ut(t,e,f),Yt=mt;function qn(t,e=\"\"){if(typeof t!=\"string\"){let f=e&&`\"${e}\" `;throw new TypeError(f+\"expected string, got type=\"+typeof t)}return t}function $t(t,e=\"object\"){if(t===null||typeof t!=\"object\"||Array.isArray(t)||ArrayBuffer.isView(t)||Object.prototype.toString.call(t)!==\"[object Object]\")throw new TypeError(e===\"object\"?\"expected valid options object\":`\"${e}\" expected object, got type=${typeof t}`);return t}var Fn=(t,e)=>Object.prototype.hasOwnProperty.call(t,e);function at(t,e){let f=t;if(Fn(f,e))return t[e];if(e in f){for(let n=Object.getPrototypeOf(f);n!==null;n=Object.getPrototypeOf(n))if(Fn(n,e)){if(n===Object.prototype)return;throw new TypeError(`param \"${String(e)}\" is invalid: expected own property`)}}}function te(t,e){if(typeof t!=\"function\")throw new TypeError(`\"${e}\" is invalid: expected function, got ${typeof t}`);return t}var Je=Oe,zt=(...t)=>In(...t),Se=t=>Ke(t),ne=Ee,Le=t=>kn(t),ve=BigInt(0),Mn=BigInt(1),Qf=t=>t?`\"${t}\" `:\"\";function Tt(t,e=\"\"){if(typeof t!=\"boolean\")throw new TypeError(Qf(e)+\"expected boolean, got type=\"+typeof t);return t}function Ue(t){if(typeof t==\"bigint\"){if(!Kt(t))throw new RangeError(\"positive bigint expected, got \"+t)}else Yt(t);return t}function le(t,e=\"\"){if(typeof t!=\"number\"){let f=e&&`\"${e}\" `;throw new TypeError(f+\"expected number, got type=\"+typeof t)}if(!Number.isSafeInteger(t)){let f=e&&`\"${e}\" `;throw new RangeError(f+\"expected safe integer, got \"+t)}}function ue(t){let e=Ue(t).toString(16);return e.length&1?\"0\"+e:e}function Cn(t){if(typeof t!=\"string\")throw new TypeError(\"hex string expected, got \"+typeof t);return t===\"\"?ve:BigInt(\"0x\"+t)}function Ct(t){return Cn(Oe(t))}function tn(t){return Cn(Oe(Jf(Ut(t)).reverse()))}function Ne(t,e){if(mt(e),e===0)throw new Error(\"zero output length is invalid\");t=Ue(t);let f=e*2,n=t.toString(16);if(n.length>f)throw new RangeError(\"number is too large\");return Ke(n.padStart(f,\"0\"))}function en(t,e){return Ne(t,e).reverse()}function Jf(t){return Uint8Array.from(wt(t))}function Kt(t){return typeof t==\"bigint\"&&ve<=t}function nn(t,e,f){return Kt(t)&&Kt(e)&&Kt(f)&&e<=t&&t<f}function fn(t,e,f,n){if(!nn(e,f,n))throw new RangeError(\"expected valid \"+t+\": \"+f+\" <= n < \"+n+\", got \"+e)}function fe(t){if(t<ve)throw new Error(\"expected non-negative bigint, got \"+t);return t===ve?0:t.toString(2).length}var ae=t=>(Yt(t,\"n\"),(Mn<<BigInt(t))-Mn);function Pn(t,e,f){if(mt(t,\"hashLen\"),mt(e,\"qByteLen\"),typeof f!=\"function\")throw new TypeError(\"hmacFn must be a function\");let n=y=>new Uint8Array(y),r=Uint8Array.of(),o=Uint8Array.of(0),i=Uint8Array.of(1),s=1e3,c=n(t),u=n(t),l=0,h=()=>{c.fill(1),u.fill(0),l=0},a=(...y)=>f(u,zt(c,...y)),d=(y=r)=>{u=a(o,y),c=a(),y.length!==0&&(u=a(i,y),c=a())},p=()=>{if(l++>=s)throw new Error(\"drbg: tried max amount of iterations\");let y=0,S=[];for(;y<e;){c=a();let N=c.slice();S.push(N),y+=c.length}return zt(...S)};return(y,S)=>{h(),d(y);let N;for(;(N=S(p()))===void 0;)d();return h(),N}}function Ht(t,e={},f={},n=\"object\"){$t(t,n),$t(e,\"fields\"),$t(f,\"optFields\");function r(i,s,c){let u=n===\"object\"?`param \"${String(i)}\"`:`\"${n}.${String(i)}\"`,l;if(!c&&s===\"function\")l=t[i];else try{l=at(t,i)}catch{throw new TypeError(`${u} is invalid: expected own property`)}if(c&&l===void 0)return;let h=typeof l;if(h!==s||l===null)throw new TypeError(`${u} is invalid: expected ${s}, got ${h}`)}let o=(i,s)=>Object.entries(i).forEach(([c,u])=>r(c,u,s));o(e,!1),o(f,!0)}var Et=BigInt(0),ot=BigInt(1),Xt=BigInt(2),$n=BigInt(3),rn=BigInt(4),Kn=BigInt(5),tr=BigInt(7),Yn=BigInt(8),er=BigInt(9),nr=BigInt(15),Xn=BigInt(16),fr=BigInt(\"0x10000000000000000\");function Nt(t,e){if(e<=Et)throw new Error(\"mod: expected positive modulus, got \"+e);let f=t%e;return f>=Et?f:e+f}function Wn(t,e,f){if(f<=ot)throw new Error(\"pow: expected modulus > 1, got \"+f);if(typeof e!=\"bigint\")throw new TypeError(\"invalid exponent: expected bigint, got \"+typeof e);if(e<Et)throw new Error(\"invalid exponent, negatives unsupported\");if(e===Et)return ot;if(e===ot)return t;let n=t%f;if(n<Et&&(n+=f),e<fr){let s=ot;for(;e>Et;)e&ot&&(s=s*n%f),n=n*n%f,e>>=ot;return s}let r=[];for(;e>Et;)r.push(Number(e&nr)),e>>=rn;let o=new Array(16);o[0]=ot,o[1]=n;for(let s=2;s<16;s++)o[s]=o[s-1]*n%f;let i=o[r[r.length-1]];for(let s=r.length-2;s>=0;s--){i=i*i%f,i=i*i%f,i=i*i%f,i=i*i%f;let c=r[s];c!==0&&(i=i*o[c]%f)}return i}function zn(t,e){if(t===Et)throw new Error(\"invert: expected non-zero number\");if(e<=ot)throw new Error(\"invert: expected modulus > 1, got \"+e);let f=Nt(t,e),n=e,r=Et,o=ot;for(;f!==Et;){let s=n/f,c=n-f*s,u=r-o*s;n=f,f=c,r=o,o=u}if(n!==ot)throw new Error(\"invert: does not exist\");return Nt(r,e)}function Gn(t,e){if(e<=ot)throw new Error(\"invertCt: expected prime modulus > 1, got \"+e);let f=Nt(t,e);if(f===Et)throw new Error(\"invertCt: expected non-zero number\");let n=Wn(f,e-Xt,e);if(Nt(f*n,e)!==ot)throw new Error(\"invertCt: does not exist\");return n}function on(t,e,f){let n=t;if(!n.eql(n.sqr(e),f))throw new Error(\"Cannot find square root\")}function sn(t,e){if((t&ot)===Et)throw new Error(e+\": expected odd modulus, got \"+t)}function Qn(t,e){let f=t,n=(f.ORDER+ot)/rn,r=f.pow(e,n);return on(f,r,e),r}function rr(t,e){let f=t,n=(f.ORDER-Kn)/Yn,r=f.mul(e,Xt),o=f.pow(r,n),i=f.mul(e,o),s=f.mul(f.mul(i,Xt),o),c=f.mul(i,f.sub(s,f.ONE));return on(f,c,e),c}function or(t){let e=je(t),f=Jn(t),n=f(e,e.neg(e.ONE)),r=f(e,n),o=f(e,e.neg(n)),i=(t+tr)/Xn;return((s,c)=>{let u=s,l=u.pow(c,i),h=u.mul(l,n),a=u.mul(l,r),d=u.mul(l,o),p=u.eql(u.sqr(h),c),m=u.eql(u.sqr(a),c);l=u.cmov(l,h,p),h=u.cmov(d,a,m);let y=u.eql(u.sqr(h),c),S=u.cmov(l,h,y);return on(u,S,c),S})}function Jn(t){if(t<$n)throw new Error(\"sqrt is not defined for small field\");sn(t,\"tonelliShanks\");let e=t-ot,f=0;for(;e%Xt===Et;)e/=Xt,f++;let n=Xt,r=je(t);for(;Zn(r,n)===1;)if(n++>1e3)throw new Error(\"Cannot find square root: probably non-prime P\");if(f===1)return Qn;let o=r.pow(n,e),i=(e+ot)/Xt;return function(c,u){let l=c;if(l.is0(u))return u;if(Zn(l,u)!==1)throw new Error(\"Cannot find square root\");let h=f,a=l.mul(l.ONE,o),d=l.pow(u,e),p=l.pow(u,i);for(;!l.eql(d,l.ONE);){if(l.is0(d))throw new Error(\"Cannot find square root: probably non-prime P\");let m=1,y=l.sqr(d);for(;!l.eql(y,l.ONE);)if(m++,y=l.sqr(y),m===h)throw new Error(\"Cannot find square root\");let S=ot<<BigInt(h-m-1),N=l.pow(a,S);h=m,a=l.sqr(N),d=l.mul(d,a),p=l.mul(p,N)}return p}}function sr(t){return sn(t,\"Fp.sqrt\"),t%rn===$n?Qn:t%Yn===Kn?rr:t%Xn===er?or(t):Jn(t)}var ir=[\"create\",\"isValid\",\"is0\",\"neg\",\"inv\",\"sqrt\",\"sqr\",\"eql\",\"add\",\"sub\",\"mul\",\"pow\",\"div\",\"addN\",\"subN\",\"mulN\",\"sqrN\"];function re(t){if($t(t,\"field\"),typeof t.ORDER!=\"bigint\")throw new TypeError('param \"ORDER\" is invalid: expected bigint, got '+typeof t.ORDER);le(t.BYTES,\"BYTES\"),le(t.BITS,\"BITS\");for(let e of ir)te(t[e],\"field.\"+e);if(t.BYTES<1||t.BITS<1)throw new Error(\"invalid field: expected BYTES/BITS > 0\");if(t.ORDER<=ot)throw new Error(\"invalid field: expected ORDER > 1, got \"+t.ORDER);return t}function cn(t,e,f=!1){re(t),Ie(e,\"nums\"),Tt(f,\"passZero\");let n=t,r=new Array(e.length).fill(f?n.ZERO:void 0),o=e.reduce((s,c,u)=>n.is0(c)?s:(r[u]=s,n.mul(s,c)),n.ONE),i=n.inv(o);return e.reduceRight((s,c,u)=>n.is0(c)?s:(r[u]=n.mul(s,r[u]),n.mul(s,c)),i),r}function Zn(t,e){re(t);let f=t;sn(f.ORDER,\"FpLegendre\");let n=(f.ORDER-ot)/Xt,r=f.pow(e,n),o=f.eql(r,f.ONE),i=f.eql(r,f.ZERO),s=f.eql(r,f.neg(f.ONE));if(!o&&!i&&!s)throw new Error(\"invalid Legendre symbol result\");return o?1:i?0:-1}function cr(t,e){if(e!==void 0&&Yt(e),t<=Et)throw new Error(\"invalid n length: expected positive n, got \"+t);if(e!==void 0&&e<1)throw new Error(\"invalid n length: expected positive bit length, got \"+e);let f=fe(t);if(e!==void 0&&e<f)throw new Error(`invalid n length: expected nBitLength (${e}) >= bitLen(n) (${f})`);let n=e!==void 0?e:f,r=Math.ceil(n/8);return{nBitLength:n,nByteLength:r}}var Vn=new WeakMap,ke=class{constructor(e,f={}){k(this,\"ORDER\");k(this,\"BITS\");k(this,\"BYTES\");k(this,\"isLE\");k(this,\"ZERO\",Et);k(this,\"ONE\",ot);k(this,\"_lengths\");k(this,\"_mod\");if(e<=ot)throw new Error(\"invalid field: expected ORDER > 1, got \"+e);let n;this.isLE=!1,Ht(f,{},{BITS:\"number\",sqrt:\"function\",isLE:\"boolean\",allowedLengths:\"object\",modFromBytes:\"boolean\"});let r=at(f,\"BITS\"),o=at(f,\"sqrt\"),i=at(f,\"isLE\"),s=at(f,\"allowedLengths\"),c=at(f,\"modFromBytes\");typeof r==\"number\"&&(n=r),typeof o==\"function\"&&Object.defineProperty(this,\"sqrt\",{value:o,enumerable:!0}),typeof i==\"boolean\"&&(this.isLE=i),s&&(this._lengths=Object.freeze(s.slice())),typeof c==\"boolean\"&&(this._mod=c);let{nBitLength:u,nByteLength:l}=cr(e,n);if(l>2048)throw new Error(\"invalid field: expected ORDER of <= 2048 bytes\");this.ORDER=e,this.BITS=u,this.BYTES=l,Object.freeze(this)}create(e){return Nt(e,this.ORDER)}isValid(e){if(typeof e!=\"bigint\")throw new TypeError(\"invalid field element: expected bigint, got \"+typeof e);return Et<=e&&e<this.ORDER}is0(e){return e===Et}isValidNot0(e){return!this.is0(e)&&this.isValid(e)}isOdd(e){return(e&ot)===ot}neg(e){return Nt(-e,this.ORDER)}eql(e,f){return e===f}sqr(e){return Nt(e*e,this.ORDER)}add(e,f){return Nt(e+f,this.ORDER)}sub(e,f){return Nt(e-f,this.ORDER)}mul(e,f){return Nt(e*f,this.ORDER)}pow(e,f){return Wn(e,f,this.ORDER)}div(e,f){return Nt(e*zn(f,this.ORDER),this.ORDER)}sqrN(e){return e*e}addN(e,f){return e+f}subN(e,f){return e-f}mulN(e,f){return e*f}inv(e){return zn(e,this.ORDER)}sqrt(e){let f=Vn.get(this);return f||Vn.set(this,f=sr(this.ORDER)),f(this,e)}toBytes(e){return this.isLE?en(e,this.BYTES):Ne(e,this.BYTES)}fromBytes(e,f=!1){wt(e),Tt(f,\"skipValidation\");let{_lengths:n,BYTES:r,isLE:o,ORDER:i,_mod:s}=this;if(n){if(e.length<1||!n.includes(e.length)||e.length>r)throw new Error(\"Field.fromBytes: expected \"+n+\" bytes, got \"+e.length);let u=new Uint8Array(r);u.set(e,o?0:u.length-e.length),e=u}if(e.length!==r)throw new Error(\"Field.fromBytes: expected \"+r+\" bytes, got \"+e.length);let c=o?tn(e):Ct(e);if(s&&(c=Nt(c,i)),!f&&!this.isValid(c))throw new Error(\"invalid field element: outside of range 0..ORDER\");return c}invertBatch(e){return cn(this,e,!0)}cmov(e,f,n){return Tt(n,\"condition\"),n?f:e}};function je(t,e={}){return Object.freeze(ke.prototype),new ke(t,e)}function tf(t){if(typeof t!=\"bigint\")throw new Error(\"field order must be bigint\");if(t<=ot)throw new Error(\"field order must be greater than 1\");let e=fe(t-ot);return Math.ceil(e/8)}function He(t){let e=tf(t);return e+Math.ceil(e/2)}function ln(t,e,f=!1){wt(t),Tt(f,\"isLE\");let n=t.length,r=tf(e),o=Math.max(He(e),16);if(n<o||n>1024)throw new Error(\"expected \"+o+\"-1024 bytes of input, got \"+n);let i=f?tn(t):Ct(t),s=Nt(i,e-ot)+ot;return f?en(s,r):Ne(s,r)}var hn=BigInt(0),he=BigInt(1),lr=BigInt(4),un=16,ef=128,ur=5,nf=2**31;function oe(t){let e=t;if(typeof e!=\"function\")throw new TypeError('\"Point\" expected constructor, got type='+typeof t);te(e.fromAffine,\"Point.fromAffine\"),te(e.fromBytes,\"Point.fromBytes\"),te(e.fromHex,\"Point.fromHex\"),$t(e.BASE,\"Point.BASE\"),$t(e.ZERO,\"Point.ZERO\"),re(e.Fp),re(e.Fn)}function rf(t,e){oe(t),of(e,t);let f=cn(t.Fp,e.map(n=>n.Z));return e.map((n,r)=>t.fromAffine(n.toAffine(f[r])))}function ar(t,e,f=1){if(Yt(t,\"windowSize\"),t<f||t>e)throw new RangeError(\"invalid window size, expected [\"+f+\"..\"+e+\"], got W=\"+t)}function hr(t,e){let f=t*(4*e+128);if(f>nf)throw new RangeError(\"invalid window size: table would need ~\"+Math.ceil(f/2**20)+\" MiB, max \"+nf/2**20+\" MiB\")}function dn(t,e){if(t!==void 0){te(t,\"randomBytes\");try{let f=t(e);if(!ne(f)||f.length!==e)return}catch{return}return t}}function of(t,e){Ie(t,\"points\"),t.forEach((f,n)=>{if(!(f instanceof e))throw new Error(\"invalid point at index \"+n)})}function dr(t,e,f){if(!Array.isArray(t))throw new Error(\"array of scalars expected\");t.forEach((n,r)=>{if(!(f===void 0?e.isValid(n):Kt(n)&&n<f))throw new Error(\"invalid scalar at index \"+r)})}var sf=new WeakMap;function an(t){return sf.get(t)||1}function xr(t,e){let f=t.double(),n=[t];for(let r=1;r<e;r++)n.push(n[r-1].add(f));return n}function pr(t,e){let f=2**e,n=f/2,r=BigInt(f-1),o=[];for(;t>hn;){let i=0;t&he&&(i=Number(t&r),i>=n&&(i-=f),t-=BigInt(i)),o.push(i),t>>=he}return o}function yr(t,e,f){let n=2**e,r=n/2,o=BigInt(n-1),i=BigInt(e),s=[];for(let c=0;c<f;c++){let u=Number(t&o);t>>=i,u>r&&(u-=n,t+=he),s.push(u)}if(t!==hn)throw new Error(\"invalid wnaf\");return s}function gr(t,e,f){let n=0;for(let o of f)n=Math.max(n,o.length);let r=t;for(let o=n-1;o>=0;o--){o!==n-1&&(r=r.double());for(let i=0;i<f.length;i++){let s=f[i][o];if(s){let c=e[i][Math.abs(s)-1>>1];r=r.add(s<0?c.negate():c)}}}return r}var De=class{constructor(e,f){k(this,\"Point\");k(this,\"BASE\");k(this,\"ZERO\");k(this,\"randomBytes\");k(this,\"wnafPrecomputes\",new WeakMap);k(this,\"baseCanBeBlinded\");k(this,\"bits\");oe(e),this.randomBytes=dn(f,un),this.Point=e,this.BASE=e.BASE,this.ZERO=e.ZERO,this.bits=e.Fn.BITS}buildWnafTable(e,f,n){let r=Math.ceil(n/f)+1,o=2**(f-1),i=[],s=e;for(let c=0;c<r;c++){let u=s;for(let l=0;l<o;l++)i.push(u),u=u.add(s);s=i[i.length-1].double()}return{W:f,bits:n,windows:r,comp:i}}wnafCachedCT(e,f){let{W:n,windows:r,comp:o}=e,i=2**(n-1),s=yr(f,n,r),c=this.ZERO,u=this.BASE;for(let l=0;l<r;l++){let h=s[l],a=l*i,d=Math.abs(h)-1,p=o[a];for(let y=1;y<i;y++)p=y===d?o[a+y]:p;let m=p.negate();h===0?u=u.add(o[a]):c=c.add(h<0?m:p)}return{p:c,f:u}}getWnafPrecomputes(e,f,n,r){let o=this.wnafPrecomputes.get(f),i=o?.find(s=>s.W===e&&s.bits===n);return i||(i=this.buildWnafTable(f,e,n),typeof r==\"function\"&&(i={...i,comp:r(i.comp)}),o||(o=[],this.wnafPrecomputes.set(f,o)),o.push(i)),i}assertPoint(e){if(!(e instanceof this.Point))throw new TypeError('\"point\" expected Point instance, got type='+typeof e)}validateMulInput(e,f){if(this.assertPoint(e),!nn(f,he,this.Point.Fn.ORDER))throw new Error(\"invalid scalar\")}runCT(e,f,n,r){let o=an(e);return o===1?this.fixedWindowCT(e,f,n):this.wnafCachedCT(this.getWnafPrecomputes(o,e,n,r),f)}mulCT(e,f,n){return this.validateMulInput(e,f),this.runCT(e,f,this.bits,n)}mulCTBlinded(e,f,n){if(this.validateMulInput(e,f),this.randomBytes===void 0)throw new Error(\"randomBytes is required for scalar blinding\");let r=this.Point.Fn.BITS+ef,o=this.randomBytes(un);if(!ne(o)||o.length!==un)throw new Error(\"randomBytes returned invalid byte array\");o[0]=o[0]&63|128;let i=f+Ct(o)*this.Point.Fn.ORDER;return this.runCT(e,i,r,n)}fixedWindowCT(e,f,n){let r=ur,o=1<<r,i=ae(r),s=new Array(o);s[0]=this.ZERO;for(let l=1;l<o;l++)s[l]=s[l-1].add(e);let c=Math.ceil(n/r),u=this.ZERO;for(let l=c-1;l>=0;l--){if(l!==c-1)for(let d=0;d<r;d++)u=u.double();let h=Number(f>>BigInt(l*r)&i),a=s[0];for(let d=1;d<o;d++)a=d===h?s[d]:a;u=u.add(a)}return{p:u,f:u}}shouldBlind(e,f){return this.randomBytes===void 0?!1:f===he?!0:e!==this.BASE?!1:(this.baseCanBeBlinded===void 0&&(this.baseCanBeBlinded=this.mulUnsafe(this.BASE,this.Point.Fn.ORDER).is0()),this.baseCanBeBlinded)}mulSecret(e,f,n,r){return this.shouldBlind(e,n)?this.mulCTBlinded(e,f,r):this.mulCT(e,f,r)}mulUnsafe(e,f,n){if(this.assertPoint(e),!Kt(f))throw new Error(\"invalid scalar\");let r=an(e);if(r===1||f>=this.Point.Fn.ORDER)return Fe(this.Point,[e],[f],!0);let o=this.getWnafPrecomputes(r,e,this.bits,n);return this.wnafCachedCT(o,f).p}setWindowSize(e,f){this.assertPoint(e),ar(f,this.bits);let n=Math.ceil((this.bits+ef)/f)+1;hr(n*2**(f-1),this.Point.Fp.BYTES),sf.set(e,f),this.wnafPrecomputes.delete(e)}hasWindowSize(e){return an(e)!==1}};function Fe(t,e,f,n=!1){if(oe(t),of(e,t),Tt(n,\"allowOversized\"),dr(f,t.Fn,n?t.Fn.ORDER**lr:void 0),e.length!==f.length)throw new Error(\"arrays of points and scalars must have equal length\");let r=e.map(i=>xr(i,4)),o=f.map(i=>pr(i,4));return gr(t.ZERO,r,o)}function ff(t,e,f){if(e){if(e.ORDER!==t)throw new Error(\"Field.ORDER must match order: Fp == p, Fn == n\");return re(e),e}else return je(t,{isLE:f})}function cf(t,e,f={},n){if(t!==\"weierstrass\"&&t!==\"edwards\")throw new Error('expected curve type \"weierstrass\" or \"edwards\"');if(n===void 0&&(n=t===\"edwards\"),!e||typeof e!=\"object\")throw new Error(`expected valid ${t} CURVE object`);Ht(f);let r=t===\"weierstrass\"?\"b\":\"d\",o={};for(let c of[\"p\",\"n\",\"h\",\"Gx\",\"Gy\",\"a\",r]){let u=at(e,c);u!==void 0&&(o[c]=u)}for(let c of[\"p\",\"n\",\"h\"]){let u=o[c];if(!(Kt(u)&&u!==hn))throw new Error(`CURVE.${c} must be positive bigint`)}let i=ff(o.p,at(f,\"Fp\"),n),s=ff(o.n,at(f,\"Fn\"),n);for(let c of[\"Gx\",\"Gy\",\"a\",r])if(!i.isValid(o[c]))throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);return e=Object.freeze({...e,...o}),{CURVE:e,Fp:i,Fn:s}}function lf(t,e){return function(n){let r=t(n);return{secretKey:r,publicKey:e(r)}}}var Me=class{constructor(e,f){k(this,\"oHash\");k(this,\"iHash\");k(this,\"blockLen\");k(this,\"outputLen\");k(this,\"canXOF\",!1);k(this,\"finished\",!1);k(this,\"destroyed\",!1);if(Qt(e),Ut(f,void 0,\"key\"),this.iHash=e.create(),typeof this.iHash.update!=\"function\")throw new Error(\"expected Hash instance\");this.blockLen=this.iHash.blockLen,this.outputLen=this.iHash.outputLen;let n=this.blockLen,r=new Uint8Array(n),o,i;try{if(f.length>n){let s=e.create();try{o=new Uint8Array(Be(s.outputLen)),s.update(f).digestInto(o)}finally{s.destroy()}}r.set(o??f);for(let s=0;s<r.length;s++)r[s]^=54;this.iHash.update(r),this.oHash=i=e.create();for(let s=0;s<r.length;s++)r[s]^=106;i.update(r)}catch(s){throw this.iHash.destroy(),i?.destroy(),s}finally{qt(r),o&&qt(o)}}update(e){return Jt(this),this.iHash.update(e),this}digestInto(e){Jt(this),Ae(e,this),this.finished=!0;let f=e.subarray(0,this.outputLen);this.iHash.digestInto(f),this.oHash.update(f),this.oHash.digestInto(f),this.destroy()}digest(){return Jt(this),Ln(this)}_cloneInto(e){let f=e;e||(e=Object.create(Object.getPrototypeOf(this),{}));let{oHash:n,iHash:r,finished:o,destroyed:i,blockLen:s,outputLen:c,canXOF:u}=this;return e=e,e.finished=o,e.destroyed=i,e.blockLen=s,e.outputLen=c,e.canXOF=u,e.oHash=n._cloneInto(f?.oHash),e.iHash=r._cloneInto(f?.iHash),e}clone(){return this._cloneInto()}destroy(){this.destroyed=!0,this.oHash.destroy(),this.iHash.destroy()}},de=(()=>{let t=((e,f,n)=>Sn(new Me(e,f),n));return t.create=(e,f)=>new Me(e,f),t})();var wr=BigInt(0),xn=class extends Error{constructor(e=\"\"){super(e)}},Zt={Err:xn,_tlv:{encode:(t,e)=>{let{Err:f}=Zt;if(le(t,\"tag\"),t<0||t>255)throw new f(\"tlv.encode: wrong tag\");if(qn(e,\"data\"),e.length&1)throw new f(\"tlv.encode: unpadded data\");let n=e.length/2,r=ue(n);if(r.length/2&128)throw new f(\"tlv.encode: long form length too big\");let o=n>127?ue(r.length/2|128):\"\";return ue(t)+o+r+e},decode(t,e){let{Err:f}=Zt;e=wt(e,void 0,\"DER data\");let n=0;if(t<0||t>255)throw new f(\"tlv.decode: wrong tag\");if(e.length<2||e[n++]!==t)throw new f(\"tlv.decode: wrong tlv\");let r=e[n++],o=!!(r&128),i=0;if(!o)i=r;else{let c=r&127;if(!c)throw new f(\"tlv.decode(long): indefinite length not supported\");if(c>4)throw new f(\"tlv.decode(long): byte length is too big\");let u=e.subarray(n,n+c);if(u.length!==c)throw new f(\"tlv.decode: length bytes not complete\");if(u[0]===0)throw new f(\"tlv.decode(long): zero leftmost byte\");for(let l of u)i=i<<8|l;if(n+=c,i<128)throw new f(\"tlv.decode(long): not minimal encoding\")}let s=e.subarray(n,n+i);if(s.length!==i)throw new f(\"tlv.decode: wrong value length\");return{v:s,l:e.subarray(n+i)}}},_int:{encode(t){let{Err:e}=Zt;if(Ue(t),t<wr)throw new e(\"integer: negative integers are not allowed\");let f=ue(t);if(Number.parseInt(f[0],16)&8&&(f=\"00\"+f),f.length&1)throw new e(\"unexpected DER parsing assertion: unpadded hex\");return f},decode(t){let{Err:e}=Zt;if(t.length<1)throw new e(\"invalid signature integer: empty\");if(t[0]&128)throw new e(\"invalid signature integer: negative\");if(t.length>1&&t[0]===0&&!(t[1]&128))throw new e(\"invalid signature integer: unnecessary leading zero\");return Ct(t)}},toSig(t,e){let{Err:f,_int:n,_tlv:r}=Zt;if(e!==void 0&&(Yt(e,\"maxScalarBytes\"),e<1))throw new f(\"invalid signature: maxScalarBytes must be positive\");let o=wt(t,void 0,\"signature\"),{v:i,l:s}=r.decode(48,o);if(s.length)throw new f(\"invalid signature: left bytes after parsing\");let{v:c,l:u}=r.decode(2,i),{v:l,l:h}=r.decode(2,u);if(h.length)throw new f(\"invalid signature: left bytes after parsing\");if(e!==void 0&&(c.length>e||l.length>e))throw new f(\"invalid signature: integer too large\");return{r:n.decode(c),s:n.decode(l)}},hexFromSig(t){let{_tlv:e,_int:f}=Zt;Ht(t,{r:\"bigint\",s:\"bigint\"},{},\"sig\");let n=e.encode(2,f.encode(t.r)),r=e.encode(2,f.encode(t.s)),o=n+r;return e.encode(48,o)}},qe=(Object.freeze(Zt._tlv),Object.freeze(Zt._int),Object.freeze(Zt));var uf=(t,e)=>(t+(t>=0?e:-e)/af)/e;function br(t,e,f){fn(\"scalar\",t,Vt,f);let[[n,r],[o,i]]=e,s=uf(i*t,f),c=uf(-r*t,f),u=t-s*n-c*o,l=-s*r-c*i,h=u<Vt,a=l<Vt;h&&(u=-u),a&&(l=-l);let d=ae(Math.ceil(fe(f)/2))+ee;if(u<Vt||u>=d||l<Vt||l>=d)throw new Error(\"splitScalar (endomorphism): failed for k\");return{k1neg:h,k1:u,k2neg:a,k2:l}}function yn(t){if(typeof t!=\"string\")throw new TypeError(\"Signature format must be a string, got type=\"+typeof t);if(![\"compact\",\"recovered\",\"der\"].includes(t))throw new RangeError('Signature format must be \"compact\", \"recovered\", or \"der\"');return t}function pn(t,e){Ht(t);let f={};for(let n of Object.keys(e)){let r=at(t,n);f[n]=r===void 0?e[n]:r}return Tt(f.lowS,\"lowS\"),Tt(f.prehash,\"prehash\"),f.format!==void 0&&yn(f.format),f}var Vt=BigInt(0),ee=BigInt(1),af=BigInt(2),Ce=BigInt(3),mr=BigInt(4);function hf(t,e={}){let f=cf(\"weierstrass\",t,e),n=f.Fp,r=f.Fn,o=f.CURVE,{h:i,n:s}=o;Ht(e,{},{allowInfinityPoint:\"boolean\",clearCofactor:\"function\",isTorsionFree:\"function\",fromBytes:\"function\",toBytes:\"function\",endo:\"object\",randomBytes:\"function\"});let c=at(e,\"endo\"),u=at(e,\"allowInfinityPoint\"),l=at(e,\"clearCofactor\"),h=at(e,\"isTorsionFree\"),a=at(e,\"fromBytes\"),d=at(e,\"toBytes\"),p=at(e,\"randomBytes\")??Le,m;if(c){let w=at(c,\"beta\"),x=at(c,\"basises\");if(!n.is0(o.a)||typeof w!=\"bigint\"||!Array.isArray(x))throw new Error('invalid endo: expected \"beta\": bigint and \"basises\": array');m={beta:w,basises:x.map(g=>[...g])}}let y=xf(n,r);function S(){if(!n.isOdd)throw new Error(\"compression is not supported: Field does not have .isOdd()\")}function N(w,x,g){if(x.is0()){if(!u)throw new RangeError(\"bad point: ZERO\");return Uint8Array.of(0)}let{x:b,y:T}=x.toAffine(),I=n.toBytes(b);if(Tt(g,\"isCompressed\"),g){S();let v=!n.isOdd(T);return zt(df(v),I)}else return zt(Uint8Array.of(4),I,n.toBytes(T))}function st(w){wt(w,void 0,\"Point\");let{publicKey:x,publicKeyUncompressed:g}=y,b=w.length,T=w[0],I=w.subarray(1);if(u&&b===1&&T===0)return{x:n.ZERO,y:n.ZERO};if(b===x&&(T===2||T===3)){let v=n.fromBytes(I);if(!n.isValid(v))throw new RangeError(\"bad point: is not on curve, wrong x\");let L=ht(v),H;try{H=n.sqrt(L)}catch(F){let ct=F instanceof Error?\": \"+F.message:\"\";throw new RangeError(\"bad point: is not on curve, sqrt error\"+ct)}if(n.is0(H))throw new RangeError(\"bad point: y=0\");S();let X=n.isOdd(H);return(T&1)===1!==X&&(H=n.neg(H)),{x:v,y:H}}else if(b===g&&T===4){let v=n.BYTES,L=n.fromBytes(I.subarray(0,v)),H=n.fromBytes(I.subarray(v,v*2));if(!It(L,H))throw new RangeError(\"bad point: is not on curve\");if(n.is0(H))throw new RangeError(\"bad point: y=0\");return{x:L,y:H}}else throw new RangeError(`bad point: got length ${b}, expected compressed=${x} or uncompressed=${g}`)}let bt=d===void 0?N:d,Bt=a===void 0?st:a,vt=n.mul(o.b,Ce),pt=n.is0(o.a)?w=>n.ZERO:w=>n.mul(o.a,w),Pt=n.eql(o.a,n.neg(n.mul(n.ONE,Ce))),Ot=o.b;function ht(w){let x=n.sqr(w),g=n.mul(x,w);return n.add(n.add(g,n.mul(w,o.a)),o.b)}function It(w,x){let g=n.sqr(x),b=ht(w);return n.eql(g,b)}if(!It(o.Gx,o.Gy))throw new Error(\"bad curve params: generator point\");let St=n.mul(n.pow(o.a,Ce),mr),jt=n.mul(n.sqr(o.b),BigInt(27));if(n.is0(n.add(St,jt)))throw new Error(\"bad curve params: a or b\");function Y(w,x,g=!1){if(!n.isValid(x)||g&&n.is0(x))throw new RangeError(`bad point coordinate ${w}`);return typeof x==\"object\"&&x!==null?n.create(x):x}function it(w){if(!(w instanceof xt))throw new Error(\"Weierstrass Point expected\")}function dt(w){if(!m||!m.basises)throw new Error(\"no endo\");return br(w,m.basises,r.ORDER)}function _t(w,x,g,b){if(!r.isValid(b))throw new RangeError(\"invalid scalar: out of range\");if(m){let{k1neg:T,k1:I,k2neg:v,k2:L}=dt(b),H=new xt(n.mul(g.X,m.beta),g.Y,g.Z);w.push(T?g.negate():g,v?H.negate():H),x.push(I,L)}else w.push(g),x.push(b)}let At=new WeakSet,R=class R{constructor(x,g,b){k(this,\"X\");k(this,\"Y\");k(this,\"Z\");this.X=Y(\"x\",x),this.Y=Y(\"y\",g,!0),this.Z=Y(\"z\",b),Object.freeze(this)}static CURVE(){return o}static fromAffine(x){let{x:g,y:b}=x||{};if(!x||!n.isValid(g)||!n.isValid(b))throw new Error(\"invalid affine point\");if(x instanceof R)throw new Error(\"projective point not allowed\");return n.is0(g)&&n.is0(b)?R.ZERO:new R(g,b,n.ONE)}static fromBytes(x){let g=R.fromAffine(Bt(wt(x,void 0,\"point\")));return g.assertValidity(),g}static fromHex(x){return R.fromBytes(Se(x))}get x(){return this.toAffine().x}get y(){return this.toAffine().y}precompute(x=6,g=!0){return Tt(g,\"isLazy\"),Lt.setWindowSize(this,x),g||this.multiply(Ce),this}assertValidity(){let x=this;if(x.is0()){if(u&&n.is0(x.X)&&n.is0(x.Z))return;throw new RangeError(\"bad point: ZERO\")}if(At.has(x))return;let{X:g,Y:b,Z:T}=x,I=n.sqr(T),v=n.mul(n.sqr(b),T),L=n.mul(n.sqr(g),g),H=n.add(n.add(L,pt(n.mul(g,I))),n.mul(o.b,n.mul(I,T)));if(!n.eql(v,H))throw new RangeError(\"bad point: equation left != right\");if(!x.isTorsionFree())throw new RangeError(\"bad point: not in prime-order subgroup\");At.add(x)}hasEvenY(){let{y:x}=this.toAffine();if(!n.isOdd)throw new Error(\"Field doesn't support isOdd\");return!n.isOdd(x)}equals(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x,H=n.eql(n.mul(g,L),n.mul(I,T)),X=n.eql(n.mul(b,L),n.mul(v,T));return H&&X}negate(){return new R(this.X,n.neg(this.Y),this.Z)}double(){let{X:x,Y:g,Z:b}=this;if(Pt){let F=n.sqr(x),ct=n.sqr(g),ft=n.sqr(b),ut=n.mul(x,g);ut=n.addN(ut,ut);let U=n.mul(x,b);U=n.addN(U,U);let V=n.mul(Ot,ft);V=n.subN(V,U);let lt=n.addN(V,V);return V=n.addN(lt,V),lt=n.subN(ct,V),V=n.addN(ct,V),V=n.mul(lt,V),lt=n.mul(lt,ut),ut=n.addN(ft,ft),ft=n.addN(ft,ut),U=n.mul(Ot,U),U=n.subN(U,ft),U=n.subN(U,F),ut=n.addN(U,U),U=n.addN(U,ut),ut=n.addN(F,F),F=n.addN(ut,F),F=n.subN(F,ft),F=n.mul(F,U),V=n.add(V,F),F=n.mul(g,b),F=n.addN(F,F),U=n.mul(F,U),lt=n.sub(lt,U),U=n.mul(F,ct),U=n.add(U,U),U=n.add(U,U),new R(lt,V,U)}let T=n.ZERO,I=n.ZERO,v=n.ZERO,L=n.mul(x,x),H=n.mul(g,g),X=n.mul(b,b),K=n.mul(x,g);return K=n.add(K,K),v=n.mul(x,b),v=n.add(v,v),T=pt(v),I=n.mul(vt,X),I=n.add(T,I),T=n.sub(H,I),I=n.add(H,I),I=n.mul(T,I),T=n.mul(K,T),v=n.mul(vt,v),X=pt(X),K=n.sub(L,X),K=pt(K),K=n.add(K,v),v=n.add(L,L),L=n.add(v,L),L=n.add(L,X),L=n.mul(L,K),I=n.add(I,L),X=n.mul(g,b),X=n.add(X,X),L=n.mul(X,K),T=n.sub(T,L),v=n.mul(X,H),v=n.add(v,v),v=n.add(v,v),new R(T,I,v)}add(x){it(x);let{X:g,Y:b,Z:T}=this,{X:I,Y:v,Z:L}=x;if(Pt){let lt=n.mul(g,I),yt=n.mul(b,v),gt=n.mul(T,L),Mt=n.addN(g,b),Rt=n.addN(I,v);Mt=n.mul(Mt,Rt),Rt=n.addN(lt,yt),Mt=n.subN(Mt,Rt),Rt=n.addN(b,T);let rt=n.addN(v,L);Rt=n.mul(Rt,rt),rt=n.addN(yt,gt),Rt=n.subN(Rt,rt),rt=n.addN(g,T);let j=n.addN(I,L);rt=n.mul(rt,j),j=n.addN(lt,gt),j=n.subN(rt,j);let q=n.mul(Ot,gt);return rt=n.subN(j,q),q=n.addN(rt,rt),rt=n.addN(rt,q),q=n.subN(yt,rt),rt=n.addN(yt,rt),j=n.mul(Ot,j),yt=n.addN(gt,gt),gt=n.addN(yt,gt),j=n.subN(j,gt),j=n.subN(j,lt),yt=n.addN(j,j),j=n.addN(yt,j),yt=n.addN(lt,lt),lt=n.addN(yt,lt),lt=n.subN(lt,gt),yt=n.mul(Rt,j),gt=n.mul(lt,j),j=n.mul(rt,q),j=n.add(j,gt),rt=n.mul(Mt,rt),rt=n.sub(rt,yt),q=n.mul(Rt,q),yt=n.mul(Mt,lt),q=n.add(q,yt),new R(rt,j,q)}let H=n.ZERO,X=n.ZERO,K=n.ZERO,F=n.mul(g,I),ct=n.mul(b,v),ft=n.mul(T,L),ut=n.add(g,b),U=n.add(I,v);ut=n.mul(ut,U),U=n.add(F,ct),ut=n.sub(ut,U),U=n.add(g,T);let V=n.add(I,L);return U=n.mul(U,V),V=n.add(F,ft),U=n.sub(U,V),V=n.add(b,T),H=n.add(v,L),V=n.mul(V,H),H=n.add(ct,ft),V=n.sub(V,H),K=pt(U),H=n.mul(vt,ft),K=n.add(H,K),H=n.sub(ct,K),K=n.add(ct,K),X=n.mul(H,K),ct=n.add(F,F),ct=n.add(ct,F),ft=pt(ft),U=n.mul(vt,U),ct=n.add(ct,ft),ft=n.sub(F,ft),ft=pt(ft),U=n.add(U,ft),F=n.mul(ct,U),X=n.add(X,F),F=n.mul(V,U),H=n.mul(ut,H),H=n.sub(H,F),F=n.mul(ut,ct),K=n.mul(V,K),K=n.add(K,F),new R(H,X,K)}subtract(x){return it(x),this.add(x.negate())}is0(){return this.equals(R.ZERO)}multiply(x){if(!r.isValidNot0(x))throw new RangeError(\"invalid scalar: out of range\");let{p:g,f:b}=Lt.mulSecret(this,x,i,Ft);return Ft([g,b])[0]}multiplyUnsafe(x){let g=this,b=x;if(!r.isValid(b))throw new RangeError(\"invalid scalar: out of range\");if(b===Vt||g.is0())return R.ZERO;if(b===ee)return g;if(Lt.hasWindowSize(this))return Lt.mulUnsafe(g,b,Ft);let T=[],I=[];return _t(T,I,g,b),Fe(R,T,I)}mulAddUnsafe(x,g,b){it(g);let T=[],I=[];return _t(T,I,this,x),_t(T,I,g,b),Fe(R,T,I)}toAffine(x){let g=this,b=x;if(b!=null&&!n.isValid(b))throw new RangeError('\"invertedZ\" expected valid field element');let{X:T,Y:I,Z:v}=g;if(n.eql(v,n.ONE))return{x:T,y:I};let L=g.is0();b==null&&(b=L?n.ONE:n.inv(v));let H=n.mul(T,b),X=n.mul(I,b),K=n.mul(v,b);if(L)return{x:n.ZERO,y:n.ZERO};if(!n.eql(K,n.ONE))throw new Error(\"invZ was invalid\");return{x:H,y:X}}isTorsionFree(){return i===ee?!0:h?h(R,this):Lt.mulUnsafe(this,s).is0()}clearCofactor(){return i===ee?this:l?l(R,this):i<r.ORDER?this.multiplyUnsafe(i):Lt.mulUnsafe(this,i,Ft)}isSmallOrder(){return i===ee?this.is0():this.clearCofactor().is0()}toBytes(x=!0){return Tt(x,\"isCompressed\"),this.assertValidity(),bt(R,this,x)}toHex(x=!0){return Je(this.toBytes(x))}toString(){return`<Point ${this.is0()?\"ZERO\":this.toHex()}>`}};k(R,\"BASE\",new R(o.Gx,o.Gy,n.ONE)),k(R,\"ZERO\",new R(n.ZERO,n.ONE,n.ZERO)),k(R,\"Fp\",n),k(R,\"Fn\",r);let xt=R,Ft=w=>rf(xt,w),Lt=new De(xt,p);return Lt.bits>=6&&xt.BASE.precompute(6),Object.freeze(xt.prototype),Object.freeze(xt),xt}function df(t){return Uint8Array.of(t?2:3)}function xf(t,e){return{secretKey:e.BYTES,publicKey:1+t.BYTES,publicKeyUncompressed:1+2*t.BYTES,publicKeyHasPrefix:!0,signature:2*e.BYTES}}function Er(t,e={}){oe(t),Ht(e,{},{randomBytes:\"function\"});let{Fn:f}=t,n=at(e,\"randomBytes\")??Le,r=Object.assign(xf(t.Fp,f),{seed:Math.max(He(f.ORDER),16)});function o(d){try{let p=f.fromBytes(d);return f.isValidNot0(p)}catch{return!1}}function i(d,p){let{publicKey:m,publicKeyUncompressed:y}=r;p!==void 0&&Tt(p,\"isCompressed\");try{let S=d.length;return p===!0&&S!==m||p===!1&&S!==y?!1:!t.fromBytes(d).is0()}catch{return!1}}function s(d){return d=d===void 0?n(r.seed):d,ln(wt(d,r.seed,\"seed\"),f.ORDER)}function c(d,p=!0){return t.BASE.multiply(f.fromBytes(d)).toBytes(p)}function u(d){let{secretKey:p,publicKey:m,publicKeyUncompressed:y}=r,S=f._lengths;if(!ne(d))return;let N=wt(d,void 0,\"key\").length,st=N===m||N===y,bt=N===p||!!S?.includes(N);if(!(st&&bt))return st}function l(d,p,m=!0){if(u(d)===!0)throw new Error(\"first arg must be private key\");if(u(p)===!1)throw new Error(\"second arg must be public key\");let y=f.fromBytes(d),S=t.fromBytes(p);if(S.is0())throw new Error(\"invalid public key: point at infinity\");return S.multiply(y).toBytes(m)}let h={isValidSecretKey:o,isValidPublicKey:i,randomSecretKey:s},a=lf(s,c);return Object.freeze(h),Object.freeze(r),Object.freeze({getPublicKey:c,getSharedSecret:l,keygen:a,Point:t,utils:h,lengths:r})}function pf(t,e,f={}){oe(t);let n=e;Qt(n),Ht(f,{},{hmac:\"function\",lowS:\"boolean\",randomBytes:\"function\",bits2int:\"function\",bits2int_modN:\"function\"});let r=Object.create(null);for(let R of[\"hmac\",\"lowS\",\"randomBytes\",\"bits2int\",\"bits2int_modN\"]){let w=at(f,R);w!==void 0&&(r[R]=w)}let o=r.randomBytes===void 0?Le:r.randomBytes,i=r.hmac===void 0?(R,w)=>de(n,R,w):r.hmac,{Fp:s,Fn:c}=t,{ORDER:u,BITS:l}=c,h=He(u),a=dn(o,h),{keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S}=Er(t,r),N={prehash:!0,lowS:typeof r.lowS==\"boolean\"?r.lowS:!0,format:\"compact\",extraEntropy:!1},st=u*af+ee<s.ORDER;function bt(R){let w=u>>ee;return R>w}function Bt(R,w){if(!c.isValidNot0(w))throw new Error(`invalid signature ${R}: out of range 1..Point.Fn.ORDER`);return w}function vt(){if(!s.isOdd)throw new Error(\"Field doesn't support isOdd\")}function pt(R,w,x){return vt(),(R===x?0:2)|Number(s.isOdd(w))}function Pt(){if(st)throw new Error('\"recovered\" sig type is not supported for cofactor >2 curves')}function Ot(R,w){yn(w);let x=S.signature,g=w===\"compact\"?x:w===\"recovered\"?x+1:void 0;return wt(R,g)}class ht{constructor(w,x,g){k(this,\"r\");k(this,\"s\");k(this,\"recovery\");if(this.r=Bt(\"r\",w),this.s=Bt(\"s\",x),g!=null){if(Pt(),![0,1,2,3].includes(g))throw new Error(\"invalid recovery id\");this.recovery=g}Object.freeze(this)}static fromBytes(w,x=N.format){Ot(w,x);let g;if(x===\"der\"){if(w.length>2*c.BYTES+16)throw new qe.Err(\"invalid signature: DER signature too long\");let{r:v,s:L}=qe.toSig(wt(w),c.BYTES+1);return new ht(v,L)}x===\"recovered\"&&(g=w[0],x=\"compact\",w=w.subarray(1));let b=S.signature/2,T=w.subarray(0,b),I=w.subarray(b,b*2);return new ht(c.fromBytes(T),c.fromBytes(I),g)}static fromHex(w,x){return this.fromBytes(Se(w),x)}assertRecovery(){let{recovery:w}=this;if(w==null)throw new Error(\"invalid recovery id: must be present\");return w}addRecoveryBit(w){return new ht(this.r,this.s,w)}recoverPublicKey(w){let{r:x,s:g}=this,b=this.assertRecovery(),T=b===2||b===3?x+u:x;if(!s.isValid(T))throw new Error(\"invalid recovery id: sig.r+curve.n != R.x\");let I=s.toBytes(T),v=t.fromBytes(zt(df((b&1)===0),I)),L=c.inv(T),H=St(wt(w,void 0,\"msgHash\")),X=c.create(-H*L),K=c.create(g*L),F=t.BASE.mulAddUnsafe(X,v,K);if(F.is0())throw new Error(\"invalid recovery: point at infinify\");return F.assertValidity(),F}hasHighS(){return bt(this.s)}toBytes(w=N.format){if(yn(w),w===\"der\")return Se(qe.hexFromSig(this));let{r:x,s:g}=this,b=c.toBytes(x),T=c.toBytes(g);return w===\"recovered\"?(Pt(),zt(Uint8Array.of(this.assertRecovery()),b,T)):zt(b,T)}toHex(w){return Je(this.toBytes(w))}}Object.freeze(ht.prototype),Object.freeze(ht);let It=r.bits2int===void 0?function(w){if(w.length>8192)throw new Error(\"input is too large\");let x=Ct(w),g=w.length*8-l;return g>0?x>>BigInt(g):x}:r.bits2int,St=r.bits2int_modN===void 0?function(w){return c.create(It(w))}:r.bits2int_modN,jt=ae(l);function Y(R){return fn(\"num < 2^\"+l,R,Vt,jt),c.toBytes(R)}function it(R,w){return wt(R,void 0,\"message\"),w?wt(n(R),void 0,\"prehashed message\"):R}function dt(R,w,x){let{lowS:g,prehash:b,extraEntropy:T,format:I}=pn(x,N);R=it(R,b);let v=St(R),L=c.fromBytes(w);if(!c.isValidNot0(L))throw new Error(\"invalid private key\");let H=[Y(L),Y(v)];if(T!==!1){let ct=T===!0?o(S.secretKey):T;H.push(wt(ct,void 0,\"extraEntropy\"))}let X=zt(...H),K=v;function F(ct){let ft=It(ct);if(!c.isValidNot0(ft))return;let ut=t.BASE.multiply(ft).toAffine(),U=c.create(ut.x);if(U===Vt)return;let V;if(a!==void 0){let gt=Ct(ln(a(h),u)),Mt=c.inv(c.mul(gt,ft)),Rt=c.mul(gt,K),rt=c.mul(gt,L);V=c.create(Mt*c.create(Rt+rt*U))}else{let gt=Gn(ft,u);V=c.create(gt*c.create(K+U*L))}if(V===Vt)return;let lt=pt(ut.x,ut.y,U),yt=V;return g&&bt(V)&&(yt=c.neg(V),lt^=1),new ht(U,yt,st?void 0:lt)}return{seed:X,k2sig:F,format:I}}function _t(R,w,x={}){let{seed:g,k2sig:b,format:T}=dt(R,w,x);return Pn(n.outputLen,c.BYTES,i)(g,b).toBytes(T)}let At;function xt(){if(At!==void 0)return At;let R=[],w=[[t.BASE,!0],[t.BASE,!1],[t.ZERO,!0]];for(let[x,g]of w)try{let b=x.toBytes(g).length;R.includes(b)||R.push(b)}catch{}return At=R}function Ft(R,w,x,g={}){let{lowS:b,prehash:T,format:I}=pn(g,N);x=wt(x,void 0,\"publicKey\");let v=xt();if(!v.includes(x.length))throw new RangeError(`\"publicKey\" expected Uint8Array of length ${v.join(\" or \")}, got length=${x.length}`);if(w=it(w,T),!ne(R)){let L=R instanceof ht?\", use sig.toBytes()\":\"\";throw new TypeError(\"verify expects Uint8Array signature\"+L)}Ot(R,I);try{let L=ht.fromBytes(R,I),H=t.fromBytes(x);if(H.is0()||b&&L.hasHighS())return!1;let{r:X,s:K}=L,F=St(w),ct=c.inv(K),ft=c.create(F*ct),ut=c.create(X*ct),U=t.BASE.mulAddUnsafe(ft,H,ut);if(U.is0())return!1;let V=U.toAffine();return!(c.create(V.x)!==X||I===\"recovered\"&&L.recovery!==pt(V.x,V.y,X))}catch{return!1}}function Lt(R,w,x={}){let{prehash:g}=pn(x,N);return w=it(w,g),ht.fromBytes(R,\"recovered\").recoverPublicKey(w).toBytes()}return Object.freeze({keygen:d,getPublicKey:p,getSharedSecret:m,utils:y,lengths:S,Point:t,sign:_t,verify:Ft,recoverPublicKey:Lt,Signature:ht,hash:n})}var Br={p:BigInt(\"0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff\"),n:BigInt(\"0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551\"),h:BigInt(1),a:BigInt(\"0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc\"),b:BigInt(\"0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b\"),Gx:BigInt(\"0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296\"),Gy:BigInt(\"0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5\")};var Ar=hf(Br),yf=pf(Ar,Te);var xe=Uint8Array.of(0),Or=Uint8Array.of();function _r(t,e,f,n=32,r){Qt(t),mt(n,\"length\"),Ut(e,void 0,\"prk\");let o=t.outputLen;if(e.length<o)throw new Error('\"prk\" must be at least HashLen octets');if(n>255*o)throw new Error(\"Length must be <= 255*HashLen\");let i=Math.ceil(n/o);if(f===void 0?f=Or:Ut(f,void 0,\"info\"),!i)return r&&qt(e),new Uint8Array;let s=r&&i===1?e:new Uint8Array(i*o),{iHash:c,oHash:u}=de.create(t,e),l=r?e:new Uint8Array(o),h=i>1?r?.iHash||t.create():void 0;for(let d=0;d<i-1;d++){xe[0]=d+1;let p=c._cloneInto(h);d&&p.update(l),p.update(f).update(xe).digestInto(l),u._cloneInto(h).update(l).digestInto(l),s.set(l,o*d)}if(xe[0]=i,i>1&&c.update(l),c.update(f).update(xe).digestInto(l),u.update(l).digestInto(l),s.set(l,o*(i-1)),c.destroy(),u.destroy(),h?.destroy(),l!==s&&qt(l),qt(xe),n===s.length)return s;let a=s.slice(0,n);return qt(s),a}var gf=(t,e,f,n,r)=>{Qt(t),mt(r,\"length\"),f===void 0&&(f=new Uint8Array(t.outputLen));let o=de.create(t,f).update(e);return _r(t,o.digest(),n,r,o)};function gn(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name===\"Uint8Array\"&&\"BYTES_PER_ELEMENT\"in t&&t.BYTES_PER_ELEMENT===1}var wn=t=>t?`\"${t}\" `:\"\";function wf(t,e=\"\"){if(typeof t!=\"number\")throw new TypeError(wn(e)+\"expected number, got \"+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(wn(e)+\"expected integer >= 0, got \"+t);return t}function Dt(t,e,f=\"\"){if(gn(t)&&(e===void 0||t.length===e))return t;e!==void 0&&wf(e,\"length\");let n=gn(t),r=e!==void 0?` of length ${e}`:\"\",o=n?`length=${t.length}`:`type=${typeof t}`,i=wn(f)+\"expected Uint8Array\"+r+\", got \"+o;throw n?new RangeError(i):new TypeError(i)}function bf(...t){for(let e=0;e<t.length;e++)t[e].fill(0)}var mf=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function W(t){return t<<24&4278190080|t<<8&16711680|t>>>8&65280|t>>>24&255}function Ef(t,e){if(t=Dt(t),e=Dt(e),t.length!==e.length)return!1;let f=0;for(let n=0;n<t.length;n++)f|=t[n]^e[n];return f===0}function bn(t,e,f=0){for(let n=f;n<t.length;n++)if(gn(t[n]))throw new TypeError(e?\"AAD expected as a single argument\":\"AAD not supported\")}function Rr(t){if(!t)return!0;let e=new Error(\"cannot encrypt() twice with same key + nonce\");throw Object.defineProperty(e,\"code\",{value:\"ERR_CIPHER_ENCRYPT_TWICE\"}),e}var Bf=(t,e)=>{function f(n,...r){if(Dt(n,void 0,\"key\"),t.nonceLength!==void 0){let h=r[0];Dt(h,t.varSizeNonce?void 0:t.nonceLength,\"nonce\"),r[0]=Af(h)}let o=t.tagLength,i=t.nonceLength!==void 0?1:0;t.withAAD||bn(r,!1,i),t.withAAD&&r[i]!==void 0&&Dt(r[i],void 0,\"AAD\");let s=e(n,...r),c=(h,a)=>{if(a!==void 0){if(h!==2)throw new TypeError(\"cipher output not supported\");Dt(a,void 0,\"output\")}},u=!1;return{encrypt(h,a){return u=Rr(u),Dt(h,void 0,\"data\"),c(s.encrypt.length,a),s.encrypt(h,a)},decrypt(h,a){if(Dt(h,void 0,\"data\"),o&&h.length<o)throw new Error('\"ciphertext\" expected length >= tagLength='+o);return c(s.decrypt.length,a),s.decrypt(h,a)}}}return Object.assign(f,t),f};function Af(t){Dt(t);let e=new Uint8Array(t.length);return e.set(t),e}var ye=16,Tr=512,vr=(()=>{let t=new Int32Array(256);for(let e=0;e<256;e++){let f=0;for(let n=0;n<8;n++)e&1<<n&&(f^=3774873600>>>7-n);t[e]=f}return t})(),C=new Int32Array(1024),P=new Int32Array(1024),z=new Int32Array(1024),Z=new Int32Array(1024),D=new Int32Array(4),kt=new Uint8Array(ye),Wt=(t,e)=>t[e]<<24|t[e+1]<<16|t[e+2]<<8|t[e+3],Gt=(t,e)=>t[e+3]<<24|t[e+2]<<16|t[e+1]<<8|t[e],Pe=(t,e,f)=>{t[e]=f>>>24,t[e+1]=f>>>16,t[e+2]=f>>>8,t[e+3]=f};function Ir(t,e,f,n,r,o,i,s,c,u){let l=1<<o;for(let h=0;h<r;h++){let a=h*l;t[a]=0,e[a]=0,f[a]=0,n[a]=0;for(let d=l>>>1;d>=1;d>>>=1){let p=a+d;t[p]=i,e[p]=s,f[p]=c,n[p]=u;let m=-(u&1);u=u>>>1|c<<31,c=c>>>1|s<<31,s=s>>>1|i<<31,i=i>>>1^3774873600&m}for(let d=2;d<l;d<<=1){let p=a+d,m=t[p],y=e[p],S=f[p],N=n[p];for(let st=1;st<d;st++){let bt=a+st,Bt=p+st;t[Bt]=m^t[bt],e[Bt]=y^e[bt],f[Bt]=S^f[bt],n[Bt]=N^n[bt]}}}}function pe(t,e,f,n,r,o,i,s,c){let u=0,l=0,h=0,a=0;for(let d=3;d>=0;d--){let p=d===3?c:d===2?s:d===1?i:o;if(r){if(d<3){let st=a;a=h,h=l,l=u^st<<31^st<<30^st<<25,u=st^st>>>1^st>>>2^st>>>7}let m=p>>>24,y=(p>>>16&255)+256,S=(p>>>8&255)+512,N=(p&255)+768;u^=t[m]^t[y]^t[S]^t[N],l^=e[m]^e[y]^e[S]^e[N],h^=f[m]^f[y]^f[S]^f[N],a^=n[m]^n[y]^n[S]^n[N]}else for(let m=0;m<4;m++){let y=vr[a&255];a=a>>>8|h<<24,h=h>>>8|l<<24,l=l>>>8|u<<24,u=u>>>8^y;let S=p>>>4&15,N=(p&15)+16;u^=t[S]^t[N],l^=e[S]^e[N],h^=f[S]^f[N],a^=n[S]^n[N],p>>>=8}}D[0]=u,D[1]=l,D[2]=h,D[3]=a}function Of(t,e,f){let n=D[0],r=D[1],o=D[2],i=D[3];if(f)for(let s=0;s<e;s+=16){let c=i>>>24^t[s+3],u=((i>>>16^t[s+2])&255)+256,l=((i>>>8^t[s+1])&255)+512,h=((i^t[s])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+7],u=((o>>>16^t[s+6])&255)+256,l=((o>>>8^t[s+5])&255)+512,h=((o^t[s+4])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+11],u=((r>>>16^t[s+10])&255)+256,l=((r>>>8^t[s+9])&255)+512,h=((r^t[s+8])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s+15],u=((n>>>16^t[s+14])&255)+256,l=((n>>>8^t[s+13])&255)+512,h=((n^t[s+12])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}else for(let s=0;s<e;s+=16){let c=i>>>24^t[s+12],u=((i>>>16^t[s+13])&255)+256,l=((i>>>8^t[s+14])&255)+512,h=((i^t[s+15])&255)+768,a=C[c]^C[u]^C[l]^C[h],d=P[c]^P[u]^P[l]^P[h],p=z[c]^z[u]^z[l]^z[h],m=Z[c]^Z[u]^Z[l]^Z[h],y=m;m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=o>>>24^t[s+8],u=((o>>>16^t[s+9])&255)+256,l=((o>>>8^t[s+10])&255)+512,h=((o^t[s+11])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=r>>>24^t[s+4],u=((r>>>16^t[s+5])&255)+256,l=((r>>>8^t[s+6])&255)+512,h=((r^t[s+7])&255)+768,a^=C[c]^C[u]^C[l]^C[h],d^=P[c]^P[u]^P[l]^P[h],p^=z[c]^z[u]^z[l]^z[h],m^=Z[c]^Z[u]^Z[l]^Z[h],y=m,m=p,p=d,d=a^y<<31^y<<30^y<<25,a=y^y>>>1^y>>>2^y>>>7,c=n>>>24^t[s],u=((n>>>16^t[s+1])&255)+256,l=((n>>>8^t[s+2])&255)+512,h=((n^t[s+3])&255)+768,n=a^C[c]^C[u]^C[l]^C[h],r=d^P[c]^P[u]^P[l]^P[h],o=p^z[c]^z[u]^z[l]^z[h],i=m^Z[c]^Z[u]^Z[l]^Z[h]}D[0]=n,D[1]=r,D[2]=o,D[3]=i}function _f(t,e,f,n,r){D[0]=0,D[1]=0,D[2]=0,D[3]=0;let o=r>Tr;return Ir(C,P,z,Z,o?4:2,o?8:4,t,e,f,n),o?1024:32}function Rf(){D[0]=0,D[1]=0,D[2]=0,D[3]=0}function se(t,e,f){let n=e.length,r=n-n%ye;if(r>0)if(t===1024)Of(e,r,f);else for(let o=0;o<r;o+=ye)f?pe(C,P,z,Z,!1,D[0]^Gt(e,o+12),D[1]^Gt(e,o+8),D[2]^Gt(e,o+4),D[3]^Gt(e,o)):pe(C,P,z,Z,!1,D[0]^Wt(e,o),D[1]^Wt(e,o+4),D[2]^Wt(e,o+8),D[3]^Wt(e,o+12));if(r<n){kt.fill(0),kt.set(e.subarray(r));try{t===1024?Of(kt,ye,f):f?pe(C,P,z,Z,!1,D[0]^Gt(kt,12),D[1]^Gt(kt,8),D[2]^Gt(kt,4),D[3]^Gt(kt,0)):pe(C,P,z,Z,!1,D[0]^Wt(kt,0),D[1]^Wt(kt,4),D[2]^Wt(kt,8),D[3]^Wt(kt,12))}finally{kt.fill(0)}}}function ze(t,e,f,n,r){pe(C,P,z,Z,t===1024,D[0]^e,D[1]^f,D[2]^n,D[3]^r)}function Tf(){return D}function mn(t,e,f,n,r,o,i){Pe(t,e,D[0]^f),Pe(t,e+4,D[1]^n),Pe(t,e+8,D[2]^r),Pe(t,e+12,D[3]^o),i&&t.subarray(e,e+ye).reverse()}function En(t){D.fill(0),kt.fill(0),C.fill(0,0,t),P.fill(0,0,t),z.fill(0,0,t),Z.fill(0,0,t)}var An=16;var Sr=283;function Lr(t){if(![16,24,32].includes(t.length))throw new Error('\"aes key\" expected Uint8Array of length 16/24/32, got length='+t.length)}function On(t){return t<<1^Sr&-(t>>7)}function vf(t,e){let f=0;for(;e>0;e>>=1)f^=t&-(e&1),t=On(t);return f}var $=(()=>{let t=new Uint8Array(256);for(let f=0,n=1;f<256;f++,n^=On(n))t[f]=n;let e=new Uint8Array(256);e[0]=99;for(let f=0;f<255;f++){let n=t[255-f];n|=n<<8,e[t[f]]=(n^n>>4^n>>5^n>>6^n>>7^99)&255}return bf(t),e})();var Ur=t=>t<<24|t>>>8,Nr=t=>t<<8|t>>>24,Ve=t=>{let e=new Int32Array(256);for(let f=0;f<256;f++){let n=$[f],r=vf(n,3)<<24|n<<16|n<<8|vf(n,2);for(let o=0;o<t;o++)r=Nr(r);e[f]=r}return e},B=Ve(0),O=Ve(1),_=Ve(2),A=Ve(3);var kr=(()=>{let t=new Uint8Array(16);for(let e=0,f=1;e<16;e++,f=On(f))t[e]=f;return t})(),E=new Int32Array(60),M=new Int32Array(4),ge=new Int32Array(1024),ie=new Uint8Array(An),Bn=new Uint8Array(An),be=(t,e)=>t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24,we=(t,e,f)=>{t[e]=f,t[e+1]=f>>>8,t[e+2]=f>>>16,t[e+3]=f>>>24},If=t=>$[t&255]|$[t>>>8&255]<<8|$[t>>>16&255]<<16|$[t>>>24]<<24;function Sf(t,e){Dt(t,void 0,\"aes key\"),Lr(t);let f=t.length,n=f>>>2,r=f+28;for(let o=0,i=0;o<n;o++,i+=4)e[o]=be(t,i);for(let o=n;o<r;o++){let i=e[o-1];o%n===0?i=If(Ur(i))^kr[o/n-1]:n>6&&(o&7)===4&&(i=If(i)),e[o]=e[o-n]^i}return r}function Ze(t,e,f,n,r){let o=r-4;t^=E[0],e^=E[1],f^=E[2],n^=E[3];let i=0,s=0,c=0,u=0;for(let l=4;l<o-4;l+=8)i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[l],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[l+1],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[l+2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[l+3],t=B[i&255]^O[s>>>8&255]^_[c>>>16&255]^A[u>>>24]^E[l+4],e=B[s&255]^O[c>>>8&255]^_[u>>>16&255]^A[i>>>24]^E[l+5],f=B[c&255]^O[u>>>8&255]^_[i>>>16&255]^A[s>>>24]^E[l+6],n=B[u&255]^O[i>>>8&255]^_[s>>>16&255]^A[c>>>24]^E[l+7];i=B[t&255]^O[e>>>8&255]^_[f>>>16&255]^A[n>>>24]^E[o-4],s=B[e&255]^O[f>>>8&255]^_[n>>>16&255]^A[t>>>24]^E[o-3],c=B[f&255]^O[n>>>8&255]^_[t>>>16&255]^A[e>>>24]^E[o-2],u=B[n&255]^O[t>>>8&255]^_[e>>>16&255]^A[f>>>24]^E[o-1],M[0]=($[i&255]|$[s>>>8&255]<<8|$[c>>>16&255]<<16|$[u>>>24]<<24)^E[o],M[1]=($[s&255]|$[c>>>8&255]<<8|$[u>>>16&255]<<16|$[i>>>24]<<24)^E[o+1],M[2]=($[c&255]|$[u>>>8&255]<<8|$[i>>>16&255]<<16|$[s>>>24]<<24)^E[o+2],M[3]=($[u&255]|$[i>>>8&255]<<8|$[s>>>16&255]<<16|$[c>>>24]<<24)^E[o+3]}function jr(t,e,f,n,r,o,i,s,c,u,l,h,a){let d=E[a],p=E[a+1],m=E[a+2],y=E[a+3],S=E[a+4],N=E[a+5],st=E[a+6],bt=E[a+7],Bt=E[a+8],vt=E[a+9],pt=E[a+10],Pt=E[a+11],Ot=E[a+12],ht=E[a+13],It=E[a+14],St=E[a+15],jt=E[a+16],Y=E[a+17],it=E[a+18],dt=E[a+19],_t=E[a+20],At=E[a+21],xt=E[a+22],Ft=E[a+23],Lt=E[a+24],R=E[a+25],w=E[a+26],x=E[a+27],g=E[a+28],b=E[a+29],T=E[a+30],I=E[a+31],v=E[12],L=E[13],H=E[14],X=E[15],K=E[16],F=E[17],ct=E[18],ft=E[19],ut=E[20],U=E[21],V=E[22],lt=E[23],yt=E[24],gt=E[25],Mt=E[26],Rt=E[27];for(;l<h;l+=4,o++){let rt=t^(s?B[o^i]:A[o^i]),j=e^B[rt&255],q=f^A[rt>>>24],et=n^_[rt>>>16&255],nt=r^O[rt>>>8&255],G=0,Q=0,J=0,tt=0;a>12&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^v,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^L,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^H,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^X,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^K,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^F,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^ct,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^ft,a>20&&(G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^ut,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^U,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^V,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^lt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^yt,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^gt,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^Mt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Rt)),G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^d,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^p,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^m,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^y,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^S,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^N,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^st,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^bt,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Bt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^vt,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^pt,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^Pt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^Ot,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^ht,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^It,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^St,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^jt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^Y,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^it,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^dt,j=B[G&255]^O[Q>>>8&255]^_[J>>>16&255]^A[tt>>>24]^_t,q=B[Q&255]^O[J>>>8&255]^_[tt>>>16&255]^A[G>>>24]^At,et=B[J&255]^O[tt>>>8&255]^_[G>>>16&255]^A[Q>>>24]^xt,nt=B[tt&255]^O[G>>>8&255]^_[Q>>>16&255]^A[J>>>24]^Ft,G=B[j&255]^O[q>>>8&255]^_[et>>>16&255]^A[nt>>>24]^Lt,Q=B[q&255]^O[et>>>8&255]^_[nt>>>16&255]^A[j>>>24]^R,J=B[et&255]^O[nt>>>8&255]^_[j>>>16&255]^A[q>>>24]^w,tt=B[nt&255]^O[j>>>8&255]^_[q>>>16&255]^A[et>>>24]^x,u[l]=c[l]^($[G&255]|$[Q>>>8&255]<<8|$[J>>>16&255]<<16|$[tt>>>24]<<24)^g,u[l+1]=c[l+1]^($[Q&255]|$[J>>>8&255]<<8|$[tt>>>16&255]<<16|$[G>>>24]<<24)^b,u[l+2]=c[l+2]^($[J&255]|$[tt>>>8&255]<<8|$[G>>>16&255]<<16|$[Q>>>24]<<24)^T,u[l+3]=c[l+3]^($[tt&255]|$[G>>>8&255]<<8|$[Q>>>16&255]<<16|$[J>>>24]<<24)^I}}function Lf(t,e,f,n,r,o,i,s,c,u){let l=(e?n:W(i))>>>0;if(u<=8){for(let Y=0;Y<u;Y+=4)if(e?n=l:i=W(l),Ze(n,r,o,i,t),c[Y]=s[Y]^M[0],c[Y+1]=s[Y+1]^M[1],c[Y+2]=s[Y+2]^M[2],c[Y+3]=s[Y+3]^M[3],l=l+1>>>0,!f&&!e&&l===0){let it=W(o)+1>>>0;if(o=W(it),it===0){let dt=W(r)+1>>>0;r=W(dt),dt===0&&(n=W(W(n)+1>>>0))}}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i;return}let h=E[0],a=E[1],d=E[2],p=E[3],m=E[4],y=E[5],S=E[6],N=E[7],st=E[8],bt=E[9],Bt=E[10],vt=E[11],pt=t-32,Pt=e?h&255:p>>>24,Ot,ht,It,St;if(e){let Y=r^a,it=o^d,dt=i^p;Ot=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^m,ht=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^y,It=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^S,St=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^N}else{let Y=n^h,it=r^a,dt=o^d;Ot=B[Y&255]^O[it>>>8&255]^_[dt>>>16&255]^m,ht=B[it&255]^O[dt>>>8&255]^A[Y>>>24]^y,It=B[dt&255]^_[Y>>>16&255]^A[it>>>24]^S,St=O[Y>>>8&255]^_[it>>>16&255]^A[dt>>>24]^N}let jt=0;for(;jt<u;){let Y=l&255,it=256-Y<<2,dt=jt+it<u?jt+it:u,_t,At,xt;if(e){let b=l^h;_t=ht^A[b>>>24],At=It^_[b>>>16&255],xt=St^O[b>>>8&255]}else{let b=W(l)^p;_t=ht^_[b>>>16&255],At=It^O[b>>>8&255],xt=St^B[b&255]}let Ft=O[_t>>>8&255]^_[At>>>16&255]^A[xt>>>24]^st,Lt=B[_t&255]^O[At>>>8&255]^_[xt>>>16&255]^bt,R=B[At&255]^O[xt>>>8&255]^A[_t>>>24]^Bt,w=B[xt&255]^_[_t>>>16&255]^A[At>>>24]^vt;jr(Ot,Ft,Lt,R,w,Y,Pt,e,s,c,jt,dt,pt);let x=dt-jt>>>2,g=l+x>>>0;if(!f&&!e&&g<l){let b=W(o)+1>>>0;if(o=W(b),b===0){let L=W(r)+1>>>0;r=W(L),L===0&&(n=W(W(n)+1>>>0))}let T=n^h,I=r^a,v=o^d;Ot=B[T&255]^O[I>>>8&255]^_[v>>>16&255]^m,ht=B[I&255]^O[v>>>8&255]^A[T>>>24]^y,It=B[v&255]^_[T>>>16&255]^A[I>>>24]^S,St=O[T>>>8&255]^_[I>>>16&255]^A[v>>>24]^N}l=g,jt=dt}e?n=l:i=W(l),M[0]=n,M[1]=r,M[2]=o,M[3]=i}var Uf=1073741824;function Nf(t,e,f,n,r,o,i,s,c){let u=s.length,l=u-u%An;if(l>0)if(mf&&((s.byteOffset|c.byteOffset)&3)===0){let h=0;for(;h<l;){let a=l-h>Uf?Uf:l-h,d=a>>>2,p=new Int32Array(s.buffer,s.byteOffset+h,d),m=new Int32Array(c.buffer,c.byteOffset+h,d);Lf(t,e,f,n,r,o,i,p,m,d),n=M[0],r=M[1],o=M[2],i=M[3],h+=a}}else try{let h=0;for(;h<l;){let a=l-h>4096?4096:l-h,d=a>>>2;for(let p=0,m=h;p<d;p++,m+=4)ge[p]=be(s,m);Lf(t,e,f,n,r,o,i,ge,ge,d),n=M[0],r=M[1],o=M[2],i=M[3];for(let p=0,m=h;p<d;p++,m+=4)we(c,m,ge[p]);h+=a}}finally{ge.fill(0)}if(l<u){Ze(n,r,o,i,t);try{we(ie,0,M[0]),we(ie,4,M[1]),we(ie,8,M[2]),we(ie,12,M[3]);for(let h=l,a=0;h<u;h++,a++)c[h]=s[h]^ie[a]}finally{ie.fill(0)}}M[0]=n,M[1]=r,M[2]=o,M[3]=i}function kf(t,e,f,n){let r=e*8,o=f*8,i=Math.floor(r/4294967296)|0,s=r|0,c=Math.floor(o/4294967296)|0,u=o|0;n?ze(t,c,u,i,s):ze(t,i,s,c,u)}var jf=Bf({blockSize:16,nonceLength:12,tagLength:16,withAAD:!0,varSizeNonce:!0},function(e,f,n,...r){if(bn(r,!0),f.length<8)throw new Error(\"aes/gcm: invalid nonce length\");let o=16,i=f.length===12;function s(c,u){let l=n?n.length:0;Ze(0,0,0,0,c);let h=i?u+l:u+l+f.length,a=_f(W(M[0]),W(M[1]),W(M[2]),W(M[3]),h),d,p,m,y;if(i)d=be(f,0),p=be(f,4),m=be(f,8),y=16777216;else{se(a,f,!1);let vt=f.length*8;ze(a,0,0,Math.floor(vt/4294967296)|0,vt|0);let pt=Tf();d=W(pt[0]),p=W(pt[1]),m=W(pt[2]),y=W(pt[3]),Rf()}Ze(d,p,m,y,c);let S=W(M[0]),N=W(M[1]),st=W(M[2]),bt=W(M[3]),Bt=W(W(y)+1>>>0);return{wipeLen:a,aadLen:l,j0:d,j1:p,j2:m,c3:Bt,tm0:S,tm1:N,tm2:st,tm3:bt}}return{encrypt(c){let u=c.length,l=0;try{let h=Sf(e,E),a=new Uint8Array(u+o),d=s(h,u);l=d.wipeLen;let p=a.subarray(0,u);return Nf(h,!1,!0,d.j0,d.j1,d.j2,d.c3,c,p),n&&d.aadLen&&se(l,n,!1),u&&se(l,p,!1),kf(l,d.aadLen,u,!1),mn(a,u,d.tm0,d.tm1,d.tm2,d.tm3,!1),a}finally{E.fill(0),M.fill(0),l&&En(l)}},decrypt(c){let u=c.subarray(0,-o),l=c.subarray(-o),h=u.length,a=0;try{let d=Sf(e,E),p=s(d,h);if(a=p.wipeLen,n&&p.aadLen&&se(a,n,!1),h&&se(a,u,!1),kf(a,p.aadLen,h,!1),mn(Bn,0,p.tm0,p.tm1,p.tm2,p.tm3,!1),!Ef(Bn,l))throw new Error(\"aes-gcm: invalid tag\");let m=new Uint8Array(h);return Nf(d,!1,!0,p.j0,p.j1,p.j2,p.c3,u,m),m}finally{E.fill(0),M.fill(0),Bn.fill(0),a&&En(a)}}}});return Pf(Hr);})();\n\n";
const FALLBACK_CFG = {
  protocol: 'dx150-edge-v1',
  origin: 'https://huangguoai.com',
  scopes: {public: 'public', dynamic: 'dynamic', playback: 'playback', user: 'user'},
  publicHeader: 'X-HG-Public-JSON',
  endpoints: {
    videos: '/api/videos', category: '/api/videos/category', ranks: '/api/ranks',
    topics: '/api/topics', tags: '/api/tags', tagVideos: '/api/videos/tag', search: '/api/search',
    login: '/api/account/loginByPassword', playbackSuffix: '/playback', legacyPlay: '/play'
  },
  categories: [
    {title: '短剧', value: 'ai-duanju'}, {title: '漫剧', value: 'ai-manju'},
    {title: 'AI魔改', value: 'ai-mogai'}, {title: 'AI换脸', value: 'ai-huanlian'},
    {title: '全部原创', value: 'original'}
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
      const cats = channels.filter(c => c && c.id && c.kind === 'video')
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
  const [topicsData, tagsData] = await Promise.all([
    pub(cfg.endpoints.topics + '?size=100'),
    pub(cfg.endpoints.tags)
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
  if (!topics.length && !tagGroups.length) throw new Error('catalog empty');
  memoryCatalog = {topics, tagGroups, fetchedAt: Date.now()};
  return memoryCatalog;
}

function renderWidget(cfg, workerOrigin, imgToken, catalog) {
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
  return MODULE_TEMPLATE
    .split('__HG_VERSION__').join(version)
    .split('__HG_SRC_VERSION__').join(cfg.srcVersion)
    .split('__HG_CATE_DEFAULT__').join(cateDefault)
    .split('__HG_CATEGORIES__').join(JSON.stringify(cfg.categories))
    .split('__HG_CFG_JSON__').join(cfgJson)
    .replace(/\{name: 'topic', title: '专题', type: 'enumeration', value: '', enumOptions: \[[\s\S]*?\]\}/,
      "{name: 'topic', title: '专题', type: 'enumeration', value: " +
        JSON.stringify(topicDefault) + ', enumOptions: ' + JSON.stringify(topicOptions) + '}')
    .replace(/{name: 'tag', title: '标签', type: 'enumeration', value: '', description: '[^']*', enumOptions: \[[\s\S]*?\]\}/,
      "{name: 'tag', title: '标签', type: 'enumeration', value: '', " +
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
  const body = renderWidget(cfg, url.origin, imgToken, catalog);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
  const etag = '"' + [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) + '"';
  const headers = {
    'Content-Type': 'application/javascript; charset=utf-8',
    'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
    'Access-Control-Allow-Origin': '*',
    ETag: etag,
    'x-hg-src-version': cfg.srcVersion,
    'x-hg-extraction-missing': missing.length ? missing.join(',') : 'none'
  };
  if (request.headers.get('If-None-Match') === etag) {
    return new Response(null, {status: 304, headers});
  }
  return new Response(body, {headers});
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
  const decryptOk = config ? await decryptSelfTest(config) : false;
  const formatBroken = missing.some(m => /Format(changed?)|source-fetch-failed/.test(m));
  const moduleState = !source ? 'fail' : (missing.length ? 'warn' : 'ok');
  const healthState = (moduleState === 'ok' && decryptOk &&
      config && config.source === 'dynamic' && !lastFetchError)
    ? 'ok' : ((source && decryptOk && !formatBroken) ? 'warn' : 'fail');
  return {config, source, cfg: ext.cfg, missing, catalog, decryptOk,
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
    row('提取缺失', st.missing.length ? st.missing.join(', ') : '无') +
    row('图片域名白名单', config ? config.hosts.join(', ') : '') +
    row('最近拉取错误', lastFetchError || '无') +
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
<title>黄果短剧 · Worker</title>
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
.status-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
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
        <div class="brand-name">黄果短剧<span>WORKER</span></div>
        <div class="brand-sub">动态模块 · 封面解密</div>
      </div>
    </div>
    <div class="live-pill"><i class="dot ${st.healthState}"></i>${escHtml(healthLabel)}</div>
  </header>

  <section class="hero">
    <div class="eyebrow">Cloudflare Worker</div>
    <h1>黄果短剧</h1>
    <p class="sub">动态模块 + 封面解密，源更新自动适配，无需重新部署。</p>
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
      ${statusCard('动态模块', st.moduleState, statusLabel(st.moduleState, '正常', '降级', '异常'), '源 ' + cfg.srcVersion)}
      ${statusCard('封面解密', decryptState, decryptText, config ? config.algorithm.label : '未加载配置')}
      ${statusCard('排查状态', st.healthState, healthText, 'GET /health')}
    </div>
  </section>

  <details class="panel">
    <summary><span>运行详情<span class="summary-sub">密钥、源与配置</span></span><span class="chev">›</span></summary>
    <div class="details-body">${details}</div>
  </details>

  <footer><span>黄果短剧 Worker</span><span>自动适配 · 无存储</span></footer>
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
            extractionMissing: ext.missing
          }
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
