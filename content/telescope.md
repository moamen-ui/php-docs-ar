# Laravel Telescope

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [التثبيت للبيئة المحلية فقط](#local-only-installation)
    - [الإعدادات](#configuration)
    - [الـ pruning للبيانات](#data-pruning)
    - [تفويض الوصول إلى لوحة التحكم](#dashboard-authorization)
- [ترقية Telescope](#upgrading-telescope)
- [التصفية](#filtering)
    - [الإدخالات](#filtering-entries)
    - [الـ batches](#filtering-batches)
- [الوسم](#tagging)
- [المراقبون المتاحون](#available-watchers)
    - [مراقب الـ batches](#batch-watcher)
    - [مراقب الـ cache](#cache-watcher)
    - [مراقب الأوامر](#command-watcher)
    - [مراقب التفريغ](#dump-watcher)
    - [مراقب الأحداث](#event-watcher)
    - [مراقب الاستثناءات](#exception-watcher)
    - [مراقب الـ gates](#gate-watcher)
    - [مراقب عميل HTTP](#http-client-watcher)
    - [مراقب الـ jobs](#job-watcher)
    - [مراقب السجلات](#log-watcher)
    - [مراقب البريد](#mail-watcher)
    - [مراقب الـ models](#model-watcher)
    - [مراقب الإشعارات](#notification-watcher)
    - [مراقب الـ queries](#query-watcher)
    - [مراقب Redis](#redis-watcher)
    - [مراقب الطلبات](#request-watcher)
    - [مراقب الجدولة](#schedule-watcher)
    - [مراقب الـ views](#view-watcher)
- [عرض الصور الرمزية للمستخدمين](#displaying-user-avatars)

<a name="introduction"></a>
## مقدمة

يُعدّ [Laravel Telescope](https://github.com/laravel/telescope) رفيقًا رائعًا لبيئة تطوير Laravel المحلية لديك. يوفّر Telescope رؤية واضحة للطلبات (request) الواردة إلى تطبيقك، والاستثناءات (exception)، وإدخالات السجل، والـ queries الخاصة بقاعدة البيانات، والـ jobs الموضوعة في الـ queue، والبريد، والإشعارات، وعمليات الـ cache، والمهام المجدولة، وعمليات تفريغ المتغيرات (variable)، وغير ذلك.

<img src="https://laravel.com/img/docs/telescope-example.png">

<a name="installation"></a>
## التثبيت

يمكنك استخدام مدير الـ packages Composer لتثبيت Telescope في مشروع Laravel الخاص بك:

```shell
composer require laravel/telescope
```

بعد تثبيت Telescope، انشر أصوله والـ migrations الخاصة به باستخدام أمر Artisan `telescope:install`. وبعد تثبيت Telescope، ينبغي لك أيضًا تشغيل الأمر `migrate` لإنشاء الجداول اللازمة لتخزين بيانات Telescope:

```shell
php artisan telescope:install

php artisan migrate
```

أخيرًا، يمكنك الوصول إلى لوحة تحكم Telescope عبر الـ route `/telescope`.

<a name="local-only-installation"></a>
### التثبيت للبيئة المحلية فقط

إذا كنت تنوي استخدام Telescope للمساعدة في التطوير المحلي فقط، فيمكنك تثبيته باستخدام خيار سطر الأوامر (flag) `--dev`:

```shell
composer require laravel/telescope --dev

php artisan telescope:install

php artisan migrate
```

بعد تشغيل `telescope:install`، ينبغي أن تزيل تسجيل الـ service provider `TelescopeServiceProvider` من ملف الإعدادات `bootstrap/providers.php` في تطبيقك. وبدلًا من ذلك، سجّل الـ service providers الخاصة بـ Telescope يدويًا في الدالة `register` ضمن الصنف `App\Providers\AppServiceProvider`. وسنتأكد من أن البيئة الحالية هي `local` قبل تسجيل الـ service providers:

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

وأخيرًا، ينبغي أيضًا منع [الاكتشاف التلقائي](/docs/{{version}}/packages#package-discovery) للـ package الخاص بـ Telescope بإضافة ما يلي إلى ملف `composer.json`:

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

بعد نشر أصول Telescope، سيكون ملف الإعدادات الرئيسي موجودًا في `config/telescope.php`. يتيح لك هذا الملف ضبط [خيارات المراقبين (watcher)](#available-watchers). ويتضمن كل خيار وصفًا لغرضه، فاحرص على استكشاف هذا الملف بعناية.

وإذا رغبت في ذلك، يمكنك تعطيل جمع البيانات في Telescope بالكامل باستخدام خيار الإعدادات `enabled`:

```php
'enabled' => env('TELESCOPE_ENABLED', true),
```

<a name="content-security-policy-csp-nonce"></a>
#### قيمة nonce لسياسة أمان المحتوى CSP

إذا أردت استخدام [سمة (attribute) nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/nonce) على وسوم script وstyle المستخدمة في الـ views الخاصة بـ Telescope ضمن [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) لديك، فيمكنك استخدام الدالة `Telescope::cspNonce` لتحديد قيمة nonce المراد استخدامها. وينبغي عادةً استدعاء هذه الدالة داخل الـ middleware حتى تُسند قيمة nonce جديدة لكل طلب (request):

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

يمكنك إضافة هذا الـ middleware إلى الخيار `middleware` في ملف الإعدادات `config/telescope.php` الخاص بتطبيقك:

```php
'middleware' => [
    'web',
    App\Http\Middleware\AddTelescopeCspNonce::class,
    Authorize::class,
],
```

<a name="data-pruning"></a>
### الـ pruning للبيانات

من دون الـ pruning، قد يتراكم في جدول `telescope_entries` عدد كبير من السجلات بسرعة كبيرة. وللتخفيف من ذلك، ينبغي أن [تجدول](/docs/{{version}}/scheduling) تشغيل أمر Artisan `telescope:prune` يوميًا:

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

يمكن الوصول إلى لوحة تحكم Telescope عبر الـ route `/telescope`. افتراضيًا، لن تتمكن من الوصول إلى هذه اللوحة إلا في بيئة `local`. وفي الملف `app/Providers/TelescopeServiceProvider.php` يوجد تعريف [لـ gate التفويض (authorization)](/docs/{{version}}/authorization#gates). ويتحكم هذا الـ gate في الوصول إلى Telescope في البيئات **غير المحلية**. ولك مطلق الحرية في تعديل هذا الـ gate حسب الحاجة لتقييد الوصول إلى تثبيت Telescope لديك:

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

يمكنك تصفية البيانات التي يسجّلها Telescope عبر الـ closure `filter` المعرّف في الصنف `App\Providers\TelescopeServiceProvider`. افتراضيًا، يسجّل هذا الـ closure جميع البيانات في بيئة `local`، ويسجّل في كل البيئات الأخرى الاستثناءات (exception) والـ failed jobs والمهام المجدولة والبيانات التي لها وسوم مراقَبة:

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
### الـ batches

بينما يصفّي الـ closure `filter` البيانات لكل إدخال على حدة، يمكنك استخدام الدالة `filterBatch` لتسجيل closure يصفّي جميع البيانات الخاصة بطلب (request) معيّن أو أمر console معيّن. وإذا أرجع الـ closure `true`، فسيسجّل Telescope جميع الإدخالات:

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

يتيح لك Telescope البحث في الإدخالات حسب «الوسم». وغالبًا ما تكون الوسوم أسماء أصناف (class) الـ Eloquent models أو معرّفات المستخدمين المصادَق عليهم، وهي وسوم يضيفها Telescope إلى الإدخالات تلقائيًا. وفي بعض الأحيان قد ترغب في إرفاق وسومك المخصصة بالإدخالات. ولتحقيق ذلك، يمكنك استخدام الدالة `Telescope::tag`. تقبل الدالة `tag` closure يجب أن يُرجع مصفوفة (array) من الوسوم. وتُدمج الوسوم التي يرجعها الـ closure مع أي وسوم كان Telescope سيرفقها بالإدخال تلقائيًا. وينبغي عادةً أن تستدعي الدالة `tag` داخل الدالة `register` في الصنف `App\Providers\TelescopeServiceProvider`:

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

يجمع «مراقبو» (watcher) Telescope بيانات التطبيق عند تنفيذ طلب (request) أو أمر من أوامر الـ console. ويمكنك تخصيص قائمة المراقبين الذين تريد تفعيلهم في ملف الإعدادات `config/telescope.php`:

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
### مراقب الـ batches

يسجّل مراقب (watcher) الـ batches معلومات عن [الـ batches](/docs/{{version}}/queues#job-batching) الموضوعة في الـ queue، بما في ذلك معلومات الـ jobs والاتصال.

<a name="cache-watcher"></a>
### مراقب الـ cache

يسجّل مراقب (watcher) الـ cache البيانات عند العثور على مفتاح في الـ cache، أو عدم العثور عليه، أو تحديثه، أو حذفه.

<a name="command-watcher"></a>
### مراقب الأوامر

يسجّل مراقب (watcher) الأوامر الوسائط (argument) والخيارات ورمز الخروج والمخرجات كلما نُفّذ أمر Artisan. وإذا أردت ألا يسجّل المراقب أوامر معيّنة، فيمكنك تحديد الأمر في الخيار `ignore` ضمن ملف `config/telescope.php`:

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

يسجّل مراقب (watcher) التفريغ عمليات تفريغ المتغيرات (variable) ويعرضها في Telescope. وعند استخدام Laravel، يمكن تفريغ المتغيرات باستخدام الدالة (function) العامة `dump`. ويجب أن يكون تبويب مراقب التفريغ مفتوحًا في المتصفح حتى يُسجَّل التفريغ، وإلا فسيتجاهل المراقب عمليات التفريغ.

<a name="event-watcher"></a>
### مراقب الأحداث

يسجّل مراقب (watcher) الأحداث (event) الـ payload والـ listeners وبيانات الـ broadcast لأي [أحداث](/docs/{{version}}/events) يعمل تطبيقك dispatch لها. ويتجاهل مراقب الأحداث الأحداث الداخلية لإطار العمل (framework) Laravel.

<a name="exception-watcher"></a>
### مراقب الاستثناءات

يسجّل مراقب (watcher) الاستثناءات (exception) البيانات والـ stack trace لأي استثناءات قابلة للإبلاغ يرميها تطبيقك.

<a name="gate-watcher"></a>
### مراقب الـ gates

يسجّل مراقب (watcher) الـ gates بيانات عمليات التحقق من [الـ gates والـ policies](/docs/{{version}}/authorization) في تطبيقك ونتائجها. وإذا أردت ألا يسجّل المراقب بعض الـ abilities، فيمكنك تحديدها في الخيار `ignore_abilities` ضمن ملف `config/telescope.php`:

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

يسجّل مراقب (watcher) عميل (client) HTTP [طلبات (request) عميل HTTP](/docs/{{version}}/http-client) الصادرة التي يرسلها تطبيقك.

<a name="job-watcher"></a>
### مراقب الـ jobs

يسجّل مراقب (watcher) الـ jobs بيانات أي [jobs](/docs/{{version}}/queues) يعمل تطبيقك dispatch لها وحالتها.

<a name="log-watcher"></a>
### مراقب السجلات

يسجّل مراقب (watcher) السجلات [بيانات السجل](/docs/{{version}}/logging) لأي سجلات يكتبها تطبيقك.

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

يتيح لك مراقب (watcher) البريد عرض معاينة داخل المتصفح [للرسائل الإلكترونية](/docs/{{version}}/mail) التي يرسلها تطبيقك مع بياناتها المرتبطة. ويمكنك أيضًا تنزيل الرسالة الإلكترونية بصيغة ملف `.eml`.

<a name="model-watcher"></a>
### مراقب الـ models

يسجّل مراقب (watcher) الـ models التغييرات التي تطرأ على الـ models كلما جرى dispatch لـ [حدث (event) الـ model](/docs/{{version}}/eloquent#events) في Eloquent. ويمكنك تحديد أحداث الـ models التي ينبغي تسجيلها عبر الخيار `events` الخاص بالمراقب:

```php
'watchers' => [
    Watchers\ModelWatcher::class => [
        'enabled' => env('TELESCOPE_MODEL_WATCHER', true),
        'events' => ['eloquent.created*', 'eloquent.updated*'],
    ],
    // ...
],
```

وإذا أردت تسجيل عدد الـ models التي جرى عمل hydrate لها خلال طلب (request) معيّن، ففعّل الخيار `hydrations`:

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

يسجّل مراقب (watcher) الإشعارات جميع [الإشعارات](/docs/{{version}}/notifications) التي يرسلها تطبيقك. وإذا كان الإشعار يؤدي إلى إرسال بريد إلكتروني وكان مراقب البريد مفعّلًا، فستكون الرسالة متاحة أيضًا للمعاينة في شاشة مراقب البريد.

<a name="query-watcher"></a>
### مراقب الـ queries

يسجّل مراقب (watcher) الـ queries نص SQL الخام والـ bindings ووقت التنفيذ لجميع الـ queries التي ينفّذها تطبيقك. كما يضع المراقب الوسم `slow` على أي query يستغرق أكثر من 100 ميلي ثانية. ويمكنك تخصيص حد الـ query البطيء باستخدام الخيار `slow` الخاص بالمراقب:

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

يسجّل مراقب (watcher) Redis جميع أوامر [Redis](/docs/{{version}}/redis) التي ينفّذها تطبيقك. وإذا كنت تستخدم Redis للتخزين في الـ cache، فسيسجّل مراقب Redis أوامر الـ cache أيضًا.

<a name="request-watcher"></a>
### مراقب الطلبات

يسجّل مراقب (watcher) الطلبات الطلب (request) والـ headers والـ session وبيانات الاستجابة (response) المرتبطة بأي طلبات يعالجها التطبيق. ويمكنك وضع حد لحجم بيانات الاستجابة المسجّلة عبر الخيار `size_limit` (بالكيلوبايت):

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

يسجّل مراقب (watcher) الجدولة الأمر والمخرجات لأي [مهام مجدولة](/docs/{{version}}/scheduling) يشغّلها تطبيقك.

<a name="view-watcher"></a>
### مراقب الـ views

يسجّل مراقب (watcher) الـ views اسم [الـ view](/docs/{{version}}/views) ومساره وبياناته و«المركّبات» (composers) المستخدمة عند عمل render للـ views.

<a name="displaying-user-avatars"></a>
## عرض الصور الرمزية للمستخدمين

تعرض لوحة تحكم Telescope الصورة الرمزية للمستخدم الذي كان مصادَقًا عليه عند حفظ إدخال معيّن. افتراضيًا، يجلب Telescope الصور الرمزية باستخدام خدمة الويب Gravatar. ومع ذلك، يمكنك تخصيص الـ URL الخاص بالصورة الرمزية بتسجيل callback في الصنف `App\Providers\TelescopeServiceProvider`. سيستقبل الـ callback معرّف المستخدم وبريده الإلكتروني، وينبغي أن يُرجع الـ URL الخاص بالصورة الرمزية للمستخدم:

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
