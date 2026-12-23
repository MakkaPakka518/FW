# Rex 直连弹幕模块 1.0.8：分片与缓存实现说明

> 对应模块：`rex.danmu.makka.direct`
>
> 当前稳定版本：`1.0.8`
>
> 源码文件：`/home/user/Doubao/chats/38450397148039170/rex.danmu.makka.direct-1.0.8.js`
>
> 适用场景：Rex 宿主内运行的纯前端模块，直接请求腾讯、爱奇艺、优酷、芒果、巴哈五个内置弹幕源；额外 API 走补充源逻辑。

---

## 1. 一句话理解

**打开剧集只拉“分集目录”，播放时只按当前 30 秒窗口去官方源请求覆盖这一小段的分片，解析后的分片正文放内存缓存里复用；目录、详情、搜索放持久缓存；失败和空分片绝不写入缓存。**

所以体感是：

- 首次打开某集 / 新时间段：发一次源站请求，通常几百毫秒到一两秒；
- 同一段回看、重复调用：内存分片缓存命中，0 次网络请求，几毫秒；
- 爱奇艺这种 60 秒源分片：一个分片覆盖两个 30 秒窗口，第二个窗口直接 0 请求；
- 源站临时失败：不会把“0 条”当作成功结果缓存，下次仍可恢复；
- token / 目录过期：清状态、刷新目录，并重试当前窗口一次。

---

## 2. 整体调用链

```text
searchDanmu(title)
  └─ 内置源搜索 + 可选的额外补充 API
       └─ 结果 animeId 写入 meta 映射，并带搜索缓存

getDetailById(animeId)
  └─ 查详情缓存（6 小时）
       └─ 未命中：向对应源拉分集列表 episodes
            └─ 返回 episodeId（内置源是编码后的 commentId）

getCommentsById(commentId)
  └─ ensureEpisodeState(commentId)
       ├─ 命中 MEM_STATES 且未过 30 分钟：直接复用
       └─ 未命中：prepareBuiltinEpisode()
            ├─ 先查持久化目录缓存（6 小时）
            └─ 未命中才请求源站分集目录 segmentList
                 └─ 写入目录缓存
  └─ 内置源返回目录；自定义整集源返回 wholeResponse

getCommentsWithSegmentTime({ commentId, segmentTime })
  └─ 计算当前 30 秒桶 [a, s)
       └─ ensureEpisodeState(commentId)
            └─ 从目录选出与 [a, s) 相交的源分片
                 └─ Promise.all(fetchBuiltinChunk(...))
                      ├─ chunks 命中：直接返回
                      ├─ chunkPromises 命中：复用进行中的 Promise
                      └─ 都没有：loadSegmentFromSource() 请求当前分片
                           └─ 非空才写入 chunks
       └─ 合并、按 p 精确过滤 [a, s)、去重、当前桶文本合并
       └─ 应用屏蔽词 / 简繁 / 颜色 / maxCount 抽样 / 点赞角标
       └─ 返回 { count, comments }
```

---

## 3. 分片模型细节

### 3.1 内置源的分集 ID 是编码 token

常量前缀：

```text
REXDIRECT_BUILTIN_EPISODE__
REXDIRECT_CUSTOM_ANIME__
REXDIRECT_CUSTOM_EPISODE__
```

内置源 `commentId` 格式：

```text
REXDIRECT_BUILTIN_EPISODE__%7B%22s%22%3A%22tencent%22%2C%22u%22%3A%22i0032qxbi2v%22%7D
```

解码后是：

```js
{
  s: "tencent",       // 来源 key：tencent / iqiyi / youku / imgo / bahamut
  u: "i0032qxbi2v"    // 该源里的分集 ID
}
```

`SOURCE_DEFS` 对应关系：

| key | 源 | typeName |
|---|---|---|
| `tencent` | 腾讯 | `qq` |
| `iqiyi` | 爱奇艺 | `qiyi` |
| `youku` | 优酷 | `youku` |
| `imgo` | 芒果 | `imgo` |
| `bahamut` | 巴哈 | `bahamut` |

### 3.2 分集目录 `segmentList`

`getCommentsById()` 对内置源只返回目录，典型结构：

```json
{
  "type": "qq",
  "duration": 2687.13,
  "segmentList": [
    {
      "type": "qq",
      "segment_start": 0,
      "segment_end": 30,
      "url": "https://dm.video.qq.com/barrage/segment/.../0/30000"
    },
    {
      "type": "qq",
      "segment_start": 30,
      "segment_end": 60,
      "url": "https://dm.video.qq.com/barrage/segment/.../30000/60000"
    }
  ]
}
```

`normalizeSegmentList()` 做归一化：

- 过滤空项和非对象；
- `segment_start`、`segment_end` 转数字，必须有限且 `segment_end > segment_start`；
- `type` 不存在时回退 `source` 或 `"unknown"`；
- `url` 为空时回退为该集 `episodeId`；
- 按 `segment_start` 升序排序。

