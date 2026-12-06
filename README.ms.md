# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Terjemahan ini dibantu mesin. Rujuk [README bahasa Inggeris](README.md) sebagai sumber rujukan utama. Contoh kod dan pengecam API dikekalkan seperti asal.

Pustaka modal ringan, bebas ketergantungan untuk HTML dan JavaScript biasa. Mengkonfigurasi dialog dengan atribut data atau mencipta mereka melalui API JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

Versi `1.2.0` termasuk perubahan kesediaan pengeluaran yang didokumentasikan di sini.

<a id="installation"></a>
## Pemasangan

```sh
npm install senangwebs-modals
```

Import JavaScript dan CSS secara jelas dalam bundler:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

Kaedah yang dinamakan dan deklarasi TypeScript dimasukkan dalam versi 1.2.0:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

CommonJS masih disokong:

```js
const SWM = require('senangwebs-modals');
```

Untuk HTML biasa, pencocokan beban, versi CSS dan JavaScript yang ditanam:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

Kumpulan UMD mendedahkan `window.SWM`. Berada `dist/swm.js` dan `dist/swm.css` laluan import masih disokong. Modul asli adalah `dist/swm.mjs`; ia memerlukan pautan lembaran gaya yang berasingan apabila digunakan secara langsung dalam penyemak imbas.

<a id="html-definitions"></a>
## Definisi HTML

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

Konfigurasi boleh hidup di bekas atau pemicu. Atribut pencetus semasa melebihi nilai bekas, termasuk atribut kosong. Definisi berbangkit menggunakan pemicu dan badan mereka sendiri.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()` membaca definisi secara langsung dan mengembalikan pegangan. Ia tidak menghantar klik atau menjalankan pendengar pencetus lain. Pemilih yang tidak sah, definisi yang hilang, dan badan yang hilang mencatat kesilapan dan mengembalikan `undefined`.

Butang pencetakan adalah pilihan:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## API JavaScript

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

`createModal()` menerima pilihan yang dihilangkan. Kedua-dua kaedah pembukaan mengembalikan `{ modalOverlay, modal, closeModal }`. `closeModal()` adalah idempotent; penghapusan selesai selepas animasi rapat, dengan membatalkan dan timeout fallback. Sekiranya tidak ada animasi, termasuk mod gerak berkurangan, penghapusan adalah selaras.

Modal juga ditutup melalui butang tutup, klik overlay, atau Escape. Penghapusan dan penyesuaian menyentuh dialog paling atas. Dialog baru menumpuk di atas dialog sedia ada, walaupun apabila indeks z yang lebih rendah diminta; pada indeks z maksimum penyemak imbas, urutan DOM kemudian menentukan penumpukan.

| Ciri JavaScript | Atribut HTML | Default / tingkah laku |
|---|---|---|
| `title` | `data-swm-title` | Kosong; sentiasa diterjemahkan sebagai teks |
| `content` | `[data-swm-body]` kandungan | Kosong; HTML yang boleh dipercayai secara lalai |
| `footer` | `data-swm-footer` | Kosong; HTML yang boleh dipercayai secara lalai |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six digit hex |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`; dilampirkan ke 0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`; piksel yang tidak negatif |
| `zIndex` | `data-swm-z-index` | `1000`; bilangan bulat terhad |
| `contentMode` | `data-swm-content-mode` | `html` atau `text`; default `html` |
| Hanya pengisytiharan | `data-swm-content-strategy` | `copy` atau `move`; default `copy` |

Pilihan nombor menerima nombor atau senar nombor. Nilai kosong, tidak terbatas, cacat, dan tidak disokong kembali ke lalai; kabur negatif kembali ke sifar. Posisi adalah `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, dan `bottom right`.

<a id="html-safety"></a>
### Keselamatan HTML

`content` dan `footer` adalah **HTML yang dipercayai secara lalai**. Jangan pernah menghantar input pengguna, kandungan yang diambil, atau string lain yang tidak dipercayai secara langsung dalam mod HTML. Bersihkan mereka dalam aplikasi anda dengan pembersih HTML yang sesuai, atau membuat mereka secara harfiah:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"` menyalin badan sumber `textContent` dan membuat senar kaki secara harfiah. Mod teks mengambil alih strategi pergerakan. SWM tidak termasuk pembersih. Atribut pengendali acara dan tanda aktif lain kekal aktif dalam mod HTML yang dipercayai.

<a id="preserve-live-content"></a>
### Menjaga kandungan live

Mod salinan mengekalkan tingkah laku bersejarah: ia membina semula tanda sumber. Ia tidak menyimpan pendengar acara, nilai input langsung, atau identiti komponen rangka kerja, dan ID ditiru semasa sumber dan salinan hidup bersama. Gunakan tanda sumber tanpa ID atau pilih mod bergerak apabila sifat-sifat itu penting.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

