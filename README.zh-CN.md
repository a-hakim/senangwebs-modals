# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> 本译文由机器辅助翻译。[英文 README](README.md) 是权威参考。代码示例和 API 标识符保持原样。

简单的HTML和JavaScript的轻量级,无依赖的模拟库. 设置数据属性对话框或通过JavaScript API创建它们.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

版本`1.2.0`包括在这里记录的生产准备变化.

<a id="installation"></a>
## 安装

```sh
npm install senangwebs-modals
```

直接将 JavaScript 和 CSS 输入到一个捆绑器中:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

在 1.2.0 版本中包含了命名方法和TypeScript声明:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

常见JS仍然得到支持:

```js
const SWM = require('senangwebs-modals');
```

对于简单的HTML,加载匹配,嵌的CSS和JavaScript版本:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

UMD 捆绑曝光 `window.SWM`. 现有 `dist/swm.js` 和 `dist/swm.css` 仍然支持进口路径. 产生的模块是 `dist/swm.mjs`;在浏览器中直接使用时,需要单独的样式表链接.

<a id="html-definitions"></a>
## HTML定义

```html
<div data-swm id="myModal" data-swm-title="Default title">
  <button type="button" data-swm-btn data-swm-title="Custom Modal"
    data-swm-position="center" data-swm-bg-color="#3498db"
    data-swm-bg-opacity="0.7" data-swm-bg-blur="3"
    data-swm-z-index="9999" data-swm-footer="Custom Footer">
    Open Modal
  </button>
  <div data-swm-body>
    <p>This is trusted modal content.</p>
  </div>
</div>
```

配置可能在容器或触发器上. 目前的触发属性取消了容器值,包括空格属性. 嵌入式定义使用自己的触发器和身体.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()`直接读取定义并返回手柄. 它不会发送点击或运行其他触发听器. 无效的选择器,缺失的定义和缺失的机体记录错误并返回`undefined`.

触发键是可选的:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## 查看下文

```js
const { modalOverlay, modal, closeModal } = SWM.createModal({
  title: 'Programmatic Modal',
  content: '<p>Trusted application markup.</p>',
  footer: '<button type="button">Continue</button>',
  position: 'top right',
  bgColor: '#3498db',
  bgOpacity: 0.7,
  bgBlur: 3,
  zIndex: 9999
});

closeModal();
```

`createModal()` 接受被遗漏的选项. 两种开放方法返回 `{ modalOverlay, modal, closeModal }`. `closeModal()` 是无效的;在接近动画后,移除完成,取消和截止时间倒退. 如果没有动画,包括减少运动模式,移除是同步的.

模块也通过关闭按,叠加点击或逃跑来关闭. 逃离和覆盖的解雇影响了顶部对话. 新的对话框堆叠在现有对话框上,即使要求较低的z索引;在浏览器的最大z索引时,后来的DOM顺序决定了堆叠.

| JavaScript 属性 | HTML属性 | 默认/行为 |
|---|---|---|
| `title` | `data-swm-title` | 空白;总是作为文本翻译 |
| `content` | `[data-swm-body]` 内容 | 默认的空格;可靠的HTML |
| `footer` | `data-swm-footer` | 默认的空格;可靠的HTML |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six 数字六 |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`紧缩到0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`无负像素 |
| `zIndex` | `data-swm-z-index` | `1000`边界整数 |
| `contentMode` | `data-swm-content-mode` | `html` 或 `text`违约 `html` |
| 只有声明 | `data-swm-content-strategy` | `copy` 或 `move`违约 `copy` |

数字选项接受数字或数字符串. 虚空,无限,错形和不支持的值返回默认;负模糊返回零. 位置是 `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`并且 `bottom right`.

<a id="html-safety"></a>
### HTML安全性

`content` 和 `footer` 是 **默认可靠的HTML**. 永远不要直接通过用户输入,获取内容或其他不值得信赖的字符串在HTML模式下. 在应用程序中使用合适的HTML消毒器清洁它们,或者字面上翻译它们:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"`复制源体的`textContent`并字面上将脚本字符串转化. 文本模式优先于移动策略. SWM不含消毒剂. 事件处理器属性和其他活跃标记仍然在可信的HTML模式中活跃.

