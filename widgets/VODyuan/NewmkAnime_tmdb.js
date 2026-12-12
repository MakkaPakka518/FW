 WidgetMetadata = {
  id: 'anime.makka01', title: '动漫聚合', author: 'MakkaPakka518', version: '1.0.4', requiredVersion: '0.0.1',
  iconurl: 'https://raw.githubusercontent.com/MakkaPakka518/Icon/refs/heads/main/Rex_Anime.png',
  site: 'https://t.me/MakkaPakkaOvO',description: '动漫聚合：番剧分类、搜索、选集与多线路播放，可设置前置代理；自动从 HLS 清单识别画质（4K/1080P/720P）；支持按 TMDB 聚合到 Rex/Forward 详情页。', detailCacheDuration:0,
  globalParams:[{name:'proxy',title:'前置代理根地址（可选）',type:'input',value:'',description:'填写后所有请求使用「代理根地址/完整目标网址」，不回退直连。代理须中转重定向、支持 Range，并重写 HLS 清单。'}],
  modules:[{id:'catalog',title:'动漫片库',functionName:'loadList',cacheDuration:0,params:[
    {name:'category',title:'分类',type:'enumeration',value:'1',enumOptions:[{title:'TV番剧',value:'1'},{title:'国漫',value:'5'},{title:'剧场电影',value:'2'},{title:'特摄剧',value:'4'}]},
    {name:'order',title:'排序',type:'enumeration',value:'time',enumOptions:[{title:'更新时间',value:'time'},{title:'人气',value:'hits'},{title:'评分',value:'score'}]},
    {name:'area',title:'地区',type:'input',value:''},{name:'genre',title:'类型',type:'input',value:''},
    {name:'lang',title:'语言',type:'input',value:''},{name:'letter',title:'首字母',type:'input',value:''},{name:'year',title:'年份',type:'input',value:''},
    {name:'page',title:'页码',type:'page'}]},
    {id:'loadResource',title:'动漫播放线路',functionName:'loadResource',type:'stream',cacheDuration:0,params:[]}],
  search:{title:'搜索动漫',functionName:'search',params:[{name:'keyword',title:'关键词',type:'input'},{name:'page',title:'页码',type:'page'}]}
};

