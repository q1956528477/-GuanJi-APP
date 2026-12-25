// 健身 ROI 已并入每日小记：此套保留健身模型兼容与主页面入口回归检查；完整读写由 test_energy.js 覆盖。
const fs=require('fs');
const path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync('www/index.html','utf8');
const virtualConsole=new VirtualConsole();
const errors=[];virtualConsole.on('jsdomError',e=>errors.push(e.message));virtualConsole.on('error',e=>errors.push(String(e)));
const dom=new JSDOM(html,{runScripts:'outside-only',url:'http://localhost/',pretendToBeVisual:true,virtualConsole});
const {window}=dom,{document}=window;window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const now=new Date(),pad=n=>String(n).padStart(2,'0'),today=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
const data={sessions:{[today]:[{id:'a',minutes:60,note:'卧推\n深蹲'},{id:'b',minutes:45,note:'有氧'}]},card:{price:2920,periodStart:'2026-01-01',expiry:'2027-08-08',defaultMinutes:60}};
window.localStorage.setItem('guanji_gym_v1',JSON.stringify(data));
window.localStorage.setItem('guanji_data_v1',JSON.stringify({records:{[today]:{content:'小记',mood:'calm',score:66,note:'旧备注'}},settings:{remindTime:'',lowThreshold:40}}));
['bazi.bundle.js','liuyao.bundle.js','notify.bundle.js','native.bundle.js','tetris.bundle.js'].forEach(file=>window.eval(fs.readFileSync(path.join('www',file),'utf8')));
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(x=>x[1].trim()).at(-1)[1];window.eval(inline);
const results=[];function check(name,ok){results.push((ok?'✅ ':'❌ ')+name);if(!ok)process.exitCode=1;}
const $=id=>document.getElementById(id);
check('健身 ROI 不再占独立顶级页面/生活工具入口',!$('gym-view')&&!$('life-tool-gym'));
check('统一每日小记入口保留健身统计摘要和设置',!!$('notes-entry')&&!!$('daily-stats-toggle')&&!!$('gym-config-save'));
check('旧 guanji_gym_v1 多条训练及健身卡设置可读取',window.localStorage.getItem('guanji_gym_v1')===JSON.stringify(data));
check('旧 guanji_data_v1 小记、心情与旧字段完整保留',JSON.parse(window.localStorage.getItem('guanji_data_v1')).records[today].score===66&&JSON.parse(window.localStorage.getItem('guanji_data_v1')).records[today].note==='旧备注');
$('notes-entry').click();
check('从每日小记直接进入统一记录主页',!$('notes-view').classList.contains('hidden'));
check('日历以日期合并展示心情、小记及训练',document.querySelector('#notes-calendar [data-date="'+today+'"] .daily-gym-mark')&&document.querySelector('#notes-calendar [data-date="'+today+'"] .daily-mood-mark'));
check('统计兼容多条训练累计', $('daily-month-count').textContent.includes('2次')&&$('daily-month-minutes').textContent==='1小时45分钟');
check('运行期间无未捕获异常',errors.length===0);
console.log('\n===== 健身 ROI 统一入口回归 =====');results.forEach(x=>console.log(x));console.log('===== 结束 =====');process.exit(process.exitCode||0);
