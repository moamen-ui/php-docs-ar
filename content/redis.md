# Redis

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [العناقيد](#clusters)
    - [Predis](#predis)
    - [PhpRedis](#phpredis)
- [التعامل مع Redis](#interacting-with-redis)
    - [المعاملات](#transactions)
    - [تنفيذ الأوامر عبر خط الأنابيب](#pipelining-commands)
- [النشر والاشتراك (Pub / Sub)](#pubsub)

<a name="introduction"></a>
## مقدمة

[Redis](https://redis.io) مخزن مفتاح-قيمة (key-value) متقدم ومفتوح المصدر. يُشار إليه غالبًا بأنه خادم هياكل بيانات، لأن المفاتيح فيه يمكن أن تحتوي على [سلاسل نصية](https://redis.io/docs/latest/develop/data-types/strings/)، و[جداول تجزئة (hashes)](https://redis.io/docs/latest/develop/data-types/hashes/)، و[قوائم (lists)](https://redis.io/docs/latest/develop/data-types/lists/)، و[مجموعات (sets)](https://redis.io/docs/latest/develop/data-types/sets/)، و[مجموعات مرتبة (sorted sets)](https://redis.io/docs/latest/develop/data-types/sorted-sets/).

قبل استخدام Redis مع Laravel، نوصيك بتثبيت امتداد PHP المسمى [PhpRedis](https://github.com/phpredis/phpredis) عبر PECL واستخدامه. تثبيت هذا الامتداد أعقد من تثبيت حزم PHP العادية («user-land»)، لكنه قد يمنح أداءً أفضل للتطبيقات التي تعتمد على Redis بكثافة. وإذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail)، فهذا الامتداد مثبّت بالفعل في حاوية Docker الخاصة بتطبيقك.

وإذا تعذّر عليك تثبيت امتداد PhpRedis، فيمكنك تثبيت حزمة `predis/predis` عبر Composer. Predis عميل Redis مكتوب بالكامل بلغة PHP ولا يتطلب أي امتدادات إضافية:

```shell
composer require predis/predis
```

<a name="configuration"></a>
## الإعدادات

يمكنك ضبط إعدادات Redis لتطبيقك عبر ملف الإعدادات `config/database.php`. ستجد في هذا الملف مصفوفة `redis` تحتوي على خوادم Redis التي يستخدمها تطبيقك:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    'options' => [
        'cluster' => env('REDIS_CLUSTER', 'redis'),
        'prefix' => env('REDIS_PREFIX', Str::slug((string) env('APP_NAME', 'laravel')).'-database-'),
    ],

    'default' => [
        'url' => env('REDIS_URL'),
        'host' => env('REDIS_HOST', '127.0.0.1'),
        'username' => env('REDIS_USERNAME'),
        'password' => env('REDIS_PASSWORD'),
        'port' => env('REDIS_PORT', '6379'),
        'database' => env('REDIS_DB', '0'),
    ],

    'cache' => [
        'url' => env('REDIS_URL'),
        'host' => env('REDIS_HOST', '127.0.0.1'),
        'username' => env('REDIS_USERNAME'),
        'password' => env('REDIS_PASSWORD'),
        'port' => env('REDIS_PORT', '6379'),
        'database' => env('REDIS_CACHE_DB', '1'),
    ],

],
```

يجب أن يتضمن كل خادم Redis تعرّفه في ملف الإعدادات اسمًا ومضيفًا (host) ومنفذًا (port)، إلا إذا عرّفت رابط URL واحدًا يمثل اتصال Redis:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    'options' => [
        'cluster' => env('REDIS_CLUSTER', 'redis'),
        'prefix' => env('REDIS_PREFIX', Str::slug((string) env('APP_NAME', 'laravel')).'-database-'),
    ],

    'default' => [
        'url' => 'tcp://127.0.0.1:6379?database=0',
    ],

    'cache' => [
        'url' => 'tls://user:password@127.0.0.1:6380?database=1',
    ],

],
```

<a name="key-prefixes"></a>
#### بادئات المفاتيح

يضيف Laravel بادئة إلى كل مفتاح يخزّنه في Redis باستخدام الخيار `prefix` في إعدادات Redis. افتراضيًا، تُشتق هذه البادئة من اسم تطبيقك. وإذا كانت عدة نسخ من التطبيق نفسه تتشارك خادم Redis واحدًا، كبيئة إنتاج وبيئة اختبار مرحلي (staging) مستضافتين على الجهاز نفسه، فستستخدم البادئة نفسها وتقرأ بيانات بعضها. فعلى سبيل المثال، قد يعالج عامل قائمة الانتظار (queue worker) في إحدى النسخ مهامّ أرسلتها نسخة أخرى.

ولتجنّب ذلك، أعطِ كل نسخة بادئة فريدة عبر متغير البيئة `REDIS_PREFIX`، أو وجّه كل نسخة إلى قواعد بيانات Redis خاصة بها عبر متغيري البيئة `REDIS_DB` و`REDIS_CACHE_DB`:

```ini
REDIS_PREFIX=laravel-staging-database-
```

وإذا كان تطبيقك يستخدم [Horizon](/docs/{{version}}/horizon)، فإن Horizon يخزّن بياناته الخاصة تحت بادئة منفصلة يمكن ضبطها عبر متغير البيئة `HORIZON_PREFIX`.

> [!WARNING]
> سيؤدي تغيير بادئة تطبيق قائم إلى تجاهل أي مهام في قائمة الانتظار وأي قيم مؤقتة مخزَّنة تحت البادئة السابقة.

<a name="configuring-the-connection-scheme"></a>
#### ضبط مخطط الاتصال

افتراضيًا، يستخدم عملاء Redis المخطط `tcp` عند الاتصال بخوادم Redis؛ ومع ذلك، يمكنك استخدام تشفير TLS / SSL بتحديد الخيار `scheme` في مصفوفة إعدادات خادم Redis:

```php
'default' => [
    'scheme' => 'tls',
    'url' => env('REDIS_URL'),
    'host' => env('REDIS_HOST', '127.0.0.1'),
    'username' => env('REDIS_USERNAME'),
    'password' => env('REDIS_PASSWORD'),
    'port' => env('REDIS_PORT', '6379'),
    'database' => env('REDIS_DB', '0'),
],
```

<a name="clusters"></a>
### العناقيد

إذا كان تطبيقك يستخدم عنقودًا (cluster) من خوادم Redis، فعليك تعريف هذه العناقيد ضمن المفتاح `clusters` في إعدادات Redis. هذا المفتاح غير موجود افتراضيًا، لذا ستحتاج إلى إنشائه في ملف الإعدادات `config/database.php` الخاص بتطبيقك:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    'options' => [
        'cluster' => env('REDIS_CLUSTER', 'redis'),
        'prefix' => env('REDIS_PREFIX', Str::slug((string) env('APP_NAME', 'laravel')).'-database-'),
    ],

    'clusters' => [
        'default' => [
            [
                'url' => env('REDIS_URL'),
                'host' => env('REDIS_HOST', '127.0.0.1'),
                'username' => env('REDIS_USERNAME'),
                'password' => env('REDIS_PASSWORD'),
                'port' => env('REDIS_PORT', '6379'),
                'database' => env('REDIS_DB', '0'),
            ],
        ],
    ],

    // ...
],
```

افتراضيًا، سيستخدم Laravel عنقدة Redis الأصلية (native clustering) لأن قيمة الإعداد `options.cluster` مضبوطة على `redis`. وعنقدة Redis خيار افتراضي ممتاز، لأنها تتعامل مع التبديل عند الفشل (failover) بسلاسة.

ويدعم Laravel أيضًا تقسيم البيانات من جهة العميل (client-side sharding) عند استخدام Predis. غير أن هذا التقسيم لا يتعامل مع التبديل عند الفشل؛ ولذلك فهو مناسب أساسًا للبيانات المؤقتة العابرة المتاحة من مخزن بيانات رئيسي آخر.

وإذا أردت استخدام تقسيم البيانات من جهة العميل بدلًا من عنقدة Redis الأصلية، فيمكنك إزالة قيمة الإعداد `options.cluster` من ملف الإعدادات `config/database.php` في تطبيقك:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    'clusters' => [
        // ...
    ],

    // ...
],
```

<a name="predis"></a>
### Predis

إذا أردت أن يتعامل تطبيقك مع Redis عبر حزمة Predis، فتأكد من أن قيمة متغير البيئة `REDIS_CLIENT` هي `predis`:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'predis'),

    // ...
],
```

بالإضافة إلى خيارات الإعدادات الافتراضية، يدعم Predis [معاملات اتصال](https://github.com/nrk/predis/wiki/Connection-Parameters) إضافية يمكن تعريفها لكل خادم من خوادم Redis. ولاستخدام هذه الخيارات الإضافية، أضفها إلى إعدادات خادم Redis في ملف الإعدادات `config/database.php` الخاص بتطبيقك:

```php
'default' => [
    'url' => env('REDIS_URL'),
    'host' => env('REDIS_HOST', '127.0.0.1'),
    'username' => env('REDIS_USERNAME'),
    'password' => env('REDIS_PASSWORD'),
    'port' => env('REDIS_PORT', '6379'),
    'database' => env('REDIS_DB', '0'),
    'read_write_timeout' => 60,
],
```

<a name="phpredis"></a>
### PhpRedis

افتراضيًا، سيستخدم Laravel امتداد PhpRedis للتواصل مع Redis. ويتحدد العميل الذي يستخدمه Laravel للتواصل مع Redis بقيمة خيار الإعدادات `redis.client`، التي تعكس عادةً قيمة متغير البيئة `REDIS_CLIENT`:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    // ...
],
```

بالإضافة إلى خيارات الإعدادات الافتراضية، يدعم PhpRedis معاملات الاتصال الإضافية التالية: `name` و`persistent` و`persistent_id` و`prefix` و`read_timeout` و`retry_interval` و`max_retries` و`backoff_algorithm` و`backoff_base` و`backoff_cap` و`timeout` و`context`. يمكنك إضافة أي من هذه الخيارات إلى إعدادات خادم Redis في ملف الإعدادات `config/database.php`:

```php
'default' => [
    'url' => env('REDIS_URL'),
    'host' => env('REDIS_HOST', '127.0.0.1'),
    'username' => env('REDIS_USERNAME'),
    'password' => env('REDIS_PASSWORD'),
    'port' => env('REDIS_PORT', '6379'),
    'database' => env('REDIS_DB', '0'),
    'read_timeout' => 60,
    'context' => [
        // 'auth' => ['username', 'secret'],
        // 'stream' => ['verify_peer' => false],
    ],
],
```

<a name="retry-and-backoff-configuration"></a>
#### ضبط إعادة المحاولة ومهلة التراجع

يمكن استخدام الخيارات `retry_interval` و`max_retries` و`backoff_algorithm` و`backoff_base` و`backoff_cap` لضبط كيفية محاولة عميل PhpRedis إعادة الاتصال بخادم Redis. وخوارزميات التراجع (backoff) المدعومة هي: `default` و`decorrelated_jitter` و`equal_jitter` و`exponential` و`uniform` و`constant`:

```php
'default' => [
    'url' => env('REDIS_URL'),
    'host' => env('REDIS_HOST', '127.0.0.1'),
    'username' => env('REDIS_USERNAME'),
    'password' => env('REDIS_PASSWORD'),
    'port' => env('REDIS_PORT', '6379'),
    'database' => env('REDIS_DB', '0'),
    'max_retries' => env('REDIS_MAX_RETRIES', 3),
    'backoff_algorithm' => env('REDIS_BACKOFF_ALGORITHM', 'decorrelated_jitter'),
    'backoff_base' => env('REDIS_BACKOFF_BASE', 100),
    'backoff_cap' => env('REDIS_BACKOFF_CAP', 1000),
],
```

يعيد Laravel تلقائيًا محاولة تنفيذ أوامر القراءة الآمنة مرة واحدة بعد فشل مؤقت في الاتصال. ويمكنك استخدام الخيار `command_retries` لضبط عدد مرات إعادة المحاولة لجميع أوامر Redis:

```php
'default' => [
    // ...
    'command_retries' => env('REDIS_COMMAND_RETRIES', 0),
],
```

يدعم Predis بدءًا من الإصدار 3.4.0 إعدادات مدمجة لإعادة المحاولة والتراجع عبر الصنف `Retry`. يمكنك ضبط إعادة المحاولة بالخيار `max_retries`، وضبط استراتيجية التراجع بالخيار `retry`. ويجب أن يكون الخيار `retry` مصفوفة مفتاحها أحد أصناف الاستراتيجية التالية: `NoBackoff` أو `EqualBackoff` أو `ExponentialBackoff`:

```php
use Predis\Retry\Strategy\ExponentialBackoff;

'default' => [
    'url' => env('REDIS_URL'),
    // ...
    'retry' => [
        ExponentialBackoff::class => [
            env('REDIS_BACKOFF_BASE', 100),
            env('REDIS_BACKOFF_CAP', 1000),
            true, // Enable jitter...
        ],
    ],
    'max_retries' => env('REDIS_MAX_RETRIES', 3),
],
```

وعند استخدام Predis مع عنقود Redis، يمكنك تعريف إعدادات إعادة المحاولة في الخيار `parameters` ضمن إعدادات العنقود:

```php
use Predis\Retry\Strategy\NoBackoff;

'clusters' => [
    'default' => [
        // ...
    ],
],

'options' => [
    'cluster' => env('REDIS_CLUSTER', 'redis'),
    'parameters' => [
        'retry' => [
            NoBackoff::class => [],
        ],
        'max_retries' => env('REDIS_MAX_RETRIES', 3),
    ],
],
```

<a name="unix-socket-connections"></a>
#### اتصالات مقابس Unix

يمكن أيضًا ضبط اتصالات Redis لاستخدام مقابس Unix (Unix sockets) بدلًا من TCP. وقد يحسّن ذلك الأداء بإلغاء كلفة TCP في الاتصال بنسخ Redis الموجودة على الخادم نفسه الذي يعمل عليه تطبيقك. ولضبط Redis على استخدام مقبس Unix، اضبط متغير البيئة `REDIS_HOST` على مسار مقبس Redis، ومتغير البيئة `REDIS_PORT` على `0`:

```env
REDIS_HOST=/run/redis/redis.sock
REDIS_PORT=0
```

<a name="phpredis-serialization"></a>
#### التسلسل والضغط في PhpRedis

يمكن أيضًا ضبط امتداد PhpRedis لاستخدام مجموعة متنوعة من المُسلسِلات (serializers) وخوارزميات الضغط. ويمكن ضبط هذه الخوارزميات عبر المصفوفة `options` في إعدادات Redis:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    'options' => [
        'cluster' => env('REDIS_CLUSTER', 'redis'),
        'prefix' => env('REDIS_PREFIX', Str::slug((string) env('APP_NAME', 'laravel')).'-database-'),
        'serializer' => Redis::SERIALIZER_MSGPACK,
        'compression' => Redis::COMPRESSION_LZ4,
    ],

    // ...
],
```

المُسلسِلات المدعومة حاليًا هي: `Redis::SERIALIZER_NONE` (الافتراضي) و`Redis::SERIALIZER_PHP` و`Redis::SERIALIZER_JSON` و`Redis::SERIALIZER_IGBINARY` و`Redis::SERIALIZER_MSGPACK`.

وخوارزميات الضغط المدعومة هي: `Redis::COMPRESSION_NONE` (الافتراضي) و`Redis::COMPRESSION_LZF` و`Redis::COMPRESSION_ZSTD` و`Redis::COMPRESSION_LZ4`.

<a name="interacting-with-redis"></a>
## التعامل مع Redis

يمكنك التعامل مع Redis باستدعاء توابع مختلفة على [الواجهة الساكنة (facade)](/docs/{{version}}/facades) `Redis`. تدعم الواجهة الساكنة `Redis` التوابع الديناميكية، أي أنه يمكنك استدعاء أي [أمر من أوامر Redis](https://redis.io/commands) عليها وسيُمرَّر الأمر مباشرة إلى Redis. في هذا المثال، سنستدعي الأمر `GET` في Redis عبر استدعاء التابع `get` على الواجهة الساكنة `Redis`:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Redis;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show the profile for the given user.
     */
    public function show(string $id): View
    {
        return view('user.profile', [
            'user' => Redis::get('user:profile:'.$id)
        ]);
    }
}
```

كما ذُكر أعلاه، يمكنك استدعاء أي من أوامر Redis على الواجهة الساكنة `Redis`. يستخدم Laravel التوابع السحرية (magic methods) لتمرير الأوامر إلى خادم Redis. وإذا كان أحد أوامر Redis يتوقع وسائط، فمرّرها إلى التابع المقابل في الواجهة الساكنة:

```php
use Illuminate\Support\Facades\Redis;

Redis::set('name', 'Taylor');

$values = Redis::lrange('names', 5, 10);
```

وبدلًا من ذلك، يمكنك تمرير الأوامر إلى الخادم باستخدام التابع `command` في الواجهة الساكنة `Redis`، وهو يقبل اسم الأمر وسيطًا أول، ومصفوفة من القيم وسيطًا ثانيًا:

```php
$values = Redis::command('lrange', ['name', 5, 10]);
```

<a name="using-multiple-redis-connections"></a>
#### استخدام عدة اتصالات Redis

يتيح لك ملف الإعدادات `config/database.php` في تطبيقك تعريف عدة اتصالات / خوادم Redis. ويمكنك الحصول على اتصال بخادم Redis معيّن باستخدام التابع `connection` في الواجهة الساكنة `Redis`:

```php
$redis = Redis::connection('connection-name');
```

وللحصول على نسخة من اتصال Redis الافتراضي، يمكنك استدعاء التابع `connection` دون أي وسائط إضافية:

```php
$redis = Redis::connection();
```

<a name="transactions"></a>
### المعاملات

يوفّر التابع `transaction` في الواجهة الساكنة `Redis` غلافًا مريحًا حول الأمرين الأصليين `MULTI` و`EXEC` في Redis. يقبل التابع `transaction` دالة مغلقة (closure) وسيطًا وحيدًا. ستتلقى هذه الدالة نسخة من اتصال Redis، ويمكنها إصدار أي أوامر تريدها إلى هذه النسخة. وستُنفَّذ جميع أوامر Redis الصادرة داخل الدالة المغلقة في معاملة (transaction) واحدة ذرّية:

```php
use Redis;
use Illuminate\Support\Facades;

Facades\Redis::transaction(function (Redis $redis) {
    $redis->incr('user_visits', 1);
    $redis->incr('total_visits', 1);
});
```

> [!WARNING]
> عند تعريف معاملة Redis، لا يمكنك استرجاع أي قيم من اتصال Redis. تذكّر أن معاملتك تُنفَّذ بوصفها عملية واحدة ذرّية، ولا تُنفَّذ هذه العملية إلا بعد أن تنتهي الدالة المغلقة بأكملها من تنفيذ أوامرها.

#### سكربتات Lua

يوفّر التابع `eval` طريقة أخرى لتنفيذ عدة أوامر Redis في عملية واحدة ذرّية. غير أن ميزة التابع `eval` أنه يتيح التفاعل مع قيم مفاتيح Redis وفحصها أثناء تلك العملية. وتُكتب سكربتات Redis بلغة [Lua](https://www.lua.org).

قد يبدو التابع `eval` مخيفًا في البداية، لكننا سنستعرض مثالًا بسيطًا لكسر الحاجز. يتوقع التابع `eval` عدة وسائط. أولًا، عليك تمرير سكربت Lua (على شكل سلسلة نصية) إلى التابع. ثانيًا، عليك تمرير عدد المفاتيح (بوصفه عددًا صحيحًا) التي يتعامل معها السكربت. ثالثًا، عليك تمرير أسماء تلك المفاتيح. وأخيرًا، يمكنك تمرير أي وسائط إضافية أخرى تحتاج إلى الوصول إليها داخل السكربت.

في هذا المثال، سنزيد قيمة عدّاد، ونفحص قيمته الجديدة، ثم نزيد عدّادًا ثانيًا إذا كانت قيمة العدّاد الأول أكبر من خمسة. وفي النهاية، سنُرجع قيمة العدّاد الأول:

```php
$value = Redis::eval(<<<'LUA'
    local counter = redis.call("incr", KEYS[1])

    if counter > 5 then
        redis.call("incr", KEYS[2])
    end

    return counter
LUA, 2, 'first-counter', 'second-counter');
```

> [!NOTE]
> يرجى مراجعة [توثيق Redis](https://redis.io/commands/eval) لمزيد من المعلومات حول سكربتات Redis.

<a name="pipelining-commands"></a>
### تنفيذ الأوامر عبر خط الأنابيب

قد تحتاج أحيانًا إلى تنفيذ عشرات أوامر Redis. وبدلًا من إجراء رحلة شبكية إلى خادم Redis لكل أمر، يمكنك استخدام التابع `pipeline`. يقبل التابع `pipeline` وسيطًا واحدًا: دالة مغلقة تتلقى نسخة من Redis. يمكنك إصدار جميع أوامرك إلى هذه النسخة، وستُرسَل كلها إلى خادم Redis في وقت واحد لتقليل الرحلات الشبكية إلى الخادم. وستظل الأوامر تُنفَّذ بالترتيب الذي صدرت به:

```php
use Redis;
use Illuminate\Support\Facades;

Facades\Redis::pipeline(function (Redis $pipe) {
    for ($i = 0; $i < 1000; $i++) {
        $pipe->set("key:$i", $i);
    }
});
```

<a name="pubsub"></a>
## النشر والاشتراك (Pub / Sub)

يوفّر Laravel واجهة مريحة للأمرين `publish` و`subscribe` في Redis. يتيح لك هذان الأمران الاستماع إلى الرسائل على «قناة» (channel) معيّنة. ويمكنك نشر الرسائل على القناة من تطبيق آخر، أو حتى باستخدام لغة برمجة أخرى، مما يسهّل التواصل بين التطبيقات والعمليات.

أولًا، لنُعدّ مستمعًا للقناة باستخدام التابع `subscribe`. سنضع استدعاء هذا التابع داخل [أمر Artisan](/docs/{{version}}/artisan) لأن استدعاء التابع `subscribe` يبدأ عملية طويلة التشغيل:

```php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Redis;

class RedisSubscribe extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'redis:subscribe';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Subscribe to a Redis channel';

    /**
     * Execute the console command.
     */
    public function handle(): void
    {
        Redis::subscribe(['test-channel'], function (string $message) {
            echo $message;
        });
    }
}
```

والآن يمكننا نشر الرسائل على القناة باستخدام التابع `publish`:

```php
use Illuminate\Support\Facades\Redis;

Route::get('/publish', function () {
    // ...

    Redis::publish('test-channel', json_encode([
        'name' => 'Adam Wathan'
    ]));
});
```

<a name="wildcard-subscriptions"></a>
#### الاشتراكات بمحرف بديل

باستخدام التابع `psubscribe`، يمكنك الاشتراك في قناة بمحرف بديل (wildcard)، وقد يفيد ذلك في التقاط جميع الرسائل على جميع القنوات. وسيُمرَّر اسم القناة وسيطًا ثانيًا إلى الدالة المغلقة الممرَّرة:

```php
Redis::psubscribe(['*'], function (string $message, string $channel) {
    echo $message;
});

Redis::psubscribe(['users.*'], function (string $message, string $channel) {
    echo $message;
});
```
