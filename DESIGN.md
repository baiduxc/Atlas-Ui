# Atlas UI · 设计规范

> 版本 v4.4 · 本文件是 Atlas UI 的唯一设计依据；令牌取值以 `assets/tokens.css` 为准，组件实现以 `assets/components.css` / `assets/motion.css` / `assets/advanced.css` / `assets/ai.css` / `assets/workspace.css` / `assets/v3.css` / `assets/atlas.css` / `assets/statusbar.css` 为准。

---

## 0. 定位与使用方式

Atlas UI 是一套**中性、克制、可长期维护**的后台设计系统：

- 灰纸面 + 浅卡 + 胶囊控件，信息密度高但不吵；
- 全站只有一个强调色（绿），只用于“选中 / 开关 / 主操作 / 数据 / 正常态”；
- 标题极细、数字极大、标签极小全大写，形成强烈层级；
- 动效只在展示层出现，数据区保持瞬时更新。

**使用顺序**：先读 §2 六条基因与 §3 令牌 → 从 §4 壳布局起步 → 用 §5 组件拼页面 → 需要展示效果时再加 §6 动效 → 提交前过 §11 验收清单。任何本文未写的，默认「不新增」。

---

## 1. 一句话风格

> 北欧极简的**中性灰纸面**上，浮着**近白大圆角卡片**（白色发丝边 + 磨砂，**不投影**），导航/切换器做成**胶囊分段**，标题极细、数字极大、标签极小全大写，**全站只有一个绿色**。

---

## 2. 六条视觉基因（改动任何一条，风格即失效）

1. **灰底不白底**：页面底 `#ececee`，卡片 `#fafafa`；永远只有“灰纸面上浮着浅卡”这一种明度关系。
2. **卡片 = 近白面 + 白色发丝边 + 磨砂（不投影）**。边框是 `rgba(255,255,255,.85)` 的**亮线**，不是灰线；v3.2 起全局取消卡片 `box-shadow` 与大扩散阴影，层级只靠 1px 边线与表面明度；状态栏、控制台、播放器、停靠栏、悬浮窗同样不投影（`--glass-shadow` / `--win-shadow` 为透明零值）。
3. **胶囊分段**：所有“多选一”控件都是「灰胶囊底 + 4px 内边距 + 内部圆角按钮」，选中项是凸起块（主导航白、弹窗内 Tab 浅灰，刻意分两级）。禁止下划线 Tab、方形 Tab。导航默认是顶部胶囊；V3 的左右分栏布局允许纵向侧栏导航 `.v3-nav`（激活项白凸起），组件目录与属性面板允许一层可展开子菜单，禁止汉堡抽屉和更深嵌套。
4. **字重反差**：H1 `275`、KPI `300`、极小标签 `11px / 650 / 大写 / +0.1em`；中间字重（500/800）几乎不用。
5. **单色强调**：每套配色采用一种强调色，默认使用松影绿，仅限五处——选中、开关、主按钮、数据（曲线/进度/正常态）、焦点环。金 `--color-gold` 只做次要数据与预警，红只做错误/危险。
6. **圆角克制**：卡片 12、输入 9、主按钮 10、弹窗 15、胶囊 999。没有 20px+，没有直角，没有半圆角混搭。

---

## 3. 设计令牌

> 完整定义与注释见 `assets/tokens.css`。组件样式**只允许**引用变量，不得出现十六进制颜色或魔法数字。

### 3.1 颜色

| 令牌 | 浅色 | 深色 | 语义 |
|---|---|---|---|
| `--color-bg` | `#ececee` | `#1b1c1e` | 页面底 |
| `--color-surface` | `#fafafa` | `#232427` | 平面 |
| `--color-surface-strong` | `#ffffff` | `#2a2b2f` | 凸起：选中块、弹窗、输入提亮 |
| `--color-surface-secondary` | `#f0f0f1` | `#1d1e21` | 凹陷：胶囊底、代码块、hover |
| `--color-text-primary` | `#1c1c1e` | `#f2f2f3` | 一级文字 |
| `--color-text-secondary` | `#5a5a5e` | `#a9aaaf` | 副文案 |
| `--color-text-tertiary` | `#68686e` | `#a2a3aa` | 标签、表头、占位、空态 |
| `--color-border` | `rgba(28,28,30,.10)` | `rgba(255,255,255,.09)` | 输入框边、分隔线 |
| `--color-border-light` | `rgba(28,28,30,.07)` | `rgba(255,255,255,.06)` | 表格行线、图表网格 |
| `--color-accent` | `#16794f` | `#3ecf8e` | 唯一强调色 |
| `--color-accent-soft` | `rgba(22,121,79,.14)` | `rgba(62,207,142,.13)` | 焦点环、选中底、光晕 |
| `--color-accent-inverse` | `#ffffff` | `#07281a` | 绿底上的字（深色是墨绿，不是白） |
| `--color-gold` | `#9a7433` | `#d9bc85` | 次要数据、预警 |
| `--color-error` | `#c0392b` | `#ff9295` | 错误、危险 |
| `--color-overlay` | `rgba(20,20,22,.45)` | `rgba(10,10,12,.6)` | 弹窗遮罩 |
| `--nd-card-bg` | `rgba(250,250,251,.93)` | `rgba(38,39,43,.92)` | 卡片底（半透明为磨砂服务） |
| `--nd-card-line` | `rgba(255,255,255,.85)` | `rgba(255,255,255,.08)` | 卡片白色发丝边 |
| `--nd-shadow-card` | `0 0 0 0 transparent` | `0 0 0 0 transparent` | 已取消卡片阴影：卡片只用发丝边 + 明度分层；阴影仅用于按钮、弹层和焦点环 |

**色彩规则**
- 明度顺序保持 `bg < surface-secondary < surface < surface-strong`；新增表面色只能插进这个序列。
- 半透明/混色统一 `color-mix(in srgb, 基色 N%, transparent)`，禁止新增硬编码灰。
- 焦点环固定：`outline: 2px solid var(--color-accent); outline-offset: 3px; border-radius: 4px`。

### 3.2 圆角

| 令牌 | 值 | 用在哪 |
|---|---|---|
| `--radius-xs` | 6px | 标签、徽章 |
| `--radius-sm` | 9px | 输入框、幽灵按钮、导航项、下拉项 |
| `--radius-btn` | 10px | 主/次按钮、图标按钮 |
| `--radius-md` | 11px | 通知条、代码块、下拉面板 |
| `--radius-lg` | 12px | 卡片、导航胶囊、Tabs、Toast |
| `--radius-xl` | 15px | 弹窗、登录卡、抽屉 |
| `--radius-pill` | 999px | 开关、进度条、胶囊 |

### 3.3 间距与尺寸

`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40`，页宽 `1360`。

关键落位：卡片内边距 `20 22`；网格内卡片 `18 20`；卡片之间 `24`；网格间距 `20`（密集 `12`）；页面左右 `20`；内容上 `26` 下 `48`；顶栏上 `14` 下 `10`。

控件高度：`--control-h: 48px`（单行控件统一）、`--control-h-sm: 38px`、`--control-h-xs: 32px`。

### 3.4 字体

```
--font-sans: Inter, -apple-system, "SF Pro Display", "PingFang SC",
             "HarmonyOS Sans SC", "Microsoft YaHei", "Noto Sans SC", …
--font-mono: "JetBrains Mono", "SF Mono", "Cascadia Code", Consolas, …
body: 15px / 1.6 / 400
```

| 令牌 | 值 | 用法 |
|---|---|---|
| `--text-h1` | `clamp(30px, 4.6vw, 50px)` | H1，`275`，`-0.02em`，`1.12` |
| `--text-body` | `15px` | 正文、表格、表单 |
| `--text-caption` | `13px` | 说明、次要信息 |
| `--text-label` | `11px` | 大写小标签，`650`，`+0.1em` |

