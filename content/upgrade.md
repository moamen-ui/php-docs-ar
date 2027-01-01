# دليل الترقية

- [الترقية إلى 13.0 من 12.x](#upgrade-13.0)
    - [الترقية باستخدام الذكاء الاصطناعي](#upgrading-using-ai)

<a name="high-impact-changes"></a>
## تغييرات عالية التأثير

<div class="content-list" markdown="1">

- [تحديث الـ dependencies](#updating-dependencies)
- [تحديث مثبّت Laravel](#updating-the-laravel-installer)
- [الحماية من تزوير الطلبات](#request-forgery-protection)

</div>

<a name="medium-impact-changes"></a>
## تغييرات متوسطة التأثير

<div class="content-list" markdown="1">

- [إعداد `serializable_classes` في الـ cache](#cache-serializable_classes-configuration)
- [الدالة `upsert` في قاعدة البيانات مع MySQL أو MariaDB](#database-upsert-mariadb-mysql)

</div>

<a name="low-impact-changes"></a>
## تغييرات منخفضة التأثير

<div class="content-list" markdown="1">

- [بادئات الـ cache وأسماء الـ session cookies](#cache-prefixes-and-session-cookie-names)
- [الـ serialization للـ model collections يستعيد العلاقات المحمّلة بأسلوب eager](#collection-model-serialization-restores-eager-loaded-relations)
- [الدالة `Container::call` والقيم الافتراضية للأصناف التي تقبل null](#containercall-and-nullable-class-defaults)
- [أسبقية تسجيل الـ routes ذات النطاق](#domain-route-registration-precedence)
- [إزالة الـ global scope في شروط where المتداخلة](#global-scope-removal-in-nested-where-conditions)
- [الـ payload الخاص بالاستثناء في الحدث `JobAttempted`](#jobattempted-event-exception-payload)
- [ربط الـ callbacks في `extend` الخاصة بالمدير](#manager-extend-callback-binding)
- [الـ queries من نوع `DELETE` في MySQL مع `JOIN` و`ORDER BY` و`LIMIT`](#mysql-delete-queries-with-join-order-by-and-limit)
- [أسماء الـ views الخاصة بالـ pagination في Bootstrap](#pagination-bootstrap-view-names)
- [توليد اسم جدول الـ pivot للعلاقات polymorphic](#polymorphic-pivot-table-name-generation)
- [إعادة تسمية خاصية الحدث `QueueBusy`](#queuebusy-event-property-rename)
- [إعداد `serialization` للـ session](#session-serialization-configuration)
- [إعادة ضبط الـ factories الخاصة بـ `Str` بين الاختبارات](#str-factories-reset-between-tests)

</div>

<a name="upgrade-13.0"></a>
## الترقية إلى 13.0 من 12.x

#### الوقت التقديري للترقية: 10 دقائق

> [!NOTE]
> نحاول توثيق كل تغيير كاسر (breaking change) محتمل. ولأن بعض هذه التغييرات الكاسرة يقع في أجزاء غير شائعة من إطار العمل (framework)، فقد يؤثر جزء منها فقط على تطبيقك فعلًا. ولتوفير الوقت، يمكنك استخدام [Shift](https://laravelshift.com). Shift خدمة يديرها المجتمع تؤتمت ترقيات Laravel.

<a name="upgrading-using-ai"></a>
### الترقية باستخدام الذكاء الاصطناعي

يمكنك أتمتة الترقية باستخدام [Laravel Boost](https://github.com/laravel/boost). Boost خادم (server) MCP رسمي يزوّد مساعد الذكاء الاصطناعي لديك بـ prompts إرشادية للترقية. بعد تثبيته في أي تطبيق Laravel 12، استخدم أمر الشرطة المائلة `/upgrade-laravel-v13` في Claude Code أو Cursor أو OpenCode أو Gemini أو VS Code لبدء الترقية إلى Laravel 13. يتطلب هذا الأمر Laravel Boost بالإصدار `^2.0`.

<a name="updating-dependencies"></a>
### تحديث الـ dependencies

**احتمال التأثير: مرتفع**

يجب أن تحدّث الـ dependencies التالية في ملف `composer.json` الخاص بتطبيقك:

<div class="content-list" markdown="1">

- `laravel/framework` إلى `^13.0`
- `laravel/boost` إلى `^2.0`
- `laravel/tinker` إلى `^3.0`
- `phpunit/phpunit` إلى `^12.0`
- `pestphp/pest` إلى `^4.0`

</div>

<a name="updating-the-laravel-installer"></a>
### تحديث مثبّت Laravel

إذا كنت تستخدم أداة الـ CLI الخاصة بمثبّت Laravel (Laravel installer) لإنشاء تطبيقات Laravel جديدة، فيجب أن تحدّث المثبّت ليتوافق مع Laravel 13.x.

إذا كنت قد ثبّتّ المثبّت عبر `composer global require`، فيمكنك تحديثه باستخدام `composer global update`:

```shell
composer global update laravel/installer
```

أو، إذا كنت تستخدم النسخة المضمّنة من مثبّت Laravel في [Laravel Herd](https://herd.laravel.com)، فيجب أن تحدّث Herd إلى أحدث إصدار.

<a name="cache"></a>
### الـ cache

<a name="cache-prefixes-and-session-cookie-names"></a>
#### بادئات الـ cache وأسماء الـ session cookies

**احتمال التأثير: منخفض**

تستخدم البادئات الافتراضية لمفاتيح الـ cache وRedis في Laravel الآن لواحق مكتوبة بالشرطة (-).

لن ينطبق هذا التغيير على معظم التطبيقات، لأن ملفات الإعدادات على مستوى التطبيق تعرّف هذه القيم أصلًا. ويؤثر أساسًا في التطبيقات التي تعتمد على الإعدادات الاحتياطية على مستوى إطار العمل (framework) عند غياب قيم الإعدادات المقابلة في التطبيق.

إذا كان تطبيقك يعتمد على هذه القيم الافتراضية المولَّدة، فقد تتغير مفاتيح الـ cache وأسماء الـ session cookies بعد الترقية:

```php
// Laravel <= 12.x
Str::slug((string) env('APP_NAME', 'laravel'), '_').'_cache_';
Str::slug((string) env('APP_NAME', 'laravel'), '_').'_database_';
Str::slug((string) env('APP_NAME', 'laravel'), '_').'_session';

// Laravel >= 13.x
Str::slug((string) env('APP_NAME', 'laravel')).'-cache-';
Str::slug((string) env('APP_NAME', 'laravel')).'-database-';
Str::slug((string) env('APP_NAME', 'laravel')).'-session';
```

للإبقاء على السلوك السابق، اضبط `CACHE_PREFIX` و`REDIS_PREFIX` و`SESSION_COOKIE` صراحةً في بيئتك.

<a name="store-and-repository-contracts-touch"></a>
#### الـ contracts `Store` و`Repository`: الدالة `touch`

**احتمال التأثير: منخفض جدًا**

تتضمن الـ contracts الخاصة بالـ cache الآن الدالة `touch` لتمديد الـ TTL للعناصر. إذا كانت لديك تنفيذات مخصصة للـ cache stores، فعليك إضافة هذه الدالة:

```php
// Illuminate\Contracts\Cache\Store
public function touch($key, $seconds);
```

<a name="cache-serializable_classes-configuration"></a>
#### إعداد `serializable_classes` في الـ cache

**احتمال التأثير: متوسط**

يتضمن إعداد `cache` الافتراضي للتطبيق الآن الخيار `serializable_classes` مضبوطًا على `false`. يشدّد هذا سلوك الـ unserialization في الـ cache للمساعدة في منع هجمات سلاسل الأدوات (gadget chain) المعتمدة على deserialization في PHP إذا تسرّب `APP_KEY` الخاص بتطبيقك. إذا كان تطبيقك يخزّن كائنات (object) PHP في الـ cache عمدًا، فعليك أن تسرد صراحةً الأصناف (class) التي يجوز عمل unserialization لها:

```php
'serializable_classes' => [
    App\Data\CachedDashboardStats::class,
    App\Support\CachedPricingSnapshot::class,
],
```

إذا كان تطبيقك يعتمد سابقًا على عمل unserialization لأي كائنات محفوظة في الـ cache دون تحديد أصنافها، فعليك نقل هذا الاستخدام إلى قوائم سماح صريحة بالأصناف أو إلى payloads الـ cache التي لا تحتوي كائنات، مثل المصفوفات (array).

<a name="container"></a>
### الـ service container

<a name="containercall-and-nullable-class-defaults"></a>
#### الدالة `Container::call` والقيم الافتراضية للأصناف التي تقبل null

**احتمال التأثير: منخفض**

تحترم `Container::call` الآن القيم الافتراضية للمعاملات (parameter) التي نوعها صنف (class) وتقبل null عندما لا يوجد binding، بما يطابق سلوك الحقن عبر الـ constructor الذي أُدخل في Laravel 12:

```php
$container->call(function (?Carbon $date = null) {
    return $date;
});

// Laravel <= 12.x: Carbon instance
// Laravel >= 13.x: null
```

إذا كان منطق حقن استدعاء الدوال لديك يعتمد على السلوك السابق، فقد تحتاج إلى تحديثه.

<a name="contracts"></a>
### الـ contracts

<a name="dispatcher-contract-dispatchafterresponse"></a>
#### الـ contract `Dispatcher`: الدالة `dispatchAfterResponse`

**احتمال التأثير: منخفض جدًا**

يتضمن الـ contract `Illuminate\Contracts\Bus\Dispatcher` الآن الدالة `dispatchAfterResponse($command, $handler = null)`.

إذا كان لديك تنفيذ مخصص للمرسِل (dispatcher)، فأضف هذه الدالة إلى صنفك (class).

<a name="responsefactory-contract-eventstream"></a>
#### الـ contract `ResponseFactory`: الدالة `eventStream`

**احتمال التأثير: منخفض جدًا**

يتضمن الـ contract `Illuminate\Contracts\Routing\ResponseFactory` الآن توقيع الدالة `eventStream`.

إذا كان لديك تنفيذ مخصص لهذا الـ contract، فعليك إضافة هذه الدالة.

<a name="mustverifyemail-contract-markemailasunverified"></a>
#### الـ contract `MustVerifyEmail`: الدالة `markEmailAsUnverified`

**احتمال التأثير: منخفض جدًا**

يتضمن الـ contract `Illuminate\Contracts\Auth\MustVerifyEmail` الآن الدالة `markEmailAsUnverified()`.

إذا كنت توفّر تنفيذًا مخصصًا لهذا الـ contract، فأضف هذه الدالة ليبقى متوافقًا.

<a name="database"></a>
### قاعدة البيانات

<a name="database-upsert-mariadb-mysql"></a>
#### الدالة `upsert` في قاعدة البيانات مع MySQL أو MariaDB

**احتمال التأثير: متوسط**

يتحقق Laravel الآن من أن المستدعي يوفّر قيمة غير فارغة للوسيط `uniqueBy`، ويرمي الاستثناء `InvalidArgumentException` بدلًا من توليد SQL غير صالح.

مع أن الـ drivers الخاصة بقواعد البيانات MariaDB وMySQL تتجاهل قيمة `uniqueBy` وتستخدم دائمًا الفهارس (index) الأساسية والفريدة للجدول لاكتشاف السجلات الموجودة، فإن التحقق (validation) يظل ساريًا. وسيُرمى الاستثناء `InvalidArgumentException` إذا كانت `uniqueBy` فارغة.

<a name="mysql-delete-queries-with-join-order-by-and-limit"></a>
#### الـ queries من نوع `DELETE` في MySQL مع `JOIN` و`ORDER BY` و`LIMIT`

**احتمال التأثير: منخفض**

صار Laravel يصرّف (compile) الـ queries `DELETE ... JOIN` كاملةً بما فيها `ORDER BY` و`LIMIT` في صياغة (syntax) MySQL.

في الإصدارات السابقة، كان من الممكن تجاهل العبارتين `ORDER BY` / `LIMIT` بصمت في عمليات الحذف المرتبطة بـ join. أما في Laravel 13 فتُضمَّن هاتان العبارتان في SQL المولَّد. ونتيجة لذلك، قد ترمي محركات قواعد البيانات التي لا تدعم هذه الصياغة (MySQL، وMariaDB قبل الإصدار 11.8.1) الآن الاستثناء `QueryException` بدلًا من تنفيذ حذف غير محدود.

<a name="eloquent"></a>
### Eloquent

<a name="model-booting-and-nested-instantiation"></a>
#### إقلاع الـ model والإنشاء المتداخل للنسخ

**احتمال التأثير: منخفض جدًا**

لم يعد مسموحًا بإنشاء نسخة (instance) جديدة من الـ model بينما لا يزال هذا الـ model في طور الإقلاع (booting)، ويُرمى الآن الاستثناء `LogicException`.

يؤثر هذا في الشيفرة التي تنشئ نسخًا من الـ models من داخل دوال `boot` في الـ model أو دوال `boot*` في الـ traits:

```php
protected static function boot()
{
    parent::boot();

    // No longer allowed during booting...
    (new static())->getTable();
}
```

انقل هذا المنطق خارج دورة الإقلاع لتجنب الإقلاع المتداخل (nested).

<a name="polymorphic-pivot-table-name-generation"></a>
#### توليد اسم جدول الـ pivot للعلاقات polymorphic

**احتمال التأثير: منخفض**

عندما تُستنتج أسماء الجداول للـ pivot models في العلاقات polymorphic التي تستخدم أصناف (class) pivot models مخصصة، يولّد Laravel الآن أسماء بصيغة الجمع.

إذا كان تطبيقك يعتمد على الأسماء المفردة المستنتجة سابقًا لجداول morph pivot ويستخدم أصناف pivot مخصصة، فعليك تعريف اسم الجدول صراحةً في الـ pivot model.

<a name="collection-model-serialization-restores-eager-loaded-relations"></a>
#### الـ serialization للـ model collections يستعيد العلاقات المحمّلة بأسلوب eager

**احتمال التأثير: منخفض**

عندما يُعمل serialization للـ model collections الخاصة بـ Eloquent وتُستعاد (كما في الـ jobs المضافة إلى الـ queue)، تُستعاد الآن العلاقات (relationship) المحمّلة بأسلوب eager للـ models الموجودة في الـ collection.

إذا كانت شيفرتك تعتمد على عدم وجود العلاقات بعد deserialization، فقد تحتاج إلى تعديل هذا المنطق.

<a name="http-client"></a>
### عميل HTTP

<a name="http-client-response-throw-and-throwif-signatures"></a>
#### توقيعا `Response::throw` و`throwIf` في عميل HTTP

**احتمال التأثير: منخفض جدًا**

تصرّح دوال استجابة (response) عميل (client) HTTP الآن بمعاملات (parameter) الـ callbacks في توقيعات الدوال:

```php
public function throw($callback = null);
public function throwIf($condition, $callback = null);
```

إذا كنت تتجاوز (override) هذه الدوال في أصناف (class) استجابة مخصصة، فتأكد من توافق توقيعات دوالك.

<a name="notifications"></a>
### الإشعارات

<a name="default-password-reset-subject"></a>
#### موضوع رسالة إعادة تعيين كلمة المرور الافتراضي

**احتمال التأثير: منخفض جدًا**

تغيّر موضوع رسالة إعادة تعيين كلمة المرور الافتراضي في Laravel:

```text
// Laravel <= 12.x
Reset Password Notification

// Laravel >= 13.x
Reset your password
```

إذا كانت اختباراتك أو الـ assertions الخاصة بها أو تجاوزاتك للترجمة تعتمد على النص الافتراضي السابق، فحدّثها وفقًا لذلك.

<a name="queued-notifications-and-missing-models"></a>
#### الإشعارات المضافة إلى الـ queue والـ models المفقودة

**احتمال التأثير: منخفض جدًا**

تحترم الإشعارات المضافة إلى الـ queue الآن السمة `#[DeleteWhenMissingModels]` والخاصية `$deleteWhenMissingModels` المعرّفتين في صنف (class) الإشعار.

في الإصدارات السابقة، كان من الممكن أن تتسبب الـ models المفقودة في فشل الـ jobs الخاصة بالإشعارات المضافة إلى الـ queue في حالات كنت تتوقع فيها حذفها.

<a name="queue"></a>
### الـ queue

<a name="jobattempted-event-exception-payload"></a>
#### الـ payload الخاص بالاستثناء في الحدث `JobAttempted`

**احتمال التأثير: منخفض**

يتيح الحدث (event) `Illuminate\Queue\Events\JobAttempted` الآن كائن (object) الاستثناء (exception)، أو `null`، عبر `$exception`، بدلًا من الخاصية (property) المنطقية (boolean) السابقة `$exceptionOccurred`:

```php
// Laravel <= 12.x
$event->exceptionOccurred;

// Laravel >= 13.x
$event->exception;
```

إذا كنت تستمع إلى هذا الحدث، فحدّث شيفرة الـ listener وفقًا لذلك.

<a name="queuebusy-event-property-rename"></a>
#### إعادة تسمية خاصية الحدث `QueueBusy`

**احتمال التأثير: منخفض**

أُعيدت تسمية الخاصية `$connection` في الحدث `Illuminate\Queue\Events\QueueBusy` إلى `$connectionName` للاتساق مع أحداث (event) الـ queue الأخرى.

إذا كانت شيفرة الـ listeners لديك تشير إلى `$connection`، فحدّثها لتستخدم `$connectionName`.

<a name="queue-contract-method-additions"></a>
#### دوال جديدة في الـ contract `Queue`

**احتمال التأثير: منخفض جدًا**

يتضمن الـ contract `Illuminate\Contracts\Queue\Queue` الآن دوالًا لفحص حجم الـ queue كانت مصرَّحًا بها سابقًا في تعليقات docblock فقط.

إذا كانت لديك تنفيذات مخصصة للـ queue drivers لهذا الـ contract، فأضف إليها تنفيذات لما يلي:

<div class="content-list" markdown="1">

- `pendingSize`
- `delayedSize`
- `reservedSize`
- `creationTimeOfOldestPendingJob`

</div>

<a name="routing"></a>
### الـ routing

<a name="domain-route-registration-precedence"></a>
#### أسبقية تسجيل الـ routes ذات النطاق

**احتمال التأثير: منخفض**

تُعطى الـ routes التي تحدد نطاقًا (domain) صراحةً الأولوية الآن على الـ routes غير المحددة لنطاق عند مطابقة الـ routes.

يتيح هذا للـ routes الشاملة للنطاقات الفرعية أن تعمل بشكل متسق حتى لو سُجّلت routes بلا نطاق قبلها. إذا كان تطبيقك يعتمد على أسبقية التسجيل السابقة بين الـ routes ذات النطاق والـ routes بلا نطاق، فراجع سلوك مطابقة الـ routes.

<a name="session"></a>
### الـ session

<a name="session-serialization-configuration"></a>
#### إعداد `serialization` للـ session

**احتمال التأثير: منخفض**

للمساعدة في منع هجمات سلاسل الأدوات (gadget chain) المعتمدة على deserialization في PHP، يضبط الهيكل الافتراضي للتطبيق الآن الخيار `serialization` للـ session على `json` في الملف `config/session.php`.

إذا كنت ترقّي تطبيقًا موجودًا وتزامن ملفات إعداداتك مع هيكل Laravel 13، فإن تغيير هذه القيمة من `php` إلى `json` سيُبطل جميع الـ sessions النشطة للمستخدمين.

وإذا أردت الحفاظ على الـ sessions النشطة بسلاسة أثناء الترقية، فتأكد من بقاء هذه القيمة `php`. أما إذا كان تطبيقك لا يخزّن كائنات (object) PHP في الـ session وكنت مرتاحًا لإلزام مستخدميك بتسجيل الدخول من جديد، فنوصي بتغيير القيمة إلى `json` لتحسين الأمان.

<a name="scheduling"></a>
### الجدولة

<a name="withscheduling-registration-timing"></a>
#### توقيت التسجيل في `withScheduling`

**احتمال التأثير: منخفض جدًا**

تُؤجَّل الآن الجداول المسجّلة عبر `ApplicationBuilder::withScheduling()` إلى أن يُستخرج `Schedule` من الـ service container.

إذا كان تطبيقك يعتمد على توقيت تسجيل الجدول الفوري أثناء عمل bootstrap للتطبيق، فقد تحتاج إلى تعديل هذا المنطق.

<a name="security"></a>
### الأمان

<a name="request-forgery-protection"></a>
#### الحماية من تزوير الطلبات

**احتمال التأثير: مرتفع**

أُعيدت تسمية الـ middleware الخاص بـ CSRF في Laravel من `VerifyCsrfToken` إلى `PreventRequestForgery`، وصار يتضمن التحقق من مصدر الطلب (request) باستخدام الـ header `Sec-Fetch-Site`.

ما زال `VerifyCsrfToken` و`ValidateCsrfToken` موجودَين بوصفهما اسمين مستعارين (alias) مهملين (deprecated)، لكن ينبغي تحديث الإشارات المباشرة إليهما لتستخدم `PreventRequestForgery`، خصوصًا عند استثناء الـ middleware في الاختبارات أو في تعريفات الـ routes:

```php
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;

// Laravel <= 12.x
->withoutMiddleware([VerifyCsrfToken::class]);

// Laravel >= 13.x
->withoutMiddleware([PreventRequestForgery::class]);
```

ويوفّر الـ API الخاص بإعداد الـ middleware الآن أيضًا الدالة `preventRequestForgery(...)`.

<a name="support"></a>
### الـ component Support

<a name="manager-extend-callback-binding"></a>
#### ربط الـ callbacks في `extend` الخاصة بالمدير

**احتمال التأثير: منخفض**

تُربط الآن الـ closures الخاصة بالـ drivers المخصصة والمسجّلة عبر دوال `extend` في المدير (manager) بنسخة (instance) المدير.

إذا كنت تعتمد سابقًا على كائن (object) آخر مربوط (مثل نسخة الـ service provider) على أنه `$this` داخل هذه الـ callbacks، فعليك نقل هذه القيم إلى المتغيرات الملتقَطة في الـ closure باستخدام `use (...)`.

<a name="str-factories-reset-between-tests"></a>
#### إعادة ضبط الـ factories الخاصة بـ `Str` بين الاختبارات

**احتمال التأثير: منخفض**

يعيد Laravel الآن ضبط الـ factories الخاصة بـ `Str` عند إنهاء الاختبار.

إذا كانت اختباراتك تعتمد على بقاء الـ factories المخصصة لـ UUID / ULID / السلاسل النصية (string) العشوائية بين دوال الاختبار، فعليك ضبطها في كل اختبار معني أو في hook الإعداد.

<a name="jsfrom-uses-unescaped-unicode-by-default"></a>
#### الدالة `Js::from` تستخدم Unicode غير مهرَّب افتراضيًا

**احتمال التأثير: منخفض جدًا**

يستخدم `Illuminate\Support\Js::from` الآن `JSON_UNESCAPED_UNICODE` افتراضيًا.

إذا كانت اختباراتك أو مقارنات مخرجات الـ frontend تعتمد على متتاليات Unicode المهرَّبة (مثل `\u00e8`)، فحدّث توقعاتك.

<a name="utilities"></a>
### الأدوات المساعدة

<a name="symfony-polyfill"></a>
#### الـ package Symfony PHP 8.5 Polyfill وتعارض الدوال العامة

**احتمال التأثير: منخفض**

يُدخل Laravel 13 dependency على `symfony/polyfill-php85`. في إصدارات PHP الأقدم من 8.5، يعرّف هذا الـ package دوال (function) عامة مثل `array_first()` و`array_last()` ما لم تكن معرّفة مسبقًا أثناء عمل bootstrap.

قد تتعارض هذه الدوال مع الـ packages القديمة للدوال المساعدة مثل `laravel/helpers` أو مع دوال مساعدة عامة مخصصة تحمل الأسماء نفسها. فمثلًا، كانت الدالة المساعدة القديمة `array_first()` تقبل callback لإرجاع أول عنصر مطابق، بينما لا تُرجع نسخة الـ polyfill إلا أول عنصر في المصفوفة (array).

لتجنب التعارض وضمان سلوك متسق عبر إصدارات PHP، ننصحك باستخدام دوال `Illuminate\Support\Arr`:

```php
use Illuminate\Support\Arr;

Arr::first($array, function ($value) {
  return /* condition */;
});
```

<a name="views"></a>
### الـ views

<a name="pagination-bootstrap-view-names"></a>
#### أسماء الـ views الخاصة بالـ pagination في Bootstrap

**احتمال التأثير: منخفض**

أصبحت أسماء الـ views الداخلية الافتراضية للـ pagination الخاصة بـ Bootstrap 3 صريحة الآن:

```text
// Laravel <= 12.x
pagination::default
pagination::simple-default

// Laravel >= 13.x
pagination::bootstrap-3
pagination::simple-bootstrap-3
```

إذا كان تطبيقك يشير مباشرةً إلى الأسماء القديمة للـ views الخاصة بالـ pagination، فحدّث هذه الإشارات.

<a name="eloquent-global-scopes"></a>
### الـ global scopes في Eloquent

<a name="global-scope-removal-in-nested-where-conditions"></a>
#### إزالة الـ global scope في شروط where المتداخلة

**احتمال التأثير: منخفض**

إزالة الـ global scopes داخل closure متداخل (nested) يُمرَّر إلى `where` تسري الآن على الـ query كله. في الإصدارات السابقة، كان Laravel يتجاهل هذه الإزالة بصمت ويظل يطبّق الـ scope على الـ query الخارجي. يؤثر هذا في الـ closures الممرَّرة إلى `where` و`orWhere` و`whereNot` و`orWhereNot` والتي تستدعي `withoutGlobalScope` أو `withoutGlobalScopes` أو scope محلي يزيل scope عامًا، مثل `onlyTrashed`:

```php
User::where(function ($query) {
    $query->withoutGlobalScope('active');
})->get();

// Laravel <= 12.x: the "active" scope is still applied
// Laravel >= 13.x: the "active" scope is removed from the entire query
```

ولأن الـ scope لم يعد يُطبَّق على الـ query الخارجي، فقد تُرجع هذه الـ queries الآن سجلات كانت تستبعدها سابقًا. إذا كان تطبيقك يعتمد على السلوك القديم، فاحذف إزالة الـ scope من الـ closure المتداخل. وإذا كنت تقصد فعلًا إزالة الـ scope، فاستدعِها على الـ query builder الخارجي بدلًا من ذلك، مثل `User::withoutGlobalScope('active')->where(...)`.

<a name="miscellaneous"></a>
### متنوعة

ننصحك أيضًا بالاطلاع على التغييرات في [مستودع GitHub](https://github.com/laravel/laravel) الخاص بـ`laravel/laravel`. مع أن كثيرًا من هذه التغييرات ليس مطلوبًا، فقد ترغب في إبقاء هذه الملفات متزامنة مع تطبيقك. سيُغطّى بعض هذه التغييرات في دليل الترقية هذا، أما غيرها، مثل التغييرات في ملفات الإعدادات أو التعليقات، فلن يُغطّى. يمكنك بسهولة الاطلاع على التغييرات باستخدام [أداة المقارنة في GitHub](https://github.com/laravel/laravel/compare/12.x...13.x) واختيار التحديثات المهمة لك.
