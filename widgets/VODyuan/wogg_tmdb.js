WidgetMetadata = {
  id: 'wogg.makka', title: '玩偶哥哥', author: 'MakkaPakka', version: '1.0.0', requiredVersion: '0.1.0',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_White.png',
  description: '玩偶哥哥网盘资源：分类片库、搜索、详情选集；仅支持夸克网盘分享链接，登录后解析播放（原画直链 + 转码流）；支持按 TMDB 聚合到 Rex 详情页。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'quarkCookie', title: '夸克网盘 Cookie（整段，手动填写，可选）', type: 'input', value: '',
    description: '不扫码也可以用：浏览器登录 pan.quark.cn 后复制整段 Cookie 粘贴到这里。优先用模块操作里的“登录夸克网盘”扫码，扫码成功会自动保存，不用手填。'}],
  globalActions: [{id: 'loginQuark', title: '登录夸克网盘', functionName: 'loginQuark'}],
  modules: [{id: 'catalog', title: '玩偶哥哥片库', functionName: 'loadList', cacheDuration: 600, params: [
    {name: 'category', title: '分类', type: 'enumeration', value: '1', enumOptions: [
      {title: '全部', value: 'all'},
      {title: '电影', value: '1'},
      {title: '剧集', value: '2'},
      {title: '臻彩视界', value: '44'},
      {title: '动漫', value: '3'},
      {title: '综艺', value: '4'},
      {title: '短剧', value: '6'},
      {title: '音乐', value: '5'}
    ]},
    {name: 'page', title: '页码', type: 'page'}
  ]},
  {id: 'loadResource', title: '播放资源线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: []}],
  search: {id: 'search', title: '搜索资源', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 站点是 Forward/VOD 风格的 CMS（vodshow/vodsearch/voddetail），用 Widget.html.load（Cheerio）解析。
// 注意：本站有 Cloudflare 校验（标题变成 'Just a moment...' 时是验证页），
// Rex 里没有 Forward 那种“打开 Safari 过验证”的办法，触发验证时只能明确报错。
const SITE = 'https://www.wogg.net';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/604.1.14 (KHTML, like Gecko)';
const COOKIE_KEY = 'wogg.quark.cookie';
const SAVE_DIR_NAME = 'RexWogg';
const DETAIL_TTL = 5 * 60 * 1000, DETAIL_MAX = 30;
const detailCache = new Map();
const shareTokenCache = new Map();

// ---- 夸克网盘 ----
// 端点来源：CatVod 开源实现 QuarkApi.java（drive-pc.quark.cn/1/clouddrive，pr=ucpro&fr=pc）。
// 认证是整段浏览器 Cookie（必须含 __pus）；转码档位要不要会员见 getVip / QUARK_RESOLUTIONS。
// 播放要先把分享文件“转存”到自己网盘（模块专用 RexWogg 文件夹）再取直链/转码流，
// 转存完的临时文件下次播放前会清理，只动这个专用文件夹，不碰用户自己的文件。
const QUARK_API = 'https://drive-pc.quark.cn/1/clouddrive/';
const QUARK_PR = 'pr=ucpro&fr=pc';
const QUARK_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) quark-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch';
const QUARK_REFERER = 'https://pan.quark.cn/';
const QUARK_RESOLUTIONS = [
  {key: '4k', label: '4K', vip: true},
  {key: '2k', label: '2K', vip: true},
  {key: 'super', label: '1080P', vip: true},
  {key: 'high', label: '720P', vip: true},
  {key: 'normal', label: '480P', vip: false},
  {key: 'low', label: '360P', vip: false}
];

function clean(value) {
  return String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function http(value) { return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || '')); }
function pageOf(value) { return positive(value) ? Number(value) : 1; }
function absUrl(value) {
  const url = clean(value);
  if (!url) return '';
  if (url.startsWith('//')) return 'https:' + url;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return SITE + url;
  return SITE + '/' + url;
}
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
function sleep(ms) {
  if (typeof setTimeout === 'function') return new Promise(resolve => setTimeout(resolve, ms));
  return Promise.resolve();
}
function episodeNumber(label, index) {
  const match = /(?:第\s*)?(\d+)\s*(?:集|话|話|回|期)/.exec(String(label || '')) || /^(\d+)$/.exec(String(label || '')) ||
    /(?:EP|E)\s*(\d+)/i.exec(String(label || ''));
  return match ? Number(match[1]) : index;
}
// ---- 存储（同步 API 为主，兼容异步写法） ----
async function storeGet(key) {
  const storage = Widget.storage;
  if (!storage) return undefined;
  if (typeof storage.getItem === 'function') return await storage.getItem(key);
  if (typeof storage.get === 'function') return storage.get(key);
  return undefined;
}
function storeSetSync(key, value) {
  const storage = Widget.storage;
  if (!storage) return;
  if (typeof storage.setItem === 'function') { storage.setItem(key, value); return; }
  if (typeof storage.set === 'function') storage.set(key, value);
}
async function quarkCookie(params) {
  const saved = await storeGet(COOKIE_KEY);
  if (clean(saved)) return clean(saved);
  if (params && clean(params.quarkCookie)) return clean(params.quarkCookie);
  return '';
}
function requireQuarkCookie(cookie) {
  if (!cookie) throw Error('[玩偶哥哥] 请先登录夸克网盘：模块设置里点“登录夸克网盘”扫码，或在“夸克网盘 Cookie”里粘贴整段 Cookie');
  return cookie;
}

// ---- 站点抓取 ----
async function fetchHtml(url) {
  let response;
  try {
    response = await Widget.http.get(url, {headers: {'User-Agent': UA}});
  } catch (error) {
    const message = clean(error && error.message) || '';
    if (/HTTP 403|HTTP 503/.test(message)) {
      throw Error('[玩偶哥哥] 站点触发了 Cloudflare 验证（HTTP ' + (message.match(/HTTP (\d+)/) || [])[1] + '），请稍后重试');
    }
    throw Error('[玩偶哥哥] 站点请求失败：' + (message || '网络错误'));
  }
  const data = response && response.data;
  if (typeof data !== 'string' || !data) throw Error('[玩偶哥哥] 站点未返回页面');
  if (/<title>\s*Just a moment\.\.\./i.test(data)) {
    throw Error('[玩偶哥哥] 站点触发了 Cloudflare 验证，请稍后重试');
  }
  return data;
}
function parseListItems(html, mediaType) {
  const $ = Widget.html.load(html);
  const items = [];
  $('.module-item').each((_, e) => {
    const href = $(e).find('.module-item-pic a').attr('href') || '';
    const title = clean($(e).find('.module-item-pic img').attr('alt'));
    const cover = absUrl($(e).find('.module-item-pic img').attr('data-src') || $(e).find('.module-item-pic img').attr('src') || '');
    const text = clean($(e).find('.module-item-text').eq(0).text());
    const dq = clean($(e).find('.module-item-caption span').eq(2).text())
      .replace(/中国大陆|中国中国大陆/, '国产').replace('中国香港', '港剧').replace('中国台湾', '台剧');
    const remarks = (dq + ' ' + text).trim();
    const idMatch = /voddetail\/(\d+)\.html/.exec(href);
    if (!title || !idMatch) return;
    const vodId = idMatch[1];
    const link = 'wogg:detail:' + vodId;
    items.push({
      id: link, link, type: 'url', title, posterPath: cover, mediaType,
      description: remarks, durationText: remarks, genreTitle: dq || undefined
    });
  });
  return items;
}
function mediaTypeForCategory(category) {
  return ['1', '44', '5'].includes(String(category)) ? 'movie' : 'tv';
}
function listUrl(category, page) {
  if (String(category) === 'all') return SITE + '/';
  return SITE + '/vodshow/' + category + '--------' + page + '---.html';
}
async function loadList(params = {}) {
  try {
    const category = clean(params.category || '1');
    const page = pageOf(params.page);
    const html = await fetchHtml(listUrl(category, page));
    return parseListItems(html, mediaTypeForCategory(category));
  } catch (error) {
    throw Error(clean(error && error.message) || '[玩偶哥哥] 分类加载失败');
  }
}
async function search(params = {}) {
  const keyword = clean(params.keyword);
  if (!keyword) return [];
  try {
    const page = pageOf(params.page);
    const url = SITE + '/vodsearch/' + encodeURIComponent(keyword) + '----------' + page + '---.html';
    const html = await fetchHtml(url);
    const $ = Widget.html.load(html);
    const items = [];
    $('.module-search-item').each((_, e) => {
      const href = $(e).find('.video-serial').attr('href') || '';
      const title = clean($(e).find('.lazyload').attr('alt'));
      const cover = absUrl($(e).find('.lazyload').attr('data-src') || $(e).find('.lazyload').attr('src') || '');
      const remarks = clean($(e).find('.video-serial').text());
      const idMatch = /voddetail\/(\d+)\.html/.exec(href);
      if (!title || !idMatch) return;
      const link = 'wogg:detail:' + idMatch[1];
      items.push({id: link, link, type: 'url', title, posterPath: cover, mediaType: 'tv', description: remarks, durationText: remarks});
    });
    return items;
  } catch (error) {
    throw Error(clean(error && error.message) || '[玩偶哥哥] 搜索失败');
  }
}

// ---- 网盘链接识别：只认夸克，其余直接过滤 ----
// panShareUrl 是详情页 .module-row-title 里 p 的原文本，可能带提取码、多个链接、中文说明。
// 只保留 pan.quark.cn 的链接；阿里云盘（aliyundrive.com / alipan.com）、百度、123 等一律过滤。
function parseQuarkShare(text) {
  const match = /pan\.quark\.cn\/s\/([A-Za-z0-9]+)/.exec(String(text || ''));
  if (!match) return null;
  let pwd = '';
  const pwdMatch = /(?:提取码|密码|访问码|提取密碼)[:：\s]*([A-Za-z0-9]{4})/.exec(String(text || '')) ||
    /[\(（\[]\s*([A-Za-z0-9]{4})\s*[\)）\]]/.exec(String(text || ''));
  if (pwdMatch) pwd = pwdMatch[1];
  return {shareId: match[1], pwd};
}
function hasOtherDrive(text) {
  return /(?:aliyundrive\.com|alipan\.com|pan\.baidu\.com|123pan\.com|cloud\.189\.cn|drive\.uc\.cn|115\.com)/i.test(String(text || ''));
}
function parseDetailTracks(html) {
  const $ = Widget.html.load(html);
  const tracks = [];
  $('.module-row-title').each((_, e) => {
    const name = clean($(e).find('h4').text()).replace(/\s*-\s*玩偶哥哥\s*$/, '');
    const panText = clean($(e).find('p').text());
    if (!name && !panText) return;
    tracks.push({name: name || '默认线路', panText});
  });
  return tracks;
}
function detailTitle(html) {
  const $ = Widget.html.load(html);
  const title = clean($('title').text()).replace(/\s*[-_|]\s*玩偶哥哥.*$/i, '').replace(/玩偶哥哥/g, '').trim();
  if (title) return title;
  return clean($('h1').first().text()) || '玩偶哥哥影片';
}
function detailPoster(html) {
  const $ = Widget.html.load(html);
  for (const selector of ['.module-item-pic img', '.module-info-poster img', '.module-info-pic img', 'img[data-src]']) {
    const src = $(selector).first().attr('data-src') || $(selector).first().attr('src') || '';
    if (absUrl(src)) return absUrl(src);
  }
  return '';
}
function detailDescription(html) {
  const $ = Widget.html.load(html);
  for (const selector of ['.module-info-introduction', '.module-info-content', '.module-info-introduction p', '.vod-desc']) {
    const text = clean($(selector).first().text());
    if (text) return text;
  }
  return clean($('meta[name="description"]').attr('content') || '');
}
async function fetchDetail(id) {
  const cacheKey = 'detail:' + id;
  const now = Date.now(), hit = detailCache.get(cacheKey);
  if (hit && now - hit.at < DETAIL_TTL) return hit.data;
  if (detailCache.size >= DETAIL_MAX) detailCache.delete(detailCache.keys().next().value);
  const html = await fetchHtml(SITE + '/voddetail/' + id + '.html');
  const data = {html, tracks: parseDetailTracks(html), title: detailTitle(html), poster: detailPoster(html), description: detailDescription(html)};
  detailCache.set(cacheKey, {at: now, data});
  return data;
}
function quarkEpisodes(detail, vodId) {
  const episodes = [];
  let filteredOther = 0;
  detail.tracks.forEach((track, trackIndex) => {
    const share = parseQuarkShare(track.panText);
    if (!share) {
      if (hasOtherDrive(track.panText)) filteredOther++;
      return;
    }
    // 一条 p 文本里可能有多个夸克链接，都保留
    const allShares = [];
    const re = /pan\.quark\.cn\/s\/([A-Za-z0-9]+)/g;
    let m;
    while ((m = re.exec(track.panText))) allShares.push(m[1]);
    const unique = [...new Set(allShares)];
    unique.forEach((shareId, index) => {
      const suffix = unique.length > 1 ? ' (' + (index + 1) + ')' : '';
      const link = 'wogg:play:quark:' + shareId + ':' + encodeURIComponent(share.pwd || '');
      episodes.push({
        id: link, link, type: 'url', title: track.name + suffix,
        posterPath: detail.poster, mediaType: 'tv',
        episode: episodeNumber(track.name, episodes.length + 1),
        _shareId: shareId, _pwd: share.pwd || ''
      });
    });
  });
  return {episodes, filteredOther};
}
async function loadDetail(raw) {
  const value = typeof raw === 'string' ? raw : (raw && (raw.link || raw.id) ? (raw.link || raw.id) : '');
  const match = /^wogg:detail:(\d+)$/.exec(clean(value));
  if (!match) throw Error('[玩偶哥哥] 无法识别的详情链接');
  const vodId = match[1];
  try {
    const detail = await fetchDetail(vodId);
    const {episodes, filteredOther} = quarkEpisodes(detail, vodId);
    const multi = episodes.length > 1;
    const mediaType = multi ? 'tv' : (episodes.length === 1 && /集|话|話|回|期/.test(episodes[0].title) ? 'tv' : 'movie');
    const noQuarkNote = '仅支持夸克网盘链接，本片暂无夸克资源' + (filteredOther > 0 ? '（站内 ' + filteredOther + ' 条其他网盘链接已过滤）' : '') + '。';
    const item = {
      id: 'wogg:detail:' + vodId, link: 'wogg:detail:' + vodId, type: 'url',
      title: detail.title, posterPath: detail.poster, mediaType,
      description: episodes.length ? detail.description : (noQuarkNote + (detail.description ? '\n' + detail.description : '')),
      episodeItems: episodes.map(episode => ({
        id: episode.id, link: episode.link, type: 'url', title: episode.title,
        posterPath: detail.poster, mediaType, episode: episode.episode
      }))
    };
    return item;
  } catch (error) {
    throw Error(clean(error && error.message) || '[玩偶哥哥] 详情加载失败');
  }
}

// ---- 夸克 API ----
function quarkHeaders(cookie) {
  return {'User-Agent': QUARK_UA, Referer: QUARK_REFERER, 'Content-Type': 'application/json', Cookie: cookie};
}
async function quarkApi(method, path, body, cookie) {
  const url = QUARK_API + path;
  let response;
  try {
    response = method === 'GET'
      ? await Widget.http.get(url, {headers: quarkHeaders(cookie)})
      : await Widget.http.post(url, body || {}, {headers: quarkHeaders(cookie)});
  } catch (error) {
    throw Error('[玩偶哥哥] 夸克接口请求失败：' + (clean(error && error.message) || '网络错误'));
  }
  let data = response && response.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (error) { throw Error('[玩偶哥哥] 夸克接口未返回 JSON'); }
  }
  if (!data || typeof data !== 'object') throw Error('[玩偶哥哥] 夸克接口返回了无效数据');
  if (data.code !== undefined && data.code !== 0) {
    throw Error('[玩偶哥哥] 夸克接口错误：' + clean(data.message || data.msg || ('code ' + data.code)));
  }
  return {data, headers: (response && response.headers) || {}};
}
function getSetCookie(headers) {
  const parts = [];
  for (const key of Object.keys(headers || {})) {
    if (String(key).toLowerCase() !== 'set-cookie') continue;
    const value = headers[key];
    const list = Array.isArray(value) ? value : [value];
    for (const item of list) {
      const first = String(item || '').split(';')[0].trim();
      if (first) parts.push(first);
    }
  }
  return parts.join(';');
}
async function quarkShareToken(shareId, pwd, cookie) {
  const cached = shareTokenCache.get(shareId);
  if (cached && Date.now() - cached.at < DETAIL_TTL) return cached.stoken;
  const {data} = await quarkApi('POST', 'share/sharepage/token?' + QUARK_PR, {pwd_id: shareId, passcode: pwd || ''}, cookie);
  const stoken = data && data.data && data.data.stoken;
  if (!stoken) throw Error('[玩偶哥哥] 夸克分享链接已失效或提取码错误');
  if (shareTokenCache.size >= DETAIL_MAX) shareTokenCache.delete(shareTokenCache.keys().next().value);
  shareTokenCache.set(shareId, {at: Date.now(), stoken});
  return stoken;
}
async function quarkListShareFiles(shareId, stoken, folderId, cookie, out) {
  out = out || [];
  let page = 1;
  while (true) {
    const path = 'share/sharepage/detail?' + QUARK_PR + '&pwd_id=' + encodeURIComponent(shareId) +
      '&stoken=' + encodeURIComponent(stoken) + '&pdir_fid=' + encodeURIComponent(folderId || '0') +
      '&force=0&_page=' + page + '&_size=200&_sort=file_type:asc,file_name:desc';
    const {data} = await quarkApi('GET', path, null, cookie);
    const list = (data && data.data && data.data.list) || [];
    const total = (data && data.data && data.data.metadata && Number(data.data.metadata._total)) || list.length;
    for (const item of list) {
      if (item.dir) {
        await quarkListShareFiles(shareId, stoken, String(item.fid), cookie, out);
      } else if (item.file && item.obj_category === 'video') {
        if (Number(item.size || 0) < 5 * 1024 * 1024) continue;
        out.push({fid: String(item.fid), fileToken: String(item.file_token || item.fid_token || ''), name: clean(item.file_name), size: Number(item.size || 0)});
      }
    }
    if (page * 200 >= total || !list.length) break;
    page++;
  }
  return out;
}
let saveDirIdCache = '';
async function quarkEnsureSaveDir(cookie) {
  if (saveDirIdCache) return saveDirIdCache;
  const {data} = await quarkApi('GET', 'file/sort?' + QUARK_PR + '&pdir_fid=0&_page=1&_size=200&_sort=file_type:asc,updated_at:desc', null, cookie);
  const list = (data && data.data && data.data.list) || [];
  for (const item of list) {
    if (item.dir && clean(item.file_name) === SAVE_DIR_NAME) { saveDirIdCache = String(item.fid); return saveDirIdCache; }
  }
  const created = await quarkApi('POST', 'file?' + QUARK_PR, {pdir_fid: '0', file_name: SAVE_DIR_NAME, dir_path: '', dir_init_lock: 'false'}, cookie);
  const fid = created.data && created.data.data && created.data.data.fid;
  if (!fid) throw Error('[玩偶哥哥] 无法在夸克网盘创建转存文件夹');
  saveDirIdCache = String(fid);
  return saveDirIdCache;
}
async function quarkClearSaveDir(cookie, saveDirId) {
  const {data} = await quarkApi('GET', 'file/sort?' + QUARK_PR + '&pdir_fid=' + encodeURIComponent(saveDirId) + '&_page=1&_size=200&_sort=file_type:asc,updated_at:desc', null, cookie);
  const list = (data && data.data && data.data.list) || [];
  if (!list.length) return;
  const fids = list.map(item => String(item.fid));
  await quarkApi('POST', 'file/delete?' + QUARK_PR, {action_type: '2', filelist: JSON.stringify(fids), exclude_fids: ''}, cookie);
}
async function quarkSaveShareFile(shareId, stoken, file, cookie) {
  const saveDirId = await quarkEnsureSaveDir(cookie);
  await quarkClearSaveDir(cookie, saveDirId);
  const {data} = await quarkApi('POST', 'share/sharepage/save?' + QUARK_PR, {
    fid_list: [file.fid], fid_token_list: [file.fileToken || ''],
    to_pdir_fid: saveDirId, pwd_id: shareId, stoken, pdir_fid: '0', scene: 'link'
  }, cookie);
  const taskId = data && data.data && data.data.task_id;
  if (!taskId) throw Error('[玩偶哥哥] 夸克转存失败');
  for (let retry = 0; retry < 3; retry++) {
    await sleep(1000);
    const task = await quarkApi('GET', 'task?' + QUARK_PR + '&task_id=' + encodeURIComponent(taskId) + '&retry_index=' + retry, null, cookie);
    const topFids = task.data && task.data.data && task.data.data.save_as && task.data.data.save_as.save_as_top_fids;
    if (Array.isArray(topFids) && topFids.length) return String(topFids[0]);
  }
  throw Error('[玩偶哥哥] 夸克转存超时，请重试');
}
async function quarkDownloadUrl(savedFid, cookie) {
  const {data} = await quarkApi('POST', 'file/download?' + QUARK_PR + '&uc_param_str=', {fids: [savedFid]}, cookie);
  const list = (data && data.data) || [];
  const url = list[0] && list[0].download_url;
  return url ? String(url) : '';
}
async function quarkTranscodeList(savedFid, cookie) {
  const {data} = await quarkApi('POST', 'file/v2/play?' + QUARK_PR, {
    fid: savedFid, resolutions: 'normal,low,high,super,2k,4k', supports: 'fmp4,m3u8'
  }, cookie);
  return (data && data.data && data.data.video_list) || [];
}
let vipCache = null;
async function quarkIsVip(cookie) {
  if (vipCache !== null) return vipCache;
  try {
    const {data} = await quarkApi('GET', 'member?' + QUARK_PR + '&uc_param_str=&fetch_subscribe=true&_ch=home&fetch_identity=true', null, cookie);
    const memberType = (data && data.data && data.data.member_type) || '';
    vipCache = String(memberType).indexOf('VIP') >= 0;
  } catch (error) {
    vipCache = false;
  }
  return vipCache;
}
function selectVideoFile(files, params) {
  if (!files.length) return null;
  const want = positive(params.episode) ? Number(params.episode) : 0;
  if (!want) return files.slice().sort((a, b) => b.size - a.size)[0];
  const byNumber = files.find(file => episodeNumber(file.name, 0) === want);
  if (byNumber) return byNumber;
  const sorted = files.slice().sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  return sorted[want - 1] || sorted[0];
}
async function resolveQuarkShare(shareId, pwd, params) {
  const cookie = requireQuarkCookie(await quarkCookie(params));
  const stoken = await quarkShareToken(shareId, pwd, cookie);
  const files = await quarkListShareFiles(shareId, stoken, '0', cookie);
  if (!files.length) throw Error('[玩偶哥哥] 该夸克分享里没有可播放的视频文件');
  const file = selectVideoFile(files, params);
  if (!file) throw Error('[玩偶哥哥] 没有找到对应集数的视频文件');
  const savedFid = await quarkSaveShareFile(shareId, stoken, file, cookie);
  const isVip = await quarkIsVip(cookie);
  const headers = {'User-Agent': QUARK_UA, Referer: QUARK_REFERER, Cookie: cookie};
  const streams = [];
  const original = await quarkDownloadUrl(savedFid, cookie);
  if (original && http(original)) {
    streams.push({name: '原画 · 夸克', description: file.name + ' · 原画直链', url: original, customHeaders: headers, headers, playerType: 'app'});
  }
  let videoList = [];
  try { videoList = await quarkTranscodeList(savedFid, cookie); } catch (error) { videoList = []; }
  const seen = new Set();
  for (const entry of videoList) {
    const resolution = QUARK_RESOLUTIONS.find(item => item.key === String(entry.resolution || '').toLowerCase());
    if (!resolution) continue;
    if (resolution.vip && !isVip) continue;
    const url = entry.video_info && entry.video_info.url;
    if (!url || !http(url) || seen.has(url)) continue;
    seen.add(url);
    streams.push({name: resolution.label + ' · 夸克', description: file.name + ' · ' + resolution.label + ' · 夸克转码' + (isVip ? '' : '（非会员仅 480P/360P）'), url, customHeaders: headers, headers, playerType: 'app'});
  }
  if (!streams.length) throw Error('[玩偶哥哥] 夸克没有返回可播放的地址（可能需要会员或转码未完成），请重试');
  return streams;
}

