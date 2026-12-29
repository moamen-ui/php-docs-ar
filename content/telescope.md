# Laravel Telescope

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [التثبيت للبيئة المحلية فقط](#local-only-installation)
    - [الإعدادات](#configuration)
    - [تقليم البيانات](#data-pruning)
    - [تفويض الوصول إلى لوحة التحكم](#dashboard-authorization)
- [ترقية Telescope](#upgrading-telescope)
- [التصفية](#filtering)
    - [الإدخالات](#filtering-entries)
    - [الدفعات](#filtering-batches)
- [الوسم](#tagging)
- [المراقبون المتاحون](#available-watchers)
    - [مراقب الدفعات](#batch-watcher)
    - [مراقب ذاكرة التخزين المؤقت](#cache-watcher)
    - [مراقب الأوامر](#command-watcher)
    - [مراقب التفريغ](#dump-watcher)
    - [مراقب الأحداث](#event-watcher)
    - [مراقب الاستثناءات](#exception-watcher)
    - [مراقب البوابات](#gate-watcher)
    - [مراقب عميل HTTP](#http-client-watcher)
    - [مراقب المهام](#job-watcher)
    - [مراقب السجلات](#log-watcher)
    - [مراقب البريد](#mail-watcher)
    - [مراقب النماذج](#model-watcher)
    - [مراقب الإشعارات](#notification-watcher)
    - [مراقب الاستعلامات](#query-watcher)
    - [مراقب Redis](#redis-watcher)
    - [مراقب الطلبات](#request-watcher)
    - [مراقب الجدولة](#schedule-watcher)
    - [مراقب العروض](#view-watcher)
- [عرض الصور الرمزية للمستخدمين](#displaying-user-avatars)

<a name="introduction"></a>
## مقدمة

يُعدّ [Laravel Telescope](https://github.com/laravel/telescope) رفيقًا رائعًا لبيئة تطوير Laravel المحلية لديك. يوفّر Telescope رؤية واضحة للطلبات الواردة إلى تطبيقك، والاستثناءات، وإدخالات السجل، واستعلامات قاعدة البيانات، والمهام الموضوعة في قائمة الانتظار، والبريد، والإشعارات، وعمليات ذاكرة التخزين المؤقت، والمهام المجدولة، وعمليات تفريغ المتغيرات، وغير ذلك.

<img src="https://laravel.com/img/docs/telescope-example.png">

<a name="installation"></a>
## التثبيت

يمكنك استخدام مدير الحزم Composer لتثبيت Telescope في مشروع Laravel الخاص بك:

```shell
composer require laravel/telescope
```

بعد تثبيت Telescope، انشر أصوله وتهجيراته (migrations) باستخدام أمر Artisan `telescope:install`. وبعد تثبيت Telescope، ينبغي لك أيضًا تشغيل الأمر `migrate` لإنشاء الجداول اللازمة لتخزين بيانات Telescope:

```shell
php artisan telescope:install

php artisan migrate
```

أخيرًا، يمكنك الوصول إلى لوحة تحكم Telescope عبر المسار `/telescope`.

<a name="local-only-installation"></a>
### التثبيت للبيئة المحلية فقط

إذا كنت تنوي استخدام Telescope للمساعدة في التطوير المحلي فقط، فيمكنك تثبيته باستخدام الراية (flag) `--dev`:

```shell
composer require laravel/telescope --dev

php artisan telescope:install

php artisan migrate
```

بعد تشغيل `telescope:install`، ينبغي أن تزيل تسجيل مزوّد الخدمة (service provider) `TelescopeServiceProvider` من ملف الإعدادات `bootstrap/providers.php` في تطبيقك. وبدلًا من ذلك، سجّل مزوّدي خدمات Telescope يدويًا في التابع `register` ضمن الصنف `App\Providers\AppServiceProvider`. وسنتأكد من أن البيئة الحالية هي `local` قبل تسجيل المزوّدين:

```php
/**
 * Register any application services.
 */
public function register(): void
{
    if ($this->app->environment('local') && class_exists(\Laravel\Telescope\TelescopeServiceProvider::class)) {
        $this->app->register(\Laravel\Telescope\TelescopeServiceProvider::class);
        $this->app->register(TelescopeServiceProvider::class);
    }
}
```

وأخيرًا، ينبغي أيضًا منع [الاكتشاف التلقائي](/docs/{{version}}/packages#package-discovery) لحزمة Telescope بإضافة ما يلي إلى ملف `composer.json`:

```json
"extra": {
    "laravel": {
        "dont-discover": [
            "laravel/telescope"
        ]
    }
},
```

<a name="configuration"></a>
### الإعدادات

بعد نشر أصول Telescope، سيكون ملف الإعدادات الرئيسي موجودًا في `config/telescope.php`. يتيح لك هذا الملف ضبط [خيارات المراقبين](#available-watchers). ويتضمن كل خيار وصفًا لغرضه، فاحرص على استكشاف هذا الملف بعناية.

وإذا رغبت في ذلك، يمكنك تعطيل جمع البيانات في Telescope بالكامل باستخدام خيار الإعدادات `enabled`:

```php
'enabled' => env('TELESCOPE_ENABLED', true),
```

<a name="content-security-policy-csp-nonce"></a>
#### قيمة nonce لسياسة أمان المحتوى (CSP)

إذا أردت استخدام [سمة nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/nonce) على وسوم script وstyle المستخدمة في عروض Telescope ضمن [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) لديك، فيمكنك استخدام التابع `Telescope::cspNonce` لتحديد قيمة nonce المراد استخدامها. وينبغي عادةً استدعاء هذا التابع داخل برمجية وسيطة (middleware) حتى تُسند قيمة nonce جديدة لكل طلب:

```php
use Closure;
use Illuminate\Http\Request;
use Laravel\Telescope\Telescope;
use Symfony\Component\HttpFoundation\Response;

public function handle(Request $request, Closure $next): Response
{
    Telescope::cspNonce('csp-nonce');

    return $next($request);
}
```

يمكنك إضافة هذه البرمجية الوسيطة إلى الخيار `middleware` في ملف الإعدادات `config/telescope.php` الخاص بتطبيقك:

```php
'middleware' => [
    'web',
    App\Http\Middleware\AddTelescopeCspNonce::class,
    Authorize::class,
],
```

<a name="data-pruning"></a>
### تقليم البيانات

من دون التقليم (pruning)، قد يتراكم في جدول `telescope_entries` عدد كبير من السجلات بسرعة كبيرة. وللتخفيف من ذلك، ينبغي أن [تجدول](/docs/{{version}}/scheduling) تشغيل أمر Artisan `telescope:prune` يوميًا:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('telescope:prune')->daily();
```

افتراضيًا، تُقلَّم جميع الإدخالات الأقدم من 24 ساعة. ويمكنك استخدام الخيار `hours` عند استدعاء الأمر لتحديد مدة الاحتفاظ ببيانات Telescope. فمثلًا، سيحذف الأمر التالي جميع السجلات التي أُنشئت قبل أكثر من 48 ساعة:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('telescope:prune --hours=48')->daily();
```

<a name="dashboard-authorization"></a>
### تفويض الوصول إلى لوحة التحكم

يمكن الوصول إلى لوحة تحكم Telescope عبر المسار `/telescope`. افتراضيًا، لن تتمكن من الوصول إلى هذه اللوحة إلا في بيئة `local`. وفي الملف `app/Providers/TelescopeServiceProvider.php` يوجد تعريف [لبوابة تفويض](/docs/{{version}}/authorization#gates) (gate). وتتحكم هذه البوابة في الوصول إلى Telescope في البيئات **غير المحلية**. ولك مطلق الحرية في تعديل هذه البوابة حسب الحاجة لتقييد الوصول إلى تثبيت Telescope لديك:

```php
use App\Models\User;

/**
 * Register the Telescope gate.
 *
 * This gate determines who can access Telescope in non-local environments.
 */
protected function gate(): void
{
    Gate::define('viewTelescope', function (User $user) {
        return in_array($user->email, [
            'taylor@laravel.com',
        ]);
    });
}
```

> [!WARNING]
> تأكد من تغيير متغير البيئة `APP_ENV` إلى `production` في بيئة الإنتاج لديك. وإلا فسيكون تثبيت Telescope متاحًا للعموم.

<a name="upgrading-telescope"></a>
## ترقية Telescope

عند الترقية إلى إصدار رئيسي جديد من Telescope، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/telescope/blob/master/UPGRADE.md) بعناية.

وإضافةً إلى ذلك، ينبغي عند الترقية إلى أي إصدار جديد من Telescope أن تعيد نشر أصوله:

```shell
php artisan telescope:publish
```

وللإبقاء على الأصول محدّثة وتجنب المشكلات في التحديثات المستقبلية، يمكنك إضافة الأمر `vendor:publish --tag=laravel-assets` إلى سكربتات `post-update-cmd` في ملف `composer.json` الخاص بتطبيقك:

```json
{
    "scripts": {
        "post-update-cmd": [
            "@php artisan vendor:publish --tag=laravel-assets --ansi --force"
        ]
    }
}
```

<a name="filtering"></a>
## التصفية

<a name="filtering-entries"></a>
### الإدخالات

يمكنك تصفية البيانات التي يسجّلها Telescope عبر الدالة المغلقة (closure) `filter` المعرّفة في الصنف `App\Providers\TelescopeServiceProvider`. افتراضيًا، تسجّل هذه الدالة المغلقة جميع البيانات في بيئة `local`، وتسجّل في كل البيئات الأخرى الاستثناءات والمهام الفاشلة والمهام المجدولة والبيانات التي لها وسوم مراقَبة:

```php
use Laravel\Telescope\IncomingEntry;
use Laravel\Telescope\Telescope;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->hideSensitiveRequestDetails();

    Telescope::filter(function (IncomingEntry $entry) {
        if ($this->app->environment('local')) {
            return true;
        }

        return $entry->isReportableException() ||
            $entry->isFailedJob() ||
            $entry->isScheduledTask() ||
            $entry->isSlowQuery() ||
            $entry->hasMonitoredTag();
    });
}
```

<a name="filtering-batches"></a>
### الدفعات

بينما تصفّي الدالة المغلقة `filter` البيانات لكل إدخال على حدة، يمكنك استخدام التابع `filterBatch` لتسجيل دالة مغلقة تصفّي جميع البيانات الخاصة بطلب معيّن أو أمر سطر أوامر معيّن. وإذا أرجعت الدالة المغلقة `true`، فسيسجّل Telescope جميع الإدخالات:

```php
use Illuminate\Support\Collection;
use Laravel\Telescope\IncomingEntry;
use Laravel\Telescope\Telescope;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->hideSensitiveRequestDetails();

    Telescope::filterBatch(function (Collection $entries) {
        if ($this->app->environment('local')) {
            return true;
        }

        return $entries->contains(function (IncomingEntry $entry) {
            return $entry->isReportableException() ||
                $entry->isFailedJob() ||
                $entry->isScheduledTask() ||
                $entry->isSlowQuery() ||
                $entry->hasMonitoredTag();
            });
    });
}
```

<a name="tagging"></a>
## الوسم

يتيح لك Telescope البحث في الإدخالات حسب «الوسم». وغالبًا ما تكون الوسوم أسماء أصناف نماذج Eloquent أو معرّفات المستخدمين المصادَق عليهم، وهي وسوم يضيفها Telescope إلى الإدخالات تلقائيًا. وفي بعض الأحيان قد ترغب في إرفاق وسومك المخصصة بالإدخالات. ولتحقيق ذلك، يمكنك استخدام التابع `Telescope::tag`. يقبل التابع `tag` دالة مغلقة يجب أن تُرجع مصفوفة من الوسوم. وتُدمج الوسوم التي ترجعها الدالة المغلقة مع أي وسوم كان Telescope سيرفقها بالإدخال تلقائيًا. وينبغي عادةً أن تستدعي التابع `tag` داخل التابع `register` في الصنف `App\Providers\TelescopeServiceProvider`:

```php
use Laravel\Telescope\EntryType;
use Laravel\Telescope\IncomingEntry;
use Laravel\Telescope\Telescope;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->hideSensitiveRequestDetails();

    Telescope::tag(function (IncomingEntry $entry) {
        return $entry->type === EntryType::REQUEST
            ? ['status:'.$entry->content['response_status']]
            : [];
    });
}
```

<a name="available-watchers"></a>
## المراقبون المتاحون

يجمع «مراقبو» (watchers) Telescope بيانات التطبيق عند تنفيذ طلب أو أمر سطر أوامر. ويمكنك تخصيص قائمة المراقبين الذين تريد تفعيلهم في ملف الإعدادات `config/telescope.php`:

```php
'watchers' => [
    Watchers\CacheWatcher::class => true,
    Watchers\CommandWatcher::class => true,
    // ...
],
```

يتيح لك بعض المراقبين أيضًا تحديد خيارات تخصيص إضافية:

```php
'watchers' => [
    Watchers\QueryWatcher::class => [
        'enabled' => env('TELESCOPE_QUERY_WATCHER', true),
        'slow' => 100,
    ],
    // ...
],
```

<a name="batch-watcher"></a>
### مراقب الدفعات

يسجّل مراقب الدفعات معلومات عن [دفعات المهام](/docs/{{version}}/queues#job-batching) الموضوعة في قائمة الانتظار، بما في ذلك معلومات المهام والاتصال.

<a name="cache-watcher"></a>
### مراقب ذاكرة التخزين المؤقت

يسجّل مراقب ذاكرة التخزين المؤقت البيانات عند العثور على مفتاح في ذاكرة التخزين المؤقت، أو عدم العثور عليه، أو تحديثه، أو حذفه.

<a name="command-watcher"></a>
### مراقب الأوامر

يسجّل مراقب الأوامر الوسائط والخيارات ورمز الخروج والمخرجات كلما نُفّذ أمر Artisan. وإذا أردت ألا يسجّل المراقب أوامر معيّنة، فيمكنك تحديد الأمر في الخيار `ignore` ضمن ملف `config/telescope.php`:

```php
'watchers' => [
    Watchers\CommandWatcher::class => [
        'enabled' => env('TELESCOPE_COMMAND_WATCHER', true),
        'ignore' => ['key:generate'],
    ],
    // ...
],
```

<a name="dump-watcher"></a>
### مراقب التفريغ

يسجّل مراقب التفريغ عمليات تفريغ المتغيرات ويعرضها في Telescope. وعند استخدام Laravel، يمكن تفريغ المتغيرات باستخدام الدالة العامة `dump`. ويجب أن يكون تبويب مراقب التفريغ مفتوحًا في المتصفح حتى يُسجَّل التفريغ، وإلا فسيتجاهل المراقب عمليات التفريغ.

<a name="event-watcher"></a>
### مراقب الأحداث

يسجّل مراقب الأحداث الحمولة (payload) والمستمعين وبيانات البث لأي [أحداث](/docs/{{version}}/events) يطلقها تطبيقك. ويتجاهل مراقب الأحداث الأحداث الداخلية لإطار عمل Laravel.

<a name="exception-watcher"></a>
### مراقب الاستثناءات

يسجّل مراقب الاستثناءات البيانات وتتبّع المكدّس لأي استثناءات قابلة للإبلاغ يرميها تطبيقك.

<a name="gate-watcher"></a>
### مراقب البوابات

يسجّل مراقب البوابات بيانات عمليات التحقق من [البوابات والسياسات](/docs/{{version}}/authorization) في تطبيقك ونتائجها. وإذا أردت ألا يسجّل المراقب قدرات (abilities) معيّنة، فيمكنك تحديدها في الخيار `ignore_abilities` ضمن ملف `config/telescope.php`:

```php
'watchers' => [
    Watchers\GateWatcher::class => [
        'enabled' => env('TELESCOPE_GATE_WATCHER', true),
        'ignore_abilities' => ['viewNova'],
    ],
    // ...
],
```

<a name="http-client-watcher"></a>
### مراقب عميل HTTP

يسجّل مراقب عميل HTTP [طلبات عميل HTTP](/docs/{{version}}/http-client) الصادرة التي يرسلها تطبيقك.

<a name="job-watcher"></a>
### مراقب المهام

يسجّل مراقب المهام بيانات أي [مهام](/docs/{{version}}/queues) يرسلها تطبيقك وحالتها.

<a name="log-watcher"></a>
### مراقب السجلات

يسجّل مراقب السجلات [بيانات السجل](/docs/{{version}}/logging) لأي سجلات يكتبها تطبيقك.

افتراضيًا، لن يسجّل Telescope إلا السجلات من المستوى `error` وما فوقه. ومع ذلك، يمكنك تعديل الخيار `level` في ملف الإعدادات `config/telescope.php` الخاص بتطبيقك لتغيير هذا السلوك:

```php
'watchers' => [
    Watchers\LogWatcher::class => [
        'enabled' => env('TELESCOPE_LOG_WATCHER', true),
        'level' => 'debug',
    ],

    // ...
],
```

<a name="mail-watcher"></a>
### مراقب البريد

يتيح لك مراقب البريد عرض معاينة داخل المتصفح [للرسائل الإلكترونية](/docs/{{version}}/mail) التي يرسلها تطبيقك مع بياناتها المرتبطة. ويمكنك أيضًا تنزيل الرسالة الإلكترونية بصيغة ملف `.eml`.

<a name="model-watcher"></a>
### مراقب النماذج

يسجّل مراقب النماذج التغييرات التي تطرأ على النماذج كلما أُطلق [حدث نموذج](/docs/{{version}}/eloquent#events) في Eloquent. ويمكنك تحديد أحداث النماذج التي ينبغي تسجيلها عبر الخيار `events` الخاص بالمراقب:

```php
'watchers' => [
    Watchers\ModelWatcher::class => [
        'enabled' => env('TELESCOPE_MODEL_WATCHER', true),
        'events' => ['eloquent.created*', 'eloquent.updated*'],
    ],
    // ...
],
```

وإذا أردت تسجيل عدد النماذج التي جرى ملؤها (hydrated) خلال طلب معيّن، ففعّل الخيار `hydrations`:

```php
'watchers' => [
    Watchers\ModelWatcher::class => [
        'enabled' => env('TELESCOPE_MODEL_WATCHER', true),
        'events' => ['eloquent.created*', 'eloquent.updated*'],
        'hydrations' => true,
    ],
    // ...
],
```

<a name="notification-watcher"></a>
### مراقب الإشعارات

يسجّل مراقب الإشعارات جميع [الإشعارات](/docs/{{version}}/notifications) التي يرسلها تطبيقك. وإذا كان الإشعار يؤدي إلى إرسال بريد إلكتروني وكان مراقب البريد مفعّلًا، فستكون الرسالة متاحة أيضًا للمعاينة في شاشة مراقب البريد.

<a name="query-watcher"></a>
### مراقب الاستعلامات

يسجّل مراقب الاستعلامات استعلام SQL الخام والقيم المربوطة (bindings) ووقت التنفيذ لجميع الاستعلامات التي ينفّذها تطبيقك. كما يضع المراقب الوسم `slow` على أي استعلام يستغرق أكثر من 100 ميلي ثانية. ويمكنك تخصيص حد الاستعلام البطيء باستخدام الخيار `slow` الخاص بالمراقب:

```php
'watchers' => [
    Watchers\QueryWatcher::class => [
        'enabled' => env('TELESCOPE_QUERY_WATCHER', true),
        'slow' => 50,
    ],
    // ...
],
```

<a name="redis-watcher"></a>
### مراقب Redis

يسجّل مراقب Redis جميع أوامر [Redis](/docs/{{version}}/redis) التي ينفّذها تطبيقك. وإذا كنت تستخدم Redis للتخزين المؤقت، فسيسجّل مراقب Redis أوامر التخزين المؤقت أيضًا.

<a name="request-watcher"></a>
### مراقب الطلبات

يسجّل مراقب الطلبات الطلب والترويسات والجلسة وبيانات الاستجابة المرتبطة بأي طلبات يعالجها التطبيق. ويمكنك وضع حد لحجم بيانات الاستجابة المسجّلة عبر الخيار `size_limit` (بالكيلوبايت):

```php
'watchers' => [
    Watchers\RequestWatcher::class => [
        'enabled' => env('TELESCOPE_REQUEST_WATCHER', true),
        'size_limit' => env('TELESCOPE_RESPONSE_SIZE_LIMIT', 64),
    ],
    // ...
],
```

<a name="schedule-watcher"></a>
### مراقب الجدولة

يسجّل مراقب الجدولة الأمر والمخرجات لأي [مهام مجدولة](/docs/{{version}}/scheduling) يشغّلها تطبيقك.

<a name="view-watcher"></a>
### مراقب العروض

يسجّل مراقب العروض اسم [العرض](/docs/{{version}}/views) ومساره وبياناته و«المركّبات» (composers) المستخدمة عند تصيير العروض.

<a name="displaying-user-avatars"></a>
## عرض الصور الرمزية للمستخدمين

تعرض لوحة تحكم Telescope الصورة الرمزية للمستخدم الذي كان مصادَقًا عليه عند حفظ إدخال معيّن. افتراضيًا، يجلب Telescope الصور الرمزية باستخدام خدمة الويب Gravatar. ومع ذلك، يمكنك تخصيص رابط URL للصورة الرمزية بتسجيل دالة رد نداء (callback) في الصنف `App\Providers\TelescopeServiceProvider`. ستستقبل دالة رد النداء معرّف المستخدم وبريده الإلكتروني، وينبغي أن تُرجع رابط URL لصورته الرمزية:

```php
use App\Models\User;
use Laravel\Telescope\Telescope;

/**
 * Register any application services.
 */
public function register(): void
{
    // ...

    Telescope::avatar(function (?string $id, ?string $email) {
        return ! is_null($id)
            ? '/avatars/'.User::find($id)->avatar_path
            : '/generic-avatar.jpg';
    });
}
```
