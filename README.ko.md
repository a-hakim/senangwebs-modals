# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> 이 번역은 기계 번역의 도움을 받았습니다. [영문 README](README.md)를 기준으로 참고하세요. 코드 예제와 API 식별자는 원문 그대로 유지됩니다.

간단한 HTML와 자바스크립트를 위한 가볍고 의존도 없는 모달 라이브러리 데이터 속성을 가진 대화소를 구성하거나 JavaScript API를 통해 생성하십시오.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

버전 `1.2.0`에는 여기에 문서화된 생산 준비 변경 사항이 포함되어 있습니다.

<a id="installation"></a>
## 설치

```sh
npm install senangwebs-modals
```

자바스크립트 및 CSS를 펀들러에 명시적으로 수입:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

이름 붙여진 방법과 TypeScript 선언은 1.2.0 버전에 포함되어 있습니다.

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

코먼JS는 여전히 지원됩니다:

```js
const SWM = require('senangwebs-modals');
```

일반 HTML, 로드 일치, CSS 및 자바스크립트 버전의 핑:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

UMD 팩트는 노출 `window.SWM`. 현재 `dist/swm.js` 그리고 `dist/swm.css` 수입 경로는 여전히 지원됩니다. 네이티브 모듈은 `dist/swm.mjs`; 브라우저에서 직접 사용할 때 별도의 스타일시트 링크가 필요합니다.

<a id="html-definitions"></a>
## HTML 정의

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

구성은 컨테이너 또는 트리거에 있을 수 있습니다. 현재 트리거 속성은 빈 속성을 포함한 컨테이너 값을 우월합니다. 둥근 정의는 자신의 트리거와 몸을 사용합니다.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()`는 정의를 직접 읽고 손잡이를 반환합니다. 클릭을 보내거나 다른 트리거 청취자를 실행하지 않습니다. 유효하지 않은 선택기, 결실된 정의 및 결실된 몸체는 오류를 기록하고 `undefined`를 반환합니다.

트리거 버튼은 선택적입니다.

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## 자바스크립트 API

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

`createModal()`는 생략된 옵션들을 받아들인다. 두 개개 방법은 `{ modalOverlay, modal, closeModal }`를 반환합니다. `closeModal()`는 무능하다. 제거는 클로즈 애니메이션이 끝나고 취소 및 타임아웃 후퇴로 끝난다. 제한된 운동 모드를 포함한 애니메이션이 없는 경우, 제거는 동기화됩니다.

모달은 또한 닫기 버튼, 덮기 클릭 또는 탈출을 통해 닫습니다. 탈출과 오버레이 해면은 가장 높은 대화에 영향을 미칩니다. 새로운 대화소는 기존 대화소의 위에 쌓이고 있으며, 낮은 z-인덱스가 요구될 경우에도 불구하고; 브라우저의 최대 z-인дек스에서, 나중에 DOM 순서가 쌓이는 것을 결정합니다.

| 자바스크립트 속성 | HTML 속성 | 기본 / 행동 |
|---|---|---|
| `title` | `data-swm-title` | 공허; 항상 텍스트로 번역 |
| `content` | `[data-swm-body]` 내용 | 공허한; 기본으로 신뢰할 수 있는 HTML |
| `footer` | `data-swm-footer` | 공허한; 기본으로 신뢰할 수 있는 HTML |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six 숫자 6 |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`; 0–1로 고정 |
| `bgBlur` | `data-swm-bg-blur` | `0`; 비 음성 픽셀 |
| `zIndex` | `data-swm-z-index` | `1000`; 제한된 정수 |
| `contentMode` | `data-swm-content-mode` | `html` 또는 `text`결제 `html` |
| 선언문만 | `data-swm-content-strategy` | `copy` 또는 `move`결제 `copy` |

숫자 옵션은 숫자 또는 숫자의 문자열을 받아들인다. 빈, 무한, 잘못 형성된, 지원되지 않은 값은 기본으로 돌아갑니다. 부정적인 흐릿성은 0으로 돌아옵니다. 위치는 `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, 그리고 `bottom right`.

<a id="html-safety"></a>
### HTML 보안

`content` 그리고 `footer` 이 **기본적으로 신뢰할 수 있는 HTML**. 사용자 입력, 검색 콘텐츠 또는 신뢰할 수 없는 다른 문자열을 직접 HTML 모드에서 전달하지 마십시오. 적절한 HTML 세니사이저로 응용 프로그램에서 세미나화하거나 말 그대로 번역하십시오.

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"`는 소스 몸의 `textContent`를 복사하고, 문자 그대로 풋터 문자열을 렌더링합니다. 텍스트 모드는 이동 전략보다 우선입니다. SWM에는 세제제가 포함되어 있지 않습니다. 이벤트 핸들러 속성과 다른 활성 마크업은 신뢰할 수 있는 HTML 모드에서 활성화됩니다.

<a id="preserve-live-content"></a>
### 라이브 콘텐츠를 보존

복사 모드는 역사적인 행동을 유지합니다. 원천 마크업을 재구성합니다. 이벤트 청취자, 라이브 입력 값 또는 프레임워크 구성 요소 정체성을 보존하지 않으며 소스와 복제가 공존하는 동안 ID가 복제됩니다. ID 없는 소스 마크를 사용하거나 해당 속성이 중요할 때 이동 모드를 선택하십시오.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