只有 `segmentList` 非空才会写入目录缓存；空目录直接报错，不会缓存在那里。

### 3.3 播放时间如何切 30 秒桶

`getCommentsWithSegmentTime` 中：

```js
const r = Math.max(0, Number(segmentTime) || 0);
const a = Math.floor(r / 30) * 30;
const s = a + 30;
```

即每次只看半开区间 `[a, s)`：

| segmentTime | 当前窗口 |
|---:|---|
| 0 ~ 29.99 | `[0, 30)` |
| 30 ~ 59.99 | `[30, 60)` |
| 60 ~ 89.99 | `[60, 90)` |
| 240 ~ 269.99 | `[240, 270)` |

### 3.4 从目录选当前窗口覆盖的分片

`getSegmentsForRange(state, a, s)` 的筛选逻辑：

```js
segment_start < s && (segment_end > a || (type === "qiyi" && segment_end === a))
```

含义：

- 分片开始早于窗口结束；
- 且分片结束晚于窗口开始（有交集）；
- **爱奇艺额外允许 `segment_end === a`**：当窗口正好从 60、240 这种边界开始时，把上一个 60 秒分片的右端点也带进来。

为什么爱奇艺要特殊处理：

- 爱奇艺源分片通常是 60 秒一段，例如 `[0, 60)`、`[60, 120)`、`[240, 300)`；
- 源接口的右端点语义和腾讯 30 秒分片不完全一致，边界秒可能挂在上一分片里；
- 如果只按 `segment_end > a`，窗口从 240 开始时就会漏掉 `[180, 240]` 里时间正好为 240 的弹幕；
- 把两段都取回来后，后面会按弹幕自己的 `p` 时间做 `[a, s)` 精确过滤，并用 `cid|p|m` 去重，所以不会重复显示。

腾讯和爱奇艺实测差异：

| 源 | 常见分片粒度 | 示例 |
|---|---|---|
| 腾讯 | 30 秒 | `[0,30)`、`[30,60)`、`[60,90)` |
| 爱奇艺 | 60 秒 | `[0,60)`、`[60,120)`、`[240,300)` |

### 3.5 并行请求当前窗口所需分片

```js
const segments = getSegmentsForRange(state, a, s);
const results = await Promise.all(segments.map(seg => fetchBuiltinChunk(state, seg)));
```

- 当前窗口只覆盖一个分片时：一个请求；
- 边界跨两个分片时：两个请求并行；
- 某个分片已缓存时：对应 Promise 立刻返回缓存数组，实际只剩未命中的分片发网络请求。

**1.0.8 已不在返回前调用 `prefetchNextBucket`**。文件里 `prefetchNextBucket`、`fetchTencentCombined`、`getTencentCombinedSegment` 的定义还在，但当前 `getCommentsWithSegmentTime` 路径不调用，属于历史遗留死代码。不要误以为还在预取。

### 3.6 分片正文的过滤与处理

拿到合并后的分片数组 `d` 后：

1. 必须是对象，且 `p` 是字符串；
2. `getCommentTime(e)` 解析 `p` 第一个逗号前的时间，必须有限；
3. 时间必须满足 `a <= time < s`；
4. `m` 必须是非空字符串；
5. 按 `${cid ?? ""}|${p}|${m}` 去重；
6. `mergeDuplicateMessages(y, () => 0)` 只在**当前 30 秒桶内**按文本合并重复弹幕；
   - 合并逻辑会去掉末尾 `x N` / `× N` 再比较文本；
   - 多个重复文本变成一个条目，`m` 变成 `文本 x 出现次数`，`like` 累加；
   - 因为第二个参数恒为 `0`，所以不会像旧版那样跨 60 秒窗口吞掉后一个桶的同文本弹幕。
7. `maxCount` 大于 0 时才做确定性抽样：
   - 先估算整集有多少个 30 秒窗口 `ceil(duration / 30)`；
   - 计算当前窗口应保留的比例 `f / (v.length * windows)`；
   - 用 FNV-1a 哈希对每条弹幕的 `cid|p|m` 做稳定筛选；
   - `maxCount` 为 0（默认/不限制）时整段保留。
8. `processDanmuComments()`：
   - 屏蔽词过滤；
   - `convertMode` 简繁转换；
   - `colorMode` 颜色比例改写；
   - 这里传 `maxCount: "0"`、`applyLimit: false`，避免二次截断；
9. `appendLikeBadges()` 给达到阈值的弹幕文本追加 `♡数字` / `🔥数字`；
10. 返回 `{ count: comments.length, comments }`。

### 3.7 自定义/额外补充 API 的分支

如果 `commentId` 是 `REXDIRECT_CUSTOM_EPISODE__` 开头，或走补充 API：

- `prepareCustomEpisode()` 会请求一次整集接口：

  ```text
  {server}/api/v2/comment/{id}?withRelated=true&chConvert=0&format=json
  ```

