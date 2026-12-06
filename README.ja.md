# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> この翻訳は機械翻訳を利用しています。[英語版 README](README.md) を正式な参照元としてください。コード例と API 識別子は原文のままです。

シンプルなHTMLとJavaScriptのための軽量で依存性のないモダルのライブラリ. データ属性を持つダイアログを設定するか,JavaScript APIで作成する.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

バージョン `1.2.0`には,ここで文書化された生産準備の変更が含まれています.

<a id="installation"></a>
## 設置

```sh
npm install senangwebs-modals
```

バンダーに JavaScript と CSS を明示的にインポートする:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

バージョン 1.2.0 に指定された方法とTypeScript宣言が含まれています.

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

CommonJSは引き続きサポートされています:

```js
const SWM = require('senangwebs-modals');
```

シンプルなHTML,ロードマッチング,ピンされたCSSとJavaScriptバージョン:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

UMDパネルが暴露する `window.SWM`. 現存する `dist/swm.js` そして `dist/swm.css` 輸入経路は引き続きサポートされています. 本来のモジュールは `dist/swm.mjs`ブラウザで直接使用する場合,別々のスタイルシートリンクが必要です.

<a id="html-definitions"></a>
## HTMLの定義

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

設定はコンテナやトリガーに載せられる. 当時のトリガー属性は,空っぽ属性を含むコンテナ値を上回ります. 巣の定義は独自の触発機と体を使います

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()`は定義を直接読み取り,ハンドルを返します. クリックを送ったり,他のトリガーリスナーを動かしたりしません. 誤った選択器,欠落した定義,欠落するボディはエラーを記録し,`undefined`を返します.

トリガーボタンはオプションです

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

## JavaScript API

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

`createModal()`は,省略されたオプションを受け入れます. 両方の開設方法は `{ modalOverlay, modal, closeModal }`を返します. `closeModal()`は無力である. 削除は Close Animation 後で終了する. アニメーションがない場合,減動モードを含む場合,削除は同期です.

モダルは閉じる ボタンをクリックし,オーバーレイをクリックし,エスケープをクリックしても閉じます. 脱出と重複の解散は 最上位の対話に影響します 新しいダイアログは既存のダイアログの上に積み重ねられ,より低い z-インデックスが要求される場合でも;ブラウザの最大 z-インディックスでは,後のDOM順序が積み重ねを決定します.

| JavaScript 属性 | HTML属性 | デフォルト/行動 |
|---|---|---|
| `title` | `data-swm-title` | 空き;常にテキストとして翻訳される |
| `content` | `[data-swm-body]` 内容 | 空き;デフォルトで信頼される HTML |
| `footer` | `data-swm-footer` | 空き;デフォルトで信頼される HTML |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six 数字ヘックス |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`0 1 に固定された |
| `bgBlur` | `data-swm-bg-blur` | `0`負でないピクセル |
| `zIndex` | `data-swm-z-index` | `1000`; 制限された整数 |
| `contentMode` | `data-swm-content-mode` | `html` または `text`欠陥 `html` |
| 申告式のみ | `data-swm-content-strategy` | `copy` または `move`欠陥 `copy` |

数値オプションは数値または数文字列を受け入れます. 空き,無限の,誤った,サポートされていない値はデフォルトに戻り,負の模糊はゼロに戻ります. ポジションは `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`そして `bottom right`.

<a id="html-safety"></a>
### HTMLセキュリティ

`content` そして `footer` は **デフォルトで信頼される HTML**. 直接 HTML モードでユーザー入力,取得コンテンツ,または他の信頼されていない文字列を決して送信しないでください. 適切な HTML 浄化器を使ってアプリケーションに消毒させたり,文字どおりに表現したりします.

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"`は,ソースボディの `textContent`をコピーし,文字どおりに脚文字列をレンダリングします. テキストモードは移動戦略よりも優先されます. SWMには消毒剤が含まれていません. イベント管理器属性および他のアクティブマークアップは,信頼性の高い HTML モードで有効です.

<a id="preserve-live-content"></a>
### ライブコンテンツを保存する

コピーモードは 歴史的な行動を保持します ソースマークアップを再構築します イベント聴衆,ライブ入力値,フレームワークコンポーネントのアイデンティティを保存せず,ソースとコピーが共存する間にIDが重複されます. IDフリーソースマークを使用するか,それらのプロパティが重要であれば移動モードを選択してください.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

