var WidgetMetadata = {
  id: 'shortdrama.makka', title: '海外短剧', author: '𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖',
  version: '1.0.5', requiredVersion: '0.0.7',
  contentType: 'shortDrama', continuousPlay: true,
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_makka.png',
  description: '海外短剧：PineDrama、ReelShort、DramaBox、NetShort 等平台竖屏短剧一站聚合，繁体中文字幕，有类型标签的平台支持按该平台题材筛选、简体搜索自动转繁体、详情选集与连播，可设置前置代理。',
  site: 'https://t.me/MakkaPakkaOvO', detailCacheDuration: 300,
  globalParams: [{name: 'proxy', title: '前置代理根地址（可选）', type: 'input', value: '',
    description: '填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、Cookie、Range，并重写 HLS 清单。'}],
  modules: [
    {id: 'rankings', title: '海外短剧榜单', functionName: 'loadRankings', cacheDuration: 600, params: [
      {name: 'category', title: '榜单', type: 'enumeration', value: 'top-week', enumOptions: [
        {title: '本周热门', value: 'top-week'}, {title: '今日热门', value: 'top-today'},
        {title: '本月热门', value: 'top-month'}, {title: '趋势', value: 'trending'},
        {title: '上升', value: 'rising'}, {title: '人气', value: 'popular'},
        {title: '新上架', value: 'new'}, {title: '最新更新', value: 'latest'},
        {title: '已完结', value: 'complete'}, {title: '国语配音', value: 'dubbed'}
      ]},
      {name: 'page', title: '页码', type: 'page'}
    ]},
    {id: 'studios', title: '海外短剧平台', functionName: 'loadStudios', cacheDuration: 600, params: [
      {name: 'studio', title: '平台', type: 'enumeration', value: 'pinedrama', enumOptions: [
        {title: 'PineDrama', value: 'pinedrama'}, {title: 'ReelShort', value: 'reelshort'},
        {title: 'DramaBox', value: 'dramabox'}, {title: 'NetShort', value: 'netshort'},
        {title: 'LuminaReels', value: 'luminareels'}, {title: 'FreeReels', value: 'freereels'},
        {title: 'FlickReels', value: 'flickreels'}, {title: 'MoboReels', value: 'moboreels'},
        {title: 'iDrama', value: 'idrama'}, {title: 'VibeShort', value: 'vibeshort'},
        {title: 'StarDust', value: 'stardust'}, {title: 'Vigloo', value: 'vigloo'},
        {title: 'CubeTV', value: 'cubetv'}, {title: 'HappyShort', value: 'happyshort'},
        {title: 'RapidTV', value: 'rapidtv'}, {title: 'MicroDrama', value: 'microdrama'},
        {title: 'ShortBox', value: 'shortbox'}, {title: 'SarosTV', value: 'sarostv'},
        {title: 'Reelife', value: 'reelife'}, {title: 'ShotShort', value: 'shotshort'},
        {title: 'BonusTV', value: 'bonustv'}, {title: 'DramaBite', value: 'dramabite'},
        {title: 'StarShort', value: 'starshort'}, {title: 'MeloShort', value: 'meloshort'},
        {title: 'RadReels', value: 'radreels'}, {title: 'FunDrama', value: 'fundrama'},
        {title: 'ShortWave', value: 'shortwave'}, {title: 'MiniShort', value: 'minishort'}
      ]},
      {name: 'genre_pinedrama', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['pinedrama']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '家庭', value: 'family'}, {title: '都市', value: 'urban'}, {title: '乡村', value: 'rural-life'}, {title: '复仇', value: 'revenge'}, {title: '修仙', value: 'cultivation'}, {title: '生活日常', value: 'slice-of-life'}, {title: '家庭伦理', value: 'family-ethics'}, {title: '动作', value: 'action'}, {title: '权力差', value: 'power-imbalance'}, {title: '系统任务', value: 'system-quests'}, {title: '三角恋', value: 'love-triangle'}, {title: '商战', value: 'business-war'}
      ]},
      {name: 'genre_dramabox', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['dramabox']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '现代', value: '%E7%8F%BE%E4%BB%A3'}, {title: '打脸反击', value: '%E6%89%93%E8%87%89%E5%8F%8D%E6%93%8A'}, {title: '身份反转', value: '%E8%BA%AB%E4%BB%BD%E5%8F%8D%E8%BD%89'}, {title: '复仇', value: 'revenge'}, {title: '大女主', value: '%E5%A4%A7%E5%A5%B3%E4%B8%BB'}, {title: '重生', value: 'rebirth'}, {title: '强者回归', value: '%E5%BC%B7%E8%80%85%E5%9B%9E%E6%AD%B8'}, {title: '金手指', value: '%E9%87%91%E6%89%8B%E6%8C%87'}, {title: '独立女性', value: '%E7%8D%A8%E7%AB%8B%E5%A5%B3%E6%80%A7'}, {title: '出轨', value: '%E5%87%BA%E8%BB%8C'}, {title: '言情', value: '%E8%A8%80%E6%83%85'}, {title: '三角恋', value: 'love-triangle'}
      ]},
      {name: 'genre_luminareels', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['luminareels']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '家庭', value: 'family'}, {title: '奇幻', value: 'fantasy'}, {title: '爱情', value: 'romance'}, {title: '总裁', value: 'ceo'}, {title: '婚姻', value: 'marriage'}, {title: '重生', value: 'rebirth'}
      ]},
      {name: 'genre_flickreels', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['flickreels']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '逆袭', value: 'counterattack'}, {title: '虐渣', value: '%E8%99%90%E6%B8%A3'}, {title: '救赎', value: '%E6%95%91%E8%B4%96'}, {title: '重生', value: 'rebirth'}, {title: '脱离苦海', value: '%E8%84%AB%E9%9B%A2%E8%8B%A6%E6%B5%B7'}, {title: '轻喜剧', value: '%E8%BC%95%E5%96%9C%E5%8A%87'}, {title: '重逢', value: '%E9%87%8D%E9%80%A2'}, {title: '女性成长', value: '%E5%A5%B3%E6%80%A7%E6%88%90%E9%95%B7'}, {title: '反转', value: '%E5%8F%8D%E8%BD%89'}, {title: '职场', value: '%E8%81%B7%E5%A0%B4'}
      ]},
      {name: 'genre_idrama', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['idrama']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '逆袭', value: 'counterattack'}, {title: '爽剧', value: '%E7%88%BD%E5%8A%87'}, {title: '复仇', value: 'revenge'}, {title: '豪门', value: 'billionaire'}, {title: '救赎', value: '%E6%95%91%E8%B4%96'}, {title: '秘密', value: '%E7%A7%98%E5%AF%86'}, {title: '追妻火葬场', value: '%E8%BF%BD%E5%A6%BB%E7%81%AB%E8%91%AC%E5%A0%B4'}, {title: '重生', value: 'rebirth'}, {title: '大女主', value: '%E5%A4%A7%E5%A5%B3%E4%B8%BB'}, {title: '甜宠', value: '%E7%94%9C%E5%AF%B5'}, {title: '狼人', value: 'werewolf'}, {title: '奇幻', value: 'fantasy'}
      ]},
      {name: 'genre_vigloo', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['vigloo']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '爱情', value: 'romance'}, {title: '剧情片', value: '%E5%8A%87%E6%83%85%E7%89%87'}, {title: '禁忌之恋', value: '%E7%A6%81%E5%BF%8C%E4%B9%8B%E6%88%80'}, {title: '三角恋', value: 'love-triangle'}, {title: '秘密身份', value: '%E7%A7%98%E5%AF%86%E8%BA%AB%E4%BB%BD'}, {title: '亿万富翁', value: '%E5%84%84%E8%90%AC%E5%AF%8C%E7%BF%81'}, {title: '总裁系列', value: '%E7%B8%BD%E8%A3%81%E7%B3%BB%E5%88%97'}, {title: '奇幻', value: 'fantasy'}, {title: '校园', value: '%E6%A0%A1%E5%9C%92%E5%8A%87'}, {title: '背叛', value: '%E8%83%8C%E5%8F%9B'}, {title: '真人秀', value: '%E5%AF%A6%E5%A2%83%E7%AF%80%E7%9B%AE'}, {title: '命运', value: '%E5%91%BD%E9%81%8B'}
      ]},
      {name: 'genre_cubetv', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['cubetv']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '爱情', value: 'romance'}, {title: '禁忌恋', value: '%E7%A6%81%E5%BF%8C%E6%88%80'}, {title: '玄幻', value: '%E7%8E%84%E5%B9%BB'}, {title: '复仇', value: 'revenge'}, {title: '女女', value: '%E5%A5%B3%E5%A5%B3'}, {title: '豪门', value: 'billionaire'}, {title: '系统', value: '%E7%B3%BB%E7%B5%B1'}, {title: '总裁', value: 'ceo'}, {title: '三角恋', value: 'love-triangle'}, {title: '逆袭', value: 'counterattack'}, {title: '狼人', value: 'werewolf'}, {title: '古装', value: 'historical'}
      ]},
      {name: 'genre_shortbox', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['shortbox']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '家庭', value: 'family'}, {title: '爱情', value: 'romance'}, {title: '医疗', value: 'medical-drama'}, {title: '奇幻', value: 'fantasy'}, {title: '婚姻', value: 'marriage'}, {title: '古装', value: 'historical'}
      ]},
      {name: 'genre_reelife', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['reelife']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '复仇', value: 'revenge'}, {title: '逆袭', value: 'counterattack'}, {title: '现代', value: '%E7%8F%BE%E4%BB%A3'}, {title: '大男主', value: '%E5%A4%A7%E7%94%B7%E4%B8%BB'}, {title: '身份反转', value: '%E8%BA%AB%E4%BB%BD%E5%8F%8D%E8%BD%89'}, {title: '都市', value: 'urban'}, {title: '金手指', value: '%E9%87%91%E6%89%8B%E6%8C%87'}, {title: '现实', value: '%E7%8F%BE%E5%AF%A6'}, {title: '小人物', value: '%E5%B0%8F%E4%BA%BA%E7%89%A9'}, {title: '先婚后爱', value: '%E5%85%88%E5%A9%9A%E5%BE%8C%E6%84%9B'}, {title: '重生', value: 'rebirth'}, {title: '打脸反击', value: '%E6%89%93%E8%87%89%E5%8F%8D%E6%93%8A'}
      ]},
      {name: 'genre_shotshort', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['shotshort']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '都市', value: 'urban'}, {title: 'BG', value: 'bg'}, {title: '背叛', value: '%E8%83%8C%E5%8F%9B'}, {title: '言情', value: '%E8%A8%80%E6%83%85'}, {title: '虐恋', value: '%E8%99%90%E6%88%80'}, {title: '离婚', value: '%E9%9B%A2%E5%A9%9A'}, {title: '隐藏身份', value: '%E9%9A%B1%E8%97%8F%E8%BA%AB%E4%BB%BD'}, {title: '天才', value: '%E5%A4%A9%E6%89%8D'}, {title: '命定', value: '%E5%91%BD%E5%AE%9A'}, {title: '现实主义', value: '%E7%8F%BE%E5%AF%A6%E4%B8%BB%E7%BE%A9'}, {title: '三角恋', value: 'love-triangle'}
      ]},
      {name: 'genre_dramabite', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['dramabite']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '总裁', value: 'ceo'}
      ]},
      {name: 'genre_meloshort', title: '题材', type: 'enumeration', value: 'all',
        belongTo: {paramName: 'studio', value: ['meloshort']}, enumOptions: [
        {title: '全部类型', value: 'all'}, {title: '逆袭', value: 'counterattack'}, {title: '都市', value: 'urban'}, {title: '古装', value: 'historical'}, {title: '隐藏身份', value: '%E9%9A%B1%E8%97%8F%E8%BA%AB%E4%BB%BD'}, {title: '穿越', value: '%E7%A9%BF%E8%B6%8A'}, {title: '反击', value: '%E5%8F%8D%E6%93%8A'}
      ]},
      {name: 'page', title: '页码', type: 'page'}
    ]},
    {id: 'genres', title: '海外短剧题材', functionName: 'loadGenres', cacheDuration: 600, params: [
      {name: 'genre', title: '题材', type: 'enumeration', value: 'urban', enumOptions: [
        {title: '都市', value: 'urban'}, {title: '爱情', value: 'romance'},
        {title: '复仇', value: '%E5%BE%A9%E4%BB%87'}, {title: '甜宠', value: '%E7%94%9C%E5%AF%B5'},
        {title: '爽剧', value: '%E7%88%BD%E5%8A%87'}, {title: '逆袭', value: '%E9%80%86%E8%A5%B2'},
        {title: '大女主', value: '%E5%A4%A7%E5%A5%B3%E4%B8%BB'}, {title: '家庭', value: 'family'},
        {title: '家庭伦理', value: 'family-ethics'}, {title: '重生', value: 'rebirth'},
        {title: '商战', value: 'business-war'}, {title: '朋友变恋人', value: 'friends-to-lovers'},
        {title: '豪门', value: 'high-society'}, {title: '三角恋', value: 'love-triangle'},
        {title: '身份误会', value: 'mistaken-identities'}, {title: '权力差', value: 'power-imbalance'},
        {title: '宫廷', value: 'royal-court'}, {title: '乡村', value: 'rural-life'},
        {title: '系统任务', value: 'system-quests'}, {title: '动作', value: 'action'}
      ]},
      {name: 'page', title: '页码', type: 'page'}
    ]},
    {id: 'loadResource', title: '海外短剧线路', functionName: 'loadResource', type: 'stream',
      cacheDuration: 0, params: []}
  ],
  search: {id: 'search', title: '搜索海外短剧', functionName: 'search', params: [
    {name: 'keyword', title: '关键词', type: 'input'},
    {name: 'page', title: '页码', type: 'page'}
  ]}
};