- 返回的 `comments` 经 `normalizeCustomComments()` 放进 `ownComments`；
- `getCommentsWithSegmentTime` 的自定义分支直接拿 `ownComments`，再走同样的 `[a, s)` 过滤、去重、当前桶合并、设置处理；
- 它没有源分片目录的 `chunks` 概念，主要靠 `MEM_STATES` 缓存整集正文。

---

## 4. 缓存系统细节

### 4.1 缓存分层总览

| 缓存层 | 位置 | Key | TTL | 上限 | 存什么 |
|---|---|---|---:|---:|---|
| 搜索缓存 | 内存镜像 + `Widget.storage` | `rex_direct_search_source_cache_v2` | 30 分钟 | 120 条 | 每个源对关键词的搜索结果 |
| 详情缓存 | 内存镜像 + `Widget.storage` | `rex_direct_detail_cache_v1` | 6 小时 | 50 条 | `animeId` → `episodes` 分集列表 |
| 目录缓存 | 内存镜像 + `Widget.storage` | `rex_direct_dir_cache_v1` | 6 小时 | 24 条 | `commentId` → `{type,duration,segmentList}` |
| 元信息映射 | 内存 + `Widget.storage` | `rex_direct_meta_v1` | 无 TTL | 80 条 | 编码 ID → 标题/来源等元数据 |
| 当前剧集状态 | 仅模块内存 `MEM_STATES` | 完整 `commentId` 字符串 | 30 分钟 | 12 个剧集 | `directory`、`chunks`、`chunkPromises` 等 |
| 已取分片正文 | 当前剧集状态的 `chunks` | `type:segment_start:segment_end:url` | 跟随 `MEM_STATES` | 每个状态若干 | 已解析、已归一化的分片弹幕数组 |
| 进行中请求 | 当前剧集状态的 `chunkPromises` | 同上 | 请求生命周期 | 同上 | 尚未 resolve 的 Promise，用于合并重复请求 |

关键区分：

- **持久缓存**：搜索、详情、目录、meta；重开 Rex 仍在；
- **内存缓存**：`MEM_STATES`、`chunks`、`chunkPromises`；关掉 Rex 或状态过期就没了；**分片正文不写入 `Widget.storage`**。

### 4.2 持久 TTL 缓存怎么工作

相关变量：

```js
SEARCH_CACHE_TTL_MS = 1800 * 1000;      // 30 分钟
DETAIL_CACHE_TTL_MS = 360 * 60 * 1000;  // 6 小时
DIR_CACHE_TTL_MS    = 360 * 60 * 1000;  // 6 小时

MAX_SEARCH_CACHE = 120;
MAX_DETAIL_CACHE = 50;
MAX_DIR_CACHE    = 24;
MAX_META_ENTRIES = 80;
```

`MEM_TTL_CACHES` 是每个持久缓存 key 在内存里的镜像 Map，避免每次操作都读 `Widget.storage`：

- `loadTtlCache(key, max, ttl)`：
  - 先查 `MEM_TTL_CACHES`，没有才读 `Widget.storage`；
  - 调 `pruneTtlCache()` 删除过期项和超上限项；
  - 有变化才写回 storage；
- `putTtlCache(key, id, value, max)`：
  - 读取或创建缓存对象；
  - 写入 `cache[id] = { ts: Date.now(), value }`；
  - 调用 `pruneTtlCache()`（这里传入的 TTL 是 `Number.MAX_SAFE_INTEGER`，主要做数量淘汰）；
  - 写回 storage。

`pruneTtlCache()` 行为：

- 只要 `!entry || typeof entry !== "object" || typeof entry.ts !== "number" || Date.now() - entry.ts > ttl` 就删除；
- 删除后如果数量超过最大值，按 `ts` 从旧到新排序，删除最旧的多余条目；
- 是**按最后写入时间排序淘汰**，不是 LRU（访问不会刷新 `ts`）。

各类缓存的写入条件：

- 搜索：有 `freshSources` 结果才更新对应源缓存；
- 详情：`episodes` 必须是非空数组才写；
- 目录：`segmentList` 必须是非空数组才写；
- 目录缓存删除：`removeDirectoryCache(commentId)` 直接 `delete cache[commentId]` 并写回 storage。

### 4.3 当前剧集状态 `MEM_STATES`

```js
const MEM_STATES = new Map();
const STATE_TTL_MS = 1800 * 1000; // 30 分钟
```

Key 是完整的 `commentId` 字符串。每个状态：

```js
{
  key: String(commentId),
  createdAt: Date.now(),
  custom: false,
  directory: { type, duration, segmentList },
  ownComments: null,
  whole: null,
  wholeResponse: null,
  chunks: new Map(),
  chunkPromises: new Map(),
  params: 调用参数
}
```

`ensureEpisodeState(commentId, params)`：

1. `const cached = MEM_STATES.get(String(commentId))`
2. 如果存在且 `Date.now() - cached.createdAt < STATE_TTL_MS`，直接返回；
3. 否则重新 prepare：
   - 自定义 ID → `prepareCustomEpisode`
   - 内置 ID → `prepareBuiltinEpisode`