移動モードは,ダイアログに生児ノードを転送し,アイデンティティ,リスナー,入力状態,IDを保存します. 閉鎖または破壊は,ダイアログボディの残りのノードを元のソースに戻します. ダイアログボディに追加されたノードも返ってくる.故意に削除されたノードは再作成されません. 同じ移動した定義を再び開くと,閉じる時を含む既存のハンドルを返します. 掃除が完了したら再開する

移動するDOMノードはフレームワークのレンダーと衝突する可能性があります フレームワークが所有するコンテンツは,そのフレームワークのライフサイクルを通じて管理されるべきであり,複製は部品を自動的に組み立てることもありません.

移動したコンテンツの内部に関連フォームを保存するか,明示的な HTML `form`属性を使用します. フィールドを外形から移動すると,元の形式の関連が変化します.

<a id="initialization-and-cleanup"></a>
### 初期化と清掃

ブラウザインポートは自動的にデレゲートトリガーを起動します `SWM.init()`は無力だ `SWM.destroy()` は所有するすべてのダイアログを同期的に閉じて,移動したコンテンツとページ状態を回復し,ドキュメントの聴衆を削除します. `init()`に電話して 宣言式トリガーを再起動する 後にプログラム式開設され また図書館が初期化されます

文書ごとにSWM module/bundleを 1 つ読み込みします. ライフサイクルの所有は各モジュールで,UMDとESMの配分を一緒に読み込むのを避ける.

### SSR

輸入または要求 SWM DOMがないと安全である. `init()` そして `destroy()` サーバー側では無害です `createModal()` そして `openModal()` ブラウザのドキュメントをボディで要求し,そうでなければ明確なエラーを投げ出します. クライアントの設置後,電話レンダリング方法. SWM サーバーサイドのHTMLではなくクライアントサイドのダイアログを表示します.

<a id="accessibility-and-layout"></a>
## アクセシビリティとレイアウト

- ダイアログには `role="dialog"`,および `aria-modal="true"`というアクセス可能な名前があります.
- 閉じるボタンを入力します タブとShift+Tabはアクティブダイアログに保持されます. disabled/hidden コントロール,ラジオグループ,ポジティブなタブインデックス順序が処理されます.
- 背景コンテンツと下層のダイアログは,新たに追加されたボディ・子供を含めて無効になります. 最後のダイアログが削除されるまで背景スクロールはロックされます.
- 閉じる場合,接続された,使用可能な呼び出し,残っているダイアログ,またはページのバックバックに集中します. 下のダイアログを閉じるということは 上のディアログから 集中力を奪わない.
- 閉じるアニメーションは,清掃まで収束を保持し,減動の好みはアニメーションを無効にする.
- レイアウトはビューポートによって制限され,長いボディをスクロールすることをサポートし,CSSリセットまたはTailwindを必要としません.

各意味のあるダイアログに記述的なタイトルを与え 自分のコントロールを標籤にします プラスのタブインデックス値を避ける. アプリケーションのコンテンツは依然としてアクセス可能なマークアップが必要であり,自動チェックは完全なアクセシビリティを確立することはできません.

`examples/index.html` を参照して,既存のスタイルのデモや,テキストと移動コンテンツを使用した依存性のない例については, `examples/standalone.html`を参照してください.

<a id="browser-support"></a>
## ブラウザサポート

ターゲットは,モバイル Chrome と Safari を含む Chrome, Edge, Firefox, Safari の最新の2つの安定したバージョンです. ネイティブ `inert` サポートが必要です.古いブラウザやInternet Explorer はサポートされていません. 背景の模糊は装飾的なもので,利用できない場合のオーバーレイの色に戻ります.

<a id="development-and-release-checks"></a>
## 開発とリリースチェック

開発のために Node.js 24 を使用します:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`:単位と生命周期の回帰チェック
- `npm run test:browser`: Playwright ブラウザは自動アクセシビリティ分析でチェックされます.
- `npm run test:package`:タールボール,SSR,輸出,TypeScript,CSSバンドラーチェック.
- `npm run build`: UMD,ESM,CSS,宣言,ソースマップを再生する.
- `npm run dev`: JavaScriptの配布と CSSの両方をチェックしてください.

<a id="license-and-support"></a>
## ライセンスとサポート

MIT 0000参照 [LICENSE.md](LICENSE.md) [GitHubのリポジトリ](https://github.com/a-hakim/senangwebs-modals/issues)に問題報告する.
