# النشر

- [مقدمة](#introduction)
- [متطلبات الخادم](#server-requirements)
    - [متطلبات Laravel من PHP](#laravel-php-requirements)
- [إعدادات الخادم](#server-configuration)
    - [Nginx](#nginx)
    - [FrankenPHP](#frankenphp)
    - [صلاحيات المجلدات](#directory-permissions)
- [التحسين](#optimization)
    - [حفظ الإعدادات في الـ cache](#optimizing-configuration-loading)
    - [حفظ الأحداث في الـ cache](#caching-events)
    - [حفظ الـ routes في الـ cache](#optimizing-route-loading)
    - [حفظ الـ views في الـ cache](#optimizing-view-loading)
- [إعادة تحميل الخدمات](#reloading-services)
- [وضع التصحيح](#debug-mode)
- [الـ route الخاص بفحص الصحة](#the-health-route)
- [النشر باستخدام Laravel Cloud أو Forge](#deploying-with-cloud-or-forge)

<a name="introduction"></a>
## مقدمة

عندما تكون مستعدًا لنشر تطبيق Laravel الخاص بك في بيئة الإنتاج، فهناك أمور مهمة يمكنك فعلها لضمان عمل تطبيقك بأعلى كفاءة ممكنة. سنتناول في هذا المستند نقاط بداية جيدة للتأكد من نشر تطبيق Laravel بالشكل الصحيح.

<a name="server-requirements"></a>
## متطلبات الخادم

<a name="laravel-php-requirements"></a>
### متطلبات Laravel من PHP

يتطلب Laravel 13 الإصدار 8.3 من PHP أو أحدث. يجب أن يعمل على خادمك (server) إصدار مدعوم من PHP، وأن تتوفر فيه امتدادات PHP التي يحتاج إليها إطار العمل (framework) Laravel.

الحد الأدنى من متطلبات PHP في Laravel 13 هو:

<div class="content-list" markdown="1">

- PHP >= 8.3

</div>

يتطلب Laravel أيضًا امتدادات PHP التالية:

<div class="content-list" markdown="1">

- امتداد Ctype لـ PHP
- امتداد cURL لـ PHP
- امتداد DOM لـ PHP
- امتداد Fileinfo لـ PHP
- امتداد Filter لـ PHP
- امتداد Hash لـ PHP
- امتداد Mbstring لـ PHP
- امتداد OpenSSL لـ PHP
- امتداد PCRE لـ PHP
- امتداد PDO لـ PHP
- امتداد Session لـ PHP
- امتداد Tokenizer لـ PHP
- امتداد XML لـ PHP

</div>

يمكنك التحقق من إصدار PHP المثبّت على خادمك باستخدام:

```shell
php -v
```

يجب أن يكون إصدار PHP لديك 8.3 أو أحدث لتشغيل Laravel 13.

<a name="server-configuration"></a>
## إعدادات الخادم

<a name="nginx"></a>
### Nginx

إذا كنت تنشر تطبيقك على خادم (server) يعمل بـ Nginx، فيمكنك استخدام ملف الإعدادات التالي نقطة بداية لإعداد خادم الويب. ومن المرجّح أن يحتاج هذا الملف إلى تخصيص بحسب إعدادات خادمك. **إذا كنت تريد مساعدة في إدارة خادمك، ففكّر في استخدام منصة Laravel مُدارة بالكامل مثل [Laravel Cloud](https://cloud.laravel.com).**

تأكّد، كما في الإعدادات أدناه، من أن خادم الويب يوجّه جميع الطلبات (request) إلى الملف `public/index.php` في تطبيقك. لا تحاول أبدًا نقل الملف `index.php` إلى جذر مشروعك، لأن تشغيل التطبيق من جذر المشروع سيكشف كثيرًا من ملفات الإعدادات الحساسة للإنترنت العام:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name example.com;
    root /srv/example.com/public;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_buffer_size 32k;
        fastcgi_buffers 8 32k;
        fastcgi_busy_buffers_size 64k;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ \.php$ {
        return 404;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

<a name="frankenphp"></a>
### FrankenPHP

يمكن أيضًا استخدام [FrankenPHP](https://frankenphp.dev/) لتشغيل تطبيقات Laravel. FrankenPHP خادم (server) تطبيقات PHP حديث مكتوب بلغة Go. ولتشغيل تطبيق Laravel باستخدام FrankenPHP، يكفي أن تستدعي الأمر `php-server`:

```shell
frankenphp php-server -r public/
```

وللاستفادة من ميزات أكثر قوة يدعمها FrankenPHP، مثل تكامله مع [Laravel Octane](/docs/{{version}}/octane) ودعم HTTP/3 والضغط الحديث وإمكانية حزم تطبيقات Laravel في ملفات تنفيذية مستقلة، راجع [توثيق Laravel](https://frankenphp.dev/docs/laravel/) في موقع FrankenPHP.

<a name="directory-permissions"></a>
### صلاحيات المجلدات

سيحتاج Laravel إلى الكتابة في المجلدين `bootstrap/cache` و`storage`، لذا تأكّد من أن مالك عملية خادم (server) الويب يملك صلاحية (permission) الكتابة فيهما.

<a name="optimization"></a>
## التحسين

عند نشر تطبيقك في بيئة الإنتاج، توجد ملفات متنوعة ينبغي حفظها في الـ cache، منها الإعدادات والأحداث (event) والـ routes والـ views. يوفّر Laravel أمر Artisan واحدًا مريحًا هو `optimize` يحفظ كل هذه الملفات في الـ cache. ويُستحسن عادةً استدعاء هذا الأمر ضمن عملية نشر تطبيقك:

```shell
php artisan optimize
```

يمكن استخدام `optimize:clear` لإزالة جميع ملفات الـ cache التي أنشأها الأمر `optimize`، إضافةً إلى جميع المفاتيح في الـ cache driver الافتراضي:

```shell
php artisan optimize:clear
```

سنناقش في الأقسام التالية كل أمر تحسين على حدة من الأوامر التي ينفّذها الأمر `optimize`.

<a name="optimizing-configuration-loading"></a>
### حفظ الإعدادات في الـ cache

عند نشر تطبيقك في بيئة الإنتاج، ينبغي أن تتأكد من تشغيل أمر Artisan المسمى `config:cache` أثناء عملية النشر:

```shell
php artisan config:cache
```

يدمج هذا الأمر جميع ملفات الإعدادات في Laravel في ملف واحد محفوظ في الـ cache، مما يقلّل كثيرًا عدد مرات وصول إطار العمل (framework) إلى نظام الملفات عند تحميل قيم الإعدادات.

> [!WARNING]
> إذا نفّذت الأمر `config:cache` أثناء عملية النشر، فتأكّد من أنك تستدعي الدالة `env` من داخل ملفات الإعدادات فقط. فبعد حفظ الإعدادات في الـ cache لن يُحمَّل ملف `.env`، وسيُرجع كل استدعاء للدالة `env` لمتغيرات `.env` القيمة `null`.

<a name="caching-events"></a>
### حفظ الأحداث في الـ cache

ينبغي أن تحفظ في الـ cache، أثناء عملية النشر، خريطة ربط الأحداث (event) بالـ listeners التي يكتشفها تطبيقك تلقائيًا. ويمكنك ذلك باستدعاء أمر Artisan المسمى `event:cache` أثناء النشر:

```shell
php artisan event:cache
```

<a name="optimizing-route-loading"></a>
### حفظ الـ routes في الـ cache

إذا كنت تبني تطبيقًا كبيرًا يضم routes كثيرة، فتأكّد من تشغيل أمر Artisan المسمى `route:cache` أثناء عملية النشر:

```shell
php artisan route:cache
```

يختصر هذا الأمر جميع عمليات تسجيل الـ routes في استدعاء دالة الصنف (method) واحدة داخل ملف محفوظ في الـ cache، فيحسّن أداء تسجيل الـ routes عندما يبلغ عددها المئات.

<a name="optimizing-view-loading"></a>
### حفظ الـ views في الـ cache

عند نشر تطبيقك في بيئة الإنتاج، ينبغي أن تتأكد من تشغيل أمر Artisan المسمى `view:cache` أثناء عملية النشر:

```shell
php artisan view:cache
```

يصرّف (compile) هذا الأمر مسبقًا جميع الـ Blade views لديك حتى لا تُصرَّف عند الطلب، فيحسّن أداء كل طلب (request) يُرجع view.

<a name="reloading-services"></a>
## إعادة تحميل الخدمات

> [!NOTE]
> عند النشر على [Laravel Cloud](https://cloud.laravel.com)، لا حاجة إلى استخدام الأمر `reload`، إذ تُعالَج إعادة التحميل السلسة لجميع الخدمات تلقائيًا.

بعد نشر إصدار جديد من تطبيقك، ينبغي إعادة تحميل أي خدمات طويلة التشغيل (long-running) أو إعادة تشغيلها، مثل الـ queue workers أو Laravel Reverb أو Laravel Octane، لتستخدم الشيفرة الجديدة. يوفّر Laravel أمر Artisan واحدًا هو `reload` يُنهي هذه الخدمات:

```shell
php artisan reload
```

إذا كنت لا تستخدم [Laravel Cloud](https://cloud.laravel.com)، فعليك إعداد مراقب عمليات (process monitor) يدويًا، بحيث يكتشف خروج العمليات القابلة لإعادة التحميل ويعيد تشغيلها تلقائيًا.

<a name="debug-mode"></a>
## وضع التصحيح

يحدد خيار التصحيح (debug) في ملف الإعدادات `config/app.php` مقدار المعلومات عن الخطأ التي تُعرض فعليًا للمستخدم. وافتراضيًا، يأخذ هذا الخيار قيمته من متغير البيئة `APP_DEBUG` المخزّنة في ملف `.env` الخاص بتطبيقك.

> [!WARNING]
> **في بيئة الإنتاج، يجب أن تكون هذه القيمة دائمًا `false`. فإذا ضُبط المتغير `APP_DEBUG` على `true` في بيئة الإنتاج، فإنك تخاطر بكشف قيم الإعدادات الحساسة للمستخدمين النهائيين لتطبيقك.**

<a name="the-health-route"></a>
## الـ route الخاص بفحص الصحة

يتضمن Laravel route مدمجًا لفحص الصحة (health check) يمكن استخدامه لمراقبة حالة تطبيقك. وفي بيئة الإنتاج، يمكن استخدام هذا الـ route لإبلاغ حالة تطبيقك إلى أداة مراقبة توفّر الخدمة (uptime monitor) أو موازن أحمال (load balancer) أو نظام تنسيق مثل Kubernetes.

افتراضيًا، يُقدَّم الـ route الخاص بفحص الصحة على العنوان `/up`، ويُرجع استجابة (response) HTTP برمز 200 إذا أقلع التطبيق دون استثناءات (exception)، وإلا فتُرجَع استجابة HTTP برمز 500. ويمكنك ضبط URI لهذا الـ route في ملف `bootstrap/app` في تطبيقك:

```php
->withRouting(
    web: __DIR__.'/../routes/web.php',
    commands: __DIR__.'/../routes/console.php',
    health: '/up', // [tl! remove]
    health: '/status', // [tl! add]
)
```

عند إرسال طلبات (request) HTTP إلى هذا الـ route، سيجري أيضًا عمل dispatch للحدث (event) `Illuminate\Foundation\Events\DiagnosingHealth`، مما يتيح لك إجراء فحوصات صحة إضافية تناسب تطبيقك. ويمكنك داخل [الـ listener](/docs/{{version}}/events) لهذا الحدث فحص حالة قاعدة بيانات تطبيقك أو الـ cache. وإذا اكتشفت مشكلة في تطبيقك، فيمكنك ببساطة رمي استثناء من الـ listener.

<a name="deploying-with-cloud-or-forge"></a>
## النشر باستخدام Laravel Cloud أو Forge

<a name="laravel-cloud"></a>
#### Laravel Cloud

إذا كنت تريد منصة نشر مُدارة بالكامل وتتوسع تلقائيًا ومضبوطة لتناسب Laravel، فاطّلع على [Laravel Cloud](https://cloud.laravel.com). Laravel Cloud منصة نشر متينة لـ Laravel، تقدّم حوسبة وقواعد بيانات والـ caches وتخزين كائنات (object storage) مُدارة.

أطلق تطبيق Laravel الخاص بك على Cloud واستمتع ببساطة قابلة للتوسع. فقد ضبط منشئو Laravel منصة Laravel Cloud بدقة لتعمل بسلاسة مع إطار العمل (framework)، لتواصل كتابة تطبيقات Laravel تمامًا كما اعتدت.

<a name="laravel-forge"></a>
#### Laravel Forge

إذا كنت تفضّل إدارة خوادمك (server) بنفسك لكنك لا ترتاح إلى إعداد جميع الخدمات المختلفة اللازمة لتشغيل تطبيق Laravel متين، فإن [Laravel Forge](https://forge.laravel.com) منصة لإدارة خوادم VPS مخصصة لتطبيقات Laravel.

يستطيع Laravel Forge إنشاء خوادم لدى الـ providers المختلفة للبنية التحتية مثل DigitalOcean وLinode وAWS وغيرهم. وإضافةً إلى ذلك، يثبّت Forge جميع الأدوات اللازمة لبناء تطبيقات Laravel متينة ويديرها، مثل Nginx وMySQL وRedis وMemcached وBeanstalk وغيرها.