字重档位：`275 / 300 / 400 / 450 / 550 / 600 / 650 / 680 / 700 / 750`。**不要用 500、800**。

### 3.5 阴影与层级

| 令牌 | 值 | 用途 |
|---|---|---|
| `--shadow` | `0 1px 4px rgba(0,0,0,.05)` | 顶栏图标按钮、小控件 |
| `--shadow-float` | `0 1px 5px rgba(0,0,0,.12)` | 选中块、下拉层 |
| `--shadow-pop` | `0 12px 36px rgba(0,0,0,.14)` | 弹窗、下拉菜单、图表悬浮卡 |
| `--glass-shadow` / `--win-shadow` / `--win-shadow-active` | `0 0 0 0 transparent` | 状态栏 / 控制台 / 播放器 / 停靠栏 / 悬浮窗：不投影 |
| `--nd-shadow-card` | `0 0 0 0 transparent` | 卡片：不投影 |
| 主按钮 | `0 1px 2px rgba(0,0,0,.12), 0 4px 14px var(--color-accent-soft), inset 0 1px 0 rgba(255,255,255,.22)` | 绿色主按钮 |

**规则**：卡片、状态栏、控制台、播放器、停靠栏、悬浮窗均不使用装饰性投影；阴影只用于按钮、浮层（弹窗/下拉/提示）与焦点环。

层级：顶栏 `40` → 下拉/提示 `60` → 抽屉 `90` → 弹窗 `100` → toast `200`。

### 3.6 动效与玻璃（v1.1）

| 令牌 | 值 | 用途 |
|---|---|---|
| `--dur-fluid` | 520ms | 导航流体高亮 |
| `--dur-reveal` / `--dur-stagger` | 600ms / 300ms | 错落浮现 |
| `--dur-expand` | 420ms | 原位展开 |
| `--dur-spotlight` / `--dur-dock` | 240ms / 280ms | 追光淡入 / 停靠栏 |
| `--ease-fluid` | `cubic-bezier(.22,1,.36,1)` | 水滴收放 |
| `--ease-reveal` | `cubic-bezier(.16,1,.3,1)` | 浮现 |
| `--ease-expand` | `cubic-bezier(.32,.72,.26,1)` | 展开 |
| `--reveal-y` | `18px` | 浮现位移 |
| `--spot-size` / `--spot-strength` / `--spot-wash` | `260px` / `46%` / `9%` | 追光半径、边光、内辉光 |
| `--glass-bg` / `--glass-line` / `--glass-blur` | 半透明白 / 白线 / `18px` | 玻璃停靠栏 |
| `--dur-window` / `--ease-window` | `420ms` / `cubic-bezier(.22,1.2,.36,1)` | 悬浮窗开关与最大化 |
| `--dur-popover` | `260ms` | 下拉窗弹出 |
| `--dur-chart` | `900ms` | 图表入场绘制 |
| `--dur-shimmer` | `1.4s` | 骨架屏扫光 |
| `--dur-island` | `520ms` | 状态栏动态岛展开 |
| `--sk-base` / `--sk-hi` | 7% / 14% 文字色混合 | 骨架底色 / 扫光高光 |
| `--win-bg` / `--win-shadow` / `--win-shadow-active` | 半透明表面 / 透明零值 | 悬浮窗材质；聚焦靠 z-index 置顶 |
| `--sb-w-float` / `--sb-w-min` / `--sb-w-max` | `480px` / `360px` / `720px` | 状态栏悬浮默认宽与调宽范围 |
| `--sb-w-expanded` / `--sb-w-island-open` | `580px` / `320px` | 悬浮横向展开宽度 / 岛展开宽度 |
| `--sb-h` / `--sb-radius` / `--sb-radius-pill` / `--sb-edge` | `50px` / `15px` / `999px` / `8px` | 状态栏高度、圆角、折叠胶囊圆角、拖动边界 |
| `--sb-anchor-left` / `--sb-anchor-bottom` | `272px` / `16px` | 固定悬浮时的视口锚点（V3 壳侧栏偏移） |
| `--sb-dur-width` / `--sb-dur-expand` / `--sb-ease-width` | `420ms` / `520ms` / `var(--ease-fluid)` | 宽度形变 / 展开过渡 |
| `--sb-orb-size` / `--sb-msg-w` | `58px` / `300px` | 圆形气泡直径 / 气泡消息框宽度 |

---

### 3.7 语义令牌与局部密度

| 令牌 | 使用范围 |
|---|---|
| `--surface-panel`、`--surface-control`、`--line-subtle` | 面板、控件与弱分隔线 |
| `--text-muted`、`--action-primary`、`--action-quiet` | 次级内容、当前操作和低强调选中底 |
| `--radius-panel`、`--radius-field` | 面板和输入框圆角 |
| `--density-gap`、`--density-control`、`--density-text` | 默认 16 / 48 / 15px，紧凑 8 / 32 / 13px，宽松 24 / 48 / 16px |
| `--doc-bar`、`--doc-rail`、`--doc-inset` | 文档工具栏高度、导航宽度与正文留白 |
| `--duration-ambient` | 总览波形缓动周期，减少动效时静止 |
| `--media-dark`、`--media-ink` | 影像衬底和媒体叠字，跨主题保持一致 |

在根元素上设置 `data-theme`。在组件父级使用 `data-density="compact"` 或 `data-density="comfortable"`，省略该属性使用默认值。密度影响留白以及适配的控件尺寸，显式媒体比例、图标和无障碍命中区域仍遵循各自规格。

## 4. 布局

### 4.1 壳

```
body（两枚径向光斑 + 灰底，fixed）
└─ .app
   ├─ header.sidebar        全宽磨砂顶栏（视觉是 header，语义是 aside）
   │   ├─ button.brand      LOGO(30) + 标题，点击回首页
   │   ├─ nav.nav           胶囊分段（grid 1fr/auto/1fr 居中）
   │   └─ .actions          42×42 图标按钮组 / 用户下拉
   ├─ main
   │   ├─ .topbar           只有 H1 + .sub
   │   ├─ .content          max 1360，padding 26/20/48
   │   │   └─ section.view  页面块，用 .hidden 切换
   │   └─ footer.app-footer 11px 三级灰
   └─ 浮层挂 body：.modal / .toast-stack / .drawer / .select-panel / .dropdown-menu
```

### 4.2 顶栏

- 全宽磨砂条 + 内容夹回页宽：`padding: 14px max(20px, calc((100% - 1360px)/2 + 20px)) 10px`。
- 未滚动完全透明；滚动超过 4px 给 `body.scrolled` 加 `color-mix(bg 78%, transparent)` + `blur(10px)`。
- 图标按钮 42×42、`radius 10`、白底 + `--shadow`；没有文字按钮（除用户名胶囊）。
- 禁止侧边栏导航、汉堡菜单、顶栏搜索框、顶栏下边线。

### 4.3 标题区

- 只有 H1 + 一行副标题，没有面包屑、没有页面级按钮组（操作下沉到卡片头）。
- 页面切换只替换文案 + `.view` 显隐，不做页面转场。

### 4.4 内容

- 单列纵向流；卡片之间 24；卡片组用 `.grid.cols-4 / cols-3 / cols-2`（gap 20），KPI 组用 `.grid.cards`（gap 12）。
- 所有卡片左对齐同一基线，不做瀑布流、不做左右分栏仪表盘。

### 4.5 响应式

| 断点 | 变化 |
|---|---|
| `>1120` | 完整版，KPI 4 列 |
| `≤1120` | `cols-4 → 2 列` |
| `≤960` | 顶栏 `flex-wrap`，导航整行横向可滚；`cols-3 → 2`；表格容器横向滚；登录页收窄 |
| `≤760` | `.col-md` 列隐藏 |
| `≤600` | 网格单列；卡片 padding 16；H1 30px；KPI 27px；`.col-sm` 列隐藏；弹窗 padding 22/18；登录页纵向堆叠 |
| `≤560` | 次要列隐藏、恢复码 2 → 1 列 |

