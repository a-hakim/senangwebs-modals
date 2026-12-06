# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Esta traducción se ha realizado con ayuda de traducción automática. El [README en inglés](README.md) es la fuente de referencia. Los ejemplos de código y los identificadores de la API se conservan sin cambios.

Una biblioteca móvil ligera y libre de dependencias para HTML y JavaScript simples. Configurar diálogos con atributos de datos o crearlos a través de la API JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

La versión `1.2.0` incluye los cambios de preparación para la producción documentados aquí.

<a id="installation"></a>
## Instalación

```sh
npm install senangwebs-modals
```

Importar JavaScript y CSS explícitamente en un paquete:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

En la versión 1.2.0 se incluyen los métodos y las declaraciones de TypeScript nombrados:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

El CommonJS sigue apoyado:

```js
const SWM = require('senangwebs-modals');
```

Para HTML sencillo, compatibilidad de carga, CSS y versiones de JavaScript fijadas:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

El paquete UMD expone `window.SWM`. Las actuales `dist/swm.js` y `dist/swm.css` las vías de importación siguen siendo compatibles. El módulo nativo es `dist/swm.mjs`; requiere un enlace de hoja de estilo separado cuando se utiliza directamente en un navegador.

<a id="html-definitions"></a>
## Definiciones de HTML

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

La configuración puede estar en el contenedor o en el gatillo. Un atributo de activación presente anula el valor del contenedor, incluido un atributo vacío. Las definiciones anidadas utilizan sus propios desencadenantes y cuerpos.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()` lee la definición directamente y devuelve un mango. No envía un clic ni ejecuta otros escuchadores de disparos. Selectores inválidos, definiciones faltantes y cuerpos faltantes registran un error y devuelven `undefined`.

Un botón de activación es opcional:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## API de JavaScript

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

La `createModal()` acepta opciones omitidas. Ambos métodos de apertura devuelven `{ modalOverlay, modal, closeModal }`. `closeModal()` es idempotente; la eliminación termina después de la animación cercana, con cancelación y fallbacks de tiempo. Si no hay animación, incluido el modo de movimiento reducido, la eliminación es sincrónica.

Los módulos también se cierran a través del botón cerrar, hacer clic en superposición o escapar. La fuga y el desalojo de superposición afectan al diálogo superior. Los nuevos diálogos se apilan por encima de los diálogos existentes, incluso cuando se solicita un índice z más bajo; en el índice z máximo del navegador, el orden posterior de DOM determina la apilamiento.

| Propiedad de JavaScript | Atributo de HTML | Por defecto / comportamiento |
|---|---|---|
| `title` | `data-swm-title` | Vacío; siempre traducido como texto |
| `content` | `[data-swm-body]` contenido | HTML vacío; confiable por defecto |
| `footer` | `data-swm-footer` | HTML vacío; confiable por defecto |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six hex de dígito |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`; sujetado a 0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`Pixel no negativo |
| `zIndex` | `data-swm-z-index` | `1000`; número entero limitado |
| `contentMode` | `data-swm-content-mode` | `html` o `text`Por defecto; `html` |
| Sólo declarativo | `data-swm-content-strategy` | `copy` o `move`Por defecto; `copy` |

Las opciones numéricas aceptan números o cadenas numéricas. Los valores vacíos, no finitos, malformados y no soportados regresan a los valores predeterminados; el borrón negativo regresa a cero. Las posiciones son `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, y `bottom right`.

<a id="html-safety"></a>
### Seguridad de HTML

`content` y `footer` son **HTML de confianza por defecto**. Nunca pase la entrada del usuario, el contenido obtenido u otras cadenas no confiables directamente en modo HTML. Desinfectarlos en su aplicación con un desinfectante HTML apropiado, o renderlos literalmente:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"` copia la `textContent` del cuerpo fuente y hace que las cuerdas de pie de página sean literalmente. El modo de texto tiene prioridad sobre la estrategia de movimiento. SWM no incluye un desinfectante. Los atributos del manejador de eventos y otros marcadores activos permanecen activos en modo HTML confiable.

<a id="preserve-live-content"></a>
### Preservación del contenido en vivo

El modo de copia mantiene el comportamiento histórico: reconstruye la marcación de origen. No preserva a los oyentes de eventos, los valores de entrada en vivo o la identidad de los componentes del marco, y las ID se duplican mientras la fuente y la copia coexisten. Utilice marcado de fuente sin ID o elija el modo de movimiento cuando esas propiedades importan.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

