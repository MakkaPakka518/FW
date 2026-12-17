/**
 * 弹幕示例模块
 * 给 module 指定 type 为 danmu 后，默认会携带以下参数：
 * tmdbId: TMDB ID，Optional
 * type: 类型，tv | movie
 * title: 搜索关键词
 * seriesName：剧名，Optional
 * episodeName：集名，Optional
 * airDate：播出日期，Optional
 * runtime：时长，Optional
 * premiereDate：首播日期，Optional
 * season: 季，电影时为空，Optional
 * episode: 集，电影时为空，Optional
 * link: 链接，Optional
 * videoUrl: 视频链接，Optional
 * commentId: 弹幕ID，Optional。在搜索到弹幕列表后实际加载时会携带
 * animeId: 动漫ID，Optional。在搜索到动漫列表后实际加载时会携带
 *
 */
WidgetMetadata = {
  id: "rex.danmu.makka",
  title: "弹幕",
  version: "1.0.6",
  requiredVersion: "0.0.2",
  description: "弹幕模块",
  author: "𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖",
  site: "https://t.me/MakkaPakkaOvO",
  iconurl: "https://assets.rexnow.tv/scripts/rex-icon.png",
  // Rex generated i18n: begin
  i18n: {
    "en": {
      "自定义弹幕": "Custom Danmu",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Rex danmu module supporting DanDanPlay and user-configured compatible services; with custom color, keyword blocking, search-result blocking, Traditional/Simplified conversion and count limit",
      "自定义服务器": "Custom Servers",
      "搜索弹幕": "Search Danmu",
      "获取详情": "Get Details",
      "获取弹幕": "Get Danmu"
    },
    "zh-Hant": {
      "自定义弹幕": "自訂彈幕",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Rex 彈幕模組，支援彈彈play及使用者設定的相容彈幕服務；支援自訂顏色、彈幕屏蔽詞、搜尋結果屏蔽、繁簡轉換、數量上限",
      "自定义服务器": "自訂伺服器",
      "搜索弹幕": "搜尋彈幕",
      "获取详情": "取得詳情",
      "获取弹幕": "取得彈幕"
    },
    "ja": {
      "自定义弹幕": "カスタムコメント",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "DanDanPlayとユーザー設定の互換サービスに対応するRexコメントモジュール；カスタムカラー、キーワードブロック、検索結果ブロック、簡繁変換、件数上限に対応",
      "自定义服务器": "カスタムサーバー",
      "搜索弹幕": "コメントを検索",
      "获取详情": "詳細を取得",
      "获取弹幕": "コメントを取得"
    },
    "ko": {
      "自定义弹幕": "사용자 지정 댓글",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "DanDanPlay 및 사용자 설정 호환 서비스를 지원하는 Rex 댓글 모듈；사용자 지정 색상, 키워드 차단, 검색 결과 차단, 간체/번체 변환, 개수 제한 지원",
      "自定义服务器": "사용자 지정 서버",
      "搜索弹幕": "댓글 검색",
      "获取详情": "상세 정보 가져오기",
      "获取弹幕": "댓글 가져오기"
    },
    "es": {
      "自定义弹幕": "Danmu personalizado",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Módulo danmu de Rex compatible con DanDanPlay y servicios configurados por el usuario; admite color personalizado, bloqueo de palabras, bloqueo de resultados, conversión entre chino simplificado/tradicional y límite de cantidad",
      "自定义服务器": "Servidores personalizados",
      "搜索弹幕": "Buscar danmu",
      "获取详情": "Obtener detalles",
      "获取弹幕": "Obtener danmu"
    },
    "fr": {
      "自定义弹幕": "Danmu personnalisé",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Module danmu Rex compatible avec DanDanPlay et les services configurés par l'utilisateur ; couleurs personnalisées, blocage de mots, blocage des résultats, conversion simplifié/traditionnel et limite de quantité",
      "自定义服务器": "Serveurs personnalisés",
      "搜索弹幕": "Rechercher des danmu",
      "获取详情": "Obtenir les détails",
      "获取弹幕": "Obtenir les danmu"
    },
    "pt-BR": {
      "自定义弹幕": "Danmu personalizado",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Módulo danmu do Rex compatível com DanDanPlay e serviços configurados pelo usuário; cores personalizadas, bloqueio de palavras, bloqueio de resultados, conversão simplificado/tradicional e limite de quantidade",
      "自定义服务器": "Servidores personalizados",
      "搜索弹幕": "Buscar danmu",
      "获取详情": "Obter detalhes",
      "获取弹幕": "Obter danmu"
    },
    "ru": {
      "自定义弹幕": "Настраиваемые комментарии",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "Модуль комментариев Rex с поддержкой DanDanPlay и совместимых пользовательских сервисов; пользовательские цвета, блокировка слов, блокировка результатов поиска, конвертация упрощённый/традиционный и лимит количества",
      "自定义服务器": "Пользовательские серверы",
      "搜索弹幕": "Поиск комментариев",
      "获取详情": "Получить сведения",
      "获取弹幕": "Получить комментарии"
    },
    "ar": {
      "自定义弹幕": "تعليقات Danmu مخصصة",
      "Rex 弹幕模块，支持弹弹play及用户配置的兼容弹幕服务；支持自定义颜色、弹幕屏蔽词、搜索结果屏蔽、繁简转换、数量上限": "وحدة Danmu من Rex تدعم DanDanPlay والخدمات المتوافقة التي يضبطها المستخدم؛ ألوان مخصصة، حظر الكلمات، حظر نتائج البحث، تحويل المبسّط/التقليدي وحد أقصى للعدد",
      "自定义服务器": "خوادم مخصصة",
      "搜索弹幕": "البحث عن Danmu",
      "获取详情": "جلب التفاصيل",
      "获取弹幕": "جلب Danmu"
    }
  },
  // Rex generated i18n: end
  globalParams: [
    {
      name: "server",
      title: "自定义服务器",
      type: "input",
      placeholders: [
        {
          title: "弹弹play",
          value: "https://api.dandanplay.net",
        },
      ],
    },
    {
      name: "convertMode",
      title: "弹幕转换",
      type: "enumeration",
      value: "none",
      enumOptions: [
        { title: "保持原样", value: "none" },
        { title: "转简体 (繁->简)", value: "t2s" },
        { title: "转繁体 (简->繁)", value: "s2t" },
      ],
    },
    {
      name: "colorMode",
      title: "弹幕颜色",
      type: "enumeration",
      value: "none",
      enumOptions: [
        { title: "保持原样", value: "none" },
        { title: "全部纯白", value: "white" },
        { title: "部分彩色 (50%彩色)", value: "partial" },
        { title: "完全彩色 (100%彩色)", value: "all" },
      ],
    },
    {
      name: "blockKeywords",
      title: "弹幕内容屏蔽词 (逗号分隔)",
      type: "input",
      value: "",
      description: "屏蔽不想看到的弹幕内容，如: 广告,求片",
    },
    {
      name: "searchBlockKeywords",
      title: "搜索结果屏蔽词 (逗号分隔)",
      type: "input",
      value: "",
      description: "屏蔽不想看到的搜索结果，如: 动态漫,电视剧,漫画",
    },
    {
      name: "maxCount",
      title: "弹幕数量上限",
      type: "input",
      value: "0",
      description: "填0或留空不限制。超出则随机剔除并按时序排序",
    },
  ],
  modules: [
    {
      //id需固定为searchDanmu
      id: "searchDanmu",
      title: "搜索弹幕",
      functionName: "searchDanmu",
      type: "danmu",
      params: [],
    },
    {
      //id需固定为getDetail
      id: "getDetail",
      title: "获取详情",
      functionName: "getDetailById",
      type: "danmu",
      params: [],
    },
    {
      //id需固定为getComments
      id: "getComments",
      title: "获取弹幕",
      functionName: "getCommentsById",
      type: "danmu",
      params: [],
    },
    {
      id: "getCommentsWithSegmentTime",
      title: "获取弹幕",
      functionName: "getCommentsWithSegmentTime",
      type: "danmu",
      params: [],
    },
  ],
};