4. 写入 `MEM_STATES`；
5. 如果 `MEM_STATES.size > 12`，删除 Map 中最先插入的那一个 key（如果它不是当前 key）。

注意几个细节：

- TTL 从 `createdAt` 算，不是每次访问都续期，也不是滑动过期；
- 最多 12 个剧集，超过后按插入顺序 FIFO 删除，不是 LRU；
- 状态过期后会重新走 `prepareBuiltinEpisode`，如果目录缓存还在，仍然不会重新请求源站目录，只是 `chunks` 被清空。

### 4.4 `prepareBuiltinEpisode` 如何利用目录缓存

```js
async function prepareBuiltinEpisode(commentId, params, forceRefresh) {
  // 1. 解码 commentId → { s, u }
  // 2. forceRefresh 为真时跳过目录缓存
  const directory = forceRefresh ? null : await getDirectoryCache(commentId);
  if (directory) {
    return {
      key: String(commentId),
      createdAt: Date.now(),
      custom: false,
      directory,
      chunks: new Map(),
      chunkPromises: new Map(),
      params
    };
  }

  // 3. 未命中：调用 source.getComments(episodeId, typeName, true)
  //    true 表示只要分片目录，不拉整集弹幕
  // 4. normalizeSegmentList()
  // 5. putDirectoryCache(commentId, { type, duration, segmentList })
  // 6. 返回带 directory 的状态
}
```

所以：

- 目录命中时，打开剧集完全不发网络请求；
- 目录未命中时，也只发一次“拉分集目录”的轻请求，不会把整集弹幕拉下来；
- 目录缓存是持久化的，关掉 Rex 重开 6 小时内仍然有效。

### 4.5 `chunks` 分片正文缓存

`getChunkKey(segment)`：

```js
`${segment.type || ""}:${segment.segment_start}:${segment.segment_end}:${segment.url || ""}`
```

`fetchBuiltinChunk(state, segment)` 流程：

1. 从 `state.key` 解码出源类型，确认 `SOURCE_DEFS[source]` 存在；
2. 计算 `key`；
3. `state.chunks.has(key)` → 直接返回缓存数组；
4. `state.chunkPromises.has(key)` → 返回同一个进行中的 Promise；
5. 都没有：
   - 取或创建该源单例 `getSourceInstance(source)`
   - 执行 `loadSegmentFromSource(source, segment, { throwOnError: true })`
   - 只有返回数组且 `length > 0` 时 `state.chunks.set(key, result)`
   - `finally` 中 `state.chunkPromises.delete(key)`

### 4.6 `loadSegmentFromSource` 的“空结果重试一次”

```js
async function loadSegmentFromSource(source, segment, options) {
  const first = await source.getSegmentComments(segment, null, options);
  if (Array.isArray(first) && first.length > 0) return first;

  // 只有“正常返回空数组”才立即重试一次
  const second = await source.getSegmentComments(segment, null, options);
  return Array.isArray(second) ? second : [];
}
```

注意区分两种情况：

- **请求抛错**：直接向上抛，不在这一层重试；
- **请求成功但返回空数组**：再请求一次；
- 第二次仍为空：返回空数组，但 `fetchBuiltinChunk` 不会把它写入 `chunks`。

所以“空”不会变成永久缓存，只是本次没有弹幕。

### 4.7 缓存生命周期示例

以腾讯某一集为例：

1. 第一次打开：
   - `getCommentsById()` → `MEM_STATES` miss → 目录缓存 miss → 请求源目录 → 写目录缓存
   - 返回目录，不拉正文
2. 播放到 0 秒：
   - 窗口 `[0,30)` → 选中 `[0,30)` 分片 → `chunks` miss → 请求分片 → 非空写入 `chunks`
3. 播放到 10 秒：
   - 窗口仍是 `[0,30)` → `chunks` 命中 → 0 网络请求，约几毫秒
4. 播放到 30 秒：
   - 窗口 `[30,60)` → 选中 `[30,60)` 分片 → 新分片 → 请求并写入 `chunks`
5. 回看到 10 秒：
   - 命中 `chunks[qq:0:30:...]` → 0 请求
6. 关闭 Rex 10 分钟后重开同一集：
   - `MEM_STATES` 不在（模块内存清空）→ `prepareBuiltinEpisode` 命中持久目录缓存（6h）→ 不请求目录
   - 当前窗口对应分片在 `chunks` 中不存在 → 只请求当前分片一次
7. 如果一直不关 Rex，看了 30 分钟：
   - `MEM_STATES` 因 `createdAt` 超过 30 分钟而重建 → 目录仍命中持久缓存，`chunks` 清空；
   - 当前窗口重新请求分片，然后继续按内存缓存秒出。
8. 6 小时后打开：
   - 目录缓存过期 → 重新请求一次分集目录；
   - 之后同第 1 步。

爱奇艺 60 秒分片的额外收益：

