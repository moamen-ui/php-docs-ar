# التخزين المؤقت

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [المتطلبات المسبقة للمشغّلات](#driver-prerequisites)
- [استخدام التخزين المؤقت](#cache-usage)
    - [الحصول على نسخة من المخزن المؤقت](#obtaining-a-cache-instance)
    - [جلب العناصر من ذاكرة التخزين المؤقت](#retrieving-items-from-the-cache)
    - [تخزين العناصر في ذاكرة التخزين المؤقت](#storing-items-in-the-cache)
    - [تمديد عمر العنصر](#extending-item-lifetime)
    - [إزالة العناصر من ذاكرة التخزين المؤقت](#removing-items-from-the-cache)
    - [حفظ نتائج التخزين المؤقت في الذاكرة (Memoization)](#cache-memoization)
    - [الدالة المساعدة cache](#the-cache-helper)
- [وسوم التخزين المؤقت](#cache-tags)
    - [تخزين العناصر المؤقتة الموسومة](#storing-tagged-cache-items)
    - [الوصول إلى العناصر المؤقتة الموسومة](#accessing-tagged-cache-items)
    - [إزالة العناصر المؤقتة الموسومة](#removing-tagged-cache-items)
- [الأقفال الذرّية](#atomic-locks)
    - [إدارة الأقفال](#managing-locks)
    - [إدارة الأقفال عبر العمليات](#managing-locks-across-processes)
    - [تجديد الأقفال](#refreshing-locks)
    - [تحديد التزامن](#concurrency-limiting)
- [التبديل عند الفشل في التخزين المؤقت](#cache-failover)
- [إضافة مشغّلات تخزين مؤقت مخصصة](#adding-custom-cache-drivers)
    - [كتابة المشغّل](#writing-the-driver)
    - [تسجيل المشغّل](#registering-the-driver)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

قد تستهلك بعض مهام جلب البيانات أو معالجتها في تطبيقك موارد المعالج بكثافة أو تستغرق عدة ثوانٍ حتى تكتمل. وفي هذه الحالة، من الشائع تخزين البيانات المجلوبة مؤقتًا لفترة، لتُجلب بسرعة في الطلبات اللاحقة على البيانات نفسها. وعادةً ما تُخزَّن البيانات المؤقتة في مخزن بيانات سريع جدًا مثل [Memcached](https://memcached.org) أو [Redis](https://redis.io).

ولحسن الحظ، يوفّر Laravel واجهة برمجية موحّدة ومعبّرة لمختلف أنظمة التخزين المؤقت الخلفية، مما يتيح لك الاستفادة من سرعة جلب البيانات الفائقة فيها وتسريع تطبيق الويب الخاص بك.

<a name="configuration"></a>
## الإعدادات

يقع ملف إعدادات التخزين المؤقت لتطبيقك في `config/cache.php`. وفي هذا الملف يمكنك تحديد المخزن (cache store) الذي تريد استخدامه افتراضيًا في أنحاء تطبيقك. ويدعم Laravel أنظمة التخزين المؤقت الخلفية الشائعة دون إعداد مسبق، مثل [Memcached](https://memcached.org) و[Redis](https://redis.io) و[DynamoDB](https://aws.amazon.com/dynamodb) وقواعد البيانات العلائقية وأقراص نظام الملفات. إضافةً إلى ذلك، يتوفر مشغّل (driver) تخزين مؤقت قائم على الملفات، بينما يوفّر المشغّلان `array` و`null` أنظمة تخزين مؤقت خلفية مناسبة لاختباراتك الآلية.

ويحتوي ملف إعدادات التخزين المؤقت أيضًا على خيارات أخرى متنوعة يمكنك مراجعتها. وافتراضيًا، يُعدّ Laravel لاستخدام مشغّل التخزين المؤقت `database`، الذي يخزّن الكائنات المؤقتة المتسلسلة (serialized) في قاعدة بيانات تطبيقك.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للمشغّلات

<a name="prerequisites-database"></a>
#### قاعدة البيانات

عند استخدام مشغّل التخزين المؤقت `database`، ستحتاج إلى جدول في قاعدة البيانات يحتوي على بيانات التخزين المؤقت. وعادةً ما يكون ذلك ضمن [تهجير قاعدة البيانات (migration)](/docs/{{version}}/migrations) الافتراضي في Laravel وهو `0001_01_01_000001_create_cache_table.php`؛ ومع ذلك، إذا لم يتضمن تطبيقك هذا التهجير، فيمكنك استخدام أمر Artisan `make:cache-table` لإنشائه:

```shell
php artisan make:cache-table

php artisan migrate
```

<a name="memcached"></a>
#### Memcached

يتطلب استخدام مشغّل Memcached تثبيت [حزمة Memcached PECL](https://pecl.php.net/package/memcached). ويمكنك سرد جميع خوادم Memcached الخاصة بك في ملف الإعدادات `config/cache.php`. ويحتوي هذا الملف بالفعل على إدخال `memcached.servers` لتبدأ به:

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

قبل استخدام التخزين المؤقت عبر Redis مع Laravel، ستحتاج إما إلى تثبيت امتداد PHP PhpRedis عبر PECL أو تثبيت الحزمة `predis/predis` عبر Composer. ويتضمن [Laravel Sail](/docs/{{version}}/sail) هذا الامتداد بالفعل. إضافةً إلى ذلك، تأتي منصات تطبيقات Laravel الرسمية مثل [Laravel Cloud](https://cloud.laravel.com) و[Laravel Forge](https://forge.laravel.com) وامتداد PhpRedis مثبّت فيها افتراضيًا.

لمزيد من المعلومات حول إعداد Redis، راجع [صفحته في توثيق Laravel](/docs/{{version}}/redis#configuration).

<a name="storage"></a>
#### التخزين

يتيح لك مشغّل التخزين المؤقت `storage` تخزين القيم المؤقتة على أي من [أقراص نظام الملفات](/docs/{{version}}/filesystem) المُعدّة في تطبيقك. وقد يكون ذلك مفيدًا عندما تريد استخدام قرص (disk) موجود، مثل قرص S3، مخزنًا مؤقتًا بنظام مفتاح / قيمة:

```php
'storage' => [
    'driver' => 'storage',
    'disk' => env('CACHE_STORAGE_DISK'),
    'path' => env('CACHE_STORAGE_PATH', 'framework/cache/data'),
],
```

<a name="dynamodb"></a>
#### DynamoDB

قبل استخدام مشغّل التخزين المؤقت [DynamoDB](https://aws.amazon.com/dynamodb)، يجب أن تنشئ جدول DynamoDB لتخزين جميع البيانات المؤقتة. وعادةً ما ينبغي تسمية هذا الجدول `cache`. ومع ذلك، ينبغي أن تسمّي الجدول بحسب قيمة الإعداد `stores.dynamodb.table` في ملف إعدادات `cache`. ويمكن أيضًا ضبط اسم الجدول عبر متغير البيئة `DYNAMODB_CACHE_TABLE`.

وينبغي أن يحتوي هذا الجدول كذلك على مفتاح تقسيم (partition key) من نوع سلسلة نصية، يطابق اسمه قيمة عنصر الإعدادات `stores.dynamodb.attributes.key` في ملف إعدادات `cache` الخاص بتطبيقك. وافتراضيًا، ينبغي تسمية مفتاح التقسيم `key`.

وعادةً لا يزيل DynamoDB العناصر المنتهية الصلاحية من الجدول بشكل استباقي. لذلك ينبغي [تفعيل مدة البقاء (Time to Live, TTL)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) على الجدول. وعند ضبط إعدادات TTL للجدول، ينبغي أن تحدّد اسم سمة TTL بالقيمة `expires_at`.

بعد ذلك، ثبّت AWS SDK ليتمكن تطبيق Laravel من التواصل مع DynamoDB:

```shell
composer require aws/aws-sdk-php
```

إضافةً إلى ذلك، ينبغي أن تتأكد من توفير قيم لخيارات إعداد مخزن DynamoDB المؤقت. وعادةً ما ينبغي تعريف هذه الخيارات، مثل `AWS_ACCESS_KEY_ID` و`AWS_SECRET_ACCESS_KEY`، في ملف الإعدادات `.env` الخاص بتطبيقك:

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

إذا كنت تستخدم MongoDB، فإن مشغّل التخزين المؤقت `mongodb` توفّره الحزمة الرسمية `mongodb/laravel-mongodb` ويمكن إعداده باستخدام اتصال قاعدة بيانات `mongodb`. ويدعم MongoDB فهارس TTL التي يمكن استخدامها لمسح عناصر التخزين المؤقت المنتهية الصلاحية تلقائيًا.

لمزيد من المعلومات حول إعداد MongoDB، راجع [توثيق التخزين المؤقت والأقفال](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/cache/) في MongoDB.

<a name="cache-usage"></a>
## استخدام التخزين المؤقت

<a name="obtaining-a-cache-instance"></a>
### الحصول على نسخة من المخزن المؤقت

للحصول على نسخة من مخزن مؤقت، يمكنك استخدام الواجهة الساكنة `Cache`، وهي التي سنستخدمها في أنحاء هذا التوثيق. وتوفّر الواجهة الساكنة `Cache` وصولًا مريحًا وموجزًا إلى التنفيذات الأساسية لعقود (contracts) التخزين المؤقت في Laravel:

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
#### الوصول إلى عدة مخازن مؤقتة

باستخدام الواجهة الساكنة `Cache`، يمكنك الوصول إلى مخازن مؤقتة مختلفة عبر التابع `store`. وينبغي أن يطابق المفتاح الممرَّر إلى التابع `store` أحد المخازن المدرجة في مصفوفة الإعدادات `stores` في ملف إعدادات `cache`:

```php
$value = Cache::store('file')->get('foo');

Cache::store('redis')->put('bar', 'baz', 600); // 10 Minutes
```

<a name="retrieving-items-from-the-cache"></a>
### جلب العناصر من ذاكرة التخزين المؤقت

يُستخدم التابع `get` في الواجهة الساكنة `Cache` لجلب العناصر من ذاكرة التخزين المؤقت. وإذا لم يكن العنصر موجودًا فيها، فسيُرجع `null`. ويمكنك إن شئت تمرير وسيط ثانٍ إلى التابع `get` تحدّد فيه القيمة الافتراضية التي تريد إرجاعها إذا لم يوجد العنصر:

```php
$value = Cache::get('key');

$value = Cache::get('key', 'default');
```

ويمكنك حتى تمرير دالة مغلقة (closure) قيمةً افتراضية. وستُرجع نتيجة الدالة المغلقة إذا لم يوجد العنصر المحدد في ذاكرة التخزين المؤقت. ويتيح لك تمرير دالة مغلقة تأجيل جلب القيم الافتراضية من قاعدة بيانات أو خدمة خارجية أخرى:

```php
$value = Cache::get('key', function () {
    return DB::table(/* ... */)->get();
});
```

<a name="determining-item-existence"></a>
#### معرفة وجود العنصر

يمكن استخدام التابع `has` لمعرفة ما إذا كان العنصر موجودًا في ذاكرة التخزين المؤقت. ويُرجع هذا التابع `false` أيضًا إذا كان العنصر موجودًا لكن قيمته `null`:

```php
if (Cache::has('key')) {
    // ...
}
```

<a name="incrementing-decrementing-values"></a>
#### زيادة القيم / إنقاصها

يمكن استخدام التابعين `increment` و`decrement` لتعديل قيم العناصر من نوع الأعداد الصحيحة في ذاكرة التخزين المؤقت. ويقبل كلا التابعين وسيطًا ثانيًا اختياريًا يحدّد المقدار الذي تُزاد به قيمة العنصر أو تُنقص:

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

قد ترغب أحيانًا في جلب عنصر من ذاكرة التخزين المؤقت، مع تخزين قيمة افتراضية إذا لم يوجد العنصر المطلوب. فمثلًا، قد ترغب في جلب جميع المستخدمين من ذاكرة التخزين المؤقت، أو جلبهم من قاعدة البيانات وإضافتهم إليها إن لم يكونوا موجودين. ويمكنك فعل ذلك باستخدام التابع `Cache::remember`:

```php
$value = Cache::remember('users', $seconds, function () {
    return DB::table('users')->get();
});
```

إذا لم يوجد العنصر في ذاكرة التخزين المؤقت، فستُنفَّذ الدالة المغلقة الممرَّرة إلى التابع `remember` وستوضع نتيجتها في ذاكرة التخزين المؤقت.

وإذا احتجت إلى معرفة ما إذا كان العنصر قد جُلب من ذاكرة التخزين المؤقت لا من تنفيذ الدالة المغلقة المعطاة، فيمكنك استخدام التابع `rememberWithWarmth`. يُرجع هذا التابع مصفوفة تحتوي على القيمة المؤقتة وقيمة منطقية تدل على ما إذا كان العنصر «دافئًا» (warm)، أي أنه جُلب من ذاكرة التخزين المؤقت ولم ينتج عن تنفيذ الدالة المغلقة:

```php
[$value, $warm] = Cache::rememberWithWarmth('users', $seconds, function () {
    return DB::table('users')->get();
});
```

ويمكنك استخدام التابع `rememberForever` لجلب عنصر من ذاكرة التخزين المؤقت أو تخزينه إلى الأبد إذا لم يوجد:

```php
$value = Cache::rememberForever('users', function () {
    return DB::table('users')->get();
});
```

<a name="swr"></a>
#### قدّم القديم أثناء إعادة التحقق (Stale While Revalidate)

عند استخدام التابع `Cache::remember`، قد يواجه بعض المستخدمين بطئًا في زمن الاستجابة إذا انتهت صلاحية القيمة المؤقتة. وفي أنواع معيّنة من البيانات، قد يكون من المفيد السماح بتقديم بيانات قديمة جزئيًا أثناء إعادة حساب القيمة المؤقتة في الخلفية، لمنع بعض المستخدمين من مواجهة بطء الاستجابة أثناء حساب القيم المؤقتة. ويُشار إلى هذا غالبًا بنمط «stale-while-revalidate»، ويوفّر التابع `Cache::flexible` تنفيذًا لهذا النمط.

يقبل التابع `flexible` مصفوفة تحدّد المدة التي تُعدّ فيها القيمة المؤقتة «طازجة» (fresh) ومتى تصبح «قديمة» (stale). وتمثّل القيمة الأولى في المصفوفة عدد الثواني التي تُعدّ فيها القيمة المؤقتة طازجة، بينما تحدّد القيمة الثانية المدة التي يمكن خلالها تقديمها بوصفها بيانات قديمة قبل أن تلزم إعادة الحساب.

فإذا ورد طلب خلال المدة الطازجة (قبل القيمة الأولى)، تُرجَع القيمة المؤقتة فورًا دون إعادة حساب. وإذا ورد طلب خلال المدة القديمة (بين القيمتين)، تُقدَّم القيمة القديمة إلى المستخدم، وتُسجَّل [دالة مؤجلة (deferred function)](/docs/{{version}}/helpers#deferred-functions) لتحديث القيمة المؤقتة بعد إرسال الاستجابة إلى المستخدم. وإذا ورد طلب بعد القيمة الثانية، تُعدّ القيمة المؤقتة منتهية الصلاحية، ويُعاد حسابها فورًا، مما قد يؤدي إلى استجابة أبطأ للمستخدم:

```php
$value = Cache::flexible('users', [5, 10], function () {
    return DB::table('users')->get();
});
```

<a name="retrieve-delete"></a>
#### الجلب والحذف

إذا احتجت إلى جلب عنصر من ذاكرة التخزين المؤقت ثم حذفه، فيمكنك استخدام التابع `pull`. وكما في التابع `get`، سيُرجع `null` إذا لم يوجد العنصر في ذاكرة التخزين المؤقت:

```php
$value = Cache::pull('key');

$value = Cache::pull('key', 'default');
```

<a name="storing-items-in-the-cache"></a>
### تخزين العناصر في ذاكرة التخزين المؤقت

يمكنك استخدام التابع `put` في الواجهة الساكنة `Cache` لتخزين العناصر في ذاكرة التخزين المؤقت:

```php
Cache::put('key', 'value', $seconds = 10);
```

وإذا لم تُمرَّر مدة التخزين إلى التابع `put`، فسيُخزَّن العنصر إلى أجل غير مسمى:

```php
Cache::put('key', 'value');
```

وبدلًا من تمرير عدد الثواني عددًا صحيحًا، يمكنك أيضًا تمرير نسخة `DateTime` تمثّل وقت انتهاء صلاحية العنصر المؤقت المطلوب:

```php
Cache::put('key', 'value', now()->plus(minutes: 10));
```

<a name="store-if-not-present"></a>
#### التخزين إذا لم يكن موجودًا

لا يضيف التابع `add` العنصر إلى ذاكرة التخزين المؤقت إلا إذا لم يكن موجودًا فيها أصلًا. ويُرجع التابع `true` إذا أُضيف العنصر فعلًا إلى ذاكرة التخزين المؤقت، وإلا فيُرجع `false`. والتابع `add` عملية ذرّية (atomic):

```php
Cache::add('key', 'value', $seconds);
```

<a name="extending-item-lifetime"></a>
### تمديد عمر العنصر

يتيح لك التابع `touch` تمديد عمر عنصر موجود في ذاكرة التخزين المؤقت، أي مدة بقائه (TTL). ويُرجع التابع `touch` القيمة `true` إذا كان العنصر موجودًا ومُدّد وقت انتهاء صلاحيته بنجاح. وإذا لم يكن العنصر موجودًا في ذاكرة التخزين المؤقت، فسيُرجع التابع `false`:

```php
Cache::touch('key', 3600);
```

ويمكنك تمرير نسخة من `DateTimeInterface` أو `DateInterval` أو `Carbon` لتحديد وقت انتهاء صلاحية دقيق:

```php
Cache::touch('key', now()->addHours(2));
```

<a name="storing-items-forever"></a>
#### تخزين العناصر إلى الأبد

يمكن استخدام التابع `forever` لتخزين عنصر في ذاكرة التخزين المؤقت بشكل دائم. وبما أن هذه العناصر لا تنتهي صلاحيتها، فيجب إزالتها من ذاكرة التخزين المؤقت يدويًا باستخدام التابع `forget`:

```php
Cache::forever('key', 'value');
```

> [!NOTE]
> إذا كنت تستخدم مشغّل Memcached، فقد تُزال العناصر المخزَّنة «إلى الأبد» عندما تبلغ ذاكرة التخزين المؤقت حدّها الأقصى للحجم.

<a name="removing-items-from-the-cache"></a>
### إزالة العناصر من ذاكرة التخزين المؤقت

يمكنك إزالة العناصر من ذاكرة التخزين المؤقت باستخدام التابع `forget`:

```php
Cache::forget('key');
```

ويمكنك أيضًا إزالة العناصر بتمرير صفر أو عدد سالب لثواني انتهاء الصلاحية:

```php
Cache::put('key', 'value', 0);

Cache::put('key', 'value', -5);
```

ويمكنك مسح ذاكرة التخزين المؤقت بالكامل باستخدام التابع `flush`:

```php
Cache::flush();
```

ويمكنك مسح جميع الأقفال الذرّية (atomic locks) في ذاكرة التخزين المؤقت باستخدام التابع `flushLocks`:

```php
Cache::flushLocks();
```

> [!WARNING]
> لا يراعي مسح ذاكرة التخزين المؤقت «البادئة» (prefix) المُعدّة لديك، وسيزيل جميع الإدخالات منها. فكّر في ذلك بعناية عند مسح ذاكرة تخزين مؤقت تستخدمها تطبيقات أخرى أيضًا.

<a name="cache-memoization"></a>
### حفظ نتائج التخزين المؤقت في الذاكرة (Memoization)

يتيح لك مشغّل التخزين المؤقت `memo` في Laravel تخزين القيم المؤقتة المجلوبة في الذاكرة مؤقتًا أثناء طلب واحد أو تنفيذ مهمة واحدة. ويمنع ذلك تكرار الوصول إلى ذاكرة التخزين المؤقت داخل التنفيذ نفسه، مما يحسّن الأداء بشكل ملحوظ.

لاستخدام ذاكرة التخزين المؤقت المحفوظة (memoized)، استدعِ التابع `memo`:

```php
use Illuminate\Support\Facades\Cache;

$value = Cache::memo()->get('key');
```

ويقبل التابع `memo` اختياريًا اسم مخزن مؤقت، يحدّد المخزن الأساسي الذي سيغلّفه مشغّل الحفظ في الذاكرة:

```php
// Using the default cache store...
$value = Cache::memo()->get('key');

// Using the Redis cache store...
$value = Cache::memo('redis')->get('key');
```

يجلب أول استدعاء لـ`get` لمفتاح معيّن القيمة من مخزنك المؤقت، لكن الاستدعاءات اللاحقة داخل الطلب أو المهمة نفسها ستجلب القيمة من الذاكرة:

```php
// Hits the cache...
$value = Cache::memo()->get('key');

// Does not hit the cache, returns memoized value...
$value = Cache::memo()->get('key');
```

وعند استدعاء التوابع التي تعدّل القيم المؤقتة (مثل `put` و`increment` و`remember` وغيرها)، تنسى ذاكرة التخزين المؤقت المحفوظة القيمة المحفوظة تلقائيًا وتفوّض استدعاء التابع المعدِّل إلى المخزن المؤقت الأساسي:

```php
Cache::memo()->put('name', 'Taylor'); // Writes to underlying cache...
Cache::memo()->get('name');           // Hits underlying cache...
Cache::memo()->get('name');           // Memoized, does not hit cache...

Cache::memo()->put('name', 'Tim');    // Forgets memoized value, writes new value...
Cache::memo()->get('name');           // Hits underlying cache again...
```

<a name="the-cache-helper"></a>
### الدالة المساعدة cache

إضافةً إلى استخدام الواجهة الساكنة `Cache`، يمكنك أيضًا استخدام الدالة العامة `cache` لجلب البيانات وتخزينها عبر ذاكرة التخزين المؤقت. وعند استدعاء الدالة `cache` بوسيط واحد من نوع سلسلة نصية، فإنها تُرجع قيمة المفتاح المعطى:

```php
$value = cache('key');
```

وإذا مرّرت إلى الدالة مصفوفة من أزواج مفتاح / قيمة ومدة صلاحية، فستخزّن القيم في ذاكرة التخزين المؤقت طوال المدة المحددة:

```php
cache(['key' => 'value'], $seconds);

cache(['key' => 'value'], now()->plus(minutes: 10));
```

وعند استدعاء الدالة `cache` دون أي وسيط، تُرجع نسخة من تنفيذ `Illuminate\Contracts\Cache\Factory`، مما يتيح لك استدعاء توابع التخزين المؤقت الأخرى:

```php
cache()->remember('users', $seconds, function () {
    return DB::table('users')->get();
});
```

> [!NOTE]
> عند اختبار استدعاءات الدالة العامة `cache`، يمكنك استخدام التابع `Cache::shouldReceive` تمامًا كما لو كنت [تختبر الواجهة الساكنة](/docs/{{version}}/mocking#mocking-facades).

<a name="cache-tags"></a>
## وسوم التخزين المؤقت

> [!WARNING]
> لا تُدعم وسوم التخزين المؤقت عند استخدام مشغّلات التخزين المؤقت `file` أو `dynamodb` أو `database` أو `storage`.

<a name="storing-tagged-cache-items"></a>
### تخزين العناصر المؤقتة الموسومة

تتيح لك وسوم التخزين المؤقت (cache tags) وسم العناصر ذات الصلة في ذاكرة التخزين المؤقت ثم مسح جميع القيم المؤقتة التي أُسند إليها وسم معيّن. ويمكنك الوصول إلى ذاكرة تخزين مؤقت موسومة بتمرير مصفوفة مرتبة من أسماء الوسوم. فمثلًا، لنصل إلى ذاكرة تخزين مؤقت موسومة ونستخدم `put` لوضع قيمة فيها:

```php
use Illuminate\Support\Facades\Cache;

Cache::tags(['people', 'artists'])->put('John', $john, $seconds);
Cache::tags(['people', 'authors'])->put('Anne', $anne, $seconds);
```

<a name="accessing-tagged-cache-items"></a>
### الوصول إلى العناصر المؤقتة الموسومة

لا يمكن الوصول إلى العناصر المخزَّنة عبر الوسوم دون توفير الوسوم نفسها التي استُخدمت في تخزين القيمة. ولجلب عنصر مؤقت موسوم، مرّر قائمة الوسوم المرتبة نفسها إلى التابع `tags`، ثم استدعِ التابع `get` مع المفتاح الذي تريد جلبه:

```php
$john = Cache::tags(['people', 'artists'])->get('John');

$anne = Cache::tags(['people', 'authors'])->get('Anne');
```

<a name="removing-tagged-cache-items"></a>
### إزالة العناصر المؤقتة الموسومة

يمكنك مسح جميع العناصر التي أُسند إليها وسم أو قائمة وسوم. فمثلًا، ستزيل الشيفرة التالية جميع العناصر المؤقتة الموسومة بـ`people` أو `authors` أو بكليهما. وبذلك سيُزال كل من `Anne` و`John` من ذاكرة التخزين المؤقت:

```php
Cache::tags(['people', 'authors'])->flush();
```

في المقابل، ستزيل الشيفرة التالية القيم المؤقتة الموسومة بـ`authors` فقط، لذا سيُزال `Anne` ولن يُزال `John`:

```php
Cache::tags('authors')->flush();
```

<a name="atomic-locks"></a>
## الأقفال الذرّية

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يستخدم تطبيقك أحد مشغّلات التخزين المؤقت `memcached` أو `redis` أو `dynamodb` أو `database` أو `file` أو `array` مشغّلًا افتراضيًا للتخزين المؤقت. إضافةً إلى ذلك، يجب أن تتواصل جميع الخوادم مع خادم التخزين المؤقت المركزي نفسه.

<a name="managing-locks"></a>
### إدارة الأقفال

تتيح الأقفال الذرّية التعامل مع الأقفال الموزَّعة دون القلق من حالات التسابق (race conditions). فمثلًا، يستخدم [Laravel Cloud](https://cloud.laravel.com) الأقفال الذرّية لضمان ألا تُنفَّذ على الخادم إلا مهمة بعيدة واحدة في الوقت نفسه. ويمكنك إنشاء الأقفال وإدارتها باستخدام التابع `Cache::lock`:

```php
use Illuminate\Support\Facades\Cache;

$lock = Cache::lock('foo', 10);

if ($lock->get()) {
    // Lock acquired for 10 seconds...

    $lock->release();
}
```

ويقبل التابع `get` أيضًا دالة مغلقة. وبعد تنفيذ الدالة المغلقة، سيحرّر Laravel القفل تلقائيًا:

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

ويمكن تبسيط المثال أعلاه بتمرير دالة مغلقة إلى التابع `block`. وعند تمرير دالة مغلقة إلى هذا التابع، سيحاول Laravel الحصول على القفل طوال عدد الثواني المحدد وسيحرّره تلقائيًا بمجرد تنفيذ الدالة المغلقة:

```php
Cache::lock('foo', 10)->block(5, function () {
    // Lock acquired for 10 seconds after waiting a maximum of 5 seconds...
});
```

<a name="managing-locks-across-processes"></a>
### إدارة الأقفال عبر العمليات

قد ترغب أحيانًا في الحصول على قفل في عملية وتحريره في عملية أخرى. فمثلًا، قد تحصل على قفل أثناء طلب ويب وترغب في تحريره في نهاية مهمة (job) موضوعة في قائمة الانتظار يطلقها ذلك الطلب. في هذه الحالة، ينبغي أن تمرّر «رمز المالك» (owner token) المحدود بنطاق القفل إلى المهمة، لتتمكن المهمة من إعادة إنشاء القفل باستخدام الرمز المعطى.

في المثال التالي، سنرسل مهمة إلى قائمة الانتظار إذا نجح الحصول على القفل. إضافةً إلى ذلك، سنمرّر رمز مالك القفل إلى المهمة عبر التابع `owner` في القفل:

```php
$podcast = Podcast::find($id);

$lock = Cache::lock('processing', 120);

if ($lock->get()) {
    ProcessPodcast::dispatch($podcast, $lock->owner());
}
```

وداخل المهمة `ProcessPodcast` في تطبيقنا، يمكننا استعادة القفل وتحريره باستخدام رمز المالك:

```php
Cache::restoreLock('processing', $this->owner)->release();
```

وإذا أردت تحرير قفل دون مراعاة مالكه الحالي، فيمكنك استخدام التابع `forceRelease`:

```php
Cache::lock('processing')->forceRelease();
```

<a name="refreshing-locks"></a>
### تجديد الأقفال

إذا احتجت إلى تمديد انتهاء صلاحية قفل تملكه حاليًا، فيمكنك استخدام التابع `refresh`. وإذا لم يُحدَّد عدد من الثواني، فستُستخدم المدة الأصلية للقفل. وهذا مفيد في العمليات طويلة التشغيل (long-running) التي تفضّل فيها الحصول على قفل قصير وتمديده دوريًا بدلًا من الحصول على قفل ذي مدة صلاحية طويلة جدًا:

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

توفّر ميزة الأقفال الذرّية في Laravel أيضًا عدة طرق للحد من تنفيذ الدوال المغلقة بالتزامن (concurrently). استخدم `withoutOverlapping` عندما تريد السماح بنسخة واحدة قيد التشغيل فقط عبر بنيتك التحتية بأكملها:

```php
Cache::withoutOverlapping('foo', function () {
    // Lock acquired after waiting a maximum of 10 seconds...
});
```

افتراضيًا، يُحتفَظ بالقفل حتى تنتهي الدالة المغلقة من التنفيذ، وينتظر التابع مدة تصل إلى 10 ثوانٍ للحصول على القفل. ويمكنك تخصيص هذه القيم باستخدام وسائط إضافية:

```php
Cache::withoutOverlapping('foo', function () {
    // Lock acquired for 120 seconds after waiting a maximum of 5 seconds...
}, lockFor: 120, waitFor: 5);
```

وإذا تعذّر الحصول على القفل خلال مدة الانتظار المحددة، فسيُرمى الاستثناء `Illuminate\Contracts\Cache\LockTimeoutException`.

وإذا أردت تزامنًا محكومًا، فاستخدم التابع `funnel` لتحديد حد أقصى لعدد عمليات التنفيذ بالتزامن. ويعمل التابع `funnel` مع أي مشغّل تخزين مؤقت يدعم الأقفال:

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

يحدّد مفتاح `funnel` المورد الذي يُقيَّد. ويعرّف التابع `limit` الحد الأقصى لعمليات التنفيذ بالتزامن. ويضبط التابع `releaseAfter` مهلة أمان بالثواني قبل أن تُحرَّر الخانة المحجوزة تلقائيًا. ويحدّد التابع `block` عدد الثواني التي يُنتظر فيها توفر خانة.

وإذا فضّلت معالجة انتهاء المهلة عبر الاستثناءات بدلًا من تمرير دالة مغلقة للفشل، فيمكنك حذف الدالة المغلقة الثانية. وسيُرمى الاستثناء `Illuminate\Cache\Limiters\LimiterTimeoutException` إذا تعذّر الحصول على القفل خلال مدة الانتظار المحددة:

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

وإذا أردت استخدام مخزن مؤقت محدد لمحدِّد التزامن، فيمكنك استدعاء التابع `funnel` على المخزن المطلوب:

```php
Cache::store('redis')->funnel('foo')
    ->limit(3)
    ->block(10)
    ->then(function () {
        // Concurrency lock acquired using the "redis" store...
    });
```

> [!NOTE]
> يتطلب التابع `funnel` أن ينفّذ المخزن المؤقت (implement) الواجهة `Illuminate\Contracts\Cache\LockProvider`. وإذا حاولت استخدام `funnel` مع مخزن مؤقت لا يدعم الأقفال، فسيُرمى الاستثناء `BadMethodCallException`.

<a name="cache-failover"></a>
## التبديل عند الفشل في التخزين المؤقت

يوفّر مشغّل التخزين المؤقت `failover` وظيفة التبديل التلقائي عند الفشل (failover) عند التعامل مع ذاكرة التخزين المؤقت. فإذا فشل المخزن المؤقت الأساسي للمخزن `failover` لأي سبب، فسيحاول Laravel تلقائيًا استخدام المخزن التالي المُعدّ في القائمة. وهذا مفيد بشكل خاص لضمان التوافر العالي في بيئات الإنتاج التي تكون فيها موثوقية التخزين المؤقت أمرًا بالغ الأهمية.

لإعداد مخزن مؤقت للتبديل عند الفشل، حدّد المشغّل `failover` ووفّر مصفوفة بأسماء المخازن التي تُجرَّب بالترتيب. وافتراضيًا، يتضمن Laravel مثالًا على إعداد التبديل عند الفشل في ملف الإعدادات `config/cache.php` في تطبيقك:

```php
'failover' => [
    'driver' => 'failover',
    'stores' => [
        'database',
        'array',
    ],
],
```

وبعد إعداد مخزن يستخدم المشغّل `failover`، ستحتاج إلى ضبط مخزن التبديل عند الفشل مخزنًا مؤقتًا افتراضيًا في ملف `.env` الخاص بتطبيقك للاستفادة من وظيفة التبديل عند الفشل:

```ini
CACHE_STORE=failover
```

وعندما تفشل عملية في مخزن مؤقت ويُفعَّل التبديل عند الفشل، سيُطلق Laravel الحدث `Illuminate\Cache\Events\CacheFailedOver`، مما يتيح لك الإبلاغ عن فشل مخزن مؤقت أو تسجيله.

<a name="adding-custom-cache-drivers"></a>
## إضافة مشغّلات تخزين مؤقت مخصصة

<a name="writing-the-driver"></a>
### كتابة المشغّل

لإنشاء مشغّل التخزين المؤقت المخصص، نحتاج أولًا إلى تنفيذ (implement) [العقد (contract)](/docs/{{version}}/contracts) `Illuminate\Contracts\Cache\Store`. فقد يبدو تنفيذ التخزين المؤقت عبر MongoDB كما يلي:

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

وكل ما علينا هو تنفيذ كل من هذه التوابع باستخدام اتصال MongoDB. وللاطلاع على مثال لكيفية تنفيذ كل منها، انظر `Illuminate\Cache\MemcachedStore` في [الشيفرة المصدرية لإطار عمل Laravel](https://github.com/laravel/framework). وبمجرد اكتمال التنفيذ، يمكننا إنهاء تسجيل مشغّلنا المخصص باستدعاء التابع `extend` في الواجهة الساكنة `Cache`:

```php
Cache::extend('mongo', function (Application $app) {
    return Cache::repository(new MongoStore);
});
```

> [!NOTE]
> إذا كنت تتساءل أين تضع شيفرة مشغّل التخزين المؤقت المخصص، فيمكنك إنشاء مساحة أسماء (namespace) `Extensions` داخل المجلد `app`. ومع ذلك، تذكّر أن Laravel لا يفرض بنية صارمة للتطبيق، وأنك حر في تنظيم تطبيقك وفق تفضيلاتك.

<a name="registering-the-driver"></a>
### تسجيل المشغّل

لتسجيل مشغّل التخزين المؤقت المخصص في Laravel، سنستخدم التابع `extend` في الواجهة الساكنة `Cache`. وبما أن مزوّدي خدمات (service providers) آخرين قد يحاولون قراءة القيم المؤقتة داخل توابع `boot` الخاصة بهم، فسنسجّل مشغّلنا المخصص داخل دالة رد نداء (callback) من نوع `booting`. وباستخدام الدالة `booting`، نضمن تسجيل المشغّل المخصص قبل استدعاء التابع `boot` في مزوّدي الخدمات في تطبيقنا مباشرةً، وبعد استدعاء التابع `register` في جميع مزوّدي الخدمات. وسنسجّل دالة `booting` داخل التابع `register` في الصنف `App\Providers\AppServiceProvider` في تطبيقنا:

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

الوسيط الأول الممرَّر إلى التابع `extend` هو اسم المشغّل، ويطابق الخيار `driver` في ملف الإعدادات `config/cache.php`. أما الوسيط الثاني فهو دالة مغلقة ينبغي أن تُرجع نسخة من `Illuminate\Cache\Repository`. وتُمرَّر إلى الدالة المغلقة نسخة `$app`، وهي نسخة من [حاوية الخدمات (service container)](/docs/{{version}}/container).

وبمجرد تسجيل امتدادك، حدّث متغير البيئة `CACHE_STORE` أو الخيار `default` في ملف الإعدادات `config/cache.php` في تطبيقك إلى اسم امتدادك.

<a name="events"></a>
## الأحداث

لتنفيذ شيفرة عند كل عملية تخزين مؤقت، يمكنك الاستماع إلى [أحداث](/docs/{{version}}/events) متنوعة تطلقها ذاكرة التخزين المؤقت:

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

ولزيادة الأداء، يمكنك تعطيل أحداث التخزين المؤقت بضبط خيار الإعدادات `events` على `false` لمخزن مؤقت معيّن في ملف `config/cache.php` في تطبيقك:

```php
'database' => [
    'driver' => 'database',
    // ...
    'events' => false,
],
```
