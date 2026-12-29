# البث (Broadcasting)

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
- [تعريف أحداث البث](#defining-broadcast-events)
    - [اسم البث](#broadcast-name)
    - [بيانات البث](#broadcast-data)
    - [قائمة انتظار البث](#broadcast-queue)
    - [شروط البث](#broadcast-conditions)
    - [البث ومعاملات قاعدة البيانات](#broadcasting-and-database-transactions)
- [تفويض القنوات](#authorizing-channels)
    - [تعريف دوال رد نداء التفويض](#defining-authorization-callbacks)
    - [تعريف أصناف القنوات](#defining-channel-classes)
- [بث الأحداث](#broadcasting-events)
    - [البث إلى الآخرين فقط](#only-to-others)
    - [تخصيص الاتصال](#customizing-the-connection)
    - [الأحداث المجهولة](#anonymous-events)
    - [إنقاذ عمليات البث](#rescuing-broadcasts)
- [استقبال عمليات البث](#receiving-broadcasts)
    - [الاستماع إلى الأحداث](#listening-for-events)
    - [مغادرة قناة](#leaving-a-channel)
    - [مساحات الأسماء](#namespaces)
    - [استخدام React أو Vue أو Svelte](#using-react-or-vue)
- [قنوات الحضور](#presence-channels)
    - [تفويض قنوات الحضور](#authorizing-presence-channels)
    - [الانضمام إلى قنوات الحضور](#joining-presence-channels)
    - [البث إلى قنوات الحضور](#broadcasting-to-presence-channels)
- [القنوات الخاصة المشفّرة](#encrypted-private-channels)
- [بث النماذج](#model-broadcasting)
    - [اصطلاحات بث النماذج](#model-broadcasting-conventions)
    - [الاستماع إلى عمليات بث النماذج](#listening-for-model-broadcasts)
- [أحداث العميل](#client-events)
- [الإشعارات](#notifications)

<a name="introduction"></a>
## مقدمة

في كثير من تطبيقات الويب الحديثة، تُستخدم WebSockets لبناء واجهات مستخدم فورية تتحدّث مباشرة. فعندما تتغير بيانات على الخادم، تُرسل عادةً رسالة عبر اتصال WebSocket ليعالجها العميل. وتوفّر WebSockets بديلًا أكثر كفاءة من الاستطلاع المتكرر (polling) لخادم تطبيقك لمعرفة تغيّرات البيانات التي ينبغي أن تظهر في واجهة المستخدم.

على سبيل المثال، تخيّل أن تطبيقك قادر على تصدير بيانات المستخدم إلى ملف CSV وإرساله إليه بالبريد الإلكتروني. لكن إنشاء ملف CSV هذا يستغرق عدة دقائق، فتقرر إنشاءه وإرساله بالبريد داخل [مهمة (job) في قائمة الانتظار](/docs/{{version}}/queues). وعند إنشاء الملف وإرساله إلى المستخدم، يمكننا استخدام بث الأحداث (event broadcasting) لإطلاق الحدث `App\Events\UserDataExported` الذي تستقبله شيفرة JavaScript في تطبيقنا. وبمجرد استقباله، يمكننا عرض رسالة للمستخدم تخبره بأن ملف CSV قد أُرسل إلى بريده دون أن يحتاج إلى تحديث الصفحة.

ولمساعدتك على بناء هذا النوع من الميزات، يسهّل Laravel «بث» [أحداث](/docs/{{version}}/events) Laravel في جهة الخادم عبر اتصال WebSocket. ويتيح لك بث أحداث Laravel مشاركة أسماء الأحداث والبيانات نفسها بين تطبيق Laravel في جهة الخادم وتطبيق JavaScript في جهة العميل.

المفاهيم الأساسية للبث بسيطة: يتصل العملاء بقنوات (channels) مسمّاة في الواجهة الأمامية، بينما يبث تطبيق Laravel الأحداث إلى هذه القنوات في الواجهة الخلفية. ويمكن أن تحتوي هذه الأحداث على أي بيانات إضافية تريد إتاحتها للواجهة الأمامية.

<a name="supported-drivers"></a>
#### المشغّلات المدعومة

افتراضيًا، يتضمن Laravel أربعة مشغّلات (drivers) للبث في جهة الخادم لتختار منها: [Laravel Reverb](https://reverb.laravel.com) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks).

> [!NOTE]
> قبل التعمق في بث الأحداث، تأكد من أنك قرأت توثيق Laravel حول [الأحداث والمستمعين](/docs/{{version}}/events).

<a name="quickstart"></a>
## بداية سريعة

افتراضيًا، لا يكون البث مفعّلًا في تطبيقات Laravel الجديدة. ويمكنك تفعيله باستخدام أمر Artisan `install:broadcasting`:

```shell
php artisan install:broadcasting
```

سيسألك الأمر `install:broadcasting` عن خدمة بث الأحداث التي تريد استخدامها. كما سينشئ ملف الإعدادات `config/broadcasting.php` والملف `routes/channels.php` الذي يمكنك فيه تسجيل مسارات تفويض البث ودوال رد النداء (callbacks) الخاصة بتطبيقك.

يدعم Laravel عدة مشغّلات للبث دون إعداد مسبق: [Laravel Reverb](/docs/{{version}}/reverb) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks)، إضافةً إلى مشغّل `log` للتطوير المحلي وتصحيح الأخطاء. كما يتضمن مشغّلًا باسم `null` يتيح لك تعطيل البث أثناء الاختبار. ويوجد مثال للإعدادات لكل من هذه المشغّلات في ملف الإعدادات `config/broadcasting.php`.

تُخزَّن جميع إعدادات بث الأحداث في تطبيقك داخل ملف الإعدادات `config/broadcasting.php`. لا تقلق إن لم يكن هذا الملف موجودًا في تطبيقك؛ فسيُنشأ عند تشغيل أمر Artisan `install:broadcasting`.

<a name="quickstart-next-steps"></a>
#### الخطوات التالية

بعد تفعيل بث الأحداث، تكون مستعدًا للتعرف أكثر على [تعريف أحداث البث](#defining-broadcast-events) و[الاستماع إلى الأحداث](#listening-for-events). وإذا كنت تستخدم [حزم البداية](/docs/{{version}}/starter-kits) الخاصة بـLaravel مع React أو Vue أو Svelte، فيمكنك الاستماع إلى الأحداث باستخدام [الخطاف useEcho](#using-react-or-vue) من Echo.

> [!NOTE]
> قبل بث أي حدث، يجب أن تهيّئ [عامل قائمة الانتظار (queue worker)](/docs/{{version}}/queues) وتشغّله. فبث الأحداث كله يتم عبر مهام في قائمة الانتظار حتى لا يتأثر زمن استجابة تطبيقك تأثرًا كبيرًا ببث الأحداث. ويُستثنى من ذلك مشغّل Mercure، إذ [يبث الأحداث بشكل متزامن (synchronous)](#mercure-synchronous-broadcasting) افتراضيًا.

<a name="server-side-installation"></a>
## التثبيت في جهة الخادم

للبدء في استخدام بث الأحداث في Laravel، علينا ضبط بعض الإعدادات داخل تطبيق Laravel وتثبيت بعض الحزم.

يتم بث الأحداث عبر مشغّل بث في جهة الخادم يبث أحداث Laravel بحيث يستقبلها Laravel Echo (مكتبة JavaScript) داخل متصفح العميل. لا تقلق، سنشرح كل جزء من عملية التثبيت خطوة بخطوة.

<a name="reverb"></a>
### Reverb

لتفعيل ميزات البث في Laravel بسرعة عند استخدام Reverb لبث الأحداث، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--reverb`. سيثبّت هذا الأمر حزم Composer وNPM التي يحتاجها Reverb، ويحدّث ملف `.env` في تطبيقك بالمتغيرات المناسبة:

```shell
php artisan install:broadcasting --reverb
```

<a name="reverb-manual-installation"></a>
#### التثبيت اليدوي

عند تشغيل الأمر `install:broadcasting` ستُسأل عما إذا كنت تريد تثبيت [Laravel Reverb](/docs/{{version}}/reverb). ويمكنك بالطبع تثبيت Reverb يدويًا باستخدام مدير الحزم Composer:

```shell
composer require laravel/reverb
```

بعد تثبيت الحزمة، يمكنك تشغيل أمر التثبيت الخاص بـReverb لنشر ملف الإعدادات، وإضافة متغيرات البيئة التي يحتاجها Reverb، وتفعيل بث الأحداث في تطبيقك:

```shell
php artisan reverb:install
```

يمكنك الاطلاع على تعليمات تثبيت Reverb واستخدامه بالتفصيل في [توثيق Reverb](/docs/{{version}}/reverb).

<a name="pusher-channels"></a>
### Pusher Channels

لتفعيل ميزات البث في Laravel بسرعة عند استخدام Pusher لبث الأحداث، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--pusher`. سيطلب منك هذا الأمر بيانات اعتماد Pusher، ويثبّت حزمتي Pusher SDK للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات المناسبة:

```shell
php artisan install:broadcasting --pusher
```

<a name="pusher-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Pusher يدويًا، ثبّت حزمة Pusher Channels PHP SDK باستخدام مدير الحزم Composer:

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

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل الأحداث المبثوثة في جهة العميل.

<a name="pusher-manual-installation-encrypted-private-channels"></a>
#### القنوات الخاصة المشفّرة

إذا كنت تنوي استخدام [القنوات الخاصة المشفّرة من طرف إلى طرف](#encrypted-private-channels)، فأضف الخيار `encryption_master_key_base64` الذي يحتوي على مفتاح بطول 32 بايت مرمّز بصيغة base64 إلى مصفوفة `options` في اتصال `pusher`:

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
> يشرح التوثيق أدناه كيفية استخدام Ably في وضع «التوافق مع Pusher». لكن فريق Ably يوصي بمشغّل بث وعميل Echo يتولى الفريق صيانتهما ويستفيدان من الإمكانات الفريدة التي توفرها Ably. لمزيد من المعلومات حول استخدام المشغّلات التي تصونها Ably، يرجى [مراجعة توثيق مشغّل البث الخاص بـLaravel من Ably](https://github.com/ably/laravel-broadcaster).

لتفعيل ميزات البث في Laravel بسرعة عند استخدام [Ably](https://ably.com) لبث الأحداث، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--ably`. سيطلب منك هذا الأمر بيانات اعتماد Ably، ويثبّت حزمتي Ably SDK للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات المناسبة:

```shell
php artisan install:broadcasting --ably
```

**قبل المتابعة، يجب أن تفعّل دعم بروتوكول Pusher في إعدادات تطبيقك على Ably. ويمكنك تفعيل هذه الميزة من قسم «Protocol Adapter Settings» في لوحة إعدادات تطبيق Ably.**

<a name="ably-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Ably يدويًا، ثبّت حزمة Ably PHP SDK باستخدام مدير الحزم Composer:

```shell
composer require ably/pubsub-server
```

> [!NOTE]
> تحل الحزمة `ably/pubsub-server` محل الحزمة `ably/ably-php`. فإذا كان تطبيقك يستخدم حاليًا `ably/ably-php`، فعليك استبدالها بـ`ably/pubsub-server`. وإذا كانت إعدادات Ably لديك تتضمن الخيار `environment` أو الخيار `restHost`، فعليك استبداله بالخيار `endpoint`، لأن `ably/pubsub-server` تتجاهل هذين الخيارين. لمزيد من المعلومات، راجع [دليل الترقية](https://github.com/ably/ably-pubsub-php/blob/main/UPDATING.md) الخاص بـAbly.

بعد ذلك، اضبط بيانات اعتماد Ably في ملف الإعدادات `config/broadcasting.php`. يتضمن هذا الملف مثالًا جاهزًا لإعدادات Ably يتيح لك تحديد المفتاح بسرعة. وعادةً يجب ضبط هذه القيمة عبر [متغير البيئة](/docs/{{version}}/configuration#environment-configuration) `ABLY_KEY`:

```ini
ABLY_KEY=your-ably-key
```

ثم اضبط متغير البيئة `BROADCAST_CONNECTION` على القيمة `ably` في ملف `.env` الخاص بتطبيقك:

```ini
BROADCAST_CONNECTION=ably
```

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل الأحداث المبثوثة في جهة العميل.

<a name="mercure"></a>
### Mercure

لتفعيل ميزات البث في Laravel بسرعة عند استخدام Mercure لبث الأحداث، استدعِ أمر Artisan `install:broadcasting` مع الخيار `--mercure`. سيطلب منك هذا الأمر بيانات اعتماد Mercure، ويثبّت حزمتي Mercure SDK للغتي PHP وJavaScript، ويحدّث ملف `.env` في تطبيقك بالمتغيرات المناسبة:

```shell
php artisan install:broadcasting --mercure
```

<a name="mercure-manual-installation"></a>
#### التثبيت اليدوي

لتثبيت دعم Mercure يدويًا، ثبّت مكوّن Symfony Mercure ومكتبة JWT:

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

القيمة `MERCURE_URL` هي الرابط الذي يستخدمه Laravel لنشر التحديثات، أما `MERCURE_PUBLIC_URL` فهي الرابط الذي يستخدمه العملاء في المتصفح للاشتراك. ويجب أن يُضبط مركز Mercure (hub) الخاص بك بسر JWT نفسه.

لاستخدام [القنوات الخاصة المشفّرة من طرف إلى طرف](#encrypted-private-channels)، اضبط متغير البيئة `MERCURE_ENCRYPTION_KEY` بمفتاح بطول 32 بايت:

```ini
MERCURE_ENCRYPTION_KEY=<your-32-byte-encryption-key>
```

وأخيرًا، أصبحت جاهزًا لتثبيت [Laravel Echo](#client-side-installation) وإعداده، وهو الذي سيستقبل الأحداث المبثوثة في جهة العميل.

<a name="mercure-frankenphp"></a>
#### المركز المدمج في FrankenPHP

يتضمن [FrankenPHP](https://frankenphp.dev) مركز Mercure مدمجًا. وعندما يُقدَّم تطبيقك عبر FrankenPHP، يمكنك ترك متغيري البيئة `MERCURE_URL` و`MERCURE_PUBLIC_URL` فارغين. عندها ينشر Laravel التحديثات مباشرةً إلى المركز دون أي طلب HTTP، وتشترك المتصفحات في المسار `/.well-known/mercure` على نطاق تطبيقك. وعند استخدام [Laravel Octane](/docs/{{version}}/octane)، يُضبط المركز المدمج تلقائيًا.

النشر المباشر إلى المركز المدمج ممكن فقط من الطلبات التي يقدّمها FrankenPHP. ولبث الأحداث من عمليات أخرى، مثل أوامر Artisan أو عمّال قائمة الانتظار، اضبط رابط المركز:

```ini
MERCURE_URL="${APP_URL}/.well-known/mercure"
```

<a name="mercure-synchronous-broadcasting"></a>
#### البث المتزامن

على عكس المشغّلات الأخرى، يبث مشغّل Mercure الأحداث فورًا بدلًا من وضعها في قائمة الانتظار، ولذلك لا يحتاج إلى عامل قائمة انتظار. ونشر التحديث سريع، لأن المركز يرسله إلى المشتركين بشكل غير متزامن (asynchronous). ولبث الأحداث عبر [قائمة الانتظار](#broadcast-queue) بدلًا من ذلك، اضبط متغير البيئة `MERCURE_ASYNC` على `true`:

```ini
MERCURE_ASYNC=true
```

وبما أن عمّال قائمة الانتظار ينشرون التحديثات عبر HTTP، فإن `MERCURE_ASYNC` يتطلب متغير البيئة `MERCURE_URL`. وعند استخدام المركز المدمج في FrankenPHP، اضبطه على رابط المركز، [كما هو موضح أعلاه](#mercure-frankenphp).

<a name="client-side-installation"></a>
## التثبيت في جهة العميل

<a name="client-reverb"></a>
### Reverb

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل الاشتراك في القنوات والاستماع إلى الأحداث التي يبثها مشغّل البث في جهة الخادم أمرًا سهلًا.

عند تثبيت Laravel Reverb عبر أمر Artisan `install:broadcasting`، تُضاف الشيفرة الأولية والإعدادات الخاصة بـReverb وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="reverb-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الواجهة الأمامية لتطبيقك، ثبّت أولًا حزمة `pusher-js` لأن Reverb يستخدم بروتوكول Pusher في اشتراكات WebSocket والقنوات والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة Echo جديدة في شيفرة JavaScript الخاصة بتطبيقك. ومن الأماكن المناسبة لذلك أسفل ملف `resources/js/app.js` المضمّن مع إطار عمل Laravel:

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

بعد ذلك، يجب أن تصرّف أصول (assets) تطبيقك:

```shell
npm run build
```

> [!WARNING]
> يتطلب مشغّل البث `reverb` في Laravel Echo الإصدار laravel-echo v1.16.0 أو أحدث.

<a name="client-pusher-channels"></a>
### Pusher Channels

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل الاشتراك في القنوات والاستماع إلى الأحداث التي يبثها مشغّل البث في جهة الخادم أمرًا سهلًا.

عند تثبيت دعم البث عبر أمر Artisan `install:broadcasting --pusher`، تُضاف الشيفرة الأولية والإعدادات الخاصة بـPusher وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="pusher-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الواجهة الأمامية لتطبيقك، ثبّت أولًا الحزمتين `laravel-echo` و`pusher-js` اللتين تستخدمان بروتوكول Pusher في اشتراكات WebSocket والقنوات والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة Echo جديدة في ملف `resources/js/app.js` الخاص بتطبيقك:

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

بعد ذلك، يجب أن تحدد القيم المناسبة لمتغيرات بيئة Pusher في ملف `.env` الخاص بتطبيقك. وإذا لم تكن هذه المتغيرات موجودة في ملف `.env`، فأضفها:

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

بعد أن تعدّل إعدادات Echo بما يناسب تطبيقك، يمكنك تصريف أصول تطبيقك:

```shell
npm run build
```

> [!NOTE]
> لمعرفة المزيد عن تصريف أصول JavaScript الخاصة بتطبيقك، راجع التوثيق الخاص بـ[Vite](/docs/{{version}}/vite).

<a name="using-an-existing-client-instance"></a>
#### استخدام نسخة عميل موجودة

إذا كانت لديك نسخة جاهزة ومهيّأة مسبقًا من عميل Pusher Channels وتريد أن يستخدمها Echo، فيمكنك تمريرها إلى Echo عبر خيار الإعداد `client`:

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
> يشرح التوثيق أدناه كيفية استخدام Ably في وضع «التوافق مع Pusher». لكن فريق Ably يوصي بمشغّل بث وعميل Echo يتولى الفريق صيانتهما ويستفيدان من الإمكانات الفريدة التي توفرها Ably. لمزيد من المعلومات حول استخدام المشغّلات التي تصونها Ably، يرجى [مراجعة توثيق مشغّل البث الخاص بـLaravel من Ably](https://github.com/ably/laravel-broadcaster).

[Laravel Echo](https://github.com/laravel/echo) مكتبة JavaScript تجعل الاشتراك في القنوات والاستماع إلى الأحداث التي يبثها مشغّل البث في جهة الخادم أمرًا سهلًا.

عند تثبيت دعم البث عبر أمر Artisan `install:broadcasting --ably`، تُضاف الشيفرة الأولية والإعدادات الخاصة بـAbly وEcho إلى تطبيقك تلقائيًا. لكن إذا أردت إعداد Laravel Echo يدويًا، فيمكنك ذلك باتباع التعليمات أدناه.

<a name="ably-client-manual-installation"></a>
#### التثبيت اليدوي

لإعداد Laravel Echo يدويًا في الواجهة الأمامية لتطبيقك، ثبّت أولًا الحزمتين `laravel-echo` و`pusher-js` اللتين تستخدمان بروتوكول Pusher في اشتراكات WebSocket والقنوات والرسائل:

```shell
npm install --save-dev laravel-echo pusher-js
```

**قبل المتابعة، يجب أن تفعّل دعم بروتوكول Pusher في إعدادات تطبيقك على Ably. ويمكنك تفعيل هذه الميزة من قسم «Protocol Adapter Settings» في لوحة إعدادات تطبيق Ably.**

بعد تثبيت Echo، تكون جاهزًا لإنشاء نسخة Echo جديدة في ملف `resources/js/app.js` الخاص بتطبيقك:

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

ربما لاحظت أن إعدادات Ably Echo لدينا تشير إلى متغير البيئة `VITE_ABLY_PUBLIC_KEY`. يجب أن تكون قيمة هذا المتغير هي مفتاح Ably العام لديك. والمفتاح العام هو الجزء من مفتاح Ably الذي يسبق المحرف `:`.

بعد أن تعدّل إعدادات Echo بما يناسب احتياجاتك، يمكنك تصريف أصول تطبيقك:

```shell
npm run dev
```

> [!NOTE]
> لمعرفة المزيد عن تصريف أصول JavaScript الخاصة بتطبيقك، راجع التوثيق الخاص بـ[Vite](/docs/{{version}}/vite).

<a name="client-mercure"></a>
### Mercure

لاستخدام Mercure مع Laravel Echo، ثبّت الحزمة `laravel-echo`:

```shell
npm install --save-dev laravel-echo
```

بعد ذلك، أنشئ نسخة Echo مع مشغّل البث `mercure`. القيمة الافتراضية للخيار `host` هي `/.well-known/mercure` على الأصل (origin) الحالي:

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

عرّف رابط المركز (hub) في ملف `.env` الخاص بك:

```ini
VITE_MERCURE_HUB_URL="${MERCURE_PUBLIC_URL}"
```

<a name="concept-overview"></a>
## نظرة عامة على المفاهيم

يتيح لك بث الأحداث في Laravel بث أحداث Laravel في جهة الخادم إلى تطبيق JavaScript في جهة العميل باستخدام نهج قائم على المشغّلات. ويأتي Laravel حاليًا مع مشغّلات [Laravel Reverb](https://reverb.laravel.com) و[Pusher Channels](https://pusher.com/channels) و[Ably](https://ably.com) و[Mercure](https://mercure.rocks). ويمكن استهلاك الأحداث بسهولة في جهة العميل باستخدام حزمة JavaScript [Laravel Echo](#client-side-installation).

تُبث الأحداث عبر «قنوات»، ويمكن تحديدها على أنها عامة أو خاصة. يمكن لأي زائر لتطبيقك الاشتراك في قناة عامة دون أي مصادقة أو تفويض؛ أما للاشتراك في قناة خاصة، فيجب أن يكون المستخدم مصادَقًا عليه ومفوَّضًا بالاستماع إلى تلك القناة.

<a name="using-example-application"></a>
### استخدام تطبيق تجريبي

قبل التعمق في كل مكوّن من مكوّنات بث الأحداث، لنلقِ نظرة عامة عالية المستوى باستخدام متجر تجارة إلكترونية مثالًا.

لنفترض أن في تطبيقنا صفحة تتيح للمستخدمين عرض حالة شحن طلباتهم. ولنفترض أيضًا أن الحدث `OrderShipmentStatusUpdated` يُطلق عندما يعالج التطبيق تحديثًا لحالة الشحن:

```php
use App\Events\OrderShipmentStatusUpdated;

OrderShipmentStatusUpdated::dispatch($order);
```

<a name="the-shouldbroadcast-interface"></a>
#### الواجهة `ShouldBroadcast`

عندما يعرض المستخدم أحد طلباته، لا نريده أن يضطر إلى تحديث الصفحة لرؤية تحديثات الحالة. بل نريد بث التحديثات إلى التطبيق فور إنشائها. لذلك علينا تمييز الحدث `OrderShipmentStatusUpdated` بالواجهة (interface) `ShouldBroadcast`. سيوجّه ذلك Laravel إلى بث الحدث عند إطلاقه:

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

تتطلب الواجهة `ShouldBroadcast` أن يعرّف حدثنا التابع `broadcastOn`. وهذا التابع مسؤول عن إرجاع القنوات التي يجب أن يُبث الحدث عليها. وتحتوي أصناف الأحداث المولَّدة على هيكل فارغ لهذا التابع بالفعل، لذا لا نحتاج إلا إلى ملء تفاصيله. نريد أن يتمكن منشئ الطلب وحده من رؤية تحديثات الحالة، لذلك سنبث الحدث على قناة خاصة مرتبطة بالطلب:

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

وإذا أردت أن يُبث الحدث على عدة قنوات، فيمكنك إرجاع مصفوفة `array` بدلًا من ذلك:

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
#### تفويض القنوات

تذكّر أن المستخدمين يجب أن يكونوا مفوَّضين بالاستماع إلى القنوات الخاصة. يمكننا تعريف قواعد تفويض القنوات في ملف `routes/channels.php` الخاص بتطبيقنا. في هذا المثال، علينا التحقق من أن أي مستخدم يحاول الاستماع إلى القناة الخاصة `orders.1` هو فعلًا منشئ الطلب:

```php
use App\Models\Order;
use App\Models\User;

Broadcast::channel('orders.{orderId}', function (User $user, int $orderId) {
    return $user->id === Order::findOrNew($orderId)->user_id;
});
```

يقبل التابع `channel` وسيطين: اسم القناة، ودالة رد نداء تُرجع `true` أو `false` لتحدد ما إذا كان المستخدم مفوَّضًا بالاستماع إلى القناة.

تستقبل جميع دوال رد نداء التفويض المستخدم المصادَق عليه حاليًا وسيطًا أول، وأي معاملات محرف بديل (wildcard) إضافية وسائط لاحقة. في هذا المثال، نستخدم العنصر النائب `{orderId}` للإشارة إلى أن جزء «المعرّف» في اسم القناة محرف بديل.

<a name="listening-for-event-broadcasts"></a>
#### الاستماع إلى الأحداث المبثوثة

بعد ذلك، لم يتبقَّ إلا الاستماع إلى الحدث في تطبيق JavaScript. ويمكننا فعل ذلك باستخدام [Laravel Echo](#client-side-installation). تجعل خطافات React وVue وSvelte المدمجة في Laravel Echo البدء أمرًا بسيطًا، وافتراضيًا ستُضمَّن جميع الخصائص العامة للحدث في الحدث المبثوث:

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
## تعريف أحداث البث

لإخبار Laravel بأن حدثًا معيّنًا يجب بثه، عليك تنفيذ (implement) الواجهة `Illuminate\Contracts\Broadcasting\ShouldBroadcast` في صنف الحدث. وهذه الواجهة مستورَدة بالفعل في جميع أصناف الأحداث التي يولّدها إطار العمل، فيمكنك إضافتها بسهولة إلى أي من أحداثك.

تتطلب الواجهة `ShouldBroadcast` أن تنفّذ تابعًا واحدًا هو `broadcastOn`. يجب أن يُرجع التابع `broadcastOn` قناة أو مصفوفة قنوات يُبث الحدث عليها. ويجب أن تكون القنوات نسخًا من `Channel` أو `PrivateChannel` أو `PresenceChannel`. تمثّل نسخ `Channel` قنوات عامة يمكن لأي مستخدم الاشتراك فيها، بينما تمثّل `PrivateChannels` و`PresenceChannels` قنوات خاصة تتطلب [تفويض القناة](#authorizing-channels):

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

بعد تنفيذ الواجهة `ShouldBroadcast`، لا تحتاج إلا إلى [إطلاق الحدث](/docs/{{version}}/events) كما تفعل عادةً. وبمجرد إطلاقه، ستبث [مهمة في قائمة الانتظار](/docs/{{version}}/queues) الحدثَ تلقائيًا باستخدام مشغّل البث الذي حددته.

<a name="broadcast-name"></a>
### اسم البث

افتراضيًا، سيبث Laravel الحدث باستخدام اسم صنف الحدث. لكن يمكنك تخصيص اسم البث بتعريف التابع `broadcastAs` في الحدث:

```php
/**
 * The event's broadcast name.
 */
public function broadcastAs(): string
{
    return 'server.created';
}
```

إذا خصّصت اسم البث باستخدام التابع `broadcastAs`، فتأكد من تسجيل المستمع مع محرف `.` في البداية. سيوجّه ذلك Echo إلى عدم إضافة مساحة أسماء التطبيق (namespace) في بداية اسم الحدث:

```js
.listen('.server.created', function (e) {
    // ...
});
```

<a name="broadcast-data"></a>
### بيانات البث

عند بث حدث، تُسلسَل جميع خصائصه العامة `public` تلقائيًا وتُبث على أنها حمولة (payload) الحدث، ما يتيح لك الوصول إلى أي من بياناته العامة من تطبيق JavaScript. فعلى سبيل المثال، إذا كان لحدثك خاصية عامة واحدة هي `$user` تحتوي على نموذج Eloquent، فستكون حمولة بث الحدث:

```json
{
    "user": {
        "id": 1,
        "name": "Patrick Stewart"
        ...
    }
}
```

لكن إذا أردت تحكمًا أدق في حمولة البث، فيمكنك إضافة التابع `broadcastWith` إلى حدثك. يجب أن يُرجع هذا التابع مصفوفة البيانات التي تريد بثها على أنها حمولة الحدث:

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
### قائمة انتظار البث

افتراضيًا، يوضع كل حدث بث في قائمة الانتظار الافتراضية لاتصال قائمة الانتظار الافتراضي المحدد في ملف الإعدادات `queue.php`. ويمكنك تخصيص اتصال قائمة الانتظار واسمها اللذين يستخدمهما مشغّل البث عبر سمتي PHP (attributes) `Connection` و`Queue` في صنف الحدث:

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

أو يمكنك تخصيص اسم قائمة الانتظار بتعريف التابع `broadcastQueue` في حدثك:

```php
/**
 * The name of the queue on which to place the broadcasting job.
 */
public function broadcastQueue(): string
{
    return 'default';
}
```

وإذا أردت أن تستخدم جميع أحداث البث لديك قائمة الانتظار نفسها دون تخصيص كل صنف حدث، فيمكنك بدلًا من ذلك [توجيه العقد (contract) `ShouldBroadcast` إلى قائمة انتظار](/docs/{{version}}/queues#queue-routing).

وإذا أردت بث الحدث باستخدام قائمة الانتظار `sync` بدلًا من مشغّل قائمة الانتظار الافتراضي، فيمكنك تنفيذ الواجهة `ShouldBroadcastNow` بدلًا من `ShouldBroadcast`:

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
### شروط البث

قد ترغب أحيانًا في بث الحدث فقط إذا تحقق شرط معيّن. ويمكنك تعريف هذه الشروط بإضافة التابع `broadcastWhen` إلى صنف الحدث:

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
#### البث ومعاملات قاعدة البيانات

عندما تُطلق أحداث البث داخل معاملات (transactions) قاعدة البيانات، قد تعالجها قائمة الانتظار قبل اعتماد المعاملة (commit). وعندما يحدث ذلك، قد لا تنعكس بعد في قاعدة البيانات أي تحديثات أجريتها على النماذج أو سجلات قاعدة البيانات أثناء المعاملة. كما قد لا تكون النماذج أو السجلات التي أُنشئت داخل المعاملة موجودة في قاعدة البيانات. وإذا كان حدثك يعتمد على هذه النماذج، فقد تحدث أخطاء غير متوقعة عند معالجة المهمة التي تبث الحدث.

وإذا كان خيار الإعداد `after_commit` في اتصال قائمة الانتظار لديك مضبوطًا على `false`، فلا يزال بإمكانك تحديد أن حدث بث معيّنًا يجب إطلاقه بعد اعتماد جميع معاملات قاعدة البيانات المفتوحة، وذلك بتنفيذ الواجهة `ShouldDispatchAfterCommit` في صنف الحدث:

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
> لمعرفة المزيد عن طرق معالجة هذه المشكلات، راجع التوثيق الخاص بـ[المهام في قائمة الانتظار ومعاملات قاعدة البيانات](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="authorizing-channels"></a>
## تفويض القنوات

تتطلب القنوات الخاصة أن تتحقق من أن المستخدم المصادَق عليه حاليًا يستطيع فعلًا الاستماع إلى القناة. ويتم ذلك بإرسال طلب HTTP إلى تطبيق Laravel يتضمن اسم القناة، وترك التطبيق يحدد ما إذا كان بإمكان المستخدم الاستماع إلى تلك القناة. وعند استخدام [Laravel Echo](#client-side-installation)، يُرسل طلب HTTP الخاص بتفويض الاشتراك في القنوات الخاصة تلقائيًا.

عند تثبيت البث، يحاول Laravel تسجيل المسار `/broadcasting/auth` تلقائيًا لمعالجة طلبات التفويض. وإذا فشل Laravel في تسجيل هذه المسارات تلقائيًا، فيمكنك تسجيلها يدويًا في ملف `/bootstrap/app.php` الخاص بتطبيقك:

```php
->withRouting(
    web: __DIR__.'/../routes/web.php',
    channels: __DIR__.'/../routes/channels.php',
    health: '/up',
)
```

<a name="defining-authorization-callbacks"></a>
### تعريف دوال رد نداء التفويض

بعد ذلك، علينا تعريف المنطق الذي يحدد فعليًا ما إذا كان بإمكان المستخدم المصادَق عليه حاليًا الاستماع إلى قناة معيّنة. ويتم ذلك في ملف `routes/channels.php` الذي أنشأه أمر Artisan `install:broadcasting`. في هذا الملف، يمكنك استخدام التابع `Broadcast::channel` لتسجيل دوال رد نداء تفويض القنوات:

```php
use App\Models\User;

Broadcast::channel('orders.{orderId}', function (User $user, int $orderId) {
    return $user->id === Order::findOrNew($orderId)->user_id;
});
```

يقبل التابع `channel` وسيطين: اسم القناة، ودالة رد نداء تُرجع `true` أو `false` لتحدد ما إذا كان المستخدم مفوَّضًا بالاستماع إلى القناة.

تستقبل جميع دوال رد نداء التفويض المستخدم المصادَق عليه حاليًا وسيطًا أول، وأي معاملات محرف بديل إضافية وسائط لاحقة. في هذا المثال، نستخدم العنصر النائب `{orderId}` للإشارة إلى أن جزء «المعرّف» في اسم القناة محرف بديل.

يمكنك عرض قائمة دوال رد نداء تفويض البث في تطبيقك باستخدام أمر Artisan `channel:list`:

```shell
php artisan channel:list
```

<a name="authorization-callback-model-binding"></a>
#### ربط النماذج في دوال رد نداء التفويض

مثل مسارات HTTP، يمكن لمسارات القنوات أيضًا الاستفادة من [ربط النماذج بالمسارات (route model binding)](/docs/{{version}}/routing#route-model-binding) الضمني والصريح. فمثلًا، بدلًا من استقبال معرّف الطلب نصًا أو رقمًا، يمكنك طلب نسخة فعلية من النموذج `Order`:

```php
use App\Models\Order;
use App\Models\User;

Broadcast::channel('orders.{order}', function (User $user, Order $order) {
    return $user->id === $order->user_id;
});
```

> [!WARNING]
> على عكس ربط النماذج بمسارات HTTP، لا يدعم ربط النماذج في القنوات [تحديد نطاق الربط الضمني للنماذج](/docs/{{version}}/routing#implicit-model-binding-scoping) تلقائيًا. لكن نادرًا ما تكون هذه مشكلة، لأن معظم القنوات يمكن تحديد نطاقها بالاعتماد على المفتاح الأساسي الفريد لنموذج واحد.

<a name="authorization-callback-authentication"></a>
#### مصادقة دوال رد نداء التفويض

تصادق قنوات البث الخاصة وقنوات الحضور (presence) على المستخدم الحالي عبر حارس (guard) المصادقة الافتراضي في تطبيقك. وإذا لم يكن المستخدم مصادَقًا عليه، يُرفض تفويض القناة تلقائيًا ولا تُنفَّذ دالة رد نداء التفويض أبدًا. لكن يمكنك عند الحاجة إسناد عدة حراس مخصصين لمصادقة الطلب الوارد:

```php
Broadcast::channel('channel', function () {
    // ...
}, ['guards' => ['web', 'admin']]);
```

<a name="defining-channel-classes"></a>
### تعريف أصناف القنوات

إذا كان تطبيقك يستهلك قنوات كثيرة ومختلفة، فقد يصبح ملف `routes/channels.php` ضخمًا. لذلك، بدلًا من استخدام الدوال المغلقة (closures) لتفويض القنوات، يمكنك استخدام أصناف القنوات. ولتوليد صنف قناة، استخدم أمر Artisan `make:channel`. سيضع هذا الأمر صنف القناة الجديد في المجلد `App/Broadcasting`.

```shell
php artisan make:channel OrderChannel
```

بعد ذلك، سجّل قناتك في ملف `routes/channels.php`:

```php
use App\Broadcasting\OrderChannel;

Broadcast::channel('orders.{order}', OrderChannel::class);
```

وأخيرًا، يمكنك وضع منطق تفويض قناتك في التابع `join` داخل صنف القناة. سيحتوي هذا التابع على المنطق نفسه الذي كنت ستضعه عادةً في الدالة المغلقة الخاصة بتفويض القناة. ويمكنك أيضًا الاستفادة من ربط النماذج في القنوات:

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
> مثل كثير من الأصناف الأخرى في Laravel، تُستخرج أصناف القنوات تلقائيًا من [حاوية الخدمات (service container)](/docs/{{version}}/container). لذلك يمكنك تحديد نوع (type-hint) أي تبعيات تحتاجها قناتك في دالتها البانية (constructor).

<a name="broadcasting-events"></a>
## بث الأحداث

بعد أن تعرّف حدثًا وتميّزه بالواجهة `ShouldBroadcast`، لا تحتاج إلا إلى إطلاقه باستخدام تابع الإطلاق (dispatch) الخاص بالحدث. سيلاحظ مُطلِق الأحداث (dispatcher) أن الحدث مميّز بالواجهة `ShouldBroadcast` فيضعه في قائمة الانتظار لبثه:

```php
use App\Events\OrderShipmentStatusUpdated;

OrderShipmentStatusUpdated::dispatch($order);
```

<a name="only-to-others"></a>
### البث إلى الآخرين فقط

عند بناء تطبيق يستخدم بث الأحداث، قد تحتاج أحيانًا إلى بث حدث إلى جميع المشتركين في قناة معيّنة باستثناء المستخدم الحالي. ويمكنك فعل ذلك باستخدام الدالة المساعدة `broadcast` والتابع `toOthers`:

```php
use App\Events\OrderShipmentStatusUpdated;

broadcast(new OrderShipmentStatusUpdated($update))->toOthers();
```

لفهم الحالات التي قد تريد فيها استخدام التابع `toOthers` بشكل أفضل، لنتخيل تطبيق قائمة مهام يمكن للمستخدم فيه إنشاء مهمة جديدة بإدخال اسمها. ولإنشاء المهمة، قد يرسل تطبيقك طلبًا إلى الرابط `/task` الذي يبث حدث إنشاء المهمة ويُرجع تمثيلًا للمهمة الجديدة بصيغة JSON. وعندما يتلقى تطبيق JavaScript الاستجابة من نقطة النهاية (end-point)، قد يُدرج المهمة الجديدة مباشرةً في قائمة المهام هكذا:

```js
axios.post('/task', task)
    .then((response) => {
        this.tasks.push(response.data);
    });
```

لكن تذكّر أننا نبث أيضًا حدث إنشاء المهمة. وإذا كان تطبيق JavaScript يستمع إلى هذا الحدث أيضًا لإضافة المهام إلى القائمة، فستظهر مهام مكررة في قائمتك: واحدة من نقطة النهاية وأخرى من البث. ويمكنك حل ذلك باستخدام التابع `toOthers` لتوجيه مشغّل البث إلى عدم بث الحدث إلى المستخدم الحالي.

> [!WARNING]
> يجب أن يستخدم حدثك السمة (trait) `Illuminate\Broadcasting\InteractsWithSockets` لكي تتمكن من استدعاء التابع `toOthers`.

<a name="only-to-others-configuration"></a>
#### الإعدادات

عند تهيئة نسخة من Laravel Echo، يُسند معرّف مقبس (socket ID) إلى الاتصال. وإذا كنت تستخدم نسخة [Axios](https://github.com/axios/axios) عامة لإرسال طلبات HTTP من تطبيق JavaScript، فسيُرفق معرّف المقبس تلقائيًا بكل طلب صادر على هيئة ترويسة `X-Socket-ID`. ثم عند استدعاء التابع `toOthers`، سيستخرج Laravel معرّف المقبس من الترويسة ويوجّه مشغّل البث إلى عدم البث إلى أي اتصال يحمل معرّف المقبس هذا.

وإذا كنت لا تستخدم نسخة Axios عامة، فعليك إعداد تطبيق JavaScript يدويًا لإرسال الترويسة `X-Socket-ID` مع جميع الطلبات الصادرة. ويمكنك الحصول على معرّف المقبس باستخدام التابع `Echo.socketId`:

```js
var socketId = Echo.socketId();
```

<a name="customizing-the-connection"></a>
### تخصيص الاتصال

إذا كان تطبيقك يتعامل مع عدة اتصالات بث وتريد بث حدث باستخدام مشغّل بث غير الافتراضي، فيمكنك تحديد الاتصال الذي يُدفع إليه الحدث باستخدام التابع `via`:

```php
use App\Events\OrderShipmentStatusUpdated;

broadcast(new OrderShipmentStatusUpdated($update))->via('pusher');
```

أو يمكنك تحديد اتصال بث الحدث باستدعاء التابع `broadcastVia` داخل الدالة البانية للحدث. لكن قبل ذلك، تأكد من أن صنف الحدث يستخدم السمة (trait) `InteractsWithBroadcasting`:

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

قد ترغب أحيانًا في بث حدث بسيط إلى الواجهة الأمامية لتطبيقك دون إنشاء صنف حدث مخصص. ولتسهيل ذلك، تتيح لك الواجهة الساكنة (facade) `Broadcast` بث «أحداث مجهولة»:

```php
Broadcast::on('orders.'.$order->id)->send();
```

سيبث المثال أعلاه الحدث التالي:

```json
{
    "event": "AnonymousEvent",
    "data": "[]",
    "channel": "orders.1"
}
```

وباستخدام التابعين `as` و`with`، يمكنك تخصيص اسم الحدث وبياناته:

```php
Broadcast::on('orders.'.$order->id)
    ->as('OrderPlaced')
    ->with($order)
    ->send();
```

سيبث المثال أعلاه حدثًا كالتالي:

```json
{
    "event": "OrderPlaced",
    "data": "{ id: 1, total: 100 }",
    "channel": "orders.1"
}
```

وإذا أردت بث الحدث المجهول على قناة خاصة أو قناة حضور، فيمكنك استخدام التابعين `private` و`presence`:

```php
Broadcast::private('orders.'.$order->id)->send();
Broadcast::presence('channels.'.$channel->id)->send();
```

يؤدي بث حدث مجهول باستخدام التابع `send` إلى إرسال الحدث إلى [قائمة الانتظار](/docs/{{version}}/queues) في تطبيقك لمعالجته. لكن إذا أردت بث الحدث فورًا، فيمكنك استخدام التابع `sendNow`:

```php
Broadcast::on('orders.'.$order->id)->sendNow();
```

ولبث الحدث إلى جميع مشتركي القناة باستثناء المستخدم المصادَق عليه حاليًا، يمكنك استدعاء التابع `toOthers`:

```php
Broadcast::on('orders.'.$order->id)
    ->toOthers()
    ->send();
```

<a name="rescuing-broadcasts"></a>
### إنقاذ عمليات البث

عندما يكون خادم قائمة الانتظار غير متاح، أو يواجه Laravel خطأً أثناء بث حدث، يُرمى استثناء يتسبب عادةً في أن يرى المستخدم النهائي خطأً في التطبيق. وبما أن بث الأحداث غالبًا ما يكون مكمّلًا للوظائف الأساسية لتطبيقك، يمكنك منع هذه الاستثناءات من إفساد تجربة المستخدم بتنفيذ الواجهة `ShouldRescue` في أحداثك.

الأحداث التي تنفّذ الواجهة `ShouldRescue` تستخدم تلقائيًا [الدالة المساعدة rescue](/docs/{{version}}/helpers#method-rescue) في Laravel أثناء محاولات البث. وتلتقط هذه الدالة أي استثناءات، وتبلّغ بها معالج الاستثناءات في تطبيقك لتسجيلها، وتتيح للتطبيق مواصلة التنفيذ بشكل طبيعي دون مقاطعة سير عمل المستخدم:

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
## استقبال عمليات البث

<a name="listening-for-events"></a>
### الاستماع إلى الأحداث

بعد أن [تثبّت Laravel Echo وتنشئ منه نسخة](#client-side-installation)، تكون جاهزًا لبدء الاستماع إلى الأحداث المبثوثة من تطبيق Laravel. أولًا، استخدم التابع `channel` للحصول على نسخة من قناة، ثم استدعِ التابع `listen` للاستماع إلى حدث محدد:

```js
Echo.channel(`orders.${this.order.id}`)
    .listen('OrderShipmentStatusUpdated', (e) => {
        console.log(e.order.name);
    });
```

وإذا أردت الاستماع إلى الأحداث على قناة خاصة، فاستخدم التابع `private` بدلًا من ذلك. ويمكنك مواصلة تسلسل استدعاءات التابع `listen` للاستماع إلى عدة أحداث على قناة واحدة:

```js
Echo.private(`orders.${this.order.id}`)
    .listen(/* ... */)
    .listen(/* ... */)
    .listen(/* ... */);
```

<a name="stop-listening-for-events"></a>
#### إيقاف الاستماع إلى الأحداث

إذا أردت التوقف عن الاستماع إلى حدث معيّن دون [مغادرة القناة](#leaving-a-channel)، فيمكنك استخدام التابع `stopListening`:

```js
Echo.private(`orders.${this.order.id}`)
    .stopListening('OrderShipmentStatusUpdated');
```

<a name="leaving-a-channel"></a>
### مغادرة قناة

لمغادرة قناة، يمكنك استدعاء التابع `leaveChannel` على نسخة Echo لديك:

```js
Echo.leaveChannel(`orders.${this.order.id}`);
```

وإذا أردت مغادرة قناة مع قنواتها الخاصة وقنوات الحضور المرتبطة بها، فيمكنك استدعاء التابع `leave`:

```js
Echo.leave(`orders.${this.order.id}`);
```
<a name="namespaces"></a>
### مساحات الأسماء

ربما لاحظت في الأمثلة أعلاه أننا لم نحدد مساحة الأسماء `App\Events` الكاملة لأصناف الأحداث. وذلك لأن Echo يفترض تلقائيًا أن الأحداث موجودة في مساحة الأسماء `App\Events`. لكن يمكنك ضبط مساحة الأسماء الجذرية عند إنشاء نسخة Echo بتمرير خيار الإعداد `namespace`:

```js
window.Echo = new Echo({
    broadcaster: 'pusher',
    // ...
    namespace: 'App.Other.Namespace'
});
```

أو يمكنك إضافة `.` في بداية أسماء أصناف الأحداث عند الاشتراك فيها باستخدام Echo. سيتيح لك ذلك تحديد اسم الصنف المؤهَّل بالكامل دائمًا:

```js
Echo.channel('orders')
    .listen('.Namespace\\Event\\Class', (e) => {
        // ...
    });
```

<a name="using-react-or-vue"></a>
### استخدام React أو Vue أو Svelte

يتضمن Laravel Echo خطافات (hooks) لـReact وVue وSvelte تجعل الاستماع إلى الأحداث أمرًا سهلًا. للبدء، استدعِ الخطاف `useEcho` الذي يُستخدم للاستماع إلى الأحداث الخاصة. وسيغادر الخطاف `useEcho` القنوات تلقائيًا عند إزالة المكوّن (component) المستهلِك له من الصفحة:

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

يمكنك الاستماع إلى عدة أحداث بتمرير مصفوفة من الأحداث إلى `useEcho`:

```js
useEcho(
    `orders.${orderId}`,
    ["OrderShipmentStatusUpdated", "OrderShipped"],
    (e) => {
        console.log(e.order);
    },
);
```

ويمكنك أيضًا تحديد شكل بيانات حمولة الحدث المبثوث، ما يوفّر أمانًا أكبر للأنواع وسهولة أكبر في التحرير:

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

سيغادر الخطاف `useEcho` القنوات تلقائيًا عند إزالة المكوّن المستهلِك له؛ لكن يمكنك الاستفادة من الدوال المُرجعة لإيقاف الاستماع إلى القنوات أو بدئه يدويًا من الشيفرة عند الحاجة:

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
#### الاتصال بالقنوات العامة

للاتصال بقناة عامة، يمكنك استخدام الخطاف `useEchoPublic`:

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
#### الاتصال بقنوات الحضور

للاتصال بقناة حضور، يمكنك استخدام الخطاف `useEchoPresence`:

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

يمكنك الحصول على حالة اتصال WebSocket الحالية باستخدام الخطاف `useConnectionStatus`، وهو يوفّر حالة تفاعلية تتحدث تلقائيًا عند تغيّر حالة الاتصال:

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

- `connected` - تم الاتصال بخادم WebSocket بنجاح.
- `connecting` - محاولة الاتصال الأولى جارية.
- `reconnecting` - تجري محاولة إعادة الاتصال بعد انقطاع.
- `disconnected` - غير متصل ولا تجري محاولة لإعادة الاتصال.
- `failed` - فشل الاتصال ولن تُعاد المحاولة.

</div>

<a name="react-vue-socket-id"></a>
#### معرّف المقبس (Socket ID)

يمكنك الحصول على معرّف مقبس WebSocket الحالي باستخدام الخطاف `useSocketId`، وهو يوفّر قيمة تفاعلية تتحدث تلقائيًا عندما يُعاد الاتصال بمعرّف مقبس جديد:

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
## قنوات الحضور

تبني قنوات الحضور (presence channels) على أمان القنوات الخاصة، وتضيف ميزة معرفة من هم المشتركون في القناة. وهذا يسهّل بناء ميزات تعاونية قوية في التطبيقات، مثل إشعار المستخدمين عندما يشاهد مستخدم آخر الصفحة نفسها، أو عرض قائمة المتواجدين في غرفة محادثة.

<a name="authorizing-presence-channels"></a>
### تفويض قنوات الحضور

جميع قنوات الحضور هي أيضًا قنوات خاصة؛ ولذلك يجب أن يكون المستخدمون [مفوَّضين بالوصول إليها](#authorizing-channels). لكن عند تعريف دوال رد نداء التفويض لقنوات الحضور، لا تُرجع `true` إذا كان المستخدم مفوَّضًا بالانضمام إلى القناة. بل يجب أن تُرجع مصفوفة بيانات عن المستخدم.

ستُتاح البيانات التي تُرجعها دالة رد نداء التفويض لمستمعي أحداث قناة الحضور في تطبيق JavaScript. وإذا لم يكن المستخدم مفوَّضًا بالانضمام إلى قناة الحضور، فيجب أن تُرجع `false` أو `null`:

```php
use App\Models\User;

Broadcast::channel('chat.{roomId}', function (User $user, int $roomId) {
    if ($user->canJoinRoom($roomId)) {
        return ['id' => $user->id, 'name' => $user->name];
    }
});
```

<a name="joining-presence-channels"></a>
### الانضمام إلى قنوات الحضور

للانضمام إلى قناة حضور، يمكنك استخدام التابع `join` من Echo. يُرجع التابع `join` تنفيذًا (implementation) للصنف `PresenceChannel` يتيح لك، إضافةً إلى التابع `listen`، الاشتراك في الأحداث `here` و`joining` و`leaving`.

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

تُنفَّذ دالة رد النداء `here` فور الانضمام إلى القناة بنجاح، وتستقبل مصفوفة تحتوي على معلومات جميع المستخدمين الآخرين المشتركين حاليًا في القناة. ويُنفَّذ التابع `joining` عندما ينضم مستخدم جديد إلى القناة، بينما يُنفَّذ التابع `leaving` عندما يغادر مستخدم القناة. ويُنفَّذ التابع `error` عندما تُرجع نقطة نهاية المصادقة رمز حالة HTTP غير 200، أو عند حدوث مشكلة في تحليل JSON المُرجَع.

<a name="broadcasting-to-presence-channels"></a>
### البث إلى قنوات الحضور

يمكن لقنوات الحضور استقبال الأحداث مثل القنوات العامة أو الخاصة. وبأخذ غرفة محادثة مثالًا، قد نريد بث أحداث `NewMessage` إلى قناة الحضور الخاصة بالغرفة. ولفعل ذلك، سنُرجع نسخة من `PresenceChannel` من التابع `broadcastOn` في الحدث:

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

وكما في الأحداث الأخرى، يمكنك استخدام الدالة المساعدة `broadcast` والتابع `toOthers` لاستثناء المستخدم الحالي من استقبال البث:

```php
broadcast(new NewMessage($message));

broadcast(new NewMessage($message))->toOthers();
```

وكما هو معتاد في أنواع الأحداث الأخرى، يمكنك الاستماع إلى الأحداث المرسلة إلى قنوات الحضور باستخدام التابع `listen` من Echo:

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
## القنوات الخاصة المشفّرة

تضمن القنوات الخاصة أن المستخدمين المفوَّضين فقط يمكنهم الاستماع إلى القناة. لكن بيانات الحدث نفسها لا تزال تمر عبر خدمة البث لديك نصًا عاديًا غير مشفّر. وعند استخدام Pusher Channels أو Mercure، يمكنك استخدام قنوات خاصة مشفّرة من طرف إلى طرف بحيث لا يتمكن من قراءة بيانات الحدث إلا تطبيقك والعملاء المفوَّضون.

للبدء، اضبط مفتاح تشفير لـ[Pusher Channels](#pusher-manual-installation) أو [Mercure](#mercure-manual-installation). ثم أرجع نسخة من `EncryptedPrivateChannel` من التابع `broadcastOn` في حدثك:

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

تُفوَّض القنوات الخاصة المشفّرة تمامًا مثل القنوات الخاصة، لذا فإن دالة رد نداء التفويض `orders.{orderId}` في ملف `routes/channels.php` الخاص بتطبيقك ستفوّض أيضًا القناة المشفّرة `orders.1`.

وفي تطبيق JavaScript، يمكنك الاشتراك في القناة باستخدام التابع `encryptedPrivate` من Echo:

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
## بث النماذج

> [!NOTE]
> قبل قراءة التوثيق التالي حول بث النماذج، نوصيك بالتعرف على المفاهيم العامة لخدمات بث النماذج في Laravel، وكيفية إنشاء أحداث البث والاستماع إليها يدويًا.

من الشائع بث الأحداث عند إنشاء [نماذج Eloquent](/docs/{{version}}/eloquent) في تطبيقك أو تحديثها أو حذفها. ويمكن إنجاز ذلك بسهولة بالطبع عبر [تعريف أحداث مخصصة لتغيّرات حالة نموذج Eloquent](/docs/{{version}}/eloquent#events) وتمييز هذه الأحداث بالواجهة `ShouldBroadcast`.

لكن إذا كنت لا تستخدم هذه الأحداث لأي غرض آخر في تطبيقك، فقد يكون إنشاء أصناف أحداث لغرض بثها فقط أمرًا مرهقًا. ولمعالجة ذلك، يتيح لك Laravel الإشارة إلى أن نموذج Eloquent يجب أن يبث تغيّرات حالته تلقائيًا.

للبدء، يجب أن يستخدم نموذج Eloquent السمة (trait) `Illuminate\Database\Eloquent\BroadcastsEvents`. إضافةً إلى ذلك، يجب أن يعرّف النموذج التابع `broadcastOn` الذي يُرجع مصفوفة القنوات التي يجب أن تُبث عليها أحداث النموذج:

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

بمجرد أن يستخدم نموذجك هذه السمة (trait) ويعرّف قنوات البث، سيبدأ ببث الأحداث تلقائيًا عند إنشاء نسخة من النموذج أو تحديثها أو حذفها أو نقلها إلى المحذوفات (trashed) أو استعادتها.

إضافةً إلى ذلك، ربما لاحظت أن التابع `broadcastOn` يستقبل الوسيط النصي `$event`. يحتوي هذا الوسيط على نوع الحدث الذي وقع على النموذج، وستكون قيمته `created` أو `updated` أو `deleted` أو `trashed` أو `restored`. وبفحص قيمة هذا المتغير، يمكنك تحديد القنوات (إن وُجدت) التي يجب أن يبث النموذج عليها عند حدث معيّن:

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
#### تخصيص إنشاء حدث بث النموذج

قد ترغب أحيانًا في تخصيص طريقة إنشاء Laravel لحدث البث الذي يقوم عليه بث النموذج. ويمكنك فعل ذلك بتعريف التابع `newBroadcastableEvent` في نموذج Eloquent. يجب أن يُرجع هذا التابع نسخة من `Illuminate\Database\Eloquent\BroadcastableModelEventOccurred`:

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
### اصطلاحات بث النماذج

<a name="model-broadcasting-channel-conventions"></a>
#### اصطلاحات القنوات

لعلك لاحظت أن التابع `broadcastOn` في مثال النموذج أعلاه لم يُرجع نسخًا من `Channel`، بل أُرجعت نماذج Eloquent مباشرةً. وإذا أرجع التابع `broadcastOn` في نموذجك نسخة من نموذج Eloquent (أو كانت ضمن مصفوفة يُرجعها التابع)، فسينشئ Laravel تلقائيًا نسخة قناة خاصة للنموذج، مستخدمًا اسم صنف النموذج ومعرّف مفتاحه الأساسي اسمًا للقناة.

فالنموذج `App\Models\User` الذي معرّفه `id` يساوي `1` سيتحول إلى نسخة من `Illuminate\Broadcasting\PrivateChannel` باسم `App.Models.User.1`. وبالطبع، إضافةً إلى إرجاع نسخ نماذج Eloquent من التابع `broadcastOn` في نموذجك، يمكنك إرجاع نسخ `Channel` كاملة للتحكم الكامل في أسماء قنوات النموذج:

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

وإذا كنت تنوي إرجاع نسخة قناة صراحةً من التابع `broadcastOn` في نموذجك، فيمكنك تمرير نسخة من نموذج Eloquent إلى الدالة البانية للقناة. وعندها سيستخدم Laravel اصطلاحات قنوات النماذج المشروحة أعلاه لتحويل نموذج Eloquent إلى سلسلة نصية تمثل اسم القناة:

```php
return [new Channel($this->user)];
```

وإذا احتجت إلى معرفة اسم قناة نموذج، فيمكنك استدعاء التابع `broadcastChannel` على أي نسخة من النموذج. فعلى سبيل المثال، يُرجع هذا التابع السلسلة النصية `App.Models.User.1` للنموذج `App\Models\User` الذي معرّفه `id` يساوي `1`:

```php
$user->broadcastChannel();
```

<a name="model-broadcasting-event-conventions"></a>
#### اصطلاحات الأحداث

بما أن أحداث بث النماذج غير مرتبطة بحدث «فعلي» داخل المجلد `App\Events` في تطبيقك، فإنها تُسند إليها أسماء وحمولات بحسب اصطلاحات. واصطلاح Laravel هو بث الحدث باسم صنف النموذج (دون مساحة الأسماء) واسم حدث النموذج الذي تسبب في البث.

فمثلًا، سيؤدي تحديث النموذج `App\Models\Post` إلى بث حدث إلى تطبيق العميل باسم `PostUpdated` ومعه الحمولة التالية:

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

وسيؤدي حذف النموذج `App\Models\User` إلى بث حدث باسم `UserDeleted`.

وإذا أردت، يمكنك تعريف اسم بث وحمولة مخصصين بإضافة التابعين `broadcastAs` و`broadcastWith` إلى نموذجك. يستقبل هذان التابعان اسم حدث النموذج / العملية الجارية، ما يتيح لك تخصيص اسم الحدث وحمولته لكل عملية على النموذج. وإذا أرجع التابع `broadcastAs` القيمة `null`، فسيستخدم Laravel اصطلاحات أسماء أحداث بث النماذج المشروحة أعلاه عند بث الحدث:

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
### الاستماع إلى عمليات بث النماذج

بعد أن تضيف السمة (trait) `BroadcastsEvents` إلى نموذجك وتعرّف التابع `broadcastOn` فيه، تكون جاهزًا لبدء الاستماع إلى أحداث النموذج المبثوثة في تطبيق العميل. وقبل البدء، قد ترغب في مراجعة التوثيق الكامل حول [الاستماع إلى الأحداث](#listening-for-events).

أولًا، استخدم التابع `private` للحصول على نسخة من قناة، ثم استدعِ التابع `listen` للاستماع إلى حدث محدد. وعادةً يجب أن يتوافق اسم القناة الممرَّر إلى التابع `private` مع [اصطلاحات بث النماذج](#model-broadcasting-conventions) في Laravel.

بعد الحصول على نسخة القناة، يمكنك استخدام التابع `listen` للاستماع إلى حدث معيّن. وبما أن أحداث بث النماذج غير مرتبطة بحدث «فعلي» داخل المجلد `App\Events` في تطبيقك، يجب أن يبدأ [اسم الحدث](#model-broadcasting-event-conventions) بالمحرف `.` للإشارة إلى أنه لا ينتمي إلى مساحة أسماء معيّنة. ولكل حدث بث نموذج خاصية `model` تحتوي على جميع الخصائص القابلة للبث في النموذج:

```js
Echo.private(`App.Models.User.${this.user.id}`)
    .listen('.UserUpdated', (e) => {
        console.log(e.model);
    });
```

<a name="model-broadcasts-with-react-or-vue"></a>
#### استخدام React أو Vue أو Svelte

إذا كنت تستخدم React أو Vue أو Svelte، فيمكنك استخدام الخطاف `useEchoModel` المضمّن في Laravel Echo للاستماع بسهولة إلى عمليات بث النماذج:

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

ويمكنك أيضًا تحديد شكل بيانات حمولة حدث النموذج، ما يوفّر أمانًا أكبر للأنواع وسهولة أكبر في التحرير:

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
> عند استخدام [Pusher Channels](https://pusher.com/channels)، يجب أن تفعّل الخيار «Client Events» في قسم «App Settings» من [لوحة تحكم التطبيق](https://dashboard.pusher.com/) لكي تتمكن من إرسال أحداث العميل.

قد ترغب أحيانًا في بث حدث إلى عملاء متصلين آخرين دون المرور بتطبيق Laravel إطلاقًا. ويمكن أن يكون ذلك مفيدًا بشكل خاص في أمور مثل إشعارات «الكتابة»، حيث تريد تنبيه مستخدمي تطبيقك بأن مستخدمًا آخر يكتب رسالة في شاشة معيّنة.

لبث أحداث العميل، يمكنك استخدام التابع `whisper` من Echo:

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

وللاستماع إلى أحداث العميل، يمكنك استخدام التابع `listenForWhisper`:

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

بالجمع بين بث الأحداث و[الإشعارات](/docs/{{version}}/notifications)، يمكن لتطبيق JavaScript استقبال الإشعارات الجديدة فور حدوثها دون الحاجة إلى تحديث الصفحة. وقبل البدء، احرص على قراءة التوثيق حول استخدام [قناة إشعارات البث](/docs/{{version}}/notifications#broadcast-notifications).

بعد أن تهيّئ إشعارًا لاستخدام قناة البث، يمكنك الاستماع إلى أحداث البث باستخدام التابع `notification` من Echo. تذكّر أن اسم القناة يجب أن يطابق اسم صنف الكيان الذي يستقبل الإشعارات:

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

في هذا المثال، ستستقبل دالة رد النداء جميع الإشعارات المرسلة إلى نسخ `App\Models\User` عبر القناة `broadcast`. ويتضمن ملف `routes/channels.php` في تطبيقك دالة رد نداء لتفويض القناة `App.Models.User.{id}`.

<a name="stop-listening-for-notifications"></a>
#### إيقاف الاستماع إلى الإشعارات

إذا أردت التوقف عن الاستماع إلى الإشعارات دون [مغادرة القناة](#leaving-a-channel)، فيمكنك استخدام التابع `stopListeningForNotification`:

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
