// 无名小站 jx.wmxz.online 资源模块（照 czzyplay 结构：片库+搜索+详情选集+TMDB聚合线路）
// 数据：/api/rankings 榜单片库；/api/resolve 按片名搜候选、选集拿分享页；分享页解析多条 m3u8 线路
WidgetMetadata = {
  id: 'wmxz.makka', title: '无名小站', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖', version: '2.0.4', requiredVersion: '0.1.0',
  contentType: 'video', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_wmxz.png',
  description: '无名小站高画质多线路：分类片库、搜索、详情选集与 HLS 播放；自动从分段码率识别画质并排序；支持按 TMDB 聚合到 Rex 详情页。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalActions: [{ id: 'status', title: '检查状态', functionName: 'checkStatus' }],
  modules: [
    { id: 'catalog', title: '资源片库', functionName: 'loadList', cacheDuration: 600, params: [
      { name: 'channel', title: '分类', type: 'enumeration', value: '电视剧', enumOptions: [
        { title: '电视剧', value: '电视剧' }, { title: '电影', value: '电影' },
        { title: '动漫', value: '动漫' }, { title: '综艺', value: '综艺' }, { title: '短剧', value: '短剧' }
      ]},
      { name: 'page', title: '页码', type: 'page' }
    ]},
    { id: 'loadResource', title: '播放资源线路', functionName: 'loadResource', type: 'stream', cacheDuration: 0, params: [] }
  ],
  search: { id: 'search', title: '搜索资源', functionName: 'search', params: [
    { name: 'keyword', title: '关键词', type: 'input' },
    { name: 'page', title: '页码', type: 'page' }
  ]}
};

var BASE = 'https://jx.wmxz.online';
var UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15';
var PAGE_SIZE = 30;

function enc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
function clean(s) { return String(s == null ? '' : s).trim(); }