Mod bergerak mentransfer nod kanak-kanak hidup ke dalam dialog, memelihara identiti, pendengar, keadaan input, dan ID. Tutup atau kehancuran mengembalikan nodes badan dialog yang tersisa ke sumber asal. Nod yang ditambah ke badan dialog juga kembali; nod yang dihapuskan dengan sengaja tidak dicipta semula. Membuka definisi yang dipindahkan yang sama sekali mengembalikan pegangan sedia ada, termasuk semasa ia ditutup. Buka semula selepas pembersihan selesai.

Menggerakkan nod DOM boleh bertentangan dengan penghantaran kerangka kerja. Kandungan yang dimiliki kerangka kerja harus dikendalikan melalui kitaran hayat kerangka kerja itu sendiri; menyalin juga tidak memasang komponen secara automatik.

Simpan borang yang berkaitan di dalam kandungan yang dipindahkan, atau gunakan atribut HTML `form` yang jelas. Pindahkan medan keluar dari bentuk luaran mengubah persatuan bentuk asli mereka.

<a id="initialization-and-cleanup"></a>
### Pembuatan dan pembersihan

Pengimport penyemak imbas memulakan pemicu terdelegasi secara automatik. `SWM.init()` tidak berkuasa. `SWM.destroy()` secara bersamaan menutup semua dialog yang dimiliki, memulihkan kandungan dan keadaan halaman yang dipindahkan, dan mengeluarkan pendengar dokumen. Hubungi `init()` untuk mengaktifkan semula pemicu deklarasi. Pembukaan programatik kemudian juga memulakan semula pustaka.

Gunakan satu SWM module/bundle yang dimuatkan setiap dokumen. Pemilik kitaran hidup adalah setiap modul; Elakkan memuat UMD dan ESM pengedaran bersama.

### SSR

Mengimport atau memerlukan SWM tanpa DOM selamat; `init()` dan `destroy()` adalah sampingan pelayan yang tidak berbahaya. `createModal()` dan `openModal()` memerlukan dokumen pelayar dengan badan dan membuang kesilapan yang jelas jika tidak. Menggambar kaedah penghantaran selepas klien dipasang. SWM membuat dialog sisi klien dan bukannya HTML sisi pelayan.

<a id="accessibility-and-layout"></a>
## Aksesibiliti dan tata letak

- Dialog mempunyai nama yang boleh diakses, `role="dialog"`, dan `aria-modal="true"`.
- Fokus awal memasuki butang tutup. Tab dan Shift+Tab kekal dalam dialog aktif; kawalan disabled/hidden, kumpulan radio, dan urutan tabindex positif ditangani.
- Kandungan latar belakang dan dialog bawah menjadi inert, termasuk kanak-kanak badan baru ditambah. Pergeseran latar belakang dikunci sehingga dialog terakhir dikeluarkan.
- Menutup mengembalikan fokus ke panggilan yang disambungkan, boleh digunakan, dialog yang tersisa, atau halaman fallback. Menutup dialog bawah tidak mencuri tumpuan dari yang atas.
- Animasi penutupan mengekalkan penyumbatan sehingga pembersihan, dan pilihan gerak rendah menonaktifkan animasi.
- Layout dibatasi oleh viewport, menyokong menggulirkan badan panjang, dan tidak memerlukan penyetapan semula CSS atau Tailwind.

Berikan setiap dialog yang bermakna tajuk deskriptif dan label kawalan anda sendiri. Elakkan nilai indeks tab yang positif. Kandungan aplikasi masih memerlukan penanda yang boleh diakses; pemeriksaan automatik tidak dapat memastikan kebolehcapaian penuh.

Lihat `examples/index.html` untuk demo gaya sedia ada dan `examples/standalone.html` bagi contoh bebas ketergantungan menggunakan teks dan kandungan yang dipindahkan.

<a id="browser-support"></a>
## Sokongan penyemak imbas

Target: dua versi Chrome, Edge, Firefox, dan Safari yang terkini, termasuk Chrome dan Safari mudah alih. Sokongan `inert` asli diperlukan; penyemak imbas lama dan Internet Explorer tidak disokong. Bingung latar belakang adalah hiasan dan jatuh kembali ke warna lapisan di mana tidak tersedia.

<a id="development-and-release-checks"></a>
## Pemeriksaan pembangunan dan pelepasan

Gunakan Node.js 24 untuk pembangunan:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: pemeriksaan regresi unit dan kitaran hayat.
- `npm run test:browser`: Pemeriksaan pelayar Playwright dengan analisis kebolehcapaian automatik.
- `npm run test:package`: tarball, SSR, eksport, TypeScript, dan CSS cek bundler.
- `npm run build`: memulihkan UMD, ESM, CSS, deklarasi, dan peta sumber.
- `npm run dev`: menonton kedua-dua penerbitan JavaScript dan CSS.

<a id="license-and-support"></a>
## Lesen dan sokongan

MIT — lihat [LICENSE.md](LICENSE.md). Lapor masalah di repositori [GitHub](https://github.com/a-hakim/senangwebs-modals/issues).
