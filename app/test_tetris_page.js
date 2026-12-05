// 俄罗斯方块页面：生活工具入口、棋盘、触控/键盘、排行榜、成绩落盘与返回生活工具。
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync('www/index.html', 'utf8');
const virtualConsole = new VirtualConsole();
const runtimeErrors = [];
virtualConsole.on('jsdomError', err => runtimeErrors.push(err.message));
virtualConsole.on('error', msg => runtimeErrors.push(String(msg)));
const dom = new JSDOM(html, {
  runScripts:'outside-only', url:'http://localhost/', pretendToBeVisual:true, virtualConsole
});
const { window } = dom;
const { document } = window;
window.scrollTo = () => {};
window.HTMLElement.prototype.scrollIntoView = () => {};
const seededAt = Date.now() - 86400000;
window.localStorage.setItem('guanji_tetris_v1', JSON.stringify({
  best: 1200,
  records: [
    { score:1200, lines:12, level:2, at:seededAt },
    { score:800, lines:8, level:1, at:seededAt - 3600000 }
  ]
}));

['bazi.bundle.js', 'liuyao.bundle.js', 'notify.bundle.js', 'native.bundle.js', 'tetris.bundle.js'].forEach(file => {
  window.eval(fs.readFileSync(path.join('www', file), 'utf8'));
});
const inlineBlocks = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(match => match[1].trim());
const inlineSource = inlineBlocks[inlineBlocks.length - 1][1];
window.eval(inlineSource);

const results = [];
function check(name, cond) {
  results.push((cond ? '✅' : '❌') + ' ' + name);
  if (!cond) process.exitCode = 1;
}
const $ = id => document.getElementById(id);
const visible = id => !$(id).classList.contains('hidden');
const tetrisStore = () => JSON.parse(window.localStorage.getItem('guanji_tetris_v1') || '{"best":0,"records":[]}');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

(async () => {
// ===== 1. 入口与视图 =====
$('life-tools-entry-btn').click();
check('生活工具面板可打开', $('life-tools-modal').classList.contains('show'));
check('生活工具面板包含俄罗斯方块入口', !!$('life-tool-tetris'));
$('life-tool-tetris').click();
check('从生活工具进入俄罗斯方块页面', visible('tetris-view') && !visible('home-view'));
check('游戏页具备独立棋盘与 200 个格子', $('tetris-board').children.length === 200);
check('游戏页具备下一个方块预览', $('tetris-next').children.length === 16);
check('进入页面自动开始且隐藏开始遮罩', $('tetris-overlay').classList.contains('hidden'));
check('历史最高分正确回显', $('tetris-best').textContent === '1200 分');
check('最近成绩正确回显', $('tetris-recent').textContent.includes('1200'));

// ===== 2. 触控与键盘 =====
const beforeTouch = Number($('tetris-score').textContent);
document.querySelector('[data-tetris-action="drop"]').click();
check('触控直接落底会更新分数', Number($('tetris-score').textContent) > beforeTouch);
['left','rotate','right','down'].forEach(action => {
  document.querySelector('[data-tetris-action="' + action + '"]').click();
});
check('左移 / 旋转 / 右移 / 加速四个触控按钮均可操作', runtimeErrors.length === 0);
const beforeKeys = Number($('tetris-score').textContent);
['ArrowLeft','ArrowUp','ArrowDown',' '].forEach(key => {
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles:true }));
});
check('键盘移动 / 旋转 / 加速 / 落底均可用', Number($('tetris-score').textContent) > beforeKeys);
check('触控按钮共五个', document.querySelectorAll('[data-tetris-action]').length === 5);
check('重新开始按钮存在', !!$('tetris-restart'));

// ===== 3. 游戏结束与排行榜 =====
window.finishTetrisGame();
await settle();
check('游戏结束显示结束遮罩', !$('tetris-overlay').classList.contains('hidden') &&
  $('tetris-overlay-title').textContent === '游戏结束');
check('游戏结束自动记录本局成绩', tetrisStore().records.length === 3 &&
  tetrisStore().records[0].score > 0 && tetrisStore().records[0].at > 0);
const finishedCount = tetrisStore().records.length;
window.finishTetrisGame();
check('同一局结束不会重复写入成绩', tetrisStore().records.length === finishedCount);
check('历史最高分按最高成绩保持', tetrisStore().best === 1200);
$('tetris-ranking-btn').click();
check('排行榜弹窗可打开', $('tetris-ranking-modal').classList.contains('show'));
check('排行榜按分数从高到低展示', document.querySelectorAll('#tetris-ranking-list .tetris-rank-row').length === 3 &&
  $('tetris-ranking-list').textContent.indexOf('1200') < $('tetris-ranking-list').textContent.indexOf('800'));
check('排行榜含得分、等级、消行与时间', /等级 \d+ · 消除 \d+ 行/.test($('tetris-ranking-list').textContent) &&
  /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test($('tetris-ranking-list').textContent));
window.handleBack();
check('返回键只关闭排行榜弹窗', !$('tetris-ranking-modal').classList.contains('show') && visible('tetris-view'));

// ===== 4. 重新开始与持久化 =====
$('tetris-restart').click();
check('重新开始后分数归零且遮罩隐藏', $('tetris-score').textContent === '0' &&
  $('tetris-overlay').classList.contains('hidden'));
window.tetrisRecordResult({ score:1500, lines:15, level:3 });
check('新最高分写入本地存储', tetrisStore().best === 1500 && tetrisStore().records[0].score === 1500);
check('页面最高分同步更新', $('tetris-best').textContent === '1500 分');
const persisted = JSON.parse(window.localStorage.getItem('guanji_tetris_v1'));
check('排行榜记录持久化且包含局数', persisted.records.length === 4 &&
  persisted.records.every(record => record.score >= 0 && record.at > 0));

// ===== 5. 返回生活工具 =====
window.handleBack();
check('游戏页返回键回到主界面并打开生活工具面板',
  visible('home-view') && !visible('tetris-view') && $('life-tools-modal').classList.contains('show'));
check('运行期间无未捕获异常', runtimeErrors.length === 0);

})().then(() => {
  console.log('\n===== 俄罗斯方块页面测试结果 =====');
  results.forEach(result => console.log(result));
  console.log('===== 结束 =====');
  process.exit(process.exitCode || 0);
});