// 数据源只用繁中目录：zh-TW 优先；站方没有 zh-HK 目录，个别条目若标成
// zh-HK / 粤语字幕，只在详情和线路名里如实标注，不混标成繁中。
const SITE = 'https://freedramareels.com';
const BASE = SITE + '/zh-hant';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY = 'shortdrama.proxy';
const TICKET_KEY = 'shortdrama.ticket';
const TICKET_TTL = 10 * 60 * 60 * 1000; // cookie 12 小时，提前 2 小时刷新
const IMAGE_HEADERS = {'User-Agent': UA, Referer: BASE + '/'};
const RANKINGS = {
  'top-week': 1, 'top-today': 1, 'top-month': 1, trending: 1, rising: 1,
  popular: 1, new: 1, latest: 1, complete: 1, dubbed: 1
};
const STUDIOS = {
  pinedrama: 'PineDrama', reelshort: 'ReelShort', dramabox: 'DramaBox', netshort: 'NetShort',
  luminareels: 'LuminaReels', freereels: 'FreeReels', flickreels: 'FlickReels',
  moboreels: 'MoboReels', idrama: 'iDrama', vibeshort: 'VibeShort', stardust: 'StarDust',
  vigloo: 'Vigloo', cubetv: 'CubeTV', happyshort: 'HappyShort', rapidtv: 'RapidTV',
  microdrama: 'MicroDrama', shortbox: 'ShortBox', sarostv: 'SarosTV', reelife: 'Reelife',
  shotshort: 'ShotShort', bonustv: 'BonusTV', dramabite: 'DramaBite', starshort: 'StarShort',
  meloshort: 'MeloShort', radreels: 'RadReels', fundrama: 'FunDrama',
  shortwave: 'ShortWave', minishort: 'MiniShort'
};
const GENRES = {
  urban: 1, romance: 1, family: 1, 'family-ethics': 1, rebirth: 1, 'business-war': 1,
  'friends-to-lovers': 1, 'high-society': 1, 'love-triangle': 1,
  'mistaken-identities': 1, 'power-imbalance': 1, 'royal-court': 1, 'rural-life': 1,
  'system-quests': 1, action: 1,
  '%E5%BE%A9%E4%BB%87': 1, '%E7%94%9C%E5%AF%B5': 1, '%E7%88%BD%E5%8A%87': 1,
  '%E9%80%86%E8%A5%B2': 1, '%E5%A4%A7%E5%A5%B3%E4%B8%BB': 1
};
// 有类型标签的平台及其真实题材选项（2026-12-12 逐平台抽 24 部详情聚合频次）；
// 不在此表的平台站方无/极少类型标签，平台入口不显示题材框，避免必空筛选。
const STUDIO_GENRES = {
  pinedrama: ['family', 'urban', 'rural-life', 'revenge', 'cultivation', 'slice-of-life', 'family-ethics', 'action', 'power-imbalance', 'system-quests', 'love-triangle', 'business-war'],
  dramabox: ['%E7%8F%BE%E4%BB%A3', '%E6%89%93%E8%87%89%E5%8F%8D%E6%93%8A', '%E8%BA%AB%E4%BB%BD%E5%8F%8D%E8%BD%89', 'revenge', '%E5%A4%A7%E5%A5%B3%E4%B8%BB', 'rebirth', '%E5%BC%B7%E8%80%85%E5%9B%9E%E6%AD%B8', '%E9%87%91%E6%89%8B%E6%8C%87', '%E7%8D%A8%E7%AB%8B%E5%A5%B3%E6%80%A7', '%E5%87%BA%E8%BB%8C', '%E8%A8%80%E6%83%85', 'love-triangle'],
  luminareels: ['family', 'fantasy', 'romance', 'ceo', 'marriage', 'rebirth'],
  flickreels: ['counterattack', '%E8%99%90%E6%B8%A3', '%E6%95%91%E8%B4%96', 'rebirth', '%E8%84%AB%E9%9B%A2%E8%8B%A6%E6%B5%B7', '%E8%BC%95%E5%96%9C%E5%8A%87', '%E9%87%8D%E9%80%A2', '%E5%A5%B3%E6%80%A7%E6%88%90%E9%95%B7', '%E5%8F%8D%E8%BD%89', '%E8%81%B7%E5%A0%B4'],
  idrama: ['counterattack', '%E7%88%BD%E5%8A%87', 'revenge', 'billionaire', '%E6%95%91%E8%B4%96', '%E7%A7%98%E5%AF%86', '%E8%BF%BD%E5%A6%BB%E7%81%AB%E8%91%AC%E5%A0%B4', 'rebirth', '%E5%A4%A7%E5%A5%B3%E4%B8%BB', '%E7%94%9C%E5%AF%B5', 'werewolf', 'fantasy'],
  vigloo: ['romance', '%E5%8A%87%E6%83%85%E7%89%87', '%E7%A6%81%E5%BF%8C%E4%B9%8B%E6%88%80', 'love-triangle', '%E7%A7%98%E5%AF%86%E8%BA%AB%E4%BB%BD', '%E5%84%84%E8%90%AC%E5%AF%8C%E7%BF%81', '%E7%B8%BD%E8%A3%81%E7%B3%BB%E5%88%97', 'fantasy', '%E6%A0%A1%E5%9C%92%E5%8A%87', '%E8%83%8C%E5%8F%9B', '%E5%AF%A6%E5%A2%83%E7%AF%80%E7%9B%AE', '%E5%91%BD%E9%81%8B'],
  cubetv: ['romance', '%E7%A6%81%E5%BF%8C%E6%88%80', '%E7%8E%84%E5%B9%BB', 'revenge', '%E5%A5%B3%E5%A5%B3', 'billionaire', '%E7%B3%BB%E7%B5%B1', 'ceo', 'love-triangle', 'counterattack', 'werewolf', 'historical'],
  shortbox: ['family', 'romance', 'medical-drama', 'fantasy', 'marriage', 'historical'],
  reelife: ['revenge', 'counterattack', '%E7%8F%BE%E4%BB%A3', '%E5%A4%A7%E7%94%B7%E4%B8%BB', '%E8%BA%AB%E4%BB%BD%E5%8F%8D%E8%BD%89', 'urban', '%E9%87%91%E6%89%8B%E6%8C%87', '%E7%8F%BE%E5%AF%A6', '%E5%B0%8F%E4%BA%BA%E7%89%A9', '%E5%85%88%E5%A9%9A%E5%BE%8C%E6%84%9B', 'rebirth', '%E6%89%93%E8%87%89%E5%8F%8D%E6%93%8A'],
  shotshort: ['urban', 'bg', '%E8%83%8C%E5%8F%9B', '%E8%A8%80%E6%83%85', '%E8%99%90%E6%88%80', '%E9%9B%A2%E5%A9%9A', '%E9%9A%B1%E8%97%8F%E8%BA%AB%E4%BB%BD', '%E5%A4%A9%E6%89%8D', '%E5%91%BD%E5%AE%9A', '%E7%8F%BE%E5%AF%A6%E4%B8%BB%E7%BE%A9', 'love-triangle'],
  dramabite: ['ceo'],
  meloshort: ['counterattack', 'urban', 'historical', '%E9%9A%B1%E8%97%8F%E8%BA%AB%E4%BB%BD', '%E7%A9%BF%E8%B6%8A', '%E5%8F%8D%E6%93%8A'],
};
let ticketPromise = null;

