// 主页「今日干支」农历日期的生命周期测试：冷启动、原生前台恢复、可见性、聚焦、pageshow、重进主页、午夜定时刷新。
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync('www/index.html', 'utf8');
const virtualConsole = new VirtualConsole();
const runtimeErrors = [];
virtualConsole.on('jsdomError', err => runtimeErrors.push(err.detail && err.detail.stack || err.message));
const dom = new JSDOM(html, { runScripts:'outside-only', url:'http://localhost/', pretendToBeVisual:true, virtualConsole });
const { window } = dom;
const { document } = window;
window.scrollTo = () => {};

['bazi.bundle.js', 'liuyao.bundle.js', 'notify.bundle.js', 'tetris.bundle.js'].forEach(file => {
  window.eval(fs.readFileSync(path.join('www', file), 'utf8'));
});
// 模拟原生容器：记录页面注册的前台/后台回调
const nativeAppStateCallbacks = [];
window.Native = {
  isNative: () => true,
  onBackButton: () => {},
  onAppStateChange: cb => { nativeAppStateCallbacks.push(cb); return Promise.resolve(); },
  exitApp: () => {},
  writeBackup: async () => true,
  readBackup: async () => ''
};

const RealDate = window.Date;
let fakeNow = new RealDate(2026, 1, 16, 23, 59, 30).getTime(); // 本地时间 2026-02-16 23:59:30（除夕）
class FakeDate extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(fakeNow);
    else super(...args);
  }
  static now() { return fakeNow; }
}
window.Date = FakeDate;
let hiddenFlag = false;
Object.defineProperty(document, 'hidden', { configurable:true, get: () => hiddenFlag });

const inlineBlocks = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(m => m[1].trim());
window.eval(inlineBlocks[inlineBlocks.length - 1][1]);

const results = [];
function check(name, ok) {
  results.push((ok ? '✅ ' : '❌ ') + name);
  if (!ok) process.exitCode = 1;
}
const dateText = () => document.getElementById('ganzhi-date').textContent;
const lunarText = () => document.getElementById('ganzhi-lunar').textContent;
const pillarsText = () => document.getElementById('ganzhi-pillars').textContent;

check('冷启动按本地日期显示除夕（2026-02-16 农历腊月廿九）',
  dateText() === '2026年2月16日' && lunarText() === '农历腊月廿九');
check('原生环境已注册前台恢复监听', nativeAppStateCallbacks.length >= 1 && typeof nativeAppStateCallbacks[0] === 'function');

// 1) 原生 appStateChange：后台跨过午夜，回到前台立即刷新
fakeNow = new RealDate(2026, 1, 17, 0, 0, 5).getTime(); // 春节 2026-02-17 00:00:05
nativeAppStateCallbacks.forEach(cb => cb(false));
check('切到后台本身不渲染旧日期到可见卡片', dateText() === '2026年2月16日' && lunarText() === '农历腊月廿九');
nativeAppStateCallbacks.forEach(cb => cb(true));
check('原生恢复前台后立即刷新为春节正月初一',
  dateText() === '2026年2月17日' && lunarText() === '农历正月初一');

// 2) visibilitychange：隐藏时不刷新，重新可见时刷新
hiddenFlag = true;
fakeNow = new RealDate(2026, 1, 18, 8, 0, 0).getTime();
document.dispatchEvent(new window.Event('visibilitychange'));
check('页面不可见时不会用旧日期覆盖已显示内容', lunarText() === '农历正月初一');
hiddenFlag = false;
document.dispatchEvent(new window.Event('visibilitychange'));
check('页面重新可见后立即刷新为正月初二',
  dateText() === '2026年2月18日' && lunarText() === '农历正月初二');

// 3) window focus：复活后显示闰月日期
fakeNow = new RealDate(2025, 6, 25, 10, 0, 0).getTime(); // 2025-07-25 闰六月初一
window.dispatchEvent(new window.Event('focus'));
check('窗口重新聚焦后刷新为闰六月初一',
  dateText() === '2025年7月25日' && lunarText() === '农历闰六月初一');

// 4) pageshow：显示闰月最后一天之后的七月初一
fakeNow = new RealDate(2025, 7, 23, 10, 0, 0).getTime(); // 2025-08-23 七月初一
window.dispatchEvent(new window.Event('pageshow'));
check('pageshow 恢复后刷新为七月初一',
  dateText() === '2025年8月23日' && lunarText() === '农历七月初一');

// 5) 不在主页时恢复事件不更新隐藏卡片；重新进入主页立即更新
window.showView('notes');
fakeNow = new RealDate(2025, 0, 29, 10, 0, 0).getTime(); // 2025-01-29 春节正月初一
nativeAppStateCallbacks.forEach(cb => cb(true));
document.dispatchEvent(new window.Event('visibilitychange'));
window.dispatchEvent(new window.Event('focus'));
window.dispatchEvent(new window.Event('pageshow'));
check('切到其它页面后恢复事件不刷新隐藏的主页卡片',
  dateText() === '2025年8月23日' && lunarText() === '农历七月初一');
window.showView('home');
check('重新进入主页立即显示当天（2025-01-29 农历正月初一）',
  dateText() === '2025年1月29日' && lunarText() === '农历正月初一');

// 6) 留在主页跨午夜：分钟定时器自动以新的本地日期重算
const realSetTimeout = window.setTimeout, realClearTimeout = window.clearTimeout;
let lastScheduled = null;
window.setTimeout = (fn, delay) => { lastScheduled = fn; return realSetTimeout(fn, Math.max(1000, Math.min(Number(delay) || 1000, 60000))); };
window.clearTimeout = id => realClearTimeout(id);
window.refreshHomeGanZhiCard(); // 重新对齐分钟边界并捕获新的 tick
window.setTimeout = realSetTimeout;
window.clearTimeout = realClearTimeout;
const pillarsBefore = pillarsText();
fakeNow = new RealDate(2025, 0, 30, 0, 0, 2).getTime(); // 2025-01-30 正月初二
if (lastScheduled) lastScheduled();
check('留在主页跨过午夜后分钟定时器自动更新为第二天农历',
  dateText() === '2025年1月30日' && lunarText() === '农历正月初二' && pillarsText() !== pillarsBefore);
window.showView('notes'); // 清理分钟定时器，回到非主页
window.Date = RealDate;
check('恢复刷新与生命周期切换过程无未捕获异常', runtimeErrors.length === 0);
if (runtimeErrors.length) console.error(runtimeErrors);
console.log('\n===== 今日干支农历日期生命周期测试 =====');
results.forEach(x => console.log(x));
console.log('===== 结束 =====');
dom.window.close();
process.exit(process.exitCode || 0);