**表格窄屏策略**：用类名 `.col-md` / `.col-sm` 隐藏次要列，而不是 `nth-child` 硬编码。


### 4.6 左右分栏布局（V3）

- 结构：`.v3-app[data-layout="side"]` 为两列网格（侧栏 244px + 主区），侧栏 `position: sticky; top: 0; height: 100vh`，品牌、工作区、纵向导航、底部布局切换与用户区。
- **侧栏布局的外层不做卡片**：`.v3-main` 不加 padding、圆角、阴影与背景卡片；侧栏贴视口边缘、主区内容铺满，仅内部卡片保留间距与圆角。顶部/底部间距由 `.v3-content` 单独控制在 28px 量级。
- 顶部导航：`.v3-app[data-layout="top"]` 将侧栏折叠为吸顶横条（品牌 + 居中胶囊导航 + 布局切换 + 用户），主区内容居中于 1320px；切换按钮 `[data-layout-set="side|top"]` 可出现在多个位置。
- 侧栏导航项：纵向圆角 10px 条目，激活项白凸起（深色为 `#3a3b41`），图标激活时用强调绿；顶部模式下导航恢复胶囊分段（`border-radius: 999px`）。
- 响应式：≤900px 时侧栏自动变为顶部横条，导航仅保留图标并横向滚动；≤600px 隐藏品牌 tag 与工作区卡片。
- 实现：`V3.shell(app, viewInit)` 负责视图路由（`[data-view]`、`[data-view-panel]`）、标题/副标题切换与布局切换；切到某视图时惰性执行 `viewInit[name]`，避免隐藏容器内图表按 0 宽绘制。


### 4.7 文档壳与场景

- `index.html` 是唯一产品入口。查询参数 `c` 选中组件，`group` 选中分类，`page` 访问指南、令牌或应用目录，`app` 加载单一应用。每次导航都使用浏览器原生历史和页面生命周期。
- 站点采用通栏顶栏和单层纵向菜单，文档标题用 600 字重。组件示例中的展示型标题保留 275。760px 及以下侧栏转成横向滚动菜单。示例容器必须允许网格项收缩。
- `docs/site.css` 仅负责文档站。导出组件只依赖 `assets/`。应用在首次切换到 AI 画布时挂载，避免隐藏容器内的画布按零宽绘制。原全屏布局样式 `assets/workspace.css` 保留给已有项目。
- `.sb-stage` 同时提供相对定位、拖动边界和容器断点。消息气泡与状态栏分别在舞台内定位，勿移出该容器。用于交互的弹窗和下拉面板仍挂在 body 上。

## 5. 组件规范

> 逐组件示例见 `index.html`；行为 API 见 `assets/ui.js`。以下只列结构与硬规则。

### 5.1 按钮 `.btn`

| 变体 | 规格 | 用途 |
|---|---|---|
| `.btn` | `height 48 / padding 10 22 / 14px / 650 / radius 10`，绿底 + 三层光 | 每屏 1–2 个主操作 |
| `.btn.secondary` | 90% 白底 + `--shadow` + 内高光 | 次要操作 |
| `.btn.ghost` | 透明底，`8 14`，13px，600，radius 9 | 行内操作 |
| `.btn.sm` / `.btn.xs` | 38 / 32 高 | 卡片头 / 表格 |
| `.btn.danger` | 实心红 | 危险确认 |
| `.btn.danger-ghost` | 红描边 | 危险但非主操作 |
| `.btn.icon-btn` | 42×42 | 顶栏图标 |
| `.btn.ink` | 实心反色 | 黑白灰体系：浅色=墨黑底浅字，深色自动反转为浅底深字 |
| `.btn.paper` | 白纸底 + 1px 边 + 软阴影 | 黑白灰体系：次级/工具按钮，悬停抬起 1px |
| `.btn.ash` | 8% 文字色混合底 | 黑白灰体系：低强调工具按钮 |
| `.glow-btn` | 叠加在任意 `.btn` 上 | 流光按钮：`@property --glow-angle` 锥形渐变 + mask 环形，3.6s/圈、悬停 2s；用于每屏 1 个高优操作 |

规则：主按钮永远在一组最右；图标按钮必须有 `aria-label` + `title`；禁止 `transition: all`、加载转圈。

### 5.2 表单

```
.field（margin-bottom 20）
├─ label             11px/650/大写/+0.1em/三级灰
├─ input/select/textarea
├─ .hint             13px 三级灰，line-height 1.7
└─ .err-msg          13px 红（配合 .field.has-error 的红色边框 + 软环）
```

- 单行控件高度 48；聚焦只有“绿边 + 3px 软环”，不位移、不加宽（表单控件不再叠加 `focus-visible` 的 outline）。自绘外框的复合输入容器（如 `.chat-compose`）由外层统一高亮，内部输入控件必须去掉焦点样式。
- `textarea` 最小 84 高；等宽用于链接/证书时加 `.mono-textarea`。
- 两列用 `.row`（gap 16，子项 `flex:1 1 180px`）；极紧组合用 `.row.tight`。
- 分段用 `.section-label`（11px 大写），不用分割线。
- 错误统一 `.field.has-error` + `.err-msg`；一次性结果用 toast，不用行内报错。

**新增控件**：`.check` / `.radio`（18px，含 indeterminate）、`.switch`（44×24）、`.pw`（显隐 + 4 段强度 + 规则）、`.otp`（6 位自动前进）、`.search`、`.tags-field`、`.upload`（虚线拖拽区）、`UI.select`（单选/多选/搜索）。

### 5.3 卡片

- `background: --nd-card-bg; border: 1px solid --nd-card-line; radius 12; padding 20 22; box-shadow: none; backdrop-filter: blur(10px)`。卡片**不使用投影**（v3.2 起全局去掉了卡片 box-shadow 与 inset 高光），只靠 1px 边线与表面明度区分层次。
- 相邻卡片 24（网格内清零：`.grid .card + .card { margin-top: 0 }`）。
- 卡头：h2 15.5/680 + `.desc` 13px，右侧最多 3 个按钮。
- 禁止：卡片套卡片（降级用 `.card-sub`）、彩色卡头、hover 位移。

### 5.4 表格

- 表头 11.5/650/大写/+0.08em/三级灰，仅下边框；行高由 `td padding 12 16` 决定。
- 行 hover 4.5% 灰；无斑马纹、无竖线、无彩头、无选中色块（多选用 `.selected` 7% 极浅底）。
- 数值右对齐 + `.mono` + `tabular-nums`；操作列 `.ops`。
- 多选 / 排序 / 批量条 / 分页：`.table-toolbar` + `.batch-bar` + `UI.tableSelect` + `UI.pager`。

### 5.5 状态表达

- **正常不写文字**：开关打开 + 无徽标；异常才出现 `.status-inline`（8px 点 + 12px 字）。
- `.status-dot.ok` 绿 + 3px 外圈；`.bad` 红；`.warn` 金；默认三级灰。
- 标签=灰，徽章=绿；徽章每屏 ≤1。

### 5.6 反馈四件套

| 级别 | 形式 | 用在哪 |
|---|---|---|
| 一句话结果 | `UI.toast`（底部居中，2.8s） | 复制、保存、刷新 |
| 需要读一句 | `.notice`（常驻，可带标题） | 内网地址、证书状态、危险说明 |
| 需要决策 | `UI.confirm`（Promise\<boolean\>） | 删除、停用、重启、退出 |
| 需要填表 | `UI.modal` / `UI.drawer` | 新增/编辑、详情 |

禁止原生 `confirm/alert/prompt`；危险操作必须“后果 + 疑问句 + 动词按钮 + 实心红”。