async function getJson(url) {
  var r = await Widget.http.get(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Referer': BASE + '/' } });
  return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
}
function resolveApi(query) { return getJson(BASE + '/api/resolve?' + query); }

function itemOf(row, channel) {
  var link = 'wmxz:title:' + enc(row.title) + ':' + enc(row.year || '');
  return {
    id: link, link: link, type: 'url', title: clean(row.title),
    posterPath: row.src || row.posterUrl || '',
    mediaType: channel === '电影' ? 'movie' : 'tv',
    releaseDate: row.year ? row.year + '-01-01' : undefined,
    rating: Number(row.score_avg) > 0 ? Number(row.score_avg) : undefined,
    genreTitle: clean(row.category || row.categoryName),
    subtitle: clean(row.episode_count || row.remarks),
    description: clean(row.desc || row.blurb)
  };
}

async function loadList(params) {
  var channel = params.channel || '电视剧';
  var page = Math.max(1, Number(params.page) || 1);
  var data = await getJson(BASE + '/api/rankings?channel=' + enc(channel) + '&offset=' + ((page - 1) * PAGE_SIZE));
  return (data.items || []).map(function (row) { return itemOf(row, channel); });
}

async function search(params) {
  var keyword = clean(params.keyword);
  if (!keyword) return [];
  var res = await resolveApi('url=' + enc(keyword) + '&browse=1');
  return (res.candidates || []).map(function (c) {
    var link = 'wmxz:id:' + c.contentId + ':' + enc(c.title);
    return {
      id: link, link: link, type: 'url', title: clean(c.title),
      posterPath: c.posterUrl || '', mediaType: 'tv',
      releaseDate: c.releaseYear ? c.releaseYear + '-01-01' : undefined,
      genreTitle: clean(c.categoryName), subtitle: clean(c.remarks),
      description: clean(c.blurb)
    };
  });
}

function parseLink(link) {
  var s = String(link || '');
  var m = /^wmxz:id:([^:]+):(.*)$/.exec(s);
  if (m) return { contentId: m[1], title: decodeURIComponent(m[2]) };
  m = /^wmxz:title:([^:]*):(.*)$/.exec(s);
  if (m) return { title: decodeURIComponent(m[1]), year: decodeURIComponent(m[2]) };
  m = /^wmxz:play:([^:]+):(\d+):(.*)$/.exec(s);
  if (m) return { play: true, contentId: m[1], episode: Number(m[2]), title: decodeURIComponent(m[3]) };
  return null;
}

function norm(s) { return String(s || '').replace(/[\s:：·\-—_《》「」]/g, '').toLowerCase(); }

function pickCandidate(cands, title, year) {
  var nt = norm(title), best = null, bestScore = -1;
  (cands || []).forEach(function (c) {
    var score = 0, ct = norm(c.title);
    if (ct === nt) score += 100;
    else if (ct.indexOf(nt) >= 0 || nt.indexOf(ct) >= 0) score += 40;
    if (/解说|预告|花絮/.test(c.title || '') || /解说/.test(c.categoryName || '')) score -= 60;
    if (year && c.releaseYear && Math.abs(Number(c.releaseYear) - Number(year)) <= 1) score += 20;
    if (c.matches_source) score += 5;
    if (score > bestScore) { bestScore = score; best = c; }
  });
  return bestScore > 0 ? best : null;
}

async function findCandidate(title, year) {
  var res = await resolveApi('url=' + enc(title) + '&browse=1');
  return pickCandidate(res.candidates, title, year);
}

async function loadDetail(link) {
  var key = parseLink(link);
  if (!key || key.play) throw Error('[无名小站] 无法识别的详情链接');
  var cand = key.contentId ? { contentId: key.contentId, title: key.title } : await findCandidate(key.title, key.year);
  if (!cand) throw Error('[无名小站] 未找到片源：' + key.title);
  var res = await resolveApi('browse=1&content_id=' + enc(cand.contentId) + '&url=' + enc(key.title));
  var sel = res.selected || cand;
  var item = {
    id: 'wmxz:id:' + cand.contentId + ':' + enc(sel.title || key.title),
    link: 'wmxz:id:' + cand.contentId + ':' + enc(sel.title || key.title),
    type: 'url', title: clean(sel.title || key.title),
    posterPath: sel.posterUrl || '', mediaType: res.playable_movie ? 'movie' : 'tv',
    genreTitle: clean(sel.categoryName), subtitle: clean(sel.remarks),
    description: clean(sel.blurb)
  };
  var eps = res.episode_options || [];
  if (eps.length) {
    item.episodeItems = eps.map(function (e) {
      var l = 'wmxz:play:' + cand.contentId + ':' + e.episode + ':' + enc(key.title);
      return { id: l, link: l, type: 'url', title: e.label || ('第' + e.episode + '集'),
        posterPath: item.posterPath, mediaType: item.mediaType, episode: e.episode };
    });
  } else if (res.player_url) {
    var l2 = 'wmxz:play:' + cand.contentId + ':0:' + enc(key.title);
    item.episodeItems = [{ id: l2, link: l2, type: 'url', title: '正片', posterPath: item.posterPath, mediaType: 'movie' }];
  }
  return item;
}

async function streamsFor(contentId, episode, title) {
  var q = 'browse=1&content_id=' + enc(contentId);
  if (episode > 0) q += '&episode=' + episode;
  q += '&url=' + enc(title);
  var res = await resolveApi(q);
  if (!res.player_url) return [];
  var page = await Widget.http.get(res.player_url, { headers: { 'User-Agent': UA } });
  var html = typeof page.data === 'string' ? page.data : '';
  var lines = [], seen = {}, re = /https?:\/\/[^"'\s]+\/lines\/(line\d+)\.m3u8/g, m;
  while ((m = re.exec(html))) {
    if (seen[m[0]]) continue;
    if (m[1] !== 'line3') continue; // han 决定只留线路3
    seen[m[0]] = 1;
    lines.push({ name: m[1].replace('line', '线路'), url: m[0], kbps: 0,
      customHeaders: { 'User-Agent': UA, 'Referer': res.player_url } });
  }
  if (!lines.length) return []; // 不要智能线路：官网会一直加载八条线路，很慢
  for (var i = 0; i < lines.length; i++) {
    try {
      var pl = await Widget.http.get(lines[i].url, { headers: { 'User-Agent': UA, 'Referer': res.player_url } });
      var txt = typeof pl.data === 'string' ? pl.data : '';
      var seg = txt.match(/https?:\/\/[^\s"']+\.ts[^\s"']*/);
      var src = seg ? seg[0] : txt;
      var km = src.match(/\/(\d{3,5})k(?:_(\d{3,4}))?\//);
      if (km) lines[i].kbps = Number(km[1]);
      var resM = src.match(/_(\d{3,4})\//) || src.match(/\b(2160|1440|1080|720|480)p?\b/i);
      if (resM) lines[i].res = resM[1] + 'P';
      else if (lines[i].kbps >= 2500) lines[i].res = '1080P';
    } catch (e) {}
  }
  lines.sort(function (a, b) { return b.kbps - a.kbps; });
  lines.forEach(function (l) {
    var tag = l.res ? l.res + (l.kbps ? '·' + l.kbps + 'k' : '') : (l.kbps ? l.kbps + 'k' : '画质未知');
    l.name = '无名小站 ' + tag + ' ' + l.name;
    l.description = tag;
    delete l.kbps; delete l.res;
  });
  return lines;
}

async function loadResource(params) {
  params = params || {};
  var key = parseLink(params.link || params.id || '');
  if (key && key.contentId) {
    var ep = key.play ? key.episode : (Number(params.episode) || 0);
    return streamsFor(key.contentId, ep, key.title);
  }
  var title = params.seriesName || params.title || '';
  var season = Number(params.season) || 1;
  var episode = Number(params.episode) || 0;
  if (!title) return [];
  var keyword = season > 1 ? title + ' 第' + season + '季' : title;
  var cand = await findCandidate(keyword, params.year);
  if (!cand && season > 1) cand = await findCandidate(title, params.year);
  if (!cand) return [];
  return streamsFor(cand.contentId, episode, keyword);
}

async function checkStatus(params) {
  var lines = [];
  try {
    var list = await loadList({ channel: '电视剧', page: 1 });
    lines.push('✅ 片库正常（' + list.length + ' 条）');
    var cand = await findCandidate('唐朝诡事录', '2022');
    lines.push(cand ? '✅ 搜索匹配正常' : '❌ 搜索匹配失败');
    if (cand) {
      var streams = await streamsFor(cand.contentId, 1, '唐朝诡事录');
      lines.push(streams.length ? '✅ 线路正常（' + streams.length + ' 条，最高 ' + streams[0].description + '）' : '❌ 没解析出线路');
    }
  } catch (e) {
    lines.push('❌ 失败：' + e.message);
  }
  if (typeof Widget.alert === 'function') {
    await Widget.alert({ title: '无名小站 状态诊断', message: lines.join('\n') });
    return { message: lines.join('；') };
  }
  return { message: lines.join('\n') };
}