const SITE='https://www.7sefun.top', UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const PROXY_KEY='anime.proxy';
const IMAGE_HEADERS={'User-Agent':UA,Referer:SITE+'/'},MEDIA_HEADERS={'User-Agent':UA};
function clean(s){return String(s==null?'':s).trim();}
function positive(x){return /^[1-9]\d*$/.test(String(x));}
function http(s){return /^https?:\/\/[a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(s);}
function prefix(value){
  const p=clean(value).replace(/\/+$/,'');
  if(!p && !clean(value))return '';
  if(!/^https?:\/\/[a-z\d.-]+(?::\d+)?(?:\/[\w.~-]+)*$/i.test(p)||/(?:^|\/)\.{1,2}(?:\/|$)/.test(p))throw Error('请填写有效的前置代理根地址，不要包含查询参数');
  return p+'/';
}
async function storeGet(){const s=Widget.storage;if(!s)return undefined;if(typeof s.getItem==='function')return await s.getItem(PROXY_KEY);if(typeof s.get==='function')return await s.get(PROXY_KEY);return undefined;}
async function storeSet(v){const s=Widget.storage;if(!s)return;if(typeof s.setItem==='function'){await s.setItem(PROXY_KEY,v);return;}if(typeof s.set==='function')await s.set(PROXY_KEY,v);}
async function setting(params, required){
  if(params && params.proxy!=null){const p=prefix(params.proxy);if(required&&!p)throw Error('该条目使用前置代理，请刷新片库');await storeSet(p);return p;}
  const p=prefix(await storeGet());
  if(required&&!p)throw Error('前置代理配置缺失，请刷新片库；已停止请求');
  return p;
}
function target(arg){if(typeof arg==='string')return {value:arg,params:{}};if(arg&&typeof arg==='object')return {value:arg.link!=null?arg.link:arg.id,params:arg};return {value:undefined,params:{}};}
function via(p,u){if(!http(u))throw Error('无效的资源地址');return !p||u.startsWith(p)?u:p+u;}
function image(p,u){u=clean(u);if(u.startsWith('//'))u='https:'+u;else if(u.startsWith('/'))u=SITE+u;return http(u)?via(p,u):'';}
async function get(p,u,referer){
  const address=via(p,u);
  const r=await Widget.http.get(address,{allow_redirects:!p,headers:{'User-Agent':UA,Referer:referer||SITE+'/'}});
  const status=Number(r.statusCode||r.status||200);
  if(status<200||status>=300)throw Error('站点或前置代理返回 HTTP '+status);
  if(p&&http(r.url)&&!r.url.startsWith(p))throw Error('请求离开了前置代理地址');
  if(typeof r.data!=='string')throw Error('站点未返回文本');
  return r.data;
}
function key(kind,id,sid,nid,p){return `anime:${kind}:${id}`+(sid?`:${sid}:${nid}`:'')+(p?':via':'');}
function owned(s){const m=/^anime:(tv|movie|item):([1-9]\d*)(?::([1-9]\d*):([1-9]\d*))?(:via)?$/.exec(String(s||''));return m&&{kind:m[1],id:m[2],sid:m[3],nid:m[4],proxy:!!m[5]};}
function cards(p,html,kind){
  const $=Widget.html.load(html),out=[],seen=new Set();
  if(!$('.videos').length && !/搜索结果|暂无|没有找到/.test($('title,.main-header').text()))throw Error('没有识别到动漫片库页面');
  $('.videos .video').each((_,el)=>{const n=$(el), m=/^\/voddetail\/([1-9]\d*)\.html$/.exec(n.find('a.video-wrapper').attr('href')||'');
    const img=n.find('img.videoimg'),title=clean(n.find('.video-name').text())||clean(img.attr('alt'))||clean(n.find('.video-by').text());
    if(!m||!title||seen.has(m[1]))return;seen.add(m[1]);const link=key(kind,m[1],null,null,p);
    const durationText=clean(n.find('.video-view').text())||clean(n.find('.video-time:not(.video-time-score)').text());
    out.push({id:link,link,type:'url',title,...(kind==='item'?{}:{mediaType:kind}),posterPath:image(p,img.attr('src')||img.attr('data-original')),headers:IMAGE_HEADERS,durationText});
  });return out;
}
async function loadList(params={}){
  const p=await setting(params),c=String(params.category||'1');if(!['1','2','4','5'].includes(c))return [];
  const fields=[c,params.area,['time','hits','score'].includes(params.order)?params.order:'time',params.genre,params.lang,params.letter,'','',positive(params.page)?params.page:1,'','',params.year];
  return cards(p,await get(p,SITE+'/vodshow/'+fields.map(v=>encodeURIComponent(clean(v))).join('-')+'.html'),c==='2'?'movie':'tv');
}
async function search(params={}){const p=await setting(params),q=clean(params.keyword);if(!q)return [];return cards(p,await get(p,SITE+'/vodsearch/'+encodeURIComponent(q)+'----------'+(positive(params.page)?params.page:1)+'---.html'),'item');}
function episodeNumber(s){const m=/^(?:第\s*)?(\d+)\s*(?:集|话|話|回)?$/.exec(s);return m?Number(m[1]):null;}
async function show(k,p){
  const $=Widget.html.load(await get(p,SITE+'/voddetail/'+k.id+'.html'));
  const title=clean($('.video-p-name').first().text().split('热度：')[0])||clean(($('title').text().match(/《([^》]+)》/)||[])[1]);
  if(!title)throw Error('没有识别到动漫详情页');
  const groups=new Map(),info={};
  $('.video-p-sub1').each((_,el)=>{const m=/^([^：:]+)[：:]\s*([\s\S]+)$/.exec(clean($(el).text()));if(m&&clean(m[2])!=='未知')info[m[1]]=clean(m[2]);});
  $('.vod-play-list-container').each((i,el)=>{const n=$(el),line=clean(n.prev().find('.chat-stream-bfq').text())||'线路'+(i+1);
    n.find('a[href]').each((_,a)=>{const path=$(a).attr('href'),m=/^\/vodplay\/([1-9]\d*)-([1-9]\d*)-([1-9]\d*)\.html$/.exec(path),label=clean($(a).text())||clean($(a).attr('title'));if(!m||m[1]!==k.id||!label)return;
      const number=episodeNumber(label),tag=number==null?'label:'+label:'ep:'+number;
      if(!groups.has(tag))groups.set(tag,{label,number,tracks:[]});const tracks=groups.get(tag).tracks;
      if(!tracks.some(t=>t.path===path))tracks.push({sid:m[2],nid:m[3],path,line});
    });});
  const episodes=Array.from(groups.values());const mediaType=k.kind!=='item'?k.kind:episodes.some(e=>e.number!=null&&/集|话|話|回/.test(e.label))?'tv':episodes.length===1&&/正片|高清|剧场版/.test(title+' '+episodes[0].label)?'movie':null;
  const summary=$('.video-p-subtitle').first();summary.find('script,style').remove();
  const link=key(k.kind,k.id,null,null,p),posterPath=image(p,$('.video-author img.author-img').attr('src'));
  const item={id:link,link,type:'url',title,posterPath,headers:IMAGE_HEADERS,description:clean(summary.text()),...(mediaType?{mediaType}:{}),genreTitle:info['类型']||'',releaseDate:info['上映时间']||''};
  item.episodeItems=episodes.map(ep=>{const t=ep.tracks[0],l=key(k.kind,k.id,t.sid,t.nid,p);return {id:l,link:l,type:'url',title:ep.label,posterPath,headers:IMAGE_HEADERS,...(mediaType?{mediaType}:{}),...(ep.number!=null?{episode:ep.number}:{})};});
  return {item,episodes};
}
function selected(k,params,series){
  if(k.sid)return series.episodes.find(e=>e.tracks.some(t=>t.sid===k.sid&&t.nid===k.nid));
  if(series.item.mediaType==='movie'&&series.episodes.length===1)return series.episodes[0];
  if(params.episode!=null && clean(params.episode)!==''){return series.episodes.find(e=>e.number!=null&&String(e.number)===String(params.episode));}
  if(clean(params.episodeName))return series.episodes.find(e=>e.label===clean(params.episodeName));
  return series.episodes.length===1?series.episodes[0]:null;
}
async function loadDetail(arg){const {value}=target(arg);const k=owned(value);if(!k)return null;const p=await setting(null,k.proxy),series=await show(k,p);if(!k.sid)return series.item;
  const ep=selected(k,{},series);return ep?series.item.episodeItems[series.episodes.indexOf(ep)]:null;
}

function bytes64(s){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';if(!/^[A-Za-z\d+/]+={0,2}$/.test(s))throw Error('播放器编码无效');const out=[];let bits=0,v=0;for(const ch of s){if(ch==='=')break;v=(v<<6)|chars.indexOf(ch);bits+=6;if(bits>=8){bits-=8;out.push((v>>bits)&255);}}return Uint8Array.from(out);}
function utf8(bytes){return decodeURIComponent(Array.from(bytes,b=>'%'+b.toString(16).padStart(2,'0')).join(''));}
function unwrap(s){return String(s).replace(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi,(_,wide,byte)=>String.fromCharCode(parseInt(wide||byte,16)));}
function media(u){return http(u)&&/\.(?:mp4|m3u8|flv|mkv|webm|m4v)$/i.test(u.split(/[?#]/)[0]);}
function jsField(text){const m=/(?:["']url["']|\burl)\s*:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/.exec(text);if(!m)return '';return m[1][0]==='"'?JSON.parse(m[1]):m[1].slice(1,-1).replace(/\\\//g,'/');}
async function resolveTrack(k,t,p){
  const page=SITE+t.path, html=await get(p,page,SITE+'/voddetail/'+k.id+'.html');
  const $=Widget.html.load(html),script=$('script').toArray().map(e=>$(e).html()||'').find(s=>/^\s*var\s+player_aaaa\s*=/.test(s));if(!script)return '';
  const c=JSON.parse(script.replace(/^\s*var\s+player_aaaa\s*=\s*/,'').replace(/;?\s*$/,''));
  if(String(c.id)!==k.id||String(c.sid)!==t.sid||String(c.nid)!==t.nid||Number(c.points)>0)return '';
  const u=String(c.encrypt)==='2'?unwrap(utf8(bytes64(c.url))):String(c.encrypt)==='1'?unwrap(c.url):c.url;
  if(media(u))return u;
  if(c.from==='lmm'){
    if(!/^https?:\/\/www\.lmm\d+\.com\/play\/[\w-]+\.html$/.test(u))return '';
    const h=await get(p,'https://dp.no3acg.com/player/ec.php?code=qw&if=1&from=lmm&url='+encodeURIComponent(u),page);
    const m=/\bConFig\s*=\s*(\{[\s\S]*?\})\s*,\s*box/.exec(h);if(!m)return '';const v=JSON.parse(m[1]);if(Number(v.code)!==200||!v.config)return '';
    const ascii=s=>Uint8Array.from(s,ch=>ch.charCodeAt(0));const result=utf8(SevenAES.cbc(ascii('2890'+v.config.uid+'tB959C'),ascii('2F131BE91247866E')).decrypt(bytes64(v.url)));return media(result)?result:'';
  }
  if(!/^[a-z0-9_]+$/i.test(c.from))return '';
  const wrapper=SITE+'/addons/dp/player/index.php?key=0&id='+k.id+'&uid=0&from='+c.from+'&url='+encodeURIComponent(u);
  const h=await get(p,wrapper,page),m=/(?:location\.)?href\s*=\s*["'](\/addons\/dp\/player\/(?:dp|art)\.php\?[^"'<>]+)["']\s*;/.exec(h);
  if(!m)return '';const inner=await get(p,SITE+m[1].replace(/&amp;/g,'&'),wrapper);
  const config=/\b(?:var\s+)?config\s*=\s*\{([\s\S]*?)\}\s*(?:;|if\s*\()/.exec(inner),url=config?jsField(config[1]):'';return media(url)?url:'';
}

// 原生播放器会自行请求子清单和分片；仅代理入口不足以阻止这些请求直连。
function childURL(base,ref){
  if(!ref||/[\s\\{}]/.test(ref))throw Error('不支持动态或非法 HLS 引用');
  if(http(ref))return ref;if(ref.startsWith('//'))return base.split(':')[0]+':'+ref;
  if(/^[\w+.-]+:/.test(ref))throw Error('不支持该 HLS URI');
  const origin=base.match(/^https?:\/\/[^/]+/i)[0],path=ref.split(/[?#]/)[0];
  if(!path)return base.split(/[?#]/)[0]+ref;
  const parts=path.startsWith('/')?['']:base.slice(origin.length).split(/[?#]/)[0].split('/').slice(0,-1);
  for(const part of (path.startsWith('/')?path.slice(1):path).split('/')){const dot=part.replace(/%2e/ig,'.');if(dot==='.')continue;if(dot==='..'){if(parts.length>1)parts.pop();}else parts.push(part);}
  return origin+parts.join('/')+ref.slice(path.length);
}
async function checkHLS(proxy,entry,seen=new Set(),preText){
  if(seen.has(entry))return;if(seen.size>=32)throw Error('HLS 子清单过多');seen.add(entry);
  // resolveEpisode 已拉过顶层清单时直接复用，不再重复请求；递归子清单时再拉
  const text=preText!=null?preText:await get(proxy,entry);
  if(!/^\s*#EXTM3U\b/.test(text))throw Error('前置代理未返回 HLS 清单');
  let nextList=false,master=false,end=false;const children=new Set();
  function check(ref,list){const resolved=childURL(entry,ref);if(!resolved.startsWith(proxy)||!http(resolved.slice(proxy.length)))throw Error('HLS 含未中转的地址：请启用前置代理的播放列表重写');if(list)children.add(resolved);}
  for(const raw of text.split(/\r?\n/)){const l=raw.trim();if(!l)continue;
    if(!l.startsWith('#')){check(l,nextList||/\.m3u8(?:[?#]|$)/i.test(l));nextList=false;continue;}
    if(/^#EXT-X-STREAM-INF:/.test(l)){master=true;nextList=true;}
    if(l==='#EXT-X-ENDLIST')end=true;
    if(l.startsWith('#EXT-X-')){
      const tag=l.split(':')[0].slice(7);
      if(!/^(?:VERSION|INDEPENDENT-SEGMENTS|START|STREAM-INF|MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF|SESSION-KEY|KEY|MAP|TARGETDURATION|MEDIA-SEQUENCE|DISCONTINUITY-SEQUENCE|DISCONTINUITY|ENDLIST|PLAYLIST-TYPE|I-FRAMES-ONLY|PROGRAM-DATE-TIME|GAP|BITRATE|BYTERANGE)$/.test(tag))throw Error('前置代理模式不接受未验证的 HLS 标签：'+tag);
      const uris=/(?:[:,])\s*URI\s*=\s*"([^"]+)"/gi;let m;
      while((m=uris.exec(l)))check(m[1],/^(?:MEDIA|I-FRAME-STREAM-INF|IMAGE-STREAM-INF)$/.test(tag));
      if(/[:,]\s*[\w-]*URI\s*=/i.test(l.replace(uris,'')))throw Error('不支持该 HLS URI 格式');
    }else if(/^#EXT/i.test(l)&&!/^#(?:EXTM3U$|EXTINF:)/.test(l))throw Error('不支持该 HLS 扩展');
  }
  if(!master&&!end)throw Error('前置代理模式下仅支持可预检的点播清单');for(const sub of children)await checkHLS(proxy,sub,seen);
}
// ---- 画质识别 ----
// 根因：本站不给画质字段，线路名只是播放器/来源名，集名只是集号，
// name/description 里从来没有 4K/1080P 这类词，Rex 只能归到"其他"。
// 画质词必须写进流的 name 和 description；最可靠的来源是 HLS 清单里的
// #EXT-X-STREAM-INF RESOLUTION，其次分片地址的码率目录（如 /3000k/），
// 再退到线路名/集名文字和地址里的明确画质词。未知时不编造，只写线路名。
function qualityLabelForHeight(height){const h=Number(height)||0;return h>=2160?'4K':h>=1440?'2K':h>=1080?'1080P':h>=720?'720P':h>=480?'480P':h>=360?'360P':'';}
// 主清单可能有多个清晰度档位，取最高档；单档媒体清单没有 RESOLUTION 时返回 ''。
function qualityFromPlaylist(text){
  let bestH=0,bestBw=0;const re=/RESOLUTION=(\d+)x(\d+)/g;let m;
  while((m=re.exec(String(text||'')))){
    const h=Number(m[2]),bwM=/BANDWIDTH=(\d+)/.exec(String(text||'').slice(Math.max(0,m.index-200),m.index)),bw=bwM?Number(bwM[1]):0;
    if(h>bestH||(h===bestH&&bw>bestBw)){bestH=h;bestBw=bw;}
  }
  return qualityLabelForHeight(bestH);
}
// 兜底：只在清单里没有 RESOLUTION 时用。数字必须带 p 后缀或是 WxH 写法，
// 裸数字不算（vod id、集数里都可能出现 720/1280，会误标）；中文词是
// 行业惯用约数，只有清单给不出时才用，别把它当成实测分辨率。
function qualityFromText(text){
  const t=String(text||'').toLowerCase();
  if(/(2160p|3840x2160|4k|uhd)/.test(t))return '4K';
  if(/(1440p|2560x1440|2k)/.test(t))return '2K';
  if(/(1080p|1920x1080)/.test(t))return '1080P';
  if(/(720p|1280x720)/.test(t))return '720P';
  if(/(480p|854x480)/.test(t))return '480P';
  if(/蓝光|超清/.test(t))return '1080P';
  if(/高清|\bhd\b|hd中字/.test(t))return '1080P';
  return '';
}
// 分片地址里的码率目录（如 /3000k/xxx.ts）是单档清单常见的画质档位信号，
// 清单没有 RESOLUTION 时用它兜底；阶梯按常见 HLS 码率推断（3000k≈1080P 档）。
function qualityFromSegmentBitrate(text){
  const m=/\/(\d+)k\/[^\s"']*\.ts/i.exec(String(text||''));if(!m)return '';
  const kbps=Number(m[1]);
  return kbps>=4500?'4K':kbps>=2500?'1080P':kbps>=1200?'720P':kbps>=700?'480P':kbps>0?'360P':'';
}
// 地址里的画质只认带 p 的写法（如 /720p/、_1080p.m3u8），
// 裸数字（vod id、token 里都可能出现 720/1280）不算，否则会误标。
function qualityFromUrl(url){
  const m=/(?:^|[^0-9a-z])(2160p|1440p|1080p|720p|480p|360p|4k|2k)(?:[^0-9a-z]|$)/i.exec(String(url||'').toLowerCase());
  if(!m)return '';const q=m[1].toLowerCase();
  return q==='4k'?'4K':q==='2k'?'2K':q.toUpperCase();
}
/* ---------------------------------------------- TMDB 跨模块聚合匹配
   站点没有 TMDB ID。Rex/Forward 在任意 TMDB 详情页带 tmdbId/type/season/episode 调用
   loadResource；这里反向用 TMDB 元数据在站内搜索同名条目，校验类型/年份/季，再按集解析。
   电影要求标题归一化后完全相等、单集，并尽量核对年份±1；剧集先搜「剧名+第N季」
   直达该季条目（站内按季拆条目），要求「第N季」季号一致，标题不相等直接放弃，
   避免把衍生篇当成本篇、串季或串集。剧集不做年份硬过滤，防误杀后面的季。 */
function normTitle(v){return String(v==null?'':v).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g,'');}
function stripQuality(v){
  return String(v==null?'':v)
    .replace(/普通话版?|国语版?|粤语版?|日语版?|英语版?|中配版?|原声版?|台配版?|港配版?/g,'')
    .replace(/未删减版?|修复版?|重映版?|完整版|导演剪辑版|加更版|会员版|抢先版|高清版?|超清版?|蓝光版?|tc版?/gi,'')
    .replace(/\b(?:hd|bluray|blu-ray|web-?dl|hdtv|4k|2160p|1080p|720p)\b/gi,'');
}
function baseTitle(v){return normTitle(stripQuality(v).replace(/第\s*(?:[0-9]+|[一二三四五六七八九十]+)\s*[季部篇]/g,''));}
function cnNumber(t){const d={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};if(t==='十')return 10;if(t.length===1)return d[t]||0;if(t[0]==='十')return 10+(d[t[1]]||0);if(t[1]==='十')return (d[t[0]]||0)*10+(d[t[2]]||0);return 0;}
function seasonOf(v){const m=/第\s*([0-9]+|[一二三四五六七八九十]+)\s*[季部期]/.exec(String(v||''));if(!m)return 1;return /^\d+$/.test(m[1])?Number(m[1]):(cnNumber(m[1])||1);}
function toCnNumber(n){const d=['零','一','二','三','四','五','六','七','八','九'];if(n<10)return d[n];if(n<20)return '十'+(n%10?d[n%10]:'');if(n<100)return d[Math.floor(n/10)]+'十'+(n%10?d[n%10]:'');return String(n);}
function seasonFromParams(params){
  if(positive(params.season))return Number(params.season);
  // season 缺失时从剧名/分集名里的「第N季」兜底提取，避免永远默认第 1 季串季
  for(const v of [params.seriesName,params.episodeName])if(/第\s*(?:[0-9]+|[一二三四五六七八九十]+)\s*[季部期]/.test(String(v||'')))return seasonOf(v);
  return 1;
}
async function tmdbMeta(tmdbId,type){
  if(!Widget.tmdb||typeof Widget.tmdb.get!=='function')return null;
  const res=await Widget.tmdb.get(type+'/'+tmdbId,{params:{language:'zh-CN'}});
  if(!res)return null;
  const title=clean(type==='movie'?(res.title||res.original_title):(res.name||res.original_name));
  const original=clean(type==='movie'?res.original_title:res.original_name);
  const date=String((type==='movie'?res.release_date:res.first_air_date)||'');
  if(!title&&!original)return null;
  return {title,original,year:Number(date.slice(0,4))||0};
}
const tmdbMatchCache=new Map();
async function searchCards(p,q){
  let html;try{html=await get(p,SITE+'/vodsearch/'+encodeURIComponent(q)+'----------1---.html');}catch(error){return [];}
  try{return cards(p,html,'item');}catch(error){return [];}
}
async function matchEpisodeByTmdb(params,p){
  const tmdbId=positive(params.tmdbId)?String(params.tmdbId):(positive(params.id)&&(params.type==='movie'||params.type==='tv')?String(params.id):'');
  if(!tmdbId)return null;
  const type=params.type==='movie'?'movie':'tv',season=type==='tv'?seasonFromParams(params):0;
  let meta;try{meta=await tmdbMeta(tmdbId,type);}catch(error){return null;}
  if(!meta)return null;
  const targetBase=baseTitle(meta.title||meta.original);if(!targetBase)return null;
  const ck=type+'.'+tmdbId+'.s'+season+(p?':via':'');
  let candidates=tmdbMatchCache.get(ck);
  if(!candidates){
    const queries=[];
    if(type==='tv'){
      // 站内按季拆条目（「xxx第二季」是独立条目），先搜「剧名+第N季」直达该季，
      // 避免只搜剧名时目标季被同系列条目挤出搜索第一页
      const base=meta.title||clean(params.seriesName);
      if(base)queries.push(base+'第'+toCnNumber(season)+'季');
    }
    for(const v of [clean(params.seriesName),meta.title,meta.original])if(v&&!queries.includes(v))queries.push(v);
    const seen=new Map();
    for(const q of queries){for(const row of await searchCards(p,q)){
      const id=(owned(row.link)||{}).id;if(!id)continue;
      if(baseTitle(row.title)!==targetBase)continue;
      if(type==='tv'&&seasonOf(row.title)!==season)continue;
      if(!seen.has(id))seen.set(id,{id,title:row.title});
    }}
    candidates=Array.from(seen.values()).slice(0,5);
    if(tmdbMatchCache.size>=30)tmdbMatchCache.delete(tmdbMatchCache.keys().next().value);
    tmdbMatchCache.set(ck,candidates);
  }
  for(const cand of candidates){
    let series;try{series=await show({kind:'item',id:cand.id,proxy:!!p},p);}catch(error){continue;}
    const eps=series.episodes||[];
    if(type==='movie'){
      if(eps.length!==1&&!eps.every(e=>!/[集话話回期]/.test(e.label||'')))continue;
      const year=Number((String(series.item.releaseDate||'').match(/(?:19|20)\d{2}/)||[])[0]||0);
      if(meta.year&&year&&Math.abs(year-meta.year)>1)continue;
      return {id:cand.id,episode:eps[0]};
    }
    const want=positive(params.episode)?Number(params.episode):0;
    const ep=want?eps.find(e=>e.number===want):eps[0];
    if(ep)return {id:cand.id,episode:ep};
  }
  return null;
}
async function resolveEpisode(k,ep,p){
  // 分批解析线路，每批最多 3 条并行，避免线路多时同时发起大量请求
  const results=[];
  for(let i=0;i<ep.tracks.length;i+=3){
    results.push(...await Promise.all(ep.tracks.slice(i,i+3).map(async t=>{
      try{
        const raw=await resolveTrack(k,t,p);if(!raw)return null;
        const url=via(p,raw);let text='';
        if(/\.m3u8$/i.test(raw.split(/[?#]/)[0])){
          // m3u8 线路只拉一次清单：代理模式校验与读画质共用同一份文本。
          // 非代理时拉取失败或不是 HLS 不丢弃线路（本站线路来源杂，
          // 拉不到清单不等于播不了），退回文字/地址画质；
          // 代理模式校验行为不变，拉不到或校验不过仍丢弃该线路。
          try{text=await get(p,url);}catch(error){if(p)throw error;}
          if(p)await checkHLS(p,url,new Set(),text);
          else if(!/^\s*#EXTM3U\b/.test(text))text='';
        }
        // 画质优先级：清单 RESOLUTION > 分片码率目录 > 线路名/集名文字 > 地址画质词。
        // Rex 按 name/description 里的关键词归类画质，两个字段都要带上画质词。
        const quality=qualityFromPlaylist(text)||qualityFromSegmentBitrate(text)||qualityFromText(t.line+' '+ep.label)||qualityFromUrl(raw);
        return {name:quality?quality+' · '+t.line:t.line,description:ep.label+(quality?' · '+quality:''),url,customHeaders:MEDIA_HEADERS,headers:MEDIA_HEADERS,playerType:'app'};
      }catch(error){return {error:clean(error.message)||'播放线路请求失败'};}
    })));
  }
  const ok=results.filter(r=>r&&r.url);if(!ok.length){const err=results.find(r=>r&&r.error);if(err)throw Error(err.error);}return ok;
}
async function loadResource(arg={}){
  const {value,params}=target(arg);const k=owned(value);
  if(k){const p=await setting(params,k.proxy),series=await show(k,p),ep=selected(k,params,series);if(!ep)return [];return await resolveEpisode(k,ep,p);}
  const p=await setting(params),hit=await matchEpisodeByTmdb(params,p);if(!hit)return [];
  return await resolveEpisode({kind:'item',id:hit.id,proxy:!!p},hit.episode,p);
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
var SevenAES=(()=>{var S=Object.defineProperty;var $=Object.getOwnPropertyDescriptor;var G=Object.getOwnPropertyNames;var J=Object.prototype.hasOwnProperty;var Q=(t,n)=>{for(var e in n)S(t,e,{get:n[e],enumerable:!0})},X=(t,n,e,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of G(n))!J.call(t,r)&&r!==e&&S(t,r,{get:()=>n[r],enumerable:!(o=$(n,r))||o.enumerable});return t};var tt=t=>X(S({},"__esModule",{value:!0}),t);var ht={};Q(ht,{cbc:()=>W});function nt(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"}function x(t,...n){if(!nt(t))throw new Error("Uint8Array expected");if(n.length>0&&!n.includes(t.length))throw new Error("Uint8Array expected of length "+n+", got length="+t.length)}function m(t){return new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4))}function T(...t){for(let n=0;n<t.length;n++)t[n].fill(0)}var et=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function M(t,n){return t.buffer===n.buffer&&t.byteOffset<n.byteOffset+n.byteLength&&n.byteOffset<t.byteOffset+t.byteLength}function C(t,n){if(M(t,n)&&t.byteOffset<n.byteOffset)throw new Error("complex overlap of input and output is not supported")}var P=(t,n)=>{function e(o,...r){if(x(o),!et)throw new Error("Non little-endian hardware is not yet supported");if(t.nonceLength!==void 0){let i=r[0];if(!i)throw new Error("nonce / iv required");t.varSizeNonce?x(i):x(i,t.nonceLength)}let s=t.tagLength;s&&r[1]!==void 0&&x(r[1]);let u=n(o,...r),l=(i,a)=>{if(a!==void 0){if(i!==2)throw new Error("cipher output not supported");x(a)}},c=!1;return{encrypt(i,a){if(c)throw new Error("cannot encrypt() twice with same key + nonce");return c=!0,x(i),l(u.encrypt.length,a),u.encrypt(i,a)},decrypt(i,a){if(x(i),s&&i.length<s)throw new Error("invalid ciphertext length: smaller than tagLength="+s);return l(u.decrypt.length,a),u.decrypt(i,a)}}}return Object.assign(e,t),e};function K(t,n,e=!0){if(n===void 0)return new Uint8Array(t);if(n.length!==t)throw new Error("invalid output length, expected "+t+", got: "+n.length);if(e&&!B(n))throw new Error("invalid output, must be aligned");return n}function B(t){return t.byteOffset%4===0}function v(t){return Uint8Array.from(t)}var U=16;var ot=283;function N(t){return t<<1^ot&-(t>>7)}function _(t,n){let e=0;for(;n>0;n>>=1)e^=t&-(n&1),t=N(t);return e}var O=(()=>{let t=new Uint8Array(256);for(let e=0,o=1;e<256;e++,o^=N(o))t[e]=o;let n=new Uint8Array(256);n[0]=99;for(let e=0;e<255;e++){let o=t[255-e];o|=o<<8,n[t[e]]=(o^o>>4^o>>5^o>>6^o>>7^99)&255}return T(t),n})(),rt=O.map((t,n)=>O.indexOf(n)),ct=t=>t<<24|t>>>8,I=t=>t<<8|t>>>24;function k(t,n){if(t.length!==256)throw new Error("Wrong sbox length");let e=new Uint32Array(256).map((f,i)=>n(t[i])),o=e.map(I),r=o.map(I),s=r.map(I),u=new Uint32Array(256*256),l=new Uint32Array(256*256),c=new Uint16Array(256*256);for(let f=0;f<256;f++)for(let i=0;i<256;i++){let a=f*256+i;u[a]=e[f]^o[i],l[a]=r[f]^s[i],c[a]=t[f]<<8|t[i]}return{sbox:t,sbox2:c,T0:e,T1:o,T2:r,T3:s,T01:u,T23:l}}var z=k(O,t=>_(t,3)<<24|t<<16|t<<8|_(t,2)),j=k(rt,t=>_(t,11)<<24|_(t,13)<<16|_(t,9)<<8|_(t,14)),st=(()=>{let t=new Uint8Array(16);for(let n=0,e=1;n<16;n++,e=N(e))t[n]=e;return t})();function V(t){x(t);let n=t.length;if(![16,24,32].includes(n))throw new Error("aes: invalid key size, should be 16, 24 or 32, got "+n);let{sbox2:e}=z,o=[];B(t)||o.push(t=v(t));let r=m(t),s=r.length,u=c=>E(e,c,c,c,c),l=new Uint32Array(n+28);l.set(r);for(let c=s;c<l.length;c++){let f=l[c-1];c%s===0?f=u(ct(f))^st[c/s-1]:s>6&&c%s===4&&(f=u(f)),l[c]=l[c-s]^f}return T(...o),l}function it(t){let n=V(t),e=n.slice(),o=n.length,{sbox2:r}=z,{T0:s,T1:u,T2:l,T3:c}=j;for(let f=0;f<o;f+=4)for(let i=0;i<4;i++)e[f+i]=n[o-f-4+i];T(n);for(let f=4;f<o-4;f++){let i=e[f],a=E(r,i,i,i,i);e[f]=s[a&255]^u[a>>>8&255]^l[a>>>16&255]^c[a>>>24]}return e}function A(t,n,e,o,r,s){return t[e<<8&65280|o>>>8&255]^n[r>>>8&65280|s>>>24&255]}function E(t,n,e,o,r){return t[n&255|e&65280]|t[o>>>16&255|r>>>16&65280]<<16}function H(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=z,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,e,o,r),w=t[c++]^A(u,l,e,o,r,n),g=t[c++]^A(u,l,o,r,n,e),h=t[c++]^A(u,l,r,n,e,o);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,e,o,r),a=t[c++]^E(s,e,o,r,n),b=t[c++]^E(s,o,r,n,e),d=t[c++]^E(s,r,n,e,o);return{s0:i,s1:a,s2:b,s3:d}}function ft(t,n,e,o,r){let{sbox2:s,T01:u,T23:l}=j,c=0;n^=t[c++],e^=t[c++],o^=t[c++],r^=t[c++];let f=t.length/4-2;for(let p=0;p<f;p++){let y=t[c++]^A(u,l,n,r,o,e),w=t[c++]^A(u,l,e,n,r,o),g=t[c++]^A(u,l,o,e,n,r),h=t[c++]^A(u,l,r,o,e,n);n=y,e=w,o=g,r=h}let i=t[c++]^E(s,n,r,o,e),a=t[c++]^E(s,e,n,r,o),b=t[c++]^E(s,o,e,n,r),d=t[c++]^E(s,r,o,e,n);return{s0:i,s1:a,s2:b,s3:d}}function lt(t){if(x(t),t.length%U!==0)throw new Error("aes-(cbc/ecb).decrypt ciphertext should consist of blocks with size "+U)}function ut(t,n,e){x(t);let o=t.length,r=o%U;if(!n&&r!==0)throw new Error("aec/(cbc-ecb): unpadded plaintext with disabled padding");B(t)||(t=v(t));let s=m(t);if(n){let l=U-r;l||(l=U),o=o+l}e=K(o,e),C(t,e);let u=m(e);return{b:s,o:u,out:e}}function at(t,n){if(!n)return t;let e=t.length;if(!e)throw new Error("aes/pcks5: empty ciphertext not allowed");let o=t[e-1];if(o<=0||o>16)throw new Error("aes/pcks5: wrong padding");let r=t.subarray(0,-o);for(let s=0;s<o;s++)if(t[e-s-1]!==o)throw new Error("aes/pcks5: wrong padding");return r}function gt(t){let n=new Uint8Array(16),e=m(n);n.set(t);let o=U-t.length;for(let r=U-o;r<U;r++)n[r]=o;return e}var W=P({blockSize:16,nonceLength:16},function(n,e,o={}){let r=!o.disablePadding;return{encrypt(s,u){let l=V(n),{b:c,o:f,out:i}=ut(s,r,u),a=e,b=[l];B(a)||b.push(a=v(a));let d=m(a),p=d[0],y=d[1],w=d[2],g=d[3],h=0;for(;h+4<=c.length;)p^=c[h+0],y^=c[h+1],w^=c[h+2],g^=c[h+3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g;if(r){let L=gt(s.subarray(h*4));p^=L[0],y^=L[1],w^=L[2],g^=L[3],{s0:p,s1:y,s2:w,s3:g}=H(l,p,y,w,g),f[h++]=p,f[h++]=y,f[h++]=w,f[h++]=g}return T(...b),i},decrypt(s,u){lt(s);let l=it(n),c=e,f=[l];B(c)||f.push(c=v(c));let i=m(c);u=K(s.length,u),B(s)||f.push(s=v(s)),C(s,u);let a=m(s),b=m(u),d=i[0],p=i[1],y=i[2],w=i[3];for(let g=0;g+4<=a.length;){let h=d,L=p,q=y,D=w;d=a[g+0],p=a[g+1],y=a[g+2],w=a[g+3];let{s0:F,s1:Y,s2:Z,s3:R}=ft(l,d,p,y,w);b[g++]=F^h,b[g++]=Y^L,b[g++]=Z^q,b[g++]=R^D}return T(...f),at(u,r)}}});return tt(ht);})();
/*! Bundled license information:

@noble/ciphers/esm/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/
