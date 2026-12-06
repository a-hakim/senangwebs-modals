# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> أُنجزت هذه الترجمة بمساعدة الترجمة الآلية. يُرجى الرجوع إلى [ملف README باللغة الإنجليزية](README.md) بوصفه المرجع الأساسي. تبقى أمثلة الشيفرة ومعرّفات API كما هي.

مكتبة نموذجية خفيفة الوزن، خالية من الاعتماد على HTML و JavaScript البسيط. إعداد المحادثات مع صفات البيانات أو إنشاؤها من خلال API JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

الإصدار `1.2.0` يحتوي على تغييرات استعداد الإنتاج الموثقة هنا.

<a id="installation"></a>
## التثبيت

```sh
npm install senangwebs-modals
```

استيراد JavaScript و CSS صراحة في مجموعة:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

يتم تضمين الطرق المسمى وإعلانات TypeScript في الإصدار 1.2.0:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

يظل نظام CommonJS مدعومًا:

```js
const SWM = require('senangwebs-modals');
```

بالنسبة إلى HTML البسيط ، تطابق الحمل ، إصدارات CSS والJavaScript المثبتة:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

مجموعة UMD تعرض `window.SWM`. القائمة `dist/swm.js` و `dist/swm.css` تبقى مسارات الاستيراد مدعومة. الوحدة الأصلية هي `dist/swm.mjs`; يتطلب رابطًا منفصلًا لصفحة الأسلوب عند استخدامه مباشرة في متصفح.

<a id="html-definitions"></a>
## تعريفات HTML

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

التشغيل يمكن أن يعيش على الحاوية أو الزناد. صفة الزناد الحالية تفوق قيمة الحاوية ، بما في ذلك صفة فارغة. التعريفات المتعظمة تستخدم محفزاتها وأجسادها الخاصة.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

يقرأ `openModal()` التعريف مباشرة ويرجع المقبض. لا يرسل النقر أو تشغيل المستمعين الآخرين. المنتخبين غير صالحة، والتحديدات المفقودة، والجثث المفقودة تسجل خطأ وتعود `undefined`.

زر الزناد اختياري:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## API جاوا سكريبت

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

تقبل `createModal()` الخيارات المفقودة. كل منهما من أساليب البدء يعيد `{ modalOverlay, modal, closeModal }`. `closeModal()` غير فعالة؛ يتم إزالة الانتهاءات بعد الرسوم المتحركة القريبة، مع إلغاء وقائع التوقف. إذا لم يكن هناك حركة متحركة، بما في ذلك وضع الحركة المقللة، فإن الإزالة متزامنة.

تغلق المودال أيضاً من خلال زر الإغلاق، أو النقر على التغطية، أو الهروب. الهروب والإفراج عن التغطية يؤثر على الحوار الأعلى. يتم تجميع الحوارات الجديدة فوق الحوارات القائمة، حتى عندما يتم طلب مؤشر ز أدنى؛ عند أقصى مؤشر ز المتصفح، يحدد ترتيب DOM اللاحق التجميع.

| خاصية جاوا سكريبت | صفة HTML | الاختلاف / السلوك |
|---|---|---|
| `title` | `data-swm-title` | الفارغ؛ دائماً ما يتم ترجمته كنص |
| `content` | `[data-swm-body]` المحتوى | الفراغ ؛ HTML موثوق به افتراضيا |
| `footer` | `data-swm-footer` | الفراغ ؛ HTML موثوق به افتراضيا |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six الرقم السادس |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`؛ مقبض على 0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`؛ بكسلات غير سلبية |
| `zIndex` | `data-swm-z-index` | `1000`؛ عدد كامل محدود |
| `contentMode` | `data-swm-content-mode` | `html` أو `text`الإستثمار `html` |
| الإعلانات فقط | `data-swm-content-strategy` | `copy` أو `move`الإستثمار `copy` |

الخيارات الرقمية تقبل الأرقام أو السلاسل الرقمية. القيم الفارغة وغير المحدودة والشذوذة وغير المدعومة تعود إلى الافتراضات؛ التضليل السلبي يعود إلى الصفر. المواقف `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`و `bottom right`.

<a id="html-safety"></a>
### سلامة HTML

`content` و `footer` هي **HTML موثوق به افتراضيًا**. لا تمر أبداً إدخال المستخدم أو المحتوى المسترد أو السلاسل غير الثقة الأخرى مباشرةً في وضع HTML. تنظيفها في تطبيقك باستخدام تنظيف HTML المناسب، أو تقديمها حرفياً:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

ينسخ `data-swm-content-mode="text"` `textContent` من الجسم المصدر ويعطي سلسلة أقدام حرفيا. وضع النص يأخذ الأولوية على استراتيجية التحرك. لا يتضمن SWM مضخات. لا تزال صفات معالج الأحداث وغيرها من علامات النشاط نشطة في وضع HTML الموثوق به.

<a id="preserve-live-content"></a>
### الحفاظ على المحتوى المباشر

وضع النسخ يحافظ على السلوك التاريخي: فإنه يعيد بناء علامة المصدر. لا يحافظ على مستمع الأحداث أو قيم المدخلات الحية أو هوية مكونات الإطار، ويتم تكرار الهويات أثناء وجود المصدر والنسخة. استخدم علامة المصدر خالية من الهوية أو اختر وضع التحرك عندما تكون هذه الخصائص مهمة.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

