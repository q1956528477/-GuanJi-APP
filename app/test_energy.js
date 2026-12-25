// 每日小记：日历唯一入口、文字/心情保存与回看、历史日期、旧备注兼容、返回栈。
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

const pad = n => String(n).padStart(2, '0');
const now = new Date();
const todayKey = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
const past = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1));
if(now.getDate() === 1) past.setDate(0);
const pastKey = past.getFullYear() + '-' + pad(past.getMonth() + 1) + '-' + pad(past.getDate());
const seed = {
  records: {
    [pastKey]: {
      score: 88, note: '旧版精力备注内容', sleepTime: '23:00', wakeTime: '07:00', updatedAt: 1
    }
  },
  settings: { remindTime:'', lowThreshold:40 }
};
const gymSeed = {sessions:{
  [todayKey]:[{id:'today-workout-a',minutes:60,note:'上肢训练\n深蹲辅助',createdAt:5,updatedAt:6},{id:'today-workout-b',minutes:30,note:'椭圆机',createdAt:7,updatedAt:8}],
  [pastKey]:{minutes:45,note:'旧版训练备注'}
},card:{price:3600,periodStart:'2026-01-01',expiry:'2027-08-08',defaultMinutes:45}};
window.localStorage.setItem('guanji_data_v1', JSON.stringify(seed));
window.localStorage.setItem('guanji_gym_v1', JSON.stringify(gymSeed));