const DEFAULT_DANMU_SERVER = "https://api.dandanplay.net";
const DANMU_SERVER_ID_SEPARATOR = "__REX_DANMU_SERVER__";
const DANMU_SOURCE_BATCH_SIZE = 5;
const DANMU_SEARCH_RESULT_LIMIT = 5;

function normalizeDanmuServer(server) {
  return String(server || "").trim().replace(/\/+$/, "");
}

function getDanmuSourceTitle(server) {
  try {
    return new URL(server).host || server;
  } catch (error) {
    return server;
  }
}

function looksLikeServerAddress(value) {
  return /^(https?:\/\/|localhost\b|127\.0\.0\.1\b)/i.test(value);
}

function makeDanmuSource(title, server, explicitTitle) {
  const normalizedServer = normalizeDanmuServer(server);
  const normalizedTitle = String(title || "").trim();
  return {
    title: normalizedTitle || getDanmuSourceTitle(normalizedServer),
    server: normalizedServer,
    explicitTitle: Boolean(explicitTitle && normalizedTitle),
  };
}

function parseDanmuSourceLine(line) {
  const separatorMatch = line.match(/[，,]/);
  if (!separatorMatch) {
    return makeDanmuSource("", line, false);
  }

  const separatorIndex = separatorMatch.index;
  const title = line.slice(0, separatorIndex).trim();
  const server = line.slice(separatorIndex + separatorMatch[0].length).trim();

  if (!server && looksLikeServerAddress(title)) {
    return makeDanmuSource("", title, false);
  }

  return makeDanmuSource(title, server, true);
}

function getDanmuSources(server) {
  const serverValue = Array.isArray(server) ? server.join("\n") : server;
  const rawValue = String(serverValue || "").trim();

  if (!rawValue) {
    return [makeDanmuSource("弹弹play", DEFAULT_DANMU_SERVER, true)];
  }

  const lines = rawValue.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 1) {
    const commaParts = lines[0].split(/[，,]/).map((item) => item.trim()).filter(Boolean);
    if (commaParts.length > 1 && commaParts.every(looksLikeServerAddress)) {
      return dedupeDanmuSources(commaParts.map((item) => makeDanmuSource("", item, false)));
    }
  }

  return dedupeDanmuSources(lines.map(parseDanmuSourceLine).filter((source) => source.server));
}

function dedupeDanmuSources(sources) {
  const sourceMap = new Map();
  for (const source of sources) {
    if (!sourceMap.has(source.server)) {
      sourceMap.set(source.server, source);
    }
  }
  return Array.from(sourceMap.values());
}

function bindDanmuServerId(id, source, shouldBind) {
  if (!shouldBind || id === undefined || id === null) {
    return id;
  }
  const payload = JSON.stringify({
    title: source.title,
    server: source.server,
  });
  return `${encodeURIComponent(payload)}${DANMU_SERVER_ID_SEPARATOR}${id}`;
}

function parseDanmuServerId(id) {
  if (typeof id !== "string") {
    return { id, source: null };
  }

  const separatorIndex = id.indexOf(DANMU_SERVER_ID_SEPARATOR);
  if (separatorIndex === -1) {
    return { id, source: null };
  }

  const encodedSource = id.slice(0, separatorIndex);
  const rawId = id.slice(separatorIndex + DANMU_SERVER_ID_SEPARATOR.length);
  const decodedSource = decodeURIComponent(encodedSource);
  try {
    const source = JSON.parse(decodedSource);
    if (source && source.server) {
      return {
        id: rawId,
        source: makeDanmuSource(source.title, source.server, true),
      };
    }
  } catch (error) {
    // 兼容旧版只绑定 server 地址的 ID。
  }

  return {
    id: rawId,
    source: makeDanmuSource("", decodedSource, false),
  };
}

function getDanmuRequestSources(server, boundSource) {
  return boundSource ? [boundSource] : getDanmuSources(server);
}

function shouldBindDanmuSource(sources, boundSource) {
  return sources.length > 1 || Boolean(boundSource) || shouldShowDanmuSource(sources);
}

function shouldShowDanmuSource(sources) {
  return sources.some((source) => source.explicitTitle);
}

function appendDanmuSourceTitle(title, source, shouldAppend) {
  if (!shouldAppend) {
    return title;
  }
  return `${title} - ${source.title}`;
}

// ==========================================
// 弹幕过滤 / 转换 / 数量 / 颜色（来自参考模块功能）
// ==========================================

function parseBlockedKeywords(raw) {
  return String(raw || "").split(/[,，]/).map((k) => k.trim()).filter(Boolean);
}

function isTitleBlocked(title, blockedList) {
  if (!blockedList.length || !title) return false;
  return blockedList.some((k) => String(title).includes(k));
}

// ---- 繁简转换（opencc 词表，缓存到 storage） ----
const DICT_URL_S2T = "https://cdn.jsdelivr.net/npm/opencc-data@1.0.3/data/STCharacters.txt";
const DICT_URL_T2S = "https://cdn.jsdelivr.net/npm/opencc-data@1.0.3/data/TSCharacters.txt";
let MEM_DICT = null;
let MEM_DICT_MODE = null;

async function initDict(mode) {
  if (!mode || mode === "none") return;
  if (MEM_DICT && MEM_DICT_MODE === mode) return;
  MEM_DICT = null;
  MEM_DICT_MODE = mode;
  const key = `dict_${mode}`;
  let local = await Widget.storage.get(key);
  if (!local) {
    try {
      const res = await Widget.http.get(mode === "s2t" ? DICT_URL_S2T : DICT_URL_T2S);
      let text = res.data || res;
      if (typeof text === "string" && text.length > 100) {
        const map = {};
        text.split("\n").forEach((line) => {
          const parts = line.split(/\s+/);
          if (parts.length >= 2) map[parts[0]] = parts[1];
        });
        await Widget.storage.set(key, JSON.stringify(map));
        MEM_DICT = map;
        MEM_DICT_MODE = mode;
      }
    } catch (error) {
      console.error("加载转换词表失败:", error);
    }
  } else {
    try {
      MEM_DICT = JSON.parse(local);
      MEM_DICT_MODE = mode;
    } catch (error) {
      // 缓存损坏时忽略，下次重新下载
    }
  }
}

function convertText(text) {
  if (!text || !MEM_DICT) return text;
  let result = "";
  for (const char of text) {
    result += MEM_DICT[char] || char;
  }
  return result;
}