1. 240 秒：窗口 `[240,270)` → 可能同时考虑 `[180,240]` 和 `[240,300]`
   - `[180,240]` 如果之前播放 180~210 秒时已经缓存，直接命中
   - `[240,300]` 请求并写入 `chunks`
2. 270 秒：窗口 `[270,300)` → 命中 `[240,300]` → 0 请求，实测约 2ms 返回

---

## 5. 错误处理与缓存修复

### 5.1 旧版为什么会坏

1.0.7 及更早的问题不是 Rex 播放器，而是模块自己的分片/缓存处理：

1. **失败被当成成功空片**
   - 腾讯/爱奇艺/芒果/巴哈的分片请求 `catch` 后返回 `[]`；
   - `loadSegmentFromSource` 重试一次仍空也返回 `[]`；
   - `fetchBuiltinChunk` 把 `[]` 缓存进 `chunks`；
   - `getCommentsWithSegmentTime` 又把查询失败 `catch` 成 `[]`，最终返回 `{count:0, comments:[]}` 成功；
   - 宿主收到“成功空分片”，把 coverage 写进已加载，之后不再重试，导致显示 62 条但永远不显示后续弹幕。

2. **缓存过期/投毒**
   - 状态、目录、详情缓存时间很长；
   - 优酷 token、芒果 CDN 版本等会过期；
   - 空结果或旧状态一旦被缓存，退出重播仍复用，直到缓存失效或重建，于是出现“隔一会儿再进又好了”。

3. **宽窗口 + 跨桶去重**
   - 旧版用 `MERGE_WINDOW_SECONDS = 60` 的宽窗口先过滤，再用跨整个窗口的文本合并；
   - 后一个 30 秒分片里与前一个桶相同文本的弹幕会被丢掉，导致条数偏少，看起来像“弹幕没了”。

4. **提前并发预取放大问题**
   - 旧版在返回前 `fire-and-forget` 调用 `prefetchNextBucket`；
   - 同时发出多个源分片请求，容易超时/风控；
   - `httpGet/httpPost` 的超时默认 15 秒，且 `retries` 参数实际没有实现重试；
   - 旧版对错误重试两次，失败一次可能拖到 29 秒才返回空数组。

### 5.2 1.0.8 的修复策略

#### 失败抛错，不再吞成空成功

- 腾讯、芒果、巴哈的分片 `catch` 改成 `log` 后 `throw`；
- 爱奇艺已有 `throwOnError` 分支，通过第三参数 `{ throwOnError: true }` 触发；
- 优酷：
  - 响应缺少 `data.data.result` → 抛 `优酷分片响应异常`；
  - `code === "-1"` → 抛带 `refreshDirectory: true` 的 `优酷分片 token 已失效`；
  - 正常才返回 `data.result`。

#### `BaseSource.getSegmentComments` 保留归一化

`loadSegmentFromSource` 必须调用 `source.getSegmentComments(segment, null, options)`，不能直接调 `getEpisodeSegmentDanmu()`。

原因：`getSegmentComments` 内部会做：

1. `getEpisodeSegmentDanmu`
2. `normalizeComments`
3. `convertToDanmakuJson`

直接调原始方法会拿到未归一化的对象，缺少 `p`、`m` 等字段，后续 `getCommentTime` 解析错误，所有弹幕都会被过滤掉，表现为 `count: 0`。这是 1.0.8 打补丁过程中踩过的坑。

对应函数签名：

```js
async getSegmentComments(episode, progressCallback = null, options = {}) {
  // 第三个参数 options 传给 getEpisodeSegmentDanmu(episode, options)
}
```

第二个参数 `null` 是进度回调，不要误把 `{ throwOnError: true }` 传到第二个参数。

#### 空分片不写 `chunks`

```js
const result = await loadSegmentFromSource(source, segment, { throwOnError: true });
if (Array.isArray(result) && result.length > 0) {
  state.chunks.set(key, result);
}
return result;
```

#### 分片失败时清状态

`getCommentsWithSegmentTime` 的 `catch`：

1. 从 `MEM_STATES` 删除当前 `commentId`；
2. `removeDirectoryCache(commentId)`；
3. 判断错误是否可重试：

```js
const canRetry =
  !!err.refreshDirectory ||
  /HTTP (401|403|404|410)|token|过期|失效/i.test(String(err.message || err));
```

4. 可重试：
   - 日志：`[直连弹幕] 分集目录可能过期，刷新后重试分片 a-s`
   - `prepareBuiltinEpisode(commentId, params, true)` 强制跳过目录缓存；
   - 重新 `MEM_STATES.set`；
   - 再拉一次当前窗口分片；
5. 不可重试：直接抛错，不返回空成功。

#### 只缓存非空目录

`putDirectoryCache` 要求：

```js
directory && Array.isArray(directory.segmentList) && directory.segmentList.length > 0
```

否则不写。

### 5.3 旧失败链路 vs 新行为对照

