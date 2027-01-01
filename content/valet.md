# Laravel Valet

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [ترقية Valet](#upgrading-valet)
- [تشغيل المواقع](#serving-sites)
    - [الأمر `park`](#the-park-command)
    - [الأمر `link`](#the-link-command)
    - [تأمين المواقع باستخدام TLS](#securing-sites)
    - [تشغيل موقع افتراضي](#serving-a-default-site)
    - [إصدار PHP لكل موقع](#per-site-php-versions)
- [مشاركة المواقع](#sharing-sites)
    - [مشاركة المواقع على شبكتك المحلية](#sharing-sites-on-your-local-network)
- [متغيرات البيئة الخاصة بالموقع](#site-specific-environment-variables)
- [تمرير الطلبات إلى الخدمات](#proxying-services)
- [الـ drivers المخصصة لـ Valet](#custom-valet-drivers)
    - [الـ drivers المحلية](#local-drivers)
- [أوامر Valet الأخرى](#other-valet-commands)
- [مجلدات Valet وملفاته](#valet-directories-and-files)
    - [الوصول إلى القرص](#disk-access)

<a name="introduction"></a>
## مقدمة

> [!NOTE]
> هل تبحث عن طريقة أسهل لتطوير تطبيقات Laravel على macOS أو Windows؟ جرّب [Laravel Herd](https://herd.laravel.com). يضم Herd كل ما تحتاجه للبدء في التطوير باستخدام Laravel، بما في ذلك Valet وPHP وComposer.

[Laravel Valet](https://github.com/laravel/valet) بيئة تطوير مخصصة لمحبي البساطة على macOS. يهيّئ Laravel Valet جهاز Mac ليشغّل [Nginx](https://www.nginx.com/) في الخلفية دائمًا عند بدء تشغيل الجهاز. ثم يوجّه Valet، باستخدام [DnsMasq](https://en.wikipedia.org/wiki/Dnsmasq)، جميع الطلبات (request) الموجهة إلى النطاق `*.test` إلى المواقع المثبّتة على جهازك المحلي.

بعبارة أخرى، Valet بيئة تطوير سريعة جدًا لـ Laravel لا تستهلك سوى نحو 7 ميغابايت من الذاكرة (RAM). لا يُعدّ Valet بديلًا كاملًا عن [Sail](/docs/{{version}}/sail) أو [Homestead](/docs/{{version}}/homestead)، لكنه بديل ممتاز إذا كنت تريد أساسيات مرنة، أو تفضّل السرعة القصوى، أو تعمل على جهاز ذاكرته محدودة.

يدعم Valet دون إعداد مسبق أنواعًا كثيرة من المشاريع، منها على سبيل المثال لا الحصر:

<style>
    #valet-support > ul {
        column-count: 3; -moz-column-count: 3; -webkit-column-count: 3;
        line-height: 1.9;
    }
</style>

<div id="valet-support" markdown="1">

- [Laravel](https://laravel.com)
- [Bedrock](https://roots.io/bedrock/)
- [CakePHP 3](https://cakephp.org)
- [ConcreteCMS](https://www.concretecms.com/)
- [Contao](https://contao.org/en/)
- [Craft](https://craftcms.com)
- [Drupal](https://www.drupal.org/)
- [ExpressionEngine](https://www.expressionengine.com/)
- [Jigsaw](https://jigsaw.tighten.co)
- [Joomla](https://www.joomla.org/)
- [Katana](https://github.com/themsaid/katana)
- [Kirby](https://getkirby.com/)
- [Magento](https://magento.com/)
- [OctoberCMS](https://octobercms.com/)
- [Sculpin](https://sculpin.io/)
- [Slim](https://www.slimframework.com)
- [Statamic](https://statamic.com)
- HTML ثابت (Static HTML)
- [Symfony](https://symfony.com)
- [WordPress](https://wordpress.org)
- [Zend](https://framework.zend.com)

</div>

ومع ذلك، يمكنك توسيع Valet بإضافة [الـ drivers المخصصة](#custom-valet-drivers) الخاصة بك.

<a name="installation"></a>
## التثبيت

> [!WARNING]
> يتطلب Valet نظام macOS وأداة [Homebrew](https://brew.sh/). قبل التثبيت، تأكد من أن أي برنامج آخر، مثل Apache أو Nginx، لا يستخدم المنفذ 80 على جهازك المحلي.

للبدء، تأكد أولًا من تحديث Homebrew باستخدام الأمر `update`:

```shell
brew update
```

بعد ذلك، استخدم Homebrew لتثبيت PHP:

```shell
brew install php
```

بعد تثبيت PHP، تصبح جاهزًا لتثبيت [مدير الـ packages Composer](https://getcomposer.org). كذلك تأكد من وجود المجلد `$HOME/.composer/vendor/bin` ضمن متغير «PATH» في نظامك. بعد تثبيت Composer، يمكنك تثبيت Laravel Valet بوصفه package عامًا (global) من Composer:

```shell
composer global require laravel/valet
```

وأخيرًا، يمكنك تنفيذ الأمر `install` الخاص بـ Valet. سيهيّئ هذا الأمر Valet وDnsMasq ويثبّتهما. كما ستُهيَّأ الخدمات الخلفية (daemon) التي يعتمد عليها Valet لتعمل عند بدء تشغيل نظامك:

```shell
valet install
```

بعد تثبيت Valet، جرّب تنفيذ الأمر `ping` على أي نطاق `*.test` في الطرفية (terminal)، مثل `ping foobar.test`. إذا ثُبّت Valet بشكل صحيح، فسترى هذا النطاق يستجيب على العنوان `127.0.0.1`.

سيشغّل Valet الخدمات التي يحتاجها تلقائيًا في كل مرة يُقلع فيها جهازك.

<a name="php-versions"></a>
#### إصدارات PHP

> [!NOTE]
> بدلًا من تعديل إصدار PHP العام، يمكنك أن تطلب من Valet استخدام إصدار PHP مختلف لكل موقع عبر [الأمر](#per-site-php-versions) `isolate`.

يتيح لك Valet التبديل بين إصدارات PHP باستخدام الأمر `valet use php@version`. وسيثبّت Valet إصدار PHP المحدد عبر Homebrew إذا لم يكن مثبّتًا:

```shell
valet use php@8.2

valet use php
```

يمكنك أيضًا إنشاء ملف `.valetrc` في جذر مشروعك. يجب أن يحتوي ملف `.valetrc` على إصدار PHP الذي ينبغي أن يستخدمه الموقع:

```shell
php=php@8.2
```

بعد إنشاء هذا الملف، يكفي أن تنفّذ الأمر `valet use` وسيحدّد الأمر إصدار PHP المفضل للموقع بقراءة الملف.

> [!WARNING]
> لا يشغّل Valet سوى إصدار واحد من PHP في الوقت نفسه، حتى لو كانت لديك عدة إصدارات مثبّتة.

<a name="database"></a>
#### قاعدة البيانات

إذا كان تطبيقك يحتاج إلى قاعدة بيانات، فجرّب [DBngin](https://dbngin.com)، وهي أداة مجانية متكاملة لإدارة قواعد البيانات تضم MySQL وPostgreSQL وRedis. بعد تثبيت DBngin، يمكنك الاتصال بقاعدة بياناتك على العنوان `127.0.0.1` باستخدام اسم المستخدم `root` وسلسلة نصية (string) فارغة ككلمة مرور.

<a name="resetting-your-installation"></a>
#### إعادة ضبط التثبيت

إذا واجهت مشكلة في تشغيل Valet بشكل صحيح، فإن تنفيذ الأمر `composer global require laravel/valet` متبوعًا بالأمر `valet install` سيعيد ضبط التثبيت وقد يحل مجموعة متنوعة من المشكلات. وفي حالات نادرة قد يلزم إجراء «إعادة ضبط كاملة» (hard reset) لـ Valet بتنفيذ الأمر `valet uninstall --force` متبوعًا بالأمر `valet install`.

<a name="upgrading-valet"></a>
### ترقية Valet

يمكنك تحديث تثبيت Valet بتنفيذ الأمر `composer global require laravel/valet` في الطرفية (terminal). وبعد الترقية، من الجيد تشغيل الأمر `valet install` ليتمكن Valet من إجراء ترقيات إضافية على ملفات الإعدادات إذا لزم الأمر.

<a name="upgrading-to-valet-4"></a>
#### الترقية إلى Valet 4

إذا كنت تنتقل من Valet 3 إلى Valet 4، فاتبع الخطوات التالية لترقية تثبيت Valet بشكل صحيح:

<div class="content-list" markdown="1">

- إذا أضفت ملفات `.valetphprc` لتخصيص إصدار PHP لموقعك، فأعد تسمية كل ملف `.valetphprc` إلى `.valetrc`. ثم أضف `php=` في بداية المحتوى الحالي لملف `.valetrc`.
- حدّث أي drivers مخصصة لتطابق مساحة الأسماء (namespace) والصنف الموسَّع (extension) وتحديدات النوع (type-hint) وتحديدات نوع القيمة المُرجَعة في نظام الـ drivers الجديد. يمكنك الرجوع إلى [SampleValetDriver](https://github.com/laravel/valet/blob/d7787c025e60abc24a5195dc7d4c5c6f2d984339/cli/stubs/SampleValetDriver.php) الخاص بـ Valet مثالًا على ذلك.
- إذا كنت تستخدم PHP 7.1 - 7.4 لتشغيل مواقعك، فاحرص مع ذلك على استخدام Homebrew لتثبيت إصدار PHP 8.0 أو أحدث، لأن Valet سيستخدم هذا الإصدار لتشغيل بعض سكربتاته، حتى لو لم يكن هو الإصدار المرتبط الأساسي لديك.

</div>

<a name="serving-sites"></a>
## تشغيل المواقع

بعد تثبيت Valet، تصبح جاهزًا لبدء تشغيل تطبيقات Laravel الخاصة بك. يوفّر Valet أمرين لمساعدتك في ذلك: `park` و`link`.

<a name="the-park-command"></a>
### الأمر `park`

يسجّل الأمر `park` مجلدًا على جهازك يحتوي على تطبيقاتك. وبعد «ركن» (park) المجلد في Valet، يمكن الوصول إلى جميع المجلدات الموجودة داخله من المتصفح على العنوان `http://<directory-name>.test`:

```shell
cd ~/Sites

valet park
```

هذا كل ما في الأمر. الآن سيُشغَّل تلقائيًا أي تطبيق تنشئه داخل مجلدك «المركون» وفق الصيغة `http://<directory-name>.test`. فإذا كان المجلد المركون يحتوي على مجلد باسم «laravel»، فيمكن الوصول إلى التطبيق الموجود فيه على العنوان `http://laravel.test`. كما يتيح لك Valet تلقائيًا الوصول إلى الموقع باستخدام نطاقات فرعية بمحرف بديل (wildcard) مثل `http://foo.laravel.test`.

<a name="the-link-command"></a>
### الأمر `link`

يمكن أيضًا استخدام الأمر `link` لتشغيل تطبيقات Laravel الخاصة بك. وهو مفيد إذا أردت تشغيل موقع واحد في مجلد بدلًا من المجلد بأكمله:

```shell
cd ~/Sites/laravel

valet link
```

بعد ربط تطبيق بـ Valet باستخدام الأمر `link`، يمكنك الوصول إلى التطبيق باستخدام اسم مجلده. وهكذا يمكن الوصول إلى الموقع الذي رُبط في المثال أعلاه على العنوان `http://laravel.test`. كما يتيح لك Valet تلقائيًا الوصول إلى الموقع باستخدام نطاقات فرعية بمحرف بديل (wildcard) مثل `http://foo.laravel.test`.

إذا أردت تشغيل التطبيق على اسم مضيف (hostname) مختلف، فيمكنك تمرير اسم المضيف إلى الأمر `link`. فمثلًا، يمكنك تنفيذ الأمر التالي لإتاحة التطبيق على العنوان `http://application.test`:

```shell
cd ~/Sites/laravel

valet link application
```

وبالطبع يمكنك أيضًا تشغيل التطبيقات على نطاقات فرعية باستخدام الأمر `link`:

```shell
valet link api.application
```

يمكنك تنفيذ الأمر `links` لعرض قائمة بجميع المجلدات المرتبطة لديك:

```shell
valet links
```

ويمكن استخدام الأمر `unlink` لحذف الرابط الرمزي (symbolic link) الخاص بموقع ما:

```shell
cd ~/Sites/laravel

valet unlink
```

<a name="securing-sites"></a>
### تأمين المواقع باستخدام TLS

افتراضيًا، يشغّل Valet المواقع عبر HTTP. ولكن إذا أردت تشغيل موقع عبر TLS المشفّر باستخدام HTTP/2، فيمكنك استخدام الأمر `secure`. فمثلًا، إذا كان Valet يشغّل موقعك على النطاق `laravel.test`، فعليك تنفيذ الأمر التالي لتأمينه:

```shell
valet secure laravel
```

ولإلغاء تأمين موقع والعودة إلى تمرير حركة بياناته عبر HTTP العادي، استخدم الأمر `unsecure`. وكما هو الحال مع الأمر `secure`، يقبل هذا الأمر اسم المضيف الذي تريد إلغاء تأمينه:

```shell
valet unsecure laravel
```

<a name="serving-a-default-site"></a>
### تشغيل موقع افتراضي

قد ترغب أحيانًا في ضبط Valet ليعرض موقعًا «افتراضيًا» بدلًا من الخطأ `404` عند زيارة نطاق `test` غير معروف. ولتحقيق ذلك، يمكنك إضافة الخيار `default` إلى ملف الإعدادات `~/.config/valet/config.json`، بحيث يحتوي على مسار الموقع الذي ينبغي أن يكون موقعك الافتراضي:

    "default": "/Users/Sally/Sites/example-site",

<a name="per-site-php-versions"></a>
### إصدار PHP لكل موقع

افتراضيًا، يستخدم Valet تثبيت PHP العام لديك لتشغيل مواقعك. ولكن إذا احتجت إلى دعم عدة إصدارات من PHP عبر مواقع مختلفة، فيمكنك استخدام الأمر `isolate` لتحديد إصدار PHP الذي ينبغي أن يستخدمه موقع بعينه. يهيّئ الأمر `isolate` برنامج Valet لاستخدام إصدار PHP المحدد للموقع الموجود في مجلد العمل الحالي:

```shell
cd ~/Sites/example-site

valet isolate php@8.0
```

إذا كان اسم موقعك لا يطابق اسم المجلد الذي يحتويه، فيمكنك تحديد اسم الموقع باستخدام الخيار `--site`:

```shell
valet isolate php@8.0 --site="site-name"
```

للتسهيل، يمكنك استخدام الأوامر `valet php` و`composer` و`which-php` لتمرير الاستدعاءات إلى PHP CLI المناسب أو الأداة المناسبة بحسب إصدار PHP المضبوط للموقع:

```shell
valet php
valet composer
valet which-php
```

يمكنك تنفيذ الأمر `isolated` لعرض قائمة بجميع مواقعك المعزولة وإصدارات PHP الخاصة بها:

```shell
valet isolated
```

ولإعادة موقع إلى إصدار PHP العام المثبّت في Valet، يمكنك استدعاء الأمر `unisolate` من المجلد الجذر للموقع:

```shell
valet unisolate
```

<a name="sharing-sites"></a>
## مشاركة المواقع

يتضمن Valet أمرًا لمشاركة مواقعك المحلية مع العالم، مما يوفّر طريقة سهلة لاختبار موقعك على الأجهزة المحمولة أو مشاركته مع أعضاء الفريق والعملاء.

يدعم Valet دون إعداد مسبق مشاركة مواقعك عبر ngrok أو Expose. وقبل مشاركة موقع، ينبغي أن تحدّث إعدادات Valet باستخدام الأمر `share-tool`، مع تحديد `ngrok` أو `expose` أو `cloudflared`:

```shell
valet share-tool ngrok
```

إذا اخترت أداة غير مثبّتة لديك عبر Homebrew (لـ ngrok وcloudflared) أو عبر Composer (لـ Expose)، فسيعرض عليك Valet تلقائيًا تثبيتها. وبالطبع تتطلب الأداتان كلتاهما المصادقة (authentication) على حسابك في ngrok أو Expose قبل أن تبدأ مشاركة المواقع.

لمشاركة موقع، انتقل إلى مجلد الموقع في الطرفية (terminal) ونفّذ الأمر `share` الخاص بـ Valet. سيُوضع في الحافظة URL يمكن الوصول إليه علنًا، وسيكون جاهزًا للصقه مباشرة في المتصفح أو لمشاركته مع فريقك:

```shell
cd ~/Sites/laravel

valet share
```

ولإيقاف مشاركة موقعك، يمكنك الضغط على `Control + C`.

> [!WARNING]
> إذا كنت تستخدم خادم (server) DNS مخصصًا (مثل `1.1.1.1`)، فقد لا تعمل المشاركة عبر ngrok بشكل صحيح. إذا كان هذا هو الحال على جهازك، فافتح إعدادات النظام في Mac، ثم انتقل إلى إعدادات الشبكة (Network)، وافتح الإعدادات المتقدمة (Advanced)، ثم انتقل إلى تبويب DNS وأضف `127.0.0.1` بوصفه أول خادم DNS.

<a name="sharing-sites-via-ngrok"></a>
#### مشاركة المواقع عبر Ngrok

تتطلب مشاركة موقعك باستخدام ngrok أن [تنشئ حسابًا في ngrok](https://dashboard.ngrok.com/signup) وأن [تُعدّ authentication token](https://dashboard.ngrok.com/get-started/your-authtoken). وبعد الحصول على الـ authentication token، يمكنك تحديث إعدادات Valet بهذا الـ token:

```shell
valet set-ngrok-token YOUR_TOKEN_HERE
```

> [!NOTE]
> يمكنك تمرير معاملات (parameter) إضافية خاصة بـ ngrok إلى الأمر share، مثل `valet share --region=eu`. لمزيد من المعلومات، راجع [توثيق ngrok](https://ngrok.com/docs).

<a name="sharing-sites-via-expose"></a>
#### مشاركة المواقع عبر Expose

تتطلب مشاركة موقعك باستخدام Expose أن [تنشئ حسابًا في Expose](https://expose.dev/register) وأن [تصادق على Expose عبر الـ authentication token](https://expose.dev/docs/getting-started/authentication).

يمكنك الرجوع إلى [توثيق Expose](https://expose.dev/docs) لمعرفة المعاملات (parameter) الإضافية لسطر الأوامر التي يدعمها.

<a name="sharing-sites-on-your-local-network"></a>
### مشاركة المواقع على شبكتك المحلية

افتراضيًا، يقصر Valet حركة البيانات الواردة على الواجهة الداخلية `127.0.0.1` حتى لا يتعرض جهاز التطوير لديك لمخاطر أمنية قادمة من الإنترنت.

إذا أردت السماح للأجهزة الأخرى على شبكتك المحلية بالوصول إلى مواقع Valet على جهازك عبر عنوان IP الخاص به (مثل: `192.168.1.10/application.test`)، فعليك تعديل ملف إعدادات Nginx المناسب لذلك الموقع يدويًا لإزالة القيد المفروض على الـ directive `listen`. يجب أن تزيل البادئة `127.0.0.1:` من الـ directive `listen` الخاص بالمنفذين 80 و443.

إذا لم تنفّذ الأمر `valet secure` على المشروع، فيمكنك فتح الوصول عبر الشبكة لجميع المواقع التي لا تستخدم HTTPS بتعديل الملف `/usr/local/etc/nginx/valet/valet.conf`. أما إذا كنت تشغّل موقع المشروع عبر HTTPS (أي نفّذت الأمر `valet secure` للموقع)، فعليك تعديل الملف `~/.config/valet/Nginx/app-name.test`.

بعد تحديث إعدادات Nginx، نفّذ الأمر `valet restart` لتطبيق التغييرات.

<a name="site-specific-environment-variables"></a>
## متغيرات البيئة الخاصة بالموقع

تعتمد بعض التطبيقات المبنية على أطر عمل (framework) أخرى على متغيرات البيئة (environment variable) الخاصة بالخادم (server)، لكنها لا توفّر طريقة لضبط هذه المتغيرات داخل المشروع. يتيح لك Valet ضبط متغيرات بيئة خاصة بكل موقع بإضافة ملف `.valet-env.php` في جذر مشروعك. يجب أن يُرجع هذا الملف مصفوفة (array) من أزواج موقع / متغير بيئة، وستُضاف هذه الأزواج إلى المصفوفة العامة `$_SERVER` لكل موقع محدد في المصفوفة:

```php
<?php

return [
    // Set $_SERVER['key'] to "value" for the laravel.test site...
    'laravel' => [
        'key' => 'value',
    ],

    // Set $_SERVER['key'] to "value" for all sites...
    '*' => [
        'key' => 'value',
    ],
];
```

<a name="proxying-services"></a>
## تمرير الطلبات إلى الخدمات

قد ترغب أحيانًا في تمرير نطاق من نطاقات Valet إلى خدمة أخرى على جهازك المحلي. فمثلًا، قد تحتاج أحيانًا إلى تشغيل Valet مع تشغيل موقع آخر منفصل في Docker؛ لكن Valet وDocker لا يستطيعان معًا استخدام المنفذ 80 في الوقت نفسه.

ولحل هذه المشكلة، يمكنك استخدام الأمر `proxy` لإنشاء وكيل (proxy). فمثلًا، يمكنك تمرير كل حركة البيانات من `http://elasticsearch.test` إلى `http://127.0.0.1:9200`:

```shell
# Proxy over HTTP...
valet proxy elasticsearch http://127.0.0.1:9200

# Proxy over TLS + HTTP/2...
valet proxy elasticsearch http://127.0.0.1:9200 --secure
```

ويمكنك إزالة الوكيل باستخدام الأمر `unproxy`:

```shell
valet unproxy elasticsearch
```

ويمكنك استخدام الأمر `proxies` لعرض قائمة بجميع إعدادات المواقع التي تُمرَّر عبر وكيل:

```shell
valet proxies
```

<a name="custom-valet-drivers"></a>
## الـ drivers المخصصة لـ Valet

يمكنك كتابة driver خاص بك في Valet لتشغيل تطبيقات PHP المبنية على إطار عمل (framework) أو نظام إدارة محتوى لا يدعمه Valet بشكل أصلي. عند تثبيت Valet، يُنشأ المجلد `~/.config/valet/Drivers` الذي يحتوي على ملف `SampleValetDriver.php`. يتضمن هذا الملف نموذجًا لتنفيذ driver يوضح كيفية كتابة driver مخصص. تتطلب كتابة الـ driver أن تنفّذ (implement) ثلاث دوال فقط: `serves` و`isStaticFile` و`frontControllerPath`.

تستقبل الدوال الثلاثة جميعها القيم `$sitePath` و`$siteName` و`$uri` وسائط (argument) لها. القيمة `$sitePath` هي المسار الكامل للموقع الذي يُشغَّل على جهازك، مثل `/Users/Lisa/Sites/my-project`. والقيمة `$siteName` هي جزء «المضيف» / «اسم الموقع» من النطاق (`my-project`). أما `$uri` فهي URI الطلب (request) الوارد (`/foo/bar`).

بعد أن تنتهي من كتابة driver Valet المخصص، ضعه في المجلد `~/.config/valet/Drivers` مع الالتزام بنمط التسمية `FrameworkValetDriver.php`. فمثلًا، إذا كنت تكتب driver Valet مخصصًا لـ WordPress، فيجب أن يكون اسم الملف `WordPressValetDriver.php`.

لنلقِ نظرة على مثال لتنفيذ كل دالة من الدوال التي يجب أن ينفّذها driver Valet المخصص.

<a name="the-serves-method"></a>
#### الدالة `serves`

يجب أن تُرجع الدالة `serves` القيمة `true` إذا كان ينبغي للـ driver معالجة الطلب (request) الوارد، وإلا فيجب أن تُرجع `false`. لذا ينبغي أن تحاول داخل هذه الدالة تحديد ما إذا كان المسار `$sitePath` المعطى يحتوي على مشروع من النوع الذي تريد تشغيله.

فمثلًا، لنفترض أننا نكتب `WordPressValetDriver`. قد تبدو الدالة `serves` لدينا على النحو التالي:

```php
/**
 * Determine if the driver serves the request.
 */
public function serves(string $sitePath, string $siteName, string $uri): bool
{
    return is_dir($sitePath.'/wp-admin');
}
```

<a name="the-isstaticfile-method"></a>
#### الدالة `isStaticFile`

ينبغي أن تحدّد الدالة `isStaticFile` ما إذا كان الطلب (request) الوارد موجّهًا إلى ملف «ثابت»، مثل صورة أو ورقة أنماط (stylesheet). إذا كان الملف ثابتًا، فيجب أن تُرجع الدالة المسار الكامل للملف الثابت على القرص. وإذا لم يكن الطلب الوارد موجّهًا إلى ملف ثابت، فيجب أن تُرجع الدالة `false`:

```php
/**
 * Determine if the incoming request is for a static file.
 *
 * @return string|false
 */
public function isStaticFile(string $sitePath, string $siteName, string $uri)
{
    if (file_exists($staticFilePath = $sitePath.'/public/'.$uri)) {
        return $staticFilePath;
    }

    return false;
}
```

> [!WARNING]
> لن تُستدعى الدالة `isStaticFile` إلا إذا أرجعت الدالة `serves` القيمة `true` للطلب الوارد، وكان URI الطلب مختلفًا عن `/`.

<a name="the-frontcontrollerpath-method"></a>
#### الدالة `frontControllerPath`

يجب أن تُرجع الدالة `frontControllerPath` المسار الكامل إلى الـ front controller الخاص بتطبيقك، وهو عادةً ملف «index.php» أو ما يعادله:

```php
/**
 * Get the fully resolved path to the application's front controller.
 */
public function frontControllerPath(string $sitePath, string $siteName, string $uri): string
{
    return $sitePath.'/public/index.php';
}
```

<a name="local-drivers"></a>
### الـ drivers المحلية

إذا أردت تعريف driver Valet مخصص لتطبيق واحد فقط، فأنشئ ملف `LocalValetDriver.php` في المجلد الجذر للتطبيق. يمكن للـ driver المخصص الخاص بك أن يوسّع الصنف الأساسي `ValetDriver`، أو أن يوسّع driver موجودًا خاصًا بتطبيق معين مثل `LaravelValetDriver`:

```php
use Valet\Drivers\LaravelValetDriver;

class LocalValetDriver extends LaravelValetDriver
{
    /**
     * Determine if the driver serves the request.
     */
    public function serves(string $sitePath, string $siteName, string $uri): bool
    {
        return true;
    }

    /**
     * Get the fully resolved path to the application's front controller.
     */
    public function frontControllerPath(string $sitePath, string $siteName, string $uri): string
    {
        return $sitePath.'/public_html/index.php';
    }
}
```

<a name="other-valet-commands"></a>
## أوامر Valet الأخرى

<div class="overflow-auto">

| الأمر | الوصف |
| --- | --- |
| `valet list` | يعرض قائمة بجميع أوامر Valet. |
| `valet diagnose` | يُخرج معلومات تشخيصية للمساعدة في تصحيح أخطاء Valet. |
| `valet directory-listing` | يحدّد سلوك عرض محتويات المجلدات. القيمة الافتراضية «off»، وهي تعرض صفحة 404 للمجلدات. |
| `valet forget` | نفّذ هذا الأمر من مجلد «مركون» لإزالته من قائمة المجلدات المركونة. |
| `valet log` | يعرض قائمة بالسجلات التي تكتبها خدمات Valet. |
| `valet paths` | يعرض جميع مساراتك «المركونة». |
| `valet restart` | يعيد تشغيل خدمات Valet الخلفية (daemon). |
| `valet start` | يبدأ تشغيل خدمات Valet الخلفية. |
| `valet stop` | يوقف خدمات Valet الخلفية. |
| `valet trust` | يضيف ملفات sudoers لـ Brew وValet للسماح بتنفيذ أوامر Valet دون أن يُطلب منك إدخال كلمة المرور. |
| `valet uninstall` | يزيل Valet: يعرض تعليمات الإزالة اليدوية. مرّر الخيار `--force` لحذف جميع موارد Valet حذفًا شاملًا. |

</div>

<a name="valet-directories-and-files"></a>
## مجلدات Valet وملفاته

قد تجد معلومات المجلدات والملفات التالية مفيدة أثناء استكشاف مشكلات بيئة Valet وإصلاحها:

#### `~/.config/valet`

يحتوي على جميع إعدادات Valet. قد ترغب في الاحتفاظ بنسخة احتياطية من هذا المجلد.

#### `~/.config/valet/dnsmasq.d/`

يحتوي هذا المجلد على إعدادات DNSMasq.

#### `~/.config/valet/Drivers/`

يحتوي هذا المجلد على drivers Valet. تحدّد الـ drivers كيفية تشغيل إطار عمل (framework) أو نظام إدارة محتوى معين.

#### `~/.config/valet/Nginx/`

يحتوي هذا المجلد على جميع إعدادات مواقع Valet في Nginx. ويُعاد بناء هذه الملفات عند تنفيذ الأمرين `install` و`secure`.

#### `~/.config/valet/Sites/`

يحتوي هذا المجلد على جميع الروابط الرمزية الخاصة بـ[مشاريعك المرتبطة](#the-link-command).

#### `~/.config/valet/config.json`

هذا الملف هو ملف الإعدادات الرئيسي لـ Valet.

#### `~/.config/valet/valet.sock`

هذا الملف هو مقبس (socket) PHP-FPM الذي يستخدمه تثبيت Nginx الخاص بـ Valet. لن يوجد إلا إذا كان PHP يعمل بشكل صحيح.

#### `~/.config/valet/Log/fpm-php.www.log`

هذا الملف هو سجل المستخدم لأخطاء PHP.

#### `~/.config/valet/Log/nginx-error.log`

هذا الملف هو سجل المستخدم لأخطاء Nginx.

#### `/usr/local/var/log/php-fpm.log`

هذا الملف هو سجل النظام لأخطاء PHP-FPM.

#### `/usr/local/var/log/nginx`

يحتوي هذا المجلد على سجلات الوصول والأخطاء الخاصة بـ Nginx.

#### `/usr/local/etc/php/X.X/conf.d`

يحتوي هذا المجلد على ملفات `*.ini` الخاصة بإعدادات PHP المختلفة.

#### `/usr/local/etc/php/X.X/php-fpm.d/valet-fpm.conf`

هذا الملف هو ملف إعدادات مجمّع (pool) PHP-FPM.

#### `~/.composer/vendor/laravel/valet/cli/stubs/secure.valet.conf`

هذا الملف هو إعدادات Nginx الافتراضية المستخدمة لبناء شهادات SSL لمواقعك.

<a name="disk-access"></a>
### الوصول إلى القرص

منذ macOS 10.14، [أصبح الوصول إلى بعض الملفات والمجلدات مقيّدًا افتراضيًا](https://manuals.info.apple.com/MANUALS/1000/MA1902/en_US/apple-platform-security-guide.pdf). وتشمل هذه القيود مجلدات سطح المكتب (Desktop) والمستندات (Documents) والتنزيلات (Downloads). كما يُقيَّد الوصول إلى وحدات تخزين الشبكة ووحدات التخزين القابلة للإزالة. لذلك يوصي Valet بأن تكون مجلدات مواقعك خارج هذه المواقع المحمية.

ومع ذلك، إذا أردت تشغيل مواقع من داخل أحد تلك المواقع، فعليك منح Nginx «وصولًا كاملًا إلى القرص» (Full Disk Access). وإلا فقد تواجه أخطاء في الخادم (server) أو سلوكًا غير متوقع من Nginx، خاصة عند تقديم الأصول الثابتة. وعادةً سيطلب منك نظام macOS تلقائيًا منح Nginx وصولًا كاملًا إلى هذه المواقع. أو يمكنك فعل ذلك يدويًا عبر `System Preferences` > `Security & Privacy` > `Privacy` ثم اختيار `Full Disk Access`. بعد ذلك، فعّل أي إدخالات باسم `nginx` في اللوحة الرئيسية.