// ---- TMDB 跨模块聚合（轻量版） ----
// 站点没有 TMDB ID。Rex 在任意 TMDB 详情页会带 tmdbId/type/season/episode 调 loadResource；
// 这里用 TMDB 元数据在玩偶哥哥站内搜同名条目，校验标题/季/年份，再按集解析夸克链接。
// 搜索结果不一定带年份，拿不到年份时不做年份校验，只校验标题和季。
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
async function matchVodByTmdb(params) {
  const tmdbId = positive(params.tmdbId) ? String(params.tmdbId) :
    (positive(params.id) && ['movie', 'tv'].includes(params.type) ? String(params.id) : '');
  if (!tmdbId) return null;
  const type = params.type === 'movie' ? 'movie' : 'tv';
  const season = type === 'tv' ? (positive(params.season) ? Number(params.season) : 1) : 0;
  let meta;
  try { meta = await tmdbMeta(tmdbId, type); } catch (error) { return null; }
  if (!meta) return null;
  const targetBase = baseTitle(meta.title || meta.original);
  const queries = [clean(params.seriesName), meta.title, meta.original].filter((value, index, all) => value && all.indexOf(value) === index);
  let best = null, bestScore = 0;
  for (const query of queries) {
    let html;
    try {
      html = await fetchHtml(SITE + '/vodsearch/' + encodeURIComponent(query) + '----------1---.html');
    } catch (error) { continue; }
    const $ = Widget.html.load(html);
    const rows = [];
    $('.module-search-item').each((_, e) => {
      const href = $(e).find('.video-serial').attr('href') || '';
      const title = clean($(e).find('.lazyload').attr('alt'));
      const remarks = clean($(e).find('.video-serial').text());
      const idMatch = /voddetail\/(\d+)\.html/.exec(href);
      if (!title || !idMatch) return;
      rows.push({vodId: idMatch[1], title, remarks});
    });
    for (const row of rows) {
      const score = titleScore(targetBase, baseTitle(row.title));
      if (score < 0.72) continue;
      if (type === 'tv' && seasonOf(row.title) !== season) continue;
      const yearMatch = /(19|20)\d{2}/.exec(row.remarks || '');
      const year = yearMatch ? Number(yearMatch[0]) : 0;
      if (meta.year && year && Math.abs(year - meta.year) > 1) continue;
      if (score > bestScore) { bestScore = score; best = row; }
    }
    if (best && bestScore >= 0.999) break;
  }
  return best;
}

