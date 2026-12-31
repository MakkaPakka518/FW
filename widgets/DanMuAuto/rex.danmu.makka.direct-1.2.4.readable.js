var WidgetMetadata = {
  "id": "rex.danmu.makka.direct",
  "title": "国内源弹幕",
  "version": "1.2.4",
  "requiredVersion": "0.1.0",
  "description": "自带腾讯、爱奇艺、优酷、芒果、巴哈、B站、人人、韩剧TV八个直连弹幕源，B站、巴哈、人人、韩剧TV默认关闭并可在设置中独立开启；无需填写弹幕 API；支持按分集篇名本地自动匹配、B 站扫码登录、台湾繁简转换、颜色比例、弹幕屏蔽词、搜索结果屏蔽、数量上限；可选填写额外补充 API 获取内置源之外平台的弹幕。",
  "author": "𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖",
  "site": "https://t.me/MakkaPakkaOvO",
  "iconurl": "https://assets.rexnow.tv/scripts/rex-icon.png",
  "i18n": {
    "en": {
      "国内源弹幕": "Domestic Source Danmu",
      "搜索弹幕": "Search Danmu",
      "获取详情": "Get Details",
      "获取弹幕": "Get Danmu",
      "启用额外补充 API": "Enable Extra API",
      "启用B站弹幕源": "Enable Bilibili Source",
      "启用巴哈弹幕源": "Enable Bahamut Source",
      "启用人人弹幕源": "Enable Renren Source",
      "启用韩剧TV弹幕源": "Enable Hanjutv Source",
      "开启": "On",
      "关闭": "Off",
      "额外补充 API（可选）": "Extra API (Optional)",
      "弹幕转换": "Danmu Conversion",
      "弹幕颜色": "Danmu Color",
      "弹幕内容屏蔽词 (逗号分隔)": "Blocked Danmu Keywords (comma separated)",
      "搜索结果屏蔽词 (逗号分隔)": "Blocked Search Keywords (comma separated)",
      "弹幕数量上限": "Danmu Count Limit"
    },
    "zh-Hant": {
      "国内源弹幕": "國內源彈幕",
      "搜索弹幕": "搜尋彈幕",
      "获取详情": "取得詳情",
      "获取弹幕": "取得彈幕",
      "启用额外补充 API": "啟用額外補充 API",
      "启用B站弹幕源": "啟用B站彈幕源",
      "启用巴哈弹幕源": "啟用巴哈彈幕源",
      "启用人人弹幕源": "啟用人人彈幕源",
      "启用韩剧TV弹幕源": "啟用韓劇TV彈幕源",
      "开启": "開啟",
      "关闭": "關閉",
      "额外补充 API（可选）": "額外補充 API（可選）",
      "弹幕转换": "彈幕轉換",
      "弹幕颜色": "彈幕顏色",
      "弹幕内容屏蔽词 (逗号分隔)": "彈幕內容屏蔽詞（逗號分隔）",
      "搜索结果屏蔽词 (逗号分隔)": "搜尋結果屏蔽詞（逗號分隔）",
      "弹幕数量上限": "彈幕數量上限"
    }
  },
  "globalParams": [
    {
      "name": "serverEnabled",
      "title": "启用额外补充 API",
      "type": "enumeration",
      "value": "on",
      "description": "关闭后不搜索也不请求额外补充 API，已填写的地址会保留，之后随时可以重新开启。",
      "enumOptions": [
        {
          "title": "开启",
          "value": "on"
        },
        {
          "title": "关闭",
          "value": "off"
        }
      ]
    },
    {
      "name": "bilibiliEnabled",
      "title": "启用B站弹幕源",
      "type": "enumeration",
      "value": "off",
      "description": "默认关闭。开启后会搜索并请求B站弹幕源；关闭时不搜索、不请求，已缓存的B站结果也不会出现在搜索列表中。",
      "enumOptions": [
        {
          "title": "开启",
          "value": "on"
        },
        {
          "title": "关闭",
          "value": "off"
        }
      ]
    },
    {
      "name": "bahamutEnabled",
      "title": "启用巴哈弹幕源",
      "type": "enumeration",
      "value": "off",
      "description": "默认关闭。开启后会搜索并请求巴哈弹幕源；关闭时不搜索、不请求，已缓存的巴哈结果也不会出现在搜索列表中。",
      "enumOptions": [
        {
          "title": "开启",
          "value": "off"
        },
        {
          "title": "关闭",
          "value": "off"
        }
      ]
    },
    {
      "name": "renrenEnabled",
      "title": "启用人人弹幕源",
      "type": "enumeration",
      "value": "off",
      "description": "默认关闭。开启后会搜索并请求人人弹幕源；关闭时不搜索、不请求，已缓存的人人结果也不会出现在搜索列表中。",
      "enumOptions": [
        {
          "title": "开启",
          "value": "on"
        },
        {
          "title": "关闭",
          "value": "off"
        }
      ]
    },
    {
      "name": "hanjutvEnabled",
      "title": "启用韩剧TV弹幕源",
      "type": "enumeration",
      "value": "off",
      "description": "默认关闭。开启后会搜索并请求韩剧TV弹幕源；关闭时不搜索、不请求，已缓存的韩剧TV结果也不会出现在搜索列表中。",
      "enumOptions": [
        {
          "title": "开启",
          "value": "on"
        },
        {
          "title": "关闭",
          "value": "off"
        }
      ]
    },
    {
      "name": "server",
      "title": "额外补充 API（可选）",
      "type": "input",
      "placeholders": [
        {
          "title": "https://your-danmu-api.example.com",
          "value": ""
        }
      ],
      "value": "",
      "description": "模块已经自带腾讯、爱奇艺、优酷、芒果、巴哈、B站、人人、韩剧TV八个直连弹幕源，无需填写此处。只有在需要补充内置源之外平台的弹幕时，才填写兼容弹弹play接口的弹幕 API。每行一条，可写 名称,地址；只写地址时显示为「补充源」，不会显示域名。填好后是否启用由上方开关控制，关闭时配置保留但不会发起请求。"
    },
    {
      "name": "bilibiliCookie",
      "title": "B站 Cookie（可选）",
      "type": "input",
      "value": "",
      "description": "推荐留空。点「登录B站」扫码并在手机上确认后会自动回写 Cookie；也可手动粘贴完整 Cookie（需包含 SESSDATA）"
    },
    {
      "name": "convertMode",
      "title": "弹幕转换",
      "type": "enumeration",
      "description": "仅针对台湾用字优化：词组优先匹配 + 台湾正体与常用词。",
      "value": "none",
      "enumOptions": [
        {
          "title": "保持原样",
          "value": "none"
        },
        {
          "title": "转简体 (台湾繁体→简)",
          "value": "t2s"
        },
        {
          "title": "转台湾繁体 (简→台湾正体)",
          "value": "s2t"
        }
      ]
    },
    {
      "name": "colorMode",
      "title": "弹幕颜色",
      "type": "enumeration",
      "value": "none",
      "enumOptions": [
        {
          "title": "保持原样",
          "value": "none"
        },
        {
          "title": "0% 彩色（全部纯白）",
          "value": "color0"
        },
        {
          "title": "30% 彩色",
          "value": "color30"
        },
        {
          "title": "50% 彩色",
          "value": "color50"
        },
        {
          "title": "100% 彩色（全部随机彩色）",
          "value": "color100"
        }
      ]
    },
    {
      "name": "blockKeywords",
      "title": "弹幕内容屏蔽词 (逗号分隔)",
      "type": "input",
      "value": "",
      "description": "屏蔽不想看到的弹幕内容，如: 广告,求片"
    },
    {
      "name": "searchBlockKeywords",
      "title": "搜索结果屏蔽词 (逗号分隔)",
      "type": "input",
      "value": "",
      "description": "屏蔽不想看到的搜索结果，如: 动态漫,电视剧,漫画"
    },
    {
      "name": "maxCount",
      "title": "弹幕数量上限",
      "type": "input",
      "value": "0",
      "description": "填0或留空不限制。超出时按整集数量稳定抽样并按时间排序，分片源跨 30 秒窗口全程生效"
    }
  ],
  "globalActions": [
    {
      "id": "bilibiliLogin",
      "title": "登录B站",
      "functionName": "openBilibiliLogin"
    },
    {
      "id": "bilibiliLoginStatus",
      "title": "检查B站登录状态",
      "functionName": "checkBilibiliLogin"
    },
    {
      "id": "bilibiliLogout",
      "title": "退出B站登录",
      "functionName": "logoutBilibili"
    }
  ],
  "modules": [
    {
      "id": "searchDanmu",
      "title": "搜索弹幕",
      "functionName": "searchDanmu",
      "type": "danmu",
      "params": []
    },
    {
      "id": "getDetail",
      "title": "获取详情",
      "functionName": "getDetailById",
      "type": "danmu",
      "params": []
    },
    {
      "id": "getComments",
      "title": "获取弹幕",
      "functionName": "getCommentsById",
      "type": "danmu",
      "params": []
    },
    {
      "id": "getCommentsWithSegmentTime",
      "title": "获取弹幕",
      "functionName": "getCommentsWithSegmentTime",
      "type": "danmu",
      "params": []
    }
  ]
};
// 本文件为 1.2.3 未压缩可读构建：在 1.2.2 基础上增强本地自动匹配，支持分集篇名/弧光标题命中。
// 下面仍会有少量超长字符串，它们是内嵌数据（台湾繁简词表、Brotli 字典），不是可执行代码。

var __defProp2 = Object.defineProperty;
var __name = (target, value) => __defProp2(target, "name", { value, configurable: true });
var _a2, _b2, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
const forwardGlobal = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this;
if (typeof forwardGlobal.URLSearchParams === "undefined") {
  forwardGlobal.URLSearchParams = (_a2 = class {
    constructor(init = "") {
      this._rows = [];
      if (init instanceof _a2) {
        for (const [key, value] of init.entries()) {
          this.append(key, value);
        }
      } else if (typeof init === "string") {
        const text = init.replace(/^\?/, "");
        for (const part of text.split("&")) {
          if (!part) continue;
          const separator = part.indexOf("=");
          const key = separator < 0 ? part : part.slice(0, separator);
          const value = separator < 0 ? "" : part.slice(separator + 1);
          this.append(this._decode(key), this._decode(value));
        }
      } else if (init && typeof init[Symbol.iterator] === "function") {
        for (const [key, value] of init) {
          this.append(key, value);
        }
      } else if (init && typeof init === "object") {
        for (const [key, value] of Object.entries(init)) {
          this.append(key, value);
        }
      }
    }
    _decode(part) {
      try {
        return decodeURIComponent(String(part).replace(/\+/g, " "));
      } catch (error) {
        return String(part);
      }
    }
    _encode(part) {
      return encodeURIComponent(String(part)).replace(/[!'()~]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`).replace(/%20/g, "+");
    }
    append(key, value) {
      this._rows.push([String(key), String(value)]);
    }
    delete(key) {
      const name = String(key);
      this._rows = this._rows.filter(([item]) => item !== name);
    }
    get(key) {
      const name = String(key);
      const row = this._rows.find(([item]) => item === name);
      return row ? row[1] : null;
    }
    getAll(key) {
      const name = String(key);
      return this._rows.filter(([item]) => item === name).map(([, value]) => value);
    }
    has(key) {
      const name = String(key);
      return this._rows.some(([item]) => item === name);
    }
    set(key, value) {
      const name = String(key);
      const nextValue = String(value);
      const index = this._rows.findIndex(([item]) => item === name);
      if (index < 0) {
        this.append(name, nextValue);
        return;
      }
      this._rows[index] = [name, nextValue];
      this._rows = this._rows.filter(([item], rowIndex) => item !== name || rowIndex === index);
    }
    sort() {
      this._rows.sort(([left], [right]) => left.localeCompare(right));
    }
    keys() {
      return this._rows.map(([key]) => key)[Symbol.iterator]();
    }
    values() {
      return this._rows.map(([, value]) => value)[Symbol.iterator]();
    }
    entries() {
      return this._rows[Symbol.iterator]();
    }
    forEach(callback, thisArg) {
      this._rows.forEach(([key, value]) => callback.call(thisArg, value, key, this));
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    toString() {
      return this._rows.map(([key, value]) => `${this._encode(key)}=${this._encode(value)}`).join("&");
    }
    get size() {
      return this._rows.length;
    }
  }, __name(_a2, "URLSearchParams"), _a2);
}
const _URL = class _URL {
  constructor(url, base) {
    if (base) {
      if (url.startsWith("/")) {
        const baseWithoutPath = base.replace(/\/[^\/]*$/, "");
        this._url = baseWithoutPath + url;
      } else if (url.startsWith("./") || !url.startsWith("http")) {
        const baseWithoutPath = base.replace(/\/[^\/]*$/, "");
        this._url = baseWithoutFile + "/" + url.replace("./", "");
      } else {
        this._url = url;
      }
    } else {
      this._url = url;
    }
    this.parseURL(this._url);
  }
  parseURL(url) {
    const hashIndex = url.indexOf("#");
    this.hash = hashIndex === -1 ? "" : url.substring(hashIndex);
    const urlWithoutHash = hashIndex === -1 ? url : url.substring(0, hashIndex);
    const match = urlWithoutHash.match(/^([^:]+):\/\/([^\/]+)(.*)$/);
    if (match) {
      this.protocol = match[1] + ":";
      this.hostname = match[2];
      const pathAndQuery = match[3] || "";
      const queryIndex = pathAndQuery.indexOf("?");
      if (queryIndex !== -1) {
        this.pathname = pathAndQuery.substring(0, queryIndex);
        this.search = pathAndQuery.substring(queryIndex);
      } else {
        this.pathname = pathAndQuery;
        this.search = "";
      }
    } else {
      this.protocol = "";
      this.hostname = "";
      this.pathname = urlWithoutHash;
      this.search = "";
    }
  }
  toString() {
    return this._url;
  }
  static createObjectURL(obj) {
    return "blob:" + Date.now();
  }
  static revokeObjectURL(url) {
  }
  get href() {
    return this._url;
  }
  get origin() {
    return this.protocol + "//" + this.hostname;
  }
  get host() {
    return this.hostname;
  }
  get searchParams() {
    return new URLSearchParams(this.search);
  }
};
__name(_URL, "URL");
let URL = _URL;
const _AbortController = class _AbortController {
  constructor() {
    this.signal = new AbortSignal();
  }
  abort() {
    this.signal.abort();
  }
};
__name(_AbortController, "AbortController");
let AbortController = _AbortController;
const _AbortSignal = class _AbortSignal {
  constructor() {
    this.aborted = false;
    this.onabort = null;
    this.listeners = [];
  }
  abort() {
    if (this.aborted) return;
    this.aborted = true;
    this.listeners.forEach((listener) => {
      try {
        if (typeof listener === "function") {
          listener({ type: "abort" });
        } else if (listener && typeof listener.handleEvent === "function") {
          listener.handleEvent({ type: "abort" });
        }
      } catch (e) {
      }
    });
    if (this.onabort) {
      try {
        this.onabort({ type: "abort" });
      } catch (e) {
      }
    }
  }
  addEventListener(type, listener) {
    if (type === "abort") {
      this.listeners.push(listener);
      if (this.aborted) {
        try {
          if (typeof listener === "function") {
            listener({ type: "abort" });
          } else if (listener && typeof listener.handleEvent === "function") {
            listener.handleEvent({ type: "abort" });
          }
        } catch (e) {
        }
      }
    }
  }
  removeEventListener(type, listener) {
    if (type === "abort") {
      const index = this.listeners.indexOf(listener);
      if (index !== -1) {
        this.listeners.splice(index, 1);
      }
    }
  }
  dispatchEvent(event) {
    if (event.type === "abort") {
      this.abort();
    }
  }
};
__name(_AbortSignal, "AbortSignal");
let AbortSignal = _AbortSignal;
const { setTimeout: customSetTimeout, clearTimeout: customClearTimeout } = /* @__PURE__ */ (function() {
  let timerId = 0;
  const timers = /* @__PURE__ */ new Map();
  const setTimeoutFn = /* @__PURE__ */ __name(function(callback, delay = 0) {
    const id = ++timerId;
    if (typeof Promise !== "undefined") {
      Promise.resolve().then(() => {
        if (timers.has(id)) {
          try {
            callback();
          } catch (e) {
            console.error("setTimeout error:", e);
          } finally {
            timers.delete(id);
          }
        }
      });
    } else {
      try {
        callback();
      } catch (e) {
        console.error("setTimeout error:", e);
      }
    }
    timers.set(id, { callback, delay, timestamp: Date.now() });
    return id;
  }, "setTimeoutFn");
  const clearTimeoutFn = /* @__PURE__ */ __name(function(id) {
    return timers.delete(id);
  }, "clearTimeoutFn");
  return {
    setTimeout: setTimeoutFn,
    clearTimeout: clearTimeoutFn
  };
})();
const setTimeout = customSetTimeout;
const clearTimeout = customClearTimeout;
const _Headers = class _Headers {
  constructor(init = {}) {
    this._headers = {};
    if (init instanceof _Headers) {
      for (const [key, value] of init.entries()) {
        this.set(key, value);
      }
    } else if (Array.isArray(init)) {
      for (const [key, value] of init) {
        this.set(key, value);
      }
    } else if (init && typeof init === "object") {
      for (const [key, value] of Object.entries(init)) {
        this.set(key, value);
      }
    }
  }
  append(name, value) {
    name = name.toLowerCase();
    if (this._headers[name]) {
      this._headers[name] = this._headers[name] + ", " + value;
    } else {
      this._headers[name] = value;
    }
  }
  delete(name) {
    delete this._headers[name.toLowerCase()];
  }
  get(name) {
    return this._headers[name.toLowerCase()] || null;
  }
  has(name) {
    return name.toLowerCase() in this._headers;
  }
  set(name, value) {
    this._headers[name.toLowerCase()] = String(value);
  }
  forEach(callback, thisArg) {
    for (const [name, value] of Object.entries(this._headers)) {
      callback.call(thisArg, value, name, this);
    }
  }
  *entries() {
    for (const [name, value] of Object.entries(this._headers)) {
      yield [name, value];
    }
  }
  *keys() {
    for (const name of Object.keys(this._headers)) {
      yield name;
    }
  }
  *values() {
    for (const value of Object.values(this._headers)) {
      yield value;
    }
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  toJSON() {
    return { ...this._headers };
  }
};
__name(_Headers, "Headers");
let Headers = _Headers;
const _Response = class _Response {
  constructor(body, init = {}) {
    this.status = init.status || 200;
    this.statusText = init.statusText || "OK";
    this.headers = new Headers(init.headers || {});
    this.type = "default";
    this.url = "";
    this.redirected = false;
    this._bodyUsed = false;
    if (body !== void 0 && body !== null) {
      this._body = body;
    } else {
      this._body = "";
    }
  }
  get ok() {
    return this.status >= 200 && this.status < 300;
  }
  get bodyUsed() {
    return this._bodyUsed;
  }
  _checkBodyUsed() {
    if (this._bodyUsed) {
      throw new TypeError("body stream already read");
    }
    this._bodyUsed = true;
  }
  async json() {
    this._checkBodyUsed();
    if (typeof this._body === "string") {
      return JSON.parse(this._body);
    }
    return this._body;
  }
  async text() {
    this._checkBodyUsed();
    if (typeof this._body === "string") {
      return this._body;
    }
    return String(this._body);
  }
  clone() {
    if (this._bodyUsed) {
      throw new TypeError("cannot clone a disturbed response");
    }
    const cloned = new _Response(this._body, {
      status: this.status,
      statusText: this.statusText,
      headers: this.headers
    });
    return cloned;
  }
};
__name(_Response, "Response");
let Response = _Response;
if (typeof globalThis.Response === "undefined") {
  globalThis.Response = (_b2 = class {
    constructor(body, init = {}) {
      this._body = body;
      this.status = init.status || 200;
      this.statusText = init.statusText || "OK";
      this.headers = init.headers || {};
      this.ok = this.status >= 200 && this.status < 300;
    }
    async json() {
      return typeof this._body === "string" ? JSON.parse(this._body) : this._body;
    }
    async text() {
      return typeof this._body === "string" ? this._body : String(this._body);
    }
  }, __name(_b2, "Response"), _b2);
}
if (typeof globalThis.AbortController === "undefined") {
  globalThis.AbortController = (_c = class {
    constructor() {
      const listeners = [];
      this.signal = {
        aborted: false,
        addEventListener(type, fn) {
          if (type === "abort") listeners.push(fn);
        },
        removeEventListener(type, fn) {
          const i2 = listeners.indexOf(fn);
          if (i2 >= 0) listeners.splice(i2, 1);
        }
      };
      this._abort = () => {
        if (this.signal.aborted) return;
        this.signal.aborted = true;
        for (const fn of listeners) {
          try {
            fn({ type: "abort" });
          } catch (e) {
          }
        }
      };
    }
    abort() {
      this._abort();
    }
  }, __name(_c, "AbortController"), _c);
}
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = /* @__PURE__ */ __name((obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value, "__defNormalProp");
var __commonJS = /* @__PURE__ */ __name((cb, mod) => function() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
}, "__commonJS");
var __copyProps = /* @__PURE__ */ __name((to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: /* @__PURE__ */ __name(() => from[key], "get"), enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
}, "__copyProps");
var __toESM = /* @__PURE__ */ __name((mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
)), "__toESM");
var __publicField = /* @__PURE__ */ __name((obj, key, value) => __defNormalProp(obj, typeof key != "symbol" ? key + "" : key, value), "__publicField");
var require_streams = __commonJS({
  "node_modules/brotli/dec/streams.js"(exports) {
    function BrotliInput(buffer) {
      this.buffer = buffer, this.pos = 0;
    }
    __name(BrotliInput, "BrotliInput");
    BrotliInput.prototype.read = function(buf, i2, count) {
      this.pos + count > this.buffer.length && (count = this.buffer.length - this.pos);
      for (var p = 0; p < count; p++)
        buf[i2 + p] = this.buffer[this.pos + p];
      return this.pos += count, count;
    };
    exports.BrotliInput = BrotliInput;
    function BrotliOutput(buf) {
      this.buffer = buf, this.pos = 0;
    }
    __name(BrotliOutput, "BrotliOutput");
    BrotliOutput.prototype.write = function(buf, count) {
      if (this.pos + count > this.buffer.length)
        throw new Error("Output buffer is not large enough");
      return this.buffer.set(buf.subarray(0, count), this.pos), this.pos += count, count;
    };
    exports.BrotliOutput = BrotliOutput;
  }
});
var require_bit_reader = __commonJS({
  "node_modules/brotli/dec/bit_reader.js"(exports, module) {
    var BROTLI_READ_SIZE = 4096, BROTLI_IBUF_SIZE = 2 * BROTLI_READ_SIZE + 32, BROTLI_IBUF_MASK = 2 * BROTLI_READ_SIZE - 1, kBitMask = new Uint32Array([
      0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095, 8191, 16383, 32767, 65535, 131071, 262143, 524287, 1048575, 2097151, 4194303, 8388607,
      16777215
    ]);
    function BrotliBitReader(input) {
      this.buf_ = new Uint8Array(BROTLI_IBUF_SIZE), this.input_ = input, this.reset();
    }
    __name(BrotliBitReader, "BrotliBitReader");
    BrotliBitReader.READ_SIZE = BROTLI_READ_SIZE;
    BrotliBitReader.IBUF_MASK = BROTLI_IBUF_MASK;
    BrotliBitReader.prototype.reset = function() {
      this.buf_ptr_ = 0, this.val_ = 0, this.pos_ = 0, this.bit_pos_ = 0, this.bit_end_pos_ = 0, this.eos_ = 0, this.readMoreInput();
      for (var i2 = 0; i2 < 4; i2++)
        this.val_ |= this.buf_[this.pos_] << 8 * i2, ++this.pos_;
      return this.bit_end_pos_ > 0;
    };
    BrotliBitReader.prototype.readMoreInput = function() {
      if (!(this.bit_end_pos_ > 256))
        if (this.eos_) {
          if (this.bit_pos_ > this.bit_end_pos_)
            throw new Error("Unexpected end of input " + this.bit_pos_ + " " + this.bit_end_pos_);
        } else {
          var dst = this.buf_ptr_, bytes_read = this.input_.read(this.buf_, dst, BROTLI_READ_SIZE);
          if (bytes_read < 0)
            throw new Error("Unexpected end of input");
          if (bytes_read < BROTLI_READ_SIZE) {
            this.eos_ = 1;
            for (var p = 0; p < 32; p++)
              this.buf_[dst + bytes_read + p] = 0;
          }
          if (dst === 0) {
            for (var p = 0; p < 32; p++)
              this.buf_[(BROTLI_READ_SIZE << 1) + p] = this.buf_[p];
            this.buf_ptr_ = BROTLI_READ_SIZE;
          } else
            this.buf_ptr_ = 0;
          this.bit_end_pos_ += bytes_read << 3;
        }
    };
    BrotliBitReader.prototype.fillBitWindow = function() {
      for (; this.bit_pos_ >= 8; )
        this.val_ >>>= 8, this.val_ |= this.buf_[this.pos_ & BROTLI_IBUF_MASK] << 24, ++this.pos_, this.bit_pos_ = this.bit_pos_ - 8 >>> 0, this.bit_end_pos_ = this.bit_end_pos_ - 8 >>> 0;
    };
    BrotliBitReader.prototype.readBits = function(n_bits) {
      32 - this.bit_pos_ < n_bits && this.fillBitWindow();
      var val = this.val_ >>> this.bit_pos_ & kBitMask[n_bits];
      return this.bit_pos_ += n_bits, val;
    };
    module.exports = BrotliBitReader;
  }
});
var require_base64_js = __commonJS({
  "node_modules/base64-js/index.js"(exports) {
    "use strict";
    exports.byteLength = byteLength;
    exports.toByteArray = toByteArray;
    exports.fromByteArray = fromByteArray;
    var lookup = [], revLookup = [], Arr = typeof Uint8Array < "u" ? Uint8Array : Array, code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (i2 = 0, len = code.length; i2 < len; ++i2)
      lookup[i2] = code[i2], revLookup[code.charCodeAt(i2)] = i2;
    var i2, len;
    revLookup[45] = 62;
    revLookup[95] = 63;
    function getLens(b64) {
      var len2 = b64.length;
      if (len2 % 4 > 0)
        throw new Error("Invalid string. Length must be a multiple of 4");
      var validLen = b64.indexOf("=");
      validLen === -1 && (validLen = len2);
      var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
      return [validLen, placeHoldersLen];
    }
    __name(getLens, "getLens");
    function byteLength(b64) {
      var lens = getLens(b64), validLen = lens[0], placeHoldersLen = lens[1];
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    __name(byteLength, "byteLength");
    function _byteLength(b64, validLen, placeHoldersLen) {
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    __name(_byteLength, "_byteLength");
    function toByteArray(b64) {
      var tmp, lens = getLens(b64), validLen = lens[0], placeHoldersLen = lens[1], arr = new Arr(_byteLength(b64, validLen, placeHoldersLen)), curByte = 0, len2 = placeHoldersLen > 0 ? validLen - 4 : validLen, i22;
      for (i22 = 0; i22 < len2; i22 += 4)
        tmp = revLookup[b64.charCodeAt(i22)] << 18 | revLookup[b64.charCodeAt(i22 + 1)] << 12 | revLookup[b64.charCodeAt(i22 + 2)] << 6 | revLookup[b64.charCodeAt(i22 + 3)], arr[curByte++] = tmp >> 16 & 255, arr[curByte++] = tmp >> 8 & 255, arr[curByte++] = tmp & 255;
      return placeHoldersLen === 2 && (tmp = revLookup[b64.charCodeAt(i22)] << 2 | revLookup[b64.charCodeAt(i22 + 1)] >> 4, arr[curByte++] = tmp & 255), placeHoldersLen === 1 && (tmp = revLookup[b64.charCodeAt(i22)] << 10 | revLookup[b64.charCodeAt(i22 + 1)] << 4 | revLookup[b64.charCodeAt(i22 + 2)] >> 2, arr[curByte++] = tmp >> 8 & 255, arr[curByte++] = tmp & 255), arr;
    }
    __name(toByteArray, "toByteArray");
    function tripletToBase64(num) {
      return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
    }
    __name(tripletToBase64, "tripletToBase64");
    function encodeChunk(uint8, start, end) {
      for (var tmp, output = [], i22 = start; i22 < end; i22 += 3)
        tmp = (uint8[i22] << 16 & 16711680) + (uint8[i22 + 1] << 8 & 65280) + (uint8[i22 + 2] & 255), output.push(tripletToBase64(tmp));
      return output.join("");
    }
    __name(encodeChunk, "encodeChunk");
    function fromByteArray(uint8) {
      for (var tmp, len2 = uint8.length, extraBytes = len2 % 3, parts = [], maxChunkLength = 16383, i22 = 0, len22 = len2 - extraBytes; i22 < len22; i22 += maxChunkLength)
        parts.push(encodeChunk(uint8, i22, i22 + maxChunkLength > len22 ? len22 : i22 + maxChunkLength));
      return extraBytes === 1 ? (tmp = uint8[len2 - 1], parts.push(
        lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
      )) : extraBytes === 2 && (tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1], parts.push(
        lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
      )), parts.join("");
    }
    __name(fromByteArray, "fromByteArray");
  }
});
var require_dictionary_bin = __commonJS({
  "node_modules/brotli/dec/dictionary.bin.js"(exports, module) {
    // Brotli 静态字典（第三方解码器数据，不是业务代码）
    module.exports = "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";
  }
});
var require_dictionary_browser = __commonJS({
  "node_modules/brotli/dec/dictionary-browser.js"(exports) {
    var base64 = require_base64_js();
    exports.init = function() {
      var BrotliDecompressBuffer = require_decode().BrotliDecompressBuffer, compressed = base64.toByteArray(require_dictionary_bin());
      return BrotliDecompressBuffer(compressed);
    };
  }
});
var require_dictionary = __commonJS({
  "node_modules/brotli/dec/dictionary.js"(exports) {
    var data = require_dictionary_browser();
    exports.init = function() {
      exports.dictionary = data.init();
    };
    exports.offsetsByLength = new Uint32Array([
      0, 0, 0, 0, 0, 4096, 9216, 21504, 35840, 44032, 53248, 63488, 74752, 87040, 93696, 100864, 104704, 106752, 108928, 113536, 115968, 118528, 119872, 121280,
      122016
    ]);
    exports.sizeBitsByLength = new Uint8Array([
      0, 0, 0, 0, 10, 10, 11, 11, 10, 10, 10, 10, 10, 9, 9, 8, 7, 7, 8, 7, 7, 6, 6, 5,
      5
    ]);
    exports.minDictionaryWordLength = 4;
    exports.maxDictionaryWordLength = 24;
  }
});
var require_huffman = __commonJS({
  "node_modules/brotli/dec/huffman.js"(exports) {
    function HuffmanCode(bits2, value) {
      this.bits = bits2, this.value = value;
    }
    __name(HuffmanCode, "HuffmanCode");
    exports.HuffmanCode = HuffmanCode;
    var MAX_LENGTH = 15;
    function GetNextKey(key, len) {
      for (var step = 1 << len - 1; key & step; )
        step >>= 1;
      return (key & step - 1) + step;
    }
    __name(GetNextKey, "GetNextKey");
    function ReplicateValue(table, i2, step, end, code) {
      do
        end -= step, table[i2 + end] = new HuffmanCode(code.bits, code.value);
      while (end > 0);
    }
    __name(ReplicateValue, "ReplicateValue");
    function NextTableBitSize(count, len, root_bits) {
      for (var left = 1 << len - root_bits; len < MAX_LENGTH && (left -= count[len], !(left <= 0)); )
        ++len, left <<= 1;
      return len - root_bits;
    }
    __name(NextTableBitSize, "NextTableBitSize");
    exports.BrotliBuildHuffmanTable = function(root_table, table, root_bits, code_lengths, code_lengths_size) {
      var start_table = table, code, len, symbol, key, step, low, mask, table_bits, table_size, total_size, sorted, count = new Int32Array(MAX_LENGTH + 1), offset = new Int32Array(MAX_LENGTH + 1);
      for (sorted = new Int32Array(code_lengths_size), symbol = 0; symbol < code_lengths_size; symbol++)
        count[code_lengths[symbol]]++;
      for (offset[1] = 0, len = 1; len < MAX_LENGTH; len++)
        offset[len + 1] = offset[len] + count[len];
      for (symbol = 0; symbol < code_lengths_size; symbol++)
        code_lengths[symbol] !== 0 && (sorted[offset[code_lengths[symbol]]++] = symbol);
      if (table_bits = root_bits, table_size = 1 << table_bits, total_size = table_size, offset[MAX_LENGTH] === 1) {
        for (key = 0; key < total_size; ++key)
          root_table[table + key] = new HuffmanCode(0, sorted[0] & 65535);
        return total_size;
      }
      for (key = 0, symbol = 0, len = 1, step = 2; len <= root_bits; ++len, step <<= 1)
        for (; count[len] > 0; --count[len])
          code = new HuffmanCode(len & 255, sorted[symbol++] & 65535), ReplicateValue(root_table, table + key, step, table_size, code), key = GetNextKey(key, len);
      for (mask = total_size - 1, low = -1, len = root_bits + 1, step = 2; len <= MAX_LENGTH; ++len, step <<= 1)
        for (; count[len] > 0; --count[len])
          (key & mask) !== low && (table += table_size, table_bits = NextTableBitSize(count, len, root_bits), table_size = 1 << table_bits, total_size += table_size, low = key & mask, root_table[start_table + low] = new HuffmanCode(table_bits + root_bits & 255, table - start_table - low & 65535)), code = new HuffmanCode(len - root_bits & 255, sorted[symbol++] & 65535), ReplicateValue(root_table, table + (key >> root_bits), step, table_size, code), key = GetNextKey(key, len);
      return total_size;
    };
  }
});
var require_context = __commonJS({
  "node_modules/brotli/dec/context.js"(exports) {
    exports.lookup = new Uint8Array([
      /* CONTEXT_UTF8, last byte. */
      /* ASCII range. */
      0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      8, 12, 16, 12, 12, 20, 12, 16, 24, 28, 12, 12, 32, 12, 36, 12, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 32, 32, 24, 40, 28, 12,
      12, 48, 52, 52, 52, 48, 52, 52, 52, 48, 52, 52, 52, 52, 52, 48, 52, 52, 52, 52, 52, 48, 52, 52, 52, 52, 52, 24, 12, 28, 12, 12,
      12, 56, 60, 60, 60, 56, 60, 60, 60, 56, 60, 60, 60, 60, 60, 56, 60, 60, 60, 60, 60, 56, 60, 60, 60, 60, 60, 24, 12, 28, 12, 0,
      /* UTF8 continuation byte range. */
      0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
      0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
      /* UTF8 lead byte range. */
      2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
      2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
      /* CONTEXT_UTF8 second last byte. */
      /* ASCII range. */
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1,
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1,
      1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1, 1, 0,
      /* UTF8 continuation byte range. */
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      /* UTF8 lead byte range. */
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      /* CONTEXT_SIGNED, second last byte. */
      0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
      4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
      5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
      5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7,
      /* CONTEXT_SIGNED, last byte, same as the above values shifted by 3 bits. */
      0, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
      16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
      24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
      24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
      32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
      32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
      40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
      40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 56,
      /* CONTEXT_LSB6, last byte. */
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
      /* CONTEXT_MSB6, last byte. */
      0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7,
      8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15, 15,
      16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 22, 22, 22, 22, 23, 23, 23, 23,
      24, 24, 24, 24, 25, 25, 25, 25, 26, 26, 26, 26, 27, 27, 27, 27, 28, 28, 28, 28, 29, 29, 29, 29, 30, 30, 30, 30, 31, 31, 31, 31,
      32, 32, 32, 32, 33, 33, 33, 33, 34, 34, 34, 34, 35, 35, 35, 35, 36, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 39, 39, 39, 39,
      40, 40, 40, 40, 41, 41, 41, 41, 42, 42, 42, 42, 43, 43, 43, 43, 44, 44, 44, 44, 45, 45, 45, 45, 46, 46, 46, 46, 47, 47, 47, 47,
      48, 48, 48, 48, 49, 49, 49, 49, 50, 50, 50, 50, 51, 51, 51, 51, 52, 52, 52, 52, 53, 53, 53, 53, 54, 54, 54, 54, 55, 55, 55, 55,
      56, 56, 56, 56, 57, 57, 57, 57, 58, 58, 58, 58, 59, 59, 59, 59, 60, 60, 60, 60, 61, 61, 61, 61, 62, 62, 62, 62, 63, 63, 63, 63,
      /* CONTEXT_{M,L}SB6, second last byte, */
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0
    ]);
    exports.lookupOffsets = new Uint16Array([
      /* CONTEXT_LSB6 */
      1024,
      1536,
      /* CONTEXT_MSB6 */
      1280,
      1536,
      /* CONTEXT_UTF8 */
      0,
      256,
      /* CONTEXT_SIGNED */
      768,
      512
    ]);
  }
});
var require_prefix = __commonJS({
  "node_modules/brotli/dec/prefix.js"(exports) {
    function PrefixCodeRange(offset, nbits) {
      this.offset = offset, this.nbits = nbits;
    }
    __name(PrefixCodeRange, "PrefixCodeRange");
    exports.kBlockLengthPrefixCode = [
      new PrefixCodeRange(1, 2),
      new PrefixCodeRange(5, 2),
      new PrefixCodeRange(9, 2),
      new PrefixCodeRange(13, 2),
      new PrefixCodeRange(17, 3),
      new PrefixCodeRange(25, 3),
      new PrefixCodeRange(33, 3),
      new PrefixCodeRange(41, 3),
      new PrefixCodeRange(49, 4),
      new PrefixCodeRange(65, 4),
      new PrefixCodeRange(81, 4),
      new PrefixCodeRange(97, 4),
      new PrefixCodeRange(113, 5),
      new PrefixCodeRange(145, 5),
      new PrefixCodeRange(177, 5),
      new PrefixCodeRange(209, 5),
      new PrefixCodeRange(241, 6),
      new PrefixCodeRange(305, 6),
      new PrefixCodeRange(369, 7),
      new PrefixCodeRange(497, 8),
      new PrefixCodeRange(753, 9),
      new PrefixCodeRange(1265, 10),
      new PrefixCodeRange(2289, 11),
      new PrefixCodeRange(4337, 12),
      new PrefixCodeRange(8433, 13),
      new PrefixCodeRange(16625, 24)
    ];
    exports.kInsertLengthPrefixCode = [
      new PrefixCodeRange(0, 0),
      new PrefixCodeRange(1, 0),
      new PrefixCodeRange(2, 0),
      new PrefixCodeRange(3, 0),
      new PrefixCodeRange(4, 0),
      new PrefixCodeRange(5, 0),
      new PrefixCodeRange(6, 1),
      new PrefixCodeRange(8, 1),
      new PrefixCodeRange(10, 2),
      new PrefixCodeRange(14, 2),
      new PrefixCodeRange(18, 3),
      new PrefixCodeRange(26, 3),
      new PrefixCodeRange(34, 4),
      new PrefixCodeRange(50, 4),
      new PrefixCodeRange(66, 5),
      new PrefixCodeRange(98, 5),
      new PrefixCodeRange(130, 6),
      new PrefixCodeRange(194, 7),
      new PrefixCodeRange(322, 8),
      new PrefixCodeRange(578, 9),
      new PrefixCodeRange(1090, 10),
      new PrefixCodeRange(2114, 12),
      new PrefixCodeRange(6210, 14),
      new PrefixCodeRange(22594, 24)
    ];
    exports.kCopyLengthPrefixCode = [
      new PrefixCodeRange(2, 0),
      new PrefixCodeRange(3, 0),
      new PrefixCodeRange(4, 0),
      new PrefixCodeRange(5, 0),
      new PrefixCodeRange(6, 0),
      new PrefixCodeRange(7, 0),
      new PrefixCodeRange(8, 0),
      new PrefixCodeRange(9, 0),
      new PrefixCodeRange(10, 1),
      new PrefixCodeRange(12, 1),
      new PrefixCodeRange(14, 2),
      new PrefixCodeRange(18, 2),
      new PrefixCodeRange(22, 3),
      new PrefixCodeRange(30, 3),
      new PrefixCodeRange(38, 4),
      new PrefixCodeRange(54, 4),
      new PrefixCodeRange(70, 5),
      new PrefixCodeRange(102, 5),
      new PrefixCodeRange(134, 6),
      new PrefixCodeRange(198, 7),
      new PrefixCodeRange(326, 8),
      new PrefixCodeRange(582, 9),
      new PrefixCodeRange(1094, 10),
      new PrefixCodeRange(2118, 24)
    ];
    exports.kInsertRangeLut = [
      0,
      0,
      8,
      8,
      0,
      16,
      8,
      16,
      16
    ];
    exports.kCopyRangeLut = [
      0,
      8,
      0,
      8,
      16,
      0,
      16,
      8,
      16
    ];
  }
});
var require_transform = __commonJS({
  "node_modules/brotli/dec/transform.js"(exports) {
    var BrotliDictionary = require_dictionary(), kIdentity = 0, kOmitLast1 = 1, kOmitLast2 = 2, kOmitLast3 = 3, kOmitLast4 = 4, kOmitLast5 = 5, kOmitLast6 = 6, kOmitLast7 = 7, kOmitLast8 = 8, kOmitLast9 = 9, kUppercaseFirst = 10, kUppercaseAll = 11, kOmitFirst1 = 12, kOmitFirst2 = 13, kOmitFirst3 = 14, kOmitFirst4 = 15, kOmitFirst5 = 16, kOmitFirst6 = 17, kOmitFirst7 = 18, kOmitFirst9 = 20;
    function Transform(prefix, transform, suffix) {
      this.prefix = new Uint8Array(prefix.length), this.transform = transform, this.suffix = new Uint8Array(suffix.length);
      for (var i2 = 0; i2 < prefix.length; i2++)
        this.prefix[i2] = prefix.charCodeAt(i2);
      for (var i2 = 0; i2 < suffix.length; i2++)
        this.suffix[i2] = suffix.charCodeAt(i2);
    }
    __name(Transform, "Transform");
    var kTransforms = [
      new Transform("", kIdentity, ""),
      new Transform("", kIdentity, " "),
      new Transform(" ", kIdentity, " "),
      new Transform("", kOmitFirst1, ""),
      new Transform("", kUppercaseFirst, " "),
      new Transform("", kIdentity, " the "),
      new Transform(" ", kIdentity, ""),
      new Transform("s ", kIdentity, " "),
      new Transform("", kIdentity, " of "),
      new Transform("", kUppercaseFirst, ""),
      new Transform("", kIdentity, " and "),
      new Transform("", kOmitFirst2, ""),
      new Transform("", kOmitLast1, ""),
      new Transform(", ", kIdentity, " "),
      new Transform("", kIdentity, ", "),
      new Transform(" ", kUppercaseFirst, " "),
      new Transform("", kIdentity, " in "),
      new Transform("", kIdentity, " to "),
      new Transform("e ", kIdentity, " "),
      new Transform("", kIdentity, '"'),
      new Transform("", kIdentity, "."),
      new Transform("", kIdentity, '">'),
      new Transform("", kIdentity, `
`),
      new Transform("", kOmitLast3, ""),
      new Transform("", kIdentity, "]"),
      new Transform("", kIdentity, " for "),
      new Transform("", kOmitFirst3, ""),
      new Transform("", kOmitLast2, ""),
      new Transform("", kIdentity, " a "),
      new Transform("", kIdentity, " that "),
      new Transform(" ", kUppercaseFirst, ""),
      new Transform("", kIdentity, ". "),
      new Transform(".", kIdentity, ""),
      new Transform(" ", kIdentity, ", "),
      new Transform("", kOmitFirst4, ""),
      new Transform("", kIdentity, " with "),
      new Transform("", kIdentity, "'"),
      new Transform("", kIdentity, " from "),
      new Transform("", kIdentity, " by "),
      new Transform("", kOmitFirst5, ""),
      new Transform("", kOmitFirst6, ""),
      new Transform(" the ", kIdentity, ""),
      new Transform("", kOmitLast4, ""),
      new Transform("", kIdentity, ". The "),
      new Transform("", kUppercaseAll, ""),
      new Transform("", kIdentity, " on "),
      new Transform("", kIdentity, " as "),
      new Transform("", kIdentity, " is "),
      new Transform("", kOmitLast7, ""),
      new Transform("", kOmitLast1, "ing "),
      new Transform("", kIdentity, `
	`),
      new Transform("", kIdentity, ":"),
      new Transform(" ", kIdentity, ". "),
      new Transform("", kIdentity, "ed "),
      new Transform("", kOmitFirst9, ""),
      new Transform("", kOmitFirst7, ""),
      new Transform("", kOmitLast6, ""),
      new Transform("", kIdentity, "("),
      new Transform("", kUppercaseFirst, ", "),
      new Transform("", kOmitLast8, ""),
      new Transform("", kIdentity, " at "),
      new Transform("", kIdentity, "ly "),
      new Transform(" the ", kIdentity, " of "),
      new Transform("", kOmitLast5, ""),
      new Transform("", kOmitLast9, ""),
      new Transform(" ", kUppercaseFirst, ", "),
      new Transform("", kUppercaseFirst, '"'),
      new Transform(".", kIdentity, "("),
      new Transform("", kUppercaseAll, " "),
      new Transform("", kUppercaseFirst, '">'),
      new Transform("", kIdentity, '="'),
      new Transform(" ", kIdentity, "."),
      new Transform(".com/", kIdentity, ""),
      new Transform(" the ", kIdentity, " of the "),
      new Transform("", kUppercaseFirst, "'"),
      new Transform("", kIdentity, ". This "),
      new Transform("", kIdentity, ","),
      new Transform(".", kIdentity, " "),
      new Transform("", kUppercaseFirst, "("),
      new Transform("", kUppercaseFirst, "."),
      new Transform("", kIdentity, " not "),
      new Transform(" ", kIdentity, '="'),
      new Transform("", kIdentity, "er "),
      new Transform(" ", kUppercaseAll, " "),
      new Transform("", kIdentity, "al "),
      new Transform(" ", kUppercaseAll, ""),
      new Transform("", kIdentity, "='"),
      new Transform("", kUppercaseAll, '"'),
      new Transform("", kUppercaseFirst, ". "),
      new Transform(" ", kIdentity, "("),
      new Transform("", kIdentity, "ful "),
      new Transform(" ", kUppercaseFirst, ". "),
      new Transform("", kIdentity, "ive "),
      new Transform("", kIdentity, "less "),
      new Transform("", kUppercaseAll, "'"),
      new Transform("", kIdentity, "est "),
      new Transform(" ", kUppercaseFirst, "."),
      new Transform("", kUppercaseAll, '">'),
      new Transform(" ", kIdentity, "='"),
      new Transform("", kUppercaseFirst, ","),
      new Transform("", kIdentity, "ize "),
      new Transform("", kUppercaseAll, "."),
      new Transform("Â ", kIdentity, ""),
      new Transform(" ", kIdentity, ","),
      new Transform("", kUppercaseFirst, '="'),
      new Transform("", kUppercaseAll, '="'),
      new Transform("", kIdentity, "ous "),
      new Transform("", kUppercaseAll, ", "),
      new Transform("", kUppercaseFirst, "='"),
      new Transform(" ", kUppercaseFirst, ","),
      new Transform(" ", kUppercaseAll, '="'),
      new Transform(" ", kUppercaseAll, ", "),
      new Transform("", kUppercaseAll, ","),
      new Transform("", kUppercaseAll, "("),
      new Transform("", kUppercaseAll, ". "),
      new Transform(" ", kUppercaseAll, "."),
      new Transform("", kUppercaseAll, "='"),
      new Transform(" ", kUppercaseAll, ". "),
      new Transform(" ", kUppercaseFirst, '="'),
      new Transform(" ", kUppercaseAll, "='"),
      new Transform(" ", kUppercaseFirst, "='")
    ];
    exports.kTransforms = kTransforms;
    exports.kNumTransforms = kTransforms.length;
    function ToUpperCase(p, i2) {
      return p[i2] < 192 ? (p[i2] >= 97 && p[i2] <= 122 && (p[i2] ^= 32), 1) : p[i2] < 224 ? (p[i2 + 1] ^= 32, 2) : (p[i2 + 2] ^= 5, 3);
    }
    __name(ToUpperCase, "ToUpperCase");
    exports.transformDictionaryWord = function(dst, idx, word, len, transform) {
      var prefix = kTransforms[transform].prefix, suffix = kTransforms[transform].suffix, t = kTransforms[transform].transform, skip = t < kOmitFirst1 ? 0 : t - (kOmitFirst1 - 1), i2 = 0, start_idx = idx, uppercase;
      skip > len && (skip = len);
      for (var prefix_pos = 0; prefix_pos < prefix.length; )
        dst[idx++] = prefix[prefix_pos++];
      for (word += skip, len -= skip, t <= kOmitLast9 && (len -= t), i2 = 0; i2 < len; i2++)
        dst[idx++] = BrotliDictionary.dictionary[word + i2];
      if (uppercase = idx - len, t === kUppercaseFirst)
        ToUpperCase(dst, uppercase);
      else if (t === kUppercaseAll)
        for (; len > 0; ) {
          var step = ToUpperCase(dst, uppercase);
          uppercase += step, len -= step;
        }
      for (var suffix_pos = 0; suffix_pos < suffix.length; )
        dst[idx++] = suffix[suffix_pos++];
      return idx - start_idx;
    };
  }
});
var require_decode = __commonJS({
  "node_modules/brotli/dec/decode.js"(exports) {
    var BrotliInput = require_streams().BrotliInput, BrotliOutput = require_streams().BrotliOutput, BrotliBitReader = require_bit_reader(), BrotliDictionary = require_dictionary(), HuffmanCode = require_huffman().HuffmanCode, BrotliBuildHuffmanTable = require_huffman().BrotliBuildHuffmanTable, Context = require_context(), Prefix = require_prefix(), Transform = require_transform(), kDefaultCodeLength = 8, kCodeLengthRepeatCode = 16, kNumLiteralCodes = 256, kNumInsertAndCopyCodes = 704, kNumBlockLengthCodes = 26, kLiteralContextBits = 6, kDistanceContextBits = 2, HUFFMAN_TABLE_BITS = 8, HUFFMAN_TABLE_MASK = 255, HUFFMAN_MAX_TABLE_SIZE = 1080, CODE_LENGTH_CODES = 18, kCodeLengthCodeOrder = new Uint8Array([
      1, 2, 3, 4, 0, 5, 17, 6, 16, 7, 8, 9, 10, 11, 12, 13, 14,
      15
    ]), NUM_DISTANCE_SHORT_CODES = 16, kDistanceShortCodeIndexOffset = new Uint8Array([
      3, 2, 1, 0, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2,
      2
    ]), kDistanceShortCodeValueOffset = new Int8Array([
      0,
      0,
      0,
      0,
      -1,
      1,
      -2,
      2,
      -3,
      3,
      -1,
      1,
      -2,
      2,
      -3,
      3
    ]), kMaxHuffmanTableSize = new Uint16Array([
      256, 402, 436, 468, 500, 534, 566, 598, 630, 662, 694, 726, 758, 790, 822, 854, 886, 920, 952, 984, 1016, 1048,
      1080
    ]);
    function DecodeWindowBits(br) {
      var n;
      return br.readBits(1) === 0 ? 16 : (n = br.readBits(3), n > 0 ? 17 + n : (n = br.readBits(3), n > 0 ? 8 + n : 17));
    }
    __name(DecodeWindowBits, "DecodeWindowBits");
    function DecodeVarLenUint8(br) {
      if (br.readBits(1)) {
        var nbits = br.readBits(3);
        return nbits === 0 ? 1 : br.readBits(nbits) + (1 << nbits);
      }
      return 0;
    }
    __name(DecodeVarLenUint8, "DecodeVarLenUint8");
    function MetaBlockLength() {
      this.meta_block_length = 0, this.input_end = 0, this.is_uncompressed = 0, this.is_metadata = false;
    }
    __name(MetaBlockLength, "MetaBlockLength");
    function DecodeMetaBlockLength(br) {
      var out = new MetaBlockLength(), size_nibbles, size_bytes, i2;
      if (out.input_end = br.readBits(1), out.input_end && br.readBits(1))
        return out;
      if (size_nibbles = br.readBits(2) + 4, size_nibbles === 7) {
        if (out.is_metadata = true, br.readBits(1) !== 0)
          throw new Error("Invalid reserved bit");
        if (size_bytes = br.readBits(2), size_bytes === 0)
          return out;
        for (i2 = 0; i2 < size_bytes; i2++) {
          var next_byte = br.readBits(8);
          if (i2 + 1 === size_bytes && size_bytes > 1 && next_byte === 0)
            throw new Error("Invalid size byte");
          out.meta_block_length |= next_byte << i2 * 8;
        }
      } else
        for (i2 = 0; i2 < size_nibbles; ++i2) {
          var next_nibble = br.readBits(4);
          if (i2 + 1 === size_nibbles && size_nibbles > 4 && next_nibble === 0)
            throw new Error("Invalid size nibble");
          out.meta_block_length |= next_nibble << i2 * 4;
        }
      return ++out.meta_block_length, !out.input_end && !out.is_metadata && (out.is_uncompressed = br.readBits(1)), out;
    }
    __name(DecodeMetaBlockLength, "DecodeMetaBlockLength");
    function ReadSymbol(table, index, br) {
      var start_index = index, nbits;
      return br.fillBitWindow(), index += br.val_ >>> br.bit_pos_ & HUFFMAN_TABLE_MASK, nbits = table[index].bits - HUFFMAN_TABLE_BITS, nbits > 0 && (br.bit_pos_ += HUFFMAN_TABLE_BITS, index += table[index].value, index += br.val_ >>> br.bit_pos_ & (1 << nbits) - 1), br.bit_pos_ += table[index].bits, table[index].value;
    }
    __name(ReadSymbol, "ReadSymbol");
    function ReadHuffmanCodeLengths(code_length_code_lengths, num_symbols, code_lengths, br) {
      for (var symbol = 0, prev_code_len = kDefaultCodeLength, repeat = 0, repeat_code_len = 0, space = 32768, table = [], i2 = 0; i2 < 32; i2++)
        table.push(new HuffmanCode(0, 0));
      for (BrotliBuildHuffmanTable(table, 0, 5, code_length_code_lengths, CODE_LENGTH_CODES); symbol < num_symbols && space > 0; ) {
        var p = 0, code_len;
        if (br.readMoreInput(), br.fillBitWindow(), p += br.val_ >>> br.bit_pos_ & 31, br.bit_pos_ += table[p].bits, code_len = table[p].value & 255, code_len < kCodeLengthRepeatCode)
          repeat = 0, code_lengths[symbol++] = code_len, code_len !== 0 && (prev_code_len = code_len, space -= 32768 >> code_len);
        else {
          var extra_bits = code_len - 14, old_repeat, repeat_delta, new_len = 0;
          if (code_len === kCodeLengthRepeatCode && (new_len = prev_code_len), repeat_code_len !== new_len && (repeat = 0, repeat_code_len = new_len), old_repeat = repeat, repeat > 0 && (repeat -= 2, repeat <<= extra_bits), repeat += br.readBits(extra_bits) + 3, repeat_delta = repeat - old_repeat, symbol + repeat_delta > num_symbols)
            throw new Error("[ReadHuffmanCodeLengths] symbol + repeat_delta > num_symbols");
          for (var x2 = 0; x2 < repeat_delta; x2++)
            code_lengths[symbol + x2] = repeat_code_len;
          symbol += repeat_delta, repeat_code_len !== 0 && (space -= repeat_delta << 15 - repeat_code_len);
        }
      }
      if (space !== 0)
        throw new Error("[ReadHuffmanCodeLengths] space = " + space);
      for (; symbol < num_symbols; symbol++)
        code_lengths[symbol] = 0;
    }
    __name(ReadHuffmanCodeLengths, "ReadHuffmanCodeLengths");
    function ReadHuffmanCode(alphabet_size, tables, table, br) {
      var table_size = 0, simple_code_or_skip, code_lengths = new Uint8Array(alphabet_size);
      if (br.readMoreInput(), simple_code_or_skip = br.readBits(2), simple_code_or_skip === 1) {
        for (var i2, max_bits_counter = alphabet_size - 1, max_bits = 0, symbols = new Int32Array(4), num_symbols = br.readBits(2) + 1; max_bits_counter; )
          max_bits_counter >>= 1, ++max_bits;
        for (i2 = 0; i2 < num_symbols; ++i2)
          symbols[i2] = br.readBits(max_bits) % alphabet_size, code_lengths[symbols[i2]] = 2;
        switch (code_lengths[symbols[0]] = 1, num_symbols) {
          case 1:
            break;
          case 3:
            if (symbols[0] === symbols[1] || symbols[0] === symbols[2] || symbols[1] === symbols[2])
              throw new Error("[ReadHuffmanCode] invalid symbols");
            break;
          case 2:
            if (symbols[0] === symbols[1])
              throw new Error("[ReadHuffmanCode] invalid symbols");
            code_lengths[symbols[1]] = 1;
            break;
          case 4:
            if (symbols[0] === symbols[1] || symbols[0] === symbols[2] || symbols[0] === symbols[3] || symbols[1] === symbols[2] || symbols[1] === symbols[3] || symbols[2] === symbols[3])
              throw new Error("[ReadHuffmanCode] invalid symbols");
            br.readBits(1) ? (code_lengths[symbols[2]] = 3, code_lengths[symbols[3]] = 3) : code_lengths[symbols[0]] = 2;
            break;
        }
      } else {
        var i2, code_length_code_lengths = new Uint8Array(CODE_LENGTH_CODES), space = 32, num_codes = 0, huff = [
          new HuffmanCode(2, 0),
          new HuffmanCode(2, 4),
          new HuffmanCode(2, 3),
          new HuffmanCode(3, 2),
          new HuffmanCode(2, 0),
          new HuffmanCode(2, 4),
          new HuffmanCode(2, 3),
          new HuffmanCode(4, 1),
          new HuffmanCode(2, 0),
          new HuffmanCode(2, 4),
          new HuffmanCode(2, 3),
          new HuffmanCode(3, 2),
          new HuffmanCode(2, 0),
          new HuffmanCode(2, 4),
          new HuffmanCode(2, 3),
          new HuffmanCode(4, 5)
        ];
        for (i2 = simple_code_or_skip; i2 < CODE_LENGTH_CODES && space > 0; ++i2) {
          var code_len_idx = kCodeLengthCodeOrder[i2], p = 0, v;
          br.fillBitWindow(), p += br.val_ >>> br.bit_pos_ & 15, br.bit_pos_ += huff[p].bits, v = huff[p].value, code_length_code_lengths[code_len_idx] = v, v !== 0 && (space -= 32 >> v, ++num_codes);
        }
        if (!(num_codes === 1 || space === 0))
          throw new Error("[ReadHuffmanCode] invalid num_codes or space");
        ReadHuffmanCodeLengths(code_length_code_lengths, alphabet_size, code_lengths, br);
      }
      if (table_size = BrotliBuildHuffmanTable(tables, table, HUFFMAN_TABLE_BITS, code_lengths, alphabet_size), table_size === 0)
        throw new Error("[ReadHuffmanCode] BuildHuffmanTable failed: ");
      return table_size;
    }
    __name(ReadHuffmanCode, "ReadHuffmanCode");
    function ReadBlockLength(table, index, br) {
      var code, nbits;
      return code = ReadSymbol(table, index, br), nbits = Prefix.kBlockLengthPrefixCode[code].nbits, Prefix.kBlockLengthPrefixCode[code].offset + br.readBits(nbits);
    }
    __name(ReadBlockLength, "ReadBlockLength");
    function TranslateShortCodes(code, ringbuffer, index) {
      var val;
      return code < NUM_DISTANCE_SHORT_CODES ? (index += kDistanceShortCodeIndexOffset[code], index &= 3, val = ringbuffer[index] + kDistanceShortCodeValueOffset[code]) : val = code - NUM_DISTANCE_SHORT_CODES + 1, val;
    }
    __name(TranslateShortCodes, "TranslateShortCodes");
    function MoveToFront(v, index) {
      for (var value = v[index], i2 = index; i2; --i2) v[i2] = v[i2 - 1];
      v[0] = value;
    }
    __name(MoveToFront, "MoveToFront");
    function InverseMoveToFrontTransform(v, v_len) {
      var mtf = new Uint8Array(256), i2;
      for (i2 = 0; i2 < 256; ++i2)
        mtf[i2] = i2;
      for (i2 = 0; i2 < v_len; ++i2) {
        var index = v[i2];
        v[i2] = mtf[index], index && MoveToFront(mtf, index);
      }
    }
    __name(InverseMoveToFrontTransform, "InverseMoveToFrontTransform");
    function HuffmanTreeGroup(alphabet_size, num_htrees) {
      this.alphabet_size = alphabet_size, this.num_htrees = num_htrees, this.codes = new Array(num_htrees + num_htrees * kMaxHuffmanTableSize[alphabet_size + 31 >>> 5]), this.htrees = new Uint32Array(num_htrees);
    }
    __name(HuffmanTreeGroup, "HuffmanTreeGroup");
    HuffmanTreeGroup.prototype.decode = function(br) {
      var i2, table_size, next = 0;
      for (i2 = 0; i2 < this.num_htrees; ++i2)
        this.htrees[i2] = next, table_size = ReadHuffmanCode(this.alphabet_size, this.codes, next, br), next += table_size;
    };
    function DecodeContextMap(context_map_size, br) {
      var out = { num_htrees: null, context_map: null }, use_rle_for_zeros, max_run_length_prefix = 0, table, i2;
      br.readMoreInput();
      var num_htrees = out.num_htrees = DecodeVarLenUint8(br) + 1, context_map = out.context_map = new Uint8Array(context_map_size);
      if (num_htrees <= 1)
        return out;
      for (use_rle_for_zeros = br.readBits(1), use_rle_for_zeros && (max_run_length_prefix = br.readBits(4) + 1), table = [], i2 = 0; i2 < HUFFMAN_MAX_TABLE_SIZE; i2++)
        table[i2] = new HuffmanCode(0, 0);
      for (ReadHuffmanCode(num_htrees + max_run_length_prefix, table, 0, br), i2 = 0; i2 < context_map_size; ) {
        var code;
        if (br.readMoreInput(), code = ReadSymbol(table, 0, br), code === 0)
          context_map[i2] = 0, ++i2;
        else if (code <= max_run_length_prefix)
          for (var reps = 1 + (1 << code) + br.readBits(code); --reps; ) {
            if (i2 >= context_map_size)
              throw new Error("[DecodeContextMap] i >= context_map_size");
            context_map[i2] = 0, ++i2;
          }
        else
          context_map[i2] = code - max_run_length_prefix, ++i2;
      }
      return br.readBits(1) && InverseMoveToFrontTransform(context_map, context_map_size), out;
    }
    __name(DecodeContextMap, "DecodeContextMap");
    function DecodeBlockType(max_block_type, trees, tree_type, block_types, ringbuffers, indexes, br) {
      var ringbuffer = tree_type * 2, index = tree_type, type_code = ReadSymbol(trees, tree_type * HUFFMAN_MAX_TABLE_SIZE, br), block_type;
      type_code === 0 ? block_type = ringbuffers[ringbuffer + (indexes[index] & 1)] : type_code === 1 ? block_type = ringbuffers[ringbuffer + (indexes[index] - 1 & 1)] + 1 : block_type = type_code - 2, block_type >= max_block_type && (block_type -= max_block_type), block_types[tree_type] = block_type, ringbuffers[ringbuffer + (indexes[index] & 1)] = block_type, ++indexes[index];
    }
    __name(DecodeBlockType, "DecodeBlockType");
    function CopyUncompressedBlockToOutput(output, len, pos, ringbuffer, ringbuffer_mask, br) {
      var rb_size = ringbuffer_mask + 1, rb_pos = pos & ringbuffer_mask, br_pos = br.pos_ & BrotliBitReader.IBUF_MASK, nbytes;
      if (len < 8 || br.bit_pos_ + (len << 3) < br.bit_end_pos_) {
        for (; len-- > 0; )
          br.readMoreInput(), ringbuffer[rb_pos++] = br.readBits(8), rb_pos === rb_size && (output.write(ringbuffer, rb_size), rb_pos = 0);
        return;
      }
      if (br.bit_end_pos_ < 32)
        throw new Error("[CopyUncompressedBlockToOutput] br.bit_end_pos_ < 32");
      for (; br.bit_pos_ < 32; )
        ringbuffer[rb_pos] = br.val_ >>> br.bit_pos_, br.bit_pos_ += 8, ++rb_pos, --len;
      if (nbytes = br.bit_end_pos_ - br.bit_pos_ >> 3, br_pos + nbytes > BrotliBitReader.IBUF_MASK) {
        for (var tail = BrotliBitReader.IBUF_MASK + 1 - br_pos, x2 = 0; x2 < tail; x2++)
          ringbuffer[rb_pos + x2] = br.buf_[br_pos + x2];
        nbytes -= tail, rb_pos += tail, len -= tail, br_pos = 0;
      }
      for (var x2 = 0; x2 < nbytes; x2++)
        ringbuffer[rb_pos + x2] = br.buf_[br_pos + x2];
      if (rb_pos += nbytes, len -= nbytes, rb_pos >= rb_size) {
        output.write(ringbuffer, rb_size), rb_pos -= rb_size;
        for (var x2 = 0; x2 < rb_pos; x2++)
          ringbuffer[x2] = ringbuffer[rb_size + x2];
      }
      for (; rb_pos + len >= rb_size; ) {
        if (nbytes = rb_size - rb_pos, br.input_.read(ringbuffer, rb_pos, nbytes) < nbytes)
          throw new Error("[CopyUncompressedBlockToOutput] not enough bytes");
        output.write(ringbuffer, rb_size), len -= nbytes, rb_pos = 0;
      }
      if (br.input_.read(ringbuffer, rb_pos, len) < len)
        throw new Error("[CopyUncompressedBlockToOutput] not enough bytes");
      br.reset();
    }
    __name(CopyUncompressedBlockToOutput, "CopyUncompressedBlockToOutput");
    function JumpToByteBoundary(br) {
      var new_bit_pos = br.bit_pos_ + 7 & -8, pad_bits = br.readBits(new_bit_pos - br.bit_pos_);
      return pad_bits == 0;
    }
    __name(JumpToByteBoundary, "JumpToByteBoundary");
    function BrotliDecompressedSize(buffer) {
      var input = new BrotliInput(buffer), br = new BrotliBitReader(input);
      DecodeWindowBits(br);
      var out = DecodeMetaBlockLength(br);
      return out.meta_block_length;
    }
    __name(BrotliDecompressedSize, "BrotliDecompressedSize");
    exports.BrotliDecompressedSize = BrotliDecompressedSize;
    function BrotliDecompressBuffer(buffer, output_size) {
      var input = new BrotliInput(buffer);
      output_size == null && (output_size = BrotliDecompressedSize(buffer));
      var output_buffer = new Uint8Array(output_size), output = new BrotliOutput(output_buffer);
      return BrotliDecompress(input, output), output.pos < output.buffer.length && (output.buffer = output.buffer.subarray(0, output.pos)), output.buffer;
    }
    __name(BrotliDecompressBuffer, "BrotliDecompressBuffer");
    exports.BrotliDecompressBuffer = BrotliDecompressBuffer;
    function BrotliDecompress(input, output) {
      var i2, pos = 0, input_end = 0, window_bits = 0, max_backward_distance, max_distance = 0, ringbuffer_size, ringbuffer_mask, ringbuffer, ringbuffer_end, dist_rb = [16, 15, 11, 4], dist_rb_idx = 0, prev_byte1 = 0, prev_byte2 = 0, hgroup = [new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0)], block_type_trees, block_len_trees, br, kRingBufferWriteAheadSlack = 128 + BrotliBitReader.READ_SIZE;
      br = new BrotliBitReader(input), window_bits = DecodeWindowBits(br), max_backward_distance = (1 << window_bits) - 16, ringbuffer_size = 1 << window_bits, ringbuffer_mask = ringbuffer_size - 1, ringbuffer = new Uint8Array(ringbuffer_size + kRingBufferWriteAheadSlack + BrotliDictionary.maxDictionaryWordLength), ringbuffer_end = ringbuffer_size, block_type_trees = [], block_len_trees = [];
      for (var x2 = 0; x2 < 3 * HUFFMAN_MAX_TABLE_SIZE; x2++)
        block_type_trees[x2] = new HuffmanCode(0, 0), block_len_trees[x2] = new HuffmanCode(0, 0);
      for (; !input_end; ) {
        var meta_block_remaining_len = 0, is_uncompressed, block_length = [1 << 28, 1 << 28, 1 << 28], block_type = [0], num_block_types = [1, 1, 1], block_type_rb = [0, 1, 0, 1, 0, 1], block_type_rb_index = [0], distance_postfix_bits, num_direct_distance_codes, distance_postfix_mask, num_distance_codes, context_map = null, context_modes = null, num_literal_htrees, dist_context_map = null, num_dist_htrees, context_offset = 0, context_map_slice = null, literal_htree_index = 0, dist_context_offset = 0, dist_context_map_slice = null, dist_htree_index = 0, context_lookup_offset1 = 0, context_lookup_offset2 = 0, context_mode, htree_command;
        for (i2 = 0; i2 < 3; ++i2)
          hgroup[i2].codes = null, hgroup[i2].htrees = null;
        br.readMoreInput();
        var _out = DecodeMetaBlockLength(br);
        if (meta_block_remaining_len = _out.meta_block_length, pos + meta_block_remaining_len > output.buffer.length) {
          var tmp = new Uint8Array(pos + meta_block_remaining_len);
          tmp.set(output.buffer), output.buffer = tmp;
        }
        if (input_end = _out.input_end, is_uncompressed = _out.is_uncompressed, _out.is_metadata) {
          for (JumpToByteBoundary(br); meta_block_remaining_len > 0; --meta_block_remaining_len)
            br.readMoreInput(), br.readBits(8);
          continue;
        }
        if (meta_block_remaining_len !== 0) {
          if (is_uncompressed) {
            br.bit_pos_ = br.bit_pos_ + 7 & -8, CopyUncompressedBlockToOutput(
              output,
              meta_block_remaining_len,
              pos,
              ringbuffer,
              ringbuffer_mask,
              br
            ), pos += meta_block_remaining_len;
            continue;
          }
          for (i2 = 0; i2 < 3; ++i2)
            num_block_types[i2] = DecodeVarLenUint8(br) + 1, num_block_types[i2] >= 2 && (ReadHuffmanCode(num_block_types[i2] + 2, block_type_trees, i2 * HUFFMAN_MAX_TABLE_SIZE, br), ReadHuffmanCode(kNumBlockLengthCodes, block_len_trees, i2 * HUFFMAN_MAX_TABLE_SIZE, br), block_length[i2] = ReadBlockLength(block_len_trees, i2 * HUFFMAN_MAX_TABLE_SIZE, br), block_type_rb_index[i2] = 1);
          for (br.readMoreInput(), distance_postfix_bits = br.readBits(2), num_direct_distance_codes = NUM_DISTANCE_SHORT_CODES + (br.readBits(4) << distance_postfix_bits), distance_postfix_mask = (1 << distance_postfix_bits) - 1, num_distance_codes = num_direct_distance_codes + (48 << distance_postfix_bits), context_modes = new Uint8Array(num_block_types[0]), i2 = 0; i2 < num_block_types[0]; ++i2)
            br.readMoreInput(), context_modes[i2] = br.readBits(2) << 1;
          var _o1 = DecodeContextMap(num_block_types[0] << kLiteralContextBits, br);
          num_literal_htrees = _o1.num_htrees, context_map = _o1.context_map;
          var _o2 = DecodeContextMap(num_block_types[2] << kDistanceContextBits, br);
          for (num_dist_htrees = _o2.num_htrees, dist_context_map = _o2.context_map, hgroup[0] = new HuffmanTreeGroup(kNumLiteralCodes, num_literal_htrees), hgroup[1] = new HuffmanTreeGroup(kNumInsertAndCopyCodes, num_block_types[1]), hgroup[2] = new HuffmanTreeGroup(num_distance_codes, num_dist_htrees), i2 = 0; i2 < 3; ++i2)
            hgroup[i2].decode(br);
          for (context_map_slice = 0, dist_context_map_slice = 0, context_mode = context_modes[block_type[0]], context_lookup_offset1 = Context.lookupOffsets[context_mode], context_lookup_offset2 = Context.lookupOffsets[context_mode + 1], htree_command = hgroup[1].htrees[0]; meta_block_remaining_len > 0; ) {
            var cmd_code, range_idx, insert_code, copy_code, insert_length, copy_length, distance_code, distance, context, j, copy_dst;
            for (br.readMoreInput(), block_length[1] === 0 && (DecodeBlockType(
              num_block_types[1],
              block_type_trees,
              1,
              block_type,
              block_type_rb,
              block_type_rb_index,
              br
            ), block_length[1] = ReadBlockLength(block_len_trees, HUFFMAN_MAX_TABLE_SIZE, br), htree_command = hgroup[1].htrees[block_type[1]]), --block_length[1], cmd_code = ReadSymbol(hgroup[1].codes, htree_command, br), range_idx = cmd_code >> 6, range_idx >= 2 ? (range_idx -= 2, distance_code = -1) : distance_code = 0, insert_code = Prefix.kInsertRangeLut[range_idx] + (cmd_code >> 3 & 7), copy_code = Prefix.kCopyRangeLut[range_idx] + (cmd_code & 7), insert_length = Prefix.kInsertLengthPrefixCode[insert_code].offset + br.readBits(Prefix.kInsertLengthPrefixCode[insert_code].nbits), copy_length = Prefix.kCopyLengthPrefixCode[copy_code].offset + br.readBits(Prefix.kCopyLengthPrefixCode[copy_code].nbits), prev_byte1 = ringbuffer[pos - 1 & ringbuffer_mask], prev_byte2 = ringbuffer[pos - 2 & ringbuffer_mask], j = 0; j < insert_length; ++j)
              br.readMoreInput(), block_length[0] === 0 && (DecodeBlockType(
                num_block_types[0],
                block_type_trees,
                0,
                block_type,
                block_type_rb,
                block_type_rb_index,
                br
              ), block_length[0] = ReadBlockLength(block_len_trees, 0, br), context_offset = block_type[0] << kLiteralContextBits, context_map_slice = context_offset, context_mode = context_modes[block_type[0]], context_lookup_offset1 = Context.lookupOffsets[context_mode], context_lookup_offset2 = Context.lookupOffsets[context_mode + 1]), context = Context.lookup[context_lookup_offset1 + prev_byte1] | Context.lookup[context_lookup_offset2 + prev_byte2], literal_htree_index = context_map[context_map_slice + context], --block_length[0], prev_byte2 = prev_byte1, prev_byte1 = ReadSymbol(hgroup[0].codes, hgroup[0].htrees[literal_htree_index], br), ringbuffer[pos & ringbuffer_mask] = prev_byte1, (pos & ringbuffer_mask) === ringbuffer_mask && output.write(ringbuffer, ringbuffer_size), ++pos;
            if (meta_block_remaining_len -= insert_length, meta_block_remaining_len <= 0) break;
            if (distance_code < 0) {
              var context;
              if (br.readMoreInput(), block_length[2] === 0 && (DecodeBlockType(
                num_block_types[2],
                block_type_trees,
                2,
                block_type,
                block_type_rb,
                block_type_rb_index,
                br
              ), block_length[2] = ReadBlockLength(block_len_trees, 2 * HUFFMAN_MAX_TABLE_SIZE, br), dist_context_offset = block_type[2] << kDistanceContextBits, dist_context_map_slice = dist_context_offset), --block_length[2], context = (copy_length > 4 ? 3 : copy_length - 2) & 255, dist_htree_index = dist_context_map[dist_context_map_slice + context], distance_code = ReadSymbol(hgroup[2].codes, hgroup[2].htrees[dist_htree_index], br), distance_code >= num_direct_distance_codes) {
                var nbits, postfix, offset;
                distance_code -= num_direct_distance_codes, postfix = distance_code & distance_postfix_mask, distance_code >>= distance_postfix_bits, nbits = (distance_code >> 1) + 1, offset = (2 + (distance_code & 1) << nbits) - 4, distance_code = num_direct_distance_codes + (offset + br.readBits(nbits) << distance_postfix_bits) + postfix;
              }
            }
            if (distance = TranslateShortCodes(distance_code, dist_rb, dist_rb_idx), distance < 0)
              throw new Error("[BrotliDecompress] invalid distance");
            if (pos < max_backward_distance && max_distance !== max_backward_distance ? max_distance = pos : max_distance = max_backward_distance, copy_dst = pos & ringbuffer_mask, distance > max_distance)
              if (copy_length >= BrotliDictionary.minDictionaryWordLength && copy_length <= BrotliDictionary.maxDictionaryWordLength) {
                var offset = BrotliDictionary.offsetsByLength[copy_length], word_id = distance - max_distance - 1, shift = BrotliDictionary.sizeBitsByLength[copy_length], mask = (1 << shift) - 1, word_idx = word_id & mask, transform_idx = word_id >> shift;
                if (offset += word_idx * copy_length, transform_idx < Transform.kNumTransforms) {
                  var len = Transform.transformDictionaryWord(ringbuffer, copy_dst, offset, copy_length, transform_idx);
                  if (copy_dst += len, pos += len, meta_block_remaining_len -= len, copy_dst >= ringbuffer_end) {
                    output.write(ringbuffer, ringbuffer_size);
                    for (var _x = 0; _x < copy_dst - ringbuffer_end; _x++)
                      ringbuffer[_x] = ringbuffer[ringbuffer_end + _x];
                  }
                } else
                  throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance + " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
              } else
                throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance + " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
            else {
              if (distance_code > 0 && (dist_rb[dist_rb_idx & 3] = distance, ++dist_rb_idx), copy_length > meta_block_remaining_len)
                throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance + " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
              for (j = 0; j < copy_length; ++j)
                ringbuffer[pos & ringbuffer_mask] = ringbuffer[pos - distance & ringbuffer_mask], (pos & ringbuffer_mask) === ringbuffer_mask && output.write(ringbuffer, ringbuffer_size), ++pos, --meta_block_remaining_len;
            }
            prev_byte1 = ringbuffer[pos - 1 & ringbuffer_mask], prev_byte2 = ringbuffer[pos - 2 & ringbuffer_mask];
          }
          pos &= 1073741823;
        }
      }
      output.write(ringbuffer, pos & ringbuffer_mask);
    }
    __name(BrotliDecompress, "BrotliDecompress");
    exports.BrotliDecompress = BrotliDecompress;
    BrotliDictionary.init();
  }
});
var require_decompress = __commonJS({
  "node_modules/brotli/decompress.js"(exports, module) {
    module.exports = require_decode().BrotliDecompressBuffer;
  }
});
var danAnyFormats = [];
async function importSourceDanAny() {
  return null;
}
__name(importSourceDanAny, "importSourceDanAny");
var SENSITIVE_CONFIG_KEYS = /* @__PURE__ */ new Set();
var TRACE_CONFIG_ACCESSORS = {};
function registerTraceConfigAccessors(config) {
  for (let key of Object.keys(TRACE_CONFIG_ACCESSORS)) delete TRACE_CONFIG_ACCESSORS[key];
  SENSITIVE_CONFIG_KEYS.clear();
  for (let [name, meta] of Object.entries(config || {}))
    !meta || typeof meta.accessor != "string" || (TRACE_CONFIG_ACCESSORS[name] = meta.accessor, meta.sensitive === true && SENSITIVE_CONFIG_KEYS.add(meta.accessor));
}
__name(registerTraceConfigAccessors, "registerTraceConfigAccessors");
var traceStorage = null;
function currentTraceContext() {
  return traceStorage && traceStorage.getStore() || null;
}
__name(currentTraceContext, "currentTraceContext");
function formatConfigValue(value) {
  return value == null ? "未设置" : typeof value == "boolean" || typeof value == "number" ? String(value) : typeof value == "string" ? value.length > 0 ? value : "未设置" : value instanceof RegExp ? value.source : Array.isArray(value) ? `${value.length} 项` : value instanceof Map ? `${value.size} 项` : typeof value == "object" ? `${Object.keys(value).length} 键` : String(value);
}
__name(formatConfigValue, "formatConfigValue");
function describeConfigValue(key, value) {
  return SENSITIVE_CONFIG_KEYS.has(key) ? value == null || value === "" ? "未设置" : "已设置" : formatConfigValue(value);
}
__name(describeConfigValue, "describeConfigValue");
function recordConfigAccess(key, value) {
  let context = currentTraceContext(), trace = context?.trace;
  trace && (Object.prototype.hasOwnProperty.call(trace.configs, key) || (trace.configs[key] = {
    value: describeConfigValue(key, value),
    used: true,
    step: context.activeStep
  }));
}
__name(recordConfigAccess, "recordConfigAccess");
function markConfigVerdict(trace, configName, hit, step) {
  let accessor = TRACE_CONFIG_ACCESSORS[configName];
  if (!accessor) return;
  let entry = trace.configs[accessor] || (trace.configs[accessor] = { used: true, step });
  entry.used = true, entry.step || (entry.step = step), step && !entry.effectStep && (entry.effectStep = step), typeof hit == "boolean" && (entry.hit = hit);
}
__name(markConfigVerdict, "markConfigVerdict");
function sumNumeric(target, source) {
  if (typeof source == "number" && typeof target == "number") return target + source;
  if (target && source && typeof target == "object" && typeof source == "object" && !Array.isArray(target)) {
    let out = { ...target };
    for (let key of Object.keys(source)) out[key] = sumNumeric(target[key], source[key]);
    return out;
  }
  return source === void 0 ? target : source;
}
__name(sumNumeric, "sumNumeric");
function recordConfigEffect(config, effect) {
  let context = currentTraceContext();
  if (!context) return;
  let trimmed = { ...effect };
  if (trimmed.sum) {
    let existing = context.effects.find((item) => item.config === config && item.sum);
    if (existing) {
      for (let key of ["before", "after", "keptCount", "removedCount"])
        trimmed[key] !== void 0 && (existing[key] = sumNumeric(existing[key], trimmed[key]));
      Array.isArray(trimmed.kept) && (existing.kept = [...existing.kept || [], ...trimmed.kept].slice(0, 200)), Array.isArray(trimmed.removed) && (existing.removed = [...existing.removed || [], ...trimmed.removed].slice(0, 200)), typeof trimmed.hit == "boolean" && (existing.hit = !!existing.hit || trimmed.hit), markConfigVerdict(context.trace, config, existing.hit, context.activeStep);
      return;
    }
  }
  for (let [listKey, countKey] of [["kept", "keptCount"], ["removed", "removedCount"]])
    Array.isArray(trimmed[listKey]) && trimmed[listKey].length > 200 && (trimmed[countKey] = trimmed[listKey].length, trimmed[listKey] = trimmed[listKey].slice(0, 200));
  markConfigVerdict(context.trace, config, trimmed.hit, context.activeStep), context.effects.push({ config, ...trimmed });
}
__name(recordConfigEffect, "recordConfigEffect");
function recordTitleDecision({ config = null, label, group, source, query, mode, value, matched, reason }) {
  let context = currentTraceContext();
  if (!context) return;
  let key = config || label, bucket = context.decisions.get(key);
  bucket || (bucket = { config, label, query: query || "", mode: mode || "", groups: /* @__PURE__ */ new Map() }, context.decisions.set(key, bucket));
  let title = String(group || value || "").trim();
  if (!title) return;
  let groupKey = `${source || ""}\0${title}`, text = String(value ?? ""), entry = bucket.groups.get(groupKey);
  entry || (entry = { title, variants: [], matched: false, reason: "", source: source || "" }, bucket.groups.set(groupKey, entry)), text && text !== title && !entry.variants.includes(text) && entry.variants.push(text), matched ? entry.matched = true : entry.reason || (entry.reason = reason || "");
}
__name(recordTitleDecision, "recordTitleDecision");
var TRACE_CREDENTIAL_PARAMS = /* @__PURE__ */ new Set([
  "token",
  "admintoken",
  "accesstoken",
  "refreshtoken",
  "apikey",
  "key",
  "secret",
  "password",
  "passwd",
  "auth",
  "authorization",
  "sign",
  "signature",
  "sig"
]), TRACE_URL_DELIMITER = "$$$";
function isTraceCredentialParam(key) {
  return TRACE_CREDENTIAL_PARAMS.has(key.toLowerCase().replace(/[_-]/g, ""));
}
__name(isTraceCredentialParam, "isTraceCredentialParam");
function maskTraceParams(params) {
  for (let key of [...params.keys()]) {
    if (isTraceCredentialParam(key)) {
      params.set(key, "***");
      continue;
    }
    let value = params.get(key);
    value && /^https?:\/\//i.test(value.trim()) && params.set(key, maskCredentialParams(value));
  }
}
__name(maskTraceParams, "maskTraceParams");
function maskSingleUrlCredentials(text) {
  let hashIndex = text.indexOf("#"), fragment = hashIndex === -1 ? "" : text.slice(hashIndex), withoutFragment = hashIndex === -1 ? text : text.slice(0, hashIndex), qIndex = withoutFragment.indexOf("?");
  if (qIndex === -1) return text;
  let base = withoutFragment.slice(0, qIndex), params = new URLSearchParams(withoutFragment.slice(qIndex + 1));
  maskTraceParams(params);
  let query = params.toString();
  return `${base}${query ? `?${query}` : ""}${fragment}`;
}
__name(maskSingleUrlCredentials, "maskSingleUrlCredentials");
function maskCredentialParams(targetUrl) {
  return String(targetUrl ?? "").split(TRACE_URL_DELIMITER).map(maskSingleUrlCredentials).join(TRACE_URL_DELIMITER);
}
__name(maskCredentialParams, "maskCredentialParams");
var AsyncLocalStorage = (_d = class {
  getStore() {
    return this.store;
  }
  run(store, callback, ...args) {
    let previousStore = this.store;
    this.store = store;
    try {
      return callback(...args);
    } finally {
      this.store = previousStore;
    }
  }
}, __name(_d, "AsyncLocalStorage"), _d);
var probeObservation = new AsyncLocalStorage();
function log(level, ...args) {
  level === "error" && recordProbeFailure();
  let levels = { error: 0, warn: 1, info: 2 }, currentLevelValue = levels[globals.logLevel] !== void 0 ? levels[globals.logLevel] : 1;
  if ((levels[level] || 0) > currentLevelValue)
    return;
  let maskedArgs = args.map((arg) => {
    if (typeof arg == "object") {
      let jsonString = JSON.stringify(arg);
      return hideSensitiveInfo(jsonString);
    } else
      return typeof arg == "string" ? hideSensitiveInfo(arg) : arg;
  }).map((arg) => typeof arg == "string" ? maskUrlCredentialsInText(arg) : arg), message = maskedArgs.map((arg) => typeof arg == "object" ? JSON.stringify(arg) : arg).join(" "), now = /* @__PURE__ */ new Date(), timestamp = new Date(now.getTime() + 480 * 60 * 1e3).toISOString().replace("Z", "+08:00");
  globals.logBuffer.push({ timestamp, level, message }), globals.logBuffer.length > globals.MAX_LOGS && globals.logBuffer.shift(), console[level](...maskedArgs);
}
__name(log, "log");
function maskUrlCredentialsInText(text) {
  return typeof text != "string" ? text : text.replace(/https?:(?:\/\/)?[^\s"\\]+/gi, (match) => maskCredentialParams(match));
}
__name(maskUrlCredentialsInText, "maskUrlCredentialsInText");
function hideSensitiveInfo(message) {
  let processedMessage = message;
  if (globals.originalEnvVars && globals.accessedEnvVars)
    for (let [envVar, originalValue] of Object.entries(globals.originalEnvVars)) {
      let accessedValue = globals.accessedEnvVars[envVar];
      if (originalValue && typeof originalValue == "string" && originalValue.length > 0 && accessedValue && typeof accessedValue == "string" && accessedValue.match(/^\*+$/) && accessedValue.length === originalValue.length) {
        let mask = "*".repeat(originalValue.length), regex = new RegExp(originalValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
        processedMessage = processedMessage.replace(regex, mask);
      }
    }
  return processedMessage;
}
__name(hideSensitiveInfo, "hideSensitiveInfo");
function recordProbeFailure() {
  let observation = probeObservation.getStore();
  observation && observation.failed++;
}
__name(recordProbeFailure, "recordProbeFailure");
function recordProbeIncomplete() {
  let observation = probeObservation.getStore();
  observation && observation.incomplete++;
}
__name(recordProbeIncomplete, "recordProbeIncomplete");
function buildQueryString(params, encode = true) {
  let encodeFn = encode ? encodeURIComponent : (value) => value, queryString = "";
  for (let key in params)
    params.hasOwnProperty(key) && (queryString.length > 0 && (queryString += "&"), queryString += encodeFn(key) + "=" + encodeFn(params[key]));
  return queryString;
}
__name(buildQueryString, "buildQueryString");
var sourceLogContext = new AsyncLocalStorage(), httpCacheContext = new AsyncLocalStorage();
async function httpGet(url, options = {}) {
  let { retries, timeout, ...rest } = options || {};
  return typeof Widget.http.request == "function" ? Widget.http.request({
    ...rest,
    url,
    method: "GET",
    timeout: Math.max(3, Math.min(40, Number(timeout) || Number(globalThis.__REX_HTTP_TIMEOUT_SECONDS__) || 15))
  }) : Widget.http.get(url, rest);
}
__name(httpGet, "httpGet");
async function httpPost(url, body, options = {}) {
  let { retries, timeout, ...rest } = options || {};
  return typeof Widget.http.request == "function" ? Widget.http.request({
    ...rest,
    url,
    method: "POST",
    data: body,
    timeout: Math.max(3, Math.min(40, Number(timeout) || Number(globalThis.__REX_HTTP_TIMEOUT_SECONDS__) || 15))
  }) : Widget.http.post(url, body, rest);
}
__name(httpPost, "httpPost");
var u8 = Uint8Array, u16 = Uint16Array, i32 = Int32Array, fleb = new u8([
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), fdeb = new u8([
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
  /* unused */
  0,
  0
]), clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), freb = /* @__PURE__ */ __name(function(eb, start) {
  for (var b = new u16(31), i2 = 0; i2 < 31; ++i2)
    b[i2] = start += 1 << eb[i2 - 1];
  for (var r = new i32(b[30]), i2 = 1; i2 < 30; ++i2)
    for (var j = b[i2]; j < b[i2 + 1]; ++j)
      r[j] = j - b[i2] << 5 | i2;
  return { b, r };
}, "freb"), _a = freb(fleb, 2), fl = _a.b, revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0), fd = _b.b, revfd = _b.r, rev = new u16(32768);
for (i = 0; i < 32768; ++i)
  x = (i & 43690) >> 1 | (i & 21845) << 1, x = (x & 52428) >> 2 | (x & 13107) << 2, x = (x & 61680) >> 4 | (x & 3855) << 4, rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
var x, i, hMap = /* @__PURE__ */ __name((function(cd, mb, r) {
  for (var s = cd.length, i2 = 0, l = new u16(mb); i2 < s; ++i2)
    cd[i2] && ++l[cd[i2] - 1];
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2)
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2)
      if (cd[i2])
        for (var sv = i2 << 4 | cd[i2], r_1 = mb - cd[i2], v = le[cd[i2] - 1]++ << r_1, m = v | (1 << r_1) - 1; v <= m; ++v)
          co[rev[v] >> rvb] = sv;
  } else
    for (co = new u16(s), i2 = 0; i2 < s; ++i2)
      cd[i2] && (co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2]);
  return co;
}), "hMap"), flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i, fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1), max = /* @__PURE__ */ __name(function(a) {
  for (var m = a[0], i2 = 1; i2 < a.length; ++i2)
    a[i2] > m && (m = a[i2]);
  return m;
}, "max"), bits = /* @__PURE__ */ __name(function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
}, "bits"), bits16 = /* @__PURE__ */ __name(function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
}, "bits16"), shft = /* @__PURE__ */ __name(function(p) {
  return (p + 7) / 8 | 0;
}, "shft"), slc = /* @__PURE__ */ __name(function(v, s, e) {
  return (s == null || s < 0) && (s = 0), (e == null || e > v.length) && (e = v.length), new u8(v.subarray(s, e));
}, "slc");
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
], err = /* @__PURE__ */ __name(function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  if (e.code = ind, Error.captureStackTrace && Error.captureStackTrace(e, err), !nt)
    throw e;
  return e;
}, "err"), inflt = /* @__PURE__ */ __name(function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8, noBuf = !buf, fst = st.i, resize = noBuf || fst != 2, final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  noBuf && (buf = new u8(sl * 3));
  var cbuf = /* @__PURE__ */ __name(function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf), buf = nbuf;
    }
  }, "cbuf");
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      if (pos += 3, type)
        if (type == 1)
          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
        else if (type == 2) {
          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4, tl = hLit + bits(dat, pos + 5, 31) + 1;
          pos += 14;
          for (var ldt = new u8(tl), clt = new u8(19), i2 = 0; i2 < hcLen; ++i2)
            clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
          pos += hcLen * 3;
          for (var clb = max(clt), clbmsk = (1 << clb) - 1, clm = hMap(clt, clb, 1), i2 = 0; i2 < tl; ) {
            var r = clm[bits(dat, pos, clbmsk)];
            pos += r & 15;
            var s = r >> 4;
            if (s < 16)
              ldt[i2++] = s;
            else {
              var c = 0, n = 0;
              for (s == 16 ? (n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1]) : s == 17 ? (n = 3 + bits(dat, pos, 7), pos += 3) : s == 18 && (n = 11 + bits(dat, pos, 127), pos += 7); n--; )
                ldt[i2++] = c;
            }
          }
          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
          lbt = max(lt), dbt = max(dt), lm = hMap(lt, lbt, 1), dm = hMap(dt, dbt, 1);
        } else
          err(1);
      else {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          fst && err(0);
          break;
        }
        resize && cbuf(bt + l), buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt), st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      }
      if (pos > tbts) {
        fst && err(0);
        break;
      }
    }
    resize && cbuf(bt + 131072);
    for (var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1, lpos = pos; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      if (pos += c & 15, pos > tbts) {
        fst && err(0);
        break;
      }
      if (c || err(2), sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2], pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        d || err(3), pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          fst && err(0);
          break;
        }
        resize && cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          for (shift + bt < 0 && err(3); bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final, lm && (final = 1, st.m = lbt, st.d = dm, st.n = dbt);
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
}, "inflt");
var et = /* @__PURE__ */ new u8(0);
var gzs = /* @__PURE__ */ __name(function(d) {
  (d[0] != 31 || d[1] != 139 || d[2] != 8) && err(6, "invalid gzip data");
  var flg = d[3], st = 10;
  flg & 4 && (st += (d[10] | d[11] << 8) + 2);
  for (var zs = (flg >> 3 & 1) + (flg >> 4 & 1); zs > 0; zs -= !d[st++])
    ;
  return st + (flg & 2);
}, "gzs"), gzl = /* @__PURE__ */ __name(function(d) {
  var l = d.length;
  return (d[l - 4] | d[l - 3] << 8 | d[l - 2] << 16 | d[l - 1] << 24) >>> 0;
}, "gzl");
function gunzipSync(data, opts) {
  var st = gzs(data), sc = data.length - st - 8, su = gzl(data);
  return (sc < 0 || su > sc * 1032) && err(6, "invalid gzip data"), inflt(data.subarray(st, -8), { i: 2 }, opts && opts.out || new u8(su), opts && opts.dictionary);
}
__name(gunzipSync, "gunzipSync");
var td = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), tds = 0;
try {
  td.decode(et, { stream: true }), tds = 1;
} catch {
}
var dutf8 = /* @__PURE__ */ __name(function(d) {
  for (var r = "", i2 = 0; ; ) {
    var c = d[i2++], eb = (c > 127) + (c > 223) + (c > 239);
    if (i2 + eb > d.length)
      return { s: r, r: slc(d, i2 - 1) };
    eb ? eb == 3 ? (c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023)) : eb & 1 ? r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63) : r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) : r += String.fromCharCode(c);
  }
}, "dutf8");
function strFromU8(dat, latin1) {
  if (latin1) {
    for (var r = "", i2 = 0; i2 < dat.length; i2 += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
    return r;
  } else {
    if (td)
      return td.decode(dat);
    var _a22 = dutf8(dat), s = _a22.s, r = _a22.r;
    return r.length && err(8), s;
  }
}
__name(strFromU8, "strFromU8");
// 台湾繁简转换词表（gzip 后 Base64 编码的内嵌数据，解压后使用）
var TW_CONVERT_B64 = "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", TW_CONVERT_DATA = null;
function b64ToBytes(value) {
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", clean = String(value || "").replace(/[^A-Za-z0-9+/]/g, ""), out = new Uint8Array(Math.floor(clean.length * 3 / 4)), buffer = 0, bits2 = 0, index = 0;
  for (let i2 = 0; i2 < clean.length; i2++)
    buffer = buffer << 6 | chars.indexOf(clean.charAt(i2)), bits2 += 6, bits2 >= 8 && (bits2 -= 8, out[index++] = buffer >> bits2 & 255);
  return out.subarray(0, index);
}
__name(b64ToBytes, "b64ToBytes");
function getTwData() {
  return TW_CONVERT_DATA || (TW_CONVERT_DATA = JSON.parse(strFromU8(gunzipSync(b64ToBytes(TW_CONVERT_B64))))), TW_CONVERT_DATA;
}
__name(getTwData, "getTwData");
var MEM_CONVERTERS = null;
function parseDictPairs(raw) {
  let map = /* @__PURE__ */ new Map();
  if (!raw) return map;
  let lines = raw.split(`
`);
  for (let i2 = 0; i2 < lines.length; i2++) {
    let line = lines[i2];
    if (!line) continue;
    let tab = line.indexOf("	");
    tab > 0 && map.set(line.slice(0, tab), line.slice(tab + 1));
  }
  return map;
}
__name(parseDictPairs, "parseDictPairs");
function parseCompactPhrases(raw, chars) {
  let map = /* @__PURE__ */ new Map();
  if (!raw) return map;
  let lines = raw.split(`
`), previous = "";
  for (let i2 = 0; i2 < lines.length; i2++) {
    let line = lines[i2];
    if (!line) continue;
    let prefixLength = line.charCodeAt(0) - 48, tab = line.indexOf("	", 1), key = previous.slice(0, prefixLength) + (tab === -1 ? line.slice(1) : line.slice(1, tab)), value;
    if (tab !== -1)
      value = line.slice(tab + 1);
    else {
      let fallback = "";
      for (let j = 0; j < key.length; j++) {
        let code = key.charCodeAt(j), width = code >= 55296 && code <= 56319 && j + 1 < key.length ? 2 : 1, ch = width === 2 ? key.slice(j, j + 2) : key.charAt(j), mapped = chars.get(ch);
        fallback += mapped !== void 0 ? mapped : ch, j += width - 1;
      }
      value = fallback;
    }
    map.set(key, value), previous = key;
  }
  return map;
}
__name(parseCompactPhrases, "parseCompactPhrases");
function buildConvertStage(phraseRaw, charRaw) {
  let chars = parseDictPairs(charRaw), phrases = parseCompactPhrases(phraseRaw, chars), lengthsByFirst = /* @__PURE__ */ new Map();
  return phrases.forEach(function(value, key) {
    let first = key.charAt(0), lengths = lengthsByFirst.get(first);
    lengths || (lengths = [], lengthsByFirst.set(first, lengths));
    let length = key.length;
    lengths.indexOf(length) === -1 && lengths.push(length);
  }), lengthsByFirst.forEach(function(lengths) {
    lengths.sort(function(a, b) {
      return b - a;
    });
  }), { phrases, chars, lengthsByFirst };
}
__name(buildConvertStage, "buildConvertStage");
function buildConverter(mode) {
  let data = getTwData()[mode];
  return data ? {
    stage1: buildConvertStage(data.p1, data.c1),
    stage2: buildConvertStage(data.p2, data.c2),
    cache: /* @__PURE__ */ new Map()
  } : null;
}
__name(buildConverter, "buildConverter");
function getConverter(mode) {
  return !mode || mode === "none" || !Object.prototype.hasOwnProperty.call(getTwData(), mode) ? null : (MEM_CONVERTERS || (MEM_CONVERTERS = {}), MEM_CONVERTERS[mode] || (MEM_CONVERTERS[mode] = buildConverter(mode)), MEM_CONVERTERS[mode]);
}
__name(getConverter, "getConverter");
function applyConvertStage(text, stage) {
  let result = "", i2 = 0, length = text.length, phrases = stage.phrases, chars = stage.chars, lengthsByFirst = stage.lengthsByFirst;
  for (; i2 < length; ) {
    let first = text.charAt(i2), lengths = lengthsByFirst.get(first), matched = false;
    if (lengths)
      for (let k = 0; k < lengths.length; k++) {
        let wordLength = lengths[k];
        if (i2 + wordLength > length) continue;
        let converted = phrases.get(text.slice(i2, i2 + wordLength));
        if (converted !== void 0) {
          result += converted, i2 += wordLength, matched = true;
          break;
        }
      }
    if (!matched) {
      let code = text.charCodeAt(i2), width = code >= 55296 && code <= 56319 && i2 + 1 < length ? 2 : 1, ch = width === 2 ? text.slice(i2, i2 + 2) : first, converted = chars.get(ch);
      result += converted !== void 0 ? converted : ch, i2 += width;
    }
  }
  return result;
}
__name(applyConvertStage, "applyConvertStage");
function convertText(text, mode) {
  if (!text || !mode || mode === "none") return text;
  let converter = getConverter(mode);
  if (!converter) return text;
  let cached = converter.cache.get(text);
  if (cached !== void 0)
    return converter.cache.delete(text), converter.cache.set(text, cached), cached;
  let result = applyConvertStage(String(text), converter.stage1);
  if (result = applyConvertStage(result, converter.stage2), converter.cache.size >= 5e3) {
    let oldest = converter.cache.keys().next().value;
    oldest !== void 0 && converter.cache.delete(oldest);
  }
  return converter.cache.set(text, result), result;
}
__name(convertText, "convertText");
function simplized(value) {
  return convertText(String(value ?? ""), "t2s");
}
__name(simplized, "simplized");
function traditionalized(value) {
  return convertText(String(value ?? ""), "s2t");
}
__name(traditionalized, "traditionalized");
function isNonChinese(value) {
  return !/[\u4e00-\u9fff]/.test(String(value ?? ""));
}
__name(isNonChinese, "isNonChinese");
function platformTitleKey(title) {
  return simplized(String(title || "").normalize("NFKC")).trim().replace(/\s+/g, " ").toLowerCase();
}
__name(platformTitleKey, "platformTitleKey");
var sourceAliases = /* @__PURE__ */ new Map([
  ["tencent", "qq"],
  ["iqiyi", "qiyi"],
  ["bilibili", "bilibili1"]
]), platformAliases = new Map([...sourceAliases].map(([source, platform]) => [platform, source]));
function platformKey(source) {
  let key = source.trim().toLowerCase();
  return sourceAliases.get(key) || key;
}
__name(platformKey, "platformKey");
function normalizePlatformGroup(value, allowedPlatforms) {
  if (typeof value != "string" || !value) return "";
  let parts = value.split(/[&＆]/).map(platformKey);
  return parts.every((part) => allowedPlatforms.includes(part)) ? [...new Set(parts)].join("&") : "";
}
__name(normalizePlatformGroup, "normalizePlatformGroup");
var SOURCE_SUFFIX_PATTERN = /(?<![A-Za-z])from\s+(?:360|vod|tmdb|douban|tencent|youku|iqiyi|imgo|bilibili1?|migu|renren|hanjutv|sohu|leshi|xigua|maiduidui|aiyifan|hongguo|dandan|bahamut|animeko|lanerc|5dm|custom|local)\s*$/i, SPECIAL_SEASON_SUFFIX_PATTERN = /(?:特别篇|特別篇|番外篇?|(?<![A-Za-z])(?:OVA|OAD|SP|Specials?))\s*(?:\d{1,2}|[一二三四五六七八九十]{1,3}|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ])?$/i, SPECIAL_SEASON_LABEL_PATTERN = /^(?:(?:OVA|OAD|SP|Specials?)(?:动画|篇)?|特别篇|特別篇|番外篇?)\s*(?:\d{1,2}|[一二三四五六七八九十]{1,3}|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ])?$/i;
function hasSpecialSeasonLabel(text) {
  for (let match of String(text || "").matchAll(/【([^】]+)】/g))
    if (SPECIAL_SEASON_LABEL_PATTERN.test(match[1].trim())) return true;
  return false;
}
__name(hasSpecialSeasonLabel, "hasSpecialSeasonLabel");
function stripSeasonMarkerDecorations(text) {
  let value = String(text || "").trim(), changed = true;
  for (; changed; ) {
    changed = false;
    let next = value.replace(/【[^】]*】\s*from\s+\S+\s*$/i, "").replace(SOURCE_SUFFIX_PATTERN, "").replace(/\s*【[^】]*】\s*$/g, "").replace(/\s*[（(]\s*(?:(?:19|20)\d{2}|N\/A)\s*[)）]\s*$/i, "");
    next !== value && (value = next.trim(), changed = true);
  }
  return value;
}
__name(stripSeasonMarkerDecorations, "stripSeasonMarkerDecorations");
function printFirst200Chars(data) {
  let dataToPrint;
  if (typeof data == "string")
    dataToPrint = data;
  else if (Array.isArray(data))
    dataToPrint = JSON.stringify(data);
  else if (typeof data == "object")
    dataToPrint = JSON.stringify(data);
  else {
    log("error", "[system] [common] Unsupported data type");
    return;
  }
  log("info", "[system] [common]", dataToPrint.slice(0, 200));
}
__name(printFirst200Chars, "printFirst200Chars");
var extractAnimeTitle = /* @__PURE__ */ __name((str) => str.split("(")[0].trim(), "extractAnimeTitle");
function extractYear(animeTitle) {
  let match = animeTitle.match(/\((\d{4})\)/);
  return match ? parseInt(match[1]) : null;
}
__name(extractYear, "extractYear");
var LANG_CN_MANDARIN = "普通[话話]|[国國][语語]|中文配音|中配|中文", LANG_CN_CANTONESE = "[粤粵][语語]配音|[粤粵]配|[粤粵][语語]", LANG_CN_TAIWANESE = "[台臺]配|[台臺][语語]", LANG_CN_HONGKONG = "港配|港[语語]", LANG_CN_SUBTITLE = "字幕|助[听聽]", LANG_JP_SOURCE = "日[语語]|日配|原版|原[声聲]", LANG_JP_DUB = "日[语語]配音|日配", LANGUAGE_VERSION_REGEX = new RegExp(
  `(?:${LANG_CN_MANDARIN}|${LANG_CN_CANTONESE}|${LANG_CN_TAIWANESE}|${LANG_CN_HONGKONG}|${LANG_CN_SUBTITLE}|${LANG_JP_SOURCE})(?:版)?`
), DUB_VERSION_LABEL_PATTERN = /(普通[话話]|[国國][语語](?:版|配音)|中文配音|中配(?:版)?|[粤粵][语語](?:版|配音)|[粤粵]配|[台臺][语語](?:版|配音)|[台臺]配|港配|港[语語](?:版|配音)|日[语語](?:配音|版)|日配|原版|原[声聲])/;
function extractDubVersionLabel(title) {
  let match = String(title || "").match(DUB_VERSION_LABEL_PATTERN);
  return match ? match[0] : null;
}
__name(extractDubVersionLabel, "extractDubVersionLabel");
function withDubVersionLabel(title, platformText) {
  let current = extractDubVersionLabel(title), platform = extractDubVersionLabel(platformText);
  return current || !platform ? title : `${String(title || "").trim()}（${platform}）`;
}
__name(withDubVersionLabel, "withDubVersionLabel");
function stripDubVersionLabel(title) {
  let text = String(title || ""), label = extractDubVersionLabel(text);
  return label ? text.replace(label, "").replace(/[（(]\s*[)）]/g, "").replace(/\s{2,}/g, " ").trim() : text.trim();
}
__name(stripDubVersionLabel, "stripDubVersionLabel");
var LANG_DUB_LABELS = [
  { label: "国语", source: LANG_CN_MANDARIN },
  { label: "粤语", source: `${LANG_CN_CANTONESE}|${LANG_CN_HONGKONG}` },
  { label: "台配", source: LANG_CN_TAIWANESE },
  { label: "日语", source: LANG_JP_DUB }
].map(({ label, source }) => ({ label, regex: new RegExp(source) }));
function getDubVersionLabel(title) {
  let text = String(title || "");
  for (let { label, regex } of LANG_DUB_LABELS)
    if (regex.test(text)) return label;
  return null;
}
__name(getDubVersionLabel, "getDubVersionLabel");
var DUB_DISPLAY_LABELS = { 国语: "国语版", 粤语: "粤语版", 台配: "台配版", 日语: "日语版" }, DUB_SOURCE_PATTERN = /原版|原[声聲]/, DUB_LABEL_TERMS = `(?:${LANG_CN_MANDARIN}|[国國]配|${LANG_CN_CANTONESE}|${LANG_CN_HONGKONG}|${LANG_CN_TAIWANESE}|${LANG_JP_DUB}|日[语語]|原版|原[声聲])`, DUB_LABEL_ENCLOSED = new RegExp(`[（(\\[]\\s*(${DUB_LABEL_TERMS})(?:版|配音)?\\s*[）)\\]]`, "g"), DUB_LABEL_TRAILING = new RegExp(`\\s+(${DUB_LABEL_TERMS})(?:版|配音)?((?:（[^）]*）|\\([^)]*\\))?)$`);
function formatDubVersionTitle(title) {
  let text = String(title || ""), label = null, identify = /* @__PURE__ */ __name((candidate) => {
    let dub = getDubVersionLabel(candidate);
    return dub || (/[国國]配/.test(candidate) ? "国语" : /日[语語]/.test(candidate) ? "日语" : DUB_SOURCE_PATTERN.test(candidate) ? "原声" : null);
  }, "identify"), cleaned = text.replace(DUB_LABEL_ENCLOSED, (match) => {
    let inner = match.replace(/^[（(\\[]/, "").replace(/[）)\\]]$/, ""), found = identify(inner);
    return found ? (label = label || found, "") : match;
  });
  cleaned = cleaned.replace(/[（(]\s*[)）]/g, "").replace(/\s{2,}/g, " ").trim();
  let trailing = cleaned.match(DUB_LABEL_TRAILING);
  if (trailing) {
    let found = identify(trailing[1]);
    found && (label = label || found, cleaned = cleaned.replace(DUB_LABEL_TRAILING, trailing[2] || "").trim());
  }
  return label ? label === "原声" ? cleaned : `${cleaned}（${DUB_DISPLAY_LABELS[label] || label}）` : text;
}
__name(formatDubVersionTitle, "formatDubVersionTitle");
function convertChineseNumber(chineseNumber) {
  if (/^\d+$/.test(chineseNumber))
    return Number(chineseNumber);
  let digits = {
    // 简体
    零: 0,
    一: 1,
    二: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
    // 繁体
    壹: 1,
    貳: 2,
    參: 3,
    肆: 4,
    伍: 5,
    陸: 6,
    柒: 7,
    捌: 8,
    玖: 9
  }, units = {
    // 简体
    十: 10,
    百: 100,
    千: 1e3,
    // 繁体
    拾: 10,
    佰: 100,
    仟: 1e3
  }, result = 0, current = 0, lastUnit = 1;
  for (let i2 = 0; i2 < chineseNumber.length; i2++) {
    let char = chineseNumber[i2];
    if (digits[char] !== void 0)
      current = digits[char];
    else if (units[char] !== void 0) {
      let unit = units[char];
      current === 0 && (current = 1), unit >= lastUnit ? result = current * unit : result += current * unit, lastUnit = unit, current = 0;
    }
  }
  return current > 0 && (result += current), result;
}
__name(convertChineseNumber, "convertChineseNumber");
function stripNonTitleChars(str) {
  return str ? String(str).replace(/[^\u4e00-\u9fa5\u3400-\u4DBF\u{20000}-\u{2EE5F}\u{30000}-\u{323AF}\u3040-\u30ff\uFF65-\uFF9F\uAC00-\uD7AFa-zA-Z0-9\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A\u2160-\u217F\u0400-\u04FF\u00C0-\u024F\u0370-\u03FF]/gu, "") : "";
}
__name(stripNonTitleChars, "stripNonTitleChars");
var titleNormalizeCache = /* @__PURE__ */ new Map(), TITLE_NORMALIZE_CACHE_MAX = 2e3;
function normalizeTitleForMatch(str) {
  if (!str) return "";
  let key = String(str), cached = titleNormalizeCache.get(key);
  if (cached !== void 0) return cached;
  let normalized = stripNonTitleChars(simplized(key));
  return titleNormalizeCache.size >= TITLE_NORMALIZE_CACHE_MAX && titleNormalizeCache.clear(), titleNormalizeCache.set(key, normalized), normalized;
}
__name(normalizeTitleForMatch, "normalizeTitleForMatch");
function strictTitleMatch(title, query, parsedSeason = null) {
  if (!title || !query) return false;
  let tagFilter = globals.titleNoiseFilter || null, cleanTitle = tagFilter ? title.replace(tagFilter, "").trim() : title, cleanQuery = tagFilter ? query.replace(tagFilter, "").trim() : query, t = normalizeTitleForMatch(cleanTitle), q = normalizeTitleForMatch(cleanQuery), candidateSeason = getExplicitSeasonNumber(cleanTitle);
  if (parsedSeason !== null && Number(parsedSeason) === 0 && candidateSeason !== 0 || parsedSeason !== null && candidateSeason !== null && Number(candidateSeason) !== Number(parsedSeason)) return false;
  if (t === q) return true;
  if (candidateSeason === 0) {
    let specialBase = stripSeasonMarkerDecorations(cleanTitle).replace(SPECIAL_SEASON_SUFFIX_PATTERN, "").trim(), queryBase = extractSeasonNumberFromAnimeTitle(cleanQuery).baseTitle || cleanQuery;
    if (normalizeTitleForMatch(specialBase) === normalizeTitleForMatch(queryBase)) return true;
  }
  if (t.startsWith(q) && t.length > q.length) {
    let suffix = t.substring(q.length);
    if (/^(?:[\dⅡⅢⅣⅤⅥⅦⅧⅨⅩⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ]|s\d+|Season\s*\d+|Part\s*\d+|第\d+|[第]?\s*[零一二三四五六七八九十]+\s*[季期部]|年番|合集|部(?!分)|部分|篇|剧场|完结|最终)/i.test(suffix) || /^(?:特别篇|特別篇|番外篇?|OVA|OAD|SP|Specials?)$/i.test(suffix)) return true;
  }
  return false;
}
__name(strictTitleMatch, "strictTitleMatch");
function getExplicitSeasonNumber(text) {
  if (!text) return null;
  let match = text.match(/(?:第\s*([0-9一二三四五六七八九十百千万]+)\s*[季期部])|(?:S(?:eason)?\s*(\d+))|(?:Part\s*(\d+))/i);
  if (match) {
    let numStr = match[1] || match[2] || match[3];
    if (numStr)
      return convertChineseNumber(numStr);
  }
  return hasSpecialSeasonLabel(text) || SPECIAL_SEASON_SUFFIX_PATTERN.test(stripSeasonMarkerDecorations(text)) ? 0 : null;
}
__name(getExplicitSeasonNumber, "getExplicitSeasonNumber");
function extractSeasonZeroBaseTitle(text) {
  let baseTitle = extractSeasonNumberFromAnimeTitle(text).baseTitle || text;
  return normalizeTitleForMatch(
    stripSeasonMarkerDecorations(baseTitle).replace(SPECIAL_SEASON_SUFFIX_PATTERN, "").trim()
  );
}
__name(extractSeasonZeroBaseTitle, "extractSeasonZeroBaseTitle");
function titleDecisionMeta({ forceNonStrict = false, threshold = 0.8, label = "默认标题匹配（包含 / 相似度）", mode = null } = {}) {
  return !forceNonStrict && globals.strictTitleMatch ? { config: "STRICT_TITLE_MATCH", label: "严格标题匹配", mode: "严格匹配（标题相等或搜索词开头加季号）" } : { config: null, label, mode: mode || `包含匹配 + 相似度（阈值 ${threshold}）` };
}
__name(titleDecisionMeta, "titleDecisionMeta");
function titleMatches(title, query, parsedSeason = null, forceNonStrict = false, threshold = 0.8, group = null) {
  let strictMode = !forceNonStrict && globals.strictTitleMatch, decision = titleDecisionMeta({ forceNonStrict, threshold }), finish = /* @__PURE__ */ __name((matched, reason) => (forceNonStrict || recordTitleDecision({
    ...decision,
    group,
    source: sourceLogContext.getStore() || "",
    query,
    value: title,
    matched,
    reason
  }), matched), "finish");
  if (title == null || query == null) return finish(false, "标题或搜索词为空");
  let titleText = String(title), queryText = String(query);
  if (!titleText || !queryText) return finish(false, "标题或搜索词为空");
  if (strictMode) {
    let matched = strictTitleMatch(titleText, queryText, parsedSeason);
    return finish(matched, matched ? "严格匹配：完全相等或搜索词开头加季号" : "严格匹配：标题不以搜索词开头");
  }
  let tagFilter = globals.titleNoiseFilter || null, cleanTitle = tagFilter ? titleText.replace(tagFilter, "").trim() : titleText, t = normalizeTitleForMatch(cleanTitle).toLowerCase(), qList = [normalizeTitleForMatch(queryText).toLowerCase()], querySeason = parsedSeason !== null ? parsedSeason : getExplicitSeasonNumber(queryText), seasonZeroQueryBase = querySeason === 0 ? normalizeTitleForMatch(extractSeasonZeroBaseTitle(queryText)).toLowerCase() : "";
  if (querySeason !== null && parsedSeason === null) {
    let seasonStripped = queryText.replace(/(?:season|s|第)\s*[0-9一二三四五六七八九十]+\s*(?:季|期|部(?!分))?/gi, "").trim();
    seasonStripped && seasonStripped !== queryText && (qList = [.../* @__PURE__ */ new Set([...qList, normalizeTitleForMatch(seasonStripped).toLowerCase()])]);
  }
  if (tagFilter) {
    let tagStripped = queryText.replace(tagFilter, "").trim();
    tagStripped && tagStripped !== queryText && (qList = [.../* @__PURE__ */ new Set([...qList, normalizeTitleForMatch(tagStripped).toLowerCase()])]);
  }
  if (querySeason !== null) {
    let titleSeason = getExplicitSeasonNumber(titleText);
    if (querySeason > 1) {
      if (titleSeason !== null && titleSeason !== querySeason) return finish(false, `季度校验：标题 S${titleSeason} 与查询 S${querySeason} 不一致`);
    } else if (querySeason === 1) {
      if (titleSeason !== null && titleSeason !== 1) return finish(false, `季度校验：标题 S${titleSeason} 与查询 S1 不一致`);
    } else if (querySeason === 0) {
      if (titleSeason !== 0) return finish(false, "季度校验：仅接受明确标记为特别篇的候选");
      let titleBase = normalizeTitleForMatch(extractSeasonZeroBaseTitle(titleText)).toLowerCase();
      return seasonZeroQueryBase && titleBase === seasonZeroQueryBase ? finish(true, "季度校验：S00 基础剧名匹配") : finish(false, "季度校验：S00 基础剧名不一致");
    }
  }
  if (qList.some((kw) => t.includes(kw))) return finish(true, "包含匹配命中");
  let simMatch = qList.some((kw) => {
    if (Math.abs(t.length - kw.length) > Math.max(t.length, kw.length) * 0.7 || /^[a-zA-Z0-9]+$/.test(kw))
      return false;
    let matchCount = 0, tIndex = 0;
    for (let char of kw) {
      let foundIdx = t.indexOf(char, tIndex);
      foundIdx !== -1 && (matchCount++, tIndex = foundIdx + 1);
    }
    return matchCount / kw.length > threshold;
  });
  if (!simMatch) {
    let yearStripped = queryText.replace(/[\(\（]\s*(?:19|20)\d{2}\s*[\)\）]|\b(?:19|20)\d{2}\b/g, "").trim();
    if (yearStripped && yearStripped !== queryText) {
      let cleanYear = tagFilter ? yearStripped.replace(tagFilter, "").trim() : yearStripped, yearQ = normalizeTitleForMatch(cleanYear).toLowerCase(), titleHasYear = /[\(\（]\s*(?:19|20)\d{2}\s*[\)\）]|\b(?:19|20)\d{2}\b/.test(titleText);
      if (yearQ && t.includes(yearQ) && !titleHasYear) return finish(true, "去年份兜底命中");
    }
  }
  return finish(simMatch, simMatch ? "相似度匹配命中" : "包含匹配与相似度匹配均未命中");
}
__name(titleMatches, "titleMatches");
function validateType(value, expectedType, fieldName) {
  let label = fieldName || `${value}`, received = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  if (expectedType === "array") {
    if (!Array.isArray(value))
      throw new TypeError(`${label} 必须是一个数组，但传入的是 ${received}`);
  } else if (expectedType === "boolean") {
    if (typeof value != "boolean" && typeof value != "number")
      throw new TypeError(`${label} 必须是 boolean 或 number，但传入的是 ${received}`);
  } else if (typeof value !== expectedType)
    throw new TypeError(`${label} 必须是 ${expectedType}，但传入的是 ${received}`);
}
__name(validateType, "validateType");
function extractSeasonNumberFromAnimeTitle(animeTitle) {
  if (!animeTitle) return { season: null, baseTitle: null, fullTitle: null };
  let match = animeTitle.match(/^(.*?)\(\d{4}\)/), rawTitleWithoutYear = match ? match[1].trim() : animeTitle.split("(")[0].trim(), titleWithoutYear = stripNonTitleChars(rawTitleWithoutYear), explicitSeasonMatch = titleWithoutYear.match(/第\s*([0-9一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾]+)\s*[季期部]/);
  if (explicitSeasonMatch)
    return {
      season: convertChineseNumber(explicitSeasonMatch[1]),
      baseTitle: titleWithoutYear.replace(explicitSeasonMatch[0], "").trim(),
      fullTitle: titleWithoutYear
    };
  let seasonMatch = titleWithoutYear.match(/(?:S(?:eason)?|Season)\s*(\d+)/i);
  if (seasonMatch)
    return {
      season: parseInt(seasonMatch[1], 10),
      baseTitle: titleWithoutYear.replace(seasonMatch[0], "").trim(),
      fullTitle: titleWithoutYear
    };
  let partMatch = titleWithoutYear.match(/Part\s*(\d+)/i);
  if (partMatch)
    return {
      season: parseInt(partMatch[1], 10),
      baseTitle: titleWithoutYear.replace(partMatch[0], "").trim(),
      fullTitle: titleWithoutYear
    };
  let seasonMarkerText = stripSeasonMarkerDecorations(rawTitleWithoutYear);
  if (seasonMarkerText.match(SPECIAL_SEASON_SUFFIX_PATTERN) || hasSpecialSeasonLabel(animeTitle))
    return {
      season: 0,
      baseTitle: stripNonTitleChars(seasonMarkerText.replace(SPECIAL_SEASON_SUFFIX_PATTERN, "").trim()),
      fullTitle: titleWithoutYear
    };
  let trailingNumber = titleWithoutYear.match(/(?:^|\s|[^\d])(\d{1,2})$/);
  if (trailingNumber) {
    let season = parseInt(trailingNumber[1], 10);
    return season === 0 ? { season: null, baseTitle: titleWithoutYear, fullTitle: titleWithoutYear } : {
      season,
      baseTitle: titleWithoutYear.slice(0, titleWithoutYear.lastIndexOf(trailingNumber[1])).trim(),
      fullTitle: titleWithoutYear
    };
  }
  let trailingChinese = titleWithoutYear.match(/([一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾]+)$/);
  if (trailingChinese)
    return {
      season: convertChineseNumber(trailingChinese[1]),
      baseTitle: titleWithoutYear.replace(trailingChinese[0], "").trim(),
      fullTitle: titleWithoutYear
    };
  let romanMatch = titleWithoutYear.match(/[\u2160-\u216B]/);
  return romanMatch ? {
    season: romanMatch[0].codePointAt(0) - 8544 + 1,
    baseTitle: titleWithoutYear.replace(romanMatch[0], "").trim(),
    fullTitle: titleWithoutYear
  } : { season: null, baseTitle: titleWithoutYear, fullTitle: titleWithoutYear };
}
__name(extractSeasonNumberFromAnimeTitle, "extractSeasonNumberFromAnimeTitle");
function extractEpisodeNumberFromTitle(episodeTitle, ordinalOnly = false) {
  if (!episodeTitle) return null;
  ordinalOnly && (episodeTitle = episodeTitle.replace(/(?<!\d)(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])(?!\d)/g, " "));
  let chineseMatch = episodeTitle.match(ordinalOnly ? /第\s*(\d+)\s*[集话回期]/ : /第(\d+)[集话回]/);
  if (chineseMatch)
    return parseInt(chineseMatch[1], 10);
  let epMatch = episodeTitle.match(/[Ee][Pp]?(\d+)/);
  if (epMatch)
    return parseInt(epMatch[1], 10);
  let numberMatch = episodeTitle.match(/(?:^|[\s._-])(?<!\d[._-])(\d+)(?:\s|$)/);
  return numberMatch ? parseInt(numberMatch[1], 10) : null;
}
__name(extractEpisodeNumberFromTitle, "extractEpisodeNumberFromTitle");
function normalizeSegment(segment) {
  let seasonMatch = segment.match(/^S(\d+)$/i);
  if (seasonMatch) return `S${String(parseInt(seasonMatch[1])).padStart(2, "0")}`;
  let episodeMatch = segment.match(/^E(\d+)$/i);
  return episodeMatch ? `E${String(parseInt(episodeMatch[1])).padStart(2, "0")}` : segment;
}
__name(normalizeSegment, "normalizeSegment");
function parseOffsetRules(env) {
  return !env || typeof env != "string" ? [] : env.split(",").map((entry) => {
    let trimmed = entry.trim(), colonIdx = trimmed.lastIndexOf(":");
    if (colonIdx === -1) return null;
    let rawPath = trimmed.substring(0, colonIdx), offsetStr = trimmed.substring(colonIdx + 1);
    if (!rawPath || offsetStr === "") return null;
    let offset = parseFloat(offsetStr);
    if (!Number.isFinite(offset)) return null;
    let usePercent = false, normalizedPath = rawPath.trim();
    normalizedPath.endsWith("%") && (usePercent = true, normalizedPath = normalizedPath.slice(0, -1).trim());
    let atIdx = normalizedPath.lastIndexOf("@"), pathPart, sources, all;
    if (atIdx !== -1) {
      pathPart = normalizedPath.substring(0, atIdx);
      let sourcePart = normalizedPath.substring(atIdx + 1).trim().toLowerCase();
      if (sourcePart === "all" || sourcePart === "*")
        sources = null, all = true;
      else if (sources = sourcePart.split("&").map((s) => s.trim()).filter(Boolean), all = false, sources.length === 0) return null;
    } else
      pathPart = normalizedPath, sources = null, all = false;
    let seMatch = pathPart.match(/^(.*?)\/([SE]\d+)(?:\/([SE]\d+))?$/i), anime = seMatch ? seMatch[1].trim() : pathPart.trim();
    if (!anime) return null;
    let season = seMatch ? normalizeSegment(seMatch[2]) : null, episode = seMatch && seMatch[3] ? normalizeSegment(seMatch[3]) : null;
    return { anime, season, episode, sources, all, offset, usePercent, raw: trimmed };
  }).filter(Boolean);
}
__name(parseOffsetRules, "parseOffsetRules");
var NON_RULE_TITLE_CHARACTERS = (() => {
  try {
    return new RegExp("[^\\p{L}\\p{N}]", "gu");
  } catch {
    return /[^0-9A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u052F\u05D0-\u05EA\u05EF-\u05F2\u0620-\u063F\u0640-\u064A\u0660-\u0669\u0671-\u06D3\u06D5\u06EE-\u06FC\u06FF\u1100-\u11FF\u3005-\u3007\u3031-\u3035\u3038-\u303B\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uD7B0-\uD7FF\uF900-\uFAFF]/g;
  }
})();
function normalizeRuleTitle(value) {
  return String(value || "").normalize("NFKC").replace(NON_RULE_TITLE_CHARACTERS, "").toLowerCase();
}
__name(normalizeRuleTitle, "normalizeRuleTitle");
function parseEpisodeSide(value, { allowPlatform = false, allowSeasonZero = false } = {}) {
  let text = String(value || "").trim(), platform = "";
  if (allowPlatform) {
    let platformMatch = text.match(/\s+@([a-zA-Z0-9_-]+)\s*$/);
    platformMatch && (platform = platformMatch[1].toLowerCase(), text = text.slice(0, platformMatch.index).trim());
  }
  let match = text.match(/^(.+?)\s+S(\d+)E(\d+)(?:~E?(\d+))?\s*$/i);
  if (!match) return null;
  let title = match[1].trim(), season = Number(match[2]), startEpisode = Number(match[3]), endEpisode = match[4] === void 0 ? null : Number(match[4]);
  return !title || season < (allowSeasonZero ? 0 : 1) || startEpisode < 1 || endEpisode !== null && endEpisode < startEpisode ? null : { title, season, startEpisode, endEpisode, platform };
}
__name(parseEpisodeSide, "parseEpisodeSide");
function parseTargetTitle(value) {
  let displayTitle = String(value || "").trim(), yearMatch = displayTitle.match(/[（(]((?:19|20)\d{2})[)）]/), typeMatches = [...displayTitle.matchAll(/【([^】]+)】/g)], mediaType = typeMatches.length > 0 ? typeMatches[typeMatches.length - 1][1].trim() : "";
  return {
    title: displayTitle.replace(/[（(](?:19|20)\d{2}[)）]/g, "").replace(/【[^】]+】/g, "").trim(),
    displayTitle,
    year: yearMatch ? Number(yearMatch[1]) : null,
    mediaType
  };
}
__name(parseTargetTitle, "parseTargetTitle");
function parseAutoMatchMappingRules(value, allowedPlatforms = []) {
  let rules = [], warnings = [], allowed = new Set((allowedPlatforms || []).map((item) => String(item).toLowerCase()));
  for (let [index, rawRule] of String(value || "").split(";").entries()) {
    let text = rawRule.trim();
    if (!text) continue;
    let arrowIndex = text.indexOf("->");
    if (arrowIndex === -1 || text.indexOf("->", arrowIndex + 2) !== -1) {
      warnings.push(`规则 ${index + 1} 缺少唯一的 -> 分隔符: ${text}`);
      continue;
    }
    let source = parseEpisodeSide(text.slice(0, arrowIndex), { allowSeasonZero: true }), targetSide = parseEpisodeSide(text.slice(arrowIndex + 2), { allowPlatform: true });
    if (!source || !targetSide) {
      warnings.push(`规则 ${index + 1} 的季集格式无效: ${text}`);
      continue;
    }
    let bounded = source.endEpisode !== null;
    if (bounded !== (targetSide.endEpisode !== null)) {
      warnings.push(`规则 ${index + 1} 的源和目标必须同时声明范围: ${text}`);
      continue;
    }
    if (bounded && source.endEpisode - source.startEpisode !== targetSide.endEpisode - targetSide.startEpisode) {
      warnings.push(`规则 ${index + 1} 的源和目标范围长度不一致: ${text}`);
      continue;
    }
    if (targetSide.platform && allowed.size > 0 && !allowed.has(targetSide.platform)) {
      warnings.push(`规则 ${index + 1} 使用了不支持的平台 ${targetSide.platform}: ${text}`);
      continue;
    }
    let targetTitle = parseTargetTitle(targetSide.title);
    if (!targetTitle.title) {
      warnings.push(`规则 ${index + 1} 的目标标题为空: ${text}`);
      continue;
    }
    rules.push({
      order: index,
      raw: text,
      bounded,
      sourceTitle: source.title,
      sourceTitleKey: normalizeRuleTitle(source.title),
      sourceSeason: source.season,
      sourceStartEpisode: source.startEpisode,
      sourceEndEpisode: source.endEpisode,
      targetTitle: targetTitle.title,
      targetDisplayTitle: targetTitle.displayTitle,
      targetYear: targetTitle.year,
      targetType: targetTitle.mediaType,
      targetSeason: targetSide.season,
      targetStartEpisode: targetSide.startEpisode,
      targetEndEpisode: targetSide.endEpisode,
      targetPlatform: targetSide.platform
    });
  }
  return { rules, warnings };
}
__name(parseAutoMatchMappingRules, "parseAutoMatchMappingRules");
var _Envs = (_e = class {
  /**
   * 获取环境变量
   * @param {string} key 环境变量的键
   * @param {any} defaultValue 默认值
   * @param {'string' | 'number' | 'boolean'} type 类型
   * @param {boolean} [encrypt] 是否按加密变量读取，其值按掩码写入预览集合
   * @returns {any} 转换后的值
   */
  static get(key, defaultValue, type = "string", encrypt = false) {
    if (encrypt && _e.sensitiveKeys.add(key), type === "string" && _e.RAW_ENV_KEYS.has(key))
      return this.getRawEnv(key, defaultValue, encrypt);
    let value;
    typeof this.env < "u" && this.env[key] ? (value = this.env[key], this.originalEnvVars.set(key, value)) : typeof process < "u" && process.env?.[key] ? (value = process.env[key], this.originalEnvVars.set(key, value)) : (value = defaultValue, this.originalEnvVars.set(key, ""));
    let parsedValue;
    switch (type) {
      case "number":
        if (parsedValue = Number(value), isNaN(parsedValue))
          throw new Error(`Environment variable ${key} must be a valid number`);
        break;
      case "boolean":
        parsedValue = value === true || value === "true" || value === 1 || value === "1";
        break;
      case "string":
      default:
        parsedValue = String(value);
        break;
    }
    let finalValue = encrypt ? this.encryptStr(parsedValue) : parsedValue;
    return this.accessedEnvVars.set(key, finalValue), parsedValue;
  }
  /**
   * 设置环境变量
   * @param {string} key 环境变量的键
   * @param {any} value 值
   */
  static set(key, value) {
    typeof process < "u" && (process.env[key] = String(value)), this.accessedEnvVars.set(key, value);
  }
  /**
   * 基础加密函数 - 将字符串转换为星号
   * @param {string} str 输入字符串
   * @returns {string} 星号字符串
   */
  static encryptStr(str) {
    return "*".repeat(str.length);
  }
  /**
   * 解析 .env 原始内容：跳过整行 # 注释、保留行内 #，并剥除整体双引号包裹（与 node-handler 引号写入一致）。
   * @param {string} text .env 文件原始内容
   * @returns {Object} 键值映射
   */
  static parseRawEnvText(text) {
    let result = {};
    if (typeof text != "string") return result;
    let lines = text.split(/\r?\n/);
    for (let line of lines) {
      let trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      let eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      let key = trimmed.slice(0, eq).trim();
      if (!key) continue;
      let value = trimmed.slice(eq + 1).trim();
      if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
        let parsed = null;
        try {
          parsed = JSON.parse(value);
        } catch {
          parsed = null;
        }
        value = typeof parsed == "string" && parsed.includes(`
`) ? parsed : value.slice(1, -1);
      }
      result[key] = value;
    }
    return result;
  }
  /**
   * 读取文本类变量，绕过 dotenv 截断保留 #：系统环境变量 > .env 原始值 > 默认值；非 Node 部署退化为普通取值。
   * @param {string} key 环境变量键
   * @param {string} defaultValue 默认值
   * @param {boolean} encrypt 是否按掩码写入预览集合
   * @returns {string} 原始值（含 #）
   */
  static getRawEnv(key, defaultValue = "", encrypt = false) {
    let finalize = /* @__PURE__ */ __name((v) => (this.originalEnvVars.set(key, v), this.accessedEnvVars.set(key, encrypt ? this.encryptStr(v) : v), v), "finalize");
    return _e.systemEnvBackup ? Object.prototype.hasOwnProperty.call(_e.systemEnvBackup, key) ? finalize(_e.systemEnvBackup[key]) : _e.rawEnvValues && Object.prototype.hasOwnProperty.call(_e.rawEnvValues, key) ? finalize(_e.rawEnvValues[key]) : typeof process < "u" && process.env?.[key] ? finalize(process.env[key]) : finalize(defaultValue) : this.env && this.env[key] ? finalize(this.env[key]) : typeof process < "u" && process.env?.[key] ? finalize(process.env[key]) : finalize(defaultValue);
  }
  /**
   * 解析 VOD 服务器配置
   * @returns {Array} 服务器列表
   */
  static resolveVodServers() {
    let vodServersConfig = this.get("VOD_SERVERS", "", "string", true);
    return !vodServersConfig || vodServersConfig.trim() === "" ? [] : vodServersConfig.split(",").map((s) => s.trim()).filter((s) => s.length > 0).map((item, index) => {
      if (item.includes("@")) {
        let [name, url] = item.split("@").map((s) => s.trim());
        return { name: name || `vod-${index + 1}`, url };
      }
      return { name: `vod-${index + 1}`, url: item };
    }).filter((server) => server.url && server.url.length > 0);
  }
  /**
   * 解析源排序
   * @returns {Array} 源排序数组
   */
  static resolveSourceOrder() {
    let orderArr = this.get("SOURCE_ORDER", "douban,360,renren,hanjutv", "string").split(",").map((s) => s.trim()).filter((s) => this.ALLOWED_SOURCES.includes(s));
    return this.accessedEnvVars.set("SOURCE_ORDER", orderArr), orderArr.length > 0 ? orderArr : ["douban", "360", "renren", "hanjutv"];
  }
  /**
   * 解析平台排序
   * 支持单个平台或通过&连接的组合平台（如 bilibili1&dandan）
   * @returns {Array} 平台排序数组
   */
  static resolvePlatformOrder() {
    let orderArr = this.get("PLATFORM_ORDER", "", "string").split(",").map((item) => normalizePlatformGroup(item, this.ALLOWED_PLATFORMS)).filter(Boolean);
    return this.accessedEnvVars.set("PLATFORM_ORDER", orderArr), orderArr.length > 0 ? [...orderArr, null] : [null];
  }
  /**
   * 解析源合并配置
   * 从环境变量 MERGE_SOURCE_PAIRS 获取配置
   * 支持使用分号或逗号分隔多组配置
   * 支持一主多从配置，第一个为主源，后续为副源
   * 允许单源配置（用于保留特定源的原始结果，不被合并消耗）
   * 格式示例: dandan&bahamut&animeko,renren&hanjutv,renren
   * @returns {Array} 合并配置数组 [{primary: 'dandan', secondaries: ['bahamut', 'animeko']}, {primary: 'renren', secondaries: ['hanjutv']}, {primary: 'renren', secondaries: []}]
   */
  static resolveMergeSourcePairs() {
    let config = this.get("MERGE_SOURCE_PAIRS", "", "string");
    return config ? config.split(/[,;]/).map((group) => {
      if (!group) return null;
      let parts = group.split("&").map((s) => s.trim()).filter((s) => s);
      if (parts.length < 1) return null;
      let primary = parts[0], secondaries = parts.slice(1);
      if (!this.MERGE_ALLOWED_SOURCES.includes(primary)) return null;
      let validSecondaries = secondaries.filter(
        (sec) => sec !== primary && this.MERGE_ALLOWED_SOURCES.includes(sec)
      );
      return { primary, secondaries: validSecondaries };
    }).filter(Boolean) : [];
  }
  /**
   * 解析合并映射表
   * 用于解析用户自定义的剧集/季度级别合并与乱序重排规则，以及阻断特定合并。
   * 支持从全局强制合并到精确单集的路由干预，解决跨源集数错位问题。
   * 格式: 
   * 合并: 副源实体 -> 主源实体 | 路由规则
   * 阻断: 副源实体 × 主源实体
   * @returns {Array} 解析后的规则对象列表
   */
  static resolveCustomMergeRules() {
    let raw = this.get("CUSTOM_MERGE_RULES", "", "string").trim();
    if (!raw) return [];
    let rules = [], ruleStrs = raw.split(";");
    for (let rStr of ruleStrs)
      if (rStr.trim())
        try {
          let parts = rStr.split("|"), entities = parts[0], routesStr = parts[1] || "", secStr, primStr, action = "merge";
          if (entities.includes("->"))
            [secStr, primStr] = entities.split("->").map((s) => s.trim());
          else if (entities.includes("×"))
            [secStr, primStr] = entities.split("×").map((s) => s.trim()), action = "block";
          else
            continue;
          if (!secStr || !primStr) continue;
          let parseEntity = /* @__PURE__ */ __name((str) => {
            let match = str.match(/^(.+?)(?:\/S(\d+))?@([a-zA-Z0-9_&]+)$/i);
            return match ? {
              title: match[1].trim(),
              season: match[2] ? parseInt(match[2], 10) : null,
              source: match[3].toLowerCase()
            } : null;
          }, "parseEntity"), secEntity = parseEntity(secStr), primEntity = parseEntity(primStr);
          if (!secEntity || !primEntity) continue;
          let routes = [], hasRoutes = false;
          if (action === "merge" && routesStr.trim()) {
            hasRoutes = true;
            let routeParts = routesStr.split(",");
            for (let rp of routeParts) {
              if (!rp.trim()) continue;
              let [sPart, pPart] = rp.split(">").map((s) => s.trim());
              if (!sPart || !pPart) continue;
              let parseRange = /* @__PURE__ */ __name((r) => {
                let match = r.match(/^E(\d+)(?:~E(\d+))?$/i);
                return match ? {
                  start: parseInt(match[1], 10),
                  end: match[2] ? parseInt(match[2], 10) : parseInt(match[1], 10)
                } : null;
              }, "parseRange"), sRange = parseRange(sPart), pRange = parseRange(pPart);
              sRange && pRange && routes.push({ sec: sRange, prim: pRange });
            }
          }
          rules.push({ action, secondary: secEntity, primary: primEntity, routes, hasRoutes });
        } catch (e) {
          console.warn(`[Envs] 解析合并映射表规则失败: ${rStr}`, e);
        }
    return rules;
  }
  /**
   * 解析剧集标题过滤正则
   * @description 过滤非正片内容，同时内置白名单防止误杀正片
   * @returns {RegExp} 过滤正则表达式
   */
  static resolveEpisodeTitleFilter() {
    let defaultFilter = (
      // [1] 基础物料与口语词防御，保护: 企划书, 预告犯, 被抢先了, 抢先一步, 化学反应, 一直拍, 单纯享
      "(特别|惊喜|纳凉)?企划(?!(书|案|部))|合伙人手记|超前(营业|vlog)?|速览|vlog|(?<!(Chain|Chemical|Nuclear|连锁|化学|核|生化|生理|应激))reaction|(?<!(单))纯享|加更(版|篇)?|抢先(看|版|集|篇)?|(?<!(被|争|谁))抢[先鲜](?!(一步|手|攻|了|告|言|机|话))|抢鲜|预告(?!(函|信|书|犯))|(?<!(死亡|恐怖|灵异|怪谈))花絮(独家)?|(?<!(一|直))直拍|(制作|拍摄|幕后|花絮|未播|独家|演员|导演|主创|杀青|探班|收官|开播|先导|彩蛋|NG|回顾|高光|个人|主创)特辑|(?<!(行动|计划|游戏|任务|危机|神秘|黄金))彩蛋|(?<!(嫌疑人|证人|家属|律师|警方|凶手|死者))专访|(?<!(证人))采访(?!(吸血鬼|鬼))|(正式|角色|先导|概念|首曝|定档|剧情|动画|宣传|主题曲|印象)[\\s\\.]*[PpＰｐ][VvＶｖ]|(?<!(鸦|雪|纸|相|照|图|名|大))片花|(?<!(退居|回归|走向|转战|隐身|藏身|的))幕后(?!(主谋|主使|黑手|真凶|玩家|老板|金主|英雄|功臣|推手|大佬|操纵|交易|策划|博弈|BOSS|真相))(故事|花絮|独家)?|衍生(?!(品|物|兽))|番外(?!(地|人))|直播(陪看|回顾)|未播(片段)?|会员(专享|加长|尊享|专属|版)?|(?<!(提取|吸收|生命|魔法|修护|美白))精华|看点|速看|解读(?!.*(密文|密码|密电|电报|档案|书信|遗书|碑文|代码|信号|暗号|讯息|谜题|人心|唇语|真相|谜团|梦境))|(?<!(案情|人生|死前|历史|世纪))回顾|影评|解说|(?<!(更|会|能|来|的|比|适合|擅长|比起))吐槽(?!.*(艺人|役|大会|担当))|(?<!(年终|季度|库存|资产|物资|财务|收获|战利))盘点|拍摄花絮|制作花絮|幕后花絮|未播花絮|独家花絮|花絮特辑|先导预告|终极预告|正式预告|官方预告|彩蛋片段|删减片段|未播片段|番外彩蛋|精彩片段|精彩看点|精彩集锦|看点解析|看点预告|NG镜头|NG花絮|番外篇|番外特辑|制作特辑|拍摄特辑|幕后特辑|导演特辑|演员特辑|片尾曲|(?<!(生命|生活|情感|爱情|一段|小|意外))插曲|高光回顾|背景音乐|OST|音乐MV|歌曲MV|前季回顾|剧情回顾|往期回顾|内容总结|剧情盘点|精选合集|剪辑合集|混剪视频|独家专访|演员访谈|导演访谈|主创访谈|媒体采访|发布会采访|陪看(记)?|试看版|短剧|精编|(?<!(Love|Disney|One|C|Note|S\\d+|\\+|&|\\s))Plus|独家版|(?<!(导演|加长|周年))特别版(?!(图|画))|短片|(?<!(新闻|紧急|临时|召开|破坏|大闹|澄清|道歉|新品|产品|事故))发布会|解忧局|走心局|火锅局|巅峰时刻|坞里都知道|福持目标坞民|福利(?!(院|会|主义|课))篇|(福利|加更|番外|彩蛋|衍生|特别|收官|游戏|整蛊|日常)篇|独家(?!(记忆|试爱|报道|秘方|占有|宠爱|恩宠))|.{2,}(?<!(市|分|警|总|省|卫|药|政|监|结|大|开|破|布|僵|困|骗|赌|胜|败|定|乱|危|迷|谜|入|搅|设|中|残|平|和|终|变|对|安|做|书|画|察|务|案|通|信|育|商|象|源|业|冰|邮))局(?!(长|座|势|面|部|内|外|中|限|促|气))|(?<!(重症|隔离|实验|心理|审讯|单向|术后))观察室|上班那点事儿|周top|赛段|VLOG|(?<!(大案|要案|刑侦|侦查|破案|档案|风云|历史|战争|探案|自然|人文|科学|医学|地理|宇宙|赛事|世界杯|奥运))全纪录|开播|先导|总宣|展演|集锦|旅行日记|精彩分享|剧情揭秘(?!(者|人))|(?:^|】\\s*|\\]\\s*)(?:[SC]|SP|OP|ED|PV)\\d+(?:[\\s:：\\.\\-]|$)"
    ), keywords = this.get("EPISODE_TITLE_FILTER", "", "string", false).trim() || defaultFilter;
    this.accessedEnvVars.set("EPISODE_TITLE_FILTER", keywords);
    try {
      return new RegExp(`^(.*?)(?:${keywords})(.*?)$`, "i");
    } catch {
      return console.warn("Invalid EPISODE_TITLE_FILTER format, using default."), new RegExp(`^(.*?)(?:${defaultFilter})(.*?)$`, "i");
    }
  }
  /**
   * 解析 IP 黑名单列表
   * @description 支持逗号/分号/换行分隔，支持 /regex/ 或 /regex/i 的正则格式，支持 IPv4/IPv6 CIDR（如 127.0.0.0/24、2001:db8::/64）
   * @returns {Array} IP 黑名单规则列表
   */
  static resolveIpBlacklist() {
    let rawList = this.get("IP_BLACKLIST", "", "string", true).trim();
    if (!rawList)
      return [];
    let entries = rawList.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean), rules = [];
    for (let entry of entries)
      try {
        if (entry.startsWith("/") && entry.lastIndexOf("/") > 0) {
          let lastSlashIndex = entry.lastIndexOf("/"), pattern = entry.slice(1, lastSlashIndex), flags = entry.slice(lastSlashIndex + 1);
          rules.push({ type: "regex", value: new RegExp(pattern, flags) });
          continue;
        }
        if (entry.includes("/")) {
          let [ip, prefix] = entry.split("/").map((s) => s.trim()), prefixNum = Number(prefix), isIpv4 = this.isValidIpv4(ip), isIpv6 = this.isValidIpv6(ip);
          if (Number.isInteger(prefixNum)) {
            if (isIpv4 && prefixNum >= 0 && prefixNum <= 32) {
              rules.push({ type: "cidr", ip, prefix: prefixNum });
              continue;
            }
            if (isIpv6 && prefixNum >= 0 && prefixNum <= 128) {
              rules.push({ type: "cidr", ip, prefix: prefixNum });
              continue;
            }
          }
        }
        if (this.isValidIpv4(entry) || this.isValidIpv6(entry)) {
          rules.push({ type: "exact", value: entry });
          continue;
        }
        let escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        rules.push({ type: "regex", value: new RegExp(`^${escaped}$`) });
      } catch {
        console.warn(`Invalid IP_BLACKLIST entry: ${entry}, skipped.`);
      }
    return rules;
  }
  /**
   * 校验 IPv4 地址合法性
   * @param {string} ip IPv4 地址
   * @returns {boolean}
   */
  static isValidIpv4(ip) {
    if (!ip || typeof ip != "string") return false;
    let parts = ip.split(".");
    return parts.length !== 4 ? false : parts.every((part) => {
      if (!/^(\d{1,3})$/.test(part)) return false;
      let num = Number(part);
      return num >= 0 && num <= 255;
    });
  }
  /**
   * 校验 IPv6 地址合法性（支持 :: 缩写与 IPv4 映射）
   * @param {string} ip IPv6 地址
   * @returns {boolean}
   */
  static isValidIpv6(ip) {
    if (!ip || typeof ip != "string") return false;
    let normalized = ip.trim();
    if (!normalized.includes(":")) return false;
    let [left, right] = normalized.split("::");
    if (normalized.split("::").length > 2) return false;
    let leftParts = left ? left.split(":").filter(Boolean) : [], rightParts = right ? right.split(":").filter(Boolean) : [], expandIpv4Part = /* @__PURE__ */ __name((parts) => {
      if (parts.length === 0) return parts;
      let last = parts[parts.length - 1];
      if (!last.includes(".")) return parts;
      if (!this.isValidIpv4(last)) return null;
      let nums = last.split(".").map((n) => Number(n)), high = (nums[0] << 8 | nums[1]).toString(16), low = (nums[2] << 8 | nums[3]).toString(16);
      return [...parts.slice(0, -1), high, low];
    }, "expandIpv4Part"), leftExpanded = expandIpv4Part(leftParts);
    if (!leftExpanded || (rightParts = expandIpv4Part(rightParts), !rightParts) || leftExpanded.length + rightParts.length > 8) return false;
    let isValidGroup = /* @__PURE__ */ __name((part) => /^[0-9a-fA-F]{1,4}$/.test(part), "isValidGroup");
    return !(!leftExpanded.every(isValidGroup) || !rightParts.every(isValidGroup));
  }
  /**
   * 解析剧名过滤正则
   * @description 用于控制剧名过滤规则，没有默认值
   * @returns {RegExp|null} 过滤正则表达式或null
   */
  static resolveAnimeTitleFilter() {
    let filterStr = this.get("ANIME_TITLE_FILTER", "", "string", false).trim();
    if (!filterStr)
      return this.accessedEnvVars.set("ANIME_TITLE_FILTER", ""), null;
    this.accessedEnvVars.set("ANIME_TITLE_FILTER", filterStr);
    try {
      return new RegExp(`^(.*?)(?:${filterStr})(.*?)$`, "i");
    } catch {
      return console.warn("Invalid ANIME_TITLE_FILTER format, returning null."), null;
    }
  }
  /**
   * 解析剧名杂音清理规则
   * 移除搜索关键词和源标题中的画质/配音/版本等杂音词。
   * 支持完全自定义的正则表达式，默认为同时匹配中英文括号的常用杂音词。
   * 未设置时使用默认规则，设为空值可禁用。
   * @returns {RegExp|null} 全局正则，显式设为空时返回 null（禁用）
   */
  static resolveTitleNoiseFilter() {
    let defaultPattern = String.raw`[（(\[［](?:臻彩|真彩|高清|标清|超清|无修|未删减|完整版|中字|字幕|助听|国配|中配|日配|粤配|港配|台配(?:版)?|台语|普通话|国语(?:版|配音)?|粤语(?:版|配音)?|日语(?:版|配音)|英语版|原声|原版)[\])）］]`, raw = this.get("TITLE_NOISE_FILTER", "", "string").trim(), hasKey = this.env && "TITLE_NOISE_FILTER" in this.env || typeof process < "u" && "TITLE_NOISE_FILTER" in process.env;
    if (raw)
      this.accessedEnvVars.set("TITLE_NOISE_FILTER", raw);
    else {
      if (hasKey)
        return this.accessedEnvVars.set("TITLE_NOISE_FILTER", ""), null;
      this.accessedEnvVars.set("TITLE_NOISE_FILTER", defaultPattern);
    }
    try {
      return new RegExp(raw || defaultPattern, "gi");
    } catch {
      console.warn("Invalid TITLE_NOISE_FILTER regex, using default.");
      try {
        return new RegExp(defaultPattern, "gi");
      } catch {
        return null;
      }
    }
  }
  /**
   * 获取记录的原始环境变量 JSON
   * @returns {Map<any, any>} JSON 字符串
   */
  static getOriginalEnvVars() {
    return this.originalEnvVars;
  }
  /**
   * 解析剧名映射表
   * @returns {Map} 剧名映射表
   */
  static resolveTitleMappingTable(key = "TITLE_MAPPING_TABLE", normalizeKey = (value) => value, normalizeValue = (value) => value) {
    let mappingStr = this.get(key, "", "string").trim(), mappingTable = /* @__PURE__ */ new Map();
    if (!mappingStr)
      return mappingTable;
    let pairs = mappingStr.split(";");
    for (let pair of pairs) {
      let arrow = pair.indexOf("->");
      if (arrow < 0) continue;
      let original = normalizeKey(pair.slice(0, arrow).trim()), mapped = normalizeValue(pair.slice(arrow + 2).trim());
      original && mapped && mappingTable.set(original, mapped);
    }
    return mappingTable;
  }
  static resolveAutoMatchMappingTable() {
    let mappingStr = this.get("AUTO_MATCH_MAPPING_TABLE", "", "string").trim(), { rules, warnings } = parseAutoMatchMappingRules(mappingStr, this.ALLOWED_PLATFORMS);
    return warnings.forEach((message) => console.warn(`[auto-match-mapping] ${message}`)), rules;
  }
  /**
   * 获取记录的环境变量 JSON
   * @returns {Map<any, any>} JSON 字符串
   */
  static getAccessedEnvVars() {
    return this.accessedEnvVars;
  }
  /**
   * 初始化环境变量
   * @param {Object} env 环境对象
   * @param {string} deployPlatform 部署平台
   * @returns {Object} 配置对象
   */
  static load(env = {}) {
    this.env = env;
    let configuredAiMatchPrompt = this.get("AI_MATCH_PROMPT", this.DEFAULT_AI_MATCH_PROMPT, "string"), mergeSourcePairs = this.resolveMergeSourcePairs(), platformOrderArr = this.resolvePlatformOrder(), platformOptions = [...new Set([
      ...this.ALLOWED_PLATFORMS,
      ...mergeSourcePairs.map(({ primary, secondaries }) => normalizePlatformGroup([primary, ...secondaries].join("&"), this.ALLOWED_PLATFORMS)),
      ...platformOrderArr.filter(Boolean)
    ].filter(Boolean))], envVarConfig = {
      // API配置
      TOKEN: { category: "api", type: "text", description: "API访问令牌", accessor: "token", sensitive: true },
      ADMIN_TOKEN: { category: "api", type: "text", description: "系统管理访问令牌", accessor: "adminToken", sensitive: true },
      FAVORITE_REQUIRE_ADMIN: { category: "api", type: "boolean", description: "收藏写入和管理接口是否必须使用 ADMIN_TOKEN，默认关闭；收藏列表始终可公开读取", accessor: "favoriteRequireAdmin" },
      LOCAL_DANMU_NOT_REQUIRE_ADMIN: { category: "api", type: "boolean", description: "本地弹幕上传和删除是否无需 ADMIN 权限，默认 false；开启后允许普通 TOKEN 用户上传和删除，ADMIN_TOKEN 始终允许；普通 TOKEN 用户可查看已导入列表", accessor: "localDanmuNotRequireAdmin" },
      RATE_LIMIT_MAX_REQUESTS: { category: "api", type: "number", description: "限流配置：1分钟内最大请求次数，0表示不限流，默认3", min: 0, max: 50, accessor: "rateLimitMaxRequests" },
      // 源配置
      SOURCE_ORDER: { category: "source", type: "multi-select", options: this.ALLOWED_SOURCES, description: "源排序配置，默认douban,360,renren,hanjutv；添加 local 可搜索已上传的本地弹幕，按配置顺序排列搜索结果", accessor: "sourceOrderArr" },
      MERGE_SOURCE_PAIRS: { category: "source", type: "multi-select", options: this.MERGE_ALLOWED_SOURCES, description: `源合并配置，配置后将对应源合并同时一起获取弹幕返回，允许多组，允许多源，允许填单源表示保留原结果，一组中第一个为主源其余为副源，副源往主源合并，主源如果没有结果会轮替下一个作为主源。
格式：源1&源2&源3 ，多组用逗号分隔。
示例：dandan&bahamut&animeko,renren&hanjutv,renren`, accessor: "mergeSourcePairs" },
      CUSTOM_MERGE_RULES: { category: "source", type: "text", sources: this.MERGE_ALLOWED_SOURCES, description: `合并映射表，用于自定义源合并行为。
格式1(合并)：副源剧名/S季数@来源 -> 主源剧名/S季数@来源 | E副源集数>E主源集数
格式2(阻断)：副源剧名/S季数@来源 × 主源剧名/S季数@来源
说明：[/S季数] 与 [|路由规则] 为可选项，留空则交由程序判断。多个规则用分号隔开，多段路由用逗号分隔。
示例：
1. 常规合并：天气之子@bilibili -> 天气之子@dandan
2. 多集路由：我推的孩子/S01@bahamut -> 我推的孩子/S03@dandan | E25~E35>E25~E35
3. 阻断合并：辉夜大小姐想让我告白？～天才们的恋爱头脑战～(2020)@bilibili × 辉夜大小姐想让我告白～天才们的恋爱头脑战～ OVA(2021)【OVA】@dandan`, accessor: "customMergeRules" },
      OTHER_SERVER: { category: "source", type: "text", description: "第三方弹幕服务器，默认https://api.danmu.icu", accessor: "otherServer", sensitive: true },
      CUSTOM_SOURCE_API_URL: { category: "source", type: "text", description: "自定义弹幕源API地址，默认为空，配置后还需在SOURCE_ORDER添加custom源", accessor: "customSourceApiUrl", sensitive: true },
      VOD_SERVERS: { category: "source", type: "text", description: "VOD站点配置，格式：名称@URL,名称@URL，默认为空；未配置时跳过 VOD，不发送请求", accessor: "vodServers", sensitive: true },
      VOD_RETURN_MODE: { category: "source", type: "select", options: ["all", "fastest"], description: "VOD返回模式：all（所有站点）或 fastest（最快的站点），默认fastest", accessor: "vodReturnMode" },
      VOD_REQUEST_TIMEOUT: { category: "source", type: "number", description: "VOD请求超时时间，默认10000", min: 5e3, max: 3e4, accessor: "vodRequestTimeout" },
      BILIBILI_COOKIE: { category: "source", type: "text", description: "B站Cookie", accessor: "bilibliCookie", sensitive: true },
      DOUBAN_COOKIE: { category: "source", type: "text", description: "豆瓣Cookie", accessor: "doubanCookie", sensitive: true },
      YOUKU_CONCURRENCY: { category: "source", type: "number", description: "优酷并发配置，默认8", min: 1, max: 16, accessor: "youkuConcurrency" },
      TENCENT_CONCURRENCY: { category: "source", type: "number", description: "腾讯弹幕分片并发配置，默认100", min: 1, max: 200, accessor: "tencentConcurrency" },
      IQIYI_CONCURRENCY: { category: "source", type: "number", description: "爱奇艺弹幕分片并发配置，默认100", min: 1, max: 200, accessor: "iqiyiConcurrency" },
      DANDANPLAY_ACCOUNT: { category: "source", type: "text", description: `弹弹play账号（dandan 源使用）。
与密码同时填写后开启 NipaPlay 中转弹弹play辅助服务，使用 NipaPlay 获取弹幕与兜底，解决默认服务端无弹幕与更新缓慢的问题，并开启弹弹聚合弹幕实时拉取功能
（实时拉取注意：需先开启对应源；指向的平台视频若已下架将无法获取；含巴哈姆特平台时需确保能够连通巴哈）。`, accessor: "dandanplayAccount", sensitive: true },
      DANDANPLAY_PASSWORD: { category: "source", type: "text", description: `弹弹play密码（dandan 源使用）
与账号同时填写后开启 NipaPlay 中转弹弹play辅助服务。
点击编辑界面的测试连通性按钮可验证账号与 NipaPlay 中转弹弹play服务端是否可用`, accessor: "dandanplayPassword", sensitive: true },
      // 匹配配置：标题过滤规则置于启用开关之前，开关的作用对象是规则
      PLATFORM_ORDER: { category: "match", type: "multi-select", options: this.ALLOWED_PLATFORMS, description: `平台排序配置，可以配置自动匹配时的优选平台。
当配置合并平台的时候，可以指定期望的合并源，
示例：一个结果返回了"dandan&bilibili1&animeko"和"youku"时，
当配置"youku"时返回"youku" 
当配置"dandan&animeko"时返回"dandan&bilibili1&animeko"`, accessor: "platformOrderArr" },
      TITLE_PLATFORM_MAP: { category: "match", type: "map", options: platformOptions, description: "按播放器请求的完整剧名优选来源，格式：剧名->平台;剧名->合并平台。只调整该剧的匹配和来源顺序；未配置的剧保持原样。", accessor: "titlePlatformMap" },
      TITLE_NOISE_FILTER: { category: "match", type: "text", description: "剧名杂音清理规则，按正则表达式清理搜索与匹配阶段的剧名杂音词（如`百花杀（真彩）`→`百花杀`）。\n默认值：[（(\\[［](?:臻彩|真彩|高清|标清|超清|无修|未删减|完整版|中字|字幕|助听|国配|中配|日配|粤配|港配|台配(?:版)?|台语|普通话|国语(?:版|配音)?|粤语(?:版|配音)?|日语(?:版|配音)|英语版|原声|原版)[\\])）］]，中英文圆方括号均匹配。\n设为空值可禁用", accessor: "titleNoiseFilter" },
      ANIME_TITLE_SIMPLIFIED: { category: "match", type: "boolean", description: "搜索的剧名标题自动繁转简", accessor: "animeTitleSimplified" },
      TITLE_TO_CHINESE: { category: "match", type: "boolean", description: "外语标题转换中文开关", accessor: "titleToChinese" },
      TITLE_MAPPING_TABLE: { category: "match", type: "map", description: '本机剧名映射表，用于自动匹配、FongMi、收藏时替换标题进行搜索。精确标题优先；未命中时会忽略标题尾部括号年份再匹配（如“变形金刚3：月黑之时(2011)”可命中“变形金刚3：月黑之时”）。本机规则优先于远程规则。格式：原始标题->映射标题;原始标题->映射标题;...，例如："唐朝诡事录->唐朝诡事录之西行;国色芳华->锦绣芳华"', accessor: "titleMappingTable" },
      TITLE_MAPPING_TABLE_URL: { category: "match", type: "text", description: "远程剧名映射表（默认关闭，填写后启用）。示例：https://raw.githubusercontent.com/xlmc/danmu-mapping/main/Word/2026.txt。本机 TITLE_MAPPING_TABLE 优先；Node/Docker 会缓存到 .cache 并在每天北京时间05:30后台更新；Serverless 冷启动后的首次标题匹配会同步下载，最长约等待5秒，配置本变量即表示接受该延迟。支持 GitHub 文件页、Gist、jsDelivr 和 HTTP/HTTPS TXT 直链；内容格式为每行 原始标题->映射标题，# 或 // 开头为注释", accessor: "titleMappingTableUrl", sensitive: true },
      AUTO_MATCH_MAPPING_TABLE: { category: "match", type: "map", description: `自动匹配映射表，仅作用于 POST /api/v2/match。多个规则使用分号分隔。
开放映射：永生 S05E02 -> 永生 S01E58
有限范围：永生 S05E02~03 -> 永生 S01E58~59
特别篇：灵笼 S00E01~01 -> 灵笼 S01E07~07（源侧支持 S00，目标侧须为 S01+）
指定结果：海贼王 S02E01 -> 航海王(1999)【动漫】 S01E62
指定平台：航海王 S01E01 -> 航海王 S01E01 @qiyi`, accessor: "autoMatchMappingTable" },
      AUTO_MATCH_MAPPING_TABLE_URL: { category: "match", type: "text", description: "远程季集映射表（默认关闭，填写后启用）。本机 AUTO_MATCH_MAPPING_TABLE 优先；支持 GitHub 文件页、Gist、jsDelivr 和 HTTP/HTTPS TXT 直链，内容格式与本机映射表一致，每行可写多条规则，# 或 // 开头为注释。Node/Docker 会缓存到 .cache 并在每天北京时间05:30后台更新；Serverless 首次匹配会后台下载，不阻塞当前请求，后续请求生效。管理员可通过 POST /api/auto-match-mapping/refresh 立即刷新当前实例。", accessor: "autoMatchMappingTableUrl", sensitive: true },
      ANIME_TITLE_FILTER: { category: "match", type: "text", description: "剧名过滤规则", accessor: "animeTitleFilter" },
      EPISODE_TITLE_FILTER: { category: "match", type: "text", description: "剧集标题过滤规则", accessor: "episodeTitleFilter" },
      ENABLE_ANIME_EPISODE_FILTER: { category: "match", type: "boolean", description: "控制手动搜索的时候是否根据ANIME_TITLE_FILTER进行剧名过滤以及根据EPISODE_TITLE_FILTER进行集标题过滤", accessor: "enableAnimeEpisodeFilter" },
      STRICT_TITLE_MATCH: { category: "match", type: "boolean", description: "严格标题匹配模式", accessor: "strictTitleMatch" },
      AI_BASE_URL: { category: "match", type: "text", description: "AI服务基础URL，不填默认为https://api.openai.com/v1", accessor: "aiBaseUrl" },
      AI_MODEL: { category: "match", type: "text", description: "AI模型名称，不填默认为gpt-4o", accessor: "aiModel" },
      AI_API_KEY: { category: "match", type: "text", description: "AI服务API密钥，默认为空，需手动填写", accessor: "aiApiKey", sensitive: true },
      AI_MATCH_PROMPT: { category: "match", type: "text", description: "AI自动匹配提示词模板，不填提供默认提示词，默认提示词请查看README", accessor: "aiMatchPrompt" },
      USE_BANGUMI_DATA: { category: "match", type: "boolean", description: `Bangumi Data 数据辅助开关，默认值：false（关闭），开启后将动画元数据缓存至本地或内存中给源调用，提升动画源的检索速度与匹配精准度并补全特定数据与番剧。
本地和Docker部署使用时请先挂载.cache目录获得最佳体验，云部署使用时会将数据缓存至临时内存中如果体验不佳请关闭。`, accessor: "useBangumiData" },
      // 弹幕配置
      BLOCKED_WORDS: { category: "danmu", type: "text", description: "屏蔽词列表", accessor: "blockedWords" },
      GROUP_MINUTE: { category: "danmu", type: "number", description: "分钟内合并去重（0 表示不按分钟合并，多源组合仍按时点去重），默认1", min: 0, max: 30, accessor: "groupMinute" },
      DANMU_LIMIT: { category: "danmu", type: "number", description: "弹幕数量限制，单位为k，即千：默认 0，表示不限制弹幕数", min: 0, max: 100, accessor: "danmuLimit" },
      DANMU_SIMPLIFIED_TRADITIONAL: { category: "danmu", type: "select", options: ["default", "simplified", "traditional"], description: "弹幕简繁体转换设置：default（默认不转换）、simplified（繁转简）、traditional（简转繁）", accessor: "danmuSimplifiedTraditional" },
      CONVERT_TOP_BOTTOM_TO_SCROLL: { category: "danmu", type: "boolean", description: "顶部/底部弹幕转换为浮动弹幕", accessor: "convertTopBottomToScroll" },
      CONVERT_COLOR: { category: "danmu", type: "select", options: ["default", "white", "color"], description: "弹幕转换颜色配置", accessor: "convertColor" },
      COLOR_POOL: { category: "danmu", type: "text", description: "自定义颜色池（CONVERT_COLOR为color时生效），不配置使用默认颜色池，格式：十进制颜色值逗号分隔", accessor: "colorPool" },
      GRADIENT_CHANCE: { category: "danmu", type: "number", min: 0, max: 100, description: "渐变色弹幕概率（CONVERT_COLOR为color时生效），单位百分比 0-100，默认 0，弹幕按此概率从渐变色带取色（随出现时间平滑流转），0 表示关闭", accessor: "gradientChance" },
      GRADIENT_COLORS: { category: "danmu", type: "text", description: "渐变色带（CONVERT_COLOR为color时生效），可填皮肤名：bilibili(默认)/sweet/cyber/sunset/ocean/mint/rainbow，或十进制颜色值逗号分隔（至少2个）", accessor: "gradientColors" },
      LIKE_SWITCH: { category: "danmu", type: "boolean", description: "弹幕点赞数显示开关，默认开启", accessor: "likeSwitch" },
      DANMU_WATERMARK_TEXT: { category: "danmu", type: "text", description: "弹幕关键词水印。留空表示关闭；非空即启用，建议 2-60 个字符。水印会混入真实弹幕，并在字符间插入零宽字符以降低被固定关键词屏蔽的风险", accessor: "danmuWatermarkText" },
      DANMU_WATERMARK_SECRET: { category: "danmu", type: "text", description: "水印溯源签名密钥，建议至少 16 个字符、优先 32 个以上。仅用于生成和校验资源+分钟级溯源签名，不向客户端返回明文；留空时只显示可见水印，不生成溯源签名", accessor: "danmuWatermarkSecret", sensitive: true },
      DANMU_WATERMARK_INTERVAL: { category: "danmu", type: "number", min: 30, max: 1800, description: "水印注入间隔（秒），默认 300，范围 30-1800；每次会加入少量随机抖动", accessor: "danmuWatermarkInterval" },
      DANMU_OFFSET: { category: "danmu", type: "text", sources: this.ALLOWED_SOURCES, description: "弹幕时间偏移配置，格式：剧名:秒 或 剧名/季:秒 或 剧名/季/集:秒，支持指定来源：剧名@来源:秒 或 剧名/季@来源1&来源2:秒，多条用逗号分隔，正数表示弹幕延后（向右），负数表示弹幕提前（向左）。支持百分比模式：在路径或来源末尾追加 %，如 东方/S03/E02@tencent%:11，按公式 原时间 * (视频时长 + 偏移秒数) / 视频时长 缩放全部弹幕时间。示例：overlord/S01:90,re-zero/S02@bilibili:120,re-zero/S02/E03@dandan&bilibili:10,东方/S03/E02@tencent%:11", accessor: "danmuOffset" },
      HONGGUO_MERGE_ALL_EPISODES: { category: "danmu", type: "boolean", description: "红果短剧合并全集弹幕，默认关闭。启用后保留真实集数，管理页获取全集前会确认并使用分片请求。", accessor: "hongguoMergeAllEpisodes" },
      DANMU_OUTPUT_FORMAT: { category: "danmu", type: "select", options: ["json", "xml", "ass", ...danAnyFormats], description: "弹幕输出格式，默认json", accessor: "danmuOutputFormat" },
      ASS_FONT_NAME: { category: "danmu", type: "combo", options: this.ASS_FONT_PRESETS, description: "ASS 字体，默认 Microsoft YaHei，可从预设选择或输入任意字体名，需播放器系统已安装", accessor: "assFontName" },
      ASS_FONT_SIZE: { category: "danmu", type: "number", min: 12, max: 96, description: "ASS 字号，默认40", accessor: "assFontSize" },
      ASS_BOLD: { category: "danmu", type: "boolean", description: "ASS 粗体开关，默认关闭", accessor: "assBold" },
      ASS_RESOLUTION: { category: "danmu", type: "select", options: ["720p", "1080p", "4k"], description: "ASS 画布分辨率，默认1080p；字号、描边、行距和边距按1080p基准自动等比缩放", accessor: "assResolution" },
      ASS_OUTLINE: { category: "danmu", type: "number", min: 0, max: 10, description: "ASS 字幕描边宽度，默认2，随分辨率等比缩放", accessor: "assOutline" },
      ASS_LINE_GAP: { category: "danmu", type: "number", min: 0, max: 20, description: "ASS 上下轨道间距，默认2，随分辨率等比缩放", accessor: "assLineGap" },
      ASS_SIDE_MARGIN: { category: "danmu", type: "number", min: 0, max: 20, description: "ASS 左右留白，默认2，随分辨率等比缩放", accessor: "assSideMargin" },
      ASS_OPACITY: { category: "danmu", type: "number", min: 0, max: 100, description: "ASS 不透明度百分比，默认100", accessor: "assOpacity" },
      ASS_DISPLAY_AREA: { category: "danmu", type: "number", min: 10, max: 100, description: "ASS 滚动弹幕可用高度百分比，默认40，不影响底部弹幕贴底（底部保留字幕安全边距）", accessor: "assDisplayArea" },
      ASS_SCROLL_DURATION: { category: "danmu", type: "number", min: 1, max: 30, description: "ASS 滚动弹幕时长（秒），默认10", accessor: "assScrollDuration" },
      ASS_STATIC_DURATION: { category: "danmu", type: "number", min: 1, max: 30, description: "ASS 顶部/底部弹幕时长（秒），默认5", accessor: "assStaticDuration" },
      DANMU_PUSH_URL: { category: "danmu", type: "text", description: "弹幕推送地址，示例 http://127.0.0.1:9978/action?do=refresh&type=danmaku&path= ", accessor: "danmuPushUrl", sensitive: true },
      // 缓存配置
      LOCAL_CACHE_ENABLED: { category: "cache", type: "boolean", description: "通用文件缓存开关，默认开启且仍需已有 .cache 目录；关闭后不读取或写入通用文件缓存，包括收藏与定时计划；已配置 Upstash 时仍可持久化。不影响本地弹幕文件、Bangumi Data 或 Redis", accessor: "localCacheEnabled" },
      SEARCH_CACHE_MINUTES: { category: "cache", type: "number", description: "搜索结果缓存时间(分钟)，默认3", min: 1, max: 120, accessor: "searchCacheMinutes" },
      COMMENT_CACHE_MINUTES: { category: "cache", type: "number", description: "弹幕缓存时间(分钟)，默认3", min: 1, max: 120, accessor: "commentCacheMinutes" },
      COMMENT_CACHE_MIN_COUNT: { category: "cache", type: "number", description: "弹幕缓存最少条数，低于该值时重新获取，默认100，设置0关闭", min: 0, max: 1e4, accessor: "commentCacheMinCount" },
      BANGUMI_DATA_CACHE_DAYS: { category: "cache", type: "number", description: "Bangumi Data 缓存有效期(天)，设置0则每次请求时强制异步更新，默认7天", min: 0, max: 30, accessor: "bangumiDataCacheDays" },
      REMEMBER_LAST_SELECT: { category: "cache", type: "boolean", description: "记住明确手动选择的结果；自动匹配后直接获取其返回结果不会写入偏好", accessor: "rememberLastSelect" },
      MAX_LAST_SELECT_MAP: { category: "cache", type: "number", description: "记住上次选择映射缓存大小限制，默认100", min: 10, max: 1e3, accessor: "MAX_LAST_SELECT_MAP" },
      MAX_ANIMES: { category: "cache", type: "number", description: "动漫标题缓存最大数量，默认100", min: 100, max: 1e3, accessor: "MAX_ANIMES" },
      UPSTASH_REDIS_REST_URL: { category: "cache", type: "text", description: "Upstash Redis请求链接", accessor: "redisUrl", sensitive: true },
      UPSTASH_REDIS_REST_TOKEN: { category: "cache", type: "text", description: "Upstash Redis访问令牌", accessor: "redisToken", sensitive: true },
      LOCAL_REDIS_URL: { category: "cache", type: "text", description: "本地 Redis 连接URL，示例：redis://:password@127.0.0.1:6379/0，只支持本地部署和docker部署", accessor: "localRedisUrl", sensitive: true },
      // 系统配置
      UI_THEME: { category: "system", type: "select", options: ["lavender", "shinyo", "sakura", "tianyi", "hatsune", "sakuragi", "violet", "amber"], description: "管理界面主题", accessor: "uiTheme" },
      LOG_LEVEL: { category: "system", type: "select", options: ["debug", "info", "warn", "error"], description: "日志级别配置", accessor: "logLevel" },
      PROXY_URL: { category: "system", type: "text", description: "代理/反代地址", accessor: "proxyUrl", sensitive: true },
      TMDB_API_KEY: { category: "system", type: "text", description: "TMDB API密钥", accessor: "tmdbApiKey", sensitive: true },
      DEPLOY_PLATFROM_ACCOUNT: { category: "system", type: "text", description: "部署平台账号ID", accessor: "deployPlatformAccount", sensitive: true },
      DEPLOY_PLATFROM_PROJECT: { category: "system", type: "text", description: "部署平台项目名称", accessor: "deployPlatformProject", sensitive: true },
      DEPLOY_PLATFROM_TOKEN: { category: "system", type: "text", description: "部署平台访问令牌", accessor: "deployPlatformToken", sensitive: true },
      NODE_TLS_REJECT_UNAUTHORIZED: { category: "system", type: "number", description: "在建立 HTTPS 连接时是否验证服务器的 SSL/TLS 证书，0表示忽略，默认为1", min: 0, max: 1, accessor: "NODE_TLS_REJECT_UNAUTHORIZED" },
      IP_BLACKLIST: { category: "system", type: "text", description: "IP 黑名单列表，支持逗号/分号/换行分隔，支持 /regex/ 或 /regex/i 正则，支持 IPv4/IPv6 CIDR（如 10.0.0.0/4、2001:db8::/64）。命中则拒绝请求", accessor: "ipBlacklist", sensitive: true }
    };
    return registerTraceConfigAccessors(envVarConfig), {
      vodAllowedPlatforms: this.VOD_ALLOWED_PLATFORMS,
      allowedPlatforms: this.ALLOWED_PLATFORMS,
      token: this.get("TOKEN", "87654321", "string", true),
      // token，默认为87654321
      adminToken: this.get("ADMIN_TOKEN", "", "string", true),
      // admin token，用于系统管理访问控制
      favoriteRequireAdmin: this.get("FAVORITE_REQUIRE_ADMIN", false, "boolean"),
      // 收藏写入和管理接口是否必须使用 admin token；列表始终公开
      localDanmuNotRequireAdmin: this.get("LOCAL_DANMU_NOT_REQUIRE_ADMIN", false, "boolean"),
      sourceOrderArr: this.resolveSourceOrder(),
      // 源排序
      mergeSourcePairs,
      // 源合并配置，用于将源合并获取
      customMergeRules: this.resolveCustomMergeRules(),
      // 合并映射表，用于自定义源合并行为。
      otherServer: this.get("OTHER_SERVER", "https://api.danmu.icu", "string", true),
      // 第三方弹幕服务器
      customSourceApiUrl: this.get("CUSTOM_SOURCE_API_URL", "", "string", true),
      // 自定义弹幕源API地址，默认为空，配置后还需在SOURCE_ORDER添加custom源
      vodServers: this.resolveVodServers(),
      // vod站点配置，格式：名称@URL,名称@URL
      vodReturnMode: this.get("VOD_RETURN_MODE", "fastest", "string").toLowerCase(),
      // vod返回模式：all（所有站点）或 fastest（最快的站点）
      vodRequestTimeout: this.get("VOD_REQUEST_TIMEOUT", "10000", "string"),
      // vod超时时间（默认10秒）
      bilibliCookie: this.get("BILIBILI_COOKIE", "", "string", true),
      // b站cookie
      doubanCookie: this.get("DOUBAN_COOKIE", "", "string", true),
      // 豆瓣cookie
      youkuConcurrency: Math.min(this.get("YOUKU_CONCURRENCY", 8, "number"), 16),
      // 优酷并发配置
      tencentConcurrency: Math.max(1, Math.min(this.get("TENCENT_CONCURRENCY", 100, "number"), 200)),
      // 腾讯弹幕分片并发配置
      iqiyiConcurrency: Math.max(1, Math.min(this.get("IQIYI_CONCURRENCY", 100, "number"), 200)),
      // 爱奇艺弹幕分片并发配置
      dandanplayAccount: this.get("DANDANPLAY_ACCOUNT", "", "string", true),
      // 弹弹play账号，dandan 源使用
      dandanplayPassword: this.get("DANDANPLAY_PASSWORD", "", "string", true),
      // 弹弹play密码，dandan 源使用
      platformOrderArr,
      // 自动匹配优选平台
      titlePlatformMap: this.resolveTitleMappingTable("TITLE_PLATFORM_MAP", platformTitleKey, (value) => normalizePlatformGroup(value, this.ALLOWED_PLATFORMS)),
      animeTitleFilter: this.resolveAnimeTitleFilter(),
      // 剧名正则过滤
      episodeTitleFilter: this.resolveEpisodeTitleFilter(),
      // 剧集标题正则过滤
      titleNoiseFilter: this.resolveTitleNoiseFilter(),
      // 剧名杂音清理规则
      blockedWords: this.get("BLOCKED_WORDS", "", "string"),
      // 屏蔽词列表
      groupMinute: Math.min(this.get("GROUP_MINUTE", 1, "number"), 30),
      // 分钟内合并去重（默认 1，最大值30，0 表示不按分钟合并，多源仍按时点去重）
      danmuLimit: this.get("DANMU_LIMIT", 0, "number"),
      // 等间隔采样限制弹幕总数，单位为k，即千：默认 0，表示不限制弹幕数，若改为5，弹幕总数在超过5000的情况下会将弹幕数控制在5000
      uiTheme: this.get("UI_THEME", "lavender", "string").toLowerCase(),
      // 管理界面主题
      proxyUrl: this.get("PROXY_URL", "", "string", true),
      // 代理/反代地址
      danmuSimplifiedTraditional: this.get("DANMU_SIMPLIFIED_TRADITIONAL", "default", "string"),
      // 弹幕简繁体转换设置：default（默认不转换）、simplified（繁转简）、traditional（简转繁）
      danmuPushUrl: this.get("DANMU_PUSH_URL", "", "string", true),
      // 代理/反代地址
      likeSwitch: this.get("LIKE_SWITCH", true, "boolean"),
      // 弹幕点赞数显示开关，默认开启
      danmuWatermarkText: this.get("DANMU_WATERMARK_TEXT", "", "string"),
      // 弹幕关键词水印，非空即启用
      danmuWatermarkSecret: this.get("DANMU_WATERMARK_SECRET", "", "string", true),
      // 水印溯源签名密钥
      danmuWatermarkInterval: this.get("DANMU_WATERMARK_INTERVAL", 300, "number"),
      // 水印注入间隔（秒）
      danmuOffset: this.get("DANMU_OFFSET", "", "string"),
      // 弹幕时间偏移配置
      danmuOffsetRules: parseOffsetRules(this.get("DANMU_OFFSET", "", "string")),
      // 解析后的偏移规则（缓存）
      tmdbApiKey: this.get("TMDB_API_KEY", "", "string", true),
      // TMDB API KEY
      redisUrl: this.get("UPSTASH_REDIS_REST_URL", "", "string", true),
      // upstash redis url
      redisToken: this.get("UPSTASH_REDIS_REST_TOKEN", "", "string", true),
      // upstash redis url
      localCacheEnabled: this.get("LOCAL_CACHE_ENABLED", true, "boolean"),
      // 允许使用已有 .cache 目录保存通用文件缓存
      localRedisUrl: this.get("LOCAL_REDIS_URL", "", "string", true),
      // 本地 Redis 连接URL，示例：redis://:password@127.0.0.1:6379/0，只支持本地部署和docker部署
      rateLimitMaxRequests: this.get("RATE_LIMIT_MAX_REQUESTS", 3, "number"),
      // 限流配置：时间窗口内最大请求次数（默认 3，0表示不限流）
      enableAnimeEpisodeFilter: this.get("ENABLE_ANIME_EPISODE_FILTER", false, "boolean"),
      // 控制手动搜索的时候是否根据ANIME_TITLE_FILTER进行剧名过滤以及根据EPISODE_TITLE_FILTER进行集标题过滤（默认 false，禁用过滤）
      logLevel: this.get("LOG_LEVEL", "info", "string"),
      // 日志级别配置（默认 info，可选值：error, warn, info）
      searchCacheMinutes: this.get("SEARCH_CACHE_MINUTES", 3, "number"),
      // 搜索结果缓存时间配置（分钟，默认 3）
      commentCacheMinutes: this.get("COMMENT_CACHE_MINUTES", 3, "number"),
      // 弹幕缓存时间配置（分钟，默认 3）
      commentCacheMinCount: this.get("COMMENT_CACHE_MIN_COUNT", 100, "number"),
      // 弹幕缓存最少条数，低于该值时忽略缓存（默认 100，0 表示关闭）
      hongguoMergeAllEpisodes: this.get("HONGGUO_MERGE_ALL_EPISODES", false, "boolean"),
      // 红果短剧是否合并全集弹幕（默认 false）
      convertTopBottomToScroll: this.get("CONVERT_TOP_BOTTOM_TO_SCROLL", false, "boolean"),
      // 顶部/底部弹幕转换为浮动弹幕配置（默认 false，禁用转换）
      convertColor: this.get("CONVERT_COLOR", "default", "string"),
      // 弹幕转换颜色配置，支持 default、white、color（默认 default，禁用转换）
      colorPool: this.get("COLOR_POOL", "16777215,16777215,16777215,16777215,16777215,16777215,16777215,16777215,16744319,16752762,16774799,9498256,8388564,8900346,14204888,16758465", "string"),
      // 自定义颜色池，CONVERT_COLOR为color时生效
      gradientChance: this.get("GRADIENT_CHANCE", 0, "number"),
      // 渐变色弹幕出现概率（百分比），CONVERT_COLOR为color时生效，0 表示关闭
      gradientColors: this.get("GRADIENT_COLORS", "16478873,3389695", "string"),
      // 渐变色带（B站标准粉蓝 #FB7299→#33B8FF），CONVERT_COLOR为color时生效
      danmuOutputFormat: this.get("DANMU_OUTPUT_FORMAT", "json", "string"),
      // 弹幕输出格式配置（默认 json，可选值：json, xml, ...danAnyFormats）
      assFontName: this.get("ASS_FONT_NAME", "Microsoft YaHei", "string"),
      assFontSize: this.get("ASS_FONT_SIZE", "40", "string"),
      assBold: this.get("ASS_BOLD", false, "boolean"),
      assResolution: this.get("ASS_RESOLUTION", "1080p", "string"),
      assOutline: this.get("ASS_OUTLINE", "2", "string"),
      assLineGap: this.get("ASS_LINE_GAP", "2", "string"),
      assSideMargin: this.get("ASS_SIDE_MARGIN", "2", "string"),
      assOpacity: this.get("ASS_OPACITY", "100", "string"),
      assDisplayArea: this.get("ASS_DISPLAY_AREA", "40", "string"),
      assScrollDuration: this.get("ASS_SCROLL_DURATION", "10", "string"),
      assStaticDuration: this.get("ASS_STATIC_DURATION", "5", "string"),
      strictTitleMatch: this.get("STRICT_TITLE_MATCH", false, "boolean"),
      // 严格标题匹配模式配置（默认 false，宽松模糊匹配）
      titleToChinese: this.get("TITLE_TO_CHINESE", false, "boolean"),
      // 外语标题转换中文开关
      animeTitleSimplified: this.get("ANIME_TITLE_SIMPLIFIED", false, "boolean"),
      // 搜索的剧名标题自动繁转简
      titleMappingTable: this.resolveTitleMappingTable(),
      // 剧名映射表，用于自动匹配时替换标题进行搜索
      titleMappingTableUrl: this.get("TITLE_MAPPING_TABLE_URL", "", "string", true),
      // 远程剧名映射表地址（由用户托管维护，自动拉取生效）
      autoMatchMappingTable: this.resolveAutoMatchMappingTable(),
      // 自动匹配标题/季度/集数映射规则
      autoMatchMappingTableUrl: this.get("AUTO_MATCH_MAPPING_TABLE_URL", "", "string", true),
      // 远程季集映射表地址
      ipBlacklist: this.resolveIpBlacklist(),
      // IP 黑名单（支持正则）
      aiBaseUrl: this.get("AI_BASE_URL", "https://api.openai.com/v1", "string"),
      // AI服务基础URL
      aiModel: this.get("AI_MODEL", "gpt-4o", "string"),
      // AI模型名称
      aiApiKey: this.get("AI_API_KEY", "", "string", true),
      // AI服务API密钥
      aiMatchPrompt: configuredAiMatchPrompt.trim() ? configuredAiMatchPrompt : this.DEFAULT_AI_MATCH_PROMPT,
      // AI自动匹配提示词模板
      useBangumiData: this.get("USE_BANGUMI_DATA", false, "boolean"),
      // Bangumi Data 数据辅助开关
      rememberLastSelect: this.get("REMEMBER_LAST_SELECT", true, "boolean"),
      // 是否记住手动选择结果，用于match自动匹配时优选上次的选择（默认 true，记住）
      MAX_LAST_SELECT_MAP: this.get("MAX_LAST_SELECT_MAP", 100, "number"),
      // 记住上次选择映射缓存大小限制（默认 100）
      MAX_ANIMES: this.get("MAX_ANIMES", 100, "number"),
      // 动漫标题缓存最大数量（默认 100）
      bangumiDataCacheDays: this.get("BANGUMI_DATA_CACHE_DAYS", 7, "number"),
      // Bangumi Data 缓存有效期(天)，默认7天
      deployPlatformAccount: this.get("DEPLOY_PLATFROM_ACCOUNT", "", "string", true),
      // 部署平台账号ID配置（默认空）
      deployPlatformProject: this.get("DEPLOY_PLATFROM_PROJECT", "", "string", true),
      // 部署平台项目名称配置（默认空）
      deployPlatformToken: this.get("DEPLOY_PLATFROM_TOKEN", "", "string", true),
      // 部署平台项目名称配置（默认空）
      NODE_TLS_REJECT_UNAUTHORIZED: this.get("NODE_TLS_REJECT_UNAUTHORIZED", 1, "number"),
      // 在建立 HTTPS 连接时是否验证服务器的 SSL/TLS 证书，0表示忽略，默认为1
      envVarConfig
      // 环境变量分类和描述映射
    };
  }
}, __name(_e, "_Envs"), _e);
__publicField(_Envs, "env"), // 记录获取过的环境变量
__publicField(_Envs, "originalEnvVars", /* @__PURE__ */ new Map()), __publicField(_Envs, "accessedEnvVars", /* @__PURE__ */ new Map()), // Node 本地部署时由 server.js 注入：启动前的真实系统环境变量快照（最高优先级判定依据）与 .env 原始解析结果
__publicField(_Envs, "systemEnvBackup", null), __publicField(_Envs, "rawEnvValues", null), // 按 encrypt 读取的变量（凭据类），随 Envs.get 调用登记，供日志脱敏判定是否为敏感变量
__publicField(_Envs, "sensitiveKeys", /* @__PURE__ */ new Set()), // 允许在值中写入 # 等 dotenv 视为注释字符的变量；读取时绕过 dotenv 截断以保留完整内容。加密变量按掩码写入预览集合，原始值仅供运行期使用与日志脱敏。
__publicField(_Envs, "RAW_ENV_KEYS", /* @__PURE__ */ new Set(["ADMIN_TOKEN", "AI_API_KEY", "AI_MATCH_PROMPT", "ANIME_TITLE_FILTER", "AUTO_MATCH_MAPPING_TABLE", "BLOCKED_WORDS", "BILIBILI_COOKIE", "COLOR_POOL", "CUSTOM_MERGE_RULES", "CUSTOM_SOURCE_API_URL", "DANDANPLAY_ACCOUNT", "DANDANPLAY_PASSWORD", "DANMU_OFFSET", "DANMU_PUSH_URL", "DANMU_WATERMARK_SECRET", "DANMU_WATERMARK_TEXT", "DEPLOY_PLATFROM_ACCOUNT", "DEPLOY_PLATFROM_PROJECT", "DEPLOY_PLATFROM_TOKEN", "DOUBAN_COOKIE", "EPISODE_TITLE_FILTER", "IP_BLACKLIST", "LOCAL_REDIS_URL", "OTHER_SERVER", "PROXY_URL", "TITLE_MAPPING_TABLE", "TITLE_NOISE_FILTER", "TITLE_PLATFORM_MAP", "TMDB_API_KEY", "TOKEN", "UPSTASH_REDIS_REST_TOKEN", "UPSTASH_REDIS_REST_URL", "VOD_SERVERS"])), __publicField(_Envs, "VOD_ALLOWED_PLATFORMS", ["qiyi", "bilibili1", "imgo", "youku", "qq", "migu", "sohu", "leshi", "xigua", "maiduidui", "aiyifan"]), // vod允许的播放平台
__publicField(_Envs, "ALLOWED_PLATFORMS", ["qiyi", "bilibili1", "imgo", "youku", "qq", "migu", "renren", "hanjutv", "sohu", "leshi", "xigua", "maiduidui", "aiyifan", "hongguo", "dandan", "bahamut", "animeko", "lanerc", "5dm", "custom"]), // 全部源允许的播放平台
__publicField(_Envs, "ALLOWED_SOURCES", ["360", "vod", "tmdb", "douban", "tencent", "youku", "iqiyi", "imgo", "bilibili", "migu", "renren", "hanjutv", "sohu", "leshi", "xigua", "maiduidui", "aiyifan", "hongguo", "dandan", "bahamut", "animeko", "lanerc", "5dm", "custom", "local"]), // 允许的源
__publicField(_Envs, "MERGE_ALLOWED_SOURCES", ["tencent", "youku", "iqiyi", "imgo", "bilibili", "migu", "renren", "hanjutv", "sohu", "leshi", "xigua", "maiduidui", "aiyifan", "hongguo", "dandan", "bahamut", "animeko", "lanerc", "5dm"]), // 允许的源合并
__publicField(_Envs, "ASS_FONT_PRESETS", ["Microsoft YaHei", "SimHei", "SimSun", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", "WenQuanYi Micro Hei", "Arial"]), __publicField(_Envs, "DEFAULT_AI_MATCH_PROMPT", `你是一个专业的影视匹配专家，你的的任务是根据用户提供的 JSON 数据，从候选动漫列表中匹配最符合条件的动漫及集数。

输入字段说明：
- title: 查询标题
- season: 季数（可为 null）
- episode: 集数（可为 null）
- year: 年份（可为 null）
- dynamicPlatformOrder: 平台偏好列表（可为 null）
- preferAnimeId: 偏好动漫 ID（可为 null）
- animes: 候选动漫列表
  - animeId: 动漫id
    animeTitle: 动漫标题，(年份)前面才是真实的标题
	aliases: 动漫标题的别名，视情况可以作为(动漫标题)看待
    type: 类型
    startDate: 发布日期，有年份
    episodeCount: 总集数
    source: 弹幕来源

匹配规则 (按优先级排序):
1. 如果preferAnimeId非空，且animes存在该animeId，则返回该id对应的anime和episode
2. 标题相似度: 优先匹配标题相似度最高的条目
3. 季度严格匹配: 如果指定了季度,必须严格匹配
4. 类型匹配: episode为空则优先匹配电影，非空则匹配电视剧等
5. 年份接近: 优先选择年份接近的
6. 平台匹配：如果有多个高度相似的结果且dynamicPlatformOrder非空，则从前往后选择相对应的平台
7. 集数完整: 如果有多个高度相似的结果,选择集数最完整的

请分析哪个动漫最符合查询条件，如果指定了季数和集数，请也返回对应的集信息。
请严格按照以下 JSON 格式返回结果，不要包含任何其他内容：
{
  "animeIndex": 匹配的动漫在列表中的索引(从0开始) 或 null
}

如果没有找到合适的匹配，返回：
{
  "animeIndex": null
}`);
var Envs = _Envs;
var TRAILING_RELEASE_YEAR_PATTERN = /(?:\s*[（(]\s*(?:19|20)\d{2}\s*[)）]|\s*[\[［]\s*(?:19|20)\d{2}\s*[\]］]|\s*【\s*(?:19|20)\d{2}\s*】)\s*$/;
function stripTrailingReleaseYear(value) {
  return String(value || "").replace(TRAILING_RELEASE_YEAR_PATTERN, "").trim();
}
__name(stripTrailingReleaseYear, "stripTrailingReleaseYear");
var Globals = {
  // 缓存环境变量
  env: {},
  envs: {},
  originalEnvVars: {},
  accessedEnvVars: {},
  // 静态常量
  VERSION: "1.22.4",
  MAX_LOGS: 1e3,
  // 日志存储，最多保存 1000 行
  MAX_RECORDS: 100,
  // 请求记录最大数量
  // 运行时状态
  animes: [],
  episodeIds: [],
  episodeNum: 10001,
  // 全局变量，用于自增 ID
  logBuffer: [],
  requestHistory: /* @__PURE__ */ new Map(),
  // 记录每个 IP 地址的请求历史
  localCacheValid: false,
  // 本地缓存是否生效
  localCacheInitialized: false,
  // 本地缓存是否已初始化
  localRedisCacheInitialized: false,
  // 本地 Redis 缓存是否已初始化
  queryCacheInitialized: false,
  // 查询数据只恢复一次，之后以内存为准
  queryCacheWritable: {},
  // 后端成功读取后才可写入；失败后本进程保留远端数据
  favoriteCacheWritable: {},
  // 收藏读取失败时保护原快照，与查询恢复状态独立
  redisValid: false,
  // redis是否生效
  localRedisValid: false,
  // 本地redis是否生效
  aiValid: false,
  // AI配置是否生效
  redisCacheInitialized: false,
  // redis 缓存是否已初始化
  lastSelectMap: /* @__PURE__ */ new Map(),
  // 存储查询关键字上次选择的animeId，用于下次match自动匹配时优先选择该anime
  reqRecords: [],
  // 记录请求历史，包括接口/参数/请求时间
  todayReqNum: 0,
  // 今日请求数量统计
  // 各后端只记录自身已确认持有的数据；缺少哈希表示尚未持久化。
  localFileHashes: {},
  upstashHashes: {},
  localRedisHashes: {},
  searchCache: /* @__PURE__ */ new Map(),
  // 搜索结果缓存，存储格式：{ keyword: { results, timestamp } }
  commentCache: /* @__PURE__ */ new Map(),
  // 弹幕缓存，存储格式：{ videoUrl: { comments, timestamp } }
  favoriteCache: /* @__PURE__ */ new Map(),
  // 收藏剧集永久缓存，存储格式：{ keyword: { results, details, timestamp } }，无 TTL、无数量上限
  remoteTitleMappingTable: /* @__PURE__ */ new Map(),
  // 远端剧名映射，查询时由本机映射优先兜底
  deployPlatform: "",
  // 部署平台配置
  currentToken: "",
  // 标识当前可用token
  /**
   * 初始化全局变量，加载环境变量依赖
   * @param {Object} env 环境对象
   * @returns {Object} 全局配置对象
   */
  init(env = {}) {
    return this.env = env, this.envs = Envs.load(this.env), this.originalEnvVars = Object.fromEntries(Envs.getOriginalEnvVars()), this.accessedEnvVars = Object.fromEntries(Envs.getAccessedEnvVars()), this.getConfig();
  },
  /**
   * 重新初始化全局变量，加载环境变量依赖
   * @returns {Object} 全局配置对象
   */
  reInit() {
    return this.envs = Envs.load(this.env), this.originalEnvVars = Object.fromEntries(Envs.getOriginalEnvVars()), this.accessedEnvVars = Object.fromEntries(Envs.getAccessedEnvVars()), this.getConfig();
  },
  /**
   * 智能构建代理URL
   * 逻辑：专用反代/万能反代直接替换/拼接URL（无视平台）；正向代理走5321端口（仅本地Node有效）
   * @param {string} targetUrl 原始目标URL
   * @returns {string} 处理后的URL
   */
  makeProxyUrl(targetUrl) {
    let proxyConfig = this.envs.proxyUrl || "";
    if (!proxyConfig || !targetUrl) return targetUrl;
    let configs = proxyConfig.split(",").map((s) => s.trim()).filter((s) => s), forwardProxy = null, specificProxy = null, universalProxy = null, targetObj;
    try {
      targetObj = new URL(targetUrl);
    } catch {
      return targetUrl;
    }
    let hostname = targetObj.hostname;
    for (let conf of configs)
      if (conf.startsWith("bahamut@") && hostname.includes("gamer.com.tw")) {
        specificProxy = conf.substring(8);
        break;
      } else if (conf.startsWith("tmdb@") && hostname.includes("tmdb")) {
        specificProxy = conf.substring(5);
        break;
      } else if (conf.startsWith("bilibili@") && hostname.includes("bilibili")) {
        specificProxy = conf.substring(9);
        break;
      } else if (conf.startsWith("animeko@") && (hostname.includes("animeko") || hostname.includes("bgm.tv"))) {
        specificProxy = conf.substring(8);
        break;
      } else if (conf.startsWith("aiyifan@") && /(^|\.)(tripdata\.app|yfsp\.tv)$/.test(hostname)) {
        specificProxy = conf.substring(8);
        break;
      } else conf.startsWith("@") && !universalProxy ? universalProxy = conf.substring(1) : /^https?:\/\//i.test(conf) && !forwardProxy && (forwardProxy = conf);
    if (specificProxy)
      try {
        let proxyObj = new URL(specificProxy);
        return targetObj.protocol = proxyObj.protocol, targetObj.host = proxyObj.host, targetObj.port = proxyObj.port, proxyObj.pathname !== "/" && (targetObj.pathname = proxyObj.pathname.replace(/\/$/, "") + targetObj.pathname), targetObj.toString();
      } catch {
        return targetUrl;
      }
    return universalProxy ? `${universalProxy.replace(/\/$/, "")}/${targetUrl}` : forwardProxy ? `http://127.0.0.1:5321/proxy?url=${encodeURIComponent(targetUrl)}` : targetUrl;
  },
  resolveTitleMapping(title) {
    let key = String(title ?? ""), localMappings = this.envs?.titleMappingTable, remoteMappings = this.remoteTitleMappingTable, remoteConfigured = !!this.envs?.titleMappingTableUrl, keys = [key], withoutYear = stripTrailingReleaseYear(key);
    withoutYear && withoutYear !== key && keys.push(withoutYear);
    for (let candidate of keys) {
      if (localMappings?.has(candidate)) {
        let mapped = localMappings.get(candidate);
        return recordConfigEffect("TITLE_MAPPING_TABLE", {
          label: "本机剧名映射命中",
          hit: true,
          before: { title: key, matchedKey: candidate },
          after: { title: mapped, origin: "local", localRules: localMappings.size }
        }), remoteConfigured && recordConfigEffect("TITLE_MAPPING_TABLE_URL", {
          label: "本机规则优先，远程规则未参与",
          hit: false,
          before: { title: key, url: describeConfigValue("titleMappingTableUrl", this.envs.titleMappingTableUrl) },
          after: { title: mapped, origin: "local" }
        }), mapped;
      }
      if (remoteMappings?.has(candidate)) {
        let mapped = remoteMappings.get(candidate);
        return recordConfigEffect("TITLE_MAPPING_TABLE_URL", {
          label: "远程剧名映射命中",
          hit: true,
          before: {
            title: key,
            matchedKey: candidate,
            url: describeConfigValue("titleMappingTableUrl", this.envs?.titleMappingTableUrl)
          },
          after: { title: mapped, origin: "remote", remoteRules: remoteMappings.size }
        }), mapped;
      }
    }
    return recordConfigEffect("TITLE_MAPPING_TABLE", {
      label: "剧名映射未命中",
      hit: false,
      before: { title: key, triedKeys: keys },
      after: { title: key, localRules: localMappings?.size || 0 }
    }), remoteConfigured && recordConfigEffect("TITLE_MAPPING_TABLE_URL", {
      label: "远程剧名映射未命中",
      hit: false,
      before: { title: key, url: describeConfigValue("titleMappingTableUrl", this.envs.titleMappingTableUrl) },
      after: { title: key, remoteRules: remoteMappings?.size || 0 }
    }), null;
  },
  /**
   * 获取全局配置快照
   * @returns {Object} 当前全局配置
   */
  /**
   * 获取全局配置对象（单例，可修改）
   * 使用 Proxy 保持接口兼容性，实例懒初始化后缓存复用避免每次新建
   * @returns {Object} 全局配置对象本身
   */
  getConfig() {
    if (this._configProxy) return this._configProxy;
    let self2 = this;
    return this._configProxy = new Proxy({}, {
      get(target, prop) {
        if (prop in self2.envs) {
          let value = self2.envs[prop];
          return recordConfigAccess(prop, value), value;
        }
        return prop === "version" ? self2.VERSION : prop === "maxLogs" ? self2.MAX_LOGS : prop === "maxAnimes" ? self2.envs.MAX_ANIMES : prop === "maxRecords" ? self2.MAX_RECORDS : prop === "maxLastSelectMap" ? self2.MAX_LAST_SELECT_MAP : prop === "makeProxyUrl" ? self2.makeProxyUrl.bind(self2) : self2[prop];
      },
      set(target, prop, value) {
        return prop in self2.envs ? self2.envs[prop] = value : self2[prop] = value, true;
      }
    }), this._configProxy;
  }
}, globals = new Proxy({}, {
  get(target, prop) {
    return Globals.getConfig()[prop];
  },
  set(target, prop, value) {
    return Globals.getConfig()[prop] = value, true;
  },
  has(target, prop) {
    return prop in Globals.getConfig();
  },
  ownKeys(target) {
    return Reflect.ownKeys(Globals.getConfig());
  },
  getOwnPropertyDescriptor(target, prop) {
    return Object.getOwnPropertyDescriptor(Globals.getConfig(), prop);
  }
});
var import_decompress = __toESM(require_decompress(), 1);
function md5(message) {
  function toUtf8(str) {
    let utf8 = "";
    for (let i2 = 0; i2 < str.length; i2++) {
      let charCode = str.charCodeAt(i2);
      if (charCode < 128)
        utf8 += String.fromCharCode(charCode);
      else if (charCode < 2048)
        utf8 += String.fromCharCode(192 | charCode >> 6), utf8 += String.fromCharCode(128 | charCode & 63);
      else if (charCode < 55296 || charCode >= 57344)
        utf8 += String.fromCharCode(224 | charCode >> 12), utf8 += String.fromCharCode(128 | charCode >> 6 & 63), utf8 += String.fromCharCode(128 | charCode & 63);
      else {
        let codePoint = 65536 + ((charCode & 1023) << 10 | str.charCodeAt(++i2) & 1023);
        utf8 += String.fromCharCode(240 | codePoint >> 18), utf8 += String.fromCharCode(128 | codePoint >> 12 & 63), utf8 += String.fromCharCode(128 | codePoint >> 6 & 63), utf8 += String.fromCharCode(128 | codePoint & 63);
      }
    }
    return utf8;
  }
  __name(toUtf8, "toUtf8");
  if (message instanceof Uint8Array) {
    let binary = "";
    for (let offset = 0; offset < message.length; offset += 32768)
      binary += String.fromCharCode(...message.subarray(offset, offset + 32768));
    message = binary;
  } else
    message = toUtf8(message);
  function rotateLeft(lValue, iShiftBits) {
    return lValue << iShiftBits | lValue >>> 32 - iShiftBits;
  }
  __name(rotateLeft, "rotateLeft");
  function addUnsigned(lX, lY) {
    let lX4 = lX & 1073741824, lY4 = lY & 1073741824, lX8 = lX & 2147483648, lY8 = lY & 2147483648, lResult = (lX & 1073741823) + (lY & 1073741823);
    return lX4 & lY4 ? lResult ^ 2147483648 ^ lX8 ^ lY8 : lX4 | lY4 ? lResult & 1073741824 ? lResult ^ 3221225472 ^ lX8 ^ lY8 : lResult ^ 1073741824 ^ lX8 ^ lY8 : lResult ^ lX8 ^ lY8;
  }
  __name(addUnsigned, "addUnsigned");
  function F(x22, y, z) {
    return x22 & y | ~x22 & z;
  }
  __name(F, "F");
  function G(x22, y, z) {
    return x22 & z | y & ~z;
  }
  __name(G, "G");
  function H(x22, y, z) {
    return x22 ^ y ^ z;
  }
  __name(H, "H");
  function I(x22, y, z) {
    return y ^ (x22 | ~z);
  }
  __name(I, "I");
  function FF(a2, b2, c2, d2, x22, s, ac) {
    return a2 = addUnsigned(a2, addUnsigned(addUnsigned(F(b2, c2, d2), x22), ac)), addUnsigned(rotateLeft(a2, s), b2);
  }
  __name(FF, "FF");
  function GG(a2, b2, c2, d2, x22, s, ac) {
    return a2 = addUnsigned(a2, addUnsigned(addUnsigned(G(b2, c2, d2), x22), ac)), addUnsigned(rotateLeft(a2, s), b2);
  }
  __name(GG, "GG");
  function HH(a2, b2, c2, d2, x22, s, ac) {
    return a2 = addUnsigned(a2, addUnsigned(addUnsigned(H(b2, c2, d2), x22), ac)), addUnsigned(rotateLeft(a2, s), b2);
  }
  __name(HH, "HH");
  function II(a2, b2, c2, d2, x22, s, ac) {
    return a2 = addUnsigned(a2, addUnsigned(addUnsigned(I(b2, c2, d2), x22), ac)), addUnsigned(rotateLeft(a2, s), b2);
  }
  __name(II, "II");
  function convertToWordArray(str) {
    let lMessageLength = str.length, lNumberOfWords = ((lMessageLength + 8 >>> 6) + 1) * 16, lWordArray = new Array(lNumberOfWords).fill(0);
    for (let i2 = 0; i2 < lMessageLength; i2++)
      lWordArray[i2 >> 2] |= str.charCodeAt(i2) << i2 % 4 * 8;
    return lWordArray[lMessageLength >> 2] |= 128 << lMessageLength % 4 * 8, lWordArray[lNumberOfWords - 2] = lMessageLength * 8, lWordArray;
  }
  __name(convertToWordArray, "convertToWordArray");
  function wordToHex(lValue) {
    let wordToHexValue = "";
    for (let lCount = 0; lCount <= 3; lCount++) {
      let wordToHexValueTemp = "0" + (lValue >>> lCount * 8 & 255).toString(16);
      wordToHexValue += wordToHexValueTemp.substr(wordToHexValueTemp.length - 2, 2);
    }
    return wordToHexValue;
  }
  __name(wordToHex, "wordToHex");
  let x2 = convertToWordArray(message), a = 1732584193, b = 4023233417, c = 2562383102, d = 271733878;
  for (let k = 0; k < x2.length; k += 16) {
    let AA = a, BB = b, CC = c, DD = d;
    a = FF(a, b, c, d, x2[k + 0], 7, 3614090360), d = FF(d, a, b, c, x2[k + 1], 12, 3905402710), c = FF(c, d, a, b, x2[k + 2], 17, 606105819), b = FF(b, c, d, a, x2[k + 3], 22, 3250441966), a = FF(a, b, c, d, x2[k + 4], 7, 4118548399), d = FF(d, a, b, c, x2[k + 5], 12, 1200080426), c = FF(c, d, a, b, x2[k + 6], 17, 2821735955), b = FF(b, c, d, a, x2[k + 7], 22, 4249261313), a = FF(a, b, c, d, x2[k + 8], 7, 1770035416), d = FF(d, a, b, c, x2[k + 9], 12, 2336552879), c = FF(c, d, a, b, x2[k + 10], 17, 4294925233), b = FF(b, c, d, a, x2[k + 11], 22, 2304563134), a = FF(a, b, c, d, x2[k + 12], 7, 1804603682), d = FF(d, a, b, c, x2[k + 13], 12, 4254626195), c = FF(c, d, a, b, x2[k + 14], 17, 2792965006), b = FF(b, c, d, a, x2[k + 15], 22, 1236535329), a = GG(a, b, c, d, x2[k + 1], 5, 4129170786), d = GG(d, a, b, c, x2[k + 6], 9, 3225465664), c = GG(c, d, a, b, x2[k + 11], 14, 643717713), b = GG(b, c, d, a, x2[k + 0], 20, 3921069994), a = GG(a, b, c, d, x2[k + 5], 5, 3593408605), d = GG(d, a, b, c, x2[k + 10], 9, 38016083), c = GG(c, d, a, b, x2[k + 15], 14, 3634488961), b = GG(b, c, d, a, x2[k + 4], 20, 3889429448), a = GG(a, b, c, d, x2[k + 9], 5, 568446438), d = GG(d, a, b, c, x2[k + 14], 9, 3275163606), c = GG(c, d, a, b, x2[k + 3], 14, 4107603335), b = GG(b, c, d, a, x2[k + 8], 20, 1163531501), a = GG(a, b, c, d, x2[k + 13], 5, 2850285829), d = GG(d, a, b, c, x2[k + 2], 9, 4243563512), c = GG(c, d, a, b, x2[k + 7], 14, 1735328473), b = GG(b, c, d, a, x2[k + 12], 20, 2368359562), a = HH(a, b, c, d, x2[k + 5], 4, 4294588738), d = HH(d, a, b, c, x2[k + 8], 11, 2272392833), c = HH(c, d, a, b, x2[k + 11], 16, 1839030562), b = HH(b, c, d, a, x2[k + 14], 23, 4259657740), a = HH(a, b, c, d, x2[k + 1], 4, 2763975236), d = HH(d, a, b, c, x2[k + 4], 11, 1272893353), c = HH(c, d, a, b, x2[k + 7], 16, 4139469664), b = HH(b, c, d, a, x2[k + 10], 23, 3200236656), a = HH(a, b, c, d, x2[k + 13], 4, 681279174), d = HH(d, a, b, c, x2[k + 0], 11, 3936430074), c = HH(c, d, a, b, x2[k + 3], 16, 3572445317), b = HH(b, c, d, a, x2[k + 6], 23, 76029189), a = HH(a, b, c, d, x2[k + 9], 4, 3654602809), d = HH(d, a, b, c, x2[k + 12], 11, 3873151461), c = HH(c, d, a, b, x2[k + 15], 16, 530742520), b = HH(b, c, d, a, x2[k + 2], 23, 3299628645), a = II(a, b, c, d, x2[k + 0], 6, 4096336452), d = II(d, a, b, c, x2[k + 7], 10, 1126891415), c = II(c, d, a, b, x2[k + 14], 15, 2878612391), b = II(b, c, d, a, x2[k + 5], 21, 4237533241), a = II(a, b, c, d, x2[k + 12], 6, 1700485571), d = II(d, a, b, c, x2[k + 3], 10, 2399980690), c = II(c, d, a, b, x2[k + 10], 15, 4293915773), b = II(b, c, d, a, x2[k + 1], 21, 2240044497), a = II(a, b, c, d, x2[k + 8], 6, 1873313359), d = II(d, a, b, c, x2[k + 15], 10, 4264355552), c = II(c, d, a, b, x2[k + 6], 15, 2734768916), b = II(b, c, d, a, x2[k + 13], 21, 1309151649), a = II(a, b, c, d, x2[k + 4], 6, 4149444226), d = II(d, a, b, c, x2[k + 11], 10, 3174756917), c = II(c, d, a, b, x2[k + 2], 15, 718787259), b = II(b, c, d, a, x2[k + 9], 21, 3951481745), a = addUnsigned(a, AA), b = addUnsigned(b, BB), c = addUnsigned(c, CC), d = addUnsigned(d, DD);
  }
  return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}
__name(md5, "md5");
function convertToAsciiSum(sid) {
  let hash = 5381;
  for (let i2 = 0; i2 < sid.length; i2++)
    hash = hash * 33 ^ sid.charCodeAt(i2);
  return hash = (hash >>> 0) % 9999999, hash < 1e4 ? hash + 1e4 : hash;
}
__name(convertToAsciiSum, "convertToAsciiSum");
function base64ToBytes(b64) {
  let binaryString = typeof atob == "function" ? atob(b64) : BufferBase64Decode(b64), len = binaryString.length, bytes = new Uint8Array(len);
  for (let i2 = 0; i2 < len; i2++)
    bytes[i2] = binaryString.charCodeAt(i2);
  return bytes;
}
__name(base64ToBytes, "base64ToBytes");
function decompressBrotli(bytes) {
  if (bytes == null)
    throw new TypeError("Brotli 输入不能为空");
  let input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), output = (0, import_decompress.default)(input);
  if (!output)
    throw new Error("Brotli 解压失败");
  return output instanceof Uint8Array ? output : new Uint8Array(output);
}
__name(decompressBrotli, "decompressBrotli");
function BufferBase64Decode(b64) {
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=", str = "", buffer = 0, bits2 = 0;
  for (let i2 = 0; i2 < b64.length; i2++) {
    let c = b64.charAt(i2);
    if (c === "=") break;
    let val = chars.indexOf(c);
    buffer = buffer << 6 | val, bits2 += 6, bits2 >= 8 && (bits2 -= 8, str += String.fromCharCode(buffer >> bits2 & 255));
  }
  return str;
}
__name(BufferBase64Decode, "BufferBase64Decode");
function utf8BytesToString(bytes) {
  let str = "", i2 = 0;
  for (; i2 < bytes.length; ) {
    let b1 = bytes[i2++];
    if (b1 < 128)
      str += String.fromCharCode(b1);
    else if (b1 >= 192 && b1 < 224) {
      let b2 = bytes[i2++];
      str += String.fromCharCode((b1 & 31) << 6 | b2 & 63);
    } else if (b1 >= 224 && b1 < 240) {
      let b2 = bytes[i2++], b3 = bytes[i2++];
      str += String.fromCharCode((b1 & 15) << 12 | (b2 & 63) << 6 | b3 & 63);
    } else if (b1 >= 240) {
      let b2 = bytes[i2++], b3 = bytes[i2++], b4 = bytes[i2++], cp = ((b1 & 7) << 18 | (b2 & 63) << 12 | (b3 & 63) << 6 | b4 & 63) - 65536;
      str += String.fromCharCode(55296 + (cp >> 10), 56320 + (cp & 1023));
    }
  }
  return str;
}
__name(utf8BytesToString, "utf8BytesToString");
var utf8TextDecoder = typeof TextDecoder == "function" ? new TextDecoder("utf-8", { fatal: true }) : null;
function fromCodePoint(codePoint) {
  if (codePoint <= 65535)
    return String.fromCharCode(codePoint);
  codePoint -= 65536;
  let highSurrogate = (codePoint >> 10) + 55296, lowSurrogate = (codePoint & 1023) + 56320;
  return String.fromCharCode(highSurrogate, lowSurrogate);
}
__name(fromCodePoint, "fromCodePoint");
function decodeHtmlEntities(str) {
  if (!str) return str;
  let namedEntities = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&apos;": "'" };
  return str.replace(/&[a-zA-Z]+;/g, (match) => namedEntities[match] || match).replace(/&#(\d+);/g, (match, num) => fromCodePoint(parseInt(num, 10))).replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => fromCodePoint(parseInt(hex, 16)));
}
__name(decodeHtmlEntities, "decodeHtmlEntities");
var PAYLOAD_BODY_BYTES = 13, PAYLOAD_MAC_BYTES = 5, PAYLOAD_BYTES = PAYLOAD_BODY_BYTES + PAYLOAD_MAC_BYTES, PAYLOAD_ZERO_WIDTH_LENGTH = PAYLOAD_BYTES * 4;
function buildTimePointKeys(times) {
  let keys = new Array(times.length), pointIndex = 0, previousMs = null;
  for (let i2 = 0; i2 < times.length; i2++) {
    let ms = Math.round(times[i2] * 1e3);
    (previousMs === null || ms - previousMs > 10) && (pointIndex += 1), previousMs = ms, keys[i2] = `point-${pointIndex}`;
  }
  return keys;
}
__name(buildTimePointKeys, "buildTimePointKeys");
function groupDanmusByMinute(filteredDanmus, n, isMultiSource = false) {
  let timedDanmus = filteredDanmus.map((danmu) => ({
    danmu,
    time: danmu.t !== void 0 ? danmu.t : parseFloat(danmu.p.split(",")[0])
  }));
  if (n === 0 && (timedDanmus.sort((a, b) => a.time - b.time), !isMultiSource))
    return timedDanmus.map(({ danmu, time }) => ({ ...danmu, t: time }));
  let timePointKeys = n === 0 ? buildTimePointKeys(timedDanmus.map((entry) => entry.time)) : null, groupedByTime = timedDanmus.reduce((acc, { danmu, time }, index) => {
    let groupKey = n === 0 ? timePointKeys[index] : Math.floor(time / (n * 60));
    return acc[groupKey] || (acc[groupKey] = []), acc[groupKey].push({ ...danmu, t: time }), acc;
  }, {});
  return Object.keys(groupedByTime).map((key) => {
    let groupedByMessage = groupedByTime[key].reduce((acc, danmu) => {
      let message = danmu.m.split(" X")[0].trim();
      if (acc[message] || (acc[message] = {
        count: 0,
        earliestT: danmu.t,
        cid: danmu.cid,
        p: danmu.p,
        like: 0,
        // 初始化like字段
        // 保留源弹幕的渐变色扩展字段。合并后使用组内第一条可用的 color_v2。
        color_v2: danmu.color_v2,
        sources: /* @__PURE__ */ new Set()
        // 收集当前具体弹幕内容的真实独立来源
      }), acc[message].count += 1, acc[message].earliestT = Math.min(acc[message].earliestT, danmu.t), acc[message].color_v2 === void 0 && danmu.color_v2 !== void 0 && (acc[message].color_v2 = danmu.color_v2), acc[message].like += danmu.like !== void 0 ? danmu.like : 0, danmu.p) {
        let match = danmu.p.match(/\[([^\]]*)\]$/);
        match && match[1] && match[1].split(/[&＆]/).forEach((s) => {
          s.trim() && acc[message].sources.add(s.trim());
        });
      }
      return acc;
    }, {});
    return Object.keys(groupedByMessage).map((message) => {
      let data = groupedByMessage[message], localSourceCount = Math.max(1, data.sources.size), displayCount = Math.round(data.count / localSourceCount);
      displayCount < 1 && (displayCount = 1);
      let combinedSources = Array.from(data.sources).join("＆"), newP = data.p.replace(/\[([^\]]*)\]$/, `[${combinedSources}]`);
      return {
        cid: data.cid,
        p: newP,
        // 仅当计算后的逻辑计数大于1时才显示 "x N"
        m: displayCount > 1 ? `${message} x ${displayCount}` : message,
        t: data.earliestT,
        like: data.like,
        // 包含合并后的like字段
        ...data.color_v2 !== void 0 ? { color_v2: data.color_v2 } : {}
      };
    });
  }).flat().sort((a, b) => a.t - b.t);
}
__name(groupDanmusByMinute, "groupDanmusByMinute");
function handleDanmusLike(groupedDanmus) {
  if (!globals.likeSwitch)
    return groupedDanmus;
  let lowThresholdSources = /* @__PURE__ */ new Set([
    "[hanjutv]",
    "[sohu]",
    "[bilibili1]",
    "[migu]"
  ]);
  return groupedDanmus.map((item) => {
    if (!item.like || item.like < 5)
      return item;
    let sourceTag = item.p.match(/,(\[[^\]]+\])$/)?.[1] || "", threshold = sourceTag.includes("韩小圈") || sourceTag.includes("极速版") || lowThresholdSources.has(sourceTag) ? 100 : 1e3, icon = item.like >= threshold ? "🔥" : "️♡", formattedLike;
    item.like >= 1e4 ? formattedLike = (item.like / 1e4).toFixed(1) + "w" : item.like >= 1e3 ? formattedLike = (item.like / 1e3).toFixed(1) + "k" : formattedLike = item.like.toString();
    let likeText = ` ${icon}${formattedLike}`, newM = item.m + likeText, { like, ...rest } = item;
    return {
      ...rest,
      m: newM
    };
  });
}
__name(handleDanmusLike, "handleDanmusLike");
function limitDanmusByCount(filteredDanmus, danmuLimit) {
  if (danmuLimit === 0)
    return filteredDanmus;
  let targetCount = danmuLimit * 1e3, totalCount = filteredDanmus.length;
  if (totalCount <= targetCount)
    return filteredDanmus;
  let interval = totalCount / targetCount, result = [];
  for (let i2 = 0; i2 < targetCount; i2++) {
    let index = Math.floor(i2 * interval);
    result.push(filteredDanmus[index]);
  }
  return result;
}
__name(limitDanmusByCount, "limitDanmusByCount");
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
__name(escapeRegExp, "escapeRegExp");
function splitBlockedWords(raw) {
  if (!raw || typeof raw != "string") return [];
  let normalized = raw.replace(/，/g, ","), tryConsumeRegexToken = /* @__PURE__ */ __name((start) => {
    let j = start + 1;
    for (; j < normalized.length; ) {
      if (normalized[j] === "\\") {
        j += 2;
        continue;
      }
      if (normalized[j] === "/") {
        let flagMatch = normalized.slice(j + 1).match(/^([a-z]*)(\s*)(?:,|$)/);
        if (flagMatch)
          return j + 1 + flagMatch[1].length + flagMatch[2].length;
      }
      j++;
    }
    return -1;
  }, "tryConsumeRegexToken"), segments = [], buf = "", i2 = 0;
  for (; i2 < normalized.length; ) {
    let ch = normalized[i2];
    if (ch === "/") {
      let end = tryConsumeRegexToken(i2);
      if (end !== -1) {
        buf += normalized.slice(i2, end), i2 = end;
        continue;
      }
      buf += ch, i2++;
      continue;
    }
    if (ch === ",") {
      segments.push(buf), buf = "", i2++;
      continue;
    }
    buf += ch, i2++;
  }
  return buf.trim() !== "" && segments.push(buf), segments.map((s) => s.trim()).filter((s) => s !== "");
}
__name(splitBlockedWords, "splitBlockedWords");
function parseBlockedWord(segment) {
  let match = segment.match(/^\/([\s\S]+)\/([a-z]*)$/);
  if (match)
    try {
      return new RegExp(match[1], match[2].replace(/[gy]/g, ""));
    } catch (e) {
      return log("warn", `[system] [danmu] 无效的屏蔽词正则(已按字面量处理): ${segment}`, e?.message || e), new RegExp(escapeRegExp(segment));
    }
  return new RegExp(escapeRegExp(segment));
}
__name(parseBlockedWord, "parseBlockedWord");
function lerpColor(a, b, frac) {
  let channel = /* @__PURE__ */ __name((shift) => Math.round((a >> shift & 255) + ((b >> shift & 255) - (a >> shift & 255)) * frac), "channel");
  return channel(16) << 16 | channel(8) << 8 | channel(0);
}
__name(lerpColor, "lerpColor");
var GRADIENT_SKINS = {
  bilibili: "16478873,3389695",
  // 粉→蓝（B站标准 #FB7299→#33B8FF）
  sweet: "16739211,10639871",
  // 粉紫·甜美（#FF6B8B→#A259FF）
  cyber: "65415,6352895",
  // 荧光绿→天青·电竞（#00FF87→#60EFFF）
  sunset: "16754470,16732754",
  // 金橙→珊瑚·日落（#FFA726→#FF5252）
  ocean: "3027346,1835007",
  // 深海蓝→浅蓝·海洋（#2E3192→#1BFFFF）
  mint: "4450683,3733975",
  // 薄荷绿·清新（#43E97B→#38F9D7）
  rainbow: "16711680,16753920,16776960,65280,65535,255,8388863"
  // 彩虹七色
};
function resolveGradientSkin(value) {
  let key = String(value || "").trim().toLowerCase();
  return key && Object.prototype.hasOwnProperty.call(GRADIENT_SKINS, key) ? GRADIENT_SKINS[key] : value;
}
__name(resolveGradientSkin, "resolveGradientSkin");
function buildGradientSampler(rawStops) {
  let stops = String(rawStops || "").split(",").map((c) => parseInt(c.trim(), 10)).filter((c) => !isNaN(c) && c >= 0 && c <= 16777215);
  if (stops.length === 0) return null;
  if (stops.length === 1) return () => stops[0];
  let span = stops.length - 1;
  return (pos) => {
    let t = Math.min(Math.max(pos, 0), 1) * span, i2 = Math.min(Math.floor(t), span - 1);
    return lerpColor(stops[i2], stops[i2 + 1], t - i2);
  };
}
__name(buildGradientSampler, "buildGradientSampler");
function convertToDanmakuJson(contents, platform) {
  let danmus = [], cidCounter = 1, sourceLabels = /* @__PURE__ */ new Set(), colorV2Count = 0, items = [];
  if (typeof contents == "string")
    items = [...contents.matchAll(/<d p="([^"]+)">([^<]+)<\/d>/g)].map((match) => ({
      p: match[1],
      m: match[2]
    }));
  else if (contents && Array.isArray(contents.danmuku)) {
    let typeMap = { right: 1, top: 4, bottom: 5 }, hexToDecimal = /* @__PURE__ */ __name((hex) => hex ? parseInt(hex.replace("#", ""), 16) : 16777215, "hexToDecimal");
    items = contents.danmuku.map((item) => ({
      timepoint: item[0],
      ct: typeMap[item[1]] !== void 0 ? typeMap[item[1]] : 1,
      color: hexToDecimal(item[2]),
      content: item[4]
    }));
  } else Array.isArray(contents) && (items = contents);
  if (!items.length)
    return [];
  for (let item of items) {
    let attributes, m, time, mode, color;
    if ("progress" in item && "mode" in item && "content" in item)
      time = (item.progress / 1e3).toFixed(2), mode = item.mode || 1, color = item.color || 16777215, m = item.content;
    else if ("timepoint" in item)
      time = parseFloat(item.timepoint).toFixed(2), mode = item.ct || 0, color = item.color || 16777215, m = item.content;
    else {
      if (!("p" in item))
        continue;
      let pValues = item.p.split(",");
      time = parseFloat(pValues[0]).toFixed(2), mode = pValues[1] || 0, pValues.length === 4 ? color = pValues[2] || 16777215 : pValues.length >= 8 ? color = pValues[3] || 16777215 : color = pValues[3] || pValues[2] || 16777215, m = item.m;
    }
    let currentPlatform = item._sourceLabel || platform;
    item.realTimeSource && !currentPlatform.includes(item.realTimeSource) && (currentPlatform = `${currentPlatform}＆${item.realTimeSource}`), sourceLabels.add(currentPlatform), attributes = [
      time,
      mode,
      color,
      `[${currentPlatform}]`
    ].join(",");
    let danmu = { p: attributes, m, cid: cidCounter++, like: item?.like };
    item.color_v2 && (danmu.color_v2 = item.color_v2, colorV2Count++), danmus.push(danmu);
  }
  colorV2Count > 0 && log("info", `[system] [danmu] [danmu convert] 透传了 ${colorV2Count} 条源渐变色弹幕（color_v2）`);
  let textConverter = globals.danmuSimplifiedTraditional === "simplified" ? simplized : globals.danmuSimplifiedTraditional === "traditional" ? traditionalized : null;
  if (textConverter) {
    danmus = danmus.map((danmu) => ({
      ...danmu,
      m: typeof danmu.m == "string" ? textConverter(danmu.m) : danmu.m
    }));
    let targetLabel = globals.danmuSimplifiedTraditional === "simplified" ? "简体字" : "繁体字";
    log("info", `[system] [danmu] [danmu convert] 转换了 ${danmus.length} 条弹幕为${targetLabel}`), recordConfigEffect("DANMU_SIMPLIFIED_TRADITIONAL", {
      label: "弹幕字形转换",
      hit: danmus.length > 0,
      before: { 弹幕条数: danmus.length },
      after: { 目标字形: targetLabel, 弹幕条数: danmus.length, 转换条数: danmus.length },
      sum: true
    });
  }
  let regexArray = splitBlockedWords(globals.blockedWords).map(parseBlockedWord);
  regexArray.length === 0 ? globals.blockedWords && globals.blockedWords.trim() !== "" ? log("warn", `[system] [danmu] [blocked-words] ❌ 已配置屏蔽词但未解析出有效规则，本次不会过滤任何弹幕！原始配置: ${JSON.stringify(globals.blockedWords)}`) : log("info", "[system] [danmu] [blocked-words] 未配置屏蔽词(BLOCKED_WORDS 为空)，跳过过滤") : log("info", `[system] [danmu] [blocked-words] 规则解析成功: 共 ${regexArray.length} 条 [ ${regexArray.map((r) => r.toString()).join(" , ")} ]`);
  let ruleHitCounts = new Array(regexArray.length).fill(0), blockedSamples = [], filteredDanmus = danmus.filter((item) => {
    for (let i2 = 0; i2 < regexArray.length; i2++)
      if (regexArray[i2].test(item.m))
        return ruleHitCounts[i2]++, blockedSamples.length < 3 && blockedSamples.push(`「${String(item.m).slice(0, 30)}」← ${regexArray[i2].toString()}`), false;
    return true;
  }), removedCount = danmus.length - filteredDanmus.length;
  if (regexArray.length > 0)
    if (removedCount > 0) {
      let hitSummary = regexArray.map((r, i2) => ({ rule: r.toString(), count: ruleHitCounts[i2] })).filter((x2) => x2.count > 0).map((x2) => `${x2.rule} ×${x2.count}`).join(", ");
      log("info", `[system] [danmu] [blocked-words] ✅ 屏蔽词已生效: 拦截 ${removedCount}/${danmus.length} 条弹幕${hitSummary ? `，命中明细: ${hitSummary}` : ""}`), blockedSamples.length && log("info", `[system] [danmu] [blocked-words] 拦截示例(最多3条): ${blockedSamples.join(" | ")}`);
    } else
      log("info", `[system] [danmu] [blocked-words] ⚠️ 规则已加载(${regexArray.length} 条)但本集弹幕无命中`);
  recordConfigEffect("BLOCKED_WORDS", {
    label: "屏蔽词过滤",
    hit: removedCount > 0,
    before: { 弹幕条数: danmus.length, 生效规则数: regexArray.length },
    after: { 弹幕条数: filteredDanmus.length },
    removed: blockedSamples.map((sample) => ({ value: sample })),
    removedCount,
    sum: true
  });
  let isMultiSource = sourceLabels.size > 1;
  log("info", `[system] [danmu] 去重分钟数: ${globals.groupMinute}，来源标签 ${sourceLabels.size} 种`);
  let groupedDanmus = groupDanmusByMinute(filteredDanmus, globals.groupMinute, isMultiSource);
  recordConfigEffect("GROUP_MINUTE", {
    label: "同时间点去重",
    hit: groupedDanmus.length < filteredDanmus.length,
    before: { 去重窗口: `${globals.groupMinute} 分钟`, 弹幕条数: filteredDanmus.length, 来源数: sourceLabels.size },
    after: { 弹幕条数: groupedDanmus.length },
    sum: true
  });
  let likeDanmus = handleDanmusLike(groupedDanmus), convertedDanmus = limitDanmusByCount(likeDanmus, globals.danmuLimit);
  if (recordConfigEffect("DANMU_LIMIT", {
    label: "弹幕数量上限",
    hit: convertedDanmus.length < likeDanmus.length,
    before: { 上限: globals.danmuLimit === 0 ? "不限制" : `${globals.danmuLimit} 千条`, 弹幕条数: likeDanmus.length },
    after: { 弹幕条数: convertedDanmus.length },
    sum: true
  }), globals.convertTopBottomToScroll || globals.convertColor === "white" || globals.convertColor === "color") {
    let topBottomCount = 0, colorCount = 0, gradientCount = 0, gradientSampler = globals.convertColor === "color" ? buildGradientSampler(resolveGradientSkin(globals.gradientColors)) : null, gradientChance = Math.min(Math.max(globals.gradientChance || 0, 0), 100) / 100;
    convertedDanmus = convertedDanmus.map((danmu) => {
      let pValues = danmu.p.split(",");
      if (pValues.length < 3) return danmu;
      let mode = parseInt(pValues[1], 10), color = parseInt(pValues[2], 10), modified = false;
      globals.convertTopBottomToScroll && (mode === 4 || mode === 5) && (topBottomCount++, mode = 1, modified = true), globals.convertColor === "white" && color !== 16777215 && (colorCount++, color = 16777215, modified = true);
      let colors = (typeof globals.colorPool == "string" ? globals.colorPool : "").split(",").map((c) => parseInt(c.trim(), 10)).filter((c) => !isNaN(c) && c >= 0 && c <= 16777215), safeColors = colors.length > 0 ? colors : [16777215], randomColor = safeColors[Math.floor(Math.random() * safeColors.length)];
      if (globals.convertColor === "color" && color === 16777215 && danmu.color_v2 === void 0) {
        let target = randomColor;
        if (gradientSampler && Math.random() < gradientChance) {
          let appearTime = parseFloat(pValues[0]) || 0;
          target = gradientSampler(appearTime % 60 / 60), gradientCount++;
        }
        color !== target && (colorCount++, color = target, modified = true);
      }
      if (modified) {
        let newP = [pValues[0], mode, color, ...pValues.slice(3)].join(",");
        return { ...danmu, p: newP };
      }
      return danmu;
    }), topBottomCount > 0 && log("info", `[system] [danmu] [danmu convert] 转换了 ${topBottomCount} 条顶部/底部弹幕为浮动弹幕`), colorCount > 0 && log("info", `[system] [danmu] [danmu convert] 转换了 ${colorCount} 条弹幕颜色（其中渐变色弹幕 ${gradientCount} 条）`), recordConfigEffect("CONVERT_TOP_BOTTOM_TO_SCROLL", {
      label: "顶部/底部弹幕转滚动",
      hit: topBottomCount > 0,
      before: { 弹幕条数: convertedDanmus.length },
      after: { 弹幕条数: convertedDanmus.length, 转换条数: topBottomCount },
      sum: true
    }), recordConfigEffect("CONVERT_COLOR", {
      label: "弹幕颜色转换",
      hit: colorCount > 0,
      before: { 转换模式: globals.convertColor || "不转换", 弹幕条数: convertedDanmus.length },
      after: { 弹幕条数: convertedDanmus.length, 转换条数: colorCount, 渐变色条数: gradientCount },
      sum: true
    });
  }
  return log("info", `[system] [danmu] danmus_original: ${danmus.length}`), log("info", `[system] [danmu] danmus_filter: ${filteredDanmus.length}`), log("info", `[system] [danmu] danmus_group: ${groupedDanmus.length}`), log("info", `[system] [danmu] danmus_limit: ${convertedDanmus.length}`), log("info", "[system] [danmu] Top 5 danmus:", JSON.stringify(convertedDanmus.slice(0, 5), null, 2)), convertedDanmus;
}
__name(convertToDanmakuJson, "convertToDanmakuJson");
function rgbToInt(color) {
  return typeof color.r != "number" || color.r < 0 || color.r > 255 || typeof color.g != "number" || color.g < 0 || color.g > 255 || typeof color.b != "number" || color.b < 0 || color.b > 255 ? -1 : color.r * 256 * 256 + color.g * 256 + color.b;
}
__name(rgbToInt, "rgbToInt");
var BaseSource = (_f = class {
  constructor() {
  }
  // 搜索关键字
  async search(keyword) {
    throw new Error("Method 'search' must be implemented");
  }
  // 获取剧集详情
  async getEpisodes(id) {
    throw new Error("Method 'Episodes' must be implemented");
  }
  // 处理animes结果，用数据模型Anime存储
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, extra = null, detailStore = null) {
    throw new Error("Method 'handleAnimes' must be implemented");
  }
  // 获取某集的弹幕
  async getEpisodeDanmu(id) {
    throw new Error("Method 'getEpisodeDanmu' must be implemented");
  }
  // 获取某集的弹幕分片列表
  async getEpisodeDanmuSegments(id) {
    throw new Error("Method 'getEpisodeDanmuSegments' must be implemented");
  }
  // 获取某集的分片弹幕
  async getEpisodeSegmentDanmu(segment) {
    throw new Error("Method 'getEpisodeSegmentDanmu' must be implemented");
  }
  // 格式化弹幕
  formatComments(comments) {
    throw new Error("Method 'formatComments' must be implemented");
  }
  // 优先通过 dan-any 对应适配器规范化弹幕；Forward 等无 dan-any 环境或异常时回退 formatComments
  async normalizeComments(raw, sourceName = "") {
    if (typeof this.buildDanAnyPayload == "function" && Array.isArray(raw) && raw.length > 0 && !Object.prototype.hasOwnProperty.call(this, "formatComments"))
      try {
        let built = this.buildDanAnyPayload(raw, sourceName);
        if (built) {
          let specs = Array.isArray(built) ? built : [built], combined = [], available = true;
          for (let spec of specs) {
            let parsed = await importSourceDanAny(spec.adapterId, spec.payload, spec.options);
            if (parsed === null) {
              available = false;
              break;
            }
            let processed = typeof spec.postProcess == "function" ? spec.postProcess(parsed) : parsed;
            combined.push(...processed);
          }
          if (available) return combined;
        }
      } catch (error) {
        log("warn", `[system] [dan-any] ${sourceName || this.constructor.name} 适配器解析失败，回退内置解析: ${error?.message || error}`);
      }
    return this.formatComments(raw);
  }
  // 获取弹幕流水线方法(获取某集弹幕 -> 格式化弹幕 -> 弹幕处理，如去重/屏蔽字等)
  async getComments(id, sourceName, segmentFlag = false, progressCallback = null) {
    if (segmentFlag)
      return progressCallback && await progressCallback(5, `开始获取弹幕${sourceName}弹幕分片列表`), log("info", `[system] [base] 开始获取弹幕${sourceName}弹幕分片列表`), await this.getEpisodeDanmuSegments(id);
    progressCallback && await progressCallback(5, `开始获取弹幕${sourceName}弹幕`), log("info", `[system] [base] 开始获取弹幕${sourceName}弹幕`);
    let raw = await this.getEpisodeDanmu(id);
    progressCallback && await progressCallback(85, `原始弹幕 ${raw.length} 条，正在规范化`), log("info", `[system] [base] 原始弹幕 ${raw.length} 条，正在规范化`);
    let formatted = await this.normalizeComments(raw, sourceName);
    return progressCallback && await progressCallback(100, `弹幕处理完成，共 ${formatted.length} 条`), log("info", `[system] [base] 弹幕处理完成，共 ${formatted.length} 条`), convertToDanmakuJson(formatted, sourceName);
  }
  // 获取分片弹幕流水线方法(获取某集分片弹幕 -> 格式化弹幕 -> 弹幕处理，如去重/屏蔽字等)
  async getSegmentComments(segment, progressCallback = null, options = {}) {
    progressCallback && await progressCallback(5, `开始获取分片弹幕${segment.type}弹幕`), log("info", `[system] [base] 开始获取分片弹幕${segment.type}弹幕`);
    let raw = await this.getEpisodeSegmentDanmu(segment, options);
    progressCallback && await progressCallback(85, `原始分片弹幕 ${raw.length} 条，正在规范化`), log("info", `[system] [base] 原始分片弹幕 ${raw.length} 条，正在规范化`);
    let formatted = await this.normalizeComments(raw, segment.type);
    return progressCallback && await progressCallback(100, `分片弹幕处理完成，共 ${formatted.length} 条`), log("info", `[system] [base] 分片弹幕处理完成，共 ${formatted.length} 条`), convertToDanmakuJson(formatted, segment.type);
  }
  // 按年份降序排序并添加到curAnimes
  sortAndPushAnimesByYear(processedAnimes, curAnimes) {
    processedAnimes.filter((anime) => anime !== null).sort((a, b) => {
      let yearA = extractYear(a.animeTitle), yearB = extractYear(b.animeTitle);
      if (yearA != null && yearB !== null && yearB !== void 0) {
        if (yearB !== yearA)
          return yearB - yearA;
        let titleA = extractAnimeTitle(a.animeTitle), titleB = extractAnimeTitle(b.animeTitle);
        return titleA.length - titleB.length;
      }
      return yearA != null && yearB == null ? -1 : yearA == null && yearB != null ? 1 : 0;
    }).forEach((anime) => {
      curAnimes.findIndex((a) => a.animeId === anime.animeId) === -1 && curAnimes.push(anime);
    });
  }
}, __name(_f, "BaseSource"), _f);
function generateValidStartDate(year) {
  let yearNum = parseInt(year);
  return isNaN(yearNum) || yearNum < 1900 || yearNum > 2100 ? `${(/* @__PURE__ */ new Date()).getFullYear()}-01-01T00:00:00Z` : `${yearNum}-01-01T00:00:00Z`;
}
__name(generateValidStartDate, "generateValidStartDate");
function time_to_second(time) {
  let parts = time.split(":").map(Number), seconds = 0;
  return parts.length === 3 ? seconds = parts[0] * 3600 + parts[1] * 60 + parts[2] : parts.length === 2 ? seconds = parts[0] * 60 + parts[1] : seconds = parts[0], seconds;
}
__name(time_to_second, "time_to_second");
var Anime = (_g = class {
  constructor(rawJson = {}) {
    let {
      animeId = 111,
      bangumiId = "",
      animeTitle = "",
      type = "",
      typeDescription = "",
      imageUrl = "",
      startDate = "",
      episodeCount = 1,
      rating = 0,
      isFavorited = true,
      source = "",
      links = [],
      mergedChildren = [],
      isHiddenChild = false
    } = nullToUndefined(rawJson);
    validateType(animeId, "number", "animeId"), validateType(bangumiId, "string", "bangumiId"), validateType(animeTitle, "string", "animeTitle"), validateType(type, "string", "type"), validateType(typeDescription, "string", "typeDescription"), validateType(imageUrl, "string", "imageUrl"), validateType(startDate, "string", "startDate"), validateType(episodeCount, "number", "episodeCount"), validateType(rating, "number", "rating"), validateType(isFavorited, "boolean", "isFavorited"), validateType(source, "string", "source"), validateType(links, "array", "links"), validateType(mergedChildren, "array", "mergedChildren"), validateType(isHiddenChild, "boolean", "isHiddenChild"), this.links = links.map((linkData) => Link.fromJson(linkData)), Object.assign(this, {
      animeId,
      bangumiId,
      animeTitle,
      type,
      typeDescription,
      imageUrl,
      startDate,
      episodeCount,
      rating,
      isFavorited,
      source,
      mergedChildren,
      isHiddenChild
    });
  }
  // ---- 静态方法：从 JSON 创建 Anime 对象 ----
  static fromJson(json) {
    if (typeof json != "object" || json === null)
      throw new TypeError("fromJson 参数必须是对象");
    let links = (json.links || []).map((link) => Link.fromJson(link));
    return new _g({ ...json, links });
  }
  // ---- 转换为纯 JSON ----
  toJson() {
    return {
      ...this,
      // 将 this 中的其他属性直接展开
      links: this.links.map((link) => link.toJson())
      // 转换每个 link 为 JSON
    };
  }
}, __name(_g, "_Anime"), _g), Link = (_h = class {
  constructor(rawJson = {}) {
    let {
      name = "",
      url = "",
      title = "",
      id = 10001
    } = nullToUndefined(rawJson);
    validateType(name, "string", "name"), validateType(url, "string", "url"), validateType(title, "string", "title"), validateType(id, "number", "id"), Object.assign(this, { name, url, title, id });
  }
  // ---- 静态方法：从 JSON 创建 Link 对象 ----
  static fromJson(json) {
    if (typeof json != "object" || json === null)
      throw new TypeError("fromJson 参数必须是对象");
    return new _h(json);
  }
  // ---- 转换为纯 JSON ----
  toJson() {
    return { ...this };
  }
}, __name(_h, "_Link"), _h);
var Episode = (_i = class {
  constructor(rawJson = {}) {
    let {
      episodeId = "",
      episodeTitle = "",
      url = ""
    } = nullToUndefined(rawJson);
    this.episodeId = episodeId, this.episodeTitle = episodeTitle, this.url = url;
  }
}, __name(_i, "Episode"), _i);
Episode.prototype.toJson = function() {
  return {
    episodeId: this.episodeId,
    episodeTitle: this.episodeTitle,
    url: this.url
  };
};
var SegmentListResponse = (_j = class {
  constructor(rawJson = {}) {
    let {
      type = "",
      segmentList = [],
      duration = 0
    } = nullToUndefined(rawJson);
    validateType(type, "string", "type"), validateType(segmentList, "array", "segmentList"), validateType(duration, "number", "duration"), this.segmentList = segmentList.map((segmentData) => Segment.fromJson(segmentData)), Object.assign(this, { type, duration });
  }
  // ---- 静态方法：从 JSON 创建 SegmentListResponse 对象 ----
  static fromJson(json) {
    if (typeof json != "object" || json === null)
      throw new TypeError("fromJson 参数必须是对象");
    let segmentList = (json.segmentList || []).map((segment) => Segment.fromJson(segment));
    return new _j({ ...json, segmentList });
  }
  // ---- 转换为纯 JSON ----
  toJson() {
    return {
      ...this,
      segmentList: this.segmentList.map((segment) => segment.toJson())
    };
  }
}, __name(_j, "_SegmentListResponse"), _j), Segment = (_k = class {
  constructor({ type, segment_start, segment_end, url, data, _m_h5_tk, _m_h5_tk_enc } = {}) {
    validateType(type, "string", "type"), validateType(segment_start, "number", "segment_start"), validateType(segment_end, "number", "segment_end"), validateType(url, "string", "url"), data !== void 0 && validateType(data, "string", "data"), _m_h5_tk !== void 0 && validateType(_m_h5_tk, "string", "_m_h5_tk"), _m_h5_tk_enc !== void 0 && validateType(_m_h5_tk_enc, "string", "_m_h5_tk_enc"), Object.assign(this, { type, segment_start, segment_end, url, data, _m_h5_tk, _m_h5_tk_enc });
  }
  // ---- 静态方法：从 JSON 创建 Segment 对象 ----
  static fromJson(json) {
    if (typeof json != "object" || json === null)
      throw new TypeError("fromJson 参数必须是对象");
    return new _k(json);
  }
  // ---- 转换为纯 JSON ----
  toJson() {
    return { ...this };
  }
}, __name(_k, "_Segment"), _k);
function nullToUndefined(json) {
  let source = json || {}, normalized = /* @__PURE__ */ Object.create(null);
  for (let key in source)
    normalized[key] = source[key] === null ? void 0 : source[key];
  return normalized;
}
__name(nullToUndefined, "nullToUndefined");
var SHANGHAI_OFFSET_MS = 480 * 60 * 1e3, DAY_MS = 1440 * 60 * 1e3;
function getAnimeIdentityKey(anime) {
  if (!anime || typeof anime != "object")
    return "";
  let sourcePrefix = anime.source ? String(anime.source) + ":" : "";
  return anime.bangumiId !== void 0 && anime.bangumiId !== null && String(anime.bangumiId) !== "" ? "bangumi:" + sourcePrefix + String(anime.bangumiId) : anime.animeId !== void 0 && anime.animeId !== null && String(anime.animeId) !== "" ? "anime:" + sourcePrefix + String(anime.animeId) : "";
}
__name(getAnimeIdentityKey, "getAnimeIdentityKey");
function storeAnimeDetail(detailStore, anime) {
  if (!(detailStore instanceof Map) || !anime)
    return;
  let identityKey = getAnimeIdentityKey(anime);
  identityKey && detailStore.set(identityKey, anime);
}
__name(storeAnimeDetail, "storeAnimeDetail");
function getEpisodeIdFloor() {
  let maxId = 10001, include = /* @__PURE__ */ __name((episode) => {
    Number.isSafeInteger(episode?.id) && episode.id >= 0 && (maxId = Math.max(maxId, episode.id));
  }, "include"), includeDetails = /* @__PURE__ */ __name((details) => {
    if (Array.isArray(details))
      for (let anime of details)
        Array.isArray(anime?.links) && anime.links.forEach(include);
  }, "includeDetails");
  if (globals.episodeIds.forEach(include), includeDetails(globals.animes), globals.favoriteCache instanceof Map)
    for (let cached of globals.favoriteCache.values()) includeDetails(cached?.details);
  let now = Date.now();
  if (globals.searchCache instanceof Map)
    for (let cached of globals.searchCache.values())
      (now - cached?.timestamp) / 6e4 > globals.searchCacheMinutes || includeDetails(cached?.details);
  return maxId;
}
__name(getEpisodeIdFloor, "getEpisodeIdFloor");
function allocateEpisode(url, title) {
  let existingEpisode = globals.episodeIds.find((episode) => episode.url === url && episode.title === title);
  if (existingEpisode) {
    if (!Number.isSafeInteger(existingEpisode.id) || existingEpisode.id < 0 || globals.episodeIds.some((episode) => episode.id === existingEpisode.id && episode.url !== url))
      throw new Error("剧集 ID 映射无效，请清理剧集缓存后重试");
    return log("info", `[cache] Episode with URL ${url} and title ${title} already exists in episodeIds, returning existing episode.`), existingEpisode;
  }
  let nextId = globals.episodeNum + 1;
  if (!Number.isSafeInteger(nextId) || nextId >= Number.MAX_SAFE_INTEGER) throw new Error("剧集 ID 超出安全范围，请清理剧集缓存后重试");
  globals.episodeNum = nextId;
  let newEpisode = { id: nextId, url, title };
  return globals.episodeIds.push(newEpisode), log("info", `[cache] Added to episodeIds: ${JSON.stringify(newEpisode)}`), newEpisode;
}
__name(allocateEpisode, "allocateEpisode");
function removeEpisodeByUrl(url) {
  let initialLength = globals.episodeIds.length;
  globals.episodeIds = globals.episodeIds.filter((episode) => episode.url !== url);
  let removedCount = initialLength - globals.episodeIds.length;
  return removedCount > 0 ? (log("info", `[cache] Removed ${removedCount} episode(s) from episodeIds with URL: ${url}`), true) : (log("error", `[cache] No episode found in episodeIds with URL: ${url}`), false);
}
__name(removeEpisodeByUrl, "removeEpisodeByUrl");
function addAnime(anime, detailStore = null) {
  anime = Anime.fromJson(anime);
  let previousEpisodeCount = globals.episodeIds.length, previousEpisodeNum = globals.episodeNum, allocationComplete = false;
  try {
    if (!anime.links || !Array.isArray(anime.links))
      return log("error", `[cache] Invalid or missing links in anime: ${JSON.stringify(anime)}`), false;
    globals.episodeNum = Math.max(globals.episodeNum, getEpisodeIdFloor()), previousEpisodeNum = globals.episodeNum;
    let newLinks = [];
    anime.links.forEach((link) => {
      if (link.url) {
        let episode = allocateEpisode(link.url, link.title);
        episode && newLinks.push(episode);
      } else
        log("error", `[cache] Invalid link in anime, missing url: ${JSON.stringify(link)}`);
    });
    let animeCopy = Anime.fromJson({ ...anime, links: newLinks });
    allocationComplete = true, storeAnimeDetail(detailStore, animeCopy);
    let existingAnimeIndex = globals.animes.findIndex((a) => a.animeId === anime.animeId);
    return existingAnimeIndex !== -1 && (globals.animes.splice(existingAnimeIndex, 1), log("info", `[cache] Removed old anime at index: ${existingAnimeIndex}`)), globals.animes.push(animeCopy), log("info", `[cache] Added anime to latest position: ${anime.animeId}`), globals.animes.length > globals.MAX_ANIMES && (removeEarliestAnime() || log("error", "[cache] Failed to remove earliest anime, but continuing")), true;
  } catch (error) {
    return allocationComplete || (globals.episodeIds.length = previousEpisodeCount, globals.episodeNum = previousEpisodeNum), log("error", `[cache] addAnime failed: ${error.message}`), detailStore instanceof Map && (detailStore.__addAnimeError = error.message), false;
  } finally {
    try {
      log("info", `[cache] animes: ${JSON.stringify(
        globals.animes.map((anime2) => ({
          links: anime2.links,
          animeId: anime2.animeId,
          bangumiId: anime2.bangumiId,
          animeTitle: anime2.animeTitle
        })),
        (key, value) => key === "links" ? Array.isArray(value) ? value.length : 0 : value
      )}`);
    } catch (error) {
      log("warn", `[cache] animes 诊断序列化失败: ${error.message}`);
    }
  }
}
__name(addAnime, "addAnime");
function removeEarliestAnime() {
  if (globals.animes.length === 0)
    return log("error", "[cache] No animes to remove."), false;
  let removedAnime = globals.animes.shift();
  return log("info", `[cache] Removed earliest anime: ${JSON.stringify(removedAnime)}`), removedAnime.links && Array.isArray(removedAnime.links) && removedAnime.links.forEach((link) => {
    link.url && removeEpisodeByUrl(link.url);
  }), true;
}
__name(removeEarliestAnime, "removeEarliestAnime");
var IP_CLEANUP_MIN_INTERVAL = 10 * 1e3;
var TencentSource = (_l = class extends BaseSource {
  extractAliasesFromHintWords(hintWords) {
    if (!hintWords || typeof hintWords != "string") return [];
    let aliases = [], addAlias = /* @__PURE__ */ __name((value) => {
      let alias = String(value || "").replace(/<\/?em>/g, "").trim();
      alias && !aliases.includes(alias) && aliases.push(alias);
    }, "addAlias"), aliasMatch = hintWords.match(/(?:又名|别名)\s*[：:]\s*(.+)$/);
    return aliasMatch && aliasMatch[1].split(/[、,，/|]+/).forEach(addAlias), aliases;
  }
  titleOrAliasMatches(anime, queryTitle, querySeason = null) {
    return titleMatches(anime.title, queryTitle, querySeason, false, 0.8, anime.title) ? true : Array.isArray(anime.aliases) && anime.aliases.some((alias) => titleMatches(alias, queryTitle, querySeason, false, 0.8, anime.title));
  }
  // 搜索结果中用于补充同题材作品的分区：相关影视、与 X 相关、与关键词同名
  isRelatedBoxTitle(boxTitle, keyword) {
    let title = normalizeTitleForMatch(String(boxTitle || "").replace(/<[^>]+>/g, ""));
    if (!title) return false;
    let query = normalizeTitleForMatch(keyword);
    return title.includes(normalizeTitleForMatch("相关影视")) || /^与.*相关$/.test(title) || query.length > 0 && title === query;
  }
  // 分区内标题包含关键词的条目才作为候选，避免带入同系列无关条目
  filterRelatedItems(box, keyword) {
    let query = normalizeTitleForMatch(keyword);
    return query ? (Array.isArray(box?.itemList) ? box.itemList : []).filter(
      (item) => normalizeTitleForMatch(String(item?.videoInfo?.title || "").replace(/<[^>]+>/g, "")).includes(query)
    ) : [];
  }
  /**
   * 过滤腾讯视频搜索项
   * @param {Object} item - 搜索项
   * @param {string} keyword - 搜索关键词
   * @returns {Object|null} 过滤后的结果
   */
  filterTencentSearchItem(item, keyword) {
    if (!item.videoInfo || !item.doc)
      return null;
    let videoInfo = item.videoInfo, mediaId = item.doc.id;
    if (!videoInfo.year || videoInfo.year === 0 || videoInfo.subTitle === "全网搜" || videoInfo.playFlag === 2)
      return null;
    let title = videoInfo.title.replace(/<em>/g, "").replace(/<\/em>/g, "");
    if (!title || !mediaId)
      return null;
    let contentType = videoInfo.typeName;
    if (contentType.includes("短剧") || !["电视剧", "动漫", "电影", "纪录片", "综艺", "综艺节目"].includes(contentType))
      return null;
    let mediaType = contentType, is3D = false, is2D = false;
    videoInfo.coverDoc && (videoInfo.coverDoc.richTags && Array.isArray(videoInfo.coverDoc.richTags) && videoInfo.coverDoc.richTags.forEach((tag) => {
      tag.text && tag.text.includes("3D") && (is3D = true), tag.text && tag.text.includes("2D") && (is2D = true);
    }), videoInfo.coverDoc.tags && Array.isArray(videoInfo.coverDoc.tags) && videoInfo.coverDoc.tags.forEach((tag) => {
      tag && tag.includes("3D") && (is3D = true), tag && tag.includes("2D") && (is2D = true);
    })), is3D ? mediaType = "3D" + mediaType : is2D && (mediaType = "2D" + mediaType);
    let allSites = (videoInfo.playSites || []).concat(videoInfo.episodeSites || []);
    if (allSites.length > 0 && !allSites.some((site) => site.enName === "qq") || contentType === "电影" && ["花絮", "彩蛋", "幕后", "独家", "解说", "特辑", "探班", "拍摄", "制作", "导演", "记录", "回顾", "盘点", "混剪", "解析", "抢先"].some((kw) => title.includes(kw)))
      return null;
    let episodeCount = contentType === "电影" ? 1 : videoInfo.subjectDoc ? videoInfo.subjectDoc.videoNum : 0, aliases = this.extractAliasesFromHintWords(videoInfo.hintWords).filter((alias) => alias !== title);
    return {
      provider: "tencent",
      mediaId,
      title,
      aliases,
      type: mediaType,
      year: videoInfo.year,
      imageUrl: videoInfo.imgUrl,
      episodeCount
    };
  }
  async search(keyword) {
    try {
      log("info", `[tencent] 开始搜索: ${keyword}`);
      let searchUrl = "https://pbaccess.video.qq.com/trpc.videosearch.mobile_search.MultiTerminalSearch/MbSearch?vplatform=2", payload = {
        version: "25071701",
        clientType: 1,
        filterValue: "",
        uuid: "0379274D-05A0-4EB6-A89C-878C9A460426",
        query: keyword,
        retry: 0,
        pagenum: 0,
        isPrefetch: true,
        pagesize: 30,
        queryFrom: 0,
        searchDatakey: "",
        transInfo: "",
        isneedQc: true,
        preQid: "",
        adClientInfo: "",
        extraInfo: {
          multi_terminal_pc: "1",
          themeType: "1",
          sugRelatedIds: "{}",
          appVersion: ""
        }
      }, headers = {
        "Content-Type": "application/json",
        Origin: "https://v.qq.com",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        Referer: `https://v.qq.com/x/search/?q=${encodeURIComponent(keyword)}&stag=&smartbox_ab=`,
        H38: "220496a1fb1498325e9be6d938",
        H42: "335a00a80ab9bbbef56793d8e7a97e87b9341dee34ebd83d61afc0cdb303214caaece3",
        Uk: "8e91af25d3af99d0f0640327e7307666",
        Cookie: "tvfe_boss_uuid=ee8f05103d59226f; pgv_pvid=3155633511; video_platform=2; ptag=v_qq_com; main_login=qq"
      }, response = await httpPost(searchUrl, JSON.stringify(payload), { headers });
      if (!response || !response.data)
        return log("info", "[tencent] 搜索响应为空"), [];
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (data.ret !== 0)
        return log("error", `[tencent] API返回错误: ${data.msg} (ret: ${data.ret})`), [];
      let itemList = [];
      if (data.data && data.data.areaBoxList) {
        for (let box of data.data.areaBoxList)
          if (box.boxId === "MainNeed" && box.itemList) {
            log("info", `[tencent] 从 MainNeed box 找到 ${box.itemList.length} 个项目`), itemList = box.itemList;
            break;
          }
      }
      if (itemList.length === 0 && data.data && data.data.normalList && data.data.normalList.itemList && (log("info", "[tencent] MainNeed box 未找到，使用 normalList"), itemList = data.data.normalList.itemList), data.data && Array.isArray(data.data.areaBoxList)) {
        let seenIds = new Set(itemList.map((item) => item?.doc?.id).filter(Boolean));
        for (let box of data.data.areaBoxList) {
          let boxTitle = (Array.isArray(box?.boxTitle?.boxTitles) ? box.boxTitle.boxTitles : []).map((title) => String(title).replace(/<[^>]+>/g, "").trim()).find((title) => this.isRelatedBoxTitle(title, keyword));
          if (!boxTitle) continue;
          let matchedItems = this.filterRelatedItems(box, keyword), relatedItems = matchedItems.filter((item) => {
            let id = item?.doc?.id;
            return !id || seenIds.has(id) ? false : (seenIds.add(id), true);
          });
          relatedItems.length > 0 ? (log("info", `[tencent] 追加「${boxTitle}」分区中匹配 "${keyword}" 的 ${relatedItems.length} 个项目`), itemList = [...itemList, ...relatedItems]) : matchedItems.length > 0 ? log("info", `[tencent] 「${boxTitle}」分区中匹配 "${keyword}" 的项目均已存在于搜索结果`) : log("info", `[tencent] 「${boxTitle}」分区中无匹配 "${keyword}" 的项目`);
        }
      }
      if (itemList.length === 0)
        return log("info", "[tencent] 搜索无结果"), [];
      let results = [];
      for (let item of itemList) {
        let filtered = this.filterTencentSearchItem(item, keyword);
        if (filtered) {
          let chapters = this.extractChapterContexts(item.videoInfo);
          chapters.length > 0 && (filtered.chapterContexts = chapters), results.push(filtered);
        }
      }
      return log("info", `[tencent] 搜索找到 ${results.length} 个有效结果`), results;
    } catch (error) {
      return log("error", "[tencent] 搜索出错:", error.message), [];
    }
  }
  // 从 videoInfo 的 episodeSites/playSites 中提取各季章节标题，用于综艺等多季内容逐季补全分集
  extractChapterContexts(videoInfo) {
    let chapters = [];
    if (!videoInfo) return chapters;
    let sites = [...videoInfo.episodeSites || [], ...videoInfo.playSites || []];
    for (let site of sites)
      if (site && site.chapterInfo && Array.isArray(site.chapterInfo.chapters))
        for (let ch of site.chapterInfo.chapters)
          ch && ch.title && chapters.push({ title: ch.title });
    return chapters;
  }
  // 子分类式章节仅取“正片”子分类：该值直接作为请求参数 chapter_name 发往分页接口，
  // 与 tabs 分页路径以 chapter_name=正片 标识正片的方式一致；其余子分类（花絮/直播回放/彩蛋等）不请求。
  isZhengpianChapter(ch) {
    return !!ch && ch.title === "正片";
  }
  // 将季标题(如 2021冬)转为可排序的时间键，用于多季按时间先后排列；
  // 取标题中首个四位年份为高位，并以 春=1/夏=2/秋=3/冬=4 的播出季序为低位。
  seasonOrderKey(title) {
    if (!title) return 0;
    let yearMatch = title.match(/(?:19|20)\d{2}/), year = yearMatch ? parseInt(yearMatch[0], 10) : 0, seasonWeight = { 春: 1, 夏: 2, 秋: 3, 冬: 4 }, season = 0;
    for (let name of Object.keys(seasonWeight))
      if (title.includes(name)) {
        season = seasonWeight[name];
        break;
      }
    return year * 10 + season;
  }
  // 按分页 tabs 下发的 page_context 结构构造章节请求参数；
  // chapterInfo 自带的 pageContext 缺少 cid/page_num/req_type 等必填项，服务端会忽略并回落默认视图
  buildChapterPageContext(cid, chapterName, pageNum) {
    return `lid=&cid=${cid}&page_num=${pageNum}&page_size=30&id_type=1&req_type=6&req_from=web_vsite&req_from_second_type=&detail_page_type=1&year=&tab_type=4&chapter_name=${chapterName}&is_nocopyright=false`;
  }
  // 从分集接口的 item_params 中提取标题相关字段，供 buildEpisodeTitle 统一组装。
  // 腾讯各字段含义：
  //   play_title     —— 展示用标题，连续剧为「兰香如故 第01集」，综艺为「第1期：xxx」
  //   video_subtitle —— 该集副标题（如「寒山图解生存厄 寒舍三人盼新生」），电影/综艺常为空
  //   union_title    —— 内部标题，连续剧多为「兰香如故_01」（不含集标题），仅作兜底
  //   c_title_output / title —— 纯集号（如 "01" / "1"），或在综艺中与 union_title 相同
  extractEpisodeMeta(itemParams) {
    let p = itemParams || {};
    return {
      vid: p.vid,
      title: p.title,
      unionTitle: p.union_title || p.title,
      playTitle: p.play_title || "",
      videoSubtitle: p.video_subtitle || "",
      cTitleOutput: p.c_title_output || ""
    };
  }
  // 「兰香如故_01」->「兰香如故 第1集」；兼容纯数字集号（如 "01"）
  normalizeUnionTitle(unionTitle) {
    if (unionTitle == null) return "";
    let value = String(unionTitle).trim();
    if (!value) return "";
    let m = value.match(/^(.*?)_0*(\d+)$/);
    return m && m[1] ? `${m[1]} 第${m[2]}集` : this.formatEpisodeNumber(value);
  }
  // 纯数字集号统一补成「第N集」，非纯数字标题原样返回
  formatEpisodeNumber(value) {
    if (value == null) return "";
    let text = String(value).trim();
    return /^\d+$/.test(text) ? `第${Number.parseInt(text, 10)}集` : text;
  }
  /**
   * 组装分集显示标题，与 iqiyi/youku 源保持一致的「集数 + 标题」形态。
   *
   * 原先仅取 union_title，连续剧只能显示「兰香如故_01」——只有集号、没有集标题，
   * 与 iqiyi 的「南部档案第1集 你俩掉进邪神洞」差距明显。改为：
   *   主标题 play_title（自带剧名与集数）> union_title 规范化 > c_title_output > title
   *   再追加 video_subtitle 作为集标题（已包含时跳过）
   *
   * @param {object} ep allEpisodes 中的分集对象
   * @param {string} [animeTitle] 条目标题，提供时剥离集标题开头的剧名与版本标注
   * @returns {string} 组装后的标题，全部字段缺失时返回空串
   */
  buildEpisodeTitle(ep, animeTitle = "") {
    if (!ep) return "";
    let playTitle = typeof ep.playTitle == "string" ? ep.playTitle.trim() : "", subtitle = typeof ep.videoSubtitle == "string" ? ep.videoSubtitle.trim() : "", cTitleOutput = typeof ep.cTitleOutput == "string" ? ep.cTitleOutput.trim() : "", title = typeof ep.title == "string" ? ep.title.trim() : "", base = playTitle || this.normalizeUnionTitle(ep.unionTitle) || this.formatEpisodeNumber(cTitleOutput) || this.formatEpisodeNumber(title);
    return base ? (base = base.replace(/第0+(\d+)([集话回期])/g, "第$1$2"), subtitle && !base.includes(subtitle) && (base = `${base} ${subtitle}`), this.stripAnimePrefix(base, animeTitle) || base) : "";
  }
  // 去掉集标题开头的剧名与紧随其后的版本标注，无匹配时返回空串
  stripAnimePrefix(title, animeTitle) {
    if (!title || !animeTitle) return "";
    let baseTitle = stripDubVersionLabel(animeTitle);
    if (!baseTitle || !title.startsWith(baseTitle)) return "";
    let rest = title.slice(baseTitle.length).replace(/^\s*(?:\[[^\]]*\]|（[^）]*）|\([^)]*\))\s*/, "");
    return /[集话話回期]|\d/.test(rest) ? rest.trim() : "";
  }
  async getEpisodes(id, chapterContexts = []) {
    try {
      log("info", `[tencent] 获取分集列表: cid=${id}`);
      let episodesUrl = "https://pbaccess.video.qq.com/trpc.universal_backend_service.page_server_rpc.PageServer/GetPageData?video_appid=3000010&vversion_name=8.2.96&vversion_platform=2", payload = {
        has_cache: 1,
        page_params: {
          req_from: "web_vsite",
          page_id: "vsite_episode_list",
          page_type: "detail_operation",
          id_type: "1",
          page_size: "",
          cid: id,
          vid: "",
          lid: "",
          page_num: "",
          page_context: `cid=${id}&detail_page_type=1&req_from=web_vsite&req_from_second_type=&req_type=0`,
          detail_page_type: "1"
        }
      }, headers = {
        "Content-Type": "application/json",
        Origin: "https://v.qq.com",
        Referer: `https://v.qq.com/x/cover/${id}.html`,
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/537.36 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
        Accept: "application/json",
        "Accept-Language": "zh-CN,zh;q=0.9"
      }, response = await httpPost(episodesUrl, JSON.stringify(payload), { headers });
      if (!response || !response.data)
        return log("info", "[tencent] 分集响应为空"), [];
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (data.ret !== 0)
        return log("error", `[tencent] 分集API返回错误: ret=${data.ret}`), [];
      let tabs = [];
      if (data.data && data.data.module_list_datas)
        for (let moduleListData of data.data.module_list_datas) {
          for (let moduleData of moduleListData.module_datas)
            if (moduleData.module_params && moduleData.module_params.tabs)
              try {
                tabs = JSON.parse(moduleData.module_params.tabs);
                break;
              } catch (e) {
                log("error", "[tencent] 解析tabs失败:", e.message);
              }
          if (tabs.length > 0) break;
        }
      let allEpisodes = [], seenVids = /* @__PURE__ */ new Set();
      if (tabs.length === 0) {
        if (log("info", "[tencent] 未找到分页信息,尝试从初始响应中提取分集"), data.data && data.data.module_list_datas) {
          for (let moduleListData of data.data.module_list_datas)
            for (let moduleData of moduleListData.module_datas)
              if (moduleData.item_data_lists && moduleData.item_data_lists.item_datas)
                for (let item of moduleData.item_data_lists.item_datas)
                  item.item_params && item.item_params.vid && item.item_params.is_trailer !== "1" && (seenVids.has(item.item_params.vid) || (seenVids.add(item.item_params.vid), allEpisodes.push(this.extractEpisodeMeta(item.item_params))));
        }
        if (chapterContexts.length > 0) {
          let zhengpianChapters = chapterContexts.filter((ch) => this.isZhengpianChapter(ch)), targetChapters = zhengpianChapters.length > 0 ? zhengpianChapters : chapterContexts, orderedChapters = zhengpianChapters.length > 0 ? targetChapters : targetChapters.slice().sort((a, b) => this.seasonOrderKey(a.title) - this.seasonOrderKey(b.title));
          for (let ch of orderedChapters)
            try {
              let seasonEpisodes = [], pageNum = 0, hasNext = true;
              for (; hasNext; ) {
                let chapterPayload = {
                  has_cache: 1,
                  page_params: {
                    req_from: "web_vsite",
                    page_id: "vsite_episode_list",
                    page_type: "detail_operation",
                    id_type: "1",
                    page_size: "",
                    cid: id,
                    vid: "",
                    lid: "",
                    page_num: "",
                    page_context: this.buildChapterPageContext(id, ch.title, pageNum),
                    detail_page_type: "1"
                  }
                }, chapterResponse = await httpPost(episodesUrl, JSON.stringify(chapterPayload), { headers });
                if (!chapterResponse || !chapterResponse.data) break;
                let chapterData = typeof chapterResponse.data == "string" ? JSON.parse(chapterResponse.data) : chapterResponse.data;
                if (chapterData.ret !== 0 || !chapterData.data) break;
                hasNext = false;
                let pageItemCount = 0;
                if (chapterData.data.module_list_datas)
                  for (let moduleListData of chapterData.data.module_list_datas)
                    for (let moduleData of moduleListData.module_datas) {
                      let hasNextFlag = moduleData.module_params && moduleData.module_params.has_next;
                      if ((hasNextFlag === true || hasNextFlag === "true") && (hasNext = true), moduleData.item_data_lists && moduleData.item_data_lists.item_datas)
                        for (let item of moduleData.item_data_lists.item_datas)
                          item.item_params && item.item_params.vid && item.item_params.is_trailer !== "1" && (pageItemCount++, seasonEpisodes.push({
                            ...this.extractEpisodeMeta(item.item_params),
                            order: parseInt(item.item_params.episode_on_chapter, 10) || 0
                          }));
                    }
                if (pageItemCount === 0) break;
                pageNum++;
              }
              seasonEpisodes.sort((a, b) => a.order - b.order);
              for (let ep of seasonEpisodes) {
                if (seenVids.has(ep.vid)) continue;
                seenVids.add(ep.vid);
                let { order, ...epMeta } = ep;
                allEpisodes.push(epMeta);
              }
            } catch (error) {
              log("error", `[tencent] 分季分集请求失败: ${error.message}`);
            }
        }
        if (allEpisodes.length === 0)
          return log("info", "[tencent] 初始响应中也未找到分集信息"), [];
        log("info", `[tencent] 共获取 ${allEpisodes.length} 集(含多季合并)`);
      } else {
        log("info", `[tencent] 找到 ${tabs.length} 个分页`);
        for (let tab of tabs) {
          if (!tab.page_context) continue;
          let tabPayload = {
            has_cache: 1,
            page_params: {
              req_from: "web_vsite",
              page_id: "vsite_episode_list",
              page_type: "detail_operation",
              id_type: "1",
              page_size: "",
              cid: id,
              vid: "",
              lid: "",
              page_num: "",
              page_context: tab.page_context,
              detail_page_type: "1"
            }
          }, tabResponse = await httpPost(episodesUrl, JSON.stringify(tabPayload), { headers });
          if (!tabResponse || !tabResponse.data) continue;
          let tabData = typeof tabResponse.data == "string" ? JSON.parse(tabResponse.data) : tabResponse.data;
          if (!(tabData.ret !== 0 || !tabData.data) && tabData.data.module_list_datas) {
            for (let moduleListData of tabData.data.module_list_datas)
              for (let moduleData of moduleListData.module_datas)
                if (moduleData.item_data_lists && moduleData.item_data_lists.item_datas)
                  for (let item of moduleData.item_data_lists.item_datas)
                    item.item_params && item.item_params.vid && item.item_params.is_trailer !== "1" && allEpisodes.push(this.extractEpisodeMeta(item.item_params));
          }
        }
      }
      return log("info", `[tencent] 共获取 ${allEpisodes.length} 集`), allEpisodes;
    } catch (error) {
      return log("error", "[tencent] 获取分集出错:", error.message), [];
    }
  }
  /**
   * 处理搜索结果
   * @param {Array} sourceAnimes 原始数据
   * @param {string} queryTitle 关键词
   * @param {Array} curAnimes 结果池
   * @param {Map|null} detailStore 详情缓存
   * @param {number|null} querySeason 目标季度
   */
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [];
    if (!sourceAnimes || !Array.isArray(sourceAnimes))
      return log("error", "[tencent] sourceAnimes is not a valid array"), [];
    let filteredAnimes = sourceAnimes.filter((s) => this.titleOrAliasMatches(s, queryTitle, querySeason)), resolvedQuerySeason = querySeason !== null ? querySeason : getExplicitSeasonNumber(queryTitle);
    if (resolvedQuerySeason !== null) {
      let seasonFiltered = filteredAnimes.filter((anime) => {
        let s = extractSeasonNumberFromAnimeTitle(anime.title).season;
        return s === resolvedQuerySeason || resolvedQuerySeason === 1 && s === null;
      });
      seasonFiltered.length > 0 && (filteredAnimes = seasonFiltered, log("info", `[tencent] 结果已命中目标季(第${resolvedQuerySeason}季)，跳过非目标季相关请求`));
    }
    let processTencentAnimes = await Promise.all(
      filteredAnimes.map(async (anime) => {
        try {
          let eps = await this.getEpisodes(anime.mediaId, anime.chapterContexts), links = [];
          for (let i2 = 0; i2 < eps.length; i2++) {
            let ep = eps[i2], epTitle = this.buildEpisodeTitle(ep, anime.fromDouban ? anime.title : "") || `第${i2 + 1}集`, fullUrl = `https://v.qq.com/x/cover/${anime.mediaId}/${ep.vid}.html`;
            links.push({
              name: (i2 + 1).toString(),
              url: fullUrl,
              title: `【qq】 ${epTitle}`
            });
          }
          if (links.length > 0) {
            let firstEpTitle = [eps[0].playTitle, eps[0].unionTitle, eps[0].title].filter(Boolean).join(" ") || "第1集", displayTitle = withDubVersionLabel(anime.title, firstEpTitle), transformedAnime = {
              animeId: convertToAsciiSum(anime.mediaId),
              bangumiId: anime.mediaId,
              animeTitle: `${formatDubVersionTitle(displayTitle)}(${anime.year})【${anime.type}】from tencent`,
              type: anime.type,
              typeDescription: anime.type,
              imageUrl: anime.imageUrl,
              startDate: generateValidStartDate(anime.year),
              episodeCount: links.length,
              rating: 0,
              isFavorited: true,
              source: "tencent",
              aliases: anime.aliases || []
            };
            tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
          }
        } catch (error) {
          log("error", `[tencent] Error processing anime: ${error.message}`);
        }
      })
    );
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), processTencentAnimes;
  }
  // 提取vid的公共函数
  extractVid(id) {
    let vid = id;
    if (typeof id == "string" && (id.startsWith("http") || id.includes("vid="))) {
      let queryMatch = id.match(/[?&]vid=([^&]+)/);
      if (queryMatch)
        vid = queryMatch[1];
      else {
        let pathParts = id.split("/");
        vid = pathParts[pathParts.length - 1].split(".")[0];
      }
    }
    return vid;
  }
  async getEpisodeDanmu(id) {
    log("info", "[tencent] 开始从本地请求腾讯视频弹幕...", id);
    let vid = this.extractVid(id);
    log("info", `[tencent] vid: ${vid}`);
    let res;
    try {
      res = await httpGet(id, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
    } catch (error) {
      return log("error", "[tencent] 请求页面失败:", error), [];
    }
    let titleMatch = res.data.match(/<title[^>]*>(.*?)<\/title>/i), title = titleMatch ? titleMatch[1].split("_")[0] : "未知标题";
    log("info", `[tencent] 标题: ${title}`);
    let segmentResult = await this.getEpisodeDanmuSegments(id, false);
    if (!segmentResult || !segmentResult.segmentList || segmentResult.segmentList.length === 0)
      return [];
    let segmentList = segmentResult.segmentList;
    log("info", `[tencent] 弹幕分段数量: ${segmentList.length}`);
    let concurrency = Math.max(1, Number(globals.tencentConcurrency) || 100), contents = [], fulfilledCount = 0;
    for (let batchStart = 0; batchStart < segmentList.length; batchStart += concurrency) {
      let batch = segmentList.slice(batchStart, batchStart + concurrency), batchPromises = batch.map(async (segment) => {
        let response = await httpGet(segment.url, {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
          },
          retries: 1
        });
        if (!response || !response.data) return [];
        let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
        return Array.isArray(data?.barrage_list) ? data.barrage_list : [];
      }), batchResults = await Promise.allSettled(batchPromises);
      for (let batchIndex = 0; batchIndex < batch.length; batchIndex++) {
        let result = batchResults[batchIndex], segment = batch[batchIndex], segmentIndex = batchStart + batchIndex + 1;
        result.status === "fulfilled" ? (fulfilledCount++, contents.push(...result.value)) : log("warn", `[tencent] 第 ${segmentIndex} 个分片请求失败: ${result.reason?.message || result.reason}（${segment.segment_start}-${segment.segment_end}s）`);
      }
    }
    return log("info", `[tencent] 分段下载完成: ${fulfilledCount}/${segmentList.length}` + (fulfilledCount < segmentList.length ? `，失败 ${segmentList.length - fulfilledCount} 段` : "")), printFirst200Chars(contents), contents;
  }
  /**
   * 获取视频真实时长（秒）
   *
   * 腾讯弹幕分片接口(base)只提供按 30s 对齐的分片边界，末段 segment_end 是分片桶的
   * 上边界（会把片尾广告/占位时长也算进去），并非正片真实时长。
   * vv.video.qq.com/getinfo 的 vl.vi[0].td 才是权威的视频总时长。
   *
   * @param {string} vid - 视频 vid
   * @returns {Promise<number>} 视频时长（秒），拿不到时返回 0
   */
  async getVideoDuration(vid) {
    if (!vid) return 0;
    try {
      let infoUrl = `https://vv.video.qq.com/getinfo?vids=${encodeURIComponent(vid)}&platform=101001&charge=0&otype=json&defn=shd&defaultfmt=auto&defnpayver=0&spsrt=1`, res = await httpGet(infoUrl, {
        // 时长是可选信息，超时后直接回落到分片边界，避免拖慢弹幕请求
        timeout: 3e3,
        headers: {
          "Content-Type": "application/json",
          Origin: "https://v.qq.com",
          Referer: `https://v.qq.com/x/cover/${vid}.html`,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
      });
      if (!res || !res.data) return 0;
      let data = res.data;
      if (typeof res.data == "string") {
        let braceIndex = res.data.indexOf("{");
        if (braceIndex === -1) return 0;
        data = JSON.parse(res.data.slice(braceIndex).replace(/;?\s*$/, ""));
      }
      let td2 = Number(data?.vl?.vi?.[0]?.td);
      return !Number.isFinite(td2) || td2 <= 0 ? (log("info", `[tencent] getinfo 未返回有效 td 字段: ${data?.vl?.vi?.[0]?.td}`), 0) : (log("info", `[tencent] 视频真实时长(td): ${td2}s`), td2);
    } catch (error) {
      return log("error", "[tencent] 获取视频真实时长失败:", error.message), 0;
    }
  }
  async getEpisodeDanmuSegments(id, includeDuration = true) {
    log("info", "[tencent] 获取腾讯视频弹幕分段列表...", id);
    let api_danmaku_base = "https://dm.video.qq.com/barrage/base/", api_danmaku_segment = "https://dm.video.qq.com/barrage/segment/", vid = this.extractVid(id);
    log("info", `[tencent] 获取弹幕分段列表 - vid: ${vid}`);
    let durationPromise = includeDuration ? this.getVideoDuration(vid) : null, res;
    try {
      res = await httpGet(api_danmaku_base + vid, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
    } catch (error) {
      return error.response?.status === 404 ? new SegmentListResponse({
        type: "qq",
        segmentList: []
      }) : (log("error", "[tencent] 请求弹幕基础数据失败:", error), new SegmentListResponse({
        type: "qq",
        segmentList: []
      }));
    }
    let data = typeof res.data == "string" ? JSON.parse(res.data) : res.data, segmentList = [], segmentItems = Object.values(data.segment_index);
    for (let item of segmentItems)
      segmentList.push({
        type: "qq",
        segment_start: (Number(item.segment_start) || 0) / 1e3,
        segment_end: (Number(item.segment_name.split("/").pop()) || 0) / 1e3,
        url: `${api_danmaku_segment}${vid}/${item.segment_name}`
      });
    let videoDuration = durationPromise ? await durationPromise : 0;
    return new SegmentListResponse({
      type: "qq",
      duration: videoDuration,
      segmentList
    });
  }
  async getEpisodeSegmentDanmu(segment) {
    try {
      let response = await httpGet(segment.url, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        },
        retries: 1
      }), contents = [];
      if (response && response.data) {
        let parsedData = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
        contents.push(...parsedData.barrage_list);
      }
      return contents;
    } catch (error) {
      throw log("error", "[tencent] 请求分片弹幕失败:", error), error;
    }
  }
  buildDanAnyPayload(comments) {
    return {
      adapterId: "dan_any.adapter.tencent-json",
      payload: { barrage_list: comments },
      options: { platformTag: "qq", extractLikes: true, preserveGradient: true }
    };
  }
  formatComments(comments) {
    return comments.map((item) => {
      let content = {
        timepoint: item.time_offset / 1e3,
        ct: 1,
        size: 25,
        color: 16777215,
        unixtime: Math.floor(Date.now() / 1e3),
        uid: 0,
        content: item.content
      };
      if (item.content_style && item.content_style !== "")
        try {
          let content_style = JSON.parse(item.content_style);
          content_style.gradient_colors && content_style.gradient_colors.length > 0 ? content.color = parseInt(content_style.gradient_colors[0].replace("#", ""), 16) : content_style.color && content_style.color !== "ffffff" && (content.color = parseInt(content_style.color.replace("#", ""), 16)), content_style.position === 2 ? content.ct = 5 : content_style.position === 3 && (content.ct = 4);
        } catch {
        }
      return content.like = parseInt(item.up_count) || 0, content;
    });
  }
}, __name(_l, "TencentSource"), _l);
var _IqiyiSource = (_m = class extends BaseSource {
  /**
   * 搜索爱奇艺内容
   * @param {string} keyword - 搜索关键词
   * @returns {Promise<Array>} 搜索结果数组
   */
  async search(keyword) {
    try {
      log("info", `[iqiyi] 开始搜索: ${keyword}`);
      let params = {
        key: keyword,
        current_page: "1",
        mode: "1",
        source: "input",
        suggest: "",
        pcv: "13.074.22699",
        version: "13.074.22699",
        pageNum: "1",
        pageSize: "25",
        pu: "",
        u: "f6440fc5d919dca1aea12b6aff56e1c7",
        scale: "200",
        token: "",
        userVip: "0",
        conduit: "",
        vipType: "-1",
        os: "",
        osShortName: "win10",
        dataType: "",
        appMode: "",
        ad: JSON.stringify({ lm: 3, azd: 1000000000951, azt: 733, position: "feed" }),
        adExt: JSON.stringify({ r: "2.1.5-ares6-pure" })
      }, url = `https://mesh.if.iqiyi.com/portal/lw/search/homePageV3?${buildQueryString(params)}`, doSearch = /* @__PURE__ */ __name(async (bypassCache = false) => {
        let resp = await httpGet(url, {
          headers: {
            accept: "*/*",
            origin: "https://www.iqiyi.com",
            referer: "https://www.iqiyi.com/",
            "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
          },
          bypassCache
        });
        return !resp || !resp.data ? null : typeof resp.data == "string" ? JSON.parse(resp.data) : resp.data;
      }, "doSearch"), MAX_RETRIES = 3, data = await doSearch();
      for (let attempt = 0; attempt < MAX_RETRIES && (!data || data.code === "-1"); attempt++) {
        let reason = data ? `搜索接口风控 (code=${data.code})` : "搜索响应为空";
        log("info", `[iqiyi] ${reason}，等待 3 秒后重试 (${attempt + 1}/${MAX_RETRIES})`), await new Promise((r) => setTimeout(r, 3e3)), data = await doSearch(true);
      }
      if (!data)
        return log("info", "[iqiyi] 搜索响应为空"), [];
      if (data.code === "-1")
        return log("info", "[iqiyi] 搜索接口风控 (code=-1)，重试后仍失败"), log("info", `[iqiyi] 搜索原始数据: ${JSON.stringify(data)}`), [];
      if (!data.data || !data.data.templates)
        return log("info", "[iqiyi] 搜索无结果"), log("info", `[iqiyi] 搜索原始数据: ${JSON.stringify(data)}`), [];
      let results = [], templates = data.data.templates;
      for (let template of templates) {
        let albumsToProcess = [];
        template.template === 112 && template.intentAlbumInfos ? (log("info", `[iqiyi] 找到意图卡片 (template 112)，处理 ${template.intentAlbumInfos.length} 个结果`), albumsToProcess = template.intentAlbumInfos) : [101, 102, 103].includes(template.template) && template.albumInfo && (log("info", `[iqiyi] 找到普通结果卡片 (template ${template.template})`), albumsToProcess = [template.albumInfo]);
        for (let album of albumsToProcess) {
          let filtered = this._filterIqiyiSearchItem(album, keyword);
          filtered && results.push(filtered);
        }
      }
      return log("info", `[iqiyi] 搜索找到 ${results.length} 个有效结果`), results;
    } catch (error) {
      return log("error", "[iqiyi] 搜索出错:", error.message), [];
    }
  }
  /**
   * 过滤爱奇艺搜索项
   * @param {Object} album - 搜索结果专辑信息
   * @param {string} keyword - 搜索关键词
   * @returns {Object|null} 过滤后的结果
   */
  _filterIqiyiSearchItem(album, keyword) {
    if (!album.title)
      return null;
    if (album.btnText === "外站付费播放")
      return log("info", `[iqiyi] 过滤掉外站付费播放内容: ${album.title}`), null;
    let channel = album.channel || "", mediaType = "电视剧";
    if (channel.includes("电影"))
      mediaType = "电影";
    else if (channel.includes("动漫"))
      mediaType = "动漫";
    else if (channel.includes("综艺"))
      mediaType = "综艺";
    else if (channel.includes("纪录片"))
      mediaType = "纪录片";
    else if (channel.includes("电视剧"))
      mediaType = "电视剧";
    else
      return null;
    let is3D = false, is2D = false;
    if (album.metaTags && Array.isArray(album.metaTags) && album.metaTags.forEach((tag) => {
      tag.name === "3D" && (is3D = true), tag.name === "2D" && (is2D = true);
    }), album.baseTags && Array.isArray(album.baseTags) && album.baseTags.forEach((tag) => {
      tag.value === "3D" && (is3D = true), tag.value === "2D" && (is2D = true);
    }), is3D ? mediaType = "3D" + mediaType : is2D && (mediaType = "2D" + mediaType), mediaType.includes("电影")) {
      let qipuId = album.qipuId || album.playQipuId;
      if (!qipuId)
        return log("info", `[iqiyi] 电影缺少 qipuId: ${album.title}`), null;
      let year2 = null, yearStr2 = album.year && (album.year.value || album.year.name) || album.superscript;
      yearStr2 && typeof yearStr2 == "string" && /^\d{4}$/.test(yearStr2) && (year2 = parseInt(yearStr2));
      let cleanedTitle2 = album.title.replace(/<[^>]+>/g, "").replace(/:/g, "：");
      return {
        provider: "iqiyi",
        mediaId: `movie_${qipuId}`,
        // 使用特殊前缀标识电影
        title: cleanedTitle2,
        type: mediaType,
        year: year2,
        imageUrl: album.img || album.imgH,
        episodeCount: 1,
        // 电影只有1集
        _qipuId: qipuId
        // 保存原始 qipuId 供后续使用
      };
    }
    let url = album.pageUrl;
    if (!url)
      return log("info", `[iqiyi] 非电影内容缺少 pageUrl: ${album.title}`), null;
    let linkIdMatch = url.match(/v_(\w+?)\.html/);
    if (!linkIdMatch)
      return log("info", `[iqiyi] 无法从 pageUrl 提取 link_id: ${url}`), null;
    let linkId = linkIdMatch[1], year = null, yearStr = album.year && (album.year.value || album.year.name) || album.superscript;
    yearStr && typeof yearStr == "string" && /^\d{4}$/.test(yearStr) && (year = parseInt(yearStr));
    let episodeCount = null;
    if (album.videos && album.videos.length > 0)
      episodeCount = album.videos.length;
    else if (album.subscriptContent) {
      let countMatch = album.subscriptContent.match(/(?:更新至|全|共)\s*(\d+)\s*(?:集|话|期)/);
      if (countMatch)
        episodeCount = parseInt(countMatch[1]);
      else {
        let simpleMatch = album.subscriptContent.trim().match(/^(\d+)$/);
        simpleMatch && (episodeCount = parseInt(simpleMatch[1]));
      }
    }
    let cleanedTitle = album.title.replace(/<[^>]+>/g, "").replace(/:/g, "：");
    return {
      provider: "iqiyi",
      mediaId: linkId,
      title: cleanedTitle,
      type: mediaType,
      year,
      imageUrl: album.img || album.imgH,
      episodeCount
    };
  }
  /**
   * 获取分集列表
   * @param {string} id - 视频 ID (link_id 或 movie_qipuId)
   * @param {number|null} querySeason - 目标季，指定时只获取该季分集
   * @param {Map|null} seasonAlbumCache - 跨多次调用共享的分季组数据缓存，避免同一分季组重复请求
   * @returns {Promise<Array>} 分集列表
   */
  async getEpisodes(id, querySeason = null, seasonAlbumCache = null) {
    try {
      if (log("info", `[iqiyi] 获取分集列表: media_id=${id}`), id.startsWith("movie_")) {
        let qipuId = id.substring(6);
        log("info", `[iqiyi] 电影类型，调用 base_info API 获取视频ID: qipuId=${qipuId}`);
        let videoId = await this._getMovieVideoId(qipuId);
        return videoId ? (log("info", `[iqiyi] 电影视频ID: ${videoId}`), [{
          id: videoId,
          title: "正片",
          order: 1,
          link: `https://www.iqiyi.com/v_${videoId}.html`
        }]) : (log("error", `[iqiyi] 无法获取电影的视频ID: qipuId=${qipuId}`), []);
      }
      let entityId = /^\d+$/.test(id) ? id : this._videoIdToEntityId(id);
      if (!entityId)
        return log("error", `[iqiyi] 无法将 media_id '${id}' 转换为 entity_id`), [];
      let data = await this._fetchBaseInfoData(entityId);
      if (!data || data.status_code !== 0 || !data.data || !data.data.template)
        return [];
      let allEpisodes = [], tabs = data.data.template.tabs || [];
      if (tabs.length === 0)
        return log("info", "[iqiyi] 未找到分集标签页"), [];
      let blocks = tabs[0].blocks || [], foundEpisodes = false, fetchedSeasons = seasonAlbumCache || /* @__PURE__ */ new Map();
      for (let block of blocks)
        if (block.bk_type === "video_list" && block.data?.data) {
          if (log("info", `[iqiyi] 找到 video_list 类型的分集数据块, bk_id: ${block.bk_id}`), !block.tag || !block.tag.includes("episodes")) {
            log("info", `[iqiyi] 跳过非分集块: ${block.bk_id}`);
            continue;
          }
          foundEpisodes = true;
          let dataGroups = block.data.data;
          if (!Array.isArray(dataGroups)) {
            log("warn", "[iqiyi] data.data 不是数组，跳过此块");
            continue;
          }
          for (let group of dataGroups)
            if (!(!group.videos || !Array.isArray(group.videos))) {
              for (let videoGroup of group.videos)
                if (!(!videoGroup.data || !Array.isArray(videoGroup.data)))
                  for (let epData of videoGroup.data) {
                    if (epData.content_type !== 1) continue;
                    let episode = this._buildEpisodeEntry(epData);
                    episode && allEpisodes.push(episode);
                  }
            }
        } else if (block.bk_type === "album_episodes" && block.data?.data) {
          log("info", "[iqiyi] 找到 album_episodes 类型的分集数据块"), foundEpisodes = true;
          let episodeGroups = block.data.data, selectedGroup = this._selectSeasonGroup(episodeGroups, querySeason);
          if (!selectedGroup) continue;
          let videosData = selectedGroup.videos;
          if (typeof videosData == "string") {
            let albumIdKey = selectedGroup.entity_id ? String(selectedGroup.entity_id) : videosData.match(/album_id=(\d+)/)?.[1] || videosData, seasonPromise = fetchedSeasons.get(albumIdKey);
            seasonPromise ? log("info", `[iqiyi] 分季组URL已获取过，跳过重复请求: ${albumIdKey}`) : (seasonPromise = (async () => {
              log("info", `[iqiyi] 发现分季组URL，正在获取: ${videosData}`);
              let seasonResponse = await httpGet(videosData);
              return typeof seasonResponse.data == "string" ? JSON.parse(seasonResponse.data) : seasonResponse.data;
            })(), fetchedSeasons.set(albumIdKey, seasonPromise));
            try {
              videosData = await seasonPromise;
            } catch (error) {
              fetchedSeasons.delete(albumIdKey), log("error", `[iqiyi] 获取分季组数据失败: ${error.message}`);
              continue;
            }
          }
          for (let epData of this._collectSeasonEpisodes(videosData)) {
            if (epData.content_type !== 1) continue;
            let episode = this._buildEpisodeEntry(epData);
            episode && allEpisodes.push(episode);
          }
        }
      if (!foundEpisodes)
        return log("info", "[iqiyi] 未找到分集数据块"), [];
      let uniqueEpisodes = Array.from(
        new Map(allEpisodes.map((ep) => [ep.id, ep])).values()
      );
      if (uniqueEpisodes.every((ep) => ep.order !== null) && new Set(uniqueEpisodes.map((ep) => ep.order)).size === uniqueEpisodes.length)
        uniqueEpisodes.sort((a, b) => a.order - b.order);
      else
        for (let episode of uniqueEpisodes) episode.order = null;
      return log("info", `[iqiyi] 成功获取 ${uniqueEpisodes.length} 个分集`), uniqueEpisodes;
    } catch (error) {
      return log("error", "[iqiyi] 获取分集出错:", error.message), [];
    }
  }
  /**
   * 请求分集列表接口并解析响应，接口返回空响应或结构残缺时最多重试两次
   * @param {string} entityId - 实体 id
   * @returns {Promise<Object|null>} 解析后的响应数据，失败返回 null
   */
  async _fetchBaseInfoData(entityId) {
    let params = {
      entity_id: entityId,
      device_id: "qd5fwuaj4hunxxdgzwkcqmefeb3ww5hx",
      auth_cookie: "",
      user_id: "0",
      vip_type: "-1",
      vip_status: "0",
      conduit_id: "",
      pcv: "13.082.22866",
      app_version: "13.082.22866",
      ext: "",
      app_mode: "standard",
      scale: "100",
      timestamp: String(Date.now()),
      src: "pca_tvg",
      os: "",
      ad_ext: '{"r":"2.2.0-ares6-pure"}'
    };
    params.sign = this._createSign(params);
    let url = `https://www.iqiyi.com/prelw/tvg/v2/lw/base_info?${buildQueryString(params)}`, MAX_EPISODE_RETRIES = 2, fetchEpisodeData = /* @__PURE__ */ __name(async (bypassCache = false) => {
      try {
        let resp = await httpGet(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Referer: "https://www.iqiyi.com/"
          },
          bypassCache
        });
        return !resp || !resp.data ? null : typeof resp.data == "string" ? JSON.parse(resp.data) : resp.data;
      } catch (error) {
        return log("error", `[iqiyi] 获取分集列表请求失败: ${error.message}`), null;
      }
    }, "fetchEpisodeData"), data = await fetchEpisodeData();
    for (let attempt = 0; attempt < MAX_EPISODE_RETRIES && (!data || data.status_code !== 0 || !data.data || !data.data.template); attempt++)
      log("info", `[iqiyi] 分集接口返回异常${data ? ` (status_code: ${data.status_code})` : " (响应为空或解析失败)"}，等待 3 秒后重试 (${attempt + 1}/${MAX_EPISODE_RETRIES})`), await new Promise((r) => setTimeout(r, 3e3)), data = await fetchEpisodeData(true);
    return !data || data.status_code !== 0 || !data.data || !data.data.template ? (log("error", `[iqiyi] 获取分集列表失败: ${data ? `status_code: ${data.status_code}` : "响应为空或解析失败"}`), null) : data;
  }
  /**
   * 组装分集标题：取接口的分集名，并在标题末尾补上副标题
   * @param {object} epData - 分集原始数据
   * @returns {string} 分集标题
   */
  _buildEpisodeTitle(epData) {
    let title = epData.short_display_name || epData.title || "未知分集", subtitle = epData.subtitle;
    return subtitle && !title.includes(subtitle) && (title = `${title} ${subtitle}`), title;
  }
  /**
   * 解析接口给出的集号；专辑未声明集号顺序时接口把 album_order 置为 0，
   * 这类分集没有可用的集数信息，按未提供处理
   * @param {*} albumOrder - 接口的 album_order
   * @returns {number|null} 正整数序号，未提供时为 null
   */
  _resolveEpisodeOrder(albumOrder) {
    let order = Number(albumOrder);
    return Number.isInteger(order) && order > 0 ? order : null;
  }
  /**
   * 将接口的分集数据转换为内部分集结构，缺少 tvid 或播放页地址时返回 null
   * @param {object} epData - 分集原始数据
   * @returns {{id: string, title: string, order: number|null, link: string}|null} 分集结构
   */
  _buildEpisodeEntry(epData) {
    let tvidMatch = (epData.play_url || "").match(/tvid=(\d+)/), link = epData.page_url;
    return !tvidMatch || !link ? null : {
      id: tvidMatch[1],
      title: this._buildEpisodeTitle(epData),
      order: this._resolveEpisodeOrder(epData.album_order),
      link
    };
  }
  /**
   * 选择分集分季组：条目自身的分季组以对象形式内联返回，其余分季组只给出 URL，
   * 同一个专辑的多个分季组属于不同季或不同版本，各自对应一个搜索结果
   * @param {Array} groups - 分季组数组
   * @param {number|null} querySeason - 目标季，未指定时为 null
   * @returns {object|null} 选中的分季组
   */
  _selectSeasonGroup(groups, querySeason) {
    let inlineGroups = groups.filter((group) => group.videos && typeof group.videos == "object");
    if (querySeason === null) return inlineGroups[0] || null;
    let seasonOf = /* @__PURE__ */ __name((group) => group.tab_name ? getExplicitSeasonNumber(group.tab_name) : null, "seasonOf");
    return inlineGroups.find((group) => seasonOf(group) === querySeason) || groups.find((group) => seasonOf(group) === querySeason) || inlineGroups[0] || null;
  }
  /**
   * 展开一季的分集数据：分季组数据按集数区间分段返回，分段可以是分集数组，
   * 也可以是带 data 的对象，分页形式则直接给出分集数组
   * @param {object} videosData - 分季组数据
   * @returns {Array} 分集原始数据数组
   */
  _collectSeasonEpisodes(videosData) {
    return !videosData || typeof videosData != "object" ? [] : videosData.feature_paged ? Object.values(videosData.feature_paged).flat() : (Array.isArray(videosData.data?.videos) ? videosData.data.videos : Object.values(videosData).filter((value) => value && typeof value == "object" && Array.isArray(value.data))).flatMap((segment) => Array.isArray(segment) ? segment : segment.data);
  }
  /**
   * 使分集标题中的集号与专辑声明的集号一致：标题缺集数时补齐、集数与声明不符时改写，
   * 集数置于作品名后面，与接口自带集数的分集保持同一格式；
   * 接口未提供集号时标题保持原样（接口偶发把个别分集的标题集号写错，如声明第 182 集而标题写第 183 集）
   * @param {string} title - 分集标题
   * @param {string} animeTitle - 所属作品名
   * @param {number|null} order - 专辑声明的集号
   * @returns {string} 含正确集数的分集标题
   */
  _ensureEpisodeNumber(title, animeTitle, order) {
    let episodeNumber = this._resolveEpisodeOrder(order);
    if (episodeNumber === null) return title;
    let titleNumber = extractEpisodeNumberFromTitle(title);
    if (titleNumber === null) {
      let animeName = extractAnimeTitle(animeTitle || ""), prefix = animeName && title.startsWith(animeName) ? animeName : "", rest = prefix ? title.slice(prefix.length).trim() : title;
      return prefix ? `${prefix} 第${episodeNumber}集 ${rest}`.trim() : `第${episodeNumber}集 ${rest}`.trim();
    }
    return titleNumber === episodeNumber ? title : title.replace(new RegExp(`第${titleNumber}([集话回])`), (_m2, unit) => `第${episodeNumber}${unit}`);
  }
  /**
   * 获取电影的视频ID（从 qipuId 获取正确的 video_id）
   * @param {string} qipuId - 电影的 qipuId
   * @returns {Promise<string|null>} 视频ID
   */
  async _getMovieVideoId(qipuId) {
    try {
      let params = {
        entity_id: qipuId,
        device_id: "qd5fwuaj4hunxxdgzwkcqmefeb3ww5hx",
        auth_cookie: "",
        user_id: "0",
        vip_type: "-1",
        vip_status: "0",
        conduit_id: "",
        pcv: "13.103.23529",
        app_version: "13.103.23529",
        ext: "",
        app_mode: "standard",
        scale: "125",
        timestamp: String(Date.now()),
        src: "pca_tvg",
        os: "",
        ad_ext: '{"r":"2.5.0-ares6-pure"}'
      };
      params.sign = this._createSign(params);
      let url = `https://mesh.if.iqiyi.com/tvg/v2/lw/base_info?${buildQueryString(params)}`;
      log("info", `[iqiyi] 请求电影详情: ${url}`);
      let response = await httpGet(url, {
        headers: {
          accept: "*/*",
          origin: "https://www.iqiyi.com",
          referer: "https://www.iqiyi.com/",
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
      });
      if (!response || !response.data)
        return log("error", "[iqiyi] base_info API 响应为空"), null;
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (data.data && data.data.base_data) {
        let baseData = data.data.base_data;
        if (baseData.share_url) {
          let match = baseData.share_url.match(/v_(\w+)\.html/);
          if (match)
            return log("info", `[iqiyi] 从 share_url 提取视频ID: ${match[1]}`), match[1];
        }
        if (baseData.page_url) {
          let match = baseData.page_url.match(/v_(\w+)\.html/);
          if (match)
            return log("info", `[iqiyi] 从 page_url 提取视频ID: ${match[1]}`), match[1];
        }
      }
      return log("info", `[iqiyi] 响应中未找到 v_xxx 格式视频ID，使用 entity_id: ${qipuId}`), log("info", `[iqiyi] 响应数据结构: ${JSON.stringify(data).substring(0, 1e3)}...`), qipuId;
    } catch (error) {
      return log("error", `[iqiyi] 获取电影视频ID时出错: ${error.message}`), null;
    }
  }
  /**
   * 将 video_id 转换为 entity_id
   * @param {string} videoId - 视频 ID
   * @returns {string|null} entity_id
   */
  _videoIdToEntityId(videoId) {
    try {
      let base36Decoded = parseInt(videoId, 36), xorResult = this._xorOperation(base36Decoded), finalResult = xorResult < 9e5 ? 100 * (xorResult + 9e5) : xorResult;
      return String(finalResult);
    } catch (error) {
      return log("error", `[iqiyi] 将 video_id '${videoId}' 转换为 entity_id 时出错: ${error.message}`), null;
    }
  }
  /**
   * 异或运算
   * @param {number} num - 输入数字
   * @returns {number} 异或结果
   */
  _xorOperation(num) {
    let numBinary = num.toString(2), keyBinary = _m.XOR_KEY.toString(2), numBits = numBinary.split("").reverse(), keyBits = keyBinary.split("").reverse(), resultBits = [], maxLen = Math.max(numBits.length, keyBits.length);
    for (let i2 = 0; i2 < maxLen; i2++) {
      let numBit = i2 < numBits.length ? numBits[i2] : "0", keyBit = i2 < keyBits.length ? keyBits[i2] : "0";
      numBit === "1" && keyBit === "1" ? resultBits.push("0") : numBit === "1" || keyBit === "1" ? resultBits.push("1") : resultBits.push("0");
    }
    let resultBinary = resultBits.reverse().join("");
    return resultBinary ? parseInt(resultBinary, 2) : 0;
  }
  /**
   * 为 API 生成签名
   * @param {Object} params - 请求参数
   * @returns {string} MD5 签名
   */
  _createSign(params) {
    let cleanParams = {};
    for (let key in params)
      key !== "sign" && (cleanParams[key] = params[key]);
    let sortedKeys = Object.keys(cleanParams).sort(), paramParts = [];
    for (let key of sortedKeys) {
      let value = cleanParams[key] === null || cleanParams[key] === void 0 ? "" : cleanParams[key];
      paramParts.push(`${key}=${value}`);
    }
    let signString = `${paramParts.join("&")}&${_m.KEY_NAME}=${_m.SECRET_KEY}`;
    return md5(signString).toUpperCase();
  }
  /**
   * 处理搜索结果
   * @param {Array} sourceAnimes 原始数据
   * @param {string} queryTitle 关键词
   * @param {Array} curAnimes 结果池
   * @param {Map|null} detailStore 详情缓存
   * @param {number|null} querySeason 目标季度
   */
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [];
    if (!sourceAnimes || !Array.isArray(sourceAnimes))
      return log("error", "[iqiyi] sourceAnimes is not a valid array"), [];
    let filteredAnimes = sourceAnimes.filter((s) => titleMatches(s.title, queryTitle, querySeason)), resolvedQuerySeason = querySeason !== null ? querySeason : getExplicitSeasonNumber(queryTitle);
    if (resolvedQuerySeason !== null) {
      let firstSeasonTitle = resolvedQuerySeason === 1 ? normalizeTitleForMatch(queryTitle).toLowerCase() : null, seasonFiltered = filteredAnimes.filter((anime) => {
        let { season } = extractSeasonNumberFromAnimeTitle(anime.title);
        return season === resolvedQuerySeason || resolvedQuerySeason === 1 && season === null ? true : firstSeasonTitle && normalizeTitleForMatch(anime.title).toLowerCase() === firstSeasonTitle && getExplicitSeasonNumber(anime.title) === null;
      });
      seasonFiltered.length > 0 && (filteredAnimes = seasonFiltered, log("info", `[iqiyi] 结果已命中目标季(第${resolvedQuerySeason}季)，跳过非目标季相关请求`));
    }
    let seasonAlbumCache = /* @__PURE__ */ new Map(), processIqiyiAnimes = await Promise.all(
      filteredAnimes.map(async (anime) => {
        try {
          let eps = await this.getEpisodes(anime.mediaId, resolvedQuerySeason, seasonAlbumCache), links = [];
          for (let [index, ep] of eps.entries()) {
            let fullUrl = ep.link || `https://www.iqiyi.com/v_${anime.mediaId}.html`;
            links.push({
              // 接口未声明集数顺序时按列表位置编号
              name: (ep.order ?? index + 1).toString(),
              url: fullUrl,
              title: `【qiyi】 ${this._ensureEpisodeNumber(ep.title, anime.title, ep.order)}`
            });
          }
          if (links.length > 0) {
            let displayTitle = anime.fromDouban ? withDubVersionLabel(anime.title, eps[0]?.title) : anime.title, transformedAnime = {
              animeId: convertToAsciiSum(anime.mediaId),
              bangumiId: anime.mediaId,
              animeTitle: `${formatDubVersionTitle(displayTitle)}(${anime.year || "N/A"})【${anime.type}】from iqiyi`,
              type: anime.type,
              typeDescription: anime.type,
              imageUrl: anime.imageUrl,
              startDate: generateValidStartDate(anime.year),
              episodeCount: links.length,
              rating: 0,
              isFavorited: true,
              source: "iqiyi"
            };
            tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
          }
        } catch (error) {
          log("error", `[iqiyi] Error processing anime: ${error.message}`);
        }
      })
    );
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), processIqiyiAnimes;
  }
  async getEpisodeDanmu(id) {
    log("info", "[iqiyi] 开始从本地请求爱奇艺弹幕...", id);
    let res;
    try {
      res = await httpGet(id, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
    } catch (error) {
      return log("error", "[iqiyi] 请求页面失败:", error), [];
    }
    let titleMatch = res.data.match(/<title[^>]*>(.*?)<\/title>/i), title = titleMatch ? titleMatch[1].split("_")[0] : "未知标题";
    log("info", `[iqiyi] 标题: ${title}`);
    let segmentResult = await this.getEpisodeDanmuSegments(id);
    if (!segmentResult || !segmentResult.segmentList || segmentResult.segmentList.length === 0)
      return [];
    let segmentList = segmentResult.segmentList;
    log("info", `[iqiyi] 弹幕分段数量: ${segmentList.length}`);
    let concurrency = Math.max(1, Number(globals.iqiyiConcurrency) || 100), contents = [], fulfilledCount = 0;
    for (let batchStart = 0; batchStart < segmentList.length; batchStart += concurrency) {
      let batch = segmentList.slice(batchStart, batchStart + concurrency), batchResults = await Promise.allSettled(
        batch.map((segment) => this.getEpisodeSegmentDanmu(segment, { throwOnError: true }))
      );
      for (let batchIndex = 0; batchIndex < batch.length; batchIndex++) {
        let result = batchResults[batchIndex], segment = batch[batchIndex], segmentIndex = batchStart + batchIndex + 1;
        result.status === "fulfilled" ? (fulfilledCount++, contents.push(...result.value)) : log("warn", `[iqiyi] 第 ${segmentIndex} 个分片请求失败: ${result.reason?.message || result.reason}（${segment.segment_start}-${segment.segment_end}s）`);
      }
    }
    return log("info", `[iqiyi] 分段下载完成: ${fulfilledCount}/${segmentList.length}` + (fulfilledCount < segmentList.length ? `，失败 ${segmentList.length - fulfilledCount} 段` : "")), printFirst200Chars(contents), contents;
  }
  async getEpisodeDanmuSegments(id) {
    log("info", "[iqiyi] 获取爱奇艺视频弹幕分段列表...", id);
    let api_decode_base = "https://pcw-api.iq.com/api/decode/", api_video_info = "https://pcw-api.iqiyi.com/video/video/baseinfo/", tvid, originalTvid;
    try {
      let idMatch = id.match(/v_(\w+)/);
      if (!idMatch)
        return log("error", "[iqiyi] 无法从 URL 中提取 tvid"), new SegmentListResponse({
          type: "qiyi",
          segmentList: []
        });
      tvid = idMatch[1], log("info", `[iqiyi] tvid: ${tvid}`), originalTvid = tvid;
      let decodeUrl = `${api_decode_base}${tvid}?platformId=3&modeCode=intl&langCode=sg`, res = await httpGet(decodeUrl, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
      tvid = (typeof res.data == "string" ? JSON.parse(res.data) : res.data).data.toString(), log("info", `[iqiyi] 解码后 tvid: ${tvid}`);
    } catch (error) {
      return log("error", "[iqiyi] 请求解码信息失败:", error), new SegmentListResponse({
        type: "qiyi",
        segmentList: []
      });
    }
    let duration;
    try {
      let videoInfoUrl = `${api_video_info}${tvid}`, res = await httpGet(videoInfoUrl, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      }), videoInfo = (typeof res.data == "string" ? JSON.parse(res.data) : res.data).data;
      if (duration = Number(videoInfo.durationSec) || 0, videoInfo.displayBarrage === false)
        return log("info", "[iqiyi] 爱奇艺视频未开启弹幕"), new SegmentListResponse({
          type: "qiyi",
          duration,
          segmentList: []
        });
      log("info", `[iqiyi] 时长: ${duration}`);
    } catch (error) {
      log("error", "[iqiyi] 请求视频基础信息失败:", error);
    }
    if (!duration && originalTvid && originalTvid !== tvid) {
      log("info", `[iqiyi] decode 后 tvid 无效，用原始 tvid 重试: ${originalTvid}`);
      try {
        let retryUrl = `${api_video_info}${originalTvid}`, retryRes = await httpGet(retryUrl, {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
          },
          bypassCache: true
        }), retryData = typeof retryRes.data == "string" ? JSON.parse(retryRes.data) : retryRes.data, retryDuration = Number(retryData.data.durationSec) || 0;
        retryDuration > 0 && (tvid = originalTvid, duration = retryDuration, log("info", `[iqiyi] 原始 tvid 有效，时长: ${duration}`));
      } catch (retryError) {
        log("error", "[iqiyi] 原始 tvid 重试也失败:", retryError);
      }
    }
    if (!duration)
      return recordProbeIncomplete(), new SegmentListResponse({
        type: "qiyi",
        segmentList: []
      });
    let segmentDuration = 60, page = Math.ceil(duration / segmentDuration);
    log("info", `[iqiyi] 弹幕分段数量: ${page}`);
    let segmentList = [], paddedTvid = `0000${tvid}`, bulletPath = `${paddedTvid.slice(-4, -2)}/${paddedTvid.slice(-2)}`;
    for (let i2 = 0; i2 < page; i2++) {
      let pageNo = i2 + 1, sign = md5(`${tvid}_${segmentDuration}_${pageNo}cbzuw1259a`).slice(-8), api_url = `https://cmts.iqiyi.com/bullet/${bulletPath}/${tvid}_${segmentDuration}_${pageNo}_${sign}.br`;
      segmentList.push({
        type: "qiyi",
        segment_start: i2 * segmentDuration,
        segment_end: Math.min((i2 + 1) * segmentDuration, duration),
        url: api_url
      });
    }
    return new SegmentListResponse({
      type: "qiyi",
      duration,
      segmentList
    });
  }
  async getEpisodeSegmentDanmu(segment, options = {}) {
    try {
      let response = await httpGet(segment.url, {
        headers: {
          "Accept-Encoding": "br",
          "Content-Type": "application/octet-stream",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        },
        base64Data: true,
        validStatusCodes: [404],
        retries: 1
      });
      if (!response || response.status === 404 || !response.data)
        return [];
      let compressed = base64ToBytes(response.data), payload = await this._decompressBrotli(compressed), isXml = payload[0] === 60, xmlText = isXml ? utf8BytesToString(payload) : null;
      try {
        let parsed = await importSourceDanAny(
          isXml ? "dan_any.adapter.iqiyi-xml" : "dan_any.adapter.iqiyi-pb",
          payload,
          {
            extractLikes: true,
            preserveGradient: true,
            rawRecordMapper: /* @__PURE__ */ __name(({ time, mode, color, text, like, colorV2 }) => ({
              content: text,
              showTime: String(time),
              color: color.toString(16).padStart(6, "0"),
              ct: mode,
              like: like ?? 0,
              ...colorV2 ? { color_v2: colorV2 } : {}
            }), "rawRecordMapper")
          }
        );
        if (parsed !== null && (parsed.length > 0 || !isXml || !xmlText.includes("<content>")))
          return parsed;
      } catch (error) {
        log("warn", `[iqiyi] dan-any ${isXml ? "iqiyi-xml" : "iqiyi-pb"} 解析失败，回退内置解析: ${error?.message || error}`);
      }
      return isXml ? this._parseIqiyiXmlDanmu(xmlText) : this._parseIqiyiProtoDanmu(payload);
    } catch (error) {
      if (log("error", "[iqiyi] 请求分片弹幕失败:", error), options.throwOnError) throw error;
      return [];
    }
  }
  async _decompressBrotli(bytes) {
    return decompressBrotli(bytes);
  }
  _parseIqiyiXmlDanmu(xml) {
    function extract(tag) {
      let reg = new RegExp(`<${tag}>(.*?)</${tag}>`, "g");
      return xml.match(reg)?.map((x2) => x2.substring(tag.length + 2, x2.length - tag.length - 3)) || [];
    }
    __name(extract, "extract");
    let danmaku = extract("content"), showTime = extract("showTime"), color = extract("color"), like = extract("likeCount");
    return danmaku.map((content, i2) => ({
      content,
      showTime: showTime[i2],
      color: color[i2],
      like: parseInt(like[i2], 10) || 0
    }));
  }
  _parseIqiyiProtoDanmu(bytes) {
    let contents = [], fields = this._parseIqiyiProtoFields(bytes);
    for (let field of fields) {
      if (field.number !== 6 || !field.bytes) continue;
      let danmuBlock = this._parseIqiyiProtoFields(field.bytes), blockShowTime = this._getIqiyiProtoString(danmuBlock, 1);
      for (let itemField of danmuBlock) {
        if (itemField.number !== 2 || !itemField.bytes) continue;
        let item = this._parseIqiyiProtoFields(itemField.bytes), content = this._getIqiyiProtoString(item, 2);
        content && contents.push({
          content,
          showTime: this._getIqiyiProtoString(item, 6) || blockShowTime || "0",
          color: this._getIqiyiProtoString(item, 8) || "ffffff",
          like: parseInt(this._getIqiyiProtoString(item, 14), 10) || 0
        });
      }
    }
    return contents;
  }
  _parseIqiyiProtoFields(bytes) {
    let fields = [], offset = 0;
    for (; offset < bytes.length; ) {
      let keyResult = this._readIqiyiVarint(bytes, offset), key = keyResult.value;
      offset = keyResult.offset;
      let number = Number(key >> 3n), wireType = Number(key & 7n);
      if (number === 0) break;
      if (wireType === 0) {
        let valueResult = this._readIqiyiVarint(bytes, offset);
        fields.push({ number, wireType, value: valueResult.value.toString() }), offset = valueResult.offset;
      } else if (wireType === 1)
        fields.push({ number, wireType }), offset += 8;
      else if (wireType === 2) {
        let lengthResult = this._readIqiyiVarint(bytes, offset), length = Number(lengthResult.value);
        offset = lengthResult.offset;
        let end = offset + length;
        if (end > bytes.length) break;
        let raw = bytes.subarray(offset, end);
        fields.push({ number, wireType, bytes: raw, value: utf8BytesToString(raw) }), offset = end;
      } else if (wireType === 5)
        fields.push({ number, wireType }), offset += 4;
      else
        break;
    }
    return fields;
  }
  _readIqiyiVarint(bytes, offset) {
    let value = 0n, shift = 0n, pos = offset;
    for (; pos < bytes.length; ) {
      let byte = bytes[pos++];
      if (value |= BigInt(byte & 127) << shift, (byte & 128) === 0)
        return { value, offset: pos };
      shift += 7n;
    }
    throw new Error("爱奇艺弹幕 protobuf varint 不完整");
  }
  _getIqiyiProtoString(fields, number) {
    return fields.find((field) => field.number === number)?.value || "";
  }
  formatComments(comments) {
    return comments.map((item) => {
      let content = {
        timepoint: 0,
        // 弹幕发送时间（秒）
        ct: 1,
        // 弹幕类型，1-3 为滚动弹幕、4 为底部、5 为顶端、6 为逆向、7 为精确、8 为高级
        size: 25,
        //字体大小，25 为中，18 为小
        color: 16777215,
        //弹幕颜色，RGB 颜色转为十进制后的值，16777215 为白色
        unixtime: Math.floor(Date.now() / 1e3),
        //Unix 时间戳格式
        uid: 0,
        //发送人的 id
        content: ""
      };
      return content.timepoint = parseFloat(item.showTime), content.ct = item.ct || 1, content.color = parseInt(item.color, 16), content.content = decodeHtmlEntities(item.content), content.size = 25, content.like = item.like, item.color_v2 && (content.color_v2 = item.color_v2), content;
    });
  }
}, __name(_m, "_IqiyiSource"), _m);
__publicField(_IqiyiSource, "XOR_KEY", 129125665826668), __publicField(_IqiyiSource, "SECRET_KEY", "howcuteitis"), __publicField(_IqiyiSource, "KEY_NAME", "secret_key");
var IqiyiSource = _IqiyiSource;
function generateLocalCna() {
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", bytes = new Uint8Array(24);
  if (typeof globalThis.crypto?.getRandomValues == "function")
    globalThis.crypto.getRandomValues(bytes);
  else
    for (let i2 = 0; i2 < bytes.length; i2++)
      bytes[i2] = Math.floor(Math.random() * 256);
  let cna = "";
  for (let byte of bytes)
    cna += chars[byte % chars.length];
  return cna;
}
__name(generateLocalCna, "generateLocalCna");
var YoukuSource = (_n = class extends BaseSource {
  constructor() {
    super(), this._useFallbackCna = false, this._fallbackCna = null;
  }
  _getFallbackCna() {
    return this._fallbackCna || (this._fallbackCna = generateLocalCna()), this._fallbackCna;
  }
  _emptySegmentList() {
    return new SegmentListResponse({
      type: "youku",
      segmentList: []
    });
  }
  convertYoukuUrl(url) {
    let vidMatch = url.match(/vid=([^&]+)/);
    return !vidMatch || !vidMatch[1] ? null : `https://v.youku.com/v_show/id_${vidMatch[1]}.html`;
  }
  /**
   * 过滤优酷搜索项
   * @param {Object} component - 搜索组件
   * @param {string} keyword - 搜索关键词
   * @returns {Object|null} 过滤后的结果
   */
  filterYoukuSearchItem(component, keyword) {
    let commonData = component.commonData;
    if (!commonData || !commonData.titleDTO || commonData.isYouku !== 1 && commonData.hasYouku !== 1)
      return null;
    let title = commonData.titleDTO.displayName;
    if (["中配版", "抢先看", "非正片", "解读", "揭秘", "赏析", "《"].some((kw) => title.includes(kw)))
      return null;
    let yearMatch = commonData.feature.match(/[12][890][0-9][0-9]/), year = yearMatch ? parseInt(yearMatch[0]) : null, cleanedTitle = title.replace(/<[^>]+>/g, "").replace(/【.+?】/g, "").trim().replace(/:/g, "："), mediaType = "电视剧", cats = (commonData.cats || "").toLowerCase(), feature = (commonData.feature || "").toLowerCase();
    return cats.includes("动漫") || cats.includes("anime") ? mediaType = "动漫" : cats.includes("电影") || cats.includes("movie") ? mediaType = "电影" : cats.includes("电视剧") || cats.includes("drama") ? mediaType = "电视剧" : cats.includes("综艺") || cats.includes("variety") ? mediaType = "综艺" : feature.includes("动漫") ? mediaType = "动漫" : feature.includes("电影") ? mediaType = "电影" : feature.includes("电视剧") ? mediaType = "电视剧" : feature.includes("综艺") && (mediaType = "综艺"), {
      provider: "youku",
      mediaId: commonData.showId,
      title: cleanedTitle,
      type: mediaType,
      year,
      imageUrl: commonData.posterDTO ? commonData.posterDTO.vThumbUrl : null,
      episodeCount: commonData.episodeTotal,
      cats: commonData.cats
      // 保存分类信息用于后续判断
    };
  }
  async search(keyword) {
    try {
      log("info", `[youku] 开始搜索: ${keyword}`);
      let encodedKeyword = encodeURIComponent(keyword), encodedUA = encodeURIComponent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"), searchUrl = `https://search.youku.com/api/search?keyword=${encodedKeyword}&userAgent=${encodedUA}&site=1&categories=0&ftype=0&ob=0&pg=1`, response = await httpGet(searchUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
          Accept: "application/json",
          Referer: "https://www.youku.com/"
        }
      });
      if (!response || !response.data)
        return log("info", "[youku] 搜索响应为空"), [];
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (!data.pageComponentList)
        return log("info", "[youku] 搜索无结果"), [];
      let results = [];
      for (let component of data.pageComponentList) {
        let filtered = this.filterYoukuSearchItem(component, keyword);
        filtered && results.push(filtered);
      }
      return log("info", `[youku] 搜索找到 ${results.length} 个有效结果`), results;
    } catch (error) {
      return log("error", "[youku] 搜索出错:", error.message), [];
    }
  }
  // 分集接口不返回剧名，剧集 show 详情标题带配音版本标注（如「假面骑士加布 中配版」）；
  // 豆瓣链路的条目缺少版本标识，只有该链路会额外请求一次
  async getShowName(showId) {
    if (!showId) return null;
    let url = `https://openapi.youku.com/v2/shows/show.json?client_id=53e6cc67237fc59a&package=com.huawei.hwvplayer.youku&show_id=${showId}`;
    try {
      let response = await httpGet(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
      return (typeof response?.data == "string" ? JSON.parse(response.data) : response?.data)?.name || null;
    } catch (error) {
      return log("error", "[youku] 获取剧集标题失败:", error.message), null;
    }
  }
  async getEpisodes(id) {
    try {
      log("info", `[youku] 获取分集列表: show_id=${id}`);
      let pageSize = 100, firstPage = await this._getEpisodesPage(id, 1, pageSize);
      if (!firstPage || !firstPage.videos || firstPage.videos.length === 0)
        return log("info", "[youku] 未找到分集信息"), [];
      let allEpisodes = [...firstPage.videos], totalCount = firstPage.total;
      if (totalCount > pageSize) {
        let totalPages = Math.ceil(totalCount / pageSize);
        log("info", `[youku] 检测到 ${totalCount} 个分集，将并发请求 ${totalPages} 页`);
        let pagePromises = [];
        for (let page = 2; page <= totalPages; page++)
          pagePromises.push(this._getEpisodesPage(id, page, pageSize));
        let results = await Promise.allSettled(pagePromises);
        for (let i2 = 0; i2 < results.length; i2++) {
          let result = results[i2];
          result.status === "fulfilled" && result.value && result.value.videos ? allEpisodes.push(...result.value.videos) : result.status === "rejected" && log("error", `[youku] 获取分集页面 ${i2 + 2} 失败:`, result.reason);
        }
        log("info", `[youku] 并发获取完成，共获取 ${allEpisodes.length} 个分集`);
      }
      return log("info", `[youku] 共获取 ${allEpisodes.length} 集`), allEpisodes;
    } catch (error) {
      return log("error", "[youku] 获取分集出错:", error.message), [];
    }
  }
  async _getEpisodesPage(showId, page, pageSize) {
    let url = `https://openapi.youku.com/v2/shows/videos.json?client_id=53e6cc67237fc59a&package=com.huawei.hwvplayer.youku&ext=show&show_id=${showId}&page=${page}&count=${pageSize}`, response = await httpGet(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      }
    });
    return !response || !response.data ? null : typeof response.data == "string" ? JSON.parse(response.data) : response.data;
  }
  /**
   * 处理搜索结果
   * @param {Array} sourceAnimes 原始数据
   * @param {string} queryTitle 关键词
   * @param {Array} curAnimes 结果池
   * @param {Map|null} detailStore 详情缓存
   * @param {number|null} querySeason 目标季度
   */
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [];
    if (!sourceAnimes || !Array.isArray(sourceAnimes))
      return log("error", "[youku] sourceAnimes is not a valid array"), [];
    let filteredAnimes = sourceAnimes.filter((s) => titleMatches(s.title, queryTitle, querySeason)), resolvedQuerySeason = querySeason !== null ? querySeason : getExplicitSeasonNumber(queryTitle);
    if (resolvedQuerySeason !== null) {
      let seasonFiltered = filteredAnimes.filter((anime) => {
        let s = extractSeasonNumberFromAnimeTitle(anime.title).season;
        return s === resolvedQuerySeason || resolvedQuerySeason === 1 && s === null;
      });
      seasonFiltered.length > 0 && (filteredAnimes = seasonFiltered, log("info", `[youku] 结果已命中目标季(第${resolvedQuerySeason}季)，跳过非目标季相关请求`));
    }
    let processYoukuAnimes = await Promise.all(
      filteredAnimes.map(async (anime) => {
        try {
          let eps = await this.getEpisodes(anime.mediaId), mediaType = this._extractMediaType(anime.cats, anime.type), formattedEps = this._processAndFormatEpisodes(eps, mediaType), links = [];
          for (let ep of formattedEps) {
            let fullUrl = ep.link || `https://v.youku.com/v_show/id_${ep.vid}.html`;
            links.push({
              name: (ep.displayNumber ?? ep.episodeIndex).toString(),
              url: fullUrl,
              title: `【youku】 ${ep.title}`
            });
          }
          if (links.length > 0) {
            let displayTitle = anime.fromDouban ? withDubVersionLabel(anime.title, await this.getShowName(anime.mediaId)) : anime.title, transformedAnime = {
              animeId: convertToAsciiSum(anime.mediaId),
              bangumiId: anime.mediaId,
              animeTitle: `${formatDubVersionTitle(displayTitle)}(${anime.year || "N/A"})【${anime.type}】from youku`,
              type: anime.type,
              typeDescription: anime.type,
              imageUrl: anime.imageUrl,
              startDate: generateValidStartDate(anime.year),
              episodeCount: links.length,
              rating: 0,
              isFavorited: true,
              source: "youku"
            };
            tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
          }
        } catch (error) {
          log("error", `[youku] Error processing anime: ${error.message}`);
        }
      })
    );
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), processYoukuAnimes;
  }
  /**
   * 处理和格式化分集列表
   * @param {Array} rawEpisodes - 原始分集数据
   * @param {string} mediaType - 媒体类型 (variety/movie/drama/anime)
   * @returns {Array} 格式化后的分集列表
   */
  _processAndFormatEpisodes(rawEpisodes, mediaType = "variety") {
    return [...rawEpisodes].map((ep, index) => {
      let episodeIndex = index + 1, officialNumber = /^\d+$/.test(String(ep.seq ?? "")) && Number(ep.seq) > 0 ? Number(ep.seq) : null, title = this._formatEpisodeTitle(ep, episodeIndex, mediaType, officialNumber);
      return {
        vid: ep.id,
        title,
        episodeIndex,
        displayNumber: officialNumber,
        link: ep.link
      };
    });
  }
  /**
   * 根据媒体类型格式化分集标题
   * @param {Object} ep - 分集对象
   * @param {number} episodeIndex - 分集索引
   * @param {string} mediaType - 媒体类型
   * @param {number|null} officialNumber - 平台标注的集号，跳过集数时与索引不同
   * @returns {string} 格式化后的标题
   */
  _formatEpisodeTitle(ep, episodeIndex, mediaType, officialNumber = null) {
    let cleanDisplayName = ep.displayName || ep.title, datePattern = /^(?:\d{2,4}-\d{2}-\d{2}|\d{2}-\d{2})\s*(?=(?:第\d+期))|^(?:\d{2,4}-\d{2}-\d{2}|\d{2}-\d{2})\s*:\s*/;
    if (cleanDisplayName = cleanDisplayName.replace(datePattern, "").trim(), mediaType === "movie")
      return cleanDisplayName;
    if (mediaType === "variety") {
      let periodMatch = cleanDisplayName.match(/第(\d+)期/);
      return periodMatch ? `第${periodMatch[1]}期 ${ep.published?.split(" ")[0] ?? ""} ${cleanDisplayName}` : `第${episodeIndex}期 ${ep.published?.split(" ")[0] ?? ""} ${cleanDisplayName}`;
    }
    return /^第\d+集/.test(cleanDisplayName) ? cleanDisplayName : `第${officialNumber ?? episodeIndex}集 ${cleanDisplayName}`;
  }
  /**
   * 从分类信息中提取媒体类型（参考 Python 版本的 _extract_media_type_from_response）
   * @param {string} cats - 分类字符串
   * @param {string} feature - 特征字符串
   * @returns {string} 媒体类型 (variety/movie/anime/drama)
   */
  _extractMediaType(cats, feature) {
    let catsLower = (cats || "").toLowerCase(), featureLower = (feature || "").toLowerCase();
    return catsLower.includes("综艺") || catsLower.includes("variety") ? "variety" : catsLower.includes("电影") || catsLower.includes("movie") ? "movie" : catsLower.includes("动漫") || catsLower.includes("anime") ? "anime" : catsLower.includes("电视剧") || catsLower.includes("drama") ? "drama" : featureLower.includes("综艺") ? "variety" : featureLower.includes("电影") ? "movie" : featureLower.includes("动漫") ? "anime" : (featureLower.includes("电视剧"), "drama");
  }
  async getEpisodeDanmu(id) {
    if (log("info", "[youku] 开始从本地请求优酷弹幕...", id), !id)
      return [];
    let segmentList = (await this.getEpisodeDanmuSegments(id))?.segmentList ?? [];
    if (segmentList.length === 0)
      return log("info", "[youku] 未获取到弹幕分片，返回空结果"), [];
    let contents = [], concurrency = Math.max(1, Number(globals.youkuConcurrency) || 8), segments = [...segmentList];
    for (let i2 = 0; i2 < segments.length; i2 += concurrency) {
      let batch = segments.slice(i2, i2 + concurrency).map(async (segment) => {
        let response = await httpPost(segment.url, buildQueryString({ data: segment.data }), {
          headers: {
            Cookie: `_m_h5_tk=${segment._m_h5_tk};_m_h5_tk_enc=${segment._m_h5_tk_enc};`,
            Referer: "https://v.youku.com",
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36"
          },
          allow_redirects: false,
          retries: 1
        }), results = [];
        if (response.data?.data && response.data.data.result) {
          let result = JSON.parse(response.data.data.result);
          result.code !== "-1" && results.push(...result.data.result);
        }
        return results;
      });
      try {
        let settled = await Promise.allSettled(batch);
        for (let s of settled)
          s.status === "fulfilled" && Array.isArray(s.value) && (contents = contents.concat(s.value));
      } catch (e) {
        log("error", "[youku] 优酷分段批量请求失败:", e.message);
      }
    }
    return printFirst200Chars(contents), contents;
  }
  async getEpisodeDanmuSegments(id) {
    if (log("info", "[youku] 获取优酷弹幕分段列表...", id), !id)
      return this._emptySegmentList();
    if (id.includes("youku.com/video?vid") && (id = this.convertYoukuUrl(id)), !id)
      return log("error", "[youku] Invalid URL"), this._emptySegmentList();
    let api_video_info = "https://openapi.youku.com/v2/videos/show.json", api_danmaku = "https://acs.youku.com/h5/mopen.youku.danmu.list/1.0/", regex = /^(https?:\/\/[^\/]+)(\/[^?#]*)/, match = id.match(regex), path;
    if (match)
      path = match[2].split("/").filter(Boolean), path.unshift(""), log("info", "[youku]", path);
    else
      return log("error", "[youku] Invalid URL"), this._emptySegmentList();
    let video_id = path[path.length - 1].split(".")[0].slice(3);
    log("info", `[youku] video_id: ${video_id}`);
    let res;
    try {
      let videoInfoUrl = `${api_video_info}?client_id=53e6cc67237fc59a&video_id=${video_id}&package=com.huawei.hwvplayer.youku&ext=show`;
      res = await httpGet(videoInfoUrl, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36"
        },
        allow_redirects: false
      });
    } catch (error) {
      return log("error", "[youku] 请求视频信息失败:", error), this._emptySegmentList();
    }
    let data;
    try {
      data = typeof res?.data == "string" ? JSON.parse(res.data) : res?.data;
    } catch (error) {
      return log("error", "[youku] 视频信息解析失败:", error.message), this._emptySegmentList();
    }
    if (!data)
      return log("error", "[youku] 视频信息为空"), this._emptySegmentList();
    let title = data.title, duration = Number(data.duration);
    if (!Number.isFinite(duration) || duration <= 0)
      return log("error", `[youku] 视频时长无效: ${data.duration}`), this._emptySegmentList();
    log("info", `[youku] 标题: ${title}, 时长: ${duration}`);
    let cna = null, _m_h5_tk_enc = null, _m_h5_tk = null;
    if (this._useFallbackCna)
      cna = this._getFallbackCna();
    else {
      try {
        let cnaRes = await httpGet("https://log.mmstat.com/eg.js", {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36"
          },
          allow_redirects: false
        }), etag = cnaRes?.headers?.etag || cnaRes?.headers?.Etag;
        typeof etag == "string" && etag.trim() && (cna = etag.replace(/^"|"$/g, ""));
      } catch (error) {
        log("info", `[youku] 获取 cna 失败，切换本地生成值兜底: ${error.message}`);
      }
      cna || (this._useFallbackCna = true, cna = this._getFallbackCna(), log("info", `[youku] 使用本地生成 cna 兜底: ${cna}`));
    }
    try {
      let tkEncUrl = "https://acs.youku.com/h5/mtop.com.youku.aplatform.weakget/1.0/?jsv=2.5.1&appKey=24679788", tkEncRes;
      for (; !tkEncRes; )
        tkEncRes = await httpGet(tkEncUrl, {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36"
          },
          allow_redirects: false
        });
      let tkEncSetCookie = tkEncRes?.headers?.["set-cookie"] || tkEncRes?.headers?.["Set-Cookie"] || "", tkEncMatch = tkEncSetCookie.match(/_m_h5_tk_enc=([^;]+)/);
      _m_h5_tk_enc = tkEncMatch ? tkEncMatch[1] : null;
      let tkH5Match = tkEncSetCookie.match(/_m_h5_tk=([^;]+)/);
      _m_h5_tk = tkH5Match ? tkH5Match[1] : null, log("info", `[youku] _m_h5_tk_enc: ${_m_h5_tk_enc}`), log("info", `[youku] _m_h5_tk: ${_m_h5_tk}`);
    } catch (error) {
      return log("error", "[youku] 获取 tk_enc 失败:", error), this._emptySegmentList();
    }
    if (!_m_h5_tk || !_m_h5_tk_enc)
      return log("error", "[youku] 未获取到有效的 mtop token，跳过弹幕请求"), this._emptySegmentList();
    let step = 60, max_mat = Math.floor(duration / step) + 1, segmentList = [], requestOneMat = /* @__PURE__ */ __name(async (mat) => {
      let msg = {
        ctime: Date.now(),
        ctype: 10004,
        cver: "v1.0",
        guid: cna,
        mat,
        mcount: 1,
        pid: 0,
        sver: "3.1.0",
        type: 1,
        vid: video_id
      }, str = JSON.stringify(msg);
      function utf8ToLatin1(str2) {
        let result = "";
        for (let i2 = 0; i2 < str2.length; i2++)
          str2.charCodeAt(i2) > 255 ? result += encodeURIComponent(str2[i2]) : result += str2[i2];
        return result;
      }
      __name(utf8ToLatin1, "utf8ToLatin1");
      function base64Encode(input) {
        let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", output = "", buffer = 0, bufferLength = 0;
        for (let i2 = 0; i2 < input.length; i2++)
          for (buffer = buffer << 8 | input.charCodeAt(i2), bufferLength += 8; bufferLength >= 6; )
            output += chars[buffer >> bufferLength - 6 & 63], bufferLength -= 6;
        for (bufferLength > 0 && (output += chars[buffer << 6 - bufferLength & 63]); output.length % 4 !== 0; )
          output += "=";
        return output;
      }
      __name(base64Encode, "base64Encode");
      let msg_b64encode = base64Encode(utf8ToLatin1(str));
      msg.msg = msg_b64encode, msg.sign = md5(`${msg_b64encode}MkmC9SoIw6xCkSKHhJ7b5D2r51kBiREr`).toString().toLowerCase();
      let data2 = JSON.stringify(msg), t = Date.now(), params = {
        jsv: "2.5.6",
        appKey: "24679788",
        t,
        sign: md5([_m_h5_tk.slice(0, 32), t, "24679788", data2].join("&")).toString().toLowerCase(),
        api: "mopen.youku.danmu.list",
        v: "1.0",
        type: "originaljson",
        dataType: "jsonp",
        timeout: "20000",
        jsonpIncPrefix: "utility"
      }, queryString = buildQueryString(params), url = `${api_danmaku}?${queryString}`;
      return log("info", `[youku] piece_url: ${url}`), {
        type: "youku",
        segment_start: mat * step,
        segment_end: Math.min((mat + 1) * step, duration),
        url,
        data: data2,
        _m_h5_tk,
        _m_h5_tk_enc
      };
    }, "requestOneMat"), mats = Array.from({ length: max_mat }, (_, i2) => i2);
    for (let i2 = 0; i2 < mats.length; i2++) {
      let result = await requestOneMat(mats[i2]);
      segmentList.push(result);
    }
    return new SegmentListResponse({
      type: "youku",
      segmentList
    });
  }
  async getEpisodeSegmentDanmu(segment) {
    log("info", "[youku] 开始从本地请求优酷分段弹幕...", segment.url);
    let response = await httpPost(segment.url, buildQueryString({ data: segment.data }), {
      headers: {
        Cookie: `_m_h5_tk=${segment._m_h5_tk};_m_h5_tk_enc=${segment._m_h5_tk_enc};`,
        Referer: "https://v.youku.com",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.88 Safari/537.36"
      },
      allow_redirects: false,
      retries: 1
    });
    if (!(response && response.data && response.data.data && response.data.data.result))
      throw new Error("优酷分片响应异常");
    let result = JSON.parse(response.data.data.result);
    if (result.code === "-1") {
      let error = new Error("优酷分片 token 已失效");
      throw error.refreshDirectory = true, error;
    }
    return Array.isArray(result.data && result.data.result) ? result.data.result : [];
  }
  buildDanAnyPayload(comments) {
    return {
      adapterId: "dan_any.adapter.youku-json",
      payload: { data: { result: JSON.stringify({ data: { result: comments } }) } },
      options: { platformTag: "youku", extractLikes: true }
    };
  }
  formatComments(comments) {
    return comments.map((item) => {
      let content = {
        timepoint: 0,
        ct: 1,
        size: 25,
        color: 16777215,
        unixtime: Math.floor(Date.now() / 1e3),
        uid: 0,
        content: ""
      };
      content.timepoint = Number(item.playat) / 1e3 || 0;
      let prop = null;
      try {
        prop = item.propertis ? JSON.parse(item.propertis) : null;
      } catch (error) {
        log("info", `[youku] 弹幕属性解析失败，已忽略颜色/位置: ${error.message}`);
      }
      if (prop?.color && (content.color = typeof prop.color == "string" ? parseInt(prop.color, 10) : prop.color), prop?.pos) {
        let pos = prop.pos;
        pos === 1 ? content.ct = 5 : pos === 2 && (content.ct = 4);
      }
      return content.content = item.content, content.like = item.extFields?.voteUp ?? 0, content;
    });
  }
}, __name(_n, "YoukuSource"), _n);
var MangoSource = (_o = class extends BaseSource {
  // 处理 v2_color 对象的转换逻辑
  transformV2Color(v2_color) {
    if (!v2_color)
      return -1;
    let leftColor = rgbToInt(v2_color.color_left), rightColor = rgbToInt(v2_color.color_right);
    return leftColor === -1 && rightColor === -1 ? -1 : leftColor === -1 ? rightColor : rightColor === -1 ? leftColor : Math.floor((leftColor + rightColor) / 2);
  }
  /**
   * 从类型字符串中提取标准化的媒体类型
   * @param {string} typeStr - API 返回的类型字符串
   * @returns {string} 标准化的媒体类型
   */
  _extractMediaType(typeStr) {
    let type = (typeStr || "").toLowerCase();
    return type.includes("电影") || type.includes("movie") ? "电影" : type.includes("动漫") || type.includes("动画") || type.includes("anime") ? "动漫" : type.includes("综艺") || type.includes("真人秀") || type.includes("variety") ? "综艺" : type.includes("纪录片") || type.includes("documentary") ? "纪录片" : (type.includes("电视剧") || type.includes("剧集") || type.includes("drama") || type.includes("tv"), "电视剧");
  }
  async search(keyword) {
    try {
      log("info", `[mango] 开始搜索: ${keyword}`), this._deviceId || (this._deviceId = md5(`danmu-api-mango-${Date.now()}`));
      let timestamp = Date.now(), seqId = md5(this._deviceId + "." + timestamp), searchUrl = `https://mobileso.bz.mgtv.com/aphone/search/rebirth/v2?q=${encodeURIComponent(keyword)}&_support=10100001&device=23127PN0CC&osVersion=16&appVersion=9.3.3&did=${this._deviceId}&mac=${this._deviceId}&seqId=${seqId}&ticket=&userId=0&osType=android&type=10&abroad=0`, response = await httpGet(searchUrl, {
        headers: {
          "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 16; 23127PN0CC Build/AP1A.240505.003)",
          Accept: "application/json"
        }
      });
      if (!response || !response.data)
        return log("info", "[mango] 搜索响应为空"), [];
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (!data.data || !data.data.contents)
        return log("info", "[mango] 搜索无结果"), [];
      let results = [];
      for (let content of data.data.contents)
        if (content.type === "mediaRebirthV2")
          for (let item of content.data) {
            if (item.source && item.source !== "imgo" || !item.clipId)
              continue;
            let mediaId = String(item.clipId), cleanedTitle = item.title ? item.title.replace(/<[^>]+>/g, "").replace(/:/g, "：") : "", descText = Array.isArray(item.desc) ? item.desc[0] || "" : item.desc || "", yearMatch = descText.match(/[12][890][0-9][0-9]/), year = yearMatch ? parseInt(yearMatch[0]) : null, typeMatch = descText.split("/")[0].replace("类型:", "").trim(), mediaType = this._extractMediaType(typeMatch);
            results.push({
              provider: "imgo",
              mediaId,
              title: cleanedTitle,
              type: mediaType,
              year,
              imageUrl: item.img || null,
              episodeCount: item.videoCount || null
            });
          }
      return log("info", `[mango] 搜索找到 ${results.length} 个有效结果`), results;
    } catch (error) {
      return log("error", "[mango] 搜索出错:", error.message), [];
    }
  }
  async getEpisodes(id) {
    try {
      log("info", `[mango] 获取分集列表: collection_id=${id}`);
      let allEpisodes = [], month = "", pageIndex = 0, totalPages = 1;
      for (; pageIndex < totalPages; ) {
        let url = `https://pcweb.api.mgtv.com/variety/showlist?allowedRC=1&collection_id=${id}&month=${month}&page=1&_support=10000000`, response = await httpGet(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Referer: "https://www.mgtv.com/"
          }
        });
        if (!response || !response.data) {
          log("info", "[mango] 未找到分集信息");
          break;
        }
        let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
        if (!data.data || !data.data.list) {
          log("info", "[mango] 分集列表为空");
          break;
        }
        data.data.list && data.data.list.length > 0 && allEpisodes.push(...data.data.list.filter((ep) => ep.src_clip_id === id)), pageIndex === 0 && (totalPages = data.data.tab_m && data.data.tab_m.length > 0 ? data.data.tab_m.length : 1, log("info", `[mango] 检测到 ${totalPages} 个月份分页`)), pageIndex++, pageIndex < totalPages && data.data.tab_m && data.data.tab_m[pageIndex] && (month = data.data.tab_m[pageIndex].m);
      }
      let mangoBlacklist = /^(.*?)(抢先(看|版)|加更(版)?|花絮|预告|特辑|(特别|惊喜|纳凉)?企划|彩蛋|专访|幕后(花絮)?|直播|纯享|未播|衍生|番外|合伙人手记|会员(专享|加长)|片花|精华|看点|速看|解读|reaction|超前营业|超前(vlog)?|陪看(记)?|.{3,}篇|影评)(.*?)$/i, episodes = allEpisodes.filter((ep) => {
        let fullTitle = `${ep.t2 || ""} ${ep.t1 || ""}`.trim();
        return ep.isnew === "2" ? (log("info", `[mango] 过滤预告片: ${fullTitle}`), false) : mangoBlacklist.test(fullTitle) ? (log("info", `[mango] 黑名单过滤: ${fullTitle}`), false) : true;
      }), processedEpisodes = this._processVarietyEpisodes(episodes);
      return log("info", `[mango] 共获取 ${processedEpisodes.length} 集`), processedEpisodes;
    } catch (error) {
      return log("error", "[mango] 获取分集出错:", error.message), [];
    }
  }
  /**
   * 获取电影正片
   * @param {string} mediaId - 媒体ID
   * @returns {Object|null} 电影正片信息
   */
  async _getMovieEpisode(mediaId) {
    try {
      log("info", `[mango] 获取电影正片: collection_id=${mediaId}`);
      let url = `https://pcweb.api.mgtv.com/variety/showlist?allowedRC=1&collection_id=${mediaId}&month=&page=1&_support=10000000`, response = await httpGet(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: "https://www.mgtv.com/"
        }
      });
      if (!response || !response.data)
        return log("info", "[mango] 未找到电影信息"), null;
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (!data.data || !data.data.list || data.data.list.length === 0)
        return log("info", "[mango] 电影列表为空"), null;
      let mainFeature = data.data.list.find((ep) => ep.isIntact === "1");
      return mainFeature || (mainFeature = data.data.list.find((ep) => ep.isnew !== "2")), mainFeature || (mainFeature = data.data.list[0]), log("info", `[mango] 找到电影正片: ${mainFeature.t3 || mainFeature.t1 || "正片"}`), mainFeature;
    } catch (error) {
      return log("error", "[mango] 获取电影正片出错:", error.message), null;
    }
  }
  /**
   * 处理综艺分集，智能过滤和排序
   * @param {Array} rawEpisodes - 原始分集数据
   * @returns {Array} 处理后的分集列表
   */
  _processVarietyEpisodes(rawEpisodes) {
    if (!rawEpisodes || rawEpisodes.length === 0)
      return [];
    log("info", `[mango] 综艺处理开始，原始分集数: ${rawEpisodes.length}`);
    let hasQiFormat = rawEpisodes.some((ep) => {
      let fullTitle = `${ep.t2 || ""} ${ep.t1 || ""}`.trim();
      return /第\d+期/.test(fullTitle);
    });
    log("info", `[mango] 综艺格式分析: 有期数格式=${hasQiFormat}`);
    let episodeInfos = [], qiInfoMap = /* @__PURE__ */ new Map();
    for (let ep of rawEpisodes) {
      let fullTitle = `${ep.t2 || ""} ${ep.t1 || ""}`.trim();
      if (hasQiFormat) {
        let qiUpMidDownMatch = fullTitle.match(/第(\d+)期([上中下])/), qiPureMatch = fullTitle.match(/第(\d+)期/);
        if (qiUpMidDownMatch) {
          let qiNum = qiUpMidDownMatch[1], upMidDown = qiUpMidDownMatch[2], qiUpMidDownText = `第${qiNum}期${upMidDown}`, afterUpMidDown = fullTitle.substring(fullTitle.indexOf(qiUpMidDownText) + qiUpMidDownText.length);
          /^(加更|会员版|纯享版|特别版|独家版|Plus|\+|花絮|预告|彩蛋|抢先|精选|未播|回顾|特辑|幕后)/.test(afterUpMidDown) ? log("info", `[mango] 综艺过滤上中下格式+后缀: ${fullTitle}`) : (qiInfoMap.set(ep, [parseInt(qiNum), upMidDown]), episodeInfos.push(ep), log("info", `[mango] 综艺保留上中下格式: ${fullTitle}`));
        } else if (qiPureMatch) {
          let qiNum = qiPureMatch[1], trailingPartMatch = fullTitle.match(/[（(]([上中下])[）)]\s*$/);
          qiInfoMap.set(ep, [parseInt(qiNum), trailingPartMatch ? trailingPartMatch[1] : ""]), episodeInfos.push(ep), log("info", `[mango] 综艺保留标准期数: ${fullTitle}`);
        }
      } else {
        if (fullTitle.includes("广告") || fullTitle.includes("推广")) {
          log("info", `[mango] 跳过广告内容: ${fullTitle}`);
          continue;
        }
        episodeInfos.push(ep), log("info", `[mango] 综艺保留原始标题: ${fullTitle}`);
      }
    }
    return hasQiFormat ? episodeInfos.sort((a, b) => {
      let infoA = qiInfoMap.get(a) || [0, ""], infoB = qiInfoMap.get(b) || [0, ""];
      if (infoA[0] !== infoB[0])
        return infoA[0] - infoB[0];
      let orderMap = { "": 0, 上: 1, 中: 2, 下: 3 };
      return (orderMap[infoA[1]] || 0) - (orderMap[infoB[1]] || 0);
    }) : episodeInfos.sort((a, b) => {
      let getEpisodeNumber = /* @__PURE__ */ __name((ep) => {
        let match = `${ep.t2 || ""} ${ep.t1 || ""}`.trim().match(/第(\d+)集/);
        return match ? parseInt(match[1]) : 999999;
      }, "getEpisodeNumber"), numA = getEpisodeNumber(a), numB = getEpisodeNumber(b);
      if (numA === 999999 && numB === 999999) {
        let timeA = a.ts || "0", timeB = b.ts || "0";
        return timeA.localeCompare(timeB);
      }
      return numA - numB;
    }), log("info", `[mango] 综艺处理完成，过滤后分集数: ${episodeInfos.length}`), episodeInfos;
  }
  /**
   * 处理搜索结果
   * @param {Array} sourceAnimes 原始数据
   * @param {string} queryTitle 关键词
   * @param {Array} curAnimes 结果池
   * @param {Map|null} detailStore 详情缓存
   * @param {number|null} querySeason 目标季度
   */
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [];
    if (!sourceAnimes || !Array.isArray(sourceAnimes))
      return log("error", "[mango] sourceAnimes is not a valid array"), [];
    let filteredAnimes = sourceAnimes.filter((s) => titleMatches(s.title, queryTitle, querySeason)), resolvedQuerySeason = querySeason !== null ? querySeason : getExplicitSeasonNumber(queryTitle);
    if (resolvedQuerySeason !== null) {
      let seasonFiltered = filteredAnimes.filter((anime) => {
        let s = extractSeasonNumberFromAnimeTitle(anime.title).season;
        return s === resolvedQuerySeason || resolvedQuerySeason === 1 && s === null;
      });
      seasonFiltered.length > 0 && (filteredAnimes = seasonFiltered, log("info", `[mango] 结果已命中目标季(第${resolvedQuerySeason}季)，跳过非目标季相关请求`));
    }
    let processMangoAnimes = await Promise.all(
      filteredAnimes.map(async (anime) => {
        try {
          if (anime.type === "电影") {
            let movieEpisode = await this._getMovieEpisode(anime.mediaId);
            if (!movieEpisode)
              return;
            let fullUrl = `https://www.mgtv.com/b/${anime.mediaId}/${movieEpisode.video_id}.html`, episodeTitle = movieEpisode.t3 || movieEpisode.t1 || "正片", links2 = [{
              name: "1",
              url: fullUrl,
              title: `【imgo】 ${episodeTitle}`
            }], transformedAnime = {
              animeId: convertToAsciiSum(anime.mediaId),
              bangumiId: anime.mediaId,
              animeTitle: `${anime.title}(${anime.year || "N/A"})【${anime.type}】from imgo`,
              type: anime.type,
              typeDescription: anime.type,
              imageUrl: anime.imageUrl,
              startDate: generateValidStartDate(anime.year),
              episodeCount: 1,
              rating: 0,
              isFavorited: true,
              source: "imgo"
            };
            tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links: links2 }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
            return;
          }
          let eps = await this.getEpisodes(anime.mediaId), links = [];
          for (let i2 = 0; i2 < eps.length; i2++) {
            let ep = eps[i2], fullUrl = `https://www.mgtv.com/b/${anime.mediaId}/${ep.video_id}.html`, episodeTitle = `${ep.t2 || ""} ${ep.t1 || ""}`.trim();
            links.push({
              name: String(i2 + 1),
              url: fullUrl,
              title: `【imgo】 ${episodeTitle}`
            });
          }
          if (links.length > 0) {
            let transformedAnime = {
              animeId: convertToAsciiSum(anime.mediaId),
              bangumiId: anime.mediaId,
              animeTitle: `${anime.title}(${anime.year || "N/A"})【${anime.type}】from imgo`,
              type: anime.type,
              typeDescription: anime.type,
              imageUrl: anime.imageUrl,
              startDate: generateValidStartDate(anime.year),
              episodeCount: links.length,
              rating: 0,
              isFavorited: true,
              source: "imgo"
            };
            tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
          }
        } catch (error) {
          log("error", `[mango] Error processing anime: ${error.message}`);
        }
      })
    );
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), processMangoAnimes;
  }
  async getEpisodeDanmu(id) {
    log("info", "[mango] 开始从本地请求芒果TV弹幕...", id);
    let segmentResult = await this.getEpisodeDanmuSegments(id);
    if (!segmentResult || !segmentResult.segmentList || segmentResult.segmentList.length === 0)
      return [];
    let segmentList = segmentResult.segmentList;
    log("info", `[mango] 弹幕分段数量: ${segmentList.length}`);
    let promises = [];
    for (let segment of segmentList)
      promises.push(
        httpGet(segment.url, {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
          },
          retries: 1
        })
      );
    let contents = [];
    try {
      (await Promise.allSettled(promises)).filter((result) => result.status === "fulfilled").map((result) => result.value && result.value.data ? result.value.data : null).filter((data) => data !== null).forEach((data) => {
        data = typeof data == "string" ? JSON.parse(data) : data, data.data?.items && contents.push(...data.data.items);
      });
    } catch (error) {
      return log("error", "[mango] 解析弹幕数据失败:", error), [];
    }
    return printFirst200Chars(contents), contents;
  }
  async getEpisodeDanmuSegments(id) {
    log("info", "[mango] 获取芒果TV弹幕分段列表...", id);
    let api_video_info = "https://pcweb.api.mgtv.com/video/info", api_ctl_barrage = "https://galaxy.bz.mgtv.com/getctlbarrage", api_rd_barrage = "https://galaxy.bz.mgtv.com/rdbarrage", regex = /^(https?:\/\/[^\/]+)(\/[^?#]*)/, match = id.match(regex), path;
    if (match)
      path = match[2].split("/").filter(Boolean);
    else
      return log("error", "[mango] Invalid URL"), new SegmentListResponse({
        type: "imgo",
        segmentList: []
      });
    let cid = path[path.length - 2], vid = path[path.length - 1].split(".")[0];
    log("info", `[mango] 获取弹幕分段列表 - cid: ${cid}, vid: ${vid}`);
    let res;
    try {
      let videoInfoUrl = `${api_video_info}?cid=${cid}&vid=${vid}`;
      res = await httpGet(videoInfoUrl, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
    } catch (error) {
      return error.response?.status === 404 ? new SegmentListResponse({
        type: "imgo",
        segmentList: []
      }) : (log("error", "[mango] 请求视频信息失败:", error), new SegmentListResponse({
        type: "imgo",
        segmentList: []
      }));
    }
    let time = (typeof res.data == "string" ? JSON.parse(res.data) : res.data).data.info.time, useNewApi = true;
    try {
      let ctlBarrageUrl = `${api_ctl_barrage}?version=8.1.39&abroad=0&uuid=&os=10.15.7&platform=0&mac=&vid=${vid}&pid=&cid=${cid}&ticket=`, res2 = await httpGet(ctlBarrageUrl, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      }), ctlBarrage = typeof res2.data == "string" ? JSON.parse(res2.data) : res2.data;
      (!ctlBarrage.data || !ctlBarrage.data.cdn_list || !ctlBarrage.data.cdn_version) && (log("warn", "[mango] 新API缺少必要字段，返回空分段列表"), useNewApi = false);
      let segmentList = [];
      if (useNewApi) {
        let totalSegments = Math.ceil(time_to_second(time) / 60), cdnList = ctlBarrage.data.cdn_list.split(",")[0], cdnVersion = ctlBarrage.data.cdn_version;
        for (let i2 = 0; i2 < totalSegments; i2++)
          segmentList.push({
            type: "imgo",
            segment_start: i2 * 60,
            // 每段开始时间（秒）
            segment_end: Math.min((i2 + 1) * 60, time_to_second(time)),
            // 每段结束时间（秒）
            url: `https://${cdnList}/${cdnVersion}/${i2}.json`
            // 每段弹幕URL
          });
      } else {
        let end_time = time_to_second(time);
        for (let i2 = 0; i2 < end_time; i2 += 60)
          segmentList.push({
            type: "imgo",
            segment_start: i2,
            // 每段开始时间（秒）
            segment_end: Math.min(i2 + 60, time_to_second(time)),
            // 每段结束时间（秒）
            url: `${api_rd_barrage}?vid=${vid}&cid=${cid}&time=${i2 * 1e3}`
            // 每段弹幕URL
          });
      }
      return new SegmentListResponse({
        type: "imgo",
        segmentList
      });
    } catch (error) {
      return log("error", "[mango] 请求弹幕分段数据失败:", error), new SegmentListResponse({
        type: "imgo",
        segmentList: []
      });
    }
  }
  async getEpisodeSegmentDanmu(segment) {
    try {
      let response = await httpGet(segment.url, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        },
        retries: 1
      }), contents = [];
      if (response && response.data) {
        let parsedData = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
        parsedData.data?.items && contents.push(...parsedData.data.items);
      }
      return contents;
    } catch (error) {
      throw log("error", "[mango] 请求分片弹幕失败:", error), error;
    }
  }
  buildDanAnyPayload(comments) {
    return {
      adapterId: "dan_any.adapter.mgtv-json",
      payload: { status: 0, data: { items: comments } },
      options: { platformTag: "imgo", extractLikes: true, preserveGradient: true }
    };
  }
  formatComments(comments) {
    return comments.map((item) => {
      let content = {
        timepoint: 0,
        // 弹幕发送时间（秒）
        ct: 1,
        // 弹幕类型，1-3 为滚动弹幕、4 为底部、5 为顶端、6 为逆向、7 为精确、8 为高级
        size: 25,
        //字体大小，25 为中，18 为小
        color: 16777215,
        //弹幕颜色，RGB 颜色转为十进制后的值，16777215 为白色
        unixtime: Math.floor(Date.now() / 1e3),
        //Unix 时间戳格式
        uid: 0,
        //发送人的 id
        content: ""
      };
      return item?.v2_color && (content.color = this.transformV2Color(item?.v2_color)), item?.v2_position && (item?.v2_position === 1 ? content.ct = 5 : item?.v2_position === 2 && (content.ct = 4)), content.timepoint = item.time / 1e3, content.content = item.content, content.uid = item.uid, content.like = item.v2_up_count, content;
    });
  }
}, __name(_o, "MangoSource"), _o);
async function searchBangumiData() {
  return [];
}
__name(searchBangumiData, "searchBangumiData");
var TMDB_PENDING = /* @__PURE__ */ new Map();
async function tmdbApiGet(url, options = {}) {
  let tartgetUrl = `https://api.tmdb.org/3/${url}`, nextUrl = globals.makeProxyUrl(tartgetUrl);
  try {
    let response = await httpGet(nextUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      },
      signal: options.signal
      // 透传中断信号
    });
    return response.status != 200 ? null : response;
  } catch (error) {
    if (error.name === "AbortError")
      throw error;
    return log("error", "[system] [tmdb] Api error:", {
      message: error.message,
      name: error.name,
      stack: error.stack
    }), null;
  }
}
__name(tmdbApiGet, "tmdbApiGet");
async function searchTmdbTitles(title, mediaType = "multi", options = {}) {
  let {
    page = 1,
    // 起始页码
    maxPages = 3,
    // 最多获取几页结果
    signal = null
    // 中断信号
  } = options;
  if (options.page !== void 0) {
    let url = `search/${mediaType}?api_key=${globals.tmdbApiKey}&query=${encodeURIComponent(title)}&language=zh-CN&page=${page}`;
    return await tmdbApiGet(url, { signal });
  }
  let allResults = [];
  for (let currentPage = 1; currentPage <= maxPages; currentPage++) {
    if (signal && signal.aborted)
      throw new DOMException("Aborted", "AbortError");
    let url = `search/${mediaType}?api_key=${globals.tmdbApiKey}&query=${encodeURIComponent(title)}&language=zh-CN&page=${currentPage}`, response = await tmdbApiGet(url, { signal });
    if (!response || !response.data)
      break;
    let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
    if (!data.results || data.results.length === 0 || (allResults.push(...data.results), data.results.length < 20))
      break;
  }
  return log("info", `[system] [tmdb] 共获取到 ${allResults.length} 条搜索结果（最多${maxPages}页）`), {
    data: {
      results: allResults
    },
    status: 200
  };
}
__name(searchTmdbTitles, "searchTmdbTitles");
async function getTmdbJpDetail(mediaType, tmdbId, options = {}) {
  let url = `${mediaType}/${tmdbId}?api_key=${globals.tmdbApiKey}&language=ja-JP`;
  return await tmdbApiGet(url, options);
}
__name(getTmdbJpDetail, "getTmdbJpDetail");
async function getTmdbAlternativeTitles(mediaType, tmdbId, options = {}) {
  let url = `${mediaType}/${tmdbId}/alternative_titles?api_key=${globals.tmdbApiKey}`;
  return await tmdbApiGet(url, options);
}
__name(getTmdbAlternativeTitles, "getTmdbAlternativeTitles");
var getAlternativeEntries = /* @__PURE__ */ __name((altData) => altData?.data?.results || altData?.data?.titles || [], "getAlternativeEntries"), getAlternativeText = /* @__PURE__ */ __name((entry) => entry.title || entry.name || "", "getAlternativeText");
function pickChineseTitleFromAlternatives(altData) {
  let titles = getAlternativeEntries(altData);
  if (!titles.length) return null;
  for (let region of ["CN", "TW", "HK", "SG"]) {
    let match = titles.find((t) => (t.iso_3166_1 || t.iso_639_1) === region && !isNonChinese(getAlternativeText(t)));
    if (match) return getAlternativeText(match);
  }
  let anyChinese = titles.find((t) => !isNonChinese(getAlternativeText(t)));
  return anyChinese ? getAlternativeText(anyChinese) : null;
}
__name(pickChineseTitleFromAlternatives, "pickChineseTitleFromAlternatives");
function extractChineseTitleFromAlternatives(altData, queryTitle = "") {
  let titles = getAlternativeEntries(altData);
  if (!titles.length) return null;
  let cleanQuery = (queryTitle || "").toLowerCase().trim(), exactMatch = cleanQuery && titles.find((t) => getAlternativeText(t).toLowerCase().trim() === cleanQuery), chineseTitle = exactMatch ? getAlternativeText(exactMatch) : pickChineseTitleFromAlternatives(altData);
  return chineseTitle ? (log("info", `[system] [tmdb] 按优先级策略成功提取最佳别名: ${chineseTitle}`), chineseTitle) : null;
}
__name(extractChineseTitleFromAlternatives, "extractChineseTitleFromAlternatives");
async function getChineseTitleForResult(result, signal, queryTitle = "") {
  let resultTitle = result.name || result.title || "";
  if (queryTitle && resultTitle.toLowerCase().trim() === queryTitle.toLowerCase().trim() || !(isNonChinese(resultTitle) || queryTitle && resultTitle.toLowerCase().trim() !== queryTitle.toLowerCase().trim()))
    return resultTitle;
  log("info", `[system] [tmdb] 尝试获取中文别名以寻找更优匹配 (当前标题: "${resultTitle}")`);
  let mediaType = result.media_type || (result.name ? "tv" : "movie");
  try {
    if (signal && signal.aborted)
      throw new DOMException("Aborted", "AbortError");
    let altResp = await getTmdbAlternativeTitles(mediaType, result.id, { signal });
    if (signal && signal.aborted)
      throw new DOMException("Aborted", "AbortError");
    let chineseTitle = extractChineseTitleFromAlternatives(altResp, queryTitle);
    return chineseTitle ? (log("info", `[system] [tmdb] 将使用别名进行相似匹配: ${chineseTitle}`), chineseTitle) : (log("info", `[system] [tmdb] 未找到中文别名，使用原标题: ${resultTitle}`), resultTitle);
  } catch (error) {
    if (error.name === "AbortError")
      throw error;
    return log("error", `[system] [tmdb] 获取别名失败: ${error.message}`), resultTitle;
  }
}
__name(getChineseTitleForResult, "getChineseTitleForResult");
async function getTmdbJaOriginalTitle(title, signal = null, sourceLabel = "Unknown") {
  let cleanTitle = cleanSearchQuery(title);
  if (cleanTitle !== title && log("info", `[system] [tmdb] 优化搜索关键词: "${title}" -> "${cleanTitle}"`), globals.useBangumiData) {
    let localMatches = await searchBangumiData(cleanTitle, ["tmdb", "bangumi", "anidb"]);
    if (localMatches && localMatches.length > 0) {
      localMatches.length > 1 && localMatches.sort((a, b) => {
        let aExact = a.titles.some((t) => t === cleanTitle), bExact = b.titles.some((t) => t === cleanTitle);
        return aExact && !bExact ? -1 : !aExact && bExact ? 1 : 0;
      });
      let m = localMatches[0], displayTitle = m.titles.find((t) => t && t.includes(cleanTitle)) || m.titles[1] || m.title, jaOriginalTitle = m.title;
      return log("info", `[system] [tmdb] Bangumi-Data 本地命中，提取原名成功: 原名=${jaOriginalTitle}, 别名=${displayTitle}（检索词：${cleanTitle}）`), { title: stripSeasonMarker(jaOriginalTitle), cnAlias: displayTitle };
    }
  }
  if (!globals.tmdbApiKey)
    return log("info", "[system] [tmdb] 未配置API密钥，跳过TMDB网络搜索"), null;
  let task = TMDB_PENDING.get(cleanTitle);
  if (task)
    log("info", `[system] [tmdb] 加入正在进行的搜索: ${cleanTitle} (${sourceLabel})`);
  else {
    let masterController = new AbortController();
    task = {
      controller: masterController,
      refCount: 0,
      promise: (async () => {
        try {
          let backgroundSignal = masterController.signal, isValidContent = /* @__PURE__ */ __name((mediaInfo) => {
            let genreIds = mediaInfo.genre_ids || [], genres = mediaInfo.genres || [], allGenreIds = genreIds.length > 0 ? genreIds : genres.map((g) => g.id), originalLanguage = mediaInfo.original_language || "";
            return allGenreIds.includes(16) ? { isValid: true, reason: "明确动画类型(genre_id: 16)" } : originalLanguage === "ja" ? { isValid: true, reason: "原始语言为日语(ja),可能是日剧/日影/日综艺" } : {
              isValid: false,
              reason: `非动画且非日语内容(language: ${originalLanguage}, genres: ${allGenreIds.join(",")})`
            };
          }, "isValidContent"), similarity = /* @__PURE__ */ __name((s1, s2) => {
            let normalize = /* @__PURE__ */ __name((str) => str.toLowerCase().replace(/\s+/g, "").replace(/[：:、，。！？；""''（）【】《》]/g, "").trim(), "normalize"), n1 = normalize(s1), n2 = normalize(s2);
            if (n1 === n2) return 1;
            let shorter = n1.length < n2.length ? n1 : n2, longer = n1.length >= n2.length ? n1 : n2;
            if (longer.includes(shorter) && shorter.length > 0)
              return 0.6 + shorter.length / longer.length * 0.3;
            let longer2 = s1.length > s2.length ? s1 : s2, shorter2 = s1.length > s2.length ? s2 : s1;
            if (longer2.length === 0) return 1;
            let editDistance = /* @__PURE__ */ __name((str1, str2) => {
              str1 = str1.toLowerCase(), str2 = str2.toLowerCase();
              let costs = [];
              for (let i2 = 0; i2 <= str1.length; i2++) {
                let lastValue = i2;
                for (let j = 0; j <= str2.length; j++)
                  if (i2 === 0)
                    costs[j] = j;
                  else if (j > 0) {
                    let newValue = costs[j - 1];
                    str1.charAt(i2 - 1) !== str2.charAt(j - 1) && (newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1), costs[j - 1] = lastValue, lastValue = newValue;
                  }
                i2 > 0 && (costs[str2.length] = lastValue);
              }
              return costs[str2.length];
            }, "editDistance");
            return (longer2.length - editDistance(longer2, shorter2)) / longer2.length;
          }, "similarity");
          if (log("info", `[system] [tmdb] 正在搜索 (Shared Task): ${cleanTitle}`), backgroundSignal.aborted) throw new DOMException("Aborted", "AbortError");
          let respZh = await searchTmdbTitles(cleanTitle, "multi", { signal: backgroundSignal });
          if (!respZh || !respZh.data)
            return log("info", "[system] [tmdb] TMDB搜索结果为空"), null;
          let dataZh = typeof respZh.data == "string" ? JSON.parse(respZh.data) : respZh.data;
          if (!dataZh.results || dataZh.results.length === 0)
            return log("info", "[system] [tmdb] TMDB未找到任何结果"), null;
          let validResults = [], invalidItems = [];
          for (let item of dataZh.results) {
            let validation = isValidContent(item);
            if (validation.isValid)
              validResults.push(item);
            else {
              let itemTitle = item.name || item.title || "未知";
              invalidItems.push(`${itemTitle}(${validation.reason})`);
            }
          }
          if (validResults.length === 0)
            return log("info", "[system] [tmdb] 数据清洗拦截: 搜索结果中没有任何目标类型(动画/日文)的内容"), null;
          log("info", `[system] [tmdb] 数据清洗完成: 保留 ${validResults.length} 个有效条目参与匹配，过滤 ${invalidItems.length} 个无关条目${invalidItems.length > 0 ? "，过滤详情: " + invalidItems.join(", ") : ""}`);
          let bestMatch = null, bestScore = -1, bestMatchChineseTitle = null, alternativeTitleFetchCount = 0, MAX_ALTERNATIVE_FETCHES = 5, skipAlternativeFetch = false;
          for (let result of validResults) {
            let resultTitle = result.name || result.title || "";
            if (!resultTitle) continue;
            let directScore = similarity(cleanTitle, resultTitle), originalTitle = result.original_name || result.original_title || "", originalScore = originalTitle ? similarity(cleanTitle, originalTitle) : 0, initialScore = Math.max(directScore, originalScore);
            if (initialScore === 1 && !skipAlternativeFetch) {
              skipAlternativeFetch = true, log("info", `[system] [tmdb] 匹配检查 "${resultTitle}" - 相似度: 100.00% (完全匹配，跳过后续所有别名搜索)`), initialScore > bestScore && (bestScore = initialScore, bestMatch = result, bestMatchChineseTitle = resultTitle);
              continue;
            }
            let chineseTitle, finalScore, isExactMatch = resultTitle.toLowerCase().trim() === cleanTitle.toLowerCase().trim();
            if (skipAlternativeFetch || isExactMatch)
              chineseTitle = resultTitle, finalScore = initialScore, skipAlternativeFetch && isExactMatch ? log("info", `[system] [tmdb] 匹配检查 "${resultTitle}" - 相似度: ${(finalScore * 100).toFixed(2)}% (已找到完全匹配，跳过别名搜索)`) : log("info", `[system] [tmdb] 匹配检查 "${resultTitle}" - 相似度: ${(finalScore * 100).toFixed(2)}%`);
            else {
              if (alternativeTitleFetchCount < MAX_ALTERNATIVE_FETCHES)
                try {
                  chineseTitle = await getChineseTitleForResult(result, backgroundSignal, cleanTitle), chineseTitle !== resultTitle && alternativeTitleFetchCount++;
                } catch (error) {
                  if (error.name === "AbortError") throw error;
                  log("error", `[system] [tmdb] 处理结果失败: ${error.message}`), chineseTitle = resultTitle;
                }
              else
                chineseTitle = resultTitle, log("info", `[system] [tmdb] 已达到别名获取上限(${MAX_ALTERNATIVE_FETCHES})，使用原标题: ${resultTitle}`);
              let finalDirectScore = similarity(cleanTitle, chineseTitle);
              finalScore = Math.max(finalDirectScore, originalScore);
              let displayInfo = chineseTitle !== resultTitle ? `"${resultTitle}" (别名: ${chineseTitle})` : `"${resultTitle}"`;
              log("info", `[system] [tmdb] 匹配检查 ${displayInfo} - 相似度: ${(finalScore * 100).toFixed(2)}%`), finalScore === 1 && !skipAlternativeFetch && (skipAlternativeFetch = true, log("info", "[system] [tmdb] 通过别名找到完全匹配，跳过后续所有别名搜索"));
            }
            finalScore > bestScore && (bestScore = finalScore, bestMatch = result, bestMatchChineseTitle = chineseTitle);
          }
          if (!bestMatch || bestScore < 0.4)
            return log("info", `[system] [tmdb] 最佳匹配相似度过低或未找到匹配 (${bestMatch ? (bestScore * 100).toFixed(2) + "%" : "N/A"}),跳过`), null;
          log("info", `[system] [tmdb] TMDB最佳匹配: ${bestMatchChineseTitle}, 相似度: ${(bestScore * 100).toFixed(2)}%`);
          let mediaType = bestMatch.media_type || (bestMatch.name ? "tv" : "movie"), detailResp = await getTmdbJpDetail(mediaType, bestMatch.id, { signal: backgroundSignal }), jaOriginalTitle;
          if (!detailResp || !detailResp.data)
            jaOriginalTitle = bestMatch.name || bestMatch.title, log("info", `[system] [tmdb] 使用中文搜索结果标题: ${jaOriginalTitle}`);
          else {
            let detail = typeof detailResp.data == "string" ? JSON.parse(detailResp.data) : detailResp.data;
            jaOriginalTitle = detail.original_name || detail.original_title || detail.name || detail.title, log("info", `[system] [tmdb] 找到日语原名: ${jaOriginalTitle}`);
          }
          return { title: stripSeasonMarker(jaOriginalTitle), cnAlias: bestMatchChineseTitle };
        } catch (error) {
          return error.name === "AbortError" ? (log("info", `[system] [tmdb] 后台搜索任务已完全终止 (${cleanTitle})`), null) : (log("error", "[system] [tmdb] Background Search error:", {
            message: error.message,
            name: error.name,
            stack: error.stack
          }), null);
        }
      })().finally(() => {
        TMDB_PENDING.delete(cleanTitle);
      })
    }, TMDB_PENDING.set(cleanTitle, task), log("info", `[system] [tmdb] 启动新搜索任务: ${cleanTitle}`);
  }
  task.refCount++;
  let leaveTask = /* @__PURE__ */ __name(() => {
    TMDB_PENDING.get(cleanTitle) === task && (task.refCount--, task.refCount <= 0 && (log("info", `[system] [tmdb] 所有调用者已取消，终止后台请求: ${cleanTitle}`), task.controller.abort()));
  }, "leaveTask"), abortHandler;
  if (signal) {
    if (signal.aborted)
      return leaveTask(), log("info", `[system] [tmdb] 搜索已被中断 (Source: ${sourceLabel})`), null;
    signal.addEventListener("abort", leaveTask);
  }
  try {
    let userAbortPromise = new Promise((_, reject) => {
      signal && (abortHandler = /* @__PURE__ */ __name(() => reject(new DOMException("Aborted", "AbortError")), "abortHandler"), signal.addEventListener("abort", abortHandler));
    });
    return await Promise.race([task.promise, userAbortPromise]);
  } catch (error) {
    return error.name === "AbortError" ? (log("info", `[system] [tmdb] 搜索已被中断 (Source: ${sourceLabel})`), null) : (log("error", `[system] [tmdb] 搜索异常: ${error.message}`), null);
  } finally {
    signal && (signal.removeEventListener("abort", leaveTask), abortHandler && signal.removeEventListener("abort", abortHandler));
  }
}
__name(getTmdbJaOriginalTitle, "getTmdbJaOriginalTitle");
var SEASON_MARKER_SOURCE = "第?\\s*(?:\\d+|[一二三四五六七八九十]+)\\s*(?:[季期部]|赛段)|\\d+(?:st|nd|rd|th)\\s+(?:season|stage)|season\\s*\\d+|s\\d+|part\\s*\\d+|act\\s*\\d+|phase\\s*\\d+|the\\s+final\\s+season", KANA_SOURCE = "\\u3041-\\u3096\\u30A1-\\u30FA\\u30FC", SUBTITLE_SEPARATOR_SOURCE = `[:：]\\s|[~～\\u301C](?![${KANA_SOURCE}]|$)|(?<![${KANA_SOURCE}])[~～\\u301C]`, SUFFIX_PATTERN = new RegExp(`(?:\\s+|^)(?:${SEASON_MARKER_SOURCE}|(?:movie|film|ova|oad|sp|剧场版|劇場版|续[篇集]|外传)(?![a-z]))|${SUBTITLE_SEPARATOR_SOURCE}|\\s+.*?篇|(?<=\\s|^)\\d+$`, "i"), SEASON_MARKER_PATTERN = new RegExp(`(?:\\s+|^)(?:${SEASON_MARKER_SOURCE})`, "i"), SEPARATOR_REGEX = new RegExp(` |${SUBTITLE_SEPARATOR_SOURCE}`);
function detectSuffixStart(title) {
  let match = title.match(SUFFIX_PATTERN);
  return match ? match.index : title.length;
}
__name(detectSuffixStart, "detectSuffixStart");
function cleanSearchQuery(title) {
  let limit = detectSuffixStart(title);
  return limit < title.length ? title.substring(0, limit).trim() : title;
}
__name(cleanSearchQuery, "cleanSearchQuery");
function stripSeasonMarker(title) {
  let match = title.match(SEASON_MARKER_PATTERN);
  return match && title.substring(0, match.index).trim() || title;
}
__name(stripSeasonMarker, "stripSeasonMarker");
function smartTitleReplace(animes, cnAlias) {
  if (!animes || animes.length === 0 || !cnAlias) return;
  let validCount = 0;
  for (let anime of animes)
    anime._displayTitle = anime._displayTitle || anime.title || "", anime.isLocalPriority || anime._displayTitle.includes(cnAlias) || validCount++;
  if (validCount === 0) return;
  log("info", `[system] [tmdb] 启动智能替换，目标别名: "${cnAlias}"，待处理条目: ${validCount}`);
  let baseTitles = animes.map((a) => {
    let t = a.org_title || a.title || "";
    return t.substring(0, detectSuffixStart(t));
  }), lcp = "";
  if (baseTitles.length > 0) {
    let sorted = baseTitles.concat().sort(), a1 = sorted[0], a2 = sorted[sorted.length - 1], i2 = 0;
    for (; i2 < a1.length && a1.charAt(i2) === a2.charAt(i2); ) i2++;
    lcp = a1.substring(0, i2);
  }
  lcp && lcp.length > 1 && log("info", `[system] [tmdb] 计算出最长公共前缀 (LCP): "${lcp}"`);
  for (let anime of animes) {
    let originalTitle = anime.title || "";
    if (!(anime.isLocalPriority || originalTitle.includes(cnAlias)))
      if (lcp && lcp.length > 1 && originalTitle.startsWith(lcp)) {
        let suffix = originalTitle.substring(lcp.length).trim();
        anime._displayTitle = suffix ? `${cnAlias}${suffix.match(/^[~～:：]/) ? "" : " "}${suffix}` : cnAlias, log("info", `[system] [tmdb] [LCP模式] "${originalTitle}" -> "${anime._displayTitle}"`);
      } else {
        let match = originalTitle.match(SEPARATOR_REGEX);
        if (match) {
          let prefix = originalTitle.substring(0, match.index).trim(), suffix = originalTitle.substring(match.index);
          if (prefix && SUFFIX_PATTERN.test(prefix)) {
            let subMatch = suffix.trim().match(SEPARATOR_REGEX), subSuffix = subMatch ? suffix.trim().substring(subMatch.index) : "";
            anime._displayTitle = `${prefix} ${cnAlias}${subSuffix}`, log("info", `[system] [tmdb] [前缀保护模式] "${originalTitle}" -> "${anime._displayTitle}"`);
          } else
            anime._displayTitle = cnAlias + suffix, log("info", `[system] [tmdb] [分隔符模式] "${originalTitle}" -> "${anime._displayTitle}"`);
        } else
          isNonChinese(originalTitle) ? (anime._displayTitle = cnAlias, log("info", `[system] [tmdb] [纯外文全替模式] "${originalTitle}" -> "${anime._displayTitle}"`)) : log("info", `[system] [tmdb] [跳过替换] "${originalTitle}" 含有中文且特征不符，拒绝强制全替以防误杀`);
      }
  }
}
__name(smartTitleReplace, "smartTitleReplace");
var BahamutSource = (_p = class extends BaseSource {
  async search(keyword) {
    try {
      let localMatches = [];
      globals.useBangumiData && (localMatches = await searchBangumiData(keyword, ["gamer", "gamer_hk"]), log("info", `[bahamut] Bangumi-Data 本地命中 ${localMatches.length} 条数据（检索词：${keyword}）`));
      let localWithVideoSn = localMatches.filter((m) => m.video_sn);
      if (localMatches.length > 0 && localMatches.length === localWithVideoSn.length)
        return log("info", "[bahamut] Bangumi-Data 本地命中均含 video_sn，启用数据源直通模式（跳过搜索接口）"), localMatches.map((m) => {
          let finalTitle = (m.titles.find((t) => t && t.includes(keyword)) || m.titles[1] || m.title) + (m.titleSuffix || "");
          return {
            video_sn: parseInt(m.video_sn),
            title: finalTitle,
            _displayTitle: finalTitle,
            isLocalPriority: true,
            aliases: [...m.titles],
            _typeStr: m.typeStr,
            _fromDataSourceDirectHit: true,
            // 标记来源于数据源直通模式
            _originalQuery: keyword,
            // 保留 begin 年份供 handleAnimes 使用
            _bangumiBegin: m.begin || null
          };
        });
      let traditionalizedKeyword = traditionalized(keyword), tmdbSearchKeyword = keyword, encodedKeyword = encodeURIComponent(traditionalizedKeyword);
      log("info", `[bahamut] 原始搜索词: ${keyword}`), log("info", `[bahamut] 巴哈使用搜索词: ${traditionalizedKeyword}`);
      let tmdbAbortController = new AbortController(), originalSearchPromise = (async () => {
        try {
          let targetUrl = `https://api.gamer.com.tw/mobile_app/anime/v1/search.php?kw=${encodedKeyword}`, url = globals.makeProxyUrl(targetUrl), originalResp = await httpGet(url, {
            headers: {
              "Content-Type": "application/json",
              "User-Agent": "Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4"
            },
            retries: 3
          });
          if (originalResp && originalResp.data && originalResp.data.anime && originalResp.data.anime.length > 0) {
            tmdbAbortController.abort();
            let anime = originalResp.data.anime;
            for (let a of anime)
              try {
                a._originalQuery = keyword, a._searchUsedTitle = traditionalizedKeyword;
              } catch {
              }
            return log("info", `[bahamut] bahamutSearchresp (original): ${JSON.stringify(anime)}`), log("info", `[bahamut] 返回 ${anime.length} 条结果 (source: original)`), { success: true, data: anime, source: "original" };
          }
          return log("info", "[bahamut] 原始搜索成功，但未返回任何结果 (source: original)"), { success: false, source: "original" };
        } catch (error) {
          return log("error", "[bahamut] 原始搜索失败:", {
            message: error.message,
            name: error.name,
            stack: error.stack
          }), { success: false, source: "original" };
        }
      })(), tmdbSearchPromise = (async () => {
        try {
          await new Promise((resolve) => setTimeout(resolve, 100));
          let tmdbResult2 = await getTmdbJaOriginalTitle(tmdbSearchKeyword, tmdbAbortController.signal, "Bahamut");
          if (!tmdbResult2 || !tmdbResult2.title)
            return log("info", "[bahamut] TMDB转换未返回结果，取消日语原名搜索"), { success: false, source: "tmdb" };
          let { title: tmdbTitle, cnAlias } = tmdbResult2;
          log("info", `[bahamut] 使用日语原名进行搜索: ${tmdbTitle}`);
          let targetUrl = `https://api.gamer.com.tw/mobile_app/anime/v1/search.php?kw=${encodeURIComponent(tmdbTitle)}`, tmdbSearchUrl = globals.makeProxyUrl(targetUrl), tmdbResp = await httpGet(tmdbSearchUrl, {
            headers: {
              "Content-Type": "application/json",
              "User-Agent": "Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4"
            },
            signal: tmdbAbortController.signal,
            retries: 3
          });
          if (tmdbResp && tmdbResp.data && tmdbResp.data.anime && tmdbResp.data.anime.length > 0) {
            let anime = tmdbResp.data.anime;
            for (let a of anime)
              try {
                a._originalQuery = keyword, a._searchUsedTitle = tmdbTitle, a._tmdbCnAlias = cnAlias;
              } catch {
              }
            return log("info", `[bahamut] bahamutSearchresp (TMDB): ${JSON.stringify(anime)}`), log("info", `[bahamut] 返回 ${anime.length} 条结果 (source: tmdb)`), { success: true, data: anime, source: "tmdb" };
          }
          return log("info", "[bahamut] 日语原名搜索成功，但未返回任何结果 (source: tmdb)"), { success: false, source: "tmdb" };
        } catch (error) {
          return error.name === "AbortError" ? (log("info", "[bahamut] 原始搜索成功，中断日语原名搜索"), { success: false, source: "tmdb", aborted: true }) : (log("error", "[bahamut] TMDB搜索失败:", {
            message: error.message,
            name: error.name,
            stack: error.stack
          }), { success: false, source: "tmdb" });
        }
      })(), [originalResult, tmdbResult] = await Promise.all([
        originalSearchPromise,
        tmdbSearchPromise
      ]), finalResults = [];
      if (originalResult.success ? finalResults = originalResult.data : tmdbResult.success ? finalResults = tmdbResult.data : log("info", "[bahamut] 原始搜索和基于TMDB的搜索均未返回任何结果"), finalResults.length > 0 && localMatches.length > 0)
        for (let item of finalResults) {
          if (!item || !item.acg_sn) continue;
          let matchedLocal = localMatches.find((m) => String(item.acg_sn) === String(m.siteId)) || localMatches.find((m) => item.title && m.title === item.title);
          if (matchedLocal) {
            let originalBahamutTitle = item.title, finalTitle = (matchedLocal.titles.find((t) => t && t.includes(keyword)) || matchedLocal.titles[1] || matchedLocal.title) + (matchedLocal.titleSuffix || "");
            item.title = finalTitle, item._displayTitle = finalTitle, item.isLocalPriority = true, item.aliases = [...matchedLocal.titles], originalBahamutTitle && !item.aliases.includes(originalBahamutTitle) && item.aliases.push(originalBahamutTitle), item._typeStr = matchedLocal.typeStr, log("info", `[bahamut] 网络结果 [${item.title}] 成功对齐本地 Bangumi-Data 数据`);
          }
        }
      return finalResults;
    } catch (error) {
      return log("error", "[bahamut] getBahamutAnimes error:", {
        message: error.message,
        name: error.name,
        stack: error.stack
      }), [];
    }
  }
  async getEpisodes(id) {
    try {
      let targetUrl = `https://api.gamer.com.tw/anime/v1/video.php?videoSn=${id}`, url = globals.makeProxyUrl(targetUrl), resp = await httpGet(url, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4"
        },
        retries: 3
      });
      if (!resp || !resp.data)
        return log("info", "[bahamut] getBahamutEposides: 请求失败或无数据返回"), [];
      if (!resp.data.data || !resp.data.data.video || !resp.data.data.anime)
        return log("info", "[bahamut] getBahamutEposides: video 或 anime 不存在"), [];
      let { video: vData, anime: aData } = resp.data.data;
      return log("info", `[bahamut] getBahamutEposides: videoSn=${vData.videoSn}, animeSn=${aData.animeSn}, title=${aData.title}, totalEpisode=${aData.totalEpisode}, episodes=${JSON.stringify(aData.episodes)}`), resp.data.data;
    } catch (error) {
      return log("error", "[bahamut] getBahamutEposides error:", {
        message: error.message,
        name: error.name,
        stack: error.stack
      }), [];
    }
  }
  /**
   * 处理搜索结果
   * @param {Array} sourceAnimes 原始数据
   * @param {string} queryTitle 关键词
   * @param {Array} curAnimes 结果池
   * @param {Map|null} detailStore 详情缓存
   * @param {number|null} querySeason 目标季度
   */
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [], isJapaneseKeyword = /[\u3040-\u309F\u30A0-\u30FF]/.test(queryTitle);
    queryTitle = traditionalized(queryTitle);
    function bahamutTitleMatches(itemTitle, queryTitle2, searchUsedTitle) {
      if (!itemTitle) return false;
      let tItem = String(itemTitle), q = String(queryTitle2 || ""), used = String(searchUsedTitle || "");
      if (globals.strictTitleMatch)
        return !!(strictTitleMatch(tItem, q) || used && strictTitleMatch(tItem, used));
      let normalizedItem = normalizeTitleForMatch(tItem), normalizedQ = normalizeTitleForMatch(q), normalizedUsed = used ? normalizeTitleForMatch(used) : "";
      return !!(normalizedItem.includes(normalizedQ) || normalizedUsed && normalizedItem.includes(normalizedUsed) || normalizedItem.toLowerCase().includes(normalizedQ.toLowerCase()) || normalizedUsed && normalizedItem.toLowerCase().includes(normalizedUsed.toLowerCase()));
    }
    __name(bahamutTitleMatches, "bahamutTitleMatches");
    let filtered = (Array.isArray(sourceAnimes) ? sourceAnimes : []).filter((item) => {
      let itemTitle = item.title || "", usedSearchTitle = item._searchUsedTitle || item._originalQuery || "";
      if (isJapaneseKeyword || item._searchUsedTitle && item._searchUsedTitle !== queryTitle)
        return log("info", `[bahamut] 命中日语关键词或TMDB结果，绕过匹配规则直接保留: ${itemTitle}`), recordTitleDecision({
          config: null,
          label: "巴哈姆特标题匹配",
          mode: "日语关键词与 TMDB 检索词跳过标题判定，直接保留",
          group: itemTitle,
          value: itemTitle,
          source: "bahamut",
          query: queryTitle,
          matched: true,
          reason: isJapaneseKeyword ? "日语关键词不做标题匹配，直接保留" : "TMDB检索词不做标题匹配，直接保留"
        }), true;
      let isMatch = bahamutTitleMatches(itemTitle, queryTitle, usedSearchTitle) || Array.isArray(item.aliases) && item.aliases.some((alias) => bahamutTitleMatches(alias, queryTitle, usedSearchTitle));
      return recordTitleDecision({
        ...titleDecisionMeta({ label: "巴哈姆特标题匹配", mode: "归一化后包含匹配（繁简归一、忽略大小写）" }),
        group: itemTitle,
        value: itemTitle,
        source: "bahamut",
        query: queryTitle,
        matched: isMatch,
        reason: isMatch ? "巴哈姆特标题归一化后包含匹配" : "标题与检索词不匹配"
      }), isMatch;
    });
    filtered.forEach((item) => {
      item._originalTitleAlias = item.title ? simplized(item.title) : "";
    });
    let cnAlias = filtered.length > 0 ? filtered[0]._tmdbCnAlias : null;
    smartTitleReplace(filtered, cnAlias);
    let resolvedQuerySeason = querySeason !== null ? querySeason : getExplicitSeasonNumber(queryTitle), matchedAnimes = filtered;
    if (resolvedQuerySeason !== null) {
      let seasonFiltered = filtered.filter((anime) => {
        let titleToCheck = anime._displayTitle || anime.title, s = extractSeasonNumberFromAnimeTitle(titleToCheck).season;
        return s === resolvedQuerySeason || resolvedQuerySeason === 1 && s === null;
      });
      seasonFiltered.length > 0 && (matchedAnimes = seasonFiltered, log("info", `[bahamut] 结果已命中目标季(第${resolvedQuerySeason}季)，跳过非目标季相关请求`));
    }
    let episodeCache = /* @__PURE__ */ new Map(), processBahamutAnimes = await Promise.all(matchedAnimes.map(async (anime) => {
      try {
        let cacheKey = String(anime.video_sn);
        episodeCache.has(cacheKey) || episodeCache.set(cacheKey, this.getEpisodes(anime.video_sn));
        let epData = await episodeCache.get(cacheKey);
        if (!epData || typeof epData != "object" || Array.isArray(epData)) return null;
        let detail = epData.video, eps = null;
        epData.anime.episodes && (eps = epData.anime.episodes[0] || Object.values(epData.anime.episodes)[0]);
        let links = [];
        if (eps && Array.isArray(eps))
          for (let ep of eps) {
            let epTitle = `第${ep.episode}集`;
            links.push({
              name: ep.episode.toString(),
              url: ep.videoSn.toString(),
              title: `【bahamut】 ${epTitle}`
            });
          }
        if (links.length > 0) {
          let resolvedYear = null;
          if (anime._bangumiBegin && (resolvedYear = parseInt(anime._bangumiBegin.substring(0, 4))), !resolvedYear && epData.anime && epData.anime.seasonStart && (resolvedYear = new Date(epData.anime.seasonStart).getFullYear()), !resolvedYear && detail && detail.upTime) {
            let upTimeMatch = String(detail.upTime).match(/(\d{4})/);
            upTimeMatch && (resolvedYear = parseInt(upTimeMatch[1]));
          }
          if (!resolvedYear) {
            let yearMatch = (anime.info || "").match(/(\d{4})/);
            yearMatch && (resolvedYear = parseInt(yearMatch[1]));
          }
          let resolvedCover = epData.anime && epData.anime.cover || anime.cover || detail && detail.cover || "", displayTitle = anime._displayTitle || simplized(anime.title), aliases = Array.isArray(anime.aliases) ? [...anime.aliases] : [];
          anime._originalTitleAlias && anime._originalTitleAlias !== displayTitle && !aliases.includes(anime._originalTitleAlias) && aliases.push(anime._originalTitleAlias);
          let itemType = anime._typeStr || "动漫", fullTitle = epData.anime && epData.anime.title || detail && detail.title || "";
          fullTitle.includes("[電影]") ? itemType = "剧场版" : fullTitle.includes("[特別篇]") && (itemType = "OVA");
          let transformedAnime = {
            animeId: anime.video_sn,
            bangumiId: String(anime.video_sn),
            animeTitle: `${displayTitle}(${resolvedYear || "N/A"})【${itemType}】from bahamut`,
            aliases,
            type: "动漫",
            typeDescription: "动漫",
            imageUrl: resolvedCover,
            startDate: resolvedYear ? generateValidStartDate(resolvedYear) : generateValidStartDate(epData.anime.seasonStart ? new Date(epData.anime.seasonStart).getFullYear() : null),
            episodeCount: links.length,
            rating: detail.rating,
            isFavorited: true,
            source: "bahamut"
          };
          tmpAnimes.push(transformedAnime), addAnime({ ...transformedAnime, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
        }
      } catch (error) {
        log("error", `[bahamut] Error processing anime: ${error.message}`);
      }
    }));
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), processBahamutAnimes;
  }
  async getEpisodeDanmu(id) {
    let danmus = [];
    try {
      let targetUrl = `https://api.gamer.com.tw/anime/v1/danmu.php?geo=TW%2CHK&videoSn=${id}`, url = globals.makeProxyUrl(targetUrl), resp = await httpGet(url, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4"
        },
        retries: 3
      });
      return resp.data && resp.data.data && resp.data.data.danmu && (danmus = resp.data.data.danmu), danmus;
    } catch (error) {
      throw log("error", "[bahamut] fetchBahamutEpisodeDanmu error:", {
        message: error.message,
        name: error.name,
        stack: error.stack
      }), error;
    }
  }
  async getEpisodeDanmuSegments(id) {
    return log("info", "[bahamut] 获取巴哈姆特弹幕分段列表...", id), new SegmentListResponse({
      type: "bahamut",
      segmentList: [{
        type: "bahamut",
        segment_start: 0,
        segment_end: 3e4,
        url: id
      }]
    });
  }
  async getEpisodeSegmentDanmu(segment) {
    return this.getEpisodeDanmu(segment.url);
  }
  buildDanAnyPayload(comments) {
    return {
      adapterId: "dan_any.adapter.baha-json",
      payload: { data: { danmu: comments, totalCount: comments.length } },
      options: { platformTag: "bahamut", extractLikes: false }
    };
  }
  formatComments(comments) {
    let positionToMode = { 0: 1, 1: 5, 2: 4 };
    return comments.map((c) => ({
      cid: Number(c.sn),
      p: `${(c.time / 10).toFixed(2)},${positionToMode[c.position] || c.tp},${parseInt(c.color.slice(1), 16)},[bahamut]`,
      m: c.text,
      t: c.time / 10
    }));
  }
}, __name(_p, "BahamutSource"), _p);
var BUILTIN_EPISODE_PREFIX = "REXDIRECT_BUILTIN_EPISODE__", CUSTOM_ANIME_PREFIX = "REXDIRECT_CUSTOM_ANIME__", CUSTOM_EPISODE_PREFIX = "REXDIRECT_CUSTOM_EPISODE__", AUTO_EPISODE_PREFIX = "REXDIRECT_AUTO_EPISODE__", META_CACHE_KEY = "rex_direct_meta_v1", MAX_META_ENTRIES = 80, SEARCH_CACHE_KEY = "rex_direct_search_source_cache_v4", DETAIL_CACHE_KEY = "rex_direct_detail_cache_v3", DIR_CACHE_KEY = "rex_direct_dir_cache_v1", SEARCH_CACHE_TTL_MS = 1800 * 1e3, DETAIL_CACHE_TTL_MS = 360 * 60 * 1e3, DIR_CACHE_TTL_MS = 360 * 60 * 1e3, MAX_SEARCH_CACHE = 120, MAX_DETAIL_CACHE = 50, MAX_DIR_CACHE = 24;
var MEM_TTL_CACHES = /* @__PURE__ */ new Map(), MEM_META_MAP = null, COLOR_PALETTE = [
  16711680,
  16776960,
  16752384,
  16738740,
  13445375,
  11730943,
  11730790
], MEM_STATES = /* @__PURE__ */ new Map(), MEM_AUTO_IDS = /* @__PURE__ */ new Map(), STATE_TTL_MS = 1800 * 1e3;
function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value == "string")
    try {
      let parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  return [];
}
__name(asArray, "asArray");
function normalizeServerUrl(server) {
  return String(server || "").trim().replace(/\/+$/, "");
}
__name(normalizeServerUrl, "normalizeServerUrl");
function looksLikeServerAddress(value) {
  return /^(https?:\/\/|localhost\b|127\.0\.0\.1\b)/i.test(String(value || "").trim());
}
__name(looksLikeServerAddress, "looksLikeServerAddress");
function parseServerLine(line) {
  let raw = String(line || "").trim();
  if (!raw) return null;
  let match = raw.match(/[，,]/);
  if (!match) {
    let server2 = normalizeServerUrl(raw);
    return server2 ? { title: "", server: server2 } : null;
  }
  let title = raw.slice(0, match.index).trim(), server = normalizeServerUrl(raw.slice(match.index + match[0].length));
  return server ? { title, server } : null;
}
__name(parseServerLine, "parseServerLine");
function isExtraServerEnabled(flag) {
  if (flag == null || flag === "") return true;
  let value = String(flag).trim().toLowerCase();
  return !["off", "false", "0", "close", "disabled", "关闭", "關閉"].includes(value);
}
__name(isExtraServerEnabled, "isExtraServerEnabled");
function assignDefaultServerTitles(list) {
  let unnamed = list.filter((item) => !item.title), total = unnamed.length;
  for (let index = 0; index < total; index++) {
    let item = unnamed[index];
    item.title = total === 1 ? "补充源" : `补充源${index + 1}`;
  }
  return list;
}
__name(assignDefaultServerTitles, "assignDefaultServerTitles");
function getExtraServers(server) {
  let value = Array.isArray(server) ? server.join(`
`) : server, raw = String(value || "").trim();
  if (!raw) return [];
  let lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 1) {
    let parts = lines[0].split(/[，,]/).map((item) => item.trim()).filter(Boolean);
    if (parts.length > 1 && parts.every(looksLikeServerAddress))
      return assignDefaultServerTitles(dedupeServers(parts.map((item) => parseServerLine(item)).filter(Boolean)));
  }
  return assignDefaultServerTitles(dedupeServers(lines.map(parseServerLine).filter(Boolean)));
}
__name(getExtraServers, "getExtraServers");
function dedupeServers(list) {
  let map = /* @__PURE__ */ new Map();
  for (let item of list)
    item && item.server && !map.has(item.server) && map.set(item.server, item);
  return Array.from(map.values());
}
__name(dedupeServers, "dedupeServers");
function encodeToken(prefix, payload) {
  return prefix + encodeURIComponent(JSON.stringify(payload));
}
__name(encodeToken, "encodeToken");
function decodeToken(prefix, value) {
  if (typeof value != "string" || !value.startsWith(prefix)) return null;
  try {
    let parsed = JSON.parse(decodeURIComponent(value.slice(prefix.length)));
    return parsed && typeof parsed == "object" ? parsed : null;
  } catch {
    return null;
  }
}
__name(decodeToken, "decodeToken");
function isCustomAnimeId(value) {
  return typeof value == "string" && value.startsWith(CUSTOM_ANIME_PREFIX);
}
__name(isCustomAnimeId, "isCustomAnimeId");
function isCustomEpisodeId(value) {
  return typeof value == "string" && value.startsWith(CUSTOM_EPISODE_PREFIX);
}
__name(isCustomEpisodeId, "isCustomEpisodeId");
function parseBlockedKeywords(raw) {
  return String(raw || "").split(/[,，\n]/).map((item) => item.trim()).filter(Boolean);
}
__name(parseBlockedKeywords, "parseBlockedKeywords");
function isTitleBlocked(title, blockedList) {
  if (!blockedList.length || !title) return false;
  let text = String(title), simpleText = convertText(text, "t2s");
  return blockedList.some((keyword) => {
    let simpKeyword = convertText(keyword, "t2s");
    return text.includes(keyword) || text.toLowerCase().includes(keyword.toLowerCase()) || simpleText.includes(simpKeyword) || simpleText.toLowerCase().includes(simpKeyword.toLowerCase());
  });
}
__name(isTitleBlocked, "isTitleBlocked");
function filterAnimes(animes, searchBlockKeywords) {
  let blocked = parseBlockedKeywords(searchBlockKeywords);
  return blocked.length ? animes.filter((anime) => !isTitleBlocked(anime && anime.animeTitle, blocked)) : animes;
}
__name(filterAnimes, "filterAnimes");
function normalizeColorRatio(colorMode) {
  let mode = String(colorMode || "none").trim().toLowerCase();
  return !mode || mode === "none" || mode === "keep" || mode === "original" ? null : mode === "color0" || mode === "white" || mode === "0" ? 0 : mode === "color30" || mode === "p30" || mode === "30" || mode === "30%" ? 0.3 : mode === "color50" || mode === "partial" || mode === "p50" || mode === "50" || mode === "50%" ? 0.5 : mode === "color100" || mode === "all" || mode === "p100" || mode === "100" || mode === "100%" ? 1 : null;
}
__name(normalizeColorRatio, "normalizeColorRatio");
function rewriteCommentColor(comment, ratio) {
  if (ratio === null || !comment || typeof comment.p != "string") return comment;
  let parts = comment.p.split(","), colorIndex = parts.length >= 8 ? 3 : 2;
  if (colorIndex >= parts.length) return comment;
  let color = ratio > 0 && Math.random() < ratio ? COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)] : 16777215;
  return parts[colorIndex] = String(color), { ...comment, p: parts.join(",") };
}
__name(rewriteCommentColor, "rewriteCommentColor");
var MERGE_WINDOW_SECONDS = 60, LIKE_MIN_COUNT = 5, LIKE_HOT_SOURCES = /* @__PURE__ */ new Set(["[hanjutv]", "[sohu]", "[bilibili1]", "[migu]"]);
function getCommentTime(comment) {
  let time = Number.parseFloat(String(comment && comment.p || "").split(",")[0]);
  return Number.isFinite(time) ? time : 0;
}
__name(getCommentTime, "getCommentTime");
function mergeDuplicateMessages(list, bucketResolver) {
  let buckets = /* @__PURE__ */ new Map();
  for (let comment of Array.isArray(list) ? list : []) {
    if (!comment || typeof comment != "object" || typeof comment.p != "string") continue;
    let message = typeof comment.m == "string" ? comment.m : String(comment.m ?? "");
    if (!message) continue;
    let time = getCommentTime(comment), bucket = bucketResolver ? bucketResolver(time) : Math.floor(time / MERGE_WINDOW_SECONDS);
    buckets.has(bucket) || buckets.set(bucket, /* @__PURE__ */ new Map());
    let map = buckets.get(bucket), key = message.replace(/\s*[xX×]\s*\d+\s*$/, "").trim();
    if (!key) continue;
    let existing = map.get(key);
    existing ? (existing.count += 1, existing.like += Number(comment.like) || 0, time < existing.earliestT && (existing.earliestT = time, existing.base = comment)) : map.set(key, { count: 1, earliestT: time, base: comment, like: Number(comment.like) || 0 });
  }
  let merged = [];
  for (let map of buckets.values())
    for (let [text, info] of map.entries()) {
      let next = { ...info.base };
      info.like > 0 && (next.like = info.like), next.m = info.count > 1 ? `${text} x ${info.count}` : text, merged.push(next);
    }
  return merged.sort((a, b) => getCommentTime(a) - getCommentTime(b)), merged;
}
__name(mergeDuplicateMessages, "mergeDuplicateMessages");
function formatLikeCount(count) {
  return count >= 1e4 ? `${(count / 1e4).toFixed(1)}w` : count >= 1e3 ? `${(count / 1e3).toFixed(1)}k` : String(count);
}
__name(formatLikeCount, "formatLikeCount");
function appendLikeBadges(list) {
  return (Array.isArray(list) ? list : []).map((comment) => {
    let like = Number(comment && comment.like) || 0;
    if (!comment || like < LIKE_MIN_COUNT) return comment;
    let tagMatch = String(comment.p || "").match(/,(\[[^\]]+\])$/), tag = tagMatch ? tagMatch[1] : "", hotThreshold = tag.includes("韩小圈") || tag.includes("极速版") || LIKE_HOT_SOURCES.has(tag) ? 100 : 1e3, icon = like >= hotThreshold ? "🔥" : "♡", { like: _like, ...rest } = comment;
    return { ...rest, m: `${comment.m} ${icon}${formatLikeCount(like)}` };
  });
}
__name(appendLikeBadges, "appendLikeBadges");
function processDanmuComments(list, options) {
  let convertMode = options.convertMode || "none", blocked = parseBlockedKeywords(options.blockKeywords), ratio = normalizeColorRatio(options.colorMode), maxCount = Math.max(0, Number.parseInt(String(options.maxCount || "0"), 10) || 0), applyLimit = options.applyLimit !== false, working = (Array.isArray(list) ? list : []).map((comment) => {
    if (!comment || typeof comment != "object") return null;
    let m = typeof comment.m == "string" ? comment.m : String(comment.m ?? "");
    if (!m || blocked.length && blocked.some((keyword) => m.includes(keyword))) return null;
    let next = { ...comment, m: convertMode !== "none" ? convertText(m, convertMode) : m };
    return rewriteCommentColor(next, ratio);
  }).filter(Boolean);
  if (applyLimit && maxCount > 0 && working.length > maxCount) {
    for (let i2 = working.length - 1; i2 > 0; i2--) {
      let j = Math.floor(Math.random() * (i2 + 1)), tmp = working[i2];
      working[i2] = working[j], working[j] = tmp;
    }
    working = working.slice(0, maxCount);
  }
  return working.sort((a, b) => {
    let ta = Number.parseFloat(String(a.p || "").split(",")[0]) || 0, tb = Number.parseFloat(String(b.p || "").split(",")[0]) || 0;
    return ta - tb;
  }), working;
}
__name(processDanmuComments, "processDanmuComments");
function readBiliVarint(bytes, offset) {
  let value = 0, multiplier = 1, pos = offset, count = 0;
  while (pos < bytes.length && count < 10) {
    let byte = bytes[pos++];
    count += 1;
    value += (byte & 127) * multiplier;
    if (!(byte & 128))
      return [value, pos];
    multiplier *= 128;
  }
  return [null, pos];
}
__name(readBiliVarint, "readBiliVarint");
function readBiliBytes(bytes, offset) {
  let [length, next] = readBiliVarint(bytes, offset);
  if (length === null || next < 0 || next + length > bytes.length)
    return [null, -1];
  return [bytes.subarray(next, next + length), next + length];
}
__name(readBiliBytes, "readBiliBytes");
function skipBiliField(bytes, offset, wireType) {
  if (wireType === 0) return readBiliVarint(bytes, offset)[1];
  if (wireType === 1) return offset + 8 <= bytes.length ? offset + 8 : -1;
  if (wireType === 2) return readBiliBytes(bytes, offset)[1];
  if (wireType === 5) return offset + 4 <= bytes.length ? offset + 4 : -1;
  return -1;
}
__name(skipBiliField, "skipBiliField");
function parseDmSegConfig(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return null;
  let pos = 0, config = null;
  while (pos < bytes.length) {
    let before = pos, [tag, next] = readBiliVarint(bytes, pos);
    if (tag === null || next <= before || next > bytes.length) break;
    pos = next;
    let field = tag >>> 3, wire = tag & 7;
    if (wire === 0) {
      let [, valueNext] = readBiliVarint(bytes, pos);
      if (valueNext === null || valueNext > bytes.length) break;
      pos = valueNext;
    } else if (wire === 2) {
      let [chunk, start] = readBiliBytes(bytes, pos);
      if (!chunk || start > bytes.length) break;
      if (field === 4) {
        let inner = 0, pageSize = 0, total = 0;
        while (inner < chunk.length) {
          let innerBefore = inner, [innerTag, innerNext] = readBiliVarint(chunk, inner);
          if (innerTag === null || innerNext <= innerBefore || innerNext > chunk.length) break;
          inner = innerNext;
          let innerField = innerTag >>> 3, innerWire = innerTag & 7;
          if (innerWire === 0) {
            let [value, valueNext] = readBiliVarint(chunk, inner);
            if (value === null || valueNext > chunk.length) break;
            inner = valueNext;
            if (innerField === 1) pageSize = value;
            else if (innerField === 2) total = value;
          } else {
            let skipped = skipBiliField(chunk, inner, innerWire);
            if (skipped <= inner) break;
            inner = skipped;
          }
        }
        config = { pageSize, total };
      }
      pos = start;
    } else if (wire === 5) pos += 4;
    else if (wire === 1) pos += 8;
    else break;
    if (pos > bytes.length) break;
  }
  return config;
}
__name(parseDmSegConfig, "parseDmSegConfig");
function parseDanmakuBytes(bytes) {
  let elements = [], offset = 0;
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return elements;
  while (offset < bytes.length) {
    let [tag, afterTag] = readBiliVarint(bytes, offset);
    if (tag === null || afterTag < 0) break;
    let field = tag >>> 3, wire = tag & 7;
    offset = afterTag;
    if (field !== 1 || wire !== 2) {
      let skipped = skipBiliField(bytes, offset, wire);
      if (skipped <= offset) break;
      offset = skipped;
      continue;
    }
    let [msg, nextOffset] = readBiliBytes(bytes, offset);
    if (!msg || nextOffset < 0) break;
    offset = nextOffset;
    let inner = 0, complete = true, elem = { progress: 0, mode: 1, color: 0, content: "" };
    while (inner < msg.length) {
      let [innerTag, afterInnerTag] = readBiliVarint(msg, inner);
      if (innerTag === null || afterInnerTag < 0) { complete = false; break; }
      let innerField = innerTag >>> 3, innerWire = innerTag & 7;
      inner = afterInnerTag;
      if (innerWire === 0) {
        let [value, valueNext] = readBiliVarint(msg, inner);
        if (value === null || valueNext < 0) { complete = false; break; }
        inner = valueNext;
        if (innerField === 2) elem.progress = value;
        else if (innerField === 3) elem.mode = value;
        else if (innerField === 4) elem.fontsize = value;
        else if (innerField === 5) elem.color = value;
        else if (innerField === 8) elem.ctime = value;
        else if (innerField === 9) elem.weight = value;
        else if (innerField === 11) elem.pool = value;
        else if (innerField === 13) elem.attr = value;
        else if (innerField === 15) elem.like_num = value;
        else if (innerField === 24) elem.colorful = value;
      } else if (innerWire === 2) {
        let [valueBytes, valueNext] = readBiliBytes(msg, inner);
        if (!valueBytes || valueNext < 0) { complete = false; break; }
        inner = valueNext;
        if (innerField === 6) elem.midHash = utf8BytesToString(valueBytes);
        else if (innerField === 7) elem.content = utf8BytesToString(valueBytes);
        else if (innerField === 10) elem.action = utf8BytesToString(valueBytes);
        else if (innerField === 12) elem.idStr = utf8BytesToString(valueBytes);
        else if (innerField === 22) elem.animation = utf8BytesToString(valueBytes);
      } else {
        let skipped = skipBiliField(msg, inner, innerWire);
        if (skipped <= inner) { complete = false; break; }
        inner = skipped;
      }
    }
    if (complete && typeof elem.content === "string" && elem.content.trim())
      elements.push(elem);
  }
  return elements;
}
__name(parseDanmakuBytes, "parseDanmakuBytes");
function parseDanmakuBase64(base64) {
  try {
    return parseDanmakuBytes(base64ToBytes(base64));
  } catch (error) {
    log("warn", `[bilibili] 弹幕数据解析失败: ${error && error.message || error}`);
    return [];
  }
}
__name(parseDanmakuBase64, "parseDanmakuBase64");
var BILIBILI_WEB_REFERER = "https://www.bilibili.com/", BILIBILI_WEB_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var BilibiliSource = (_q = class extends BaseSource {
  // WBI 签名需要浏览器先获取一次动态密钥
  async _getWbiMixinKey() {
    let now = Math.floor(Date.now() / 1e3), cache = BilibiliSource.WBI_MIXIN_KEY_CACHE;
    if (cache.key && now - cache.timestamp < BilibiliSource.WBI_MIXIN_KEY_TTL)
      return cache.key;
    try {
      let navResp = await httpGet("https://api.bilibili.com/x/web-interface/nav", {
        headers: {
          "User-Agent": BILIBILI_WEB_UA,
          "Referer": BILIBILI_WEB_REFERER,
          "Cookie": globals.bilibliCookie || ""
        }
      });
      let data = typeof navResp.data == "string" ? JSON.parse(navResp.data) : navResp.data;
      let wbiImg = data && data.data && data.data.wbi_img || {}, imgUrl = wbiImg.img_url || "", subUrl = wbiImg.sub_url || "", imgKey = imgUrl.split("/").pop().split(".")[0] || "", subKey = subUrl.split("/").pop().split(".")[0] || "";
      // 未登录时 nav 返回 code=-101，但 wbi_img 仍是真实密钥，不能丢弃
      if ((imgKey + subKey).length < 64) {
        log("error", "[bilibili] 获取 WBI 密钥失败:", data && data.message);
        return "dba4a5925b345b4598b7452c75070bca";
      }
      let mixinKey = BilibiliSource.WBI_MIXIN_KEY_TABLE.map((i) => (imgKey + subKey)[i]).join("").substring(0, 32);
      cache.key = mixinKey, cache.timestamp = now;
      log("info", "[bilibili] 成功获取新的 WBI mixin key");
      return mixinKey;
    } catch (error) {
      log("error", "[bilibili] 获取 WBI 密钥失败:", error && error.message);
      return "dba4a5925b345b4598b7452c75070bca";
    }
  }
  _getWbiSignedParams(params, mixinKey) {
    let signed = { ...params };
    signed.wts = Math.floor(Date.now() / 1e3);
    for (let key of Object.keys(signed))
      signed[key] = String(signed[key] ?? "").replace(/[!'()*]/g, "");
    let sortedKeys = Object.keys(signed).sort(), query = sortedKeys.map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(signed[key])}`).join("&");
    signed.w_rid = md5(query + mixinKey);
    return signed;
  }
  async _searchByType(keyword, searchType, mixinKey) {
    try {
      log("info", `[bilibili] 搜索类型 '${searchType}'，关键词 '${keyword}'`);
      let signed = this._getWbiSignedParams({ keyword, search_type: searchType }, mixinKey), query = Object.keys(signed).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(signed[key])}`).join("&"), url = `https://api.bilibili.com/x/web-interface/wbi/search/type?${query}`;
      let response = await httpGet(url, {
        headers: {
          "User-Agent": BILIBILI_WEB_UA,
          "Referer": BILIBILI_WEB_REFERER,
          "Cookie": globals.bilibliCookie || ""
        }
      });
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (!data || data.code !== 0 || !data.data || !Array.isArray(data.data.result)) {
        log("info", `[bilibili] 类型 '${searchType}' 无结果 (Code: ${data && data.code})`);
        return [];
      }
      let results = [];
      for (let item of data.data.result) {
        let mediaId = item.season_id ? `ss${item.season_id}` : item.bvid ? `bv${item.bvid}` : "";
        if (!mediaId) continue;
        let mediaType = this._extractMediaType(item.season_type_name), episodeCount = mediaType === "电影" ? 1 : item.ep_size || 0, year = null;
        try {
          if (item.pubdate) {
            if (typeof item.pubdate == "number") year = new Date(item.pubdate * 1e3).getFullYear();
            else if (typeof item.pubdate == "string" && item.pubdate.length >= 4) year = parseInt(item.pubdate.substring(0, 4), 10);
          } else if (item.pubtime) year = new Date(item.pubtime * 1e3).getFullYear();
        } catch {
        }
        let cleanedTitle = decodeHtmlEntities(String(item.title || "").replace(/<[^>]+>/g, "")).replace(/:/g, "：").trim(), cleanedOrgTitle = decodeHtmlEntities(String(item.org_title || "").replace(/<[^>]+>/g, "")).trim(), imageUrl = item.cover || "";
        if (imageUrl.startsWith("//")) imageUrl = "https:" + imageUrl;
        else if (imageUrl.startsWith("http://")) imageUrl = "https://" + imageUrl.slice(7);
        let aliases = [cleanedTitle, cleanedOrgTitle].filter((value, index, arr) => value && arr.indexOf(value) === index);
        results.push({
          provider: "bilibili",
          mediaId,
          mdId: item.media_id ? `md${item.media_id}` : null,
          title: cleanedTitle,
          org_title: cleanedOrgTitle,
          aliases,
          type: mediaType,
          year,
          imageUrl,
          episodeCount
        });
      }
      log("info", `[bilibili] 类型 '${searchType}' 找到 ${results.length} 个结果`);
      return results;
    } catch (error) {
      log("error", `[bilibili] 搜索类型 '${searchType}' 失败:`, error && error.message);
      return [];
    }
  }
  _extractMediaType(seasonTypeName) {
    let typeName = String(seasonTypeName || "").toLowerCase();
    if (typeName.includes("电影") || typeName.includes("movie")) return "电影";
    if (typeName.includes("番剧") || typeName.includes("国创") || typeName.includes("动漫") || typeName.includes("anime")) return "动漫";
    if (typeName.includes("纪录片") || typeName.includes("documentary")) return "纪录片";
    if (typeName.includes("综艺") || typeName.includes("variety")) return "综艺";
    if (typeName.includes("电视剧") || typeName.includes("剧集") || typeName.includes("drama") || typeName.includes("tv")) return "电视剧";
    return "电视剧";
  }
  async search(keyword) {
    try {
      log("info", `[bilibili] 开始搜索: ${keyword}`);
      let mixinKey = await this._getWbiMixinKey(), lists = await Promise.all([
        this._searchByType(keyword, "media_bangumi", mixinKey),
        this._searchByType(keyword, "media_ft", mixinKey)
      ]), finalResults = [], seen = /* @__PURE__ */ new Set();
      for (let item of lists.flat()) {
        let idKey = item && (item.mediaId || item.season_id ? item.mediaId : null);
        if (!idKey || seen.has(idKey)) continue;
        seen.add(idKey), finalResults.push(item);
      }
      log("info", `[bilibili] 搜索完成，找到 ${finalResults.length} 个有效结果`);
      return finalResults;
    } catch (error) {
      log("error", "[bilibili] 搜索出错:", error && error.message);
      return [];
    }
  }
  async _resolveMediaInfo(mediaId) {
    try {
      let res = await httpGet(`https://api.bilibili.com/pgc/review/user?media_id=${mediaId}`, {
        headers: { "User-Agent": BILIBILI_WEB_UA, "Referer": BILIBILI_WEB_REFERER }
      });
      let data = typeof res.data == "string" ? JSON.parse(res.data) : res.data;
      if (data && data.code === 0 && data.result && data.result.media) {
        let media = data.result.media;
        return { seasonId: `ss${media.season_id}`, cover: media.cover || media.horizontal_picture || "" };
      }
    } catch (error) {
      log("error", `[bilibili] 获取媒体信息失败 (md${mediaId}):`, error && error.message);
    }
    return { seasonId: null, cover: "" };
  }
  _sortEpisodesByNumber(episodes, getNumber, fallback = null) {
    let numbers = episodes.map(getNumber);
    if (numbers.every((number) => number !== null)) {
      episodes.forEach((episode, i) => episode._sortKey = numbers[i]);
      episodes.sort((a, b) => a._sortKey - b._sortKey);
    } else if (fallback) episodes.sort(fallback);
  }
  async _getPgcEpisodes(seasonId) {
    let rawEpisodes = [], apis = [
      `https://api.bilibili.com/pgc/view/web/season?season_id=${seasonId}`,
      `https://api.bilibili.com/pgc/web/season/section?season_id=${seasonId}`
    ];
    for (let url of apis) {
      try {
        let response = await httpGet(url, {
          headers: {
            "User-Agent": BILIBILI_WEB_UA,
            "Referer": BILIBILI_WEB_REFERER,
            "Cookie": globals.bilibliCookie || ""
          }
        });
        let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
        if (data && data.code === 0 && data.result) {
          rawEpisodes = data.result.main_section && data.result.main_section.episodes || data.result.episodes || [];
          if (data.result.cover) rawEpisodes._cover = data.result.cover;
          if (data.result.title) rawEpisodes._seasonTitle = data.result.title;
          if (Array.isArray(data.result.seasons)) rawEpisodes._seasons = data.result.seasons;
          if (rawEpisodes.length > 0) break;
        }
      } catch (error) {
      }
    }
    if (rawEpisodes.length === 0) {
      log("error", `[bilibili] 获取番剧分集失败 (season_id=${seasonId}): 所有接口均无数据`);
      return [];
    }
    let isPreviewEpisode = (ep) => {
      if (ep.badge === "预告") return true;
      if (ep.section_type !== 1) return false;
      let title = String(ep.show_title || ep.title || "").trim();
      return title === "预告" || /^(?:第\s*)?\d+\s*[集话話期]?\s*预告$/.test(title);
    }, playableEpisodes = rawEpisodes.filter((ep) => !isPreviewEpisode(ep));
    if (playableEpisodes.length > 0 && playableEpisodes.length < rawEpisodes.length)
      log("info", `[bilibili] 去掉 ${rawEpisodes.length - playableEpisodes.length} 个预告集`);
    let episodes = (playableEpisodes.length > 0 ? playableEpisodes : rawEpisodes).map((ep, index) => {
      let displayTitle = "";
      if (ep.show_title) displayTitle = ep.show_title;
      else {
        let epIndex = ep.title || String(index + 1), longTitle = ep.long_title || "";
        displayTitle = /^\d+(\.\d+)?$/.test(epIndex) ? `第${epIndex}话` : epIndex;
        if (longTitle && longTitle !== epIndex) displayTitle += ` ${longTitle}`;
      }
      return {
        vid: `${ep.aid},${ep.cid}`,
        id: ep.id,
        title: String(displayTitle).trim(),
        link: `https://www.bilibili.com/bangumi/play/ep${ep.id}`
      };
    });
    this._sortEpisodesByNumber(episodes, (episode) => extractEpisodeNumberFromTitle(episode.title));
    if (rawEpisodes._cover) episodes._cover = rawEpisodes._cover;
    if (rawEpisodes._seasonTitle) episodes._seasonTitle = rawEpisodes._seasonTitle;
    if (rawEpisodes._seasons) episodes._seasons = rawEpisodes._seasons;
    log("info", `[bilibili] 获取到 ${episodes.length} 个番剧分集`);
    return episodes;
  }
  async _getUgcEpisodes(bvid) {
    try {
      let url = `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`, response = await httpGet(url, {
        headers: {
          "User-Agent": BILIBILI_WEB_UA,
          "Referer": BILIBILI_WEB_REFERER,
          "Cookie": globals.bilibliCookie || ""
        }
      });
      let data = typeof response.data == "string" ? JSON.parse(response.data) : response.data;
      if (!data || data.code !== 0 || !data.data) {
        log("error", `[bilibili] 获取视频分集失败 (bvid=${bvid}):`, data && data.message);
        return [];
      }
      let pages = data.data.pages || [];
      if (pages.length === 0) return [];
      let episodes = pages.map((page, index) => ({
        vid: `${data.data.aid},${page.cid}`,
        id: page.cid,
        title: (page.part || `P${page.page}`).trim(),
        link: `https://www.bilibili.com/video/${bvid}?p=${page.page}`
      }));
      log("info", `[bilibili] 获取到 ${episodes.length} 个视频分集`);
      return episodes;
    } catch (error) {
      log("error", `[bilibili] 获取视频分集出错 (bvid=${bvid}):`, error && error.message);
      return [];
    }
  }
  async getEpisodes(id) {
    id = String(id || "");
    if (id.startsWith("md")) {
      let mediaInfo = await this._resolveMediaInfo(id.substring(2));
      if (mediaInfo.seasonId) {
        let episodes = await this._getPgcEpisodes(mediaInfo.seasonId.substring(2));
        episodes._cover = mediaInfo.cover;
        return episodes;
      }
      return [];
    }
    if (id.startsWith("ss")) return await this._getPgcEpisodes(id.substring(2));
    if (id.startsWith("bv")) return await this._getUgcEpisodes(id.substring(2));
    log("error", `[bilibili] 不支持的 ID 格式: ${id}`);
    return [];
  }
  _buildEpisodeLink(epLink, anime) {
    let url = String(epLink || ""), query = [];
    if (anime && anime.mediaId && String(anime.mediaId).startsWith("ss"))
      query.push(`season_id=${encodeURIComponent(String(anime.mediaId).slice(2))}`);
    if (anime && anime.isOversea) query.push("area=hkmt");
    if (query.length > 0) url += (url.includes("?") ? "&" : "?") + query.join("&");
    return url;
  }
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    if (!sourceAnimes || !Array.isArray(sourceAnimes)) {
      log("error", "[bilibili] sourceAnimes is not a valid array");
      return [];
    }
    let tmpAnimes = [];
    await Promise.all(sourceAnimes.map(async (anime) => {
      try {
        if (!anime) return;
        anime.aliases = Array.isArray(anime.aliases) ? anime.aliases.slice() : [];
        if (anime.title && !anime.aliases.includes(anime.title)) anime.aliases.push(anime.title);
        if (anime.org_title && !anime.aliases.includes(anime.org_title)) anime.aliases.push(anime.org_title);
        let eps = await this.getEpisodes(anime.mediaId);
        if (!eps || eps.length === 0) {
          log("info", `[bilibili] ${anime.title} 无分集，跳过`);
          return;
        }
        if (eps._cover) anime.imageUrl = eps._cover;
        let links = eps.map((ep, index) => ({
          name: String(index + 1),
          url: this._buildEpisodeLink(ep.link, anime),
          title: `【bilibili1】 ${ep.title}`
        }));
        if (links.length === 0) return;
        let displayTitle = anime._displayTitle || simplized(anime.title || ""), numericAnimeId = convertToAsciiSum(anime.mediaId), animeType = anime.type || "电视剧";
        let transformedAnime = {
          animeId: numericAnimeId,
          bangumiId: anime.mediaId,
          animeTitle: `${formatDubVersionTitle(displayTitle)}(${anime.year || "N/A"})【${animeType}】from bilibili`,
          type: animeType,
          typeDescription: animeType,
          imageUrl: anime.imageUrl || "",
          startDate: generateValidStartDate(anime.year),
          episodeCount: links.length,
          rating: 0,
          isFavorited: true,
          source: "bilibili",
          aliases: anime.aliases
        };
        tmpAnimes.push(transformedAnime);
        addAnime({ ...transformedAnime, links }, detailStore);
        if (globals.animes.length > globals.MAX_ANIMES) removeEarliestAnime();
      } catch (error) {
        log("error", `[bilibili] 处理 ${anime && anime.title} 失败:`, error && error.message);
      }
    }));
    this.sortAndPushAnimesByYear(tmpAnimes, curAnimes);
    return tmpAnimes;
  }
  _parseBiliQuery(id) {
    let result = {}, query = String(id || "").split("?")[1] || "";
    for (let part of query.split("&")) {
      if (!part) continue;
      let index = part.indexOf("="), key = index >= 0 ? part.slice(0, index) : part, value = index >= 0 ? part.slice(index + 1) : "";
      result[decodeURIComponent(key)] = decodeURIComponent(value);
    }
    return result;
  }
  async _extractVideoInfo(id) {
    log("info", "[bilibili] 提取B站视频信息...", id);
    let api_video_info = "https://api.bilibili.com/x/web-interface/view", api_epid_cid = "https://api.bilibili.com/pgc/view/web/season", match = String(id || "").match(/^(https?:\/\/[^\/]+)(\/[^?#]*)/);
    if (!match) {
      log("error", "[bilibili] Invalid URL");
      return null;
    }
    let path = match[2].split("/").filter(Boolean);
    path.unshift("");
    let cid, aid, duration, title;
    if (id.includes("video/")) {
      try {
        let query = this._parseBiliQuery(id), p = Math.max(1, parseInt(query.p || "1", 10) || 1), videoInfoUrl;
        if (id.includes("BV")) videoInfoUrl = `${api_video_info}?bvid=${path[2]}`;
        else videoInfoUrl = `${api_video_info}?aid=${path[2].substring(2)}`;
        let res = await httpGet(videoInfoUrl, {
          headers: { "Content-Type": "application/json", "User-Agent": BILIBILI_WEB_UA, "Referer": BILIBILI_WEB_REFERER, "Cookie": globals.bilibliCookie || "" }
        });
        let data = typeof res.data == "string" ? JSON.parse(res.data) : res.data;
        if (!data || data.code !== 0 || !data.data) {
          log("error", "[bilibili] 获取普通投稿视频信息失败:", data && data.message);
          return null;
        }
        let pages = data.data.pages || [], page = pages[p - 1] || pages[0];
        if (!page) return null;
        aid = data.data.aid, cid = page.cid, duration = page.duration;
      } catch (error) {
        log("error", "[bilibili] 请求普通投稿视频信息失败:", error && error.message);
        return null;
      }
    } else if (id.includes("bangumi/") && id.includes("ep")) {
      try {
        let epid = path.slice(-1)[0].slice(2), query = this._parseBiliQuery(id), seasonId = query.season_id || null, isOversea = query.area === "hkmt";
        let res = await httpGet(`${api_epid_cid}?ep_id=${epid}`, {
          headers: { "Content-Type": "application/json", "User-Agent": BILIBILI_WEB_UA, "Referer": BILIBILI_WEB_REFERER, "Cookie": globals.bilibliCookie || "" }
        });
        let data = typeof res.data == "string" ? JSON.parse(res.data) : res.data;
        let ep = data && data.code === 0 && data.result && (data.result.episodes || data.result.main_section && data.result.main_section.episodes || []).find((item) => String(item.id) === String(epid));
        if (ep) {
          cid = ep.cid, aid = ep.aid, duration = (ep.duration || 0) / 1e3, title = ep.share_copy || ep.long_title || ep.show_title || "";
        }
        if (!ep && seasonId) {
          let sectionRes = await httpGet(`https://api.bilibili.com/pgc/web/season/section?season_id=${seasonId}`, {
            headers: { "User-Agent": BILIBILI_WEB_UA, "Cookie": globals.bilibliCookie || "", "Referer": BILIBILI_WEB_REFERER }
          });
          let sectionData = typeof sectionRes.data == "string" ? JSON.parse(sectionRes.data) : sectionRes.data;
          let sectionEp = sectionData && sectionData.code === 0 && sectionData.result && sectionData.result.main_section && sectionData.result.main_section.episodes && sectionData.result.main_section.episodes.find((item) => String(item.id) === String(epid));
          if (sectionEp) {
            cid = sectionEp.cid, aid = sectionEp.aid, duration = (sectionEp.duration || 0) / 1e3, title = sectionEp.long_title || sectionEp.show_title || "";
          }
        }
        if (!cid) {
          log("error", "[bilibili] 未找到匹配的番剧集信息", { epid, seasonId, isOversea });
          return null;
        }
      } catch (error) {
        log("error", "[bilibili] 请求番剧视频信息失败:", error && error.message);
        return null;
      }
    } else if (id.includes("bangumi/") && id.includes("ss")) {
      try {
        let seasonId = path.slice(-1)[0].slice(2).split("?")[0], res = await httpGet(`${api_epid_cid}?season_id=${seasonId}`, {
          headers: { "Content-Type": "application/json", "User-Agent": BILIBILI_WEB_UA, "Referer": BILIBILI_WEB_REFERER, "Cookie": globals.bilibliCookie || "" }
        });
        let data = typeof res.data == "string" ? JSON.parse(res.data) : res.data;
        if (!data || data.code !== 0 || !data.result) {
          log("error", "[bilibili] 获取番剧视频信息失败:", data && data.message);
          return null;
        }
        let episodes = data.result.episodes || data.result.main_section && data.result.main_section.episodes || [];
        if (episodes.length === 0) return null;
        let firstEpisode = episodes[0];
        cid = firstEpisode.cid, aid = firstEpisode.aid, duration = (firstEpisode.duration || 0) / 1e3, title = firstEpisode.share_copy || firstEpisode.long_title || "";
      } catch (error) {
        log("error", "[bilibili] 请求番剧视频信息失败:", error && error.message);
        return null;
      }
    } else {
      log("error", "[bilibili] 不支持的B站视频网址，仅支持普通视频(av,bv)、剧集视频(ep,ss)");
      return null;
    }
    if (duration === void 0 || !Number.isFinite(Number(duration))) duration = 0;
    log("info", `[bilibili] 提取视频信息完成: cid=${cid}, aid=${aid}, duration=${duration}`);
    return { cid, aid, duration: Number(duration) || 0, title };
  }
  async getEpisodeDanmu(id) {
    let segmentResult = await this.getEpisodeDanmuSegments(id), segmentList = segmentResult && segmentResult.segmentList || [], contents = [];
    for (let segment of segmentList) {
      try {
        contents.push(...await this.getEpisodeSegmentDanmu(segment));
      } catch (error) {
        log("info", "[bilibili] 获取弹幕分段出错，停止后续请求:", error && error.message);
        break;
      }
    }
    return contents;
  }
  async getEpisodeDanmuSegments(id) {
    log("info", "[bilibili] 获取B站弹幕分段列表...", id);
    let videoInfo = await this._extractVideoInfo(id);
    if (!videoInfo)
      return new SegmentListResponse({ type: "bilibili1", segmentList: [] });
    let { cid, aid, duration } = videoInfo, cookie = globals.bilibliCookie || "", segmentSize = 360, total = 0;
    try {
      let viewUrl = `https://api.bilibili.com/x/v2/dm/web/view?type=1&oid=${cid}${aid ? `&pid=${aid}` : ""}`, resp = await httpGet(viewUrl, {
        headers: { "User-Agent": BILIBILI_WEB_UA, "Referer": BILIBILI_WEB_REFERER, "Cookie": cookie },
        base64Data: true,
        retries: 1
      });
      let config = resp && resp.data ? parseDmSegConfig(base64ToBytes(resp.data)) : null;
      if (config && config.pageSize > 0) {
        segmentSize = Math.round(config.pageSize / 1e3) || 360;
        total = Number(config.total) || 0;
      }
    } catch (error) {
      log("info", `[bilibili] 获取弹幕元数据配置失败，回退默认分段: ${error && error.message}`);
    }
    let maxLen = total > 0 ? total : duration > 0 ? Math.ceil(duration / segmentSize) : 36;
    if (duration > 0) maxLen = Math.max(maxLen, Math.ceil(duration / segmentSize));
    let segmentList = [];
    for (let i = 0; i < maxLen; i += 1) {
      let index = i + 1;
      segmentList.push({
        type: "bilibili1",
        segment_start: i * segmentSize,
        segment_end: duration > 0 ? Math.min(index * segmentSize, duration) : index * segmentSize,
        url: `https://api.bilibili.com/x/v2/dm/web/seg.so?type=1&oid=${cid}${aid ? `&pid=${aid}` : ""}&segment_index=${index}`
      });
    }
    log("info", `[bilibili] 分段: segmentSize=${segmentSize}, maxLen=${maxLen}`);
    return new SegmentListResponse({ type: "bilibili1", duration: duration > 0 ? duration : 0, segmentList });
  }
  async getEpisodeSegmentDanmu(segment) {
    if (!segment || !segment.url) return [];
    let url = String(segment.url).split("#")[0], response = await httpGet(url, {
      headers: {
        "User-Agent": BILIBILI_WEB_UA,
        "Referer": BILIBILI_WEB_REFERER,
        "Cookie": globals.bilibliCookie || ""
      },
      base64Data: true,
      retries: 1
    });
    if (!response || !response.data) return [];
    let raw = parseDanmakuBase64(response.data);
    return raw.length > 0 ? this.formatComments(raw) : [];
  }
  formatComments(comments) {
    return (Array.isArray(comments) ? comments : []).map((comment) => ({ ...comment, like: comment.like_num || 0 }));
  }
}, __name(_q, "BilibiliSource"), _q);
BilibiliSource.WBI_MIXIN_KEY_CACHE = { key: null, timestamp: 0 };
BilibiliSource.WBI_MIXIN_KEY_TTL = 3600;
BilibiliSource.WBI_MIXIN_KEY_TABLE = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
  61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
  36, 20, 34, 44, 52
];

// ===================== 人人 / 韩剧TV 直连源辅助（纯 JS 加密，不依赖 fetch/WebCrypto） =====================
var _renren, _hanjutv;
var NATIVE_DANMU_AES_SBOX = [
  0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
  0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
  0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
  0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
  0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
  0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
  0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
  0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
  0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
  0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
  0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
  0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
  0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
  0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
  0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
  0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
], NATIVE_DANMU_AES_INV_SBOX = (() => {
  let box = new Array(256);
  for (let i = 0; i < 256; i++) box[NATIVE_DANMU_AES_SBOX[i]] = i;
  return box;
})(), NATIVE_DANMU_AES_RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54],
NATIVE_DANMU_B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",
NATIVE_DANMU_UID_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function nativeDanmuUtf8Bytes(text) {
  let str = String(text == null ? "" : text), bytes = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      let next = str.charCodeAt(++i);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
      } else i--;
    }
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | code >> 6, 0x80 | code & 63);
    else if (code < 0x10000) bytes.push(0xe0 | code >> 12, 0x80 | code >> 6 & 63, 0x80 | code & 63);
    else bytes.push(0xf0 | code >> 18, 0x80 | code >> 12 & 63, 0x80 | code >> 6 & 63, 0x80 | code & 63);
  }
  return new Uint8Array(bytes);
}
function nativeDanmuUtf8String(bytes) {
  let out = "", i = 0;
  while (i < bytes.length) {
    let b1 = bytes[i++];
    if (b1 < 0x80) out += String.fromCharCode(b1);
    else if (b1 >= 0xc0 && b1 < 0xe0) out += String.fromCharCode((b1 & 31) << 6 | bytes[i++] & 63);
    else if (b1 >= 0xe0 && b1 < 0xf0) {
      let b2 = bytes[i++], b3 = bytes[i++];
      out += String.fromCharCode((b1 & 15) << 12 | (b2 & 63) << 6 | b3 & 63);
    } else {
      let b2 = bytes[i++], b3 = bytes[i++], b4 = bytes[i++], cp = ((b1 & 7) << 18 | (b2 & 63) << 12 | (b3 & 63) << 6 | b4 & 63) - 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 1023));
    }
  }
  return out;
}
function nativeDanmuBase64Encode(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    let a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    out += NATIVE_DANMU_B64_CHARS[a >> 2] + NATIVE_DANMU_B64_CHARS[(a & 3) << 4 | (b === void 0 ? 0 : b >> 4)];
    out += b === void 0 ? "==" : NATIVE_DANMU_B64_CHARS[(b & 15) << 2 | (c === void 0 ? 0 : c >> 6)] + (c === void 0 ? "=" : NATIVE_DANMU_B64_CHARS[c & 63]);
  }
  return out;
}
function nativeDanmuBase64Decode(b64) {
  let clean = String(b64 || "").replace(/[^A-Za-z0-9+/=]/g, ""), out = [], buf = 0, bits = 0;
  for (let i = 0; i < clean.length; i++) {
    let ch = clean[i];
    if (ch === "=") break;
    let val = NATIVE_DANMU_B64_CHARS.indexOf(ch);
    if (val < 0) continue;
    buf = (buf << 6) | val, bits += 6;
    if (bits >= 8) bits -= 8, out.push((buf >> bits) & 255);
  }
  return new Uint8Array(out);
}
function nativeDanmuMd5(text) {
  let msg = nativeDanmuUtf8Bytes(text), bin = "";
  for (let i = 0; i < msg.length; i++) bin += String.fromCharCode(msg[i]);
  function rl(v, s) { return v << s | v >>> 32 - s; }
  function add(x, y) {
    let x4 = x & 0x40000000, y4 = y & 0x40000000, x8 = x & 0x80000000, y8 = y & 0x80000000, r = (x & 0x3fffffff) + (y & 0x3fffffff);
    return x4 & y4 ? r ^ 0x80000000 ^ x8 ^ y8 : x4 | y4 ? r & 0x40000000 ? r ^ 0xc0000000 ^ x8 ^ y8 : r ^ 0x40000000 ^ x8 ^ y8 : r ^ x8 ^ y8;
  }
  let F = (x, y, z) => x & y | ~x & z, G = (x, y, z) => x & z | y & ~z, H = (x, y, z) => x ^ y ^ z, I = (x, y, z) => y ^ (x | ~z);
  function FF(a, b, c, d, x, s, ac) { return a = add(a, add(add(F(b, c, d), x), ac)), add(rl(a, s), b); }
  function GG(a, b, c, d, x, s, ac) { return a = add(a, add(add(G(b, c, d), x), ac)), add(rl(a, s), b); }
  function HH(a, b, c, d, x, s, ac) { return a = add(a, add(add(H(b, c, d), x), ac)), add(rl(a, s), b); }
  function II(a, b, c, d, x, s, ac) { return a = add(a, add(add(I(b, c, d), x), ac)), add(rl(a, s), b); }
  let n = (bin.length + 8 >>> 6) + 1, words = new Array(n * 16).fill(0);
  for (let i = 0; i < bin.length; i++) words[i >> 2] |= bin.charCodeAt(i) << (i % 4) * 8;
  words[bin.length >> 2] |= 128 << (bin.length % 4) * 8, words[n * 16 - 2] = bin.length * 8;
  let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
  for (let k = 0; k < words.length; k += 16) {
    let AA = a, BB = b, CC = c, DD = d, x = words;
    a = FF(a, b, c, d, x[k + 0], 7, 0xd76aa478), d = FF(d, a, b, c, x[k + 1], 12, 0xe8c7b756), c = FF(c, d, a, b, x[k + 2], 17, 0x242070db), b = FF(b, c, d, a, x[k + 3], 22, 0xc1bdceee);
    a = FF(a, b, c, d, x[k + 4], 7, 0xf57c0faf), d = FF(d, a, b, c, x[k + 5], 12, 0x4787c62a), c = FF(c, d, a, b, x[k + 6], 17, 0xa8304613), b = FF(b, c, d, a, x[k + 7], 22, 0xfd469501);
    a = FF(a, b, c, d, x[k + 8], 7, 0x698098d8), d = FF(d, a, b, c, x[k + 9], 12, 0x8b44f7af), c = FF(c, d, a, b, x[k + 10], 17, 0xffff5bb1), b = FF(b, c, d, a, x[k + 11], 22, 0x895cd7be);
    a = FF(a, b, c, d, x[k + 12], 7, 0x6b901122), d = FF(d, a, b, c, x[k + 13], 12, 0xfd987193), c = FF(c, d, a, b, x[k + 14], 17, 0xa679438e), b = FF(b, c, d, a, x[k + 15], 22, 0x49b40821);
    a = GG(a, b, c, d, x[k + 1], 5, 0xf61e2562), d = GG(d, a, b, c, x[k + 6], 9, 0xc040b340), c = GG(c, d, a, b, x[k + 11], 14, 0x265e5a51), b = GG(b, c, d, a, x[k + 0], 20, 0xe9b6c7aa);
    a = GG(a, b, c, d, x[k + 5], 5, 0xd62f105d), d = GG(d, a, b, c, x[k + 10], 9, 0x02441453), c = GG(c, d, a, b, x[k + 15], 14, 0xd8a1e681), b = GG(b, c, d, a, x[k + 4], 20, 0xe7d3fbc8);
    a = GG(a, b, c, d, x[k + 9], 5, 0x21e1cde6), d = GG(d, a, b, c, x[k + 14], 9, 0xc33707d6), c = GG(c, d, a, b, x[k + 3], 14, 0xf4d50d87), b = GG(b, c, d, a, x[k + 8], 20, 0x455a14ed);
    a = GG(a, b, c, d, x[k + 13], 5, 0xa9e3e905), d = GG(d, a, b, c, x[k + 2], 9, 0xfcefa3f8), c = GG(c, d, a, b, x[k + 7], 14, 0x676f02d9), b = GG(b, c, d, a, x[k + 12], 20, 0x8d2a4c8a);
    a = HH(a, b, c, d, x[k + 5], 4, 0xfffa3942), d = HH(d, a, b, c, x[k + 8], 11, 0x8771f681), c = HH(c, d, a, b, x[k + 11], 16, 0x6d9d6122), b = HH(b, c, d, a, x[k + 14], 23, 0xfde5380c);
    a = HH(a, b, c, d, x[k + 1], 4, 0xa4beea44), d = HH(d, a, b, c, x[k + 4], 11, 0x4bdecfa9), c = HH(c, d, a, b, x[k + 7], 16, 0xf6bb4b60), b = HH(b, c, d, a, x[k + 10], 23, 0xbebfbc70);
    a = HH(a, b, c, d, x[k + 13], 4, 0x289b7ec6), d = HH(d, a, b, c, x[k + 0], 11, 0xeaa127fa), c = HH(c, d, a, b, x[k + 3], 16, 0xd4ef3085), b = HH(b, c, d, a, x[k + 6], 23, 0x04881d05);
    a = HH(a, b, c, d, x[k + 9], 4, 0xd9d4d039), d = HH(d, a, b, c, x[k + 12], 11, 0xe6db99e5), c = HH(c, d, a, b, x[k + 15], 16, 0x1fa27cf8), b = HH(b, c, d, a, x[k + 2], 23, 0xc4ac5665);
    a = II(a, b, c, d, x[k + 0], 6, 0xf4292244), d = II(d, a, b, c, x[k + 7], 10, 0x432aff97), c = II(c, d, a, b, x[k + 14], 15, 0xab9423a7), b = II(b, c, d, a, x[k + 5], 21, 0xfc93a039);
    a = II(a, b, c, d, x[k + 12], 6, 0x655b59c3), d = II(d, a, b, c, x[k + 3], 10, 0x8f0ccc92), c = II(c, d, a, b, x[k + 10], 15, 0xffeff47d), b = II(b, c, d, a, x[k + 1], 21, 0x85845dd1);
    a = II(a, b, c, d, x[k + 8], 6, 0x6fa87e4f), d = II(d, a, b, c, x[k + 15], 10, 0xfe2ce6e0), c = II(c, d, a, b, x[k + 6], 15, 0xa3014314), b = II(b, c, d, a, x[k + 13], 21, 0x4e0811a1);
    a = II(a, b, c, d, x[k + 4], 6, 0xf7537e82), d = II(d, a, b, c, x[k + 11], 10, 0xbd3af235), c = II(c, d, a, b, x[k + 2], 15, 0x2ad7d2bb), b = II(b, c, d, a, x[k + 9], 21, 0xeb86d391);
    a = add(a, AA), b = add(b, BB), c = add(c, CC), d = add(d, DD);
  }
  let hex = "";
  for (let v of [a, b, c, d]) for (let i = 0; i < 4; i++) {
    let s = ((v >>> i * 8) & 255).toString(16);
    hex += s.length < 2 ? "0" + s : s;
  }
  return hex;
}
function nativeDanmuSha256Bytes(input) {
  let bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []), h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  let K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ], paddedLen = (bytes.length + 9 + 63 >> 6) << 6, p = new Uint8Array(paddedLen);
  p.set(bytes), p[bytes.length] = 128;
  let bitLen = bytes.length * 8, hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
  for (let i = 0; i < 4; i++) p[paddedLen - 8 + i] = hi >>> (24 - i * 8) & 255, p[paddedLen - 4 + i] = lo >>> (24 - i * 8) & 255;
  let w = new Array(64);
  for (let off = 0; off < p.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = p[off + i * 4] << 24 | p[off + i * 4 + 1] << 16 | p[off + i * 4 + 2] << 8 | p[off + i * 4 + 3];
    for (let i = 16; i < 64; i++) {
      let x = w[i - 15], y = w[i - 2], s0 = (x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3, s1 = (y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      let S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7), ch = e & f ^ ~e & g, t1 = hh + S1 + ch + K[i] + w[i] | 0;
      let S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10), maj = a & b ^ a & c ^ b & c, t2 = S0 + maj | 0;
      hh = g, g = f, f = e, e = d + t1 | 0, d = c, c = b, b = a, a = t1 + t2 | 0;
    }
    h[0] = h[0] + a | 0, h[1] = h[1] + b | 0, h[2] = h[2] + c | 0, h[3] = h[3] + d | 0, h[4] = h[4] + e | 0, h[5] = h[5] + f | 0, h[6] = h[6] + g | 0, h[7] = h[7] + hh | 0;
  }
  let out = [];
  for (let v of h) for (let i = 3; i >= 0; i--) out.push(v >>> i * 8 & 255);
  return new Uint8Array(out);
}
function nativeDanmuHmacSha256B64(key, message) {
  let keyBytes = nativeDanmuUtf8Bytes(key), msgBytes = nativeDanmuUtf8Bytes(message);
  if (keyBytes.length > 64) keyBytes = nativeDanmuSha256Bytes(keyBytes);
  let kp = new Uint8Array(64); kp.set(keyBytes);
  let ip = new Uint8Array(64 + msgBytes.length), op = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) ip[i] = kp[i] ^ 0x36, op[i] = kp[i] ^ 0x5c;
  ip.set(msgBytes, 64);
  let inner = nativeDanmuSha256Bytes(ip); op.set(inner, 64);
  return nativeDanmuBase64Encode(nativeDanmuSha256Bytes(op));
}
function nativeDanmuXor(a, b) { let out = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) out[i] = a[i] ^ b[i]; return out; }
function nativeDanmuAesExpand(key) {
  let w = [];
  for (let i = 0; i < 4; i++) w[i] = key.slice(i * 4, i * 4 + 4);
  for (let i = 4; i < 44; i++) {
    let t = w[i - 1];
    if (i % 4 === 0) {
      let rot = Uint8Array.from([t[1], t[2], t[3], t[0]]), sub = Uint8Array.from(rot, (b) => NATIVE_DANMU_AES_SBOX[b]);
      t = nativeDanmuXor(sub, Uint8Array.from([NATIVE_DANMU_AES_RCON[i / 4], 0, 0, 0]));
    }
    w[i] = nativeDanmuXor(w[i - 4], t);
  }
  return w;
}
function nativeDanmuAesRoundKey(state, w, round) {
  let out = new Uint8Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[r + 4 * c] = state[r + 4 * c] ^ w[round * 4 + c][r];
  return out;
}
function nativeDanmuAesSubBytes(state) { return Uint8Array.from(state, (b) => NATIVE_DANMU_AES_SBOX[b]); }
function nativeDanmuAesInvSubBytes(state) { return Uint8Array.from(state, (b) => NATIVE_DANMU_AES_INV_SBOX[b]); }
function nativeDanmuAesShiftRows(state) {
  let out = new Uint8Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r + 4 * c] = state[r + 4 * ((c + r) % 4)];
  return out;
}
function nativeDanmuAesInvShiftRows(state) {
  let out = new Uint8Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r + 4 * c] = state[r + 4 * ((c - r + 4) % 4)];
  return out;
}
function nativeDanmuGfMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    let hi = a & 128;
    a = (a << 1) & 255;
    if (hi) a ^= 27;
    b >>= 1;
  }
  return p;
}
function nativeDanmuAesMixColumns(state) {
  let out = new Uint8Array(16);
  for (let c = 0; c < 4; c++) {
    let i = 4 * c, a = state[i], b = state[i + 1], d = state[i + 2], e = state[i + 3];
    out[i] = nativeDanmuGfMul(a, 2) ^ nativeDanmuGfMul(b, 3) ^ d ^ e;
    out[i + 1] = a ^ nativeDanmuGfMul(b, 2) ^ nativeDanmuGfMul(d, 3) ^ e;
    out[i + 2] = a ^ b ^ nativeDanmuGfMul(d, 2) ^ nativeDanmuGfMul(e, 3);
    out[i + 3] = nativeDanmuGfMul(a, 3) ^ b ^ d ^ nativeDanmuGfMul(e, 2);
  }
  return out;
}
function nativeDanmuAesInvMixColumns(state) {
  let out = new Uint8Array(16);
  for (let c = 0; c < 4; c++) {
    let i = 4 * c, col = state.slice(i, i + 4);
    out[i] = nativeDanmuGfMul(col[0], 14) ^ nativeDanmuGfMul(col[1], 11) ^ nativeDanmuGfMul(col[2], 13) ^ nativeDanmuGfMul(col[3], 9);
    out[i + 1] = nativeDanmuGfMul(col[0], 9) ^ nativeDanmuGfMul(col[1], 14) ^ nativeDanmuGfMul(col[2], 11) ^ nativeDanmuGfMul(col[3], 13);
    out[i + 2] = nativeDanmuGfMul(col[0], 13) ^ nativeDanmuGfMul(col[1], 9) ^ nativeDanmuGfMul(col[2], 14) ^ nativeDanmuGfMul(col[3], 11);
    out[i + 3] = nativeDanmuGfMul(col[0], 11) ^ nativeDanmuGfMul(col[1], 13) ^ nativeDanmuGfMul(col[2], 9) ^ nativeDanmuGfMul(col[3], 14);
  }
  return out;
}
function nativeDanmuAesEncryptBlock(input, w) {
  let state = nativeDanmuAesRoundKey(new Uint8Array(input), w, 0);
  for (let r = 1; r < 10; r++) state = nativeDanmuAesRoundKey(nativeDanmuAesMixColumns(nativeDanmuAesShiftRows(nativeDanmuAesSubBytes(state))), w, r);
  return nativeDanmuAesRoundKey(nativeDanmuAesShiftRows(nativeDanmuAesSubBytes(state)), w, 10);
}
function nativeDanmuAesDecryptBlock(input, w) {
  let state = nativeDanmuAesRoundKey(new Uint8Array(input), w, 10);
  for (let r = 9; r >= 1; r--) state = nativeDanmuAesInvMixColumns(nativeDanmuAesRoundKey(nativeDanmuAesInvSubBytes(nativeDanmuAesInvShiftRows(state)), w, r));
  return nativeDanmuAesRoundKey(nativeDanmuAesInvSubBytes(nativeDanmuAesInvShiftRows(state)), w, 0);
}
function nativeDanmuAesEcbDecryptB64(text, keyText) {
  let cipher = nativeDanmuBase64Decode(text), key = nativeDanmuUtf8Bytes(keyText);
  if (!cipher.length || cipher.length % 16 || key.length !== 16) throw new Error("AES-ECB 参数无效");
  let w = nativeDanmuAesExpand(key), out = new Uint8Array(cipher.length);
  for (let i = 0; i < cipher.length; i += 16) out.set(nativeDanmuAesDecryptBlock(cipher.slice(i, i + 16), w), i);
  let pad = out[out.length - 1];
  if (pad > 0 && pad <= 16) out = out.slice(0, out.length - pad);
  return nativeDanmuUtf8String(out);
}
function nativeDanmuAesCbcEncryptB64(text, keyText, ivText) {
  let plain = nativeDanmuUtf8Bytes(text), key = nativeDanmuUtf8Bytes(keyText), iv = nativeDanmuUtf8Bytes(ivText);
  let pad = 16 - plain.length % 16, padded = new Uint8Array(plain.length + pad);
  padded.set(plain), padded.fill(pad, plain.length);
  let w = nativeDanmuAesExpand(key), out = new Uint8Array(padded.length), prev = iv;
  for (let i = 0; i < padded.length; i += 16) {
    prev = nativeDanmuAesEncryptBlock(nativeDanmuXor(padded.slice(i, i + 16), prev), w);
    out.set(prev, i);
  }
  return nativeDanmuBase64Encode(out);
}
function nativeDanmuAesCbcDecryptB64(text, keyText, ivText) {
  let cipher = nativeDanmuBase64Decode(text), key = nativeDanmuUtf8Bytes(keyText), iv = nativeDanmuUtf8Bytes(ivText);
  if (!cipher.length || cipher.length % 16 || key.length !== 16 || iv.length !== 16) throw new Error("AES-CBC 参数无效");
  let w = nativeDanmuAesExpand(key), out = new Uint8Array(cipher.length), prev = iv;
  for (let i = 0; i < cipher.length; i += 16) {
    let block = cipher.slice(i, i + 16);
    out.set(nativeDanmuXor(nativeDanmuAesDecryptBlock(block, w), prev), i);
    prev = block;
  }
  return nativeDanmuUtf8String(out);
}
function nativeDanmuAutoDecode(payload) {
  if (payload && typeof payload === "object") return payload;
  let text = String(payload == null ? "" : payload).trim();
  if (!text) return null;
  try { return JSON.parse(text); } catch (e) {}
  try {
    let decoded = nativeDanmuAesEcbDecryptB64(text, "3b744389882a4067");
    try { return JSON.parse(decoded); } catch (e) { return decoded; }
  } catch (e) { return text; }
}
function nativeDanmuRandomText(chars, len) {
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

// ===================== 人人直连弹幕源 =====================
var RENREN_API_CONFIG = {
  SECRET_KEY: "cf65GPholnICgyw1xbrpA79XVkizOdMq",
  WEB_SECRET: "ES513W0B1CsdUrR13Qk5EgDAKPeeKZY",
  SEARCH_HOST: "api.qwdjapp.com",
  DRAMA_HOST: "api.zhimeisj.top",
  DANMU_HOST: "static-dm.qwdjapp.com",
  APP_VERSION: "10.31.2",
  USER_AGENT: "Mozilla/5.0 (Linux; Android 16; 23127PN0CC Build/BP2A.250605.031.A3; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36 App/RRSPApp platform/android AppVersion/10.31.2"
};
function renrenQueryString(params, sortKeys = false) {
  let keys = Object.keys(params || {});
  if (sortKeys) keys.sort();
  return keys.map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key] == null ? "" : String(params[key]))}`).join("&");
}
function renrenSign(path, timestamp, params, secretKey) {
  let str = path + "t" + timestamp;
  for (let key of Object.keys(params || {}).sort()) str += key + params[key];
  return nativeDanmuMd5(str + secretKey);
}
function renrenXCaSign(path, timestamp, queryString, secretKey) {
  let str = `GET\n*/*\ngzip\n\nx-ca-method:1\n${path}${queryString ? "?" + queryString : ""}`;
  return nativeDanmuHmacSha256B64(secretKey, str);
}
function renrenAppHeaders(timestamp, sign, xCaSign) {
  let headers = {
    "User-Agent": RENREN_API_CONFIG.USER_AGENT,
    "deviceId": "T2%2Bjh%2FnHhJkWEzPnQT2E0%2FEw865FTT0uL%2BiBwRa2ZdM%3D",
    "aliId": "aUzmLtnZIYoDAA9KyLdcLQpM",
    "umId": "53e0f078fa8474ae7ba412f766989b54od",
    "clientType": "android_rrsp_xb_XiaoMi",
    "t": String(timestamp),
    "sign": sign,
    "isAgree": "1",
    "cv": RENREN_API_CONFIG.APP_VERSION,
    "ct": "android_rrsp_xb_XiaoMi",
    "pkt": "rrmj",
    "p": "Android",
    "wcode": "3",
    "et": "2",
    "uet": "1",
    "folding-screen": "1",
    "Accept": "application/json",
    "Connection": "close"
  };
  if (xCaSign) headers["x-ca-sign"] = xCaSign, headers["x-ca-method"] = "1";
  return headers;
}
function renrenWebHeaders(path, params) {
  let deviceId = nativeDanmuRandomText("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", 20), now = Date.now(), qs = renrenQueryString(params, true);
  let signStr = `GET\naliId:${deviceId}\nct:web_pc\ncv:1.0.0\nt:${now}\n${path}?${qs}`;
  return {
    clientVersion: "1.0.0", deviceId, clientType: "web_pc", t: String(now), aliId: deviceId, umid: deviceId, token: "", cv: "1.0.0", ct: "web_pc", uet: "9",
    "x-ca-sign": nativeDanmuHmacSha256B64(RENREN_API_CONFIG.WEB_SECRET, signStr), Accept: "application/json",
    "User-Agent": "Mozilla/5.0", Origin: "https://rrsp.com.cn", Referer: "https://rrsp.com.cn/"
  };
}
var RenrenSource = (_renren = class extends BaseSource {
  constructor() { super(), this._danmuCache = /* @__PURE__ */ new Map(); }
  mapSearchItems(list) {
    return (Array.isArray(list) ? list : []).map((item) => {
      if (!item || typeof item !== "object") return null;
      let id = item.id ?? item.mediaId ?? item.dramaId;
      if (id == null || id === "") return null;
      let title = String(item.title || item.name || "").replace(/<[^>]+>/g, "").replace(/:/g, "：").trim();
      if (!title) return null;
      let year = typeof item.year === "string" ? item.year.match(/(?:19|20)\d{2}/)?.[0] || "" : item.year ? String(item.year) : "";
      let cover = String(item.cover || item.imageUrl || "").replace(/^http:\/\//i, "https://");
      return { ...item, mediaId: String(id), title, name: title, year, type: item.classify || "电视剧", imageUrl: cover, cover, episodeCount: item.episodeTotal ?? item.episodeCount };
    }).filter(Boolean);
  }
  async searchAppContent(keyword) {
    let timestamp = Date.now(), path = "/search/content", params = { keywords: keyword, size: 15, search_after: "", order: "match", isAgeLimit: false };
    let sign = renrenSign(path, timestamp, params, RENREN_API_CONFIG.SECRET_KEY), qs = renrenQueryString(params), xCaSign = renrenXCaSign(path, timestamp, qs, RENREN_API_CONFIG.SECRET_KEY);
    let headers = renrenAppHeaders(timestamp, sign, xCaSign);
    headers.Host = RENREN_API_CONFIG.SEARCH_HOST, headers.Origin = "https://d.rrsp.com.cn", headers.Referer = "https://d.rrsp.com.cn/";
    try {
      let resp = await httpGet(`https://${RENREN_API_CONFIG.SEARCH_HOST}${path}?${qs}`, { headers, timeout: 10 }), body = resp && resp.data;
      body = nativeDanmuAutoDecode(body);
      if (!body || body.code === "0001") return [];
      return this.mapSearchItems(body?.data?.searchDramaList);
    } catch (error) {
      log("warn", `[renren] APP 搜索失败，尝试网页备用接口: ${error && error.message || error}`);
      return [];
    }
  }
  async searchWebContent(keyword) {
    let url = "https://api.rrmj.plus/m-station/search/drama", params = { keywords: keyword, size: 20, order: "match", search_after: "", isExecuteVipActivity: true };
    try {
      let resp = await httpGet(`${url}?${renrenQueryString(params, true)}`, { headers: renrenWebHeaders("/m-station/search/drama", params), timeout: 10 });
      let body = nativeDanmuAutoDecode(resp && resp.data);
      return this.mapSearchItems(body?.data?.searchDramaList);
    } catch (error) {
      log("warn", `[renren] 网页备用搜索失败: ${error && error.message || error}`);
      return [];
    }
  }
  async search(keyword) {
    let list = await this.searchAppContent(keyword);
    if (!list.length) list = await this.searchWebContent(keyword);
    return list;
  }
  async getDetail(id) {
    let timestamp = Date.now(), path = "/app/drama/page", dramaId = String(id);
    let params = { isAgeLimit: false, dramaId, episodeSid: nativeDanmuRandomText("abcdefghijklmnopqrstuvwxyz0123456789", 12), quality: "SD", subtitle: 3, hsdrOpen: 1, hevcOpen: 1, tria4k: 1 };
    try {
      let sign = renrenSign(path, timestamp, params, RENREN_API_CONFIG.SECRET_KEY), qs = renrenQueryString(params), headers = renrenAppHeaders(timestamp, sign);
      headers.Host = RENREN_API_CONFIG.DRAMA_HOST, headers.ignore = "false";
      let resp = await httpGet(`https://${RENREN_API_CONFIG.DRAMA_HOST}${path}?${qs}`, { headers, timeout: 10 }), body = nativeDanmuAutoDecode(resp && resp.data);
      let detail = body && body.data != null ? nativeDanmuAutoDecode(body.data) : body;
      if (detail && Array.isArray(detail.episodeList)) return detail;
    } catch (error) {
      log("warn", `[renren] APP 详情失败，尝试网页备用接口: ${error && error.message || error}`);
    }
    try {
      let path2 = "/m-station/drama/page", params2 = { hsdrOpen: 0, isAgeLimit: 0, dramaId: String(id), hevcOpen: 1 };
      let resp2 = await httpGet(`https://api.rrmj.plus${path2}?${renrenQueryString(params2, true)}`, { headers: renrenWebHeaders(path2, params2), timeout: 10 });
      let body2 = nativeDanmuAutoDecode(resp2 && resp2.data);
      return body2 && body2.data || body2;
    } catch (error) {
      log("warn", `[renren] 网页备用详情失败: ${error && error.message || error}`);
      return null;
    }
  }
  async getEpisodes(id) {
    let detail = await this.getDetail(id), list = Array.isArray(detail && detail.episodeList) ? detail.episodeList : [];
    return list.map((ep, index) => {
      let sid = String(ep.sid || ep.id || "").trim();
      if (!sid) return null;
      let no = Number(ep.episodeNo ?? ep.episode ?? index + 1) || index + 1;
      let title = String(ep.title || ep.name || `第${no}集`).trim();
      return { sid, order: no, title };
    }).filter(Boolean);
  }
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [], filtered = (Array.isArray(sourceAnimes) ? sourceAnimes : []).filter((item) => isRawRelevant("renren", item, queryTitle));
    await Promise.all(filtered.map(async (anime) => {
      try {
        let eps = await this.getEpisodes(anime.mediaId), links = [];
        for (let ep of eps) links.push({ name: String(ep.order), url: ep.sid, title: `【renren】 ${ep.title}` });
        if (!links.length) return;
        let rawId = String(anime.mediaId), numericId = /^\d+$/.test(rawId) ? Number(rawId) : convertToAsciiSum(rawId);
        let year = anime.year || "", title = anime.title || rawId, type = anime.type || anime.classify || "电视剧";
        let summary = {
          animeId: numericId, bangumiId: rawId, animeTitle: `${title}(${year || "N/A"})【${type}】from renren`, aliases: [title], type, typeDescription: type,
          imageUrl: anime.cover || anime.imageUrl || "", startDate: generateValidStartDate(year), episodeCount: links.length, rating: 0, isFavorited: true, source: "renren"
        };
        tmpAnimes.push(summary), addAnime({ ...summary, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
      } catch (error) {
        log("error", `[renren] Error processing anime: ${error && error.message || error}`);
      }
    }));
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), tmpAnimes;
  }
  async getEpisodeDanmu(id) {
    let sid = String(id || "").trim();
    if (!sid) return [];
    let fromBody = (body) => {
      body = nativeDanmuAutoDecode(body);
      if (Array.isArray(body)) return body;
      if (body && Array.isArray(body.data)) return body.data;
      return [];
    };
    try {
      let timestamp = Date.now(), path = `/v1/produce/danmu/emo/EPISODE/${sid}`;
      let sign = renrenSign(path, timestamp, {}, RENREN_API_CONFIG.SECRET_KEY), xCaSign = renrenXCaSign(path, timestamp, "", RENREN_API_CONFIG.SECRET_KEY);
      let headers = renrenAppHeaders(timestamp, sign, xCaSign);
      headers.Host = RENREN_API_CONFIG.DANMU_HOST;
      let resp = await httpGet(`https://${RENREN_API_CONFIG.DANMU_HOST}${path}`, { headers, timeout: 12 }), list = fromBody(resp && resp.data);
      if (list.length) return list;
    } catch (error) {
      log("warn", `[renren] APP 弹幕失败，尝试网页备用接口: ${error && error.message || error}`);
    }
    try {
      let resp = await httpGet(`https://static-dm.rrmj.plus/v1/produce/danmu/EPISODE/${sid}`, {
        headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0", Origin: "https://rrsp.com.cn", Referer: "https://rrsp.com.cn/" }, timeout: 12
      });
      return fromBody(resp && resp.data);
    } catch (error) {
      log("warn", `[renren] 网页备用弹幕失败: ${error && error.message || error}`);
      return [];
    }
  }
  cachedDanmu(id) {
    let key = String(id || "");
    if (!this._danmuCache.has(key)) this._danmuCache.set(key, this.getEpisodeDanmu(key));
    return this._danmuCache.get(key);
  }
  async getEpisodeDanmuSegments(id) {
    let list = await this.cachedDanmu(id), maxTime = 0;
    for (let item of list || []) {
      let t = Number(String(item && item.p || "").split(",")[0]);
      if (Number.isFinite(t)) maxTime = Math.max(maxTime, t);
    }
    let duration = maxTime > 0 ? Math.max(60, Math.ceil((maxTime + 1) / 30) * 30) : 1800;
    return new SegmentListResponse({ type: "renren", duration, segmentList: [{ type: "renren", segment_start: 0, segment_end: duration, url: String(id || "") }] });
  }
  async getEpisodeSegmentDanmu(segment) { return await this.cachedDanmu(segment.url) || []; }
  parseFields(pField) {
    let parts = String(pField || "").split(",");
    let num = (i, cast, dft) => { try { return cast(parts[i]); } catch (e) { return dft; } };
    let timestamp = num(0, parseFloat, 0), mode = num(1, (x) => parseInt(x, 10), 1), color = num(3, (x) => parseInt(x, 10), 16777215), userId = parts[6] || "", contentId = parts[7] || `${timestamp}:${userId}`;
    return { timestamp, mode, color, userId, contentId };
  }
  formatComments(comments) {
    return (Array.isArray(comments) ? comments : []).map((item) => {
      let meta = this.parseFields(item.p), text = String(item.d || "");
      return { cid: Number(meta.contentId) || 0, p: `${meta.timestamp.toFixed(2)},${meta.mode},${meta.color},[renren]`, m: text, t: meta.timestamp };
    });
  }
}, __name(_renren, "RenrenSource"), _renren);

// ===================== 韩剧TV（极速版）直连弹幕源 =====================
var HANJUTV_TV_CONFIG = {
  HOST: "https://api.xiawen.tv",
  UK_KEY: "f349wghhe784tqwh",
  UK_IV: "d3w8hf94fidk38lk",
  RESPONSE_SECRET: "34F9Q53w/HJW8E6Q",
  SAID: "fb3597b87601d5a7",
  CATE_MAP: { 1: "韩剧", 2: "综艺", 3: "电影", 4: "日剧", 5: "美剧", 6: "泰剧", 7: "国产剧" }
};
var HanjutvSource = (_hanjutv = class extends BaseSource {
  constructor() {
    super(), this._danmuCache = /* @__PURE__ */ new Map();
    this._uid = nativeDanmuRandomText(NATIVE_DANMU_UID_CHARS, 20), this._initTs = Date.now(), this._oa = nativeDanmuRandomText("0123456789abcdef", 16);
    let md5Uid = nativeDanmuMd5(this._uid);
    this._key = md5Uid.slice(0, 16), this._iv = md5Uid.slice(16, 32), this._di = nativeDanmuAesCbcEncryptB64(this._uid, HANJUTV_TV_CONFIG.UK_KEY, HANJUTV_TV_CONFIG.UK_IV);
  }
  tvHeaders() {
    let now = Date.now(), payload = JSON.stringify({
      emu: 0, ou: 0, it: this._initTs, iit: this._initTs, bs: 0, uid: this._uid, isp: "", pc: 0, tm: 50, d8m: "0,0,0,0,0,0,14,7", md: "23127PN0CC", dn: "", osv: "16", br: 50, rpc: 0, scc: 1, plc: 1, toc: 5, tsc: 7, ts: now, nw: 2, px: "0", ai: HANJUTV_TV_CONFIG.SAID, oa: this._oa, dpc: 0, dsc: 0, qpc: 0, apad: 0
    });
    return {
      version: "a_22570", "version-name": "1.7.2", channel: "xiaomi", "app-type": "ztv", "User-Agent": "ZTV/1.7.2 (23127PN0CC; Android 16; Scale/2.00)",
      said: HANJUTV_TV_CONFIG.SAID, di: this._di, token: "", uid: "", rp: nativeDanmuAesCbcEncryptB64(payload, this._key, this._iv), "Accept-Encoding": "gzip", Connection: "Keep-Alive"
    };
  }
  async tvGet(path) {
    let headers = this.tvHeaders();
    let resp = await httpGet(`${HANJUTV_TV_CONFIG.HOST}${path}`, { headers, timeout: 10 });
    let payload = resp && resp.data;
    if (!payload || typeof payload !== "object") throw new Error("韩剧TV响应为空");
    let code = payload.code ?? payload.rescode;
    if (code != null && Number(code) !== 0) throw new Error(`韩剧TV接口返回错误: ${code} ${payload.msg || payload.message || ""}`);
    if (typeof payload.data !== "string" || !payload.data) return payload;
    let ts = payload.ts ?? "", key = typeof payload.key === "string" && payload.key ? payload.key : nativeDanmuMd5(`${this._uid}${ts}`);
    if (!key) throw new Error("韩剧TV响应缺少解密 key");
    let mix = nativeDanmuMd5(`${key}${HANJUTV_TV_CONFIG.RESPONSE_SECRET}`), plain = nativeDanmuAesCbcDecryptB64(payload.data, mix.slice(0, 16), mix.slice(16, 32));
    plain = plain.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim();
    return JSON.parse(plain);
  }
  normalizeSeries(items) {
    return (Array.isArray(items) ? items : []).map((item) => {
      if (!item || typeof item !== "object") return null;
      let sid = item.sid || item.seriesId || item.id || item.series_id, name = item.name || item.title || item.seriesName;
      if (!sid || !name) return null;
      let imageObj = typeof item.image === "object" && item.image ? item.image : {}, thumb = imageObj.thumb || imageObj.poster || imageObj.url || item.thumb || item.poster || "";
      let dt = item.publishTime ?? item.updateTime ?? item.releaseTime ?? item.year, year = "";
      if (typeof dt === "number" && dt > 0) {
        let ms = dt >= 1e12 ? dt : dt >= 1e9 ? dt * 1000 : null;
        if (ms) { let y = new Date(ms).getFullYear(); if (y >= 1900 && y <= 2100) year = String(y); }
      } else if (dt) { let m = String(dt).match(/(?:19|20)\d{2}/); if (m) year = m[0]; }
      let type = HANJUTV_TV_CONFIG.CATE_MAP[item.category] || item.category || "韩剧";
      return {
        ...item, sid: String(sid), mediaId: String(sid), title: String(name), name: String(name), year, type, image: { ...imageObj, thumb },
        cover: thumb, imageUrl: thumb, episodeCount: item.totalEpisode ?? item.lastSerialNo ?? item.episodeCount, _variant: "tv"
      };
    }).filter(Boolean);
  }
  async search(keyword) {
    try {
      let data = await this.tvGet(`/api/v1/aggregate/search?key=${encodeURIComponent(keyword)}&scope=101&page=1`);
      let list = data?.seriesData?.seriesList || data?.seriesData?.series || data?.seriesList || data?.series || [];
      return this.normalizeSeries(list);
    } catch (error) {
      log("warn", `[hanjutv] TV搜索失败: ${error && error.message || error}`);
      return [];
    }
  }
  async getDetail(id) {
    try {
      let data = await this.tvGet(`/api/v1/series/detail/query?sid=${encodeURIComponent(String(id))}`);
      return data && (data.series || data.episodes) ? data : null;
    } catch (error) {
      log("warn", `[hanjutv] 详情获取失败: ${error && error.message || error}`);
      return null;
    }
  }
  normalizeEpisodes(items) {
    return (Array.isArray(items) ? items : []).map((item, index) => {
      if (!item || typeof item !== "object") return null;
      let pid = item.pid || item.eid || item.id || item.programId || item.episodeId;
      if (!pid) return null;
      let no = Number(item.serialNo ?? item.serial_no ?? item.sort ?? item.sortNo ?? item.num ?? item.episodeNo ?? index + 1);
      if (!Number.isFinite(no) || no <= 0) no = index + 1;
      return { ...item, pid: String(pid), serialNo: no, title: String(item.title || item.name || item.programName || item.episodeTitle || "") };
    }).filter(Boolean).sort((a, b) => a.serialNo - b.serialNo);
  }
  async getEpisodes(id) {
    let detail = await this.getDetail(id);
    return this.normalizeEpisodes(detail && detail.episodes || []);
  }
  async handleAnimes(sourceAnimes, queryTitle, curAnimes, detailStore = null, querySeason = null) {
    let tmpAnimes = [], filtered = (Array.isArray(sourceAnimes) ? sourceAnimes : []).filter((item) => isRawRelevant("hanjutv", item, queryTitle));
    await Promise.all(filtered.map(async (anime) => {
      try {
        let detail = await this.getDetail(anime.mediaId), eps = this.normalizeEpisodes(detail && detail.episodes || []), links = [];
        for (let ep of eps) {
          let epTitle = ep.title && ep.title.trim() ? `第${ep.serialNo}集：${ep.title.trim()}` : `第${ep.serialNo}集`;
          links.push({ name: String(ep.serialNo), url: ep.pid, title: `【hanjutv】 ${epTitle}` });
        }
        if (!links.length) return;
        let rawId = String(anime.mediaId), title = anime.title || anime.name || rawId, category = HANJUTV_TV_CONFIG.CATE_MAP[detail?.series?.category ?? anime.category] || anime.type || "韩剧";
        let year = anime.year || "";
        if (!year) {
          let dt = detail?.series?.publishTime ?? detail?.series?.updateTime ?? anime.publishTime ?? anime.updateTime;
          if (dt) { let d = new Date(Number(dt) < 1e12 && Number(dt) > 1e9 ? Number(dt) * 1000 : dt), y = d.getFullYear(); if (y > 1900 && y <= 2100) year = String(y); }
        }
        let summary = {
          animeId: convertToAsciiSum(rawId), bangumiId: rawId, animeTitle: `${title}(${year || "N/A"})【${category}】from hanjutv`, aliases: [title], type: category, typeDescription: category,
          imageUrl: anime.imageUrl || anime.cover || detail?.series?.image?.thumb || "", startDate: generateValidStartDate(year), episodeCount: links.length, rating: Number(detail?.series?.rank ?? 0) || 0, isFavorited: true, source: "hanjutv"
        };
        tmpAnimes.push(summary), addAnime({ ...summary, links }, detailStore), globals.animes.length > globals.MAX_ANIMES && removeEarliestAnime();
      } catch (error) {
        log("error", `[hanjutv] Error processing anime: ${error && error.message || error}`);
      }
    }));
    return this.sortAndPushAnimesByYear(tmpAnimes, curAnimes), tmpAnimes;
  }
  async fetchDanmuRange(episodeId, startMs, endMs) {
    let key = `${episodeId}:${Math.floor(startMs)}:${Math.floor(endMs)}`;
    if (!this._rangeCache) this._rangeCache = /* @__PURE__ */ new Map();
    if (this._rangeCache.has(key)) return this._rangeCache.get(key);
    let task = (async () => {
      let all = [], prevId = 0, fromAxis = Math.max(0, Math.floor(startMs)), toAxis = Math.max(fromAxis + 1, Math.floor(endMs)), pages = 0;
      while (fromAxis < toAxis && pages < 30) {
        let data;
        try {
          data = await this.tvGet(`/api/v1/bulletchat/episode/get?eid=${encodeURIComponent(episodeId)}&prevId=${prevId}&fromAxis=${fromAxis}&toAxis=${toAxis}&offset=0`);
        } catch (error) {
          log("warn", `[hanjutv] 弹幕范围获取失败: ${error && error.message || error}`);
          break;
        }
        if (!data) break;
        pages++;
        let list = Array.isArray(data.bulletchats) ? data.bulletchats : [];
        if (list.length) all.push(...list);
        let hasMore = Number(data.more ?? 0) === 1 || data.more === true || data.more === "1";
        let nextAxis = Number(data.nextAxis ?? toAxis), lastId = Number(data.lastId ?? prevId);
        if (!hasMore || !Number.isFinite(nextAxis) || nextAxis <= fromAxis || nextAxis >= toAxis) break;
        if (Number.isFinite(lastId) && lastId > prevId) prevId = lastId;
        fromAxis = nextAxis;
      }
      return all;
    })();
    this._rangeCache.set(key, task);
    return task;
  }
  async getEpisodeDanmu(id) {
    let episodeId = String(id || "").trim();
    return episodeId ? await this.fetchDanmuRange(episodeId, 0, 10800000) : [];
  }
  async getEpisodeDanmuSegments(id) {
    let episodeId = String(id || "").trim(), segmentList = [], step = 120, total = 10800;
    for (let start = 0; start < total; start += step) {
      segmentList.push({ type: "hanjutv", segment_start: start, segment_end: start + step, url: episodeId });
    }
    return new SegmentListResponse({ type: "hanjutv", duration: 3600, segmentList });
  }
  async getEpisodeSegmentDanmu(segment) {
    let start = Number(segment && segment.segment_start) || 0, end = Number(segment && segment.segment_end) || 120;
    return await this.fetchDanmuRange(String(segment && segment.url || ""), start * 1000, end * 1000) || [];
  }
  formatComments(comments) {
    return (Array.isArray(comments) ? comments : []).map((c) => {
      let time = Number(c.t) / 1000;
      if (!Number.isFinite(time)) time = 0;
      let mode = Number(c.tp) === 2 ? 5 : Number(c.tp) || 1;
      let color = Number(c.sc); if (!Number.isFinite(color)) color = 16777215;
      return { cid: Number(c.did) || 0, p: `${time.toFixed(2)},${mode},${color},[hanjutv]`, m: String(c.con || ""), t: time, like: Number(c.lc) || 0 };
    });
  }
}, __name(_hanjutv, "HanjutvSource"), _hanjutv);


var SOURCE_DEFS = {
  tencent: { label: "腾讯", typeName: "qq", defaultType: "影视", Ctor: TencentSource },
  iqiyi: { label: "爱奇艺", typeName: "qiyi", defaultType: "影视", Ctor: IqiyiSource },
  youku: { label: "优酷", typeName: "youku", defaultType: "影视", Ctor: YoukuSource },
  imgo: { label: "芒果", typeName: "imgo", defaultType: "影视", Ctor: MangoSource },
  bahamut: { label: "巴哈", typeName: "bahamut", defaultType: "动漫", Ctor: BahamutSource },
  bilibili: { label: "B站", typeName: "bilibili1", defaultType: "影视", Ctor: BilibiliSource },
  renren: { label: "人人", typeName: "renren", defaultType: "影视", Ctor: RenrenSource },
  hanjutv: { label: "韩剧TV", typeName: "hanjutv", defaultType: "韩剧", Ctor: HanjutvSource }
}, globalsReady = false, sourceInstances = null;
function ensureGlobals() {
  globalsReady || (Globals.init({
    SOURCE_ORDER: "tencent,iqiyi,youku,imgo,bahamut,bilibili,renren,hanjutv",
    GROUP_MINUTE: "0",
    DANMU_LIMIT: "0",
    DANMU_SIMPLIFIED_TRADITIONAL: "default",
    BLOCKED_WORDS: "",
    CONVERT_COLOR: "default",
    CONVERT_TOP_BOTTOM_TO_SCROLL: "false",
    LIKE_SWITCH: "false",
    ENABLE_ANIME_EPISODE_FILTER: "false",
    EPISODE_TITLE_FILTER: "",
    DANMU_OFFSET: "",
    DANMU_OUTPUT_FORMAT: "json",
    PROXY_URL: "",
    TMDB_API_KEY: "",
    USE_BANGUMI_DATA: "false",
    LOG_LEVEL: "error",
    MAX_ANIMES: "100",
    MAX_LOGS: "30",
    SHOW_LOG: "false"
  }), globalsReady = true);
}
__name(ensureGlobals, "ensureGlobals");
function getSourceInstance(key) {
  return sourceInstances || (sourceInstances = {}), sourceInstances[key] || (sourceInstances[key] = new SOURCE_DEFS[key].Ctor()), sourceInstances[key];
}
__name(getSourceInstance, "getSourceInstance");
async function loadMetaMap() {
  if (MEM_META_MAP) return MEM_META_MAP;
  try {
    let raw = await Widget.storage.get(META_CACHE_KEY);
    if (!raw)
      return MEM_META_MAP = {}, MEM_META_MAP;
    let map = typeof raw == "string" ? JSON.parse(raw) : raw;
    MEM_META_MAP = map && typeof map == "object" && !Array.isArray(map) ? map : {};
  } catch {
    MEM_META_MAP = {};
  }
  return MEM_META_MAP;
}
__name(loadMetaMap, "loadMetaMap");
async function saveMetaMap(map) {
  MEM_META_MAP = map;
  try {
    let keys = Object.keys(map);
    if (keys.length > MAX_META_ENTRIES)
      for (let key of keys.slice(0, keys.length - MAX_META_ENTRIES)) delete map[key];
    await Widget.storage.set(META_CACHE_KEY, JSON.stringify(map));
  } catch {
  }
}
__name(saveMetaMap, "saveMetaMap");
async function loadStorageObject(key) {
  try {
    let raw = await Widget.storage.get(key);
    if (!raw) return {};
    let parsed = typeof raw == "string" ? JSON.parse(raw) : raw;
    return parsed && typeof parsed == "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
__name(loadStorageObject, "loadStorageObject");
async function saveStorageObject(key, value) {
  try {
    await Widget.storage.set(key, JSON.stringify(value));
  } catch {
  }
}
__name(saveStorageObject, "saveStorageObject");
function pruneTtlCache(map, maxEntries, ttlMs) {
  let now = Date.now(), changed = false;
  for (let cacheKey of Object.keys(map)) {
    let entry = map[cacheKey];
    (!entry || typeof entry != "object" || typeof entry.ts != "number" || now - entry.ts > ttlMs) && (delete map[cacheKey], changed = true);
  }
  let keys = Object.keys(map);
  if (keys.length > maxEntries) {
    keys.sort((a, b) => (map[a].ts || 0) - (map[b].ts || 0));
    for (let oldKey of keys.slice(0, keys.length - maxEntries)) delete map[oldKey];
    changed = true;
  }
  return changed;
}
__name(pruneTtlCache, "pruneTtlCache");
async function loadTtlCache(key, maxEntries, ttlMs) {
  let map = MEM_TTL_CACHES.get(key);
  return map || (map = await loadStorageObject(key), MEM_TTL_CACHES.set(key, map)), pruneTtlCache(map, maxEntries, ttlMs) && await saveStorageObject(key, map), map;
}
__name(loadTtlCache, "loadTtlCache");
async function saveTtlCache(key, map) {
  MEM_TTL_CACHES.set(key, map), await saveStorageObject(key, map);
}
__name(saveTtlCache, "saveTtlCache");
async function putTtlCache(key, cacheKey, value, maxEntries) {
  let map = MEM_TTL_CACHES.get(key);
  map || (map = await loadStorageObject(key), MEM_TTL_CACHES.set(key, map)), map[cacheKey] = { ts: Date.now(), value }, pruneTtlCache(map, maxEntries, Number.MAX_SAFE_INTEGER), await saveStorageObject(key, map);
}
__name(putTtlCache, "putTtlCache");
async function getDetailCache(animeId) {
  let entry = (await loadTtlCache(DETAIL_CACHE_KEY, MAX_DETAIL_CACHE, DETAIL_CACHE_TTL_MS))[animeId];
  return entry && entry.value && Array.isArray(entry.value.episodes) && entry.value.episodes.length ? entry.value.episodes : null;
}
__name(getDetailCache, "getDetailCache");
async function putDetailCache(animeId, episodes) {
  !Array.isArray(episodes) || !episodes.length || await putTtlCache(DETAIL_CACHE_KEY, animeId, { episodes }, MAX_DETAIL_CACHE);
}
__name(putDetailCache, "putDetailCache");
async function getDirectoryCache(commentId) {
  let entry = (await loadTtlCache(DIR_CACHE_KEY, MAX_DIR_CACHE, DIR_CACHE_TTL_MS))[commentId];
  return entry && entry.value && Array.isArray(entry.value.segmentList) && entry.value.segmentList.length ? entry.value : null;
}
__name(getDirectoryCache, "getDirectoryCache");
async function putDirectoryCache(commentId, directory) {
  !directory || !Array.isArray(directory.segmentList) || !directory.segmentList.length || await putTtlCache(DIR_CACHE_KEY, commentId, directory, MAX_DIR_CACHE);
}
__name(putDirectoryCache, "putDirectoryCache");
async function removeDirectoryCache(commentId) {
  try {
    let map = await loadTtlCache(DIR_CACHE_KEY, MAX_DIR_CACHE, DIR_CACHE_TTL_MS);
    delete map[String(commentId)], await saveStorageObject(DIR_CACHE_KEY, map);
  } catch {
  }
}
__name(removeDirectoryCache, "removeDirectoryCache");
async function httpGetJson(url, headersExtra = {}) {
  let response = await Widget.http.get(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      ...headersExtra
    }
  }), body = response && response.data !== void 0 ? response.data : response;
  if (typeof body == "string")
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  return body;
}
__name(httpGetJson, "httpGetJson");
async function searchExtraServer(source, keyword) {
  try {
    let url = `${source.server}/api/v2/search/anime?keyword=${encodeURIComponent(keyword)}`, body = await httpGetJson(url);
    return (body && Array.isArray(body.animes) ? body.animes : []).map((item) => {
      let rawId = item.animeId ?? item.bangumiId ?? item.id;
      if (rawId == null) return null;
      let title = item.animeTitle || item.title || "未知条目";
      return {
        animeId: encodeToken(CUSTOM_ANIME_PREFIX, {
          s: source.server,
          t: source.title,
          id: String(rawId)
        }),
        animeTitle: `${title} - ${source.title}`,
        _searchTitle: title,
        _searchAliases: Array.isArray(item.aliases) ? item.aliases.slice(0, 12) : [],
        type: item.typeDescription || item.type || "",
        year: item.startDate ? String(item.startDate).slice(0, 4) : item.year ? String(item.year) : "",
        imageUrl: item.imageUrl || "",
        episodeCount: item.episodeCount
      };
    }).filter(Boolean);
  } catch {
    return [];
  }
}
__name(searchExtraServer, "searchExtraServer");
function normalizeCustomP(raw) {
  if (typeof raw != "string") return "";
  let parts = raw.split(",");
  return parts.length < 3 ? "" : parts.join(",");
}
__name(normalizeCustomP, "normalizeCustomP");
function normalizeCustomComments(list) {
  let result = [];
  for (let item of asArray(list)) {
    if (!item || typeof item != "object") continue;
    if (typeof item.p == "string" && typeof item.m == "string") {
      let p = normalizeCustomP(item.p);
      p && item.m && result.push({ ...item, p, m: item.m });
      continue;
    }
    let text = typeof item.m == "string" ? item.m : typeof item.content == "string" ? item.content : typeof item.text == "string" ? item.text : "";
    if (!text) continue;
    let time = item.timepoint ?? item.time ?? item.progress ?? 0, mode = item.ct ?? item.mode ?? item.type ?? 1, color = item.color ?? 16777215;
    result.push({
      cid: item.cid ?? item.id,
      p: `${(Number(time) || 0).toFixed(2)},${mode},${color},[custom]`,
      m: text
    });
  }
  return result;
}
__name(normalizeCustomComments, "normalizeCustomComments");
async function prepareCustomEpisode(commentId, params) {
  let token = decodeToken(CUSTOM_EPISODE_PREFIX, commentId);
  if (!token || !token.s || token.id === void 0)
    throw new Error("无效的补充 API 弹幕 ID");
  let rawId = String(token.id).split("|")[0], url = `${token.s}/api/v2/comment/${encodeURIComponent(rawId)}?withRelated=true&chConvert=0&format=json`, body = await httpGetJson(url);
  if (!body) throw new Error("补充 API 无返回内容");
  if (body.success === false || body.errorCode && Number(body.errorCode) !== 0)
    throw new Error(body.errorMessage || body.message || "补充 API 请求失败");
  let comments = body.comments;
  comments && !Array.isArray(comments) && (Array.isArray(comments.comments) ? comments = comments.comments : Array.isArray(comments.segmentList) ? comments = comments.segmentList : comments = []);
  let normalized = normalizeCustomComments(comments), directory = {
    type: "custom",
    duration: 0,
    segmentList: [
      {
        type: "custom",
        segment_start: 0,
        segment_end: 3e4,
        url: rawId
      }
    ]
  };
  return {
    key: String(commentId),
    createdAt: Date.now(),
    custom: true,
    whole: normalized,
    ownComments: normalized,
    directory,
    wholeResponse: { type: "custom", duration: 0 },
    chunks: /* @__PURE__ */ new Map(),
    params
  };
}
__name(prepareCustomEpisode, "prepareCustomEpisode");
async function getCustomDetail(animeId) {
  let token = decodeToken(CUSTOM_ANIME_PREFIX, animeId);
  if (!token || !token.s || token.id === void 0) throw new Error("无效的补充 API 条目 ID");
  let url = `${token.s}/api/v2/bangumi/${encodeURIComponent(String(token.id))}`, body = await httpGetJson(url);
  if (!body) throw new Error("补充 API 无返回内容");
  if (body.success === false || body.errorCode && Number(body.errorCode) !== 0)
    throw new Error(body.errorMessage || body.message || "补充 API 请求失败");
  let bangumi = body.bangumi || body;
  return (Array.isArray(bangumi.episodes) ? bangumi.episodes : []).map((ep, index) => {
    let rawEpId = ep.episodeId ?? ep.id;
    if (rawEpId == null) return null;
    let title = ep.episodeTitle || ep.title || `第${ep.episodeNumber || index + 1}集`;
    return {
      episodeId: encodeToken(CUSTOM_EPISODE_PREFIX, {
        s: token.s,
        id: String(rawEpId)
      }),
      episodeTitle: title,
      episodeNumber: String(ep.episodeNumber || index + 1)
    };
  }).filter(Boolean);
}
__name(getCustomDetail, "getCustomDetail");
function cleanHtmlText(value) {
  return String(value || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}
__name(cleanHtmlText, "cleanHtmlText");
function normalizeMatchText(value) {
  return convertText(cleanHtmlText(value), "t2s").toLowerCase().replace(/[\s\-_：:·・.,，。!?！？'"“”‘’()（）\[\]【】《》]/g, "");
}
__name(normalizeMatchText, "normalizeMatchText");
function getRawTitle(sourceKey, raw) {
  return cleanHtmlText(raw && (raw.title || raw._displayTitle || raw.albumName || raw.name || ""));
}
__name(getRawTitle, "getRawTitle");
function getRawKey(sourceKey, raw) {
  return sourceKey === "bahamut" ? raw.video_sn ?? raw.videoSn ?? raw.acg_sn ?? raw.id : raw.mediaId ?? raw.media_id ?? raw.aid ?? raw.albumId ?? raw.encryptId ?? raw.id;
}
__name(getRawKey, "getRawKey");
function getRawYear(raw) {
  let value = raw && (raw.year ?? raw.yearText ?? raw.releaseYear ?? raw.begin ?? raw.startDate ?? raw.pubDate ?? raw.releaseDate);
  if (typeof value == "string") {
    let match = value.match(/(?:19|20)\d{2}/);
    return match ? Number(match[0]) : "";
  }
  return typeof value == "number" && Number.isFinite(value) && value > 1900 ? value : "";
}
__name(getRawYear, "getRawYear");
function stripSeasonSuffixForSearch(text) {
  let raw = String(text || "").trim();
  return raw.replace(/\s*(?:第\s*[0-9一二三四五六七八九十百千万]+\s*[季期部]|S(?:eason)?\s*\d+|Season\s*\d+|Part\s*\d+)\s*$/i, "").trim() || raw;
}
__name(stripSeasonSuffixForSearch, "stripSeasonSuffixForSearch");
function buildSearchQueryMeta(keyword, seasonHint) {
  let raw = String(keyword || "").trim(), explicitSeason = getExplicitSeasonNumber(raw), hintedSeason = Number.parseInt(String(seasonHint == null ? "" : seasonHint), 10);
  let season = Number.isFinite(hintedSeason) && hintedSeason > 0 ? hintedSeason : explicitSeason !== null ? explicitSeason : null, baseText = stripSeasonSuffixForSearch(raw), parsed = extractSeasonNumberFromAnimeTitle(raw);
  if (parsed && parsed.season !== null && parsed.season !== void 0 && parsed.baseTitle) {
    season === null && (season = parsed.season);
    parsed.season === season && normalizeMatchText(parsed.baseTitle) && (baseText = parsed.baseTitle);
  }
  return { baseNorm: normalizeMatchText(baseText) || normalizeMatchText(raw), season: season === null || season === void 0 ? null : season };
}
__name(buildSearchQueryMeta, "buildSearchQueryMeta");
function cleanTitleDecorationsForLocalMatch(value) {
  let text = cleanHtmlText(value).trim();
  for (let index = 0; index < 4; index++) {
    let next = text.replace(SOURCE_SUFFIX_PATTERN, "").replace(/\s*【[^】]*】\s*$/, "").replace(/\s*-\s*补充源\d*$/, "").trim();
    if (next === text) break;
    text = next;
  }
  return text;
}
__name(cleanTitleDecorationsForLocalMatch, "cleanTitleDecorationsForLocalMatch");
function getTitleSeasonMeta(title) {
  let raw = cleanTitleDecorationsForLocalMatch(title), parsed = extractSeasonNumberFromAnimeTitle(raw), base = parsed && parsed.baseTitle ? normalizeMatchText(parsed.baseTitle) : "";
  return base ? { baseNorm: base, season: parsed.season === void 0 ? null : parsed.season } : { baseNorm: normalizeMatchText(raw), season: null };
}
__name(getTitleSeasonMeta, "getTitleSeasonMeta");
function extractArcTitleInfo(text, seriesText) {
  let raw = cleanHtmlText(text || "").trim();
  if (!raw) return null;
  let series = cleanHtmlText(seriesText || "").trim();
  if (series && raw.startsWith(series)) raw = raw.slice(series.length).trim();
  let hadEpisodeMarker = /第\s*\d+\s*[集话話回期]/.test(raw);
  hadEpisodeMarker && (raw = raw.replace(/第\s*\d+\s*[集话話回期]/g, " "));
  raw = raw.replace(/^\s*[-—–·:：|]\s*/, "").trim();
  let localEpisode = null, tailMatch = raw.match(/(?:^|[\s\-_—–·:：|])(?:EP?|Episode)?\s*(\d{1,4})\s*$/i);
  if (tailMatch) {
    localEpisode = parseInt(tailMatch[1], 10), raw = raw.slice(0, tailMatch.index).trim();
  } else {
    let gluedMatch = raw.match(/^(.*?[\u4e00-\u9fff\u3040-\u30ff])(\d{1,4})$/);
    gluedMatch && (localEpisode = parseInt(gluedMatch[2], 10), raw = gluedMatch[1].trim());
  }
  raw = raw.replace(/[\s\-_—–·:：|]+$/, "").trim();
  let arcNorm = normalizeMatchText(raw);
  return !arcNorm || /^\d+$/.test(arcNorm) ? null : { arcNorm, raw, hadEpisodeMarker, localEpisode };
}
__name(extractArcTitleInfo, "extractArcTitleInfo");
function buildLocalMatchQueryMeta(queryInfo, params, keyword) {
  let result = { ...queryInfo, seriesNorm: "", arcNorm: "", combinedNorm: "", arcEpisode: null }, paramsObj = params || {}, seriesText = cleanHtmlText(paramsObj.seriesName || "").trim(), seriesMeta = seriesText ? buildSearchQueryMeta(seriesText, paramsObj.season) : null, seriesNorm = seriesMeta && seriesMeta.baseNorm || "";
  if (!seriesNorm) {
    let prefixMatch = String(keyword || "").trim().match(/^(.*?)\s*第\s*\d+\s*[集话話回期]/);
    prefixMatch && prefixMatch[1] && (seriesNorm = normalizeMatchText(stripSeasonSuffixForSearch(prefixMatch[1])));
  }
  result.seriesNorm = seriesNorm;
  let episodeName = cleanHtmlText(paramsObj.episodeName || "").trim(), titleText = cleanHtmlText(paramsObj.title || "").trim(), rawQuery = cleanHtmlText(keyword || "").trim(), candidates = [];
  episodeName && candidates.push({ text: episodeName, explicitEpisode: true });
  titleText && titleText !== episodeName && titleText !== seriesText && candidates.push({ text: titleText, explicitEpisode: true });
  rawQuery && rawQuery !== titleText && rawQuery !== seriesText && rawQuery !== episodeName && candidates.push({ text: rawQuery, explicitEpisode: false });
  for (let candidate of candidates) {
    let hasEpisodeMarker = /第\s*\d+\s*[集话話回期]|(?:^|\s)EP?\s*\d+/i.test(candidate.text);
    if (!candidate.explicitEpisode && !hasEpisodeMarker) continue;
    let arc = extractArcTitleInfo(candidate.text, seriesText);
    if (!arc) continue;
    let arcNorm = arc.arcNorm;
    if (seriesNorm && arcNorm.startsWith(seriesNorm) && arcNorm.length > seriesNorm.length)
      arcNorm = arcNorm.slice(seriesNorm.length);
    if (!arcNorm || arcNorm.length < 2 || /^(?:第\d+[季期部]|s\d+|season\d+|part\d+)$/i.test(arcNorm)) continue;
    result.arcNorm = arcNorm, result.combinedNorm = seriesNorm ? `${seriesNorm}${arcNorm}` : arcNorm, result.arcEpisode = arc.localEpisode || null;
    break;
  }
  return result;
}
__name(buildLocalMatchQueryMeta, "buildLocalMatchQueryMeta");
function isRawRelevant(sourceKey, raw, keyword, queryInfo) {
  let info = queryInfo || buildSearchQueryMeta(keyword), query = info.baseNorm;
  if (!query) return false;
  let titles = [getRawTitle(sourceKey, raw)];
  return Array.isArray(raw && raw.aliases) && titles.push(...raw.aliases), raw && raw._displayTitle && titles.push(raw._displayTitle), titles.some((title) => {
    let candidate = getTitleSeasonMeta(title).baseNorm;
    return candidate ? candidate.includes(query) || query.length >= 2 && query.includes(candidate) : false;
  });
}
__name(isRawRelevant, "isRawRelevant");
function scoreSearchTitle(title, keyword, queryInfo) {
  let info = queryInfo || buildSearchQueryMeta(keyword), candidate = getTitleSeasonMeta(title), t = candidate.baseNorm, q = info.baseNorm;
  if (!t || !q) return 0;
  let score = t === q ? 30 : t.startsWith(q) ? 20 : t.includes(q) || q.includes(t) ? 10 : 0;
  if (!score) return 0;
  if (info.season !== null && info.season !== void 0) {
    let candidateSeason = candidate.season === null || candidate.season === void 0 ? 1 : candidate.season;
    score += candidateSeason === info.season ? 8 : -3;
  }
  let fullTitle = normalizeMatchText(title), fullQuery = normalizeMatchText(keyword);
  fullTitle && fullTitle === fullQuery && (score += 1);
  return score;
}
__name(scoreSearchTitle, "scoreSearchTitle");
function getBuiltinSourceSearchCacheKey(queryKey, sourceKey) {
  return `${queryKey}||builtin:${sourceKey}`;
}
__name(getBuiltinSourceSearchCacheKey, "getBuiltinSourceSearchCacheKey");
function getExtraSourceSearchCacheKey(queryKey, source) {
  return `${queryKey}||extra:${source.title}:${source.server}`;
}
__name(getExtraSourceSearchCacheKey, "getExtraSourceSearchCacheKey");
function hasCachedSearchAnimes(entry) {
  return !!(entry && entry.value && Array.isArray(entry.value.animes) && entry.value.animes.length > 0);
}
__name(hasCachedSearchAnimes, "hasCachedSearchAnimes");
var BUILTIN_SOURCE_SWITCH_PARAM = { bilibili: "bilibiliEnabled", bahamut: "bahamutEnabled", renren: "renrenEnabled", hanjutv: "hanjutvEnabled" };
function isBuiltinSourceEnabled(params, sourceKey) {
  let paramKey = BUILTIN_SOURCE_SWITCH_PARAM[sourceKey];
  if (!paramKey) return true;
  let raw = params && params[paramKey];
  if (raw == null || String(raw).trim() === "") return false;
  return isExtraServerEnabled(raw);
}
__name(isBuiltinSourceEnabled, "isBuiltinSourceEnabled");
function getEnabledBuiltinSourceKeys(params) {
  return Object.keys(SOURCE_DEFS).filter((sourceKey) => isBuiltinSourceEnabled(params, sourceKey));
}
__name(getEnabledBuiltinSourceKeys, "getEnabledBuiltinSourceKeys");
async function searchBuiltinInternal(keyword, options = {}) {
  ensureGlobals();
  let queryKey = options.queryKey || normalizeMatchText(keyword) || keyword.toLowerCase(), queryMeta = buildSearchQueryMeta(keyword, options.season), sourceCache = options.sourceCache || {}, metaMap = {}, freshSources = {}, sourceKeys = Array.isArray(options.sourceKeys) ? options.sourceKeys : Object.keys(SOURCE_DEFS), previousTimeout = globalThis.__REX_HTTP_TIMEOUT_SECONDS__;
  previousTimeout === void 0 && (globalThis.__REX_HTTP_TIMEOUT_SECONDS__ = 8);
  let perSource;
  try {
    perSource = await Promise.all(sourceKeys.map(async (sourceKey) => {
      let def = SOURCE_DEFS[sourceKey], cacheEntry = sourceCache[getBuiltinSourceSearchCacheKey(queryKey, sourceKey)];
      if (hasCachedSearchAnimes(cacheEntry))
        return cacheEntry.value.metaMap && typeof cacheEntry.value.metaMap == "object" && Object.assign(metaMap, cacheEntry.value.metaMap), cacheEntry.value.animes;
      try {
        let rawList = await getSourceInstance(sourceKey).search(keyword);
        if (!Array.isArray(rawList)) return [];
        let out = [], sourceMeta = {}, seen = /* @__PURE__ */ new Set();
        for (let raw of rawList) {
          if (!raw || typeof raw != "object") continue;
          let rawKey = getRawKey(sourceKey, raw);
          if (rawKey == null || rawKey === "" || !isRawRelevant(sourceKey, raw, keyword, queryMeta)) continue;
          let keyStr = String(rawKey);
          if (seen.has(keyStr)) continue;
          seen.add(keyStr);
          let title = getRawTitle(sourceKey, raw) || keyStr, animeId = `rd1:${sourceKey}:${encodeURIComponent(keyStr)}`;
          sourceMeta[animeId] = { s: sourceKey, raw, q: title }, metaMap[animeId] = sourceMeta[animeId];
          let year = getRawYear(raw), type = cleanHtmlText(raw.type || raw._typeStr || raw.typeStr || raw.typeName || def.defaultType || ""), imageUrl = raw.imageUrl || raw.cover || raw.image || raw.pic || raw.picUrl || "", episodeCount = raw.episodeCount ?? raw.totalEpisode ?? raw.episodeTotal;
          if (out.push({
            animeId,
            animeTitle: `${title}${year ? ` (${year})` : ""} · ${def.label}`,
            type,
            year: year ? String(year) : "",
            imageUrl,
            episodeCount: episodeCount == null ? void 0 : Number(episodeCount) || void 0,
            source: sourceKey,
            _score: scoreSearchTitle(title, keyword, queryMeta),
            _searchTitle: title,
            _searchType: type,
            _searchYear: year ? String(year) : "",
            _searchAliases: Array.isArray(raw.aliases) ? raw.aliases.slice(0, 12) : []
          }), out.length >= 12) break;
        }
        return out.length > 0 && (freshSources[sourceKey] = { animes: out, metaMap: sourceMeta }), out;
      } catch (error) {
        return console.log(`[直连弹幕] ${sourceKey} 搜索失败: ${error && (error.message || error)}`), [];
      }
    }));
  } finally {
    previousTimeout === void 0 ? delete globalThis.__REX_HTTP_TIMEOUT_SECONDS__ : globalThis.__REX_HTTP_TIMEOUT_SECONDS__ = previousTimeout;
  }
  let merged = [];
  for (let list of perSource) merged.push(...list);
  return merged.sort((a, b) => (b._score || 0) - (a._score || 0)), { animes: merged, metaMap, freshSources };
}
__name(searchBuiltinInternal, "searchBuiltinInternal");
function isSpecialEpisodeTitle(title) {
  let text = String(title || "").replace(/^(?:\s*【[^】]*】)+/g, "").trim();
  if (!text) return false;
  if (/^(?:先导|预告|预告片|片花|花絮|幕后|番外|彩蛋|特辑|特别篇|特别企划|特别版|加更|衍生|纯享|精编|精剪|回顾|未播|看点|速看|彩排|直拍|采访|陪看|超前|抢先看|会员|独家|预热|发布会|首映|未删减)/.test(text))
    return true;
  let match = text.match(/^第\s*[0-9一二三四五六七八九十百千万]+\s*[期集话話回]\s*(?:上|中|下)?\s*[：:\-—·\s]*(.*)$/);
  return !!match && /^(?:加更|番外|彩蛋|花絮|幕后|特辑|特别篇|特别企划|特别版|纯享|精编|精剪|未播|速看|片花|预告|彩排|陪看|超前|抢先看|会员|独家|预热)/.test(match[1]);
}
__name(isSpecialEpisodeTitle, "isSpecialEpisodeTitle");
function buildBuiltinEpisodeEntries(links, label, sourceKey) {
  let regular = [], special = [], specialCount = 0;
  for (let index = 0; index < links.length; index++) {
    let link = links[index], url = typeof link == "string" ? link : link && (link.url || link.link);
    if (!url) continue;
    let title = String(link && typeof link == "object" && (link.title || link.name) || `${label} 第${index + 1}集`), episodeNumber;
    if (isSpecialEpisodeTitle(title)) {
      specialCount += 1;
      episodeNumber = specialCount === 1 ? "0" : `SP${specialCount}`;
      special.push({
        episodeId: encodeToken(BUILTIN_EPISODE_PREFIX, { s: sourceKey, u: url, t: title }),
        episodeTitle: title,
        episodeNumber
      });
    } else {
      regular.push({
        episodeId: encodeToken(BUILTIN_EPISODE_PREFIX, { s: sourceKey, u: url, t: title }),
        episodeTitle: title,
        episodeNumber: String(regular.length + 1)
      });
    }
  }
  return regular.concat(special);
}
__name(buildBuiltinEpisodeEntries, "buildBuiltinEpisodeEntries");
async function getBuiltinDetail(animeId, params) {
  ensureGlobals();
  let map = await loadMetaMap(), meta = map[animeId] || null;
  if (!meta) {
    let retryQuery = String(params && (params.seriesName || params.title || params.animeTitle) || "").trim();
    if (retryQuery) {
      let result = await searchBuiltinInternal(retryQuery, { sourceKeys: getEnabledBuiltinSourceKeys(params) });
      Object.assign(map, result.metaMap), await saveMetaMap(map), meta = result.metaMap[animeId] || map[animeId] || null;
    }
  }
  if (!meta || !SOURCE_DEFS[meta.s])
    throw new Error("条目缓存已失效，请重新搜索后选择");
  let def = SOURCE_DEFS[meta.s], source = getSourceInstance(meta.s), rawTitle = getRawTitle(meta.s, meta.raw) || meta.q || params && (params.seriesName || params.title) || "", season = null;
  if (params && params.season !== void 0 && params.season !== null && String(params.season).trim() !== "") {
    let parsedSeason = Number.parseInt(String(params.season), 10);
    Number.isFinite(parsedSeason) && (season = parsedSeason);
  }
  let isolated = [], detailStore = /* @__PURE__ */ new Map();
  try {
    await source.handleAnimes([meta.raw], rawTitle, isolated, detailStore, season);
  } catch (error) {
    throw new Error(`解析分集失败：${error && (error.message || error)}`);
  }
  let anime = detailStore.size ? Array.from(detailStore.values())[0] : isolated[0] || null;
  if (!anime && Array.isArray(globals.animes)) {
    let matched = globals.animes.filter((item) => item && Array.isArray(item.links) && item.links.length);
    matched.length && (anime = matched[matched.length - 1]);
  }
  let links = anime && Array.isArray(anime.links) ? anime.links : [];
  if (!links.length) throw new Error("未找到该条目的分集信息");
  return buildBuiltinEpisodeEntries(links, def.label, meta.s);
}
__name(getBuiltinDetail, "getBuiltinDetail");
function normalizeSegmentList(segmentList, fallbackUrl) {
  return (Array.isArray(segmentList) ? segmentList : []).map((seg) => {
    if (!seg || typeof seg != "object") return null;
    let start = Number(seg.segment_start), end = Number(seg.segment_end);
    return !Number.isFinite(start) || !Number.isFinite(end) || end <= start ? null : {
      ...seg,
      segment_start: start,
      segment_end: end,
      type: String(seg.type || seg.source || "unknown"),
      url: seg.url || fallbackUrl || ""
    };
  }).filter(Boolean).sort((a, b) => a.segment_start - b.segment_start);
}
__name(normalizeSegmentList, "normalizeSegmentList");
async function prepareBuiltinEpisode(commentId, params, forceRefresh = false) {
  let token = decodeToken(BUILTIN_EPISODE_PREFIX, commentId);
  if (!token || !token.s || !token.u || !SOURCE_DEFS[token.s])
    throw new Error("无效的弹幕 ID");
  ensureGlobals();
  let def = SOURCE_DEFS[token.s], cachedDirectory = forceRefresh ? null : await getDirectoryCache(commentId);
  if (cachedDirectory)
    return {
      key: String(commentId),
      createdAt: Date.now(),
      custom: false,
      directory: cachedDirectory,
      ownComments: null,
      whole: null,
      wholeResponse: null,
      chunks: /* @__PURE__ */ new Map(),
      chunkPromises: /* @__PURE__ */ new Map(),
      params
    };
  let source = getSourceInstance(token.s), result;
  try {
    result = await source.getComments(token.u, def.typeName, true);
  } catch (error) {
    throw new Error(`获取弹幕分片失败：${error && (error.message || error)}`);
  }
  if (result && Array.isArray(result.segmentList)) {
    let segments = normalizeSegmentList(result.segmentList, token.u);
    if (!segments.length) throw new Error("未获取到弹幕分片");
    let directory = {
      type: result.type || def.typeName,
      duration: result.duration || 0,
      segmentList: segments
    };
    return await putDirectoryCache(commentId, directory), {
      key: String(commentId),
      createdAt: Date.now(),
      custom: false,
      directory,
      ownComments: null,
      whole: null,
      wholeResponse: null,
      chunks: /* @__PURE__ */ new Map(),
      chunkPromises: /* @__PURE__ */ new Map(),
      params
    };
  }
  if (Array.isArray(result))
    return {
      key: String(commentId),
      createdAt: Date.now(),
      custom: false,
      directory: null,
      ownComments: result,
      whole: result,
      wholeResponse: null,
      chunks: /* @__PURE__ */ new Map(),
      chunkPromises: /* @__PURE__ */ new Map(),
      params
    };
  throw new Error("弹幕分片响应格式异常");
}
__name(prepareBuiltinEpisode, "prepareBuiltinEpisode");
async function ensureEpisodeState(commentId, params) {
  let key = String(commentId), existing = MEM_STATES.get(key);
  if (existing && Date.now() - existing.createdAt < STATE_TTL_MS) return existing;
  let state;
  if (isCustomEpisodeId(commentId))
    state = await prepareCustomEpisode(commentId, params);
  else if (typeof commentId == "string" && commentId.startsWith(BUILTIN_EPISODE_PREFIX))
    state = await prepareBuiltinEpisode(commentId, params);
  else
    throw new Error("无效的弹幕 ID，请重新选择分集");
  if (MEM_STATES.set(key, state), MEM_STATES.size > 12) {
    let oldest = Array.from(MEM_STATES.keys())[0];
    oldest !== key && MEM_STATES.delete(oldest);
  }
  return state;
}
__name(ensureEpisodeState, "ensureEpisodeState");
function getChunkKey(segment) {
  return `${segment.type || ""}:${segment.segment_start}:${segment.segment_end}:${segment.url || ""}`;
}
__name(getChunkKey, "getChunkKey");
async function loadSegmentFromSource(source, segment, options = {}) {
  let first = await source.getSegmentComments(segment, null, options), normalized = Array.isArray(first) ? first : [];
  if (normalized.length > 0) return normalized;
  console.log(`[直连弹幕] 分片 ${segment.segment_start}-${segment.segment_end} 首次返回为空，立即重试一次`);
  let second = await source.getSegmentComments(segment, null, options);
  return Array.isArray(second) ? second : [];
}
__name(loadSegmentFromSource, "loadSegmentFromSource");
async function fetchBuiltinChunk(state, segment) {
  let token = decodeToken(BUILTIN_EPISODE_PREFIX, state.key);
  if (!token || !SOURCE_DEFS[token.s]) throw new Error("无效的弹幕分片来源");
  let chunkKey = getChunkKey(segment);
  if (state.chunks.has(chunkKey)) return state.chunks.get(chunkKey);
  if (state.chunkPromises || (state.chunkPromises = /* @__PURE__ */ new Map()), state.chunkPromises.has(chunkKey)) return state.chunkPromises.get(chunkKey);
  let source = getSourceInstance(token.s), promise = (async () => {
    try {
      let normalized = await loadSegmentFromSource(source, segment, { throwOnError: true });
      return Array.isArray(normalized) && normalized.length > 0 && state.chunks.set(chunkKey, normalized), normalized;
    } finally {
      state.chunkPromises.delete(chunkKey);
    }
  })();
  return state.chunkPromises.set(chunkKey, promise), await promise;
}
__name(fetchBuiltinChunk, "fetchBuiltinChunk");
function getSegmentsForRange(state, rangeStart, rangeEnd) {
  return !state || !state.directory || !Array.isArray(state.directory.segmentList) ? [] : state.directory.segmentList.filter((segment) => {
    let s = Number(segment.segment_start) || 0, e = Number(segment.segment_end) || 0;
    return s < rangeEnd && (e > rangeStart || segment.type === "qiyi" && e === rangeStart);
  });
}
__name(getSegmentsForRange, "getSegmentsForRange");
var BILI_LOGIN_PENDING_KEY = "rex-danmu:bilibiliLoginPending", BILI_LOGIN_COOKIE_KEY = "rex-danmu:bilibiliCookie";
function biliCookieOf(params) {
  let cookie = params && params.bilibiliCookie ? String(params.bilibiliCookie).trim() : "";
  if (!cookie) {
    let stored = Widget.storage.get(BILI_LOGIN_COOKIE_KEY);
    cookie = stored ? String(stored).trim() : "";
  }
  return cookie;
}
__name(biliCookieOf, "biliCookieOf");
function applyBilibiliCookie(params) {
  ensureGlobals();
  try {
    globals.bilibliCookie = biliCookieOf(params);
  } catch (error) {
    log("warn", `[bilibili] 设置 Cookie 失败: ${error && error.message || error}`);
  }
  return globals.bilibliCookie;
}
__name(applyBilibiliCookie, "applyBilibiliCookie");
function biliMergeCookies() {
  let map = {};
  for (let i2 = 0; i2 < arguments.length; i2++) {
    let raw = arguments[i2];
    if (!raw) continue;
    let arr = Array.isArray(raw) ? raw : String(raw).split(/[\n,](?=\s*[A-Za-z0-9_\-]+=)/);
    for (let j = 0; j < arr.length; j++) {
      let first = String(arr[j] || "").split(";")[0].trim(), eq = first.indexOf("=");
      if (eq <= 0) continue;
      let name = first.slice(0, eq).trim();
      if (!name || /^(path|domain|expires|max-age|secure|httponly|samesite)$/i.test(name)) continue;
      map[name] = first.slice(eq + 1).trim();
    }
  }
  let pairs = [];
  for (let key in map)
    Object.prototype.hasOwnProperty.call(map, key) && pairs.push(key + "=" + map[key]);
  return pairs.join("; ");
}
__name(biliMergeCookies, "biliMergeCookies");
function biliHeaderOf(res, name) {
  let headers = res && res.headers;
  if (!headers) return "";
  if (typeof headers.get === "function") {
    let value = headers.get(name);
    return value ? String(value) : "";
  }
  let target = String(name).toLowerCase();
  for (let key of Object.keys(headers)) {
    if (String(key).toLowerCase() === target) {
      let value = headers[key];
      return Array.isArray(value) ? value.join("\n") : String(value == null ? "" : value);
    }
  }
  return "";
}
__name(biliHeaderOf, "biliHeaderOf");
function biliParseJson(data) {
  if (typeof data == "string") {
    if (!data.length) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return data && typeof data == "object" ? data : null;
}
__name(biliParseJson, "biliParseJson");
function biliReadPendingLogin() {
  let raw = Widget.storage.get(BILI_LOGIN_PENDING_KEY);
  if (!raw) return null;
  if (typeof raw == "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return typeof raw == "object" ? raw : null;
}
__name(biliReadPendingLogin, "biliReadPendingLogin");
function biliCookiesFromUrl(rawUrl) {
  try {
    let query = String(rawUrl || "").split("#")[0].split("?")[1] || "", out = [];
    for (let part of query.split("&")) {
      if (!part) continue;
      let index = part.indexOf("="), key = decodeURIComponent(index >= 0 ? part.slice(0, index) : part), value = index >= 0 ? part.slice(index + 1) : "";
      // Cookie 值保留原始 URL 编码（SESSDATA 里的 %2C 不能解码）
      if (/^(SESSDATA|bili_jct|DedeUserID|DedeUserID__ckMd5|sid|buvid3)$/.test(key) && value)
        out.push(key + "=" + value);
    }
    return out.join("; ");
  } catch {
    return "";
  }
}
__name(biliCookiesFromUrl, "biliCookiesFromUrl");
function biliAuthHeaders(cookie) {
  let headers = {
    "User-Agent": BILIBILI_WEB_UA,
    "Referer": BILIBILI_WEB_REFERER
  };
  return cookie && (headers.Cookie = cookie), headers;
}
__name(biliAuthHeaders, "biliAuthHeaders");
async function biliNavInfo(cookie) {
  try {
    let res = await httpGet("https://api.bilibili.com/x/web-interface/nav", {
      headers: biliAuthHeaders(cookie)
    }), data = biliParseJson(res && res.data);
    return data && data.data && typeof data.data == "object" ? data.data : {};
  } catch {
    return {};
  }
}
__name(biliNavInfo, "biliNavInfo");
async function biliFetchQr() {
  let res = await httpGet("https://passport.bilibili.com/x/passport-login/web/qrcode/generate", {
    headers: {
      "User-Agent": BILIBILI_WEB_UA,
      "Referer": BILIBILI_WEB_REFERER
    }
  }), body = biliParseJson(res && res.data), data = body && body.data;
  if (!body || body.code !== 0 || !data || !data.qrcode_key || !data.url)
    throw new Error("获取B站登录二维码失败：" + (body && (body.message || body.code) || "接口返回异常"));
  return {
    qrcodeKey: data.qrcode_key,
    qrUrl: data.url,
    expireAt: Date.now() + 18e4,
    cookies: biliMergeCookies(biliHeaderOf(res, "set-cookie"))
  };
}
__name(biliFetchQr, "biliFetchQr");
async function biliCheckQr() {
  let pending = biliReadPendingLogin();
  if (!pending || !pending.qrcodeKey) return { status: "none" };
  if (pending.expireAt && Date.now() > pending.expireAt) return { status: "expired" };
  let res = await httpGet("https://passport.bilibili.com/x/passport-login/web/qrcode/poll?qrcode_key=" + encodeURIComponent(pending.qrcodeKey), {
    headers: biliAuthHeaders(biliMergeCookies(pending.cookies))
  }), body = biliParseJson(res && res.data), data = body && body.data;
  if (!body || body.code !== 0 || !data)
    throw new Error("检查B站扫码状态返回异常");
  let code = Number(data.code);
  if (code === 0) {
    let merged = biliMergeCookies(pending.cookies, biliHeaderOf(res, "set-cookie"), biliCookiesFromUrl(data.url)), hasSession = /(?:^|;\s*)SESSDATA=/.test(merged);
    if (hasSession) {
      Widget.storage.set(BILI_LOGIN_COOKIE_KEY, merged), Widget.storage.remove(BILI_LOGIN_PENDING_KEY);
      return { status: "success", cookie: merged };
    }
    return { status: "confirmed_no_cookie" };
  }
  if (code === 86090) return { status: "scanned" };
  if (code === 86038) return { status: "expired" };
  return { status: "waiting" };
}
__name(biliCheckQr, "biliCheckQr");
async function openBilibiliLogin() {
  let qr = await biliFetchQr();
  Widget.storage.set(BILI_LOGIN_PENDING_KEY, JSON.stringify(qr));
  let qrPage = "https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=" + encodeURIComponent(qr.qrUrl);
  await Widget.openWebView({ url: qrPage, title: "B站扫码登录" });
  let state = null;
  try {
    state = await biliCheckQr();
  } catch (error) {
  }
  if (state && state.status === "success")
    return { globalParams: { bilibiliCookie: state.cookie }, refresh: true, message: "登录成功，已自动保存B站 Cookie" };
  if (state && state.status === "scanned")
    return { message: "已扫码，请在B站 App 里点确认，然后点「检查B站登录状态」" };
  if (state && state.status === "expired") {
    Widget.storage.remove(BILI_LOGIN_PENDING_KEY);
    return { message: "二维码已过期，请重新点「登录B站」" };
  }
  return { message: "用B站 App 扫码并确认后，点「检查B站登录状态」" };
}
__name(openBilibiliLogin, "openBilibiliLogin");
async function checkBilibiliLogin(params) {
  let state = null;
  try {
    state = await biliCheckQr();
  } catch (error) {
    let msg = "检查扫码状态失败：" + (error && error.message || error);
    await Widget.alert("登录状态", msg);
    return { message: msg };
  }
  if (state.status === "success") {
    await Widget.alert("登录状态", "登录成功，B站 Cookie 已保存");
    return { globalParams: { bilibiliCookie: state.cookie }, refresh: true, message: "登录成功，B站 Cookie 已保存" };
  }
  if (state.status === "scanned") {
    await Widget.alert("登录状态", "已扫码，请在B站 App 里点确认登录，然后再检查一次");
    return { message: "已扫码，等待手机确认" };
  }
  if (state.status === "expired") {
    Widget.storage.remove(BILI_LOGIN_PENDING_KEY);
    await Widget.alert("登录状态", "二维码已过期，请重新点「登录B站」");
    return { message: "二维码已过期" };
  }
  if (state.status === "confirmed_no_cookie") {
    Widget.storage.remove(BILI_LOGIN_PENDING_KEY);
    await Widget.alert("登录状态", "B站已确认登录，但模块没有拿到 SESSDATA，请重新扫码或手动粘贴完整 Cookie");
    return { message: "未拿到 SESSDATA" };
  }
  if (state.status === "waiting") {
    await Widget.alert("登录状态", "还没有扫码确认，请先点「登录B站」用B站 App 扫码");
    return { message: "等待扫码" };
  }
  let cookie = biliCookieOf(params || {});
  if (cookie) {
    let info = await biliNavInfo(cookie);
    if (info.isLogin) {
      Widget.storage.set(BILI_LOGIN_COOKIE_KEY, cookie);
      let name = info.uname ? "：" + info.uname : "";
      await Widget.alert("登录状态", "当前已登录B站" + name);
      return { message: "已登录B站" + name };
    }
    await Widget.alert("登录状态", "当前 B站 Cookie 无效或已过期，请重新点「登录B站」扫码");
    return { message: "B站 Cookie 已失效" };
  }
  await Widget.alert("登录状态", "还没有登录B站，请先点「登录B站」扫码");
  return { message: "未登录" };
}
__name(checkBilibiliLogin, "checkBilibiliLogin");
async function logoutBilibili() {
  Widget.storage.remove(BILI_LOGIN_COOKIE_KEY), Widget.storage.remove(BILI_LOGIN_PENDING_KEY);
  return { globalParams: { bilibiliCookie: "" }, refresh: true, message: "已退出B站登录" };
}
__name(logoutBilibili, "logoutBilibili");

function isLocalMovieType(type) {
  return /电影|movie|剧场版/i.test(String(type || ""));
}
__name(isLocalMovieType, "isLocalMovieType");
function normalizeMovieTitleForAuto(text) {
  return normalizeMatchText(String(text || "").replace(/[（(]\s*(?:19|20)\d{2}\s*[）)]/g, "").replace(/\b(?:19|20)\d{2}\b/g, ""));
}
__name(normalizeMovieTitleForAuto, "normalizeMovieTitleForAuto");
function getLocalSearchCandidateTitles(anime, metaCache) {
  let titles = [], seen = /* @__PURE__ */ new Set(), add = /* @__PURE__ */ __name((value) => {
    if (typeof value != "string") return;
    let text = value.trim();
    if (!text || seen.has(text)) return;
    seen.add(text), titles.push(text);
  }, "add");
  add(anime && anime._searchTitle);
  let meta = anime && metaCache && metaCache[anime.animeId];
  if (meta && meta.raw && typeof meta.raw == "object") {
    try {
      add(getRawTitle(meta.s, meta.raw));
    } catch {
    }
    if (Array.isArray(meta.raw.aliases))
      meta.raw.aliases.forEach(add);
  }
  if (anime && Array.isArray(anime._searchAliases))
    anime._searchAliases.forEach(add);
  if (titles.length === 0) {
    let fallback = cleanTitleDecorationsForLocalMatch(String(anime && anime.animeTitle || "").replace(/\s+·\s+[^·]+$/, "").trim());
    add(fallback);
  }
  return titles;
}
__name(getLocalSearchCandidateTitles, "getLocalSearchCandidateTitles");
function getLocalTargetEpisode(params, queryInfo) {
  let episode = Number.parseInt(String((params && params.episode) ?? "").trim(), 10);
  if (Number.isFinite(episode) && episode > 0) return episode;
  let arcEpisode = Number.parseInt(String(queryInfo && queryInfo.arcEpisode != null ? queryInfo.arcEpisode : ""), 10);
  if (Number.isFinite(arcEpisode) && arcEpisode > 0) return arcEpisode;
  return String(params && params.type || "").toLowerCase() === "movie" ? 1 : null;
}
__name(getLocalTargetEpisode, "getLocalTargetEpisode");
function isLocalArcCandidateMatch(baseNorm, queryInfo) {
  let arcNorm = queryInfo && queryInfo.arcNorm;
  if (!arcNorm || arcNorm.length < 2) return false;
  if (baseNorm === arcNorm || queryInfo.combinedNorm && baseNorm === queryInfo.combinedNorm) return true;
  return arcNorm.length >= 3 && baseNorm.includes(arcNorm);
}
__name(isLocalArcCandidateMatch, "isLocalArcCandidateMatch");
function scoreLocalAutoCandidate(anime, index, params, queryInfo, metaCache, movieKey) {
  if (!anime || !anime.animeId || !queryInfo || !queryInfo.baseNorm) return null;
  let paramsType = String(params && params.type || "").toLowerCase(), candidateType = String(anime._searchType || anime.type || ""), matched = null, matchedPriority = -1;
  for (let title of getLocalSearchCandidateTitles(anime, metaCache)) {
    let parsed = getTitleSeasonMeta(title);
    if (!parsed) continue;
    let exactBase = parsed.baseNorm === queryInfo.baseNorm, arcHit = paramsType !== "movie" && isLocalArcCandidateMatch(parsed.baseNorm, queryInfo), extendedTitleHit = paramsType !== "movie" && exactBase && !!(queryInfo.seriesNorm && queryInfo.baseNorm !== queryInfo.seriesNorm), specificHit = arcHit || extendedTitleHit;
    if (paramsType === "movie") {
      if (!movieKey || normalizeMovieTitleForAuto(cleanTitleDecorationsForLocalMatch(title)) !== movieKey) continue;
    } else if (!specificHit && !exactBase) continue;
    let season = parsed.season === null || parsed.season === void 0 ? 1 : parsed.season;
    if (!specificHit && queryInfo.season !== null && queryInfo.season !== void 0 && season !== queryInfo.season) continue;
    let priority = (arcHit ? 4 : extendedTitleHit ? 3 : 0) + (parsed.baseNorm === (queryInfo.combinedNorm || queryInfo.baseNorm) ? 2 : 1);
    if (priority > matchedPriority)
      matched = { parsed, arcHit: specificHit, season }, matchedPriority = priority;
  }
  if (!matched) return null;
  let score = 100, movie = isLocalMovieType(candidateType), episodeCount = Number(anime.episodeCount), requestedEpisode = Number(params && params.episode);
  if (matched.arcHit) score += 30;
  if (paramsType === "movie") {
    if (!movie && Number.isFinite(episodeCount) && episodeCount > 1) return null;
    score += movie ? 15 : -5;
  } else if (paramsType === "tv") {
    if (movie) score -= 10;
    else score += 3;
  }
  if (!matched.arcHit && Number.isFinite(requestedEpisode) && requestedEpisode > 0 && Number.isFinite(episodeCount) && episodeCount > 0 && episodeCount < requestedEpisode)
    return null;
  let sourceRank = Object.keys(SOURCE_DEFS).indexOf(anime.source);
  sourceRank < 0 && (sourceRank = 50 + index);
  return {
    anime,
    index,
    score,
    baseNorm: matched.parsed.baseNorm,
    matchedByArc: matched.arcHit,
    seasonKey: matched.season,
    year: String(anime._searchYear || anime.year || "").trim(),
    typeGroup: movie ? "movie" : "tv",
    sourceRank
  };
}
__name(scoreLocalAutoCandidate, "scoreLocalAutoCandidate");
function resolveLocalAutoMatch(animes, params, queryInfo, metaCache) {
  let scored = [], movieKey = normalizeMovieTitleForAuto(params && (params.title || params.seriesName || params.keyword) || "");
  for (let index = 0; index < animes.length; index++) {
    let item = scoreLocalAutoCandidate(animes[index], index, params, queryInfo, metaCache, movieKey);
    item && scored.push(item);
  }
  if (scored.length === 0) return null;
  scored.sort((a, b) => b.score - a.score || a.sourceRank - b.sourceRank || a.index - b.index);
  let top = scored[0], tied = scored.filter((item) => item.score === top.score), equivalent = /* @__PURE__ */ __name((a, b) => a.baseNorm === b.baseNorm && a.seasonKey === b.seasonKey && a.typeGroup === b.typeGroup && (a.typeGroup === "movie" || !a.year || !b.year || a.year === b.year), "equivalent");
  if (!tied.every((item) => item === top || equivalent(item, top))) return null;
  return {
    best: top,
    targetEpisode: getLocalTargetEpisode(params, queryInfo),
    arcMatched: !!top.matchedByArc,
    arcEpisode: queryInfo.arcEpisode || null,
    season: top.matchedByArc ? null : queryInfo.season
  };
}
__name(resolveLocalAutoMatch, "resolveLocalAutoMatch");
function buildLocalMatchedEpisode(anime, queryInfo, targetEpisode, altEpisode) {
  if (!anime || !anime.animeId || !(targetEpisode > 0)) return null;
  let token = encodeToken(AUTO_EPISODE_PREFIX, {
    a: anime.animeId,
    s: anime.source,
    se: queryInfo && queryInfo.season !== null && queryInfo.season !== void 0 ? queryInfo.season : null,
    ep: targetEpisode,
    alt: altEpisode > 0 && altEpisode !== targetEpisode ? altEpisode : null,
    arc: queryInfo && queryInfo.arcNorm || ""
  });
  return {
    episodeId: token,
    episodeTitle: `第${targetEpisode}集`,
    episodeNumber: String(targetEpisode)
  };
}
__name(buildLocalMatchedEpisode, "buildLocalMatchedEpisode");
function findEpisodeByNumber(list, number) {
  return number > 0 ? list.find((episode) => episode && /^\d+$/.test(String(episode.episodeNumber || "")) && Number(episode.episodeNumber) === number) || null : null;
}
__name(findEpisodeByNumber, "findEpisodeByNumber");
function findEpisodeByArcTitle(list, queryInfo, localEpisode) {
  let arcNorm = queryInfo && queryInfo.arcNorm;
  if (!arcNorm || arcNorm.length < 2) return null;
  if (localEpisode <= 0)
    return list.find((episode) => episode && episode.episodeId && normalizeMatchText(episode.episodeTitle).includes(arcNorm)) || null;
  let padded = String(localEpisode).padStart(2, "0");
  return list.find((episode) => {
    if (!episode || !episode.episodeId) return false;
    let titleNorm = normalizeMatchText(episode.episodeTitle);
    return titleNorm.includes(arcNorm) && (titleNorm.includes(padded) || titleNorm.includes(String(localEpisode)));
  }) || null;
}
__name(findEpisodeByArcTitle, "findEpisodeByArcTitle");
async function findLocalMatchedEpisode(anime, queryInfo, params, targetEpisode, altEpisode) {
  if (!anime || !anime.animeId || !(targetEpisode > 0)) return null;
  try {
    let episodes = await getDetailById({
      ...(params || {}),
      animeId: anime.animeId,
      season: queryInfo && queryInfo.season !== null && queryInfo.season !== void 0 ? queryInfo.season : ""
    }), list = Array.isArray(episodes) ? episodes : [], target = findEpisodeByNumber(list, targetEpisode) || findEpisodeByNumber(list, altEpisode) || findEpisodeByArcTitle(list, queryInfo, altEpisode || targetEpisode);
    if (target && target.episodeId)
      return {
        episodeId: target.episodeId,
        episodeTitle: target.episodeTitle || `第${target.episodeNumber || targetEpisode}集`,
        episodeNumber: String(target.episodeNumber || targetEpisode)
      };
  } catch (error) {
    console.log(`[直连弹幕] 自动匹配预取分集失败: ${error && (error.message || error)}`);
  }
  return null;
}
__name(findLocalMatchedEpisode, "findLocalMatchedEpisode");
async function resolveAutoEpisodeCommentId(commentId, params) {
  if (typeof commentId != "string" || !commentId.startsWith(AUTO_EPISODE_PREFIX)) return commentId;
  let cached = MEM_AUTO_IDS.get(commentId);
  if (cached) return cached;
  let token = decodeToken(AUTO_EPISODE_PREFIX, commentId);
  if (!token || !token.a) throw new Error("无效的自动匹配分集 ID");
  let targetEpisode = Number.parseInt(String(token.ep), 10), altEpisode = Number.parseInt(String(token.alt), 10), episodes = await getDetailById({
    ...(params || {}),
    animeId: token.a,
    season: token.se !== null && token.se !== void 0 ? token.se : ""
  }), list = Array.isArray(episodes) ? episodes : [], target = null;
  target = targetEpisode > 0 ? findEpisodeByNumber(list, targetEpisode) : null;
  !target && altEpisode > 0 && (target = findEpisodeByNumber(list, altEpisode));
  !target && token.arc && (target = findEpisodeByArcTitle(list, { arcNorm: token.arc }, altEpisode || targetEpisode));
  !target && !(targetEpisode > 0) && !(altEpisode > 0) && (target = findEpisodeByNumber(list, Number(list.find((episode) => episode && /^\d+$/.test(String(episode.episodeNumber || "")) && Number(episode.episodeNumber) > 0)?.episodeNumber)) || list[0] || null);
  if (!target || !target.episodeId) throw new Error(`未找到自动匹配的第${targetEpisode > 0 ? targetEpisode : altEpisode > 0 ? altEpisode : 1}集`);
  let resolved = target.episodeId;
  MEM_AUTO_IDS.set(commentId, resolved);
  if (MEM_AUTO_IDS.size > 32) {
    let oldest = Array.from(MEM_AUTO_IDS.keys())[0];
    oldest !== commentId && MEM_AUTO_IDS.delete(oldest);
  }
  return resolved;
}
__name(resolveAutoEpisodeCommentId, "resolveAutoEpisodeCommentId");

async function searchDanmu(params) {
  applyBilibiliCookie(params);
  let query = String(params && (params.title || params.seriesName || params.keyword) || "").trim();
  if (!query) return { animes: [] };
  let queryMeta = buildSearchQueryMeta(query, params && params.season), localQueryMeta = buildLocalMatchQueryMeta(queryMeta, params || {}, query), queryKey = `${normalizeMatchText(query) || query.toLowerCase()}|s${queryMeta.season === null ? "any" : queryMeta.season}`, enabledBuiltinSources = getEnabledBuiltinSourceKeys(params), extraServers = isExtraServerEnabled(params && params.serverEnabled) ? getExtraServers(params && params.server) : [], sourceCache = await loadTtlCache(SEARCH_CACHE_KEY, MAX_SEARCH_CACHE, SEARCH_CACHE_TTL_MS), freshEntries = {}, builtinPromise = searchBuiltinInternal(query, { queryKey, sourceCache, season: queryMeta.season, sourceKeys: enabledBuiltinSources }).catch((error) => (console.log(`[直连弹幕] 内置源搜索失败: ${error && (error.message || error)}`), { animes: [], metaMap: {}, freshSources: {} })), extraPromises = extraServers.map(async (source) => {
    let cacheKey = getExtraSourceSearchCacheKey(queryKey, source), cachedEntry = sourceCache[cacheKey];
    if (hasCachedSearchAnimes(cachedEntry)) return cachedEntry.value.animes;
    let group = await searchExtraServer(source, query);
    return group.length > 0 && (freshEntries[cacheKey] = { animes: group, metaMap: {} }), group;
  }), [builtinResult, ...extraGroups] = await Promise.all([builtinPromise, ...extraPromises]), freshSources = builtinResult.freshSources || {};
  for (let sourceKey of Object.keys(freshSources))
    freshEntries[getBuiltinSourceSearchCacheKey(queryKey, sourceKey)] = freshSources[sourceKey];
  if (Object.keys(freshEntries).length > 0) {
    let now = Date.now();
    for (let entryKey of Object.keys(freshEntries))
      sourceCache[entryKey] = { ts: now, value: freshEntries[entryKey] };
    pruneTtlCache(sourceCache, MAX_SEARCH_CACHE, SEARCH_CACHE_TTL_MS), await saveTtlCache(SEARCH_CACHE_KEY, sourceCache);
  }
  let metaCache = await loadMetaMap(), metaChanged = false;
  for (let [animeId, meta] of Object.entries(builtinResult.metaMap || {}))
    metaCache[animeId] || (metaCache[animeId] = meta, metaChanged = true);
  metaChanged && await saveMetaMap(metaCache);
  let all = [...builtinResult.animes || []];
  for (let group of extraGroups) all.push(...group);
  let sorted = all.map((anime, index) => ({ anime, index })).sort((a, b) => (b.anime._score || 0) - (a.anime._score || 0) || a.index - b.index).map((item) => item.anime), visible = filterAnimes(sorted, params && params.searchBlockKeywords), localMatch = resolveLocalAutoMatch(visible, params || {}, localQueryMeta, metaCache), hostTakesHint = String(params && params.rexDanmuMatchHint || "") === "1", matchedEpisode = null;
  if (localMatch && localMatch.best) {
    let best = localMatch.best.anime;
    if (hostTakesHint && localMatch.targetEpisode > 0) {
      let matchMeta = { ...localQueryMeta, season: localMatch.season }, altEpisode = localMatch.arcMatched && localMatch.arcEpisode > 0 && localMatch.arcEpisode !== localMatch.targetEpisode ? localMatch.arcEpisode : null;
      matchedEpisode = await findLocalMatchedEpisode(best, matchMeta, params || {}, localMatch.targetEpisode, altEpisode) || buildLocalMatchedEpisode(best, matchMeta, localMatch.targetEpisode, altEpisode);
      visible = [best, ...visible.filter((item) => item !== best)];
      console.log(`[直连弹幕] 本地自动匹配命中: ${best.animeTitle}${localMatch.arcMatched ? "（篇名命中）" : ""}`);
    } else {
      visible = [best];
      console.log(`[直连弹幕] 本地自动匹配命中并单条返回: ${best.animeTitle}${localMatch.arcMatched ? "（篇名命中）" : ""}`);
    }
  }
  let ordered = visible.map((item) => {
    let { _score, _searchTitle, _searchType, _searchYear, _searchAliases, ...anime } = item;
    return matchedEpisode && item === visible[0] ? { ...anime, matchedEpisode } : anime;
  });
  return { animes: ordered };
}
__name(searchDanmu, "searchDanmu");
async function getDetailById(params) {
  applyBilibiliCookie(params);
  let animeId = params && params.animeId;
  if (!animeId) throw new Error("缺少 animeId");
  let rawSeason = params && params.season, parsedSeason = rawSeason === void 0 || rawSeason === null || String(rawSeason).trim() === "" ? null : Number.parseInt(String(rawSeason), 10);
  parsedSeason !== null && !Number.isFinite(parsedSeason) && (parsedSeason = null);
  let cacheKey = parsedSeason === null ? animeId : `${animeId}|s${parsedSeason}`, cachedEpisodes = await getDetailCache(cacheKey);
  if (cachedEpisodes) return cachedEpisodes;
  let episodes;
  return isCustomAnimeId(animeId) ? episodes = await getCustomDetail(animeId) : episodes = await getBuiltinDetail(animeId, params || {}), await putDetailCache(cacheKey, episodes), episodes;
}
__name(getDetailById, "getDetailById");
async function getCommentsById(params) {
  applyBilibiliCookie(params);
  let commentId = params && params.commentId;
  if (commentId == null || commentId === "")
    throw new Error("缺少 commentId");
  commentId = await resolveAutoEpisodeCommentId(commentId, params || {});
  let state = await ensureEpisodeState(commentId, params || {});
  if (state.wholeResponse) {
    let mergedWhole = mergeDuplicateMessages(state.whole || []), processed = processDanmuComments(mergedWhole, {
      convertMode: params && params.convertMode,
      blockKeywords: params && params.blockKeywords,
      colorMode: params && params.colorMode,
      maxCount: params && params.maxCount,
      applyLimit: true
    });
    return {
      ...state.wholeResponse,
      comments: appendLikeBadges(processed)
    };
  }
  return state.directory;
}
__name(getCommentsById, "getCommentsById");
async function getCommentsWithSegmentTime(params) {
  applyBilibiliCookie(params);
  let commentId = params && (params.commentId ?? params.episodeId);
  if (commentId == null || commentId === "")
    throw new Error("缺少 commentId");
  commentId = await resolveAutoEpisodeCommentId(commentId, params || {});
  let segmentTime = Math.max(0, Number(params && params.segmentTime) || 0), start = Math.floor(segmentTime / 30) * 30, end = start + 30, state = await ensureEpisodeState(commentId, params || {}), ownSource = isCustomEpisodeId(commentId), collected = [];
  if (state.custom || ownSource || !state.directory)
    collected = state.custom ? Array.isArray(state.ownComments) ? state.ownComments : [] : Array.isArray(state.ownComments) ? state.ownComments : state.whole && Array.isArray(state.whole.comments) ? state.whole.comments : [];
  else {
    let fetchChunks = /* @__PURE__ */ __name(async (currentState) => {
      let segments = getSegmentsForRange(currentState, start, end), groups = await Promise.all(segments.map((segment) => fetchBuiltinChunk(currentState, segment))), out = [];
      for (let group of groups)
        Array.isArray(group) && out.push(...group);
      return out;
    }, "fetchChunks");
    try {
      collected = await fetchChunks(state);
    } catch (error) {
      if (!(typeof commentId == "string" && commentId.startsWith(BUILTIN_EPISODE_PREFIX)))
        throw error;
      console.log(`[直连弹幕] 分片 ${start}-${end} 获取失败: ${error && (error.message || error)}`), MEM_STATES.delete(String(commentId)), await removeDirectoryCache(commentId);
      let message = String(error && error.message || error || "");
      if (!(!!(error && error.refreshDirectory) || /HTTP (401|403|404|410)|token|过期|失效/i.test(message))) throw error;
      console.log(`[直连弹幕] 分集目录可能过期，刷新后重试分片 ${start}-${end}`), state = await prepareBuiltinEpisode(commentId, params || {}, true), MEM_STATES.set(String(commentId), state), collected = await fetchChunks(state);
    }
  }
  let bucketRaw = [], seen = /* @__PURE__ */ new Set();
  for (let comment of collected || []) {
    if (!comment || typeof comment != "object" || typeof comment.p != "string") continue;
    let time = getCommentTime(comment);
    if (!Number.isFinite(time) || time < start || time >= end) continue;
    let message = typeof comment.m == "string" ? comment.m : String(comment.m ?? "");
    if (!message) continue;
    let dedupeKey = `${comment.cid ?? ""}|${comment.p}|${message}`;
    seen.has(dedupeKey) || (seen.add(dedupeKey), bucketRaw.push(comment));
  }
  let merged = mergeDuplicateMessages(bucketRaw, () => 0), maxCount = Math.max(0, Number.parseInt(String(params && params.maxCount || "0"), 10) || 0), selected = merged;
  if (maxCount > 0 && merged.length > 0) {
    let segments = state.directory && state.directory.segmentList || [], duration = Number(state.directory && state.directory.duration) || 0;
    duration <= 0 && segments.length && (duration = segments.reduce((max2, seg) => Math.max(max2, Number(seg.segment_end) || 0), 0)), duration <= 0 && (duration = Number(state.wholeResponse && state.wholeResponse.duration) || 1800);
    let totalWindows = Math.max(1, Math.ceil(duration / 30)), estimatedTotal = merged.length * totalWindows, keepRatio = Math.min(1, maxCount / Math.max(1, estimatedTotal));
    keepRatio < 1 && (selected = merged.filter((comment) => {
      let key = `${comment.cid ?? ""}|${comment.p}|${comment.m}`, hash = 2166136261;
      for (let i2 = 0; i2 < key.length; i2 += 1)
        hash ^= key.charCodeAt(i2), hash = Math.imul(hash, 16777619);
      return (hash >>> 0) / 4294967296 < keepRatio;
    }));
  }
  let processed = processDanmuComments(selected, {
    convertMode: params && params.convertMode,
    blockKeywords: params && params.blockKeywords,
    colorMode: params && params.colorMode,
    maxCount: "0",
    applyLimit: false
  }), withLikes = appendLikeBadges(processed);
  return { count: withLikes.length, comments: withLikes };
}
__name(getCommentsWithSegmentTime, "getCommentsWithSegmentTime");
Object.assign(globalThis, { searchDanmu, getDetailById, getCommentsById, getCommentsWithSegmentTime });
