# قوائم الانتظار

- [مقدمة](#introduction)
    - [الاتصالات مقابل قوائم الانتظار](#connections-vs-queues)
    - [ملاحظات المشغّلات ومتطلباتها المسبقة](#driver-prerequisites)
- [إنشاء المهام](#creating-jobs)
    - [توليد أصناف المهام](#generating-job-classes)
    - [بنية الصنف](#class-structure)
    - [المهام الفريدة](#unique-jobs)
    - [المهام المؤجَّلة بالتجميع](#debounced-jobs)
    - [المهام المشفّرة](#encrypted-jobs)
- [البرمجيات الوسيطة للمهام](#job-middleware)
    - [تحديد المعدل](#rate-limiting)
    - [منع تداخل المهام](#preventing-job-overlaps)
    - [تقييد الاستثناءات](#throttling-exceptions)
    - [إعادة المهام إلى قائمة الانتظار](#releasing-jobs)
    - [تخطي المهام](#skipping-jobs)
- [إرسال المهام](#dispatching-jobs)
    - [الإرسال المؤجَّل](#delayed-dispatching)
    - [الإرسال المتزامن](#synchronous-dispatching)
    - [الإرسال بالجملة](#bulk-dispatching)
    - [تحضير المهام قبل الإرسال](#preparing-jobs-before-dispatch)
    - [المهام ومعاملات قاعدة البيانات](#jobs-and-database-transactions)
    - [سلاسل المهام](#job-chaining)
    - [تخصيص قائمة الانتظار والاتصال](#customizing-the-queue-and-connection)
    - [تحديد الحد الأقصى لمحاولات المهمة وقيم المهلة](#max-job-attempts-and-timeout)
    - [قوائم SQS من نوع FIFO والقوائم العادلة](#sqs-fifo-and-fair-queues)
    - [التبديل عند الفشل في قوائم الانتظار](#queue-failover)
    - [معالجة الأخطاء](#error-handling)
- [دفعات المهام](#job-batching)
    - [تعريف المهام القابلة للتجميع في دفعات](#defining-batchable-jobs)
    - [إرسال الدفعات](#dispatching-batches)
    - [السلاسل والدفعات](#chains-and-batches)
    - [إضافة مهام إلى الدفعات](#adding-jobs-to-batches)
    - [فحص الدفعات](#inspecting-batches)
    - [إلغاء الدفعات](#cancelling-batches)
    - [فشل الدفعات](#batch-failures)
    - [تقليم الدفعات](#pruning-batches)
    - [تخزين الدفعات في DynamoDB](#storing-batches-in-dynamodb)
- [وضع الدوال المغلقة في قائمة الانتظار](#queueing-closures)
- [تشغيل عامل قائمة الانتظار](#running-the-queue-worker)
    - [الأمر `queue:work`](#the-queue-work-command)
    - [أولويات قوائم الانتظار](#queue-priorities)
    - [عمّال قائمة الانتظار والنشر](#queue-workers-and-deployment)
    - [الاستجابة لإشارات العامل](#reacting-to-worker-signals)
    - [انتهاء صلاحية المهام ومهلاتها](#job-expirations-and-timeouts)
    - [إيقاف عمّال قائمة الانتظار مؤقتًا واستئنافهم](#pausing-and-resuming-queue-workers)
- [إعدادات Supervisor](#supervisor-configuration)
- [التعامل مع المهام الفاشلة](#dealing-with-failed-jobs)
    - [التنظيف بعد المهام الفاشلة](#cleaning-up-after-failed-jobs)
    - [إعادة محاولة المهام الفاشلة](#retrying-failed-jobs)
    - [تجاهل النماذج المفقودة](#ignoring-missing-models)
    - [تقليم المهام الفاشلة](#pruning-failed-jobs)
    - [تخزين المهام الفاشلة في DynamoDB](#storing-failed-jobs-in-dynamodb)
    - [تعطيل تخزين المهام الفاشلة](#disabling-failed-job-storage)
    - [أحداث المهام الفاشلة](#failed-job-events)
- [تفريغ المهام من قوائم الانتظار](#clearing-jobs-from-queues)
- [مراقبة قوائم الانتظار](#monitoring-your-queues)
- [الاختبار](#testing)
    - [البدائل الوهمية لبعض المهام](#faking-a-subset-of-jobs)
    - [اختبار سلاسل المهام](#testing-job-chains)
    - [اختبار دفعات المهام](#testing-job-batches)
    - [اختبار التفاعل بين المهمة وقائمة الانتظار](#testing-job-queue-interactions)
- [أحداث المهام](#job-events)

<a name="introduction"></a>
## مقدمة

أثناء بناء تطبيق الويب الخاص بك، قد تواجه مهام تستغرق وقتًا طويلًا جدًا بحيث لا يمكن تنفيذها ضمن طلب ويب عادي، مثل تحليل ملف CSV مرفوع وتخزينه. لحسن الحظ، يتيح لك Laravel إنشاء مهام (jobs) موضوعة في قائمة الانتظار بسهولة، بحيث تُعالَج في الخلفية. وبنقل المهام التي تستهلك وقتًا طويلًا إلى قائمة انتظار (queue)، يستطيع تطبيقك الاستجابة لطلبات الويب بسرعة فائقة، ويقدّم تجربة أفضل لعملائك.

توفّر قوائم الانتظار في Laravel واجهة برمجية موحّدة للتعامل مع قوائم الانتظار عبر مجموعة متنوعة من الخلفيات (backends)، مثل [Amazon SQS](https://aws.amazon.com/sqs/) و[Redis](https://redis.io)، أو حتى قاعدة بيانات علائقية.

تُحفظ خيارات إعداد قوائم الانتظار في Laravel في ملف الإعدادات `config/queue.php` الخاص بتطبيقك. ستجد في هذا الملف إعدادات الاتصال بكل مشغّل (driver) من مشغّلات قوائم الانتظار المضمَّنة في إطار العمل، وهي مشغّلات قاعدة البيانات و[Amazon SQS](https://aws.amazon.com/sqs/) و[Redis](https://redis.io) و[Beanstalkd](https://beanstalkd.github.io/)، إضافةً إلى مشغّل متزامن (synchronous) ينفّذ المهام فورًا (للاستخدام أثناء التطوير أو الاختبار). كما يتضمن الملف مشغّل قائمة انتظار باسم `null` يتخلص من المهام الموضوعة في قائمة الانتظار.

> [!NOTE]
> Laravel Horizon هو لوحة تحكم أنيقة ونظام إعدادات لقوائم الانتظار التي تعمل على Redis. اطّلع على [توثيق Horizon](/docs/{{version}}/horizon) الكامل لمزيد من المعلومات.

<a name="connections-vs-queues"></a>
### الاتصالات مقابل قوائم الانتظار

قبل البدء في استخدام قوائم الانتظار في Laravel، من المهم أن تفهم الفرق بين «الاتصالات» (connections) و«قوائم الانتظار» (queues). في ملف الإعدادات `config/queue.php` توجد مصفوفة إعدادات اسمها `connections`. يعرّف هذا الخيار الاتصالات بخدمات قوائم الانتظار الخلفية مثل Amazon SQS أو Beanstalk أو Redis. غير أن أي اتصال بقائمة انتظار قد يحتوي على عدة «قوائم انتظار»، ويمكن اعتبارها أكوامًا أو مكدّسات مختلفة من المهام الموضوعة في قائمة الانتظار.

لاحظ أن كل مثال لإعداد اتصال في ملف إعدادات `queue` يحتوي على السمة `queue`. هذه هي قائمة الانتظار الافتراضية التي تُرسَل إليها المهام عند إرسالها إلى اتصال معيّن. وبعبارة أخرى، إذا أرسلتَ مهمة دون أن تحدّد صراحةً قائمة الانتظار التي يجب إرسالها إليها، فستوضع المهمة في قائمة الانتظار المعرَّفة في السمة `queue` ضمن إعدادات الاتصال:

```php
use App\Jobs\ProcessPodcast;

// This job is sent to the default connection's default queue...
ProcessPodcast::dispatch();

// This job is sent to the default connection's "emails" queue...
ProcessPodcast::dispatch()->onQueue('emails');
```

قد لا تحتاج بعض التطبيقات إلى دفع المهام إلى عدة قوائم انتظار، وتفضّل بدلًا من ذلك استخدام قائمة انتظار واحدة بسيطة. لكن دفع المهام إلى عدة قوائم انتظار يكون مفيدًا بصورة خاصة للتطبيقات التي ترغب في ترتيب أولويات معالجة المهام أو تقسيمها إلى شرائح، لأن عامل قائمة الانتظار (queue worker) في Laravel يتيح لك تحديد قوائم الانتظار التي يجب أن يعالجها حسب الأولوية. فعلى سبيل المثال، إذا دفعتَ المهام إلى قائمة انتظار باسم `high`، فيمكنك تشغيل عامل يمنحها أولوية معالجة أعلى:

```shell
php artisan queue:work --queue=high,default
```

<a name="driver-prerequisites"></a>
### ملاحظات المشغّلات ومتطلباتها المسبقة

<a name="database"></a>
#### قاعدة البيانات

لاستخدام مشغّل قائمة الانتظار `database`، ستحتاج إلى جدول في قاعدة البيانات لحفظ المهام. يكون هذا الجدول عادةً ضمن [تهجير قاعدة البيانات](/docs/{{version}}/migrations) (migration) الافتراضي في Laravel، وهو `0001_01_01_000002_create_jobs_table.php`. أما إذا كان تطبيقك لا يحتوي على هذا التهجير، فيمكنك استخدام أمر Artisan `make:queue-table` لإنشائه:

```shell
php artisan make:queue-table

php artisan migrate
```

<a name="redis"></a>
#### Redis

لاستخدام مشغّل قائمة الانتظار `redis`، يجب أن تضبط اتصالًا بقاعدة بيانات Redis في ملف الإعدادات `config/database.php`.

إذا كانت عدة نسخ من تطبيقك تتشارك خادم Redis واحدًا، فيجب أن تستخدم كل نسخة [بادئة مفاتيح](/docs/{{version}}/redis#key-prefixes) خاصة بها أو قاعدة بيانات Redis خاصة بها. وإلا فقد يعالج عامل قائمة الانتظار في إحدى النسخ مهامَّ أرسلتها نسخة أخرى.

> [!WARNING]
> الخياران `serializer` و`compression` في Redis غير مدعومين من مشغّل قائمة الانتظار `redis`.

<a name="redis-cluster"></a>
##### عنقود Redis

إذا كان اتصالك بقائمة الانتظار في Redis يستخدم [عنقود Redis](https://redis.io/docs/latest/operate/rs/databases/durability-ha/clustering) (Redis Cluster)، فيجب أن تحتوي أسماء قوائم الانتظار لديك على [وسم تجزئة للمفاتيح](https://redis.io/docs/latest/develop/using-commands/keyspace/#hashtags) (key hash tag). وهذا مطلوب لضمان وضع جميع مفاتيح Redis الخاصة بقائمة انتظار معيّنة في خانة التجزئة (hash slot) نفسها:

```php
'redis' => [
    'driver' => 'redis',
    'connection' => env('REDIS_QUEUE_CONNECTION', 'default'),
    'queue' => env('REDIS_QUEUE', '{default}'),
    'retry_after' => env('REDIS_QUEUE_RETRY_AFTER', 90),
    'block_for' => null,
    'after_commit' => false,
],
```

<a name="blocking"></a>
##### الحجب

عند استخدام قائمة انتظار Redis، يمكنك استخدام خيار الإعدادات `block_for` لتحديد المدة التي ينتظرها المشغّل حتى تتوفر مهمة، قبل أن يتابع حلقة العامل ويعيد استطلاع قاعدة بيانات Redis (polling).

قد يكون ضبط هذه القيمة بحسب حِمل قائمة الانتظار لديك أكثر كفاءة من الاستطلاع المتواصل لقاعدة بيانات Redis بحثًا عن مهام جديدة. فعلى سبيل المثال، يمكنك ضبط القيمة على `5` للإشارة إلى أن المشغّل يجب أن يبقى محجوبًا مدة خمس ثوانٍ أثناء انتظار توفر مهمة:

```php
'redis' => [
    'driver' => 'redis',
    'connection' => env('REDIS_QUEUE_CONNECTION', 'default'),
    'queue' => env('REDIS_QUEUE', 'default'),
    'retry_after' => env('REDIS_QUEUE_RETRY_AFTER', 90),
    'block_for' => 5,
    'after_commit' => false,
],
```

> [!WARNING]
> يؤدي ضبط `block_for` على `0` إلى بقاء عمّال قائمة الانتظار محجوبين إلى أجل غير مسمى حتى تتوفر مهمة. وهذا يمنع أيضًا معالجة الإشارات مثل `SIGTERM` إلى أن تُعالَج المهمة التالية.

<a name="sqs-overflow-storage"></a>
#### تخزين الفائض في SQS

تحدّ Amazon SQS من الحجم الأقصى لحمولة (payload) الرسالة الموضوعة في قائمة الانتظار. وإذا كنت تحتاج إلى إرسال مهام قد تتجاوز حمولاتها هذا الحد، فيمكنك ضبط Laravel ليخزّن حمولات SQS كبيرة الحجم في مخزن للتخزين المؤقت (cache store) ويرسل مؤشرًا إليها عبر SQS بدلًا منها. لتفعيل هذه الميزة، أضف مصفوفة `overflow` إلى إعدادات اتصال قائمة انتظار SQS:

```php
'sqs' => [
    'driver' => 'sqs',
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'prefix' => env('SQS_PREFIX', 'https://sqs.us-east-1.amazonaws.com/your-account-id'),
    'queue' => env('SQS_QUEUE', 'default'),
    'suffix' => env('SQS_SUFFIX'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'after_commit' => false,
    'overflow' => [
        'enabled' => env('SQS_OVERFLOW_ENABLED', false),
        'store' => env('SQS_OVERFLOW_STORE'),
        'always' => false,
        'delete_after_processing' => true,
        'flush_on_clear' => env('SQS_OVERFLOW_FLUSH_ON_CLEAR', false),
    ],
],
```

عند تفعيل تخزين الفائض، سيخزّن Laravel الحمولات التي يبلغ حجمها 1 ميغابايت على الأقل في مخزن التخزين المؤقت المحدَّد. وإذا كانت قيمة الخيار `always` هي `true`، فستُخزَّن كل حمولة SQS في مخزن التخزين المؤقت بغض النظر عن حجمها. ولأن المهام الموضوعة في قائمة الانتظار ستحتاج إلى استرجاع حمولاتها من مخزن التخزين المؤقت عند معالجتها، فيجب أن تختار مخزنًا قادرًا على الاحتفاظ بالحمولات إلى أن يعالجها عمّالك. وافتراضيًا، تُحذف الحمولات المخزَّنة بعد معالجة مهامها بنجاح وحذفها من SQS.

وإذا كانت قيمة الخيار `flush_on_clear` هي `true`، فسيُفرَّغ مخزن التخزين المؤقت المحدَّد للفائض عندما يمسح الأمر `queue:clear` قائمة انتظار SQS. ولأن تفريغ مخزن التخزين المؤقت قد يزيل جميع العناصر الموجودة فيه، فيجب أن تضبط تخزين الفائض في SQS على استخدام مخزن مخصَّص لهذا الغرض عند تفعيل هذا الخيار.

<a name="other-driver-prerequisites"></a>
#### المتطلبات المسبقة للمشغّلات الأخرى

التبعيات التالية مطلوبة لمشغّلات قوائم الانتظار المذكورة. ويمكن تثبيتها عبر مدير الحزم Composer:

<div class="content-list" markdown="1">

- Amazon SQS: `aws/aws-sdk-php ~3.0`
- Beanstalkd: `pda/pheanstalk ^7.0|^8.0`
- Redis: `predis/predis ~3.0` أو امتداد PHP phpredis
- [MongoDB](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/queues/): `mongodb/laravel-mongodb`

</div>

<a name="creating-jobs"></a>
## إنشاء المهام

<a name="generating-job-classes"></a>
### توليد أصناف المهام

افتراضيًا، تُخزَّن جميع المهام القابلة للوضع في قائمة الانتظار في تطبيقك داخل المجلد `app/Jobs`. وإذا لم يكن المجلد `app/Jobs` موجودًا، فسيُنشأ عند تشغيل أمر Artisan `make:job`:

```shell
php artisan make:job ProcessPodcast
```

سينفّذ الصنف المولَّد الواجهة `Illuminate\Contracts\Queue\ShouldQueue`، وهذا يخبر Laravel بأن المهمة يجب أن تُدفع إلى قائمة الانتظار لتعمل بصورة غير متزامنة (asynchronously).

> [!NOTE]
> يمكن تخصيص الملفات النموذجية (stubs) الخاصة بالمهام باستخدام [نشر الملفات النموذجية](/docs/{{version}}/artisan#stub-customization).

<a name="class-structure"></a>
### بنية الصنف

أصناف المهام بسيطة جدًا، وتحتوي عادةً على التابع `handle` فقط، وهو الذي يُستدعى عندما تعالج قائمة الانتظار المهمة. للبدء، لنلقِ نظرة على مثال لصنف مهمة. في هذا المثال، سنفترض أننا ندير خدمة لنشر البودكاست، ونحتاج إلى معالجة ملفات البودكاست المرفوعة قبل نشرها:

```php
<?php

namespace App\Jobs;

use App\Models\Podcast;
use App\Services\AudioProcessor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Podcast $podcast,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(AudioProcessor $processor): void
    {
        // Process uploaded podcast...
    }
}
```

لاحظ في هذا المثال أننا استطعنا تمرير [نموذج Eloquent](/docs/{{version}}/eloquent) مباشرةً إلى الدالة البانية (constructor) للمهمة الموضوعة في قائمة الانتظار. وبفضل السمة (trait) `Queueable` التي تستخدمها المهمة، تُسلسَل نماذج Eloquent وعلاقاتها المحمَّلة وتُعاد من التسلسل بسلاسة أثناء معالجة المهمة.

وإذا كانت مهمتك تقبل نموذج Eloquent في دالتها البانية، فلن يُسلسَل إلى قائمة الانتظار إلا معرّف النموذج. وعند معالجة المهمة فعليًا، يعيد نظام قائمة الانتظار تلقائيًا جلب نسخة النموذج الكاملة وعلاقاتها المحمَّلة من قاعدة البيانات. ويتيح هذا الأسلوب في تسلسل النماذج إرسال حمولات مهام أصغر بكثير إلى مشغّل قائمة الانتظار.

<a name="handle-method-dependency-injection"></a>
#### حقن التبعيات في التابع `handle`

يُستدعى التابع `handle` عندما تعالج قائمة الانتظار المهمة. لاحظ أننا نستطيع تحديد أنواع التبعيات (type-hint) في التابع `handle` الخاص بالمهمة. وتحقن [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel هذه التبعيات تلقائيًا.

إذا أردتَ التحكم الكامل في كيفية حقن الحاوية للتبعيات في التابع `handle`، فيمكنك استخدام التابع `bindMethod` الخاص بالحاوية. يقبل `bindMethod` دالة رد نداء (callback) تستقبل المهمة والحاوية. وداخل هذه الدالة يمكنك استدعاء التابع `handle` بالطريقة التي تريدها. وعادةً ما يجب أن تستدعي هذا التابع من التابع `boot` في [مزوّد الخدمة](/docs/{{version}}/providers) (service provider) `App\Providers\AppServiceProvider`:

```php
use App\Jobs\ProcessPodcast;
use App\Services\AudioProcessor;
use Illuminate\Contracts\Foundation\Application;

$this->app->bindMethod([ProcessPodcast::class, 'handle'], function (ProcessPodcast $job, Application $app) {
    return $job->handle($app->make(AudioProcessor::class));
});
```

> [!WARNING]
> يجب تمرير البيانات الثنائية، مثل محتويات الصور الخام، عبر الدالة `base64_encode` قبل تمريرها إلى مهمة موضوعة في قائمة الانتظار. وإلا فقد لا تُسلسَل المهمة إلى JSON بصورة صحيحة عند وضعها في قائمة الانتظار.

<a name="handling-relationships"></a>
#### العلاقات في المهام الموضوعة في قائمة الانتظار

لأن جميع علاقات نماذج Eloquent المحمَّلة تُسلسَل أيضًا عند وضع المهمة في قائمة الانتظار، فقد تصبح السلسلة النصية الناتجة عن تسلسل المهمة كبيرة جدًا أحيانًا. وعلاوة على ذلك، عندما تُعاد المهمة من التسلسل وتُجلب علاقات النموذج من قاعدة البيانات مرة أخرى، فإنها تُجلب كاملةً. وأي قيود طُبِّقت على العلاقات قبل تسلسل النموذج أثناء وضع المهمة في قائمة الانتظار لن تُطبَّق عند إعادة المهمة من التسلسل. لذلك، إذا أردتَ العمل مع جزء من علاقة معيّنة، فيجب أن تعيد تقييد تلك العلاقة داخل مهمتك.

أو، لمنع تسلسل العلاقات، يمكنك استدعاء التابع `withoutRelations` على النموذج عند ضبط قيمة الخاصية. يُرجع هذا التابع نسخة من النموذج دون علاقاته المحمَّلة:

```php
/**
 * Create a new job instance.
 */
public function __construct(
    Podcast $podcast,
) {
    $this->podcast = $podcast->withoutRelations();
}
```

وإذا كنت تحتاج إلى إزالة علاقات محددة فقط مع الإبقاء على الباقي، فيمكنك استخدام التابع `withoutRelation`:

```php
$this->podcast = $podcast->withoutRelation('comments');
```

وإذا كنت تستخدم [ترقية خصائص الدالة البانية في PHP](https://www.php.net/manual/en/language.oop5.decon.php#language.oop5.decon.constructor.promotion) (constructor property promotion) وتريد الإشارة إلى أن نموذج Eloquent معيّن يجب ألا تُسلسَل علاقاته، فيمكنك استخدام سمة PHP (attribute) `WithoutRelations`:

```php
use Illuminate\Queue\Attributes\WithoutRelations;

/**
 * Create a new job instance.
 */
public function __construct(
    #[WithoutRelations]
    public Podcast $podcast,
) {}
```

ولتسهيل الأمر، إذا أردتَ تسلسل جميع النماذج دون علاقاتها، فيمكنك تطبيق سمة PHP `WithoutRelations` على الصنف بأكمله بدلًا من تطبيقها على كل نموذج على حدة:

```php
<?php

namespace App\Jobs;

use App\Models\DistributionPlatform;
use App\Models\Podcast;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\WithoutRelations;

#[WithoutRelations]
class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Podcast $podcast,
        public DistributionPlatform $platform,
    ) {}
}
```

وإذا استقبلت المهمة مجموعة (collection) أو مصفوفة من نماذج Eloquent بدلًا من نموذج واحد، فلن تُستعاد علاقات النماذج الموجودة في تلك المجموعة عند إعادة المهمة من التسلسل وتنفيذها. وذلك لمنع الاستهلاك المفرط للموارد في المهام التي تتعامل مع أعداد كبيرة من النماذج.

<a name="unique-jobs"></a>
### المهام الفريدة

> [!WARNING]
> تتطلب المهام الفريدة مشغّل تخزين مؤقت يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). حاليًا، تدعم مشغّلات التخزين المؤقت `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الأقفال الذرّية (atomic locks).

> [!WARNING]
> لا تنطبق قيود المهام الفريدة على المهام الموجودة داخل الدفعات (batches).

قد ترغب أحيانًا في التأكد من وجود نسخة واحدة فقط من مهمة معيّنة في قائمة الانتظار في أي لحظة. يمكنك ذلك بتنفيذ الواجهة `ShouldBeUnique` في صنف المهمة. لا تتطلب هذه الواجهة تعريف أي توابع إضافية في صنفك:

```php
<?php

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Queue\ShouldBeUnique;

class UpdateSearchIndex implements ShouldQueue, ShouldBeUnique
{
    // ...
}
```

في المثال أعلاه، المهمة `UpdateSearchIndex` فريدة. لذلك لن تُرسَل المهمة إذا كانت هناك نسخة أخرى منها موجودة في قائمة الانتظار ولم تنتهِ معالجتها بعد.

في بعض الحالات، قد ترغب في تعريف «مفتاح» محدد يجعل المهمة فريدة، أو قد ترغب في تحديد مهلة (timeout) تفقد المهمة بعدها صفة الفرادة. ولتحقيق ذلك، يمكنك استخدام سمة PHP `UniqueFor` وتعريف التابع `uniqueId` في صنف مهمتك:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Queue\Attributes\UniqueFor;

#[UniqueFor(3600)]
class UpdateSearchIndex implements ShouldQueue, ShouldBeUnique
{
    /**
     * The product instance.
     *
     * @var \App\Models\Product
     */
    public $product;

    /**
     * Get the unique ID for the job.
     */
    public function uniqueId(): string
    {
        return $this->product->id;
    }
}
```
في المثال أعلاه، المهمة `UpdateSearchIndex` فريدة بحسب معرّف المنتج. لذلك ستُتجاهل أي عمليات إرسال جديدة للمهمة بمعرّف المنتج نفسه إلى أن تكتمل معالجة المهمة الحالية. وبالإضافة إلى ذلك، إذا لم تُعالَج المهمة الحالية خلال ساعة واحدة، فسيُحرَّر قفل الفرادة، ويمكن حينئذٍ إرسال مهمة أخرى بمفتاح الفرادة نفسه إلى قائمة الانتظار.

> [!WARNING]
> إذا كان تطبيقك يرسل المهام من عدة خوادم ويب أو حاويات، فيجب أن تتأكد من أن جميع خوادمك تتصل بخادم التخزين المؤقت المركزي نفسه، ليتمكن Laravel من أن يحدّد بدقة ما إذا كانت المهمة فريدة.

<a name="keeping-jobs-unique-until-processing-begins"></a>
#### إبقاء المهام فريدة حتى بدء المعالجة

افتراضيًا، يُرفع القفل عن المهام الفريدة بعد اكتمال معالجة المهمة أو بعد فشلها في جميع مرات إعادة المحاولة. ومع ذلك، قد تكون هناك حالات ترغب فيها في رفع القفل عن مهمتك قُبيل معالجتها مباشرةً. ولتحقيق ذلك، يجب أن تنفّذ مهمتك العقد `ShouldBeUniqueUntilProcessing` بدلًا من العقد `ShouldBeUnique`:

```php
<?php

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Queue\ShouldBeUniqueUntilProcessing;

class UpdateSearchIndex implements ShouldQueue, ShouldBeUniqueUntilProcessing
{
    // ...
}
```

<a name="unique-job-locks"></a>
#### أقفال المهام الفريدة

خلف الكواليس، عندما تُرسَل مهمة تنفّذ `ShouldBeUnique`، يحاول Laravel الحصول على [قفل](/docs/{{version}}/cache#atomic-locks) بالمفتاح `uniqueId`. وإذا كان القفل محجوزًا بالفعل، فلن تُرسَل المهمة. ويُحرَّر هذا القفل عندما تكتمل معالجة المهمة أو تفشل في جميع مرات إعادة المحاولة. وافتراضيًا، يستخدم Laravel مشغّل التخزين المؤقت الافتراضي للحصول على هذا القفل. ومع ذلك، إذا أردتَ استخدام مشغّل آخر للحصول على القفل، فيمكنك تعريف التابع `uniqueVia` الذي يُرجع مشغّل التخزين المؤقت الذي يجب استخدامه:

```php
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

class UpdateSearchIndex implements ShouldQueue, ShouldBeUnique
{
    // ...

    /**
     * Get the cache driver for the unique job lock.
     */
    public function uniqueVia(): Repository
    {
        return Cache::driver('redis');
    }
}
```

> [!NOTE]
> إذا كنت تحتاج فقط إلى الحدّ من معالجة مهمة ما بالتزامن (concurrently)، فاستخدم البرمجية الوسيطة (middleware) الخاصة بالمهام [WithoutOverlapping](/docs/{{version}}/queues#preventing-job-overlaps) بدلًا من ذلك.

<a name="debounced-jobs"></a>
### المهام المؤجَّلة بالتجميع

قد ترغب أحيانًا في التأكد من أنه عند إرسال المهمة نفسها مرات كثيرة خلال فترة قصيرة، لا يُنفَّذ فعليًا إلا آخر إرسال. يمكنك ذلك بإضافة سمة PHP `DebounceFor` إلى مهمتك:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\DebounceFor;

#[DebounceFor(30)]
class UpdateSearchIndex implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(public int $productId)
    {
    }

    /**
     * Get the debounce ID for the job.
     */
    public function debounceId(): string
    {
        return (string) $this->productId;
    }
}
```

في المثال أعلاه، يؤدي إرسال `UpdateSearchIndex` مرارًا للمنتج نفسه خلال `30` ثانية إلى تجميع الإرسالات (debounce) بحيث لا يعمل إلا آخر إرسال.

وإذا أردتَ وضع حد أقصى لمدة تأجيل مهمة يُعاد إرسالها كثيرًا، فيمكنك تمرير الوسيط `maxWait` إلى سمة PHP `DebounceFor`:

```php
#[DebounceFor(30, maxWait: 120)]
class UpdateSearchIndex implements ShouldQueue
{
    use Queueable;

    // ...
}
```

يمكنك تخصيص مخزن التخزين المؤقت المستخدم لتتبّع التجميع بتعريف التابع `debounceVia` في مهمتك:

```php
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

public function debounceVia(): Repository
{
    return Cache::driver('redis');
}
```

وإذا حلّ إرسال أحدث محل مهمة مؤجَّلة بالتجميع، فسيطلق Laravel الحدث `Illuminate\Queue\Events\JobDebounced` ويزيل المهمة التي حلّ محلها من قائمة الانتظار.

> [!WARNING]
> لا يمكن الجمع بين المهام المؤجَّلة بالتجميع والمهام الفريدة. يجب ألا تنفّذ المهمة التي تستخدم سمة PHP `DebounceFor` الواجهة `ShouldBeUnique`.

> [!WARNING]
> إذا كان تطبيقك يرسل المهام المؤجَّلة بالتجميع من عدة خوادم ويب أو حاويات، فيجب أن تتأكد من أن جميع خوادمك تتصل بخادم التخزين المؤقت المركزي نفسه.

<a name="encrypted-jobs"></a>
### المهام المشفّرة

يتيح لك Laravel ضمان خصوصية بيانات المهمة وسلامتها عبر [التشفير](/docs/{{version}}/encryption). للبدء، أضف الواجهة `ShouldBeEncrypted` إلى صنف المهمة. وبمجرد إضافة هذه الواجهة إلى الصنف، سيشفّر Laravel مهمتك تلقائيًا قبل دفعها إلى قائمة الانتظار:

```php
<?php

use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;

class UpdateSearchIndex implements ShouldQueue, ShouldBeEncrypted
{
    // ...
}
```

<a name="job-middleware"></a>
## البرمجيات الوسيطة للمهام

تتيح لك البرمجيات الوسيطة للمهام (job middleware) تغليف منطق مخصص حول تنفيذ المهام الموضوعة في قائمة الانتظار، مما يقلل الشيفرة المتكررة (boilerplate) داخل المهام نفسها. فعلى سبيل المثال، تأمّل التابع `handle` التالي الذي يستفيد من ميزات تحديد المعدل (rate limiting) في Laravel عبر Redis للسماح بمعالجة مهمة واحدة فقط كل خمس ثوانٍ:

```php
use Illuminate\Support\Facades\Redis;

/**
 * Execute the job.
 */
public function handle(): void
{
    Redis::throttle('key')->block(0)->allow(1)->every(5)->then(function () {
        info('Lock obtained...');

        // Handle job...
    }, function () {
        // Could not obtain lock...

        return $this->release(5);
    });
}
```

على الرغم من أن هذه الشيفرة صحيحة، فإن تنفيذ التابع `handle` يصبح مزدحمًا لأنه مليء بمنطق تحديد المعدل في Redis. وبالإضافة إلى ذلك، يجب تكرار منطق تحديد المعدل هذا في أي مهام أخرى نريد تحديد معدلها. وبدلًا من تحديد المعدل داخل التابع handle، يمكننا تعريف برمجية وسيطة للمهمة تتولى تحديد المعدل:

```php
<?php

namespace App\Jobs\Middleware;

use Closure;
use Illuminate\Support\Facades\Redis;

class RateLimited
{
    /**
     * Process the queued job.
     *
     * @param  \Closure(object): void  $next
     */
    public function handle(object $job, Closure $next): void
    {
        Redis::throttle('key')
            ->block(0)->allow(1)->every(5)
            ->then(function () use ($job, $next) {
                // Lock obtained...

                $next($job);
            }, function () use ($job) {
                // Could not obtain lock...

                $job->release(5);
            });
    }
}
```

كما ترى، وعلى غرار [البرمجيات الوسيطة للمسارات](/docs/{{version}}/middleware)، تستقبل البرمجيات الوسيطة للمهام المهمةَ التي تجري معالجتها ودالة رد نداء (callback) يجب استدعاؤها لمتابعة معالجة المهمة.

يمكنك توليد صنف جديد لبرمجية وسيطة للمهام باستخدام أمر Artisan `make:job-middleware`. وبعد إنشاء البرمجية الوسيطة، يمكن ربطها بالمهمة بإرجاعها من التابع `middleware` الخاص بالمهمة. لا يوجد هذا التابع في المهام التي يهيّئها أمر Artisan `make:job`، لذا ستحتاج إلى إضافته يدويًا إلى صنف مهمتك:

```php
use App\Jobs\Middleware\RateLimited;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [new RateLimited];
}
```

> [!NOTE]
> يمكن أيضًا إسناد البرمجيات الوسيطة للمهام إلى [مستمعي الأحداث القابلين للوضع في قائمة الانتظار](/docs/{{version}}/events#queued-event-listeners) و[أصناف البريد (mailables)](/docs/{{version}}/mail#queueing-mail) و[الإشعارات](/docs/{{version}}/notifications#queueing-notifications).

<a name="rate-limiting"></a>
### تحديد المعدل

على الرغم من أننا عرضنا للتو كيفية كتابة برمجية وسيطة خاصة بك لتحديد معدل المهام، فإن Laravel يتضمن في الواقع برمجية وسيطة لتحديد المعدل يمكنك استخدامها لتحديد معدل تنفيذ المهام. وعلى غرار [محددات معدل المسارات](/docs/{{version}}/routing#defining-rate-limiters)، تُعرَّف محددات معدل المهام باستخدام التابع `for` في الواجهة الساكنة (facade) `RateLimiter`.

فعلى سبيل المثال، قد ترغب في السماح للمستخدمين بالنسخ الاحتياطي لبياناتهم مرة واحدة كل ساعة دون فرض هذا الحد على العملاء المميزين. ولتحقيق ذلك، يمكنك تعريف `RateLimiter` في التابع `boot` ضمن `AppServiceProvider`:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    RateLimiter::for('backups', function (object $job) {
        return $job->user->vipCustomer()
            ? Limit::none()
            : Limit::perHour(1)->by($job->user->id);
    });
}
```

في المثال أعلاه، عرّفنا حدًا للمعدل بالساعة، لكن يمكنك بسهولة تعريف حد للمعدل بالدقائق باستخدام التابع `perMinute`. وبالإضافة إلى ذلك، يمكنك تمرير أي قيمة تريدها إلى التابع `by` الخاص بحد المعدل، لكن هذه القيمة تُستخدم غالبًا لتقسيم حدود المعدل بحسب العميل:

```php
return Limit::perMinute(50)->by($job->user->id);
```

بعد تعريف حد المعدل، يمكنك ربط محدد المعدل بمهمتك باستخدام البرمجية الوسيطة `Illuminate\Queue\Middleware\RateLimited`. وفي كل مرة تتجاوز فيها المهمة حد المعدل، ستعيد هذه البرمجية الوسيطة المهمة إلى قائمة الانتظار (release) مع تأخير مناسب يستند إلى مدة حد المعدل:

```php
use Illuminate\Queue\Middleware\RateLimited;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [new RateLimited('backups')];
}
```

إعادة مهمة خاضعة لتحديد المعدل إلى قائمة الانتظار تزيد مع ذلك إجمالي عدد `attempts` (المحاولات) للمهمة. وقد ترغب في ضبط سمتَي PHP `Tries` و`MaxExceptions` في صنف مهمتك وفقًا لذلك. أو يمكنك استخدام [التابع retryUntil](#time-based-attempts) لتحديد المدة الزمنية التي لا تُعاد بعدها محاولة المهمة.

وباستخدام التابع `releaseAfter`، يمكنك أيضًا تحديد عدد الثواني التي يجب أن تمر قبل محاولة تنفيذ المهمة المُعادة مرة أخرى:

```php
/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new RateLimited('backups'))->releaseAfter(60)];
}
```

وإذا كنت لا تريد إعادة محاولة المهمة عندما يُطبَّق عليها تحديد المعدل، فيمكنك استخدام التابع `dontRelease`:

```php
/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new RateLimited('backups'))->dontRelease()];
}
```

<a name="rate-limiting-with-redis"></a>
#### تحديد المعدل باستخدام Redis

إذا كنت تستخدم Redis، فيمكنك استخدام البرمجية الوسيطة `Illuminate\Queue\Middleware\RateLimitedWithRedis`، وهي مضبوطة بدقة لـRedis وأكثر كفاءة من البرمجية الوسيطة الأساسية لتحديد المعدل:

```php
use Illuminate\Queue\Middleware\RateLimitedWithRedis;

public function middleware(): array
{
    return [new RateLimitedWithRedis('backups')];
}
```

يمكن استخدام التابع `connection` لتحديد اتصال Redis الذي يجب أن تستخدمه البرمجية الوسيطة:

```php
return [(new RateLimitedWithRedis('backups'))->connection('limiter')];
```

<a name="preventing-job-overlaps"></a>
### منع تداخل المهام

يتضمن Laravel البرمجية الوسيطة `Illuminate\Queue\Middleware\WithoutOverlapping` التي تتيح لك منع تداخل المهام استنادًا إلى أي مفتاح تختاره. ويفيد ذلك عندما تعدّل مهمة موضوعة في قائمة الانتظار موردًا يجب ألا تعدّله إلا مهمة واحدة في كل مرة.

فعلى سبيل المثال، لنفترض أن لديك مهمة موضوعة في قائمة الانتظار تحدّث درجة الائتمان لدى المستخدم، وتريد منع تداخل مهام تحديث درجة الائتمان لمعرّف المستخدم نفسه. ولتحقيق ذلك، يمكنك إرجاع البرمجية الوسيطة `WithoutOverlapping` من التابع `middleware` في مهمتك:

```php
use Illuminate\Queue\Middleware\WithoutOverlapping;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [new WithoutOverlapping($this->user->id)];
}
```

إعادة مهمة متداخلة إلى قائمة الانتظار تزيد مع ذلك إجمالي عدد محاولات المهمة. وقد ترغب في ضبط سمتَي PHP `Tries` و`MaxExceptions` في صنف مهمتك وفقًا لذلك. فعلى سبيل المثال، إبقاء `Tries` على القيمة 1 كما هي افتراضيًا سيمنع إعادة محاولة أي مهمة متداخلة لاحقًا.

ستُعاد أي مهام متداخلة من النوع نفسه إلى قائمة الانتظار. ويمكنك أيضًا تحديد عدد الثواني التي يجب أن تمر قبل محاولة تنفيذ المهمة المُعادة مرة أخرى:

```php
/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new WithoutOverlapping($this->order->id))->releaseAfter(60)];
}
```

وإذا أردتَ حذف أي مهام متداخلة فورًا حتى لا تُعاد محاولتها، فيمكنك استخدام التابع `dontRelease`:

```php
/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new WithoutOverlapping($this->order->id))->dontRelease()];
}
```

تعتمد البرمجية الوسيطة `WithoutOverlapping` على ميزة الأقفال الذرّية (atomic lock) في Laravel. وقد تفشل مهمتك أحيانًا بشكل غير متوقع أو تنتهي مهلتها بطريقة لا يُحرَّر معها القفل. لذلك يمكنك تحديد وقت انتهاء صلاحية القفل صراحةً باستخدام التابع `expireAfter`. فعلى سبيل المثال، سيوجّه المثال التالي Laravel إلى تحرير قفل `WithoutOverlapping` بعد ثلاث دقائق من بدء معالجة المهمة:

```php
/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new WithoutOverlapping($this->order->id))->expireAfter(180)];
}
```

> [!WARNING]
> تتطلب البرمجية الوسيطة `WithoutOverlapping` مشغّل تخزين مؤقت يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). حاليًا، تدعم مشغّلات التخزين المؤقت `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الأقفال الذرّية.

<a name="sharing-lock-keys"></a>
#### مشاركة مفاتيح القفل بين أصناف المهام

افتراضيًا، لا تمنع البرمجية الوسيطة `WithoutOverlapping` إلا تداخل المهام من الصنف نفسه. لذلك، وعلى الرغم من أن صنفين مختلفين من المهام قد يستخدمان مفتاح القفل نفسه، فلن يُمنع تداخلهما. ومع ذلك، يمكنك توجيه Laravel إلى تطبيق المفتاح عبر أصناف المهام باستخدام التابع `shared`:

```php
use Illuminate\Queue\Middleware\WithoutOverlapping;

class ProviderIsDown
{
    // ...

    public function middleware(): array
    {
        return [
            (new WithoutOverlapping("status:{$this->provider}"))->shared(),
        ];
    }
}

class ProviderIsUp
{
    // ...

    public function middleware(): array
    {
        return [
            (new WithoutOverlapping("status:{$this->provider}"))->shared(),
        ];
    }
}
```

<a name="throttling-exceptions"></a>
### تقييد الاستثناءات

يتضمن Laravel البرمجية الوسيطة `Illuminate\Queue\Middleware\ThrottlesExceptions` التي تتيح لك تقييد الاستثناءات (throttle). فبمجرد أن ترمي المهمة عددًا معيّنًا من الاستثناءات، تُؤجَّل جميع محاولات تنفيذها اللاحقة إلى أن تنقضي فترة زمنية محددة. وهذه البرمجية الوسيطة مفيدة بصورة خاصة للمهام التي تتعامل مع خدمات خارجية غير مستقرة.

فعلى سبيل المثال، لنفترض أن هناك مهمة موضوعة في قائمة الانتظار تتعامل مع واجهة API لجهة خارجية بدأت ترمي استثناءات. لتقييد الاستثناءات، يمكنك إرجاع البرمجية الوسيطة `ThrottlesExceptions` من التابع `middleware` في مهمتك. وعادةً ما يجب أن تُقرن هذه البرمجية الوسيطة بمهمة تنفّذ [محاولات قائمة على الوقت](#time-based-attempts):

```php
use DateTime;
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [new ThrottlesExceptions(10, 5 * 60)];
}

/**
 * Determine the time at which the job should timeout.
 */
public function retryUntil(): DateTime
{
    return now()->plus(minutes: 30);
}
```

الوسيط الأول الذي تقبله الدالة البانية للبرمجية الوسيطة هو عدد الاستثناءات التي يمكن للمهمة أن ترميها قبل تقييدها، أما الوسيط الثاني فهو عدد الثواني التي يجب أن تنقضي قبل محاولة تنفيذ المهمة مرة أخرى بعد تقييدها. وفي مثال الشيفرة أعلاه، إذا رمت المهمة 10 استثناءات متتالية، فسننتظر 5 دقائق قبل محاولة تنفيذ المهمة مرة أخرى، وذلك ضمن الحد الزمني البالغ 30 دقيقة.

عندما ترمي مهمة استثناءً قبل بلوغ حد الاستثناءات، تُعاد محاولتها عادةً فورًا. ومع ذلك، يمكنك تحديد مدة تأجيل هذه المهمة بالدقائق باستدعاء التابع `backoff` عند ربط البرمجية الوسيطة بالمهمة:

```php
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(10, 5 * 60))->backoff(5)];
}
```

ويقبل التابع `backoff` أيضًا دالة مغلقة (closure) تستقبل الاستثناء المرمي، مما يتيح تحديد مدة التأجيل ديناميكيًا:

```php
use App\Exceptions\RateLimitedException;
use Illuminate\Queue\Middleware\ThrottlesExceptions;
use Throwable;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(10, 5 * 60))->backoff(
        fn (Throwable $throwable) => $throwable instanceof RateLimitedException
            ? $throwable->retryAfterMinutes()
            : 5
    )];
}
```

داخليًا، تستخدم هذه البرمجية الوسيطة نظام التخزين المؤقت في Laravel لتنفيذ تحديد المعدل، ويُستخدم اسم صنف المهمة بوصفه «مفتاح» التخزين المؤقت. ويمكنك تجاوز (override) هذا المفتاح باستدعاء التابع `by` عند ربط البرمجية الوسيطة بمهمتك. وقد يفيد ذلك إذا كانت لديك عدة مهام تتعامل مع الخدمة الخارجية نفسها وتريد أن تتشارك «سلّة» تقييد واحدة، لضمان احترامها حدًا مشتركًا واحدًا:

```php
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(10, 10 * 60))->by('key')];
}
```

افتراضيًا، ستقيّد هذه البرمجية الوسيطة كل استثناء. ويمكنك تعديل هذا السلوك باستدعاء التابع `when` عند ربط البرمجية الوسيطة بمهمتك. وحينئذٍ لن يُقيَّد الاستثناء إلا إذا أرجعت الدالة المغلقة الممرَّرة إلى التابع `when` القيمة `true`:

```php
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(10, 10 * 60))->when(
        fn (Throwable $throwable) => $throwable instanceof HttpClientException
    )];
}
```

وعلى خلاف التابع `when` الذي يعيد المهمة إلى قائمة الانتظار أو يرمي استثناءً، يتيح لك التابع `deleteWhen` حذف المهمة بالكامل عند حدوث استثناء معيّن:

```php
use App\Exceptions\CustomerDeletedException;
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(2, 10 * 60))->deleteWhen(CustomerDeletedException::class)];
}
```

وإذا أردتَ إبلاغ معالج الاستثناءات في تطبيقك بالاستثناءات المقيَّدة، فيمكنك ذلك باستدعاء التابع `report` عند ربط البرمجية الوسيطة بمهمتك. ويمكنك اختياريًا تمرير دالة مغلقة إلى التابع `report`، وحينئذٍ لن يُبلَّغ عن الاستثناء إلا إذا أرجعت الدالة المعطاة القيمة `true`:

```php
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Queue\Middleware\ThrottlesExceptions;

/**
 * Get the middleware the job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(): array
{
    return [(new ThrottlesExceptions(10, 10 * 60))->report(
        fn (Throwable $throwable) => $throwable instanceof HttpClientException
    )];
}
```

<a name="throttling-exceptions-with-redis"></a>
#### تقييد الاستثناءات باستخدام Redis

إذا كنت تستخدم Redis، فيمكنك استخدام البرمجية الوسيطة `Illuminate\Queue\Middleware\ThrottlesExceptionsWithRedis`، وهي مضبوطة بدقة لـRedis وأكثر كفاءة من البرمجية الوسيطة الأساسية لتقييد الاستثناءات:

```php
use Illuminate\Queue\Middleware\ThrottlesExceptionsWithRedis;

public function middleware(): array
{
    return [new ThrottlesExceptionsWithRedis(10, 10 * 60)];
}
```

يمكن استخدام التابع `connection` لتحديد اتصال Redis الذي يجب أن تستخدمه البرمجية الوسيطة:

```php
return [(new ThrottlesExceptionsWithRedis(10, 10 * 60))->connection('limiter')];
```

<a name="releasing-jobs"></a>
### إعادة المهام إلى قائمة الانتظار

تتيح لك البرمجية الوسيطة `Release` إعادة مهمة إلى قائمة الانتظار دون تنفيذها. يعيد التابع `Release::when` المهمة إذا كانت نتيجة الشرط المعطى `true`، بينما يعيدها التابع `Release::unless` إذا كانت نتيجة الشرط `false`:

```php
use Illuminate\Queue\Middleware\Release;

/**
 * Get the middleware the job should pass through.
 */
public function middleware(): array
{
    return [
        Release::when($condition, releaseAfter: 60),
    ];
}
```

إعادة المهمة إلى قائمة الانتظار تزيد مع ذلك إجمالي عدد محاولاتها. وقد ترغب في ضبط سمتَي PHP `Tries` و`MaxExceptions` في صنف مهمتك وفقًا لذلك.

ويمكنك أيضًا تمرير `Closure` إلى التابعين `when` و`unless` لإجراء تقييم شرطي أكثر تعقيدًا:

```php
use Illuminate\Queue\Middleware\Release;

/**
 * Get the middleware the job should pass through.
 */
public function middleware(): array
{
    return [
        Release::when(function (): bool {
            return ! $this->order->isPaid();
        }, releaseAfter: 60),
    ];
}
```

<a name="skipping-jobs"></a>
### تخطي المهام

تتيح لك البرمجية الوسيطة `Skip` تحديد أن مهمة ما يجب تخطيها / حذفها دون الحاجة إلى تعديل منطق المهمة. يحذف التابع `Skip::when` المهمة إذا كانت نتيجة الشرط المعطى `true`، بينما يحذفها التابع `Skip::unless` إذا كانت نتيجة الشرط `false`:

```php
use Illuminate\Queue\Middleware\Skip;

/**
 * Get the middleware the job should pass through.
 */
public function middleware(): array
{
    return [
        Skip::when($condition),
    ];
}
```

ويمكنك أيضًا تمرير `Closure` إلى التابعين `when` و`unless` لإجراء تقييم شرطي أكثر تعقيدًا:

```php
use Illuminate\Queue\Middleware\Skip;

/**
 * Get the middleware the job should pass through.
 */
public function middleware(): array
{
    return [
        Skip::when(function (): bool {
            return $this->shouldSkip();
        }),
    ];
}
```

<a name="dispatching-jobs"></a>
## إرسال المهام

بعد كتابة صنف مهمتك، يمكنك إرسال المهمة (dispatch) باستخدام التابع `dispatch` في المهمة نفسها. والوسائط التي تمرّرها إلى التابع `dispatch` تُعطى للدالة البانية للمهمة:

```php
<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessPodcast;
use App\Models\Podcast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PodcastController extends Controller
{
    /**
     * Store a new podcast.
     */
    public function store(Request $request): RedirectResponse
    {
        $podcast = Podcast::create(/* ... */);

        // ...

        ProcessPodcast::dispatch($podcast);

        return redirect('/podcasts');
    }
}
```

وإذا أردتَ إرسال مهمة بصورة مشروطة، فيمكنك استخدام التابعين `dispatchIf` و`dispatchUnless`:

```php
ProcessPodcast::dispatchIf($accountActive, $podcast);

ProcessPodcast::dispatchUnless($accountSuspended, $podcast);
```

في تطبيقات Laravel الجديدة، يُعرَّف الاتصال `database` بوصفه قائمة الانتظار الافتراضية. ويمكنك تحديد اتصال افتراضي مختلف بقائمة الانتظار بتغيير متغير البيئة `QUEUE_CONNECTION` في ملف `.env` الخاص بتطبيقك.

<a name="delayed-dispatching"></a>
### الإرسال المؤجَّل

إذا أردتَ تحديد أن المهمة يجب ألا تكون متاحة فورًا ليعالجها عامل قائمة الانتظار، فيمكنك استخدام التابع `delay` عند إرسال المهمة. فعلى سبيل المثال، لنحدّد أن المهمة يجب ألا تكون متاحة للمعالجة إلا بعد 10 دقائق من إرسالها:

```php
<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessPodcast;
use App\Models\Podcast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PodcastController extends Controller
{
    /**
     * Store a new podcast.
     */
    public function store(Request $request): RedirectResponse
    {
        $podcast = Podcast::create(/* ... */);

        // ...

        ProcessPodcast::dispatch($podcast)
            ->delay(now()->plus(minutes: 10));

        return redirect('/podcasts');
    }
}
```

وفي بعض الحالات، قد تكون للمهام مدة تأجيل افتراضية مضبوطة. وإذا احتجت إلى تجاوز هذا التأجيل وإرسال مهمة لمعالجتها فورًا، فيمكنك استخدام التابع `withoutDelay`:

```php
ProcessPodcast::dispatch($podcast)->withoutDelay();
```

> [!WARNING]
> الحد الأقصى لمدة التأجيل في خدمة قوائم الانتظار Amazon SQS هو 15 دقيقة.

<a name="synchronous-dispatching"></a>
### الإرسال المتزامن

إذا أردتَ إرسال مهمة وتنفيذها فورًا، أي بصورة متزامنة (synchronously)، فيمكنك استخدام التابع `dispatchSync`. عند استخدام هذا التابع، لن توضع المهمة في قائمة الانتظار، بل ستُنفَّذ فورًا ضمن العملية الحالية:

```php
<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessPodcast;
use App\Models\Podcast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PodcastController extends Controller
{
    /**
     * Store a new podcast.
     */
    public function store(Request $request): RedirectResponse
    {
        $podcast = Podcast::create(/* ... */);

        // Create podcast...

        ProcessPodcast::dispatchSync($podcast);

        return redirect('/podcasts');
    }
}
```

<a name="deferred-dispatching"></a>
#### الإرسال المتزامن المؤجَّل

باستخدام الإرسال المتزامن المؤجَّل، يمكنك إرسال مهمة لتُعالَج ضمن العملية الحالية، لكن بعد إرسال استجابة HTTP إلى المستخدم. يتيح لك ذلك معالجة المهام «الموضوعة في قائمة الانتظار» بصورة متزامنة دون إبطاء تجربة المستخدم مع تطبيقك. ولتأجيل تنفيذ مهمة متزامنة، أرسل المهمة إلى الاتصال `deferred`:

```php
RecordDelivery::dispatch($order)->onConnection('deferred');
```

ويُستخدم الاتصال `deferred` أيضًا بوصفه [قائمة انتظار التبديل عند الفشل](#queue-failover) الافتراضية (failover).

وبالمثل، يعالج الاتصال `background` المهام بعد إرسال استجابة HTTP إلى المستخدم، لكن المهمة تُعالَج في عملية PHP منفصلة تُنشأ لهذا الغرض، مما يتيح لعامل PHP-FPM / التطبيق أن يكون متاحًا للتعامل مع طلب HTTP وارد آخر:

```php
RecordDelivery::dispatch($order)->onConnection('background');
```

<a name="bulk-dispatching"></a>
### الإرسال بالجملة

إذا كنت تحتاج إلى إرسال مهام مستقلة كثيرة دفعة واحدة ولا تحتاج إلى تتبّع [الدفعات](#job-batching) أو دوال رد النداء الخاصة بها، فيمكنك استخدام التابع `bulk` في الواجهة الساكنة `Bus`. سيجمّع Laravel المهام بحسب اتصال قائمة الانتظار المضبوط واسم قائمة الانتظار، ثم يدفع كل مجموعة إلى قائمة الانتظار المناسبة دفعة واحدة:

```php
use App\Jobs\ProcessUser;
use Illuminate\Support\Facades\Bus;

Bus::bulk(
    $users->map(fn ($user) => new ProcessUser($user))
);
```

<a name="preparing-jobs-before-dispatch"></a>
### تحضير المهام قبل الإرسال

إذا كانت المهمة تحتاج إلى تحضير حالتها أو فحصها قبل دفعها إلى قائمة الانتظار، فيمكن للمهمة تنفيذ الواجهة `Illuminate\Contracts\Queue\PreparesForDispatch`. وسيستدعي Laravel التابع `prepareForDispatch` في المهمة قبل إرسالها. وإذا أرجع هذا التابع القيمة `false`، فلن تُرسَل المهمة:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\PreparesForDispatch;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;

class SyncPodcasts implements PreparesForDispatch, ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public array $podcastIds,
    ) {}

    /**
     * Prepare the job before dispatching.
     */
    public function prepareForDispatch(): bool
    {
        return collect($this->podcastIds)
            ->reject(fn (int $id) => Cache::has("podcast-syncing:{$id}"))
            ->isNotEmpty();
    }
}
```

<a name="jobs-and-database-transactions"></a>
### المهام ومعاملات قاعدة البيانات

على الرغم من أنه لا بأس تمامًا بإرسال المهام داخل معاملات قاعدة البيانات (transactions)، فيجب أن تحرص بشكل خاص على التأكد من أن مهمتك ستُنفَّذ فعلًا بنجاح. فعند إرسال مهمة داخل معاملة، من الممكن أن يعالج أحد العمّال المهمة قبل أن تُعتمد المعاملة الأم (commit). وعندما يحدث ذلك، فقد لا تنعكس بعدُ في قاعدة البيانات أي تحديثات أجريتها على النماذج أو سجلات قاعدة البيانات أثناء المعاملة. وبالإضافة إلى ذلك، قد لا تكون أي نماذج أو سجلات قاعدة بيانات أُنشئت داخل المعاملة موجودة في قاعدة البيانات.

لحسن الحظ، يوفّر Laravel عدة طرق لتجنّب هذه المشكلة. أولًا، يمكنك ضبط خيار الاتصال `after_commit` في مصفوفة إعدادات اتصال قائمة الانتظار:

```php
'redis' => [
    'driver' => 'redis',
    // ...
    'after_commit' => true,
],
```

عندما تكون قيمة الخيار `after_commit` هي `true`، يمكنك إرسال المهام داخل معاملات قاعدة البيانات، لكن Laravel سينتظر إلى أن تُعتمد معاملات قاعدة البيانات الأم المفتوحة قبل أن يرسل المهمة فعليًا. وبالطبع، إذا لم تكن هناك معاملات مفتوحة في قاعدة البيانات حاليًا، فستُرسَل المهمة فورًا.

وإذا جرى التراجع عن معاملة (rollback) بسبب استثناء حدث أثناءها، فستُهمَل المهام التي أُرسلت خلال تلك المعاملة.

> [!NOTE]
> سيؤدي ضبط خيار الإعدادات `after_commit` على `true` أيضًا إلى إرسال أي مستمعي أحداث وأصناف بريد (mailables) وإشعارات وأحداث بث موضوعة في قائمة الانتظار بعد اعتماد جميع معاملات قاعدة البيانات المفتوحة.

<a name="specifying-commit-dispatch-behavior-inline"></a>
#### تحديد سلوك الإرسال بعد اعتماد المعاملة ضمن الاستدعاء نفسه

إذا لم تضبط خيار إعدادات اتصال قائمة الانتظار `after_commit` على `true`، فلا يزال بإمكانك الإشارة إلى أن مهمة معيّنة يجب أن تُرسَل بعد اعتماد جميع معاملات قاعدة البيانات المفتوحة. ولتحقيق ذلك، يمكنك إلحاق التابع `afterCommit` بعملية الإرسال:

```php
use App\Jobs\ProcessPodcast;

ProcessPodcast::dispatch($podcast)->afterCommit();
```

وبالمثل، إذا كان خيار الإعدادات `after_commit` مضبوطًا على `true`، فيمكنك الإشارة إلى أن مهمة معيّنة يجب أن تُرسَل فورًا دون انتظار اعتماد أي معاملات قاعدة بيانات مفتوحة:

```php
ProcessPodcast::dispatch($podcast)->beforeCommit();
```

<a name="job-chaining"></a>
### سلاسل المهام

تتيح لك سلاسل المهام (job chaining) تحديد قائمة من المهام الموضوعة في قائمة الانتظار يجب تشغيلها بالتتابع بعد نجاح تنفيذ المهمة الأساسية. وإذا فشلت إحدى مهام السلسلة، فلن تُشغَّل بقية المهام. ولتنفيذ سلسلة مهام موضوعة في قائمة الانتظار، يمكنك استخدام التابع `chain` الذي توفره الواجهة الساكنة `Bus`. وناقل الأوامر (command bus) في Laravel مكوّن منخفض المستوى يُبنى عليه إرسال المهام الموضوعة في قائمة الانتظار:

```php
use App\Jobs\OptimizePodcast;
use App\Jobs\ProcessPodcast;
use App\Jobs\ReleasePodcast;
use Illuminate\Support\Facades\Bus;

Bus::chain([
    new ProcessPodcast,
    new OptimizePodcast,
    new ReleasePodcast,
])->dispatch();
```

وبالإضافة إلى نسخ أصناف المهام، يمكنك أيضًا وضع دوال مغلقة في السلسلة:

```php
Bus::chain([
    new ProcessPodcast,
    new OptimizePodcast,
    function () {
        Podcast::update(/* ... */);
    },
])->dispatch();
```

> [!WARNING]
> حذف المهام باستخدام التابع `$this->delete()` داخل المهمة لا يمنع معالجة المهام المتسلسلة. لا يتوقف تنفيذ السلسلة إلا إذا فشلت إحدى المهام في السلسلة.

<a name="chain-connection-queue"></a>
#### اتصال السلسلة وقائمة انتظارها

إذا أردتَ تحديد الاتصال وقائمة الانتظار اللذين يجب استخدامهما للمهام المتسلسلة، فيمكنك استخدام التابعين `onConnection` و`onQueue`. يحدد هذان التابعان اتصال قائمة الانتظار واسمها اللذين يجب استخدامهما ما لم تُسنَد إلى المهمة صراحةً قائمة انتظار أو اتصال مختلف:

```php
Bus::chain([
    new ProcessPodcast,
    new OptimizePodcast,
    new ReleasePodcast,
])->onConnection('redis')->onQueue('podcasts')->dispatch();
```

<a name="adding-jobs-to-the-chain"></a>
#### إضافة مهام إلى السلسلة

قد تحتاج أحيانًا إلى إضافة مهمة في بداية سلسلة مهام قائمة أو في نهايتها من داخل مهمة أخرى في تلك السلسلة. يمكنك ذلك باستخدام التابعين `prependToChain` و`appendToChain`:

```php
/**
 * Execute the job.
 */
public function handle(): void
{
    // ...

    // Prepend to the current chain, run job immediately after current job...
    $this->prependToChain(new TranscribePodcast);

    // Append to the current chain, run job at end of chain...
    $this->appendToChain(new TranscribePodcast);
}
```

<a name="chain-failures"></a>
#### فشل السلسلة

عند إنشاء سلسلة مهام، يمكنك استخدام التابع `catch` لتحديد دالة مغلقة يجب استدعاؤها إذا فشلت إحدى المهام داخل السلسلة. وستستقبل دالة رد النداء المعطاة نسخة `Throwable` التي تسببت في فشل المهمة:

```php
use Illuminate\Support\Facades\Bus;
use Throwable;

Bus::chain([
    new ProcessPodcast,
    new OptimizePodcast,
    new ReleasePodcast,
])->catch(function (Throwable $e) {
    // A job within the chain has failed...
})->dispatch();
```

> [!WARNING]
> لأن دوال رد النداء الخاصة بالسلسلة تُسلسَل وتُنفَّذ لاحقًا بواسطة قائمة الانتظار في Laravel، فيجب ألا تستخدم المتغير `$this` داخلها.

<a name="customizing-the-queue-and-connection"></a>
### تخصيص قائمة الانتظار والاتصال

<a name="dispatching-to-a-particular-queue"></a>
#### الإرسال إلى قائمة انتظار معيّنة

بدفع المهام إلى قوائم انتظار مختلفة، يمكنك «تصنيف» مهامك الموضوعة في قائمة الانتظار، بل وترتيب أولوياتها من خلال عدد العمّال الذين تخصصهم لكل قائمة انتظار. وتذكّر أن هذا لا يدفع المهام إلى «اتصالات» مختلفة بقوائم الانتظار كما هي معرَّفة في ملف إعدادات قائمة الانتظار، بل إلى قوائم انتظار محددة ضمن اتصال واحد فقط. ولتحديد قائمة الانتظار، استخدم التابع `onQueue` عند إرسال المهمة:

```php
<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessPodcast;
use App\Models\Podcast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PodcastController extends Controller
{
    /**
     * Store a new podcast.
     */
    public function store(Request $request): RedirectResponse
    {
        $podcast = Podcast::create(/* ... */);

        // Create podcast...

        ProcessPodcast::dispatch($podcast)->onQueue('processing');

        return redirect('/podcasts');
    }
}
```

أو يمكنك تحديد قائمة انتظار المهمة باستدعاء التابع `onQueue` داخل الدالة البانية للمهمة:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        $this->onQueue('processing');
    }
}
```

<a name="dispatching-to-a-particular-connection"></a>
#### الإرسال إلى اتصال معيّن

إذا كان تطبيقك يتعامل مع عدة اتصالات بقوائم الانتظار، فيمكنك تحديد الاتصال الذي تُدفع إليه المهمة باستخدام التابع `onConnection`:

```php
<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessPodcast;
use App\Models\Podcast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PodcastController extends Controller
{
    /**
     * Store a new podcast.
     */
    public function store(Request $request): RedirectResponse
    {
        $podcast = Podcast::create(/* ... */);

        // Create podcast...

        ProcessPodcast::dispatch($podcast)->onConnection('sqs');

        return redirect('/podcasts');
    }
}
```

ويمكنك استدعاء التابعين `onConnection` و`onQueue` بالتسلسل معًا لتحديد الاتصال وقائمة الانتظار للمهمة:

```php
ProcessPodcast::dispatch($podcast)
    ->onConnection('sqs')
    ->onQueue('processing');
```

أو يمكنك تحديد اتصال المهمة باستدعاء التابع `onConnection` داخل الدالة البانية للمهمة:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        $this->onConnection('sqs');
    }
}
```

<a name="queue-routing"></a>
#### توجيه قوائم الانتظار

يمكنك استخدام التابع `route` في الواجهة الساكنة `Queue` لتعريف اتصال وقائمة انتظار افتراضيين لأصناف مهام محددة. ويفيد ذلك عندما تريد التأكد من أن مهامًا معيّنة تستخدم دائمًا قوائم انتظار محددة دون الحاجة إلى تحديد الاتصال أو قائمة الانتظار في المهمة نفسها.

وبالإضافة إلى توجيه أصناف مهام محددة، يمكنك أيضًا تمرير واجهة (interface) أو سمة (trait) أو صنف أب إلى التابع `route`. وعند ذلك، ستستخدم أي مهمة تنفّذ الواجهة أو تستخدم السمة أو توسّع الصنف الأب الاتصال وقائمة الانتظار المضبوطين تلقائيًا.

وعادةً ما يجب أن تستدعي التابع `route` من التابع `boot` في أحد مزوّدي الخدمات:

```php
use App\Concerns\RequiresVideo;
use App\Jobs\ProcessPodcast;
use App\Jobs\ProcessVideo;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Support\Facades\Queue;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Queue::route(ProcessPodcast::class, connection: 'redis', queue: 'podcasts');
    Queue::route(RequiresVideo::class, queue: 'video');
    Queue::route(ShouldBroadcast::class, queue: 'events');
}
```

وعند تحديد اتصال دون قائمة انتظار، ستُرسَل المهمة إلى قائمة الانتظار الافتراضية:

```php
Queue::route(ProcessPodcast::class, connection: 'redis');
```

ويمكنك أيضًا توجيه عدة أصناف مهام دفعة واحدة بتمرير مصفوفة إلى التابع `route`:

```php
Queue::route([
    ProcessPodcast::class => ['redis', 'podcasts'], // Connection and queue
    ProcessVideo::class => 'videos', // Queue only (uses default connection)
]);
```

> [!NOTE]
> لا يزال بإمكان كل مهمة على حدة أن تتجاوز توجيه قوائم الانتظار.

يمكنك استخدام التابع `forward` لتحويل المهام من قائمة انتظار إلى قائمة انتظار أخرى و/أو اتصال آخر. ويفيد ذلك عندما تحتاج إلى تغيير البنية التحتية لقوائم الانتظار دون تعديل كل مهمة أو كل موضع إرسال على حدة:

```php
Queue::forward('reports', 'reports.fifo', 'sqs');
Queue::forward('payments', connection: 'sqs');
Queue::forward('updates', 'notifications');
```

ويمكنك أيضًا تحويل عدة قوائم انتظار دفعة واحدة بتمرير مصفوفة:

```php
Queue::forward([
    'reports' => 'reports.fifo',
    'emails' => 'emails.fifo',
], connection: 'sqs');
```

وللاتصال الصريح المضبوط في المهمة الأسبقية على الاتصال المحوَّل إليه.

<a name="max-job-attempts-and-timeout"></a>
### تحديد الحد الأقصى لمحاولات المهمة وقيم المهلة

<a name="max-attempts"></a>
#### الحد الأقصى للمحاولات

محاولات المهمة مفهوم أساسي في نظام قوائم الانتظار في Laravel، ويعتمد عليها كثير من الميزات المتقدمة. وعلى الرغم من أنها قد تبدو مربكة في البداية، فمن المهم أن تفهم كيف تعمل قبل تعديل الإعدادات الافتراضية.

عند إرسال مهمة، تُدفع إلى قائمة الانتظار. ثم يلتقطها عامل ويحاول تنفيذها. وهذه هي محاولة المهمة.

ومع ذلك، فإن المحاولة لا تعني بالضرورة أن التابع `handle` في المهمة قد نُفِّذ. إذ يمكن أيضًا «استهلاك» المحاولات بعدة طرق:

<div class="content-list" markdown="1">

- تواجه المهمة استثناءً غير معالَج أثناء التنفيذ.
- تُعاد المهمة إلى قائمة الانتظار يدويًا باستخدام `$this->release()`.
- تفشل برمجية وسيطة مثل `WithoutOverlapping` أو `RateLimited` في الحصول على قفل وتعيد المهمة إلى قائمة الانتظار.
- انتهت مهلة المهمة.
- يعمل التابع `handle` في المهمة ويكتمل دون أن يرمي استثناءً.

</div>

من المرجح أنك لا تريد الاستمرار في محاولة تنفيذ المهمة إلى ما لا نهاية. لذلك يوفّر Laravel طرقًا متعددة لتحديد عدد مرات محاولة تنفيذ المهمة أو المدة التي يمكن خلالها محاولة تنفيذها.

> [!NOTE]
> افتراضيًا، لن يحاول Laravel تنفيذ المهمة إلا مرة واحدة. وإذا كانت مهمتك تستخدم برمجيات وسيطة مثل `WithoutOverlapping` أو `RateLimited`، أو إذا كنت تعيد المهام يدويًا، فمن المرجح أنك ستحتاج إلى زيادة عدد المحاولات المسموح بها عبر الخيار `tries`.

من الطرق لتحديد الحد الأقصى لعدد مرات محاولة تنفيذ المهمة استخدام الخيار `--tries` في سطر أوامر Artisan. وسيسري هذا على جميع المهام التي يعالجها العامل ما لم تحدّد المهمة التي تجري معالجتها عدد مرات محاولة تنفيذها:

```shell
php artisan queue:work --tries=3
```

إذا تجاوزت المهمة الحد الأقصى لعدد محاولاتها، فستُعدّ مهمة «فاشلة». ولمزيد من المعلومات حول التعامل مع المهام الفاشلة، راجع [توثيق المهام الفاشلة](#dealing-with-failed-jobs). وإذا مُرِّر `--tries=0` إلى الأمر `queue:work`، فستُعاد محاولة المهمة إلى ما لا نهاية.

ويمكنك اتباع أسلوب أكثر دقة بتحديد الحد الأقصى لعدد مرات محاولة تنفيذ المهمة في صنف المهمة نفسه باستخدام سمة PHP `Tries`. وإذا حُدِّد الحد الأقصى للمحاولات في المهمة، فستكون له الأسبقية على قيمة `--tries` الممرَّرة في سطر الأوامر:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\Tries;

#[Tries(5)]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

وإذا كنت تحتاج إلى تحكم ديناميكي في الحد الأقصى لمحاولات مهمة معيّنة، فيمكنك تعريف التابع `tries` في المهمة:

```php
/**
 * Determine number of times the job may be attempted.
 */
public function tries(): int
{
    return 5;
}
```

<a name="time-based-attempts"></a>
#### المحاولات القائمة على الوقت

بدلًا من تحديد عدد مرات محاولة تنفيذ المهمة قبل أن تفشل، يمكنك تحديد وقت لا تُعاد محاولة المهمة بعده. وهذا يتيح محاولة تنفيذ المهمة أي عدد من المرات ضمن إطار زمني معيّن. ولتحديد الوقت الذي لا تُعاد محاولة المهمة بعده، أضف التابع `retryUntil` إلى صنف مهمتك. ويجب أن يُرجع هذا التابع نسخة من `DateTime`:

```php
use DateTime;

/**
 * Determine the time at which the job should timeout.
 */
public function retryUntil(): DateTime
{
    return now()->plus(minutes: 10);
}
```

وإذا عُرِّف كل من `retryUntil` و`tries`، فإن Laravel يعطي الأسبقية للتابع `retryUntil`.

أو يمكنك تعريف نافذة إعادة محاولة نسبية باستخدام سمة PHP `RetryFor` في صنف مهمتك:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\RetryFor;

#[RetryFor(hours: 1)]
class ProcessPodcast implements ShouldQueue
{
    use Queueable;
}
```

يحدد الوسيط الأول المدة بالثواني، أو يمكنك تمرير الوسيطين المسمَّيين `minutes` و`hours`:

```php
#[RetryFor(90)]
#[RetryFor(minutes: 10)]
#[RetryFor(hours: 4)]
#[RetryFor(hours: 1, minutes: 30)]
```

وإذا عُرِّف التابع `retryUntil` أو الخاصية `retryUntil` في صنف المهمة، فستكون له الأسبقية على سمة PHP `RetryFor`.

> [!NOTE]
> يمكنك أيضًا تعريف سمة PHP `Tries` أو `RetryFor` أو التابع `retryUntil` في [مستمعي الأحداث الموضوعين في قائمة الانتظار](/docs/{{version}}/events#queued-event-listeners) و[الإشعارات الموضوعة في قائمة الانتظار](/docs/{{version}}/notifications#queueing-notifications).

<a name="max-exceptions"></a>
#### الحد الأقصى للاستثناءات

قد ترغب أحيانًا في تحديد أن المهمة يمكن محاولة تنفيذها مرات كثيرة، لكنها يجب أن تفشل إذا كانت إعادات المحاولة ناتجة عن عدد معيّن من الاستثناءات غير المعالَجة (بخلاف إعادتها مباشرةً بالتابع `release`). ولتحقيق ذلك، يمكنك استخدام سمتَي PHP `Tries` و`MaxExceptions` في صنف مهمتك:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\MaxExceptions;
use Illuminate\Queue\Attributes\Tries;
use Illuminate\Support\Facades\Redis;

#[Tries(25)]
#[MaxExceptions(3)]
class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Redis::throttle('key')->allow(10)->every(60)->then(function () {
            // Lock obtained, process the podcast...
        }, function () {
            // Unable to obtain lock...
            return $this->release(10);
        });
    }
}
```

في هذا المثال، تُعاد المهمة إلى قائمة الانتظار لمدة عشر ثوانٍ إذا لم يتمكن التطبيق من الحصول على قفل Redis، وستستمر إعادة محاولتها حتى 25 مرة. لكن المهمة ستفشل إذا رمت ثلاثة استثناءات غير معالَجة.

افتراضيًا، لا تُحتسب المحاولة التي تنتهي لأن عملية العامل تعطلت أو أُنهيت قسرًا، كما يحدث عند نفاد الذاكرة، ضمن الحد الأقصى لعدد استثناءات المهمة. وإذا أردتَ أن تُحتسب هذه المحاولات استثناءً، فيمكنك إضافة سمة PHP `CountCrashesAsExceptions` إلى صنف مهمتك:

```php
use Illuminate\Queue\Attributes\CountCrashesAsExceptions;
use Illuminate\Queue\Attributes\MaxExceptions;
use Illuminate\Queue\Attributes\Tries;

#[Tries(25)]
#[MaxExceptions(3)]
#[CountCrashesAsExceptions]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

عند وجود هذه السمة، يخزّن العامل علامة في ذاكرة التخزين المؤقت لتطبيقك أثناء معالجة المهمة. وإذا كانت العلامة لا تزال موجودة عند محاولة تنفيذ المهمة في المرة التالية، فستُحتسب المحاولة السابقة استثناءً.

<a name="stopping-retries-by-exception"></a>
#### إيقاف إعادة المحاولة بحسب الاستثناء

قد يدل الاستثناء أحيانًا على أن المهمة الموضوعة في قائمة الانتظار يجب أن تفشل فورًا بدلًا من إعادتها لمحاولة أخرى. ويمكنك ضبط أنواع الاستثناءات التي يجب أن توقف إعادة محاولة المهام باستخدام تابع الاستثناءات `dontRetry` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use App\Exceptions\InvalidPodcastSourceException;
use Illuminate\Foundation\Configuration\Exceptions;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontRetry([
        InvalidPodcastSourceException::class,
    ]);
})
```

وإذا كنت تحتاج إلى مزيد من التحكم في وقت إيقاف إعادة المحاولة، فيمكنك تمرير دالة مغلقة إلى التابع `dontRetryWhen`. وعندما تُرجع الدالة `true`، ستُعلَّم المهمة بأنها فاشلة ولن تُعاد محاولتها:

```php
use App\Exceptions\PodcastProcessingException;
use Illuminate\Foundation\Configuration\Exceptions;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontRetryWhen(function (PodcastProcessingException $e) {
        return $e->reason() === 'Subscription expired';
    });
})
```

<a name="timeout"></a>
#### المهلة

غالبًا ما تعرف تقريبًا المدة التي تتوقع أن تستغرقها مهامك الموضوعة في قائمة الانتظار. ولهذا السبب، يتيح لك Laravel تحديد قيمة «مهلة» (timeout). وافتراضيًا، قيمة المهلة هي 60 ثانية. وإذا استمرت معالجة مهمة لمدة تزيد على عدد الثواني المحدد في قيمة المهلة، فسيخرج العامل الذي يعالج المهمة بخطأ. وعادةً ما يُعاد تشغيل العامل تلقائيًا بواسطة [مدير عمليات مضبوط على خادمك](#supervisor-configuration).

ويمكن تحديد الحد الأقصى لعدد الثواني التي يمكن أن تعمل فيها المهام باستخدام الخيار `--timeout` في سطر أوامر Artisan:

```shell
php artisan queue:work --timeout=30
```

وإذا تجاوزت المهمة الحد الأقصى لمحاولاتها بسبب انتهاء مهلتها باستمرار، فستُعلَّم بأنها فاشلة.

ويمكنك أيضًا تحديد الحد الأقصى لعدد الثواني المسموح بها لتشغيل مهمة باستخدام سمة PHP `Timeout` في صنف المهمة. وإذا حُدِّدت المهلة في المهمة، فستكون لها الأسبقية على أي مهلة محددة في سطر الأوامر:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\Timeout;

#[Timeout(120)]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

وقد لا تحترم أحيانًا العمليات التي تبقى محجوبة بانتظار الإدخال والإخراج (IO)، مثل المقابس (sockets) أو اتصالات HTTP الصادرة، المهلة التي حددتَها. لذلك، عند استخدام هذه الميزات، يجب أن تحاول دائمًا تحديد مهلة باستخدام واجهاتها البرمجية أيضًا. فعلى سبيل المثال، عند استخدام [Guzzle](https://docs.guzzlephp.org)، يجب أن تحدّد دائمًا قيمة مهلة للاتصال وأخرى للطلب.

> [!WARNING]
> يجب تثبيت امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php) لتتمكن من تحديد مهلات المهام. وبالإضافة إلى ذلك، يجب أن تكون قيمة «المهلة» للمهمة دائمًا أقل من قيمة [«إعادة المحاولة بعد»](#job-expiration) الخاصة بها. وإلا فقد تُعاد محاولة المهمة قبل أن تنتهي من التنفيذ فعليًا أو تنتهي مهلتها. ولا يكون للخيار `--timeout` أي تأثير عند استدعاء الأمر `queue:work` مع الخيار `--once`.

<a name="failing-on-timeout"></a>
#### الفشل عند انتهاء المهلة

إذا أردتَ الإشارة إلى أن المهمة يجب أن تُعلَّم بأنها [فاشلة](#dealing-with-failed-jobs) عند انتهاء المهلة، فيمكنك استخدام سمة PHP `FailOnTimeout` في صنف المهمة:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\FailOnTimeout;

#[FailOnTimeout]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

> [!NOTE]
> افتراضيًا، عندما تنتهي مهلة المهمة، فإنها تستهلك محاولة واحدة وتُعاد إلى قائمة الانتظار (إذا كانت إعادة المحاولة مسموحًا بها). لكن إذا ضبطتَ المهمة لتفشل عند انتهاء المهلة، فلن تُعاد محاولتها بغض النظر عن القيمة المحددة لعدد المحاولات.

<a name="sqs-fifo-and-fair-queues"></a>
### قوائم SQS من نوع FIFO والقوائم العادلة

يدعم Laravel قوائم [Amazon SQS من نوع FIFO (الداخل أولًا يخرج أولًا)](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fifo-queues.html) و[القوائم العادلة](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html) (fair queues). تتيح لك قوائم FIFO معالجة المهام بالترتيب الدقيق الذي أُرسلت به، مع ضمان المعالجة مرة واحدة تمامًا عبر إزالة تكرار الرسائل (deduplication).

تتطلب قوائم FIFO معرّف مجموعة رسائل (message group ID) لتحديد المهام التي يمكن معالجتها بالتوازي. تُعالَج المهام التي لها معرّف المجموعة نفسه بالتتابع، بينما يمكن معالجة الرسائل ذات معرّفات المجموعات المختلفة بالتزامن.

يوفّر Laravel التابع السلس `onGroup` لتحديد معرّف مجموعة الرسائل عند إرسال المهام:

```php
ProcessOrder::dispatch($order)
    ->onGroup("customer-{$order->customer_id}");
```

وإذا أرسلتَ مهمة إلى قائمة SQS من نوع FIFO دون تحديد مجموعة رسائل، فسيستخدم Laravel اسم قائمة الانتظار بوصفه معرّف مجموعة الرسائل.

تدعم قوائم SQS من نوع FIFO إزالة تكرار الرسائل لضمان المعالجة مرة واحدة تمامًا. نفّذ التابع `deduplicationId` في صنف مهمتك لتوفير معرّف مخصص لإزالة التكرار:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessSubscriptionRenewal implements ShouldQueue
{
    use Queueable;

    // ...

    /**
     * Get the job's deduplication ID.
     */
    public function deduplicationId(): string
    {
        return "renewal-{$this->subscription->id}";
    }
}
```

<a name="fair-queues"></a>
#### القوائم العادلة

إذا كنت تستخدم قائمة انتظار SQS قياسية، فإن تحديد مجموعة رسائل يفعّل التوزيع العادل. وبعبارة أخرى، بمجرد إسناد المجموعات، ستستخدمها SQS للحفاظ على توزيع عادل بين المستأجرين (tenants) / أحمال العمل. ولا حاجة إلى أي إعدادات إضافية في Laravel.

وبدلًا من استدعاء `onGroup` وقت الإرسال، يمكنك أيضًا تعريف التابع `messageGroup` مباشرةً في المهمة:

```php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessOrder implements ShouldQueue
{
    use Queueable;

    // ...

    /**
     * Get the job's message group.
     */
    public function messageGroup(): string
    {
        return "customer-{$this->order->customer_id}";
    }
}
```

<a name="fifo-listeners-mail-and-notifications"></a>
#### المستمعون والبريد والإشعارات مع قوائم FIFO

عند استخدام قوائم FIFO، ستحتاج أيضًا إلى تعريف مجموعات الرسائل في المستمعين والبريد والإشعارات. أو يمكنك إرسال ما يوضع في قائمة الانتظار من نسخ هذه الكائنات إلى قائمة ليست من نوع FIFO.

ولتعريف مجموعة الرسائل لـ[مستمع حدث موضوع في قائمة الانتظار](/docs/{{version}}/events#queued-event-listeners)، عرّف التابع `messageGroup` في المستمع. ويمكنك أيضًا تعريف التابع `deduplicator` اختياريًا، وهو يستقبل الحدث ويجب أن يُرجع دالة مغلقة تولّد معرّف إزالة التكرار:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Closure;

class SendShipmentNotification
{
    // ...

    /**
     * Get the job's message group.
     */
    public function messageGroup(): string
    {
        return 'shipments';
    }

    /**
     * Get the job's deduplicator.
     */
    public function deduplicator(OrderShipped $event): Closure
    {
        return fn () => "shipment-notification-{$event->order->id}";
    }
}
```

وعند إرسال [رسالة بريد](/docs/{{version}}/mail) ستوضع في قائمة انتظار من نوع FIFO، يجب أن تستدعي التابع `onGroup` والتابع `withDeduplicator` اختياريًا عند إرسال الرسالة:

```php
use App\Mail\InvoicePaid;
use Illuminate\Support\Facades\Mail;

$invoicePaid = (new InvoicePaid($invoice))
    ->onGroup('invoices')
    ->withDeduplicator(fn () => 'invoices-'.$invoice->id);

Mail::to($request->user())->send($invoicePaid);
```

وعند إرسال [إشعار](/docs/{{version}}/notifications) سيوضع في قائمة انتظار من نوع FIFO، يجب أن تستدعي التابع `onGroup` والتابع `withDeduplicator` اختياريًا عند إرسال الإشعار:

```php
use App\Notifications\InvoicePaid;

$invoicePaid = (new InvoicePaid($invoice))
    ->onGroup('invoices')
    ->withDeduplicator(fn () => 'invoices-'.$invoice->id);

$user->notify($invoicePaid);
```

<a name="queue-failover"></a>
### التبديل عند الفشل في قوائم الانتظار

يوفّر مشغّل قائمة الانتظار `failover` وظيفة التبديل التلقائي عند الفشل (failover) عند دفع المهام إلى قائمة الانتظار. فإذا فشل الاتصال الأساسي بقائمة الانتظار في إعدادات `failover` لأي سبب، فسيحاول Laravel تلقائيًا دفع المهمة إلى الاتصال التالي المضبوط في القائمة. ويفيد ذلك بصورة خاصة في ضمان التوافر العالي في بيئات الإنتاج التي تكون فيها موثوقية قائمة الانتظار أمرًا حاسمًا.

لضبط اتصال قائمة انتظار بالتبديل عند الفشل، حدّد المشغّل `failover` ووفّر مصفوفة بأسماء الاتصالات التي يجب تجريبها بالترتيب. وافتراضيًا، يتضمن Laravel مثالًا لإعدادات التبديل عند الفشل في ملف الإعدادات `config/queue.php` الخاص بتطبيقك:

```php
'failover' => [
    'driver' => 'failover',
    'connections' => [
        'redis',
        'database',
        'sync',
    ],
],
```

بعد ضبط اتصال يستخدم المشغّل `failover`، ستحتاج إلى تعيين اتصال التبديل عند الفشل بوصفه اتصال قائمة الانتظار الافتراضي في ملف `.env` الخاص بتطبيقك للاستفادة من وظيفة التبديل عند الفشل:

```ini
QUEUE_CONNECTION=failover
```

بعد ذلك، شغّل عاملًا واحدًا على الأقل لكل اتصال في قائمة اتصالات التبديل عند الفشل:

```shell
php artisan queue:work redis
php artisan queue:work database
```

> [!NOTE]
> لا تحتاج إلى تشغيل عامل للاتصالات التي تستخدم مشغّلات قوائم الانتظار `sync` أو `background` أو `deferred`، لأن هذه المشغّلات تعالج المهام داخل عملية PHP الحالية.

وعندما تفشل عملية على اتصال بقائمة الانتظار ويُفعَّل التبديل عند الفشل، سيطلق Laravel الحدث `Illuminate\Queue\Events\QueueFailedOver`، مما يتيح لك الإبلاغ عن فشل اتصال قائمة الانتظار أو تسجيله.

> [!NOTE]
> إذا كنت تستخدم Laravel Horizon، فتذكّر أن Horizon يدير قوائم Redis فقط. وإذا كانت قائمة التبديل عند الفشل لديك تتضمن `database`، فيجب أن تشغّل عملية `php artisan queue:work database` عادية إلى جانب Horizon.

<a name="error-handling"></a>
### معالجة الأخطاء

إذا رُمي استثناء أثناء معالجة المهمة، فستُعاد المهمة تلقائيًا إلى قائمة الانتظار لتُعاد محاولتها. وستستمر إعادتها إلى أن تبلغ الحد الأقصى لعدد المحاولات الذي يسمح به تطبيقك. ويُحدَّد الحد الأقصى لعدد المحاولات بالخيار `--tries` المستخدم في أمر Artisan `queue:work`. أو يمكن تحديد الحد الأقصى لعدد المحاولات في صنف المهمة نفسه. ويمكن [الاطلاع أدناه](#running-the-queue-worker) على مزيد من المعلومات حول تشغيل عامل قائمة الانتظار.

<a name="manually-releasing-a-job"></a>
#### إعادة مهمة إلى قائمة الانتظار يدويًا

قد ترغب أحيانًا في إعادة مهمة إلى قائمة الانتظار يدويًا لكي تُعاد محاولتها في وقت لاحق. يمكنك ذلك باستدعاء التابع `release`:

```php
/**
 * Execute the job.
 */
public function handle(): void
{
    // ...

    $this->release();
}
```

افتراضيًا، يعيد التابع `release` المهمة إلى قائمة الانتظار لمعالجتها فورًا. ومع ذلك، يمكنك توجيه قائمة الانتظار بألا تجعل المهمة متاحة للمعالجة إلا بعد انقضاء عدد معيّن من الثواني، بتمرير عدد صحيح أو نسخة تاريخ إلى التابع `release`:

```php
$this->release(10);

$this->release(now()->plus(seconds: 10));
```

إذا عرّفت مهمتك [مهلة تراجع (backoff)](#dealing-with-failed-jobs)، فيمكنك استخدام التابع `releaseUsingBackoff` لإعادة المهمة بالتأخير الذي تحدده مهلة التراجع للمحاولة الحالية. وعندما تكون مهلة التراجع مصفوفة ويزيد عدد محاولات المهمة على عدد قيم المصفوفة، تُستخدم القيمة الأخيرة. وإذا لم تعرّف المهمة مهلة تراجع، فتُعاد لتُعالَج فورًا:

```php
use Illuminate\Queue\Attributes\Backoff;

#[Backoff([10, 30, 60])]
class CheckPaymentStatus implements ShouldQueue
{
    /**
     * Execute the job.
     */
    public function handle(): void
    {
        if ($this->payment->isPending()) {
            $this->releaseUsingBackoff();

            return;
        }

        // ...
    }
}
```

<a name="manually-failing-a-job"></a>
#### إفشال مهمة يدويًا

قد تحتاج أحيانًا إلى تعليم مهمة بأنها «فاشلة» يدويًا. ولتحقيق ذلك، يمكنك استدعاء التابع `fail`:

```php
/**
 * Execute the job.
 */
public function handle(): void
{
    // ...

    $this->fail();
}
```

وإذا أردتَ تعليم مهمتك بأنها فاشلة بسبب استثناء التقطتَه، فيمكنك تمرير الاستثناء إلى التابع `fail`. أو، للتسهيل، يمكنك تمرير رسالة خطأ نصية، وسيحوّلها Laravel إلى استثناء نيابةً عنك:

```php
$this->fail($exception);

$this->fail('Something went wrong.');
```

> [!NOTE]
> لمزيد من المعلومات حول المهام الفاشلة، اطّلع على [التوثيق الخاص بالتعامل مع فشل المهام](#dealing-with-failed-jobs).

<a name="fail-jobs-on-exceptions"></a>
#### إفشال المهام عند استثناءات محددة

تتيح لك [البرمجية الوسيطة للمهام](#job-middleware) `FailOnException` إيقاف إعادة المحاولة مبكرًا عند رمي استثناءات محددة. وهذا يتيح إعادة المحاولة عند الاستثناءات العابرة مثل أخطاء الواجهات البرمجية الخارجية، مع إفشال المهمة نهائيًا عند الاستثناءات الدائمة، مثل سحب صلاحيات المستخدم:

```php
<?php

namespace App\Jobs;

use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\Tries;
use Illuminate\Queue\Middleware\FailOnException;
use Illuminate\Support\Facades\Http;

#[Tries(3)]
class SyncChatHistory implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public User $user,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->user->authorize('sync-chat-history');

        $response = Http::throw()->get(
            "https://chat.laravel.test/?user={$this->user->uuid}"
        );

        // ...
    }

    /**
     * Get the middleware the job should pass through.
     */
    public function middleware(): array
    {
        return [
            new FailOnException([AuthorizationException::class])
        ];
    }
}
```

<a name="job-batching"></a>
## دفعات المهام

تتيح لك ميزة دفعات المهام (job batching) في Laravel تنفيذ مجموعة من المهام بالتوازي بسهولة، ثم تنفيذ إجراء ما عند اكتمال تنفيذ دفعة المهام.

قبل البدء، يجب أن تنشئ تهجير قاعدة بيانات (migration) لبناء جدول يحتوي على المعلومات الوصفية عن دفعات مهامك، مثل نسبة اكتمالها. ويمكن توليد هذا التهجير باستخدام أمر Artisan `make:queue-batches-table`:

```shell
php artisan make:queue-batches-table

php artisan migrate
```

<a name="defining-batchable-jobs"></a>
### تعريف المهام القابلة للتجميع في دفعات

لتعريف مهمة قابلة للتجميع في دفعات، يجب أن [تنشئ مهمة قابلة للوضع في قائمة الانتظار](#creating-jobs) كالمعتاد، لكن عليك إضافة السمة (trait) `Illuminate\Bus\Batchable` إلى صنف المهمة. توفّر هذه السمة وصولًا إلى التابع `batch` الذي يمكن استخدامه لجلب الدفعة الحالية التي تُنفَّذ المهمة ضمنها:

```php
<?php

namespace App\Jobs;

use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ImportCsv implements ShouldQueue
{
    use Batchable, Queueable;

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        if ($this->batch()->cancelled()) {
            // Determine if the batch has been cancelled...

            return;
        }

        // Import a portion of the CSV file...
    }
}
```

<a name="dispatching-batches"></a>
### إرسال الدفعات

لإرسال دفعة من المهام، يجب أن تستخدم التابع `batch` في الواجهة الساكنة `Bus`. وبالطبع، تكون الدفعات مفيدة أساسًا عند دمجها مع دوال رد النداء الخاصة بالاكتمال. لذلك يمكنك استخدام التوابع `then` و`catch` و`finally` لتعريف دوال رد النداء الخاصة بالاكتمال للدفعة. وتستقبل كل دالة من هذه الدوال نسخة `Illuminate\Bus\Batch` عند استدعائها.

عند تشغيل عدة عمّال لقائمة الانتظار، ستُعالَج المهام في الدفعة بالتوازي. لذلك قد لا يكون ترتيب اكتمال المهام هو نفسه ترتيب إضافتها إلى الدفعة. راجع توثيقنا حول [سلاسل المهام ودفعاتها](#chains-and-batches) لمعرفة كيفية تشغيل سلسلة من المهام بالتتابع.

في هذا المثال، سنفترض أننا نضع في قائمة الانتظار دفعة من المهام، تعالج كل منها عددًا معيّنًا من صفوف ملف CSV:

```php
use App\Jobs\ImportCsv;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;
use Throwable;

$batch = Bus::batch([
    new ImportCsv(1, 100),
    new ImportCsv(101, 200),
    new ImportCsv(201, 300),
    new ImportCsv(301, 400),
    new ImportCsv(401, 500),
])->before(function (Batch $batch) {
    // The batch has been created but no jobs have been added...
})->progress(function (Batch $batch) {
    // A single job has completed successfully...
})->then(function (Batch $batch) {
    // All jobs completed successfully...
})->catch(function (Batch $batch, Throwable $e) {
    // Batch job failure detected...
})->finally(function (Batch $batch) {
    // The batch has finished executing...
})->dispatch();

return $batch->id;
```

يمكن استخدام معرّف الدفعة، الذي يمكن الوصول إليه عبر الخاصية `$batch->id`، من أجل [الاستعلام من ناقل أوامر Laravel](#inspecting-batches) عن معلومات الدفعة بعد إرسالها.

> [!WARNING]
> لأن دوال رد النداء الخاصة بالدفعات تُسلسَل وتُنفَّذ لاحقًا بواسطة قائمة الانتظار في Laravel، فيجب ألا تستخدم المتغير `$this` داخل دوال رد النداء. وبالإضافة إلى ذلك، ولأن المهام المجمَّعة في دفعات تُغلَّف داخل معاملات قاعدة البيانات، فيجب ألا تُنفَّذ داخل المهام عبارات قاعدة بيانات تتسبب في اعتماد ضمني (implicit commit).

<a name="naming-batches"></a>
#### تسمية الدفعات

قد توفّر بعض الأدوات مثل [Laravel Horizon](/docs/{{version}}/horizon) و[Laravel Telescope](/docs/{{version}}/telescope) معلومات تصحيح أخطاء أكثر سهولة للمستخدم عن الدفعات إذا كانت الدفعات مسمّاة. ولإسناد أي اسم تختاره إلى دفعة، يمكنك استدعاء التابع `name` أثناء تعريف الدفعة:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->name('Import CSV')->dispatch();
```

<a name="batch-connection-queue"></a>
#### اتصال الدفعة وقائمة انتظارها

إذا أردتَ تحديد الاتصال وقائمة الانتظار اللذين يجب استخدامهما للمهام المجمَّعة في دفعة، فيمكنك استخدام التابعين `onConnection` و`onQueue`. ويجب أن تُنفَّذ جميع المهام المجمَّعة ضمن الاتصال وقائمة الانتظار نفسيهما:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->onConnection('redis')->onQueue('imports')->dispatch();
```

<a name="chains-and-batches"></a>
### السلاسل والدفعات

يمكنك تعريف مجموعة من [المهام المتسلسلة](#job-chaining) داخل دفعة بوضع المهام المتسلسلة داخل مصفوفة. فعلى سبيل المثال، يمكننا تنفيذ سلسلتي مهام بالتوازي وتنفيذ دالة رد نداء عند انتهاء معالجة السلسلتين:

```php
use App\Jobs\ReleasePodcast;
use App\Jobs\SendPodcastReleaseNotification;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;

Bus::batch([
    [
        new ReleasePodcast(1),
        new SendPodcastReleaseNotification(1),
    ],
    [
        new ReleasePodcast(2),
        new SendPodcastReleaseNotification(2),
    ],
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->dispatch();
```

وعلى العكس، يمكنك تشغيل دفعات من المهام داخل [سلسلة](#job-chaining) بتعريف الدفعات داخل السلسلة. فعلى سبيل المثال، يمكنك أولًا تشغيل دفعة من المهام لإصدار عدة بودكاست، ثم دفعة من المهام لإرسال إشعارات الإصدار:

```php
use App\Jobs\FlushPodcastCache;
use App\Jobs\ReleasePodcast;
use App\Jobs\SendPodcastReleaseNotification;
use Illuminate\Support\Facades\Bus;

Bus::chain([
    new FlushPodcastCache,
    Bus::batch([
        new ReleasePodcast(1),
        new ReleasePodcast(2),
    ]),
    Bus::batch([
        new SendPodcastReleaseNotification(1),
        new SendPodcastReleaseNotification(2),
    ]),
])->dispatch();
```

<a name="adding-jobs-to-batches"></a>
### إضافة مهام إلى الدفعات

قد يكون من المفيد أحيانًا إضافة مهام أخرى إلى دفعة من داخل مهمة مجمَّعة في الدفعة. ويفيد هذا النمط عندما تحتاج إلى تجميع آلاف المهام في دفعة، وقد يستغرق إرسالها وقتًا طويلًا جدًا أثناء طلب ويب. لذلك يمكنك بدلًا من ذلك إرسال دفعة أولية من مهام «التحميل» تملأ الدفعة بمهام أكثر:

```php
$batch = Bus::batch([
    new LoadImportBatch,
    new LoadImportBatch,
    new LoadImportBatch,
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->name('Import Contacts')->dispatch();
```

في هذا المثال، سنستخدم المهمة `LoadImportBatch` لملء الدفعة بمهام إضافية. ولتحقيق ذلك، يمكننا استخدام التابع `add` في نسخة الدفعة التي يمكن الوصول إليها عبر التابع `batch` في المهمة:

```php
use App\Jobs\ImportContacts;
use Illuminate\Support\Collection;

/**
 * Execute the job.
 */
public function handle(): void
{
    if ($this->batch()->cancelled()) {
        return;
    }

    $this->batch()->add(Collection::times(1000, function () {
        return new ImportContacts;
    }));
}
```

> [!WARNING]
> لا يمكنك إضافة مهام إلى دفعة إلا من داخل مهمة تنتمي إلى الدفعة نفسها.

<a name="inspecting-batches"></a>
### فحص الدفعات

تحتوي نسخة `Illuminate\Bus\Batch` المقدَّمة إلى دوال رد النداء الخاصة باكتمال الدفعة على مجموعة متنوعة من الخصائص والتوابع التي تساعدك على التعامل مع دفعة مهام معيّنة وفحصها:

```php
// The UUID of the batch...
$batch->id;

// The name of the batch (if applicable)...
$batch->name;

// The number of jobs assigned to the batch...
$batch->totalJobs;

// The number of jobs that have not been processed by the queue...
$batch->pendingJobs;

// The number of jobs that have failed...
$batch->failedJobs;

// The number of jobs that have been processed thus far...
$batch->processedJobs();

// The completion percentage of the batch (0-100)...
$batch->progress();

// Indicates if the batch has finished executing...
$batch->finished();

// Cancel the execution of the batch...
$batch->cancel();

// Indicates if the batch has been cancelled...
$batch->cancelled();
```

<a name="returning-batches-from-routes"></a>
#### إرجاع الدفعات من المسارات

جميع نسخ `Illuminate\Bus\Batch` قابلة للتسلسل إلى JSON، أي يمكنك إرجاعها مباشرةً من أحد مسارات تطبيقك للحصول على حمولة JSON تحتوي على معلومات الدفعة، بما في ذلك تقدّم اكتمالها. وهذا يجعل عرض معلومات تقدّم اكتمال الدفعة في واجهة المستخدم الخاصة بتطبيقك أمرًا مريحًا.

ولجلب دفعة بمعرّفها، يمكنك استخدام التابع `findBatch` في الواجهة الساكنة `Bus`:

```php
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Route;

Route::get('/batch/{batchId}', function (string $batchId) {
    return Bus::findBatch($batchId);
});
```

<a name="cancelling-batches"></a>
### إلغاء الدفعات

قد تحتاج أحيانًا إلى إلغاء تنفيذ دفعة معيّنة. ويمكن تحقيق ذلك باستدعاء التابع `cancel` في نسخة `Illuminate\Bus\Batch`:

```php
/**
 * Execute the job.
 */
public function handle(): void
{
    if ($this->user->exceedsImportLimit()) {
        $this->batch()->cancel();

        return;
    }

    if ($this->batch()->cancelled()) {
        return;
    }
}
```

ربما لاحظتَ في الأمثلة السابقة أن المهام المجمَّعة في دفعات يجب عادةً أن تتحقق مما إذا كانت الدفعة المقابلة لها قد أُلغيت قبل متابعة التنفيذ. ومع ذلك، للتسهيل، يمكنك بدلًا من ذلك إسناد [البرمجية الوسيطة](#job-middleware) `SkipIfBatchCancelled` إلى المهمة. وكما يوحي اسمها، ستوجّه هذه البرمجية الوسيطة Laravel إلى عدم معالجة المهمة إذا أُلغيت الدفعة المقابلة لها:

```php
use Illuminate\Queue\Middleware\SkipIfBatchCancelled;

/**
 * Get the middleware the job should pass through.
 */
public function middleware(): array
{
    return [new SkipIfBatchCancelled];
}
```

<a name="batch-failures"></a>
### فشل الدفعات

عندما تفشل مهمة مجمَّعة في دفعة، تُستدعى دالة رد النداء `catch` (إن أُسندت). ولا تُستدعى هذه الدالة إلا لأول مهمة تفشل في الدفعة.

<a name="allowing-failures"></a>
#### السماح بالفشل

عندما تفشل مهمة داخل دفعة، يعلّم Laravel الدفعة تلقائيًا بأنها «ملغاة». وإذا أردتَ، يمكنك تعطيل هذا السلوك بحيث لا يؤدي فشل مهمة إلى تعليم الدفعة بأنها ملغاة تلقائيًا. ويمكن تحقيق ذلك باستدعاء التابع `allowFailures` أثناء إرسال الدفعة:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->allowFailures()->dispatch();
```

ويمكنك اختياريًا تمرير دالة مغلقة إلى التابع `allowFailures`، وستُنفَّذ عند كل فشل لمهمة:

```php
$batch = Bus::batch([
    // ...
])->allowFailures(function (Batch $batch, $exception) {
    // Handle individual job failures...
})->dispatch();
```

<a name="retrying-failed-batch-jobs"></a>
#### إعادة محاولة مهام الدفعة الفاشلة

للتسهيل، يوفّر Laravel أمر Artisan `queue:retry-batch` الذي يتيح لك إعادة محاولة جميع المهام الفاشلة في دفعة معيّنة بسهولة. ويقبل هذا الأمر معرّف UUID للدفعة التي يجب إعادة محاولة مهامها الفاشلة:

```shell
php artisan queue:retry-batch 32dbc76c-4f82-4749-b610-a639fe0099b5
```

<a name="pruning-batches"></a>
### تقليم الدفعات

من دون التقليم (pruning)، قد تتراكم السجلات في الجدول `job_batches` بسرعة كبيرة. وللتخفيف من ذلك، يجب أن [تجدول](/docs/{{version}}/scheduling) تشغيل أمر Artisan `queue:prune-batches` يوميًا:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches')->daily();
```

افتراضيًا، ستُقلَّم جميع الدفعات المنتهية التي مضى عليها أكثر من 24 ساعة. ويمكنك استخدام الخيار `hours` عند استدعاء الأمر لتحديد المدة التي تُحفظ فيها بيانات الدفعات. فعلى سبيل المثال، سيحذف الأمر التالي جميع الدفعات التي انتهت منذ أكثر من 48 ساعة:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48')->daily();
```

وقد تتراكم في الجدول `job_batches` أحيانًا سجلات لدفعات لم تكتمل بنجاح قط، مثل الدفعات التي فشلت فيها مهمة ولم تنجح إعادة محاولتها أبدًا. ويمكنك توجيه الأمر `queue:prune-batches` إلى تقليم سجلات الدفعات غير المنتهية هذه باستخدام الخيار `unfinished`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48 --unfinished=72')->daily();
```

وبالمثل، قد تتراكم في الجدول `job_batches` سجلات للدفعات الملغاة. ويمكنك توجيه الأمر `queue:prune-batches` إلى تقليم سجلات الدفعات الملغاة هذه باستخدام الخيار `cancelled`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48 --cancelled=72')->daily();
```

<a name="storing-batches-in-dynamodb"></a>
### تخزين الدفعات في DynamoDB

يوفّر Laravel أيضًا دعمًا لتخزين المعلومات الوصفية عن الدفعات في [DynamoDB](https://aws.amazon.com/dynamodb) بدلًا من قاعدة بيانات علائقية. ومع ذلك، ستحتاج إلى إنشاء جدول DynamoDB يدويًا لتخزين جميع سجلات الدفعات.

وعادةً ما يجب تسمية هذا الجدول `job_batches`، لكن عليك تسمية الجدول بحسب قيمة إعداد `queue.batching.table` في ملف إعدادات `queue` الخاص بتطبيقك.

<a name="dynamodb-batch-table-configuration"></a>
#### إعداد جدول الدفعات في DynamoDB

يجب أن يحتوي الجدول `job_batches` على مفتاح تقسيم أساسي (partition key) نصي باسم `application` ومفتاح فرز أساسي (sort key) نصي باسم `id`. وسيحتوي الجزء `application` من المفتاح على اسم تطبيقك كما هو معرَّف في قيمة الإعداد `name` ضمن ملف إعدادات `app` الخاص بتطبيقك. ولأن اسم التطبيق جزء من مفتاح جدول DynamoDB، يمكنك استخدام الجدول نفسه لتخزين دفعات المهام لعدة تطبيقات Laravel.

وبالإضافة إلى ذلك، يمكنك تعريف السمة `ttl` لجدولك إذا أردتَ الاستفادة من [التقليم التلقائي للدفعات](#pruning-batches-in-dynamodb).

<a name="dynamodb-configuration"></a>
#### إعدادات DynamoDB

بعد ذلك، ثبّت AWS SDK ليتمكن تطبيق Laravel من التواصل مع Amazon DynamoDB:

```shell
composer require aws/aws-sdk-php
```

ثم اضبط قيمة خيار الإعدادات `queue.batching.driver` على `dynamodb`. وبالإضافة إلى ذلك، يجب أن تعرّف خيارات الإعدادات `key` و`secret` و`region` ضمن مصفوفة إعدادات `batching`. وستُستخدم هذه الخيارات للمصادقة مع AWS. وعند استخدام المشغّل `dynamodb`، لا حاجة إلى خيار الإعدادات `queue.batching.database`:

```php
'batching' => [
    'driver' => env('QUEUE_BATCHING_DRIVER', 'dynamodb'),
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'table' => 'job_batches',
],
```

<a name="pruning-batches-in-dynamodb"></a>
#### تقليم الدفعات في DynamoDB

عند استخدام [DynamoDB](https://aws.amazon.com/dynamodb) لتخزين معلومات دفعات المهام، لن تعمل أوامر التقليم المعتادة المستخدمة لتقليم الدفعات المخزَّنة في قاعدة بيانات علائقية. وبدلًا من ذلك، يمكنك الاستفادة من [وظيفة TTL الأصلية في DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) لإزالة سجلات الدفعات القديمة تلقائيًا.

وإذا عرّفتَ جدول DynamoDB بالسمة `ttl`، فيمكنك تعريف معاملات إعدادات توجّه Laravel إلى كيفية تقليم سجلات الدفعات. تحدد قيمة الإعداد `queue.batching.ttl_attribute` اسم السمة التي تحمل TTL، بينما تحدد قيمة الإعداد `queue.batching.ttl` عدد الثواني التي يمكن بعدها إزالة سجل الدفعة من جدول DynamoDB، نسبةً إلى آخر مرة حُدِّث فيها السجل:

```php
'batching' => [
    'driver' => env('QUEUE_BATCHING_DRIVER', 'dynamodb'),
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'table' => 'job_batches',
    'ttl_attribute' => 'ttl',
    'ttl' => 60 * 60 * 24 * 7, // 7 days...
],
```

<a name="queueing-closures"></a>
## وضع الدوال المغلقة في قائمة الانتظار

بدلًا من إرسال صنف مهمة إلى قائمة الانتظار، يمكنك أيضًا إرسال دالة مغلقة. وهذا رائع للمهام السريعة والبسيطة التي تحتاج إلى التنفيذ خارج دورة الطلب الحالية. وعند إرسال الدوال المغلقة إلى قائمة الانتظار، يُوقَّع محتوى شيفرة الدالة المغلقة تشفيريًا حتى لا يمكن تعديله أثناء النقل:

```php
use App\Models\Podcast;

$podcast = Podcast::find(1);

dispatch(function () use ($podcast) {
    $podcast->publish();
});
```

ويمكنك استخدام التابع `name` لإسناد اسم إلى الدالة المغلقة الموضوعة في قائمة الانتظار، كي تستخدمه لوحات التقارير الخاصة بقوائم الانتظار ويعرضه الأمر `queue:work`:

```php
dispatch(function () {
    // ...
})->name('Publish Podcast');
```

وباستخدام التابع `catch`، يمكنك تمرير دالة مغلقة تُنفَّذ إذا فشلت الدالة المغلقة الموضوعة في قائمة الانتظار في الاكتمال بنجاح بعد استنفاد جميع [مرات إعادة المحاولة المضبوطة](#max-job-attempts-and-timeout) لقائمة الانتظار:

```php
use Throwable;

dispatch(function () use ($podcast) {
    $podcast->publish();
})->catch(function (Throwable $e) {
    // This job has failed...
});
```

> [!WARNING]
> لأن دوال رد النداء `catch` تُسلسَل وتُنفَّذ لاحقًا بواسطة قائمة الانتظار في Laravel، فيجب ألا تستخدم المتغير `$this` داخل دوال رد النداء `catch`.

<a name="running-the-queue-worker"></a>
## تشغيل عامل قائمة الانتظار

<a name="the-queue-work-command"></a>
### الأمر `queue:work`

يتضمن Laravel أمر Artisan يبدأ عاملًا لقائمة الانتظار ويعالج المهام الجديدة فور دفعها إلى قائمة الانتظار. يمكنك تشغيل العامل باستخدام أمر Artisan `queue:work`. لاحظ أنه بمجرد بدء الأمر `queue:work`، سيستمر في العمل إلى أن يُوقَف يدويًا أو تغلق الطرفية:

```shell
php artisan queue:work
```

> [!NOTE]
> للإبقاء على عملية `queue:work` تعمل بصورة دائمة في الخلفية، يجب أن تستخدم مراقب عمليات مثل [Supervisor](#supervisor-configuration) لضمان عدم توقف عامل قائمة الانتظار عن العمل.

يمكنك تضمين الراية (flag) `-v` عند استدعاء الأمر `queue:work` إذا أردتَ أن تُدرَج معرّفات المهام المعالَجة وأسماء الاتصالات وأسماء قوائم الانتظار في مخرجات الأمر:

```shell
php artisan queue:work -v
```

تذكّر أن عمّال قائمة الانتظار عمليات طويلة التشغيل (long-lived) وتخزّن حالة التطبيق بعد إقلاعه في الذاكرة. ونتيجةً لذلك، لن تلاحظ هذه العمليات التغييرات في شيفرتك بعد بدئها. لذلك، أثناء عملية النشر، احرص على [إعادة تشغيل عمّال قائمة الانتظار](#queue-workers-and-deployment). وبالإضافة إلى ذلك، تذكّر أن أي حالة ساكنة (static state) ينشئها تطبيقك أو يعدّلها لن يُعاد ضبطها تلقائيًا بين المهام.

أو يمكنك تشغيل الأمر `queue:listen`. عند استخدام الأمر `queue:listen`، لا تحتاج إلى إعادة تشغيل العامل يدويًا عندما تريد إعادة تحميل شيفرتك المحدَّثة أو إعادة ضبط حالة التطبيق، لكن هذا الأمر أقل كفاءة بكثير من الأمر `queue:work`:

```shell
php artisan queue:listen
```

<a name="running-multiple-queue-workers"></a>
#### تشغيل عدة عمّال لقائمة الانتظار

لإسناد عدة عمّال إلى قائمة انتظار ومعالجة المهام بالتزامن، ما عليك سوى بدء عدة عمليات `queue:work`. ويمكن فعل ذلك محليًا عبر عدة علامات تبويب في الطرفية، أو في بيئة الإنتاج باستخدام إعدادات مدير العمليات لديك. و[عند استخدام Supervisor](#supervisor-configuration)، يمكنك استخدام قيمة الإعداد `numprocs`.

<a name="specifying-the-connection-queue"></a>
#### تحديد الاتصال وقائمة الانتظار

يمكنك أيضًا تحديد اتصال قائمة الانتظار الذي يجب أن يستخدمه العامل. ويجب أن يطابق اسم الاتصال الممرَّر إلى الأمر `work` أحد الاتصالات المعرَّفة في ملف الإعدادات `config/queue.php`:

```shell
php artisan queue:work redis
```

افتراضيًا، يعالج الأمر `queue:work` المهام الخاصة بقائمة الانتظار الافتراضية في اتصال معيّن فقط. ومع ذلك، يمكنك تخصيص عامل قائمة الانتظار أكثر بمعالجة قوائم انتظار معيّنة فقط في اتصال معيّن. فعلى سبيل المثال، إذا كانت جميع رسائل بريدك تُعالَج في قائمة انتظار باسم `emails` في اتصال قائمة الانتظار `redis`، فيمكنك تنفيذ الأمر التالي لبدء عامل يعالج تلك القائمة فقط:

```shell
php artisan queue:work redis --queue=emails
```

<a name="processing-a-specified-number-of-jobs"></a>
#### معالجة عدد محدد من المهام

يمكن استخدام الخيار `--once` لتوجيه العامل إلى معالجة مهمة واحدة فقط من قائمة الانتظار:

```shell
php artisan queue:work --once
```

ويمكن استخدام الخيار `--max-jobs` لتوجيه العامل إلى معالجة عدد معيّن من المهام ثم الخروج. وقد يفيد هذا الخيار عند دمجه مع [Supervisor](#supervisor-configuration) بحيث يُعاد تشغيل عمّالك تلقائيًا بعد معالجة عدد معيّن من المهام، فتتحرر أي ذاكرة تراكمت لديهم:

```shell
php artisan queue:work --max-jobs=1000
```

<a name="processing-all-queued-jobs-then-exiting"></a>
#### معالجة جميع المهام الموضوعة في قائمة الانتظار ثم الخروج

يمكن استخدام الخيار `--stop-when-empty` لتوجيه العامل إلى معالجة جميع المهام ثم الخروج بسلاسة. وقد يفيد هذا الخيار عند معالجة قوائم الانتظار في Laravel داخل حاوية Docker إذا أردتَ إيقاف الحاوية بعد أن تفرغ قائمة الانتظار:

```shell
php artisan queue:work --stop-when-empty
```

<a name="processing-jobs-for-a-given-number-of-seconds"></a>
#### معالجة المهام لعدد محدد من الثواني

يمكن استخدام الخيار `--max-time` لتوجيه العامل إلى معالجة المهام لعدد معيّن من الثواني ثم الخروج. وقد يفيد هذا الخيار عند دمجه مع [Supervisor](#supervisor-configuration) بحيث يُعاد تشغيل عمّالك تلقائيًا بعد معالجة المهام لمدة زمنية معيّنة، فتتحرر أي ذاكرة تراكمت لديهم:

```shell
# Process jobs for one hour and then exit...
php artisan queue:work --max-time=3600
```

<a name="worker-sleep-duration"></a>
#### مدة سكون العامل

عندما تتوفر مهام في قائمة الانتظار، يواصل العامل معالجة المهام دون أي تأخير بينها. أما الخيار `sleep` فيحدد عدد الثواني التي «ينام» فيها العامل إذا لم تتوفر مهام. وبالطبع، لن يعالج العامل أي مهام جديدة أثناء نومه:

```shell
php artisan queue:work --sleep=3
```

<a name="maintenance-mode-queues"></a>
#### وضع الصيانة وقوائم الانتظار

أثناء وجود تطبيقك في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لن تُعالَج أي مهام موضوعة في قائمة الانتظار. وستستمر معالجة المهام بصورة طبيعية بمجرد خروج التطبيق من وضع الصيانة.

ولإجبار عمّال قائمة الانتظار على معالجة المهام حتى لو كان وضع الصيانة مفعّلًا، يمكنك استخدام الخيار `--force`:

```shell
php artisan queue:work --force
```

<a name="resource-considerations"></a>
#### اعتبارات الموارد

يحدد الخيار `--memory` حد الذاكرة بالميغابايت الذي يجب أن يخرج العامل عند بلوغه. وافتراضيًا، هذا الحد هو 128 ميغابايت. ويمكنك أيضًا تحديد نسبة مئوية من `memory_limit` المضبوط في PHP:

```shell
php artisan queue:work --memory=60%
```

تتطلب الحدود القائمة على النسبة المئوية قيمة محدودة لـ`memory_limit` في PHP. وإذا كان حد الذاكرة في PHP غير محدود (`-1`)، فاستخدم حدًا بالميغابايت بدلًا من ذلك. ويمكن لمراقب عمليات مثل [Supervisor](#supervisor-configuration) إعادة تشغيل العامل تلقائيًا بعد خروجه.

لا «يعيد» عمّال قائمة الانتظار الدائمون (daemon) إقلاع إطار العمل قبل معالجة كل مهمة. لذلك يجب أن تحرر أي موارد ثقيلة بعد اكتمال كل مهمة. فعلى سبيل المثال، إذا كنت تجري [معالجة صور](/docs/{{version}}/images) باستخدام [مكتبة GD](https://www.php.net/manual/en/book.image.php)، فيجب أن تحرر الذاكرة باستخدام `imagedestroy` عند الانتهاء من معالجة الصورة.

<a name="queue-priorities"></a>
### أولويات قوائم الانتظار

قد ترغب أحيانًا في ترتيب أولويات معالجة قوائم الانتظار. فعلى سبيل المثال، في ملف الإعدادات `config/queue.php`، يمكنك ضبط قائمة الانتظار `queue` الافتراضية للاتصال `redis` على `low`. ومع ذلك، قد ترغب أحيانًا في دفع مهمة إلى قائمة انتظار ذات أولوية عالية `high` على النحو التالي:

```php
dispatch((new Job)->onQueue('high'));
```

ولبدء عامل يتحقق من معالجة جميع مهام قائمة الانتظار `high` قبل الانتقال إلى أي مهام في قائمة الانتظار `low`، مرّر قائمة بأسماء قوائم الانتظار مفصولة بفواصل إلى الأمر `work`:

```shell
php artisan queue:work --queue=high,low
```

<a name="queue-workers-and-deployment"></a>
### عمّال قائمة الانتظار والنشر

لأن عمّال قائمة الانتظار عمليات طويلة التشغيل، فلن تلاحظ هذه العمليات التغييرات في شيفرتك دون إعادة تشغيلها. لذلك فإن أبسط طريقة لنشر تطبيق يستخدم عمّال قوائم الانتظار هي إعادة تشغيل العمّال أثناء عملية النشر. ويمكنك إعادة تشغيل جميع العمّال بسلاسة بتنفيذ الأمر `queue:restart`:

```shell
php artisan queue:restart
```

سيوجّه هذا الأمر جميع عمّال قائمة الانتظار إلى الخروج بسلاسة بعد أن ينتهوا من معالجة مهامهم الحالية حتى لا تُفقَد أي مهام قائمة. ولأن عمّال قائمة الانتظار سيخرجون عند تنفيذ الأمر `queue:restart`، فيجب أن يكون لديك مدير عمليات مثل [Supervisor](#supervisor-configuration) يعيد تشغيل عمّال قائمة الانتظار تلقائيًا.

> [!NOTE]
> تستخدم قائمة الانتظار [ذاكرة التخزين المؤقت](/docs/{{version}}/cache) لحفظ إشارات إعادة التشغيل، لذا يجب أن تتحقق من ضبط مشغّل تخزين مؤقت بصورة صحيحة لتطبيقك قبل استخدام هذه الميزة.

<a name="reacting-to-worker-signals"></a>
### الاستجابة لإشارات العامل

عندما يتلقى عامل قائمة الانتظار إشارة إنهاء مثل `SIGQUIT` أو `SIGTERM` أو `SIGINT` أثناء معالجة مهمة، فإنه ينهي مهمته الحالية قبل الخروج. ومع ذلك، قد تحتاج مهمتك إلى الاستجابة للإشارة قبل أن يوقف خادمك أو منسّق الحاويات العملية. فعلى سبيل المثال، قد تحتاج مهمة استيراد طويلة التشغيل إلى التوقف عن جلب سجلات جديدة وحفظ تقدمها الحالي.

للاستجابة لإشارات العامل من داخل مهمة، نفّذ الواجهة `Illuminate\Contracts\Queue\Interruptible` وعرّف التابع `interrupted` في مهمتك. وسيُمرَّر رقم الإشارة التي تلقاها العامل إلى التابع `interrupted`:

```php
<?php

namespace App\Jobs;

use App\Models\Import;
use Illuminate\Contracts\Queue\Interruptible;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ImportProducts implements ShouldQueue, Interruptible
{
    use Queueable;

    protected bool $shouldStop = false;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Import $import,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        foreach ($this->import->pendingRows() as $row) {
            if ($this->shouldStop) {
                break;
            }

            // Import the product row...
        }

        $this->import->saveProgress();
    }

    /**
     * Handle a signal received by the queue worker.
     */
    public function interrupted(int $signal): void
    {
        $this->shouldStop = true;
    }
}
```

لا يُستدعى التابع `interrupted` إلا عندما يتلقى العامل إشارة عملية بينما المهمة قيد التشغيل. وهو ليس بديلًا عن [المهلات](#worker-timeouts) ولا عن [التابع `failed`](#cleaning-up-after-failed-jobs) في المهمة.

<a name="job-expirations-and-timeouts"></a>
### انتهاء صلاحية المهام ومهلاتها

<a name="job-expiration"></a>
#### انتهاء صلاحية المهمة

في ملف الإعدادات `config/queue.php`، يعرّف كل اتصال بقائمة انتظار الخيار `retry_after`. يحدد هذا الخيار عدد الثواني التي يجب أن ينتظرها اتصال قائمة الانتظار قبل إعادة محاولة مهمة قيد المعالجة. فعلى سبيل المثال، إذا ضُبطت قيمة `retry_after` على `90`، فستُعاد المهمة إلى قائمة الانتظار إذا ظلت قيد المعالجة لمدة 90 ثانية دون أن تُعاد أو تُحذف. وعادةً ما يجب أن تضبط قيمة `retry_after` على الحد الأقصى لعدد الثواني التي يُتوقع بصورة معقولة أن تستغرقها مهامك لإكمال المعالجة.

> [!WARNING]
> الاتصال الوحيد بقائمة الانتظار الذي لا يحتوي على القيمة `retry_after` هو Amazon SQS. ستعيد SQS محاولة المهمة بناءً على [مهلة الرؤية الافتراضية (Default Visibility Timeout)](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/AboutVT.html) التي تُدار من وحدة تحكم AWS.

<a name="worker-timeouts"></a>
#### مهلات العامل

يوفّر أمر Artisan `queue:work` الخيار `--timeout`. وافتراضيًا، قيمة `--timeout` هي 60 ثانية. وإذا استمرت معالجة مهمة لمدة تزيد على عدد الثواني المحدد في قيمة المهلة، فسيخرج العامل الذي يعالج المهمة بخطأ. وعادةً ما يُعاد تشغيل العامل تلقائيًا بواسطة [مدير عمليات مضبوط على خادمك](#supervisor-configuration):

```shell
php artisan queue:work --timeout=60
```

خيار الإعدادات `retry_after` وخيار سطر الأوامر `--timeout` مختلفان، لكنهما يعملان معًا لضمان عدم فقدان المهام ولضمان معالجة المهام بنجاح مرة واحدة فقط.

> [!WARNING]
> يجب أن تكون قيمة `--timeout` دائمًا أقصر بعدة ثوانٍ على الأقل من قيمة الإعداد `retry_after`. سيضمن ذلك أن يُنهى دائمًا العامل الذي يعالج مهمة متجمدة قبل إعادة محاولة المهمة. وإذا كان الخيار `--timeout` أطول من قيمة الإعداد `retry_after`، فقد تُعالَج مهامك مرتين.

<a name="pausing-and-resuming-queue-workers"></a>
### إيقاف عمّال قائمة الانتظار مؤقتًا واستئنافهم

قد تحتاج أحيانًا إلى منع عامل قائمة الانتظار مؤقتًا من معالجة مهام جديدة دون إيقاف العامل بالكامل. فعلى سبيل المثال، قد ترغب في إيقاف معالجة المهام مؤقتًا أثناء صيانة النظام. يوفّر Laravel أمرَي Artisan `queue:pause` و`queue:continue` لإيقاف عمّال قائمة الانتظار مؤقتًا واستئنافهم.

ولإيقاف قائمة انتظار معيّنة مؤقتًا، حدّد اسم اتصال قائمة الانتظار واسم قائمة الانتظار:

```shell
php artisan queue:pause database:default
```

في هذا المثال، `database` هو اسم اتصال قائمة الانتظار و`default` هو اسم قائمة الانتظار. وبمجرد إيقاف قائمة انتظار مؤقتًا، سيواصل أي عمّال يعالجون مهامًا من تلك القائمة إنهاء مهمتهم الحالية، لكنهم لن يلتقطوا أي مهام جديدة إلى أن تُستأنف قائمة الانتظار.

ولإيقاف معالجة المهام مؤقتًا في كل قائمة انتظار في كل اتصال، استخدم الخيار `--all`:

```shell
php artisan queue:pause --all
```

ولاستئناف معالجة المهام في قائمة انتظار موقوفة مؤقتًا، استخدم الأمر `queue:continue`:

```shell
php artisan queue:continue database:default
```

ولاستئناف معالجة المهام في كل قائمة انتظار في كل اتصال، استخدم الخيار `--all` مع الأمر `queue:resume`:

```shell
php artisan queue:resume --all
```

بعد استئناف قائمة انتظار، سيبدأ العمّال معالجة المهام الجديدة من تلك القائمة فورًا. ولا يؤدي استئناف جميع قوائم الانتظار إلى استئناف القوائم التي أُوقفت مؤقتًا كلٌّ على حدة. لاحظ أن إيقاف قائمة انتظار مؤقتًا لا يوقف عملية العامل نفسها، بل يمنع العامل فقط من معالجة مهام جديدة من قائمة الانتظار المحددة.

<a name="worker-restart-and-pause-signals"></a>
#### إشارات إعادة تشغيل العامل وإيقافه مؤقتًا

افتراضيًا، يستطلع عمّال قائمة الانتظار مشغّل التخزين المؤقت (polling) بحثًا عن إشارات إعادة التشغيل والإيقاف المؤقت في كل دورة مهمة. وعلى الرغم من أن هذا الاستطلاع ضروري للاستجابة للأمرين `queue:restart` و`queue:pause`، فإنه يضيف حملًا صغيرًا على الأداء.

وإذا كنت تحتاج إلى تحسين الأداء ولا تحتاج إلى ميزات المقاطعة هذه، فيمكنك تعطيل هذا الاستطلاع على مستوى التطبيق بالكامل باستدعاء التابع `withoutInterruptionPolling` في الواجهة الساكنة `Queue`. وعادةً ما يجب فعل ذلك في التابع `boot` ضمن `AppServiceProvider`:

```php
use Illuminate\Support\Facades\Queue;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Queue::withoutInterruptionPolling();
}
```

أو يمكنك تعطيل استطلاع إشارات إعادة التشغيل أو الإيقاف المؤقت كلًّا على حدة بضبط الخاصية الساكنة `$restartable` أو `$pausable` في الصنف `Illuminate\Queue\Worker`:

```php
use Illuminate\Queue\Worker;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Worker::$restartable = false;
    Worker::$pausable = false;
}
```

> [!WARNING]
> عند تعطيل استطلاع إشارات المقاطعة، لن يستجيب العمّال للأمر `queue:restart` أو `queue:pause` (بحسب الميزات المعطَّلة).

<a name="supervisor-configuration"></a>
## إعدادات Supervisor

في بيئة الإنتاج، تحتاج إلى طريقة لإبقاء عمليات `queue:work` تعمل. فقد تتوقف عملية `queue:work` عن العمل لأسباب متعددة، مثل تجاوز مهلة العامل أو تنفيذ الأمر `queue:restart`.

لهذا السبب، تحتاج إلى ضبط مراقب عمليات يستطيع اكتشاف خروج عمليات `queue:work` وإعادة تشغيلها تلقائيًا. وبالإضافة إلى ذلك، تتيح لك برامج مراقبة العمليات تحديد عدد عمليات `queue:work` التي تريد تشغيلها بالتزامن. وSupervisor مراقب عمليات يُستخدم عادةً في بيئات Linux، وسنناقش كيفية ضبطه فيما يلي.

<a name="installing-supervisor"></a>
#### تثبيت Supervisor

Supervisor مراقب عمليات لنظام التشغيل Linux، وسيعيد تشغيل عمليات `queue:work` تلقائيًا إذا فشلت. ولتثبيت Supervisor على Ubuntu، يمكنك استخدام الأمر التالي:

```shell
sudo apt-get install supervisor
```

> [!NOTE]
> إذا بدا لك ضبط Supervisor وإدارته بنفسك أمرًا مرهقًا، ففكّر في استخدام [Laravel Cloud](https://cloud.laravel.com)، الذي يوفّر منصة مُدارة بالكامل لتشغيل عمّال قوائم الانتظار في Laravel.

<a name="configuring-supervisor"></a>
#### ضبط Supervisor

تُخزَّن ملفات إعدادات Supervisor عادةً في المجلد `/etc/supervisor/conf.d`. وداخل هذا المجلد، يمكنك إنشاء أي عدد من ملفات الإعدادات التي توجّه supervisor إلى كيفية مراقبة عملياتك. فعلى سبيل المثال، لننشئ ملف `laravel-worker.conf` يبدأ عمليات `queue:work` ويراقبها:

```ini
[program:laravel-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /home/forge/app.com/artisan queue:work --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=forge
numprocs=8
redirect_stderr=true
stdout_logfile=/home/forge/app.com/worker.log
stopwaitsecs=3600
```

في هذا المثال، سيوجّه التوجيه `numprocs` برنامج Supervisor إلى تشغيل ثماني عمليات `queue:work` ومراقبتها جميعًا، وإعادة تشغيلها تلقائيًا إذا فشلت. ويجب أن تغيّر التوجيه `command` في الإعدادات ليعكس اتصال قائمة الانتظار وخيارات العامل التي تريدها.

> [!WARNING]
> يجب أن تتأكد من أن قيمة `stopwaitsecs` أكبر من عدد الثواني التي تستهلكها أطول مهمة لديك. وإلا فقد ينهي Supervisor المهمة قسرًا قبل أن تنتهي معالجتها.

<a name="starting-supervisor"></a>
#### تشغيل Supervisor

بعد إنشاء ملف الإعدادات، يمكنك تحديث إعدادات Supervisor وبدء العمليات باستخدام الأوامر التالية:

```shell
sudo supervisorctl reread

sudo supervisorctl update

sudo supervisorctl start "laravel-worker:*"
```

لمزيد من المعلومات حول Supervisor، راجع [توثيق Supervisor](http://supervisord.org/index.html).

<a name="dealing-with-failed-jobs"></a>
## التعامل مع المهام الفاشلة

ستفشل مهامك الموضوعة في قائمة الانتظار أحيانًا. لا تقلق، فالأمور لا تسير دائمًا كما هو مخطط لها! يتضمن Laravel طريقة مريحة لـ[تحديد الحد الأقصى لعدد مرات محاولة تنفيذ المهمة](#max-job-attempts-and-timeout). وبعد أن تتجاوز مهمة غير متزامنة هذا العدد من المحاولات، ستُدرَج في جدول قاعدة البيانات `failed_jobs`. أما [المهام المرسلة بصورة متزامنة](/docs/{{version}}/queues#synchronous-dispatching) التي تفشل فلا تُخزَّن في هذا الجدول، ويعالج التطبيق استثناءاتها فورًا.

يكون تهجير (migration) إنشاء الجدول `failed_jobs` موجودًا عادةً في تطبيقات Laravel الجديدة. ومع ذلك، إذا كان تطبيقك لا يحتوي على تهجير لهذا الجدول، فيمكنك استخدام الأمر `make:queue-failed-table` لإنشاء التهجير:

```shell
php artisan make:queue-failed-table

php artisan migrate
```

عند تشغيل عملية [عامل قائمة الانتظار](#running-the-queue-worker)، يمكنك تحديد الحد الأقصى لعدد مرات محاولة تنفيذ المهمة باستخدام الخيار `--tries` في الأمر `queue:work`. وإذا لم تحدد قيمة للخيار `--tries`، فلن تُنفَّذ المهام إلا بمحاولة واحدة أو بعدد المحاولات المحدد في سمة PHP `Tries` في صنف المهمة:

```shell
php artisan queue:work redis --tries=3
```

وباستخدام الخيار `--backoff`، يمكنك تحديد عدد الثواني التي يجب أن ينتظرها Laravel قبل إعادة محاولة مهمة واجهت استثناءً. وافتراضيًا، تُعاد المهمة فورًا إلى قائمة الانتظار لتُعاد محاولتها:

```shell
php artisan queue:work redis --tries=3 --backoff=3
```

وإذا أردتَ ضبط عدد الثواني التي يجب أن ينتظرها Laravel قبل إعادة محاولة مهمة واجهت استثناءً لكل مهمة على حدة، فيمكنك استخدام سمة PHP `Backoff` في صنف مهمتك:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\Backoff;

#[Backoff(3)]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

وإذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد مدة التراجع (backoff) للمهمة، فيمكنك تعريف التابع `backoff` في صنف مهمتك:

```php
/**
 * Calculate the number of seconds to wait before retrying the job.
 */
public function backoff(): int
{
    return 3;
}
```

ويمكنك بسهولة ضبط مهل تراجع «أُسّية» (exponential) بتعريف مصفوفة بقيم التراجع. في هذا المثال، ستكون مدة التأخير 1 ثانية عند إعادة المحاولة الأولى، و5 ثوانٍ عند الثانية، و10 ثوانٍ عند الثالثة، و10 ثوانٍ عند كل إعادة محاولة لاحقة إذا بقيت محاولات أخرى:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\Backoff;

#[Backoff([1, 5, 10])]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

> [!NOTE]
> عند استخدام Amazon SQS، يمكن أن تصل مهلة التراجع للمهمة إلى 12 ساعة.

<a name="cleaning-up-after-failed-jobs"></a>
### التنظيف بعد المهام الفاشلة

عندما تفشل مهمة معيّنة، قد ترغب في إرسال تنبيه إلى مستخدميك أو التراجع عن أي إجراءات أنجزتها المهمة جزئيًا. ولتحقيق ذلك، يمكنك تعريف التابع `failed` في صنف مهمتك. وستُمرَّر نسخة `Throwable` التي تسببت في فشل المهمة إلى التابع `failed`:

```php
<?php

namespace App\Jobs;

use App\Models\Podcast;
use App\Services\AudioProcessor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Podcast $podcast,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(AudioProcessor $processor): void
    {
        // Process uploaded podcast...
    }

    /**
     * Handle a job failure.
     */
    public function failed(?Throwable $exception): void
    {
        // Send user notification of failure, etc...
    }
}
```

> [!WARNING]
> تُنشأ نسخة جديدة من المهمة قبل استدعاء التابع `failed`؛ لذلك ستُفقَد أي تعديلات على خصائص الصنف ربما حدثت داخل التابع `handle`.

المهمة الفاشلة ليست بالضرورة مهمة واجهت استثناءً غير معالَج. فقد تُعدّ المهمة فاشلة أيضًا عندما تستنفد جميع المحاولات المسموح بها. ويمكن استهلاك هذه المحاولات بعدة طرق:

<div class="content-list" markdown="1">

- انتهت مهلة المهمة.
- واجهت المهمة استثناءً غير معالَج أثناء التنفيذ.
- أُعيدت المهمة إلى قائمة الانتظار يدويًا أو بواسطة برمجية وسيطة.

</div>

إذا فشلت المحاولة الأخيرة بسبب استثناء رُمي أثناء تنفيذ المهمة، فسيُمرَّر ذلك الاستثناء إلى التابع `failed` في المهمة. أما إذا فشلت المهمة لأنها بلغت الحد الأقصى لعدد المحاولات المسموح بها، فسيكون `$exception` نسخة من `Illuminate\Queue\MaxAttemptsExceededException`. وبالمثل، إذا فشلت المهمة بسبب تجاوز المهلة المضبوطة، فسيكون `$exception` نسخة من `Illuminate\Queue\TimeoutExceededException`.

<a name="retrying-failed-jobs"></a>
### إعادة محاولة المهام الفاشلة

لعرض جميع المهام الفاشلة التي أُدرجت في جدول قاعدة البيانات `failed_jobs`، يمكنك استخدام أمر Artisan `queue:failed`:

```shell
php artisan queue:failed
```

سيعرض الأمر `queue:failed` معرّف المهمة والاتصال وقائمة الانتظار ووقت الفشل ومعلومات أخرى عن المهمة. ويمكن استخدام معرّف المهمة لإعادة محاولة المهمة الفاشلة. فعلى سبيل المثال، لإعادة محاولة مهمة فاشلة معرّفها `ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece`، نفّذ الأمر التالي:

```shell
php artisan queue:retry ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece
```

وإذا لزم الأمر، يمكنك تمرير عدة معرّفات إلى الأمر:

```shell
php artisan queue:retry ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece 91401d2c-0784-4f43-824c-34f94a33c24d
```

ويمكنك أيضًا إعادة محاولة جميع المهام الفاشلة في قائمة انتظار معيّنة:

```shell
php artisan queue:retry --queue=name
```

ولإعادة محاولة جميع مهامك الفاشلة، نفّذ الأمر `queue:retry` ومرّر `all` بوصفه المعرّف:

```shell
php artisan queue:retry all
```

وإذا أردتَ حذف مهمة فاشلة، فيمكنك استخدام الأمر `queue:forget`:

```shell
php artisan queue:forget 91401d2c-0784-4f43-824c-34f94a33c24d
```

> [!NOTE]
> عند استخدام [Horizon](/docs/{{version}}/horizon)، يجب أن تستخدم الأمر `horizon:forget` لحذف مهمة فاشلة بدلًا من الأمر `queue:forget`.

ولحذف جميع مهامك الفاشلة من الجدول `failed_jobs`، يمكنك استخدام الأمر `queue:flush`:

```shell
php artisan queue:flush
```

يزيل الأمر `queue:flush` جميع سجلات المهام الفاشلة من قائمة انتظارك، مهما كان عمر المهمة الفاشلة. ويمكنك استخدام الخيار `--hours` لحذف المهام التي فشلت منذ عدد معيّن من الساعات أو قبل ذلك فقط:

```shell
php artisan queue:flush --hours=48
```

<a name="ignoring-missing-models"></a>
### تجاهل النماذج المفقودة

عند حقن نموذج Eloquent في مهمة، يُسلسَل النموذج تلقائيًا قبل وضعه في قائمة الانتظار، ويُجلب من قاعدة البيانات مرة أخرى عند معالجة المهمة. ومع ذلك، إذا حُذف النموذج بينما كانت المهمة تنتظر أن يعالجها أحد العمّال، فقد تفشل مهمتك بالاستثناء `ModelNotFoundException`.

وللتسهيل، يمكنك اختيار حذف المهام ذات النماذج المفقودة تلقائيًا باستخدام سمة PHP `DeleteWhenMissingModels` في صنف مهمتك. وعند وجود هذه السمة، سيتخلص Laravel من المهمة بهدوء دون رمي استثناء:

```php
<?php

namespace App\Jobs;

use Illuminate\Queue\Attributes\DeleteWhenMissingModels;

#[DeleteWhenMissingModels]
class ProcessPodcast implements ShouldQueue
{
    // ...
}
```

<a name="pruning-failed-jobs"></a>
### تقليم المهام الفاشلة

يمكنك تقليم السجلات في جدول `failed_jobs` الخاص بتطبيقك باستدعاء أمر Artisan `queue:prune-failed`:

```shell
php artisan queue:prune-failed
```

افتراضيًا، ستُقلَّم جميع سجلات المهام الفاشلة التي مضى عليها أكثر من 24 ساعة. وإذا مرّرتَ الخيار `--hours` إلى الأمر، فلن يُحتفظ إلا بسجلات المهام الفاشلة التي أُدرجت خلال آخر N ساعة. فعلى سبيل المثال، سيحذف الأمر التالي جميع سجلات المهام الفاشلة التي أُدرجت منذ أكثر من 48 ساعة:

```shell
php artisan queue:prune-failed --hours=48
```

<a name="storing-failed-jobs-in-dynamodb"></a>
### تخزين المهام الفاشلة في DynamoDB

يوفّر Laravel أيضًا دعمًا لتخزين سجلات المهام الفاشلة في [DynamoDB](https://aws.amazon.com/dynamodb) بدلًا من جدول في قاعدة بيانات علائقية. ومع ذلك، يجب أن تنشئ جدول DynamoDB يدويًا لتخزين جميع سجلات المهام الفاشلة. وعادةً ما يجب تسمية هذا الجدول `failed_jobs`، لكن عليك تسمية الجدول بحسب قيمة إعداد `queue.failed.table` في ملف إعدادات `queue` الخاص بتطبيقك.

يجب أن يحتوي الجدول `failed_jobs` على مفتاح تقسيم أساسي نصي باسم `application` ومفتاح فرز أساسي نصي باسم `uuid`. وسيحتوي الجزء `application` من المفتاح على اسم تطبيقك كما هو معرَّف في قيمة الإعداد `name` ضمن ملف إعدادات `app` الخاص بتطبيقك. ولأن اسم التطبيق جزء من مفتاح جدول DynamoDB، يمكنك استخدام الجدول نفسه لتخزين المهام الفاشلة لعدة تطبيقات Laravel.

وبالإضافة إلى ذلك، احرص على تثبيت AWS SDK ليتمكن تطبيق Laravel من التواصل مع Amazon DynamoDB:

```shell
composer require aws/aws-sdk-php
```

بعد ذلك، اضبط قيمة خيار الإعدادات `queue.failed.driver` على `dynamodb`. وبالإضافة إلى ذلك، يجب أن تعرّف خيارات الإعدادات `key` و`secret` و`region` ضمن مصفوفة إعدادات المهام الفاشلة. وستُستخدم هذه الخيارات للمصادقة مع AWS. وعند استخدام المشغّل `dynamodb`، لا حاجة إلى خيار الإعدادات `queue.failed.database`:

```php
'failed' => [
    'driver' => env('QUEUE_FAILED_DRIVER', 'dynamodb'),
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'table' => 'failed_jobs',
],
```

<a name="disabling-failed-job-storage"></a>
### تعطيل تخزين المهام الفاشلة

يمكنك توجيه Laravel إلى التخلص من المهام الفاشلة دون تخزينها بضبط قيمة خيار الإعدادات `queue.failed.driver` على `null`. وعادةً ما يمكن تحقيق ذلك عبر متغير البيئة `QUEUE_FAILED_DRIVER`:

```ini
QUEUE_FAILED_DRIVER=null
```

<a name="failed-job-events"></a>
### أحداث المهام الفاشلة

إذا أردتَ تسجيل مستمع حدث يُستدعى عند فشل مهمة، فيمكنك استخدام التابع `failing` في الواجهة الساكنة `Queue`. فعلى سبيل المثال، يمكننا ربط دالة مغلقة بهذا الحدث من التابع `boot` في `AppServiceProvider` المضمَّن مع Laravel:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Queue;
use Illuminate\Support\ServiceProvider;
use Illuminate\Queue\Events\JobFailed;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Queue::failing(function (JobFailed $event) {
            // $event->connectionName
            // $event->job
            // $event->exception
        });
    }
}
```

<a name="clearing-jobs-from-queues"></a>
## تفريغ المهام من قوائم الانتظار

> [!NOTE]
> عند استخدام [Horizon](/docs/{{version}}/horizon)، يجب أن تستخدم الأمر `horizon:clear` لتفريغ المهام من قائمة الانتظار بدلًا من الأمر `queue:clear`.

إذا أردتَ حذف جميع المهام من قائمة الانتظار الافتراضية للاتصال الافتراضي، فيمكنك ذلك باستخدام أمر Artisan `queue:clear`:

```shell
php artisan queue:clear
```

ويمكنك أيضًا تمرير الوسيط `connection` والخيار `queue` لحذف المهام من اتصال وقائمة انتظار محددين:

```shell
php artisan queue:clear redis --queue=emails
```

> [!WARNING]
> تفريغ المهام من قوائم الانتظار متاح فقط لمشغّلات قوائم الانتظار SQS وRedis وقاعدة البيانات. وبالإضافة إلى ذلك، تستغرق عملية حذف رسائل SQS ما يصل إلى 60 ثانية، لذا قد تُحذف أيضًا المهام المرسلة إلى قائمة انتظار SQS خلال 60 ثانية بعد تفريغ القائمة.

<a name="monitoring-your-queues"></a>
## مراقبة قوائم الانتظار

إذا تلقت قائمة انتظارك تدفقًا مفاجئًا من المهام، فقد تُرهَق، مما يؤدي إلى وقت انتظار طويل لاكتمال المهام. وإذا أردتَ، يمكن لـLaravel تنبيهك عندما يتجاوز عدد المهام في قائمة الانتظار حدًا معيّنًا.

للبدء، يجب أن تجدول الأمر `queue:monitor` ليعمل [كل دقيقة](/docs/{{version}}/scheduling). يقبل الأمر أسماء قوائم الانتظار التي تريد مراقبتها وحد عدد المهام الذي تريده:

```shell
php artisan queue:monitor redis:default,redis:deployments --max=100
```

جدولة هذا الأمر وحدها لا تكفي لإطلاق إشعار ينبّهك إلى أن قائمة الانتظار مرهَقة. فعندما يصادف الأمر قائمة انتظار يتجاوز عدد مهامها الحد الذي حددتَه، سيُطلَق الحدث `Illuminate\Queue\Events\QueueBusy`. ويمكنك الاستماع إلى هذا الحدث داخل `AppServiceProvider` في تطبيقك لإرسال إشعار إليك أو إلى فريق التطوير لديك:

```php
use App\Notifications\QueueHasLongWaitTime;
use Illuminate\Queue\Events\QueueBusy;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(function (QueueBusy $event) {
        Notification::route('mail', 'dev@example.com')
            ->notify(new QueueHasLongWaitTime(
                $event->connectionName,
                $event->queue,
                $event->size
            ));
    });
}
```

<a name="testing"></a>
## الاختبار

عند اختبار الشيفرة التي ترسل المهام، قد ترغب في توجيه Laravel إلى عدم تنفيذ المهمة نفسها فعليًا، لأن شيفرة المهمة يمكن اختبارها مباشرةً ومنفصلةً عن الشيفرة التي ترسلها. وبالطبع، لاختبار المهمة نفسها، يمكنك إنشاء نسخة من المهمة واستدعاء التابع `handle` مباشرةً في اختبارك.

يمكنك استخدام التابع `fake` في الواجهة الساكنة `Queue` لمنع دفع المهام إلى قائمة الانتظار فعليًا. وبعد استدعاء التابع `fake` في الواجهة الساكنة `Queue`، يمكنك التأكد (assert) من أن التطبيق حاول دفع مهام إلى قائمة الانتظار:

```php tab=Pest
<?php

use App\Jobs\AnotherJob;
use App\Jobs\ShipOrder;
use Illuminate\Support\Facades\Queue;

test('orders can be shipped', function () {
    Queue::fake();

    // Perform order shipping...

    // Assert that no jobs were pushed...
    Queue::assertNothingPushed();

    // Assert a job was pushed to a given queue...
    Queue::assertPushedOn('queue-name', ShipOrder::class);

    // Assert a job was pushed
    Queue::assertPushed(ShipOrder::class);

    // Assert a job was pushed exactly once...
    Queue::assertPushedOnce(ShipOrder::class);

    // Assert a job was pushed twice...
    Queue::assertPushedTimes(ShipOrder::class, 2);

    // Assert a job was not pushed...
    Queue::assertNotPushed(AnotherJob::class);

    // Assert that a closure was pushed to the queue...
    Queue::assertClosurePushed();

    // Assert that a closure was not pushed...
    Queue::assertClosureNotPushed();

    // Assert the total number of jobs that were pushed...
    Queue::assertCount(3);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Jobs\AnotherJob;
use App\Jobs\ShipOrder;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_orders_can_be_shipped(): void
    {
        Queue::fake();

        // Perform order shipping...

        // Assert that no jobs were pushed...
        Queue::assertNothingPushed();

        // Assert a job was pushed to a given queue...
        Queue::assertPushedOn('queue-name', ShipOrder::class);

        // Assert a job was pushed
        Queue::assertPushed(ShipOrder::class);

        // Assert a job was pushed exactly once...
        Queue::assertPushedOnce(ShipOrder::class);

        // Assert a job was pushed twice...
        Queue::assertPushedTimes(ShipOrder::class, 2);

        // Assert a job was not pushed...
        Queue::assertNotPushed(AnotherJob::class);

        // Assert that a closure was pushed to the queue...
        Queue::assertClosurePushed();

        // Assert that a closure was not pushed...
        Queue::assertClosureNotPushed();

        // Assert the total number of jobs that were pushed...
        Queue::assertCount(3);
    }
}
```

يمكنك تمرير دالة مغلقة إلى التوابع `assertPushed` أو `assertNotPushed` أو `assertClosurePushed` أو `assertClosureNotPushed` للتأكد من دفع مهمة تجتاز «اختبار صحة» معيّنًا. وإذا دُفعت مهمة واحدة على الأقل تجتاز اختبار الصحة المعطى، فسينجح التأكيد:

```php
use Illuminate\Queue\CallQueuedClosure;

Queue::assertPushed(function (ShipOrder $job) use ($order) {
    return $job->order->id === $order->id;
});

Queue::assertClosurePushed(function (CallQueuedClosure $job) {
    return $job->name === 'validate-order';
});
```

أو يمكنك تمرير مصفوفة بقيم الخصائص المتوقعة بوصفها الوسيط الثاني إلى `assertPushed` أو `assertNotPushed`، أو بوصفها الوسيط الثالث إلى `assertPushedOn`:

```php
Queue::assertPushed(ShipOrder::class, ['order' => $order]);

Queue::assertPushedOn('shipping', ShipOrder::class, ['order' => $order]);
```

يجب أن تتطابق جميع الخصائص المحددة. وتُقارن القيم بالمساواة الصارمة، بينما تُقارن نماذج Eloquent باستخدام التابع `is` فيها. وتقبل التوابع `assertDispatched` و`assertNotDispatched` و`assertDispatchedSync` و`assertDispatchedAfterResponse` في الواجهة الساكنة `Bus` أيضًا مصفوفة بقيم الخصائص المتوقعة بوصفها الوسيط الثاني.

<a name="faking-a-subset-of-jobs"></a>
### البدائل الوهمية لبعض المهام

إذا كنت تحتاج إلى استبدال مهام محددة فقط ببدائل وهمية (fakes) مع السماح بتنفيذ بقية المهام بصورة طبيعية، فيمكنك تمرير أسماء أصناف المهام التي يجب استبدالها إلى التابع `fake`:

```php tab=Pest
test('orders can be shipped', function () {
    Queue::fake([
        ShipOrder::class,
    ]);

    // Perform order shipping...

    // Assert a job was pushed twice...
    Queue::assertPushedTimes(ShipOrder::class, 2);
});
```

```php tab=PHPUnit
public function test_orders_can_be_shipped(): void
{
    Queue::fake([
        ShipOrder::class,
    ]);

    // Perform order shipping...

    // Assert a job was pushed twice...
    Queue::assertPushedTimes(ShipOrder::class, 2);
}
```

ويمكنك استبدال جميع المهام ببدائل وهمية باستثناء مجموعة محددة منها باستخدام التابع `except`:

```php
Queue::fake()->except([
    ShipOrder::class,
]);
```

<a name="testing-job-chains"></a>
### اختبار سلاسل المهام

لاختبار سلاسل المهام، ستحتاج إلى الاستفادة من إمكانات البدائل الوهمية في الواجهة الساكنة `Bus`. ويمكن استخدام التابع `assertChained` في الواجهة الساكنة `Bus` للتأكد من إرسال [سلسلة مهام](/docs/{{version}}/queues#job-chaining). يقبل التابع `assertChained` مصفوفة من المهام المتسلسلة بوصفها وسيطه الأول:

```php
use App\Jobs\RecordShipment;
use App\Jobs\ShipOrder;
use App\Jobs\UpdateInventory;
use Illuminate\Support\Facades\Bus;

Bus::fake();

// ...

Bus::assertChained([
    ShipOrder::class,
    RecordShipment::class,
    UpdateInventory::class
]);
```

كما ترى في المثال أعلاه، يمكن أن تكون مصفوفة المهام المتسلسلة مصفوفة بأسماء أصناف المهام. ومع ذلك، يمكنك أيضًا تمرير مصفوفة من نسخ المهام الفعلية. وعند فعل ذلك، سيتأكد Laravel من أن نسخ المهام تطابق المهام المتسلسلة التي أرسلها تطبيقك في الصنف وفي قيم الخصائص:

```php
Bus::assertChained([
    new ShipOrder,
    new RecordShipment,
    new UpdateInventory,
]);
```

ويمكنك استخدام التابع `assertDispatchedWithoutChain` للتأكد من أن مهمة دُفعت دون سلسلة مهام:

```php
Bus::assertDispatchedWithoutChain(ShipOrder::class);
```

<a name="testing-chain-modifications"></a>
#### اختبار تعديلات السلسلة

إذا كانت مهمة متسلسلة [تضيف مهامَّ إلى بداية سلسلة قائمة أو نهايتها](#adding-jobs-to-the-chain)، فيمكنك استخدام التابع `assertHasChain` في المهمة للتأكد من أن المهمة لديها بقية سلسلة المهام المتوقعة:

```php
$job = new ProcessPodcast;

$job->handle();

$job->assertHasChain([
    new TranscribePodcast,
    new OptimizePodcast,
    new ReleasePodcast,
]);
```

ويمكن استخدام التابع `assertDoesntHaveChain` للتأكد من أن سلسلة المهمة المتبقية فارغة:

```php
$job->assertDoesntHaveChain();
```

<a name="testing-chained-batches"></a>
#### اختبار الدفعات المتسلسلة

إذا كانت سلسلة مهامك [تحتوي على دفعة من المهام](#chains-and-batches)، فيمكنك التأكد من أن الدفعة المتسلسلة تطابق توقعاتك بإدراج التعريف `Bus::chainedBatch` داخل تأكيد السلسلة:

```php
use App\Jobs\ShipOrder;
use App\Jobs\UpdateInventory;
use Illuminate\Bus\PendingBatch;
use Illuminate\Support\Facades\Bus;

Bus::assertChained([
    new ShipOrder,
    Bus::chainedBatch(function (PendingBatch $batch) {
        return $batch->jobs->count() === 3;
    }),
    new UpdateInventory,
]);
```

<a name="testing-job-batches"></a>
### اختبار دفعات المهام

يمكن استخدام التابع `assertBatched` في الواجهة الساكنة `Bus` للتأكد من إرسال [دفعة من المهام](/docs/{{version}}/queues#job-batching). وتستقبل الدالة المغلقة الممرَّرة إلى التابع `assertBatched` نسخة من `Illuminate\Bus\PendingBatch`، ويمكن استخدامها لفحص المهام داخل الدفعة:

```php
use Illuminate\Bus\PendingBatch;
use Illuminate\Support\Facades\Bus;

Bus::fake();

// ...

Bus::assertBatched(function (PendingBatch $batch) {
    return $batch->name == 'Import CSV' &&
           $batch->jobs->count() === 10;
});
```

ويمكن استخدام التابع `hasJobs` في الدفعة المعلّقة للتحقق من أن الدفعة تحتوي على المهام المتوقعة. ويقبل التابع مصفوفة من نسخ المهام أو أسماء الأصناف أو الدوال المغلقة:

```php
Bus::assertBatched(function (PendingBatch $batch) {
    return $batch->hasJobs([
        new ProcessCsvRow(row: 1),
        new ProcessCsvRow(row: 2),
        new ProcessCsvRow(row: 3),
    ]);
});
```

وعند استخدام الدوال المغلقة، ستستقبل الدالة نسخة المهمة. وسيُستنتج نوع المهمة المتوقع من نوع الوسيط المحدَّد (type hint) في الدالة المغلقة:

```php
Bus::assertBatched(function (PendingBatch $batch) {
    return $batch->hasJobs([
        fn (ProcessCsvRow $job) => $job->row === 1,
        fn (ProcessCsvRow $job) => $job->row === 2,
        fn (ProcessCsvRow $job) => $job->row === 3,
    ]);
});
```

وإذا كنت تحتاج فقط إلى التأكد من إرسال مهمة معيّنة ضمن دفعة، فيمكنك استخدام التابع `assertBatchedJob`. يبحث هذا التابع في المهام الموجودة في كل دفعة مرسلة، بما في ذلك المهام داخل السلاسل. وعلى غرار التابع `assertDispatched`، يمكنك تمرير عدد صحيح للتأكد من أن المهمة جُمِّعت في دفعات عددًا معيّنًا من المرات، أو مصفوفة بقيم الخصائص المتوقعة، أو دالة مغلقة تستقبل نسخة المهمة:

```php
Bus::assertBatchedJob(ProcessCsvRow::class, 3);

Bus::assertBatchedJob(ProcessCsvRow::class, ['row' => 1]);

Bus::assertBatchedJob(fn (ProcessCsvRow $job) => $job->row === 2);
```

ويمكنك استخدام التابع `assertBatchCount` للتأكد من إرسال عدد معيّن من الدفعات:

```php
Bus::assertBatchCount(3);
```

ويمكنك استخدام `assertNothingBatched` للتأكد من عدم إرسال أي دفعات:

```php
Bus::assertNothingBatched();
```

<a name="testing-job-batch-interaction"></a>
#### اختبار التفاعل بين المهمة والدفعة

وبالإضافة إلى ذلك، قد تحتاج أحيانًا إلى اختبار تفاعل مهمة فردية مع الدفعة التي تنتمي إليها. فعلى سبيل المثال، قد تحتاج إلى اختبار ما إذا كانت مهمة ما قد ألغت المعالجة اللاحقة لدفعتها. ولتحقيق ذلك، تحتاج إلى إسناد دفعة وهمية (fake batch) إلى المهمة عبر التابع `withFakeBatch`. يُرجع التابع `withFakeBatch` صفًّا (tuple) يحتوي على نسخة المهمة والدفعة الوهمية:

```php
[$job, $batch] = (new ShipOrder)->withFakeBatch();

$job->handle();

$this->assertTrue($batch->cancelled());
$this->assertEmpty($batch->added);
```

<a name="testing-job-queue-interactions"></a>
### اختبار التفاعل بين المهمة وقائمة الانتظار

قد تحتاج أحيانًا إلى اختبار أن مهمة موضوعة في قائمة الانتظار [تعيد نفسها إلى قائمة الانتظار](#manually-releasing-a-job). أو قد تحتاج إلى اختبار أن المهمة حذفت نفسها. يمكنك اختبار تفاعلات قائمة الانتظار هذه بإنشاء نسخة من المهمة واستدعاء التابع `withFakeQueueInteractions`.

وبمجرد استبدال تفاعلات المهمة مع قائمة الانتظار ببدائل وهمية، يمكنك استدعاء التابع `handle` في المهمة. وبعد استدعاء المهمة، تتوفر عدة توابع تأكيد للتحقق من تفاعلات المهمة مع قائمة الانتظار:

```php
use App\Exceptions\CorruptedAudioException;
use App\Jobs\ProcessPodcast;

$job = (new ProcessPodcast)->withFakeQueueInteractions();

$job->handle();

$job->assertReleased(delay: 30);
$job->assertDeleted();
$job->assertNotDeleted();
$job->assertFailed();
$job->assertFailedWith(CorruptedAudioException::class);
$job->assertNotFailed();
```

<a name="job-events"></a>
## أحداث المهام

باستخدام التابعين `before` و`after` في [الواجهة الساكنة](/docs/{{version}}/facades) `Queue`، يمكنك تحديد دوال رد نداء تُنفَّذ قبل معالجة مهمة موضوعة في قائمة الانتظار أو بعدها. وهذه الدوال فرصة رائعة لإجراء تسجيل إضافي أو زيادة إحصاءات للوحة معلومات. وعادةً ما يجب أن تستدعي هذين التابعين من التابع `boot` في [مزوّد خدمة](/docs/{{version}}/providers). فعلى سبيل المثال، يمكننا استخدام `AppServiceProvider` المضمَّن مع Laravel:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Queue;
use Illuminate\Support\ServiceProvider;
use Illuminate\Queue\Events\JobProcessed;
use Illuminate\Queue\Events\JobProcessing;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Queue::before(function (JobProcessing $event) {
            // $event->connectionName
            // $event->job
            // $event->job->payload()
        });

        Queue::after(function (JobProcessed $event) {
            // $event->connectionName
            // $event->job
            // $event->job->payload()
        });
    }
}
```

وباستخدام التابع `looping` في [الواجهة الساكنة](/docs/{{version}}/facades) `Queue`، يمكنك تحديد دوال رد نداء تُنفَّذ قبل أن يحاول العامل جلب مهمة من قائمة انتظار. فعلى سبيل المثال، يمكنك تسجيل دالة مغلقة للتراجع عن أي معاملات تُركت مفتوحة بسبب مهمة فاشلة سابقة:

```php
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;

Queue::looping(function () {
    while (DB::transactionLevel() > 0) {
        DB::rollBack();
    }
});
```

ويطلق Laravel أيضًا الحدث `Illuminate\Queue\Events\WorkerIdle` عندما يتعذر على عامل قائمة الانتظار جلب مهمة من قائمة الانتظار:

```php
use Illuminate\Queue\Events\WorkerIdle;
use Illuminate\Support\Facades\Event;

Event::listen(function (WorkerIdle $event) {
    // $event->connectionName
    // $event->queue
    // $event->workerOptions
});
```
