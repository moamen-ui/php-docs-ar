# بنية المجلدات

- [مقدمة](#introduction)
- [المجلد الجذر](#the-root-directory)
    - [مجلد App](#the-root-app-directory)
    - [مجلد Bootstrap](#the-bootstrap-directory)
    - [مجلد Config](#the-config-directory)
    - [مجلد Database](#the-database-directory)
    - [مجلد Public](#the-public-directory)
    - [مجلد Resources](#the-resources-directory)
    - [مجلد Routes](#the-routes-directory)
    - [مجلد Storage](#the-storage-directory)
    - [مجلد Tests](#the-tests-directory)
    - [مجلد Vendor](#the-vendor-directory)
- [مجلد App](#the-app-directory)
    - [مجلد Broadcasting](#the-broadcasting-directory)
    - [مجلد Console](#the-console-directory)
    - [مجلد Events](#the-events-directory)
    - [مجلد Exceptions](#the-exceptions-directory)
    - [مجلد Http](#the-http-directory)
    - [مجلد Jobs](#the-jobs-directory)
    - [مجلد Listeners](#the-listeners-directory)
    - [مجلد Mail](#the-mail-directory)
    - [مجلد Models](#the-models-directory)
    - [مجلد Notifications](#the-notifications-directory)
    - [مجلد Policies](#the-policies-directory)
    - [مجلد Providers](#the-providers-directory)
    - [مجلد Rules](#the-rules-directory)

<a name="introduction"></a>
## مقدمة

صُمّمت بنية تطبيق Laravel الافتراضية لتكون نقطة انطلاق ممتازة للتطبيقات الكبيرة والصغيرة على حد سواء. لكنك حرّ في تنظيم تطبيقك كما تشاء، إذ لا يفرض Laravel أي قيود تقريبًا على مكان وجود أي صنف (class)، ما دام Composer قادرًا على تحميله تلقائيًا (autoload).

<a name="the-root-directory"></a>
## المجلد الجذر

<a name="the-root-app-directory"></a>
### مجلد App

يحتوي المجلد `app` على الشيفرة الأساسية لتطبيقك. سنستعرض هذا المجلد بمزيد من التفصيل قريبًا، لكن كل أصناف (class) تطبيقك تقريبًا ستكون داخله.

<a name="the-bootstrap-directory"></a>
### مجلد Bootstrap

يحتوي المجلد `bootstrap` على الملف `app.php` الذي يعمل bootstrap لإطار العمل (framework). ويضم هذا المجلد أيضًا مجلد `cache` الذي يحتوي على ملفات يولّدها إطار العمل لتحسين الأداء، مثل ملفات الـ cache الخاصة بالـ routes والخدمات.

<a name="the-config-directory"></a>
### مجلد Config

يحتوي المجلد `config`، كما يدل اسمه، على جميع ملفات الإعدادات في تطبيقك. ومن الجيد أن تقرأ هذه الملفات كلها وتتعرّف على جميع الخيارات المتاحة لك.

<a name="the-database-directory"></a>
### مجلد Database

يحتوي المجلد `database` على الـ migrations الخاصة بقاعدة البيانات، والـ factories الخاصة بالـ models، والـ seeds. وإن شئت، يمكنك أيضًا استخدام هذا المجلد لحفظ قاعدة بيانات SQLite.

<a name="the-public-directory"></a>
### مجلد Public

يحتوي المجلد `public` على الملف `index.php`، وهو نقطة الدخول لجميع الطلبات (request) الواردة إلى تطبيقك، ويضبط التحميل التلقائي (autoloading). ويضم هذا المجلد أيضًا أصولك (asset) مثل الصور وملفات JavaScript وCSS.

<a name="the-resources-directory"></a>
### مجلد Resources

يحتوي المجلد `resources` على [الـ views](/docs/{{version}}/views) الخاصة بك، إضافةً إلى الأصول الخام غير المصرَّفة (compile) مثل ملفات CSS أو JavaScript.

<a name="the-routes-directory"></a>
### مجلد Routes

يحتوي المجلد `routes` على جميع تعريفات الـ routes في تطبيقك. وافتراضيًا يأتي Laravel بملفين من الـ routes: `web.php` و`console.php`.

يحتوي الملف `web.php` على الـ routes التي يضعها Laravel في الـ middleware group المسمى `web`، وهو يوفّر حالة (state) الـ session والحماية من CSRF وتشفير الـ cookies. وإذا كان تطبيقك لا يوفّر واجهة RESTful API عديمة الحالة (stateless)، فستُعرَّف على الأرجح جميع الـ routes في الملف `web.php`.

أما الملف `console.php` فهو المكان الذي يمكنك فيه تعريف جميع أوامر الـ console المعتمدة على الـ closures. يرتبط كل closure بنسخة (instance) من الأمر، ما يتيح طريقة بسيطة للتعامل مع دوال الإدخال والإخراج (IO) الخاصة بكل أمر. ورغم أن هذا الملف لا يعرّف routes لبروتوكول HTTP، فإنه يعرّف routes تُعدّ نقاط دخول إلى تطبيقك عبر الـ console. ويمكنك أيضًا [جدولة](/docs/{{version}}/scheduling) المهام في الملف `console.php`.

اختياريًا، يمكنك تثبيت ملفات routes إضافية للـ API routes (`api.php`) والـ broadcasting channels (`channels.php`) عبر أمرَي Artisan `install:api` و`install:broadcasting`.

يحتوي الملف `api.php` على routes مخصصة لتكون عديمة الحالة، لذا فإن الطلبات (request) التي تدخل التطبيق عبر هذه الـ routes يُفترض أن تُصادَق [عبر الـ tokens](/docs/{{version}}/sanctum) ولن تتوفر لها حالة الـ session.

أما الملف `channels.php` فهو المكان الذي يمكنك فيه تسجيل جميع channels [الـ broadcasting للأحداث (event)](/docs/{{version}}/broadcasting) التي يدعمها تطبيقك.

<a name="the-storage-directory"></a>
### مجلد Storage

يحتوي المجلد `storage` على السجلات والـ Blade templates المصرَّفة (compile) والـ sessions المعتمدة على الملفات وملفات الـ cache وغيرها من الملفات التي يولّدها إطار العمل (framework). وينقسم هذا المجلد إلى المجلدات `app` و`framework` و`logs`. يمكن استخدام المجلد `app` لتخزين أي ملفات يولّدها تطبيقك. ويُستخدم المجلد `framework` لحفظ الملفات وملفات الـ cache التي يولّدها إطار العمل. وأخيرًا يحتوي المجلد `logs` على ملفات سجلات تطبيقك.

يمكن استخدام المجلد `storage/app/public` لتخزين الملفات التي ينشئها المستخدمون، مثل الصور الشخصية، والتي ينبغي أن تكون متاحة للعموم. وعليك إنشاء رابط رمزي (symbolic link) في `public/storage` يشير إلى هذا المجلد. ويمكنك إنشاء الرابط باستخدام أمر Artisan `php artisan storage:link`.

<a name="the-tests-directory"></a>
### مجلد Tests

يحتوي المجلد `tests` على اختباراتك الآلية. وتأتي معه أمثلة جاهزة على اختبارات الوحدة (unit test) واختبارات الميزات (feature test) باستخدام [Pest](https://pestphp.com) أو [PHPUnit](https://phpunit.de/). ويجب أن تنتهي أسماء أصناف (class) الاختبار باللاحقة `Test`. ويمكنك تشغيل اختباراتك بالأمر `/vendor/bin/pest` أو `/vendor/bin/phpunit`. وإذا أردت عرضًا أكثر تفصيلًا وأناقة لنتائج الاختبارات، فيمكنك تشغيلها بأمر Artisan `php artisan test`.

<a name="the-vendor-directory"></a>
### مجلد Vendor

يحتوي المجلد `vendor` على الـ dependencies الخاصة بـ[Composer](https://getcomposer.org).

<a name="the-app-directory"></a>
## مجلد App

تتركز معظم أجزاء تطبيقك في المجلد `app`. وافتراضيًا يقع هذا المجلد تحت مساحة الأسماء (namespace) `App` ويحمّله Composer تلقائيًا وفق [معيار التحميل التلقائي PSR-4](https://www.php-fig.org/psr/psr-4/).

يحتوي المجلد `app` افتراضيًا على المجلدات `Http` و`Models` و`Providers`. لكن مع مرور الوقت ستُنشأ مجلدات أخرى متنوعة داخله كلما استخدمت أوامر `make` في Artisan لتوليد الأصناف (class). فمثلًا، لن يوجد المجلد `app/Console` حتى تنفّذ أمر Artisan `make:command` لتوليد صنف أمر.

يُشرح المجلدان `Console` و`Http` بمزيد من التفصيل في القسم الخاص بكل منهما أدناه، لكن اعتبرهما كأنهما يوفران API للوصول إلى قلب تطبيقك. فبروتوكول HTTP والـ CLI كلاهما آليتان للتفاعل مع تطبيقك، لكنهما لا يحتويان فعليًا على منطق التطبيق. بعبارة أخرى، هما طريقتان لإصدار الأوامر إلى تطبيقك. يحتوي المجلد `Console` على جميع أوامر Artisan الخاصة بك، بينما يحتوي المجلد `Http` على الـ controllers والـ middleware والطلبات (request).

> [!NOTE]
> يمكن لـ Artisan توليد كثير من الأصناف في المجلد `app` عبر الأوامر. ولمراجعة الأوامر المتاحة، شغّل الأمر `php artisan list make` في الطرفية (terminal).

<a name="the-broadcasting-directory"></a>
### مجلد Broadcasting

يحتوي المجلد `Broadcasting` على جميع أصناف (class) الـ broadcast channels في تطبيقك. وتُولَّد هذه الأصناف باستخدام الأمر `make:channel`. هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك عند إنشاء أول channel. ولمعرفة المزيد عن الـ channels، راجع التوثيق الخاص بـ[الـ broadcasting للأحداث (event)](/docs/{{version}}/broadcasting).

<a name="the-console-directory"></a>
### مجلد Console

يحتوي المجلد `Console` على جميع أوامر Artisan المخصصة لتطبيقك. ويمكن توليد هذه الأوامر باستخدام الأمر `make:command`.

<a name="the-events-directory"></a>
### مجلد Events

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك عند تنفيذ أمر Artisan `event:generate` أو `make:event`. يضم المجلد `Events` [أصناف (class) الأحداث (event)](/docs/{{version}}/events). ويمكن استخدام الأحداث لتنبيه أجزاء أخرى من تطبيقك بوقوع إجراء معيّن، ما يمنح مرونة كبيرة ويقلل الترابط بين الأجزاء.

<a name="the-exceptions-directory"></a>
### مجلد Exceptions

يحتوي المجلد `Exceptions` على جميع الاستثناءات (exception) المخصصة لتطبيقك. ويمكن توليد هذه الاستثناءات باستخدام الأمر `make:exception`.

<a name="the-http-directory"></a>
### مجلد Http

يحتوي المجلد `Http` على الـ controllers والـ middleware والـ form requests. ويوضع في هذا المجلد كل منطق معالجة الطلبات (request) الواردة إلى تطبيقك تقريبًا.

<a name="the-jobs-directory"></a>
### مجلد Jobs

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:job`. يضم المجلد `Jobs` [الـ jobs القابلة للوضع في الـ queue](/docs/{{version}}/queues) في تطبيقك. يمكن لتطبيقك وضع الـ jobs في الـ queue أو تشغيلها بشكل متزامن (synchronously) ضمن دورة حياة (lifecycle) الطلب (request) الحالي. وتُسمّى الـ jobs التي تعمل بشكل متزامن أثناء الطلب الحالي أحيانًا «أوامر»، لأنها تنفيذ لـ[نمط الأمر](https://en.wikipedia.org/wiki/Command_pattern) (command pattern).

<a name="the-listeners-directory"></a>
### مجلد Listeners

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `event:generate` أو `make:listener`. يحتوي المجلد `Listeners` على الأصناف (class) التي تعالج [أحداثك (event)](/docs/{{version}}/events). يتلقى الـ listeners الخاصون بالأحداث نسخة (instance) من الحدث وينفّذون منطقًا استجابةً لإطلاقه. فمثلًا، قد يعالج الـ listener `SendWelcomeEmail` الحدث `UserRegistered`.

<a name="the-mail-directory"></a>
### مجلد Mail

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:mail`. يحتوي المجلد `Mail` على جميع [الأصناف (class) التي تمثّل رسائل البريد الإلكتروني](/docs/{{version}}/mail) التي يرسلها تطبيقك. تتيح لك كائنات (object) البريد تغليف كل منطق بناء رسالة البريد في صنف واحد بسيط يمكن إرساله باستخدام الدالة `Mail::send`.

<a name="the-models-directory"></a>
### مجلد Models

يحتوي المجلد `Models` على جميع [أصناف (class) الـ Eloquent models](/docs/{{version}}/eloquent). يوفّر Eloquent ORM المضمَّن في Laravel تنفيذًا أنيقًا وبسيطًا لنمط ActiveRecord للتعامل مع قاعدة بياناتك. فلكل جدول في قاعدة البيانات «model» مقابل يُستخدم للتفاعل مع ذلك الجدول. وتتيح لك الـ models جلب البيانات من جداولك عبر الـ queries، وكذلك إدراج سجلات جديدة فيها.

<a name="the-notifications-directory"></a>
### مجلد Notifications

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:notification`. يحتوي المجلد `Notifications` على جميع [الإشعارات](/docs/{{version}}/notifications) «المعاملاتية» (transactional) التي يرسلها تطبيقك، مثل الإشعارات البسيطة عن الأحداث (event) التي تقع داخل تطبيقك. وتجرّد ميزة الإشعارات في Laravel عملية الإرسال عبر الـ drivers متنوعة، مثل البريد الإلكتروني وSlack والرسائل النصية القصيرة (SMS)، أو التخزين في قاعدة البيانات.

<a name="the-policies-directory"></a>
### مجلد Policies

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:policy`. يحتوي المجلد `Policies` على [أصناف (class) الـ policies الخاصة بالتفويض (authorization)](/docs/{{version}}/authorization) في تطبيقك. وتُستخدم الـ policies لتحديد ما إذا كان بإمكان المستخدم تنفيذ إجراء معيّن على مورد ما.

<a name="the-providers-directory"></a>
### مجلد Providers

يحتوي المجلد `Providers` على جميع [الـ service providers](/docs/{{version}}/providers) في تطبيقك. يعمل الـ service providers على bootstrap تطبيقك عبر ربط الخدمات في الـ service container وتسجيل الأحداث (event) وتنفيذ أي مهام أخرى لإعداد تطبيقك لاستقبال الطلبات (request) الواردة.

في تطبيق Laravel جديد سيحتوي هذا المجلد مسبقًا على `AppServiceProvider`. ويمكنك إضافة الـ providers الخاصة بك إلى هذا المجلد حسب الحاجة.

<a name="the-rules-directory"></a>
### مجلد Rules

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:rule`. يحتوي المجلد `Rules` على كائنات (object) قواعد التحقق (validation rule) المخصصة في تطبيقك. وتُستخدم القواعد لتغليف منطق التحقق المعقّد في كائن بسيط. ولمزيد من المعلومات، راجع [توثيق التحقق من الصحة](/docs/{{version}}/validation).
