# Laravel Horizon

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
    - [تفويض الوصول إلى لوحة التحكم](#dashboard-authorization)
    - [الحد الأقصى لمحاولات المهمة](#max-job-attempts)
    - [مهلة المهمة](#job-timeout)
    - [مهلة التراجع للمهمة](#job-backoff)
    - [خيارات أخرى للعمّال](#other-worker-options)
    - [المهام المكتومة](#silenced-jobs)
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
- [حذف المهام الفاشلة](#deleting-failed-jobs)
- [تفريغ المهام من قوائم الانتظار](#clearing-jobs-from-queues)

<a name="introduction"></a>
## مقدمة

> [!NOTE]
> قبل التعمّق في Laravel Horizon، ينبغي أن تتعرف على [خدمات قوائم الانتظار](/docs/{{version}}/queues) الأساسية في Laravel. يعزّز Horizon قائمة الانتظار (queue) في Laravel بميزات إضافية قد تبدو مربكة إن لم تكن مطلعًا مسبقًا على ميزات قوائم الانتظار الأساسية التي يوفرها Laravel.

يوفّر [Laravel Horizon](https://github.com/laravel/horizon) لوحة تحكم جميلة وإعدادات قائمة على الشيفرة لـ[قوائم انتظار Redis](/docs/{{version}}/queues) في تطبيقات Laravel. ويتيح لك Horizon مراقبة المقاييس الرئيسية لنظام قوائم الانتظار بسهولة، مثل معدل إنجاز المهام (job throughput) ومدة تشغيلها وإخفاقاتها.

عند استخدام Horizon، تُخزَّن جميع إعدادات عمّال قوائم الانتظار (queue workers) في ملف إعدادات واحد وبسيط. وبتعريف إعدادات العمّال في ملف خاضع للتحكم بالإصدارات، يمكنك بسهولة تغيير عدد عمّال قوائم الانتظار في تطبيقك أو تعديل إعداداتهم عند نشره.

<img src="https://laravel.com/img/docs/horizon-example.png">

<a name="installation"></a>
## التثبيت

> [!WARNING]
> يتطلب Laravel Horizon استخدام [Redis](https://redis.io) لتشغيل قائمة الانتظار. لذا تأكد من ضبط اتصال قائمة الانتظار على `redis` في ملف الإعدادات `config/queue.php` في تطبيقك. وHorizon غير متوافق مع Redis Cluster حاليًا.

يمكنك تثبيت Horizon في مشروعك باستخدام مدير الحزم Composer:

```shell
composer require laravel/horizon
```

بعد تثبيت Horizon، انشر أصوله باستخدام أمر Artisan `horizon:install`:

```shell
php artisan horizon:install
```

<a name="configuration"></a>
### الإعدادات

بعد نشر أصول Horizon، سيوجد ملف إعداداته الرئيسي في `config/horizon.php`. يتيح لك ملف الإعدادات هذا ضبط خيارات عمّال قوائم الانتظار في تطبيقك. ويتضمن كل خيار وصفًا لغرضه، فاحرص على استكشاف هذا الملف بدقة.

> [!WARNING]
> يستخدم Horizon داخليًا اتصال Redis باسم `horizon`. اسم اتصال Redis هذا محجوز، ولا ينبغي تعيينه لاتصال Redis آخر في ملف الإعدادات `database.php` ولا استخدامه قيمةً للخيار `use` في ملف الإعدادات `horizon.php`.

<a name="content-security-policy-csp-nonce"></a>
#### قيمة nonce لسياسة أمان المحتوى (CSP)

إذا أردت استخدام [السمة nonce](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/nonce) على وسوم script وstyle المستخدمة في عروض Horizon ضمن [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) (Content Security Policy)، فيمكنك استخدام التابع `Horizon::cspNonce` لتحديد قيمة nonce المستخدمة. وينبغي عادةً استدعاء هذا التابع داخل برمجية وسيطة (middleware) ليُعيَّن nonce جديد لكل طلب:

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

ويمكنك إضافة هذه البرمجية الوسيطة إلى الخيار `middleware` في ملف الإعدادات `config/horizon.php` في تطبيقك:

```php
'middleware' => [
    'web',
    App\Http\Middleware\AddHorizonCspNonce::class,
],
```

<a name="environments"></a>
#### البيئات

بعد التثبيت، ينبغي أن تتعرف على خيار الإعدادات الرئيسي في Horizon، وهو `environments`. هذا الخيار مصفوفة من البيئات التي يعمل عليها تطبيقك، ويحدد خيارات عمليات العمّال لكل بيئة. افتراضيًا، يحتوي هذا الإدخال على بيئتي `production` و`local`. ومع ذلك، يمكنك إضافة بيئات أخرى حسب الحاجة:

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

عند تشغيل Horizon، سيستخدم خيارات إعدادات عمليات العمّال الخاصة بالبيئة التي يعمل عليها تطبيقك. وتُحدَّد البيئة عادةً بقيمة [متغير البيئة](/docs/{{version}}/configuration#determining-the-current-environment) `APP_ENV`. فعلى سبيل المثال، تُضبط بيئة `local` الافتراضية في Horizon لتشغيل ثلاث عمليات عمّال وموازنة عدد العمليات المخصصة لكل قائمة انتظار تلقائيًا. أما بيئة `production` الافتراضية فتُضبط لتشغيل 10 عمليات عمّال كحد أقصى وموازنة عدد العمليات المخصصة لكل قائمة انتظار تلقائيًا.

> [!WARNING]
> تأكد من أن الجزء `environments` في ملف إعدادات `horizon` يحتوي على إدخال لكل [بيئة](/docs/{{version}}/configuration#environment-configuration) تنوي تشغيل Horizon عليها.

<a name="supervisors"></a>
#### المشرفون

كما ترى في ملف الإعدادات الافتراضي لـHorizon، يمكن أن تحتوي كل بيئة على «مشرف» (supervisor) واحد أو أكثر. افتراضيًا، يعرّف ملف الإعدادات هذا المشرف باسم `supervisor-1`؛ ومع ذلك، يمكنك تسمية مشرفيك بما تشاء. ويتولى كل مشرف مهمة «الإشراف» على مجموعة من عمليات العمّال، ويهتم بموازنة هذه العمليات بين قوائم الانتظار.

يمكنك إضافة مشرفين آخرين إلى بيئة معيّنة إذا أردت تعريف مجموعة جديدة من عمليات العمّال تعمل في تلك البيئة. وقد تفعل ذلك إذا أردت تحديد استراتيجية موازنة أو عدد عمليات مختلفين لقائمة انتظار معيّنة يستخدمها تطبيقك.

<a name="maintenance-mode"></a>
#### وضع الصيانة

عندما يكون تطبيقك في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لن يعالج Horizon المهام الموضوعة في قوائم الانتظار ما لم يُضبط الخيار `force` الخاص بالمشرف على `true` في ملف إعدادات Horizon:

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

ستلاحظ في ملف الإعدادات الافتراضي لـHorizon خيارًا باسم `defaults`. يحدد هذا الخيار القيم الافتراضية لـ[المشرفين](#supervisors) في تطبيقك. وتُدمج قيم إعدادات المشرف الافتراضية في إعدادات المشرف لكل بيئة، مما يتيح لك تجنّب التكرار غير الضروري عند تعريف مشرفيك.

<a name="dashboard-authorization"></a>
### تفويض الوصول إلى لوحة التحكم

يمكن الوصول إلى لوحة تحكم Horizon عبر المسار `/horizon`. افتراضيًا، لن تتمكن من الوصول إلى هذه اللوحة إلا في بيئة `local`. ومع ذلك، يوجد في الملف `app/Providers/HorizonServiceProvider.php` تعريف [بوابة تفويض](/docs/{{version}}/authorization#gates) (gate). تتحكم هذه البوابة في الوصول إلى Horizon في البيئات **غير المحلية**. ويمكنك تعديل هذه البوابة حسب الحاجة لتقييد الوصول إلى تثبيت Horizon لديك:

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

تذكّر أن Laravel يحقن المستخدم المصادَق عليه تلقائيًا في الدالة المغلقة (closure) الخاصة بالبوابة. وإذا كان تطبيقك يوفّر حماية Horizon بطريقة أخرى، مثل تقييد عناوين IP، فقد لا يحتاج مستخدمو Horizon إلى «تسجيل الدخول». لذلك ستحتاج إلى تغيير توقيع الدالة المغلقة `function (User $user)` أعلاه إلى `function (User $user = null)` لإجبار Laravel على عدم اشتراط المصادقة.

<a name="max-job-attempts"></a>
### الحد الأقصى لمحاولات المهمة

> [!NOTE]
> قبل ضبط هذه الخيارات بدقة، تأكد من إلمامك بـ[خدمات قوائم الانتظار](/docs/{{version}}/queues#max-job-attempts-and-timeout) الافتراضية في Laravel ومفهوم «المحاولات» (attempts).

يمكنك تحديد الحد الأقصى لعدد المحاولات التي يمكن أن تستهلكها المهمة ضمن إعدادات المشرف:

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
> هذا الخيار مشابه للخيار `--tries` عند استخدام أمر Artisan لمعالجة قوائم الانتظار.

يُعدّ ضبط الخيار `tries` أمرًا أساسيًا عند استخدام برمجيات وسيطة مثل `WithoutOverlapping` أو `RateLimited` لأنها تستهلك المحاولات. وللتعامل مع ذلك، اضبط قيمة الإعداد `tries` إما على مستوى المشرف أو بتعريف الخاصية `$tries` في صنف المهمة.

وإذا لم تضبط الخيار `tries`، فإن Horizon يستخدم محاولة واحدة افتراضيًا، ما لم يعرّف صنف المهمة الخاصية `$tries`، إذ تكون لها الأولوية على إعدادات Horizon.

ويسمح ضبط `tries` أو `$tries` على 0 بعدد غير محدود من المحاولات، وهو مثالي عندما يكون عدد المحاولات غير مؤكد. ولمنع الإخفاقات اللانهائية، يمكنك تحديد عدد الاستثناءات المسموح بها بضبط الخاصية `$maxExceptions` في صنف المهمة.

<a name="job-timeout"></a>
### مهلة المهمة

وبالمثل، يمكنك ضبط قيمة `timeout` على مستوى المشرف، وهي تحدد عدد الثواني التي يمكن أن تشغّل فيها عملية العامل مهمةً قبل إنهائها قسرًا. وبعد إنهائها، ستُعاد محاولة المهمة أو تُعلَّم بأنها فاشلة، بحسب إعدادات قائمة الانتظار لديك:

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
> عند استخدام استراتيجية الموازنة `auto`، سيعدّ Horizon العمّال الذين لا يزالون يعملون «عالقين» ويُنهيهم قسرًا بعد انتهاء مهلة Horizon أثناء تقليص عدد العمّال. احرص دائمًا على أن تكون مهلة Horizon أكبر من أي مهلة على مستوى المهمة، وإلا فقد تُنهى المهام أثناء تنفيذها. بالإضافة إلى ذلك، ينبغي أن تكون قيمة `timeout` دائمًا أقصر بعدة ثوانٍ على الأقل من قيمة `retry_after` المعرَّفة في ملف الإعدادات `config/queue.php`. وإلا فقد تُعالَج مهامك مرتين.

<a name="job-backoff"></a>
### مهلة التراجع للمهمة

يمكنك تعريف القيمة `backoff` على مستوى المشرف لتحديد المدة التي ينتظرها Horizon قبل إعادة محاولة مهمة واجهت استثناءً غير معالَج:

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

ويمكنك أيضًا ضبط مهل تراجع «أسّية» باستخدام مصفوفة للقيمة `backoff`. في هذا المثال، ستكون مهلة إعادة المحاولة ثانية واحدة قبل إعادة المحاولة الأولى، و5 ثوانٍ قبل الثانية، و10 ثوانٍ قبل الثالثة، و10 ثوانٍ قبل كل إعادة محاولة لاحقة إذا بقيت محاولات متاحة:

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
### خيارات أخرى للعمّال

بالإضافة إلى `tries` و`timeout` و`backoff`، يقبل كل مشرف عدة خيارات أخرى تتحكم في سلوك عمليات العمّال التابعة له ومتى يُعاد تشغيلها تلقائيًا. وإعادة تشغيل العمّال دوريًا ممارسة جيدة للعمليات طويلة التشغيل، لأنها تساعد في الحماية من تسرّب الذاكرة:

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

- يحدد `memory` الحد الأقصى لمقدار الذاكرة، بالميغابايت، الذي يمكن أن تستهلكه عملية عامل واحدة قبل إعادة تشغيلها. وقيمته افتراضيًا `128`.
- يحدد `maxJobs` عدد المهام التي ينبغي أن يعالجها العامل قبل إعادة تشغيله. وتعني القيمة `0` أن العمّال لا يُعاد تشغيلهم بحسب عدد المهام المعالَجة. وقيمته افتراضيًا `0`.
- يحدد `maxTime` عدد الثواني التي ينبغي أن يعملها العامل قبل إعادة تشغيله. وتعني القيمة `0` أن العمّال لا يُعاد تشغيلهم بحسب الزمن. وقيمته افتراضيًا `0`.
- يحدد `sleep` عدد الثواني التي ينتظرها العامل عند عدم توفر أي مهمة قبل أن يستطلع قائمة الانتظار مجددًا بحثًا عن مهام جديدة. وقيمته افتراضيًا `3`.
- يحدد `rest` عدد الثواني التي تُوقَف فيها المعالجة بين كل مهمة وأخرى. وقيمته افتراضيًا `0`.
- يحدد `nice` قيمة «اللطافة» (nice، أي أولوية الجدولة) لعمليات العمّال. وتمنح القيمة الأعلى العملية أولوية أقل. وقيمته افتراضيًا `0`.

</div>

<a name="silenced-jobs"></a>
### المهام المكتومة

قد لا ترغب أحيانًا في عرض بعض المهام التي يرسلها تطبيقك أو حزم الأطراف الثالثة. وبدلًا من أن تشغل هذه المهام مساحة في قائمة «المهام المكتملة»، يمكنك كتمها. وللبدء، أضف اسم صنف المهمة إلى خيار الإعدادات `silenced` في ملف إعدادات `horizon` في تطبيقك:

```php
'silenced' => [
    App\Jobs\ProcessPodcast::class,
],
```

وبالإضافة إلى كتم أصناف مهام فردية، يدعم Horizon أيضًا كتم المهام بحسب [الوسوم](#tags). وقد يفيد ذلك إذا أردت إخفاء عدة مهام تشترك في وسم واحد:

```php
'silenced_tags' => [
    'notifications'
],
```

وبدلًا من ذلك، يمكن للمهمة التي تريد كتمها أن تنفّذ (implement) الواجهة `Laravel\Horizon\Contracts\Silenced`. وإذا نفّذت المهمة هذه الواجهة، فستُكتم تلقائيًا، حتى لو لم تكن موجودة في مصفوفة الإعدادات `silenced`:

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

يمكن لكل مشرف معالجة قائمة انتظار واحدة أو أكثر، ولكن على خلاف نظام قوائم الانتظار الافتراضي في Laravel، يتيح لك Horizon الاختيار بين ثلاث استراتيجيات لموازنة العمّال: `auto` و`simple` و`false`.

<a name="auto-balancing"></a>
### الموازنة التلقائية

تضبط الاستراتيجية `auto`، وهي الاستراتيجية الافتراضية، عدد عمليات العمّال لكل قائمة انتظار بحسب حمل العمل الحالي على القائمة. فمثلًا، إذا كانت قائمة `notifications` تحتوي على 1,000 مهمة معلّقة بينما قائمة `default` فارغة، فسيخصص Horizon مزيدًا من العمّال لقائمة `notifications` إلى أن تفرغ.

وعند استخدام الاستراتيجية `auto`، يمكنك أيضًا ضبط خياري الإعدادات `minProcesses` و`maxProcesses`:

<div class="content-list" markdown="1">

- يحدد `minProcesses` الحد الأدنى لعدد عمليات العمّال لكل قائمة انتظار. ويجب أن تكون هذه القيمة أكبر من أو تساوي 1.
- يحدد `maxProcesses` الحد الأقصى الإجمالي لعدد عمليات العمّال التي يمكن أن يصل إليها Horizon عبر جميع قوائم الانتظار. وينبغي عادةً أن تكون هذه القيمة أكبر من عدد قوائم الانتظار مضروبًا في القيمة `minProcesses`. ولمنع المشرف من إنشاء أي عمليات، يمكنك ضبط هذه القيمة على 0.

</div>

فعلى سبيل المثال، يمكنك ضبط Horizon للحفاظ على عملية واحدة على الأقل لكل قائمة انتظار والتوسع حتى 10 عمليات عمّال في المجموع:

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

يحدد خيار الإعدادات `autoScalingStrategy` كيف يخصص Horizon مزيدًا من عمليات العمّال لقوائم الانتظار. ويمكنك الاختيار بين ثلاث استراتيجيات:

<div class="content-list" markdown="1">

- تخصص الاستراتيجية `time` العمّال بحسب إجمالي الزمن المقدَّر لتفريغ قائمة الانتظار.
- تخصص الاستراتيجية `size` العمّال بحسب إجمالي عدد المهام في قائمة الانتظار.
- تخصص الاستراتيجية `log` العمّال بحسب لوغاريتم عدد المهام في قائمة الانتظار. ويمنع ذلك قائمة أكبر بكثير من غيرها من الحصول على حصة كبيرة من العمّال لا تتناسب مع حجمها.

</div>

تحدد قيمتا الإعدادات `balanceMaxShift` و`balanceCooldown` سرعة توسع Horizon لتلبية الطلب على العمّال. ففي المثال أعلاه، ستُنشأ عملية جديدة واحدة كحد أقصى أو تُنهى كل ثلاث ثوانٍ. ويمكنك تعديل هذه القيم حسب الحاجة وفق احتياجات تطبيقك.

<a name="auto-queue-priorities"></a>
#### أولويات قوائم الانتظار والموازنة التلقائية

عند استخدام استراتيجية الموازنة `auto`، لا يفرض Horizon أولوية صارمة بين قوائم الانتظار. فترتيب قوائم الانتظار في إعدادات المشرف لا يؤثر في كيفية تخصيص عمليات العمّال. وبدلًا من ذلك، يعتمد Horizon على `autoScalingStrategy` المحددة لتوزيع عمليات العمّال ديناميكيًا بحسب حمل القوائم.

فمثلًا، في الإعدادات التالية، لا تُعطى قائمة high أولوية على قائمة default رغم أنها تظهر أولًا في القائمة:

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

وإذا احتجت إلى فرض أولوية نسبية بين قوائم الانتظار، فيمكنك تعريف عدة مشرفين وتخصيص موارد المعالجة لكل منهم صراحةً:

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

في هذا المثال، يمكن لقائمة الانتظار الافتراضية `queue` أن تتوسع حتى 10 عمليات، بينما تقتصر قائمة `images` على عملية واحدة. وتضمن هذه الإعدادات أن تتوسع قوائم الانتظار لديك باستقلالية.

> [!NOTE]
> عند إرسال مهام تستهلك موارد كثيرة، يكون من الأفضل أحيانًا تخصيصها لقائمة انتظار مستقلة بقيمة `maxProcesses` محدودة. وإلا فقد تستهلك هذه المهام موارد المعالج بإفراط وتُثقل نظامك.

<a name="simple-balancing"></a>
### الموازنة البسيطة

توزّع الاستراتيجية `simple` عمليات العمّال بالتساوي على قوائم الانتظار المحددة. ومع هذه الاستراتيجية، لا يغيّر Horizon عدد عمليات العمّال تلقائيًا، بل يستخدم عددًا ثابتًا من العمليات:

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

في المثال أعلاه، سيخصص Horizon 5 عمليات لكل قائمة انتظار، مقسّمًا المجموع وهو 10 بالتساوي.

وإذا أردت التحكم في عدد عمليات العمّال المخصصة لكل قائمة انتظار على حدة، فيمكنك تعريف عدة مشرفين:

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

ومع هذه الإعدادات، سيخصص Horizon 10 عمليات لقائمة `default` وعمليتين لقائمة `notifications`.

<a name="no-balancing"></a>
### دون موازنة

عندما يُضبط الخيار `balance` على `false`، يعالج Horizon قوائم الانتظار بالترتيب الذي كُتبت به تمامًا، على غرار نظام قوائم الانتظار الافتراضي في Laravel. ومع ذلك، سيظل يغيّر عدد عمليات العمّال إذا بدأت المهام بالتراكم:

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

في المثال أعلاه، تُعطى المهام في قائمة `default` الأولوية دائمًا على المهام في قائمة `notifications`. فمثلًا، إذا كان هناك 1,000 مهمة في `default` و10 فقط في `notifications`، فسيعالج Horizon جميع مهام `default` بالكامل قبل أن ينتقل إلى أي مهمة من `notifications`.

ويمكنك التحكم في قدرة Horizon على تغيير عدد عمليات العمّال باستخدام الخيارين `minProcesses` و`maxProcesses`:

<div class="content-list" markdown="1">

- يحدد `minProcesses` الحد الأدنى لعدد عمليات العمّال في المجموع. ويجب أن تكون هذه القيمة أكبر من أو تساوي 1.
- يحدد `maxProcesses` الحد الأقصى الإجمالي لعدد عمليات العمّال التي يمكن أن يصل إليها Horizon.

</div>

<a name="upgrading-horizon"></a>
## ترقية Horizon

عند الترقية إلى إصدار رئيسي جديد من Horizon، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/horizon/blob/master/UPGRADE.md) بعناية.

<a name="running-horizon"></a>
## تشغيل Horizon

بعد ضبط المشرفين والعمّال في ملف الإعدادات `config/horizon.php` في تطبيقك، يمكنك تشغيل Horizon باستخدام أمر Artisan `horizon`. سيشغّل هذا الأمر الواحد جميع عمليات العمّال المضبوطة للبيئة الحالية:

```shell
php artisan horizon
```

ويمكنك إيقاف عملية Horizon مؤقتًا ثم توجيهها لمتابعة معالجة المهام باستخدام أمري Artisan `horizon:pause` و`horizon:continue`:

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

ويمكنك إنهاء عملية Horizon إنهاءً سلسًا باستخدام أمر Artisan `horizon:terminate`. ستكتمل أي مهام قيد المعالجة حاليًا ثم يتوقف Horizon عن العمل:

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

عندما تكون جاهزًا لنشر Horizon على الخادم الفعلي لتطبيقك، ينبغي أن تضبط مراقب عمليات (process monitor) يراقب الأمر `php artisan horizon` ويعيد تشغيله إذا توقف بشكل غير متوقع. لا تقلق، سنناقش كيفية تثبيت مراقب العمليات أدناه.

وأثناء عملية نشر تطبيقك، ينبغي أن تطلب من عملية Horizon أن تنتهي ليعيد مراقب العمليات تشغيلها فتتلقى تغييرات شيفرتك:

```shell
php artisan horizon:terminate
```

<a name="installing-supervisor"></a>
#### تثبيت Supervisor

Supervisor هو مراقب عمليات لنظام التشغيل Linux، وسيعيد تشغيل عملية `horizon` تلقائيًا إذا توقفت عن العمل. ولتثبيت Supervisor على Ubuntu، يمكنك استخدام الأمر التالي. وإذا كنت لا تستخدم Ubuntu، فمن المرجح أنك تستطيع تثبيت Supervisor باستخدام مدير الحزم في نظام التشغيل لديك:

```shell
sudo apt-get install supervisor
```

> [!NOTE]
> إذا بدا لك ضبط Supervisor بنفسك مرهقًا، ففكّر في استخدام [Laravel Cloud](https://cloud.laravel.com)، الذي يمكنه إدارة العمليات الخلفية لتطبيقات Laravel الخاصة بك.

<a name="supervisor-configuration"></a>
#### إعدادات Supervisor

تُخزَّن ملفات إعدادات Supervisor عادةً في المجلد `/etc/supervisor/conf.d` على خادمك. وفي هذا المجلد، يمكنك إنشاء أي عدد من ملفات الإعدادات التي تحدد لـSupervisor كيفية مراقبة عملياتك. فعلى سبيل المثال، لننشئ ملف `horizon.conf` يشغّل عملية `horizon` ويراقبها:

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

وعند تعريف إعدادات Supervisor، ينبغي أن تتأكد من أن قيمة `stopwaitsecs` أكبر من عدد الثواني التي تستغرقها أطول مهمة لديك. وإلا فقد يُنهي Supervisor المهمة قبل أن تكتمل معالجتها.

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

يتيح لك Horizon تعيين «وسوم» للمهام، بما فيها أصناف البريد (mailables) والأحداث المبثوثة والإشعارات ومستمعو الأحداث الموضوعون في قوائم الانتظار. وفي الواقع، سيضع Horizon الوسوم لمعظم المهام بذكاء وبصورة تلقائية بحسب نماذج Eloquent المرتبطة بالمهمة. فمثلًا، لنلقِ نظرة على المهمة التالية:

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

إذا وُضعت هذه المهمة في قائمة الانتظار مع نسخة من `App\Models\Video` قيمة سمتها `id` تساوي `1`، فستحصل تلقائيًا على الوسم `App\Models\Video:1`. وذلك لأن Horizon يبحث في خصائص المهمة عن أي نماذج Eloquent. وإذا وجد نماذج Eloquent، فسيضع للمهمة وسمًا بذكاء باستخدام اسم صنف النموذج ومفتاحه الأساسي:

```php
use App\Jobs\RenderVideo;
use App\Models\Video;

$video = Video::find(1);

RenderVideo::dispatch($video);
```

<a name="manually-tagging-jobs"></a>
#### وضع وسوم المهام يدويًا

إذا أردت تعريف الوسوم يدويًا لأحد الكائنات القابلة لوضعها في قوائم الانتظار، فيمكنك تعريف التابع `tags` في الصنف:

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
#### وضع وسوم مستمعي الأحداث يدويًا

عند جلب وسوم مستمع حدث موضوع في قائمة الانتظار، سيمرّر Horizon نسخة الحدث تلقائيًا إلى التابع `tags`، مما يتيح لك إضافة بيانات الحدث إلى الوسوم:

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
> عند ضبط Horizon لإرسال إشعارات Slack أو الرسائل النصية SMS، ينبغي أن تراجع [المتطلبات المسبقة لقناة الإشعارات المعنية](/docs/{{version}}/notifications).

إذا أردت أن تُشعَر عندما تكون مدة الانتظار طويلة في إحدى قوائم الانتظار لديك، فيمكنك استخدام التوابع `Horizon::routeMailNotificationsTo` و`Horizon::routeSlackNotificationsTo` و`Horizon::routeSmsNotificationsTo`. ويمكنك استدعاء هذه التوابع من التابع `boot` في الصنف `App\Providers\HorizonServiceProvider` في تطبيقك:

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

يمكنك ضبط عدد الثواني التي تُعدّ «انتظارًا طويلًا» في ملف الإعدادات `config/horizon.php` في تطبيقك. يتيح لك خيار الإعدادات `waits` في هذا الملف التحكم في حد الانتظار الطويل لكل توليفة من الاتصال وقائمة الانتظار. وأي توليفة اتصال / قائمة انتظار غير معرّفة سيكون حد الانتظار الطويل لها افتراضيًا 60 ثانية:

```php
'waits' => [
    'redis:critical' => 30,
    'redis:default' => 60,
    'redis:batch' => 120,
],
```

وضبط حد قائمة انتظار على `0` يعطّل إشعارات الانتظار الطويل لتلك القائمة.

<a name="metrics"></a>
## المقاييس

يتضمن Horizon لوحة مقاييس توفّر معلومات عن أزمنة انتظار المهام وقوائم الانتظار ومعدل إنجازها. ولتعبئة هذه اللوحة بالبيانات، ينبغي أن تضبط أمر Artisan `snapshot` الخاص بـHorizon ليعمل كل خمس دقائق في الملف `routes/console.php` في تطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('horizon:snapshot')->everyFiveMinutes();
```

ويمكنك ضبط عدد اللقطات (snapshots) التي يحتفظ بها Horizon لرسومه البيانية للمقاييس باستخدام الخيار `metrics.trim_snapshots` في ملف الإعدادات `config/horizon.php` في تطبيقك. ولأن هذا الخيار يحدّ من عدد اللقطات لا من عمرها، فإن مدة الاحتفاظ تعتمد على عدد مرات تشغيل الأمر `horizon:snapshot`:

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
## حذف المهام الفاشلة

إذا أردت حذف مهمة فاشلة، فيمكنك استخدام الأمر `horizon:forget`. يقبل الأمر `horizon:forget` معرّف المهمة الفاشلة (ID) أو UUID الخاص بها وسيطًا وحيدًا:

```shell
php artisan horizon:forget 5
```

وإذا أردت حذف جميع المهام الفاشلة، فيمكنك تمرير الخيار `--all` إلى الأمر `horizon:forget`:

```shell
php artisan horizon:forget --all
```

<a name="clearing-jobs-from-queues"></a>
## تفريغ المهام من قوائم الانتظار

إذا أردت حذف جميع المهام من قائمة الانتظار الافتراضية لتطبيقك، فيمكنك ذلك باستخدام أمر Artisan `horizon:clear`:

```shell
php artisan horizon:clear
```

ويمكنك تمرير الخيار `queue` لحذف المهام من قائمة انتظار محددة:

```shell
php artisan horizon:clear --queue=emails
```