<a id="preserve-live-content"></a>
### 保存现场内容

复制模式保留历史行为:它重建源标记. 它不会保存事件听者,直播输入值或框架组件身份,并且在源和副本共存时,ID被重复. 使用无身份证的源标记或选择移动模式,当这些属性重要时.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

移动模式将现场儿童节点转移到对话框中,保存身份,听者,输入状态和身份证. 关闭或破坏将对话器的剩余节点返回原始源头. 在对话器中添加的节点也返回;故意删除的节点不会重建. 开放相同的移动定义再次返回其现有的手柄,包括在关闭时. 清理完成后再开放.

移动DOM节点可能与框架的染器发生冲突. 框架所有内容应通过该框架的生命周期进行管理;复制也不会自动安装组件.

在移动内容中保存相关表格,或使用明确的 HTML `form`属性. 移动从外部形式的领域改变了它们的原生形式协会.

<a id="initialization-and-cleanup"></a>
### 启动和清理

浏览器进口自动启动授权触发器. `SWM.init()`是无力的. `SWM.destroy()`同步关闭所有所有对话框,恢复移动内容和页面状态,并删除文档听者. 呼叫`init()`重新启动声明触发器. 一个后来的编程开放也重新启动了图书馆.

每份文件使用一个加载的SWM module/bundle. 生命周期所有权为每个模块;避免将UMD和ESM分布加载在一起.

### SSR

进口或要求 SWM 没有DOM是安全的; `init()` 和 `destroy()` 在服务器方面是无害的. `createModal()` 和 `openModal()` 需要一个载体的浏览器文档,否则会出现明显的错误. 在客户端安装后调用染方法. SWM 转换客户端对话,而不是服务器端HTML.

<a id="accessibility-and-layout"></a>
## 可访问性和布局

- 对话有一个可访问的名称,`role="dialog"`和`aria-modal="true"`.
- 开始的焦点进入关闭按. 页面和Shift+Tab保持在活跃对话框中;处理disabled/hidden控制器,无线电组和积极的页面指数顺序.
- 背景内容和下层对话变得惰性,包括新添加的身体儿童. 在最后一个对话被删除之前,背景滚动是锁定的.
- 关闭将重点返回连接的可用调用器,剩下的对话框或页面倒退. 关闭一个较低的对话不会让上层的对话失去焦点.
- 关闭动画保持控制,直到清理,和减少运动偏好禁用动画.
- 布局由视野口限制,支持滚动长体,不需要CSS重置或尾风.

给每个有意义的对话一个描述性标题,并标签自己的控制. 避免使用正面的表指数值. 应用内容仍然需要可访问的标记;自动检查无法确定完全可访问性.

查看`examples/index.html`现有风格演示和`examples/standalone.html`使用文本和移动内容的无依赖例子.

<a id="browser-support"></a>
## 浏览器支持

目标:最新的两个稳定版本Chrome,Edge,Firefox和Safari,包括移动Chrome和Safarian. 需要原生`inert`支持;旧浏览器和Internet Explorer不支持. 背景模糊是装饰性的,并且在不可用的地方重返到覆盖颜色.

<a id="development-and-release-checks"></a>
## 开发和释放检查

使用 Node.js 24 开发:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`:单位和生命周期回归检查.
- `npm run test:browser`:Playwright浏览器检查使用自动可访问性分析.
- `npm run test:package`: 球,SSR,出口,TypeScript和CSS捆绑器检查.
- `npm run build`:再生UMD,ESM,CSS,声明和源地图.
- `npm run dev`查看JavaScript分布和CSS.

<a id="license-and-support"></a>
## 许可证和支持

MIT —见 [许可.md](LICENSE.md). 报告问题 [GitHub存储库](https://github.com/a-hakim/senangwebs-modals/issues).