function clean(value) {
  return String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function positive(value) { return /^[1-9]\d*$/.test(String(value || '')); }
function pageOf(value) { return positive(value) ? Number(value) : 1; }
function http(value) {
  return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(String(value || ''));
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
function prefix(value) {
  const raw = clean(value), p = raw.replace(/\/+$/, '');
  if (!p && !raw) return '';
  if (!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p) ||
      /(?:^|\/)\.{1,2}(?:\/|$)/.test(p)) {
    throw Error('[海外短剧] 请填写有效的前置代理根地址，不要包含查询参数');
  }
  return p + '/';
}
async function storeGet(key) {
  const storage = Widget.storage;
  if (!storage) return undefined;
  if (typeof storage.get === 'function') return await storage.get(key);
  if (typeof storage.getItem === 'function') return await storage.getItem(key);
  return undefined;
}
async function storeSet(key, value) {
  const storage = Widget.storage;
  if (!storage) return;
  if (typeof storage.set === 'function') { await storage.set(key, value); return; }
  if (typeof storage.setItem === 'function') await storage.setItem(key, value);
}
async function storeRemove(key) {
  const storage = Widget.storage;
  if (!storage) return;
  if (typeof storage.remove === 'function') { await storage.remove(key); return; }
  if (typeof storage.removeItem === 'function') await storage.removeItem(key);
}
async function setting(params, required) {
  if (params && params.proxy != null) {
    const p = prefix(params.proxy);
    if (required && !p) throw Error('[海外短剧] 该条目使用前置代理，请刷新片库');
    await storeSet(PROXY_KEY, p);
    return p;
  }
  const p = prefix(await storeGet(PROXY_KEY));
  if (required && !p) throw Error('[海外短剧] 前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function via(proxy, url) {
  if (!http(url)) throw Error('[海外短剧] 无效的资源地址');
  return !proxy || url.startsWith(proxy) ? url : proxy + url;
}
function absolute(value, base) {
  let url = clean(value);
  if (!url) return '';
  if (url.startsWith('//')) url = 'https:' + url;
  else if (!http(url)) url = (base || SITE) + (url.startsWith('/') ? url : '/' + url);
  return http(url) ? url : '';
}
function statusOf(error) {
  const match = /HTTP\s+(\d{3})/i.exec(clean(error && error.message));
  return match ? Number(match[1]) : Number(error && error.status) || 0;
}
async function request(proxy, url, options) {
  options = options || {};
  let response;
  try {
    response = await Widget.http.request({
      url: via(proxy, url), method: options.method || 'GET',
      data: options.data, params: options.params,
      headers: {'User-Agent': UA, ...(options.headers || {})},
      timeout: options.timeout || 20, allow_redirects: !proxy, decodable: false
    });
  } catch (error) {
    const status = statusOf(error);
    const wrapped = Error('[海外短剧] ' + (options.label || '请求') + '失败：' +
      (clean(error && error.message) || '网络错误'));
    wrapped.status = status;
    throw wrapped;
  }
  if (proxy && http(response && response.url) && !response.url.startsWith(proxy)) {
    throw Error('[海外短剧] 请求离开了前置代理');
  }
  const status = Number(response && (response.statusCode || response.status || 200));
  if (status < 200 || status >= 300) {
    const wrapped = Error('[海外短剧] ' + (options.label || '请求') + '返回 HTTP ' + status);
    wrapped.status = status;
    throw wrapped;
  }
  return response;
}
async function getText(proxy, url, options) {
  const response = await request(proxy, url, options);
  if (typeof (response && response.data) !== 'string') {
    throw Error('[海外短剧] ' + ((options && options.label) || '请求') + '未返回文本');
  }
  return response.data;
}
function jsonData(response, label) {
  let data = response && response.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (error) {
      throw Error('[海外短剧] ' + label + '未返回 JSON');
    }
  }
  if (!data || typeof data !== 'object') throw Error('[海外短剧] ' + label + '返回了无效数据');
  return data;
}
function target(arg) {
  if (typeof arg === 'string') return {value: arg, params: {}};
  if (arg && typeof arg === 'object') {
    return {value: arg.link != null ? arg.link : arg.id, params: arg};
  }
  return {value: undefined, params: {}};
}
// link 形状：
//   sd:detail:<id>:<slug>[:via]
//   sd:play:<id>:<slug>:<episode>:<tw|hk|dub>:<studioSlug|->[:via]
function owned(raw) {
  const parts = String(raw || '').split(':');
  if (parts[0] !== 'sd' || (parts[1] !== 'detail' && parts[1] !== 'play')) return null;
  let viaProxy = false;
  if (parts[parts.length - 1] === 'via') { viaProxy = true; parts.pop(); }
  if (!/^\d+$/.test(parts[2] || '') || !parts[3]) return null;
  let slug;
  try { slug = decodeURIComponent(parts[3]); } catch (error) { return null; }
  if (!slug || /[\s/?#]/.test(slug)) return null;
  if (parts[1] === 'detail') {
    if (parts.length !== 4) return null;
    return {kind: 'detail', id: parts[2], slug, via: viaProxy};
  }
  if (parts.length !== 7 || !positive(parts[4]) ||
      !['tw', 'hk', 'dub'].includes(parts[5]) || !/^[a-z\d-]+$/i.test(parts[6] || '')) return null;
  return {kind: 'play', id: parts[2], slug, episode: Number(parts[4]),
    lang: parts[5], studio: parts[6] === '-' ? '' : parts[6].toLowerCase(), via: viaProxy};
}
function detailLink(id, slug, proxy) {
  return 'sd:detail:' + (positive(id) ? id : '0') + ':' + encodeURIComponent(slug) +
    (proxy ? ':via' : '');
}
function playLink(id, slug, episode, lang, studio, proxy) {
  return 'sd:play:' + id + ':' + encodeURIComponent(slug) + ':' + episode + ':' +
    lang + ':' + (studio || '-') + (proxy ? ':via' : '');
}
function languageLabel(lang) {
  if (lang === 'hk') return '粤语字幕（zh-HK）';
  if (lang === 'dub') return '繁中 · 国语配音';
  return '繁中字幕（zh-TW）';
}
function cardItems(html, proxy, studioName) {
  const $ = Widget.html.load(html), out = [], seen = new Set();
  $('a.kart').each((_, el) => {
    const node = $(el), href = clean(node.attr('href'));
    const match = /^\/zh-hant\/series\/([^/?#]+)$/.exec(href);
    if (!match) return;
    let slug;
    try { slug = decodeURIComponent(match[1]); } catch (error) { slug = match[1]; }
    const img = node.find('img').first();
    const title = clean(node.find('.ad').first().text()) || clean(img.attr('alt'));
    if (!slug || !title || seen.has(slug)) return;
    seen.add(slug);
    const poster = absolute(img.attr('src'));
    const idMatch = /\/k\/(\d+)-\d+\.webp(?:[?#]|$)/.exec(poster);
    const episodes = clean(node.find('.eps').first().text());
    const link = detailLink(idMatch ? idMatch[1] : '0', slug, proxy);
    const subtitle = [studioName, episodes, '繁中字幕'].filter(Boolean).join(' · ');
    out.push({
      id: link, link, type: 'url', mediaType: 'tv', title, subtitle,
      description: '繁體中文（zh-TW）' + (episodes ? ' · ' + episodes : ''),
      posterPath: poster ? via(proxy, poster) : '', coverUrl: poster ? via(proxy, poster) : '',
      coverRatio: 0.75, headers: IMAGE_HEADERS, customHeaders: IMAGE_HEADERS,
      durationText: episodes, episodeText: episodes, language: 'zh-TW'
    });
  });
  return out;
}
async function catalogPage(proxy, path, page, studioName) {
  const url = BASE + path + (page > 1 ? '?page=' + page : '');
  let html;
  try {
    html = await getText(proxy, url, {label: '片库', headers: {Referer: BASE + '/'}});
  } catch (error) {
    if (page > 1 && statusOf(error) === 404) return null;
    throw error;
  }
  return cardItems(html, proxy, studioName);
}
async function loadCatalog(params, path, studioName) {
  const proxy = await setting(params);
  const page = pageOf(params.page);
  const items = await catalogPage(proxy, path, page, studioName);
  if (!items) return [];
  if (!items.length && page === 1) throw Error('[海外短剧] 没有识别到片库页面，站点结构可能已变化');
  return items;
}
// 站点不支持平台×题材组合路径（/studio/x/genre/y 404、query 参数被忽略），
// 卡片也不带另一维标记。双维筛选时逐页扫描基础目录，逐条读详情页
// dl.kunye 里的片商/類型 slug 精确匹配，攒满 24 条或扫满 4 页停；
// 游标存 storage，下一页接着扫，不重不漏。单维（全部）走原目录直出。
// 站方类型标签按平台来源不齐且 taxonomy 各异：只有 STUDIO_GENRES 里的
// 平台在入口显示各自真实题材框（belongTo），其余平台不给题材框。
// 同义标签在不同平台 slug 不同（英文/繁体混用），匹配时整组互认。
const GENRE_ALIAS_GROUPS = [
  ['counterattack', '逆襲'], ['romance', '愛情'], ['revenge', '復仇'],
  ['family', '家庭'], ['urban', '都市'], ['billionaire', '豪門'],
  ['隱藏身份', '隱藏身分'], ['先婚後愛', '先婚后愛', '先婚后爱'],
  ['系統', '系统'], ['love-triangle', '三角戀'], ['身份反轉', '身分反轉'],
  ['命中註定', '命中注定'], ['ceo', '總裁'], ['rebirth', '重生'],
  ['historical', '古裝'], ['fantasy', '奇幻'], ['marriage', '婚姻'],
  ['medical-drama', '醫療']
];
const GENRE_ALIASES = {};
for (const group of GENRE_ALIAS_GROUPS) for (const slug of group) GENRE_ALIASES[slug] = group;
const metaCache = new Map();
function slugOf(item) {
  const parts = String(item.link || '').split(':');
  try { return decodeURIComponent(parts[3] || ''); } catch (error) { return ''; }
}
async function detailMeta(proxy, slug) {
  if (metaCache.has(slug)) return metaCache.get(slug);
  let meta = null;
  for (let attempt = 0; attempt < 2 && !meta; attempt++) {
    if (attempt) await sleep(800);
    try {
    const html = await getText(proxy, BASE + '/series/' + encodeURIComponent(slug),
      {label: '详情', headers: {Referer: BASE + '/'}});
    const dl = /<dl class="kunye">([\s\S]*?)<\/dl>/.exec(html);
    if (dl) {
      const genres = [];
      const re = /href="\/zh-hant\/genre\/([^"]+)"/g;
      let m;
      while ((m = re.exec(dl[1]))) {
        try { genres.push(decodeURIComponent(m[1])); } catch (error) { genres.push(m[1]); }
      }
      const studio = /href="\/zh-hant\/studio\/([^"]+)"/.exec(dl[1]);
      meta = {genres, studio: studio ? studio[1].toLowerCase() : ''};
    }
    } catch (error) { meta = null; }
  }
  if (metaCache.size > 400) metaCache.clear();
  metaCache.set(slug, meta);
  return meta;
}
function genreMatches(meta, genre) {
  if (!meta) return false;
  let want = genre;
  try { want = decodeURIComponent(genre); } catch (error) { /* keep raw */ }
  const group = GENRE_ALIASES[want] || [want];
  return group.some(slug => meta.genres.includes(slug));
}
async function loadCombo(params, path, studioName, match, matchKey) {
  const proxy = await setting(params);
  const page = pageOf(params.page);
  const cursorKey = 'shortdrama.combo.' + path + '|' + matchKey;
  let start = 1;
  if (page > 1) {
    start = (page - 1) * 2 + 1;
    try {
      const saved = JSON.parse(await storeGet(cursorKey) || 'null');
      if (saved && saved.page === page - 1 && positive(saved.next)) start = saved.next;
    } catch (error) { /* 游标损坏就用固定窗口 */ }
  }
  const seen = new Set(), out = [];
  let scanned = 0, exhausted = false;
  for (let basePage = start; basePage < start + 4 && out.length < 24; basePage++) {
    const items = await catalogPage(proxy, path, basePage, studioName);
    scanned = basePage;
    if (!items || !items.length) { exhausted = true; break; }
    const cards = items.filter(item => {
      const slug = slugOf(item);
      if (!slug || seen.has(slug)) return false;
      seen.add(slug);
      return true;
    });
    for (let i = 0; i < cards.length && out.length < 36; i += 6) {
      const batch = cards.slice(i, i + 6);
      const metas = await Promise.all(batch.map(item => detailMeta(proxy, slugOf(item))));
      batch.forEach((item, index) => { if (match(metas[index])) out.push(item); });
    }
  }
  if (!seen.size && page === 1) {
    throw Error('[海外短剧] 没有识别到片库页面，站点结构可能已变化');
  }
  await storeSet(cursorKey, JSON.stringify({page, next: exhausted ? scanned : scanned + 1}));
  return out;
}
async function loadRankings(params) {
  params = params || {};
  const category = clean(params.category || 'top-week');
  if (!RANKINGS[category]) return [];
  return loadCatalog(params, '/' + category, category === 'dubbed' ? '国语配音' : '');
}
async function loadStudios(params) {
  params = params || {};
  const studio = clean(params.studio || 'pinedrama').toLowerCase();
  if (!STUDIOS[studio]) return [];
  // 题材框按平台独立（genre_<平台>，belongTo 控制显示）；无标签平台没有
  // 题材框，只读当前平台的参数，旧版保存的 genre 值一律忽略。
  const allowed = STUDIO_GENRES[studio];
  const genre = allowed ? clean(params['genre_' + studio] || 'all') : 'all';
  if (genre === 'all') return loadCatalog(params, '/studio/' + studio, STUDIOS[studio]);
  if (!allowed.includes(genre)) return [];
  return loadCombo(params, '/studio/' + studio, STUDIOS[studio],
    meta => genreMatches(meta, genre), genre);
}
async function loadGenres(params) {
  params = params || {};
  const genre = clean(params.genre || 'urban');
  if (!GENRES[genre]) return [];
  // 题材入口不再叠平台维度：无标签平台在题材下必空，平台筛选走平台入口。
  return loadCatalog(params, '/genre/' + genre, '');
}
async function search(params) {
  params = params || {};
  const proxy = await setting(params);
  const keyword = clean(params.keyword);
  if (!keyword || pageOf(params.page) > 1) return []; // 站内搜索不分页，一次最多 60 条
  const traditional = toTraditional(keyword);
  const queries = traditional === keyword ? [keyword] : [traditional, keyword];
  for (const query of queries) {
    const html = await getText(proxy, BASE + '/search?q=' + encodeURIComponent(query),
      {label: '搜索', headers: {Referer: BASE + '/'}});
    const items = cardItems(html, proxy, '');
    if (items.length) return items;
  }
  return [];
}
// 简体搜索自动转繁体：站内 zh-hant 目录只认繁体标题，简体全名搜不到。
// 对照表源自 OpenCC STCharacters（Apache-2.0），只保留 BMP 单字映射。
const S2T_PAIRS = '㐷傌㐹㑶㐽偑㑇㑳㑈倲㑔㑯㑩儸㓥劏㓰劃㔉劚㖊噚㖞喎㘎㘚㚯㜄㛀媰㛣㜏㛤孋㟆㠏㟥嵾㡎幓㤘㥮㤽懤㥪慺㧏掆㧐㩳㧑撝㧟擓㧰擽㨫㩜㭎棡'
  + '㭏椲㭤樢㭴樫㱩殰㱮殨㲿瀇㳔濧㳕灡㳠澾㳡濄㳽瀰㴋潚㶉鸂㶶燶㶽煱㺍獱㻅璯䀥䁻䁖瞜䂵碽䃅磾䅉稏䅟穇䇲筴䉤籔䌶䊷䌷紬䌸縳䌹絅䌺䋙'
  + '䌻䋚䌼綐䌽綵䌾䋻䌿䋹䍀繿䍁繸䍠䍦䎬䎱䏝膞䓓薵䓕薳䓖藭䓨罃䗖螮䙌䙡䙓襬䜣訢䜤鿁䜧䜀䜩讌䝙貙䞍䝼䞐賰䟢躎䥺釾䥽鏺䥾䥱䦂䥇䦃鐯'
  + '䦅鐥䦆钁䦶䦛䦷䦟䩄靦䯄騧䯅䯀䲝䱽䲟鮣䲠鰆䲡鰌䲢鰧䲣䱷䴓鳾䴔鵁䴕鴷䴖鶄䴗鶪䴘鷉䴙鸊䶮龑万萬与與丑醜专專业業丛叢东東丝絲丢丟'
  + '两兩严嚴丧喪个個丰豐临臨为爲丽麗举舉么麼义義乌烏乐樂乔喬习習乡鄉书書买買乱亂争爭于於亏虧云雲亘亙亚亞产產亩畝亲親亵褻亸嚲'
  + '亿億仅僅仆僕从從仑侖仓倉仪儀们們价價众衆优優伙夥会會伛傴伞傘伟偉传傳伡俥伣俔伤傷伥倀伦倫伧傖伪僞伫佇体體余餘佣傭佥僉侠俠'
  + '侣侶侥僥侦偵侧側侨僑侩儈侪儕侬儂侭儘俣俁俦儔俨儼俩倆俪儷俫倈俭儉债債倾傾偬傯偻僂偾僨偿償傤儎傥儻傧儐储儲傩儺儿兒兑兌兖兗'
  + '党黨兰蘭关關兴興兹茲养養兽獸冁囅内內冈岡册冊写寫军軍农農冯馮冲衝决決况況冻凍净淨凄悽准準凉涼减減凑湊凛凜几幾凤鳳凫鳧凭憑'
  + '凯凱凶兇击擊凿鑿刍芻划劃刘劉则則刚剛创創删刪别別刬剗刭剄刹剎刽劊刾㓨刿劌剀剴剂劑剐剮剑劍剥剝剧劇劝勸办辦务務劢勱动動励勵'
  + '劲勁劳勞势勢勋勳勚勩匀勻匦匭匮匱区區医醫华華协協单單卖賣占佔卢盧卤滷卧臥卫衛却卻卺巹厂廠厅廳历歷厉厲压壓厌厭厍厙厐龎厕廁'
  + '厘釐厢廂厣厴厦廈厨廚厩廄厮廝县縣叁叄参參叆靉叇靆双雙发發变變叙敘叠疊台臺叶葉号號叹嘆叽嘰吁籲吃喫后後吓嚇吕呂吗嗎吨噸听聽'
  + '启啓吴吳呐吶呒嘸呓囈呕嘔呖嚦呗唄员員呙咼呛嗆呜嗚咏詠咙嚨咛嚀咝噝咤吒咨諮咸鹹响響哑啞哒噠哓嘵哔嗶哕噦哗譁哙噲哜嚌哝噥哟喲'
  + '唇脣唛嘜唝嗊唠嘮唡啢唢嗩唤喚啧嘖啬嗇啭囀啮齧啯嘓啰囉啴嘽啸嘯喷噴喽嘍喾嚳嗫囁嗳噯嘘噓嘤嚶嘱囑噜嚕嚣囂团團园園囱囪围圍囵圇'
  + '国國图圖圆圓圣聖圹壙场場坏壞块塊坚堅坛壇坜壢坝壩坞塢坟墳坠墜垄壟垅壠垆壚垒壘垦墾垩堊垫墊垭埡垯墶垱壋垲塏垴堖埘塒埙壎埚堝'
  + '堑塹堕墮塆壪墙牆壮壯声聲壳殼壶壺壸壼处處备備复復够夠头頭夸誇夹夾夺奪奁奩奂奐奋奮奖獎奥奧妆妝妇婦妈媽妩嫵妪嫗妫嬀姗姍姹奼'
  + '娄婁娅婭娆嬈娇嬌娈孌娱娛娲媧娴嫺婳嫿婴嬰婵嬋婶嬸媪媼媭嬃嫒嬡嫔嬪嫱嬙嬷嬤孙孫学學孪孿宁寧宝寶实實宠寵审審宪憲宫宮宽寬宾賓'
  + '寝寢对對寻尋导導寿壽将將尔爾尘塵尝嘗尧堯尴尷尸屍尽盡层層屃屓屉屜届屆属屬屡屢屦屨屿嶼岁歲岂豈岖嶇岗崗岘峴岚嵐岛島岩巖岭嶺'
  + '岳嶽岽崬岿巋峃嶨峄嶧峡峽峣嶢峤嶠峥崢峦巒峰峯崂嶗崃崍崄嶮崭嶄嵘嶸嵚嶔嵝嶁巅巔巩鞏巯巰币幣帅帥师師帏幃帐帳帘簾帜幟带帶帧幀'
  + '帮幫帱幬帻幘帼幗幂冪干幹并並广廣庄莊庆慶床牀庐廬庑廡库庫应應庙廟庞龐废廢庼廎廪廩开開异異弃棄弑弒张張弥彌弪弳弯彎弹彈强強'
  + '归歸当當录錄彟彠彦彥彨彲彻徹征徵径徑徕徠忆憶忏懺忧憂忾愾怀懷态態怂慫怃憮怄慪怅悵怆愴怜憐总總怼懟怿懌恋戀恒恆恳懇恶惡恸慟'
  + '恹懨恺愷恻惻恼惱恽惲悦悅悫愨悬懸悭慳悮悞悯憫惊驚惧懼惨慘惩懲惫憊惬愜惭慚惮憚惯慣愠慍愤憤愦憒愿願慑懾慭憖懑懣懒懶懔懍戆戇'
  + '戋戔戏戲戗戧战戰戬戩戯戱户戶扑撲执執扩擴扪捫扫掃扬揚扰擾抚撫抛拋抟摶抠摳抡掄抢搶护護报報担擔拟擬拢攏拣揀拥擁拦攔拧擰拨撥'
  + '择擇挂掛挚摯挛攣挜掗挝撾挞撻挟挾挠撓挡擋挢撟挣掙挤擠挥揮挦撏捝挩捞撈损損捡撿换換捣搗据據掳擄掴摑掷擲掸撣掺摻掼摜揽攬揾搵'
  + '揿撳搀攙搁擱搂摟搄揯搅攪携攜摄攝摅攄摆擺摇搖摈擯摊攤撄攖撑撐撵攆撷擷撸擼撺攛擜㩵擞擻攒攢敌敵敚敓敛斂敩斆数數斋齋斓斕斗鬥'
  + '斩斬断斷无無旧舊时時旷曠旸暘昙曇昵暱昼晝昽曨显顯晋晉晒曬晓曉晔曄晕暈晖暉暂暫暧曖术術朴樸机機杀殺杂雜权權杠槓条條来來杨楊'
  + '杩榪杰傑极極构構枞樅枢樞枣棗枥櫪枧梘枨棖枪槍枫楓枭梟柜櫃柠檸柽檉栀梔栅柵标標栈棧栉櫛栊櫳栋棟栌櫨栎櫟栏欄树樹栖棲样樣栾欒'
  + '桠椏桡橈桢楨档檔桤榿桥橋桦樺桧檜桨槳桩樁桪樳梦夢梼檮梾棶梿槤检檢棁梲棂欞椁槨椝槼椟櫝椠槧椢槶椤欏椫樿椭橢椮槮楼樓榄欖榅榲'
  + '榇櫬榈櫚榉櫸榝樧槚檟槛檻槟檳槠櫧横橫樯檣樱櫻橥櫫橱櫥橹櫓橼櫞檩檁欢歡欤歟欧歐歼殲殁歿殇殤残殘殒殞殓殮殚殫殡殯殴毆毁毀毂轂'
  + '毕畢毙斃毡氈毵毿氇氌气氣氢氫氩氬氲氳汇匯汉漢汤湯汹洶沄澐沟溝没沒沣灃沤漚沥瀝沦淪沧滄沨渢沩潙沪滬泞濘泪淚泶澩泷瀧泸瀘泺濼'
  + '泻瀉泼潑泽澤泾涇洁潔洒灑洼窪浃浹浅淺浆漿浇澆浈湞浉溮浊濁测測浍澮济濟浏瀏浐滻浑渾浒滸浓濃浔潯浕濜涂塗涌湧涚涗涛濤涝澇涞淶'
  + '涟漣涠潿涡渦涢溳涣渙涤滌润潤涧澗涨漲涩澀淀澱渊淵渌淥渍漬渎瀆渐漸渑澠渔漁渖瀋渗滲温溫游遊湾灣湿溼溁濚溃潰溅濺溆漵溇漊滗潷'
  + '滚滾滞滯滟灩滠灄满滿滢瀅滤濾滥濫滦灤滨濱滩灘滪澦潆瀠潇瀟潋瀲潍濰潜潛潴瀦澛瀂澜瀾濑瀨濒瀕灏灝灭滅灯燈灵靈灶竈灾災灿燦炀煬'
  + '炉爐炖燉炜煒炝熗点點炼煉炽熾烁爍烂爛烃烴烛燭烟煙烦煩烧燒烨燁烩燴烫燙烬燼热熱焕煥焖燜焘燾煴熅熏燻爱愛爷爺牍牘牦犛牵牽牺犧'
  + '犊犢状狀犷獷犸獁犹猶狈狽狝獮狞獰独獨狭狹狮獅狯獪狰猙狱獄狲猻猃獫猎獵猕獼猡玀猪豬猫貓猬蝟献獻獭獺玑璣玙璵玚瑒玛瑪玮瑋环環'
  + '现現玱瑲玺璽珐琺珑瓏珰璫珲琿琎璡琏璉琐瑣琼瓊瑶瑤瑷璦瑸璸璎瓔瓒瓚瓮甕瓯甌电電画畫畅暢畴疇疖癤疗療疟瘧疠癘疡瘍疬癧疭瘲疮瘡'
  + '疯瘋疱皰疴痾痈癰痉痙痒癢痖瘂痨癆痪瘓痫癇痴癡瘅癉瘆瘮瘗瘞瘘瘻瘪癟瘫癱瘾癮瘿癭癞癩癣癬癫癲皂皁皑皚皱皺皲皸盏盞盐鹽监監盖蓋'
  + '盗盜盘盤眍瞘眦眥眬矓睁睜睐睞睑瞼瞆瞶瞒瞞瞩矚矫矯矶磯矾礬矿礦砀碭码碼砖磚砗硨砚硯砜碸砺礪砻礱砾礫础礎硁硜硕碩硖硤硗磽硙磑'
  + '硚礄确確硵磠碍礙碛磧碜磣碱鹼礼禮祃禡祎禕祢禰祯禎祷禱祸禍禀稟禄祿禅禪离離秃禿秆稈种種秘祕积積称稱秽穢秾穠稆穭税稅稣穌稳穩'
  + '穑穡穞穭穷窮窃竊窍竅窎窵窑窯窜竄窝窩窥窺窦竇窭窶竖豎竞競笃篤笋筍笔筆笕筧笺箋笼籠笾籩筑築筚篳筛篩筜簹筝箏筹籌筼篔签籤筿篠'
  + '简簡箓籙箦簀箧篋箨籜箩籮箪簞箫簫篑簣篓簍篮籃篯籛篱籬簖籪籁籟籴糴类類籼秈粜糶粝糲粤粵粪糞粮糧粽糉糁糝糇餱糍餈紧緊絷縶緼縕'
  + '縆緪纟糹纠糾纡紆红紅纣紂纤纖纥紇约約级級纨紈纩纊纪紀纫紉纬緯纭紜纮紘纯純纰紕纱紗纲綱纳納纴紝纵縱纶綸纷紛纸紙纹紋纺紡纻紵'
  + '纼紖纽紐纾紓线線绀紺绁紲绂紱练練组組绅紳细細织織终終绉縐绊絆绋紼绌絀绍紹绎繹经經绐紿绑綁绒絨结結绔絝绕繞绖絰绗絎绘繪给給'
  + '绚絢绛絳络絡绝絕绞絞统統绠綆绡綃绢絹绣繡绤綌绥綏绦絛继繼绨綈绩績绪緒绫綾绬緓续續绮綺绯緋绰綽绱鞝绲緄绳繩维維绵綿绶綬绷繃'
  + '绸綢绹綯绺綹绻綣综綜绽綻绾綰绿綠缀綴缁緇缂緙缃緗缄緘缅緬缆纜缇緹缈緲缉緝缊縕缋繢缌緦缍綞缎緞缏緶缐線缑緱缒縋缓緩缔締缕縷'
  + '编編缗緡缘緣缙縉缚縛缛縟缜縝缝縫缞縗缟縞缠纏缡縭缢縊缣縑缤繽缥縹缦縵缧縲缨纓缩縮缪繆缫繅缬纈缭繚缮繕缯繒缰繮缱繾缲繰缳繯'
  + '缴繳缵纘罂罌网網罗羅罚罰罢罷罴羆羁羈羟羥羡羨群羣翘翹翙翽翚翬耢耮耧耬耸聳耻恥聂聶聋聾职職聍聹联聯聩聵聪聰肃肅肠腸肤膚肮骯'
  + '肴餚肾腎肿腫胀脹胁脅胆膽胜勝胧朧胨腖胪臚胫脛胶膠脉脈脍膾脏髒脐臍脑腦脓膿脔臠脚腳脱脫脶腡脸臉腊臘腌醃腘膕腭齶腻膩腼靦腽膃'
  + '腾騰膑臏膻羶臜臢舆輿舣艤舰艦舱艙舻艫艰艱艳豔艺藝节節芈羋芗薌芜蕪芦蘆苁蓯苇葦苈藶苋莧苌萇苍蒼苎苧苏蘇苧薴苹蘋范範茎莖茏蘢'
  + '茑蔦茔塋茕煢茧繭荆荊荐薦荙薘荚莢荛蕘荜蓽荝萴荞蕎荟薈荠薺荡蕩荣榮荤葷荥滎荦犖荧熒荨蕁荩藎荪蓀荫蔭荬蕒荭葒荮葤药藥莅蒞莱萊'
  + '莲蓮莳蒔莴萵莶薟获獲莸蕕莹瑩莺鶯莼蓴萚蘀萝蘿萤螢营營萦縈萧蕭萨薩葱蔥蒀蒕蒇蕆蒉蕢蒋蔣蒌蔞蒏醟蓝藍蓟薊蓠蘺蓣蕷蓥鎣蓦驀蔂虆'
  + '蔷薔蔹蘞蔺藺蔼藹蕰薀蕲蘄蕴蘊薮藪藓蘚藴蘊蘖櫱虏虜虑慮虚虛虫蟲虬虯虮蟣虱蝨虽雖虾蝦虿蠆蚀蝕蚁蟻蚂螞蚃蠁蚕蠶蚝蠔蚬蜆蛊蠱蛎蠣'
  + '蛏蟶蛮蠻蛰蟄蛱蛺蛲蟯蛳螄蛴蠐蜕蛻蜗蝸蜡蠟蝇蠅蝈蟈蝉蟬蝎蠍蝼螻蝾蠑螀螿螨蟎蟏蠨衅釁衔銜补補衬襯衮袞袄襖袅嫋袆褘袜襪袭襲袯襏'
  + '装裝裆襠裈褌裢褳裣襝裤褲裥襉褛褸褴襤襕襴见見观觀觃覎规規觅覓视視觇覘览覽觉覺觊覬觋覡觌覿觍覥觎覦觏覯觐覲觑覷觞觴触觸觯觶'
  + '訚誾詟讋誉譽誊謄讠訁计計订訂讣訃认認讥譏讦訐讧訌讨討让讓讪訕讫訖讬託训訓议議讯訊记記讱訒讲講讳諱讴謳讵詎讶訝讷訥许許讹訛'
  + '论論讻訩讼訟讽諷设設访訪诀訣证證诂詁诃訶评評诅詛识識诇詗诈詐诉訴诊診诋詆诌謅词詞诎詘诏詔诐詖译譯诒詒诓誆诔誄试試诖詿诗詩'
  + '诘詰诙詼诚誠诛誅诜詵话話诞誕诟詬诠詮诡詭询詢诣詣诤諍该該详詳诧詫诨諢诩詡诪譸诫誡诬誣语語诮誚误誤诰誥诱誘诲誨诳誑说說诵誦'
  + '诶誒请請诸諸诹諏诺諾读讀诼諑诽誹课課诿諉谀諛谁誰谂諗调調谄諂谅諒谆諄谇誶谈談谉讅谊誼谋謀谌諶谍諜谎謊谏諫谐諧谑謔谒謁谓謂'
  + '谔諤谕諭谖諼谗讒谘諮谙諳谚諺谛諦谜謎谝諞谞諝谟謨谠讜谡謖谢謝谣謠谤謗谥諡谦謙谧謐谨謹谩謾谪謫谫譾谬謬谭譚谮譖谯譙谰讕谱譜'
  + '谲譎谳讞谴譴谵譫谶讖豮豶贝貝贞貞负負贠貟贡貢财財责責贤賢败敗账賬货貨质質贩販贪貪贫貧贬貶购購贮貯贯貫贰貳贱賤贲賁贳貰贴貼'
  + '贵貴贶貺贷貸贸貿费費贺賀贻貽贼賊贽贄贾賈贿賄赀貲赁賃赂賂赃贓资資赅賅赆贐赇賕赈賑赉賚赊賒赋賦赌賭赍齎赎贖赏賞赐賜赑贔赒賙'
  + '赓賡赔賠赕賧赖賴赗賵赘贅赙賻赚賺赛賽赜賾赝贗赞贊赟贇赠贈赡贍赢贏赣贛赪赬赵趙赶趕趋趨趱趲趸躉跃躍跄蹌跖蹠跞躒践踐跶躂跷蹺'
  + '跸蹕跹躚跻躋踌躊踪蹤踬躓踯躑蹑躡蹒蹣蹰躕蹿躥躏躪躜躦躯軀輼轀车車轧軋轨軌轩軒轪軑轫軔转轉轭軛轮輪软軟轰轟轱軲轲軻轳轤轴軸'
  + '轵軹轶軼轷軤轸軫轹轢轺軺轻輕轼軾载載轾輊轿轎辀輈辁輇辂輅较較辄輒辅輔辆輛辇輦辈輩辉輝辊輥辋輞辌輬辍輟辎輜辏輳辐輻辑輯辒轀'
  + '输輸辔轡辕轅辖轄辗輾辘轆辙轍辚轔辞辭辟闢辩辯辫辮边邊辽遼达達迁遷过過迈邁运運还還这這进進远遠违違连連迟遲迩邇迳逕迹跡适適'
  + '选選逊遜递遞逦邐逻邏遗遺遥遙邓鄧邝鄺邬鄔邮郵邹鄒邺鄴邻鄰郁鬱郏郟郐鄶郑鄭郓鄆郦酈郧鄖郸鄲酂酇酝醞酦醱酱醬酽釅酾釃酿釀醖醞'
  + '采採释釋里裏鉴鑑銮鑾錾鏨钅釒钆釓钇釔针針钉釘钊釗钋釙钌釕钍釷钎釺钏釧钐釤钑鈒钒釩钓釣钔鍆钕釹钖鍚钗釵钘鈃钙鈣钚鈈钛鈦钜鉅'
  + '钝鈍钞鈔钟鍾钠鈉钡鋇钢鋼钣鈑钤鈐钥鑰钦欽钧鈞钨鎢钩鉤钪鈧钫鈁钬鈥钭鈄钮鈕钯鈀钰鈺钱錢钲鉦钳鉗钴鈷钵鉢钶鈳钷鉕钸鈽钹鈸钺鉞'
  + '钻鑽钼鉬钽鉭钾鉀钿鈿铀鈾铁鐵铂鉑铃鈴铄鑠铅鉛铆鉚铇鉋铈鈰铉鉉铊鉈铋鉍铌鈮铍鈹铎鐸铏鉶铐銬铑銠铒鉺铓鋩铔錏铕銪铖鋮铗鋏铘鋣'
  + '铙鐃铚銍铛鐺铜銅铝鋁铞銱铟銦铠鎧铡鍘铢銖铣銑铤鋌铥銩铦銛铧鏵铨銓铩鎩铪鉿铫銚铬鉻铭銘铮錚铯銫铰鉸铱銥铲鏟铳銃铴鐋铵銨银銀'
  + '铷銣铸鑄铹鐒铺鋪铻鋙铼錸铽鋱链鏈铿鏗销銷锁鎖锂鋰锃鋥锄鋤锅鍋锆鋯锇鋨锈鏽锉銼锊鋝锋鋒锌鋅锍鋶锎鐦锏鐧锐銳锑銻锒鋃锓鋟锔鋦'
  + '锕錒锖錆锗鍺锘鍩错錯锚錨锛錛锜錡锝鍀锞錁锟錕锠錩锡錫锢錮锣鑼锤錘锥錐锦錦锧鑕锨鍁锩錈锪鍃锫錇锬錟锭錠键鍵锯鋸锰錳锱錙锲鍥'
  + '锳鍈锴鍇锵鏘锶鍶锷鍔锸鍤锹鍬锺鍾锻鍛锼鎪锽鍠锾鍰锿鎄镀鍍镁鎂镂鏤镃鎡镄鐨镅鎇镆鏌镇鎮镈鎛镉鎘镊鑷镋钂镌鐫镍鎳镎鎿镏鎦镐鎬'
  + '镑鎊镒鎰镓鎵镔鑌镕鎔镖鏢镗鏜镘鏝镙鏍镚鏰镛鏞镜鏡镝鏑镞鏃镟鏇镠鏐镡鐔镢钁镣鐐镤鏷镥鑥镦鐓镧鑭镨鐠镩鑹镪鏹镫鐙镬鑊镭鐳镮鐶'
  + '镯鐲镰鐮镱鐿镲鑔镳鑣镴鑞镵鑱镶鑲长長门門闩閂闪閃闫閆闬閈闭閉问問闯闖闰閏闱闈闲閒闳閎间間闵閔闶閌闷悶闸閘闹鬧闺閨闻聞闼闥'
  + '闽閩闾閭闿闓阀閥阁閣阂閡阃閫阄鬮阅閱阆閬阇闍阈閾阉閹阊閶阋鬩阌閿阍閽阎閻阏閼阐闡阑闌阒闃阓闠阔闊阕闋阖闔阗闐阘闒阙闕阚闞'
  + '阛闤队隊阳陽阴陰阵陣阶階际際陆陸陇隴陈陳陉陘陕陝陦隯陧隉陨隕险險随隨隐隱隶隸隽雋难難雇僱雏雛雠讎雳靂雾霧霁霽霉黴霡霢霭靄'
  + '靓靚靔靝静靜靥靨鞑韃鞒鞽鞯韉鞲韝韦韋韧韌韨韍韩韓韪韙韫韞韬韜韵韻页頁顶頂顷頃顸頇项項顺順须須顼頊顽頑顾顧顿頓颀頎颁頒颂頌'
  + '颃頏预預颅顱领領颇頗颈頸颉頡颊頰颋頲颌頜颍潁颎熲颏頦颐頤频頻颒頮颓頹颔頷颕頴颖穎颗顆题題颙顒颚顎颛顓颜顏额額颞顳颟顢颠顛'
  + '颡顙颢顥颣纇颤顫颥顬颦顰颧顴风風飏颺飐颭飑颮飒颯飓颶飔颸飕颼飖颻飗飀飘飄飙飆飚飈飞飛飨饗餍饜饣飠饤飣饥飢饦飥饧餳饨飩饩餼'
  + '饪飪饫飫饬飭饭飯饮飲饯餞饰飾饱飽饲飼饳飿饴飴饵餌饶饒饷餉饸餄饹餎饺餃饻餏饼餅饽餑饾餖饿餓馀餘馁餒馂餕馃餜馄餛馅餡馆館馇餷'
  + '馈饋馉餶馊餿馋饞馌饁馍饃馎餺馏餾馐饈馑饉馒饅馓饊馔饌馕饢马馬驭馭驮馱驯馴驰馳驱驅驲馹驳駁驴驢驵駔驶駛驷駟驸駙驹駒驺騶驻駐'
  + '驼駝驽駑驾駕驿驛骀駘骁驍骂罵骃駰骄驕骅驊骆駱骇駭骈駢骉驫骊驪骋騁验驗骍騂骎駸骏駿骐騏骑騎骒騍骓騅骔騌骕驌骖驂骗騙骘騭骙騤'
  + '骚騷骛騖骜驁骝騮骞騫骟騸骠驃骡騾骢驄骣驏骤驟骥驥骦驦骧驤髅髏髋髖髌髕鬓鬢鬶鬹魇魘魉魎鱼魚鱽魛鱾魢鱿魷鲀魨鲁魯鲂魴鲃䰾鲄魺'
  + '鲅鮁鲆鮃鲇鮎鲈鱸鲉鮋鲊鮓鲋鮒鲌鮊鲍鮑鲎鱟鲏鮍鲐鮐鲑鮭鲒鮚鲓鮳鲔鮪鲕鮞鲖鮦鲗鰂鲘鮜鲙鱠鲚鱭鲛鮫鲜鮮鲝鮺鲞鯗鲟鱘鲠鯁鲡鱺鲢鰱'
  + '鲣鰹鲤鯉鲥鰣鲦鰷鲧鯀鲨鯊鲩鯇鲪鮶鲫鯽鲬鯒鲭鯖鲮鯪鲯鯕鲰鯫鲱鯡鲲鯤鲳鯧鲴鯝鲵鯢鲶鯰鲷鯛鲸鯨鲹鰺鲺鯴鲻鯔鲼鱝鲽鰈鲾鰏鲿鱨鳀鯷'
  + '鳁鰮鳂鰃鳃鰓鳄鱷鳅鰍鳆鰒鳇鰉鳈鰁鳉鱂鳊鯿鳋鰠鳌鰲鳍鰭鳎鰨鳏鰥鳐鰩鳑鰟鳒鰜鳓鰳鳔鰾鳕鱈鳖鱉鳗鰻鳘鰵鳙鱅鳚䲁鳛鰼鳜鱖鳝鱔鳞鱗'
  + '鳟鱒鳠鱯鳡鱤鳢鱧鳣鱣鳤䲘鸟鳥鸠鳩鸡雞鸢鳶鸣鳴鸤鳲鸥鷗鸦鴉鸧鶬鸨鴇鸩鴆鸪鴣鸫鶇鸬鸕鸭鴨鸮鴞鸯鴦鸰鴒鸱鴟鸲鴝鸳鴛鸴鷽鸵鴕鸶鷥'
  + '鸷鷙鸸鴯鸹鴰鸺鵂鸻鴴鸼鵃鸽鴿鸾鸞鸿鴻鹀鵐鹁鵓鹂鸝鹃鵑鹄鵠鹅鵝鹆鵒鹇鷳鹈鵜鹉鵡鹊鵲鹋鶓鹌鵪鹍鵾鹎鵯鹏鵬鹐鵮鹑鶉鹒鶊鹓鵷鹔鷫'
  + '鹕鶘鹖鶡鹗鶚鹘鶻鹙鶖鹚鷀鹛鶥鹜鶩鹝鷊鹞鷂鹟鶲鹠鶹鹡鶺鹢鷁鹣鶼鹤鶴鹥鷖鹦鸚鹧鷓鹨鷚鹩鷯鹪鷦鹫鷲鹬鷸鹭鷺鹮䴉鹯鸇鹰鷹鹱鸌鹲鸏'
  + '鹳鸛鹴鸘鹾鹺麦麥麸麩麹麴麺麪麽麼黄黃黉黌黡黶黩黷黪黲黾黽鼋黿鼌鼂鼍鼉鼹鼴齐齊齑齏齿齒龀齔龁齕龂齗龃齟龄齡龅齙龆齠龇齜龈齦'
  + '龉齬龊齪龋齲龌齷龙龍龚龔龛龕龟龜鿎䃮鿏䥑鿒鿓鿔鎶';
let s2tMap = null;
function toTraditional(text) {
  if (!s2tMap) {
    s2tMap = {};
    for (let i = 0; i + 1 < S2T_PAIRS.length; i += 2) s2tMap[S2T_PAIRS[i]] = S2T_PAIRS[i + 1];
  }
  let out = '';
  for (let i = 0; i < text.length; i++) out += s2tMap[text[i]] || text[i];
  return out;
}

function jsonLdSeries($) {
  let found = null;
  $('script[type="application/ld+json"]').each((_, el) => {
    if (found) return;
    try {
      const data = JSON.parse($(el).text());
      if (data && data['@type'] === 'TVSeries') found = data;
    } catch (error) {}
  });
  return found || {};
}
async function fetchDetail(key, proxy) {
  const url = BASE + '/series/' + encodeURIComponent(key.slug);
  const html = await getText(proxy, url, {label: '详情', headers: {Referer: BASE + '/'}});
  const $ = Widget.html.load(html);
  const ld = jsonLdSeries($);
  const watch = $('#izle-dugme').first();
  const id = clean(watch.attr('data-id')) || (positive(key.id) ? key.id : '');
  const slug = clean(watch.attr('data-slug')) || key.slug;
  const title = clean($('h1').first().text()) || clean(ld.name);
  if (!positive(id) || !title) throw Error('[海外短剧] 没有识别到详情页，站点结构可能已变化');
  const meta = $('.meta').first();
  const metaText = clean(meta.text());
  const studioNode = meta.find('a[href*="/studio/"]').first();
  const studioHref = clean(studioNode.attr('href'));
  const studioMatch = /\/studio\/([a-z\d-]+)/i.exec(studioHref);
  const studioSlug = studioMatch ? studioMatch[1].toLowerCase() : '';
  const studioName = clean(studioNode.text()) ||
    clean(ld.productionCompany && ld.productionCompany.name) || STUDIOS[studioSlug] || '';
  const badge = clean(meta.find('.rozet-satir').first().text());
  const inLanguage = clean(ld.inLanguage).toLowerCase();
  let lang = 'tw';
  if (inLanguage === 'zh-hk' || /粵語|粤语|廣東話|广东话/.test(metaText + ' ' + badge)) lang = 'hk';
  else if (/配音/.test(badge)) lang = 'dub';
  const episodes = [];
  const seen = new Set();
  $('.bolumler a[href]').each((_, el) => {
    const href = clean($(el).attr('href'));
    const match = /\/episode-(\d+)$/.exec(href);
    if (!match) return;
    const episode = Number(match[1]);
    if (!positive(episode) || seen.has(episode)) return;
    seen.add(episode);
    episodes.push(episode);
  });
  episodes.sort((a, b) => a - b);
  if (!episodes.length) {
    const count = Number(ld.numberOfEpisodes) || 0;
    for (let episode = 1; episode <= count; episode++) episodes.push(episode);
  }
  if (!episodes.length) throw Error('[海外短剧] 详情页没有选集，暂无可用资源');
  const genres = [];
  $('.cipler a.cip').each((_, el) => {
    const name = clean($(el).text());
    const href = clean($(el).attr('href'));
    const match = /\/genre\/([^/?#]+)$/.exec(href);
    if (name) genres.push({id: match ? match[1] : name, title: name});
  });
  const poster = absolute('/k/' + id + '-480.webp');
  const link = detailLink(id, slug, proxy);
  const status = /已完結|已完结/.test(metaText) ? '已完结' : /連載|连载|更新/.test(metaText) ? '连载中' : '';
  const subtitle = [studioName, '共' + episodes.length + '集', status, languageLabel(lang)]
    .filter(Boolean).join(' · ');
  const description = clean(ld.description) ||
    clean($('meta[name="description"]').attr('content'));
  const published = clean(ld.datePublished).slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const item = {
    id: link, link, type: 'url', mediaType: 'tv', title, subtitle,
    description: '[' + subtitle + ']' + (description ? '\n' + description : ''),
    posterPath: via(proxy, poster), coverUrl: via(proxy, poster),
    detailPoster: via(proxy, poster), coverRatio: 0.75,
    backdropPaths: [via(proxy, absolute('/k/' + id + '-720.webp'))],
    headers: IMAGE_HEADERS, customHeaders: IMAGE_HEADERS,
    genreTitle: genres.map(genre => genre.title).join(' / '), genreItems: genres,
    language: lang === 'hk' ? 'zh-HK' : 'zh-TW',
    durationText: '共' + episodes.length + '集', episodeText: '共' + episodes.length + '集'
  };
  if (/^\d{4}-\d{2}-\d{2}$/.test(published) && published <= today) item.releaseDate = published;
  item.episodeItems = episodes.map(episode => {
    const episodeLink = playLink(id, slug, episode, lang, studioSlug, proxy);
    return {
      id: episodeLink, link: episodeLink, type: 'url', mediaType: 'tv',
      title: '第' + episode + '集', subtitle: languageLabel(lang), episode,
      posterPath: via(proxy, poster), coverUrl: via(proxy, poster), coverRatio: 0.75,
      headers: IMAGE_HEADERS, customHeaders: IMAGE_HEADERS,
      language: lang === 'hk' ? 'zh-HK' : 'zh-TW'
    };
  });
  const related = cardItems(html, proxy, '').filter(entry => entry.link !== link).slice(0, 12);
  if (related.length) item.relatedItems = related;
  return item;
}
async function loadDetail(arg) {
  const {value, params} = target(arg);
  const key = owned(value);
  if (!key) throw Error('[海外短剧] 无法识别的详情链接');
  const proxy = await setting(params, key.via);
  const item = await fetchDetail(key, proxy);
  if (key.kind === 'detail') return item;
  const episode = item.episodeItems.find(entry => entry.episode === key.episode);
  if (!episode) return [];
  return {...episode, description: item.description, genreTitle: item.genreTitle,
    genreItems: item.genreItems};
}
// 纯 JS SHA-256：Rex 没有 Node crypto，PoW 票据要用。
function sha256Hex(text) {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const bytes = [];
  for (const char of String(text)) {
    const code = char.codePointAt(0);
    if (code < 128) bytes.push(code);
    else {
      const encoded = encodeURIComponent(char);
      for (let i = 1; i < encoded.length; i += 3) {
        bytes.push(parseInt(encoded.slice(i, i + 2), 16));
      }
    }
  }
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLength / Math.pow(2, i * 8)) & 255);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  const w = new Array(64);
  for (let block = 0; block < bytes.length; block += 64) {
    for (let i = 0; i < 16; i++) {
      const j = block + i * 4;
      w[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map(value => ('00000000' + value.toString(16)).slice(-8)).join('');
}
function leadingZeroBits(hex) {
  let count = 0;
  for (const char of hex) {
    const value = parseInt(char, 16);
    if (!value) { count += 4; continue; }
    count += value < 2 ? 3 : value < 4 ? 2 : value < 8 ? 1 : 0;
    break;
  }
  return count;
}
function ticketKey(proxy) {
  return TICKET_KEY + (proxy ? '.' + sha256Hex(proxy).slice(0, 12) : '');
}
function cookieFromHeaders(headers) {
  const parts = [];
  for (const key of Object.keys(headers || {})) {
    if (String(key).toLowerCase() !== 'set-cookie') continue;
    const values = Array.isArray(headers[key]) ? headers[key] : [headers[key]];
    for (const value of values) {
      // 有些宿主把多个 Set-Cookie 拼成一个字符串；只取 __Host-b 这一段。
      const match = /(?:^|,\s*)(__Host-b=[^;,]+)/.exec(String(value || ''));
      if (match) parts.push(match[1].trim());
      else {
        const first = String(value || '').split(';')[0].trim();
        if (/^[^=;\s]+=[^;]*$/.test(first)) parts.push(first);
      }
    }
  }
  return parts.join('; ');
}
async function readTicket(proxy) {
  try {
    const raw = await storeGet(ticketKey(proxy));
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    // cookie 可以是空串（宿主原生 jar 模式），用对象区分「有缓存」和「无缓存」。
    if (data && typeof data.cookie === 'string' &&
        Number(data.expiresAt) > Date.now()) return {cookie: data.cookie};
  } catch (error) {}
  return null;
}
async function solveTicket(proxy, referer) {
  const challengeResponse = await request(proxy, SITE + '/api/b', {
    label: '播放票据', headers: {Referer: referer, Accept: 'application/json'}
  });
  const challenge = jsonData(challengeResponse, '播放票据');
  const seed = String(challenge.s || ''), bits = Number(challenge.z);
  if (!seed || seed.length > 200 || !Number.isInteger(bits) || bits < 0 || bits > 20) {
    throw Error('[海外短剧] 播放票据题目无效');
  }
  let nonce = 0;
  const started = Date.now();
  while (leadingZeroBits(sha256Hex(seed + ':' + nonce)) < bits) {
    nonce++;
    if (nonce % 2000 === 0) {
      await sleep(0);
      if (Date.now() - started > 20000) throw Error('[海外短剧] 播放票据计算超时');
    }
  }
  const response = await request(proxy, SITE + '/api/b', {
    method: 'POST', label: '播放票据', data: {s: seed, n: String(nonce)},
    headers: {Referer: referer, Accept: 'application/json', 'Content-Type': 'application/json'}
  });
  const result = jsonData(response, '播放票据');
  const cookie = cookieFromHeaders(response.headers);
  if (!result.ok) {
    throw Error('[海外短剧] 播放票据未下发（接口返回 ok=false）');
  }
  // 真机 Widget.http 可能不透传 Set-Cookie 响应头：接口已确认下发时不报错，
  // cookie 留空走宿主原生 cookie jar（URLSession 自动存储/附带），播放请求
  // 不手动带 Cookie 头，让 jar 自己附带。缓存空串标记避免每次重解 PoW。
  await storeSet(ticketKey(proxy), JSON.stringify({
    cookie, expiresAt: Date.now() + TICKET_TTL
  }));
  return cookie;
}
async function ticket(proxy, referer, force) {
  if (!force) {
    const cached = await readTicket(proxy);
    if (cached) return cached.cookie;
    if (ticketPromise) return ticketPromise;
  }
  const promise = solveTicket(proxy, referer);
  ticketPromise = promise;
  try { return await promise; }
  finally { if (ticketPromise === promise) ticketPromise = null; }
}
function subtitleTracks(data, proxy, referer) {
  const rows = Array.isArray(data.alt) ? data.alt : [];
  const normalized = rows.map(row => {
    const lang = clean(row && (row.dil || row.lang || row.language)).toLowerCase();
    const src = absolute(row && (row.src || row.url));
    return {lang, src};
  }).filter(row => row.src);
  const taiwan = normalized.filter(row => ['zh-hant', 'zh-tw'].includes(row.lang));
  const hongKong = normalized.filter(row => row.lang === 'zh-hk');
  const chosen = taiwan.length ? taiwan : hongKong;
  return chosen.map((row, index) => ({
    url: via(proxy, row.src),
    title: row.lang === 'zh-hk' ? '粤语字幕（zh-HK）' : '繁中字幕（zh-TW）',
    language: row.lang === 'zh-hk' ? 'zh-HK' : 'zh-TW',
    isDefault: index === 0,
    customHeaders: {'User-Agent': UA, Referer: referer}
  }));
}
function qualityFromUrl(url) {
  const text = String(url || '').toLowerCase();
  if (/(?:^|[/_.-])2160p(?:[/_.-]|$)/.test(text)) return '4K';
  if (/(?:^|[/_.-])1440p(?:[/_.-]|$)/.test(text)) return '2K';
  if (/(?:^|[/_.-])1080p(?:[/_.-]|$)/.test(text)) return '1080P';
  if (/(?:^|[/_.-])720p(?:[/_.-]|$)/.test(text)) return '720P';
  if (/(?:^|[/_.-])540p(?:[/_.-]|$)/.test(text)) return '540P';
  if (/(?:^|[/_.-])480p(?:[/_.-]|$)/.test(text)) return '480P';
  if (/(?:^|[/_.-])360p(?:[/_.-]|$)/.test(text)) return '360P';
  return '';
}
function childUrl(base, ref) {
  if (!ref || /[\s\\{}]/.test(ref)) throw Error('[海外短剧] 不支持的 HLS 地址');
  if (http(ref)) return ref;
  if (ref.startsWith('//')) return base.split(':')[0] + ':' + ref;
  if (/^[a-z][a-z\d+.-]*:/i.test(ref)) throw Error('[海外短剧] 不支持该 HLS URI');
  const origin = base.match(/^https?:\/\/[^/]+/i)[0];
  const path = ref.split(/[?#]/)[0];
  if (!path) return base.split(/[?#]/)[0] + ref;
  const parts = path.startsWith('/') ? [''] :
    base.slice(origin.length).split(/[?#]/)[0].split('/').slice(0, -1);
  for (const part of (path.startsWith('/') ? path.slice(1) : path).split('/')) {
    const dot = part.replace(/%2e/ig, '.');
    if (dot === '.') continue;
    if (dot === '..') { if (parts.length > 1) parts.pop(); }
    else parts.push(part);
  }
  return origin + parts.join('/') + ref.slice(path.length);
}
// 前置代理模式下预检 HLS：子清单/分片/字幕/key 只要有一个没被代理重写，
// 播放器就会直连源站，违背代理设置，所以整条线路拒绝而不是假装走代理。
async function checkProxyHls(proxy, entry, referer, seen) {
  seen = seen || new Set();
  if (seen.has(entry)) return;
  if (seen.size >= 32) throw Error('[海外短剧] HLS 子清单过多');
  seen.add(entry);
  const text = await getText(proxy, entry.slice(proxy.length),
    {label: 'HLS 清单', headers: {Referer: referer}, timeout: 30});
  if (!/^\s*#EXTM3U\b/.test(text)) throw Error('[海外短剧] 前置代理未返回 HLS 清单');
  const children = new Set();
  let nextIsPlaylist = false, master = false, ended = false;
  const check = (ref, isPlaylist) => {
    const resolved = childUrl(entry, ref);
    if (!resolved.startsWith(proxy) || !http(resolved.slice(proxy.length))) {
      throw Error('[海外短剧] HLS 含未中转的地址：请启用前置代理的播放列表重写');
    }
    if (isPlaylist) children.add(resolved);
  };
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (!line.startsWith('#')) {
      check(line, nextIsPlaylist || /\.m3u8(?:[?#]|$)/i.test(line));
      nextIsPlaylist = false;
      continue;
    }
    if (/^#EXT-X-STREAM-INF:/.test(line)) { master = true; nextIsPlaylist = true; }
    if (line === '#EXT-X-ENDLIST') ended = true;
    if (line.startsWith('#EXT-X-')) {
      const tag = line.split(':')[0].slice(7);
      const uriPattern = /(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;
      let match;
      while ((match = uriPattern.exec(line))) {
        check(match[1], /^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      }
    }
  }
  if (!master && !ended) throw Error('[海外短剧] 前置代理模式下仅支持可预检的点播清单');
  for (const child of children) await checkProxyHls(proxy, child, referer, seen);
}
async function playData(key, episode, proxy, referer) {
  const url = SITE + '/api/play/' + key.id + '/' + episode;
  const started = Date.now();
  let ticketRefreshes = 0, settledRetries = 0, jarTried = false;
  for (let attempt = 0; attempt < 24; attempt++) {
    let cookie = jarTried ? '' : await ticket(proxy, referer, false);
    let data;
    try {
      const headers = {Referer: referer, Accept: 'application/json'};
      // cookie 为空 = 宿主原生 jar 模式：不手动带头，让宿主自动附带。
      if (cookie) headers.Cookie = cookie;
      const response = await request(proxy, url, {
        label: '播放接口', timeout: 20,
        // 不带 X-Coz：不向站方声明可解加密分片，避免拿到播不了的加密 HLS。
        headers
      });
      data = jsonData(response, '播放接口');
    } catch (error) {
      const status = statusOf(error);
      if (status === 412 && cookie && !jarTried) {
        // 手动 Cookie 头可能被宿主剥掉：先改走原生 jar 试一次。
        jarTried = true;
        continue;
      }
      if (status === 412 && ticketRefreshes < 2) {
        ticketRefreshes++;
        jarTried = false;
        await storeRemove(ticketKey(proxy));
        cookie = await ticket(proxy, referer, true);
        continue;
      }
      if (status === 409) {
        throw Error('[海外短剧] 该集只有加密源，当前播放器无法播放，暂无可用资源');
      }
      if (status === 404) throw Error('[海外短剧] 该集暂无可用资源');
      // bekle 有时以 HTTP 503 返回，Widget.http 拿不到响应体，按准备中重试。
      if (status === 503 && Date.now() - started < 60000) {
        await sleep(3000);
        continue;
      }
      throw error;
    }
    if (data.durum === 'hazir') return data;
    if (data.durum === 'yok') {
      throw Error('[海外短剧] 该集暂无可用资源' +
        (data.neden ? '（' + clean(data.neden) + '）' : ''));
    }
    if (data.durum !== 'bekle') throw Error('[海外短剧] 播放接口返回了未知状态');
    if (data.kesin && ++settledRetries > 2) {
      throw Error('[海外短剧] 该集源站异常，暂无可用资源' +
        (data.neden ? '（' + clean(data.neden) + '）' : ''));
    }
    if (Date.now() - started >= 60000) break;
    const wait = Math.min(5, Math.max(1, Number(data.bekle) || 2));
    await sleep(wait * 1000);
  }
  throw Error('[海外短剧] 该集准备超时，请稍后再试');
}
async function loadResource(arg) {
  const {value, params} = target(arg || {});
  const key = owned(value);
  if (!key) return []; // 独立媒体库，不做 TMDB 聚合
  try {
    return await loadOwnedResource(key, params);
  } catch (error) {
    // Rex 会吞掉 loadResource 异常只显示「未加载到相关资源」；
    // 把真实错误做成可见线路，方便定位（点开是站点选集页，不是视频）。
    const message = clean(error && error.message) || '未知错误';
    const episode = key.kind === 'play' ? key.episode :
      positive(params.episode) ? Number(params.episode) : 1;
    return [{
      name: '⚠ ' + message,
      description: '第' + episode + '集加载失败，请截图反馈这条错误',
      url: BASE + '/series/' + encodeURIComponent(key.slug) + '/episode-' + episode,
      customHeaders: {'User-Agent': UA}, headers: {'User-Agent': UA}
    }];
  }
}
async function loadOwnedResource(key, params) {
  const proxy = await setting(params, key.via);
  const episode = key.kind === 'play' ? key.episode :
    positive(params.episode) ? Number(params.episode) : 1;
  if (!positive(key.id)) {
    const item = await fetchDetail(key, proxy);
    const episodeItem = item.episodeItems.find(entry => entry.episode === episode);
    if (!episodeItem) throw Error('[海外短剧] 没有对应集');
    return loadResource({link: episodeItem.link, proxy: params.proxy});
  }
  const referer = BASE + '/series/' + encodeURIComponent(key.slug) + '/episode-' + episode;
  const data = await playData(key, episode, proxy, referer);
  if (Number(data.coz) === 1) {
    throw Error('[海外短剧] 该集只有加密源，当前播放器无法播放，暂无可用资源');
  }
  const streamUrl = absolute(data.url);
  if (!streamUrl) throw Error('[海外短剧] 播放接口未返回可用地址');
  const isHls = clean(data.tur).toLowerCase() === 'hls' || /\.m3u8(?:[?#]|$)/i.test(streamUrl);
  const proxiedUrl = via(proxy, streamUrl);
  if (proxy && isHls) await checkProxyHls(proxy, proxiedUrl, referer);
  const subtitles = subtitleTracks(data, proxy, referer);
  let lang = key.kind === 'play' ? key.lang : 'tw';
  const hlsAltLang = clean(data.hls_alt && (data.hls_alt.dil || data.hls_alt.lang ||
    data.hls_alt.language)).toLowerCase();
  if (!subtitles.length && hlsAltLang === 'zh-hk' && lang === 'tw') lang = 'hk';
  if (subtitles.length && subtitles[0].language === 'zh-HK' && lang === 'tw') lang = 'hk';
  const studioName = STUDIOS[key.studio] || '';
  const quality = qualityFromUrl(streamUrl);
  const name = [quality, studioName || '海外短剧', languageLabel(lang)].filter(Boolean).join(' · ');
  const headers = {'User-Agent': UA, Referer: referer};
  const stream = {
    name,
    description: '第' + episode + '集 · ' + (isHls ? 'HLS' : 'MP4') + ' · ' +
      languageLabel(lang) + (quality ? ' · ' + quality : ''),
    url: proxiedUrl, customHeaders: headers, headers, playerType: 'app'
  };
  if (subtitles.length) stream.externalSubtitles = subtitles;
  return [stream];
}
