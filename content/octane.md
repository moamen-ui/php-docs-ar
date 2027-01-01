# Laravel Octane

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [المتطلبات المسبقة للخادم](#server-prerequisites)
    - [FrankenPHP](#frankenphp)
    - [RoadRunner](#roadrunner)
    - [Swoole](#swoole)
- [تشغيل تطبيقك](#serving-your-application)
    - [تشغيل تطبيقك عبر HTTPS](#serving-your-application-via-https)
    - [تشغيل تطبيقك عبر Nginx](#serving-your-application-via-nginx)
    - [مراقبة تغيّرات الملفات](#watching-for-file-changes)
    - [تحديد عدد الـ workers](#specifying-the-worker-count)
    - [تحديد الحد الأقصى لعدد الطلبات](#specifying-the-max-request-count)
    - [تحديد الحد الأقصى لوقت التنفيذ](#specifying-the-max-execution-time)
    - [إعادة تحميل الـ workers](#reloading-the-workers)
    - [إيقاف الخادم](#stopping-the-server)
- [حقن الـ dependencies وOctane](#dependency-injection-and-octane)
    - [حقن الـ container](#container-injection)
    - [حقن الطلب](#request-injection)
    - [حقن مستودع الإعدادات](#configuration-repository-injection)
- [إدارة تسرّبات الذاكرة](#managing-memory-leaks)
- [المهام التي تُنفَّذ في الوقت نفسه](#concurrent-tasks)
- [النبضات الدورية والفواصل الزمنية](#ticks-and-intervals)
- [الـ cache في Octane](#the-octane-cache)
    - [فواصل الـ cache](#cache-intervals)
- [الجداول](#tables)

<a name="introduction"></a>
## مقدمة

يعزّز [Laravel Octane](https://github.com/laravel/octane) أداء تطبيقك تعزيزًا كبيرًا عبر تشغيله على خوادم (server) تطبيقات عالية الأداء، منها [FrankenPHP](https://frankenphp.dev/) و[Open Swoole](https://openswoole.com/) و[Swoole](https://github.com/swoole/swoole-src) و[RoadRunner](https://roadrunner.dev). يهيّئ Octane تطبيقك مرة واحدة، ويُبقيه في الذاكرة، ثم يمرّر إليه الطلبات (request) بسرعة فائقة.

<a name="installation"></a>
## التثبيت

يمكن تثبيت Octane عبر مدير الـ packages Composer:

```shell
composer require laravel/octane
```

بعد تثبيت Octane، يمكنك تنفيذ أمر Artisan المسمى `octane:install`، الذي يثبّت ملف إعدادات Octane في تطبيقك:

```shell
php artisan octane:install
```

<a name="server-prerequisites"></a>
## المتطلبات المسبقة للخادم

<a name="frankenphp"></a>
### FrankenPHP

[FrankenPHP](https://frankenphp.dev) خادم (server) تطبيقات PHP مكتوب بلغة Go، ويدعم ميزات الويب الحديثة مثل التلميحات المبكرة (early hints) وضغط Brotli وZstandard. وعند تثبيت Octane واختيار FrankenPHP خادمًا، سينزّل Octane الملف التنفيذي لـ FrankenPHP ويثبّته لك تلقائيًا.

> [!WARNING]
> يتضمن الملف التنفيذي الثابت لـ FrankenPHP نسخته الخاصة من PHP، لذا فإن تحديث PHP المثبّت في نظامك لن يحدّث إصدار PHP الذي يستخدمه Octane. يمكنك التحقق من إصدار PHP المضمّن باستخدام الأمر `./frankenphp version`. ولتطبيق التحديثات الأمنية لـ PHP، احذف الملف التنفيذي `frankenphp` من المجلد الجذري لمشروعك ثم شغّل أمر Artisan المسمى `php artisan octane:install --server=frankenphp` لتنزيل أحدث إصدار، ثم أعد تشغيل Octane. وإذا كان FrankenPHP مثبّتًا على مستوى النظام، فحدّثه بالطريقة نفسها التي ثبّتّه بها.

<a name="frankenphp-via-laravel-sail"></a>
#### FrankenPHP عبر Laravel Sail

إذا كنت تخطط لتطوير تطبيقك باستخدام [Laravel Sail](/docs/{{version}}/sail)، فشغّل الأوامر التالية لتثبيت Octane وFrankenPHP:

```shell
./vendor/bin/sail up

./vendor/bin/sail composer require laravel/octane
```

بعد ذلك، استخدم أمر Artisan المسمى `octane:install` لتثبيت الملف التنفيذي لـ FrankenPHP:

```shell
./vendor/bin/sail artisan octane:install --server=frankenphp
```

وأخيرًا، أضِف متغير البيئة `SUPERVISOR_PHP_COMMAND` إلى تعريف الخدمة `laravel.test` في ملف `docker-compose.yml` الخاص بتطبيقك. يحتوي متغير البيئة (environment variable) هذا على الأمر الذي سيستخدمه Sail لتشغيل تطبيقك عبر Octane بدلًا من خادم (server) التطوير المدمج في PHP:

```yaml
services:
  laravel.test:
    environment:
      SUPERVISOR_PHP_COMMAND: "/usr/bin/php -d variables_order=EGPCS /var/www/html/artisan octane:start --server=frankenphp --host=0.0.0.0 --admin-port=2019 --port='${APP_PORT:-80}'" # [tl! add]
      XDG_CONFIG_HOME:  /var/www/html/config # [tl! add]
      XDG_DATA_HOME:  /var/www/html/data # [tl! add]
```

ولتفعيل HTTPS وHTTP/2 وHTTP/3، طبّق هذه التعديلات بدلًا منها:

```yaml
services:
  laravel.test:
    ports:
        - '${APP_PORT:-80}:80'
        - '${VITE_PORT:-5173}:${VITE_PORT:-5173}'
        - '443:443' # [tl! add]
        - '443:443/udp' # [tl! add]
    environment:
      SUPERVISOR_PHP_COMMAND: "/usr/bin/php -d variables_order=EGPCS /var/www/html/artisan octane:start --host=localhost --port=443 --admin-port=2019 --https" # [tl! add]
      XDG_CONFIG_HOME:  /var/www/html/config # [tl! add]
      XDG_DATA_HOME:  /var/www/html/data # [tl! add]
```

عادةً، ينبغي أن تصل إلى تطبيق FrankenPHP الذي يعمل عبر Sail من خلال `https://localhost`، لأن استخدام `https://127.0.0.1` يتطلب إعدادات إضافية و[لا يُنصح به](https://frankenphp.dev/docs/known-issues/#using-https127001-with-docker).

<a name="frankenphp-via-docker"></a>
#### FrankenPHP عبر Docker

قد يوفّر استخدام صور Docker الرسمية لـ FrankenPHP أداءً أفضل، ويتيح استخدام امتدادات إضافية غير مضمّنة في نسخ FrankenPHP الثابتة (static). كما تدعم صور Docker الرسمية تشغيل FrankenPHP على منصات لا يدعمها أصلًا، مثل Windows. والصور الرسمية لـ FrankenPHP مناسبة للتطوير المحلي ولبيئة الإنتاج معًا.

يمكنك استخدام ملف Dockerfile التالي نقطة بداية لتغليف تطبيق Laravel الذي يعمل بـ FrankenPHP في حاوية:

```dockerfile
FROM dunglas/frankenphp

RUN install-php-extensions \
    pcntl
    # Add other PHP extensions here...

COPY . /app

ENTRYPOINT ["php", "artisan", "octane:frankenphp"]
```

ثم، أثناء التطوير، يمكنك استخدام ملف Docker Compose التالي لتشغيل تطبيقك:

```yaml
# compose.yaml
services:
  frankenphp:
    build:
      context: .
    entrypoint: php artisan octane:frankenphp --workers=1 --max-requests=1
    ports:
      - "8000:8000"
    volumes:
      - .:/app
```

إذا مُرّر الخيار `--log-level` صراحةً إلى الأمر `php artisan octane:start`، فسيستخدم Octane مسجّل FrankenPHP الأصلي، وسينتج سجلات JSON منظّمة ما لم تضبطه بطريقة مختلفة.

يمكنك الرجوع إلى [توثيق FrankenPHP الرسمي](https://frankenphp.dev/docs/docker/) لمزيد من المعلومات حول تشغيل FrankenPHP مع Docker.

<a name="frankenphp-caddyfile"></a>
#### ضبط ملف Caddyfile مخصص

عند استخدام FrankenPHP، يمكنك تحديد ملف Caddyfile مخصص باستخدام الخيار `--caddyfile` عند تشغيل Octane:

```shell
php artisan octane:start --server=frankenphp --caddyfile=/path/to/your/Caddyfile
```

يتيح لك ذلك تخصيص إعدادات FrankenPHP بما يتجاوز الإعدادات الافتراضية، مثل إضافة middleware مخصص، أو ضبط routing متقدم، أو إعداد directives مخصصة. ويمكنك الرجوع إلى [توثيق Caddy الرسمي](https://caddyserver.com/docs/caddyfile) لمزيد من المعلومات حول صياغة (syntax) Caddyfile وخيارات الإعدادات.

<a name="roadrunner"></a>
### RoadRunner

يعتمد [RoadRunner](https://roadrunner.dev) على ملف RoadRunner التنفيذي المبني بلغة Go. عند تشغيل خادم (server) Octane يعتمد على RoadRunner للمرة الأولى، سيعرض Octane تنزيل الملف التنفيذي لـ RoadRunner وتثبيته لك.

<a name="roadrunner-via-laravel-sail"></a>
#### RoadRunner عبر Laravel Sail

إذا كنت تخطط لتطوير تطبيقك باستخدام [Laravel Sail](/docs/{{version}}/sail)، فشغّل الأوامر التالية لتثبيت Octane وRoadRunner:

```shell
./vendor/bin/sail up

./vendor/bin/sail composer require laravel/octane spiral/roadrunner-cli spiral/roadrunner-http
```

بعد ذلك، افتح صدفة (shell) في Sail واستخدم الملف التنفيذي `rr` لجلب أحدث إصدار من RoadRunner مبني لنظام Linux:

```shell
./vendor/bin/sail shell

# Within the Sail shell...
./vendor/bin/rr get-binary
```

ثم أضِف متغير البيئة `SUPERVISOR_PHP_COMMAND` إلى تعريف الخدمة `laravel.test` في ملف `docker-compose.yml` الخاص بتطبيقك. يحتوي متغير البيئة (environment variable) هذا على الأمر الذي سيستخدمه Sail لتشغيل تطبيقك عبر Octane بدلًا من خادم (server) التطوير المدمج في PHP:

```yaml
services:
  laravel.test:
    environment:
      SUPERVISOR_PHP_COMMAND: "/usr/bin/php -d variables_order=EGPCS /var/www/html/artisan octane:start --server=roadrunner --host=0.0.0.0 --rpc-port=6001 --port='${APP_PORT:-80}'" # [tl! add]
```

وأخيرًا، تأكّد من أن الملف التنفيذي `rr` قابل للتنفيذ، ثم ابنِ صور Sail:

```shell
chmod +x ./rr

./vendor/bin/sail build --no-cache
```

<a name="swoole"></a>
### Swoole

إذا كنت تخطط لاستخدام خادم (server) التطبيقات Swoole لتشغيل تطبيق Laravel Octane، فيجب تثبيت امتداد Swoole لـ PHP. ويمكن ذلك عادةً عبر PECL:

```shell
pecl install swoole
```

<a name="openswoole"></a>
#### Open Swoole

إذا أردت استخدام خادم (server) التطبيقات Open Swoole لتشغيل تطبيق Laravel Octane، فيجب تثبيت امتداد Open Swoole لـ PHP. ويمكن ذلك عادةً عبر PECL:

```shell
pecl install openswoole
```

يمنحك استخدام Laravel Octane مع Open Swoole الوظائف نفسها التي يوفّرها Swoole، مثل تنفيذ المهام في الوقت نفسه (concurrent) والنبضات الدورية (ticks) والفواصل الزمنية (intervals).

<a name="swoole-via-laravel-sail"></a>
#### Swoole عبر Laravel Sail

> [!WARNING]
> قبل تشغيل تطبيق Octane عبر Sail، تأكّد من أن لديك أحدث إصدار من Laravel Sail، ونفّذ `./vendor/bin/sail build --no-cache` داخل المجلد الجذري لتطبيقك.

وبدلًا من ذلك، يمكنك تطوير تطبيق Octane المعتمد على Swoole باستخدام [Laravel Sail](/docs/{{version}}/sail)، وهي بيئة التطوير الرسمية لـ Laravel المبنية على Docker. يتضمن Laravel Sail امتداد Swoole افتراضيًا. ومع ذلك، ستحتاج إلى تعديل ملف `docker-compose.yml` الذي يستخدمه Sail.

للبدء، أضِف متغير البيئة `SUPERVISOR_PHP_COMMAND` إلى تعريف الخدمة `laravel.test` في ملف `docker-compose.yml` الخاص بتطبيقك. يحتوي متغير البيئة (environment variable) هذا على الأمر الذي سيستخدمه Sail لتشغيل تطبيقك عبر Octane بدلًا من خادم (server) التطوير المدمج في PHP:

```yaml
services:
  laravel.test:
    environment:
      SUPERVISOR_PHP_COMMAND: "/usr/bin/php -d variables_order=EGPCS /var/www/html/artisan octane:start --server=swoole --host=0.0.0.0 --port='${APP_PORT:-80}'" # [tl! add]
```

وأخيرًا، ابنِ صور Sail:

```shell
./vendor/bin/sail build --no-cache
```

<a name="swoole-configuration"></a>
#### إعدادات Swoole

يدعم Swoole بعض خيارات الإعدادات الإضافية التي يمكنك إضافتها إلى ملف الإعدادات `octane` عند الحاجة. ولأنها نادرًا ما تحتاج إلى تعديل، فهي غير مضمّنة في ملف الإعدادات الافتراضي:

```php
'swoole' => [
    'options' => [
        'log_file' => storage_path('logs/swoole_http.log'),
        'package_max_length' => 10 * 1024 * 1024,
    ],
],
```

<a name="serving-your-application"></a>
## تشغيل تطبيقك

يمكن تشغيل خادم (server) Octane عبر أمر Artisan المسمى `octane:start`. وافتراضيًا، سيستخدم هذا الأمر الخادم المحدد في خيار الإعدادات `server` في ملف الإعدادات `octane` الخاص بتطبيقك:

```shell
php artisan octane:start
```

افتراضيًا، سيشغّل Octane الخادم على المنفذ 8000، لذا يمكنك الوصول إلى تطبيقك في المتصفح عبر `http://localhost:8000`.

<a name="keeping-octane-running-in-production"></a>
#### إبقاء Octane قيد التشغيل في بيئة الإنتاج

إذا كنت تنشر تطبيق Octane في بيئة الإنتاج، فاستخدم مراقب عمليات (process monitor) مثل Supervisor لضمان بقاء خادم (server) Octane قيد التشغيل. وقد يبدو ملف إعدادات نموذجي لـ Supervisor مع Octane على النحو التالي:

```ini
[program:octane]
process_name=%(program_name)s_%(process_num)02d
command=php /home/forge/example.com/artisan octane:start --server=frankenphp --host=127.0.0.1 --port=8000
autostart=true
autorestart=true
user=forge
redirect_stderr=true
stdout_logfile=/home/forge/example.com/storage/logs/octane.log
stopwaitsecs=3600
```

<a name="serving-your-application-via-https"></a>
### تشغيل تطبيقك عبر HTTPS

افتراضيًا، تولّد التطبيقات التي تعمل عبر Octane روابط تبدأ بالبادئة `http://`. ويمكن ضبط متغير البيئة `OCTANE_HTTPS`، المستخدم في ملف الإعدادات `config/octane.php` لتطبيقك، على `true` عند تشغيل تطبيقك عبر HTTPS. وعندما تُضبط قيمة الإعداد هذه على `true`، سيوجّه Octane إطار Laravel إلى إضافة البادئة `https://` إلى جميع الروابط المولَّدة:

```php
'https' => env('OCTANE_HTTPS', false),
```

<a name="serving-your-application-via-nginx"></a>
### تشغيل تطبيقك عبر Nginx

> [!NOTE]
> إذا لم تكن مستعدًا بعد لإدارة إعدادات الخادم (server) بنفسك، أو لا ترتاح إلى إعداد جميع الخدمات المختلفة اللازمة لتشغيل تطبيق Laravel Octane متين، فاطّلع على [Laravel Cloud](https://cloud.laravel.com)، الذي يقدّم دعمًا مُدارًا بالكامل لـ Laravel Octane.

في بيئات الإنتاج، ينبغي تشغيل تطبيق Octane خلف خادم ويب تقليدي مثل Nginx أو Apache. يتيح ذلك لخادم الويب تقديم أصولك الثابتة (static assets) مثل الصور وأوراق الأنماط، وتولّي إنهاء اتصالات SSL (SSL certificate termination).

في مثال إعدادات Nginx أدناه، يقدّم Nginx الأصول الثابتة للموقع ويمرّر (proxy) الطلبات (request) إلى خادم Octane الذي يعمل على المنفذ 8000:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;
    listen [::]:80;
    server_name domain.com;
    server_tokens off;
    root /home/forge/domain.com/public;

    index index.php;

    charset utf-8;

    location /index.php {
        try_files /not_exists @octane;
    }

    location / {
        try_files $uri $uri/ @octane;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    access_log off;
    error_log  /var/log/nginx/domain.com-error.log error;

    error_page 404 /index.php;

    location @octane {
        set $suffix "";

        if ($uri = /index.php) {
            set $suffix ?$query_string;
        }

        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header Scheme $scheme;
        proxy_set_header SERVER_PORT $server_port;
        proxy_set_header REMOTE_ADDR $remote_addr;
        proxy_set_header HTTPS $https;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;

        proxy_pass http://127.0.0.1:8000$suffix;
    }
}
```

<a name="watching-for-file-changes"></a>
### مراقبة تغيّرات الملفات

لأن تطبيقك يُحمَّل في الذاكرة مرة واحدة عند بدء خادم (server) Octane، فلن تظهر أي تغييرات تجريها على ملفات تطبيقك عند تحديث المتصفح. فعلى سبيل المثال، لن تظهر تعريفات الـ routes المضافة إلى ملف `routes/web.php` حتى يُعاد تشغيل الخادم. وللتسهيل، يمكنك استخدام خيار سطر الأوامر `--watch` لتوجيه Octane إلى إعادة تشغيل الخادم تلقائيًا عند أي تغيير في ملفات تطبيقك:

```shell
php artisan octane:start --watch
```

قبل استخدام هذه الميزة، تأكّد من تثبيت [Node](https://nodejs.org) في بيئة التطوير المحلية لديك. وعليك أيضًا تثبيت مكتبة مراقبة الملفات [Chokidar](https://github.com/paulmillr/chokidar) داخل مشروعك:

```shell
npm install --save-dev chokidar
```

يمكنك ضبط المجلدات والملفات التي ينبغي مراقبتها عبر خيار الإعدادات `watch` في ملف الإعدادات `config/octane.php` لتطبيقك.

<a name="specifying-the-worker-count"></a>
### تحديد عدد الـ workers

افتراضيًا، سيشغّل Octane worker لطلبات (request) التطبيق لكل نواة معالج يوفّرها جهازك. وتُستخدم هذه الـ workers بعد ذلك لخدمة طلبات HTTP الواردة إلى تطبيقك. ويمكنك تحديد عدد الـ workers التي تريد تشغيلها يدويًا باستخدام الخيار `--workers` عند استدعاء الأمر `octane:start`:

```shell
php artisan octane:start --workers=4
```

وإذا كنت تستخدم خادم (server) التطبيقات Swoole، فيمكنك أيضًا تحديد عدد [الـ task workers](#concurrent-tasks) التي تريد تشغيلها:

```shell
php artisan octane:start --workers=4 --task-workers=6
```

<a name="specifying-the-max-request-count"></a>
### تحديد الحد الأقصى لعدد الطلبات

للمساعدة في منع تسرّبات الذاكرة العارضة، يعيد Octane تشغيل أي worker بسلاسة بعد أن يعالج 500 طلب (request). ولتعديل هذا الرقم، يمكنك استخدام الخيار `--max-requests`:

```shell
php artisan octane:start --max-requests=250
```

<a name="specifying-the-max-execution-time"></a>
### تحديد الحد الأقصى لوقت التنفيذ

افتراضيًا، يضبط Laravel Octane حدًا أقصى لوقت التنفيذ قدره 30 ثانية للطلبات (request) الواردة، عبر الخيار `max_execution_time` في ملف الإعدادات `config/octane.php` لتطبيقك:

```php
'max_execution_time' => 30,
```

يحدد هذا الإعداد أقصى عدد من الثواني يُسمح خلاله بتنفيذ الطلب الوارد قبل إنهائه. وضبط هذه القيمة على `0` يعطّل حد وقت التنفيذ تمامًا. ويفيد خيار الإعدادات هذا خصوصًا في التطبيقات التي تعالج طلبات طويلة التشغيل، مثل رفع الملفات أو معالجة البيانات أو استدعاءات API إلى خدمات خارجية.

> [!WARNING]
> عند تعديل الإعداد `max_execution_time`، يجب إعادة تشغيل خادم (server) Octane لتسري التغييرات.

<a name="reloading-the-workers"></a>
### إعادة تحميل الـ workers

يمكنك إعادة تشغيل الـ workers الخاصة بالتطبيق في خادم (server) Octane بسلاسة باستخدام الأمر `octane:reload`. وعادةً ينبغي فعل ذلك بعد النشر، حتى تُحمَّل الشيفرة المنشورة حديثًا في الذاكرة وتُستخدم لخدمة الطلبات (request) اللاحقة:

```shell
php artisan octane:reload
```

<a name="stopping-the-server"></a>
### إيقاف الخادم

يمكنك إيقاف خادم (server) Octane باستخدام أمر Artisan المسمى `octane:stop`:

```shell
php artisan octane:stop
```

<a name="checking-the-server-status"></a>
#### التحقق من حالة الخادم

يمكنك التحقق من الحالة الحالية لخادم (server) Octane باستخدام أمر Artisan المسمى `octane:status`:

```shell
php artisan octane:status
```

<a name="dependency-injection-and-octane"></a>
## حقن الـ dependencies وOctane

بما أن Octane يهيّئ تطبيقك مرة واحدة ويُبقيه في الذاكرة أثناء خدمة الطلبات (request)، فهناك بعض المحاذير التي ينبغي أن تراعيها عند بناء تطبيقك. فعلى سبيل المثال، لن تُنفَّذ الدالتان `register` و`boot` في الـ service providers الخاصة بتطبيقك إلا مرة واحدة عند تهيئة الـ worker الخاص بالطلبات أول مرة. وفي الطلبات اللاحقة، سيُعاد استخدام نسخة (instance) التطبيق نفسها.

وبناءً على ذلك، ينبغي أن تنتبه بشكل خاص عند حقن الـ service container الخاص بالتطبيق أو الطلب في الـ constructor الخاص بأي كائن (object). فبذلك قد يحتفظ ذلك الكائن بنسخة قديمة من الـ container أو من الطلب في الطلبات اللاحقة.

يتولّى Octane تلقائيًا إعادة ضبط أي حالة (state) تخص إطار العمل (framework) نفسه بين الطلبات. لكنه لا يعرف دائمًا كيف يعيد ضبط الحالة العامة التي ينشئها تطبيقك. لذلك ينبغي أن تعرف كيف تبني تطبيقك بطريقة تلائم Octane. سنناقش فيما يلي أكثر الحالات شيوعًا التي قد تسبب مشكلات عند استخدام Octane.

<a name="container-injection"></a>
### حقن الـ container

بوجه عام، ينبغي أن تتجنب حقن الـ service container الخاص بالتطبيق أو نسخة (instance) طلب (request) HTTP في الـ constructors الخاصة بالكائنات (object) الأخرى. فعلى سبيل المثال، يحقن الـ binding التالي الـ service container الخاص بالتطبيق بأكمله في كائن مربوط بوصفه singleton:

```php
use App\Service;
use Illuminate\Contracts\Foundation\Application;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->app->singleton(Service::class, function (Application $app) {
        return new Service($app);
    });
}
```

في هذا المثال، إذا استُخرجت نسخة `Service` من الـ container أثناء عملية تهيئة التطبيق، فسيُحقن الـ container في الخدمة، وستحتفظ نسخة `Service` بالـ container نفسه في الطلبات اللاحقة. وقد **لا** تمثّل هذه مشكلة في تطبيقك؛ لكنها قد تؤدي إلى أن يفتقد الـ container بشكل غير متوقع الـ bindings التي أُضيفت لاحقًا في دورة التهيئة أو في طلب لاحق.

وكحل بديل، يمكنك إما أن تتوقف عن تسجيل الـ binding بوصفه singleton، وإما أن تحقن في الخدمة closure تستخرج دائمًا نسخة الـ container الحالية:

```php
use App\Service;
use Illuminate\Container\Container;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(Service::class, function (Application $app) {
    return new Service($app);
});

$this->app->singleton(Service::class, function () {
    return new Service(fn () => Container::getInstance());
});
```

وسيُرجع الـ helper العام `app` والدالة `Container::getInstance()` دائمًا أحدث نسخة من الـ container الخاص بالتطبيق.

<a name="request-injection"></a>
### حقن الطلب

بوجه عام، ينبغي أن تتجنب حقن الـ service container الخاص بالتطبيق أو نسخة (instance) طلب (request) HTTP في الـ constructors الخاصة بالكائنات (object) الأخرى. فعلى سبيل المثال، يحقن الـ binding التالي نسخة الطلب بأكملها في كائن مربوط بوصفه singleton:

```php
use App\Service;
use Illuminate\Contracts\Foundation\Application;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->app->singleton(Service::class, function (Application $app) {
        return new Service($app['request']);
    });
}
```

في هذا المثال، إذا استُخرجت نسخة `Service` من الـ container أثناء عملية تهيئة التطبيق، فسيُحقن طلب HTTP في الخدمة، وستحتفظ نسخة `Service` بالطلب نفسه في الطلبات اللاحقة. وبالتالي ستكون جميع الـ headers والمدخلات وبيانات الـ query string غير صحيحة، وكذلك بقية بيانات الطلب.

وكحل بديل، يمكنك إما أن تتوقف عن تسجيل الـ binding بوصفه singleton، وإما أن تحقن في الخدمة closure تستخرج دائمًا نسخة الطلب الحالية. أما الأسلوب الذي يُنصح به أكثر من غيره فهو أن تمرّر ببساطة معلومات الطلب المحددة التي يحتاجها كائنك إلى إحدى دوال الصنف (method) الخاصة به وقت التشغيل (runtime):

```php
use App\Service;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(Service::class, function (Application $app) {
    return new Service($app['request']);
});

$this->app->singleton(Service::class, function (Application $app) {
    return new Service(fn () => $app['request']);
});

// Or...

$service->method($request->input('name'));
```

وسيُرجع الـ helper العام `request` دائمًا الطلب الذي يعالجه التطبيق حاليًا، ولذلك فاستخدامه آمن داخل تطبيقك.

> [!NOTE]
> لا بأس بتحديد النوع (type-hint) لنسخة `Illuminate\Http\Request` في دوال الـ controllers وفي الـ closures الخاصة بالـ routes.

<a name="configuration-repository-injection"></a>
### حقن مستودع الإعدادات

بوجه عام، ينبغي أن تتجنب حقن نسخة (instance) مستودع الإعدادات في الـ constructors الخاصة بالكائنات (object) الأخرى. فعلى سبيل المثال، يحقن الـ binding التالي مستودع الإعدادات في كائن مربوط بوصفه singleton:

```php
use App\Service;
use Illuminate\Contracts\Foundation\Application;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->app->singleton(Service::class, function (Application $app) {
        return new Service($app->make('config'));
    });
}
```

في هذا المثال، إذا تغيّرت قيم الإعدادات بين الطلبات (request)، فلن تتمكن تلك الخدمة من الوصول إلى القيم الجديدة، لأنها تعتمد على نسخة المستودع الأصلية.

وكحل بديل، يمكنك إما أن تتوقف عن تسجيل الـ binding بوصفه singleton، وإما أن تحقن closure تستخرج مستودع الإعدادات في الصنف (class):

```php
use App\Service;
use Illuminate\Container\Container;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(Service::class, function (Application $app) {
    return new Service($app->make('config'));
});

$this->app->singleton(Service::class, function () {
    return new Service(fn () => Container::getInstance()->make('config'));
});
```

وسيُرجع الـ helper العام `config` دائمًا أحدث نسخة من مستودع الإعدادات، ولذلك فاستخدامه آمن داخل تطبيقك.

<a name="managing-memory-leaks"></a>
### إدارة تسرّبات الذاكرة

تذكّر أن Octane يُبقي تطبيقك في الذاكرة بين الطلبات (request)؛ لذلك فإضافة بيانات إلى مصفوفة (array) ثابتة (static) ستسبب تسرّبًا في الذاكرة. فعلى سبيل المثال، يعاني الـ controller التالي من تسرّب في الذاكرة لأن كل طلب إلى التطبيق سيواصل إضافة بيانات إلى المصفوفة الثابتة `$data`:

```php
use App\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Handle an incoming request.
 */
public function index(Request $request): array
{
    Service::$data[] = Str::random(10);

    return [
        // ...
    ];
}
```

أثناء بناء تطبيقك، ينبغي أن تنتبه بشكل خاص لتجنّب إنشاء هذا النوع من تسرّبات الذاكرة. ويُنصح بمراقبة استهلاك تطبيقك للذاكرة أثناء التطوير المحلي، للتأكد من أنك لا تُدخل تسرّبات جديدة إلى تطبيقك.

<a name="concurrent-tasks"></a>
## المهام التي تُنفَّذ في الوقت نفسه

> [!WARNING]
> تتطلب هذه الميزة [Swoole](#swoole).

عند استخدام Swoole، يمكنك تنفيذ العمليات في الوقت نفسه (concurrently) عبر مهام خلفية خفيفة. ويمكنك ذلك باستخدام الدالة `concurrently` في Octane. ويمكنك دمج هذه الدالة مع تفكيك المصفوفات (array destructuring) في PHP لاسترجاع نتيجة كل عملية:

```php
use App\Models\User;
use App\Models\Server;
use Laravel\Octane\Facades\Octane;

[$users, $servers] = Octane::concurrently([
    fn () => User::all(),
    fn () => Server::all(),
]);
```

تستخدم المهام التي تُنفَّذ في الوقت نفسه عبر Octane الـ task workers في Swoole، وتُنفَّذ في عملية مختلفة تمامًا عن عملية الطلب (request) الوارد. ويُحدَّد عدد الـ workers المتاحة لمعالجة هذه المهام بالخيار `--task-workers` في الأمر `octane:start`:

```shell
php artisan octane:start --workers=4 --task-workers=6
```

عند استدعاء الدالة `concurrently`، لا ينبغي أن تمرّر أكثر من 1024 مهمة بسبب القيود التي يفرضها نظام المهام في Swoole.

<a name="ticks-and-intervals"></a>
## النبضات الدورية والفواصل الزمنية

> [!WARNING]
> تتطلب هذه الميزة [Swoole](#swoole).

عند استخدام Swoole، يمكنك تسجيل عمليات «نبضة دورية» (tick) تُنفَّذ كل عدد محدد من الثواني. ويمكنك تسجيل الـ callbacks الخاصة بالنبضات عبر الدالة `tick`. ينبغي أن يكون الوسيط (argument) الأول الممرَّر إلى الدالة `tick` سلسلة نصية (string) تمثّل اسم النبضة. أما الوسيط الثاني فينبغي أن يكون دالة قابلة للاستدعاء تُستدعى عند كل فاصل زمني محدد.

في هذا المثال، سنسجّل closure تُستدعى كل 10 ثوانٍ. وعادةً ينبغي استدعاء الدالة `tick` داخل الدالة `boot` في أحد الـ service providers الخاصة بتطبيقك:

```php
Octane::tick('simple-ticker', fn () => ray('Ticking...'))
    ->seconds(10);
```

وباستخدام الدالة `immediate`، يمكنك توجيه Octane إلى استدعاء الـ callback الخاص بالنبضة فور إقلاع خادم (server) Octane أول مرة، ثم كل N ثانية بعد ذلك:

```php
Octane::tick('simple-ticker', fn () => ray('Ticking...'))
    ->seconds(10)
    ->immediate();
```

<a name="the-octane-cache"></a>
## الـ cache في Octane

> [!WARNING]
> تتطلب هذه الميزة [Swoole](#swoole).

عند استخدام Swoole، يمكنك الاستفادة من الـ cache driver الخاص بـ Octane، الذي يوفّر سرعات قراءة وكتابة تصل إلى مليوني عملية في الثانية. لذلك يُعدّ هذا الـ driver خيارًا ممتازًا للتطبيقات التي تحتاج إلى سرعات قراءة / كتابة فائقة من طبقة الـ cache لديها.

يعتمد هذا الـ driver على [جداول Swoole](https://www.swoole.co.uk/docs/modules/swoole-table). وتتاح جميع البيانات المحفوظة في الـ cache لجميع الـ workers في الخادم (server). لكن البيانات المحفوظة في الـ cache ستُمسح عند إعادة تشغيل الخادم:

```php
Cache::store('octane')->put('framework', 'Laravel', 30);
```

> [!NOTE]
> يمكن تحديد الحد الأقصى لعدد العناصر المسموح بها في الـ cache الخاص بـ Octane في ملف الإعدادات `octane` الخاص بتطبيقك.

<a name="cache-intervals"></a>
### فواصل الـ cache

إضافةً إلى الدوال المعتادة التي يوفّرها نظام الـ cache في Laravel، يتميز الـ cache driver الخاص بـ Octane بوجود caches قائمة على الفواصل الزمنية. تُحدَّث هذه الـ caches تلقائيًا عند كل فاصل زمني محدد، وينبغي تسجيلها داخل الدالة `boot` في أحد الـ service providers الخاصة بتطبيقك. فعلى سبيل المثال، سيُحدَّث الـ cache التالي كل خمس ثوانٍ:

```php
use Illuminate\Support\Str;

Cache::store('octane')->interval('random', function () {
    return Str::random(10);
}, seconds: 5);
```

<a name="tables"></a>
## الجداول

> [!WARNING]
> تتطلب هذه الميزة [Swoole](#swoole).

عند استخدام Swoole، يمكنك تعريف [جداول Swoole](https://www.swoole.co.uk/docs/modules/swoole-table) خاصة بك والتعامل معها كما تشاء. توفّر جداول Swoole أداءً فائقًا في معدل المعالجة، ويمكن لجميع الـ workers في الخادم (server) الوصول إلى البيانات فيها. لكن البيانات الموجودة فيها ستُفقد عند إعادة تشغيل الخادم.

ينبغي تعريف الجداول داخل مصفوفة (array) الإعدادات `tables` في ملف الإعدادات `octane` الخاص بتطبيقك. وقد أُعدّ لك مسبقًا جدول نموذجي يسمح بحد أقصى قدره 1000 صف. ويمكن ضبط الحجم الأقصى للأعمدة النصية بتحديد حجم العمود بعد نوع العمود كما يلي:

```php
'tables' => [
    'example:1000' => [
        'name' => 'string:1000',
        'votes' => 'int',
    ],
],
```

وللوصول إلى جدول، يمكنك استخدام الدالة `Octane::table`:

```php
use Laravel\Octane\Facades\Octane;

Octane::table('example')->set('uuid', [
    'name' => 'Nuno Maduro',
    'votes' => 1000,
]);

return Octane::table('example')->get('uuid');
```

> [!WARNING]
> أنواع الأعمدة التي تدعمها جداول Swoole هي: `string` و`int` و`float`.
