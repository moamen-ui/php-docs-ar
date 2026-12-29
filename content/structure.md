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

صُمّمت بنية تطبيق Laravel الافتراضية لتكون نقطة انطلاق ممتازة للتطبيقات الكبيرة والصغيرة على حد سواء. لكنك حرّ في تنظيم تطبيقك كما تشاء، إذ لا يفرض Laravel أي قيود تقريبًا على مكان وجود أي صنف، ما دام Composer قادرًا على تحميله تلقائيًا (autoload).

<a name="the-root-directory"></a>
## المجلد الجذر

<a name="the-root-app-directory"></a>
### مجلد App

يحتوي المجلد `app` على الشيفرة الأساسية لتطبيقك. سنستعرض هذا المجلد بمزيد من التفصيل قريبًا، لكن كل أصناف تطبيقك تقريبًا ستكون داخله.

<a name="the-bootstrap-directory"></a>
### مجلد Bootstrap

يحتوي المجلد `bootstrap` على الملف `app.php` الذي يتولى تهيئة إطار العمل (bootstrap). ويضم هذا المجلد أيضًا مجلد `cache` الذي يحتوي على ملفات يولّدها إطار العمل لتحسين الأداء، مثل ملفات التخزين المؤقت للمسارات والخدمات.

<a name="the-config-directory"></a>
### مجلد Config

يحتوي المجلد `config`، كما يدل اسمه، على جميع ملفات الإعدادات في تطبيقك. ومن الجيد أن تقرأ هذه الملفات كلها وتتعرّف على جميع الخيارات المتاحة لك.

<a name="the-database-directory"></a>
### مجلد Database

يحتوي المجلد `database` على تهجيرات (migrations) قاعدة البيانات، ومصانع (factories) النماذج، وبيانات البذر (seeds). وإن شئت، يمكنك أيضًا استخدام هذا المجلد لحفظ قاعدة بيانات SQLite.

<a name="the-public-directory"></a>
### مجلد Public

يحتوي المجلد `public` على الملف `index.php`، وهو نقطة الدخول لجميع الطلبات الواردة إلى تطبيقك، ويضبط التحميل التلقائي (autoloading). ويضم هذا المجلد أيضًا أصولك (assets) مثل الصور وملفات JavaScript وCSS.

<a name="the-resources-directory"></a>
### مجلد Resources

يحتوي المجلد `resources` على [العروض](/docs/{{version}}/views) (views) الخاصة بك، إضافةً إلى الأصول الخام غير المصرَّفة (compiled) مثل ملفات CSS أو JavaScript.

<a name="the-routes-directory"></a>
### مجلد Routes

يحتوي المجلد `routes` على جميع تعريفات المسارات (routes) في تطبيقك. وافتراضيًا يأتي Laravel بملفَّي مسارات: `web.php` و`console.php`.

يحتوي الملف `web.php` على المسارات التي يضعها Laravel في مجموعة البرمجيات الوسيطة (middleware) المسماة `web`، وهي توفّر حالة الجلسة والحماية من CSRF وتشفير ملفات تعريف الارتباط (cookies). وإذا كان تطبيقك لا يوفّر واجهة RESTful API عديمة الحالة (stateless)، فستُعرَّف على الأرجح جميع مساراتك في الملف `web.php`.

أما الملف `console.php` فهو المكان الذي يمكنك فيه تعريف جميع أوامر سطر الأوامر المعتمدة على الدوال المغلقة (closures). ترتبط كل دالة مغلقة بنسخة من الأمر، ما يتيح طريقة بسيطة للتعامل مع توابع الإدخال والإخراج (IO) الخاصة بكل أمر. ورغم أن هذا الملف لا يعرّف مسارات HTTP، فإنه يعرّف نقاط دخول إلى تطبيقك عبر سطر الأوامر (مسارات). ويمكنك أيضًا [جدولة](/docs/{{version}}/scheduling) المهام في الملف `console.php`.

اختياريًا، يمكنك تثبيت ملفات مسارات إضافية لمسارات API (`api.php`) وقنوات البث (`channels.php`) عبر أمرَي Artisan `install:api` و`install:broadcasting`.

يحتوي الملف `api.php` على مسارات مخصصة لتكون عديمة الحالة، لذا فإن الطلبات التي تدخل التطبيق عبر هذه المسارات يُفترض أن تُصادَق [بالرموز (tokens)](/docs/{{version}}/sanctum) ولن تتوفر لها حالة الجلسة.

أما الملف `channels.php` فهو المكان الذي يمكنك فيه تسجيل جميع قنوات [بث الأحداث](/docs/{{version}}/broadcasting) التي يدعمها تطبيقك.

<a name="the-storage-directory"></a>
### مجلد Storage