وضع الحركة ينقل عقدة الطفل الحية إلى المحادثة، ويحافظ على الهوية والمستمعين وحالة المدخلات والهوية. إغلاق أو تدمير يعيد عقدات جسم الحوار المتبقية إلى المصدر الأصلي. العقدة المضافة إلى جسم الحوار تعود أيضًا ؛ لا يتم إعادة إنشاء العقدة التي تم إزالتها عمدا. فتح نفس التعريف المتحرك مرة أخرى يعيد قبضته الحالية، بما في ذلك أثناء إغلاقها. إعادة فتح بعد الانتهاء من التنظيف

يمكن أن تتعارض عقدات DOM المتحركة مع رينر الإطار. وينبغي إدارة المحتوى المملوك إلى الإطار خلال دورة حياة هذا الإطار؛ كما أن النسخ لا تقوم بتجميع المكونات تلقائيًا.

حافظ على النماذج المرتبطة داخل المحتوى المتحرك، أو استخدم صفات HTML `form` صريحة. تحريك المجالات من شكل خارجي يغير ارتباطها الشكل الأصلي.

<a id="initialization-and-cleanup"></a>
### التشغيل والتنظيف

استيراد المتصفح يبدأ المحفزات المفوضية تلقائيًا. `SWM.init()` غير قادر يغلق `SWM.destroy()` بالتزامن جميع المحادثات المملوكة، ويستعيد المحتوى المتحرك وحالة الصفحة، ويحذف مستمعين الوثائق. اتصل بـ `init()` لإعادة تمكين محفزات الإعلانات فتح برنامجي لاحقا يبدأ المكتبة مرة أخرى

استخدم واحد محمل SWM module/bundle لكل مستند. تملك دورة الحياة لكل وحدات؛ تجنب تحميل توزيعات UMD و ESM معا.

### SSR

الاستيراد أو الطلب SWM بدون DOM آمنة `init()` و `destroy()` هي جانب الخادم غير ضار. `createModal()` و `openModal()` يتطلبون وثيقة متصفح مع جثة وإلقاء خطأ واضح خلاف ذلك. أساليب التصوير بعد إعداد العميل SWM يعطي المحادثات من جانب العميل بدلاً من HTML من جانب الخادم.

<a id="accessibility-and-layout"></a>
## الوصول والترتيب

- المحادثات لديها اسم متاح، `role="dialog"`، و `aria-modal="true"`.
- التركيز الأول يدخل زر الإغلاق تبقى علامة التبويب وتبويب Shift+Tab في الحوار النشط؛ يتم التعامل مع عناصر التحكم disabled/hidden ومجموعات الراديو والترتيب الإيجابي لمؤشر التبويبات.
- المحتوى الخلفي والحوارات السفلية تصبح سلبية، بما في ذلك الأطفال الجسم المضافة حديثا. التمرير الخلفي مغلق حتى يتم إزالة آخر حوار.
- إغلاق يعيد التركيز إلى مستدعي متصل، قابلاً للاستخدام، أو المحادثة المتبقية، أو صفحة fallback. إغلاق حوار أدناه لا يسرق التركيز عن الحوار الأعلى
- تحافظ الرسوم المتحركة الإغلاقية على الاحتواء حتى التنظيف، وتفضيلات الحركة المنخفضة تعطيل الرسوم.
- يتم تحديد التخطيط بواسطة منفذ المشاهدة ، ويدعم التحويل إلى أجسام طويلة ، ولا يتطلب إعادة تعيين CSS أو Tailwind.

إعطاء كل حوار ذو معنى عنوان وصفي وتسمية التحكم الخاص بك. تجنب القيم الإيجابية لمؤشر الصفحات. لا يزال محتوى التطبيق يحتاج إلى علامة متاحة ؛ لا يمكن للتحقق الآلي من الوصول الكامل.

انظر `examples/index.html` للحصول على التجربة القائمة على الطراز و `examples/standalone.html` لمثال خالي من الاعتماد باستخدام النص والمحتوى المتحرك.

<a id="browser-support"></a>
## دعم المتصفح

الهدف: أحدث إصدارين مستقرين من كروم ، إيج ، فايرفوكس ، و سفاري ، بما في ذلك كروم المحمول و سفاري. مطلوب دعم `inert` الأصلي؛ لا يتم دعم المتصفحات القديمة ومكشف الإنترنت. الضباب في الخلفية مزخرفة ويعود إلى لون التغطية حيث لا توجد.

<a id="development-and-release-checks"></a>
## التحقق من التطوير والإفراج

استخدم Node.js 24 للتطوير:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: فحصات تراجع الوحدة ودورة الحياة.
- `npm run test:browser`: فحص متصفح Playwright مع تحليل الوصول الآلي.
- `npm run test:package`: إصدارات القنبلة، SSR، التصدير، النموذج النموذجي، والتحقق من مجموعة CSS.
- `npm run build`: استعادة UMD، ESM، CSS، الإعلانات، والخرائط المصدرة.
- `npm run dev`: شاهد كل من توزيعات JavaScript و CSS.

<a id="license-and-support"></a>
## الترخيص والدعم

MIT — انظر [LICENSE.md](LICENSE.md) تقرير القضايا في مخزن [GitHub](https://github.com/a-hakim/senangwebs-modals/issues).
