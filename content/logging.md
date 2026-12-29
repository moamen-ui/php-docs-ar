# التسجيل

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [مشغّلات القنوات المتاحة](#available-channel-drivers)
    - [المتطلبات المسبقة للقنوات](#channel-prerequisites)
    - [تسجيل تحذيرات الميزات المهملة](#logging-deprecation-warnings)
- [بناء مكدّسات السجل](#building-log-stacks)
- [كتابة رسائل السجل](#writing-log-messages)
    - [المعلومات السياقية](#contextual-information)
    - [الكتابة في قنوات محددة](#writing-to-specific-channels)
- [تخصيص قنوات Monolog](#monolog-channel-customization)
    - [تخصيص Monolog للقنوات](#customizing-monolog-for-channels)
    - [إنشاء قنوات معالجات Monolog](#creating-monolog-handler-channels)
    - [إنشاء قنوات مخصصة عبر المصانع](#creating-custom-channels-via-factories)
- [متابعة رسائل السجل باستخدام Pail](#tailing-log-messages-using-pail)
    - [التثبيت](#pail-installation)
    - [الاستخدام](#pail-usage)
    - [تصفية السجلات](#pail-filtering-logs)

<a name="introduction"></a>
## مقدمة

لمساعدتك على معرفة المزيد عمّا يحدث داخل تطبيقك، يوفّر Laravel خدمات تسجيل (logging) قوية تتيح لك تسجيل الرسائل في ملفات وفي سجل أخطاء النظام، بل وفي Slack أيضًا لإشعار فريقك بأكمله.

يعتمد التسجيل في Laravel على «القنوات» (channels). تمثّل كل قناة طريقة محددة لكتابة معلومات السجل. فعلى سبيل المثال، تكتب القناة `single` ملفات السجل في ملف سجل واحد، بينما ترسل القناة `slack` رسائل السجل إلى Slack. ويمكن كتابة رسائل السجل في عدة قنوات بحسب درجة خطورتها.

خلف الكواليس، يستخدم Laravel مكتبة [Monolog](https://github.com/Seldaek/monolog) التي تدعم مجموعة متنوعة من معالجات السجل القوية. ويجعل Laravel إعداد هذه المعالجات أمرًا في غاية السهولة، مما يتيح لك المزج بينها لتخصيص طريقة معالجة السجلات في تطبيقك.

<a name="configuration"></a>
## الإعدادات

توجد جميع خيارات الإعدادات التي تتحكم في سلوك التسجيل في تطبيقك داخل ملف الإعدادات `config/logging.php`. يتيح لك هذا الملف إعداد قنوات السجل في تطبيقك، لذا احرص على مراجعة كل قناة من القنوات المتاحة وخياراتها. وسنستعرض أدناه بعض الخيارات الشائعة.

افتراضيًا، سيستخدم Laravel القناة `stack` عند تسجيل الرسائل. وتُستخدم القناة `stack` لتجميع عدة قنوات سجل في قناة واحدة. لمزيد من المعلومات حول بناء المكدّسات (stacks)، اطّلع على [التوثيق أدناه](#building-log-stacks).

<a name="available-channel-drivers"></a>
### مشغّلات القنوات المتاحة

تعمل كل قناة سجل بواسطة «مشغّل» (driver). يحدّد المشغّل كيفية تسجيل رسالة السجل فعليًا ومكان تسجيلها. مشغّلات قنوات السجل التالية متاحة في كل تطبيق Laravel. ويوجد في ملف الإعدادات `config/logging.php` الخاص بتطبيقك إدخال لمعظم هذه المشغّلات، لذا احرص على مراجعة هذا الملف لتتعرّف على محتواه:

<div class="overflow-auto">

| الاسم         | الوصف                                                                |
| ------------ | -------------------------------------------------------------------- |
| `custom`     | مشغّل يستدعي مصنعًا (factory) محددًا لإنشاء قناة.                      |
| `daily`      | مشغّل Monolog قائم على `RotatingFileHandler` يدوّر الملف يوميًا.        |
| `monthly`    | مشغّل Monolog قائم على `RotatingFileHandler` يدوّر الملف شهريًا.        |
| `errorlog`   | مشغّل Monolog قائم على `ErrorLogHandler`.                             |
| `monolog`    | مشغّل مصنع Monolog يمكنه استخدام أي معالج Monolog مدعوم.                |
| `single`     | قناة سجل قائمة على ملف واحد أو مسار واحد (`StreamHandler`).            |
| `slack`      | مشغّل Monolog قائم على `SlackWebhookHandler`.                         |
| `stack`      | غلاف (wrapper) لتسهيل إنشاء قنوات «متعددة القنوات».                    |
| `syslog`     | مشغّل Monolog قائم على `SyslogHandler`.                               |

</div>

> [!NOTE]
> اطّلع على التوثيق الخاص بـ[التخصيص المتقدم للقنوات](#monolog-channel-customization) لمعرفة المزيد عن المشغّلين `monolog` و`custom`.

<a name="configuring-the-channel-name"></a>
#### إعداد اسم القناة

افتراضيًا، تُنشأ نسخة Monolog باستخدام «اسم قناة» يطابق البيئة الحالية، مثل `production` أو `local`. ولتغيير هذه القيمة، يمكنك إضافة الخيار `name` إلى إعدادات قناتك:

```php
'stack' => [
    'driver' => 'stack',
    'name' => 'channel-name',
    'channels' => ['single', 'slack'],
],
```

<a name="channel-prerequisites"></a>
### المتطلبات المسبقة للقنوات

<a name="configuring-the-single-daily-and-monthly-channels"></a>
#### إعداد القنوات Single وDaily وMonthly

للقنوات `single` و`daily` و`monthly` ثلاثة خيارات إعداد اختيارية: `bubble` و`permission` و`locking`.

<div class="overflow-auto">

| الاسم         | الوصف                                                                   | الافتراضي |
| ------------ | ----------------------------------------------------------------------- | ------- |
| `bubble`     | يحدّد ما إذا كان ينبغي أن تنتقل الرسائل إلى القنوات الأخرى بعد معالجتها.   | `true`  |
| `locking`    | محاولة قفل ملف السجل قبل الكتابة فيه.                                    | `false` |
| `permission` | صلاحيات ملف السجل.                                                       | `0644`  |

</div>

بالإضافة إلى ذلك، يمكن إعداد سياسة الاحتفاظ بالسجلات للقناتين `daily` و`monthly` عبر خيار الإعداد `max_files`. كما يمكن استخدام متغير البيئة `LOG_DAILY_DAYS` لإعداد مدة الاحتفاظ بالسجلات للقناة `daily`.

<a name="configuring-the-papertrail-channel"></a>
#### إعداد قناة Papertrail

تتطلب القناة `papertrail` خياري الإعداد `host` و`port`. ويمكن تعريفهما عبر متغيري البيئة `PAPERTRAIL_URL` و`PAPERTRAIL_PORT`. ويمكنك الحصول على هاتين القيمتين من [Papertrail](https://help.papertrailapp.com/kb/configuration/configuring-centralized-logging-from-php-apps/#send-events-from-php-app).

<a name="configuring-the-slack-channel"></a>
#### إعداد قناة Slack

تتطلب القناة `slack` خيار الإعداد `url`. ويمكن تعريف هذه القيمة عبر متغير البيئة `LOG_SLACK_WEBHOOK_URL`. ويجب أن يطابق رابط URL هذا رابط URL الخاص بـ[webhook وارد](https://slack.com/apps/A0F7XDUAZ-incoming-webhooks) (incoming webhook) أعددته لفريقك في Slack.

افتراضيًا، لن يتلقى Slack إلا السجلات من المستوى `critical` وما فوقه؛ ومع ذلك يمكنك تعديل ذلك باستخدام متغير البيئة `LOG_LEVEL` أو بتعديل خيار الإعداد `level` داخل مصفوفة إعدادات قناة سجل Slack.

<a name="logging-deprecation-warnings"></a>
### تسجيل تحذيرات الميزات المهملة

كثيرًا ما تُنبّه PHP وLaravel والمكتبات الأخرى مستخدميها إلى أن بعض ميزاتها أصبحت مهملة (deprecated) وستُزال في إصدار مستقبلي. وإذا أردت تسجيل تحذيرات الإهمال هذه، فيمكنك تحديد قناة السجل `deprecations` التي تفضّلها باستخدام متغير البيئة `LOG_DEPRECATIONS_CHANNEL`، أو داخل ملف الإعدادات `config/logging.php` الخاص بتطبيقك:

```php
'deprecations' => [
    'channel' => env('LOG_DEPRECATIONS_CHANNEL', 'null'),
    'trace' => env('LOG_DEPRECATIONS_TRACE', false),
],

'channels' => [
    // ...
]
```

أو يمكنك تعريف قناة سجل باسم `deprecations`. وإذا وُجدت قناة سجل بهذا الاسم، فستُستخدم دائمًا لتسجيل تحذيرات الإهمال:

```php
'channels' => [
    'deprecations' => [
        'driver' => 'single',
        'path' => storage_path('logs/php-deprecation-warnings.log'),
    ],
],
```

<a name="building-log-stacks"></a>
## بناء مكدّسات السجل

كما ذُكر سابقًا، يتيح لك المشغّل `stack` دمج عدة قنوات في قناة سجل واحدة للتسهيل. ولتوضيح كيفية استخدام مكدّسات السجل، لنلقِ نظرة على مثال لإعدادات قد تراها في تطبيق في بيئة الإنتاج:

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

لنحلّل هذه الإعدادات. أولًا، لاحظ أن القناة `stack` تجمع قناتين أخريين عبر الخيار `channels`، وهما `syslog` و`slack`. لذلك عند تسجيل الرسائل ستتاح لكلتا القناتين فرصة تسجيل الرسالة. غير أن تسجيل هاتين القناتين للرسالة فعليًا قد يتحدد، كما سنرى أدناه، بحسب خطورة الرسالة / «مستواها».

<a name="log-levels"></a>
#### مستويات السجل

لاحظ خيار الإعداد `level` الموجود في إعدادات القناتين `syslog` و`slack` في المثال أعلاه. يحدّد هذا الخيار الحد الأدنى من «المستوى» الذي يجب أن تكون عليه الرسالة لكي تسجّلها القناة. تقدّم مكتبة Monolog، التي تعمل بها خدمات التسجيل في Laravel، جميع مستويات السجل المعرّفة في [مواصفات RFC 5424](https://tools.ietf.org/html/rfc5424). وهذه المستويات بترتيب تنازلي للخطورة هي: **emergency** و**alert** و**critical** و**error** و**warning** و**notice** و**info** و**debug**.

لنفترض الآن أننا سجّلنا رسالة باستخدام التابع `debug`:

```php
Log::debug('An informational message.');
```

بحسب إعداداتنا، ستكتب القناة `syslog` الرسالة في سجل النظام؛ أما رسالة الخطأ فلن تُرسل إلى Slack لأنها ليست من المستوى `critical` أو أعلى. لكن إذا سجّلنا رسالة من المستوى `emergency`، فستُرسل إلى كل من سجل النظام وSlack لأن المستوى `emergency` أعلى من الحد الأدنى للمستوى في القناتين:

```php
Log::emergency('The system is down!');
```

<a name="writing-log-messages"></a>
## كتابة رسائل السجل

يمكنك كتابة المعلومات في السجلات باستخدام [الواجهة الساكنة](/docs/{{version}}/facades) (facade) `Log`. وكما ذُكر سابقًا، يوفّر المسجِّل مستويات التسجيل الثمانية المعرّفة في [مواصفات RFC 5424](https://tools.ietf.org/html/rfc5424): **emergency** و**alert** و**critical** و**error** و**warning** و**notice** و**info** و**debug**:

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

ويمكنك استدعاء أي من هذه التوابع لتسجيل رسالة بالمستوى المقابل. افتراضيًا، ستُكتب الرسالة في قناة السجل الافتراضية كما هي مُعدّة في ملف الإعدادات `logging`:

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

يمكن تمرير مصفوفة من البيانات السياقية إلى توابع التسجيل. وستُنسَّق هذه البيانات السياقية وتُعرض مع رسالة السجل:

```php
use Illuminate\Support\Facades\Log;

Log::info('User {id} failed to login.', ['id' => $user->id]);
```

وقد ترغب أحيانًا في تحديد بعض المعلومات السياقية التي ينبغي تضمينها في جميع إدخالات السجل اللاحقة في قناة معيّنة. فمثلًا، قد ترغب في تسجيل معرّف الطلب المرتبط بكل طلب وارد إلى تطبيقك. ولتحقيق ذلك يمكنك استدعاء التابع `withContext` في الواجهة الساكنة `Log`:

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

وإذا أردت مشاركة المعلومات السياقية عبر _جميع_ قنوات التسجيل، فيمكنك استدعاء التابع `Log::shareContext()`. سيوفّر هذا التابع المعلومات السياقية لجميع القنوات المنشأة وأي قنوات تُنشأ لاحقًا:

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
> إذا احتجت إلى مشاركة سياق السجل أثناء معالجة المهام (jobs) الموضوعة في قائمة الانتظار، فيمكنك استخدام [البرمجية الوسيطة للمهام](/docs/{{version}}/queues#job-middleware) (job middleware).

<a name="writing-to-specific-channels"></a>
### الكتابة في قنوات محددة

قد ترغب أحيانًا في تسجيل رسالة في قناة غير القناة الافتراضية لتطبيقك. ويمكنك استخدام التابع `channel` في الواجهة الساكنة `Log` لاسترجاع أي قناة معرّفة في ملف الإعدادات والتسجيل فيها:

```php
use Illuminate\Support\Facades\Log;

Log::channel('slack')->info('Something happened!');
```

وإذا أردت إنشاء مكدّس تسجيل عند الطلب (on-demand) يتكوّن من عدة قنوات، فيمكنك استخدام التابع `stack`:

```php
Log::stack(['single', 'slack'])->info('Something happened!');
```

<a name="on-demand-channels"></a>
#### القنوات عند الطلب

ومن الممكن أيضًا إنشاء قناة عند الطلب بتقديم الإعدادات أثناء التشغيل دون أن تكون هذه الإعدادات موجودة في ملف الإعدادات `logging` الخاص بتطبيقك. ولتحقيق ذلك، يمكنك تمرير مصفوفة إعدادات إلى التابع `build` في الواجهة الساكنة `Log`:

```php
use Illuminate\Support\Facades\Log;

Log::build([
  'driver' => 'single',
  'path' => storage_path('logs/custom.log'),
])->info('Something happened!');
```

وقد ترغب أيضًا في تضمين قناة عند الطلب في مكدّس تسجيل عند الطلب. ويمكن تحقيق ذلك بتضمين نسخة قناتك عند الطلب في المصفوفة الممرَّرة إلى التابع `stack`:

```php
use Illuminate\Support\Facades\Log;

$channel = Log::build([
  'driver' => 'single',
  'path' => storage_path('logs/custom.log'),
]);

Log::stack(['slack', $channel])->info('Something happened!');
```

<a name="monolog-channel-customization"></a>
## تخصيص قنوات Monolog

<a name="customizing-monolog-for-channels"></a>
### تخصيص Monolog للقنوات

قد تحتاج أحيانًا إلى تحكم كامل في طريقة إعداد Monolog لقناة موجودة. فمثلًا، قد ترغب في إعداد تنفيذ (implementation) مخصص للواجهة `FormatterInterface` الخاصة بـMonolog للقناة `single` المضمّنة في Laravel.

للبدء، عرّف مصفوفة `tap` في إعدادات القناة. ينبغي أن تحتوي المصفوفة `tap` على قائمة بالأصناف التي ستتاح لها فرصة تخصيص نسخة Monolog (أو «التنصّت» عليها) بعد إنشائها. لا يوجد موقع متعارف عليه لوضع هذه الأصناف، لذا يمكنك إنشاء مجلد داخل تطبيقك لاحتوائها:

```php
'single' => [
    'driver' => 'single',
    'tap' => [App\Logging\CustomizeFormatter::class],
    'path' => storage_path('logs/laravel.log'),
    'level' => env('LOG_LEVEL', 'debug'),
    'replace_placeholders' => true,
],
```

بعد إعداد الخيار `tap` في قناتك، تكون جاهزًا لتعريف الصنف الذي سيخصّص نسخة Monolog. يحتاج هذا الصنف إلى تابع واحد فقط هو `__invoke`، الذي يستقبل نسخة `Illuminate\Log\Logger`. تمرّر نسخة `Illuminate\Log\Logger` جميع استدعاءات التوابع إلى نسخة Monolog الأساسية:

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
> تستخرج [حاوية الخدمات](/docs/{{version}}/container) (service container) جميع أصناف «tap» لديك، لذا ستُحقن تلقائيًا أي تبعيات تتطلبها الدالة البانية (constructor).

<a name="creating-monolog-handler-channels"></a>
### إنشاء قنوات معالجات Monolog

تحتوي Monolog على مجموعة متنوعة من [المعالجات المتاحة](https://github.com/Seldaek/monolog/tree/main/src/Monolog/Handler)، ولا يضمّ Laravel قناة مدمجة لكل واحد منها. وفي بعض الحالات قد ترغب في إنشاء قناة مخصصة ليست سوى نسخة من معالج Monolog محدد لا يوجد له مشغّل سجل مقابل في Laravel. ويمكن إنشاء هذه القنوات بسهولة باستخدام المشغّل `monolog`.

عند استخدام المشغّل `monolog`، يُستخدم خيار الإعداد `handler` لتحديد المعالج الذي ستُنشأ نسخة منه. ويمكنك اختياريًا تحديد أي معاملات تحتاجها الدالة البانية للمعالج باستخدام خيار الإعداد `handler_with`:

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

عند استخدام المشغّل `monolog`، سيُستخدم المنسّق `LineFormatter` الخاص بـMonolog منسّقًا افتراضيًا. ومع ذلك يمكنك تخصيص نوع المنسّق الممرَّر إلى المعالج باستخدام خياري الإعداد `formatter` و`formatter_with`:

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

يمكن لـMonolog أيضًا معالجة الرسائل قبل تسجيلها. ويمكنك إنشاء معالِجاتك المسبقة (processors) الخاصة أو استخدام [المعالِجات المسبقة الموجودة التي تقدمها Monolog](https://github.com/Seldaek/monolog/tree/main/src/Monolog/Processor).

وإذا أردت تخصيص المعالِجات المسبقة لمشغّل `monolog`، فأضف قيمة الإعداد `processors` إلى إعدادات قناتك:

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
### إنشاء قنوات مخصصة عبر المصانع

إذا أردت تعريف قناة مخصصة بالكامل تتحكم فيها تحكمًا كاملًا في إنشاء نسخة Monolog وإعدادها، فيمكنك تحديد نوع المشغّل `custom` في ملف الإعدادات `config/logging.php`. ينبغي أن تتضمن إعداداتك الخيار `via` الذي يحتوي على اسم صنف المصنع الذي سيُستدعى لإنشاء نسخة Monolog:

```php
'channels' => [
    'example-custom-channel' => [
        'driver' => 'custom',
        'via' => App\Logging\CreateCustomLogger::class,
    ],
],
```

بعد إعداد قناة المشغّل `custom`، تكون جاهزًا لتعريف الصنف الذي سينشئ نسخة Monolog. يحتاج هذا الصنف إلى تابع `__invoke` واحد فقط يجب أن يُرجع نسخة مسجِّل Monolog. وسيستقبل التابع مصفوفة إعدادات القنوات وسيطًا وحيدًا:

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

Laravel Pail حزمة تتيح لك الغوص بسهولة في ملفات سجلات تطبيق Laravel مباشرةً من سطر الأوامر. وعلى خلاف الأمر `tail` القياسي، صُمّمت Pail للعمل مع أي مشغّل سجل، بما في ذلك [Laravel Nightwatch](https://nightwatch.laravel.com) وSentry وFlare. بالإضافة إلى ذلك، توفّر Pail مجموعة من المرشّحات المفيدة لمساعدتك على العثور سريعًا على ما تبحث عنه.

<img src="https://laravel.com/img/docs/pail-example.png">

<a name="pail-installation"></a>
### التثبيت

> [!WARNING]
> تتطلب Laravel Pail امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php).

للبدء، ثبّت Pail في مشروعك باستخدام مدير الحزم Composer:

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

وللحصول على أقصى قدر من التفصيل وعرض تتبّعات المكدّس (stack traces) للاستثناءات، استخدم الخيار `-vv`:

```shell
php artisan pail -vv
```

ولإيقاف متابعة السجلات، اضغط `Ctrl+C` في أي وقت.

<a name="pail-filtering-logs"></a>
### تصفية السجلات

<a name="pail-filtering-logs-filter-option"></a>
#### `--filter`

يمكنك استخدام الخيار `--filter` لتصفية السجلات بحسب نوعها وملفها ورسالتها ومحتوى تتبّع المكدّس:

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

ولقصر العرض على السجلات التي كُتبت أثناء مصادقة مستخدم معيّن، يمكنك تقديم معرّف المستخدم إلى الخيار `--user`:

```shell
php artisan pail --user=1
```
