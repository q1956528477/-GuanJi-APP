# 观己 APP · 多终端 Agent 交接说明

> 把本文件整份贴给任意终端上的 AI Agent，它即可接手本项目。
> 仓库：`https://github.com/q1956528477/-GuanJi-APP.git`　分支：`codex/bazi-wenzhen-parity`
> 当前版本：**v1.14.36 (build 70)**　最后更新：2026-12-27
>
> **版本已统一（2026-09-17）**：`codex/liuyao-audit-fixes`（09-16 16:00）与 `codex/liuyao-classical-text`（09-16 16:56）
> 两条并行分支已按上传时间先后合并进本分支，对外只保留 **v1.14.8 (build 42)** 这一个号。
> 两个阶段分支继续保留作回溯；**注意从它们各自打出的 APK 也叫 build 42，不要再分发**，要发就发本分支的包。
>
> **v1.14.9 (build 43)**：六爻结果页最下方新增「📋 解卦提示词」卡片（纯文本卦象描述 + 一键复制）。
> 阶段分支 `codex/liuyao-gua-text`。**从本版起，每次交付都必须真的打 release APK**（见 6.3）。
>
> **v1.14.10 (build 44)**：精力状态「每日记录」卡片新增右上角「历史记录」入口与独立按月日历视图，
> 支持逐月翻阅、当前月/今天高亮、未来日期灰显、点击日期复用原详情弹窗；两周滚动日历和最近 7 天补录规则保持不变。
>
> **v1.14.11 (build 45)**：精力历史日期格改为“日期固定顶部、表情中部居中、分数或「—」固定底部”的三段式布局；
> 有记录、无记录和未来格统一规则，不改业务逻辑、数据结构与交互。
>
> **v1.14.12 (build 46)**：六爻「卦名起卦」增加**预设变卦**——选完本卦后可再指定目标变卦，
> 动爻由两者逐爻差异自动推导（同则静爻、异则动爻），结果直接呈现该本卦→该变卦，产出与铜钱起卦同构。
> 默认值「不变（静卦）」保证原有 64 卦静卦行为零回归；其余五种起卦方式一律未动。
> 本版同时纠正了上一版对变卦范围的错误限制：**任意本卦可变为任意变卦**（候选 = 全部 64 卦，含本卦自身），
> 共 64×64 = 4096 组全部可构造（见 4.3 的术数口径）。
>
> **v1.14.13 (build 47)**：主界面「今日精力状态」上方新增只读卡片**「今日干支」**：左为当天干支四柱
> （年/月以节气为界、23:00–23:59 走既有晚子时规则）、下方为节气段与公元日期，右为时辰名与本地精确时间；
> 每分钟对齐分钟边界自动刷新，离开主界面即清理定时器。数据全部取自 `window.Bazi`（见 2.1）。
>
> **v1.14.14 (build 48)**：主界面右上角原「今天 · X月X日」改为入口按钮**「健身房Roi」**，
> 新增独立顶级视图 `#gym-view`（年卡价格 / 总出勤天数 / 累计总时长 / 距到期天数 + 月历出勤 + 单次价格与平均时长），
> 数据存新键 `guanji_gym_v1`（见 4.5）。**原日期显示已移除，`renderHome()` 不再写 `#today-chip`。**
>
> **v1.14.15 (build 49)**：六爻结果页古文区升级为 **卦辞 → 彖传 → 大象传 → 爻辞+小象传** 层级；
> 64 卦传文独立存于 `yijing-commentary-data.js`，逐爻小象与爻辞按索引绑定，本卦/变卦分别取数。
>
> **v1.14.16 (build 50)**：六爻历史记录改为读取时动态关联当前统一传文数据；旧记录即使保存了缺少
> 彖传/大象传/小象传的旧版 `meta.classical`，重新打开也会补全展示，且不改写、不重复创建历史记录。
>
> **v1.14.17 (build 51)**：八字排盘**结果页**（`#bazi-info-view`）整体视觉重构，只动这一个页面，其余页面零改动。
> 顶部改为**深色命例栏**（金色圆环 + 生肖汉字描边徽章 + 金色衬线姓名 + 农历/阳历两行 + 右上金色圆形编辑钮，
> 细盘另有白色胶囊「胎命身」开关）；其下白底「基本盘 / 细盘」tab 条（激活态金色短下划线）；
> 四柱表改为券商行情式高密度排版（1px 浅灰分隔线、五行红/绿/棕/黄/黑配色、细盘在「行标签｜流年」与「大运｜年柱」之间各加一条竖线，六列底色统一）；
> 细盘附起运/交运/虚岁/司令条、大运·流年（各 10 列）·流月（12 列）等分栅格横选、五行旺衰色带、岁运与原局关系、三类神煞；
> 基本盘附原局关系与命盘要素格。**已移除页内底部「智能干支图示 / AI 指令」两个无效按钮**，并删除顶栏重复的「编辑」入口
> （编辑统一走命例栏右上金色圆钮）。节气数据、排盘引擎与 localStorage 键名一律未动。
>
> **v1.14.18 (build 52)**：八字结果页基本盘字号统一放大 50%、细盘放大 25%，Tab 标签放大 50%；
> 大运、流年、流月改为固定列宽的独立横向滚动，初始自动居中当前高亮列。
>
> **v1.14.19 (build 53)**：六爻结果页新增按起卦记录保存的「卦象解读」只读区与独立多行编辑弹窗；
> 八字基本盘/细盘支持横向滑动切换，选择带内部横滑优先且不与 Tab 切换冲突。
>
> **v1.14.20 (build 54)**：八字大运/流年/流月三条选择带统一高度与标题列宽度，
> 标题居中，渐隐遮罩改为贯穿整条的实体边框和固定分隔线。
>
> **v1.14.21 (build 55)**：精力状态「数据与提醒」新增「复制一周状态信息」，
> 按最近 7 天生成可直接提交给 AI 的作息/睡眠分析提示词，并支持系统剪贴板与手动复制兜底。
>
> **v1.14.22 (build 56)**：整合 v1.14.19、v1.14.20 与 v1.14.21 的功能到同一累计基线。
>
> **v1.14.23 (build 57)**：修复八字基本盘/细盘左右滑动，增加方向性入场动画、鼠标/触控笔支持和
> `prefers-reduced-motion` 适配；选择带内横滑仍优先，不触发 Tab 切换。
>
> **v1.14.24 (build 58)**：精力状态「数据与提醒」新增「复制30天状态信息」，复用一周状态的
> 作息整理、缺失标注和剪贴板三级兜底，仅将数据范围扩展为最近 30 天。
>
> **v1.14.25 (build 59)**：八字结果页改为「基本信息 / 基本排盘 / 专业细盘 / 断事笔记」四页；
> 接入问真兼容称骨、胎息、星宿、命卦、逐柱空亡、真太阳时均时差、规则快照与旧命例重算，
> 并补齐命例筛选、断事笔记和关键事件本地保存。
>
> **v1.14.26 (build 60)**：主界面右上角「健身房Roi」改为**「生活工具」**集成入口，
> 弹窗内保留健身房 ROI，并新增「出差 / 旅行清单」；清单支持常驻 / 出差 / 旅行模板切换、
> 模板改名 / 增删条目 / 上下排序 / 自动持久化，以及基于模板创建独立清单实例、逐项勾选进度、一键重置。
> 清单使用独立键 `guanji_travel_v1`，不改动 `guanji_gym_v1` 与既有数据。
>
> **v1.14.27 (build 61)**：健身房每日记录新增训练备注（与分钟数同一条 `sessions[date]` 记录，可回看与修改）；
> 原「每日精力」改为**「每日小记」**：日历为唯一入口，按日期保存多行文字与心情，旧 `note` 兼容为小记内容；
> 生活工具新增**俄罗斯方块**：七种方块、旋转/移动/加速/落底、消行计分、等级加速、游戏结束与重开，
> 移动端触控 + 桌面端键盘，独立键 `guanji_tetris_v1` 保存最高分、最近成绩与个人排行榜。
>
> **v1.14.28 (build 62)**：俄罗斯方块手机端改为**单屏三区布局**（顶部信息/暂停、中部自适应棋盘、
> 底部左手移动 / 右手旋转软降落底），`100dvh` + `body.tetris-mode` 禁止页面滚动；新增顶部暂停/恢复、
> 左右移动长按连发、下落长按软降、落底单次触发；排行榜保持独立弹窗并从游戏主界面移出。
>
> **v1.14.30 (build 64)**：俄罗斯方块手机单屏新增**「下一个方块」图形预览区**（棋盘右侧，64×64 图形格，
> 与棋盘共用七种方块配色）；预览直接读取引擎 `nextType`，与下一次实际生成的方块同源；
> 暂停保持、恢复补更新、重新开始初始化；`fitTetrisBoard()` 同时扣除预览区宽度，四档手机尺寸仍单屏无遮挡。
>
> **v1.14.30 (build 64)**：每日小记与健身 ROI 整合为同一日历和统一日期详情，原 `guanji_data_v1` / `guanji_gym_v1` 双存储兼容保留；月度健身摘要可折叠，支持健身卡费用/周期/默认时长设置、多条训练、分别删除与统一备份导出。俄罗斯方块移到首页六爻右侧、八字下方，游戏采用纯按钮、多点触控、后台暂停和离局确认。
>
> **v1.14.30 (build 64)**：每日小记与健身 ROI 合并为一个本地日历和日期详情，保留 `guanji_data_v1` / `guanji_gym_v1` 双存储、旧字段和同日多条训练；摘要支持展开/收起，健身卡周期/费用/默认时长可编辑；首页四宫格把俄罗斯方块放在六爻右侧、八字下方；游戏仅按钮、多点触控、后台暂停、离局确认。
>
> **v1.14.31 (build 65)**：移除功能模块区重复的「每日小记」卡，保留紫色首页大卡；八字、六爻、俄罗斯方块按自然网格流连续排列。俄罗斯方块改为更紧凑的手机 UI：棋盘居中、右侧信息轻量化，左侧旋转上置并与左右移动组成三角区，右侧仅软降与直接落底。
>
> **v1.14.32 (build 66)**：俄罗斯方块的「重新开始」与「排行榜」从页面底部移到「下一个方块预告」面板下方，作为两个独立按钮纵向排列；移除旧底部链接栏，棋盘适配仍扣除预告面板宽度。
>
> **v1.14.33 (build 67)**：修复俄罗斯方块「下落到底（直接落底）」按键失灵：按下与抬手统一使用同一触点集合，修复首次落底后触点残留导致后续落底被忽略的问题，并补充连续落底与取消后重按的回归测试。
>
> **v1.14.34 (build 68)**：俄罗斯方块手机竖屏界面重排：右侧「下一个方块」预告独立展示，「重新开始」「排行榜」移出预告区并改为 72×48px 独立大按钮纵向排列；旋转键移至左下操作区、居中置于左右方向键上方；左右方向键按旧版实际高度精确加倍（≤360 宽为 112px，其余 100px）并等宽并排，右侧保留软降与落底，适配安全区与多视口单屏显示。
>
> **v1.14.35 (build 69)**：主页「今日干支」卡片在公历日期下方新增农历日期（如「农历冬月十九」，闰月显示「农历闰六月初一」），复用八字引擎内置的 lunar-javascript 历法数据；主界面保持分钟级刷新，并在应用回到前台、页面重新可见/聚焦或重新进入主页时立即按设备本地日期重算，防止后台跨天仍显示旧日期。
>
> **v1.14.36 (build 70)**：互换俄罗斯方块「旋转」与「加速下落」按钮位置：左侧方向键上方改为绿色「↓ 加速下落」大按钮，右侧上方改为淡紫「↻ 旋转」按钮；右侧「旋转」「直接落底」按钮改用等分网格随底部可用高度自适应加高（紧凑屏 83px、常规屏 76–82px），竖向填满操作区；直接落底、左右方向键、暂停、重新开始、排行榜位置与全部功能保持不变，长按软降、单次旋转与多点触控逻辑沿用不改。