| 场景 | 1.0.7 旧行为 | 1.0.8 新行为 |
|---|---|---|
| 分片请求超时/网络错误 | catch 成 `[]`，最终成功返回 0 条 | 抛错，抛出当前窗口 |
| 分片请求返回空数组 | 重试一次，仍空也缓存 `[]` | 重试一次，仍空返回 `[]`，但不写 `chunks` |
| 返回 0 条 | 宿主写入 coverage，之后不重试 | 明确错误，清状态和目录缓存，下次仍可重试 |
| Token/403/410/404 | 吞掉或返回空 | 刷新目录并重试一次；失败则抛错 |
| 跨桶同文本弹幕 | 会被前一个 60 秒窗口合并吃掉 | 只合并当前 30 秒桶，不跨桶 |
| 返回前预取后续桶 | 并发预取导致慢/风控 | 已移除当前路径预取 |
| 爱奇艺 60 秒分片边界 | 可能漏或处理不一致 | 目录边界特判 + `[a,s)` 精确过滤 + `cid|p|m` 去重 |

---

## 6. 为什么 1.0.8 稳定且快

### 6.1 快的原因

1. **搜索/详情/目录缓存提前挡住网络请求**
   - 大多数再次进入不需要重新搜索或拉分集目录；
   - 目录缓存 6 小时有效。

2. **目录只含分片地址，不下载整集正文**
   - 打开剧集时数据非常小；
   - 不会有几千条弹幕的下载和过滤。

3. **每次只取当前 30 秒覆盖的源分片**
   - 请求体积小；
   - 网络耗时稳定；
   - 不会一次性并发拉很多桶。

4. **内存 `chunks` 复用**
   - 同一时间窗口再次调用直接 0 请求；
   - 爱奇艺 60 秒分片可覆盖两个 30 秒窗口；
   - 实测 0 请求返回耗时约 2–6ms。

5. **`chunkPromises` 请求合并**
   - Rex 短时间对同一分片重复触发时，只发一次网络请求。

6. **本地处理量小**
   - 只过滤当前窗口的几十到一两百条；
   - 处理步骤线性、内存开销小。

### 6.2 稳的原因

1. **失败不会伪装成“成功但 0 条”**
2. **空分片不缓存**
3. **过期 token/目录自动刷新重试一次**
4. **不再跨桶去重丢弹幕**
5. **不再提前并发预取导致超时、限流**
6. **状态缓存过期或爆炸时可控重建**
7. **自定义/整集源和内置分片源分开走各自分支，不会互相污染

---

## 7. 实测与验证记录

### 7.1 腾讯《庆余年》第 1 集

1.0.8 探针结果（`getCommentsWithSegmentTime`）：

| segmentTime | count | 耗时 | HTTP 请求数 |
|---:|---:|---:|---:|
| 0 | 533 | 约 5229ms（首次） | 1 |
| 10 | 533 | 约 6ms | 0 |
| 30 | 539 | 约 689ms | 1 |
| 60 | 540 | 约 721ms | 1 |
| 90 | 531 | 约 494ms | 1 |
| 120 | 528 | 约 479ms | 1 |
| 150 | 529 | 约 427ms | 1 |

每个桶的 `min/max` 时间都落在对应 `[a, s)` 区间内。

### 7.2 爱奇艺《莲花楼》第 1 集

| segmentTime | count | 耗时 | HTTP 请求数 | 说明 |
|---:|---:|---:|---:|---|
| 0 | 179 | 约 638ms | 1 | 首次 |
| 10 | 179 | 约 2ms | 0 | 命中 60 秒分片缓存 |
| 30 | 154 | 约 2ms | 0 | 命中缓存 |
| 60 | 151 | 约 713ms | 1 | 新 60 秒分片 |
| 90 | 171 | 约 3ms | 0 | 命中缓存 |
| 120 | 170 | 约 741ms | 1 | 新分片 |
| 150 | 182 | 约 2ms | 0 | 命中缓存 |
| 180 | 164 | 约 548ms | 1 | 新分片 |
| 210 | 157 | 约 2ms | 0 | 命中缓存 |
| 240 | 133 | 约 641ms | 1 | 新分片 |
| 270 | 140 | 约 2ms | 0 | 命中缓存 |
| 300 | 136 | 约 650ms | 1 | 新分片 |

1.0.7 在同样环境里出现过：

- 240 秒耗时约 29.5 秒，日志有分片失败/重试，返回 `count: 7` 且全部 P 时间正好是 240；
- 270 秒返回 `count: 0`；
- 300 秒又恢复 `count: 129`。

1.0.8 后 240/270/300 都正常返回不为 0，没有把失败空片写进缓存。

### 7.3 错误注入验证

用临时故障探针模拟腾讯分片 URL `/30000/60000`：

1. **持续 HTTP 403**：
   - 第一次调用 `getCommentsWithSegmentTime` 失败；
   - 返回 `HTTP 403: forbidden`，不是 `{count:0, comments:[]}`；
   - `failHits` 记录失败请求，随后恢复网络再请求同一时间段，成功返回 `count: 539`；
   - 证明失败不会写毒缓存。

