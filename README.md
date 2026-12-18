# Atlas UI 4.5

Atlas UI 是一套中文 Web 组件库，使用原生 HTML、CSS、JavaScript 和内置 SVG。可以直接在浏览器中体验组件、复制示例，按需接入 Go WebUI、Vue、TypeScript 或 Node.js 项目。运行页面无需 npm、构建工具或 CDN。

**[在线体验](https://baiduxc.github.io/Atlas-Ui/)** · [应用演示](https://baiduxc.github.io/Atlas-Ui/?page=apps) · [快速开始](https://baiduxc.github.io/Atlas-Ui/?page=start) · [设计令牌](https://baiduxc.github.io/Atlas-Ui/?page=tokens)

[迷你播放条](https://baiduxc.github.io/Atlas-Ui/?c=audio#sample-10) · [直播与弹幕](https://baiduxc.github.io/Atlas-Ui/?c=video#sample-3) · [文件预览（初芽浅色）](https://baiduxc.github.io/Atlas-Ui/index.html?c=preview&palette=sprout&theme=light) · [文件预览（初芽深色）](https://baiduxc.github.io/Atlas-Ui/index.html?c=preview&palette=sprout&theme=dark)

共 **13 类、104 个组件页、306 个独立示例、6 个应用**。完整目录见 [组件登记表](docs/examples.js) 和 [应用登记表](docs/scenes.js)。

## 预览

直接在浏览器打开 [index.html](index.html)。在本地开发、验证剪贴板或运行浏览器测试时，推荐从仓库根目录启动 HTTP 服务。

```sh
python -m http.server 31777 --bind 127.0.0.1
```

如果系统仅提供 `python3` 或 Windows 的 `py`，将命令中的 `python` 换成对应命令。打开 [本地组件总览](http://127.0.0.1:31777/)。结束预览时按 Ctrl+C。

| 任务 | 在线入口 |
|---|---|
| 查看最小页面和加载顺序 | [快速开始](https://baiduxc.github.io/Atlas-Ui/index.html?page=start) |
| 查找颜色、间距、圆角和动效变量 | [设计令牌](https://baiduxc.github.io/Atlas-Ui/index.html?page=tokens) |
| 预览组件和复制源码 | [按钮](https://baiduxc.github.io/Atlas-Ui/index.html?c=button) · [分页](https://baiduxc.github.io/Atlas-Ui/index.html?c=pager) · [聊天气泡](https://baiduxc.github.io/Atlas-Ui/index.html?c=bubble) |
| 浏览一组组件 | [动效](https://baiduxc.github.io/Atlas-Ui/index.html?group=motion) · [社交互动](https://baiduxc.github.io/Atlas-Ui/index.html?group=social) |
| 体验组合应用 | [应用示例](https://baiduxc.github.io/Atlas-Ui/index.html?page=apps) |

点击分类名称进入分类页，点击箭头展开子菜单。按 **Ctrl / Cmd + K** 搜索中文名、英文名或分类。方向键选择，Enter 打开，Esc 关闭。手机上分别横向浏览分类和子项。

## 在自己的项目中使用

Atlas UI 在浏览器运行，当前可直接按版本引用静态资源。建议在各项目中记录使用的提交号，升级时一起更新 CSS、JS 和媒体。

| 项目 | 接入方式 |
|---|---|
| Go WebUI | 由静态文件服务提供 `assets/`，也可通过 `go:embed` 打进二进制。模板按下方顺序加载资源。 |
| Vue | 在应用入口加载一次样式和脚本。组件在 `onMounted` 中使用模板引用挂载，在 `onBeforeUnmount` 中调用实例提供的 `destroy()`。Vue 与组件库各自管理独立的 DOM 区域。 |
| TypeScript | 用项目内的 `.d.ts` 声明实际使用的全局 API。现有脚本通过 `window.UI` 等对象暴露功能。 |
| Node.js | 将 `assets/` 作为静态目录提供。服务端渲染项目在浏览器挂载后再初始化交互。 |

1. 将 `assets/` 复制到项目中，与页面放在同一层。文档站专用的 `docs/` 和 `tests/` 无需随组件引入。
2. 打开组件页，选择场景，按需调整密度，展开「示例代码」。代码框支持语法高亮、行号和自动换行。关闭换行后可在框内横向滚动。点击「复制」获取原始片段，行号和高亮标记不会进入剪贴板。新页面可选「复制完整页面」，保存为与 `assets/` 同级的 HTML。
3. 多次放置同一示例时，更换每个实例的 ID 以及对应的选择器、`for`、`aria-controls`。在动态区域插入新节点后，对该区域调用 `UI.bindAll(root)`，再按示例执行专用初始化。

下面是只加载基础模块的可运行页面。

```html
<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atlas UI 示例</title>
  <link rel="stylesheet" href="assets/tokens.css">
  <link rel="stylesheet" href="assets/base.css">
  <link rel="stylesheet" href="assets/components.css">
</head>
<body>
  <section class="view">
    <button type="button" class="btn" id="hello">
      <span data-icon="check"></span>测试提示
    </button>
  </section>
  <script src="assets/icons.js"></script>
  <script src="assets/ui.js"></script>
  <script>
    UI.init(document);
    document.getElementById('hello').onclick = () => UI.toast('组件已就绪');
  </script>
</body>
</html>
```

### 选用模块

完整引入顺序以 [index.html](index.html) 为准。下列可选模块使用 `assets/` 下的同名 CSS 和 JS。复杂组件涉及多个模块时，从完整示例开始裁剪。

| 模块 | 使用场景与调用 |
|---|---|
| 基础集 | `tokens.css` → `base.css` → `components.css`，`icons.js` → `ui.js`。每页调用一次 `UI.init(document)` |
| `motion` | `Motion.init(root)` 绑定流体导航、追光、轮播等。新微交互用 `Motion.effect(element)` |
| `advanced` | `Advanced.init(root)`、`Advanced.chart`、`Advanced.popover`、`Advanced.window`、`Advanced.console` |
| `statusbar` | 状态栏和悬浮气泡需要显式调用 `StatusBar.init(root)` |
| `ai` | `AI.chat`、`AI.studio`、`AI.agents`、`AI.models`。悬浮输入区布局还使用 `atlas.css` |
| `v3` | 音乐控制台、登录、收银台和流光样式 |
| `atlas` | `Atlas.table`、`Atlas.files`、`Atlas.media`、`Atlas.sideNav`、`Atlas.messenger`、`Atlas.bubble` 等组合组件 |
| `studio` | 在 `atlas` 之后引入 `studio.css` 和 `studio.js`，提供迷你播放器、直播弹幕、日期选择器、卡片动效和购物组件。保留 `assets/` 下的媒体、封面和表情资源 |

主题通过根节点 `data-theme="light"` 或 `data-theme="dark"` 设置。局部容器使用 `data-density="compact"` 或 `data-density="comfortable"`，省略时采用默认密度。自定义品牌和尺寸请修改 [令牌表](assets/tokens.css)。

### [迷你悬浮播放条](https://baiduxc.github.io/Atlas-Ui/index.html?c=audio#sample-10)

给播放器准备一个容器，例如 `<div id="music"></div>`。直接传入一首歌，或者用 `tracks` 数组传入多首歌。

```js
const player = Atlas.miniPlayer('#music', {
  src: 'assets/echo.wav',
  cover: 'assets/echo.svg',
  title: '清晨回声',
  artist: 'Atlas',
  lyrics: [[0, '晨雾刚刚散开'], [2, '风穿过空白的站台']],
  position: 'inline'
})
```

`src` 和 `cover` 可以换成自己的音频与图片链接。也可直接调用 `Atlas.miniPlayer('#music', 'assets/echo.wav')`。传入歌单时，每首歌可包含 `src`、`cover`、`title`、`artist` 和 `lyrics`。默认嵌入时，播放条随父容器宽度伸缩。设置 `position: 'fixed'` 可悬浮在页面右下角，配合 `side: 'left'` 可改为左下角。悬浮宽度根据视口自动调整。

点击封面、文字或留白收成圆形唱片，再点唱片展开。传 `collapsed: true` 可让控件初始显示为唱片。实例提供 `play()`、`pause()`、`select(index)`、`collapse(true/false)` 和 `destroy()`。

## 配色与输入框

使用顶栏色点切换全站配色，旁边的日月按钮独立控制深浅模式。打开[配色方案](https://baiduxc.github.io/Atlas-Ui/?c=palette)可直接比较色板，复制配色属性，或复制整页示例。文档站在本机记住选择，复制链接和完整页面会带上当前配色与明暗模式。

| 配色 | 根元素属性 | 浅色预览 | 深色预览 |
|---|---|---|---|
| 松影（默认） | `data-palette="pine"` | [输入框](https://baiduxc.github.io/Atlas-Ui/?c=input&palette=pine&theme=light) | [输入框](https://baiduxc.github.io/Atlas-Ui/?c=input&palette=pine&theme=dark) |
| 初芽 | `data-palette="sprout"` | [消息中心](https://baiduxc.github.io/Atlas-Ui/?app=messenger&palette=sprout&theme=light) | [消息中心](https://baiduxc.github.io/Atlas-Ui/?app=messenger&palette=sprout&theme=dark) |
| 墨石 | `data-palette="ink"` | [文件库](https://baiduxc.github.io/Atlas-Ui/?app=drive&palette=ink&theme=light) | [文件库](https://baiduxc.github.io/Atlas-Ui/?app=drive&palette=ink&theme=dark) |
| 晴空 | `data-palette="sky"` | [运营看板](https://baiduxc.github.io/Atlas-Ui/?app=analytics&palette=sky&theme=light) | [运营看板](https://baiduxc.github.io/Atlas-Ui/?app=analytics&palette=sky&theme=dark) |

旧版链接、浏览器偏好和 `UI.palette()` 的旧参数仍可使用。读取、分享与导出统一返回新标识。[初芽导航示例](https://baiduxc.github.io/Atlas-Ui/?c=sidenav&palette=sprout)使用中性灰底、正文色文字和亮绿图标标记当前菜单。

在业务页面中可直接设置根元素属性。动态切换调用 `UI.palette('sky')`、`UI.theme('dark')`，不传参数可读取当前值。初始化优先级为 URL 参数、显式根元素属性、本机偏好、松影浅色。需要刷新后按本机偏好打开时，省略固定的根元素配色和明暗属性。

输入框支持显式文本类型和省略类型的原生输入。推荐写明 `type`，并使用 `.input.sm` 指定小尺寸。复合输入由外框呈现焦点和错误状态。可见的 `input[type="file"]` 自动应用当前配色，初芽配色下的主按钮和文件选择按钮均为绿底白字。

## 场景变体

组件页顶部的场景名称可直接跳转到对应示例。用 Ctrl / Cmd + K 搜索「流体卡片」「缩略图」或「三行文字」，也能定位到示例。预览密度独立控制间距和控件高度。

| 入口 | 可复用的形态 |
|---|---|
| [排版](https://baiduxc.github.io/Atlas-Ui/?c=typography) | 一行标题、两行标题与说明、三行栏目摘要、长文限行与展开 |
| [卡片](https://baiduxc.github.io/Atlas-Ui/?c=card) · [标签](https://baiduxc.github.io/Atlas-Ui/?c=tag) | 流光边框、流体背景、封面叠字、胶囊、深底白字、描边和键值组合 |
| [表格](https://baiduxc.github.io/Atlas-Ui/?c=table) | 方形与宽幅缩略图、副标题检索和缺图占位 |
| [音频](https://baiduxc.github.io/Atlas-Ui/?c=audio) · [视频](https://baiduxc.github.io/Atlas-Ui/?c=video) | 配置图片、选择本地封面、移除或按曲目切换 |
| [动态背景](https://baiduxc.github.io/Atlas-Ui/?c=ambient) · [加载动效](https://baiduxc.github.io/Atlas-Ui/?c=loading) | 点阵、等高线、流体、等待条和跳动圆点 |

## 六个应用的能力与数据范围

| 应用 | 可试用的流程 | 数据范围 |
|---|---|---|
| [运营看板](https://baiduxc.github.io/Atlas-Ui/index.html?app=analytics) | 切换周期、查看图表、排序、导出 CSV | 本地样本 |
| [项目协作](https://baiduxc.github.io/Atlas-Ui/index.html?app=board) | 新建任务、拖动或按键移栏、删除任务 | 当前浏览器的 localStorage |
| [团队文件库](https://baiduxc.github.io/Atlas-Ui/index.html?app=drive) | 拖入、搜索、星标、重命名、下载和切换视图 | 当前页面内存，原文件不变 |
| [影片审阅](https://baiduxc.github.io/Atlas-Ui/index.html?app=review) | 视频播放、打点、跳转、评分和评论 | 本地媒体和页面内存 |
| [AI 创作台](https://baiduxc.github.io/Atlas-Ui/index.html?app=creative) | 模型选择、附件、流式展示与画布 | 预设回复和本地 Canvas 绘制 |
| [消息中心](https://baiduxc.github.io/Atlas-Ui/index.html?app=messenger) | 多会话、引用、语音播放、未读和草稿 | 当前页面内存，模拟对方回复 |

文件选择和语音、视频播放由浏览器执行。聊天、模型连接、智能体运行、登录、支付、音乐控制台的播放进度均含模拟逻辑。演示中只使用测试数据。生产集成需要接入自己的鉴权、模型、通信、存储与支付服务，服务端密钥不得放进静态资源。

## 开发与验证

从仓库根目录执行静态检查。仅使用 Node.js 内置模块，建议使用 Node.js 22 或更高版本。

```sh
node tests/check.cjs
```

4.5 预期输出为 `Atlas UI · 13 groups · 104 pages · 306 examples · 6 apps`。新增组件后，按实际登记更新数量。检查覆盖脚本语法、资源路径、组件 ID、图标、缩略图、示例和部分样式约束。

启动前述本地服务后，打开以下测试页，等待顶部出现完成统计。

- [浅色回归](http://127.0.0.1:31777/tests/browser.html) 检查 1440、960、390 像素宽度、三个密度和代表性交互。
- [深色回归与完整页面导出](http://127.0.0.1:31777/tests/browser.html?full&dark) 额外逐一加载可复制页面。4.5 的预期结果为 128 页、0 个问题、306 个独立示例。
- [390 像素聊天气泡](http://127.0.0.1:31777/tests/browser.html?w=390&route=%3Fc%3Dbubble) 可用于单页排查。将 `route` 换成编码后的查询字符串即可检查其他页面。

浏览器回归使用同源 iframe，需要通过 HTTP 访问。发布前还需实测键盘、触屏、焦点恢复、长文本和减少动态效果。静态部署只需发布 `index.html`、`assets/` 与 `docs/`，并保留查询参数。

## 仓库约定

源代码与文档按 UTF-8 保存。`dist/` 用于本地打包，`screenshots/` 用于临时视觉核对，两者均不提交。`assets/echo.wav`、`assets/orbit.webm` 与配套封面 `assets/echo.svg`、`assets/orbit.svg` 是可运行示例的本地素材，需要随源码保留。

**交给 AI 开发时**，让代理从仓库根目录的 [AGENTS.md](AGENTS.md) 开始。设计原则、视觉令牌和验收要求见 [DESIGN.md](DESIGN.md)。本仓库已包含运行文档所需的代码和媒体资源。

## 更新日志

### 4.5 新增与更新

- [音频](https://baiduxc.github.io/Atlas-Ui/index.html?c=audio) 包含本地播放、音乐控制台、悬浮条、噪波、海报、黑胶与唱片气泡。传入 `tracks` 自定义曲目，`lyrics` 使用按时间排序的 `[秒数, 歌词]`。调用实例的 `destroy()` 停止播放并释放资源。
- [视频](https://baiduxc.github.io/Atlas-Ui/index.html?c=video) 包含本地播放、封面和直播弹幕。直播示例默认播放本地循环视频。用 `src` 或 `stream` 传入浏览器可播放的地址或 MediaStream。通过 `onSend(text)` 发送消息，通过实例的 `push(text, author)` 显示其他观众的弹幕。
- [图片与表情包](https://baiduxc.github.io/Atlas-Ui/index.html?c=stickers) 支持 `image` 地址或 Blob，`sticker` 支持文本或 `{src, alt}`。时间默认紧随昵称，`timeMode: 'row'` 改为独立时间行。
- [上传](https://baiduxc.github.io/Atlas-Ui/index.html?c=upload) 支持图片缩略图与普通文件混排。[日期选择器](https://baiduxc.github.io/Atlas-Ui/index.html?c=date) 保留表单原值和事件，添加 `data-native` 可使用浏览器原生日历。
- [卡片动效](https://baiduxc.github.io/Atlas-Ui/index.html?c=cardfx) 提供果冻、雨滴、翻转、抖动和马赛克文字。[流光按钮](https://baiduxc.github.io/Atlas-Ui/index.html?c=glow) 的边缘与圆角保持一致。
- [商品展示](https://baiduxc.github.io/Atlas-Ui/index.html?c=product)、[购物车](https://baiduxc.github.io/Atlas-Ui/index.html?c=cart) 和 [确认下单](https://baiduxc.github.io/Atlas-Ui/index.html?c=order) 共享 `Atlas.store`。价格和运费以分为单位。默认只在本地演示，接入 `onOrder` 时由服务端重新校验库存、金额并创建订单。