El modo de movimiento transfiere nodos infantiles en vivo en el diálogo, preservando la identidad, los oyentes, el estado de entrada e ID. Cierre o destrucción devuelve los nodos restantes del cuerpo de diálogo a la fuente original. Los nodos añadidos al cuerpo de diálogo también regresan; los nodos eliminados deliberadamente no se recrean. La apertura de la misma definición movida devuelve su mango existente, incluso mientras se cierra. Reabre después de que se complete la limpieza.

Los nodos DOM en movimiento pueden entrar en conflicto con el renderizado de un marco. Los contenidos de propiedad del marco deben administrarse a través del propio ciclo de vida de dicho marco; la copia tampoco monta componentes automáticamente.

Mantenga los formularios asociados dentro del contenido desplazado, o use atributos HTML `form` explícitos. Mover campos de una forma externa cambia su asociación de forma nativa.

<a id="initialization-and-cleanup"></a>
### Iniciación y limpieza

Las importaciones de navegadores inicializan los disparadores delegados automáticamente. `SWM.init()` es impotente. `SWM.destroy()` cierra sincrónicamente todos los diálogos de propiedad, restaura el contenido desplazado y el estado de la página, y elimina a los oyentes de documentos. Llame a `init()` para que vuelva a activar los disparadores declarativos. Una apertura programática posterior también inicializa de nuevo la biblioteca.

Utilice un SWM module/bundle cargado por documento. La propiedad del ciclo de vida es por módulo; evite cargar las distribuciones UMD y ESM juntas.

<a id="ssr"></a>
### RSE

Importar o exigir SWM sin DOM es seguro; `init()` y `destroy()` son inofensivos en el lado del servidor. `createModal()` y `openModal()` requerir un documento de navegador con un cuerpo y lanzar un error claro de otro modo. Métodos de renderización de llamadas después del montaje del cliente. SWM renderiza los diálogos del lado cliente en lugar de HTML del lado servidor.

<a id="accessibility-and-layout"></a>
## Accesibilidad y diseño

- Los diálogos tienen un nombre accesible, `role="dialog"` y `aria-modal="true"`.
- El foco inicial entra en el botón de cierre. Tab y Shift+Tab permanecen en el diálogo activo; se manejan los controles disabled/hidden, los grupos de radio y el orden positivo del índice de tab.
- El contenido de fondo y los diálogos inferiores se vuelven inertes, incluidos los niños recién añadidos. El desplazamiento de fondo está bloqueado hasta que se elimine el último diálogo.
- El cierre devuelve el enfoque a un invocador conectado y utilizable, al diálogo restante o a una página fallback. Cerrar un diálogo inferior no roba el enfoque del alto.
- Las animaciones de cierre retienen contención hasta la limpieza, y las preferencias de movimiento reducido desactivan las animaciones.
- La disposición está limitada por el puerto de vista, admite desplazamiento de cuerpos largos y no requiere un restablecimiento CSS o Tailwind.

Da a cada diálogo significativo un título descriptivo y etiqueta tus propios controles. Evite los valores positivos del índice de tab. El contenido de las aplicaciones todavía necesita marcado accesible; los controles automatizados no pueden establecer una accesibilidad completa.

Ver `examples/index.html` para la demostración de estilo existente y `examples/standalone.html` por un ejemplo libre de dependencias utilizando texto y contenido movido.

<a id="browser-support"></a>
## Soporte de navegador

Objetivo: las últimas dos versiones estables de Chrome, Edge, Firefox y Safari, incluyendo Chrome móvil y Safari. Se requiere soporte nativo de `inert`; los navegadores más antiguos y Internet Explorer no son compatibles. La borrosidad de fondo es decorativa y vuelve al color de superposición cuando no está disponible.

<a id="development-and-release-checks"></a>
## Control de desarrollo y liberación

Utilice Node.js 24 para el desarrollo:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: controles de regresión unitaria y del ciclo de vida.
- `npm run test:browser`: Verificación del navegador Playwright con análisis de accesibilidad automatizado.
- `npm run test:package`: tarball, SSR, exportaciones, TypeScript y controles de paquetes CSS.
- `npm run build`: regenerar UMD, ESM, CSS, declaraciones y mapas de origen.
- `npm run dev`: observa las distribuciones de JavaScript y CSS.

<a id="license-and-support"></a>
## Licencia y apoyo

MIT — ver [LICENSE.md](LICENSE.md). Informar los problemas en el repositorio [GitHub](https://github.com/a-hakim/senangwebs-modals/issues).
