// 俄罗斯方块手机单屏布局：顶部信息/暂停、中部棋盘、左右手操作区、长按连发、落底单次与排行榜。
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
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const pointer = (button, type) => {
  const event = new window.Event(type, { bubbles:true, cancelable:true });
  button.dispatchEvent(event);
};

// 统计引擎调用次数，用于验证暂停与长按松手。
const proto = window.Tetris.Game.prototype;
let tickCount = 0, moveCount = 0, softDropCount = 0, hardDropCount = 0;
const originalTick = proto.tick;
const originalMove = proto.move;
const originalSoftDrop = proto.softDrop;
const originalHardDrop = proto.hardDrop;
const originalSpawn = proto.spawnPiece;
let spawnCount = 0, lastSpawnedType = null;
proto.tick = function(delta){ tickCount++; return originalTick.call(this, delta); };
proto.move = function(dx){ moveCount++; return originalMove.call(this, dx); };
proto.softDrop = function(){ softDropCount++; return originalSoftDrop.call(this); };
proto.hardDrop = function(){ hardDropCount++; return originalHardDrop.call(this); };
proto.spawnPiece = function(){
  const result = originalSpawn.call(this);
  spawnCount++;
  lastSpawnedType = this.current ? this.current.type : null;
  return result;
};
function previewType(){
  for(const cell of document.querySelectorAll('#tetris-next .tetris-next-cell')){
    const match = cell.className.match(/\bt-([IOTSZJL])\b/);
    if(match) return match[1];
  }
  return null;
}
function previewBlockCount(){
  let count = 0;
  for(const cell of document.querySelectorAll('#tetris-next .tetris-next-cell')){
    if(/\bt-([IOTSZJL])\b/.test(cell.className)) count++;
  }
  return count;
}