2. **首次 403、随后恢复（单次注入）**：
   - 模块日志：
     - `[tencent] 请求分片弹幕失败`
     - `[直连弹幕] 分片 30-60 获取失败: HTTP 403: forbidden`
     - `[直连弹幕] 分集目录可能过期，刷新后重试分片 30-60`
   - 刷新目录后第二次请求成功，返回 `count: 208`；
   - 证明 token/403 类错误会刷新目录并重试一次。

### 7.4 语法与模块校验

- `validate.mjs` 输出：

```json
{
  "id": "rex.danmu.makka.direct",
  "issues": []
}
```

- `node --check` 通过（针对复制出的 `.mjs` 形式）。
- 需要注意：如果目录里没有 `package.json`，直接 `node --check worker.js` 可能漏检 ESM 语法，统一复制为 `.mjs` 再检查或使用 acorn `sourceType=module`。

### 7.5 尚未实时验证的源

- 优酷：当前环境拉优酷目录为空（`未获取到弹幕分片`），未能在线跑通分片；
- 芒果、巴哈姆特：未跑 live 分片探针；
- 这三个源在 1.0.8 走同一套失败抛错、非空缓存、刷新重试框架，但真机若遇到异常仍需抓具体剧集和源日志确认。

---

## 8. 踩坑记录（后续改代码前必看）

### 8.1 不要把失败 `catch` 成 `[]`

一旦把错误吞成空数组并返回成功，宿主会把该分片当作“已加载但没有弹幕”，后续不会再请求。结果是：

- 开头有弹幕，播放过当前条数后彻底没弹幕；
- 界面显示 62 条/200 条/800 条，但屏幕没后续内容；
- 退出重进有时恢复、有时仍复用坏状态。

### 8.2 不要把空数组写入 `chunks`

即使正常返回 `[]`，也不要写：

```js
if (Array.isArray(result) && result.length > 0) {
  state.chunks.set(key, result);
}
```

否则源站临时抽风一次，这个时段就永久卡空。

### 8.3 不要直接从 `loadSegmentFromSource` 调原始 `getEpisodeSegmentDanmu`

1.0.8 打补丁时曾把：

```js
source.getSegmentComments(segment, null, options)
```

误改成：

```js
source.getEpisodeSegmentDanmu(segment, options)
```

结果：

- 返回的是原始源对象，不是统一的 `{cid, p, m}` 结构；
- 腾讯原始对象没有 `p` 字符串；
- 最终所有弹幕被过滤，`count` 全为 0。

必须走 `getSegmentComments(segment, null, options)` 保留 `normalizeComments` 和 `convertToDanmakuJson`。

### 8.4 `getSegmentComments` 第二个参数和第三个参数别传错

```js
getSegmentComments(episode, progressCallback, options)
```

- 第二个参数是进度回调，分片直连时传 `null`；
- 第三个参数才是 `{ throwOnError: true }`；
- 如果误把 options 传第二参数，`throwOnError` 不会生效，爱奇艺等源可能仍按旧逻辑处理错误。

### 8.5 别恢复跨桶去重

旧版用 `MERGE_WINDOW_SECONDS = 60` 的宽窗口，再 `mergeDuplicateMessages(y, () => 0)` 做全局文本合并，会把后一个 30 秒桶里与前一个桶同文本的弹幕吞掉。

正确做法：

- 先精确过滤 `[a, s)`；
- 去重 Key 用 `cid|p|m`；
- 只在当前桶内调用 `mergeDuplicateMessages(y, () => 0)`；
- 不要用 `MERGE_WINDOW_SECONDS` 作为合并分组。

### 8.6 别恢复 `prefetchNextBucket`

虽然文件里函数还在，但不要再接回 `getCommentsWithSegmentTime`：

- 会在当前窗口返回前并发请求后续桶；
- 容易和当前请求抢连接；
- 源站限流/超时才恢复的失败空片问题会被放大；
- 用户体感反而变慢。

### 8.7 爱奇艺右端点边界不能删

`getSegmentsForRange` 里的：

```js
|| r.type === "qiyi" && s === e
```

其中 `s` 是分片 `segment_end`，`e` 是窗口开始 `a`。

删掉后，窗口从 60、240 这种边界开始时可能漏掉上一段右端点弹幕。不要只看 `segment_end > a`。

### 8.8 `httpGet/httpPost` 的 `retries` 参数没有实际重试

底层 shim 里虽然函数签名可能带 `retries`，但实际只发一次请求，超时默认 15 秒（`Widget.http.request` 的 timeout 取 3–40 秒，优先 `__REX_HTTP_TIMEOUT_SECONDS__`）。

所以：

- 不要指望传 `retries: 2` 就能自动重试；
- 旧版失败重试两次可能把一次错误拖到 29 秒；
- 1.0.8 只在正常空数组时重试一次，错误直接交上层决定是否刷新目录重试。

### 8.9 `MEM_STATES` 不是 LRU

