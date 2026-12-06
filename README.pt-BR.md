# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Esta tradução foi feita com auxílio de tradução automática. O [README em inglês](README.md) é a referência principal. Os exemplos de código e os identificadores da API foram mantidos sem alterações.

Uma biblioteca modal leve e livre de dependências para HTML simples e JavaScript. Configurar diálogos com atributos de dados ou criá-los através da API JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

A versão `1.2.0` inclui as alterações de preparação à produção documentadas aqui.

<a id="installation"></a>
## Instalação

```sh
npm install senangwebs-modals
```

Importar JavaScript e CSS explicitamente em um bundler:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

Os métodos nomeados e as declarações do TypeScript estão incluídos na versão 1.2.0:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

O CommonJS continua a ser apoiado:

```js
const SWM = require('senangwebs-modals');
```

Para HTML simples, compatibilidade de carga, versões CSS e JavaScript afixadas:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

O pacote UMD expõe `window.SWM`. Existem `dist/swm.js` e `dist/swm.css` Os caminhos de importação continuam a ser suportados. O módulo nativo é `dist/swm.mjs`; requer um link de folha de estilo separado quando utilizado diretamente em um navegador.

<a id="html-definitions"></a>
## Configurações de HTML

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

A configuração pode estar no recipiente ou no gatilho. Um atributo de gatilho presente excede o valor do recipiente, incluindo um atributo vazio. As configurações aninhadas usam os seus próprios gatilhos e corpos.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

O `openModal()` lê diretamente a definição e retorna um agarrador. Não envia um clique ou executa outros ouvintes de gatilho. Selectores inválidos, configurações faltantes e corpos faltantes registam um erro e retornam `undefined`.

Um botão de gatilho é opcional:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## API do JavaScript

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

A `createModal()` aceita opções omitidas. Ambos os métodos de abertura devolvem o `{ modalOverlay, modal, closeModal }`. O `closeModal()` é idempotente; a remoção termina após a animação fechada, com cancelamento e fallbacks de timeout. Se não houver animação, incluindo o modo de movimento reduzido, a remoção é sincrónica.

Os módulos também se fecham através do botão fechar, clique sobreposição ou Escape. Escape e overlay despejo afetam o diálogo superior. Novos diálogos são empilhados acima dos diálogos existentes, mesmo quando um índice z inferior é solicitado; no índice z máximo do navegador, a ordem posterior do DOM determina a empilhamento.

| Propriedade JavaScript | Atributo HTML | Default / comportamento |
|---|---|---|
| `title` | `data-swm-title` | Vazio; sempre traduzido como texto |
| `content` | `[data-swm-body]` conteúdo | HTML vazio; confiável por padrão |
| `footer` | `data-swm-footer` | HTML vazio; confiável por padrão |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six Digito hex |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`; apertado a 0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`• pixels não negativos |
| `zIndex` | `data-swm-z-index` | `1000`; número inteiro limitado |
| `contentMode` | `data-swm-content-mode` | `html` ou `text`Default; `html` |
| Apenas declarativo | `data-swm-content-strategy` | `copy` ou `move`Default; `copy` |