### 5.7 弹窗 / 抽屉 / 下拉

- **弹窗**：遮罩 `--color-overlay` + `blur(8px)`；面板 `radius 15 / padding 26 / max-width 680`（`wide` 960 / `narrow` 440）；Esc、点遮罩、×均可关；打开时给其余 body 子节点 `inert`，焦点进面板、关闭归还。
- **抽屉**：右侧，`400 / 520 / 720`，`radius 15 0 0 15`，0.22s 位移；头/体/脚三段，脚右对齐、左侧可放危险操作。
- **下拉**：`min-width 176 / radius 11 / padding 5`；菜单必须挂 `<body>`（见 §9），滚动/缩放/外点关闭。
- **工具提示**：`data-tip="文字"`，深色胶囊，自动翻转。

### 5.8 导航与页内切换

- `.nav`：胶囊分段，选中块由 `motion.js` 生成（见 §6.1）；纯文字，不配图标。
- `.tabs`（弹窗内，灰凸起 38%）与 `.tabs.raised`（页面级，白凸起）二选一，不要混用。
- `.steps`：`li.done / li.current`，流程与向导。

### 5.9 数据展示

- `.metric`：`.k` 11/650 大写、`.v` 26–33/300、`.s` 11.5 二级灰贴底。
- `.ring`：`style="--pct:62"`，conic-gradient，内圈随主题。
- `.meter`：5px 胶囊，绿；`warn` 金、`bad` 红。
- `.kv`：110px 键列 + 值；`.timeline`：8px 点 + 11px 等宽时间。
- `.listbox`：搜索 + 单选/多选 + 脚注计数；`.tree`：级联、半选、折叠。

---

### 5.10 原生组合组件

`assets/atlas.js` 的实例以容器为边界。交互变化通过可冒泡的 `atlas:change` 事件通知外层，载荷读取 `event.detail`。渲染用户文本时使用 textContent 或 UI.esc。仅受信任的模板可以传入 HTML 参数。

| API | 使用约定 |
|---|---|
| `Atlas.split(root, {value,min,max})` | 容器放两个 section，返回 set(percent)。指针拖动和方向键共享边界。 |
| `Atlas.table(root, {columns,rows,pageSize,search})` | 按列 key 读取数据，numeric 右对齐。update(rows) 重置分页，保留排序与过滤。批量选择单独使用 UI.tableSelect。 |
| `Atlas.board(root, {items,columns,readonly})` | items() 返回任务快照，add(title) 添加任务。拖放和按钮均可跨栏移动。存储由宿主负责。 |
| `Atlas.rating(root, {value,max,readonly})` | set(value) 修改星级。重复选择可清空。 |
| `Atlas.files(root, {items,readonly})` | items 为 File 数组，insert(files) 批量添加。重命名和删除仅修改列表。只读模式允许星标与下载。 |
| `Atlas.media(root, {kind,src,picker,title,cover,poster})` | kind 为 audio 或 video。player 为原生节点，load(src,label,cover) 替换音源或视频与封面，卸载时调用 destroy() 释放对象地址。 |
| `Atlas.discussion(root, {messages,author,readonly})` | append({author,text}) 添加纯文本消息。readonly 隐藏发布框。 |
| `Advanced.chart.line(canvas, opts).update({labels,series})` | 更新折线与标签，复用已有画布和监听器。 |

布局用 `.at-grid` 自适应分栏、`.at-flow` 纵向堆叠、`.at-row` 横向换行，`.at-divider` 分隔信息，`.at-link` 承载文档跳转。链接禁用时移除 href。折叠组件采用 details 和 summary；日期、时间、数字与文件预览采用原生输入及 File API。社交关注状态通过 aria-pressed 表达。

## 6. 动效系统（v1.1）

> 只在**展示层**（首页、营销页、组件/动效演示）使用；数据轮询区、表格、列表禁止入场动画。

### 6.1 八个交互

| # | 名称 | 触发 | 参数 | 标记 / API |
|---|---|---|---|---|
| 01 | 流体高亮 | 导航切换 | 520ms，先拉长再收拢，`blur(9px)` 光晕 | `.nav` 自动 |
| 02 | 卡片追光 | 指针移动 | 半径 260、强度 46%、1px 边框环 | `data-spotlight="#hex"` |
| 03 | 错落浮现 | 进入视口 | 600ms + 300ms 节奏，标题先出 | `data-reveal` / `data-reveal-group` |
| 04 | 原位展开 | 点击卡片 | 420ms，背景压暗，Esc 关闭 | `data-expand` + `.expand-detail` |
| 05 | 定价选中 | 点击套餐 | `flex-grow 1 → 1.22`，按钮高亮 | `.pricing` / `.price-card` |
| 06 | 一键总览 | 点「总览」 | FLIP 550ms，堆叠 → 网格 | `data-overview` |
| 07 | 透视轮播 | 拖拽/箭头/圆点 | `rotateY ±36°`，背景双层 800ms | `data-carousel data-aura` |
| 08 | 玻璃停靠栏 | 悬停 | stagger 28ms、scale 1.3、blur 18px | `data-dock` |

### 6.2 硬约束

1. 只动 `transform / opacity / filter`；需要动宽高时（展开、FLIP）只作用于单个元素。
2. 所有动效必须有 `prefers-reduced-motion: reduce` 降级（`motion.css` 已内置）。
3. 动效解释状态变化，不做装饰；没有状态变化不加动画。
4. 导航选中块由 JS 计算，滚动/缩放/重绘后自动重定位。

### 6.3 与静态页的关系

动效层可选：不引 `motion.css / motion.js` 就是纯静态界面，所有组件照常工作。


### 6.4 进阶组件（v2）

> 实现见 `assets/advanced.css` / `assets/advanced.js`；示例见 `index.html?c=window` 等组件页。全部组件支持明暗主题与 `prefers-reduced-motion`。

#### 悬浮窗 `Advanced.window(opts)`

| 项 | 说明 |
|---|---|
| 容器 | 必须放在 `.stage` 内（`.stage-layer` 为拖拽边界）；`opts.stage` 传 stage 元素 |
| 打开 | 420ms 弹簧：`translateY(12px) scale(.92)` + `blur(8px)` → 原位；`--ease-window` |
| 拖拽 | 标题栏按下拖拽，限制在 stage 内；拖拽时禁用过渡 |
| 缩放 | 右下角把手，最小 260×150 |
| 最大/还原 | 切换为 8px 内边距铺满 stage，几何过渡 380ms `--ease-expand` |
| 最小化 | 缩小并落向底部（`translateY(70%) scale(.22)`），完成后 `display:none`；`restore()` 反向 |
| 关闭 | `scale(.94)` + `blur(6px)`，250ms 后移除 |
| 层级 | 点击任意窗口置顶（z-index 自增），聚焦窗口加重阴影 |
| 材质 | `--win-bg` + `blur(22px) saturate(1.45)` + `--glass-line` 边 |

#### 下拉窗 `Advanced.popover(trigger, opts)`

- 以触发点为原点 `scale(.94)→1` + `translateY(-6px)→0` + `blur(6px)→0`，260ms；面板 `blur(24px)` 玻璃。
- 内容项加 `.po-item`，按 `--i` 以 26ms 间隔错落；关闭时无延迟。
- 定位：优先右对齐触发点；面板过宽时改为左对齐并夹在视口内；底部空间不足自动向上翻转。
- 关闭：外部 `pointerdown`、`Esc`、窗口滚动（只监听 `window` 的 scroll，避免面板内滑块/日志滚动误关）。
- 提供 `.popover-notify`（通知/筛选）、`.popover-cc`（控制中心：`.cc-tile` 磁贴、`.range` 滑块、`.cc-stats`）。

#### 毛玻璃控制台 `Advanced.console(el, opts)`

