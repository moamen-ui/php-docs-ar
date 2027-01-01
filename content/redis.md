# Redis

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [العناقيد](#clusters)
    - [Predis](#predis)
    - [PhpRedis](#phpredis)
- [التعامل مع Redis](#interacting-with-redis)
    - [الـ transactions](#transactions)
    - [تنفيذ الأوامر عبر خط الأنابيب](#pipelining-commands)
- [Pub / Sub](#pubsub)

<a name="introduction"></a>
## مقدمة

[Redis](https://redis.io) مخزن مفتاح-قيمة (key-value) متقدم ومفتوح المصدر. يُشار إليه غالبًا بأنه خادم (server) هياكل بيانات، لأن المفاتيح فيه يمكن أن تحتوي على [سلاسل نصية (string)](https://redis.io/docs/latest/develop/data-types/strings/)، و[جداول تجزئة (hash)](https://redis.io/docs/latest/develop/data-types/hashes/)، و[قوائم (list)](https://redis.io/docs/latest/develop/data-types/lists/)، و[مجموعات (set)](https://redis.io/docs/latest/develop/data-types/sets/)، و[مجموعات مرتبة (sorted set)](https://redis.io/docs/latest/develop/data-types/sorted-sets/).

قبل استخدام Redis مع Laravel، نوصيك بتثبيت امتداد PHP المسمى [PhpRedis](https://github.com/phpredis/phpredis) عبر PECL واستخدامه. تثبيت هذا الامتداد أعقد من تثبيت الـ packages العادية («user-land») المكتوبة بلغة PHP، لكنه قد يمنح أداءً أفضل للتطبيقات التي تعتمد على Redis بكثافة. وإذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail)، فهذا الامتداد مثبّت بالفعل في حاوية Docker الخاصة بتطبيقك.

وإذا تعذّر عليك تثبيت امتداد PhpRedis، فيمكنك تثبيت الـ package `predis/predis` عبر Composer. Predis عميل (client) Redis مكتوب بالكامل بلغة PHP ولا يتطلب أي امتدادات إضافية:

```shell
composer require predis/predis
```

<a name="configuration"></a>
## الإعدادات

يمكنك ضبط إعدادات Redis لتطبيقك عبر ملف الإعدادات `config/database.php`. ستجد في هذا الملف المصفوفة `redis` تحتوي على خوادم (server) Redis التي يستخدمها تطبيقك:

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

يضيف Laravel بادئة إلى كل مفتاح يخزّنه في Redis باستخدام الخيار `prefix` في إعدادات Redis. افتراضيًا، تُشتق هذه البادئة من اسم تطبيقك. وإذا كانت عدة نسخ (instance) من التطبيق نفسه تتشارك خادم (server) Redis واحدًا، كبيئة إنتاج وبيئة اختبار مرحلي (staging) مستضافتين على الجهاز نفسه، فستستخدم البادئة نفسها وتقرأ بيانات بعضها. فعلى سبيل المثال، قد يعالج الـ queue worker في إحدى النسخ الـ jobs التي عملت لها نسخة أخرى dispatch.

ولتجنّب ذلك، أعطِ كل نسخة بادئة فريدة عبر متغير البيئة `REDIS_PREFIX`، أو وجّه كل نسخة إلى قواعد بيانات Redis خاصة بها عبر متغيري البيئة `REDIS_DB` و`REDIS_CACHE_DB`:

```ini
REDIS_PREFIX=laravel-staging-database-
```

وإذا كان تطبيقك يستخدم [Horizon](/docs/{{version}}/horizon)، فإن Horizon يخزّن بياناته الخاصة تحت بادئة منفصلة يمكن ضبطها عبر متغير البيئة `HORIZON_PREFIX`.

> [!WARNING]
> سيؤدي تغيير بادئة تطبيق قائم إلى تجاهل أي jobs في الـ queue وأي قيم محفوظة في الـ cache تحت البادئة السابقة.

<a name="configuring-the-connection-scheme"></a>
#### ضبط مخطط الاتصال

افتراضيًا، يستخدم عملاء (client) Redis المخطط `tcp` عند الاتصال بخوادم (server) Redis؛ ومع ذلك، يمكنك استخدام تشفير (encryption) TLS / SSL بتحديد الخيار `scheme` في مصفوفة (array) إعدادات خادم Redis:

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

إذا كان تطبيقك يستخدم عنقودًا (cluster) من خوادم (server) Redis، فعليك تعريف هذه العناقيد ضمن المفتاح `clusters` في إعدادات Redis. هذا المفتاح غير موجود افتراضيًا، لذا ستحتاج إلى إنشائه في ملف الإعدادات `config/database.php` الخاص بتطبيقك:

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

افتراضيًا، سيستخدم Laravel عنقدة Redis الأصلية (native clustering) لأن قيمة الإعداد `options.cluster` مضبوطة على `redis`. وعنقدة Redis خيار افتراضي ممتاز، لأنها تتعامل مع الـ failover بسلاسة.

ويدعم Laravel أيضًا تقسيم البيانات من جهة العميل (client-side sharding) عند استخدام Predis. غير أن هذا التقسيم لا يتعامل مع الـ failover؛ ولذلك فهو مناسب أساسًا للبيانات المؤقتة العابرة المحفوظة في الـ cache والمتاحة من مخزن بيانات رئيسي آخر.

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

إذا أردت أن يتعامل تطبيقك مع Redis عبر الـ package Predis، فتأكد من أن قيمة متغير البيئة `REDIS_CLIENT` هي `predis`:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'predis'),

    // ...
],
```

بالإضافة إلى خيارات الإعدادات الافتراضية، يدعم Predis [معاملات (parameter) اتصال](https://github.com/nrk/predis/wiki/Connection-Parameters) إضافية يمكن تعريفها لكل خادم من خوادم (server) Redis. ولاستخدام هذه الخيارات الإضافية، أضفها إلى إعدادات خادم Redis في ملف الإعدادات `config/database.php` الخاص بتطبيقك:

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

افتراضيًا، سيستخدم Laravel امتداد PhpRedis للتواصل مع Redis. ويتحدد العميل (client) الذي يستخدمه Laravel للتواصل مع Redis بقيمة خيار الإعدادات `redis.client`، التي تعكس عادةً قيمة متغير البيئة `REDIS_CLIENT`:

```php
'redis' => [

    'client' => env('REDIS_CLIENT', 'phpredis'),

    // ...
],
```

بالإضافة إلى خيارات الإعدادات الافتراضية، يدعم PhpRedis معاملات (parameter) الاتصال الإضافية التالية: `name` و`persistent` و`persistent_id` و`prefix` و`read_timeout` و`retry_interval` و`max_retries` و`backoff_algorithm` و`backoff_base` و`backoff_cap` و`timeout` و`context`. يمكنك إضافة أي من هذه الخيارات إلى إعدادات خادم (server) Redis في ملف الإعدادات `config/database.php`:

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
#### ضبط إعادة المحاولة والـ backoff

يمكن استخدام الخيارات `retry_interval` و`max_retries` و`backoff_algorithm` و`backoff_base` و`backoff_cap` لضبط كيفية محاولة عميل (client) PhpRedis إعادة الاتصال بخادم (server) Redis. وخوارزميات الـ backoff المدعومة هي: `default` و`decorrelated_jitter` و`equal_jitter` و`exponential` و`uniform` و`constant`:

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

يدعم Predis بدءًا من الإصدار 3.4.0 إعدادات مدمجة لإعادة المحاولة والـ backoff عبر الصنف `Retry`. يمكنك ضبط إعادة المحاولة بالخيار `max_retries`، وضبط استراتيجية الـ backoff بالخيار `retry`. ويجب أن يكون الخيار `retry` مصفوفة (array) مفتاحها أحد أصناف (class) الاستراتيجية التالية: `NoBackoff` أو `EqualBackoff` أو `ExponentialBackoff`:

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

يمكن أيضًا ضبط اتصالات Redis لاستخدام مقابس Unix (Unix sockets) بدلًا من TCP. وقد يحسّن ذلك الأداء بإلغاء كلفة TCP في الاتصال بنسخ (instance) Redis الموجودة على الخادم (server) نفسه الذي يعمل عليه تطبيقك. ولضبط Redis على استخدام مقبس Unix، اضبط متغير البيئة `REDIS_HOST` على مسار مقبس Redis، ومتغير البيئة `REDIS_PORT` على `0`:

```env
REDIS_HOST=/run/redis/redis.sock
REDIS_PORT=0
```

<a name="phpredis-serialization"></a>
#### الـ serialization والضغط في PhpRedis

يمكن أيضًا ضبط امتداد PhpRedis لاستخدام مجموعة متنوعة من الـ serializers وخوارزميات الضغط. ويمكن ضبط هذه الخوارزميات عبر المصفوفة `options` في إعدادات Redis:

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

الـ serializers المدعومة حاليًا هي: `Redis::SERIALIZER_NONE` (الافتراضي) و`Redis::SERIALIZER_PHP` و`Redis::SERIALIZER_JSON` و`Redis::SERIALIZER_IGBINARY` و`Redis::SERIALIZER_MSGPACK`.

وخوارزميات الضغط المدعومة هي: `Redis::COMPRESSION_NONE` (الافتراضي) و`Redis::COMPRESSION_LZF` و`Redis::COMPRESSION_ZSTD` و`Redis::COMPRESSION_LZ4`.

<a name="interacting-with-redis"></a>
## التعامل مع Redis

يمكنك التعامل مع Redis باستدعاء دوال مختلفة على [الـ facade](/docs/{{version}}/facades) `Redis`. يدعم الـ facade `Redis` الدوال الديناميكية، أي أنه يمكنك استدعاء أي [أمر من أوامر Redis](https://redis.io/commands) عليه وسيُمرَّر الأمر مباشرة إلى Redis. في هذا المثال، سنستدعي الأمر `GET` في Redis عبر استدعاء الدالة `get` على الـ facade `Redis`:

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

كما ذُكر أعلاه، يمكنك استدعاء أي من أوامر Redis على الـ facade `Redis`. يستخدم Laravel الدوال السحرية (magic methods) لتمرير الأوامر إلى خادم (server) Redis. وإذا كان أحد أوامر Redis يتوقع وسائط (argument)، فمرّرها إلى الدالة المقابلة في الـ facade:

```php
use Illuminate\Support\Facades\Redis;

Redis::set('name', 'Taylor');

$values = Redis::lrange('names', 5, 10);
```

وبدلًا من ذلك، يمكنك تمرير الأوامر إلى الخادم باستخدام الدالة `command` في الـ facade `Redis`، وهي تقبل اسم الأمر وسيطًا أول، ومصفوفة (array) من القيم وسيطًا ثانيًا:

```php
$values = Redis::command('lrange', ['name', 5, 10]);
```

<a name="using-multiple-redis-connections"></a>
#### استخدام عدة اتصالات Redis

يتيح لك ملف الإعدادات `config/database.php` في تطبيقك تعريف عدة اتصالات / خوادم (server) Redis. ويمكنك الحصول على اتصال بخادم Redis معيّن باستخدام الدالة `connection` في الـ facade `Redis`:

```php
$redis = Redis::connection('connection-name');
```

وللحصول على نسخة (instance) من اتصال Redis الافتراضي، يمكنك استدعاء الدالة `connection` دون أي وسائط (argument) إضافية:

```php
$redis = Redis::connection();
```

<a name="transactions"></a>
### الـ transactions

توفّر الدالة `transaction` في الـ facade `Redis` wrapper مريحًا حول الأمرين الأصليين `MULTI` و`EXEC` في Redis. تقبل الدالة `transaction` closure وسيطًا (argument) وحيدًا. سيتلقى هذا الـ closure نسخة (instance) من اتصال Redis، ويمكنه إصدار أي أوامر يريدها إلى هذه النسخة. وستُنفَّذ جميع أوامر Redis الصادرة داخل الـ closure في transaction واحد ذرّي:

```php
use Redis;
use Illuminate\Support\Facades;

Facades\Redis::transaction(function (Redis $redis) {
    $redis->incr('user_visits', 1);
    $redis->incr('total_visits', 1);
});
```

> [!WARNING]
> عند تعريف transaction في Redis، لا يمكنك استرجاع أي قيم من اتصال Redis. تذكّر أن الـ transaction يُنفَّذ بوصفه عملية واحدة ذرّية، ولا تُنفَّذ هذه العملية إلا بعد أن ينتهي الـ closure بأكمله من تنفيذ أوامره.

#### سكربتات Lua

توفّر الدالة `eval` طريقة أخرى لتنفيذ عدة أوامر Redis في عملية واحدة ذرّية. غير أن ميزة الدالة `eval` أنها تتيح التفاعل مع قيم مفاتيح Redis وفحصها أثناء تلك العملية. وتُكتب سكربتات Redis بلغة [Lua](https://www.lua.org).

قد تبدو الدالة `eval` مخيفة بعض الشيء في البداية، لكننا سنستعرض مثالًا بسيطًا لكسر الحاجز. تتوقع الدالة `eval` عدة وسائط (argument). أولًا، عليك تمرير سكربت Lua بوصفه سلسلة نصية (string) إلى الدالة. ثانيًا، عليك تمرير عدد المفاتيح التي يتعامل معها السكربت بوصفه عددًا صحيحًا (integer). ثالثًا، عليك تمرير أسماء تلك المفاتيح. وأخيرًا، يمكنك تمرير أي وسائط إضافية أخرى تحتاج إلى الوصول إليها داخل السكربت.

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

قد تحتاج أحيانًا إلى تنفيذ عشرات أوامر Redis. وبدلًا من إجراء رحلة شبكية إلى خادم (server) Redis لكل أمر، يمكنك استخدام الدالة `pipeline`. تقبل الدالة `pipeline` وسيطًا (argument) واحدًا: closure يتلقى نسخة (instance) من Redis. يمكنك إصدار جميع أوامرك إلى هذه النسخة، وستُرسَل كلها إلى خادم Redis في وقت واحد لتقليل الرحلات الشبكية إلى الخادم. وستظل الأوامر تُنفَّذ بالترتيب الذي صدرت به:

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
## Pub / Sub

يوفّر Laravel واجهة (interface) مريحة للأمرين `publish` و`subscribe` في Redis. يتيح لك هذان الأمران الاستماع إلى الرسائل على «channel» معيّن. ويمكنك نشر الرسائل على الـ channel من تطبيق آخر، أو حتى باستخدام لغة برمجة أخرى، مما يسهّل التواصل بين التطبيقات والعمليات.

أولًا، لنُعدّ listener للـ channel باستخدام الدالة `subscribe`. سنضع استدعاء هذه الدالة داخل [أمر Artisan](/docs/{{version}}/artisan) لأن استدعاء الدالة `subscribe` يبدأ عملية طويلة التشغيل:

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

والآن يمكننا نشر الرسائل على الـ channel باستخدام الدالة `publish`:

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
#### الـ subscriptions بمحرف بديل

باستخدام الدالة `psubscribe`، يمكنك عمل subscribe في channel بمحرف بديل (wildcard)، وقد يفيد ذلك في التقاط جميع الرسائل على جميع الـ channels. وسيُمرَّر اسم الـ channel وسيطًا (argument) ثانيًا إلى الـ closure الممرَّر:

```php
Redis::psubscribe(['*'], function (string $message, string $channel) {
    echo $message;
});

Redis::psubscribe(['users.*'], function (string $message, string $channel) {
    echo $message;
});
```