이동 모드는 생중계 아이 노드를 대화 상으로 전송하여 정체성, 청취자, 입력 상태 및 ID를 보존합니다. 닫거나 파괴하면 대화체의 나머지 노드를 원본으로 반환합니다. 대화체에 추가된 노드는 또한 반환됩니다. 의도적으로 제거된 노드는 재창조되지 않습니다. 같은 이동된 정의를 다시 열면 닫는 동안에도 기존 핸들을 반환합니다. 청소가 완료되면 다시 열립니다.

이동 DOM 노드는 프레임워크의 렌더러와 충돌할 수 있습니다. 프레임워크에 속하는 콘텐츠는 그 프레임워크의 자체 라이프 사이클을 통해 관리되어야 합니다. 복사 또한 자동으로 구성 요소를 설치하지 않습니다.

이동된 내용 안에 연관된 양식을 보관하거나 명시적인 HTML `form` 속성을 사용하십시오. 외부 형태에서 필드를 옮기는 것은 그들의 고유 형태의 연관성을 변화시킵니다.

<a id="initialization-and-cleanup"></a>
### 초기화 및 청소

브라우저 수입은 자동으로 위임된 트리거를 초기화합니다. `SWM.init()`는 무력합니다. `SWM.destroy()`는 모든 소유 대화소를 동시적으로 닫고, 이동된 내용과 페이지 상태를 복원하고 문서 청취자를 제거합니다. `init()`에 전화를 걸어 선언 트리거를 다시 활성화하십시오. 나중에 프로그래밍으로 개설되면 라이브러리가 다시 초기화됩니다.

한 문서에 한 개의 로드 된 SWM module/bundle를 사용하십시오. 라이프사이클 소유는 모듈별입니다. UMD와 ESM 배포를 함께 로드하는 것을 피하십시오.

### SSR

수입 또는 요구 SWM DOM 없이 안전합니다. `init()` 그리고 `destroy()` 무해한 서버 사이드입니다. `createModal()` 그리고 `openModal()` 시체를 가진 브라우저 문서를 요구하고 그렇지 않으면 명확한 오류를 던집니다. 클라이언트 마운팅 후 호출 렌더링 방법 SWM 서버 측 HTML보다는 클라이언트 측 대화소를 렌더링합니다.

<a id="accessibility-and-layout"></a>
## 접근성 및 레이아웃

- 대화는 접근 가능한 이름, `role="dialog"`, 그리고 `aria-modal="true"`를 가지고 있습니다.
- 초기 집중력은 닫기 버튼으로 들어가게 됩니다. 탭 및 Shift+Tab는 활성 대화에서 유지됩니다. disabled/hidden 컨트롤, 라디오 그룹 및 긍정적 인 탭 지표 순서가 처리됩니다.
- 배경 콘텐츠와 낮은 대화는 새로 추가된 신체 어린이들을 포함하여 비활성화됩니다. 배경 스크롤은 마지막 대화가 제거될 때까지 잠겨 있습니다.
- 닫는 것은 연결된, 사용할 수 있는 호출자, 나머지 대화서 또는 페이지 재발에 초점을 맞추어 반환합니다. 아래쪽 대화소를 닫는 것은 상위 대화의 집중력을 빼앗기지 않습니다.
- 닫는 애니메이션은 청소할 때까지 억제 상태를 유지하며, 운동이 감소하는 선호도는 애니메션을 비활성화합니다.
- 레이아웃은 뷰포트에 의해 제한되어 있으며 긴 몸체를 스크롤하는 것을 지원하며 CSS 리셋 또는 Tailwind이 필요하지 않습니다.

모든 의미있는 대화에 설명적인 제목을 부여하고 자신의 컨트롤을 표시하십시오. 긍정적인 탭 인덱스 값을 피하십시오. 애플리케이션 콘텐츠는 여전히 접근 가능한 표시가 필요합니다. 자동화된 검사는 완전한 접근성을 확인할 수 없습니다.

보시다시피 `examples/index.html` 기존 스타일의 데모와 `examples/standalone.html` 텍스트와 이동된 콘텐츠를 사용하는 의존도 없는 예를 위해

<a id="browser-support"></a>
## 브라우저 지원

목표: 모바일 크롬과 사파리를 포함한 최신 두 가지 안정적인 버전의 크롬, 엣지, 파이어폭스 및 사파리. 네이티브 `inert` 지원이 필요합니다. 오래된 브라우저와 인터넷 익스플로러는 지원되지 않습니다. 배경의 흐릿은 장식적인데, 가용되지 않는 곳에서는 덮개색으로 다시 떨어집니다.

<a id="development-and-release-checks"></a>
## 개발 및 발매 검사

개발을 위해 Node.js 24를 사용하세요:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: 단위 및 생명주기 회귀 검사
- `npm run test:browser`: 극작가 브라우저 검사는 자동 접근성 분석으로 이루어집니다.
- `npm run test:package`: 타르볼, SSR, 수출, 타입스크립트 및 CSS 펀들러 체크
- `npm run build`: UMD, ESM, CSS, 선언 및 소스 지도를 재생합니다.
- `npm run dev`: 자바스크립트 배포와 CSS를 모두 관찰하십시오.

<a id="license-and-support"></a>
## 허가 및 지원

MIT  참조: [LICENSE.md](LICENSE.md) [GitHub 저장소](https://github.com/a-hakim/senangwebs-modals/issues)에 문제를 보고하십시오.