- `.console`：头部 `.console-bar`（可 `header:false` 内嵌到悬浮窗）+ `.console-body` + `.console-input`。
- 日志行 `.c-line` 以 280ms 上浮入场；级别 `.c-ok/.c-warn/.c-err/.c-info/.c-cmd/.c-dim`。
- 自动滚动（仅当已贴底）；上限 140 行；`opts.speed` 默认 1150ms。
- 命令：内置 `help/status/clear/pause/resume/uptime/whoami/echo`；`opts.onCommand` 可扩展；支持 ↑↓ 历史。
- 材质：`.glass-panel`（`--glass-bg` + `blur(22px)`），演示里叠在 `.cs-glow` 柔光上。

#### 骨架屏 `.sk` + `.stagger-in`

- `.sk` 基础块，`::after` 做 1.4s 扫光（`--sk-base` → `--sk-hi`）；尺寸变体：`.line/.title/.sub/.circle/.circle.lg/.block/.chip`。
- 形状组合：`.sk-row` / `.sk-col` / `.sk-table`。
- 内容替换：骨架 `.fade-swap.out` 淡出 280ms → 内容容器加 `.stagger-in.ready`，子项按 `--i` 以 55ms 间隔上浮。

#### 状态栏 `StatusBar`（`assets/statusbar.css` / `statusbar.js`，v3.5）

> 状态栏已从进阶组件拆为独立模块：`StatusBar.statusbar(el, opts)` / `StatusBar.orb(el)`；**`Advanced.init()` 不再绑定状态栏**，需先引入 `statusbar.css` / `statusbar.js` 并调用 `StatusBar.init(root)`。`Advanced.statusbar` 与 `Advanced.orb` 为兼容别名。演示见 `index.html?c=statusbar` 与 `index.html?c=orb`。

- **三形态**：`data-mode="float"`（默认，480px，可调 360–720）、`bar`（通栏，显示 `.sb-public` 字段）、`mini`（折叠胶囊，点空白回到 float）。`data-sb-side="top"` 顶部锚点。定位三种：`.sb-stage` 内绝对定位（拖动限制在舞台内）、`.sb-fixed` / `data-sb-fixed` 固定视口（锚点 `--sb-anchor-left/bottom`）、`.sb-inline` 页面内通栏（不参与拖动）。
- **结构**：`.statusbar > .sb-main`（`.sb-grip` + `.sb-left` + `.sb-island` + `.sb-right` 内的时钟 / 图标按钮 / `.sb-mode-dd` 下拉）+ 可选 `.sb-panel`；`.sb-resize` 单独绝对定位，不参与 flex。
- **拖动 / 调宽**：手柄 pointer 拖动并 clamp 到边界（`--sb-edge`），双击手柄或 `Home` 复位，方向键 8px / Shift 24px；右缘把手仅 float，宽度 360–720（受视口/舞台限制），←/→ 16px / Shift 48px。窗体使用 `--sb-dur-width` 过渡，拖动中关闭过渡。
- **展开**：点击 `.sb-island` 切换 `.open` + 根 `.sb-metrics-open`（float 临时外扩到 `--sb-w-expanded`，不改用户保存宽度；bar 原宽展开）；`[data-sb-panel-toggle]` 切换 `.sb-panel`，由 `data-expand="up|down"` 决定向上/向下弹出。Esc 关闭（有弹窗/下拉时让位），点外部关闭面板。
- **记忆**：`data-sb-persist="key"` 或 `opts.persistKey` 保存 `{mode,width,pos}`，损坏/越界值自动回落；`reset()` 清除存储并回到 float。允许传 `false` 关闭。
- **圆形气泡** `[data-sb-orb]`：`.sb-orb-halo` 涟漪 + `.sb-orb-core` 呼吸动效（3.8s）+ 点击 `.is-popping` 弹跳；`data-sb-pos="br|bl|tr|tl"` 与 `data-sb-expand="up|down"` 决定消息框位置/方向；`data-sb-tone="accent|gold|ink|muted"` 色调；`.sb-orb-badge` 未读角标，打开 `.sb-msgbox` 自动清零；点击播放 WebAudio 合成音效（`StatusBar.sound(kind)` / `setSound(bool)`，零外部文件）。
- **气泡消息框** `.sb-msgbox`：`::after` 旋转方块做指向尾巴（up 朝下 / down 朝上），头部标题 + 未读计数 + 关闭，列表 `.sb-msg`，底部 `.sb-msgbox-foot`；不投影。
- **进度 / 统计**：`.sb-progress`（`--p`，`thick/sm/gold/indeterminate`；`StatusBar.progress(el, pct)`）、`.sb-minibars`（迷你柱状）、`.sb-ring`（`--p` 环形）、`.sb-spark`（Canvas 迷你折线，依赖 `Advanced.chart.spark`）。根加 `data-sb-live` 后演示指标自动漂移；真实数据场景不要加。
- **Toast**：`.sb-fixed` 贴底时 `updateToastOffset()` 写入 `--sb-toast-offset`，`.toast-stack` 的 bottom 为 `calc(34px + var(--sb-toast-offset, 0px))`。
- **无障碍**：手柄/把手/图标按钮均有 `aria-label` + `title`，岛 `aria-expanded`，形态菜单 `role=menuitemradio` + `aria-checked`；键盘可移动 / 调宽 / 复位 / 展开 / 切换形态。
- **响应式**：≤1100 隐藏 `.sb-text`；≤900 岛宽收窄；≤600 隐藏 `.sb-public` 与 spark、压缩间距；390 宽下三形态与展开面板均无横向溢出。
- **禁止**：状态栏 / 气泡 / 消息框加 `box-shadow`；音效引外部文件；在 `data-mode` 之外写死定位。

#### 统计图表 `Advanced.chart`

| 方法 | 选项 | 说明 |
|---|---|---|
| `chart.line(canvas, opts)` | `labels, series[{name,data,color?}], format, yFormat, duration, animate, smooth, padding` | 900ms 裁剪绘制入场；默认第一序列绿、第二序列金；悬停十字线 + 数据卡 |
| `chart.bars(canvas, opts)` | `labels, data, name, format, color, maxBar, stagger, duration, animate` | 逐柱回弹（`easeOutBack`，stagger 55ms）；悬停柱高亮为金色 + 数据卡 |
| `chart.donut(canvas, opts)` | `value (0-1 或 0-100), label, format, color, duration, animate` | 弧线与中心数字同步计数；圆头端点 |
| `chart.spark(canvas, opts)` | `data, color, animate`；返回 `setData(arr, animate)` | 迷你曲线（状态栏）；渐变填充 + 末点 |

约束：自动 DPR 适配；`ResizeObserver` 重绘；`data-theme` 变化重绘；`prefers-reduced-motion` 下直接绘终态；无外部依赖。


### 6.5 AI 工作台（v2.1）

> 实现见 `assets/ai.css` / `assets/ai.js`；组合示例见 `index.html?app=creative` 与 §4.7。无新增令牌，全部复用既有颜色、圆角、阴影与动效曲线。

#### 对话 `AI.chat(root, opts)`

| 部分 | 规格 |
|---|---|
| 布局 | `.chat-demo` 640 高，左侧 236px 会话栏（`.chat-side`）+ 右侧主区；≤900 隐藏侧栏 |
| 消息 | 用户：右对齐浅灰气泡 `14 14 4 14`、最大 82%；AI：26px 头像 + 名称/模型/时间 + 正文，无气泡 |
| 思考 | `.think` 折叠块，`summary` 带旋转小箭头，默认收起；内容 12px 二级灰 |
| 正文 | `.md`：段落、无序/有序列表、加粗、行内代码、代码块（带语言标签与悬停复制） |
| 流式 | 打字机（16ms / 4 字符）+ 绿色 `.stream-caret`；期间发送按钮变红色停止按钮，输入框禁用 |
| 操作 | 悬停显示复制、重新生成、赞/踩；重新生成复用上一条用户消息并切换回复变体 |
| 输入 | 圆角 14 合成框，聚焦绿边 + 软环；Enter 发送、Shift+Enter 换行；自动增高至 150px |
| 模型 | 顶部与输入区的模型按钮弹出 `.popover`，切换后所有 `[data-chat-model-label]` 同步 |

