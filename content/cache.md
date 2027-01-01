# الـ cache

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [المتطلبات المسبقة للـ drivers](#driver-prerequisites)
- [استخدام الـ cache](#cache-usage)
    - [الحصول على نسخة من الـ cache](#obtaining-a-cache-instance)
    - [جلب العناصر من الـ cache](#retrieving-items-from-the-cache)
    - [حفظ العناصر في الـ cache](#storing-items-in-the-cache)
    - [تمديد عمر العنصر](#extending-item-lifetime)
    - [إزالة العناصر من الـ cache](#removing-items-from-the-cache)
    - [الـ cache memoization](#cache-memoization)
    - [الـ cache helper](#the-cache-helper)
- [الـ cache tags](#cache-tags)
    - [تخزين عناصر الـ cache الموسومة](#storing-tagged-cache-items)
    - [الوصول إلى عناصر الـ cache الموسومة](#accessing-tagged-cache-items)
    - [إزالة عناصر الـ cache الموسومة](#removing-tagged-cache-items)
- [الـ atomic locks](#atomic-locks)
    - [إدارة الأقفال](#managing-locks)
    - [إدارة الأقفال عبر العمليات](#managing-locks-across-processes)
    - [تجديد الأقفال](#refreshing-locks)
    - [تحديد التزامن](#concurrency-limiting)
- [التبديل عند الفشل في الـ cache](#cache-failover)
- [إضافة cache drivers مخصصة](#adding-custom-cache-drivers)
    - [كتابة الـ driver](#writing-the-driver)
    - [تسجيل الـ driver](#registering-the-driver)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

قد تستهلك بعض مهام جلب البيانات أو معالجتها في تطبيقك موارد المعالج بكثافة أو تستغرق عدة ثوانٍ حتى تكتمل. وفي هذه الحالة، من الشائع تخزين البيانات المجلوبة في الـ cache لفترة، لتُجلب بسرعة في الطلبات (request) اللاحقة على البيانات نفسها. وعادةً ما تُخزَّن البيانات المحفوظة في الـ cache في مخزن بيانات سريع جدًا مثل [Memcached](https://memcached.org) أو [Redis](https://redis.io).

ولحسن الحظ، يوفّر Laravel الـ API موحّدًا ومعبّرًا لمختلف الـ cache backends، مما يتيح لك الاستفادة من سرعة جلب البيانات الفائقة فيها وتسريع تطبيق الويب الخاص بك.

<a name="configuration"></a>
## الإعدادات

يقع ملف إعدادات الـ cache لتطبيقك في `config/cache.php`. وفي هذا الملف يمكنك تحديد الـ cache store الذي تريد استخدامه افتراضيًا في أنحاء تطبيقك. ويدعم Laravel الـ cache backends الشائعة دون إعداد مسبق، مثل [Memcached](https://memcached.org) و[Redis](https://redis.io) و[DynamoDB](https://aws.amazon.com/dynamodb) وقواعد البيانات العلائقية والـ disks الخاصة بنظام الملفات. إضافةً إلى ذلك، يتوفر cache driver قائم على الملفات، بينما يوفّر كل من الـ cache driver `array` والـ cache driver `null` cache backend مناسبًا لاختباراتك الآلية.

ويحتوي ملف إعدادات الـ cache أيضًا على خيارات أخرى متنوعة يمكنك مراجعتها. وافتراضيًا، يُعدّ Laravel لاستخدام الـ cache driver `database`، الذي يخزّن في قاعدة بيانات تطبيقك الكائنات (object) المحفوظة في الـ cache بعد عمل serialization لها.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للـ drivers

<a name="prerequisites-database"></a>
#### قاعدة البيانات

عند استخدام الـ cache driver `database`، ستحتاج إلى جدول في قاعدة البيانات يحتوي على بيانات الـ cache. وعادةً ما يكون ذلك ضمن [الـ migration الخاص بقاعدة البيانات](/docs/{{version}}/migrations) الافتراضي في Laravel وهو `0001_01_01_000001_create_cache_table.php`؛ ومع ذلك، إذا لم يتضمن تطبيقك هذا الـ migration، فيمكنك استخدام أمر Artisan `make:cache-table` لإنشائه:

```shell
php artisan make:cache-table

php artisan migrate
```

<a name="memcached"></a>
#### Memcached

يتطلب استخدام الـ Memcached driver تثبيت [الـ package الخاص بـ Memcached PECL](https://pecl.php.net/package/memcached). ويمكنك سرد جميع خوادم (server) Memcached الخاصة بك في ملف الإعدادات `config/cache.php`. ويحتوي هذا الملف بالفعل على إدخال `memcached.servers` لتبدأ به:

```php
'memcached' => [
    // ...

    'servers' => [
        [
            'host' => env('MEMCACHED_HOST', '127.0.0.1'),
            'port' => env('MEMCACHED_PORT', 11211),
            'weight' => 100,
        ],
    ],
],
```

وإذا لزم الأمر، يمكنك ضبط الخيار `host` على مسار مقبس UNIX. وفي هذه الحالة، ينبغي ضبط الخيار `port` على `0`:

```php
'memcached' => [
    // ...

    'servers' => [
        [
            'host' => '/var/run/memcached/memcached.sock',
            'port' => 0,
            'weight' => 100
        ],
    ],
],
```

<a name="redis"></a>
#### Redis

قبل استخدام الـ cache عبر Redis مع Laravel، ستحتاج إما إلى تثبيت امتداد PHP PhpRedis عبر PECL أو تثبيت الـ package `predis/predis` عبر Composer. ويتضمن [Laravel Sail](/docs/{{version}}/sail) هذا الامتداد بالفعل. إضافةً إلى ذلك، تأتي منصات تطبيقات Laravel الرسمية مثل [Laravel Cloud](https://cloud.laravel.com) و[Laravel Forge](https://forge.laravel.com) وامتداد PhpRedis مثبّت فيها افتراضيًا.

لمزيد من المعلومات حول إعداد Redis، راجع [صفحته في توثيق Laravel](/docs/{{version}}/redis#configuration).

<a name="storage"></a>
#### التخزين

يتيح لك الـ cache driver `storage` تخزين القيم المحفوظة في الـ cache على أي من [الـ disks الخاصة بنظام الملفات](/docs/{{version}}/filesystem) المُعدّة في تطبيقك. وقد يكون ذلك مفيدًا عندما تريد استخدام disk موجود، مثل disk S3، بوصفه cache store بنظام مفتاح / قيمة:

```php
'storage' => [
    'driver' => 'storage',
    'disk' => env('CACHE_STORAGE_DISK'),
    'path' => env('CACHE_STORAGE_PATH', 'framework/cache/data'),
],
```

<a name="dynamodb"></a>
#### DynamoDB

قبل استخدام الـ cache driver [DynamoDB](https://aws.amazon.com/dynamodb)، يجب أن تنشئ جدول DynamoDB لتخزين جميع البيانات المحفوظة في الـ cache. وعادةً ما ينبغي تسمية هذا الجدول `cache`. ومع ذلك، ينبغي أن تسمّي الجدول بحسب قيمة الإعداد `stores.dynamodb.table` في ملف إعدادات `cache`. ويمكن أيضًا ضبط اسم الجدول عبر متغير البيئة `DYNAMODB_CACHE_TABLE`.

وينبغي أن يحتوي هذا الجدول كذلك على مفتاح تقسيم (partition key) من نوع سلسلة نصية (string)، يطابق اسمه قيمة عنصر الإعدادات `stores.dynamodb.attributes.key` في ملف إعدادات `cache` الخاص بتطبيقك. وافتراضيًا، ينبغي تسمية مفتاح التقسيم `key`.

وعادةً لا يزيل DynamoDB العناصر المنتهية الصلاحية من الجدول بشكل استباقي. لذلك ينبغي [تفعيل Time to Live (TTL)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) على الجدول. وعند ضبط إعدادات TTL للجدول، ينبغي أن تحدّد اسم سمة (attribute) الـ TTL بالقيمة `expires_at`.

بعد ذلك، ثبّت AWS SDK ليتمكن تطبيق Laravel من التواصل مع DynamoDB:

```shell
composer require aws/aws-sdk-php
```

إضافةً إلى ذلك، ينبغي أن تتأكد من توفير قيم لخيارات إعداد الـ cache store الخاص بـ DynamoDB. وعادةً ما ينبغي تعريف هذه الخيارات، مثل `AWS_ACCESS_KEY_ID` و`AWS_SECRET_ACCESS_KEY`، في ملف الإعدادات `.env` الخاص بتطبيقك:

```php
'dynamodb' => [
    'driver' => 'dynamodb',
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'table' => env('DYNAMODB_CACHE_TABLE', 'cache'),
    'endpoint' => env('DYNAMODB_ENDPOINT'),
],
```

<a name="mongodb"></a>
#### MongoDB

إذا كنت تستخدم MongoDB، فإن الـ cache driver `mongodb` يوفّره الـ package الرسمي `mongodb/laravel-mongodb` ويمكن إعداده باستخدام اتصال قاعدة بيانات `mongodb`. ويدعم MongoDB فهارس (index) TTL التي يمكن استخدامها لمسح عناصر الـ cache المنتهية الصلاحية تلقائيًا.

لمزيد من المعلومات حول إعداد MongoDB، راجع [توثيق الـ cache والأقفال](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/cache/) في MongoDB.

<a name="cache-usage"></a>
## استخدام الـ cache

<a name="obtaining-a-cache-instance"></a>
### الحصول على نسخة من الـ cache

للحصول على نسخة (instance) من cache store، يمكنك استخدام الـ facade `Cache`، وهو الذي سنستخدمه في أنحاء هذا التوثيق. ويوفّر الـ facade `Cache` وصولًا مريحًا وموجزًا إلى التنفيذات الأساسية للـ cache contracts في Laravel:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Cache;

class UserController extends Controller
{
    /**
     * Show a list of all users of the application.
     */
    public function index(): array
    {
        $value = Cache::get('key');

        return [
            // ...
        ];
    }
}
```

<a name="accessing-multiple-cache-stores"></a>
#### الوصول إلى عدة cache stores

باستخدام الـ facade `Cache`، يمكنك الوصول إلى cache stores مختلفة عبر الدالة `store`. وينبغي أن يطابق المفتاح الممرَّر إلى الدالة `store` أحد الـ stores المدرجة في مصفوفة (array) الإعدادات `stores` في ملف إعدادات `cache`:

```php
$value = Cache::store('file')->get('foo');

Cache::store('redis')->put('bar', 'baz', 600); // 10 Minutes
```

<a name="retrieving-items-from-the-cache"></a>
### جلب العناصر من الـ cache

تُستخدم الدالة `get` في الـ facade `Cache` لجلب العناصر من الـ cache. وإذا لم يكن العنصر موجودًا في الـ cache، فسيُرجع `null`. ويمكنك إن شئت تمرير وسيط (argument) ثانٍ إلى الدالة `get` تحدّد فيه القيمة الافتراضية التي تريد إرجاعها إذا لم يوجد العنصر:

```php
$value = Cache::get('key');

$value = Cache::get('key', 'default');
```

ويمكنك حتى تمرير closure قيمةً افتراضية. وستُرجع نتيجة الـ closure إذا لم يوجد العنصر المحدد في الـ cache. ويتيح لك تمرير closure تأجيل جلب القيم الافتراضية من قاعدة بيانات أو خدمة خارجية أخرى:

```php
$value = Cache::get('key', function () {
    return DB::table(/* ... */)->get();
});
```

<a name="determining-item-existence"></a>
#### معرفة وجود العنصر

يمكن استخدام الدالة `has` لمعرفة ما إذا كان العنصر موجودًا في الـ cache. وتُرجع هذه الدالة `false` أيضًا إذا كان العنصر موجودًا لكن قيمته `null`:

```php
if (Cache::has('key')) {
    // ...
}
```

<a name="incrementing-decrementing-values"></a>
#### زيادة القيم / إنقاصها

يمكن استخدام الدالتين `increment` و`decrement` لتعديل قيم العناصر من نوع الأعداد الصحيحة (integer) في الـ cache. وتقبل كلتا الدالتين وسيطًا (argument) ثانيًا اختياريًا يحدّد المقدار الذي تُزاد به قيمة العنصر أو تُنقص:

```php
// Initialize the value if it does not exist...
Cache::add('key', 0, now()->plus(hours: 4));

// Increment or decrement the value...
Cache::increment('key');
Cache::increment('key', $amount);
Cache::decrement('key');
Cache::decrement('key', $amount);
```

<a name="retrieve-store"></a>
#### الجلب والتخزين

قد ترغب أحيانًا في جلب عنصر من الـ cache، مع تخزين قيمة افتراضية إذا لم يوجد العنصر المطلوب. فمثلًا، قد ترغب في جلب جميع المستخدمين من الـ cache، أو جلبهم من قاعدة البيانات وإضافتهم إليه إن لم يكونوا موجودين. ويمكنك فعل ذلك باستخدام الدالة `Cache::remember`:

```php
$value = Cache::remember('users', $seconds, function () {
    return DB::table('users')->get();
});
```

إذا لم يوجد العنصر في الـ cache، فسيُنفَّذ الـ closure الممرَّر إلى الدالة `remember` وستوضع نتيجته في الـ cache.

وإذا احتجت إلى معرفة ما إذا كان العنصر قد جُلب من الـ cache لا من تنفيذ الـ closure المعطى، فيمكنك استخدام الدالة `rememberWithWarmth`. تُرجع هذه الدالة مصفوفة (array) تحتوي على القيمة المحفوظة في الـ cache وقيمة منطقية (boolean) تدل على ما إذا كان العنصر «دافئًا» (warm)، أي أنه جُلب من الـ cache ولم ينتج عن تنفيذ الـ closure:

```php
[$value, $warm] = Cache::rememberWithWarmth('users', $seconds, function () {
    return DB::table('users')->get();
});
```

ويمكنك استخدام الدالة `rememberForever` لجلب عنصر من الـ cache أو تخزينه إلى الأبد إذا لم يوجد:

```php
$value = Cache::rememberForever('users', function () {
    return DB::table('users')->get();
});
```

<a name="swr"></a>
#### قدّم القديم أثناء إعادة التحقق

عند استخدام الدالة `Cache::remember`، قد يواجه بعض المستخدمين بطئًا في زمن الاستجابة (response) إذا انتهت صلاحية القيمة المحفوظة في الـ cache. وفي أنواع معيّنة من البيانات، قد يكون من المفيد السماح بتقديم بيانات قديمة جزئيًا أثناء إعادة حساب القيمة المحفوظة في الـ cache في الخلفية، لمنع بعض المستخدمين من مواجهة بطء الاستجابة أثناء حساب القيم المحفوظة في الـ cache. ويُشار إلى هذا غالبًا بنمط «stale-while-revalidate»، وتوفّر الدالة `Cache::flexible` تنفيذًا لهذا النمط.

تقبل الدالة `flexible` مصفوفة (array) تحدّد المدة التي تُعدّ فيها القيمة المحفوظة في الـ cache «طازجة» (fresh) ومتى تصبح «قديمة» (stale). وتمثّل القيمة الأولى في المصفوفة عدد الثواني التي تُعدّ فيها القيمة المحفوظة في الـ cache طازجة، بينما تحدّد القيمة الثانية المدة التي يمكن خلالها تقديمها بوصفها بيانات قديمة قبل أن تلزم إعادة الحساب.

فإذا ورد طلب (request) خلال المدة الطازجة (قبل القيمة الأولى)، تُرجَع القيمة المحفوظة في الـ cache فورًا دون إعادة حساب. وإذا ورد طلب خلال المدة القديمة (بين القيمتين)، تُقدَّم القيمة القديمة إلى المستخدم، وتُسجَّل [دالة مؤجلة (deferred function)](/docs/{{version}}/helpers#deferred-functions) لتحديث القيمة المحفوظة في الـ cache بعد إرسال الاستجابة إلى المستخدم. وإذا ورد طلب بعد القيمة الثانية، تُعدّ القيمة المحفوظة في الـ cache منتهية الصلاحية، ويُعاد حسابها فورًا، مما قد يؤدي إلى استجابة أبطأ للمستخدم:

```php
$value = Cache::flexible('users', [5, 10], function () {
    return DB::table('users')->get();
});
```

<a name="retrieve-delete"></a>
#### الجلب والحذف

إذا احتجت إلى جلب عنصر من الـ cache ثم حذفه، فيمكنك استخدام الدالة `pull`. وكما في الدالة `get`، سيُرجع `null` إذا لم يوجد العنصر في الـ cache:

```php
$value = Cache::pull('key');

$value = Cache::pull('key', 'default');
```

<a name="storing-items-in-the-cache"></a>
### حفظ العناصر في الـ cache

يمكنك استخدام الدالة `put` في الـ facade `Cache` لتخزين العناصر في الـ cache:

```php
Cache::put('key', 'value', $seconds = 10);
```

وإذا لم تُمرَّر مدة التخزين إلى الدالة `put`، فسيُخزَّن العنصر إلى أجل غير مسمى:

```php
Cache::put('key', 'value');
```

وبدلًا من تمرير عدد الثواني عددًا صحيحًا (integer)، يمكنك أيضًا تمرير نسخة `DateTime` تمثّل وقت انتهاء صلاحية العنصر المحفوظ في الـ cache المطلوب:

```php
Cache::put('key', 'value', now()->plus(minutes: 10));
```

<a name="store-if-not-present"></a>
#### التخزين إذا لم يكن موجودًا

لا تضيف الدالة `add` العنصر إلى الـ cache إلا إذا لم يكن موجودًا فيه أصلًا. وتُرجع الدالة `true` إذا أُضيف العنصر فعلًا إلى الـ cache، وإلا فتُرجع `false`. والدالة `add` عملية ذرّية (atomic):

```php
Cache::add('key', 'value', $seconds);
```

<a name="extending-item-lifetime"></a>
### تمديد عمر العنصر

تتيح لك الدالة `touch` تمديد عمر عنصر موجود في الـ cache، أي الـ TTL الخاص به. وتُرجع الدالة `touch` القيمة `true` إذا كان العنصر موجودًا ومُدّد وقت انتهاء صلاحيته بنجاح. وإذا لم يكن العنصر موجودًا في الـ cache، فستُرجع الدالة `false`:

```php
Cache::touch('key', 3600);
```

ويمكنك تمرير نسخة (instance) من `DateTimeInterface` أو `DateInterval` أو `Carbon` لتحديد وقت انتهاء صلاحية دقيق:

```php
Cache::touch('key', now()->addHours(2));
```

<a name="storing-items-forever"></a>
#### تخزين العناصر إلى الأبد

يمكن استخدام الدالة `forever` لتخزين عنصر في الـ cache بشكل دائم. وبما أن هذه العناصر لا تنتهي صلاحيتها، فيجب إزالتها من الـ cache يدويًا باستخدام الدالة `forget`:

```php
Cache::forever('key', 'value');
```

> [!NOTE]
> إذا كنت تستخدم الـ Memcached driver، فقد تُزال العناصر المخزَّنة «إلى الأبد» عندما يبلغ الـ cache حدّه الأقصى للحجم.

<a name="removing-items-from-the-cache"></a>
### إزالة العناصر من الـ cache

يمكنك إزالة العناصر من الـ cache باستخدام الدالة `forget`:

```php
Cache::forget('key');
```

ويمكنك أيضًا إزالة العناصر بتمرير صفر أو عدد سالب لثواني انتهاء الصلاحية:

```php
Cache::put('key', 'value', 0);

Cache::put('key', 'value', -5);
```

ويمكنك مسح الـ cache بالكامل باستخدام الدالة `flush`:

```php
Cache::flush();
```

ويمكنك مسح جميع الـ atomic locks في الـ cache باستخدام الدالة `flushLocks`:

```php
Cache::flushLocks();
```

> [!WARNING]
> لا يراعي مسح الـ cache «البادئة» (prefix) المُعدّة لديك، وسيزيل جميع الإدخالات منه. فكّر في ذلك بعناية عند مسح cache تستخدمه تطبيقات أخرى أيضًا.

<a name="cache-memoization"></a>
### الـ cache memoization

يتيح لك الـ cache driver `memo` في Laravel تخزين القيم المجلوبة من الـ cache في الذاكرة مؤقتًا أثناء طلب (request) واحد أو تنفيذ job واحد. ويمنع ذلك تكرار الوصول إلى الـ cache داخل التنفيذ نفسه، مما يحسّن الأداء بشكل ملحوظ.

لاستخدام الـ memoized cache، استدعِ الدالة `memo`:

```php
use Illuminate\Support\Facades\Cache;

$value = Cache::memo()->get('key');
```

وتقبل الدالة `memo` اختياريًا اسم cache store، يحدّد الـ cache store الأساسي الذي سيغلّفه الـ memoized driver:

```php
// Using the default cache store...
$value = Cache::memo()->get('key');

// Using the Redis cache store...
$value = Cache::memo('redis')->get('key');
```

يجلب أول استدعاء للدالة `get` لمفتاح معيّن القيمة من الـ cache store، لكن الاستدعاءات اللاحقة داخل الطلب نفسه أو الـ job نفسه ستجلب القيمة من الذاكرة:

```php
// Hits the cache...
$value = Cache::memo()->get('key');

// Does not hit the cache, returns memoized value...
$value = Cache::memo()->get('key');
```

وعند استدعاء ما يعدّل القيم المحفوظة في الـ cache (مثل `put` و`increment` و`remember` وغيرها)، ينسى الـ memoized cache القيمة المحفوظة في الذاكرة تلقائيًا ويفوّض هذا الاستدعاء المعدِّل إلى الـ cache store الأساسي:

```php
Cache::memo()->put('name', 'Taylor'); // Writes to underlying cache...
Cache::memo()->get('name');           // Hits underlying cache...
Cache::memo()->get('name');           // Memoized, does not hit cache...

Cache::memo()->put('name', 'Tim');    // Forgets memoized value, writes new value...
Cache::memo()->get('name');           // Hits underlying cache again...
```

<a name="the-cache-helper"></a>
### الـ cache helper

إضافةً إلى استخدام الـ facade `Cache`، يمكنك أيضًا استخدام الدالة العامة `cache` لجلب البيانات وتخزينها عبر الـ cache. وعند استدعاء الدالة `cache` بوسيط (argument) واحد من نوع سلسلة نصية (string)، فإنها تُرجع قيمة المفتاح المعطى:

```php
$value = cache('key');
```

وإذا مرّرت إلى الدالة مصفوفة (array) من أزواج مفتاح / قيمة ومدة صلاحية، فستخزّن القيم في الـ cache طوال المدة المحددة:

```php
cache(['key' => 'value'], $seconds);

cache(['key' => 'value'], now()->plus(minutes: 10));
```

وعند استدعاء الدالة `cache` دون أي وسيط، تُرجع نسخة (instance) من تنفيذ `Illuminate\Contracts\Cache\Factory`، مما يتيح لك استدعاء دوال الـ cache الأخرى:

```php
cache()->remember('users', $seconds, function () {
    return DB::table('users')->get();
});
```

> [!NOTE]
> عند اختبار استدعاءات الدالة العامة `cache`، يمكنك استخدام الدالة `Cache::shouldReceive` تمامًا كما لو كنت [تختبر الـ facade](/docs/{{version}}/mocking#mocking-facades).

<a name="cache-tags"></a>
## الـ cache tags

> [!WARNING]
> لا تُدعم الـ cache tags عند استخدام الـ cache drivers `file` أو `dynamodb` أو `database` أو `storage`.

<a name="storing-tagged-cache-items"></a>
### تخزين عناصر الـ cache الموسومة

تتيح لك الـ cache tags وسم العناصر ذات الصلة في الـ cache ثم مسح جميع القيم المحفوظة في الـ cache التي أُسند إليها وسم معيّن. ويمكنك الوصول إلى cache موسوم بتمرير مصفوفة (array) مرتبة من أسماء الوسوم. فمثلًا، لنصل إلى cache موسوم ونستخدم `put` لوضع قيمة فيه:

```php
use Illuminate\Support\Facades\Cache;

Cache::tags(['people', 'artists'])->put('John', $john, $seconds);
Cache::tags(['people', 'authors'])->put('Anne', $anne, $seconds);
```

<a name="accessing-tagged-cache-items"></a>
### الوصول إلى عناصر الـ cache الموسومة

لا يمكن الوصول إلى العناصر المخزَّنة عبر الوسوم دون توفير الوسوم نفسها التي استُخدمت في تخزين القيمة. ولجلب عنصر موسوم من الـ cache، مرّر قائمة الوسوم المرتبة نفسها إلى الدالة `tags`، ثم استدعِ الدالة `get` مع المفتاح الذي تريد جلبه:

```php
$john = Cache::tags(['people', 'artists'])->get('John');

$anne = Cache::tags(['people', 'authors'])->get('Anne');
```

<a name="removing-tagged-cache-items"></a>
### إزالة عناصر الـ cache الموسومة

يمكنك مسح جميع العناصر التي أُسند إليها وسم أو قائمة وسوم. فمثلًا، ستزيل الشيفرة التالية جميع الـ caches الموسومة بـ`people` أو `authors` أو بكليهما. وبذلك سيُزال كل من `Anne` و`John` من الـ cache:

```php
Cache::tags(['people', 'authors'])->flush();
```

في المقابل، ستزيل الشيفرة التالية القيم المحفوظة في الـ cache الموسومة بـ`authors` فقط، لذا سيُزال `Anne` ولن يُزال `John`:

```php
Cache::tags('authors')->flush();
```

<a name="atomic-locks"></a>
## الـ atomic locks

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يستخدم تطبيقك أحد الـ cache drivers `memcached` أو `redis` أو `dynamodb` أو `database` أو `file` أو `array` بوصفه الـ cache driver الافتراضي لتطبيقك. إضافةً إلى ذلك، يجب أن تتواصل جميع الخوادم (server) مع خادم الـ cache المركزي نفسه.

<a name="managing-locks"></a>
### إدارة الأقفال

تتيح الـ atomic locks التعامل مع الأقفال الموزَّعة دون القلق من حالات التسابق (race condition). فمثلًا، يستخدم [Laravel Cloud](https://cloud.laravel.com) الـ atomic locks لضمان ألا تُنفَّذ على الخادم (server) إلا مهمة بعيدة واحدة في الوقت نفسه. ويمكنك إنشاء الأقفال وإدارتها باستخدام الدالة `Cache::lock`:

```php
use Illuminate\Support\Facades\Cache;

$lock = Cache::lock('foo', 10);

if ($lock->get()) {
    // Lock acquired for 10 seconds...

    $lock->release();
}
```

وتقبل الدالة `get` أيضًا closure. وبعد تنفيذ الـ closure، سيحرّر Laravel القفل تلقائيًا:

```php
Cache::lock('foo', 10)->get(function () {
    // Lock acquired for 10 seconds and automatically released...
});
```

وإذا لم يكن القفل متاحًا لحظة طلبه، فيمكنك توجيه Laravel إلى الانتظار عددًا محددًا من الثواني. وإذا تعذّر الحصول على القفل خلال المهلة المحددة، فسيُرمى الاستثناء `Illuminate\Contracts\Cache\LockTimeoutException`:

```php
use Illuminate\Contracts\Cache\LockTimeoutException;

$lock = Cache::lock('foo', 10);

try {
    $lock->block(5);

    // Lock acquired after waiting a maximum of 5 seconds...
} catch (LockTimeoutException $e) {
    // Unable to acquire lock...
} finally {
    $lock->release();
}
```

ويمكن تبسيط المثال أعلاه بتمرير closure إلى الدالة `block`. وعند تمرير closure إلى هذه الدالة، سيحاول Laravel الحصول على القفل طوال عدد الثواني المحدد وسيحرّره تلقائيًا بمجرد تنفيذ الـ closure:

```php
Cache::lock('foo', 10)->block(5, function () {
    // Lock acquired for 10 seconds after waiting a maximum of 5 seconds...
});
```

<a name="managing-locks-across-processes"></a>
### إدارة الأقفال عبر العمليات

قد ترغب أحيانًا في الحصول على قفل في عملية وتحريره في عملية أخرى. فمثلًا، قد تحصل على قفل أثناء طلب (request) ويب وترغب في تحريره في نهاية job في الـ queue يطلقه ذلك الطلب. في هذه الحالة، ينبغي أن تمرّر الـ owner token المحدود بنطاق القفل إلى الـ job، لتتمكن من إعادة إنشاء القفل باستخدام الـ token المعطى.

في المثال التالي، سنعمل dispatch للـ job في الـ queue إذا نجح الحصول على القفل. إضافةً إلى ذلك، سنمرّر الـ owner token الخاص بالقفل إلى الـ job عبر الدالة `owner` في القفل:

```php
$podcast = Podcast::find($id);

$lock = Cache::lock('processing', 120);

if ($lock->get()) {
    ProcessPodcast::dispatch($podcast, $lock->owner());
}
```

وداخل الـ job `ProcessPodcast` في تطبيقنا، يمكننا استعادة القفل وتحريره باستخدام الـ owner token:

```php
Cache::restoreLock('processing', $this->owner)->release();
```

وإذا أردت تحرير قفل دون مراعاة مالكه الحالي، فيمكنك استخدام الدالة `forceRelease`:

```php
Cache::lock('processing')->forceRelease();
```

<a name="refreshing-locks"></a>
### تجديد الأقفال

إذا احتجت إلى تمديد انتهاء صلاحية قفل تملكه حاليًا، فيمكنك استخدام الدالة `refresh`. وإذا لم يُحدَّد عدد من الثواني، فستُستخدم المدة الأصلية للقفل. وهذا مفيد في العمليات طويلة التشغيل (long-running) التي تفضّل فيها الحصول على قفل قصير وتمديده دوريًا بدلًا من الحصول على قفل ذي مدة صلاحية طويلة جدًا:

```php
$lock = Cache::lock('generate-reports', 60);

if ($lock->get()) {
    foreach ($reports as $report) {
        $report->generate();

        // Extend the lock for another 60 seconds...
        $lock->refresh();
    }

    $lock->release();
}
```

<a name="concurrency-limiting"></a>
### تحديد التزامن

توفّر ميزة الـ atomic locks في Laravel أيضًا عدة طرق للحد من تنفيذ الـ closures في الوقت نفسه (concurrently). استخدم `withoutOverlapping` عندما تريد السماح بنسخة (instance) واحدة قيد التشغيل فقط عبر بنيتك التحتية بأكملها:

```php
Cache::withoutOverlapping('foo', function () {
    // Lock acquired after waiting a maximum of 10 seconds...
});
```

افتراضيًا، يُحتفَظ بالقفل حتى ينتهي الـ closure من التنفيذ، مع الانتظار مدة تصل إلى 10 ثوانٍ للحصول عليه. ويمكنك تخصيص هذه القيم باستخدام وسائط (argument) إضافية:

```php
Cache::withoutOverlapping('foo', function () {
    // Lock acquired for 120 seconds after waiting a maximum of 5 seconds...
}, lockFor: 120, waitFor: 5);
```

وإذا تعذّر الحصول على القفل خلال مدة الانتظار المحددة، فسيُرمى الاستثناء `Illuminate\Contracts\Cache\LockTimeoutException`.

وإذا أردت تنفيذًا بالتوازي (parallel) محكومًا، فاستخدم الدالة `funnel` لتحديد حد أقصى لعدد عمليات التنفيذ في الوقت نفسه. وتعمل الدالة `funnel` مع أي cache driver يدعم الأقفال:

```php
Cache::funnel('foo')
    ->limit(3)
    ->releaseAfter(60)
    ->block(10)
    ->then(function () {
        // Concurrency lock acquired...
    }, function () {
        // Could not acquire concurrency lock...
    });
```

يحدّد مفتاح `funnel` المورد الذي يُقيَّد. وتعرّف الدالة `limit` الحد الأقصى لعمليات التنفيذ في الوقت نفسه. وتضبط الدالة `releaseAfter` مهلة أمان بالثواني قبل أن تُحرَّر الخانة المحجوزة تلقائيًا. وتحدّد الدالة `block` عدد الثواني التي يُنتظر فيها توفر خانة.

وإذا فضّلت معالجة انتهاء المهلة عبر الاستثناءات (exception) بدلًا من تمرير closure للفشل، فيمكنك حذف الـ closure الثاني. وسيُرمى الاستثناء `Illuminate\Cache\Limiters\LimiterTimeoutException` إذا تعذّر الحصول على القفل خلال مدة الانتظار المحددة:

```php
use Illuminate\Cache\Limiters\LimiterTimeoutException;

try {
    Cache::funnel('foo')
        ->limit(3)
        ->releaseAfter(60)
        ->block(10)
        ->then(function () {
            // Concurrency lock acquired...
        });
} catch (LimiterTimeoutException $e) {
    // Unable to acquire concurrency lock...
}
```

وإذا أردت استخدام cache store محدد لمحدِّد التزامن، فيمكنك استدعاء الدالة `funnel` على الـ cache store المطلوب:

```php
Cache::store('redis')->funnel('foo')
    ->limit(3)
    ->block(10)
    ->then(function () {
        // Concurrency lock acquired using the "redis" store...
    });
```

> [!NOTE]
> تتطلب الدالة `funnel` أن ينفّذ (implement) الـ cache store الواجهة `Illuminate\Contracts\Cache\LockProvider`. وإذا حاولت استخدام `funnel` مع cache store لا يدعم الأقفال، فسيُرمى الاستثناء `BadMethodCallException`.

<a name="cache-failover"></a>
## التبديل عند الفشل في الـ cache

يوفّر الـ cache driver `failover` وظيفة التبديل التلقائي عند الفشل (failover) عند التعامل مع الـ cache. فإذا فشل الـ cache store الأساسي للـ store `failover` لأي سبب، فسيحاول Laravel تلقائيًا استخدام الـ store التالي المُعدّ في القائمة. وهذا مفيد بشكل خاص لضمان التوافر العالي في بيئات الإنتاج التي تكون فيها موثوقية الـ cache أمرًا بالغ الأهمية.

لإعداد cache store للتبديل عند الفشل، حدّد الـ driver `failover` ووفّر مصفوفة (array) بأسماء الـ stores التي تُجرَّب بالترتيب. وافتراضيًا، يتضمن Laravel مثالًا على إعداد التبديل عند الفشل في ملف الإعدادات `config/cache.php` في تطبيقك:

```php
'failover' => [
    'driver' => 'failover',
    'stores' => [
        'database',
        'array',
    ],
],
```

وبعد إعداد store يستخدم الـ driver `failover`، ستحتاج إلى ضبط store التبديل عند الفشل بوصفه cache store افتراضيًا في ملف `.env` الخاص بتطبيقك للاستفادة من وظيفة التبديل عند الفشل:

```ini
CACHE_STORE=failover
```

وعندما تفشل عملية في cache store ويُفعَّل التبديل عند الفشل، سيعمل Laravel dispatch للحدث `Illuminate\Cache\Events\CacheFailedOver`، مما يتيح لك الإبلاغ عن فشل cache store أو تسجيله.

<a name="adding-custom-cache-drivers"></a>
## إضافة cache drivers مخصصة

<a name="writing-the-driver"></a>
### كتابة الـ driver

لإنشاء cache driver مخصص، نحتاج أولًا إلى تنفيذ (implement) [الـ contract](/docs/{{version}}/contracts) `Illuminate\Contracts\Cache\Store`. فقد يبدو تنفيذ الـ cache عبر MongoDB كما يلي:

```php
<?php

namespace App\Extensions;

use Illuminate\Contracts\Cache\Store;

class MongoStore implements Store
{
    public function get($key) {}
    public function many(array $keys) {}
    public function put($key, $value, $seconds) {}
    public function putMany(array $values, $seconds) {}
    public function increment($key, $value = 1) {}
    public function decrement($key, $value = 1) {}
    public function forever($key, $value) {}
    public function touch($key, $seconds) {}
    public function forget($key) {}
    public function flush() {}
    public function getPrefix() {}
}
```

وكل ما علينا هو تنفيذ كل من هذه الدوال باستخدام اتصال MongoDB. وللاطلاع على مثال لكيفية تنفيذ كل منها، انظر `Illuminate\Cache\MemcachedStore` في [الشيفرة المصدرية لإطار العمل (framework) Laravel](https://github.com/laravel/framework). وبمجرد اكتمال التنفيذ، يمكننا إنهاء تسجيل الـ driver المخصص باستدعاء الدالة `extend` في الـ facade `Cache`:

```php
Cache::extend('mongo', function (Application $app) {
    return Cache::repository(new MongoStore);
});
```

> [!NOTE]
> إذا كنت تتساءل أين تضع شيفرة الـ cache driver المخصص، فيمكنك إنشاء مساحة أسماء (namespace) `Extensions` داخل المجلد `app`. ومع ذلك، تذكّر أن Laravel لا يفرض بنية صارمة للتطبيق، وأنك حر في تنظيم تطبيقك وفق تفضيلاتك.

<a name="registering-the-driver"></a>
### تسجيل الـ driver

لتسجيل الـ cache driver المخصص في Laravel، سنستخدم الدالة `extend` في الـ facade `Cache`. وبما أن الـ service providers الأخرى قد تحاول قراءة القيم المحفوظة في الـ cache داخل الدالة `boot` الخاصة بها، فسنسجّل الـ driver المخصص داخل callback من نوع `booting`. وباستخدام الـ callback `booting`، نضمن تسجيل الـ driver المخصص قبل استدعاء الدالة `boot` في الـ service providers في تطبيقنا مباشرةً، وبعد استدعاء الدالة `register` في جميع الـ service providers. وسنسجّل الـ callback `booting` داخل الدالة `register` في الصنف `App\Providers\AppServiceProvider` في تطبيقنا:

```php
<?php

namespace App\Providers;

use App\Extensions\MongoStore;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->booting(function () {
             Cache::extend('mongo', function (Application $app) {
                 return Cache::repository(new MongoStore);
             });
         });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // ...
    }
}
```

الوسيط (argument) الأول الممرَّر إلى الدالة `extend` هو اسم الـ driver، ويطابق الخيار `driver` في ملف الإعدادات `config/cache.php`. أما الوسيط الثاني فهو closure ينبغي أن يُرجع نسخة من `Illuminate\Cache\Repository`. وتُمرَّر إلى الـ closure نسخة `$app`، وهي نسخة (instance) من [الـ service container](/docs/{{version}}/container).

وبمجرد تسجيل امتدادك، حدّث متغير البيئة `CACHE_STORE` أو الخيار `default` في ملف الإعدادات `config/cache.php` في تطبيقك إلى اسم امتدادك.

<a name="events"></a>
## الأحداث

لتنفيذ شيفرة عند كل عملية على الـ cache، يمكنك الاستماع إلى [أحداث (event)](/docs/{{version}}/events) متنوعة يعمل الـ cache dispatch لها:

<div class="overflow-auto">

| اسم الحدث                                      |
|-------------------------------------------------|
| `Illuminate\Cache\Events\CacheFlushed`          |
| `Illuminate\Cache\Events\CacheFlushing`         |
| `Illuminate\Cache\Events\CacheFlushFailed`      |
| `Illuminate\Cache\Events\CacheLocksFlushed`     |
| `Illuminate\Cache\Events\CacheLocksFlushing`    |
| `Illuminate\Cache\Events\CacheLocksFlushFailed` |
| `Illuminate\Cache\Events\CacheHit`              |
| `Illuminate\Cache\Events\CacheMissed`           |
| `Illuminate\Cache\Events\ForgettingKey`         |
| `Illuminate\Cache\Events\KeyForgetFailed`       |
| `Illuminate\Cache\Events\KeyForgotten`          |
| `Illuminate\Cache\Events\KeyWriteFailed`        |
| `Illuminate\Cache\Events\KeyWritten`            |
| `Illuminate\Cache\Events\RetrievingKey`         |
| `Illuminate\Cache\Events\RetrievingManyKeys`    |
| `Illuminate\Cache\Events\WritingKey`            |
| `Illuminate\Cache\Events\WritingManyKeys`       |

</div>

ولزيادة الأداء، يمكنك تعطيل أحداث الـ cache بضبط خيار الإعدادات `events` على `false` لـ cache store معيّن في ملف `config/cache.php` في تطبيقك:

```php
'database' => [
    'driver' => 'database',
    // ...
    'events' => false,
],
```
