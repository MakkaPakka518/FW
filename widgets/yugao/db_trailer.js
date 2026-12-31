var WidgetMetadata = {
  id: "douban.trailer.makka",
  title: "豆瓣预告",
  author: "𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖",
  version: "1.0.8",
  requiredVersion: "0.1.0",
  contentType: "video", continuousPlay: true, detailCacheDuration: 0,
  description: "豆瓣全部预告/片段/花絮进详情预告片位：热门电影、热门剧集、即将上映与全量搜索，正片资源不污染。",
  globalActions: [
    { id: "diagnose", title: "诊断预告链", functionName: "diagnose" }
  ],
  modules: [
    { id: "catalog", title: "豆瓣预告", functionName: "loadList", cacheDuration: 600, params: [
      { name: "channel", title: "分类", type: "enumeration", value: "hot_movie", enumOptions: [
        { title: "热门电影", value: "hot_movie" },
        { title: "热门剧集", value: "hot_tv" },
        { title: "即将上映", value: "coming" }
      ]},
      { name: "page", title: "页码", type: "page" }
    ]},
    { id: "loadResource", title: "豆瓣预告线路", functionName: "loadResource", type: "stream", cacheDuration: 0, params: [] }
  ],
  search: { id: "search", title: "搜索豆瓣预告", functionName: "search", params: [
    { name: "keyword", title: "关键词", type: "input" },
    { name: "page", title: "页码", type: "page" }
  ]}
};

var FRODO_BASE = "https://frodo.douban.com";
var FRODO_KEY = "0dad551ec0f84ed02907ff5c42e8ec70";
var FRODO_SECRET = "bf7dddc7c9cfe6f7";
var FRODO_UA = "api-client/1 com.douban.frodo/7.21.0(214) Android/29 product/blueline vendor/Google model/Pixel 3 rom/android network/wifi  platform/mobile nd/1";

function utf8Bytes(str) {
  var out = [], s = String(str);
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      var cp = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00);
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

function sha1Bytes(input) {
  var ml = input.length;
  var bytes = input.slice();
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  var bitLenHi = Math.floor(ml / 0x20000000);
  var bitLenLo = (ml << 3) >>> 0;
  bytes.push((bitLenHi >>> 24) & 0xff, (bitLenHi >>> 16) & 0xff, (bitLenHi >>> 8) & 0xff, bitLenHi & 0xff);
  bytes.push((bitLenLo >>> 24) & 0xff, (bitLenLo >>> 16) & 0xff, (bitLenLo >>> 8) & 0xff, bitLenLo & 0xff);
  var h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
  var w = new Array(80);
  function rol(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
  for (var b = 0; b < bytes.length; b += 64) {
    var i, t;
    for (i = 0; i < 16; i++) {
      w[i] = ((bytes[b + i * 4] << 24) | (bytes[b + i * 4 + 1] << 16) |
              (bytes[b + i * 4 + 2] << 8) | bytes[b + i * 4 + 3]) >>> 0;
    }
    for (i = 16; i < 80; i++) w[i] = rol((w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]) >>> 0, 1);
    var a = h0, bb = h1, c = h2, d = h3, e = h4;
    for (i = 0; i < 80; i++) {
      var f, k;
      if (i < 20) { f = ((bb & c) | ((~bb) & d)) >>> 0; k = 0x5A827999; }
      else if (i < 40) { f = (bb ^ c ^ d) >>> 0; k = 0x6ED9EBA1; }
      else if (i < 60) { f = ((bb & c) | (bb & d) | (c & d)) >>> 0; k = 0x8F1BBCDC; }
      else { f = (bb ^ c ^ d) >>> 0; k = 0xCA62C1D6; }
      t = (rol(a, 5) + f + e + k + w[i]) >>> 0;
      e = d; d = c; c = rol(bb, 30); bb = a; a = t;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + bb) >>> 0; h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
  }
  var out = [];
  [h0, h1, h2, h3, h4].forEach(function (h) {
    out.push((h >>> 24) & 0xff, (h >>> 16) & 0xff, (h >>> 8) & 0xff, h & 0xff);
  });
  return out;
}

function hmacSha1Bytes(keyBytes, msgBytes) {
  var key = keyBytes.length > 64 ? sha1Bytes(keyBytes) : keyBytes.slice();
  while (key.length < 64) key.push(0);
  var ipad = [], opad = [], i;
  for (i = 0; i < 64; i++) { ipad.push(key[i] ^ 0x36); opad.push(key[i] ^ 0x5c); }
  return sha1Bytes(opad.concat(sha1Bytes(ipad.concat(msgBytes))));
}