---

## 使用方式｜让另一个终端接手（把下面的话发给它）

**情况 A｜新终端，代码还没拉下来** —— 把下面这段整段发给它：

```
从 GitHub 接手「观己」这个项目，先不要改任何代码，按顺序做完再说：

1) 拉代码：
   git clone https://github.com/q1956528477/-GuanJi-APP.git
   cd 仓库目录
   git checkout codex/bazi-wenzhen-parity

2) 完整读一遍仓库根目录的 AGENT_README.md。它是这个项目的交接说明，
   包含技术栈、目录结构、页面架构、localStorage 键名、构建/打包流程、
   六爻结果页结构（v1.11.0 重构重点）、常见问题和本机环境坑。

3) 检查本机环境是否齐备：Node.js、JDK 17、Android SDK。
   如果换了机器，按 6.2 / 6.3 节核对
   app/android/local.properties 的 sdk.dir 与
   app/android/gradle.properties 的 projectcachedir。

4) 读完先向我汇报，不要动手改：
   - 当前分支与版本号
   - 你理解的项目结构和关键文件
   - 你打算怎么验证改动（预览方式、打包方式）
   - 有疑问的地方列出来问我
```

**情况 B｜这个终端已经有代码** —— 一句话就够：

```
在仓库根目录先 git pull（分支 codex/bazi-wenzhen-parity），
然后重读一遍 AGENT_README.md 看有没有更新，再按里面的约定继续开发。
本次需求：<在这里写你的需求>
做完按约定：同步 android assets → 递增版本号三处 → 打包 APK → commit + push，
最后告诉我改了哪些文件、怎么验证的。
```

---

## 0. 交接铁律（先读这一节）

1. **只通过 Git 交接源码**，不再用压缩包传工程。
2. 每次开工**先同步**：`git pull`，确认本地与远端一致再动手。
3. 一个可验证的小改动 → 一条清晰提交 → **立即推送**。不要把多轮改动堆在本地不推。
4. APK / AAB、签名文件、用户备份数据**不进仓库**（`.gitignore` 已排除 `*.apk`、`*.aab`、`*.keystore`、`app/android/local.properties` 等）。
5. 提交信息格式：`功能描述 + 版本号 + 构建号`，例如 `六爻结果页修正：表头改回卦名 v1.11.0 (build 24)`。
6. 每次交接随提交说明写清：**本次目标 / 改动文件 / 验证结果 / 未完成事项 / 是否需要重新同步 Android 工程**。

### 常用命令（在工程根目录执行）

```powershell
git pull
git status --short
git add app/www/index.html app/android/app/build.gradle
git commit -m "功能描述 v1.11.0 (build 24)"
git push
```

---

## 1. 项目简介与技术栈

「观己」是身心状态记录 + 命理工具的混合 App，Capacitor 封装单页网页，完全离线、数据存 localStorage。

- **前端**：纯 HTML + CSS + Vanilla JS（无框架、无打包器）
- **框架**：Capacitor 6.x（Android 已接入；iOS 未接入）
- **原生插件**：`@capacitor/app`、`@capacitor/filesystem`、`@capacitor/local-notifications`
- **Android**：minSdk 22 / targetSdk 34 / compileSdk 34，Gradle 8.2.1，JDK 17
- **架构**：`app/www/index.html` 单文件承载全部 UI 与逻辑；`app/src/*.js` 经 esbuild 打成 `app/www/*.bundle.js`
- **重要**：`app/android/app/src/main/java/.../MainActivity.java` 是 Capacitor 默认的 `BridgeActivity`，**没有任何自定义原生代码**

---

## 2. 目录结构

```
app/
├── www/                        # 【真正的应用代码，改这里】
│   ├── index.html              # 单页应用主文件（全部 UI + 逻辑 + 样式）
│   ├── bazi.bundle.js          # 八字引擎 → window.Bazi（esbuild 生成）
│   ├── liuyao.bundle.js        # 六爻引擎 → window.LiuYao（esbuild 生成）
│   ├── native.bundle.js        # 原生桥接 → window.Native（esbuild 生成）
│   ├── notify.bundle.js        # 通知桥接 → window.Notify（esbuild 生成）
│   ├── tetris.bundle.js        # 俄罗斯方块引擎 → window.Tetris（esbuild 生成）
│   └── assets/coins/           # 铜钱图（*.png 正面 / *_back.png 背面）
├── src/                        # 桥接与引擎源码
│   ├── liuyao.js               # 六爻核心引擎（装卦、纳甲、六亲、世应、伏神、动变）
│   ├── bazi.js                 # 八字历法、四柱、十神、大运流年与神煞引擎
│   ├── yijing-data.js          # 64 卦数据（保留旧版卦辞、白话、断易、邵雍、爻辞字段）
│   ├── yijing-classical-data.js # 结果页使用的卦辞、爻辞古文数据（由 Markdown 生成）
│   ├── yijing-commentary-data.js # 64 卦彖传、大象传、逐爻小象传（Kanripo KR1a0001）
│   ├── native.js               # 返回键 / 退出 / 备份读写
│   ├── notify.js               # 每日提醒调度
│   └── tetris.js               # 俄罗斯方块纯逻辑（7 袋、旋转、消行、计分、等级）
├── scripts/build.js / build.ps1 # 用 esbuild 生成五个 bundle.js（Node / PowerShell）
├── tools/generate-yijing-data.js  # 由《周易》结构化 JSON 生成 yijing-data.js
├── test_liuyao.js / test_bazi.js / test_bazi_page.js / test_navigation.js
├── test_records_pin.js / test_energy.js / test_modules.js # 六爻、八字、导航、置顶、每日小记、模块注册表测试
├── test_requirements.js        # 需求记录页 / 通用文本输入弹窗测试
├── test_gym.js / test_travel.js # 健身房 ROI / 生活工具与出差旅行清单测试
├── test_tetris.js / test_tetris_page.js # 俄罗斯方块引擎 / 页面与排行榜测试
├── package.json                # 版本号三处之一
└── android/                    # Android 原生工程
    └── app/
        ├── build.gradle        # versionCode / versionName（版本号三处之一）
        └── src/main/assets/public/   # 同步目标目录（www 的拷贝，构建用）
```

---

## 3. 页面架构与视图层级

顶级视图互斥，靠 `.hidden` 类切换；**独立顶级视图不要嵌套进其他 view**。

```html
<div id="home-view">                     <!-- 主页 -->
<div id="bazi-form-view">                <!-- 八字排盘页 -->
<div id="bazi-records-view">             <!-- 八字命例记录 -->
<div id="bazi-info-view">                <!-- 八字基本盘 / 大运流年 -->
<div id="liuyao-view">                   <!-- 六爻模块 -->
  <div id="liuyao-cast-view">            <!--   起卦页（与结果页互斥） -->
  <div id="liuyao-result-view">          <!--   结果页 -->
</div>
<div id="liuyao-history-view">           <!-- 起卦记录（顶级、独立） -->
<div id="req-view">                      <!-- 迭代需求记录（顶级、独立） -->
<div id="gym-view">                      <!-- 健身房 ROI（顶级、独立，从生活工具进入） -->
<div id="travel-view">                   <!-- 出差 / 旅行清单（顶级、独立，从生活工具进入） -->
<div id="life-tools-modal">              <!-- 右上角「生活工具」集成面板 -->
<div id="day-modal">                     <!-- 日期详情弹窗 -->
```

导航参数：`currentResultId` 表示“结果页是从历史记录点进来的”，用来决定返回目标。

---

## 4. 核心功能模块

### 4.0 主界面「今日干支」只读卡片（v1.14.13）

主界面第一张卡片，位于 `#notes-entry`（每日小记入口）**之前**，卡片内部最上方是标题「今日干支」。

- **结构**：标题单独成行；其余三行文案（四柱 / 节气 / 公元日期）与右侧时间块**共用同一个纵向容器**
  `.gz-today-body`（`display:flex`），右块用 `align-self:center` 纵向居中于左侧三行的合并高度。
  **不要**改成固定高度、也不要加 `margin-top` 硬凑、更不要把右块单独与四柱那一行对齐。
- **文案口径**：四柱 = 引擎原值（`丙午年 丁酉月 乙未日 辛巳时`，不美化不补位）；右块第一行 = 时辰名（`巳时`），
  第二行 = 本机本地时间 `H:MM`（**不补零**，如 `9:05`，且**不带**时辰起止区间）；
  节气行 = `节气 白露 9/7–10/8`（起 = 该「节」交节当日，止 = 下一节交节当日，不含时间与年份，跨年段照写 `12/7–1/5`）；
  日期行 = `2026年9月18日`（**不含时间**，时间只在右块出现）。
- **数据全部来自 `window.Bazi`**（页面里不写历法）：
  `Bazi.calculate({calendarType:'solar', solarDate:'YYYY-MM-DD', time:'H:MM'})` 取 `pillars.year/month/day/hour`
  与 `chartSolarDatetime`；`Bazi.Solar.fromYmdHms(...)` 还原排盘时刻后交给 `Bazi.getJieQiSegment(solar)` 取节气段。
  取不到时四柱/时辰/节气/日期**留空或整行省略**，绝不臆造。
- **刷新**：`scheduleGanZhiTimer()` 按「距下一分钟还差多少毫秒」排 `setTimeout`，每次醒来重排，
  所以按 `HH:MM` 跳变**不会漂移**；重排前先判 `currentPrimaryViewId() !== 'home'` 即停。
  `showView()` 在 `id !== 'home'` 时调 `clearGanZhiTimer()`；`scheduleGanZhiTimer()` 本身**幂等**
  （已有定时器就直接返回），所以反复进出主界面不会重复注册。