接口：`AI.chat(root, { model, messages, replies, reply })` 返回 `{ send, append, regenerate, setModel, messages }`；消息为 `{ role:'user'|'ai', text, thinking?, thinkTime?, time? }`。`AI.md(text)` 为轻量 Markdown；`AI.typewriter(el, text, { speed, chunk, onDone })` 返回 `{ stop }`。

#### 模型配置

- 左侧 `.provider-list`（250px）：提供商按钮 `.provider-item`（logo、名称、状态小字、状态点），当前项白凸起；底部虚线「添加提供商」。
- 右侧 `.model-form`：标题 + 描述 + 徽章；`Base URL` / `API Key`（`.api-key` 显隐按钮、等宽字体）；默认模型（`UI.select`）+ 上下文窗口；`.mf-sliders` 三行滑块（温度 / Top P / 最大输出，`.range` + 输出值）；`.mf-switches` 2×2 开关；底部测试连接 + 结果 + 保存。
- 切换提供商时表单先淡出（`.switching`，180ms）再填值；`测试连接` 1.3s 后显示 `连接正常 · {latency}ms · {model}` 并 toast；保存只 toast（演示）。

#### 智能体列表

- 工具栏：搜索、状态筛选（`UI.select`）、网格/列表切换、新建智能体。
- 卡片 `.agent-card`：38px 圆角头像、名称 + 角色/模型、启用开关；两行描述；工具标签；三列指标（今日调用 / 成功率 / 平均耗时）；底部状态 + 运行。
- 状态：`data-status="running|idle|disabled"`；停用卡片整体 `opacity .62`；开关关闭即停用。
- 列表视图 `.agent-grid.list`：单列横向排布，隐藏标签与部分指标。
- 新建：`UI.modal` 表单（名称必填），创建后追加卡片并应用当前筛选；名称等用户输入必须转义。

#### 生成画布 `AI.studio(root)`

| 部分 | 规格 |
|---|---|
| 布局 | 322px 控制栏 + 右侧画布；≤900 纵向堆叠；控制栏依次为模式、提示词、灵感、模型、种子（图片）、比例、风格、数量、时长（视频）、步数、生成 |
| 模式 | `.tabs` 切换图片 / 视频（`data-mode`）；对应字段用 `.only-image` / `.only-video` + `hidden` 切换 |
| 提示词 | 78px 起高文本域 + 灵感 chips（点击填入提示词） |
| 比例 | `.ratio-tabs` 1:1 / 4:3 / 16:9 / 9:16，输出 1024²、1152×864、1280×720、720×1280 |
| 风格 | 摄影 `photo` / 3D 渲染 `render` / 插画 `illustration` / 极简 `minimal` |
| 生成 | 按钮禁用 → `.studio-progress` 遮罩渐显，进度条按 采样(0–55) → 解码(55–88) → 完成(88–100) 推进，约 2.4s |
| 结果 | `.gen-grid` 2 列（视频 1 列）；`.gen-tile` 用 `--ar` 控制比例；Canvas 程序化绘制（DPR 适配）；悬停显示放大/下载/复用/删除与 seed 信息 |
| 视频 | 单块 16:9 动画预览（`AI.art.video`），底部播放/暂停、时间、可点击进度条；切走或删除时 `destroy()` |
| 历史 | `.studio-history` 横向 52px 缩略图，点击放大回看 |
| 放大 | `UI.modal({wide:true})` + `.lightbox`：Canvas 重绘 + seed/风格/尺寸元信息 + 下载；限制 `max-height 68vh` |

接口：`AI.studio(root)` 读取 `data-studio-*` 标记的元素；返回 `{ generate, setMode }`。`AI.art.paint(canvas, { seed, style, w, h })` 为确定性程序化图像；`AI.art.video(canvas, { seed, duration })` 返回 `{ play, pause, toggle, seek, time, duration, destroy }`。程序化图像只使用低饱和灰绿/沙/雾色调色板，与 Atlas 的低饱和气质一致。


### 6.6 V3：流光、音乐播放器、一键登录、收银台

> 实现见 `assets/v3.css` / `assets/v3.js`；各组件分别提供单独文档页（黑白灰按钮 / 流光 / 音乐播放器 / 一键登录 / 扫码支付，页内播放器用 `.v3-embed` 覆盖 fixed 定位）。除 `@property --glow-angle` 外不新增颜色令牌，黑白灰只使用既有中性色。流光按钮分两种色系：**绿色、墨黑沿用原强调绿光环与原按钮阴影**；**白纸流光与流光卡片使用黑白灰光环**（`--color-text-primary/tertiary` 混合）。

#### 流光按钮 / 流光卡片

- `.glow-btn` 与 `.glow-card` 共用 `::before` 光环：`inset: -1.5px`、`padding: 1.5px`，`mask-composite: exclude` 只保留外圈；元素自身背景遮住内侧。色系按按钮角色区分：
  - **绿色 / 墨黑流光**：`.glow-btn.btn:not(.paper)::before` 用原强调绿 `conic-gradient(transparent 0 46%, accent 62%, #fff 73%, accent 84%, transparent 100%)`；`.glow-btn.btn` 保留 `0 4px 18px accent-soft` 光晕，`.glow-btn.btn.ink` 保留 `0 6px 22px rgba(0,0,0,.18)`。
  - **白纸流光与 `.glow-card`**：黑白灰光环 `conic-gradient(from var(--glow-angle), transparent 0 40%, 文字色 26% 52%, 文字色 68%, 三级文字色 78%, 文字色 22% 88%, transparent 100%)`（浅色下墨黑/灰、深色下白/灰），白纸流光无额外阴影。
- 动画 `glow-spin 3.6s linear infinite` 驱动 `--glow-angle`；悬停改为 2s；`prefers-reduced-motion` 下静止；不支持 `@property` 的浏览器显示静态光环。
- 卡片流光在 `.glow-card` 基础材质（圆角 16 / 边线 / 毛玻璃）外叠加黑白灰光环，不改内部结构；卡片本身无投影。

#### 音乐播放器（`V3.music(app)`）

| 形态 | 结构与规则 |
|---|---|
| 左下悬浮 | `.music-float[data-player="float"]`：fixed、330px 玻璃条，封面 46、标题/歌手、上一首/播放/下一首、底部 2px 进度线、关闭按钮（切到仅卡面）；左右分栏时 `left: 262px` 避开侧栏，≤600 变为左右 10px 贴边 |
| 底部通栏 | `.music-bar[data-player="bar"]`：fixed 底边、76px 高玻璃条，封面/信息/控制/时间进度/音量滑块/喜欢/均衡器；挂起时为侧栏底部预留 100px（`.has-player-bar`） |
| 卡面固定 | `.music-card[data-player="card"]`：卡片内 132px 封面 + 曲目信息 + 进度/控制/喜欢 + 曲目列表（当前曲目 accent-soft 高亮并显示均衡器） |

- 三种实例共用同一状态（曲目、进度、播放、喜欢、音量），由 `[data-player-variant]` 切换浮层形态（float/bar/none）；曲目切换重绘封面并重排列表。
- 进度每 250ms 推进；点击进度条按比例跳转；播放完毕自动下一首；均衡器在暂停时停住并降透明度。
- 封面为 Canvas 程序化绘制（`V3.drawCover`，4 组低饱和调色板 + 大圆/光带/颗粒），无外部图片。
- 无真实音频输出（演示用计时进度）。

#### 登录（`V3.login(gate, cb)`）

