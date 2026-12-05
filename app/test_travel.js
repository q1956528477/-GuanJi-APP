// 生活工具入口 + 出差/旅行清单：模板持久化、切换、编辑、排序、实例隔离、勾选进度、重置与返回栈。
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
const seedEnergy = JSON.stringify({
  records: { [todayKey]: { score: 66, note: '既有数据', sleepTime:'23:00', wakeTime:'07:00', updatedAt:1 } },
  settings: { remindTime:'', lowThreshold:40 }
});
const seedGym = JSON.stringify({ sessions: { [todayKey]: { minutes: 60 } } });
window.localStorage.setItem('guanji_data_v1', seedEnergy);
window.localStorage.setItem('guanji_gym_v1', seedGym);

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
const settle = () => new Promise(resolve => setTimeout(resolve, 30));
const travelStore = () => JSON.parse(window.localStorage.getItem('guanji_travel_v1') || 'null');
const currentTemplate = () => {
  const data = travelStore();
  return data && data.templates.find(item => item.id === data.activeTemplateId);
};
const inputText = value => {
  const input = $('text-prompt-input');
  input.value = value;
  input.dispatchEvent(new window.Event('input', { bubbles:true }));
};
const chooseTemplate = id => {
  const select = $('travel-template-select');
  select.value = id;
  select.dispatchEvent(new window.Event('change', { bubbles:true }));
};
const setTab = name => {
  document.querySelector('#travel-tabs [data-travel-tab="' + name + '"]').click();
};
const toggleItem = index => {
  const input = document.querySelector('[data-travel-check="' + index + '"]');
  input.checked = true;
  input.dispatchEvent(new window.Event('change', { bubbles:true }));
};