function base64Encode(bytes) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = "";
  for (var i = 0; i < bytes.length; i += 3) {
    var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += chars[a >> 2] + chars[((a & 3) << 4) | (b >> 4)] +
      (i + 1 < bytes.length ? chars[((b & 15) << 2) | (c >> 6)] : "=") +
      (i + 2 < bytes.length ? chars[c & 63] : "=");
  }
  return out;
}

function queryEscape(s) {
  return encodeURIComponent(String(s)).replace(/[!'()*]/g, function (ch) {
    return "%" + ch.charCodeAt(0).toString(16).toUpperCase();
  });
}

async function frodoGet(path, params, opts) {
  opts = opts || {};
  var ts = Math.floor(Date.now() / 1000);
  var raw = "GET&" + queryEscape(path) + "&" + ts;
  var sig = base64Encode(hmacSha1Bytes(utf8Bytes(FRODO_SECRET), utf8Bytes(raw)));
  var qs = [];
  params = params || {};
  Object.keys(params).forEach(function (k) {
    qs.push(queryEscape(k) + "=" + queryEscape(params[k]));
  });
  qs.push("apikey=" + FRODO_KEY, "_ts=" + ts, "_sig=" + queryEscape(sig));
  var r = await Widget.http.get(FRODO_BASE + path + "?" + qs.join("&"), {
    headers: opts.noUA ? { "Accept": "application/json" } : { "User-Agent": FRODO_UA, "Accept": "application/json", "Accept-Language": "zh-CN,zh;q=0.9" }
  });
  var data = r.data;
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch (e) { throw new Error("Frodo 返回非 JSON（" + data.length + " 字节）"); }
  }
  if (data && data.code) {
    throw new Error("Frodo 错误 code=" + data.code + " " + (data.msg || data.localized_message || ""));
  }
  return data || {};
}


function hostOf(url) {
  var m = /^https?:\/\/([^\/]+)/.exec(String(url || ""));
  return m ? m[1] : "";
}

var IMG_HEADERS = { "Referer": "https://movie.douban.com/" };

function picOf(t) {
  if (!t) return "";
  if (t.pic && (t.pic.large || t.pic.normal)) return t.pic.large || t.pic.normal;
  return t.cover_url || (t.cover && t.cover.url) || "";
}

function cachedTmdbId(type, doubanId) {
  try {
    var v = Widget.storage.get("tmdb:" + type + ":" + doubanId);
    return v ? String(v) : "";
  } catch (e) { return ""; }
}

function toItem(t, type) {
  type = type || t.type;
  var link = "douban-trailer:" + type + ":" + t.id;
  var rating = t.rating && Number(t.rating.value) > 0 ? Number(t.rating.value) : undefined;
  var tmdbId = cachedTmdbId(type, t.id);
  return {
    id: tmdbId || link, link: link, type: tmdbId ? "tmdb" : "url", title: t.title || "",
    posterPath: picOf(t), backdropPath: picOf(t),
    mediaType: type === "tv" ? "tv" : "movie",
    releaseDate: (t.release_date && /^\d{4}-\d{2}-\d{2}$/.test(t.release_date)) ? t.release_date : undefined,
    rating: rating,
    genreTitle: (t.genres || []).join(" "),
    subtitle: [t.year, type === "tv" ? "剧集" : "电影", t.episodes_info || ""].filter(Boolean).join(" · "),
    description: t.intro || t.comment || "",
    customHeaders: IMG_HEADERS
  };
}

async function loadList(params) {
  params = params || {};
  var page = Math.max(1, Number(params.page) || 1);
  var start = (page - 1) * 20;
  var ch = params.channel || "hot_movie";
  var data, items, type;
  if (ch === "hot_tv") {
    data = await frodoGet("/api/v2/subject_collection/tv_hot/items", { start: start, count: 20 });
    items = data.subject_collection_items || []; type = "tv";
  } else if (ch === "coming") {
    data = await frodoGet("/api/v2/movie/coming_soon", { start: start, count: 20 });
    items = data.subjects || []; type = "movie";
  } else {
    data = await frodoGet("/api/v2/movie/hot_gaia", { start: start, count: 20 });
    items = data.items || []; type = "movie";
  }
  return items.filter(function (t) { return t && t.id && t.title; })
    .map(function (t) { return toItem(t, t.type || type); });
}

async function searchSubjects(q, count) {
  var data = await frodoGet("/api/v2/search/subjects", { q: q, count: count || 20 });
  return (data.items || []).map(function (it) {
    var t = it.target || it;
    return { target: t, type: it.target_type || t.type || "" };
  }).filter(function (x) { return x.type === "movie" || x.type === "tv"; });
}