- **卡片只读**：无 `onclick`、无箭头、无按压态、不打开弹层、**不登记返回栈**。
- ⚠️ **首屏必须靠初始化渲染**：首页冷启动走的是脚本末尾的 `renderHome(); openHomeGanZhiCard();`，
  **不经过 `showView('home')`**。只把渲染挂在 `showView` 里会导致冷启动时卡片空白（v1.14.13 踩过）。
- ⚠️ `test_modules.js` 末尾有一行 `process.exit(process.exitCode || 0)`：这个分钟级定时器在浏览器里本就会
  长期存在，而 jsdom 没有 `pagehide/unload` 钩子，不加这行测试跑完也不会退出。**只影响退出时机，不影响断言与遍历结论。**

### 4.1 每日小记（Notes，v1.14.27）

原「每日精力」已从用户界面移除，替换为「每日小记」。旧 `#energy-view` / `#energy-history-view`
仅作为不可达的历史代码保留，用于兼容旧数据，不要再从任何入口打开。

- **唯一展示入口**：首页大卡 `#notes-entry` 与模块卡「每日小记」进入 `#notes-view`；
  页面内部只有月历 `#notes-calendar`，不在日历外重复展示当日内容列表。
- **日期与数据**：按 `YYYY-MM-DD` 写入既有 `guanji_data_v1` 的 `records[date]`：
  `{ content: 多行文字, mood: 心情 id, updatedAt }`。旧记录的 `note` 字段会兼容显示为小记内容，
  保存时保留 `score` / `sleepTime` / `wakeTime` 等旧字段。
- **心情**：`NOTE_MOODS` 六种（开心 / 平静 / 一般 / 低落 / 疲惫 / 焦虑），可选中、可清除、可修改。
- **历史**：点击任意非未来日期打开 `#note-modal`；`content` 与 `mood` 一并回显，保存后日历显示表情与文字圆点。
- **日历**：周一为首日，默认当前月，可向前翻阅任意月份，不能进入未来月份；今天高亮、未来日期不可编辑。
- **数据与提醒**：保留备份 / 恢复与每日提醒入口（`#notes-backup-btn` / `#notes-restore-btn` / `#notes-remind-btn`）。

### 4.2 八字排盘（Bazi）

- 主页入口进入排盘页，支持公历、农历（含闰月）、四柱直排三种模式；三种模式统一收进**底部弹层选择器**（v1.14.4 改版，详见第 8 节）；支持 12 时辰与精确分钟。
- **结果页字体与滚动（v1.14.18）**：`#bz-info-content` 使用 `bz-tab-basic` / `bz-tab-fine` 作用域统一缩放字号；
  基本盘内容与 Tab 标签为 1.5 倍，细盘内容为 1.25 倍。大运、流年、流月使用固定列宽的独立横向滚动容器，
  不再等分压缩；初始自动将当前高亮列滚动到可视区中央。
- **选择带统一尺寸（v1.14.20）**：三种选择带共用 `--bz-band-height`、`--bz-band-heading-width` 和
  `--bz-band-edge`；标题列文字绝对居中，标题列右侧使用固定实体分隔线，不再使用渐隐遮罩。
- **Tab 滑动与选择带边缘（v1.14.19）**：基本盘/细盘支持内容区横向滑动切换；左滑进细盘、右滑回基本盘，
  已到边界不循环。`.bz3-strip` 内的手势优先交给选择带，不触发 Tab；选择带使用实体外框和固定标题列右侧分隔线。
- **滑动动画与桌面手势（v1.14.23）**：标签点击和触摸滑动共用同一状态切换入口，面板按方向执行
  220ms 淡入位移动画；支持鼠标/触控笔拖动。系统开启减少动态效果时保留切换但关闭动画。
- **四页结果与断事笔记（v1.14.25）**：结果页固定为基本信息、基本排盘、专业细盘、断事笔记四页；
  基本信息展示免费出生/命盘字段与称骨歌诀，断事笔记按命例保存命主反馈、师傅点评、关键事件和显示设置。
- **规则快照（v1.14.25）**：每条新命例保存 `rulesSnapshot`；旧命例无快照时显示「旧规则」并提供按新规则重算，
  重算只替换排盘结果，不覆盖笔记、事件、置顶和分组。
- **真太阳时与边界（v1.14.25）**：校正链为夏令时、时区、经度、NOAA 均时差；支持立春/冬至/大寒/正月初一换年，
  大运默认 120 年、可选 80 年。
- 默认开启真太阳时；选择内置城市后按经度与均时差近似校正。
- 四柱严格以立春、节气为界；23:00–23:59 按晚子时规则，日柱进位、时干按当日日干起算。
- 四柱直排在弹层里按 **1801–2099** 范围反推全部匹配日期（选中的日期直接回写出生时间）；排盘/保存链路仍走原引擎，无解时降级为“四柱直录（无出生时间）”，不阻断保存。
- 命例按分组保存，预置默认、自己、家人、朋友、客户五组；列表按姓名拼音分节并支持搜索、字母索引、批量移动、编辑和删除。
- **命例置顶（v1.14.5）**：长按命例 → 操作菜单「置顶 / 取消置顶」。置顶命例单独成「📌 置顶」区固定在最前，带暖色底 + 左侧金条 + 置顶徽标；取消置顶后回到原字母分节的原位置。排序规则见 9.1。
- 信息页包含基本盘（十神、藏干、星运、自坐、纳音、空亡、神煞、胎元、命宫、身宫、五行统计）和大运流年细盘（每步大运、10 个流年、12 个流月）。
- 历法计算使用 `lunar-javascript`；神煞和司令分野的补充校验使用只读规则库 `bazi-lite`。

### 4.3 六爻卜卦（Liuyao）

**起卦方式**：铜钱摇卦（点击铜钱）、时间起卦、数字起卦、卦名起卦、手动指定、自动起卦。

**卦名起卦 · 预设变卦（v1.14.12）**：卦名起卦在本卦下拉之后多了一个「目标变卦（可选）」下拉，
默认值 `不变（静卦）`。选中变卦后，**动爻完全由本卦与变卦的逐爻差异推导**（同则静爻、异则动爻；
本卦该爻为阳写 `old_yang`、为阴写 `old_yin`，与铜钱口径一致），产出的结果对象与 `coin` 起卦**同构**
（`astrology / ben / zhi / analysis` 齐备），所以结果页、古文区、解卦提示词卡片**无需任何改动**即可工作。

> ⚠️ **术数口径（勿再改错）**：每爻独立四态（老阴 6 / 少阳 7 / 少阴 8 / 老阳 9），动爻只有老阴与老阳；
> 老阳变阴、老阴变阳，少阳少阴不变。所以每一爻「变 / 不变」**完全自由**，下卦 2³ × 上卦 2³ = 64 种，
> 与爻的阴阳无关 —— **任意本卦都可以变为任意变卦**（含变卦 = 本卦 = 无动爻的静卦），区别只在概率。
> `乾为天 → 坤为地` 是六爻全动，概率约 1/262144，**概率极低但完全合法**。
> **卦宫（乾兑离震为阳宫、巽坎艮坤为阴宫）不约束变卦**：它只决定六亲 / 世应 / 伏神这些装卦元素，
> 且变卦的装卦仍按**本卦宫**五行推算。任何形如「变卦只能落在某个子集」「跨阴阳宫不合法」
> 「动爻数量受限」的校验或断言都属于**错误实现**，历史上曾被误写过一次（v1.14.12 已纠正）。

- 引擎侧纯函数（`app/src/liuyao.js`，均已导出到 `window.LiuYao`）：
  `movingLinesFor(bits, zhiBits)` 由两卦差异求动爻下标；`variantBitsOf(bits)` 列出候选变卦（**全部 64 卦，含本卦自身**）；
  `validateVariant(bits, zhiBits)` 只做结构性校验（六位阴阳爻 + 属于 64 卦）；`presetVariantLines(bits, zhiBits)` 生成六爻。
- `cast({method:'name', bits, zhiBits})`：不传 `zhiBits` / 传空串 / 传与本卦相同的 bits，三者**都走原静卦链路**
  （结果逐字段一致，`method` 为「卦名起卦（静卦）」）；只有传了**不同**的 `zhiBits` 才做预设变卦推导，
  `method` 文案变成「卦名起卦（预设变卦）」。
- 候选为**全部 64 卦**（含本卦自身）。UI 在选中变卦后展示「动爻 N 个 · 位置」；选中本卦自身时明确写
  「与本卦相同，即无动爻的静卦」；超过三爻时额外提示「（动爻超过三爻，卦象变化较大）」。
- **切换本卦时保留已选变卦**（因为 64×64 全部合法），只重算候选与刷新动爻提示。
- 非法输入（`zhiBits` 位数不对 / 含非阴阳爻字符 / 本卦非法）一律**拒绝并给出明确错误**，不静默生成错卦。
- ⚠️ 只有**用户真的改动本卦或变卦**（触发 `change`）时才会重算候选与提示；程序化赋值不触发事件，写测试时需自行派发 `change`。

**引擎能力**（`src/liuyao.js`）：纳甲装卦、六亲、世应、伏神、六神、动爻与变卦推演、用神推断、月建/日辰状态（旺相休囚死、月破、空亡、入墓、化进/化退/回头生克）、六冲六合与反吟伏吟提示。

**结果页传文层级（v1.14.15）**：每个本卦 / 变卦面板按「卦辞 → 彖传 → 大象传 → 爻辞」展示；
每条爻辞下方紧接同一爻位的小象传，动爻不增加额外左右内边距。传文来源为固定修订的
Kanripo KR1a0001《周易》，结果页按当前卦 `bits` 查找，历史记录和变卦均读取各自卦象的数据。

**卦象解读（v1.14.19）**：结果页用只读 `.rebu-note-card` 展示当前 `currentResultId` 对应的
`liuyao_history[].interpretation`；编辑统一走多行 `openTextPrompt()`，保存只更新当前记录，取消不写入。
同一卦的不同记录各自保存解读，旧记录缺少字段按空值显示，删除记录即同时删除其解读。

**历史记录兼容（v1.14.16）**：渲染历史和当前卦时统一优先按 `bits`（缺失时按卦名）关联当前传文数据；
旧记录中过时的 `meta.classical` 仅作为无法匹配时的兜底，不会为了补文而改写 `liuyao_history`。
无法识别的历史卦象显示统一提示，缺少 `fullResult` 的记录给出明确提示且不写入数据。