(async () => {
// ===== 1. 生活工具入口 =====
const entry = $('life-tools-entry-btn');
check('右上角入口存在且文案为「生活工具」', !!entry && entry.textContent === '生活工具');
check('旧「健身房Roi」直入口已移除', !$('gym-entry-btn'));
entry.click();
check('点击入口打开生活工具面板且不直接进入健身房',
  $('life-tools-modal').classList.contains('show') && visible('home-view') && !visible('gym-view'));
check('面板至少包含健身房 ROI、出差 / 旅行清单与俄罗斯方块',
  !!$('life-tool-gym') && !!$('life-tool-travel') && !!$('life-tool-tetris'));
check('生活工具列表由统一工具数组渲染，可继续扩展',
  document.querySelectorAll('.life-tool-item').length === 3 &&
  !!document.querySelector('#life-tools-list [data-life-tool="gym"]'));
window.handleBack();
check('返回键关闭生活工具面板且主界面不动',
  !$('life-tools-modal').classList.contains('show') && visible('home-view'));

entry.click();
$('life-tool-travel').click();
check('从生活工具可进入出差 / 旅行清单',
  visible('travel-view') && !visible('home-view') && !$('life-tools-modal').classList.contains('show'));
check('清单页是独立顶级视图，未嵌套在其它 view 中',
  !$('travel-view').closest('#home-view, #energy-view, #energy-history-view, #gym-view, #liuyao-view, #bazi-form-view, #bazi-records-view, #bazi-info-view, #req-view, #liuyao-history-view'));

// ===== 2. 常驻模板与多模板 =====
const templateSelect = $('travel-template-select');
const templateOptions = [...templateSelect.options].map(option => option.textContent);
check('至少提供常驻、出差、旅行三套模板',
  templateOptions.length >= 3 &&
  templateOptions.some(text => text.includes('常驻清单')) &&
  templateOptions.some(text => text.includes('出差清单')) &&
  templateOptions.some(text => text.includes('旅行清单')));
check('首次打开默认选中常驻模板', templateSelect.value === 'default');
check('常驻模板默认条目正确加载', $('travel-instance-panel').textContent.includes('身份证') &&
  $('travel-instance-panel').textContent.includes('洗漱用品'));
check('未创建实例时展示模板预览与创建按钮',
  $('travel-instance-panel').textContent.includes('模板预览') && !!$('travel-create-btn'));

// ===== 3. 常驻模板编辑与持久化 =====
setTab('template');
check('模板设置页显示模板名称与条目', !!$('travel-template-name') &&
  $('travel-template-panel').textContent.includes('身份证'));
const nameInput = $('travel-template-name');
nameInput.value = '我的常驻清单';
nameInput.dispatchEvent(new window.Event('input', { bubbles:true }));
check('修改模板名称后立即落盘', currentTemplate().name === '我的常驻清单' &&
  $('travel-template-select').selectedOptions[0].textContent.includes('我的常驻清单'));

$('travel-add-item').click();
check('添加条目复用项目自绘文本弹窗', $('text-prompt-modal').classList.contains('show'));
inputText('转换插头');
$('text-prompt-ok').click();
await settle();
check('新增条目已落盘', currentTemplate().items.some(item => item.text === '转换插头') &&
  currentTemplate().items.length === 11);
check('模板编辑不会凭空创建清单实例', travelStore().instance === null);

let addedIndex = currentTemplate().items.findIndex(item => item.text === '转换插头');
const moveUp = [...document.querySelectorAll('#travel-template-panel [data-travel-move="-1"]')]
  .find(button => Number(button.dataset.travelIndex) === addedIndex);
moveUp.click();
const afterMove = currentTemplate().items;
check('条目上移后顺序已持久化',
  afterMove[addedIndex - 1].text === '转换插头' && afterMove[addedIndex].text === '洗漱用品');

addedIndex = currentTemplate().items.findIndex(item => item.text === '转换插头');
const editButton = [...document.querySelectorAll('#travel-template-panel [data-travel-edit]')]
  .find(button => Number(button.dataset.travelEdit) === addedIndex);
editButton.click();
inputText('国际转换插头');
$('text-prompt-ok').click();
await settle();
check('修改条目后文本已落盘', currentTemplate().items.some(item => item.text === '国际转换插头') &&
  !currentTemplate().items.some(item => item.text === '转换插头'));

addedIndex = currentTemplate().items.findIndex(item => item.text === '国际转换插头');
const deleteButton = [...document.querySelectorAll('#travel-template-panel [data-travel-delete]')]
  .find(button => Number(button.dataset.travelDelete) === addedIndex);
deleteButton.click();
check('删除条目后已落盘', !currentTemplate().items.some(item => item.text === '国际转换插头') &&
  currentTemplate().items.length === 10);

const reloaded = window.travelLoad();
check('重新读取存储后模板名称与条目仍保持最新',
  reloaded.templates.find(item => item.id === 'default').name === '我的常驻清单' &&
  reloaded.templates.find(item => item.id === 'default').items.length === 10);

// ===== 4. 切换模板 =====
chooseTemplate('business');
check('切换后当前模板为出差清单', $('travel-template-select').value === 'business' &&
  $('travel-template-summary').textContent.includes('出差清单'));
check('切换后模板内容正确对应出差场景',
  $('travel-template-panel').textContent.includes('笔记本电脑') &&
  $('travel-template-panel').textContent.includes('会议资料'));
chooseTemplate('travel');
check('切换后模板内容正确对应旅行场景',
  $('travel-template-panel').textContent.includes('护照 / 签证') &&
  $('travel-template-panel').textContent.includes('酒店确认单'));
chooseTemplate('business');

// ===== 5. 创建清单实例、勾选、进度与重置 =====
setTab('instance');
check('创建前预览对应所选出差模板', $('travel-instance-panel').textContent.includes('工牌') &&
  $('travel-instance-panel').textContent.includes('报销凭证袋'));
$('travel-create-btn').click();
let instance = travelStore().instance;
check('可以基于所选模板创建清单实例', !!instance && instance.templateId === 'business' &&
  instance.items.length === 12 && instance.items.every(item => item.done === false));
check('创建后进度从 0 开始', $('travel-instance-panel').textContent.includes('0 / 12 项已准备'));
toggleItem(0);
check('勾选第一项后进度变为 1 / 12', $('travel-instance-panel').textContent.includes('1 / 12 项已准备') &&
  travelStore().instance.items[0].done === true);
toggleItem(1);
check('勾选第二项后进度与落盘同步', $('travel-instance-panel').textContent.includes('2 / 12 项已准备') &&
  travelStore().instance.items[1].done === true);
check('进度条宽度按完成比例更新',
  document.querySelector('#travel-instance-panel .travel-progress i').getAttribute('style').includes('17%'));
$('travel-reset-btn').click();
instance = travelStore().instance;
check('一键重置恢复初始状态且进度归零',
  instance.items.length === 12 && instance.items.every(item => item.done === false) &&
  $('travel-instance-panel').textContent.includes('0 / 12 项已准备'));

// ===== 6. 模板编辑不影响已创建实例 =====
setTab('template');
$('travel-add-item').click();
inputText('隔离测试条目');
$('text-prompt-ok').click();
await settle();
check('出差模板新增条目后模板变为 13 项', currentTemplate().items.length === 13 &&
  currentTemplate().items.some(item => item.text === '隔离测试条目'));
check('已创建清单实例仍保持创建时的 12 项', travelStore().instance.items.length === 12 &&
  !travelStore().instance.items.some(item => item.text === '隔离测试条目'));
check('实例初始快照未被模板编辑改写', travelStore().instance.initialItems.length === 12);
setTab('instance');
$('travel-reset-btn').click();
check('重置仍使用实例自己的初始快照，不吸收模板新增项',
  travelStore().instance.items.length === 12 &&
  !travelStore().instance.items.some(item => item.text === '隔离测试条目'));

// ===== 7. 切换模板不破坏已创建实例，并给出明确提示 =====
chooseTemplate('travel');
check('切换模板后已创建清单仍保留出差模板来源',
  travelStore().instance.templateId === 'business' && travelStore().instance.items.length === 12);
check('实例与当前模板不同时给出切换提示',
  $('travel-instance-panel').textContent.includes('当前选择的是「旅行清单」模板') &&
  $('travel-instance-panel').textContent.includes('来自「出差清单」'));
check('切换模板后旅行模板内容仍正确可编辑',
  $('travel-template-panel').textContent.includes('护照 / 签证'));

// ===== 8. 重新进入清单后的状态 =====
toggleItem(2);
check('重新进入前清单已勾选一项', travelStore().instance.items[2].done === true);
window.showView('home');
window.openTravelList();
check('重新进入清单默认加载常驻模板', $('travel-template-select').value === 'default' &&
  $('travel-template-summary').textContent.includes('我的常驻清单'));
check('重新进入后模板编辑内容仍持久化', currentTemplate().name === '我的常驻清单' &&
  currentTemplate().items.length === 10);
check('重新进入后清单实例与勾选状态仍在', travelStore().instance.items.length === 12 &&
  travelStore().instance.items[2].done === true);

// ===== 9. 数据隔离与脏数据降级 =====
check('清单使用独立存储键 guanji_travel_v1', !!window.localStorage.getItem('guanji_travel_v1'));
check('既有精力数据未被改动', window.localStorage.getItem('guanji_data_v1') === seedEnergy);
check('既有健身房数据未被改动', window.localStorage.getItem('guanji_gym_v1') === seedGym);
const saved = travelStore();
const businessOnly = saved && saved.templates.find(item => item.id === 'business');
window.localStorage.setItem('guanji_travel_v1', '{ 坏 JSON');
const fallback = window.travelLoad();
check('非法 JSON 不抛错并回退到常驻模板', fallback.templates.some(item => item.id === 'default') &&
  fallback.activeTemplateId === 'default' && fallback.instance === null);
window.localStorage.setItem('guanji_travel_v1', JSON.stringify({
  version:1, activeTemplateId:'business', templates:businessOnly ? [businessOnly] : [], instance:null
}));
const repaired = window.travelLoad();
check('缺少常驻模板时自动补回，已有模板不丢失',
  repaired.templates.some(item => item.id === 'default') &&
  (!businessOnly || repaired.templates.some(item => item.id === 'business')));

// ===== 10. 返回栈 =====
$('travel-back').click();
check('清单页左上角返回主界面', visible('home-view') && !visible('travel-view'));
entry.click();
check('生活工具面板可重复打开', $('life-tools-modal').classList.contains('show'));
window.handleBack();
check('返回键关闭生活工具面板', !$('life-tools-modal').classList.contains('show'));
check('运行期间无未捕获异常', runtimeErrors.length === 0);

})().then(() => {
  console.log('\n===== 生活工具 / 出差旅行清单测试结果 =====');
  results.forEach(result => console.log(result));
  console.log('===== 结束 =====');
  process.exit(process.exitCode || 0);
});