// 对弹幕列表依次应用：繁简转换 → 内容屏蔽 → 数量上限 → 颜色重写
function processDanmuComments(list, options) {
  const { convertMode, blockKeywords, colorMode, maxCount, applyLimit } = options;
  if (!Array.isArray(list)) return list;
  // 拷贝后再处理，避免污染分片/整集缓存（改参数后仍是旧效果）
  list = list.map((c) => ({ ...c }));

  if (convertMode !== "none" && MEM_DICT) {
    list.forEach((c) => {
      if (c.m) c.m = convertText(c.m);
      if (c.message) c.message = convertText(c.message);
    });
  }

  const blockedList = parseBlockedKeywords(blockKeywords);
  if (blockedList.length > 0) {
    list = list.filter((c) => {
      const msg = c.m || c.message || "";
      return !blockedList.some((k) => msg.includes(k));
    });
  }

  const limit = parseInt(maxCount, 10);
  // maxCount 是整集语义：分片逐片返回时不套用，避免每 30 秒都剔到上限
  if (applyLimit !== false && !Number.isNaN(limit) && limit > 0 && list.length > limit) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    list = list.slice(0, limit);
    list.sort((a, b) => {
      const timeA = a.p ? parseFloat(String(a.p).split(",")[0]) || 0 : 0;
      const timeB = b.p ? parseFloat(String(b.p).split(",")[0]) || 0 : 0;
      return timeA - timeB;
    });
  }

  if (colorMode && colorMode !== "none") {
    const COLORS = [16711680, 16776960, 16752384, 16738740, 13445375, 11730943, 11730790];
    const COLOR_WHITE = "16777215";
    list.forEach((c) => {
      if (!c.p) return;
      const parts = String(c.p).split(",");
      if (parts.length < 3) return;
      const colorIndex = parts.length >= 8 ? 3 : 2;
      let targetColor = COLOR_WHITE;
      if (colorMode === "white") {
        targetColor = COLOR_WHITE;
      } else if (colorMode === "partial") {
        targetColor = Math.random() < 0.5 ? String(COLORS[Math.floor(Math.random() * COLORS.length)]) : COLOR_WHITE;
      } else if (colorMode === "all") {
        targetColor = String(COLORS[Math.floor(Math.random() * COLORS.length)]);
      }
      parts[colorIndex] = targetColor;
      c.p = parts.join(",");
    });
  }

  return list;
}

// 从番剧标题提取季号，兼容多种命名：
//   "剑来 第二季"→2、"【tencent】剑来_02"→2、"剑来2"→2、"剑来 S2"→2
// 优先匹配"第X季/部"，并把季号限制在 1-2 位，避免把年份(2025)误判为季号

function scoreDanmuSearchAnime(anime, params, index) {
  const animeTitle = cleanAnimeTitle(anime && anime.animeTitle);
  const queryTitle = cleanAnimeTitle(params.seriesName || params.title);
  let score = 500 - index;
  if (params.type === "movie") {
    // 电影按标题键分层：完全相同 > 包含片名（续集、同名前缀、只差分隔符的同一部） > 不命中；
    // 完全命中压过返回顺序（结果可能有几十条）。单集兜底只收完全命中，再整体排在完全命中的电影类型之后。
    const animeKey = danmuTitleKey(anime && anime.animeTitle);
    const queryKey = danmuTitleKey(params.seriesName || params.title, true);
    if (queryKey && animeKey === queryKey) {
      score += 1000;
    } else if ((queryTitle && animeTitle.includes(queryTitle)) || (queryKey && animeKey.includes(queryKey))) {
      score += 120;
    }
    if (!isDanmuMovieType(anime && anime.type)) {
      score -= 400;
    }
  } else if (queryTitle && animeTitle.includes(queryTitle)) {
    score += 120;
  }
  const seasonNum = Number(params.season);
  if (!Number.isNaN(seasonNum) && seasonNum > 0) {
    const animeSeason = extractSeasonNumber(animeTitle);
    if (animeSeason === seasonNum) {
      score += 160;
    } else if (animeSeason !== null) {
      score -= 160;
    }
  }
  return score;
}