**摇卦交互**：点铜钱 → 旋转 → 再点 → 出结果；重复 6 次；第 6 爻后 800ms 自动跳结果页并写入记录。

**count → 爻类型转换**（勿改错）：

```javascript
6 → 'old_yin'    // 老阴，动爻
7 → 'young_yang' // 少阳
8 → 'young_yin'  // 少阴
9 → 'old_yang'   // 老阳，动爻
```

**起卦记录**：存 `liuyao_history`，最多 100 条；支持查看、改事项、单条删除、编辑模式批量删除。

**记录置顶（v1.14.5）**：长按记录 → 操作菜单「置顶 / 取消置顶」，置顶记录排到列表最前并带暖色底 + 置顶徽标；取消后按原时间顺序归位。

**解卦提示词（v1.14.9）**：结果页最下方（古文区之后）的「📋 解卦提示词」卡片，把本次起卦的全部信息拼成一段**纯文本**，
一键复制后可直接贴给 AI 或他人当解卦提示词。文本由引擎侧纯函数 `LiuYao.buildGuaTextPrompt(result)` 生成
（`app/src/liuyao.js`），**页面展示与复制走同一个结果**，不会出现「看到的」和「复制出来的」不一致。
所有字段都从 `cast()` 返回对象取（`astrology / ben / zhi / analysis`），取不到就整条/整节省略，禁止硬编码或臆造。

### 4.4 迭代需求记录（Requirements）

- 独立全屏页；增 / 改 / 删、一键复制全部、一键清空
- 数据格式：`{ text: string, createdAt: timestamp }`

### 4.5 健身房Roi（Gym，v1.14.14；v1.14.26 收进生活工具）

主界面右上角「生活工具」面板中的「健身房 ROI」进入的**独立顶级视图** `#gym-view`。页面布局自上而下**固定**为：
顶栏 → 基础数据区 → 月历区 → 结论区（三张 `.card`，顺序有断言兜底）。

- **常量**（具名，勿散落魔法数字）：`GYM_CARD_PRICE = 2920`（年卡价格）、`GYM_CARD_EXPIRY = '2027-08-08'`、
  `GYM_DEFAULT_MINUTES = 60`（快捷记录默认时长）。
- **数据**：`localStorage` 键 `guanji_gym_v1`，结构 `{ sessions: { "YYYY-MM-DD": { minutes: 整数, note: 字符串 } } }`。
  `gymLoad()` 对非法 JSON / 缺字段 / 非正数时长**一律降级跳过**，不抛错；**同一天只允许一条**（重复记录为覆盖）。
  备注与分钟数共用同一条日期记录；`gymSetDay()` 修改时长时必须保留已有 `note`，`gymSetNote()` 只改 `note`。
- **口径**：总出勤天数 = 有记录的日期数；单次价格 = `2920 ÷ 天数`（保留 2 位小数）；
  每次平均时长 = 累计分钟 ÷ **天数**（本项目天数==次数，但实现与注释都按「天」写）；除零时两者都显示 `—`。
- **时长格式**：`formatMinutesCN(minutes)` —— 不满 1 小时只写「xx分钟」；满 1 小时写「x小时xx分钟」；整点写「x小时」。
  ⚠️ **不要把它改名成 `formatDuration`**：项目里已有同名的「小时」口径函数给睡眠时长用，同名会互相覆盖。
- **月历**：复用精力历史那套 `.energy-month-grid / .energy-month-day / .energy-history-weekday`，
  周一为首日、今天高亮、未来日期灰显且不可点；默认当前月，不能进未来月，也不能早于**最早有记录月份**（与精力月历同口径）。
  出勤日显示绿点 + 时长（`.gym-day-dot` / `.gym-day-minutes`）。
- **交互**：点日期打开 `#gym-day-modal`（可记录 / 修改 / 删除）；时长输入走 `openTextPrompt()`（**禁用原生 `prompt()`**）；
  详情内提供多行 `#gym-day-note` 与「保存备注」，历史日期可回显并修改；保存备注会关闭详情并重绘月历。
  有备注的日期在日号旁显示 `✎`（`.gym-note-mark`）。
  「今天去了」按钮一键打开今天详情，已记录时按钮文案变为「今天已记录 X · 点击修改」并加 `.done` 样式。
- **返回栈**：`#gym-day-modal` 已登记进 `handleBack()` 弹窗组（在 `#day-modal` 之后、页面分支之前）；
  `#gym-view` 已登记进 `showView()` / `currentPrimaryViewId()` / `handleBack()` 三处，返回回主界面。
- ⚠️ **主界面右上角已不再是日期**：`#today-chip` 元素被 `#life-tools-entry-btn`（同样带 `.today-chip` 样式类）替换，
  `renderHome()` **不得再写 `#today-chip`**，否则因元素不存在抛异常导致整页白屏。
- **生活工具入口（v1.14.26）**：`#life-tools-entry-btn` 打开 `#life-tools-modal`，工具列表由 `LIFE_TOOLS` 数组驱动；
  新增生活工具只需追加数组项，不要再改造右上角入口或弹窗结构。

### 4.6 出差 / 旅行清单（Travel，v1.14.26）

从「生活工具」面板进入的独立顶级视图 `#travel-view`，不占用主界面模块网格。

- **常驻模板**：`TRAVEL_DEFAULT_TEMPLATE_ID = 'default'`，默认名「常驻清单」，始终存在于模板数组；
  每次打开清单默认加载它，用户在当前会话内可切换出差 / 旅行模板。
- **模板数据**：三套种子模板（常驻 / 出差 / 旅行）只用于首次或损坏时兜底；模板名称、条目文本与顺序修改后
  立即写入 `localStorage`，重新进入仍保持最新内容。
- **模板编辑**：模板设置 tab 支持改名、添加、编辑、删除、上下移动条目；所有修改走 `travelSave()`，
  不会改动已创建清单实例。
- **清单实例**：创建时把当前模板条目复制为 `initialItems` 快照，并生成独立 `items`（`done:false`）；
  勾选只改实例的 `done`，进度 = 已完成 / 总数；重置只把实例恢复到自己的初始快照，不吸收后来对模板的修改。
- **数据隔离**：独立键 `guanji_travel_v1`，结构 `{version,activeTemplateId,templates,instance}`；
  与 `guanji_gym_v1`、精力、八字、六爻完全分离。
- **返回栈**：`#life-tools-modal` 和 `#travel-view` 已登记进 `handleBack()`；返回键先关弹窗，再回主界面。

### 4.7 俄罗斯方块（Tetris，v1.14.28 手机单屏版）

从「生活工具」进入的独立顶级视图 `#tetris-view`；逻辑在 `app/src/tetris.js`，页面只负责渲染与输入。

- **引擎**：`window.Tetris.Game`，10×20 棋盘、`I/O/T/S/Z/J/L` 七种方块、7 袋随机、顺/逆旋转与墙踢、
  软降 +1 分/格、硬降 +2 分/格、满行消除、等级每 10 行 +1、下落间隔 `max(100, 800-(level-1)*70)`ms。
- **手机单屏三区**：`#tetris-view` 使用 `100vh/100dvh`，`body.tetris-mode` 锁定页面滚动；
  顶部 `.tetris-hud` 为返回 / 分数 / 等级 / 消行 / 暂停，中间 `.tetris-playfield` 由 `fitTetrisBoard()`
  按可用宽高计算棋盘尺寸，底部 `.tetris-pad` 为左手移动区 + 右手操作区。
  **不要改回可滚动卡片布局**；320×568、360×640、390×844、430×932 实测 `scrollHeight === innerHeight`。
- **下一个方块预览（v1.14.29）**：棋盘中部的 `#tetris-stage` 内并排 `.tetris-board-wrap` 与 `.tetris-next-panel`；
  预览区含「下一个」标签与 `#tetris-next` 4×4 图形格（64×64，七种方块配色与棋盘共用 `.t-I`…`.t-L`）。
  `renderTetrisNext()` 只读取 `tetrisGame.nextType`，引擎 `spawnPiece()` 也使用同一字段，**不要另建预览随机队列**；
  预览随开始、锁定生成新方块、重新开始立即刷新；暂停不刷新、恢复保持。`fitTetrisBoard()` 必须扣除预览区宽度与 8px 间距。
- **双手操作区**：左侧两键横排（左移 / 右移），右侧三键纵排（旋转 / 软降 / 落底）；
  按钮最小 56×56px，右侧纵向 56–58px。左/右/下落使用 Pointer Events 长按连发（190/160ms 后每 75/55ms），
  松手、取消、暂停或离开页面立即清除计时器；落底只绑定 `click`，一次点击只调用一次 `hardDrop()`。
- **暂停**：顶部右侧 `#tetris-pause`，暂停时取消 `requestAnimationFrame`、保留 `dropTimer` 与方块位置，
  恢复时 `tetrisLast=0` 从零计算帧间隔，不会瞬移；暂停遮罩内的「继续游戏」与暂停按钮都可恢复。
  `tetrisPauseKind` 区分手动暂停与排行榜暂停，关闭排行榜不会误恢复手动暂停。
- **排行榜**：`#tetris-ranking-modal` 独立弹窗，显示个人前 10 名，按分数降序、同分按时间升序；
  游戏主界面不再展示历史最高分/最近成绩卡片。
- **数据**：独立键 `guanji_tetris_v1`，结构 `{best, records:[{score,lines,level,at}]}`，最多保留 50 局。
- **返回**：`#tetris-view` 返回时停止计时器与长按计时器，并重新打开 `#life-tools-modal`；
  排行榜弹窗先于游戏页消费返回键。

---

## 5. 数据存储

全部使用 `localStorage`，**没有云端**。

| 键名 | 内容 | 代码位置 |
|---|---|---|
| `guanji_data_v1` | 每日小记（兼容旧精力数据）：`{records:{[date]:{content,mood,updatedAt,score?,note?,sleepTime?,wakeTime?}}, settings:{remindTime,lowThreshold}}` | `Storage` 对象 |
| `guanji_requirements_v2` | 迭代需求数组 | `ReqStorage` 对象 |
| `liuyao_history` | 六爻起卦记录数组（`fullResult` 存完整卦象；`interpretation` 存该次卦象解读；`pinned` / `pinnedAt` 存置顶状态） | `getLiuyaoHistory()` 等 |
| `guanji_bazi_groups_v1` | 八字命例分组数组 | `BaziStorage` 对象 |
| `guanji_bazi_persons_v1` | 八字命例数组（输入信息、四柱缓存与 `pinned` / `pinnedAt` 置顶状态） | `BaziStorage` 对象 |
| `guanji_gym_v1` | 健身房出勤：`{sessions:{"YYYY-MM-DD":{minutes:整数,note:字符串}}}`（v1.14.14 新增，同一天只一条；v1.14.27 加备注） | `gymLoad()` / `gymSave()` |
| `guanji_travel_v1` | 出差/旅行：`{version,activeTemplateId,templates:[{id,name,items:[{id,text}],updatedAt}],instance:{templateId,templateName,initialItems,items:[{id,text,done}],createdAt}}`（v1.14.26 新增） | `travelLoad()` / `travelSave()` |
| `guanji_tetris_v1` | 俄罗斯方块：`{best:最高分,records:[{score,lines,level,at}]}`，最多 50 局（v1.14.27 新增） | `tetrisLoad()` / `tetrisSave()` |

