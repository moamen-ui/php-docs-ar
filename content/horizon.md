# Laravel Horizon

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
    - [تفويض الوصول إلى لوحة التحكم](#dashboard-authorization)
    - [الحد الأقصى لمحاولات الـ job](#max-job-attempts)
    - [الـ timeout للـ job](#job-timeout)
    - [الـ backoff للـ job](#job-backoff)
    - [خيارات أخرى للـ workers](#other-worker-options)
    - [الـ jobs المكتومة](#silenced-jobs)
- [استراتيجيات الموازنة](#balancing-strategies)
    - [الموازنة التلقائية](#auto-balancing)
    - [الموازنة البسيطة](#simple-balancing)
    - [دون موازنة](#no-balancing)
- [ترقية Horizon](#upgrading-horizon)
- [تشغيل Horizon](#running-horizon)
    - [نشر Horizon](#deploying-horizon)
- [الوسوم](#tags)
- [الإشعارات](#notifications)
- [المقاييس](#metrics)
- [حذف الـ jobs الفاشلة](#deleting-failed-jobs)
- [تفريغ الـ jobs من الـ queues](#clearing-jobs-from-queues)

<a name="introduction"></a>
## مقدمة

> [!NOTE]
> قبل التعمّق في Laravel Horizon، ينبغي أن تتعرف على [خدمات الـ queue](/docs/{{version}}/queues) الأساسية في Laravel. يعزّز Horizon الـ queue في Laravel بميزات إضافية قد تبدو مربكة إن لم تكن مطلعًا مسبقًا على ميزات الـ queue الأساسية التي يوفرها Laravel.

يوفّر [Laravel Horizon](https://github.com/laravel/horizon) لوحة تحكم جميلة وإعدادات قائمة على الشيفرة لـ[Redis queues](/docs/{{version}}/queues) في تطبيقات Laravel. ويتيح لك Horizon مراقبة المقاييس الرئيسية لنظام الـ queue بسهولة، مثل معدل إنجاز الـ jobs (throughput) ووقت تشغيلها (runtime) وإخفاقاتها.

عند استخدام Horizon، تُخزَّن جميع إعدادات الـ queue workers في ملف إعدادات واحد وبسيط. وبتعريف إعدادات الـ workers في ملف خاضع للتحكم بالإصدارات، يمكنك بسهولة تغيير عدد الـ queue workers في تطبيقك أو تعديل إعداداتها عند نشره.

<img src="https://laravel.com/img/docs/horizon-example.png">

<a name="installation"></a>
## التثبيت

> [!WARNING]
> يتطلب Laravel Horizon استخدام [Redis](https://redis.io) لتشغيل الـ queue. لذا تأكد من ضبط اتصال الـ queue على `redis` في ملف الإعدادات `config/queue.php` في تطبيقك. وHorizon غير متوافق مع Redis Cluster حاليًا.

يمكنك تثبيت Horizon في مشروعك باستخدام مدير الـ packages Composer:

```shell
composer require laravel/horizon
```

بعد تثبيت Horizon، انشر أصوله باستخدام أمر Artisan `horizon:install`:

```shell
php artisan horizon:install
```

<a name="configuration"></a>
### الإعدادات

بعد نشر أصول Horizon، سيوجد ملف إعداداته الرئيسي في `config/horizon.php`. يتيح لك ملف الإعدادات هذا ضبط خيارات الـ queue workers في تطبيقك. ويتضمن كل خيار وصفًا لغرضه، فاحرص على استكشاف هذا الملف بدقة.

> [!WARNING]
> يستخدم Horizon داخليًا اتصال Redis باسم `horizon`. اسم اتصال Redis هذا محجوز، ولا ينبغي تعيينه لاتصال Redis آخر في ملف الإعدادات `database.php` ولا استخدامه قيمةً للخيار `use` في ملف الإعدادات `horizon.php`.

<a name="content-security-policy-csp-nonce"></a>
#### قيمة nonce لسياسة أمان المحتوى

إذا أردت استخدام [السمة (attribute) nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/nonce) على وسوم script وstyle المستخدمة في الـ views الخاصة بـ Horizon ضمن [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) (Content Security Policy)، فيمكنك استخدام الدالة `Horizon::cspNonce` لتحديد قيمة nonce المستخدمة. وينبغي عادةً استدعاء هذه الدالة داخل middleware ليُعيَّن nonce جديد لكل طلب (request):

```php
use Closure;
use Illuminate\Http\Request;
use Laravel\Horizon\Horizon;
use Symfony\Component\HttpFoundation\Response;

public function handle(Request $request, Closure $next): Response
{
    Horizon::cspNonce('csp-nonce');

    return $next($request);
}
```

ويمكنك إضافة هذا الـ middleware إلى الخيار `middleware` في ملف الإعدادات `config/horizon.php` في تطبيقك:

```php
'middleware' => [
    'web',
    App\Http\Middleware\AddHorizonCspNonce::class,
],
```

<a name="environments"></a>
#### البيئات

بعد التثبيت، ينبغي أن تتعرف على خيار الإعدادات الرئيسي في Horizon، وهو `environments`. هذا الخيار مصفوفة (array) من البيئات التي يعمل عليها تطبيقك، ويحدد خيارات عمليات الـ workers لكل بيئة. افتراضيًا، يحتوي هذا الإدخال على بيئتي `production` و`local`. ومع ذلك، يمكنك إضافة بيئات أخرى حسب الحاجة:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            'maxProcesses' => 10,
            'balanceMaxShift' => 1,
            'balanceCooldown' => 3,
        ],
    ],

    'local' => [
        'supervisor-1' => [
            'maxProcesses' => 3,
        ],
    ],
],
```

ويمكنك أيضًا تعريف بيئة بمحرف بديل (wildcard) هي `*`، وتُستخدم عندما لا توجد أي بيئة مطابقة أخرى:

```php
'environments' => [
    // ...

    '*' => [
        'supervisor-1' => [
            'maxProcesses' => 3,
        ],
    ],
],
```

عند تشغيل Horizon، سيستخدم خيارات إعدادات عمليات الـ workers الخاصة بالبيئة التي يعمل عليها تطبيقك. وتُحدَّد البيئة عادةً بقيمة [متغير البيئة](/docs/{{version}}/configuration#determining-the-current-environment) `APP_ENV`. فعلى سبيل المثال، تُضبط بيئة `local` الافتراضية في Horizon لتشغيل ثلاث عمليات للـ workers وموازنة عدد عمليات الـ workers المخصصة لكل queue تلقائيًا. أما بيئة `production` الافتراضية فتُضبط لتشغيل 10 عمليات للـ workers كحد أقصى وموازنة عدد عمليات الـ workers المخصصة لكل queue تلقائيًا.

> [!WARNING]
> تأكد من أن الجزء `environments` في ملف إعدادات `horizon` يحتوي على إدخال لكل [بيئة](/docs/{{version}}/configuration#environment-configuration) تنوي تشغيل Horizon عليها.

<a name="supervisors"></a>
#### المشرفون

كما ترى في ملف الإعدادات الافتراضي لـ Horizon، يمكن أن تحتوي كل بيئة على «مشرف» (supervisor) واحد أو أكثر. افتراضيًا، يعرّف ملف الإعدادات هذا المشرف باسم `supervisor-1`؛ ومع ذلك، يمكنك تسمية مشرفيك بما تشاء. ويتولى كل مشرف مهمة «الإشراف» على مجموعة من عمليات الـ workers، ويهتم بموازنة هذه العمليات بين الـ queues.

يمكنك إضافة مشرفين آخرين إلى بيئة معيّنة إذا أردت تعريف مجموعة جديدة من عمليات الـ workers تعمل في تلك البيئة. وقد تفعل ذلك إذا أردت تحديد استراتيجية موازنة أو عدد عمليات مختلفين لـ queue معيّن يستخدمه تطبيقك.

<a name="maintenance-mode"></a>
#### وضع الصيانة

عندما يكون تطبيقك في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لن يعالج Horizon الـ jobs الموضوعة في الـ queue ما لم يُضبط الخيار `force` الخاص بالمشرف على `true` في ملف إعدادات Horizon:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'force' => true,
        ],
    ],
],
```

<a name="default-values"></a>
#### القيم الافتراضية

ستلاحظ في ملف الإعدادات الافتراضي لـ Horizon خيارًا باسم `defaults`. يحدد هذا الخيار القيم الافتراضية لـ[المشرفين](#supervisors) في تطبيقك. وتُدمج قيم إعدادات المشرف الافتراضية في إعدادات المشرف لكل بيئة، مما يتيح لك تجنّب التكرار غير الضروري عند تعريف مشرفيك.

<a name="dashboard-authorization"></a>
### تفويض الوصول إلى لوحة التحكم

يمكن الوصول إلى لوحة تحكم Horizon عبر الـ route `/horizon`. افتراضيًا، لن تتمكن من الوصول إلى هذه اللوحة إلا في بيئة `local`. ومع ذلك، يوجد في الملف `app/Providers/HorizonServiceProvider.php` تعريف [gate للتفويض (authorization)](/docs/{{version}}/authorization#gates). يتحكم هذا الـ gate في الوصول إلى Horizon في البيئات **غير المحلية**. ويمكنك تعديل هذا الـ gate حسب الحاجة لتقييد الوصول إلى تثبيت Horizon لديك:

```php
/**
 * Register the Horizon gate.
 *
 * This gate determines who can access Horizon in non-local environments.
 */
protected function gate(): void
{
    Gate::define('viewHorizon', function (User $user) {
        return in_array($user->email, [
            'taylor@laravel.com',
        ]);
    });
}
```

<a name="alternative-authentication-strategies"></a>
#### استراتيجيات مصادقة بديلة

تذكّر أن Laravel يحقن المستخدم المصادَق عليه تلقائيًا في الـ closure الخاص بالـ gate. وإذا كان تطبيقك يوفّر حماية Horizon بطريقة أخرى، مثل تقييد عناوين IP، فقد لا يحتاج مستخدمو Horizon إلى «تسجيل الدخول». لذلك ستحتاج إلى تغيير توقيع الـ closure `function (User $user)` أعلاه إلى `function (User $user = null)` لإجبار Laravel على عدم اشتراط المصادقة (authentication).

<a name="max-job-attempts"></a>
### الحد الأقصى لمحاولات الـ job

> [!NOTE]
> قبل ضبط هذه الخيارات بدقة، تأكد من إلمامك بـ[خدمات الـ queue](/docs/{{version}}/queues#max-job-attempts-and-timeout) الافتراضية في Laravel ومفهوم «المحاولات» (attempts).

يمكنك تحديد الحد الأقصى لعدد المحاولات التي يمكن أن يستهلكها الـ job ضمن إعدادات المشرف:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'tries' => 10,
        ],
    ],
],
```

> [!NOTE]
> هذا الخيار مشابه للخيار `--tries` عند استخدام أمر Artisan لمعالجة الـ queues.

يُعدّ ضبط الخيار `tries` أمرًا أساسيًا عند استخدام الـ middleware مثل `WithoutOverlapping` أو `RateLimited` لأنها تستهلك المحاولات. وللتعامل مع ذلك، اضبط قيمة الإعداد `tries` إما على مستوى المشرف أو بتعريف الخاصية `$tries` في صنف (class) الـ job.

وإذا لم تضبط الخيار `tries`، فإن Horizon يستخدم محاولة واحدة افتراضيًا، ما لم يعرّف صنف الـ job الخاصية `$tries`، إذ تكون لها الأولوية على إعدادات Horizon.

ويسمح ضبط `tries` أو `$tries` على 0 بعدد غير محدود من المحاولات، وهو مثالي عندما يكون عدد المحاولات غير مؤكد. ولمنع الإخفاقات اللانهائية، يمكنك تحديد عدد الاستثناءات (exception) المسموح بها بضبط الخاصية `$maxExceptions` في صنف الـ job.

<a name="job-timeout"></a>
### الـ timeout للـ job

وبالمثل، يمكنك ضبط قيمة `timeout` على مستوى المشرف، وهي تحدد عدد الثواني التي يمكن أن تشغّل فيها عملية الـ worker الـ job قبل إنهائها قسرًا. وبعد إنهائها، ستُعاد محاولة الـ job أو سيُعلَّم بأنه فاشل، بحسب إعدادات الـ queue لديك:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'timeout' => 60,
        ],
    ],
],
```

> [!WARNING]
> عند استخدام استراتيجية الموازنة `auto`، سيعدّ Horizon الـ workers التي لا تزال تعمل «عالقة» ويُنهيها قسرًا بعد انتهاء الـ timeout الخاص بـ Horizon أثناء تقليص عدد الـ workers. احرص دائمًا على أن يكون الـ timeout الخاص بـ Horizon أكبر من أي timeout على مستوى الـ job، وإلا فقد تُنهى الـ jobs أثناء تنفيذها. بالإضافة إلى ذلك، ينبغي أن تكون قيمة `timeout` دائمًا أقصر بعدة ثوانٍ على الأقل من قيمة `retry_after` المعرَّفة في ملف الإعدادات `config/queue.php`. وإلا فقد تُعالَج الـ jobs مرتين.

<a name="job-backoff"></a>
### الـ backoff للـ job

يمكنك تعريف القيمة `backoff` على مستوى المشرف لتحديد المدة التي ينتظرها Horizon قبل إعادة محاولة الـ job الذي واجه استثناءً (exception) غير معالَج:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'backoff' => 10,
        ],
    ],
],
```

ويمكنك أيضًا ضبط backoff «أسّي» باستخدام مصفوفة (array) للقيمة `backoff`. في هذا المثال، ستكون مهلة إعادة المحاولة ثانية واحدة قبل إعادة المحاولة الأولى، و5 ثوانٍ قبل الثانية، و10 ثوانٍ قبل الثالثة، و10 ثوانٍ قبل كل إعادة محاولة لاحقة إذا بقيت محاولات متاحة:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'backoff' => [1, 5, 10],
        ],
    ],
],
```

<a name="other-worker-options"></a>
### خيارات أخرى للـ workers

بالإضافة إلى `tries` و`timeout` و`backoff`، يقبل كل مشرف عدة خيارات أخرى تتحكم في سلوك عمليات الـ workers التابعة له ومتى يُعاد تشغيلها تلقائيًا. وإعادة تشغيل الـ workers دوريًا ممارسة جيدة للعمليات طويلة التشغيل، لأنها تساعد في الحماية من تسرّب الذاكرة:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'memory' => 128,
            'maxJobs' => 1000,
            'maxTime' => 3600,
            'sleep' => 3,
            'rest' => 0,
            'nice' => 0,
        ],
    ],
],
```

<div class="content-list" markdown="1">

- يحدد `memory` الحد الأقصى لمقدار الذاكرة، بالميغابايت، الذي يمكن أن تستهلكه عملية worker واحدة قبل إعادة تشغيلها. وقيمته افتراضيًا `128`.
- يحدد `maxJobs` عدد الـ jobs التي ينبغي أن يعالجها الـ worker قبل إعادة تشغيله. وتعني القيمة `0` أن الـ workers لا يُعاد تشغيلها بحسب عدد الـ jobs المعالَجة. وقيمته افتراضيًا `0`.
- يحدد `maxTime` عدد الثواني التي ينبغي أن يعملها الـ worker قبل إعادة تشغيله. وتعني القيمة `0` أن الـ workers لا يُعاد تشغيلها بحسب الزمن. وقيمته افتراضيًا `0`.
- يحدد `sleep` عدد الثواني التي ينتظرها الـ worker عند عدم توفر أي job قبل أن يستطلع الـ queue مجددًا بحثًا عن jobs جديدة. وقيمته افتراضيًا `3`.
- يحدد `rest` عدد الثواني التي تُوقَف فيها المعالجة بين كل job وآخر. وقيمته افتراضيًا `0`.
- يحدد `nice` قيمة «اللطافة» (nice، أي أولوية الجدولة) لعمليات الـ workers. وتمنح القيمة الأعلى العملية أولوية أقل. وقيمته افتراضيًا `0`.

</div>

<a name="silenced-jobs"></a>
### الـ jobs المكتومة

قد لا ترغب أحيانًا في عرض بعض الـ jobs التي يعمل لها تطبيقك أو الـ packages الخارجية dispatch. وبدلًا من أن تشغل هذه الـ jobs مساحة في قائمة «الـ jobs المكتملة»، يمكنك كتمها. وللبدء، أضف اسم صنف (class) الـ job إلى خيار الإعدادات `silenced` في ملف إعدادات `horizon` في تطبيقك:

```php
'silenced' => [
    App\Jobs\ProcessPodcast::class,
],
```

وبالإضافة إلى كتم أصناف الـ jobs الفردية، يدعم Horizon أيضًا كتم الـ jobs بحسب [الوسوم](#tags). وقد يفيد ذلك إذا أردت إخفاء عدة jobs تشترك في وسم واحد:

```php
'silenced_tags' => [
    'notifications'
],
```

وبدلًا من ذلك، يمكن للـ job الذي تريد كتمه أن ينفّذ (implement) الواجهة `Laravel\Horizon\Contracts\Silenced`. وإذا نفّذ الـ job هذه الواجهة (interface)، فسيُكتم تلقائيًا، حتى لو لم يكن موجودًا في مصفوفة الإعدادات `silenced`:

```php
use Laravel\Horizon\Contracts\Silenced;

class ProcessPodcast implements ShouldQueue, Silenced
{
    use Queueable;

    // ...
}
```

<a name="balancing-strategies"></a>
## استراتيجيات الموازنة

يمكن لكل مشرف معالجة queue واحد أو أكثر، ولكن على خلاف نظام الـ queue الافتراضي في Laravel، يتيح لك Horizon الاختيار بين ثلاث استراتيجيات لموازنة الـ workers: `auto` و`simple` و`false`.

<a name="auto-balancing"></a>
### الموازنة التلقائية

تضبط الاستراتيجية `auto`، وهي الاستراتيجية الافتراضية، عدد عمليات الـ workers لكل queue بحسب حمل العمل الحالي على الـ queue. فمثلًا، إذا كان الـ queue `notifications` يحتوي على 1,000 jobs معلّقة بينما الـ queue `default` فارغ، فسيخصص Horizon مزيدًا من الـ workers للـ queue `notifications` إلى أن يفرغ.

وعند استخدام الاستراتيجية `auto`، يمكنك أيضًا ضبط خياري الإعدادات `minProcesses` و`maxProcesses`:

<div class="content-list" markdown="1">

- يحدد `minProcesses` الحد الأدنى لعدد عمليات الـ workers لكل queue. ويجب أن تكون هذه القيمة أكبر من أو تساوي 1.
- يحدد `maxProcesses` الحد الأقصى الإجمالي لعدد عمليات الـ workers التي يمكن أن يصل إليها Horizon عبر جميع الـ queues. وينبغي عادةً أن تكون هذه القيمة أكبر من عدد الـ queues مضروبًا في القيمة `minProcesses`. ولمنع المشرف من إنشاء أي عمليات، يمكنك ضبط هذه القيمة على 0.

</div>

فعلى سبيل المثال، يمكنك ضبط Horizon للحفاظ على عملية واحدة على الأقل لكل queue والتوسع حتى 10 عمليات للـ workers في المجموع:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            'connection' => 'redis',
            'queue' => ['default', 'notifications'],
            'balance' => 'auto',
            'autoScalingStrategy' => 'time',
            'minProcesses' => 1,
            'maxProcesses' => 10,
            'balanceMaxShift' => 1,
            'balanceCooldown' => 3,
        ],
    ],
],
```

يحدد خيار الإعدادات `autoScalingStrategy` كيف يخصص Horizon مزيدًا من عمليات الـ workers للـ queues. ويمكنك الاختيار بين ثلاث استراتيجيات:

<div class="content-list" markdown="1">

- تخصص الاستراتيجية `time` الـ workers بحسب إجمالي الزمن المقدَّر لتفريغ الـ queue.
- تخصص الاستراتيجية `size` الـ workers بحسب إجمالي عدد الـ jobs في الـ queue.
- تخصص الاستراتيجية `log` الـ workers بحسب لوغاريتم عدد الـ jobs في الـ queue. ويمنع ذلك queue أكبر بكثير من غيره من الحصول على حصة كبيرة من الـ workers لا تتناسب مع حجمه.

</div>

تحدد قيمتا الإعدادات `balanceMaxShift` و`balanceCooldown` سرعة توسع Horizon لتلبية الطلب على الـ workers. ففي المثال أعلاه، ستُنشأ عملية جديدة واحدة كحد أقصى أو تُنهى كل ثلاث ثوانٍ. ويمكنك تعديل هذه القيم حسب الحاجة وفق احتياجات تطبيقك.

<a name="auto-queue-priorities"></a>
#### أولويات الـ queues والموازنة التلقائية

عند استخدام استراتيجية الموازنة `auto`، لا يفرض Horizon أولوية صارمة بين الـ queues. فترتيب الـ queues في إعدادات المشرف لا يؤثر في كيفية تخصيص عمليات الـ workers. وبدلًا من ذلك، يعتمد Horizon على `autoScalingStrategy` المحددة لتوزيع عمليات الـ workers ديناميكيًا بحسب حمل الـ queues.

فمثلًا، في الإعدادات التالية، لا يُعطى الـ queue high أولوية على الـ queue default رغم أنه يظهر أولًا في القائمة:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'queue' => ['high', 'default'],
            'minProcesses' => 1,
            'maxProcesses' => 10,
        ],
    ],
],
```

وإذا احتجت إلى فرض أولوية نسبية بين الـ queues، فيمكنك تعريف عدة مشرفين وتخصيص موارد المعالجة لكل منهم صراحةً:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'queue' => ['default'],
            'minProcesses' => 1,
            'maxProcesses' => 10,
        ],
        'supervisor-2' => [
            // ...
            'queue' => ['images'],
            'minProcesses' => 1,
            'maxProcesses' => 1,
        ],
    ],
],
```

في هذا المثال، يمكن للـ queue الافتراضي `queue` أن يتوسع حتى 10 عمليات، بينما يقتصر الـ queue `images` على عملية واحدة. وتضمن هذه الإعدادات أن تتوسع الـ queues لديك باستقلالية.

> [!NOTE]
> عند عمل dispatch للـ jobs التي تستهلك موارد كثيرة، يكون من الأفضل أحيانًا تخصيصها لـ queue مستقل بقيمة `maxProcesses` محدودة. وإلا فقد تستهلك هذه الـ jobs موارد المعالج بإفراط وتُثقل نظامك.

<a name="simple-balancing"></a>
### الموازنة البسيطة

توزّع الاستراتيجية `simple` عمليات الـ workers بالتساوي على الـ queues المحددة. ومع هذه الاستراتيجية، لا يغيّر Horizon عدد عمليات الـ workers تلقائيًا، بل يستخدم عددًا ثابتًا من العمليات:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'queue' => ['default', 'notifications'],
            'balance' => 'simple',
            'processes' => 10,
        ],
    ],
],
```

في المثال أعلاه، سيخصص Horizon 5 عمليات لكل queue، مقسّمًا المجموع وهو 10 بالتساوي.

وإذا أردت التحكم في عدد عمليات الـ workers المخصصة لكل queue على حدة، فيمكنك تعريف عدة مشرفين:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'queue' => ['default'],
            'balance' => 'simple',
            'processes' => 10,
        ],
        'supervisor-notifications' => [
            // ...
            'queue' => ['notifications'],
            'balance' => 'simple',
            'processes' => 2,
        ],
    ],
],
```

ومع هذه الإعدادات، سيخصص Horizon 10 عمليات للـ queue `default` وعمليتين للـ queue `notifications`.

<a name="no-balancing"></a>
### دون موازنة

عندما يُضبط الخيار `balance` على `false`، يعالج Horizon الـ queues بالترتيب الذي كُتبت به تمامًا، على غرار نظام الـ queue الافتراضي في Laravel. ومع ذلك، سيظل يغيّر عدد عمليات الـ workers إذا بدأت الـ jobs بالتراكم:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            // ...
            'queue' => ['default', 'notifications'],
            'balance' => false,
            'minProcesses' => 1,
            'maxProcesses' => 10,
        ],
    ],
],
```

في المثال أعلاه، تُعطى الـ jobs في الـ queue `default` الأولوية دائمًا على الـ jobs في الـ queue `notifications`. فمثلًا، إذا كان هناك 1,000 jobs في `default` و10 فقط في `notifications`، فسيعالج Horizon جميع الـ jobs في `default` بالكامل قبل أن ينتقل إلى أي job من `notifications`.

ويمكنك التحكم في قدرة Horizon على تغيير عدد عمليات الـ workers باستخدام الخيارين `minProcesses` و`maxProcesses`:

<div class="content-list" markdown="1">

- يحدد `minProcesses` الحد الأدنى لعدد عمليات الـ workers في المجموع. ويجب أن تكون هذه القيمة أكبر من أو تساوي 1.
- يحدد `maxProcesses` الحد الأقصى الإجمالي لعدد عمليات الـ workers التي يمكن أن يصل إليها Horizon.

</div>

<a name="upgrading-horizon"></a>
## ترقية Horizon

عند الترقية إلى إصدار رئيسي جديد من Horizon، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/horizon/blob/master/UPGRADE.md) بعناية.

<a name="running-horizon"></a>
## تشغيل Horizon

بعد ضبط المشرفين والـ workers في ملف الإعدادات `config/horizon.php` في تطبيقك، يمكنك تشغيل Horizon باستخدام أمر Artisan `horizon`. سيشغّل هذا الأمر الواحد جميع عمليات الـ workers المضبوطة للبيئة الحالية:

```shell
php artisan horizon
```

ويمكنك إيقاف عملية Horizon مؤقتًا ثم توجيهها لمتابعة معالجة الـ jobs باستخدام أمري Artisan `horizon:pause` و`horizon:continue`:

```shell
php artisan horizon:pause

php artisan horizon:continue
```

ويمكنك أيضًا إيقاف [مشرفين](#supervisors) محددين في Horizon مؤقتًا ومتابعتهم باستخدام أمري Artisan `horizon:pause-supervisor` و`horizon:continue-supervisor`:

```shell
php artisan horizon:pause-supervisor supervisor-1

php artisan horizon:continue-supervisor supervisor-1
```

ويمكنك التحقق من الحالة الحالية لعملية Horizon باستخدام أمر Artisan `horizon:status`:

```shell
php artisan horizon:status
```

ويمكنك التحقق من الحالة الحالية لـ[مشرف](#supervisors) محدد في Horizon باستخدام أمر Artisan `horizon:supervisor-status`:

```shell
php artisan horizon:supervisor-status supervisor-1
```

ويمكنك إنهاء عملية Horizon إنهاءً سلسًا باستخدام أمر Artisan `horizon:terminate`. ستكتمل أي jobs قيد المعالجة حاليًا ثم يتوقف Horizon عن العمل:

```shell
php artisan horizon:terminate
```

<a name="automatically-restarting-horizon"></a>
#### إعادة تشغيل Horizon تلقائيًا

أثناء التطوير المحلي، يمكنك تشغيل الأمر `horizon:listen`. وعند استخدام الأمر `horizon:listen`، لا تحتاج إلى إعادة تشغيل Horizon يدويًا عندما تريد إعادة تحميل شيفرتك المحدّثة. وقبل استخدام هذه الميزة، ينبغي أن تتأكد من تثبيت [Node](https://nodejs.org) في بيئة التطوير المحلية لديك. بالإضافة إلى ذلك، ينبغي أن تثبّت مكتبة مراقبة الملفات [Chokidar](https://github.com/paulmillr/chokidar) في مشروعك:

```shell
npm install --save-dev chokidar
```

وبعد تثبيت Chokidar، يمكنك تشغيل Horizon باستخدام الأمر `horizon:listen`:

```shell
php artisan horizon:listen
```

وعند التشغيل داخل Docker أو Vagrant، ينبغي أن تستخدم الخيار `--poll`:

```shell
php artisan horizon:listen --poll
```

ويمكنك ضبط المجلدات والملفات التي ينبغي مراقبتها باستخدام خيار الإعدادات `watch` في ملف الإعدادات `config/horizon.php` في تطبيقك:

```php
'watch' => [
    'app',
    'bootstrap',
    'config',
    'database',
    'public/**/*.php',
    'resources/**/*.php',
    'routes',
    'composer.lock',
    '.env',
],
```

<a name="deploying-horizon"></a>
### نشر Horizon

عندما تكون جاهزًا لنشر Horizon على الخادم (server) الفعلي لتطبيقك، ينبغي أن تضبط مراقب عمليات (process monitor) يراقب الأمر `php artisan horizon` ويعيد تشغيله إذا توقف بشكل غير متوقع. لا تقلق، سنناقش كيفية تثبيت مراقب العمليات أدناه.

وأثناء عملية نشر تطبيقك، ينبغي أن تطلب من عملية Horizon أن تنتهي ليعيد مراقب العمليات تشغيلها فتتلقى تغييرات شيفرتك:

```shell
php artisan horizon:terminate
```

<a name="installing-supervisor"></a>
#### تثبيت Supervisor

Supervisor هو مراقب عمليات لنظام التشغيل Linux، وسيعيد تشغيل عملية `horizon` تلقائيًا إذا توقفت عن العمل. ولتثبيت Supervisor على Ubuntu، يمكنك استخدام الأمر التالي. وإذا كنت لا تستخدم Ubuntu، فمن المرجح أنك تستطيع تثبيت Supervisor باستخدام مدير الـ packages في نظام التشغيل لديك:

```shell
sudo apt-get install supervisor
```

> [!NOTE]
> إذا بدا لك ضبط Supervisor بنفسك مرهقًا، ففكّر في استخدام [Laravel Cloud](https://cloud.laravel.com)، الذي يمكنه إدارة العمليات الخلفية لتطبيقات Laravel الخاصة بك.

<a name="supervisor-configuration"></a>
#### إعدادات Supervisor

تُخزَّن ملفات إعدادات Supervisor عادةً في المجلد `/etc/supervisor/conf.d` على خادمك (server). وفي هذا المجلد، يمكنك إنشاء أي عدد من ملفات الإعدادات التي تحدد لـ Supervisor كيفية مراقبة عملياتك. فعلى سبيل المثال، لننشئ ملف `horizon.conf` يشغّل عملية `horizon` ويراقبها:

```ini
[program:horizon]
process_name=%(program_name)s
command=php /home/forge/example.com/artisan horizon
autostart=true
autorestart=true
user=forge
redirect_stderr=true
stdout_logfile=/home/forge/example.com/horizon.log
stopwaitsecs=3600
```

وعند تعريف إعدادات Supervisor، ينبغي أن تتأكد من أن قيمة `stopwaitsecs` أكبر من عدد الثواني التي تستغرقها أطول job لديك. وإلا فقد يُنهي Supervisor الـ job قبل أن تكتمل معالجته.

> [!NOTE]
> رغم أن الأمثلة أعلاه صالحة للخوادم المبنية على Ubuntu، فقد يختلف موقع ملفات إعدادات Supervisor وامتدادها المتوقع بين أنظمة تشغيل الخوادم الأخرى. يُرجى مراجعة توثيق خادمك لمزيد من المعلومات.

<a name="starting-supervisor"></a>
#### تشغيل Supervisor

بعد إنشاء ملف الإعدادات، يمكنك تحديث إعدادات Supervisor وتشغيل العمليات المراقَبة باستخدام الأوامر التالية:

```shell
sudo supervisorctl reread

sudo supervisorctl update

sudo supervisorctl start horizon
```

> [!NOTE]
> لمزيد من المعلومات حول تشغيل Supervisor، راجع [توثيق Supervisor](http://supervisord.org/index.html).

<a name="tags"></a>
## الوسوم

يتيح لك Horizon تعيين «وسوم» للـ jobs، بما فيها الـ mailables والأحداث (event) التي يعمل لها broadcast والإشعارات والـ listeners التي تعمل في الـ queue. وفي الواقع، سيضع Horizon الوسوم لمعظم الـ jobs بذكاء وبصورة تلقائية بحسب الـ Eloquent models المرتبطة بالـ job. فمثلًا، لنلقِ نظرة على الـ job التالي:

```php
<?php

namespace App\Jobs;

use App\Models\Video;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class RenderVideo implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Video $video,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // ...
    }
}
```

إذا وُضع هذا الـ job في الـ queue مع نسخة (instance) من `App\Models\Video` قيمة سمتها `id` تساوي `1`، فسيحصل تلقائيًا على الوسم `App\Models\Video:1`. وذلك لأن Horizon يبحث في خصائص (property) الـ job عن أي Eloquent models. وإذا وجد Eloquent models، فسيضع للـ job وسمًا بذكاء باستخدام اسم صنف (class) الـ model ومفتاحه الأساسي (primary key):

```php
use App\Jobs\RenderVideo;
use App\Models\Video;

