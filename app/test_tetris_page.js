// Android 手机竖屏纯按钮俄罗斯方块：布局、双指、松手清理、暂停/前后台、返回确认与排行榜。
const fs=require('fs');
const path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync('www/index.html','utf8');
const virtualConsole=new VirtualConsole();const runtimeErrors=[];virtualConsole.on('jsdomError',e=>runtimeErrors.push(e.detail&&e.detail.stack||e.message));virtualConsole.on('error',e=>runtimeErrors.push(String(e)));
const dom=new JSDOM(html,{runScripts:'outside-only',url:'http://localhost/',pretendToBeVisual:true,virtualConsole});
const {window}=dom,{document}=window;window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const seededAt=Date.now()-86400000;window.localStorage.setItem('guanji_tetris_v1',JSON.stringify({best:1200,records:[{score:1200,lines:12,level:2,at:seededAt},{score:800,lines:8,level:1,at:seededAt-3600000}]}));
['bazi.bundle.js','liuyao.bundle.js','notify.bundle.js','native.bundle.js','tetris.bundle.js'].forEach(file=>window.eval(fs.readFileSync(path.join('www',file),'utf8')));
const source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(x=>x[1].trim()).at(-1)[1];window.eval(source);
const results=[];function check(name,ok){results.push((ok?'✅ ':'❌ ')+name);if(!ok)process.exitCode=1;}
const $=id=>document.getElementById(id),visible=id=>!$(id).classList.contains('hidden'),store=()=>JSON.parse(window.localStorage.getItem('guanji_tetris_v1')||'{"best":0,"records":[]}'),wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function pointer(button,type,pointerId){const event=new window.Event(type,{bubbles:true,cancelable:true});Object.defineProperty(event,'pointerId',{value:pointerId});Object.defineProperty(event,'pointerType',{value:'touch'});button.dispatchEvent(event);}
const proto=window.Tetris.Game.prototype;let tickCount=0,pausedTicks=0,enginePausedWrites=[],moveCount=0,softDropCount=0,hardDropCount=0,spawnCount=0,lastSpawnedType=null;
const originals={tick:proto.tick,move:proto.move,softDrop:proto.softDrop,hardDrop:proto.hardDrop,spawnPiece:proto.spawnPiece,rotate:proto.rotate};
let rotateCount=0;proto.rotate=function(direction){rotateCount++;return originals.rotate.call(this,direction);};
proto.tick=function(d){tickCount++;if(this.paused)pausedTicks++;return originals.tick.call(this,d)};
Object.defineProperty(proto,'paused',{configurable:true,get(){return this.__paused||false;},set(value){this.__paused=!!value;enginePausedWrites.push(!!value);}});proto.move=function(dx){moveCount++;return originals.move.call(this,dx)};proto.softDrop=function(){softDropCount++;return originals.softDrop.call(this)};proto.hardDrop=function(){hardDropCount++;return originals.hardDrop.call(this)};proto.spawnPiece=function(){const result=originals.spawnPiece.call(this);spawnCount++;lastSpawnedType=this.current?this.current.type:null;return result;};
function previewType(){for(const cell of document.querySelectorAll('#tetris-next .tetris-next-cell')){const m=cell.className.match(/\bt-([IOTSZJL])\b/);if(m)return m[1]}return null;}
function previewBlocks(){return [...document.querySelectorAll('#tetris-next .tetris-next-cell')].filter(x=>/\bt-([IOTSZJL])\b/.test(x.className)).length;}
(async()=>{
  // 1) 首页布局与直接导航。
  const grid=document.getElementById('module-grid'),bazi=grid.querySelector('[data-module="bazi"]'),liuyao=grid.querySelector('[data-module="liuyao"]'),tetris=grid.querySelector('[data-module="tetris"]');
  check('主页面俄罗斯方块入口卡位于六爻右侧、八字下方',!!tetris&&tetris.dataset.module==='tetris'&&html.includes('.home-module-grid .mod-card[data-module="bazi"]{order:1;}')&&html.includes('.home-module-grid .mod-card[data-module="liuyao"]{order:2;}')&&html.includes('.home-module-grid .mod-card[data-module="tetris"]{order:3;}'));
check('首页模块没有每日小记重复卡片',!grid.querySelector('[data-module="notes"]'));
  check('俄罗斯方块不再出现在生活工具面板数组',!window.LIFE_TOOLS||!window.LIFE_TOOLS.some(x=>x.id==='tetris'));
  tetris.click();check('点击首页游戏卡直接进入游戏页',visible('tetris-view')&&!visible('home-view'));
  check('顶部统计、中部棋盘预告和底部按钮齐全',document.querySelectorAll('.tetris-hud-stat').length===3&&$('tetris-board').children.length===200&&$('tetris-next').children.length===16&&document.querySelectorAll('.tetris-pad [data-tetris-action]').length===5);
  check('重新开始和排行榜位于下一个方块预告下方且为两个独立按钮',$('tetris-restart').parentElement===$('tetris-next-panel')&&$('tetris-ranking-btn').parentElement===$('tetris-next-panel')&&$('tetris-next').nextElementSibling===$('tetris-restart')&&$('tetris-restart').nextElementSibling===$('tetris-ranking-btn')&&!document.querySelector('.tetris-bottom-links'));
  $('tetris-ranking-btn').click();check('排行榜按钮仍打开排行榜弹窗',$('tetris-ranking-modal').classList.contains('show'));$('tetris-ranking-close').click();check('排行榜弹窗仍可关闭',!$('tetris-ranking-modal').classList.contains('show'));
check('旋转位于左侧移动区上方，左右键位于下排，右区只有软降和硬降',html.includes('.tetris-pad-left [data-tetris-action="rotate"]{grid-column:1 / 3;grid-row:1;')&&html.includes('.tetris-pad-left [data-tetris-action="left"]{grid-column:1;grid-row:2;')&&html.includes('.tetris-pad-right{min-width:112px;display:grid;grid-template-rows:repeat(2,50px);'));
  check('预告开始显示且图形由标准方块格构成',previewType()!=null&&previewBlocks()===4);
  check('纯按钮控制无棋盘点击/触摸/手势控制监听',!$('tetris-board').onclick&&!$('tetris-board').ontouchstart&&!$('tetris-board').onpointerdown);
  check('排行榜保持独立弹窗',!!$('tetris-ranking-modal')&&!$('tetris-recent'));

  // 2) Pause/resume，包括预告冻结。
  await wait(70);const frozen=previewType(),ticks=tickCount;$('tetris-pause').click();await wait(180);
  check('暂停后停止帧循环并保持预告',tickCount===ticks&&previewType()===frozen&&$('tetris-pause').textContent==='▶');
  $('tetris-start').click();const resumedTicks=tickCount;await wait(130);check('继续按钮恢复原局且不补算暂停时间',tickCount>resumedTicks&&$('tetris-overlay').classList.contains('hidden'));

  // 3) 多指并行与按 pointerId 分别释放。
  window.startTetrisGame();const left=document.querySelector('[data-tetris-action="left"]'),down=document.querySelector('[data-tetris-action="down"]');
  const moves0=moveCount,soft0=softDropCount;pointer(left,'pointerdown',11);pointer(down,'pointerdown',22);await wait(260);const bothMove=moveCount,bothSoft=softDropCount;pointer(down,'pointerup',22);await wait(150);const afterDownRelease=moveCount;pointer(left,'pointerup',11);const afterBothRelease=moveCount;await wait(150);
  check('左移与软降双指同时持续响应',bothMove-moves0>=2&&bothSoft-soft0>=2);
  check('释放软降触点不打断左移，释放左移后立即停',afterDownRelease>bothMove&&afterBothRelease===afterDownRelease&&moveCount===afterBothRelease);
  pointer(left,'pointerdown',31);await wait(240);const beforeCancel=moveCount;pointer(left,'pointercancel',31);await wait(120);check('pointercancel 清理对应长按定时器',moveCount===beforeCancel);

  // 4) 直接落底一次、旋转按下立即执行，hold > 1.5s 仍不会硬降。
  window.startTetrisGame();const drop=document.querySelector('[data-tetris-action="drop"]'),rotate=document.querySelector('[data-tetris-action="rotate"]'),hard0=hardDropCount;pointer(drop,'pointerdown',41);check('落底 pointerdown 立即只触发一次',hardDropCount===hard0+1);await wait(60);pointer(drop,'pointerup',41);await wait(80);check('落底触点没有重复硬降',hardDropCount===hard0+1);
  const rotateBefore=rotateCount;pointer(rotate,'pointerdown',51);pointer(rotate,'pointerup',51);check('旋转按下即响应一次且抬手释放触点',rotateCount===rotateBefore+1&&!rotate.classList.contains('is-held'));
  window.startTetrisGame();const hardBeforeLong=hardDropCount;pointer(down,'pointerdown',61);await wait(1600);pointer(down,'pointerup',61);check('软降按住超过 1.5 秒仍不会触发硬降',hardDropCount===hardBeforeLong);
  window.startTetrisGame();const hardBeforeRepeat=hardDropCount;for(const pointerId of [71,72,73]){pointer(drop,'pointerdown',pointerId);pointer(drop,'pointerup',pointerId);}check('连续多次点击落底每次都能生效且抬手后清理触点',hardDropCount===hardBeforeRepeat+3&&!drop.classList.contains('is-held'));
  window.startTetrisGame();pointer(drop,'pointerdown',81);pointer(drop,'pointercancel',81);const hardAfterCancel=hardDropCount;pointer(drop,'pointerdown',82);pointer(drop,'pointerup',82);check('落底触点被取消后下一次点击仍能落底',hardDropCount===hardAfterCancel+1);

  // 5) 后台与暂停接口检查：页面/Android 原生生命周期均会清理 hold 并调用暂停。
  check('DOM 与 Android 原生后台监听已连接统一暂停路径',html.includes("document.addEventListener('visibilitychange'")&&html.includes("window.addEventListener('blur'")&&html.includes('Native.onAppStateChange')&&html.includes('clearTetrisHold()'));
  window.startTetrisGame();window.pauseTetrisGame('manual');check('后台暂停保留预告并显示继续控件',!!previewType()&&!$('tetris-overlay').classList.contains('hidden')&&$('tetris-pause').textContent==='▶');$('tetris-pause').click();check('用户主动恢复可继续运行',$('tetris-overlay').classList.contains('hidden'));


  // 6) 四局 16 次预告一致。
  let total=0,matched=0;for(let round=0;round<4;round++){window.startTetrisGame();for(let piece=0;piece<4;piece++){const expected=previewType(),spawn0=spawnCount,drop0=hardDropCount;drop.click();total++;if(expected&&spawnCount===spawn0+1&&lastSpawnedType===expected&&hardDropCount===drop0+1&&previewBlocks()===4)matched++;}}
  check('连续四局 16 次落底均与实际生成一致',total===16&&matched===16);

  // 7) 成绩和导航确认。
  window.finishTetrisGame();check('对局结束只保存一条本局成绩',store().records.length===3);window.finishTetrisGame();check('重复 finish 回调不会重复记录',store().records.length===3);
  window.startTetrisGame();window.backFromTetris();check('有进行中对局返回时暂停并弹出确认',$('tetris-abandon-modal').classList.contains('show')&&$('tetris-pause').textContent==='▶');
  $('tetris-abandon-stay').click();check('选择继续留在原游戏',visible('tetris-view')&&$('tetris-overlay').classList.contains('hidden')&&!$('tetris-abandon-modal').classList.contains('show'));

  window.backFromTetris();$('tetris-abandon-leave').click();check('确认离开回主页面，不经生活工具中转',visible('home-view')&&!visible('tetris-view')&&!$('life-tools-modal').classList.contains('show'));
  check('游戏返回后滚动与模式恢复',!document.body.classList.contains('tetris-mode'));
  console.log('\n===== Android 竖屏纯按钮游戏测试 =====');results.forEach(x=>console.log(x));console.log('===== 结束 =====');process.exit(process.exitCode||0);
})();