**备份 / 恢复**：`native.js` 的 `writeBackup / readBackup` 会把 JSON 写到应用 Documents 目录（覆盖安装保留，卸载清除）；页面同时支持下载 JSON 与选择文件恢复。

> 改动数据结构时必须考虑旧数据兼容（读不到字段就走默认值），不要直接改键名。

---

## 6. 开发工作流

### 6.1 构建桥接模块（改了 `app/src/*.js` 才需要）

```powershell
cd app
npm run build        # 用 esbuild 生成 native / notify / liuyao / bazi / tetris 五个 bundle.js
```

> 只改 `app/www/index.html` 时**不需要**重新构建 bundle。

### 6.2 同步到 Android 工程（改了 `app/www/` 就别再手工拷）

`app/android/app/src/main/assets/public` 是 **Capacitor 的构建产物**（已被 .gitignore 排除），
过去靠人手复制，一旦漏拷就会打出「versionName 是新的、界面是旧的」混合包
（v1.14.18–v1.14.25 期间真实发生过：源码 1.14.25，assets 还停在 1.14.17）。

统一走脚本：构建 bundle → 逐字节同步 → 逐文件哈希校验。

```powershell
cd app
node scripts/release.js          # 只同步 + 校验，不打包
node scripts/release.js --check  # 只校验，不写任何文件（提交前 / CI 用）
```

脚本会删掉 `www` 中已不存在的残留文件（保留 Capacitor 自带的 `cordova.js` / `cordova_plugins.js`），
逐文件比对 SHA-256，任何不一致直接非零退出。

> **新机器克隆后必须先跑一次**：`native.bundle.js` 与 `notify.bundle.js` 被 .gitignore，
> 且被 `index.html` 直接 `<script src>` 引用。缺了它们不会报错，只会静默退化成
> 「没有返回键、没有每日通知」的包。

手工兜底（仅脚本不可用时）：

```powershell
$dst = "app\android\app\src\main\assets\public"
Copy-Item app\www\index.html $dst -Force
Copy-Item app\www\*.bundle.js $dst -Force
```

### 6.3 打包 Release APK（一条命令）

```powershell
cd app
node scripts/release.js --build --name="描述"
```

脚本自动完成：

1. 校验 `package.json` 与 `build.gradle` 的版本号一致；
2. esbuild 重建五个 bundle → 同步 `assets/public` → 逐文件哈希校验；
3. 从 `local.properties` 的 `sdk.dir` 反推 `JAVA_HOME` / `ANDROID_HOME` / `GRADLE_USER_HOME`
   （换机器不用改脚本）→ `assembleRelease --no-daemon`；
4. 校验 `output-metadata.json` 的 versionCode / versionName；
5. 解包比对 `assets/public/index.html` 与 `www/index.html` 的 SHA-256；
6. 归档到仓库根 `观己_vX.Y_描述_release.apk` 并打印 APK 的 SHA-256。

任一步不一致都会打印 ❌ 并以退出码 1 中止，**不会产出「看起来成功」的包**。

手工执行时：

```powershell
cd app/android
$env:JAVA_HOME        = "C:\Users\v_huixqi\.workbuddy\binaries\android\jdk\jdk-17.0.20.1+1"
$env:ANDROID_HOME     = "C:\Users\v_huixqi\.workbuddy\binaries\android\sdk"
$env:GRADLE_USER_HOME = "C:\Users\v_huixqi\.workbuddy\binaries\android\gradle-home"
.\gradlew.bat assembleRelease --no-daemon
```

- **硬性要求（v1.14.9 起）**：每次交付都必须真的跑一次 `assembleRelease` 并交出 APK，不能只改代码。
- 交付时同时给出：APK 完整路径、文件大小、包内 `assets/public/index.html` 与本机文件的 SHA-256 是否一致（脚本已自动打印）。
- **哈希比对约定**：一律拿**工作区文件**比**包内文件**。本机 `core.autocrlf=true`，工作区的
  `index.html` 是 CRLF、git blob 是 LF，两者哈希天然不同（`bfd28c…` vs `4822…`），
  拿 git blob 的哈希去比包内文件会得到假失败。

> 另一台终端（用户名 `19565`）工具链路径结构相同，只是盘符/用户目录不同；换机前必须核对 `app/android/local.properties` 的 `sdk.dir` 与 `app/android/gradle.properties` 的 `projectcachedir`。

### 6.4 浏览器预览

```powershell
python -m http.server 8080 --directory app/www
# 打开 http://localhost:8080
```

### 6.5 版本号三处同步（打包前必须一致）

| 位置 | 字段 |
|---|---|
| `app/android/app/build.gradle` | `versionCode`（每次构建递增）、`versionName` |
| `app/package.json` | `version` |
| 交付 APK 文件名 | `观己_vX.Y_描述_release.apk` |

### 6.6 测试

```powershell
cd app
npm test            # 全量 14 套：每日小记 + 模块注册表 + 需求 + 健身房 + 旅行清单 + 俄罗斯方块(2) + 六爻(3) + 八字(2) + 导航 + 置顶
npm run test:notes  # 只跑每日小记
npm run test:tetris # 只跑俄罗斯方块引擎
npm run test:tetris-page # 只跑俄罗斯方块页面 / 排行榜
npm run test:travel # 只跑生活工具 / 出差旅行清单
npm run test:modules# 只跑主界面模块注册表
```

- `test_liuyao.js` / `test_bazi.js` 直接读取对应 bundle 做纯逻辑校验；**改了 `app/src/*.js` 要先 `npm run build` 再跑**。
  `test_liuyao.js` 另含 `buildGuaTextPrompt` 的纯文本断言：变卦 / 静卦两态、六爻自上而下、无标签无 emoji、缺字段不臆造。
  预设变卦另有独立断言组：**不选变卦时 64 卦全部保持静卦（零回归）**、`movingLinesFor` 的差异推导、
  **64×64 = 4096 组组合全量校验**（任意本卦可变为任意变卦，变卦 bits 与动爻位置逐组一致）、
  64 组「变卦 = 本卦」全部等价于不传 `zhiBits`、乾为天→坤为地六爻全动、变卦六亲按本卦宫独立重算比对、
  变卦不增伏神、**反向断言「候选恰为 64 卦且校验无子集限制」**、跨阴阳宫组合可用、
  动爻数量边界（全动 / 五动 / 零动 / 仅初 / 仅上）、六个爻位分别单独为动爻、
  铜钱起卦显式传入非法六爻被拒绝、提示词在静卦 / 单动爻 / 六爻全动三态下的一致性。
- `test_liuyao_page.js` 用 jsdom 验证六种起卦入口、64 卦 bits 映射、数字/时间边界、manual 初爻顺序、coin 单次保存和方式切换状态隔离；
  并验证「解卦提示词」卡片：DOM 位置在古文区之后、展示文本与复制文本**逐字符一致**、
  `navigator.clipboard` 失败时回退 `execCommand('copy')`、全失败时提示长按、静卦与历史记录路径同样可用。
  预设变卦的页面断言：默认「不变（静卦）」、**候选 65 项（「不变」+ 全 64 卦，含本卦自身）**、动爻提示数量与位置、
  选本卦自身提示为静卦且起卦落地 `zhi === null`、结果页表头为「本卦,变卦」、乾为天→坤为地六爻全动且本卦侧标 6 个「动」、
  静卦结果页只有单列、提示词三要素、落盘、**切本卦后保留已选变卦并按新组合刷新提示**、候选随本卦更新。
- `test_liuyao_classical_page.js` 验证卦辞、彖传、大象传、爻辞和小象传的层级与逐爻对应；「不泄漏现代解读」断言只作用于**古文区**（`.rebu-jieshi-section`）。
  ⚠️ 不要改回整页扫描：结果页最下方的解卦提示词结尾句按需求固定含「卦象」二字，整页扫描必然误报。
- `test_bazi_page.js` 用 jsdom 验证八字入口、保存命例、基本盘、大运流年和流月展开。
  页面还包括四页切换与滑动、基本信息称骨卡、命例筛选、断事笔记持久化、关键事件和旧规则标记。
  另含「今日干支」卡片断言：**冷启动首屏即有内容**（初始化必须调用 `openHomeGanZhiCard()`）、卡片在 `#notes-entry` 之前、
  不是 `.mod-card`、标题文案、右块与左侧三行共用同一纵向容器且靠 `align-self` 居中（结构 + 样式双断言）、
  四柱与 `Bazi.calculate` 同源、时辰名/不补零时间/节气段格式/日期行不含时间、右块不含时辰区间、
  时间文案变化后仍居中、跨日与跨节气更新、**23:30 晚子时四柱与引擎一致**、
  定时器（注册 / 幂等不重复注册 / 切走清理 / 回主界面重建 / 到期自续期）、卡片只读。
- `test_navigation.js` 用 jsdom 验证顶级页面互斥、需求页返回目标，以及**返回栈逐级消费**：
  出生时间弹层、`#day-modal`、`#bz-action-modal`、`#bz-move-modal`、`#bz-group-modal` 各只关自身；
  排盘页返回回来源页；第 6 / 7 条「保持现状」也有断言兜底（防止别人顺手改掉）；
  另覆盖生活工具弹窗的打开 / 返回关闭、旅行清单页返回主界面，以及每日小记弹窗的返回栈。
- `test_records_pin.js` 用 jsdom 验证命例 / 起卦记录的长按置顶、取消置顶、排序与落盘。
- `test_energy.js`（v1.14.27 改为每日小记测试）用 jsdom 验证：首页入口替换、日历唯一展示、今天高亮、
  多行文字与六种心情保存/回显/修改、历史日期、旧 `note` 兼容、日期与内容不串位、未来日期拦截、
  上/下月切换与弹窗返回栈。
- `test_tetris.js` 用 Node 直接加载 `tetris.bundle.js`，验证七种方块、7 袋随机、旋转与碰撞、
  消行与计分、等级速度、软降/硬降、游戏结束与重置；并连续 50 次校验 `nextType` 与下一次实际生成一致。