As opções numéricas aceitam números ou cordas numéricas. Valores vazios, não finitos, mal formados e não suportados caem de volta para padrões; borbulho negativo cai de volta para zero. As posições são: `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, e `bottom right`.

<a id="html-safety"></a>
### Segurança HTML

`content` e `footer` são **HTML confiável por padrão**. Nunca passe a entrada do usuário, o conteúdo extraído ou outras cadeias não confiáveis diretamente no modo HTML. Desinfectá-los no seu aplicativo com um desinfetador HTML apropriado, ou traduzi-los literalmente:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

O `data-swm-content-mode="text"` copia o corpo fonte `textContent` e retrata literalmente as cordas de rodapé. O modo de texto tem prioridade sobre a estratégia de movimento. O SWM não inclui um desinfectante. Os atributos do gerenciador de eventos e outras marcas ativas permanecem ativos no modo HTML confiável.

<a id="preserve-live-content"></a>
### Preservação de conteúdo ao vivo

O modo de cópia mantém o comportamento histórico: reconstrui a marcação da fonte. Não preserva ouvintes de eventos, valores de entrada ao vivo ou identidade do componente framework, e os IDs são duplicados enquanto a fonte e a cópia coexistem. Use marcação de fonte sem ID ou escolha o modo de movimento quando essas propriedades importam.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

O modo Move transfere os nós de criança ao vivo para o diálogo, preservando a identidade, ouvintes, estado de entrada e IDs. Fechamento ou destruição retorna os nodos restantes do corpo de diálogo à fonte original. Os nós adicionados ao corpo de diálogo também retornam; os nós deliberadamente removidos não são recriados. A abertura da mesma definição movida retorna a manobra existente, inclusive enquanto se fecha. Reabrir após a limpeza terminar.

Os nós DOM em movimento podem entrar em conflito com o renderizado de uma estrutura. Os conteúdos de propriedade do quadro devem ser geridos através do próprio ciclo de vida desse quadro; a cópia também não monta componentes automaticamente.

Mantenha formulários associados dentro do conteúdo movido, ou use atributos HTML `form` explícitos. Mover campos de uma forma externa muda sua associação de forma nativa.

<a id="initialization-and-cleanup"></a>
### Inicialização e limpeza

As importações de navegadores iniciam os gatilhos delegados automaticamente. O `SWM.init()` é impotente. O `SWM.destroy()` fecha sincronicamente todos os diálogos de propriedade, restaura o conteúdo movido e o estado da página e remove os ouvintes de documentos. Ligue para o `init()` para reativar os gatilhos declarativos. Uma abertura programática posterior também inicializa novamente a biblioteca.

Use um SWM module/bundle carregado por documento. A propriedade do ciclo de vida é por módulo; evite carregar as distribuições UMD e ESM juntas.

<a id="ssr"></a>
### RSE

Importação ou exigência SWM sem um DOM é seguro; `init()` e `destroy()` são inofensivos do lado do servidor. `createModal()` e `openModal()` exigir um documento de navegador com um corpo e lançar um erro claro, caso contrário. Métodos de renderização de chamadas após a montagem do cliente. SWM torna diálogos do lado cliente em vez de HTML do lado servidor.

<a id="accessibility-and-layout"></a>
## Acessibilidade e layout

- Os diálogos têm um nome acessível, `role="dialog"` e `aria-modal="true"`.
- O foco inicial entra no botão fechar. As fichas e Shift+Tab permanecem na caixa de diálogo ativa; os controles disabled/hidden, grupos de rádio e a ordem positiva do índice de fichas são manuseados.
- O conteúdo de fundo e os diálogos inferiores tornam-se inertes, incluindo crianças recém-adicionadas ao corpo. O rolagem de fundo está bloqueado até que a última caixa de diálogo seja removida.
- O fechamento retorna o foco a um invocador conectado e utilizável, o diálogo restante ou uma página de retorno. Fechar um diálogo inferior não rouba o foco do alto.
- As animações de fechamento mantêm a contenção até a limpeza, e as preferências de movimento reduzido desativam as animações.
- O layout é limitado pelo mirador, suporta o rolamento de corpos longos e não requer um reset CSS ou Tailwind.

Dê a cada diálogo significativo um título descritivo e etiquete os seus próprios controles. Evite os valores positivos do índice de tab. O conteúdo das aplicações ainda necessita de marcação acessível; as verificações automatizadas não podem estabelecer uma acessibilidade completa.

Ver `examples/index.html` para a demonstração de estilo existente e `examples/standalone.html` por um exemplo livre de dependência usando texto e conteúdo movido.

<a id="browser-support"></a>
## Suporte de navegador

Alvo: as duas últimas versões estáveis do Chrome, Edge, Firefox e Safari, incluindo o Chrome móvel e o Safari. É necessário o suporte nativo `inert`; navegadores mais antigos e Internet Explorer não são suportados. A borbulência de fundo é decorativa e retorna à cor de sobreposição onde não está disponível.

<a id="development-and-release-checks"></a>
## Verificações de desenvolvimento e de liberação

Use Node.js 24 para desenvolvimento:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: verificações de regressão unitária e do ciclo de vida.
- `npm run test:browser`: Verificações do navegador Playwright com análise de acessibilidade automatizada.
- `npm run test:package`: tarball, SSR, exportações, TypeScript e CSS bundler verificações.
- `npm run build`: Regenerar UMD, ESM, CSS, declarações e mapas de origem.
- `npm run dev`: observe distribuições JavaScript e CSS.

<a id="license-and-support"></a>
## Licença e apoio

MIT — ver [LICENSE.md](LICENSE.md). Relatar problemas no repositório [GitHub](https://github.com/a-hakim/senangwebs-modals/issues).