function rankedDanmuCandidates(candidates) {
  const seen = new Set();
  return candidates
    .sort((left, right) => right.score - left.score)
    .filter(({ anime }) => {
      const id = anime.animeId === undefined || anime.animeId === null ? anime.animeTitle : String(anime.animeId);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, DANMU_SEARCH_RESULT_LIMIT)
    .map(({ anime }) => anime);
}

function getDanmuHeaders() {
  return {
    // "X-AppId": "",
    // "X-AppSecret": "",
    "Content-Type": "application/json",
    "User-Agent": "RexWidgets/1.0.0",
  };
}

async function mapDanmuSourcesInBatches(sources, batchSize, task) {
  const results = [];
  for (let index = 0; index < sources.length; index += batchSize) {
    const batch = sources.slice(index, index + batchSize);
    const batchResults = await Promise.all(batch.map(task));
    results.push(...batchResults);
  }
  return results;
}

// 从番剧标题提取季号，兼容多种命名：
//   "剑来 第二季"→2、"【tencent】剑来_02"→2、"剑来2"→2、"剑来 S2"→2
// 优先匹配"第X季/部"，并把季号限制在 1-2 位，避免把年份(2025)误判为季号
function extractSeasonNumber(animeTitle) {
  const title = String(animeTitle || "");
  let m = title.match(/第\s*([0-9一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾]+)\s*[季部]/);
  if (m) {
    const n = convertChineseNumber(m[1]);
    if (n > 0) return n;
  }
  m = title.match(/(?:_|\bS|\bSeason\s+)(\d{1,2})\b/i);
  if (m) return Number(m[1]);
  m = title.match(/[^\d](\d{1,2})$/);
  if (m) return Number(m[1]);
  return null;
}

function isDanmuMovieType(type) {
  const animeType = (type || "").toLowerCase();
  return ["movie", "电影", "奇幻片", "剧场版"].includes(animeType)
    // danmu_api 另有「动画电影」「华语电影」等（#30690），弹弹play 有 jpmovie / tmdbmovie。
    || animeType.includes("电影") || animeType.includes("movie");
}

// 弹幕服务的条目标题形如「片名(年份)【类型】from 来源」（来源名可含空格）：只去掉结尾的「【类型】from 来源」
// 与括号年份，再去空白与标点比较；片名正文里的 from、【】原样保留（「Away From Her」）。
// 查询片名来自元数据，不带服务尾缀，只做括号与标点归一。
function danmuTitleKey(title, isQuery) {
  const name = isQuery ? String(title || "") : String(title || "").replace(/【[^】]*】\s*(?:from\s+.*)?$/i, "");
  // 只去年份括号：「Film (Part One)」与「Film (Part Two)」不是同一部。
  return name.replace(/[（(]\s*\d{4}\s*[）)]/g, "").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
}

// 类型不是电影、但只有一集且片名与查询完全相同的条目：danmu_api 把动画电影归到「动漫」
// （「斗破苍穹剧场版 双帝之战【动漫】」，#30859）。电影搜索兜底保留，排序时排在同名电影类型之后。
// 只收片名完全相同的：包含即收会让短片名（「X」→「X-Men 特别篇」）或续集成为唯一候选，自动加载别的作品弹幕。
function isDanmuSingleEpisodeFallback(anime, queryTitle) {
  const count = anime && anime.episodeCount;
  const query = danmuTitleKey(queryTitle, true);
  return (typeof count === "number" || typeof count === "string") && Number(count) === 1
    && query.length > 0 && danmuTitleKey(anime.animeTitle) === query;
}

function filterAnimes(rawAnimes, type, season, queryTitle) {
  const movieTypes = ["movie", "电影", "奇幻片", "剧场版"];
  let animes = [];

  if (rawAnimes && rawAnimes.length > 0) {
    animes = rawAnimes.filter((anime) => {
      const animeType = (anime.type || "").toLowerCase();
      if (type === "movie") {
        return isDanmuMovieType(anime.type) || isDanmuSingleEpisodeFallback(anime, queryTitle);
      }
      // tv 类型兜底：只排除电影类型，其余都算剧集
      if (type === "tv") {
        return !movieTypes.some(t => t.toLowerCase() === animeType);
      }
      return true;
    });
  }

  return animes;
}

function danmuAnimeIds(anime) {
  return anime ? [anime.bangumiId, anime.animeId]
    .filter((id) => id !== undefined && id !== null && String(id) !== "")
    .map(String) : [];
}

function buildMatchedAnime(source, matched, episode, fallbackTitle, fileName, shouldBindSource) {
  if (!matched || matched.episodeId === undefined || matched.episodeId === null) return null;
  const rawEpisodeId = String(matched.episodeId);
  const rawAnimeId = matched.animeId === undefined || matched.animeId === null
    ? `unknown-${rawEpisodeId}`
    : String(matched.animeId);
  const animeTitle = String(matched.animeTitle || fallbackTitle || fileName || "").trim();
  const episodeTitle = String(matched.episodeTitle || fallbackTitle || fileName || "").trim();
  const safeDisplayTitle = danmuDisplayTitle(animeTitle) || "弹幕匹配结果";
  const providerId = `match-${rawAnimeId}-${rawEpisodeId}`;
  const parsedEpisode = extractEpisodeNumber(matched.episodeTitle);
  if (parsedEpisode !== null && Number(episode) > 0 && parsedEpisode !== Number(episode)) return null;
  // 标题没有可识别集号时才沿用请求值；不能把已知错集标成请求集。
  const episodeNumber = parsedEpisode !== null ? String(parsedEpisode) : (episode ? String(episode) : undefined);
  return {
    animeId: bindDanmuServerId(providerId, source, shouldBindSource),
    animeTitle: safeDisplayTitle,
    type: "match",
    episodes: [{
      episodeId: bindDanmuServerId(rawEpisodeId, source, shouldBindSource),
      episodeTitle: danmuDisplayEpisodeTitle(episodeTitle, animeTitle) || `第${episodeNumber || 1}集`,
      episodeNumber,
    }],
  };
}

function buildCanonicalMatchFileName(params) {
  const title = cleanAnimeTitle(params.seriesName || params.title)
    .replace(/\s*第\s*[一二三四五六七八九十百零〇\d]+\s*[季部]\s*$/g, "")
    .trim();
  const episode = Number(params.episode);
  if (!title || Number.isNaN(episode) || episode <= 0) return null;

  return danmuMatchFileName(title, params.season, episode);
}

// 宿主明确给出第 0 季（特别篇，如「沉浸版」「加更版」）时保留 S00；改成 S01 会匹配到正片同集号（#31901）。
// 季号缺失或无效时仍按第 1 季。注意 Number("") 为 0，空值不能当成第 0 季。
function danmuMatchFileName(title, season, episode) {
  const raw = season === undefined || season === null ? "" : String(season).trim();
  const s = Number(raw);
  const seasonNumber = raw !== "" && Number.isInteger(s) && s >= 0 ? s : 1;
  return `${title} S${String(seasonNumber).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;
}

function buildSearchMatchInputs(params) {
  const canonicalFileName = buildCanonicalMatchFileName(params);
  if (!canonicalFileName) {
    return [];
  }
  return [{
    fileName: canonicalFileName,
    fileHash: null,
    scoreBase: 10000,
  }];
}

async function fetchMatchedAnimeForSearch(source, params, shouldBindSource) {
  const inputs = buildSearchMatchInputs(params);
  const candidates = [];
  for (const input of inputs) {
    try {
      const response = await Widget.http.request({
        url: `${source.server}/api/v2/match`,
        method: "POST",
        data: {
          videoDuration: 0,
          fileHash: input.fileHash,
          fileName: input.fileName,
          matchMode: "fileNameOnly",
          fileSize: 0,
        },
        headers: getDanmuHeaders(),
      });
      const data = response && response.data;
      if (!data || !data.isMatched || !Array.isArray(data.matches) || data.matches.length === 0) continue;
      candidates.push(...data.matches
        .map((matched, index) => ({
          anime: buildMatchedAnime(source, matched, params.episode, params.title, input.fileName, shouldBindSource),
          animeIds: danmuAnimeIds(matched),
          rawTitle: matched.animeTitle,
          score: input.scoreBase - index,
        }))
        .filter(({ anime }) => Boolean(anime)));
    } catch (error) {
      console.error(`match ${source.server} 失败:`, error);
    }
  }
  return candidates;
}

async function searchDanmu(params) {
  const { tmdbId, type, title, season, link, videoUrl, server, searchBlockKeywords } = params;
  const blockedKeywords = parseBlockedKeywords(searchBlockKeywords);

  let queryTitle = title;
  const sources = getDanmuSources(server);
  const shouldBindSource = shouldBindDanmuSource(sources);
  const shouldAppendSource = shouldShowDanmuSource(sources);
  const matchedResults = await mapDanmuSourcesInBatches(sources, DANMU_SOURCE_BATCH_SIZE, async (source) => {
    const candidates = await fetchMatchedAnimeForSearch(source, params, shouldBindSource);
    return { source, candidates };
  });
  const results = await mapDanmuSourcesInBatches(sources, DANMU_SOURCE_BATCH_SIZE, async (source) => {
    try {
      // 调用弹弹play搜索API - 使用Widget.http.get
      const response = await Widget.http.get(
        `${source.server}/api/v2/search/anime?keyword=${encodeURIComponent(queryTitle)}`,
        {
          headers: getDanmuHeaders(),
        }
      );

      if (!response) {
        throw new Error("获取数据失败");
      }

      const data = response.data;

      // 检查API返回状态
      if (!data.success) {
        throw new Error(data.errorMessage || "API调用失败");
      }

      let rawAnimes = Array.isArray(data.animes) ? data.animes : [];
      // 兜底：search/anime 为空时用 search/episodes（库内查询，兼容未开后备/并行搜索的实例）
      if (rawAnimes.length === 0) {
        const epResponse = await Widget.http.get(
          `${source.server}/api/v2/search/episodes?anime=${encodeURIComponent(queryTitle)}`,
          { headers: getDanmuHeaders() }
        );
        const epData = epResponse && epResponse.data;
        if (epData && Array.isArray(epData.animes)) {
          // 剥离内联 episodes，只保留番剧候选层（App 按三段流程后续调 getDetail 取分集）
          rawAnimes = epData.animes.map(({ episodes, ...anime }) => anime);
        }
      }

      // 搜索结果屏蔽词：对原始标题过滤（显示标题清洗前，类型词如「动态漫」才匹配得到）
      if (blockedKeywords.length > 0) {
        rawAnimes = rawAnimes.filter((anime) => !isTitleBlocked(anime && anime.animeTitle, blockedKeywords));
      }
      return {
        source,
        animes: filterAnimes(rawAnimes, type, season, queryTitle),
      };
    } catch (error) {
      console.error(`请求 ${source.server} 失败:`, error);
      return {
        source,
        error,
      };
    }
  });

  let lastError = null;
  let hasSuccessfulResponse = false;
  const candidates = [];

  for (const result of results) {
    if (result.error) {
      lastError = result.error;
      continue;
    }

    hasSuccessfulResponse = true;
    candidates.push(...result.animes.map((anime, index) => {
      const searchAnime = {
        ...anime,
        // Misaka 等兼容服务的 bangumi/{id} 端点只认 bangumiId(如 "A900016")，而非数字 animeId(900016)；
        // 标准 dandanplay 无 bangumiId 字段，回退到 animeId 保持原行为
        animeId: bindDanmuServerId(anime.bangumiId || anime.animeId, result.source, shouldBindSource),
        animeTitle: appendDanmuSourceTitle(danmuDisplayTitle(anime.animeTitle), result.source, shouldAppendSource),
      };
      // 宿主优先解码 bangumiId；别让未绑定服务器的原始别名盖掉上面的来源身份。
      delete searchAnime.bangumiId;
      return {
        anime: searchAnime,
        server: result.source.server,
        animeIds: danmuAnimeIds(anime),
        score: scoreDanmuSearchAnime(anime, params, index),
      };
    }));
  }

  const searchCandidates = candidates.slice();
  for (const result of matchedResults) {
    for (const candidate of result.candidates) {
      // 搜索结果屏蔽词对 match 候选也生效（原始标题）
      if (isTitleBlocked(candidate.rawTitle, blockedKeywords)) continue;
      // 同一服务器明确返回的作品 ID / bangumiId 才能合并，不能按标题跨来源猜。
      // 保留 match 的优先级，使用搜索作品的完整选集入口，移除单集合成候选。
      // 旧宿主不消费目标集提示，继续保留内联单集合成候选，不能仅靠脚本升级改变其加载路径。
      const hostTakesHint = params.rexDanmuMatchHint === "1";
      const searched = hostTakesHint && searchCandidates.find((entry) => entry.server === result.source.server
        && entry.animeIds.some((id) => candidate.animeIds.includes(id)));
      const matchedEpisode = candidate.anime.episodes[0];
      let anime;
      if (searched) {
        anime = { ...searched.anime, matchedEpisode };
      } else if (hostTakesHint && candidate.animeIds.length > 0) {
        // 搜索没列出这部作品时也用 match 给出的真实作品 ID，不内联单集：
        // 宿主先按目标集加载弹幕，再经 getDetail 取完整选集。取不到时 getDetail 的回退链仍会给回这一集。
        anime = {
          animeId: bindDanmuServerId(candidate.animeIds[0], result.source, shouldBindSource),
          animeTitle: appendDanmuSourceTitle(candidate.anime.animeTitle, result.source, shouldAppendSource),
          matchedEpisode,
        };
      } else {
        anime = {
          ...candidate.anime,
          animeTitle: appendDanmuSourceTitle(candidate.anime.animeTitle, result.source, shouldAppendSource),
        };
      }
      candidates.push({ anime, score: candidate.score });
    }
  }

  if (hasSuccessfulResponse || candidates.length > 0) {
    return {
      animes: rankedDanmuCandidates(candidates),
    };
  }

  throw lastError || new Error("获取数据失败");
}

function convertChineseNumber(chineseNumber) {
  // 如果是阿拉伯数字，直接转换
  if (/^\d+$/.test(chineseNumber)) {
    return Number(chineseNumber);
  }
  
  // 中文数字映射（简体+繁体）
  const digits = {
    // 简体
    '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
    '六': 6, '七': 7, '八': 8, '九': 9,
    // 繁体
    '壹': 1, '貳': 2, '參': 3, '肆': 4, '伍': 5,
    '陸': 6, '柒': 7, '捌': 8, '玖': 9
  };
  
  // 单位映射（简体+繁体）
  const units = {
    // 简体
    '十': 10, '百': 100, '千': 1000,
    // 繁体
    '拾': 10, '佰': 100, '仟': 1000
  };
  
  let result = 0;
  let current = 0;
  let lastUnit = 1;
  
  for (let i = 0; i < chineseNumber.length; i++) {
    const char = chineseNumber[i];
    
    if (digits[char] !== undefined) {
      // 数字
      current = digits[char];
    } else if (units[char] !== undefined) {
      // 单位
      const unit = units[char];
      
      if (current === 0) current = 1;
      
      if (unit >= lastUnit) {
        // 更大的单位，重置结果
        result = current * unit;
      } else {
        // 更小的单位，累加到结果
        result += current * unit;
      }
      
      lastUnit = unit;
      current = 0;
    }
  }
  
  // 处理最后的个位数
  if (current > 0) {
    result += current;
  }
  
  return result;
}

// 去掉 Misaka 兼容服务在 animeTitle 上加的后缀，还原干净搜索词
//   "剑来 第二季 （来源：tencent 年份：2025）" -> "剑来 第二季"
//   "剑来（库内：2）（搜索：1-10）" -> "剑来"
function cleanAnimeTitle(title) {
  return String(title || "").replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
}

// ---- 显示标题 ----
// 兼容服务的原始标题夹带年份、类型、平台和库内注释，例如
//   "后会友期(2026)【综艺】from imgo"、"后会友期 沉浸版【综艺】from imgo_direct"、"剑来 第二季（来源：tencent 年份：2025）"。
// 输出给宿主的作品标题统一成「名称 (年份) · 平台」，集标题去掉平台标签、日期和重复的作品名。
// 只改显示；内部比对一律用 danmuWorkName，原始与显示两种写法都能还原成同一个作品名。
const DANMU_PLATFORM_NAMES = {
  imgo: "芒果TV", mgtv: "芒果TV", tencent: "腾讯视频", qq: "腾讯视频", iqiyi: "爱奇艺", qiyi: "爱奇艺",
  youku: "优酷", bilibili: "哔哩哔哩", bilibili1: "哔哩哔哩", migu: "咪咕视频", sohu: "搜狐视频",
  leshi: "乐视视频", letv: "乐视视频", xigua: "西瓜视频", "360": "360影视", renren: "人人视频",
  hanjutv: "韩剧TV", bahamut: "巴哈姆特", dandan: "弹弹play", maiduidui: "埋堆堆",
};
const DANMU_TYPE_TAG = /【\s*(?:综艺|电视剧|剧集|连续剧|动漫|[23]D动漫|动画|TV动画|番剧|国漫|电影|动画电影|剧场版|纪录片|少儿|儿童|短剧|特别篇|TV特别放送|tvseries|tv|movie|ova|oad|web)\s*】/gi;
const DANMU_ANNOTATION_PAREN = /[（(][^）)]*(?:来源|年份|库内|搜索)[^）)]*[）)]/g;
const DANMU_YEAR_PAREN = /[（(]\s*((?:19|20)\d{2})\s*[）)]/;
const DANMU_YEAR_PARENS = /[（(]\s*(?:19|20)\d{2}\s*[）)]/g;

function danmuPlatformName(code) {
  const raw = String(code || "").trim();
  const key = raw.toLowerCase().replace(/_direct$/, "");
  return DANMU_PLATFORM_NAMES[key] || raw;
}

function isDanmuPlatformLabel(label) {
  const value = String(label || "").trim();
  return Object.values(DANMU_PLATFORM_NAMES).includes(value) || /^[a-z0-9_]+$/i.test(value);
}

function parseDanmuWorkTitle(title) {
  let rest = String(title || "").trim();
  let platform = "";
  const from = rest.match(/\s*from\s+([a-z0-9_]+)\s*$/i);
  if (from) {
    platform = from[1];
    // danmu_api 的格式固定为「名称(年份)【类型】from 平台」，紧挨着平台的【】就是类型。
    rest = rest.slice(0, from.index).replace(/【[^】]*】\s*$/, "");
  }
  const annotationSource = rest.match(/[（(][^）)]*来源[:：]\s*([a-z0-9_]+)[^）)]*[）)]/i);
  if (!platform && annotationSource) platform = annotationSource[1];
  const yearMatch = rest.match(DANMU_YEAR_PAREN) || rest.match(/年份[:：]\s*((?:19|20)\d{2})/);
  const name = rest
    .replace(DANMU_ANNOTATION_PAREN, " ")
    .replace(DANMU_YEAR_PARENS, " ")
    .replace(DANMU_TYPE_TAG, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { name, year: yearMatch ? yearMatch[1] : "", platform };
}

function danmuDisplayTitle(title) {
  const raw = String(title || "").trim();
  const parsed = parseDanmuWorkTitle(raw);
  if (!parsed.name) return raw;
  const name = parsed.year ? `${parsed.name} (${parsed.year})` : parsed.name;
  return parsed.platform ? `${name} · ${danmuPlatformName(parsed.platform)}` : name;
}

// 原始标题和 danmuDisplayTitle 的结果都还原成不带年份、类型、平台的作品名，用于搜索词与同名比对。
function danmuWorkName(title) {
  let value = String(title || "").trim();
  const dot = value.lastIndexOf(" · ");
  if (dot > 0 && isDanmuPlatformLabel(value.slice(dot + 3))) value = value.slice(0, dot);
  return cleanAnimeTitle(parseDanmuWorkTitle(value).name);
}

function danmuDisplayEpisodeTitle(episodeTitle, workTitle) {
  const original = String(episodeTitle || "").trim();
  const untagged = original.replace(/^(?:【[^】]*】\s*)+/, "").trim() || original;
  let value = untagged.replace(/^(?:19|20)\d{2}[-./](?:1[0-2]|0?[1-9])[-./](?:3[01]|[12]\d|0?[1-9])(?!\d)\s*/, "").trim()
    || untagged;
  // 优酷把日期放在期号后面：「第1期 2026-04-24 标题」。
  value = value.replace(/^(第\s*[0-9零一二三四五六七八九十百千]+\s*[期集话話])\s+(?:19|20)\d{2}[-./](?:1[0-2]|0?[1-9])[-./](?:3[01]|[12]\d|0?[1-9])(?!\d)\s*/, "$1 ").trim();
  const parsed = parseDanmuWorkTitle(workTitle);
  for (const name of [parsed.name, danmuWorkName(workTitle)]) {
    if (name && value.startsWith(name) && value.length > name.length) {
      value = value.slice(name.length).replace(/^[\s·:：\-—_]+/, "").trim();
      break;
    }
  }
  return value || untagged;
}

// 只解析明确的集号标记；纯数字允许前置【来源】，不把年份或标题中的数字当集号。
function extractEpisodeNumber(episodeTitle) {
  const title = String(episodeTitle || "").trim();
  let match = title.match(/第\s*([0-9零一二三四五六七八九十百千壹貳參肆伍陸柒捌玖拾佰仟]+)\s*[集话話]/);
  if (match) return convertChineseNumber(match[1]);
  match = title.match(/(?:^|[^a-z0-9])(?:S\d+\s*)?EP?\s*(\d+)(?!\d)/i);
  if (match) return Number(match[1]);
  match = title.replace(/^(?:【[^】]*】\s*)+/, "").match(/^\d+$/);
  return match ? Number(match[0]) : null;
}

function isSelectedDanmuAnime(candidate, selected) {
  if (!selected) return true;
  const ids = [candidate.bangumiId, candidate.animeId]
    .filter((id) => id !== undefined && id !== null && String(id) !== "")
    .map(String);
  // 可比较 ID 时不允许用同名覆盖不同作品；缺 ID 时才用清洗后的完整标题。
  if (ids.length > 0) return ids.includes(String(selected.id));
  const title = danmuWorkName(selected.title);
  return Boolean(title) && danmuWorkName(candidate.animeTitle) === title;
}

// 标准 dandanplay / 真实作品ID：bangumi/{id} 直接拿分集（稳定，不过期）
async function fetchEpisodesByBangumi(source, id) {
  try {
    const response = await Widget.http.get(
      `${source.server}/api/v2/bangumi/${id}`,
      { headers: getDanmuHeaders() }
    );
    const episodes = response && response.data && response.data.bangumi && response.data.bangumi.episodes;
    return Array.isArray(episodes) && episodes.length > 0 ? episodes : null;
  } catch (error) {
    return null;
  }
}

// 库内兜底：search/episodes 直接内联返回稳定 episodes（仅库内，兼容未开后备的实例如 wuqingfeng）
async function fetchEpisodesByLibrary(source, title, season, selected) {
  const query = danmuWorkName(title);
  if (!query) return null;
  try {
    const response = await Widget.http.get(
      `${source.server}/api/v2/search/episodes?anime=${encodeURIComponent(query)}`,
      { headers: getDanmuHeaders() }
    );
    const animes = response && response.data && response.data.animes;
    if (!Array.isArray(animes) || animes.length === 0) return null;

    const candidates = animes.filter((anime) => isSelectedDanmuAnime(anime, selected));
    if (candidates.length === 0) return null;
    let target = candidates[0];
    const s = Number(season);
    if (candidates.length > 1 && !Number.isNaN(s) && s > 0) {
      const matched = candidates.find((a) => extractSeasonNumber(a.animeTitle) === s);
      if (matched) target = matched;
    }
    return Array.isArray(target.episodes) && target.episodes.length > 0 ? target.episodes : null;
  } catch (error) {
    return null;
  }
}

// 兜底：bangumi 临时ID跨数据快照会过期。重新 search/anime 拿"新鲜"ID（同请求内不过期，
// 且能并行命中库外新剧，search/episodes 只查库内），再立即 bangumi 取分集
async function fetchEpisodesByResearch(source, title, season, selected) {
  const query = danmuWorkName(title);
  if (!query) return null;
  try {
    const searchRes = await Widget.http.get(
      `${source.server}/api/v2/search/anime?keyword=${encodeURIComponent(query)}`,
      { headers: getDanmuHeaders() }
    );
    const results = searchRes && searchRes.data && searchRes.data.animes;
    if (!Array.isArray(results)) return null;
    const animes = results.filter((anime) => isSelectedDanmuAnime(anime, selected));
    if (animes.length === 0) return null;

    // 选回对应番剧：原始标题精确匹配优先，否则按 清洗标题+season 收窄
    let target = selected ? animes[0]
      : animes.find((a) => a.animeTitle === title || danmuDisplayTitle(a.animeTitle) === title);
    if (!target) {
      const cands = animes.filter((a) => {
        const c = danmuWorkName(a.animeTitle);
        return c === query || c.startsWith(query) || query.startsWith(c);
      });
      const s = Number(season);
      if (!Number.isNaN(s) && s > 0) {
        target = cands.find((a) => extractSeasonNumber(a.animeTitle) === s);
      }
      target = target || cands[0];
    }
    if (!target) return null;

    const freshId = target.bangumiId || target.animeId;
    const detailRes = await Widget.http.get(
      `${source.server}/api/v2/bangumi/${freshId}`,
      { headers: getDanmuHeaders() }
    );
    const episodes = detailRes && detailRes.data && detailRes.data.bangumi && detailRes.data.bangumi.episodes;
    return Array.isArray(episodes) && episodes.length > 0 ? episodes : null;
  } catch (error) {
    return null;
  }
}

// match 兜底：用 title+season+episode 构造标准文件名 → POST /match 直接匹配当前集。
// 走库内直接匹配 + 触发"匹配后备"导入(需服务端开 matchFallbackEnabled)，命中稳定真实作品，不依赖会过期的临时ID。
// 注意：parse_filename 要求 "标题 SxxExx" 格式（"第N集"格式匹配不到）。
async function fetchEpisodesByMatch(source, title, season, episode, selected) {
  // 去来源后缀 + 去尾部"第N季/第N部"（季由 SxxExx 表达，避免 "剑来 第二季 S02E02" 季信息重复导致匹配失败）
  const cleanTitle = danmuWorkName(title).replace(/\s*第\s*[一二三四五六七八九十百零〇\d]+\s*[季部]\s*$/g, "").trim();
  const e = Number(episode);
  if (!cleanTitle || Number.isNaN(e) || e <= 0) return null;
  const fileName = danmuMatchFileName(cleanTitle, season, e);
  try {
    const response = await Widget.http.request({
      url: `${source.server}/api/v2/match`,
      method: "POST",
      data: { fileName, fileHash: null, fileSize: 0, videoDuration: 0, matchMode: "fileNameOnly" },
      headers: getDanmuHeaders(),
    });
    const data = response && response.data;
    if (!data || !data.isMatched || !Array.isArray(data.matches) || data.matches.length === 0) return null;
    const matched = data.matches.find((candidate) => {
      if (candidate.episodeId === undefined || candidate.episodeId === null
          || !isSelectedDanmuAnime(candidate, selected)) return false;
      const number = extractEpisodeNumber(candidate.episodeTitle);
      return number === null || number === e;
    });
    if (!matched) return null;
    // 无法从返回标题解析集号时才受控沿用请求值；可解析的错集已排除。
    const matchedEpisode = extractEpisodeNumber(matched.episodeTitle);
    return [{
      episodeId: matched.episodeId,
      episodeTitle: matched.episodeTitle || `第${e}集`,
      episodeNumber: String(matchedEpisode === null ? e : matchedEpisode),
    }];
  } catch (error) {
    return null;
  }
}

async function getDetailById(params) {
  const { server, animeId, title, seriesName, season, episode } = params;
  // match 用原始剧名(seriesName=video.seriesName)优先，而非 searchDanmu 选番后的候选名(title 被 App 覆盖成 provider.seriesName，可能偏到"特别版")
  const matchTitle = seriesName || title;
  const parsedAnimeId = parseDanmuServerId(animeId);
  const sources = getDanmuRequestSources(server, parsedAnimeId.source);
  const shouldBindSource = shouldBindDanmuSource(sources, parsedAnimeId.source);
  // ID 继续使用原 title/server 格式；显示命名从当前配置取，避免把未命名来源的
  // 自动标题在解码绑定 ID 后误认成显式命名。配置已移除时保留旧绑定的显示行为。
  const configuredSources = parsedAnimeId.source ? getDanmuSources(server) : sources;
  const displaySources = parsedAnimeId.source
    && !configuredSources.some((source) => source.server === parsedAnimeId.source.server)
    ? sources : configuredSources;
  const shouldAppendSource = shouldShowDanmuSource(displaySources);
  const hasSelectedAnime = parsedAnimeId.id !== undefined && parsedAnimeId.id !== null
    && String(parsedAnimeId.id) !== "" && !String(parsedAnimeId.id).startsWith("match-");

  // 多 source 并发，同 source 内 4 级 fallback 保持串行
  const results = await mapDanmuSourcesInBatches(sources, DANMU_SOURCE_BATCH_SIZE, async (source) => {
    try {
      // match 优先原用于避开易过期的临时 ID；未选作品 / match- 合成候选继续沿用。
      // 已选真实作品必须优先 bangumi，避免通用匹配把 hanjutv 替换为 renren。
      const suffix = ` - ${source.title}`;
      const selectedTitle = String(title || "").endsWith(suffix)
        ? String(title).slice(0, -suffix.length) : title;
      const selected = hasSelectedAnime ? { id: parsedAnimeId.id, title: selectedTitle } : null;
      let episodes = null;
      if (selected) {
        // 已选真实作品优先完整选集路径，避免单集 /match 短路掉 research/library；
        // 全部完整路径均失败后才退回 /match，并标记 isMatchFallback 避免宿主写入整剧缓存。
        episodes = await fetchEpisodesByBangumi(source, selected.id);
        if (!episodes) {
          episodes = await fetchEpisodesByResearch(source, selectedTitle, season, selected);
        }
        if (!episodes) {
          episodes = await fetchEpisodesByLibrary(source, selectedTitle, season, selected);
        }
        if (!episodes) {
          const matched = await fetchEpisodesByMatch(source, matchTitle, season, episode, selected);
          if (matched) {
            episodes = matched.map((item) => ({ ...item, isMatchFallback: true }));
          }
        }
      } else {
        episodes = await fetchEpisodesByMatch(source, matchTitle, season, episode, null);
        if (!episodes && parsedAnimeId.id) {
          episodes = await fetchEpisodesByBangumi(source, parsedAnimeId.id);
        }
        if (!episodes) {
          episodes = await fetchEpisodesByResearch(source, selectedTitle, season, null);
        }
        if (!episodes) {
          episodes = await fetchEpisodesByLibrary(source, selectedTitle, season, null);
        }
      }

      if (episodes) {
        return { source, episodes };
      }
      return { source, error: new Error("获取数据失败") };
    } catch (error) {
      console.error(`请求 ${source.server} 失败:`, error);
      return { source, error };
    }
  });

  let lastError = null;
  let hasSuccessfulResponse = false;
  const allEpisodes = [];

  for (const result of results) {
    if (result.error) {
      lastError = result.error;
      continue;
    }
    hasSuccessfulResponse = true;
    const sourceSuffix = ` - ${result.source.title}`;
    const selectedWorkTitle = String(title || "").endsWith(sourceSuffix)
      ? String(title).slice(0, -sourceSuffix.length) : title;
    allEpisodes.push(...result.episodes.map((episode) => ({
      ...episode,
      episodeId: bindDanmuServerId(episode.episodeId, result.source, shouldBindSource),
      episodeTitle: appendDanmuSourceTitle(
        danmuDisplayEpisodeTitle(episode.episodeTitle, selectedWorkTitle), result.source, shouldAppendSource),
    })));
  }

  if (hasSuccessfulResponse) {
    return allEpisodes;
  }

  throw lastError || new Error("获取数据失败");
}

// 仅保存在当前 JS 引擎内；不把源站凭证和整集正文写入持久 storage。
const danmuEpisodeStates = new Map();
const DANMU_DIRECTORY_TTL = 3 * 60 * 1000;

function danmuStateKey(params) {
  return JSON.stringify([params.server || "", String(params.commentId || "")]);
}

function danmuResponseBody(response) {
  const status = response && response.statusCode;
  const body = response && response.data;
  if (!response || (status !== undefined && (status < 200 || status >= 300))
      || !body || body.success === false || (body.errorCode !== undefined && Number(body.errorCode) !== 0)
      || body.taskId) {
    throw new Error("获取数据失败");
  }
  return body;
}

function danmuFailureStatus(error) {
  const explicit = error && (error.statusCode || (error.response && error.response.statusCode));
  if (explicit) return Number(explicit);
  // 现有 Widget.callAsync 会把桥接层的 error 转成普通 Error，状态码保留在 HTTP 错误文案中。
  const match = String(error && error.message || "").match(/^HTTP\s*(\d{3})\b/);
  return match ? Number(match[1]) : 0;
}

function danmuDirectory(body) {
  const value = body.comments && !Array.isArray(body.comments) ? body.comments : body;
  if (!Array.isArray(value.segmentList)) return null;
  const segments = value.segmentList.map((segment) => {
    if (!segment || typeof segment.url !== "string" || !segment.url
        || typeof segment.type !== "string"
        || !Number.isFinite(segment.segment_start) || !Number.isFinite(segment.segment_end)
        || segment.segment_start < 0 || segment.segment_end <= segment.segment_start) {
      throw new Error("无效的弹幕分片目录");
    }
    return segment;
  });
  return { ...value, segmentList: segments };
}

function danmuSegmentEndpoint(response) {
  const headers = response && response.headers;
  if (!headers || typeof headers !== "object") return null;
  const name = Object.keys(headers).find(key => key.toLowerCase() === "x-danmu-segment-endpoint");
  if (!name) return null;
  const url = new URL(String(headers[name]));
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash
      || url.pathname !== "/api/v2/segmentcomment") throw new Error("无效的弹幕分片入口");
  return url.href;
}

function danmuSegmentRequestURL(state, segment) {
  if (state.segmentEndpoint) {
    let address;
    try { address = new URL(segment.url); } catch {
      return `${state.source.server}/api/v2/segmentcomment?format=json`;
    }
    const endpoint = new URL(state.segmentEndpoint);
    // 只有热备指明的同一 CF origin 上的封装分片才切换入口；其余来源留在热备。
    if (address.origin === endpoint.origin && address.pathname.startsWith("/_danmu/segment/")) {
      return state.segmentEndpoint + "?format=json";
    }
  }
  return `${state.source.server}/api/v2/segmentcomment?format=json`;
}

async function prepareDanmuEpisode(params) {
  if (!params.commentId) throw new Error("缺少弹幕ID");
  const key = danmuStateKey(params);
  // 初始化失败时不能继续使用上次同 ID 的目录或正文。
  danmuEpisodeStates.delete(key);
  const parsed = parseDanmuServerId(params.commentId);
  const sources = getDanmuRequestSources(params.server, parsed.source);
  let lastError;
  for (const source of sources) {
    try {
      const base = `${source.server}/api/v2/comment/${parsed.id}`;
      const query = "async=1&withRelated=true&chConvert=1&format=json";
      let response;
      try {
        response = await Widget.http.get(`${base}?${query}&segmentflag=true`, { headers: getDanmuHeaders() });
      } catch (error) {
        // 仅明确不支持分片参数的旧服务可降级；网络/鉴权错误必须保留失败。
        const status = danmuFailureStatus(error);
        if (![400, 404, 405, 422].includes(status)) throw error;
        response = { statusCode: status };
      }
      if ([400, 404, 405, 422].includes(Number(response && response.statusCode))) {
        response = await Widget.http.get(`${base}?${query}`, { headers: getDanmuHeaders() });
      }
      const body = danmuResponseBody(response);
      const directory = danmuDirectory(body);
      if (!directory && !Array.isArray(body.comments)) throw new Error("无效的弹幕响应");
      const state = {
        source, directory, whole: directory ? null : body.comments,
        wholeResponse: directory ? null : body,
        segmentEndpoint: directory ? danmuSegmentEndpoint(response) : null,
        chunks: new Map(), expires: Date.now() + DANMU_DIRECTORY_TTL,
      };
      danmuEpisodeStates.set(key, state);
      while (danmuEpisodeStates.size > 2) danmuEpisodeStates.delete(danmuEpisodeStates.keys().next().value);
      return state;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("获取数据失败");
}

async function getCommentsById(params) {
  const { convertMode, blockKeywords, colorMode, maxCount } = params;
  await initDict(convertMode);
  const state = await prepareDanmuEpisode(params);
  if (!state.directory && state.wholeResponse && Array.isArray(state.wholeResponse.comments)) {
    // 整集路径套完整后处理（含数量上限）；拷贝不污染缓存的 wholeResponse
    return {
      ...state.wholeResponse,
      comments: processDanmuComments(state.wholeResponse.comments, {
        convertMode, blockKeywords, colorMode, maxCount, applyLimit: true,
      }),
    };
  }
  // 原生分片只返回目录；旧整集 API 保留原正文契约。宿主会保留 setup 正文，
  // 否则“整集有弹幕、当前 30 秒为空”会被自动选择器判定为没有加载到内容。
  return state.directory || state.wholeResponse;
}

function danmuCommentTime(comment) {
  if (typeof comment.p !== "string") throw new Error("无效的弹幕时间");
  const time = Number(comment.p.split(",")[0]);
  if (!Number.isFinite(time)) throw new Error("无效的弹幕时间");
  return time;
}

async function getCommentsWithSegmentTime(params, refreshed = false) {
  const requestedTime = Number(params.segmentTime || 0);
  if (!Number.isFinite(requestedTime) || requestedTime < 0) throw new Error("无效的弹幕分片时间");
  const start = Math.floor(requestedTime / 30) * 30;
  const end = start + 30;
  const key = danmuStateKey(params);
  let state = danmuEpisodeStates.get(key);
  if (!state || state.expires <= Date.now()) state = await prepareDanmuEpisode(params);
  let comments = state.whole;
  if (state.directory) {
    const segments = state.directory.segmentList.filter((segment) =>
      segment.segment_start < end && (segment.segment_end > start
        // 爱奇艺原生分片包含右端点，例如第一片中有 t=60 的弹幕。
        || (segment.type === "qiyi" && segment.segment_end === start))
    );
    comments = [];
    for (const segment of segments) {
      const chunkKey = JSON.stringify(segment);
      let chunk = state.chunks.get(chunkKey);
      if (!chunk) {
        let response;
        try {
          response = await Widget.http.post(
            danmuSegmentRequestURL(state, segment),
            segment, { headers: getDanmuHeaders() }
          );
        } catch (error) {
          if (danmuFailureStatus(error) !== 410 || refreshed) throw error;
          await prepareDanmuEpisode(params);
          return getCommentsWithSegmentTime(params, true);
        }
        if (Number(response && response.statusCode) === 410 && !refreshed) {
          await prepareDanmuEpisode(params);
          return getCommentsWithSegmentTime(params, true);
        }
        const body = danmuResponseBody(response);
        if (!Array.isArray(body.comments)) throw new Error("无效的弹幕分片响应");
        // 先验证再缓存；错误不能作为成功的空片写入宿主 coverage。
        body.comments.forEach(danmuCommentTime);
        chunk = body.comments;
        state.chunks.set(chunkKey, chunk);
        while (state.chunks.size > 4) state.chunks.delete(state.chunks.keys().next().value);
      }
      // 部分兼容源把较大的正文放在单片中，避免 spread 的参数数量上限。
      chunk.forEach(comment => comments.push(comment));
    }
  }
  const seen = new Set();
  const selected = comments.filter((comment) => {
    const time = danmuCommentTime(comment);
    const identity = JSON.stringify([comment.cid || "", comment.p, comment.m]);
    if (time < start || time >= end || seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
  const { convertMode, blockKeywords, colorMode } = params;
  await initDict(convertMode);
  // 分片逐片只套繁简/屏蔽/颜色，不套 maxCount（整集语义）；拷贝不污染分片缓存
  const processed = processDanmuComments(selected, {
    convertMode, blockKeywords, colorMode, applyLimit: false,
  });
  return { count: processed.length, comments: processed };
}