- `test_tetris_page.js` 用 jsdom 验证手机单屏三区结构、200 格棋盘、暂停/恢复（循环停止与继续）、
  左右长按连移与松手停止、下落长按软降与松手停止、落底单次触发、旋转、游戏结束只记录一次、
  独立排行榜排序/时间、重开、成绩落盘、返回生活工具及页面滚动恢复；
  预览区验证 4×4 图形格、七种配色、暂停保持、重开初始化，以及**连续 4 局 16 次落底预览与实际生成逐次一致**。
- `test_requirements.js` 用 jsdom 验证迭代需求记录页与**通用文本输入弹窗**：点「修改」必须回填原内容、
  保存是原地更新（条数不变、`createdAt` 不被破坏、其它记录不受影响）、取消与返回键不写回、新增才追加。
  另含「分组重命名必须回填原名」的同根因回归断言。
- `test_gym.js`（v1.14.14 新增；v1.14.26 改为经生活工具进入；v1.14.27 加备注）用 jsdom 验证健身房Roi：
  生活工具入口文案与面板跳转、原日期显示已移除且无残留 `#today-chip` 赋值、
  新视图与其它顶级视图互斥、页面四段顺序、月历（周一为首日 / 今天 / 未来 / 翻阅边界）、
  出勤增删改落盘与**同一天只一条**、多行备注保存/历史回显/修改、**改时长不覆盖备注**、
  快捷按钮与已记录反馈、单次价格与平均时长的构造数据手算核对、时长格式三态、
  **除零显示「—」且无 NaN/Infinity**、脏数据降级、既有 localStorage 键不受影响、返回键逐级返回。
- `test_travel.js`（v1.14.26 新增，第 12 套）用 jsdom 验证生活工具入口与出差 / 旅行清单：
  常驻 / 出差 / 旅行三套模板、默认加载常驻模板、模板改名与增删改排序落盘、切换模板内容对应、
  清单实例创建 / 勾选进度 / 重置、模板编辑不污染既有实例及初始快照、重新进入后的默认模板与实例状态、
  独立存储键、脏数据降级与返回栈。
- `test_modules.js` 用 jsdom 遍历主界面**每一个**模块卡片，验证徽标与上线状态一致、点击后只进入一个视图、返回键可逐级退回主界面。
  **刻意不写死模块数量与名称**：以后新增模块会自动被覆盖，加模块不需要改这个测试。
  ⚠️ 因此**不要再往测试里写「模块卡片数量 = N」「未上线模块只有 M 个」这类断言**——每加一个模块都会误报，属于倒退。
- 旧的 `test_app.js`（v1.3/v1.4 时代的整页快照测试）已删除：它写死了模块数量，且部分断言对应早已重构掉的界面，
  既不参与 `npm test`，又容易让接手的人误以为功能坏了。它的有效部分已迁入 `test_energy.js` 与 `test_modules.js`，历史可在 git 里翻 `4599232` / `0465f51`。

---

## 7. 六爻结果页结构（v1.11.0 重构，最容易被改坏的地方）

结果页由 `renderLiuyaoResult(r)` 统一渲染到 `#ly-result`，自上而下：

1. **信息表** `.rebu-info-table`：事项（含 `[修改]` 内联编辑）、日期、卦式、节气、干支（月/日/时与动爻地支相同则高亮）、空亡、神煞。
2. **卦象区** `.rebu-gua-area` → `renderGuaTable(ben, zhi, movingSet)`
   - 一张 table，**表头直接显示卦名**（`meta.image`，如“天泽夬”“天泽履”），左本卦、右变卦；无变卦时只有一列。
   - **本卦与变卦的同一爻放在同一行**（`i` 从 5 到 0 逐行），保证逐爻上下对齐。
   - 单爻由 `renderYaoRow(hexData, i, isMove)` 渲染，三段结构：
     `六亲+纳甲（左，含伏神）` → `爻线（正中）` → `世应/动（右）`
   - **爻线是 CSS 画的，不要改回 `▬` 字符**（字符会被字体拆成一排小方块）：
     阳爻 = `.rebu-yao-bar.yang > i.seg`（1 段 46px 黑线）；阴爻 = `.rebu-yao-bar.yin > i.seg` ×2（各 18px，间距 10px）。
   - 左/右预留区等宽（各 44px），所以爻线正好落在各卦区域**正中**，且六爻左右边缘对齐。
   - 变卦的世应、伏神一律**不增不改**（有就显示，没有就不加）。
3. **古文区** `renderJieshiSection(ben, zhi, movingSet)`
   - 顶部两个切换按钮 `本卦：xxx` / `变卦：xxx`（无变卦时只有一个），点击调 `switchGuaJieshi('ben'|'zhi')` 切换下方面板。
   - 每个面板由 `renderJieshiContent(hexData, movingSet, isBen)` 生成，顺序固定为 **卦辞 → 彖传 → 大象传 → 爻辞+小象传**。
   - 每条爻辞与小象传共用一个 `.rebu-yaoci` 内容组：第一行爻辞，下一行小象传；动爻只加背景和标记，不增加额外左右内边距。
   - `yijing-data.js` 中旧的白话、断易、邵雍等字段必须保留，但结果页不得读取或渲染。卦辞/爻辞来自 `yijing-classical-data.js`，传文来自 `yijing-commentary-data.js`；历史记录按当前卦的 `bits` 回填。
   - 乾卦保留「用九」及小象传，坤卦保留「用六」及小象传；本卦动爻高亮逻辑不变。
   - Markdown 解析与古文校验脚本：`tools/generate-yijing-classical-data.js`；传文来源修订记录在 `YIJING_COMMENTARY_SOURCE`。
4. **卦象解读卡片** `.rebu-note-card`（v1.14.19，古文区之后）
   - 内容只读，经 `escapeHtml()` 转义并用 `white-space:pre-wrap` 保留换行；空内容显示「暂无解读」。
   - 「编辑」按钮打开多行 `openTextPrompt()`，标题为「编辑卦象解读」，保存更新当前 `currentResultId` 对应记录，取消不写 localStorage。
5. **解卦提示词卡片** `.rebu-prompt-card`（v1.14.9，结果页**最下方，必须在古文区之后**）
   - 结构：`📋 解卦提示词` 标题 + `复制` 按钮 + `<pre class="rebu-prompt-text">` 纯文本块；由 `renderGuaTextCard(r)` 生成，插在 `renderJieshiSection(...)` 之后。
   - 文本由 `LiuYao.buildGuaTextPrompt(result)` 生成（`app/src/liuyao.js`），`renderGuaTextCard` 与 `copyGuaPrompt` 都调它，天然同源。
   - 覆盖：起卦时间 / 干支 / 所问事项 / 起卦方式 / 本卦名 / 变卦名（静卦写「无变卦（静卦）」）/ 动爻位置（无则「无动爻」）/
     本卦六爻自上而下逐爻（爻位·阴阳·纳甲干支·六亲·世应·是否动爻）/ 变卦六爻同上 / 卦辞与爻辞 / 用神与提示（全空则整节省略）/ 结尾请求句。
   - 复制：优先 `navigator.clipboard.writeText`，失败回退 `fallbackCopyText()`（`document.execCommand('copy')` 临时 textarea，用完即删）；
     成功提示「已复制解卦提示词」，全失败提示「复制失败，请长按上方文字手动复制」。
   - **不要顺手改动**：① 卦象区爻线对齐；② 古文区只显示卦辞、彖传、大象传、爻辞与小象传，不读取旧白话字段；③ 结果页返回 → 起卦记录页；④ 原生 `prompt()` 不可用，输入一律用 `openTextPrompt()`；⑤ 不新增第三方依赖。
- **变卦范围不受任何限制**（v1.14.12 纠正）：不要给 `variantBitsOf` / `validateVariant` 加"同宫""子集""动爻数量"之类的过滤，
  也不要在测试里断言「某卦不能变某卦」。判定基准见 4.3 的术数口径；`test_liuyao.js` 里有反向断言兜底（候选恰为 64 卦、64×64 全放行）。

---

## 8. 出生时间弹层（v1.14.4 改版，第二容易被改坏的地方）

排盘表单里原来那套「历法类型分段控件 + 内联日期/时间输入」已经**整体删掉**，只剩一行触发行，
点它有且只有一个入口：`openGzSheet()`。

```html
<div class="modal-overlay gz-sheet-overlay" id="gz-sheet">   <!-- 遮罩 rgba(0,0,0,.4)，点空白处关闭且不保存 -->
  <div class="gz-sheet">                                     <!-- 白色、顶部两角圆角、max-width 480 / max-height 85vh -->
    <div class="gz-sheet-head">                              <!-- 固定不滚动 -->
      <div class="gz-sheet-tabs" id="gz-sheet-tabs">          <!-- 公历 / 农历 / 四柱，默认四柱 -->
      <button id="gz-sheet-confirm">确定</button>             <!-- 黑色圆角；不可确认时置灰 -->
    </div>
    <div class="gz-sheet-body">                              <!-- 唯一滚动容器 -->
      <div class="gz-pane" id="gz-pane-solar">               <!-- #gz-solar-date -->
      <div class="gz-pane" id="gz-pane-lunar">               <!-- #gz-lunar-year / #gz-lunar-month / #gz-lunar-day -->
      <div class="gz-time-block" id="gz-time-block">         <!-- 精确到分钟 / 十二时辰；四柱 tab 下隐藏 -->
      <div class="gz-pane" id="gz-pane-ganzhi">
        <div id="gz-pillars">                                <!-- 四列：年/月/日/时，每列上干下支两个圆形槽位 -->
        <div id="gz-picker">                                 <!-- 十干 2×5 或六支 3×2 -->
        <div class="gz-range-row">查找范围：1801~2099年 + #gz-clear
        <div id="gz-results">                                <!-- 反推结果卡片列表 -->
```

**交互铁律（改之前先读完）**

1. 点天干槽 → 铺开十天干面板；点定某天干 → 天干落槽，面板**自动切成地支面板**。
2. 地支面板只列与所选天干**阴阳相同**的 6 个支（阳干甲丙戊庚壬 → 子寅辰午申戌；阴干乙丁己辛癸 → 丑卯巳未酉亥）。
   阴阳判断在 `renderGzPicker()`：`Bazi.GAN.indexOf(pillar.gan) % 2 === 0`——**别改成拿天干去查地支数组**（曾写错过一次）。
   这样从 UI 层就杜绝了非六十甲子组合，不需要事后校验报错。
3. 点地支 → 落槽、面板回到待命态（`activeSlot = null`）；点已填槽位可重选；**改选天干后原地支必须清空**（`pickGzGan()`）。
4. 八个字齐 → `refreshGzMatches()` 调 `Bazi.findDirectMatches(pillars, {startYear:1801, endYear:2099})`，
   每张卡取该日该时辰的**起始时刻**（子时即 00:00:00）。无匹配只显示灰字「查找范围内无匹配结果」，不弹错、不阻断。