async function search(params) {
  var kw = String((params && params.keyword) || "").trim();
  if (!kw) return [];
  if ((Number(params.page) || 1) > 1) return [];
  var hits = await searchSubjects(kw, 20);
  return hits.map(function (x) { return toItem(x.target, x.type); });
}

var CN_NUM = { "一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10 };
function seasonOf(title) {
  var s = String(title || "");
  var m = /第\s*([0-9]+|[一二三四五六七八九十]+)\s*季/.exec(s) || /season\s*([0-9]+)/i.exec(s) || /\bS([0-9]{1,2})\b/i.exec(s);
  if (!m) return 0;
  return CN_NUM[m[1]] || Number(m[1]) || 0;
}
function baseTitle(title) {
  return String(title || "")
    .replace(/第\s*([0-9]+|[一二三四五六七八九十]+)\s*季/g, "")
    .replace(/season\s*[0-9]+/ig, "").replace(/\bpart\s*[0-9]+/ig, "")
    .replace(/\bS[0-9]{1,2}\b/g, "").replace(/\s+/g, " ")
    .replace(/[\s·:：\-—]+$/g, "").trim();
}
function normTitle(s) {
  return baseTitle(s).toLowerCase().replace(/[\s·:：\-—,，.。!！?？'"“”‘’()（）\[\]]/g, "");
}

async function matchSubject(title, year, mediaType, season, log) {
  log = log || function () {};
  var wantSeason = Number(season) || seasonOf(title);
  var q = baseTitle(title);
  var hits = await searchSubjects(q, 20);
  log("搜索「" + q + "」影视候选 " + hits.length + " 条");
  var best = null, bestScore = -1;
  hits.forEach(function (x) {
    var t = x.target, score = 0;
    var nt = normTitle(t.title), nq = normTitle(q);
    if (nt === nq) score += 40;
    else if (nt && nq && (nt.indexOf(nq) >= 0 || nq.indexOf(nt) >= 0)) score += 20;
    if (mediaType && x.type === mediaType) score += 25;
    var y = Number(t.year) || 0, wy = Number(year) || 0;
    if (wy && y === wy) score += 25;
    else if (wy && y && Math.abs(y - wy) === 1) score += 10;
    var cs = seasonOf(t.title);
    if (wantSeason > 1) score += (cs === wantSeason ? 20 : (cs === 0 ? -10 : -20));
    else if (wantSeason === 1) score += (cs === 0 || cs === 1 ? 10 : -20);
    log("   候选 " + x.type + " " + t.id + " " + t.title + " " + (t.year || "") + " 分=" + score);
    if (score > bestScore) { bestScore = score; best = { type: x.type, id: String(t.id), title: t.title, year: t.year, score: score }; }
  });
  if (!best || bestScore < 60) { log("未匹配（最高分 " + bestScore + "）"); return null; }
  log("匹配到 " + best.type + " " + best.id + " " + best.title + " " + best.year + " 分=" + bestScore);
  return best;
}

var PLACEHOLDER_COVER = "https://placehold.co/780x439/2a2a35/8a8a9a.jpg";

var GENRE_MAP = {28:"动作",12:"冒险",16:"动画",35:"喜剧",80:"犯罪",99:"纪录片",18:"剧情",
  10751:"家庭",14:"奇幻",36:"历史",27:"恐怖",10402:"音乐",9648:"悬疑",10749:"爱情",
  878:"科幻",10770:"电视电影",53:"惊悚",10752:"战争",37:"西部",10759:"动作冒险",
  10762:"儿童",10763:"新闻",10764:"真人秀",10765:"科幻奇幻",10766:"肥皂剧",10767:"脱口秀",10768:"战争政治"};
var COUNTRY_MAP = {"中国大陆":["CN"],"中国香港":["HK"],"中国台湾":["TW"],"中国":["CN","HK","TW"],
  "美国":["US"],"英国":["GB"],"韩国":["KR"],"日本":["JP"],"法国":["FR"],"德国":["DE"],
  "泰国":["TH"],"印度":["IN"],"加拿大":["CA"],"澳大利亚":["AU"],"西班牙":["ES"],"意大利":["IT"]};

function titleMatch(db, tm) {
  if (!db || !tm) return [false, false];
  if (db === tm) return [true, true];
  var shorter = db.length < tm.length ? db : tm;
  var longer = db.length < tm.length ? tm : db;
  return [shorter.length >= 4 && longer.indexOf(shorter) >= 0, false];
}

async function tmdbMatch(title, year, mediaType, subj, log) {
  log = log || function () {};
  var type = mediaType === "tv" ? "tv" : "movie";
  var season = seasonOf(title) || seasonOf(subj && subj.original_title);
  var queries = [];
  function addQ(t) { var q = baseTitle(t); if (q && queries.indexOf(q) < 0) queries.push(q); }
  if (subj && subj.original_title) addQ(subj.original_title);
  addQ(title);
  if (subj) (subj.aka || []).forEach(function (a) {
    if (a) addQ(String(a).split(" / ")[0].replace(/\(剧版\)/g, ""));
  });
  var extra = [];
  queries.forEach(function (q) {
    ["与", "之", "：", ":"].forEach(function (sep) {
      var i = q.indexOf(sep);
      if (i >= 2) extra.push(q.slice(0, i).trim());
    });
  });
  extra.forEach(addQ);
  var doubanGenres = (subj && subj.genres) || [];
  var region = "";
  var pd = subj && subj.pubdate;
  var m = /\(([^)]+)\)/.exec(Array.isArray(pd) ? (pd[0] || "") : String(pd || ""));
  if (m) region = m[1];
  var wantCodes = null, bestKey = "";
  Object.keys(COUNTRY_MAP).forEach(function (k) {
    if (region.indexOf(k) >= 0 && k.length > bestKey.length) { bestKey = k; wantCodes = COUNTRY_MAP[k]; }
  });
  var wy = Number(year) || 0;
  for (var qi = 0; qi < queries.length; qi++) {
    var q = queries[qi];
    try {
      var body = await Widget.tmdb.get("search/" + type, { params: { query: q, language: "zh-CN" } });
      var results = (body && body.results) || [];
      log("TMDB搜「" + q + "」" + type + (season ? "（剥第" + season + "季）" : "") + " 返回" + results.length + "条");
      var best = null;
      for (var i = 0; i < results.length; i++) {
        var r = results[i];
        var img = r.backdrop_path ? "https://image.tmdb.org/t/p/w780" + r.backdrop_path
          : (r.poster_path ? "https://image.tmdb.org/t/p/w780" + r.poster_path : "");
        if (!img) continue;
        var target = q.toLowerCase();
        var mn = titleMatch(target, String(r.name || r.title || "").toLowerCase());
        var mo = titleMatch(target, String(r.original_name || r.original_title || "").toLowerCase());
        if (!mn[0] && !mo[0]) continue;
        var exact = mn[1] || mo[1];
        var gids = r.genre_ids || [];
        if ((doubanGenres.indexOf("动画") >= 0 || doubanGenres.indexOf("动漫") >= 0) && gids.indexOf(16) < 0) continue;
        if (doubanGenres.indexOf("纪录片") >= 0 && gids.indexOf(99) < 0) continue;
        var origin = r.origin_country || [];
        if (wantCodes && origin.length && !origin.some(function (c) { return wantCodes.indexOf(c) >= 0; })) continue;
        var ry = Number(String(r.release_date || r.first_air_date || "").slice(0, 4)) || 0;
        var diff = (wy && ry) ? Math.abs(ry - wy) : null;
        if (!season && diff !== null && diff > 2) continue;
        var score = exact ? 2 : 1;
        if (diff === 0) score += 2; else if (diff === 1) score += 1;
        var overlap = 0;
        doubanGenres.forEach(function (g) {
          gids.forEach(function (gid) { if (GENRE_MAP[gid] === g) overlap++; });
        });
        score += Math.min(overlap, 2);
        if (wantCodes && origin.some(function (c) { return wantCodes.indexOf(c) >= 0; })) score += 1;
        var votes = r.vote_count || 0;
        if (!best || score > best.score || (score === best.score && votes > best.votes)) {
          best = { score: score, votes: votes, img: img, tmdbId: String(r.id),
            info: type + " " + r.id + "「" + (r.name || r.title || "") + "」年份" + (ry || "?") + " 分" + score };
        }
      }
      if (best && best.score >= 4) { log("TMDB 命中「" + q + "」" + best.info); return { cover: best.img, tmdbId: best.tmdbId }; }
      if (best) log("TMDB「" + q + "」最佳 " + best.info + " <4 不硬匹配，下一轮");
    } catch (e) { log("TMDB搜「" + q + "」失败：" + e.message); }
  }
  log("TMDB 未匹配，用中性占位图、保持 url 身份");
  return { cover: PLACEHOLDER_COVER, tmdbId: "" };
}

async function detailFor(type, id) {
  var subj = await frodoGet("/api/v2/" + type + "/" + id, {});
  var item = toItem(subj, type);
  item.description = subj.intro || item.description;
  item.genreTitle = (subj.genres || []).join(" ") || item.genreTitle;
  var match = await tmdbMatch(subj.title, subj.year, type, subj, detailFor._log);
  var cover = match.cover;
  if (match.tmdbId) {
    item.id = match.tmdbId;
    item.type = "tmdb";
    try { Widget.storage.set("tmdb:" + type + ":" + id, match.tmdbId); } catch (e) {}
  }
  try {
    var data = await frodoGet("/api/v2/" + type + "/" + id + "/trailers", { count: 30 });
    var list = (data.trailers || []).filter(function (x) { return x && x.video_url; });
    item.trailers = list.map(function (x) {
      var t = String(x.title || "").trim();
      return { coverUrl: cover, posterPath: cover, backdropPath: cover,
        image: cover, thumbnail: cover, url: x.video_url, videoUrl: x.video_url,
        title: t, name: t, subtitle: t, durationText: String(x.runtime || ""),
        customHeaders: IMG_HEADERS };
    });
    item.subtitle = list.length ? ("豆瓣预告 " + list.length + " 条") : "豆瓣暂无预告";
  } catch (e) {
    item.trailers = [];
    item.subtitle = "预告抓取失败：" + e.message;
  }
  return item;
}

async function loadDetail(link) {
  var m = /^douban-trailer:(movie|tv):(\d+)$/.exec(String(link || ""));
  if (!m) throw new Error("无法识别的详情链接：" + link);
  return detailFor(m[1], m[2]);
}

async function loadResource(params) {
  return [];
}

async function diagnose(params) {
  var lines = ["豆瓣预告 v1.0.7 自检（哈利·波特与魔法石 2026 剧版）"];
  var vec = base64Encode(hmacSha1Bytes(utf8Bytes(FRODO_SECRET),
    utf8Bytes("GET&" + queryEscape("/api/v2/search/subjects") + "&1700000000")));
  lines.push("签名自检 " + (vec === "iZk14bGC5J57ANFecTWN9gXUoiM=" ? "✅ 一致" : "❌ 实得 " + vec));
  try {
    var best = await matchSubject("哈利·波特与魔法石", "2026", "tv", 1, function (s) { lines.push(s); });
    if (best) {
      var det = await detailFor(best.type, best.id);
      lines.push("详情身份 id=" + det.id + " type=" + det.type + " mediaType=" + det.mediaType + " link=" + det.link);
      lines.push("详情 trailers=" + (det.trailers || []).length + " 条，封面域名 " +
        hostOf(det.trailers && det.trailers[0] ? det.trailers[0].coverUrl : "") + "，subtitle=" + det.subtitle);
    }
  } catch (e) { lines.push("❌ 全链失败：" + e.message); }
  try {
    var list = await loadList({ channel: "hot_movie", page: "1" });
    lines.push("热门电影片库 ✅ " + list.length + " 条，首条「" + (list[0] ? list[0].title : "") + "」");
  } catch (e) { lines.push("热门电影片库 ❌ " + e.message); }
  var samples = [["梦响年代", "tv", "36924132"], ["第二个信号", "tv", "34607563"], ["新聊斋", "tv", "36678425"], ["镀金时代 第四季", "tv", "37344496"]];
  for (var si = 0; si < samples.length; si++) {
    try {
      var logs = [];
      detailFor._log = function (x) { logs.push(x); };
      var dd = await detailFor(samples[si][1], samples[si][2]);
      detailFor._log = null;
      var subj2 = await frodoGet("/api/v2/" + samples[si][1] + "/" + samples[si][2], {});
      lines.push(samples[si][0] + " 原名「" + (subj2.original_title || "无") + "」" + (subj2.year || "") +
        " trailers=" + (dd.trailers || []).length + " 条，首条预告名「" +
        (dd.trailers && dd.trailers[0] ? dd.trailers[0].title : "") + "」，封面域名 " +
        hostOf(dd.trailers && dd.trailers[0] ? dd.trailers[0].coverUrl : "") +
        "（image.tmdb.org 可直达）；" + logs.join("；"));
    } catch (e) { detailFor._log = null; lines.push(samples[si][0] + " ❌ " + e.message); }
  }
  lines.push("待真机验证：从 Rex 全局 TMDB 详情聚合看预告是否合并、预告 mp4 播放");
  if (typeof Widget.alert === "function") {
    await Widget.alert({ title: "豆瓣预告诊断", message: lines.join("\n") });
  }
  return { message: lines.join("；") };
}