['bazi.bundle.js', 'liuyao.bundle.js', 'notify.bundle.js', 'native.bundle.js'].forEach(file => {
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
const store = () => JSON.parse(window.localStorage.getItem('guanji_data_v1'));
const cell = dateStr => document.querySelector('#notes-calendar .note-month-day[data-date="' + dateStr + '"]');
function openMonth(year, month){
  window.eval('notesYear = ' + year + '; notesMonth = ' + month + '; renderNotesView();');
}
function setMood(id){
  const button = document.querySelector('#note-mood-list [data-note-mood="' + id + '"]');
  button.click();
}
function saveNote(text, mood){
  if(mood) setMood(mood);
  $('note-content').value = text;
  $('daily-save-record').click();
}

// ===== 1. 首页与模块入口 =====
check('首页「每日精力」大卡已替换为「每日小记」入口',
  !!$('notes-entry') && !$('hero-score') && $('notes-entry').textContent.includes('每日小记'));
check('功能模块中不再有「精力状态」，改为「每日小记」',
  ![...document.querySelectorAll('.mod-card .t')].some(el => el.textContent === '精力状态') &&
  [...document.querySelectorAll('.mod-card .t')].some(el => el.textContent === '每日小记'));
$('notes-entry').click();
check('点击首页入口进入每日小记页', visible('notes-view') && !visible('home-view'));
check('小记页使用唯一月历，健身统计摘要紧凑并可折叠',
  !!$('notes-calendar') && !!$('daily-stats-toggle') && !!$('gym-config-save') &&
  document.querySelectorAll('#notes-view .cal-day').length === 0 &&
  !$('notes-view').textContent.includes('精力分数'));

// ===== 2. 日历 =====
check('默认展示当前月', $('notes-month').textContent === now.getFullYear() + '年' + (now.getMonth() + 1) + '月');
check('月历周一为首日', [...document.querySelectorAll('#notes-view .energy-history-weekday')].map(el => el.textContent).join('') === '一二三四五六日');
const dayCells = [...document.querySelectorAll('#notes-calendar .note-month-day')];
check('月历按当月天数渲染并保持 7 列',
  dayCells.length === new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() &&
  (dayCells.length + document.querySelectorAll('#notes-calendar .energy-month-blank').length) % 7 === 0);
check('今天高亮', !!cell(todayKey) && cell(todayKey).classList.contains('today'));

// ===== 3. 今日小记：文字 + 心情 =====
cell(todayKey).click();
check('点击日期打开小记弹窗', $('note-modal').classList.contains('show'));
check('统一详情提供六种心情', document.querySelectorAll('#note-mood-list [data-note-mood]').length === 6);
check('小记内容为多行文本框且同一详情包含健身输入', $('note-content').tagName === 'TEXTAREA' && $('gym-duration-input').tagName === 'INPUT' && $('gym-session-note').tagName === 'TEXTAREA');
check('历史多条训练记录均保留并可选择', document.querySelectorAll('#note-modal-body [data-gym-session]').length === 2 && $('gym-session-note').value === '上肢训练\n深蹲辅助');
saveNote('今天很平静\n读了一会儿书', 'calm');
check('保存后弹窗关闭', !$('note-modal').classList.contains('show'));
let saved = store().records[todayKey];
check('日期、文字与心情准确落盘', saved.content === '今天很平静\n读了一会儿书' && saved.mood === 'calm');
check('日历格显示心情、小记及两条健身标记',
  cell(todayKey).textContent.includes('😌') &&
  !!cell(todayKey).querySelector('.daily-note-mark') &&
  cell(todayKey).querySelectorAll('.daily-gym-mark').length === 1 &&
  cell(todayKey).textContent.includes('🏋2'));

cell(todayKey).click();
check('再次打开可回显文字', $('note-content').value === '今天很平静\n读了一会儿书');
check('再次打开可回显心情', document.querySelector('#note-mood-list [data-note-mood="calm"]').classList.contains('active'));
check('仅保存小记时同日多条训练保持不变', JSON.parse(window.localStorage.getItem('guanji_gym_v1')).sessions[todayKey].length === 2 && JSON.parse(window.localStorage.getItem('guanji_gym_v1')).sessions[todayKey][0].note === '上肢训练\n深蹲辅助');
saveNote('改成了开心的一天', 'happy');
saved = store().records[todayKey];
check('修改文字与心情后持久化', saved.content === '改成了开心的一天' && saved.mood === 'happy');
check('日历心情同步更新', cell(todayKey).textContent.includes('😄'));
check('健身月度摘要按当前月三条训练统计 135 分钟', $('daily-month-count').textContent.includes('3次') && $('daily-month-minutes').textContent === '2小时15分钟');
check('健身卡设置读取旧数据并区分卡周期成本', $('gym-card-price').value === '3600' && $('gym-period-start').value === '2026-01-01' && $('daily-cost-label').textContent.includes('卡周期'));

// ===== 4. 历史日期与旧备注兼容 =====
openMonth(past.getFullYear(), past.getMonth() + 1);
check('可翻到历史月份', $('notes-month').textContent === past.getFullYear() + '年' + (past.getMonth() + 1) + '月');
cell(pastKey).click();
check('历史日期可打开小记', $('note-modal').classList.contains('show'));
check('旧版精力备注可兼容显示为小记内容', $('note-content').value === '旧版精力备注内容');
saveNote('历史日期的新小记', 'low');
saved = store().records[pastKey];
check('历史日期文字与心情保存正确', saved.content === '历史日期的新小记' && saved.mood === 'low');
check('旧数据字段未被覆盖', saved.score === 88 && saved.sleepTime === '23:00' && saved.wakeTime === '07:00');
check('今天与历史日期数据不串位',
  store().records[todayKey].content === '改成了开心的一天' &&
  store().records[pastKey].content === '历史日期的新小记');
check('历史日期的独立训练备注保留且可同时联查', JSON.parse(window.localStorage.getItem('guanji_gym_v1')).sessions[pastKey][0].note === '旧版训练备注');

// 单独删除某类记录不影响同日其他记录。
cell(pastKey).click();
const pastGymId = document.querySelector('#note-modal-body [data-gym-session]').dataset.gymSession;
document.querySelector('#note-modal-body [data-delete-gym="' + pastGymId + '"]').click();
check('删除健身记录不影响同日小记/心情/旧精力字段', store().records[pastKey].content === '历史日期的新小记' && store().records[pastKey].mood === 'low' && store().records[pastKey].score === 88 && JSON.parse(window.localStorage.getItem('guanji_gym_v1')).sessions[pastKey] === undefined);
$('note-modal-close').click();

// 未来日期不可编辑
openMonth(now.getFullYear(), now.getMonth() + 1);
const futureCell = [...document.querySelectorAll('#notes-calendar .note-month-day.future')][0];
if(futureCell) futureCell.click();
check('未来日期点击不打开编辑弹窗', !$('note-modal').classList.contains('show'));

// ===== 5. 月历导航与返回栈 =====
const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
$('notes-prev').click();
check('可以查看上一月',
  $('notes-month').textContent === prevMonth.getFullYear() + '年' + (prevMonth.getMonth() + 1) + '月');
$('notes-next').click();
check('可以回到当前月', $('notes-month').textContent === now.getFullYear() + '年' + (now.getMonth() + 1) + '月');
check('当前月不能进入未来月', $('notes-next').disabled === true);
cell(todayKey).click();
window.handleBack();
check('返回键先关闭小记弹窗、页面不动',
  !$('note-modal').classList.contains('show') && visible('notes-view'));
window.handleBack();
check('再次返回才离开每日小记页', visible('home-view') && !visible('notes-view'));

// ===== 6. 数据隔离与运行时 =====
check('数据仍保存在既有 guanji_data_v1 键', !!window.localStorage.getItem('guanji_data_v1'));
check('备份/恢复与提醒入口保留', !!$('notes-backup-btn') && !!$('notes-restore-btn') && !!$('notes-remind-btn'));
check('运行期间无未捕获异常', runtimeErrors.length === 0);

console.log('\n===== 每日小记测试结果 =====');
results.forEach(result => console.log(result));
console.log('===== 结束 =====');
process.exit(process.exitCode || 0);
