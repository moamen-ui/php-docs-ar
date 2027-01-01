# Laravel Reverb

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [بيانات اعتماد التطبيق](#application-credentials)
    - [الأصول المسموح بها](#allowed-origins)
    - [تطبيقات إضافية](#additional-applications)
    - [SSL](#ssl)
- [تشغيل الخادم](#running-server)
    - [تصحيح الأخطاء](#debugging)
    - [إعادة التشغيل](#restarting)
- [المراقبة](#monitoring)
- [تشغيل Reverb في بيئة الإنتاج](#production)
    - [الملفات المفتوحة](#open-files)
    - [حلقة الأحداث](#event-loop)
    - [خادم الويب](#web-server)
    - [المنافذ](#ports)
    - [إدارة العمليات](#process-management)
    - [التوسع](#scaling)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Reverb](https://github.com/laravel/reverb) اتصالات WebSocket فورية وسريعة جدًا وقابلة للتوسع لتطبيق Laravel الخاص بك مباشرةً، ويتكامل بسلاسة مع مجموعة أدوات [broadcast الأحداث (event)](/docs/{{version}}/broadcasting) الموجودة في Laravel.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Reverb باستخدام أمر Artisan المسمّى `install:broadcasting`:

```shell
php artisan install:broadcasting
```

<a name="configuration"></a>
## الإعدادات

خلف الكواليس، ينفّذ أمر Artisan المسمّى `install:broadcasting` الأمرَ `reverb:install`، الذي يثبّت Reverb بمجموعة معقولة من خيارات الإعدادات الافتراضية. إذا أردت تغيير أي إعداد، فيمكنك ذلك بتعديل متغيرات البيئة (environment variable) الخاصة بـ Reverb أو بتعديل ملف الإعدادات `config/reverb.php`.

<a name="application-credentials"></a>
### بيانات اعتماد التطبيق

لإنشاء اتصال مع Reverb، يجب تبادل مجموعة من بيانات اعتماد «التطبيق» الخاصة بـ Reverb بين العميل (client) والخادم (server). تُضبط هذه البيانات على الخادم وتُستخدم للتحقق من الطلب (request) القادم من العميل. يمكنك تعريف هذه البيانات باستخدام متغيرات البيئة (environment variable) التالية:

```ini
REVERB_APP_ID=my-app-id
REVERB_APP_KEY=my-app-key
REVERB_APP_SECRET=my-app-secret
```

<a name="allowed-origins"></a>
### الأصول المسموح بها

يمكنك أيضًا تحديد الأصول (origin) التي يجوز أن تصدر منها طلبات (request) العملاء (client)، وذلك بتعديل قيمة الإعداد `allowed_origins` داخل قسم `apps` في ملف الإعدادات `config/reverb.php`. سيُرفض أي طلب يأتي من أصل غير مدرج في الأصول المسموح بها. يمكنك السماح بجميع الأصول باستخدام `*`:

```php
'apps' => [
    [
        'app_id' => 'my-app-id',
        'allowed_origins' => ['laravel.com'],
        // ...
    ]
]
```

<a name="additional-applications"></a>
### تطبيقات إضافية

عادةً يوفّر Reverb خادم (server) WebSocket للتطبيق الذي ثُبّت فيه. لكن من الممكن خدمة أكثر من تطبيق باستخدام تثبيت واحد من Reverb.

على سبيل المثال، قد ترغب في الإبقاء على تطبيق Laravel واحد يوفّر عبر Reverb اتصالات WebSocket لعدة تطبيقات. يمكن تحقيق ذلك بتعريف عدة عناصر في `apps` داخل ملف الإعدادات `config/reverb.php` الخاص بتطبيقك:

```php
'apps' => [
    [
        'app_id' => 'my-app-one',
        // ...
    ],
    [
        'app_id' => 'my-app-two',
        // ...
    ],
],
```

<a name="ssl"></a>
### SSL

في معظم الحالات، يتولى خادم الويب (server) الأمامي (Nginx وغيره) معالجة اتصالات WebSocket الآمنة قبل تمرير الطلب (request) عبر وكيل إلى خادم Reverb.

ومع ذلك، قد يكون من المفيد أحيانًا، كما هو الحال أثناء التطوير المحلي، أن يتولى خادم Reverb الاتصالات الآمنة مباشرةً. إذا كنت تستخدم ميزة المواقع الآمنة في [Laravel Herd](https://herd.laravel.com)، أو تستخدم [Laravel Valet](/docs/{{version}}/valet) وقد نفّذت [أمر secure](/docs/{{version}}/valet#securing-sites) على تطبيقك، فيمكنك استخدام شهادة Herd / Valet المولّدة لموقعك لتأمين اتصالات Reverb. ولفعل ذلك، اضبط متغير البيئة `REVERB_HOST` على اسم المضيف الخاص بموقعك، أو مرّر اسم المضيف صراحةً عبر الخيار المخصص له عند تشغيل خادم Reverb:

```shell
php artisan reverb:start --host="0.0.0.0" --port=8080 --hostname="laravel.test"
```

بما أن نطاقات Herd وValet تُحلّ إلى `localhost`، فإن تنفيذ الأمر أعلاه سيجعل خادم Reverb متاحًا عبر بروتوكول WebSocket الآمن (`wss`) على العنوان `wss://laravel.test:8080`.

يمكنك أيضًا اختيار شهادة يدويًا بتعريف خيارات `tls` في ملف الإعدادات `config/reverb.php` الخاص بتطبيقك. ضمن مصفوفة (array) خيارات `tls`، يمكنك تقديم أي من الخيارات التي تدعمها [خيارات سياق SSL في PHP](https://www.php.net/manual/en/context.ssl.php):

```php
'options' => [
    'tls' => [
        'local_cert' => '/path/to/cert.pem'
    ],
],
```

<a name="running-server"></a>
## تشغيل الخادم

يمكن تشغيل خادم (server) Reverb باستخدام أمر Artisan المسمّى `reverb:start`:

```shell
php artisan reverb:start
```

افتراضيًا، يبدأ خادم Reverb على العنوان `0.0.0.0:8080`، مما يجعله متاحًا من جميع واجهات الشبكة.

إذا احتجت إلى تحديد مضيف أو منفذ مخصص، فيمكنك ذلك عبر الخيارين `--host` و`--port` عند تشغيل الخادم:

```shell
php artisan reverb:start --host=127.0.0.1 --port=9000
```

بدلًا من ذلك، يمكنك تعريف متغيري البيئة `REVERB_SERVER_HOST` و`REVERB_SERVER_PORT` في ملف الإعدادات `.env` الخاص بتطبيقك.

يجب ألا تخلط بين متغيري البيئة `REVERB_SERVER_HOST` و`REVERB_SERVER_PORT` ومتغيري `REVERB_HOST` و`REVERB_PORT`. فالأولان يحدّدان المضيف والمنفذ اللذين يعمل عليهما خادم Reverb نفسه، بينما يخبر الثانيان Laravel بالجهة التي يُرسل إليها رسائل الـ broadcast. فعلى سبيل المثال، في بيئة الإنتاج، يمكنك توجيه الطلبات (request) القادمة إلى اسم مضيف Reverb العام على المنفذ `443` نحو خادم Reverb الذي يعمل على `0.0.0.0:8080`. في هذه الحالة ستُعرَّف متغيرات البيئة (environment variable) على النحو التالي:

```ini
REVERB_SERVER_HOST=0.0.0.0
REVERB_SERVER_PORT=8080

REVERB_HOST=ws.laravel.com
REVERB_PORT=443
```

<a name="debugging"></a>
### تصحيح الأخطاء

لتحسين الأداء، لا يُخرج Reverb أي معلومات لتصحيح الأخطاء افتراضيًا. إذا أردت رؤية stream البيانات المارّة عبر خادم (server) Reverb، فيمكنك تمرير الخيار `--debug` إلى أمر `reverb:start`:

```shell
php artisan reverb:start --debug
```

<a name="restarting"></a>
### إعادة التشغيل

بما أن Reverb عملية طويلة التشغيل، فلن تنعكس التغييرات في شيفرتك إلا بإعادة تشغيل الخادم (server) عبر أمر Artisan المسمّى `reverb:restart`.

يضمن أمر `reverb:restart` إنهاء جميع الاتصالات بسلاسة قبل إيقاف الخادم. وإذا كنت تشغّل Reverb عبر مدير عمليات مثل Supervisor، فسيعيد مدير العمليات تشغيل الخادم تلقائيًا بعد إنهاء جميع الاتصالات:

```shell
php artisan reverb:restart
```

<a name="monitoring"></a>
## المراقبة

يمكن مراقبة Reverb عبر التكامل مع [Laravel Pulse](/docs/{{version}}/pulse). بتفعيل تكامل Reverb مع Pulse، يمكنك تتبّع عدد الاتصالات والرسائل التي يعالجها خادمك (server).

لتفعيل التكامل، تأكد أولًا من [تثبيت Pulse](/docs/{{version}}/pulse#installation). ثم أضف أيًّا من المسجِّلات (recorder) الخاصة بـ Reverb إلى ملف الإعدادات `config/pulse.php` في تطبيقك:

```php
use Laravel\Reverb\Pulse\Recorders\ReverbConnections;
use Laravel\Reverb\Pulse\Recorders\ReverbMessages;

'recorders' => [
    ReverbConnections::class => [
        'sample_rate' => 1,
    ],

    ReverbMessages::class => [
        'sample_rate' => 1,
    ],

    // ...
],
```

بعد ذلك، أضف بطاقات Pulse الخاصة بكل مسجِّل إلى [لوحة معلومات Pulse](/docs/{{version}}/pulse#dashboard-customization):

```blade
<x-pulse>
    <livewire:reverb.connections cols="full" />
    <livewire:reverb.messages cols="full" />
    ...
</x-pulse>
```

يُسجَّل نشاط الاتصالات عبر الاستطلاع الدوري (polling) للتحديثات الجديدة. ولضمان عرض هذه المعلومات بشكل صحيح في لوحة معلومات Pulse، يجب تشغيل عملية `pulse:check` الخلفية (daemon) على خادم Reverb. وإذا كنت تشغّل Reverb ضمن إعداد [موسّع أفقيًا](#scaling)، فيجب تشغيل هذه العملية على أحد خوادمك فقط.

<a name="production"></a>
## تشغيل Reverb في بيئة الإنتاج

نظرًا إلى أن خوادم (server) WebSocket طويلة التشغيل بطبيعتها، قد تحتاج إلى إجراء بعض التحسينات على خادمك وبيئة الاستضافة لضمان قدرة خادم Reverb على التعامل بفعالية مع العدد الأمثل من الاتصالات وفق الموارد المتاحة على خادمك.

> [!NOTE]
> توفّر [Laravel Cloud](https://cloud.laravel.com) بنية WebSocket تحتية مُدارة بالكامل تعمل بعناقيد Laravel Reverb، مما يتيح لك توسيع تطبيقاتك المعتمدة على Reverb وإطلاقها دون إدارة البنية التحتية.

<a name="open-files"></a>
### الملفات المفتوحة

يُحتفظ بكل اتصال WebSocket في الذاكرة إلى أن يقطعه العميل (client) أو الخادم (server). في بيئات Unix والبيئات الشبيهة بها، يُمثَّل كل اتصال بملف. لكن غالبًا ما توجد حدود لعدد الملفات المفتوحة المسموح بها على مستوى نظام التشغيل وعلى مستوى التطبيق.

<a name="operating-system"></a>
#### نظام التشغيل

على نظام تشغيل مبني على Unix، يمكنك معرفة العدد المسموح به من الملفات المفتوحة باستخدام الأمر `ulimit`:

```shell
ulimit -n
```

يعرض هذا الأمر حدود الملفات المفتوحة المسموح بها لمختلف المستخدمين. يمكنك تعديل هذه القيم بتحرير الملف `/etc/security/limits.conf`. فعلى سبيل المثال، يبدو رفع الحد الأقصى للملفات المفتوحة إلى 10,000 للمستخدم `forge` على النحو التالي:

```ini
# /etc/security/limits.conf
forge        soft  nofile  10000
forge        hard  nofile  10000
```

<a name="event-loop"></a>
### حلقة الأحداث

خلف الكواليس، يستخدم Reverb حلقة أحداث (event loop) من ReactPHP لإدارة اتصالات WebSocket على الخادم (server). افتراضيًا تعمل هذه الحلقة بواسطة `stream_select`، التي لا تتطلب أي امتدادات إضافية. غير أن `stream_select` تقتصر عادةً على 1,024 ملفًا مفتوحًا. لذلك، إذا كنت تخطط للتعامل مع أكثر من 1,000 اتصال في الوقت نفسه (concurrent)، فستحتاج إلى استخدام حلقة أحداث بديلة لا تخضع للقيود نفسها.

سيتحول Reverb تلقائيًا إلى حلقة تعمل بالامتداد `ext-uv` عندما يكون متاحًا. يمكن تثبيت هذا الامتداد لـ PHP عبر PECL:

```shell
pecl install uv
```

<a name="web-server"></a>
### خادم الويب

في معظم الحالات، يعمل Reverb على منفذ غير مواجه للويب على خادمك (server). لذلك، ولتوجيه حركة المرور إلى Reverb، يجب أن تُعدّ وكيلًا عكسيًا (reverse proxy). بافتراض أن Reverb يعمل على المضيف `0.0.0.0` والمنفذ `8080` وأن خادمك يستخدم خادم الويب Nginx، يمكن تعريف وكيل عكسي لخادم Reverb باستخدام إعدادات موقع Nginx التالية:

```nginx
server {
    ...

    location / {
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header Scheme $scheme;
        proxy_set_header SERVER_PORT $server_port;
        proxy_set_header REMOTE_ADDR $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";

        proxy_pass http://0.0.0.0:8080;
    }

    ...
}
```

> [!WARNING]
> يستمع Reverb إلى اتصالات WebSocket على المسار `/app` ويعالج طلبات (request) API على المسار `/apps`. يجب أن تتأكد من أن خادم الويب الذي يعالج طلبات Reverb قادر على خدمة عنواني URI هذين. وإذا كنت تستخدم [Laravel Forge](https://forge.laravel.com) لإدارة خوادمك، فسيُهيَّأ خادم Reverb لديك بشكل صحيح افتراضيًا.

تُضبط خوادم الويب عادةً لتحديد عدد الاتصالات المسموح بها منعًا لتحميل الخادم فوق طاقته. ولرفع عدد الاتصالات المسموح بها على خادم الويب Nginx إلى 10,000، يجب تحديث القيمتين `worker_rlimit_nofile` و`worker_connections` في ملف `nginx.conf`:

```nginx
user forge;
worker_processes auto;
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;
worker_rlimit_nofile 10000;

events {
  worker_connections 10000;
  multi_accept on;
}
```

يسمح الإعداد أعلاه بتشغيل ما يصل إلى 10,000 worker في Nginx لكل عملية. إضافةً إلى ذلك، يضبط هذا الإعداد حد الملفات المفتوحة في Nginx على 10,000.

<a name="ports"></a>
### المنافذ

تضع أنظمة التشغيل المبنية على Unix عادةً حدًا لعدد المنافذ التي يمكن فتحها على الخادم. يمكنك رؤية النطاق المسموح به حاليًا عبر الأمر التالي:

```shell
cat /proc/sys/net/ipv4/ip_local_port_range
# 32768	60999
```

يوضح الناتج أعلاه أن الخادم (server) يستطيع التعامل مع 28,231 اتصالًا كحد أقصى (60,999 - 32,768)، لأن كل اتصال يتطلب منفذًا حرًا. ورغم أننا نوصي بـ[التوسع الأفقي](#scaling) لزيادة عدد الاتصالات المسموح بها، يمكنك أيضًا زيادة عدد المنافذ المفتوحة المتاحة بتحديث نطاق المنافذ المسموح به في ملف الإعدادات `/etc/sysctl.conf` على خادمك.

<a name="process-management"></a>
### إدارة العمليات

في معظم الحالات، يجب أن تستخدم مدير عمليات مثل Supervisor لضمان استمرار عمل خادم (server) Reverb. وإذا كنت تستخدم Supervisor لتشغيل Reverb، فيجب أن تحدّث الإعداد `minfds` في ملف `supervisor.conf` على خادمك لضمان قدرة Supervisor على فتح الملفات اللازمة للتعامل مع الاتصالات بخادم Reverb:

```ini
[supervisord]
...
minfds=10000
```

<a name="scaling"></a>
### التوسع

إذا احتجت إلى التعامل مع عدد من الاتصالات أكبر مما يتيحه خادم (server) واحد، فيمكنك توسيع خادم Reverb أفقيًا. وبالاستفادة من إمكانات publish / subscribe في Redis، يستطيع Reverb إدارة الاتصالات عبر عدة خوادم. فعندما يتلقى أحد خوادم Reverb في تطبيقك رسالة، يستخدم الخادم Redis لنشر الرسالة الواردة إلى جميع الخوادم الأخرى.

لتفعيل التوسع الأفقي، يجب أن تضبط متغير البيئة `REVERB_SCALING_ENABLED` على `true` في ملف الإعدادات `.env` الخاص بتطبيقك:

```env
REVERB_SCALING_ENABLED=true
```

بعد ذلك، يجب أن يكون لديك خادم Redis مركزي مخصص تتواصل معه جميع خوادم Reverb. سيستخدم Reverb [اتصال Redis الافتراضي المُعدّ لتطبيقك](/docs/{{version}}/redis#configuration) لنشر الرسائل إلى جميع خوادم Reverb لديك.

بعد تفعيل خيار التوسع في Reverb وإعداد خادم Redis، يمكنك ببساطة استدعاء أمر `reverb:start` على عدة خوادم قادرة على التواصل مع خادم Redis. ويجب وضع خوادم Reverb هذه خلف موازن حمل (load balancer) يوزّع الطلبات (request) الواردة بالتساوي بين الخوادم.

<a name="events"></a>
## الأحداث

يعمل Reverb dispatch لأحداث (event) داخلية خلال دورة الحياة (lifecycle) الخاصة بالاتصال ومعالجة الرسائل. يمكنك [الاستماع إلى هذه الأحداث](/docs/{{version}}/events) لتنفيذ إجراءات عند إدارة الاتصالات أو تبادل الرسائل.

يعمل Reverb dispatch للأحداث التالية:

#### `Laravel\Reverb\Events\ChannelCreated`

يُعمل dispatch له عند إنشاء channel. يحدث هذا عادةً عندما يعمل أول اتصال subscribe في channel معيّن. يتلقى الحدث (event) نسخة `Laravel\Reverb\Protocols\Pusher\Channel`.

#### `Laravel\Reverb\Events\ChannelRemoved`

يُعمل dispatch له عند إزالة channel. يحدث هذا عادةً عندما يلغي آخر اتصال الـ subscribe في channel. يتلقى الحدث (event) نسخة `Laravel\Reverb\Protocols\Pusher\Channel`.

#### `Laravel\Reverb\Events\ConnectionPruned`

يُعمل dispatch له عندما يقلّم الخادم (server) اتصالًا قديمًا (stale). يتلقى الحدث (event) نسخة `Laravel\Reverb\Contracts\Connection`.

#### `Laravel\Reverb\Events\MessageReceived`

يُعمل dispatch له عند استلام رسالة من اتصال عميل (client). يتلقى الحدث (event) نسخة `Laravel\Reverb\Contracts\Connection` والسلسلة النصية (string) الخام `$message`.

#### `Laravel\Reverb\Events\MessageSent`

يُعمل dispatch له عند إرسال رسالة إلى اتصال عميل (client). يتلقى الحدث (event) نسخة `Laravel\Reverb\Contracts\Connection` والسلسلة النصية (string) الخام `$message`.
