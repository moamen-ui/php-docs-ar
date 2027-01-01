# التسجيل

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [الـ channel drivers المتاحة](#available-channel-drivers)
    - [المتطلبات المسبقة للـ channels](#channel-prerequisites)
    - [تسجيل تحذيرات الميزات المهملة](#logging-deprecation-warnings)
- [بناء الـ log stacks](#building-log-stacks)
- [كتابة رسائل السجل](#writing-log-messages)
    - [المعلومات السياقية](#contextual-information)
    - [الكتابة في channels محددة](#writing-to-specific-channels)
- [تخصيص الـ channels في Monolog](#monolog-channel-customization)
    - [تخصيص Monolog للـ channels](#customizing-monolog-for-channels)
    - [إنشاء channels لمعالجات Monolog](#creating-monolog-handler-channels)
    - [إنشاء channels مخصصة عبر الـ factories](#creating-custom-channels-via-factories)
- [متابعة رسائل السجل باستخدام Pail](#tailing-log-messages-using-pail)
    - [التثبيت](#pail-installation)
    - [الاستخدام](#pail-usage)
    - [تصفية السجلات](#pail-filtering-logs)

<a name="introduction"></a>
## مقدمة

لمساعدتك على معرفة المزيد عمّا يحدث داخل تطبيقك، يوفّر Laravel خدمات تسجيل (logging) قوية تتيح لك تسجيل الرسائل في ملفات وفي سجل أخطاء النظام، بل وفي Slack أيضًا لإشعار فريقك بأكمله.

يعتمد التسجيل في Laravel على «الـ channels». تمثّل كل channel طريقة محددة لكتابة معلومات السجل. فعلى سبيل المثال، يكتب الـ channel `single` ملفات السجل في ملف سجل واحد، بينما يرسل الـ channel `slack` رسائل السجل إلى Slack. ويمكن كتابة رسائل السجل في عدة channels بحسب درجة خطورتها.

خلف الكواليس، يستخدم Laravel مكتبة [Monolog](https://github.com/Seldaek/monolog) التي تدعم مجموعة متنوعة من معالجات السجل القوية. ويجعل Laravel إعداد هذه المعالجات أمرًا في غاية السهولة، مما يتيح لك المزج بينها لتخصيص طريقة معالجة السجلات في تطبيقك.

<a name="configuration"></a>
## الإعدادات

توجد جميع خيارات الإعدادات التي تتحكم في سلوك التسجيل في تطبيقك داخل ملف الإعدادات `config/logging.php`. يتيح لك هذا الملف إعداد الـ log channels في تطبيقك، لذا احرص على مراجعة كل channel من الـ channels المتاحة وخياراتها. وسنستعرض أدناه بعض الخيارات الشائعة.

افتراضيًا، سيستخدم Laravel الـ channel `stack` عند تسجيل الرسائل. ويُستخدم الـ channel `stack` لتجميع عدة log channels في channel واحد. لمزيد من المعلومات حول بناء الـ stacks، اطّلع على [التوثيق أدناه](#building-log-stacks).

<a name="available-channel-drivers"></a>
### الـ channel drivers المتاحة

يعمل كل log channel بواسطة «driver». يحدّد الـ driver كيفية تسجيل رسالة السجل فعليًا ومكان تسجيلها. وتتوفر الـ log channel drivers التالية في كل تطبيق Laravel. ويوجد في ملف الإعدادات `config/logging.php` الخاص بتطبيقك إدخال لمعظم هذه الـ drivers، لذا احرص على مراجعة هذا الملف لتتعرّف على محتواه:

<div class="overflow-auto">

| الاسم         | الوصف                                                                |
| ------------ | -------------------------------------------------------------------- |
| `custom`     | driver يستدعي factory محددًا لإنشاء channel.                           |
| `daily`      | Monolog driver قائم على `RotatingFileHandler` يدوّر الملف يوميًا.       |
| `monthly`    | Monolog driver قائم على `RotatingFileHandler` يدوّر الملف شهريًا.       |
| `errorlog`   | Monolog driver قائم على `ErrorLogHandler`.                            |
| `monolog`    | Monolog factory driver يمكنه استخدام أي معالج Monolog مدعوم.           |
| `single`     | log channel قائم على ملف واحد أو مسار واحد (`StreamHandler`).         |
| `slack`      | Monolog driver قائم على `SlackWebhookHandler`.                        |
| `stack`      | wrapper لتسهيل إنشاء channels «متعددة الـ channels».                   |
| `syslog`     | Monolog driver قائم على `SyslogHandler`.                              |

</div>

> [!NOTE]
> اطّلع على التوثيق الخاص بـ[التخصيص المتقدم للـ channels](#monolog-channel-customization) لمعرفة المزيد عن الـ drivers `monolog` و`custom`.

<a name="configuring-the-channel-name"></a>
#### إعداد اسم الـ channel

افتراضيًا، تُنشأ نسخة (instance) Monolog باستخدام «اسم الـ channel» يطابق البيئة الحالية، مثل `production` أو `local`. ولتغيير هذه القيمة، يمكنك إضافة الخيار `name` إلى إعدادات الـ channel:

```php
'stack' => [
    'driver' => 'stack',
    'name' => 'channel-name',
    'channels' => ['single', 'slack'],
],
```

<a name="channel-prerequisites"></a>
### المتطلبات المسبقة للـ channels

<a name="configuring-the-single-daily-and-monthly-channels"></a>
#### إعداد الـ channels Single وDaily وMonthly

للـ channels `single` و`daily` و`monthly` ثلاثة خيارات إعداد اختيارية: `bubble` و`permission` و`locking`.

<div class="overflow-auto">

| الاسم         | الوصف                                                                   | الافتراضي |
| ------------ | ----------------------------------------------------------------------- | ------- |
| `bubble`     | يحدّد ما إذا كان ينبغي أن تنتقل الرسائل إلى الـ channels الأخرى بعد معالجتها.   | `true`  |
| `locking`    | محاولة قفل ملف السجل قبل الكتابة فيه.                                    | `false` |
| `permission` | صلاحيات ملف السجل.                                                       | `0644`  |

</div>

بالإضافة إلى ذلك، يمكن إعداد سياسة الاحتفاظ بالسجلات للـ channels `daily` و`monthly` عبر خيار الإعداد `max_files`. كما يمكن استخدام متغير البيئة `LOG_DAILY_DAYS` لإعداد مدة الاحتفاظ بالسجلات للـ channel `daily`.

<a name="configuring-the-papertrail-channel"></a>
#### إعداد الـ channel Papertrail

يتطلب الـ channel `papertrail` خياري الإعداد `host` و`port`. ويمكن تعريفهما عبر متغيري البيئة `PAPERTRAIL_URL` و`PAPERTRAIL_PORT`. ويمكنك الحصول على هاتين القيمتين من [Papertrail](https://help.papertrailapp.com/kb/configuration/configuring-centralized-logging-from-php-apps/#send-events-from-php-app).

<a name="configuring-the-slack-channel"></a>
#### إعداد الـ channel Slack

يتطلب الـ channel `slack` خيار الإعداد `url`. ويمكن تعريف هذه القيمة عبر متغير البيئة `LOG_SLACK_WEBHOOK_URL`. ويجب أن يطابق الـ URL هذا الـ URL الخاص بـ[الـ incoming webhook](https://slack.com/apps/A0F7XDUAZ-incoming-webhooks) الذي أعددته لفريقك في Slack.

افتراضيًا، لن يتلقى Slack إلا السجلات من المستوى `critical` وما فوقه؛ ومع ذلك يمكنك تعديل ذلك باستخدام متغير البيئة `LOG_LEVEL` أو بتعديل خيار الإعداد `level` داخل مصفوفة (array) إعدادات الـ log channel الخاص بـ Slack.

<a name="logging-deprecation-warnings"></a>
### تسجيل تحذيرات الميزات المهملة

كثيرًا ما تُنبّه PHP وLaravel والمكتبات الأخرى مستخدميها إلى أن بعض ميزاتها أصبحت مهملة (deprecated) وستُزال في إصدار مستقبلي. وإذا أردت تسجيل تحذيرات الإهمال هذه، فيمكنك تحديد الـ log channel `deprecations` الذي تفضّله باستخدام متغير البيئة `LOG_DEPRECATIONS_CHANNEL`، أو داخل ملف الإعدادات `config/logging.php` الخاص بتطبيقك:

```php
'deprecations' => [
    'channel' => env('LOG_DEPRECATIONS_CHANNEL', 'null'),
    'trace' => env('LOG_DEPRECATIONS_TRACE', false),
],

'channels' => [
    // ...
]
```

أو يمكنك تعريف log channel باسم `deprecations`. وإذا وُجد log channel بهذا الاسم، فسيُستخدم دائمًا لتسجيل تحذيرات الإهمال:

```php
'channels' => [
    'deprecations' => [
        'driver' => 'single',
        'path' => storage_path('logs/php-deprecation-warnings.log'),
    ],
],
```

<a name="building-log-stacks"></a>
## بناء الـ log stacks

كما ذُكر سابقًا، يتيح لك الـ driver `stack` دمج عدة channels في log channel واحد للتسهيل. ولتوضيح كيفية استخدام الـ log stacks، لنلقِ نظرة على مثال لإعدادات قد تراها في تطبيق في بيئة الإنتاج:

```php
'channels' => [
    'stack' => [
        'driver' => 'stack',
        'channels' => ['syslog', 'slack'], // [tl! add]
        'ignore_exceptions' => false,
    ],

    'syslog' => [
        'driver' => 'syslog',
        'level' => env('LOG_LEVEL', 'debug'),
        'facility' => env('LOG_SYSLOG_FACILITY', LOG_USER),
        'replace_placeholders' => true,
    ],

    'slack' => [
        'driver' => 'slack',
        'url' => env('LOG_SLACK_WEBHOOK_URL'),
        'username' => env('LOG_SLACK_USERNAME', 'Laravel Log'),
        'emoji' => env('LOG_SLACK_EMOJI', ':boom:'),
        'level' => env('LOG_LEVEL', 'critical'),
        'replace_placeholders' => true,
    ],
],
```

لنحلّل هذه الإعدادات. أولًا، لاحظ أن الـ channel `stack` يجمع اثنين من الـ channels الأخرى عبر الخيار `channels`، وهما `syslog` و`slack`. لذلك عند تسجيل الرسائل ستتاح لكلا الـ channels فرصة تسجيل الرسالة. غير أن تسجيل الـ channels للرسالة فعليًا قد يتحدد، كما سنرى أدناه، بحسب خطورة الرسالة / «مستواها».

<a name="log-levels"></a>
#### مستويات السجل

لاحظ خيار الإعداد `level` الموجود في إعدادات الـ channels `syslog` و`slack` في المثال أعلاه. يحدّد هذا الخيار الحد الأدنى من «المستوى» الذي يجب أن تكون عليه الرسالة لكي يسجّلها الـ channel. تقدّم مكتبة Monolog، التي تعمل بها خدمات التسجيل في Laravel، جميع مستويات السجل المعرّفة في [مواصفات RFC 5424](https://tools.ietf.org/html/rfc5424). وهذه المستويات بترتيب تنازلي للخطورة هي: **emergency** و**alert** و**critical** و**error** و**warning** و**notice** و**info** و**debug**.

لنفترض الآن أننا سجّلنا رسالة باستخدام الدالة `debug`:

```php
Log::debug('An informational message.');
```

بحسب إعداداتنا، سيكتب الـ channel `syslog` الرسالة في سجل النظام؛ أما رسالة الخطأ فلن تُرسل إلى Slack لأنها ليست من المستوى `critical` أو أعلى. لكن إذا سجّلنا رسالة من المستوى `emergency`، فستُرسل إلى كل من سجل النظام وSlack لأن المستوى `emergency` أعلى من الحد الأدنى للمستوى في كلا الـ channels:

```php
Log::emergency('The system is down!');
```

<a name="writing-log-messages"></a>
## كتابة رسائل السجل

يمكنك كتابة المعلومات في السجلات باستخدام [الـ facade](/docs/{{version}}/facades) `Log`. وكما ذُكر سابقًا، يوفّر المسجِّل مستويات التسجيل الثمانية المعرّفة في [مواصفات RFC 5424](https://tools.ietf.org/html/rfc5424): **emergency** و**alert** و**critical** و**error** و**warning** و**notice** و**info** و**debug**:

```php
use Illuminate\Support\Facades\Log;

Log::emergency($message);
Log::alert($message);
Log::critical($message);
Log::error($message);
Log::warning($message);
Log::notice($message);
Log::info($message);
Log::debug($message);
```

ويمكنك استدعاء أي منها لتسجيل رسالة بالمستوى المقابل. افتراضيًا، ستُكتب الرسالة في الـ log channel الافتراضي كما هو مُعدّ في ملف الإعدادات `logging`:

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show the profile for the given user.
     */
    public function show(string $id): View
    {
        Log::info('Showing the user profile for user: {id}', ['id' => $id]);

        return view('user.profile', [
            'user' => User::findOrFail($id)
        ]);
    }
}
```

<a name="contextual-information"></a>
### المعلومات السياقية

يمكن تمرير مصفوفة (array) من البيانات السياقية عند تسجيل الرسالة. وستُنسَّق هذه البيانات السياقية وتُعرض مع رسالة السجل:

```php
use Illuminate\Support\Facades\Log;

Log::info('User {id} failed to login.', ['id' => $user->id]);
```

وقد ترغب أحيانًا في تحديد بعض المعلومات السياقية التي ينبغي تضمينها في جميع إدخالات السجل اللاحقة في channel معيّن. فمثلًا، قد ترغب في تسجيل معرّف الطلب (request) المرتبط بكل طلب وارد إلى تطبيقك. ولتحقيق ذلك يمكنك استدعاء الدالة `withContext` في الـ facade `Log`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AssignRequestId
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $requestId = (string) Str::uuid();

        Log::withContext([
            'request-id' => $requestId
        ]);

        $response = $next($request);

        $response->headers->set('Request-Id', $requestId);

        return $response;
    }
}
```

وإذا أردت مشاركة المعلومات السياقية عبر _جميع_ الـ logging channels، فيمكنك استدعاء الدالة `Log::shareContext()`. ستوفّر هذه الدالة المعلومات السياقية لجميع الـ channels المنشأة وأي channels تُنشأ لاحقًا:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AssignRequestId
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $requestId = (string) Str::uuid();

        Log::shareContext([
            'request-id' => $requestId
        ]);

        // ...
    }
}
```

> [!NOTE]
> إذا احتجت إلى مشاركة سياق السجل أثناء معالجة الـ jobs في الـ queue، فيمكنك استخدام [الـ job middleware](/docs/{{version}}/queues#job-middleware).

<a name="writing-to-specific-channels"></a>
### الكتابة في channels محددة

قد ترغب أحيانًا في تسجيل رسالة في channel غير الـ channel الافتراضي لتطبيقك. ويمكنك استخدام الدالة `channel` في الـ facade `Log` لاسترجاع أي channel معرّف في ملف الإعدادات والتسجيل فيه:

```php
use Illuminate\Support\Facades\Log;

Log::channel('slack')->info('Something happened!');
```

وإذا أردت إنشاء logging stack عند الطلب (on-demand) يتكوّن من عدة channels، فيمكنك استخدام الدالة `stack`:

```php
Log::stack(['single', 'slack'])->info('Something happened!');
```

<a name="on-demand-channels"></a>
#### الـ channels عند الطلب

ومن الممكن أيضًا إنشاء channel عند الطلب بتقديم الإعدادات في وقت التشغيل (runtime) دون أن تكون هذه الإعدادات موجودة في ملف الإعدادات `logging` الخاص بتطبيقك. ولتحقيق ذلك، يمكنك تمرير مصفوفة (array) إعدادات إلى الدالة `build` في الـ facade `Log`:

```php
use Illuminate\Support\Facades\Log;

Log::build([
  'driver' => 'single',
  'path' => storage_path('logs/custom.log'),
])->info('Something happened!');
```

وقد ترغب أيضًا في تضمين channel عند الطلب في logging stack عند الطلب. ويمكن تحقيق ذلك بتضمين نسخة (instance) الـ channel عند الطلب في المصفوفة الممرَّرة إلى الدالة `stack`:

```php
use Illuminate\Support\Facades\Log;

$channel = Log::build([
  'driver' => 'single',
  'path' => storage_path('logs/custom.log'),
]);

Log::stack(['slack', $channel])->info('Something happened!');
```

<a name="monolog-channel-customization"></a>
## تخصيص الـ channels في Monolog

<a name="customizing-monolog-for-channels"></a>
### تخصيص Monolog للـ channels

قد تحتاج أحيانًا إلى تحكم كامل في طريقة إعداد Monolog لـ channel موجود. فمثلًا، قد ترغب في إعداد تنفيذ (implementation) مخصص للواجهة `FormatterInterface` الخاصة بـ Monolog للـ channel `single` المضمّن في Laravel.

للبدء، عرّف مصفوفة `tap` في إعدادات الـ channel. ينبغي أن تحتوي المصفوفة `tap` على قائمة بالأصناف (class) التي ستتاح لها فرصة تخصيص نسخة (instance) Monolog (أو «التنصّت» عليها) بعد إنشائها. لا يوجد موقع متعارف عليه لوضع هذه الأصناف، لذا يمكنك إنشاء مجلد داخل تطبيقك لاحتوائها:

```php
'single' => [
    'driver' => 'single',
    'tap' => [App\Logging\CustomizeFormatter::class],
    'path' => storage_path('logs/laravel.log'),
    'level' => env('LOG_LEVEL', 'debug'),
    'replace_placeholders' => true,
],
```

بعد إعداد الخيار `tap` في الـ channel، تكون جاهزًا لتعريف الصنف الذي سيخصّص نسخة Monolog. يحتاج هذا الصنف إلى الدالة `__invoke` فقط، التي تستقبل نسخة `Illuminate\Log\Logger`. تمرّر نسخة `Illuminate\Log\Logger` جميع الاستدعاءات إلى نسخة Monolog الأساسية:

```php
<?php

namespace App\Logging;

use Illuminate\Log\Logger;
use Monolog\Formatter\LineFormatter;

class CustomizeFormatter
{
    /**
     * Customize the given logger instance.
     */
    public function __invoke(Logger $logger): void
    {
        foreach ($logger->getHandlers() as $handler) {
            $handler->setFormatter(new LineFormatter(
                '[%datetime%] %channel%.%level_name%: %message% %context% %extra%'
            ));
        }
    }
}
```

> [!NOTE]
> تُستخرج جميع أصناف «tap» لديك من [الـ service container](/docs/{{version}}/container)، لذا ستُحقن تلقائيًا أي dependencies يتطلبها الـ constructor الخاص بها.

<a name="creating-monolog-handler-channels"></a>
### إنشاء channels لمعالجات Monolog

تحتوي Monolog على مجموعة متنوعة من [المعالجات المتاحة](https://github.com/Seldaek/monolog/tree/main/src/Monolog/Handler)، ولا يضمّ Laravel channel مدمجًا لكل واحد منها. وفي بعض الحالات قد ترغب في إنشاء channel مخصص ليس سوى نسخة (instance) من معالج Monolog محدد لا يوجد له log driver مقابل في Laravel. ويمكن إنشاء هذه الـ channels بسهولة باستخدام الـ driver `monolog`.

عند استخدام الـ driver `monolog`، يُستخدم خيار الإعداد `handler` لتحديد المعالج الذي ستُنشأ نسخة منه. ويمكنك اختياريًا تحديد أي معاملات (parameter) يحتاجها الـ constructor الخاص بالمعالج باستخدام خيار الإعداد `handler_with`:

```php
'logentries' => [
    'driver'  => 'monolog',
    'handler' => Monolog\Handler\SyslogUdpHandler::class,
    'handler_with' => [
        'host' => 'my.logentries.internal.datahubhost.company.com',
        'port' => '10000',
    ],
],
```

<a name="monolog-formatters"></a>
#### منسّقات Monolog

عند استخدام الـ driver `monolog`، سيُستخدم المنسّق `LineFormatter` الخاص بـ Monolog منسّقًا افتراضيًا. ومع ذلك يمكنك تخصيص نوع (type) المنسّق الممرَّر إلى المعالج باستخدام خياري الإعداد `formatter` و`formatter_with`:

```php
'browser' => [
    'driver' => 'monolog',
    'handler' => Monolog\Handler\BrowserConsoleHandler::class,
    'formatter' => Monolog\Formatter\HtmlFormatter::class,
    'formatter_with' => [
        'dateFormat' => 'Y-m-d',
    ],
],
```

وإذا كنت تستخدم معالج Monolog قادرًا على توفير منسّقه الخاص، فيمكنك ضبط قيمة خيار الإعداد `formatter` على `default`:

```php
'newrelic' => [
    'driver' => 'monolog',
    'handler' => Monolog\Handler\NewRelicHandler::class,
    'formatter' => 'default',
],
```

<a name="monolog-processors"></a>
#### معالِجات Monolog المسبقة

يمكن لـ Monolog أيضًا معالجة الرسائل قبل تسجيلها. ويمكنك إنشاء معالِجاتك المسبقة (processors) الخاصة أو استخدام [المعالِجات المسبقة الموجودة التي تقدمها Monolog](https://github.com/Seldaek/monolog/tree/main/src/Monolog/Processor).

وإذا أردت تخصيص المعالِجات المسبقة للـ driver `monolog`، فأضف قيمة الإعداد `processors` إلى إعدادات الـ channel:

```php
'memory' => [
    'driver' => 'monolog',
    'handler' => Monolog\Handler\StreamHandler::class,
    'handler_with' => [
        'stream' => 'php://stderr',
    ],
    'processors' => [
        // Simple syntax...
        Monolog\Processor\MemoryUsageProcessor::class,

        // With options...
        [
            'processor' => Monolog\Processor\PsrLogMessageProcessor::class,
            'with' => ['removeUsedContextFields' => true],
        ],
    ],
],
```

<a name="creating-custom-channels-via-factories"></a>
### إنشاء channels مخصصة عبر الـ factories

إذا أردت تعريف channel مخصص بالكامل تتحكم فيه تحكمًا كاملًا في إنشاء نسخة (instance) Monolog وإعدادها، فيمكنك تحديد نوع (type) الـ driver `custom` في ملف الإعدادات `config/logging.php`. ينبغي أن تتضمن إعداداتك الخيار `via` الذي يحتوي على اسم صنف (class) الـ factory الذي سيُستدعى لإنشاء نسخة Monolog:

```php
'channels' => [
    'example-custom-channel' => [
        'driver' => 'custom',
        'via' => App\Logging\CreateCustomLogger::class,
    ],
],
```

بعد إعداد الـ channel الخاص بالـ driver `custom`، تكون جاهزًا لتعريف الصنف الذي سينشئ نسخة Monolog. يحتاج هذا الصنف إلى دالة `__invoke` واحدة فقط يجب أن تُرجع نسخة مسجِّل Monolog. وستستقبل الدالة مصفوفة (array) إعدادات الـ channels وسيطًا (argument) وحيدًا:

```php
<?php

namespace App\Logging;

use Monolog\Logger;

class CreateCustomLogger
{
    /**
     * Create a custom Monolog instance.
     */
    public function __invoke(array $config): Logger
    {
        return new Logger(/* ... */);
    }
}
```

<a name="tailing-log-messages-using-pail"></a>
## متابعة رسائل السجل باستخدام Pail

كثيرًا ما تحتاج إلى متابعة سجلات تطبيقك (tail) في الوقت الفعلي، مثلًا عند تصحيح مشكلة أو عند مراقبة سجلات تطبيقك بحثًا عن أنواع معينة من الأخطاء.

Laravel Pail هو package يتيح لك الغوص بسهولة في ملفات سجلات تطبيق Laravel مباشرةً من سطر الأوامر. وعلى خلاف الأمر `tail` القياسي، صُمّمت Pail للعمل مع أي log driver، بما في ذلك [Laravel Nightwatch](https://nightwatch.laravel.com) وSentry وFlare. بالإضافة إلى ذلك، توفّر Pail مجموعة من المرشّحات المفيدة لمساعدتك على العثور سريعًا على ما تبحث عنه.

<img src="https://laravel.com/img/docs/pail-example.png">

<a name="pail-installation"></a>
### التثبيت

> [!WARNING]
> يتطلب Laravel Pail امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php).

للبدء، ثبّت Pail في مشروعك باستخدام مدير الـ packages Composer:

```shell
composer require --dev laravel/pail
```

<a name="pail-usage"></a>
### الاستخدام

لبدء متابعة السجلات، شغّل الأمر `pail`:

```shell
php artisan pail
```

ولزيادة تفصيل المخرجات وتجنّب الاقتطاع (…)، استخدم الخيار `-v`:

```shell
php artisan pail -v
```

وللحصول على أقصى قدر من التفصيل وعرض الـ stack traces الخاصة بالاستثناءات (exception)، استخدم الخيار `-vv`:

```shell
php artisan pail -vv
```

ولإيقاف متابعة السجلات، اضغط `Ctrl+C` في أي وقت.

<a name="pail-filtering-logs"></a>
### تصفية السجلات

<a name="pail-filtering-logs-filter-option"></a>
#### `--filter`

يمكنك استخدام الخيار `--filter` لتصفية السجلات بحسب نوعها وملفها ورسالتها ومحتوى الـ stack trace:

```shell
php artisan pail --filter="QueryException"
```

<a name="pail-filtering-logs-message-option"></a>
#### `--message`

ولتصفية السجلات بحسب رسالتها فقط، يمكنك استخدام الخيار `--message`:

```shell
php artisan pail --message="User created"
```

<a name="pail-filtering-logs-level-option"></a>
#### `--level`

يمكن استخدام الخيار `--level` لتصفية السجلات بحسب [مستوى السجل](#log-levels):

```shell
php artisan pail --level=error
```

<a name="pail-filtering-logs-user-option"></a>
#### `--user`

ولقصر العرض على السجلات التي كُتبت أثناء مصادقة (authentication) مستخدم معيّن، يمكنك تقديم معرّف المستخدم إلى الخيار `--user`:

```shell
php artisan pail --user=1
```