// ---- 播放入口 ----
async function loadResource(arg = {}) {
  const value = typeof arg === 'string' ? arg : (arg && (arg.link != null ? arg.link : arg.id) ? (arg.link || arg.id) : '');
  const params = (arg && typeof arg === 'object') ? arg : {};
  try {
    // 1) 分集链接：wogg:play:quark:<shareId>:<pwd>
    const playMatch = /^wogg:play:quark:([^:]+):(.*)$/.exec(clean(value));
    if (playMatch) {
      return await resolveQuarkShare(playMatch[1], decodeURIComponent(playMatch[2] || ''), params);
    }
    // 2) 详情链接：wogg:detail:<id>，按 params.episode 选集，没指定就取第一条夸克分集
    const detailMatch = /^wogg:detail:(\d+)$/.exec(clean(value));
    if (detailMatch) {
      const detail = await fetchDetail(detailMatch[1]);
      const {episodes} = quarkEpisodes(detail, detailMatch[1]);
      if (!episodes.length) throw Error('[玩偶哥哥] 仅支持夸克网盘链接，本片暂无夸克资源');
      const want = positive(params.episode) ? Number(params.episode) : 0;
      const episode = (want && episodes.find(item => item.episode === want)) || episodes[0];
      return await resolveQuarkShare(episode._shareId, episode._pwd, params);
    }
    // 3) TMDB 详情页聚合：先在站内按 TMDB 匹配，再按集解析夸克链接
    const matched = await matchVodByTmdb(params);
    if (!matched) { console.log('[玩偶哥哥] TMDB 未匹配到资源', {tmdbId: params.tmdbId, type: params.type, season: params.season, episode: params.episode}); return []; }
    const detail = await fetchDetail(matched.vodId);
    const {episodes} = quarkEpisodes(detail, matched.vodId);
    if (!episodes.length) return [];
    const want = positive(params.episode) ? Number(params.episode) : 0;
    const episode = (want && episodes.find(item => item.episode === want)) || episodes[0];
    return await resolveQuarkShare(episode._shareId, episode._pwd, params);
  } catch (error) {
    throw Error(clean(error && error.message) || '[玩偶哥哥] 播放线路解析失败');
  }
}

