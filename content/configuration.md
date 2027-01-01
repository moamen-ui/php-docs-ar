# الإعدادات

- [مقدمة](#introduction)
- [إعدادات البيئة](#environment-configuration)
    - [أنواع متغيرات البيئة](#environment-variable-types)
    - [استرجاع إعدادات البيئة](#retrieving-environment-configuration)
    - [تحديد البيئة الحالية](#determining-the-current-environment)
    - [تشفير ملفات البيئة](#encrypting-environment-files)
- [الوصول إلى قيم الإعدادات](#accessing-configuration-values)
- [حفظ الإعدادات في الـ cache](#configuration-caching)
- [نشر ملفات الإعدادات](#configuration-publishing)
- [وضع التصحيح](#debug-mode)
- [وضع الصيانة](#maintenance-mode)

<a name="introduction"></a>
## مقدمة

تُخزَّن جميع ملفات الإعدادات الخاصة بإطار عمل (framework) Laravel في المجلد `config`. وكل خيار موثّق بتعليق، فلا تتردد في تصفّح الملفات والتعرّف على الخيارات المتاحة لك.

تتيح لك ملفات الإعدادات هذه ضبط أمور مثل معلومات اتصال قاعدة البيانات ومعلومات خادم (server) البريد، إضافةً إلى قيم أساسية أخرى متنوعة مثل الـ URL الخاص بالتطبيق ومفتاح التشفير (encryption).

<a name="the-about-command"></a>
#### الأمر `about`

يستطيع Laravel عرض نظرة عامة على إعدادات تطبيقك والـ drivers وبيئته عبر أمر Artisan `about`.

```shell
php artisan about
```

وإذا كنت مهتمًا بقسم محدد فقط من مخرجات النظرة العامة، فيمكنك قصر المخرجات على ذلك القسم باستخدام الخيار `--only`:

```shell
php artisan about --only=environment
```

أو، لاستكشاف قيم ملف إعدادات معيّن بالتفصيل، يمكنك استخدام أمر Artisan `config:show`:

```shell
php artisan config:show database
```

<a name="environment-configuration"></a>
## إعدادات البيئة

كثيرًا ما يكون من المفيد أن تختلف قيم الإعدادات بحسب البيئة التي يعمل فيها التطبيق. فمثلًا، قد ترغب في استخدام cache driver مختلف محليًا عن الذي تستخدمه على خادم (server) الإنتاج.

ولتسهيل ذلك، يستخدم Laravel مكتبة PHP المسماة [DotEnv](https://github.com/vlucas/phpdotenv). في تثبيت Laravel جديد، يحتوي المجلد الجذر لتطبيقك على ملف `.env.example` يعرّف كثيرًا من متغيرات البيئة (environment variable) الشائعة. وأثناء عملية تثبيت Laravel، يُنسخ هذا الملف تلقائيًا إلى `.env`.

يحتوي ملف `.env` الافتراضي في Laravel على بعض قيم الإعدادات الشائعة التي قد تختلف بحسب ما إذا كان تطبيقك يعمل محليًا أم على خادم ويب في بيئة الإنتاج. ثم تقرأ ملفات الإعدادات في المجلد `config` هذه القيم باستخدام الدالة `env` في Laravel.

وإذا كنت تطوّر ضمن فريق، فقد ترغب في الاستمرار في تضمين ملف `.env.example` مع تطبيقك وتحديثه. فبوضع قيم نائبة في ملف الإعدادات النموذجي، يستطيع المطورون الآخرون في فريقك أن يروا بوضوح متغيرات البيئة اللازمة لتشغيل التطبيق.

> [!NOTE]
> يمكن تجاوز أي متغير في ملف `.env` بمتغيرات بيئة خارجية، مثل متغيرات البيئة على مستوى الخادم أو النظام.

<a name="environment-file-security"></a>
#### أمان ملف البيئة

لا ينبغي إضافة ملف `.env` إلى نظام التحكم في الإصدارات الخاص بتطبيقك، لأن كل مطوّر أو خادم (server) يستخدم تطبيقك قد يحتاج إلى إعدادات بيئة مختلفة. وفوق ذلك، سيشكّل هذا خطرًا أمنيًا إذا تمكّن متسلل من الوصول إلى مستودع التحكم في الإصدارات، إذ ستنكشف أي بيانات اعتماد حساسة.

ومع ذلك، يمكنك تشفير ملف البيئة باستخدام [تشفير ملفات البيئة](#encrypting-environment-files) المدمج في Laravel. ويمكن وضع ملفات البيئة المشفّرة في نظام التحكم في الإصدارات بأمان.

<a name="additional-environment-files"></a>
#### ملفات بيئة إضافية

قبل تحميل متغيرات البيئة (environment variable) الخاصة بتطبيقك، يتحقق Laravel مما إذا كان متغير البيئة `APP_ENV` قد وُفّر خارجيًا أو ما إذا كان وسيط (argument) CLI `--env` قد حُدِّد. فإن كان كذلك، يحاول Laravel تحميل ملف `.env.[APP_ENV]` إن وُجد. وإن لم يوجد، يُحمَّل ملف `.env` الافتراضي.

<a name="environment-variable-types"></a>
### أنواع متغيرات البيئة

تُحلَّل جميع المتغيرات (variable) في ملفات `.env` عادةً على أنها سلاسل نصية (string)، ولذلك أُنشئت بعض القيم المحجوزة لتتيح لك إرجاع نطاق أوسع من الأنواع (type) من الدالة `env()`:

<div class="overflow-auto">

| قيمة `.env` | قيمة `env()` |
| ------------ | ------------- |
| true         | (bool) true   |
| (true)       | (bool) true   |
| false        | (bool) false  |
| (false)      | (bool) false  |
| empty        | (string) ''   |
| (empty)      | (string) ''   |
| null         | (null) null   |
| (null)       | (null) null   |

</div>

وإذا احتجت إلى تعريف متغير بيئة تحتوي قيمته على مسافات، فيمكنك ذلك بوضع القيمة بين علامتي اقتباس مزدوجتين:

```ini
APP_NAME="My Application"
```

<a name="retrieving-environment-configuration"></a>
### استرجاع إعدادات البيئة

تُحمَّل جميع المتغيرات (variable) المدرجة في ملف `.env` إلى المصفوفة (array) العامة الفائقة `$_ENV` في PHP عندما يتلقى تطبيقك طلبًا (request). لكن يمكنك استخدام الدالة `env` لاسترجاع قيم هذه المتغيرات في ملفات الإعدادات. وفي الواقع، إذا راجعت ملفات إعدادات Laravel فستلاحظ أن كثيرًا من الخيارات تستخدم هذه الدالة (function) بالفعل:

```php
'debug' => (bool) env('APP_DEBUG', false),
```

القيمة الثانية الممرَّرة إلى الدالة `env` هي «القيمة الافتراضية». تُرجَع هذه القيمة إذا لم يوجد متغير بيئة للمفتاح المعطى.

<a name="determining-the-current-environment"></a>
### تحديد البيئة الحالية

تُحدَّد بيئة التطبيق الحالية عبر المتغير (variable) `APP_ENV` في ملف `.env`. ويمكنك الوصول إلى هذه القيمة عبر الدالة `environment` في [الـ facade](/docs/{{version}}/facades) `App`:

```php
use Illuminate\Support\Facades\App;

$environment = App::environment();
```

ويمكنك أيضًا تمرير وسائط (argument) إلى الدالة `environment` لتحديد ما إذا كانت البيئة تطابق قيمة معيّنة. تُرجع الدالة `true` إذا طابقت البيئة أيًّا من القيم المعطاة:

```php
if (App::environment('local')) {
    // The environment is local
}

if (App::environment(['local', 'staging'])) {
    // The environment is either local OR staging...
}
```

> [!NOTE]
> يمكن تجاوز اكتشاف بيئة التطبيق الحالية بتعريف متغير البيئة `APP_ENV` على مستوى الخادم (server).

<a name="encrypting-environment-files"></a>
### تشفير ملفات البيئة

يجب ألا تُخزَّن ملفات البيئة غير المشفّرة في نظام التحكم في الإصدارات أبدًا. لكن Laravel يتيح لك تشفير ملفات البيئة لتتمكن من إضافتها بأمان إلى نظام التحكم في الإصدارات مع بقية تطبيقك.

<a name="encryption"></a>
#### التشفير

لتشفير ملف بيئة، يمكنك استخدام الأمر `env:encrypt`:

```shell
php artisan env:encrypt
```

يؤدي تشغيل الأمر `env:encrypt` إلى تشفير ملف `.env` ووضع المحتوى المشفّر في ملف `.env.encrypted`. ويظهر مفتاح فك التشفير (encryption) في مخرجات الأمر، وينبغي حفظه في مدير كلمات مرور آمن. وإذا أردت توفير مفتاح تشفير من اختيارك فيمكنك استخدام الخيار `--key` عند استدعاء الأمر:

```shell
php artisan env:encrypt --key=3UVsEgGVK36XN82KKeyLFMhvosbZN1aF
```

> [!NOTE]
> يجب أن يطابق طول المفتاح المعطى الطول الذي تتطلبه خوارزمية التشفير المستخدمة. افتراضيًا، يستخدم Laravel الخوارزمية `AES-256-CBC` التي تتطلب مفتاحًا من 32 محرفًا. ويمكنك استخدام أي خوارزمية تدعمها [أداة التشفير](/docs/{{version}}/encryption) في Laravel بتمرير الخيار `--cipher` عند استدعاء الأمر.

وإذا كان لتطبيقك عدة ملفات بيئة، مثل `.env` و`.env.staging`، فيمكنك تحديد ملف البيئة الذي يجب تشفيره بتوفير اسم البيئة عبر الخيار `--env`:

```shell
php artisan env:encrypt --env=staging
```

<a name="readable-variable-names"></a>
#### أسماء المتغيرات المقروءة

عند تشفير ملف البيئة، يمكنك استخدام الخيار `--readable` للإبقاء على أسماء المتغيرات (variable) ظاهرة مع تشفير قيمها:

```shell
php artisan env:encrypt --readable
```

سيُنتج هذا ملفًا مشفّرًا بالصيغة التالية:

```ini
APP_NAME=eyJpdiI6...
APP_ENV=eyJpdiI6...
APP_KEY=eyJpdiI6...
APP_DEBUG=eyJpdiI6...
APP_URL=eyJpdiI6...
```

تتيح لك الصيغة المقروءة معرفة متغيرات البيئة الموجودة دون كشف البيانات الحساسة. كما تجعل مراجعة طلبات الدمج (pull requests) أسهل بكثير، إذ يمكنك رؤية المتغيرات التي أُضيفت أو حُذفت أو أُعيدت تسميتها دون الحاجة إلى فك تشفير الملف.

وعند فك تشفير ملفات البيئة، يكتشف Laravel تلقائيًا الصيغة التي استُخدمت، فلا حاجة إلى خيارات إضافية مع الأمر `env:decrypt`.

> [!NOTE]
> عند استخدام الخيار `--readable`، لا تُضمَّن التعليقات والأسطر الفارغة من ملف البيئة الأصلي في المخرجات المشفّرة.

<a name="updating-readable-environment-files"></a>
#### تحديث ملفات البيئة المقروءة

عند تحديث ملف بيئة مشفّر بالصيغة المقروءة، يحافظ Laravel على القيم التي لم تتغير ويزيل المتغيرات (variable) التي لم تعد موجودة في ملف البيئة المصدر:

```shell
php artisan env:encrypt --readable --key=3UVsEgGVK36XN82KKeyLFMhvosbZN1aF
```

يُنشأ الملف المشفّر إذا لم يكن موجودًا. وعند تحديث ملف موجود، وفّر مفتاح التشفير (encryption) نفسه والخوارزمية نفسها اللذين استُخدما في إنشائه. وإذا تعذّر فك تشفير الملف، يفشل الأمر دون الكتابة فوقه.

ولتشفير جميع القيم من جديد، استخدم الخيار `--force`. يتيح لك ذلك تغيير مفتاح التشفير أو استبدال ملف مشفّر غير صالح:

```shell
php artisan env:encrypt --readable --force --key=3UVsEgGVK36XN82KKeyLFMhvosbZN1aF
```

<a name="decryption"></a>
#### فك التشفير

لفك تشفير ملف بيئة، يمكنك استخدام الأمر `env:decrypt`. يتطلب هذا الأمر مفتاح فك تشفير، يسترجعه Laravel من متغير البيئة `LARAVEL_ENV_ENCRYPTION_KEY`:

```shell
php artisan env:decrypt
```

أو يمكن تمرير المفتاح مباشرة إلى الأمر عبر الخيار `--key`:

```shell
php artisan env:decrypt --key=3UVsEgGVK36XN82KKeyLFMhvosbZN1aF
```

عند استدعاء الأمر `env:decrypt`، يفك Laravel تشفير محتويات الملف `.env.encrypted` ويضع المحتوى بعد فك تشفيره في الملف `.env`.

ويمكن تمرير الخيار `--cipher` إلى الأمر `env:decrypt` لاستخدام خوارزمية تشفير مخصصة:

```shell
php artisan env:decrypt --key=qUWuNRdfuImXcKxZ --cipher=AES-128-CBC
```

وإذا كان لتطبيقك عدة ملفات بيئة، مثل `.env` و`.env.staging`، فيمكنك تحديد ملف البيئة الذي يجب فك تشفيره بتوفير اسم البيئة عبر الخيار `--env`:

```shell
php artisan env:decrypt --env=staging
```

وللكتابة فوق ملف بيئة موجود، يمكنك تمرير الخيار `--force` إلى الأمر `env:decrypt`:

```shell
php artisan env:decrypt --force
```

<a name="accessing-configuration-values"></a>
## الوصول إلى قيم الإعدادات

يمكنك الوصول بسهولة إلى قيم الإعدادات باستخدام الـ facade `Config` أو الدالة (function) العامة `config` من أي مكان في تطبيقك. ويمكن الوصول إلى القيم باستخدام صياغة (syntax) «النقاط»، التي تتضمن اسم الملف والخيار الذي تريد الوصول إليه. ويمكن أيضًا تحديد قيمة افتراضية تُرجَع إذا لم يوجد خيار الإعدادات:

```php
use Illuminate\Support\Facades\Config;

$value = Config::get('app.timezone');

$value = config('app.timezone');

// Retrieve a default value if the configuration value does not exist...
$value = config('app.timezone', 'Asia/Seoul');
```

ولضبط قيم الإعدادات في وقت التشغيل (runtime)، يمكنك استدعاء الدالة `set` من الـ facade `Config` أو تمرير مصفوفة (array) إلى الدالة `config`:

```php
Config::set('app.timezone', 'America/Chicago');

config(['app.timezone' => 'America/Chicago']);
```

وللمساعدة في التحليل الساكن، يوفّر الـ facade `Config` أيضًا دوال الصنف (method) لاسترجاع الإعدادات بأنواع (type) محددة. وإذا لم تطابق قيمة الإعدادات المسترجعة النوع المتوقع، يُرمى استثناء (exception):

```php
Config::string('config-key');
Config::integer('config-key');
Config::float('config-key');
Config::boolean('config-key');
Config::array('config-key');
Config::collection('config-key');
```

<a name="configuration-caching"></a>
## حفظ الإعدادات في الـ cache

لمنح تطبيقك دفعة في السرعة، ينبغي أن تحفظ جميع ملفات الإعدادات في الـ cache في ملف واحد باستخدام أمر Artisan `config:cache`. يدمج هذا الأمر جميع خيارات الإعدادات في تطبيقك في ملف واحد يستطيع إطار العمل (framework) تحميله بسرعة.

عادةً ينبغي أن تشغّل الأمر `php artisan config:cache` ضمن عملية النشر إلى بيئة الإنتاج. ولا ينبغي تشغيل الأمر أثناء التطوير المحلي، لأن خيارات الإعدادات تحتاج إلى التغيير كثيرًا خلال تطوير تطبيقك.

وبعد حفظ الإعدادات في الـ cache، لن يحمّل إطار العمل ملف `.env` الخاص بتطبيقك أثناء الطلبات (request) أو أوامر Artisan؛ ولذلك لن تُرجع الدالة `env` إلا متغيرات البيئة (environment variable) الخارجية على مستوى النظام.

ولهذا السبب، تأكد من أنك تستدعي الدالة `env` فقط من داخل ملفات الإعدادات (`config`) في تطبيقك. ويمكنك رؤية أمثلة كثيرة على ذلك بفحص ملفات الإعدادات الافتراضية في Laravel. ويمكن الوصول إلى قيم الإعدادات من أي مكان في تطبيقك باستخدام الدالة `config` [الموصوفة أعلاه](#accessing-configuration-values).

ويمكن استخدام الأمر `config:clear` لإزالة الإعدادات المحفوظة في الـ cache:

```shell
php artisan config:clear
```

> [!WARNING]
> إذا نفّذت الأمر `config:cache` أثناء عملية النشر، فتأكد من أنك تستدعي الدالة `env` فقط من داخل ملفات الإعدادات. فبعد حفظ الإعدادات في الـ cache لا يُحمَّل ملف `.env`؛ ولذلك لن تُرجع الدالة `env` إلا متغيرات البيئة الخارجية على مستوى النظام.

<a name="configuration-publishing"></a>
## نشر ملفات الإعدادات

معظم ملفات الإعدادات في Laravel منشورة بالفعل في المجلد `config` في تطبيقك؛ لكن بعض الملفات مثل `cors.php` و`view.php` لا تُنشر افتراضيًا، لأن معظم التطبيقات لن تحتاج إلى تعديلها.

ومع ذلك، يمكنك استخدام أمر Artisan `config:publish` لنشر أي ملفات إعدادات لا تُنشر افتراضيًا:

```shell
php artisan config:publish

php artisan config:publish --all
```

<a name="debug-mode"></a>
## وضع التصحيح

يحدّد الخيار `debug` في ملف الإعدادات `config/app.php` مقدار المعلومات عن الخطأ التي تُعرض فعليًا للمستخدم. افتراضيًا، يُضبط هذا الخيار ليتبع قيمة متغير البيئة `APP_DEBUG` المخزَّن في ملف `.env`.

> [!WARNING]
> في التطوير المحلي، ينبغي أن تضبط متغير البيئة `APP_DEBUG` على `true`. **أما في بيئة الإنتاج، فيجب أن تكون هذه القيمة `false` دائمًا. وإذا ضُبط المتغير على `true` في الإنتاج، فإنك تخاطر بكشف قيم إعدادات حساسة للمستخدمين النهائيين لتطبيقك.**

<a name="maintenance-mode"></a>
## وضع الصيانة

عندما يكون تطبيقك في وضع الصيانة، يُعرض view مخصص لجميع الطلبات (request) الواردة إلى تطبيقك. يسهّل هذا «تعطيل» تطبيقك أثناء تحديثه أو عند إجراء أعمال الصيانة. ويتضمن الـ stack الافتراضي للـ middleware في تطبيقك فحصًا لوضع الصيانة. وإذا كان التطبيق في وضع الصيانة، تُرمى نسخة (instance) من الصنف `Symfony\Component\HttpKernel\Exception\HttpException` برمز الحالة 503.

لتفعيل وضع الصيانة، نفّذ أمر Artisan `down`:

```shell
php artisan down
```

وإذا أردت إرسال الـ HTTP header `Refresh` مع جميع استجابات (response) وضع الصيانة، فيمكنك تمرير الخيار `refresh` عند استدعاء الأمر `down`. سيوجّه الـ header `Refresh` المتصفح إلى تحديث الصفحة تلقائيًا بعد عدد الثواني المحدد:

```shell
php artisan down --refresh=15
```

ويمكنك أيضًا تمرير الخيار `retry` إلى الأمر `down`، فيُضبط قيمةً للـ HTTP header `Retry-After`، مع أن المتصفحات تتجاهل هذا الـ header عمومًا:

```shell
php artisan down --retry=60
```

<a name="bypassing-maintenance-mode"></a>
#### تجاوز وضع الصيانة

للسماح بتجاوز وضع الصيانة باستخدام token سري، يمكنك استخدام الخيار `secret` لتحديد token لتجاوز وضع الصيانة:

```shell
php artisan down --secret="1630542a-246b-4b66-afa1-dd72a4c43515"
```

بعد إدخال التطبيق في وضع الصيانة، يمكنك التوجّه إلى الـ URL الخاص بالتطبيق المطابق لهذا الـ token، فيصدر Laravel cookie لتجاوز وضع الصيانة إلى متصفحك:

```shell
https://example.com/1630542a-246b-4b66-afa1-dd72a4c43515
```

وإذا أردت أن يولّد Laravel الـ token السري لك، فيمكنك استخدام الخيار `with-secret`. سيُعرض عليك الـ token السري بمجرد دخول التطبيق في وضع الصيانة:

```shell
php artisan down --with-secret
```

وعند الوصول إلى هذا الـ route المخفي، سيُعمل لك redirect إلى الـ route `/` في التطبيق. وبمجرد إصدار الـ cookie إلى متصفحك، ستتمكن من تصفّح التطبيق بشكل طبيعي كما لو لم يكن في وضع الصيانة.

> [!NOTE]
> ينبغي عادةً أن يتكوّن الـ token السري لوضع الصيانة من أحرف وأرقام، واختياريًا من الشرطات. وتجنّب استخدام المحارف التي لها معنى خاص في الـ URLs، مثل `?` أو `&`.

<a name="maintenance-mode-on-multiple-servers"></a>
#### وضع الصيانة على عدة خوادم

افتراضيًا، يحدّد Laravel ما إذا كان تطبيقك في وضع الصيانة باستخدام نظام قائم على الملفات. وهذا يعني أنه لتفعيل وضع الصيانة يجب تنفيذ الأمر `php artisan down` على كل خادم (server) يستضيف تطبيقك.

وبدلًا من ذلك، يوفّر Laravel طريقة قائمة على الـ cache لإدارة وضع الصيانة. تتطلب هذه الطريقة تنفيذ الأمر `php artisan down` على خادم واحد فقط. ولاستخدام هذا الأسلوب، عدّل متغيرات (variable) وضع الصيانة في ملف `.env` الخاص بتطبيقك. واختر cache `store` يمكن لجميع خوادمك الوصول إليه. يضمن ذلك الحفاظ على حالة وضع الصيانة متسقة عبر كل خادم:

```ini
APP_MAINTENANCE_DRIVER=cache
APP_MAINTENANCE_STORE=database
```

<a name="pre-rendering-the-maintenance-mode-view"></a>
#### عمل render مسبق للـ view الخاص بوضع الصيانة

إذا استخدمت الأمر `php artisan down` أثناء النشر، فقد يواجه مستخدموك أحيانًا أخطاء إذا وصلوا إلى التطبيق بينما تُحدَّث الـ dependencies الخاصة بـ Composer أو الـ components الأخرى من البنية التحتية. يحدث ذلك لأن جزءًا كبيرًا من إطار عمل (framework) Laravel يجب أن يُهيَّأ لمعرفة أن تطبيقك في وضع الصيانة وعمل render للـ view الخاص بوضع الصيانة باستخدام محرك الـ templates.

ولهذا السبب، يتيح لك Laravel عمل render مسبق لـ view خاص بوضع الصيانة ليُرجَع في بداية دورة الطلب (request) تمامًا. يُعمل render لهذا الـ view قبل تحميل أي من الـ dependencies الخاصة بتطبيقك. ويمكنك عمل render مسبق لـ template من اختيارك باستخدام الخيار `render` في الأمر `down`:

```shell
php artisan down --render="errors::503"
```

<a name="redirecting-maintenance-mode-requests"></a>
#### عمل redirect لطلبات وضع الصيانة

أثناء وضع الصيانة، يعرض Laravel الـ view الخاص بوضع الصيانة لجميع الـ URLs في التطبيق التي يحاول المستخدم الوصول إليها. وإذا أردت، يمكنك توجيه Laravel إلى عمل redirect لجميع الطلبات (request) إلى URL محدد. ويتحقق ذلك باستخدام الخيار `redirect`. فمثلًا، قد ترغب في عمل redirect لجميع الطلبات إلى الـ URI `/`:

```shell
php artisan down --redirect=/
```

<a name="disabling-maintenance-mode"></a>
#### تعطيل وضع الصيانة

لتعطيل وضع الصيانة، استخدم الأمر `up`:

```shell
php artisan up
```

> [!NOTE]
> يمكنك تخصيص الـ template الافتراضي لوضع الصيانة بتعريف template خاص بك في `resources/views/errors/503.blade.php`.

<a name="maintenance-mode-queues"></a>
#### وضع الصيانة والـ queues

بينما يكون تطبيقك في وضع الصيانة، لن تُعالَج أي [jobs في الـ queue](/docs/{{version}}/queues). وستستمر معالجة الـ jobs بشكل طبيعي بمجرد خروج التطبيق من وضع الصيانة.

<a name="alternatives-to-maintenance-mode"></a>
#### بدائل وضع الصيانة

بما أن وضع الصيانة يتطلب أن يتوقف تطبيقك عن العمل عدة ثوانٍ، ففكّر في تشغيل تطبيقاتك على منصة مُدارة بالكامل مثل [Laravel Cloud](https://cloud.laravel.com) لتحقيق نشر دون توقف مع Laravel.