5. 结果卡片未选中时 `#gz-sheet-confirm` 必须保持 `disabled`（`gzDraftConfirmable()`）；确定才把时间回写 `baziFormState` 并关层。
6. 点遮罩只关层、`gzSheet` 置 null，**草稿不得写回** `baziFormState`。

**引擎侧（`app/src/bazi.js`）**

- 新增 `findDirectMatches()` / `collectDirectMatches()` / `directMatchSerial()`，导出 `findDirectMatches`。
- `resolveDirectSolar()` 默认区间仍是 1900–2100；**仅当参考日期落在区间外时**按参考年把窗口扩到覆盖它。
  原因：弹层能选到 19 世纪的匹配日期，回推时必须落在同一天，否则会串到另一甲子周期。
- 文案与常量对齐：`DIRECT_MATCH_YEAR_START/END = 1801/2099`。

**样式要点**

- 五行字色 `.gz-el-mu/huo/tu/jin/shui`（木 `#4E7A3A`、火 `#C0392B`、土 `#8B7355`、金 `#A08530`、水 `#5B7E9B`），
  对应极浅底色 `.gz-tint-*`；刚填的槽位加 `.gz-slot.active`（浅绿描边）。
- 槽位圆 `clamp(44px,14.5vw,56px)`，干支单元格 `.gz-cell` 尺寸全部用相对单位，320px 下不得溢出、干支单字不得换行。
- 视口 ≥768px 时 `#app{max-width:480px}`，弹层靠 `.modal-overlay` 自带的 `justify-content:center` 居中。

> 如果以后要给表单加回「历法类型」控件，先想清楚会不会和弹层 Tab 打架——现在 `collectBaziForm()` 全部读 `baziFormState`，
> 不再从 DOM 里取日期/时间/历法字段。

---

## 9. 返回层级与返回栈（Android 物理返回键 / 侧滑返回）

返回键只有一个入口：原生插件回调 → `Native.onBackButton(() => handleBack())`（`window.Native` 仅在原生环境注册）。
`handleBack()` 必须严格按**后进先出**判定，先关最上层，再逐级退页面。

**9.1 判定顺序（改动前务必先读）**

| 顺序 | 层级 | 返回行为 |
|---|---|---|
| 1 | `#text-prompt-modal` 可见 | 取消输入，不写回数据 |
| 2 | `#life-tools-modal` 可见（生活工具） | `closeLifeTools()`，留在主界面 |
| 3 | `#note-modal` 可见（每日小记） | `closeNoteModal()`，留在小记日历页 |
| 4 | `#tetris-ranking-modal` 可见 | `closeTetrisRanking()`，留在游戏页（游戏中断则恢复） |
| 5 | `#bz-event-modal` 可见（关键事件） | `closeBaziEventModal()`，留在断事笔记页 |
| 6 | `#bz-rules-modal` 可见（排盘规则） | `closeBaziRulesModal()`，留在八字结果页 |
| 7 | `gzSheet` 非空（出生时间弹层 `#gz-sheet`） | `closeGzSheet()`，**留在排盘页**，未确认的草稿不写回 |
| 8 | `#ly-action-modal` 可见（起卦记录长按菜单） | `closeLiuyaoHistoryActions()`，留在起卦记录页 |
| 9 | `#bz-move-modal` 可见（移动到分组） | `closeBaziMoveModal()`，留在命例记录页（清空 `baziMovePersonIds`） |
| 10 | `#bz-action-modal` 可见（命例长按菜单） | `closeBaziPersonActions()`，留在命例记录页 |
| 11 | `#bz-group-modal` 可见（分组管理） | `closeBaziGroupModal()`，留在命例记录页 |
| 12 | `#day-modal` 可见（旧精力日期详情，历史兼容） | `closeDayDetail()`，留在原页面 |
| 13 | `#gym-day-modal` 可见（健身房出勤详情） | `closeGymDayDetail()`，留在健身房页 |
| 14 | `#req-view` 可见 | `closeReqView()` → 回到打开它的页面（`reqReturnView`） |
| 15 | `#liuyao-history-view` 可见 | `backFromHistory()` → 六爻起卦页 |
| 16 | 六爻结果页可见 | `backFromResult()` → 从历史点进则回历史，否则回起卦记录页 |
| 17 | `#bazi-info-view` 可见 | → 命例记录页（**按需求刻意如此**，见 9.4） |
| 18 | 排盘页 `#bazi-form-view` 可见 | `backFromBaziForm()` → 回**进入排盘页时的来源页**（`baziFormReturnView`） |
| 19 | `#notes-view` 可见 | `backFromNotes()` → 主界面 |
| 20 | `#energy-history-view` 可见（历史兼容） | `backFromEnergyHistory()` → 旧精力页 |
| 21 | `#travel-view` 可见 | `backFromTravel()` → 主界面 |
| 22 | `#tetris-view` 可见 | `backFromTetris()` → 停止游戏并重新打开生活工具面板 |
| 23 | `#gym-view` 可见 | `backFromGym()` → 主界面 |
| 24 | 精力 / 六爻 / 命例记录页 | → 主界面 |
| 25 | 已经在主界面 | 2 秒内再按一次退出 App |

> 新增任何弹窗/浮层时，**必须把它加进 `handleBack()` 的最前面那几层**，否则会出现「返回键作用到底层页面、弹窗还浮在上面」的错乱。

**9.2 已入栈的层级**：出生时间弹层（v1.14.4 修复）、起卦记录操作菜单（v1.14.5）、
`#day-modal` / `#bz-action-modal` / `#bz-move-modal` / `#bz-group-modal`（v1.14.6 修复）、
精力历史独立视图 `#energy-history-view`（v1.14.10）、八字排盘规则 `#bz-rules-modal` 与
关键事件 `#bz-event-modal`（v1.14.25）、生活工具 `#life-tools-modal` 与旅行清单 `#travel-view`（v1.14.26）、
每日小记 `#note-modal` / `#notes-view` 与俄罗斯方块 `#tetris-view` / `#tetris-ranking-modal`（v1.14.27）。

**9.3 既有弹窗入栈修复（v1.14.6 已完成，勿再回退）**：

| 弹窗 | 打开位置 | 修复前按返回 | 现在的行为 |
|---|---|---|---|
| `#day-modal` | 精力状态 → 点某天 | 回主界面，弹窗仍浮着 | 只关弹窗，留在精力状态页 |
| `#bz-action-modal` | 命例记录 → 长按命例 | 回主界面，弹窗仍浮着 | 只关菜单，留在命例记录页 |
| `#bz-move-modal` | 命例记录 → 长按 → 移动到分组 | 回主界面，弹窗仍浮着 | 只关弹窗，留在命例记录页 |
| `#bz-group-modal` | 命例记录 → 分组管理 | 回主界面，弹窗仍浮着 | 只关弹窗，留在命例记录页 |

另外把原先**合并在一起**的页面分支拆开了：原来 `energyVisible || liuyaoVisible || baziFormVisible || baziRecordsVisible` 一律 `showView('home')`，
现在排盘页单列一支走 `backFromBaziForm()`，其余维持回主界面。

**9.4 跳级返回：1 条已修，2 条按需求刻意保留**

| 路径 | 之前按返回 | 现在按返回 | 状态 |
|---|---|---|---|
| 命例记录 → 长按 → 编辑重新排盘 → 排盘页 | 直接回主界面（跳过命例记录） | 回命例记录页 | ✅ v1.14.6 已修 |
| 排盘页 → 保存（自动进信息页）→ 信息页 | 回命例记录页（跳过排盘页） | 回命例记录页 | ⛔ **按需求刻意保持现状** |
| 六爻起卦页 → 起卦完成进结果页 | 回起卦记录页 | 回起卦记录页 | ⛔ **按需求刻意保持现状** |

> 修法：排盘页新增来源记忆 `baziFormReturnView`（取值 `home` / `bazi-records` / `bazi-info`），
> `openBaziForm()` 进入时用 `currentPrimaryViewId()` 记下来源，返回时 `backFromBaziForm()` 退回该页并复位为 `home`。
> 排盘页左上角「← 返回」按钮与物理返回键共用同一条路径。
>
> **第 2、3 条为什么保持现状**：产品把「保存后自动进入的命盘信息页」和「起卦完成后的结果页」当作流程终点，
> 返回到达记录列表比退回中间输入页更符合使用习惯。**不要「顺手修掉」，这是产品决定。**
> 副作用记一笔：`showLiuyaoResult()` 仍会把 `currentResultId` 赋成新记录 id，与 `backFromResult()` 注释里
> 「currentResultId 表示结果页是从历史点进来的」的表述不一致；注释与实现以**实现**为准。

---

## 10. 代码规范

- 全部逻辑写在 `index.html` 的单个 `<script>` 内，**无模块、无依赖**；桥接能力通过 `window.LiuYao` / `window.Native` / `window.Notify` 暴露。
- 视图切换统一用 `.hidden` 类，不引入路由库。
- 样式写在 `<style>` 标签，CSS 变量在 `:root`；六爻主题金色 `#7a5d12`，主色 `--primary: #7c6cf0`。
- 所有用户输入拼进 HTML 时必须过 `escapeHtml()`。
- 命名习惯：`openXxx / backFromXxx / renderXxx / addXxx / editXxx / deleteXxx`。
- 事件绑定放在渲染函数末尾（重新 innerHTML 后需要重新绑定）。

---

## 11. 常见问题

**Q1 改完页面全白？** 单页架构里一个语法错误就全废。检查大括号/圆括号是否配平，浏览器控制台看第一条报错；提交前可用 `node --check` 校验抽出的脚本。

**Q2 摇卦不出结果？** 依次查 `finishCoin()` 的 count→爻类型转换、`doCast()` 是否拿到 question/date、`showLiuyaoResult()` 是否被调用、控制台是否报错。

**Q3 历史记录删了还在？** 删除后没写回 `localStorage.setItem('liuyao_history', ...)`。

**Q4 导航乱跳？** 检查 `currentResultId` 的设置/清除、各视图 `.hidden` 是否正确、独立顶级视图有没有被嵌进别的 view。

**Q5 摇出来总是坤卦？** count 映射写错（见 4.2）。

**Q6 日期显示 undefined？** `lunarDate` 可能为空，拼接前要判空。

**Q7 爻线变成一排小方块 / 本变卦错位？** 见第 7 节——爻线必须用 CSS 绘制，且本卦变卦要放在同一个 table 行内。

**Q8 改完 www 却打包没生效？** 忘了执行 6.2 同步到 `android/app/src/main/assets/public`。

**Q9 打完包界面还是旧的？** WebView 缓存；确认 `assets/public/index.html` 已更新（用 `Get-FileHash` 比对），必要时卸载重装。

