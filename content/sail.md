# Laravel Sail

- [مقدمة](#introduction)
- [التثبيت والإعداد](#installation)
    - [إعادة بناء صور Sail](#rebuilding-sail-images)
    - [إعداد اسم مستعار للصدفة](#configuring-a-shell-alias)
- [تشغيل Sail وإيقافه](#starting-and-stopping-sail)
- [تنفيذ الأوامر](#executing-sail-commands)
    - [تنفيذ أوامر PHP](#executing-php-commands)
    - [تنفيذ أوامر Composer](#executing-composer-commands)
    - [تنفيذ أوامر Artisan](#executing-artisan-commands)
    - [تنفيذ أوامر Node / NPM](#executing-node-npm-commands)
- [التعامل مع قواعد البيانات](#interacting-with-sail-databases)
    - [MySQL](#mysql)
    - [MongoDB](#mongodb)
    - [Redis](#redis)
    - [Valkey](#valkey)
    - [Meilisearch](#meilisearch)
    - [Typesense](#typesense)
- [تخزين الملفات](#file-storage)
- [تشغيل الاختبارات](#running-tests)
    - [Laravel Dusk](#laravel-dusk)
- [معاينة رسائل البريد](#previewing-emails)
- [واجهة CLI للحاوية](#sail-container-cli)
- [إصدارات PHP](#sail-php-versions)
    - [امتدادات PHP إضافية](#sail-php-extensions)
- [إصدارات Node](#sail-node-versions)
- [مشاركة موقعك](#sharing-your-site)
- [تصحيح الأخطاء باستخدام Xdebug](#debugging-with-xdebug)
    - [استخدام Xdebug من سطر الأوامر](#xdebug-cli-usage)
    - [استخدام Xdebug من المتصفح](#xdebug-browser-usage)
- [التخصيص](#sail-customization)

<a name="introduction"></a>
## مقدمة

[Laravel Sail](https://github.com/laravel/sail) واجهة خفيفة لسطر الأوامر للتعامل مع بيئة التطوير الافتراضية القائمة على Docker في Laravel. يوفّر Sail نقطة انطلاق ممتازة لبناء تطبيق Laravel باستخدام PHP وMySQL وRedis دون الحاجة إلى خبرة سابقة في Docker.

Sail في جوهره هو الملف `compose.yaml` والسكربت `sail` المخزَّنان في جذر مشروعك. ويوفّر السكربت `sail` واجهة CLI تتيح طرقًا مريحة للتعامل مع حاويات Docker المعرّفة في الملف `compose.yaml`.

يعمل Laravel Sail على macOS وLinux وWindows (عبر [WSL2](https://docs.microsoft.com/en-us/windows/wsl/about)).

<a name="installation"></a>
## التثبيت والإعداد

يمكنك تثبيت Sail باستخدام مدير الـ packages Composer:

```shell
composer require laravel/sail --dev
```

بعد تثبيت Sail، يمكنك تشغيل أمر Artisan `sail:install`. ينشر هذا الأمر الملف `compose.yaml` الخاص بـ Sail في جذر تطبيقك، ويعدّل ملف `.env` بإضافة متغيرات البيئة (environment variable) اللازمة للاتصال بخدمات Docker:

```shell
php artisan sail:install
```

وأخيرًا، يمكنك تشغيل Sail. ولمواصلة تعلم كيفية استخدام Sail، واصِل قراءة بقية هذا التوثيق:

```shell
./vendor/bin/sail up
```

> [!WARNING]
> إذا كنت تستخدم Docker Desktop لنظام Linux، فعليك استخدام سياق Docker الافتراضي `default` بتنفيذ الأمر التالي: `docker context use default`. بالإضافة إلى ذلك، إذا واجهت أخطاء في صلاحيات الملفات داخل الحاويات، فقد تحتاج إلى ضبط متغير البيئة `SUPERVISOR_PHP_USER` على `root`.

<a name="adding-additional-services"></a>
#### إضافة خدمات إضافية

إذا أردت إضافة خدمة إضافية إلى تثبيت Sail الموجود لديك، فيمكنك تشغيل أمر Artisan `sail:add`:

```shell
php artisan sail:add
```

<a name="using-devcontainers"></a>
#### استخدام Devcontainers

إذا أردت التطوير داخل [Devcontainer](https://code.visualstudio.com/docs/remote/containers)، فيمكنك تمرير الخيار `--devcontainer` إلى الأمر `sail:install`. سيجعل الخيار `--devcontainer` الأمر `sail:install` ينشر ملف `.devcontainer/devcontainer.json ` الافتراضي في جذر تطبيقك:

```shell
php artisan sail:install --devcontainer
```

<a name="rebuilding-sail-images"></a>
### إعادة بناء صور Sail

قد ترغب أحيانًا في إعادة بناء صور Sail بالكامل للتأكد من أن جميع الـ packages والبرمجيات في الصورة محدّثة. ويمكنك فعل ذلك باستخدام الأمر `build`:

```shell
docker compose down -v

sail build --no-cache

sail up
```

<a name="configuring-a-shell-alias"></a>
### إعداد اسم مستعار للصدفة

افتراضيًا، تُستدعى أوامر Sail باستخدام السكربت `vendor/bin/sail` المضمّن في جميع تطبيقات Laravel الجديدة:

```shell
./vendor/bin/sail up
```

لكن بدلًا من كتابة `vendor/bin/sail` مرارًا لتنفيذ أوامر Sail، قد ترغب في إعداد اسم مستعار (alias) للصدفة يتيح لك تنفيذ أوامر Sail بسهولة أكبر:

```shell
alias sail='sh $([ -f sail ] && echo sail || echo vendor/bin/sail)'
```

ولضمان بقائه متاحًا دائمًا، يمكنك إضافته إلى ملف إعدادات الصدفة في مجلدك الرئيسي، مثل `~/.zshrc` أو `~/.bashrc`، ثم إعادة تشغيل الصدفة.

بعد إعداد الاسم المستعار، يمكنك تنفيذ أوامر Sail بكتابة `sail` فقط. وستفترض بقية أمثلة هذا التوثيق أنك أعددت هذا الاسم المستعار:

```shell
sail up
```

<a name="starting-and-stopping-sail"></a>
## تشغيل Sail وإيقافه

يعرّف الملف `compose.yaml` في Laravel Sail مجموعة متنوعة من حاويات Docker التي تعمل معًا لمساعدتك في بناء تطبيقات Laravel. وكل حاوية من هذه الحاويات هي عنصر ضمن إعداد `services` في الملف `compose.yaml`. وحاوية `laravel.test` هي حاوية التطبيق الرئيسية التي ستشغّل تطبيقك.

قبل تشغيل Sail، تأكد من عدم وجود خوادم (server) ويب أو قواعد بيانات أخرى تعمل على جهازك المحلي. ولتشغيل جميع حاويات Docker المعرّفة في الملف `compose.yaml` الخاص بتطبيقك، نفّذ الأمر `up`:

```shell
sail up
```

ولتشغيل جميع حاويات Docker في الخلفية، يمكنك تشغيل Sail في وضع «منفصل» (detached):

```shell
sail up -d
```

بعد تشغيل حاويات التطبيق، يمكنك الوصول إلى المشروع في متصفح الويب عبر: http://localhost.

ولإيقاف جميع الحاويات، يمكنك ببساطة الضغط على Control + C لإيقاف تنفيذها. أو، إذا كانت الحاويات تعمل في الخلفية، فيمكنك استخدام الأمر `stop`:

```shell
sail stop
```

<a name="executing-sail-commands"></a>
## تنفيذ الأوامر

عند استخدام Laravel Sail، يعمل تطبيقك داخل حاوية Docker ويكون معزولًا عن جهازك المحلي. لكن Sail يوفّر طريقة مريحة لتشغيل أوامر متنوعة على تطبيقك، مثل أي أوامر PHP تريدها وأوامر Artisan وأوامر Composer وأوامر Node / NPM.

**عند قراءة توثيق Laravel، سترى كثيرًا إشارات إلى أوامر Composer وArtisan وNode / NPM لا تذكر Sail.** تفترض هذه الأمثلة أن هذه الأدوات مثبّتة على جهازك المحلي. وإذا كنت تستخدم Sail بوصفه بيئة التطوير المحلية لـ Laravel، فعليك تنفيذ تلك الأوامر عبر Sail:

```shell
# Running Artisan commands locally...
php artisan queue:work

# Running Artisan commands within Laravel Sail...
sail artisan queue:work
```

<a name="executing-php-commands"></a>
### تنفيذ أوامر PHP

يمكن تنفيذ أوامر PHP باستخدام الأمر `php`. وبالطبع ستُنفَّذ هذه الأوامر بإصدار PHP المضبوط لتطبيقك. وللمزيد حول إصدارات PHP المتاحة في Laravel Sail، راجع [توثيق إصدارات PHP](#sail-php-versions):

```shell
sail php --version

sail php script.php
```

<a name="executing-composer-commands"></a>
### تنفيذ أوامر Composer

يمكن تنفيذ أوامر Composer باستخدام الأمر `composer`. وتتضمن حاوية التطبيق في Laravel Sail تثبيتًا لـ Composer:

```shell
sail composer require laravel/sanctum
```

<a name="executing-artisan-commands"></a>
### تنفيذ أوامر Artisan

يمكن تنفيذ أوامر Laravel Artisan باستخدام الأمر `artisan`:

```shell
sail artisan queue:work
```

<a name="executing-node-npm-commands"></a>
### تنفيذ أوامر Node / NPM

يمكن تنفيذ أوامر Node باستخدام الأمر `node`، بينما تُنفَّذ أوامر NPM باستخدام الأمر `npm`:

```shell
sail node --version

sail npm run dev
```

وإن شئت، يمكنك استخدام Yarn بدلًا من NPM:

```shell
sail yarn
```

<a name="interacting-with-sail-databases"></a>
## التعامل مع قواعد البيانات

<a name="mysql"></a>
### MySQL

كما لاحظت على الأرجح، يحتوي الملف `compose.yaml` في تطبيقك على عنصر لحاوية MySQL. تستخدم حاوية MySQL هذه [وحدة تخزين Docker (Docker volume)](https://docs.docker.com/storage/volumes/) كي تبقى البيانات المخزنة في قاعدة بياناتك محفوظة حتى عند إيقاف الحاويات وإعادة تشغيلها.

بالإضافة إلى ذلك، عند تشغيل حاوية MySQL لأول مرة، ستنشئ لك قاعدتي بيانات. الأولى تُسمّى بقيمة متغير البيئة (environment variable) `DB_DATABASE`، وهي للتطوير المحلي. والثانية قاعدة بيانات اختبار مخصصة تُسمّى `testing`، وتضمن ألا تتداخل اختباراتك مع بيانات التطوير.

بعد تشغيل الحاويات، يمكنك الاتصال من داخل تطبيقك بنسخة MySQL بضبط متغير البيئة `DB_HOST` في ملف `.env` الخاص بتطبيقك على `mysql`.

وللاتصال بقاعدة بيانات MySQL الخاصة بتطبيقك من جهازك المحلي، يمكنك استخدام تطبيق رسومي لإدارة قواعد البيانات مثل [TablePlus](https://tableplus.com). افتراضيًا، يمكن الوصول إلى قاعدة بيانات MySQL على `localhost` عبر المنفذ 3306، وتطابق بيانات الدخول قيم متغيري البيئة `DB_USERNAME` و`DB_PASSWORD`. أو يمكنك الاتصال بالمستخدم `root`، الذي يستخدم أيضًا قيمة متغير البيئة `DB_PASSWORD` ككلمة مرور له.

<a name="mongodb"></a>
### MongoDB

إذا اخترت تثبيت خدمة [MongoDB](https://www.mongodb.com/) عند تثبيت Sail، فإن الملف `compose.yaml` في تطبيقك يحتوي على عنصر لحاوية [MongoDB Atlas Local](https://www.mongodb.com/docs/atlas/cli/current/atlas-cli-local-cloud/)، التي توفّر قاعدة بيانات المستندات MongoDB مع ميزات Atlas مثل [فهارس البحث (Search Indexes)](https://www.mongodb.com/docs/atlas/atlas-search/). تستخدم حاوية MongoDB هذه [وحدة تخزين Docker (Docker volume)](https://docs.docker.com/storage/volumes/) كي تبقى البيانات المخزنة في قاعدة بياناتك محفوظة حتى عند إيقاف الحاويات وإعادة تشغيلها.

بعد تشغيل الحاويات، يمكنك الاتصال من داخل تطبيقك بنسخة MongoDB بضبط متغير البيئة (environment variable) `MONGODB_URI` في ملف `.env` الخاص بتطبيقك على `mongodb://mongodb:27017`. المصادقة (authentication) معطّلة افتراضيًا، لكن يمكنك ضبط متغيري البيئة `MONGODB_USERNAME` و`MONGODB_PASSWORD` لتفعيلها قبل تشغيل حاوية `mongodb`. ثم أضف بيانات الاعتماد إلى سلسلة الاتصال:

```ini
MONGODB_USERNAME=user
MONGODB_PASSWORD=laravel
MONGODB_URI=mongodb://${MONGODB_USERNAME}:${MONGODB_PASSWORD}@mongodb:27017
```

ولتكامل سلس بين MongoDB وتطبيقك، يمكنك تثبيت [الـ package الرسمي الذي تتولى MongoDB صيانته](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/).

وللاتصال بقاعدة بيانات MongoDB الخاصة بتطبيقك من جهازك المحلي، يمكنك استخدام واجهة رسومية مثل [Compass](https://www.mongodb.com/products/tools/compass). افتراضيًا، يمكن الوصول إلى قاعدة بيانات MongoDB على `localhost` عبر المنفذ `27017`.

<a name="redis"></a>
### Redis

يحتوي الملف `compose.yaml` في تطبيقك أيضًا على عنصر لحاوية [Redis](https://redis.io). تستخدم حاوية Redis هذه [وحدة تخزين Docker (Docker volume)](https://docs.docker.com/storage/volumes/) كي تبقى البيانات المخزنة في نسخة Redis محفوظة حتى عند إيقاف الحاويات وإعادة تشغيلها. وبعد تشغيل الحاويات، يمكنك الاتصال من داخل تطبيقك بنسخة Redis بضبط متغير البيئة (environment variable) `REDIS_HOST` في ملف `.env` الخاص بتطبيقك على `redis`.

وللاتصال بقاعدة بيانات Redis الخاصة بتطبيقك من جهازك المحلي، يمكنك استخدام تطبيق رسومي لإدارة قواعد البيانات مثل [TablePlus](https://tableplus.com). افتراضيًا، يمكن الوصول إلى قاعدة بيانات Redis على `localhost` عبر المنفذ 6379.

<a name="valkey"></a>
### Valkey

إذا اخترت تثبيت خدمة Valkey عند تثبيت Sail، فسيحتوي الملف `compose.yaml` في تطبيقك على عنصر لـ[Valkey](https://valkey.io/). تستخدم حاوية Valkey هذه [وحدة تخزين Docker (Docker volume)](https://docs.docker.com/storage/volumes/) كي تبقى البيانات المخزنة في نسخة Valkey محفوظة حتى عند إيقاف الحاويات وإعادة تشغيلها. ويمكنك الاتصال بحاوية Valkey هذه في تطبيقك بضبط متغير البيئة (environment variable) `REDIS_HOST` في ملف `.env` الخاص بتطبيقك على `valkey`.

وللاتصال بقاعدة بيانات Valkey الخاصة بتطبيقك من جهازك المحلي، يمكنك استخدام تطبيق رسومي لإدارة قواعد البيانات مثل [TablePlus](https://tableplus.com). افتراضيًا، يمكن الوصول إلى قاعدة بيانات Valkey على `localhost` عبر المنفذ 6379.

<a name="meilisearch"></a>
### Meilisearch

إذا اخترت تثبيت خدمة [Meilisearch](https://www.meilisearch.com) عند تثبيت Sail، فسيحتوي الملف `compose.yaml` في تطبيقك على عنصر لمحرك البحث القوي هذا، المتكامل مع [Laravel Scout](/docs/{{version}}/scout). وبعد تشغيل الحاويات، يمكنك الاتصال من داخل تطبيقك بنسخة Meilisearch بضبط متغير البيئة (environment variable) `MEILISEARCH_HOST` على `http://meilisearch:7700`.

ومن جهازك المحلي، يمكنك الوصول إلى لوحة إدارة Meilisearch على الويب بالانتقال إلى `http://localhost:7700` في متصفحك.

<a name="typesense"></a>
### Typesense

إذا اخترت تثبيت خدمة [Typesense](https://typesense.org) عند تثبيت Sail، فسيحتوي الملف `compose.yaml` في تطبيقك على عنصر لمحرك البحث مفتوح المصدر فائق السرعة هذا، المتكامل أصلًا مع [Laravel Scout](/docs/{{version}}/scout#typesense). وبعد تشغيل الحاويات، يمكنك الاتصال من داخل تطبيقك بنسخة Typesense بضبط متغيرات البيئة (environment variable) التالية:

```ini
TYPESENSE_HOST=typesense
TYPESENSE_PORT=8108
TYPESENSE_PROTOCOL=http
TYPESENSE_API_KEY=xyz
```

ومن جهازك المحلي، يمكنك الوصول إلى الـ API الخاص بـ Typesense عبر `http://localhost:8108`.

<a name="file-storage"></a>
## تخزين الملفات

إذا كنت تخطط لاستخدام Amazon S3 لتخزين الملفات أثناء تشغيل تطبيقك في بيئة الإنتاج، فقد ترغب في تثبيت خدمة [RustFS](https://rustfs.com) عند تثبيت Sail. يوفّر RustFS API متوافقًا مع S3 يمكنك استخدامه للتطوير محليًا مع الـ driver `s3` لتخزين الملفات في Laravel دون إنشاء حاويات تخزين (buckets) «تجريبية» في بيئة S3 الإنتاجية. وإذا اخترت تثبيت RustFS أثناء تثبيت Sail، فسيُضاف قسم إعدادات لـ RustFS إلى الملف `compose.yaml` في تطبيقك.

افتراضيًا، يحتوي ملف الإعدادات `filesystems` في تطبيقك على إعداد للـ disk `s3`. وإلى جانب استخدام هذا الـ disk للتعامل مع Amazon S3، يمكنك استخدامه للتعامل مع أي خدمة تخزين ملفات متوافقة مع S3 مثل RustFS، بمجرد تعديل متغيرات البيئة (environment variable) المرتبطة التي تتحكم في إعداده. فمثلًا، عند استخدام RustFS، ينبغي تعريف متغيرات البيئة لنظام الملفات كما يلي:

```ini
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=sail
AWS_SECRET_ACCESS_KEY=password
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=local
AWS_ENDPOINT=http://rustfs:9000
AWS_USE_PATH_STYLE_ENDPOINT=true
```

<a name="running-tests"></a>
## تشغيل الاختبارات

يوفّر Laravel دعمًا رائعًا للاختبار دون إعداد مسبق، ويمكنك استخدام الأمر `test` في Sail لتشغيل [اختبارات الميزات (feature test) والوحدات (unit test)](/docs/{{version}}/testing) في تطبيقك. ويمكن أيضًا تمرير أي خيارات CLI يقبلها Pest / PHPUnit إلى الأمر `test`:

```shell
sail test

sail test --group orders
```

الأمر `test` في Sail مكافئ لتشغيل أمر Artisan `test`:

```shell
sail artisan test
```

افتراضيًا، سينشئ Sail قاعدة بيانات `testing` مخصصة كي لا تتداخل اختباراتك مع الحالة الحالية لقاعدة بياناتك. وفي تثبيت Laravel الافتراضي، سيضبط Sail أيضًا ملف `phpunit.xml` لاستخدام قاعدة البيانات هذه عند تنفيذ اختباراتك:

```xml
<env name="DB_DATABASE" value="testing"/>
```

<a name="laravel-dusk"></a>
### Laravel Dusk

يوفّر [Laravel Dusk](/docs/{{version}}/dusk) API معبّرًا وسهل الاستخدام لأتمتة المتصفح واختباره. وبفضل Sail، يمكنك تشغيل هذه الاختبارات دون الحاجة إطلاقًا إلى تثبيت Selenium أو أي أدوات أخرى على جهازك المحلي. وللبدء، أزل التعليق عن خدمة Selenium في الملف `compose.yaml` الخاص بتطبيقك:

```yaml
selenium:
    image: 'selenium/standalone-chrome'
    extra_hosts:
      - 'host.docker.internal:host-gateway'
    volumes:
        - '/dev/shm:/dev/shm'
    networks:
        - sail
```

بعد ذلك، تأكد من أن الخدمة `laravel.test` في الملف `compose.yaml` الخاص بتطبيقك تحتوي على عنصر `depends_on` للخدمة `selenium`:

```yaml
depends_on:
    - mysql
    - redis
    - selenium
```

وأخيرًا، يمكنك تشغيل الـ test suite الخاص بـ Dusk بتشغيل Sail ثم تنفيذ الأمر `dusk`:

```shell
sail dusk
```

<a name="selenium-on-apple-silicon"></a>
#### Selenium على Apple Silicon

إذا كان جهازك المحلي يحتوي على شريحة Apple Silicon، فيجب أن تستخدم خدمة `selenium` الصورة `selenium/standalone-chromium`:

```yaml
selenium:
    image: 'selenium/standalone-chromium'
    extra_hosts:
        - 'host.docker.internal:host-gateway'
    volumes:
        - '/dev/shm:/dev/shm'
    networks:
        - sail
```

<a name="previewing-emails"></a>
## معاينة رسائل البريد

يحتوي الملف `compose.yaml` الافتراضي في Laravel Sail على عنصر خدمة لـ[Mailpit](https://github.com/axllent/mailpit). يعترض Mailpit رسائل البريد التي يرسلها تطبيقك أثناء التطوير المحلي، ويوفّر واجهة ويب مريحة لمعاينة رسائل بريدك في المتصفح. وعند استخدام Sail، يكون المضيف الافتراضي لـ Mailpit هو `mailpit` ويتوفر عبر المنفذ 1025:

```ini
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_ENCRYPTION=null
```

وعندما يكون Sail قيد التشغيل، يمكنك الوصول إلى واجهة ويب Mailpit عبر: http://localhost:8025

وإذا اخترت تثبيت خدمة [Mailtrap Local](https://github.com/mailtrap/mailtrap-local) عند تثبيت Sail، أو أضفتها لاحقًا باستخدام أمر Artisan `sail:add`، فسيحتوي الملف `compose.yaml` في تطبيقك على عنصر لهذه الأداة الملتقِطة للبريد بدلًا من ذلك. والمضيف الافتراضي لـ Mailtrap Local هو `mailtrap-local` ويتوفر عبر المنفذ 3535:

```ini
MAIL_HOST=mailtrap-local
MAIL_PORT=3535
```

وعندما يكون Sail قيد التشغيل، يمكنك الوصول إلى واجهة ويب Mailtrap Local عبر: http://localhost:3550

<a name="sail-container-cli"></a>
## واجهة CLI للحاوية

قد ترغب أحيانًا في بدء جلسة Bash داخل حاوية تطبيقك. يمكنك استخدام الأمر `shell` للاتصال بحاوية تطبيقك، مما يتيح لك فحص ملفاتها والخدمات المثبّتة فيها وتنفيذ أي أوامر صدفة تريدها داخلها:

```shell
sail shell

sail root-shell
```

ولبدء جلسة [Laravel Tinker](https://github.com/laravel/tinker) جديدة، يمكنك تنفيذ الأمر `tinker`:

```shell
sail tinker
```

<a name="sail-php-versions"></a>
## إصدارات PHP

يدعم Sail حاليًا تشغيل تطبيقك عبر PHP 8.5 أو 8.4 أو 8.3 أو 8.2 أو 8.1 أو PHP 8.0. وإصدار PHP الافتراضي الذي يستخدمه Sail حاليًا هو PHP 8.5. ولتغيير إصدار PHP الذي يشغّل تطبيقك، عليك تحديث تعريف `build` للحاوية `laravel.test` في الملف `compose.yaml` الخاص بتطبيقك:

```yaml
# PHP 8.5
context: ./vendor/laravel/sail/runtimes/8.5

# PHP 8.4
context: ./vendor/laravel/sail/runtimes/8.4

# PHP 8.3
context: ./vendor/laravel/sail/runtimes/8.3

# PHP 8.2
context: ./vendor/laravel/sail/runtimes/8.2

# PHP 8.1
context: ./vendor/laravel/sail/runtimes/8.1

# PHP 8.0
context: ./vendor/laravel/sail/runtimes/8.0
```

بالإضافة إلى ذلك، قد ترغب في تحديث اسم `image` ليعكس إصدار PHP الذي يستخدمه تطبيقك. وهذا الخيار معرّف أيضًا في الملف `compose.yaml` الخاص بتطبيقك:

```yaml
image: sail-8.2/app
```

بعد تحديث الملف `compose.yaml` الخاص بتطبيقك، عليك إعادة بناء صور الحاويات:

```shell
sail build --no-cache

sail up
```

<a name="sail-php-extensions"></a>
### امتدادات PHP إضافية

تتضمن صور التشغيل في Sail مجموعة من امتدادات PHP الشائعة. وإذا كان تطبيقك يحتاج إلى امتدادات إضافية، فيمكنك تثبيتها أثناء بناء الصورة بإضافة وسيط (argument) بناء `PHP_EXTENSIONS` تفصل بين قيمه مسافات إلى الخدمة `laravel.test` في الملف `compose.yaml` الخاص بتطبيقك:

```yaml
build:
    args:
        WWWGROUP: '${WWWGROUP}'
        PHP_EXTENSIONS: 'gmp imagick'
```

بعد تحديث الملف `compose.yaml` الخاص بتطبيقك، عليك إعادة بناء صور الحاويات.

<a name="sail-node-versions"></a>
## إصدارات Node

يثبّت Sail الإصدار 24 من Node افتراضيًا. ولتغيير إصدار Node الذي يُثبَّت عند بناء الصور، يمكنك تحديث تعريف `build.args` للخدمة `laravel.test` في الملف `compose.yaml` الخاص بتطبيقك:

```yaml
build:
    args:
        WWWGROUP: '${WWWGROUP}'
        NODE_VERSION: '18'
```

بعد تحديث الملف `compose.yaml` الخاص بتطبيقك، عليك إعادة بناء صور الحاويات:

```shell
sail build --no-cache

sail up
```

<a name="sharing-your-site"></a>
## مشاركة موقعك

قد تحتاج أحيانًا إلى مشاركة موقعك علنًا لعرضه على زميل أو لاختبار تكاملات webhook مع تطبيقك. ولمشاركة موقعك، يمكنك استخدام الأمر `share`. وبعد تنفيذ هذا الأمر، ستحصل على URL عشوائي من النطاق `laravel-sail.site` يمكنك استخدامه للوصول إلى تطبيقك:

```shell
sail share
```

وعند مشاركة موقعك عبر الأمر `share`، عليك ضبط الوكلاء الموثوقين (trusted proxies) لتطبيقك باستخدام الـ middleware `trustProxies` في الملف `bootstrap/app.php` الخاص بتطبيقك. وإلا فلن تتمكن الـ helpers التي تولّد الروابط مثل `url` و`route` من تحديد مضيف HTTP الصحيح الذي ينبغي استخدامه عند توليد الروابط:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(at: '*');
})
```

وإذا أردت اختيار النطاق الفرعي لموقعك المشارَك، فيمكنك تمرير الخيار `subdomain` عند تنفيذ الأمر `share`:

```shell
sail share --subdomain=my-sail-site
```

> [!NOTE]
> يعمل الأمر `share` بواسطة [Expose](https://github.com/beyondcode/expose)، وهي خدمة مفتوحة المصدر لإنشاء الأنفاق (tunneling) من [BeyondCode](https://beyondco.de).

<a name="debugging-with-xdebug"></a>
## تصحيح الأخطاء باستخدام Xdebug

تتضمن إعدادات Docker في Laravel Sail دعمًا لـ[Xdebug](https://xdebug.org/)، وهو مصحّح أخطاء (debugger) شائع وقوي للغة PHP. ولتفعيل Xdebug، تأكد من أنك [نشرت إعدادات Sail](#sail-customization). ثم أضف المتغيرات (variable) التالية إلى ملف `.env` الخاص بتطبيقك لإعداد Xdebug:

```ini
SAIL_XDEBUG_MODE=develop,debug,coverage
```

بعد ذلك، تأكد من أن ملف `php.ini` المنشور لديك يتضمن الإعدادات التالية كي يُفعَّل Xdebug في الأوضاع المحددة:

```ini
[xdebug]
xdebug.mode=${XDEBUG_MODE}
```

بعد تعديل ملف `php.ini`، تذكّر إعادة بناء صور Docker كي يسري مفعول تغييراتك في ملف `php.ini`:

```shell
sail build --no-cache
```

#### إعداد عنوان IP للمضيف في Linux

داخليًا، يُعرَّف متغير البيئة (environment variable) `XDEBUG_CONFIG` بالقيمة `client_host=host.docker.internal` كي يُضبط Xdebug بشكل صحيح على Mac وWindows (WSL2). وإذا كان جهازك المحلي يعمل بنظام Linux وتستخدم Docker 20.10 أو أحدث، فإن `host.docker.internal` متاح ولا حاجة إلى أي إعداد يدوي.

أما في إصدارات Docker الأقدم من 20.10، فإن `host.docker.internal` غير مدعوم على Linux، وسيتعين عليك تحديد عنوان IP للمضيف يدويًا. ولفعل ذلك، اضبط عنوان IP ثابتًا لحاويتك بتعريف شبكة مخصصة في الملف `compose.yaml`:

```yaml
networks:
  custom_network:
    ipam:
      config:
        - subnet: 172.20.0.0/16

services:
  laravel.test:
    networks:
      custom_network:
        ipv4_address: 172.20.0.2
```

بعد ضبط عنوان IP الثابت، عرّف المتغير SAIL_XDEBUG_CONFIG في ملف .env الخاص بتطبيقك:

```ini
SAIL_XDEBUG_CONFIG="client_host=172.20.0.2"
```

<a name="xdebug-cli-usage"></a>
### استخدام Xdebug من سطر الأوامر

يمكن استخدام الأمر `sail debug` لبدء جلسة تصحيح عند تشغيل أمر Artisan:

```shell
# Run an Artisan command without Xdebug...
sail artisan migrate

# Run an Artisan command with Xdebug...
sail debug migrate
```

<a name="xdebug-browser-usage"></a>
### استخدام Xdebug من المتصفح

لتصحيح أخطاء تطبيقك أثناء التعامل معه عبر متصفح الويب، اتبع [التعليمات التي يوفرها Xdebug](https://xdebug.org/docs/step_debug#web-application) لبدء جلسة Xdebug من المتصفح.

وإذا كنت تستخدم PhpStorm، فراجع توثيق JetBrains حول [التصحيح دون إعداد (zero-configuration debugging)](https://www.jetbrains.com/help/phpstorm/zero-configuration-debugging.html).

> [!WARNING]
> يعتمد Laravel Sail على `artisan serve` لتشغيل تطبيقك. ولا يقبل الأمر `artisan serve` المتغيرين `XDEBUG_CONFIG` و`XDEBUG_MODE` إلا ابتداءً من الإصدار 8.53.0 من Laravel. أما الإصدارات الأقدم من Laravel (8.52.0 وما دونها) فلا تدعم هذين المتغيرين (variable) ولن تقبل اتصالات التصحيح.

<a name="sail-customization"></a>
## التخصيص

بما أن Sail ليس سوى Docker، فأنت حر في تخصيص كل شيء فيه تقريبًا. ولنشر ملفات Dockerfile الخاصة بـ Sail نفسه، يمكنك تنفيذ الأمر `sail:publish`:

```shell
sail artisan sail:publish
```

بعد تشغيل هذا الأمر، ستوضع ملفات Dockerfile وملفات الإعدادات الأخرى التي يستخدمها Laravel Sail داخل المجلد `docker` في جذر تطبيقك. وبعد تخصيص تثبيت Sail، قد ترغب في تغيير اسم الصورة لحاوية التطبيق في الملف `compose.yaml` الخاص بتطبيقك. وبعد ذلك، أعد بناء حاويات تطبيقك باستخدام الأمر `build`. ويكتسب إعطاء صورة التطبيق اسمًا فريدًا أهمية خاصة إذا كنت تستخدم Sail لتطوير عدة تطبيقات Laravel على جهاز واحد:

```shell
sail build --no-cache
```