(async () => {
// ===== 1. 入口与三区结构 =====
$('life-tools-entry-btn').click();
check('生活工具面板可打开', $('life-tools-modal').classList.contains('show'));
check('生活工具面板包含俄罗斯方块入口', !!$('life-tool-tetris'));
$('life-tool-tetris').click();
check('从生活工具进入俄罗斯方块页面', visible('tetris-view') && !visible('home-view'));
check('进入游戏后使用单屏模式（body 锁定滚动）',
  document.body.classList.contains('tetris-mode') && html.includes('body.tetris-mode{overflow:hidden;}'));
check('游戏页高度使用 100dvh 单屏容器', /#tetris-view\{[^}]*100dvh/.test(html));
check('顶部信息条包含分数、等级、消行三项',
  document.querySelectorAll('.tetris-hud-stat').length === 3 &&
  $('tetris-score').textContent === '0' && $('tetris-level').textContent === '1' &&
  $('tetris-lines').textContent === '0');
check('暂停按钮位于顶部信息条右侧角落',
  $('tetris-pause').parentElement.classList.contains('tetris-hud') &&
  $('tetris-pause').parentElement.lastElementChild === $('tetris-pause'));
check('中部棋盘自动开始且遮罩隐藏',
  $('tetris-board').children.length === 200 && $('tetris-overlay').classList.contains('hidden'));
check('棋盘右侧存在独立的下一个方块预览区',
  !!$('tetris-next-panel') && $('tetris-next-panel').previousElementSibling === $('tetris-board-wrap') &&
  $('tetris-next-panel').parentElement.id === 'tetris-stage');
check('预览区含「下一个」标签与 4×4 图形格',
  document.querySelector('.tetris-next-label').textContent === '下一个' &&
  $('tetris-next').children.length === 16);
check('游戏开始后预览区立即显示四个有色方块',
  previewBlockCount() === 4 && !!previewType());
check('预览方块与棋盘使用同一套七种方块配色',
  ['I','O','T','S','Z','J','L'].every(type =>
    html.includes('.tetris-cell.t-' + type + ',.tetris-next-cell.t-' + type)));
check('底部左侧为左右移动两个按钮',
  document.querySelectorAll('.tetris-pad-left [data-tetris-action]').length === 2 &&
  !!document.querySelector('.tetris-pad-left [data-tetris-action="left"]') &&
  !!document.querySelector('.tetris-pad-left [data-tetris-action="right"]'));
check('底部右侧为旋转/下落/落底三个纵排按钮',
  document.querySelectorAll('.tetris-pad-right [data-tetris-action]').length === 3 &&
  !!document.querySelector('.tetris-pad-right [data-tetris-action="rotate"]') &&
  !!document.querySelector('.tetris-pad-right [data-tetris-action="down"]') &&
  !!document.querySelector('.tetris-pad-right [data-tetris-action="drop"]'));
check('操作按钮最小尺寸不小于 56px', /\.tetris-pad button\{[^}]*min-width:56px[^}]*min-height:56px/.test(html));
check('排行榜不在游戏主界面内', !$('tetris-best') && !$('tetris-recent') && !!$('tetris-ranking-modal'));

// ===== 2. 暂停 / 恢复 =====
await wait(120);
const previewBeforePause = previewType();
const beforePauseTicks = tickCount;
$('tetris-pause').click();
check('点击暂停后显示暂停遮罩', !$('tetris-overlay').classList.contains('hidden') &&
  $('tetris-overlay-title').textContent === '已暂停');
check('暂停后按钮变为继续图标', $('tetris-pause').textContent === '▶');
check('暂停后预览区保持当前方块', !!previewBeforePause && previewType() === previewBeforePause);
await wait(220);
check('暂停期间游戏循环停止，不会继续下落', tickCount === beforePauseTicks);
check('暂停期间预览区内容不变', previewType() === previewBeforePause);
$('tetris-pause').click();
check('恢复后遮罩隐藏且按钮恢复暂停图标',
  $('tetris-overlay').classList.contains('hidden') && $('tetris-pause').textContent === 'Ⅱ');
check('恢复后预览区仍保持原方块', previewType() === previewBeforePause);
const afterResumeTicks = tickCount;
await wait(180);
check('恢复后游戏循环继续', tickCount > afterResumeTicks);
$('tetris-pause').click();
await wait(30);
$('tetris-start').click();
const afterOverlayResumeTicks = tickCount;
await wait(160);
check('暂停遮罩中的「继续游戏」也能恢复', $('tetris-overlay').classList.contains('hidden') &&
  $('tetris-pause').textContent === 'Ⅱ' && tickCount > afterOverlayResumeTicks);

// ===== 3. 长按移动 / 长按软降 / 松手停止 =====
window.startTetrisGame();
check('重新开始后预览区随新一局重新初始化',
  $('tetris-next').children.length === 16 && previewBlockCount() === 4 && !!previewType());
const leftBtn = document.querySelector('[data-tetris-action="left"]');
let beforeHold = moveCount;
pointer(leftBtn, 'pointerdown');
await wait(280);
pointer(leftBtn, 'pointerup');
const afterLeftHold = moveCount;
check('按住左移持续移动', afterLeftHold - beforeHold >= 2);
await wait(180);
check('松开左移后立即停止', moveCount === afterLeftHold);

const rightBtn = document.querySelector('[data-tetris-action="right"]');
beforeHold = moveCount;
pointer(rightBtn, 'pointerdown');
await wait(260);
pointer(rightBtn, 'pointerup');
const afterRightHold = moveCount;
check('按住右移持续移动', afterRightHold - beforeHold >= 2);
await wait(180);
check('松开右移后立即停止', moveCount === afterRightHold);

const downBtn = document.querySelector('[data-tetris-action="down"]');
const beforeSoft = softDropCount;
pointer(downBtn, 'pointerdown');
await wait(260);
pointer(downBtn, 'pointerup');
const afterSoftHold = softDropCount;
check('按住下落持续软降', afterSoftHold - beforeSoft >= 2);
await wait(180);
check('松开下落立即停止软降', softDropCount === afterSoftHold);

// ===== 4. 落底单次与旋转 =====
const dropBtn = document.querySelector('[data-tetris-action="drop"]');
const beforeHard = hardDropCount;
dropBtn.click();
check('点击落底只触发一次', hardDropCount === beforeHard + 1);
dropBtn.click();
check('再次点击落底才触发第二次', hardDropCount === beforeHard + 2);
document.querySelector('[data-tetris-action="rotate"]').click();
check('旋转按钮可正常触发', runtimeErrors.length === 0);

// 连续多局核对：落底前看到的预览，必须等于本次实际生成的新当前方块。
let previewTotal = 0, previewMatched = 0;
for(let round = 0; round < 4; round++){
  window.startTetrisGame();
  await wait(25);
  for(let piece = 0; piece < 4; piece++){
    const expected = previewType();
    const spawnsBefore = spawnCount;
    const hardDropsBefore = hardDropCount;
    dropBtn.click();
    previewTotal++;
    if(expected &&
       hardDropCount === hardDropsBefore + 1 &&
       spawnCount === spawnsBefore + 1 &&
       lastSpawnedType === expected &&
       previewBlockCount() === 4){
      previewMatched++;
    }
  }
}
check('连续 4 局 16 次落底：预览与下一次实际生成完全一致',
  previewTotal === 16 && previewMatched === 16);

// ===== 5. 游戏结束记录与排行榜 =====
window.finishTetrisGame();
await wait(30);
check('游戏结束显示结束遮罩', !$('tetris-overlay').classList.contains('hidden') &&
  $('tetris-overlay-title').textContent === '游戏结束');
check('游戏结束自动记录本局成绩', tetrisStore().records.length === 3 &&
  tetrisStore().records[0].score >= 0 && tetrisStore().records[0].at > 0);
const finishedCount = tetrisStore().records.length;
window.finishTetrisGame();
check('同一局结束不会重复写入成绩', tetrisStore().records.length === finishedCount);
$('tetris-ranking-btn').click();
check('排行榜以独立弹窗展示', $('tetris-ranking-modal').classList.contains('show'));
check('排行榜按分数从高到低展示',
  document.querySelectorAll('#tetris-ranking-list .tetris-rank-row').length === 3 &&
  $('tetris-ranking-list').textContent.indexOf('1200') < $('tetris-ranking-list').textContent.indexOf('800'));
check('排行榜含得分、等级、消行与时间',
  /等级 \d+ · 消除 \d+ 行/.test($('tetris-ranking-list').textContent) &&
  /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test($('tetris-ranking-list').textContent));
window.handleBack();
check('返回键只关闭排行榜弹窗', !$('tetris-ranking-modal').classList.contains('show') && visible('tetris-view'));

// ===== 6. 重新开始与返回 =====
$('tetris-restart').click();
check('重新开始后分数归零且遮罩隐藏', $('tetris-score').textContent === '0' &&
  $('tetris-overlay').classList.contains('hidden'));
window.tetrisRecordResult({ score:1500, lines:15, level:3 });
check('新最高分写入本地存储', tetrisStore().best === 1500 && tetrisStore().records[0].score === 1500);
window.handleBack();
check('游戏返回后回到主界面并打开生活工具面板',
  visible('home-view') && !visible('tetris-view') && $('life-tools-modal').classList.contains('show'));
check('离开游戏后恢复页面滚动', !document.body.classList.contains('tetris-mode'));
check('运行期间无未捕获异常', runtimeErrors.length === 0);

})().then(() => {
  console.log('\n===== 俄罗斯方块单屏布局测试结果 =====');
  results.forEach(result => console.log(result));
  console.log('===== 结束 =====');
  process.exit(process.exitCode || 0);
});
