# الـ broadcasting

- [مقدمة](#introduction)
- [بداية سريعة](#quickstart)
- [التثبيت في جهة الخادم](#server-side-installation)
    - [Reverb](#reverb)
    - [Pusher Channels](#pusher-channels)
    - [Ably](#ably)
    - [Mercure](#mercure)
- [التثبيت في جهة العميل](#client-side-installation)
    - [Reverb](#client-reverb)
    - [Pusher Channels](#client-pusher-channels)
    - [Ably](#client-ably)
    - [Mercure](#client-mercure)
- [نظرة عامة على المفاهيم](#concept-overview)
    - [استخدام تطبيق تجريبي](#using-example-application)
- [تعريف أحداث الـ broadcast](#defining-broadcast-events)
    - [اسم الـ broadcast](#broadcast-name)
    - [بيانات الـ broadcast](#broadcast-data)
    - [الـ queue الخاص بالـ broadcast](#broadcast-queue)
    - [شروط الـ broadcast](#broadcast-conditions)
    - [الـ broadcasting والـ transactions في قاعدة البيانات](#broadcasting-and-database-transactions)
- [تفويض الـ channels](#authorizing-channels)
    - [تعريف الـ callbacks الخاصة بالتفويض](#defining-authorization-callbacks)
    - [تعريف أصناف الـ channels](#defining-channel-classes)
- [الـ broadcasting للأحداث](#broadcasting-events)
    - [الـ broadcast إلى الآخرين فقط](#only-to-others)
    - [تخصيص الاتصال](#customizing-the-connection)
    - [الأحداث المجهولة](#anonymous-events)
    - [إنقاذ عمليات الـ broadcast](#rescuing-broadcasts)
- [استقبال عمليات الـ broadcast](#receiving-broadcasts)
    - [الاستماع إلى الأحداث](#listening-for-events)
    - [مغادرة channel](#leaving-a-channel)
    - [مساحات الأسماء](#namespaces)
    - [استخدام React أو Vue أو Svelte](#using-react-or-vue)
- [الـ presence channels](#presence-channels)
    - [تفويض الـ presence channels](#authorizing-presence-channels)
    - [الانضمام إلى الـ presence channels](#joining-presence-channels)
    - [الـ broadcast إلى الـ presence channels](#broadcasting-to-presence-channels)
- [الـ private channels المشفّرة](#encrypted-private-channels)
- [الـ broadcasting للـ models](#model-broadcasting)
    - [اصطلاحات الـ model broadcasting](#model-broadcasting-conventions)
    - [الاستماع إلى عمليات الـ broadcast للـ models](#listening-for-model-broadcasts)
- [أحداث العميل](#client-events)
- [الإشعارات](#notifications)

<a name="introduction"></a>
## مقدمة

في كثير من تطبيقات الويب الحديثة، تُستخدم WebSockets لبناء واجهات مستخدم فورية تتحدّث مباشرة. فعندما تتغير بيانات على الخادم (server)، تُرسل عادةً رسالة عبر اتصال WebSocket ليعالجها العميل (client). وتوفّر WebSockets بديلًا أكثر كفاءة من الاستطلاع المتكرر (polling) لخادم تطبيقك لمعرفة تغيّرات البيانات التي ينبغي أن تظهر في واجهة المستخدم.

على سبيل المثال، تخيّل أن تطبيقك قادر على تصدير بيانات المستخدم إلى ملف CSV وإرساله إليه بالبريد الإلكتروني. لكن إنشاء ملف CSV هذا يستغرق عدة دقائق، فتقرر إنشاءه وإرساله بالبريد داخل [الـ job في الـ queue](/docs/{{version}}/queues). وعند إنشاء الملف وإرساله إلى المستخدم، يمكننا استخدام الـ broadcasting للأحداث (event) لعمل dispatch للحدث `App\Events\UserDataExported` الذي تستقبله شيفرة JavaScript في تطبيقنا. وبمجرد استقباله، يمكننا عرض رسالة للمستخدم تخبره بأن ملف CSV قد أُرسل إلى بريده دون أن يحتاج إلى تحديث الصفحة.

ولمساعدتك على بناء هذا النوع من الميزات، يسهّل Laravel عمل «broadcast» لـ[أحداث](/docs/{{version}}/events) Laravel في جهة الخادم عبر اتصال WebSocket. ويتيح لك الـ broadcasting لأحداث Laravel مشاركة أسماء الأحداث والبيانات نفسها بين تطبيق Laravel في جهة الخادم وتطبيق JavaScript في جهة العميل.

المفاهيم الأساسية للـ broadcasting بسيطة: يتصل العملاء بـ channels مسمّاة في الـ frontend، بينما يعمل تطبيق Laravel broadcast للأحداث على هذه الـ channels في الـ backend. ويمكن أن تحتوي هذه الأحداث على أي بيانات إضافية تريد إتاحتها للـ frontend.

<a name="supported-drivers"></a>
#### الـ drivers المدعومة

افتراضيًا، يتضمن Laravel أربعة drivers للـ broadcasting في جهة الخادم (server) لتختار منها: [Laravel Reverb](https://reverb.laravel.com) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks).

> [!NOTE]
> قبل التعمق في الـ broadcasting للأحداث (event)، تأكد من أنك قرأت توثيق Laravel حول [الأحداث والـ listeners](/docs/{{version}}/events).

<a name="quickstart"></a>
## بداية سريعة

افتراضيًا، لا يكون الـ broadcasting مفعّلًا في تطبيقات Laravel الجديدة. ويمكنك تفعيله باستخدام أمر Artisan `install:broadcasting`:

```shell
php artisan install:broadcasting
```

سيسألك الأمر `install:broadcasting` عن خدمة الـ broadcasting للأحداث (event) التي تريد استخدامها. كما سينشئ ملف الإعدادات `config/broadcasting.php` والملف `routes/channels.php` الذي يمكنك فيه تسجيل الـ routes الخاصة بتفويض (authorization) الـ broadcast والـ callbacks الخاصة بتطبيقك.

يدعم Laravel عدة drivers للـ broadcasting دون إعداد مسبق: [Laravel Reverb](/docs/{{version}}/reverb) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks)، إضافةً إلى الـ driver `log` للتطوير المحلي وتصحيح الأخطاء. كما يتضمن الـ driver `null` الذي يتيح لك تعطيل الـ broadcasting أثناء الاختبار. ويوجد مثال للإعدادات لكل من هذه الـ drivers في ملف الإعدادات `config/broadcasting.php`.

تُخزَّن جميع إعدادات الـ broadcasting للأحداث في تطبيقك داخل ملف الإعدادات `config/broadcasting.php`. لا تقلق إن لم يكن هذا الملف موجودًا في تطبيقك؛ فسيُنشأ عند تشغيل أمر Artisan `install:broadcasting`.

<a name="quickstart-next-steps"></a>
#### الخطوات التالية

بعد تفعيل الـ broadcasting للأحداث (event)، تكون مستعدًا للتعرف أكثر على [تعريف أحداث الـ broadcast](#defining-broadcast-events) و[الاستماع إلى الأحداث](#listening-for-events). وإذا كنت تستخدم [الـ starter kits](/docs/{{version}}/starter-kits) الخاصة بـ Laravel مع React أو Vue أو Svelte، فيمكنك الاستماع إلى الأحداث باستخدام [الـ hook useEcho](#using-react-or-vue) من Echo.

> [!NOTE]
> قبل عمل broadcast لأي حدث، يجب أن تهيّئ [الـ queue worker](/docs/{{version}}/queues) وتشغّله. فالـ broadcasting للأحداث كله يتم عبر الـ jobs في الـ queue حتى لا يتأثر زمن استجابة (response) تطبيقك تأثرًا كبيرًا بعمل broadcast للأحداث. ويُستثنى من ذلك الـ driver الخاص بـ Mercure، إذ [يعمل broadcast للأحداث بشكل متزامن (synchronous)](#mercure-synchronous-broadcasting) افتراضيًا.

<a name="server-side-installation"></a>
## التثبيت في جهة الخادم

للبدء في استخدام الـ broadcasting للأحداث (event) في Laravel، علينا ضبط بعض الإعدادات داخل تطبيق Laravel وتثبيت بعض الـ packages.

يُنجَز الـ broadcasting للأحداث عبر driver في جهة الخادم (server) يعمل broadcast لأحداث Laravel بحيث يستقبلها Laravel Echo (مكتبة JavaScript) داخل متصفح العميل (client). لا تقلق، سنشرح كل جزء من عملية التثبيت خطوة بخطوة.

<a name="reverb"></a>
### Reverb

لتفعيل ميزات الـ broadcasting في Laravel بسرعة عند استخدام Reverb كـ broadcaster للأحداث (event)، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--reverb`. سيثبّت هذا الأمر الـ packages التي يحتاجها Reverb من Composer وNPM، ويحدّث ملف `.env` في تطبيقك بالمتغيرات (variable) المناسبة:

```shell
php artisan install:broadcasting --reverb
```

<a name="reverb-manual-installation"></a>
#### التثبيت اليدوي

عند تشغيل الأمر `install:broadcasting` ستُسأل عما إذا كنت تريد تثبيت [Laravel Reverb](/docs/{{version}}/reverb). ويمكنك بالطبع تثبيت Reverb يدويًا باستخدام الـ Composer package manager:

```shell
composer require laravel/reverb
```

بعد تثبيت الـ package، يمكنك تشغيل أمر التثبيت الخاص بـ Reverb لنشر ملف الإعدادات، وإضافة متغيرات البيئة (environment variable) التي يحتاجها Reverb، وتفعيل الـ broadcasting للأحداث (event) في تطبيقك:

```shell
php artisan reverb:install
```

يمكنك الاطلاع على تعليمات تثبيت Reverb واستخدامه بالتفصيل في [توثيق Reverb](/docs/{{version}}/reverb).

<a name="pusher-channels"></a>
### Pusher Channels

لتفعيل ميزات الـ broadcasting في Laravel بسرعة عند استخدام Pusher كـ broadcaster للأحداث (event)، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--pusher`. سيطلب منك هذا الأمر بيانات اعتماد Pusher، ويثبّت الـ SDKs الخاصة بـ Pusher للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات (variable) المناسبة:

```shell
php artisan install:broadcasting --pusher
```

<a name="pusher-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Pusher يدويًا، ثبّت Pusher Channels PHP SDK باستخدام الـ Composer package manager:

```shell
composer require pusher/pusher-php-server
```

بعد ذلك، اضبط بيانات اعتماد Pusher Channels في ملف الإعدادات `config/broadcasting.php`. يتضمن هذا الملف مثالًا جاهزًا لإعدادات Pusher Channels يتيح لك تحديد المفتاح والسر ومعرّف التطبيق بسرعة. وعادةً يجب أن تضبط بيانات اعتماد Pusher Channels في ملف `.env` الخاص بتطبيقك:

```ini
PUSHER_APP_ID="your-pusher-app-id"
PUSHER_APP_KEY="your-pusher-key"
PUSHER_APP_SECRET="your-pusher-secret"
PUSHER_HOST=
PUSHER_PORT=443
PUSHER_SCHEME="https"
PUSHER_APP_CLUSTER="mt1"
```

كما يتيح لك إعداد `pusher` في ملف `config/broadcasting.php` تحديد خيارات `options` إضافية تدعمها Channels، مثل العنقود (cluster).

ثم اضبط متغير البيئة `BROADCAST_CONNECTION` على القيمة `pusher` في ملف `.env` الخاص بتطبيقك:

```ini
BROADCAST_CONNECTION=pusher
```

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل أحداث (event) الـ broadcast في جهة العميل (client).

<a name="pusher-manual-installation-encrypted-private-channels"></a>
#### الـ private channels المشفّرة

إذا كنت تنوي استخدام [الـ private channels المشفّرة من طرف إلى طرف](#encrypted-private-channels)، فأضف الخيار `encryption_master_key_base64` الذي يحتوي على مفتاح بطول 32 بايت مرمّز بصيغة base64 إلى مصفوفة `options` في اتصال `pusher`:

```php
'options' => [
    // ...
    'encryption_master_key_base64' => env('PUSHER_ENCRYPTION_MASTER_KEY'),
],
```

يمكنك توليد مفتاح مناسب باستخدام الأمر `openssl`:

```shell
openssl rand -base64 32
```

<a name="ably"></a>
### Ably

> [!NOTE]
> يشرح التوثيق أدناه كيفية استخدام Ably في وضع «التوافق مع Pusher». لكن فريق Ably يوصي بـ broadcaster وعميل (client) Echo يتولى الفريق صيانتهما ويستفيدان من الإمكانات الفريدة التي توفرها Ably. لمزيد من المعلومات حول استخدام الـ drivers التي تصونها Ably، يرجى [مراجعة توثيق الـ broadcaster الخاص بـ Laravel من Ably](https://github.com/ably/laravel-broadcaster).

لتفعيل ميزات الـ broadcasting في Laravel بسرعة عند استخدام [Ably](https://ably.com) كـ broadcaster للأحداث (event)، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--ably`. سيطلب منك هذا الأمر بيانات اعتماد Ably، ويثبّت الـ SDKs الخاصة بـ Ably للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات (variable) المناسبة:

```shell
php artisan install:broadcasting --ably
```

**قبل المتابعة، يجب أن تفعّل دعم بروتوكول Pusher في إعدادات تطبيقك على Ably. ويمكنك تفعيل هذه الميزة من قسم «Protocol Adapter Settings» في لوحة إعدادات تطبيق Ably.**

<a name="ably-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Ably يدويًا، ثبّت Ably PHP SDK باستخدام الـ Composer package manager:

```shell
composer require ably/pubsub-server
```

> [!NOTE]
> يحل الـ package `ably/pubsub-server` محل الـ package `ably/ably-php`. فإذا كان تطبيقك يستخدم حاليًا `ably/ably-php`، فعليك استبداله بـ`ably/pubsub-server`. وإذا كانت إعدادات Ably لديك تتضمن الخيار `environment` أو الخيار `restHost`، فعليك استبداله بالخيار `endpoint`، لأن `ably/pubsub-server` يتجاهل هذين الخيارين. لمزيد من المعلومات، راجع [دليل الترقية](https://github.com/ably/ably-pubsub-php/blob/main/UPDATING.md) الخاص بـ Ably.

بعد ذلك، اضبط بيانات اعتماد Ably في ملف الإعدادات `config/broadcasting.php`. يتضمن هذا الملف مثالًا جاهزًا لإعدادات Ably يتيح لك تحديد المفتاح بسرعة. وعادةً يجب ضبط هذه القيمة عبر [متغير البيئة](/docs/{{version}}/configuration#environment-configuration) `ABLY_KEY`:

```ini
ABLY_KEY=your-ably-key
```

ثم اضبط متغير البيئة `BROADCAST_CONNECTION` على القيمة `ably` في ملف `.env` الخاص بتطبيقك:

```ini
BROADCAST_CONNECTION=ably
```

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل أحداث (event) الـ broadcast في جهة العميل (client).

<a name="mercure"></a>
### Mercure

لتفعيل ميزات الـ broadcasting في Laravel بسرعة عند استخدام Mercure كـ broadcaster للأحداث (event)، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--mercure`. سيطلب منك هذا الأمر بيانات اعتماد Mercure، ويثبّت الـ SDKs الخاصة بـ Mercure للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات (variable) المناسبة:

```shell
php artisan install:broadcasting --mercure
```

<a name="mercure-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Mercure يدويًا، ثبّت الـ Symfony Mercure component ومكتبة JWT:

```shell
composer require symfony/mercure:^0.8 web-token/jwt-library:^4.1
```

بعد ذلك، اضبط اتصال Mercure في ملف `.env` الخاص بتطبيقك:

```ini
BROADCAST_CONNECTION=mercure

MERCURE_URL=https://mercure.example.com/.well-known/mercure
MERCURE_PUBLIC_URL=https://mercure.example.com/.well-known/mercure
MERCURE_JWT_SECRET=<your-mercure-jwt-secret>
```

القيمة `MERCURE_URL` هي الـ URL الذي يستخدمه Laravel لنشر التحديثات، أما `MERCURE_PUBLIC_URL` فهي الـ URL الذي يستخدمه العملاء (client) في المتصفح لعمل subscribe. ويجب أن يُضبط الـ Mercure hub بسر JWT نفسه.

لاستخدام [الـ private channels المشفّرة من طرف إلى طرف](#encrypted-private-channels)، اضبط متغير البيئة `MERCURE_ENCRYPTION_KEY` بمفتاح بطول 32 بايت:

```ini
MERCURE_ENCRYPTION_KEY=<your-32-byte-encryption-key>
```

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل أحداث (event) الـ broadcast في جهة العميل.

<a name="mercure-frankenphp"></a>
#### الـ hub المدمج في FrankenPHP

يتضمن [FrankenPHP](https://frankenphp.dev) الـ Mercure hub مدمجًا. وعندما يُقدَّم تطبيقك عبر FrankenPHP، يمكنك ترك متغيري البيئة `MERCURE_URL` و`MERCURE_PUBLIC_URL` فارغين. عندها ينشر Laravel التحديثات مباشرةً إلى الـ hub دون أي طلب (request) HTTP، وتعمل المتصفحات subscribe في المسار `/.well-known/mercure` على نطاق تطبيقك. وعند استخدام [Laravel Octane](/docs/{{version}}/octane)، يُضبط الـ hub المدمج تلقائيًا.

النشر المباشر إلى الـ hub المدمج ممكن فقط من الطلبات التي يقدّمها FrankenPHP. ولعمل broadcast للأحداث (event) من عمليات أخرى، مثل أوامر Artisan أو الـ queue workers، اضبط الـ URL الخاص بالـ hub:

```ini
MERCURE_URL="${APP_URL}/.well-known/mercure"
```

<a name="mercure-synchronous-broadcasting"></a>
#### الـ broadcasting المتزامن

على عكس الـ drivers الأخرى، يعمل الـ driver الخاص بـ Mercure broadcast للأحداث (event) فورًا بدلًا من وضعها في الـ queue، ولذلك لا يحتاج إلى queue worker. ونشر التحديث سريع، لأن الـ hub يعمل dispatch له إلى الـ subscribers بشكل غير متزامن (asynchronous). ولعمل broadcast للأحداث عبر [الـ queue](#broadcast-queue) بدلًا من ذلك، اضبط متغير البيئة `MERCURE_ASYNC` على `true`:

```ini
MERCURE_ASYNC=true
```

وبما أن الـ queue workers تنشر التحديثات عبر HTTP، فإن `MERCURE_ASYNC` يتطلب متغير البيئة `MERCURE_URL`. وعند استخدام الـ hub المدمج في FrankenPHP، اضبطه على الـ URL الخاص بالـ hub، [كما هو موضح أعلاه](#mercure-frankenphp).

<a name="client-side-installation"></a>
## التثبيت في جهة العميل

<a name="client-reverb"></a>
### Reverb

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل عمل subscribe في الـ channels والاستماع إلى أحداث (event) الـ broadcast الصادرة عن الـ broadcasting driver في جهة الخادم (server) أمرًا سهلًا.

عند تثبيت Laravel Reverb عبر أمر Artisan `install:broadcasting`، يُضاف الـ scaffolding والإعدادات الخاصة بـ Reverb وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="reverb-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الـ frontend الخاص بتطبيقك، ثبّت أولًا الـ package `pusher-js` لأن Reverb يستخدم بروتوكول Pusher في الـ WebSocket subscriptions والـ channels والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة (instance) Echo جديدة في شيفرة JavaScript الخاصة بتطبيقك. ومن الأماكن المناسبة لذلك أسفل ملف `resources/js/app.js` المضمّن مع إطار عمل (framework) Laravel:

```js tab=JavaScript
import Echo from 'laravel-echo';

import Pusher from 'pusher-js';
window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
    wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    enabledTransports: ['ws', 'wss'],
});
```

```js tab=React
import { configureEcho } from "@laravel/echo-react";

configureEcho({
    broadcaster: "reverb",
    // key: import.meta.env.VITE_REVERB_APP_KEY,
    // wsHost: import.meta.env.VITE_REVERB_HOST,
    // wsPort: import.meta.env.VITE_REVERB_PORT,
    // wssPort: import.meta.env.VITE_REVERB_PORT,
    // forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    // enabledTransports: ['ws', 'wss'],
});
```

```js tab=Vue
import { configureEcho } from "@laravel/echo-vue";

configureEcho({
    broadcaster: "reverb",
    // key: import.meta.env.VITE_REVERB_APP_KEY,
    // wsHost: import.meta.env.VITE_REVERB_HOST,
    // wsPort: import.meta.env.VITE_REVERB_PORT,
    // wssPort: import.meta.env.VITE_REVERB_PORT,
    // forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    // enabledTransports: ['ws', 'wss'],
});
```

```js tab=Svelte
import { configureEcho } from "@laravel/echo-svelte";

configureEcho({
    broadcaster: "reverb",
    // key: import.meta.env.VITE_REVERB_APP_KEY,
    // wsHost: import.meta.env.VITE_REVERB_HOST,
    // wsPort: import.meta.env.VITE_REVERB_PORT,
    // wssPort: import.meta.env.VITE_REVERB_PORT,
    // forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    // enabledTransports: ['ws', 'wss'],
});
```

بعد ذلك، يجب أن تصرّف (compile) الـ assets الخاصة بتطبيقك:

```shell
npm run build
```

> [!WARNING]
> يتطلب الـ broadcaster `reverb` في Laravel Echo الإصدار laravel-echo v1.16.0 أو أحدث.

<a name="client-pusher-channels"></a>
### Pusher Channels

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل عمل subscribe في الـ channels والاستماع إلى أحداث (event) الـ broadcast الصادرة عن الـ broadcasting driver في جهة الخادم (server) أمرًا سهلًا.

عند تثبيت دعم الـ broadcasting عبر أمر Artisan `install:broadcasting --pusher`، يُضاف الـ scaffolding والإعدادات الخاصة بـ Pusher وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="pusher-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الـ frontend الخاص بتطبيقك، ثبّت أولًا الـ packages `laravel-echo` و`pusher-js` التي تستخدم بروتوكول Pusher في الـ WebSocket subscriptions والـ channels والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة (instance) Echo جديدة في ملف `resources/js/app.js` الخاص بتطبيقك:

```js tab=JavaScript
import Echo from 'laravel-echo';

import Pusher from 'pusher-js';
window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    forceTLS: true
});
```

```js tab=React
import { configureEcho } from "@laravel/echo-react";

configureEcho({
    broadcaster: "pusher",
    // key: import.meta.env.VITE_PUSHER_APP_KEY,
    // cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    // forceTLS: true,
    // wsHost: import.meta.env.VITE_PUSHER_HOST,
    // wsPort: import.meta.env.VITE_PUSHER_PORT,
    // wssPort: import.meta.env.VITE_PUSHER_PORT,
    // enabledTransports: ["ws", "wss"],
});
```

```js tab=Vue
import { configureEcho } from "@laravel/echo-vue";

configureEcho({
    broadcaster: "pusher",
    // key: import.meta.env.VITE_PUSHER_APP_KEY,
    // cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    // forceTLS: true,
    // wsHost: import.meta.env.VITE_PUSHER_HOST,
    // wsPort: import.meta.env.VITE_PUSHER_PORT,
    // wssPort: import.meta.env.VITE_PUSHER_PORT,
    // enabledTransports: ["ws", "wss"],
});
```

```js tab=Svelte
import { configureEcho } from "@laravel/echo-svelte";

configureEcho({
    broadcaster: "pusher",
    // key: import.meta.env.VITE_PUSHER_APP_KEY,
    // cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    // forceTLS: true,
    // wsHost: import.meta.env.VITE_PUSHER_HOST,
    // wsPort: import.meta.env.VITE_PUSHER_PORT,
    // wssPort: import.meta.env.VITE_PUSHER_PORT,
    // enabledTransports: ["ws", "wss"],
});
```

بعد ذلك، يجب أن تحدد القيم المناسبة لمتغيرات بيئة (environment variable) Pusher في ملف `.env` الخاص بتطبيقك. وإذا لم تكن هذه المتغيرات موجودة في ملف `.env`، فأضفها:

```ini
PUSHER_APP_ID="your-pusher-app-id"
PUSHER_APP_KEY="your-pusher-key"
PUSHER_APP_SECRET="your-pusher-secret"
PUSHER_HOST=
PUSHER_PORT=443
PUSHER_SCHEME="https"
PUSHER_APP_CLUSTER="mt1"

VITE_APP_NAME="${APP_NAME}"
VITE_PUSHER_APP_KEY="${PUSHER_APP_KEY}"
VITE_PUSHER_HOST="${PUSHER_HOST}"
VITE_PUSHER_PORT="${PUSHER_PORT}"
VITE_PUSHER_SCHEME="${PUSHER_SCHEME}"
VITE_PUSHER_APP_CLUSTER="${PUSHER_APP_CLUSTER}"
```

بعد أن تعدّل إعدادات Echo بما يناسب تطبيقك، يمكنك تصريف (compile) الـ assets الخاصة بتطبيقك:

```shell
npm run build
```

> [!NOTE]
> لمعرفة المزيد عن تصريف الـ JavaScript assets الخاصة بتطبيقك، راجع التوثيق الخاص بـ[Vite](/docs/{{version}}/vite).

<a name="using-an-existing-client-instance"></a>
#### استخدام نسخة عميل موجودة

إذا كانت لديك نسخة (instance) جاهزة ومهيّأة مسبقًا من عميل (client) Pusher Channels وتريد أن يستخدمها Echo، فيمكنك تمريرها إلى Echo عبر خيار الإعداد `client`:

```js
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

const options = {
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY
}

window.Echo = new Echo({
    ...options,
    client: new Pusher(options.key, options)
});
```

<a name="client-ably"></a>
### Ably

> [!NOTE]
> يشرح التوثيق أدناه كيفية استخدام Ably في وضع «التوافق مع Pusher». لكن فريق Ably يوصي بـ broadcaster وعميل (client) Echo يتولى الفريق صيانتهما ويستفيدان من الإمكانات الفريدة التي توفرها Ably. لمزيد من المعلومات حول استخدام الـ drivers التي تصونها Ably، يرجى [مراجعة توثيق الـ broadcaster الخاص بـ Laravel من Ably](https://github.com/ably/laravel-broadcaster).

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل عمل subscribe في الـ channels والاستماع إلى أحداث (event) الـ broadcast الصادرة عن الـ broadcasting driver في جهة الخادم (server) أمرًا سهلًا.

عند تثبيت دعم الـ broadcasting عبر أمر Artisan `install:broadcasting --ably`، يُضاف الـ scaffolding والإعدادات الخاصة بـ Ably وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="ably-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الـ frontend الخاص بتطبيقك، ثبّت أولًا الـ packages `laravel-echo` و`pusher-js` التي تستخدم بروتوكول Pusher في الـ WebSocket subscriptions والـ channels والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

**قبل المتابعة، يجب أن تفعّل دعم بروتوكول Pusher في إعدادات تطبيقك على Ably. ويمكنك تفعيل هذه الميزة من قسم «Protocol Adapter Settings» في لوحة إعدادات تطبيق Ably.**

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة (instance) Echo جديدة في ملف `resources/js/app.js` الخاص بتطبيقك:

```js tab=JavaScript
import Echo from 'laravel-echo';

import Pusher from 'pusher-js';
window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_ABLY_PUBLIC_KEY,
    wsHost: 'realtime-pusher.ably.io',
    wsPort: 443,
    disableStats: true,
    encrypted: true,
});
```

```js tab=React
import { configureEcho } from "@laravel/echo-react";

configureEcho({
    broadcaster: "ably",
    // key: import.meta.env.VITE_ABLY_PUBLIC_KEY,
    // wsHost: "realtime-pusher.ably.io",
    // wsPort: 443,
    // disableStats: true,
    // encrypted: true,
});
```

```js tab=Vue
import { configureEcho } from "@laravel/echo-vue";

configureEcho({
    broadcaster: "ably",
    // key: import.meta.env.VITE_ABLY_PUBLIC_KEY,
    // wsHost: "realtime-pusher.ably.io",
    // wsPort: 443,
    // disableStats: true,
    // encrypted: true,
});
```

```js tab=Svelte
import { configureEcho } from "@laravel/echo-svelte";

configureEcho({
    broadcaster: "ably",
    // key: import.meta.env.VITE_ABLY_PUBLIC_KEY,
    // wsHost: "realtime-pusher.ably.io",
    // wsPort: 443,
    // disableStats: true,
    // encrypted: true,
});
```

ربما لاحظت أن إعدادات Ably Echo لدينا تشير إلى متغير البيئة `VITE_ABLY_PUBLIC_KEY`. يجب أن تكون قيمة هذا المتغير (variable) هي مفتاح Ably العام لديك. والمفتاح العام هو الجزء من مفتاح Ably الذي يسبق المحرف `:`.

بعد أن تعدّل إعدادات Echo بما يناسب احتياجاتك، يمكنك تصريف (compile) الـ assets الخاصة بتطبيقك:

```shell
npm run dev
```

> [!NOTE]
> لمعرفة المزيد عن تصريف الـ JavaScript assets الخاصة بتطبيقك، راجع التوثيق الخاص بـ[Vite](/docs/{{version}}/vite).

<a name="client-mercure"></a>
### Mercure

لاستخدام Mercure مع Laravel Echo، ثبّت الـ package `laravel-echo`:

```shell
npm install --save-dev laravel-echo
```

بعد ذلك، أنشئ نسخة (instance) Echo مع الـ broadcaster `mercure`. القيمة الافتراضية للخيار `host` هي `/.well-known/mercure` على الأصل (origin) الحالي:

```js tab=JavaScript
import Echo from 'laravel-echo';

window.Echo = new Echo({
    broadcaster: 'mercure',
    host: import.meta.env.VITE_MERCURE_HUB_URL,
});
```

```js tab=React
import { configureEcho } from "@laravel/echo-react";

configureEcho({
    broadcaster: "mercure",
});
```

```js tab=Vue
import { configureEcho } from "@laravel/echo-vue";

configureEcho({
    broadcaster: "mercure",
});
```

```js tab=Svelte
import { configureEcho } from "@laravel/echo-svelte";

configureEcho({
    broadcaster: "mercure",
});
```

عرّف الـ hub URL في ملف `.env` الخاص بك:

```ini
VITE_MERCURE_HUB_URL="${MERCURE_PUBLIC_URL}"
```

<a name="concept-overview"></a>
## نظرة عامة على المفاهيم

يتيح لك الـ broadcasting للأحداث (event) في Laravel عمل broadcast لأحداث Laravel في جهة الخادم (server) إلى تطبيق JavaScript في جهة العميل (client) باستخدام نهج قائم على الـ drivers. ويأتي Laravel حاليًا مع الـ drivers [Laravel Reverb](https://reverb.laravel.com) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks). ويمكن استهلاك الأحداث بسهولة في جهة العميل باستخدام الـ JavaScript package [Laravel Echo](#client-side-installation).

يُعمل broadcast للأحداث عبر «channels»، ويمكن تحديدها على أنها public أو private. يمكن لأي زائر لتطبيقك عمل subscribe في public channel دون أي مصادقة (authentication) أو تفويض (authorization)؛ أما لعمل subscribe في private channel، فيجب أن يكون المستخدم مصادَقًا عليه ومفوَّضًا بالاستماع إلى ذلك الـ channel.

<a name="using-example-application"></a>
### استخدام تطبيق تجريبي

قبل التعمق في كل component من الـ components الخاصة بالـ broadcasting للأحداث (event)، لنلقِ نظرة عامة عالية المستوى باستخدام متجر تجارة إلكترونية مثالًا.

لنفترض أن في تطبيقنا صفحة تتيح للمستخدمين عرض حالة شحن طلباتهم. ولنفترض أيضًا أن الحدث `OrderShipmentStatusUpdated` يُطلق عندما يعالج التطبيق تحديثًا لحالة الشحن:

```php
use App\Events\OrderShipmentStatusUpdated;

OrderShipmentStatusUpdated::dispatch($order);
```

<a name="the-shouldbroadcast-interface"></a>
#### الواجهة `ShouldBroadcast`

عندما يعرض المستخدم أحد طلباته، لا نريده أن يضطر إلى تحديث الصفحة لرؤية تحديثات الحالة. بل نريد عمل broadcast للتحديثات إلى التطبيق فور إنشائها. لذلك علينا تمييز الحدث `OrderShipmentStatusUpdated` بالواجهة `ShouldBroadcast`. سيوجّه ذلك Laravel إلى عمل broadcast للحدث (event) عند إطلاقه:

```php
<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class OrderShipmentStatusUpdated implements ShouldBroadcast
{
    /**
     * The order instance.
     *
     * @var \App\Models\Order
     */
    public $order;
}
```

تتطلب الواجهة `ShouldBroadcast` أن يعرّف حدثنا الدالة `broadcastOn`. وهذه الدالة مسؤولة عن إرجاع الـ channels التي يجب أن يُعمل broadcast للحدث عليها. وتحتوي أصناف (class) الأحداث المولَّدة على stub فارغ لهذه الدالة بالفعل، لذا لا نحتاج إلا إلى ملء تفاصيلها. نريد أن يتمكن منشئ الطلب وحده من رؤية تحديثات الحالة، لذلك سنعمل broadcast للحدث على private channel مرتبط بالطلب:

```php
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\PrivateChannel;

/**
 * Get the channel the event should broadcast on.
 */
public function broadcastOn(): Channel
{
    return new PrivateChannel('orders.'.$this->order->id);
}
```

وإذا أردت أن يُعمل broadcast للحدث على عدة channels، فيمكنك إرجاع مصفوفة `array` بدلًا من ذلك:

```php
use Illuminate\Broadcasting\PrivateChannel;

/**
 * Get the channels the event should broadcast on.
 *
 * @return array<int, \Illuminate\Broadcasting\Channel>
 */
public function broadcastOn(): array
{
    return [
        new PrivateChannel('orders.'.$this->order->id),
        // ...
    ];
}
```

<a name="example-application-authorizing-channels"></a>
#### تفويض الـ channels

تذكّر أن المستخدمين يجب أن يكونوا مفوَّضين بالاستماع إلى الـ private channels. يمكننا تعريف قواعد تفويض (authorization) الـ channels في ملف `routes/channels.php` الخاص بتطبيقنا. في هذا المثال، علينا التحقق من أن أي مستخدم يحاول الاستماع إلى الـ private channel `orders.1` هو فعلًا منشئ الطلب:

```php
use App\Models\Order;
use App\Models\User;

Broadcast::channel('orders.{orderId}', function (User $user, int $orderId) {
    return $user->id === Order::findOrNew($orderId)->user_id;
});
```

تقبل الدالة `channel` وسيطين (argument): اسم الـ channel، والـ callback الذي يُرجع `true` أو `false` ليحدد ما إذا كان المستخدم مفوَّضًا بالاستماع إلى الـ channel.

تستقبل جميع الـ callbacks الخاصة بالتفويض المستخدم المصادَق عليه حاليًا وسيطًا أول، وأي معاملات (parameter) محرف بديل (wildcard) إضافية وسائط لاحقة. في هذا المثال، نستخدم العنصر النائب `{orderId}` للإشارة إلى أن جزء «المعرّف» في اسم الـ channel محرف بديل.

<a name="listening-for-event-broadcasts"></a>
#### الاستماع إلى أحداث الـ broadcast

بعد ذلك، لم يتبقَّ إلا الاستماع إلى الحدث (event) في تطبيق JavaScript. ويمكننا فعل ذلك باستخدام [Laravel Echo](#client-side-installation). تجعل الـ hooks المدمجة في Laravel Echo لـ React وVue وSvelte البدء أمرًا بسيطًا، وافتراضيًا ستُضمَّن جميع الخصائص (property) العامة للحدث في حدث الـ broadcast:

```js tab=React
import { useEcho } from "@laravel/echo-react";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
```

```vue tab=Vue
<script setup lang="ts">
import { useEcho } from "@laravel/echo-vue";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
</script>
```

```svelte tab=Svelte
<script>
import { useEcho } from "@laravel/echo-svelte";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
</script>
```

<a name="defining-broadcast-events"></a>
## تعريف أحداث الـ broadcast

لإخبار Laravel بأن حدثًا (event) معيّنًا يجب عمل broadcast له، عليك تنفيذ (implement) الواجهة `Illuminate\Contracts\Broadcasting\ShouldBroadcast` في صنف (class) الحدث. وهذه الواجهة (interface) مستورَدة بالفعل في جميع أصناف الأحداث التي يولّدها إطار العمل (framework)، فيمكنك إضافتها بسهولة إلى أي من أحداثك.

تتطلب الواجهة `ShouldBroadcast` أن تنفّذ دالة واحدة هي `broadcastOn`. يجب أن تُرجع الدالة `broadcastOn` channel أو مصفوفة (array) من الـ channels يُعمل broadcast للحدث عليها. ويجب أن تكون الـ channels نسخًا (instance) من `Channel` أو `PrivateChannel` أو `PresenceChannel`. تمثّل نسخ `Channel` public channels يمكن لأي مستخدم عمل subscribe فيها، بينما تمثّل `PrivateChannels` و`PresenceChannels` private channels تتطلب [تفويض (authorization) الـ channel](#authorizing-channels):

```php
<?php

namespace App\Events;

use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class ServerCreated implements ShouldBroadcast
{
    use SerializesModels;

    /**
     * Create a new event instance.
     */
    public function __construct(
        public User $user,
    ) {}

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.'.$this->user->id),
        ];
    }
}
```

بعد تنفيذ الواجهة `ShouldBroadcast`، لا تحتاج إلا إلى [إطلاق الحدث](/docs/{{version}}/events) كما تفعل عادةً. وبمجرد إطلاقه، ستعمل [الـ job في الـ queue](/docs/{{version}}/queues) broadcast للحدث تلقائيًا باستخدام الـ broadcast driver الذي حددته.

<a name="broadcast-name"></a>
### اسم الـ broadcast

افتراضيًا، سيعمل Laravel broadcast للحدث (event) باستخدام اسم صنف (class) الحدث. لكن يمكنك تخصيص اسم الـ broadcast بتعريف الدالة `broadcastAs` في الحدث:

```php
/**
 * The event's broadcast name.
 */
public function broadcastAs(): string
{
    return 'server.created';
}
```

إذا خصّصت اسم الـ broadcast باستخدام الدالة `broadcastAs`، فتأكد من تسجيل الـ listener مع محرف `.` في البداية. سيوجّه ذلك Echo إلى عدم إضافة مساحة الأسماء (namespace) الخاصة بالتطبيق في بداية اسم الحدث:

```js
.listen('.server.created', function (e) {
    // ...
});
```

<a name="broadcast-data"></a>
### بيانات الـ broadcast

عند عمل broadcast لحدث (event)، يُعمل serialization لجميع خصائصه (property) العامة `public` تلقائيًا، ويُعمل broadcast لها على أنها الـ payload الخاص بالحدث، ما يتيح لك الوصول إلى أي من بياناته العامة من تطبيق JavaScript. فعلى سبيل المثال، إذا كان لحدثك خاصية عامة واحدة هي `$user` تحتوي على model في Eloquent، فسيكون الـ payload الخاص بالـ broadcast للحدث:

```json
{
    "user": {
        "id": 1,
        "name": "Patrick Stewart"
        ...
    }
}
```

لكن إذا أردت تحكمًا أدق في الـ payload الخاص بالـ broadcast، فيمكنك إضافة الدالة `broadcastWith` إلى حدثك. يجب أن تُرجع هذه الدالة مصفوفة (array) البيانات التي تريد عمل broadcast لها على أنها الـ payload الخاص بالحدث:

```php
/**
 * Get the data to broadcast.
 *
 * @return array<string, mixed>
 */
public function broadcastWith(): array
{
    return ['id' => $this->user->id];
}
```

<a name="broadcast-queue"></a>
### الـ queue الخاص بالـ broadcast

افتراضيًا، يوضع كل حدث (event) من أحداث الـ broadcast في الـ queue الافتراضي الخاص باتصال الـ queue الافتراضي المحدد في ملف الإعدادات `queue.php`. ويمكنك تخصيص اتصال الـ queue واسمه اللذين يستخدمهما الـ broadcaster عبر سمتي (attribute) PHP `Connection` و`Queue` في صنف (class) الحدث:

```php
use Illuminate\Queue\Attributes\Connection;
use Illuminate\Queue\Attributes\Queue;

#[Connection('redis')]
#[Queue('default')]
class ServerCreated implements ShouldBroadcast
{
    // ...
}
```

أو يمكنك تخصيص اسم الـ queue بتعريف الدالة `broadcastQueue` في حدثك:

```php
/**
 * The name of the queue on which to place the broadcasting job.
 */
public function broadcastQueue(): string
{
    return 'default';
}
```

وإذا أردت أن تستخدم جميع أحداث الـ broadcast لديك الـ queue نفسه دون تخصيص كل صنف حدث، فيمكنك بدلًا من ذلك [توجيه الـ contract `ShouldBroadcast` إلى queue](/docs/{{version}}/queues#queue-routing).

وإذا أردت عمل broadcast للحدث باستخدام الـ queue `sync` بدلًا من الـ queue driver الافتراضي، فيمكنك تنفيذ الواجهة `ShouldBroadcastNow` بدلًا من `ShouldBroadcast`:

```php
<?php

namespace App\Events;

use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;

class OrderShipmentStatusUpdated implements ShouldBroadcastNow
{
    // ...
}
```

<a name="broadcast-conditions"></a>
### شروط الـ broadcast

قد ترغب أحيانًا في عمل broadcast للحدث (event) فقط إذا تحقق شرط معيّن. ويمكنك تعريف هذه الشروط بإضافة الدالة `broadcastWhen` إلى صنف (class) الحدث:

```php
/**
 * Determine if this event should broadcast.
 */
public function broadcastWhen(): bool
{
    return $this->order->value > 100;
}
```

<a name="broadcasting-and-database-transactions"></a>
#### الـ broadcasting والـ transactions في قاعدة البيانات

عند عمل dispatch لأحداث (event) الـ broadcast داخل الـ transactions في قاعدة البيانات، قد يعالجها الـ queue قبل اعتماد (commit) الـ transaction. وعندما يحدث ذلك، قد لا تنعكس بعد في قاعدة البيانات أي تحديثات أجريتها على الـ models أو سجلات قاعدة البيانات أثناء الـ transaction. كما قد لا تكون الـ models أو السجلات التي أُنشئت داخل الـ transaction موجودة في قاعدة البيانات. وإذا كان حدثك يعتمد على هذه الـ models، فقد تحدث أخطاء غير متوقعة عند معالجة الـ job الذي يعمل broadcast للحدث.

وإذا كان خيار الإعداد `after_commit` في اتصال الـ queue لديك مضبوطًا على `false`، فلا يزال بإمكانك تحديد أن حدث broadcast معيّنًا يجب عمل dispatch له بعد اعتماد جميع الـ transactions المفتوحة في قاعدة البيانات، وذلك بتنفيذ (implement) الواجهة `ShouldDispatchAfterCommit` في صنف (class) الحدث:

```php
<?php

namespace App\Events;

use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Queue\SerializesModels;

class ServerCreated implements ShouldBroadcast, ShouldDispatchAfterCommit
{
    use SerializesModels;
}
```

> [!NOTE]
> لمعرفة المزيد عن طرق معالجة هذه المشكلات، راجع التوثيق الخاص بـ[الـ jobs في الـ queue والـ transactions في قاعدة البيانات](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="authorizing-channels"></a>
## تفويض الـ channels

تتطلب الـ private channels أن تتحقق من أن المستخدم المصادَق عليه حاليًا يستطيع فعلًا الاستماع إلى الـ channel. ويتم ذلك بإرسال طلب (request) HTTP إلى تطبيق Laravel يتضمن اسم الـ channel، وترك التطبيق يحدد ما إذا كان بإمكان المستخدم الاستماع إلى ذلك الـ channel. وعند استخدام [Laravel Echo](#client-side-installation)، يُرسل طلب HTTP الخاص بتفويض (authorization) الـ subscriptions في الـ private channels تلقائيًا.

عند تثبيت الـ broadcasting، يحاول Laravel تسجيل الـ route `/broadcasting/auth` تلقائيًا لمعالجة طلبات التفويض. وإذا فشل Laravel في تسجيل هذه الـ routes تلقائيًا، فيمكنك تسجيلها يدويًا في ملف `/bootstrap/app.php` الخاص بتطبيقك:

```php
->withRouting(
    web: __DIR__.'/../routes/web.php',
    channels: __DIR__.'/../routes/channels.php',
    health: '/up',
)
```

<a name="defining-authorization-callbacks"></a>
### تعريف الـ callbacks الخاصة بالتفويض

بعد ذلك، علينا تعريف المنطق الذي يحدد فعليًا ما إذا كان بإمكان المستخدم المصادَق عليه حاليًا الاستماع إلى channel معيّن. ويتم ذلك في ملف `routes/channels.php` الذي أنشأه أمر Artisan `install:broadcasting`. في هذا الملف، يمكنك استخدام الدالة `Broadcast::channel` لتسجيل الـ callbacks الخاصة بتفويض (authorization) الـ channels:

```php
use App\Models\User;

Broadcast::channel('orders.{orderId}', function (User $user, int $orderId) {
    return $user->id === Order::findOrNew($orderId)->user_id;
});
```

تقبل الدالة `channel` وسيطين (argument): اسم الـ channel، والـ callback الذي يُرجع `true` أو `false` ليحدد ما إذا كان المستخدم مفوَّضًا بالاستماع إلى الـ channel.

تستقبل جميع الـ callbacks الخاصة بالتفويض المستخدم المصادَق عليه حاليًا وسيطًا أول، وأي معاملات (parameter) محرف بديل (wildcard) إضافية وسائط لاحقة. في هذا المثال، نستخدم العنصر النائب `{orderId}` للإشارة إلى أن جزء «المعرّف» في اسم الـ channel محرف بديل.

يمكنك عرض قائمة الـ callbacks الخاصة بتفويض الـ broadcast في تطبيقك باستخدام أمر Artisan `channel:list`:

```shell
php artisan channel:list
```

<a name="authorization-callback-model-binding"></a>
#### الـ model binding في الـ callbacks الخاصة بالتفويض

مثل الـ HTTP routes، يمكن للـ channel routes أيضًا الاستفادة من [الـ route model binding](/docs/{{version}}/routing#route-model-binding) الضمني والصريح. فمثلًا، بدلًا من استقبال معرّف الطلب كسلسلة نصية (string) أو كرقم، يمكنك طلب نسخة (instance) فعلية من الـ model `Order`:

```php
use App\Models\Order;
use App\Models\User;

Broadcast::channel('orders.{order}', function (User $user, Order $order) {
    return $user->id === $order->user_id;
});
```

> [!WARNING]
> على عكس الـ HTTP route model binding، لا يدعم الـ channel model binding [الـ scoping للـ implicit model binding](/docs/{{version}}/routing#implicit-model-binding-scoping) تلقائيًا. لكن نادرًا ما تكون هذه مشكلة، لأن معظم الـ channels يمكن عمل scope لها بالاعتماد على المفتاح الأساسي (primary key) الفريد لـ model واحد.

<a name="authorization-callback-authentication"></a>
#### مصادقة الـ callbacks الخاصة بالتفويض

تصادق الـ private channels والـ presence channels الخاصة بالـ broadcast على المستخدم الحالي عبر الـ guard الافتراضي للمصادقة (authentication) في تطبيقك. وإذا لم يكن المستخدم مصادَقًا عليه، يُرفض تفويض (authorization) الـ channel تلقائيًا ولا يُنفَّذ الـ callback الخاص بالتفويض أبدًا. لكن يمكنك عند الحاجة إسناد عدة guards مخصصة لمصادقة الطلب (request) الوارد:

```php
Broadcast::channel('channel', function () {
    // ...
}, ['guards' => ['web', 'admin']]);
```

<a name="defining-channel-classes"></a>
### تعريف أصناف الـ channels

إذا كان تطبيقك يستهلك channels كثيرة ومختلفة، فقد يصبح ملف `routes/channels.php` ضخمًا. لذلك، بدلًا من استخدام الـ closures لتفويض (authorization) الـ channels، يمكنك استخدام أصناف (class) الـ channels. ولتوليد صنف channel، استخدم أمر Artisan `make:channel`. سيضع هذا الأمر صنف الـ channel الجديد في المجلد `App/Broadcasting`.

```shell
php artisan make:channel OrderChannel
```

بعد ذلك، سجّل الـ channel في ملف `routes/channels.php`:

```php
use App\Broadcasting\OrderChannel;

Broadcast::channel('orders.{order}', OrderChannel::class);
```

وأخيرًا، يمكنك وضع منطق تفويض الـ channel في الدالة `join` داخل صنف الـ channel. ستحتوي هذه الدالة على المنطق نفسه الذي كنت ستضعه عادةً في الـ closure الخاص بتفويض الـ channel. ويمكنك أيضًا الاستفادة من الـ model binding في الـ channels:

```php
<?php

namespace App\Broadcasting;

use App\Models\Order;
use App\Models\User;

class OrderChannel
{
    /**
     * Create a new channel instance.
     */
    public function __construct() {}

    /**
     * Authenticate the user's access to the channel.
     */
    public function join(User $user, Order $order): array|bool
    {
        return $user->id === $order->user_id;
    }
}
```

> [!NOTE]
> مثل كثير من الأصناف الأخرى في Laravel، تُستخرج أصناف الـ channels تلقائيًا من [الـ service container](/docs/{{version}}/container). لذلك يمكنك تحديد النوع (type-hint) لأي dependencies يحتاجها الـ channel في الـ constructor الخاص به.

<a name="broadcasting-events"></a>
## الـ broadcasting للأحداث

بعد أن تعرّف حدثًا (event) وتميّزه بالواجهة `ShouldBroadcast`، لا تحتاج إلا إلى إطلاقه باستخدام دالة الـ dispatch الخاصة بالحدث. سيلاحظ الـ dispatcher الخاص بالأحداث أن الحدث مميّز بالواجهة `ShouldBroadcast` فيضعه في الـ queue لعمل broadcast له:

```php
use App\Events\OrderShipmentStatusUpdated;

OrderShipmentStatusUpdated::dispatch($order);
```

<a name="only-to-others"></a>
### الـ broadcast إلى الآخرين فقط

عند بناء تطبيق يستخدم الـ broadcasting للأحداث (event)، قد تحتاج أحيانًا إلى عمل broadcast لحدث إلى جميع الـ subscribers في channel معيّن باستثناء المستخدم الحالي. ويمكنك فعل ذلك باستخدام الـ helper `broadcast` والدالة `toOthers`:

```php
use App\Events\OrderShipmentStatusUpdated;

broadcast(new OrderShipmentStatusUpdated($update))->toOthers();
```

لفهم الحالات التي قد تريد فيها استخدام الدالة `toOthers` بشكل أفضل، لنتخيل تطبيق قائمة مهام يمكن للمستخدم فيه إنشاء مهمة جديدة بإدخال اسمها. ولإنشاء المهمة، قد يرسل تطبيقك طلبًا (request) إلى الـ URL `/task` الذي يعمل broadcast لحدث إنشاء المهمة ويُرجع تمثيلًا للمهمة الجديدة بصيغة JSON. وعندما يتلقى تطبيق JavaScript الاستجابة (response) من الـ endpoint، قد يُدرج المهمة الجديدة مباشرةً في قائمة المهام هكذا:

```js
axios.post('/task', task)
    .then((response) => {
        this.tasks.push(response.data);
    });
```

لكن تذكّر أننا نعمل broadcast أيضًا لحدث إنشاء المهمة. وإذا كان تطبيق JavaScript يستمع إلى هذا الحدث أيضًا لإضافة المهام إلى القائمة، فستظهر مهام مكررة في قائمتك: واحدة من الـ endpoint وأخرى من الـ broadcast. ويمكنك حل ذلك باستخدام الدالة `toOthers` لتوجيه الـ broadcaster إلى عدم عمل broadcast للحدث إلى المستخدم الحالي.

> [!WARNING]
> يجب أن يستخدم حدثك الـ trait `Illuminate\Broadcasting\InteractsWithSockets` لكي تتمكن من استدعاء الدالة `toOthers`.

<a name="only-to-others-configuration"></a>
#### الإعدادات

عند تهيئة نسخة (instance) من Laravel Echo، يُسند socket ID إلى الاتصال. وإذا كنت تستخدم نسخة [Axios](https://github.com/axios/axios) عامة لإرسال طلبات (request) HTTP من تطبيق JavaScript، فسيُرفق الـ socket ID تلقائيًا بكل طلب صادر على هيئة header `X-Socket-ID`. ثم عند استدعاء الدالة `toOthers`، سيستخرج Laravel الـ socket ID من الـ header ويوجّه الـ broadcaster إلى عدم عمل broadcast إلى أي اتصال يحمل هذا الـ socket ID.

وإذا كنت لا تستخدم نسخة Axios عامة، فعليك إعداد تطبيق JavaScript يدويًا لإرسال الـ header `X-Socket-ID` مع جميع الطلبات الصادرة. ويمكنك الحصول على الـ socket ID باستخدام الدالة `Echo.socketId`:

```js
var socketId = Echo.socketId();
```

<a name="customizing-the-connection"></a>
### تخصيص الاتصال

إذا كان تطبيقك يتعامل مع عدة اتصالات broadcast وتريد عمل broadcast لحدث (event) باستخدام broadcaster غير الافتراضي، فيمكنك تحديد الاتصال الذي يُدفع إليه الحدث باستخدام الدالة `via`:

```php
use App\Events\OrderShipmentStatusUpdated;

broadcast(new OrderShipmentStatusUpdated($update))->via('pusher');
```

أو يمكنك تحديد اتصال الـ broadcast للحدث باستدعاء الدالة `broadcastVia` داخل الـ constructor الخاص بالحدث. لكن قبل ذلك، تأكد من أن صنف (class) الحدث يستخدم الـ trait `InteractsWithBroadcasting`:

```php
<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithBroadcasting;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class OrderShipmentStatusUpdated implements ShouldBroadcast
{
    use InteractsWithBroadcasting;

    /**
     * Create a new event instance.
     */
    public function __construct()
    {
        $this->broadcastVia('pusher');
    }
}
```

<a name="anonymous-events"></a>
### الأحداث المجهولة

قد ترغب أحيانًا في عمل broadcast لحدث (event) بسيط إلى الـ frontend الخاص بتطبيقك دون إنشاء صنف (class) حدث مخصص. ولتسهيل ذلك، يتيح لك الـ facade `Broadcast` عمل broadcast لـ«أحداث مجهولة»:

```php
Broadcast::on('orders.'.$order->id)->send();
```

سيعمل المثال أعلاه broadcast للحدث التالي:

```json
{
    "event": "AnonymousEvent",
    "data": "[]",
    "channel": "orders.1"
}
```

وباستخدام الدالتين `as` و`with`، يمكنك تخصيص اسم الحدث وبياناته:

```php
Broadcast::on('orders.'.$order->id)
    ->as('OrderPlaced')
    ->with($order)
    ->send();
```

سيعمل المثال أعلاه broadcast لحدث كالتالي:

```json
{
    "event": "OrderPlaced",
    "data": "{ id: 1, total: 100 }",
    "channel": "orders.1"
}
```

وإذا أردت عمل broadcast للحدث المجهول على private channel أو presence channel، فيمكنك استخدام الدالتين `private` و`presence`:

```php
Broadcast::private('orders.'.$order->id)->send();
Broadcast::presence('channels.'.$channel->id)->send();
```

يؤدي عمل broadcast لحدث مجهول باستخدام الدالة `send` إلى عمل dispatch للحدث في [الـ queue](/docs/{{version}}/queues) الخاص بتطبيقك لمعالجته. لكن إذا أردت عمل broadcast للحدث فورًا، فيمكنك استخدام الدالة `sendNow`:

```php
Broadcast::on('orders.'.$order->id)->sendNow();
```

ولعمل broadcast للحدث إلى جميع الـ subscribers في الـ channel باستثناء المستخدم المصادَق عليه حاليًا، يمكنك استدعاء الدالة `toOthers`:

```php
Broadcast::on('orders.'.$order->id)
    ->toOthers()
    ->send();
```

<a name="rescuing-broadcasts"></a>
### إنقاذ عمليات الـ broadcast

عندما يكون خادم (server) الـ queue غير متاح، أو يواجه Laravel خطأً أثناء عمل broadcast لحدث (event)، يُرمى استثناء (exception) يتسبب عادةً في أن يرى المستخدم النهائي خطأً في التطبيق. وبما أن الـ broadcasting للأحداث غالبًا ما يكون مكمّلًا للوظائف الأساسية لتطبيقك، يمكنك منع هذه الاستثناءات من إفساد تجربة المستخدم بتنفيذ الواجهة `ShouldRescue` في أحداثك.

الأحداث التي تنفّذ الواجهة `ShouldRescue` تستخدم تلقائيًا [الدالة المساعدة rescue](/docs/{{version}}/helpers#method-rescue) في Laravel أثناء محاولات الـ broadcast. ويلتقط هذا الـ helper أي استثناءات، ويبلّغ بها معالج الاستثناءات في تطبيقك لتسجيلها، ويتيح للتطبيق مواصلة التنفيذ بشكل طبيعي دون مقاطعة سير عمل المستخدم:

```php
<?php

namespace App\Events;

use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Broadcasting\ShouldRescue;

class ServerCreated implements ShouldBroadcast, ShouldRescue
{
    // ...
}
```

<a name="receiving-broadcasts"></a>
## استقبال عمليات الـ broadcast

<a name="listening-for-events"></a>
### الاستماع إلى الأحداث

بعد أن [تثبّت Laravel Echo وتنشئ منه نسخة (instance)](#client-side-installation)، تكون جاهزًا لبدء الاستماع إلى الأحداث (event) التي يُعمل لها broadcast من تطبيق Laravel. أولًا، استخدم الدالة `channel` للحصول على نسخة من channel، ثم استدعِ الدالة `listen` للاستماع إلى حدث محدد:

```js
Echo.channel(`orders.${this.order.id}`)
    .listen('OrderShipmentStatusUpdated', (e) => {
        console.log(e.order.name);
    });
```

وإذا أردت الاستماع إلى الأحداث على private channel، فاستخدم الدالة `private` بدلًا من ذلك. ويمكنك مواصلة تسلسل استدعاءات الدالة `listen` للاستماع إلى عدة أحداث على channel واحد:

```js
Echo.private(`orders.${this.order.id}`)
    .listen(/* ... */)
    .listen(/* ... */)
    .listen(/* ... */);
```

<a name="stop-listening-for-events"></a>
#### إيقاف الاستماع إلى الأحداث

إذا أردت التوقف عن الاستماع إلى حدث (event) معيّن دون [مغادرة الـ channel](#leaving-a-channel)، فيمكنك استخدام الدالة `stopListening`:

```js
Echo.private(`orders.${this.order.id}`)
    .stopListening('OrderShipmentStatusUpdated');
```

<a name="leaving-a-channel"></a>
### مغادرة channel

لمغادرة channel، يمكنك استدعاء الدالة `leaveChannel` على نسخة (instance) Echo لديك:

```js
Echo.leaveChannel(`orders.${this.order.id}`);
```

وإذا أردت مغادرة channel مع الـ private channels والـ presence channels المرتبطة بها، فيمكنك استدعاء الدالة `leave`:

```js
Echo.leave(`orders.${this.order.id}`);
```
<a name="namespaces"></a>
### مساحات الأسماء

ربما لاحظت في الأمثلة أعلاه أننا لم نحدد مساحة الأسماء `App\Events` الكاملة لأصناف (class) الأحداث (event). وذلك لأن Echo يفترض تلقائيًا أن الأحداث موجودة في مساحة الأسماء `App\Events`. لكن يمكنك ضبط مساحة الأسماء (namespace) الجذرية عند إنشاء نسخة (instance) Echo بتمرير خيار الإعداد `namespace`:

```js
window.Echo = new Echo({
    broadcaster: 'pusher',
    // ...
    namespace: 'App.Other.Namespace'
});
```

أو يمكنك إضافة `.` في بداية أسماء أصناف الأحداث عند عمل subscribe فيها باستخدام Echo. سيتيح لك ذلك تحديد اسم الصنف المؤهَّل بالكامل دائمًا:

```js
Echo.channel('orders')
    .listen('.Namespace\\Event\\Class', (e) => {
        // ...
    });
```

<a name="using-react-or-vue"></a>
### استخدام React أو Vue أو Svelte

يتضمن Laravel Echo hooks لـ React وVue وSvelte تجعل الاستماع إلى الأحداث (event) أمرًا سهلًا. للبدء، استدعِ الـ hook `useEcho` الذي يُستخدم للاستماع إلى الأحداث الخاصة. وسيغادر الـ hook `useEcho` الـ channels تلقائيًا عند إزالة الـ component المستهلِك له من الصفحة:

```js tab=React
import { useEcho } from "@laravel/echo-react";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
```

```vue tab=Vue
<script setup lang="ts">
import { useEcho } from "@laravel/echo-vue";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
</script>
```

```svelte tab=Svelte
<script>
import { useEcho } from "@laravel/echo-svelte";

useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);
</script>
```

يمكنك الاستماع إلى عدة أحداث بتمرير مصفوفة (array) من الأحداث إلى `useEcho`:

```js
useEcho(
    `orders.${orderId}`,
    ["OrderShipmentStatusUpdated", "OrderShipped"],
    (e) => {
        console.log(e.order);
    },
);
```

ويمكنك أيضًا تحديد شكل بيانات الـ payload الخاص بحدث الـ broadcast، ما يوفّر أمانًا أكبر للأنواع (type) وسهولة أكبر في التحرير:

```ts
type OrderData = {
    order: {
        id: number;
        user: {
            id: number;
            name: string;
        };
        created_at: string;
    };
};

useEcho<OrderData>(`orders.${orderId}`, "OrderShipmentStatusUpdated", (e) => {
    console.log(e.order.id);
    console.log(e.order.user.id);
});
```

سيغادر الـ hook `useEcho` الـ channels تلقائيًا عند إزالة الـ component المستهلِك له؛ لكن يمكنك الاستفادة من الدوال (function) المُرجعة لإيقاف الاستماع إلى الـ channels أو بدئه يدويًا من الشيفرة عند الحاجة:

```js tab=React
import { useEcho } from "@laravel/echo-react";

const { leaveChannel, leave, stopListening, listen } = useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);

// Stop listening without leaving channel...
stopListening();

// Start listening again...
listen();

// Leave channel...
leaveChannel();

// Leave a channel and also its associated private and presence channels...
leave();
```

```vue tab=Vue
<script setup lang="ts">
import { useEcho } from "@laravel/echo-vue";

const { leaveChannel, leave, stopListening, listen } = useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);

// Stop listening without leaving channel...
stopListening();

// Start listening again...
listen();

// Leave channel...
leaveChannel();

// Leave a channel and also its associated private and presence channels...
leave();
</script>
```

```svelte tab=Svelte
<script>
import { useEcho } from "@laravel/echo-svelte";

const { leaveChannel, leave, stopListening, listen } = useEcho(
    `orders.${orderId}`,
    "OrderShipmentStatusUpdated",
    (e) => {
        console.log(e.order);
    },
);

// Stop listening without leaving channel...
stopListening();

// Start listening again...
listen();

// Leave channel...
leaveChannel();

// Leave a channel and also its associated private and presence channels...
leave();
</script>
```

<a name="react-vue-connecting-to-public-channels"></a>
#### الاتصال بالـ public channels

للاتصال بـ public channel، يمكنك استخدام الـ hook `useEchoPublic`:

```js tab=React
import { useEchoPublic } from "@laravel/echo-react";

useEchoPublic("posts", "PostPublished", (e) => {
    console.log(e.post);
});
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoPublic } from "@laravel/echo-vue";

useEchoPublic("posts", "PostPublished", (e) => {
    console.log(e.post);
});
</script>
```

```svelte tab=Svelte
<script>
import { useEchoPublic } from "@laravel/echo-svelte";

useEchoPublic("posts", "PostPublished", (e) => {
    console.log(e.post);
});
</script>
```

<a name="react-vue-connecting-to-presence-channels"></a>
#### الاتصال بالـ presence channels

للاتصال بـ presence channel، يمكنك استخدام الـ hook `useEchoPresence`:

```js tab=React
import { useEchoPresence } from "@laravel/echo-react";

useEchoPresence("posts", "PostPublished", (e) => {
    console.log(e.post);
});
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoPresence } from "@laravel/echo-vue";

useEchoPresence("posts", "PostPublished", (e) => {
    console.log(e.post);
});
</script>
```

```svelte tab=Svelte
<script>
import { useEchoPresence } from "@laravel/echo-svelte";

useEchoPresence("posts", "PostPublished", (e) => {
    console.log(e.post);
});
</script>
```

<a name="react-vue-connection-status"></a>
#### حالة الاتصال

يمكنك الحصول على حالة اتصال WebSocket الحالية باستخدام الـ hook `useConnectionStatus`، وهو يوفّر حالة تفاعلية تتحدث تلقائيًا عند تغيّر حالة (state) الاتصال:

```js tab=React
import { useConnectionStatus } from "@laravel/echo-react";

function ConnectionIndicator() {
    const status = useConnectionStatus();

    return <div>Connection: {status}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useConnectionStatus } from "@laravel/echo-vue";

const status = useConnectionStatus();
</script>

<template>
    <div>Connection: {{ status }}</div>
</template>
```

```svelte tab=Svelte
<script>
import { useConnectionStatus } from "@laravel/echo-svelte";

const status = useConnectionStatus();
</script>

<div>Connection: {status()}</div>
```

القيم الممكنة للحالة هي:

<div class="content-list" markdown="1">

- `connected` - تم الاتصال بخادم (server) WebSocket بنجاح.
- `connecting` - محاولة الاتصال الأولى جارية.
- `reconnecting` - تجري محاولة إعادة الاتصال بعد انقطاع.
- `disconnected` - غير متصل ولا تجري محاولة لإعادة الاتصال.
- `failed` - فشل الاتصال ولن تُعاد المحاولة.

</div>

<a name="react-vue-socket-id"></a>
#### الـ socket ID

يمكنك الحصول على الـ WebSocket socket ID الحالي باستخدام الـ hook `useSocketId`، وهو يوفّر قيمة تفاعلية تتحدث تلقائيًا عندما يُعاد الاتصال بـ socket ID جديد:

```js tab=React
import { useSocketId } from "@laravel/echo-react";

function SocketIndicator() {
    const socketId = useSocketId();

    return <div>Socket ID: {socketId}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useSocketId } from "@laravel/echo-vue";

const socketId = useSocketId();
</script>

<template>
    <div>Socket ID: {{ socketId }}</div>
</template>
```

```svelte tab=Svelte
<script>
import { useSocketId } from "@laravel/echo-svelte";

const socketId = useSocketId();
</script>

<div>Socket ID: {socketId()}</div>
```

<a name="presence-channels"></a>
## الـ presence channels

تبني الـ presence channels على أمان الـ private channels، وتضيف ميزة معرفة من عمل subscribe في الـ channel. وهذا يسهّل بناء ميزات تعاونية قوية في التطبيقات، مثل إشعار المستخدمين عندما يشاهد مستخدم آخر الصفحة نفسها، أو عرض قائمة المتواجدين في غرفة محادثة.

<a name="authorizing-presence-channels"></a>
### تفويض الـ presence channels

جميع الـ presence channels هي أيضًا private channels؛ ولذلك يجب أن يكون المستخدمون [مفوَّضين بالوصول إليها](#authorizing-channels). لكن عند تعريف الـ callbacks الخاصة بالتفويض (authorization) للـ presence channels، لا تُرجع `true` إذا كان المستخدم مفوَّضًا بالانضمام إلى الـ channel. بل يجب أن تُرجع مصفوفة (array) بيانات عن المستخدم.

ستُتاح البيانات التي يُرجعها الـ callback الخاص بالتفويض للـ listeners الخاصة بأحداث (event) الـ presence channel في تطبيق JavaScript. وإذا لم يكن المستخدم مفوَّضًا بالانضمام إلى الـ presence channel، فيجب أن تُرجع `false` أو `null`:

```php
use App\Models\User;

Broadcast::channel('chat.{roomId}', function (User $user, int $roomId) {
    if ($user->canJoinRoom($roomId)) {
        return ['id' => $user->id, 'name' => $user->name];
    }
});
```

<a name="joining-presence-channels"></a>
### الانضمام إلى الـ presence channels

للانضمام إلى presence channel، يمكنك استخدام الدالة `join` من Echo. تُرجع الدالة `join` تنفيذًا (implementation) للصنف `PresenceChannel` يتيح لك، إضافةً إلى الدالة `listen`، عمل subscribe في الأحداث `here` و`joining` و`leaving`.

```js
Echo.join(`chat.${roomId}`)
    .here((users) => {
        // ...
    })
    .joining((user) => {
        console.log(user.name);
    })
    .leaving((user) => {
        console.log(user.name);
    })
    .error((error) => {
        console.error(error);
    });
```

يُنفَّذ الـ callback `here` فور الانضمام إلى الـ channel بنجاح، ويستقبل مصفوفة (array) تحتوي على معلومات جميع المستخدمين الآخرين الذين عملوا subscribe في الـ channel حاليًا. وتُنفَّذ الدالة `joining` عندما ينضم مستخدم جديد إلى الـ channel، بينما تُنفَّذ الدالة `leaving` عندما يغادر مستخدم الـ channel. وتُنفَّذ الدالة `error` عندما يُرجع الـ endpoint الخاص بالمصادقة (authentication) رمز حالة HTTP غير 200، أو عند حدوث مشكلة في تحليل JSON المُرجَع.

<a name="broadcasting-to-presence-channels"></a>
### الـ broadcast إلى الـ presence channels

يمكن للـ presence channels استقبال الأحداث (event) مثل الـ public channels أو الـ private channels. وبأخذ غرفة محادثة مثالًا، قد نريد عمل broadcast لأحداث `NewMessage` إلى الـ presence channel الخاص بالغرفة. ولفعل ذلك، سنُرجع نسخة (instance) من `PresenceChannel` من الدالة `broadcastOn` في الحدث:

```php
/**
 * Get the channels the event should broadcast on.
 *
 * @return array<int, \Illuminate\Broadcasting\Channel>
 */
public function broadcastOn(): array
{
    return [
        new PresenceChannel('chat.'.$this->message->room_id),
    ];
}
```

وكما في الأحداث الأخرى، يمكنك استخدام الـ helper `broadcast` والدالة `toOthers` لاستثناء المستخدم الحالي من تلقي الـ broadcast:

```php
broadcast(new NewMessage($message));

broadcast(new NewMessage($message))->toOthers();
```

وكما هو معتاد في أنواع (type) الأحداث الأخرى، يمكنك الاستماع إلى الأحداث المرسلة إلى الـ presence channels باستخدام الدالة `listen` من Echo:

```js
Echo.join(`chat.${roomId}`)
    .here(/* ... */)
    .joining(/* ... */)
    .leaving(/* ... */)
    .listen('NewMessage', (e) => {
        // ...
    });
```

<a name="encrypted-private-channels"></a>
## الـ private channels المشفّرة

تضمن الـ private channels أن المستخدمين المفوَّضين فقط يمكنهم الاستماع إلى الـ channel. لكن بيانات الحدث (event) نفسها لا تزال تمر عبر خدمة الـ broadcasting لديك نصًا عاديًا غير مشفّر. وعند استخدام Pusher Channels أو Mercure، يمكنك استخدام private channels مشفّرة من طرف إلى طرف بحيث لا يتمكن من قراءة بيانات الحدث إلا تطبيقك والعملاء (client) المفوَّضون.

للبدء، اضبط مفتاح تشفير (encryption) لـ[Pusher Channels](#pusher-manual-installation) أو [Mercure](#mercure-manual-installation). ثم أرجع نسخة (instance) من `EncryptedPrivateChannel` من الدالة `broadcastOn` في حدثك:

```php
use Illuminate\Broadcasting\EncryptedPrivateChannel;

/**
 * Get the channels the event should broadcast on.
 *
 * @return array<int, \Illuminate\Broadcasting\Channel>
 */
public function broadcastOn(): array
{
    return [
        new EncryptedPrivateChannel('orders.'.$this->order->id),
    ];
}
```

تُفوَّض الـ private channels المشفّرة تمامًا مثل الـ private channels، لذا فإن الـ callback `orders.{orderId}` الخاص بالتفويض (authorization) في ملف `routes/channels.php` الخاص بتطبيقك سيفوّض أيضًا الـ channel المشفّر `orders.1`.

وفي تطبيق JavaScript، يمكنك عمل subscribe في الـ channel باستخدام الدالة `encryptedPrivate` من Echo:

```js
Echo.encryptedPrivate(`orders.${orderId}`)
    .listen('OrderShipmentStatusUpdated', (e) => {
        console.log(e.order);
    });
```

عند استخدام Pusher Channels، لا تتضمن النسخة الافتراضية من `pusher-js` الشيفرة اللازمة لفك تشفير الرسائل. وبدلًا من ذلك، يجب أن تستورد النسخة `with-encryption` عند [إعداد Echo](#pusher-client-manual-installation):

```js
import Pusher from 'pusher-js/with-encryption';
window.Pusher = Pusher;
```

<a name="model-broadcasting"></a>
## الـ broadcasting للـ models

> [!NOTE]
> قبل قراءة التوثيق التالي حول الـ broadcasting للـ models، نوصيك بالتعرف على المفاهيم العامة لخدمات الـ model broadcasting في Laravel، وكيفية إنشاء أحداث (event) الـ broadcast والاستماع إليها يدويًا.

من الشائع عمل broadcast للأحداث عند إنشاء [الـ models في Eloquent](/docs/{{version}}/eloquent) في تطبيقك أو تحديثها أو حذفها. ويمكن إنجاز ذلك بسهولة بالطبع عبر [تعريف أحداث مخصصة لتغيّرات حالة (state) الـ model في Eloquent](/docs/{{version}}/eloquent#events) وتمييز هذه الأحداث بالواجهة `ShouldBroadcast`.

لكن إذا كنت لا تستخدم هذه الأحداث لأي غرض آخر في تطبيقك، فقد يكون إنشاء أصناف (class) أحداث لغرض عمل broadcast لها فقط أمرًا مرهقًا. ولمعالجة ذلك، يتيح لك Laravel الإشارة إلى أن الـ model في Eloquent يجب أن يعمل broadcast لتغيّرات حالته تلقائيًا.

للبدء، يجب أن يستخدم الـ model في Eloquent الـ trait `Illuminate\Database\Eloquent\BroadcastsEvents`. إضافةً إلى ذلك، يجب أن يعرّف الـ model الدالة `broadcastOn` التي تُرجع مصفوفة (array) الـ channels التي يجب أن يُعمل broadcast لأحداث الـ model عليها:

```php
<?php

namespace App\Models;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Database\Eloquent\BroadcastsEvents;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Post extends Model
{
    use BroadcastsEvents, HasFactory;

    /**
     * Get the user that the post belongs to.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the channels that model events should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel|\Illuminate\Database\Eloquent\Model>
     */
    public function broadcastOn(string $event): array
    {
        return [$this, $this->user];
    }
}
```

بمجرد أن يستخدم الـ model هذا الـ trait ويعرّف الـ channels الخاصة بالـ broadcast، سيبدأ في عمل broadcast للأحداث تلقائيًا عند إنشاء نسخة (instance) من الـ model أو تحديثها أو حذفها أو نقلها إلى المحذوفات (trashed) أو استعادتها.

إضافةً إلى ذلك، ربما لاحظت أن الدالة `broadcastOn` تستقبل الوسيط النصي `$event`. يحتوي هذا الوسيط (argument) على نوع (type) الحدث الذي وقع على الـ model، وستكون قيمته `created` أو `updated` أو `deleted` أو `trashed` أو `restored`. وبفحص قيمة هذا المتغير (variable)، يمكنك تحديد الـ channels (إن وُجدت) التي يجب أن يعمل الـ model broadcast عليها عند حدث معيّن:

```php
/**
 * Get the channels that model events should broadcast on.
 *
 * @return array<string, array<int, \Illuminate\Broadcasting\Channel|\Illuminate\Database\Eloquent\Model>>
 */
public function broadcastOn(string $event): array
{
    return match ($event) {
        'deleted' => [],
        default => [$this, $this->user],
    };
}
```

<a name="customizing-model-broadcasting-event-creation"></a>
#### تخصيص إنشاء حدث الـ broadcast الخاص بالـ model

قد ترغب أحيانًا في تخصيص طريقة إنشاء Laravel لحدث (event) الـ broadcast الذي يقوم عليه الـ model broadcasting. ويمكنك فعل ذلك بتعريف الدالة `newBroadcastableEvent` في الـ model في Eloquent. يجب أن تُرجع هذه الدالة نسخة (instance) من `Illuminate\Database\Eloquent\BroadcastableModelEventOccurred`:

```php
use Illuminate\Database\Eloquent\BroadcastableModelEventOccurred;

/**
 * Create a new broadcastable model event for the model.
 */
protected function newBroadcastableEvent(string $event): BroadcastableModelEventOccurred
{
    return (new BroadcastableModelEventOccurred(
        $this, $event
    ))->dontBroadcastToCurrentUser();
}
```

<a name="model-broadcasting-conventions"></a>
### اصطلاحات الـ model broadcasting

<a name="model-broadcasting-channel-conventions"></a>
#### اصطلاحات الـ channels

لعلك لاحظت أن الدالة `broadcastOn` في مثال الـ model أعلاه لم تُرجع نسخًا (instance) من `Channel`، بل أُرجعت الـ models في Eloquent مباشرةً. وإذا أرجعت الدالة `broadcastOn` في الـ model نسخة من الـ model في Eloquent (أو كانت ضمن مصفوفة (array) تُرجعها الدالة)، فسينشئ Laravel تلقائيًا نسخة private channel للـ model، مستخدمًا اسم صنف (class) الـ model ومعرّف مفتاحه الأساسي (primary key) اسمًا للـ channel.

فالـ model `App\Models\User` الذي معرّفه `id` يساوي `1` سيتحول إلى نسخة من `Illuminate\Broadcasting\PrivateChannel` باسم `App.Models.User.1`. وبالطبع، إضافةً إلى إرجاع نسخ الـ models في Eloquent من الدالة `broadcastOn` في الـ model، يمكنك إرجاع نسخ `Channel` كاملة للتحكم الكامل في أسماء الـ channels الخاصة بالـ model:

```php
use Illuminate\Broadcasting\PrivateChannel;

/**
 * Get the channels that model events should broadcast on.
 *
 * @return array<int, \Illuminate\Broadcasting\Channel>
 */
public function broadcastOn(string $event): array
{
    return [
        new PrivateChannel('user.'.$this->id)
    ];
}
```

وإذا كنت تنوي إرجاع نسخة channel صراحةً من الدالة `broadcastOn` في الـ model، فيمكنك تمرير نسخة من الـ model في Eloquent إلى الـ constructor الخاص بالـ channel. وعندها سيستخدم Laravel اصطلاحات الـ channels الخاصة بالـ models المشروحة أعلاه لتحويل الـ model في Eloquent إلى سلسلة نصية (string) تمثل اسم الـ channel:

```php
return [new Channel($this->user)];
```

وإذا احتجت إلى معرفة اسم الـ channel الخاص بـ model، فيمكنك استدعاء الدالة `broadcastChannel` على أي نسخة من الـ model. فعلى سبيل المثال، تُرجع هذه الدالة السلسلة النصية `App.Models.User.1` للـ model `App\Models\User` الذي معرّفه `id` يساوي `1`:

```php
$user->broadcastChannel();
```

<a name="model-broadcasting-event-conventions"></a>
#### اصطلاحات الأحداث

بما أن أحداث (event) الـ broadcast الخاصة بالـ models غير مرتبطة بحدث «فعلي» داخل المجلد `App\Events` في تطبيقك، فإنها تُسند إليها أسماء وpayloads بحسب اصطلاحات. واصطلاح Laravel هو عمل broadcast للحدث باسم صنف (class) الـ model، دون مساحة الأسماء (namespace)، واسم حدث الـ model الذي تسبب في الـ broadcast.

فمثلًا، سيؤدي تحديث الـ model `App\Models\Post` إلى عمل broadcast لحدث إلى تطبيق العميل (client) باسم `PostUpdated` ومعه الـ payload التالي:

```json
{
    "model": {
        "id": 1,
        "title": "My first post"
        ...
    },
    ...
    "socket": "someSocketId"
}
```

وسيؤدي حذف الـ model `App\Models\User` إلى عمل broadcast لحدث باسم `UserDeleted`.

وإذا أردت، يمكنك تعريف اسم broadcast وpayload مخصصين بإضافة الدالتين `broadcastAs` و`broadcastWith` إلى الـ model. تستقبل هاتان الدالتان اسم حدث الـ model / العملية الجارية، ما يتيح لك تخصيص اسم الحدث والـ payload الخاص به لكل عملية على الـ model. وإذا أرجعت الدالة `broadcastAs` القيمة `null`، فسيستخدم Laravel اصطلاحات أسماء أحداث الـ model broadcasting المشروحة أعلاه عند عمل broadcast للحدث:

```php
/**
 * The model event's broadcast name.
 */
public function broadcastAs(string $event): string|null
{
    return match ($event) {
        'created' => 'post.created',
        default => null,
    };
}

/**
 * Get the data to broadcast for the model.
 *
 * @return array<string, mixed>
 */
public function broadcastWith(string $event): array
{
    return match ($event) {
        'created' => ['title' => $this->title],
        default => ['model' => $this],
    };
}
```

<a name="listening-for-model-broadcasts"></a>
### الاستماع إلى عمليات الـ broadcast للـ models

بعد أن تضيف الـ trait `BroadcastsEvents` إلى الـ model وتعرّف الدالة `broadcastOn` فيه، تكون جاهزًا لبدء الاستماع إلى أحداث (event) الـ model التي يُعمل لها broadcast في تطبيق العميل (client). وقبل البدء، قد ترغب في مراجعة التوثيق الكامل حول [الاستماع إلى الأحداث](#listening-for-events).

أولًا، استخدم الدالة `private` للحصول على نسخة (instance) من channel، ثم استدعِ الدالة `listen` للاستماع إلى حدث محدد. وعادةً يجب أن يتوافق اسم الـ channel الممرَّر إلى الدالة `private` مع [اصطلاحات الـ model broadcasting](#model-broadcasting-conventions) في Laravel.

بعد الحصول على نسخة الـ channel، يمكنك استخدام الدالة `listen` للاستماع إلى حدث معيّن. وبما أن أحداث الـ model broadcasting غير مرتبطة بحدث «فعلي» داخل المجلد `App\Events` في تطبيقك، يجب أن يبدأ [اسم الحدث](#model-broadcasting-event-conventions) بالمحرف `.` للإشارة إلى أنه لا ينتمي إلى مساحة أسماء (namespace) معيّنة. ولكل حدث broadcast للـ model خاصية `model` تحتوي على جميع الخصائص (property) القابلة للـ broadcast في الـ model:

```js
Echo.private(`App.Models.User.${this.user.id}`)
    .listen('.UserUpdated', (e) => {
        console.log(e.model);
    });
```

<a name="model-broadcasts-with-react-or-vue"></a>
#### استخدام React أو Vue أو Svelte

إذا كنت تستخدم React أو Vue أو Svelte، فيمكنك استخدام الـ hook `useEchoModel` المضمّن في Laravel Echo للاستماع بسهولة إلى عمليات الـ broadcast للـ models:

```js tab=React
import { useEchoModel } from "@laravel/echo-react";

useEchoModel("App.Models.User", userId, ["UserUpdated"], (e) => {
    console.log(e.model);
});
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoModel } from "@laravel/echo-vue";

useEchoModel("App.Models.User", userId, ["UserUpdated"], (e) => {
    console.log(e.model);
});
</script>
```

```svelte tab=Svelte
<script>
import { useEchoModel } from "@laravel/echo-svelte";

useEchoModel("App.Models.User", userId, ["UserUpdated"], (e) => {
    console.log(e.model);
});
</script>
```

ويمكنك أيضًا تحديد شكل بيانات الـ payload الخاص بحدث (event) الـ model، ما يوفّر أمانًا أكبر للأنواع (type) وسهولة أكبر في التحرير:

```ts
type User = {
    id: number;
    name: string;
    email: string;
};

useEchoModel<User, "App.Models.User">("App.Models.User", userId, ["UserUpdated"], (e) => {
    console.log(e.model.id);
    console.log(e.model.name);
});
```

<a name="client-events"></a>
## أحداث العميل

> [!NOTE]
> عند استخدام [Pusher Channels](https://pusher.com/channels)، يجب أن تفعّل الخيار «Client Events» في قسم «App Settings» من [لوحة تحكم التطبيق](https://dashboard.pusher.com/) لكي تتمكن من إرسال أحداث (event) العميل (client).

قد ترغب أحيانًا في عمل broadcast لحدث إلى عملاء متصلين آخرين دون المرور بتطبيق Laravel إطلاقًا. ويمكن أن يكون ذلك مفيدًا بشكل خاص في أمور مثل إشعارات «الكتابة»، حيث تريد تنبيه مستخدمي تطبيقك بأن مستخدمًا آخر يكتب رسالة في شاشة معيّنة.

لعمل broadcast لأحداث العميل، يمكنك استخدام الدالة `whisper` من Echo:

```js tab=JavaScript
Echo.private(`chat.${roomId}`)
    .whisper('typing', {
        name: this.user.name
    });
```

```js tab=React
import { useEcho } from "@laravel/echo-react";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().whisper('typing', { name: user.name });
```

```vue tab=Vue
<script setup lang="ts">
import { useEcho } from "@laravel/echo-vue";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().whisper('typing', { name: user.name });
</script>
```

```svelte tab=Svelte
<script>
import { useEcho } from "@laravel/echo-svelte";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().whisper('typing', { name: user.name });
</script>
```

وللاستماع إلى أحداث العميل، يمكنك استخدام الدالة `listenForWhisper`:

```js tab=JavaScript
Echo.private(`chat.${roomId}`)
    .listenForWhisper('typing', (e) => {
        console.log(e.name);
    });
```

```js tab=React
import { useEcho } from "@laravel/echo-react";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().listenForWhisper('typing', (e) => {
    console.log(e.name);
});
```

```vue tab=Vue
<script setup lang="ts">
import { useEcho } from "@laravel/echo-vue";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().listenForWhisper('typing', (e) => {
    console.log(e.name);
});
</script>
```

```svelte tab=Svelte
<script>
import { useEcho } from "@laravel/echo-svelte";

const { channel } = useEcho(`chat.${roomId}`, ['update'], (e) => {
    console.log('Chat event received:', e);
});

channel().listenForWhisper('typing', (e) => {
    console.log(e.name);
});
</script>
```

<a name="notifications"></a>
## الإشعارات

بالجمع بين الـ broadcasting للأحداث (event) و[الإشعارات](/docs/{{version}}/notifications)، يمكن لتطبيق JavaScript استقبال الإشعارات الجديدة فور حدوثها دون الحاجة إلى تحديث الصفحة. وقبل البدء، احرص على قراءة التوثيق حول استخدام [الـ broadcast notification channel](/docs/{{version}}/notifications#broadcast-notifications).

بعد أن تهيّئ إشعارًا لاستخدام الـ broadcast channel، يمكنك الاستماع إلى أحداث الـ broadcast باستخدام الدالة `notification` من Echo. تذكّر أن اسم الـ channel يجب أن يطابق اسم صنف (class) الكيان الذي يستقبل الإشعارات:

```js tab=JavaScript
Echo.private(`App.Models.User.${userId}`)
    .notification((notification) => {
        console.log(notification.type);
    });
```

```js tab=React
import { useEchoModel } from "@laravel/echo-react";

const { channel } = useEchoModel('App.Models.User', userId);

channel().notification((notification) => {
    console.log(notification.type);
});
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoModel } from "@laravel/echo-vue";

const { channel } = useEchoModel('App.Models.User', userId);

channel().notification((notification) => {
    console.log(notification.type);
});
</script>
```

```svelte tab=Svelte
<script>
import { useEchoModel } from "@laravel/echo-svelte";

const { channel } = useEchoModel('App.Models.User', userId);

channel().notification((notification) => {
    console.log(notification.type);
});
</script>
```

في هذا المثال، سيستقبل الـ callback جميع الإشعارات المرسلة إلى نسخ `App\Models\User` عبر الـ channel `broadcast`. ويتضمن ملف `routes/channels.php` في تطبيقك callback لتفويض (authorization) الـ channel `App.Models.User.{id}`.

<a name="stop-listening-for-notifications"></a>
#### إيقاف الاستماع إلى الإشعارات

إذا أردت التوقف عن الاستماع إلى الإشعارات دون [مغادرة الـ channel](#leaving-a-channel)، فيمكنك استخدام الدالة `stopListeningForNotification`:

```js
const callback = (notification) => {
    console.log(notification.type);
}

// Start listening...
Echo.private(`App.Models.User.${userId}`)
    .notification(callback);

// Stop listening (callback must be the same)...
Echo.private(`App.Models.User.${userId}`)
    .stopListeningForNotification(callback);
```