// ---- 夸克扫码登录（WebView，0.1.0） ----
// 流程（照 CatVod QuarkApi 的扫码登录接口）：
//  1) 调 getTokenForQrcodeLogin 拿 token；
//  2) 把 token 拼成夸克扫码页地址，用公开二维码服务画成二维码，在 WebView 里打开，
//     用户用夸克 App 扫码，扫完关闭网页；
//  3) 轮询 getServiceTicketByQrcodeToken 拿 serviceTicket；
//  4) 调 pan.quark.cn/account/info 换 Cookie，写进 Widget.storage。
// 注意 Rex 的边界：App 不会回传网页 Cookie/DOM，所以不能只“打开 pan.quark.cn 让用户登录”
// 就拿到 Cookie——必须走上面这套“token → 扫码 → serviceTicket → 换 Cookie”的接口流程。
// 二维码图依赖公开服务 api.qrserver.com（goqr.me），它挂了的话扫码页会打不开，
// 兜底是手动在“夸克网盘 Cookie”里粘贴整段 Cookie。
async function loginQuark() {
  try {
    const requestId = uuid();
    const tokenRes = await Widget.http.get('https://uop.quark.cn/cas/ajax/getTokenForQrcodeLogin', {
      params: {client_id: '386', v: '1.2', request_id: requestId},
      headers: {'User-Agent': QUARK_UA}
    });
    let tokenData = tokenRes && tokenRes.data;
    if (typeof tokenData === 'string') { try { tokenData = JSON.parse(tokenData); } catch (error) { tokenData = null; } }
    const token = tokenData && tokenData.data && tokenData.data.members && tokenData.data.members.token;
    if (!token) throw Error('拿不到扫码 token，请重试');
    const qrContent = 'https://su.quark.cn/4_eMHBJ?uc_param_str=&token=' + token +
      '&client_id=532&uc_biz_str=S%3Acustom%7COPT%3ASAREA%400%7COPT%3AIMMERSIVE%401%7COPT%3ABACK_BTN_STYLE%400';
    const qrImage = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=' + encodeURIComponent(qrContent);
    await Widget.alert({title: '夸克扫码登录', message: '接下来会打开二维码，请用夸克 App 扫码，扫完后关闭网页，模块会自动完成登录。', confirmText: '打开二维码'});
    await Widget.openWebView({url: qrImage, title: '夸克扫码登录'});
    // 用户扫完关闭网页后开始轮询 serviceTicket（最多 60 秒）
    let serviceTicket = '';
    for (let attempt = 0; attempt < 20; attempt++) {
      await sleep(3000);
      let ticketRes;
      try {
        ticketRes = await Widget.http.get('https://uop.quark.cn/cas/ajax/getServiceTicketByQrcodeToken', {
          params: {client_id: '532', v: '1.2', request_id: uuid(), token},
          headers: {'User-Agent': QUARK_UA, Referer: QUARK_REFERER}
        });
      } catch (error) { continue; }
      let ticketData = ticketRes && ticketRes.data;
      if (typeof ticketData === 'string') { try { ticketData = JSON.parse(ticketData); } catch (error) { ticketData = null; } }
      if (ticketData && Number(ticketData.status) === 2000000 &&
          ticketData.data && ticketData.data.members && ticketData.data.members.service_ticket) {
        serviceTicket = ticketData.data.members.service_ticket;
        break;
      }
    }
    if (!serviceTicket) throw Error('未检测到扫码，请确认已用夸克 App 扫码后再试（扫码后请关闭网页）');
    const infoRes = await Widget.http.get('https://pan.quark.cn/account/info', {
      params: {st: serviceTicket, lw: 'scan'},
      headers: {'User-Agent': QUARK_UA, Referer: QUARK_REFERER}
    });
    let infoData = infoRes && infoRes.data;
    if (typeof infoData === 'string') { try { infoData = JSON.parse(infoData); } catch (error) { infoData = null; } }
    if (!infoData || infoData.success !== true) throw Error('换取登录态失败，请重试');
    const cookie = getSetCookie((infoRes && infoRes.headers) || {});
    if (!cookie || cookie.indexOf('__pus') < 0) throw Error('没拿到有效的夸克 Cookie，请重试或手动粘贴 Cookie');
    storeSetSync(COOKIE_KEY, cookie);
    vipCache = null;
    return {message: '夸克登录成功', refresh: true};
  } catch (error) {
    return {message: clean(error && error.message) || '[玩偶哥哥] 夸克登录失败'};
  }
}