يحتوي المجلد `storage` على السجلات (logs) وقوالب Blade المصرَّفة والجلسات المعتمدة على الملفات وملفات التخزين المؤقت وغيرها من الملفات التي يولّدها إطار العمل. وينقسم هذا المجلد إلى المجلدات `app` و`framework` و`logs`. يمكن استخدام المجلد `app` لتخزين أي ملفات يولّدها تطبيقك. ويُستخدم المجلد `framework` لحفظ الملفات وملفات التخزين المؤقت التي يولّدها إطار العمل. وأخيرًا يحتوي المجلد `logs` على ملفات سجلات تطبيقك.

يمكن استخدام المجلد `storage/app/public` لتخزين الملفات التي ينشئها المستخدمون، مثل الصور الشخصية، والتي ينبغي أن تكون متاحة للعموم. وعليك إنشاء رابط رمزي (symbolic link) في `public/storage` يشير إلى هذا المجلد. ويمكنك إنشاء الرابط باستخدام أمر Artisan `php artisan storage:link`.

<a name="the-tests-directory"></a>
### مجلد Tests

يحتوي المجلد `tests` على اختباراتك الآلية. وتأتي معه أمثلة جاهزة على اختبارات الوحدة واختبارات الميزات باستخدام [Pest](https://pestphp.com) أو [PHPUnit](https://phpunit.de/). ويجب أن تنتهي أسماء أصناف الاختبار باللاحقة `Test`. ويمكنك تشغيل اختباراتك بالأمر `/vendor/bin/pest` أو `/vendor/bin/phpunit`. وإذا أردت عرضًا أكثر تفصيلًا وأناقة لنتائج الاختبارات، فيمكنك تشغيلها بأمر Artisan `php artisan test`.

<a name="the-vendor-directory"></a>
### مجلد Vendor

يحتوي المجلد `vendor` على تبعيات [Composer](https://getcomposer.org) الخاصة بك.

<a name="the-app-directory"></a>
## مجلد App

تتركز معظم أجزاء تطبيقك في المجلد `app`. وافتراضيًا يقع هذا المجلد تحت مساحة الأسماء (namespace) `App` ويحمّله Composer تلقائيًا وفق [معيار التحميل التلقائي PSR-4](https://www.php-fig.org/psr/psr-4/).

يحتوي المجلد `app` افتراضيًا على المجلدات `Http` و`Models` و`Providers`. لكن مع مرور الوقت ستُنشأ مجلدات أخرى متنوعة داخله كلما استخدمت أوامر `make` في Artisan لتوليد الأصناف. فمثلًا، لن يوجد المجلد `app/Console` حتى تنفّذ أمر Artisan `make:command` لتوليد صنف أمر.

يُشرح المجلدان `Console` و`Http` بمزيد من التفصيل في القسم الخاص بكل منهما أدناه، لكن اعتبرهما واجهة برمجية (API) للوصول إلى قلب تطبيقك. فبروتوكول HTTP وسطر الأوامر كلاهما آليتان للتفاعل مع تطبيقك، لكنهما لا يحتويان فعليًا على منطق التطبيق. بعبارة أخرى، هما طريقتان لإصدار الأوامر إلى تطبيقك. يحتوي المجلد `Console` على جميع أوامر Artisan الخاصة بك، بينما يحتوي المجلد `Http` على المتحكّمات (controllers) والبرمجيات الوسيطة والطلبات.

> [!NOTE]
> يمكن لـArtisan توليد كثير من الأصناف في المجلد `app` عبر الأوامر. ولمراجعة الأوامر المتاحة، شغّل الأمر `php artisan list make` في الطرفية.

<a name="the-broadcasting-directory"></a>
### مجلد Broadcasting

يحتوي المجلد `Broadcasting` على جميع أصناف قنوات البث في تطبيقك. وتُولَّد هذه الأصناف باستخدام الأمر `make:channel`. هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك عند إنشاء أول قناة. ولمعرفة المزيد عن القنوات، راجع التوثيق الخاص بـ[بث الأحداث](/docs/{{version}}/broadcasting).

<a name="the-console-directory"></a>
### مجلد Console

يحتوي المجلد `Console` على جميع أوامر Artisan المخصصة لتطبيقك. ويمكن توليد هذه الأوامر باستخدام الأمر `make:command`.

<a name="the-events-directory"></a>
### مجلد Events

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك عند تنفيذ أمر Artisan `event:generate` أو `make:event`. يضم المجلد `Events` [أصناف الأحداث](/docs/{{version}}/events). ويمكن استخدام الأحداث لتنبيه أجزاء أخرى من تطبيقك بوقوع إجراء معيّن، ما يمنح مرونة كبيرة ويقلل الترابط بين الأجزاء.

<a name="the-exceptions-directory"></a>
### مجلد Exceptions

يحتوي المجلد `Exceptions` على جميع الاستثناءات المخصصة لتطبيقك. ويمكن توليد هذه الاستثناءات باستخدام الأمر `make:exception`.

<a name="the-http-directory"></a>
### مجلد Http

يحتوي المجلد `Http` على المتحكّمات والبرمجيات الوسيطة وطلبات النماذج (form requests). ويوضع في هذا المجلد كل منطق معالجة الطلبات الواردة إلى تطبيقك تقريبًا.

<a name="the-jobs-directory"></a>
### مجلد Jobs

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:job`. يضم المجلد `Jobs` [المهام القابلة للوضع في قائمة الانتظار](/docs/{{version}}/queues) في تطبيقك. يمكن لتطبيقك وضع المهام في قائمة الانتظار أو تشغيلها بشكل متزامن (synchronously) ضمن دورة حياة الطلب الحالي. وتُسمّى المهام التي تعمل بشكل متزامن أثناء الطلب الحالي أحيانًا «أوامر» (commands)، لأنها تنفيذ لـ[نمط الأمر](https://en.wikipedia.org/wiki/Command_pattern) (command pattern).

<a name="the-listeners-directory"></a>
### مجلد Listeners

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `event:generate` أو `make:listener`. يحتوي المجلد `Listeners` على الأصناف التي تعالج [أحداثك](/docs/{{version}}/events). يتلقى المستمعون نسخة من الحدث وينفّذون منطقًا استجابةً لإطلاقه. فمثلًا، قد يعالج المستمع `SendWelcomeEmail` الحدث `UserRegistered`.

<a name="the-mail-directory"></a>
### مجلد Mail

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:mail`. يحتوي المجلد `Mail` على جميع [الأصناف التي تمثّل رسائل البريد الإلكتروني](/docs/{{version}}/mail) التي يرسلها تطبيقك. تتيح لك كائنات البريد تغليف كل منطق بناء رسالة البريد في صنف واحد بسيط يمكن إرساله باستخدام التابع `Mail::send`.

<a name="the-models-directory"></a>
### مجلد Models

يحتوي المجلد `Models` على جميع [أصناف نماذج Eloquent](/docs/{{version}}/eloquent). يوفّر Eloquent ORM المضمَّن في Laravel تنفيذًا أنيقًا وبسيطًا لنمط ActiveRecord للتعامل مع قاعدة بياناتك. فلكل جدول في قاعدة البيانات «نموذج» (Model) مقابل يُستخدم للتفاعل مع ذلك الجدول. وتتيح لك النماذج الاستعلام عن البيانات في جداولك، وكذلك إدراج سجلات جديدة فيها.

<a name="the-notifications-directory"></a>
### مجلد Notifications

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:notification`. يحتوي المجلد `Notifications` على جميع [الإشعارات](/docs/{{version}}/notifications) «المعاملاتية» (transactional) التي يرسلها تطبيقك، مثل الإشعارات البسيطة عن الأحداث التي تقع داخل تطبيقك. وتجرّد ميزة الإشعارات في Laravel عملية الإرسال عبر مشغّلات (drivers) متنوعة، مثل البريد الإلكتروني وSlack والرسائل النصية القصيرة (SMS)، أو التخزين في قاعدة البيانات.

<a name="the-policies-directory"></a>
### مجلد Policies

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:policy`. يحتوي المجلد `Policies` على [أصناف سياسات التفويض](/docs/{{version}}/authorization) (policies) في تطبيقك. وتُستخدم السياسات لتحديد ما إذا كان بإمكان المستخدم تنفيذ إجراء معيّن على مورد ما.

<a name="the-providers-directory"></a>
### مجلد Providers

يحتوي المجلد `Providers` على جميع [مزوّدي الخدمات](/docs/{{version}}/providers) (service providers) في تطبيقك. يتولى مزوّدو الخدمات تهيئة تطبيقك عبر ربط الخدمات في حاوية الخدمات (service container) وتسجيل الأحداث وتنفيذ أي مهام أخرى لإعداد تطبيقك لاستقبال الطلبات الواردة.

في تطبيق Laravel جديد سيحتوي هذا المجلد مسبقًا على `AppServiceProvider`. ويمكنك إضافة مزوّديك الخاصين إلى هذا المجلد حسب الحاجة.

<a name="the-rules-directory"></a>
### مجلد Rules

هذا المجلد غير موجود افتراضيًا، لكنه يُنشأ لك إذا نفّذت أمر Artisan `make:rule`. يحتوي المجلد `Rules` على كائنات قواعد التحقق المخصصة في تطبيقك. وتُستخدم القواعد لتغليف منطق التحقق المعقّد في كائن بسيط. ولمزيد من المعلومات، راجع [توثيق التحقق من الصحة](/docs/{{version}}/validation).