- 30 分钟从 `createdAt` 算，访问不会续期；
- 超过 12 个剧集按插入顺序删除最早的，不是最近最少使用；
- 状态里 `chunks` 只活在这个状态下，状态过期/被淘汰就丢分片正文；
- 目录缓存是持久化的，所以重开 Rex 时还能秒出目录，但正文要重新拉一次当前分片。

### 8.10 目录缓存和分片缓存不要混为一谈

- 目录缓存是持久化缓存，6 小时 / 24 条，空目录不写；
- 分片正文只在 `MEM_STATES.chunks` 里，不写 storage；
- 不要把整个 `chunks` 持久化，体积大、容易过期污染，且重开 Rex 当前分片重拉一次成本可以接受；
- 目录缓存失效/损坏时要 `removeDirectoryCache(commentId)`，并用 `prepareBuiltinEpisode(commentId, params, true)` 强制重建。

### 8.11 `getCommentsWithSegmentTime` 返回成功空数组的边界

正常情况下，新版本在源请求抛错时会抛出，不返回空成功；但如果源站确实正常返回空分片（比如这 30 秒本来就没人发弹幕），返回 `{count:0, comments:[]}` 是合理结果。区分标准：

- **网络错误 / HTTP 403 / token 失效** → 抛错或刷新重试；
- **请求成功且分片确实为空** → 可以返回空数组，但不写缓存。

### 8.12 `getCommentsById` 不等于把整集弹幕加载完

内置源下 `getCommentsById()` 只返回目录 `{type, duration, segmentList}`，不是整集弹幕正文。真正的弹幕按时间窗口在 `getCommentsWithSegmentTime()` 中按需加载。

如果后续有人修改 `getCommentsById` 让它顺手拉整集正文，会破坏“打开快、按需拉”的核心优势。

### 8.13 自定义/补充源与内置源分支不同

- `isCustomEpisodeId(id)` 或 `state.custom` 为真：直接使用 `ownComments` / `whole.comments`，走整集数据，不分片；
- 内置源：必须走分片目录和 `chunks`；
- 不要把自定义源的整集逻辑硬套到内置源，反之亦然。

---

## 9. 修改模块时的最低检查清单

1. 修改后先复制成 `.mjs` 做 `node --check`，再跑 `validate.mjs`；
2. 用腾讯 30 秒分片源连续跑多个时间点，确认无 0 条异常桶；
3. 用爱奇艺 60 秒分片源跑跨边界时间点（如 0、30、60、90、180、210、240、270、300），确认边界和缓存复用正常；
4. 注入 HTTP 403：
   - 确认抛错而不是返回成功 0 条；
   - 确认后续恢复后能正常取回；
   - 确认首次 403 时刷新目录并重试一次；
5. 确认失败后 `chunks` 没有空数组、没有把空目录写缓存；
6. 确认没有重新接回跨桶去重和提前预取；
7. 确认所有设置保持原样：屏蔽词、简繁、颜色比例、数量上限、搜索屏蔽词等；
8. 保留 `cid|p|m` 去重和 `[a, s)` 精确过滤。

---

## 10. 关键文件与调试资料

- 当前模块源文件：`/home/user/Doubao/chats/38450397148039170/rex.danmu.makka.direct-1.0.8.js`
- 旧版本基线：`/home/user/Doubao/chats/38450397148039170/rex.danmu.makka.direct-1.0.7.js`
- 正常参考模块：用户上传的 `rex.danmu.js`（约 50KB，`id: rex.danmu`，v1.0.7）
  - 关键文件路径：`/home/user/.doubao/agent_mode/workspace/.sessions/38450397148039170/attachments/rex.danmu.js`
  - 其核心契约：`getCommentsById` 重新 `prepareDanmuEpisode` 并清旧状态；`getCommentsWithSegmentTime` 只取当前 30 秒窗口；分片请求错误抛错不返回空成功；HTTP 410 刷新目录递归重试一次；分片正文先校验 `p` 再缓存；`chunks` 最多 4 条；当前窗口内 `cid||"" + p + m` 去重；返回 `{count, comments}`。
- 临时探针脚本（历史验证用，可能已清理）：`/tmp/danmu_probe.mjs`
- 临时错误注入脚本（历史验证用）：`/tmp/danmu_fail_test.mjs`
- 模块校验脚本：`/runtime/user_skills/rex-modules/scripts/validate.mjs`

---

## 11. 核心结论

`rex.danmu.makka.direct` 1.0.8 能稳定秒出弹幕，不靠缓存整集，也不靠预取，而是靠：

1. **目录与正文分离**：打开只拿目录，30 秒窗口按需取分片；
2. **分片直连源站**：少中转、数据小、当前窗口并行取；
3. **三层复用**：持久目录缓存 6h + 内存状态 30min + 分片正文 `chunks`；
4. **失败不缓存空结果**：错误抛出、空分片不写 `chunks`、过期目录强制刷新重试；
5. **窗口精确化**：`[a, s)` 过滤、`cid|p|m` 去重、只合并当前桶、不跨桶吃弹幕。