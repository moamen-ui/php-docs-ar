# الـ bundling للأصول (Vite)

- [مقدمة](#introduction)
- [التثبيت والإعداد](#installation)
  - [تثبيت Node](#installing-node)
  - [تثبيت Vite وLaravel plugin](#installing-vite-and-laravel-plugin)
  - [إعداد Vite](#configuring-vite)
  - [تحميل السكربتات وأوراق الأنماط](#loading-your-scripts-and-styles)
- [تشغيل Vite](#running-vite)
- [العمل مع JavaScript](#working-with-scripts)
  - [الأسماء المستعارة](#aliases)
  - [Vue](#vue)
  - [React](#react)
  - [Svelte](#svelte)
  - [Inertia](#inertia)
  - [معالجة روابط URL](#url-processing)
- [العمل مع أوراق الأنماط](#working-with-stylesheets)
- [العمل مع الخطوط](#working-with-fonts)
  - [الـ font providers](#font-providers)
  - [الخطوط المحلية](#local-fonts)
  - [خيارات الخطوط](#font-options)
- [العمل مع Blade والـ routes](#working-with-blade-and-routes)
  - [معالجة الأصول الثابتة باستخدام Vite](#blade-processing-static-assets)
  - [التحديث عند الحفظ](#blade-refreshing-on-save)
  - [الأسماء المستعارة](#blade-aliases)
- [الجلب المسبق للأصول](#asset-prefetching)
- [روابط URL الأساسية المخصصة](#custom-base-urls)
- [متغيرات البيئة](#environment-variables)
- [تعطيل Vite في الاختبارات](#disabling-vite-in-tests)
- [الـ server-side rendering (SSR)](#ssr)
- [سمات وسوم السكربتات وأوراق الأنماط](#script-and-style-attributes)
  - [قيمة nonce لسياسة أمان المحتوى (CSP)](#content-security-policy-csp-nonce)
  - [سلامة الموارد الفرعية (SRI)](#subresource-integrity-sri)
  - [سمات إضافية](#arbitrary-attributes)
- [التخصيص المتقدم](#advanced-customization)
  - [مشاركة الموارد عبر الأصول المختلفة (CORS) لخادم التطوير](#cors)
  - [تصحيح روابط URL لخادم التطوير](#correcting-dev-server-urls)

<a name="introduction"></a>
## مقدمة

[Vite](https://vitejs.dev) أداة بناء حديثة للـ frontend، توفّر بيئة تطوير سريعة جدًا وتعمل bundle لشيفرتك للإنتاج. عند بناء التطبيقات باستخدام Laravel، ستستخدم Vite عادةً لعمل bundle لملفات CSS وJavaScript الخاصة بتطبيقك في أصول جاهزة للإنتاج.

يتكامل Laravel مع Vite بسلاسة، إذ يوفّر plugin رسمي وBlade directive لتحميل أصولك في بيئتي التطوير والإنتاج.

<a name="installation"></a>
## التثبيت والإعداد

> [!NOTE]
> يشرح التوثيق التالي كيفية تثبيت Laravel Vite plugin وإعداده يدويًا. لكن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel تتضمن كل هذه التهيئة مسبقًا، وهي أسرع طريقة للبدء مع Laravel وVite.

<a name="installing-node"></a>
### تثبيت Node

يجب أن تتأكد من تثبيت Node.js (الإصدار 16 فأحدث) وNPM قبل تشغيل Vite وLaravel plugin:

```shell
node -v
npm -v
```

يمكنك بسهولة تثبيت أحدث إصدار من Node وNPM باستخدام برامج التثبيت الرسومية البسيطة من [موقع Node الرسمي](https://nodejs.org/en/download/). أو، إذا كنت تستخدم [Laravel Sail](https://laravel.com/docs/{{version}}/sail)، فيمكنك استدعاء Node وNPM عبر Sail:

```shell
./vendor/bin/sail node -v
./vendor/bin/sail npm -v
```

<a name="installing-vite-and-laravel-plugin"></a>
### تثبيت Vite وLaravel plugin

ستجد في تثبيت Laravel جديد ملف `package.json` في جذر بنية مجلدات تطبيقك. يتضمن ملف `package.json` الافتراضي كل ما تحتاجه للبدء باستخدام Vite وLaravel plugin. يمكنك تثبيت الـ dependencies الخاصة بالـ frontend لتطبيقك عبر NPM:

```shell
npm install
```

<a name="configuring-vite"></a>
### إعداد Vite

تُضبط إعدادات Vite عبر ملف `vite.config.js` في جذر مشروعك. يمكنك تخصيص هذا الملف بحسب احتياجاتك، كما يمكنك تثبيت أي plugins أخرى يتطلبها تطبيقك، مثل `@vitejs/plugin-react` أو `@sveltejs/vite-plugin-svelte` أو `@vitejs/plugin-vue`.

يتطلب Laravel Vite plugin أن تحدّد نقاط الدخول (entry point) لتطبيقك. ويمكن أن تكون ملفات JavaScript أو CSS، وتشمل اللغات المعالَجة مسبقًا مثل TypeScript وJSX وTSX وSass.

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel([
            'resources/css/app.css',
            'resources/js/app.js',
        ]),
    ],
});
```

إذا كنت تبني تطبيق صفحة واحدة (SPA)، بما في ذلك التطبيقات المبنية باستخدام Inertia، فإن Vite يعمل بأفضل شكل دون نقاط دخول CSS:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel([
            'resources/css/app.css', // [tl! remove]
            'resources/js/app.js',
        ]),
    ],
});
```

بدلًا من ذلك، يجب أن تستورد ملفات CSS عبر JavaScript. وعادةً يتم ذلك في ملف `resources/js/app.js` الخاص بتطبيقك:

```js
import './bootstrap';
import '../css/app.css'; // [tl! add]
```

يدعم Laravel plugin أيضًا نقاط دخول متعددة وخيارات إعداد متقدمة مثل [نقاط دخول SSR](#ssr).

<a name="working-with-a-secure-development-server"></a>
#### العمل مع خادم تطوير آمن

إذا كان خادم (server) الويب المحلي الخاص بالتطوير يخدم تطبيقك عبر HTTPS، فقد تواجه مشكلات في الاتصال بخادم تطوير Vite.

إذا كنت تستخدم [Laravel Herd](https://herd.laravel.com) وقد أمّنت الموقع، أو تستخدم [Laravel Valet](/docs/{{version}}/valet) وقد نفّذت [أمر secure](/docs/{{version}}/valet#securing-sites) على تطبيقك، فإن Laravel Vite plugin سيكتشف شهادة TLS المولّدة ويستخدمها تلقائيًا نيابةً عنك.

وإذا أمّنت الموقع باستخدام مضيف لا يطابق اسم مجلد التطبيق، فيمكنك تحديد المضيف يدويًا في ملف `vite.config.js` الخاص بتطبيقك:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            // ...
            detectTls: 'my-app.test', // [tl! add]
        }),
    ],
});
```

عند استخدام خادم ويب آخر، يجب أن تولّد شهادة موثوقة وتضبط إعدادات Vite يدويًا ليستخدم الشهادات المولّدة:

```js
// ...
import fs from 'fs'; // [tl! add]

const host = 'my-app.test'; // [tl! add]

export default defineConfig({
    // ...
    server: { // [tl! add]
        host, // [tl! add]
        hmr: { host }, // [tl! add]
        https: { // [tl! add]
            key: fs.readFileSync(`/path/to/${host}.key`), // [tl! add]
            cert: fs.readFileSync(`/path/to/${host}.crt`), // [tl! add]
        }, // [tl! add]
    }, // [tl! add]
});
```

إذا تعذّر عليك توليد شهادة موثوقة لنظامك، فيمكنك تثبيت وإعداد [الـ plugin @vitejs/plugin-basic-ssl](https://github.com/vitejs/vite-plugin-basic-ssl). وعند استخدام شهادات غير موثوقة، ستحتاج إلى قبول تحذير الشهادة لخادم تطوير Vite في متصفحك، باتباع رابط «Local» في الـ console عند تشغيل الأمر `npm run dev`.

<a name="configuring-hmr-in-sail-on-wsl2"></a>
#### تشغيل خادم التطوير في Sail على WSL2

عند تشغيل خادم (server) تطوير Vite داخل [Laravel Sail](/docs/{{version}}/sail) على نظام Windows Subsystem for Linux 2 (WSL2)، يجب أن تضيف الإعداد التالي إلى ملف `vite.config.js` لضمان قدرة المتصفح على التواصل مع خادم التطوير:

```js
// ...

export default defineConfig({
    // ...
    server: { // [tl! add:start]
        hmr: {
            host: 'localhost',
        },
    }, // [tl! add:end]
});
```

وإذا لم تنعكس تغييرات ملفاتك في المتصفح أثناء تشغيل خادم التطوير، فقد تحتاج أيضًا إلى إعداد [الخيار server.watch.usePolling](https://vitejs.dev/config/server-options.html#server-watch) في Vite.

<a name="loading-your-scripts-and-styles"></a>
### تحميل السكربتات وأوراق الأنماط

بعد إعداد نقاط دخول (entry point) Vite، يمكنك الآن الإشارة إليها في الـ Blade directive المسمى `@vite()` الذي تضيفه إلى وسم `<head>` في الـ template الجذري لتطبيقك:

```blade
<!DOCTYPE html>
<head>
    {{-- ... --}}

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
```

وإذا كنت تستورد ملفات CSS عبر JavaScript، فيكفي أن تضمّن نقطة دخول JavaScript فقط:

```blade
<!DOCTYPE html>
<head>
    {{-- ... --}}

    @vite('resources/js/app.js')
</head>
```

يكتشف الـ directive `@vite` خادم (server) تطوير Vite تلقائيًا ويحقن العميل (client) الخاص بـ Vite لتفعيل استبدال الوحدات الفوري (Hot Module Replacement). وفي وضع البناء، يحمّل الـ directive أصولك المصرّفة (compiled) ذات الإصدارات (versioned)، بما فيها أي ملفات CSS مستوردة.

وإذا لزم الأمر، يمكنك أيضًا تحديد مسار البناء لأصولك المصرّفة عند استدعاء الـ directive `@vite`:

```blade
<!doctype html>
<head>
    {{-- Given build path is relative to public path. --}}

    @vite('resources/js/app.js', 'vendor/courier/build')
</head>
```

<a name="inline-assets"></a>
#### الأصول المضمّنة

قد يلزم أحيانًا تضمين المحتوى الخام للأصول بدلًا من الربط برابط URL للأصل الذي يحمل رقم الإصدار. فعلى سبيل المثال، قد تحتاج إلى تضمين محتوى الأصل مباشرةً في صفحتك عند تمرير محتوى HTML إلى مولّد PDF. يمكنك إخراج محتوى أصول Vite باستخدام الدالة `content` التي يوفّرها الـ facade `Vite`:

```blade
@use('Illuminate\Support\Facades\Vite')

<!doctype html>
<head>
    {{-- ... --}}

    <style>
        {!! Vite::content('resources/css/app.css') !!}
    </style>
    <script>
        {!! Vite::content('resources/js/app.js') !!}
    </script>
</head>
```

<a name="running-vite"></a>
## تشغيل Vite

توجد طريقتان لتشغيل Vite. يمكنك تشغيل خادم (server) التطوير عبر الأمر `dev`، وهو مفيد أثناء التطوير المحلي. سيكتشف خادم التطوير التغييرات في ملفاتك تلقائيًا ويعكسها فورًا في أي نوافذ متصفح مفتوحة.

أو يمكنك تنفيذ الأمر `build`، الذي يضيف أرقام الإصدارات إلى أصول تطبيقك ويعمل bundle لها ويجهّزها للنشر في بيئة الإنتاج:

```shell
# Run the Vite development server...
npm run dev

# Build and version the assets for production...
npm run build
```

وإذا كنت تشغّل خادم التطوير في [Sail](/docs/{{version}}/sail) على WSL2، فقد تحتاج إلى بعض [خيارات الإعداد الإضافية](#configuring-hmr-in-sail-on-wsl2).

<a name="working-with-scripts"></a>
## العمل مع JavaScript

<a name="aliases"></a>
### الأسماء المستعارة

افتراضيًا، يوفّر Laravel plugin اسمًا مستعارًا (alias) شائعًا يساعدك على الانطلاق بسرعة واستيراد أصول تطبيقك بسهولة:

```js
{
    '@' => '/resources/js'
}
```

يمكنك استبدال الاسم المستعار `'@'` بإضافة اسم مستعار خاص بك في ملف الإعدادات `vite.config.js`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel(['resources/ts/app.tsx']),
    ],
    resolve: {
        alias: {
            '@': '/resources/ts',
        },
    },
});
```

<a name="vue"></a>
### Vue

إذا أردت بناء الـ frontend باستخدام إطار العمل (framework) [Vue](https://vuejs.org/)، فستحتاج أيضًا إلى تثبيت الـ plugin `@vitejs/plugin-vue`:

```shell
npm install --save-dev @vitejs/plugin-vue
```

يمكنك بعد ذلك تضمين الـ plugin في ملف الإعدادات `vite.config.js`. وتوجد بعض الخيارات الإضافية التي ستحتاج إليها عند استخدام الـ Vue plugin مع Laravel:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [
        laravel(['resources/js/app.js']),
        vue({
            template: {
                transformAssetUrls: {
                    // The Vue plugin will re-write asset URLs, when referenced
                    // in Single File Components, to point to the Laravel web
                    // server. Setting this to `null` allows the Laravel plugin
                    // to instead re-write asset URLs to point to the Vite
                    // server instead.
                    base: null,

                    // The Vue plugin will parse absolute URLs and treat them
                    // as absolute paths to files on disk. Setting this to
                    // `false` will leave absolute URLs un-touched so they can
                    // reference assets in the public directory as expected.
                    includeAbsolute: false,
                },
            },
        }),
    ],
});
```

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Laravel وVue وVite. وتوفّر الـ starter kits هذه أسرع طريقة للبدء مع Laravel وVue وVite.

<a name="react"></a>
### React

إذا أردت بناء الـ frontend باستخدام إطار العمل (framework) [React](https://reactjs.org/)، فستحتاج أيضًا إلى تثبيت الـ plugin `@vitejs/plugin-react`:

```shell
npm install --save-dev @vitejs/plugin-react
```

يمكنك بعد ذلك تضمين الـ plugin في ملف الإعدادات `vite.config.js`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel(['resources/js/app.jsx']),
        react(),
    ],
});
```

يجب أن تتأكد من أن أي ملفات تحتوي على JSX لها الامتداد `.jsx` أو `.tsx`، مع تذكّر تحديث نقطة الدخول (entry point)، عند الحاجة، كما [هو موضح أعلاه](#configuring-vite).

ستحتاج أيضًا إلى تضمين الـ Blade directive الإضافي `@viteReactRefresh` إلى جانب الـ directive `@vite` الموجود لديك.

```blade
@viteReactRefresh
@vite('resources/js/app.jsx')
```

يجب استدعاء الـ directive `@viteReactRefresh` قبل الـ directive `@vite`.

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Laravel وReact وVite. وتوفّر الـ starter kits هذه أسرع طريقة للبدء مع Laravel وReact وVite.

<a name="svelte"></a>
### Svelte

إذا أردت بناء الـ frontend باستخدام إطار العمل (framework) [Svelte](https://svelte.dev/)، فستحتاج أيضًا إلى تثبيت الـ plugin `@sveltejs/vite-plugin-svelte`:

```shell
npm install --save-dev @sveltejs/vite-plugin-svelte
```

يمكنك بعد ذلك تضمين الـ plugin في ملف الإعدادات `vite.config.js`.

```js
import { svelte } from '@sveltejs/vite-plugin-svelte';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    laravel({
      input: ['resources/js/app.ts'],
      ssr: 'resources/js/ssr.ts',
      refresh: true,
    }),
    svelte(),
  ],
});
```

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Laravel وSvelte وVite. وتوفّر الـ starter kits هذه أسرع طريقة للبدء مع Laravel وSvelte وVite.

<a name="inertia"></a>
### Inertia

يوفّر Laravel Vite plugin دالة (function) مريحة باسم `resolvePageComponent` تساعدك على استخراج الـ components الخاصة بصفحات Inertia. وفيما يلي مثال على استخدام الـ helper مع Vue 3؛ لكن يمكنك أيضًا استخدام الدالة في أطر عمل (framework) أخرى مثل React أو Svelte:

```js
import { createApp, h } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

createInertiaApp({
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  setup({ el, App, props, plugin }) {
    createApp({ render: () => h(App, props) })
      .use(plugin)
      .mount(el)
  },
});
```

وإذا كنت تستخدم ميزة تقسيم الشيفرة (code splitting) في Vite مع Inertia، فنوصي بإعداد [الجلب المسبق للأصول](#asset-prefetching).

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Laravel وInertia وVite. وتوفّر الـ starter kits هذه أسرع طريقة للبدء مع Laravel وInertia وVite.

<a name="url-processing"></a>
### معالجة روابط URL

عند استخدام Vite والإشارة إلى الأصول في HTML أو CSS أو JS الخاصة بتطبيقك، توجد بعض المحاذير التي ينبغي مراعاتها. أولًا، إذا أشرت إلى الأصول بمسار مطلق، فلن يضمّن Vite الأصل في البناء؛ لذلك يجب أن تتأكد من أن الأصل متاح في المجلد العام (public) لديك. ويجب تجنب المسارات المطلقة عند استخدام [نقطة دخول (entry point) CSS مخصصة](#configuring-vite)، لأن المتصفحات ستحاول أثناء التطوير تحميل هذه المسارات من خادم (server) تطوير Vite الذي تُستضاف عليه ملفات CSS، لا من المجلد العام.

وعند الإشارة إلى مسارات الأصول النسبية، يجب أن تتذكر أن هذه المسارات نسبية إلى الملف الذي يشير إليها. وأي أصول يُشار إليها بمسار نسبي سيعيد Vite كتابتها وإضافة أرقام الإصدارات إليها وعمل bundle لها.

تأمّل بنية المشروع التالية:

```text
public/
  taylor.png
resources/
  js/
    Pages/
      Welcome.vue
  images/
    abigail.png
```

يوضح المثال التالي كيف يتعامل Vite مع روابط URL النسبية والمطلقة:

```html
<!-- This asset is not handled by Vite and will not be included in the build -->
<img src="/taylor.png">

<!-- This asset will be re-written, versioned, and bundled by Vite -->
<img src="../../images/abigail.png">
```

<a name="working-with-stylesheets"></a>
## العمل مع أوراق الأنماط

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Tailwind وVite. أو، إذا أردت استخدام Tailwind مع Laravel دون استخدام أحد الـ starter kits، فاطّلع على [دليل تثبيت Tailwind لـ Laravel](https://tailwindcss.com/docs/guides/laravel).

تتضمن جميع تطبيقات Laravel مسبقًا Tailwind وملف `vite.config.js` مُعدًّا إعدادًا صحيحًا. لذلك ما عليك سوى تشغيل خادم (server) تطوير Vite، أو تنفيذ الأمر `dev` في Composer، الذي يشغّل خادمي تطوير Laravel وVite معًا:

```shell
composer run dev
```

يمكنك وضع شيفرة CSS الخاصة بتطبيقك في الملف `resources/css/app.css`.

<a name="working-with-fonts"></a>
## العمل مع الخطوط

يمكن لـ Laravel Vite plugin خدمة خطوط محسّنة مستضافة ذاتيًا لتطبيقك. عند إعداد الخطوط، يجلب الـ plugin ملفات الخطوط المطلوبة، ويصدرها بوصفها أصول Vite، ويولّد CSS الخاص بالخطوط، ويكتب بيان (manifest) للخطوط يمكن أن يستخدمه [الـ directive `@fonts`](/docs/{{version}}/blade#fonts) في Blade.

لإعداد الخطوط، استورد واحدًا أو أكثر من الـ helpers الخاصة بالـ font providers من `laravel-vite-plugin/fonts` وأضفها إلى الخيار `fonts` في Laravel plugin:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { google } from 'laravel-vite-plugin/fonts';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.js',
            fonts: [
                google('Inter', {
                    alias: 'sans',
                    weights: [400, 500, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin'],
                    display: 'swap',
                    preload: [
                        { weight: 400 },
                        { weight: 700 },
                    ],
                    fallbacks: ['system-ui', 'sans-serif'],
                }),
            ],
        }),
    ],
});
```

في هذا المثال، سيكون الخط `Inter` متاحًا عبر الاسم المستعار (alias) `sans`. وسيولّد الـ plugin متغير (variable) CSS باسم `--font-sans` وصنفًا (class) مساعدًا (utility) باسم `.font-sans` يطبّق مكدّس الخطوط المولّد.

<a name="font-providers"></a>
### الـ font providers

يتضمن Laravel Vite plugin الـ helpers الخاصة بالـ font providers لـ Google Fonts وBunny Fonts وFontsource والخطوط المحلية:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny, fontsource, google, local } from 'laravel-vite-plugin/fonts';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.js',
            fonts: [
                google('Inter', { alias: 'sans' }),
                bunny('Figtree', { alias: 'body' }),
                fontsource('JetBrains Mono', { alias: 'mono' }),
                local('Brand Sans', {
                    alias: 'brand',
                    src: 'resources/fonts/brand-sans',
                }),
            ],
        }),
    ],
});
```

يقرأ الـ provider `fontsource` الخطوط من package Fontsource مثبّت. وافتراضيًا يُشتق اسم الـ package من عائلة الخط، مثل `@fontsource/jetbrains-mono`. وإذا كان تطبيقك يستخدم اسم package مختلفًا، فيمكنك تحديده باستخدام الخيار `package`.

<a name="local-fonts"></a>
### الخطوط المحلية

عند استخدام الخطوط المحلية، يمكن أن يشير الخيار `src` إلى ملف خط واحد أو مجلد أو نمط glob. سيكتشف الـ plugin ملفات الخطوط المدعومة ويستنتج وزنها ونمطها من أسماء ملفاتها:

```js
local('Brand Sans', {
    alias: 'brand',
    src: 'resources/fonts/brand-sans/*.woff2',
})
```

وإذا احتجت إلى تحكم كامل في أشكال الخط المتاحة (variants)، فيمكنك تعريفها صراحةً باستخدام الخيار `variants`:

```js
local('Brand Sans', {
    alias: 'brand',
    variants: [
        { src: 'resources/fonts/BrandSans-Regular.woff2', weight: 400 },
        { src: 'resources/fonts/BrandSans-Italic.woff2', weight: 400, style: 'italic' },
        { src: ['resources/fonts/BrandSans-Bold.woff2', 'resources/fonts/BrandSans-Bold.ttf'], weight: 700 },
    ],
})
```

<a name="font-options"></a>
### خيارات الخطوط

بحسب الـ provider، قد تقبل تعريفات الخطوط عدة خيارات تتيح لك تخصيص CSS الخطوط المولّد:

<div class="content-list" markdown="1">

- يحدّد `alias` الاسم الذي يستخدمه الـ directive `@fonts` في Blade، وقيمته الافتراضية slug لعائلة الخط.
- يحدّد `variable` متغير (variable) CSS المولّد، وقيمته الافتراضية `--font-{alias}`.
- يحدّد `weights` أوزان الخطوط البعيدة أو خطوط Fontsource التي يجب جلبها، وقيمته الافتراضية `[400]`.
- يحدّد `styles` أنماط الخطوط البعيدة أو خطوط Fontsource التي يجب جلبها، وقيمته الافتراضية `['normal']`.
- يحدّد `subsets` المجموعات الفرعية للخطوط البعيدة أو خطوط Fontsource التي يجب جلبها، وقيمته الافتراضية `['latin']`.
- يحدّد `display` قيمة `font-display`، وقيمته الافتراضية `swap`.
- يتحكم `preload` في أشكال الخطوط (variants) بصيغة WOFF2 التي يجب تحميلها مسبقًا. ويمكن أن تكون قيمة هذا الخيار `true` أو `false` أو مصفوفة (array) من محددات `{ weight, style }`.
- يحدّد `fallbacks` الخطوط الاحتياطية الإضافية التي يجب إلحاقها بمكدّس الخطوط المولّد.
- يحاول `optimizedFallbacks` توليد وجوه خطوط احتياطية معدّلة المقاييس باستخدام الـ package الاختياري `fontaine`، وقيمته الافتراضية `true`.

</div>

تتطلب الخطوط الاحتياطية المحسّنة الـ package `fontaine`، وهو غير مثبّت افتراضيًا. وإذا أردت أن يولّد Laravel وجوه خطوط احتياطية معدّلة المقاييس، فيجب أن تثبّت `fontaine` بوصفه dependency للتطوير:

```shell
npm install --save-dev fontaine
```

وإذا لم يكن `fontaine` مثبّتًا أو تعذّرت عليه قراءة ملف خط، فسيتخطى Laravel الخط الاحتياطي المحسّن لذلك الخط ويواصل استخدام أي خطوط مُعدّة عبر الخيار `fallbacks`.

تُحدَّد الخطوط المحلية من الخيار `src` أو `variants` الموصوف أعلاه، بدلًا من استخدام `weights` و`styles` و`subsets`.

<a name="working-with-blade-and-routes"></a>
## العمل مع Blade والـ routes

<a name="blade-processing-static-assets"></a>
### معالجة الأصول الثابتة باستخدام Vite

عند الإشارة إلى الأصول في ملفات JavaScript أو CSS، يعالجها Vite ويضيف أرقام الإصدارات إليها تلقائيًا. وإضافةً إلى ذلك، عند بناء تطبيقات تعتمد على Blade، يستطيع Vite أيضًا معالجة الأصول الثابتة (static) التي تشير إليها في الـ Blade templates فقط وإضافة أرقام الإصدارات إليها.

لكن لتحقيق ذلك، يجب أن تجعل Vite على علم بأصولك بتحديدها في الخيار `assets` الخاص بالـ plugin. هذا الخيار مخصص للملفات الثابتة التي تريد الإشارة إليها مباشرةً باستخدام `Vite::asset`. وإذا أردت أن يولّد Laravel CSS الخطوط وروابط التحميل المسبق، فاستخدم بدلًا من ذلك [الخيار `fonts`](#working-with-fonts).

فعلى سبيل المثال، إذا أردت معالجة جميع الصور المخزّنة في `resources/images` وجميع الخطوط المخزّنة في `resources/fonts` وإضافة أرقام الإصدارات إليها، فيجب أن تضيف ما يلي إلى إعدادات Vite:

```js
laravel({
    input: 'resources/js/app.js',
    assets: ['resources/images/**', 'resources/fonts/**'],
})
```

سيعالج Vite هذه الأصول الآن عند تشغيل `npm run build`. ويمكنك بعد ذلك الإشارة إلى هذه الأصول في الـ Blade templates باستخدام الدالة `Vite::asset`، التي تُرجع رابط URL للأصل المعطى متضمنًا رقم الإصدار:

```blade
<img src="{{ Vite::asset('resources/images/logo.png') }}">
```

> [!NOTE]
> قبل الإصدار 3 من Laravel Vite plugin، كان يجب استيراد الأصول الثابتة في نقطة دخول (entry point) تطبيقك باستخدام `import.meta.glob`. وقد أُضيف الخيار `assets` بسبب التغييرات في Vite 8.

<a name="blade-refreshing-on-save"></a>
### التحديث عند الحفظ

عندما يُبنى تطبيقك باستخدام الـ server-side rendering التقليدي مع Blade، يستطيع Vite تحسين سير عملك أثناء التطوير بتحديث المتصفح تلقائيًا عند إجراء تغييرات على ملفات الـ views في تطبيقك. وللبدء، يكفي أن تحدّد الخيار `refresh` بالقيمة `true`.

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            // ...
            refresh: true,
        }),
    ],
});
```

عندما تكون قيمة الخيار `refresh` هي `true`، فإن حفظ الملفات في المجلدات التالية سيجعل المتصفح يحدّث الصفحة كاملة أثناء تشغيل `npm run dev`:

- `app/Livewire/**`
- `app/View/Components/**`
- `lang/**`
- `resources/lang/**`
- `resources/views/**`
- `routes/**`

مراقبة المجلد `routes/**` مفيدة إذا كنت تستخدم [Ziggy](https://github.com/tighten/ziggy) لتوليد روابط الـ routes داخل الـ frontend الخاص بتطبيقك.

وإذا لم تناسب هذه المسارات الافتراضية احتياجاتك، فيمكنك تحديد قائمتك الخاصة من المسارات المراد مراقبتها:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            // ...
            refresh: ['resources/views/**'],
        }),
    ],
});
```

خلف الكواليس، يستخدم Laravel Vite plugin الـ package [vite-plugin-full-reload](https://github.com/ElMassimo/vite-plugin-full-reload)، الذي يوفّر بعض خيارات الإعداد المتقدمة لضبط سلوك هذه الميزة. وإذا احتجت إلى هذا المستوى من التخصيص، فيمكنك تقديم تعريف `config`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            // ...
            refresh: [{
                paths: ['path/to/watch/**'],
                config: { delay: 300 }
            }],
        }),
    ],
});
```

<a name="blade-aliases"></a>
### الأسماء المستعارة

من الشائع في تطبيقات JavaScript [إنشاء أسماء مستعارة (alias)](#aliases) للمجلدات التي يُشار إليها باستمرار. لكن يمكنك أيضًا إنشاء أسماء مستعارة لاستخدامها في Blade باستخدام الدالة `macro` في الصنف `Illuminate\Support\Facades\Vite`. وعادةً يجب تعريف الـ macros داخل الدالة `boot` في [الـ service provider](/docs/{{version}}/providers):

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Vite::macro('image', fn (string $asset) => $this->asset("resources/images/{$asset}"));
}
```

بعد تعريف الـ macro، يمكن استدعاؤه داخل الـ templates. فعلى سبيل المثال، يمكننا استخدام الـ macro `image` المعرّف أعلاه للإشارة إلى أصل موجود في `resources/images/logo.png`:

```blade
<img src="{{ Vite::image('logo.png') }}" alt="Laravel Logo">
```

<a name="asset-prefetching"></a>
## الجلب المسبق للأصول

عند بناء تطبيق صفحة واحدة (SPA) باستخدام ميزة تقسيم الشيفرة (code splitting) في Vite، تُجلب الأصول المطلوبة عند كل انتقال بين الصفحات. وقد يؤدي هذا السلوك إلى تأخر عمل render للواجهة. وإذا كانت هذه مشكلة في إطار العمل (framework) الخاص بالـ frontend الذي تستخدمه، فإن Laravel يتيح جلب أصول JavaScript وCSS الخاصة بتطبيقك مسبقًا بأسلوب eager عند التحميل الأول للصفحة.

يمكنك توجيه Laravel إلى الجلب المسبق لأصولك بأسلوب eager باستدعاء الدالة `Vite::prefetch` في الدالة `boot` داخل [الـ service provider](/docs/{{version}}/providers):

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
    }
}
```

في المثال أعلاه، ستُجلب الأصول مسبقًا بحد أقصى `3` تنزيلات في الوقت نفسه (concurrent) عند كل تحميل للصفحة. يمكنك تعديل درجة التزامن (concurrency) بما يناسب احتياجات تطبيقك، أو عدم تحديد حد للتزامن إذا كان على التطبيق تنزيل جميع الأصول دفعة واحدة:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Vite::prefetch();
}
```

افتراضيًا، يبدأ الجلب المسبق عند إطلاق [حدث (event) _load_ للصفحة](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event). وإذا أردت تخصيص وقت بدء الجلب المسبق، فيمكنك تحديد حدث يستمع إليه Vite:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Vite::prefetch(event: 'vite:prefetch');
}
```

بالنظر إلى الشيفرة أعلاه، سيبدأ الجلب المسبق الآن عندما تعمل dispatch للحدث `vite:prefetch` يدويًا على الكائن (object) `window`. فعلى سبيل المثال، يمكنك جعل الجلب المسبق يبدأ بعد ثلاث ثوانٍ من تحميل الصفحة:

```html
<script>
    addEventListener('load', () => setTimeout(() => {
        dispatchEvent(new Event('vite:prefetch'))
    }, 3000))
</script>
```

<a name="custom-base-urls"></a>
## روابط URL الأساسية المخصصة

إذا نُشرت أصولك المصرّفة (compiled) بواسطة Vite على نطاق منفصل عن تطبيقك، كأن يكون عبر شبكة توصيل المحتوى (CDN)، فيجب أن تحدّد متغير البيئة (environment variable) `ASSET_URL` في ملف `.env` الخاص بتطبيقك:

```env
ASSET_URL=https://cdn.example.com
```

بعد إعداد رابط URL الخاص بالأصول، ستُضاف القيمة المُعدّة بادئةً إلى جميع روابط URL المعاد كتابتها لأصولك:

```text
https://cdn.example.com/build/assets/app.9dce8d17.js
```

تذكّر أن [Vite لا يعيد كتابة روابط URL المطلقة](#url-processing)، لذلك لن تُضاف إليها هذه البادئة.

<a name="environment-variables"></a>
## متغيرات البيئة

يمكنك حقن متغيرات البيئة (environment variable) في شيفرة JavaScript بإضافة البادئة `VITE_` إليها في ملف `.env` الخاص بتطبيقك:

```env
VITE_SENTRY_DSN_PUBLIC=http://example.com
```

ويمكنك الوصول إلى متغيرات البيئة المحقونة عبر الكائن (object) `import.meta.env`:

```js
import.meta.env.VITE_SENTRY_DSN_PUBLIC
```

<a name="disabling-vite-in-tests"></a>
## تعطيل Vite في الاختبارات

يحاول تكامل Laravel مع Vite العثور على أصولك أثناء تشغيل اختباراتك، مما يتطلب منك إما تشغيل خادم (server) تطوير Vite أو بناء أصولك.

وإذا فضّلت عمل mock لـ Vite أثناء الاختبار، فيمكنك استدعاء الدالة `withoutVite`، وهي متاحة في أي اختبارات توسّع الصنف (class) `TestCase` في Laravel:

```php tab=Pest
test('without vite example', function () {
    $this->withoutVite();

    // ...
});
```

```php tab=PHPUnit
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_without_vite_example(): void
    {
        $this->withoutVite();

        // ...
    }
}
```

وإذا أردت تعطيل Vite في جميع الاختبارات، فيمكنك استدعاء الدالة `withoutVite` من الدالة `setUp` في الصنف الأساسي `TestCase` لديك:

```php
<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void// [tl! add:start]
    {
        parent::setUp();

        $this->withoutVite();
    }// [tl! add:end]
}
```

<a name="ssr"></a>
## الـ server-side rendering (SSR)

يجعل Laravel Vite plugin إعداد الـ server-side rendering مع Vite أمرًا سهلًا. وللبدء، أنشئ نقطة دخول (entry point) SSR في `resources/js/ssr.js` وحدّد نقطة الدخول بتمرير خيار إعداد إلى Laravel plugin:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.js',
            ssr: 'resources/js/ssr.js',
        }),
    ],
});
```

ولضمان ألا تنسى إعادة بناء نقطة دخول SSR، نوصي بتوسيع سكربت «build» في ملف `package.json` الخاص بتطبيقك لإنشاء بناء SSR:

```json
"scripts": {
     "dev": "vite",
     "build": "vite build" // [tl! remove]
     "build": "vite build && vite build --ssr" // [tl! add]
}
```

بعد ذلك، لبناء خادم (server) SSR وتشغيله، يمكنك تنفيذ الأوامر التالية:

```shell
npm run build
node bootstrap/ssr/ssr.js
```

وإذا كنت تستخدم [SSR مع Inertia](https://inertiajs.com/server-side-rendering)، فيمكنك بدلًا من ذلك استخدام أمر Artisan المسمى `inertia:start-ssr` لتشغيل خادم SSR:

```shell
php artisan inertia:start-ssr
```

> [!NOTE]
> تتضمن [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel مسبقًا الإعدادات الصحيحة لـ Laravel وInertia SSR وVite. وتوفّر الـ starter kits هذه أسرع طريقة للبدء مع Laravel وInertia SSR وVite.

<a name="script-and-style-attributes"></a>
## سمات وسوم السكربتات وأوراق الأنماط

<a name="content-security-policy-csp-nonce"></a>
### قيمة nonce لسياسة أمان المحتوى (CSP)

إذا أردت تضمين [السمة (attribute) nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) في وسوم السكربتات وأوراق الأنماط ضمن [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) (Content Security Policy) الخاصة بك، فيمكنك توليد قيمة nonce أو تحديدها باستخدام الدالة `useCspNonce` داخل [middleware](/docs/{{version}}/middleware) مخصص:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class AddContentSecurityPolicyHeaders
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        Vite::useCspNonce();

        return $next($request)->withHeaders([
            'Content-Security-Policy' => "script-src 'nonce-".Vite::cspNonce()."'",
        ]);
    }
}
```

بعد استدعاء الدالة `useCspNonce`، سيضمّن Laravel السمات `nonce` تلقائيًا في جميع وسوم السكربتات وأوراق الأنماط المولّدة.

وإذا احتجت إلى تحديد قيمة nonce في مكان آخر، بما في ذلك [الـ directive `@route` في Ziggy](https://github.com/tighten/ziggy#using-routes-with-a-content-security-policy) المضمّن في [الـ starter kits](/docs/{{version}}/starter-kits) في Laravel، فيمكنك استرجاعها باستخدام الدالة `cspNonce`:

```blade
@routes(nonce: Vite::cspNonce())
```

وإذا كانت لديك قيمة nonce جاهزة وتريد توجيه Laravel إلى استخدامها، فيمكنك تمريرها إلى الدالة `useCspNonce`:

```php
Vite::useCspNonce($nonce);
```

<a name="subresource-integrity-sri"></a>
### سلامة الموارد الفرعية (SRI)

إذا كان بيان (manifest) Vite يتضمن قيم hash `integrity` لأصولك، فسيضيف Laravel تلقائيًا السمة (attribute) `integrity` إلى أي وسوم سكربتات وأوراق أنماط يولّدها لفرض [سلامة الموارد الفرعية](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity) (Subresource Integrity). افتراضيًا لا يتضمن Vite الـ hash `integrity` في بيانه، لكن يمكنك تفعيله بتثبيت الـ NPM plugin المسمى [vite-plugin-manifest-sri](https://www.npmjs.com/package/vite-plugin-manifest-sri):

```shell
npm install --save-dev vite-plugin-manifest-sri
```

يمكنك بعد ذلك تفعيل هذا الـ plugin في ملف `vite.config.js`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import manifestSRI from 'vite-plugin-manifest-sri';// [tl! add]

export default defineConfig({
    plugins: [
        laravel({
            // ...
        }),
        manifestSRI(),// [tl! add]
    ],
});
```

وإذا لزم الأمر، يمكنك أيضًا تخصيص مفتاح البيان الذي يمكن العثور فيه على الـ hash الخاص بـ integrity:

```php
use Illuminate\Support\Facades\Vite;

Vite::useIntegrityKey('custom-integrity-key');
```

وإذا أردت تعطيل هذا الاكتشاف التلقائي كليًا، فيمكنك تمرير `false` إلى الدالة `useIntegrityKey`:

```php
Vite::useIntegrityKey(false);
```

<a name="arbitrary-attributes"></a>
### سمات إضافية

إذا احتجت إلى تضمين سمات (attribute) إضافية في وسوم السكربتات وأوراق الأنماط، مثل السمة [data-turbo-track](https://turbo.hotwired.dev/handbook/drive#reloading-when-assets-change)، فيمكنك تحديدها عبر الدالتين `useScriptTagAttributes` و`useStyleTagAttributes`. وعادةً يجب استدعاء هاتين الدالتين من [الـ service provider](/docs/{{version}}/providers):

```php
use Illuminate\Support\Facades\Vite;

Vite::useScriptTagAttributes([
    'data-turbo-track' => 'reload', // Specify a value for the attribute...
    'async' => true, // Specify an attribute without a value...
    'integrity' => false, // Exclude an attribute that would otherwise be included...
]);

Vite::useStyleTagAttributes([
    'data-turbo-track' => 'reload',
]);
```

وإذا احتجت إلى إضافة السمات بشروط، فيمكنك تمرير callback يتلقى مسار مصدر الأصل ورابط URL الخاص به والـ chunk الخاص به في البيان (manifest) والبيان كاملًا:

```php
use Illuminate\Support\Facades\Vite;

Vite::useScriptTagAttributes(fn (string $src, string $url, array|null $chunk, array|null $manifest) => [
    'data-turbo-track' => $src === 'resources/js/app.js' ? 'reload' : false,
]);

Vite::useStyleTagAttributes(fn (string $src, string $url, array|null $chunk, array|null $manifest) => [
    'data-turbo-track' => $chunk && $chunk['isEntry'] ? 'reload' : false,
]);
```

> [!WARNING]
> ستكون قيمتا الوسيطين (argument) `$chunk` و`$manifest` هما `null` أثناء تشغيل خادم (server) تطوير Vite.

<a name="advanced-customization"></a>
## التخصيص المتقدم

دون إعداد مسبق، يستخدم Laravel Vite plugin اصطلاحات معقولة يُفترض أن تناسب غالبية التطبيقات؛ ومع ذلك، قد تحتاج أحيانًا إلى تخصيص سلوك Vite. ولتفعيل خيارات تخصيص إضافية، نوفّر الدوال والخيارات التالية التي يمكن استخدامها بدلًا من الـ Blade directive المسمى `@vite`:

```blade
<!doctype html>
<head>
    {{-- ... --}}

    {{
        Vite::useHotFile(storage_path('vite.hot')) // Customize the "hot" file...
            ->useBuildDirectory('bundle') // Customize the build directory...
            ->useManifestFilename('assets.json') // Customize the manifest filename...
            ->withEntryPoints(['resources/js/app.js']) // Specify the entry points...
            ->createAssetPathsUsing(function (string $path, ?bool $secure) { // Customize the backend path generation for built assets...
                return "https://cdn.example.com/{$path}";
            })
    }}
</head>
```

بعد ذلك، يجب أن تحدّد الإعدادات نفسها داخل ملف `vite.config.js`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            hotFile: 'storage/vite.hot', // Customize the "hot" file...
            buildDirectory: 'bundle', // Customize the build directory...
            input: ['resources/js/app.js'], // Specify the entry points...
        }),
    ],
    build: {
      manifest: 'assets.json', // Customize the manifest filename...
    },
});
```

<a name="cors"></a>
### مشاركة الموارد عبر الأصول المختلفة (CORS) لخادم التطوير

إذا واجهت مشكلات في مشاركة الموارد عبر الأصول المختلفة (Cross-Origin Resource Sharing، أو CORS) في المتصفح أثناء جلب الأصول من خادم (server) تطوير Vite، فقد تحتاج إلى منح أصلك المخصص (origin) حق الوصول إلى خادم التطوير. يسمح Vite مع Laravel plugin بالأصول التالية دون أي إعداد إضافي:

- `::1`
- `127.0.0.1`
- `localhost`
- `*.test`
- `*.localhost`
- `APP_URL` في ملف `.env` الخاص بالمشروع

وأسهل طريقة للسماح بأصل مخصص لمشروعك هي التأكد من أن متغير البيئة (environment variable) `APP_URL` في تطبيقك يطابق الأصل الذي تزوره في متصفحك. فعلى سبيل المثال، إذا كنت تزور `https://my-app.laravel`، فيجب أن تحدّث ملف `.env` ليطابقه:

```env
APP_URL=https://my-app.laravel
```

وإذا احتجت إلى تحكم أدق في الأصول، مثل دعم أصول متعددة، فيجب أن تستخدم [إعدادات CORS المدمجة الشاملة والمرنة لخادم Vite](https://vite.dev/config/server-options.html#server-cors). فعلى سبيل المثال، يمكنك تحديد أصول متعددة في خيار الإعداد `server.cors.origin` في ملف `vite.config.js` الخاص بالمشروع:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.js',
            refresh: true,
        }),
    ],
    server: {  // [tl! add]
        cors: {  // [tl! add]
            origin: [  // [tl! add]
                'https://backend.laravel',  // [tl! add]
                'http://admin.laravel:8566',  // [tl! add]
            ],  // [tl! add]
        },  // [tl! add]
    },  // [tl! add]
});
```

ويمكنك أيضًا تضمين تعبيرات نمطية (regular expression)، وهو أمر مفيد إذا أردت السماح بجميع الأصول لنطاق معيّن من المستوى الأعلى، مثل `*.laravel`:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.js',
            refresh: true,
        }),
    ],
    server: {  // [tl! add]
        cors: {  // [tl! add]
            origin: [ // [tl! add]
                // Supports: SCHEME://DOMAIN.laravel[:PORT] [tl! add]
                /^https?:\/\/.*\.laravel(:\d+)?$/, //[tl! add]
            ], // [tl! add]
        }, // [tl! add]
    }, // [tl! add]
});
```

<a name="correcting-dev-server-urls"></a>
### تصحيح روابط URL لخادم التطوير

تفترض بعض الـ plugins في منظومة Vite أن روابط URL التي تبدأ بشرطة مائلة ستشير دائمًا إلى خادم (server) تطوير Vite. لكن ذلك لا ينطبق هنا بسبب طبيعة التكامل مع Laravel.

فعلى سبيل المثال، يُخرج الـ plugin `vite-imagetools` روابط URL كالتالية أثناء خدمة Vite لأصولك:

```html
<img src="/@imagetools/f0b2f404b13f052c604e632f2fb60381bf61a520">
```

يتوقع الـ plugin `vite-imagetools` أن يعترض Vite رابط URL الناتج، وأن يتمكن الـ plugin بعد ذلك من معالجة جميع روابط URL التي تبدأ بـ`/@imagetools`. وإذا كنت تستخدم plugins تتوقع هذا السلوك، فستحتاج إلى تصحيح روابط URL يدويًا. يمكنك فعل ذلك في ملف `vite.config.js` باستخدام الخيار `transformOnServe`.

في هذا المثال بالتحديد، سنضيف رابط URL الخاص بخادم التطوير في بداية كل ورود للنص `/@imagetools` داخل الشيفرة المولّدة:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { imagetools } from 'vite-imagetools';

export default defineConfig({
    plugins: [
        laravel({
            // ...
            transformOnServe: (code, devServerUrl) => code.replaceAll('/@imagetools', devServerUrl+'/@imagetools'),
        }),
        imagetools(),
    ],
});
```

الآن، أثناء خدمة Vite للأصول، سيُخرج روابط URL تشير إلى خادم تطوير Vite:

```html
- <img src="/@imagetools/f0b2f404b13f052c604e632f2fb60381bf61a520"><!-- [tl! remove] -->
+ <img src="http://[::1]:5173/@imagetools/f0b2f404b13f052c604e632f2fb60381bf61a520"><!-- [tl! add] -->
```
