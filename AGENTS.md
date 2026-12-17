# Atlas UI 4.4 开发指南

本文件适用于整个仓库。目标是让接手者只依靠当前源码完成组件开发、文档预览、示例复用和回归验证。开发基线是根目录的 `index.html`、`assets/`、`docs/` 和 `tests/`。旧版截图、压缩包和历史演示均不是开发依赖。

## 第一次接手

1. 在仓库根目录执行 `git status --short --branch`，保留已有改动。阅读 [README.md](README.md) 的运行方式和数据范围。
2. 阅读 [DESIGN.md](DESIGN.md) 的第 2、3、5、10、11 节。会话与动效另看第 13、14 节。配色和输入框另看第 16 节。设计取值查 [assets/tokens.css](assets/tokens.css)。
3. 执行 `node tests/check.cjs` 建立基线。4.4 应有 12 类、100 个组件页、275 个示例和 6 个应用。运行文档无需安装依赖。
4. 执行 `python -m http.server 31777 --bind 127.0.0.1`，浏览器打开 [组件总览](http://127.0.0.1:31777/)。系统上也可使用 `python3` 或 `py`。从页面查询参数定位代码，先看同类组件和已有使用场景。
5. 只需搭建业务页面时，复制 [README 的最小页面](README.md) 或组件页的「复制完整页面」。修改组件库本身时，遵循下面的登记、导出和验证流程。

## 从需求定位源码

| 任务 | 优先阅读和修改 |
|---|---|
| 颜色、排版、圆角、间距、动效节奏 | `assets/tokens.css` 是唯一令牌来源，`assets/base.css` 定义全局基础。新令牌在 `DESIGN.md` 记录用途 |
| 核心控件、表单、表格、反馈、弹层 | `assets/components.css`、`assets/ui.js`，公共入口 `UI` |
| 图标 | `assets/icons.js` 的 `ICONS`，使用 24 网格、1.6 描边和 currentColor，复用 `UI.icon(name)` 或 `data-icon` |
| 组合组件 | `assets/atlas.css`、`assets/atlas.js`。查 `Atlas.files`、`media`、`table`、`board`、`sideNav`、`bubble` 和 `messenger` |
| 动效、控制台、图表、悬浮窗、状态栏 | `assets/motion.*`、`advanced.*`、`statusbar.*`，对应 `Motion`、`Advanced`、`StatusBar` |
| AI、生成画布、音乐、登录、结算 | `assets/ai.*`、`assets/v3.*`、`assets/atlas.css`，对应 `AI`、`V3`。v3 文件仍被 4.4 引用 |
| 组件目录、文案、示例代码、复杂模板 | `docs/examples.js` 的 `Catalog` 和 `docs/templates.js` 的 `Templates` |
| 组件缩略图、搜索、分类、主题、复制与路由 | `docs/thumbs.js`、`docs/site.js`、`docs/site.css`，入口为 `index.html` |
| 应用工作流 | `docs/scenes.js` 的 `Scenes`。参考 `drive` 的变更事件、`creative` 的惰性挂载、`messenger` 的示例复用 |
| 测试 | `tests/check.cjs` 检查静态约定。`tests/browser.html` 执行浏览器交互、响应式和独立示例验证 |

查询路由只需静态服务器。`?c=chat` 对应组件，`?group=ai` 对应分类，`?app=creative` 对应应用，`?page=start`、`?page=tokens`、`?page=apps` 对应文档页。不要为每个组件复制一份 HTML。已有 ID 用于深链、搜索、收藏与测试，更名时检查引用和兼容性。

## 新增或修改一个组件

1. **查重**。在 `docs/examples.js` 搜索 `add('组件ID'`、`extend('组件ID'` 以及同类 `group(`。动效部分由 `effects` 数组批量登记。再查 `docs/scenes.js` 的 `sample(id, index)`，调整示例顺序会影响复用它的应用。
2. **实现**。样式与行为放入对应 `assets/` 模块。优先使用现有公共 API。新组合组件以传入的根节点为边界，使用局部选择器和独立状态，组件样式优先用 `.at-` 前缀。纯样式变体可直接增加语义标记与 CSS。文档专用布局才放在 `docs/site.css`。
3. **登记**。在目标 `group(...)` 和下一组之间调用 `add(id, 中文名, 英文名, 图标名, 说明, 参数文案, ...示例)`。`add` 总是加入最近声明的分类。参数行用 `|` 分隔，每行将接口与中文说明用空格分开。旧组件使用 `extend(id, ...示例)`，保留原有示例索引。
4. **写真实示例**。每页至少两种有实质差异的情境。按组件用途覆盖状态、交互、尺寸、样式、禁用、空值和长内容。使用 `ex(标题, HTML, mount)`。纯展示可省略 `mount`。复杂标记可放入 `Templates`。
5. **补缩略图**。在 `docs/thumbs.js` 的返回对象添加同名键。`docs/site.js` 中的 `thumbs` 优先于 `previews`。缩略图只显示外观，不绑定业务事件。新组件随 `Catalog` 自动进入分类、搜索和上下一页。
6. **验证**。按下方清单跑静态和浏览器检查。按需要更新 `DESIGN.md`、`README.md` 和有代表性的交互断言。组件数、示例数和路由数以实际输出为准。

### 可照用的登记示例

以下是扩充既有分页页的写法，放在 `docs/examples.js` 的 `extend` 定义之后、最终 `return` 之前。只在需要该变体时使用。

```js
extend('pager', ex('报告列表 · 简洁计数',
  '<div data-pager></div><output aria-live="polite">第 2 页</output>',
  root => {
    const out = root.querySelector('output');
    UI.pager(root.querySelector('[data-pager]'), {
      page: 2,
      total: 80,
      pageSize: 10,
      variant: 'simple',
      onChange(page) { out.textContent = '第 ' + page + ' 页'; }
    });
  }
));
```

**导出约束**。预览和复制共用同一份 HTML。`docs/site.js` 会把 `mount.toString()` 写进独立页面。挂载函数只能使用参数 `root`、函数内部定义、浏览器 API 和已加载的公共模块。不要捕获 `Catalog`、`Templates`、`sample`、`i`、`b` 或文档局部常量。生成 HTML 时可以使用这些辅助函数。示例 HTML 中不要嵌入脚本。独立页面只加载运行资源，不会加载 `docs/`。预览正常但复制失败时，先查自由变量、重复 ID、相对路径和加载顺序。

### 新增一个应用

在 `docs/scenes.js` 添加带 `id`、`name`、`icon`、`tags`、`desc`、`html()`、`mount(root)` 的对象并加入返回数组。在 `docs/site.js` 的应用封面映射加入相同 ID。优先组合已有公共组件。需要共享某个示例时，把它的 `html` 和 `mount` 作为一对使用，传入与独立示例一致的容器。手测 `?page=apps` 和 `?app=新ID`，并为主要流程补一项浏览器断言。

## 加载与生命周期

- CSS 顺序为 `tokens → base → components → motion → advanced → statusbar → ai → v3 → atlas`，文档站最后加载 `docs/site.css`。JS 顺序为 `icons → ui → motion → advanced → statusbar → ai → v3 → atlas`，随后才是 `templates → examples → scenes → thumbs → site`。若新增独立模块，同步检查 `index.html`、`docs/site.js` 中的 `css`、`scripts`、`setup` 和测试环境。
- 页面骨架插入后调用一次 `UI.init(document)`。文档站随后执行 `Motion.init(document)`、`Advanced.init(document)` 和各示例的 `mount`。动态插入节点后调用 `UI.bindAll(container)`。该函数负责图标、下拉、提示、密码、OTP、标签、上传和树。`UI.select`、`UI.listbox`、`UI.pager`、`UI.tabs`、`UI.tableSelect` 需传配置单独初始化。
- `StatusBar.init(root)` 必须显式调用。拖动模式放入相对定位的 `.sb-stage`。页内通栏用 `.sb-inline`，固定视口用 `.sb-fixed`。`Motion.effect(el)` 需绑定到每个目标元素。
- 在容器可见且尺寸有效后再初始化 Canvas、图表、画布和播放器。切换视图或移除实例时，按实际 API 调用 `destroy()`，清理定时器、观察器、监听器、动画帧和临时 URL。
- `AI.chat` 的 `reply(text, index, {model, files})` 为同步演示回调。悬浮输入区依赖 `.at-chat`、`--composer-max` 和实测底部留白。不要让输入框遮住最后一条消息。`Atlas.bubble` 逐条追加，`Atlas.messenger` 管理各会话草稿和引用，追加消息时保留已有音频节点。
- `Atlas.files` 的视图为 `list`、`tiles`、`icons`。星标、添加和重命名等变更通过 `atlas:change` 同步，事件内容按各组件实现读取。文件、媒体和会话均可用本地示例验证。

## 视觉与交互约束

- 保持灰纸面、浅卡、胶囊导航、单色强调。Atlas 默认、微信 WeUI、Uber Black 和 Arco Design 通过根节点 `data-palette` 切换。对应主色用于选中、开关、主操作、正常数据和焦点。金色限预警或次要数据，红色限危险或错误。颜色、阴影、圆角用令牌或 `color-mix()`。深浅色和三档密度沿用令牌切换。
- 卡片、状态栏、控制台、播放器、停靠栏、悬浮窗、消息气泡保持无投影。用边线和明度区分表面。按钮、浮层及焦点环按现有规范使用阴影。
- 保持顶部胶囊导航和纵向侧栏，组件目录与属性面板允许一层子项。移动端保留分类和子项的横向入口。不要引入汉堡抽屉、下划线标签、面包屑或更深的嵌套。
- 指标用 `.metric` 的 `.k / .v / .s` 结构。表格用透明表头、横向下边线和灰色小标题。用 `.col-md`、`.col-sm` 隐藏次要列。网格内避免相邻卡片叠加外边距。
- 动效限展示和交互反馈，数据刷新保持即时。遵守 `prefers-reduced-motion`，不要用 `transition: all`。骨架使用 `.sk`。保持系统字体、自带图标和原生运行方式。
- 优先使用语义元素。按钮有可访问名称，表单有标签和明确 `type`。保留键盘操作、焦点和弹层关闭后的焦点恢复。复合输入只让最外层显示焦点环。
- 弹层使用 `UI.modal`、`UI.confirm`、`UI.drawer`、`UI.toast`。全局浮层通过现有 portal 挂到 body，防止磨砂祖先截断定位。下拉移入 body 时不要依赖原父节点委托。关闭监听只针对窗口滚动，面板内部滚动不应触发关闭。
- 处理用户内容优先使用 `textContent`，拼 HTML 前使用 `UI.esc`。示例不写入密钥、真实个人信息或隐式网络请求。登录、支付、AI 和通信需要明确区分本地演示与生产接口。

## 提交前检查

```sh
node tests/check.cjs
git diff --check
git diff --cached --check
git status --short
```

- 静态测试会解析 `assets/` 和 `docs/` 下的 JS。单文件排错可用 `node --check assets/atlas.js`。目录脚本要能在测试的最小 VM 环境中加载，DOM 操作放进挂载阶段。
- 通过 HTTP 打开 [基础回归](http://127.0.0.1:31777/tests/browser.html) 和 [深色及完整示例](http://127.0.0.1:31777/tests/browser.html?full&dark)。最终统计需为 0 个问题。完整示例数要与静态检查一致。用 `tests/browser.html?w=390&route=%3Fc%3Dchat` 定位单页。
- 在 1440、960、390 像素下检查受影响页面及其应用，验证键盘、触屏、深浅色、密度、长内容和减少动效。检查控制台和整页横向溢出。测试中未覆盖的交互单独说明。
- 只提交相关源码、文档和测试，保留本地媒体素材与 SVG 封面。不要提交 `dist/`、`screenshots/`、临时日志、凭据或构建缓存。交付说明中写明修改入口、验证结果和未接入的服务。