- 全屏 `.login-gate`（fixed，覆盖应用）：左侧品牌/说明/流光卡片预览，右侧 `登录 Atlas` 表单卡；≤960 隐藏左侧。
- 一键登录：`[data-login="phone"]` 绿色本机号码按钮（+86 号码、运营商）+ 三个等宽社交按钮微信 / GitHub / Google（单色内联 SVG，不引入品牌色）；点击进入加载态（spinner/禁用），900ms 后回调进入应用。
- 账号表单：`验证码登录 / 密码登录` 两个 tab，手机号 + 验证码（60s 倒计时）、账号 + 密码；必填校验失败给 `.field.has-error` 并 toast；`[data-login-skip]` 允许不登录进入；`[data-login]` 任一方式或表单成功都触发 `cb(provider)`。
- 登录门由页面脚本控制显隐；退出登录（用户菜单）会重新展示它。`V3.login` 只在初始化时绑定一次，可反复开关。

#### 收银台（`V3.pay(root)`）

- 两列布局：左订单摘要（商品、小计、优惠、应付金额 24px 等宽数字、说明），右支付面板；≤1100 纵向堆叠，最大宽 1080 居中。
- 支付方式 tabs：微信支付 / 支付宝（共用二维码面板，提示与品牌行随方式变化）、银行卡（卡号自动 4 位分组、有效期 MM/YY、CVV、持卡人，校验通过后 1.2s 处理）、余额（可用余额与余额支付）。
- 二维码：`V3.drawQR(canvas, seed)` 绘制 29×29 模块 + 三枚 7×7 定位图案 + 对齐/时序图案 + 中央留白，圆角模块、白底黑码，中央 DOM Logo 为白色圆角块 + 绿色三角；刷新重绘随机 seed。
- 15 分钟倒计时（`mm:ss`）每秒递减；归零后二维码模糊、显示「二维码已过期 + 刷新二维码」；刷新重置倒计时。
- 成功态：`.pay-success` 显示 SVG 勾选描边动画（圆 + 勾依次绘制）、金额、支付方式与订单号、「查看订单 / 再付一笔」；订单摘要的 `[data-pay-status]` 同步改为「已支付」；「再付一笔」重置为待支付与微信扫码。
- 全程演示，不接真实扣款。

---

## 7. 深浅色

- 只换令牌，不写第二套组件样式；组件级例外仅限“半透明 → 不透明”“混色比例调整”。
- 深色不是反色：底 `#1b1c1e`（非纯黑）、卡比底亮、字 `#f2f2f3`（非纯白）。
- 松影配色的绿色提亮到 `#3ecf8e`；绿底字改墨绿 `#07281a`，不用白字。
- 主题记忆：`localStorage.atlas_theme`；`?theme=dark` 可强制；首帧前设置避免闪白。
- `color-scheme` 同步。

---

## 8. 无障碍

- `:focus-visible` 统一绿环；图标按钮 `aria-label`；开关 `role="switch"` + `aria-checked`。
- 弹窗 `aria-modal` + 背景 `inert` + 焦点进入/归还；Esc 关闭最上层浮层。
- toast `role="status" aria-live="polite"`。
- 对比度：正文/按钮 ≥ 4.5:1；深色绿底用墨绿字。
- 动效尊重 `prefers-reduced-motion`。

---

## 9. 技术边界

| 特性 | 最低版本 | 说明 |
|---|---|---|
| `color-mix` | Chrome 111 / Safari 16.2 / FF 113 | 半透明灰体系的地基 |
| `:has` | Chrome 105 / Safari 15.4 / FF 121 | 状态联动（如 `.status-inline:has(.ok)`） |
| `backdrop-filter` | Chrome 76 / Safari 9(-webkit) | 卡片/顶栏/弹窗磨砂；已写 `@supports` 回退 |
| `inert` | Chrome 102 / Safari 15.5 | 弹窗背景隔离 |
| 独立 transform 属性 | Chrome 104 / Safari 14.1 | 总览堆叠态 |

其他：
- **零外部请求**：无 Web 字体、无图标 CDN、无 CSS 框架、无图表库。
- 令牌单一来源：`tokens.css`；组件层不得出现十六进制颜色。
- **浮层必须挂 `<body>`**：卡片/抽屉/弹窗上的 `backdrop-filter` 会成为 `position: fixed` 的包含块。
- 重绘后调用 `UI.bindAll(container)`（会包含容器自身）。
- 下拉菜单关闭时必须归还原 DOM，避免 body 堆积孤儿节点。

---

## 10. 边界清单

### MUST

1. 灰底 + 近白卡 + 白发丝边 + 无表面投影。
2. 顶部胶囊导航（默认）或 V3 左右分栏纵向侧栏导航；顶部导航未滚动透明、滚动磨砂。
3. H1 275、KPI 300、小标签 11/650/大写。
4. 当前配色的强调色只出现在允许的 5 处。
5. 圆角只用 6/9/10/11/12/15/999；间距只用 4 的倍数。
6. 主按钮每屏/每卡 ≤2，且在最右。
7. 图标 24 网格 / 1.6 描边 / 方头 / currentColor / 内联 SVG。
8. 危险操作走 `UI.confirm`，实心红 + 后果文案。
9. 反馈只用 toast / notice / confirm / modal / drawer。
10. 明暗双模、默认浅色、记忆选择、令牌驱动。

### MAY

- 增加页面/卡片/列/字段；在既有色阶内新增表面色（必须插进明度序列）。
- 用 React/Vue 重写渲染层；用组件库但必须映射令牌。
- 图表换库，但保留绿/金、虚线网格、无内嵌 legend、无柱状。
- 补齐 skeleton、reduced-motion、skip-link 等改进。
- 展示层启用 §6 动效。

### MUST NOT

1. 白底页面 / 纯黑背景 / 彩色渐变卡片 / 彩色玻璃。
2. 汉堡抽屉、下划线 Tab、面包屑、超过一层子项的折叠菜单。
3. 混用多套品牌强调色。配色选择器中的色样可同时显示。
4. ≥20px 圆角、胶囊按钮、输入框大圆角。
5. Web 字体、图标字体、彩色图标、emoji 当图标。
6. 数据区入场动画、逐项延迟、骨架闪烁、`transition: all`。
7. 斑马纹表格、竖线网格、彩色表头、行选中大色块。
8. 原生 `confirm/alert/prompt`。
9. 卡片套卡片、卡片 hover 位移、给 KPI 加图标。
10. 橙色/黄色大面积铺（预警 = 金色细线/细字）。

---

## 11. 验收清单

- [ ] 所有组件有独立查询地址，至少两组不同情境的示例，支持直接复制页面和代码片段。
- [ ] 检查浅色和深色、紧凑和宽松、减少动效偏好及键盘焦点。移动端无整页横向滚动。
- [ ] 检查 1440 / 960 / 390 三档宽度。浮层不被祖先裁剪，状态栏及气泡不得覆盖示例标题。
- [ ] 搜索、排序、分页、任务移动、文件星标、视频打点、评论与 AI 面板切换能正常完成。
- [ ] 自定义容器内的相邻卡片不能重复叠加外边距。数据区即时重绘。所有颜色和新增圆角从令牌引用。
- [ ] 实际对接服务时检查鉴权、网络错误和数据持久化。演示登录、支付与模型不接入生产服务。
- [ ] 执行 README 的语法和浏览器检查。导出示例不可依赖 docs 目录。

## 12. 文件索引

| 文件 | 职责 |
|---|---|
| `index.html` | 导航和文档站入口 |
| `assets/tokens.css` | 主题与组件令牌 |
| `assets/base.css`、`assets/components.css`、`assets/icons.js`、`assets/ui.js` | 核心控件 |
| `assets/motion.*`、`assets/advanced.*`、`assets/statusbar.*` | 动效、图表、窗口与状态栏 |
| `assets/ai.*`、`assets/v3.*`、`assets/atlas.*` | AI、登录与支付、媒体、文件和协作组件 |
| `docs/examples.js`、`docs/templates.js`、`docs/thumbs.js` | 目录、交互示例、复杂标记与缩略预览 |
| `docs/site.*`、`docs/scenes.js` | 文档渲染、代码导出与应用 |
| `tests/browser.html` | 浏览器回归 |