$video = Video::find(1);

RenderVideo::dispatch($video);
```

<a name="manually-tagging-jobs"></a>
#### وضع وسوم الـ jobs يدويًا

إذا أردت تعريف الوسوم يدويًا لأحد الكائنات (object) القابلة لوضعها في الـ queue، فيمكنك تعريف الدالة `tags` في الصنف (class):

```php
class RenderVideo implements ShouldQueue
{
    /**
     * Get the tags that should be assigned to the job.
     *
     * @return array<int, string>
     */
    public function tags(): array
    {
        return ['render', 'video:'.$this->video->id];
    }
}
```

<a name="manually-tagging-event-listeners"></a>
#### وضع وسوم الـ event listeners يدويًا

عند جلب وسوم الـ listener الذي يعمل في الـ queue، سيمرّر Horizon نسخة (instance) الحدث (event) تلقائيًا إلى الدالة `tags`، مما يتيح لك إضافة بيانات الحدث إلى الوسوم:

```php
class SendRenderNotifications implements ShouldQueue
{
    /**
     * Get the tags that should be assigned to the listener.
     *
     * @return array<int, string>
     */
    public function tags(VideoRendered $event): array
    {
        return ['video:'.$event->video->id];
    }
}
```

<a name="notifications"></a>
## الإشعارات

> [!NOTE]
> عند ضبط Horizon لإرسال إشعارات Slack أو الرسائل النصية SMS، ينبغي أن تراجع [المتطلبات المسبقة لـ notification channel المعني](/docs/{{version}}/notifications).

إذا أردت أن تُشعَر عندما تكون مدة الانتظار طويلة في إحدى الـ queues لديك، فيمكنك استخدام الدوال `Horizon::routeMailNotificationsTo` و`Horizon::routeSlackNotificationsTo` و`Horizon::routeSmsNotificationsTo`. ويمكنك استدعاء هذه الدوال من الدالة `boot` في الصنف `App\Providers\HorizonServiceProvider` في تطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    parent::boot();

    Horizon::routeSmsNotificationsTo('15556667777');
    Horizon::routeMailNotificationsTo('example@example.com');
    Horizon::routeSlackNotificationsTo('slack-webhook-url', '#channel');
}
```