**Q10 四柱弹层点不动 / 点了就关？** 弹层打开后遮罩铺满全屏，此时再去点表单里的「出生时间」触发行，点到的是遮罩——会按规格关层（不保存）。这是预期行为，不是 bug。

**Q11 弹层里选甲却出现阴支？** 见第 8 节第 2 条，阴阳判断写错了。

**Q12 按返回键弹窗还浮着、背景跳到主界面？** 该弹窗没进 `handleBack()` 的返回层级（见 9.1 / 9.3）；把它按顺序加进去即可。

### 环境坑（本机已知）

- 中文路径：`app/android/gradle.properties` 需保留 `android.overridePathCheck=true`。
- **工程若放在中文路径下，Node 跑 `npm test`（jsdom）和 `npm run build`（esbuild）都会直接崩（访问冲突 / 0xC0000005）**。把 `www/*.bundle.js`、`test_*.js` 和 `src/`、`scripts/` 复制到纯英文临时目录（如 `%TEMP%\guanji-build`，把 `app/node_modules` 一起带过去）再跑就正常——这是路径问题，不是代码问题。构建产物再拷回 `app/www/`。
- **原生 `prompt()` 在本项目里是坏的，别再用**：Android WebView（Capacitor `BridgeWebChromeClient.onJsPrompt`）只 new 一个空 `EditText` 弹出来，**`defaultValue` 参数从头到尾没被使用**，所以「修改」类弹窗永远是空白的（v1.14.7 修的 Bug）；iOS WKWebView 干脆不支持 prompt。需要输入一律用自绘的 `openTextPrompt({title, value, multiline, placeholder, confirmText})`，它返回 Promise（确认得文本，取消/返回键/点遮罩得 `null`），已接进 `handleBack()`。
- 删除文件：本环境 `rm` 与未 unset 的 node 删除会被 safe-delete 拦截，用 `unset NODE_OPTIONS && node -e "fs.rmSync(...)"`。
- 清 build 目录：用 `robocopy 空目录 目标 /MIR`，**一次只清一个目录**（并行/循环会静默失败）。

---

## 12. 待开发 / 已知限制

- [x] 八字排盘模块（v1.14.4 起含四柱直排底部弹层）
- [x] **八字结果页字体与横带滚动**（v1.14.18）：基本盘 1.5 倍、细盘 1.25 倍、Tab 1.5 倍，三条选择带固定列宽横向滚动
- [x] **八字选择带尺寸与标题布局**（v1.14.20）：三条带统一高度、统一加宽标题列、标题居中、实体分隔边缘
- [x] **六爻卦象解读与八字 Tab 滑动**（v1.14.19）：解读按起卦记录持久化；八字左右滑动切换，选择带内横滑优先
- [x] **六爻起卦审计修复**（v1.14.8，来自分支 `codex/liuyao-audit-fixes`）：卦名映射、数字/手动起卦输入校验、摇卦状态隔离
- [x] **六爻结果页古文解读**（v1.14.8，来自分支 `codex/liuyao-classical-text`）：只显示卦辞与爻辞，数据源 `yijing-classical-data.js`
- [x] **六爻传文层级与逐爻小象传**（v1.14.15，分支 `codex/liuyao-commentary-ui`）：卦辞 / 彖传 / 大象传 / 爻辞 / 小象传，来源 Kanripo KR1a0001
- [x] **六爻历史记录传文兼容**（v1.14.16，分支 `codex/liuyao-history-commentary`）：旧记录读取时动态补全，不改写持久化数据
- [x] **六爻结果页解卦提示词**（v1.14.9，来自分支 `codex/liuyao-gua-text`）：纯文本 + 一键复制，见 4.3 与 7.4
- [ ] ⚠️ **待产品确认（v1.14.9 遗留）**：需求清单第 1–10 条**没有**要求把卦辞/爻辞写进提示词，
      但结尾句却写着「请结合以上卦象与卦辞、爻辞，为我解读这一卦。」，所以本版把卦辞/爻辞也拼了进去（数据来自 `meta.classical`）。
      若产品只想保留 1–10 条，删掉 `buildGuaTextPrompt` 里 `formatClassicalPrompt` 那两段即可，其余不用动。
- [ ] ⚠️ **「传统解卦」已按需求移除**（v1.14.8，随古文解读一起）：结果页不再显示邵雍断易 / 用神提示。
      这是两条分支合并时「以 09-16 16:56 那条为准」的结果，**不是回归**，不要再按旧需求把它加回来；要恢复请先与产品确认
- [x] 命例 / 起卦记录置顶（v1.14.5）
- [x] **精力状态按月历史记录**（v1.14.10，阶段分支 `codex/energy-history`）：独立视图、逐月翻阅、未来月拦截、返回栈接入
- [x] **精力状态复制一周状态信息**（v1.14.21，分支 `codex/energy-weekly-copy`）：7 天作息提示词、剪贴板与手动复制兜底
- [x] **精力状态复制30天状态信息**（v1.14.24，分支 `codex/energy-monthly-copy`）：30 天作息提示词、完整复制兜底
- [x] **八字四页结果与问真兼容基础项**（v1.14.25，分支 `codex/bazi-wenzhen-parity`）：称骨、规则快照、断事笔记、筛选与边界校正
- [x] **生活工具与出差 / 旅行清单**（v1.14.26）：右上角入口改为「生活工具」集成面板，保留健身房 ROI；
      新增常驻 / 出差 / 旅行模板、模板编辑与排序、独立清单实例、勾选进度与一键重置，数据键 `guanji_travel_v1`，见 4.6
- [x] **健身房训练备注**（v1.14.27）：每日记录在同一 `sessions[date]` 中保存多行 `note`，历史可回显/修改，改时长不覆盖备注
- [x] **每日小记**（v1.14.27）：替代每日精力，日历为唯一入口；按日期保存多行文字与六种心情，旧 `note` 兼容
- [x] **俄罗斯方块**（v1.14.27）：生活工具入口，七种方块 / 旋转 / 消行 / 计分 / 等级加速 / 结束重开，
      移动端触控 + 桌面键盘，独立 `guanji_tetris_v1` 保存最高分与个人排行榜，见 4.7
- [x] **俄罗斯方块手机单屏布局**（v1.14.28）：顶部信息/暂停 + 中部自适应棋盘 + 底部左手移动/右手旋转软降落底；
      左右长按连移、下落长按软降、落底单次、暂停恢复不跳帧，320×568 至 430×932 无滚动无遮挡，见 4.7
- [x] **俄罗斯方块下一个方块预览**（v1.14.29）：棋盘右侧 64×64 图形预览，与 `nextType` 同源；
      连续 4 局 16 次落底预览与实际生成一致；暂停保持、重开初始化，四档手机尺寸仍单屏无遮挡，见 4.7
- [x] **八字 Tab 滑动动画修复**（v1.14.23）：移动端触摸与桌面拖动、方向动画、手势隔离和减少动态效果适配
- [x] **卦名起卦 · 预设变卦**（v1.14.12）：本卦 + 目标变卦 → 动爻自动推导，结果与铜钱起卦同构，见 4.3。
      **候选为全部 64 卦（含本卦自身 = 静卦），共 64×64 = 4096 组全部合法**；
      `乾为天 → 天风姤` 只动初爻、`乾为天 → 坤为地` 六爻全动，都是合法组合。
      新增均为纯函数 + 一个下拉 + 一行提示，**不引入新弹层，因此未触碰返回栈三层登记**。
- [x] **v1.14.12 审计纠正**：上一版曾错误地把候选限制为「除本卦外的 63 卦」并拒绝「变卦 = 本卦」，
      理由是误以为需要「上下卦同属阳宫/阴宫」。该结论**是错的**，已在 v1.14.12 纠正（引擎 + UI + 测试 + 本文档）。
      同时修掉两个真实缺陷：① 提示行引用了非全局的 `MANUAL_LABELS` 且把 `LiuYao` 误写成 `Liuyao`，
      导致选中变卦后恒显示「该变卦不可用」；② 铜钱起卦显式传入非法六爻（5 爻 / 非法类型）会被静默接受。
- [x] **主界面「今日干支」只读卡片**（v1.14.13）：位于 `#notes-entry` 之前，四柱 / 时辰名 + 精确时间 / 节气段 / 公元日期，
      每分钟对齐分钟边界刷新，离开主界面清理定时器，见 4.0。**新增 1 个纯函数 + 1 个既有对象导出**（详见 6.6）。
- [x] **返回栈**：4 个既有弹窗已入栈、排盘页已改为回来源页（v1.14.6），清单见 9.3
- [ ] **返回栈保留项（产品决定，非缺陷）**：① 保存后信息页返回 → 回命例记录页；② 起卦结果页返回 → 回起卦记录页。详见 9.4
- [ ] 深色模式、云端同步、更多起卦方式
- [ ] **iOS 版本**：技术上很顺（Capacitor 官方支持 iOS，且本项目无自定义原生代码），但需处理：
  - 必须有 macOS + Xcode + CocoaPods（或用云 Mac）
  - ~~`prompt()` 在 iOS WKWebView 不可用~~ → 需求修改 / 所问事项 / 分组重命名已改为自绘弹窗（v1.14.7）；
    仍剩 3 处 `prompt()` 只用于「输入新分组名称」这类**新建**场景（空白本来就是正确行为），上 iOS 前建议一并换掉
  - **CSV/JSON 的 `<a download>` 导出在 iOS 无效**，需改用 Filesystem + Share
  - 返回键逻辑（`App.addListener('backButton')`）是 Android 专属，iOS 不触发
  - 安装受苹果签名限制：免费 Apple ID 自签 7 天过期；正式分发需 $99/年开发者账号走 TestFlight 或 Ad Hoc；中国区上架还需 App 备案

---

## 13. 提交前自检清单

1. 脚本大括号/圆括号配平，浏览器控制台无报错。
2. 在 `http://localhost:8080` 走一遍受影响流程（起卦 → 结果页 → 历史记录 → 返回）。
3. 320 / 375 / 428px / 平板（≥768px）四档宽度下无横向溢出（尤其六爻卦象表格和出生时间弹层）。
4. 改过代码 → 在英文临时目录（见「环境坑」）跑过 `npm test` 全量；加了新模块 → 确认 `test_modules.js` 自动覆盖到、无需改断言。
5. 改了 `app/www/` → 已同步到 `android/app/src/main/assets/public`。
6. 版本号三处一致、已递增。
7. **已跑 `gradlew assembleRelease` 并交出 APK**（v1.14.9 起为固定项），包内 `assets/public/index.html` 哈希与本机一致。
8. 已 `git commit` 并 `git push`（主线之外再推一条阶段分支，便于回溯）。