## 13. 会话、导航与动效扩展

| 令牌 | 用途 |
|---|---|
| `--composer-max` | 对话输入框与阅读列的宽度上限，默认 640px。窄容器保留左右安全间距 |
| `--bubble-width` | 常规聊天气泡的相对宽度上限，默认 76%，窄屏让出头像空间 |
| `--motion-loop` | 声波、脉冲等循环节奏 |
| `--motion-impact` | 涟漪、粒子、完成反馈与提醒摇摆的单次时长 |

- `AI.chat` 用 `.at-chat` 作为定位容器。输入框悬浮在底部，滚动区根据输入框实测高度留白。附件可逐项删除，发送时将模型与文件快照交给回复函数。工具栏按钮保留文字辅助名称。
- `Atlas.messenger` 支持尖角双头像和圆角行内时间两套排布。消息以纯文本输出，文件由用户点击下载。`style` 取 `tail` 或 `round`，`sidebar` 控制会话列表。每个会话独立保存当前页面内的未读数、引用与草稿。悬浮客服复用此组件和状态栏消息气泡。
- 分类标题链接到总览，独立按钮控制子项并公开 `aria-expanded` 和 `aria-controls`。桌面保留展开状态、当前项和滚动位置，移动端分两行横向浏览。`Atlas.sideNav` 支持图标收起、树形分组和属性选项。
- `Atlas.files` 提供 `list`、`tiles`、`icons` 三种排列。`UI.pager` 提供默认、圆形、描边、计数、文字和跳转布局。排版包含标题栏、英文展示、章节索引、字母索引与引用。骨架屏按图文、消息、双列商品与聊天结构占位。
- `Motion.effect` 仅应用到演示或交互反馈层。`ripple`、`magnet`、`tilt`、`flip`、`countup`、`scramble`、`like`、`success`、`shake`、`wipe` 由操作触发。`ticker`、`wave`、`typing`、`pulse` 可暂停。减少动态效果时关闭循环和过渡，直接展示状态。

## 14. 单条消息与组合样式

`Atlas.bubble(root, message, options)` 只追加一条记录。`system` 用于居中通知，`self` 标识本方消息，`quote` 展示引用。`audio` 接受受信任的音频地址或本地 Blob，文件消息接收 File。追加新消息保留已存在的音频元素。切换会话和销毁消息时停止播放并释放临时地址。

选择卡片 `.at-choices` 和胶囊 `.at-filter-pills` 以原生 input 保留键盘和选中行为。设置列表将说明与开关分列。`.at-steps` 用 `aria-current="step"` 标识进度，`.at-segments` 同步更新可访问数值。头像、卡片、分隔线、滑块和标签页的场景样式沿用同一组表面、边线和强调令牌。

## 15. 场景变体与封面（4.3）

- 同一信息的不同结构分别提供可复制的示例。用 `.at-copy` 组合主标题、说明和栏目，用 `.at-clamp` 控制单段文字的可见行数（局部变量 `--lines` 默认 1）。需要阅读全文时提供展开操作。
- 常规卡片沿用 `.card`。重点内容可叠加 `.glow-card` 或 `.at-fluid`，图文入口用 `.at-cover-card`。动态背景用灰阶轮廓、点阵或等高线，不移动正文。标签可独立选择形状 `.pill`、深底白字 `.solid`、描边 `.outline` 或键值组合 `.pair`。
- `Atlas.table` 的列用 `thumbnail`、`subtitle` 指定对应行的图片和副标题字段名。主字段保持可排序，副标题参与过滤。图片仅作辅助，缺图或加载失败时保留图标。默认方形，`wide:true` 为 16:9。次要列可用 `hideBelow:'sm'` 或 `'md'`。
- `Atlas.media` 接受受信任的封面地址和本地 Blob。音频用 `cover`，视频用 `poster`（也接受 `cover`）。调用 `setCover(value)` 更新图片，传 null 清除。视频使用原生海报，开始播放后显示画面。换源省略第三个参数时清除旧图，销毁时释放由组件创建的临时地址。音乐控制台用 `V3.music(root,{covers})` 按曲序传入图片地址，缺图时回落到绘制封面。
- `.at-drift`、`.at-contours` 和 `.at-fluid` 在内容后方运行。`.at-scan` 与 `.at-loader` 适用于进度未知的任务，搭配可读状态，完成后撤下。背景元素或等待指示器的外层可通过 `data-paused` 暂停动效。减少动态效果时保留静态图形。

## 16. 全局配色与输入框（4.4）

第 2、3、5、7 节的绿色及灰阶取值描述 松影配色。配色与深浅模式是两个独立维度。每套方案在 `assets/tokens.css` 定义页面、面板、控件、文字、边线、操作、选中底、警告和错误色。使用配色方案时保留原有布局、密度、圆角和动效。媒体封面及用户作品保留自身颜色。

| 配色与标识 | 浅色主色 | 深色主色 | 视觉特点 |
|---|---|---|---|
| 松影 `pine` | `#16794f` | `#3ecf8e` | 默认配色，灰纸面与深绿 |
| 初芽 `sprout` | `#07c160` | `#07c160` | 亮绿主操作配白字，菜单选中项使用中性灰底、正文色文字和亮绿图标 |
| 墨石 `ink` | `#000000` | `#ffffff` | 黑白主操作与中性表面 |
| 晴空 `sky` | `#165dff` | `#70a3ff` | 亮蓝与冷灰，深色下提亮操作色 |

- 目录、移动端子项、侧栏和配色菜单通过 `--menu-selected-bg`、`--menu-selected-text`、`--menu-selected-icon` 分别控制选中背景、文字与图标。顶部胶囊继续使用 `--nav-active-bg`。标签、链接和焦点环沿用各自的强调色。
- 旧版配色标识只用于兼容已保存的偏好、链接、根属性和接口调用。新增示例、复制和导出使用上表中的标识。
- `--color-accent` 控制实心强调、焦点和数据。链接与强调文字用 `--color-accent-text`，反色字用 `--color-accent-inverse`。危险与警告按钮或提示分别用 `--color-error-inverse` 和 `--color-warn-inverse`。选中开关的圆点用 `--switch-thumb`。色板预览取 `--swatch-*`。
- `--field-bg`、`--field-border` 定义输入框背景与边界。省略类型时按文本输入呈现，可见文件选择器通过 `::file-selector-button` 使用主操作色与反色文字，隐藏选择器和上传区继续使用各自入口。保留原生文件、范围、勾选和单选控件行为。错误用 `aria-invalid="true"` 或 `.field.has-error`，只显示一层焦点或错误环。
- `UI.palettePicker(root)` 创建菜单，`{variant:'tiles'}` 创建色板。菜单支持方向键、Home、End、Enter、Esc 和触屏。移除容器前调用实例的 `destroy()`。配色同步使用 `UI.palette()`，明暗同步使用 `UI.theme()`。图表和令牌面板同时监听 `data-palette`、`data-theme`。

## 17. 示例代码框

组件页和快速开始页共用 `docs/source.js`。HTML 和 JavaScript 的展示副本经过转义、分行和高亮。标签与关键字使用 `--syntax-keyword`，属性与调用使用 `--syntax-call`，字符串与数值分别使用 `--syntax-string` 和 `--syntax-number`。行号由 CSS 计数器生成。默认自动换行，关闭后仅在代码框内滚动。复制片段和完整页面时读取原始示例，保留预览密度，独立页面无需文档脚本。