<a name="configuring-notification-wait-time-thresholds"></a>
#### ضبط حدود مدة الانتظار للإشعارات

يمكنك ضبط عدد الثواني التي تُعدّ «انتظارًا طويلًا» في ملف الإعدادات `config/horizon.php` في تطبيقك. يتيح لك خيار الإعدادات `waits` في هذا الملف التحكم في حد الانتظار الطويل لكل توليفة من الاتصال والـ queue. وأي توليفة اتصال / queue غير معرّفة سيكون حد الانتظار الطويل لها افتراضيًا 60 ثانية:

```php
'waits' => [
    'redis:critical' => 30,
    'redis:default' => 60,
    'redis:batch' => 120,
],
```

وضبط حد الـ queue على `0` يعطّل إشعارات الانتظار الطويل لذلك الـ queue.

<a name="metrics"></a>
## المقاييس

يتضمن Horizon لوحة مقاييس توفّر معلومات عن أزمنة انتظار الـ jobs والـ queues ومعدل إنجازها. ولتعبئة هذه اللوحة بالبيانات، ينبغي أن تضبط أمر Artisan `snapshot` الخاص بـ Horizon ليعمل كل خمس دقائق في الملف `routes/console.php` في تطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('horizon:snapshot')->everyFiveMinutes();
```

ويمكنك ضبط عدد اللقطات (snapshot) التي يحتفظ بها Horizon لرسومه البيانية للمقاييس باستخدام الخيار `metrics.trim_snapshots` في ملف الإعدادات `config/horizon.php` في تطبيقك. ولأن هذا الخيار يحدّ من عدد اللقطات لا من عمرها، فإن مدة الاحتفاظ تعتمد على عدد مرات تشغيل الأمر `horizon:snapshot`:

```php
'metrics' => [
    'trim_snapshots' => [
        'job' => 24,
        'queue' => 24,
    ],
],
```

وإذا أردت حذف جميع بيانات المقاييس، فيمكنك استدعاء أمر Artisan `horizon:clear-metrics`:

```shell
php artisan horizon:clear-metrics
```

<a name="deleting-failed-jobs"></a>
## حذف الـ jobs الفاشلة

إذا أردت حذف job فاشل، فيمكنك استخدام الأمر `horizon:forget`. يقبل الأمر `horizon:forget` معرّف الـ job الفاشل (ID) أو UUID الخاص به وسيطًا (argument) وحيدًا:

```shell
php artisan horizon:forget 5
```

وإذا أردت حذف جميع الـ jobs الفاشلة، فيمكنك تمرير الخيار `--all` إلى الأمر `horizon:forget`:

```shell
php artisan horizon:forget --all
```

<a name="clearing-jobs-from-queues"></a>
## تفريغ الـ jobs من الـ queues

إذا أردت حذف جميع الـ jobs من الـ queue الافتراضي لتطبيقك، فيمكنك ذلك باستخدام أمر Artisan `horizon:clear`:

```shell
php artisan horizon:clear
```

ويمكنك تمرير الخيار `queue` لحذف الـ jobs من queue محدد:

```shell
php artisan horizon:clear --queue=emails
```
