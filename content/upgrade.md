# دليل الترقية

- [الترقية إلى 13.0 من 12.x](#upgrade-13.0)
    - [الترقية باستخدام الذكاء الاصطناعي](#upgrading-using-ai)

<a name="high-impact-changes"></a>
## تغييرات عالية التأثير

<div class="content-list" markdown="1">

- [تحديث التبعيات](#updating-dependencies)
- [تحديث مثبّت Laravel](#updating-the-laravel-installer)
- [الحماية من تزوير الطلبات](#request-forgery-protection)

</div>

<a name="medium-impact-changes"></a>
## تغييرات متوسطة التأثير

<div class="content-list" markdown="1">

- [إعداد `serializable_classes` في التخزين المؤقت](#cache-serializable_classes-configuration)
- [التابع `upsert` في قاعدة البيانات مع MySQL أو MariaDB](#database-upsert-mariadb-mysql)

</div>

<a name="low-impact-changes"></a>
## تغييرات منخفضة التأثير

<div class="content-list" markdown="1">

- [بادئات التخزين المؤقت وأسماء ملفات تعريف الارتباط للجلسة](#cache-prefixes-and-session-cookie-names)
- [تسلسل مجموعات النماذج يستعيد العلاقات المحمّلة تحميلًا مبكرًا](#collection-model-serialization-restores-eager-loaded-relations)
- [التابع `Container::call` والقيم الافتراضية للأصناف التي تقبل null](#containercall-and-nullable-class-defaults)
- [أسبقية تسجيل المسارات ذات النطاق (domain)](#domain-route-registration-precedence)
- [إزالة النطاق العام في شروط where المتداخلة](#global-scope-removal-in-nested-where-conditions)
- [حمولة الاستثناء في الحدث `JobAttempted`](#jobattempted-event-exception-payload)
- [ربط دالة رد النداء في `extend` الخاصة بالمدير](#manager-extend-callback-binding)
- [استعلامات `DELETE` في MySQL مع `JOIN` و`ORDER BY` و`LIMIT`](#mysql-delete-queries-with-join-order-by-and-limit)
- [أسماء عروض تقسيم الصفحات في Bootstrap](#pagination-bootstrap-view-names)
- [توليد اسم الجدول الوسيط للعلاقات متعددة الأشكال](#polymorphic-pivot-table-name-generation)
- [إعادة تسمية خاصية الحدث `QueueBusy`](#queuebusy-event-property-rename)
- [إعداد `serialization` للجلسة](#session-serialization-configuration)
- [إعادة ضبط مصانع `Str` بين الاختبارات](#str-factories-reset-between-tests)

</div>

<a name="upgrade-13.0"></a>
## الترقية إلى 13.0 من 12.x

#### الوقت التقديري للترقية: 10 دقائق

> [!NOTE]
> نحاول توثيق كل تغيير كاسر (breaking change) محتمل. ولأن بعض هذه التغييرات الكاسرة يقع في أجزاء غير شائعة من إطار العمل، فقد يؤثر جزء منها فقط على تطبيقك فعلًا. ولتوفير الوقت، يمكنك استخدام [Shift](https://laravelshift.com). Shift خدمة يديرها المجتمع تؤتمت ترقيات Laravel.

<a name="upgrading-using-ai"></a>
### الترقية باستخدام الذكاء الاصطناعي

يمكنك أتمتة الترقية باستخدام [Laravel Boost](https://github.com/laravel/boost). Boost خادم MCP رسمي يزوّد مساعد الذكاء الاصطناعي لديك بموجّهات نصية (prompts) إرشادية للترقية. بعد تثبيته في أي تطبيق Laravel 12، استخدم أمر الشرطة المائلة `/upgrade-laravel-v13` في Claude Code أو Cursor أو OpenCode أو Gemini أو VS Code لبدء الترقية إلى Laravel 13. يتطلب هذا الأمر Laravel Boost بالإصدار `^2.0`.

<a name="updating-dependencies"></a>
### تحديث التبعيات

**احتمال التأثير: مرتفع**

يجب أن تحدّث التبعيات التالية في ملف `composer.json` الخاص بتطبيقك:

<div class="content-list" markdown="1">

- `laravel/framework` إلى `^13.0`
- `laravel/boost` إلى `^2.0`
- `laravel/tinker` إلى `^3.0`
- `phpunit/phpunit` إلى `^12.0`
- `pestphp/pest` إلى `^4.0`

</div>

<a name="updating-the-laravel-installer"></a>
### تحديث مثبّت Laravel

إذا كنت تستخدم أداة سطر الأوامر الخاصة بمثبّت Laravel (Laravel installer) لإنشاء تطبيقات Laravel جديدة، فيجب أن تحدّث المثبّت ليتوافق مع Laravel 13.x.

إذا كنت قد ثبّتّ المثبّت عبر `composer global require`، فيمكنك تحديثه باستخدام `composer global update`:

```shell
composer global update laravel/installer
```

أو، إذا كنت تستخدم النسخة المضمّنة من مثبّت Laravel في [Laravel Herd](https://herd.laravel.com)، فيجب أن تحدّث Herd إلى أحدث إصدار.

<a name="cache"></a>
### التخزين المؤقت

<a name="cache-prefixes-and-session-cookie-names"></a>
#### بادئات التخزين المؤقت وأسماء ملفات تعريف الارتباط للجلسة

**احتمال التأثير: منخفض**

تستخدم البادئات الافتراضية لمفاتيح التخزين المؤقت وRedis في Laravel الآن لواحق مكتوبة بالشرطة (-).

لن ينطبق هذا التغيير على معظم التطبيقات، لأن ملفات الإعدادات على مستوى التطبيق تعرّف هذه القيم أصلًا. ويؤثر أساسًا في التطبيقات التي تعتمد على الإعدادات الاحتياطية على مستوى إطار العمل عند غياب قيم الإعدادات المقابلة في التطبيق.

إذا كان تطبيقك يعتمد على هذه القيم الافتراضية المولَّدة، فقد تتغير مفاتيح التخزين المؤقت وأسماء ملفات تعريف الارتباط للجلسة بعد الترقية:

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
#### العقدان `Store` و`Repository`: التابع `touch`

**احتمال التأثير: منخفض جدًا**

تتضمن عقود التخزين المؤقت الآن التابع `touch` لتمديد مدة البقاء (TTL) للعناصر. إذا كانت لديك تنفيذات مخصصة لمخازن التخزين المؤقت، فعليك إضافة هذا التابع:

```php
// Illuminate\Contracts\Cache\Store
public function touch($key, $seconds);
```

<a name="cache-serializable_classes-configuration"></a>
#### إعداد `serializable_classes` في التخزين المؤقت

**احتمال التأثير: متوسط**

يتضمن إعداد `cache` الافتراضي للتطبيق الآن الخيار `serializable_classes` مضبوطًا على `false`. يشدّد هذا سلوك فك التسلسل (unserialization) في التخزين المؤقت للمساعدة في منع هجمات سلاسل الأدوات (gadget chain) المعتمدة على فك تسلسل PHP إذا تسرّب `APP_KEY` الخاص بتطبيقك. إذا كان تطبيقك يخزّن كائنات PHP في ذاكرة التخزين المؤقت عمدًا، فعليك أن تسرد صراحةً الأصناف التي يجوز فك تسلسلها:

```php
'serializable_classes' => [
    App\Data\CachedDashboardStats::class,
    App\Support\CachedPricingSnapshot::class,
],
```

إذا كان تطبيقك يعتمد سابقًا على فك تسلسل أي كائنات مخزّنة مؤقتًا دون تحديد أصنافها، فعليك نقل هذا الاستخدام إلى قوائم سماح صريحة بالأصناف أو إلى حمولات تخزين مؤقت لا تحتوي كائنات (مثل المصفوفات).

<a name="container"></a>
### الحاوية

<a name="containercall-and-nullable-class-defaults"></a>
#### التابع `Container::call` والقيم الافتراضية للأصناف التي تقبل null

**احتمال التأثير: منخفض**

تحترم `Container::call` الآن القيم الافتراضية للمعاملات التي نوعها صنف وتقبل null عندما لا يوجد ربط، بما يطابق سلوك الحقن عبر الدالة البانية (constructor) الذي أُدخل في Laravel 12:

```php
$container->call(function (?Carbon $date = null) {
    return $date;
});

// Laravel <= 12.x: Carbon instance
// Laravel >= 13.x: null
```

إذا كان منطق حقن استدعاء التوابع لديك يعتمد على السلوك السابق، فقد تحتاج إلى تحديثه.

<a name="contracts"></a>
### العقود

<a name="dispatcher-contract-dispatchafterresponse"></a>
#### العقد `Dispatcher`: التابع `dispatchAfterResponse`

**احتمال التأثير: منخفض جدًا**

يتضمن العقد `Illuminate\Contracts\Bus\Dispatcher` الآن التابع `dispatchAfterResponse($command, $handler = null)`.

إذا كان لديك تنفيذ مخصص للمرسِل (dispatcher)، فأضف هذا التابع إلى صنفك.

<a name="responsefactory-contract-eventstream"></a>
#### العقد `ResponseFactory`: التابع `eventStream`

**احتمال التأثير: منخفض جدًا**

يتضمن العقد `Illuminate\Contracts\Routing\ResponseFactory` الآن توقيع التابع `eventStream`.

إذا كان لديك تنفيذ مخصص لهذا العقد، فعليك إضافة هذا التابع.

<a name="mustverifyemail-contract-markemailasunverified"></a>
#### العقد `MustVerifyEmail`: التابع `markEmailAsUnverified`

**احتمال التأثير: منخفض جدًا**

يتضمن العقد `Illuminate\Contracts\Auth\MustVerifyEmail` الآن التابع `markEmailAsUnverified()`.

إذا كنت توفّر تنفيذًا مخصصًا لهذا العقد، فأضف هذا التابع ليبقى متوافقًا.

<a name="database"></a>
### قاعدة البيانات

<a name="database-upsert-mariadb-mysql"></a>
#### التابع `upsert` في قاعدة البيانات مع MySQL أو MariaDB

**احتمال التأثير: متوسط**

يتحقق Laravel الآن من أن المستدعي يوفّر قيمة غير فارغة للوسيط `uniqueBy`، ويرمي الاستثناء `InvalidArgumentException` بدلًا من توليد SQL غير صالح.

مع أن مشغّلي (drivers) قواعد البيانات MariaDB وMySQL يتجاهلان قيمة `uniqueBy` ويستخدمان دائمًا الفهارس الأساسية والفريدة للجدول لاكتشاف السجلات الموجودة، فإن التحقق يظل ساريًا. وسيُرمى الاستثناء `InvalidArgumentException` إذا كانت `uniqueBy` فارغة.

<a name="mysql-delete-queries-with-join-order-by-and-limit"></a>
#### استعلامات `DELETE` في MySQL مع `JOIN` و`ORDER BY` و`LIMIT`

**احتمال التأثير: منخفض**

صار Laravel يصرّف (compile) استعلامات `DELETE ... JOIN` كاملةً بما فيها `ORDER BY` و`LIMIT` في صياغة MySQL.

في الإصدارات السابقة، كان من الممكن تجاهل العبارتين `ORDER BY` / `LIMIT` بصمت في عمليات الحذف المرتبطة بـjoin. أما في Laravel 13 فتُضمَّن هاتان العبارتان في SQL المولَّد. ونتيجة لذلك، قد ترمي محركات قواعد البيانات التي لا تدعم هذه الصياغة (MySQL، وMariaDB قبل الإصدار 11.8.1) الآن الاستثناء `QueryException` بدلًا من تنفيذ حذف غير محدود.

<a name="eloquent"></a>
### Eloquent

<a name="model-booting-and-nested-instantiation"></a>
#### إقلاع النموذج والإنشاء المتداخل للنسخ

**احتمال التأثير: منخفض جدًا**

لم يعد مسموحًا بإنشاء نسخة جديدة من نموذج بينما هذا النموذج لا يزال في طور الإقلاع (booting)، ويُرمى الآن الاستثناء `LogicException`.

يؤثر هذا في الشيفرة التي تنشئ نسخ نماذج من داخل توابع `boot` في النموذج أو توابع `boot*` في السمات (traits):

```php
protected static function boot()
{
    parent::boot();

    // No longer allowed during booting...
    (new static())->getTable();
}
```

انقل هذا المنطق خارج دورة الإقلاع لتجنب الإقلاع المتداخل.

<a name="polymorphic-pivot-table-name-generation"></a>
#### توليد اسم الجدول الوسيط للعلاقات متعددة الأشكال

**احتمال التأثير: منخفض**

عندما تُستنتج أسماء الجداول لنماذج الجداول الوسيطة (pivot) متعددة الأشكال التي تستخدم أصناف نماذج وسيطة مخصصة، يولّد Laravel الآن أسماء بصيغة الجمع.

إذا كان تطبيقك يعتمد على الأسماء المفردة المستنتجة سابقًا لجداول morph الوسيطة ويستخدم أصنافًا وسيطة مخصصة، فعليك تعريف اسم الجدول صراحةً في نموذجك الوسيط.

<a name="collection-model-serialization-restores-eager-loaded-relations"></a>
#### تسلسل مجموعات النماذج يستعيد العلاقات المحمّلة تحميلًا مبكرًا

**احتمال التأثير: منخفض**

عندما تُسلسَل مجموعات نماذج Eloquent (collections) وتُستعاد (كما في المهام المضافة إلى قائمة الانتظار)، تُستعاد الآن العلاقات المحمّلة تحميلًا مبكرًا (eager loading) لنماذج المجموعة.

إذا كانت شيفرتك تعتمد على عدم وجود العلاقات بعد فك التسلسل، فقد تحتاج إلى تعديل هذا المنطق.

<a name="http-client"></a>
### عميل HTTP

<a name="http-client-response-throw-and-throwif-signatures"></a>
#### توقيعا `Response::throw` و`throwIf` في عميل HTTP

**احتمال التأثير: منخفض جدًا**

تصرّح توابع استجابة عميل HTTP الآن بمعاملات دوال رد النداء (callbacks) في توقيعات التوابع:

```php
public function throw($callback = null);
public function throwIf($condition, $callback = null);
```

إذا كنت تتجاوز (override) هذه التوابع في أصناف استجابة مخصصة، فتأكد من توافق توقيعات توابعك.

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

إذا كانت اختباراتك أو تأكيداتها (assertions) أو تجاوزاتك للترجمة تعتمد على النص الافتراضي السابق، فحدّثها وفقًا لذلك.

<a name="queued-notifications-and-missing-models"></a>
#### الإشعارات المضافة إلى قائمة الانتظار والنماذج المفقودة

**احتمال التأثير: منخفض جدًا**

تحترم الإشعارات المضافة إلى قائمة الانتظار الآن السمة `#[DeleteWhenMissingModels]` والخاصية `$deleteWhenMissingModels` المعرّفتين في صنف الإشعار.

في الإصدارات السابقة، كان من الممكن أن تتسبب النماذج المفقودة في فشل مهام الإشعارات المضافة إلى قائمة الانتظار في حالات كنت تتوقع فيها حذفها.

<a name="queue"></a>
### قائمة الانتظار

<a name="jobattempted-event-exception-payload"></a>
#### حمولة الاستثناء في الحدث `JobAttempted`

**احتمال التأثير: منخفض**

يتيح الحدث `Illuminate\Queue\Events\JobAttempted` الآن كائن الاستثناء (أو `null`) عبر `$exception`، بدلًا من الخاصية المنطقية السابقة `$exceptionOccurred`:

```php
// Laravel <= 12.x
$event->exceptionOccurred;

// Laravel >= 13.x
$event->exception;
```

إذا كنت تستمع إلى هذا الحدث، فحدّث شيفرة المستمع وفقًا لذلك.

<a name="queuebusy-event-property-rename"></a>
#### إعادة تسمية خاصية الحدث `QueueBusy`

**احتمال التأثير: منخفض**

أُعيدت تسمية الخاصية `$connection` في الحدث `Illuminate\Queue\Events\QueueBusy` إلى `$connectionName` للاتساق مع أحداث قائمة الانتظار الأخرى.

إذا كانت شيفرة المستمعين لديك تشير إلى `$connection`، فحدّثها لتستخدم `$connectionName`.

<a name="queue-contract-method-additions"></a>
#### توابع جديدة في العقد `Queue`

**احتمال التأثير: منخفض جدًا**

يتضمن العقد `Illuminate\Contracts\Queue\Queue` الآن توابع لفحص حجم قائمة الانتظار كانت مصرَّحًا بها سابقًا في تعليقات docblock فقط.

إذا كانت لديك مشغّلات قوائم انتظار مخصصة تنفّذ هذا العقد، فأضف إليها تنفيذات لما يلي:

<div class="content-list" markdown="1">

- `pendingSize`
- `delayedSize`
- `reservedSize`
- `creationTimeOfOldestPendingJob`

</div>

<a name="routing"></a>
### التوجيه

<a name="domain-route-registration-precedence"></a>
#### أسبقية تسجيل المسارات ذات النطاق (domain)

**احتمال التأثير: منخفض**

تُعطى المسارات التي تحدد نطاقًا (domain) صراحةً الأولوية الآن على المسارات غير المحددة لنطاق عند مطابقة المسارات.

يتيح هذا للمسارات الشاملة للنطاقات الفرعية أن تعمل بشكل متسق حتى لو سُجّلت مسارات بلا نطاق قبلها. إذا كان تطبيقك يعتمد على أسبقية التسجيل السابقة بين المسارات ذات النطاق والمسارات بلا نطاق، فراجع سلوك مطابقة المسارات.

<a name="session"></a>
### الجلسة

<a name="session-serialization-configuration"></a>
#### إعداد `serialization` للجلسة

**احتمال التأثير: منخفض**

للمساعدة في منع هجمات سلاسل الأدوات المعتمدة على فك تسلسل PHP، يضبط الهيكل الافتراضي للتطبيق الآن الخيار `serialization` للجلسة على `json` في الملف `config/session.php`.

إذا كنت ترقّي تطبيقًا موجودًا وتزامن ملفات إعداداتك مع هيكل Laravel 13، فإن تغيير هذه القيمة من `php` إلى `json` سيُبطل جميع جلسات المستخدمين النشطة.

وإذا أردت الحفاظ على الجلسات النشطة بسلاسة أثناء الترقية، فتأكد من بقاء هذه القيمة `php`. أما إذا كان تطبيقك لا يخزّن كائنات PHP في الجلسة وكنت مرتاحًا لإلزام مستخدميك بتسجيل الدخول من جديد، فنوصي بتغيير القيمة إلى `json` لتحسين الأمان.

<a name="scheduling"></a>
### الجدولة

<a name="withscheduling-registration-timing"></a>
#### توقيت التسجيل في `withScheduling`

**احتمال التأثير: منخفض جدًا**

تُؤجَّل الآن الجداول المسجّلة عبر `ApplicationBuilder::withScheduling()` إلى أن يُستخرج `Schedule` من الحاوية.

إذا كان تطبيقك يعتمد على توقيت تسجيل الجدول الفوري أثناء تهيئة التطبيق (bootstrap)، فقد تحتاج إلى تعديل هذا المنطق.

<a name="security"></a>
### الأمان

<a name="request-forgery-protection"></a>
#### الحماية من تزوير الطلبات

**احتمال التأثير: مرتفع**

أُعيدت تسمية برمجية CSRF الوسيطة (middleware) في Laravel من `VerifyCsrfToken` إلى `PreventRequestForgery`، وصارت تتضمن التحقق من مصدر الطلب باستخدام الترويسة `Sec-Fetch-Site`.

ما زال `VerifyCsrfToken` و`ValidateCsrfToken` موجودَين بوصفهما اسمين مستعارين مهملين، لكن ينبغي تحديث الإشارات المباشرة إليهما لتستخدم `PreventRequestForgery`، خصوصًا عند استثناء البرمجية الوسيطة في الاختبارات أو في تعريفات المسارات:

```php
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;

// Laravel <= 12.x
->withoutMiddleware([VerifyCsrfToken::class]);

// Laravel >= 13.x
->withoutMiddleware([PreventRequestForgery::class]);
```

وتوفّر واجهة إعداد البرمجيات الوسيطة الآن أيضًا التابع `preventRequestForgery(...)`.

<a name="support"></a>
### المكوّن Support

<a name="manager-extend-callback-binding"></a>
#### ربط دالة رد النداء في `extend` الخاصة بالمدير

**احتمال التأثير: منخفض**

تُربط الآن الدوال المغلقة (closures) الخاصة بالمشغّلات المخصصة والمسجّلة عبر توابع `extend` في المدير (manager) بنسخة المدير.

إذا كنت تعتمد سابقًا على كائن آخر مربوط (مثل نسخة مزوّد الخدمة) على أنه `$this` داخل دوال رد النداء هذه، فعليك نقل هذه القيم إلى المتغيرات الملتقَطة في الدالة المغلقة باستخدام `use (...)`.

<a name="str-factories-reset-between-tests"></a>
#### إعادة ضبط مصانع `Str` بين الاختبارات

**احتمال التأثير: منخفض**

يعيد Laravel الآن ضبط مصانع `Str` المخصصة عند إنهاء الاختبار.

إذا كانت اختباراتك تعتمد على بقاء مصانع UUID / ULID / السلاسل النصية العشوائية المخصصة بين توابع الاختبار، فعليك ضبطها في كل اختبار معني أو في خطاف الإعداد.

<a name="jsfrom-uses-unescaped-unicode-by-default"></a>
#### التابع `Js::from` يستخدم Unicode غير مهرَّب افتراضيًا

**احتمال التأثير: منخفض جدًا**

يستخدم `Illuminate\Support\Js::from` الآن `JSON_UNESCAPED_UNICODE` افتراضيًا.

إذا كانت اختباراتك أو مقارنات مخرجات الواجهة الأمامية تعتمد على متتاليات Unicode المهرَّبة (مثل `\u00e8`)، فحدّث توقعاتك.

<a name="utilities"></a>
### الأدوات المساعدة

<a name="symfony-polyfill"></a>
#### حزمة Symfony PHP 8.5 Polyfill وتعارض الدوال العامة

**احتمال التأثير: منخفض**

يُدخل Laravel 13 تبعية على `symfony/polyfill-php85`. في إصدارات PHP الأقدم من 8.5، تعرّف هذه الحزمة دوال عامة مثل `array_first()` و`array_last()` ما لم تكن معرّفة مسبقًا أثناء تهيئة التطبيق (bootstrap).

قد تتعارض هذه الدوال مع حزم الدوال المساعدة القديمة مثل `laravel/helpers` أو مع دوال مساعدة عامة مخصصة تحمل الأسماء نفسها. فمثلًا، كانت الدالة المساعدة القديمة `array_first()` تقبل دالة رد نداء لإرجاع أول عنصر مطابق، بينما لا تُرجع نسخة الـpolyfill إلا أول عنصر في المصفوفة.

لتجنب التعارض وضمان سلوك متسق عبر إصدارات PHP، ننصحك باستخدام توابع `Illuminate\Support\Arr`:

```php
use Illuminate\Support\Arr;

Arr::first($array, function ($value) {
  return /* condition */;
});
```

<a name="views"></a>
### العروض

<a name="pagination-bootstrap-view-names"></a>
#### أسماء عروض تقسيم الصفحات في Bootstrap

**احتمال التأثير: منخفض**

أصبحت أسماء عروض تقسيم الصفحات الداخلية الافتراضية الخاصة بـBootstrap 3 صريحة الآن:

```text
// Laravel <= 12.x
pagination::default
pagination::simple-default

// Laravel >= 13.x
pagination::bootstrap-3
pagination::simple-bootstrap-3
```

إذا كان تطبيقك يشير مباشرةً إلى أسماء عروض تقسيم الصفحات القديمة، فحدّث هذه الإشارات.

<a name="eloquent-global-scopes"></a>
### النطاقات العامة في Eloquent

<a name="global-scope-removal-in-nested-where-conditions"></a>
#### إزالة النطاق العام في شروط where المتداخلة

**احتمال التأثير: منخفض**

إزالة النطاقات العامة (global scopes) داخل دالة `where` مغلقة متداخلة تسري الآن على الاستعلام كله. في الإصدارات السابقة، كان Laravel يتجاهل هذه الإزالة بصمت ويظل يطبّق النطاق على الاستعلام الخارجي. يؤثر هذا في الدوال المغلقة الممرَّرة إلى `where` و`orWhere` و`whereNot` و`orWhereNot` والتي تستدعي `withoutGlobalScope` أو `withoutGlobalScopes` أو نطاقًا محليًا يزيل نطاقًا عامًا، مثل `onlyTrashed`:

```php
User::where(function ($query) {
    $query->withoutGlobalScope('active');
})->get();

// Laravel <= 12.x: the "active" scope is still applied
// Laravel >= 13.x: the "active" scope is removed from the entire query
```

ولأن النطاق لم يعد يُطبَّق على الاستعلام الخارجي، فقد تُرجع هذه الاستعلامات الآن سجلات كانت تستبعدها سابقًا. إذا كان تطبيقك يعتمد على السلوك القديم، فاحذف إزالة النطاق من الدالة المغلقة المتداخلة. وإذا كنت تقصد فعلًا إزالة النطاق، فاستدعِها على منشئ الاستعلامات الخارجي بدلًا من ذلك، مثل `User::withoutGlobalScope('active')->where(...)`.

<a name="miscellaneous"></a>
### متنوعة

ننصحك أيضًا بالاطلاع على التغييرات في [مستودع GitHub](https://github.com/laravel/laravel) الخاص بـ`laravel/laravel`. مع أن كثيرًا من هذه التغييرات ليس مطلوبًا، فقد ترغب في إبقاء هذه الملفات متزامنة مع تطبيقك. سيُغطّى بعض هذه التغييرات في دليل الترقية هذا، أما غيرها، مثل التغييرات في ملفات الإعدادات أو التعليقات، فلن يُغطّى. يمكنك بسهولة الاطلاع على التغييرات باستخدام [أداة المقارنة في GitHub](https://github.com/laravel/laravel/compare/12.x...13.x) واختيار التحديثات المهمة لك.
