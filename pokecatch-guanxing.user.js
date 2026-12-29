// ==UserScript==
// @name         电电的龙
// @namespace    local.pokecatch.guanxing
// @version      3.71
// @updateURL    https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js
// @downloadURL  https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js
// @description  Mega 石条件与预计次数、地下探险方案与战利品预览、野生闪光预测、刺刺耳皮丘预测、蛋闪预测、彩虹方块糖果预测、当日团体战读取、团战配队与战斗模拟、糖果工厂队伍优化、宝可方块首领模拟
// @match        https://pokecatch-online.app/*
// @match        https://*.pokecatch-online.app/*
// @match        https://pokecatch-online.pages.dev/*
// @match        https://*.pokecatch-online.pages.dev/*
// @match        https://pokecatch-online.netlify.app/*
// @match        https://*.pokecatch-online.netlify.app/*
// @run-at       document-start
// @inject-into auto
// @noframes
// @grant        none
// ==/UserScript==
/* 3.62 把 @inject-into 从 page 改回 auto：iOS Userscripts 的 page 模式是把脚本当页面脚本插进去，而本站 CSP 的 script-src 只有 self/白名单/几个 sha256，没有 unsafe-inline 与 blob:，注入会被 "Refused to execute a script" 整段挡掉（表现为图标和面板一起消失，连文字兜底入口都不会出现，因为那些代码根本没跑）。auto 的语义是先试 page、被 CSP 拒时自动退回 content 世界，Userscripts 官方 FAQ 给的解法也正是 auto / content。*/
/* 3.60 只跳过脚本自建的桥接帧（同源 /boot.js、/favicon.ico）：X浏览器 5.7 重构脚本框架后会把脚本注入子框架，
   若在桥接帧里再跑一遍会重复建图标、层层建帧把页面拖垮。这里只按帧身份跳过，不做「非顶层一律不跑」，
   以免个别浏览器把脚本放进子框架时把功能整个误杀 */
if (function () {
try { if (window.top === window.self) return false; } catch (e) { return false; }
try { return /^pclt-bridge-frame$/.test(String(window.name || '')) || /\/(boot|index)\.js$|\/favicon\.ico$/i.test(location.pathname || ''); } catch (e) { return false; }
}()) throw new Error('pclt-bridge-frame-skip');
/* 3.60 统一严格校验：游戏接口只在 __seal() 那一次冻结里出现，抓到「半成品」会被永久占坑，
   之后所有依赖 statsOf / FORMS 的功能静默变空（这正是部分 iOS 用户「面板有、数据空」的形态）。
   所以判定不只看属性存在，还要看能用：四项特征至少中两项。所有捕获通道共用这一个判定，
   并且用特征评分而不是硬要求，避免游戏改名把正常接口误杀 */
(function () {
'use strict';
try {
  if (window.__pcltStrict) return;
  window.__pcltStrict = function (o) {
    try {
      if (!o || typeof o !== 'object' || !o.Adventure || !o.Game || !o.POKEDEX) return false;
      var s = 0;
      try { if (o.CONFIG && o.CONFIG.SAVE_KEY) s++; } catch (e) { }
      try { if (o.FORMS && typeof o.FORMS.isForm === 'function') s++; } catch (e) { }
      try { if (typeof o.Game.statsOf === 'function' || o.Game.S) s++; } catch (e) { }
      try { if (o.Game.S && o.Game.S.trainer) s++; } catch (e) { }
      try { window.__pcltApiScore = s; } catch (e) { }
      return s >= 2;
    } catch (e) { return false; }
  };
  window.__pcltStrictV = 1;
} catch (e) { }
try {
  window.__pcltSetApi = function (o, src) {
    try {
      if (window.__pcAPI) return false;
      if (!window.__pcltStrict(o)) return false;
      try { var wt0 = o.WorldTrade; if (wt0 && typeof wt0.delayMin !== 'function') return false; } catch (e9) { return false; }
      window.__pcAPI = o;
      try { window.__pcltApiSrc = src || 'page'; } catch (e0) { }
      try { window.__pcltApiLive = true; } catch (e1) { }
      try { if (typeof document !== 'undefined' && document.dispatchEvent) document.dispatchEvent(new CustomEvent('pclt-api-captured-v1', { detail: o, bubbles: true })); } catch (e2) { }
      return true;
    } catch (e) { return false; }
  };
} catch (e) { }
})();
(function(){
'use strict';
try{
 if(window.__pcAPI||window.__pcltEarlyApiHook)return;
 var originalFreeze=Object.freeze;
 if(typeof originalFreeze!=='function'||originalFreeze.__pcltEarlyApiHook)return;
 var wrappedFreeze=function(o){
  try{if(o&&typeof o==='object'){try{window.__pcltFreezeSeen=(window.__pcltFreezeSeen||0)+1}catch(e2){}if(o.Adventure&&o.Game&&o.POKEDEX&&!window.__pcAPI)window.__pcltSetApi(o,'page');}}catch(e){}
  return originalFreeze.apply(Object,arguments);
 };
 try{wrappedFreeze.__pcltEarlyApiHook=true;}catch(e){}
 Object.freeze=wrappedFreeze;
 window.__pcltEarlyApiHook=wrappedFreeze;
}catch(e){}
})();
(function(){
'use strict';
try{
 if(window.__pcltPageBridgeInstalled)return;
 window.__pcltPageBridgeInstalled=true;
 var EV='pclt-api-captured-v1';
 try{document.addEventListener(EV,function(ev){try{if(!window.__pcAPI&&ev&&ev.detail)window.__pcltSetApi(ev.detail,'page-iframe');}catch(e){}});}catch(e){}
 function pcltPageApiHook(){
  try{
   function ok(o){try{return window.__pcltStrict(o)}catch(e){return !!(o&&typeof o==='object'&&o.Adventure&&o.Game&&o.POKEDEX)}}
   if(ok(window.__pcAPI)){try{document.dispatchEvent(new CustomEvent(EV,{detail:window.__pcAPI,bubbles:true}));}catch(e){} return;}
   var orig=Object.freeze;
   if(typeof orig!=='function'||orig.__pcltPageHook||orig.__pcltHookV2||orig.__pcltEarlyApiHook)return;
   var wrapped=function(o){
    try{if(!window.__pcAPI){if(window.__pcltSetApi)window.__pcltSetApi(o,'page');else if(ok(o)){window.__pcAPI=o;try{document.dispatchEvent(new CustomEvent(EV,{detail:o,bubbles:true}));}catch(e0){}}}}catch(e){}
    return orig.apply(this,arguments);
   };
   try{wrapped.__pcltPageHook=true;}catch(e){}
   Object.freeze=wrapped;
  }catch(e){}
 }
 var code='('+pcltPageApiHook.toString()+')();';
 function tryInject(){
  try{var host=document.head||document.documentElement;if(!host)return false;var sc=document.createElement('script');sc.textContent=code;host.appendChild(sc);if(sc.parentNode)sc.parentNode.removeChild(sc);return true;}catch(e){return false;}
 }
 if(!tryInject()){
  try{var mo=new MutationObserver(function(){if(tryInject())mo.disconnect();});mo.observe(document,{childList:true,subtree:true});setTimeout(function(){tryInject();try{mo.disconnect();}catch(e){}},0);}catch(e){}
 }
}catch(e){}
})();
/* ================= 3.60 接口捕获兜底（站点 CSP / 隔离世界 / 注入过晚） =================
   游戏接口对象只在 __seal() 里被 Object.freeze 一次，且从不挂到任何全局上，
   所以「捕获 Object.freeze」是唯一拿它的办法。下面三条链路按代价从低到高补齐：
   A. 管理器特权通道：unsafeWindow 直接挂钩子；GM_addElement 注入页面世界脚本（可绕 CSP）
   B. 同源无 CSP 桥接帧：把 iframe 指到 /boot.js（该资源不带 CSP 头）再 document.write，
      在页面世界里给 top 的 Object.freeze 挂钩子，并用 CustomEvent 把对象交回本世界
   C. 无头引擎副本：抓 /boot.js 里的 app.*.js，用脚本自带的模拟引擎在本世界重建一份接口
   ================================================================================================================================== */
(function () {
'use strict';
try { if (window.top !== window.self) return; } catch (e) { return; }
try { if (window.__pcltCaptureV2) return; window.__pcltCaptureV2 = true; } catch (e) { }
var EV = 'pclt-api-captured-v1';
var SAVE_KEY = 'gachamon-save-v1';
var RANK = { headless: 1, 'page-iframe': 2, 'x-frame': 3, 'page-gm': 3, 'x-gm': 3, 'page-unsafe': 4, 'page-inline': 5, page: 5 };
var diag = { world: 'unknown', hook: 0, unsafe: 'idle', gmelem: 'idle', day: '', iframe: 'idle', engine: 'idle', engineMsg: '', source: '', seen: 0, rejected: 0, exec: '', cspMsg: '', engMs: 0, topEval: '', injectedAt: (typeof document !== 'undefined' && document.readyState) || 'unknown', ts: Date.now() };
try { window.__pcltDiag = diag; window.__pcltApiLive = true; } catch (e) { }
/* 三态：可读且有值 ✓、读了但没有 ✗、读的动作本身抛异常 ?（跨世界被拦时走 ?，绝不能算成 ✓） */
function mflag(v) { try { if (v === 'X') return '\uff1f'; return v ? '\u2713' : '\u2717'; } catch (e) { return '\uff1f'; } }
/* 逐成员探测可读性：iOS content 世界里，页面世界对象的成员可能被包装层挡住（typeof 取不到 function），
   此时 engOk 会判失败，但引擎其实建起来了——必须把这个区别打印出来，否则自测会说谎 */
function memberProbe(o) {
  var g = function (f) { try { return !!f(); } catch (e) { return 'X'; } };
  var t = function (f) { try { return typeof f(); } catch (e) { return 'X'; } };
  var tf = function (v) { return v === 'X' ? '\uff1f' : v; };
  return 'Game' + mflag(g(function () { return o && o.Game; })) +
    ' POKEDEX' + mflag(g(function () { return o && o.POKEDEX; })) +
    ' CONFIG' + mflag(g(function () { return o && o.CONFIG && o.CONFIG.SAVE_KEY; })) +
    ' statsOf:' + tf(t(function () { return o && o.Game && o.Game.statsOf; })) +
    ' FORMS:' + tf(t(function () { return o && o.FORMS && o.FORMS.isForm; })) +
    ' Adventure' + mflag(g(function () { return o && o.Adventure; }));
}
function engOk(o) { try { return !!(o && typeof o === 'object' && o.Game && (o.CONFIG || o.POKEDEX || typeof o.Game.statsOf === 'function')); } catch (e) { return false; } }
function okApi(o, source) {
  try {
    if (source === 'headless') return engOk(o);
    if (!source && diag.source === 'headless') return engOk(o);
    var live = false;
    try { live = window.__pcltStrict ? window.__pcltStrict(o) : !!(o && typeof o === 'object' && o.Adventure && o.Game && o.POKEDEX); } catch (e1) { live = false; }
    if (!live) return false;
    /* iOS content 世界里页面对象的函数成员可能被包装层挡住（typeof 取不到 function），
       这种接口不能占坑：交给本地引擎副本，副本里的函数由帧内 eval 桥调用。 */
    try { var wt = o && o.WorldTrade; if (wt && typeof wt.delayMin !== 'function') return false; } catch (e2) { return false; }
    return true;
  } catch (e) { return false; }
}
function isPartialApi(o) { try { return !!(o && typeof o === 'object' && o.Adventure && o.Game && o.POKEDEX) && !okApi(o); } catch (e) { return false; } }
function cur() { try { return window.__pcAPI; } catch (e) { return null; } }
function hasApi() { return okApi(cur()); }
var pcltSelfFire = 0;
function adopt(o, source) {
  if (!okApi(o, source)) return false;
  if (hasApi() && (RANK[source] || 0) <= (RANK[diag.source] || 0)) return false;
  try { window.__pcAPI = o; window.__pcltApiLive = source !== 'headless'; } catch (e) { return false; }
  diag.source = source;
  try { diag.score = window.__pcltApiScore; } catch (e) { }
  pcltSelfFire = 1;
  try { document.dispatchEvent(new CustomEvent(EV, { detail: o, bubbles: true })); } catch (e) { }
  pcltSelfFire = 0;
  return true;
}
try { window.__pcltAdoptApi = adopt; } catch (e) { }
try { window.__pcltHookFreeze = hookFreeze; } catch (e) { }
try {
  window.__pcltHookAlive = function () {
    try {
      var f = Object.freeze;
      if (f && (f.__pcltHookV2 || f.__pcltEarlyApiHook || f.__pcltPageHook)) return 'yes';
      return (window.__pcltFreezeSeen || 0) > 0 || diag.seen > 0 ? 'yes(in-chain)' : 'no';
    } catch (e) { return 'err'; }
  };
} catch (e) { }
var pcltHookedObjs = (typeof WeakSet === 'function') ? new WeakSet() : null;
function hookFreeze(O, source) {
  try {
    if (!O || typeof O.freeze !== 'function') return false;
    try { if (pcltHookedObjs && pcltHookedObjs.has(O)) return false; } catch (e) { }
    try { if (O.freeze.__pcltHookV2) return false; } catch (e) { }
    var orig = O.freeze;
    var wrapped = function (x) {
      try {
        diag.seen++; try { window.__pcltFreezeSeen = (window.__pcltFreezeSeen || 0) + 1; } catch (e0) { }
        if (!hasApi() && okApi(x, source)) adopt(x, source);
        else if (source !== 'headless' && isPartialApi(x)) { diag.rejected++; try { window.__pcltApiPartial = x; window.__pcltRejectSrc = source; } catch (e1) { } }
      } catch (e) { }
      return orig.apply(O, arguments);
    };
    try { wrapped.__pcltHookV2 = 1; } catch (e) { }
    try { O.freeze = wrapped; if (pcltHookedObjs) pcltHookedObjs.add(O); return true; } catch (e) { return false; }
  } catch (e) { return false; }
}
function bridgeCode() {
  return "(function(){var EV='" + EV + "';"
    + "function ok(o){try{if(!o||typeof o!=='object'||!o.Adventure||!o.Game||!o.POKEDEX)return false;var s=0;try{if(o.CONFIG&&o.CONFIG.SAVE_KEY)s++}catch(e){}try{if(o.FORMS&&typeof o.FORMS.isForm==='function')s++}catch(e){}try{if(o.Game&&(typeof o.Game.statsOf==='function'||o.Game.S))s++}catch(e){}try{if(o.Game.S&&o.Game.S.trainer)s++}catch(e){}return s>=2}catch(e){return false}}"
    + "function give(o,src){try{window.__pcltApi=o;window.__pcltApiSrc=src}catch(e){}"
    + "try{if(window.parent&&window.parent!==window&&window.parent.document)window.parent.document.dispatchEvent(new CustomEvent(EV,{detail:o,bubbles:true}))}catch(e){}"
    + "try{document.dispatchEvent(new CustomEvent(EV,{detail:o,bubbles:true}))}catch(e){}}"
    + "var d={hook:0,world:'isolated'};"
    + "try{var P=(window.parent&&window.parent.Object)?window.parent.Object:Object;var of=P.freeze;"
    + "if(of&&!of.__pcltHookV2){var w=function(x){try{if(!window.__pcltApi&&ok(x))give(x,'page')}catch(e){}return of.apply(P,arguments)};"
    + "try{w.__pcltHookV2=1}catch(e){}try{P.freeze=w;d.hook=1}catch(e){d.hook=-1}}else{d.hook=2}}catch(e){d.hook=-2}"
    + "try{if(window.parent&&window.parent.__pcltSelfMark)d.world='main'}catch(e){}"
    + "try{window.__pcltBridge=d}catch(e){}})();";
}
function tryUnsafe() {
  try {
    if (typeof unsafeWindow === 'undefined' || !unsafeWindow) { diag.unsafe = 'none'; return; }
    if (unsafeWindow === window) { diag.unsafe = 'same'; return; }
    diag.unsafe = hookFreeze(unsafeWindow.Object, 'page-unsafe') ? 'hooked' : 'fail';
  } catch (e) { diag.unsafe = 'none'; }
}
function tryGmElement() {
  try {
    if (typeof GM_addElement !== 'function') { diag.gmelem = 'none'; return; }
    GM_addElement('script', { textContent: bridgeCode() });
    diag.gmelem = 'ok';
  } catch (e) { diag.gmelem = 'fail'; }
}
var FRAME_PATHS = ['/boot.js', '/favicon.ico'];
function frameHost() { try { return document.documentElement || document.head || document.body; } catch (e) { return null; } }
function tryFrameBridge(idx, tried) {
  try {
    if (hasApi()) { diag.iframe = 'api'; return; }
    idx = idx || 0; tried = tried || {};
    if (idx >= FRAME_PATHS.length) { if (diag.iframe === 'pending' || diag.iframe === 'busy') diag.iframe = 'fail'; return; }
    var host = frameHost();
    if (!host) { setTimeout(function () { tryFrameBridge(idx, tried); }, 60); return; }
    var ifr;
    try { ifr = document.createElement('iframe'); } catch (e) { diag.iframe = 'err'; return; }
    try { ifr.name = 'pclt-bridge-frame'; } catch (e) { }
    try { ifr.setAttribute('aria-hidden', 'true'); } catch (e) { }
    ifr.style.cssText = 'position:fixed!important;left:-12345px;top:-12345px;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    diag.iframe = 'pending';
    if (tried.any !== 2) { try { ifr.src = location.origin + FRAME_PATHS[idx]; } catch (e) { } }
    tried.any = 2;
    ifr.onload = function () {
      if (tried.wrote) return;
      tried.wrote = true;
      var doc = null;
      try { doc = ifr.contentDocument; } catch (e) { }
      if (!doc) { diag.iframe = 'nodoc'; next(); return; }
      try {
        doc.open();
        doc.write('<!doctype html><meta charset="utf-8"><scr' + 'ipt>' + bridgeCode() + '</scr' + 'ipt>');
        doc.close();
        diag.iframe = 'written';
        watchFrame(ifr);
      } catch (e) { diag.iframe = 'write-fail'; next(); }
    };
    ifr.onerror = function () { if (!tried.wrote) { tried.wrote = true; diag.iframe = 'load-fail'; next(); } };
    function next() { try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (e) { } setTimeout(function () { tryFrameBridge(idx + 1, tried); }, 150); }
    setTimeout(function () { if (!tried.wrote) { tried.wrote = true; diag.iframe = 'load-fail'; next(); } }, 2600);
    try { host.appendChild(ifr); } catch (e) { next(); }
  } catch (e) { diag.iframe = 'err'; }
}
function watchFrame(ifr) {
  var n = 0;
  var id = setInterval(function () {
    try {
      if (hasApi()) { clearInterval(id); return; }
      var cw = null;
      try { cw = ifr.contentWindow; } catch (e) { }
      if (!cw) { diag.iframe = 'blocked'; clearInterval(id); return; }
      var d = null; try { d = cw.__pcltBridge; } catch (e) { }
      if (!d) { if (n > 12) { diag.iframe = 'blocked'; clearInterval(id); } return; }
      diag.iframe = 'ok';
      try { diag.world = d.world || 'unknown'; diag.hook = d.hook; } catch (e) { }
      var api = null; try { api = cw.__pcltApi; } catch (e) { }
      if (okApi(api)) { adopt(api, 'page-iframe'); diag.iframe = 'api'; clearInterval(id); return; }
      if (++n > 40) clearInterval(id);
    } catch (e) { clearInterval(id); }
  }, 500);
  try { window.__pcltBridgeStop = function () { clearInterval(id); }; } catch (e) { }
}
/* 3.68 副本日文件：糖果工厂、宝可方块首领、当日团体战的「今日」数据不在存档里，而在游戏联网拉回后写进
   localStorage 的 pokecatch.dayfile（形如 {v:1, day:"YYYY-MM-DD", candy:{day,type}, bloc:{day,boss,taste},
   raids:{...}}，日期按 Europe/Paris 日界）。而无头副本的假 localStorage 只种了存档一个键，于是 iOS
   Userscripts 这类只能拿到副本的环境里 CandyRun.today()/BlocBoss.today()/DayFile.raidDays() 永远是空——
   页面自己明明有这个键（自测不报 dayfile 缺失），副本却没拿到。游戏侧 Cloud.candy.day() 的实现是
   「DayFile.on() 就只读日文件，否则才走 RPC」，所以把同一个键种进副本即可，不需要联网也不需要登录。
   这里只种 pokecatch.dayfile：不种 pokecatch-cloud-*，免得副本误判已登录而触发上行链路。 */
function pcltDayKey() {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return ''; }
}
function pcltDayRaw() {
  var raw = ''; try { raw = localStorage.getItem('pokecatch.dayfile') || ''; } catch (e) { }
  var d = ''; try { d = String((JSON.parse(raw) || {}).day || ''); } catch (e) { }
  if (d === pcltDayKey()) return raw;
  try { var g = window.__pcltDayFetched || ''; if (g && String((JSON.parse(g) || {}).day || '') === pcltDayKey()) return g; } catch (e) { }
  return raw;
}
function pcltDaySeed() {
  var o = {};
  try { var r = pcltDayRaw(); if (r && r.length < 400000) o['pokecatch.dayfile'] = r; } catch (e) { }
  return o;
}
function pcltDayUrl(text) {
  try { var m = String(text || '').match(/DAY_FILE:\s*\{[^{}]{0,240}?URL:\s*"[^"]{6,300}"/); if (!m) return ''; var u = String(m[0].match(/URL:\s*"([^"]+)"/)[1] || ''); return /\.json$|\/$/.test(u) ? u : u + '/'; } catch (e) { return ''; }
}
/* 页面键落后或缺失时按游戏同一口径补拉当日公开对象（同一个 URL、同一个 dayKey、无凭据、只走 GET）。
   必须 await：游戏里 qt=JSON.parse(localStorage.getItem("pokecatch.dayfile")) 只在模块初始化那一刻解析
   一次，副本建好之后再往假存储补键 DayFile 也不会重读，所以补拉要赶在 buildHeadless 之前落地。
   不写回页面 localStorage，游戏自己那条记录不动。 */
function pcltDayHeal(text) {
  return new Promise(function (res) {
    var done = false;
    function fin() { if (done) return; done = true; res(); }
    try {
      var key = pcltDayKey(); if (!key) { diag.day = NOKEY; return fin(); }
      var cd = ''; try { cd = String((JSON.parse(pcltDayRaw()) || {}).day || ''); } catch (e) { }
      if (cd === key) { diag.day = 'ok'; return fin(); }
      var base = pcltDayUrl(text);
      if (!base || typeof fetch !== 'function') { diag.day = cd ? STALE : MISS; return fin(); }
      diag.day = cd ? 'stale-fetching' : 'fetching';
      var to = setTimeout(function () { diag.day = cd ? STALE : MISS; fin(); }, 2500);
      fetch(base + key + '.json', { cache: 'default' }).then(function (r) { return r && r.ok ? r.json() : null; }).then(function (j) {
        clearTimeout(to);
        var raw = ''; try { if (j && j.v === 1 && j.day === key) raw = JSON.stringify(j); } catch (e) { raw = ''; }
        if (raw && raw.length <= 400000) { try { window.__pcltDayFetched = raw; } catch (e) { } diag.day = 'fetched'; return fin(); }
        diag.day = cd ? STALE : MISS; fin();
      }, function () { clearTimeout(to); diag.day = cd ? STALE : MISS; fin(); });
    } catch (e) { diag.day = 'err'; fin(); }
  });
}
try { window.__pcltDaySeed = pcltDaySeed; window.__pcltDayKey = pcltDayKey; } catch (e) { }
var STALE = 'stale', MISS = 'missing', NOKEY = 'nokey';
var DAY_CN = { ok: '今日 ✓', fetched: '补拉今日 ✓', fetching: '补拉中…', 'stale-fetching': '落后·补拉中…', stale: '落后且补拉未成', missing: '缺失且补拉未成', nokey: '取不到日界日期', err: '异常' };
function enginePrefix() {
  var src = '';
  try { src = String(window.__pcltWorkerSrc || ''); } catch (e) { }
  if (!src || src.indexOf('function loadGame') < 0) return '';
  var cut = src.indexOf('self.onmessage');
  return cut > 200 ? src.slice(0, cut) : src;
}
function fetchBundle() {
  return fetch(location.origin + '/boot.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t0) {
    var m = String(t0).match(/app\.[0-9a-zA-Z_\-]{4,}\.js/);
    if (!m) throw new Error('no-bundle');
    return fetch(location.origin + '/bundle/' + m[0], { cache: 'no-store' }).then(function (r2) { return r2.text(); });
  });
}
function engineWin(cb) {
  try {
    if (window.__pcltEngineWin) { try { if (window.__pcltEngineWin.document) return cb(window.__pcltEngineWin); } catch (e) { } }
    var host = frameHost(); if (!host) return cb(null);
    var ifr = document.createElement('iframe');
    try { ifr.name = 'pclt-bridge-frame'; } catch (e) { }
    ifr.style.cssText = 'position:fixed!important;left:-12346px;top:-12346px;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    var fin = false;
    function give(w) { if (fin) return; fin = true; cb(w || null); }
    ifr.onload = function () {
      var w = null, d = null;
      try { w = ifr.contentWindow; d = ifr.contentDocument || (w && w.document); } catch (e) { }
      if (!w || !d) { window.__pcltEngineFrameErr = 'nodoc'; return give(null); }
      try { d.open(); d.write('<!doctype html><meta charset="utf-8"><title>pclt-engine</title>'); d.close(); } catch (e) { window.__pcltEngineFrameErr = 'write-fail'; return give(null); }
      try { window.__pcltEngineWin = ifr.contentWindow; } catch (e) { }
      give(ifr.contentWindow);
    };
    ifr.onerror = function () { window.__pcltEngineFrameErr = 'load-fail'; give(null); };
    try { ifr.src = location.origin + '/boot.js'; } catch (e) { }
    setTimeout(function () { if (!fin) { window.__pcltEngineFrameErr = 'timeout'; give(null); } }, 3000);
    try { host.appendChild(ifr); } catch (e) { give(null); }
  } catch (e) { cb(null); }
}
function buildHeadless(text, saveStr, seed) {
  var prefix = enginePrefix();
  if (!prefix) { diag.engine = 'nosrc'; return null; }
  var tail = "\nvar __r = loadGame(__src, __save, __seed); var __k = (__r.T && __r.T.CONFIG && __r.T.CONFIG.SAVE_KEY) || 'gachamon-save-v1'; var __w = { api: __r.T, reload: function (s, seed) { try { __r.saveStr = s; __r.store.set(__k, s); if (seed) { for (const k in seed) { try { __r.store.set(k, String(seed[k])); } catch (e) { } } } __r.T.Game.load(); return true; } catch (e) { return false; } } }; try { window.__pcltEngineState = __w; } catch (e00) { } return __w;";
  var code = prefix + tail;
  var topErr = '';
  try {
    var f = new Function('__src', '__save', '__seed', code);
    var r = f(text, saveStr, seed || null);
    if (r && r.api) { diag.exec = 'top'; return r; }
  } catch (e) { topErr = String((e && e.message) || e).slice(0, 96); }
  /* 顶层被站点 CSP 的 script-src 拦住时（iOS 把脚本注进页面世界、X浏览器回退路径都会这样），
     改在自建同源帧里构建：该帧的文档是我们 document.write 出来的，不带 CSP */
  return new Promise(function (res) {
    engineWin(function (w) {
      if (!w) { diag.exec = 'frame-none'; diag.engineMsg = topErr; res(null); return; }
      try {
        var FC = w.Function || w.eval('Function');
        var f2 = new FC('__src', '__save', '__seed', code);
        var r2 = f2(text, saveStr, seed || null);
        if (r2 && r2.api) {
          diag.exec = 'frame'; diag.cspMsg = topErr;
          res({
            api: r2.api,
            /* iOS content 世界里跨世界调用帧内函数成员可能被挡（typeof 取不到 / 调用抛错），
               所以帧内构建的副本统一走同源帧内执行桥（复用已经建出引擎的 iframe Function）：
               reload 与交换预演都只在帧内执行，只把字符串/JSON 结果带回主世界。 */
            reload: function (s, seed) {
              try {
                var fnR = new FC('s', 'sj', 'try{var R=window.__pcltEngineState;if(!R||!R.reload)return "false";var seed=sj?JSON.parse(sj):null;return String(R.reload(s,seed));}catch(e){return "false";}');
                return String(fnR(String(s || ''), JSON.stringify(seed || null))) === 'true';
              } catch (e) { try { return r2.reload(s, seed); } catch (e2) { return false; } }
            },
            evalJSON: function (js) {
              try {
                var fnJ = new FC('js', 'try{return JSON.stringify(eval(js));}catch(e){return JSON.stringify({__err:String((e&&e.message)||e)});}');
                var out2 = fnJ(String(js));
                return typeof out2 === 'string' ? out2 : '';
              } catch (e) { return ''; }
            }
          });
          return;
        }
        diag.exec = 'frame-empty'; diag.engineMsg = topErr; res(null);
      } catch (e2) { diag.exec = 'frame-fail'; diag.engineMsg = String((e2 && e2.message) || e2).slice(0, 96) || topErr; res(null); }
    });
  });
}

function startHeadlessSync() {
  try {
    if (window.__pcltHeadlessSync) return;
    var last = '';
    window.__pcltHeadlessSync = setInterval(function () {
      try {
        if (!window.__pcltHeadless || diag.source !== 'headless') return;
        var s = localStorage.getItem(SAVE_KEY) || '';
        if (!s || s === last) return;
        last = s;
        window.__pcltHeadless.reload(s, pcltDaySeed());
      } catch (e) { }
    }, 4000);
  } catch (e) { }
}
function tryEngine() {
  if (hasApi()) { diag.engine = 'skip'; return; }
  var saveStr = '';
  try { saveStr = localStorage.getItem(SAVE_KEY) || ''; } catch (e) { }
  if (!saveStr || saveStr.length < 40) { diag.engine = 'nosave'; return; }
  if (typeof fetch !== 'function' || typeof Promise !== 'function' || typeof localStorage === 'undefined') { diag.engine = 'nofetch'; return; }
  if (!enginePrefix()) { diag.engine = 'nosrc'; return; }
  diag.engine = 'busy';
  diag.engT0 = Date.now();
  var t0 = Date.now();
  fetchBundle().then(function (text) {
    return pcltDayHeal(text).then(function () { return buildHeadless(text, saveStr, pcltDaySeed()); });
  }).then(function (h) {
    diag.engMs = Date.now() - t0;
    if (h && h.then) return h;
    if (h && h.api && engOk(h.api)) {
      if (adopt(h.api, 'headless')) { try { window.__pcltHeadless = h; } catch (e) { } diag.engine = 'ok'; startHeadlessSync(); return null; }
      if (hasApi()) { diag.engine = 'skip'; diag.engineMsg = '构建期间活接口先到，副本未采纳'; return null; }
      diag.engine = 'reject'; diag.engineMsg = '写入后回读不通(坑位被别的写法占着)'; return null;
    }
    if (h && h.api) { diag.engine = 'reject'; diag.engineMsg = '副本成员 ' + memberProbe(h.api); return null; }
    if (h) { diag.engine = 'empty'; diag.exec = diag.exec || 'unknown'; return null; }
    /* 顶层被拦且无 CSP 帧也没产出副本：必须落到明确状态，否则自测一直显示“构建中” */
    if (diag.engine === 'busy') {
      diag.engine = (diag.exec === 'frame-none' || diag.exec === 'frame-fail') ? 'eval-fail' : 'empty';
      diag.engineMsg = (diag.engineMsg ? String(diag.engineMsg).slice(0, 40) + ' / ' : '') + '顶层与无 CSP 帧都没产出副本';
    }
    return null;
  }).then(function (h2) {
    if (h2 === null || h2 === undefined) { if (diag.engine === 'busy') { diag.engine = 'empty'; if (!diag.engineMsg) diag.engineMsg = '副本未产出'; } return; }
    if (h2 && h2.api && engOk(h2.api)) {
      if (adopt(h2.api, 'headless')) { try { window.__pcltHeadless = h2; } catch (e) { } diag.engine = 'ok'; startHeadlessSync(); return; }
      if (hasApi()) { diag.engine = 'skip'; diag.engineMsg = '构建期间活接口先到，副本未采纳'; return; }
      diag.engine = 'reject'; diag.engineMsg = '写入后回读不通(坑位被别的写法占着)'; return;
    }
    if (h2 && h2.api) { diag.engine = 'reject'; diag.engineMsg = '副本成员 ' + memberProbe(h2.api); return; }
    if (!diag.engine || diag.engine === 'busy') diag.engine = 'empty';
  }).catch(function (e) {
    diag.engMs = Date.now() - t0;
    var msg = String((e && e.message) || e || '').slice(0, 64);
    if (/Refused|CSP|unsafe-eval/i.test(msg)) { diag.engine = 'eval-fail'; diag.exec = 'blocked'; }
    else diag.engine = 'net-fail';
    diag.engineMsg = msg;
  });
}
var DAY_CN_OK = { ok: 1, fetched: 1, fetching: 1, 'stale-fetching': 1 };
var SRC_CN = { headless: '本地引擎副本', 'page-iframe': '桥接帧（页面世界）', 'page-gm': 'GM 特权注入', 'page-unsafe': 'unsafeWindow', 'page-inline': '页面内联钩子', page: '页面直取' };
var IF_CN = { idle: '未尝试', pending: '加载中', written: '已写入', busy: '重试中', stalled: '重试无新进展', ok: '钩子已挂', api: '已取到接口', skip: '无需', blocked: '跨帧读取被拒', 'write-fail': '写入失败', 'load-fail': '资源加载失败', nodoc: '无文档', err: '异常', fail: '失败', timeout: '超时' };
var EN_CN = { idle: '未启用', reject: '副本建成但不可用', busy: '构建中', ok: '可用', skip: '无需', nosave: '无存档', nosrc: '无引擎代码', 'no-fetch': '无 fetch', 'eval-fail': '引擎代码被拦截', 'net-fail': '拉取失败', empty: '构建为空', err: '异常' };
function cn(m, k) { return m[k] || k; }
/* 世界合判：帧内握手(最硬) > 特权窗口同体/分离 > Firefox 沙箱 API > defaultView 直判；判据随值一起给出 */
function worldSig() {
  var fr = '', dv = '?', ff = false, uw = '';
  try { fr = diag.world === 'main' ? 'main' : diag.world === 'isolated' ? 'iso' : ''; } catch (e) { }
  try { dv = (document.defaultView === window) ? 'main' : 'iso'; } catch (e) { dv = '?'; }
  try { ff = (typeof cloneInto === 'function' || typeof exportFunction === 'function'); } catch (e) { ff = false; }
  try { uw = (typeof unsafeWindow === 'undefined' || !unsafeWindow) ? '' : (unsafeWindow === window ? 'same' : 'priv'); } catch (e) { uw = ''; }
  var w = '', why = '';
  if (fr) { w = fr; why = dv !== '?' && fr !== dv ? '帧内握手(与直判不符)' : '帧内握手'; }
  else if (ff) { w = 'iso'; why = 'Firefox沙箱API'; }
  else if (uw === 'priv') { w = 'iso'; why = '特权窗口分离'; }
  else if (dv !== '?') { w = dv; why = dv === 'main' && uw === 'same' ? 'defaultView直判+特权同体' : 'defaultView直判'; }
  else if (uw === 'same') { w = 'main'; why = '特权窗口同体'; }
  else why = '无可用判据';
  return { v: w, t: w === 'main' ? '页面主世界' : w === 'iso' ? '隔离世界' : '未判定', why: why };
}
/* 游戏是否已经跑起来：用跨世界都可见的 localStorage 迹象，不用页面全局（隔离世界看不到） */
function gameRan() {
  try { return (localStorage.getItem('pokecatch.dayfile') || localStorage.getItem(SAVE_KEY)) ? 'yes' : 'no'; } catch (e) { return 'err'; }
}
function diagText() {
  var p = [];
  p.push(diag.source ? ('接口：' + cn(SRC_CN, diag.source)) : '接口：未捕获');
  var ws = worldSig();
  p.push('脚本世界：' + ws.t + (ws.v ? '（' + ws.why + '）' : ''));
  p.push('桥接帧：' + cn(IF_CN, diag.iframe));
  p.push('本地引擎：' + cn(EN_CN, diag.engine));
  if (diag.gmelem && diag.gmelem !== 'none' && diag.gmelem !== 'idle') p.push('GM 注入：' + diag.gmelem);
  if (diag.engineMsg && diag.engine !== 'ok') p.push('原因：' + diag.engineMsg);
  return p.join(' ｜ ');
}
function note() {
  if (hasApi()) return '';
  if (diag.engine === 'busy') return '<br>正在建立本地引擎副本（首次约 1~3 秒，低端机更久）…';
  return '<br>接口还没拿到：' + diagText() + '。<br>iOS 请在「设置」点「重新捕获接口」；若仍失败，换用可注入页面主世界的脚本工具（Alook、Safari 油猴的页面世界模式等）。';
}
function settingsHtml() {
  var rdy = false; try { rdy = hasApi(); } catch (e9) { }
  var rb = rdy ? ('接口已就绪（' + (cn(SRC_CN, window.__pcltApiSrc || diag.source) || '已捕获') + '），无需重试') : '立即重试';
  return '<div class="stg-row"><span class="stg-name">重新捕获</span><div style="flex:1;min-width:0"><button type="button" class="stg-opt" data-pclt-recapture' + (rdy ? ' disabled style="opacity:.55;cursor:default"' : '') + '>' + rb + '</button>' + (rdy ? '' : '<span style="margin-left:8px;font-size:11px;opacity:.62">只在读不到数据时点</span>') + '</div></div>'
    + '<div class="stg-row"><span class="stg-name">捕获自测</span><div style="flex:1;min-width:0"><button type="button" class="stg-opt" data-pclt-selftest>生成诊断文本</button>'
    + '<textarea id="pclt-selftest-out" readonly style="display:none;width:100%;height:190px;margin-top:6px;font-size:11px;line-height:1.55;box-sizing:border-box;white-space:pre"></textarea></div></div>';
}
function probeTopEval() {
  try { new Function('return 1')(); diag.topEval = 'ok'; } catch (e) { diag.topEval = 'blocked'; diag.cspMsg = String((e && e.message) || e).slice(0, 80); }
}
function recheck() {
  try {
    var o = window.__pcAPI;
    if (!o || !isPartialApi(o)) return;
    if (Date.now() - diag.ts > 25000) return;   /* 超过 25 秒仍只能拿到半成品就留着用，有总比没有强 */
    window.__pcltApiPartial = o;
    window.__pcAPI = null;
    try { window.__pcltApiLive = false; } catch (e) { }
    diag.rejected++;
    diag.source = '';
    arm(true);
  } catch (e) { }
}
try {
  var rvN = 0, rvId = setInterval(function () { try { recheck(); if (hasApi() || ++rvN > 24) clearInterval(rvId); } catch (e) { clearInterval(rvId); } }, 1500);
} catch (e) { }
function uaBrief() {
  var u = ''; try { u = String(navigator.userAgent || ''); } catch (e) { }
  if (!u) return '读不到 UA（已隐去机型与完整 UA）';
  var os = '其他系统', ov = '';
  if (/iPhone|iPad|iPod/.test(u)) { os = /iPad/.test(u) ? 'iPadOS' : 'iOS'; var mi = /OS (\d+)[._]?(\d*)/.exec(u); if (mi) ov = mi[1] + (mi[2] ? '.' + mi[2] : ''); }
  else if (/Android/.test(u)) { os = 'Android'; var ma = /Android (\d+)(?:\.(\d+))?/.exec(u); if (ma) ov = ma[1] + (ma[2] ? '.' + ma[2] : ''); }
  else if (/Mac OS X/.test(u)) os = 'macOS';
  else if (/Windows NT/.test(u)) os = 'Windows';
  else if (/Linux/.test(u)) os = 'Linux';
  var wk = (/AppleWebKit\/(\d+)/.exec(u) || [])[1] || '', cr = (/Chrome\/(\d+)/.exec(u) || [])[1] || '', fx = (/Firefox\/(\d+)/.exec(u) || [])[1] || '';
  var ttm = /(Alook|Stay|Echo ?Browser|Power ?Browser|Quantum|Orion|CamoFox|Tampermonkey|Violentmonkey|ScriptCat|Userscripts)(?:[/ ]([0-9][0-9.]*))?/i.exec(u);
  var tt = ttm ? ttm[1] + (ttm[2] ? '/' + ttm[2] : '') : '';
  return os + (ov ? ' ' + ov : '') + ' ｜ ' + (cr ? 'Chrome内核 ' + cr : fx ? 'Firefox ' + fx : '内核未知') + (wk ? ' ｜ WebKit ' + wk : '') + ' ｜ ' + (tt ? '管理器 ' + tt : '未见管理器标识') + '（已脱敏）';
}
function agoBrief(t) {
  var d = Date.now() - Number(t || 0);
  if (!(d >= 0)) return '时间异常';
  var m = Math.floor(d / 6e4); if (m < 1) return '1 分钟内'; if (m < 60) return m + ' 分钟前';
  var h = Math.floor(m / 60); if (h < 48) return h + ' 小时前'; return Math.floor(h / 24) + ' 天前';
}
function saveSizeBucket(n) { return n < 2e4 ? '不到 2 万' : n < 6e4 ? '2～6 万' : n < 12e4 ? '6～12 万' : n < 22e4 ? '12～22 万' : n < 4e5 ? '22～40 万' : '40 万以上'; }
function selfTest() {
  var L = [], A = null; try { A = window.__pcAPI || null; } catch (e) { }
  var VER = '';
  try { if (typeof VERSION !== 'undefined') VER = VERSION; } catch (e) { }
  try { if (!VER) VER = window.__pcltVersion || ''; } catch (e) { }
  if (!VER) VER = '3.71';
  var score = -1; try { score = (typeof diag.score === 'number' ? diag.score : window.__pcltApiScore); } catch (e) { }
  if (typeof score !== 'number' || !(score >= 0)) score = -1;
  var wsg = worldSig(), pwc = wsg.t, pw = wsg.why;
  var gran = gameRan();
  function ty(n) { try { return typeof eval(n); } catch (e) { return 'err'; } }
  function yn(b) { return b ? '✓' : '✗'; }
  var seen = 0; try { seen = window.__pcltFreezeSeen || 0; } catch (e) { }
  var hookLive = 'no';
  try { hookLive = window.__pcltHookAlive ? window.__pcltHookAlive() : (Object.freeze && Object.freeze.__pcltHookV2 ? 'yes' : 'no'); } catch (e) { hookLive = 'err'; }
  /* 第 2 行：接口来源 + 成员完整性（抓到了但残废，只能靠这里分辨） */
  var li = '接口: ';
  if (A && diag.source) {
    li += cn(SRC_CN, diag.source) + (window.__pcltApiLive ? '（活对象）' : '（副本）');
    try {
      if (diag.source === 'headless') li += ' ｜ 成员 Game' + yn(A.Game) + ' 数据' + yn(A.POKEDEX || A.CONFIG);
      else li += ' ｜ 成员 Game' + yn(A.Game) + ' S' + yn(A.Game && A.Game.S) + ' statsOf' + yn(A.Game && typeof A.Game.statsOf === 'function') + ' FORMS' + yn(A.FORMS && typeof A.FORMS.isForm === 'function') + ' SAVE_KEY' + yn(A.CONFIG && A.CONFIG.SAVE_KEY);
    } catch (e) { li += ' ｜ 成员读取失败'; }
  } else {
    li += (A ? '成员对象在但来源未登记（被释放或被别的写法覆盖）' : '未捕获') + ' ｜ 世界 ' + pwc + '（' + pw + '） ｜ ';
    var ch = [];
    if (ty('unsafeWindow') !== 'undefined') ch.push('unsafeWindow');
    if (ty('GM_addElement') !== 'undefined') ch.push('GM_addElement');
    if (ty('window.wrappedJSObject') !== 'undefined') ch.push('wrappedJSObject');
    if (ty('exportFunction') !== 'undefined') ch.push('exportFunction');
    li += (ch.length ? '通道 ' + ch.join('/') : '无页面通道') + ' ｜ 校验 ' + (score < 0 ? '未评' : score + '/4') + ' ｜ 半成品被拒 ' + (diag.rejected || 0) + ' 次';
    try { var q = window.__pcltApiPartial; if (q) li += ' ｜ 半成品成员 Game' + yn(q.Game) + ' S' + yn(q.Game && q.Game.S) + ' statsOf' + yn(q.Game && typeof q.Game.statsOf === 'function'); } catch (e) { }
  }
  /* 第 3 行：桥接帧 + 冻结时机 */
  var lf;
  if (A && diag.source && diag.source !== 'page-iframe') {
    lf = '桥接帧: 未启用（接口已由' + cn(SRC_CN, diag.source) + '到手，帧内诊断未读取）';
  } else {
    lf = '桥接帧: ' + cn(IF_CN, diag.iframe) + ' ｜ 帧内' + (diag.world === 'main' ? '主世界' : diag.world === 'isolated' ? '隔离世界' : '未回读') + ' 钩子' + yn(diag.hook === 1);
    lf += ' ｜ 见到冻结 ' + seen + ' 次 本层钩子 ' + hookLive;
    if (!seen) lf += ' ｜ 游戏' + (gran === 'yes' ? '已运行（存档在）却一次冻结都没看见' : gran === 'no' ? '还没留下存档迹象' : '迹象读不到（无痕/阻止Cookie）');
  }
  /* 第 4 行：本地引擎 + CSP 实况 */
  var le = '本地引擎: ' + cn(EN_CN, diag.engine) + (diag.engMs ? ' ' + diag.engMs + 'ms' : '') + (diag.engineMsg ? ' ｜ ' + diag.engineMsg : '') + ' ｜ 顶层eval ' + (diag.topEval || '未测') + (diag.exec ? ' 引擎位置 ' + diag.exec : '');
  /* 无 CSP 帧可能既不触发 load 也不触发 error，promise 永不落地；显示层把这种悬挂点出来 */
  try {
    if (diag.engine === 'busy' && diag.engT0 && Date.now() - diag.engT0 > 25000) {
      le = le.replace('本地引擎: 构建中', '本地引擎: 构建中·帧已 ' + Math.round((Date.now() - diag.engT0) / 1000) + 's 未回话（帧没加载完或没执行）');
    }
  } catch (e) { }
  /* 末尾追加模拟 Worker 通道：直连探测 + 无 CSP 帧探测 + 真实模拟跑通过的那条路 */
  var WK_CN = { ok: '可用', blocked: '被拦', timeout: '无响应', noworker: '无Worker', busy: '探测中', 'no-frame': '还没建桥接帧', 'eval-fail': '帧不可执行', 'throw': '构造抛错', 'no-probe': '未探(主模块未加载)' };
  var wkd = null, wkf = null, wkr = null, wkGood = false, wkPend = false;
  try {
    if (!window.__pcltWk || window.__pcltWk.st === 'timeout' || (window.__pcltWk.st === 'busy' && Date.now() - (window.__pcltWk.at || 0) > 6000)) wkProbe();
    /* 帧内：没探过、正在探但卡住、上一轮是 no-frame/timeout/throw/eval-fail 的，都允许再探一次（no-frame 不算终态） */
    try {
      var wf = window.__pcltWkFrame, wfs = wf && wf.st;
      var again = !wfs || wfs === 'no-frame' || wfs === 'timeout' || wfs === 'throw' || wfs === 'eval-fail' || (wfs === 'busy' && Date.now() - (wf.at || 0) > 6000);
      if (window.__pcltWkFrameProbe && again && (!wf || Date.now() - (wf.at || 0) > 2500)) window.__pcltWkFrameProbe();
    } catch (e) { }
    wkd = window.__pcltWk || { st: window.__pcltWkProbe ? 'busy' : 'no-probe' };
    wkf = window.__pcltWkFrame || { st: window.__pcltWkFrameProbe ? 'busy' : 'no-probe' };
    wkr = window.__pcltWorkerReal || null;
    wkGood = !!(wkd.st === 'ok' || wkf.st === 'ok' || (wkr && wkr.st === 'ready'));
    wkPend = !wkGood && (wkd.st === 'busy' || wkf.st === 'busy');
    var wkrTxt = wkr ? ((wkr.path || '未知') + (wkr.st === 'ready' ? '·跑通' : (wkr.st === 'dead' || wkr.st === 'died' ? '·启动即挂' : '·仅创建')) + (wkr.msg ? '(' + wkr.msg + ')' : '')) : '未跑通';
    var wksb = wkr && wkr.sandbox === 'ok' ? '✓' : (wkr && wkr.sandbox === 'bad' ? '✗' : '未测');
    le += ' ｜ 模拟Worker 直连' + (WK_CN[wkd.st] || wkd.st) + (wkd.msg ? '(' + wkd.msg + ')' : '') +
      ' ｜ 帧内' + (WK_CN[wkf.st] || wkf.st) + (wkf.msg ? '(' + wkf.msg + ')' : '') + ' ｜ 实际走' + wkrTxt + ' ｜ 沙盒' + wksb;
  } catch (e) { le += ' ｜ 模拟Worker 探测失败'; }
  /* 第 5 行：存档（长度分档 + 键名变形） */
  var sv = ''; try { sv = localStorage.getItem(SAVE_KEY) || ''; } catch (e) { sv = ''; }
  var k1 = '', packed = 'unknown', lsErr = '';
  if (!sv) lsErr = 'ERR';
  else { try { var o0 = JSON.parse(sv); k1 = Object.keys(o0 || {}).slice(0, 6).join(','); packed = (!o0.mons && o0.mz) ? 'YES(packed)' : (o0.mons ? 'no(plain)' : 'unknown'); } catch (e) { packed = 'parse-fail'; } }
  var lsv = !sv ? '存档: 读不到（无痕模式 / 阻止所有Cookie / 尚未写入）' : '存档: ' + saveSizeBucket(sv.length) + ' 字符 ｜ 首键 ' + k1 + ' ｜ packed 降级 ' + packed;
    try { if (diag.source === 'headless' && diag.day && !DAY_CN_OK[diag.day]) lsv += ' ｜ 副本日文件 ' + (DAY_CN[diag.day] || diag.day); } catch (e) { }
  /* 第 6/7 行：环境（版本+脱敏设备）；运行（包名+注入时机，异常段只在这里展开） */
  var ab = [];
  try { if (localStorage.getItem(SAVE_KEY + '.unreadable')) ab.push('存档被游戏判定读坏(已另存unreadable)'); } catch (e) { }
  try {
      var dr0 = ''; try { dr0 = localStorage.getItem('pokecatch.dayfile') || ''; } catch (e0) { }
      var dd0 = ''; try { dd0 = String((JSON.parse(dr0) || {}).day || ''); } catch (e1) { }
      if (!dr0) ab.push('dayfile 缺失'); else if (dd0 !== pcltDayKey()) ab.push('dayfile 落后 ' + (dd0 || '?'));
    } catch (e) { }
  var ghc = ''; try { ghc = localStorage.getItem('pclt-mg-gamehash') || ''; } catch (eg) { }
  var dcs = null;
  try { dcs = JSON.parse(localStorage.getItem('pclt-mg-datacheck') || 'null'); } catch (eh) { }   /* 字面量键：跨 IIFE 取不到 DIFF_KEY */
  var gate = window.__pcltCheckGate || null;
  var gateOk = !!(dcs && gate && dcs.ver === gate.ver && dcs.mk === gate.mk);   /* 只在落后/没跑过时进异常，一致时不占字 */
  if (dcs && dcs.bad && dcs.bad.length) ab.push('上次校验(' + agoBrief(dcs.at) + ')失效: ' + dcs.bad.join('、'));
  if (!gateOk) ab.push('校验表' + (dcs ? '落后（缓存 ' + (dcs.mk || '无指纹') + '，本机 ' + (gate ? gate.mk : '未加载') + '）' : '还没跑过'));
  var lenv = '环境: 脚本 ' + VER + ' ｜ ' + uaBrief();
  var lrun = '运行: ' + (ghc || '包名未取到') + ' ｜ 注入 ' + diag.injectedAt + ' ｜ 已运行 ' + Math.round((Date.now() - diag.ts) / 1000) + 's' + (ab.length ? ' ｜ 异常: ' + ab.join('，') : '');
  /* 第 1 行：结论（放最前，便于直接看判定） */
  var tip = '';
  /* wkGood 只在“真的通了”时成立：直连探到消息 / 帧内探到消息 / 真实模拟里 worker 报过 ready。
     只创建成功不算（CSP 拦 blob Worker 时构造函数不抛错，是异步 onerror 才死） */
  var wkCn = function (o) { return o ? (WK_CN[o.st] || o.st) : '未探'; };
  if (A && diag.source) tip = '已抓到接口（' + (window.__pcltApiLive ? '活对象，功能全开' : '本地引擎副本，只读') + '），' +
    (wkGood ? 'Worker 通道已通，自测页可关。'
      : wkPend
        ? 'Worker 通道还在探测（直连' + wkCn(wkd) + '、帧内' + wkCn(wkf) + '），过 3 秒再复制一次才准。'
        : '但模拟还要 Worker 通道：直连' + wkCn(wkd) + '、帧内' + wkCn(wkf) + '，任一条通了模拟就能跑；若模拟仍不可用就是这一关，看第 4 行。');
  else if (seen === 0 && pwc === '页面主世界' && gran === 'yes') tip = '卡点：脚本在页面主世界、游戏也已经跑起来（存档在），却一次冻结都没等到 → 注入比游戏晚，或钩子被后来的写法盖掉。把执行时机改成 document-start / 页面加载前，或换 Alook、量子动力这类可注入主世界的工具。';
  else if (seen === 0 && pwc === '页面主世界') tip = '卡点：脚本在页面主世界，但游戏还没跑到那次冻结（本机还没留下存档迹象）→ 等游戏进到主界面后再点「立即重试」。';
  else if (seen === 0 && pwc === '隔离世界' && gran === 'yes') tip = '卡点：脚本被放进隔离世界，而游戏早已跑起来（存档在）→ 我们是“看不见”冻结，不是来晚了。换支持主世界注入或 unsafeWindow 的工具（iOS 可试 Scripting App 的 page 世界、Alook）。' + (diag.engine === 'reject' ? '（本地引擎副本同样不可用：' + (diag.engineMsg || '') + '）' : '');
  else if (seen === 0 && pwc === '隔离世界') tip = '卡点：脚本在隔离世界且还没等到冻结 → 先等游戏进主界面；若仍为 0 次，换支持主世界注入或 unsafeWindow 的工具。' + (diag.engine === 'reject' ? '（本地引擎副本同样不可用：' + (diag.engineMsg || '') + '）' : '');
  else if (seen === 0 && gran === 'yes') tip = '卡点：游戏已跑起来但我们看不见任何冻结，且世界判据不足 → 看「桥接帧」行是否回读，并按「接口」行的通道决定换工具。';
  else if (diag.engine === 'reject') tip = (diag.exec === 'top'
    ? '卡点：本地引擎就在我们自己的世界里构建，副本成员却不全 → 不是跨世界问题，是引擎构建本身不完整（包体解析或 loadGame 版本不符）；'
    : diag.exec === 'frame'
      ? '卡点：副本建在无 CSP 帧里、成员在我们世界读不到（跨世界限制）→ 页面接口与引擎副本同时失效，只有把脚本注入页面主世界的工具能用；'
      : '卡点：本地引擎建出了副本但成员不可用，引擎位置未标明 → 看「本地引擎」行末尾的引擎位置；') + (diag.engineMsg || '') + '。';
  else if (seen > 0 && !A) tip = '卡点：等到了冻结，但对象没通过严格校验（半成品或跨世界取不到成员）→ 看「接口」行的成员与校验分。';
  else if (diag.topEval === 'blocked' && diag.engine !== 'ok') tip = '卡点：CSP 拦住引擎执行且无 CSP 帧没建起来 → 看「桥接帧」和「本地引擎」两行。';
  else if (!sv) tip = '卡点：读不到存档，本地引擎无法建立副本 → 关掉无痕模式/阻止所有Cookie，并在游戏里先手动存一次。';
  else tip = '各通道都试过了仍未拿到接口，把下面 6 行一起发给作者。';
  L.push('结论: ' + tip, li, lf, le, lsv, lenv, lrun);
  return L.join('\n');
}
/* 模拟还有第二关：站点 CSP 的 worker-src 会拦 blob Worker，接口到手也不等于模拟能跑。
   这里单独探一次直连通道（空转 worker，收到消息或报错后立刻自毁），结果进「本地引擎」行末尾。 */
function wkProbe() {
  try {
    var cur = window.__pcltWk;
    if (cur && (cur.st === 'ok' || cur.st === 'busy')) return;
    window.__pcltWk = { st: 'busy', at: Date.now() };
    try {
      var u = URL.createObjectURL(new Blob(['self.postMessage(1);'], { type: 'text/javascript' }));
      var wo = new Worker(u);
      wo.onmessage = function () {
        try { window.__pcltWk = { st: 'ok', at: Date.now() }; } catch (e) { }
        try { wo.terminate(); URL.revokeObjectURL(u); } catch (e) { }
      };
      wo.onerror = function (ev) {
        try { window.__pcltWk = { st: 'blocked', msg: String((ev && (ev.message || ev.type)) || '').slice(0, 40), at: Date.now() }; } catch (e) { }
        try { wo.terminate(); URL.revokeObjectURL(u); } catch (e) { }
      };
      setTimeout(function () {
        try { if (window.__pcltWk && window.__pcltWk.st === 'busy') window.__pcltWk = { st: 'timeout', at: Date.now() }; } catch (e) { }
        try { wo.terminate(); } catch (e) { }
      }, 1500);
    } catch (e0) {
      try { window.__pcltWk = { st: 'noworker', msg: String((e0 && e0.message) || e0 || '').slice(0, 40), at: Date.now() }; } catch (e) { }
    }
  } catch (e) { }
}
/* 帧内通道结果由无 CSP 帧自己 postMessage 回来（跨世界也能收到，且只传字符串） */
try {
  window.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (!d || !d.__pcltWkProbe || d.__pcltWkProbe === 'start') return;
    try {
      var prev = window.__pcltWkFrame;
      /* 已经探到可用就不许再被后到的超时/报错降级，否则真能用的通道会被说成不通 */
      if (prev && prev.st === 'ok' && d.__pcltWkProbe !== 'ok') return;
      window.__pcltWkFrame = { st: d.__pcltWkProbe, msg: String(d.msg || '').slice(0, 40), at: Date.now() };
    } catch (e) { }
  });
} catch (e) { }
try { window.__pcltWkProbe = wkProbe; setTimeout(wkProbe, 4000); } catch (e) { }
try { window.__pcltIosTest = selfTest; } catch (e) { }
try {
  document.addEventListener('click', function (e) {
    try {
      var el = e.target;
      while (el && el !== document.body) { if (el.getAttribute && el.getAttribute('data-pclt-selftest') != null) break; el = el.parentNode; }
      if (!el || !el.getAttribute || el.getAttribute('data-pclt-selftest') == null) return;
      var txt = ''; try { txt = selfTest(); } catch (e1) { txt = '自测异常：' + String((e1 && e1.message) || e1); }
      var box = document.getElementById('pclt-selftest-out');
      if (box) { box.value = txt; box.style.display = 'block'; try { box.focus(); box.setSelectionRange(0, txt.length); } catch (e2) { } }
      else { try { prompt('自测结果（长按全选后复制）', txt); } catch (e3) { } }
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); } catch (e4) { }
    } catch (e5) { }
  }, true);
} catch (e) { }
try { window.__pcltCaptureDiag = function () { return diag; }; } catch (e) { }
function arm(first) {
  try { window.__pcltSelfMark = 'v2'; } catch (e) { }
  try { var _c = cur(); if (isPartialApi(_c)) { diag.rejected++; window.__pcltApiPartial = _c; try { delete window.__pcAPI; } catch (e0) { window.__pcAPI = null; } } } catch (e) { }
  if (hasApi()) { if (!diag.source) diag.source = window.__pcltApiSrc || 'page'; return; }
  try { if (!diag.topEval) probeTopEval(); } catch (e) { }
  hookFreeze(Object, 'page');
  tryUnsafe();
  tryGmElement();
  tryFrameBridge(0, { any: 0 });
  if (first) setTimeout(function () { try { if (!hasApi()) tryEngine(); } catch (e) { } }, 3200);
}
try {
  document.addEventListener(EV, function (ev) { try { if (pcltSelfFire) return; if (ev && ev.detail) adopt(ev.detail, 'page-inline'); } catch (e) { } }, false);
} catch (e) { }
try {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { try { arm(false); } catch (e) { } });
  arm(true);
} catch (e) { }
try {
  document.addEventListener('click', function (e) {
    try {
      var el = e.target;
      while (el && el !== document.body) { if (el.getAttribute && el.getAttribute('data-pclt-recapture') != null) break; el = el.parentNode; }
      if (!el || !el.getAttribute || el.getAttribute('data-pclt-recapture') == null) return;
      if (hasApi()) { el.textContent = '接口已就绪，无需重试'; return; }
      diag.iframe = 'busy'; diag.engine = 'idle'; diag.engineMsg = '';
      try { if (window.__pcltBridgeStop) window.__pcltBridgeStop(); } catch (e2) { }
      arm(true);
      if (el.textContent && el.textContent.indexOf('重试') >= 0) el.textContent = '重试中…';
      setTimeout(function () {
        try {
          if (hasApi()) return;
          if (diag.iframe === 'busy' || diag.iframe === 'pending') diag.iframe = 'stalled';
          if (el.textContent && el.textContent.indexOf('重试中') >= 0) el.textContent = '仍未取到，刷新页面重试';
        } catch (e4) { }
      }, 9000);
    } catch (e3) { }
  }, true);
} catch (e) { }
try {
  window.__pcltCaptureNote = note;
  window.__pcltCaptureSettings = settingsHtml;
  window.__pcltCaptureDiag = function () { return diag; };
  window.__pcltCaptureText = diagText;
} catch (e) { }
})();

(function () {
'use strict';
/* 3.60 提前登记挂载：个别浏览器（X浏览器 5.7 重构后的脚本框架）注入时机与执行世界都变了，
   只要入口图标没出来就继续补挂，避免因为一句顶层异常导致整个面板消失 */
try {
var pcltBootN = 0;
var pcltBoot = function () {
try {
if (document.getElementById('pclt-mg')) return;
if (!document.body) { if (pcltBootN++ < 24) setTimeout(pcltBoot, 250); return; }
mount();
if (!document.getElementById('pclt-mg-tab') && pcltBootN++ < 8) setTimeout(pcltBoot, 800);
} catch (e) { if (pcltBootN++ < 8) setTimeout(pcltBoot, 1200); }
};
setTimeout(pcltBoot, 60);
try { window.addEventListener('load', function () { setTimeout(pcltBoot, 300); }); } catch (e) { }

/* 3.60 图标看门狗：如果真图标始终没出来，改用不依赖面板样式的纯文字入口顶上去（点它仍然打开面板），
   同时在控制台留痕，便于区分「脚本根本没被浏览器执行」和「执行了但图标挂载失败」*/
var pcltFbState = 0;
function pcltFallbackTab() {
try {
  if (pcltFbState === 2) return;
  var real = document.getElementById('pclt-mg-tab');
  if (real) {
    pcltFbState = 2;
    var fb0 = document.getElementById('dianlong-fb');
    if (fb0 && fb0.parentNode) fb0.parentNode.removeChild(fb0);
    return;
  }
  var host = document.body || document.documentElement;
  if (!host) return;
  if (pcltFbState === 1) return;
  pcltFbState = 1;
  var a = document.createElement('a');
  a.id = 'dianlong-fb';
  a.textContent = '电龙';
  a.setAttribute('style', 'position:fixed;right:12px;bottom:120px;z-index:2147483647;padding:11px 13px;border-radius:11px;background:#1a72d0;color:#fff;font:700 14px/1 system-ui,-apple-system,sans-serif;text-decoration:none;box-shadow:0 4px 12px rgba(0,0,0,.42);cursor:pointer');
  a.onclick = function (ev) {
  ev.preventDefault();
  var err = '';
  try { mount(); } catch (e) { err = (e && e.message) || String(e); try { console.warn('[电电的龙] 面板创建失败', err); } catch (x) { } }
  var p = document.getElementById('pclt-mg');
  if (p) { try { p.style.display = 'flex'; } catch (e) { } }
  else { try { alert('图标与面板都没能挂上：' + (err || '未知原因')); } catch (x) { } }
  };
  host.appendChild(a);
  try { console.warn('[电电的龙 3.65] 入口图标未出现，已启用文字入口。环境：top=' + (function () { try { return window.top === window.self; } catch (e) { return 'x'; } })() + ' UA=' + navigator.userAgent); } catch (e) { }
  } catch (e) { }
}
setTimeout(pcltFallbackTab, 4000);
setTimeout(pcltFallbackTab, 9000);
try { window.addEventListener('load', function () { setTimeout(pcltFallbackTab, 2500); }); } catch (e) { }
var pcltFbWatch = setInterval(pcltFallbackTab, 2000);
setTimeout(function () { clearInterval(pcltFbWatch); }, 30000);
} catch (e) { }
var ITEM_CN = {
'rare-candy': '神奇糖果', 'exp-candy-s': '经验糖果S', 'exp-candy-m': '经验糖果M',
'exp-candy-xl': '经验糖果XL', 'exp-candy-big': '经验糖果大',
'enigma-berry': '谜之果', 'starf-berry': '星桃果', 'lansat-berry': '兰萨果', 'nanab-berry': '蕉香果',
'bluk-berry': '墨莓果', 'pinap-berry': '凤梨果', 'cheri-berry': '樱子果',
'golden-razz-berry': '金色蔓莓果', 'electirizer': '电击增幅器', 'magmarizer': '熔岩增幅器',
'protector': '护具', 'dawn-stone': '觉醒之石', 'moon-stone': '月之石', 'ice-stone': '冰之石',
'razor-fang': '锐利之牙', 'razor-claw': '锋利之爪', 'reaper-cloth': '灵界之布', 'dragon-scale': '龙之鳞片',
'deep-sea-scale': '深海鳞片', 'deep-sea-tooth': '深海之牙', 'dubious-disc': '可疑光盘',
'metal-coat': '金属膜', 'kings-rock': '王者之证', 'up-grade': '升级数据',
'oval-stone': '浑圆之石', 'shiny-stone': '光之石', 'dusk-stone': '暗之石',
'sun-stone': '日之石', 'fire-stone': '火之石', 'water-stone': '水之石',
'thunder-stone': '雷之石', 'leaf-stone': '叶之石', 'link-cable': '连接线',
'prism-scale': '美丽鳞片', 'sachet': '香袋', 'whipped-dream': '泡沫奶油'
};
try { localStorage.removeItem('pclt-fsafari-cache'); } catch (e) { }
var FOSSIL_CN = {
140: '菊石兽', 142: '化石翼龙', 138: '菊石兽', 139: '多刺菊石兽',
345: '触手百合', 346: '摇篮百合', 347: '太古羽虫', 348: '太古盔甲',
408: '头盖龙', 409: '战槌龙', 410: '盾甲龙', 411: '护城龙',
564: '原盖海龟', 565: '肋骨海龟', 566: '始祖小鸟', 567: '始祖大鸟',
696: '宝宝暴龙', 697: '怪颚龙', 698: '冰雪龙', 699: '冰雪巨龙'
};
var GEODE_CN = ['普通晶洞', '少见晶洞', '稀有晶洞', '传说晶洞', '至尊晶洞'];
var PCLT_THEME_KEY = 'pclt-mg-script-theme-v1';
var scriptTheme = 'dark';
try { var savedPcltTheme = localStorage.getItem(PCLT_THEME_KEY); if (savedPcltTheme === 'light' || savedPcltTheme === 'auto') scriptTheme = savedPcltTheme; } catch (e) { }
function applyScriptThemeClass() { try { if (document.documentElement) document.documentElement.classList.toggle('pclt-theme-light', scriptTheme === 'light' || (scriptTheme === 'auto' && document.documentElement.getAttribute('data-theme') === 'light')); } catch (e) { } }
applyScriptThemeClass();
function setScriptTheme(v) { scriptTheme = (v === 'light' || v === 'auto') ? v : 'dark'; try { localStorage.setItem(PCLT_THEME_KEY, scriptTheme); } catch (e) { } applyScriptThemeClass(); }
var PCLT_PARALLEL_KEY = 'pclt-mg-parallel-tier-v3'; var PCLT_PARALLEL_OLD_KEY = 'pclt-mg-parallel-enabled-v2'; function pcltParallelIsPhone() { try { var ua = navigator.userAgent || ''; if (/iPhone|iPod|Windows Phone|Android.*Mobile/i.test(ua)) return true; if (navigator.userAgentData && navigator.userAgentData.mobile) return true; return !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 900); } catch (e) { return false; } } function pcltParallelIsAndroid() { try { return /Android/i.test(navigator.userAgent || ''); } catch (e) { return false; } } function pcltParallelIsIOS() { try { return /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } } function pcltParallelTierOptions() { if (pcltParallelIsIOS()) return [['2', '2'], ['4', '4']]; if (pcltParallelIsAndroid()) return [['auto', '自动'], ['8', '8'], ['16', '16'], ['1', '关闭']]; return [['auto', '自动'], ['8', '8'], ['16', '16'], ['32', '32']]; } function pcltParallelNormalizeTier(v) { var sv = String(v == null ? '' : v).trim().toLowerCase(); if (sv === '默认') sv = 'auto'; var opts = pcltParallelTierOptions(); for (var i = 0; i < opts.length; i++) { if (opts[i][0] === sv) return sv; } return ''; } function pcltParallelAllowed() { return pcltParallelTierOptions().filter(function (o) { return o[0] !== 'auto'; }).map(function (o) { return Number(o[0]); }); } function pcltParallelCap() { return pcltParallelIsIOS() ? 4 : (pcltParallelIsAndroid() ? 16 : 32); } function pcltParallelAuto() { try { var hc = Math.floor(Number(navigator.hardwareConcurrency) || 0); if (pcltParallelIsIOS()) return 2; if (pcltParallelIsAndroid()) return hc > 0 ? Math.min(hc, 6, Math.max(3, hc - 4)) : 4; return hc > 0 ? Math.min(hc, 16, Math.max(3, hc - 4)) : 4; } catch (e) { return pcltParallelIsIOS() ? 2 : 4; } } function pcltParallelDefaultTier() { return pcltParallelIsIOS() ? '2' : 'auto'; } var pcltParallelTier = (function () { try { var t = pcltParallelNormalizeTier(localStorage.getItem(PCLT_PARALLEL_KEY)); if (t) return t; var old = localStorage.getItem(PCLT_PARALLEL_OLD_KEY); if (old === '1') { var legacy = pcltParallelIsIOS() ? '4' : (pcltParallelIsAndroid() ? '16' : '32'); return pcltParallelNormalizeTier(legacy) || pcltParallelDefaultTier(); } } catch (e) { } return pcltParallelDefaultTier(); })(); function pcltParallelValue() { if (pcltParallelTier === 'auto') return pcltParallelAuto(); var n = Number(pcltParallelTier); if (isFinite(n) && n >= 1) return Math.floor(n); var d = pcltParallelDefaultTier(); return d === 'auto' ? pcltParallelAuto() : Number(d); } function pcltParallelIsEnabled() { return pcltParallelValue() > 1; } function setPcltParallelTier(v) { var t = pcltParallelNormalizeTier(v); if (!t) return false; try { if (window.__pcltSim && typeof window.__pcltSim.isBusy === 'function' && window.__pcltSim.isBusy()) return false; } catch (e) { } pcltParallelTier = t; try { localStorage.setItem(PCLT_PARALLEL_KEY, t); } catch (e) { } try { if (window.__pcltSim && typeof window.__pcltSim.setMax === 'function') window.__pcltSim.setMax(pcltParallelValue()); } catch (e) { } return true; } function setPcltParallelEnabled(on) { on = !!on; var t = on ? (pcltParallelIsIOS() ? '4' : (pcltParallelIsAndroid() ? '16' : '32')) : pcltParallelDefaultTier(); return setPcltParallelTier(t); } function setPcltParallelWorkers(v) { if (v === true) return setPcltParallelEnabled(true); if (v === false) return setPcltParallelEnabled(false); var t = pcltParallelNormalizeTier(v); if (t) return setPcltParallelTier(t); var n = Number(v); if (isFinite(n)) { var opts = pcltParallelTierOptions(); for (var i = 0; i < opts.length; i++) { if (opts[i][0] !== 'auto' && Number(opts[i][0]) === n) return setPcltParallelTier(opts[i][0]); } } return false; } window.__pcltParallel = { key: PCLT_PARALLEL_KEY, oldKey: PCLT_PARALLEL_OLD_KEY, isPhone: pcltParallelIsPhone, isIOS: pcltParallelIsIOS, isAndroid: pcltParallelIsAndroid, cap: pcltParallelCap, allowed: pcltParallelAllowed, tiers: pcltParallelTierOptions, auto: pcltParallelAuto, get: pcltParallelValue, tier: function () { return pcltParallelTier; }, isEnabled: pcltParallelIsEnabled, raw: function () { return pcltParallelValue(); }, set: setPcltParallelWorkers, setTier: setPcltParallelTier, setEnabled: setPcltParallelEnabled }; var pcltThemeAutoSync = function () { if (scriptTheme === 'auto') applyScriptThemeClass(); };
var pcltThemeObserver = null;
function pcltBindThemeObserver() { try { if (pcltThemeObserver) { try { pcltThemeObserver.disconnect(); } catch (e) { } pcltThemeObserver = null; } if (!document.documentElement) return; pcltThemeObserver = new MutationObserver(pcltThemeAutoSync); pcltThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); pcltThemeAutoSync(); } catch (e) { } }
if (document.readyState === 'loading') { try { document.addEventListener('DOMContentLoaded', pcltBindThemeObserver); } catch (e) { } } else { pcltBindThemeObserver(); }
if (document.documentElement) pcltBindThemeObserver();

var PCLT_MOBILE_DRAG_KEY = 'pclt-mg-mobile-drag-v1';
var mobilePanelDrag = false;
try { mobilePanelDrag = localStorage.getItem(PCLT_MOBILE_DRAG_KEY) === '1'; } catch (e) { }
function pcltIsMobileWidth() { try { return !!(window.matchMedia && window.matchMedia('(max-width:900px)').matches); } catch (e) { return false; } }
function pcltMobilePanelDragOn() { return mobilePanelDrag && pcltIsMobileWidth(); }
function pcltClearMobilePanelGeometry() {
 try {
  if (!box) return;
  if (box.style.getPropertyPriority('width') !== 'important' || box.style.getPropertyPriority('height') !== 'important') return;
  ['left','top','width','height','right','bottom'].forEach(function (k) { box.style.removeProperty(k); });
  drag = null;
 } catch (e) { }
}
function setPcltMobilePanelDrag(v) {
 mobilePanelDrag = !!v;
 try { localStorage.setItem(PCLT_MOBILE_DRAG_KEY, mobilePanelDrag ? '1' : '0'); } catch (e) { }
 if (!mobilePanelDrag) pcltClearMobilePanelGeometry();
}
try {
 window.addEventListener('resize', function () { pcltClearMobilePanelGeometry(); });
 window.addEventListener('orientationchange', function () { setTimeout(pcltClearMobilePanelGeometry, 60); });
} catch (e) { }
var tabName = 'tools';
var groupName = 'other';
var lastGroupTab = { predict: 'mega', team: 'super', other: 'tools' };
var slotIdx = 0;
var UNDER_OPT = { busy: false, busyBay: -1, start: 1, progress: '', result: null, resultBay: -1, results: {}, error: '', errorBay: -1, applying: false, applyError: '', applyNotice: '', startSync: null, preferFriends: false, timer: null }; var PCLT_UG_PREFER_KEY='pclt-mg-under-prefer-friends-v1';try{UNDER_OPT.preferFriends=localStorage.getItem(PCLT_UG_PREFER_KEY)==='1';}catch(e){}
var UG_THEME_CN = { volcanic: '火山', crystal: '水晶', flooded: '水淹', dark: '暗黑', ancient: '远古', galleries: '坑道', lush: '繁茂', industrial: '工业', frozen: '冰封', ossuary: '骸骨', hideout: '巢穴', meteor: '陨石' };
var VERSION = '3.71'; try { window.__pcltVersion = VERSION; } catch (e) { }
var CHANGELOG = [
"本脚本为非官方工具，出于个人兴趣制作并免费分享。",
"使用中遇到问题，可加刚建的QQ小群：1130421881反馈，交流游戏也欢迎~球球你们了加群吧。",
"@@DATA_CHECK@@",
"【3.71 更新说明】",
"1.现在地下通道的一键上阵会同时按你选择的模拟起始层数同步到游戏了。",
"2.优化了下一次「火爆」市场出现的提示。",
"",
"【3.70 更新说明】",
"1.优化刺刺耳蛋闪的提示。",
"2.「队伍 / 电脑」页面和传说 / 团战 BOSS 队伍编辑界面中，自己的宝可梦会显示口味加成。默认关闭，可在设置里手动开启。",
"",
"【3.65 更新说明】",
"1.优化对战塔、团战模拟、自由模拟等模拟速度。",
"2.修复部分已知BUG。",
"3.合并「配队模拟」和「自由模拟」，现在可以在「配队模拟」中切换两种配队方式。",
"",
"【3.53 更新说明】",
"1.重做浅色主题：改为完整蓝白双主题配色，移除反色滤镜，修复浅色背景下文字、卡片和下拉框看不清的问题。",
"2.修复部分情况下，脚本无法识别到部分宝可梦的问题。",
"3.新增每日好友礼物提醒：可在面板顶部给好友送礼、收取好友礼物；可在「设置」中关闭提醒。",
"",
"【3.50 更新说明】",
"1.修复培育屋只有两只百变怪时，插件预测不到蛋闪的问题。",
"2.模拟战斗的并行worker改为多档位，默认使用自动档；可在「其他」→「设置」→「并行加速」中根据自身设备情况选择其他档位。",
"3.优化了好友租借界面，好友宝可梦的糖果方块加成显示。",
"",
"【3.42 更新说明】",
"1.「配队」新增「自由模拟」：可搜索全图鉴、自由设置等阶/闪光加成/口味/助战加成并模拟团战。",
"2.「其他」→「设置」新增全局「并行加速」设置，可根据自身设备情况开启。",
"3.提高了团战模拟、自由模拟、地下通道的推荐队伍及模拟战斗效率。",
"4.优化了糖果工厂推荐队伍的精确度。",
"5.修复部分已知BUG。",
"6.优化交换预演的提示。现在在交换页面中，先选择想要的种类，再选择交出的宝可梦也能看到预演结果了。",
"",
"【3.40 更新说明】",
"1.「其他」新增一键出售，可一键出售多余进化道具。",
"2.补充了部分文本说明。",
"3.地下探险与团战模拟计入好友宝可梦（测试中）。",
"4.添加在好友租借界面，可以直观地看到好友使用的糖果方块加成的显示。",
"",
"【3.37 更新说明】",
"1.修复团战模拟无法识别到异色盖诺赛克特卡带形态的问题。",
"",
"【3.36 更新说明】",
"1.修复团战模拟法无识别到超级传说团体战普通难度，同时会推荐多只传说宝可梦的问题。",
"2.优化了培育屋提示。",
"",
"【3.33 更新说明】",
"1.重新适配了手机端，手机端可在其他——设置选项里开启是否可拖动面板。",
""
].join('\n');
var SAVE_KEY = 'gachamon-save-v1';
var UPDATE_URL = 'https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js';
var SEEDNUM = [24348, 41597, 15337, 49222];
var DROP_ENCOUNTERS = {
houndoominite: [
{ region: 'johto', chapter: 22, label: '城都·广播塔（地下室/广播塔；室内夜间）' },
{ region: 'sinnoh', chapter: 52, label: '神奥·214号道路/立志湖畔' },
{ region: 'kalos', chapter: 88, label: '卡洛斯·10/11号道路' },
{ region: 'kalos', chapter: 90, label: '卡洛斯·13号道路' },
{ region: 'kalos', chapter: 92, label: '卡洛斯·16号道路' },
{ region: 'kalos', chapter: 95, label: '卡洛斯·21号道路' }
],
tyranitarite: [
{ region: 'johto', chapter: 30, label: '城都·白银山' },
{ region: 'unova', chapter: 83, label: '合众·15号道路' },
{ region: 'kalos', chapter: 94, label: '卡洛斯·18号道路' }
],
mawilite: [
{ region: 'hoenn', chapter: 42, label: '丰缘·冠军之路' },
{ region: 'hoenn', chapter: 32, label: '丰缘·石之洞窟' },
{ region: 'hoenn', chapter: 41, label: '丰缘·觉醒祠堂' }
]
};
var MEGA_KEYS = ['venusaurite', 'charizardite-x', 'charizardite-y', 'blastoisinite',
'beedrillite', 'pidgeotite', 'alakazite', 'slowbronite', 'gengarite', 'kangaskhanite',
'pinsirite', 'gyaradosite', 'aerodactylite', 'ampharosite', 'steelixite', 'scizorite',
'heracronite', 'houndoominite', 'tyranitarite', 'sceptilite', 'blazikenite', 'swampertite',
'gardevoirite', 'sablenite', 'mawilite', 'aggronite', 'medichamite', 'manectite',
'sharpedonite', 'cameruptite', 'altarianite', 'banettite', 'absolite', 'glalitite',
'salamencite', 'metagrossite', 'lopunnite', 'garchompite', 'lucarionite', 'abomasite',
'galladite', 'audinite'];
var DROPS = [
{ gem: "venusaurite", fam: [1, 2, 3], rate: .01, at: ["kanto:Forêt de Jade"] },
{ gem: ["charizardite-x", "charizardite-y"], tag: "charizardite", fam: [4, 5, 6], rate: .01, when: "night", at: ["kanto:Route 3", "kanto:Route 9"] },
{ gem: "blastoisinite", fam: [7, 8, 9], rate: .01, when: "rain", at: ["kanto:Route 1", "kanto:Pont Pépite"] },
{ gem: "beedrillite", fam: [13, 14, 15], rate: .01, when: "day", at: ["kanto:Forêt de Jade"] },
{ gem: "pinsirite", fam: [127], rate: .03, when: "day", at: ["johto:Parc Naturel", "Parc Safari"] },
{ gem: "scizorite", fam: [123, 212], rate: .03, when: "day", at: ["johto:Parc Naturel"] },
{ gem: "heracronite", fam: [214], rate: .03, when: "day", at: ["johto:Route 33", "johto:Route 42"] },
{ gem: "houndoominite", fam: [228, 229], rate: .015, when: "night", inside: true },
{ gem: "tyranitarite", fam: [246, 247, 248], rate: .03 },
{ gem: "sceptilite", fam: [252, 253, 254], rate: .01, at: ["hoenn:Route 101", "hoenn:Route 119"] },
{ gem: "blazikenite", fam: [255, 256, 257], rate: .01, when: "night", at: ["hoenn:Routes 102-103"] },
{ gem: "swampertite", fam: [258, 259, 260], rate: .01, when: "rain", at: ["hoenn:Route 104"] },
{ gem: "mawilite", fam: [303], rate: .03 },
{ gem: "aggronite", fam: [304, 305, 306], rate: .01, at: ["hoenn:Grotte Granite"] },
{ gem: "lopunnite", fam: [427, 428], rate: .01, at: ["sinnoh:Square Paisible", "sinnoh:Pré de Floraville"] }
];
var SPOTS = [
{ gem: "gengarite", at: "kanto:Tour Pokémon", team: [94] },
{ gem: "ampharosite", at: "johto:Phare d'Oliville", team: [181] },
{ gem: "medichamite", at: "hoenn:Sommet du Mont Mémoria", when: "fog", team: [308] },
{ gem: "cameruptite", at: "hoenn:Route 112", when: "sun", team: [323] },
{ gem: "banettite", at: "hoenn:Sommet du Mont Mémoria", when: "night", team: [354] },
{ gem: "galladite", at: "sinnoh:Route 209", team: [475, 282] }
];
var BOSSES = [
{ key: "slowbronite", reg: "kanto", chapter: "Badge Âme", at: ["Route 12-13"], when: "rain" },
{ key: "gyaradosite", reg: "johto", chapter: "Lac Colère", at: ["Lac Colère"], when: "storm" },
{ key: "absolite", reg: "hoenn", chapter: "Badge Plume", at: ["Route 120"], when: "storm" },
{ key: "abomasite", reg: "sinnoh", chapter: "Badge Glaçon", at: ["Route 216", "Route 217"], when: "blizzard" },
{ key: "pidgeotite", reg: "kanto", chapter: "Badge Roche", at: ["Route 1", "Route 2"], when: "gale" },
{ key: "manectite", reg: "hoenn", chapter: "Badge Dynamo", at: ["Route 110"], when: "storm" },
{ key: "altarianite", reg: "hoenn", chapter: "Mont Chimnée", at: ["Route 114"], when: "gale" },
{ key: "glalitite", reg: "hoenn", chapter: "Mont Mémoria", at: ["Sommet du Mont Mémoria"], when: "snow" },
{ key: "sharpedonite", reg: "hoenn", chapter: "Badge Esprit", at: ["Route 124"], when: "rain" },
{ key: "lucarionite", reg: "kalos", chapter: "Badge Végétal", at: ["Tour Maîtrise"], shiny: true, gem: 1 }
];
var SPECIALS = [
{ key: 'aerodactylite', short: '至尊晶洞 10%', cond: '地下探险挖到「至尊晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
{ key: 'steelixite', short: '至尊晶洞 10%', cond: '地下探险挖到「至尊晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
{ key: 'sablenite', short: '至尊晶洞 10%', cond: '地下探险挖到「至尊晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
{ key: 'gardevoirite', short: '沙奈朵 阶5', cond: '沙奈朵 阶5（Rank 5）达标奖励' },
{ key: 'salamencite', short: '暴飞龙 阶5', cond: '暴飞龙 阶5（Rank 5）达标奖励' },
{ key: 'garchompite', short: '烈咬陆鲨 阶5', cond: '烈咬陆鲨 阶5（Rank 5）达标奖励' },
{ key: 'metagrossite', short: '对战塔 165 层', cond: '对战塔 165 层（异色版 200 层）' },
{ key: 'kangaskhanite', short: '孵化袋兽蛋', cond: '寄养屋孵出袋兽蛋：普通袋兽给普通石，异色袋兽给异色石' },
{ key: 'audinite', short: '差不多娃娃寄养', cond: '寄养屋放「差不多娃娃」，每孵 1 颗蛋 +1（普通/异色分开计，各上限 25）' },
{ key: 'alakazite', short: '推币机', cond: '推币机超级槽：每 3300 次计数出现一枚；首枚 10% 直接出异色，已有普通版则下一枚必出异色' }
];
var NAMES = {
venusaurite: "妙蛙花", "charizardite-x": "喷火龙X", "charizardite-y": "喷火龙Y",
blastoisinite: "水箭龟", beedrillite: "大针蜂", pinsirite: "凯罗斯",
scizorite: "巨钳螳螂", heracronite: "赫拉克罗斯", houndoominite: "黑鲁加",
tyranitarite: "班基拉斯", sceptilite: "蜥蜴王", blazikenite: "火焰鸡",
swampertite: "巨沼怪", mawilite: "大嘴娃", aggronite: "波士可多拉",
lopunnite: "长耳兔", gengarite: "耿鬼", ampharosite: "电龙",
medichamite: "恰雷姆", cameruptite: "喷火驼", banettite: "诅咒娃娃",
galladite: "艾路雷朵", slowbronite: "呆壳兽", gyaradosite: "暴鲤龙",
absolite: "阿勃梭鲁", abomasite: "暴雪王", pidgeotite: "大比鸟",
manectite: "雷电兽", altarianite: "七夕青鸟", glalitite: "冰鬼护",
sharpedonite: "巨牙鲨", lucarionite: "路卡利欧",
alakazite: "胡地", kangaskhanite: "袋兽", gardevoirite: "沙奈朵",
salamencite: "暴飞龙", garchompite: "烈咬陆鲨", metagrossite: "巨金怪",
audinite: "差不多娃娃", aerodactylite: "化石翼龙", steelixite: "大钢蛇",
sablenite: "勾魂眼"
};
var WEATHER_CN = { night: "夜晚", day: "白天", rain: "下雨", storm: "雷暴", sun: "大晴天", fog: "起雾", snow: "下雪", blizzard: "暴风雪", gale: "狂风", sand: "沙暴", ash: "火山灰", breeze: "微风", psyche: "精神场地" };
var BOSS_WEATHER_TYPE_CN = { normal: '一般', fire: '火', water: '水', grass: '草', electric: '电', ice: '冰', fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能力', bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精' };
var BOSS_WEATHER_TYPE_ORDER = ['normal','fire','water','grass','electric','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
function bossWeatherInfo(zone) {
if (!zone) return null;
var key = String(zone.weather || '').trim(); if (!key) return null;
var W = null; try { var API = window.__pcAPI, CFG = API && API.CONFIG && API.CONFIG.WEATHER; W = CFG && CFG.TYPES && CFG.TYPES[key]; } catch (e) { }
var dmg = (zone.weatherDamage && typeof zone.weatherDamage === 'object') ? zone.weatherDamage : ((W && W.damage) || {});
var items = [];
for (var i = 0; i < BOSS_WEATHER_TYPE_ORDER.length; i++) { var t = BOSS_WEATHER_TYPE_ORDER[i], v = Number(dmg[t]); if (!isFinite(v) || v === 1) continue; items.push({ t: t, name: BOSS_WEATHER_TYPE_CN[t] || t, v: Math.round(v * 1000) / 1000 }); }
items.sort(function (a, b) { return b.v - a.v; });
var effect = items.map(function (x) { return x.name + ' ×' + String(x.v); }).join('、');
if (!effect) effect = '无属性伤害倍率';
var name = WEATHER_CN[key] || (W && W.name) || key;
return { key: key, name: name, icon: (W && W.icon) || '', effect: effect, tipTitle: '天气 · ' + name, tipText: effect };
}
window.__pcltBossWeather = bossWeatherInfo;
var PLACE_CN = {
"Forêt de Jade": "常磐森林", "Route 1": "1号道路", "Route 2": "2号道路",
"Route 3": "3号道路", "Route 9": "9号道路", "Route 12-13": "12/13号道路",
"Pont Pépite": "金黄大桥", "Tour Pokémon": "宝可梦塔",
"Parc Naturel": "自然公园", "Parc Safari": "狩猎区", "Route 33": "33号道路",
"Route 42": "42号道路", "Lac Colère": "愤怒之湖", "Phare d'Oliville": "浅葱灯塔",
"Route 101": "101号道路", "Route 104": "104号道路", "Route 110": "110号道路",
"Route 112": "112号道路", "Route 114": "114号道路", "Route 119": "119号道路",
"Route 120": "120号道路", "Route 124": "124号道路", "Routes 102-103": "102/103号道路",
"Grotte Granite": "岩石洞窟", "Sommet du Mont Mémoria": "送神山顶",
"Square Paisible": "静谧广场", "Pré de Floraville": "花苑花田",
"Route 209": "209号道路", "Route 216": "216号道路", "Route 217": "217号道路",
"Tour Maîtrise": "精炼塔", "Parc Safari": "狩猎地带"
};
var POKE_CN = { 94: "耿鬼", 181: "电龙", 308: "恰雷姆", 323: "喷火驼", 354: "诅咒娃娃", 475: "艾路雷朵", 282: "沙奈朵" };
var MEGA_ID = {70031:'venusaurite',70061:'charizardite-x',70062:'charizardite-y',70091:'blastoisinite',70151:'beedrillite',70181:'pidgeotite',70651:'alakazite',70801:'slowbronite',70941:'gengarite',71151:'kangaskhanite',71271:'pinsirite',71301:'gyaradosite',71421:'aerodactylite',71811:'ampharosite',72081:'steelixite',72121:'scizorite',72141:'heracronite',72291:'houndoominite',72481:'tyranitarite',72541:'sceptilite',72571:'blazikenite',72601:'swampertite',72821:'gardevoirite',73021:'sablenite',73031:'mawilite',73061:'aggronite',73081:'medichamite',73101:'manectite',73191:'sharpedonite',73231:'cameruptite',73341:'altarianite',73541:'banettite',73591:'absolite',73621:'glalitite',73731:'salamencite',73761:'metagrossite',74281:'lopunnite',74451:'garchompite',74481:'lucarionite',74601:'abomasite',74751:'galladite',75311:'audinite'};
var BOSS_CN = {
71501: '超级超梦Ｘ', 71502: '超级超梦Ｙ', 73801: '超级拉帝亚斯', 73811: '超级拉帝欧斯',
73821: '原始盖欧卡', 73831: '原始固拉多', 73841: '超级烈空坐', 77191: '超级蒂安希'
}; window.__pcltBossCn = BOSS_CN;
var FORM_NAME = {
17201 : '刺刺耳皮丘', 20101 : '未知图腾 B', 20102 : '未知图腾 C', 20103 : '未知图腾 D', 20104 : '未知图腾 E', 20105 : '未知图腾 F', 20106 : '未知图腾 G', 20107 : '未知图腾 H',
20108 : '未知图腾 I', 20109 : '未知图腾 J', 20110 : '未知图腾 K', 20111 : '未知图腾 L', 20112 : '未知图腾 M', 20113 : '未知图腾 N', 20114 : '未知图腾 O', 20115 : '未知图腾 P',
20116 : '未知图腾 Q', 20117 : '未知图腾 R', 20118 : '未知图腾 S', 20119 : '未知图腾 T', 20120 : '未知图腾 U', 20121 : '未知图腾 V', 20122 : '未知图腾 W', 20123 : '未知图腾 X',
20124 : '未知图腾 Y', 20125 : '未知图腾 Z', 20126 : '未知图腾 !', 20127 : '未知图腾 ?', 35101 : '飘浮泡泡·太阳的样子', 35102 : '飘浮泡泡·雨水的样子', 35103 : '飘浮泡泡·雪云的样子', 38601 : '代欧奇希斯·攻击形态',
38602 : '代欧奇希斯·防御形态', 38603 : '代欧奇希斯·速度形态', 41201 : '结草儿·砂土蓑衣', 41202 : '结草儿·垃圾蓑衣', 41301 : '结草贵妇·砂土蓑衣', 41302 : '结草贵妇·垃圾蓑衣', 42101 : '樱花儿·晴天形态', 42201 : '无壳海兔·东海',
42301 : '海兔兽·东海', 47901 : '洛托姆·加热形态', 47902 : '洛托姆·清洗形态', 47903 : '洛托姆·结冰形态', 47904 : '洛托姆·旋转形态', 47905 : '洛托姆·切割形态', 48701 : '骑拉帝纳·起源形态', 49201 : '谢米·天空形态',
49301 : '阿尔宙斯·火', 49302 : '阿尔宙斯·水', 49303 : '阿尔宙斯·草', 49304 : '阿尔宙斯·电', 49305 : '阿尔宙斯·冰', 49306 : '阿尔宙斯·格斗', 49307 : '阿尔宙斯·毒', 49308 : '阿尔宙斯·地面',
49309 : '阿尔宙斯·飞行', 49310 : '阿尔宙斯·超能力', 49311 : '阿尔宙斯·虫', 49312 : '阿尔宙斯·岩石', 49313 : '阿尔宙斯·幽灵', 49314 : '阿尔宙斯·龙', 49315 : '阿尔宙斯·恶', 49316 : '阿尔宙斯·钢',
49317 : '阿尔宙斯·妖精', 52101 : '高傲雉鸡·雌性的样子', 55001 : '野蛮鲈鱼·蓝条纹的样子', 55501 : '达摩狒狒·达摩模式', 58501 : '四季鹿·夏天的样子', 58502 : '四季鹿·秋天的样子', 58503 : '四季鹿·冬天的样子', 58601 : '萌芽鹿·夏天的样子',
58602 : '萌芽鹿·秋天的样子', 58603 : '萌芽鹿·冬天的样子', 59201 : '轻飘飘·雌性的样子', 59301 : '胖嘟嘟·雌性的样子', 64101 : '龙卷云·灵兽形态', 64201 : '雷电云·灵兽形态', 64501 : '土地云·灵兽形态', 64601 : '酋雷姆·暗黑酋雷姆',
64602 : '酋雷姆·焰白酋雷姆', 64801 : '美洛耶塔·舞步形态', 64901 : '盖诺赛克特·水流卡带', 64902 : '盖诺赛克特·闪电卡带', 64903 : '盖诺赛克特·火焰卡带', 64904 : '盖诺赛克特·冰冻卡带', 66601 : '彩粉蝶·群岛花纹', 66602 : '彩粉蝶·大陆花纹',
66603 : '彩粉蝶·高雅花纹', 66604 : '彩粉蝶·幻彩花纹', 66605 : '彩粉蝶·庭园花纹', 66606 : '彩粉蝶·荒野花纹', 66607 : '彩粉蝶·冰雪花纹', 66608 : '彩粉蝶·热带雨林花纹', 66609 : '彩粉蝶·大海花纹', 66610 : '彩粉蝶·摩登花纹',
66611 : '彩粉蝶·骤雨花纹', 66612 : '彩粉蝶·大洋花纹', 66613 : '彩粉蝶·球球花纹', 66614 : '彩粉蝶·雪国花纹', 66615 : '彩粉蝶·大河花纹', 66616 : '彩粉蝶·沙尘花纹', 66617 : '彩粉蝶·热带草原花纹', 66618 : '彩粉蝶·太阳花纹',
66619 : '彩粉蝶·雪原花纹', 66801 : '火炎狮·雌性的样子', 66901 : '花蓓蓓·黄花', 66902 : '花蓓蓓·橙花', 66903 : '花蓓蓓·蓝花', 66904 : '花蓓蓓·白花', 67001 : '花叶蒂·黄花', 67002 : '花叶蒂·橙花',
67003 : '花叶蒂·蓝花', 67004 : '花叶蒂·白花', 67101 : '花洁夫人·黄花', 67102 : '花洁夫人·橙花', 67103 : '花洁夫人·蓝花', 67104 : '花洁夫人·白花', 67601 : '多丽米亚·心形造型', 67602 : '多丽米亚·星形造型',
67603 : '多丽米亚·菱形造型', 67604 : '多丽米亚·淑女造型', 67605 : '多丽米亚·贵妇造型', 67606 : '多丽米亚·绅士造型', 67607 : '多丽米亚·女王造型', 67608 : '多丽米亚·歌舞伎造型', 67609 : '多丽米亚·国王造型', 67801 : '超能妙喵·雌性的样子',
68101 : '坚盾剑怪·刀剑形态', 70031 : '超级妙蛙花', 70061 : '超级喷火龙Ｘ', 70062 : '超级喷火龙Ｙ', 70091 : '超级水箭龟', 70151 : '超级大针蜂', 70181 : '超级大比鸟', 70651 : '超级胡地',
70801 : '超级呆壳兽', 70941 : '超级耿鬼', 71001 : '南瓜精·小尺寸', 71002 : '南瓜精·大尺寸', 71003 : '南瓜精·特大尺寸', 71101 : '南瓜怪人·小尺寸', 71102 : '南瓜怪人·大尺寸', 71103 : '南瓜怪人·特大尺寸',
71151 : '超级袋兽', 71271 : '超级凯罗斯', 71301 : '超级暴鲤龙', 71421 : '超级化石翼龙', 71501 : '超级超梦Ｘ', 71502 : '超级超梦Ｙ', 71811 : '超级电龙', 72001 : '胡帕·解放胡帕',
72081 : '超级大钢蛇', 72121 : '超级巨钳螳螂', 72141 : '超级赫拉克罗斯', 72291 : '超级黑鲁加', 72481 : '超级班基拉斯', 72541 : '超级蜥蜴王', 72571 : '超级火焰鸡', 72601 : '超级巨沼怪',
72821 : '超级沙奈朵', 73021 : '超级勾魂眼', 73031 : '超级大嘴娃', 73061 : '超级波士可多拉', 73081 : '超级恰雷姆', 73101 : '超级雷电兽', 73191 : '超级巨牙鲨', 73231 : '超级喷火驼',
73341 : '超级七夕青鸟', 73541 : '超级诅咒娃娃', 73591 : '超级阿勃梭鲁', 73621 : '超级冰鬼护', 73731 : '超级暴飞龙', 73761 : '超级巨金怪', 73801 : '超级拉帝亚斯', 73811 : '超级拉帝欧斯',
73821 : '原始盖欧卡', 73831 : '原始固拉多', 73841 : '超级烈空坐', 74281 : '超级长耳兔', 74451 : '超级烈咬陆鲨', 74481 : '超级路卡利欧', 74601 : '超级暴雪王', 74751 : '超级艾路雷朵',
75311 : '超级差不多娃娃', 77191 : '超级蒂安希', 90025 : '皮卡丘', 90125 : '圣诞皮卡丘', 90225 : '插画家皮卡丘'
};
var MON_CN = ["妙蛙种子","妙蛙草","妙蛙花","小火龙","火恐龙","喷火龙","杰尼龟","卡咪龟","水箭龟","绿毛虫","铁甲蛹","巴大蝶","独角虫","铁壳蛹","大针蜂","波波","比比鸟","大比鸟","小拉达","拉达","烈雀","大嘴雀","阿柏蛇","阿柏怪","皮卡丘","雷丘","穿山鼠","穿山王","尼多兰","尼多娜","尼多后","尼多朗","尼多力诺","尼多王","皮皮","皮可西","六尾","九尾","胖丁","胖可丁","超音蝠","大嘴蝠","走路草","臭臭花","霸王花","派拉斯","派拉斯特","毛球","摩鲁蛾","地鼠","三地鼠","喵喵","猫老大","可达鸭","哥达鸭","猴怪","火暴猴","卡蒂狗","风速狗","蚊香蝌蚪","蚊香君","蚊香泳士","凯西","勇基拉","胡地","腕力","豪力","怪力","喇叭芽","口呆花","大食花","玛瑙水母","毒刺水母","小拳石","隆隆石","隆隆岩","小火马","烈焰马","呆呆兽","呆壳兽","小磁怪","三合一磁怪","大葱鸭","嘟嘟","嘟嘟利","小海狮","白海狮","臭泥","臭臭泥","大舌贝","刺甲贝","鬼斯","鬼斯通","耿鬼","大岩蛇","催眠貘","引梦貘人","大钳蟹","巨钳蟹","霹雳电球","顽皮雷弹","蛋蛋","椰蛋树","卡拉卡拉","嘎啦嘎啦","飞腿郎","快拳郎","大舌头","瓦斯弹","双弹瓦斯","独角犀牛","钻角犀兽","吉利蛋","蔓藤怪","袋兽","墨海马","海刺龙","角金鱼","金鱼王","海星星","宝石海星","魔墙人偶","飞天螳螂","迷唇姐","电击兽","鸭嘴火兽","凯罗斯","肯泰罗","鲤鱼王","暴鲤龙","拉普拉斯","百变怪","伊布","水伊布","雷伊布","火伊布","多边兽","菊石兽","多刺菊石兽","化石盔","镰刀盔","化石翼龙","卡比兽","急冻鸟","闪电鸟","火焰鸟","迷你龙","哈克龙","快龙","超梦","梦幻","菊草叶","月桂叶","大竺葵","火球鼠","火岩鼠","火暴兽","小锯鳄","蓝鳄","大力鳄","尾立","大尾立","咕咕","猫头夜鹰","芭瓢虫","安瓢虫","圆丝蛛","阿利多斯","叉字蝠","灯笼鱼","电灯怪","皮丘","皮宝宝","宝宝丁","波克比","波克基古","天然雀","天然鸟","咩利羊","茸茸羊","电龙","美丽花","玛力露","玛力露丽","树才怪","蚊香蛙皇","毽子草","毽子花","毽子棉","长尾怪手","向日种子","向日花怪","蜻蜻蜓","乌波","沼王","太阳伊布","月亮伊布","黑暗鸦","呆呆王","梦妖","未知图腾","果然翁","麒麟奇","榛果球","佛烈托斯","土龙弟弟","天蝎","大钢蛇","布鲁","布鲁皇","千针鱼","巨钳螳螂","壶壶","赫拉克罗斯","狃拉","熊宝宝","圈圈熊","熔岩虫","熔岩蜗牛","小山猪","长毛猪","太阳珊瑚","铁炮鱼","章鱼桶","信使鸟","巨翅飞鱼","盔甲鸟","戴鲁比","黑鲁加","刺龙王","小小象","顿甲","多边兽2型","惊角鹿","图图犬","无畏小子","战舞郎","迷唇娃","电击怪","鸭嘴宝宝","大奶罐","幸福蛋","雷公","炎帝","水君","幼基拉斯","沙基拉斯","班基拉斯","洛奇亚","凤王","时拉比","木守宫","森林蜥蜴","蜥蜴王","火稚鸡","力壮鸡","火焰鸡","水跃鱼","沼跃鱼","巨沼怪","土狼犬","大狼犬","蛇纹熊","直冲熊","刺尾虫","甲壳茧","狩猎凤蝶","盾甲茧","毒粉蛾","莲叶童子","莲帽小童","乐天河童","橡实果","长鼻叶","狡猾天狗","傲骨燕","大王燕","长翅鸥","大嘴鸥","拉鲁拉丝","奇鲁莉安","沙奈朵","溜溜糖球","雨翅蛾","蘑蘑菇","斗笠菇","懒人獭","过动猿","请假王","土居忍士","铁面忍者","脱壳忍者","咕妞妞","吼爆弹","爆音怪","幕下力士","铁掌力士","露力丽","朝北鼻","向尾喵","优雅猫","勾魂眼","大嘴娃","可可多拉","可多拉","波士可多拉","玛沙那","恰雷姆","落雷兽","雷电兽","正电拍拍","负电拍拍","电萤虫","甜甜萤","毒蔷薇","溶食兽","吞食兽","利牙鱼","巨牙鲨","吼吼鲸","吼鲸王","呆火驼","喷火驼","煤炭龟","跳跳猪","噗噗猪","晃晃斑","大颚蚁","超音波幼虫","沙漠蜻蜓","刺球仙人掌","梦歌仙人掌","青绵鸟","七夕青鸟","猫鼬斩","饭匙蛇","月石","太阳岩","泥泥鳅","鲶鱼王","龙虾小兵","铁螯龙虾","天秤偶","念力土偶","触手百合","摇篮百合","太古羽虫","太古盔甲","丑丑鱼","美纳斯","飘浮泡泡","变隐龙","怨影娃娃","诅咒娃娃","夜巡灵","彷徨夜灵","热带龙","风铃铃","阿勃梭鲁","小果然","雪童子","冰鬼护","海豹球","海魔狮","帝牙海狮","珍珠贝","猎斑鱼","樱花鱼","古空棘鱼","爱心鱼","宝贝龙","甲壳龙","暴飞龙","铁哑铃","金属怪","巨金怪","雷吉洛克","雷吉艾斯","雷吉斯奇鲁","拉帝亚斯","拉帝欧斯","盖欧卡","固拉多","烈空坐","基拉祈","代欧奇希斯","草苗龟","树林龟","土台龟","小火焰猴","猛火猴","烈焰猴","波加曼","波皇子","帝王拿波","姆克儿","姆克鸟","姆克鹰","大牙狸","大尾狸","圆法师","音箱蟀","小猫怪","勒克猫","伦琴猫","含羞苞","罗丝雷朵","头盖龙","战槌龙","盾甲龙","护城龙","结草儿","结草贵妇","绅士蛾","三蜜蜂","蜂女王","帕奇利兹","泳圈鼬","浮潜鼬","樱花宝","樱花儿","无壳海兔","海兔兽","双尾怪手","飘飘球","随风球","卷卷耳","长耳兔","梦妖魔","乌鸦头头","魅力喵","东施喵","铃铛响","臭鼬噗","坦克臭鼬","铜镜怪","青铜钟","盆才怪","魔尼尼","小福蛋","聒噪鸟","花岩怪","圆陆鲨","尖牙陆鲨","烈咬陆鲨","小卡比兽","利欧路","路卡利欧","沙河马","河马兽","钳尾蝎","龙王蝎","不良蛙","毒骷蛙","尖牙笼","荧光鱼","霓虹鱼","小球飞鱼","雪笠怪","暴雪王","玛狃拉","自爆磁怪","大舌舔","超甲狂犀","巨蔓藤","电击魔兽","鸭嘴炎兽","波克基斯","远古巨蜓","叶伊布","冰伊布","天蝎王","象牙猪","多边兽乙型","艾路雷朵","大朝北鼻","黑夜魔灵","雪妖女","洛托姆","由克希","艾姆利多","亚克诺姆","帝牙卢卡","帕路奇亚","席多蓝恩","雷吉奇卡斯","骑拉帝纳","克雷色利亚","霏欧纳","玛纳霏","达克莱伊","谢米","阿尔宙斯","比克提尼","藤藤蛇","青藤蛇","君主蛇","暖暖猪","炒炒猪","炎武王","水水獭","双刃丸","大剑鬼","探探鼠","步哨鼠","小约克","哈约克","长毛狗","扒手猫","酷豹","花椰猴","花椰猿","爆香猴","爆香猿","冷水猴","冷水猿","食梦梦","梦梦蚀","豆豆鸽","咕咕鸽","高傲雉鸡","斑斑马","雷电斑马","石丸子","地幔岩","庞岩怪","滚滚蝙蝠","心蝙蝠","螺钉地鼠","龙头地鼠","差不多娃娃","搬运小匠","铁骨土人","修建老匠","圆蝌蚪","蓝蟾蜍","蟾蜍王","投摔鬼","打击鬼","虫宝包","宝包茧","保姆虫","百足蜈蚣","车轮球","蜈蚣王","木棉球","风妖精","百合根娃娃","裙儿小姐","野蛮鲈鱼","黑眼鳄","混混鳄","流氓鳄","火红不倒翁","达摩狒狒","沙铃仙人掌","石居蟹","岩殿居蟹","滑滑小子","头巾混混","象征鸟","哭哭面具","迭失棺","原盖海龟","肋骨海龟","始祖小鸟","始祖大鸟","破破袋","灰尘山","索罗亚","索罗亚克","泡沫栗鼠","奇诺栗鼠","哥德宝宝","哥德小童","哥德小姐","单卵细胞球","双卵细胞球","人造细胞卵","鸭宝宝","舞天鹅","迷你冰","多多冰","双倍多多冰","四季鹿","萌芽鹿","电飞鼠","盖盖虫","骑士蜗牛","哎呀球菇","败露球菇","轻飘飘","胖嘟嘟","保姆曼波","电电虫","电蜘蛛","种子铁球","坚果哑铃","齿轮儿","齿轮组","齿轮怪","麻麻小鱼","麻麻鳗","麻麻鳗鱼王","小灰怪","大宇怪","烛光灵","灯火幽灵","水晶灯火灵","牙牙","斧牙龙","双斧战龙","喷嚏熊","冻原熊","几何雪花","小嘴蜗","敏捷虫","泥巴鱼","功夫鼬","师父鼬","赤面龙","泥偶小人","泥偶巨人","驹刀小兵","劈斩司令","爆炸头水牛","毛头小鹰","勇士雄鹰","秃鹰丫头","秃鹰娜","熔蚁兽","铁蚁","单首龙","双首暴龙","三首恶龙","燃烧虫","火神蛾","勾帕路翁","代拉基翁","毕力吉翁","龙卷云","雷电云","莱希拉姆","捷克罗姆","土地云","酋雷姆","凯路迪欧","美洛耶塔","盖诺赛克特","哈力栗","胖胖哈力","布里卡隆","火狐狸","长尾火狐","妖火红狐","呱呱泡蛙","呱头蛙","甲贺忍蛙","掘掘兔","掘地兔","小箭雀","火箭雀","烈箭鹰","粉蝶虫","粉蝶蛹","彩粉蝶","小狮狮","火炎狮","花蓓蓓","花叶蒂","花洁夫人","坐骑小羊","坐骑山羊","顽皮熊猫","霸道熊猫","多丽米亚","妙喵","超能妙喵","独剑鞘","双剑鞘","坚盾剑怪","粉香香","芳香精","绵绵泡芙","胖甜妮","好啦鱿","乌贼王","龟脚脚","龟足巨铠","垃垃藻","毒藻龙","铁臂枪虾","钢炮臂虾","伞电蜥","光电伞蜥","宝宝暴龙","怪颚龙","冰雪龙","冰雪巨龙","仙子伊布","摔角鹰人","咚咚鼠","小碎钻","黏黏宝","黏美儿","黏美龙","钥圈儿","小木灵","朽木妖","南瓜精","南瓜怪人","冰宝","冰岩怪","嗡蝠","音波龙","哲尔尼亚斯","伊裴尔塔尔","基格尔德","蒂安希","胡帕","波尔凯尼恩","木木枭","投羽枭","狙射树枭","火斑喵","炎热喵","炽焰咆哮虎","球球海狮","花漾海狮","西狮海壬","小笃儿","喇叭啄鸟","铳嘴大鸟","猫鼬少","猫鼬探长","强颚鸡母虫","虫电宝","锹农炮虫","好胜蟹","好胜毛蟹","花舞鸟","萌虻","蝶结萌虻","岩狗狗","鬃岩狼人","弱丁鱼","好坏星","超坏星","泥驴仔","重泥挽马","滴蛛","滴蛛霸","伪螳草","兰螳花","睡睡菇","灯罩夜菇","夜盗火蜥","焰后蜥","童偶熊","穿着熊","甜竹竹","甜舞妮","甜冷美后","花疗环环","智挥猩","投掷猴","胆小虫","具甲武者","沙丘娃","噬沙堡爷","拳海参","属性：空","银伴战兽","小陨星","树枕尾熊","爆焰龟兽","托戈德玛尔","谜拟丘","磨牙彩皮鱼","老翁龙","破破舵轮","心鳞宝","鳞甲龙","杖尾鳞甲龙","卡璞・鸣鸣","卡璞・蝶蝶","卡璞・哞哞","卡璞・鳍鳍","科斯莫古","科斯莫姆","索尔迦雷欧","露奈雅拉","虚吾伊德","爆肌蚊","费洛美螂","电束木","铁火辉夜","纸御剑","恶食大王","奈克洛兹玛","玛机雅娜","玛夏多","毒贝比","四颚针龙","垒磊石","砰头小丑","捷拉奥拉","美录坦","美录梅塔","敲音猴","啪咚猴","轰擂金刚猩","炎兔儿","腾蹴小将","闪焰王牌","泪眼蜥","变涩蜥","千面避役","贪心栗鼠","藏饱栗鼠","稚山雀","蓝鸦","钢铠鸦","索侦虫","天罩虫","以欧路普","狡小狐","猾大狐","幼棉棉","白蓬蓬","毛辫羊","毛毛角羊","咬咬龟","暴噬龟","来电汪","逐电犬","小炭仔","大炭车","巨炭山","啃果虫","苹裹龙","丰蜜龙","沙包蛇","沙螺蟒","古月鸟","刺梭鱼","戽斗尖梭","电音婴","颤弦蝾螈","烧火蚣","焚焰蚣","拳拳蛸","八爪武师","来悲茶","怖思壶","迷布莉姆","提布莉姆","布莉姆温","捣蛋小妖","诈唬魔","长毛巨魔","堵拦熊","喵头目","魔灵珊瑚","葱游兵","踏冰人偶","迭失板","小仙奶","霜奶仙","列阵兵","啪嚓海胆","雪吞虫","雪绒蛾","巨石丁","冰砌鹅","爱管侍","莫鲁贝可","铜象","大王铜象","雷鸟龙","雷鸟海兽","鳃鱼龙","鳃鱼海兽","铝钢龙","多龙梅西亚","多龙奇","多龙巴鲁托","苍响","藏玛然特","无极汰那","熊徒弟","武道熊师","萨戮德","雷吉艾勒奇","雷吉铎拉戈","雪暴马","灵幽马","蕾冠王","诡角鹿","劈斧螳螂","月月熊","幽尾玄鱼","大狃拉","万针鱼","眷恋云","新叶喵","蒂蕾喵","魔幻假面喵","呆火鳄","炙烫鳄","骨纹巨声鳄","润水鸭","涌跃鸭","狂欢浪舞鸭","爱吃豚","飘香豚","团珠蛛","操陷蛛","豆蟋蟀","烈腿蝗","布拨","布土拨","巴布土拨","一对鼠","一家鼠","狗仔包","麻花犬","迷你芙","奥利纽","奥利瓦","怒鹦哥","盐石宝","盐石垒","盐石巨灵","炭小侍","红莲铠骑","苍炎刃鬼","光蚪仔","电肚蛙","电海燕","大电海燕","偶叫獒","獒教父","滋汁鼹","涂标客","纳噬草","怖纳噬草","原野水母","陆地水母","毛崖蟹","热辣娃","狠辣椒","虫滚泥","虫甲圣","飘飘雏","超能艳鸵","小锻匠","巧锻匠","巨锻匠","海地鼠","三海地鼠","下石鸟","波普海豚","海豚侠","噗隆隆","普隆隆姆","摩托蜥","拖拖蚓","晶光芽","晶光花","墓仔狗","墓扬犬","缠红鹤","走鲸","浩大鲸","轻身鳕","吃吼霸","米立龙","弃世猴","土王","奇麒麟","土龙节节","仆刀将军","雄伟牙","吼叫尾","猛恶菇","振翼发","爬地翅","沙铁皮","铁辙迹","铁包袱","铁臂膀","铁脖颈","铁毒蛾","铁荆棘","凉脊龙","冻脊龙","戟脊龙","索财灵","赛富豪","古简蜗","古剑豹","古鼎鹿","古玉鱼","轰鸣月","铁武者","故勒顿","密勒顿","波荡水","铁斑叶","裹蜜虫","斯魔茶","来悲粗茶","够赞狗","愿增猿","吉雉鸡","厄诡椪","铝钢桥龙","蜜集大蛇","破空焰","猛雷鼓","铁磐岩","铁头壳","太乐巴戈斯","桃歹郎"]; window.__pcltSpeciesNames = MON_CN;
var REGION_CN = { kanto: '关都', johto: '城都', hoenn: '丰缘', sinnoh: '神奥', unova: '合众', kalos: '卡洛斯' };
var CH_PLACE = {
"kanto|Forêt de Jade": 0, "kanto|Route 3": 1, "kanto|Route 9": 3, "kanto|Route 1": 0,
"kanto|Pont Pépite": 1, "johto|Parc Naturel": 17, "johto|Route 33": 15, "johto|Route 42": 20,
"hoenn|Route 101": 31, "hoenn|Route 119": 37, "hoenn|Routes 102-103": 31, "hoenn|Route 104": 31,
"hoenn|Grotte Granite": 32, "sinnoh|Square Paisible": 50, "sinnoh|Pré de Floraville": 49,
"kanto|Tour Pokémon": 4, "johto|Phare d'Oliville": 19, "hoenn|Sommet du Mont Mémoria": 38,
"hoenn|Route 112": 34, "sinnoh|Route 209": 51
};
var CH_NAME = {
"kanto|Badge Âme": 4, "johto|Lac Colère": 20, "hoenn|Badge Plume": 37,
"sinnoh|Badge Glaçon": 55, "kanto|Badge Roche": 0, "hoenn|Badge Dynamo": 33,
"hoenn|Mont Chimnée": 35, "hoenn|Mont Mémoria": 38, "hoenn|Badge Esprit": 39,
"kalos|Badge Végétal": 89
};
function u32(x) { return x >>> 0; }
function imul(a, b) { return (Math.imul(a, b) >>> 0); }
function hash(str) {
var qe = u32(1779033703 ^ ((SEEDNUM[0] << 16) | SEEDNUM[1]));
var fe = u32(3144134277 ^ ((SEEDNUM[2] << 16) | SEEDNUM[3]));
for (var i = 0; i < str.length; i++) {
var c = str.charCodeAt(i);
qe = imul(qe ^ c, 2654435761);
fe = imul(fe ^ c, 1597334677);
}
qe = imul(qe ^ (qe >>> 16), 2246822507) ^ imul(fe ^ (fe >>> 13), 3266489909);
fe = imul(fe ^ (fe >>> 16), 2246822507) ^ imul(qe ^ (qe >>> 13), 3266489909);
return (4294967296 * (2097151 & fe) + (qe >>> 0)) / 9007199254740992;
}
var SEED = null;
function roll(tag, counter, idx) { return hash(SEED + '|' + tag + '|' + counter + '|' + idx); }
var SLOT_MS = 3600000;
var MEGA_EVENT = 0.075;
function wHash(str) {
var X = 2166136261;
for (var i = 0; i < str.length; i++) {
X = Math.imul(X ^ str.charCodeAt(i), 16777619);
}
X ^= X >>> 16; X = Math.imul(X, 2246822507);
X ^= X >>> 13; X = Math.imul(X, 3266489909);
X ^= X >>> 16;
return (X >>> 0) / 4294967296;
}
var MEGA_BOSS = {};
BOSSES.forEach(function (e) { if (e && e.key) MEGA_BOSS[e.key] = e; });
function megaOn(key, slot) {
var n = 0;
while (n < 16 && wHash('mraid:' + key + '|' + (slot - n)) < MEGA_EVENT) n++;
return n % 2 === 1;
}
function megaBossWeatherPlace(e) {
if (!e || !e.at || !e.at.length) return '';
for (var i = 0; i < e.at.length; i++) if (WX_PLACES[e.at[i]]) return e.at[i];
return '';
}
function megaBossOn(key, slot) {
if (megaOn(key, slot)) return true;
var e = MEGA_BOSS[key];
if (!e || (e.when !== 'rain' && e.when !== 'snow')) return false;
var place = megaBossWeatherPlace(e);
return !!place && wxAt(place, slot) === e.when;
}
function megaBuffExtends(slot) {
try {
var save = readSave();
if (!save) return false;
var X = save.buffs && save.buffs.roam;
if (!X) return false;
if (X.side === 'from' && save.link && save.link.side === 'to') return false;
var A = window.__pcAPI, C = (A && A.CONFIG) || {};
var stack = Number(C.BUFF_STACK) || 8, bmin = Number(C.BUFF_MIN) || 60;
var ge = SLOT_MS, ee = slot * ge;
var st = X.at != null ? X.at : X.until - stack * bmin * 60000;
var ranges = [[st, X.until]];
if (X.was) ranges.push(X.was);
return ranges.some(function (q) { return q && q[0] < ee + ge && q[1] > ee; });
} catch (e) { return false; }
}
function megaBossNow(key, slot) {
if (megaBossOn(key, slot)) return true;
return megaBuffExtends(slot - 1) && megaBossOn(key, slot - 1);
}
function slotNow() { return Math.floor(Date.now() / SLOT_MS); }
function todayWindows(key) {
var d = new Date();
d.setHours(0, 0, 0, 0);
var base = d.getTime();
var out = [];
var start = null;
for (var h = 0; h < 24; h++) {
var slot = Math.floor((base + h * SLOT_MS) / SLOT_MS);
var on = megaBossNow(key, slot);
if (on && start === null) start = h;
if (!on && start !== null) { out.push([start, h]); start = null; }
}
if (start !== null) out.push([start, 24]);
return out;
}
function aliveWin(ranges) {
var h = new Date().getHours();
return ranges.filter(function (r) { return r[1] > h; });
}
function fmtWin(ranges) {
return ranges.map(function (r) {
var a = (r[0] < 10 ? '0' : '') + r[0] + ':00';
var b = (r[1] < 10 ? '0' : '') + r[1] + ':00';
return a + '–' + b;
}).join('、');
}
var WX_PLACES = {"Lac Colère":{"ch":20,"name":"Lac Colère","bg":"lake","indoor":false,"forced":["storm"],"V":{"rain":3.0,"storm":1.0},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"Parc Safari":{"ch":4,"name":"Parc Safari","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":8.0,"storm":2.0}},"Route 1":{"ch":0,"name":"Route 1","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"Route 110":{"ch":33,"name":"Route 110","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":6.0,"sun":6.0,"storm":2.0}},"Route 114":{"ch":35,"name":"Route 114","bg":"mountain","indoor":false,"forced":null,"V":{"sun":1.0,"rain":2.0,"storm":0.5},"B":{"sun":3.0,"rain":5.0,"storm":1.5}},"Route 12-13":{"ch":4,"name":"Route 12-13","bg":"lake","indoor":false,"forced":null,"V":{"rain":3.0,"storm":1.0},"B":{"rain":8.0,"storm":2.0}},"Route 120":{"ch":37,"name":"Route 120","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"sun":1.0,"storm":0.5},"B":{"rain":15.0,"sun":5.0,"storm":4.5}},"Route 124":{"ch":39,"name":"Route 124","bg":"pier","indoor":false,"forced":null,"V":{"rain":3.0,"sun":1.0,"storm":1.0},"B":{"rain":6.0,"sun":5.0,"storm":1.5}},"Route 2":{"ch":0,"name":"Route 2","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"Route 216":{"ch":55,"name":"Route 216","bg":"mountain","indoor":false,"forced":null,"V":{"snow":8.0,"blizzard":1.0},"B":{"snow":16.0,"blizzard":17.0}},"Route 217":{"ch":55,"name":"Route 217","bg":"mountain","indoor":false,"forced":null,"V":{"blizzard":6.0,"snow":2.0},"B":{"snow":16.0,"blizzard":17.0}},"Sommet du Mont Mémoria":{"ch":38,"name":"Sommet du Mont Mémoria","bg":"mountain","indoor":false,"forced":null,"V":{"fog":3.0,"rain":1.0,"snow":1.0},"B":{"rain":8.0,"sun":5.0,"storm":2.0,"fog":3.0,"snow":1.0}},"Tour Maîtrise":{"ch":89,"name":"Tour Maîtrise","bg":"town","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0},"B":{"sun":7.0,"rain":4.0,"storm":1.0}},"hoenn:Grotte Granite":{"ch":32,"name":"Grotte Granite","bg":"cave","indoor":false,"forced":null,"V":null,"B":{"rain":5.0,"sun":3.0,"storm":1.5}},"hoenn:Route 101":{"ch":31,"name":"Route 101","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Route 104":{"ch":31,"name":"Route 104","bg":"beach","indoor":false,"forced":null,"V":{"sun":3.0,"rain":1.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Route 112":{"ch":34,"name":"Route 112","bg":"mountain","indoor":false,"forced":null,"V":{"sun":2.0,"rain":1.0,"storm":0.5},"B":{"rain":4.0,"sun":7.0,"storm":1.5,"ash":4.0}},"hoenn:Route 119":{"ch":37,"name":"Route 119","bg":"forest","indoor":false,"forced":null,"V":{"rain":4.0,"storm":1.5,"sun":0.5},"B":{"rain":15.0,"sun":5.0,"storm":4.5}},"hoenn:Routes 102-103":{"ch":31,"name":"Routes 102-103","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Sommet du Mont Mémoria":{"ch":38,"name":"Sommet du Mont Mémoria","bg":"mountain","indoor":false,"forced":null,"V":{"fog":3.0,"rain":1.0,"snow":1.0},"B":{"rain":8.0,"sun":5.0,"storm":2.0,"fog":3.0,"snow":1.0}},"johto:Parc Naturel":{"ch":17,"name":"Parc Naturel","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"johto:Phare d'Oliville":{"ch":19,"name":"Phare d'Oliville","bg":"town","indoor":true,"forced":null,"V":{"rain":2.0},"B":{"rain":2.0,"storm":0.5}},"johto:Route 33":{"ch":15,"name":"Route 33","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":4.0,"storm":1.0}},"johto:Route 42":{"ch":20,"name":"Route 42","bg":"mountain","indoor":false,"forced":["storm"],"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Forêt de Jade":{"ch":0,"name":"Forêt de Jade","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"kanto:Pont Pépite":{"ch":1,"name":"Pont Pépite","bg":"lake","indoor":false,"forced":null,"V":{"rain":3.0,"storm":1.0},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Route 1":{"ch":0,"name":"Route 1","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"kanto:Route 3":{"ch":1,"name":"Route 3","bg":"mountain","indoor":false,"forced":null,"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Route 9":{"ch":3,"name":"Route 9","bg":"mountain","indoor":false,"forced":null,"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":8.0,"snow":2.0,"storm":2.0}},"kanto:Tour Pokémon":{"ch":4,"name":"Tour Pokémon","bg":"cave","indoor":false,"forced":null,"V":null,"B":{"rain":8.0,"storm":2.0}},"sinnoh:Pré de Floraville":{"ch":49,"name":"Pré de Floraville","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0,"storm":0.5},"B":{"rain":16.0,"sun":4.75,"storm":5.0}},"sinnoh:Route 209":{"ch":51,"name":"Route 209","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0,"storm":0.5},"B":{"rain":10.0,"sun":2.0,"storm":1.0,"fog":1.0}},"sinnoh:Square Paisible":{"ch":50,"name":"Square Paisible","bg":"town","indoor":false,"forced":null,"V":{"rain":2.0,"sun":0.5},"B":{"rain":8.0,"sun":2.5,"snow":4.0,"storm":1.5}}};
var WX_TRANSLATE = {"rain":["snow"],"storm":["rain","snow"],"snow":["rain","blizzard"],"sun":[],"sand":[],"ash":[],"fog":[],"blizzard":["snow","rain"],"breeze":[],"gale":[]};
var WX_TYPES = {"rain":{"daylight":false},"storm":{"daylight":false},"sun":{"daylight":true},"sand":{"daylight":false},"snow":{"daylight":false},"ash":{"daylight":false},"fog":{"daylight":false},"blizzard":{"daylight":false},"breeze":{"daylight":false},"gale":{"daylight":false}};
var WX_CHANCE = 0.54;
var WX_WEATHER = { rain: 1, storm: 1, sun: 1, fog: 1, snow: 1, blizzard: 1, gale: 1, sand: 1, ash: 1, breeze: 1 };
function wxNightSlot(slot) {
var h = new Date(slot * SLOT_MS).getHours();
return h >= 20 || h < 8;
}
function wxPick(type, V, night) {
function ok(t) { return !!(V[t] && !(night && WX_TYPES[t] && WX_TYPES[t].daylight)); }
if (ok(type)) return type;
var tr = WX_TRANSLATE[type] || [];
for (var i = 0; i < tr.length; i++) if (ok(tr[i])) return tr[i];
return null;
}
function wxAt(key, slot) {
var p = WX_PLACES[key];
if (!p || !p.V || p.indoor) return null;
if (p.forced && p.forced.length) {
return p.forced[((slot % p.forced.length) + p.forced.length) % p.forced.length];
}
var z = 'ch' + p.ch;
var n = 0;
while (n < 64 && wHash(z + '|' + (slot - n)) < WX_CHANCE) n++;
if (n % 2 === 0) return null;
var night = wxNightSlot(slot);
var y = p.B || p.V;
var keys = Object.keys(y).filter(function (k) { return !(night && WX_TYPES[k] && WX_TYPES[k].daylight); });
if (!keys.length) return null;
var total = keys.reduce(function (a, k) { return a + y[k]; }, 0);
var r = wHash(slot + '|' + z) * total;
var pick = keys[0];
for (var i = 0; i < keys.length; i++) {
r -= y[keys[i]];
if (r <= 0) { pick = keys[i]; break; }
}
return wxPick(pick, p.V, night);
}
function wxWindows(key, target) {
var d = new Date();
d.setHours(0, 0, 0, 0);
var base = d.getTime();
var out = [];
var start = null;
for (var h = 0; h < 24; h++) {
var slot = Math.floor((base + h * SLOT_MS) / SLOT_MS);
var on = wxAt(key, slot) === target;
if (on && start === null) start = h;
if (!on && start !== null) { out.push([start, h]); start = null; }
}
if (start !== null) out.push([start, 24]);
return out;
}
var lastRowEl = null;
function clearWarn() {
if (!statusEl) return;
statusEl.classList.remove('warn');
clearTimeout(warnStatus._t);
}
function sayWarn(t) {
say(t);
warnStatus();
}
function sayLongWarn(t) {
sayLong(t);
warnStatus();
}
function warnStatus() {
if (!statusEl) return;
statusEl.classList.add('warn');
clearTimeout(warnStatus._t);
warnStatus._t = setTimeout(function () { statusEl.classList.remove('warn'); }, 3000);
}
function sayLong(t) {
if (!statusEl) return;
clearWarn();
statusEl.textContent = t;
clearTimeout(sayLong._t);
sayLong._t = setTimeout(function () {
if (statusEl.textContent === t) defaultStatus();
}, 10000);
}
function readSave() {
try {
var raw = localStorage.getItem(SAVE_KEY);
return raw ? JSON.parse(raw) : null;
} catch (e) { return null; }
}
function esc(s) {
return String(s).replace(/[&<>"]/g, function (c) {
return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
});
}
function hasGem(kind, gem, save) {
var store = (save.mega || {})[kind] || {};
var v = store[gem];
return v ? (Number(v[0]) || 0) + (Number(v[1]) || 0) > 0 : false;
}
function ownBoth(gem, save) { return hasGem('g', gem, save) && hasGem('s', gem, save); }
function nextWild(e, save) {
var tag = e.tag || (Array.isArray(e.gem) ? e.gem[0] : e.gem);
var start = Number((((save.mega || {}).n || {})[tag]) || 0);
var list = [].concat(e.gem);
var ndStore = (save.mega || {}).nd || {};
var fromMap = { 0.01: 100, 0.015: 75, 0.03: 50 };
var from = fromMap[e.rate] != null ? fromMap[e.rate] : Math.round(1.5 / e.rate);
var dry = ndStore[tag] != null && isFinite(+ndStore[tag]) ? Number(ndStore[tag]) : (list.some(function (g) { return hasGem('g', g, save) || hasGem('s', g, save); }) ? 0 : start);
for (var c = start; c < start + 20000; c++) {
var chance = Math.min(1, e.rate + Math.max(0, dry + 2 - from) * 0.005);
if (roll('gem:' + tag, c, 0) >= chance) { dry++; continue; }
var pool = list.filter(function (g) { return !ownBoth(g, save); });
if (!pool.length) return null;
var g = pool[Math.min(pool.length - 1, Math.floor(roll('gem:' + tag, c, 1) * pool.length))];
var shiny = hasGem('g', g, save) ? true : hasGem('s', g, save) ? false : roll('gem:' + tag, c, 2) < 0.1;
return { dist: c - start, gem: g, shiny: shiny };
}
return null;
}
function nextSpot(e, save) {
var gem = e.gem; var waiting = ((save.mega || {}).wait || {}); if (Object.prototype.hasOwnProperty.call(waiting, gem)) { var isShiny = !!waiting[gem]; return { dist: -1, gem: gem, shiny: isShiny, waitBattles: 0, pending: true, nextText: '已出' + (isShiny ? '异色' : '普通') + ' · 待领取' }; }
var start = Number((((save.mega || {}).q || {})[gem]) || 0);
var qdRaw = ((save.mega || {}).qd || {})[gem];
var ownedAny = hasGem('g', gem, save) || hasGem('s', gem, save);
var qd = qdRaw != null && isFinite(+qdRaw) ? Number(qdRaw) : (ownedAny ? 0 : Math.max(0, Math.floor(start)));
for (var c = start; c < start + 20000; c++) {
var chance = Math.min(1, 0.01 + Math.max(0, qd + 2 - 35) * 0.005);
if (roll('spot:' + gem, c, 0) >= chance) { qd++; continue; }
var shiny = hasGem('g', gem, save) ? true : hasGem('s', gem, save) ? false : roll('spot:' + gem, c, 1) < 0.1;
if (hasGem(shiny ? 's' : 'g', gem, save)) continue;
var qb = Number((((save.mega || {}).qb || {})[gem]) || 0);
var battles = Number((save.stats || {}).battles || 0);
return { dist: c - start, gem: gem, shiny: shiny, waitBattles: Math.max(0, qb + 15 - battles) };
}
return null;
}
function nextBoss(e, save) {
var key = e.key;
var start = Number((((save.mega || {}).r || {})[key]) || 0);
var dry = (((save.mega || {}).dry || {})[key]) || null;
var n = dry ? (Number(dry.n) || 0) : start;
var sDry = dry ? (Number(dry.s) || 0) : Math.floor(start * 0.1);
var ownN = hasGem('g', key, save), ownS = hasGem('s', key, save);
if (ownN && ownS) return null;
for (var c = start; c < start + 20000; c++) {
var bs = ownN || !!e.shiny || roll('mraid:' + key, c, 0) < 0.1;
var chance;
if (e.gem != null) {
chance = e.gem;
} else {
var me = (bs ? sDry : n) + 2;
var from = bs ? 10 : 30, step = bs ? 0.01 : 0.005;
chance = Math.min(1, 0.03 + Math.max(0, me - from) * step);
}
var hit = roll('mraid:' + key, c, 1) < chance;
var owned = bs ? ownS : ownN;
if (hit && !owned) return { dist: c - start, gem: key, shiny: bs };
if (!owned) {
if (hit) { if (bs) sDry = 0; else n = 0; }
else { if (bs) sDry++; else n++; }
}
}
return null;
}
var GEODE_KEYS = ['aerodactylite', 'steelixite', 'sablenite'];
function simulateGeodes(save, maxOpens) {
var under = save.under || {};
var opened = Number((under.opened || [])[4]) || 0;
var owned = {};
GEODE_KEYS.forEach(function (k) {
owned[k] = { g: hasGem('g', k, save), s: hasGem('s', k, save) };
});
var anyOwned = GEODE_KEYS.some(function (k) { return owned[k].g || owned[k].s; });
var stoneDry = anyOwned ? 0 : opened;
if (typeof under.stoneDry === 'number' && isFinite(under.stoneDry)) stoneDry = under.stoneDry;
var out = [];
for (var i = 0; i < maxOpens; i++) {
var k = opened + i;
var chance = Math.min(1, 0.1 + Math.max(0, stoneDry + 2 - 10) * 0.025);
if (roll('geode4', k, 20) >= chance) { stoneDry++; continue; }
stoneDry = 0;
var pool = GEODE_KEYS.filter(function (x) { return !(owned[x].g && owned[x].s); });
if (!pool.length) break;
var pick = pool[Math.min(pool.length - 1, Math.floor(roll('geode4', k, 21) * pool.length))];
var shiny = owned[pick].g ? true : owned[pick].s ? false : roll('geode4', k, 22) < 0.1;
owned[pick][shiny ? 's' : 'g'] = true;
out.push({ key: pick, shiny: shiny, n: i + 1 });
}
return out;
}
function placeName(p) {
if (PLACE_CN[p]) return PLACE_CN[p];
var m = /^Route (.+)$/.exec(p);
if (m) return m[1] + "号道路";
return p;
}
function locFromAt(atArr) {
var first = null;
for (var i = 0; i < atArr.length; i++) {
var p = atArr[i];
var idx = p.indexOf(':');
var region = idx > 0 ? p.slice(0, idx) : null;
var place = idx > 0 ? p.slice(idx + 1) : p;
var chapter = region ? CH_PLACE[region + '|' + place] : undefined;
var o = { region: region, chapter: chapter != null ? chapter : null, place: place };
if (!first) first = o;
if (o.chapter != null) return o;
}
return first || { region: null, chapter: null, place: null };
}
function buildGroups(save) {
var groups = [
{ title: '超级 Boss', rows: [] },
{ title: '野生掉落', rows: [] },
{ title: '定点仪式', rows: [] },
{ title: '特殊途径', rows: [] }
];
var st = function (key) { return { g: hasGem('g', key, save), s: hasGem('s', key, save) }; };
BOSSES.forEach(function (e) {
var o = st(e.key);
var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + '，' : '') + e.at.map(placeName).join('、');
var ch = CH_NAME[e.reg + '|' + e.chapter];
groups[0].rows.push({
label: NAMES[e.key] || e.key, cond: cond,
owned: o, unit: '场', next: (o.g && o.s) ? null : nextBoss(e, save),
region: e.reg || null, chapter: ch != null ? ch : null,
bossKey: e.key, when: e.when
});
});
DROPS.forEach(function (e) {
var keys = [].concat(e.gem);
var o = {
g: keys.every(function (k) { return hasGem('g', k, save); }),
s: keys.every(function (k) { return hasGem('s', k, save); })
};
var loc = e.at ? locFromAt(e.at) : { region: null, chapter: null };
var alts = [];
var gkey = e.tag || keys[0];
if (!e.at) {
alts = (DROP_ENCOUNTERS[gkey] || []).slice();
} else {
var seenCh = {};
e.at.forEach(function (x) {
var l = locFromAt([x]);
var label = placeName(x.split(':').pop());
if (l.chapter != null) {
if (seenCh[l.chapter]) return;
seenCh[l.chapter] = 1;
}
var aRegion = l.region || (alts[0] && alts[0].region) || null;
var aChapter = l.chapter;
var aLabel = label;
if (aChapter == null && label === '狩猎地带') {
aRegion = 'hoenn';
aChapter = 38;
aLabel = '丰缘·狩猎地带';
}
alts.push({ region: aRegion, chapter: aChapter, label: aLabel, raw: x });
});
}
var isAny = !e.at && alts.length > 0;
var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + (e.inside ? '（室内也生效）' : '') + '，' : '') +
(isAny ? '任意有分布的地点，' + alts.map(function (a) { return a.label; }).join('、')
: (alts.length ? alts.map(function (a) { return a.label; }).join('、') : '任意地点'));
var gemSuffix = '';
if (keys.length > 1) {
var nv = (o.g && o.s) ? null : nextWild(e, save);
gemSuffix = nv && nv.gem ? (/[-_]x$/i.test(nv.gem) ? 'X' : /[-_]y$/i.test(nv.gem) ? 'Y' : '') : '';
groups[1].rows.push({
key: gkey, anywhere: isAny,
label: keys.map(function (k) { return NAMES[k] || k; }).join('/'),
cond: cond, owned: o, unit: '只', when: e.when, alts: alts,
multiGem: true, gemSuffix: gemSuffix, fam: e.fam, famName: MON_CN[e.fam[e.fam.length - 1] - 1] || gkey,
next: nv,
region: loc.region, chapter: loc.chapter
});
return;
}
groups[1].rows.push({
key: gkey, anywhere: isAny,
label: keys.map(function (k) { return NAMES[k] || k; }).join('/'),
cond: cond, owned: o, unit: '只', when: e.when, alts: alts, fam: e.fam, famName: NAMES[keys[0]] || MON_CN[e.fam[e.fam.length - 1] - 1] || gkey,
next: (o.g && o.s) ? null : nextWild(e, save),
region: loc.region, chapter: loc.chapter
});
});
SPOTS.forEach(function (e) {
var o = st(e.gem);
var loc = locFromAt([e.at]);
var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + '，' : '') +
placeName(e.at.split(':').pop()) +
'，带队 ' + e.team.map(function (id) { return POKE_CN[id] || id; }).join('和');
groups[2].rows.push({
label: NAMES[e.gem] || e.gem, cond: cond, owned: o, unit: '次',
next: (o.g && o.s) ? null : nextSpot(e, save),
region: loc.region, chapter: loc.chapter,
when: e.when, wxKey: e.at, team: e.team
});
});
var geoNext = {};
simulateGeodes(save, 5000).forEach(function (d) { if (!geoNext[d.key]) geoNext[d.key] = d; });
SPECIALS.forEach(function (e) {
var o = st(e.key);
var row = { label: NAMES[e.key] || e.key, cond: e.cond, short: e.short || e.cond, owned: o, next: null, region: null, chapter: null, noHot: true };
if (e.key === 'audinite') {
var au = ((save.mega || {}).au) || [0, 0];
row.prog = { g: Number(au[0]) || 0, s: Number(au[1]) || 0, need: 25 };
}
if (e.key === 'alakazite' && !(o.g && o.s)) {
var mc = Number(((save.casino || {}).push || {}).mc) || 0;
var remain = Math.max(0, 3300 - mc);
var target = o.g ? '必出异色' : (o.s ? '必出普通' : '进化石');
row.next = { dist: remain };
row.nextText = remain === 0
? ('下一枚 → ' + target)
: ('差 ' + remain + ' 次计数 → ' + target);
}
if (GEODE_KEYS.indexOf(e.key) >= 0 && !(o.g && o.s)) {
var gd = geoNext[e.key];
if (gd) { row.next = { dist: gd.n - 1, shiny: gd.shiny }; row.unit = '个至尊晶洞'; }
}
groups[3].rows.push(row);
});
groups.forEach(function (g) {
g.rows.sort(function (a, b) {
var ao = a.owned.g && a.owned.s, bo = b.owned.g && b.owned.s;
if (ao !== bo) return ao ? 1 : -1;
if (a.next && b.next) return a.next.dist - b.next.dist;
if (a.next) return -1;
if (b.next) return 1;
return 0;
});
});
return groups;
}


function curChapter() {
try {
var s2 = readSave();
var adv = s2 && s2.adv;
if (!adv) return null;
var n = adv.nodes && adv.nodes[adv.node];
if (n && n.ch != null) return n.ch;
return adv.chapter != null ? adv.chapter : null;
} catch (e) { return null; }
}
var altChoice = {};
var ROW_ALTS = {};
var LOOP_ORDER = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos'], LOOP_CAT = '', loopLiveSig = '';
var LOOP_LEAGUE_CN = { kanto: '关都联盟 · 四天王＋冠军', johto: '城都联盟 · 四天王＋冠军', hoenn: '丰缘联盟 · 四天王＋冠军', sinnoh: '神奥联盟 · 四天王＋冠军', unova: '合众联盟 · N之城与盖奇斯', kalos: '卡洛斯联盟 · 四天王＋冠军' }; var LOOP_LEAGUE_AV = { kanto: 13, johto: 29, hoenn: 47, sinnoh: 64, unova: 82, kalos: 100 };
var LOOP_CN = { 0: "灰色徽章·小刚", 1: "蓝色徽章·小霞", 2: "橙色徽章·马志士", 3: "彩虹徽章·莉佳", 4: "粉红徽章·阿桔", 5: "金色徽章·娜姿", 6: "深红徽章·夏伯", 7: "绿色徽章·坂木", 8: "关都冠军之路", 14: "飞翼徽章·阿速", 15: "昆虫徽章·阿笔", 16: "平原徽章·小茜", 17: "雾徽章·松叶", 18: "冲击徽章·阿四", 19: "钢铁徽章·阿蜜", 20: "愤怒之湖", 21: "冰河徽章·柳伯", 22: "广播塔·火箭队干部", 23: "升龙徽章·小椿", 24: "城都冠军之路", 30: "白银山·赤红", 31: "原石徽章·杜娟", 32: "拳头徽章·藤树", 33: "发电徽章·铁旋", 34: "热量徽章·亚莎", 35: "烟囱山·首领赤焰松", 36: "平衡徽章·千里", 37: "羽毛徽章·娜琪", 38: "送神山·海洋队干部", 39: "心灵徽章·小枫与小南", 40: "危机·首领水梧桐", 41: "雨滴徽章·亚当", 42: "丰缘冠军之路", 48: "煤炭徽章·瓢太", 49: "森林徽章·菜种", 50: "遗迹徽章·梅丽莎", 51: "铺石徽章·阿李", 52: "湿地徽章·吉宪", 53: "矿山徽章·东瓜", 54: "三座湖·伙星", 55: "冰河徽章·小菘", 56: "银河队基地·镇星", 57: "毁坏的世界·赤日", 58: "灯塔徽章·电次", 59: "神奥冠军之路", 65: "严酷山·冥王", 66: "三元徽章·天桐", 67: "基础徽章·芦荟", 68: "甲虫徽章·亚堤", 69: "古代城·黑连", 70: "伏特徽章·小菊儿", 71: "震动徽章·菊老大", 72: "喷射徽章·风露", 73: "冰柱徽章·哈奇库", 74: "龙螺旋之塔·白露", 75: "传说徽章·夏卡", 76: "合众冠军之路", 83: "巨人洞窟·阿戴克", 84: "虫虫徽章·紫罗兰", 85: "密阿雷市", 86: "巴尔法姆香殿", 87: "岩壁徽章·查克洛", 88: "战斗徽章·可尔妮", 89: "植物徽章·福爷", 90: "电压徽章·希特隆", 91: "妖精徽章·玛绣", 92: "超能徽章·葛吉花", 93: "闪焰队", 94: "冰山徽章·得抚", 95: "卡洛斯冠军之路", 101: "打败联盟后·ＡＺ" };
function condHtmlFor(r, sel) {
if (!r.alts || !r.alts.length) return esc(r.short || r.cond);
if (r.alts.length === 1) return (r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '') + esc(r.alts[0].label);
var parts = r.alts.map(function (a, i) {
return i === sel ? '<span class="g-sel">' + esc(a.label) + '</span>' : esc(a.label);
});
return (r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '') + parts.join('、');
}
function statusOf(r) {
if (r.owned.g && r.owned.s) return { t: '已获得', cls: 'ok' };
var parts = [];
if (r.prog) {
parts.push(r.owned.g ? '已得普通' : ('普通 ' + r.prog.g + '/' + r.prog.need));
parts.push(r.owned.s ? '已得异色' : ('异色 ' + r.prog.s + '/' + r.prog.need));
return { t: parts.join(' · '), cls: 'part' };
}
if (r.owned.g) parts.push('已得普通');
if (r.owned.s) parts.push('已得异色');
if (r.next && r.next.nextText) { parts.push(r.next.nextText); } else if (r.next && r.nextText) {
parts.push(r.nextText);
} else if (r.next) {
var u = r.unit || '场';
var d = r.next.dist === 0 ? ('下一' + u) : ('差' + r.next.dist + u);
parts.push(d + '→' + (r.next.shiny ? '异色' : '普通') + (r.gemSuffix || '')); if (r.next.waitBattles > 0) parts.push('冷却还剩' + r.next.waitBattles + '场');
} else if (!parts.length) {
parts.push(r.cond);
} else {
parts.push('缺' + (r.owned.g ? '异色' : '普通'));
}
return { t: parts.join(' · '), cls: (r.owned.g || r.owned.s || (r.next && r.next.pending)) ? 'part' : '' };
}
var CSS = [
'#pclt-mg{position:fixed;z-index:2147483647;top:70px;left:352px;width:360px;', 'font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;', 'background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;', 'box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column;max-height:80vh}', '#pclt-mg .hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 10px;background:rgba(255,255,255,.06);cursor:move}',
'#pclt-mg .hd .hd-qq{flex:1 0 100%;order:5;min-width:0;color:#9fd0ff;font-size:11px;line-height:1.4;font-weight:600;letter-spacing:.1px;white-space:nowrap}', '#pclt-mg .hd b{flex:1;font-size:12px;color:#9fd0ff;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}', '#pclt-mg .hd button{all:unset;cursor:pointer;padding:0 4px;color:#9aa7b8}', '#pclt-mg .hd .m-close{flex:0 0 auto;display:flex;align-items:center;justify-content:center;min-width:30px;height:30px;padding:0 6px;margin:-6px -3px -6px 0;box-sizing:border-box;border-radius:6px;font-size:21px;font-weight:600;line-height:1}', '#pclt-mg .hd .m-close:hover,#pclt-mg .hd .m-close:focus-visible{background:rgba(255,255,255,.12);color:#eef5ff}',
'#pclt-mg .bar{display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px;border-bottom:1px solid rgba(255,255,255,.08)}', '#pclt-mg .bar .m-refresh{margin-left:auto;background:#b5761f;color:#fff}', '#pclt-mg .bar button{padding:3px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-size:12px}', '#pclt-mg .bar .m-tab{background:#2a3242;color:#9fb2cf}', '#pclt-mg .bar .m-tab{display:inline-flex;align-items:center;gap:4px}', '#pclt-mg .m-ico{display:inline-block;height:16px;width:auto;max-width:22px;flex:0 0 auto;object-fit:contain;vertical-align:middle;image-rendering:pixelated;pointer-events:none;-webkit-user-drag:none}', '#pclt-mg .m-ico-art{height:18px;max-width:24px;image-rendering:auto}', '#pclt-mg .m-ico-user{height:22px;width:auto;max-width:24px;margin:-2px 0;border-radius:3px;image-rendering:auto;object-fit:contain}', '#pclt-mg{cursor:default;-webkit-user-select:text;-moz-user-select:text;user-select:text}', '#pclt-mg *{cursor:default}', '#pclt-mg button *{cursor:inherit}', '#pclt-mg .g-row *:not(.ul-info){cursor:inherit}', '#pclt-mg input,#pclt-mg textarea,#pclt-mg [contenteditable="true"]{cursor:text;-webkit-user-select:text;user-select:text}', '#pclt-mg svg.m-ico{display:block;width:15px;height:15px;flex:0 0 15px}', '#pclt-mg .bar .m-tab.on{background:#2f6fe4;color:#fff}',  '#pclt-mg .mg-cat-title{display:none;align-items:center;gap:5px;margin:9px 10px 4px;color:#8ed2ff;font-size:14px;font-weight:800;line-height:1.4;letter-spacing:.15px;white-space:nowrap}', '#pclt-mg .mg-cat-title:before{content:\"\";display:block;flex:0 0 auto;width:3px;height:14px;border-radius:2px;background:#5bb4ea}', '#pclt-mg .gbar{display:flex;gap:3px;margin:8px 10px 2px;padding:3px;border:1px solid #31465e;border-radius:11px;background:#0b1421;box-shadow:inset 0 2px 5px rgba(0,0,0,.25)}', '#pclt-mg .gbar .m-group{flex:1;min-width:0;height:26px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:#91a7bf;cursor:pointer;font:inherit;font-size:12px;font-weight:700;line-height:1.2;letter-spacing:.3px;transition:background .12s,color .12s}', '#pclt-mg .gbar .m-group.on{background:linear-gradient(180deg,#2f72e2,#2d6dde);border-color:#6eaeff;color:#fff;font-weight:700;box-shadow:0 2px 8px rgba(40,111,233,.4),inset 0 1px 0 rgba(255,255,255,.21)}', '#pclt-mg .gbar .m-group:not(.on):hover{color:#d6e6fa;background:rgba(255,255,255,.04)}',
'#pclt-mg .ul-pick{padding:8px 10px;color:#93a2b8;font-size:12px;border-bottom:1px solid rgba(255,255,255,.06)}', '#pclt-mg .ul-sel{font:12px system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:1px 4px;color-scheme:dark}', '#pclt-mg .ul-sel option{background:#1b2130;color:#e9eef5}', '#pclt-mg .ul-sel option:checked{background:#31415f;color:#fff}', '#pclt-mg select,#pccandy select,#pcra select,#pcbloc select{color-scheme:dark} #pclt-mg select option,#pccandy select option,#pcra select option,#pcbloc select option{background:#1b2130;color:#e9eef5} #pclt-mg select option:checked,#pccandy select option:checked,#pcra select option:checked,#pcbloc select option:checked{background:#31415f;color:#fff}', '#pclt-mg .ug-opt-btn{padding:3px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-size:11px}', '#pclt-mg .ug-opt-btn[disabled]{opacity:.5;cursor:default}', '#pclt-mg .ul-row{display:flex;justify-content:space-between;padding:4px 10px;font-size:12px;color:#93a2b8}', '#pclt-mg .ul-row b{color:#ffd479;font-weight:600}',
'#pclt-mg .ul-info{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:4px;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font:700 11px/1 system-ui,"Microsoft YaHei",sans-serif;cursor:help;vertical-align:1px;outline:none;user-select:none}', '#pclt-mg .ul-info:focus{border-color:#ffd479;color:#ffd479}', '#pclt-mg-tip{position:fixed;z-index:2147483647;display:none;width:310px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:9px 11px;background:rgba(15,20,30,.98);border:1px solid rgba(127,169,232,.55);border-radius:8px;box-shadow:0 10px 26px rgba(0,0,0,.55);color:#c9d3e2;font:11px/1.55 system-ui,"Microsoft YaHei",sans-serif;pointer-events:none}', '#pclt-mg-tip .tip-h{margin-bottom:4px;color:#9fd0ff;font-weight:700;font-size:12px}', '#pclt-mg-tip .tip-sub{padding:3px 0 2px;color:#9fb2cf}', '#pclt-mg-tip .tip-row{display:flex;justify-content:space-between;gap:10px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.06)}', '#pclt-mg-tip .tip-row b{color:#ffd479;font-weight:600;text-align:right}', '#pclt-mg-tip .tip-note{padding:3px 0 0;color:#8b99ae}',
'#pclt-mg .ul-sec{padding:6px 10px 2px;color:#8fb8ff;font-size:12px}', '#pclt-mg .sh-block{margin:3px 10px 7px;padding:7px 9px;border-radius:9px;border:1px solid transparent;border-left:3px solid transparent;background:rgba(255,255,255,.03)}', '#pclt-mg .sh-block.on{border-color:rgba(255,209,102,.38);border-left-color:#ffd166;background:linear-gradient(90deg,rgba(255,200,88,.17),rgba(255,200,88,.04))}', '#pclt-mg .sh-h{color:#9fb2cf;font-size:12px;font-weight:700;line-height:1.5;margin-bottom:2px}', '#pclt-mg .sh-block.on .sh-h{color:#ffe2a3}', '#pclt-mg .sh-big{padding:0;color:#ffd877;font-size:21px;font-weight:800;line-height:1.35}', '#pclt-mg .muted{color:#7d8798;font-size:12px}', '#pclt-mg .sh-big2{padding:0;color:#8fe0ab;font-size:18px;font-weight:600}', '#pclt-mg .sh-dim{padding:0;color:#7d8798;font-size:21px;font-weight:800;line-height:1.35}',
'#pclt-mg .fos-shiny{color:#ffd479}', '#pclt-mg .ul-row span.fos-shiny{color:#ffd479}', '#pclt-mg .taste-up,#pcra .taste-up,#pcbloc .taste-up{color:var(--green,#4cc96a)}', '#pclt-mg .taste-dn,#pcra .taste-dn,#pcbloc .taste-dn{color:var(--danger-text,#ff8a8a)}', '#pclt-mg .sh-bar{display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:12px;color:#9aa4b2}', '#pclt-mg .sh-bar .sh-btn{margin-left:auto;background:#2a3242;color:#9fb2cf;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:2px 10px;font-size:12px;cursor:pointer}', '#pclt-mg .sh-bar .sh-btn.on{background:#b5761f;color:#fff;border-color:#b5761f}', '#pclt-mg .sh-off{padding:10px;color:#7d8798;font-size:12px}', '#pclt-mg .sh-confirm{display:flex;align-items:center;gap:8px;padding:8px 10px;font-size:12px;color:#e9eef5}', '#pclt-mg .sh-confirm span{flex:1}', '#pclt-mg .sh-confirm button{background:#2a3242;color:#9fb2cf;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:3px 10px;font-size:12px;cursor:pointer}',
'#pclt-mg .sh-confirm .sh-yes{background:#b5761f;color:#fff;border-color:#b5761f}', '#pclt-mg .ul-warn{margin:8px 10px;padding:8px 10px;border-radius:8px;background:rgba(255,212,121,.14);border-left:3px solid #ffd479;color:#ffd479;font-size:12px;line-height:1.7}', '#pclt-mg .ul-items{padding:0 10px 6px;color:#cfe0ff;font-size:12px;line-height:1.6}', '#pclt-mg .ul-next-egg{margin:0 10px 4px;padding:4px 8px;border-radius:6px;background:rgba(255,212,121,.07);border-left:3px solid rgba(255,212,121,.42);color:#d0c5a5;font-size:13px;font-weight:400;line-height:1.6}', '#pclt-mg .ul-next-shiny{margin:0 10px 8px;padding:6px 8px;border-radius:6px;background:rgba(255,212,121,.20);border-left:3px solid #ffd479;color:#ffe08a;font-size:16px;font-weight:800;line-height:1.6;letter-spacing:.2px}', '#pclt-mg .mg-sec-h .ul-info{margin-left:6px;vertical-align:-2px;font-weight:700}', '#pclt-mg .ul-row.next{background:rgba(255,212,121,.14);border-left:3px solid #ffd479;padding-left:7px}', '#pclt-mg .mg-list{overflow:auto;flex:1}', '#pclt-mg .mg-sec-h{display:flex;justify-content:space-between;align-items:center;padding:5px 10px;margin-top:2px;background:rgba(255,255,255,.05);color:#8fb8ff;font-size:12px;border-top:1px solid rgba(255,255,255,.08);cursor:pointer;user-select:none}', '#pclt-mg .mg-sec-r{display:flex;align-items:center;gap:6px}', '#pclt-mg .mg-sec-h small{color:#7d8798}',
'#pclt-mg .mg-tog{all:unset;cursor:pointer;padding:0 4px;color:#9fb2cf;font-size:12px;line-height:1}', '#pclt-mg .g-row{display:flex;gap:6px;align-items:baseline;padding:3px 10px;cursor:pointer;border-top:1px solid rgba(255,255,255,.03)}', '#pclt-mg .g-row:hover{background:rgba(255,255,255,.05)}', '#pclt-mg .g-row.flash{background:rgba(47,111,228,.25)}', '#pclt-mg .g-row.owned{opacity:.6}', '#pclt-mg .g-row.hot{background:rgba(255,176,80,.16);box-shadow:inset 3px 0 0 #ffc46b;color:#ffe9c2;font-weight:600}', '#pclt-mg .g-row.warn{background:rgba(255,72,72,.34);box-shadow:inset 4px 0 0 #ff5a5a;color:#ffe1e1;font-weight:600}', '#pclt-mg .st.warn{background:rgba(255,72,72,.34);color:#ffe1e1;border-radius:4px;padding:1px 4px;font-weight:600}',
'#pclt-mg .ta-box{padding:8px 10px;font-size:12px}', '#pclt-mg .ta-mon{font-size:12px;color:#ffe9c2;margin-bottom:5px}', '#pclt-mg .ta-mon small{color:#7d8798;margin-left:6px;font-size:12px}', '#pclt-mg .ta-cur{color:#7d8798;font-size:12px;margin-bottom:5px}', '#pclt-mg .ta-line{display:flex;align-items:center;gap:6px;margin:5px 0;color:#9aa4b2}', '#pclt-mg .ta-line select{flex:1;background:#20263a;color:#e9eef5;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:2px 4px;font-size:12px}', '#pclt-mg .ta-res{margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(255,150,0,.18);color:#ffd479;line-height:1.6}', '#pclt-mg .ta-res.none{background:rgba(255,255,255,.06);color:#9aa4b2}',
'#pclt-mg .ta-res b{color:#fff3d6}', '#pclt-mg .ta-note{margin-top:6px;color:#7d8798;font-size:12px;line-height:1.6}', '#pclt-mg .g-here{font-style:normal;font-size:12px;margin-right:2px}', '#pclt-mg .g-n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}', '#pclt-mg .g-left{flex:1;display:flex;align-items:center;gap:2px;min-width:0}', '#pclt-mg .g-n.g-any{white-space:normal;overflow:visible;text-overflow:clip;flex:1;line-height:1.5}', '#pclt-mg .g-left .g-n{flex:0 1 auto;max-width:60%;}', '#pclt-mg .g-cond{color:#7d8798;font-size:12px;font-style:normal}', '#pclt-mg .g-sel{color:#8fe0ab;font-style:normal}', '#pclt-mg .g-loc{max-width:140px;font:12px system-ui,"Microsoft YaHei",sans-serif;color:#cfe0ff;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:0 2px;margin:0 2px;vertical-align:middle}',
'#pclt-mg .g-t{flex:0 0 auto;font-size:12px;color:#9fb2cf;white-space:nowrap}', '#pclt-mg .g-t.ok{color:#8fe0ab}', '#pclt-mg .g-t.part{color:#ffd479}', '#pclt-mg .st{white-space:normal;line-height:1.5}', '#pclt-mg .raid-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .raid-host #pcra{position:static;width:auto;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .raid-host #pcra .body{max-height:none;overflow:visible}', '#pclt-mg .raid-host #pcra .simout{max-height:none;overflow:visible}',
'#pclt-mg .candy-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .candy-host #pccandy{position:static;width:auto;max-width:none;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .candy-host #pccandy .bd{max-height:none;overflow:visible;padding:0}', '#pclt-mg .candy-host #pccandy .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}', '#pclt-mg .bloc-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .bloc-host #pcbloc{position:static;width:auto;max-width:none;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .bloc-host #pcbloc .bd{max-height:none;overflow:visible;padding:0}', '#pclt-mg .bloc-host #pcbloc .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}',
'#pclt-mg .raid-warn{display:none;padding:6px 10px;color:#ffd479;background:rgba(181,118,31,.22);border-top:1px solid rgba(255,196,90,.45);font-size:12px;font-weight:700;text-align:center;line-height:1.45}', '#pclt-mg .mg-foot{padding:5px 10px;color:#95a3ba;font-size:12px;border-top:1px solid rgba(255,255,255,.08);display:flex;justify-content:space-between;gap:8px}', '#pclt-mg .hdr-r{color:#7d8798;font-size:12px;white-space:nowrap;margin-right:2px;display:inline-flex;align-items:center;gap:2px;flex:0 0 auto}', '#pclt-mg .hd .m-refresh{margin-left:0;background:transparent;color:#b7a6ff;border:0;padding:0 2px;font-size:0;line-height:0;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;cursor:pointer}', '#pclt-mg .hd .m-refresh svg{width:18px;height:18px;display:block;pointer-events:none}', '#pclt-mg .hd .m-refresh:hover{color:#dcd2ff}', '#pclt-mg .hd .hdr-r{margin-left:6px}', '#pclt-mg .hdr-r .chg-link{color:#9fd0ff;text-decoration:none;cursor:pointer;touch-action:manipulation;padding:2px 4px}',
'#pclt-mg .hdr-r .chg-link:hover{text-decoration:underline}', '#pclt-mg .upd-bar{display:none;align-items:center;justify-content:center;gap:4px;padding:4px 10px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(143,240,168,.06)}', '#pclt-mg .upd-bar .upd-link{color:#8ff0a8;text-decoration:none;font-weight:600;padding:2px 4px;border:1px solid rgba(143,240,168,.5);border-radius:4px;touch-action:manipulation}', '#pclt-mg .upd-bar .upd-link:hover{text-decoration:underline}', '#pclt-mg.chg-open{height:560px}', '#pclt-mg .chg{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(18,22,30,.98);z-index:5;display:flex;flex-direction:column}', '#pclt-mg .chg-h{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:rgba(255,255,255,.06);font-size:12px;color:#ffe08a}', '#pclt-mg .chg-h .chg-x{flex:0 0 auto;display:flex;align-items:center;justify-content:center;min-width:30px;height:30px;padding:0 6px;margin:-6px -3px -6px 0;box-sizing:border-box;border:0;border-radius:6px;background:transparent;color:#9aa7b8;font-family:inherit;font-size:21px;font-weight:600;line-height:1;cursor:pointer;outline:none}', '#pclt-mg .chg-h .chg-x:hover,#pclt-mg .chg-h .chg-x:focus-visible{background:rgba(255,255,255,.12);color:#eef5ff}', '#pclt-mg .chg-body{flex:1;min-height:0;padding:10px;overflow:auto;white-space:pre-wrap;color:#c9d2df;font-size:12px;line-height:1.7;scrollbar-width:thin;scrollbar-color:#45576f transparent}',
'#pclt-mg .chg-meta{margin-top:10px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.15);color:#7d8798;font-size:12px}', '#pclt-mg .chg-urgent{margin:8px 0 12px;padding:9px 10px;border:1px solid #ff9f43;border-radius:8px;background:rgba(255,159,67,.14);color:#ffd79a;font-size:12.5px;line-height:1.75;font-weight:700;box-shadow:inset 0 0 0 1px rgba(255,159,67,.12)}', '#pclt-mg .diag-link{color:#7d8798;text-decoration:none;cursor:pointer}', '#pclt-mg .diag-link:hover{color:#9fd0ff}', '#pclt-mg,#pclt-mg *{font-family:system-ui,"Microsoft YaHei",sans-serif}', '#pclt-mg-tab{position:fixed;z-index:2147483000;top:70px;left:352px;width:40px;height:40px;padding:0;box-sizing:border-box;background:#fff;color:#1c2130;border:2px solid #fff;border-radius:8px;cursor:pointer;font:12px system-ui,"Microsoft YaHei",sans-serif;box-shadow:0 0 0 1px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.45);display:none}', '#pclt-mg-tab img{width:32px;height:32px;display:block;margin:auto;pointer-events:none}', '@media (max-width:900px),(pointer:coarse){#pclt-mg{left:8px;top:60px;width:min(88vw,340px);max-height:min(72vh,620px);max-height:min(72dvh,620px);background:#12161e}#pclt-mg-tab{left:8px;top:60px}#pclt-mg .hd{padding:6px 8px}#pclt-mg .bar{gap:4px;padding:5px 8px}#pclt-mg .bar .m-tab{padding:3px 6px;font-size:12px}#pclt-mg .g-row{padding:2px 8px}#pclt-mg .mg-sec-h{padding:4px 8px}#pclt-mg.lc-mode{left:8px!important;right:8px!important;top:auto!important;bottom:8px!important;width:auto;max-width:none;background:rgba(15,21,33,.99);height:min(92vh,820px);height:min(92dvh,820px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);border-radius:18px;box-shadow:0 18px 48px rgba(0,0,0,.58)}#pclt-mg.lc-mode .hd{padding:12px 15px 8px;cursor:default}#pclt-mg.lc-mode .hd b{font-size:14px}#pclt-mg.lc-mode .gbar{padding:8px 13px 0;gap:6px}#pclt-mg.lc-mode .m-group{padding:7px 15px;font-size:14px}#pclt-mg.lc-mode .bar{gap:6px;padding:8px 13px 9px}#pclt-mg.lc-mode .bar .m-tab{padding:7px 10px;font-size:13px;border-radius:8px}#pclt-mg.lc-mode .mg-list{overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#45576f transparent}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar{width:4px}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar-thumb{background:#45576f;border-radius:4px}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar-track{background:transparent}#pclt-mg.lc-mode .lc{padding:0 13px 10px}#pclt-mg.lc-mode .lc-m-head{display:flex;align-items:flex-end;gap:9px;padding:12px 2px 4px}#pclt-mg.lc-mode .lc-m-head h1{margin:0;font-size:21px;line-height:1.2;color:#f2f6fc;letter-spacing:.5px;font-weight:700}#pclt-mg.lc-mode .lc-m-head span{font-size:12px;color:#8ea1ba;padding-bottom:2px}#pclt-mg.lc-mode .lc-m-sum{display:flex;align-items:center;gap:7px;height:34px;margin:6px 2px 10px;padding:0 12px;border-radius:10px;color:#a8ebc4;background:linear-gradient(90deg,rgba(38,145,101,.27),rgba(38,145,101,.08));border:1px solid rgba(75,198,143,.26);font-size:13px}#pclt-mg.lc-mode .lc-m-sum i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#58d89c;box-shadow:0 0 8px #45c68a}#pclt-mg.lc-mode .lc-m-sum b{font-size:15px}#pclt-mg.lc-mode .lc-cats{gap:8px;padding:8px 0 10px;border-radius:0}#pclt-mg.lc-mode .lc-cats label{font-size:14px}#pclt-mg.lc-mode .lc-region{height:50px;font-size:15px;border-radius:11px;padding:0 32px 0 13px}#pclt-mg.lc-mode .lc-head{padding:4px 3px 8px}#pclt-mg.lc-mode .lc-head b{font-size:16px}#pclt-mg.lc-mode .lc-head small{font-size:12px}#pclt-mg.lc-mode .lc-list{gap:7px}#pclt-mg.lc-mode .lc-row{min-height:64px;gap:10px;padding:8px 11px;border-radius:12px}#pclt-mg.lc-mode .lc-ava{--s:44;flex-basis:44px;width:44px;height:44px;border-radius:10px}#pclt-mg.lc-mode .lc-txt b{font-size:15px;line-height:1.25}#pclt-mg.lc-mode .lc-txt small{font-size:11px;margin-top:3px}#pclt-mg.lc-mode .lc-sw{gap:6px;padding:0 2px;margin:0;min-height:44px}#pclt-mg.lc-mode .lc-sw i{width:48px;height:28px}#pclt-mg.lc-mode .lc-sw i:after{top:3px;left:3px;width:22px;height:22px}#pclt-mg.lc-mode .lc-row.on .lc-sw i:after{left:23px}#pclt-mg.lc-mode .lc-sw em{font-size:11px;min-width:36px}#pclt-mg.lc-mode .mg-foot{padding:10px 15px 20px;font-size:12px;line-height:1.55;background:#101622;flex:0 0 auto}#pclt-mg.lc-mode .st{padding:0 15px 14px!important;font-size:12px!important;background:#101622}#pclt-mg .mg-list .g-row{flex-direction:column;align-items:stretch;gap:3px;padding:7px 9px;line-height:1.5}#pclt-mg .mg-list .g-row .g-left{flex-wrap:wrap;gap:4px 6px;align-items:center}#pclt-mg .mg-list .g-row .g-n{flex:none;max-width:100%;width:auto;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;font-size:13px;line-height:1.5}#pclt-mg .mg-list .g-row .g-left .g-n{flex:0 1 auto;max-width:100%}#pclt-mg .mg-list .g-row .g-t{white-space:normal;line-height:1.45;font-size:12px}#pclt-mg .mg-list .g-row .g-loc{flex:0 1 auto;min-width:0;max-width:100%;height:30px;min-height:30px;line-height:28px;font-size:12px;padding:0 24px 0 7px;border-radius:6px;box-sizing:border-box}#pclt-mg .mg-list .g-row.owned{opacity:.72}#pclt-mg .mg-list .mg-sec-h{padding:7px 9px;font-size:13px}}',
'html.pclt-theme-light #pclt-mg,html.pclt-theme-light #pclt-mg-tip,html.pclt-theme-light #pcra:not(.embed),html.pclt-theme-light #pccandy:not(.embed),html.pclt-theme-light #pcbloc:not(.embed){filter:invert(1) hue-rotate(180deg)} html.pclt-theme-light #pclt-mg select,html.pclt-theme-light #pccandy select,html.pclt-theme-light #pcra select,html.pclt-theme-light #pcbloc select{filter:invert(1) hue-rotate(180deg);color-scheme:light!important;background-color:#fff!important;color:#1f2937!important;border-color:rgba(15,23,42,.25)!important} html.pclt-theme-light #pclt-mg select option,html.pclt-theme-light #pccandy select option,html.pclt-theme-light #pcra select option,html.pclt-theme-light #pcbloc select option{background:#fff;color:#1f2937} html.pclt-theme-light #pclt-mg select option:checked,html.pclt-theme-light #pccandy select option:checked,html.pclt-theme-light #pcra select option:checked,html.pclt-theme-light #pcbloc select option:checked{background:#dbeafe;color:#1f2937} html.pclt-theme-light #pclt-mg .lc-ava{filter:invert(1) hue-rotate(180deg)} html.pclt-theme-light #pclt-mg img.m-ico{filter:invert(1) hue-rotate(180deg)}',
'#pclt-mg .dr-wrap{padding:8px 0}', '#pclt-mg .dr-center{text-align:center;margin:8px 0}', '#pclt-mg .dr-btn{display:inline-block;padding:6px 18px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-weight:600;font-size:12px}', '#pclt-mg .dr-btn[disabled]{opacity:.5;cursor:default}', '#pclt-mg .dr-hint{padding:0 10px;color:#7d8798;font-size:12px;line-height:1.6;text-align:center}', '#pclt-mg .dr-tag{display:inline-block;margin-left:4px;padding:0 4px;border-radius:3px;color:#fff;font-style:normal;font-size:11px;line-height:1.5;font-weight:600}', '#pclt-mg .dr-tag.first{background:#2f6fe4}', '#pclt-mg .dr-tag.reroll{background:#2a8f62}',
'#pclt-mg .lc{padding:0 10px 6px;color:#e9eef5}', '#pclt-mg .lc-m-head,#pclt-mg .lc-m-sum{display:none}', '#pclt-mg .lc-note{padding:7px 9px;margin-bottom:8px;border:1px solid rgba(127,169,232,.28);border-radius:7px;background:rgba(47,111,228,.09);color:#aebdd4;font-size:12px;line-height:1.55}', '#pclt-mg .lc-note b{color:#d9e7ff;font-weight:700}', '#pclt-mg .lc-cats{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:4;background:rgba(18,22,30,.985);padding:8px 0 7px;margin:0;box-shadow:0 5px 8px -7px rgba(0,0,0,.8)}', '#pclt-mg .lc-cats label{font-size:13px;font-weight:700;color:#9fb2cf;white-space:nowrap}', '#pclt-mg .lc-region{flex:1;min-width:0;height:38px;padding:0 32px 0 11px;border:1px solid rgba(127,169,232,.38);border-radius:8px;background:#182338;color:#e9eef5;font:600 13px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer;outline:none}', '#pclt-mg .lc-region:focus{border-color:#6fa4ff;box-shadow:0 0 0 2px rgba(47,111,228,.22)}', '#pclt-mg .lc-region option{background:#182338;color:#e9eef5}', '#pclt-mg .lc-cat{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:7px 8px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:#182031;color:#c8d4e6;font:600 13px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer}', '#pclt-mg .lc-cat:hover{border-color:rgba(127,169,232,.65)}', '#pclt-mg .lc-cat.sel{background:#2f6fe4;border-color:#6fa4ff;color:#fff;box-shadow:0 0 0 1px rgba(111,164,255,.2)}', '#pclt-mg .lc-cat span{font:11px/1.2 system-ui,"Microsoft YaHei",sans-serif;color:#8292a9;white-space:nowrap}', '#pclt-mg .lc-cat.has:not(.sel) span{color:#8fe0ab}', '#pclt-mg .lc-cat.sel span{color:#dbe9ff}', '#pclt-mg .lc-head{padding:5px 1px 4px}', '#pclt-mg .lc-head b{font-size:14px;color:#ffd479}', '#pclt-mg .lc-head small{margin-left:7px;color:#9aa9bf;font-size:12px}', '#pclt-mg .lc-bulk{display:flex;gap:6px;margin-bottom:7px}', '#pclt-mg .lc-bulk button{flex:1;padding:7px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.14);font:600 12px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer}', '#pclt-mg .lc-on{background:#1f7a54;color:#eafff4;border-color:#36a776!important}', '#pclt-mg .lc-off{background:#252d3c;color:#d4ddec}', '#pclt-mg .lc-bulk button[disabled]{opacity:.38;cursor:default}', '#pclt-mg .lc-list{display:flex;flex-direction:column;gap:5px}', '#pclt-mg .lc-row{display:flex;align-items:center;gap:7px;width:100%;padding:7px 8px;border:1px solid rgba(255,255,255,.09);border-radius:7px;background:rgba(255,255,255,.025);color:#dfe8f4;text-align:left;cursor:default;font:inherit}', '#pclt-mg .lc-row:not(.locked) .lc-sw:hover i{box-shadow:0 0 0 3px rgba(111,164,255,.18)}', '#pclt-mg .lc-row.on{border-color:rgba(56,178,124,.65);background:rgba(34,143,98,.16)}', '#pclt-mg .lc-row.locked{opacity:.45;cursor:default}', '#pclt-mg .lc-ava{--s:38;--k:calc(var(--s)/36);position:relative;flex:0 0 calc(var(--s)*1px);width:calc(var(--s)*1px);height:calc(var(--s)*1px);display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:9px;background:#d9e2ef;box-shadow:inset 0 0 0 2px #3b4d67,inset 0 0 0 3px rgba(255,255,255,.3);box-sizing:border-box}', '#pclt-mg .lc-ava img{position:absolute;left:50%;top:calc(var(--k)*3px);width:auto;height:auto;max-width:none;max-height:none;margin:0;display:block;image-rendering:pixelated;transform-origin:50% 0;transform:translate(-50%) scale(var(--k))}', '#pclt-mg .lc-ava img.ac-mon{position:static;left:auto;top:auto;width:100%;height:100%;object-fit:contain;transform:none;transform-origin:center}', '#pclt-mg .lc-ava b{color:#8ca0bd;font:700 12px/1.4 system-ui,"Microsoft YaHei",sans-serif}', '#pclt-mg .lc-row.on .lc-ava{box-shadow:inset 0 0 0 2px #6fdca8,inset 0 0 0 3px rgba(255,255,255,.24)}', '#pclt-mg .lc-txt{flex:1;min-width:0}', '#pclt-mg .lc-txt b{display:block;font-size:13px;color:#e9eef5;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}', '#pclt-mg .lc-txt small{display:block;font-size:11px;color:#8393a9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}', '#pclt-mg .lc-sw{display:inline-flex;align-items:center;justify-content:flex-end;gap:5px;flex:0 0 auto;appearance:none;-webkit-appearance:none;border:0;background:transparent;padding:5px 3px;margin:-5px -3px;border-radius:8px;color:inherit;font:inherit;cursor:pointer}', '#pclt-mg .lc-sw i{position:relative;display:inline-block;width:30px;height:17px;border-radius:999px;background:#3b4556}', '#pclt-mg .lc-sw i:after{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#c3ccd9;transition:left .15s}', '#pclt-mg .lc-row.on .lc-sw i{background:#2aa66f}', '#pclt-mg .lc-row.on .lc-sw i:after{left:15px;background:#fff}', '#pclt-mg .lc-sw em{font:600 11px system-ui,"Microsoft YaHei",sans-serif;color:#8f9db1;font-style:normal;min-width:38px;text-align:right}', '#pclt-mg .lc-row.on .lc-sw em{color:#8fe0ab}', '#pclt-mg .lc-empty{padding:14px 10px;text-align:center;color:#93a2b8}',
'#pclt-mg .ng-title{padding:9px 10px 4px;color:#9fd0ff;font-size:16px;font-weight:800;letter-spacing:.3px}','#pclt-mg .ng-title.pink{color:#ffb0d4}','#pclt-mg .ng-title.gold{color:#ffd877}','#pclt-mg .ng-title small{font-size:10px;font-weight:400;color:#8ba0bb;margin-left:6px;letter-spacing:0}','#pclt-mg .ng-peers{display:flex;gap:6px;padding:0 10px 5px}','#pclt-mg .ng-peer{flex:1;min-width:0;border:1px solid #30445f;background:rgba(255,255,255,.025);border-radius:9px;padding:5px 7px;line-height:1.45}','#pclt-mg .ng-peer.pink{border-color:rgba(255,145,196,.33);background:rgba(255,117,178,.075)}','#pclt-mg .ng-peer small{display:block;color:#91a5c0;font-size:10px;line-height:17px;min-height:17px}','#pclt-mg .ng-peer b{display:block;font-size:13px;font-weight:800;color:#edf4ff}','#pclt-mg .ng-peer.pink b{color:#ffb3d5}','#pclt-mg .ng-peer span{display:block;color:#9fb1c8;font-size:9.5px}','#pclt-mg .ng-hero{margin:3px 10px 7px;padding:7px 9px;border-radius:9px;border:1px solid transparent;border-left:3px solid transparent}','#pclt-mg .ng-hero.pink{border-color:rgba(255,145,196,.33);border-left-color:#ff8fc3;background:linear-gradient(90deg,rgba(255,117,178,.16),rgba(255,117,178,.045))}','#pclt-mg .ng-hero.gold{border-color:rgba(255,209,102,.38);border-left-color:#ffd166;background:linear-gradient(90deg,rgba(255,200,88,.17),rgba(255,200,88,.04))}','#pclt-mg .ng-peer.ng-parent{display:flex;flex-direction:column}', '#pclt-mg .ng-peers.ng-near-mode{padding-top:9px}', '#pclt-mg .ng-peer.near{position:relative;border-color:#ffc56b;background:linear-gradient(135deg,rgba(160,66,107,.56),rgba(118,61,35,.72));box-shadow:0 0 15px rgba(255,148,180,.27)}', '#pclt-mg .ng-peer.near small{color:#ffe0c2}', '#pclt-mg .ng-peer.near b{color:#ffe29a;font-size:15px;text-shadow:0 0 8px rgba(255,205,105,.32)}', '#pclt-mg .ng-peer.near>span{color:#ffd9c3}', '#pclt-mg .ng-peer.near .ng-peer-label .ul-info{color:#fff0d1;border-color:#ffe0ad}', '#pclt-mg .ng-peer.near.one{border-color:#ffd27a;background:linear-gradient(135deg,rgba(190,62,113,.68),rgba(151,77,33,.78));box-shadow:0 0 19px rgba(255,150,180,.44);animation:ngNearPulse 1.8s ease-in-out infinite}', '#pclt-mg .ng-peer.near.zero{border-color:#ffe08a;background:linear-gradient(135deg,rgba(255,117,149,.45),rgba(173,104,32,.82));box-shadow:0 0 22px rgba(255,193,112,.5);animation:ngNearPulse .95s ease-in-out infinite}', '#pclt-mg .ng-peer.near.zero b{font-size:15px;line-height:1.45}', '#pclt-mg .ng-badge{position:absolute;right:5px;top:-9px;z-index:1;display:block;padding:0 6px;border-radius:999px;background:linear-gradient(90deg,#ffcf72,#ff9ebc);color:#2a1720;font-size:9px;font-style:normal;font-weight:800;letter-spacing:.2px;line-height:1.7;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.35)}', '#pclt-mg .ng-peer.near.zero .ng-badge{background:linear-gradient(90deg,#ffe08a,#ffb763)}', '@keyframes ngNearPulse{0%,100%{box-shadow:0 0 8px rgba(255,160,165,.28)}50%{box-shadow:0 0 23px rgba(255,177,130,.62)}}','#pclt-mg .ng-hero.gold.ng-shiny-now{position:relative;margin-top:12px;border-color:#ffe08a;border-left-color:#ffe08a;background:linear-gradient(135deg,rgba(255,117,149,.45),rgba(173,104,32,.82));box-shadow:0 0 22px rgba(255,193,112,.5);animation:ngNearPulse .95s ease-in-out infinite}', '#pclt-mg .ng-hero.ng-shiny-now .ng-ey{color:#fff0c8;text-shadow:0 1px 2px rgba(82,35,12,.45)}', '#pclt-mg .ng-hero.ng-shiny-now .ng-big{color:#ffe29a;text-shadow:0 0 8px rgba(255,205,105,.32)}', '#pclt-mg .ng-hero.ng-shiny-now .ng-desc{color:#ffe5d0}', '#pclt-mg .ng-hero.ng-shiny-now .ng-badge{background:linear-gradient(90deg,#ffe08a,#ffb763)}', '#pclt-mg .ng-hero.ng-shiny-now .ng-nextbox{border-color:rgba(255,230,166,.6);background:rgba(93,42,25,.5)}', '#pclt-mg .ng-hero.ng-shiny-now .ng-nextbox small{color:#ffe7c2}', '#pclt-mg .ng-hero.ng-shiny-now .ng-nextbox b{color:#fff2c4}', '#pclt-mg .ng-hero.ng-shiny-now .ng-ey .ul-info{color:#5a2b16;border-color:#ffe7b0;background:rgba(255,237,183,.8)}', '#pclt-mg .ng-hero.ng-shiny-now .ng-chip.gold{border-color:rgba(255,224,163,.7);background:rgba(100,48,25,.55);color:#fff0b8}', '#pclt-mg .ng-hero.ng-shiny-now .ul-next-shiny{background:var(--pclt-shiny-hint-bg);color:var(--pclt-shiny-hint-text);border-left:2px solid var(--pclt-shiny-hint-bd);border-radius:5px}', '#pclt-mg .ng-egg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:0 9px 2px}', '#pclt-mg .ng-egg-card{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:2px;min-width:0;min-height:55px;padding:7px 8px 6px 10px;border-radius:9px;border:1px solid #314b66;background:linear-gradient(145deg,rgba(32,55,80,.83),rgba(19,36,54,.82));box-sizing:border-box}', '#pclt-mg .ng-egg-card.shiny{border-color:rgba(255,209,102,.45);background:linear-gradient(145deg,rgba(103,78,37,.43),rgba(26,44,60,.86));box-shadow:inset 3px 0 0 #ffd166}', '#pclt-mg .ng-egg-top{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}', '#pclt-mg .ng-egg-no{font-size:9.5px;line-height:1.45;color:#8fa8c1;white-space:nowrap;letter-spacing:.05px}', '#pclt-mg .ng-egg-state{font-size:9px;line-height:1.65;font-weight:800;border-radius:999px;padding:0 6px;white-space:nowrap}', '#pclt-mg .ng-egg-state.gold{color:#ffe18d;background:rgba(255,198,85,.14);border:1px solid rgba(255,209,102,.37)}', '#pclt-mg .ng-egg-state.mute{color:#8fa5bb;background:rgba(255,255,255,.027);border:1px solid #344b62;font-weight:600}', '#pclt-mg .ng-egg-bottom{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;min-height:20px;margin-top:0}', '#pclt-mg .ng-egg-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;line-height:1.3;font-weight:800;color:#eef6ff;letter-spacing:.2px}', '#pclt-mg .ng-egg-card.shiny .ng-egg-name{color:#ffe4a3}', '#pclt-mg .ng-egg-berry{flex:none;display:inline-block;font-size:8px;line-height:1.55;font-weight:600;white-space:nowrap;color:#8ea5bf;background:rgba(125,155,185,.08);border:1px solid rgba(125,155,185,.2);border-radius:4px;padding:0 4px}', '#pclt-mg .ng-peer small.ng-peer-label{display:flex;align-items:center;gap:4px;white-space:nowrap;line-height:17px}', '#pclt-mg .ng-peer-label .ul-info{display:inline-flex;align-items:center;justify-content:center;margin-left:0;flex:0 0 17px;width:17px;height:17px;min-width:17px;box-sizing:border-box;padding:0;line-height:1;color:#9fc4ff;font-size:11px;font-weight:400}', '#pclt-mg .ul-warn.ng-urgent{font-size:11px;letter-spacing:-.1px;padding-left:9px;padding-right:8px;white-space:nowrap}', '#pclt-mg .ng-egghead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:1px}', '#pclt-mg .ng-ey{display:flex;align-items:center;gap:3px;font-size:12px;font-weight:700;color:#ffe2a3}', '#pclt-mg .ng-nextbox{display:inline-flex;align-items:baseline;gap:5px;padding:2px 7px;border:1px solid #415d82;border-radius:7px;background:rgba(22,40,66,.75);white-space:nowrap;line-height:1.35}', '#pclt-mg .ng-nextbox small{font-size:10px;color:#9fb5d2;font-weight:400}', '#pclt-mg .ng-nextbox b{font-size:12px;color:#e5f0ff;font-weight:700}','#pclt-mg .ng-main{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}','#pclt-mg .ng-big{font-size:21px;font-weight:800;line-height:1.35;color:#ffd877}','#pclt-mg .ng-hero.pink .ng-big{color:#ffb3d5}','#pclt-mg .ng-chip{font-size:11px;border-radius:999px;padding:2px 8px;background:#1a2a40;color:#cbdaf0;border:1px solid #334965}','#pclt-mg .ng-chip.gold{color:#ffe08a;border-color:#5b4b25;background:#2f2714}','#pclt-mg .ng-desc{font-size:11px;color:#aab9cc;margin-top:2px}','#pclt-mg .ng-targets{display:grid;grid-template-columns:1fr 1fr;gap:4px 6px;padding:0 10px 4px}','#pclt-mg .ng-target{display:flex;justify-content:space-between;align-items:center;gap:4px;background:rgba(255,255,255,.035);border:1px solid #2b4260;border-radius:6px;padding:3px 6px;font-size:10px;line-height:1.55}','#pclt-mg .ng-target b{color:#ffd888;font-weight:700;font-size:11px}','#pclt-mg .ng-target span{color:#a9b9ce;text-align:right}','#pclt-mg .ng-target.next{border-color:#765f2c;background:rgba(255,209,102,.10)}','#pclt-mg .ng-gate{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 10px 5px;padding:7px 9px;border:1px dashed #3a506d;border-radius:9px;background:rgba(255,255,255,.02)}','#pclt-mg .ng-gate.on{border:1px solid #7a6431;background:rgba(255,200,88,.055)}','#pclt-mg .ng-gate-t{font-size:13px;font-weight:800;color:#dbe8fa}','#pclt-mg .ng-gate p{margin:2px 0 0;font-size:10px;line-height:1.5;color:#8da0b9}','#pclt-mg .ng-gate .sh-btn{flex:0 0 auto;background:#22334a;color:#d3e4fb;border:1px solid #49617f;border-radius:7px;padding:4px 10px;font-size:11px;cursor:pointer;white-space:nowrap}','#pclt-mg .ng-gate .sh-btn.on{background:#b5761f;color:#fff;border-color:#d5a34e}','#pclt-mg .ng-subtabs{display:flex;gap:4px;margin:3px 10px 6px;padding:3px;background:#0c1726;border:1px solid #2a3e59;border-radius:8px}','#pclt-mg .ng-sub{flex:1;text-align:center;border-radius:6px;padding:4px 5px;color:#8fa3be;font-size:12px;line-height:1.5}','#pclt-mg .ng-sub[data-view]{cursor:pointer}','#pclt-mg .ng-sub.on{background:#213752;color:#eff6ff;font-weight:700}','#pclt-mg .ng-sub.lock{color:#6c819e}','#pclt-mg .ng-sub.on.gold{background:#4a3918;color:#ffe08a}',,
'#pclt-mg .stg{display:flex;flex-direction:column;gap:10px;padding:12px 10px 10px}','#pclt-mg .stg-row{display:flex;align-items:center;gap:10px;margin-top:0;margin-bottom:0;min-height:34px}','#pclt-mg .stg-name{flex:0 0 auto;color:#aebed3;font-size:12px;font-weight:650}','#pclt-mg .stg-mode{display:flex;gap:3px;flex:1;min-width:0;padding:3px;border:1px solid #31465e;border-radius:11px;background:#0b1421;box-shadow:inset 0 2px 5px rgba(0,0,0,.25)}','#pclt-mg .stg-opt{flex:1;min-width:0;height:26px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:#91a7bf;cursor:pointer;font:inherit;font-size:12px;font-weight:700;line-height:1.2;letter-spacing:.3px;transition:background .12s,color .12s}','#pclt-mg .stg-opt:not(.on):hover{color:#d6e6fa;background:rgba(255,255,255,.04)}','#pclt-mg .stg-opt.on{background:linear-gradient(180deg,#2f72e2,#2d6dde);border-color:#6eaeff;color:#fff;font-weight:700;box-shadow:0 2px 8px rgba(40,111,233,.4),inset 0 1px 0 rgba(255,255,255,.21)}','#pclt-mg .stg-parallel-row{margin-top:0}','#pclt-mg .stg-parallel-mode .stg-opt{font-size:11.5px;letter-spacing:0}','#pclt-mg .stg-opt:disabled{opacity:.45;cursor:default;box-shadow:none}',
'#pclt-mg .stg-switch{position:relative;flex:none;margin-left:auto;width:46px;height:26px;min-width:46px;min-height:26px;padding:0;box-sizing:border-box;border:1px solid var(--pclt-switch-bd,#3b5873);border-radius:999px;background:var(--pclt-switch-bg,#1a2b3d);box-shadow:inset 0 1px 3px rgba(0,0,0,.22);cursor:pointer;vertical-align:middle;transition:background .15s,border-color .15s}',
'#pclt-mg .stg-switch .stg-switch-knob{position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:var(--pclt-switch-knob,#8ca5be);box-shadow:var(--pclt-switch-knob-shadow,0 1px 3px rgba(0,0,0,.35));transition:transform .15s,background .15s}',
'#pclt-mg .stg-switch.on{background:var(--pclt-switch-on-bg,#245fbb);border-color:var(--pclt-switch-on-bd,#6eb3ff)}',
'#pclt-mg .stg-switch.on .stg-switch-knob{transform:translateX(20px);background:var(--pclt-switch-on-knob,#fff)}',
'#pclt-mg .stg-switch:focus-visible{outline:2px solid var(--pclt-switch-focus,#82c5ff);outline-offset:2px}','#pclt-mg .stg-parallel-note{margin:-6px 0 0;padding:0 0 2px;color:#7e97b0;font-size:10.5px;line-height:1.45}','#pclt-mg .stg-parallel-note b{color:#b9dcff;font-weight:750}',
'#pclt-mg .mg-sec-h{display:grid;grid-template-columns:26px minmax(0,1fr) auto;column-gap:10px;align-items:center;padding:8px 10px 9px;margin:6px 9px 0;background:rgba(255,255,255,.027);color:#e8f1fb;font-size:13px;border:1px solid #304963;border-radius:9px;cursor:pointer;user-select:none}',
'#pclt-mg .mg-sec-h::before{content:"◆";grid-column:1;grid-row:1/3;width:26px;height:26px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(94,165,238,.12);border:1px solid rgba(112,185,248,.26);color:#72b5ff;font-size:10px;line-height:1;font-weight:400}',
'#pclt-mg .mg-sec-h:hover{border-color:#486784;background:rgba(255,255,255,.047)}',
'#pclt-mg .mg-sec-h>span:first-child{grid-column:2;grid-row:1;min-width:0;display:flex;align-items:center;color:#e8f1fb;font-size:13px;font-weight:750;letter-spacing:.1px;line-height:1.4}',
'#pclt-mg .mg-sec-h .mg-sec-r{grid-column:3;grid-row:1;display:flex;align-items:center;gap:3px}',
'#pclt-mg .mg-sec-h .mg-sec-r small{color:#ffd877;font-size:15px;font-weight:800;line-height:1.3;letter-spacing:.1px;white-space:nowrap;font-variant-numeric:tabular-nums}',
'#pclt-mg .mg-sec-h .mg-tog{all:unset;cursor:pointer;padding:0 1px 0 3px;color:#7d9bba;font-size:13px;line-height:1}',
'#pclt-mg .mg-sec-h .mg-sec-track{grid-column:2/4;grid-row:2;display:block;height:3px;border-radius:99px;background:rgba(12,23,38,.9);overflow:hidden;margin-top:5px}',
'#pclt-mg .mg-sec-h .mg-sec-track i{display:block;height:100%;width:var(--mg-pct);border-radius:99px;background:linear-gradient(90deg,#4c94ef,#8cd5ff)}',
'#pclt-mg .sh-gate{display:flex;justify-content:center;align-items:center;padding:20px 12px 18px}','#pclt-mg .sh-gate .sh-btn{margin:0;min-width:116px;height:36px;padding:0 26px;border-radius:10px;border:1px solid #73b3ff;background:linear-gradient(180deg,#3d8fff,#2b73e8);color:#fff;font:inherit;font-size:13.5px;font-weight:800;letter-spacing:.4px;cursor:pointer;box-shadow:0 3px 12px rgba(32,105,233,.34),inset 0 1px 0 rgba(255,255,255,.2)}','#pclt-mg .sh-gate .sh-btn:hover{filter:brightness(1.08)}','#pclt-mg .sh-pair{display:flex;gap:7px;padding:3px 10px 7px}','#pclt-mg .sh-info{flex:1;min-width:0;border:1px solid #30445f;background:rgba(255,255,255,.025);border-radius:9px;padding:7px 10px 8px;line-height:1.45}','#pclt-mg .sh-info small{display:block;font-size:10.5px;color:#8fa8c1;font-weight:500}','#pclt-mg .sh-info b{display:block;font-size:14px;color:#edf4fc;font-weight:750;margin-top:1px}','#pclt-mg .sh-info.gold b{color:#ffd877;font-size:16px;font-weight:800}','#pclt-mg .sh-block{margin:3px 10px 7px;padding:10px 11px 11px;border-radius:10px;border:1px solid #30445f;border-left:3px solid #50677f;background:rgba(255,255,255,.025);line-height:1.45}','#pclt-mg .sh-block.on{border-color:rgba(255,209,102,.38);border-left-color:#ffd166;background:linear-gradient(90deg,rgba(255,200,88,.17),rgba(255,200,88,.04))}','#pclt-mg .sh-block .sh-h{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#90a7be;font-size:11.5px;font-weight:600;line-height:1.45;margin-bottom:2px}','#pclt-mg .sh-block.on .sh-h{color:#e0b177}','#pclt-mg .sh-block .sh-h .muted{color:#d4b88d;font-size:11px;font-weight:500}','#pclt-mg .sh-pill{display:inline-flex;align-items:center;flex:0 0 auto;border-radius:999px;font-size:10px;font-weight:750;line-height:1.65;padding:1px 7px;color:#ffd988;background:rgba(255,209,102,.12);border:1px solid rgba(255,209,102,.35);white-space:nowrap}','#pclt-mg .sh-pill.dim{color:#8fa4ba;background:rgba(255,255,255,.025);border-color:#3a5068}','#pclt-mg .sh-block .sh-big{padding:0;color:#ffd877;font-size:23px;font-weight:850;line-height:1.4;letter-spacing:.1px}','#pclt-mg .sh-block .sh-big strong{font-size:29px;font-weight:850;letter-spacing:.4px}','#pclt-mg .sh-block .sh-dim{padding:0;color:#9aabba;font-size:20px;font-weight:800;line-height:1.45}','#pclt-mg .sh-after{color:#b6a685;font-size:10.5px;line-height:1.65;margin-top:1px;letter-spacing:.05px}','#pclt-mg .sh-block:not(.on) .sh-after{color:#74879a}','#pclt-mg .sh-empty{color:#8fa3ba;font-size:12px;line-height:1.6;margin-top:2px}','#pclt-mg .ta-box{padding:8px 10px 9px;font-size:12px}','#pclt-mg .ta-mon{display:flex;align-items:baseline;flex-wrap:wrap;margin:0 0 8px;padding:9px 11px;border:1px solid #354f6b;border-left:3px solid #7bb8ff;border-radius:10px;background:linear-gradient(100deg,rgba(73,137,219,.15),rgba(73,137,219,.035));font-size:18px;font-weight:850;line-height:1.45;color:#ffd877;letter-spacing:.15px}','#pclt-mg .ta-mon small{margin-left:7px;color:#8fa9c2;font-size:11px;font-weight:500}','#pclt-mg .ta-tag{margin-left:auto;align-self:center;color:#96b7d4;font-size:10px;font-weight:500}','#pclt-mg .ta-cur{margin:0 0 8px;padding:7px 10px 8px;border:1px solid #30445f;border-radius:9px;background:rgba(255,255,255,.025);color:#c5d4e3;font-size:12px;line-height:1.75}','#pclt-mg .ta-cur small{display:block;font-size:10px;color:#829bb4;margin-bottom:1px;font-weight:500}','#pclt-mg .ta-curline{color:#c5d4e3}','#pclt-mg .ta-picks{display:flex;gap:7px;margin:8px 0}','#pclt-mg .ta-pick{flex:1;min-width:0;border:1px solid #35536e;border-radius:9px;background:rgba(11,25,42,.52);padding:6px 9px 7px}','#pclt-mg .ta-pick>small,#pclt-mg .ta-formbox>small{display:block;font-size:10px;color:#85a6c3;font-weight:600;margin-bottom:3px}','#pclt-mg .ta-pick select,#pclt-mg .ta-formbox select{width:100%;min-width:0;background:#1a3049;color:#e8f4ff;border:1px solid #4e789d;border-radius:6px;padding:4px 7px;font:inherit;font-size:12px;font-weight:650;line-height:1.5;cursor:pointer}','#pclt-mg .ta-formbox{margin:0 0 8px;border:1px solid #35536e;border-radius:9px;background:rgba(11,25,42,.52);padding:6px 9px 7px}','#pclt-mg .ta-res{margin:8px 0 0;padding:9px 11px 10px;border:1px solid rgba(255,209,102,.38);border-left:3px solid #ffd166;border-radius:10px;background:linear-gradient(90deg,rgba(255,200,88,.17),rgba(255,200,88,.04));color:#e8dcc0;line-height:1.7;font-size:12px}','#pclt-mg .ta-res.none{border-color:#30445f;border-left-color:#50677f;background:rgba(255,255,255,.025);color:#9eb2c7}','#pclt-mg .ta-res b{color:#fff1d2;font-weight:800}','#pclt-mg .ta-res.none b{color:#d7e5f4}','#pclt-mg .ta-restitle{display:block;font-size:11.5px;font-weight:600;color:#e0b177;line-height:1.55}','#pclt-mg .ta-big{margin:1px 0 2px;font-size:22px;font-weight:850;line-height:1.4;color:#ffd877;letter-spacing:.1px}','#pclt-mg .ta-big b{font-size:28px;font-weight:850;color:#ffd877;letter-spacing:.4px}','#pclt-mg .ta-hit{display:flex;align-items:center;flex-wrap:wrap;gap:2px 4px;font-size:11px;line-height:1.65;color:#b3bfcc;white-space:nowrap}','#pclt-mg .ta-hitline b{color:#ffe4ad}','#pclt-mg .ta-hit .taste-dn{color:#ff9b9b}','#pclt-mg .ta-hit .taste-up{color:#64d38a}','#pclt-mg .ta-sep{color:#7f90a4}','#pclt-mg .ta-empty{margin:10px;padding:12px;border:1px dashed #334c66;border-radius:10px;background:rgba(255,255,255,.025);color:#91a9c2;font-size:12px;line-height:1.7}','#pclt-mg .dr-wrap{padding:9px 10px 7px}','#pclt-mg .dr-center{text-align:center;margin:2px 0 0}','#pclt-mg .dr-btn{display:flex;align-items:center;justify-content:center;width:100%;height:38px;padding:0 16px;border:1px solid #70b2ff;border-radius:9px;background:linear-gradient(180deg,#3d8fff,#2b73e8);color:#fff;cursor:pointer;font:inherit;font-weight:800;font-size:13.5px;letter-spacing:.3px;box-shadow:0 3px 12px rgba(32,105,233,.32),inset 0 1px 0 rgba(255,255,255,.2)}','#pclt-mg .dr-btn:hover{filter:brightness(1.06)}','#pclt-mg .dr-btn[disabled]{opacity:.55;cursor:default;filter:none}','#pclt-mg .dr-hint{padding:7px 0 0;color:#829bb4;font-size:11px;line-height:1.65;text-align:center}','#pclt-mg .dr-date{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0 7px;padding:8px 11px;border:1px solid rgba(255,209,102,.32);border-left:3px solid #ffd166;border-radius:10px;background:linear-gradient(90deg,rgba(255,200,88,.15),rgba(255,200,88,.035));line-height:1.5}','#pclt-mg .dr-date span{font-size:11.5px;color:#d9ad80;font-weight:600}','#pclt-mg .dr-date b{font-size:16px;font-weight:800;color:#ffd877;letter-spacing:.15px}','#pclt-mg .dr-date b small{font-size:11px;color:#d4b88d;font-weight:500}','#pclt-mg .dr-list{display:flex;flex-direction:column;gap:6px}','#pclt-mg .dr-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border:1px solid #304963;border-radius:9px;background:rgba(255,255,255,.027);line-height:1.5}','#pclt-mg .dr-card.hit{border-color:#3f5d7c;background:rgba(75,143,235,.065)}','#pclt-mg .dr-region{display:flex;align-items:center;gap:4px;flex:0 0 auto;color:#e8f1fb;font-size:13px;font-weight:750;letter-spacing:.1px}','#pclt-mg .dr-boss{min-width:0;color:#dce9f7;font-size:13px;font-weight:650;text-align:right}','#pclt-mg .dr-boss small{font-size:11px;font-weight:500;color:#9bb2cb}','#pclt-mg .dr-tag{display:inline-flex;align-items:center;margin-left:2px;padding:1px 6px;border-radius:999px;font-style:normal;font-size:9.5px;line-height:1.5;font-weight:750;border:1px solid transparent;white-space:nowrap}','#pclt-mg .dr-tag.first{color:#8fc9ff;background:rgba(76,148,239,.18);border-color:rgba(105,177,247,.33)}','#pclt-mg .dr-tag.reroll{color:#78e4b0;background:rgba(58,181,124,.16);border-color:rgba(90,210,156,.28)}',
'#pclt-mg .dr-boss{color:#ffd877;font-size:13.5px;font-weight:800;letter-spacing:.1px}','#pclt-mg .ng-peer.ng-parent.has-shiny{border-color:rgba(255,209,102,.42);background:linear-gradient(135deg,rgba(255,200,88,.10),rgba(255,200,88,.028));box-shadow:inset 3px 0 0 rgba(255,209,102,.5)}','#pclt-mg .ng-peer .ng-parent-shiny{display:inline;color:#ffd877;font-size:inherit;line-height:inherit;font-weight:800;text-shadow:0 0 8px rgba(255,209,102,.2)}','#pclt-mg .ng-peer .ng-parent-star{display:inline-block;margin-left:1px;font-size:11px;font-weight:400;line-height:1;color:inherit;vertical-align:1px}',
'#pclt-mg .ug-wrap{padding:8px 10px 7px}','#pclt-mg .ug-bays{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin:0 0 9px}','#pclt-mg .ug-bay{min-width:0;border:1px solid #304963;border-radius:9px;background:rgba(255,255,255,.025);padding:6px 0;text-align:center;font:inherit;font-size:12px;font-weight:700;color:#8fa9c2;cursor:pointer;line-height:1.5;transition:background .12s,color .12s,border-color .12s}','#pclt-mg .ug-bay:hover{border-color:#4d739b;color:#bcd0e4}','#pclt-mg .ug-bay.on{border-color:#6eaeff;background:linear-gradient(180deg,rgba(54,135,235,.40),rgba(50,112,211,.28));color:#ecf6ff;box-shadow:0 2px 10px rgba(35,100,220,.2),inset 0 1px 0 rgba(255,255,255,.12)}','#pclt-mg .ug-bay[disabled]{opacity:.55;cursor:default}','#pclt-mg .ug-hero{margin:0 0 10px;border:1px solid rgba(255,162,96,.34);border-left:3px solid #ffad63;border-radius:10px;padding:9px 11px 10px;background:linear-gradient(100deg,rgba(255,144,80,.16),rgba(255,159,98,.035))}','#pclt-mg .ug-hero.done{border-color:rgba(100,211,150,.34);border-left-color:#64d396;background:linear-gradient(100deg,rgba(80,190,128,.15),rgba(80,190,128,.035))}','#pclt-mg .ug-hero-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10.5px;color:#d1a786;font-weight:600}','#pclt-mg .ug-hero.done .ug-hero-top{color:#92caae}','#pclt-mg .ug-pill{display:inline-flex;align-items:center;flex:0 0 auto;border:1px solid rgba(255,171,105,.35);border-radius:999px;background:rgba(255,158,96,.13);color:#ffc58e;font-size:10px;font-weight:750;line-height:1.65;padding:1px 7px;white-space:nowrap}','#pclt-mg .ug-hero.done .ug-pill{border-color:rgba(105,222,165,.32);background:rgba(80,190,128,.14);color:#a7efc8}','#pclt-mg .ug-hero-state{font-size:21px;font-weight:850;line-height:1.4;color:#ffe0ad;letter-spacing:.1px;margin-top:1px}','#pclt-mg .ug-hero.done .ug-hero-state{color:#b7f1d0}','#pclt-mg .ug-hero-desc{font-size:11px;line-height:1.6;color:#b6bac1;margin-top:1px}','#pclt-mg .ug-sub{display:flex;align-items:center;gap:6px;margin:1px 0 6px;font-size:11px;font-weight:700;color:#8fbad6;letter-spacing:.35px}','#pclt-mg .ug-sub:before{content:"";width:3px;height:11px;border-radius:3px;background:#4f9ee9}','#pclt-mg .ug-cfg{border:1px solid #304a64;border-radius:10px;background:rgba(7,17,29,.3);padding:10px 11px}','#pclt-mg .ug-cfg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px}','#pclt-mg .ug-cfg-title{font-size:12.5px;color:#dceafa;font-weight:750}','#pclt-mg .ug-cfg-hint{font-size:10px;color:#738da6}','#pclt-mg .ug-levels{display:flex;gap:5px;margin-bottom:10px}','#pclt-mg .ug-start-opt{flex:1;min-width:0;border:1px solid #314b66;border-radius:7px;padding:5px 0;text-align:center;background:rgba(255,255,255,.025);font:inherit;font-size:11px;color:#9db5cd;font-weight:650;line-height:1.45;cursor:pointer;white-space:nowrap}','#pclt-mg .ug-start-opt:hover{border-color:#517ca7;color:#d6e8fa}','#pclt-mg .ug-start-opt.on{border-color:#69aaff;background:rgba(59,132,235,.22);color:#eaf5ff;font-weight:800;box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}','#pclt-mg .ug-start-opt[disabled]{opacity:.55;cursor:default}','#pclt-mg .ug-wrap .ug-calc-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:39px;padding:0;border:1px solid var(--pclt-action-start-bd);border-radius:9px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font:inherit;font-size:13.5px;font-weight:800;letter-spacing:.3px;box-shadow:var(--pclt-action-start-shadow)}','#pclt-mg .ug-wrap .ug-calc-btn:hover:not([disabled]){filter:brightness(1.06)}','#pclt-mg .ug-wrap .ug-calc-btn[disabled]{opacity:.55;cursor:default;filter:none}','#pclt-mg .ug-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:9px}','#pclt-mg .ug-stat{border:1px solid #30445f;border-radius:9px;background:rgba(255,255,255,.025);padding:7px 10px 8px;line-height:1.45;min-width:0}','#pclt-mg .ug-stat small{display:block;font-size:10.5px;color:#8fa8c1;font-weight:500}','#pclt-mg .ug-stat b{display:block;margin-top:1px;font-size:15px;font-weight:800;color:#ffd877;line-height:1.35;word-break:break-word}','#pclt-mg .ug-items{padding:0 0 8px;color:#cfe0ff;font-size:12px;line-height:1.65}','#pclt-mg .ug-items b{color:#ffd877}','#pclt-mg .ug-warn{margin:8px 0 0;padding:8px 10px;border:1px solid rgba(255,150,120,.28);border-left:3px solid #ff9c7a;border-radius:8px;background:rgba(255,120,90,.08);color:#ffc1ad;font-size:12px;line-height:1.65;display:flex;flex-direction:column;gap:2px}','#pclt-mg .ug-warn b{color:#ffd7c9;font-weight:700}','#pclt-mg .ug-wrap .ul-sec{padding:9px 0 5px;font-size:12px;font-weight:700;color:#9fd0ff}','#pclt-mg .ug-wrap .ul-row{display:flex;justify-content:space-between;gap:10px;margin:0 0 6px;padding:8px 10px;border:1px solid #30445f;border-radius:9px;background:rgba(255,255,255,.025);font-size:12px;line-height:1.55;color:#9eb4ca}','#pclt-mg .ug-wrap .ul-row b{color:#dceafa;font-weight:700;text-align:right}','#pclt-mg .ug-wrap .ul-items{padding:0 0 7px;color:#c7d7e8;font-size:11.5px;line-height:1.7}','#pclt-mg .ug-wrap .ul-pick{padding:8px 0 4px;border:0;color:#93a2b8;font-size:12px}','#pclt-mg .ug-wrap .ug-apply-btn{display:flex;align-items:center;justify-content:center;width:100%;height:36px;padding:0;border:1px solid var(--pclt-action-apply-bd);border-radius:9px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);cursor:pointer;font:inherit;font-size:13px;font-weight:800;letter-spacing:.3px;box-shadow:var(--pclt-action-apply-shadow)}','#pclt-mg .ug-wrap .ug-apply-btn[disabled]{opacity:.55;cursor:default}',
'#pclt-mg .ug-b-head{display:flex;align-items:center;gap:7px;margin:9px 1px 8px}','#pclt-mg .ug-b-title{font-size:14px;font-weight:800;color:#9fd0ff;letter-spacing:.2px}','#pclt-mg .ug-b-pill{margin-left:auto;display:inline-flex;align-items:center;border:1px solid rgba(105,177,247,.33);background:rgba(79,151,232,.13);color:#91cfff;border-radius:999px;padding:1px 7px;font-size:10px;line-height:1.65;font-weight:750;white-space:nowrap}','#pclt-mg .ug-b-grid{display:grid;grid-template-columns:1fr 1.35fr;gap:7px;margin-bottom:6px}','#pclt-mg .ug-b-card{border:1px solid #304a64;border-radius:9px;background:rgba(255,255,255,.027);padding:8px 10px;min-width:0}','#pclt-mg .ug-b-card small{display:block;font-size:10px;color:#8fa8c1;font-weight:500;line-height:1.45}','#pclt-mg .ug-b-card .ul-info{display:inline-flex;width:14px;height:14px;min-width:14px;margin-left:3px;font-size:10px;vertical-align:0}','#pclt-mg .ug-b-card strong{display:block;font-size:24px;font-weight:850;color:#ffd877;line-height:1.3;letter-spacing:.1px;white-space:nowrap}','#pclt-mg .ug-b-card em{display:block;font-style:normal;font-size:10px;color:#83a2bc;margin-top:1px;line-height:1.45}','#pclt-mg .ug-b-card em b{color:#b7d2e6;font-weight:700}','#pclt-mg .ug-b-card.ug-b-combo-card{padding:8px}', '#pclt-mg .ug-b-combo{display:flex;flex-direction:column;align-items:stretch;gap:5px}', '#pclt-mg .ug-b-metric{flex:0 0 auto;min-width:0}', '#pclt-mg .ug-b-metric + .ug-b-metric{border-top:1px solid rgba(132,170,204,.18);padding-top:5px}', '#pclt-mg .ug-b-combo small{font-size:10px;line-height:1.45;white-space:nowrap}', '#pclt-mg .ug-b-combo .ul-info{width:14px;height:14px;min-width:14px;margin-left:3px;font-size:10px}', '#pclt-mg .ug-b-combo strong{font-size:24px;line-height:1.3;letter-spacing:.1px}', '#pclt-mg .ug-b-combo em{font-size:10px;line-height:1.45;margin-top:1px}', '#pclt-mg .ug-b-card strong.ug-b-geode-list{display:flex;flex-wrap:wrap;align-content:flex-start;gap:0 8px;font-size:12px;line-height:1.55;font-weight:800;letter-spacing:0;white-space:normal}','#pclt-mg .ug-b-geode-list span{white-space:nowrap}','#pclt-mg .ug-b-card strong.ug-b-geode-list > span{flex:0 0 100%}','#pclt-mg .ug-b-card strong.ug-b-geode-list > span.ug-drop-pair{display:flex;gap:8px}','#pclt-mg .ug-b-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:8px}','#pclt-mg .ug-b-mini.one{grid-template-columns:1fr}','#pclt-mg .ug-b-mini.one .ug-b-cell{max-width:38%}','#pclt-mg .ug-b-cell{border:1px solid #2e465f;border-radius:8px;background:rgba(11,25,42,.5);padding:5px 7px;min-width:0}','#pclt-mg .ug-b-cell small{display:block;font-size:9px;color:#7f9db6;line-height:1.45}','#pclt-mg .ug-b-cell b{display:block;font-size:13px;color:#c9edff;font-weight:750;line-height:1.45}','#pclt-mg .ug-b-cell.warm b{color:#ffd877}','#pclt-mg .ug-b-range-cell small{white-space:nowrap}','#pclt-mg .ug-b-cell b.ug-b-range{display:flex;align-items:baseline;gap:3px;white-space:nowrap}','#pclt-mg .ug-b-cell b.ug-b-range i{font-style:normal;font-weight:500;color:#6f8da6}','#pclt-mg .ug-b-cell b.ug-b-range .ug-b-high{color:#ffd877}','#pclt-mg .ug-b-warn{margin:0 0 8px;padding:7px 9px;border:1px solid rgba(255,190,95,.3);border-radius:8px;background:rgba(255,180,70,.08);color:#ffd190;font-size:11px;line-height:1.65}','#pclt-mg .ug-b-teamhead{display:flex;align-items:center;gap:6px;color:var(--pclt-info);font-size:11px;font-weight:700;margin:0 1px 5px}','#pclt-mg .ug-b-teamhead i{display:block;width:3px;height:10px;border-radius:3px;background:var(--pclt-btn-primary-solid)}','#pclt-mg .ug-b-teamhead span{margin-left:auto;font-size:9.5px;font-weight:500;color:#6f8fa9}','#pclt-mg .ug-b-team{display:flex;flex-direction:column;gap:4px;margin-bottom:7px}','#pclt-mg .ug-b-line{display:flex;align-items:center;gap:6px;padding:3px 8px;border:1px solid #293f55;border-radius:6px;background:rgba(255,255,255,.02);font-size:11.5px;height:25px;line-height:1.45}','#pclt-mg .ug-b-line .idx{color:var(--pclt-info);font-weight:750;font-size:10px;width:13px;flex:0 0 13px}','#pclt-mg .ug-b-line b{color:#e0edf9;font-weight:650;min-width:0}','#pclt-mg .ug-b-line .sh{color:#ffd877}','#pclt-mg .ug-b-line small{margin-left:auto;color:#8ca7be;font-size:10px;white-space:nowrap}','#pclt-mg .ug-b-actions{display:flex;align-items:center;gap:6px;margin-bottom:0}','#pclt-mg .ug-wrap .ug-b-actions .ug-b-apply{flex:1;display:flex;align-items:center;justify-content:center;width:auto;height:33px;padding:0 12px;border:1px solid var(--pclt-action-apply-bd);border-radius:8px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:800;letter-spacing:.3px;box-shadow:var(--pclt-action-apply-shadow)}','#pclt-mg .ug-b-start-sync{flex:0 0 170px;width:170px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;height:33px;padding:0 4px;border:1px solid #2e465f;border-radius:8px;background:rgba(11,25,42,.5);font-size:11px;font-weight:750;line-height:1.2;white-space:normal;word-break:break-all;text-align:center}','#pclt-mg .ug-b-start-sync.empty{visibility:hidden}','#pclt-mg .ug-b-start-sync.ok{color:#ffd877}','#pclt-mg .ug-b-start-sync.warn{color:#ff9b9b}','@media (max-width:360px){#pclt-mg .ug-b-start-sync{flex-basis:150px;width:150px;font-size:10.5px;padding:0 4px}}','#pclt-mg .ug-b-msg{margin:6px 0 0;padding:6px 9px;border-radius:7px;font-size:11px;line-height:1.65}','#pclt-mg .ug-b-msg.ok{color:#8fe0ab;background:rgba(76,201,106,.08);border:1px solid rgba(76,201,106,.22)}','#pclt-mg .ug-b-msg.err{color:#ff9b9b;background:rgba(255,100,100,.08);border:1px solid rgba(255,100,100,.22)}','#pclt-mg .ug-b-actions .ug-apply-btn{height:33px}',
'#pctp-panel{display:none!important}',
"#pclt-mg #pclt-mg-raid #pcra .sp-ctl{display:grid;grid-template-columns:1fr 1fr;gap:5px;position:sticky;top:0;z-index:4;margin:0 0 7px;padding:7px 8px 8px;border:1px solid #2d4862;border-radius:10px;background:linear-gradient(160deg,#172d45,#0d1a2c);box-shadow:0 4px 12px rgba(0,0,0,.18)} #pclt-mg #pclt-mg-raid #pcra .sp-row{display:block;position:relative;margin:0;min-width:0} #pclt-mg #pclt-mg-raid #pcra .sp-row label{display:block;flex:none;margin:0 0 1px 1px;color:#77a5c8;font-size:8.5px;line-height:1.35;letter-spacing:.2px;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .sp-sel{display:block;box-sizing:border-box;width:100%;height:24px;margin:0;padding:1px 5px;border:1px solid #35536e;border-radius:6px;background:#0b1a2d;color:#e7f2fd;font:600 10.5px/1.35 system-ui,\"Microsoft YaHei\",sans-serif;color-scheme:dark} #pclt-mg #pclt-mg-raid #pcra .sp-sel:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)} #pclt-mg #pclt-mg-raid #pcra .sp-sel option{background:#0b1a2d;color:#e7f2fd} #pclt-mg #pclt-mg-raid #pcra .rb-boss{display:flex;align-items:center;gap:8px;min-height:48px;margin:0 0 7px;padding:5px 8px 5px 7px;border:1px solid rgba(255,144,118,.36);border-left:3px solid #ff8f76;border-radius:10px;background:linear-gradient(105deg,rgba(123,53,40,.34),rgba(48,33,42,.24));box-sizing:border-box} #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava{flex:0 0 44px;width:44px;height:38px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(255,156,126,.36);border-radius:9px;background:radial-gradient(circle at 50% 58%,rgba(255,157,119,.22),rgba(50,27,36,.26))} #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava img{display:block;width:48px;height:42px;object-fit:contain;image-rendering:pixelated;pointer-events:none;user-select:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))} #pclt-mg #pclt-mg-raid #pcra .rb-boss-info{flex:1;min-width:0} #pclt-mg #pclt-mg-raid #pcra .rb-boss-info small{display:block;color:#f2a88f;font-size:8.5px;line-height:1.35;font-weight:650;letter-spacing:.4px} #pclt-mg #pclt-mg-raid #pcra .rb-boss-info strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff4df;font-size:15px;line-height:1.35;font-weight:800;letter-spacing:.1px} #pclt-mg #pclt-mg-raid #pcra .rb-boss-info strong em{font-style:normal;font-size:12px;color:#ffd166} #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:140px} #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags span{display:inline-flex;align-items:center;border:1px solid rgba(255,174,137,.34);border-radius:5px;background:rgba(72,34,28,.4);padding:1px 5px;color:#ffd2a7;font-size:8.5px;line-height:1.55;font-weight:650;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx{border-color:rgba(255,205,120,.52);background:rgba(96,62,24,.46);color:#ffe3a3;cursor:help;outline:none} #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx:hover,#pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx:focus{border-color:#ffd479;background:rgba(122,82,28,.64);color:#fff3c9} #pclt-mg #pclt-mg-raid #pcra .rb-teamhead{display:flex;align-items:center;gap:4px;margin:0 1px 5px;color:var(--pclt-info);font-size:10.5px;line-height:1.7;font-weight:750;letter-spacing:.3px}  #pclt-mg #pclt-mg-raid #pcra .rb-member{display:flex;align-items:center;gap:8px;box-sizing:border-box;min-height:49px;margin:0 0 4px;padding:3px 8px 3px 6px;border:1px solid #2e465f;border-radius:9px;background:rgba(255,255,255,.022)} #pclt-mg #pclt-mg-raid #pcra .rb-member:last-child{margin-bottom:0} #pclt-mg #pclt-mg-raid #pcra .rb-rank{flex:0 0 23px;width:23px;height:23px;display:flex;align-items:center;justify-content:center;border:1px solid #36516a;border-radius:8px;background:rgba(33,57,81,.42);color:var(--pclt-info);font:800 11px/1 system-ui,\"Microsoft YaHei\",sans-serif} #pclt-mg #pclt-mg-raid #pcra .rb-minfo{flex:1;min-width:0} #pclt-mg #pclt-mg-raid #pcra .rb-mline{display:flex;align-items:baseline;gap:4px;height:18px;overflow:hidden} #pclt-mg #pclt-mg-raid #pcra .rb-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff0c9;font-size:11.5px;font-weight:750} #pclt-mg #pclt-mg-raid #pcra .rb-name em{font-style:normal;color:#ffd166} #pclt-mg #pclt-mg-raid #pcra .rb-meta{flex:0 0 auto;color:#7f9bb3;font-size:8.8px;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-score{flex:0 0 auto;margin-left:auto;color:#91a8bd;font-size:8.5px;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-score b{margin-left:2px;color:#ffd778;font-size:12.5px;font-weight:800;letter-spacing:.1px} #pclt-mg #pclt-mg-raid #pcra .rb-mlow{display:flex;align-items:center;gap:4px;margin-top:2px;min-width:0} #pclt-mg #pclt-mg-raid #pcra .rb-taste{display:flex;align-items:center;gap:3px;min-width:0;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-tg{display:inline-flex;align-items:center;height:15px;border-radius:4px;padding:0 4px;font-size:8.5px;font-weight:650;line-height:1;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-tg.up{color:#8de3b0;background:rgba(68,194,121,.12);border:1px solid rgba(82,207,137,.21)} #pclt-mg #pclt-mg-raid #pcra .rb-tg.dn{color:#ffa4a4;background:rgba(240,91,98,.11);border:1px solid rgba(255,117,117,.2)} #pclt-mg #pclt-mg-raid #pcra .rb-tg.zero{color:#8297ad;background:rgba(125,148,171,.1);border:1px solid rgba(140,164,188,.18)} #pclt-mg #pclt-mg-raid #pcra .rb-mstats{margin-left:auto;display:flex;gap:6px;flex:0 0 auto;color:#7693ad;font-size:8.5px;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-mstats b{margin-left:2px;font-weight:750} #pclt-mg #pclt-mg-raid #pcra .rb-mstats .rb-out{color:#6ddbd8} #pclt-mg #pclt-mg-raid #pcra .rb-mstats .rb-surv{color:#86c2ff} #pclt-mg #pclt-mg-raid #pcra .run.apply{margin-top:7px;height:32px;padding:0 12px;border:1px solid var(--pclt-action-apply-bd);border-radius:8px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);font:800 12px/1 system-ui,\"Microsoft YaHei\",sans-serif;letter-spacing:.4px;box-shadow:var(--pclt-action-apply-shadow)} #pclt-mg #pclt-mg-raid #pcra .note{font-size:10px;line-height:1.65} #pclt-mg #pclt-mg-raid #pcra .sbtn{border-radius:7px;padding:4px 10px;font:650 11px/1.4 system-ui,\"Microsoft YaHei\",sans-serif} #pclt-mg #pclt-mg-raid #pcra .sbtn.start{background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text)} #pclt-mg #pclt-mg-raid #pcra .ft{padding:6px 3px 0;border-top:0;background:transparent;color:#6c8aa4;font-size:9px;text-align:center} #pclt-mg #pclt-mg-candy #pccandy .bd{padding:0 0 1px} #pclt-mg #pclt-mg-candy #pccandy .cd-hero{position:relative;overflow:hidden;margin:0 0 8px;padding:8px 10px 9px;border:1px solid rgba(255,170,113,.36);border-left:3px solid #ffae74;border-radius:11px;background:linear-gradient(115deg,rgba(145,69,53,.34),rgba(73,37,59,.28) 52%,rgba(40,32,53,.25))} #pclt-mg #pclt-mg-candy #pccandy .cd-top{display:flex;align-items:center;gap:7px} #pclt-mg #pclt-mg-candy #pccandy .cd-ico{flex:0 0 30px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,177,162,.4);border-radius:9px;background:linear-gradient(145deg,rgba(255,153,166,.27),rgba(236,139,84,.21));font-size:17px} #pclt-mg #pclt-mg-candy #pccandy .cd-ttl{flex:1;min-width:0} #pclt-mg #pclt-mg-candy #pccandy .cd-ttl small{display:block;color:#f7b49c;font-size:8.8px;line-height:1.4;font-weight:650;letter-spacing:.35px} #pclt-mg #pclt-mg-candy #pccandy .cd-ttl strong{display:block;color:#fff0e3;font-size:13.5px;line-height:1.45;font-weight:800;letter-spacing:.1px} #pclt-mg #pclt-mg-candy #pccandy .cd-status{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;white-space:nowrap;border-radius:999px;padding:2px 8px;font-size:9px;line-height:1.55;font-weight:750} #pclt-mg #pclt-mg-candy #pccandy .cd-status:before{content:\"\";width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 5px currentColor} #pclt-mg #pclt-mg-candy #pccandy .cd-status.ok{color:#86e4ae;background:rgba(55,164,103,.15);border:1px solid rgba(86,201,132,.33)} #pclt-mg #pclt-mg-candy #pccandy .cd-status.warn{color:#ffd081;background:rgba(180,128,43,.14);border:1px solid rgba(241,185,91,.3)} #pclt-mg #pclt-mg-candy #pccandy .cd-status.bad{color:#ff9aa3;background:rgba(185,70,82,.14);border:1px solid rgba(255,120,131,.3)} #pclt-mg #pclt-mg-candy #pccandy .cd-status.mute{color:#a9bfd5;background:rgba(110,143,172,.12);border:1px solid rgba(137,169,195,.25)} #pclt-mg #pclt-mg-candy #pccandy .cd-metrics{display:flex;align-items:flex-end;justify-content:space-between;margin-top:4px} #pclt-mg #pclt-mg-candy #pccandy .cd-floor small{display:block;color:#d6a992;font-size:8.8px;line-height:1.45;font-weight:600;letter-spacing:.25px} #pclt-mg #pclt-mg-candy #pccandy .cd-floor strong{display:block;color:#ffd778;font-size:29px;line-height:1.12;font-weight:850;letter-spacing:.1px} #pclt-mg #pclt-mg-candy #pccandy .cd-floor strong em{font-style:normal;font-size:10px;color:#d9b58b;margin-left:3px;font-weight:600} #pclt-mg #pclt-mg-candy #pccandy .note{margin:0;padding:4px 1px;color:#8aa5bd;font-size:10.5px;line-height:1.65} #pclt-mg #pclt-mg-candy #pccandy .err{margin:0;padding:4px 1px;color:#ff8c8c;font-size:10.5px;line-height:1.65} #pclt-mg #pclt-mg-candy #pccandy .ft{padding:6px 2px 0;border-top:0;color:#6c8aa4;font-size:9px;line-height:1.55;text-align:center} #pclt-mg #pclt-mg-candy #pccandy .ft .need{margin-top:0;padding:0;border:0;border-radius:0;background:none;color:#6c8aa4;font-weight:500;text-align:center} #pclt-mg #pclt-mg-bloc #pcbloc .bd{padding:0 0 1px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-hero{position:relative;overflow:hidden;margin:0 0 8px;padding:8px 10px 9px;border:1px solid rgba(153,141,255,.38);border-left:3px solid #a397ff;border-radius:11px;background:linear-gradient(110deg,rgba(86,69,152,.38),rgba(34,69,114,.29) 56%,rgba(26,65,77,.26))} #pclt-mg #pclt-mg-bloc #pcbloc .bb-top{display:flex;align-items:center;gap:8px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-ico{flex:0 0 31px;width:31px;height:31px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(170,164,255,.45);border-radius:9px;background:linear-gradient(145deg,rgba(153,145,255,.24),rgba(78,197,220,.16));color:#e2dcff;font-size:17px;text-shadow:0 0 11px rgba(162,156,255,.8)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-info{flex:1;min-width:0} #pclt-mg #pclt-mg-bloc #pcbloc .bb-info small{display:block;color:#b8afff;font-size:8.8px;line-height:1.4;font-weight:650;letter-spacing:.35px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-info strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f2efff;font-size:17px;line-height:1.35;font-weight:850;letter-spacing:.15px} #pclt-mg #pclt-mg-bloc #pcbloc .run{display:block;box-sizing:border-box;width:100%;height:29px;margin:0 0 6px;padding:0 10px;border:1px solid var(--pclt-action-start-bd);border-radius:8px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font:700 11.5px/1 system-ui,\"Microsoft YaHei\",sans-serif} #pclt-mg #pclt-mg-bloc #pcbloc .run[disabled]{opacity:.5;cursor:default} #pclt-mg #pclt-mg-bloc #pcbloc .run.apply{margin:7px 0 0;height:32px;border:1px solid var(--pclt-action-apply-bd);border-radius:8px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);font-weight:800;letter-spacing:.35px;box-shadow:var(--pclt-action-apply-shadow)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead{display:flex;align-items:center;justify-content:space-between;margin:0 1px 5px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead span{display:flex;align-items:center;gap:5px;color:#b7adff;font-size:10.5px;font-weight:750;letter-spacing:.3px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead i{display:inline-block;width:3px;height:11px;border-radius:3px;background:#a397ff} #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead small{color:#6d88a3;font-size:8.8px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plans{display:flex;flex-direction:column;gap:4px;margin-bottom:8px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan{box-sizing:border-box;min-height:38px;padding:4px 8px 6px;border:1px solid #30445f;border-radius:9px;background:rgba(255,255,255,.022)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best{border-color:rgba(104,222,200,.43);background:linear-gradient(90deg,rgba(50,165,143,.15),rgba(34,61,70,.22));box-shadow:inset 2px 0 0 #68dec8} #pclt-mg #pclt-mg-bloc #pcbloc .bb-pltop{display:flex;align-items:baseline;gap:6px;height:17px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plname{color:#c2d3e5;font-size:10.5px;font-weight:750;white-space:nowrap} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-plname{color:#c7f3e8} #pclt-mg #pclt-mg-bloc #pcbloc .bb-stage{margin-left:auto;color:#7f9eb8;font-size:8.8px;white-space:nowrap} #pclt-mg #pclt-mg-bloc #pcbloc .bb-pct{min-width:83px;text-align:right;color:#c7d5e4;font-size:11px;font-weight:800;white-space:nowrap} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-pct{color:#85ebcd} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plnone{margin-left:auto;color:#7b94ac;font-size:9px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-bar{height:5px;margin-top:3px;overflow:hidden;border-radius:99px;background:rgba(5,12,23,.68)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-bar i{display:block;height:100%;max-width:100%;border-radius:99px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.base .bb-bar i{background:linear-gradient(90deg,#a65262,#ff8f9b)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.game .bb-bar i{background:linear-gradient(90deg,#b87839,#ffd081)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-bar i{background:linear-gradient(90deg,#34a996,#85ebcd)} #pclt-mg #pclt-mg-bloc #pcbloc .note{margin:0;padding:4px 1px;color:#8aa5bd;font-size:10.5px;line-height:1.65} #pclt-mg #pclt-mg-bloc #pcbloc .err{margin:0;padding:4px 1px;color:#ff8c8c;font-size:10.5px;line-height:1.65} #pclt-mg #pclt-mg-bloc #pcbloc .ft{padding:6px 2px 0;border-top:0;color:#6c8aa4;font-size:9px;line-height:1.55;text-align:center} #pclt-mg #pclt-mg-bloc #pcbloc .ft .need{margin-top:0;padding:0;border:0;border-radius:0;background:none;color:#6c8aa4;font-weight:500;text-align:center}",
"   #pclt-mg #pclt-mg-raid #pcra .sp-sel[disabled]{opacity:.48;cursor:not-allowed;background:#0c1726;color:#8ba2b8} #pclt-mg #pclt-mg-raid #pcra .ft{display:none} #pclt-mg #pclt-mg-candy #pccandy .ft,#pclt-mg #pclt-mg-bloc #pcbloc .ft{display:none} #pclt-mg #pclt-mg-candy #pccandy .tmu-head,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-head{display:flex;align-items:center;justify-content:space-between;margin:0 1px 5px;color:#8fd3f0;font-size:10.5px;font-weight:750;letter-spacing:.3px} #pclt-mg #pclt-mg-candy #pccandy .tmu-head>span,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-head>span{display:flex;align-items:center;gap:5px} #pclt-mg #pclt-mg-candy #pccandy .tmu-head i,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-head i{display:inline-block;width:3px;height:11px;border-radius:3px;background:#57aee4} #pclt-mg #pclt-mg-candy #pccandy .tmu-head small,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-head small{color:#6d88a3;font-size:8.8px;font-weight:400} #pclt-mg #pclt-mg-candy #pccandy .tmu-list,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-list{display:flex;flex-direction:column;gap:4px} #pclt-mg #pclt-mg-candy #pccandy .tmu-row,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-row{display:flex;align-items:center;gap:8px;box-sizing:border-box;min-height:40px;padding:3px 8px 3px 7px;border:1px solid #35465f;border-radius:8px;background:rgba(255,255,255,.024)} #pclt-mg #pclt-mg-candy #pccandy .tmu-row{height:40px} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-row{height:38px} #pclt-mg #pclt-mg-candy #pccandy .tmu-rank,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-rank{flex:0 0 22px;width:22px;height:22px;display:flex;align-items:center;justify-content:center;border:1px solid #3a506a;border-radius:7px;background:rgba(38,59,82,.5);color:#84b8dc;font:800 10.5px/1 system-ui,\"Microsoft YaHei\",sans-serif} #pclt-mg #pclt-mg-candy #pccandy .tmu-main,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-main{flex:1;min-width:0} #pclt-mg #pclt-mg-candy #pccandy .tmu-top,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-top{display:flex;align-items:baseline;height:16px;overflow:hidden} #pclt-mg #pclt-mg-candy #pccandy .tmu-name,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#ffe4b4;font-size:11px;font-weight:750} #pclt-mg #pclt-mg-candy #pccandy .tmu-name em,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-name em{font-style:normal;color:#ffd166} #pclt-mg #pclt-mg-candy #pccandy .tmu-meta,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-meta{flex:0 0 auto;margin-left:auto;color:#7f9bb3;font-size:8.8px;white-space:nowrap} #pclt-mg #pclt-mg-candy #pccandy .tmu-taste{display:flex;align-items:center;gap:4px;margin-top:1px;white-space:nowrap;font-size:8.5px} #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-up,#pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-dn{display:inline-flex;align-items:center;height:15px;border-radius:4px;padding:0 4px;font-size:8.5px;line-height:1;font-weight:650} #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-up{color:#8de3b0;background:rgba(68,194,121,.12);border:1px solid rgba(82,207,137,.21)} #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-dn{color:#ffa4a4;background:rgba(240,91,98,.11);border:1px solid rgba(255,117,117,.2)} #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .noneval{display:inline-flex;align-items:center;height:15px;border-radius:4px;padding:0 5px;color:#8da4ba;background:rgba(125,148,171,.1);border:1px solid rgba(140,164,188,.18);font-size:8.5px} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions{display:flex;gap:6px;margin-top:7px} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-btn,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-btn{display:inline-flex;align-items:center;justify-content:center;flex:1;width:auto;height:32px;min-height:32px;margin:0;padding:0 9px;border-radius:8px;cursor:pointer;font:750 11.5px/1 system-ui,\"Microsoft YaHei\",sans-serif;white-space:nowrap} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-recalc,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-recalc{flex:0 0 117px;border:1px solid var(--pclt-action-start-bd);background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text)} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-recalc.sole,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-recalc.sole{flex:1} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-apply,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-apply{border:1px solid var(--pclt-action-apply-bd);background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);font-weight:800;letter-spacing:.35px;box-shadow:var(--pclt-action-apply-shadow)} #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-btn[disabled],#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-btn[disabled]{opacity:.5;cursor:default} #pclt-mg #pclt-mg-candy #pccandy .tmu-need,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-need{margin:5px 1px 0;color:#ffd479;font-size:10px;line-height:1.65;font-weight:650} #pclt-mg #pclt-mg-candy #pccandy .tmu-fine,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-fine{margin:4px 1px 0;color:#6c8aa4;font-size:9px;line-height:1.6}",
"#pclt-mg #pclt-mg-candy #pccandy .cd-ttl strong,#pclt-mg #pclt-mg-bloc #pcbloc .bb-info strong{font-size:15px;line-height:1.45;font-weight:800;letter-spacing:.1px} #pclt-mg #pclt-mg-candy #pccandy .cd-ttl small,#pclt-mg #pclt-mg-bloc #pcbloc .bb-info small{font-size:8.8px;line-height:1.4;font-weight:650;letter-spacing:.35px} #pclt-mg #pclt-mg-candy #pccandy .cd-ico,#pclt-mg #pclt-mg-bloc #pcbloc .bb-ico{flex-basis:30px;width:30px;height:30px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-side{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:3px} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;border-radius:999px;padding:1px 8px;font-size:9px;line-height:1.55;font-weight:750} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status:before{content:\"\";width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 5px currentColor} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.ok{color:#86e4ae;background:rgba(55,164,103,.15);border:1px solid rgba(86,201,132,.33)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.warn{color:#ffd081;background:rgba(180,128,43,.14);border:1px solid rgba(241,185,91,.3)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.bad{color:#ff9aa3;background:rgba(185,70,82,.14);border:1px solid rgba(255,120,131,.3)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.mute{color:#a9bfd5;background:rgba(110,143,172,.12);border:1px solid rgba(137,169,195,.25)} #pclt-mg #pclt-mg-bloc #pcbloc .bb-side .bb-flav{margin-top:0}",
"#pclt-mg #pclt-mg-bloc #pcbloc .tmu-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-row{height:34px;min-height:34px;gap:5px;padding:2px 6px 2px 5px;border-radius:7px} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-rank{flex-basis:18px;width:18px;height:18px;border-radius:6px;font-size:9px} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-top{height:18px;gap:2px} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-name{font-size:9.5px;line-height:1.3} #pclt-mg #pclt-mg-bloc #pcbloc .tmu-meta{font-size:7.2px;margin-left:auto}",
"#pclt-mg #pclt-mg-candy #pccandy .cd-status,#pclt-mg #pclt-mg-bloc #pcbloc .bb-status{box-sizing:border-box;height:20px;padding:0 8px;line-height:1.55}",
"/* light theme art preservation: real images auto-cancel; colored emoji/text adds .pclt-keep-art */ html.pclt-theme-light #pclt-mg img,html.pclt-theme-light #pcra:not(.embed) img,html.pclt-theme-light #pccandy:not(.embed) img,html.pclt-theme-light #pcbloc:not(.embed) img{filter:invert(1) hue-rotate(180deg)!important} html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.35)) invert(1) hue-rotate(180deg)!important} html.pclt-theme-light #pclt-mg .lc-ava img{filter:none!important} html.pclt-theme-light #pclt-mg .pclt-keep-art,html.pclt-theme-light #pcra:not(.embed) .pclt-keep-art,html.pclt-theme-light #pccandy:not(.embed) .pclt-keep-art,html.pclt-theme-light #pcbloc:not(.embed) .pclt-keep-art{filter:invert(1) hue-rotate(180deg)!important}",
" ",
"#pclt-mg #pclt-mg-raid #pcra .rb-bd{margin:0 0 5px;padding:5px 8px 6px;border:1px solid rgba(104,163,204,.27);border-radius:8px;background:linear-gradient(100deg,rgba(45,84,121,.22),rgba(36,59,85,.12))} #pclt-mg #pclt-mg-raid #pcra .rb-bd-sum{display:flex;align-items:baseline;justify-content:space-between;gap:6px;color:#a7cbe2;font-size:9.5px;font-weight:650;line-height:1.5} #pclt-mg #pclt-mg-raid #pcra .rb-bd-sum b{color:#ffd778;font-size:13px;font-weight:800;letter-spacing:.15px} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 5px;margin-top:1px;color:#829db6;font-size:8.5px;line-height:1.55} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq span{white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq b{color:#bfd2e4;font-weight:750} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq .dot b{color:#ffb86c} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq .para b{color:#c7a8ff} #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq i{font-style:normal;color:#617b93} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 5px;margin-top:2px;color:#8aa4bd;font-size:8.5px;line-height:1.5} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus b{font-weight:800} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-dot{color:#ffb86c} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-dot b{color:#ffd08a} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-para{color:#c7a8ff} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-net{margin-left:auto;color:#9db5cc;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-net b{color:#ffe08a;font-size:9.5px} #pclt-mg #pclt-mg-raid #pcra .rb-lend{display:inline-flex;align-items:center;width:auto;height:15px;padding:0 4px;margin-left:3px;border:1px solid #9a72c4;border-radius:4px;background:rgba(111,67,150,.28);color:#e5cfff;font-size:9px;font-weight:750;line-height:1;vertical-align:1px;cursor:help;user-select:none} #pclt-mg #pclt-mg-raid #pcra .rb-lendnote{margin-left:5px;color:#cdb5e3;font-size:9px;font-weight:600} #pclt-mg #pclt-mg-raid #pcra .rb-mline .rb-lendinc{color:#cdb5e3;font-size:7.8px;font-weight:650;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-lendinc{color:#cdb5e3;font-size:8px;font-weight:650;white-space:nowrap}"
].join('');
var box, tabBtn, listEl, footEl, statusEl, secCollapsed = [true, true, true, true];
var tasteUid = '', tasteLike = '', tasteHate = '', tasteForm = '', tasteSig = '', tasteSelAt = 0;
function defaultStatus() {
if (!statusEl) return;
statusEl.textContent = '';
clearWarn();
}
function say(t) {
if (!statusEl) return;
clearWarn();
statusEl.textContent = t;
clearTimeout(say._t);
say._t = setTimeout(function () { if (statusEl.textContent === t) defaultStatus(); }, 10000);
}
function activeScreenId() {
var el = document.querySelector('[id^="screen-"].active');
return el ? el.id : '';
}
var LEGEND_RAID_ZONES = [71501, 73801, 73821, 77191, 71502, 73841, 73811, 73831];
function inRaidRun() {
try {
var s = readSave();
if (!s || !s.adv) return false;
var a = s.adv;
if (a.event || a.tower) return true;          // 活动 / 团战 / 糖果工厂 / 对战塔
var z = a.zone;
if (!z) return false;
if (LEGEND_RAID_ZONES.indexOf(+z.id) >= 0) return true;   // 传说超级团战（原始盖欧卡等）
if (z.elite || z.mcap) return true;
if (+z.id === 493 || z.wb || z.mega) return true;  // 世界 Boss / 超级团战
return false;                                 // 其他传说区域允许跳转
} catch (e) { return false; }
}
function openMap(region, chapter, teamText) {
if (inRaidRun() || document.querySelector('#screen-raid.active')) {
return sayWarn('活动进行中，暂时无法跳转！');
}
var tries = 0;
var seq = [];
var step = function () {
tries++;
var mapEl = document.querySelector('#screen-map.active');
if (mapEl) {
if (chapter != null) {
var row = mapEl.querySelector('.mp-row[data-ch="' + chapter + '"]');
if (!row && region) {
var rg = mapEl.querySelector('.rg[data-rg="' + region + '"]');
if (rg && !rg.classList.contains('active')) rg.click();
}
if (row) {
if (!row.classList.contains('sel')) row.click();
var jmsg = '已打开地图 · ' + (REGION_CN[region] || region || '') + ' · 章节 ' + chapter +
(teamText ? ' · 队伍中请携带 ' + teamText + '！' : '');
return teamText ? sayWarn(jmsg) : say(jmsg);
}
if (tries < 4) return setTimeout(step, 250);
return say('地图已打开，但没找到章节 ' + chapter);
}
if (region) {
var rg2 = mapEl.querySelector('.rg[data-rg="' + region + '"]');
if (rg2 && !rg2.classList.contains('active')) rg2.click();
}
return say('已打开地图' + (region ? ' · ' + (REGION_CN[region] || region) : ''));
}
var cur = activeScreenId();
seq.push(cur);
var repeated = cur && seq.filter(function (x) { return x === cur; }).length >= 3;
var pingpong = seq.length >= 4 && seq[seq.length - 4] === cur;
if (tries > 6 || repeated || pingpong) {
return say('当前在活动/团战界面，先退出再点跳转', true);
}
if (document.querySelector('#screen-adventure.active')) {
var cb = document.querySelector('#chapter-btn');
if (cb) cb.click();
} else {
var advTab = document.querySelector('#tabs [data-screen="adventure"]');
if (advTab) advTab.click();
}
setTimeout(step, 250);
};
try { step(); } catch (e) { say('打开地图失败：' + e.message); }
}
function aggUnder(slot) {
var res = slot.res || {};
var out = { money: 0, shards: 0, items: {}, geodes: [0, 0, 0, 0, 0], fossils: [], floors: res.floors || 0 };
((res.loot) || []).forEach(function (grp) {
(grp || []).forEach(function (it) {
if (!it) return;
if (it.k === 'money') out.money += it.n || 0;
else if (it.k === 'shards') out.shards += it.n || 0;
else if (it.k === 'item') out.items[it.id] = (out.items[it.id] || 0) + 1;
else if (it.k === 'geode') out.geodes[it.t] = (out.geodes[it.t] || 0) + 1;
else if (it.k === 'fossil') out.fossils.push({ id: it.id, reg: it.reg || 'kanto' });
});
});
var fb = Number(slot.fb) || 0; out.fb = fb > 0 && fb <= 0.5 ? fb : 0;
if (out.fb > 0) { var mult = 1 + out.fb; out.money *= mult; out.shards *= mult; Object.keys(out.items).forEach(function (id) { out.items[id] *= mult; }); }
return out;
}
function underMonName(id) {
var name = '';
try { if (window.__pcRaid && window.__pcRaid.name) name = window.__pcRaid.name(id); } catch (e) { }
if (name && !/^No\.\d+$/.test(String(name))) return name;
try {
if (typeof monName === 'function') {
var local = monName(id);
if (local && !/^No\.\d+$/.test(String(local))) return local;
}
} catch (e) { }
try { if (name) return name; } catch (e) { }
try { return typeof monName === 'function' ? monName(id) : String(id); } catch (e) { return String(id); }
}
function underThemeName(key) {
return UG_THEME_CN[key] || key || '未知';
}
function underFmt(v) {
return Number(v || 0).toLocaleString();
}
function underValueLabel() {
return '战利品价值<span class="ul-info" tabindex="0" aria-label="战利品价值算法说明">?</span>';
}
function underValueTipHtml() {
return '<div class="tip-h">战利品价值算法</div>' +
'<div class="tip-sub">价值 = 碎片×1 + 金币÷5000 + 晶洞折算 + 稀有糖×20</div>' +
'<div class="tip-row"><span>碎片</span><b>每个 1</b></div>' +
'<div class="tip-row"><span>金币</span><b>每 5000 计 1</b></div>' +
'<div class="tip-row"><span>晶洞</span><b>按宝石价的一半</b></div>' +
'<div class="tip-sub">普通 50 · 少见 85 · 稀有 170 · 传说 500 · 至高 2500</div>' +
'<div class="tip-row"><span>稀有糖</span><b>每个 20</b></div>' +
'<div class="tip-note">其他道具、化石、石板等不计入。好友租借的额外战利品只加成金币、碎片和普通道具，晶洞、石板、化石不乘加成。</div>' +
'<div class="tip-note">内部保留 2 位小数，界面四舍五入显示；价值仅用于展示，并在层数相同时作为次级参考。</div>';
}
function megaCatTipHtml(ci) {
var tips = [
'对应章节开启后，多数是只在特定天气下出现的章节团战 BOSS；每击败一次，计数 +1（预测次数 -1）。路卡利欧石是例外：没有天气要求，且固定为异色奖励。',
'卡洛斯地区通关后，只在普通野生战斗胜利时计数：满足该条目的天气/昼夜与地点要求（部分条目无要求或不限地点），击败对应进化家族的野生宝可梦，每只计数 +1（群聚 5 只全部计入，预测次数 -1）。室内地点在夜晚按昼夜生效。训练家、Boss、活动等战斗不计数。',
'卡洛斯地区通关后，若条目有天气/昼夜要求则需满足；在对应章节生成时，队伍需携带该条目指定的全部宝可梦。同一颗石每次判定至少间隔 15 场战斗，每判定一次计数 +1（预测次数 -1）。',
'卡洛斯地区通关后，通过其他途径获得的超级进化石：地下至尊晶洞随机开出（有连续未出保底）、等阶达标奖励、对战塔层数奖励、寄养屋孵化或累计、推币机计数等。'
];
return '<div class="tip-h">' + ['超级 BOSS', '野生掉落', '定点仪式', '特殊途径'][ci] + '说明</div>' +
'<div class="tip-sub">' + tips[ci] + '</div>';
}
function underOptimizePc(args, onProgress) { if (!window.__pcltSim) return Promise.reject(new Error('模拟组件尚未就绪')); return window.__pcltUnderRequest ? window.__pcltUnderRequest(args || {}, onProgress) : window.__pcltSim.request('under', args || {}, { onProgress: onProgress }); }
window.__pcUnder = underOptimizePc;
function pcltLendCacheMons(A) {
var res = { mons: [], friendByUid: {} };
try {
var raw = '';
try { raw = localStorage.getItem('pokecatch-cloud-friends') || ''; } catch (e0) { raw = ''; }
if (!raw) return res;
var cache = null;
try { cache = JSON.parse(raw); } catch (e1) { return res; }
if (!cache || !Array.isArray(cache.friends)) return res;
try {
var cu = localStorage.getItem('pokecatch-cloud-user');
if (cu && cache.user && String(cu) !== String(cache.user)) return res;
} catch (e2) { }
try {
var at = Number(cache.at) || 0;
if (at > 0 && typeof pcltDayKey === 'function') {
var day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at));
if (day && day !== pcltDayKey()) return res;
}
} catch (e3) { }
var G = A && A.Game, DEX = (G && G.DEX) || {}, copies = {};
try { copies = (G && G.S && G.S.fl && G.S.fl.copies) || {}; } catch (e4) { }
var maxLevel = Number((A.CONFIG && A.CONFIG.MAX_LEVEL) || 100) || 100;
var sbMax = 0;
try { sbMax = Math.round(Number((A.CONFIG && A.CONFIG.SHINY_DEX && A.CONFIG.SHINY_DEX.MAX) || 0) * 100); } catch (e5) { }
var T = A && A.TASTES, seen = {};
cache.friends.forEach(function (f) {
if (!f || f.status !== 'accepted' || !Array.isArray(f.lend)) return;
f.lend.forEach(function (fd) {
if (!fd || fd.u == null || fd.id == null) return;
var id = Number(fd.id) || 0, dex = DEX[id] || DEX[fd.id];
if (!id || !dex) return;
try { if (G && typeof G.isLegend === 'function' && G.isLegend(id)) return; } catch (e6) { }
var uid = 'f:' + String(f.uid || '') + ':' + String(fd.u);
if (seen[uid]) return;
seen[uid] = 1;
var mon = { uid: uid, id: id, level: Math.max(1, Math.min(maxLevel, fd.level | 0)), xp: 0, shiny: !!fd.shiny,
lent: { from: String(f.uid || ''), name: String(f.name || ''), u: fd.u } };
if (fd.shiny && fd.sb != null) mon.sb = Math.min(Math.max(0, Number(fd.sb) || 0), sbMax);
if (fd.rank >= 1 && fd.rank <= 5) mon.rank = fd.rank | 0;
if (fd.taste && (!T || typeof T.valid !== 'function' || T.valid(fd.taste))) mon.taste = fd.taste;
var cp = copies[uid];
if (cp && typeof cp === 'object') {
var merged = Object.assign({}, cp);
merged.uid = uid; merged.id = id; merged.level = mon.level; merged.xp = 0;
merged.shiny = mon.shiny; merged.lent = mon.lent;
if (mon.sb != null) merged.sb = mon.sb; else delete merged.sb;
if (mon.rank != null) merged.rank = mon.rank; else delete merged.rank;
if (mon.taste != null) merged.taste = mon.taste; else delete merged.taste;
mon = merged;
}
res.friendByUid[mon.lent.from] = f;
res.mons.push(mon);
});
});
} catch (e) { }
return res;
}
function pcltLendOffersMain() { try {
var A=window.__pcAPI,F=A&&A.FriendLend; if(!A||!F)return [];
var cfg=(A.CONFIG&&A.CONFIG.FRIENDS)||{},levels=cfg.LEVELS||[1,15,40,80],lo=(cfg.LOOT||[]),seen={},out=[],friendByUid={},mons=[];
if(typeof F.offers==='function'){ try{ mons=F.offers()||[]; }catch(e){ mons=[]; } }
if(!mons.length){ var cached=pcltLendCacheMons(A); mons=cached.mons||[]; friendByUid=cached.friendByUid||{}; }
mons.forEach(function(m){
if(!m||typeof m.uid!=='string'||m.uid.indexOf('f:')!==0||!m.lent||seen[m.uid])return;
seen[m.uid]=1;
var f=null; try{ if(typeof F.friendOf==='function') f=F.friendOf(m.lent.from); }catch(e){}
if(!f && friendByUid[m.lent.from]) f=friendByUid[m.lent.from];
var pts=0; if(f){ try{ pts=Number(F.total(f))||0; }catch(e){} if(!pts) pts=Number(f.pts)||0; }
var level=0; for(var i=0;i<levels.length;i++)if(pts>=levels[i])level=i+1;
var bonus=0; try{ if(typeof F.lootBonus==='function') bonus=Number(F.lootBonus(m))||0; }catch(e){}
if(!bonus) bonus=Number(lo[level-1])||0;
var statBonus=1;
try{if(A.FriendGifts&&typeof A.FriendGifts.bonus==='function')statBonus=Number(A.FriendGifts.bonus(pts))||1;else statBonus=Number((cfg.BONUS||[])[level-1])||1;}catch(e){statBonus=Number((cfg.BONUS||[])[level-1])||1;}
var cp={uid:m.uid,id:Number(m.id)||0,level:Number(m.level)||1,xp:0,shiny:!!m.shiny,lent:{from:String(m.lent.from||''),name:String(m.lent.name||''),u:m.lent.u||m.uid.split(':').pop()}};
if(m.rank)cp.rank=Number(m.rank)||0; if(m.taste)cp.taste=m.taste; if(m.shiny&&m.sb!=null)cp.sb=Math.max(0,Number(m.sb)||0); if(statBonus>1)cp.statMult=statBonus;
var fn=String(m.lent.name||(f&&f.name)||'').split('#')[0];
out.push({mon:cp,bonus:Math.max(0,Math.min(0.5,bonus)),pct:Math.round(Math.max(0,Math.min(0.5,bonus))*100),levelNum:level,friendName:fn,raidBonus:statBonus,raidBonusPct:Math.round((statBonus-1)*100)});
});
return out;
} catch(e){return [];} }
function pcltLendMonsMain() { try { return pcltLendOffersMain().map(function(x){return x&&x.mon;}).filter(function(m){return m&&m.uid;}); } catch(e){return [];} }
function pcltLendPayload(region) { var A=window.__pcAPI,F=A&&A.FriendLend,all=pcltLendOffersMain(); if(!F||!region)return []; try { if(F.hereLock&&F.hereLock(region))return []; return all.filter(function(x){try{return !F.lock(x.mon);}catch(e){return false;}}); } catch(e){return [];} }
function pcltLendSignature(region) { return pcltLendPayload(region).map(function(x){return x.mon.uid+':'+x.levelNum+':'+x.pct+':'+(x.mon.sb!=null?x.mon.sb:'');}).join(','); } window.__pcltLendOffers = pcltLendOffersMain; window.__pcltLendMons = pcltLendMonsMain; window.__pcltLendPayload = pcltLendPayload;
function underResultKey(bay) { return bay + '|' + String(Number(UNDER_OPT.start) || 1) + '|l:' + pcltLendSignature('sinnoh') + '|pf:' + (UNDER_OPT.preferFriends ? '1' : '0'); }
function underShowCached(bay) { var res = UNDER_OPT.results[underResultKey(bay)] || null; UNDER_OPT.result = res; UNDER_OPT.resultBay = res ? bay : -1; return res; }
function computeUnderOpt(bay) {
if (UNDER_OPT.busy || UNDER_OPT.applying) return;
var ugen = (UNDER_OPT.gen || 0) + 1; UNDER_OPT.gen = ugen;
UNDER_OPT.busy = true;
UNDER_OPT.busyBay = bay;
UNDER_OPT.progress = '准备模拟…';
UNDER_OPT.result = null;
UNDER_OPT.resultBay = -1;
UNDER_OPT.error = '';
UNDER_OPT.errorBay = -1;
UNDER_OPT.applyError = '';
UNDER_OPT.applyNotice = '';
UNDER_OPT.startSync = null;
render();
var uLastRender = 0; var ureq = underOptimizePc({ bay: bay, start: Number(UNDER_OPT.start) || 1, lends: pcltLendPayload('sinnoh'), preferFriends: !!UNDER_OPT.preferFriends }, function (m) { if (!UNDER_OPT.busy || UNDER_OPT.gen !== ugen) return; if (m && m.label) { UNDER_OPT.progress = String(m.label); var uNow = Date.now(); if (uNow - uLastRender >= 150) { uLastRender = uNow; if (tabName === 'under' && !pcltAutoRefreshBlocked()) render(); } } }); UNDER_OPT.reqId = ureq && ureq.requestId; if (UNDER_OPT.timer) clearTimeout(UNDER_OPT.timer); UNDER_OPT.timer = setTimeout(function () { if (UNDER_OPT.gen !== ugen || !UNDER_OPT.busy) return; UNDER_OPT.timer = null; UNDER_OPT.gen = (UNDER_OPT.gen || 0) + 1; var timedOutId = UNDER_OPT.reqId; UNDER_OPT.reqId = null; UNDER_OPT.busy = false; UNDER_OPT.busyBay = -1; UNDER_OPT.progress = ''; if (timedOutId != null && window.__pcltSim) { try { window.__pcltSim.cancel(timedOutId); } catch (e) { } } UNDER_OPT.error = '模拟等待超过180秒，已自动停止，请稍后重试。'; UNDER_OPT.errorBay = bay; if (tabName === 'under' && !pcltAutoRefreshBlocked()) render(); }, 180000); ureq.then(function (res) { if (UNDER_OPT.gen !== ugen) return; if (UNDER_OPT.timer) { clearTimeout(UNDER_OPT.timer); UNDER_OPT.timer = null; }
UNDER_OPT.busy = false;
UNDER_OPT.busyBay = -1; UNDER_OPT.progress = '';
UNDER_OPT.resultBay = bay;
var rkey = underResultKey(bay);
if (res && res.error) {
delete UNDER_OPT.results[rkey];
UNDER_OPT.result = null;
UNDER_OPT.error = String(res.error);
UNDER_OPT.errorBay = bay;
} else {
UNDER_OPT.results[rkey] = res;
UNDER_OPT.result = res;
UNDER_OPT.error = '';
UNDER_OPT.errorBay = -1;
}
if (tabName === 'under' && !pcltAutoRefreshBlocked()) render();
}, function (err) { if (UNDER_OPT.gen !== ugen) return; if (UNDER_OPT.timer) { clearTimeout(UNDER_OPT.timer); UNDER_OPT.timer = null; }
UNDER_OPT.busy = false;
UNDER_OPT.busyBay = -1; UNDER_OPT.progress = '';
delete UNDER_OPT.results[underResultKey(bay)];
UNDER_OPT.result = null;
UNDER_OPT.error = String((err && err.message) || err);
UNDER_OPT.errorBay = bay;
if (tabName === 'under' && !pcltAutoRefreshBlocked()) render();
});
}
function stopUnderOpt() { if (!UNDER_OPT.busy) return; if (UNDER_OPT.timer) { clearTimeout(UNDER_OPT.timer); UNDER_OPT.timer = null; } UNDER_OPT.gen = (UNDER_OPT.gen || 0) + 1; var rid = UNDER_OPT.reqId; UNDER_OPT.reqId = null; UNDER_OPT.busy = false; UNDER_OPT.busyBay = -1; UNDER_OPT.progress = ''; UNDER_OPT.error = ''; UNDER_OPT.errorBay = -1; if (rid != null && window.__pcltSim) { try { window.__pcltSim.cancel(rid); } catch (e) { } } if (tabName === 'under' && !pcltAutoRefreshBlocked()) render(); } function underStartSyncState(bay, simStart, gameStart) {
var b = Number(bay) || 0, s = Number(simStart) || 1;
var g = Number(gameStart != null ? gameStart : underGameStart(b));
var st = UNDER_OPT.startSync;
if (g !== s) {
if (st && Number(st.bay) === b && Number(st.start) === s) UNDER_OPT.startSync = null;
return { text: '', cls: 'empty' };
}
if (st && Number(st.bay) === b && Number(st.start) === s && st.changed) return { text: '游戏起始层数现在为' + s + '层！', cls: 'ok now' };
return { text: '游戏起始层已与模拟一致！', cls: 'ok' };
} function underResultHtml(r, gameStart) {
var avg = Number(r && r.avgRuns) > 1;
var loot = (r && r.loot) || {};
var floors = Number(r && r.floors) || 0;
var value = r && r.lootValue != null ? r.lootValue : loot.value;
var borrowed = (r.team || []).filter(function (m) { return m && m.lent; });
var startTxt = esc(String(r.start));
if (Number(r.startBonus) > 1) startTxt += ' 层 · 加成 ×' + esc(String(r.startBonus));
else startTxt += ' 层';
var out = [];
out.push('<div class="ug-b-head"><span class="ug-b-title">模拟结果</span><span class="ug-b-pill">起始层 ' + startTxt + '</span></div>');
var geodeVals = Array.isArray(loot.geodes) ? loot.geodes : []; var dropHtml = '<span class="ug-drop-pair"><span>金币 ' + esc(underFmt(loot.money)) + '</span><span>碎片 ' + esc(underFmt(loot.shards)) + '</span></span>' + GEODE_CN.map(function (gname, gi) { return '<span>' + esc(gname) + '×' + esc(String(Number(geodeVals[gi]) || 0)) + '</span>'; }).join('') + '<span>稀有糖 ' + esc(underFmt(loot.rareCandy)) + '</span>';var fbPct = Math.max(0, Math.round(Number(r.fb || 0) * 100));
var fbTip = fbPct > 0 ? '已计入好友租借的 +' + fbPct + '% 战利品加成：' : '好友租借的战利品加成也会计入：';
var dropTip = '以下为推荐队伍 20 次模拟的每趟平均掉落（已四舍五入，并非概率，仅供参考）。例如“至尊晶洞 ×0.2”表示平均每趟 0.2 个，即 20 次合计约 4 个。' + fbTip + '只放大金币、碎片和普通道具，晶洞、石板、化石不加成。结算时各项分别随机取整，实际收益以游戏内结算为准。';
 out.push('<div class="ug-b-grid"><div class="ug-b-card ug-b-combo-card"><div class="ug-b-combo">' +
'<div class="ug-b-metric ug-b-metric-f"><small>' + (avg ? '平均到达层数' : '最高层数') + '</small><strong>' + esc(String(floors)) + '</strong>' + (avg ? '<em>稳健层数评分 <b>' + esc(String(r.riskFloors != null ? r.riskFloors : '-')) + '</b></em>' : '') + '</div>' +
'<div class="ug-b-metric ug-b-metric-v"><small>' + (avg ? '平均' : '') + underValueLabel() + '</small><strong>' + esc(underFmt(Math.round(Number(value) || 0))) + '</strong>' + (avg ? '<em>稳健收益评分 <b>' + esc(String(r.riskValue != null ? r.riskValue : '-')) + '</b></em>' : '') + '</div>' +
'</div></div>' +
'<div class="ug-b-card"><small>模拟每趟平均掉落<span class="ul-info ug-drop-help" tabindex="0" role="button" aria-label="模拟掉落说明" data-tip="' + dropTip + '" data-tip-title="模拟掉落说明">?</span></small><strong class="ug-b-geode-list">' + dropHtml + '</strong></div></div>');
if (avg) out.push('<div class="ug-b-mini"><div class="ug-b-cell ug-b-range-cell"><small>样本最低/最高</small><b class="ug-b-range"><span>' + esc(String(r.worst != null ? r.worst : '-')) + '</span><i>/</i><span class="ug-b-high">' + esc(String(r.bestFloors != null ? r.bestFloors : (Array.isArray(r.floorRuns) && r.floorRuns.length ? Math.max.apply(null, r.floorRuns) : '-'))) + '</span></b></div><div class="ug-b-cell"><small>层数标准差</small><b>' + esc(String(r.stdFloors != null ? r.stdFloors : '-')) + '</b></div><div class="ug-b-cell warm"><small>当前选择层数</small><b class="ug-b-game-start" data-ug-bay="' + (Number(r.bay) || 0) + '">' + esc(String(gameStart || 1)) + ' 层</b></div></div>');
else out.push('<div class="ug-b-mini one"><div class="ug-b-cell warm"><small>当前选择层数</small><b class="ug-b-game-start" data-ug-bay="' + (Number(r.bay) || 0) + '">' + esc(String(gameStart || 1)) + ' 层</b></div></div>');
if (Number(r.left) <= 0) out.push('<div class="ug-b-warn">今日探险次数已用完；方案仅用于预先配置队伍。</div>');
out.push('<div class="ug-b-teamhead"><i></i>推荐队伍<span>共 ' + ((r.team || []).length) + ' 只 · 模拟评分最高' + (borrowed.length ? ' · 含 ' + borrowed.length + ' 只好友租借' : '') + '</span></div><div class="ug-b-team">');
(r.team || []).forEach(function (m, i) {
out.push('<div class="ug-b-line"><span class="idx">' + (i + 1) + '</span><b>' + esc(underMonName(m.id)) + '</b>' + (m.shiny ? '<span class="sh">✨</span>' : '') + (m.lent ? '<span class="ug-b-lendtag">借</span>' : '') + '<small>Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</small></div>');
});
out.push('</div>');
borrowed.forEach(function (m) { out.push('<div class="ug-b-lendinfo">借自 ' + esc(m.fromName || '好友') + ' · 友谊Lv.' + esc(String(m.friendLevel || 0)) + ' · 额外战利品 +' + esc(String(m.lootBonusPct != null ? m.lootBonusPct : Math.round((Number(m.lootBonus) || 0) * 100))) + '%</div>'); });
var startSync = underStartSyncState(r.bay, r.start, gameStart);
out.push('<div class="ug-b-actions"><button type="button" class="ug-b-apply ug-apply-btn pclt-act-apply"' + (UNDER_OPT.applying ? ' disabled' : '') + '>' + (UNDER_OPT.applying ? '上阵中…' : '一键上阵') + '</button><span class="ug-b-start-sync' + (startSync.cls ? ' ' + startSync.cls : '') + '" data-ug-bay="' + (Number(r.bay) || 0) + '" data-sim-start="' + esc(String(Number(r.start) || 1)) + '" aria-live="polite">' + esc(startSync.text) + '</span></div>');
if (UNDER_OPT.applyNotice) out.push('<div class="ug-b-msg ok">' + esc(UNDER_OPT.applyNotice) + '</div>');
if (UNDER_OPT.applyError) out.push('<div class="ug-b-msg err">' + esc(UNDER_OPT.applyError) + '</div>');
return out.join('');
}
function underEditorInfo() {
var root = document.getElementById('evt-pick');
if (!root || !root.classList.contains('open')) return null;
var head = document.getElementById('evt-pick-head');
if (!head || !head.querySelector('.ug-leg')) return null;
var h2 = head.querySelector('h2');
var text = String((h2 && h2.textContent) || head.textContent || '').trim();
var m = text.match(/\d+/);
return { team: m ? Number(m[0]) : 0, text: text };
}
function underGameStartSelect(bay) {
var root = document.getElementById('evt-pick');
if (!root || !root.classList.contains('open')) return null;
var sel = root.querySelector('#evt-go select[data-ug-from]');
if (!sel) return null;
var sb = sel.getAttribute('data-ug-from');
if (sb != null && Number(sb) !== Number(bay)) return null;
return sel;
}
function underSetGameStart(bay, start) {
var want = Number(start);
if (!isFinite(want) || want < 1) throw new Error('起始层数据无效');
var sel = underGameStartSelect(bay);
if (!sel) throw new Error('当前队伍编辑界面找不到起始层选项');
var has = false;
for (var i = 0; i < sel.options.length; i++) {
var op = sel.options[i];
if (Number(op.value) === want && !op.disabled) { has = true; break; }
}
if (!has) throw new Error('游戏内没有第' + want + '层可选');
var before = Number(sel.value) || 1;
if (before === want && Number(underGameStart(bay)) === want) return { changed: false, start: want };
sel.value = String(want);
sel.dispatchEvent(new Event('change', { bubbles: true }));
if (Number(underGameStart(bay)) !== want) throw new Error('游戏起始层修改未生效');
return { changed: true, start: want };
}
function applyUnderTeam(result) {
if (!result || UNDER_OPT.applying) return;
UNDER_OPT.startSync = null;
var bay = Number(result.bay);
if (!isFinite(bay)) {
UNDER_OPT.applyError = '方案缺少队伍编号，已取消上阵';
UNDER_OPT.applyNotice = '';
render();
return;
}
var expected = bay + 1;
var info = underEditorInfo();
if (!info) {
UNDER_OPT.applyError = '请先打开游戏内「队伍' + expected + ' · 地下通道」的队伍编辑界面';
UNDER_OPT.applyNotice = '';
render();
return;
}
if (!info.team) {
UNDER_OPT.applyError = '无法识别当前队伍编号，已取消上阵';
UNDER_OPT.applyNotice = '';
render();
return;
}
if (info.team !== expected) {
UNDER_OPT.applyError = '当前打开的是队伍' + info.team + ' · 地下通道，不是队伍' + expected + ' · 地下通道，已取消上阵';
UNDER_OPT.applyNotice = '';
render();
return;
}
var team = result.team || [];
if (team.length !== 3 || team.some(function (m) { return !m || !m.uid; })) {
UNDER_OPT.applyError = '推荐队伍数据不完整';
UNDER_OPT.applyNotice = '';
render();
return;
}
var want = team.map(function (m) { return m.uid; });
var API = window.__pcAPI || null;
var G = API && API.Game, hasGameData = !!(G && G.S && Array.isArray(G.S.mons));
var by = {};
if (hasGameData) G.S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
if (!Object.keys(by).length) {
try {
var rawSave = localStorage.getItem('gachamon-save-v1');
var saveObj = rawSave ? JSON.parse(rawSave) : null;
if (saveObj && Array.isArray(saveObj.mons)) saveObj.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
} catch (e) { }
}
var F = API && API.FriendLend, lm = {};
try { pcltLendOffersMain().forEach(function (x) { lm[x.mon.uid] = x.mon; }); } catch (e) { }
want.forEach(function (u) {
if (!by[u] && G && G.getMon) { try { var gm = G.getMon(u); if (gm) by[u] = gm; } catch (e) { } }
if (!by[u] && lm[u]) by[u] = lm[u];
});
if (hasGameData && want.some(function (u) { return !by[u]; })) {
UNDER_OPT.applyError = '推荐队伍中有宝可梦已不在当前 PC 中';
UNDER_OPT.applyNotice = '';
render();
return;
}
team.forEach(function (m) {
if (!m || !m.uid) return;
if (!by[m.uid]) by[m.uid] = { uid: m.uid, id: Number(m.id) || 0, level: Number(m.level) || 0, lent: !!m.lent, fromName: m.fromName || '' };
else if (!by[m.uid].id) by[m.uid] = Object.assign({}, by[m.uid], { id: Number(m.id) || 0 });
});
if (want.some(function (u) { return !by[u] || !by[u].id; })) {
UNDER_OPT.applyError = '推荐队伍数据不完整';
UNDER_OPT.applyNotice = '';
render();
return;
}
var lentWant = want.filter(function (u) { return by[u] && by[u].lent; });
if (lentWant.length > 1) {
UNDER_OPT.applyError = '推荐队伍超过1只好友租借宝可梦，未上阵';
UNDER_OPT.applyNotice = '';
render();
return;
}
if (lentWant.length) {
var lendErr = '';
try { lendErr = F ? (F.lock(by[lentWant[0]]) || F.hereLock('sinnoh') || '') : ''; } catch (e) { lendErr = String((e && e.message) || e); }
if (lendErr) { UNDER_OPT.applyError = '好友租借不可用：' + lendErr; UNDER_OPT.applyNotice = ''; render(); return; }
}
function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
function waitFor(fn, ms) {
return new Promise(function (resolve) {
var t0 = Date.now();
(function tick() {
var v = null;
try { v = fn(); } catch (e) { }
if (v) return resolve(v);
if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
setTimeout(tick, 30);
})();
});
}
function setField(el, v) {
if (!el) return;
try {
var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
d.set.call(el, v);
} catch (e) { el.value = v; }
el.dispatchEvent(new Event('input', { bubbles: true }));
}
function tap(el) {
if (!el) return;
var r = el.getBoundingClientRect();
var x = r.x + r.width / 2, y = r.y + r.height / 2;
var base = {
bubbles: true, cancelable: true, composed: true, pointerId: 7,
pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y
};
el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ buttons: 1 }, base)));
el.dispatchEvent(new PointerEvent('pointerup', Object.assign({ buttons: 0 }, base)));
}
function currentInfo() {
var x = underEditorInfo();
return x && x.team === expected ? x : null;
}
function teamNow() {
var cells = qa('#evt-team .slot[data-uid]');
cells.sort(function (a, b) {
var sa = Number(a.getAttribute('data-slot')), sb = Number(b.getAttribute('data-slot'));
if (isNaN(sa) || isNaN(sb)) return 0;
return sa - sb;
});
var out = [];
cells.forEach(function (el) {
var u = el.getAttribute('data-uid');
if (u && out.indexOf(u) < 0) out.push(u);
});
return out;
}
function slotEl(uid) {
return qa('#evt-team .slot[data-uid]').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
}
function cellEl(uid) {
return qa('#evt-pc .pc-cell:not(.evt-lock), #evt-lend .pc-cell:not(.evt-lock)').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
}
async function closeFilters() {
if (q('#evt-shiny.on')) {
var sh = q('#evt-shiny');
if (sh) sh.click();
await sleep(40);
}
for (var i = 0; i < 12; i++) {
var all = q('#evt-active [data-clear="all"]');
if (all) { all.click(); await sleep(40); continue; }
var pills = qa('#evt-active [data-clear]');
if (pills.length) { pills[0].click(); await sleep(40); continue; }
break;
}
var search = q('#evt-search');
if (search) setField(search, '');
}
function gameNames(id) {
var out = [];
function add(v) {
if (v == null) return;
v = String(v).trim();
if (v && out.indexOf(v) < 0) out.push(v);
}
try { add(G.DEX && G.DEX[id] && G.DEX[id].name); } catch (e) { }
add(underMonName(id));
try {
if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
var base = API.FORMS.baseOf(id);
if (base) {
add(G.DEX && G.DEX[base] && G.DEX[base].name);
add(underMonName(base));
var lab = API.FORMS.label ? API.FORMS.label(id) : '';
if (lab) {
var bn = (G.DEX && G.DEX[base] && G.DEX[base].name) || underMonName(base);
add(bn + '·' + lab);
add(lab);
}
}
}
} catch (e) { }
return out;
}
async function findCell(uid) {
var m = by[uid], wantTab = m && m.lent ? 'lend' : 'pc';
var tab = q('#evt-seg [data-tab="' + wantTab + '"]');
if (wantTab === 'lend' && !tab) return null;
if (tab && !tab.classList.contains('on')) { tab.click(); await sleep(180); }
var cell = cellEl(uid);
if (cell) return cell;
var names = gameNames(m.id);
var search = q('#evt-search');
for (var i = 0; i < names.length; i++) {
if (!search) break;
setField(search, names[i]);
await sleep(90);
cell = await waitFor(function () { return cellEl(uid); }, 1600);
if (cell) return cell;
}
if (search) { setField(search, ''); await sleep(90); }
cell = cellEl(uid);
if (cell) return cell;
var grid = q(wantTab === 'lend' ? '#evt-lend' : '#evt-pc');
if (!grid) return null;
var sc = grid;
while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
sc = sc || document.scrollingElement;
if (!sc) return null;
var y0 = sc.scrollTop;
for (var j = 0; j < 60 && !cell; j++) {
sc.scrollTop = y0 + j * Math.max(200, sc.clientHeight * 0.7);
await sleep(110);
cell = cellEl(uid);
if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
}
return cell;
}
async function takeOut(uid) {
var s = slotEl(uid);
if (!s) throw new Error(underMonName(by[uid].id) + ' 不在当前队伍槽位里');
s.scrollIntoView({ block: 'center' });
await sleep(40);
tap(s);
var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
await sleep(60);
if (!ok) throw new Error(underMonName(by[uid].id) + ' 从队伍里移出失败');
}
async function putIn(uid) {
var cell = await findCell(uid);
if (!cell) throw new Error(underMonName(by[uid].id) + ' 在队伍编辑界面中找不到（可能在别的队伍或今日已出发）');
cell.scrollIntoView({ block: 'center' });
await sleep(70);
cell = cellEl(uid) || cell;
tap(cell);
var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
await sleep(60);
if (!ok) throw new Error(underMonName(by[uid].id) + ' 没有进入队伍（可能在别的队伍或今日已出发）');
}
async function clearTeam() {
var guard = 0;
while (teamNow().length && guard++ < 10) {
await takeOut(teamNow()[0]);
}
if (teamNow().length) throw new Error('清空当前队伍失败');
}
async function setTeamOrder(list) {
await clearTeam();
for (var i = 0; i < list.length; i++) {
await putIn(list[i]);
}
var now = teamNow();
for (var j = 0; j < list.length; j++) {
if (now[j] !== list[j]) throw new Error('上阵后队伍顺序不一致');
}
}
var prev = teamNow();
var targetStart = Number(result.start) || 1;
var prevStart = underGameStart(bay);
var startChanged = false;
UNDER_OPT.startSync = null;
UNDER_OPT.applying = true;
UNDER_OPT.applyError = '';
UNDER_OPT.applyNotice = '正在通过队伍' + expected + ' · 地下通道的队伍编辑界面上阵…';
render();
(async function () {
try {
if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已取消上阵');
var startRes = underSetGameStart(bay, targetStart);
startChanged = !!startRes.changed;
UNDER_OPT.startSync = { bay: bay, start: targetStart, changed: startChanged };
if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已取消上阵');
if (prev.join('|') === want.join('|')) {
UNDER_OPT.applyNotice = '队伍已经是推荐阵容';
return;
}
await closeFilters();
if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已取消上阵');
await setTeamOrder(want);
if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已停止上阵');
UNDER_OPT.applyNotice = '已上阵到队伍' + expected + ' · 地下通道';
UNDER_OPT.applyError = '';
} catch (e) {
var restored = '';
try {
if (currentInfo() && prev.length) {
await setTeamOrder(prev);
restored = '，已恢复原队伍';
}
} catch (e2) {
restored = '，恢复原队伍失败';
}
var startRestored = '';
if (startChanged) {
try {
if (currentInfo()) {
underSetGameStart(bay, prevStart);
startRestored = '，起始层已恢复';
} else {
startRestored = '，起始层未能恢复';
}
} catch (e3) {
startRestored = '，起始层恢复失败';
}
}
UNDER_OPT.startSync = null;
UNDER_OPT.applyError = String((e && e.message) || e) + restored + startRestored;
UNDER_OPT.applyNotice = '';
} finally {
UNDER_OPT.applying = false;
render();
}
})();
}
var BAY_CN = ['第一队', '第二队', '第三队', '第四队'];
function underDeepestFloor(save) {
var n = 0;
try { var A0 = window.__pcAPI, U0 = A0 && A0.Underground; if (U0 && typeof U0.deepest === 'function') { var d = Number(U0.deepest()); if (isFinite(d) && d > n) n = d; } } catch (e) { }
try { var u = (save && save.under) || (((window.__pcAPI && window.__pcAPI.Game && window.__pcAPI.Game.S) || {}).under) || {}; var mx = Math.max(Number(u.top) || 0, Number(u.best) || 0); if (mx > n) n = mx; } catch (e) { }
return n;
}
function underStartFloors(save) {
var A = window.__pcAPI || {};
try { var U = A.Underground; if (U && typeof U.starts === 'function') { var arr = U.starts(); if (Array.isArray(arr) && arr.length) { var ok = arr.map(Number).filter(function (x) { return isFinite(x) && x >= 1; }); if (ok.length) return ok; } } } catch (e) { }
var CF = (A.CONFIG && A.CONFIG.UNDERGROUND) || {};
return [1].concat((CF.START_FLOORS || [25, 50, 75, 100, 150]).filter(function (f) { return underDeepestFloor(save) >= Number(f); }));
}
function underGameStart(bay, starts) {
try {
var v = 1, map = JSON.parse(localStorage.getItem('pc-ug-from') || '{}') || {}, gsv = Number(map[bay]);
if (!starts) { var S = (window.__pcAPI && window.__pcAPI.Game && window.__pcAPI.Game.S) || {}, U = (window.__pcAPI && window.__pcAPI.CONFIG && window.__pcAPI.CONFIG.UNDERGROUND) || {}; starts = underStartFloors({ under: (S && S.under) || null }); }
if (starts.indexOf(gsv) >= 0) v = gsv;
return v;
} catch (e) { return 1; }
}
function underDailyLeft() {
try {
var A = window.__pcAPI, U = A && A.Underground;
if (U && typeof U.left === 'function') { var left = Number(U.left()), cap = null; try { cap = typeof U.perDay === 'function' ? Number(U.perDay()) : null; } catch (e) { } if (isFinite(left)) return String(Math.max(0, left)) + '/' + (isFinite(cap) ? String(cap) : '—'); }
} catch (e) { }
try {
var root = document.getElementById('screen-underground'); if (!root) return '';
var sum = root.querySelector('.map-sum[data-ug-sum]') || root.querySelector('.map-sum'); if (!sum) return '';
var m = String(sum.textContent || '').match(/探险\s*[：:]\s*(\d+)\s*\/\s*(\d+)/);
return m ? m[1] + '/' + m[2] : '';
} catch (e) { return ''; }
}
var pcltUnderLedger=null,pcltUnderRewardPrev=null,pcltUnderEarnOpen=false;var PCLT_UG_EARN_KEY='pclt-mg-under-earnings-v1';function pcltUnderEarnNum(v){v=Number(v);return isFinite(v)&&v>0?Math.floor(v):0;}function pcltUnderEarnDay(A){try{var U=A&&A.Underground;if(U&&typeof U.dayKey==='function'){var d=U.dayKey();if(d)return String(d);}}catch(e){}try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date());}catch(e){return '';}}function pcltUnderEarnOwner(A){try{var tr=A.Game.S.trainer||{};return String(tr.id!=null&&tr.id!==''?tr.id:(tr.name||''));}catch(e){return '';}}function pcltUnderEarnNew(day,owner){return {v:4,day:day,owner:owner,count:0,money:0,shards:0,items:{},geodes:[0,0,0,0,0],plates:0,fossils:{},legacyFossils:0,seeded:false,updatedAt:0};}function pcltUnderEarnSeed(A){try{var U=A&&A.Underground;if(!U||typeof U.today!=='function')return 0;var st=U.today(),day=pcltUnderEarnDay(A),active=0;(st.slots||[]).forEach(function(sl){try{if(sl&&sl.start!=null&&U.dayKey(sl.start)===day)active++;}catch(e){}});return Math.max(0,(Number(st.sent)||0)-active);}catch(e){return 0;}}function pcltUnderEarnLedger(A){var day=pcltUnderEarnDay(A),owner=pcltUnderEarnOwner(A);if(!day)return null;if(pcltUnderLedger&&pcltUnderLedger.day===day&&pcltUnderLedger.owner===owner)return pcltUnderLedger;var L=pcltUnderEarnNew(day,owner),dirty=false;try{var o=JSON.parse(localStorage.getItem(PCLT_UG_EARN_KEY)||'null');if(o&&o.day===day&&String(o.owner||'')===owner){L.count=pcltUnderEarnNum(o.count);L.money=pcltUnderEarnNum(o.money);L.shards=pcltUnderEarnNum(o.shards);L.plates=pcltUnderEarnNum(o.plates);L.seeded=!!o.seeded;L.updatedAt=Number(o.updatedAt)||0;if(Number(o.v||0)>=4){if(o.fossils&&typeof o.fossils==='object'&&!Array.isArray(o.fossils))Object.keys(o.fossils).forEach(function(k){var n=pcltUnderEarnNum(o.fossils[k]);if(n)L.fossils[k]=n;});else L.legacyFossils=pcltUnderEarnNum(o.fossils);}else{dirty=true;}if(o.items&&typeof o.items==='object')Object.keys(o.items).forEach(function(k){var n=pcltUnderEarnNum(o.items[k]);if(n)L.items[k]=n;});if(Array.isArray(o.geodes))for(var i=0;i<5;i++)L.geodes[i]=pcltUnderEarnNum(o.geodes[i]);pcltUnderLedger=L;if(dirty){try{pcltUnderEarnSave();}catch(e){}}return L;}}catch(e){}var seed=pcltUnderEarnSeed(A);L.count=seed;L.seeded=seed>0;pcltUnderLedger=L;return L;}function pcltUnderEarnSave(){try{localStorage.setItem(PCLT_UG_EARN_KEY,JSON.stringify(pcltUnderLedger));}catch(e){}}function pcltUnderEarnSnapshot(A){try{var G=A.Game,S=G.S,U=A.Underground;if(!S||!S.under||!U)return null;var mons={};(S.mons||[]).forEach(function(m){if(m&&m.uid!=null)mons[String(m.uid)]={id:Number(m.id)||0};});var items={},raw=S.items||{};Object.keys(raw).forEach(function(k){if(k==='event-shard')return;var n=Number(raw[k])||0;if(n>0)items[k]=n;});var slots={};(S.under.slots||[]).forEach(function(sl){if(sl&&sl.id!=null)slots[String(sl.id)]={team:Array.isArray(sl.team)?sl.team.map(String):[]};});var geos=S.under.geodes||[];return {day:pcltUnderEarnDay(A),owner:pcltUnderEarnOwner(A),slots:slots,mons:mons,items:items,money:Number(U.money&&U.money())||0,shards:Number(U.shards&&U.shards())||0,geodes:[0,1,2,3,4].map(function(i){return Number(geos[i])||0;}),plates:Object.keys(S.under.plates||{}).filter(function(k){return Number(S.under.plates[k])>0;}).sort()};}catch(e){return null;}}function pcltUnderEarnTick(){try{var A=window.__pcAPI;if(!A||!A.Game||!A.Game.S||!A.Underground)return;var cur=pcltUnderEarnSnapshot(A);if(!cur||!cur.day)return;var L=pcltUnderEarnLedger(A);if(!L)return;var prev=pcltUnderRewardPrev;pcltUnderRewardPrev=cur;if(!prev||prev.day!==cur.day||prev.owner!==cur.owner){pcltUnderEarnRefreshCard();return;}var removed=[];Object.keys(prev.slots).forEach(function(id){if(!cur.slots[id])removed.push(prev.slots[id]);});if(!removed.length)return;var dMoney=Math.max(0,cur.money-prev.money),dShards=Math.max(0,cur.shards-prev.shards),dItems={},hasItems=false;Object.keys(cur.items).forEach(function(k){var d=cur.items[k]-(prev.items[k]||0);if(d>0){dItems[k]=d;hasItems=true;}});var dGeodes=[0,0,0,0,0],hasGeo=false;for(var i=0;i<5;i++){var dg=cur.geodes[i]-prev.geodes[i];if(dg>0){dGeodes[i]=dg;hasGeo=true;}}var dPlates=cur.plates.filter(function(k){return prev.plates.indexOf(k)<0;}).length;var dFossils={},dFossilKinds=0,returned={};removed.forEach(function(sl){sl.team.forEach(function(uid){returned[uid]=1;});});Object.keys(cur.mons).forEach(function(uid){if(prev.mons[uid]||returned[uid])return;var fid=cur.mons[uid].id||0;if(fid)dFossils[fid]=(dFossils[fid]||0)+1;});dFossilKinds=Object.keys(dFossils).length;if(!(dMoney||dShards||hasItems||hasGeo||dPlates||dFossilKinds))return;L.count+=removed.length;L.money+=dMoney;L.shards+=dShards;Object.keys(dItems).forEach(function(k){L.items[k]=(L.items[k]||0)+dItems[k];});for(var g=0;g<5;g++)L.geodes[g]+=dGeodes[g];L.plates+=dPlates;Object.keys(dFossils).forEach(function(fid){L.fossils[fid]=(L.fossils[fid]||0)+dFossils[fid];});L.updatedAt=Date.now();pcltUnderEarnSave();pcltUnderEarnRefreshCard();}catch(e){}}function pcltUnderEarnFmt(n){return String(Math.max(0,Math.round(Number(n)||0))).replace(/\B(?=(\d{3})+(?!\d))/g,',');}function pcltUnderEarnMonName(id){try{var n=window.__pcltMonName(Number(id));return n==null?('#'+id):String(n);}catch(e){return FOSSIL_CN[id]||('#'+id);}}function pcltUnderEarnItemName(id){if(ITEM_CN[id])return ITEM_CN[id];try{var A=window.__pcAPI,n=A&&A.ITEM_NAMES&&A.ITEM_NAMES[id];if(typeof n==='string'&&n)return n;}catch(e){}return id;} function pcltUnderEarnSummary(){var L=pcltUnderLedger;if(!L)return '<div class="ug-earn-none">今日暂无领取记录</div>';var rows=[],stats=[];if(L.money>0)stats.push('<span class="ug-earn-stat ug-earn-coin"><small>金币</small><b>'+pcltUnderEarnFmt(L.money)+'</b></span>');if(L.shards>0)stats.push('<span class="ug-earn-stat ug-earn-shard"><small>碎片</small><b>'+pcltUnderEarnFmt(L.shards)+'</b></span>');if(stats.length)rows.push('<div class="ug-earn-currency">'+stats.join('')+'</div>');var gs=[];[4,3,2,1,0].forEach(function(i){var n=L.geodes[i];if(n>0)gs.push('<span class="ug-earn-tag ug-earn-geo ug-geo-t'+i+'"><span class="ug-earn-geo-name">'+esc(GEODE_CN[i]||('晶洞'+i))+'</span><b>×'+pcltUnderEarnFmt(n)+'</b></span>');});if(gs.length)rows.push('<div class="ug-earn-row"><small>晶洞</small><div class="ug-earn-tags">'+gs.join('')+'</div></div>');var fs=[];Object.keys(L.fossils||{}).forEach(function(id){var n=L.fossils[id];if(n>0)fs.push('<span class="ug-earn-tag">'+esc(pcltUnderEarnMonName(id))+' <b>×'+pcltUnderEarnFmt(n)+'</b></span>');});if(L.legacyFossils>0)fs.push('<span class="ug-earn-tag">未分类化石 <b>×'+pcltUnderEarnFmt(L.legacyFossils)+'</b></span>');if(fs.length)rows.push('<div class="ug-earn-row"><small>化石</small><div class="ug-earn-tags">'+fs.join('')+'</div></div>');var its=[];Object.keys(L.items).forEach(function(k){var n=L.items[k];if(n>0)its.push('<span class="ug-earn-tag">'+esc(pcltUnderEarnItemName(k))+' <b>×'+pcltUnderEarnFmt(n)+'</b></span>');});if(L.plates>0)its.push('<span class="ug-earn-tag">石板 <b>×'+pcltUnderEarnFmt(L.plates)+'</b></span>');if(its.length)rows.push('<div class="ug-earn-row"><small>道具</small><div class="ug-earn-tags">'+its.join('')+'</div></div>');if(!rows.length)return '<div class="ug-earn-none">'+(L.seeded&&L.count?'启用前的奖励未记录':'今日暂无领取记录')+'</div>';return rows.join('');}function pcltUnderEarnCardFlip(t){pcltUnderEarnOpen=!pcltUnderEarnOpen;var c=t&&t.parentNode;if(c&&c.classList)c.outerHTML=pcltUnderEarnCardHTML();}function pcltUnderEarnCardHTML(){var A=window.__pcAPI;var L=(A&&A.Game&&A.Game.S&&A.Underground)?pcltUnderEarnLedger(A):pcltUnderLedger;var open=pcltUnderEarnOpen;return '<div class="ug-earn-card'+(open?' open':'')+'"><div class="ug-earn-toggle" role="button" tabindex="0" aria-expanded="'+(open?'true':'false')+'"><span class="ug-earn-ic">✦</span><span class="ug-earn-title">今日收益</span><span class="ul-info ug-earn-help" tabindex="0" data-tip="under-earn-help" aria-label="只统计本机今日收益，跨设备无法继承。">?</span><span class="ug-earn-arrow">▸</span></div><div class="ug-earn-body"'+(open?'':' hidden')+'><div class="ug-earn-line">今日领取地下通道奖励 <b>'+(L?L.count:0)+'</b> 次</div><div class="ug-earn-details">'+pcltUnderEarnSummary()+'</div></div></div>';}function pcltUnderEarnRefreshCard(){try{var c=document.querySelector('#pclt-mg .ug-earn-card');if(c)c.outerHTML=pcltUnderEarnCardHTML();}catch(e){}}function pcltUnderSetHtml(html) { if (listEl.__pcltUnderHtml === html && listEl.querySelector('.ug-wrap')) return false; listEl.innerHTML = html; listEl.__pcltUnderHtml = html; return true; }
function renderUnder(save) {
setStatus('');
var all = (save && save.under && save.under.slots) || [], UC = (window.__pcAPI && window.__pcAPI.CONFIG && window.__pcAPI.CONFIG.UNDERGROUND) || {}; var ugStarts = underStartFloors(save); if (ugStarts.indexOf(Number(UNDER_OPT.start) || 0) < 0) UNDER_OPT.start = ugStarts[0];
var maxExtra = Array.isArray(UC.SLOT_BUY) ? UC.SLOT_BUY.length : 3;
var cap = Math.max(Number(UC.SLOTS) || 1, 1) + Math.min(Math.max(0, Number(save && save.under && save.under.extra) || 0), maxExtra);
cap = Math.max(cap, all.length); all.forEach(function (sl) { if (sl.bay != null) cap = Math.max(cap, sl.bay + 1); });
var bays = [];
for (var i = 0; i < cap; i++) {
bays.push(all.filter(function (sl) { return sl.bay === i; })[0] || null);
}
if (slotIdx >= bays.length) slotIdx = 0;
var sl = bays[slotIdx];
var gameStart = underGameStart(slotIdx, ugStarts);
function bayName(i) { return BAY_CN[i] || ('位置 ' + (i + 1)); }
function bindBays() {
listEl.querySelectorAll('.ug-bay').forEach(function (b) {
b.onclick = function () {
if (UNDER_OPT.applying) return;
var i = Number(b.getAttribute('data-bay')) || 0;
if (i === slotIdx) return;
slotIdx = i;
UNDER_OPT.error = ''; UNDER_OPT.errorBay = -1; UNDER_OPT.applyError = ''; UNDER_OPT.applyNotice = ''; UNDER_OPT.startSync = null;
underShowCached(slotIdx);
render();
};
});
}
var h = ['<div class="ug-wrap">' + pcltUnderEarnCardHTML() + '<div class="ug-bays" role="tablist" aria-label="探险队伍">' + bays.map(function (_, i) { return '<button type="button" class="ug-bay' + (i === slotIdx ? ' on' : '') + '" data-bay="' + i + '" role="tab" aria-selected="' + (i === slotIdx ? 'true' : 'false') + '"' + (UNDER_OPT.applying ? ' disabled' : '') + '>' + esc(bayName(i)) + '</button>'; }).join('') + '</div>'];
if (!sl) {
var themeKey = (save && save.under && save.under.next && save.under.next[slotIdx]) || '';
var underStatus = '当前未派出', underDesc = '选择起始层，开始计算这支队伍的推荐阵容。';
if (UNDER_OPT.applying) { underStatus = '正在上阵队伍…'; underDesc = '请稍候，正在操作游戏内队伍。'; }
else if (UNDER_OPT.busy && UNDER_OPT.busyBay === slotIdx) { underStatus = '正在计算推荐队伍'; underDesc = UNDER_OPT.progress || '正在模拟候选队伍并复测，约 1 分钟…'; }
else if (UNDER_OPT.busy) { underDesc = '其他队伍正在计算，本队可以稍后再试。'; }
h.push('<div class="ug-hero"><div class="ug-hero-top"><span>' + esc(bayName(slotIdx)) + ' · 当前状态</span><span class="ug-pill">主题 · ' + esc(underThemeName(themeKey)) + '</span></div><div class="ug-hero-state">' + underStatus + '</div><div class="ug-hero-desc">' + underDesc + '</div></div>');
h.push('<div class="ug-sub">探险设置</div>'); var pfHelp='兼顾好友优先和实际强度。开启后，同种、同等级、同等阶的好友借用即使实际属性落后自有3%以内，也会优先推荐好友；差得更多则保留自有。'; h.push('<div class="ug-pref"><span class="ug-pref-name"><span class="ug-pref-title">优先好友</span><span class="ul-info ug-pref-help" tabindex="0" data-tip="under-prefer-friends" aria-label="优先好友说明：' + pfHelp + '">?</span></span><button type="button" class="ug-pref-toggle' + (UNDER_OPT.preferFriends ? ' on' : '') + '" role="switch" aria-checked="' + (UNDER_OPT.preferFriends ? 'true' : 'false') + '" aria-label="优先好友"' + ((UNDER_OPT.busy || UNDER_OPT.applying) ? ' disabled' : '') + '><span class="ug-pref-knob"></span></button></div>');
var levels = ugStarts.map(function (f) { return '<button type="button" class="ug-start-opt' + (Number(UNDER_OPT.start) === Number(f) ? ' on' : '') + '" data-start="' + f + '"' + ((UNDER_OPT.busy || UNDER_OPT.applying) ? ' disabled' : '') + '>' + f + ' 层</button>'; }).join('');
var calcLabel = UNDER_OPT.applying ? '上阵中…' : (UNDER_OPT.busy ? (UNDER_OPT.busyBay === slotIdx ? '计算中…' : '其他位置计算中…') : '计算推荐队伍');
var calcBtn = (UNDER_OPT.busy && UNDER_OPT.busyBay === slotIdx) ? '<button type="button" class="ug-calc-btn ug-stop-btn pclt-act-stop">■ 停止模拟</button>' : '<button type="button" class="ug-calc-btn ug-opt-btn pclt-act-start"' + ((UNDER_OPT.busy || UNDER_OPT.applying) ? ' disabled' : '') + '>' + calcLabel + '</button>'; h.push('<div class="ug-cfg"><div class="ug-cfg-head"><span class="ug-cfg-title">起始层</span><span class="ug-cfg-hint">选择从哪里开始模拟</span></div><div class="ug-levels">' + levels + '</div>' + calcBtn + '</div>');
if (UNDER_OPT.error && UNDER_OPT.errorBay === slotIdx) h.push('<div class="ug-warn"><b>模拟未完成</b><span>' + esc(UNDER_OPT.error) + '</span></div>');
if (UNDER_OPT.result && UNDER_OPT.resultBay === slotIdx) h.push(underResultHtml(UNDER_OPT.result, gameStart));
h.push('</div>');
if (pcltUnderSetHtml(h.join(''))) bindBays();
listEl.querySelectorAll('.ug-start-opt').forEach(function (b) {
b.onclick = function () {
if (UNDER_OPT.busy || UNDER_OPT.applying) return;
UNDER_OPT.start = Number(b.getAttribute('data-start')) || 1;
UNDER_OPT.error = ''; UNDER_OPT.errorBay = -1; UNDER_OPT.applyError = ''; UNDER_OPT.applyNotice = ''; UNDER_OPT.startSync = null;
underShowCached(slotIdx);
render();
};
});
var optBtn = listEl.querySelector('.ug-opt-btn');
if (optBtn) optBtn.onclick = function () { computeUnderOpt(slotIdx); }; var stopUnderBtn = listEl.querySelector('.ug-stop-btn'); if (stopUnderBtn) stopUnderBtn.onclick = stopUnderOpt; var prefBtn=listEl.querySelector('.ug-pref-toggle'); if(prefBtn) prefBtn.onclick=function(){ if(UNDER_OPT.busy||UNDER_OPT.applying)return; UNDER_OPT.preferFriends=!UNDER_OPT.preferFriends; try{localStorage.setItem(PCLT_UG_PREFER_KEY,UNDER_OPT.preferFriends?'1':'0');}catch(e){} UNDER_OPT.results={}; UNDER_OPT.result=null; UNDER_OPT.resultBay=-1; UNDER_OPT.error=''; UNDER_OPT.errorBay=-1; UNDER_OPT.applyError=''; UNDER_OPT.applyNotice=''; UNDER_OPT.startSync=null; render(); };
var applyBtn = listEl.querySelector('.ug-apply-btn');
if (applyBtn) applyBtn.onclick = function () { applyUnderTeam(UNDER_OPT.result); };
if (UNDER_OPT.applying) {
setFoot('地下探险 · 正在上阵队伍…');
} else if (UNDER_OPT.busy) {
setFoot('地下探险 · ' + (UNDER_OPT.progress || '正在模拟队伍方案…'));
} else if (UNDER_OPT.error && UNDER_OPT.errorBay === slotIdx) {
setFoot('地下探险 · 模拟失败');
} else if (UNDER_OPT.result && UNDER_OPT.resultBay === slotIdx) {
setFoot(UNDER_OPT.result && Number(UNDER_OPT.result.wallMs) > 0 ? '地下探险 · 共计 ' + (Number(UNDER_OPT.result.wallMs) / 1000).toFixed(1) + ' 秒' : '地下探险 · 队伍方案（模拟）');
} else {
setFoot('地下探险 · 选择起始层后计算推荐队伍');
}
return;
}
var a = aggUnder(sl);
var left = Math.max(0, (Number(sl.end) || 0) - Date.now());
var mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
var timeTxt = left > 0 ? (mm + ' 分 ' + (ss < 10 ? '0' : '') + ss + ' 秒') : '已完成';
var items = Object.keys(a.items).map(function (id) {
return (ITEM_CN[id] || id) + ' ×' + Number(a.items[id]).toLocaleString(undefined, { maximumFractionDigits: 1 });
});
var geo = a.geodes.map(function (n, t) {
return n ? (GEODE_CN[t] || ('晶洞' + t)) + ' ×' + n : '';
}).filter(Boolean);
h.push('<div class="ug-hero' + (left > 0 ? ' live' : ' done') + '"><div class="ug-hero-top"><span>' + esc(bayName(slotIdx)) + ' · 当前状态</span><span class="ug-pill">主题 · ' + esc(underThemeName(sl.theme)) + '</span></div><div class="ug-hero-state">' + (left > 0 ? '进行中' : '已完成') + '</div><div class="ug-hero-desc">' + (left > 0 ? (a.fb ? '探险进行中，以下为计入好友租借加成的预估收益。' : '探险进行中，以下为预估收益。') : (a.fb ? '探险已完成，以下为计入好友租借加成的预估收益，实际以游戏结算为准。' : '探险已完成，以下为本次收益。')) + '</div></div>');
h.push('<div class="ug-stats"><div class="ug-stat"><small>预计层数</small><b>' + a.floors + '</b></div><div class="ug-stat"><small>剩余时间</small><b>' + timeTxt + '</b></div><div class="ug-stat"><small>金币' + (a.fb ? '（含加成）' : '') + '</small><b>' + Number(a.money).toLocaleString(undefined, { maximumFractionDigits: 1 }) + '</b></div>');
if (a.shards) h.push('<div class="ug-stat"><small>碎片' + (a.fb ? '（含加成）' : '') + '</small><b>' + Number(a.shards).toLocaleString(undefined, { maximumFractionDigits: 1 }) + '</b></div>');
h.push('</div>');
if (a.fb) h.push('<div class="ug-b-lendinfo"><span class="ug-b-lendtag">借</span><b>好友租借 +' + Math.round(a.fb * 100) + '% 已计入预估收益</b>：只加成金币、碎片和普通道具；晶洞、石板、化石不加成。结算时逐项随机取整，实际到账以游戏为准' + (left > 0 ? '。' : '；下方为期望估值。') + '</div>');
if (items.length) h.push('<div class="ug-sub">道具</div><div class="ug-items">' + items.join('、') + '</div>');
if (geo.length) h.push('<div class="ug-sub">晶洞</div><div class="ug-items">' + geo.join('、') + '</div>');
if (a.fossils.length) {
var baseN = Number(save.fossilN) || 0;
var fosHtml = a.fossils.map(function (f, i) {
var regObj = null;
for (var ri = 0; ri < W_REGIONS.length; ri++) {
if (W_REGIONS[ri].key === f.reg) { regObj = W_REGIONS[ri]; break; }
}
var rate = regObj ? wShinyBase(save, regObj) : (1 / 2048);
var shiny = roll('fossil', baseN + i, 0) < rate;
var nm = FOSSIL_CN[f.id] || ('#' + f.id);
return shiny ? ('<b class="fos-shiny">' + nm + ' ★</b>') : nm;
}).join('、');
h.push('<div class="ug-sub">化石 <span class="muted">（异色按现在收取计算）</span></div><div class="ug-items">' + fosHtml + '</div>');
}
h.push('</div>');
if (pcltUnderSetHtml(h.join(''))) bindBays();
setFoot('地下探险 · 数据来自已结算的探险结果');
}

function setFoot(left) {
footEl.textContent = left;
}
var W_REGIONS = [
{ key: 'kanto', cn: '关都', ch: [0, 13], dex: [1, 151] },
{ key: 'johto', cn: '城都', ch: [14, 30], dex: [152, 251] },
{ key: 'hoenn', cn: '丰缘', ch: [31, 47], dex: [252, 386] },
{ key: 'sinnoh', cn: '神奥', ch: [48, 65], dex: [387, 493] },
{ key: 'unova', cn: '合众', ch: [66, 83], dex: [494, 649] },
{ key: 'kalos', cn: '卡洛斯', ch: [84, 101], dex: [650, 721] }
];
function wRegion(save) {
var ch = ((save || {}).adv || {}).chapter;
if (ch == null) return W_REGIONS[0];
for (var i = 0; i < W_REGIONS.length; i++) {
if (ch >= W_REGIONS[i].ch[0] && ch <= W_REGIONS[i].ch[1]) return W_REGIONS[i];
}
return W_REGIONS[0];
}
function wDexDone(save, reg) {
var dex = (save && save.dex) || {}, api = window.__pcAPI || null, forms = (api && api.FORMS && api.FORMS.LIST) || [];
for (var id = reg.dex[0]; id <= reg.dex[1]; id++) {
if (dex[id]) continue;
var formDone = false;
for (var i = 0; i < forms.length; i++) {
var form = forms[i];
if (Number(form.base) === Number(id) && dex[form.id]) { formDone = true; break; }
}
if (!formDone) return false;
}
return true;
}
function wShinyBase(save, reg) {
var API = window.__pcAPI, G = API && API.Game;
try { if (G && typeof G.shinyRate === 'function') { var live = Number(G.shinyRate(reg.key)); if (isFinite(live) && live > 0) return Math.min(1, live); } } catch (e) { }
return Math.min(1, (1 / 2048) * (wDexDone(save, reg) ? 2 : 1));
}
function wBuff(save) {
try {
var b = ((save || {}).buffs || {}).shiny;
if (!b || !b.until) return { on: false, left: 0 };
var left = Number(b.until) - Date.now();
return { on: left > 0, left: Math.max(0, left) };
} catch (e) { return { on: false, left: 0 }; }
}
function wScan(save, mode) {
var start = Number(save && save.wildN) || 0;
var reg = wRegion(save);
var rate = wShinyBase(save, reg);
var sb = wBuff(save);
var useBuff = mode === 'on' ? true : (mode === 'off' ? false : sb.on);
if (useBuff) rate = Math.min(1, rate * 2);
var hits = [];
for (var k = start; k < start + 300000 && hits.length < 5; k++) {
if (roll('wild', k, 0) < rate) hits.push(k);
}
return { start: start, reg: reg, rate: rate, buff: sb.on ? 2 : 1, buffLeft: sb.left, hits: hits };
}
var shinyOn = false;
var FURFROU_TRIMS = {
spe: { atk: 67601, spd: 67601, def: 67604, spa: 67604 },
atk: { spe: 67608, spd: 67608, def: 67606, spa: 67606 },
spa: { spe: 67609, def: 67609, atk: 67603, spd: 67603 },
def: { spe: 67602, spa: 67602, atk: 67603, spd: 67603 },
spd: { spe: 67605, atk: 67605, def: 67607, spa: 67607 }
};
var TRIM_CN = {
67601: '心形', 67602: '星形', 67603: '菱形', 67604: '淑女', 67605: '贵妇',
67606: '绅士', 67607: '女王', 67608: '歌舞伎', 67609: '法老'
};
var TASTE_FLAVORS = ['atk', 'def', 'spa', 'spd', 'spe'];
var TASTE_CN = { atk: '辣', def: '酸', spa: '涩', spd: '苦', spe: '甜' };
var TASTE_STAT = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' };
function tastePct(v) {
var o = Math.min(Math.max(Number(v) || 0, 0), 25) / 25;
var e = 0.2 * (0.6 * (1 - Math.pow(1 - o, 2)) + 0.4 * o);
return (e * 100).toFixed(1);
}
function monName(id) {
if (FORM_NAME[id]) return FORM_NAME[id];
if (id >= 1 && id <= MON_CN.length) return MON_CN[id - 1];
if (BOSS_CN[id]) return BOSS_CN[id];
if (MEGA_ID[id]) return '超级' + (NAMES[MEGA_ID[id]] || MEGA_ID[id]);
if (id > MON_CN.length) {
var b = Math.floor(id / 100), f = id % 100;
var n = MON_CN[b - 1];
if (n) return f ? n + '·形' + f : n;
}
return 'No.' + id;
}
window.__pcltFallbackName = monName;
function tasteNext(uid, td, curHate) {
var key = uid + ':' + td;
var pool1 = TASTE_FLAVORS.filter(function (f) { return f !== curHate; });
var dislike = pool1[Math.min(pool1.length - 1, Math.floor(roll('taste', key, 0) * pool1.length))];
var pool2 = TASTE_FLAVORS.filter(function (f) { return f !== dislike; });
var like = pool2[Math.min(pool2.length - 1, Math.floor(roll('taste', key, 1) * pool2.length))];
return { dislike: dislike, like: like };
}
function tasteFormOf(like, hate) {
return (FURFROU_TRIMS[like] || {})[hate] || 0;
}
function formNeeded(mon, target) {
var taste = mon.taste || {};
var td = Number(mon.td) || 0;
var h = taste.h || null;
for (var i = 0; i < 5000; i++) {
var d = tasteNext(mon.uid, td + i, h);
h = d.dislike;
if (tasteFormOf(d.like, d.dislike) === target) {
return { n: i + 1, hit: d };
}
}
return { n: -1, hit: null };
}
function tasteNeeded(mon, likeT, hateT) {
if (!likeT && !hateT) return { n: 0, hit: null };
var taste = mon.taste || {};
var td = Number(mon.td) || 0;
var h = taste.h || null;
for (var i = 0; i < 5000; i++) {
var d = tasteNext(mon.uid, td + i, h);
h = d.dislike;
if ((!likeT || d.like === likeT) && (!hateT || d.dislike === hateT)) {
return { n: i + 1, hit: d };
}
}
return { n: -1, hit: null };
}
function detailCandidates(save) {
var modal = document.querySelector('.dexcard-modal');
if (!modal) return null;
var card = modal.querySelector('.mon-card') || modal;
var txt = card.textContent || '';
var lv = null, m = txt.match(/(?:Nv\.|Lv\.|等级)\s*(\d+)/);
if (m) lv = Number(m[1]);
var id = 0;
function pickId(root) {
var imgs = root.querySelectorAll('img[src*="pokemon"]');
for (var i = 0; i < imgs.length; i++) {
var src = imgs[i].getAttribute('src') || '';
var mm = src.match(/(\d+)\.(?:png|gif)(?:\?|$)/);
if (mm) return Number(mm[1]);
}
return 0;
}
var hero = card.querySelector('.dc-hero');
if (hero) id = pickId(hero);
if (!id) id = pickId(card);
if (!id) return null;
var shiny = !!card.querySelector('.shiny-mk') ||
!!(hero && /\/shiny\//.test(hero.innerHTML || ''));
var all = (save.mons || []).filter(function (x) {
return Number(x.id) === id && (!!x.shiny) === shiny;
});
var list = lv == null ? all.slice() : all.filter(function (x) { return Number(x.level) === lv; });
if (!list.length) list = all.slice();
if (!list.length) return null;
var xpm = txt.match(/经验值\s*([\d,]+)/);
if (xpm && list.length > 1) {
var xp = Number(xpm[1].replace(/,/g, ''));
var xf = list.filter(function (x) { return (Number(x.xp) || 0) === xp; });
if (xf.length) list = xf;
}
var hpm = card.querySelector('.hp-now');
if (hpm && list.length > 1) {
var hm = (hpm.textContent || '').match(/(\d+)/);
if (hm) {
var hp = Number(hm[1]);
var hf = list.filter(function (x) { return Number(x.hp) === hp; });
if (hf.length) list = hf;
}
}
var favBtn = card.querySelector('.dc-fav');
if (favBtn && list.length > 1) {
var fav = favBtn.getAttribute('aria-pressed') === 'true';
var ff = list.filter(function (x) { return !!x.fav === fav; });
if (ff.length) list = ff;
}
var tile = modal.querySelector('.gt-tile b');
var tileTxt = tile ? (tile.textContent || '').trim() : '';
if (tileTxt && tileTxt !== '???' && list.length > 1) {
var filtered = list.filter(function (x) {
var t = x.taste || {};
var keys = t.up ? Object.keys(t.up).filter(function (k) { return t.up[k] > 0; })
.sort(function (a, b) { return t.up[b] - t.up[a]; }) : [];
return keys.length && TASTE_CN[keys[0]] === tileTxt;
});
if (filtered.length) list = filtered;
}
return list;
}
function detectDetailMon(save) {
var list = detailCandidates(save);
if (!list || !list.length) return null;
for (var j = 0; j < list.length; j++) {
if (list[j].uid === tasteUid) return list[j];
}
return list[0];
}
function syncDetailMon(save) {
var m = detectDetailMon(save);
if (!m) return false;
if (m.uid !== tasteUid) {
tasteUid = m.uid; tasteSig = '';        // 保留已选口味，只重算
if (tabName === 'taste') render();
return true;
}
return false;
}
var DAILY = { busy: false, data: null, error: '', day: '' };
function dailyParisDate() {
try {
var p = {};
new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
return p.year + '-' + p.month + '-' + p.day;
} catch (e) {
var d = new Date();
return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
}
function dailyFileUrl(day) {
var base = '';
try {
var API = window.__pcAPI;
base = API && API.CONFIG && API.CONFIG.DAY_FILE && API.CONFIG.DAY_FILE.URL;
} catch (e) { }
if (!base) base = 'https://qglircqqrtgdvxawisoz.supabase.co/storage/v1/object/public/day/';
return String(base).replace(/\/?$/, '/') + day + '.json';
}
function dailyMonName(id) {
try { if (window.__pcltMonName) return window.__pcltMonName(id); } catch (e) { }
return monName(id);
}
function dailyPlayerId() {
try {
var API = window.__pcAPI;
if (API && API.Game && API.Game.S && API.Game.S.trainer && API.Game.S.trainer.id) return String(API.Game.S.trainer.id);
if (API && API.Cloud && API.Cloud.user && API.Cloud.user.id) return String(API.Cloud.user.id);
} catch (e) { }
var save = readSave();
return save && save.trainer && save.trainer.id ? String(save.trainer.id) : '';
}
function dailyDrawRegions() {
try {
var API = window.__pcAPI;
if (API && API.Game && typeof API.Game.regionDone === 'function') {
var list = API.Raids && typeof API.Raids.REGIONS === 'function' ? API.Raids.REGIONS() : null;
if (Array.isArray(list) && list.length) {
return list.filter(function (r) { return r && r.key && r.open !== false && API.Game.regionDone(r.key); })
.map(function (r) { return r.key; });
}
return Object.keys(REGION_CN).filter(function (k) { return API.Game.regionDone(k); });
}
} catch (e) { }
return Object.keys(REGION_CN);
}
function dailyHash(v) {
var h = 2166136261;
v = String(v);
for (var i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i), 16777619) >>> 0;
return h;
}
function dailyDraw(seed, pid, regions) {
if (!seed || !regions || !regions.length) return { first: '', reroll: '' };
var first = regions.slice().sort(function (a, b) {
var d = dailyHash(seed + '|' + pid + '|' + a) - dailyHash(seed + '|' + pid + '|' + b);
return d || a.localeCompare(b);
})[0] || '';
var rest = regions.filter(function (x) { return x !== first; });
var reroll = rest.sort(function (a, b) {
var d = dailyHash(seed + '|' + pid + '|' + a + '|reroll') - dailyHash(seed + '|' + pid + '|' + b + '|reroll');
return d || a.localeCompare(b);
})[0] || '';
return { first: first, reroll: reroll };
}
function readDailyRaids() {
if (DAILY.busy) return;
var day = dailyParisDate();
DAILY.busy = true; DAILY.error = ''; DAILY.data = null; DAILY.day = day;
if (tabName === 'daily') render();
fetch(dailyFileUrl(day), { cache: 'no-store' })
.then(function (r) {
if (!r.ok) {
throw new Error(r.status === 400 || r.status === 404 ? '当天文件尚未生成（可能还没到巴黎 0 点）' : 'HTTP ' + r.status);
}
return r.json();
})
.then(function (obj) {
var d = obj && obj.raids && obj.raids.days && obj.raids.days[day];
if (!d) throw new Error('当日文件里没有团战数据');
var bosses = {};
Object.keys(REGION_CN).forEach(function (k) { if (d[k] != null) bosses[k] = d[k]; });
var draw = { first: '', reroll: '' };
var seed = obj.raids && obj.raids.seed;
var from = obj.raids && obj.raids.drawFrom;
var pid = dailyPlayerId();
if (seed && pid && (!from || day >= from)) draw = dailyDraw(seed, pid, dailyDrawRegions());
DAILY.data = { day: day, bosses: bosses, first: draw.first, reroll: draw.reroll };
DAILY.busy = false;
if (tabName === 'daily' || tabName === 'tools') render();
})
.catch(function (err) {
DAILY.busy = false;
DAILY.error = String((err && err.message) || err || '读取失败');
if (tabName === 'daily' || tabName === 'tools') render();
});
}

function renderTaste(save) {
setFoot('方块糖果 · 根据你所选择的期望口味，预测所需彩虹方块的数量');
var mon = null;
if (tasteUid) {
for (var i = 0; i < (save.mons || []).length; i++) {
if (save.mons[i].uid === tasteUid) { mon = save.mons[i]; break; }
}
}
if (!mon) {
listEl.innerHTML = '<div class="ta-empty">请先在游戏内选择一只宝可梦。</div>';
setStatus('');
return;
}
var taste = mon.taste || {};
var td = Number(mon.td) || 0;
var sig = [tasteUid, td, taste.h || '', tasteLike, tasteHate, tasteForm].join('|');
tasteSig = sig;
var opts = function (cur) {
return '<option value="">任意</option>' + TASTE_FLAVORS.map(function (f) {
return '<option value="' + f + '"' + (cur === f ? ' selected' : '') + '>' +
TASTE_CN[f] + '（' + TASTE_STAT[f] + '）</option>';
}).join('');
};
var mid = Number(mon.id) || 0;
var isFurfrou = mid === 676 || (mid >= 67601 && mid <= 67609);
var html = '<div class="ta-box">';
html += '<div class="ta-mon">' + esc(monName(mid)) + (mon.shiny ? ' ✨' : '') +
' <small>Lv.' + (mon.level || '?') + '</small><span class="ta-tag">当前宝可梦</span></div>';
var upKeys = taste.up ? Object.keys(taste.up).filter(function (k) { return taste.up[k] > 0; })
.sort(function (a, b) { return taste.up[b] - taste.up[a]; }) : [];
var curLikeTop = upKeys[0] || '';
if (taste.h) {
var upTxt = upKeys.map(function (k) {
return '<span class="taste-up">' + TASTE_STAT[k] + ' +' + tastePct(taste.up[k]) + '%</span>';
}).join('、');
var curTrim = tasteFormOf(curLikeTop, taste.h);
html += '<div class="ta-cur"><small>当前口味</small><div class="ta-curline">讨厌 ' + TASTE_CN[taste.h] + '（<span class="taste-dn">' + TASTE_STAT[taste.h] + ' −20%</span>）' +
(upTxt ? '，喜欢 ' + TASTE_CN[curLikeTop] + '（' + upTxt + '）' : '') +
(isFurfrou ? '，形态 ' + (TRIM_CN[curTrim] || (curTrim ? 'No.' + curTrim : '原始')) : '') + '</div></div>';
} else {
html += '<div class="ta-cur"><small>当前口味</small><div class="ta-curline">还没喂过彩虹方块，当前口味未知。</div></div>';
}
html += '<div class="ta-picks"><div class="ta-pick"><small>希望讨厌</small><select class="ta-hate">' + opts(tasteHate) + '</select></div>';
html += '<div class="ta-pick"><small>希望喜欢</small><select class="ta-like">' + opts(tasteLike) + '</select></div></div>';
if (isFurfrou) {
var fopts = '<option value="">无</option>' + Object.keys(TRIM_CN).map(function (id) {
return '<option value="' + id + '"' + (String(tasteForm) === id ? ' selected' : '') + '>' + TRIM_CN[id] + '</option>';
}).join('');
html += '<div class="ta-formbox"><small>目标形态</small><select class="ta-form">' + fopts + '</select></div>';
}
if (tasteLike || tasteHate) {
var curLikes = curLikeTop ? [curLikeTop] : [];
var curHate = taste.h || '';
var already = (!tasteLike || curLikes.indexOf(tasteLike) >= 0) &&
(!tasteHate || curHate === tasteHate);
if (tasteLike && tasteHate && tasteLike === tasteHate) {
html += '<div class="ta-res none">喜欢的口味和讨厌的口味不能一样！</div>';
} else
if (already) {
var doneParts = [];
if (tasteHate && curHate === tasteHate) {
doneParts.push('讨厌 ' + TASTE_CN[tasteHate] + '（<span class="taste-dn">' + TASTE_STAT[tasteHate] + ' −20%</span>）');
}
if (tasteLike && curLikes.indexOf(tasteLike) >= 0) {
var upTxt2 = upKeys.map(function (k) {
return '<span class="taste-up">' + TASTE_STAT[k] + ' +' + tastePct(taste.up[k]) + '%</span>';
}).join('、');
doneParts.push('喜欢 ' + TASTE_CN[tasteLike] + '（' + upTxt2 + '）');
}
html += '<div class="ta-res">已经是目标口味：' + doneParts.join(' · ') + '</div>';
} else {
var r = tasteNeeded(mon, tasteLike, tasteHate);
if (r.n === 0) {
html += '<div class="ta-res none">请先选择至少一个口味。</div>';
} else if (r.n < 0) {
html += '<div class="ta-res none">接下来 5000 颗内没有符合条件的组合。</div>';
} else {
html += '<div class="ta-res"><span class="ta-restitle">目标口味预览 · 还需要喂</span><div class="ta-big">再喂 <b>' + r.n + '</b> 颗</div><div class="ta-hit"><span class="ta-hitline">讨厌 <b>' + TASTE_CN[r.hit.dislike] + '</b>（<span class="taste-dn">' + TASTE_STAT[r.hit.dislike] + ' −20%</span>）</span><span class="ta-sep">·</span><span class="ta-hitline">喜欢 <b>' + TASTE_CN[r.hit.like] + '</b>（<span class="taste-up">' + TASTE_STAT[r.hit.like] + ' +10%</span>）</span></div></div>';
}
}
} else {
html += '<div class="ta-res none">选择讨厌的口味、喜欢的口味，或只选一项（另一项选任意）。</div>';
}
if (isFurfrou && tasteForm) {
var target = Number(tasteForm) || 0;
var curForm = taste.h ? tasteFormOf(curLikeTop, taste.h) : 0;
if (curForm === target) {
html += '<div class="ta-res">已经是目标形态：' + (TRIM_CN[target] || target) + '</div>';
} else {
var fr = formNeeded(mon, target);
if (fr.n < 0) {
html += '<div class="ta-res none">接下来 5000 颗内无法变成 ' + (TRIM_CN[target] || target) + '</div>';
} else {
html += '<div class="ta-res">再喂 <b>' + fr.n + '</b> 颗会出现目标形态：<b>' + (TRIM_CN[target] || target) + '</b><br>' +
'（讨厌 ' + TASTE_CN[fr.hit.dislike] + ' · 喜欢 ' + TASTE_CN[fr.hit.like] + '）</div>';
}
}
}
html += '</div>';
listEl.innerHTML = html;
var likeEl = listEl.querySelector('.ta-like');
var hateEl = listEl.querySelector('.ta-hate');
if (likeEl) likeEl.onchange = function (e) { tasteLike = e.target.value; tasteSig = ''; render(); };
if (hateEl) hateEl.onchange = function (e) { tasteHate = e.target.value; tasteSig = ''; render(); };
var formEl = listEl.querySelector('.ta-form');
if (formEl) formEl.onchange = function (e) { tasteForm = e.target.value; tasteSig = ''; render(); };
setStatus('');
}
function renderShiny(save) {
SEED = save.trainer.since + ':' + save.trainer.id;
if (!shinyOn) {
listEl.innerHTML = '<div class="sh-gate"><button type="button" class="sh-btn">开启</button></div>';
var gate = listEl.querySelector('.sh-btn');
if (gate) gate.onclick = function () { shinyOn = true; render(); };
setFoot('');
setStatus('');
return;
}
var sb = wBuff(save);
var rOff = wScan(save, 'off');
var rOn = wScan(save, 'on');
var active = sb.on;
var mins = Math.ceil(sb.left / 60000);
var leftTxt = mins >= 60 ? (Math.floor(mins / 60) + ' 小时 ' + (mins % 60) + ' 分') : (mins + ' 分钟');
var curRate = active ? rOn.rate : rOff.rate;
function block(r, title, sub, on) {
var out = ['<div class="sh-block' + (on ? ' on' : '') + '">'];
out.push('<div class="sh-h"><span>' + title + (sub ? ' <span class="muted">' + sub + '</span>' : '') + '</span><span class="sh-pill' + (on ? '' : ' dim') + '">' + (on ? '当前有效' : '仅作对照') + '</span></div>');
if (!r.hits.length) {
out.push('<div class="sh-empty">30 万场内没有命中</div>');
} else {
var d = r.hits[0] - r.start;
out.push('<div class="' + (on ? 'sh-big' : 'sh-dim') + '">' + (d === 0 ? '就是下一只！' : '再 <strong>' + Number(d).toLocaleString() + '</strong> 只') + '</div>');
if (r.hits.length > 1) {
var rest = r.hits.slice(1).map(function (k) { return '+' + Number(k - r.start).toLocaleString(); }).join('、');
out.push('<div class="sh-after">之后：' + rest + '</div>');
}
}
out.push('</div>');
return out.join('');
}
var h = [];
h.push('<div class="sh-pair"><div class="sh-info"><small>地区</small><b>' + rOff.reg.cn + '</b></div><div class="sh-info gold"><small>闪光概率</small><b>1/' + Math.round(1 / curRate) + '</b></div></div>');
h.push(block(rOff, '未使用星桃果', '', !active));
h.push(block(rOn, '已使用星桃果', active ? '（剩 ' + leftTxt + '）' : '（未生效）', active));
listEl.innerHTML = h.join('');
setFoot('野生闪光 · 只算普通野生遭遇');
setStatus('');
}
var SPIKY_PARENTS = [25, 26];
var SPIKY_EGG = 172;
var SPIKY_FORM = 17201;
function pensionList(save) {var raw=((save&&save.pension&&save.pension.mons)||[]),out=[],API=window.__pcAPI,G=API&&API.Game;var dittoSeen=false;raw.forEach(function(x,i){if(!x||!x.mon)return;var m=x.mon,isD=Number(m.id)===132;if(isD){if(!dittoSeen){dittoSeen=true;return;}}else if(m.noEgg)return;out.push({slot:i+1,mon:m,ref:x});});try{if(G&&typeof G.pensionLayers==='function'){var live=G.pensionLayers();if(Array.isArray(live)){var ids={},liveCount=0;live.forEach(function(x){var m=x&&x.mon?x.mon:x;if(m&&m.uid!=null){ids[String(m.uid)]=1;liveCount++;}});if(liveCount===live.length){var good=out.filter(function(x){return !!ids[String(x.mon.uid)];});if(good.length===live.length)return good;}}}}catch(e){}try{if(G&&typeof G.canLay==='function'){var good2=out.filter(function(x){try{return !!G.canLay(x.mon);}catch(e){return true;}});if(good2.length!==out.length)return good2;}}catch(e){}return out;}function ngPredictionSlots(save){var list=pensionList(save);if(list.length)return list;var raw=(save&&save.pension&&save.pension.mons)||[],out=[],dittoSeen=false;raw.forEach(function(x,i){if(!x||!x.mon)return;var m=x.mon,isD=Number(m.id)===132;if(isD){if(!dittoSeen){dittoSeen=true;return;}}else if(m.noEgg)return;out.push({slot:i+1,mon:m,ref:x});});return out;}
function ngSlotName(n){return ['①','②','③','④','⑤','⑥','⑦','⑧'][Number(n)-1]||('第'+n+'号位');}function ngPensionDitto(save){var API=window.__pcAPI,G=API&&API.Game;try{if(G&&typeof G.pensionHasDitto==='function')return !!G.pensionHasDitto();}catch(e){}return !!((save&&save.pension&&save.pension.mons)||[]).some(function(x){return x&&x.mon&&Number(x.mon.id)===132;});}function ngEggNeedLabel(r,base,parentRate,mult){if(r<base)return '无条件闪';if(r<base*mult)return '靛莓果闪';if(r<parentRate)return '亲代闪';if(r<parentRate*mult)return '靛莓果亲代闪';return '';}function ngSpikyCandidate(save){var all=((save&&save.mons)||[]).slice();((save&&save.pension&&save.pension.mons)||[]).forEach(function(x){if(x&&x.mon)all.push(x.mon);});var found=all.filter(function(m){return m&&(Number(m.id)===25||Number(m.id)===26);}),shiny=found.filter(function(m){return !!m.shiny;})[0];if(shiny)return {id:Number(shiny.id),shiny:true,owned:true};if(found.length)return {id:Number(found[0].id),shiny:false,owned:true};return {id:25,shiny:false,owned:false};}function nextPichu(save,maxScan){var pen=save.pension||{},raw=pen.mons||[],start=Number(pen.laid)||0,slots=ngPredictionSlots(save).map(function(x){return x.slot;});var cand=ngSpikyCandidate(save),canLay=slots.length>0;var res={laid:start,roster:slots.map(function(s){return Number(raw[s-1].mon.id);}),slots:slots,hit:null,nextShiny:null,nextNormal:null,scanned:0,canLay:canLay,candidate:cand,planning:true};if(!canLay)return res;var API=window.__pcAPI,G=API&&API.Game,P=(API&&API.CONFIG&&API.CONFIG.PENSION)||{},base=Number(P.SHINY_RATE)||(1/512),parentRate=Math.max(Number(P.SHINY_PARENT_RATE)||(1/16),base),mult=Number(P.SHINY_BERRY_MULT)||2;var maxRate=parentRate*mult,bareRate=cand.shiny?parentRate:base,limit=start+(maxScan||200000);for(var k=start;k<limit;k++){res.scanned++;var slot=slots[Math.floor(roll('egg',k,1)*slots.length)];if(roll('egg',k,2)>=0.01)continue;var r=roll('egg',k,0),need=ngEggNeedLabel(r,base,parentRate,mult),possible=!!need;var hit={k:k,dist:k-start,slot:slot,parentId:cand.id,parentShiny:need.indexOf('亲代')>=0,candidateOwned:cand.owned,shiny:possible,need:need,rate:maxRate};if(!res.hit)res.hit=hit;if(possible&&!res.nextShiny)res.nextShiny=hit;if(r>=bareRate&&!res.nextNormal)res.nextNormal=hit;if(res.hit&&res.nextShiny&&res.nextNormal)break;}return res;}function spikyState(save){var pen=save.pension||{},r=nextPichu(save),list=pensionList(save);var ownedAll=(save.mons||[]).slice();(pen.mons||[]).forEach(function(x){if(x&&x.mon)ownedAll.push(x.mon);});var ownedNormal=ownedAll.some(function(m){return m.id===SPIKY_FORM&&!m.shiny;}),ownedShiny=ownedAll.some(function(m){return m.id===SPIKY_FORM&&!!m.shiny;}),owned=ownedNormal&&ownedShiny;var spikyEggs=(pen.eggs||[]).filter(function(e){return e.id===SPIKY_FORM;});return {pen:pen,list:list,r:r,hasDitto:ngPensionDitto(save),owned:owned,ownedNormal:ownedNormal,ownedShiny:ownedShiny,needShiny:ownedNormal&&!ownedShiny,needNormal:ownedShiny&&!ownedNormal,spikyEggs:spikyEggs,candidate:r.candidate};}function eggCalc(save){SEED=save.trainer.since+':'+save.trainer.id;var API=window.__pcAPI||null,G=API&&API.Game,serverEgg=false;try{serverEgg=!!(API&&API.Cloud&&API.Cloud.eggServer);}catch(e){}var P=(API&&API.CONFIG&&API.CONFIG.PENSION)||{};function baseRate(reg){var b=Number(P.SHINY_RATE)||(1/512);try{if(G&&typeof G.pensionShinyRate==='function'){var r=Number(G.pensionShinyRate(reg));if(isFinite(r)&&r>0)b=r;}}catch(e){}return b;}function eggRateOf(egg){try{if(G&&typeof G.eggRate==='function'){var r=Number(G.eggRate(egg));if(isFinite(r)&&r>0)return r;}}catch(e){}var base=baseRate(egg&&egg.reg),parent=egg&&egg.sp&&(Number(egg.sp)===2?(Number(P.SHINY_PARENT_RATE)||(1/16)):(Number(P.SHINY_PARENT_RATE_OLD)||0.1));var rate=parent?Math.max(parent,base):base;return rate*(egg&&egg.bx?(Number(P.SHINY_BERRY_MULT)||2):1);}function eggPrediction(egg){try{if(egg&&Object.prototype.hasOwnProperty.call(egg,'shiny'))return {known:true,shiny:!!egg.shiny};if(egg&&Number.isInteger(egg.so))return {known:true,shiny:egg.so===1};if(!egg||!Number.isInteger(egg.k))return {known:false,shiny:false};return {known:true,shiny:roll('egg',egg.k,0)<eggRateOf(egg)};}catch(e){return {known:false,shiny:false};}}function rateLabel(rate){var den=1/rate;if(isFinite(den)&&Math.abs(den-Math.round(den))<1e-5)return '1/'+Math.round(den);return '约'+(rate*100).toFixed(2)+'%';}var pen=save.pension||{},start=Number(pen.laid);if(!isFinite(start))start=(Number(save.stats&&save.stats.hatched)||0)+((pen.eggs&&pen.eggs.length)||0);var slots=ngPredictionSlots(save),hasDitto=ngPensionDitto(save),canLay=slots.length>0,targets=[],bx=Math.max(0,Math.floor(Number(pen.bx)||0));var base=baseRate(),parentRate=Math.max(Number(P.SHINY_PARENT_RATE)||(1/16),base),mult=Number(P.SHINY_BERRY_MULT)||2;if(canLay){for(var k=start;k<start+2000&&targets.length<6;k++){var r=roll('egg',k,0),need='';if(r<base)need='无条件闪';else if(r<base*mult)need='靛莓果闪';else if(r<parentRate)need='亲代闪';else if(r<parentRate*mult)need='靛莓果亲代闪';else continue;var idx=Math.floor(roll('egg',k,1)*slots.length),entry=slots[idx],m=entry.mon,berry=need.indexOf('靛莓果')>=0,rate=need==='无条件闪'?base:need==='亲代闪'?parentRate:need==='靛莓果亲代闪'?parentRate*mult:base*mult;targets.push({k:k,dist:k-start,slot:entry.slot,parentId:Number(m.id),parentShiny:!!m.shiny,berry:berry,rate:rate,rateLabel:rateLabel(rate),sourceLabel:need,need:need});}}return {API:API,G:G,P:P,serverEgg:serverEgg,baseRate:baseRate(),future:{start:start,targets:targets,slots:slots.length,hasDitto:hasDitto,canLay:canLay,bx:bx},eggs:save&&save.pension&&Array.isArray(save.pension.eggs)?save.pension.eggs:[],eggPrediction:eggPrediction};}function ngSpikyPlacement(s,target,forNormal){var raw=(s.pen&&s.pen.mons)||[],cur=raw[target.slot-1]&&raw[target.slot-1].mon,isPika=cur&&(Number(cur.id)===25||Number(cur.id)===26);var needShinyParent=!forNormal&&!!target.shiny&&!!target.need&&target.need.indexOf('亲代')>=0,already=!!isPika&&(!needShinyParent||!!cur.shiny);if(already)return '已就位：'+ngSlotName(target.slot)+'号位 '+esc(monName(cur.id))+(cur.shiny?'✨':'');return ngSlotName(target.slot)+'号位需放'+(needShinyParent?'闪光皮卡丘/雷丘':'皮卡丘/雷丘');}function ngSpikyMain(s){if(s.owned)return {title:'刺刺耳皮丘',big:'普通＋闪光已齐',sub:'后续刺刺耳蛋只变家族XP'};if(s.spikyEggs.length)return {title:'已有刺刺耳蛋',big:'第 '+s.spikyEggs.map(function(e){return e.k;}).join('、')+' 号蛋',sub:'孵化后按普通／闪光款判断是否保留'};if(!s.r||!s.r.slots||!s.r.slots.length)return {title:'下一只刺刺耳皮丘',big:'没有可放入的位置',sub:'需要百变怪之外的亲代位置',warnSub:true};var title='下一颗普通刺刺耳蛋',target=s.r.hit,pink=false,needNormal=s.needNormal;if(s.needShiny){title='下一颗刺刺耳蛋闪';target=s.r.nextShiny;pink=true;}else if(s.needNormal){title='下一颗普通刺刺耳蛋';target=s.r.nextNormal;}else if(target&&target.shiny){title='下一颗刺刺耳蛋闪';pink=true;}if(!target)return {title:title,big:'20万颗内未预测到',sub:pink?'可按当前持有的皮卡丘/雷丘估算':'按当前可放入的位置预测',pink:pink};var sd=target.dist,near=sd>=0&&sd<=4?(sd===0?'zero':sd===1?'one':'near'):'';var sub=ngSpikyPlacement(s,target,needNormal)+String.fromCharCode(10)+'还需'+sd+'颗';if(pink&&target.need)sub+=' · '+target.need;if(needNormal&&target.shiny)sub+=' · 不喂靛莓果可得普通款';return {title:title,big:'第'+target.k+'号蛋',sub:sub,near:near,pink:pink,shiny:target.shiny,need:target.need,slot:target.slot};}function ngParentRoster(s){var raw=(s.pen&&s.pen.mons)||[];if(!raw.length)return '<i class="ng-roster-empty">空</i>';var eligible={};s.list.forEach(function(x){eligible[x.slot]=1;});var h='<i class="ng-rroster">';raw.forEach(function(x,i){var m=x&&x.mon;if(!m)return;var n=i+1,isD=Number(m.id)===132,ok=!!eligible[n],nm=esc(monName(m.id));h+='<i class="ng-rslot'+(isD?' ng-rslot-ditto':'')+(ok&&m.shiny?' ng-rslot-shiny':'')+(ok||isD?'':' ng-rslot-off')+'"><i class="ng-rno">'+ngSlotName(n)+'</i><i>'+nm+(ok&&m.shiny?'✨':'')+'</i></i>';});return h+'</i>';}function ngPeers(s){var m=ngSpikyMain(s),roster=ngParentRoster(s),shinyParent=s.list.some(function(x){return x.mon.shiny;});var badge=m.near==='zero'?'下一颗就是！':m.near==='one'?'最后1颗！':'临近出现',nearExtra=m.near==='one'?' one':m.near==='zero'?' zero':'',cnt=((s.pen&&s.pen.mons)||[]).length;return '<div class="ng-peers'+(m.near?' ng-near-mode':'')+'"><div class="ng-peer ng-parent'+(shinyParent?' has-shiny':'')+'"><small>寄养屋亲代 · '+cnt+' / 4 位</small><b>'+roster+'</b></div><div class="ng-peer'+(m.near?' near'+nearExtra:'')+'">'+(m.near?'<em class="ng-badge">'+badge+'</em>':'')+'<small class="ng-peer-label">'+esc(m.title)+'<span class="ul-info" tabindex="0" data-tip="nursery-spiky-help" aria-label="刺刺耳皮丘条件">?</span></small><b class="ng-spiky-count ng-spiky-big'+(m.pink?' ng-spiky-pink':'')+'" style="white-space:nowrap">'+esc(m.big)+'</b><span class="ng-spiky-sub'+(m.warnSub?' ng-spiky-warn':m.pink?' ng-spiky-source':'')+'">'+esc(m.sub)+'</span></div></div>';}function ngEggClockNow() { var n=Date.now(); try { var A=window.__pcAPI; if (A && A.Game && typeof A.Game.now === 'function') { var g=Number(A.Game.now()); if (isFinite(g) && g > 0) n=g; } } catch (e) { } return n; } function ngEggTimeLeft(ms) { var s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60; return ('0'+h).slice(-2)+':'+('0'+m).slice(-2)+':'+('0'+sec).slice(-2); } function ngEggTimerHTML(egg) { var hatch=Number(egg && egg.hatchAt),laid=Number(egg && egg.laidAt); if (!isFinite(hatch) || hatch <= 0) return ''; var now=ngEggClockNow(),rem=hatch-now,ready=rem <= 0,pct=0; if (isFinite(laid) && laid > 0 && hatch > laid) pct=Math.max(0,Math.min(100,(now-laid)/(hatch-laid)*100)); if (ready) pct=100; var txt=ready ? '可孵化！' : '<small>还剩</small><b>'+ngEggTimeLeft(rem)+'</b>'; return '<div class="ng-egg-timer'+(ready ? ' ready' : '')+'" data-hatch-at="'+hatch+'" data-laid-at="'+(isFinite(laid) && laid > 0 ? laid : '')+'"><span class="ng-egg-progress"><i style="width:'+pct.toFixed(2)+'%"></i></span><span class="ng-egg-remain">'+txt+'</span></div>'; } function pcltNurseryCountdownTick() { try { if (!box || box.style.display === 'none' || tabName !== 'nursery') return; if (typeof pcltTextSelectionIn === 'function' && pcltTextSelectionIn(box)) return; var nodes=listEl.querySelectorAll('.ng-egg-timer[data-hatch-at]'); if (!nodes.length) return; var now=ngEggClockNow(); for (var i=0;i<nodes.length;i++) { var el=nodes[i],hatch=Number(el.getAttribute('data-hatch-at')),laid=Number(el.getAttribute('data-laid-at')),rem=hatch-now,ready=rem <= 0,pct=0; if (!isFinite(hatch) || hatch <= 0) continue; if (isFinite(laid) && laid > 0 && hatch > laid) pct=Math.max(0,Math.min(100,(now-laid)/(hatch-laid)*100)); if (ready) { pct=100; el.classList.add('ready'); } else el.classList.remove('ready'); var card=el.parentNode; if (card && card.classList) card.classList.toggle('ready',ready); var fill=el.querySelector('.ng-egg-progress i'); if (fill) fill.style.width=pct.toFixed(2)+'%'; var txt=el.querySelector('.ng-egg-remain'); if (txt) { var html=ready ? '可孵化！' : '<small>还剩</small><b>'+ngEggTimeLeft(rem)+'</b>'; if (txt.innerHTML !== html) txt.innerHTML=html; } } } catch (e) { } } function ngBerryTip(t,bx) {
if(!t||String(t.need||'').indexOf('靛莓果')<0)return null;
var dist=Math.max(0,Number(t.dist)||0),left=Math.max(0,Math.floor(Number(bx)||0));
var kind=left<=0?'none':left>dist?'ok':'short';
var txt=kind==='ok'?'（靛莓果已生效！）':kind==='none'?'（当前未使用靛莓果！）':'（靛莓果无法覆盖到目标蛋号！）';
var color=kind==='ok'?'var(--pclt-berry-ok)':kind==='none'?'var(--pclt-berry-none)':'var(--pclt-berry-short)';
return {kind:kind,text:txt,html:'<span class="ng-berry-tip '+kind+'" style="color:'+color+';text-shadow:var(--pclt-shiny-hint-shadow)">'+txt+'</span>'};
}
function ngEggDetails(save,d,s){var h=[];if(s&&s.owned)h.push('<div class="ul-items">普通与闪光刺刺耳均已拥有：后续刺刺耳蛋只会变成家族 XP。</div>');if(!d.API)h.push('<div class="ul-items">还没捕获到游戏接口，预测可能不完整；请刷新游戏后再试。</div>');else if(d.serverEgg)h.push('<div class="ul-items">当前游戏启用了服务器孵化校验，本地预测仅供参考；实际结果以服务器为准。</div>');var baseN=Math.round(1/d.baseRate),rateTip='<span class="ul-info" tabindex="0" data-tip="egg-prob" data-rate="'+baseN+'" aria-label="蛋闪概率与条件说明">?</span>';var nextEgg='<span class="ng-nextbox"><small>下一颗蛋</small><b>第'+esc(String(d.future.start))+'号</b></span>';var t=d.future.targets.length?d.future.targets[0]:null;if(t){var near0=Number(t.dist)===0,berryTip=ngBerryTip(t,d.future.bx),ngShinyWarn=near0?(t.need==='无条件闪'?'下一颗由'+ngSlotName(t.slot)+'号位产出，保持该号位有可生蛋亲代即可。':t.need==='靛莓果闪'?'下一颗由'+ngSlotName(t.slot)+'号位产出，注意让靛莓果加成生效！':t.need==='亲代闪'?(t.parentShiny?'注意保持'+ngSlotName(t.slot)+'号位闪光亲代不换位！':'注意把'+ngSlotName(t.slot)+'号位换成闪光亲代！'):t.need==='靛莓果亲代闪'?(t.parentShiny?'注意保持'+ngSlotName(t.slot)+'号位闪光亲代不换位，并让靛莓果生效！':'注意把'+ngSlotName(t.slot)+'号位换成闪光亲代，并让靛莓果生效！'):''):'';h.push('<div class="ng-hero gold'+(near0?' ng-shiny-now':'')+'">'+(near0?'<em class="ng-badge">下一颗就是闪蛋！</em>':'')+'<div class="ng-egghead"><div class="ng-ey">下一颗蛋闪'+rateTip+'</div>'+nextEgg+'</div><div class="ng-main"><b class="ng-big">第'+esc(String(t.k))+'号蛋</b><span class="ng-slot-out">'+ngSlotName(t.slot)+'号位出</span><span class="ng-chip gold">还需 '+Number(t.dist)+' 颗</span></div><div class="ng-desc">触发条件：<b class="ng-need-label">'+esc(t.need)+'</b>'+(berryTip&&!near0?' '+berryTip.html:'')+'</div>'+(ngShinyWarn?'<div class="ul-next-shiny" style="margin:6px 0 0;padding:5px 7px;font-size:14px;font-weight:800;line-height:1.6">'+ngShinyWarn+(berryTip?' '+berryTip.html:'')+'</div>':'')+'</div>');}else h.push('<div class="ng-hero gold"><div class="ng-egghead"><div class="ng-ey">下一颗蛋闪'+rateTip+'</div>'+nextEgg+'</div><div class="ng-desc">'+(!d.future.canLay?'当前没有可生蛋的候选亲代。':'接下来 2000 颗蛋内未预测到可闪目标')+'</div></div>');if(!d.eggs.length)h.push('<div class="ul-items">寄养屋当前没有蛋。</div>');else{h.push('<div class="ul-sec">寄养屋现有的蛋</div><div class="ng-egg-grid">');d.eggs.forEach(function(egg){var res=d.eggPrediction(egg),num=egg&&Number.isFinite(Number(egg.k))?Number(egg.k):'?',name='未知';try{name=Number(egg.id)===SPIKY_FORM?'刺刺耳皮丘':monName(Number(egg.id)||0);}catch(e){name=Number(egg.id)===SPIKY_FORM?'刺刺耳皮丘':'#'+(egg&&egg.id);}var filled=Number(egg.id)===SPIKY_FORM&&s&&((res.shiny&&s.ownedShiny)||(!res.shiny&&s.ownedNormal));var label=!res.known?'无法预测':filled?'将变家族 XP':(res.shiny?'✨ 闪光':'非闪光');var eggReadyNow=!!egg&&isFinite(Number(egg.hatchAt))&&Number(egg.hatchAt)>0&&Number(egg.hatchAt)<=ngEggClockNow();h.push('<div class="ng-egg-card'+(res.shiny?' shiny':'')+(eggReadyNow?' ready':'')+'"><div class="ng-egg-top"><span class="ng-egg-no">第'+num+'号蛋</span><span class="ng-egg-state '+(res.shiny?'gold':'mute')+'">'+label+'</span></div><div class="ng-egg-bottom"><span class="ng-egg-name">'+esc(name)+'</span>'+(egg&&egg.bx?'<span class="ng-egg-berry">靛莓果加成</span>':'')+'</div>'+ngEggTimerHTML(egg)+'</div>');});h.push('</div>');}h.push('<div class="ul-sec">未来可闪蛋号 <small class="muted">前6颗 · 显示号位／条件</small></div>');if(!d.future.targets.length)h.push('<div class="ul-items">'+(d.future.canLay?'接下来 2000 颗蛋内没有可闪目标。':'当前没有可生蛋的候选亲代，无法预测新蛋。')+'</div>');else{var nextTarget=d.future.targets.filter(function(x){return x.k===d.future.start;})[0],nearTargets=d.future.targets.filter(function(x){return x.k>=d.future.start&&x.k<d.future.start+4;});if(!nextTarget&&nearTargets.length){var nearest=nearTargets[0];h.push('<div class="ul-warn">下'+(nearest.k-d.future.start+1)+'颗内有闪蛋：第'+nearest.k+'号蛋在'+ngSlotName(nearest.slot)+'号位（触发条件：'+nearest.need+'）</div>');}h.push('<div class="ng-targets">');d.future.targets.forEach(function(x){h.push('<div class="ng-target'+(x.k===d.future.start?' next':'')+'"><b>'+x.k+'号 · '+ngSlotName(x.slot)+'位</b><span>'+esc(x.need)+'</span></div>');});h.push('</div>');}if(d.serverEgg&&d.eggs.some(function(egg){return egg&&!Number.isInteger(egg.so);}))h.push('<div class="ul-items">部分蛋尚未获得服务器结果，上表为本地预测。</div>');return h.join('');}var nurseryLiveRaw = '', nurseryLiveSig = '';
function nurseryLiveSignature(sv) {
try {
var p = (sv && sv.pension) || {}, ms = p.mons || [], eg = p.eggs || [], own = (sv && sv.mons) || [], pika = '', spiky = '';
for (var i = 0; i < own.length; i++) {
var om = own[i] || {}, oid = Number(om.id) || 0;
if (oid === 25 || oid === 26) pika += (om.shiny ? 'S' : 'N') + oid + ',';
if (oid === SPIKY_FORM) spiky += (om.shiny ? 'S' : 'N');
}
var pm = [];
for (i = 0; i < ms.length; i++) {
var w = ms[i], m = (w && w.mon) || {};
pm.push([m.uid, Number(m.id) || 0, m.shiny ? 1 : 0, m.noEgg ? 1 : 0, Number(m.level) || 0]);
}
return JSON.stringify([sv && sv.trainer && sv.trainer.since, sv && sv.trainer && sv.trainer.id, Number(p.laid) || 0, Number(p.bx) || 0, pm, eg, pika, spiky]);
} catch (e) { return ''; }
}
function renderNursery(save) {
nurseryLiveSig = nurseryLiveSignature(save); nurseryLiveRaw = '';
setStatus(''); SEED = save.trainer.since + ':' + save.trainer.id;
var s = spikyState(save), d = eggCalc(save);
listEl.innerHTML = ngPeers(s) + ngEggDetails(save, d, s); var spikyCountEl = listEl.querySelector('.ng-spiky-count'); if (spikyCountEl) { var spikyFontSize = 18; spikyCountEl.style.fontSize = spikyFontSize + 'px'; while (spikyFontSize > 9 && spikyCountEl.scrollWidth > spikyCountEl.clientWidth) { spikyFontSize = Math.round((spikyFontSize - 0.2) * 10) / 10; spikyCountEl.style.fontSize = spikyFontSize + 'px'; } }
setFoot('培育屋 · 刺刺耳与蛋闪预测');
}
function setStatus(t) {
if (!statusEl) return;
clearTimeout(say._t);
clearTimeout(sayLong._t);
statusEl.textContent = t;
}
function renderRaidTab() {
if (!box || !listEl) return;
var host = box.querySelector('#pclt-mg-raid');
if (!host) {
host = document.createElement('div');
host.id = 'pclt-mg-raid';
host.className = 'raid-host';
box.insertBefore(host, listEl);
}
listEl.style.display = 'none';
if (footEl) footEl.style.display = 'none';
if (statusEl) statusEl.style.display = 'none';
host.style.display = 'block';
var warn = box.querySelector('#pclt-mg-raid-warn');
if (!warn) {
warn = document.createElement('div');
warn.id = 'pclt-mg-raid-warn';
warn.className = 'raid-warn';
warn.textContent = '推荐队伍及评分最高队伍仅提供参考，非最优解！';
box.appendChild(warn);
}
warn.style.display = 'block';
try { if (window.__pcRaid) window.__pcRaid.showSuper(host); } catch (e) { }
}
function hideRaidTab() {
if (!box) return;
var host = box.querySelector('#pclt-mg-raid');
if (host) host.style.display = 'none';
if (listEl) listEl.style.display = '';
if (footEl) footEl.style.display = '';
if (statusEl) statusEl.style.display = '';
var warn = box.querySelector('#pclt-mg-raid-warn');
if (warn) warn.style.display = 'none';
try { if (window.__pcRaid) window.__pcRaid.hide(); } catch (e) { }
}
function renderCandyTab() {
if (!box || !listEl) return;
var host = box.querySelector('#pclt-mg-candy');
if (!host) {
host = document.createElement('div');
host.id = 'pclt-mg-candy';
host.className = 'candy-host';
box.insertBefore(host, listEl);
}
listEl.style.display = 'none';
if (footEl) footEl.style.display = '';
if (statusEl) statusEl.style.display = 'none';
host.style.display = 'block';
try { if (window.__pcCandy) window.__pcCandy.show(host); } catch (e) { }
}
function hideCandyTab() {
if (!box) return;
var host = box.querySelector('#pclt-mg-candy');
if (host) host.style.display = 'none';
if (listEl) listEl.style.display = '';
if (footEl) footEl.style.display = '';
if (statusEl) statusEl.style.display = '';
try { if (window.__pcCandy) window.__pcCandy.hide(); } catch (e) { }
}
function renderBlocTab() {
if (!box || !listEl) return;
var host = box.querySelector('#pclt-mg-bloc');
if (!host) {
host = document.createElement('div');
host.id = 'pclt-mg-bloc';
host.className = 'bloc-host';
box.insertBefore(host, listEl);
}
listEl.style.display = 'none';
if (footEl) footEl.style.display = '';
if (statusEl) statusEl.style.display = 'none';
host.style.display = 'block';
try { if (window.__pcBloc) window.__pcBloc.show(host); } catch (e) { }
}
function hideBlocTab() {
if (!box) return;
var host = box.querySelector('#pclt-mg-bloc');
if (host) host.style.display = 'none';
if (listEl) listEl.style.display = '';
if (footEl) footEl.style.display = '';
if (statusEl) statusEl.style.display = '';
try { if (window.__pcBloc) window.__pcBloc.hide(); } catch (e) { }
}
function renderSettings() {
setStatus('');
applyScriptThemeClass();
var opts = [['dark', '深色'], ['light', '浅色'], ['auto', '自动']];
var stg = '<div class="stg"><div class="stg-row"><span class="stg-name">背景</span><div class="stg-mode" role="radiogroup" aria-label="脚本背景">' + opts.map(function (o) { var on = scriptTheme === o[0]; return '<button type="button" class="stg-opt' + (on ? ' on' : '') + '" data-set-theme="' + o[0] + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
stg += '<div class="stg-row stg-switch-row"><span class="stg-name">每日礼物提醒</span><button type="button" class="stg-switch' + (pcltFgRemind ? ' on' : '') + '" data-set-fg-remind="' + (pcltFgRemind ? 'off' : 'on') + '" role="switch" aria-checked="' + (pcltFgRemind ? 'true' : 'false') + '" aria-label="每日礼物提醒"><span class="stg-switch-knob"></span></button></div>'; var parTier = pcltParallelTier; var parTiers = pcltParallelTierOptions(); var parBusy = !!(window.__pcltSim && typeof window.__pcltSim.isBusy === 'function' && window.__pcltSim.isBusy()); stg += '<div class="stg-row stg-parallel-row"><span class="stg-name stg-parallel-label">并行加速<span class="ul-info stg-parallel-help" tabindex="0" role="button" data-tip="parallel-accel-help" aria-label="并行加速说明">?</span></span><div class="stg-mode stg-parallel-mode" role="radiogroup" aria-label="并行加速档位">' + parTiers.map(function (o) { var on = parTier === o[0]; return '<button type="button" class="stg-opt stg-parallel-opt' + (on ? ' on' : '') + '" data-set-parallel-tier="' + o[0] + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '"' + (parBusy ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div><div class="stg-parallel-note">当前并发：<b>' + pcltParallelValue() + '</b> 个 worker' + (parTier === 'auto' ? '（自动：按设备 CPU 线程数选择）' : (pcltParallelValue() <= 1 ? '（已关闭：不使用并行 worker，逐个顺序模拟，最省内存）' : '')) + '</div>';
stg += '<div class="stg-row stg-switch-row"><span class="stg-name">口味显示</span><button type="button" class="stg-switch' + (pcltShowTaste ? ' on' : '') + '" data-set-taste="' + (pcltShowTaste ? 'off' : 'on') + '" role="switch" aria-checked="' + (pcltShowTaste ? 'true' : 'false') + '" aria-label="口味显示"><span class="stg-switch-knob"></span></button></div>';
if (pcltIsMobileWidth()) {
 stg += '<div class="stg-row stg-drag-row"><div class="stg-drag-copy"><span class="stg-name stg-drag-label">允许自由拖动面板<span class="ul-info stg-drag-help" tabindex="0" data-tip="mobile-drag-help" aria-label="自由拖动面板说明">?</span></span></div><button type="button" class="stg-drag-toggle' + (mobilePanelDrag ? ' on' : '') + '" id="pclt-mobile-drag-toggle" role="switch" aria-checked="' + (mobilePanelDrag ? 'true' : 'false') + '" aria-label="允许自由拖动面板"><span class="stg-drag-knob"></span></button></div>';
}
try { if (window.__pcltCaptureSettings) stg += window.__pcltCaptureSettings(); } catch (e) { }
stg += '</div>';
listEl.innerHTML = stg;
listEl.querySelectorAll('[data-set-theme]').forEach(function (b) { b.onclick = function () { setScriptTheme(b.getAttribute('data-set-theme')); render(); }; }); listEl.querySelectorAll('[data-set-fg-remind]').forEach(function (b) { b.onclick = function () { setPcltFgRemind(b.getAttribute('data-set-fg-remind') === 'on'); render(); }; }); listEl.querySelectorAll('[data-set-parallel-tier]').forEach(function (b) { b.onclick = function () { if (setPcltParallelTier(b.getAttribute('data-set-parallel-tier'))) render(); }; }); listEl.querySelectorAll('[data-set-taste]').forEach(function (b) { b.onclick = function () { setPcltShowTaste(b.getAttribute('data-set-taste') === 'on'); render(); }; });
var dt = listEl.querySelector('.stg-drag-toggle');
if (dt) dt.onclick = function () { setPcltMobilePanelDrag(!mobilePanelDrag); render(); };
setFoot('设置');
}
function renderTradeTab() {
setStatus('');
if (!listEl) return;
var host = listEl.querySelector('#pclt-trade-panel');
if (!host) { listEl.innerHTML = '<div id="pclt-trade-panel" class="trade-embed"></div>'; host = listEl.querySelector('#pclt-trade-panel'); }
if (window.__pcltTradeUi) window.__pcltTradeUi.mount(host);
setFoot('交换预演');
}
function pcltTextSelectionIn(el) {
try {
if (!el) return false;
var sel = window.getSelection && window.getSelection();
if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
var n = sel.anchorNode;
if (n) { var e = n.nodeType === 1 ? n : n.parentNode; if (e && (e === el || el.contains(e))) return true; }
n = sel.focusNode;
if (n) { var p = n.nodeType === 1 ? n : n.parentNode; if (p && (p === el || el.contains(p))) return true; }
} catch (e) { }
return false;
}
window.__pcltSelectionInPanel = pcltTextSelectionIn;
function pcltAutoRefreshBlocked() {
if (pcltTextSelectionIn(box)) return true;
var ae = document.activeElement;
if (!ae || !listEl || !listEl.contains(ae)) return false;
var tag = ae.tagName;
return tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || ae.isContentEditable;
}
function syncTeamHosts() { if (!box) return; var rh = box.querySelector('#pclt-mg-raid'), ch = box.querySelector('#pclt-mg-candy'), bh = box.querySelector('#pclt-mg-bloc'); if (rh && rh.style.display !== (tabName === 'super' ? 'block' : 'none')) rh.style.display = tabName === 'super' ? 'block' : 'none'; if (ch && ch.style.display !== (tabName === 'candy' ? 'block' : 'none')) ch.style.display = tabName === 'candy' ? 'block' : 'none'; if (bh && bh.style.display !== (tabName === 'bloc' ? 'block' : 'none')) bh.style.display = tabName === 'bloc' ? 'block' : 'none'; if (tabName !== 'candy' && window.__pcCandy) { try { window.__pcCandy.hide(); } catch (e) { } } if (tabName !== 'bloc' && window.__pcBloc) { try { window.__pcBloc.hide(); } catch (e) { } } }
var PCLT_TOOL_CSS = "#pclt-tools{padding:7px 8px 14px;color:#c9d6e8;font:12px/1.55 system-ui,\"Microsoft YaHei\",sans-serif} #pclt-tools *{box-sizing:border-box} #pclt-tools .pt-card{margin:0 0 7px;padding:7px 9px;border:1px solid rgba(107,155,199,.3);border-radius:9px;background:rgba(31,53,79,.38)} #pclt-tools .pt-title{display:flex;align-items:center;gap:5px;margin:0 0 4px;color:#8ed2ff;font-size:11px;font-weight:800;letter-spacing:.2px} #pclt-tools .pt-title:before{content:\"\";width:3px;height:14px;border-radius:2px;background:#5bb4ea} #pclt-tools .pt-muted{color:#8ca5bf;font-size:10px;line-height:1.65} #pclt-tools .pt-note{margin:5px 0 0;padding:5px 7px;border-left:2px solid #e2ae51;border-radius:3px 6px 6px 3px;background:rgba(125,88,25,.15);color:#c8b58e;font-size:9.8px;line-height:1.65} #pclt-tools .pt-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed rgba(115,147,177,.18);font-family:inherit;font-size:12px;line-height:1.7} #pclt-tools .pt-row:last-child{border-bottom:0} #pclt-tools .pt-row>span:first-child{flex:0 0 auto;color:#8fa9c3;font-family:inherit;font-size:12px;font-weight:500;line-height:inherit} #pclt-tools .pt-row>b{margin-left:auto;color:#dcecff;font-family:inherit;font-size:12px;font-weight:700;line-height:inherit;text-align:right} #pclt-tools .pt-good{color:#7fe0a0 !important} #pclt-tools .pt-warn{color:#ffd479 !important} #pclt-tools .pt-bad{color:#ff9a9a !important} #pclt-tools .pt-chips{display:flex;flex-wrap:wrap;gap:4px} #pclt-tools .pt-chip{padding:3px 6px;border:1px solid #3f6486;border-radius:6px;background:#1b324a;color:#a9d6ff;font:10px/1.4 inherit;cursor:pointer} #pclt-tools .pt-chip.on{border-color:#ffd479;color:#ffe5a5} #pclt-tools .pt-form{display:flex;align-items:center;gap:5px;margin:3px 0 6px} #pclt-tools input[type=text],#pclt-tools input[type=number]{min-width:0;padding:5px 7px;border:1px solid #3c6384;border-radius:6px;background:#101e2d;color:#edf5ff;font:12px/1.4 inherit;outline:none} #pclt-tools input[type=text]{flex:1 1 auto} #pclt-tools input[type=number]{width:61px} #pclt-tools input:focus{border-color:#7fc7f5;box-shadow:0 0 0 2px rgba(99,180,235,.18)} #pclt-tools .pt-btn{padding:5px 8px;border:1px solid #4f88b8;border-radius:6px;background:#204d70;color:#e9f6ff;font:700 10.5px/1.4 inherit;white-space:nowrap;cursor:pointer} #pclt-tools .pt-btn:disabled{opacity:.45;cursor:default} #pclt-tools .pt-btn.gold{border-color:#d7a84e;background:#74551f;color:#ffe3a2} #pclt-tools .pt-sub{font-size:10px;color:#9ab4cc;margin:1px 0 4px} #pclt-tools .pt-sub b{color:#e5effb} #pclt-tools .pt-line{line-height:1.7;font-size:10.5px} #pclt-tools .pt-pill{display:inline-block;margin:0 4px 3px 0;padding:2px 5px;border-radius:4px;background:#203e58;color:#b9dcf7;font-size:9.5px} #pclt-tools .pt-text{width:100%;height:196px;margin:5px 0;padding:7px;border:1px solid #3c6384;border-radius:7px;background:#0f1b29;color:#dbe9f8;font:11px/1.65 ui-monospace,Consolas,\"Microsoft YaHei\",monospace;resize:vertical} #pclt-tools .pt-kv{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0} #pclt-tools .pt-kv div{padding:3px 5px;border-radius:5px;background:rgba(21,42,62,.55);font-size:10px;color:#a8bfd5} #pclt-tools .pt-kv b{float:right;color:#e7f2ff} #pclt-tools .pt-list-item{padding:4px 0;border-bottom:1px dashed rgba(115,147,177,.18);font-size:10.5px;line-height:1.6} #pclt-tools .pt-list-item:last-child{border-bottom:0} #pclt-tools .pt-msg{min-height:15px;color:#7fe0a0;font-size:10px} #pclt-tools .pt-dup-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:1px 0 7px} #pclt-tools .pt-dup-head .pt-title{margin:0;font-size:14px} #pclt-tools .pt-dup-head .pt-title:before{height:14px}   #pclt-tools .pt-dup-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0 0 7px} #pclt-tools .pt-dup-stat{padding:5px 4px 4px;border-radius:8px;background:rgba(19,39,58,.72);border:1px solid rgba(107,155,199,.24);text-align:center;line-height:1.35} #pclt-tools .pt-dup-stat small{display:block;font-size:9px;color:#93abc4} #pclt-tools .pt-dup-stat b{display:block;margin-top:1px;font-size:15px;font-weight:800;color:#edf5ff} #pclt-tools .pt-dup-stat.gold{border-color:rgba(255,209,102,.27);background:rgba(86,66,30,.32)} #pclt-tools .pt-dup-stat.gold b{color:#ffd479} #pclt-tools .pt-dup-stat.green{border-color:rgba(127,224,160,.25);background:rgba(29,77,62,.30)} #pclt-tools .pt-dup-stat.green b{color:#7fe0a0} #pclt-tools .pt-dup-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px} #pclt-tools .pt-dup-item{display:flex;align-items:center;justify-content:space-between;gap:5px;min-width:0;padding:5px 7px;border:1px solid #304d68;border-radius:8px;background:linear-gradient(135deg,rgba(34,61,86,.66),rgba(21,39,57,.58))} #pclt-tools .pt-dup-item.ok{border-color:rgba(255,209,102,.32);background:linear-gradient(135deg,rgba(94,72,34,.44),rgba(34,47,57,.68))} #pclt-tools .pt-dup-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;font-size:11px;color:#e7f1ff} #pclt-tools .pt-dup-item.ok .pt-dup-name{color:#ffe2a3} #pclt-tools .pt-dup-name i{font-style:normal;color:#ffd479} #pclt-tools .pt-dup-count{flex:none;font-size:10px;color:#ffd479;font-weight:800;white-space:nowrap} #pclt-tools .pt-dup-count small{margin-left:3px;font-size:9px;font-weight:500;color:#a8bfd5} #pclt-tools .pt-dup-count em{font-style:normal;color:#7fe0a0} #pclt-tools .pt-dup-more{margin-top:6px;border:1px dashed #415d78;border-radius:8px;padding:5px 8px;background:rgba(18,37,55,.52)} #pclt-tools .pt-dup-more summary{cursor:pointer;color:#8ed2ff;font-size:11px;font-weight:700;list-style:none;outline:none} #pclt-tools .pt-dup-more summary::-webkit-details-marker{display:none} #pclt-tools .pt-dup-more summary:before{content:'＋ ';color:#ffd479} #pclt-tools .pt-dup-more[open] summary:before{content:'－ '} #pclt-tools .pt-dup-more .pt-dup-grid{margin-top:6px} #pclt-tools .pt-dup-item{display:block;padding:5px 7px} #pclt-tools .pt-dup-line{display:flex;align-items:baseline;justify-content:space-between;gap:4px;min-width:0} #pclt-tools .pt-dup-sub{font-size:9px;line-height:1.45;margin-top:1px;color:#a8bfd5} #pclt-tools .pt-dup-sub em{font-style:normal;color:#7fe0a0} #pclt-tools .pt-btn.pt-tower-start{position:relative;display:block;width:100%;margin-top:6px;padding:8px 30px 8px 11px;border:1px solid rgba(255,209,102,.38);border-left:3px solid #ffd166;border-radius:8px;background:linear-gradient(90deg,rgba(255,200,88,.17),rgba(255,200,88,.04));color:#ffd877;font-family:inherit;font-size:15px;font-weight:800;line-height:1.45;letter-spacing:.15px;text-align:left;text-shadow:0 1px 2px rgba(0,0,0,.30);cursor:pointer} #pclt-tools .pt-btn.pt-tower-start:after{content:'▶';position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:10px;line-height:1;color:#ffd166} #pclt-tools .pt-btn.pt-tower-start:hover{border-color:#ffd166;background:linear-gradient(90deg,rgba(255,200,88,.27),rgba(255,200,88,.08));color:#ffe6a6} #pclt-tools .pt-btn.pt-tower-start:active{transform:translateY(1px);background:linear-gradient(90deg,rgba(255,200,88,.32),rgba(255,200,88,.09))} #pclt-tools .pt-btn.pt-tower-start:focus-visible{outline:2px solid #ffd166;outline-offset:1px} #pclt-tools .pt-tw-card{padding-bottom:8px}   #pclt-tools .pt-tw-pick{display:flex;align-items:center;gap:7px;margin:4px 0 0} #pclt-tools .pt-tw-picklabel{flex:none;color:#b4c3d2;font-size:10px;line-height:1.4;white-space:nowrap} #pclt-tools .pt-tw-seg{display:flex;flex:1;gap:4px;min-width:0} #pclt-tools .pt-tw-segbtn{flex:1;min-width:0;padding:4px 0;border:1px solid rgba(95,139,174,.28);border-radius:6px;background:rgba(21,39,56,.78);color:#9eb4c8;font-family:inherit;font-size:10px;font-weight:600;line-height:1.4;text-align:center;cursor:pointer} #pclt-tools .pt-tw-segbtn.on{border-color:#e2b34f;background:linear-gradient(180deg,#8a6421,#694a17);color:#fff0be} #pclt-tools .pt-tw-segbtn:disabled{opacity:.72;cursor:default} #pclt-tools .pt-tw-segbtn:focus-visible{outline:2px solid #ffd166;outline-offset:1px} #pclt-tools .pt-tw-runline{margin-top:5px;color:#c9d6e8;font-size:10.5px;line-height:1.65} #pclt-tools .pt-tw-sumhead{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin:7px 0 4px} #pclt-tools .pt-tw-sumhead b{color:#7fe0a0;font-size:10.5px} #pclt-tools .pt-tw-sumhead span{color:#839bb1;font-size:9px} #pclt-tools .pt-tw-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px} #pclt-tools .pt-tw-stat{padding:5px 4px;border:1px solid rgba(89,133,167,.24);border-radius:8px;background:rgba(10,22,35,.7);text-align:center;line-height:1.2} #pclt-tools .pt-tw-stat small{display:block;color:#91a8bc;font-size:8.8px} #pclt-tools .pt-tw-stat strong{display:block;margin-top:1px;color:#eaf4ff;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums} #pclt-tools .pt-tw-stat strong em{margin-left:2px;color:#8fa8bc;font-size:8px;font-style:normal;font-weight:500} #pclt-tools .pt-tw-stat.mid strong{color:#7fe0a0} #pclt-tools .pt-tw-phead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:7px 0 1px;color:#8ca5bc;font-size:9px;line-height:1.45} #pclt-tools .pt-tw-phead b{color:#d4e1ee;font-weight:600} #pclt-tools .pt-tw-detailbtn{flex:none;padding:0;border:0;background:none;color:#7fb9e2;font-family:inherit;font-size:8.8px;line-height:1.5;cursor:pointer;white-space:nowrap} #pclt-tools .pt-tw-detailbtn:focus-visible{outline:2px solid #ffd166;outline-offset:2px;border-radius:3px} #pclt-tools .pt-tw-plot-wrap{margin:0 0 2px;padding:6px 8px 3px;border:1px solid rgba(80,128,167,.22);border-radius:9px;background:rgba(9,20,32,.52);box-shadow:inset 0 1px 0 rgba(255,255,255,.025)} #pclt-tools .pt-tw-plot{position:relative;height:84px;margin:0 8px} #pclt-tools .pt-tw-grid{position:absolute;top:16px;bottom:22px;width:1px;background:rgba(115,152,185,.13)} #pclt-tools .pt-tw-axis{position:absolute;right:0;bottom:22px;left:0;height:1px;background:linear-gradient(90deg,#5e7d97,#c4d7e8,#5e7d97);box-shadow:0 1px 4px rgba(88,143,186,.25)} #pclt-tools .pt-tw-tick{position:absolute;bottom:22px;width:1px;height:4px;background:#9db4c9;transform:translateX(-50%)} #pclt-tools .pt-tw-tick span{position:absolute;bottom:-15px;left:50%;transform:translateX(-50%);color:#7e98ae;font-size:8.2px;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums} #pclt-tools .pt-tw-avg{position:absolute;top:15px;bottom:22px;width:0;border-left:1px dashed rgba(127,224,160,.55);transform:translateX(-.5px)} #pclt-tools .pt-tw-avg-label{position:absolute;top:0;transform:translateX(-50%);padding:1px 5px;border:1px solid rgba(98,176,134,.32);border-radius:999px;background:rgba(24,70,47,.8);color:#9ff0bb;font-size:8px;line-height:1.2;white-space:nowrap} #pclt-tools .pt-tw-dot{position:absolute;width:9px;height:9px;border-radius:50%;transform:translateX(-50%);background-image:radial-gradient(circle at 35% 30%,rgba(255,255,255,.65),rgba(255,255,255,0) 42%);box-shadow:0 0 0 1px rgba(255,255,255,.14),0 2px 4px rgba(0,0,0,.3)} #pclt-tools .pt-tw-dot.low{background-color:#e0a15f;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 7px rgba(224,161,95,.30),0 2px 4px rgba(0,0,0,.3)} #pclt-tools .pt-tw-dot.mid{background-color:#5bb7e7;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 7px rgba(91,183,231,.30),0 2px 4px rgba(0,0,0,.3)} #pclt-tools .pt-tw-dot.high{background-color:#7fe0a0;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 7px rgba(127,224,160,.32),0 2px 4px rgba(0,0,0,.3)} #pclt-tools .pt-tw-details{display:none;margin-top:5px;padding:5px 6px;border:1px solid rgba(85,134,170,.2);border-radius:6px;background:rgba(9,20,32,.55)} #pclt-tools .pt-tw-dgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;max-height:150px;overflow-y:auto} #pclt-tools .pt-tw-ditem{display:flex;align-items:baseline;justify-content:space-between;gap:2px;min-width:0;padding:2px 4px;border:1px solid rgba(85,134,170,.15);border-radius:4px;background:rgba(19,42,61,.5);color:#91a9bc;font-size:8.4px;line-height:1.4;white-space:nowrap;overflow:hidden} #pclt-tools .pt-tw-ditem b{color:#dce9f5;font-weight:600;font-variant-numeric:tabular-nums} #pclt-tools .pt-tw-ditem em{margin-left:1px;color:#e7b36a;font-size:7px;font-style:normal} #pclt-tools .pt-tw-hint{margin-top:5px;color:#748ea4;font-size:8.8px;line-height:1.55} #pclt-tools .pt-tw-boxkv{margin-bottom:0} #pclt-tools .pt-tw-rankstats{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;margin-top:4px} #pclt-tools .pt-tw-rankstats .pt-tw-stat{padding:5px 1px} #pclt-tools .pt-tw-rankstats .pt-tw-stat small{font-size:8px;white-space:nowrap} #pclt-tools .pt-card.pd-card{padding:10px 10px 11px;border-radius:11px;border-color:rgba(86,134,177,.36);background:linear-gradient(180deg,rgba(27,46,68,.72),rgba(18,33,51,.66))} #pclt-tools .pd-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px} #pclt-tools .pd-title{margin:0;white-space:nowrap;font-size:14px} #pclt-tools .pd-title:before{height:14px} #pclt-tools .pd-date{font-size:11px;line-height:1.5;font-weight:600;color:#a9c3dc;background:rgba(13,27,43,.8);border:1px solid #2e4963;border-radius:999px;padding:1px 8px;white-space:nowrap} #pclt-tools .pd-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:7px} #pclt-tools .pd-stat{min-width:0;padding:5px 7px;border-radius:8px;border:1px solid rgba(107,155,199,.24);background:rgba(17,34,52,.68)} #pclt-tools .pd-stat small{display:block;font-size:11px;line-height:1.5;font-weight:700;color:#adc1d5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} #pclt-tools .pd-stat b{display:block;font-size:17px;line-height:1.3;color:#ffd479;font-weight:800;letter-spacing:.1px;white-space:nowrap} #pclt-tools .pd-stat b.pd-word{font-size:13.5px;line-height:1.64;letter-spacing:0} #pclt-tools .pd-stat b.pd-neutral{color:#dce8f4} #pclt-tools .pd-market{display:grid;grid-template-columns:1.28fr 1fr;overflow:hidden;border:1px solid #2e4a65;border-radius:9px;background:rgba(18,36,55,.68);margin-bottom:6px} #pclt-tools .pd-market>div{padding:6px 8px;min-width:0} #pclt-tools .pd-market>div+div{border-left:1px solid rgba(255,255,255,.075)} #pclt-tools .pd-market small{display:block;font-size:11px;line-height:1.5;font-weight:700;color:#8fa9c2;white-space:nowrap} #pclt-tools .pd-market b{display:block;font-size:12.5px;line-height:1.5;color:#eaf3fd;font-weight:800;white-space:normal} #pclt-tools .pd-market .pd-rush b{font-size:16px;line-height:1.18;white-space:nowrap} #pclt-tools .pd-market b.pd-neutral{color:#dce8f4} #pclt-tools .pd-raid{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 9px;border:1px solid #2e4a65;border-radius:9px;background:rgba(18,36,55,.58);margin-bottom:6px} #pclt-tools .pd-raid small{flex:none;font-size:11px;line-height:1.5;font-weight:700;color:#8fa9c2;white-space:nowrap} #pclt-tools .pd-raid b{font-size:11.5px;line-height:1.55;font-weight:800;color:#eaf3fd;text-align:right;white-space:normal} #pclt-tools .pd-raid b.pd-neutral{color:#b4c6d8;font-weight:600} #pclt-tools .pd-exchange{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1px solid #2e4a65;border-radius:9px;background:rgba(18,36,55,.58);margin-bottom:6px} #pclt-tools .pd-exchange small{font-size:11px;line-height:1.5;font-weight:700;color:#a1b8d0;white-space:nowrap} #pclt-tools .pd-quotas{display:flex;align-items:center;gap:4px;font-size:9px;color:#a1b8d0;line-height:1.65;white-space:nowrap} #pclt-tools .pd-quota{font-size:9.5px;line-height:1.65;font-weight:800;border-radius:999px;padding:0 6px;white-space:nowrap;border:1px solid transparent} #pclt-tools .pd-q0{color:#f5f8ff;background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.19)} #pclt-tools .pd-q1{color:#8bcfff;background:rgba(108,182,255,.125);border-color:rgba(108,182,255,.34)} #pclt-tools .pd-q2{color:#d8b2ff;background:rgba(200,150,255,.12);border-color:rgba(200,150,255,.33)} #pclt-tools .pd-weekly{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-bottom:6px} #pclt-tools .pd-soft{min-width:0;padding:6px 8px;border:1px solid #2d475f;border-radius:8px;background:rgba(19,39,58,.6)} #pclt-tools .pd-soft small{display:block;font-size:11px;line-height:1.5;font-weight:700;color:#8fa9c2;white-space:nowrap} #pclt-tools .pd-soft b{display:block;font-size:12.5px;line-height:1.5;font-weight:800;color:#ffd479;white-space:normal} #pclt-tools .pd-soft b.pd-neutral{color:#b4c6d8;font-weight:600} #pclt-tools .pd-next{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1px solid rgba(167,138,255,.29);border-radius:8px;background:linear-gradient(90deg,rgba(103,76,189,.24),rgba(24,38,57,.68))} #pclt-tools .pd-next small{font-size:11px;line-height:1.5;font-weight:700;color:#c2b5e8;white-space:nowrap} #pclt-tools .pd-next b{font-size:11.5px;line-height:1.55;font-weight:800;color:#e9d9ff;white-space:nowrap} #pclt-tools .pd-next b.pd-neutral{color:#b4c6d8;font-weight:600;white-space:normal;text-align:right} #pclt-tools .pt-title:before{display:none} #pclt-tools .pd-title:before{display:block} #pclt-tools .pt-dup-head .pt-title:before{display:block} #pclt-mg .ug-sub:before{display:none} #pclt-mg .ug-b-teamhead i{display:none} #pclt-mg #pclt-mg-candy #pccandy .tmu-head i,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-head i{display:none} #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead i{display:none}  #pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl{position:static;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 7px;margin:0 0 7px;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none} #pclt-mg #pclt-mg-raid #pcra.embed .sp-row{display:block;position:relative;margin:0;min-width:0} #pclt-mg #pclt-mg-raid #pcra.embed .sp-row label{display:block;margin:0 1px 2px;color:#93aec8;font-size:10.5px;line-height:1.5;font-weight:700;letter-spacing:0;white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra.embed .sp-sel{display:block;box-sizing:border-box;width:100%;height:32px;margin:0;padding:0 9px;border:1px solid #3b5b7f;border-radius:8px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));color:#edf6ff;font-size:13px;font-weight:700;line-height:1.35} #pclt-mg #pclt-mg-raid #pcra.embed .rb-actions{display:flex;gap:6px;margin:0 0 4px} #pclt-mg #pclt-mg-raid #pcra.embed .rb-actions .sbtn.start{display:inline-flex;align-items:center;justify-content:center;flex:0 0 117px;width:auto;height:32px;min-height:32px;margin:0;padding:0 9px;border:1px solid var(--pclt-action-start-bd);border-radius:8px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font-size:11.5px;font-weight:750;line-height:1;letter-spacing:normal;white-space:nowrap}  #pclt-mg #pclt-mg-raid #pcra.embed .rb-actions .run.apply{display:inline-flex;align-items:center;justify-content:center;flex:1;width:auto;height:32px;min-height:32px;margin:0;padding:0 9px;border:1px solid var(--pclt-action-apply-bd);border-radius:8px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);cursor:pointer;font-size:11.5px;font-weight:800;line-height:1;letter-spacing:.35px;box-shadow:var(--pclt-action-apply-shadow);white-space:nowrap} #pclt-mg #pclt-mg-raid #pcra.embed .rb-actions .sbtn[disabled],#pclt-mg #pclt-mg-raid #pcra.embed .rb-actions .run.apply[disabled]{opacity:.5;cursor:default}           #pclt-mg #pclt-mg-raid #pcra.embed .rb-auto-note{display:flex;align-items:flex-start;gap:5px;margin:0 0 7px;padding:5px 8px;border:1px solid rgba(255,209,102,.14);border-radius:8px;background:rgba(255,209,102,.055);color:#d4b574;font-size:9.5px;line-height:1.6;font-weight:600;letter-spacing:.1px} #pclt-mg #pclt-mg-raid #pcra.embed .rb-auto-note>span:first-child{color:#d7b161;font-size:11px;line-height:1.45;flex:0 0 auto} #pclt-mg #pclt-mg-raid #pcra.embed > .sim{display:none} #pclt-mg #pclt-mg-raid #pcra.embed .rb-sim-slot{margin:0 0 7px;padding:4px 8px;border:1px solid rgba(108,182,255,.18);border-radius:8px;background:rgba(17,34,52,.5);color:#a9c0d8;font-size:9.5px;line-height:1.55} #pclt-mg #pclt-mg-raid #pcra.embed .rb-sim-slot .note{font-size:10px;line-height:1.65} #pclt-mg #pclt-mg-raid #pcra.embed .rb-sim-slot .simout{max-height:none;overflow:visible}  #pclt-mg #pclt-mg-raid #pcra.embed .rb-actions>.sup-help{flex:0 0 auto;align-self:center;margin-left:-1px;width:15px;height:15px} html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra.embed .sp-sel{background:linear-gradient(180deg,#ffffff,#f4f8fc)!important;color:#17324a!important;border-color:#a9bbd0!important;opacity:1} html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra.embed .sp-sel[disabled]{opacity:1!important;background:linear-gradient(180deg,#edf2f7,#e3eaf2)!important;color:#5f768d!important;border-color:#c3cfdc!important} html.pclt-theme-light #pclt-mg #pclt-mg-free select{background:linear-gradient(180deg,#ffffff,#f4f8fc)!important;color:#17324a!important;border-color:#a9bbd0!important;opacity:1!important} html.pclt-theme-light #pclt-mg #pclt-mg-free select[disabled]{background:linear-gradient(180deg,#edf2f7,#e3eaf2)!important;color:#5f768d!important;border-color:#c3cfdc!important;opacity:1!important}  #pclt-mg .ng-egg-card.ready{border-color:rgba(127,224,160,.42);background:linear-gradient(145deg,rgba(31,71,67,.72),rgba(19,42,48,.84));box-shadow:inset 3px 0 0 #6ad49a} #pclt-mg .ng-egg-timer{display:flex;align-items:center;gap:5px;margin-top:6px;padding-top:5px;border-top:1px dashed rgba(125,157,186,.2)} #pclt-mg .ng-egg-progress{flex:1;min-width:18px;height:4px;border-radius:999px;overflow:hidden;background:rgba(124,158,192,.2)} #pclt-mg .ng-egg-progress i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#3f8ed9,#6ac7ef);transition:width .45s linear} #pclt-mg .ng-egg-remain{flex:none;font-size:9px;line-height:1.55;color:#c5dcf1;font-weight:700;letter-spacing:.1px;white-space:nowrap;font-variant-numeric:tabular-nums} #pclt-mg .ng-egg-remain small{font-size:8.5px;color:#89a5c0;font-weight:600;margin-right:2px} #pclt-mg .ng-egg-remain b{font-weight:700;color:#c5dcf1} #pclt-mg .ng-egg-timer.ready .ng-egg-progress i{background:linear-gradient(90deg,#4fbf87,#83e3ae)} #pclt-mg .ng-egg-timer.ready .ng-egg-remain{color:#8ce5b0;font-weight:800} #pclt-mg .mg-cat-title .mg-cat-under-count{margin-left:auto;display:inline-flex;align-items:baseline;gap:4px;color:#93aec8;font-size:10.5px;line-height:1.4;font-weight:600;letter-spacing:0;white-space:nowrap} #pclt-mg .mg-cat-title .mg-cat-under-count b{color:#ffd166;font-size:12.5px;font-weight:800;letter-spacing:.2px} #pclt-mg .ug-earn-card{margin:0 0 8px;border:1px solid rgba(255,209,102,.24);border-radius:9px;background:linear-gradient(100deg,rgba(255,193,79,.085),rgba(27,53,75,.42));overflow:hidden} #pclt-mg .ug-earn-toggle{width:100%;display:flex;align-items:center;gap:7px;border:0;background:transparent;color:#dbeaf8;padding:7px 9px;font:inherit;font-size:11.5px;font-weight:700;line-height:1.45;cursor:pointer;text-align:left} #pclt-mg .ug-earn-toggle:hover{background:rgba(255,209,102,.045)} #pclt-mg .ug-earn-ic{width:15px;height:15px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,209,102,.42);color:#ffe08a;font-size:9px;line-height:1;flex:none;background:rgba(255,193,79,.08)} #pclt-mg .ug-earn-title{color:#ffe2a0;font-weight:800;letter-spacing:.2px} #pclt-mg .ug-earn-hint{margin-left:auto;color:#a5936c;font-size:9.5px;font-weight:500;letter-spacing:0} #pclt-mg .ug-earn-arrow{margin-left:auto;color:#d3b36e;font-size:11px;line-height:1;display:inline-block;transition:transform .14s;flex:none} #pclt-mg .ug-earn-card.open .ug-earn-arrow{transform:rotate(90deg)} #pclt-mg .ug-earn-body{padding:6px 10px 8px 30px;border-top:1px solid rgba(255,209,102,.12);background:rgba(7,20,32,.2)} #pclt-mg .ug-earn-body[hidden]{display:none} #pclt-mg .ug-earn-line{font-size:10.5px;line-height:1.75;color:#aec5da;overflow-wrap:anywhere} #pclt-mg .ug-earn-line b{color:#ffd166;font-weight:800} #pclt-mg .ug-earn-rewards{color:#d9e8f5} #pclt-mg .ug-earn-rewards b{color:#ffe09a;font-weight:700} #pclt-mg .ug-earn-rewards i{font-style:normal;color:#708da6;margin:0 4px} #pclt-mg .ug-earn-none{color:#819ab2} #pclt-mg .ug-earn-partial{font-style:normal;color:#a7926a;font-size:9.5px} #pclt-mg .ug-earn-help{margin-left:-2px;vertical-align:-1px;flex:none} #pclt-mg .ug-earn-total-label{color:#a9c2d9;font-weight:600} #pclt-mg .ug-earn-details{font-size:10px;line-height:1.8;color:#bdd1e3;overflow-wrap:anywhere} #pclt-mg .ug-earn-row{padding:1px 0} #pclt-mg .ug-earn-currency{color:#c5d8e9} #pclt-mg .ug-earn-row small{display:inline-block;min-width:28px;color:#80b8e0;font-size:9.5px;font-weight:700;letter-spacing:.2px;margin-right:3px} #pclt-mg .ug-earn-row b{color:#ffe09a;font-weight:700} #pclt-mg .ug-earn-row i{font-style:normal;color:#6f8ca6;margin:0 3px} #pclt-mg .ug-earn-row span{white-space:normal} #pclt-mg .ug-earn-partial-line{color:#a7926a;font-size:9.5px;margin-top:1px} #pclt-mg .ug-earn-row .ug-earn-geo{font-weight:700;white-space:nowrap} #pclt-mg .ug-earn-row span{white-space:nowrap} #pclt-mg .ug-earn-geo.ug-geo-t0{color:#9aa4b1} #pclt-mg .ug-earn-geo.ug-geo-t1{color:#3b82f6} #pclt-mg .ug-earn-geo.ug-geo-t2{color:#a855f7} #pclt-mg .ug-earn-geo.ug-geo-t3{color:#f5c518} #pclt-mg .ug-earn-geo.ug-geo-t4{background:linear-gradient(90deg,#a8e6ff,#d6b8ff,#ffb0d8,#ffe2b0);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent} #pclt-mg .ug-earn-row .ug-earn-geo b{color:inherit;-webkit-text-fill-color:inherit;font-weight:700} #pclt-mg .ug-earn-total-label{margin-top:4px;padding-top:5px;border-top:1px solid rgba(255,209,102,.1);font-size:10px;color:#a5c0d7;line-height:1.55;font-weight:600} #pclt-mg .ug-earn-details{font-size:10px;line-height:1.6;color:#bdd1e3} #pclt-mg .ug-earn-currency{display:flex;gap:6px;margin:4px 0 6px} #pclt-mg .ug-earn-details .ug-earn-stat{flex:1 1 0;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:5px;padding:4px 7px;border-radius:7px;border:1px solid rgba(255,209,102,.15);background:linear-gradient(100deg,rgba(255,205,98,.085),rgba(255,205,98,.025));white-space:nowrap} #pclt-mg .ug-earn-details .ug-earn-stat small{flex:none;margin:0;font-size:9px;font-weight:600;line-height:1.45;letter-spacing:.2px;color:#b9aa85} #pclt-mg .ug-earn-details .ug-earn-stat b{font-size:11.5px;color:#ffdb85;font-weight:800;letter-spacing:.1px} #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard{border-color:rgba(111,190,230,.17);background:linear-gradient(100deg,rgba(83,170,218,.095),rgba(83,170,218,.025))} #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard small{color:#91b6cf} #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard b{color:#7cd8f4} #pclt-mg .ug-earn-details .ug-earn-row{display:flex;align-items:flex-start;gap:5px;padding:2px 0} #pclt-mg .ug-earn-details .ug-earn-row>small{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:17px;margin:0;border-radius:4px;background:rgba(85,132,173,.14);color:#8fc6ea;font-size:9px;font-weight:700;line-height:1;letter-spacing:.2px} #pclt-mg .ug-earn-details .ug-earn-tags{display:flex;flex-wrap:wrap;align-items:center;gap:3px 4px;min-width:0;flex:1} #pclt-mg .ug-earn-details .ug-earn-tag{display:inline-flex;align-items:center;gap:2px;padding:1px 5px;border:1px solid rgba(117,151,183,.17);border-radius:5px;background:rgba(107,145,180,.075);color:#ceddec;font-size:9.5px;line-height:1.55;font-weight:500;white-space:nowrap} #pclt-mg .ug-earn-details .ug-earn-tag b{color:#ffe09a;margin-left:1px;font-weight:700} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo{font-weight:700;padding:1px 5px} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t0{color:#a6afbb;background:rgba(154,164,177,.11);border-color:rgba(154,164,177,.25)} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t1{color:#5da7ff;background:rgba(59,130,246,.12);border-color:rgba(59,130,246,.3)} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t2{color:#c084fc;background:rgba(168,85,247,.12);border-color:rgba(168,85,247,.3)} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t3{color:#f5c518;background:rgba(245,197,24,.085);border-color:rgba(245,197,24,.3)} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t4{color:#ffd0e9;-webkit-text-fill-color:#ffd0e9;background:rgba(200,91,214,.12);-webkit-background-clip:border-box;background-clip:border-box;border-color:rgba(200,91,214,.3)} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo .ug-earn-geo-name{background:none;color:inherit;-webkit-text-fill-color:inherit} #pclt-mg .ug-earn-details .ug-earn-tag.ug-earn-geo.ug-geo-t4 .ug-earn-geo-name{background:linear-gradient(90deg,#a8e6ff,#d6b8ff,#ffb0d8,#ffe2b0);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent} #pclt-mg .ug-earn-details .ug-earn-geo b{color:inherit;-webkit-text-fill-color:inherit} #pclt-mg .ug-earn-details .ug-earn-partial-line{margin-top:3px}  #pclt-mg #pclt-mg-candy #pccandy .tmu-actions .tmu-recalc.stopping:hover,#pclt-mg #pclt-mg-bloc #pcbloc .tmu-actions .tmu-recalc.stopping:hover{filter:brightness(1.08)} #pclt-mg .ug-earn-body{padding:6px 9px 9px 9px} #pclt-mg #pcra .sp-sel option,#pclt-mg-raid #pcra .sp-sel option,#pcra .sp-sel option,#pclt-mg select option,#pclt-mg-raid select option,#pccandy select option,#pcbloc select option,html.pclt-theme-light #pclt-mg #pcra .sp-sel option,html.pclt-theme-light #pclt-mg-raid #pcra .sp-sel option{background-color:#fff !important;color:#172033 !important;-webkit-text-fill-color:#172033 !important;opacity:1 !important} #pclt-mg .ng-parent .ng-rroster{display:grid;grid-template-columns:1.12fr 1fr;gap:3px;width:100%;font-size:9.5px;line-height:1.45;letter-spacing:0;font-style:normal;font-weight:700;color:#dcebf9}#pclt-mg .ng-parent .ng-rroster .ng-rslot{display:flex;align-items:center;gap:3px;height:auto;min-height:17px;padding:0 3px;border:1px solid rgba(108,153,196,.28);background:rgba(55,91,128,.2);border-radius:4px;white-space:nowrap;overflow:hidden;font-style:normal}#pclt-mg .ng-parent .ng-rroster .ng-rno{font-size:10px;font-weight:800;color:#e9f5ff;font-style:normal}#pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto{border-style:dashed;border-color:rgba(159,134,231,.5);background:rgba(100,73,165,.23);color:#ddceff}#pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny{color:#ffe299}#pclt-mg .ng-parent .ng-rroster .ng-rslot-off{opacity:.55}#pclt-mg .ng-parent .ng-rroster .ng-roster-empty{font-size:12px;color:#a9bfd5;font-style:normal}#pclt-mg .ng-peers .ng-peer .ng-spiky-big{font-size:18px;line-height:1.45;color:#edf4ff}#pclt-mg .ng-peers .ng-peer .ng-spiky-big.ng-spiky-pink{color:#ffc3d9}#pclt-mg .ng-peers .ng-peer .ng-spiky-sub{display:block;color:#9fb1c8;font-size:10px;line-height:1.5;white-space:nowrap}#pclt-mg .ng-peers .ng-peer .ng-spiky-sub.ng-spiky-source{color:#ffc3d9;font-weight:700}#pclt-mg .ng-peers .ng-peer .ng-spiky-sub.ng-spiky-warn{color:#ffd166;font-weight:800;font-size:10.5px;text-shadow:0 0 6px rgba(255,209,102,.35)}#pclt-mg .ng-hero.gold .ng-big{font-size:25px}#pclt-mg .ng-hero.gold .ng-slot-out{display:inline-block;vertical-align:middle;padding:0 6px;border:1px solid rgba(116,196,250,.55);border-radius:5px;background:rgba(66,146,209,.24);color:#d9f2ff;font-size:11px;line-height:1.7;font-weight:800;letter-spacing:.1px;white-space:nowrap}#pclt-mg .ng-hero .ng-pred-slot{color:#aadeff;font-weight:800}#pclt-mg .ng-spiky-notice{color:#d8bd93}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot{border-color:#b5c9dd;background:#edf4fb;color:#29415a}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rno{color:#1f4467}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto{border-color:#9a8bd1;background:#eee9fa;color:#5f4b9e}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny{color:#a86606}html.pclt-theme-light #pclt-mg .ng-peers .ng-peer .ng-spiky-big{color:#243a52}html.pclt-theme-light #pclt-mg .ng-peers .ng-peer .ng-spiky-big.ng-spiky-pink{color:#b63d72}html.pclt-theme-light #pclt-mg .ng-peers .ng-peer .ng-spiky-sub{color:#587089}html.pclt-theme-light #pclt-mg .ng-peers .ng-peer .ng-spiky-sub.ng-spiky-source{color:#b63d72}html.pclt-theme-light #pclt-mg .ng-hero.gold .ng-slot-out{color:#185585;background:#e3f2fd;border-color:#8cb9d9}html.pclt-theme-light #pclt-mg .ng-hero .ng-pred-slot{color:#176a9e} #pclt-mg .ng-peers .ng-peer .ng-spiky-sub{white-space:pre-line;line-height:1.5} #pclt-mg .ng-hero .ng-need-label{color:#ffe2a0;font-weight:800} #pclt-mg .hd{flex-wrap:nowrap} #pclt-mg .hd b{flex:0 0 auto;overflow:visible;text-overflow:clip} #pclt-mg .hd .hd-qq{flex:0 1 auto;order:2;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #pclt-mg .hd .hdr-r{order:3;margin-left:auto;margin-right:2px} #pclt-mg .hd .m-close{order:4} #pclt-mg .chg-rename{margin:0 0 10px;padding:8px 10px;border:1px solid rgba(255,199,92,.6);border-left:4px solid #ffd166;border-radius:7px;background:linear-gradient(100deg,rgba(255,190,70,.19),rgba(255,125,91,.09));color:#ffe4a2;font-size:13px;font-weight:800;line-height:1.8;white-space:normal;box-shadow:inset 0 0 0 1px rgba(255,224,153,.06)} html.pclt-theme-light #pclt-mg .chg-rename{color:#824900;background:#fff3d4;border-color:#daa12b} #pclt-mg .pclt-migrate{flex:none;margin:0;padding:8px 10px;border-bottom:1px solid rgba(255,199,92,.48);background:linear-gradient(100deg,rgba(255,190,70,.17),rgba(255,125,91,.08));color:#ffe4a2;line-height:1.65;text-align:left} #pclt-mg .pclt-mig-title{font-size:12.5px;font-weight:800;color:#ffd166;margin-bottom:2px} #pclt-mg .pclt-mig-text{font-size:11.5px;font-weight:600;color:#ffe4a2} #pclt-mg .pclt-mig-text b{color:#fff1c1;font-weight:800} #pclt-mg .pclt-mig-ok{all:unset;box-sizing:border-box;cursor:pointer;display:inline-block;margin-top:5px;padding:1px 8px;border:1px solid rgba(255,205,112,.55);border-radius:5px;background:rgba(100,75,27,.48);color:#fff1c1;font-size:10.5px;font-weight:700;line-height:1.7} #pclt-mg .pclt-mig-ok:hover{background:rgba(130,96,34,.62)} html.pclt-theme-light #pclt-mg .pclt-migrate{background:#fff4d6;color:#734400;border-bottom-color:#daa12b} html.pclt-theme-light #pclt-mg .pclt-mig-title,html.pclt-theme-light #pclt-mg .pclt-mig-text,html.pclt-theme-light #pclt-mg .pclt-mig-text b{color:#734400} html.pclt-theme-light #pclt-mg .pclt-mig-ok{color:#734400;background:#ffe7a8;border-color:#c89325} #pclt-tools .pd-stats.pt-dup-summary{grid-template-columns:repeat(2,minmax(0,1fr))} #pclt-tools .pt-dup-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px} #pclt-tools .pt-dup-item{display:block;min-width:0;padding:6px 8px;border:1px solid #2e4a65;border-radius:9px;background:rgba(18,36,55,.68);color:#eaf3fd} #pclt-tools .pt-dup-item.ok{border-color:rgba(255,209,102,.36);background:rgba(18,36,55,.68)} #pclt-tools .pt-dup-line{display:flex;align-items:baseline;justify-content:space-between;gap:4px;min-width:0} #pclt-tools .pt-dup-name{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:1.5;font-weight:800;color:#eaf3fd} #pclt-tools .pt-dup-item.ok .pt-dup-name{color:#eaf3fd} #pclt-tools .pt-dup-name i{font-style:normal;color:#ffd479} #pclt-tools .pt-dup-count{flex:none;font-size:17px;line-height:1.3;color:#ffd479;font-weight:800;letter-spacing:.1px;white-space:nowrap} #pclt-tools .pt-dup-sub{font-size:11px;line-height:1.5;margin-top:1px;color:#8fa9c2;font-weight:700} #pclt-tools .pt-dup-sub em{font-style:normal;color:#7fe0a0;font-weight:700} #pclt-tools .pt-dup-more{margin-top:6px;border:1px dashed #415d78;border-radius:9px;padding:5px 8px;background:rgba(18,37,55,.52)} #pclt-tools .pt-dup-more summary{font-size:12px;line-height:1.6} #pclt-tools .pd-next.pd-next-now{display:flex;align-items:baseline;justify-content:center;gap:5px;flex-wrap:wrap} #pclt-tools .pd-next.pd-next-now .pd-live-prefix,#pclt-tools .pd-next.pd-next-now .pd-live-suffix{font-size:11px;line-height:1.5;font-weight:700;color:#c2b5e8;white-space:nowrap} #pclt-tools .pd-next.pd-next-now .pd-live-boss{font-size:15px;line-height:1.45;font-weight:800;color:#ffd479;letter-spacing:.1px;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.25)} #pclt-tools .pd-next.pd-next-now .pd-live-fallback{font-size:11.5px;line-height:1.7;font-weight:600;color:#c2b5e8;white-space:normal;text-align:center}" + "@media (max-width:900px){html.pclt-theme-light #pclt-mg{will-change:filter;backface-visibility:hidden;transform:translateZ(0)}html.pclt-theme-light #pclt-mg .m-tab,html.pclt-theme-light #pclt-mg .m-group,html.pclt-theme-light #pclt-mg .stg-opt{transition:none!important}#pclt-mg .mg-list{overflow-x:hidden!important}}@media (max-width:380px){#pclt-mg .hd{flex-wrap:nowrap;gap:1px}#pclt-mg .hd b{flex:0 0 auto;overflow:visible;text-overflow:clip}#pclt-mg .hd .hd-qq{flex:0 1 auto;order:2;min-width:0;margin-left:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;line-height:1.35}#pclt-mg .hd .hdr-r{order:3;margin-left:auto;margin-right:2px}#pclt-mg .hd .m-close{order:4}#pclt-mg .ng-parent .ng-rroster{grid-template-columns:1fr}}" + "#pclt-mg .ng-parent .ng-rroster{grid-template-columns:1fr}" + "#pclt-mg .ng-peers .ng-peer>small{font-size:11.5px;line-height:19px;min-height:19px}#pclt-mg .ng-peers .ng-peer small.ng-peer-label{font-size:11.5px;line-height:19px;min-height:19px}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot{border-color:rgba(108,153,196,.28);background:rgba(55,91,128,.2);color:#dcebf9}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rno{color:#e9f5ff}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto{border-color:rgba(159,134,231,.5);background:rgba(100,73,165,.23);color:#ddceff}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny{color:#ffe299}html.pclt-theme-light #pclt-mg .ng-hero.gold .ng-slot-out{color:#d9f2ff;background:rgba(66,146,209,.24);border-color:rgba(116,196,250,.55)}";
var PCLT_TOOLS = { dfTried: false }; var PCLT_TOWER_TRIAL = { running: false, token: 0, requestId: null, total: 5, batchRuns: 5, maxFloors: 500, seed: 20261220, runIndex: 0, floor: 0, left: 0, elapsedMs: 0, batchDoneCount: 0, samples: [], error: '' }; window.__pcltTowerTrial = PCLT_TOWER_TRIAL; function pcltToolEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); } function pcltToolName(id) { try { var n = window.__pcltMonName(Number(id)); return n == null ? ('#' + id) : String(n); } catch (e) { return '#' + id; } } function pcltToolDupName(id) { return pcltToolName(id); }  function pcltToolInject() { if (document.getElementById('pclt-tools-style')) return; var st = document.createElement('style'); st.id = 'pclt-tools-style'; st.textContent = PCLT_TOOL_CSS + PCLT_SELL_CSS; document.head.appendChild(st); } function pcltToolRow(label, value, cls) { return '<div class="pt-row"><span>' + pcltToolEsc(label) + '</span><b class="' + (cls || '') + '">' + pcltToolEsc(value) + '</b></div>'; } function pcltDataTab(tab){return tab==='mega'||tab==='under'||tab==='shiny'||tab==='nursery'||tab==='taste'||tab==='trade'||tab==='tools'||tab==='sell'||tab==='daily'||tab==='tower'||tab==='loop'||tab==='dup';}function pcltDataReadyFor(tab){try{var A=window.__pcAPI,G=A&&A.Game,S=G&&G.S;if(!A||!G||!S)return false;if(tab==='tower')return !!(A.Tower&&typeof A.Tower.weekKey==='function');if(tab==='loop')return !!(A.Adventure&&A.STORY&&A.STORY.CHAPTERS&&S.adv&&typeof A.Adventure.loopKey==='function');return true;}catch(e){return false;}}function pcltToolsApiReady(){return pcltDataReadyFor('tools');}function pcltToolsRetryWhenReady(){pcltArmDataRetry(tabName);}function pcltArmDataRetry(tab){if(!pcltDataTab(tab)||pcltDataReadyFor(tab))return;if(window.__pcltToolsReadyTimer){if(window.__pcltReadyRetryTab===tab)return;clearInterval(window.__pcltToolsReadyTimer);window.__pcltToolsReadyTimer=null;}window.__pcltReadyRetryTab=tab;var id=setInterval(function(){try{if(!box||box.style.display==='none'||tabName!==tab){clearInterval(id);if(window.__pcltToolsReadyTimer===id){window.__pcltToolsReadyTimer=null;window.__pcltReadyRetryTab='';}return;}if(!pcltDataReadyFor(tab))return;if(window.__pcltInfoTipOpen&&window.__pcltInfoTipOpen())return;var sc=listEl.scrollTop;render();listEl.scrollTop=sc;clearInterval(id);if(window.__pcltToolsReadyTimer===id){window.__pcltToolsReadyTimer=null;window.__pcltReadyRetryTab='';}window.__pcltReadyLastError='';}catch(e){window.__pcltReadyLastError=String(e&&e.message||e);}},150);window.__pcltToolsReadyTimer=id;}var SELL_UI = { mode: '', step: 0, snapshot: '', busy: false, result: null, notice: '' };
var PCLT_SHOP_ICON_FALLBACK = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABm0lEQVR4nGNgGAUjHTCSqkFaWuk/PvmnT++RZCYjqZZXr73LsOvIGzD/xomTDHkl3ij8z8fzSHIEEymW81pOIqgO5EBCoYQMWPBZiMw3LTwJ9iExAKSWod8cRT+uUGHCZTnIEJCPQT4CG0giQNePK1SYcFlObYDLEUwMAwwY8YXAlV1bqWKJjps3mD7db46RFliwaXj9+CuDrbU8g0ZKPE5D18xZiMIPwaMWBA4ffUhaLjiMQwMIvLx+gOHCuggUMYOghQzimg4MpAImBgqAe/ULMKYEsJCr8cqNDwy9sRxwNlUTIad2HQMtwPerTcQlwrIoDZo4oLGayBC4efMaTRygrq5FXAigA4OgFQzYAHpOIAewYBPElqiis1Dz+dJpC+HqLl15gNcSPR0F0hyAC+zZj7tsWHheAkzvbIXQsOwZb/iCOuXAHjyWwwDIcuRyAeYYmpQD6ADk02VrXjDEGzKg0GQ54BJanEKyJZphhhoE4x6XeQQdcOXKFQZ6AUZsgqS06UgB2JpljDjUutHCAQwMDLtoZO4oGMIAALn6qNwG1mIiAAAAAElFTkSuQmCC';
var PCLT_SELL_CSS = [
'#pclt-mg #pclt-sell{padding:8px 10px 7px;box-sizing:border-box}',
'#pclt-mg .sv{color:#d7e7f4;font-size:12px;line-height:1.55}',
'#pclt-mg .sv-stock{display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid #2a455d;background:linear-gradient(145deg,rgba(23,47,72,.75),rgba(15,31,49,.75));border-radius:11px;padding:11px 13px;margin-bottom:11px}',
'#pclt-mg .sv-stock>div+div{border-left:1px solid #2c485f;padding-left:16px}',
'#pclt-mg .sv-stock small{display:block;color:#83a5bf;font-size:10px;line-height:1.55;margin-bottom:4px}',
'#pclt-mg .sv-stock b{color:#eef8ff;font-size:22px;line-height:1.2;font-weight:800;white-space:nowrap}',
'#pclt-mg .sv-stock b em{font-style:normal;font-size:10.5px;color:#8faec7;font-weight:600;margin:0 2px}',
'#pclt-mg .sv-stock .sv-money b{color:#ffdc90}',
'#pclt-mg .sv-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}',
'#pclt-mg .sv-opt{display:flex;align-items:center;gap:11px;width:100%;border:1px solid #a86b54;background:linear-gradient(135deg,#563026,#322630);border-radius:12px;padding:12px 13px;position:relative;overflow:hidden;color:inherit;font-family:inherit;text-align:left;cursor:pointer;transition:filter .15s ease,transform .15s ease}',
'#pclt-mg .sv-opt:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#ffb16b}',
'#pclt-mg .sv-opt.sv-keepopt{border-color:#3b86b2;background:linear-gradient(135deg,#184b6a,#172f48)}',
'#pclt-mg .sv-opt.sv-keepopt:before{background:#6fd2ff}',
'#pclt-mg button.sv-opt:not(:disabled):hover{filter:brightness(1.14);transform:translateY(-1px)}',
'#pclt-mg button.sv-opt:not(:disabled):active{filter:brightness(.96);transform:translateY(0)}',
'#pclt-mg button.sv-opt:focus-visible{outline:2px solid #9ddcff;outline-offset:2px}',
'#pclt-mg .sv-opt.sv-disabled{opacity:.42;cursor:default}',
'#pclt-mg .sv-opt.sv-keepopt h3 em{color:#bce8ff}',
'#pclt-mg .sv-optmain{flex:1;min-width:0}',
'#pclt-mg .sv-opt-title{display:flex;align-items:flex-start;gap:4px}',
'#pclt-mg .sv-opt-title h3{flex:1;min-width:0}',
'#pclt-mg .sv-opt-help{margin-left:0;flex:none}',
'#pclt-mg .sv-opt h3{margin:0 0 3px;color:#f1f8ff;font-size:13px;line-height:1.5;font-weight:800}',
'#pclt-mg .sv-opt h3 em{font-style:normal;color:#ffd486}',
'#pclt-mg .sv-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}',
'#pclt-mg .sv-chip{display:inline-block;border:1px solid #3d5870;border-radius:999px;padding:1px 7px;font-size:10px;color:#b3cee3;background:rgba(9,22,36,.45)}',
'#pclt-mg .sv-chip.gold{color:#ffdc9b;border-color:#77613e}',
'#pclt-mg .sv-chip.red{color:#ffb2a7;border-color:#714744}',
'#pclt-mg .sv-notice{margin-bottom:9px;border:1px solid rgba(255,190,95,.35);border-radius:9px;background:rgba(255,180,70,.09);padding:7px 9px;color:#ffd190;font-size:10.5px;line-height:1.65}',
'#pclt-mg .sv-dialog{border:1px solid #8e774a;border-radius:15px;background:linear-gradient(160deg,#16293e,#0e1f32 66%,#0c192a);box-shadow:0 12px 36px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.06);padding:15px 15px 13px}',
'#pclt-mg .sv-dhead{display:flex;gap:9px;align-items:flex-start;margin-bottom:5px}',
'#pclt-mg .sv-sicn{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-weight:900;color:#2d1c04;background:linear-gradient(135deg,#ffe4a6,#edb65f);font-size:16px}',
'#pclt-mg .sv-dtitle{font-size:15px;line-height:1.5;font-weight:850;color:#fff4df;letter-spacing:.1px}',
'#pclt-mg .sv-dmeta{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:10px;color:#8ca9c1;margin:0 0 6px}',
'#pclt-mg .sv-dmeta b{color:#bfdff3;font-weight:700}',
'#pclt-mg .sv-list{display:grid;grid-template-columns:1fr 1fr;gap:4px 7px;max-height:140px;overflow:auto;padding:7px 8px;border:1px solid #314d67;border-radius:9px;background:rgba(6,18,31,.52)}',
'#pclt-mg .sv-item{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 6px;border-radius:6px;min-height:24px;font-size:10.5px;background:rgba(33,64,90,.3)}',
'#pclt-mg .sv-item.sv-keepitem{display:grid;grid-template-columns:1fr auto;gap:5px;font-size:10px}',
'#pclt-mg .sv-name{color:#c9dfef;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
'#pclt-mg .sv-qty{color:#ffd68b;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}',
'#pclt-mg .sv-keepitem .sv-qty{font-size:10px}',
'#pclt-mg .sv-keepitem .sv-qty.sv-zero{color:#91aabe;font-weight:600}',
'#pclt-mg .sv-item.sv-zero{opacity:.6}',
'#pclt-mg .sv-total{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid #775f37;border-radius:9px;background:linear-gradient(90deg,rgba(141,103,45,.19),rgba(112,81,38,.08));padding:7px 9px;margin-top:8px;font-size:10.5px;color:#d6e5f1}',
'#pclt-mg .sv-total b{color:#ffdc91;font-weight:800}',
'#pclt-mg .sv-hint{font-size:10px;color:#7896ae;line-height:1.7;margin:7px 1px 0}',
'#pclt-mg .sv-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:11px}',
'#pclt-mg .sv-btn{border-radius:8px;padding:7px 17px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid #395b77;background:#102237;color:#a7c6dd}',
'#pclt-mg .sv-btn.sv-confirm{border-color:#e59689;background:linear-gradient(180deg,#f6a698,#db776a);color:#311110}',
'#pclt-mg .sv-irreversible{border:1px solid rgba(255,145,127,.48);background:rgba(160,60,51,.16);border-radius:10px;padding:8px 10px;margin-top:9px;color:#ffd0c5;font-size:11.5px;line-height:1.8}',
'#pclt-mg .sv-irreversible b{color:#ffb09f}',
'#pclt-mg .sv-receipt{margin-bottom:10px;border:1px solid #3e756b;border-radius:10px;background:rgba(43,115,100,.16);padding:9px 10px;color:#b9e8d8;font-size:10.5px;line-height:1.7}',
'#pclt-mg .sv-receipt.sv-partial{border-color:#946250;background:rgba(125,69,47,.18);color:#ffd1b1}',
'#pclt-mg .sv-rhead{display:flex;justify-content:space-between;align-items:baseline;gap:9px;flex-wrap:wrap}',
'#pclt-mg .sv-rhead b{font-size:12px;color:#d9fff2}',
'#pclt-mg .sv-partial .sv-rhead b{color:#ffd9c3}',
'#pclt-mg .sv-rhead strong{font-size:13px;color:#ffe09a}',
'#pclt-mg .sv-rdetail{margin-top:3px;color:#a8cfc7;overflow-wrap:anywhere}',
'#pclt-mg .sv-rfail{margin-top:3px;color:#ffc1a9}',
'@media (max-width:520px){#pclt-mg .sv-stock{grid-template-columns:1fr;gap:8px}#pclt-mg .sv-stock>div+div{border-left:0;border-top:1px solid #2c485f;padding-left:0;padding-top:8px}#pclt-mg .sv-list{grid-template-columns:1fr;max-height:270px}#pclt-mg .sv-opt{gap:8px}}',
'#pclt-mg .ug-b-lendtag{display:inline-flex;align-items:center;height:15px;padding:0 4px;border:1px solid #9a72c4;border-radius:4px;background:rgba(111,67,150,.28);color:#e5cfff;font-size:9px;font-weight:750;line-height:1;flex:none}',
'#pclt-mg .ug-b-lendinfo{margin:-2px 0 7px;padding:6px 8px;border:1px solid #765497;border-radius:7px;background:rgba(93,55,128,.18);color:#cdb5e3;font-size:10px;line-height:1.65} #pclt-mg .ug-b-lendinfo b{color:#e5cfff} #pclt-mg .ug-b-lendinfo em{font-style:normal;color:#ffd27f}'
].join('');
function pcltSellFmt(n) { try { return Number(n || 0).toLocaleString('en-US'); } catch (e) { return String(n || 0); } }
function pcltSellSyncIcon() { try { if (!box) return; var img = box.querySelector('.pclt-sell-ico'); if (!img) return; var src = ''; try { var g = document.querySelector('button[data-screen="shop"] .ic img') || document.querySelector('button[data-screen="shop"] img') || document.querySelector('[data-screen="shop"] img'); if (g) src = g.currentSrc || g.getAttribute('src') || ''; } catch (e) { } img.src = src || PCLT_SHOP_ICON_FALLBACK; } catch (e) { } }
function pcltSellReset() { SELL_UI.mode = ''; SELL_UI.step = 0; SELL_UI.snapshot = ''; SELL_UI.busy = false; SELL_UI.result = null; SELL_UI.notice = ''; }
function pcltSellName(id) { try { var a = window.__pcAPI && window.__pcAPI.ITEM_NAMES && window.__pcAPI.ITEM_NAMES[id]; if (typeof a === 'string' && a) return a; } catch (e) { } var n = ITEM_CN[id]; if (n) return n; return id; }
function pcltSellSnapshot() { var out = { ready: false, rows: [], sig: '', types: 0, pieces: 0, value: 0 }; try { var A = window.__pcAPI, G = A && A.Game, C = A && A.CONFIG, S = G && G.S; if (!G || !C || !S || !Array.isArray(C.SHOP) || typeof G.sellPrice !== 'function' || typeof G.itemCount !== 'function') return out; out.ready = true; var seen = {}; for (var i = 0; i < C.SHOP.length; i++) { var id = C.SHOP[i] && C.SHOP[i].id; if (!id || seen[id] || id.indexOf('exp-candy') === 0 || id === 'rare-candy') continue; seen[id] = 1; var count = Number(G.itemCount(id)) || 0; if (!(count > 0)) continue; var price = Number(G.sellPrice(id)) || 0; if (!(price > 0)) continue; var row = { id: id, name: pcltSellName(id), count: count, price: price }; out.rows.push(row); out.pieces += count; out.value += count * price; } out.types = out.rows.length; out.sig = out.rows.map(function (r) { return r.id + ':' + r.count + ':' + r.price; }).join('|'); } catch (e) { } return out; }
function pcltSellPlan(snap, mode) { var p = { rows: [], soldTypes: 0, soldPieces: 0, keptTypes: 0, keptPieces: 0, value: 0 }; var keep = mode === 'keep'; p.rows = (snap.rows || []).map(function (r) { var q = keep ? Math.max(0, r.count - 1) : r.count; var k = keep ? 1 : 0; var x = { id: r.id, name: r.name, count: r.count, price: r.price, sellQty: q, keepQty: k }; if (q > 0) { p.soldTypes++; p.soldPieces += q; p.value += q * r.price; } if (k > 0) { p.keptTypes++; p.keptPieces += k; } return x; }); return p; }
function pcltSellResultHTML(r) { if (!r) return ''; var ok = !r.failed, detail = (r.done || []).map(function (x) { return x.name + '×' + x.qty; }).join('、'); var h = '<div class="sv-receipt' + (ok ? '' : ' sv-partial') + '"><div class="sv-rhead"><b>' + (ok ? '出售完成' : '出售未全部完成') + '</b><span>获得 <strong>' + pcltSellFmt(r.earned) + ' ₽</strong></span></div><div class="sv-rdetail">已出售 ' + (r.totalSold || 0) + ' 件' + (detail ? '：' + pcltToolEsc(detail) : '') + '</div>'; if (r.failed) h += '<div class="sv-rfail">在「' + pcltToolEsc(r.failed.name) + '×' + pcltToolEsc(String(r.failed.qty)) + '」停止：' + pcltToolEsc(r.failed.reason || '游戏未接受此次出售') + '。后续道具未继续出售。</div>'; h += '</div>'; return h; }
function pcltSellMainHTML(snap) { if (!snap.ready) return '<div class="sv"><div class="sv-notice">正在读取游戏背包，就绪后会自动刷新…</div></div>'; var pa = pcltSellPlan(snap, 'all'), pk = pcltSellPlan(snap, 'keep'); var h = '<div class="sv">'; if (SELL_UI.notice) h += '<div class="sv-notice">' + pcltToolEsc(SELL_UI.notice) + '</div>'; h += pcltSellResultHTML(SELL_UI.result); h += '<div class="sv-stock"><div><small>当前可出售的进化道具</small><b>' + pcltSellFmt(snap.types) + '<em>种</em> · ' + pcltSellFmt(snap.pieces) + '<em>件</em></b></div><div class="sv-money"><small>全部卖出预计可得</small><b>' + pcltSellFmt(snap.value) + ' ₽</b></div></div>'; h += '<div class="sv-options"><button type="button" class="sv-opt sv-allopt' + (pa.soldPieces ? '' : ' sv-disabled') + '" data-sv-act="choose" data-sv-mode="all"' + (pa.soldPieces ? '' : ' disabled') + '><div class="sv-optmain"><div class="sv-opt-title"><h3>出售所有进化道具</h3><span class="ul-info sv-opt-help" tabindex="0" role="button" data-tip="sell-opt-all" aria-label="出售所有进化道具说明">?</span></div><div class="sv-chips"><span class="sv-chip red">出售 ' + pa.soldTypes + ' 种 · ' + pa.soldPieces + ' 件</span></div></div></button>'; h += '<button type="button" class="sv-opt sv-keepopt' + (pk.soldPieces ? '' : ' sv-disabled') + '" data-sv-act="choose" data-sv-mode="keep"' + (pk.soldPieces ? '' : ' disabled') + '><div class="sv-optmain"><div class="sv-opt-title"><h3>出售所有进化道具<br><em>（各留一个）</em></h3><span class="ul-info sv-opt-help" tabindex="0" role="button" data-tip="sell-opt-keep" aria-label="出售所有进化道具（各留一个）说明">?</span></div><div class="sv-chips"><span class="sv-chip gold">出售 ' + pk.soldTypes + ' 种 · ' + pk.soldPieces + ' 件</span></div></div></button></div></div>'; return h; }
function pcltSellDialogHTML(snap, mode) { var p = pcltSellPlan(snap, mode), keep = mode === 'keep'; var rows = p.rows.map(function (r) { if (keep) return '<div class="sv-item sv-keepitem' + (r.sellQty ? '' : ' sv-zero') + '"><span class="sv-name">' + pcltToolEsc(r.name) + '</span><span class="sv-qty' + (r.sellQty ? '' : ' sv-zero') + '">' + (r.sellQty ? '卖 ' + r.sellQty + ' · 留 ' + r.keepQty : '不卖 · 留 ' + r.keepQty) + '</span></div>'; return '<div class="sv-item"><span class="sv-name">' + pcltToolEsc(r.name) + '</span><span class="sv-qty">×' + r.count + '</span></div>'; }).join(''); var total = keep ? '出售 <b>' + p.soldTypes + ' 种 · ' + p.soldPieces + ' 件</b> · 保留 <b>' + p.keptTypes + ' 种各 1 个</b>' : '合计 <b>' + p.soldTypes + ' 种 · ' + p.soldPieces + ' 件</b>'; return '<div class="sv-dialog"><div class="sv-dhead"><div><div class="sv-dtitle">' + (keep ? '是否一键出售以下进化道具？' : '是否一键出售所有进化道具？') + '</div></div></div><div class="sv-dmeta"><span>' + (keep ? '出售清单 · 每种保留 1 个' : '出售清单 · 全部库存') + '</span><b>' + p.rows.length + ' 种</b></div><div class="sv-list">' + rows + '</div><div class="sv-total"><span>' + total + '</span><span>预计获得 <b>' + pcltSellFmt(p.value) + ' ₽</b></span></div><div class="sv-hint">' + (keep ? '只有 1 件的道具本次不出售，保留不动。' : '此次选择不保留任何种类。') + '</div><div class="sv-irreversible"><b>该操作不可撤销、没有回购；</b><br>请确认确实要出售这些道具。</div><div class="sv-actions"><button type="button" class="sv-btn" data-sv-act="cancel">取消</button><button type="button" class="sv-btn sv-confirm" data-sv-act="confirm">确认出售</button></div></div>'; }
function pcltSellExecute() { if (SELL_UI.busy || SELL_UI.step !== 1) return; var A = window.__pcAPI, G = A && A.Game; if (window.__pcltApiLive === false) { SELL_UI.busy = false; SELL_UI.notice = '当前接口来自本地引擎副本（只读预览），不能执行真实出售；请在能把脚本注入页面主世界的浏览器/脚本管理器里再操作。'; if (tabName === 'sell') render(true); return; } var live = pcltSellSnapshot(); if (!G || typeof G.sell !== 'function' || !live.ready || live.sig !== SELL_UI.snapshot) { pcltSellReset(); SELL_UI.notice = '库存或出售价格已变化，已取消本次出售，请重新选择。'; if (tabName === 'sell') render(true); return; } var mode = SELL_UI.mode, plan = pcltSellPlan(live, mode); if (!plan.soldPieces) { pcltSellReset(); SELL_UI.notice = '当前没有可出售的进化道具，请重新选择。'; if (tabName === 'sell') render(true); return; } SELL_UI.busy = true; var result = { mode: mode, done: [], failed: null, earned: 0, totalSold: 0, expected: plan.value, at: Date.now() }; for (var i = 0; i < plan.rows.length; i++) { var row = plan.rows[i]; if (!row.sellQty) continue; var have = 0, q = 0, got = 0, err = ''; try { have = Number(G.itemCount(row.id)) || 0; q = Math.min(row.sellQty, have); if (q > 0) got = Number(G.sell(row.id, q)) || 0; } catch (e) { err = String((e && e.message) || e); } if (!(q > 0) || !(got > 0)) { result.failed = { id: row.id, name: row.name, qty: row.sellQty, reason: err || (q > 0 ? '游戏未接受此次出售' : '库存数量已变化') }; break; } result.done.push({ id: row.id, name: row.name, qty: q, got: got }); result.earned += got; result.totalSold += q; } SELL_UI.busy = false; SELL_UI.step = 0; SELL_UI.mode = ''; SELL_UI.snapshot = ''; SELL_UI.result = result; SELL_UI.notice = ''; try { if (A.App && typeof A.App.refresh === 'function') A.App.refresh(); } catch (e) { } if (tabName === 'sell') { setFoot('一键出售'); render(true); } }
function pcltSellAction(act, mode) { if (SELL_UI.busy) return; var live = pcltSellSnapshot(); if (act === 'choose') { if (mode !== 'all' && mode !== 'keep') return; var plan = pcltSellPlan(live, mode); if (!plan.soldPieces) return; SELL_UI.mode = mode; SELL_UI.step = 1; SELL_UI.snapshot = live.sig; SELL_UI.result = null; SELL_UI.notice = ''; listEl.scrollTop = 0; render(true); return; } if (act === 'cancel') { pcltSellReset(); listEl.scrollTop = 0; render(true); return; } if (SELL_UI.step > 0 && live.sig !== SELL_UI.snapshot) { var nm = SELL_UI.mode; pcltSellReset(); SELL_UI.notice = '库存或出售价格已变化，已取消本次确认，请重新选择。'; listEl.scrollTop = 0; render(true); return; } if (act === 'confirm' && SELL_UI.step === 1) { pcltSellExecute(); return; } }
function renderSell(force) { setStatus(''); applyScriptThemeClass(); pcltToolInject(); if (!listEl) return; var snap = pcltSellSnapshot(); if (SELL_UI.busy) { setFoot('一键出售 · 正在出售…'); return; } if (SELL_UI.step > 0 && !force) return; if (SELL_UI.step > 0 && snap.sig !== SELL_UI.snapshot) { pcltSellReset(); SELL_UI.notice = '库存或出售价格已变化，已取消本次确认，请重新选择。'; } var h = '<div id="pclt-sell">' + (SELL_UI.step > 0 ? pcltSellDialogHTML(snap, SELL_UI.mode) : pcltSellMainHTML(snap)) + '</div>'; listEl.innerHTML = h; Array.prototype.forEach.call(listEl.querySelectorAll('[data-sv-act]'), function (b) { b.onclick = function (ev) { if (ev && ev.target && ev.target.closest && ev.target.closest('.sv-opt-help')) return; if (ev && ev.preventDefault) ev.preventDefault(); pcltSellAction(b.getAttribute('data-sv-act'), b.getAttribute('data-sv-mode') || ''); }; }); setFoot(SELL_UI.step > 0 ? '一键出售 · 尚未出售' : '一键出售'); pcltSellSyncIcon(); }
function renderTools() { setStatus(''); applyScriptThemeClass(); pcltToolInject(); if (!listEl) return; if (!pcltToolsApiReady()) { if (box && box.style.display !== 'none' && tabName === 'tools') pcltToolsRetryWhenReady(); } var h = '<div id="pclt-tools"><div id="pt-view">' + pcltToolDailyHTML() + '</div></div>'; if (listEl.firstElementChild && listEl.firstElementChild.id === 'pclt-tools' && listEl.__pcltToolsPaint === h) { setFoot('每日总览'); return; } listEl.__pcltToolsPaint = h; listEl.innerHTML = h; setFoot('每日总览'); } function renderTowerTool() { if (window.__pcltInfoTipOpen && window.__pcltInfoTipOpen()) return; setStatus(''); applyScriptThemeClass(); pcltToolInject(); if (!listEl) return; var h = '<div id="pclt-tools" class="pt-tower-embed">' + pcltToolTowerHTML() + '</div>'; if (listEl.firstElementChild && listEl.firstElementChild.id === 'pclt-tools' && listEl.__pcltToolsPaint === h) { setFoot('爬塔模拟'); return; } listEl.__pcltToolsPaint = h; listEl.innerHTML = h; setFoot('爬塔模拟'); var trialBtn = listEl.querySelector('#pclt-tower-trial-btn'); if (trialBtn) trialBtn.onclick = pcltTowerTrialClick; var trialCount = listEl.querySelector('#pclt-tower-trial-count'); if (trialCount) { var trialCountBtns = trialCount.querySelectorAll('.pt-tw-segbtn'); for (var tci = 0; tci < trialCountBtns.length; tci++) { trialCountBtns[tci].onclick = function () { var ts = PCLT_TOWER_TRIAL; if (ts.running) return; var n = Number(this.getAttribute('data-runs')) || 5; ts.batchRuns = (n === 10 || n === 20) ? n : 5; if (tabName === 'tower') renderTowerTool(); }; } } var detailBtn = listEl.querySelector('#pclt-tower-detail-btn'); if (detailBtn) detailBtn.onclick = function () { var d = listEl.querySelector('#pclt-tower-details'); if (!d) return; var open = d.style.display !== 'none'; d.style.display = open ? 'none' : 'block'; this.setAttribute('aria-expanded', open ? 'false' : 'true'); this.textContent = open ? '查看每局明细 ▾' : '收起每局明细 ▴'; }; } function pcltToolDailyHTML() { var A = window.__pcAPI; if (!A || !A.Game) return '<div class="pt-card"><div class="pt-title">每日总览</div><div class="pt-muted">正在读取游戏数据，就绪后会自动刷新…' + (window.__pcltCaptureNote ? window.__pcltCaptureNote() : '') + '</div></div>'; var G = A.Game, S = G.S || {}, now = Date.now(), date = ''; try { date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(now)); } catch (e) { } var pdHead = '<div class="pd-head"><div class="pt-title pd-title">每日状态摘要</div><div class="pd-date">游戏日期：' + pcltToolEsc(date || '—') + '（巴黎）</div></div>'; var pdTiles = ''; var ug = ''; try { ug = underDailyLeft(); } catch (e) { } var ugLeft = ug ? String(ug).split('/')[0] : ''; pdTiles += '<div class="pd-stat"><small>地下探险</small><b class="' + (ug ? (Number(ugLeft) > 0 ? 'pt-warn' : 'pt-good') : 'pd-neutral') + '">' + pcltToolEsc(ug || '—') + '</b></div>'; var tw = S.tower || {}, week = ''; try { week = A.Tower.weekKey(); } catch (e) { } var best = tw.best && tw.best.week === week ? tw.best : null; var pdMoodHTML = '<div><small>当前交易市场情绪</small><b class="pd-neutral">—</b></div>'; var pdRushHTML = '<div class="pd-rush"><small>下一次「火爆」市场</small><b class="pd-neutral">—</b></div>'; try { var WT = A.WorldTrade; if (WT && WT.moodLevel) { var lv = Number(WT.moodLevel(now)), names = ['平静', '正常', '繁忙', '抢购'], sp = Number(WT.speed(now)); var moodText = (names[lv] || '未知') + ' · 速度×' + sp + (lv === 3 ? ' · 金色时段' : ''); pdMoodHTML = '<div><small>当前交易市场情绪</small><b' + (lv === 3 ? ' class="pt-warn"' : '') + '>' + pcltToolEsc(moodText) + '</b></div>'; var nextRush = '近期暂无'; try { if (Number(WT.moodLevel(now)) === 3) nextRush = '现在！'; else { var rushDay = new Date(now); rushDay.setHours(0, 0, 0, 0); var rushAt = Math.floor(now / 60000) * 60000 + 60000, rushLimit = rushAt + 7 * 86400000; for (; rushAt < rushLimit; rushAt += 60000) { if (Number(WT.moodLevel(rushAt)) === 3) { var rushD = new Date(rushAt), rushTime = ('0' + rushD.getHours()).slice(-2) + ':' + ('0' + rushD.getMinutes()).slice(-2); var rushDayDiff = Math.round((new Date(rushD.getFullYear(), rushD.getMonth(), rushD.getDate()).getTime() - rushDay.getTime()) / 86400000); nextRush = rushDayDiff === 0 ? rushTime : (rushDayDiff === 1 ? '明日 ' + rushTime : (rushDayDiff === 2 ? '后天 ' + rushTime : rushDayDiff + '天后 ' + rushTime)); break; } } } } catch (errRush) { nextRush = '暂时无法预测'; } var rushCls = nextRush.indexOf(':') > 0 || nextRush === '现在！' ? 'pt-warn' : ''; pdRushHTML = '<div class="pd-rush"><small>下一次「火爆」市场</small><b' + (rushCls ? ' class="' + rushCls + '"' : '') + '>' + pcltToolEsc(nextRush) + '</b></div>'; } } catch (e) { } var pdMarket = '<div class="pd-market">' + pdMoodHTML + pdRushHTML + '</div>'; var todayKey = ''; try { todayKey = A.Raids.dateKey(); } catch (e) { todayKey = date; } var cw = ''; try { cw = A.CandyRun && A.CandyRun.why ? A.CandyRun.why() : ''; } catch (e) { } var candyRuns = 0, candyMax = 2; try { if (A.CandyRun) { if (typeof A.CandyRun.runsToday === 'function') candyRuns = Number(A.CandyRun.runsToday()) || 0; if (candyRuns === 0 && S.candy && S.candy.played === todayKey) candyRuns = Number(S.candy.runs) || 1; if (typeof A.CandyRun.perDay === 'function') candyMax = Number(A.CandyRun.perDay()) || 2; } } catch (e) { } var candyActive = cw === 'running' || !!(S.candy && S.candy.run); var candyFinished = !candyActive && (cw === 'played' || candyRuns >= candyMax); var candyText = cw === 'locked' ? '未解锁' : candyActive ? '今日进行中' : candyFinished ? '今日已完成' : candyRuns + '/' + candyMax; var candyClass = cw === 'locked' ? '' : candyFinished ? 'pt-good' : 'pt-warn'; var candyIsCount = candyText === (candyRuns + '/' + candyMax); pdTiles += '<div class="pd-stat"><small>糖果工厂</small><b class="' + (candyIsCount ? '' : 'pd-word ') + (candyClass || 'pd-neutral') + '">' + pcltToolEsc(candyText) + '</b></div>'; var bw = ''; try { bw = A.BlocBoss && A.BlocBoss.why ? A.BlocBoss.why() : ''; } catch (e) { } var blocRuns = 0, blocMax = 2; try { if (A.BlocBoss) { if (typeof A.BlocBoss.runsToday === 'function') blocRuns = Number(A.BlocBoss.runsToday()) || 0; if (blocRuns === 0 && S.bloc && S.bloc.played === todayKey) blocRuns = Number(S.bloc.runs) || 1; if (typeof A.BlocBoss.perDay === 'function') blocMax = Number(A.BlocBoss.perDay()) || 2; } } catch (e) { } var blocActive = bw === 'running'; var blocFinished = !blocActive && (bw === 'played' || blocRuns >= blocMax); var blocText = bw === 'locked' ? '未解锁' : blocActive ? '今日进行中' : blocFinished ? '今日已完成' : blocRuns + '/' + blocMax; var blocClass = bw === 'locked' ? '' : blocFinished ? 'pt-good' : 'pt-warn'; var blocIsCount = blocText === (blocRuns + '/' + blocMax); pdTiles += '<div class="pd-stat"><small>宝可方块首领</small><b class="' + (blocIsCount ? '' : 'pd-word ') + (blocClass || 'pd-neutral') + '">' + pcltToolEsc(blocText) + '</b></div>'; var pdRaidHTML = ''; var regs = []; try { regs = A.Raids && A.Raids.regions ? A.Raids.regions() : []; } catch (e) { } var rmap = { kanto: '关都', johto: '城都', hoenn: '丰缘', sinnoh: '神奥', unova: '合众', kalos: '卡洛斯' }, caught = [], miss = []; regs.forEach(function (r) { var ok = false; try { ok = !!A.Raids.done(r.key); } catch (e) { } (ok ? caught : miss).push(rmap[r.key] || r.name || r.key); }); if (regs.length) { if (caught.length) pdRaidHTML = '<div class="pd-raid"><small>今日团体战</small><b class="pt-good">今日已捕获</b></div>'; else { var raidToday = dailyParisDate(); if (!DAILY.busy && DAILY.day && DAILY.day !== raidToday) { DAILY.data = null; DAILY.error = ''; DAILY.day = ''; } if (!DAILY.busy && !DAILY.data && !DAILY.error && DAILY.day !== raidToday) readDailyRaids(); var raidDrawText = '读取首抽/重抽中…', raidDrawCls = 'pt-warn'; if (DAILY.data && DAILY.data.day === raidToday) { var raidDrawName = function (k) { var id = k && DAILY.data.bosses ? DAILY.data.bosses[k] : null; return id ? dailyMonName(id) + ' ✨' : '—'; }; if (DAILY.data.first || DAILY.data.reroll) raidDrawText = '首抽：' + raidDrawName(DAILY.data.first) + ' · 重抽：' + raidDrawName(DAILY.data.reroll); else { raidDrawText = '暂无法预测首抽/重抽'; raidDrawCls = ''; } } else if (DAILY.error) { raidDrawText = '首抽/重抽暂时读不到'; raidDrawCls = ''; } pdRaidHTML = '<div class="pd-raid"><small>今日团体战</small><b' + (raidDrawCls ? ' class="' + raidDrawCls + '"' : '') + '>' + pcltToolEsc(raidDrawText) + '</b></div>'; } } else pdRaidHTML = '<div class="pd-raid"><small>今日团体战</small><b class="pd-neutral">暂时读不到分区状态</b></div>'; var shinyTradeHTML = '暂时读不到次数'; try { var sDay = A.WorldTrade.day(), sCaps = A.WorldTrade.caps(); if (sDay && Array.isArray(sDay.ns) && Array.isArray(sCaps) && sCaps.length >= 3) { var sLabels = ['常见', '少见', '稀有']; shinyTradeHTML = ''; for (var si = 0; si < 3; si++) shinyTradeHTML += '<span class="pd-quota pd-q' + si + '">' + sLabels[si] + ' ' + (Number(sDay.ns[si]) || 0) + '/' + (Number(sCaps[si]) || 0) + '</span>'; } } catch (errShiny) { } var pdExchange = '<div class="pd-exchange"><small>今日异色交换次数</small><div class="pd-quotas">' + shinyTradeHTML + '</div></div>'; var arceusCaught = false, arceusKnown = false; try { if (A.WorldBoss && typeof A.WorldBoss.caught === 'function') { arceusCaught = !!A.WorldBoss.caught(); arceusKnown = true; } } catch (e) { } var arcHTML = ''; if (arceusKnown) arcHTML = '<div class="pd-soft"><small>阿尔宙斯</small><b class="' + (arceusCaught ? 'pt-good' : 'pt-warn') + '">' + (arceusCaught ? '本周期已捕获' : '本周期未捕获') + '</b></div>'; else arcHTML = '<div class="pd-soft"><small>阿尔宙斯</small><b class="pd-neutral">暂时读不到捕获状态</b></div>'; var towerEggs = 0; try { if (A.Tower && typeof A.Tower.eggsWaiting === 'function') towerEggs = Math.max(0, Number(A.Tower.eggsWaiting()) || 0); } catch (e) { } var towerBestText = best ? ('第 ' + best.floor + ' 层') : '本周暂无记录'; var towerHTML = ''; if (towerEggs > 0) towerHTML = '<div class="pd-soft"><small>对战塔本周最佳</small><b><span class="' + (best ? 'pt-good' : 'pt-warn') + '">' + pcltToolEsc(towerBestText) + '</span> <span class="pt-warn">· 异色蛋待领取 × ' + towerEggs + '</span></b></div>'; else towerHTML = '<div class="pd-soft"><small>对战塔本周最佳</small><b class="' + (best ? 'pt-good' : 'pt-warn') + '">' + pcltToolEsc(towerBestText) + '</b></div>'; var pdWeekly = '<div class="pd-weekly">' + arcHTML + towerHTML + '</div>'; var nx = null; try { if (A.MegaRaid && typeof A.MegaRaid.next === 'function') nx = A.MegaRaid.next(now); } catch (e) { } PCLT_TOOLS.raidBossByWeek=PCLT_TOOLS.raidBossByWeek||{}; if(nx&&nx.boss&&nx.week)PCLT_TOOLS.raidBossByWeek[nx.week]=Number(nx.boss); var pdRaidNow = false; try { pdRaidNow = !!(A.MegaRaid && typeof A.MegaRaid.weekKey === 'function' && A.MegaRaid.weekKey(now) === date); } catch (e) { } var pdLiveBoss = 0; if(pdRaidNow){ try{ if(typeof A.MegaRaid.boss === 'function')pdLiveBoss=Number(A.MegaRaid.boss())||0; }catch(e){} try{ if(!pdLiveBoss&&typeof A.MegaRaid.week === 'function'){var _mw=A.MegaRaid.week(); if(_mw&&_mw.week===date)pdLiveBoss=Number(_mw.boss)||0;} }catch(e){} try{ var _mf=A.DayFile&&A.DayFile.file&&A.DayFile.file.mega; if(!pdLiveBoss&&_mf&&_mf.week===date)pdLiveBoss=Number(_mf.boss)||0; }catch(e){} try{ if(!pdLiveBoss&&PCLT_TOOLS.raidBossByWeek[date])pdLiveBoss=Number(PCLT_TOOLS.raidBossByWeek[date])||0; }catch(e){} } var pdNextHTML = ''; if (pdRaidNow) pdNextHTML = pdLiveBoss ? '<div class="pd-next pd-next-now"><span class="pd-live-prefix">传说超级团体战</span><b class="pd-live-boss">' + pcltToolEsc(pcltToolName(pdLiveBoss)) + '</b><span class="pd-live-suffix">正在进行！</span></div>' : '<div class="pd-next pd-next-now"><span class="pd-live-fallback">传说超级团体战正在进行！</span></div>'; else if (nx && nx.boss) pdNextHTML = '<div class="pd-next"><small>下期传说超级团体战预告</small><b class="pt-warn">' + pcltToolEsc(pcltToolName(nx.boss) + (nx.week ? ' · ' + nx.week : '')) + '</b></div>'; else { pdNextHTML = '<div class="pd-next"><small>下期传说超级团体战预告</small><b class="pd-neutral">官方预告暂未加载，点右上角刷新重试</b></div>'; if (!PCLT_TOOLS.dfTried) { PCLT_TOOLS.dfTried = true; try { var DF = A.DayFile; if (DF && typeof DF.get === 'function') Promise.resolve(DF.get()).then(function () { if (typeof tabName !== 'undefined' && tabName === 'tools' && document.getElementById('pclt-tools')) renderTools(); }, function () { }); } catch (e) { } } } return '<div class="pt-card pd-card">' + pdHead + '<div class="pd-stats">' + pdTiles + '</div>' + pdMarket + pdRaidHTML + pdExchange + pdWeekly + pdNextHTML + '</div>'; } function pcltToolDupShinyHTML(A,G,S){var map={};(S.mons||[]).forEach(function(m){if(!m||!m.shiny)return;var k=Number(m.id);if(!isFinite(k))return;(map[k]=map[k]||[]).push(m);});var dup=Object.keys(map).map(function(k){var ok=false;try{ok=!!G.shinyTradeOk(Number(k));}catch(e){}return {id:Number(k),list:map[k],ok:ok};}).filter(function(g){return g.list.length>1;}).sort(function(a,b){return (Number(b.ok)-Number(a.ok))||(b.list.length-a.list.length)||(a.id-b.id);});if(!dup.length)return '<div class="pd-head"><div class="pt-title pd-title">重复异色提醒</div></div><div class="pt-muted">BOX里暂时没有同一形态的重复异色。</div>';var extras=dup.reduce(function(sum,g){return sum+g.list.length-1;},0),limit=8;var h='<div class="pd-head"><div class="pt-title pd-title">重复异色提醒</div></div>';h+='<div class="pd-stats pt-dup-summary"><div class="pd-stat"><small>重复种类</small><b>'+dup.length+' 种</b></div><div class="pd-stat"><small>合计多出</small><b>'+extras+' 只</b></div></div>';function dupCard(g){return '<div class="pt-dup-item'+(g.ok?' ok':'')+'"><div class="pt-dup-line"><span class="pt-dup-name">'+pcltToolEsc(pcltToolDupName(g.id))+' <i>✨</i></span><span class="pt-dup-count">×'+g.list.length+'</span></div><div class="pt-dup-sub">多出 '+(g.list.length-1)+' 只'+(g.ok?' <em>· 可交易</em>':'')+'</div></div>';}h+='<div class="pt-dup-grid">'+dup.slice(0,limit).map(dupCard).join('')+'</div>';if(dup.length>limit){var rest=dup.slice(limit);h+='<details class="pt-dup-more"><summary>展开查看其余 '+rest.length+' 种重复异色</summary><div class="pt-dup-grid">'+rest.map(dupCard).join('')+'</div></details>';}return h+'<div class="pt-muted" style="margin-top:6px">是否交易仍受当日额度与目标条件限制。</div>';}function renderDupShinyTool() {setStatus('');applyScriptThemeClass();pcltToolInject();if(!listEl)return;var A=window.__pcAPI,G=A&&A.Game,S=(G&&G.S)||{},ready=!!(G&&G.S);if(!ready)pcltToolsRetryWhenReady();var body=ready?pcltToolDupShinyHTML(A,G,S):'<div class="pd-head"><div class="pt-title pd-title">重复异色提醒</div></div><div class="pt-muted">正在读取游戏数据，就绪后会自动刷新…</div>';var h='<div id="pclt-tools" class="pt-dup-embed"><div class="pt-card pd-card">'+body+'</div></div>';if(listEl.firstElementChild&&listEl.firstElementChild.id==='pclt-tools'&&listEl.__pcltToolsPaint===h){setFoot('重复异色');return;}listEl.__pcltToolsPaint=h;listEl.innerHTML=h;setFoot('重复异色');}function pcltTowerTrialBatch(s) { var b = Number(s && s.batchRuns) || 5; return (b === 10 || b === 20) ? b : 5; }
function pcltTowerTrialPlotHtml(samples, min, max, avg) {
  var vals = samples.map(function (x) { return Number(x.floors) || 0; });
  var sorted = vals.slice().sort(function (a, b) { return a - b; });
  var q1 = sorted[Math.floor(sorted.length * 0.25)];
  var q3 = sorted[Math.floor(sorted.length * 0.75)];
  var counts = {};
  vals.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
  var maxCount = 1;
  Object.keys(counts).forEach(function (k) { if (counts[k] > maxCount) maxCount = counts[k]; });
  var gap = maxCount <= 1 ? 0 : Math.min(11, 24 / (maxCount - 1));
  var ticks = [];
  if (max > min) {
    ticks.push({ v: min, p: 0 });
    var midN = (max - min) >= 8 ? 2 : ((max - min) >= 3 ? 1 : 0);
    for (var ti = 1; ti <= midN; ti++) {
      var tv = Math.round(min + (max - min) * ti / (midN + 1));
      if (tv > min && tv < max) ticks.push({ v: tv, p: (tv - min) / (max - min) * 100 });
    }
    ticks.push({ v: max, p: 100 });
  } else {
    ticks.push({ v: min, p: 50 });
  }
  var h = '<div class="pt-tw-phead"><span><b>' + samples.length + ' 局楼层分布</b> · 每点 = 1 局，同层多局向上叠放</span><button type="button" class="pt-tw-detailbtn" id="pclt-tower-detail-btn" aria-expanded="false">查看每局明细 ▾</button></div>';
  h += '<div class="pt-tw-plot-wrap"><div class="pt-tw-plot">';
  ticks.forEach(function (t) {
    if (t.p > 0 && t.p < 100) h += '<span class="pt-tw-grid" style="left:' + t.p.toFixed(2) + '%"></span>';
  });
  h += '<span class="pt-tw-axis"></span>';
  var avgN = Number(avg) || 0;
  var avgP = max > min ? Math.max(0, Math.min(100, (avgN - min) / (max - min) * 100)) : 50;
  h += '<span class="pt-tw-avg" style="left:' + avgP.toFixed(2) + '%"></span><span class="pt-tw-avg-label" style="left:' + avgP.toFixed(2) + '%">平均 ' + pcltToolEsc(avg) + '</span>';
  ticks.forEach(function (t) {
    h += '<span class="pt-tw-tick" style="left:' + t.p.toFixed(2) + '%"><span>' + t.v + '</span></span>';
  });
  Object.keys(counts).map(Number).sort(function (a, b) { return a - b; }).forEach(function (v) {
    var cnt = counts[v];
    var left = max > min ? (v - min) / (max - min) * 100 : 50;
    var cls = max === min ? 'mid' : (v < q1 ? 'low' : (v >= q3 ? 'high' : 'mid'));
    for (var j = 0; j < cnt; j++) {
      var bottom = 26 + j * gap;
      h += '<span class="pt-tw-dot ' + cls + '" style="left:' + left.toFixed(2) + '%;bottom:' + bottom.toFixed(1) + 'px"></span>';
    }
  });
  return h + '</div></div>';
}
function pcltTowerTrialHtml() {
  var s = PCLT_TOWER_TRIAL;
  var batch = pcltTowerTrialBatch(s);
  var running = !!s.running;
  var h = '<div class="pt-card pt-tw-card" id="pclt-tower-trial"><div class="pt-title">精确试跑<span class="ul-info" tabindex="0" data-tip="tower-trial-help" aria-label="精确试跑说明">?</span></div>';
  h += '<div class="pt-tw-pick"><span class="pt-tw-picklabel">模拟局数</span><div class="pt-tw-seg" id="pclt-tower-trial-count">';
  [5, 10, 20].forEach(function (n) {
    h += '<button type="button" class="pt-tw-segbtn' + (batch === n ? ' on' : '') + '" data-runs="' + n + '"' + (running ? ' disabled' : '') + '>' + n + ' 局</button>';
  });
  h += '</div></div>';
  if (running) {
    h += '<div class="pt-tw-runline"><b class="pt-warn">正在试跑第 ' + s.runIndex + '/' + s.total + ' 局</b> · 已到第 ' + s.floor + ' 层 · 存活 ' + s.left + ' 只</div>';
    h += '<button type="button" class="pt-btn" id="pclt-tower-trial-btn" style="margin-top:6px">停止试跑</button>';
  } else {
    var label = s.samples.length ? ('再模拟 ' + batch + ' 局（已有 ' + s.samples.length + ' 局样本）') : ('开始模拟 ' + batch + ' 局');
    h += '<button type="button" class="pt-btn gold pt-tower-start" id="pclt-tower-trial-btn" style="margin-top:6px">' + label + '</button>';
  }
  if (s.error) h += '<div class="pt-note">' + pcltToolEsc(s.error) + '</div>';
  if (s.samples.length) {
    var vals = s.samples.map(function (x) { return Number(x.floors) || 0; });
    var sum = vals.reduce(function (a, b) { return a + b; }, 0);
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var avg = (sum / vals.length).toFixed(1);
    h += '<div class="pt-tw-sumhead"><b>已完成 ' + s.samples.length + ' 局实测</b><span>' + (s.samples.length < 3 ? '样本较少，最低值仅供参考' : '最低值可作偏保守参考') + '</span></div>';
    h += '<div class="pt-tw-stats"><div class="pt-tw-stat"><small>样本最低</small><strong>' + min + '<em>层</em></strong></div><div class="pt-tw-stat mid"><small>平均层数</small><strong>' + avg + '<em>层</em></strong></div><div class="pt-tw-stat"><small>最高层数</small><strong>' + max + '<em>层</em></strong></div></div>';
    h += pcltTowerTrialPlotHtml(s.samples, min, max, avg);
    h += '<div class="pt-tw-details" id="pclt-tower-details"><div class="pt-tw-dgrid">';
    s.samples.forEach(function (x, i) {
      var floors = Number(x.floors) || 0;
      var tag = x.completed ? '' : (x.capped ? '上限' : (x.hitLimit ? '步数' : '未完'));
      var full = '第' + (i + 1) + '局 ' + floors + ' 层' + (x.completed ? '' : (x.capped ? '（达到' + s.maxFloors + '层上限）' : x.hitLimit ? '（达到步数上限）' : '（未完成）'));
      h += '<div class="pt-tw-ditem" title="' + pcltToolEsc(full) + '"><span>第' + (i + 1) + '局</span><b>' + floors + '层</b>' + (tag ? '<em>' + tag + '</em>' : '') + '</div>';
    });
    h += '</div></div><div class="pt-tw-hint">每局都会更换新的随机种子；运行中可随时停止，未完成的一局不计入结果。</div>';
  }
  return h + '</div>';
}
function pcltTowerTrialClick() {
  var s = PCLT_TOWER_TRIAL;
  if (s.running) {
    s.token++;
    var rid = s.requestId;
    s.requestId = null;
    s.running = false;
    s.error = '已停止试跑，未完成的一局不计入结果。';
    if (rid != null && window.__pcltSim && typeof window.__pcltSim.cancel === 'function') window.__pcltSim.cancel(rid);
    if (tabName === 'tower') renderTowerTool();
    return;
  }
  if (!window.__pcltSim || typeof window.__pcltSim.request !== 'function') {
    s.error = '当前环境不支持后台试跑。';
    if (tabName === 'tower') renderTowerTool();
    return;
  }
  var runs = pcltTowerTrialBatch(s);
  s.token++;
  var token = s.token;
  s.running = true;
  s.error = '';
  s.total = runs;
  s.runIndex = 1;
  s.floor = 0;
  s.left = 0;
  s.elapsedMs = 0;
  s.batchDoneCount = 0;
  s.seed = ((Math.random() * 4294967295) >>> 0) || 1;
  if (tabName === 'tower') renderTowerTool();
  var req = window.__pcltSim.request('towerRun', { runs: runs, maxFloors: s.maxFloors, seed: s.seed }, {
    onProgress: function (msg) {
      if (token !== s.token || !s.running || !msg || msg.kind !== 'tower-progress') return;
      s.runIndex = Number(msg.run) || 1;
      s.total = Number(msg.total) || runs;
      s.floor = Number(msg.floors) || 0;
      s.left = Number(msg.left) || 0;
      s.elapsedMs = Number(msg.elapsedMs) || 0;
      if (msg.finished) {
        var rn = Number(msg.run) || 1;
        if (rn > s.batchDoneCount) {
          s.samples = s.samples.concat([{ run: rn, floors: Number(msg.floors) || 0, elapsedMs: Number(msg.elapsedMs) || 0, steps: Number(msg.steps) || 0, wins: 0, left: Number(msg.left) || 0, completed: !!msg.completed, capped: !!msg.capped, hitLimit: !!msg.hitLimit }]);
          s.batchDoneCount = rn;
        }
      }
      if (tabName === 'tower') renderTowerTool();
    }
  });
  s.requestId = req.requestId;
  req.then(function (res) {
    if (token !== s.token) return;
    s.running = false;
    s.requestId = null;
    if (res && Array.isArray(res.samples) && res.samples.length > s.batchDoneCount) {
      s.samples = s.samples.concat(res.samples.slice(s.batchDoneCount));
      s.batchDoneCount = res.samples.length;
    }
    if (res && res.error) {
      s.error = String(res.error);
      if (tabName === 'tower') renderTowerTool();
      return;
    }
    if (tabName === 'tower') renderTowerTool();
  }, function (err) {
    if (token !== s.token) return;
    s.running = false;
    s.requestId = null;
    s.error = String((err && err.message) || err || '试跑失败');
    if (tabName === 'tower') renderTowerTool();
  });
}
function pcltToolTowerHTML() {
  var A = window.__pcAPI, G = A && A.Game, S = (G && G.S) || {};
  if (!G || !G.S || !A.Tower) return '<div class="pt-card"><div class="pt-muted">正在读取对战塔数据，就绪后会自动刷新…</div></div>';
  try {
    var total = G.statsOf ? function (m) { var st = G.statsOf(m); return (Number(st.hp) || 0) + (Number(st.atk) || 0) + (Number(st.def) || 0) + (Number(st.spa) || 0) + (Number(st.spd) || 0) + (Number(st.spe) || 0); } : null;
    if (!total) return '<div class="pt-muted">当前游戏版本缺少能力值接口。</div>';
    var raw = [];
    try { if (G.allMons) raw = raw.concat(G.allMons()); } catch (e) { }
    try { if (G.underMons) raw = raw.concat(G.underMons()); } catch (e) { }
    if (!raw.length) raw = S.mons || [];
    var seen = {}, roster = [];
    raw.forEach(function (m) {
      if (!m || !m.id) return;
      try { if (G.groupOf && G.groupOf(m.reg) === 'to') return; } catch (e) { }
      try { if (G.DEX && G.DEX[m.id] && G.DEX[m.id].unique) return; } catch (e) { }
      var k = null;
      try { k = G.singleOf ? G.singleOf(m.id) : null; } catch (e) { }
      if (k == null) k = m.id;
      var lv = Math.min(100, Math.max(1, Number(m.level) || 1));
      var power = 0;
      try { power = Number(total({ id: m.id, level: lv, shiny: !!m.shiny, rank: m.rank, taste: m.taste })) || 0; } catch (e) { power = Number(total(m)) || 0; }
      if (!seen[k] || power > seen[k].power) seen[k] = { m: m, id: m.id, level: lv, power: power };
    });
    Object.keys(seen).forEach(function (k) { roster.push(seen[k]); });
    roster.sort(function (a, b) { return b.power - a.power; });
    if (!roster.length) return '<div class="pt-card"><div class="pt-muted">BOX里没有可用于估算的宝可梦。</div></div>';
    var rankCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    var startLv = 50;
    try { startLv = Number(A.Tower.levelOf(1)) || 50; } catch (e) { }
    var usable0 = 0;
    roster.forEach(function (x) {
      var rk = 0;
      try { rk = Number(G.rankOf ? G.rankOf(x.m) : x.m.rank) || 0; } catch (e) { rk = Number(x.m && x.m.rank) || 0; }
      rk = Math.max(0, Math.min(5, Math.floor(rk)));
      if (rk > 0) rankCounts[rk]++;
      else if (x.level >= startLv - 10) usable0++;
    });
    var rankHtml = [5, 4, 3, 2, 1].map(function (rk) {
      return '<div class="pt-tw-stat"><small>' + rk + '阶</small><strong>' + rankCounts[rk] + '</strong></div>';
    }).join('') + '<div class="pt-tw-stat"><small>0阶可上场</small><strong>' + usable0 + '</strong></div>';
    var trialHtml = pcltTowerTrialHtml();
    var staticHtml = '<div class="pt-card"><div class="pt-title">BOX统计</div><div class="pt-tw-stats pt-tw-rankstats">' + rankHtml + '</div></div>';
    var h = trialHtml + staticHtml;
    var fallback = !window.__pcltSim || typeof window.__pcltSim.request !== 'function';
    if (!fallback && PCLT_TOWER_TRIAL.error && /当前环境不支持|缺少.*接口/.test(PCLT_TOWER_TRIAL.error)) fallback = true;
    if (fallback) {
      var top = roster.slice(0, 6), core = 0;
      top.forEach(function (x) { core += x.power; });
      var ratios = [], okf = 0;
      for (var f = 1; f <= 300; f++) {
        try {
          var fl = A.Tower.floorOf(f);
          if (!fl || !fl.team || !fl.team.length) break;
          var es = 0;
          for (var j = 0; j < fl.team.length; j++) {
            var it = fl.team[j];
            var tmp = { id: it[0], level: it[1], rank: it[2] || 0, shiny: false };
            var est = G.statsOf(tmp);
            es += (Number(fl.statMult) || 1) * ((Number(est.hp) || 0) + (Number(est.atk) || 0) + (Number(est.def) || 0) + (Number(est.spa) || 0) + (Number(est.spd) || 0) + (Number(est.spe) || 0));
          }
          if (es <= 0) break;
          ratios[f] = core / es;
          okf = f;
        } catch (e) { break; }
      }
      var safe = 0, stretch = 0;
      for (var f2 = 1; f2 <= Math.max(0, okf - 9); f2++) {
        var sum = 0;
        for (var q = 0; q < 10; q++) sum += ratios[f2 + q] || 0;
        var av = sum / 10;
        if (av >= 2.3) safe = f2;
        if (av >= 2.1) stretch = f2;
      }
      if (!safe) safe = Math.min(okf || 1, stretch || 1);
      if (stretch < safe) stretch = Math.min(300, safe + Math.max(5, Math.round(safe * .15)));
      h += '<div class="pt-card"><div class="pt-title">层数预估（静态兜底）<span class="ul-info" tabindex="0" data-tip="tower-estimate-help" aria-label="层数预估说明">?</span></div>' + pcltToolRow('保守参考', safe + ' 层左右', '') + pcltToolRow('冲刺参考', (stretch >= 300 ? '300+' : stretch + ' 层左右'), '') + '</div>';
    }
    return h;
  } catch (e) {
    return '<div class="pt-card"><div class="pt-muted">预测暂时失败：' + pcltToolEsc(e.message || e) + '</div></div>';
  }
}
function pcltSyncMgCategoryTitle() { if (!box) return; var el = box.querySelector('#pclt-mg-cat-title'); if (!el) { el = document.createElement('div'); el.id = 'pclt-mg-cat-title'; el.className = 'mg-cat-title'; var tabbar = box.querySelector(':scope > .bar'); if (tabbar && tabbar.parentNode === box) box.insertBefore(el, tabbar.nextSibling); else box.insertBefore(el, listEl || null); } var names = { mega: 'Mega 石', under: '地下探险', shiny: '野生闪光', nursery: '培育屋', taste: '方块糖果', trade: '交换预演', tower: '爬塔模拟', super: '配队模拟', candy: '糖果工厂', bloc: '宝可方块首领', free: '配队模拟', loop: '循环章节', settings: '设置', sell: '一键出售' }; var title = names[tabName] || ''; if (tabName === 'under') el.innerHTML = '<span class="mg-cat-title-name">' + title + '</span><span class="ul-info ng-slot-help ug-title-help" tabindex="0" role="button" data-tip="under-help" aria-label="地下探险说明">?</span><span class="mg-cat-under-count">今日剩余次数 <b>' + pcltToolEsc(underDailyLeft() || '—') + '</b></span>'; else if (tabName === 'sell') el.innerHTML = title + '<span class="ul-info sv-scope-help" tabindex="0" role="button" data-tip="sell-scope" aria-label="一键出售范围说明">?</span>'; else if (tabName === 'nursery') el.innerHTML = title + '<span class="ul-info ng-slot-help" tabindex="0" role="button" data-tip="nursery-slot-help" aria-label="培育屋号位说明">?</span>'; else if (tabName === 'free') el.innerHTML = title + '<span class="ul-info ng-slot-help" tabindex="0" role="button" data-tip="可自行选择BOSS，输入宝可梦名字或图鉴编号搜索宝可梦。宝可梦等级默认为100级，可在队伍中手动修改。闪光根据该宝可梦所在地区，你图鉴里对应地区的加成。助战加成是指借用好友宝可梦，根据友谊等级提供的宝可梦能力加成。借用宝可梦如果为闪光，闪光加成取决于出借人的图鉴档位（0%～20%，每2%一档），可在自由模拟中按实际档位手动修改（默认10%）。" data-tip-title="自由模拟说明" aria-label="自由模拟说明">?</span>'; else if (tabName === 'candy') el.innerHTML = title + '<span class="ul-info ng-slot-help cd-title-help" tabindex="0" role="button" data-tip="candy-help" aria-label="糖果工厂说明">?</span>'; else if (tabName === 'bloc') el.innerHTML = title + '<span class="ul-info ng-slot-help blo-title-help" tabindex="0" role="button" data-tip="bloc-help" aria-label="宝可方块首领说明">?</span>'; else el.textContent = title; el.style.display = title ? 'flex' : 'none'; } function pcltApplyOuterFrame(kind){if(!box||!listEl)return;var title=box.querySelector('#pclt-mg-cat-title'),frame=box.querySelector('#pclt-main-frame'),host=null;if(kind==='super')host=box.querySelector('#pclt-mg-raid');else if(kind==='candy')host=box.querySelector('#pclt-mg-candy');else if(kind==='bloc')host=box.querySelector('#pclt-mg-bloc');else if(kind==='free')host=box.querySelector('#pclt-mg-free');var target=kind==='list'?listEl:host;if(frame){if(target&&frame.contains(target)&&title&&frame.contains(title))return;if(title&&title.parentNode===frame)box.insertBefore(title,frame);var kids=Array.prototype.slice.call(frame.children);for(var i=0;i<kids.length;i++)if(kids[i]!==title)box.insertBefore(kids[i],frame);frame.remove();frame=null;}if(!target)return;frame=document.createElement('div');frame.id='pclt-main-frame';frame.className='pclt-main-frame';box.insertBefore(frame,title||target);if(title)frame.appendChild(title);frame.appendChild(target);}function render(force) { if (!force && pcltTextSelectionIn(box)) return; if(tabName!=='sell' && (SELL_UI.step||SELL_UI.busy||SELL_UI.result||SELL_UI.notice)) pcltSellReset(); applyScriptThemeClass(); if (tabName === 'free') tabName = 'super'; pcltSyncMgCategoryTitle(); pcltSellSyncIcon(); try { pcltFgSync(); } catch (e) { } if (box) box.classList.toggle('lc-mode', tabName === 'loop');
pcltApplyOuterFrame(tabName==='mega'||tabName==='under'||tabName==='shiny'||tabName==='nursery'||tabName==='taste'||tabName==='trade'||tabName==='tower'||tabName==='loop'||tabName==='settings'||tabName==='sell'?'list':'');
if (tabName === 'super') { hideCandyTab(); hideBlocTab(); renderRaidTab(); try { if (window.__pcltSimHub) window.__pcltSimHub.show(box.querySelector('#pclt-mg-raid')); } catch (e) { } pcltApplyOuterFrame('super'); return; }
if (tabName === 'candy') { hideRaidTab(); hideBlocTab(); renderCandyTab(); pcltApplyOuterFrame('candy'); return; }
if (tabName === 'bloc') { hideRaidTab(); hideCandyTab(); renderBlocTab(); pcltApplyOuterFrame('bloc'); return; } if (tabName === 'free') { tabName = 'super'; render(force); return; }
hideRaidTab();
hideCandyTab();
hideBlocTab();
pcltArmDataRetry(tabName);
var save = readSave();
if (save && save.trainer && tabName === 'under') {
SEED = save.trainer.since + ':' + save.trainer.id;
return renderUnder(save);
}
if (save && save.trainer && tabName === 'shiny') {
return renderShiny(save);
}
if (save && save.trainer && tabName === 'nursery') return renderNursery(save);
if (save && save.trainer && tabName === 'taste') {
SEED = save.trainer.since + ':' + save.trainer.id;
return renderTaste(save);
}
if (tabName === 'dup') return renderDupShinyTool(); if (tabName === 'tools') return renderTools(); if (tabName === 'sell') return renderSell(force);
if (tabName === 'tower') return renderTowerTool();
if (tabName === 'loop') return renderChapterLoops();
if (tabName === 'settings') return renderSettings();
if (tabName === 'trade') return renderTradeTab();
return renderMega();
}
function megaFamState(r, sel) {
try { var API = window.__pcAPI, A = API && API.Adventure, ST = API && API.STORY, C = ST && ST.CHAPTERS, alt = r.alts && (r.alts[sel] || r.alts[0]); if (!A || !C || !alt) return { known: false, ok: true }; var raw = String(alt.raw || ''), p = raw.indexOf(':'), rg = p > 0 ? raw.slice(0, p) : '', place = p > 0 ? raw.slice(p + 1) : raw, seen = 0;
for (var i = 0; i < C.length; i++) { if (raw ? (rg && ST.regionOf(i).key !== rg) : (alt.chapter == null || i !== Number(alt.chapter))) continue; var steps = C[i].steps || []; for (var j = 0; j < steps.length; j++) { var st = steps[j]; if (st.kind !== 'route' || !st.areas || (raw && st.name !== place)) continue; var pool = A.zonePool(Object.assign({}, st, { ch: i }), i, true); for (var k = 0; k < pool.length; k++) { var x = pool[k]; if (r.fam.indexOf(x.id) < 0) continue; seen++; if (x.on !== false) return { known: true, ok: true }; } } }
return { known: seen > 0, ok: seen === 0 };
} catch (e) { return { known: false, ok: true }; }
}
function rowHot(r, sel, famSt) {
if (r.noHot) return false;
if (r.owned && r.owned.g && r.owned.s) return false; if (r.fam && famSt && famSt.known && !famSt.ok) return false;
if (r.bossKey) return megaBossNow(r.bossKey, slotNow());
var w = r.when;
if (!w) return true;   // 无天气/昼夜限制 = 随时可刷
if (w === 'day' || w === 'night') {
var h = new Date().getHours();
return (w === 'day') === (h >= 8 && h < 20);
}
var key = r.wxKey || (r.alts && r.alts[sel] && r.alts[sel].raw) || '';
return !!key && wxAt(key, slotNow()) === w;
}
function renderMega(keepStatus) {
var save = readSave();
if (!save || !save.trainer) { listEl.innerHTML = '<div style="padding:8px 10px;color:#8a94a6">还没读到存档</div>'; return; }
megaLiveSig = megaLiveSignature(save); megaLiveRaw = ''; try { megaLiveRaw = localStorage.getItem(SAVE_KEY) || ''; } catch (e) { }
SEED = save.trainer.since + ':' + save.trainer.id;
var groups = buildGroups(save);
var mg = save.mega || {};
var mgG = mg.g || {}, mgS = mg.s || {};
var ownG = 0, ownS = 0;
MEGA_KEYS.forEach(function (k) {
var a = mgG[k], b = mgS[k];
if (a && (+a[0] || 0) + (+a[1] || 0) > 0) ownG++;
if (b && (+b[0] || 0) + (+b[1] || 0) > 0) ownS++;
});
var doneAll = ownG, totalAll = MEGA_KEYS.length;
var html = groups.map(function (g) {
var ci = groups.indexOf(g);
var done = 0;
g.rows.forEach(function (r) { if (r.owned.g && r.owned.s) done++; });
var collapsed = !!secCollapsed[ci];
var pct = g.rows.length ? Math.round(done * 1000 / g.rows.length) / 10 : 0;
var head = '<div class="mg-sec-h" data-sec="' + ci + '" style="--mg-pct:' + pct + '%"><span class="mg-sec-title">' + g.title + '<span class="ul-info mg-cat-info" tabindex="0" data-tip="mega-cat" data-cat="' + ci + '" aria-label="' + g.title + '说明">?</span></span>' +
'<span class="mg-sec-r"><small>' + done + ' / ' + g.rows.length + '</small>' +
'<button class="mg-tog" data-sec="' + ci + '" aria-label="' + (collapsed ? '展开' : '收起') + '">' + (collapsed ? '▸' : '▾') + '</button></span>' +
'<span class="mg-sec-track" aria-hidden="true"><i></i></span></div>';
var body = g.rows.map(function (r) {
var st = statusOf(r);
var owned = r.owned.g && r.owned.s;
var sel = (r.alts && r.alts.length) ? (altChoice[r.key] || 0) % r.alts.length : 0; var famSt = r.fam ? megaFamState(r, sel) : null;
var alt = (r.alts && r.alts[sel]) ? r.alts[sel] : null;
var region = alt ? alt.region : r.region;
var chapter = alt ? alt.chapter : r.chapter;
var altBtn = '';
if (r.alts && r.alts.length > 1) {
if (!ROW_ALTS[r.key]) ROW_ALTS[r.key] = r.alts;
var opts = r.alts.map(function (a, i) {
return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(a.label) + '</option>';
}).join('');
altBtn = '<select class="g-loc" data-key="' + esc(r.key || '') + '">' + opts + '</select>';
}
var condHtml;
if (r.anywhere) {
var w0 = r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '';
if (altBtn) {
condHtml = '<em class="g-cond">（' + w0 + '任意地点）</em>';
} else {
var only = (r.alts && r.alts[0]) ? esc(r.alts[0].label) : '';
condHtml = '<em class="g-cond">（' + w0 + '任意地点' + (only ? '，' + only : '') + '）</em>';
}
} else if (r.alts && r.alts.length > 1) {
var cw = r.when ? esc(WEATHER_CN[r.when] || r.when) : '';
condHtml = cw ? '<em class="g-cond">（' + cw + '）</em>' : '';
} else {
condHtml = '<em class="g-cond">（' + condHtmlFor(r, sel) + '）</em>';
}
var effCh = (alt ? alt.chapter : r.chapter);
var here = (effCh != null && curChapter() === effCh);
var nameHtml = (here ? '<i class="g-here">📍</i>' : '') + esc(r.label) + condHtml;
if (r.anywhere && !altBtn) {
nameHtml = '<span class="g-n g-any">' + nameHtml + '</span>';
} else if (altBtn) {
nameHtml = '<span class="g-left"><span class="g-n">' + nameHtml + '</span>' + altBtn + '</span>';
} else {
nameHtml = '<span class="g-n">' + nameHtml + '</span>';
}
return '<div class="g-row' + (owned ? ' owned' : '') +
(rowHot(r, sel, famSt) ? ' hot' : '') + '"' + (famSt && famSt.known && !famSt.ok ? ' data-famfail="' + esc('现在不是' + r.famName + '家族出现时间') + '"' : '') + ' title="' + esc(r.cond) + '"' +
' data-label="' + esc(r.label) + '" data-cond="' + esc(r.cond) + '"' +
' data-key="' + esc(r.key || '') + '" data-altn="' + (r.alts ? r.alts.length : 0) + '"' +
(r.bossKey ? ' data-boss="' + esc(r.bossKey) + '" data-when="' + esc(r.when || '') + '"' : '') +
(r.wxKey && r.when && WX_WEATHER[r.when] ? ' data-wx="' + esc(r.wxKey) + '" data-when="' + esc(r.when) + '"' : '') +
(r.when === 'day' || r.when === 'night' ? ' data-time="' + esc(r.when) + '"' : '') +
(r.alts && r.when && WX_WEATHER[r.when] ? ' data-wx="' + esc((r.alts[sel] || {}).raw || '') + '" data-wxalt="1" data-when="' + esc(r.when) + '"' : '') +
' data-team="' + esc((r.team || []).map(function (id) { return POKE_CN[id] || id; }).join('和')) + '"' +
(r.noHot ? ' data-nohot="1"' : '') +
' data-region="' + esc(region || '') + '" data-chapter="' + (chapter != null ? chapter : '') + '">' +
nameHtml +
'<span class="g-t ' + st.cls + '">' + esc(st.t) + '</span>' +
'</div>';
}).join('');
return head + '<div class="mg-sec-body" data-sec="' + ci + '"' + (collapsed ? ' style="display:none"' : '') + '>' + body + '</div>';
}).join('');
listEl.innerHTML = html;
listEl.querySelectorAll('.g-row').forEach(function (el) {
el.onclick = function (ev) {
if (ev && ev.target && ev.target.closest && ev.target.closest('.g-loc')) return;
lastRowEl = el;
var full = el.dataset.label + '（' + el.dataset.cond + '）';
el.classList.add('flash');
setTimeout(function () { el.classList.remove('flash'); }, 700);
var ch = el.dataset.chapter === '' ? null : Number(el.dataset.chapter);
if (el.classList.contains('owned')) {
return sayLong('该进化石已获得（普通 + 异色），无需再刷');
}
if (el.dataset.famfail) return sayLongWarn(el.dataset.famfail);
var tm = el.dataset.time;
if (tm) {
var isDay = (new Date().getHours() >= 8 && new Date().getHours() < 20);
if ((tm === 'day') !== isDay) {
return sayLongWarn(tm === 'day' ? '现在是夜晚，需要白天' : '现在是白天，需要夜晚');
}
}
var wk = el.dataset.wx;
if (wk && el.dataset.when) {
var cur = wxAt(wk, slotNow());
if (cur !== el.dataset.when) {
var wsw = aliveWin(wxWindows(wk, el.dataset.when));
var msg = wsw.length ? ('今日可打：' + fmtWin(wsw)) : '今日该地点没有所需天气';
return sayLongWarn('现在不是' + (WEATHER_CN[el.dataset.when] || el.dataset.when) + ' · ' + msg);
}
}
var bk = el.dataset.boss;
if (bk && !megaBossNow(bk, slotNow())) {
var bspec = MEGA_BOSS[bk] || {};
var bwhen = bspec.when || el.dataset.when;
var bwlabel = WEATHER_CN[bwhen] || bwhen || '';
var bplace = megaBossWeatherPlace(bspec);
var braw = bplace ? wxAt(bplace, slotNow()) : null;
var ws = aliveWin(todayWindows(bk));
var wtxt = ws.length ? ('今日可打：' + fmtWin(ws)) : '今日暂无出现时段';
if (bwhen && braw === bwhen) return sayLongWarn('现在正是' + bwlabel + '，但超级BOSS本时段没有出现 · ' + wtxt);
return sayLongWarn((bwhen ? '现在不是' + bwlabel + ' · ' : '') + wtxt);
}
if (!(el.dataset.region || ch != null)) return sayLong('获取条件：' + (el.dataset.cond || full));
if (inRaidRun() || document.querySelector('#screen-raid.active')) {
return sayWarn('活动进行中，暂时无法跳转！');
}
openMap(el.dataset.region, ch, el.dataset.team || '');
};
});
listEl.querySelectorAll('.g-loc').forEach(function (selEl) {
selEl.onclick = function (ev) { ev.stopPropagation(); };
selEl.onchange = function () {
var key = selEl.dataset.key;
var i = Number(selEl.value) || 0;
altChoice[key] = i;
var row = selEl.closest('.g-row');
var alts = ROW_ALTS[key] || [];
var a = alts[i];
if (row && a) {
row.dataset.region = a.region || '';
row.dataset.chapter = (a.chapter != null ? a.chapter : '');
var sc = listEl.scrollTop; renderMega(true); listEl.scrollTop = sc;
}
};
});
listEl.querySelectorAll('.mg-sec-h').forEach(function (h) {
h.onclick = function (ev) {
if (ev && ev.target && ev.target.closest && ev.target.closest('.mg-cat-info')) return;
var i = Number(h.dataset.sec);
var body = listEl.querySelector('.mg-sec-body[data-sec="' + i + '"]');
var btn = h.querySelector('.mg-tog');
if (!body) return;
var hide = body.style.display !== 'none';
body.style.display = hide ? 'none' : '';
secCollapsed[i] = hide;
if (btn) { btn.textContent = hide ? '▸' : '▾'; btn.setAttribute('aria-label', hide ? '展开' : '收起'); }
};
});
var phaseCN = { night: '夜晚', day: '白天', morning: '早晨' };
setFoot('Mega 石 · 进化石 ' + ownG + '/' + MEGA_KEYS.length + ' · 异色 ' + ownS + '/' + MEGA_KEYS.length);
if (!keepStatus) defaultStatus();
}
function renderChapterLoops() {
defaultStatus();
var API = window.__pcAPI, A = API && API.Adventure, ST = API && API.STORY, G = API && API.Game, adv = G && G.S && G.S.adv, CH = ST && ST.CHAPTERS, SA = API && API.Screens && API.Screens.adventure;
if (!A || !ST || !G || !adv || !CH || typeof A.loopKey !== 'function') { listEl.innerHTML = '<div class="lc-empty">正在读取冒险章节，就绪后会自动刷新…</div>'; setFoot('循环章节 · 等待游戏数据'); pcltToolsRetryWhenReady(); return; }
var unlocked = Number(adv.unlocked) || 0, cats = {}, leagueSeen = {}; loopLiveSig = JSON.stringify(adv.loops || []); LOOP_ORDER.forEach(function (reg) { cats[reg] = { name: REGION_CN[reg] || reg, items: [] }; });
for (var i = 0; i < CH.length; i++) { var c = CH[i], rr = null; try { rr = ST.regionOf(i); } catch (e) { } if (!cats[rr && rr.key]) continue;
if (c.league) { var lk = A.loopKey(i); if (!leagueSeen[rr.key]) { leagueSeen[rr.key] = 1; var lf = ''; try { lf = SA.chapterMeta(LOOP_LEAGUE_AV[rr.key]).faces[0] || ''; } catch (e) { } lf = lf.replace('assets/trainers/', 'assets/trainers/still/'); cats[rr.key].items.push({ key: lk, name: LOOP_LEAGUE_CN[rr.key] || '宝可梦联盟', raw: '游戏内按地区整组循环', ok: i <= unlocked, av: lf }); } continue; }
var nf = ''; try { nf = SA.chapterMeta(i).faces[0] || ''; } catch (e) { } nf = nf.replace('assets/trainers/', 'assets/trainers/still/'); cats[rr.key].items.push({ key: Number(A.loopKey(i)), name: LOOP_CN[i] || c.name, raw: '', ok: i <= unlocked, av: nf }); }
if (!LOOP_CAT || !cats[LOOP_CAT]) { LOOP_CAT = 'kanto'; try { var curR = ST.regionOf(adv.chapter); if (curR && cats[curR.key]) LOOP_CAT = curR.key; } catch (e) { } }
function isOn(it) { try { return !!A.isLooping(it.key); } catch (e) { return false; } }
var totalOn = 0; LOOP_ORDER.forEach(function (reg) { cats[reg].items.forEach(function (it) { if (isOn(it)) totalOn++; }); });
var h = '<div class="lc"><div class="lc-m-head"><h1>循环章节</h1><span>选择要循环的章节</span></div><div class="lc-m-sum"><i></i>全部已循环 <b>' + totalOn + '</b> 章</div><div class="lc-cats"><label for="lc-region">地区</label><select id="lc-region" class="lc-region" aria-label="选择地区分类">';
LOOP_ORDER.forEach(function (reg) { var cc = cats[reg], nn = cc.items.filter(isOn).length; h += '<option value="' + reg + '"' + (reg === LOOP_CAT ? ' selected' : '') + '>' + esc(cc.name + ' ' + nn + '/' + cc.items.length) + '</option>'; });
h += '</select></div>'; var cat = cats[LOOP_CAT], available = cat.items.filter(function (it) { return it.ok; }), onN = available.filter(isOn).length;
h += '<div class="lc-head"><b>' + esc(cat.name) + '</b><small>本分类已循环 ' + onN + ' / ' + available.length + ' 项</small></div><div class="lc-list">';
cat.items.forEach(function (it, idx) { var on = isOn(it), lock = !it.ok; h += '<div class="lc-row' + (on ? ' on' : '') + (lock ? ' locked' : '') + '" data-k="' + esc(String(it.key)) + '"><span class="lc-ava">' + (it.av || '<b>' + (idx + 1) + '</b>') + '</span><span class="lc-txt"><b>' + esc(it.name) + '</b><small>' + esc(it.raw) + '</small></span><button type="button" class="lc-sw" aria-label="切换' + esc(it.name) + '的循环状态" aria-pressed="' + (on ? 'true' : 'false') + '"' + (lock ? ' disabled' : '') + '><i></i><em>' + (lock ? '未解锁' : on ? '循环中' : '未循环') + '</em></button></div>'; });
h += '</div></div>'; listEl.innerHTML = h;
var lrSel = listEl.querySelector('#lc-region'); if (lrSel) lrSel.onchange = function () { LOOP_CAT = lrSel.value; renderChapterLoops(); };
listEl.querySelectorAll('.lc-sw').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); if (b.disabled) return; var row = b.closest('.lc-row'), k = /^\d+$/.test(row.dataset.k) ? Number(row.dataset.k) : row.dataset.k; applyLoopToggle([k], !row.classList.contains('on'), row.querySelector('.lc-txt b').textContent); }; });
setFoot('循环章节 · 已循环 ' + totalOn + ' 章 ·点击章节即可循环或取消。');
}
function applyLoopToggle(keys, want, label) {
var API = window.__pcAPI, A = API && API.Adventure, G = API && API.Game; if (!A || !G) return;
if (window.__pcltApiLive === false) { try { setStatus('本地引擎副本为只读：循环章节开关需要脚本运行在页面主世界才会生效。'); } catch (e) { } return; }
var changed = [];
try { keys.forEach(function (k) { if (!!A.isLooping(k) !== !!want) { A.toggleLoop(k); changed.push(k); } }); if (changed.length) { G.save(); try { if (API.App && API.App.refresh) API.App.refresh(); } catch (x) { } } } catch (e) {
changed.forEach(function (k) { try { A.toggleLoop(k); } catch (x) { } }); renderChapterLoops(); sayWarn('保存失败，循环设置未更改'); return;
}
renderChapterLoops();
if (!changed.length) return say('章节循环没有变化');
say((want ? '已开启循环：' : '已取消循环：') + label + (changed.length > 1 ? '（' + changed.length + ' 项）' : ''));
}
var megaLiveSig = '', megaLiveRaw = '';
function megaLiveSignature(sv) { var m = (sv && sv.mega) || {}, u = (sv && sv.under) || {}, c = (sv && sv.casino && sv.casino.push) || {}; return JSON.stringify([m, sv && sv.stats && sv.stats.battles, c.mc, u.opened, u.stoneDry]); }
var gameHashTimer = null;
function verNewer(remote, local) {
var a = String(remote || '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
var b = String(local || '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
for (var i = 0; i < Math.max(a.length, b.length); i++) {
var x = a[i] || 0, y = b[i] || 0;
if (x > y) return true;
if (x < y) return false;
}
return false;
}
var latestVer = '';
var UPD_KEY = 'pclt-mg-upd-ver';
function showUpdateBadge(v) {
var el = document.getElementById('pclt-mg-upd');
var bar = document.getElementById('pclt-mg-updbar');
if (!el || !bar) return;
if (v && verNewer(v, VERSION)) {
latestVer = v;
el.href = UPDATE_URL;
el.innerHTML = '发现新版 v' + esc(v);
bar.style.display = 'flex';
} else {
bar.style.display = 'none';
}
}
function applyStoredUpdate() {
try {
var v = localStorage.getItem(UPD_KEY) || '';
if (v && verNewer(v, VERSION)) showUpdateBadge(v);
} catch (e) { }
}
function checkLatestVersion() {
var attempt = 0;
function go() {
attempt++;
try {
fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })
.then(function (r) { return r.ok ? r.text() : ''; })
.then(function (t) {
if (!t) { if (attempt < 3) setTimeout(go, 8000); return; }
var m = t.match(/@version\s+([\d.]+)/);
if (!m) { if (attempt < 3) setTimeout(go, 8000); return; }
latestVer = m[1];
if (verNewer(latestVer, VERSION)) {
try { localStorage.setItem(UPD_KEY, latestVer); } catch (e) { }
showUpdateBadge(latestVer);
} else {
try { localStorage.removeItem(UPD_KEY); } catch (e) { }
showUpdateBadge('');
}
})
.catch(function () { if (attempt < 3) setTimeout(go, 8000); });
} catch (e) {
if (attempt < 3) setTimeout(go, 8000);
}
}
go();
}
function checkGameHash() {
var urls = ['/boot.js', '/'];
function apply(html) {
var m = html.match(/app\.[0-9a-z]{6,}\.js/);
if (!m) return false;
var h = m[0];
var res = null;
try { res = JSON.parse(localStorage.getItem(DIFF_KEY) || 'null'); } catch (e) { }
if (res && res.hash === h && res.at && res.ver === CHECK_VER && res.mk === CHECK_MK) {
pcltBundleBad = Array.isArray(res.bad) ? res.bad : [];
pcltCheckAt = res.at;
renderCheckResult(pcltBundleBad, res.at);
pcltScheduleRuntimeCheck();
try { localStorage.setItem('pclt-mg-gamehash', h); } catch (e) { }
return true;
}
var el = document.getElementById('pclt-mg-diff');
if (el) el.textContent = '数据校验：正在检查…';
setTimeout(function () { checkGameData(location.origin + '/bundle/' + h, h); }, 300);
return true;
}
function tryUrl(i) {
if (i >= urls.length) {
var meta = document.getElementById('pclt-mg-gh');
if (meta) meta.textContent = '游戏数据：读取失败（稍后自动重试）';
return;
}
try {
fetch(location.origin + urls[i], { cache: 'no-store' })
.then(function (r) { return r.ok ? r.text() : ''; })
.then(function (t) { if (!apply(t || '')) tryUrl(i + 1); })
.catch(function () { tryUrl(i + 1); });
} catch (e) { tryUrl(i + 1); }
}
tryUrl(0);
}
var DATA_MARKERS = [
{ name: '固定随机序列', list: ['24348,41597,15337,49222'] },
{ name: '野生闪率', list: ['SHINY_RATE:1/2048'] },
{ name: 'Mega 掉落', list: ['GEM:.03', 'EVENT:.075', 'PITY:{FROM:30,STEP:.005,SHINY_FROM:10,SHINY_STEP:.01}', 'FROM:{.01:100,.015:75,.03:50}', 'FROM:35,STEP:.005'] },
{ name: '天气抽取', list: ['CHANCE:.54'] },
{ name: '刺刺耳', list: ['SPIKY_PICHU:{egg:172,form:17201,parents:[25,26],rate:.01}'] },
{ name: '特殊途径', list: ['MEGA_STONES:{KEYS:["aerodactylite","steelixite","sablenite"],RATE:.1,PITY:{FROM:10,STEP:.025}}', 'floor:165,shiny:200', '3300'] },
{ name: '当日团体战', list: ['DAY_FILE:{ON:!0,URL:"https://qglircqqrtgdvxawisoz.supabase.co/storage/v1/object/public/day/"}', 'raid_today', 'raid_reroll', 'dayDraw', 'drawFrom'] },
{ name: '蛋闪概率', list: ['SHINY_RATE:1/512', 'SHINY_PARENT_RATE:1/16', 'SHINY_PARENT_RATE_OLD:.1', 'SHINY_BERRY:"belue-berry"', 'SHINY_BERRY_MULT:2'] },
{ name: '蛋闪本地判定', list: ['SOLO:!0'] },
{ name: '昼夜时段', list: ['{key:"morning",from:8'] },
    { name: '交换配置', list: ["WORLD_TRADE:{ON:!0,BASE:8,K:2.5,MIN:1,MAX:60,JITTER:.2,PER_SPECIES:5,PER_MAX:10,HELD:.1,LIFE:90,LIFE_MAX:240",
      "BOARD_SHINY:.2,SHINY_MORE:3,SHINY_ONLINE:!0,SHINY_NEW:[[0,.15]],SHINY_DAILY:0,SHINY_DEMAND:[.45,.8,2.5],SHINY_WAIT:1.5",
      "SHINY_LAST:3,SHINY_LAST_HALF:18,SHINY_OFFERS:3,HOT:[.1,7,14],SHINY_DUP:.08,OFFERS:3,WISH_MAX:5,WISH_RATE:.032",
      "ANY_SHARE:.3,MYSTERY_SHARE:.02,FORM_SWAP:.5,SHINY_ACCEPT:.1,SHINY_FLOOR:.15,SHINY_TICK:[0,20,8,12]",
      "SHINY_TICK_FIRST:[0,.06,.13,.8],SHINY_TICK_DECAY:.82,SHINY_TICK_P:[0,.009,.009,.12],SHINY_SLOW:[3,3,3,12],SHINY_MIN:[3,3,3,12]",
      "SHINY_LIFE:180,SHINY_TARGET:[180,180,90,120],SHINY_AFTER:.25,SHINY_SURE:[0,0,0,1]",
      "SHINY_MYST:{EVERY:[7.5,15,10],FIRST:[2,8],P:[.02,.108],BANDS:[[.8,1.25],[.5,1],[0,.8]],POP:2/3}",
      "SHINY_MOOD:[[.15,.3,.6],[.6,1,1],[.2,2,1.6],[.05,3,2.5]],SHINY_BAND:1.8,NORMAL_BAND:1.8,SHINY_GOLDEN:"] },
    { name: '交换判定与结算', list: [".myst)return", ".tx||", ".no!=null||", ".ready)return", ".expires-5*6e4;", ".sure&&", ".ready=Math.round(Math.min(", ".no=!1;return", ".tf??", ".tr??0)**", ".ta??1:1)", "countShiny("] },
{ name: '团战核心机制', list: ['STALL_ROUNDS:8', 'STATUS_MOVE_CHANCE:.3', 'STATUS_RESIST:{STEP:.6,FLOOR:.25,EDGE_LANDS:6,ON:["sleep","freeze","paralysis"]}', 'FULL_PARA_CHANCE:.25', 'THAW_CHANCE:.2', 'CONFUSION_SELF_HIT:.33', 'MAX_ROUNDS:200'] },
{ name: '团战BOSS配置', list: ['RAID:{EPOCH:"2026-10-13"', 'NO_BOSS:[137,233,556,707]', 'NO_SPECIAL:[442,412,415,420,421,446]'] },
{ name: '好友助战加成', list: ['LEVELS:[1,15,40,80],BONUS:[1.03,1.06,1.1,1.15]'] },
{ name: '地下探险配置', list: ['UNDERGROUND:{OPEN_BADGE:"Forêt",TEAM:3,PER_DAY:8', 'SLOT_BUY:[150,500,1e3],LOOT_MULT:1.2', 'FLOORS:1e3,CAMP:.17', 'GUARD_EVERY:10,GUARD_MULT:2', 'DEEP_FROM:200,DEEP_OVER:.002,DEEP2_FROM:250,DEEP2_OVER:.003', 'FOE_RANKS:{FROM:100,EVERY:50,AFTER:.01}'] },
{ name: '地下探险掉落与价格', list: ['GEODE_UP:[.1,.06,.03]', 'GEM_PRICE:[100,170,340,1e3,5e3]', 'GEM_FUSE:3,GEM_FUSE_MEGA:5,GEM_FUSE_TOP:2', 'RANK_STAT:1.15,RANK_XP:1.5', 'MILESTONES:[{floor:100,geode:3,look:"roark"}', 'GEM_SHARDS:[5,10,20,50]'] },
{ name: '糖果工厂配置', list: ['CANDY_RUN:{MORE:["kalos"],UNLOCK:"Maître Hoenn",TEAM:6,SIZE:6', 'CURVE:[[1,80],[56,100]],RANK_FROM:60,RANK_EVERY:5', 'STARTS:[1],STEP:5,K:1,K2:1,OVER_PAY:.21', 'SIZES:[[90,"exp-candy-xl"],[1/0,"exp-candy-big"]]'] },
{ name: '宝可方块首领配置', list: ['BLOC_BOSS:{MORE:["kalos"],TEAM:10,RIPOSTE_S:150', 'SPECIAL_S:12,SPECIAL_X:3,BOSS_S:5,SPREAD_X:.5', 'STEPS:[{lv:50},{lv:70,g:1},{lv:85,g:2},{lv:100,g:2},{lv:100,r:1,g:3}', 'MULTI:{TASTE:"all",STEPS:[{lv:50},{lv:70,g:2},{lv:78,rb:1,hp:.3}', 'BOSSES:[143,217,463,631,317,89,518,321,71,450,306,604,473,297,214,279]'] },
    { name: '地下起始层规则', list: ["RECORD_FROM:Date.UTC(", ".rec||(", ".top=Math.max(", "deepest:", "starts:"] },
    { name: '存档降级链路', list: ["Save not written", "SaveWire", ".unreadable", "pokecatch-cloud-wire"] },
    { name: '模拟沙盒接口', list: ['sandbox:', 'inSandbox:', 'throw new Error("sandbox")', 'setDice:', 'awayDice:'] },
];
var dataCheckBusy = false;
var DIFF_KEY = 'pclt-mg-datacheck';
var CHECK_VER = 21;
function pcltMarkerSig() { try { var g = 0, b = 0; DATA_MARKERS.forEach(function (m) { g += m.list.length; m.list.forEach(function (x) { b += x.length; }); }); return DATA_MARKERS.length + '-' + g + '-' + b; } catch (e) { return '0'; } }
var CHECK_MK = pcltMarkerSig();
try { window.__pcltCheckGate = { ver: CHECK_VER, mk: CHECK_MK }; } catch (e0) { }
var pcltBundleBad = [], pcltCheckAt = 0, pcltRuntimeBad = null, pcltRuntimeTimer = null;
function fmtCheckTime(ts) {
try {
var d = new Date(ts);
var hh = ('0' + d.getHours()).slice(-2);
var mm = ('0' + d.getMinutes()).slice(-2);
return hh + ':' + mm;
} catch (e) { return ''; }
}
function pcltRuntimeIssues() {
var A = window.__pcAPI;
if (!A || typeof A !== 'object') return null;
var bad = [];
var apiOk = true;
try {
if (!A.Game || typeof A.Game.statsOf !== 'function' || typeof A.Game.movePower !== 'function' || typeof A.Game.moveAcc !== 'function' || typeof A.Game.learnOf !== 'function') apiOk = false;
if (!A.FORMS || typeof A.FORMS.isForm !== 'function' || typeof A.FORMS.baseOf !== 'function') apiOk = false;
var req = [
['Raids', []],
['DayFile', ['raidDays', 'raidReroll', 'candyDay', 'blocDay']],
['Underground', ['lootSum', 'gemKeys', 'rankKeys', 'slots']],
['BlocBoss', ['bossAt', 'stepsOf', 'plan', 'allowed']],
['CandyRun', ['stepOf', 'floorOf', 'today']]
];
for (var i = 0; i < req.length; i++) {
var mod = A[req[i][0]];
if (!mod || (typeof mod !== 'object' && typeof mod !== 'function')) { apiOk = false; continue; }
var methods = req[i][1];
for (var j = 0; j < methods.length; j++) if (typeof mod[methods[j]] !== 'function') apiOk = false;
}
} catch (e) { apiOk = false; }
if (!apiOk) bad.push('核心API');
var sbxOk = true;
try {
if (!A.Game || typeof A.Game.sandbox !== 'function' || typeof A.Game.inSandbox !== 'function' || typeof A.Game.setDice !== 'function') sbxOk = false;
if (!A.Adventure || typeof A.Adventure.ensure !== 'function') sbxOk = false;
} catch (e) { sbxOk = false; }
if (!sbxOk) bad.push('模拟沙盒接口');
var shapeOk = true;
try {
if (!Array.isArray(A.POKEDEX) || !A.POKEDEX.length) shapeOk = false;
if (!A.MOVES || typeof A.MOVES !== 'object' || Object.keys(A.MOVES).length < 100) shapeOk = false;
var tc = A.TYPE_CHART || {}, tkeys = Object.keys(tc), typeOk = tkeys.length === 18;
for (var ti = 0; typeOk && ti < tkeys.length; ti++) { var row = tc[tkeys[ti]]; if (!row || typeof row !== 'object' || !Object.keys(row).length) typeOk = false; }
if (!typeOk) shapeOk = false;
var cfg = A.CONFIG || {};
if (!cfg.RAID || !cfg.UNDERGROUND || !cfg.BLOC_BOSS || !cfg.CANDY_RUN) shapeOk = false;
var gp = cfg.UNDERGROUND && cfg.UNDERGROUND.GEM_PRICE;
if (!Array.isArray(gp) || gp.length !== 5) shapeOk = false;
var bosses = cfg.BLOC_BOSS && cfg.BLOC_BOSS.BOSSES;
if (!Array.isArray(bosses) || !bosses.length) shapeOk = false;
} catch (e) { shapeOk = false; }
if (!shapeOk) bad.push('核心数据形状');
var saveOk = true;
try {
var S = A.Game && A.Game.S;
if (S && Array.isArray(S.mons)) {
var seen = Object.create(null), maxLv = Number(A.CONFIG && A.CONFIG.MAX_LEVEL) || 100;
for (var mi = 0; mi < S.mons.length; mi++) {
var m = S.mons[mi];
if (!m) continue;
if (m.uid) { if (seen[m.uid]) saveOk = false; seen[m.uid] = 1; }
if (m.level != null) { var lv = Number(m.level); if (!isFinite(lv) || lv < 1 || lv > maxLv + 5) saveOk = false; }
}
}
} catch (e) { saveOk = false; }
if (!saveOk) bad.push('存档数据异常');
  var ugC = (A.CONFIG && A.CONFIG.UNDERGROUND) || {}, ugBad = [];
  function pcltSameCfg(a, b) { if (Array.isArray(a) && Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b); if (a && b && typeof a === 'object' && typeof b === 'object') { var ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false; for (var q = 0; q < ka.length; q++) if (String(a[ka[q]]) !== String(b[ka[q]])) return false; return true; } return String(a) === String(b); }
  if (ugC.TEAM != null || ugC.PER_DAY != null) {
    [['TEAM', 3], ['PER_DAY', 8], ['SLOTS', 1], ['SLOT_BUY', [150, 500, 1000]], ['START_FLOORS', [25, 50, 75, 100, 150]], ['START_BONUS', { 50: 1.05, 75: 1.1, 100: 1.15, 150: 1.3 }], ['GUARD_EVERY', 10], ['FLOORS', 1000]].forEach(function (p) { if (!pcltSameCfg(ugC[p[0]], p[1])) ugBad.push(p[0]); });
    if (ugC.RECORD_FROM == null) ugBad.push('RECORD_FROM');
    if (ugBad.length) bad.push('地下数值已变(' + ugBad.slice(0, 3).join('/') + (ugBad.length > 3 ? '…共' + ugBad.length : '') + ')');
  }
  try { var uu = A.Game && A.Game.S && A.Game.S.under; if (uu && Number(uu.top || 0) < Number(uu.best || 0)) bad.push('地下记录异常'); } catch (e1) { }
  if (!window.__pcltFakeApi) try {
    var rawS = localStorage.getItem((A.CONFIG && A.CONFIG.SAVE_KEY) || 'gachamon-save-v1'), missK = [];
    if (rawS) { var so = JSON.parse(rawS); if (so && typeof so === 'object') ['v', 'mons', 'team', 'dex', 'under'].forEach(function (k) { if (!(k in so)) missK.push(k); }); }
    if (missK.length) bad.push('存档已降级(缺' + missK.slice(0, 3).join('/') + ')');
    if (Object.keys(localStorage).some(function (x) { return /\.unreadable$/.test(x); })) bad.push('存档写入失败过');
  } catch (e2) { }
return bad;
}
function pcltRuntimeCheck() {
var issues = pcltRuntimeIssues();
if (issues === null) return false;
pcltRuntimeBad = issues;
if (pcltCheckAt) renderCheckResult(pcltBundleBad, pcltCheckAt);
return true;
}
function pcltScheduleRuntimeCheck() {
if (pcltRuntimeTimer) { try { clearTimeout(pcltRuntimeTimer); } catch (e) { } pcltRuntimeTimer = null; }
var tries = 0;
function tick() {
pcltRuntimeTimer = null;
if (pcltRuntimeCheck()) return;
if (++tries < 30) pcltRuntimeTimer = setTimeout(tick, 500);
}
tick();
}
function renderCheckResult(bad, at) {
var el = document.getElementById('pclt-mg-diff');
if (!el) return;
var all = (bad || []).slice();
if (pcltRuntimeBad && pcltRuntimeBad.length) {
pcltRuntimeBad.forEach(function (n) { if (all.indexOf(n) < 0) all.push(n); });
}
var t = fmtCheckTime(at);
if (!all.length) {
el.textContent = '数据校验：全部匹配' + (t ? ' · ' + t : '');
} else {
el.textContent = '数据校验：' + all.map(function (n) { return n + ' ❌'; }).join(' · ') + (t ? ' · ' + t : '');
}
}
function loadCheckResult() {
try {
var raw = localStorage.getItem(DIFF_KEY);
if (!raw) return;
var o = JSON.parse(raw);
if (!o || !o.at || o.ver !== CHECK_VER || o.mk !== CHECK_MK) return;
try { var lhv = localStorage.getItem('pclt-mg-gamehash') || ''; } catch (e0) { var lhv = ''; }
if (lhv && o.hash && o.hash !== lhv) return;
pcltBundleBad = Array.isArray(o.bad) ? o.bad : [];
pcltCheckAt = o.at;
renderCheckResult(pcltBundleBad, o.at);
} catch (e) { }
}
function checkGameData(url, hash) {
if (dataCheckBusy) return;
dataCheckBusy = true;
var el = document.getElementById('pclt-mg-diff');
if (el) el.textContent = '数据校验：下载游戏包中…（约 4 MB，仅更新后一次）';
try {
fetch(url, { cache: 'no-store' })
.then(function (r) { return r.ok ? r.text() : ''; })
.then(function (txt) {
dataCheckBusy = false;
if (!txt) {
if (el) el.textContent = '数据校验：下载失败（稍后刷新重试）';
return;
}
var bad = [];
DATA_MARKERS.forEach(function (m) {
var ok = m.list.every(function (s) { return txt.indexOf(s) >= 0; });
if (!ok) bad.push(m.name);
});
var now = Date.now();
pcltBundleBad = bad;
pcltCheckAt = now;
try { localStorage.setItem(DIFF_KEY, JSON.stringify({ bad: bad, at: now, hash: hash || '', ver: CHECK_VER, mk: CHECK_MK })); } catch (e) { }
try { if (hash) localStorage.setItem('pclt-mg-gamehash', hash); } catch (e) { }
renderCheckResult(bad, now);
pcltScheduleRuntimeCheck();
})
.catch(function () {
dataCheckBusy = false;
if (el) el.textContent = '数据校验：下载失败（稍后刷新重试）';
});
} catch (e) {
dataCheckBusy = false;
}
}
var PCLT_SHOW_TASTE_KEY = 'pclt-mg-show-taste-v1';
var pcltShowTaste = false;
try { if (localStorage.getItem(PCLT_SHOW_TASTE_KEY) === '1') pcltShowTaste = true; } catch (e) { }
function setPcltShowTaste(on) {
pcltShowTaste = !!on;
try { localStorage.setItem(PCLT_SHOW_TASTE_KEY, pcltShowTaste ? '1' : '0'); } catch (e) { }
try { if (window.__pcltOwnTasteBadge && window.__pcltOwnTasteBadge.refresh) window.__pcltOwnTasteBadge.refresh(); } catch (e) { }
}
var PCLT_FG_REMIND_KEY = 'pclt-mg-fg-remind-v1';
var PCLT_FG_MUTE_KEY = 'pclt-mg-fg-muted-v1';
var pcltFgRemind = true;
try { var savedPcltFgRemind = localStorage.getItem(PCLT_FG_REMIND_KEY); if (savedPcltFgRemind === '0') pcltFgRemind = false; } catch (e) { }
var pcltFgBusy = '', pcltFgDismiss = false, pcltFgMsg = '', pcltFgSig = '', pcltFgHooked = false, pcltFgLastRefresh = 0, pcltFgTimer = null;
var PCLT_FG_CSS = [
'#pclt-mg .fg-b{display:none;flex:0 0 auto;position:relative;margin:7px 8px 0;padding:8px 9px 7px;border-radius:10px;border:1px solid #6d3b4d;background:linear-gradient(110deg,#2d1a25,#241622 62%,#1f1622);box-shadow:0 2px 8px rgba(0,0,0,.18);font:12px/1.4 system-ui,"Microsoft YaHei",sans-serif;color:#ffe1e9}',
'#pclt-mg .fg-b.show{display:block}',
'#pclt-mg .fg-b-item{display:flex;gap:8px;align-items:flex-start}',
'#pclt-mg .fg-b-ico{flex:0 0 30px;width:30px;height:30px;border-radius:9px;background:#3b2230;border:1px solid #733f52;display:flex;align-items:center;justify-content:center;overflow:hidden;box-sizing:border-box}',
'#pclt-mg .fg-b-ico img{width:22px;height:22px;object-fit:contain;display:block;filter:none!important}',
'#pclt-mg .fg-b-main{flex:1;min-width:0}',
'#pclt-mg .fg-b-title{font-size:12px;font-weight:800;letter-spacing:.2px;color:#ffd5e0;line-height:1.35;padding-right:20px}',
'#pclt-mg .fg-b-sub{margin-top:1px;font-size:9.5px;color:#d0b4bf;line-height:1.45}',
'#pclt-mg .fg-b-sub b{color:#ffc2d2;font-weight:800}',
'#pclt-mg .fg-b-actions{display:flex;align-items:center;gap:8px;margin-top:5px;flex-wrap:wrap}',
'#pclt-mg .fg-b-btn{border:1px solid #f08aa5;background:linear-gradient(180deg,#e35a7d,#c33d64);color:#fff!important;-webkit-text-fill-color:#fff;font:750 10.5px/1 system-ui,"Microsoft YaHei",sans-serif;border-radius:7px;padding:6px 11px;cursor:pointer;box-shadow:0 2px 6px rgba(150,40,70,.28)}',
'#pclt-mg .fg-b-btn:hover{filter:brightness(1.06)}',
'#pclt-mg .fg-b-btn:disabled{opacity:.6;cursor:default;filter:none}',
'#pclt-mg .fg-b-open{border-color:#e7b95e;background:linear-gradient(180deg,#f4c65c,#de9f36);color:#3d2600!important;-webkit-text-fill-color:#3d2600;box-shadow:0 2px 6px rgba(140,96,20,.28)}',
'#pclt-mg .fg-b-open:hover{filter:brightness(1.04)}',
'#pclt-mg .fg-b-mute{border:0;background:none;padding:0;color:#d0b0bc!important;-webkit-text-fill-color:currentColor;font:500 9.5px/1 system-ui,"Microsoft YaHei",sans-serif;text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
'#pclt-mg .fg-b-mute:disabled{opacity:.55;cursor:default}',
'#pclt-mg .fg-b-close{position:absolute;top:2px;right:5px;border:0;background:none;color:#c9a7b4!important;font-size:18px;line-height:1;padding:2px 5px;cursor:pointer}',
'#pclt-mg .fg-b-msg{margin-top:5px;padding:4px 6px;border-radius:6px;font-size:9.5px;line-height:1.45;color:#ffb0bd;background:rgba(255,90,110,.10);border:1px solid rgba(255,120,140,.22)}'
].join('');
function pcltFgApi() { return window.__pcAPI || null; }
function pcltFgEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function pcltFgParisDate() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } }
function pcltFgMutedToday() { try { return (localStorage.getItem(PCLT_FG_MUTE_KEY) || '') === pcltFgParisDate(); } catch (e) { return false; } }
function pcltFgHookCloud() {
if (pcltFgHooked) return;
try {
var api = pcltFgApi(), C = api && api.Cloud;
if (!C || typeof C.onChecked !== 'function') return;
pcltFgHooked = true;
C.onChecked(function () { setTimeout(function () { try { pcltFgSync(); } catch (e) { } }, 60); });
} catch (e) { }
}
function pcltFgTryRefresh(force) {
try {
var api = pcltFgApi(), C = api && api.Cloud;
if (!C || !C.friends || typeof C.friends.refresh !== 'function') return;
if (!C.user) return;
if (C.friends.loaded) return;
if (C.friends.isTest) return;
var now = Date.now();
if (!force && now - pcltFgLastRefresh < 60000) return;
pcltFgLastRefresh = now;
var pr = C.friends.refresh();
if (pr && typeof pr.then === 'function') pr.then(function () { try { pcltFgSync(); } catch (e) { } }, function () { });
} catch (e) { }
}
function pcltFgState() {
var off = { show: false, sendN: 0, waitN: 0, muted: false };
if (!pcltFgRemind) return off;
var api = pcltFgApi(), F = api && api.FriendGifts, C = api && api.Cloud;
if (!F || !C || !C.friends) return off;
var list = C.friends.list || [], loaded = false;
try { loaded = !!C.friends.loaded; } catch (e) { }
if (!loaded && !list.length) return off;
var sendN = 0, waitN = 0;
try { sendN = F.sendable().length || 0; } catch (e) { }
try { waitN = F.waiting().length || 0; } catch (e) { }
if (pcltFgMutedToday()) return off;
return { show: sendN > 0 || waitN > 0, sendN: sendN, waitN: waitN, muted: false };
}
function pcltFgSync(forceRefresh) {
try {
pcltFgHookCloud();
if (forceRefresh) pcltFgTryRefresh(true); else pcltFgTryRefresh(false);
var st = pcltFgState();
var b = document.getElementById('pclt-fg-banner');
if (!b) return;
var show = !!st.show && !pcltFgDismiss;
if (!show) { if (b.classList.contains('show')) b.classList.remove('show'); if (b.innerHTML) b.innerHTML = ''; pcltFgSig = ''; return; }
var sig = [st.sendN, st.waitN, pcltFgBusy || '', pcltFgMsg].join('|');
if (sig === pcltFgSig && b.classList.contains('show')) return;
pcltFgSig = sig;
var title = '', sub = '';
if (st.sendN > 0 && st.waitN > 0) {
title = '今日好友礼物';
sub = '可送给 <b>' + st.sendN + '</b> 位好友，另有 <b>' + st.waitN + '</b> 份待领取';
} else if (st.sendN > 0) {
title = '今日好友礼物还没送';
sub = '可送给 <b>' + st.sendN + '</b> 位好友，明天送达';
} else {
title = '有 ' + st.waitN + ' 份好友礼物待领取';
sub = '收下礼物，领取道具并提升好友度';
}
var btns = '';
if (st.sendN > 0) btns += '<button type="button" class="fg-b-btn" data-fg-act="send"' + (pcltFgBusy ? ' disabled' : '') + '>' + (pcltFgBusy === 'send' ? '发送中…' : '送礼') + '</button>';
if (st.waitN > 0) btns += '<button type="button" class="fg-b-btn fg-b-open" data-fg-act="open"' + (pcltFgBusy ? ' disabled' : '') + '>' + (pcltFgBusy === 'open' ? '收取中…' : '收礼') + '</button>';
if (!pcltFgBusy) btns += '<button type="button" class="fg-b-mute" data-fg-act="mute">今日不再提醒</button>';
var h = '<div class="fg-b-item"><span class="fg-b-ico"><img src="assets/items/heart-mail.png" alt=""></span><div class="fg-b-main"><div class="fg-b-title">' + title + '</div><div class="fg-b-sub">' + sub + '</div><div class="fg-b-actions">' + btns + '</div></div></div>';
if (pcltFgMsg) h += '<div class="fg-b-msg">' + pcltFgEsc(pcltFgMsg) + '</div>';
h += '<button type="button" class="fg-b-close" data-fg-act="close" aria-label="稍后" title="稍后">×</button>';
b.innerHTML = h;
b.classList.add('show');
b.querySelectorAll('[data-fg-act]').forEach(function (btn) {
btn.onclick = function () {
var a = btn.getAttribute('data-fg-act');
if (a === 'close') { pcltFgDismiss = true; pcltFgSync(); return; }
if (a === 'mute') { try { localStorage.setItem(PCLT_FG_MUTE_KEY, pcltFgParisDate()); } catch (e) { } pcltFgMsg = ''; pcltFgSig = ''; pcltFgSync(); return; }
if (pcltFgBusy) return;
if (a === 'send' || a === 'open') pcltFgAct(a);
};
});
} catch (e) { }
}
async function pcltFgAct(act) {
if (pcltFgBusy) return;
var api = pcltFgApi(), F = api && api.FriendGifts;
if (!F) return;
if ((act === 'send' && typeof F.send !== 'function') || (act === 'open' && typeof F.openAll !== 'function')) return;
pcltFgBusy = act; pcltFgMsg = ''; pcltFgSig = ''; pcltFgSync();
var err = '';
try {
if (act === 'send') {
try { var r1 = await F.send(); if (!(r1 && !r1.error && r1.data && r1.data.ok)) err = '送礼失败，请稍后重试'; } catch (e) { err = '送礼失败，请稍后重试'; }
} else {
try { var r2 = await F.openAll(); if (r2 && (r2.error || (r2.data && r2.data.ok === false))) err = '收礼失败，请稍后重试'; else if (r2 && r2.data && Array.isArray(r2.data.opened) && !r2.data.opened.length) err = '暂无可领取的礼物'; } catch (e) { err = '收礼失败，请稍后重试'; }
}
} finally { pcltFgBusy = ''; pcltFgMsg = err; pcltFgSig = ''; pcltFgSync(); }
}
function setPcltFgRemind(on) {
pcltFgRemind = !!on;
try { localStorage.setItem(PCLT_FG_REMIND_KEY, pcltFgRemind ? '1' : '0'); } catch (e) { }
pcltFgDismiss = false; pcltFgMsg = ''; pcltFgSig = ''; pcltFgSync();
}
function mount() {
var __pcltExisting=document.getElementById('pclt-mg');if(__pcltExisting)return;
try{window.__pcltMountDone=1;}catch(e){}
var style = document.createElement('style');
style.textContent = CSS + PCLT_FG_CSS + "#pclt-mg .pclt-main-frame{flex:1;min-height:0;display:flex;flex-direction:column;margin:8px 9px 7px;border:1px solid rgba(86,134,177,.36);border-radius:11px;background:linear-gradient(180deg,rgba(27,46,68,.72),rgba(18,33,51,.66));overflow:hidden}" + "#pclt-mg .pclt-main-frame>#pclt-mg-candy,#pclt-mg .pclt-main-frame>#pclt-mg-bloc{padding:0 10px 8px;box-sizing:border-box} #pclt-mg.lc-mode .lc-cats{gap:10px;padding:7px 8px 7px 10px;margin:8px 0 9px;border:1px solid rgba(107,155,199,.32);border-radius:10px;background:rgba(15,30,47,.8);box-shadow:none} #pclt-mg.lc-mode .lc-cats label{display:inline-flex;align-items:center;gap:6px;padding:0 2px;font-size:12px;font-weight:700;color:#9fd0ff} #pclt-mg.lc-mode .lc-cats label:before{content:\"\";display:inline-block;width:6px;height:6px;border-radius:50%;background:#5bb4ea;box-shadow:0 0 0 2px rgba(91,180,234,.16)} #pclt-mg.lc-mode .lc-region{height:38px;font-size:13px;font-weight:700;border-radius:9px;padding:0 34px 0 12px;border:1px solid rgba(107,155,199,.4);background-color:rgba(15,31,49,.85);background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238ed2ff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 11px center;background-size:14px 14px;color:#eaf3fd;appearance:none;-webkit-appearance:none;-moz-appearance:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)} #pclt-mg.lc-mode .lc-region:hover{border-color:#5a9ad1;background-color:rgba(22,45,68,.92)} #pclt-mg.lc-mode .lc-region:focus{border-color:#70b2ff;box-shadow:0 0 0 2px rgba(47,111,228,.25)}" + "@media (max-width:900px){#pclt-mg:not(.lc-mode){left:8px!important;right:8px!important;top:auto!important;bottom:8px!important;width:auto!important;max-width:none!important;height:min(92vh,820px);height:min(92dvh,820px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);background:#12161e;border-radius:18px;box-shadow:0 18px 48px rgba(0,0,0,.58)}#pclt-mg:not(.lc-mode) .hd{padding:12px 15px 8px}#pclt-mg:not(.lc-mode) .hd b{font-size:14px}#pclt-mg:not(.lc-mode) .gbar{padding:8px 13px 0;gap:6px}#pclt-mg:not(.lc-mode) .m-group{padding:7px 15px;font-size:14px}#pclt-mg:not(.lc-mode) .bar{gap:6px;padding:8px 13px 9px}#pclt-mg:not(.lc-mode) .bar .m-tab{padding:7px 10px;font-size:13px;border-radius:8px}#pclt-mg:not(.lc-mode) .mg-list{overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#45576f transparent}#pclt-mg:not(.lc-mode) .mg-list::-webkit-scrollbar{width:4px}#pclt-mg:not(.lc-mode) .mg-list::-webkit-scrollbar-thumb{background:#45576f;border-radius:4px}#pclt-mg:not(.lc-mode) .mg-list::-webkit-scrollbar-track{background:transparent}#pclt-mg:not(.lc-mode) .mg-foot{padding:10px 15px 20px;font-size:12px;line-height:1.55;background:#101622;flex:0 0 auto}#pclt-mg:not(.lc-mode) .st{padding:0 15px 14px!important;font-size:12px!important;background:#101622}#pclt-mg:not(.lc-mode) .raid-host,#pclt-mg:not(.lc-mode) .candy-host,#pclt-mg:not(.lc-mode) .bloc-host{-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#45576f transparent}#pclt-mg:not(.lc-mode) .pclt-main-frame>.mg-cat-title{font-size:16px;margin-top:11px}#pclt-mg:not(.lc-mode) .pclt-main-frame>.mg-cat-title:before{height:16px}#pclt-mg.lc-mode .lc-cats{gap:10px;padding:9px 10px 9px 12px;margin:9px 0 10px;border-radius:11px}#pclt-mg.lc-mode .lc-cats label{font-size:14px}#pclt-mg.lc-mode .lc-region{height:50px;font-size:15px;border-radius:11px;padding:0 36px 0 13px;background-size:15px 15px;background-position:right 12px center}}" + "@media (max-width:900px){#pclt-mg-tab{touch-action:none!important;width:48px!important;height:48px!important;border-radius:10px!important}#pclt-mg-tab img{width:36px!important;height:36px!important}}" + "@media (max-width:900px){#pclt-mg .stg-drag-row{align-items:center;justify-content:space-between;gap:10px;margin-top:0;padding:0;border:0;border-radius:0;background:transparent}#pclt-mg .stg-drag-copy{min-width:0;flex:1}#pclt-mg .stg-drag-copy .stg-name{display:block;color:#e2eefb;font-size:13.5px;line-height:1.45;font-weight:750}#pclt-mg .stg-drag-copy small{display:block;margin-top:5px;color:#8fa9c2;font-size:11px;line-height:1.65;white-space:normal}#pclt-mg .stg-drag-toggle{position:relative;flex:none;margin-left:auto;width:46px;height:26px;padding:0;box-sizing:border-box;border:1px solid #3b5873;border-radius:999px;background:#1a2b3d;box-shadow:inset 0 2px 4px rgba(0,0,0,.22);cursor:pointer;vertical-align:middle;transition:background .15s,border-color .15s}#pclt-mg .stg-drag-toggle .stg-drag-knob{position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:#8ca5be;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .15s,background .15s}#pclt-mg .stg-drag-toggle.on{background:#1f5fbd;border-color:#6eb3ff}#pclt-mg .stg-drag-toggle.on .stg-drag-knob{transform:translateX(20px);background:#fff}#pclt-mg .stg-drag-toggle:focus-visible{outline:2px solid #82c5ff;outline-offset:2px}#pclt-mg .stg-drag-toggle.on:focus-visible{outline-color:#9bd5ff}#pclt-mg .stg{display:flex;flex-direction:column;gap:10px}#pclt-mg .stg>.stg-row{margin-top:0;margin-bottom:0;min-height:34px}#pclt-mg .stg>.stg-parallel-note{margin:-6px 0 0}#pclt-mg .stg-switch{flex:none;margin-left:auto;width:46px;height:26px;min-width:46px;min-height:26px;padding:0;box-sizing:border-box;border-radius:999px;vertical-align:middle}#pclt-mg .stg-switch .stg-switch-knob{left:2px;top:2px;width:20px;height:20px}#pclt-mg .stg-switch.on .stg-switch-knob{transform:translateX(20px)}}" + "@media (max-width:900px){html.pclt-theme-light #pclt-mg{will-change:filter;backface-visibility:hidden;transform:translateZ(0)}html.pclt-theme-light #pclt-mg .m-tab,html.pclt-theme-light #pclt-mg .m-group,html.pclt-theme-light #pclt-mg .stg-opt{transition:none!important}#pclt-mg .mg-list{overflow-x:hidden!important}}@media (max-width:380px){#pclt-mg .hd{flex-wrap:nowrap;gap:1px}#pclt-mg .hd b{flex:0 0 auto;overflow:visible;text-overflow:clip}#pclt-mg .hd .hd-qq{flex:0 1 auto;order:2;min-width:0;margin-left:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;line-height:1.35}#pclt-mg .hd .hdr-r{order:3;margin-left:auto;margin-right:2px}#pclt-mg .hd .m-close{order:4}#pclt-mg .ng-parent .ng-rroster{grid-template-columns:1fr}}" + "@media (max-width:900px){#pclt-mg .stg-drag-row{align-items:center}#pclt-mg .stg-drag-copy .stg-name.stg-drag-label{display:inline-flex;align-items:center;gap:3px;color:#aebed3;font-size:12px;line-height:1.45;font-weight:650;white-space:nowrap}#pclt-mg .stg-drag-help{margin-left:1px;vertical-align:0;cursor:help}}" + "#pclt-mg .ng-parent .ng-rroster{grid-template-columns:1fr}" + "#pclt-mg .ng-peers .ng-peer>small{font-size:11.5px;line-height:19px;min-height:19px}#pclt-mg .ng-peers .ng-peer small.ng-peer-label{font-size:11.5px;line-height:19px;min-height:19px}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot{border-color:rgba(108,153,196,.28);background:rgba(55,91,128,.2);color:#dcebf9}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rno{color:#e9f5ff}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto{border-color:rgba(159,134,231,.5);background:rgba(100,73,165,.23);color:#ddceff}html.pclt-theme-light #pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny{color:#ffe299}html.pclt-theme-light #pclt-mg .ng-hero.gold .ng-slot-out{color:#d9f2ff;background:rgba(66,146,209,.24);border-color:rgba(116,196,250,.55)}";
try { (document.head || document.documentElement || document.body).appendChild(style); } catch (e) { }
(function(){try{var ps=document.createElement('style');ps.id='pclt-raid-sim65-css';ps.textContent='#pclt-mg #pclt-mg-raid #pcra .sp-runrow{grid-column:1/-1;display:flex;align-items:center;gap:6px;margin:3px 0 2px;min-width:0}#pclt-mg #pclt-mg-raid #pcra .sp-runrow label{flex:none;margin:0;color:#93aec8;font-size:10.5px;line-height:1.4;font-weight:700;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .sp-run-num{flex:none;width:56px;height:26px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #3b5b7f;border-radius:6px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));color:#edf6ff;font:700 12px/1.3 system-ui,"Microsoft YaHei",sans-serif;color-scheme:dark;appearance:textfield;-webkit-appearance:none;-moz-appearance:textfield}#pclt-mg #pclt-mg-raid #pcra .sp-run-num:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)}#pclt-mg #pclt-mg-raid #pcra .sp-run-num::-webkit-inner-spin-button,#pclt-mg #pclt-mg-raid #pcra .sp-run-num::-webkit-outer-spin-button{-webkit-appearance:none;display:none;margin:0}#pclt-mg #pclt-mg-raid #pcra .sp-run-unit{min-width:0;color:#89a8bf;font-size:10.5px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-runrow label{color:#587089!important}html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-run-num{background:#ffffff!important;color:#1f3347!important;border-color:#b9cbde!important;color-scheme:light!important;appearance:textfield!important;-webkit-appearance:textfield!important;-moz-appearance:textfield!important;background-image:none!important}html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-run-unit{color:#70869b!important}';(document.head||document.documentElement||document.body).appendChild(ps);}catch(e){}})();

tabBtn = document.createElement('button');
tabBtn.id = 'pclt-mg-tab';
tabBtn.innerHTML = '<img alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAwFBMVEWlkllnZF1gYWiYaU/XWmyclpdkYVf069nr0G8hHhyjiD3u2pYLE2JlWTf//wB/fyo6O0JDOjSqqlXhqLJxaVI0NjmHdl7acoMONqo/KhV/FRX///8xZc3Hrmu8vsWXil0yMzI/RmjAnz8AM8yonKCwdoI/RTmFfVe/f3//AP9tkf9ynJZaeOFaZoJFQSxYVD9BP0Dyy1QAAAD601bJp0c4ODdIR0j52HO1mUdMRTTXVmfatk2Ldzv/5YvhvFDMt255COzMAAAAQHRSTlPv+Rn0/vpq+////v4O+gED//4D/pagq/8OBAIBD/7/r1kq/wV8/Cx4BAEOMREtt23//gD+/v3+/v7+/v7//f/70LJviQAAAgdJREFUeNp1k4lyozAQREcICTDGseMzuzn3vnfRAbLB+P//Ki0BG6eSTJWqKPWjZzQjkbpSkuVJnqY0mbiNulQhIqxpdC8lAVjTMckds9bui2gWRVHQHzbEGBOkLtSf9JgL5gFr12pwwF8pEwLATLH0xASrAmB/TOGwixgdaxLY9Q6rpoCZBzJbEN2cTsT4qU4SUVUBkGSrfVWhAmyndV2nXKDuhNsAIF9hF2IZx5wf67QsSz1B8iTXbs4CcKXuF8skOYAwuvRAy0RS46OYV//IH+nn52UCh0PcA6U/X+c/WmsBfFOf4sM2PhxiHmTdOVbNCWxjjAHwTgnYQ4+pz9DcoLi90eaDKXUANl7ebnsDHwWIRWs6rQGguYzHiCddO5wbjZ841xKmc5dyxFBgT7SZ7wF6t6ZLJdEa7Gm//kMtHObVXiqaTdH10bkINn51ri1aQ78VeYNBN8lt5vTo5cM8KPIGwVqX2a3I9vq8FPqo6AsdB7zMEM+AEheMZD4AmFGWLSbnupHqgghj6/OiyNadyWVDkYqI8vop5zP/xnBcFjrV5evRGCcxBkrfADoMcjpTbwLQfYnq1RTjTYj88yCqX0vvg6Zq9gLw5+hMH/RLvX/p4PBAB4BfB0CmegzokN0IIMV3ANMVdWHAODdxxmnUjeuLxCuXX++Ir1Z/ZbS7VjtJvd70wCOxlpuHrWssoAAAAABJRU5ErkJggg==">';
document.body.appendChild(tabBtn);
tabBtn.style.display = 'block';
try {
var savedPos = JSON.parse(localStorage.getItem('pclt-mg-tab-pos') || 'null');
if (savedPos && typeof savedPos.x === 'number' && typeof savedPos.y === 'number') {
var vw = Math.max(0, window.innerWidth || 0);
var vh = Math.max(0, window.innerHeight || 0);
var px = Number(savedPos.x), py = Number(savedPos.y);
if (isFinite(px) && isFinite(py)) {
var cx = Math.max(0, Math.min(Math.max(0, vw - (window.matchMedia && window.matchMedia('(max-width:900px)').matches ? (tabBtn.offsetWidth || 48) : 44)), px));
var cy = Math.max(0, Math.min(Math.max(0, vh - (window.matchMedia && window.matchMedia('(max-width:900px)').matches ? (tabBtn.offsetHeight || 48) : 44)), py));
tabBtn.style.left = cx + 'px';
tabBtn.style.top = cy + 'px';
tabBtn.style.right = 'auto';
if (cx !== px || cy !== py) {
try { localStorage.setItem('pclt-mg-tab-pos', JSON.stringify({ x: cx, y: cy })); } catch (e) { }
}
}
}
} catch (e) { }
var tabDrag = null, tabMoved = false;
tabBtn.addEventListener('pointerdown', function (e) {
var r = tabBtn.getBoundingClientRect();
tabDrag = { x: e.clientX - r.left, y: e.clientY - r.top, sx: e.clientX, sy: e.clientY };
tabMoved = false;
try { tabBtn.setPointerCapture(e.pointerId); } catch (err) { }
e.preventDefault();
});
window.addEventListener('pointermove', function (e) {
if (!tabDrag) return;
var _tdMobile = !!(window.matchMedia && window.matchMedia('(max-width:900px)').matches);
if (_tdMobile) { if (Math.abs(e.clientX - tabDrag.sx) > 5 || Math.abs(e.clientY - tabDrag.sy) > 5) tabMoved = true; if (!tabMoved) return; } else { if (Math.abs(e.clientX - tabDrag.sx) > 3 || Math.abs(e.clientY - tabDrag.sy) > 3) tabMoved = true; }
var _tw = _tdMobile ? (tabBtn.offsetWidth || 48) : 44, _th = _tdMobile ? (tabBtn.offsetHeight || 48) : 44;
var nx = Math.max(0, Math.min(window.innerWidth - _tw, e.clientX - tabDrag.x));
var ny = Math.max(0, Math.min(window.innerHeight - _th, e.clientY - tabDrag.y));
tabBtn.style.left = nx + 'px';
tabBtn.style.top = ny + 'px';
tabBtn.style.right = 'auto';
});
window.addEventListener('pointerup', function () {
if (!tabDrag) return;
if (tabMoved) {
try {
localStorage.setItem('pclt-mg-tab-pos', JSON.stringify({
x: parseInt(tabBtn.style.left, 10) || 0,
y: parseInt(tabBtn.style.top, 10) || 0
}));
} catch (e) { }
}
tabDrag = null;
});
tabBtn.addEventListener('click', function (e) {
if (tabMoved) { e.preventDefault(); e.stopPropagation(); tabMoved = false; }
}, true);
box = document.createElement('div');
box.id = 'pclt-mg';
box.innerHTML =
'<div class="hd"><b>电电的龙</b><span class="hdr-r"><span class="chg-link" role="button">更新说明</span><button class="m-refresh" type="button" title="刷新" aria-label="刷新"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button><span class="ver">v' + VERSION + '</span></span><button type="button" class="m-close" aria-label="关闭" title="关闭">×</button><span class="hd-qq">QQ群：1130421881</span></div>' +
'<div id="pclt-fg-banner" class="fg-b" role="region" aria-label="好友礼物提醒"></div>' +
'<div class="upd-bar" id="pclt-mg-updbar" style="display:none"><a class="upd-link" id="pclt-mg-upd" target="_blank" rel="noopener"></a></div>' +
'<div class="gbar"><button class="m-group on" data-group="predict">预测</button><button class="m-group" data-group="team">配队</button><button class="m-group" data-group="other">其他</button></div>' +
'<div class="bar"><button class="m-tab" data-group="predict" data-tab="mega"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAMAAAAolt3jAAAAYFBMVEUgICAAAABKvf9KhP9KY62M7/86QkKlnKX///+1zv9Kpf9ChJwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADblRbIAAAAIHRSTlP/AP////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAPUuGdUAAABcSURBVHjaTc+BCoAwCATQS7256v//t9OxShj4FOSGowqq1TRGePRAD5an+2VWfWnO7Y+yAA0zIbq6pirazXu7SLNRFok6tfbh67LWtY8gOgY1UDBihyTHG/L/hQe87QGxp0qOGQAAAABJRU5ErkJggg==" alt="">Mega 石</button><button class="m-tab" data-group="other" data-tab="loop"><svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 12a8.2 8.2 0 0 1-14 5.8M3.8 12a8.2 8.2 0 0 1 14-5.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M20.5 4.6v5h-5M3.5 19.4v-5h5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>循环章节</button><button class="m-tab" data-group="other" data-tab="tools"><svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>每日总览</button><button class="m-tab" data-group="other" data-tab="dup"><svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/><path d="M19 2l.8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8z"/></svg>重复异色</button><button class="m-tab" data-group="other" data-tab="sell"><img class="m-ico pclt-sell-ico" alt="" aria-hidden="true">一键出售</button><button class="m-tab" data-group="other" data-tab="settings"><svg class="m-ico m-ico-gear" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>设置</button><button class="m-tab" data-group="predict" data-tab="under"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAWCAMAAAAYXScKAAAAYFBMVEUAAAAxMTFKSkqUvcXe7/f///+1xc5rhITOvWuthGNzYzqtnEL35rXOYzE6c8UAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACk235/AAAAIHRSTlMA//////////////////8AAAAAAAAAAAAAAAAAAAAAAFkoFncAAAC0SURBVHjabdBRcgMhDANQpLUxCyX3P25lSMmkiT7feL3CpawA5TO4/ZPRvqiQhi8ofWXvFEp/nmkjGdeKoWWEbQ8rFPNWGtlxVidjjH968+ID0j7GUUbmgbsBf8rLzLxWsTY9X48q82ReoTq7Q5gvNU0fRk3cqvKxNEertApr4GgNMmoaicji2arTvXcdg3NqhUnBOeDO0eecmqUtDT1Rk2tWFfYp8xPPCvrZecE+2dvBSym/GD4F/RxxmCEAAAAASUVORK5CYII=" alt="">地下探险</button><button class="m-tab" data-group="predict" data-tab="shiny"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAWCAMAAAAVQ1dNAAAAYFBMVEUAAAAgICBSe+Y5zfac9vZanPb//9Wc/2opc5QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUgnykAAAAIHRSTlMA//////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAORL9MUAAAB7SURBVHjabdFJFsMwCANQxGTf/8QFZyjQapHFf7JDCNEbZKgFHA9ueuhotX8Y4WGX8zCcKzoJsthNAV+jpoLVDNtVNtog4h4oX4xzqq4ZQekl117ilryvviGGkHLutGKImK9uknNveGswM2bD/b3P3ths7idkEP38GPoAKE8Bko/qndkAAAAASUVORK5CYII=" alt="">野生闪光</button><button class="m-tab" data-group="predict" data-tab="nursery"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAMAAAARSr4IAAAAYFBMVEUAAAD/7rQgICDFrHNzxYtBnFq95r3mzZSLrHP///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACJ4QJZAAAAIHRSTlMA////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAJ+CjskAAABfSURBVHjaTc9ZEsAgCANQA3Hp/S/cAMVpPhyfiMsYEVPGjQHPc21cIqxFAlgs21IVYFGNGZabtdv8m2vYJjJa2TwzHXJxKlly92gOb+HMPFlSQZp1sXuxX5kLvz/dD77eqAH7vxxEmQAAAABJRU5ErkJggg==" alt="">培育屋</button><button class="m-tab" data-group="predict" data-tab="taste"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAMAAAAMCGV4AAAAYFBMVEUAAAAgICD/s+GMw/+4QTi4ly05lk3yg8eN4Z/yVkryyDxKm/I4dbhLx2aMMisrczuMdCMrWoz///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKR5C5AAAAIHRSTlMA////////////////////////AAAAAAAAAAAAAAAAAG84GDUAAABnSURBVHjaVc/bEoAgCEVRUUvU6Pb/Hxvn5NjEC7P2E4TAEZHwjYiqzkJpSomFul0pxuhFzHQo5gz33odoZymFWhbYVeoO0VCtO7SusKu2E6Kh1k5o2wQHOO2gZBxodky95fo95GXsB61gA8laS1zKAAAAAElFTkSuQmCC" alt="">方块糖果</button><button class="m-tab" data-group="predict" data-tab="trade"><img class="m-ico" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiIgc2hhcGUtcmVuZGVyaW5nPSJjcmlzcEVkZ2VzIj48IS0tIHRoZSBMaW5rIENhYmxlICgxMy8xMiwgSnVsaWVuIMKrIE91aSwgRjMyIMK7KTogdGhlIHRyYWRlIGFuaW1hdGlvbidzIGNvcmQgYW5kIHBsdWdzIChqcy9saW5rLWZ4LmpzIENPUkQgLyBMSU5LKSwgMzIgcHggbGlrZSB0aGUgaXRlbSBzcHJpdGVzOyB0b29scy9wcmV2aWV3LXRyYWRlLWljb24uaHRtbCAtLT48cmVjdCB4PSI3IiB5PSI1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iOSIgeT0iNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjExIiB5PSI1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjUiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIyMiIgeT0iNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjI0IiB5PSI1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjciIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNkNGY0ZmYiLz48cmVjdCB4PSI4IiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iOSIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2Q0ZjRmZiIvPjxyZWN0IHg9IjEwIiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTEiIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNkNGY0ZmYiLz48cmVjdCB4PSIxMiIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNkNGY0ZmYiLz48cmVjdCB4PSIyMSIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjIyIiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjZDRmNGZmIi8+PHJlY3QgeD0iMjMiIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIyNCIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2Q0ZjRmZiIvPjxyZWN0IHg9IjI1IiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjciIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM4ZmRjZmYiLz48cmVjdCB4PSI4IiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iOSIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzhmZGNmZiIvPjxyZWN0IHg9IjEwIiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTEiIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM4ZmRjZmYiLz48cmVjdCB4PSIxMiIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM4ZmRjZmYiLz48cmVjdCB4PSIyMSIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjIyIiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGZkY2ZmIi8+PHJlY3QgeD0iMjMiIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIyNCIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzhmZGNmZiIvPjxyZWN0IHg9IjI1IiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNSIgeT0iOCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjYiIHk9IjgiIHdpZHRoPSI2IiBoZWlnaHQ9IjEiIGZpbGw9IiNmZmZmZmYiLz48cmVjdCB4PSIxMiIgeT0iOCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjEzIiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTgiIHk9IjgiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIxOSIgeT0iOCIgd2lkdGg9IjYiIGhlaWdodD0iMSIgZmlsbD0iI2ZmZmZmZiIvPjxyZWN0IHg9IjI1IiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjYiIHk9IjgiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI1IiB5PSI5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iOSIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjgiIHk9IjkiIHdpZHRoPSI0IiBoZWlnaHQ9IjEiIGZpbGw9IiM4ZjliYmEiLz48cmVjdCB4PSIxMiIgeT0iOSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjEzIiB5PSI5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTgiIHk9IjkiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIxOSIgeT0iOSIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjIxIiB5PSI5IiB3aWR0aD0iNCIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjUiIHk9IjkiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM1ZDY3ODgiLz48cmVjdCB4PSIyNiIgeT0iOSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjUiIHk9IjEwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTAiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSI4IiB5PSIxMCIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjEyIiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjEzIiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE4IiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSIxMCIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjIxIiB5PSIxMCIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjI1IiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjI2IiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjUiIHk9IjExIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTEiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSI4IiB5PSIxMSIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjEyIiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjEzIiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE4IiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSIxMSIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjIxIiB5PSIxMSIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjI1IiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjI2IiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjUiIHk9IjEyIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTIiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSI4IiB5PSIxMiIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjEyIiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjEzIiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE4IiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSIxMiIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjIxIiB5PSIxMiIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjI1IiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjI2IiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjUiIHk9IjEzIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTMiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSI4IiB5PSIxMyIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjEyIiB5PSIxMyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjEzIiB5PSIxMyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE4IiB5PSIxMyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjE5IiB5PSIxMyIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjIxIiB5PSIxMyIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjI1IiB5PSIxMyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjI2IiB5PSIxMyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjUiIHk9IjE0IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTQiIHdpZHRoPSI3IiBoZWlnaHQ9IjEiIGZpbGw9IiM1ZDY3ODgiLz48cmVjdCB4PSIxMyIgeT0iMTQiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIxOCIgeT0iMTQiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSIxOSIgeT0iMTQiIHdpZHRoPSI3IiBoZWlnaHQ9IjEiIGZpbGw9IiM1ZDY3ODgiLz48cmVjdCB4PSIyNiIgeT0iMTQiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI1IiB5PSIxNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjYiIHk9IjE1IiB3aWR0aD0iNyIgaGVpZ2h0PSIxIiBmaWxsPSIjMzgzZjVjIi8+PHJlY3QgeD0iMTMiIHk9IjE1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTgiIHk9IjE1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTkiIHk9IjE1IiB3aWR0aD0iNyIgaGVpZ2h0PSIxIiBmaWxsPSIjMzgzZjVjIi8+PHJlY3QgeD0iMjYiIHk9IjE1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNiIgeT0iMTYiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIxNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjE2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjE2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjE2IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMTkiIHk9IjE2IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjE2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjE2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjE2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjE2IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMTciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIxNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjE3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMTgiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIxOCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjE4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMTkiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIxOSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjE5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMjAiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIyMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjIwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMjEiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIyMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjAiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iMjEiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMjIiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMjMiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYzlkMmU2Ii8+PHJlY3QgeD0iMjQiIHk9IjIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iNyIgeT0iMjIiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIyMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjkiIHk9IjIyIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjOGY5YmJhIi8+PHJlY3QgeD0iMTAiIHk9IjIyIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNWQ2Nzg4Ii8+PHJlY3QgeD0iMTEiIHk9IjIyIiB3aWR0aD0iMTAiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjIxIiB5PSIyMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjIyIiB5PSIyMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzhmOWJiYSIvPjxyZWN0IHg9IjIzIiB5PSIyMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2M5ZDJlNiIvPjxyZWN0IHg9IjI0IiB5PSIyMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjciIHk9IjIzIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMWExZDJlIi8+PHJlY3QgeD0iOCIgeT0iMjMiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSI5IiB5PSIyMyIgd2lkdGg9IjE0IiBoZWlnaHQ9IjEiIGZpbGw9IiM4ZjliYmEiLz48cmVjdCB4PSIyMyIgeT0iMjMiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjOWQyZTYiLz48cmVjdCB4PSIyNCIgeT0iMjMiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxYTFkMmUiLz48cmVjdCB4PSI4IiB5PSIyNCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjkiIHk9IjI0IiB3aWR0aD0iMTQiIGhlaWdodD0iMSIgZmlsbD0iIzVkNjc4OCIvPjxyZWN0IHg9IjIzIiB5PSIyNCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjxyZWN0IHg9IjkiIHk9IjI1IiB3aWR0aD0iMTQiIGhlaWdodD0iMSIgZmlsbD0iIzFhMWQyZSIvPjwvc3ZnPgo=">交换预演</button><button class="m-tab" data-group="team" data-tab="super"><img class="m-ico m-ico-art m-ico-user" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAA1CAMAAAAjxtjyAAAAwFBMVEWjYF3q3a1kWmVaKTHcoIshGyLSWmKKLzunnoofISD48M+kjXbYi3ZbKTFwGh4qHiAsIyZXV1f/eXlOLTF0S0tuOEKiXFf/////AAC4uHFNQjxkREPbfoD//wCUXFGvPz/KxpX/v3/BQT//AP+9waCwtoe/v7+/mXWnn3uQQT///6qOL0B5h2VGQD1/fz9rOUJVAFUAAAA9N0IoJS3LQln8+9DIO1U3MzyxOU1YUmdMRlXSaG6SNENEO0bZg4LQeHUIfTdIAAAAQHRSTlP5/v72/vb+/P4a/vz+pQNVmQMCXpr2DgEBA/9n/QGuBqsE/wH/ogSheP8D/2+mBJoDAP7+/v7+/v7//v7+/v7+ID1AEgAABQZJREFUeNqVlomaojoQhSsLm2Brjzr7cvd9gwSIEOD932pOBVSc23Nnbn2tLZo/dWpJAZVftufl9k35MtuV5cPtS/oi9oJXYdmBspfl/wHLrNzRdCiP+lDuH78WfMYqy62NqSRNB5eV/3ytR6KsJGtp72JK4i22+hrwsdxN+vSHiJvYOxv7xmXf/xc4J+8xe/jwcBz1lNe6sS6x/Noix/8Cs4dnL5ZMfvtq+UR61CRE39jEWbzcrnz8BLwlLMvC++5w2G4BBtJaq/BKbJI9v4HvXr36Df8OxyPN9v7nHyVR3/c0sr0lcRHrIfZhBh8WUSjWqPVYiGBQyK7YYTGOPbHY3yHWX8TOUp//8k3Oa8YprdlE/nacppHo7RRcxi5HZkOYCmK5JJQdKReiFlpPMFFv+IJiNkV9HPf4tofGXNjGKghWs1gEpOFB8BrbEDita9EE855s0yAl/OZybZu5JhCLphAbcHXe8K8AwYlaQ5JzuBSioIDCHC2k9x5pZx8Qp8Ov7FFjJwYTWF5zmi5ow6T3nCCVPSPmLqDL63qzQZzUWM8+mMOfvZA5+8NvbguPczochLolpXjlrAnrJw2yFrFdSHKWXNOT2xKJeTVnacMOw+VGUIMoEbiGglr4xWdPtoccsp6aPCzd1AIiU5IyZVYIOQzDCQkqag6asBq7xH1eNDgj6aQAijSXKW+bnzt5lpXENX+CDY4TvRGxFpyiGD2oGzRP2itSvEh2MpW8VnZD1+GaKQk7caIZhFpgAAvuOt1vSYYVQxfWYYcKlLxZE0PLpoh1EZq+7/PeeadjgGzn1lRdMJCD7LrFIcBAiiKG2jy4JLQsg12HLAxVm0rTtlVbVSat8XHZR3FNuCBcbBFcUuxcAZCXG9Omm7Tr2o6DrdPzuWvDNsaFTp1msuhnskkIoBqqDuejrlOOFg0n0jmhiVIqcPiLg79wZGJU31H8N3nkghu9FhzXWcq5EOehWRrN8kGBXCEm9hdIT0dyA2qQcslzGVISMIkSLociIQwGGb2WOZor7lGUiTy9p+bE1QtneWYW6xwfNKdM+8OG45iMUiZSJ8DxxHPJ+jn3CDPtVlZ5i8ZXrUlDS6KOMYJuTdRGGGnjBTyjY3JBFQzZ5DfjEaMzg5F5ijiKoogT5VV2aHGKszfHAKKWWGwG+doEyrAp66w3fCG5FMUUk/IYN1n5IYxH6yumqtlZy6Tht3YBK/NasFJ2mHh1mdl/UaOqJwx6FU+odqhMm+c5HGKaQOrl1lGSMkP1pHHXuGhgAYYg1FLweL3NmaexaphB0yFKNfHsSO7Bz3BVG/G4gje0sBna5Dul/B3YfgY00QnNFRn47KpKJb+mp4TBywMEyXZ4UmgUKT0CZBtaFcmNxKRV1ycWejrIFq7UuIARXyhJALc3UKuWD/LSMRcuOJr0ZC4G0nwC8lE2K8MUMVLCVUQrEGSkvF+BE1pdmZWvLqXoAo5rUEVbtS2zC4jbky5UmDaz1kHIKFrWkrkjsyy7Pf/gCCN76/Yx0T7bmyUrKxBi1w9ONe7E47hu2P27slwTK5e72/Mjbgr9WGh5c4nzlt2D0RXcr0DMh37St2oOUfZYvnwCjNQQqVWMPPz6cbpp3ePbn+7BuQ0wdFdaGcRdSMv22jM7bLu/q+y8jaRU7m7lCDMw1te8Yv8o2i1gG6zisY76wv68PrnNoJ3kHRjtuZvaVVtglDAorzF+BAl8tfWxYWwNAAAAAElFTkSuQmCC" alt="">配队模拟</button><button class="m-tab" data-group="team" data-tab="tower"><img class="m-ico m-ico-art" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAA/0lEQVRYhe2VsQ3CMBBFMwal16BkhZSUKWkzglegpGSErECZNbLGoQ/60snYBuGzkZBP+pItJL93tmOGoVevXoXlnJNUmsDnReSyiuzP2yMYM1UlsDhBkEBu23M++WtdCcIJZnT3CITMBQg/jJOMJy9Hv7xIAIxgjmMxk9BwCiAYhyI6JjsRg+OsEc5TIsUCqc4pwDF/1yKAFx1DCh4T4C4whO/m9TuBHPydAN+GYji2UneVEzCH8xKFEuEl1F9DMZwCfNX0bY7thv4KTOAUwEL6eY2JmHeuBbAQ/2ByIqadxyRyInx2zeFaIidSFf6JSBN4TqQpPCbyE3ivXn9Xd9ZwpoXxo/riAAAAAElFTkSuQmCC" alt="">爬塔模拟</button><button class="m-tab" data-group="team" data-tab="candy"><img class="m-ico" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAVCAMAAACeyVWkAAAAYFBMVEUAAAAgICB7lO6cvf9ic9VSYsUpOZzV7v8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADPBrtpAAAAIHRSTlMA/////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO2GcZQAAACFSURBVHjabZFbDgUxCEIHRd3/jgd7c6dtWj5PCPh4nl3AcwrOEyPKLtTLcwuBFF7mSwhgrbRw+0Igi0y0FPy8Ciyatz1isTZ0YZWtAaxBlwHQPQPGSjmoiv6052Qku2nCVKR5BqWYNMW1fkhzWZBZv4m2AzDJwnE+ZRxUWPxyVgSvn9nhCyo2AnrNsPbGAAAAAElFTkSuQmCC" alt="">糖果工厂</button><button class="m-tab" data-group="team" data-tab="bloc"><img class="m-ico m-ico-art" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD4AAABDCAMAAADzo0ZpAAAAYFBMVEUAAAD3573nxq0xWnsAAAAQOUJSjK331r2lc1L///9jQiHOzs5zpb1zc3NzWiHGnFoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5H/QgAAAAIHRSTlMA////////////////////AAAAAAAAAAAAAAAAAAAAAEGSIDkAAAK2SURBVHjatdiLktsgDAXQGK5MsNfZ///bSiAEtvErO1Vn2m7DQUIBnPT1uhMAXt8Hjd4/8etkNI7jE87ZmglEP0ovxdrwpJ/wVCyPz6H6vk+cyP/8jCX8A08yfPyRaPVdz0sXo9rXuMfhJXvJOzhexxMPMdn7QcLRAy6aw5vmeODhXSJe/2w9jnZmy4d9aP0winjEXYev07OVQ9grYJM87bxt+rQVqVsAfB6veFmnh2nxB9mXOsGw56rHNrvN1O1c4UQw7S177mT+ac0Xt2o9c9MeVHhErSV3Pq95idgkr7tZEipPd4L+lNIvcRkc11Oya3KUw5D6oNmROffS0i/yfm13nejsV3sQUflI1G8eNcfWj5sDCD6SYzMB6Ezvjj8o2gGXFvB0LX73dT0/tqayLiJ6B6HBOekA0YnO3Le3IhKUCFo/HerifcWauOBOAzpcX+jvWkf+8NrEpV7nx/6Gu9KNJ7z6/kybp86liWvdlN/Jj0tunnznqsGVtuqpk579FQ967iXwWOf09BdO9Ac+EB35O9r9ifMpOubhv/KQzvBR9XDhht7xtP0g/NSHcv9secxPe7gTH5JG5nKZNpwfN3FGei2EY+w4iXDMxuVpEuOH+Yx8Ne4mCEG1ckllPMb58xkwzx+YDxurq+axMWUTLgtAWrkM+3ww5KXlCZpwJTAz5N+5UJ5E+Vw3W/HNDK4G3DRNQ3rwSiGZ81YNVm/1+0D7DnIhhYf6QAi40tZF6OMdwZ5G/BJOdbuYwpv1unMeVv9SPlxIS5oGdbUr2sbaJ5vp/X5PF1z1ZGPtc9UL78aDTrhgHVvv+Q2ne7w56Y2X7dzlVcvQ9U1hPO1m4Ff+Ptgv8YfJs5/KdtDvzDxH0elDeepcX8t4t+qHzYEyodO3rad18Ol3nNqIr77N633w/X8FYFvhPwp0I4D9wuN7AAAAAElFTkSuQmCC" alt="">宝可方块首领</button></div>' +
'<div class="chg" style="display:none"><div class="chg-h"><span>更新说明</span><button class="chg-x">×</button></div><div class="chg-body">' + esc(CHANGELOG || '').replace('@@DATA_CHECK@@', '<div class="chg-meta" id="pclt-mg-diff">数据校验：等待游戏更新时自动检查</div>') +
'</div></div>' +
'<div class="mg-list"></div>' +
'<div class="mg-foot"></div>' +
'<div class="st" style="padding:0 10px 6px;color:#98a2b3;font-size:12px;min-height:14px"></div>';
document.body.appendChild(box);
try {
var keepAboveEditor = new MutationObserver(function () {
try {
var editor = document.querySelector('#evt-pick.open');
if (!editor || !box) return;
if (box.parentNode !== document.body || editor.parentNode !== document.body) return;
if (typeof box.compareDocumentPosition === 'function' &&
(box.compareDocumentPosition(editor) & 4)) {
document.body.appendChild(box);
var tip = document.getElementById('pclt-mg-tip');
if (tip && tip.style.display === 'block') document.body.appendChild(tip);
}
} catch (e) { }
});
keepAboveEditor.observe(document.body, {
childList: true, subtree: true, attributes: true, attributeFilter: ['class']
});
} catch (e) { }
listEl = box.querySelector('.mg-list');
footEl = box.querySelector('.mg-foot');
statusEl = box.querySelector('.st');
var infoTip = document.getElementById('pclt-mg-tip');
if (!infoTip) {
infoTip = document.createElement('div');
infoTip.id = 'pclt-mg-tip';
document.body.appendChild(infoTip);
}
var infoTipTarget = null, infoTipKey = '';
window.__pcltInfoTipOpen = function () { return !!(infoTip && infoTip.style.display === 'block'); };
function infoTipIdentity(el) { var d=el&&el.dataset||{}; return (d.tip||'')+'|'+(d.cat||'')+'|'+(d.rate||''); }
function hideInfoTip() {
if (!infoTip) return;
infoTip.style.display = 'none';
infoTip.innerHTML = '';
infoTipTarget = null;
infoTipKey = '';
}
function simHelpTipHtml(kind) {
var defs = {
candy: ['糖果工厂说明', [
'按当前宝可梦的等级、等阶、异色状态和口味，调用游戏自身战斗逻辑，从第 1 层开始完整模拟。',
'先筛出最多约 10 支候选队伍（包含当前队伍），每支模拟 2 次；前 3 名再各补测 6 次，最后按平均层数推荐。',
'推荐队伍按出阵顺序排列；“预计最高层数”是多次模拟的平均值，仅供参考，实际结果可能略有浮动。',
'更换宝可梦或调整等级、等阶、口味后，需要重新点击「推荐队伍」。'
]],
bloc: ['宝可方块首领模拟说明', [
'根据今日首领和口味规则，使用当前宝可梦和游戏自身的战斗逻辑，模拟完整挑战。',
'会同时对比三套队伍：当前队伍、游戏内「一键优化」队伍，以及脚本搜索出的推荐队伍。',
'脚本会从当前队伍、游戏内优化队伍和高战力组合出发，自动尝试更换成员和调整出阵顺序，按「到达阶段越高、剩余 HP 越低、伤害越高」选出最优方案。',
'结果中阶段越高、剩余 HP 越低，说明越接近通关；「搜索推荐」是脚本找到的最佳方案，仅供参考。',
'更换宝可梦，或调整等级、等阶、阵容后，需要重新点击「推荐队伍」。'
]],
under: ['地下探险说明', [
'只从当前可上场的宝可梦中选择，排除已出发、在其他探险队或糖果工厂中的宝可梦；可上场的好友租借宝可梦也会进入候选。每队 3 只、最多含 1 只租借宝可梦，并自动遵守同种、同队限制。',
'先按今日地下主题的属性克制和面板做初筛，选出靠前的自有与租借宝可梦，组成若干候选队伍。',
'每支候选队先按所选起始层完整模拟 1 次，按到达层数排序；初筛前 3 名再各进行 20 次正式模拟。',
'最终按稳健评分选队：<b>平均层数 － 0.5 × 波动</b>。这样不仅看平均表现，也会避开大起大落的队伍，评分最高者成为推荐队伍。',
'平均层数、稳健评分、平均掉落、最低 / 最高层数和波动都是多次模拟的统计值，实际探险仍可能浮动，仅供参考。'
]]
};
var d = defs[kind]; if (!d) return '';
var out = '<div class="tip-h">' + d[0] + '</div>';
for (var i = 0; i < d[1].length; i++) out += '<div class="tip-sub">- ' + d[1][i] + '</div>';
return out;
}
function showInfoTip(el) {
if (!infoTip || !el) return;
infoTipTarget = el;
infoTipKey = infoTipIdentity(el);
if (infoTip.parentNode !== document.body || document.body.lastElementChild !== infoTip) {
document.body.appendChild(infoTip);
}
infoTip.innerHTML = el.dataset && el.dataset.tip === 'nursery-slot-help' ? '<div class="tip-h">关于下一颗蛋闪和未来可闪蛋号中显示的X号位：</div><div class="tip-sub">X号位指的是培育屋中的寄放位置顺序，PC端为从上到下，手机端为从左到右，或者可以看左侧寄养屋亲代显示的序号，X号位不是指蛋的位置。</div><div class="tip-sub">PC端可以拖动宝可梦来交换寄放位置顺序，手机端可通过取回宝可梦再寄放宝可梦的方式交换寄放位置顺序。</div><div class="tip-sub">百变怪固定为一号位。</div><div class="tip-sub">例如：插件提示④号位出蛋闪，则需要将你想要蛋闪的亲代宝可梦放在寄养屋的4号位，1号位固定为百变怪，2,3号位可随意寄放任意宝可梦。</div><div class="tip-sub">如还有疑问，或者担心号位出错，可在下一颗为蛋闪时，寄养屋只保留百变怪+你想要蛋闪的亲代宝可梦。</div>' : el.dataset && el.dataset.tip === 'sell-scope' ? '<div class="tip-h">一键出售范围说明</div><div class="tip-sub">范围：仅当前游戏商店出售页归为「进化道具」、且背包持有数量大于 0 的道具。</div><div class="tip-note">经验糖果、神奇糖果、树果、化石及其它分类不在本次范围内。</div>' : el.dataset && el.dataset.tip === 'sell-opt-all' ? '<div class="tip-h">出售所有进化道具</div><div class="tip-sub">所有可出售的进化道具全部卖掉，一件不留。</div>' : el.dataset && el.dataset.tip === 'sell-opt-keep' ? '<div class="tip-h">出售所有进化道具（各留一个）</div><div class="tip-sub">每种进化道具各保留一个，出售多余数量。</div>' : el.dataset && el.dataset.tip === 'mega-cat' ? megaCatTipHtml(Number(el.dataset.cat) || 0) : el.dataset && el.dataset.tip === 'egg-prob' ? '<div class="tip-h">蛋闪预测说明</div><div class="tip-sub">基础 1/' + esc(el.getAttribute('data-rate') || '512') + '；闪光亲代与靛莓果会影响蛋闪概率。亲代闪=闪光亲代（1/16）；靛莓果闪=靛莓果（1/256）；靛莓果亲代闪=需要闪光亲代且使用靛莓果（1/8）；无条件闪=无需闪光亲代或靛莓果（1/512）。</div><div class="tip-note">存放或取出培育屋宝可梦，或者移动培育屋宝可梦位置后，请注意提示蛋闪条件是否与培育屋情况一致。</div>' : el.dataset && el.dataset.tip === 'nursery-spiky-help' ? '<div class="tip-h">刺刺耳皮丘条件</div><div class="tip-sub">寄养屋亲代中至少要有皮卡丘或雷丘；生蛋时有1%概率变成刺刺耳皮丘蛋。普通款与闪光款各可保留一只：先孵出普通款不会阻止以后获得闪光款；当刺刺耳和蛋闪为同一颗时（亲代需为皮卡丘/雷丘且满足蛋闪条件），将得到闪光刺刺耳！</div>' : el.dataset && el.dataset.tip === 'trade-wish-help' ? '<div class="tip-h">心愿单出现机会说明</div><div class="tip-sub">心愿只提高本地生成训练家报价的概率，不会预约或保证在某个时刻出现。具体报价还受已开放地区、图鉴状态和筛选影响。</div>' : el.dataset && el.dataset.tip === 'tower-estimate-help' ? '<div class="tip-h">层数预估说明（静态兜底）</div><div class="tip-sub">仅在当前环境无法使用精确试跑时显示。区间由 BOX 六只最高能力值合计与各层对手的等级／等阶／倍率折算，再做 10 层平滑；仅作大致强度参考，不计算属性克制、技能、状态、道具、回复与随机波动，也不能替代精确试跑。</div>' : el.dataset && el.dataset.tip === 'tower-trial-help' ? '<div class="tip-h">精确试跑说明</div><div class="tip-sub">使用当前官方游戏引擎实际模拟全盒爬塔，每局都会更换新的随机种子，一次可连续跑多局（5 / 10 / 20 局），直到战败或到达 500 层。结果会给出最低、平均、最高层数以及每局楼层分布点图；点“查看每局明细”可展开每局结果。</div><div class="tip-sub">运行中可随时停止，未完成的一局不计入结果，本批已完成的局会保留。模拟在后台进行，请保持页面开启；样本越多越接近真实波动，但仍存在随机波动，最低值可作偏保守参考。</div>' : el.dataset && el.dataset.tip === 'under-earn-help' ? '<div class="tip-h">今日收益说明</div><div class="tip-sub">只统计本机今日收益，跨设备无法继承。</div>' : el.dataset && el.dataset.tip === 'mobile-drag-help' ? '<div class="tip-h">允许自由拖动面板</div><div class="tip-sub">关闭时面板固定在屏幕底部；开启后可按住面板顶栏拖动位置，刷新页面或旋转屏幕后恢复默认位置。最小化后的电龙头像仍可随时拖动。</div>' : el.dataset && el.dataset.tip === 'under-prefer-friends' ? '<div class="tip-h">优先好友</div><div class="tip-sub">兼顾好友优先和实际强度。开启后，同种、同等级、同等阶的好友借用即使实际属性落后自有3%以内，也会优先推荐好友；差得更多则保留自有。</div>' : el.dataset && el.dataset.tip === 'parallel-accel-help' ? '<div class="tip-h">并行加速</div><div class="tip-sub">并行加速用于提高团战模拟、自由模拟、糖果工厂等模拟效率。档位越高，worker并发上限通常越高，占用CPU和内存也越多；过高可能导致耗电、发热、卡顿，甚至标签页崩溃。</div><div class="tip-sub">“自动”是安卓/PC的默认档：按浏览器报告的CPU逻辑线程数预留4个线程后取较稳妥的并发，安卓最高8、PC最高16，最低3，且不超过检测到的线程数；读取不到线程数时回退到4。自动档只参考CPU线程数，不检测可用内存。</div><div class="tip-sub">也可以手动选择档位；高配设备可尝试更高档位，但仍建议从低档逐步测试，过高的档位仍可能崩溃。iPhone/iPad固定为2/4档，默认2档。</div><div class="tip-sub">安卓新增「关闭」档：完全不起并行 worker，逐个顺序模拟。并发上限随之锁为 1，最省内存和发热，适合低配机型或模拟时还要刷网页的场景，代价是模拟耗时明显变长。</div><div class="tip-sub">模拟运行期间不能切换档位；模拟结束后多余的空闲worker会自动回收。</div>' : el.dataset && (el.dataset.tip === 'candy-help' || el.dataset.tip === 'bloc-help' || el.dataset.tip === 'under-help') ? simHelpTipHtml(el.dataset.tip.replace('-help', '')) : underValueTipHtml(); if (el.getAttribute && el.getAttribute('data-tip-title')) { infoTip.innerHTML = ''; var freeTipH = document.createElement('div'); freeTipH.className = 'tip-h'; freeTipH.textContent = el.getAttribute('data-tip-title'); var freeTipB = document.createElement('div'); freeTipB.className = 'tip-sub'; freeTipB.textContent = el.getAttribute('data-tip') || ''; infoTip.appendChild(freeTipH); infoTip.appendChild(freeTipB); }
infoTip.style.display = 'block';
var r = el.getBoundingClientRect();
var tw = infoTip.offsetWidth, th = infoTip.offsetHeight;
var left = Math.max(8, Math.min((window.innerWidth || 0) - tw - 8, r.left - 8));
var top = r.bottom + 8;
if (top + th > (window.innerHeight || 0) - 8) top = Math.max(8, r.top - th - 8);
infoTip.style.left = left + 'px';
infoTip.style.top = top + 'px';
}
function infoTipFromEvent(e) {
var t = e.target;
return t && t.closest ? t.closest('.ul-info') : null;
}
listEl.addEventListener('mouseover', function (e) {
var el = infoTipFromEvent(e);
if (el) showInfoTip(el);
});
listEl.addEventListener('mouseout', function (e) {
var el = infoTipFromEvent(e);
if (el) hideInfoTip();
});
listEl.addEventListener('focusin', function (e) {
var el = infoTipFromEvent(e);
if (el) showInfoTip(el);
});
listEl.addEventListener('focusout', function (e) {
var el = infoTipFromEvent(e);
if (el) hideInfoTip();
});
listEl.addEventListener('click', function (e) { var el = infoTipFromEvent(e); if (el) showInfoTip(el); });
function sellTipEl(e) { var el = infoTipFromEvent(e); return el && el.classList && (el.classList.contains('sv-scope-help') || el.classList.contains('ng-slot-help')) ? el : null; }
box.addEventListener('mouseover', function (e) { var el = sellTipEl(e); if (el) showInfoTip(el); });
box.addEventListener('mouseout', function (e) { var el = sellTipEl(e); if (el) hideInfoTip(); });
box.addEventListener('focusin', function (e) { var el = sellTipEl(e); if (el) showInfoTip(el); });
box.addEventListener('focusout', function (e) { var el = sellTipEl(e); if (el) hideInfoTip(); });
box.addEventListener('click', function (e) { var el = sellTipEl(e); if (el) { e.preventDefault(); showInfoTip(el); } });
listEl.addEventListener('scroll', hideInfoTip);listEl.addEventListener('click', function (e) { var t=e.target&&e.target.closest?e.target.closest('.ug-earn-toggle'):null; if(!t||(e.target.closest&&e.target.closest('.ug-earn-help')))return; e.preventDefault(); pcltUnderEarnCardFlip(t); }); listEl.addEventListener('keydown', function (e) { if(e.key!=='Enter'&&e.key!==' ')return; var t=e.target&&e.target.closest?e.target.closest('.ug-earn-toggle'):null; if(!t||(e.target.closest&&e.target.closest('.ug-earn-help')))return; e.preventDefault(); pcltUnderEarnCardFlip(t); });
window.addEventListener('resize', hideInfoTip);
document.addEventListener('click', function (e) {
if (!infoTip || infoTip.style.display !== 'block') return;
var el = e.target && e.target.closest ? e.target.closest('.ul-info') : null;
if (!el) hideInfoTip();
}, true);
try { new MutationObserver(function () { if (!infoTip || infoTip.style.display !== 'block' || !infoTipTarget || infoTipTarget.isConnected) return; var els=listEl.querySelectorAll('.ul-info'); for (var i=0;i<els.length;i++) { if (infoTipIdentity(els[i]) === infoTipKey) { showInfoTip(els[i]); return; } } hideInfoTip(); }).observe(listEl,{childList:true,subtree:true}); } catch (e) { } function syncGroupUI() {
box.querySelectorAll('.m-group').forEach(function (g) {
g.classList.toggle('on', g.dataset.group === groupName);
});
box.querySelectorAll('.m-tab').forEach(function (t) {
var g = t.dataset.group || 'predict';
t.style.display = g === groupName ? '' : 'none';
t.classList.toggle('on', t.dataset.tab === tabName);
});
}
box.querySelectorAll('.m-tab').forEach(function (b) {
b.onclick = function () {
tabName = b.dataset.tab;
groupName = b.dataset.group || groupName;
lastGroupTab[groupName] = tabName;
setStatus('');
setFoot('');
syncGroupUI();
render(true);
};
});
box.querySelectorAll('.m-group').forEach(function (g) {
g.onclick = function () {
var grp = g.dataset.group;
if (!grp) return;
groupName = grp;
var want = lastGroupTab[grp];
if (!want) {
var first = box.querySelector('.m-tab[data-group="' + grp + '"]');
want = first && first.dataset.tab;
}
if (want) tabName = want;
setStatus('');
setFoot('');
syncGroupUI();
render(true);
};
});
box.querySelector('.chg-link').onclick = function (e) {
e.preventDefault();
var c = box.querySelector('.chg');
var open = c.style.display === 'none';
c.style.display = open ? 'flex' : 'none';
box.classList.toggle('chg-open', open);
};
box.querySelector('.chg-x').onclick = function () {
box.querySelector('.chg').style.display = 'none';
box.classList.remove('chg-open');
};
syncGroupUI();
pcltSellSyncIcon();
box.querySelector('.m-refresh').onclick = function () {
if (tabName === 'candy' && window.__pcCandy) {
try { window.__pcCandy.refresh(); } catch (e) { }
}
if (tabName === 'bloc' && window.__pcBloc) {
try { window.__pcBloc.refresh(); } catch (e) { }
}
if (tabName === 'mega') { var sc = listEl.scrollTop; renderMega(true); listEl.scrollTop = sc; return; }
render();
};
box.querySelector('.m-close').onclick = function () {
box.style.display = 'none';
tabBtn.style.display = 'block';
try { pcltFgSync(); } catch (e) { }
try { if (window.__pcRaid) window.__pcRaid.hide(); } catch (e) { }
try { if (window.__pcCandy) window.__pcCandy.hide(); } catch (e) { }
try { if (window.__pcBloc) window.__pcBloc.hide(); } catch (e) { }
};
tabBtn.onclick = function () {
try {
var mobile = window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches;
if (!mobile) {
var r = tabBtn.getBoundingClientRect();
var w = 360;
var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
var top = Math.max(8, Math.min(window.innerHeight - 220, r.top));
box.style.left = left + 'px';
box.style.top = top + 'px';
box.style.right = 'auto';
}
} catch (e) { }
box.style.display = 'flex';
tabBtn.style.display = 'none';
pcltFgDismiss = false; pcltFgMsg = ''; pcltFgSig = '';
try { pcltFgSync(true); } catch (e) { }
render();
};
loadCheckResult();
box.style.display = 'none';
tabBtn.style.display = 'block';
try { pcltFgSync(); } catch (e) { }
if (!pcltFgTimer) {
var pcltFgBootN = 0;
(function pcltFgBoot() { try { pcltFgSync(); } catch (e) { } if (pcltFgHooked || ++pcltFgBootN > 20) return; setTimeout(pcltFgBoot, 1000); })();
pcltFgTimer = setInterval(function () { if (document.hidden) return; if (box && box.style.display !== 'none') return; try { pcltFgSync(); } catch (e) { } }, 20000);
try { window.addEventListener('focus', function () { try { pcltFgSync(); } catch (e) { } }); document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { pcltFgSync(); } catch (e) { } } }); } catch (e) { }
}
applyStoredUpdate();
checkGameHash();
checkLatestVersion();
if (!gameHashTimer) gameHashTimer = setInterval(checkGameHash, 30 * 60 * 1000);
setInterval(function(){if(!box||box.style.display==='none')return;if(window.__pcltSelectionInPanel(box))return;if(infoTip&&infoTip.style.display==='block')return;if(tabName==='loop'){var LA=window.__pcAPI,A=LA&&LA.Adventure;if(!A)return;var sg='';try{sg=JSON.stringify(LA.Game.S.adv.loops||[]);}catch(e){return;}if(sg===loopLiveSig)return;var ls=listEl.scrollTop;renderChapterLoops();listEl.scrollTop=ls;return;}if(tabName==='super'){if(window.__pcltSuperWaiting){var WA=window.__pcAPI;if(WA&&WA.LegendZones){window.__pcltSuperWaiting=false;render();}}return;}if(tabName!=='mega')return;var raw='';try{raw=localStorage.getItem(SAVE_KEY)||'';}catch(e){return;}if(raw===megaLiveRaw)return;var sv=readSave();if(!sv||!sv.trainer)return;var sg=megaLiveSignature(sv);if(sg===megaLiveSig){megaLiveRaw=raw;return;}if(infoTip&&infoTip.style.display==='block')return;var ae=document.activeElement,tg=ae&&ae.tagName;if(ae&&listEl.contains(ae)&&(tg==='SELECT'||tg==='INPUT'||tg==='TEXTAREA'||ae.isContentEditable))return;var sc=listEl.scrollTop;megaLiveRaw=raw;renderMega(true);listEl.scrollTop=sc;},500);
setInterval(function () {
try {
if (!box || box.style.display === 'none' || tabName !== 'nursery' || !listEl) return;
if (infoTip && infoTip.style.display === 'block') return;
if (typeof pcltAutoRefreshBlocked === 'function' && pcltAutoRefreshBlocked()) return;
var raw = ''; try { raw = localStorage.getItem(SAVE_KEY) || ''; } catch (e) { return; }
if (!raw || raw === nurseryLiveRaw) return;
var sv = JSON.parse(raw); if (!sv || !sv.trainer) return;
var sg = nurseryLiveSignature(sv);
if (sg === nurseryLiveSig) { nurseryLiveRaw = raw; return; }
var sc = listEl.scrollTop;
renderNursery(sv);
listEl.scrollTop = sc;
} catch (e) { }
}, 500);
setInterval(function () {
if (!box || box.style.display === 'none') return;
syncTeamHosts();
if (tabName !== 'mega') return;
var t = slotNow();
var h = new Date().getHours();
listEl.querySelectorAll('.g-row').forEach(function (el) {
var on = false;
if (el.classList.contains('owned')) on = false;
else if (el.dataset.famfail) on = false;
else if (el.dataset.nohot) on = false;
else if (el.dataset.boss) on = megaBossNow(el.dataset.boss, t);
else {
var w = el.dataset.when || el.dataset.time;
if (!w && !el.dataset.wx) on = true;   // 无天气/昼夜限制
else if (w === 'day' || w === 'night') on = (w === 'day') === (h >= 8 && h < 20);
else if (w && el.dataset.wx) on = wxAt(el.dataset.wx, t) === w;
}
el.classList.toggle('hot', on);
});
}, 10000);
setInterval(function () {
if (!box || box.style.display === 'none') return;
syncTeamHosts();
if (tabName === 'mega') return;
if (tabName === 'super') return;
if (tabName === 'candy') return;
if (tabName === 'bloc' || tabName === 'loop' || tabName === 'settings' || tabName === 'daily' || tabName === 'free') return;
if (infoTip && infoTip.style.display === 'block') return;
var active = document.activeElement;
if (active && box.contains(active)) {
var tag = active.tagName;
if (tabName === 'taste' || tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || active.isContentEditable) return;
}
var sc = listEl.scrollTop;
render();
listEl.scrollTop = sc;
}, 3000); setInterval(pcltNurseryCountdownTick, 1000);
setInterval(function () {
try { if (!box || box.style.display === 'none') return; } catch (e) { return; }
try { pcltUnderEarnTick(); } catch (e) { }
try { if (tabName !== 'under') return; if (window.__pcltSelectionInPanel && window.__pcltSelectionInPanel(box)) return; var el = listEl && listEl.querySelector('.ug-b-game-start'); if (el) { var n = underGameStart(Number(el.getAttribute('data-ug-bay')) || 0), txt = n + ' 层'; if (el.textContent !== txt) el.textContent = txt; } var syn = listEl && listEl.querySelector('.ug-b-start-sync'); if (syn) { var sbay = Number(syn.getAttribute('data-ug-bay')) || 0, ssim = Number(syn.getAttribute('data-sim-start')) || 1, sst = underStartSyncState(sbay, ssim); if (syn.textContent !== sst.text) syn.textContent = sst.text; var scls = 'ug-b-start-sync' + (sst.cls ? ' ' + sst.cls : ''); if (syn.className !== scls) syn.className = scls; } var cnt = box && box.querySelector('#pclt-mg-cat-title .mg-cat-under-count b'); if (cnt) { var txt2 = underDailyLeft() || '—'; if (cnt.textContent !== txt2) cnt.textContent = txt2; } } catch (e) { }
}, 500); window.addEventListener('focus', pcltUnderEarnTick);

var drag = null;
var head = box.querySelector('.hd');
head.style.touchAction = 'none';
function pcltPanelDragStart(clientX, clientY) {
var r = box.getBoundingClientRect();
var mobile = !!(window.matchMedia && window.matchMedia('(max-width:900px)').matches);
drag = { x: clientX - r.left, y: clientY - r.top, mobile: mobile, w: r.width, h: r.height };
if (mobile) {
box.style.setProperty('left', r.left + 'px', 'important');
box.style.setProperty('top', r.top + 'px', 'important');
box.style.setProperty('width', r.width + 'px', 'important');
box.style.setProperty('height', r.height + 'px', 'important');
box.style.setProperty('right', 'auto', 'important');
box.style.setProperty('bottom', 'auto', 'important');
}
}
function pcltPanelDragMove(clientX, clientY) {
if (!drag) return;
var nx = Math.max(0, clientX - drag.x), ny = Math.max(0, clientY - drag.y);
if (drag.mobile) {
nx = Math.max(0, Math.min((window.innerWidth || 0) - drag.w, nx));
ny = Math.max(0, Math.min((window.innerHeight || 0) - drag.h, ny));
box.style.setProperty('left', nx + 'px', 'important');
box.style.setProperty('top', ny + 'px', 'important');
} else {
box.style.left = Math.max(0, clientX - drag.x) + 'px';
box.style.top = Math.max(0, clientY - drag.y) + 'px';
}
}
function pcltPanelDragAllowed(e) {
if (e.target.tagName === 'BUTTON') return false;
if (e.target.closest && e.target.closest('.chg-link')) return false;
var mobile = !!(window.matchMedia && window.matchMedia('(max-width:900px)').matches);
if (mobile && !pcltMobilePanelDragOn()) return false;
if (mobile && e.target.closest && e.target.closest('a,input,select,textarea')) return false;
// Preserve the old coarse-pointer lock for Loop Chapters on PC-sized touch devices.
if (!mobile && box.classList.contains('lc-mode') && window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches) return false;
return true;
}
head.addEventListener('pointerdown', function (e) {
if (!pcltPanelDragAllowed(e)) return;
pcltPanelDragStart(e.clientX, e.clientY);
e.preventDefault();
});
window.addEventListener('pointermove', function (e) {
if (!drag) return;
pcltPanelDragMove(e.clientX, e.clientY);
});
window.addEventListener('pointerup', function () { drag = null; });
window.addEventListener('pointercancel', function () { drag = null; });
head.addEventListener('touchstart', function (e) {
if (!pcltPanelDragAllowed(e)) return;
var t = e.touches[0]; pcltPanelDragStart(t.clientX, t.clientY);
e.preventDefault();
}, { passive: false });
head.addEventListener('touchmove', function (e) {
if (!drag) return;
var t = e.touches[0]; pcltPanelDragMove(t.clientX, t.clientY);
e.preventDefault();
}, { passive: false });
head.addEventListener('touchend', function () { drag = null; });
head.addEventListener('touchcancel', function () { drag = null; });

setInterval(function () {
if (!box || box.style.display === 'none') return;
if (tabName !== 'taste') return;
if (window.__pcltSelectionInPanel(box)) return;
var sv = readSave();
if (sv && sv.trainer) syncDetailMon(sv);
}, 700);
var lastModalOpen = !!document.querySelector('.dexcard-modal');
function onModalChange() {
var nowOpen = !!document.querySelector('.dexcard-modal');
if (nowOpen === lastModalOpen) return;
lastModalOpen = nowOpen;
if (nowOpen) {
if (tabName === 'taste') {
var sv = readSave();
if (sv) syncDetailMon(sv);
render();
}
} else {
clearTimeout(onModalChange._t);
onModalChange._t = setTimeout(function () {
if (document.querySelector('.dexcard-modal')) return;
tasteUid = ''; tasteLike = ''; tasteHate = ''; tasteForm = ''; tasteSig = '';
if (tabName === 'taste') render();
}, 150);
}
}
try {
new MutationObserver(onModalChange).observe(document.body, { childList: true, subtree: true });
} catch (err) { }
document.addEventListener('click', function (e) {
var el = e.target && e.target.closest ? e.target.closest('[data-uid]') : null;
if (!el) return;
var uid = el.getAttribute('data-uid');
if (!uid || uid === tasteUid) return;
tasteUid = uid; tasteSig = ''; tasteSelAt = Date.now();
if (tabName === 'taste') {
var tries = 0;
(function waitModal() {
if (document.querySelector('.dexcard-modal')) render();
else if (tries++ < 40) setTimeout(waitModal, 50);
})();
}
}, true);
render();
try {
if (window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches) {
box.style.display = 'none';
tabBtn.style.display = 'block';
}
} catch (e) { }
/* 3.60 入口自愈：注入时机变化 / 页面重建顶层节点后，把图标和面板重新挂回去 */
try {
var pcltHealPending = false;
var pcltHeal = function () {
try {
var h = document.body || document.documentElement;
if (!h || !tabBtn) return;
if (tabBtn.parentNode !== h) h.appendChild(tabBtn);
if (box && box.parentNode !== h) h.appendChild(box);
var tipEl = document.getElementById('pclt-mg-tip');
if (tipEl && tipEl.parentNode !== h) h.appendChild(tipEl);
} catch (e) { }
};
var pcltHealSoft = function () {
if (pcltHealPending) return;
pcltHealPending = true;
setTimeout(function () { pcltHealPending = false; try { pcltHeal(); } catch (e) { } }, 250);
};
if (window.MutationObserver) {
try {
new MutationObserver(pcltHealSoft).observe(document.documentElement, { childList: true, subtree: false });
if (document.body) new MutationObserver(pcltHealSoft).observe(document.body, { childList: true, subtree: false });
} catch (e) { }
}
setTimeout(function () { try { pcltHeal(); } catch (e) { } }, 900);
setTimeout(function () { try { pcltHeal(); } catch (e) { } }, 3500);
try { window.addEventListener('pageshow', pcltHealSoft); } catch (e) { }
try { window.addEventListener('orientationchange', pcltHealSoft); } catch (e) { }
try { window.__pcltHeal = pcltHeal; } catch (e) { }
} catch (e) { }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
})();
(function () {
'use strict';
if (window.__pcltSim) return;
    var WORKER_SRC = "var W = { loaded: false, T: null, saveStr: null, store: null, fake: null };\nvar simNow = 0;\nfunction mkStub(tag) {\nconst fn = function () { };\nreturn new Proxy(fn, {\nget(t, k) {\nif (k in t) return t[k];\nif (k === Symbol.toPrimitive) return () => '';\nif (k === Symbol.iterator) return function* () { };\nif (k === 'style' || k === 'classList' || k === 'dataset') return mkStub(tag);\nif (k === 'children' || k === 'childNodes') return [];\nif (k === 'length') return 0;\nif (k === 'value' || k === 'textContent' || k === 'innerHTML' || k === 'innerText' || k === 'id' || k === 'className' || k === 'tagName' || k === 'href' || k === 'src') return '';\nif (k === 'parentNode' || k === 'parentElement' || k === 'firstChild' || k === 'lastChild' || k === 'firstElementChild' || k === 'lastElementChild' || k === 'nextSibling' || k === 'previousSibling' || k === 'offsetParent') return mkStub(tag);\nif (k === 'getBoundingClientRect') return () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 });\nif (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName' || k === 'getAnimations') return () => [];\nif (typeof k === 'string' && /^(offset|client|scroll)(Width|Height|Top|Left)$/.test(k)) return 0;\nif (k === 'closest') return () => mkStub(tag);\nif (k === 'matches') return () => false;\nif (k === 'appendChild' || k === 'removeChild' || k === 'insertBefore' || k === 'replaceChildren') return (c) => c || mkStub(tag);\nif (k === 'addEventListener' || k === 'removeEventListener' || k === 'dispatchEvent' || k === 'focus' || k === 'blur' || k === 'click' || k === 'remove' || k === 'setAttribute' || k === 'getAttribute' || k === 'removeAttribute' || k === 'toggleAttribute' || k === 'scrollIntoView') return () => mkStub(tag);\nif (k === 'hidden' || k === 'checked' || k === 'disabled' || k === 'open' || k === 'isConnected') return false;\nif (k === 'tagName') return 'DIV';\nreturn mkStub(tag);\n},\napply() { return mkStub(tag); },\nset(t, k, v) { t[k] = v; return true; },\nhas() { return true; }\n});\n}\nfunction makeStorage(map) {\nreturn {\ngetItem: (k) => (map.has(k) ? map.get(k) : null),\nsetItem: (k, v) => { map.set(k, String(v)); },\nremoveItem: (k) => { map.delete(k); },\nclear: () => map.clear(),\nkey: (i) => { const a = [...map.keys()]; return i < a.length ? a[i] : null; },\nget length() { return map.size; }\n};\n}\nfunction buildGlobals(storeMap) {\nconst doc = mkStub('document');\ndoc.readyState = 'complete';\ndoc.createElement = () => mkStub('el');\ndoc.createElementNS = () => mkStub('el');\ndoc.getElementById = () => mkStub('el');\ndoc.querySelector = () => mkStub('el');\ndoc.querySelectorAll = () => [];\ndoc.addEventListener = () => { };\ndoc.removeEventListener = () => { };\ndoc.body = mkStub('body');\ndoc.head = mkStub('head');\ndoc.documentElement = mkStub('html');\ndoc.documentElement.appendChild = () => { };\ndoc.fonts = { ready: Promise.resolve(), load: () => Promise.resolve() };\ndoc.hidden = false;\ndoc.visibilityState = 'visible';\ndoc.cookie = '';\ndoc.createTreeWalker = () => ({ nextNode: () => null, currentNode: null });\ndoc.createNodeIterator = () => ({ nextNode: () => null, currentNode: null });\ndoc.elementsFromPoint = () => [];\ndoc.defaultView = null;\nconst noop = () => { };\nlet tid = 1;\nconst G0 = {};\nconst fake = {\ndocument: doc,\nlocalStorage: makeStorage(storeMap),\nsessionStorage: makeStorage(new Map()),\nlocation: { href: 'https://pokecatch-online.app/', origin: 'https://pokecatch-online.app', protocol: 'https:', host: 'pokecatch-online.app', hostname: 'pokecatch-online.app', pathname: '/', search: '', hash: '', reload: noop, replace: noop, assign: noop },\nnavigator: { userAgent: 'simulation', onLine: false, language: 'zh-CN', languages: ['zh-CN'], vibrate: noop, sendBeacon: () => false, clipboard: mkStub('clip'), maxTouchPoints: 0 },\nhistory: mkStub('history'),\nfetch: () => Promise.reject(new TypeError('offline')),\nXMLHttpRequest: function () { throw new Error('offline'); },\nWebSocket: function () { throw new Error('offline'); },\nEventSource: undefined,\nsupabase: mkStub('supabase'),\naddEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,\nsetTimeout: (f, ms, ...a) => { const id = tid++; if (!ms && typeof f === 'function') queueMicrotask(() => f(...a)); return id; },\nsetInterval: () => tid++, clearTimeout: noop, clearInterval: noop,\nrequestAnimationFrame: () => tid++, cancelAnimationFrame: noop, requestIdleCallback: () => tid++, cancelIdleCallback: noop,\nmatchMedia: () => ({ matches: false, media: '', addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop }),\ngetComputedStyle: () => mkStub('style'),\ninnerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, screen: { width: 1280, height: 800 }, scrollX: 0, scrollY: 0,\nscrollTo: noop, scrollBy: noop, alert: noop, confirm: () => false, prompt: () => null, open: () => null, print: noop, focus: noop, blur: noop,\nImage: function () { return mkStub('img'); }, Audio: function () { return mkStub('audio'); },\nAudioContext: undefined, webkitAudioContext: undefined,\nIntersectionObserver: class { observe() { } unobserve() { } disconnect() { } },\nResizeObserver: class { observe() { } unobserve() { } disconnect() { } },\nMutationObserver: class { observe() { } unobserve() { } disconnect() { } },\nBroadcastChannel: class { postMessage() { } close() { } addEventListener() { } removeEventListener() { } },\nNotification: undefined, indexedDB: undefined, caches: undefined, speechSynthesis: undefined,\nCSS: { escape: (s) => String(s), supports: () => false },\nconsole: { log: noop, info: noop, warn: noop, debug: noop, error: noop, trace: noop, group: noop, groupEnd: noop, table: noop, time: noop, timeEnd: noop },\nLANG_PICK: { pref: 'auto', lang: 'zh' }, LANG_FILES: { fr: [], en: [], es: [], zh: [] }, ADMIN_FILES: [], LANG_LOAD: noop,\nSW_REG: null, BOOT_FAIL: noop, GAME_INTRO: '', CDN: '', BUILD: 'simulation',\nTheme: { PREFS: ['auto', 'light', 'dark'], pref: 'auto', resolved: 'light', set: noop },\nperformance: { now: () => Date.now() },\n__PCT__: undefined,\ncrypto: globalThis.crypto,\nstructuredClone: globalThis.structuredClone,\nBlob: globalThis.Blob,\nURL: globalThis.URL,\nMessageChannel: globalThis.MessageChannel,\nTextEncoder: globalThis.TextEncoder,\nTextDecoder: globalThis.TextDecoder\n};\nfake.NodeFilter = class { static SHOW_ELEMENT = 1; static SHOW_TEXT = 4; static SHOW_ALL = 0xFFFFFFFF; };\nfake.atob = (x) => globalThis.atob(x);\nfake.btoa = (x) => globalThis.btoa(x);\nfor (const n of 'Element HTMLElement Node HTMLInputElement HTMLCanvasElement HTMLImageElement SVGElement Document Window DOMParser Text DocumentFragment KeyboardEvent MouseEvent PointerEvent TouchEvent FocusEvent Touch Image Audio'.split(' ')) fake[n] = class { };\nconst G = new Proxy(fake, {\nhas: (o, k) => typeof k === 'string' && k in o,\nget: (o, k) => {\nif (k in o) return o[k];\nconst v = globalThis[k];\nreturn typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? v.bind(globalThis) : v;\n},\nset: (o, k, v) => { o[k] = v; return true; },\ndeleteProperty: (o, k) => { delete o[k]; return true; }\n});\nfake.window = G; fake.self = G; fake.globalThis = G; fake.top = G; fake.parent = G; fake.frames = G;\nreturn { G: G, fake: fake };\n}\nfunction transformGame(src) {\nlet code = src;\nconst pm = /([\\w$]+)\\s*=\\s*new\\s+Proxy\\s*\\(\\s*Object\\.create\\(\\s*null\\s*\\)\\s*,\\s*\\{/.exec(code);\nif (!pm) throw new Error('Format du code du jeu non reconnu');\nconst eq = pm.index + pm[0].indexOf('=');\ncode = code.slice(0, pm.index) + pm[1] + '=globalThis.__PCT__' + code.slice(eq);\nconst appRe = /[\\w$]\\.App\\s*=\\s*\\{/g;\nlet m, appIdx = -1;\nwhile ((m = appRe.exec(code))) appIdx = m.index;\nif (appIdx > 0) {\nconst cut = Math.max(code.lastIndexOf('}(),function(){', appIdx), code.lastIndexOf('}(),(()=>{', appIdx));\nif (cut > 0) code = code.slice(0, cut + 3) + '})();';\n}\nreturn code.split('typeof document>\"u\"').join('!0');\n}\nfunction loadGame(src, saveStr, seed) {\nconst map = new Map([['gachamon-save-v1', saveStr]]); if (seed) { for (const k in seed) { try { if (seed[k] != null) map.set(k, String(seed[k])); } catch (e) { } } }\nconst env = buildGlobals(map);\nconst G = env.G;\nnew Function('__G__', 'with(__G__){' + transformGame(src) + '\\n}')(G);\nconst T = G.__PCT__;\nif (!T || !T.Game || !T.Adventure || !T.STORY || !T.CONFIG) throw new Error('Moteur du jeu incomplet');\nT.Game.load();\nW = { loaded: true, T: T, saveStr: saveStr, store: map, fake: env.fake };\nreturn W;\n}\nfunction attachLends(T, G, list, raidBonus) {\nconst F = T.FriendLend, S = G.S;\nif (!F || !S) return {};\nS.fl = S.fl || {};\nS.fl.copies = S.fl.copies || {};\nconst originalMon = F.__pcltOriginalMon || F.mon;\nF.__pcltOriginalMon = originalMon;\nconst map = {};\nif (Array.isArray(list)) {\nfor (const x of list) {\nconst src = x && x.mon ? x.mon : x;\nif (!src || typeof src.uid !== 'string' || src.uid.indexOf('f:') !== 0 || !src.lent) continue;\nconst m = { uid: src.uid, id: Number(src.id) || 0, level: Number(src.level) || 1, xp: 0, shiny: !!src.shiny, lent: { from: String(src.lent.from || ''), name: String(src.lent.name || ''), u: src.lent.u || src.uid.split(':').pop() } };\nif (src.rank >= 1 && src.rank <= 5) m.rank = src.rank | 0;\nif (src.shiny && src.sb != null) m.sb = Math.max(0, Number(src.sb) || 0);\nif (src.taste) m.taste = src.taste;\nif (raidBonus && Number(x && x.raidBonus) > 1) m.statMult = Number(x.raidBonus);\nS.fl.copies[m.uid] = m;\nconst bonus = Math.max(0, Math.min(0.5, Number(x && x.bonus) || 0));\nmap[m.uid] = { bonus: bonus, pct: Math.round(bonus * 100), level: Number(x && x.levelNum) || 0, friendName: String(x && x.friendName || src.lent.name || '').split('#')[0], mon: m };\n}\n}\nF.mon = function (uid) { const entry = map[uid]; return entry ? entry.mon : originalMon.call(F, uid); };\nreturn map;\n}\nfunction simTeam(args, report) {\ntry { return simTeamRun(args, report); }\nfinally { try { const G = W.T && W.T.Game; if (G && typeof G.setClock === 'function') G.setClock(null); } catch (e) { } }\n}\nfunction simTeamRun(args, report) {\nconst T = W.T, G = T.Game, A = T.Adventure, C = T.CONFIG, LZ = T.LegendZones;\nif (!G || !A || typeof G.sandbox !== 'function' || typeof G.inSandbox !== 'function' || typeof A.ensure !== 'function') return { error: '当前游戏版本缺少模拟沙盒接口' };\nconst saveKey = (C.SAVE_KEY || 'gachamon-save-v1');\nW.store.set(saveKey, W.saveStr);\nG.load();\ntry { if (typeof G.setClock === 'function') G.setClock(null); } catch (e) { }\nlet baseState;\ntry { baseState = JSON.parse(JSON.stringify(G.S)); } catch (e) { return { error: '创建模拟沙盒状态失败' }; }\nconst runs = Math.max(1, Number(args.runs) || 8);\nconst budgetMs = Math.max(10000, Number(args.budgetMs) || 600000);\nconst maxSteps = Math.max(20000, Number(args.maxSteps) || 900000);\nconst t0 = Date.now();\nconst simNow = Date.now();\nconst stallStepLimit = 200000;\nconst stallWallMs = Math.max(5000, Math.min(30000, budgetMs));\nconst unlimited = !!args.virtual;\nlet prep;\ntry {\nprep = G.sandbox(baseState, () => {\nconst adv0 = A.ensure();\nconst raidLends = attachLends(T, G, args.lends, true);\nconst z0 = adv0.zone || null;\nlet zoneId, tier, chroma = false, keys = [];\nif (args.zoneId != null) {\nzoneId = Number(args.zoneId) || 0; tier = Number(args.tier) || 0;\nchroma = tier === 6;\nkeys = (args.keys && args.keys.length) ? args.keys.slice() : ['zone:' + zoneId];\n} else {\nif (!z0) return { error: '当前不在团战/传说区域' };\nzoneId = Number(z0.id); tier = Number(z0.elite) || 0; chroma = !!z0.chroma;\nif (chroma) tier = 6;\nif (z0.mcap) {\ntier = 7;\ntry { const zc = LZ.get(z0.id); if (zc && zc.base) zoneId = Number(zc.base) || zoneId; } catch (e) { }\n}\nfor (const k of [z0.id, z0.foe, zoneId]) if (k != null) { const s = 'zone:' + k; if (keys.indexOf(s) < 0) keys.push(s); }\n}\nconst foeId = Number(args.foeId) || zoneId;\nlet uidList = [];\nif (Array.isArray(args.teamSpecs) && args.teamSpecs.length) {\nfor (const spec of args.teamSpecs.slice(0, 6)) {\ntry {\nconst mon = G.makeMon(Number(spec.id), Number(spec.level) || 100, { shiny: !!spec.shiny });\nmon.rank = Number(spec.rank) || 0;\nif (spec.uid) mon.uid = String(spec.uid);\nif (spec.taste) mon.taste = spec.taste;\nif (spec.statMult && Number(spec.statMult) > 1) mon.statMult = Number(spec.statMult);\nG.S.mons.push(mon);\nuidList.push(mon.uid);\n} catch (e) { }\n}\n} else {\nuidList = (args.uids || []).slice(0, 6).map(String);\n}\nif (!uidList.length) return { error: '队伍为空' };\nif (args.freeTeam) {\n const tm = uidList.map(function (u) { return G.S.mons.find(function (m) { return m.uid === u; }); }).filter(Boolean);\n if (tm.length !== uidList.length || tm.length > 6) return { error: '队伍不合法' };\n if (tm.filter(function (m) { return m.statMult && Number(m.statMult) > 1; }).length > 1) return { error: '助战加成只能指定1只宝可梦' };\n for (let i = 0; i < tm.length; i++) for (let j = 0; j < i; j++) { try { if (G.teamApart(tm[i], tm[j])) return { error: '队伍违反游戏上阵限制' }; } catch (e) { } }\n}\ntry {\nLZ.shut = () => false;\nif (typeof LZ.state === 'function') LZ.state = () => 'open';\nLZ.eliteOpen = () => true; LZ.eliteCan = () => true;\nif (T.MegaRaid && typeof T.MegaRaid.capDone === 'function') T.MegaRaid.capDone = () => tier >= 1 && tier <= 6;\nif (typeof LZ.leagueOpen === 'function') LZ.leagueOpen = () => true;\nif (typeof LZ.leagueCan === 'function') LZ.leagueCan = () => true;\nif (chroma && typeof LZ.chromaStage === 'function') LZ.chromaStage = () => 2;\nif (args.virtual) {\nif (typeof LZ.state === 'function') LZ.state = () => 'open';\nif (T.MegaRaid && typeof T.MegaRaid.capDone === 'function') T.MegaRaid.capDone = () => tier >= 1 && tier <= 6;\nif (args.foeId != null) { LZ.foe = () => foeId; LZ.eliteFoe = () => foeId; }\n}\n} catch (e) { }\nadv0.zone = null;\nadv0.battle = null;\nadv0.pending = null;\nG.S.eventTeams = G.S.eventTeams || {};\nfor (const k of keys) G.S.eventTeams[k] = uidList.slice();\nconst ok = A.startZone(zoneId, tier);\nif (!ok) return { error: 'startZone 失败（' + zoneId + '/' + tier + '）' };\nlet startJson;\ntry { startJson = JSON.stringify(G.S); } catch (e) { return { error: '创建模拟沙盒状态失败' }; }\nvar metaMap = {};\ntry {\nvar monsMeta = G.S.mons || [];\nfor (var mu = 0; mu < uidList.length; mu++) {\nvar mk = uidList[mu], mm = null;\nfor (var mj = 0; mj < monsMeta.length; mj++) { if (monsMeta[mj].uid === mk) { mm = monsMeta[mj]; break; } }\nif (!mm && G.S.fl && G.S.fl.copies) mm = G.S.fl.copies[mk] || null;\nif (!mm && raidLends && raidLends[mk]) mm = raidLends[mk].mon || null;\nif (!mm && Array.isArray(args.teamSpecs)) { for (var ms = 0; ms < args.teamSpecs.length; ms++) { if (String(args.teamSpecs[ms].uid) === String(mk)) { mm = { id: args.teamSpecs[ms].id, shiny: args.teamSpecs[ms].shiny }; break; } } }\nif (mm) metaMap[mk] = { id: Number(mm.id) || 0, shiny: !!mm.shiny };\n}\n} catch (e) { }\nreturn {\n startJson: startJson,\n zoneId: zoneId, tier: tier, foeId: foeId,\n meta: metaMap,\n teamUids: uidList.slice(),\n lendMult: Object.fromEntries(Object.keys(raidLends).map(function (uid) { return [uid, Number(raidLends[uid].mon.statMult) || 1]; }))\n};\n});\n} catch (e) { return { error: '模拟沙盒初始化失败：' + String((e && e.message) || e) }; }\nif (!prep || prep.error) return prep || { error: '模拟沙盒初始化失败' };\nlet n = 0, effSteps = 0, attempts = 0, wins = 0, turnTotal = 0, turnBattles = 0, survTotal = 0, survBattles = 0, topMap = {};\nwhile (attempts < runs) {\nif (!unlimited && (n >= maxSteps || Date.now() - t0 >= budgetMs)) break;\nlet state;\ntry { state = JSON.parse(prep.startJson); } catch (e) { return { error: '创建模拟沙盒状态失败' }; }\nconst attemptWall = Date.now();\nlet res;\ntry {\nres = G.sandbox(state, () => {\ntry { if (typeof G.setClock === 'function') G.setClock(simNow); } catch (e) { }\nattachLends(T, G, args.lends, true);\nconst dt = C.ACTION_MS / Math.max(1, A.speed ? A.speed() : 1);\nlet localT = 0, localSteps = 0, localEff = 0;\nlet bossUid = null, seenBoss = false, win = false;\nconst dmgBy = Object.create(null), dmgOrder = [];\nconst recordDamage = function () {\nif (!dmgOrder.length) return;\nlet topUid = null, topDmg = 0;\nfor (let di = 0; di < dmgOrder.length; di++) { const du = dmgOrder[di], dv = dmgBy[du]; if (dv > topDmg) { topDmg = dv; topUid = du; } }\nfor (let di = 0; di < dmgOrder.length; di++) { const du = dmgOrder[di]; let dt = topMap[du]; if (!dt) dt = topMap[du] = { count: 0, damage: 0 }; dt.damage += dmgBy[du]; }\nif (topUid && topDmg > 0) { let tt = topMap[topUid]; if (!tt) tt = topMap[topUid] = { count: 0, damage: 0 }; tt.count++; }\ndmgOrder.length = 0;\nfor (const du in dmgBy) delete dmgBy[du];\n};\nwhile (true) {\nif (!unlimited && (n + localSteps >= maxSteps || Date.now() - t0 >= budgetMs)) return { stopped: true };\nif (localEff > stallStepLimit || Date.now() - attemptWall > stallWallMs) return { stall: true };\ntry { G.setClock && G.setClock(simNow + localT); } catch (e) { }\nA.addTime(C.ACTION_MS);\nconst beforeBattle = G.S.adv && G.S.adv.battle;\nconst ev = A.step() || [];\nif (ev.length) { localEff++; effSteps++; }\nlet done = false;\nfor (let k = 0; k < ev.length; k++) {\nconst e = ev[k];\nif (e.type === 'attack' && e.side === 'ally' && e.uid && Number(e.damage) > 0) { if (!dmgBy[e.uid]) dmgOrder.push(e.uid); dmgBy[e.uid] = (dmgBy[e.uid] || 0) + Number(e.damage); }\nif (e.type === 'battleStart' && e.enemy && Number(e.enemy.id) === prep.foeId) {\nseenBoss = true; bossUid = e.enemy.uid || null; win = false;\n} else if (e.type === 'enemyKo' && seenBoss && (!bossUid || e.uid === bossUid)) {\nif (!win) { const wt = Number(beforeBattle && beforeBattle.turn) || 0; if (wt > 0) { turnTotal += wt; turnBattles++; } let alive = 0; try { const tuids = prep.teamUids || []; for (let ui = 0; ui < tuids.length; ui++) { const au = tuids[ui]; let am = null; for (let mi = 0; mi < G.S.mons.length; mi++) { if (G.S.mons[mi].uid === au) { am = G.S.mons[mi]; break; } } if (!am && G.S.fl && G.S.fl.copies) am = G.S.fl.copies[au] || null; if (am && !(Number(am.hp) <= 0)) alive++; } } catch (e) { } survTotal += alive; survBattles++; }\nwin = true;\n} else if (e.type === 'eliteWin' || (e.type === 'victory' && (prep.tier > 0 || seenBoss))) {\nif (!win) { const wt = Number(beforeBattle && beforeBattle.turn) || 0; if (wt > 0) { turnTotal += wt; turnBattles++; } let alive = 0; try { const tuids = prep.teamUids || []; for (let ui = 0; ui < tuids.length; ui++) { const au = tuids[ui]; let am = null; for (let mi = 0; mi < G.S.mons.length; mi++) { if (G.S.mons[mi].uid === au) { am = G.S.mons[mi]; break; } } if (!am && G.S.fl && G.S.fl.copies) am = G.S.fl.copies[au] || null; if (am && !(Number(am.hp) <= 0)) alive++; } } catch (e) { } survTotal += alive; survBattles++; }\nwin = true;\n} else if (e.type === 'zoneLoop' || e.type === 'zoneDone' || e.type === 'eliteDone' || e.type === 'legendFled' || ((e.type === 'zoneOver' || e.type === 'zoneShut' || e.type === 'megaRaidGone') && (seenBoss || win))) {\nrecordDamage();\nattempts++;\nif (win) wins++;\nwin = false; seenBoss = false; bossUid = null;\ndone = true;\nbreak;\n}\n}\nlocalT += dt; localSteps++; n++;\nif (done) return { done: true };\nif (!G.S.adv.zone) {\nrecordDamage();\nattempts++;\nif (win) wins++;\nreturn { done: true };\n}\n}\n});\n} catch (e) {\nreturn { error: '模拟运行失败：' + String((e && e.message) || e), attempts: attempts, wins: wins, complete: false };\n}\nif (res && res.stall) return { error: '模拟停滞（长时间未完成一场）', attempts: attempts, wins: wins, complete: false, steps: n, effSteps: effSteps };\nif (res && res.stopped) break;\nif (res && res.done) {\nif (report) report(attempts, runs, wins);\ncontinue;\n}\nreturn { error: '模拟沙盒返回异常', attempts: attempts, wins: wins, complete: false };\n}\nvar topDmg = [];\ntry {\nfor (var tu in topMap) {\nvar ts = topMap[tu]; if (!ts || !(Number(ts.count) > 0)) continue;\nvar tm = (prep.meta && prep.meta[tu]) || {};\ntopDmg.push({ uid: String(tu), id: Number(tm.id) || 0, shiny: !!tm.shiny, count: Number(ts.count) || 0, damage: Math.round(Number(ts.damage) || 0) });\n}\ntopDmg.sort(function (a, b) { return (b.count - a.count) || (b.damage - a.damage) || (a.uid < b.uid ? -1 : 1); });\n} catch (e) { topDmg = []; }\nreturn {\nlendMult: prep.lendMult,\nattempts: attempts, wins: wins, winRate: attempts ? wins / attempts : 0,\nsteps: n, effSteps: effSteps, zoneId: prep.zoneId, tier: prep.tier, wallMs: Date.now() - t0,\navgMs: attempts ? Math.round((Date.now() - t0) / attempts) : 0, runs: runs, complete: attempts >= runs, turnTotal: turnTotal, turnBattles: turnBattles, avgTurns: turnBattles ? Math.round(turnTotal / turnBattles * 10) / 10 : 0,\nsurvTotal: survTotal, survBattles: survBattles, avgSurv: survBattles ? Math.round(survTotal / survBattles * 10) / 10 : 0,\ntopDmg: topDmg\n};\n}\nasync function underOptimize(args, report) {\nconst T = W.T, G = T.Game, U = T.Underground, A = T.Adventure;\nW.store.set((T.CONFIG && T.CONFIG.SAVE_KEY) || 'gachamon-save-v1', W.saveStr);\nG.load();\nconst lendMap = attachLends(T, G, args.lends);\nconst under = G.S.under || {};\nconst bay = Math.max(0, Number(args.bay) || 0);\nif ((under.slots || []).some(function (sl) { return sl && sl.bay === bay; })) {\nreturn { error: '当前湾正在远征，无法重新派队' };\n}\nconst theme = U.theme(bay);\nif (!theme) return { error: '无法读取当前湾主题' };\nconst starts = (U.starts() || []).slice();\nif (!starts.length) starts.push(1);\nconst start = Number(args.start) > 0 ? Number(args.start) : Number(starts[0]);\nif (starts.indexOf(start) < 0) return { error: '所选起始层尚未解锁' };\nconst runCount = Math.max(1, Math.min(60, Number(args.avgRuns) || 20));\nconst left = Number(U.left ? U.left() : 0) || 0;\nconst blocked = {};\n(under.slots || []).forEach(function (sl) {\n(sl.team || []).forEach(function (uid) { if (uid) blocked[uid] = 1; });\n(sl.mons || []).forEach(function (m) { if (m && m.uid) blocked[m.uid] = 1; });\n});\nconst eventTeams = G.S.eventTeams || {};\nObject.keys(eventTeams).forEach(function (key) {\nif (key.indexOf('under:') !== 0) return;\nif (key === 'under:' + bay) return;\n(eventTeams[key] || []).forEach(function (uid) { if (uid) blocked[uid] = 1; });\n});\nconst elig = G.S.mons.filter(function (m) {\nreturn m && m.uid && m.id && !blocked[m.uid] && U.why(m) == null;\n});\nObject.keys(lendMap).forEach(function (uid) {\nconst m = lendMap[uid].mon;\nif (!blocked[uid] && U.why(m) == null) elig.push(m);\n});\nif (elig.length < 3) return { error: '当前可上场宝可梦不足 3 只' };\nconst guards = U.guardsOf ? (U.guardsOf(theme.key) || []) : [];\nlet wild = [];\ntry {\nconst allDex = T.DEX || (T.Game && T.Game.DEX) || {};\nconst regions = ((T.STORY && T.STORY.REGIONS) || []).filter(function (rg) { return rg.dex && !rg.follows && G.regionDone && G.regionDone(rg.key); });\nconst maxDex = Math.max.apply(null, [151].concat(regions.map(function (rg) { return rg.dex[1]; })));\nconst types = theme.types || [];\nconst evolutions = T.EVOLUTIONS || {};\nwild = Object.keys(allDex).map(Number).filter(function (id) {\nconst x = allDex[id];\nif (!x || x.id < 1 || x.id > maxDex || x.legendary || x.mythical || x.baby || x.unique || !Array.isArray(x.types)) return false;\nif (!x.types.some(function (tp) { return types.indexOf(tp) >= 0; })) return false;\nreturn !(evolutions[id] || []).some(function (ev) { return ev.to <= maxDex && allDex[ev.to]; });\n});\n} catch (e) { wild = []; }\nlet staticRows;\nif (Array.isArray(args._staticPlan)) {\nconst byUid = {};\nelig.forEach(function (m) { byUid[m.uid] = m; });\nstaticRows = args._staticPlan.map(function (x) { return byUid[x.uid] ? { m: byUid[x.uid], v: Number(x.v) || 0 } : null; }).filter(Boolean);\n} else {\nconst quickRows = elig.map(function (m) {\nlet gv = 0;\nfor (const g of guards) {\ntry { gv += Number((A.counterParts(m, { id: g, level: 100, boss: false }).value) || 0); } catch (e) { }\n}\nreturn { m: m, gv: gv };\n});\nquickRows.sort(function (a, b) { return b.gv - a.gv || (b.m.lent ? 1 : 0) - (a.m.lent ? 1 : 0); });\nconst shortlist = guards.length ? quickRows.slice(0, 120) : quickRows.slice();\nquickRows.forEach(function (qr) { if (qr.m.lent && shortlist.indexOf(qr) < 0) shortlist.push(qr); });\nconst scored = shortlist.map(function (qr) {\nlet wv = 0;\nfor (const wid of wild) {\ntry { wv += Number((A.counterParts(qr.m, { id: wid, level: 100, boss: false }).value) || 0); } catch (e) { }\n}\nlet v = 0;\nif (wild.length && guards.length) v = (wv / wild.length) * 0.85 + (qr.gv / guards.length) * 0.15;\nelse if (guards.length) v = qr.gv / guards.length;\nelse if (wild.length) v = wv / wild.length;\nreturn { m: qr.m, v: v };\n});\nconst inShort = {};\nshortlist.forEach(function (qr) { inShort[qr.m.uid] = 1; });\nconst rest = quickRows.filter(function (qr) { return !inShort[qr.m.uid]; });\nconst lowScore = scored.length ? Math.min.apply(null, scored.map(function (x) { return x.v; })) - 1 : 0;\nstaticRows = scored.concat(rest.map(function (qr, ri) { return { m: qr.m, v: lowScore - ri * 1e-9 }; }));\n}\nstaticRows.sort(function (a, b) { return b.v - a.v || (b.m.lent ? 1 : 0) - (a.m.lent ? 1 : 0); });\nfunction teamKey(m) {\ntry { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\ntry { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\ntry { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\nreturn (m.shiny ? 'shiny:' : 'mon:') + m.id;\n}\nfunction apart(a, b) { try { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; } }\nfunction combatTwin(a, b) { return !!a && !!b && Number(a.id) === Number(b.id) && Number(a.level) === Number(b.level) && (Number(a.rank) || 0) === (Number(b.rank) || 0); }\nfunction validTeam(list) {\nif (list.length !== 3) return false;\nif (list.filter(function (m) { return m && m.lent; }).length > 1) return false;\nconst uids = {}, keys = {};\nfor (const m of list) {\nif (!m || uids[m.uid]) return false;\nuids[m.uid] = 1;\nconst k = teamKey(m);\nif (keys[k]) return false;\nkeys[k] = 1;\n}\nfor (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) if (apart(list[i], list[j])) return false;\nreturn true;\n}\nconst pre = [], preKeys = {};\nif (!Object.keys(lendMap).length) {\nstaticRows.forEach(function (x) {\nconst k = teamKey(x.m);\nif (pre.length < 12 || (!preKeys[k] && Object.keys(preKeys).length < 8)) {\npre.push(x.m);\npreKeys[k] = 1;\n}\n});\n} else {\nlet ownN = 0;\nstaticRows.forEach(function (x) {\nif (!x.m.lent && ownN < 8) { pre.push(x.m); ownN++; }\n});\n}\nif (!pre.length) return { error: '找不到候选宝可梦' };\nconst cfg = T.CONFIG.UNDERGROUND || {};\nconst gemPrices = Array.isArray(cfg.GEM_PRICE) && cfg.GEM_PRICE.length ? cfg.GEM_PRICE : [100, 170, 340, 1000, 5000];\nfunction lootOf(r, fb) {\nif (!r) return { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\nlet agg = null;\ntry { agg = U.lootSum({ res: r }, r.floors, r.loot); } catch (e) { }\nif (!agg) return { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\nconst items = agg.items || {};\nconst geodes = (agg.geodes || [0, 0, 0, 0, 0]).map(function (n) { return Number(n) || 0; });\nconst mult = 1 + Math.max(0, Math.min(0.5, Number(fb) || 0));\nconst money = (Number(agg.money) || 0) * mult, shards = (Number(agg.shards) || 0) * mult;\nlet value = shards + money / 5000;\ngeodes.forEach(function (n, t) {\nconst price = Number(gemPrices[Math.min(t, gemPrices.length - 1)]) || 0;\nvalue += n * price / 2;\n});\nconst rareCandy = (Number(items['rare-candy']) || 0) * mult;\nvalue += rareCandy * 20;\nreturn {\nvalue: Math.round(value * 100) / 100,\nmoney: money,\nshards: shards,\ngeodes: geodes,\nrareCandy: rareCandy,\nfossils: (agg.fossils || []).length,\nplates: (agg.plates || []).length\n};\n}\nfunction metric(x) {\nreturn Number(x.floors) || 0;\n}\nfunction lendCount(x) { var team = x && x.team ? x.team : (x && x.m ? [x.m] : []); return team.filter(function (m) { return m && m.lent; }).length; }\nfunction compare(a, b) {\nconst d = metric(b) - metric(a);\nif (d) return d;\nif (b.floors !== a.floors) return b.floors - a.floors;\nconst v = ((b.loot && b.loot.value) || 0) - ((a.loot && a.loot.value) || 0);\nif (v) return v;\nreturn lendCount(b) - lendCount(a);\n}\nconst soloseed = Number(args.seed) || 1;\nif (args._soloPlanOnly) return { _soloPlan: pre.map(function (m) { return { uid: m.uid }; }), _staticPlan: staticRows.map(function (x) { return { uid: x.m.uid, v: x.v }; }) };\nif (Array.isArray(args._soloEval)) { var sr = []; for (const item of args._soloEval) { var sm = null; for (var si = 0; si < G.S.mons.length; si++) if (G.S.mons[si].uid === item.uid) { sm = G.S.mons[si]; break; } if (!sm && lendMap[item.uid]) sm = lendMap[item.uid].mon; if (!sm) continue; var rr = null; try { rr = await U.simulate([sm], theme, start, soloseed); } catch (e) { } sr.push({ uid: item.uid, floors: Number(rr && rr.floors) || 0, loot: lootOf(rr, sm.lent && lendMap[sm.uid] ? lendMap[sm.uid].bonus : 0) }); } return { _soloRows: sr }; }\nif (args._quickValidate) { const vt = (args._validationTeam || []).map(function (u) { for (var mi = 0; mi < G.S.mons.length; mi++) if (G.S.mons[mi].uid === u) return G.S.mons[mi]; return lendMap[u] && lendMap[u].mon; }).filter(Boolean); if (vt.length !== 3) return { error: '复测队伍数据不完整' }; var vfb = 0; vt.forEach(function (m) { if (m.lent && lendMap[m.uid]) vfb = Math.max(vfb, Number(lendMap[m.uid].bonus) || 0); }); const vruns = []; const vtotal = (args._validationSeeds || []).length; for (const vs of (args._validationSeeds || [])) { var vr = null; try { vr = await U.simulate(vt, theme, start, Number(vs)); } catch (e) { } vruns.push({ floors: Number(vr && vr.floors) || 0, loot: lootOf(vr, vfb) }); if (report) report('复测种子 ' + vruns.length + '/' + vtotal + '…'); } return { bay: bay, theme: theme.key, themeTypes: theme.types || [], starts: starts, start: start, seed: soloseed, fb: vfb, borrowed: vt.filter(function (m) { return !!m.lent; }).length, avgRuns: vruns.length, seeds: (args._validationSeeds || []).map(Number), rawRuns: vruns, floorRuns: vruns.map(function (x) { return x.floors; }), valueRuns: vruns.map(function (x) { return x.loot.value; }), startBonus: Number((cfg.START_BONUS || {})[start]) || 1, left: left, candidates: 0, singles: 0, lendCandidates: [], ownCandidates: [], team: vt.map(function (m) { const lm = m.lent && lendMap[m.uid] ? lendMap[m.uid] : null; return { uid: m.uid, id: m.id, level: m.level, rank: Number(m.rank) || 0, shiny: !!m.shiny, taste: m.taste || null, lent: !!m.lent, fromName: lm ? lm.friendName : '', friendLevel: lm ? lm.level : 0, lootBonus: lm ? lm.bonus : 0, lootBonusPct: lm ? lm.pct : 0 }; }) }; }\nconst seed = Number(args.seed) || 1;\nconst solo = [];\nif (report) report('准备候选宝可梦…');\nlet soloDone = 0;\nfor (const m of pre) {\nlet r = null; var smp = args._soloResults && args._soloResults[m.uid]; if (smp) { solo.push({ m: m, floors: Number(smp.floors) || 0, loot: smp.loot }); } else { try { r = await U.simulate([m], theme, start, seed); } catch (e) { } solo.push({ m: m, floors: Number(r && r.floors) || 0, loot: lootOf(r, m.lent && lendMap[m.uid] ? lendMap[m.uid].bonus : 0) }); }\nsoloDone++;\nif (report) report('单种子初筛候选宝可梦 ' + soloDone + '/' + pre.length + '…');\n}\nsolo.sort(compare);\nconst teams = [], seenTeams = {};\nfunction addTeam(list) {\nif (!validTeam(list)) return;\nconst id = list.map(function (m) { return m.uid; }).join('|');\nif (seenTeams[id]) return;\nseenTeams[id] = 1;\nteams.push(list.slice());\n}\nconst topOwn = [];\nfor (const x of solo) {\nif (topOwn.length >= 5 || topOwn.some(function (y) { return teamKey(y) === teamKey(x.m); })) continue;\ntopOwn.push(x.m);\n}\nconst staticLends = staticRows.filter(function (x) { return !!x.m.lent; }).map(function (x) { return x.m; });\nconst ownTop = topOwn.slice();\nconst topLend = [];\nconst twins = [], dominatedTwins = {};\nconst preferFriends = !!args.preferFriends, preferTolerance = 0.03;\nfor (let ti = 0; ti < ownTop.length; ti++) {\nconst ts = staticLends.filter(function (m) { return combatTwin(ownTop[ti], m); });\nlet ownStats = null, ownPower = 0;\ntry { ownStats = G.statsOf(ownTop[ti]); for (const key of ['hp', 'atk', 'def', 'spa', 'spd', 'spe']) ownPower += Number(ownStats[key]) || 0; } catch (e) { }\nfor (const m of ts) {\nlet notLower = true, notHigher = true, power = 0;\ntry {\nconst ms = G.statsOf(m);\nfor (const key of ['hp', 'atk', 'def', 'spa', 'spd', 'spe']) { const a = Number(ms[key]) || 0, b = Number(ownStats[key]) || 0; if (a < b) notLower = false; if (a > b) notHigher = false; power += a; }\n} catch (e) { notLower = false; notHigher = false; }\nconst lm = lendMap[m.uid] || {};\nif (!notLower && notHigher && !(preferFriends && ownPower > 0 && power >= ownPower * (1 - preferTolerance))) { dominatedTwins[m.uid] = 1; continue; }\ntwins.push({ at: ti, m: m, power: power, level: Number(lm.level) || 0, bonus: Number(lm.bonus) || 0 });\n}\n}\nlet preferred = null;\nif (preferFriends && twins.length) {\ntwins.sort(function (a, b) { return b.level - a.level || b.bonus - a.bonus || b.power - a.power || a.at - b.at; });\npreferred = twins[0];\ntopOwn[preferred.at] = preferred.m;\ntopLend.push(preferred.m);\n} else {\ntwins.sort(function (a, b) { return b.power - a.power || b.level - a.level || b.bonus - a.bonus; });\nfor (const tw of twins) { if (topLend.length >= 3) break; topLend.push(tw.m); }\nfor (const m of staticLends) { if (topLend.length >= 3) break; if (topLend.indexOf(m) < 0 && !dominatedTwins[m.uid]) topLend.push(m); }\n}\nif (solo.length + topLend.length < 3) return { error: '可用于模拟的宝可梦不足 3 只' };\nfor (let i = 0; i < topOwn.length; i++) {\nfor (let j = i + 1; j < topOwn.length; j++) {\nfor (let k = j + 1; k < topOwn.length; k++) { if (!preferred || [topOwn[i], topOwn[j], topOwn[k]].indexOf(preferred.m) >= 0) addTeam([topOwn[i], topOwn[j], topOwn[k]]); }\n}\n}\nfor (const b of topLend) {\nconst lim = Math.min(3, topOwn.length);\nfor (let i = 0; i < lim; i++) for (let j = i + 1; j < lim; j++) addTeam([b, topOwn[i], topOwn[j]]);\n}\nif (!teams.length && !preferred) {\nfor (let i = 0; i < solo.length && !teams.length; i++) {\nfor (let j = i + 1; j < solo.length && !teams.length; j++) {\nfor (let k = j + 1; k < solo.length && !teams.length; k++) addTeam([solo[i].m, solo[j].m, solo[k].m]);\n}\n}\n}\nconst staticTeam = [];\nfor (const x of staticRows) {\nif (staticTeam.length >= 3) break;\nif (staticTeam.some(function (y) { return teamKey(y) === teamKey(x.m) || apart(y, x.m); })) continue;\nstaticTeam.push(x.m);\n}\nif (!preferred) addTeam(staticTeam);\nif (teams.length < 3) {\nconst fallbackPool = [], fallbackSeen = {};\nsolo.forEach(function (x) { if (x && x.m && !fallbackSeen[x.m.uid]) { fallbackSeen[x.m.uid] = 1; fallbackPool.push(x.m); } });\nstaticRows.forEach(function (x) { if (x && x.m && !fallbackSeen[x.m.uid]) { fallbackSeen[x.m.uid] = 1; fallbackPool.push(x.m); } });\nfor (let si = 0; si < fallbackPool.length && teams.length < 3; si++) {\nconst chosen = [fallbackPool[si]];\nfor (let sj = si + 1; sj < fallbackPool.length && chosen.length < 3; sj++) {\nconst cand = fallbackPool[sj];\nlet ok = true;\nfor (const prev of chosen) { if (teamKey(prev) === teamKey(cand) || apart(prev, cand) || (prev.lent && cand.lent)) { ok = false; break; } }\nif (ok) chosen.push(cand);\n}\nif (chosen.length === 3) addTeam(chosen);\n}\n}\nif (!teams.length) return { error: '没有合法的三人队伍' };\nfunction teamFb(team) {\nlet b = 0;\nfor (const m of team) if (m.lent && lendMap[m.uid]) b = Math.max(b, lendMap[m.uid].bonus);\nreturn b;\n}\nif (Array.isArray(args._evalTeams)) { var _ov = []; args._evalTeams.forEach(function (uids) { var tm = (uids || []).map(function (u) { for (var mi = 0; mi < G.S.mons.length; mi++) if (G.S.mons[mi].uid === u) return G.S.mons[mi]; return lendMap[u] && lendMap[u].mon; }).filter(Boolean); if (validTeam(tm)) _ov.push(tm); }); teams.length = 0; teams.push.apply(teams, _ov); }\nif (args._scanOnly) return { _underScan: true, teams: teams.map(function (t) { return t.map(function (m) { return m.uid; }); }) };\nconst base = [];\nif (report) report('单种子初筛候选队伍 0/' + teams.length + '…');\nlet teamDone = 0;\nfor (const team of teams) {\nlet r = null;\ntry { r = await U.simulate(team, theme, start, seed); } catch (e) { }\nbase.push({ team: team, floors: Number(r && r.floors) || 0, loot: lootOf(r, teamFb(team)) });\nteamDone++;\nif (report) report('单种子初筛候选队伍 ' + teamDone + '/' + teams.length + '…');\n}\nif (args._screenOnly) return { _underScreen: true, rows: base.map(function (x) { return { uids: x.team.map(function (m) { return m.uid; }), floors: Number(x.floors) || 0, loot: x.loot, borrowed: x.team.filter(function (m) { return !!m.lent; }).length }; }) };\nbase.sort(compare);\nconst finalists = base.slice(0, 3);\nconst validationSeeds = [];\nfor (let i = 0; i < runCount; i++) validationSeeds.push(i + 2);\nconst final = [];\nlet finalistNo = 0;\nfor (const f of finalists) {\nfinalistNo++;\nconst runs = [];\nconst ffb = teamFb(f.team);\nif (report) report('复测前' + finalists.length + '名 · 第' + finalistNo + '/' + finalists.length + '名 · 0/' + runCount + '次…');\nlet validationDone = 0;\nfor (const vs of validationSeeds) {\nlet r = null;\ntry { r = await U.simulate(f.team, theme, start, vs); } catch (e) { }\nruns.push({ floors: Number(r && r.floors) || 0, loot: lootOf(r, ffb) });\nvalidationDone++;\nif (report) report('复测前' + finalists.length + '名 · 第' + finalistNo + '/' + finalists.length + '名 · ' + validationDone + '/' + runCount + '次…');\n}\nif (!runs.length) continue;\nlet sumFloors = 0, sumSqFloors = 0, sumValue = 0, sumSqValue = 0, worst = Infinity, bestFloors = 0, worstValue = Infinity;\nconst avgLoot = { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\nfor (const run of runs) {\nsumFloors += run.floors;\nsumSqFloors += run.floors * run.floors;\nsumValue += run.loot.value;\nsumSqValue += run.loot.value * run.loot.value;\nworst = Math.min(worst, run.floors);\nbestFloors = Math.max(bestFloors, run.floors);\nworstValue = Math.min(worstValue, run.loot.value);\navgLoot.value += run.loot.value;\navgLoot.money += run.loot.money;\navgLoot.shards += run.loot.shards;\navgLoot.rareCandy += run.loot.rareCandy;\navgLoot.fossils += run.loot.fossils;\navgLoot.plates += run.loot.plates;\nfor (let gi = 0; gi < avgLoot.geodes.length; gi++) avgLoot.geodes[gi] += run.loot.geodes[gi] || 0;\n}\nconst avgFloors = Math.round(sumFloors / runs.length * 10) / 10;\nconst meanFloorsRaw = sumFloors / runs.length;\nconst meanValueRaw = sumValue / runs.length;\nconst stdFloorsRaw = Math.sqrt(Math.max(0, sumSqFloors / runs.length - meanFloorsRaw * meanFloorsRaw));\nconst stdValueRaw = Math.sqrt(Math.max(0, sumSqValue / runs.length - meanValueRaw * meanValueRaw));\nconst stdFloors = Math.round(stdFloorsRaw * 10) / 10;\nconst stdValue = Math.round(stdValueRaw * 100) / 100;\nconst riskFloorsRaw = meanFloorsRaw - 0.5 * stdFloorsRaw;\nconst riskValueRaw = meanValueRaw - 0.5 * stdValueRaw;\nconst riskFloors = Math.round(riskFloorsRaw * 10) / 10;\nconst riskValue = Math.round(riskValueRaw * 100) / 100;\navgLoot.value = Math.round(avgLoot.value / runs.length * 100) / 100;\navgLoot.money = Math.round(avgLoot.money / runs.length);\navgLoot.shards = Math.round(avgLoot.shards / runs.length * 10) / 10;\navgLoot.rareCandy = Math.round(avgLoot.rareCandy / runs.length * 10) / 10;\navgLoot.fossils = Math.round(avgLoot.fossils / runs.length * 10) / 10;\navgLoot.plates = Math.round(avgLoot.plates / runs.length * 10) / 10;\navgLoot.geodes = avgLoot.geodes.map(function (n) { return Math.round(n / runs.length * 10) / 10; });\navgLoot.bonus = ffb;\nfinal.push({\nteam: f.team, start: start, avgRuns: runs.length, seeds: validationSeeds.slice(),\nfloors: avgFloors, avgFloors: avgFloors, worst: worst, bestFloors: bestFloors,\nworstValue: Math.round(worstValue * 100) / 100, loot: avgLoot, fb: ffb,\nstdFloors: stdFloors, stdValue: stdValue, riskFloors: riskFloors, riskValue: riskValue,\nrisk: riskFloorsRaw,\nfloorRuns: runs.map(function (x) { return x.floors; }),\nvalueRuns: runs.map(function (x) { return x.loot.value; })\n});\n}\nfinal.sort(function (a, b) { var d = (Number(b.risk) || 0) - (Number(a.risk) || 0); if (d) return d; d = b.floors - a.floors; if (d) return d; d = ((b.loot && b.loot.value) || 0) - ((a.loot && a.loot.value) || 0); if (d) return d; return lendCount(b) - lendCount(a); });\nconst best = final[0];\nif (!best) return { error: '模拟没有返回结果' };\nconst startBonus = Number((cfg.START_BONUS || {})[best.start]) || 1;\nreturn {\nbay: bay,\ntheme: theme.key,\nthemeTypes: theme.types || [],\nstarts: starts,\nstart: start,\nseed: seed,\nfloors: best.floors,\nworst: best.worst,\nbestFloors: best.bestFloors,\nworstValue: best.worstValue,\nstdFloors: best.stdFloors, stdValue: best.stdValue, riskFloors: best.riskFloors, riskValue: best.riskValue,\nriskScore: best.risk, riskPenalty: 0.5, ranked: final.map(function (x) { return { team: x.team.map(function (m) { return m.uid; }), floors: x.floors, worst: x.worst, stdFloors: x.stdFloors, riskFloors: x.riskFloors, lootValue: x.loot.value, stdValue: x.stdValue, riskValue: x.riskValue, risk: x.riskFloors }; }),\nfb: Number(best.fb) || 0,\nborrowed: best.team.filter(function (m) { return !!m.lent; }).length, preferFriends: preferFriends, preferTolerance: preferFriends ? preferTolerance : 0,\ncandidates: teams.length, singles: pre.length, lendCandidates: topLend.map(function (m) { return m.uid; }), ownCandidates: ownTop.map(function (m) { return m.uid; }),\navgRuns: best.avgRuns,\nseeds: best.seeds,\nfloorRuns: best.floorRuns,\nvalueRuns: best.valueRuns,\nstartBonus: startBonus,\nloot: best.loot,\nlootValue: best.loot.value,\nleft: left,\nteam: best.team.map(function (m) {\nconst lm = m.lent && lendMap[m.uid] ? lendMap[m.uid] : null;\nreturn { uid: m.uid, id: m.id, level: m.level, rank: Number(m.rank) || 0, shiny: !!m.shiny, taste: m.taste || null, lent: !!m.lent, fromName: lm ? lm.friendName : '', friendLevel: lm ? lm.level : 0, lootBonus: lm ? lm.bonus : 0, lootBonusPct: lm ? lm.pct : 0 };\n})\n};\n}\nasync function candyOptimize(args, report) {\nconst T = W.T, G = T.Game, A = T.Adventure, CR = T.CandyRun, C = T.CONFIG;\nconst day = String(args.day || '');\nconst type = String(args.type || '');\nif (!day || !CR || !Array.isArray(CR.TYPES) || CR.TYPES.indexOf(type) < 0) {\nreturn { error: '无法读取当天糖果工厂数据' };\n}\nconst ctx = { day: day, type: type };\nconst saveKey = (C.SAVE_KEY || 'gachamon-save-v1');\nW.store.set(saveKey, W.saveStr);\nG.load();\nconst shardTotal = Math.max(1, Number(args.shards) || 1), shardIndex = Math.max(0, Math.min(shardTotal - 1, Number(args.shard) || 0));\nconst candySeed = Number(args.seed) || 1, candySeeds = Array.isArray(args.seeds) && args.seeds.length ? args.seeds.map(Number) : [candySeed], finalistKeys = Array.isArray(args.finalists) ? args.finalists.map(function (x) { return Array.isArray(x) ? x.join('|') : String(x); }) : null;\nconst teamKey = function (m) {\ntry { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\ntry { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\ntry { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\nreturn (m.shiny ? 'shiny:' : 'mon:') + m.id;\n};\nfunction apart(a, b) { try { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; } }\nfunction metaOf(m) {\nreturn { uid: m.uid, id: m.id, level: m.level, rank: Number(m.rank) || 0, shiny: !!m.shiny, taste: m.taste || null };\n}\nconst avail = G.S.mons.filter(function (m) {\nif (!m || !m.uid || !m.id) return false;\ntry { if (CR.allowed && !CR.allowed(m)) return false; } catch (e) { }\nreturn true;\n});\nif (avail.length < 6) return { error: '当前可用宝可梦不足 6 只' };\nconst byUid = {};\navail.forEach(function (m) { byUid[m.uid] = m; });\nconst candidates = [];\nif (!finalistKeys || !finalistKeys.length) {\nconst sampleFloors = [1, 20, 40, 60, 80, 100, 120];\nconst candyStep = Math.max(1, Number(C.CANDY_RUN && C.CANDY_RUN.STEP) || 5);\nconst realTargetFloors = sampleFloors.map(function (f) { return f > 1 && f % candyStep === 0 ? f - 1 : f; });\nconst targets = [];\nfor (const f of realTargetFloors) {\nlet fl = null;\ntry { fl = CR.floorOf(f, ctx); } catch (e) { }\nif (!fl) continue;\nfor (const pair of fl.team) targets.push({ id: pair[0], level: pair[1], rank: fl.rank, statMult: fl.statMult, boss: false });\n}\nconst staticRows = avail.map(function (m) {\nlet v = 0;\nfor (const target of targets) {\ntry { v += Number((A.counterParts(m, target).value) || 0); } catch (e) { }\n}\nreturn { m: m, v: v };\n});\nstaticRows.sort(function (a, b) { return b.v - a.v; });\nconst pool = [];\nconst seenPool = {};\nfor (const row of staticRows) {\nconst key = teamKey(row.m);\nif (seenPool[key]) continue;\nif (pool.some(function (x) { return apart(row.m, x.m); })) continue;\nseenPool[key] = 1;\npool.push(row);\nif (pool.length >= 18) break;\n}\nif (pool.length < 6) return { error: '可组队的宝可梦不足 6 只' };\nfunction validUids(uids) {\nif (!Array.isArray(uids) || uids.length !== 6) return false;\nconst u = {}, k = {};\nconst picked = [];\nfor (const uid of uids) {\nconst m = byUid[uid];\nif (!m || u[uid]) return false;\nconst key = teamKey(m);\nif (k[key]) return false;\nif (picked.some(function (y) { return apart(m, y); })) return false;\nu[uid] = 1; k[key] = 1; picked.push(m);\n}\nreturn true;\n}\nconst seenCand = {};\nfunction addCandidate(uids, source) {\nif (!validUids(uids)) return;\nconst key = uids.join('|');\nif (seenCand[key]) return;\nseenCand[key] = 1;\ncandidates.push({ uids: uids.slice(), source: source });\n}\nconst combos = [];\nconst L = pool.length;\nfor (let a = 0; a < L - 5; a++) for (let b = a + 1; b < L - 4; b++)\nfor (let c = b + 1; c < L - 3; c++) for (let d = c + 1; d < L - 2; d++)\nfor (let e = d + 1; e < L - 1; e++) for (let f = e + 1; f < L; f++) {\nconst rows = [pool[a], pool[b], pool[c], pool[d], pool[e], pool[f]];\nlet score = 0;\nfor (const row of rows) score += row.v;\ncombos.push({ rows: rows, score: score });\n}\ncombos.sort(function (x, y) { return y.score - x.score; });\nfor (const combo of combos.slice(0, 8)) {\naddCandidate(combo.rows.map(function (row) { return row.m.uid; }), 'static');\n}\nconst rawRows = avail.map(function (m) {\nconst dex = (T.DEX || (T.Game && T.Game.DEX) || {})[m.id] || {};\nconst stats = dex.stats || {};\nlet base = 0;\nfor (const k in stats) base += Number(stats[k]) || 0;\nconst rank = Number(m.rank) || 0;\nconst shiny = m.shiny ? 1 + (Number(C.SHINY_STAT_BONUS) || 0) : 1;\nconst rankMul = Math.pow(Number(C.RANK_STAT) || 1, rank);\nconst level = Math.min(Number(m.level) || 100, 100);\nreturn { m: m, score: base * shiny * rankMul * level };\n});\nrawRows.sort(function (a, b) { return b.score - a.score; });\nconst rawTeam = [];\nconst seenRaw = {};\nfor (const row of rawRows) {\nconst key = teamKey(row.m);\nif (seenRaw[key]) continue;\nif (rawTeam.some(function (y) { return apart(row.m, y); })) continue;\nseenRaw[key] = 1;\nrawTeam.push(row.m);\nif (rawTeam.length >= 6) break;\n}\nif (rawTeam.length === 6) addCandidate(rawTeam.map(function (m) { return m.uid; }), 'raw');\nconst currentUids = ((G.S.eventTeams && G.S.eventTeams.candy) || []).slice(0, 6);\nif (currentUids.length === 6 && currentUids.every(function (uid) { return !!byUid[uid]; })) {\naddCandidate(currentUids, 'current');\n}\nif (!candidates.length) return { error: '找不到可评估的六人队伍' };\nif (args._catalogOnly) return { _candyCatalog: candidates.map(function (c) { return { uids: c.uids, source: c.source }; }) };\n} else {\nfinalistKeys.forEach(function (key, i) {\nconst uids = String(key).split('|');\nif (uids.length !== 6) return;\nconst oi = args._evalIndex != null && isFinite(Number(args._evalIndex)) ? Number(args._evalIndex) : i;\ncandidates.push({ uids: uids.slice(), source: String(args._evalSource || 'static'), idx: oi });\n});\n}\n\nfunction mulberry32(a) {\nreturn function () {\na |= 0; a = a + 0x6D2B79F5 | 0;\nlet t = Math.imul(a ^ a >>> 15, 1 | a);\nt = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;\nreturn ((t ^ t >>> 14) >>> 0) / 4294967296;\n};\n}\nfunction seedRng(seed) {\nconst s = (Number(seed) || 1) >>> 0;\nG.random = mulberry32(s);\nMath.random = mulberry32((s ^ 0x9e3779b9) >>> 0);\nG.awayDice = function () { return mulberry32((s ^ 0x85ebca6b) >>> 0); };\n}\nfunction simulate(teamUids, seed) {\nW.store.set(saveKey, W.saveStr);\nG.load();\nconst team = teamUids.map(function (uid) { return G.S.mons.find(function (m) { return m.uid === uid; }); }).filter(Boolean);\nif (team.length !== 6) return { error: '队伍成员不可用' };\nconst meta = team.map(metaOf);\nseedRng(seed);\nconst oldBest = Number(G.S.candy && G.S.candy.best) || 0;\nif (G.S.adv) {\nG.S.adv.tower = null;\nG.S.adv.battle = null;\nG.S.adv.pending = null;\nG.S.adv.node = 0;\nG.S.adv.nodes = [];\n}\nG.S.candy = {\nv: 3, total: {}, best: oldBest, played: day, runs: 1,\nrun: {\nday: day, type: type, from: 1, floor: 1, ms: 0, at: G.time(), got: {}, skipPaid: true,\nmons: team.map(function (m) {\nreturn {\nuid: 'c:' + m.uid, src: m.uid, id: m.id, level: Math.min(Number(m.level) || 100, 100),\nxp: 0, shiny: !!m.shiny,\n...(m.rank ? { rank: m.rank } : {}),\n...(m.taste ? { taste: m.taste } : {})\n};\n})\n}\n};\nif (!A.startTower(true, 'candy', 1)) return { error: '无法启动糖果工厂模拟' };\nconst chunks = 48;\nfor (let i = 0; i < chunks; i++) {\nA.simulate(600000);\nif (!CR.run()) break;\n}\nconst last = CR.last && CR.last();\nconst run = CR.run && CR.run();\nconst floors = last ? (Number(last.floor) || 0) : (run ? Math.max(0, (Number(run.floor) || 1) - 1) : 0);\nreturn { floors: floors, team: meta };\n}\nfunction progress(label) { if (report) report(label); }\nfunction finish(result) {\nW.store.set(saveKey, W.saveStr);\nG.load();\nresult.day = day;\nresult.type = type;\nreturn result;\n}\nlet best = null, currentFloor = null, evaluated = [];\nconst total = candidates.length; let tested = 0, bestIndex = -1; let assigned = 0;\nconst work = candidates.map(function (c, i) { return { c: c, idx: c.idx != null ? c.idx : i }; }).filter(function (x) { return !finalistKeys || finalistKeys.indexOf(x.c.uids.join('|')) >= 0; });\nfor (let wi = 0; wi < work.length; wi++) if (wi % shardTotal === shardIndex) assigned += candySeeds.length;\nfor (let wi = shardIndex; wi < work.length; wi += shardTotal) {\nconst c = work[wi].c, idx = work[wi].idx;\nfor (const sd of candySeeds) {\nconst r = simulate(c.uids, sd); tested++;\nif (!r.error) evaluated.push({ uids: c.uids, floors: r.floors, source: c.source, idx: idx, team: r.team, seed: sd });\nif (!r.error) { if (c.source === 'current') currentFloor = r.floors; if (!best || r.floors > best.floors) { best = { floors: r.floors, team: r.team, source: c.source }; bestIndex = idx; } }\nprogress('并行候选 ' + tested + '/' + assigned + '…');\n}\n}\nif (!best) return (args.shards || finalistKeys) ? { emptyShard: true, shardIndex: shardIndex, totalCandidates: total, _candidates: evaluated } : { error: '糖果工厂模拟没有返回结果' };\nreturn finish({\nmode: 'quick', floors: best.floors, minFloor: best.floors, maxFloor: best.floors,\nruns: 1, tested: tested, finalists: tested, currentFloor: currentFloor, shardIndex: shardIndex, bestIndex: bestIndex, totalCandidates: total, seed: candySeed, _candidates: evaluated,\nteam: best.team\n});\n}\nasync function blocOptimize(args, report) {\nconst T = W.T, G = T.Game, B = T.BlocBoss, A = T.Adventure, C = T.CONFIG;\nconst day = String(args.day || '');\nconst bossId = Number(args.boss) || 0;\nconst taste = String(args.taste || '');\nif (!day || !bossId || !taste || !B || !B.plan || !B.bossAt || !B.allowed) {\nreturn { error: '无法读取宝可方块首领数据' };\n}\nconst cfg = C.BLOC_BOSS || {};\nconst teamSize = Number(cfg.TEAM) || 10;\nW.store.set(C.SAVE_KEY || 'gachamon-save-v1', W.saveStr);\nG.load();\nif (report) report('读取游戏数据…');\nconst steps = B.stepsOf ? B.stepsOf(taste) : (taste === ((cfg.MULTI || {}).TASTE) ? cfg.MULTI.STEPS : cfg.STEPS);\nif (!Array.isArray(steps) || !steps.length) return { error: '无法读取宝可方块阶段数据' };\nconst dayObj = { day: day, boss: bossId, taste: taste };\nlet boss0 = null;\ntry { boss0 = B.bossAt(bossId, 0, taste); } catch (e) { }\nif (!boss0) return { error: '无法读取当日首领' };\nconst staticTarget = { id: bossId, level: 100, boss: false };\nconst all = (G.S.mons || []).filter(function (m) { return m && m.uid && m.id; });\nconst byUid = {};\nall.forEach(function (m) { byUid[m.uid] = m; });\nconst allowed = [];\nconst allowedMap = {};\nall.forEach(function (m) {\nlet ok = false;\ntry { ok = !!B.allowed(m); } catch (e) { }\nif (ok) { allowed.push(m); allowedMap[m.uid] = 1; }\n});\nconst rows = allowed.map(function (m) {\nlet actual = 0, game = 0;\ntry { actual = Number(A.counterParts(m, boss0).value) || 0; } catch (e) { }\ntry { game = Number(A.counterParts(m, staticTarget).value) || 0; } catch (e) { }\nreturn { m: m, actual: actual, game: game };\n});\nconst actualByUid = {}, gameByUid = {};\nrows.forEach(function (x) { actualByUid[x.m.uid] = x.actual; gameByUid[x.m.uid] = x.game; });\nfunction teamKey(m) {\ntry { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\ntry { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\ntry { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\nreturn (m.shiny ? 'shiny:' : 'mon:') + m.id;\n}\nfunction apart(a, b) {\ntry { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; }\n}\nfunction validTeam(team) {\nif (!Array.isArray(team) || team.length !== teamSize) return false;\nconst ids = {}, keys = {};\nfor (const m of team) {\nif (!m || !allowedMap[m.uid]) return false;\nif (ids[m.uid]) return false;\nids[m.uid] = 1;\nconst k = teamKey(m);\nif (keys[k]) return false;\nkeys[k] = 1;\n}\nfor (let i = 0; i < team.length; i++) for (let j = 0; j < i; j++) {\nif (apart(team[i], team[j])) return false;\n}\nreturn true;\n}\nfunction metaOf(m) {\nreturn { uid: m.uid, id: m.id, level: Number(m.level) || 100, rank: Number(m.rank) || 0, shiny: !!m.shiny };\n}\nlet tested = 0;\nfunction rawPlan(team) {\nif (!team || !team.length) return null;\ntry {\nconst r = B.plan(team, dayObj);\nreturn {\nstep: Number(r.step) || 0, pct: Number(r.pct) || 0, dmg: Number(r.dmg) || 0,\ngot: Number(r.got) || 0, rb: Number(r.rb) || 0, dur: Number(r.dur) || 0,\nallKo: !!r.allKo\n};\n} catch (e) { return null; }\n}\nfunction ev(team, label) {\ntested++;\nif (report && (tested <= 3 || tested % 100 === 0)) report(label || ('模拟搜索 ' + tested + ' 个队伍…'));\nreturn rawPlan(team);\n}\nfunction better(a, b) {\nif (!a) return false;\nif (!b) return true;\nif (a.step !== b.step) return a.step > b.step;\nif (a.pct !== b.pct) return a.pct < b.pct;\nreturn a.dmg > b.dmg;\n}\nfunction hashStr(v) {\nlet h = 2166136261;\nfor (const ch of String(v)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);\nreturn h >>> 0;\n}\nfunction mulberry32(a) {\nreturn function () {\na |= 0; a = a + 0x6D2B79F5 | 0;\nlet t = Math.imul(a ^ a >>> 15, 1 | a);\nt = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;\nreturn ((t ^ t >>> 14) >>> 0) / 4294967296;\n};\n}\nfunction orderSearch(team, tries, label) {\nlet best = { team: team.slice(), plan: ev(team, label) };\nif (!best.plan) return best;\nfunction take(t) {\nconst p = ev(t, label);\nif (p && better(p, best.plan)) best = { team: t.slice(), plan: p };\n}\ntake(team.slice().reverse());\ntake(team.slice().sort(function (a, b) { return (actualByUid[b.uid] || 0) - (actualByUid[a.uid] || 0); }));\ntake(team.slice().sort(function (a, b) { return (actualByUid[a.uid] || 0) - (actualByUid[b.uid] || 0); }));\ntake(team.slice().sort(function (a, b) { return (gameByUid[b.uid] || 0) - (gameByUid[a.uid] || 0); }));\ntake(team.slice().sort(function (a, b) { return (gameByUid[a.uid] || 0) - (gameByUid[b.uid] || 0); }));\nconst rnd = mulberry32(hashStr(day + '|' + bossId + '|' + taste + '|' + team.map(function (m) { return m.uid; }).join('|')));\nfor (let n = 0; n < tries; n++) {\nconst t = team.slice();\nfor (let i = t.length - 1; i > 0; i--) {\nconst j = Math.floor(rnd() * (i + 1));\nconst x = t[i]; t[i] = t[j]; t[j] = x;\n}\ntake(t);\n}\nreturn best;\n}\nconst currentUids = ((G.S.eventTeams && G.S.eventTeams.bloc) || []).slice(0, teamSize);\nconst current = currentUids.map(function (u) { return byUid[u]; }).filter(Boolean);\nconst currentPlan = current.length ? ev(current, '模拟当前队伍…') : null;\nconst familyRows = [];\nconst seenFamily = {};\nrows.slice().sort(function (a, b) { return b.game - a.game; }).forEach(function (x) {\nlet k = null;\ntry { k = G.beingOf ? G.beingOf(x.m) : x.m.id; } catch (e) { k = x.m.id; }\nif (!k) k = x.m.id;\nif (seenFamily[k]) return;\nseenFamily[k] = 1;\nfamilyRows.push(x);\n});\nlet gameTeam = null;\nlet gameRows = familyRows.slice();\nfor (let it = 0; it < 4; it++) {\nconst objs = gameRows.map(function (x) {\nreturn {\nuid: x.m.uid, value: x.game, dot: 0, para: 0,\nlegend: !!(G.isLegend && G.isLegend(x.m.id))\n};\n});\nlet ids = [];\ntry { ids = A.counterTeam(objs, teamSize, Infinity); } catch (e) { ids = []; }\nconst tm = ids.map(function (u) { return byUid[u]; }).filter(Boolean);\nif (tm.length < teamSize) break;\nlet bad = null;\nfor (let i = 0; i < tm.length && !bad; i++) {\nfor (let j = 0; j < i; j++) {\nif (apart(tm[i], tm[j])) { bad = tm[i]; break; }\n}\n}\nif (!bad) { gameTeam = tm; break; }\ngameRows = gameRows.filter(function (x) { return x.m.uid !== bad.uid; });\n}\nconst gamePlan = gameTeam ? ev(gameTeam, '模拟游戏内一键优化…') : null;\nconst rawTeam = [];\nconst rawSeen = {};\nrows.slice().sort(function (a, b) { return b.actual - a.actual; }).forEach(function (x) {\nif (rawTeam.length >= teamSize) return;\nconst k = teamKey(x.m);\nif (rawSeen[k]) return;\nfor (const y of rawTeam) if (apart(x.m, y)) return;\nrawSeen[k] = 1;\nrawTeam.push(x.m);\n});\nfunction pack(team, plan, source) {\nreturn { source: source, team: team.map(metaOf), plan: plan };\n}\nfunction addBase(team, source) {\nif (!team || team.length !== teamSize || !validTeam(team)) return;\nconst key = team.map(function (m) { return m.uid; }).join('|');\nif (basesSeen[key]) return;\nbasesSeen[key] = 1;\nconst o = orderSearch(team, 60, '优化出阵顺序…');\nif (o.plan) bases.push({ team: o.team, plan: o.plan, source: source });\n}\nconst basesSeen = {};\nconst bases = [];\nif (current.length === teamSize) addBase(current, 'current');\nif (gameTeam) addBase(gameTeam, 'game');\nif (rawTeam.length === teamSize) addBase(rawTeam, 'raw');\nif (!bases.length) return { error: '没有可模拟的合法队伍' };\nbases.sort(function (a, b) { return better(a.plan, b.plan) ? -1 : better(b.plan, a.plan) ? 1 : 0; });\nlet best = { team: bases[0].team.slice(), plan: bases[0].plan, source: bases[0].source };\nconst poolMap = {};\nrows.slice().sort(function (a, b) { return b.actual - a.actual; }).slice(0, 40).forEach(function (x) { poolMap[x.m.uid] = x.m; });\nrows.slice().sort(function (a, b) { return b.game - a.game; }).slice(0, 40).forEach(function (x) { poolMap[x.m.uid] = x.m; });\ncurrent.forEach(function (m) { poolMap[m.uid] = m; });\nconst pool = Object.keys(poolMap).map(function (u) { return poolMap[u]; });\nfor (let bi = 0; bi < Math.min(2, bases.length); bi++) {\nlet curTeam = bases[bi].team.slice();\nlet curPlan = bases[bi].plan;\nconst rounds = bi === 0 ? 2 : 1;\nfor (let round = 0; round < rounds; round++) {\nfor (let slot = 0; slot < teamSize; slot++) {\nfor (const cand of pool) {\nif (curTeam.some(function (m) { return m.uid === cand.uid; })) continue;\nconst t = curTeam.slice();\nt[slot] = cand;\nif (!validTeam(t)) continue;\nconst p = ev(t, '换人搜索…');\nif (p && better(p, curPlan)) { curTeam = t; curPlan = p; }\n}\n}\nconst o = orderSearch(curTeam, 40, '优化出阵顺序…');\nif (o.plan && better(o.plan, curPlan)) { curTeam = o.team; curPlan = o.plan; }\nif (better(curPlan, best.plan)) best = { team: curTeam.slice(), plan: curPlan, source: bases[bi].source + ' search' };\n}\n}\nconst finalOrder = orderSearch(best.team, 100, '最终优化出阵顺序…');\nif (finalOrder.plan && better(finalOrder.plan, best.plan)) best = { team: finalOrder.team, plan: finalOrder.plan, source: best.source };\nreturn {\nday: day, boss: bossId, taste: taste, teamSize: teamSize, maxStep: steps.length - 1,\ncurrent: current.length ? pack(current, currentPlan, 'current') : null,\ngame: gameTeam && gamePlan ? pack(gameTeam, gamePlan, 'game') : null,\nbest: pack(best.team, best.plan, best.source),\ntested: tested\n};\n}\nasync function towerTrial(args, report) {\nconst T = W.T, G = T.Game, A = T.Adventure, Tr = T.Tower, C = T.CONFIG;\nif (!G || !A || !Tr || typeof A.startTower !== 'function' || typeof Tr.run !== 'function') return { error: '当前游戏版本缺少对战塔实跑接口' };\nif (typeof G.sandbox !== 'function' || typeof G.inSandbox !== 'function' || typeof A.ensure !== 'function' || typeof G.setDice !== 'function' || typeof G.awayDice !== 'function') return { error: '当前游戏版本缺少模拟沙盒接口' };\nconst saveKey = C.SAVE_KEY || 'gachamon-save-v1';\nconst total = Math.max(1, Math.min(20, Math.trunc(Number(args.runs) || 1)));\nconst maxFloors = Math.max(1, Math.min(1000, Math.trunc(Number(args.maxFloors) || 500)));\nconst maxSteps = Math.max(1000, Math.min(50000000, Math.trunc(Number(args.maxSteps) || 20000000)));\nconst baseSeed = (Number(args.seed) || (((Date.now() ^ ((Math.random() * 4294967295) >>> 0)) >>> 0) || 1)) >>> 0;\nconst samples = [];\ntry {\nfor (let ri = 0; ri < total; ri++) {\nW.store.set(saveKey, W.saveStr);\nG.load();\nlet baseState;\ntry { baseState = JSON.parse(JSON.stringify(G.S)); } catch (e) { return { error: '创建模拟沙盒状态失败', samples: samples }; }\nconst s = (baseSeed + Math.imul(ri + 1, 0x9e3779b1)) >>> 0;\nconst runRes = G.sandbox(baseState, () => {\nconst advNow = A.ensure();\nif (G.S.tower) G.S.tower.run = null;\nadvNow.tower = null; advNow.battle = null; advNow.pending = null; advNow.node = 0; advNow.nodes = [];\nlet dice = null;\ntry { dice = G.awayDice('pclt-tower:' + s); } catch (e) { dice = null; }\nif (!dice) return { error: '官方引擎未能初始化随机种子' };\nlet teamOrig = null, teamCacheRun = null, teamCacheKey = '', teamCacheVal = null;\ntry {\nG.setDice(dice);\ntry {\nconst origTeam = Tr.team;\nif (typeof origTeam === 'function') {\nteamOrig = origTeam;\nTr.team = function () {\nconst cur = Tr.run();\nif (!cur) return origTeam.apply(Tr, arguments);\nif (cur !== teamCacheRun) { teamCacheRun = cur; teamCacheKey = ''; teamCacheVal = null; }\nconst mons = cur.mons || [];\nlet dead = '';\nfor (let mi = 0; mi < mons.length; mi++) { const mm = mons[mi]; if (mm && mm.hp != null && Number(mm.hp) <= 0) dead += mi + ','; }\nconst key = (Number(cur.floor) || 0) + '|' + dead;\nif (key === teamCacheKey && teamCacheVal) return Array.isArray(teamCacheVal) ? teamCacheVal.slice() : teamCacheVal;\nconst out = origTeam.apply(Tr, arguments);\nteamCacheKey = key; teamCacheVal = Array.isArray(out) ? out.slice() : out;\nreturn out;\n};\n}\n} catch (e) { teamOrig = null; }\nlet ok = false;\ntry { ok = !!A.startTower(true); } catch (e) { ok = false; }\nlet startedRun = Tr.run();\nif (!ok || !startedRun) return { error: '官方引擎未能开始全盒爬塔' };\nconst started = Date.now(), clock0 = started;\nconst dt = (Number(C.ACTION_MS) || 2800) / Math.max(1, A.speed ? A.speed() : 1);\nlet t = 0, steps = 0, floors = 0, wins = 0, ended = false, capped = false, hitLimit = false;\nlet lastReportAt = Date.now(), lastReportFloor = 0;\nreport({ kind: 'tower-progress', run: ri + 1, total: total, floors: 0, left: Tr.left(), elapsedMs: 0, steps: 0, started: true });\nwhile (true) {\nif (floors >= maxFloors) { capped = true; break; }\nif (steps >= maxSteps) { hitLimit = true; break; }\ntry { G.setClock(clock0 + t); } catch (e) { }\nA.addTime(C.ACTION_MS);\nconst ev = A.step() || [];\nfor (let k = 0; k < ev.length; k++) {\nconst e = ev[k];\nif (e.type === 'victory') wins++;\nif (e.type === 'towerFloor') { const f = Number(e.floor) || 0; if (f > floors) floors = f; }\nif (e.type === 'towerEnd') ended = true;\n}\nsteps++;\nt += dt;\nconst curRun = Tr.run();\nif (curRun == null) { ended = true; break; }\nconst now = Date.now(), shownFloor = Math.max(floors, (Number(curRun.floor) || 1) - 1);\nif (shownFloor > lastReportFloor || now - lastReportAt >= 500) {\nlastReportFloor = shownFloor; lastReportAt = now;\nreport({ kind: 'tower-progress', run: ri + 1, total: total, floors: shownFloor, left: Tr.left(), elapsedMs: now - started, steps: steps });\n}\n}\nconst remainingRun = Tr.run();\nconst left = remainingRun && typeof Tr.left === 'function' ? Tr.left() : 0;\nconst elapsedMs = Date.now() - started;\nconst completed = ended && remainingRun == null;\nreturn { sample: { run: ri + 1, floors: floors, elapsedMs: elapsedMs, steps: steps, wins: wins, left: left, completed: completed, capped: capped, hitLimit: hitLimit } };\n} finally {\nif (teamOrig) { try { Tr.team = teamOrig; } catch (e) { } }\ntry { G.setDice(null); } catch (e) { }\n}\n});\nif (!runRes || runRes.error) return { error: (runRes && runRes.error) || '官方引擎未能开始全盒爬塔', samples: samples };\nconst sample = runRes.sample;\nsamples.push(sample);\nreport({ kind: 'tower-progress', run: ri + 1, total: total, floors: sample.floors, left: sample.left, elapsedMs: sample.elapsedMs, steps: sample.steps, finished: true, completed: sample.completed, capped: sample.capped, hitLimit: sample.hitLimit });\n}\nconst values = samples.map(function (x) { return x.floors; });\nconst sum = values.reduce(function (a, b) { return a + b; }, 0);\nreturn {\nruns: total, maxFloors: maxFloors, samples: samples,\navgFloor: Math.round(sum / Math.max(1, values.length) * 10) / 10,\nminFloor: Math.min.apply(null, values), maxFloor: Math.max.apply(null, values)\n};\n} finally {\ntry { W.store.set(saveKey, W.saveStr); G.load(); } catch (e) { }\n}\n}\nself.onmessage = async function (e) {\nconst m = e.data || {};\nif (m.type === 'init') {\ntry {\nif (m.id != null) self.postMessage({ id: m.id, type: 'progress', label: '加载游戏代码…' });\nloadGame(m.src, m.save, m.seed);\nlet sandboxOk = false;\ntry {\nconst T0 = W.T, G0 = T0.Game;\nif (G0 && typeof G0.sandbox === 'function' && typeof G0.inSandbox === 'function' && T0.Adventure && typeof T0.Adventure.ensure === 'function' && typeof G0.setDice === 'function') {\nsandboxOk = G0.sandbox({}, () => G0.inSandbox() === true) === true && G0.inSandbox() === false;\n}\n} catch (e) { sandboxOk = false; }\nself.postMessage({ id: m.id, ok: true, type: 'ready', sandbox: sandboxOk });\n} catch (err) {\nself.postMessage({ id: m.id, ok: false, type: 'error', error: String((err && err.message) || err) });\n}\n} else if (m.type === 'task') {\ntry {\nif (m.save) W.saveStr = m.save;\nif (m.name === 'simulate') {\nconst res = simTeam(m.args || {}, (done, total, wins) => self.postMessage({ id: m.id, type: 'progress', done: done, total: total, wins: wins }));\nself.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n} else if (m.name === 'under') {\nconst res = await underOptimize(m.args || {}, function (label) {\nself.postMessage({ id: m.id, type: 'progress', label: label });\n});\nself.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n} else if (m.name === 'candy') {\nconst res = await candyOptimize(m.args || {}, function (label) {\nself.postMessage({ id: m.id, type: 'progress', label: label });\n});\nself.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n} else if (m.name === 'bloc') {\nconst res = await blocOptimize(m.args || {}, function (label) {\nself.postMessage({ id: m.id, type: 'progress', label: label });\n});\nself.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n} else if (m.name === 'towerRun') {\nconst res = await towerTrial(m.args || {}, function (payload) {\nself.postMessage(Object.assign({ id: m.id, type: 'progress' }, payload));\n});\nself.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n} else {\nthrow new Error('未知任务');\n}\n} catch (err) {\nself.postMessage({ id: m.id, ok: false, type: 'error', error: String((err && err.message) || err) });\n}\n}\n};\n";
window.__pcltWorkerSrc = WORKER_SRC;
})();
(function () {
'use strict';
var NAMES = window.__pcltSpeciesNames || [];
var BOSS_CN = window.__pcltBossCn || {};
var FORM_CN = {};
function nm(id) {
id = Number(id) || 0;
if (id === 17201) return '刺刺耳皮丘';
try {
var API = getAPI(), F = API && API.FORMS;
if (F && F.isForm && F.isForm(id)) {
var base = F.baseOf(id);
var bn = NAMES[base - 1] || ('No.' + base);
var tag = F.tagOf ? String(F.tagOf(id) || '').toUpperCase() : '';
var lab = F.label ? String(F.label(id) || '') : '';
if (tag === 'P' || /^(Primo|原始)/i.test(lab)) return '原始' + bn;
if (tag === 'MX' || /^(Méga|Mega|超级).*X$/i.test(lab)) return '超级' + bn + 'Ｘ';
if (tag === 'MY' || /^(Méga|Mega|超级).*Y$/i.test(lab)) return '超级' + bn + 'Ｙ';
if (tag === 'M' || /^(Méga|Mega|超级)/i.test(lab)) return '超级' + bn;
return bn + (lab ? '·' + lab : '');
}
} catch (e) { }
try {
if (typeof window.__pcltFallbackName === 'function') {
var fb = window.__pcltFallbackName(id);
if (fb && !/^No\.\d+$/.test(String(fb))) return fb;
}
} catch (e) { }
return BOSS_CN[id] || FORM_CN[id] || NAMES[id - 1] || ('No.' + id);
}
try {
if (window.__pcltHookFreeze) { window.__pcltHookFreeze(Object, 'page'); } else {
var _freeze = Object.freeze;
Object.freeze = function (o) {
try {
if (o && typeof o === 'object' && o.Adventure && o.Game && o.POKEDEX && !window.__pcAPI) { if (window.__pcltSetApi) window.__pcltSetApi(o, 'page'); else if (!window.__pcltStrict) window.__pcAPI = o; }
} catch (e) { }
return _freeze.apply(Object, arguments);
};
}
} catch (e) { }
function getAPI() { return window.__pcAPI || null; }
window.__pcltBossCn = BOSS_CN;
window.__pcltFormCn = FORM_CN;
window.__pcltMonName = nm;
window.__pcltGetAPI = getAPI;
var CSS = [
'#pcra{position:fixed;z-index:2147483647;top:70px;left:16px;width:360px;font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}', '#pcra .body{padding:8px 10px 10px;max-height:66vh;overflow:auto}', '#pcra .row{padding:4px 2px;border-bottom:1px dashed rgba(255,255,255,.08)}', '#pcra .row .n{color:#e9eef5;font-size:12px}', '#pcra .row .n b{color:#ffd479;font-weight:600}', '#pcra .row .n small{color:#7d8798;margin-left:4px}', '#pcra .row .flav{font-size:10px;line-height:1.6;color:#aebed3;margin:1px 0 0 4px}', '#pcra .row .flav .tlabel{color:#9aabbe}', '#pcra .row .flav .noneval{color:#7d8798}', '#pcra .sup-help{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:4px;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font:700 11px/1 system-ui,"Microsoft YaHei",sans-serif;cursor:help;vertical-align:-1px;outline:none}', '#pcra .sup-help:hover,#pcra .sup-help:focus{border-color:#ffd479;color:#ffd479}', '#pcra-tip{display:none;position:fixed;z-index:2147483647;width:310px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:9px 11px;border-radius:8px;background:rgba(15,20,30,.98);border:1px solid rgba(127,169,232,.55);box-shadow:0 10px 26px rgba(0,0,0,.55);color:#c9d3e2;font:11px/1.55 system-ui,"Microsoft YaHei",sans-serif;white-space:normal;pointer-events:none}', '#pcra-tip .tip-h{margin-bottom:4px;color:#9fd0ff;font-weight:700;font-size:12px}', '#pcra-tip .tip-sub{padding:3px 0 2px;color:#9fb2cf;white-space:pre-wrap}', '#pcra .row .r{color:#c9d2df;font-size:12px;margin-top:1px}', '#pcra .row .r b{color:#ffd479;font-weight:600}', '#pcra .note{color:#7d8798;font-size:12px;line-height:1.6}',
'#pcra .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font:inherit;font-weight:600}', '#pcra .run[disabled]{opacity:.5;cursor:default}', '#pcra .run.apply{margin-top:4px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text)}', '#pcra .sim{padding:0 10px 10px}', '#pcra .sbtn{margin:6px 4px 0 0;background:#2f6fb3;color:#fff;border:0;border-radius:6px;padding:3px 8px;font-size:12px;cursor:pointer}', '#pcra .sbtn[disabled]{opacity:.5;cursor:default}', '#pcra .sbtn.start{background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text)}', '',
'#pcra .simout{max-height:22vh;overflow:auto}', '#pcra .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px;line-height:1.5}', '#pclt-mg .raid-host #pcra .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}', '#pcra .sp-ctl{position:sticky;top:0;z-index:4;margin:0 0 6px;padding:4px 0 2px;background:rgba(18,22,30,.985);border-bottom:1px solid rgba(255,255,255,.08)}', '#pcra .sp-row{display:flex;align-items:center;gap:6px;margin:4px 0}', '#pcra .sp-row label{flex:0 0 56px;color:#93a2b8;white-space:nowrap}', '#pcra .sp-sel{flex:1;min-width:0;font:12px system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:2px 4px;color-scheme:dark}', '#pcra .sp-sel option{background:#1b2130;color:#e9eef5}',
].join('');
var box, bodyEl, raidTipEl;
var MODE = 'raid';
var SUPER = { region: '', boss: '', diff: '', mode: '', runs: 100, autoSig: '' };
var SUPER_REGIONS = [['kanto', '关都'], ['johto', '城都'], ['hoenn', '丰缘'], ['sinnoh', '神奥'], ['unova', '合众'], ['kalos', '卡洛斯'], ['mega', '超级传说']];
var SUPER_DIFFS = [['0', '普通'], ['1', '精英1'], ['2', '精英2'], ['3', '精英3'], ['4', '精英4'], ['5', '精英5'], ['6', '异色']]; var SUPER_MODES = [['current', '当前队伍'], ['rec', '推荐队伍'], ['opt', '评分最高'], ['recp', '推荐队伍（输出优先）'], ['optp', '评分最高（输出优先）']];
function superRunsValue(v) { var n = Math.round(Number(v)); if (!isFinite(n)) n = 100; return Math.max(100, Math.min(1000, n)); }
var APPLY = { busy: false, error: '', notice: '' };
function escApply(v) {
return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
});
}
function raidHelp(tip, title) { return '<span class="sup-help" tabindex="0" role="button" data-tip="' + escApply(tip) + '"' + (title ? ' data-tip-title="' + escApply(title) + '"' : '') + ' aria-label="' + escApply(title || tip) + '">?</span>'; }
function hideRaidTip() { if (raidTipEl) raidTipEl.style.display = 'none'; }
function raidTipOpen() { return !!(raidTipEl && raidTipEl.style.display === 'block'); }
function showRaidTip(el) {
if (!raidTipEl) { raidTipEl = document.createElement('div'); raidTipEl.id = 'pcra-tip'; }
if (raidTipEl.parentNode !== document.documentElement) document.documentElement.appendChild(raidTipEl);
raidTipEl.innerHTML = ''; var tipTitle = el.getAttribute('data-tip-title'), tipBody = el.getAttribute('data-tip') || ''; if (tipTitle) { var tipHead = document.createElement('div'); tipHead.className = 'tip-h'; tipHead.textContent = tipTitle; raidTipEl.appendChild(tipHead); var tipText = document.createElement('div'); tipText.className = 'tip-sub'; tipText.textContent = tipBody; raidTipEl.appendChild(tipText); } else raidTipEl.textContent = tipBody; raidTipEl.style.display = 'block';
var r = el.getBoundingClientRect(), tw = raidTipEl.offsetWidth, th = raidTipEl.offsetHeight;
var left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + r.width / 2 - tw / 2));
var top = r.bottom + 6; if (top + th > window.innerHeight - 8) top = Math.max(8, r.top - th - 6);
raidTipEl.style.left = left + 'px'; raidTipEl.style.top = top + 'px';
}
function readSave() { try { return JSON.parse(localStorage.getItem('gachamon-save-v1')); } catch (e) { return null; } }
function superZoneList(region) {
try {
var API = getAPI(), L = API && API.LegendZones; if (!region) return []; if (!L) { window.__pcltSuperWaiting = true; return []; } window.__pcltSuperWaiting = false;
if (region === 'mega') { var mz = L.MEGA_ZONES || [], order = (API.MegaRaid && API.MegaRaid.BOSSES) || []; return order.length ? order.map(function (id) { for (var i = 0; i < mz.length; i++) if (Number(mz[i].id) === Number(id)) return mz[i]; return null; }).filter(Boolean) : mz.slice(); }
var out = [], deo = { 386: '普通形态', 38601: '攻击形态', 38602: '防御形态', 38603: '速度形态' };
(L.ZONES || []).filter(function (z) { return z.region === region; }).forEach(function (z) {
if (!Array.isArray(z.forms) || !z.forms.length) { out.push(z); return; }
var bn = nm(z.id);
z.forms.forEach(function (fid) { out.push(Object.assign({}, z, { id: Number(fid), zoneId: Number(z.id), formId: Number(fid), superLabel: bn + '（' + (deo[fid] || nm(fid)) + '）' })); });
});
(L.ROAM_ZONES || []).forEach(function (z) { if (z.region === region && z.roam) out.push(z); });
var FB = API.FORMS && API.FORMS.baseOf;
function sbase(x) { var id = Number(x.id) || 0; try { return Number(FB ? FB(id) : id) || id; } catch (e) { return id; } }
out.sort(function (a, b) { var ba = sbase(a), bb = sbase(b); return ba !== bb ? ba - bb : ((Number(a.formId) || Number(a.id)) - (Number(b.formId) || Number(b.id))); });
return out;
} catch (e) { return []; }
}
function superZone() { var list = superZoneList(SUPER.region); for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(SUPER.boss)) return list[i]; return null; }
function superDiffAllowed(z, d) {
if (!z) return false;
d = Number(d);
return !z.noElite || d === 0 || (d === 6 && !!z.chromaOf);
}
function superTarget() {
if (MODE !== 'super' || SUPER.diff === '') return null; var z = superZone(); if (!z) return null; var API = getAPI(), L = API && API.LegendZones, d = Number(SUPER.diff); if (!superDiffAllowed(z, d)) return null; var t = { id: Number(z.id) || 0, level: Number(z.level) || 100, boss: true, tag: '普通' };
var fid = Number(z.formId) || 0;
if (d > 0) { t.id = fid || Number(L && L.eliteFoe ? L.eliteFoe(z) : z.id) || t.id; t.level = 100; if (d === 6) { t.rank = 5; t.elite = 5; t.tag = '异色'; } else { t.rank = d; t.elite = d; t.tag = '精英 ' + d; } } else { t.id = fid || Number(L && L.foe ? L.foe(z) : z.id) || t.id; if (z.mega) { t.rank = 1; t.elite = 1; t.mcap = true; t.simTier = 7; } } t.borrowRegion = z.wb || z.mch ? '' : String(z.region || ''); return t;
}
function superCtx() { var z = superZone(), t = superTarget(); if (!z || !t) return null; var zid = Number(z.zoneId) || Number(z.id), keys = []; [zid, t.id].forEach(function (x) { var k = 'zone:' + x; if (keys.indexOf(k) < 0) keys.push(k); }); return { zoneId: zid, tier: t.simTier != null ? t.simTier : Number(SUPER.diff), keys: keys, foeId: t.id, virtual: true }; }
function superReset() { if (SIM.busy) stopSim(); OPT = null; SIM.results = {}; SIM.status = ''; SIM.kind = ''; SIM.outFirst = false; APPLY.error = ''; APPLY.notice = ''; }
function superEditorMatch(ed) {
var t = superTarget();
if (!ed || !t || SUPER.diff === '') return false;
if (Number(ed.bossId) !== Number(t.id)) return false;
var et = Number(ed.tier);
if (et === 7) return !!(t.mcap && Number(SUPER.diff) === 0);
return et === Number(SUPER.diff);
}
function superCurrentTeam() {
var t = superTarget(); if (!t) return [];
var ed = null; try { ed = detectEditor(); } catch (e) { }
if (ed && superEditorMatch(ed)) return (ed.team || []).slice();
var save = readSave() || {}, et = save.eventTeams || {}, z = superZone();
var keys = ['zone:' + t.id, 'zone:' + (z && (z.zoneId || z.id))];
for (var i = 0; i < keys.length; i++) { var a = et[keys[i]]; if (Array.isArray(a) && a.length) return a.slice(0, 6); }
return Array.isArray(save.team) ? save.team.slice(0, 6) : [];
}
function superCurrentMons() {
var uids = superCurrentTeam(), API = getAPI(), S = API && API.Game && API.Game.S, pool = (S && S.mons) || (readSave() || {}).mons || [], by = {};
pool.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
try { (window.__pcltLendMons ? window.__pcltLendMons() : []).forEach(function (m) { if (m && m.uid && m.lent && !by[m.uid]) by[m.uid] = m; }); uids.forEach(function (u) { if (by[u]) return; var m = API.Game.getMon ? API.Game.getMon(u) : null; if (m && m.id) by[u] = m; }); } catch (e) { }
return uids.map(function (u) { return by[u]; }).filter(function (m) { return m && m.id; });
}
function superAutoSync() { try { var API = getAPI(), ed = null; try { ed = detectEditor(); } catch (e) { } var reg = '', bid = '', diff = '', sig = ''; if (ed) { var raw = Number(ed.tier); if (raw === 7) raw = 0; if (raw >= 0 && raw <= 6) { for (var i = 0; i < SUPER_REGIONS.length && !reg; i++) { var rk = SUPER_REGIONS[i][0], lst = superZoneList(rk); for (var j = 0; j < lst.length; j++) { var ez = lst[j]; if (Number(ez.id) === Number(ed.bossId) && superDiffAllowed(ez, raw)) { reg = rk; bid = String(ez.id); diff = String(raw); sig = 'ed:' + ed.zoneId + '|' + ed.bossId + '|' + raw; break; } } } } } if (!reg) { var S = API && API.Game && API.Game.S, z = S && S.adv && S.adv.zone; if (z) { var zd = z.chroma ? '6' : z.mcap ? '0' : String(Number(z.elite) || 0); if (/^[0-6]$/.test(zd)) { for (var k = 0; k < SUPER_REGIONS.length && !reg; k++) { var rk2 = SUPER_REGIONS[k][0], lst2 = superZoneList(rk2); for (var j2 = 0; j2 < lst2.length; j2++) { var zz = lst2[j2]; if (Number(zz.id) === Number(z.id) && superDiffAllowed(zz, zd)) { reg = rk2; bid = String(zz.id); diff = zd; sig = 'zone:' + z.id + '|' + zd; break; } } } } } } if (!sig) { SUPER.autoSig = ''; return false; } if (SUPER.autoSig === sig) return false; SUPER.autoSig = sig; var same = String(SUPER.region) === String(reg) && String(SUPER.boss) === String(bid) && String(SUPER.diff) === String(diff); if (!same) { SUPER.region = reg; SUPER.boss = bid; SUPER.diff = diff; } if (!same || SUPER.mode !== 'rec') { superReset(); SUPER.mode = 'rec'; return true; } return false; } catch (e) { return false; } }
function superControlsHTML() {
var h = '<div class="sp-ctl">';
h += '<div class="sp-row"><label for="pcs-mode">模拟方式</label><select id="pcs-mode" class="sp-sel"><option value="">请选择模拟方式</option>';
SUPER_MODES.forEach(function (m) { h += '<option value="' + m[0] + '"' + (SUPER.mode === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; });
h += '</select></div></div>';
if (APPLY.error) h += '<div class="note" style="color:#ff8c8c">' + escApply(APPLY.error) + '</div>';
if (APPLY.notice) h += '<div class="note" style="color:#7fe0a0">' + escApply(APPLY.notice) + '</div>';
h += '<div class="rb-sim-slot"></div>';
return h;
}
function bindSuperControls() {
if (!bodyEl || MODE !== 'super') return;
var r = bodyEl.querySelector('#pcs-region'); if (r) r.onchange = function () { SUPER.region = r.value; SUPER.boss = ''; SUPER.diff = ''; superReset(); render(); renderSim(); };
var b = bodyEl.querySelector('#pcs-boss'); if (b) b.onchange = function () { SUPER.boss = b.value; SUPER.diff = ''; superReset(); render(); renderSim(); };
var d = bodyEl.querySelector('#pcs-diff'); if (d) d.onchange = function () { SUPER.diff = d.value; superReset(); render(); renderSim(); };
var m = bodyEl.querySelector('#pcs-mode'); if (m) m.onchange = function () { SUPER.mode = m.value; SIM.status = ''; APPLY.error = ''; APPLY.notice = ''; render(); renderSuperSim(); };

bindSuperStartButton(); bindSuperApplyButton(); }
function bossTarget(save) {
var z = (save && save.adv && save.adv.zone) || null;
if (!z) return null;
var API = getAPI();
var tier = Number(z.elite) || 0;
var id = Number(z.foe || z.id) || 0;
try {
if (tier && API && API.LegendZones && API.LegendZones.eliteFoe) {
var lz = API.LegendZones.get ? API.LegendZones.get(z.id) : null;
if (lz) id = Number(API.LegendZones.eliteFoe(lz)) || id;
}
} catch (e) { }
if (!id) return null;
var cap = tier ? 100 : (Number(z.level) || 100);
var target = { id: id, level: cap, boss: true };
if (tier) { target.rank = tier; target.elite = tier; }
target.tag = z.chroma ? '异色' : z.mcap ? '捕获' : (tier ? '精英 ' + tier : '');
return target;
}
var EDITOR_REV = null, EDITOR_REV_HAS_API = false;
function editorTextNorm(s) {
s = String(s || '').replace(/[\u200b-\u200d\ufeff\ufe0e\ufe0f]/g, '').replace(/\u00a0/g, ' ');
try { if (typeof s.normalize === 'function') s = s.normalize('NFC'); } catch (e) { }
return s.replace(/\s+/g, ' ').trim();
}
function editorSpriteId(head) {
try {
var img = head && (head.querySelector('.evt-leg img[data-id]') || head.querySelector('img[src*="assets/pokemon/"][data-id]') || head.querySelector('.evt-leg img'));
var raw = img ? img.getAttribute('data-id') : '';
var id = Number(raw);
if (isFinite(id) && id > 0) return id;
var src = img ? String(img.getAttribute('src') || '') : '';
var sm = src.match(/assets\/pokemon\/(\d+)(?:[-.\/]|$)/);
if (sm) { id = Number(sm[1]); if (isFinite(id) && id > 0) return id; }
} catch (e) { }
return 0;
}
function editorReverse() {
var API = getAPI(), hasApi = !!(API && API.Game && API.Game.DEX);
if (EDITOR_REV && (EDITOR_REV_HAS_API || !hasApi)) return EDITOR_REV;
var rev = [];
try {
for (var i = 1; i <= NAMES.length; i++) if (NAMES[i - 1]) rev.push([NAMES[i - 1], i]);
var DEX = hasApi ? API.Game.DEX : null;
if (DEX) {
for (var k in DEX) { var d = DEX[k]; if (d && d.name) rev.push([d.name, Number(k)]); }
}
var F = API && API.FORMS;
if (F && F.ids) {
var ids = [];
try { if (Array.isArray(F.ids)) ids = F.ids.slice(); else if (typeof F.ids.forEach === 'function') F.ids.forEach(function (x) { ids.push(x); }); } catch (e) { }
ids.forEach(function (id) { try { var n = nm(id); if (n && n.indexOf('No.') !== 0) rev.push([n, Number(id)]); } catch (e) { } });
}
} catch (e) { }
rev.forEach(function (row) { row.push(editorTextNorm(row[0])); });
rev.sort(function (a, b) { return b[2].length - a[2].length; });
EDITOR_REV = rev;
EDITOR_REV_HAS_API = hasApi;
return rev;
}
function detectEditor() {
try {
var root = document.getElementById('evt-pick');
if (!root || !root.classList.contains('open')) return null;
var head = document.getElementById('evt-pick-head');
if (!head) return null;
var fullText = editorTextNorm(head.textContent || '');
if (/Fabrique de Bonbons|Candy Factory|糖果工厂|Pokéblocs|宝可方块首领|Boss des Pokéblocs/i.test(fullText)) return null;
var h2 = head.querySelector('h2');
var rawText = editorTextNorm(h2 ? h2.textContent : head.textContent || '');
var rev = editorReverse(), found = null;
for (var i = 0; i < rev.length; i++) {
var n = rev[i][2] || editorTextNorm(rev[i][0]);
if (n && rawText.slice(-n.length) === n) { found = { name: rev[i][0], id: rev[i][1], len: n.length }; break; }
}
// macOS/Safari 或游戏改文本时，按名字匹配可能失败；优先用 .evt-leg 的精灵 data-id 兜底
var domId = editorSpriteId(head);
var bossId = found ? found.id : domId;
if (!bossId) return null;
var foundName = found ? found.name : '';
var label = found ? rawText.slice(0, rawText.length - found.len).trim() : rawText;
var tier = 0, m;
var isCapture = /捕获|捕捉|Capture|Raid/i.test(label);
if (/异色|Chroma|Chromatique|[✨✦]/i.test(label)) {
tier = 6;
} else if ((m = label.match(/(?:精英|Élite|Elite)\s*([1-5IVX]+)/i))) {
var s2 = m[1].toUpperCase(); var mp = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
tier = mp[s2] || parseInt(s2, 10) || 0;
} else if (isCapture) {
tier = 7;
}
var lvl = 100;
try { var lv = head.querySelector('.evt-lv'); var lm = lv && lv.textContent.match(/(\d+)/); if (lm) lvl = Number(lm[1]) || 100; } catch (e) { }
var API = getAPI(), F = API && API.FORMS;
var zoneId = bossId;
if (!isCapture) {
try { if (F && F.baseOf) { var b = F.baseOf(bossId); if (b) zoneId = b; } } catch (e) { }
}
var team = [];
try {
var cells = [].slice.call(root.querySelectorAll('#evt-team .slot[data-uid], #evt-team [data-uid]'));
cells.sort(function (a, b) {
var sa = Number(a.getAttribute('data-slot')), sb = Number(b.getAttribute('data-slot'));
if (isNaN(sa) || isNaN(sb)) return 0;
return sa - sb;
});
cells.forEach(function (el) {
var u = el.getAttribute('data-uid'); if (u && team.indexOf(u) < 0) team.push(u);
});
} catch (e) { }
var keys = [];
[zoneId, bossId].forEach(function (x) { var k = 'zone:' + x; if (keys.indexOf(k) < 0) keys.push(k); });
return { bossId: bossId, name: foundName || nm(bossId), label: label, tier: tier, zoneId: zoneId, level: lvl, team: team, keys: keys };
} catch (e) { return null; }
}
function editorTarget(ed) {
var t = { id: ed.bossId, level: ed.level, boss: true };
var tt = ed.tier, tag = '';
if (tt === 6) { tt = 5; tag = '异色'; }      // Chroma uses elite 5 in the actual battle state
else if (tt === 7) { tt = 1; tag = '捕获'; } // Mega capture uses elite 1 in the actual battle state
else if (tt) { tag = '精英 ' + tt; }
if (tt) { t.rank = tt; t.elite = tt; }
t.tag = tag;
return t;
}
var LAST_RAID_EDITOR = null;
function captureRaidEditor(ed) {
if (ed === undefined) ed = detectEditor();
if (!ed) return null;
LAST_RAID_EDITOR = ed;
return ed;
}
function damageOf(mon, target, API) {
var G = API.Game, C = API.CONFIG || {};
var boss = Object.assign({}, target, { foe: true });
var bossTypes = G.DEX[target.id] && G.DEX[target.id].types || [];
var bs = G.statsOf(boss);
var ia = Object.assign({}, mon, {
level: Math.min(Number(mon.level) || 1, Number(target.level) || 100),
hp: null, status: null, foe: true, mine: true
});
var st = G.statsOf(ia);
var types = G.DEX[ia.id] && G.DEX[ia.id].types || [];
var tc = API.TYPE_CHART || {};
var black = C.MOVE_BLACKLIST || [];
var lvGap = C.LEVEL_GAP || 1.06;
var best = 0;
(G.learnOf(ia) || []).forEach(function (entry) {
var lv = entry[0], key = entry[1];
if (lv > ia.level || black.indexOf(key) >= 0) return;
var mv = API.MOVES && API.MOVES[key];
if (!mv) return;
var pw = G.movePower(key, ia);
if (!(pw > 0)) return;
var acc = G.moveAcc(key, ia);
var A = mv.cat === 'phys' ? st.atk : st.spa;
var D = mv.cat === 'phys' ? bs.def : bs.spd;
var eff = 1;
for (var i = 0; i < bossTypes.length; i++) {
var row = tc[mv.type];
eff *= (row && row[bossTypes[i]] != null ? row[bossTypes[i]] : 1);
}
if (eff === 0) return;
var base = ((2 * ia.level / 5 + 2) * pw * A / Math.max(1, D) / 50 + 2);
var stab = types.indexOf(mv.type) >= 0 ? 1.5 : 1;
var d = base * (acc / 100) * stab * eff * Math.pow(lvGap, ia.level - target.level);
if (d > best) best = d;
});
return best;
}
function fmtTastePct(p) {
var n = Math.round(p * 10) / 10;
if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
return n.toFixed(1);
}
function tasteEffectHtml(label, pct) {
var n = Number(pct) || 0;
return '<span class="' + (n > 0 ? 'taste-up' : 'taste-dn') + '">' + label + (n > 0 ? ' +' : ' −') + fmtTastePct(Math.abs(n)) + '%</span>';
}
function actualTasteText(API, mon) {
if (!mon || !mon.taste) return '无';
var T = API.TASTES;
if (!T) return '';
var defs = [['atk', '攻击'], ['def', '防御'], ['spa', '特攻'], ['spd', '特防'], ['spe', '速度']];
var pos = [], neg = [];
for (var i = 0; i < defs.length; i++) {
var key = defs[i][0], label = defs[i][1];
var factor = 1;
try {
if (T.mult) factor = Number(T.mult(mon.taste, key));
else if (T.eff) {
var up = (mon.taste.up || {})[key];
factor = 1 + (up ? Number(T.eff(up)) : 0) - (mon.taste.h === key ? 0.2 : 0);
}
} catch (e) { factor = 1; }
if (!isFinite(factor)) factor = 1;
var pct = (factor - 1) * 100;
if (pct > 0.05) pos.push(tasteEffectHtml(label, pct));
else if (pct < -0.05) neg.push(tasteEffectHtml(label, pct));
}
var out = pos.concat(neg);
return out.length ? out.join(' / ') : '无';
}
function bestAttackTaste(API, mon, target, outFirst) {
var Adv = API.Adventure;
var cases = [
{ h: 'spa', up: { atk: 25 }, sw: {}, n: 1, label: tasteEffectHtml('攻击', 20) + ' / ' + tasteEffectHtml('特攻', -20) },
{ h: 'atk', up: { spa: 25 }, sw: {}, n: 1, label: tasteEffectHtml('特攻', 20) + ' / ' + tasteEffectHtml('攻击', -20) }
];
var best = null;
for (var i = 0; i < cases.length; i++) {
var c = cases[i];
var taste = { h: c.h, up: Object.assign({}, c.up), sw: {}, n: 1 };
var test = Object.assign({}, mon, { taste: taste });
var parts = Adv.counterParts(test, target) || { value: 0 };
var v = Number(parts.value) || 0; if (outFirst) { try { v = damageOf(test, target, API) || 0; } catch (e0) { v = 0; } }
if (!best || v > best.value) best = { value: v, taste: taste, label: c.label };
}
return best;
}
function compute(poolOverride, outFirst, actualPool) {
var API = getAPI();
if (!API) return { error: '还没捕获到游戏内部 API（需要页面加载前运行脚本）' };
var save = readSave();
if (!save) return { error: '还没读到存档' };
var ed = MODE === 'super' ? null : detectEditor(); if (MODE !== 'super') captureRaidEditor(ed);
var targetEd = MODE === 'super' ? null : (ed || LAST_RAID_EDITOR);
var target = MODE === 'super' ? superTarget() : (targetEd ? editorTarget(targetEd) : bossTarget(save));
if (!target) return { error: MODE === 'super' ? '请选择地区、宝可梦和难度' : '当前不在团战/传说区域' };
var G = API.Game, Adv = API.Adventure;
var lendBy = {}; window.__pcltLendOffers().forEach(function (x) { lendBy[x.mon.uid] = x; });
var all = poolOverride ? poolOverride.slice() : (G.allMons ? G.allMons() : save.mons.slice());
if (!poolOverride && target.borrowRegion) window.__pcltLendPayload(target.borrowRegion).forEach(function (x) { all.push(x.mon); });
all = all.filter(function (m) { return m && m.id; });
var scored = [];
var rankStat = 1.15;
try { rankStat = (API.CONFIG.UNDERGROUND && API.CONFIG.UNDERGROUND.RANK_STAT) || 1.15; } catch (e) { }
var SURV_CAP = 40; // BOSS 打不出伤害时 counterParts 的生存会按 maxHp 放大，封顶避免免疫型低阶宝可梦分数爆炸
all.forEach(function (m) {
try {
var mm = m;
var r = Number(m.rank) || 0, tier = Number(target.elite) || 0;
var want = tier && r > tier ? tier + (r - tier) * 0.1 : r;
if (Math.abs(want - r) > 0.0001) {
mm = Object.assign({}, m);
mm.statMult = (Number(m.statMult) || 1) * Math.pow(rankStat, want - r);
}
var tasteTxt = '';
if (poolOverride && !actualPool) {
var bt = bestAttackTaste(API, mm, target, outFirst);
if (bt) {
mm = Object.assign({}, mm, { taste: bt.taste });
tasteTxt = bt.label;
}
} else {
tasteTxt = actualTasteText(API, m);
}
var parts = Adv.counterParts(mm, target) || { value: 0, dot: 0, para: 0 };
var rawVal = Number(parts.value) || 0, rawDot = Number(parts.dot) || 0, rawPara = Number(parts.para) || 0, dmg = 0;
try { dmg = damageOf(mm, target, API); } catch (e) { dmg = 0; }
var rawSurv = dmg > 0 ? rawVal / dmg : 0;
var capRatio = rawSurv > SURV_CAP ? SURV_CAP / rawSurv : 1;
var val = rawVal * capRatio, surv = rawSurv * capRatio;
var pscore = outFirst ? (dmg > 0 && surv > 0 ? dmg * Math.pow(surv, 0.25) : 0) : val, ratio = capRatio * (outFirst ? (val > 0 ? pscore / val : 0) : 1);
scored.push({ uid: m.uid, id: Number(m.id) || 0, level: m.level, shiny: !!m.shiny, rank: r, effRank: want, tasteTxt: tasteTxt, damage: dmg, survival: surv, value: pscore, total: val, outFirst: !!outFirst, dot: rawDot * ratio, para: rawPara * ratio, legend: G.isLegend ? !!G.isLegend(m.id) : false, mon: mm, lent: !!m.lent, fromName: m.lent ? String((lendBy[m.uid] && lendBy[m.uid].friendName) || m.lent.name || '').split('#')[0] : '', friendLevel: m.lent && lendBy[m.uid] ? lendBy[m.uid].levelNum : 0, lootBonusPct: m.lent && lendBy[m.uid] ? lendBy[m.uid].pct : 0, raidBonusPct: m.lent && lendBy[m.uid] ? (lendBy[m.uid].raidBonusPct || 0) : 0 });
} catch (e) { }
});
if (actualPool) return { target: target, team: scored, all: scored };
scored.sort(function (a, b) { return b.value - a.value || (b.lent ? 1 : 0) - (a.lent ? 1 : 0); });
try {
var seen = {};
scored = scored.filter(function (c) {
var k = null;
try {
if (target.elite && G.speciesOf) k = G.speciesOf(c.mon);
else if (G.beingOf) k = G.beingOf(c.mon);
} catch (e) { }
if (k == null) return true;
if (seen[k]) return false;
seen[k] = 1;
return true;
});
} catch (e) { }
var legendLimit = (target.elite || target.mcap) ? 1 : Infinity;
var team = []; function capLends(list) { var ls = list.filter(function (c) { return c.lent; }); if (ls.length <= 1) return list; ls.sort(function (a, b) { return b.value - a.value; }); var keep = ls[0], out = list.filter(function (c) { return !c.lent || c === keep; }); for (var ci = 0; ci < scored.length && out.length < 6; ci++) { var c = scored[ci]; if (c.lent || out.some(function (x) { return x.uid === c.uid; })) continue; var dup = false; try { dup = out.some(function (x) { if (G.teamApart && G.teamApart(x.mon, c.mon)) return true; var ax = target.elite && G.speciesOf ? G.speciesOf(x.mon) : G.beingOf ? G.beingOf(x.mon) : x.id, ac = target.elite && G.speciesOf ? G.speciesOf(c.mon) : G.beingOf ? G.beingOf(c.mon) : c.id; return ax != null && ax === ac; }); } catch (e) { } if (!dup) out.push(c); } return out; }
try {
var input = scored.map(function (c) {
return { uid: c.uid, value: c.value, dot: c.dot, para: c.para, legend: c.legend };
});
var uids = Adv.counterTeam(input, 6, legendLimit) || [];
for (var attempt = 0; attempt < scored.length + 8; attempt++) {
var picked = uids.map(function (u) { return scored.filter(function (x) { return x.uid === u; })[0]; }).filter(Boolean);
var bad = null;
if (G.teamApart) {
for (var i = 0; i < picked.length && !bad; i++) {
for (var j = i + 1; j < picked.length; j++) {
try { if (G.teamApart(picked[i].mon, picked[j].mon)) { bad = picked[j]; break; } } catch (e) { }
}
}
}
if (!bad) { var pickedLends = picked.filter(function (c) { return c.lent; }); if (pickedLends.length > 1) { pickedLends.sort(function (a, b) { return a.value - b.value; }); bad = pickedLends[0]; } }
if (!bad) { team = picked; break; }
scored = scored.filter(function (c) { return c.uid !== bad.uid; });
input = scored.map(function (c) {
return { uid: c.uid, value: c.value, dot: c.dot, para: c.para, legend: c.legend };
});
uids = Adv.counterTeam(input, 6, legendLimit) || [];
}
if (!team.length) team = scored.slice(0, 6);
} catch (e) { }
if (!team.length) team = scored.slice(0, 6);
return { target: target, team: capLends(team), all: scored };
}
var SIM = { busy: false, status: '', results: {}, simEl: null, kind: '', gen: 0, reqId: null };
var OPT = null;
function simulate(team, runs, ctx, gen, specs) {
if (gen != null && gen !== SIM.gen) return Promise.reject(new Error('已停止'));
if (!window.__pcltSim) return Promise.reject(new Error('模拟 Worker 未就绪'));
var args = { uids: team, runs: runs, budgetMs: 360000 };
args.lends = window.__pcltLendOffers();
if (specs) args.teamSpecs = specs;
if (ctx) { args.zoneId = ctx.zoneId; args.tier = ctx.tier; args.keys = ctx.keys; if (ctx.foeId != null) args.foeId = ctx.foeId; if (ctx.virtual) args.virtual = true; }
var parN = Math.min(Math.max(1, window.__pcltParallel ? window.__pcltParallel.get() : 1), runs); if (parN > 1) { var parDone = [], parWins = [], parIds = [], parJobs = [], parStart = Date.now(), parBase = Math.floor(runs / parN), parRem = runs % parN; for (var pi = 0; pi < parN; pi++) { parDone[pi] = 0; parWins[pi] = 0; var pa = Object.assign({}, args, { runs: parBase + (pi < parRem ? 1 : 0) }); (function (ix) { var pp = window.__pcltSim.request('simulate', pa, { onProgress: function (m) { if (gen != null && gen !== SIM.gen) return; if (m && m.done != null) { parDone[ix] = m.done; parWins[ix] = m.wins || 0; var dl = 0, wl = 0; for (var z = 0; z < parDone.length; z++) { dl += parDone[z]; wl += parWins[z]; } var kl = SIM.kind === 'current' ? '当前队伍' : SIM.kind === 'rec' ? '推荐队伍' : SIM.kind === 'opt' ? '评分最高队伍' : SIM.kind === 'recp' ? '推荐队伍（输出优先）' : SIM.kind === 'optp' ? '评分最高队伍（输出优先）' : ''; SIM.status = '并行模拟' + kl + '… 已完成 ' + dl + '/' + runs + ' 次（累计胜 ' + wl + '，负 ' + Math.max(0, dl - wl) + '）'; if (!SIM._paintPending) { SIM._paintPending = true; var _pf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); }; _pf(function () { SIM._paintPending = false; if (gen != null && gen !== SIM.gen) return; renderSim(); }); } } } }); parIds.push(pp.requestId); parJobs.push(pp); })(pi); } var parAll = Promise.all(parJobs).then(function (rs) { var att = 0, wins = 0, steps = 0, turnTotal = 0, turnBattles = 0, survTotal = 0, survBattles = 0, complete = true, err = null, topMap = {}; rs.forEach(function (r) { att += Number(r.attempts) || 0; wins += Number(r.wins) || 0; steps += Number(r.steps) || 0; turnTotal += Number(r && r.turnTotal) || 0; turnBattles += Number(r && r.turnBattles) || 0; survTotal += Number(r && r.survTotal) || 0; survBattles += Number(r && r.survBattles) || 0; if (r && Array.isArray(r.topDmg)) r.topDmg.forEach(function (x) { if (!x) return; var u = String(x.uid || ''); if (!u) return; var t = topMap[u]; if (!t) t = topMap[u] = { uid: u, id: Number(x.id) || 0, shiny: !!x.shiny, count: 0, damage: 0 }; if (!t.id && x.id) t.id = Number(x.id); t.count += Number(x.count) || 0; t.damage += Number(x.damage) || 0; }); if (r && r.error && !err) err = r.error; if (!r || r.error || r.complete === false) complete = false; }); var wall = Date.now() - parStart; var topDmg = Object.keys(topMap).map(function (k) { return topMap[k]; }); return { lendMult: rs[0] && rs[0].lendMult || {}, error: err || undefined, attempts: att, wins: wins, winRate: att ? wins / att : 0, steps: steps, zoneId: rs[0] && rs[0].zoneId, tier: rs[0] && rs[0].tier, wallMs: wall, avgMs: att ? Math.round(wall / att) : 0, runs: runs, complete: complete && att >= runs, turnTotal: turnTotal, turnBattles: turnBattles, avgTurns: turnBattles ? Math.round(turnTotal / turnBattles * 10) / 10 : 0, survTotal: survTotal, survBattles: survBattles, avgSurv: survBattles ? Math.round(survTotal / survBattles * 10) / 10 : 0, topDmg: topDmg }; }); parAll.requestId = parIds; parAll.catch(function () { parIds.forEach(function (id) { try { window.__pcltSim.cancel(id); } catch (e) { } }); }); SIM.reqId = parIds; return parAll; } var p = window.__pcltSim.request('simulate', args, {
onProgress: function (m) {
if (gen != null && gen !== SIM.gen) return;
if (m && m.done != null) {
var kl = SIM.kind === 'current' ? '当前队伍' : SIM.kind === 'rec' ? '推荐队伍' : SIM.kind === 'opt' ? '评分最高队伍' : SIM.kind === 'recp' ? '推荐队伍（输出优先）' : SIM.kind === 'optp' ? '评分最高队伍（输出优先）' : '';
SIM.status = '模拟' + kl + '… 第 ' + m.done + '/' + (m.total || '?') + ' 次' + (m.wins != null ? '（累计胜 ' + m.wins + '，负 ' + Math.max(0, m.done - m.wins) + '）' : '');
renderSim();
}
}
});
SIM.reqId = p.requestId;
return p;
}
function teamNames(save, uids) {
var by = {};
(save.mons || []).forEach(function (m) { by[m.uid] = m; });
try { (window.__pcltLendMons ? window.__pcltLendMons() : []).forEach(function (m) { if (m && m.uid && m.lent && !by[m.uid]) by[m.uid] = m; }); } catch (e) { }
return uids.map(function (u) {
var m = by[u];
if (!m) return u;
return (m.lent ? '〔借〕' : '') + nm(Number(m.id)) + (m.shiny ? '✨' : '') + '·阶' + (Number(m.rank) || 0);
}).join('、');
}
function simTopName(res) {
var arr = res && res.topDmg; if (!arr || !arr.length) return '';
var best = null, bestC = 0, bestD = 0;
for (var i = 0; i < arr.length; i++) { var it = arr[i]; if (!it) continue; var c = Number(it.count) || 0; if (!c) continue; var d = Number(it.damage) || 0; if (!best || c > bestC || (c === bestC && d > bestD)) { best = it; bestC = c; bestD = d; } }
if (!best) return ''; try { return nm(Number(best.id)) || ''; } catch (e) { return ''; }
}
function simLine(kind) {
var r = SIM.results[kind];
if (!r) return '<div class="note">尚未模拟。</div>';
if (r.error) return '<div class="note">失败：' + r.error + '</div>';
var save = readSave();
var res = r.res;
var labels = { current: '当前队伍', rec: '推荐队伍', opt: '评分最高队伍', recp: '推荐队伍（输出优先）', optp: '评分最高队伍（输出优先）' }; if (r.outFirst && (kind === 'rec' || kind === 'opt')) labels[kind] = (kind === 'rec' ? '推荐队伍' : '评分最高队伍') + '（输出优先）';
var turnsVal = res.turnBattles && Number(res.avgTurns) > 0 ? (Math.round(Number(res.avgTurns) * 10) / 10) : null;
var survVal = res.survBattles ? (Math.round((Number(res.survTotal) || 0) / Number(res.survBattles) * 10) / 10) : null;
var turnsHtml = turnsVal == null ? '暂无胜场' : '<b>' + turnsVal + '</b>';
var survHtml = res.survBattles ? ('<b>' + survVal + '</b>') : '暂无胜场';
var topName = simTopName(res);
var topHtml = topName ? '<b>' + escApply(topName) + '</b>' : '暂无数据';
var tlabel = r.teamLabel || teamNames(save, r.team);
var lines = [
'<b>' + (labels[kind] || kind) + '</b>：胜率 <b>' + (Math.round(res.winRate * 1000) / 10) + '%</b>（' + res.wins + ' / ' + res.attempts + ' 次）',
'胜利场次平均回合：' + turnsHtml + ' · 胜利场次平均生存：' + survHtml,
'输出最高：' + topHtml,
'队伍：' + tlabel
];
return '<div class="note">' + lines.join('<br>') + '</div>';
}
function bindSuperApplyButton() { var ab = bodyEl && bodyEl.querySelector('.rb-actions .run.apply'); if (ab) ab.onclick = applyRaidTeam; } function bindSuperStartButton() { var stb = bodyEl && bodyEl.querySelector('.rb-actions .sbtn.start'); if (!stb) return; stb.onclick = function () { if (SIM.busy) { stopSim(); return; } var rn = bodyEl && bodyEl.querySelector('#pcs-runs'); if (rn) { SUPER.runs = superRunsValue(rn.value); rn.value = SUPER.runs; } if (!SUPER.mode) { SIM.status = '请选择模拟方式'; renderSuperSim(); return; } runSuperSim(SUPER.mode); }; } function renderSuperSim() { if (!SIM.simEl) return; var h = ''; if (SIM.status) h += '<div class="note" style="color:#ffd479">' + SIM.status + '</div>'; var out = !SIM.busy && SUPER.mode && SIM.results[SUPER.mode] ? simLine(SUPER.mode) : ''; if (!out) out = '<div class="note">' + (SIM.busy ? '正在模拟…' : (SUPER.mode ? '该方式尚未模拟。' : '请先在上方选择后点击开始模拟。')) + '</div>'; h += '<div class="simout">' + out + '</div>'; var simHost = (bodyEl && bodyEl.querySelector('.rb-sim-slot')) || SIM.simEl; simHost.innerHTML = h; var ts = bodyEl && bodyEl.querySelector('.rb-actions .sbtn.start'); if (ts) { ts.disabled = !SUPER.mode && !SIM.busy; ts.textContent = SIM.busy ? '停止模拟' : '▶ 开始模拟'; ts.classList.toggle('stopping', !!SIM.busy); } var ta = bodyEl && bodyEl.querySelector('.rb-actions .run.apply'); if (ta) ta.disabled = !!(SIM.busy || APPLY.busy); bindSuperStartButton(); } function renderSim() { renderSuperSim(); }
function stopSim() {
if (!SIM.busy) return;
SIM.gen = (SIM.gen || 0) + 1;
var rid = SIM.reqId;
SIM.reqId = null;
if (rid != null && window.__pcltSim) {
try { window.__pcltSim.cancel(rid); } catch (e) { }
}
SIM.busy = false;
SIM.status = '已停止';
renderSim();
}
function runSuperSim(kind) { if (SIM.busy) return; if (window.__pcFree && window.__pcFree.busy && window.__pcFree.busy()) { SIM.status = '自由配队正在模拟，请先停止'; renderSuperSim(); return; } if (kind !== 'current' && kind !== 'rec' && kind !== 'recp' && kind !== 'opt' && kind !== 'optp') return;
var API = getAPI(); if (!API) { SIM.status = '还没捕获到游戏 API'; renderSuperSim(); return; } var target = superTarget(); if (!target) { SIM.status = '请选择地区、宝可梦和难度'; renderSuperSim(); return; }
var outFirst = kind === 'recp' || kind === 'optp', team = [], specs = null, teamLabel = '';
if (kind === 'current') { team = superCurrentTeam(); }
else if (kind === 'rec' || kind === 'recp') { var r = compute(null, outFirst); if (r.error) { SIM.status = r.error; renderSuperSim(); return; } team = r.team.map(function (c) { return c.uid; }); }
else { var ores = compute(fullDexPool(API), outFirst); if (ores.error) { SIM.status = ores.error; renderSuperSim(); return; } team = ores.team.map(function (c) { return c.mon.uid; }); specs = ores.team.map(function (c) { return { id: c.id, level: c.level, rank: c.rank, shiny: c.shiny, uid: c.mon.uid, taste: c.mon.taste || null }; }); teamLabel = ores.team.map(function (c) { return nm(c.id) + (c.shiny ? '✨' : '') + '·阶' + c.rank; }).join('、'); }
if (!team.length) { SIM.status = '没有可模拟的队伍'; renderSuperSim(); return; } var ctx = superCtx(); if (!ctx) { SIM.status = '请选择地区、宝可梦和难度'; renderSuperSim(); return; } SIM.gen = (SIM.gen || 0) + 1; var gen = SIM.gen; SIM.busy = true; SIM.kind = kind; SIM.status = '准备中…请耐心等待。'; SIM.outFirst = outFirst; SIM.results[kind] = null; var runs = superRunsValue(SUPER.runs); renderSuperSim();
simulate(team, runs, ctx, gen, specs).then(function (res) { if (gen !== SIM.gen) return; if (!res || res.attempts !== runs || res.complete === false) SIM.results[kind] = { error: (res && res.error ? '模拟失败：' + res.error + '；' : '') + '模拟未满 ' + runs + ' 次（实际 ' + ((res && res.attempts) || 0) + ' 次），请重试', team: team, teamLabel: teamLabel, outFirst: outFirst }; else SIM.results[kind] = { res: res, team: team, teamLabel: teamLabel, outFirst: outFirst }; SIM.status = ''; }).catch(function (e) { if (gen !== SIM.gen || (e && e.message === '已停止')) return; SIM.results[kind] = { error: String((e && e.message) || e), team: team, outFirst: outFirst }; SIM.status = ''; }).then(function () { if (gen !== SIM.gen) return; SIM.busy = false; renderSuperSim(); }); }
function fullDexPool(API) {
var G = API.Game, out = [];
var ids = Object.keys(G.DEX || {}).map(Number).filter(function (id) { return id > 0; });
ids.forEach(function (id) {
var d = G.DEX[id];
if (!d || !d.stats || !d.types || !d.types.length) return;
out.push({ id: id, level: 100, rank: 5, shiny: false, uid: 'hypo:' + id });
});
return out;
}
function raidScoreBreakdown(team) { var A = getAPI(), C = (A && A.CONFIG) || {}, list = Array.isArray(team) ? team : []; var weights = Array.isArray(C.STATUS_TEAM) ? C.STATUS_TEAM : [1, 0.5]; var cost = Number(C.STATUS_PARA_COST); if (!isFinite(cost)) cost = 1; var valueSum = 0, paraSum = 0, credit = [], dotWeights = []; for (var i = 0; i < list.length; i++) { var cc = list[i] || {}; valueSum += Number(cc.value) || 0; paraSum += Number(cc.para) || 0; credit[i] = 0; dotWeights[i] = 0; } var ranked = list.map(function (c, i) { return { i: i, dot: Number(c && c.dot) || 0 }; }).sort(function (a, b) { return b.dot - a.dot || a.i - b.i; }); for (var k = 0; k < ranked.length; k++) { var w = Number(weights[k]); if (!isFinite(w)) w = 0; credit[ranked[k].i] = ranked[k].dot * w; dotWeights[ranked[k].i] = w; } var dotBonus = 0; for (var j = 0; j < credit.length; j++) dotBonus += credit[j]; var paraPenalty = dotBonus > 0 ? cost * paraSum : 0; var paraCost = list.map(function (c) { return dotBonus > 0 ? cost * (Number(c && c.para) || 0) : 0; }); return { list: list, valueSum: valueSum, dotBonus: dotBonus, paraPenalty: paraPenalty, total: valueSum + dotBonus - paraPenalty, credit: credit, dotWeights: dotWeights, paraCost: paraCost }; } function raidScoreBreakdownHTML(bd) { var h = '<div class="rb-bd"><div class="rb-bd-sum"><span>整队综合评分（含状态协同）</span><b>' + bd.total.toFixed(1) + '</b></div><div class="rb-bd-eq"><span>个人分合计 <b>' + bd.valueSum.toFixed(1) + '</b></span><i>＋</i><span class="dot">持续伤害加权 <b>+' + bd.dotBonus.toFixed(1) + '</b></span><i>−</i><span class="para">麻痹冲突扣分 <b>' + bd.paraPenalty.toFixed(1) + '</b></span></div></div>'; return h; }
function monRowHTML(c, i, bd) { var rankTxt = ' · 阶 ' + c.rank; if (Math.abs(c.effRank - c.rank) > 0.001) rankTxt += '（生效 ' + (Math.round(c.effRank * 10) / 10) + '）'; var flav = ''; if (c.tasteTxt) { if (c.tasteTxt === '无') flav = '<span class="rb-tg zero">口味无</span>'; else if (c.tasteTxt.indexOf('<span') >= 0) flav = c.tasteTxt.replace(/<span class="taste-up">/g, '<span class="rb-tg up">').replace(/<span class="taste-dn">/g, '<span class="rb-tg dn">').split(' / ').join(' '); else flav = '<span class="rb-tg up">' + c.tasteTxt + '</span>'; } var lendInc = c.lent && c.raidBonusPct ? '<small class="rb-lendinc">（含助战 +' + escApply(String(c.raidBonusPct)) + '%）</small>' : ''; var lendBadge = ''; if (c.lent) { lendBadge = '<span class="rb-lend" role="button" tabindex="0" data-tip="好友租借 · 借自 ' + escApply(c.fromName || '好友') + ' · 友谊Lv.' + escApply(String(c.friendLevel || 0)) + (c.raidBonusPct ? ' · 助战属性 +' + escApply(String(c.raidBonusPct)) + '%' : '') + '。' + (c.raidBonusPct ? '' : '当前友谊等级无额外助战属性加成。') + '" data-friend="' + escApply(c.fromName || '好友') + '" data-level="' + escApply(String(c.friendLevel || 0)) + '" data-bonus="' + escApply(String(c.raidBonusPct || 0)) + '" aria-label="好友租借 · 借自 ' + escApply(c.fromName || '好友') + ' · 友谊Lv.' + escApply(String(c.friendLevel || 0)) + (c.raidBonusPct ? ' · 助战属性 +' + escApply(String(c.raidBonusPct)) + '%' : '') + '">借</span>'; } var contrib = '', teamHtml = ''; if (bd) { var dc = Number(bd.credit[i]) || 0, pc = Number(bd.paraCost[i]) || 0; if (dc > 0.00001 || pc > 0.00001) { contrib = '<div class="rb-mstatus rb-mleftstatus">'; if (dc > 0.00001) contrib += '<span class="rb-dot" title="持续伤害原始贡献 ' + (Number(c.dot) || 0).toFixed(1) + '，按队内持续伤害排名对应的权重' + '计入 ' + Math.round((bd.dotWeights[i] || 0) * 100) + '%">持续伤害贡献 <b>+' + dc.toFixed(1) + '</b>' + ((bd.dotWeights[i] || 0) > 0 && (bd.dotWeights[i] || 0) < 1 ? ' <small>×' + Math.round((bd.dotWeights[i] || 0) * 100) + '%</small>' : '') + '</span>'; if (pc > 0.00001) contrib += '<span class="rb-para">麻痹冲突扣分 <b>−' + pc.toFixed(1) + '</b></span>'; contrib += '</div>'; teamHtml = '<span class="rb-teamrow">队伍贡献 <b>' + (Number(c.value) + dc - pc).toFixed(1) + '</b></span>' + (lendInc ? '<span class="rb-teaminc">' + lendInc + '</span>' : ''); } } return '<div class="row rb-member' + (c.lent ? ' rb-member-lent' : '') + '"><span class="rb-rank">' + (i + 1) + '</span><div class="rb-minfo"><div class="rb-mline">' + lendBadge + '<b class="rb-name" title="' + escApply(nm(c.id)) + '">' + escApply(nm(c.id)) + (c.shiny ? ' <em>✨</em>' : '') + '</b><span class="rb-meta">Lv.' + c.level + rankTxt + (c.legend ? ' · 传说' : '') + '</span></div><div class="rb-mlow"><div class="rb-mleft"><span class="rb-mstats"><span>输出<b class="rb-out">' + Math.round(c.damage) + '</b></span><span>生存<b class="rb-surv">' + (c.survival || 0).toFixed(1) + '</b></span></span><span class="rb-taste">' + flav + '</span>' + contrib + '</div><div class="rb-mscore"><span class="rb-score"><span class="rb-scoremain">' + (c.outFirst ? '个人优先分' : '个人分') + ' <b>' + c.value.toFixed(1) + '</b></span>' + (lendInc ? '<span class="rb-scoreinc">' + lendInc + '</span>' : '') + '</span>' + teamHtml + '</div></div></div></div>'; }
function targetSig(t) {
return t ? (t.id + '|' + (t.elite || 0) + '|' + t.level + (t.mcap ? '|m' : '')) : '';
}
async function applyRaidTeam() {
if (APPLY.busy || SIM.busy) return;
var API = getAPI();
if (!API || !API.Game) {
APPLY.error = '还没捕获到游戏接口，请刷新页面后再试';
APPLY.notice = '';
render();
return;
}
function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
function waitFor(fn, ms) {
return new Promise(function (resolve) {
var t0 = Date.now();
(function tick() {
var v = null;
try { v = fn(); } catch (e) { }
if (v) return resolve(v);
if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
setTimeout(tick, 30);
})();
});
}
function setField(el, v) {
if (!el) return;
try {
var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
d.set.call(el, v);
} catch (e) { el.value = v; }
el.dispatchEvent(new Event('input', { bubbles: true }));
}
function center(el) {
var r = el.getBoundingClientRect();
return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}
function tap(el) {
if (!el) return;
var c = center(el);
var base = {
bubbles: true, cancelable: true, composed: true, pointerId: 7,
pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
};
var down = Object.assign({ buttons: 1 }, base);
var up = Object.assign({ buttons: 0 }, base);
el.dispatchEvent(new PointerEvent('pointerdown', down));
el.dispatchEvent(new PointerEvent('pointerup', up));
}
function interfaceError() {
APPLY.error = '请打开所选BOSS、对应难度的队伍编辑界面';
APPLY.notice = '';
render();
}
function raidEditorOpen() {
var modal = q('#evt-pick.open');
if (!modal || !modal.querySelector('#evt-team')) return false;
var ed = null;
try { ed = detectEditor(); } catch (e) { }
if (!ed) return false;
return true;
}
if (!raidEditorOpen()) {
interfaceError();
return;
}
var ed = null;
try { ed = detectEditor(); } catch (e) { }
if (!ed) {
interfaceError();
return;
}
if (MODE === 'super') {
if (!superEditorMatch(ed)) {
APPLY.error = '当前打开的队伍编辑界面与所选BOSS或难度不一致，未上阵';
APPLY.notice = '';
render();
return;
}
}
var G = API.Game, S = G.S;
if (!S || !Array.isArray(S.mons)) {
APPLY.error = '读不到游戏存档';
APPLY.notice = '';
render();
return;
}
var result = compute(null, MODE === 'super' && (SUPER.mode === 'recp' || SUPER.mode === 'optp'));
if (result.error) {
APPLY.error = String(result.error);
APPLY.notice = '';
render();
return;
}
var teamSize = 6;
var uids = ((result.team || []).map(function (c) { return c.uid; })).filter(Boolean);
if (uids.length !== teamSize) {
APPLY.error = '推荐队伍数据不完整';
APPLY.notice = '';
render();
return;
}
var by = {};
S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
var F = API.FriendLend, lm = {};
try { window.__pcltLendOffers().forEach(function (x) { lm[x.mon.uid] = x.mon; }); } catch (e) { }
uids.forEach(function (u) { if (!by[u]) { var m = null; try { m = G.getMon ? G.getMon(u) : null; } catch (e) { } by[u] = m || lm[u] || null; } });
if (uids.some(function (u) { return !by[u]; })) {
APPLY.error = '推荐队伍中有宝可梦已不在当前 PC 中';
APPLY.notice = '';
render();
return;
}
var lentWant = uids.filter(function (u) { return by[u] && by[u].lent; });
if (lentWant.length > 1) {
APPLY.error = '推荐队伍超过1只好友租借宝可梦，未上阵';
APPLY.notice = '';
render();
return;
}
if (lentWant.length) {
var lendRegion = result.target && result.target.borrowRegion || '', lendErr = '';
try { lendErr = !F ? '好友租借接口不可用' : (!lendRegion ? '当前目标不允许好友租借' : (F.lock(by[lentWant[0]]) || F.hereLock(lendRegion) || '')); } catch (e) { lendErr = String((e && e.message) || e); }
if (lendErr) { APPLY.error = '好友租借不可用：' + lendErr; APPLY.notice = ''; render(); return; }
}
var keys = {};
for (const u of uids) {
const m = by[u];
const key = m.id + ':' + (m.shiny ? 's' : 'n');
if (keys[key]) {
APPLY.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
APPLY.notice = '';
render();
return;
}
keys[key] = 1;
}
if (G.teamApart) {
for (let a = 0; a < uids.length; a++) for (let b = 0; b < a; b++) {
let apart = false;
try { apart = !!G.teamApart(by[uids[a]], by[uids[b]]); } catch (e) { }
if (apart) {
APPLY.error = '推荐队伍包含不能同时上场的传说宝可梦';
APPLY.notice = '';
render();
return;
}
}
}
function teamNow() {
try {
var e2 = detectEditor();
return e2 && e2.team ? e2.team.slice() : [];
} catch (e) { return []; }
}
function slotEl(uid) {
return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
}
function cellEl(uid) {
return qa('#evt-pc .pc-cell, #evt-lend .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
}
async function closeFilters() {
if (q('#evt-shiny.on')) {
var sh = q('#evt-shiny');
if (sh) sh.click();
await sleep(40);
}
for (var i = 0; i < 12; i++) {
var all = q('#evt-active [data-clear="all"]');
if (all) { all.click(); await sleep(40); continue; }
var pills = qa('#evt-active [data-clear]');
if (pills.length) { pills[0].click(); await sleep(40); continue; }
break;
}
var search = q('#evt-search');
if (search) setField(search, '');
}
function gameNames(id) {
var out = [];
function add(v) {
if (v == null) return;
v = String(v).trim();
if (v && out.indexOf(v) < 0) out.push(v);
}
var dex = API.POKEDEX;
function speciesName(x) {
if (!dex) return null;
if (Array.isArray(dex)) {
for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
return null;
}
var row = dex[x];
return row && row.name ? row.name : null;
}
add(speciesName(id));
add(nm(id));
try {
if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
var base = API.FORMS.baseOf(id);
if (base && base !== id) {
add(speciesName(base));
add(nm(base));
var lab = API.FORMS.label ? API.FORMS.label(id) : '';
if (lab) {
var bn = speciesName(base) || nm(base);
add(bn + '·' + lab);
add(bn + ' ' + lab);
add(lab);
}
}
}
} catch (e) { }
return out;
}
async function findCell(uid) {
var m = by[uid], wantTab = m && m.lent ? 'lend' : 'pc';
var tab = q('#evt-seg [data-tab="' + wantTab + '"]');
if (wantTab === 'lend' && !tab) return null;
if (tab && !tab.classList.contains('on')) { tab.click(); await sleep(180); }
var cell = cellEl(uid);
if (cell) return cell;
var names = gameNames(m.id);
var search = q('#evt-search');
for (const name of names) {
if (!search) break;
setField(search, name);
await sleep(90);
cell = await waitFor(function () { return cellEl(uid); }, 1600);
if (cell) return cell;
}
if (search) { setField(search, ''); await sleep(90); }
cell = cellEl(uid);
if (cell) return cell;
var grid = q(wantTab === 'lend' ? '#evt-lend' : '#evt-pc');
if (!grid) return null;
var sc = grid;
while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
sc = sc || document.scrollingElement;
if (!sc) return null;
var y0 = sc.scrollTop;
for (var i = 0; i < 60 && !cell; i++) {
sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
await sleep(110);
cell = cellEl(uid);
if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
}
return cell;
}
async function takeOut(uid) {
var s = slotEl(uid);
if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
s.scrollIntoView({ block: 'center' });
await sleep(40);
tap(s);
var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
}
async function putIn(uid) {
var cell = await findCell(uid);
if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
cell.scrollIntoView({ block: 'center' });
await sleep(70);
cell = cellEl(uid) || cell;
tap(cell);
var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
}
async function clearTeam() {
var guard = 0;
while (teamNow().length && guard++ < 10) {
await takeOut(teamNow()[0]);
}
if (teamNow().length) throw new Error('清空当前队伍失败');
}
async function setTeamOrder(list) {
await clearTeam();
var got = [];
for (const uid of list) {
await putIn(uid);
got.push(uid);
}
for (var i = 0; i < got.length; i++) {
if (teamNow()[i] !== got[i]) {
throw new Error('上阵后队伍顺序不一致');
}
}
}
var prev = (ed && ed.team) ? ed.team.slice() : teamNow();
var want = uids.slice();
if (prev.length === want.length && !prev.some(function (u, i) { return u !== want[i]; })) { APPLY.error = ''; APPLY.notice = '当前已经是最高分可上阵阵容！'; render(); return; }
APPLY.busy = true;
APPLY.error = '';
APPLY.notice = '正在通过队伍编辑界面点击上阵…';
render();
var oldPE = box ? box.style.pointerEvents : '';
if (box) box.style.pointerEvents = 'none';
var restored = false;
try {
await closeFilters();
if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
try {
await setTeamOrder(want);
} catch (e) {
try {
await closeFilters();
await setTeamOrder(prev);
restored = true;
} catch (e2) { }
throw e;
}
}
APPLY.notice = '';
APPLY.error = '';
} catch (e) {
APPLY.notice = '';
APPLY.error = '上阵失败：' + String((e && e.message) || e) +
(restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
} finally {
if (box) box.style.pointerEvents = oldPE || '';
APPLY.busy = false;
render();
}
}
function bossCardHTML(t, z) {
var wx = window.__pcltBossWeather ? window.__pcltBossWeather(z) : null;
var btag = t.tag || '';
var bsh = btag === '异色' ? 'shiny/' : '';
var wxHtml = wx ? '<span class="rb-wx" tabindex="0" role="note" data-tip="' + escApply(wx.tipText) + '" data-tip-title="' + escApply(wx.tipTitle) + '" aria-label="' + escApply(wx.tipTitle + '：' + wx.tipText) + '">' + escApply(wx.name) + '</span>' : '';
return '<div class="rb-boss"><div class="rb-boss-ava"><img src="/assets/pokemon/' + bsh + escApply(String(t.id)) + '.png" alt="" draggable="false" data-boss-avatar="' + escApply(String(t.id)) + '" data-fid="' + escApply(String(t.id)) + '"></div><div class="rb-boss-info"><small>挑战目标 · BOSS</small><strong title="' + escApply(nm(t.id)) + '">' + escApply(nm(t.id)) + (btag === '异色' ? ' <em>✨</em>' : '') + '</strong></div><div class="rb-boss-tags">' + wxHtml + '<span>Lv.' + escApply(String(t.level)) + '</span>' + (btag ? '<span>' + escApply(btag) + '</span>' : '') + '</div></div>';
}
function paintSuperHTML(html) { if (bodyEl.__pcltSuperPaint === html) return false; bodyEl.__pcltSuperPaint = html; bodyEl.innerHTML = html; renderSuperSim(); return true; }
function renderSuper() {
if (!bodyEl) return;
var hubFree = false; try { hubFree = !!(window.__pcltSimHub && window.__pcltSimHub.isFree && window.__pcltSimHub.isFree()); } catch (e) { }
if (!hubFree) superAutoSync();
try { if (window.__pcltSimHub) window.__pcltSimHub.onRaidRender(); } catch (e) { }
var top = superControlsHTML();
var t = superTarget(), mode = SUPER.mode, html = top;
if (!t) { if (paintSuperHTML(top + '<div class="note">请选择地区、宝可梦和难度</div>')) bindSuperControls(); return; }
if (!mode) { if (paintSuperHTML(top + '<div class="note">请选择模拟方式查看队伍。</div>')) bindSuperControls(); return; }

if (mode === 'current') {
var cm = superCurrentMons();
if (!cm.length) html += '<div class="note">当前没有可用于该BOSS的上阵队伍。</div>';
else {
var cr = compute(cm, false, true);
if (cr.error) html += '<div class="note">' + cr.error + '</div>';
else {
html += '<div class="rb-teamhead">当前队伍' + raidHelp('当前队伍模式：选人：优先读取游戏内当前BOSS、难度对应的阵容编辑队伍，其次读取存档里的该BOSS、区域阵容预设，最后才用推图队伍前6只；按实际等级、等阶、闪光图鉴加成和口味计算。个人分：输出×生存（等效存活系数）。队伍贡献：不按贡献分重选，直接按当前队伍和顺序模拟。','当前队伍说明') + (cr.team.some(function (c) { return c.lent; }) ? ' <small class="rb-lendnote">借＝好友租借</small>' : '') + '</div>';
cr.team.forEach(function (c, i) { html += monRowHTML(c, i); });
}
}
} else if (mode === 'rec' || mode === 'recp') {
var of = mode === 'recp', r = compute(null, of);
if (r.error) { if (paintSuperHTML(top + '<div class="note">' + r.error + '</div>')) bindSuperControls(); return; }
var recTip = of ? '推荐队伍（输出优先）模式：选人：从你的BOX（不含蛋）及当前可用且符合规则的好友租借宝可梦中按实际等级、等阶、闪光图鉴加成、口味及好友助战属性加成评估，由游戏 counterTeam 按整队综合分贪心选6只。个人分：输出×生存^0.25（个人优先分），更重视输出；持续伤害、麻痹等状态项按同一比例换算。队伍贡献：每只的队伍贡献 = 个人优先分 + 它的持续伤害加权贡献 − 它的麻痹冲突扣分；整队综合分 = 个人优先分合计 + 最高持续伤害贡献×100% + 第二高×50% − 麻痹冲突扣分。' : '推荐队伍模式：选人：从你的BOX（不含蛋）及当前可用且符合规则的好友租借宝可梦中按实际等级、等阶、闪光图鉴加成、口味及好友助战属性加成评估，由游戏 counterTeam 按整队综合分贪心选6只。个人分：输出×生存（等效存活系数）。队伍贡献：每只的队伍贡献 = 个人分 + 它的持续伤害加权贡献 − 它的麻痹冲突扣分；整队综合分 = 个人分合计 + 最高持续伤害贡献×100% + 第二高×50% − 麻痹冲突扣分，所以个人分低但状态贡献高的宝可梦也可能入选。';
html += '<div class="rb-teamhead">' + (of ? '推荐队伍（输出优先）' : '推荐队伍') + raidHelp(recTip, of ? '推荐队伍（输出优先）说明' : '推荐队伍说明') + (r.team.some(function (c) { return c.lent; }) ? ' <small class="rb-lendnote">借＝好友租借</small>' : '') + '</div>';
var rbd = raidScoreBreakdown(r.team);
html += raidScoreBreakdownHTML(rbd);
r.team.forEach(function (c, i) { html += monRowHTML(c, i, rbd); });
} else {
var of2 = mode === 'optp', sig = targetSig(t), API = getAPI();
if (!OPT || OPT.sig !== sig || !!OPT.outFirst !== of2) {
var res = API ? compute(fullDexPool(API), of2) : { error: '还没捕获到游戏内部 API（需要页面加载前运行脚本）' };
if (res.error) { if (paintSuperHTML(top + '<div class="note">' + res.error + '</div>')) bindSuperControls(); return; }
OPT = { team: res.team, target: res.target, sig: targetSig(res.target), outFirst: of2 };
}
var optTip = (of2 ? '全图鉴评分最高（输出优先）模式：选人：忽略你的BOX，用全图鉴理论个体（Lv.100 · 阶5 · 无闪光加成）比较物攻型/特攻型两种口味并取优，由游戏 counterTeam 按整队综合分选6只。个人分：输出×生存^0.25（个人优先分），更重视输出；状态项按同一比例换算。队伍贡献：每只的队伍贡献 = 个人优先分 + 它的持续伤害加权贡献 − 它的麻痹冲突扣分；整队综合分 = 个人优先分合计 + 最高持续伤害贡献×100% + 第二高×50% − 麻痹冲突扣分。用途：仅作对比参考；一键上阵会改用你的BOX与可用好友租借中评分最高的可上阵队伍，不会使用全图鉴理论阵容。' : '全图鉴评分最高模式：选人：忽略你的BOX，用全图鉴理论个体（Lv.100 · 阶5 · 无闪光加成）比较物攻型/特攻型两种口味并取优，由游戏 counterTeam 按整队综合分选6只。个人分：输出×生存（等效存活系数）。队伍贡献：每只的队伍贡献 = 个人分 + 它的持续伤害加权贡献 − 它的麻痹冲突扣分；整队综合分 = 个人分合计 + 最高持续伤害贡献×100% + 第二高×50% − 麻痹冲突扣分。用途：仅作对比参考；一键上阵会改用你的BOX与可用好友租借中评分最高的可上阵队伍，不会使用全图鉴理论阵容。');
html += '<div class="rb-teamhead">' + (of2 ? '全图鉴评分最高（输出优先）' : '全图鉴评分最高') + raidHelp(optTip, of2 ? '全图鉴评分最高（输出优先）说明' : '全图鉴评分最高说明') + '</div>';
var obd = raidScoreBreakdown(OPT.team);
html += raidScoreBreakdownHTML(obd);
OPT.team.forEach(function (c, i) { html += monRowHTML(c, i, obd); });
}
if (!paintSuperHTML(html)) return;
var rbim = bodyEl.querySelector('.rb-boss-ava img'); if (rbim) rbim.onerror = function () { this.onerror = function () { this.style.display = 'none'; }; this.src = '/assets/pokemon/' + String(t.id) + '.png'; };
bindSuperControls();
}
function render() { renderSuper(); }
function mount(host) {
if (!host) return;
if (box) return;
var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
box = document.createElement('div'); box.id = 'pcra'; box.className = 'embed';
box.innerHTML = '<div class="body"></div><div class="sim"></div><div class="ft"><div>配队模拟 · 结果仅供参考。</div></div>';
host.appendChild(box);
box.addEventListener('mouseover', function (e) { var h = e.target && e.target.closest ? e.target.closest('.sup-help, .rb-lend, .rb-wx') : null; if (h) showRaidTip(h); });
box.addEventListener('mouseout', function (e) { if (e.target && e.target.closest && e.target.closest('.sup-help, .rb-lend, .rb-wx')) hideRaidTip(); });
box.addEventListener('focusin', function (e) { var h = e.target && e.target.closest ? e.target.closest('.sup-help, .rb-lend, .rb-wx') : null; if (h) showRaidTip(h); });
box.addEventListener('focusout', function (e) { if (e.target && e.target.closest && e.target.closest('.sup-help, .rb-lend, .rb-wx')) hideRaidTip(); }); box.addEventListener('pointerup', function (e) { var h = e.target && e.target.closest ? e.target.closest('.rb-lend, .rb-wx') : null; if (h) showRaidTip(h); }); document.addEventListener('pointerdown', function (e) { if (raidTipOpen() && !(e.target && e.target.closest && e.target.closest('.sup-help, .rb-lend, .rb-wx'))) hideRaidTip(); }, true);
try {
var raiseObserver = new MutationObserver(function () {
try { var edOpen = document.querySelector('#evt-pick.open'); if (edOpen) captureRaidEditor(); if (MODE === 'super' && box && box.style.display !== 'none' && !raidTipOpen() && (edOpen || SUPER.autoSig.indexOf('ed:') === 0)) { if (superAutoSync()) { render(); renderSim(); } } } catch (e) { }
});
raiseObserver.observe(document.body, {
childList: true, subtree: true, attributes: true, attributeFilter: ['class']
});
} catch (e) { }
bodyEl = box.querySelector('.body');
SIM.simEl = box.querySelector('.sim');
render();
renderSim();
setInterval(function () {
try { captureRaidEditor(); } catch (e) { }
if (box && box.style.display !== 'none') { var ae = document.activeElement; if (!(MODE === 'super' && ae && (ae.tagName === 'SELECT' || ae.tagName === 'INPUT') && bodyEl && bodyEl.contains(ae)) && !window.__pcltSelectionInPanel(box) && !raidTipOpen()) render(); }
}, 5000);
}
function showSuper(host) {
if (!host) return;
if (MODE !== 'super') { if (SIM.busy) stopSim(); MODE = 'super'; OPT = null; SIM.results = {}; SIM.status = ''; SIM.kind = ''; }
if (!box) mount(host); else if (box.parentNode !== host) host.appendChild(box);
box.style.display = ''; render(); renderSim();
}
function hideEmbedded() { if (box) box.style.display = 'none'; hideRaidTip(); }
window.__pcRaid = { busy: function () { return !!SIM.busy; }, applyBusy: function () { return !!APPLY.busy; }, runs: function () { return superRunsValue(SUPER.runs); }, setRuns: function (v) { SUPER.runs = superRunsValue(v); }, toggleRun: function () { if (SIM.busy) { stopSim(); return; } if (!SUPER.mode) { SIM.status = '请选择模拟方式'; renderSuperSim(); return; } runSuperSim(SUPER.mode); }, apply: function () { return applyRaidTeam(); }, regions: function () { return SUPER_REGIONS.slice(); }, zones: superZoneList, diffs: function () { return SUPER_DIFFS.slice(); }, diffAllowed: superDiffAllowed,
show: showSuper, showSuper: showSuper, superTarget: superTarget, superCtx: superCtx,
targetState: function () { return { region: SUPER.region, boss: SUPER.boss, diff: SUPER.diff, mode: SUPER.mode }; },
setTarget: function (region, boss, diff) { if (SIM.busy) return false; region = region == null ? '' : String(region); boss = boss == null ? '' : String(boss); diff = diff == null ? '' : String(diff); if (SUPER.region === region && String(SUPER.boss) === boss && String(SUPER.diff) === diff) return false; SUPER.region = region; SUPER.boss = boss; SUPER.diff = diff; superReset(); if (MODE === 'super') { render(); renderSim(); } return true; },
bossCard: bossCardHTML, showTip: showRaidTip, hideTip: hideRaidTip,
hide: hideEmbedded, refresh: function () { if (MODE === 'super') { render(); renderSim(); } },
under: window.__pcUnder,
name: nm,
refresh: function () { if (box && box.style.display !== 'none') { render(); renderSim(); } }
};
})();
(function () {
'use strict';
if (window.__pcCandy) return;
var NAMES = window.__pcltSpeciesNames || [];
var BOSS_CN = window.__pcltBossCn || {};
var FORM_CN = window.__pcltFormCn || {};
var nm = window.__pcltMonName;
var getAPI = window.__pcltGetAPI;
var TYPE_CN = {
normal: '一般', fire: '火', water: '水', grass: '草', electric: '电', ice: '冰',
fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能',
bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精'
};
function esc(v) {
return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
});
}
function typeName(type) { return TYPE_CN[type] || type || '未知'; }
function statusText(code) {
if (code === 'locked') return '糖果工厂未解锁';
if (code === 'day') return '今日数据未加载';
if (code === 'played') return '今日已挑战';
if (code === 'running') return '今日挑战进行中';
if (code === 'team') return '尚未选择队伍';
if (code === null || code === undefined || code === '') return '可挑战';
return code;
}
function candyTasteEffectHtml(label, pct) {
var n = Number(pct) || 0, a = Math.abs(n), r = Math.round(a * 10) / 10;
var num = Math.abs(r - Math.round(r)) < 0.05 ? String(Math.round(r)) : r.toFixed(1);
return '<span class="' + (n > 0 ? 'taste-up' : 'taste-dn') + '">' + label + (n > 0 ? ' +' : ' −') + num + '%</span>';
}
function candyTasteText(mon) {
if (!mon || !mon.taste) return '<span class="noneval">无</span>';
var API = getAPI(), T = API && API.TASTES; if (!T) return '<span class="noneval">无</span>';
var defs = [['atk', '攻击'], ['def', '防御'], ['spa', '特攻'], ['spd', '特防'], ['spe', '速度']], pos = [], neg = [];
for (var i = 0; i < defs.length; i++) {
var key = defs[i][0], label = defs[i][1], factor = 1;
try {
if (T.mult) factor = Number(T.mult(mon.taste, key));
else if (T.eff) { var up = (mon.taste.up || {})[key]; factor = 1 + (up ? Number(T.eff(up)) : 0) - (mon.taste.h === key ? 0.2 : 0); }
} catch (e) { factor = 1; }
if (!isFinite(factor)) factor = 1;
var pct = (factor - 1) * 100;
if (pct > 0.05) pos.push(candyTasteEffectHtml(label, pct));
else if (pct < -0.05) neg.push(candyTasteEffectHtml(label, pct));
}
var out = pos.concat(neg); return out.length ? out.join(' / ') : '<span class="noneval">无</span>';
}
function getCR() {
try { var API = getAPI(); return API && API.CandyRun ? API.CandyRun : null; } catch (e) { return null; }
}
function syncToday() {
var CR = getCR();
if (!CR) return;
try {
var td = CR.today && CR.today();
var run = CR.run && CR.run();
if ((!td || !td.day || !td.type) && run && run.day && run.type) td = { day: run.day, type: run.type };
if (td && td.day && td.type) {
state.td = { day: td.day, type: td.type, status: CR.why ? CR.why() : '' };
}
} catch (e) { }
}
var _primeTodayBusy = false;
function primeCandyToday() { if (state.td || state.busy || state.applying || _primeTodayBusy) return; _primeTodayBusy = true; getToday().then(function (td) { _primeTodayBusy = false; if (!state.busy && !state.applying) { if (!state.td) state.td = td; render(); } }, function () { _primeTodayBusy = false; }); }
function getToday() {
var CR = getCR();
if (!CR) return Promise.reject(new Error('还没捕获到糖果工厂接口'));
var td = null, run = null;
try { td = CR.today && CR.today(); } catch (e) { }
try { run = CR.run && CR.run(); } catch (e) { }
if ((!td || !td.day || !td.type) && run && run.day && run.type) td = { day: run.day, type: run.type };
var p;
if (td && td.day && td.type) {
p = Promise.resolve(td);
} else {
var load = null;
try { load = CR.loadDay ? CR.loadDay() : null; } catch (e) {
return Promise.reject(e);
}
p = Promise.resolve(load).then(function (v) {
var t2 = null;
try { t2 = CR.today && CR.today(); } catch (e) { }
return t2 || v;
});
}
return Promise.resolve(p).then(function (t) {
t = t || td;
if (!t || !t.day || !t.type) throw new Error('读不到今天糖果工厂的敌人类型');
var st = '';
try { st = CR.why ? CR.why() : ''; } catch (e) { }
return { day: t.day, type: t.type, status: st };
});
}
var CSS = ["#pccandy{position:fixed;z-index:2147483647;bottom:16px;right:16px;width:360px;max-width:calc(100vw - 32px);font:12px/1.5 system-ui,\"Microsoft YaHei\",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}","#pccandy .bd{padding:8px 10px 4px;max-height:calc(100vh - 160px);overflow:auto}","#pccandy .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font:inherit;font-weight:600}","#pccandy .run[disabled]{opacity:.5;cursor:default}","#pccandy .run.apply{margin-top:4px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text)}","#pccandy .err{color:#ff8c8c;padding:4px 0}","#pccandy .note{color:#9fb0c8;font-size:12px;padding:4px 0}","#pccandy .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px}","#pccandy .ft .need{margin-top:4px;color:#ffd479;font-weight:700;background:rgba(255,212,121,.13);border:1px solid rgba(255,212,121,.4);border-radius:5px;padding:3px 6px;text-align:center}","#pccandy.embed{position:static;z-index:auto;width:auto;max-width:none;background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible}","#pccandy.embed .bd{max-height:none;overflow:visible;padding:0}"];
var state = {
panel: null, body: null, min: false, busy: false, applying: false,
status: '', error: '', notice: '', result: null,
td: null, gen: 0, reqId: null, timer: null
};
function render() {
if (!state.body) return;
if (!state.td) syncToday();
var h = [], r = state.result, st = state.td ? statusText(state.td.status) : '';
var _ctp = (r && r.type) || (state.td && state.td.type), _ctitle = _ctp ? typeName(_ctp) : '…';
var scl = st === '可挑战' ? 'ok' : (st === '今日挑战进行中' || st === '今日已挑战') ? 'warn' : st === '糖果工厂未解锁' ? 'bad' : 'mute';
h.push('<div class="cd-hero"><div class="cd-top"><span class="cd-ico"><span class="cd-emoji pclt-keep-art">🍬</span></span><div class="cd-ttl"><small>糖果工厂 · 今日挑战</small><strong>今日属性：' + esc(_ctitle) + '</strong></div>' + (state.td ? '<span class="cd-status ' + scl + '">' + esc(st) + '</span>' : '') + '</div>');
if (r) h.push('<div class="cd-metrics"><div class="cd-floor"><small>预计最高层数</small><strong>' + esc(String(r.floors)) + '<em>层</em></strong></div></div>');
h.push('</div>');
if (!state.td) h.push('<div class="note">点击「推荐队伍」开始模拟。</div>');
if (state.busy) h.push('<div class="note">' + esc(state.status || '正在读取今日敌人…') + '</div>');
if (state.error) h.push('<div class="err">' + esc(state.error) + '</div>');
if (r) {
h.push('<div class="tmu-head"><span><i></i>推荐队伍</span><small>按出阵顺序 · ' + ((r.team || []).length) + ' 只 · 初筛 ' + esc(String(r.tested || 0)) + ' 支×' + esc(String(r.screenRuns || 1)) + '次 · 前' + esc(String(r.finalists || 0)) + '支各' + esc(String(r.runs || 1)) + '次</small></div><div class="tmu-list">');
(r.team || []).forEach(function (m, i) {
var ct = (candyTasteText(m) || '').split(' / ').join(' ');
h.push('<div class="tmu-row"><span class="tmu-rank">' + (i + 1) + '</span><div class="tmu-main"><div class="tmu-top"><b class="tmu-name" title="' + esc(nm(m.id)) + '">' + esc(nm(m.id)) + (m.shiny ? ' <em>✨</em>' : '') + '</b><small class="tmu-meta">Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</small></div><div class="tmu-taste">' + ct + '</div></div></div>');
});
h.push('</div><div class="tmu-actions"><button class="run recalc tmu-btn tmu-recalc pclt-act-start' + (state.busy ? ' stopping' : '') + '" id="pccandy-run"' + (state.applying ? ' disabled' : '') + '>' + (state.busy ? '停止模拟' : '推荐队伍') + '</button><button class="run apply tmu-btn tmu-apply pclt-act-apply" id="pccandy-apply"' + (state.busy || state.applying || (state.td && state.td.status === 'running') ? ' disabled' : '') + '>' + (state.applying ? '上阵中…' : '一键上阵') + '</button></div><div class="tmu-need">一键上阵需打开糖果工厂队伍编辑界面</div>');
} else {
h.push('<div class="tmu-actions"><button class="run recalc tmu-btn tmu-recalc sole pclt-act-start' + (state.busy ? ' stopping' : '') + '" id="pccandy-run"' + (state.applying ? ' disabled' : '') + '>' + (state.busy ? '停止模拟' : '推荐队伍') + '</button></div>');
}
if (state.notice) h.push('<div class="note" style="color:#7fe0a0">' + esc(state.notice) + '</div>');
if (r && state.td && (state.td.status === 'played' || state.td.status === 'running')) h.push('<div class="note">今日挑战已结束/进行中，推荐仅供参考。</div>');
state.body.innerHTML = h.join('');
try { var candyFoot = document.querySelector('#pclt-mg .mg-foot'); if (candyFoot) { candyFoot.style.display = ''; candyFoot.textContent = state.busy ? '糖果工厂 · 正在模拟…' : (r && Number(r.wallMs) > 0 ? '糖果工厂 · 共计 ' + (Number(r.wallMs) / 1000).toFixed(1) + ' 秒' : '糖果工厂'); } } catch (footErr) { }
var run = state.body.querySelector('#pccandy-run'); if (run) run.onclick = runCandy;
var apply = state.body.querySelector('#pccandy-apply'); if (apply) apply.onclick = applyTeam;
}
async function applyTeam() {
if (state.busy || state.applying || !state.result) return;
if (state.td && state.td.status === 'locked') {
state.error = '糖果工厂尚未解锁';
state.notice = '';
render();
return;
}
if (state.td && state.td.status === 'running') {
state.error = '当前正在进行糖果工厂挑战，无法更换队伍';
state.notice = '';
render();
return;
}
var API = getAPI();
if (!API || !API.Game) {
state.error = '还没捕获到游戏接口，请刷新页面后再试';
state.notice = '';
render();
return;
}
var CR = getCR();
var run = null;
try { run = CR && CR.run && CR.run(); } catch (e) { }
if (run) {
state.error = '当前正在进行糖果工厂挑战，无法更换队伍';
state.notice = '';
render();
return;
}
function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
function waitFor(fn, ms) {
return new Promise(function (resolve) {
var t0 = Date.now();
(function tick() {
var v = null;
try { v = fn(); } catch (e) { }
if (v) return resolve(v);
if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
setTimeout(tick, 30);
})();
});
}
function setField(el, v) {
if (!el) return;
try {
var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
d.set.call(el, v);
} catch (e) { el.value = v; }
el.dispatchEvent(new Event('input', { bubbles: true }));
}
function center(el) {
var r = el.getBoundingClientRect();
return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}
function tap(el) {
if (!el) return;
var c = center(el);
var base = {
bubbles: true, cancelable: true, composed: true, pointerId: 7,
pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
};
var down = Object.assign({ buttons: 1 }, base);
var up = Object.assign({ buttons: 0 }, base);
el.dispatchEvent(new PointerEvent('pointerdown', down));
el.dispatchEvent(new PointerEvent('pointerup', up));
}
function interfaceError() {
state.error = '请进入糖果工厂选择队伍界面';
state.notice = '';
render();
}
function candyEditorOpen() {
var modal = q('#evt-pick.open');
if (!modal || !modal.querySelector('#evt-team')) return false;
var page = null;
try {
if (API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') page = API.Screens.raid.page();
} catch (e) { }
if (page && page !== 'candy') return false;
if (q('#screen-raid.active #candy-root')) return true;
var head = modal.querySelector('#evt-pick-head');
var ht = head ? (head.textContent || '') : '';
return /Fabrique|糖果|Candy/i.test(ht);
}
if (!candyEditorOpen()) {
interfaceError();
return;
}
var G = API.Game, S = G.S;
if (!S || !Array.isArray(S.mons)) {
state.error = '读不到游戏存档';
state.notice = '';
render();
return;
}
var today = null;
try { today = CR && CR.today && CR.today(); } catch (e) { }
if (today && today.day && today.type && state.result.day && state.result.type &&
(today.day !== state.result.day || today.type !== state.result.type)) {
state.error = '今日糖果工厂的敌人已变化，请重新计算';
state.notice = '';
render();
return;
}
var uids = (state.result.team || []).map(function (m) { return m.uid; }).filter(Boolean);
if (uids.length !== 6) {
state.error = '推荐队伍数据不完整';
state.notice = '';
render();
return;
}
var by = {};
S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
if (uids.some(function (u) { return !by[u]; })) {
state.error = '推荐队伍中有宝可梦已不在当前 PC 中';
state.notice = '';
render();
return;
}
var keys = {};
for (const u of uids) {
const m = by[u];
const key = m.id + ':' + (m.shiny ? 's' : 'n');
if (keys[key]) {
state.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
state.notice = '';
render();
return;
}
keys[key] = 1;
}
function teamNow() {
var t = S.eventTeams && S.eventTeams.candy;
return Array.isArray(t) ? t.slice() : [];
}
function slotEl(uid) {
return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
}
function cellEl(uid) {
return qa('#evt-pc .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
}
async function closeFilters() {
if (q('#evt-shiny.on')) {
var sh = q('#evt-shiny');
if (sh) sh.click();
await sleep(40);
}
for (var i = 0; i < 12; i++) {
var all = q('#evt-active [data-clear="all"]');
if (all) { all.click(); await sleep(40); continue; }
var pills = qa('#evt-active [data-clear]');
if (pills.length) { pills[0].click(); await sleep(40); continue; }
break;
}
var search = q('#evt-search');
if (search) setField(search, '');
}
function gameNames(id) {
var out = [];
function add(v) {
if (v == null) return;
v = String(v).trim();
if (v && out.indexOf(v) < 0) out.push(v);
}
var dex = API.POKEDEX;
function speciesName(x) {
if (!dex) return null;
if (Array.isArray(dex)) {
for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
return null;
}
var row = dex[x];
return row && row.name ? row.name : null;
}
add(speciesName(id));
add(nm(id));
try {
if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
var base = API.FORMS.baseOf(id);
if (base && base !== id) {
add(speciesName(base));
add(nm(base));
var lab = API.FORMS.label ? API.FORMS.label(id) : '';
if (lab) {
var bn = speciesName(base) || nm(base);
add(bn + '·' + lab);
add(bn + ' ' + lab);
add(lab);
}
}
}
} catch (e) { }
return out;
}
async function findCell(uid) {
var cell = cellEl(uid);
if (cell) return cell;
var m = by[uid];
var names = gameNames(m.id);
var search = q('#evt-search');
for (const name of names) {
if (!search) break;
setField(search, name);
await sleep(90);
cell = await waitFor(function () { return cellEl(uid); }, 1600);
if (cell) return cell;
}
if (search) { setField(search, ''); await sleep(90); }
cell = cellEl(uid);
if (cell) return cell;
var grid = q('#evt-pc');
if (!grid) return null;
var sc = grid;
while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
sc = sc || document.scrollingElement;
if (!sc) return null;
var y0 = sc.scrollTop;
for (var i = 0; i < 60 && !cell; i++) {
sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
await sleep(110);
cell = cellEl(uid);
if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
}
return cell;
}
async function takeOut(uid) {
var s = slotEl(uid);
if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
s.scrollIntoView({ block: 'center' });
await sleep(40);
tap(s);
var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
}
async function putIn(uid) {
var cell = await findCell(uid);
if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
cell.scrollIntoView({ block: 'center' });
await sleep(70);
cell = cellEl(uid) || cell;
tap(cell);
var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
}
async function clearTeam() {
var guard = 0;
while (teamNow().length && guard++ < 10) {
await takeOut(teamNow()[0]);
}
if (teamNow().length) throw new Error('清空当前队伍失败');
}
async function setTeamOrder(list) {
await clearTeam();
var got = [];
for (const uid of list) {
await putIn(uid);
got = teamNow();
}
var now = teamNow();
if (now.length !== list.length || now.some(function (u, i) { return u !== list[i]; })) {
throw new Error('队伍编辑界面设置的顺序与推荐不一致');
}
}
var alreadyNow = teamNow(), alreadyWant = uids.slice();
if (alreadyNow.length === alreadyWant.length && !alreadyNow.some(function (u, i) { return u !== alreadyWant[i]; })) { state.error = ''; state.notice = '当前已经是推荐阵容！'; render(); return; }
state.applying = true;
state.error = '';
state.notice = '正在通过糖果工厂队伍编辑界面点击上阵…';
render();
var oldPE = state.panel ? state.panel.style.pointerEvents : '';
if (state.panel) state.panel.style.pointerEvents = 'none';
var prev = teamNow();
var want = uids.slice();
var restored = false;
try {
await closeFilters();
if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
try {
await setTeamOrder(want);
} catch (e) {
try {
await closeFilters();
await setTeamOrder(prev);
restored = true;
} catch (e2) { }
throw e;
}
}
if (state.result) state.result.currentFloor = null;
state.notice = '';
state.error = '';
} catch (e) {
state.notice = '';
state.error = '上阵失败：' + String((e && e.message) || e) +
(restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
} finally {
if (state.panel) state.panel.style.pointerEvents = oldPE || '';
state.applying = false;
render();
}
}
function stopCandy(msg){if(!state.busy)return;state.gen=(state.gen||0)+1;if(state.timer){clearTimeout(state.timer);state.timer=null;}var rid=state.reqId;state.reqId=null;state.busy=false;state.status='';state.error='';state.notice=msg||'已停止模拟，本次不生成推荐。';if(rid!=null&&window.__pcltSim&&typeof window.__pcltSim.cancel==='function'){try{window.__pcltSim.cancel(rid);}catch(e){}}render();}function runCandy(){if(state.busy){stopCandy();return;}if(state.applying)return;state.gen=(state.gen||0)+1;var gen=state.gen;state.busy=true;state.reqId=null;state.error='';state.notice='';state.result=null;state.status='读取今日敌人…';if(state.timer)clearTimeout(state.timer);state.timer=setTimeout(function(){if(gen===state.gen&&state.busy)stopCandy('模拟等待超过120秒，已自动停止。请稍后重新点击推荐队伍。');},120000);render();getToday().then(function(td){if(gen!==state.gen||!state.busy)return null;state.td=td;state.status='';render();var req=window.__pcltSim.request('candy',{day:td.day,type:td.type,mode:'quick'},{onProgress:function(m){if(gen!==state.gen||!state.busy)return;if(m&&m.label){state.status=m.label;render();}}});state.reqId=req.requestId;return req;}).then(function(res){if(gen!==state.gen||!state.busy)return;state.busy=false;state.reqId=null;if(state.timer){clearTimeout(state.timer);state.timer=null;}var out=res&&res.error?null:res;state.result=out;state.error=res&&res.error?String(res.error):'';state.status='';render();},function(err){if(gen!==state.gen)return;state.busy=false;state.reqId=null;if(state.timer){clearTimeout(state.timer);state.timer=null;}state.result=null;state.error=String((err&&err.message)||err);state.status='';render();});}function mount(host) {
if (!host) return;
var existing = document.getElementById('pccandy');
if (existing) {
if (existing.parentNode !== host) host.appendChild(existing);
state.panel = existing;
existing.classList.add('embed');
existing.style.display = '';
state.body = existing.querySelector('.bd');
syncToday();
render();
return;
}
var st = document.createElement('style');
st.textContent = CSS.join('\n');
document.head.appendChild(st);
var box = document.createElement('div');
box.id = 'pccandy';
box.innerHTML =
'<div class="bd"></div>' +
'<div class="ft"><div>糖果工厂 ·模拟会按队伍顺序重放糖果工厂的战斗 ·结果仅供参考。</div>' +
'<div class="need">一键上阵需打开糖果工厂队伍编辑界面</div>' +
'</div>';
box.classList.add('embed');
host.appendChild(box);
state.panel = box;
state.body = box.querySelector('.bd');
window.addEventListener('focus', function () { if (!state.busy) { syncToday(); render(); } });
syncToday();
render();
}
function showCandy(host) {
if (!host) return;
mount(host);
if (state.panel) {
state.panel.classList.add('embed');
if (state.panel.parentNode !== host) host.appendChild(state.panel);
state.panel.style.display = '';
}
syncToday();
primeCandyToday();
render();
}
function hideCandy() {
if (state.panel) state.panel.style.display = 'none';
}
function refreshCandy() {
if (!state.busy) { syncToday(); primeCandyToday(); render(); }
}
window.__pcCandy = { show: showCandy, hide: hideCandy, refresh: refreshCandy };
})();
(function () {
'use strict';
if (window.__pcBloc) return;
var NAMES = window.__pcltSpeciesNames || [];
var BOSS_CN = window.__pcltBossCn || {};
var FORM_CN = window.__pcltFormCn || {};
var nm = window.__pcltMonName;
var getAPI = window.__pcltGetAPI;
function esc(v) {
return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
});
}
var TASTE_CN = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度', all: '全能力' };
function tasteName(t) { return TASTE_CN[t] || t || '未知'; }
function fmtPct(v) { return (Math.max(0, Math.min(1, Number(v) || 0)) * 100).toFixed(1); }
function getBloc() {
try { var API = getAPI(); return API && API.BlocBoss ? API.BlocBoss : null; } catch (e) { return null; }
}
function pickToday() {
var B = getBloc(); if (!B) return null;
try {
var t = B.today && B.today();
var st = null; try { st = typeof B.why === 'function' ? B.why() : null; } catch (e2) { }
if (t && t.day && t.boss && t.taste) return { day: String(t.day), boss: Number(t.boss), taste: String(t.taste), status: st };
} catch (e) { }
return null;
}
function getToday() {
return new Promise(function (resolve, reject) {
var B = getBloc();
if (!B) return reject(new Error('还没捕获到游戏接口，请刷新页面后再试'));
var t = pickToday();
if (t) return resolve(t);
if (typeof B.loadDay === 'function') {
state.status = '读取今日首领…'; render();
Promise.resolve(B.loadDay()).then(function () {
var x = pickToday();
if (x) resolve(x);
else reject(new Error('暂时读不到今日首领和口味，请稍后重试'));
}, function (e) {
reject(new Error('读取今日首领失败：' + String((e && e.message) || e)));
});
return;
}
reject(new Error('暂时读不到今日首领和口味，请稍后重试'));
});
}
var CSS = ["#pcbloc{position:fixed;z-index:2147483647;top:70px;right:16px;width:380px;max-width:calc(100vw - 32px);font:12px/1.5 system-ui,\"Microsoft YaHei\",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}","#pcbloc .bd{padding:8px 10px 4px;max-height:calc(100vh - 160px);overflow:auto}","#pcbloc .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font:inherit;font-weight:600}","#pcbloc .run[disabled]{opacity:.5;cursor:default}","#pcbloc .run.apply{margin-top:4px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text)}","#pcbloc .err{color:#ff8c8c;padding:4px 0}","#pcbloc .note{color:#9fb0c8;font-size:12px;padding:4px 0}","#pcbloc .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px}","#pcbloc .ft .need{margin-top:4px;color:#ffd479;font-weight:700;background:rgba(255,212,121,.13);border:1px solid rgba(255,212,121,.4);border-radius:5px;padding:3px 6px;text-align:center}","#pcbloc.embed{position:static;z-index:auto;width:auto;max-width:none;background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible}","#pcbloc.embed .bd{max-height:none;overflow:visible;padding:0}"];
var state = {
panel: null, body: null, min: false, busy: false, applying: false, status: '',
error: '', notice: '', today: null, result: null, gen: 0, reqId: null, timer: null, runStart: 0
};
function syncToday() {
var t = pickToday();
if (t) state.today = t;
}
function render() {
if (!state.body) return;
if (!state.today) syncToday();
var h = [], r = state.result, bs = null;
try { var _bbApi = getBloc(); if (state.today && _bbApi && typeof _bbApi.why === 'function') bs = _bbApi.why(); } catch (e) { }
var bst = bs === 'locked' ? '宝可方块首领未解锁' : bs === 'day' ? '今日数据未加载' : bs === 'played' ? '今日已挑战' : bs === 'team' ? '尚未选择队伍' : '可挑战';
var bsc = !bs ? 'ok' : (bs === 'played' || bs === 'running') ? 'warn' : bs === 'locked' ? 'bad' : 'mute';
h.push('<div class="bb-hero"><div class="bb-top"><span class="bb-ico">◆</span><div class="bb-info"><small>宝可方块首领 · 今日挑战</small><strong>' + (state.today ? esc(nm(state.today.boss)) + '·' + esc(tasteName(state.today.taste)) + '型' : '今日首领') + '</strong></div>' + (state.today ? '<div class="bb-side"><span class="bb-status ' + bsc + '">' + esc(bst) + '</span></div>' : '') + '</div></div>');
if (!state.today) h.push('<div class="note">点击「推荐队伍」读取今日首领和口味并开始模拟。</div>');
if (state.busy) h.push('<div class="note">' + esc(state.status || '准备中…') + '</div>');
if (state.applying) h.push('<div class="note">' + esc(state.status || '正在一键上阵…') + '</div>');
if (state.error) h.push('<div class="err">' + esc(state.error) + '</div>');
if (r) {
function planCard(label, p, cls) {
if (!p) return '<div class="bb-plan ' + cls + '"><div class="bb-pltop"><span class="bb-plname">' + label + '</span><span class="bb-plnone">未设置队伍</span></div><div class="bb-bar"><i style="width:0%"></i></div></div>';
var pct = fmtPct(p.pct);
return '<div class="bb-plan ' + cls + '"><div class="bb-pltop"><span class="bb-plname">' + label + '</span><span class="bb-stage">阶段 ' + esc(String(p.step)) + (r.maxStep != null ? ' / ' + esc(String(r.maxStep)) : '') + '</span><span class="bb-pct">剩余HP ' + pct + '%</span></div><div class="bb-bar"><i style="width:' + pct + '%"></i></div></div>';
}
h.push('<div class="bb-cmphead"><span><i></i>队伍模拟对比</span><small>阶段越高、剩余HP越低，越接近通关</small></div><div class="bb-plans">' + planCard('当前队伍', r.current && r.current.plan, 'base') + planCard('一键优化（游戏内）', r.game && r.game.plan, 'game') + planCard('搜索推荐', r.best && r.best.plan, 'best') + '</div>');
var team = (r.best && r.best.team) || [];
h.push('<div class="tmu-head"><span><i></i>推荐队伍</span><small>按出阵顺序 · ' + team.length + ' 只</small></div><div class="tmu-list">');
team.forEach(function (m, i) {
h.push('<div class="tmu-row"><span class="tmu-rank">' + (i + 1) + '</span><div class="tmu-main"><div class="tmu-top"><b class="tmu-name" title="' + esc(nm(m.id)) + '">' + esc(nm(m.id)) + (m.shiny ? ' <em>✨</em>' : '') + '</b><small class="tmu-meta">Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</small></div></div></div>');
});
h.push('</div><div class="tmu-actions"><button class="run recalc tmu-btn tmu-recalc pclt-act-start' + (state.busy ? ' stopping' : '') + '" id="pcbloc-run"' + (state.applying ? ' disabled' : '') + '>' + (state.busy ? '停止模拟' : '推荐队伍') + '</button><button class="run apply tmu-btn tmu-apply pclt-act-apply" id="pcbloc-apply"' + (state.busy || state.applying ? ' disabled' : '') + '>' + (state.applying ? '上阵中…' : '一键上阵') + '</button></div><div class="tmu-need">一键上阵需打开宝可方块首领队伍编辑界面</div>');
} else {
h.push('<div class="tmu-actions"><button class="run recalc tmu-btn tmu-recalc sole pclt-act-start' + (state.busy ? ' stopping' : '') + '" id="pcbloc-run"' + (state.applying ? ' disabled' : '') + '>' + (state.busy ? '停止模拟' : '推荐队伍') + '</button></div>');
}
if (state.notice) h.push('<div class="note" style="color:#7fe0a0">' + esc(state.notice) + '</div>');
if (r && (bs === 'played' || bs === 'running')) h.push('<div class="note">今日挑战已结束/进行中，推荐仅供参考。</div>');
state.body.innerHTML = h.join('');
try { var blocFoot = document.querySelector('#pclt-mg .mg-foot'); if (blocFoot) { blocFoot.style.display = ''; blocFoot.textContent = state.applying ? '宝可方块首领 · 正在上阵…' : state.busy ? '宝可方块首领 · 正在模拟…' : (r && Number(r.wallMs) > 0 ? '宝可方块首领 · 共计 ' + (Number(r.wallMs) / 1000).toFixed(1) + ' 秒' : '宝可方块首领'); } } catch (footErr) { }
var run = state.body.querySelector('#pcbloc-run'); if (run) run.onclick = runBloc;
var apply = state.body.querySelector('#pcbloc-apply'); if (apply) apply.onclick = applyBlocTeam;
}
async function applyBlocTeam() {
if (state.busy || state.applying || !state.result || !state.result.best) return;
var API = getAPI();
if (!API || !API.Game) {
state.error = '还没捕获到游戏接口，请刷新页面后再试';
state.notice = '';
render();
return;
}
function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
function waitFor(fn, ms) {
return new Promise(function (resolve) {
var t0 = Date.now();
(function tick() {
var v = null;
try { v = fn(); } catch (e) { }
if (v) return resolve(v);
if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
setTimeout(tick, 30);
})();
});
}
function setField(el, v) {
if (!el) return;
try {
var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
d.set.call(el, v);
} catch (e) { el.value = v; }
el.dispatchEvent(new Event('input', { bubbles: true }));
}
function center(el) {
var r = el.getBoundingClientRect();
return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}
function tap(el) {
if (!el) return;
var c = center(el);
var base = {
bubbles: true, cancelable: true, composed: true, pointerId: 7,
pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
};
var down = Object.assign({ buttons: 1 }, base);
var up = Object.assign({ buttons: 0 }, base);
el.dispatchEvent(new PointerEvent('pointerdown', down));
el.dispatchEvent(new PointerEvent('pointerup', up));
}
function interfaceError() {
state.error = '请进入宝可方块首领选择队伍界面';
state.notice = '';
render();
}
function blocEditorOpen() {
var modal = q('#evt-pick.open');
if (!modal || !modal.querySelector('#evt-team')) return false;
var page = null;
try {
if (API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') page = API.Screens.raid.page();
} catch (e) { }
if (page && page !== 'bloc') return false;
if (q('#screen-raid.active #bloc-root')) return true;
var head = modal.querySelector('#evt-pick-head');
var ht = head ? (head.textContent || '') : '';
return /Boss des Pokéblocs|Pokéblocs|宝可方块|方块首领/i.test(ht);
}
if (!blocEditorOpen()) {
interfaceError();
return;
}
var G = API.Game, S = G.S;
if (!S || !Array.isArray(S.mons)) {
state.error = '读不到游戏存档';
state.notice = '';
render();
return;
}
var result = state.result;
var teamSize = Number(result.teamSize) || 10;
if (state.today && result.day && result.boss && result.taste &&
(state.today.day !== result.day || Number(state.today.boss) !== Number(result.boss) || state.today.taste !== result.taste)) {
state.error = '宝可方块首领或口味已变化，请重新模拟';
state.notice = '';
render();
return;
}
var uids = ((result.best && result.best.team) || []).map(function (m) { return m.uid; }).filter(Boolean);
if (uids.length !== teamSize) {
state.error = '推荐队伍数据不完整';
state.notice = '';
render();
return;
}
var by = {};
S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
if (uids.some(function (u) { return !by[u]; })) {
state.error = '推荐队伍中有宝可梦已不在当前 PC 中';
state.notice = '';
render();
return;
}
var keys = {};
for (const u of uids) {
const m = by[u];
const key = m.id + ':' + (m.shiny ? 's' : 'n');
if (keys[key]) {
state.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
state.notice = '';
render();
return;
}
keys[key] = 1;
}
var BB = API.BlocBoss;
if (BB && typeof BB.allowed === 'function') {
for (const u of uids) {
let ok = false;
try { ok = !!BB.allowed(by[u]); } catch (e) { }
if (!ok) {
state.error = '推荐队伍中有宝可梦当前不能用于宝可方块首领';
state.notice = '';
render();
return;
}
}
}
if (G.teamApart) {
for (let a = 0; a < uids.length; a++) for (let b = 0; b < a; b++) {
let apart = false;
try { apart = !!G.teamApart(by[uids[a]], by[uids[b]]); } catch (e) { }
if (apart) {
state.error = '推荐队伍包含不能同时上场的传说宝可梦';
state.notice = '';
render();
return;
}
}
}
function teamNow() {
var t = S.eventTeams && S.eventTeams.bloc;
return Array.isArray(t) ? t.slice() : [];
}
function slotEl(uid) {
return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
}
function cellEl(uid) {
return qa('#evt-pc .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
}
async function closeFilters() {
if (q('#evt-shiny.on')) {
var sh = q('#evt-shiny');
if (sh) sh.click();
await sleep(40);
}
for (var i = 0; i < 12; i++) {
var all = q('#evt-active [data-clear="all"]');
if (all) { all.click(); await sleep(40); continue; }
var pills = qa('#evt-active [data-clear]');
if (pills.length) { pills[0].click(); await sleep(40); continue; }
break;
}
var search = q('#evt-search');
if (search) setField(search, '');
}
function gameNames(id) {
var out = [];
function add(v) {
if (v == null) return;
v = String(v).trim();
if (v && out.indexOf(v) < 0) out.push(v);
}
var dex = API.POKEDEX;
function speciesName(x) {
if (!dex) return null;
if (Array.isArray(dex)) {
for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
return null;
}
var row = dex[x];
return row && row.name ? row.name : null;
}
add(speciesName(id));
add(nm(id));
try {
if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
var base = API.FORMS.baseOf(id);
if (base && base !== id) {
add(speciesName(base));
add(nm(base));
var lab = API.FORMS.label ? API.FORMS.label(id) : '';
if (lab) {
var bn = speciesName(base) || nm(base);
add(bn + '·' + lab);
add(bn + ' ' + lab);
add(lab);
}
}
}
} catch (e) { }
return out;
}
async function findCell(uid) {
var cell = cellEl(uid);
if (cell) return cell;
var m = by[uid];
var names = gameNames(m.id);
var search = q('#evt-search');
for (const name of names) {
if (!search) break;
setField(search, name);
await sleep(90);
cell = await waitFor(function () { return cellEl(uid); }, 1600);
if (cell) return cell;
}
if (search) { setField(search, ''); await sleep(90); }
cell = cellEl(uid);
if (cell) return cell;
var grid = q('#evt-pc');
if (!grid) return null;
var sc = grid;
while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
sc = sc || document.scrollingElement;
if (!sc) return null;
var y0 = sc.scrollTop;
for (var i = 0; i < 60 && !cell; i++) {
sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
await sleep(110);
cell = cellEl(uid);
if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
}
return cell;
}
async function takeOut(uid) {
var s = slotEl(uid);
if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
s.scrollIntoView({ block: 'center' });
await sleep(40);
tap(s);
var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
}
async function putIn(uid) {
var cell = await findCell(uid);
if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
cell.scrollIntoView({ block: 'center' });
await sleep(70);
cell = cellEl(uid) || cell;
tap(cell);
var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
await sleep(60);
if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
}
async function clearTeam() {
var guard = 0;
while (teamNow().length && guard++ < 10) {
await takeOut(teamNow()[0]);
}
if (teamNow().length) throw new Error('清空当前队伍失败');
}
async function setTeamOrder(list) {
await clearTeam();
var got = [];
for (const uid of list) {
await putIn(uid);
got = teamNow();
}
var now = teamNow();
if (now.length !== list.length || now.some(function (u, i) { return u !== list[i]; })) {
throw new Error('队伍编辑界面设置的顺序与推荐不一致');
}
}
var alreadyNow = teamNow(), alreadyWant = uids.slice();
if (alreadyNow.length === alreadyWant.length && !alreadyNow.some(function (u, i) { return u !== alreadyWant[i]; })) { state.error = ''; state.notice = '当前已经是推荐阵容！'; render(); return; }
state.applying = true;
state.error = '';
state.notice = '正在通过宝可方块首领队伍编辑界面点击上阵…';
render();
var oldPE = state.panel ? state.panel.style.pointerEvents : '';
if (state.panel) state.panel.style.pointerEvents = 'none';
var prev = teamNow();
var want = uids.slice();
var restored = false;
try {
await closeFilters();
if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
try {
await setTeamOrder(want);
} catch (e) {
try {
await closeFilters();
await setTeamOrder(prev);
restored = true;
} catch (e2) { }
throw e;
}
}
if (state.result) {
state.result.current = {
team: state.result.best.team.slice(),
plan: state.result.best.plan,
source: 'current'
};
}
state.notice = '';
state.error = '';
} catch (e) {
state.notice = '';
state.error = '上阵失败：' + String((e && e.message) || e) +
(restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
} finally {
if (state.panel) state.panel.style.pointerEvents = oldPE || '';
state.applying = false;
render();
}
}
var _primeBlocTodayBusy = false;
function primeBlocToday() { if (state.today || state.busy || state.applying || _primeBlocTodayBusy) return; _primeBlocTodayBusy = true; getToday().then(function (td) { _primeBlocTodayBusy = false; if (!state.busy && !state.applying) { if (!state.today) state.today = td; render(); } }, function () { _primeBlocTodayBusy = false; }); }
function stopBloc(msg){if(!state.busy)return;state.gen=(state.gen||0)+1;if(state.timer){clearTimeout(state.timer);state.timer=null;}var rid=state.reqId;state.reqId=null;state.busy=false;state.status='';state.error='';state.notice=msg||'已停止模拟，本次不生成推荐。';if(rid!=null&&window.__pcltSim&&typeof window.__pcltSim.cancel==='function'){try{window.__pcltSim.cancel(rid);}catch(e){}}render();}function runBloc(){if(state.busy){stopBloc();return;}if(state.applying)return;state.gen=(state.gen||0)+1;var gen=state.gen;state.busy=true;state.reqId=null;state.error='';state.notice='';state.result=null;state.runStart=Date.now();state.status='读取今日首领…';if(state.timer)clearTimeout(state.timer);state.timer=setTimeout(function(){if(gen===state.gen&&state.busy)stopBloc('模拟等待超过90秒，已自动停止。请稍后重新点击推荐队伍。');},90000);render();getToday().then(function(td){if(gen!==state.gen||!state.busy)return null;state.today=td;state.status='';render();var req=window.__pcltSim.request('bloc',{day:td.day,boss:td.boss,taste:td.taste},{onProgress:function(m){if(gen!==state.gen||!state.busy)return;if(m&&m.label){state.status=m.label;render();}}});state.reqId=req.requestId;return req;}).then(function(res){if(gen!==state.gen||!state.busy)return;state.busy=false;state.reqId=null;if(state.timer){clearTimeout(state.timer);state.timer=null;}state.result=res&&res.error?null:res;state.error=res&&res.error?String(res.error):'';if(state.result&&!state.result.wallMs)state.result.wallMs=Date.now()-(state.runStart||Date.now());if(state.result&&state.result.boss)state.today={day:state.result.day,boss:state.result.boss,taste:state.result.taste};state.status='';render();},function(err){if(gen!==state.gen)return;state.busy=false;state.reqId=null;if(state.timer){clearTimeout(state.timer);state.timer=null;}state.result=null;state.error=String((err&&err.message)||err);state.status='';render();});}function mount(host) {
if (!host) return;
var existing = document.getElementById('pcbloc');
if (existing) {
if (existing.parentNode !== host) host.appendChild(existing);
state.panel = existing;
existing.classList.add('embed');
existing.style.display = '';
state.body = existing.querySelector('.bd');
syncToday();
render();
return;
}
var st = document.createElement('style');
st.textContent = CSS.join('\n');
document.head.appendChild(st);
var box = document.createElement('div');
box.id = 'pcbloc';
box.innerHTML =
'<div class="bd"></div>' +
'<div class="ft"><div>宝可方块首领 ·模拟会按队伍顺序重放宝可方块首领的战斗 ·结果仅供参考。</div>' +
'<div class="need">一键上阵需打开宝可方块首领队伍编辑界面</div></div>';
box.classList.add('embed');
host.appendChild(box);
state.panel = box;
state.body = box.querySelector('.bd');
window.addEventListener('focus', function () { if (!state.busy) { syncToday(); render(); } });
syncToday();
render();
}
function showBloc(host) {
if (!host) return;
mount(host);
if (state.panel) {
state.panel.classList.add('embed');
if (state.panel.parentNode !== host) host.appendChild(state.panel);
state.panel.style.display = '';
}
syncToday();
primeBlocToday();
render();
}
function hideBloc() {
if (state.panel) state.panel.style.display = 'none';
}
function refreshBloc() {
if (!state.busy && !state.applying) { syncToday(); primeBlocToday(); render(); }
}
window.__pcBloc = { show: showBloc, hide: hideBloc, refresh: refreshBloc };
})();

// Built-in trade preview (migrated from the standalone userscript; read-only).
(function () { 'use strict'; if (window.__pcltTradePreview) return; window.__pcltTradePreview = { version: '1.0.0' }; try { if (window.__pcltHookFreeze) { window.__pcltHookFreeze(Object, 'page'); } else { var _freeze = Object.freeze; Object.freeze = function (o) { try { if (!window.__pcAPI && o && typeof o === 'object' && o.Adventure && o.Game && o.POKEDEX) { if (window.__pcltSetApi) window.__pcltSetApi(o, 'page'); else window.__pcAPI = o; } } catch (e) { } return _freeze.apply(Object, arguments); }; } } catch (e) { } var panel = null, timer = null, pickedClearTimer = 0; var picked = { offer: null, target: null, hover: null, lastTarget: null, targetFirst: false, hoverOffer: null }; function cancelPickedClear() { if (pickedClearTimer) { clearTimeout(pickedClearTimer); pickedClearTimer = 0; } } function clearPickedSelection() { cancelPickedClear(); picked.offer = null; picked.target = null; picked.hover = null; picked.targetFirst = false; picked.hoverOffer = null; } function schedulePickedClear() { if (pickedClearTimer) return; pickedClearTimer = setTimeout(function () { pickedClearTimer = 0; var tradeStillOpen = !!document.querySelector('#screen-trade.active') || !!document.querySelector('#modal-root.open .ot-dlg') || !!document.querySelector('.mvd-root.ot-dr'); var pickerOpen = !!document.querySelector('#modal-root .ot-pickdlg'); var confirmOpen = !!document.querySelector('#modal-root .ot-dlg:not(.ot-pickdlg)'); var detailOpen = !!document.querySelector('.mvd-root.ot-dr'); if (tradeStillOpen && (pickerOpen || confirmOpen || detailOpen)) return; clearPickedSelection(); try { render(); } catch (e) { } }, 1200); } var TIER = ['常见', '少见', '稀有']; var DEMAND = ['没人想要', '需求低', '有需求', '需求高']; var STYLE_ID = 'pclt-trade-style'; function api() { return window.__pcAPI || null; } function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); } function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); } function pct(n) { return (Math.round(n * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%'; } function speciesName(id, fallback) { try { if (window.__pcltMonName) { var cn = window.__pcltMonName(Number(id)); if (cn != null && String(cn) !== '') return String(cn); } } catch (e) { } return fallback || ('#' + id); } function fmtRange(lo, hi) { var a = Math.max(1, Math.round(lo)), b = Math.max(a + 1, Math.round(hi)); if (b < 60) return a + '–' + b + '分钟'; return Math.round(a) + '–' + Math.round(b) + '分钟'; } function fmtCountdown(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); if (s >= 3600) return Math.floor(s / 3600) + '小时' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + '分'; if (s >= 60) return Math.floor(s / 60) + '分' + String(s % 60).padStart(2, '0') + '秒'; return s + '秒'; } function addStyle() { if (document.getElementById(STYLE_ID)) return; var st = document.createElement('style'); st.id = STYLE_ID; st.textContent = [ '#pctp-panel{display:none!important}', '#pclt-trade-panel{position:fixed;top:86px;right:16px;width:342px;z-index:2147483002;color:#e8eef7;background:linear-gradient(165deg,#112437 0%,#0d1928 48%,#101823 100%);border:1px solid #2d4a62;border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.06);font:12px/1.55 system-ui,"Microsoft YaHei",sans-serif;overflow-x:hidden;overflow-y:auto;max-height:calc(100vh - 104px);scrollbar-width:thin;scrollbar-color:#355c70 transparent;display:none;user-select:text}', '#pclt-trade-panel *{box-sizing:border-box}', '#pclt-trade-panel .pctp-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:13px 14px 11px;background:linear-gradient(90deg,#17334b,#122438);border-bottom:1px solid rgba(123,192,231,.18)}', '#pclt-trade-panel .pctp-logo{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#82e2ef;background:rgba(75,183,211,.14);border:1px solid rgba(119,221,236,.38)}', '#pclt-trade-panel .pctp-ttl{flex:1;min-width:0}', '#pclt-trade-panel .pctp-kicker{font-size:10px;letter-spacing:1.1px;color:#73c9d7;font-weight:700}', '#pclt-trade-panel h2{margin:1px 0 0;font-size:16px;line-height:1.35;font-weight:800;color:#f4f8ff;letter-spacing:.3px}', '#pclt-trade-panel .pctp-tag{padding:2px 7px;border-radius:999px;border:1px solid rgba(126,206,195,.34);background:rgba(66,164,145,.13);color:#8fe0cf;font-size:10px;white-space:nowrap}', '#pclt-trade-panel .pctp-inner{padding:12px 14px 13px}', '#pclt-trade-panel .pctp-route{display:flex;align-items:center;gap:8px;padding:7px 10px;margin-bottom:8px;border-radius:9px;background:rgba(6,15,26,.48);border:1px solid rgba(132,170,204,.15)}', '#pclt-trade-panel .pctp-mon{flex:1;min-width:0;font-weight:700;color:#ffe08a;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}', '#pclt-trade-panel .pctp-arrow{color:#66cce3;font-size:15px;font-weight:800;flex:0 0 auto}', '#pclt-trade-panel .pctp-mon small{display:block;font-weight:400;color:#8396ac;font-size:10px;line-height:1.35}', '#pclt-trade-panel .pctp-hero-big.pctp-prob{font-size:23px}', '#pclt-trade-panel .pctp-shiny{display:inline-block;color:#ffd479;margin-left:3px}', '#pclt-trade-panel .pctp-banner{display:inline-flex;align-items:center;gap:5px;margin-bottom:8px;padding:2px 7px;border-radius:5px;background:rgba(91,187,222,.12);border:1px solid rgba(105,195,228,.25);font-size:10px;color:#8fd5ec;font-weight:600}', '#pclt-trade-panel .pctp-hero{padding:10px 11px 9px;margin-bottom:9px;border-radius:11px;border:1px solid #35586d;background:linear-gradient(135deg,rgba(40,107,125,.37),rgba(21,46,64,.42))}', '#pclt-trade-panel .pctp-hero.warn{border-color:#8d6434;background:linear-gradient(135deg,rgba(120,74,29,.36),rgba(53,35,21,.44))}', '#pclt-trade-panel .pctp-hero.good{border-color:#2d7b70;background:linear-gradient(135deg,rgba(24,119,105,.36),rgba(19,56,57,.42))}', '#pclt-trade-panel .pctp-hero.bad{border-color:#7b4250;background:linear-gradient(135deg,rgba(111,45,59,.34),rgba(54,25,36,.42))}', '#pclt-trade-panel .pctp-hero-top{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}', '#pclt-trade-panel .pctp-hero-label{font-size:10px;color:#9dbbce;letter-spacing:.3px}', '#pclt-trade-panel .pctp-hero-big{font-size:26px;line-height:1.15;font-weight:850;letter-spacing:-.3px;color:#8cebd8;font-variant-numeric:tabular-nums}', '#pclt-trade-panel .pctp-hero-big.warn{color:#ffd081}', '#pclt-trade-panel .pctp-hero-big.bad{color:#ff9aa3}', '#pclt-trade-panel .pctp-hero-state{font-size:11px;font-weight:700;color:#cddae8;margin-left:auto}', '#pclt-trade-panel .pctp-hero-sub{margin-top:3px;color:#a9bfd2;font-size:11px}', '#pclt-trade-panel .pctp-meter{height:5px;border-radius:99px;background:rgba(0,0,0,.34);overflow:hidden;margin-top:7px}', '#pclt-trade-panel .pctp-meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#36a6b9,#7de5ce)}', '#pclt-trade-panel .pctp-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:9px}', '#pclt-trade-panel .pctp-cell{padding:7px 9px;border-radius:9px;background:rgba(7,16,28,.5);border:1px solid rgba(119,153,184,.14);min-width:0}', '#pclt-trade-panel .pctp-cell small{display:block;color:#8098ad;font-size:10px;line-height:1.4}', '#pclt-trade-panel .pctp-cell b{display:block;color:#e5edf7;font-size:13px;margin-top:1px;font-weight:700}', '#pclt-trade-panel .pctp-bars{display:inline-flex;gap:2px;vertical-align:2px;margin-left:5px}', '#pclt-trade-panel .pctp-bars i{width:4px;height:9px;border-radius:1px;background:#2f3f50;display:block}', '#pclt-trade-panel .pctp-bars i.on{background:#70dda8}', '#pclt-trade-panel .pctp-note{padding:8px 9px;border-radius:8px;background:rgba(255,210,120,.065);border-left:2px solid rgba(255,210,120,.6);color:#b9c9d9;font-size:10.5px;line-height:1.7;margin-top:8px}', '#pclt-trade-panel .pctp-note b{color:#ffe0a1}', '#pclt-trade-panel .pctp-sec-h{display:flex;justify-content:space-between;align-items:center;margin:12px 0 5px;color:#80cbd9;font-size:10px;font-weight:700;letter-spacing:.5px}', '#pclt-trade-panel .pctp-sec-h span{font-weight:400;color:#70899f}', '#pclt-trade-panel .pctp-wish{display:flex;align-items:center;gap:7px;padding:5px 7px;margin-top:4px;border-radius:7px;background:rgba(127,101,185,.09);border:1px solid rgba(168,141,217,.15);font-size:10px;color:#aebed2}', '#pclt-trade-panel .pctp-wish b{flex:0 0 auto;color:#e4d7fb;font-size:11px;font-weight:700}', '#pclt-trade-panel .pctp-wish span{flex:1;color:#91a9be}', '#pclt-trade-panel .pctp-wish em{font-style:normal;color:#c8b2f2;font-weight:700}', '#pclt-trade-panel .pctp-empty{padding:11px 11px 10px;border-radius:10px;background:rgba(8,18,31,.46);border:1px dashed rgba(124,168,204,.26);color:#9db2c7;font-size:11px;line-height:1.8}', '#pclt-trade-panel .pctp-empty b{color:#dceaf5}', '#pclt-trade-panel .pctp-foot{margin-top:9px;padding-top:7px;border-top:1px dashed rgba(128,165,199,.16);color:#6f899f;font-size:9.5px;line-height:1.65}', '@media(max-width:1080px){#pclt-trade-panel{top:auto;bottom:10px;right:8px;left:auto;width:min(342px,calc(100vw - 16px));max-height:56vh;overflow:auto}}' , '#pclt-trade-panel{position:static;top:auto;right:auto;bottom:auto;left:auto;width:auto;max-height:none;z-index:auto;border:0;border-radius:0;box-shadow:none;background:transparent;overflow:visible;display:block;padding:0 10px 8px;color:#e8eef7;font:inherit;user-select:text}', '#pclt-trade-panel .pctp-head{position:static;border:1px solid #2b4a62;border-radius:10px;padding:9px 11px 8px;margin:2px 0 9px;background:linear-gradient(90deg,rgba(24,57,81,.88),rgba(18,39,59,.82))}', '#pclt-trade-panel .pctp-inner{padding:0}', '#pclt-trade-panel .pctp-logo{width:29px;height:29px;font-size:18px;border-radius:8px}', '#pclt-trade-panel .pctp-kicker{font-size:9.5px}', '#pclt-trade-panel h2{font-size:15px}', '#pclt-trade-panel .pctp-tag{font-size:9.5px}', '#pclt-trade-panel .pctp-sec-h .pctp-sh{display:inline-flex;align-items:center;color:#80cbd9;font-weight:700;letter-spacing:.5px}', '#pclt-trade-panel .pctp-sec-h .pctp-q{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:4px;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font-size:10px;font-weight:700;line-height:1;cursor:help;vertical-align:1px}' , '#pclt-trade-panel .pctp-sec-h .pctp-sh .ul-info{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:4px;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font:700 11px/1 system-ui,"Microsoft YaHei",sans-serif;letter-spacing:0;cursor:help;vertical-align:1px;outline:none;user-select:none;background:none}', '#pclt-trade-panel .pctp-offer+.pctp-offer{margin-top:10px;padding-top:10px;border-top:1px dashed rgba(128,165,199,.2)}', '#pclt-trade-panel .pctp-offers-label{margin:12px 0 8px;padding-top:10px;border-top:1px dashed rgba(128,165,199,.24);color:#8fbad6;font-size:10px;font-weight:700;letter-spacing:.4px}', '#pclt-trade-panel .pctp-verify-bad{margin:0 0 8px;padding:7px 9px;border:1px solid rgba(255,140,110,.38);border-left:3px solid #ff8f76;border-radius:8px;background:rgba(255,100,80,.09);color:#ffc2b0;font-size:11px;line-height:1.65}' ].join('\n'); document.head.appendChild(st); } function getState() { try { return (api().Game.S || {}); } catch (e) { return {}; } } function getConfig() { try { return (api().CONFIG && api().CONFIG.WORLD_TRADE) || {}; } catch (e) { return {}; } }
var pctpSpeedCache = {}, pctpBridgePingOk = 0;
function pctpDirectWorldTrade(WT) {
  try {
    if (!WT) return false;
    var ks = ['delayMin', 'speed', 'shinyDemand', 'shinyLeft', 'caps', 'day'];
    for (var i = 0; i < ks.length; i++) if (typeof WT[ks[i]] !== 'function') return false;
    return true;
  } catch (e) { return false; }
}
function pctpBridgeCall(op, data) {
  var h = null; try { h = window.__pcltHeadless; } catch (e) { }
  if (!h || typeof h.evalJSON !== 'function') return null;
  var dj = JSON.stringify(data || {}).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  var js = '(function(){var A=window.__pcltEngineState&&window.__pcltEngineState.api;if(!A)return null;var WT=A.WorldTrade,G=A.Game,cfg=A.CONFIG&&A.CONFIG.WORLD_TRADE;var D=' + dj + ';';
  if (op === 'ping') {
    js += 'return {ok:1};';
  } else if (op === 'speeds') {
    js += 'var out=[],n=Math.max(1,Math.min(2000,Number(D.n)||360));for(var i=0;i<n;i++){var v=1;try{v=Number(WT.speed((Number(D.start)+i)*60000));}catch(e){}out.push(isFinite(v)&&v>0?v:1);}return out;';
  } else if (op === 'mood') {
    js += 'try{return Number(WT.mood(Number(D.t)));}catch(e){return null;}';
  } else if (op === 'forecast') {
    js += 'var mon=D.mon||{},tid=D.tid,now=D.now,out={};'
      + 'try{out.raw=WT.delayMin(mon,tid);}catch(e){out.raw=null;}'
      + 'if(mon.shiny){try{var sd=Number(WT.shinyDemand(mon,tid));out.demand=isFinite(sd)?sd:null;}catch(e){out.demand=null;}}'
      + 'try{out.speedNow=Number(WT.speed(now));}catch(e){}'
      + 'try{out.tierIdx=Math.min(2,G.tierIndex(mon.id));out.remaining=WT.shinyLeft(mon.id);var caps=WT.caps();out.caps=caps;out.cap=Array.isArray(caps)?caps[out.tierIdx]:null;}catch(e){}'
      + 'try{var dayD=WT.day().d;out.today=dayD;var pend=0;(G.S.worldOuts||[]).forEach(function(x){if(x&&x.mon&&x.mon.shiny&&Math.min(2,G.tierIndex(x.mon.id))===out.tierIdx&&(x.day||dayD)===dayD)pend++;});out.pending=pend;out.used=Math.max(0,Number(out.cap)-Number(out.remaining)+pend);}catch(e){}'
      + 'try{out.fee=Math.round(G.tradeFee(mon)/2);}catch(e){}'
      + 'return out;';
  } else return null;
  js += '})()';
  try {
    var raw = h.evalJSON(js);
    if (!raw) return null;
    var out = JSON.parse(raw);
    if (out && out.__err) return null;
    return out;
  } catch (e) { return null; }
}
function pctpBridgeReady() {
  if (pctpBridgePingOk) return true;
  try { var r = pctpBridgeCall('ping', {}); if (r && r.ok) { pctpBridgePingOk = 1; return true; } } catch (e) { }
  return false;
}
function pctpSpeedAt(t) {
  var A = api(), WT = null;
  try { WT = A && A.WorldTrade; } catch (e) { }
  try { if (WT && typeof WT.speed === 'function') { var dv = Number(WT.speed(t)); if (isFinite(dv) && dv > 0) return dv; } } catch (e) { }
  var key = Math.floor(Number(t) / 60000);
  if (Object.prototype.hasOwnProperty.call(pctpSpeedCache, key)) return pctpSpeedCache[key] || 1;
  var start = key - 2, arr = pctpBridgeCall('speeds', {start: start, n: 360});
  if (arr && arr.length) { for (var i = 0; i < arr.length; i++) { var v = Number(arr[i]); pctpSpeedCache[start + i] = isFinite(v) && v > 0 ? v : 1; } }
  return pctpSpeedCache[key] || 1;
}
function pctpSpeedApi(WT) {
  try { if (WT && typeof WT.speed === 'function') return WT; } catch (e) { }
  return { speed: pctpSpeedAt };
}
function pctpMoodAt(t) {
  var A = api(), WT = null; try { WT = A && A.WorldTrade; } catch (e) { }
  try { if (WT && typeof WT.mood === 'function') { var v = Number(WT.mood(t)); if (isFinite(v) && v >= 0) return v; } } catch (e) { }
  var r = pctpBridgeCall('mood', {t: t});
  if (r != null && isFinite(Number(r))) return Number(r);
  return null;
} function gmcHash() { try { return localStorage.getItem('pclt-mg-gamehash') || ''; } catch (e) { return ''; } }
  function verifyTrade() { var A = api(), cfg = getConfig(), bad = [], ex = [['ON', true], ['BASE', 8], ['K', 2.5], ['MIN', 1], ['MAX', 60], ['JITTER', .2], ['PER_SPECIES', 5], ['PER_MAX', 10], ['HELD', .1], ['LIFE', 90], ['LIFE_MAX', 240], ['BOARD_SHINY', .2], ['SHINY_MORE', 3], ['SHINY_ONLINE', true], ['HOT', [.1, 7, 14]], ['SHINY_NEW', [[0, .15]]], ['SHINY_DAILY', 0], ['SHINY_DEMAND', [.45, .8, 2.5]], ['SHINY_WAIT', 1.5], ['SHINY_LAST', 3], ['SHINY_LAST_HALF', 18], ['SHINY_OFFERS', 3], ['SHINY_DUP', .08], ['OFFERS', 3], ['WISH_MAX', 5], ['WISH_RATE', .032], ['ANY_SHARE', .3], ['MYSTERY_SHARE', .02], ['FORM_SWAP', .5], ['SHINY_ACCEPT', .1], ['SHINY_FLOOR', .15], ['SHINY_TICK', [0, 20, 8, 12]], ['SHINY_TICK_FIRST', [0, .06, .13, .8]], ['SHINY_TICK_DECAY', .82], ['SHINY_TICK_P', [0, .009, .009, .12]], ['SHINY_SLOW', [3, 3, 3, 12]], ['SHINY_MIN', [3, 3, 3, 12]], ['SHINY_LIFE', 180], ['SHINY_TARGET', [180, 180, 90, 120]], ['SHINY_AFTER', .25], ['SHINY_SURE', [0, 0, 0, 1]], ['SHINY_MYST', {EVERY:[7.5,15,10],FIRST:[2,8],P:[.02,.108],BANDS:[[.8,1.25],[.5,1],[0,.8]],POP:2/3}], ['SHINY_MOOD', [[.15, .3, .6], [.6, 1, 1], [.2, 2, 1.6], [.05, 3, 2.5]]], ['SHINY_BAND', 1.8], ['NORMAL_BAND', 1.8], ['SHINY_GOLDEN', ['2026-12-19T15']]]; if (!cfg || !Object.keys(cfg).length) bad.push('交换配置未读取（接口未就绪）'); else ex.forEach(function (p) { if (p[0] === 'SHINY_ASK') { var av = JSON.stringify(cfg.SHINY_ASK); if (av !== '[0.6,0.25]') bad.push('SHINY_ASK'); } else if (JSON.stringify(cfg[p[0]]) !== JSON.stringify(p[1])) bad.push(p[0]); }); var wtObj = null, wtRead = true; try { wtObj = A && A.WorldTrade; } catch (e0) { wtRead = false; } if (wtRead && pctpDirectWorldTrade(wtObj)) { if (['delayMin', 'caps', 'shinyLeft', 'countShiny', 'day', 'tier', 'mood', 'speed', 'moodLevel', 'shinyDemand', 'mystPop', 'mystDemand', 'mystPick', 'mystTick', 'shinyLast', 'score', 'monScore', 'shinyScore', 'isLast', 'lastReg', 'trainer', 'trainerFor', 'worldForm', 'board', 'gotNew'].some(function (k) { return typeof wtObj[k] !== 'function'; })) bad.push('API'); } else if (!pctpBridgeReady()) bad.push('API'); try { var cached = JSON.parse(localStorage.getItem('pclt-mg-datacheck') || 'null'); var gk = (window.__pcltCheckGate || {});
    if (cached && Array.isArray(cached.bad) && gk.ver && cached.ver === gk.ver && gk.mk && cached.mk === gk.mk && (!gmcHash() || cached.hash === gmcHash())) cached.bad.forEach(function (x) { if (String(x).indexOf('交换') === 0) bad.push(x); }); } catch (e) { } bad = bad.filter(function (x, i, a) { return a.indexOf(x) === i; }); try { window.__pcltTradeVerify = { ok: !bad.length, bad: bad }; } catch (e) { } return bad; } function monLabel(m) { return String(speciesName(m.id, m.name)) + (m.shiny ? ' ✨' : '') + ' <small>Lv.' + m.level + '</small>'; } function findOwned(offer) { var S = getState(), pools = []; try { pools.push(S.mons || []); } catch (e) { } var fallback = null; for (var p = 0; p < pools.length; p++) { for (var i = 0; i < pools[p].length; i++) { var m = pools[p][i]; if (Number(m.id) === Number(offer.id) && Number(m.level) === Number(offer.level)) { if (!!m.shiny === !!offer.shiny) return m; if (!fallback) fallback = m; } } } if (fallback) { var copy = Object.assign({}, fallback); copy.shiny = !!offer.shiny; return copy; } return { id: offer.id, level: offer.level, shiny: !!offer.shiny, name: offer.name }; } function pctpTickRand(key) { var n = 2166136261, s = String(key); for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); n ^= n >>> 13; return (n >>> 0) / 4294967296; } function pctpTickPlan(to, WT) { var cfg = getConfig(), start = Number(to && to.at) || 0, expires = Number(to && to.expires) || 0; if (!to || to.myst || to.tx == null || !start || !expires) return null; if (to.no === true) return { state: 'fail', ready: 0, confirmed: true }; if (to.no === false || Number(to.ready) > 0) return { state: 'accept', ready: Number(to.ready) || 0, confirmed: to.no === false || Number(to.ready) > 0 }; var g = expires - 5 * 60000, deadline = Number(to.tt) > 0 ? start + Number(to.tt) * 60000 : Infinity, A = start; for (var i = 0; i < 1000; i++) { A += ((i === 0 && to.t0 || to.tx) * 60000) / (WT.speed(A) || 1); if (to.sure && A > Math.min(deadline, g)) return { state: 'accept', ready: Math.round(Math.min(deadline, g)), sure: true, confirmed: false, chance: 1 }; if (A > g) return { state: 'fail', ready: 0, failAt: g, confirmed: false }; var p = Math.max(Number(to.tp) || 0, (to.tf != null ? Number(to.tf) : Number(to.tp) || 0) * Math.pow(Number(to.tr) || 0, i)) * (A > deadline ? (to.ta != null ? Number(to.ta) : 1) : 1); if (pctpTickRand(to.id + ':' + i) < p) return { state: 'accept', ready: Math.round(A), confirmed: false, chance: p, tick: i }; } return { state: 'fail', ready: 0, failAt: g, confirmed: false }; } function pctpMystChance(cfg, pop) { var m = cfg && cfg.SHINY_MYST || {}, p = Array.isArray(m.P) ? m.P : [0, 0], a = Number(p[0]), b = Number(p[1]); if (!isFinite(a)) a = 0; if (!isFinite(b)) b = 0; return Math.max(0, Math.min(1, a + b * Math.max(0, Number(pop) || 0))); } function pctpShortNum(v, d) { var n = Number(v); if (!isFinite(n)) return d == null ? '' : String(d); return String(Math.round(n * 10) / 10); } function pctpCfgAt(v, idx, dflt) {
var x = Array.isArray(v) ? v[idx] : v;
if (x == null) x = dflt;
var n = Number(x);
return isFinite(n) ? n : (Number(dflt) || 0);
}
function shinyTickProfile(raw, demand, WT, cfg, now) {
var life = Number(cfg.SHINY_LIFE) || 180, jit = Number(cfg.JITTER) || 0;
var tickVal = cfg.SHINY_TICK != null && (Array.isArray(cfg.SHINY_TICK) ? cfg.SHINY_TICK[demand] != null : true) ? 1 : 0;
var tx = tickVal ? pctpCfgAt(cfg.SHINY_TICK, demand, 0) : 0, tp = pctpCfgAt(cfg.SHINY_TICK_P, demand, 0);
var firstRaw = cfg.SHINY_TICK_FIRST;
var firstVal = firstRaw != null && (Array.isArray(firstRaw) ? firstRaw[demand] != null : true) ? pctpCfgAt(firstRaw, demand, tp) : tp;
var tf = firstVal;
var tr = Number(cfg.SHINY_TICK_DECAY) || 0, tt = pctpCfgAt(cfg.SHINY_TARGET, demand, 0);
var ta = cfg.SHINY_AFTER != null ? Number(cfg.SHINY_AFTER) : 1;
var sure = Array.isArray(cfg.SHINY_SURE) ? !!cfg.SHINY_SURE[demand] : !!cfg.SHINY_SURE;
var profile = { tx: tx, tp: tp, tf: tf, tr: tr, tt: tt, ta: ta, sure: sure, success: 0, expectedMin: null };
if (!$pctpFinite(raw) || !tx || demand <= 0) return profile;
var g = now + Math.max(0, life - 5) * 60000, target = tt > 0 ? now + tt * 60000 : Infinity;
var slow = pctpCfgAt(cfg.SHINY_SLOW, demand, 1), minBase = pctpCfgAt(cfg.SHINY_MIN, demand, 0);
var base = Math.max(minBase, raw * slow), N = 96, massSum = 0, weightedSum = 0;
for (var z = 0; z < N; z++) {
var f = 1 - jit + 2 * jit * (z + .5) / N, t0 = base * f, A = now, surv = 1;
for (var o = 0; o < 1000; o++) {
A += ((o === 0 && t0 || tx) * 60000) / (WT.speed(A) || 1);
if (sure && A > Math.min(target, g)) { var until = Math.round(Math.min(target, g)); massSum += surv; weightedSum += surv * (until - now); surv = 0; break; }
if (A > g) break;
var p = Math.max(tp, tf * Math.pow(tr, o)) * (A > target ? ta : 1);
massSum += surv * p; weightedSum += surv * p * (A - now); surv *= 1 - p;
if (surv < 1e-9) break;
}
}
profile.success = Math.min(1, massSum / N);
profile.expectedMin = massSum > 0 ? weightedSum / massSum / 60000 : null;
return profile;
}
function $pctpFinite(v) { return typeof v === 'number' && isFinite(v); } function forecast(mon, targetId, targetName) {
var A = api(); if (!A) return null;
var G = null, WT = null; try { G = A.Game; WT = A.WorldTrade; } catch (e) { }
var cfg = getConfig();
if (!cfg.ON) return null;
var direct = pctpDirectWorldTrade(WT);
var shiny = !!mon.shiny, raw = null, demand = null, br = null, now = Date.now();
if (!direct) {
  br = pctpBridgeCall('forecast', { mon: { id: mon.id, level: mon.level, shiny: shiny, ivs: mon.ivs || null }, tid: targetId, now: now });
  if (!WT && !br) return null;
}
if (direct) {
  try { raw = WT.delayMin(mon, targetId); } catch (e) { raw = null; }
  if (shiny && typeof WT.shinyDemand === 'function') {
    try { var sd = Number(WT.shinyDemand(mon, targetId)); if (isFinite(sd)) demand = Math.max(0, Math.min(3, Math.round(sd))); } catch (e) { }
  }
} else if (br) {
  if (br.raw != null && isFinite(Number(br.raw))) raw = Number(br.raw);
  if (shiny && br.demand != null && isFinite(Number(br.demand))) demand = Math.max(0, Math.min(3, Math.round(Number(br.demand))));
}
if (demand == null) demand = raw == null ? 0 : (raw <= 5 ? 3 : raw <= 20 ? 2 : 1);
var slow = shiny ? pctpCfgAt(cfg.SHINY_SLOW, demand, 1) : 1, maxMin = Number(cfg.MAX) || 60;
var life = shiny ? (Number(cfg.SHINY_LIFE) || maxMin * slow) : maxMin;
var jit = Number(cfg.JITTER) || 0, speedNow = 1;
if (shiny) {
  if (direct) { try { var sp = Number(WT.speed(now)); if (isFinite(sp) && sp > 0) speedNow = sp; } catch (e) { } }
  else if (br && isFinite(Number(br.speedNow)) && Number(br.speedNow) > 0) speedNow = Number(br.speedNow);
  else { var spb = pctpSpeedAt(now); if (isFinite(spb) && spb > 0) speedNow = spb; }
}
var pe = raw == null ? null : (shiny ? Math.max(pctpCfgAt(cfg.SHINY_MIN, demand, 0), raw * slow) / speedNow : raw);
var lo = null, hi = null, timing = 0, success = 0, profile = null;
if (raw != null) {
  var sMin = 1 - jit, sMax = 1 + jit;
  if (shiny) {
    if (demand > 0) profile = shinyTickProfile(raw, demand, pctpSpeedApi(WT), cfg, now);
    success = profile ? profile.success : 0;
  } else {
    lo = raw * sMin; hi = raw * sMax;
    var cut = life / raw;
    timing = clamp((Math.min(sMax, cut) - sMin) / Math.max(.0001, sMax - sMin), 0, 1);
    success = timing;
  }
}
var remaining = null, cap = null, used = null, pendingShiny = 0, fTier = null;
if (direct) {
  try {
    var tierIdx = Math.min(2, G.tierIndex(mon.id)); fTier = tierIdx;
    remaining = WT.shinyLeft(mon.id); cap = WT.caps()[tierIdx];
    var todayD = null; try { todayD = WT.day().d; } catch (e) { }
    (getState().worldOuts || []).forEach(function (x) { if (x && x.mon && x.mon.shiny && Math.min(2, G.tierIndex(x.mon.id)) === tierIdx && (x.day || todayD) === todayD) pendingShiny++; });
    used = Math.max(0, Number(cap) - Number(remaining) + pendingShiny);
  } catch (e) { }
} else if (br) {
  if (br.tierIdx != null && isFinite(Number(br.tierIdx))) fTier = Number(br.tierIdx);
  if (br.remaining != null && isFinite(Number(br.remaining))) remaining = Number(br.remaining);
  if (br.cap != null && isFinite(Number(br.cap))) cap = Number(br.cap);
  if (br.used != null && isFinite(Number(br.used))) used = Number(br.used);
  if (br.pending != null && isFinite(Number(br.pending))) pendingShiny = Number(br.pending);
}
var fee = null;
if (direct) { try { fee = Math.round(G.tradeFee(mon) / 2); } catch (e) { } }
else if (br && br.fee != null && isFinite(Number(br.fee))) fee = Number(br.fee);
return { mon: mon, targetId: targetId, targetName: targetName, plus: '', shiny: shiny, raw: raw, pe: pe, demand: demand, expiryMin: life, jitter: jit, speedNow: speedNow, tick: profile, timing: timing, lo: lo, hi: hi, success: success, remaining: remaining, used: used, pendingShiny: pendingShiny, cap: cap, tierIdx: fTier, fee: fee };
}
function bars(d) { var s = '<span class="pctp-bars">'; for (var i = 0; i < 3; i++) s += '<i class="' + (i < d ? 'on' : '') + '"></i>'; return s + '</span>'; } function fmtMult(v) { v = Number(v); return String(Math.round(v * 100) / 100); } function renderForecast(f, mode, to) { var h = ''; if (mode === 'monitor' && to) { var A = api(), WT = null, now = Date.now(), ready = Number(to.ready) || 0, expires = Number(to.expires) || 0; try { WT = A && A.WorldTrade; } catch (e0) { } var shiny = !!(to.mon && to.mon.shiny); var ttLabel = Number(to.tt) > 0 ? Number(to.tt) + ' 分钟' : '目标时间内'; var nameA = f ? speciesName(f.mon.id, f.mon.name) : speciesName(to.mon && to.mon.id); var nameB = f ? f.targetName : (to.want === 0 ? (to.anyId ? speciesName(to.anyId) + ' ✨' : '任意缺失异色') : speciesName(to.want)); h += '<div class="pctp-route"><div class="pctp-mon">' + esc(nameA) + '<small>送出 · ' + (to.mon ? 'Lv.' + to.mon.level : '—') + '</small></div><div class="pctp-arrow">→</div><div class="pctp-mon">' + esc(nameB) + '<small>目标</small></div></div>'; if (!to.world) return h + '<div class="pctp-empty">当前报价不是「世界训练家」交换，预演仅支持本地世界交换。</div>'; if (shiny && to.myst) { var cfg = getConfig(), mcfg = cfg.SHINY_MYST || {}, firstR = Array.isArray(mcfg.FIRST) ? mcfg.FIRST : [2, 8], everyR = Array.isArray(mcfg.EVERY) ? mcfg.EVERY : [7.5, 15, 10], pop = Math.max(0, Math.min(1, Number(to.pop) || 0)), perP = pctpMystChance(cfg, pop), waitLeft = expires > now ? fmtCountdown(expires - now) : '即将返还', targetTxt = to.anyId ? speciesName(to.anyId) + ' ✨' : (Number(to.ready) > 0 ? '已选出目标' : '目标未锁定'), firstTxt = pctpShortNum(firstR[0]) + '–' + pctpShortNum(firstR[1]) + ' 分钟', everyTxt = everyR.map(function (v) { return pctpShortNum(v); }).join(' / ') + ' 分钟'; if (to.no === true) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次神秘异色挂单无人接受</div><div class="pctp-hero-big bad">' + esc(waitLeft) + '</div></div></div><div class="pctp-hero-sub">到期后返还 ' + esc(nameA) + '，不扣除今日异色交换次数，手续费一并退回。</div></div>'; h += '<div class="pctp-note">游戏已记录本次挂单未命中任何判定。到期后自动返还并退回手续费；到期返还或提前撤回都不扣今日异色次数。</div>'; } else if (Number(to.ready) > 0) { var rdy = Number(to.ready), readyTxt = rdy > now ? fmtCountdown(rdy - now) : '等待游戏结算'; h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次神秘异色判定已命中</div><div class="pctp-hero-big">' + esc(readyTxt) + '</div></div><span class="pctp-hero-state">目标：' + esc(targetTxt) + '</span></div><div class="pctp-hero-sub">命中时游戏已选出目标，成交后会收到这只异色；若期间该档今日异色交换额度已用完，仍可能被退回。</div></div>'; h += '<div class="pctp-note">挂出时没有锁定目标，本次是在判定命中时按候选池选出的具体异色。' + (rdy <= now ? '请保持页面开启，等待游戏处理成交。' : '预计 ' + esc(new Date(rdy).toLocaleTimeString('zh-CN', { hour12: false })) + ' 左右处理。') + '</div>'; } else { h += '<div class="pctp-hero"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次神秘异色挂单 · 等待判定</div><div class="pctp-hero-big" style="font-size:20px">目标未锁定</div></div><span class="pctp-hero-state">' + (to.sure ? '最高需求保障' : '每轮约 ' + pct(perP)) + '</span></div><div class="pctp-hero-sub">挂出时不会选择目标；每次判定命中后，才会从与你交出的宝可梦同档、通常是你尚未拥有的异色中挑选一只。</div></div>'; h += '<div class="pctp-note">首次判定约 ' + esc(firstTxt) + '；之后按候选池档位约每 ' + esc(everyTxt) + ' 判定一次。当前候选池热度每轮基础命中率约 ' + pct(perP) + '。' + (to.sure ? '最高需求档有保底，最迟到期前约 5 分钟成交。' : '若到期前没有命中，到期后自动返还并退回手续费。') + ' 报价到期还剩 ' + esc(waitLeft) + '。</div>'; } return h; } if (shiny && to.tx != null) { var plan = pctpTickPlan(to, pctpSpeedApi(WT)), actualWait = expires > now ? fmtCountdown(expires - now) : '即将返还'; if (!plan) return h + '<div class="pctp-empty">暂时无法读取这张挂单的判定参数。</div>'; var quotaNote = '若届时该档今日异色交换额度已用完，仍可能被退回；只有成交才消耗 1 次额度，失败或到期返还会退回手续费。'; if (plan.state === 'fail' && plan.confirmed) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次挂单无人接受</div><div class="pctp-hero-big bad">' + esc(actualWait) + '</div></div></div><div class="pctp-hero-sub">到期后返还 ' + esc(nameA) + '，不扣除今日异色交换次数，手续费一并退回。</div></div>'; h += '<div class="pctp-note">游戏已记录本次挂单未命中接受判定，不会在等待途中改判。到期后自动返还并退回手续费；到期返还或提前撤回都不扣今日异色次数。</div>'; } else if (plan.state === 'fail') { h += '<div class="pctp-hero warn"><div class="pctp-hero-top"><div><div class="pctp-hero-label">等待游戏确认失败</div><div class="pctp-hero-big">' + esc(actualWait) + '</div></div><span class="pctp-hero-state">脚本预计不会成交</span></div><div class="pctp-hero-sub">脚本已推算这张挂单直到截止都不会命中，目前是在等游戏写入最终失败结果。</div></div>'; h += '<div class="pctp-note">到期前约 5 分钟游戏确认失败后会变成红色「本次挂单无人接受」；到期返还时退回手续费，不扣今日异色次数。</div>'; } else if (plan.ready > now) { var wait = fmtCountdown(plan.ready - now); if (plan.sure && !plan.confirmed) { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">需求高 · 最迟此时成交</div><div class="pctp-hero-big">' + wait + '</div></div><span class="pctp-hero-state">最高需求保障</span></div><div class="pctp-hero-sub">' + new Date(plan.ready).toLocaleTimeString('zh-CN', { hour12: false }) + ' 左右为最迟成交时刻；期间也可能提前命中。游戏可能在下次刷新时才结算。</div></div>'; h += '<div class="pctp-note">该目标属于最高需求档：挂出后会在 ' + esc(ttLabel) + ' 内由游戏保证成交。若期间提前抽中，则会早于这个保底时刻。' + quotaNote + '</div>'; } else { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">' + (plan.confirmed ? '本次异色挂单已被接受 · 等待成交' : '预计成交时刻') + '</div><div class="pctp-hero-big">' + wait + '</div></div><span class="pctp-hero-state">' + (plan.confirmed ? '等待成交' : '随机判定将命中') + '</span></div><div class="pctp-hero-sub">' + new Date(plan.ready).toLocaleTimeString('zh-CN', { hour12: false }) + ' 左右处理成交。游戏可能在下次刷新时才结算。</div></div>'; h += '<div class="pctp-note">' + (plan.confirmed ? '游戏已记录本次挂单命中接受判定。' : '按这张挂单的参数、随机序列与届时市场速度推算，本次预计会在该时刻命中接受判定。') + quotaNote + '</div>'; } } else { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">' + (plan.confirmed ? '本次异色挂单已被接受' : '预计已可成交 · 等待游戏处理') + '</div><div class="pctp-hero-big">等待游戏处理</div></div><span class="pctp-hero-state">请保持页面开启</span></div><div class="pctp-hero-sub">报价到期还剩 ' + esc(actualWait) + '。游戏处理后会收到宝可梦；若对方宝可梦因故无法送达，你送出的宝可梦会留下，手续费也会退回。</div></div>'; h += '<div class="pctp-note">' + (plan.sure ? ('该目标属于最高需求档，最迟 ' + esc(ttLabel) + ' 内必成交。') : (plan.confirmed ? '游戏已记录本次挂单命中接受判定。' : '按挂单参数推算，接受判定已经命中。')) + quotaNote + '</div>'; } return h; } var hasRoll = shiny && to.ask != null && to.roll != null && ready > 0 && isFinite(Number(to.ask)) && isFinite(Number(to.roll)); var ask = hasRoll ? Math.max(0, Number(to.ask)) : null, moodMul = null, threshold = null, predicted = null; if (hasRoll) { try { var mm = pctpMoodAt(ready); moodMul = mm != null && isFinite(Number(mm)) && Number(mm) >= 0 ? Number(mm) : 1; } catch (e) { moodMul = 1; } threshold = Math.min(.95, ask * moodMul); predicted = Number(to.roll) < threshold; } var failed = to.no === true || (to.no == null && predicted === false); var accepted = to.no === false || (to.no == null && predicted === true); var waitEnd = expires > now ? fmtCountdown(expires - now) : '即将返还'; if (failed) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次交换未被接受</div><div class="pctp-hero-big bad">' + esc(waitEnd) + '</div></div></div><div class="pctp-hero-sub">到期后返还 ' + esc(nameA) + '，不扣除今日异色交换次数，手续费一并退回。</div></div>'; h += '<div class="pctp-note">本次接受判定未通过，到期后会自动返还，不会在等待期间重新变成功。挂单手续费会随返还原路退回。<b>到期返还或到期前主动撤回，都不会扣除今日异色交换次数。</b></div>'; } else if (accepted && ready > now) { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">' + (shiny ? '本次异色判定已通过 · 等待成交' : '等待成交时刻') + '</div><div class="pctp-hero-big">' + fmtCountdown(ready - now) + '</div></div><span class="pctp-hero-state">预计判定时刻</span></div><div class="pctp-hero-sub">' + new Date(ready).toLocaleTimeString('zh-CN', { hour12: false }) + ' 左右处理成交。游戏可能在下次刷新时才结算。</div></div>'; h += '<div class="pctp-note">' + (shiny ? (hasRoll ? '判定阈值 ' + pct(threshold) + '（基础接受率 ' + pct(ask) + ' × 判定时市场情绪 ×' + fmtMult(moodMul) + '，上限95%）；抽签值已通过。若期间该档今日异色额度已被用完，仍可能退回。' : '游戏已记录本次异色判定通过。若期间该档今日异色额度已被用完，仍可能退回。') : '普通报价没有随机接受判定，到点将由世界训练家接收。') + '</div>'; } else if (accepted) { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">' + (shiny ? '本次异色判定已通过' : '已到预计成交时刻') + '</div><div class="pctp-hero-big">等待游戏结算</div></div><span class="pctp-hero-state">请保持页面开启</span></div><div class="pctp-hero-sub">报价到期还剩 ' + fmtCountdown(Math.max(0, expires - now)) + '。游戏处理后会收到宝可梦；若对方宝可梦因故无法送达，你送出的宝可梦会留下，手续费也会退回。</div></div>'; } else if (ready === 0) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次已确定的接受结果：无人接受</div><div class="pctp-hero-big bad">' + fmtCountdown(Math.max(0, expires - now)) + '</div></div><span class="pctp-hero-state">等待过期返还</span></div><div class="pctp-hero-sub">到期后 ' + esc(nameA) + ' 回到你身边，手续费一并退回。</div></div>'; } else if (ready > now) { h += '<div class="pctp-hero' + (shiny ? '' : ' good') + '"><div class="pctp-hero-top"><div><div class="pctp-hero-label">' + (shiny ? '等待异色判定时刻' : '等待成交时刻') + '</div><div class="pctp-hero-big">' + fmtCountdown(ready - now) + '</div></div><span class="pctp-hero-state">预计判定时刻</span></div><div class="pctp-hero-sub">' + new Date(ready).toLocaleTimeString('zh-CN', { hour12: false }) + ' 左右处理。游戏可能在下次刷新时才结算。</div></div>'; if (shiny) h += '<div class="pctp-note">该挂单未记录可用的抽签结果，无法在本地提前判断；到点后由游戏按届时市场情绪和抽签值判定是否接受。</div>'; else h += '<div class="pctp-note">普通报价没有随机接受判定，到点将由世界训练家接收。</div>'; } else { h += '<div class="pctp-hero warn"><div class="pctp-hero-top"><div><div class="pctp-hero-label">已到预计判定时刻</div><div class="pctp-hero-big warn">等待游戏结算</div></div><span class="pctp-hero-state">请保持页面开启</span></div><div class="pctp-hero-sub">报价到期还剩 ' + fmtCountdown(Math.max(0, expires - now)) + '。游戏处理后会变成收到宝可梦或退回，未成交时手续费会一并退回。</div></div>'; } return h; } h += '<div class="pctp-route"><div class="pctp-mon">' + monLabel(f.mon) + '</div><div class="pctp-arrow">→</div><div class="pctp-mon">' + esc(f.targetName) + '<small>你想得到</small></div></div>'; h += '<div class="pctp-banner">' + (mode === 'pick2' ? '选择目标中 · 悬停任意目标即可预演' : '发布前预演 · 尚未挂出') + '</div>'; if (f.demand === 0) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次成交概率</div><div class="pctp-hero-big bad">不会成交</div></div><span class="pctp-hero-state">需求：没人想要</span></div><div class="pctp-hero-sub">该目标没有需求，挂出后会被直接标记为无人接受，不会安排训练家接单；到期返还时手续费会退回，不扣今日异色次数。</div></div>'; } else if (f.raw == null) { h += '<div class="pctp-hero bad"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次成交概率</div><div class="pctp-hero-big bad">无法估算</div></div><span class="pctp-hero-state">需求未知</span></div><div class="pctp-hero-sub">暂时取不到这个目标的需求数据，无法预测成交情况。</div></div>'; } else if (f.shiny) { var tk = f.tick || {}; h += '<div class="pctp-hero' + (f.success >= .3 ? '' : ' warn') + '"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次异色成交概率（预测）</div><div class="pctp-hero-big pctp-prob">' + pct(f.success) + '</div></div><span class="pctp-hero-state">需求：' + DEMAND[f.demand] + (tk.sure ? ' · 必成交' : '') + '</span></div><div class="pctp-hero-sub">' + (tk.sure ? '该目标属于最高需求档：最迟 ' + tk.tt + ' 分钟内必成交，期间也可能提前命中。' : '挂出后按需求档持续进行随机判定：首次命中率约 ' + pct(tk.tf) + '，未命中后每次的基础概率逐渐衰减至 ' + pct(tk.tp) + '。') + '</div></div>'; } else { h += '<div class="pctp-hero good"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次成交概率（预测）</div><div class="pctp-hero-big pctp-prob">' + (f.success >= .999 ? '100%' : pct(f.success)) + '</div></div><span class="pctp-hero-state">普通报价 · 无随机拒绝</span></div><div class="pctp-hero-sub">普通交换不会随机拒绝；若挂出后的等待浮动使判定时刻超过到期时间，则不会成交，到期返还时手续费会退回。</div></div>'; }
h += '<div class="pctp-grid">'; h += '<div class="pctp-cell"><small>系统需求</small><b>' + DEMAND[f.demand] + bars(f.demand) + '</b></div>'; h += '<div class="pctp-cell"><small>' + (f.shiny ? '预计成交用时（成功时）' : '预计等待') + '</small><b>' + (f.demand === 0 ? '不会成交' : f.raw == null ? '无法估算' : f.shiny && f.tick ? (f.tick.sure ? '最迟 ' + f.tick.tt + ' 分钟内' : (f.tick.expectedMin != null ? '约 ' + Math.round(f.tick.expectedMin) + ' 分钟' : '成功机会很低')) : '约 ' + fmtRange(f.lo, f.hi)) + '</b></div>'; h += '</div>'; var noteLines = []; if (f.shiny && f.remaining != null) noteLines.push('<b>今日' + TIER[f.tierIdx != null ? f.tierIdx : 0] + '档异色交换额度：' + f.used + '/' + f.cap + '</b>'); if (f.shiny && f.raw != null && f.tick) { noteLines.push('异色挂单改为挂出后持续判定：首次间隔与命中率、后续判定间隔和衰减都由需求档决定；最高需求档保证最迟 ' + f.tick.tt + ' 分钟内成交。'); if (!f.tick.sure) noteLines.push('首次判定概率约 ' + pct(f.tick.tf) + '；之后每次未命中，基础概率按 ×' + fmtMult(f.tick.tr) + ' 衰减，但最低不低于 ' + pct(f.tick.tp) + '；超过目标时间 ' + f.tick.tt + ' 分钟后，当次概率再降为原来的 ' + pct(f.tick.ta) + '。'); noteLines.push('当前市场速度 ×' + fmtMult(f.speedNow) + '，判定间隔会随市场速度变化；成交概率已综合挂出时的随机浮动与各次判定估算。若最终未成交，到期返还时手续费会一并退回。'); noteLines.push('系统的热门供给与重复异色命中只影响其他训练家的货架，不改变你这单的成交概率。'); } else if (f.raw != null && f.timing < .999) { noteLines.push('等待浮动可能让判定时刻超过到期时间，届时不会成交；到期返还时手续费会一并退回。'); } if (noteLines.length) h += '<div class="pctp-note">' + noteLines.join('<br>') + '</div>'; return h; } function wishSection() { var S = getState(), cfg = getConfig(), w = Array.isArray(S.tradeWish) ? S.tradeWish : []; var h = '<div class="pctp-sec-h"><span class="pctp-sh">心愿单出现机会<span class="ul-info" tabindex="0" data-tip="trade-wish-help" aria-label="心愿单出现机会说明">?</span></span><span>最多5种 · 非定时保证</span></div>'; if (!w.length) return h + '<div class="pctp-empty">还没有心愿单。添加后这里会提示每种心愿的大概出现机会。</div>'; for (var i = 0; i < w.length; i++) { var x = w[i], p = (Number(cfg.WISH_RATE) || 0) * (x.shiny ? (Number(cfg.BOARD_SHINY) || 0) : 1); var p60 = 1 - Math.pow(1 - p, 60); h += '<div class="pctp-wish"><b>' + (x.shiny ? '✨ ' : '') + esc(speciesName(x.id)) + '</b><span>每分钟约 ' + pct(p) + ' 机会 · 60分钟内 <em>' + pct(p60) + '</em></span></div>'; } return h; }  function renderMysteryPreview(mon, mode) { var cfg = getConfig(), mcfg = cfg.SHINY_MYST || {}, firstR = Array.isArray(mcfg.FIRST) ? mcfg.FIRST : [2, 8], everyR = Array.isArray(mcfg.EVERY) ? mcfg.EVERY : [7.5, 15, 10], pLo = pctpMystChance(cfg, 0), pHi = pctpMystChance(cfg, 1), firstTxt = pctpShortNum(firstR[0]) + '–' + pctpShortNum(firstR[1]) + ' 分钟', everyTxt = everyR.map(function (v) { return pctpShortNum(v); }).join(' / ') + ' 分钟'; var h = '<div class="pctp-route"><div class="pctp-mon">' + monLabel(mon) + '</div><div class="pctp-arrow">→</div><div class="pctp-mon">神秘异色 ✨<small>你想得到</small></div></div>'; h += '<div class="pctp-banner">' + (mode === 'pick2' ? '选择目标中 · 当前为神秘异色' : '发布前预演 · 神秘异色') + '</div>'; h += '<div class="pctp-hero"><div class="pctp-hero-top"><div><div class="pctp-hero-label">本次异色成交概率（预测）</div><div class="pctp-hero-big" style="font-size:15px">挂出后按轮判定</div></div></div><div class="pctp-hero-sub">挂出时不会锁定具体目标；每次判定命中后，游戏才会从与你交出的宝可梦同档、通常是你尚未拥有的异色中挑选一只。</div></div>'; h += '<div class="pctp-note">' + (mode === 'pick2' ? '<b>这不是固定目标：</b>选中神秘异色后，挂出时仍不会确定具体种名。目标只在某次判定命中时才被选出，命中后这里会显示实际目标。' : '<b>挂出时仍不会锁定目标：</b>确认框不会显示具体种名，只有判定命中时才会选出目标；到期未命中会返还。挂出后这里会显示判定状态和实际目标。') + '<br>首次判定约 ' + esc(firstTxt) + '；之后按候选池档位约每 ' + esc(everyTxt) + ' 判定一次；每轮基础命中概率约 ' + pct(pLo) + '–' + pct(pHi) + '（随候选池热度变化），最高需求档有保底。</div>'; return h; } function render() { var A = api(); if (!A || !A.Game) return; if (!document.body) return; addStyle(); if (!panel || !panel.isConnected) return; var tradeVisible = !!document.querySelector('#screen-trade.active') || !!document.querySelector('#modal-root.open .ot-dlg') || !!document.querySelector('.mvd-root.ot-dr'); if (!tradeVisible) schedulePickedClear(); var S = getState(), WT = null, cfg = getConfig(); try { WT = A.WorldTrade; } catch (e0) { } var waiting = Array.isArray(S.worldOuts) ? S.worldOuts.slice() : []; var offerList = [], offerSeen = {}; function addOffer(o) { if (!o || !o.world || !o.mon) return; var key = String(o.id || ((o.mon.uid || '') + '|' + String(o.want || ''))); if (offerSeen[key]) return; offerSeen[key] = true; offerList.push(o); } if (S.tradeOut) addOffer(S.tradeOut); waiting.forEach(addOffer); offerList.sort(function (a, b) { return ((Number(a.ready) || Number(a.expires)) || 0) - ((Number(b.ready) || Number(b.expires)) || 0); }); var modalPicker = document.querySelector('#modal-root .ot-pickdlg'); var modalConfirm = document.querySelector('#modal-root .ot-dlg:not(.ot-pickdlg)'); if (!picked.target) syncPickedTargetFromDetail(); if (modalConfirm) { var bnGive = modalConfirm.querySelector('.ot-bn-side.give img.art'); var bnGet = modalConfirm.querySelector('.ot-bn-side.get img.art'); function pctpConfirmId(img) { var mm = String((img && img.getAttribute('src')) || '').match(/\/pokemon\/art\/(?:shiny\/)?(\d+)\.(?:gif|png|webp)/i); return mm ? Number(mm[1]) : 0; } function pctpConfirmShiny(img) { try { var box = img.closest('.ot-bn-side') || img.parentElement; return !!(box && box.querySelector('.shiny-mk, .shiny-ico')); } catch (e) { return false; } } var bnGid = pctpConfirmId(bnGive), bnTid = pctpConfirmId(bnGet); if (bnGid > 0 && bnTid > 0) { if (!picked.offer) { var bnGrole = bnGive.closest('.ot-bn-side').querySelector('.ot-bn-role'); var gm = String((bnGrole && bnGrole.textContent) || '').match(/\d+/); var gshiny = pctpConfirmShiny(bnGive); picked.offer = { id: bnGid, level: gm ? Number(gm[0]) : 100, name: speciesName(bnGid) + (gshiny ? ' ✨' : ''), shiny: gshiny }; } if (!picked.target) { var tshiny = pctpConfirmShiny(bnGet); picked.target = { id: bnTid, name: speciesName(bnTid) + (tshiny ? ' ✨' : '') }; picked.hover = picked.target; } } } var h = '<div class="pctp-inner">'; var verifyBad = verifyTrade(); if (verifyBad.length) { var vbR = verifyBad.filter(function (x) { return x.indexOf('接口未就绪') < 0 && x !== 'API'; }); h += '<div class="pctp-verify-bad">⚠ 交换数据校验未通过：' + esc(verifyBad.length > 8 ? verifyBad.slice(0, 8).join('、') + '（共 ' + verifyBad.length + ' 项）' : verifyBad.join('、')) + '。' + (vbR.length ? '游戏可能已改动交换规则，预演结果仅供参考。' : '接口还没就绪，抓到接口后这里会自动恢复。') + '</div>'; } var displayed = false, drafting = !!(modalPicker || modalConfirm); if (modalConfirm && picked.offer && picked.target) { var m1 = findOwned(picked.offer), f1 = null; if (picked.target.mystery) { if (m1) { h += renderMysteryPreview(m1, 'confirm'); displayed = true; } } else { f1 = forecast(m1, picked.target.id, picked.target.name); if (f1) { h += renderForecast(f1, 'confirm', null); displayed = true; } } } else if (modalPicker && picked.offer) { var h2 = (modalPicker.querySelector('h2') || {}).textContent || ''; if (h2.indexOf('想要') >= 0) { var hov = picked.hover; if (!hov) { var cells = modalPicker.querySelectorAll('.ot-grid .ot-cell'); for (var ci = 0; ci < cells.length; ci++) { var fi = cells[ci].querySelector('img[data-id]'); if (fi) { hov = { id: Number(fi.getAttribute('data-id')), name: cells[ci].title }; break; } } } if (hov) { var m2 = findOwned(picked.offer), f2 = null; if (hov.mystery) { if (m2) { h += renderMysteryPreview(m2, 'pick2'); displayed = true; } } else { f2 = forecast(m2, hov.id, hov.name); if (f2) { h += renderForecast(f2, 'pick2', null); displayed = true; } } } } } else if (modalPicker && picked.target && !picked.offer) { var oh2 = (modalPicker.querySelector('h2') || {}).textContent || ''; if (oh2.indexOf('你的宝可梦') >= 0) { var hovOffer = picked.hoverOffer; if (!hovOffer) { var ocells = modalPicker.querySelectorAll('.ot-grid .ot-cell'); for (var oci = 0; oci < ocells.length; oci++) { hovOffer = offerFromPickerCell(ocells[oci]); if (hovOffer) break; } } if (hovOffer) { var m3 = findOwned(hovOffer), f3 = null; if (picked.target.mystery) { h += renderMysteryPreview(m3, 'pick2'); displayed = true; } else { f3 = forecast(m3, picked.target.id, picked.target.name); if (f3) { h += renderForecast(f3, 'pick2', null); displayed = true; } } } } } if (offerList.length) { if (displayed) h += '<div class="pctp-offers-label">已挂出的交换 · ' + offerList.length + ' / 3</div>'; for (var oi = 0; oi < offerList.length; oi++) { var to = offerList[oi], offerShiny = !!(to.mon && to.mon.shiny); var mon = { id: to.mon.id, level: to.mon.level, name: speciesName(to.mon.id) + (offerShiny ? ' ✨' : ''), shiny: offerShiny }; var targetName = to.want === 0 ? (to.anyId ? speciesName(to.anyId) + ' ✨' : '神秘异色（未定目标）') : speciesName(to.want) + (offerShiny ? ' ✨' : ''); var f0 = forecast(mon, to.want === 0 && to.anyId ? to.anyId : (to.want || 0), targetName); if (f0) { h += '<div class="pctp-offer">' + renderForecast(f0, 'monitor', to) + '</div>'; displayed = true; } } } if (!drafting) schedulePickedClear(); else cancelPickedClear(); if (!displayed) { h += '<div class="pctp-empty">请在游戏交换页选择「你交出的宝可梦」和「想要的种类」。</div>'; } h += wishSection() + '</div>'; if ((function () { try { var q = window.getSelection && window.getSelection(); if (!q || q.isCollapsed || !q.rangeCount) return false; function inside(n) { if (!n) return false; var e = n.nodeType === 1 ? n : n.parentNode; return e === panel || panel.contains(e); } return inside(q.anchorNode) || inside(q.focusNode); } catch (e) { return false; } })()) return; var tipShown = document.getElementById('pclt-mg-tip'); if (tipShown && tipShown.style.display === 'block') return; if (panel._pctpHtml !== h) { panel.innerHTML = h; panel._pctpHtml = h; } } function syncPickedTargetFromDetail() { if (picked.target) return; var detailEl = document.querySelector('.ot-dr[data-k]'); if (!detailEl) return; var detailId = Number(String(detailEl.getAttribute('data-k') || '').split(':')[0]); if (!(detailId > 0)) return; var detailTitle = String((detailEl.querySelector('h3') || {}).textContent || '').trim(); picked.target = { id: detailId, name: detailTitle || speciesName(detailId) }; picked.hover = picked.target; picked.targetFirst = true; picked.hoverOffer = null; } function offerFromPickerCell(cell) { if (!cell) return null; var img = cell.querySelector('img[data-id]'); if (!img) return null; var oid = Number(img.getAttribute('data-id')); if (!oid) return null; var tm = String(cell.title || '').match(/^(.*?)\s*Lv\.\s*(\d+)/); var oname = tm ? tm[1].trim() : speciesName(oid); var oleh = tm ? Number(tm[2]) : 100; var activeTabs = Array.prototype.slice.call(document.querySelectorAll('#screen-trade .ot-tabs [data-ot-tab]')); var oshiny = activeTabs.some(function (b) { return b.getAttribute('data-ot-tab') === '1' && b.classList.contains('on'); }); return { id: oid, level: oleh, name: oname, shiny: oshiny }; } document.addEventListener('mouseover', function (e) { if (!e.target || !e.target.closest) return; var mp = document.querySelector('#modal-root .ot-pickdlg'); if (!mp) return; var cell = e.target.closest('.ot-grid .ot-cell'); if (!cell || !mp.contains(cell)) return; var mh2 = (mp.querySelector('h2') || {}).textContent || ''; if (mh2.indexOf('想要') >= 0) { if (!picked.offer) return; var img = cell.querySelector('img[data-id]'); if (cell.classList.contains('ot-any-cell')) { picked.hover = { mystery: true, id: 0, name: '神秘异色' }; return; } if (!img) { picked.hover = null; return; } picked.hover = { id: Number(img.getAttribute('data-id')), name: cell.title || speciesName(Number(img.getAttribute('data-id'))) }; return; } if (mh2.indexOf('你的宝可梦') >= 0) { if (!picked.target) syncPickedTargetFromDetail(); if (!picked.target) { picked.hoverOffer = null; return; } picked.hoverOffer = offerFromPickerCell(cell); try { render(); } catch (err) { } } }, true); document.addEventListener('click', function (e) { if (!e.target || !e.target.closest) return; if (e.target.closest('.dc-x') || e.target.closest('button[aria-label="关闭"]') || e.target.closest('.mvd-root.ot-dr') === e.target) { clearPickedSelection(); return; } if (e.target.closest('#screen-trade .ot-box.get.add, #screen-trade .ot-box.give.add')) { clearPickedSelection(); return; } var actionBtn = e.target.closest('#modal-root .ot-dlg button, #modal-root .ot-dlg [role=button]'); if (actionBtn && !actionBtn.closest('.ot-pickdlg')) { clearPickedSelection(); return; } var cell = e.target.closest('#modal-root .ot-pickdlg .ot-grid .ot-cell'); if (!cell) { if (e.target.closest('#screen-trade .ot-cell')) clearPickedSelection(); return; } var mp = document.querySelector('#modal-root .ot-pickdlg'); if (!mp) return; var h2 = (mp.querySelector('h2') || {}).textContent || ''; if (h2.indexOf('想要') >= 0 && cell.classList.contains('ot-any-cell')) { picked.target = { mystery: true, id: 0, name: '神秘异色' }; picked.hover = picked.target; picked.targetFirst = !picked.offer; return; } var img = cell.querySelector('img[data-id]'); if (!img) return; var id = Number(img.getAttribute('data-id')); if (h2.indexOf('你的宝可梦') >= 0) { var tm = String(cell.title || '').match(/^(.*?)\s*Lv\.\s*(\d+)/); var name = tm ? tm[1].trim() : speciesName(id), level = tm ? Number(tm[2]) : 100; var ot = document.querySelector('#screen-trade .ot-tabs [data-ot-tab]'); var activeTabs = Array.prototype.slice.call(document.querySelectorAll('#screen-trade .ot-tabs [data-ot-tab]')); if (!picked.target) syncPickedTargetFromDetail(); var keepTarget = !!picked.targetFirst; picked.offer = { id: id, level: level, name: name, shiny: activeTabs.some(function (b) { return b.getAttribute('data-ot-tab') === '1' && b.classList.contains('on'); }) }; if (!keepTarget) { picked.target = null; picked.hover = null; } picked.hoverOffer = null; picked.targetFirst = false; } else if (h2.indexOf('想要') >= 0) { picked.target = { id: id, name: cell.title || speciesName(id) }; picked.hover = picked.target; picked.targetFirst = !picked.offer; picked.hoverOffer = null; } }, true); function tick() { try { render(); } catch (e) { try { console.warn('[交换预演]', e); } catch (_) { } } } window.__pcltTradeUi = { mount: function (el) { if (!el) return; panel = el; addStyle(); render(); if (!timer) timer = setInterval(tick, 350); } }; })();
(function () { 'use strict'; if (window.__pcltLoanTasteBadge) return; window.__pcltLoanTasteBadge = { version: '1.0.0' }; var LABEL = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' }; var FULL = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' }; var ORDER = ['atk', 'def', 'spa', 'spd', 'spe']; var CSS = ` #evt-lend .pc-cell > .pclt-lt { position: absolute; z-index: 5; left: 1px; right: 1px; bottom: 34px; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 1px 2px; pointer-events: auto; line-height: 1.12; } #evt-lend .pc-cell > .pclt-lt > .pclt-lt-item { display: inline-block; padding: 1px 4px; border-radius: 4px; background: rgba(10, 16, 28, .96); border: 1px solid rgba(255, 255, 255, .22); box-shadow: 0 1px 3px rgba(0, 0, 0, .65); font-size: 11px; font-weight: 800; letter-spacing: -.2px; white-space: nowrap; text-shadow: 0 1px 1px rgba(0, 0, 0, .9); } #evt-lend .pc-cell > .pclt-lt > .pclt-lt-up { color: #8df5ad; } #evt-lend .pc-cell > .pclt-lt > .pclt-lt-down { color: #ff9da7; } #pclt-mg .ug-pref{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px;padding:8px 10px;border:1px solid #304a64;border-radius:10px;background:rgba(7,17,29,.38)}#pclt-mg .ug-pref-name{display:flex;align-items:center;gap:2px;margin-right:auto;min-width:0}#pclt-mg .ug-pref-title{flex:none;min-width:0;font-size:12.5px;font-weight:750;color:#dceafa}#pclt-mg .ug-pref-toggle{position:relative;flex:none;width:44px;height:24px;padding:0;border:1px solid #3b5873;border-radius:999px;background:#1a2b3d;box-shadow:inset 0 2px 4px rgba(0,0,0,.22);cursor:pointer}#pclt-mg .ug-pref-toggle .ug-pref-knob{position:absolute;left:2px;top:2px;width:18px;height:18px;border-radius:50%;background:#8ca5be;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .15s,background .15s}#pclt-mg .ug-pref-toggle.on{background:#245fbb;border-color:#6eb3ff}#pclt-mg .ug-pref-toggle.on .ug-pref-knob{transform:translateX(20px);background:#fff}#pclt-mg .ug-pref-toggle:disabled{opacity:.5;cursor:default}#pclt-mg #pclt-mg-raid #pcra .row.rb-member{height:94px;min-height:94px;align-items:flex-start;gap:7px;padding:6px 9px 4px 7px;margin:0 0 6px;border-radius:11px}#pclt-mg #pclt-mg-raid #pcra .rb-member.rb-member-lent{border-color:#6f5893;background:linear-gradient(105deg,rgba(48,38,76,.77),rgba(27,31,52,.93))}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-rank{flex:0 0 20px;width:20px;height:20px;margin-top:0;border-radius:6px}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-minfo{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mline{display:flex;align-items:center;gap:5px;height:19px;overflow:visible;white-space:nowrap;flex:none}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-lend{flex:none;display:inline-flex;align-items:center;justify-content:center;width:auto;height:18px;min-width:20px;padding:0 5px;margin-left:0;border:1px solid #b790e8;border-radius:5px;background:linear-gradient(180deg,#6f4ca4,#53347f);color:#fff0ff;font-size:9.5px;font-weight:850;line-height:1;vertical-align:0;box-shadow:0 0 8px rgba(166,108,244,.28);cursor:help;user-select:none}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff2ca;font-size:12.5px;font-weight:800}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-meta{flex:none;color:#8daeca;font-size:9.8px;font-weight:500;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mlow{display:flex;align-items:flex-start;gap:7px;margin-top:3px;min-width:0;width:100%}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;align-items:flex-start}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-mstats{display:flex;gap:10px;margin-left:0;color:#8eabc4;font-size:9.5px;line-height:15px;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-mstats b{color:#def3ff;font-size:10.5px;font-weight:800;margin-left:2px}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-taste{display:flex;align-items:center;flex-wrap:nowrap;gap:4px;min-width:0;margin-top:3px;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-tg{height:18px;padding:0 5px;border-radius:5px;font-size:9.5px;font-weight:650;line-height:1}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-mstatus{display:flex;flex-direction:column;flex-wrap:nowrap;align-items:flex-start;gap:0;margin-top:2px;font-size:8.5px;line-height:11px;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mleft .rb-mstatus>span{display:block;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-mscore{flex:0 0 122px;width:122px;display:flex;flex-direction:column;align-items:flex-end;min-width:0;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-score{display:flex;flex-direction:column;align-items:flex-end;width:100%;margin-left:0;color:#96b1c9;font-size:9.5px;line-height:17px;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-scoremain{display:flex;align-items:baseline;justify-content:flex-end;gap:3px;width:100%;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-scoremain b{color:#ffd96e;font-size:16px;line-height:17px;font-weight:900;letter-spacing:.1px;margin-left:0}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-scoreinc{display:block;width:100%;text-align:right;line-height:11px;height:11px}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-lendinc{color:#dcc7f5;font-size:9px;font-weight:650;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-teamrow{display:flex;align-items:baseline;justify-content:flex-end;gap:3px;width:100%;margin-top:2px;color:#9bafc9;font-size:9.5px;line-height:16px;white-space:nowrap}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-teamrow b{color:#ffe08a;font-size:12.5px;font-weight:850}#pclt-mg #pclt-mg-raid #pcra .rb-member .rb-teaminc{display:block;width:100%;text-align:right;line-height:11px;height:11px;color:#dcc7f5;font-size:9px;font-weight:650;white-space:nowrap}@media (max-width:900px),(pointer:coarse){#evt-lend .pc-cell.pclt-has{aspect-ratio:auto;height:auto;min-height:var(--pclt-card-h,0px);padding-bottom:var(--pclt-bar-h,0px)}#evt-lend .pc-cell.pclt-has > .lvl{bottom:calc(var(--pclt-bar-h,0px) + 5px)}#evt-lend .pc-cell > .pclt-lt{position:absolute;top:auto;bottom:0;left:0;right:0;z-index:5;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:center;justify-content:flex-end;gap:2px;height:var(--pclt-bar-h,auto);padding:3px 2px 2px;border-top:1px dashed rgba(112,165,210,.26);background:rgba(7,16,28,.36);pointer-events:auto;line-height:1.12}#evt-lend .pc-cell > .pclt-lt > .pclt-lt-item{display:inline-flex;align-items:center;height:13px;box-sizing:border-box;padding:0 3px;font-size:9px;line-height:11px;letter-spacing:-.3px;max-width:100%;overflow:hidden;text-overflow:ellipsis}}#pclt-mg #pclt-mg-free .sp-sel{display:block;box-sizing:border-box;width:100%;flex:1;min-width:0;height:32px;margin:0;padding:0 9px;border:1px solid #3b5b7f;border-radius:8px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));color:#edf6ff;font-family:system-ui,"Microsoft YaHei",sans-serif;font-size:13px;font-weight:700;line-height:1.35;color-scheme:dark}#pclt-mg #pclt-mg-free .sp-sel:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)}#pclt-mg #pclt-mg-free .sp-sel option{background:#0b1a2d;color:#e7f2fd}#pclt-mg #pclt-mg-free .sp-sel[disabled]{opacity:.48;cursor:not-allowed}.pcfree .pcfree-target .pcfree-row label{flex:0 0 47px;font-size:12px;line-height:1.4}.pcfree .pcfree-target .pcfree-row{margin:3px 0}#pclt-mg .stg-parallel-toggle{position:relative;flex:none;margin-left:auto;width:46px;height:26px;padding:0;box-sizing:border-box;border:1px solid #3b5873;border-radius:999px;background:#1a2b3d;box-shadow:inset 0 2px 4px rgba(0,0,0,.22);cursor:pointer;vertical-align:middle;transition:background .15s,border-color .15s}#pclt-mg .stg-parallel-toggle .stg-parallel-knob{position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:#8ca5be;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .15s,background .15s}#pclt-mg .stg-parallel-toggle.on{background:#1f5fbd;border-color:#6eb3ff}#pclt-mg .stg-parallel-toggle.on .stg-parallel-knob{transform:translateX(20px);background:#fff}#pclt-mg .stg-parallel-toggle:disabled{opacity:.5;cursor:default}#pclt-mg .stg-parallel-toggle:focus-visible{outline:2px solid #82c5ff;outline-offset:2px}#pclt-mg .stg-parallel-toggle.on:focus-visible{outline-color:#9bd5ff}#pclt-mg .ug-pref-toggle:focus-visible{outline:2px solid #82c5ff;outline-offset:2px}
/* ===== Scheme1 light theme (3.53): full dual theme, no invert filter ===== */

html.pclt-theme-light body #pclt-mg{
  filter:none !important; background:#f4f7fb !important; color:#2b3e52 !important;
  border:1px solid #c9d6e6 !important; border-radius:14px !important;
  box-shadow:0 16px 42px rgba(31,55,88,.22), 0 2px 8px rgba(31,55,88,.10) !important;
}
html.pclt-theme-light body #pclt-mg .hd{
  background:#ffffff !important; border-bottom:0 !important;
  box-shadow:inset 0 -1px 0 #e1e9f3 !important;
}
html.pclt-theme-light body #pclt-mg .hd b{ color:#163651 !important; font-weight:800 !important; }
html.pclt-theme-light body #pclt-mg .hd .hd-qq{ color:#4d6a85 !important; font-weight:600 !important; }
html.pclt-theme-light body #pclt-mg .hd button{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .hd .hdr-r{ color:#6d8196 !important; }
html.pclt-theme-light body #pclt-mg .hd .hdr-r .chg-link{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .hd .m-refresh{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .hd .m-close{ color:#5a7086 !important; }
html.pclt-theme-light body #pclt-mg .bar{
  background:#f8fafd !important; border-bottom:1px solid #dfe8f2 !important;
}
html.pclt-theme-light body #pclt-mg .gbar{
  background:#eef4fb !important; border:1px solid #d3deeb !important; border-radius:11px !important;
  box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg .bar .m-tab,
html.pclt-theme-light body #pclt-mg .bar .m-group{
  background:#ffffff !important; color:#405a73 !important; border:0 !important;
  border-radius:8px !important; box-shadow:inset 0 0 0 1px #d4dfec, 0 1px 2px rgba(35,64,96,.07) !important;
}
html.pclt-theme-light body #pclt-mg .gbar .m-group{
  background:#ffffff !important; color:#405a73 !important; border:1px solid #d4dfec !important;
  border-radius:8px !important; box-shadow:0 1px 2px rgba(35,64,96,.07) !important;
}
html.pclt-theme-light body #pclt-mg .bar .m-tab.on,
html.pclt-theme-light body #pclt-mg .bar .m-group.on{
  background:#2f6fe4 !important; color:#ffffff !important;
  box-shadow:inset 0 0 0 1px #2f6fe4, 0 2px 6px rgba(47,111,228,.28) !important;
}
html.pclt-theme-light body #pclt-mg .gbar .m-group.on{
  background:#2f6fe4 !important; color:#ffffff !important; border-color:#2f6fe4 !important;
  box-shadow:0 2px 6px rgba(47,111,228,.28) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-main-frame{
  background:#edf3fa !important; border:1px solid #d2deec !important; border-radius:12px !important;
  box-shadow:none !important; margin:8px 9px 7px !important;
}
html.pclt-theme-light body #pclt-mg .mg-cat-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .mg-cat-title:before{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-free{
  padding:0 0 5px !important; background:transparent !important; color:#33475b !important;
}
html.pclt-theme-light body #pclt-mg .pcfree{ color:#33475b !important; padding-bottom:5px !important; }
html.pclt-theme-light body #pclt-mg .pcfree-card{
  background:#ffffff !important; border:1px solid #d7e2ef !important; border-radius:10px !important;
  box-shadow:0 2px 7px rgba(30,58,90,.06) !important; padding:6px 8px !important; margin-bottom:5px !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-row label{ color:#587089 !important; font-weight:700 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-row>span{ color:#70869b !important; }
html.pclt-theme-light body #pclt-mg .pcfree .sp-sel{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
  box-shadow:0 1px 2px rgba(30,58,90,.05) !important; font-weight:700 !important; color-scheme:light !important;
}
html.pclt-theme-light body #pclt-mg .pcfree .sp-sel[disabled]{
  background:#eef3f9 !important; color:#6f8499 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg .pcfree .sp-sel option{ background:#ffffff !important; color:#1f3347 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-search input{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
  box-shadow:inset 0 1px 2px rgba(30,58,90,.04) !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-search input::placeholder{ color:#879bae !important; }
html.pclt-theme-light body #pclt-mg .pcfree-search .pcfree-btn{
  background:var(--pclt-btn-primary-solid) !important; border-color:var(--pclt-btn-primary-bd) !important; color:var(--pclt-btn-primary-text) !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-btn:not(.pclt-act-start):not(.pclt-act-apply):not(.pclt-act-stop){
  background:var(--pclt-btn-secondary-bg) !important; color:var(--pclt-btn-secondary-text) !important; border:1px solid var(--pclt-btn-secondary-bd) !important;
  box-shadow:var(--pclt-btn-secondary-shadow) !important; font-weight:700 !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-teamtitle{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .pcfree-gtaste{
  background:transparent !important; border-color:transparent !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-gtaste-tag{
  color:#1f5fa8 !important; background:#e6f1ff !important; border:1px solid #b8d2f2 !important; border-radius:999px !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-gtaste label{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-gtaste .pcfree-hate,
html.pclt-theme-light body #pclt-mg .pcfree-hate{ color:#c0392b !important; }
html.pclt-theme-light body #pclt-mg .pcfree-gtaste .pcfree-like,
html.pclt-theme-light body #pclt-mg .pcfree-like{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .pcfree-slot{
  background:#f8fafd !important; border:1px solid #d7e2ef !important; border-radius:10px !important; box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-slot.bad{ border-color:#e2a2a8 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-no{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-name{ color:#1f2f3f !important; font-weight:800 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-x{
  background:#fff1f1 !important; border:1px solid #efb6bb !important; color:#c23b3b !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-opts{
  background:#f2f7fc !important; border-top:1px dashed #cbdaea !important; color:#5c7287 !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-opts select{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important; color-scheme:light !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-opts select[disabled]{
  background:#edf2f8 !important; color:#7a8da0 !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-opts input[type=checkbox]{ accent-color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-shiny{ color:#9a6a08 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-num{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
}
html.pclt-theme-light body #pclt-mg .pcfree-run .pcfree-row>span{ color:#70869b !important; }
html.pclt-theme-light body #pclt-mg .pcfree-results{
  background:#ffffff !important; border:1px solid #d7e2ef !important; color:#1f3347 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free select{
  background:#ffffff !important; background-image:none !important; color:#1f3347 !important;
  border-color:#b9cbde !important; color-scheme:light !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free select[disabled]{
  background:#eef3f9 !important; background-image:none !important; color:#6f8499 !important;
  border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free select option{
  background:#ffffff !important; color:#1f3347 !important;
}

html.pclt-theme-light body #pclt-mg .st{ background:#f8fafd !important; color:#587089 !important; border-top:0 !important; box-shadow:inset 0 1px 0 #dfe8f2 !important; }
html.pclt-theme-light body #pclt-mg .mg-foot{
  background:#f8fafd !important; border-top:1px solid #dfe8f2 !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .mg-list{ scrollbar-color:#b9cbde transparent !important; }
html.pclt-theme-light body #pclt-mg .ng-peer{
  background:#ffffff !important; border:1px solid #d4dfec !important; border-radius:10px !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important; color:#2b3e52 !important;
}
html.pclt-theme-light body #pclt-mg .ng-peer.ng-parent.has-shiny{
  border-color:#e8cd8a !important;
  background:linear-gradient(135deg,#fffdf6,#fff8e8) !important;
  box-shadow:inset 3px 0 0 #e6b84a, 0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ng-peer.pink{
  background:linear-gradient(135deg,#fffafc,#fff3f8) !important; border-color:#efc9da !important;
}
html.pclt-theme-light body #pclt-mg .ng-peer small,
html.pclt-theme-light body #pclt-mg .ng-peer small.ng-peer-label{ color:#5c7690 !important; font-weight:700 !important; }
html.pclt-theme-light body #pclt-mg .ng-peer b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ng-peer .ng-parent-shiny{ color:#a36a00 !important; text-shadow:none !important; }
html.pclt-theme-light body #pclt-mg .ng-peer .ng-parent-star{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-mg .ng-peer .ul-info,
html.pclt-theme-light body #pclt-mg .ng-hero .ul-info,
html.pclt-theme-light body #pclt-mg .mg-cat-title .ul-info{
  color:#2f6fe4 !important; border:1px solid #a9c3df !important; background:#ffffff !important;
}
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster{ color:#2b3e52 !important; }
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot{
  border:1px solid #cbd9e8 !important; background:#f2f7fc !important; color:#2c455f !important;
  border-radius:5px !important;
}
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rno{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto{
  border-style:dashed !important; border-color:#b2a4da !important; background:#f2eefb !important; color:#6653a3 !important;
}
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny{ color:#a56b00 !important; }
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-roster-empty{ color:#72879b !important; }
html.pclt-theme-light body #pclt-mg .ng-peers .ng-peer .ng-spiky-big{ color:#173b5c !important; text-shadow:none !important; }
html.pclt-theme-light body #pclt-mg .ng-peers .ng-peer .ng-spiky-big.ng-spiky-pink{ color:#b63d72 !important; }
html.pclt-theme-light body #pclt-mg .ng-peers .ng-peer .ng-spiky-sub{ color:#667d94 !important; }
html.pclt-theme-light body #pclt-mg .ng-peers .ng-peer .ng-spiky-sub.ng-spiky-source{ color:#b63d72 !important; }
html.pclt-theme-light body #pclt-mg .ng-peers .ng-peer .ng-spiky-sub.ng-spiky-warn{ color:#a36a00 !important; text-shadow:none !important; }
html.pclt-theme-light body #pclt-mg .ng-hero{ border-radius:10px !important; }
html.pclt-theme-light body #pclt-mg .ng-hero.gold{
  background:linear-gradient(90deg,#fffaf0,#fff5df) !important;
  border:1px solid #ecd18a !important; border-left:3px solid #e2a83a !important;
  box-shadow:0 2px 7px rgba(160,115,30,.08) !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.pink{
  background:linear-gradient(90deg,#fff7fb,#fff0f7) !important;
  border:1px solid #efc9da !important; border-left:3px solid #e08fb5 !important;
}
html.pclt-theme-light body #pclt-mg .ng-ey{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ng-nextbox{
  background:#ffffff !important; border:1px solid #d9c493 !important; color:#3a2f1a !important;
}
html.pclt-theme-light body #pclt-mg .ng-nextbox small{ color:#7e6a45 !important; }
html.pclt-theme-light body #pclt-mg .ng-nextbox b{ color:#3a2f1a !important; }
html.pclt-theme-light body #pclt-mg .ng-big{ color:#b26b00 !important; text-shadow:none !important; }
html.pclt-theme-light body #pclt-mg .ng-hero.pink .ng-big{ color:#b13a75 !important; }
html.pclt-theme-light body #pclt-mg .ng-chip{
  background:#eef3f9 !important; border:1px solid #c8d7e7 !important; color:#38516a !important;
}
html.pclt-theme-light body #pclt-mg .ng-chip.gold{
  background:#fff2cd !important; border-color:#e3c16e !important; color:#7a5200 !important;
}
html.pclt-theme-light body #pclt-mg .ng-desc{ color:#5a6c80 !important; }
html.pclt-theme-light body #pclt-mg .ng-need-label{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ng-hero.ng-shiny-now .ul-next-shiny{
  box-shadow:inset 0 0 0 1px rgba(224,167,66,.28);
}
html.pclt-theme-light body #pclt-mg .ng-spiky-notice{ color:#8c6a2e !important; }
html.pclt-theme-light body #pclt-mg .ng-hero.gold .ng-slot-out,
html.pclt-theme-light body #pclt-mg .ng-slot-out{
  background:#e6f2fd !important; border:1px solid #9cc1df !important; color:#185585 !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero .ng-pred-slot{ color:#176a9e !important; }
html.pclt-theme-light body #pclt-mg .ul-sec{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ul-sec .muted{ color:#6d8196 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-grid{ gap:7px !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-card{
  background:#ffffff !important; border:1px solid #d4dfec !important; border-radius:10px !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important; color:#2b3e52 !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-card.ready{
  border-color:#c5dfcf !important; background:linear-gradient(145deg,#fbfffc,#effaf4) !important;
  box-shadow:inset 3px 0 0 #4fbf87, 0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-card.shiny{
  border-color:#e8cc86 !important; background:linear-gradient(145deg,#fffdf5,#fff6e1) !important;
  box-shadow:inset 3px 0 0 #e6b84a, 0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-no{ color:#70869b !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-state.mute{
  color:#61758a !important; background:#f0f5fa !important; border:1px solid #d2deea !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-state.gold{
  color:#8b5f00 !important; background:#fff4d6 !important; border:1px solid #e2c27a !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-name{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-card.shiny .ng-egg-name{ color:#8a5c00 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-berry{
  color:#62778c !important; background:#f1f6fb !important; border:1px solid #d5e0eb !important;
}
html.pclt-theme-light body #pclt-mg .ng-egg-timer{ border-top:1px dashed #d5e0eb !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-progress{ background:#e2ebf4 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-progress i{ background:linear-gradient(90deg,#3f8ed9,#63bfe8) !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-timer.ready .ng-egg-progress i{ background:linear-gradient(90deg,#4fbf87,#83e3ae) !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-remain{ color:#425b73 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-remain small{ color:#7f92a5 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-remain b{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .ng-egg-timer.ready .ng-egg-remain{ color:#198754 !important; }
html.pclt-theme-light body #pclt-mg .ng-target{
  background:#f8fbfe !important; border:1px solid #d6e1ed !important; border-radius:7px !important; color:#33475b !important;
}
html.pclt-theme-light body #pclt-mg .ng-target b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ng-target span{ color:#667b90 !important; }
html.pclt-theme-light body #pclt-mg .ng-target.next{
  border-color:#d9bd7e !important; background:#fff8e8 !important;
}
html.pclt-theme-light body #pclt-mg .ng-gate,
html.pclt-theme-light body #pclt-mg .ng-subtabs{
  background:#f8fbfe !important; border:1px solid #d6e1ed !important;
}
html.pclt-theme-light body #pclt-mg .ng-gate-t{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ng-gate p{ color:#64798e !important; }
html.pclt-theme-light body #pclt-mg .ng-sub{ color:#64798e !important; }
html.pclt-theme-light body #pclt-mg .ng-sub.on{ background:#2f6fe4 !important; color:#ffffff !important; }


/* ===== Scheme1 full light theme: shared token overrides & generic controls ===== */
html.pclt-theme-light body #pclt-mg{
  filter:none !important; color:var(--pclt-text-title) !important;
}
html.pclt-theme-light body #pclt-mg img,
html.pclt-theme-light body #pclt-mg svg,
html.pclt-theme-light body #pclt-mg .lc-ava,
html.pclt-theme-light body #pclt-mg .pclt-keep-art,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava img{
  filter:none !important;
}
html.pclt-theme-light body #pclt-mg .upd-bar{
  background:#fff7e5 !important; color:#855a10 !important; border-bottom:1px solid #efd699 !important;
}
html.pclt-theme-light body #pclt-mg .upd-link{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .mg-list{ scrollbar-color:#b9cbde transparent !important; }
html.pclt-theme-light body #pclt-mg .mg-foot{
  background:#f8fafd !important; border-top:1px solid #dfe8f2 !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .st{
  background:#f8fafd !important; color:#587089 !important; border-top:1px solid #dfe8f2 !important;
}
html.pclt-theme-light body #pclt-mg .mg-cat-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .mg-cat-title .ul-info,
html.pclt-theme-light body #pclt-tools .ul-info,
html.pclt-theme-light body #pclt-mg .ul-info{
  color:#2f6fe4 !important; border:1px solid #a9c3df !important; background:#ffffff !important;
}
html.pclt-theme-light body #pclt-mg .ul-sec{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ul-sec .muted,
html.pclt-theme-light body #pclt-mg .muted{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ul-warn{
  background:#fff4d6 !important; border-color:#ecd18a !important; color:#82570a !important;
}
html.pclt-theme-light body #pclt-mg select,
html.pclt-theme-light body #pclt-mg input,
html.pclt-theme-light body #pclt-mg textarea{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
  color-scheme:light !important; box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg select option{ background:#ffffff !important; color:#1f3347 !important; }
html.pclt-theme-light body #pclt-mg select[disabled],
html.pclt-theme-light body #pclt-mg input[disabled],
html.pclt-theme-light body #pclt-mg textarea[disabled]{
  background:#eef3f9 !important; color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg input::placeholder,
html.pclt-theme-light body #pclt-mg textarea::placeholder{ color:#6f8499 !important; }
html.pclt-theme-light body #pclt-mg input[type=checkbox]{ accent-color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .sh-btn,
html.pclt-theme-light body #pclt-mg .pt-btn,
html.pclt-theme-light body #pclt-mg .sv-btn,
html.pclt-theme-light body #pclt-mg .stg-opt,
html.pclt-theme-light body #pclt-mg .tmu-btn:not(.pclt-act-start):not(.pclt-act-apply):not(.pclt-act-stop),
html.pclt-theme-light body #pclt-mg .ug-opt-btn:not(.pclt-act-start):not(.pclt-act-apply):not(.pclt-act-stop){
  background:var(--pclt-btn-secondary-bg) !important; color:var(--pclt-btn-secondary-text) !important;
  border:1px solid var(--pclt-btn-secondary-bd) !important;
  box-shadow:var(--pclt-btn-secondary-shadow) !important; font-weight:700 !important;
}

/* ==========================================================================
   PokeCatch UI foundation
   --------------------------------------------------------------------------
   One source of truth for colors and reusable visual components. New features
   should use these tokens / classes instead of adding per-feature light-theme
   overrides:
     cards / panels : .pclt-card or .pclt-panel (+ .ok/.warn/.bad/.info/.gold/.pink)
     states         : .pclt-state (+ .ok/.warn/.bad/.info/.mute)
     text hierarchy : .pclt-title / .pclt-text / .pclt-text-muted /
                      .pclt-text-gold / .pclt-mon-name
     buttons        : .pclt-btn (+ .primary/.secondary/.danger/.accent)
     sim actions    : .pclt-act-start (blue) / .pclt-act-apply (gold) /
                      .pclt-act-stop (red); add .stopping or swap to
                      .pclt-act-stop for stop state. These classes only set
                      colors, so callers keep their own size/layout classes.
     modal          : .pclt-mask > .pclt-dialog (+ .pclt-dialog-title)
     switch         : .pclt-switch > .pclt-switch-knob (+ .on / aria-checked=true)
   Tokens are defined for the dark theme on :root and overridden once for the
   light theme on html.pclt-theme-light, so both themes stay in sync.
   ========================================================================== */

:root{
  --pclt-surface-1:rgba(18,22,30,.96);
  --pclt-surface-2:rgba(12,25,42,.72);
  --pclt-surface-3:rgba(255,255,255,.06);

  --pclt-card-bg:rgba(15,31,49,.72);
  --pclt-card-bg-soft:rgba(20,40,62,.55);
  --pclt-card-bd:rgba(86,134,177,.36);
  --pclt-card-bd-soft:rgba(107,155,199,.28);
  --pclt-card-shadow:0 2px 8px rgba(0,0,0,.18);

  --pclt-text-title:#e9eef5;
  --pclt-text-body:#d5e3f0;
  --pclt-text-muted:#9fb5c9;
  --pclt-text-gold:#ffd98a;
  --pclt-text-gold-soft:#ffe6a3;
  --pclt-text-link:#9fd0ff;
  --pclt-text-inverse:#ffffff;
  --pclt-mon-name:#ffd98a;
  --pclt-pink-bg:rgba(255,117,149,.16);
  --pclt-pink-bd:rgba(255,152,187,.42);
  --pclt-pink-text:#ffc0d6;
  --pclt-shiny-hint-bg:rgba(96,42,25,.55);
  --pclt-shiny-hint-text:#fff0b8;
  --pclt-shiny-hint-bd:#ffe08a;
  --pclt-shiny-hint-shadow:0 1px 1px rgba(0,0,0,.35);
  --pclt-berry-ok:#8ff2b5;
  --pclt-berry-short:#ffb45e;
  --pclt-berry-none:#ff9f97;

  --pclt-gold:#ffd98a;
  --pclt-gold-bg:rgba(255,200,88,.14);
  --pclt-gold-bd:rgba(255,209,102,.38);

  --pclt-ok:#86e4ae; --pclt-ok-bg:rgba(55,164,103,.15); --pclt-ok-bd:rgba(86,201,132,.33);
  --pclt-ok-strong:#b8f0df; --pclt-ok-text:#b9e8d8;
  --pclt-warn:#ffd081; --pclt-warn-bg:rgba(180,128,43,.14); --pclt-warn-bd:rgba(241,185,91,.3);
  --pclt-warn-strong:#ffd1b1; --pclt-warn-text:#ffd1b1;
  --pclt-err:#ff9aa3; --pclt-err-bg:rgba(185,70,82,.14); --pclt-err-bd:rgba(255,120,131,.3);
  --pclt-info:#9fd0ff; --pclt-info-bg:rgba(70,135,200,.14); --pclt-info-bd:rgba(110,170,230,.3);
  --pclt-mute:#a9bfd5; --pclt-mute-bg:rgba(110,143,172,.12); --pclt-mute-bd:rgba(137,169,195,.25);

  --pclt-btn-secondary-bg:#102237; --pclt-btn-secondary-bd:#395b77; --pclt-btn-secondary-text:#a7c6dd;
  --pclt-btn-secondary-hover-bg:#16314d; --pclt-btn-secondary-hover-bd:#4b7397; --pclt-btn-secondary-shadow:0 1px 2px rgba(0,0,0,.2);
  --pclt-btn-primary-bg:linear-gradient(180deg,#2d70d8,#245bbd); --pclt-btn-primary-hover-bg:linear-gradient(180deg,#3173da,#2760c4);
  --pclt-btn-primary-solid:#2f6fe4;
  --pclt-btn-primary-bd:#4a8ee0; --pclt-btn-primary-text:#ffffff; --pclt-btn-primary-shadow:0 3px 8px rgba(31,95,180,.25);
  --pclt-btn-danger-bg:linear-gradient(180deg,#f6a698,#db776a); --pclt-btn-danger-hover-bg:linear-gradient(180deg,#ffb4a7,#e38578);
  --pclt-btn-danger-bd:#e59689; --pclt-btn-danger-text:#311110; --pclt-btn-danger-shadow:0 3px 8px rgba(180,70,60,.25);
  --pclt-btn-accent-bg:linear-gradient(180deg,#d7a13e,#bf872a); --pclt-btn-accent-hover-bg:linear-gradient(180deg,#e3ae4a,#c98c2b);
  --pclt-btn-accent-bd:#f0c76a; --pclt-btn-accent-text:#2a1700; --pclt-btn-accent-shadow:0 3px 11px rgba(170,115,30,.28);
  --pclt-action-start-bg:linear-gradient(180deg,#2d70d8,#245bbd); --pclt-action-start-hover-bg:linear-gradient(180deg,#3173da,#2760c4);
  --pclt-action-start-bd:#4a8ee0; --pclt-action-start-text:#ffffff; --pclt-action-start-shadow:0 3px 8px rgba(31,95,180,.25);
  --pclt-action-apply-bg:linear-gradient(180deg,#d7a13e,#bf872a); --pclt-action-apply-hover-bg:linear-gradient(180deg,#e3ae4a,#c98c2b);
  --pclt-action-apply-bd:#f0c76a; --pclt-action-apply-text:#2a1700; --pclt-action-apply-shadow:0 3px 11px rgba(170,115,30,.28);
  --pclt-action-stop-bg:linear-gradient(180deg,#c44448,#9b2d32); --pclt-action-stop-hover-bg:linear-gradient(180deg,#b83d41,#8f272c);
  --pclt-action-stop-bd:#dc6c70; --pclt-action-stop-text:#ffffff; --pclt-action-stop-shadow:0 3px 9px rgba(150,42,48,.28);
  --pclt-btn-disabled-bg:rgba(255,255,255,.05); --pclt-btn-disabled-bd:rgba(255,255,255,.12);
  --pclt-btn-disabled-text:rgba(233,238,245,.4); --pclt-btn-disabled-opacity:.55;

  --pclt-modal-mask:rgba(4,10,18,.66);
  --pclt-modal-bg:linear-gradient(160deg,#16293e,#0e1f32 66%,#0c192a);
  --pclt-modal-bd:#44698a;
  --pclt-modal-shadow:0 12px 36px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.06);
  --pclt-modal-text:#e9eef5;
  --pclt-modal-backdrop-blur:2px;

  --pclt-switch-bg:#1a2b3d; --pclt-switch-bd:#3b5873; --pclt-switch-knob:#8ca5be;
  --pclt-switch-knob-shadow:0 1px 3px rgba(0,0,0,.35);
  --pclt-switch-on-bg:#245fbb; --pclt-switch-on-bd:#6eb3ff; --pclt-switch-on-knob:#ffffff;
  --pclt-switch-success-bg:#2aa66f; --pclt-switch-success-bd:#2aa66f;
  --pclt-switch-focus:#82c5ff;
}

html.pclt-theme-light{
  --pclt-surface-1:#ffffff;
  --pclt-surface-2:#f8fafd;
  --pclt-surface-3:#f1f6fb;

  --pclt-card-bg:#ffffff;
  --pclt-card-bg-soft:#f8fafd;
  --pclt-card-bd:#d4dfec;
  --pclt-card-bd-soft:#e1e9f3;
  --pclt-card-shadow:0 2px 7px rgba(30,58,90,.06);

  --pclt-text-title:#1f3347;
  --pclt-text-body:#2b3e52;
  --pclt-text-muted:#5f7488;
  --pclt-text-gold:#8a5a00;
  --pclt-text-gold-soft:#7a5200;
  --pclt-text-link:#2f6fe4;
  --pclt-text-inverse:#ffffff;
  --pclt-mon-name:#8a5a00;
  --pclt-pink-bg:#fff7fb;
  --pclt-pink-bd:#efc9da;
  --pclt-pink-text:#a13a6b;
  --pclt-shiny-hint-bg:#fff4dd;
  --pclt-shiny-hint-text:#7a4600;
  --pclt-shiny-hint-bd:#d99a2b;
  --pclt-shiny-hint-shadow:none;
  --pclt-berry-ok:#147a4f;
  --pclt-berry-short:#965200;
  --pclt-berry-none:#b23a31;

  --pclt-gold:#9b6500;
  --pclt-gold-bg:#fff7e5;
  --pclt-gold-bd:#ecd18a;

  --pclt-ok:#16835a; --pclt-ok-bg:#e7f6ee; --pclt-ok-bd:#b9dcca;
  --pclt-ok-strong:#126b47; --pclt-ok-text:#335e50;
  --pclt-warn:#9b6500; --pclt-warn-bg:#fff4d6; --pclt-warn-bd:#e3c16e;
  --pclt-warn-strong:#9c3d22; --pclt-warn-text:#75452f;
  --pclt-err:#b23a31; --pclt-err-bg:#fff0ed; --pclt-err-bd:#efc2bd;
  --pclt-info:#215b9b; --pclt-info-bg:#edf4fc; --pclt-info-bd:#b7cde4;
  --pclt-mute:#587089; --pclt-mute-bg:#f1f6fb; --pclt-mute-bd:#d4dfec;

  --pclt-btn-secondary-bg:#edf4fc; --pclt-btn-secondary-bd:#b7cde4; --pclt-btn-secondary-text:#215b9b;
  --pclt-btn-secondary-hover-bg:#e2eefb; --pclt-btn-secondary-hover-bd:#9fbcdb; --pclt-btn-secondary-shadow:0 1px 2px rgba(35,64,96,.05);
  --pclt-btn-primary-bg:linear-gradient(180deg,#2f6fd6,#245bc2); --pclt-btn-primary-hover-bg:linear-gradient(180deg,#3070d8,#2760c4);
  --pclt-btn-primary-solid:#2f6fe4;
  --pclt-btn-primary-bd:#3d7bd8; --pclt-btn-primary-text:#ffffff; --pclt-btn-primary-shadow:0 3px 8px rgba(47,111,228,.28);
  --pclt-btn-danger-bg:linear-gradient(180deg,#e05b52,#c8463e); --pclt-btn-danger-hover-bg:linear-gradient(180deg,#e96b62,#d24f47);
  --pclt-btn-danger-bd:#c8463e; --pclt-btn-danger-text:#ffffff; --pclt-btn-danger-shadow:0 3px 8px rgba(190,60,50,.25);
  --pclt-btn-accent-bg:linear-gradient(180deg,#f4c65c,#de9f36); --pclt-btn-accent-hover-bg:linear-gradient(180deg,#f8cf6d,#e5aa45);
  --pclt-btn-accent-bd:#cf922c; --pclt-btn-accent-text:#3d2600; --pclt-btn-accent-shadow:0 2px 6px rgba(170,120,30,.2);
  --pclt-action-start-bg:linear-gradient(180deg,#2f6fd6,#245bc2); --pclt-action-start-hover-bg:linear-gradient(180deg,#3070d8,#2760c4);
  --pclt-action-start-bd:#3d7bd8; --pclt-action-start-text:#ffffff; --pclt-action-start-shadow:0 3px 8px rgba(47,111,228,.28);
  --pclt-action-apply-bg:linear-gradient(180deg,#f4c65c,#de9f36); --pclt-action-apply-hover-bg:linear-gradient(180deg,#f8cf6d,#e5aa45);
  --pclt-action-apply-bd:#cf922c; --pclt-action-apply-text:#3d2600; --pclt-action-apply-shadow:0 2px 6px rgba(170,120,30,.2);
  --pclt-action-stop-bg:linear-gradient(180deg,#c44448,#9b2d32); --pclt-action-stop-hover-bg:linear-gradient(180deg,#b83d41,#8f272c);
  --pclt-action-stop-bd:#b6383d; --pclt-action-stop-text:#ffffff; --pclt-action-stop-shadow:0 3px 8px rgba(180,60,65,.25);
  --pclt-btn-disabled-bg:#e4edf8; --pclt-btn-disabled-bd:#c9d8e8;
  --pclt-btn-disabled-text:#526a83; --pclt-btn-disabled-opacity:1;

  --pclt-modal-mask:rgba(10,22,38,.42);
  --pclt-modal-bg:linear-gradient(160deg,#ffffff,#f4f9fe 66%,#f8fbff);
  --pclt-modal-bd:#c9d7e5;
  --pclt-modal-shadow:0 12px 36px rgba(30,58,90,.18);
  --pclt-modal-text:#1f3347;
  --pclt-modal-backdrop-blur:2px;

  --pclt-switch-bg:#dbe5ef; --pclt-switch-bd:#b9cbde; --pclt-switch-knob:#ffffff;
  --pclt-switch-knob-shadow:0 1px 2px rgba(30,58,90,.25);
  --pclt-switch-on-bg:#2f6fe4; --pclt-switch-on-bd:#2f6fe4; --pclt-switch-on-knob:#ffffff;
  --pclt-switch-success-bg:#2aa66f; --pclt-switch-success-bd:#2aa66f;
  --pclt-switch-focus:#2f6fe4;
}

/* ---------- Shared cards / panels ---------- */
.pclt-card,
.pclt-panel{
  box-sizing:border-box;
  background:var(--pclt-card-bg);
  border:1px solid var(--pclt-card-bd);
  color:var(--pclt-text-body);
  box-shadow:var(--pclt-card-shadow);
}
.pclt-card.ok,
.pclt-panel.ok{ background:var(--pclt-ok-bg); border-color:var(--pclt-ok-bd); color:var(--pclt-ok-text); }
.pclt-card.warn,
.pclt-panel.warn{ background:var(--pclt-warn-bg); border-color:var(--pclt-warn-bd); color:var(--pclt-warn-text); }
.pclt-card.bad,
.pclt-panel.bad{ background:var(--pclt-err-bg); border-color:var(--pclt-err-bd); color:var(--pclt-err); }
.pclt-card.info,
.pclt-panel.info{ background:var(--pclt-info-bg); border-color:var(--pclt-info-bd); color:var(--pclt-info); }
.pclt-card.gold,
.pclt-panel.gold{ background:var(--pclt-gold-bg); border-color:var(--pclt-gold-bd); color:var(--pclt-text-gold); }
.pclt-card.pink,
.pclt-panel.pink{ background:var(--pclt-pink-bg); border-color:var(--pclt-pink-bd); color:var(--pclt-pink-text); }

/* ---------- Shared semantic state pill ---------- */
.pclt-state{
  display:inline-flex; align-items:center; gap:4px;
  padding:1px 8px; border:1px solid var(--pclt-mute-bd); border-radius:999px;
  background:var(--pclt-mute-bg); color:var(--pclt-mute);
  font-size:9px; line-height:1.55; font-weight:750; white-space:nowrap;
}
.pclt-state::before{
  content:""; width:5px; height:5px; border-radius:50%;
  background:currentColor; box-shadow:0 0 5px currentColor; flex:none;
}
.pclt-state.ok{ color:var(--pclt-ok); background:var(--pclt-ok-bg); border-color:var(--pclt-ok-bd); }
.pclt-state.warn{ color:var(--pclt-warn); background:var(--pclt-warn-bg); border-color:var(--pclt-warn-bd); }
.pclt-state.bad{ color:var(--pclt-err); background:var(--pclt-err-bg); border-color:var(--pclt-err-bd); }
.pclt-state.info{ color:var(--pclt-info); background:var(--pclt-info-bg); border-color:var(--pclt-info-bd); }
.pclt-state.mute{ color:var(--pclt-mute); background:var(--pclt-mute-bg); border-color:var(--pclt-mute-bd); }

/* ---------- Shared text hierarchy ---------- */
.pclt-title{ color:var(--pclt-text-title); }
.pclt-text{ color:var(--pclt-text-body); }
.pclt-text-muted{ color:var(--pclt-text-muted); }
.pclt-text-gold{ color:var(--pclt-text-gold); }
.pclt-mon-name{ color:var(--pclt-mon-name,var(--pclt-text-gold)); }

/* ---------- Shared buttons (colors only, caller controls size) ---------- */
.pclt-btn{
  display:inline-flex; align-items:center; justify-content:center; gap:4px;
  box-sizing:border-box; padding:6px 12px;
  border:1px solid var(--pclt-btn-secondary-bd); border-radius:8px;
  background:var(--pclt-btn-secondary-bg); color:var(--pclt-btn-secondary-text);
  box-shadow:var(--pclt-btn-secondary-shadow);
  font:inherit; font-size:11.5px; font-weight:700; line-height:1.4;
  cursor:pointer; transition:background .15s,border-color .15s,color .15s;
}
.pclt-btn:hover:not(:disabled){
  background:var(--pclt-btn-secondary-hover-bg); border-color:var(--pclt-btn-secondary-hover-bd);
}
.pclt-btn.primary{
  background:var(--pclt-btn-primary-bg); border-color:var(--pclt-btn-primary-bd);
  color:var(--pclt-btn-primary-text); box-shadow:var(--pclt-btn-primary-shadow);
}
.pclt-btn.primary:hover:not(:disabled){ background:var(--pclt-btn-primary-hover-bg); border-color:var(--pclt-btn-primary-bd); }
.pclt-btn.secondary{ background:var(--pclt-btn-secondary-bg); border-color:var(--pclt-btn-secondary-bd); color:var(--pclt-btn-secondary-text); }
.pclt-btn.danger{
  background:var(--pclt-btn-danger-bg); border-color:var(--pclt-btn-danger-bd);
  color:var(--pclt-btn-danger-text); box-shadow:var(--pclt-btn-danger-shadow);
}
.pclt-btn.danger:hover:not(:disabled){ background:var(--pclt-btn-danger-hover-bg); border-color:var(--pclt-btn-danger-bd); }
.pclt-btn.accent{
  background:var(--pclt-btn-accent-bg); border-color:var(--pclt-btn-accent-bd);
  color:var(--pclt-btn-accent-text); box-shadow:var(--pclt-btn-accent-shadow);
}
.pclt-btn.accent:hover:not(:disabled){ background:var(--pclt-btn-accent-hover-bg); border-color:var(--pclt-btn-accent-bd); }
.pclt-btn:disabled,
.pclt-btn[disabled]{
  background:var(--pclt-btn-disabled-bg); border-color:var(--pclt-btn-disabled-bd);
  color:var(--pclt-btn-disabled-text); box-shadow:none; opacity:var(--pclt-btn-disabled-opacity); cursor:default;
}
.pclt-btn:focus-visible{ outline:2px solid var(--pclt-switch-focus); outline-offset:2px; }

/* ---------- Shared simulation actions (colors only) ----------
   .pclt-act-start : start simulation / calculate / recalculate (blue)
   .pclt-act-apply : one-click apply team (gold)
   .pclt-act-stop  : stop simulation (red); .stopping on a start button
                     switches it to the same red stop style.
   Future start / apply / stop buttons should add these classes directly;
   keep existing feature classes for size, spacing and JS hooks. */
.pclt-act-start,
.pclt-act-apply,
.pclt-act-stop{
  transition:background .15s,border-color .15s,color .15s,box-shadow .15s;
}
.pclt-act-start{
  background:var(--pclt-action-start-bg) !important;
  border-color:var(--pclt-action-start-bd) !important;
  color:var(--pclt-action-start-text) !important;
  box-shadow:var(--pclt-action-start-shadow) !important;
}
.pclt-act-start:hover:not(:disabled):not([disabled]){
  background:var(--pclt-action-start-hover-bg) !important;
  border-color:var(--pclt-action-start-bd) !important;
  color:var(--pclt-action-start-text) !important;
}
.pclt-act-apply{
  background:var(--pclt-action-apply-bg) !important;
  border-color:var(--pclt-action-apply-bd) !important;
  color:var(--pclt-action-apply-text) !important;
  box-shadow:var(--pclt-action-apply-shadow) !important;
}
.pclt-act-apply:hover:not(:disabled):not([disabled]):not(.rb-apply-dim):not(.pclt-act-dim){
  background:var(--pclt-action-apply-hover-bg) !important;
  border-color:var(--pclt-action-apply-bd) !important;
  color:var(--pclt-action-apply-text) !important;
}
.pclt-act-stop,
.pclt-act-start.stopping{
  background:var(--pclt-action-stop-bg) !important;
  border-color:var(--pclt-action-stop-bd) !important;
  color:var(--pclt-action-stop-text) !important;
  box-shadow:var(--pclt-action-stop-shadow) !important;
}
.pclt-act-stop:hover:not(:disabled):not([disabled]),
.pclt-act-start.stopping:hover:not(:disabled):not([disabled]){
  background:var(--pclt-action-stop-hover-bg) !important;
  border-color:var(--pclt-action-stop-bd) !important;
  color:var(--pclt-action-stop-text) !important;
}
.pclt-act-apply.rb-apply-dim,
.pclt-act-apply.pclt-act-dim{
  background:var(--pclt-btn-secondary-bg) !important;
  border-color:var(--pclt-btn-secondary-bd) !important;
  color:var(--pclt-btn-disabled-text) !important;
  box-shadow:none !important;
}
.pclt-act-apply.rb-apply-dim:hover:not(:disabled):not([disabled]),
.pclt-act-apply.pclt-act-dim:hover:not(:disabled):not([disabled]){
  background:var(--pclt-btn-secondary-hover-bg) !important;
  border-color:var(--pclt-btn-secondary-hover-bd) !important;
  color:var(--pclt-btn-secondary-text) !important;
}
.pclt-act-start:disabled,
.pclt-act-start[disabled],
.pclt-act-apply:disabled,
.pclt-act-apply[disabled],
.pclt-act-stop:disabled,
.pclt-act-stop[disabled]{
  background:var(--pclt-btn-disabled-bg) !important;
  border-color:var(--pclt-btn-disabled-bd) !important;
  color:var(--pclt-btn-disabled-text) !important;
  box-shadow:none !important;
  opacity:var(--pclt-btn-disabled-opacity) !important;
  cursor:default;
}
.pclt-act-start:focus-visible,
.pclt-act-apply:focus-visible,
.pclt-act-stop:focus-visible{ outline:2px solid var(--pclt-switch-focus); outline-offset:2px; }

/* ---------- Shared modal / mask ---------- */
.pclt-mask{
  position:fixed; inset:0; z-index:2147483000;
  display:flex; align-items:center; justify-content:center; padding:20px;
  background:var(--pclt-modal-mask);
  -webkit-backdrop-filter:blur(var(--pclt-modal-backdrop-blur));
  backdrop-filter:blur(var(--pclt-modal-backdrop-blur));
}
.pclt-dialog{
  box-sizing:border-box; width:min(320px,86vw); padding:16px 15px 13px;
  border:1px solid var(--pclt-modal-bd); border-radius:14px;
  background:var(--pclt-modal-bg); color:var(--pclt-modal-text);
  box-shadow:var(--pclt-modal-shadow);
}
.pclt-dialog-title{ color:var(--pclt-text-gold); font-weight:800; }

/* ---------- Shared switch ---------- */
.pclt-switch{
  position:relative; flex:none; display:inline-block; box-sizing:border-box;
  width:44px; height:24px; padding:0;
  border:1px solid var(--pclt-switch-bd); border-radius:999px;
  background:var(--pclt-switch-bg); box-shadow:inset 0 2px 4px rgba(0,0,0,.16);
  cursor:pointer; transition:background .15s,border-color .15s; vertical-align:middle;
}
.pclt-switch-knob{
  position:absolute; left:2px; top:2px; width:18px; height:18px; border-radius:50%;
  background:var(--pclt-switch-knob); box-shadow:var(--pclt-switch-knob-shadow);
  transition:transform .15s,background .15s;
}
.pclt-switch.on,
.pclt-switch[aria-checked="true"]{ background:var(--pclt-switch-on-bg); border-color:var(--pclt-switch-on-bd); }
.pclt-switch.on .pclt-switch-knob,
.pclt-switch[aria-checked="true"] .pclt-switch-knob{ transform:translateX(20px); background:var(--pclt-switch-on-knob); }
.pclt-switch.success.on,
.pclt-switch.success[aria-checked="true"]{ background:var(--pclt-switch-success-bg); border-color:var(--pclt-switch-success-bd); }
.pclt-switch:disabled{ opacity:.5; cursor:default; }
.pclt-switch:focus-visible{ outline:2px solid var(--pclt-switch-focus); outline-offset:2px; }

/* ===== Scheme1: shared light overrides ===== */
html.pclt-theme-light body #pclt-mg,
html.pclt-theme-light body #pclt-mg *{ filter:none !important; }
html.pclt-theme-light body #pclt-mg .upd-bar{
  background:#fff7e5 !important; color:#855a10 !important; border-bottom:1px solid #efd699 !important;
}
html.pclt-theme-light body #pclt-mg .upd-link{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .mg-list{ scrollbar-color:#b9cbde transparent !important; }
html.pclt-theme-light body #pclt-mg .mg-foot{
  background:#f8fafd !important; border-top:1px solid #dfe8f2 !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .st{
  background:#f8fafd !important; color:#587089 !important; border-top:0 !important;
  box-shadow:inset 0 1px 0 #dfe8f2 !important;
}
html.pclt-theme-light body #pclt-mg .st.warn{
  background:#b23a31 !important; color:#ffffff !important;
  box-shadow:inset 0 1px 0 #9c2f27 !important;
}
html.pclt-theme-light #pcra-tip{
  background:rgba(255,255,255,.99) !important; border:1px solid #b9cbde !important;
  box-shadow:0 10px 26px rgba(30,58,90,.22) !important; color:#33475b !important;
  filter:none !important;
}
html.pclt-theme-light #pcra-tip .tip-h{ color:#173b5c !important; }
html.pclt-theme-light #pcra-tip .tip-sub{ color:#405a73 !important; }
html.pclt-theme-light #pclt-mg-tip{
  background:rgba(255,255,255,.99) !important; border:1px solid #b9cbde !important;
  box-shadow:0 10px 26px rgba(30,58,90,.22) !important; color:#33475b !important;
  filter:none !important;
}
html.pclt-theme-light #pclt-mg-tip .tip-h{ color:#173b5c !important; }
html.pclt-theme-light #pclt-mg-tip .tip-sub{ color:#405a73 !important; }
html.pclt-theme-light #pclt-mg-tip .tip-row{ border-bottom-color:#dbe6f1 !important; }
html.pclt-theme-light #pclt-mg-tip .tip-row b{ color:#9a5b00 !important; }
html.pclt-theme-light #pclt-mg-tip .tip-note{ color:#5d738a !important; }
html.pclt-theme-light body #pclt-mg .mg-cat-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .mg-cat-title .ul-info,
html.pclt-theme-light body #pclt-tools .ul-info,
html.pclt-theme-light body #pclt-mg .ul-info{
  color:#2f6fe4 !important; border:1px solid #a9c3df !important; background:#ffffff !important;
}
html.pclt-theme-light body #pclt-mg .ul-sec{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ul-items{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ul-items b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ul-sec .muted,
html.pclt-theme-light body #pclt-mg .muted{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ul-warn{
  background:#fff4d6 !important; border-color:#ecd18a !important; color:#82570a !important;
}
html.pclt-theme-light body #pclt-mg select,
html.pclt-theme-light body #pclt-mg input,
html.pclt-theme-light body #pclt-mg textarea{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
  color-scheme:light !important; box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg select option{ background:#ffffff !important; color:#1f3347 !important; }
html.pclt-theme-light body #pclt-mg select[disabled],
html.pclt-theme-light body #pclt-mg input[disabled],
html.pclt-theme-light body #pclt-mg textarea[disabled]{
  background:#eef3f9 !important; color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg input::placeholder,
html.pclt-theme-light body #pclt-mg textarea::placeholder{ color:#6f8499 !important; }
html.pclt-theme-light body #pclt-mg input[type=checkbox]{ accent-color:#2f6fe4 !important; }

/* ===== Mega ===== */
html.pclt-theme-light body #pclt-mg .mg-sec-h{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#173b5c !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .mg-sec-h:hover{ background:#f5f9fe !important; border-color:#c3d4e7 !important; }
html.pclt-theme-light body #pclt-mg .mg-sec-h::before{
  background:#eaf2fe !important; border:1px solid #c3d4e7 !important; color:#2f6fe4 !important;
}
html.pclt-theme-light body #pclt-mg .mg-sec-h>span:first-child{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .mg-sec-h .mg-sec-r small{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .mg-sec-h .mg-tog{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .mg-sec-h .mg-sec-track{ background:#e2ebf4 !important; }
html.pclt-theme-light body #pclt-mg .mg-sec-h .mg-sec-track i{ background:linear-gradient(90deg,#4c94ef,#8cd5ff) !important; }
html.pclt-theme-light body #pclt-mg .g-row{ border-top-color:#e6edf5 !important; color:#2b3e52 !important; }
html.pclt-theme-light body #pclt-mg .g-row:hover{ background:#f4f9fe !important; }
html.pclt-theme-light body #pclt-mg .g-row.flash{ background:#e7f1ff !important; }
html.pclt-theme-light body #pclt-mg .g-row.hot{ background:#fff4de !important; box-shadow:inset 3px 0 0 #e7a93e !important; color:#684400 !important; }
html.pclt-theme-light body #pclt-mg .g-row.warn{ background:#fff0ed !important; box-shadow:inset 4px 0 0 #e36a62 !important; color:#8d2d26 !important; }
html.pclt-theme-light body #pclt-mg .g-cond{ color:#5b7086 !important; }
html.pclt-theme-light body #pclt-mg .g-sel{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .g-t{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .g-t.ok{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .g-t.part{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .g-loc{
  background-color:#ffffff !important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23405a73' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  background-repeat:no-repeat !important; background-position:right 8px center !important; background-size:10px 6px !important;
  color:#1f3347 !important; border-color:#b9cbde !important;
}
html.pclt-theme-light body #pclt-mg .mg-list .g-row{ background:#ffffff !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row:not(.owned) .g-n{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned:not(.hot){ background:#ffffff !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned{ color:#2b3e52 !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-n{ color:#2b3e52 !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-cond{ color:#5b7086 !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-t{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-t.ok{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-t.part{ color:#9b6500 !important; }

/* ===== Underground adventure ===== */
html.pclt-theme-light body #pclt-mg .mg-cat-title .mg-cat-under-count{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .mg-cat-title .mg-cat-under-count b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-pref,
html.pclt-theme-light body #pclt-mg .ug-cfg{
  background:#ffffff !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ug-pref-title,
html.pclt-theme-light body #pclt-mg .ug-cfg-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-cfg-hint{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-pref-toggle{
  background:var(--pclt-switch-bg) !important; border:1px solid var(--pclt-switch-bd) !important; box-shadow:inset 0 1px 2px rgba(30,58,90,.08) !important;
}
html.pclt-theme-light body #pclt-mg .ug-pref-toggle .ug-pref-knob{ background:var(--pclt-switch-knob) !important; box-shadow:var(--pclt-switch-knob-shadow) !important; }
html.pclt-theme-light body #pclt-mg .ug-pref-toggle.on{ background:var(--pclt-switch-on-bg) !important; border-color:var(--pclt-switch-on-bd) !important; }
html.pclt-theme-light body #pclt-mg .ug-bays{ gap:6px !important; }
html.pclt-theme-light body #pclt-mg .ug-bay{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .ug-bay:hover{ border-color:#9bbfe8 !important; color:#1f5fa8 !important; }
html.pclt-theme-light body #pclt-mg .ug-bay.on{
  background:#eaf2fe !important; border-color:#78aaf0 !important; color:#1f5fa8 !important;
  box-shadow:0 2px 7px rgba(47,111,228,.14) !important;
}
html.pclt-theme-light body #pclt-mg .ug-hero{
  background:linear-gradient(100deg,#fff8f1,#fffdf9) !important;
  border:1px solid #efc9a8 !important; border-left:3px solid #e8965a !important;
  box-shadow:0 2px 7px rgba(160,100,50,.06) !important;
}
html.pclt-theme-light body #pclt-mg .ug-hero.done{
  background:linear-gradient(100deg,#f1fbf6,#fbfffd) !important;
  border:1px solid #bfe0cc !important; border-left:3px solid #4fbf87 !important;
}
html.pclt-theme-light body #pclt-mg .ug-hero-top{ color:#8a5e3e !important; }
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-hero-top{ color:#2d7d58 !important; }
html.pclt-theme-light body #pclt-mg .ug-pill{
  color:#985018 !important; background:#fdecd9 !important; border:1px solid #eec49d !important;
}
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-pill{
  color:#16835a !important; background:#e7f6ee !important; border-color:#b9dcca !important;
}
html.pclt-theme-light body #pclt-mg .ug-hero-state{ color:#a95716 !important; }
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-hero-state{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .ug-hero-desc{ color:#5f6f80 !important; }
html.pclt-theme-light body #pclt-mg .ug-sub{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-sub:before{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-start-opt{
  background:#f8fafd !important; border:1px solid #d4dfec !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-mg .ug-start-opt:hover{ border-color:#9bbfe8 !important; color:#1f5fa8 !important; }
html.pclt-theme-light body #pclt-mg .ug-start-opt.on{
  background:#eaf2fe !important; border-color:#69aaff !important; color:#1f5fa8 !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-card{
  background:#fffaf0 !important; border:1px solid #ecd18a !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-toggle{ color:#6f5218 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-toggle:hover{ background:#fff4dc !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-ic{
  color:#a36a00 !important; border-color:#e2c27a !important; background:#fff2cd !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-title{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-hint{ color:#8a7a5c !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-arrow{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-body{
  background:#fffdf7 !important; border-top:1px solid #f0e0bf !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-line,
html.pclt-theme-light body #pclt-mg .ug-earn-details,
html.pclt-theme-light body #pclt-mg .ug-earn-rewards{ color:#5f6f80 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-line b,
html.pclt-theme-light body #pclt-mg .ug-earn-row b,
html.pclt-theme-light body #pclt-mg .ug-earn-rewards b{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-rewards i,
html.pclt-theme-light body #pclt-mg .ug-earn-row i{ color:#a3906c !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-none{ color:#8a7a5c !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat{
  background:linear-gradient(100deg,#fff7e5,#fffdf7) !important; border:1px solid #ecd699 !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat small{ color:#7a6750 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat b{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard{
  background:linear-gradient(100deg,#eef8fd,#fbfeff) !important; border-color:#c6deee !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard small{ color:#4f7692 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-stat.ug-earn-shard b{ color:#1b7a9e !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-row>small{
  background:#eef4fb !important; color:#3f6f91 !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-tag{
  background:#f3f8fc !important; border-color:#d3e0ec !important; color:#3f5972 !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-details .ug-earn-tag b{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card{
  background:#ffffff !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-card small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card strong{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card em{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card em b{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-teamhead{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-teamhead i{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-teamhead span{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-head .ug-b-title,
html.pclt-theme-light body #pclt-mg .ug-b-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-b-pill{
  color:#1f5fa8 !important; background:#eaf2fe !important; border:1px solid #b9d4f2 !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-card{
  background:#ffffff !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-card small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card strong{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card em{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card em b{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-metric + .ug-b-metric{ border-top:1px solid #e1e9f3 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-cell small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell.warm b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell b.ug-b-range i{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell b.ug-b-range .ug-b-high{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-warn{
  background:#fff7e5 !important; border:1px solid #ecd18a !important; color:#7a5b16 !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-teamhead{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-teamhead i{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-teamhead span{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-line{
  background:#ffffff !important; border:1px solid #d9e3ee !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-line .idx{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-line b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-b-line .sh{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-line small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-start-sync{
  background:#f8fafd !important; border:1px solid #d4dfec !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-start-sync.ok{
  color:#16835a !important; background:#eefaf4 !important; border-color:#b9dcca !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-start-sync.warn{
  color:#b23a31 !important; background:#fff2ef !important; border-color:#efb6bb !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-msg.ok{
  color:#16835a !important; background:#eefaf4 !important; border:1px solid #b9dcca !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-msg.err{
  color:#b23a31 !important; background:#fff2ef !important; border:1px solid #efb6bb !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-lendtag{
  background:#f0e8fc !important; border:1px solid #c9b2e6 !important; color:#5c3d9e !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-lendinfo{
  background:#f8f4fe !important; border:1px solid #d5c2ee !important; color:#66559a !important;
}
html.pclt-theme-light body #pclt-mg .ug-b-lendinfo b{ color:#4d3f7a !important; }
html.pclt-theme-light body #pclt-mg .ug-b-lendinfo em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-wrap .ul-row{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#5f7488 !important;
}
html.pclt-theme-light body #pclt-mg .ug-wrap .ul-row b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-wrap .ul-items,
html.pclt-theme-light body #pclt-mg .ug-items{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ug-items b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .ug-wrap .ul-pick{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ug-wrap .ul-sec{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-warn{
  background:#fff3ef !important; border:1px solid #f0c3b4 !important; border-left:3px solid #e88f70 !important;
  color:#8a3d2b !important;
}
html.pclt-theme-light body #pclt-mg .ug-warn b{ color:#7a2e1e !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-geo.ug-geo-t0{ color:#6d7c8c !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-geo.ug-geo-t1{ color:#1f63c4 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-geo.ug-geo-t2{ color:#7b45c9 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-geo.ug-geo-t3{ color:#9b6b00 !important; }
html.pclt-theme-light body #pclt-mg .ug-earn-tag.ug-earn-geo.ug-geo-t4{
  color:#6a2c91 !important; -webkit-text-fill-color:#6a2c91 !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-tag.ug-earn-geo.ug-geo-t4 .ug-earn-geo-name{
  background:linear-gradient(90deg,#1f5fc4,#6b34c4,#b32b73,#9a5a00) !important;
  -webkit-background-clip:text !important; background-clip:text !important;
  color:transparent !important; -webkit-text-fill-color:transparent !important;
}
html.pclt-theme-light body #pclt-mg .ug-earn-tag.ug-earn-geo.ug-geo-t4 b{
  color:#8c5a00 !important; -webkit-text-fill-color:#8c5a00 !important;
}

/* ===== Underground / Shiny: readable amber on light ===== */
html.pclt-theme-light body #pclt-mg .ug-stat{ background:#ffffff !important; border-color:#d4dfec !important; }
html.pclt-theme-light body #pclt-mg .ug-stat small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .ug-stat b{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-items{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ug-items b{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-hero-top,
html.pclt-theme-light body #pclt-mg .ug-hero-state{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-hero-desc{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-hero-top,
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-hero-state{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .ug-pill{ color:#8a5a00 !important; background:#fff3dc !important; border-color:#e6c9a3 !important; }
html.pclt-theme-light body #pclt-mg .ug-hero.done .ug-pill{ color:#16835a !important; background:#eaf7f0 !important; border-color:#b9dcca !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card strong,
html.pclt-theme-light body #pclt-mg .ug-b-cell.warm b,
html.pclt-theme-light body #pclt-mg .ug-b-cell b.ug-b-range .ug-b-high,
html.pclt-theme-light body #pclt-mg .ug-b-line .sh,
html.pclt-theme-light body #pclt-mg .ug-b-start-sync.ok{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card small,
html.pclt-theme-light body #pclt-mg .ug-b-cell small,
html.pclt-theme-light body #pclt-mg .ug-b-card em{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-card em b,
html.pclt-theme-light body #pclt-mg .ug-b-cell b,
html.pclt-theme-light body #pclt-mg .ug-b-line b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell{ background:#ffffff !important; border-color:#d4dfec !important; }
html.pclt-theme-light body #pclt-mg .ug-b-cell b.ug-b-range i{ color:#70869b !important; }
html.pclt-theme-light body #pclt-mg .ug-b-warn{ color:#8a5a00 !important; background:#fff8ea !important; border-color:#e7d2a8 !important; }
html.pclt-theme-light body #pclt-mg .ug-warn{ color:#9b3a2b !important; background:#fff3ef !important; border-color:#efc9bd !important; }
html.pclt-theme-light body #pclt-mg .ug-warn b{ color:#8d2d26 !important; }
html.pclt-theme-light body #pclt-mg .ug-b-msg.ok{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .ug-b-msg.err{ color:#b23a31 !important; }

html.pclt-theme-light body #pclt-mg .sh-info{ background:#ffffff !important; border-color:#d4dfec !important; }
html.pclt-theme-light body #pclt-mg .sh-info small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .sh-info b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .sh-info.gold b{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .sh-block{ border-color:#d4dfec !important; background:#f8fafd !important; }
html.pclt-theme-light body #pclt-mg .sh-block.on{ border-color:#e6c88e !important; border-left-color:#c9963a !important; background:#fff8ea !important; }
html.pclt-theme-light body #pclt-mg .sh-h,
html.pclt-theme-light body #pclt-mg .sh-block .sh-h{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .sh-block.on .sh-h{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .sh-block .sh-h .muted{ color:#7a6238 !important; }
html.pclt-theme-light body #pclt-mg .sh-big,
html.pclt-theme-light body #pclt-mg .sh-block .sh-big,
html.pclt-theme-light body #pclt-mg .sh-block .sh-big strong{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .sh-big2{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .sh-dim,
html.pclt-theme-light body #pclt-mg .sh-block .sh-dim{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .sh-after{ color:#7a6238 !important; }
html.pclt-theme-light body #pclt-mg .sh-block:not(.on) .sh-after{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .sh-empty{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .sh-pill{ color:#8a5a00 !important; background:#fff3dc !important; border-color:#e6c9a3 !important; }
html.pclt-theme-light body #pclt-mg .sh-pill.dim{ color:#587089 !important; background:#eef3f9 !important; border-color:#cfdae6 !important; }

/* ===== Taste ===== */
html.pclt-theme-light body #pclt-mg .ta-empty{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .ta-box{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-mg .ta-mon{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ta-mon small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .ta-tag{ background:#eef4fb !important; border-color:#c7d8ea !important; color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .ta-cur{
  background:#f8fafd !important; border-color:#d4dfec !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-mg .ta-cur small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .ta-curline{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ta-pick,
html.pclt-theme-light body #pclt-mg .ta-formbox{
  background:#f4f8fc !important; border-color:#d4dfec !important;
}
html.pclt-theme-light body #pclt-mg .ta-pick>small,
html.pclt-theme-light body #pclt-mg .ta-formbox>small{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ta-note{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ta-res{
  background:#fff8ea !important; border-color:#e6c88e !important; border-left-color:#c9963a !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-mg .ta-res b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ta-res.none{
  background:#f8fafd !important; border-color:#d4dfec !important; border-left-color:#b9cbde !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg .ta-res.none b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .ta-restitle{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ta-big,
html.pclt-theme-light body #pclt-mg .ta-big b{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .ta-hit{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .ta-hitline b{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-mg .taste-up,
html.pclt-theme-light body #pclt-mg .ta-hit .taste-up{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .taste-dn,
html.pclt-theme-light body #pclt-mg .ta-hit .taste-dn{ color:#b23a31 !important; }
html.pclt-theme-light body #pclt-mg .ta-sep{ color:#70869b !important; }

/* ===== Trade preview ===== */
html.pclt-theme-light body #pclt-trade-panel{ color:#1f3347 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-head{
  background:linear-gradient(90deg,#f4f9ff,#edf5fc) !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-logo{
  color:#1f5fa8 !important; background:#eaf2fe !important; border:1px solid #c3d4e7 !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-kicker{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-tag{
  color:#16835a !important; background:#eefaf4 !important; border:1px solid #c5dfcf !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-route{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-mon{ color:#8a5a00 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-mon small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-arrow{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-banner{
  background:#eef6fd !important; border:1px solid #c3d8ec !important; color:#1f5fa8 !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-hero{
  background:linear-gradient(135deg,#eef9fa,#f7fcfd) !important; border:1px solid #a9d6dc !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-hero.warn{
  background:linear-gradient(135deg,#fff7e8,#fffdf7) !important; border-color:#ecd18a !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-hero.good{
  background:linear-gradient(135deg,#eefaf4,#fbfffd) !important; border-color:#bfe0cc !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-hero.bad{
  background:linear-gradient(135deg,#fff2ef,#fffaf9) !important; border-color:#efb6bb !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-label{ color:#587089 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-big{ color:#0f766e !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-big.warn{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-big.bad{ color:#b23a31 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-state{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-hero-sub{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-meter{ background:#dce8ee !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-meter i{ background:linear-gradient(90deg,#2f9daa,#5ecbb6) !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-cell{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-cell small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-cell b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-bars i{ background:#d5e0eb !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-bars i.on{ background:#35b27c !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-note{
  background:#fff7e5 !important; border-left:2px solid #e2ae51 !important; color:#6b5a3f !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-note b{ color:#8c5a00 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-sec-h,
html.pclt-theme-light body #pclt-trade-panel .pctp-sec-h .pctp-sh{ color:#1f5fa8 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-sec-h span{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-wish{
  background:#f5f2fd !important; border:1px solid #d7caea !important; color:#5f5875 !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-wish b{ color:#4d3f7a !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-wish span{ color:#665e80 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-wish em{ color:#6d4bb0 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-empty{
  background:#f8fafd !important; border:1px dashed #c9d7e5 !important; color:#5f7488 !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-empty b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-foot{ border-top:1px dashed #d5e0eb !important; color:#6d8196 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-offers-label{ border-top:1px dashed #d5e0eb !important; color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-offer+.pctp-offer{ border-top:1px dashed #d5e0eb !important; }
html.pclt-theme-light body #pclt-trade-panel .pctp-verify-bad{
  background:#fff2ef !important; border:1px solid #efb6bb !important; border-left:3px solid #e36a62 !important; color:#8d2d26 !important;
}

/* ===== Tower / Daily / Duplicate (pclt-tools) ===== */
html.pclt-theme-light body #pclt-tools{ color:#1f3347 !important; }
html.pclt-theme-light body #pclt-tools .pt-card,
html.pclt-theme-light body #pclt-tools .pt-card.pd-card{
  background:#ffffff !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 7px rgba(30,58,90,.06) !important;
}
html.pclt-theme-light body #pclt-tools .pt-title{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-title:before{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-tools .pt-muted{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-tools .pt-row{ border-bottom-color:#e1e9f3 !important; color:#405a73 !important; }
html.pclt-theme-light body #pclt-tools .pt-row>span:first-child{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pt-row>b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-good{ color:#16835a !important; }
html.pclt-theme-light body #pclt-tools .pt-warn{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pt-note{
  background:#fff7e5 !important; border-left:2px solid #e2ae51 !important; color:#6b5a3f !important;
}
html.pclt-theme-light body #pclt-tools .pt-line{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-tools .pt-kv div{ background:#f4f8fc !important; border:0 !important; box-shadow:inset 0 0 0 1px #e1e9f3 !important; color:#5f7488 !important; }
html.pclt-theme-light body #pclt-tools .pt-kv b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-btn{
  background:#edf4fc !important; border:1px solid #b7cde4 !important; color:#215b9b !important;
}
html.pclt-theme-light body #pclt-tools .pt-btn.gold{
  background:#fff2cd !important; border-color:#e3c16e !important; color:#7a5200 !important;
}
html.pclt-theme-light body #pclt-tools .pt-btn.pt-tower-start{
  background:linear-gradient(90deg,#fff8e8,#fff3d6) !important; border:1px solid #ecd18a !important;
  border-left:3px solid #e2a83a !important; color:#8c5a00 !important; text-shadow:none !important;
}
html.pclt-theme-light body #pclt-tools .pt-btn.pt-tower-start:after{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-tools .pd-date{
  background:#f1f6fb !important; border:1px solid #d4dfec !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-tools .pd-stat,
html.pclt-theme-light body #pclt-tools .pd-market,
html.pclt-theme-light body #pclt-tools .pd-raid,
html.pclt-theme-light body #pclt-tools .pd-exchange,
html.pclt-theme-light body #pclt-tools .pd-soft{
  background:#f8fafd !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-tools .pd-stat small,
html.pclt-theme-light body #pclt-tools .pd-market small,
html.pclt-theme-light body #pclt-tools .pd-raid small,
html.pclt-theme-light body #pclt-tools .pd-exchange small,
html.pclt-theme-light body #pclt-tools .pd-soft small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b,
html.pclt-theme-light body #pclt-tools .pd-market b,
html.pclt-theme-light body #pclt-tools .pd-raid b,
html.pclt-theme-light body #pclt-tools .pd-soft b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b.pd-neutral,
html.pclt-theme-light body #pclt-tools .pd-market b.pd-neutral,
html.pclt-theme-light body #pclt-tools .pd-raid b.pd-neutral,
html.pclt-theme-light body #pclt-tools .pd-soft b.pd-neutral{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b.pt-good,
html.pclt-theme-light body #pclt-tools .pd-market b.pt-good,
html.pclt-theme-light body #pclt-tools .pd-raid b.pt-good,
html.pclt-theme-light body #pclt-tools .pd-soft b.pt-good,
html.pclt-theme-light body #pclt-tools .pd-soft b>span.pt-good,
html.pclt-theme-light body #pclt-tools .pd-market b>span.pt-good,
html.pclt-theme-light body #pclt-tools .pd-raid b>span.pt-good,
html.pclt-theme-light body #pclt-tools .pt-row b.pt-good{ color:#16835a !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-market b.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-raid b.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-soft b.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-soft b>span.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-market b>span.pt-warn,
html.pclt-theme-light body #pclt-tools .pd-raid b>span.pt-warn,
html.pclt-theme-light body #pclt-tools .pt-row b.pt-warn{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pd-stat b.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-market b.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-raid b.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-soft b.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-soft b>span.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-market b>span.pt-bad,
html.pclt-theme-light body #pclt-tools .pd-raid b>span.pt-bad,
html.pclt-theme-light body #pclt-tools .pt-row b.pt-bad{ color:#b23a31 !important; }
html.pclt-theme-light body #pclt-tools .pd-market>div+div{ border-left-color:#e1e9f3 !important; }
html.pclt-theme-light body #pclt-tools .pd-quotas{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pd-q0{ color:#405a73 !important; background:#eef3f9 !important; border-color:#d4dfec !important; }
html.pclt-theme-light body #pclt-tools .pd-q1{ color:#1f5fa8 !important; background:#e8f2fe !important; border-color:#b9d4f2 !important; }
html.pclt-theme-light body #pclt-tools .pd-q2{ color:#6a42b5 !important; background:#f2ecfc !important; border-color:#d5c4ee !important; }
html.pclt-theme-light body #pclt-tools .pd-next{
  background:linear-gradient(90deg,#f5f0ff,#faf8ff) !important; border:1px solid #d7caea !important;
}
html.pclt-theme-light body #pclt-tools .pd-next small,
html.pclt-theme-light body #pclt-tools .pd-next.pd-next-now .pd-live-prefix,
html.pclt-theme-light body #pclt-tools .pd-next.pd-next-now .pd-live-suffix{ color:#665e80 !important; }
html.pclt-theme-light body #pclt-tools .pd-next b,
html.pclt-theme-light body #pclt-tools .pd-next.pd-next-now .pd-live-boss{ color:#6d4bb0 !important; text-shadow:none !important; }
html.pclt-theme-light body #pclt-tools .pd-next b.pd-neutral{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-tools .pd-next b.pt-warn{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pd-next b.pt-good{ color:#16835a !important; }

/* duplicate tab */
html.pclt-theme-light body #pclt-tools .pt-dup-stat{
  background:#f8fafd !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-tools .pt-dup-stat small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-stat b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-stat.gold{ background:#fff8e8 !important; border-color:#ecd18a !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-stat.gold b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-stat.green{ background:#f1fbf6 !important; border-color:#c5dfcf !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-stat.green b{ color:#16835a !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-item{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#2b3e52 !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-tools .pt-dup-item.ok{ border-color:#ecd18a !important; background:#fffdf7 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-name{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-item.ok .pt-dup-name{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-name i{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-count{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-count small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-count em{ color:#16835a !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-sub{ color:#587089 !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-sub em{ color:#16835a !important; }
html.pclt-theme-light body #pclt-tools .pt-dup-more{
  background:#f8fafd !important; border:1px dashed #c9d7e5 !important;
}
html.pclt-theme-light body #pclt-tools .pt-dup-more summary{ color:#2f6fe4 !important; }

/* ===== Tower trial multi-run (3.65) ===== */
html.pclt-theme-light body #pclt-tools .pt-tw-picklabel{color:#526b82 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-segbtn{background:#f1f6fb !important;border-color:#cbdcec !important;color:#4b647c !important}
html.pclt-theme-light body #pclt-tools .pt-tw-segbtn.on{background:linear-gradient(180deg,#fff7e4,#ffefd0) !important;border-color:#e0b152 !important;color:#855500 !important;box-shadow:0 1px 4px rgba(180,130,40,.15) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-runline{color:#2b3e52 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-sumhead b{color:#127a52 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-sumhead span{color:#6d8196 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat{background:#f5f9fd !important;border-color:#d4e0ec !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat small{color:#587089 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat strong{color:#173b5c !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat strong em{color:#6e879c !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat.mid{background:#eef9f4 !important;border-color:#c7e5d8 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-stat.mid strong{color:#127a52 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-phead{color:#5b738a !important}
html.pclt-theme-light body #pclt-tools .pt-tw-phead b{color:#173b5c !important}
html.pclt-theme-light body #pclt-tools .pt-tw-detailbtn{color:#215b9b !important}
html.pclt-theme-light body #pclt-tools .pt-tw-plot-wrap{background:#f7fafd !important;border-color:#d5e1ed !important;box-shadow:inset 0 1px 0 rgba(255,255,255,.8) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-grid{background:#dbe6f0 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-axis{background:linear-gradient(90deg,#c9d8e6,#9fb6ca,#c9d8e6) !important;box-shadow:0 1px 3px rgba(70,110,150,.12) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-tick{background:#a9bfd2 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-tick span{color:#5b738a !important}
html.pclt-theme-light body #pclt-tools .pt-tw-avg{border-left-color:#2e9c72 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-avg-label{background:#eaf7f0 !important;border-color:#b9decb !important;color:#0f6f4e !important}
html.pclt-theme-light body #pclt-tools .pt-tw-dot{box-shadow:0 0 0 1px rgba(255,255,255,.8),0 1px 3px rgba(60,80,100,.2) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-dot.low{background-color:#d68f4f !important;box-shadow:0 0 0 1px rgba(255,255,255,.85),0 0 5px rgba(214,143,79,.28),0 1px 3px rgba(60,80,100,.2) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-dot.mid{background-color:#3c9bd9 !important;box-shadow:0 0 0 1px rgba(255,255,255,.85),0 0 5px rgba(60,155,217,.28),0 1px 3px rgba(60,80,100,.2) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-dot.high{background-color:#35b77c !important;box-shadow:0 0 0 1px rgba(255,255,255,.85),0 0 5px rgba(53,183,124,.28),0 1px 3px rgba(60,80,100,.2) !important}
html.pclt-theme-light body #pclt-tools .pt-tw-details{background:#f4f8fc !important;border-color:#d3e0ec !important}
html.pclt-theme-light body #pclt-tools .pt-tw-ditem{background:#ffffff !important;border-color:#d8e4ef !important;color:#526b82 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-ditem b{color:#173b5c !important}
html.pclt-theme-light body #pclt-tools .pt-tw-ditem em{color:#9b6500 !important}
html.pclt-theme-light body #pclt-tools .pt-tw-hint{color:#6d8196 !important}

/* ===== Raid simulator ===== */
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-ctl{
  background:transparent !important; border:0 !important; box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-row label{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-sel{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
  color-scheme:light !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-sel[disabled]{
  background:#eef3f9 !important; color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-auto-note{
  background:#fff8e8 !important; border:1px solid #ecd699 !important; color:#7a5b16 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-auto-note>span:first-child{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-sim-slot{
  background:#f8fafd !important; border:1px solid #d4dfec !important; color:#587089 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .note,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .simout{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .raid-warn{
  background:#fff4d6 !important; color:#82570a !important; border-top:1px solid #ecd18a !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss{
  background:linear-gradient(105deg,#fff8f2,#fffdfb) !important;
  border:1px solid #efc4a9 !important; border-left:3px solid #e28358 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava{
  background:#fff1e6 !important; border:1px solid #efc4a9 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-ava img{ filter:none !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-info small{ color:#9b5a38 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-info strong{ color:#3d2c21 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-info strong em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags span{
  background:#fdebd9 !important; border:1px solid #eec49d !important; color:#985018 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx{
  background:#fff2d4 !important; border-color:#dfb56e !important; color:#7a4d08 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx:hover,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-tags .rb-wx:focus{
  background:#ffe6b3 !important; border-color:#c9923c !important; color:#5f3800 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-teamhead{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-member{
  background:#ffffff !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 6px rgba(30,58,90,.05) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-member.rb-member-lent{
  background:linear-gradient(105deg,#faf6ff,#fffdfd) !important; border-color:#d5c2ee !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-rank{
  background:#eaf2fe !important; border:1px solid #c3d4e7 !important; color:#2f6fe4 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-name{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-name em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-meta{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-score{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-score b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstats,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstats b,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstats .rb-out,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstats .rb-surv{ color:#172432 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-teamrow{ color:#526579 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-teamrow b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-tg.up{ color:#16835a !important; background:#e7f6ee !important; border:1px solid #b9dcca !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-tg.dn{ color:#b23a31 !important; background:#fff0ed !important; border:1px solid #efc2bd !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-tg.zero{ color:#587089 !important; background:#f1f6fb !important; border:1px solid #d4dfec !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-lend,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-member .rb-lend{
  background:#f0e8fc !important; border:1px solid #c9b2e6 !important; color:#5c3d9e !important; box-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-lendnote,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-teaminc,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mline .rb-lendinc,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-lendinc,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-scoreinc .rb-lendinc,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-teaminc .rb-lendinc{ color:#66559a !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd{
  background:linear-gradient(100deg,#f2f9fd,#fbfdff) !important; border:1px solid #c9dcec !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-sum{ color:#4f6e86 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-sum b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq{ color:#667d92 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq b{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq .dot b{ color:#b35a12 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq .para b{ color:#6d4bb0 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-bd-eq i{ color:#8aa0b5 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus{ color:#667d92 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-dot{ color:#b35a12 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-dot b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-para{ color:#6d4bb0 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-net{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-mstatus .rb-net b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-scoremain,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-scoreinc{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-score b,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-scoremain b{ color:#9b6500 !important; }

/* ===== Selects: replace OS-dark native rendering with theme-painted control ===== */
html.pclt-theme-light body #pclt-mg select{
  -webkit-appearance:none !important; appearance:none !important;
  background-color:#ffffff !important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23405a73' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  background-repeat:no-repeat !important;
  background-position:right 9px center !important;
  background-size:10px 6px !important;
  padding-right:26px !important;
  color:#1f3347 !important;
  border:1px solid #b9cbde !important;
  color-scheme:light !important;
}
html.pclt-theme-light body #pclt-mg select[disabled]{
  background-color:#eef3f9 !important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23859aad' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree select,
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree .sp-sel,
html.pclt-theme-light body #pclt-mg #pclt-mg-free select,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra.embed .sp-sel,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-sel{
  -webkit-appearance:none !important; appearance:none !important;
  background-color:#ffffff !important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23405a73' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  background-repeat:no-repeat !important;
  background-position:right 10px center !important;
  background-size:10px 6px !important;
  padding-right:28px !important;
  color:#1f3347 !important; border:1px solid #b9cbde !important; color-scheme:light !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree select[disabled],
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree .sp-sel[disabled],
html.pclt-theme-light body #pclt-mg #pclt-mg-free select[disabled],
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra.embed .sp-sel[disabled],
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sp-sel[disabled],
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-opts select[disabled]{
  -webkit-appearance:none !important; appearance:none !important;
  background-color:#eef3f9 !important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23859aad' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  background-repeat:no-repeat !important;
  background-position:right 10px center !important;
  background-size:10px 6px !important;
  color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .ft{ background:transparent !important; color:#5f7488 !important; }

/* ===== Candy factory ===== */
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-hero{
  background:linear-gradient(115deg,#fff8f1,#fff3ec 52%,#f8f6ff) !important;
  border:1px solid #f0c2a4 !important; border-left:3px solid #e8965a !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-ico{
  background:#fff1e8 !important; border:1px solid #f0c9b3 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-ttl small{ color:#a05e3c !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-ttl strong{ color:#3b2f2a !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-floor small{ color:#7a604c !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-floor strong{ color:#a36a00 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-floor strong em{ color:#7a604c !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-status.ok,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.ok{
  color:var(--pclt-ok) !important; background:var(--pclt-ok-bg) !important; border:1px solid var(--pclt-ok-bd) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-status.warn,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.warn{
  color:var(--pclt-warn) !important; background:var(--pclt-warn-bg) !important; border:1px solid var(--pclt-warn-bd) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-status.bad,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.bad{
  color:var(--pclt-err) !important; background:var(--pclt-err-bg) !important; border:1px solid var(--pclt-err-bd) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .cd-status.mute,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-status.mute{
  color:var(--pclt-mute) !important; background:var(--pclt-mute-bg) !important; border:1px solid var(--pclt-mute-bd) !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-head,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-head{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-head i,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-head i{ background:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-head small,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-head small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-row,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-row{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-rank,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-rank{
  background:#eaf2fe !important; border:1px solid #c3d4e7 !important; color:#2f6fe4 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-name,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-name{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-name em,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-name em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-meta,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-meta{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-up{ color:var(--pclt-ok) !important; background:var(--pclt-ok-bg) !important; border:1px solid var(--pclt-ok-bd) !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .taste-dn{ color:var(--pclt-err) !important; background:var(--pclt-err-bg) !important; border:1px solid var(--pclt-err-bd) !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-taste .noneval{ color:var(--pclt-mute) !important; background:var(--pclt-mute-bg) !important; border:1px solid var(--pclt-mute-bd) !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-need,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-need{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-fine,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-fine{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .note,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .note{ color:#5f7488 !important; }

/* ===== Block boss ===== */
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-hero{
  background:linear-gradient(110deg,#f8f6ff,#f2f5ff 56%,#f0fafb) !important;
  border:1px solid #cfc8f0 !important; border-left:3px solid #8d7fe0 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-ico{
  background:linear-gradient(145deg,#f0edff,#eaf8fb) !important; border:1px solid #cfc8f2 !important;
  color:#6657c9 !important; text-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-info small{ color:#6e5bb8 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-info strong{ color:#2e2a55 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead span{ color:#5b4eb0 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead i{ background:#8d7fe0 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-cmphead small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan{
  background:#ffffff !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best{
  background:linear-gradient(90deg,#eefaf4,#fbfffd) !important; border-color:#a9d8c2 !important;
  box-shadow:inset 2px 0 0 #4fbf87 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-plname{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-stage{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-pct{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan.best .bb-pct{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plan .bb-pct{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-bar{ background:#dfe9f2 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .bb-plname{ color:#173b5c !important; }

/* ===== Loop chapters ===== */
html.pclt-theme-light body #pclt-mg.lc-mode{ background:#f4f7fb !important; }
html.pclt-theme-light body #pclt-mg.lc-mode .lc-m-head h1{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg.lc-mode .lc-m-head span{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg.lc-mode .lc-m-sum{
  color:#16835a !important; background:linear-gradient(90deg,#e9f9f2,#f7fdfb) !important;
  border:1px solid #b9dcca !important;
}
html.pclt-theme-light body #pclt-mg .lc-m-sum i{ background:#2fae7a !important; box-shadow:none !important; }
html.pclt-theme-light body #pclt-mg.lc-mode .lc-m-sum b{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg .lc-cats,
html.pclt-theme-light body #pclt-mg.lc-mode .lc-cats{
  background:#ffffff !important; border:1px solid #d4dfec !important; box-shadow:0 3px 8px rgba(30,58,90,.06) !important;
}
html.pclt-theme-light body #pclt-mg .lc-cats label,
html.pclt-theme-light body #pclt-mg.lc-mode .lc-cats label{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .lc-cats label:before{ background:#2f6fe4 !important; box-shadow:none !important; }
html.pclt-theme-light body #pclt-mg .lc-head b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .lc-head small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .lc-row{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#2b3e52 !important;
  box-shadow:0 1px 4px rgba(30,58,90,.04) !important;
}
html.pclt-theme-light body #pclt-mg .lc-row.on{
  background:#f0fbf6 !important; border-color:#9bd2b6 !important;
}
html.pclt-theme-light body #pclt-mg .lc-row.locked{ opacity:.55 !important; }
html.pclt-theme-light body #pclt-mg .lc-ava{
  background:#eef3f9 !important; box-shadow:inset 0 0 0 2px #c3d1e0, inset 0 0 0 3px #ffffff !important;
}
html.pclt-theme-light body #pclt-mg .lc-ava b{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .lc-row.on .lc-ava{
  box-shadow:inset 0 0 0 2px #55b98b, inset 0 0 0 3px #ffffff !important;
}
html.pclt-theme-light body #pclt-mg .lc-txt b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .lc-txt small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .lc-sw i{ background:var(--pclt-switch-bg) !important; }
html.pclt-theme-light body #pclt-mg .lc-sw i:after{ background:var(--pclt-switch-knob) !important; box-shadow:var(--pclt-switch-knob-shadow) !important; }
html.pclt-theme-light body #pclt-mg .lc-sw em{ color:var(--pclt-mute) !important; }
html.pclt-theme-light body #pclt-mg .lc-row.on .lc-sw i{ background:var(--pclt-switch-success-bg) !important; }
html.pclt-theme-light body #pclt-mg .lc-row.on .lc-sw em{ color:#16835a !important; }
html.pclt-theme-light body #pclt-mg.lc-mode .mg-foot{
  background:#f8fafd !important; color:#587089 !important; border-top:1px solid #dfe8f2 !important;
}
html.pclt-theme-light body #pclt-mg.lc-mode .st{
  background:#f8fafd !important; color:#587089 !important; border-top:0 !important;
  box-shadow:inset 0 1px 0 #dfe8f2 !important;
}

/* ===== One-click sell ===== */
html.pclt-theme-light body #pclt-mg .sv-stock{
  background:linear-gradient(145deg,#ffffff,#f8fbfe) !important; border:1px solid #d4dfec !important;
  box-shadow:0 2px 7px rgba(30,58,90,.06) !important;
}
html.pclt-theme-light body #pclt-mg .sv-stock>div+div{ border-left-color:#e1e9f3 !important; border-top-color:#e1e9f3 !important; }
html.pclt-theme-light body #pclt-mg .sv-stock small{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .sv-stock b{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .sv-stock b em{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .sv-stock .sv-money b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt{
  background:linear-gradient(135deg,#fff7f2,#ffece3) !important; border:1px solid #e8a58e !important;
  box-shadow:0 2px 7px rgba(160,80,50,.08) !important;
}
html.pclt-theme-light body #pclt-mg .sv-opt:before{ background:#e8885c !important; }
html.pclt-theme-light body #pclt-mg .sv-opt.sv-keepopt{
  background:linear-gradient(135deg,#f2faff,#e6f5ff) !important; border-color:#8fc2e0 !important;
  box-shadow:0 2px 7px rgba(40,110,160,.08) !important;
}
html.pclt-theme-light body #pclt-mg .sv-opt.sv-keepopt:before{ background:#4aa8e0 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt h3{ color:#5c2f21 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt h3 em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt.sv-keepopt h3{ color:#174a66 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt.sv-keepopt h3 em{ color:#176a9e !important; }
html.pclt-theme-light body #pclt-mg .sv-opt-help{ color:#2f6fe4 !important; border-color:#a9c3df !important; background:#fff !important; }
html.pclt-theme-light body #pclt-mg .sv-chip{
  background:#ffffff !important; border:1px solid #d4dfec !important; color:#405a73 !important;
}
html.pclt-theme-light body #pclt-mg .sv-chip.gold{ color:#7a5200 !important; background:#fff4d6 !important; border-color:#e3c16e !important; }
html.pclt-theme-light body #pclt-mg .sv-chip.red{ color:#9a3a32 !important; background:#fff1ef !important; border-color:#efb6bb !important; }
html.pclt-theme-light body #pclt-mg .sv-notice{
  background:#fff7e5 !important; border:1px solid #ecd18a !important; color:#82570a !important;
}
html.pclt-theme-light body #pclt-mg .sv-dialog{
  background:var(--pclt-modal-bg) !important; border:1px solid var(--pclt-modal-bd) !important;
  box-shadow:var(--pclt-modal-shadow) !important;
}
html.pclt-theme-light body #pclt-mg .sv-sicn{
  background:linear-gradient(135deg,#ffe4a6,#edb65f) !important; color:#5c3d00 !important; border:1px solid #e2bd6f !important;
}
html.pclt-theme-light body #pclt-mg .sv-dtitle{ color:#173b5c !important; }
html.pclt-theme-light body #pclt-mg .sv-dmeta{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .sv-dmeta b{ color:#2f6fe4 !important; }
html.pclt-theme-light body #pclt-mg .sv-irreversible{
  background:#fff2ef !important; border:1px solid #efb6bb !important; color:#8d2d26 !important;
}
html.pclt-theme-light body #pclt-mg .sv-irreversible b{ color:#a13028 !important; }
html.pclt-theme-light body #pclt-mg .sv-dialog .sv-confirm{
  background:var(--pclt-btn-danger-bg) !important; border-color:var(--pclt-btn-danger-bd) !important;
  color:var(--pclt-btn-danger-text) !important; box-shadow:var(--pclt-btn-danger-shadow) !important;
}
html.pclt-theme-light body #pclt-mg .sv-list{
  background:#f8fafd !important; border:1px solid #d4dfec !important;
}
html.pclt-theme-light body #pclt-mg .sv-item{ background:#eef4fa !important; }
html.pclt-theme-light body #pclt-mg .sv-name{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .sv-qty{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .sv-keepitem .sv-qty.sv-zero{ color:#6d8196 !important; }
html.pclt-theme-light body #pclt-mg .sv-total{
  background:linear-gradient(90deg,#fff7e5,#fffdf7) !important; border:1px solid #ecd18a !important; color:#5f6f80 !important;
}
html.pclt-theme-light body #pclt-mg .sv-total b{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg .sv-hint{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .sv-receipt{
  background:var(--pclt-ok-bg) !important; border:1px solid var(--pclt-ok-bd) !important; color:var(--pclt-ok-text) !important;
}
html.pclt-theme-light body #pclt-mg .sv-receipt .sv-rhead b{ color:var(--pclt-ok-strong) !important; }
html.pclt-theme-light body #pclt-mg .sv-receipt .sv-rhead strong{ color:var(--pclt-text-gold) !important; }
html.pclt-theme-light body #pclt-mg .sv-receipt .sv-rdetail{ color:var(--pclt-ok-text) !important; }
html.pclt-theme-light body #pclt-mg .sv-receipt.sv-partial{
  background:var(--pclt-warn-bg) !important; border-color:var(--pclt-warn-bd) !important; color:var(--pclt-warn-text) !important;
}
html.pclt-theme-light body #pclt-mg .sv-receipt.sv-partial .sv-rhead b{ color:var(--pclt-warn-strong) !important; }
html.pclt-theme-light body #pclt-mg .sv-receipt .sv-rfail{ color:var(--pclt-err) !important; }

/* ===== Settings ===== */
html.pclt-theme-light body #pclt-mg .stg-name,
html.pclt-theme-light body #pclt-mg .stg-drag-copy .stg-name{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .stg-mode{
  background:#eef3f9 !important; border:1px solid #d4dfec !important; box-shadow:inset 0 1px 2px rgba(30,58,90,.06) !important;
}
html.pclt-theme-light body #pclt-mg .stg-opt{ color:#587089 !important; }
html.pclt-theme-light body #pclt-mg .stg-opt:not(.on):hover{ color:#1f5fa8 !important; background:#e3edf8 !important; }
html.pclt-theme-light body #pclt-mg .stg-opt.on{
  background:var(--pclt-btn-primary-bg) !important; border-color:var(--pclt-btn-primary-bd) !important;
  color:var(--pclt-btn-primary-text) !important; box-shadow:var(--pclt-btn-primary-shadow) !important;
}
html.pclt-theme-light body #pclt-mg .stg-parallel-note{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .stg-parallel-note b{ color:#1f5fa8 !important; }
html.pclt-theme-light body #pclt-mg .stg-drag-copy small{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg .stg-drag-toggle,
html.pclt-theme-light body #pclt-mg .stg-parallel-toggle{
  background:var(--pclt-switch-bg) !important; border:1px solid var(--pclt-switch-bd) !important; box-shadow:inset 0 1px 2px rgba(30,58,90,.08) !important;
}
html.pclt-theme-light body #pclt-mg .stg-drag-toggle .stg-drag-knob,
html.pclt-theme-light body #pclt-mg .stg-parallel-toggle .stg-parallel-knob{
  background:var(--pclt-switch-knob) !important; box-shadow:var(--pclt-switch-knob-shadow) !important;
}
html.pclt-theme-light body #pclt-mg .stg-drag-toggle.on,
html.pclt-theme-light body #pclt-mg .stg-parallel-toggle.on{
  background:var(--pclt-switch-on-bg) !important; border-color:var(--pclt-switch-on-bd) !important;
}

/* ===== Residual contrast fixes ===== */
html.pclt-theme-light body #pclt-mg .ng-egg-no{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sup-help{
  color:#1f5fa8 !important; border-color:#7fa3d4 !important; background:#ffffff !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sup-help:hover,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .sup-help:focus{
  color:#9b6500 !important; border-color:#d9ac4e !important; background:#fff8e8 !important;
}
html.pclt-theme-light body #pclt-mg .sv-opt{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt.sv-keepopt{ color:#174a66 !important; }
html.pclt-theme-light body #pclt-mg .sv-opt em{ color:#9b6500 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree .sp-sel[disabled]{
  background:#eef3f9 !important; color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-opts select[disabled]{
  background:#eef3f9 !important; color:#586f86 !important; border-color:#d3deea !important; opacity:1 !important;
}
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-run .pcfree-row>span,
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-row>span,
html.pclt-theme-light body #pclt-mg .pcfree-row span{ color:#5f7488 !important; }
html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-search input::placeholder{ color:#6f8499 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-search input::placeholder{ color:#6f8499 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-row label{ color:#405a73 !important; }
html.pclt-theme-light body #pclt-mg .pcfree-num{
  background:#ffffff !important; color:#1f3347 !important; border:1px solid #b9cbde !important;
}

/* ===== Changelog modal ===== */
html.pclt-theme-light body #pclt-mg .chg{
  background:#f8fafd !important; color:#33475b !important;
}
html.pclt-theme-light body #pclt-mg .chg-h{
  background:#ffffff !important; color:#8a5a00 !important;
  box-shadow:inset 0 -1px 0 #dfe8f2 !important;
}
html.pclt-theme-light body #pclt-mg .chg-h .chg-x{
  background:transparent !important; color:#5a7086 !important;
}
html.pclt-theme-light body #pclt-mg .chg-h .chg-x:hover,
html.pclt-theme-light body #pclt-mg .chg-h .chg-x:focus-visible{
  background:#e7eef7 !important; color:#173b5c !important;
}
html.pclt-theme-light body #pclt-mg .chg-body{
  color:#33475b !important; scrollbar-color:#b9cbde transparent !important;
}
html.pclt-theme-light body #pclt-mg .chg-meta{
  color:#6d8196 !important; border-top-color:#cfdae6 !important;
}
html.pclt-theme-light body #pclt-mg .chg-urgent{
  background:#fff3df !important; color:#9a4b00 !important; border-color:#f0a34a !important; box-shadow:none !important;
}
/* ===== Shared select control (global for all panel dropdowns) ===== */
#pclt-mg select{
  -webkit-appearance:none !important; appearance:none !important;
  background-color:#12263a !important;
  background-image:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94)),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23c7d8ec' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
  background-repeat:no-repeat !important;
  background-position:center,right 10px center !important;
  background-size:100% 100%,10px 6px !important;
  border:1px solid #3b5b7f !important;
  border-radius:8px !important;
  color:#edf6ff !important;
  color-scheme:dark !important;
  cursor:pointer !important;
  padding-right:28px !important;
  font-family:system-ui,"Microsoft YaHei",sans-serif !important;
  font-weight:700 !important;
}
#pclt-mg select:focus{
  outline:none !important; border-color:#69b9ef !important; box-shadow:0 0 0 2px rgba(79,157,231,.16) !important;
}
#pclt-mg select:disabled{
  opacity:.48 !important; cursor:not-allowed !important;
}
#pclt-mg select option{
  background-color:#0b1a2d !important; color:#e7f2fd !important; -webkit-text-fill-color:#e7f2fd !important; opacity:1 !important;
}
#pclt-mg select option:checked{
  background-color:#31415f !important; color:#ffffff !important;
}
html.pclt-theme-light body #pclt-mg select option{
  background-color:#ffffff !important; color:#1f3347 !important; -webkit-text-fill-color:#1f3347 !important;
}
html.pclt-theme-light body #pclt-mg select option:checked{
  background-color:#e8f1fc !important; color:#12314e !important;
}
#pclt-mg select.g-loc{
  height:30px !important; padding:0 24px 0 7px !important; font-size:12px !important; border-radius:7px !important;
}
#pclt-mg .ta-pick select,
#pclt-mg .ta-formbox select{
  height:32px !important; padding:0 28px 0 9px !important; font-size:13px !important; font-weight:700 !important; border-radius:8px !important;
}

/* ===== Unified Pokemon name color in light theme ===== */
html.pclt-theme-light body #pclt-mg .mg-list .g-row:not(.owned) .g-n,
html.pclt-theme-light body #pclt-mg .mg-list .g-row.owned .g-n,
html.pclt-theme-light body #pclt-mg .pcfree-name,
html.pclt-theme-light body #pclt-mg .pcfree-result span,
html.pclt-theme-light body #pclt-mg .rb-name,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-name,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-member .rb-name,
html.pclt-theme-light body #pclt-mg #pclt-mg-raid #pcra .rb-boss-info strong,
html.pclt-theme-light body #pclt-mg #pclt-mg-candy #pccandy .tmu-name,
html.pclt-theme-light body #pclt-mg #pclt-mg-bloc #pcbloc .tmu-name,
html.pclt-theme-light body #pclt-mg .ug-b-line b,
html.pclt-theme-light body #pclt-mg .ta-mon,
html.pclt-theme-light body #pclt-mg .ng-peer b,
html.pclt-theme-light body #pclt-mg .ng-peer.pink b,
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot,
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot-ditto,
html.pclt-theme-light body #pclt-mg .ng-parent .ng-rroster .ng-rslot-shiny,
html.pclt-theme-light body #pclt-mg .ng-egg-name,
html.pclt-theme-light body #pclt-mg .ng-egg-card.shiny .ng-egg-name{
  color:var(--pclt-mon-name,#8a5a00) !important;
}
html.pclt-theme-light body #pclt-tools .pt-dup-name,
html.pclt-theme-light body #pclt-tools .pt-dup-item.ok .pt-dup-name,
html.pclt-theme-light body #pclt-tools .pt-dup-name i{
  color:var(--pclt-mon-name,#8a5a00) !important;
}
html.pclt-theme-light body #pclt-trade-panel .pctp-mon,
html.pclt-theme-light body #pclt-trade-panel .pctp-wish b{
  color:var(--pclt-mon-name,#8a5a00) !important;
}

/* ===== Light theme: make "next egg is shiny" hero clearly stand out, matching dark theme semantics ===== */
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now{
  margin-top:3px !important;
  background:linear-gradient(135deg,#ffdfe7 0%,#ffe7d2 46%,#ffd287 100%) !important;
  border-color:#e3905f !important; border-left-color:#d85f8b !important;
  box-shadow:0 0 0 2px rgba(255,174,92,.45),0 8px 22px rgba(219,92,126,.26),0 2px 6px rgba(160,94,30,.14) !important;
  animation:none !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-ey{
  color:#7b3a15 !important; text-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-big{
  color:#7c3b00 !important; text-shadow:none !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-desc{
  color:#654346 !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-badge{
  background:linear-gradient(90deg,#ffd15c,#ff9574) !important; color:#5b1f10 !important;
  border:1px solid #e28450 !important; box-shadow:0 2px 6px rgba(160,70,40,.25) !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-nextbox{
  background:#fffaf5 !important; border-color:#dba66f !important; color:#4a2d1e !important;
}
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-nextbox small{ color:#795441 !important; }
html.pclt-theme-light body #pclt-mg .ng-hero.gold.ng-shiny-now .ng-nextbox b{ color:#3b2114 !important; }

/* ===== Light theme: daily friend gift reminder ===== */
html.pclt-theme-light body #pclt-mg .fg-b{
  border-color:#f0c4d1 !important;
  background:linear-gradient(110deg,#fff4f7,#fff8fa 60%,#fff4f7) !important;
  color:#7a2945 !important;
  box-shadow:0 2px 6px rgba(180,80,110,.08) !important;
}
html.pclt-theme-light body #pclt-mg .fg-b-ico{ background:#ffe3ea !important; border-color:#f2c1cf !important; }
html.pclt-theme-light body #pclt-mg .fg-b-title{ color:#7a2945 !important; }
html.pclt-theme-light body #pclt-mg .fg-b-sub{ color:#7d5060 !important; }
html.pclt-theme-light body #pclt-mg .fg-b-sub b{ color:#b23a5c !important; }
html.pclt-theme-light body #pclt-mg .fg-b-btn{ color:#fff !important; -webkit-text-fill-color:#fff !important; }
html.pclt-theme-light body #pclt-mg .fg-b-open{ color:#3d2600 !important; -webkit-text-fill-color:#3d2600 !important; }
html.pclt-theme-light body #pclt-mg .fg-b-mute{ color:#855064 !important; -webkit-text-fill-color:#855064 !important; }
html.pclt-theme-light body #pclt-mg .fg-b-close{ color:#966172 !important; }
html.pclt-theme-light body #pclt-mg .fg-b-msg{ color:#a32945 !important; background:#fff0f3 !important; border-color:#f4c4d0 !important; }

/* ===== end Scheme1 light theme ===== */
`; function installStyle() { if (document.getElementById('pclt-lt-style')) return; var parent = document.head || document.documentElement; if (!parent) return; var st = document.createElement('style'); st.id = 'pclt-lt-style'; st.textContent = CSS; parent.appendChild(st); } function rowsFor(A, m) { var out = []; if (!m || !m.taste) return out; for (var i = 0; i < ORDER.length; i++) { var key = ORDER[i], mult = 1; try { mult = Number(A.TASTES.mult(m.taste, key)); } catch (e) { continue; } if (!isFinite(mult) || mult === 1) continue; var pct = Math.round((mult - 1) * 1000) / 10; if (Math.abs(pct) < 0.05) continue; out.push({ key: key, pct: pct }); } out.sort(function (a, b) { return (b.pct > 0) - (a.pct > 0); }); return out; } var BADGE_MOBILE_Q = '(max-width:900px),(pointer:coarse)'; var cellRO = null; function badgeMobile() { try { return window.matchMedia(BADGE_MOBILE_Q).matches; } catch (e) { return false; } } function fitBadgeCell(cell, n) { try { if (!cell || !badgeMobile()) { if (cell) { cell.style.removeProperty('--pclt-bar-h'); cell.style.removeProperty('--pclt-card-h'); } return; } var bar = 4 + n * 15; cell.style.setProperty('--pclt-bar-h', bar + 'px'); var w = Math.round(cell.getBoundingClientRect().width || 0); if (w > 0) cell.style.setProperty('--pclt-card-h', (w + bar) + 'px'); } catch (e) { } } function watchBadgeCell(cell) { try { if (!window.ResizeObserver) return; if (!cellRO) cellRO = new ResizeObserver(function (es) { for (var k = 0; k < es.length; k++) { var c = es[k].target, b = c && c.querySelector(':scope > .pclt-lt'); if (b) fitBadgeCell(c, Number(b.getAttribute('data-pclt-n')) || 1); } }); cellRO.observe(cell); } catch (e) { } } function paint() { installStyle(); ensureObserver(); var olds = document.querySelectorAll('.pclt-lt'); for (var oi = 0; oi < olds.length; oi++) { var old = olds[oi], host = old.parentNode; if (!host || !host.matches || !host.matches('#evt-lend .pc-cell[data-uid]')) old.remove(); } var A = window.__pcAPI, F = A && A.FriendLend, T = A && A.TASTES; if (!F || typeof F.mon !== 'function' || !T || typeof T.mult !== 'function') return; var cells = document.querySelectorAll('#evt-lend .pc-cell[data-uid]'); for (var i = 0; i < cells.length; i++) { var cell = cells[i], uid = cell.getAttribute('data-uid') || '', m = null; if (uid.indexOf('f:') !== 0) continue; try { m = F.mon(uid); } catch (e) { m = null; } var rows = rowsFor(A, m); var prior = cell.querySelector(':scope > .pclt-lt'); if (!rows.length) { if (prior) prior.remove(); try { cell.classList.remove('pclt-has'); cell.style.removeProperty('--pclt-bar-h'); cell.style.removeProperty('--pclt-card-h'); } catch (e) { } continue; } var sig = rows.map(function (r) { return r.key + (r.pct > 0 ? '+' : '') + r.pct; }).join('|'); if (prior && prior.getAttribute('data-pclt-sig') === sig) { fitBadgeCell(cell, rows.length); continue; } if (prior) prior.remove(); var box = document.createElement('span'); var words = rows.map(function (r) { var sign = r.pct > 0 ? '+' : '−'; return FULL[r.key] + ' ' + sign + Math.abs(r.pct) + '%'; }); box.className = 'pclt-lt'; box.title = '借用口味加成：' + words.join('、') + '（与自有宝可梦同样生效）'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', box.title); box.setAttribute('data-pclt-sig', sig); box.setAttribute('data-pclt-n', String(rows.length)); for (var j = 0; j < rows.length; j++) { var r = rows[j], tag = document.createElement('span'); tag.className = 'pclt-lt-item ' + (r.pct > 0 ? 'pclt-lt-up' : 'pclt-lt-down'); tag.textContent = LABEL[r.key] + (r.pct > 0 ? '+' : '−') + Math.abs(r.pct) + '%'; box.appendChild(tag); } cell.appendChild(box); try { cell.classList.add('pclt-has'); } catch (e) { } fitBadgeCell(cell, rows.length); watchBadgeCell(cell); } } var timer = 0; var observer = null; function ensureObserver() { if (observer || !document.documentElement) return; try { observer = new MutationObserver(schedule); observer.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { observer = null; } } function schedule() { if (timer) return; timer = setTimeout(function () { timer = 0; try { paint(); } catch (e) { } }, 30); } try { window.addEventListener('resize', schedule); window.addEventListener('orientationchange', schedule); } catch (e) { } schedule(); })(); (function () { 'use strict'; if (window.__pcFree) return; var REG = window.__pcRaid && window.__pcRaid.regions ? window.__pcRaid.regions() : []; var TASTES = [['', '无'], ['atk', '攻击'], ['def', '防御'], ['spa', '特攻'], ['spd', '特防'], ['spe', '速度']]; var host = null, root = null, state = { region: '', boss: '', diff: '', q: '', team: [], runs: 100, busy: false, status: '', result: null, reqId: null, gen: 0, gTasteLike: '', gTasteHate: '', clearAsk: false }; function api() { return window.__pcAPI || null; } function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); } function nm(id) { try { return window.__pcltMonName(id); } catch (e) { return String(id); } } function zones(region) { try { if (window.__pcRaid && window.__pcRaid.zones) return window.__pcRaid.zones(region) || []; } catch (e) { } var A = api(), L = A && A.LegendZones, out = []; if (!L || !region) return out; (L.ZONES || []).filter(function (z) { return z.region === region; }).forEach(function (z) { if (!Array.isArray(z.forms) || !z.forms.length) { out.push(z); return; } var bn = nm(z.id); z.forms.forEach(function (fid) { out.push(Object.assign({}, z, { id: Number(fid), zoneId: Number(z.id), formId: Number(fid), superLabel: bn + '（' + nm(Number(fid)) + '）' })); }); }); return out; } function diffAllowed(z, d) { try { if (window.__pcRaid && window.__pcRaid.diffAllowed) return window.__pcRaid.diffAllowed(z, d); } catch (e) { } d = Number(d); return !!z && (!z.noElite || d === 0 || (d === 6 && !!z.chromaOf)); } function targetInfo() { var A = api(), L = A && A.LegendZones, z = zones(state.region).filter(function (x) { return String(x.id) === String(state.boss); })[0], d = Number(state.diff); if (!z || state.diff === '' || !diffAllowed(z, d)) return null; var id = Number(z.id), level = Number(z.level) || 100, tier = d, tag = '普通', rank = 0, elite = 0, mcap = false, simTier = d; if (d > 0) { id = Number(z.formId) || Number(L.eliteFoe ? L.eliteFoe(z) : z.id) || id; level = 100; if (d === 6) { rank = 5; elite = 5; tag = '异色'; } else { rank = d; elite = d; tag = '精英 ' + d; } } else { id = Number(z.formId) || Number(L.foe ? L.foe(z) : z.id) || id; if (z.mega) { rank = 1; elite = 1; mcap = true; simTier = 7; tag = '超级'; } } var zoneId = Number(z.zoneId) || Number(z.id), keys = []; [zoneId, id].forEach(function (x) { var k = 'zone:' + x; if (keys.indexOf(k) < 0) keys.push(k); }); return { zone: z, zoneId: zoneId, tier: simTier, keys: keys, foeId: id, virtual: true, tag: tag }; } function tasteObj(like,hate) { if (!like && !hate) return null; var up = {}; if (like) up[like] = 25; return { h: hate || null, up: up, sw: {}, n: 1 }; } function monTaste(d) { if (d && d.tasteRaw) { try { return JSON.parse(JSON.stringify(d.tasteRaw)); } catch (e) { } } return tasteObj(d && d.tasteLike, d && d.tasteHate); } function tasteOptions(cur) { return (cur === '__mixed' ? '<option value="__mixed" selected disabled>混合</option>' : '') + TASTES.map(function (t) { return '<option value="' + t[0] + '"' + (cur === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join(''); } function teamTaste(key, fallbackKey) { if (!state.team.length) return state[fallbackKey] || ''; var vals = state.team.map(function (d) { return d[key] || ''; }); for (var i = 1; i < vals.length; i++) { if (vals[i] !== vals[0]) return '__mixed'; } return vals[0]; } function supportShinyPct(d) { var v = Number(d && d.supportShinyPct); if (!isFinite(v)) return 10; return Math.max(0, Math.min(20, Math.round(v))); } function shinyPct(d) { if (Number(d && d.supportPct) > 0) return supportShinyPct(d); try { var G = api().Game, reg = G.shinyRegion ? G.shinyRegion(Number(d.id)) : null, b = reg && G.shinyDex ? Number(G.shinyDex(reg).bonus) : 0; return isFinite(b) ? Math.round(b * 1000) / 10 : 0; } catch (e) { return 0; } } function previewMons() { var G = api().Game; return state.team.map(function (d) { var borrowed = Number(d.supportPct) > 0; var m = G.makeMon(Number(d.id), Number(d.level) || 100, { shiny: borrowed ? false : !!d.shiny }); m.rank = Number(d.rank) || 0; var mt = monTaste(d); if (mt) m.taste = mt; if (borrowed) m.statMult = (1 + Number(d.supportPct) / 100) * (d.shiny ? (1 + supportShinyPct(d) / 100) : 1); return m; }); } function checkMons(tm, ti) { var G = api().Game, i, j, m, k, keys = {}; var megaN = 0; for (i = 0; i < tm.length; i++) { try { var FF = window.__pcAPI && window.__pcAPI.FORMS; if ((FF && FF.isMega && FF.isMega(tm[i].id)) || (G.isMegaMon && G.isMegaMon(tm[i]))) megaN++; } catch (e) { } } if (megaN > 1) return '最多只能上阵1只超级宝可梦'; for (i = 0; i < tm.length; i++) for (j = 0; j < i; j++) { try { if (G.teamApart && G.teamApart(tm[i], tm[j])) return '队伍不符合游戏上阵限制（如MEGA等互斥形态）'; } catch (e) { } } var elite = !!(ti && (Number(ti.tier) > 0 || (ti.zone && ti.zone.mega))); if (elite && G.isLegend) { var lg = 0; for (i = 0; i < tm.length; i++) if (G.isLegend(tm[i].id)) lg++; if (lg > 1) return '当前难度最多上阵1只传说宝可梦'; } for (i = 0; i < tm.length; i++) { m = tm[i]; k = null; try { k = elite && G.speciesOf ? G.speciesOf(m) : (G.beingOf ? G.beingOf(m) : null); } catch (e) { } if (k != null) { if (keys[k]) return '同种宝可梦只能上阵1只'; keys[k] = 1; } } return ''; } function isRaidBusy() { try { return !!(window.__pcRaid && window.__pcRaid.busy && window.__pcRaid.busy()); } catch (e) { return false; } } function teamError() { if (!state.team.length) return '请先添加宝可梦'; if (state.team.length > 6) return '最多上阵6只宝可梦'; for (var tii = 0; tii < state.team.length; tii++) { var tmi = state.team[tii]; if (!tmi.tasteRaw && tmi.tasteLike && tmi.tasteHate && tmi.tasteLike === tmi.tasteHate) return '喜欢和讨厌不能选择同一种口味'; } if (state.team.filter(function (d) { return Number(d.supportPct) > 0; }).length > 1) return '助战加成只能指定1只宝可梦'; try { return checkMons(previewMons(), targetInfo()); } catch (e) { return ''; } } function addError(id) { try { var tm = previewMons(), G = api().Game, m = G.makeMon(Number(id), 100, { shiny: false }); m.rank = 5; tm.push(m); return checkMons(tm, targetInfo()); } catch (e) { return ''; } } function freeTopName(res) {
var arr = res && res.topDmg; if (!arr || !arr.length) return '';
var best = null, bestC = 0, bestD = 0;
for (var i = 0; i < arr.length; i++) { var it = arr[i]; if (!it) continue; var c = Number(it.count) || 0; if (!c) continue; var d = Number(it.damage) || 0; if (!best || c > bestC || (c === bestC && d > bestD)) { best = it; bestC = c; bestD = d; } }
if (!best) return ''; try { return nm(Number(best.id)) || ''; } catch (e) { return ''; }
}
function freeResultHtml(res) {
var rate = res.attempts ? Math.round(res.wins / res.attempts * 1000) / 10 : 0;
var turnsVal = res.turnBattles && Number(res.avgTurns) > 0 ? (Math.round(Number(res.avgTurns) * 10) / 10) : null;
var survVal = res.survBattles ? (Math.round((Number(res.survTotal) || 0) / Number(res.survBattles) * 10) / 10) : null;
var turnsHtml = turnsVal == null ? '暂无胜场' : '<b>' + turnsVal + '</b>';
var survHtml = res.survBattles ? ('<b>' + survVal + '</b>') : '暂无胜场';
var topName = freeTopName(res);
var topHtml = topName ? '<b>' + esc(topName) + '</b>' : '暂无数据';
var tlabel = state.team.map(function (d) { return nm(d.id) + (d.shiny ? '✨' : '') + '·阶' + (Number(d.rank) || 0); }).join('、');
var lines = [
'<b>自由配队</b>：胜率 <b>' + rate + '%</b>（' + res.wins + ' / ' + res.attempts + ' 次）',
'胜利场次平均回合：' + turnsHtml + ' · 胜利场次平均生存：' + survHtml,
'输出最高：' + topHtml,
'队伍：' + esc(tlabel)
];
return lines.join('<br>');
}
function freeSimHtml() {
if (state.busy) return '<div class="note pcfree-sim-status" data-fr="status">' + esc(state.status || '正在模拟…') + '</div>';
var msg = state.status && state.status.indexOf('模拟完成：') !== 0 ? state.status : '';
if (msg) return '<div class="note' + (/^(请|最多|当前难度|队伍不符合|同种宝可梦|喜欢和讨厌|助战加成|模拟失败)/.test(msg) ? ' bad' : '') + '" data-fr="status">' + esc(msg) + '</div>';
if (state.result) return '<div class="note" data-fr="status">' + freeResultHtml(state.result) + '</div>';
return '<div class="note" data-fr="status">尚未模拟。</div>';
}
function bossCardForFree() {
try {
var ti = targetInfo(); if (!ti || !ti.zone) return '';
if (!window.__pcRaid || !window.__pcRaid.bossCard) return '';
var d = Number(state.diff), z = ti.zone;
var tag = (d === 0 && z.mega) ? '普通' : ti.tag;
return window.__pcRaid.bossCard({ id: ti.foeId, level: d > 0 ? 100 : (Number(z.level) || 100), tag: tag }, z);
} catch (e) { return ''; }
}
function buildRoot() { var gHate = teamTaste('tasteHate', 'gTasteHate'), gLike = teamTaste('tasteLike', 'gTasteLike'); var bossCardHtml = bossCardForFree(); if (window.__pcRaid && window.__pcRaid.hideTip) { try { window.__pcRaid.hideTip(); } catch (e) { } } root.innerHTML = '<style>' + '.pcfree{display:flex;flex-direction:column;padding:0 1px 5px;color:#d9e6f2;font-size:11px;line-height:1.45}.pcfree-target{order:1}.pcfree-searchcard{order:2}.pcfree-run{order:3;box-sizing:border-box;margin:0 0 5px;padding:4px 8px;border:1px solid rgba(108,182,255,.18);border-radius:8px;background:rgba(17,34,52,.5);color:#a9c0d8;font-size:9.5px;line-height:1.55}.pcfree-run .simout{max-height:none;overflow:visible}.pcfree-run .note{font-size:10px;line-height:1.65;color:#7d8798}.pcfree-run .note.pcfree-sim-status{color:#ffd479}.pcfree-run .note.bad{color:#ff9a9a}.pcfree-team{order:4}.pcfree-card{padding:6px 8px;border:1px solid #304c66;border-radius:8px;background:rgba(23,43,62,.55);margin-bottom:5px}.pcfree-row{display:flex;align-items:center;gap:5px;margin:2px 0}.pcfree-row label{flex:0 0 43px;color:#8eb0c9;font-size:10.5px}.pcfree-num{height:26px;border:1px solid #46627d;border-radius:5px;background:#14273a;color:#e7f3ff;font:inherit;padding:1px 5px;min-width:0;width:54px;appearance:textfield;-moz-appearance:textfield}.pcfree select{color-scheme:dark}.pcfree-num::-webkit-inner-spin-button,.pcfree-num::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.pcfree-lvl{width:42px;height:22px;padding:0 3px;text-align:center;font-size:10px}.pcfree-shinypct{width:38px;height:24px;padding:0 2px;text-align:center;font-size:11px}.pcfree-sbpct{display:inline-flex;align-items:center;gap:1px;white-space:nowrap;font-size:11px;font-weight:700}.pcfree-btn,.pcfree-mini{background:#244f72;color:#ecf8ff;border:1px solid #4a87af;border-radius:5px;padding:4px 8px;font:inherit;cursor:pointer}.pcfree-btn[disabled]{opacity:.5}.pcfree-slot{border:1px solid #31516d;border-radius:8px;padding:5px 7px;margin:4px 0 0;background:rgba(15,31,48,.6)}.pcfree-slot.bad{border-color:#995b6a}.pcfree-head{display:flex;align-items:center;gap:5px}.pcfree-no{color:#86c5ee;font-weight:800}.pcfree-name{flex:1;color:#ffe8ab;font-weight:800}.pcfree-x{border:1px solid rgba(255,125,125,.38);background:rgba(150,50,65,.18);color:#ffb0b8;font-size:10px;line-height:1;cursor:pointer;border-radius:5px;padding:3px 6px;flex:none}.pcfree-opts{display:flex;align-items:center;flex-wrap:wrap;gap:3px 3px;margin-top:4px;color:#94afc4;font-size:10px}.pcfree-opts select{color-scheme:dark;height:22px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));border:1px solid #3b5b7f;border-radius:8px;color:#edf6ff;font:inherit;font-weight:700;max-width:140px}.pcfree-opts select:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)}.pcfree-opts select[disabled]{opacity:.48;cursor:not-allowed}.pcfree-opts label{display:flex;align-items:center;gap:2px;white-space:nowrap}.pcfree-pair{display:flex;flex:1 1 100%;align-items:center;flex-wrap:wrap;gap:4px 6px}.pcfree-opts input[type="checkbox"]{margin:0}.pcfree-shiny{color:#ffe68d}.pcfree-like{color:#8fe3b3;font-weight:750}.pcfree-hate{color:#ff9da3;font-weight:750}.pcfree-teamhead{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.pcfree-teamtitle{flex:0 0 auto;color:#a8dcf5;font-weight:700;white-space:nowrap}.pcfree-gtaste{flex:1 1 auto;display:flex;align-items:center;justify-content:flex-end;flex-wrap:nowrap;gap:3px 5px;min-width:0}.pcfree-gtaste-tag{flex:none;color:#9dd6ff;background:rgba(49,111,153,.42);border:1px solid rgba(105,185,239,.42);border-radius:999px;padding:2px 4px;font-size:9px;line-height:1.1;font-weight:700;white-space:nowrap}.pcfree-gtaste label{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;font-size:10px;font-weight:750}.pcfree-gtaste .pcfree-pct{display:none}.pcfree-gtaste select{color-scheme:dark;flex:0 0 auto;height:22px;min-width:48px;padding:0 3px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));border:1px solid #3b5b7f;border-radius:8px;color:#edf6ff;font:inherit;font-size:10px;font-weight:700}.pcfree-gtaste select:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)}.pcfree-gtaste select[disabled]{opacity:.48;cursor:not-allowed}.pcfree-search{display:flex;gap:5px;margin:0}.pcfree-search input{flex:1;min-width:0;height:28px;background:#112436;border:1px solid #456784;border-radius:6px;color:#eaf5ff;padding:0 8px;font:inherit}.pcfree-results{max-height:132px;overflow:auto;border:1px solid #35526d;border-radius:6px;background:#0e1f30;margin-top:5px}.pcfree-results:empty{display:none}.pcfree-result{display:flex;align-items:center;gap:6px;padding:3px 7px;border-bottom:1px solid rgba(100,145,180,.16)}.pcfree-result span{flex:1}.pcfree-result small{color:#79a0bd;margin-right:5px} .pcfree-result-add{cursor:pointer;transition:background .12s,border-color .12s}.pcfree-result-add:hover,.pcfree-result-add:focus{background:#1d405d;outline:none}.pcfree-result-add:active{background:#2b5b81}.pcfree-state{padding:6px 8px;border-radius:7px;border:1px solid var(--pclt-info-bd);background:var(--pclt-info-bg);color:var(--pclt-info);margin-top:5px;line-height:1.55}.pcfree-state.bad{border-color:var(--pclt-err-bd);background:var(--pclt-err-bg);color:var(--pclt-err)}.pcfree-state.good{border-color:var(--pclt-ok-bd);background:var(--pclt-ok-bg);color:var(--pclt-ok-text)}.pcfree-confirm-mask{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--pclt-modal-mask);-webkit-backdrop-filter:blur(var(--pclt-modal-backdrop-blur));backdrop-filter:blur(var(--pclt-modal-backdrop-blur))}.pcfree-confirm{width:min(300px,86vw);padding:16px 15px 13px;border:1px solid var(--pclt-modal-bd);border-radius:14px;background:var(--pclt-modal-bg);box-shadow:var(--pclt-modal-shadow);text-align:center;color:var(--pclt-modal-text)}.pcfree-confirm b{display:block;margin:0 0 5px;font-size:14px;color:var(--pclt-text-gold)}.pcfree-confirm p{margin:0 0 13px;color:var(--pclt-text-muted);font-size:11px;line-height:1.65}.pcfree-confirm-actions{display:flex;align-items:center;gap:8px}.pcfree-confirm-actions .pcfree-btn{flex:1;min-height:34px;padding:6px 10px;font-size:12px}.pcfree-danger{background:var(--pclt-btn-danger-bg);border-color:var(--pclt-btn-danger-bd);color:var(--pclt-btn-danger-text);font-weight:750}.pcfree-sprite{width:32px;height:32px;object-fit:contain;flex:none;image-rendering:pixelated;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}.pcfree-head{flex-wrap:nowrap}.pcfree-head .pcfree-no{min-width:22px;font-size:10.5px}.pcfree-head .pcfree-name{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pcfree-opts{background:rgba(10,25,40,.28);border-top:1px dashed rgba(100,145,180,.18);padding-top:4px}html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-run{background:#f8fafd!important;border:1px solid #d4dfec!important;color:#587089!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-run .note{color:#587089!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-run .note.pcfree-sim-status{color:#9b6500!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .pcfree-run .note.bad{color:#b23a4a!important}' + '@media (max-width:900px){#pclt-mg .pcfree-teamhead{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}#pclt-mg .pcfree-teamtitle{grid-column:1;grid-row:1;font-size:13px}#pclt-mg .pcfree-teamhead>.pcfree-btn{grid-column:2;grid-row:1;display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 14px;font-size:12.5px;border-radius:7px;white-space:nowrap}#pclt-mg .pcfree-gtaste{grid-column:1/-1;grid-row:2;display:flex;align-items:center;justify-content:flex-start;gap:6px;min-width:0;padding:7px 8px;border:1px solid transparent;border-radius:8px;background:transparent}#pclt-mg .pcfree-gtaste-tag{flex:0 0 auto;font-size:10.5px;padding:4px 7px}#pclt-mg .pcfree-gtaste label{flex:1 1 0;min-width:0;gap:4px;font-size:12px}#pclt-mg .pcfree-gtaste select{flex:1 1 auto;width:100%;min-width:0;height:32px;padding:0 6px;font-size:12.5px;border-radius:7px}#pclt-mg .pcfree-search input{height:34px;padding:0 10px;font-size:12.5px;border-radius:7px}#pclt-mg .pcfree-search .pcfree-btn{display:inline-flex;align-items:center;justify-content:center;min-width:60px;height:34px;padding:0 12px;font-size:12.5px;border-radius:7px}#pclt-mg .pcfree-result{padding:7px 8px;font-size:12.5px}#pclt-mg .pcfree-run .pcfree-num{width:64px;height:34px;padding:2px 8px;font-size:13px;border-radius:7px}#pclt-mg .pcfree-run .pcfree-btn{min-height:36px;font-size:13px;padding:6px 12px;border-radius:8px;font-weight:750}#pclt-mg .pcfree-opts{gap:5px 6px;font-size:11px;line-height:1.5;align-items:center}#pclt-mg .pcfree-opts select{flex:0 0 auto;min-width:74px;height:30px;padding:1px 6px;font-size:12px;line-height:1.4}#pclt-mg .pcfree-opts label{flex:0 0 auto;gap:4px}#pclt-mg .pcfree-opts .pcfree-pair{flex:1 1 100%;flex-wrap:wrap;gap:5px 8px}}@media (max-width:369px){#pclt-mg .pcfree-gtaste-tag{display:none}}' + '#pclt-mg #pclt-mg-free .pcfree-target .rb-boss{display:flex;align-items:center;gap:8px;min-height:48px;margin:6px 0 0;padding:5px 8px 5px 7px;border:1px solid rgba(255,144,118,.36);border-left:3px solid #ff8f76;border-radius:10px;background:linear-gradient(105deg,rgba(123,53,40,.34),rgba(48,33,42,.24));box-sizing:border-box}#pclt-mg #pclt-mg-free .rb-boss-ava{flex:0 0 44px;width:44px;height:38px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(255,156,126,.36);border-radius:9px;background:radial-gradient(circle at 50% 58%,rgba(255,157,119,.22),rgba(50,27,36,.26))}#pclt-mg #pclt-mg-free .rb-boss-ava img{display:block;width:48px;height:42px;object-fit:contain;image-rendering:pixelated;pointer-events:none;user-select:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}#pclt-mg #pclt-mg-free .rb-boss-info{flex:1;min-width:0}#pclt-mg #pclt-mg-free .rb-boss-info small{display:block;color:#f2a88f;font-size:8.5px;line-height:1.35;font-weight:650;letter-spacing:.4px}#pclt-mg #pclt-mg-free .rb-boss-info strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff4df;font-size:15px;line-height:1.35;font-weight:800;letter-spacing:.1px}#pclt-mg #pclt-mg-free .rb-boss-info strong em{font-style:normal;font-size:12px;color:#ffd166}#pclt-mg #pclt-mg-free .rb-boss-tags{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:140px}#pclt-mg #pclt-mg-free .rb-boss-tags span{display:inline-flex;align-items:center;border:1px solid rgba(255,174,137,.34);border-radius:5px;background:rgba(72,34,28,.4);padding:1px 5px;color:#ffd2a7;font-size:8.5px;line-height:1.55;font-weight:650;white-space:nowrap}#pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx{border-color:rgba(255,205,120,.52);background:rgba(96,62,24,.46);color:#ffe3a3;cursor:help;outline:none}#pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx:hover,#pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx:focus{border-color:#ffd479;background:rgba(122,82,28,.64);color:#fff3c9}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss{background:linear-gradient(105deg,#fff8f2,#fffdfb)!important;border:1px solid #efc4a9!important;border-left:3px solid #e28358!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-ava{background:#fff1e6!important;border:1px solid #efc4a9!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-ava img{filter:none!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-info small{color:#9b5a38!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-info strong{color:#3d2c21!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-info strong em{color:#9b6500!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-tags span{background:#fdebd9!important;border:1px solid #eec49d!important;color:#985018!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx{background:#fff2d4!important;border-color:#dfb56e!important;color:#7a4d08!important}html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx:hover,html.pclt-theme-light body #pclt-mg #pclt-mg-free .rb-boss-tags .rb-wx:focus{background:#ffe6b3!important;border-color:#c9923c!important;color:#5f3800!important}' + '</style><div class="pcfree">' + '<div class="pcfree-card pcfree-target"><div class="pcfree-row"><label for="pcf-region">地区</label><select id="pcf-region" class="sp-sel" data-fr="region"><option value="">请选择地区</option>' + REG.map(function (r) { return '<option value="' + r[0] + '"' + (state.region === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' + '<div class="pcfree-row"><label for="pcf-boss">目标</label><select id="pcf-boss" class="sp-sel" data-fr="boss"' + (state.region ? '' : ' disabled') + '><option value="">' + (state.region ? '请选择宝可梦' : '请先选择地区') + '</option>' + zones(state.region).map(function (z) { return '<option value="' + z.id + '"' + (String(state.boss) === String(z.id) ? ' selected' : '') + '>' + esc(z.superLabel || nm(z.id)) + '</option>'; }).join('') + '</select></div>' + '<div class="pcfree-row"><label for="pcf-diff">难度</label><select id="pcf-diff" class="sp-sel" data-fr="diff"' + (state.boss ? '' : ' disabled') + '><option value="">请选择难度</option>' + [0, 1, 2, 3, 4, 5, 6].filter(function (d) { return diffAllowed(zones(state.region).filter(function (z) { return String(z.id) === String(state.boss); })[0], d); }).map(function (d) { return '<option value="' + d + '"' + (String(state.diff) === String(d) ? ' selected' : '') + '>' + (d === 0 ? '普通' : d === 6 ? '异色' : '精英 ' + d) + '</option>'; }).join('') + '</select></div>' + bossCardHtml + '</div>' + '<div class="pcfree-card pcfree-team"><div class="pcfree-teamhead"><b class="pcfree-teamtitle">队伍 · ' + state.team.length + '/6</b><div class="pcfree-gtaste" title="一键调整口味：修改后同步全部已上阵宝可梦"><span class="pcfree-gtaste-tag">一键口味</span><label class="pcfree-hate" title="一键设置全部宝可梦的讨厌口味（−20%）"><span>讨厌</span><span class="pcfree-pct">（−20%）</span><select data-fr="gtaste-hate" aria-label="一键设置全部宝可梦的讨厌口味">' + tasteOptions(gHate) + '</select></label><label class="pcfree-like" title="一键设置全部宝可梦的喜欢口味（+20%）"><span>喜欢</span><span class="pcfree-pct">（+20%）</span><select data-fr="gtaste-like" aria-label="一键设置全部宝可梦的喜欢口味">' + tasteOptions(gLike) + '</select></label></div><button class="pcfree-btn" data-fr="clear">清空</button></div>' + state.team.map(function (d, i) { var sp = shinyPct(d), borrowed = Number(d.supportPct) > 0; var supOpts = [0, 3, 6, 10, 15]; if (Number(d.supportPct) > 0 && supOpts.indexOf(Number(d.supportPct)) < 0) supOpts.push(Number(d.supportPct)); supOpts.sort(function (a, b) { return a - b; }); return '<div class="pcfree-slot"><div class="pcfree-head"><span class="pcfree-no">#' + (i + 1) + '</span><img class="pcfree-sprite" src="/assets/pokemon/' + (d.shiny ? 'shiny/' : '') + d.id + '.png" alt="" draggable="false"><span class="pcfree-name">' + esc(nm(d.id)) + '</span><button class="pcfree-x" data-fr="del" data-i="' + i + '" title="删除">删除</button></div>' + '<div class="pcfree-opts"><label>等级<input class="pcfree-num pcfree-lvl" type="number" inputmode="numeric" min="1" max="100" data-fr="level" data-i="' + i + '" value="' + esc(String(Math.max(1, Math.min(100, Math.round(Number(d.level) || 100))))) + '"></label>' + '<label>等阶<select data-fr="rank" data-i="' + i + '">' + [0, 1, 2, 3, 4, 5].map(function (r) { return '<option value="' + r + '"' + (Number(d.rank) === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' + '<span class="pcfree-pair"><label>助战加成<select data-fr="support" data-i="' + i + '">' + supOpts.map(function (s) { return '<option value="' + s + '"' + (Number(d.supportPct) === s ? ' selected' : '') + '>' + (s === 0 ? '无' : '+' + s + '%') + '</option>'; }).join('') + '</select></label>' + '<label class="pcfree-shiny"><input type="checkbox" data-fr="shiny" data-i="' + i + '"' + (d.shiny ? ' checked' : '') + (!borrowed && sp <= 0 ? ' disabled' : '') + '>闪光' + (borrowed ? '' : ' ' + (sp > 0 ? '+' + sp + '%' : '+0%')) + '</label>' + (borrowed && d.shiny ? '<span class="pcfree-shiny pcfree-sbpct">+<input class="pcfree-num pcfree-shinypct" type="number" inputmode="numeric" min="0" max="20" step="2" data-fr="shinyPct" data-i="' + i + '" value="' + esc(String(sp)) + '">%</span>' : '') + '</span>' + '<label class="pcfree-hate">讨厌（−20%）<select data-fr="hate" data-i="' + i + '">' + TASTES.map(function (t) { return '<option value="' + t[0] + '"' + (d.tasteHate === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label><label class="pcfree-like">喜欢（+20%）<select data-fr="like" data-i="' + i + '">' + TASTES.map(function (t) { return '<option value="' + t[0] + '"' + (d.tasteLike === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label>' + '' + '</div></div>'; }).join('') + '</div>' + '<div class="pcfree-card pcfree-searchcard"><div class="pcfree-search"><input data-fr="search" value="' + esc(state.q) + '" placeholder="搜索全图鉴：名称 / 编号"><button class="pcfree-btn" data-fr="searchgo">搜索</button></div><div class="pcfree-results" data-fr="results">' + searchHtml() + '</div>' + (state.addMsg ? '<div class="pcfree-state bad" data-fr="addmsg">' + esc(state.addMsg) + '</div>' : '') + '</div>' + '<div class="pcfree-run"><div class="simout">' + freeSimHtml() + '</div></div>' + '</div>' + (state.clearAsk ? '<div class="pcfree-confirm-mask" data-fr="clear-mask"><div class="pcfree-confirm" role="dialog" aria-modal="true" aria-label="确认清空队伍"><b>确定清空队伍？</b><p>将移除当前上阵的 ' + state.team.length + ' 只宝可梦。</p><div class="pcfree-confirm-actions"><button class="pcfree-btn" data-fr="clear-cancel">取消</button><button class="pcfree-btn pcfree-danger" data-fr="clear-ok">确认清空</button></div></div></div>' : '');  bind(); } function searchHtml() { var A = api(), G = A && A.Game, D = (G && G.DEX) || {}, q = String(state.q || '').trim().toLowerCase(); if (!q) return ''; var ids = Object.keys(D).map(Number).filter(function (id) { return id > 0 && D[id] && D[id].stats && D[id].types; }); var hits = ids.filter(function (id) { return String(id) === q || String(id).indexOf(q) >= 0 || nm(id).toLowerCase().indexOf(q) >= 0; }).slice(0, 36); if (!hits.length) return '<div class="pcfree-result"><small>没有找到匹配的宝可梦</small></div>'; return hits.map(function (id) { return '<div class="pcfree-result pcfree-result-add" role="button" tabindex="0" title="点击添加" data-fr="add" data-id="' + id + '"><small>#' + id + '</small><span>' + esc(nm(id)) + '</span></div>'; }).join(''); } function bind() { root.querySelectorAll('[data-fr]').forEach(function (el) { var kind = el.getAttribute('data-fr'); if (kind === 'region') el.onchange = function () { state.region = el.value; state.boss = ''; state.diff = ''; state.addMsg = ''; buildRoot(); }; else if (kind === 'boss') el.onchange = function () { state.boss = el.value; state.diff = ''; state.addMsg = ''; buildRoot(); }; else if (kind === 'diff') el.onchange = function () { state.diff = el.value; state.addMsg = ''; buildRoot(); }; else if (kind === 'search') { el.oninput = function () { state.q = el.value; var box = root.querySelector('[data-fr="results"]'); if (box) box.innerHTML = searchHtml(); bindResults(); }; el.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); buildRoot(); } }; } else if (kind === 'searchgo') el.onclick = function () { var inp = root.querySelector('[data-fr="search"]'); state.q = inp ? inp.value : ''; buildRoot(); }; else if (kind === 'add') el.onclick = function () { if(state.busy)return; if (state.team.length >= 6) { state.status = '最多上阵6只宝可梦'; return buildRoot(); } var id = Number(el.getAttribute('data-id')); var ae = addError(id); if (ae) { state.addMsg = ae; state.result = null; buildRoot(); return; } state.addMsg = ''; state.team.push({ id: id, level: 100, rank: 5, shiny: shinyPct({ id: id }) > 0, tasteLike: state.gTasteLike || '', tasteHate: state.gTasteHate || '', supportPct: 0, supportShinyPct: 10 }); state.result = null; state.status = ''; buildRoot(); }; else if (kind === 'del') el.onclick = function () { state.team.splice(Number(el.getAttribute('data-i')), 1); state.result = null; state.status = ''; buildRoot(); }; else if (kind === 'gtaste-like') el.onchange = function () { var tv = el.value; if (tv === '__mixed') return; state.gTasteLike = tv; if (tv && state.gTasteHate === tv) state.gTasteHate = ''; state.team.forEach(function (d) { delete d.tasteRaw; d.tasteLike = tv; if (tv && d.tasteHate === tv) d.tasteHate = ''; }); state.result = null; buildRoot(); }; else if (kind === 'gtaste-hate') el.onchange = function () { var tv = el.value; if (tv === '__mixed') return; state.gTasteHate = tv; if (tv && state.gTasteLike === tv) state.gTasteLike = ''; state.team.forEach(function (d) { delete d.tasteRaw; d.tasteHate = tv; if (tv && d.tasteLike === tv) d.tasteLike = ''; }); state.result = null; buildRoot(); }; else if (kind === 'clear-mask') el.onclick = function (ev) { if (ev.target !== el) return; state.clearAsk = false; buildRoot(); }; else if (kind === 'clear-cancel') el.onclick = function () { state.clearAsk = false; buildRoot(); }; else if (kind === 'clear-ok') el.onclick = function () { if (state.busy) return; state.clearAsk = false; state.team = []; state.result = null; state.status = ''; state.addMsg = ''; buildRoot(); }; else if (kind === 'clear') el.onclick = function () { if (state.busy || !state.team.length) return; state.clearAsk = true; buildRoot(); }; else if (kind === 'level') el.onchange = function () { var i = Number(el.getAttribute('data-i')), v = Math.max(1, Math.min(100, Math.round(Number(el.value) || 100))); state.team[i].level = v; state.result = null; state.status = ''; buildRoot(); }; else if (kind === 'rank') el.onchange = function () { state.team[Number(el.getAttribute('data-i'))].rank = Number(el.value) || 0; state.result = null; buildRoot(); }; else if (kind === 'shiny') el.onchange = function () { var tm = state.team[Number(el.getAttribute('data-i'))]; tm.shiny = el.checked; if (Number(tm.supportPct) > 0 && tm.supportShinyPct == null) tm.supportShinyPct = 10; state.result = null; buildRoot(); }; else if (kind === 'shinyPct') el.onchange = function () { var i = Number(el.getAttribute('data-i')), tm = state.team[i], raw = String(el.value).trim(), v = raw === '' ? NaN : Number(raw); if (!isFinite(v)) v = supportShinyPct(tm); tm.supportShinyPct = Math.max(0, Math.min(20, Math.round(v))); state.result = null; buildRoot(); }; else if (kind === 'like') el.onchange = function () { var ti = Number(el.getAttribute('data-i')), tv = el.value, tm = state.team[ti]; delete tm.tasteRaw; tm.tasteLike = tv; if (tv && tm.tasteHate === tv) tm.tasteHate = ''; state.result = null; buildRoot(); }; else if (kind === 'hate') el.onchange = function () { var ti = Number(el.getAttribute('data-i')), tv = el.value, tm = state.team[ti]; delete tm.tasteRaw; tm.tasteHate = tv; if (tv && tm.tasteLike === tv) tm.tasteLike = ''; state.result = null; buildRoot(); }; else if (kind === 'support') el.onchange = function () { var i = Number(el.getAttribute('data-i')), v = Number(el.value) || 0; if (v > 0) state.team.forEach(function (d) { d.supportPct = 0; }); var tm = state.team[i]; tm.supportPct = v; if (v > 0 && (tm.supportShinyPct == null || !isFinite(Number(tm.supportShinyPct)))) tm.supportShinyPct = 10; state.result = null; buildRoot(); };  }); bindResults(); if (state.busy) { root.querySelectorAll('[data-fr]').forEach(function (el) { if (el.getAttribute('data-fr') !== 'run') el.disabled = true; }); root.querySelectorAll('.pcfree-result-add').forEach(function (el) { el.style.pointerEvents = 'none'; el.style.opacity = '.55'; el.setAttribute('aria-disabled','true'); }); root.querySelectorAll('.pcfree-opts input,.pcfree-opts select,.pcfree-opts button').forEach(function (el) { el.setAttribute('aria-disabled','true'); }); } var rbim = root.querySelector('.rb-boss-ava img'); if (rbim) rbim.onerror = function () { var fid = this.getAttribute('data-fid') || ''; this.onerror = function () { this.style.display = 'none'; }; this.src = '/assets/pokemon/' + fid + '.png'; }; } function bindResults() { root.querySelectorAll('[data-fr="add"]').forEach(function (b) { b.onclick = function () { if(state.busy)return; if (state.team.length >= 6) { state.status = '最多上阵6只宝可梦'; return buildRoot(); } var bid = Number(b.getAttribute('data-id')); var berr = addError(bid); if (berr) { state.addMsg = berr; state.result = null; buildRoot(); return; } state.addMsg = ''; state.team.push({ id: bid, level: 100, rank: 5, shiny: shinyPct({ id: bid }) > 0, tasteLike: state.gTasteLike || '', tasteHate: state.gTasteHate || '', supportPct: 0, supportShinyPct: 10 }); state.result = null; state.status = ''; state.q = ''; buildRoot(); }; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; }); } function stop() { state.gen = (state.gen || 0) + 1; var fid = state.reqId; state.reqId = null; if (fid != null && window.__pcltSim) { try { window.__pcltSim.cancel(fid); } catch (e) { } } state.busy = false; state.status = '已停止'; buildRoot(); } function run() { if (state.busy) { stop(); return; } if (isRaidBusy()) return; var err = teamError(), ti = targetInfo(); if (!ti) { state.status = '请选择地区、目标和难度'; state.result = null; buildRoot(); return; } if (err) { state.status = err; state.result = null; buildRoot(); return; } var freeRunGen = (state.gen || 0) + 1; state.gen = freeRunGen; state.busy = true; state.reqId = null; state.result = null; state.status = '准备中…请耐心等待。'; buildRoot();  var runs = Math.max(100, Math.min(1000, Math.round(Number(state.runs) || 100))); state.runs = runs; var specs = state.team.map(function (d, i) { var borrowed = Number(d.supportPct) > 0; return { id: Number(d.id), level: Number(d.level) || 100, rank: Number(d.rank) || 0, shiny: borrowed ? false : !!d.shiny, uid: 'free:' + i + ':' + d.id, taste: monTaste(d), statMult: borrowed ? (1 + Number(d.supportPct) / 100) * (d.shiny ? (1 + supportShinyPct(d) / 100) : 1) : 0, free: true }; }); var args = { uids: [], teamSpecs: specs, runs: runs, virtual: true, freeTeam: true, zoneId: ti.zoneId, tier: ti.tier, keys: ti.keys, foeId: ti.foeId }; var parMax = Math.max(1, Math.min(200, Number(window.__pcltParallel && window.__pcltParallel.get()) || 1)); var parN = Math.min(parMax, runs); var p; if (parN > 1) { var fdone = [], fwins = [], fids = [], fjobs = [], fstart = Date.now(), fbase = Math.floor(runs / parN), frem = runs % parN; for (var fi = 0; fi < parN; fi++) { fdone[fi] = 0; fwins[fi] = 0; var fargs = Object.assign({}, args, { runs: fbase + (fi < frem ? 1 : 0) }); (function (ix) { var jp = window.__pcltSim.request('simulate', fargs, { onProgress: function (m) { if (!state.busy || state.gen !== freeRunGen || !m || m.done == null) return; fdone[ix] = m.done; fwins[ix] = m.wins || 0; var dl = 0, wl = 0; for (var z = 0; z < fdone.length; z++) { dl += fdone[z]; wl += fwins[z]; } state.status = '并行模拟中… 已完成 ' + dl + '/' + runs + ' 次（累计胜 ' + wl + '，负 ' + Math.max(0, dl - wl) + '）'; var el = root.querySelector('[data-fr="status"]'); if (el) el.textContent = state.status; } }); fjobs.push(jp); fids.push(jp.requestId); })(fi); } p = Promise.all(fjobs).then(function (rs) { var att = 0, wins = 0, steps = 0, turnTotal = 0, turnBattles = 0, survTotal = 0, survBattles = 0, complete = true, err = null, topMap = {}; rs.forEach(function (r) { att += Number(r.attempts) || 0; wins += Number(r.wins) || 0; steps += Number(r.steps) || 0; turnTotal += Number(r && r.turnTotal) || 0; turnBattles += Number(r && r.turnBattles) || 0; survTotal += Number(r && r.survTotal) || 0; survBattles += Number(r && r.survBattles) || 0; if (r && Array.isArray(r.topDmg)) r.topDmg.forEach(function (x) { if (!x) return; var u = String(x.uid || ''); if (!u) return; var t = topMap[u]; if (!t) t = topMap[u] = { uid: u, id: Number(x.id) || 0, shiny: !!x.shiny, count: 0, damage: 0 }; if (!t.id && x.id) t.id = Number(x.id); t.count += Number(x.count) || 0; t.damage += Number(x.damage) || 0; }); if (r && r.error && !err) err = r.error; if (!r || r.error || r.complete === false) complete = false; }); var wall = Date.now() - fstart; var topDmg = Object.keys(topMap).map(function (k) { return topMap[k]; }); return { error: err || undefined, attempts: att, wins: wins, winRate: att ? wins / att : 0, steps: steps, wallMs: wall, avgMs: att ? Math.round(wall / att) : 0, runs: runs, complete: complete && att >= runs, turnTotal: turnTotal, turnBattles: turnBattles, avgTurns: turnBattles ? Math.round(turnTotal / turnBattles * 10) / 10 : 0, survTotal: survTotal, survBattles: survBattles, avgSurv: survBattles ? Math.round(survTotal / survBattles * 10) / 10 : 0, topDmg: topDmg }; }); p.requestId = fids; p.catch(function () { fids.forEach(function (id) { try { window.__pcltSim.cancel(id); } catch (e) { } }); }); } else { p = window.__pcltSim.request('simulate', args, { onProgress: function (m) { if (!state.busy || state.gen !== freeRunGen || !m || m.done == null) return; state.status = '模拟中… 第 ' + m.done + '/' + (m.total || runs) + ' 次' + (m.wins != null ? '（累计胜 ' + m.wins + '，负 ' + Math.max(0, m.done - m.wins) + '）' : ''); var el = root.querySelector('[data-fr="status"]'); if (el) el.textContent = state.status; } }); } state.reqId = p.requestId; p.then(function (res) { if (state.gen !== freeRunGen) return; state.busy = false; state.reqId = null; if (!res || res.error || Number(res.attempts) !== runs || res.complete === false) { state.result = null; state.status = '模拟失败：' + ((res && res.error) || ('模拟未满 ' + runs + ' 次（实际 ' + (Number(res && res.attempts) || 0) + ' 次）')); buildRoot(); return; } state.result = res; var rate = res.attempts ? Math.round(res.wins / res.attempts * 1000) / 10 : 0; state.status = '模拟完成：胜率 ' + rate + '%（胜 ' + res.wins + ' / ' + res.attempts + ' 次）'; buildRoot(); }).catch(function (e) { if (state.gen !== freeRunGen) return; state.busy = false; state.reqId = null; if (e && e.message === '已停止') { state.status = '已停止'; } else { state.status = '模拟失败：' + String((e && e.message) || e); state.result = null; } buildRoot(); }); } function bindRootOnce() { if (!root || root.__pcWxBound) return; root.__pcWxBound = true; try { if (!document.getElementById('pclt-free-tip-css')) { var st = document.createElement('style'); st.id = 'pclt-free-tip-css'; st.textContent = '#pcra-tip{display:none;position:fixed;z-index:2147483647;width:310px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:9px 11px;border-radius:8px;background:rgba(15,20,30,.98);border:1px solid rgba(127,169,232,.55);box-shadow:0 10px 26px rgba(0,0,0,.55);color:#c9d3e2;font:11px/1.55 system-ui,"Microsoft YaHei",sans-serif;white-space:normal;pointer-events:none}#pcra-tip .tip-h{margin-bottom:4px;color:#9fd0ff;font-weight:700;font-size:12px}#pcra-tip .tip-sub{padding:3px 0 2px;color:#9fb2cf;white-space:pre-wrap}'; document.head.appendChild(st); } } catch (e) { } function show(el) { if (el && window.__pcRaid && window.__pcRaid.showTip) window.__pcRaid.showTip(el); } function hide() { if (window.__pcRaid && window.__pcRaid.hideTip) window.__pcRaid.hideTip(); } root.addEventListener('mouseover', function (e) { var h = e.target && e.target.closest ? e.target.closest('.rb-wx') : null; if (h) show(h); }); root.addEventListener('mouseout', function (e) { if (e.target && e.target.closest && e.target.closest('.rb-wx')) hide(); }); root.addEventListener('focusin', function (e) { var h = e.target && e.target.closest ? e.target.closest('.rb-wx') : null; if (h) show(h); }); root.addEventListener('focusout', function (e) { if (e.target && e.target.closest && e.target.closest('.rb-wx')) hide(); }); root.addEventListener('pointerup', function (e) { var h = e.target && e.target.closest ? e.target.closest('.rb-wx') : null; if (h) show(h); }); }
function render() { if (!host) return; if (!root || root.parentNode !== host) { root = document.createElement('div'); root.className = 'pc-free-root'; host.appendChild(root); bindRootOnce(); } buildRoot(); } window.__pcFree = { canRun: function () { return !state.busy && !teamError(); }, toggleRun: function () { run(); }, runs: function () { return Math.max(100, Math.min(1000, Math.round(Number(state.runs) || 100))); }, setRuns: function (v) { state.runs = Math.max(100, Math.min(1000, Math.round(Number(v) || 100))); }, syncRaidBusy: function () { if (!root || state.busy) return; var btn = root.querySelector('[data-fr="run"]'); if (!btn) return; var lock = isRaidBusy() || !!teamError(); if (btn.disabled !== lock) btn.disabled = lock; btn.style.opacity = lock ? '.5' : ''; }, busy: function () { return !!state.busy; }, targetState: function () { return { region: state.region, boss: state.boss, diff: state.diff }; }, setTarget: function (region, boss, diff) { if (state.busy) return false; region = region == null ? '' : String(region); boss = boss == null ? '' : String(boss); diff = diff == null ? '' : String(diff); if (String(state.region) === region && String(state.boss) === boss && String(state.diff) === diff) return false; state.region = region; state.boss = boss; state.diff = diff; state.result = null; state.status = ''; state.addMsg = ''; if (root) buildRoot(); return true; }, show: function (h) { var fresh = !root || root.parentNode !== h; host = h; host.style.overflowY = 'visible'; host.style.overflowX = 'hidden'; host.style.flex = '0 0 auto'; host.style.minHeight = '0'; host.style.paddingBottom = '5px'; if (fresh) render(); }, hide: function () { } }; })(); (function () { 'use strict'; if (!window.__pcltWorkerSrc) return;
var sourcePromise = null;
var IDLE_KEEP_MS = 20000;
try { if (window.__pcltParallel && window.__pcltParallel.isPhone && window.__pcltParallel.isPhone()) IDLE_KEEP_MS = 8000; } catch (e) { }
var S = { slots: [], queue: [], seq: 1, saveKey: 'gachamon-save-v1', idleTimer: null };
function maxCount() { try { var mc = Math.max(1, Math.min(200, Number(window.__pcltParallel && window.__pcltParallel.get()) || 1)); try { var mua = String(navigator.userAgent || ''); if (/iPhone|iPad|iPod/i.test(mua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) mc = Math.min(mc, 4); } catch (e) { } return mc; } catch (e) { return 1; } }
function source() { if (sourcePromise) return sourcePromise; sourcePromise = (async function () { try { var list = [].slice.call(document.scripts || []).map(function (s) { return s.src; }).filter(function (u) { return u && /\/bundle\/app\.[0-9a-z]+\.js(?:\?|#|$)/.test(u); }); if (list.length) return fetch(list[list.length - 1], { cache: 'no-store' }).then(function (r) { return r.text(); }); } catch (e) { } var t = await (await fetch(location.origin + '/boot.js', { cache: 'no-store' })).text(); var m = t.match(/app\.[0-9a-z]{6,}\.js/); if (!m) throw new Error('找不到游戏 bundle'); return (await fetch(location.origin + '/bundle/' + m[0], { cache: 'no-store' })).text(); })(); sourcePromise.catch(function () { sourcePromise = null; }); return sourcePromise; }
function cancelIdleTrim() { if (S.idleTimer) { clearTimeout(S.idleTimer); S.idleTimer = null; } }
function hasActive() { return S.slots.some(function (s) { return !!s.busy || !!s.starting; }); }
function scheduleIdleTrim() { cancelIdleTrim(); S.idleTimer = setTimeout(function () { S.idleTimer = null; if (S.queue.length || hasActive()) return; trim(1); }, IDLE_KEEP_MS); }
function makeSlot() { var slot = { w: null, ready: false, starting: false, busy: null, save: null }; S.slots.push(slot); return slot; }
function dropSlot(slot, err) { var i = S.slots.indexOf(slot); if (i >= 0) S.slots.splice(i, 1); try { if (slot.w) { slot.w.onmessage = null; slot.w.onerror = null; slot.w.onmessageerror = null; slot.w.terminate(); } } catch (e) { } if (slot.busy) { var t = slot.busy; slot.busy = null; try { t.reject(err || new Error('模拟引擎已停止')); } catch (e) { } } pump(); }
function postTask(slot, req, save) { var payload = { type: 'task', id: req.id, name: req.name, args: req.args || {} }; if (slot.save !== save) { payload.save = save; slot.save = save; } slot.w.postMessage(payload); }
var pcltBridge = { ifr: null, win: null, ready: null, readyPromise: null, map: {}, seq: 0, listener: false };
function pcltBridgeListener() {
if (pcltBridge.listener) return;
pcltBridge.listener = true;
window.addEventListener('message', function (ev) {
var d = ev && ev.data;
if (!d || d.__pcltWorkerBridge !== 'evt') return;
if (pcltBridge.win && ev.source && ev.source !== pcltBridge.win) return;
if (d.kind === 'iframe-ready') { try { if (window.__pcltWkFrameProbe) window.__pcltWkFrameProbe(); } catch (e) { } if (pcltBridge.ready) pcltBridge.ready(); return; }
var item = pcltBridge.map[d.wid];
if (!item) return;
if (d.kind === 'created') { item.created = true; item.resolve(item.shim); return; }
if (d.kind === 'message') { if (item.shim.onmessage) { try { item.shim.onmessage({ data: d.data }); } catch (e) { } } return; }
if (d.kind === 'error' || d.kind === 'messageerror') {
if (!item.created) { delete pcltBridge.map[d.wid]; try { item.shim._dead = true; item.reject(new Error(d.message || '模拟引擎启动失败')); } catch (e) { } return; }
if (item.shim.onerror) { try { item.shim.onerror({ message: d.message || '模拟引擎异常退出' }); } catch (e) { } }
}
});
}
function pcltBridgeCode() {
return "(function(){var ws={};function send(m){try{parent.postMessage(m,'*')}catch(e){}}window.addEventListener('message',function(ev){var d=ev.data;if(!d||d.__pcltWorkerBridge!=='ctl')return;if(d.op==='create'){try{var w=new Worker(URL.createObjectURL(new Blob([d.src],{type:'text/javascript'})));ws[d.wid]=w;w.onmessage=function(e){send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'message',data:e.data});};w.onerror=function(e){send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'error',message:(e&&e.message)||'worker error'});};w.onmessageerror=function(e){send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'messageerror',message:'messageerror'});};send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'created'});}catch(err){send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'error',message:String(err&&err.message||err)});}}else if(d.op==='post'){var w=ws[d.wid];if(w){try{w.postMessage(d.data);}catch(err){send({__pcltWorkerBridge:'evt',wid:d.wid,kind:'error',message:String(err&&err.message||err)});}}}else if(d.op==='terminate'){var w=ws[d.wid];if(w){try{w.terminate();}catch(e){}delete ws[d.wid];}}});send({__pcltWorkerBridge:'evt',kind:'iframe-ready'});})();";
}
function getPcltBridge() {
pcltBridgeListener();
if (pcltBridge.readyPromise) return pcltBridge.readyPromise;
pcltBridge.readyPromise = new Promise(function (resolve, reject) {
var ifr = document.createElement('iframe');
ifr.style.cssText = 'display:none;width:0;height:0;border:0;position:absolute;left:-9999px;top:-9999px';
ifr.setAttribute('aria-hidden', 'true');
var done = false, wrote = false, timer = null;
function fail(err) {
if (done) return;
done = true;
if (timer) clearTimeout(timer);
try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (e) { }
if (pcltBridge.ifr === ifr) { pcltBridge.ifr = null; pcltBridge.win = null; pcltBridge.ready = null; }
reject(err);
}
timer = setTimeout(function () { fail(new Error('模拟桥接页面超时')); }, 8000);
pcltBridge.ifr = ifr;
pcltBridge.ready = function () {
if (done) return;
done = true;
if (timer) clearTimeout(timer);
resolve();
};
ifr.onload = function () {
if (wrote || done) return;
wrote = true;
try {
pcltBridge.win = ifr.contentWindow || pcltBridge.win;
var doc = ifr.contentDocument;
if (!doc) throw new Error('无法访问模拟桥接页面');
doc.open();
doc.write('<!doctype html><meta charset="utf-8"><scr' + 'ipt>' + pcltBridgeCode() + '</scr' + 'ipt>');
doc.close();
} catch (e) { fail(e); }
};
ifr.onerror = function () { fail(new Error('模拟桥接页面加载失败')); };
try { ifr.src = '/boot.js'; document.documentElement.appendChild(ifr); pcltBridge.win = ifr.contentWindow || pcltBridge.win; } catch (e) { fail(e); }
});
pcltBridge.readyPromise.catch(function () {
pcltBridge.readyPromise = null;
try { if (pcltBridge.ifr && pcltBridge.ifr.parentNode) pcltBridge.ifr.parentNode.removeChild(pcltBridge.ifr); } catch (e) { }
pcltBridge.ifr = null; pcltBridge.win = null; pcltBridge.ready = null;
});
return pcltBridge.readyPromise;
}
function createBridgeWorker(src) {
return getPcltBridge().then(function () {
return new Promise(function (resolve, reject) {
var wid = ++pcltBridge.seq;
var shim = {
onmessage: null, onerror: null, onmessageerror: null, __pcltBridge: true, _dead: false,
postMessage: function (data) {
if (shim._dead) return;
try { pcltBridge.win.postMessage({ __pcltWorkerBridge: 'ctl', op: 'post', wid: wid, data: data }, '*'); } catch (e) { }
},
terminate: function () {
if (shim._dead) return;
shim._dead = true;
delete pcltBridge.map[wid];
try { if (pcltBridge.win) pcltBridge.win.postMessage({ __pcltWorkerBridge: 'ctl', op: 'terminate', wid: wid }, '*'); } catch (e) { }
}
};
var item = { shim: shim, created: false, resolve: resolve, reject: reject };
pcltBridge.map[wid] = item;
var ct = setTimeout(function () {
if (!item.created && pcltBridge.map[wid] === item) {
delete pcltBridge.map[wid];
shim._dead = true;
reject(new Error('模拟引擎启动超时'));
}
}, 15000);
var oldResolve = item.resolve;
item.resolve = function (v) { clearTimeout(ct); oldResolve(v); };
try { pcltBridge.win.postMessage({ __pcltWorkerBridge: 'ctl', op: 'create', wid: wid, src: src }, '*'); }
catch (e) { clearTimeout(ct); delete pcltBridge.map[wid]; shim._dead = true; reject(e); }
});
});
}
/* 探一次无 CSP 帧里能不能建 blob Worker：桥接帧是 document.write 出来的、不带站点 CSP，
   所以直连被拦时这条路往往还活着，必须单独探，不能只报直连结果 */
try {
  window.__pcltWkFrameProbe = function () {
    try {
      if (pcltBridge.win && pcltBridge.win.document) {
        var fw = pcltBridge.win;
        try { var pv = window.__pcltWkFrame; if (!pv || (pv.st !== 'ok' && pv.st !== 'busy')) window.__pcltWkFrame = { st: 'busy', at: Date.now() }; } catch (e) { }
        fw.eval("(function(){var done=false,t=0;function P(st,m){if(done)return;done=true;try{parent.postMessage({__pcltWkProbe:st,msg:m||''},'*')}catch(e){}try{clearTimeout(t)}catch(e){}}try{var u=URL.createObjectURL(new Blob(['self.postMessage(1);'],{type:'text/javascript'}));var w=new Worker(u);w.onmessage=function(){P('ok');try{w.terminate();URL.revokeObjectURL(u)}catch(e){}};w.onerror=function(ev){P('blocked',String((ev&&(ev.message||ev.type))||'').slice(0,40));try{w.terminate()}catch(e){}};t=setTimeout(function(){P('timeout');try{w.terminate()}catch(e){}},2500)}catch(e){P('throw',String((e&&e.message)||e).slice(0,40))}})();");
        return;
      }
      try { window.__pcltWkFrame = { st: 'no-frame', at: Date.now() }; } catch (e) { }
    } catch (e0) {
      try { window.__pcltWkFrame = { st: 'eval-fail', msg: String((e0 && e0.message) || e0).slice(0, 40), at: Date.now() }; } catch (e) { }
    }
  };
} catch (e) { }
/* 启动后补探一次：只在桥接帧已经存在时才动，不为了探测去建帧（移动端不想多一个隐藏 iframe 和一次 /boot.js） */
try { setTimeout(function () { try { if (pcltBridge.win && pcltBridge.win.document && window.__pcltWkFrameProbe) window.__pcltWkFrameProbe(); } catch (e) { } }, 8000); } catch (e) { }
function startPcltWorker(src) {
function rec(p, m, st) { try { window.__pcltWorkerReal = { path: p, msg: String(m || '').slice(0, 40), st: st || 'created', at: Date.now() }; } catch (e) { } }
return createBridgeWorker(src).then(function (w) { rec('帧内桥接', '', 'created'); try { w.__pcltWkPath = '帧内桥接'; } catch (e) { } return w; }, function (err) {
var em = String((err && err.message) || err || '');
try {
var w2 = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
rec('直连blob', '桥接失败:' + em, 'created');
try { w2.__pcltWkPath = '直连blob'; } catch (e) { }
return w2;
} catch (e2) { rec('都不通', em + ' / ' + String((e2 && e2.message) || e2), 'dead'); throw err; }
});
}
function startSlot(slot) {
slot.starting = true;
return source().then(function (src) {
return startPcltWorker(window.__pcltWorkerSrc).then(function (w) {
slot.w = w;
return new Promise(function (resolve, reject) {
w.onmessage = function (ev) {
var m = ev.data || {};
if (m.type === 'ready' || m.id === 0) { if (m.ok === false) { slot.starting = false; try { if (w.__pcltWkPath) { window.__pcltWorkerReal = { path: w.__pcltWkPath, msg: m.error || '引擎启动失败', st: 'dead', at: Date.now() }; } } catch (x) { } reject(new Error(m.error || '引擎启动失败')); return; } slot.ready = true; try { window.__pcltWorkerReal = { path: w.__pcltWkPath || '未知', msg: '', st: 'ready', at: Date.now(), sandbox: m.sandbox === true ? 'ok' : (m.sandbox === false ? 'bad' : '') }; } catch (x) { } slot.starting = false; resolve(); pump(); return; }
var task = slot.busy;
if (!task || m.id !== task.id) return;
if (m.type === 'progress') { if (task.onProgress) { try { task.onProgress(m); } catch (e) { } } return; }
slot.busy = null;
if (m.ok) task.resolve(m.result == null ? m : m.result); else task.reject(new Error(m.error || '模拟失败'));
pump();
};
var workerFailed = function (e) {
try { if (w.__pcltWkPath) { window.__pcltWorkerReal = { path: w.__pcltWkPath, msg: String((e && e.message) || '').slice(0, 40), st: slot.ready ? 'died' : 'dead', at: Date.now() }; } } catch (x0) { }
var err = new Error((slot.ready ? '模拟引擎异常退出' : '引擎启动失败') + (e && e.message ? '：' + e.message : ''));
if (slot.starting) { try { reject(err); } catch (x) { } }
if (slot.busy) { var failedTask = slot.busy; slot.busy = null; try { failedTask.reject(err); } catch (x) { } }
try { w.terminate(); } catch (x) { }
dropSlot(slot, err);
};
w.onerror = workerFailed;
w.onmessageerror = workerFailed;
var save = localStorage.getItem(S.saveKey) || '';
slot.save = save;
w.postMessage({ type: 'init', id: 0, src: src, save: save, seed: (typeof window.__pcltDaySeed === 'function' ? window.__pcltDaySeed() : null) });
});
});
}).catch(function (err) {
slot.starting = false;
dropSlot(slot, err);
throw err;
});
}
function trim(limit) { var max = limit == null ? maxCount() : Math.max(0, Number(limit) || 0); while (S.slots.length > max) { var idle = S.slots.filter(function (s) { return !s.busy && !s.starting; }).pop(); if (!idle) break; var i = S.slots.indexOf(idle); S.slots.splice(i, 1); try { idle.w && idle.w.terminate(); } catch (e) { } } }
function pump() {
trim();
var max = maxCount();
cancelIdleTrim();
var curSave = null;
while (S.queue.length) {
var active = S.slots.filter(function (s) { return !!s.busy || !!s.starting; }).length;
if (active >= max) break;
var slot = S.slots.find(function (s) { return s.ready && !s.busy; });
if (slot) {
var req = S.queue.shift();
slot.busy = req;
try { if (curSave === null) curSave = localStorage.getItem(S.saveKey) || ''; postTask(slot, req, curSave); } catch (e) { slot.busy = null; req.reject(e); dropSlot(slot, e); }
continue;
}
if (S.slots.length >= max) break;
var starting = S.slots.filter(function (s) { return !!s.starting; }).length;
if (starting >= S.queue.length) break;
var ns = makeSlot();
startSlot(ns).catch(function () { });
}
if (!S.queue.length && !hasActive()) scheduleIdleTrim();
}
function request(name, args, opts) { var id = S.seq++; var req = { id: id, name: name, args: args || {}, onProgress: opts && opts.onProgress, resolve: null, reject: null }; var p = new Promise(function (resolve, reject) { req.resolve = resolve; req.reject = reject; }); p.requestId = id; S.queue.push(req); cancelIdleTrim(); pump(); return p; }
function cancel(id) { if (Array.isArray(id)) { id.__cancelled = true; var n = 0; id.forEach(function (x) { if (cancel(x)) n++; }); return n > 0; } for (var i = 0; i < S.queue.length; i++) if (S.queue[i].id === id) { try { S.queue.splice(i, 1)[0].reject(new Error('已停止')); } catch (e) { } return true; } var slot = S.slots.find(function (s) { return s.busy && s.busy.id === id; }); if (slot) { var t = slot.busy; slot.busy = null; try { t.reject(new Error('已停止')); } catch (e) { } dropSlot(slot); return true; } return false; }
function ensure() { var max = maxCount(); if (!S.slots.some(function (s) { return s.ready; })) { var s = makeSlot(); return startSlot(s).then(function () { return s.w; }); } var a = S.slots.find(function (s) { return s.ready; }); return Promise.resolve(a.w); }
window.__pcltSim = { request: request, cancel: cancel, ensure: ensure, isBusy: function () { return S.queue.length > 0 || S.slots.some(function (s) { return !!s.busy || !!s.starting; }); }, setMax: function () { trim(); pump(); }, trimTo: function (limit) { trim(limit); } };
})();
(function () { 'use strict'; var sim = window.__pcltSim; if (!sim || sim.__candyV5) return; var raw = sim.request.bind(sim); function maxW() { try { return Math.max(1, Math.min(200, Number(window.__pcltParallel && window.__pcltParallel.get()) || 1)); } catch (e) { return 1; } } function withArgs(args, extra) { return Object.assign({}, args, extra); } function progress(opts, label) { if (opts && opts.onProgress) { try { opts.onProgress({ label: label }); } catch (e) { } } } function cancelIds(ids) { ids.forEach(function (id) { try { sim.cancel(id); } catch (e) { } }); } function addEval(map, c) { var key = c.uids.join('|'); if (!map[key]) map[key] = { uids: c.uids, floors: [], source: c.source, idx: c.idx, team: c.team }; map[key].floors.push(Number(c.floors) || 0); if (!map[key].team && c.team) map[key].team = c.team; } sim.request = function (name, args, opts) { if (name !== 'candy') return raw(name, args, opts); var n = maxW(), ids = [], candyT0 = Date.now(); progress(opts, n > 1 ? '准备糖果候选…总流程约1-2分钟。' : '初筛候选中（每支2次）…'); var catP = raw('candy', withArgs(args, { _catalogOnly: true }), {}); ids.push(catP.requestId); var out = catP.then(function (cat) { if (!cat || !cat._candyCatalog || !cat._candyCatalog.length) return { error: (cat && cat.error) || '没有糖果候选' }; var catalog = cat._candyCatalog; var firstTasks = [], done = 0, total = catalog.length * 2; catalog.forEach(function (c, ci) { [1, 2].forEach(function (sd) { firstTasks.push({ uids: c.uids, seed: sd, source: c.source, idx: ci }); }); }); var q = firstTasks.slice(), map = {}; function next() { if (!q.length) return Promise.resolve(); var t = q.shift(); var p = raw('candy', withArgs(args, { shards: 1, shard: 0, seed: t.seed, seeds: [t.seed], finalists: [t.uids], _evalIndex: t.idx, _evalSource: t.source }), {}); ids.push(p.requestId); return p.then(function (r) { if (r && r._candidates && r._candidates.length) { var c = r._candidates[0]; c.team = c.team || (r.team || null); addEval(map, c); } else if (r && r.error) throw new Error(r.error); done++; progress(opts, '并行初筛中… 已完成 ' + done + '/' + total + ' 次'); }).then(next); } var lanes = []; for (var w = 0; w < Math.min(n, firstTasks.length); w++) lanes.push(next()); return Promise.all(lanes).then(function () { var list = Object.keys(map).map(function (k) { return map[k]; }); list.forEach(function (g) { g.avg = g.floors.reduce(function (a, b) { return a + b; }, 0) / g.floors.length; }); list.sort(function (a, b) { return b.avg - a.avg || a.idx - b.idx; }); if (!list.length) return { error: '糖果工厂模拟没有返回结果' }; var finalists = list.slice(0, Math.min(3, list.length)); var tasks = [], finalMap = {}; finalists.forEach(function (f) { finalMap[f.uids.join('|')] = { uids: f.uids, floors: f.floors.slice(), source: f.source, idx: f.idx, team: f.team }; for (var seedNo = 3; seedNo <= 8; seedNo++) tasks.push({ f: f, seed: seedNo }); }); var q2 = tasks.slice(), done2 = 0, total2 = tasks.length; progress(opts, '初筛完成：前' + finalists.length + '支各补测6次（合计8次）…'); function next2() { if (!q2.length) return Promise.resolve(); var t = q2.shift(); var p = raw('candy', withArgs(args, { shards: 1, shard: 0, seed: t.seed, seeds: [t.seed], finalists: [t.f.uids], _evalIndex: t.f.idx, _evalSource: t.f.source }), {}); ids.push(p.requestId); return p.then(function (r) { if (r && r._candidates && r._candidates.length) { var c = r._candidates[0]; c.team = c.team || (r.team || null); addEval(finalMap, c); } else if (r && r.error) throw new Error(r.error); done2++; progress(opts, '并行复测中… 已完成 ' + done2 + '/' + total2 + ' 次'); }).then(next2); } var lanes2 = []; for (var w2 = 0; w2 < Math.min(n, tasks.length); w2++) lanes2.push(next2()); return Promise.all(lanes2).then(function () { var ranked = finalists.map(function (f) { return finalMap[f.uids.join('|')]; }); ranked.forEach(function (f) { f.avg = f.floors.reduce(function (a, b) { return a + b; }, 0) / f.floors.length; }); ranked.sort(function (a, b) { return b.avg - a.avg || a.idx - b.idx; }); var best = ranked[0]; if (!best) return { error: '糖果工厂复测没有返回结果' }; var cur = null; list.forEach(function (f) { if (f.source === 'current') cur = Math.round(f.avg * 10) / 10; }); return { mode: 'quick', floors: Math.round(best.avg * 10) / 10, minFloor: Math.min.apply(null, best.floors), maxFloor: Math.max.apply(null, best.floors), runs: best.floors.length, screenRuns: 2, tested: list.length, finalists: ranked.length, currentFloor: cur, team: best.team || null, wallMs: Date.now() - candyT0 }; }); }); }); out.requestId = ids; out.catch(function () { cancelIds(ids); }); return out; }; sim.__candyV5 = true; })(); (function(){ if(window.__pcltUnderRequest) return; window.__pcltUnderRequest=function(args,onProgress){ var sim=window.__pcltSim, n=Math.min(16,window.__pcltParallel?window.__pcltParallel.get():1), underT0=Date.now(); var rawUnderProgress=onProgress, lastUnderProgress=''; function emitUnderProgress(msg){ var label=msg&&msg.label; if(!label||label===lastUnderProgress) return; lastUnderProgress=label; if(rawUnderProgress){ try{ rawUnderProgress({label:label}); }catch(e){ } } } try { var ua=String(navigator.userAgent||''); var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); if(ios) n=Math.min(n,4); else if(!/Android/i.test(ua) && window.__pcltParallel && window.__pcltParallel.isPhone && window.__pcltParallel.isPhone()) n=Math.min(n,4); if(n<8 && sim && typeof sim.trimTo==='function') sim.trimTo(n); } catch(e) { } if(n<=1){var singleP=sim.request('under',args,{onProgress:onProgress});return singleP.then(function(r){if(r&&!r.error)r.wallMs=Date.now()-underT0;return r;});} var ids=[], soloRows=null, staticPlan=null, outline=function(m,prefix){if(onProgress&&m&&m.label)emitUnderProgress({label:prefix+m.label});}; if(onProgress)emitUnderProgress({label:'并行准备单只宝可梦初筛…'}); var sp=sim.request('under',Object.assign({},args,{_soloPlanOnly:true}),{}); ids.push(sp.requestId); var pre=sp.then(function(spl){ if(ids.__cancelled)throw new Error('已停止'); if(!spl||spl.error)return {error:(spl&&spl.error)||'单只初筛准备失败'}; staticPlan=spl._staticPlan||null; var mons=spl._soloPlan||[]; if(!mons.length)return {error:'找不到候选宝可梦'}; var sh=Math.min(n,mons.length),chs=[]; for(var i=0;i<sh;i++)chs.push([]); for(var j=0;j<mons.length;j++)chs[j%sh].push(mons[j]); var sd=0; var sj=chs.map(function(ch,i){var p=sim.request('under',Object.assign({},args,{_soloEval:ch,_staticPlan:staticPlan}),{});ids.push(p.requestId);return p.then(function(r){sd++;if(onProgress)emitUnderProgress({label:'并行单只初筛… '+sd+'/'+sh+'组'});return r;});}); return Promise.all(sj).then(function(rs){var sm={},er=null;rs.forEach(function(r){if(r&&r.error)er=r.error;if(r&&r._soloRows)r._soloRows.forEach(function(x){sm[x.uid]=x;});});if(!Object.keys(sm).length)return {error:er||'单只初筛失败'};return {map:sm};});}); var scan=pre.then(function(sr){ if(ids.__cancelled)throw new Error('已停止'); if(!sr||sr.error)return sr; soloRows=sr.map; if(onProgress)emitUnderProgress({label:'单只初筛完成，并行准备候选队伍…'}); var p=sim.request('under',Object.assign({},args,{_scanOnly:true,_soloResults:sr.map,_staticPlan:staticPlan}),{onProgress:function(m){outline(m,'并行准备 · ');}});ids.push(p.requestId);return p; }); var outer=scan.then(function(plan){ if(ids.__cancelled)throw new Error('已停止'); if(!plan||plan.error)return plan; var teams=plan.teams||[]; if(!teams.length)return {error:'没有合法的三人队伍'}; var sh=Math.min(n,teams.length), chunks=[]; for(var i=0;i<sh;i++)chunks.push([]); for(var t=0;t<teams.length;t++)chunks[t%sh].push({uids:teams[t],ord:t}); var screenDone=[], screenProg=0; var sreq=chunks.map(function(ch,i){var p=sim.request('under',Object.assign({},args,{_evalTeams:ch.map(function(x){return x.uids;}),_screenOnly:true,_soloResults:soloRows,_staticPlan:staticPlan}),{onProgress:function(m){ if(m&&m.label){var dm=String(m.label).match(/单种子初筛候选队伍 (\d+)\/(\d+)/); if(dm) screenDone[i]=Number(dm[1])||0; var sdsum=0; for(var sdz=0;sdz<screenDone.length;sdz++) sdsum+=Number(screenDone[sdz])||0; if(onProgress)emitUnderProgress({label:'并行初筛候选队伍… 已完成 '+sdsum+'/'+teams.length+' 支'}); } }});ids.push(p.requestId);return p;}); return Promise.all(sreq).then(function(rs){ if(ids.__cancelled)throw new Error('已停止'); var rows=[],err=null; for(var z=0;z<rs.length;z++){var rr=rs[z];if(!rr||rr.error){if(rr&&rr.error&&!err)err=rr.error;continue;}for(var j=0;j<(rr.rows||[]).length;j++){var r=rr.rows[j];r._ord=chunks[z][j].ord;rows.push(r);}} if(!rows.length)return {error:err||'地下候选初筛失败'}; var metric=function(r){return Number(r.floors)||0;}; rows.sort(function(x,y){var d=metric(y)-metric(x);if(d)return d;d=Number(y.floors||0)-Number(x.floors||0);if(d)return d;d=(Number(y.loot&&y.loot.value)||0)-(Number(x.loot&&x.loot.value)||0);if(d)return d;d=Number(y.borrowed||0)-Number(x.borrowed||0);if(d)return d;return x._ord-y._ord;}); var top=rows.slice(0,3).map(function(r){return r.uids;}); if(onProgress)emitUnderProgress({label:'并行复测全局前'+top.length+'名…'}); var runCount=Math.max(1,Math.min(60,Number(args.avgRuns)||20)); var per=Math.max(1,Math.min(runCount,Math.floor(n/top.length))); var taskSpecs=[]; for(var fi=0;fi<top.length;fi++){var groups=[];for(var gi=0;gi<per;gi++)groups.push([]);for(var si=0;si<runCount;si++)groups[si%per].push(si+2);groups.forEach(function(grp){taskSpecs.push({fi:fi,seeds:grp});});} if(onProgress)emitUnderProgress({label:'并行复测全局前'+top.length+'名 · '+taskSpecs.length+'路分片…'}); var valDone=[], valTotal=runCount*top.length; var vreq=taskSpecs.map(function(task,ti){var p=sim.request('under',Object.assign({},args,{_quickValidate:true,_validationTeam:top[task.fi],_validationSeeds:task.seeds,_staticPlan:staticPlan}),{onProgress:function(m){ if(m&&m.label){var vm=String(m.label).match(/复测种子 (\d+)\/(\d+)/); if(vm) valDone[ti]=Number(vm[1])||0; var vdsum=0; for(var vdz=0;vdz<valDone.length;vdz++) vdsum+=Number(valDone[vdz])||0; if(onProgress)emitUnderProgress({label:'并行复测… 已完成 '+vdsum+'/'+valTotal+' 次（前'+top.length+'名）'}); } }});ids.push(p.requestId);return p;}); return Promise.all(vreq).then(function(vs){ if(ids.__cancelled)throw new Error('已停止'); if(onProgress)emitUnderProgress({label:'并行合并复测种子…'}); var merged=[]; for(var fii=0;fii<top.length;fii++){ var parts=[];for(var ti=0;ti<taskSpecs.length;ti++)if(taskSpecs[ti].fi===fii){if(vs[ti]&&!vs[ti].error)parts.push(vs[ti]);} if(!parts.length)continue; var raw=[];parts.forEach(function(pp){var arr=pp.rawRuns||[];for(var ri=0;ri<arr.length;ri++)raw.push({seed:Number(pp.seeds[ri]),floors:Number(arr[ri].floors)||0,loot:arr[ri].loot});}); raw.sort(function(x,y){return x.seed-y.seed;}); var nr=raw.length; var sumF=0,sumF2=0,sumV=0,sumV2=0,worst=Infinity,bestF=0,worstV=Infinity; var sl={value:0,money:0,shards:0,geodes:[],rareCandy:0,fossils:0,plates:0}; var glen=(raw[0].loot.geodes||[]).length; for(var gz=0;gz<glen;gz++)sl.geodes[gz]=0; for(var rr=0;rr<nr;rr++){var fl=raw[rr].floors,lo=raw[rr].loot;sumF+=fl;sumF2+=fl*fl;var vv=Number(lo.value)||0;sumV+=vv;sumV2+=vv*vv;if(fl<worst)worst=fl;if(fl>bestF)bestF=fl;var wv=Number(lo.value)||0;if(wv<worstV)worstV=wv;sl.value+=vv;sl.money+=Number(lo.money)||0;sl.shards+=Number(lo.shards)||0;sl.rareCandy+=Number(lo.rareCandy)||0;sl.fossils+=Number(lo.fossils)||0;sl.plates+=Number(lo.plates)||0;for(var gz2=0;gz2<glen;gz2++)sl.geodes[gz2]+=Number((lo.geodes||[])[gz2])||0;} var meanF=sumF/nr,meanV=sumV/nr,stdFR=Math.sqrt(Math.max(0,sumF2/nr-meanF*meanF)),stdVR=Math.sqrt(Math.max(0,sumV2/nr-meanV*meanV)); var riskFR=meanF-0.5*stdFR,riskVR=meanV-0.5*stdVR; var avgL={value:Math.round(sl.value/nr*100)/100,money:Math.round(sl.money/nr),shards:Math.round(sl.shards/nr*10)/10,geodes:sl.geodes.map(function(x){return Math.round(x/nr*10)/10;}),rareCandy:Math.round(sl.rareCandy/nr*10)/10,fossils:Math.round(sl.fossils/nr*10)/10,plates:Math.round(sl.plates/nr*10)/10,bonus:parts[0].loot&&parts[0].loot.bonus||0}; var base=Object.assign({},parts[0]); base.avgRuns=nr;base.seeds=raw.map(function(x){return x.seed;});base.floors=Math.round(meanF*10)/10;base.avgFloors=base.floors;base.worst=worst;base.bestFloors=bestF;base.worstValue=Math.round(worstV*100)/100;base.stdFloors=Math.round(stdFR*10)/10;base.stdValue=Math.round(stdVR*100)/100;base.riskFloors=Math.round(riskFR*10)/10;base.riskValue=Math.round(riskVR*100)/100;base.risk=riskFR;base.loot=avgL;base.lootValue=avgL.value;base.riskScore=base.risk;base.ranked=[];base.floorRuns=raw.map(function(x){return x.floors;});base.valueRuns=raw.map(function(x){return x.loot.value;});merged.push(base); } if(!merged.length)return {error:'地下探险模拟失败'}; var pool=merged; pool.sort(function(a,b){var d=Number(b.risk||0)-Number(a.risk||0);if(d)return d;d=Number(b.floors||0)-Number(a.floors||0);if(d)return d;d=Number(b.lootValue||0)-Number(a.lootValue||0);if(d)return d;return Number(b.borrowed||0)-Number(a.borrowed||0);});var underBest=pool[0];if(underBest)underBest.wallMs=Date.now()-underT0;return underBest; }); }); }); outer.requestId=ids; return outer; }; })();   (function(){function syncFreeTab(){var b=document.querySelector('#pclt-mg .m-tab[data-tab="free"]');if(b){if(b.disabled)b.disabled=false;b.style.opacity='';b.style.pointerEvents='';b.title='';}try{if(window.__pcFree&&window.__pcFree.syncRaidBusy)window.__pcFree.syncRaidBusy();}catch(e){}}function syncParallelLock(){var busy=false;try{busy=!!(window.__pcltSim&&typeof window.__pcltSim.isBusy==='function'&&window.__pcltSim.isBusy());}catch(e){}var btns=document.querySelectorAll('#pclt-mg [data-set-parallel-tier]');btns.forEach(function(b){if(b.disabled!==busy)b.disabled=busy;b.style.opacity=busy?'.45':'';b.style.cursor=busy?'default':'';});}function syncPanelLocks(){syncFreeTab();syncParallelLock();}setInterval(syncPanelLocks,500);try{syncPanelLocks();}catch(e){}})();


(function () {
'use strict';
if (window.__pcltSimHub) return;
var mode = 'smart';
var host = null, box = null, topEl = null, freeHost = null, styleEl = null, active = false, topSig = '', obs = null;
var runEl = null, runInput = null, runStart = null, runApply = null, runHelp = null, hubRuns = 100;
var APPLY_TIP = '一键上阵参考评分最高的方法：智能配队下按当前模拟方式的评分规则（默认综合评分；输出优先模式按输出优先评分），从你的BOX及当前可用好友租借宝可梦中选出最高分队伍并上阵；全图鉴对比模式同样会改用你可上阵的最高分队伍。需打开对应BOSS与难度的队伍编辑界面，不一致时不会上阵。自由配队不可用。';
var CSS = [
'#pclt-mg #pclt-mg-raid #pcra #pcu-top{padding:8px 10px 0;box-sizing:border-box}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 7px}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-field{min-width:0}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-field.pcu-full{grid-column:1/-1}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-field>label{display:block;margin:0 1px 2px;color:#93aec8;font-size:10.5px;line-height:1.5;font-weight:700;letter-spacing:0;white-space:nowrap}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-field .sp-sel{width:100%}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .rb-boss{margin:6px 0 0!important}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-modebar{display:flex;align-items:center;gap:7px;margin:7px 0 0}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-modebar>label{flex:0 0 auto;color:#a9c9e7;font-size:11px;line-height:1.4;font-weight:800;letter-spacing:.2px;padding:4px 7px;border:1px solid #3b658f;border-radius:6px;background:linear-gradient(180deg,#183451,#10253b);white-space:nowrap;box-sizing:border-box}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg{display:flex;flex:1 1 auto;gap:6px;min-width:0;padding:3px;border:1px solid #244563;border-radius:9px;background:#0b1b2e;box-sizing:border-box}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button{display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:0;height:34px;margin:0;padding:0 8px;border:1px solid #426d96;border-radius:7px;background:linear-gradient(180deg,#1c3c5c,#132d48);color:#c6e0f7;box-sizing:border-box;font:800 12.5px/1 system-ui,"Microsoft YaHei",sans-serif;cursor:pointer;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button.on{background:linear-gradient(180deg,#56a8ff,#2b77e6);border-color:#9dd8ff;color:#fff;box-shadow:0 0 0 1px rgba(125,199,255,.35),0 3px 12px rgba(36,120,235,.55),inset 0 1px 0 rgba(255,255,255,.35)}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button.on::before{content:\'✓\';margin-right:3px;font-size:11px;font-weight:900}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button:disabled{opacity:.55;cursor:default}',
'#pclt-mg #pclt-mg-raid #pcra.embed #pcu-top+.body{padding-top:7px}',
'#pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl{display:flex!important;flex-direction:column;gap:5px;grid-template-columns:none!important;margin:0 0 6px!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;position:static!important}',
'#pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl .sp-row{display:block!important;width:100%;min-width:0;margin:0!important}',
'#pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl .sp-runrow{display:flex!important;align-items:center;gap:6px;width:100%;min-height:26px;margin:0!important;flex-wrap:nowrap}',
'#pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl .sp-runrow label{flex:0 0 56px;width:auto;margin:0!important;color:#93aec8!important;font-size:10.5px!important;line-height:1.5!important;font-weight:700!important}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free{display:none;box-sizing:border-box;padding:8px 10px 5px!important;flex:0 0 auto!important;min-height:0!important;overflow:visible!important}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free .pcfree-target{display:none!important}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free .pcfree{margin:0!important;padding:0!important}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free .pcfree-searchcard{margin-top:0!important}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free .pcu-free-run-slot{min-width:0}',
'#pclt-mg #pclt-mg-raid #pcra .pcu-run{display:flex;flex-direction:column;gap:6px;min-width:0;margin:0 0 6px}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top #pcu-run-slot{margin:7px 0 0;min-width:0}',
'#pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-run{margin:0}',
'#pclt-mg #pclt-mg-raid #pclt-mg-free .pcu-run{display:flex;flex-direction:column;gap:6px;min-width:0;margin:0}',
'#pclt-mg .pcu-run-row{display:flex;align-items:center;gap:6px;width:100%;min-width:0;min-height:26px;flex-wrap:nowrap}',
'#pclt-mg .pcu-run-row label{flex:0 0 56px;width:auto;margin:0;color:#93aec8;font-size:10.5px;line-height:1.5;font-weight:700;white-space:nowrap}',
'#pclt-mg .pcu-num{flex:none;width:56px;height:26px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #3b5b7f;border-radius:6px;background:linear-gradient(180deg,rgba(20,39,61,.94),rgba(13,28,46,.94));color:#edf6ff;font:700 12px/1.3 system-ui,"Microsoft YaHei",sans-serif;color-scheme:dark;appearance:textfield;-webkit-appearance:none;-moz-appearance:textfield}',
'#pclt-mg .pcu-num:focus{outline:none;border-color:#69b9ef;box-shadow:0 0 0 2px rgba(79,157,231,.16)}',
'#pclt-mg .pcu-num::-webkit-inner-spin-button,#pclt-mg .pcu-num::-webkit-outer-spin-button{-webkit-appearance:none;display:none;margin:0}',
'#pclt-mg .pcu-run-unit{min-width:0;overflow:hidden;text-overflow:ellipsis;color:#89a8bf;font-size:10.5px;line-height:1.5;white-space:nowrap}',
'#pclt-mg .pcu-actions{display:flex;align-items:center;gap:6px;min-width:0}',
'#pclt-mg .pcu-start{display:inline-flex;align-items:center;justify-content:center;flex:0 0 117px;width:auto;height:32px;min-height:32px;margin:0;padding:0 9px;border:1px solid var(--pclt-action-start-bd);border-radius:8px;background:var(--pclt-action-start-bg);color:var(--pclt-action-start-text);cursor:pointer;font-size:11.5px;font-weight:750;line-height:1;letter-spacing:normal;white-space:nowrap}',
'#pclt-mg .pcu-apply{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;min-width:0;width:auto;height:32px;min-height:32px;margin:0;padding:0 9px;border:1px solid var(--pclt-action-apply-bd);border-radius:8px;background:var(--pclt-action-apply-bg);color:var(--pclt-action-apply-text);cursor:pointer;font-size:11.5px;font-weight:800;line-height:1;letter-spacing:.35px;box-shadow:var(--pclt-action-apply-shadow);white-space:nowrap}',
'#pclt-mg .pcu-help{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:15px;height:15px;margin-left:-1px;box-sizing:border-box;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font:700 11px/1 system-ui,"Microsoft YaHei",sans-serif;cursor:help;vertical-align:-1px;outline:none}',
'#pclt-mg .pcu-help:hover,#pclt-mg .pcu-help:focus{border-color:#ffd479;color:#ffd479}',
'html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-field>label,html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra.embed .sp-ctl .sp-runrow label,html.pclt-theme-light #pclt-mg .pcu-run-row label{color:#587089!important}',
'html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-modebar>label{color:#3d658a;background:linear-gradient(180deg,#f7fbff,#eaf4fd);border-color:#b7cfe6}',
'html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg{background:#eef5fc;border-color:#c4d7eb}',
'html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button{background:linear-gradient(180deg,#ffffff,#eaf3fc);border-color:#aac6e0;color:#284d70;box-shadow:inset 0 1px 0 rgba(255,255,255,.8)}',
'html.pclt-theme-light #pclt-mg #pclt-mg-raid #pcra #pcu-top .pcu-seg button.on{background:linear-gradient(180deg,#4b9bfa,#2c75df);border-color:#8bc8ff;color:#fff;box-shadow:0 0 0 1px rgba(91,164,240,.3),0 3px 10px rgba(44,117,223,.35),inset 0 1px 0 rgba(255,255,255,.35)}',
'html.pclt-theme-light #pclt-mg .pcu-num{background:#ffffff!important;color:#1f3347!important;border-color:#b9cbde!important;color-scheme:light!important;appearance:textfield!important;-webkit-appearance:textfield!important;-moz-appearance:textfield!important;background-image:none!important}',
'html.pclt-theme-light #pclt-mg .pcu-run-unit{color:#5f7488!important}',
'html.pclt-theme-light #pclt-mg .pcu-help{color:#1f5fa8!important;border-color:#7fa3d4!important;background:#ffffff!important}',
'html.pclt-theme-light #pclt-mg .pcu-help:hover,html.pclt-theme-light #pclt-mg .pcu-help:focus{color:#9b6500!important;border-color:#d9ac4e!important;background:#fff8e8!important}'
].join('');
function rApi() { return window.__pcRaid || null; }
function fApi() { return window.__pcFree || null; }
function isBusy() { try { var r = rApi(), f = fApi(); return !!((r && r.busy && r.busy()) || (r && r.applyBusy && r.applyBusy()) || (f && f.busy && f.busy())); } catch (e) { return false; } }
function escAttr(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function injectCss() { if (styleEl && styleEl.parentNode) return; styleEl = document.getElementById('pclt-merge366-css'); if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'pclt-merge366-css'; (document.head || document.documentElement).appendChild(styleEl); } styleEl.textContent = CSS; }
function ensureTop() { if (!box) return; if (!topEl) { topEl = document.createElement('div'); topEl.id = 'pcu-top'; } var body = box.querySelector('.body'); if (body) { if (topEl.parentNode !== box || topEl.nextSibling !== body) box.insertBefore(topEl, body); } else if (topEl.parentNode !== box) box.insertBefore(topEl, box.firstChild); }
function findZone(r, region, boss) { if (!r || !r.zones || !region || boss === '' || boss == null) return null; var list = r.zones(region) || []; for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(boss)) return list[i]; return null; }
function renderTop(force) {
if (!active || !topEl) return;
var r = rApi(); if (!r || !r.targetState) return;
var st = r.targetState() || {}; var reg = st.region || '', bid = st.boss == null ? '' : String(st.boss), diff = st.diff == null ? '' : String(st.diff);
var regs = r.regions ? r.regions() : []; var zones = (reg && r.zones) ? (r.zones(reg) || []) : []; var dz = findZone(r, reg, bid);
var diffs = []; if (dz && r.diffs && r.diffAllowed) { try { diffs = r.diffs().filter(function (d) { return r.diffAllowed(dz, d[0]); }); } catch (e) { diffs = []; } }
var t = null; try { t = r.superTarget ? r.superTarget() : null; } catch (e) { }
var card = ''; if (t && dz && r.bossCard) { try { card = r.bossCard(t, dz); } catch (e) { card = ''; } }
var sig = mode + '|' + reg + '|' + bid + '|' + diff + '|' + (t ? t.id + ':' + t.level + ':' + (t.tag || '') : '') + '|' + zones.length + '|' + diffs.length + '|' + (card ? '1' : '0');
if (!force && sig === topSig) return;
topSig = sig;
var h = '';
h += '<div class="rb-auto-note"><span>ⓘ</span><span>在传说/团战BOSS队伍编辑界面时，配队模拟页面会自动填入当前BOSS和难度</span></div>';
h += '<div class="pcu-grid">';
h += '<div class="pcu-field"><label for="pcu-region">地区</label><select id="pcu-region" class="sp-sel"><option value="">请选择地区</option>';
regs.forEach(function (x) { h += '<option value="' + escAttr(x[0]) + '"' + (reg === x[0] ? ' selected' : '') + '>' + escAttr(x[1]) + '</option>'; });
h += '</select></div>';
h += '<div class="pcu-field"><label for="pcu-boss">宝可梦</label><select id="pcu-boss" class="sp-sel"' + (reg ? '' : ' disabled') + '><option value="">' + (reg ? '请选择宝可梦' : '请先选择地区') + '</option>';
if (reg) zones.forEach(function (z) { var nmz = z.superLabel || (r.name ? r.name(z.id) : z.id); h += '<option value="' + escAttr(z.id) + '"' + (bid === String(z.id) ? ' selected' : '') + '>' + escAttr(nmz) + '</option>'; });
h += '</select></div>';
h += '<div class="pcu-field pcu-full"><label for="pcu-diff">难度</label><select id="pcu-diff" class="sp-sel"' + (dz ? '' : ' disabled') + '><option value="">' + (dz ? '请选择难度' : '请先选择宝可梦') + '</option>';
if (dz) diffs.forEach(function (d) { h += '<option value="' + escAttr(d[0]) + '"' + (diff === String(d[0]) ? ' selected' : '') + '>' + escAttr(d[1]) + '</option>'; });
h += '</select></div></div>';
if (card) h += card;
h += '<div id="pcu-run-slot" class="pcu-run-slot"></div>';
h += '<div class="pcu-modebar"><label>配队方式</label><div class="pcu-seg"><button type="button" data-pcu-mode="smart" class="' + (mode === 'smart' ? 'on' : '') + '" aria-pressed="' + (mode === 'smart' ? 'true' : 'false') + '">智能配队</button><button type="button" data-pcu-mode="free" class="' + (mode === 'free' ? 'on' : '') + '" aria-pressed="' + (mode === 'free' ? 'true' : 'false') + '">自由配队</button></div></div>';
topEl.innerHTML = h;
bindTop();
syncLocks();
try { syncRun(); } catch (e) { }
}
function bindTop() {
if (!topEl) return;
var rs = topEl.querySelector('#pcu-region'); if (rs) rs.onchange = function () { if (isBusy()) return; applyTarget(rs.value, '', ''); };
var bs = topEl.querySelector('#pcu-boss'); if (bs) bs.onchange = function () { if (isBusy()) return; var r = rApi(); var st = r && r.targetState ? r.targetState() : {}; applyTarget(st.region || '', bs.value, ''); };
var ds = topEl.querySelector('#pcu-diff'); if (ds) ds.onchange = function () { if (isBusy()) return; var r = rApi(); var st = r && r.targetState ? r.targetState() : {}; applyTarget(st.region || '', st.boss, ds.value); };
Array.prototype.slice.call(topEl.querySelectorAll('[data-pcu-mode]')).forEach(function (btn) { btn.onclick = function () { if (isBusy()) return; setMode(btn.getAttribute('data-pcu-mode')); }; });
}
function applyTarget(region, boss, diff) {
if (isBusy()) return;
var r = rApi(), f = fApi();
if (r && r.setTarget) r.setTarget(region, boss, diff);
if (f && f.setTarget) f.setTarget(region, boss, diff);
renderTop(true); syncLocks(); syncRun();
}
function syncFreeTarget() {
var r = rApi(), f = fApi(); if (!r || !f || !r.targetState || !f.setTarget || !f.targetState) return;
var a = r.targetState() || {}, b = f.targetState() || {};
if (String(b.region) !== String(a.region) || String(b.boss) !== String(a.boss) || String(b.diff) !== String(a.diff)) { try { f.setTarget(a.region, a.boss, a.diff); } catch (e) { } }
}
function applyMode() {
if (!box) return;
var smart = mode !== 'free';
var body = box.querySelector('.body'), sim = box.querySelector('.sim'), ft = box.querySelector('.ft');
if (body) body.style.display = smart ? '' : 'none';
if (sim) sim.style.display = smart ? '' : 'none';
if (ft) ft.style.display = 'none';
if (freeHost) freeHost.style.display = smart ? 'none' : 'block';
if (topEl) topEl.classList.toggle('pcu-free', !smart);
}
function setMode(m) {
if (isBusy() || (m !== 'smart' && m !== 'free') || m === mode) return;
mode = m; applyMode(); renderTop(true); syncRun();
}
function syncLocks() {
if (!active || !topEl) return;
var busy = isBusy(); var r = rApi(); var st = r && r.targetState ? (r.targetState() || {}) : {};
var rs = topEl.querySelector('#pcu-region'), bs = topEl.querySelector('#pcu-boss'), ds = topEl.querySelector('#pcu-diff');
var dz = findZone(r, st.region || '', st.boss); var hasReg = !!st.region, hasZone = !!dz;
if (rs && rs.disabled !== !!busy) rs.disabled = !!busy;
if (bs) { var bd = !!busy || !hasReg; if (bs.disabled !== bd) bs.disabled = bd; }
if (ds) { var dd = !!busy || !hasZone; if (ds.disabled !== dd) ds.disabled = dd; }
Array.prototype.slice.call(topEl.querySelectorAll('[data-pcu-mode]')).forEach(function (btn) { if (btn.disabled !== !!busy) btn.disabled = !!busy; });
}
function clampRuns(v) { var n = Math.round(Number(v)); if (!isFinite(n)) n = 100; return Math.max(100, Math.min(1000, n)); }
function pushRuns(n) {
hubRuns = clampRuns(n);
var r = rApi(), f = fApi();
try { if (r && r.setRuns) r.setRuns(hubRuns); } catch (e) { }
try { if (f && f.setRuns) f.setRuns(hubRuns); } catch (e) { }
}
function syncRunsFromModules() {
var n = hubRuns, r = rApi(), f = fApi();
try { if (r && r.runs) n = clampRuns(r.runs()); else if (f && f.runs) n = clampRuns(f.runs()); } catch (e) { }
pushRuns(n);
if (runInput && document.activeElement !== runInput) runInput.value = hubRuns;
}
function ensureRun() {
if (runEl) return;
runEl = document.createElement('div');
runEl.id = 'pcu-run';
runEl.className = 'pcu-run';
runEl.innerHTML = '<div class="pcu-run-row"><label for="pcu-runs">模拟次数</label><input id="pcu-runs" class="pcu-num" type="number" inputmode="numeric" min="100" max="1000" step="1" value="' + hubRuns + '"><span class="pcu-run-unit">次（默认100次，可输入100-1000次）</span></div>'
+ '<div class="pcu-actions"><button type="button" class="pcu-start pclt-act-start" data-pcu-start>▶ 开始模拟</button>'
+ '<button type="button" class="pcu-apply pclt-act-apply pclt-act-dim" data-pcu-apply disabled aria-disabled="true">一键上阵</button>'
+ '<span class="pcu-help" tabindex="0" role="button" data-tip="' + escAttr(APPLY_TIP) + '" data-tip-title="一键上阵说明" aria-label="一键上阵说明">?</span></div>';
runInput = runEl.querySelector('#pcu-runs');
runStart = runEl.querySelector('[data-pcu-start]');
runApply = runEl.querySelector('[data-pcu-apply]');
runHelp = runEl.querySelector('.pcu-help');
runInput.onchange = function () { var n = clampRuns(runInput.value); pushRuns(n); runInput.value = hubRuns; };
runInput.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var n = clampRuns(runInput.value); pushRuns(n); runInput.value = hubRuns; runInput.blur(); } };
runStart.onclick = onStartClick;
runApply.onclick = onApplyClick;
function tipShow() { try { var r = rApi(); if (r && r.showTip) r.showTip(runHelp); } catch (e) { } }
function tipHide() { try { var r = rApi(); if (r && r.hideTip) r.hideTip(); } catch (e) { } }
runHelp.addEventListener('mouseover', tipShow);
runHelp.addEventListener('mouseout', tipHide);
runHelp.addEventListener('focus', tipShow);
runHelp.addEventListener('blur', tipHide);
runHelp.addEventListener('pointerup', function (e) { e.stopPropagation(); tipShow(); });
runHelp.addEventListener('click', function (e) { e.stopPropagation(); tipShow(); });
runHelp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tipShow(); } });
}
function runSlot() {
return topEl ? topEl.querySelector('#pcu-run-slot') : null;
}
function mountRun() {
if (!active) return;
ensureRun();
var slot = runSlot();
if (slot && runEl.parentNode !== slot) slot.appendChild(runEl);
if (runInput && document.activeElement !== runInput) { var v = String(hubRuns); if (runInput.value !== v) runInput.value = v; }
}
function onStartClick() {
if (!active) return;
var r = rApi(), f = fApi(), smart = mode !== 'free';
var activeBusy = smart ? !!(r && r.busy && r.busy()) : !!(f && f.busy && f.busy());
if (activeBusy) {
try { if (smart) { if (r && r.toggleRun) r.toggleRun(); } else { if (f && f.toggleRun) f.toggleRun(); } } catch (e) { }
mountRun(); updateRunUI();
return;
}
if (isBusy()) return;
if (runInput) { var n = clampRuns(runInput.value); pushRuns(n); runInput.value = hubRuns; }
try { if (smart) { if (r && r.toggleRun) r.toggleRun(); } else { if (f && f.toggleRun) f.toggleRun(); } } catch (e) { }
try { mountRun(); updateRunUI(); } catch (e) { }
}
function onApplyClick() {
if (!active || mode === 'free' || isBusy()) return;
var r = rApi();
try { if (r && r.apply) r.apply(); } catch (e) { }
try { mountRun(); updateRunUI(); } catch (e) { }
}
function updateRunUI() {
if (!runEl || !runStart || !runApply) return;
var r = rApi(), f = fApi(), smart = mode !== 'free';
var rb = !!(r && r.busy && r.busy()), fb = !!(f && f.busy && f.busy());
var activeBusy = smart ? rb : fb, otherBusy = smart ? fb : rb;
var applyBusy = !!(r && r.applyBusy && r.applyBusy());
var startText = activeBusy ? '停止模拟' : '▶ 开始模拟';
if (runStart.textContent !== startText) runStart.textContent = startText;
runStart.classList.toggle('stopping', activeBusy);
runStart.classList.add('pclt-act-start');
var startDisabled = false, startTitle = '';
if (activeBusy) { startDisabled = false; startTitle = '点击停止当前模拟'; }
else if (smart) {
var st = (r && r.targetState) ? (r.targetState() || {}) : {};
startDisabled = !st.mode || otherBusy || applyBusy;
startTitle = applyBusy ? '正在执行一键上阵…' : (!st.mode ? '请先选择模拟方式' : '开始模拟');
} else {
var can = (f && f.canRun) ? !!f.canRun() : true;
startDisabled = !can || otherBusy || applyBusy;
startTitle = applyBusy ? '正在执行一键上阵…' : ((!can && !fb) ? '请先添加宝可梦' : '开始模拟');
}
if (runStart.disabled !== startDisabled) runStart.disabled = startDisabled;
runStart.setAttribute('aria-disabled', startDisabled ? 'true' : 'false');
if (runStart.title !== startTitle) runStart.title = startTitle;
var hasTarget = false;
try { hasTarget = !!(r && r.superTarget && r.superTarget()); } catch (e) { hasTarget = false; }
var freeMode = !smart;
var applyDisabled = freeMode || rb || fb || applyBusy || !hasTarget;
if (runApply.disabled !== applyDisabled) runApply.disabled = applyDisabled;
runApply.classList.toggle('pclt-act-dim', applyDisabled);
runApply.setAttribute('aria-disabled', applyDisabled ? 'true' : 'false');
var applyTitle = freeMode ? '自由配队不支持一键上阵' : (!hasTarget ? '请先选择地区、宝可梦和难度' : '按评分最高的可上阵队伍上阵（需打开对应BOSS队伍编辑界面）');
if (runApply.title !== applyTitle) runApply.title = applyTitle;
}
function syncRun() {
if (!active) return;
mountRun();
updateRunUI();
}
function onRaidRender() { if (!active) return; syncFreeTarget(); renderTop(false); try { syncRun(); } catch (e) { } }
function show(h) {
host = h || document.querySelector('#pclt-mg-raid');
if (!host) return;
var rb = host.querySelector('#pcra'); if (!rb) return;
box = rb;
injectCss();
ensureTop();
if (!freeHost) { freeHost = document.createElement('div'); freeHost.id = 'pclt-mg-free'; freeHost.className = 'free-host'; }
if (freeHost.parentNode !== host || freeHost.previousSibling !== box) host.appendChild(freeHost);
active = true;
if (!obs && window.MutationObserver) { try { obs = new MutationObserver(function () { try { syncLocks(); syncRun(); } catch (e) { } }); obs.observe(host, { childList: true, subtree: true }); } catch (e) { obs = null; } }
var f = fApi(); if (f && f.show) { try { f.show(freeHost); } catch (e) { } }
syncRunsFromModules();
syncFreeTarget();
renderTop(true);
applyMode();
syncLocks();
syncRun();
}
window.__pcltSimHub = { show: show, onRaidRender: onRaidRender, syncLocks: syncLocks, syncRun: syncRun, setMode: setMode, isFree: function () { return mode === 'free'; }, mode: function () { return mode; } };
setInterval(function () { try { syncLocks(); syncRun(); } catch (e) { } }, 500);
})();
(function () {
'use strict';
if (window.__pcltOwnTasteBadge) return;
var KEY = 'pclt-mg-show-taste-v1';
var LABEL = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' };
var FULL = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' };
var ORDER = ['atk', 'def', 'spa', 'spd', 'spe'];
var TARGET_SEL = '#screen-team #team-slots .slot.filled[data-uid], #screen-team #pc-grid .pc-cell[data-uid], #evt-pick #evt-team .slot.filled[data-uid], #evt-pick #evt-pc .pc-cell[data-uid]';
var STYLE_ID = 'pclt-ot-style';
var CSS = [
'.pclt-ot-b{position:absolute!important;z-index:6!important;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:1px 2px;box-sizing:border-box;pointer-events:auto;line-height:1.12}',
'.pclt-ot-item{display:inline-block;padding:1px 4px;border-radius:4px;background:rgba(10,16,28,.96);border:1px solid rgba(255,255,255,.22);box-shadow:0 1px 3px rgba(0,0,0,.65);font-family:system-ui,"Microsoft YaHei",sans-serif;font-size:11px;font-weight:800;letter-spacing:-.2px;white-space:nowrap;text-shadow:0 1px 1px rgba(0,0,0,.9)}',
'.pclt-ot-up{color:#8df5ad}',
'.pclt-ot-down{color:#ff9da7}',
'#evt-pick .pclt-ot-b{z-index:5!important}',
'#evt-pick .pclt-ot-item{font-family:inherit}',
'#screen-team #team-slots .slot.filled > .pclt-ot-b{left:2px;right:2px;bottom:68px}',
'#evt-pick #evt-team .slot.filled > .pclt-ot-b{left:2px;right:2px;top:calc(100% + 2px);bottom:auto}',
'#evt-pick #evt-team.lying .slot.filled > .pclt-ot-b{top:auto;left:5px;right:auto;width:72px;bottom:3px;flex-direction:column;flex-wrap:nowrap;gap:1px}',
'#evt-pick #evt-team.lying .slot.filled > .pclt-ot-b > .pclt-ot-item{max-width:100%;overflow:hidden;text-overflow:ellipsis}',
'#evt-pick #evt-team:not(.lying) .slot.filled{overflow:visible}',
'#evt-pick #evt-team.mini .slot.filled > .pclt-ot-b{left:1px;right:1px;top:calc(100% + 2px);bottom:auto;flex-direction:column;flex-wrap:nowrap;gap:1px}',
'#evt-pick #evt-team.mini .slot.filled > .pclt-ot-b > .pclt-ot-item{display:inline-flex;align-items:center;justify-content:center;width:100%;height:10px;box-sizing:border-box;font-size:7px;line-height:9px;padding:0 1px;border-radius:3px;letter-spacing:-.4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'#screen-team #pc-grid .pc-cell > .pclt-ot-b{left:1px;right:1px;bottom:34px}',
'#evt-pick #evt-pc .pc-cell > .pclt-ot-b{left:1px;right:1px;bottom:34px}',
'@media (max-width:900px),(pointer:coarse){',
'#screen-team #team-slots .slot.filled > .pclt-ot-b{left:2px;right:2px;bottom:62px}',
'#screen-team #pc-grid.pclt-ot-pc-on .pc-cell[data-uid]{aspect-ratio:auto!important;height:var(--pclt-ot-card-h,auto)!important;min-height:0!important;max-height:none!important;padding-bottom:var(--pclt-ot-pc-bar,0px)!important;box-sizing:border-box!important}',
'#screen-team #pc-grid.pclt-ot-pc-on .pc-cell[data-uid] > .lvl{bottom:calc(var(--pclt-ot-pc-bar,0px) + 5px)}',
'#screen-team #pc-grid.pclt-ot-pc-on .pc-cell[data-uid] > .pc-xp{bottom:var(--pclt-ot-pc-bar,0px)}',
'#screen-team #pc-grid.pclt-ot-pc-on .pc-cell[data-uid] > .pclt-ot-b{top:auto;left:0;right:0;bottom:0;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:center;justify-content:center;gap:1px;height:var(--pclt-ot-pc-bar,auto);padding:1px 2px;border-top:1px dashed rgba(112,165,210,.26);background:rgba(7,16,28,.36);overflow:hidden}',
'#screen-team #pc-grid.pclt-ot-pc-on .pc-cell[data-uid] > .pclt-ot-b > .pclt-ot-item{display:inline-flex;align-items:center;height:13px;box-sizing:border-box;padding:0 2px;font-size:8.5px;line-height:11px;letter-spacing:-.4px;max-width:100%;overflow:hidden;text-overflow:ellipsis}',
'#evt-pick #evt-pc.pclt-ot-pc-on .pc-cell[data-uid]{aspect-ratio:auto!important;height:var(--pclt-ot-card-h,auto)!important;min-height:0!important;max-height:none!important;padding-bottom:var(--pclt-ot-pc-bar,0px)!important;box-sizing:border-box!important}',
'#evt-pick #evt-pc.pclt-ot-pc-on .pc-cell[data-uid] > .lvl{bottom:calc(var(--pclt-ot-pc-bar,0px) + 5px)}',
'#evt-pick #evt-pc.pclt-ot-pc-on .pc-cell[data-uid] > .pc-xp{bottom:var(--pclt-ot-pc-bar,0px)}',
'#evt-pick #evt-pc.pclt-ot-pc-on .pc-cell[data-uid] > .pclt-ot-b{top:auto;left:0;right:0;bottom:0;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:center;justify-content:center;gap:1px;height:var(--pclt-ot-pc-bar,auto);padding:1px 2px;border-top:1px dashed rgba(112,165,210,.26);background:rgba(7,16,28,.36);overflow:hidden}',
'#evt-pick #evt-pc.pclt-ot-pc-on .pc-cell[data-uid] > .pclt-ot-b > .pclt-ot-item{display:inline-flex;align-items:center;height:13px;box-sizing:border-box;padding:0 3px;font-size:9px;line-height:11px;letter-spacing:-.3px;max-width:100%;overflow:hidden;text-overflow:ellipsis}',
'#evt-pick #evt-team.mini.pclt-ot-mini-has .slot{width:100%!important;aspect-ratio:auto!important;height:calc(46px + var(--pclt-ot-mini-bar,26px))!important;min-height:calc(46px + var(--pclt-ot-mini-bar,26px))!important}',
'#evt-pick #evt-team.mini.pclt-ot-mini-has .slot.filled{align-items:start}',
'#evt-pick #evt-team.mini.pclt-ot-mini-has .slot.filled > .lv{bottom:calc(var(--pclt-ot-mini-bar,26px) + 3px)}',
'#evt-pick #evt-team.mini .slot.filled.pclt-ot-has > .pclt-ot-b{top:auto;left:0;right:0;bottom:0;height:var(--pclt-ot-mini-bar,26px);flex-direction:column;flex-wrap:nowrap;justify-content:center;gap:1px;padding:2px 1px;border-top:1px dashed rgba(112,165,210,.26);background:rgba(7,16,28,.36);border-radius:0 0 5px 5px;box-sizing:border-box;overflow:hidden}',
'}'
].join('\n');
function installStyle() { if (document.getElementById(STYLE_ID)) return; var parent = document.head || document.documentElement; if (!parent) return; var st = document.createElement('style'); st.id = STYLE_ID; st.textContent = CSS; parent.appendChild(st); }
function badgeMobile() { try { return window.matchMedia('(max-width:900px),(pointer:coarse)').matches; } catch (e) { return false; } }
function enabled() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
function rowsFor(A, m) { var out = []; if (!m || !m.taste) return out; for (var i = 0; i < ORDER.length; i++) { var key = ORDER[i], mult = 1; try { mult = Number(A.TASTES.mult(m.taste, key)); } catch (e) { continue; } if (!isFinite(mult) || mult === 1) continue; var pct = Math.round((mult - 1) * 1000) / 10; if (Math.abs(pct) < 0.05) continue; out.push({ key: key, pct: pct }); } out.sort(function (a, b) { return (b.pct > 0) - (a.pct > 0); }); return out; }
function monFor(A, uid) { if (!uid || uid.indexOf('f:') === 0) return null; try { var m = A.Game && typeof A.Game.getMon === 'function' ? A.Game.getMon(uid) : null; if (m) return m; } catch (e) { } try { if (typeof window.__pcltLendMons === 'function') { var map = window.__pcltLendMons(); if (map && map[uid]) return map[uid]; } } catch (e) { } return null; }
function isTarget(cell) { try { return !!(cell && cell.matches && cell.matches(TARGET_SEL)); } catch (e) { return false; } }
function clearBar(cell) { try { cell.style.removeProperty('--pclt-ot-bar-h'); cell.style.removeProperty('--pclt-ot-card-h'); } catch (e) { } }
function clearCell(cell) { try { cell.classList.remove('pclt-ot-has'); } catch (e) { } clearBar(cell); }
var PC_GRID_SEL = '#screen-team #pc-grid, #evt-pick #evt-pc';
function pcBarFor(n) { return 14 * n + 1; }
function miniBarFor(n) { return 4 + 11 * n; }
var gridRO = null;
var maxRowsCache = { len: -1, val: 0 };
function globalMaxTasteRows(A) {
try {
var S = A && A.Game && A.Game.S, mons = S && S.mons;
if (!mons || !mons.length) return 0;
if (maxRowsCache.len !== mons.length) {
var mx = 0;
for (var i = 0; i < mons.length; i++) { var m = mons[i]; if (!m || !m.taste) continue; var n = rowsFor(A, m).length; if (n > mx) mx = n; }
maxRowsCache.len = mons.length; maxRowsCache.val = mx;
}
return maxRowsCache.val;
} catch (e) { return 0; }
}
function observeGrid(g) {
try {
if (!g || !window.ResizeObserver) return;
if (!gridRO) gridRO = new ResizeObserver(function (es) { for (var i = 0; i < es.length; i++) { var t = es[i].target, st = t && t.__pcltPc; if (!t || !st || st.nudging || !t.clientWidth) continue; var w = Math.round(t.getBoundingClientRect().width * 2) / 2; if (st.rawW && Math.abs(st.rawW - w) > 0.6) schedule(); st.rawW = w; } });
if (!g.__pcltGridObs) { g.__pcltGridObs = 1; gridRO.observe(g); }
} catch (e) { }
}
function nudgeVGrid(g) {
try {
var st = g.__pcltPc; if (!st) { st = { w: 0, bar: 0, n: 0, nudging: 0, nudgeAt: 0, rawW: 0 }; g.__pcltPc = st; }
if (st.nudging || !g.isConnected || !g.clientWidth) return;
st.nudging = 1; st.nudgeAt = Date.now();
var w = g.getBoundingClientRect().width;
if (!(w > 0)) { st.nudging = 0; return; }
var prev = g.style.width;
g.style.width = (w - 0.75) + 'px';
requestAnimationFrame(function () {
requestAnimationFrame(function () {
try { if (prev) g.style.width = prev; else g.style.removeProperty('width'); } catch (e) { }
setTimeout(function () { st.nudging = 0; st.rawW = Math.round(g.getBoundingClientRect().width * 2) / 2; schedule(); if (g.__pcltPc === st) setTimeout(function () { checkVGrid(g); }, 340); }, 80);
});
});
} catch (e) { }
}
function checkVGrid(g) {
try {
if (!g || !g.isConnected || !g.clientWidth || !badgeMobile()) return;
var st = g.__pcltPc; if (st && (st.nudging || Date.now() - (st.nudgeAt || 0) < 320)) return;
if (g.querySelector('.pc-sep')) return;
var blocks = g.querySelectorAll('.vg-block');
if (blocks.length < 2) return;
var c = g.querySelector('.pc-cell[data-uid]');
if (!c) return;
var bh = c.getBoundingClientRect().height || 0;
var gap = parseFloat(getComputedStyle(g).rowGap) || 0;
var d = blocks[1].offsetTop - blocks[0].offsetTop;
var expect = 4 * (bh + gap);
if (Math.abs(d - expect) > 3) nudgeVGrid(g);
} catch (e) { }
}
function forceVGrid(g) {
try { if (g && g.isConnected && g.clientWidth && badgeMobile()) nudgeVGrid(g); } catch (e) { }
}
function syncPcGrids() {
try {
var on = enabled() && badgeMobile();
var grids = document.querySelectorAll(PC_GRID_SEL);
for (var gi = 0; gi < grids.length; gi++) {
var g = grids[gi];
if (!g.__pcltPc) g.__pcltPc = { w: 0, bar: 0, n: 0, nudging: 0, nudgeAt: 0, rawW: 0 };
var st = g.__pcltPc;
observeGrid(g);
var cells = g.querySelectorAll('.pc-cell[data-uid]');
if (st.nudging) {
if (st.w > 0 && st.bar > 0) {
var nhv = (st.w + st.bar) + 'px';
for (var ni = 0; ni < cells.length; ni++) {
var ncs = cells[ni].style;
if (ncs.getPropertyValue('--pclt-ot-card-h') !== nhv) ncs.setProperty('--pclt-ot-card-h', nhv);
if (ncs.getPropertyValue('--pclt-ot-bar-h')) ncs.removeProperty('--pclt-ot-bar-h');
}
}
continue;
}
if (!cells.length) {
if (g.classList.contains('pclt-ot-pc-on')) { g.classList.remove('pclt-ot-pc-on'); g.style.removeProperty('--pclt-ot-pc-bar'); }
st.w = 0; st.bar = 0; st.n = 0;
if (g.__pcltWasPcOn) { g.__pcltWasPcOn = 0; checkVGrid(g); }
continue;
}
var maxN = 0;
if (on) {
for (var i = 0; i < cells.length; i++) {
var b = cells[i].querySelector(':scope > .pclt-ot-b');
if (b) { var n = Number(b.getAttribute('data-pclt-ot-n')) || 1; if (n > maxN) maxN = n; }
}
if (maxN > 0) { var gm = globalMaxTasteRows(window.__pcAPI); if (gm > maxN) maxN = gm; }
}
if (!on || maxN <= 0) {
var had = g.classList.contains('pclt-ot-pc-on') || !!g.__pcltWasPcOn;
if (g.classList.contains('pclt-ot-pc-on')) g.classList.remove('pclt-ot-pc-on');
g.style.removeProperty('--pclt-ot-pc-bar');
for (var ci = 0; ci < cells.length; ci++) clearBar(cells[ci]);
g.__pcltWasPcOn = 0;
st.w = 0; st.bar = 0; st.n = 0;
if (had) forceVGrid(g);
continue;
}
g.__pcltWasPcOn = 1;
var bar = pcBarFor(maxN);
var w = Math.round(cells[0].getBoundingClientRect().width || 0);
var geoChanged = false;
if (!g.classList.contains('pclt-ot-pc-on')) { g.classList.add('pclt-ot-pc-on'); geoChanged = true; }
var bv = bar + 'px';
if (st.bar !== bar || st.n !== maxN || g.style.getPropertyValue('--pclt-ot-pc-bar') !== bv) { g.style.setProperty('--pclt-ot-pc-bar', bv); st.bar = bar; st.n = maxN; geoChanged = true; }
if (w > 0) {
var hv = (w + bar) + 'px';
for (var cj = 0; cj < cells.length; cj++) {
var cs = cells[cj].style;
if (cs.getPropertyValue('--pclt-ot-card-h') !== hv) cs.setProperty('--pclt-ot-card-h', hv);
if (cs.getPropertyValue('--pclt-ot-bar-h')) cs.removeProperty('--pclt-ot-bar-h');
}
if (st.w !== w) { st.w = w; geoChanged = true; }
}
if (geoChanged) forceVGrid(g); else if (w > 0) checkVGrid(g);
}
} catch (e) { }
}
function syncMiniTeams() {
try {
var ts = document.querySelectorAll('#evt-pick #evt-team');
for (var i = 0; i < ts.length; i++) {
var t = ts[i], mini = t.classList.contains('mini'), lying = t.classList.contains('lying');
var has = !!t.querySelector('.slot.filled.pclt-ot-has');
var miniHas = mini && has, fullHas = has && !mini && !lying;
if (t.classList.contains('pclt-ot-mini-has') !== miniHas) t.classList.toggle('pclt-ot-mini-has', miniHas);
if (t.classList.contains('pclt-ot-evt-has') !== fullHas) t.classList.toggle('pclt-ot-evt-has', fullHas);
if (fullHas) {
var maxH = 0, bs = t.querySelectorAll('.slot.filled.pclt-ot-has > .pclt-ot-b');
for (var b = 0; b < bs.length; b++) { var h = bs[b].offsetHeight || 0; if (h > maxH) maxH = h; }
if (maxH > 0) t.style.paddingBottom = Math.ceil(maxH + 4) + 'px'; else t.style.removeProperty('padding-bottom');
} else {
t.style.removeProperty('padding-bottom');
}
if (miniHas) {
var maxN = 0, mbs = t.querySelectorAll('.slot.filled.pclt-ot-has > .pclt-ot-b');
for (var mb = 0; mb < mbs.length; mb++) { var n = Number(mbs[mb].getAttribute('data-pclt-ot-n')) || 1; if (n > maxN) maxN = n; }
var mv = miniBarFor(maxN) + 'px';
if (t.style.getPropertyValue('--pclt-ot-mini-bar') !== mv) t.style.setProperty('--pclt-ot-mini-bar', mv);
var ss = t.querySelectorAll('.slot');
for (var si = 0; si < ss.length; si++) ss[si].style.removeProperty('--pclt-ot-bar-h');
} else {
t.style.removeProperty('--pclt-ot-mini-bar');
}
t.style.removeProperty('--pclt-ot-bar-h');
}
} catch (e) { }
}
function paint() {
installStyle(); ensureObserver();
var olds = document.querySelectorAll('.pclt-ot-b');
for (var oi = 0; oi < olds.length; oi++) { var old = olds[oi], host0 = old.parentNode; if (!host0 || !isTarget(host0)) { try { old.remove(); } catch (e) { } } }
if (!enabled()) {
var offBadges = document.querySelectorAll('.pclt-ot-b');
for (var bi = 0; bi < offBadges.length; bi++) { try { offBadges[bi].remove(); } catch (e) { } }
var marked = document.querySelectorAll('.pclt-ot-has');
for (var mi = 0; mi < marked.length; mi++) clearCell(marked[mi]);
syncPcGrids();
syncMiniTeams();
return;
}
var A = window.__pcAPI, T = A && A.TASTES, G = A && A.Game;
if (!T || typeof T.mult !== 'function' || !G || typeof G.getMon !== 'function') { syncPcGrids(); syncMiniTeams(); return; }
var cells = document.querySelectorAll(TARGET_SEL);
for (var i = 0; i < cells.length; i++) {
var cell = cells[i], uid = cell.getAttribute('data-uid') || '', m = monFor(A, uid);
var rows = rowsFor(A, m), prior = cell.querySelector(':scope > .pclt-ot-b');
var sig = rows.map(function (r) { return r.key + (r.pct > 0 ? '+' : '') + r.pct; }).join('|');
if (prior && prior.getAttribute('data-pclt-ot-sig') !== sig) { try { prior.remove(); } catch (e) { } prior = null; }
if (!rows.length) { if (prior) prior.remove(); clearCell(cell); continue; }
if (!prior) {
var box = document.createElement('span');
box.className = 'pclt-ot-b';
var words = rows.map(function (r) { var sign = r.pct > 0 ? '+' : '−'; return FULL[r.key] + ' ' + sign + Math.abs(r.pct) + '%'; });
box.title = '口味加成：' + words.join('、');
box.setAttribute('role', 'img');
box.setAttribute('aria-label', box.title);
box.setAttribute('data-pclt-ot-sig', sig);
box.setAttribute('data-pclt-ot-n', String(rows.length));
for (var j = 0; j < rows.length; j++) { var r = rows[j], tag = document.createElement('span'); tag.className = 'pclt-ot-item ' + (r.pct > 0 ? 'pclt-ot-up' : 'pclt-ot-down'); tag.textContent = LABEL[r.key] + (r.pct > 0 ? '+' : '−') + Math.abs(r.pct) + '%'; box.appendChild(tag); }
cell.appendChild(box);
} else if (prior.getAttribute('data-pclt-ot-n') !== String(rows.length)) {
prior.setAttribute('data-pclt-ot-n', String(rows.length));
}
try { if (!cell.classList.contains('pclt-ot-has')) cell.classList.add('pclt-ot-has'); } catch (e) { }
}
syncPcGrids();
syncMiniTeams();
}
var painting = false, queued = false;
function runPaint() {
if (painting) return;
painting = true;
try { paint(); } catch (e) { }
painting = false;
try { if (observer) observer.takeRecords(); } catch (e) { }
}
function schedule() {
if (queued) return;
queued = true;
Promise.resolve().then(function () { queued = false; runPaint(); });
}
var observer = null;
function observerRelevant(recs) {
try {
for (var i = 0; i < recs.length; i++) {
var r = recs[i];
if (r.type === 'attributes') { if (r.target && isTarget(r.target)) return true; continue; }
var t = r.target;
if (t && t.nodeType === 1) {
if (t.closest && t.closest('#modal-root')) continue;
if (t.matches && (t.matches('#pc-grid') || t.matches('#team-slots') || t.matches('#evt-team') || t.matches('#evt-pc'))) return true;
if (t.closest && t.closest('#pc-grid, #team-slots, #evt-team, #evt-pc')) return true;
}
var nodes = r.addedNodes || [];
for (var j = 0; j < nodes.length; j++) {
var n = nodes[j]; if (!n || n.nodeType !== 1) continue;
if (n.id === 'modal-root') continue;
if (n.matches && (n.matches(TARGET_SEL) || n.matches('#pc-grid') || n.matches('#team-slots') || n.matches('#evt-team') || n.matches('#evt-pc'))) return true;
if (n.querySelector && n.querySelector(TARGET_SEL)) return true;
}
}
} catch (e) { }
return false;
}
function ensureObserver() {
if (observer || !document.documentElement) return;
try {
observer = new MutationObserver(function (recs) { if (painting) return; if (observerRelevant(recs)) runPaint(); });
observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-uid'] });
} catch (e) {
try { observer = new MutationObserver(function (recs) { if (!painting) schedule(); }); observer.observe(document.documentElement, { childList: true, subtree: true }); } catch (e2) { observer = null; }
}
}
function refresh() { try { runPaint(); } catch (e) { } }
window.__pcltOwnTasteBadge = { version: '1.0.0', refresh: refresh, paint: paint, enabled: enabled };
try { window.addEventListener('resize', schedule); window.addEventListener('orientationchange', schedule); window.addEventListener('storage', function (ev) { if (ev && ev.key === KEY) schedule(); }); } catch (e) { }
try { setInterval(function () { if (document.visibilityState !== 'hidden') schedule(); }, 2000); } catch (e) { }
schedule();
})();
