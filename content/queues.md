# الـ queues

- [مقدمة](#introduction)
    - [الاتصالات مقابل الـ queues](#connections-vs-queues)
    - [ملاحظات الـ drivers ومتطلباتها المسبقة](#driver-prerequisites)
- [إنشاء الـ jobs](#creating-jobs)
    - [توليد أصناف الـ jobs](#generating-job-classes)
    - [بنية الصنف](#class-structure)
    - [الـ jobs الفريدة](#unique-jobs)
    - [الـ jobs المؤجَّلة بالتجميع](#debounced-jobs)
    - [الـ jobs المشفّرة](#encrypted-jobs)
- [الـ middleware الخاصة بالـ jobs](#job-middleware)
    - [الـ rate limiting](#rate-limiting)
    - [منع تداخل الـ jobs](#preventing-job-overlaps)
    - [عمل throttle للاستثناءات](#throttling-exceptions)
    - [إعادة الـ jobs إلى الـ queue](#releasing-jobs)
    - [تخطي الـ jobs](#skipping-jobs)
- [عمل dispatch للـ jobs](#dispatching-jobs)
    - [الـ dispatch المؤجَّل](#delayed-dispatching)
    - [الـ dispatch المتزامن](#synchronous-dispatching)
    - [الـ dispatch بالجملة](#bulk-dispatching)
    - [تحضير الـ jobs قبل الـ dispatch](#preparing-jobs-before-dispatch)
    - [الـ jobs والـ database transactions](#jobs-and-database-transactions)
    - [ربط الـ jobs في chains](#job-chaining)
    - [تخصيص الـ queue والاتصال](#customizing-the-queue-and-connection)
    - [تحديد الحد الأقصى لمحاولات الـ job وقيم الـ timeout](#max-job-attempts-and-timeout)
    - [الـ queues من نوع FIFO في SQS والـ queues العادلة](#sqs-fifo-and-fair-queues)
    - [الـ failover في الـ queue](#queue-failover)
    - [معالجة الأخطاء](#error-handling)
- [تجميع الـ jobs في batches](#job-batching)
    - [تعريف الـ jobs القابلة للتجميع في batches](#defining-batchable-jobs)
    - [عمل dispatch للـ batches](#dispatching-batches)
    - [الـ chains والـ batches](#chains-and-batches)
    - [إضافة jobs إلى الـ batches](#adding-jobs-to-batches)
    - [فحص الـ batches](#inspecting-batches)
    - [إلغاء الـ batches](#cancelling-batches)
    - [فشل الـ batches](#batch-failures)
    - [pruning الـ batches](#pruning-batches)
    - [تخزين الـ batches في DynamoDB](#storing-batches-in-dynamodb)
- [وضع الـ closures في الـ queue](#queueing-closures)
- [تشغيل الـ queue worker](#running-the-queue-worker)
    - [الأمر `queue:work`](#the-queue-work-command)
    - [أولويات الـ queues](#queue-priorities)
    - [الـ queue workers والنشر](#queue-workers-and-deployment)
    - [الاستجابة لإشارات الـ worker](#reacting-to-worker-signals)
    - [انتهاء صلاحية الـ jobs والـ timeouts](#job-expirations-and-timeouts)
    - [إيقاف الـ queue workers مؤقتًا واستئنافهم](#pausing-and-resuming-queue-workers)
- [إعدادات Supervisor](#supervisor-configuration)
- [التعامل مع الـ failed jobs](#dealing-with-failed-jobs)
    - [التنظيف بعد الـ failed jobs](#cleaning-up-after-failed-jobs)
    - [إعادة محاولة الـ failed jobs](#retrying-failed-jobs)
    - [تجاهل الـ models المفقودة](#ignoring-missing-models)
    - [الـ pruning للـ failed jobs](#pruning-failed-jobs)
    - [تخزين الـ failed jobs في DynamoDB](#storing-failed-jobs-in-dynamodb)
    - [تعطيل تخزين الـ failed jobs](#disabling-failed-job-storage)
    - [أحداث الـ failed jobs](#failed-job-events)
- [تفريغ الـ jobs من الـ queues](#clearing-jobs-from-queues)
- [مراقبة الـ queues](#monitoring-your-queues)
- [الاختبار](#testing)
    - [عمل fake لبعض الـ jobs فقط](#faking-a-subset-of-jobs)
    - [اختبار الـ job chains](#testing-job-chains)
    - [اختبار الـ job batches](#testing-job-batches)
    - [اختبار التفاعل بين الـ job والـ queue](#testing-job-queue-interactions)
- [أحداث الـ jobs](#job-events)

<a name="introduction"></a>
## مقدمة

أثناء بناء تطبيق الويب الخاص بك، قد تواجه مهام تستغرق وقتًا طويلًا جدًا بحيث لا يمكن تنفيذها ضمن طلب ويب (request) عادي، مثل تحليل ملف CSV مرفوع وتخزينه. لحسن الحظ، يتيح لك Laravel إنشاء jobs موضوعة في الـ queue بسهولة، بحيث تُعالَج في الخلفية. وبنقل المهام التي تستهلك وقتًا طويلًا إلى الـ queue، يستطيع تطبيقك الاستجابة لطلبات الويب بسرعة فائقة، ويقدّم تجربة أفضل لعملائك.

توفّر الـ queues في Laravel API موحّدًا للتعامل مع الـ queues عبر مجموعة متنوعة من الـ backends، مثل [Amazon SQS](https://aws.amazon.com/sqs/) و[Redis](https://redis.io)، أو حتى قاعدة بيانات علائقية.

تُحفظ خيارات إعداد الـ queues في Laravel في ملف الإعدادات `config/queue.php` الخاص بتطبيقك. ستجد في هذا الملف إعدادات الاتصال بكل driver من الـ drivers المضمَّنة في إطار العمل (framework)، وهي drivers لقاعدة البيانات و[Amazon SQS](https://aws.amazon.com/sqs/) و[Redis](https://redis.io) و[Beanstalkd](https://beanstalkd.github.io/)، إضافةً إلى driver متزامن (synchronous) ينفّذ الـ jobs فورًا (للاستخدام أثناء التطوير أو الاختبار). كما يتضمن الملف driver للـ queue باسم `null` يتخلص من الـ jobs الموضوعة في الـ queue.

> [!NOTE]
> Laravel Horizon هو لوحة تحكم أنيقة ونظام إعدادات للـ queues التي تعمل على Redis. اطّلع على [توثيق Horizon](/docs/{{version}}/horizon) الكامل لمزيد من المعلومات.

<a name="connections-vs-queues"></a>
### الاتصالات مقابل الـ queues

قبل البدء في استخدام الـ queues في Laravel، من المهم أن تفهم الفرق بين «الاتصالات» (connections) و«الـ queues». في ملف الإعدادات `config/queue.php` توجد مصفوفة (array) إعدادات اسمها `connections`. يعرّف هذا الخيار الاتصالات بخدمات الـ queues الخلفية مثل Amazon SQS أو Beanstalk أو Redis. غير أن أي اتصال بالـ queue معيّن قد يحتوي على عدة «queues»، ويمكن اعتبارها أكوامًا أو مكدّسات مختلفة من الـ jobs الموضوعة في الـ queue.

لاحظ أن كل مثال لإعداد اتصال في ملف إعدادات `queue` يحتوي على السمة (attribute) `queue`. هذا هو الـ queue الافتراضي الذي تعمل dispatch للـ jobs إليه عندما ترسلها إلى اتصال معيّن. وبعبارة أخرى، إذا عملتَ dispatch لـ job دون أن تحدّد صراحةً الـ queue المستهدف بالـ dispatch، فسيوضع الـ job في الـ queue المعرَّف في السمة `queue` ضمن إعدادات الاتصال:

```php
use App\Jobs\ProcessPodcast;

// This job is sent to the default connection's default queue...
ProcessPodcast::dispatch();

// This job is sent to the default connection's "emails" queue...
ProcessPodcast::dispatch()->onQueue('emails');
```

قد لا تحتاج بعض التطبيقات إلى وضع الـ jobs في عدة queues أبدًا، وتفضّل بدلًا من ذلك queue واحدًا بسيطًا. لكن وضع الـ jobs في عدة queues يكون مفيدًا بصورة خاصة للتطبيقات التي ترغب في ترتيب أولويات معالجة الـ jobs أو تقسيمها إلى شرائح، لأن الـ queue worker في Laravel يتيح لك تحديد الـ queues التي ينبغي أن يعالجها حسب الأولوية. فعلى سبيل المثال، إذا وضعتَ الـ jobs في queue باسم `high`، فيمكنك تشغيل worker يمنحها أولوية معالجة أعلى:

```shell
php artisan queue:work --queue=high,default
```

<a name="driver-prerequisites"></a>
### ملاحظات الـ drivers ومتطلباتها المسبقة

<a name="database"></a>
#### قاعدة البيانات

لاستخدام الـ queue driver `database`، ستحتاج إلى جدول في قاعدة البيانات لحفظ الـ jobs. يكون هذا الجدول عادةً ضمن [الـ migration](/docs/{{version}}/migrations) الافتراضي لقاعدة البيانات في Laravel، وهو `0001_01_01_000002_create_jobs_table.php`. أما إذا كان تطبيقك لا يحتوي على هذا الـ migration، فيمكنك استخدام أمر Artisan `make:queue-table` لإنشائه:

```shell
php artisan make:queue-table

php artisan migrate
```

<a name="redis"></a>
#### Redis

لاستخدام الـ queue driver `redis`، يجب أن تضبط اتصالًا بقاعدة بيانات Redis في ملف الإعدادات `config/database.php`.

إذا كانت عدة نسخ (instance) من تطبيقك تتشارك خادم (server) Redis واحدًا، فيجب أن تستخدم كل نسخة [بادئة مفاتيح](/docs/{{version}}/redis#key-prefixes) خاصة بها أو قاعدة بيانات Redis خاصة بها. وإلا فقد يعالج الـ queue worker في إحدى النسخ jobs عملت نسخة أخرى dispatch لها.

> [!WARNING]
> الخياران `serializer` و`compression` في Redis غير مدعومين من الـ queue driver `redis`.

<a name="redis-cluster"></a>
##### عنقود Redis

إذا كان اتصالك بالـ queue في Redis يستخدم [عنقود Redis](https://redis.io/docs/latest/operate/rs/databases/durability-ha/clustering) (Redis Cluster)، فيجب أن تحتوي أسماء الـ queues لديك على [وسم تجزئة للمفاتيح](https://redis.io/docs/latest/develop/using-commands/keyspace/#hashtags) (key hash tag). وهذا مطلوب لضمان وضع جميع مفاتيح Redis الخاصة بـ queue معيّن في خانة التجزئة (hash slot) نفسها:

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

عند استخدام الـ queue في Redis، يمكنك استخدام خيار الإعدادات `block_for` لتحديد المدة التي ينتظرها الـ driver حتى يتوفر job، قبل أن يتابع حلقة الـ worker ويعيد استطلاع قاعدة بيانات Redis (polling).

قد يكون ضبط هذه القيمة بحسب حِمل الـ queue لديك أكثر كفاءة من الاستطلاع المتواصل لقاعدة بيانات Redis بحثًا عن jobs جديدة. فعلى سبيل المثال، يمكنك ضبط القيمة على `5` للإشارة إلى أن الـ driver يجب أن يبقى محجوبًا مدة خمس ثوانٍ أثناء انتظار توفر job:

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
> يؤدي ضبط `block_for` على `0` إلى بقاء الـ queue workers محجوبة إلى أجل غير مسمى حتى يتوفر job. وهذا يمنع أيضًا معالجة الإشارات مثل `SIGTERM` إلى أن يُعالَج الـ job التالي.

<a name="sqs-overflow-storage"></a>
#### تخزين الفائض في SQS

تحدّ Amazon SQS من الحجم الأقصى للـ payload الخاص بالرسالة الموضوعة في الـ queue. وإذا كنت تحتاج إلى عمل dispatch لـ jobs قد يتجاوز الـ payload الخاص بها هذا الحد، فيمكنك ضبط Laravel ليخزّن الـ payloads الكبيرة الحجم الخاصة بـ SQS في cache store ويرسل مؤشرًا إليها عبر SQS بدلًا منها. لتفعيل هذه الميزة، أضف مصفوفة `overflow` إلى إعدادات اتصال الـ queue الخاص بـ SQS:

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

عند تفعيل تخزين الفائض، سيخزّن Laravel الـ payloads التي يبلغ حجمها 1 ميغابايت على الأقل في الـ cache store المحدَّد. وإذا كانت قيمة الخيار `always` هي `true`، فسيُخزَّن كل payload من SQS في الـ cache store بغض النظر عن حجمه. ولأن الـ jobs الموضوعة في الـ queue ستحتاج إلى جلب الـ payloads الخاصة بها من الـ cache store عند معالجتها، فيجب أن تختار cache store قادرًا على الاحتفاظ بالـ payloads إلى أن تعالجها الـ workers لديك. وافتراضيًا، تُحذف الـ payloads المخزَّنة بعد معالجة الـ jobs الخاصة بها بنجاح وحذفها من SQS.

وإذا كانت قيمة الخيار `flush_on_clear` هي `true`، فسيُفرَّغ الـ cache store المحدَّد للفائض عندما يمسح الأمر `queue:clear` queue SQS. ولأن تفريغ cache store قد يزيل جميع العناصر الموجودة فيه، فيجب أن تضبط تخزين الفائض في SQS على استخدام cache store مخصَّص لهذا الغرض عند تفعيل هذا الخيار.

<a name="other-driver-prerequisites"></a>
#### المتطلبات المسبقة للـ drivers الأخرى

الـ dependencies التالية مطلوبة للـ queue drivers المذكورة. ويمكن تثبيت هذه الـ dependencies عبر مدير الـ packages Composer:

<div class="content-list" markdown="1">

- Amazon SQS: `aws/aws-sdk-php ~3.0`
- Beanstalkd: `pda/pheanstalk ^7.0|^8.0`
- Redis: `predis/predis ~3.0` أو امتداد PHP phpredis
- [MongoDB](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/queues/): `mongodb/laravel-mongodb`

</div>

<a name="creating-jobs"></a>
## إنشاء الـ jobs

<a name="generating-job-classes"></a>
### توليد أصناف الـ jobs

افتراضيًا، تُخزَّن جميع الـ jobs القابلة للوضع في الـ queue في تطبيقك داخل المجلد `app/Jobs`. وإذا لم يكن المجلد `app/Jobs` موجودًا، فسيُنشأ عند تشغيل أمر Artisan `make:job`:

```shell
php artisan make:job ProcessPodcast
```

سينفّذ الصنف (class) المولَّد الواجهة `Illuminate\Contracts\Queue\ShouldQueue`، وهذا يخبر Laravel بأن الـ job يجب أن يوضع في الـ queue ليعمل بصورة غير متزامنة (asynchronous).

> [!NOTE]
> يمكن تخصيص الـ stubs الخاصة بالـ jobs باستخدام [نشر الـ stubs](/docs/{{version}}/artisan#stub-customization).

<a name="class-structure"></a>
### بنية الصنف

أصناف (class) الـ jobs بسيطة جدًا، وتحتوي عادةً على الدالة `handle` فقط، وهي التي تُستدعى عندما يعالج الـ queue الـ job. للبدء، لنلقِ نظرة على مثال لصنف job. في هذا المثال، سنفترض أننا ندير خدمة لنشر البودكاست، ونحتاج إلى معالجة ملفات البودكاست المرفوعة قبل نشرها:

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

لاحظ في هذا المثال أننا استطعنا تمرير [Eloquent model](/docs/{{version}}/eloquent) مباشرةً إلى constructor الـ job الموضوع في الـ queue. وبفضل الـ trait `Queueable` الذي يستخدمه الـ job، يُعمل serialize وdeserialize لـ Eloquent models وعلاقاتها (relationship) المحمَّلة بسلاسة أثناء معالجة الـ job.

وإذا كان الـ job الموضوع في الـ queue يقبل Eloquent model في constructor الخاص به، فلن يُعمل serialize في الـ queue إلا لمعرّف الـ model. وعند معالجة الـ job فعليًا، يعيد نظام الـ queue تلقائيًا جلب نسخة (instance) الـ model الكاملة وعلاقاتها المحمَّلة من قاعدة البيانات. ويتيح هذا الأسلوب في serialization الـ models إرسال payloads أصغر بكثير للـ jobs إلى الـ queue driver لديك.

<a name="handle-method-dependency-injection"></a>
#### الـ dependency injection في الدالة `handle`

تُستدعى الدالة `handle` عندما يعالج الـ queue الـ job. لاحظ أننا نستطيع تحديد نوع الـ dependencies (type-hint) في الدالة `handle` الخاصة بالـ job. ويحقن [الـ service container](/docs/{{version}}/container) في Laravel هذه الـ dependencies تلقائيًا.

إذا أردتَ التحكم الكامل في كيفية حقن الـ container للـ dependencies في الدالة `handle`، فيمكنك استخدام الدالة `bindMethod` الخاصة بالـ container. تقبل `bindMethod` callback يستقبل الـ job والـ container. وداخل هذا الـ callback يمكنك استدعاء الدالة `handle` بالطريقة التي تريدها. وعادةً ما يجب أن تستدعي هذه الدالة من الدالة `boot` في [الـ service provider](/docs/{{version}}/providers) `App\Providers\AppServiceProvider`:

```php
use App\Jobs\ProcessPodcast;
use App\Services\AudioProcessor;
use Illuminate\Contracts\Foundation\Application;

$this->app->bindMethod([ProcessPodcast::class, 'handle'], function (ProcessPodcast $job, Application $app) {
    return $job->handle($app->make(AudioProcessor::class));
});
```

> [!WARNING]
> يجب تمرير البيانات الثنائية، مثل محتويات الصور الخام، عبر الدالة (function) `base64_encode` قبل تمريرها إلى job موضوع في الـ queue. وإلا فقد لا يُعمل serialize للـ job إلى JSON بصورة صحيحة عند وضعه في الـ queue.

<a name="handling-relationships"></a>
#### العلاقات في الـ jobs الموضوعة في الـ queue

لأن جميع علاقات (relationship) Eloquent models المحمَّلة يُعمل لها serialize أيضًا عند وضع الـ job في الـ queue، فقد تصبح السلسلة النصية (string) الناتجة عن عمل serialize للـ job كبيرة جدًا أحيانًا. وعلاوة على ذلك، عندما يُعمل deserialize للـ job وتُجلب علاقات الـ model من قاعدة البيانات مرة أخرى، فإنها تُجلب كاملةً. وأي قيود (constraint) على العلاقة طُبِّقت قبل عمل serialize للـ model أثناء وضع الـ job في الـ queue لن تُطبَّق عند عمل deserialize للـ job. لذلك، إذا أردتَ العمل مع جزء من علاقة معيّنة، فيجب أن تعيد تقييد تلك العلاقة داخل الـ job الموضوع في الـ queue.

أو، لمنع عمل serialize للعلاقات، يمكنك استدعاء الدالة `withoutRelations` على الـ model عند ضبط قيمة خاصية (property). تُرجع هذه الدالة نسخة (instance) من الـ model دون علاقاته المحمَّلة:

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

وإذا كنت تحتاج إلى إزالة علاقات محددة فقط مع الإبقاء على الباقي، فيمكنك استخدام الدالة `withoutRelation`:

```php
$this->podcast = $podcast->withoutRelation('comments');
```

وإذا كنت تستخدم [ترقية خصائص الـ constructor في PHP](https://www.php.net/manual/en/language.oop5.decon.php#language.oop5.decon.constructor.promotion) (constructor property promotion) وتريد الإشارة إلى أنه ينبغي ألا يُعمل serialize لعلاقات Eloquent model معيّن، فيمكنك استخدام سمة (attribute) PHP `WithoutRelations`:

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

ولتسهيل الأمر، إذا أردتَ عمل serialize لجميع الـ models دون علاقاتها، فيمكنك تطبيق سمة PHP `WithoutRelations` على الصنف (class) بأكمله بدلًا من تطبيقها على كل model على حدة:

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

وإذا استقبل الـ job مصفوفة (array) أو collection من Eloquent models بدلًا من model واحد، فلن تُستعاد علاقات الـ models الموجودة في ذلك الـ collection عند عمل deserialize للـ job وتنفيذه. وذلك لمنع الاستهلاك المفرط للموارد في الـ jobs التي تتعامل مع أعداد كبيرة من الـ models.

<a name="unique-jobs"></a>
### الـ jobs الفريدة

> [!WARNING]
> تتطلب الـ jobs الفريدة cache driver يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). حاليًا، تدعم الـ cache drivers `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الـ atomic locks.

> [!WARNING]
> لا تنطبق قيود (constraint) الـ jobs الفريدة على الـ jobs الموجودة داخل الـ batches.

قد ترغب أحيانًا في التأكد من وجود نسخة (instance) واحدة فقط من job معيّن في الـ queue في أي لحظة. يمكنك ذلك بتنفيذ الواجهة `ShouldBeUnique` في صنف (class) الـ job. لا تتطلب هذه الواجهة (interface) تعريف أي دوال إضافية في صنفك:

```php
<?php

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Queue\ShouldBeUnique;

class UpdateSearchIndex implements ShouldQueue, ShouldBeUnique
{
    // ...
}
```

في المثال أعلاه، الـ job `UpdateSearchIndex` فريد. لذلك لن يُعمل dispatch للـ job إذا كانت هناك نسخة أخرى منه موجودة في الـ queue ولم تنتهِ معالجتها بعد.

في بعض الحالات، قد ترغب في تعريف «مفتاح» محدد يجعل الـ job فريدًا، أو قد ترغب في تحديد timeout لا يبقى الـ job بعده فريدًا. ولتحقيق ذلك، يمكنك استخدام سمة (attribute) PHP `UniqueFor` وتعريف الدالة `uniqueId` في صنف الـ job لديك:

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
في المثال أعلاه، الـ job `UpdateSearchIndex` فريد بحسب معرّف المنتج. لذلك ستُتجاهل أي عمليات dispatch جديدة للـ job بمعرّف المنتج نفسه إلى أن تكتمل معالجة الـ job الحالي. وبالإضافة إلى ذلك، إذا لم يُعالَج الـ job الحالي خلال ساعة واحدة، فسيُحرَّر قفل الفرادة، ويمكن حينئذٍ عمل dispatch لـ job آخر بالمفتاح الفريد نفسه إلى الـ queue.

> [!WARNING]
> إذا كان تطبيقك يعمل dispatch للـ jobs من عدة خوادم (server) ويب أو حاويات، فيجب أن تتأكد من أن جميع خوادمك تتصل بخادم الـ cache المركزي نفسه، ليتمكن Laravel من أن يحدّد بدقة ما إذا كان الـ job فريدًا.

<a name="keeping-jobs-unique-until-processing-begins"></a>
#### إبقاء الـ jobs فريدة حتى بدء المعالجة

افتراضيًا، يُرفع القفل عن الـ jobs الفريدة بعد اكتمال معالجة الـ job أو بعد فشله في جميع مرات إعادة المحاولة. ومع ذلك، قد تكون هناك حالات ترغب فيها في رفع القفل عن الـ job قُبيل معالجته مباشرةً. ولتحقيق ذلك، يجب أن ينفّذ الـ job لديك الـ contract `ShouldBeUniqueUntilProcessing` بدلًا من الـ contract `ShouldBeUnique`:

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
#### أقفال الـ jobs الفريدة

خلف الكواليس، عندما يُعمل dispatch لـ job ينفّذ `ShouldBeUnique`، يحاول Laravel الحصول على [قفل](/docs/{{version}}/cache#atomic-locks) بالمفتاح `uniqueId`. وإذا كان القفل محجوزًا بالفعل، فلن يُعمل dispatch للـ job. ويُحرَّر هذا القفل عندما تكتمل معالجة الـ job أو يفشل في جميع مرات إعادة المحاولة. وافتراضيًا، يستخدم Laravel الـ cache driver الافتراضي للحصول على هذا القفل. ومع ذلك، إذا أردتَ استخدام driver آخر للحصول على القفل، فيمكنك تعريف الدالة `uniqueVia` التي تُرجع الـ cache driver الذي ينبغي استخدامه:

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
> إذا كنت تحتاج فقط إلى الحدّ من معالجة الـ job في الوقت نفسه (concurrent)، فاستخدم الـ job middleware [WithoutOverlapping](/docs/{{version}}/queues#preventing-job-overlaps) بدلًا من ذلك.

<a name="debounced-jobs"></a>
### الـ jobs المؤجَّلة بالتجميع

قد ترغب أحيانًا في التأكد من أنه عند عمل dispatch للـ job نفسه مرات كثيرة خلال فترة قصيرة، لا يُنفَّذ فعليًا إلا آخر dispatch. يمكنك ذلك بإضافة سمة (attribute) PHP `DebounceFor` إلى الـ job لديك:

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

في المثال أعلاه، يؤدي عمل dispatch لـ `UpdateSearchIndex` مرارًا للمنتج نفسه خلال `30` ثانية إلى تجميع الـ job (debounce) بحيث لا يعمل إلا آخر dispatch.

وإذا أردتَ وضع حد أقصى لمدة تأجيل job يُعمل dispatch له كثيرًا، فيمكنك تمرير الوسيط `maxWait` إلى سمة PHP `DebounceFor`:

```php
#[DebounceFor(30, maxWait: 120)]
class UpdateSearchIndex implements ShouldQueue
{
    use Queueable;

    // ...
}
```

يمكنك تخصيص الـ cache store المستخدم لتتبّع التجميع بتعريف الدالة `debounceVia` في الـ job لديك:

```php
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

public function debounceVia(): Repository
{
    return Cache::driver('redis');
}
```

وإذا حلّ dispatch أحدث محل job مؤجَّل بالتجميع، فسيعمل Laravel dispatch للحدث (event) `Illuminate\Queue\Events\JobDebounced` ويزيل الـ job الذي حلّ محله من الـ queue.

> [!WARNING]
> لا يمكن الجمع بين الـ jobs المؤجَّلة بالتجميع والـ jobs الفريدة. يجب ألا ينفّذ الـ job الذي يستخدم سمة PHP `DebounceFor` الواجهة `ShouldBeUnique`.

> [!WARNING]
> إذا كان تطبيقك يعمل dispatch للـ jobs المؤجَّلة بالتجميع من عدة خوادم (server) ويب أو حاويات، فيجب أن تتأكد من أن جميع خوادمك تتصل بخادم الـ cache المركزي نفسه.

<a name="encrypted-jobs"></a>
### الـ jobs المشفّرة

يتيح لك Laravel ضمان خصوصية بيانات الـ job وسلامتها عبر [التشفير (encryption)](/docs/{{version}}/encryption). للبدء، أضف الواجهة `ShouldBeEncrypted` إلى صنف (class) الـ job. وبمجرد إضافة هذه الواجهة (interface) إلى الصنف، سيشفّر Laravel الـ job تلقائيًا قبل وضعه في الـ queue:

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
## الـ middleware الخاصة بالـ jobs

تتيح لك الـ middleware الخاصة بالـ jobs تغليف منطق مخصص حول تنفيذ الـ jobs الموضوعة في الـ queue، مما يقلل من الـ boilerplate داخل الـ jobs نفسها. فعلى سبيل المثال، تأمّل الدالة `handle` التالية التي تستفيد من ميزات rate limiting في Laravel عبر Redis للسماح بمعالجة job واحد فقط كل خمس ثوانٍ:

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

على الرغم من أن هذه الشيفرة صحيحة، فإن تنفيذ الدالة `handle` يصبح مزدحمًا لأنه مليء بمنطق rate limiting في Redis. وبالإضافة إلى ذلك، يجب تكرار منطق rate limiting هذا في أي jobs أخرى نريد تحديد معدلها. وبدلًا من تحديد المعدل داخل الدالة handle، يمكننا تعريف job middleware يتولى تحديد المعدل:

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

كما ترى، وعلى غرار [الـ route middleware](/docs/{{version}}/middleware)، تستقبل الـ job middleware الـ job الذي يجري معالجته وcallback يجب استدعاؤه لمتابعة معالجة الـ job.

يمكنك توليد صنف (class) جديد لـ job middleware باستخدام أمر Artisan `make:job-middleware`. وبعد إنشاء الـ job middleware، يمكن ربطه بـ job بإرجاعه من الدالة `middleware` الخاصة بالـ job. لا توجد هذه الدالة في الـ jobs التي يهيّئها أمر Artisan `make:job`، لذا ستحتاج إلى إضافتها يدويًا إلى صنف الـ job لديك:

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
> يمكن أيضًا إسناد الـ job middleware إلى [الـ listeners الخاصة بالأحداث (event) التي تعمل في الـ queue](/docs/{{version}}/events#queued-event-listeners) و[الـ mailables](/docs/{{version}}/mail#queueing-mail) و[الإشعارات](/docs/{{version}}/notifications#queueing-notifications).

<a name="rate-limiting"></a>
### الـ rate limiting

على الرغم من أننا عرضنا للتو كيفية كتابة job middleware خاص بك لتحديد معدل الـ jobs، فإن Laravel يتضمن في الواقع middleware لـ rate limiting يمكنك استخدامه لتحديد معدل الـ jobs. وعلى غرار [الـ rate limiters في الـ routes](/docs/{{version}}/routing#defining-rate-limiters)، تُعرَّف الـ rate limiters الخاصة بالـ jobs باستخدام الدالة `for` في الـ facade `RateLimiter`.

فعلى سبيل المثال، قد ترغب في السماح للمستخدمين بالنسخ الاحتياطي لبياناتهم مرة واحدة كل ساعة دون فرض هذا الحد على العملاء المميزين. ولتحقيق ذلك، يمكنك تعريف `RateLimiter` في الدالة `boot` ضمن `AppServiceProvider`:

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

في المثال أعلاه، عرّفنا حدًا للمعدل بالساعة، لكن يمكنك بسهولة تعريف حد للمعدل بالدقائق باستخدام الدالة `perMinute`. وبالإضافة إلى ذلك، يمكنك تمرير أي قيمة تريدها إلى الدالة `by` الخاصة بحد المعدل، لكن هذه القيمة تُستخدم غالبًا لتقسيم حدود المعدل بحسب العميل:

```php
return Limit::perMinute(50)->by($job->user->id);
```

بعد تعريف حد المعدل، يمكنك ربط الـ rate limiter بالـ job لديك باستخدام الـ middleware `Illuminate\Queue\Middleware\RateLimited`. وفي كل مرة يتجاوز فيها الـ job حد المعدل، سيعيد هذا الـ middleware الـ job إلى الـ queue (release) مع تأخير مناسب يستند إلى مدة حد المعدل:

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

إعادة job خاضع لـ rate limiting إلى الـ queue تزيد مع ذلك إجمالي عدد `attempts` (المحاولات) للـ job. وقد ترغب في ضبط سمتَي (attribute) PHP `Tries` و`MaxExceptions` في صنف (class) الـ job لديك وفقًا لذلك. أو يمكنك استخدام [الدالة retryUntil](#time-based-attempts) لتحديد المدة الزمنية التي لا ينبغي بعدها إعادة محاولة الـ job.

وباستخدام الدالة `releaseAfter`، يمكنك أيضًا تحديد عدد الثواني التي يجب أن تمر قبل محاولة تنفيذ الـ job المُعاد مرة أخرى:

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

وإذا كنت لا تريد إعادة محاولة الـ job عندما يُطبَّق عليه rate limiting، فيمكنك استخدام الدالة `dontRelease`:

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
#### الـ rate limiting باستخدام Redis

إذا كنت تستخدم Redis، فيمكنك استخدام الـ middleware `Illuminate\Queue\Middleware\RateLimitedWithRedis`، وهو مضبوط بدقة لـ Redis وأكثر كفاءة من الـ middleware الأساسي لـ rate limiting:

```php
use Illuminate\Queue\Middleware\RateLimitedWithRedis;

public function middleware(): array
{
    return [new RateLimitedWithRedis('backups')];
}
```

يمكن استخدام الدالة `connection` لتحديد اتصال Redis الذي يجب أن يستخدمه الـ middleware:

```php
return [(new RateLimitedWithRedis('backups'))->connection('limiter')];
```

<a name="preventing-job-overlaps"></a>
### منع تداخل الـ jobs

يتضمن Laravel الـ middleware `Illuminate\Queue\Middleware\WithoutOverlapping` الذي يتيح لك منع تداخل الـ jobs استنادًا إلى أي مفتاح تختاره. ويفيد ذلك عندما يعدّل job موضوع في الـ queue موردًا يجب ألا يعدّله إلا job واحد في كل مرة.

فعلى سبيل المثال، لنفترض أن لديك job موضوعًا في الـ queue يحدّث درجة الائتمان لدى المستخدم، وتريد منع تداخل jobs تحديث درجة الائتمان لمعرّف المستخدم نفسه. ولتحقيق ذلك، يمكنك إرجاع الـ middleware `WithoutOverlapping` من الدالة `middleware` في الـ job لديك:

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

إعادة job متداخل إلى الـ queue تزيد مع ذلك إجمالي عدد محاولات الـ job. وقد ترغب في ضبط سمتَي (attribute) PHP `Tries` و`MaxExceptions` في صنف (class) الـ job لديك وفقًا لذلك. فعلى سبيل المثال، إبقاء `Tries` على القيمة 1 كما هي افتراضيًا سيمنع إعادة محاولة أي job متداخل لاحقًا.

ستُعاد أي jobs متداخلة من النوع نفسه إلى الـ queue. ويمكنك أيضًا تحديد عدد الثواني التي يجب أن تمر قبل محاولة تنفيذ الـ job المُعاد مرة أخرى:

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

وإذا أردتَ حذف أي jobs متداخلة فورًا حتى لا تُعاد محاولتها، فيمكنك استخدام الدالة `dontRelease`:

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

يعتمد الـ middleware `WithoutOverlapping` على ميزة الـ atomic lock في Laravel. وقد يفشل الـ job أحيانًا بشكل غير متوقع أو ينقضي الـ timeout الخاص به بطريقة لا يُحرَّر معها القفل. لذلك يمكنك تحديد وقت انتهاء صلاحية القفل صراحةً باستخدام الدالة `expireAfter`. فعلى سبيل المثال، سيوجّه المثال التالي Laravel إلى تحرير قفل `WithoutOverlapping` بعد ثلاث دقائق من بدء معالجة الـ job:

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
> يتطلب الـ middleware `WithoutOverlapping` cache driver يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). حاليًا، تدعم الـ cache drivers `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الـ atomic locks.

<a name="sharing-lock-keys"></a>
#### مشاركة مفاتيح القفل بين أصناف الـ jobs

افتراضيًا، لا يمنع الـ middleware `WithoutOverlapping` إلا تداخل الـ jobs من الصنف (class) نفسه. لذلك، وعلى الرغم من أن صنفين مختلفين من الـ jobs قد يستخدمان مفتاح القفل نفسه، فلن يُمنع تداخلهما. ومع ذلك، يمكنك توجيه Laravel إلى تطبيق المفتاح عبر أصناف الـ jobs باستخدام الدالة `shared`:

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
### عمل throttle للاستثناءات

يتضمن Laravel الـ middleware `Illuminate\Queue\Middleware\ThrottlesExceptions` الذي يتيح لك عمل throttle للاستثناءات (exception). فبمجرد أن يرمي الـ job عددًا معيّنًا من الاستثناءات، تُؤجَّل جميع محاولات تنفيذه اللاحقة إلى أن تنقضي فترة زمنية محددة. وهذا الـ middleware مفيد بصورة خاصة للـ jobs التي تتعامل مع خدمات خارجية غير مستقرة.

فعلى سبيل المثال، لنفترض أن هناك job موضوعًا في الـ queue يتعامل مع API لجهة خارجية بدأ يرمي استثناءات. لعمل throttle للاستثناءات، يمكنك إرجاع الـ middleware `ThrottlesExceptions` من الدالة `middleware` في الـ job لديك. وعادةً ما يجب أن يُقرن هذا الـ middleware بـ job ينفّذ (implement) [محاولات قائمة على الوقت](#time-based-attempts):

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

الوسيط (argument) الأول الذي يقبل الـ constructor الخاص بالـ middleware هو عدد الاستثناءات التي يمكن للـ job أن يرميها قبل عمل throttle لها، أما الوسيط الثاني فهو عدد الثواني التي يجب أن تنقضي قبل محاولة تنفيذ الـ job مرة أخرى بعد عمل throttle له. وفي مثال الشيفرة أعلاه، إذا رمى الـ job 10 استثناءات متتالية، فسننتظر 5 دقائق قبل محاولة تنفيذ الـ job مرة أخرى، وذلك ضمن الحد الزمني البالغ 30 دقيقة.

عندما يرمي job استثناءً قبل بلوغ حد الاستثناءات، تُعاد محاولة تنفيذه عادةً فورًا. ومع ذلك، يمكنك تحديد عدد دقائق تأجيل هذا الـ job باستدعاء الدالة `backoff` عند ربط الـ middleware بالـ job:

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

وتقبل الدالة `backoff` أيضًا closure يستقبل الاستثناء المرمي، مما يتيح تحديد مدة التأجيل ديناميكيًا:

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

داخليًا، يستخدم هذا الـ middleware نظام الـ cache في Laravel لتنفيذ rate limiting، ويُستخدم اسم صنف (class) الـ job بوصفه «مفتاح» الـ cache. ويمكنك تجاوز (override) هذا المفتاح باستدعاء الدالة `by` عند ربط الـ middleware بالـ job لديك. وقد يفيد ذلك إذا كانت لديك عدة jobs تتعامل مع الخدمة الخارجية نفسها وتريد أن تتشارك «سلّة» throttle واحدة، لضمان احترامها حدًا مشتركًا واحدًا:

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

افتراضيًا، سيعمل هذا الـ middleware throttle لكل استثناء. ويمكنك تعديل هذا السلوك باستدعاء الدالة `when` عند ربط الـ middleware بالـ job لديك. وحينئذٍ لن يُعمل throttle للاستثناء إلا إذا أرجع الـ closure الممرَّر إلى الدالة `when` القيمة `true`:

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

وعلى خلاف الدالة `when` التي تعيد الـ job إلى الـ queue أو ترمي استثناءً، تتيح لك الدالة `deleteWhen` حذف الـ job بالكامل عند حدوث استثناء معيّن:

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

وإذا أردتَ إبلاغ معالج الاستثناءات في تطبيقك بالاستثناءات التي عُمل لها throttle، فيمكنك ذلك باستدعاء الدالة `report` عند ربط الـ middleware بالـ job لديك. ويمكنك اختياريًا تمرير closure إلى الدالة `report`، وحينئذٍ لن يُبلَّغ عن الاستثناء إلا إذا أرجع الـ closure المعطى القيمة `true`:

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
#### عمل throttle للاستثناءات باستخدام Redis

إذا كنت تستخدم Redis، فيمكنك استخدام الـ middleware `Illuminate\Queue\Middleware\ThrottlesExceptionsWithRedis`، وهو مضبوط بدقة لـ Redis وأكثر كفاءة من الـ middleware الأساسي لعمل throttle للاستثناءات (exception):

```php
use Illuminate\Queue\Middleware\ThrottlesExceptionsWithRedis;

public function middleware(): array
{
    return [new ThrottlesExceptionsWithRedis(10, 10 * 60)];
}
```

يمكن استخدام الدالة `connection` لتحديد اتصال Redis الذي يجب أن يستخدمه الـ middleware:

```php
return [(new ThrottlesExceptionsWithRedis(10, 10 * 60))->connection('limiter')];
```

<a name="releasing-jobs"></a>
### إعادة الـ jobs إلى الـ queue

يتيح لك الـ middleware `Release` إعادة job إلى الـ queue دون تنفيذه. تعيد الدالة `Release::when` الـ job إذا كانت نتيجة الشرط المعطى `true`، بينما تعيده الدالة `Release::unless` إذا كانت نتيجة الشرط `false`:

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

إعادة الـ job إلى الـ queue تزيد مع ذلك إجمالي عدد محاولاته. وقد ترغب في ضبط سمتَي (attribute) PHP `Tries` و`MaxExceptions` في صنف (class) الـ job لديك وفقًا لذلك.

ويمكنك أيضًا تمرير `Closure` إلى الدالتين `when` و`unless` لإجراء تقييم شرطي أكثر تعقيدًا:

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
### تخطي الـ jobs

يتيح لك الـ middleware `Skip` تحديد أن job ما يجب تخطيه / حذفه دون الحاجة إلى تعديل منطق الـ job. تحذف الدالة `Skip::when` الـ job إذا كانت نتيجة الشرط المعطى `true`، بينما تحذفه الدالة `Skip::unless` إذا كانت نتيجة الشرط `false`:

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

ويمكنك أيضًا تمرير `Closure` إلى الدالتين `when` و`unless` لإجراء تقييم شرطي أكثر تعقيدًا:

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
## عمل dispatch للـ jobs

بعد كتابة صنف (class) الـ job لديك، يمكنك عمل dispatch له باستخدام الدالة `dispatch` في الـ job نفسه. والوسائط (argument) التي تمرّرها إلى الدالة `dispatch` تُعطى للـ constructor الخاص بالـ job:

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

وإذا أردتَ عمل dispatch لـ job بصورة مشروطة، فيمكنك استخدام الدالتين `dispatchIf` و`dispatchUnless`:

```php
ProcessPodcast::dispatchIf($accountActive, $podcast);

ProcessPodcast::dispatchUnless($accountSuspended, $podcast);
```

في تطبيقات Laravel الجديدة، يُعرَّف الاتصال `database` بوصفه الـ queue الافتراضي. ويمكنك تحديد اتصال افتراضي مختلف بالـ queue بتغيير متغير البيئة (environment variable) `QUEUE_CONNECTION` في ملف `.env` الخاص بتطبيقك.

<a name="delayed-dispatching"></a>
### الـ dispatch المؤجَّل

إذا أردتَ تحديد أن الـ job يجب ألا يكون متاحًا فورًا ليعالجه الـ queue worker، فيمكنك استخدام الدالة `delay` عند عمل dispatch للـ job. فعلى سبيل المثال، لنحدّد أن الـ job يجب ألا يكون متاحًا للمعالجة إلا بعد 10 دقائق من عمل dispatch له:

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

وفي بعض الحالات، قد تكون للـ jobs مدة تأجيل افتراضية مضبوطة. وإذا احتجت إلى تجاوز هذا التأجيل وعمل dispatch لـ job لمعالجته فورًا، فيمكنك استخدام الدالة `withoutDelay`:

```php
ProcessPodcast::dispatch($podcast)->withoutDelay();
```

> [!WARNING]
> الحد الأقصى لمدة التأجيل في خدمة Amazon SQS للـ queues هو 15 دقيقة.

<a name="synchronous-dispatching"></a>
### الـ dispatch المتزامن

إذا أردتَ عمل dispatch لـ job وتنفيذه فورًا، أي بصورة متزامنة (synchronous)، فيمكنك استخدام الدالة `dispatchSync`. عند استخدام هذه الدالة، لن يوضع الـ job في الـ queue، بل سيُنفَّذ فورًا ضمن العملية الحالية:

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
#### الـ dispatch المتزامن المؤجَّل

باستخدام الـ dispatch المتزامن (synchronous) المؤجَّل، يمكنك عمل dispatch لـ job ليُعالَج ضمن العملية الحالية، لكن بعد إرسال استجابة (response) HTTP إلى المستخدم. يتيح لك ذلك معالجة الـ jobs «الموضوعة في الـ queue» بصورة متزامنة دون إبطاء تجربة المستخدم مع تطبيقك. ولتأجيل تنفيذ job متزامن، اعمل dispatch للـ job إلى الاتصال `deferred`:

```php
RecordDelivery::dispatch($order)->onConnection('deferred');
```

ويُستخدم الاتصال `deferred` أيضًا بوصفه [queue الـ failover](#queue-failover) الافتراضي.

وبالمثل، يعالج الاتصال `background` الـ jobs بعد إرسال استجابة HTTP إلى المستخدم، لكن الـ job يُعالَج في عملية PHP منفصلة تُنشأ لهذا الغرض، مما يتيح لـ worker الخاص بـ PHP-FPM / التطبيق أن يكون متاحًا للتعامل مع طلب (request) HTTP وارد آخر:

```php
RecordDelivery::dispatch($order)->onConnection('background');
```

<a name="bulk-dispatching"></a>
### الـ dispatch بالجملة

إذا كنت تحتاج إلى عمل dispatch لعدة jobs مستقلة دفعة واحدة ولا تحتاج إلى تتبّع [الـ batches](#job-batching) أو الـ callbacks الخاصة بها، فيمكنك استخدام الدالة `bulk` في الـ facade `Bus`. سيجمّع Laravel الـ jobs بحسب اتصال الـ queue المضبوط لها واسم الـ queue، ثم يضع كل مجموعة في الـ queue المناسبة دفعة واحدة:

```php
use App\Jobs\ProcessUser;
use Illuminate\Support\Facades\Bus;

Bus::bulk(
    $users->map(fn ($user) => new ProcessUser($user))
);
```

<a name="preparing-jobs-before-dispatch"></a>
### تحضير الـ jobs قبل الـ dispatch

إذا كان الـ job يحتاج إلى تحضير حالته (state) أو فحصها قبل وضعه في الـ queue، فيمكن للـ job تنفيذ الواجهة `Illuminate\Contracts\Queue\PreparesForDispatch`. وسيستدعي Laravel الدالة `prepareForDispatch` في الـ job قبل عمل dispatch له. وإذا أعادت هذه الدالة القيمة `false`، فلن يُعمل dispatch للـ job:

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
### الـ jobs والـ database transactions

على الرغم من أنه لا بأس تمامًا بعمل dispatch للـ jobs داخل الـ database transactions، فيجب أن تحرص بشكل خاص على التأكد من أن الـ job سيُنفَّذ فعلًا بنجاح. فعند عمل dispatch لـ job داخل transaction، من الممكن أن يعالجه أحد الـ workers قبل اعتماد (commit) الـ transaction الأم. وعندما يحدث ذلك، فقد لا تنعكس بعدُ في قاعدة البيانات أي تحديثات أجريتها على الـ models أو سجلات قاعدة البيانات أثناء الـ transaction. وبالإضافة إلى ذلك، قد لا تكون أي models أو سجلات قاعدة بيانات أُنشئت داخل الـ transaction موجودة في قاعدة البيانات.

لحسن الحظ، يوفّر Laravel عدة طرق لتجنّب هذه المشكلة. أولًا، يمكنك ضبط خيار الاتصال `after_commit` في مصفوفة (array) إعدادات اتصال الـ queue:

```php
'redis' => [
    'driver' => 'redis',
    // ...
    'after_commit' => true,
],
```

عندما تكون قيمة الخيار `after_commit` هي `true`، يمكنك عمل dispatch للـ jobs داخل الـ database transactions، لكن Laravel سينتظر إلى أن تُعتمد الـ database transactions الأم المفتوحة قبل أن يعمل dispatch للـ job فعليًا. وبالطبع، إذا لم تكن هناك database transactions مفتوحة حاليًا، فسيُعمل dispatch للـ job فورًا.

وإذا جرى التراجع (rollback) عن transaction بسبب استثناء (exception) حدث أثناءه، فستُهمَل الـ jobs التي جرى عمل dispatch لها خلال ذلك الـ transaction.

> [!NOTE]
> سيؤدي ضبط خيار الإعدادات `after_commit` على `true` أيضًا إلى عمل dispatch لأي listeners خاصة بالأحداث (event) وmailables وإشعارات وأحداث broadcast موضوعة في الـ queue بعد اعتماد جميع الـ database transactions المفتوحة.

<a name="specifying-commit-dispatch-behavior-inline"></a>
#### تحديد سلوك الـ dispatch بعد الـ commit ضمن الاستدعاء نفسه

إذا لم تضبط خيار إعدادات اتصال الـ queue `after_commit` على `true`، فلا يزال بإمكانك الإشارة إلى أنه يجب عمل dispatch لـ job معيّن بعد اعتماد جميع الـ database transactions المفتوحة. ولتحقيق ذلك، يمكنك إلحاق الدالة `afterCommit` بعملية الـ dispatch:

```php
use App\Jobs\ProcessPodcast;

ProcessPodcast::dispatch($podcast)->afterCommit();
```

وبالمثل، إذا كان خيار الإعدادات `after_commit` مضبوطًا على `true`، فيمكنك الإشارة إلى أنه يجب عمل dispatch لـ job معيّن فورًا دون انتظار اعتماد أي database transactions مفتوحة:

```php
ProcessPodcast::dispatch($podcast)->beforeCommit();
```

<a name="job-chaining"></a>
### ربط الـ jobs في chains

يتيح لك ربط الـ jobs في chains تحديد قائمة من الـ jobs الموضوعة في الـ queue يجب تشغيلها بالتتابع بعد نجاح تنفيذ الـ job الأساسي. وإذا فشل job واحد في التسلسل، فلن تُشغَّل بقية الـ jobs. ولتنفيذ chain من الـ jobs الموضوعة في الـ queue، يمكنك استخدام الدالة `chain` التي يوفرها الـ facade `Bus`. وناقل الأوامر (command bus) في Laravel component منخفض المستوى يُبنى عليه عمل dispatch للـ jobs الموضوعة في الـ queue:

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

وبالإضافة إلى ربط نسخ (instance) من أصناف (class) الـ jobs، يمكنك أيضًا ربط closures:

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
> حذف الـ jobs باستخدام الدالة `$this->delete()` داخل الـ job لا يمنع معالجة الـ jobs المرتبطة في الـ chain. لا يتوقف تنفيذ الـ chain إلا إذا فشل job في الـ chain.

<a name="chain-connection-queue"></a>
#### اتصال الـ chain والـ queue الخاص به

إذا أردتَ تحديد الاتصال والـ queue اللذين يجب استخدامهما للـ jobs المرتبطة في الـ chain، فيمكنك استخدام الدالتين `onConnection` و`onQueue`. تحدد هاتان الدالتان اتصال الـ queue واسم الـ queue اللذين يجب استخدامهما ما لم يُسنَد إلى الـ job الموضوع في الـ queue صراحةً اتصال أو queue مختلف:

```php
Bus::chain([
    new ProcessPodcast,
    new OptimizePodcast,
    new ReleasePodcast,
])->onConnection('redis')->onQueue('podcasts')->dispatch();
```

<a name="adding-jobs-to-the-chain"></a>
#### إضافة jobs إلى الـ chain

قد تحتاج أحيانًا إلى إضافة job في بداية chain قائم من الـ jobs أو في نهايته من داخل job آخر في ذلك الـ chain. يمكنك ذلك باستخدام الدالتين `prependToChain` و`appendToChain`:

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
#### فشل الـ chain

عند ربط الـ jobs في chain، يمكنك استخدام الدالة `catch` لتحديد closure يجب استدعاؤه إذا فشل job داخل الـ chain. وسيستقبل الـ callback المعطى نسخة `Throwable` التي تسببت في فشل الـ job:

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
> لأن الـ callbacks الخاصة بالـ chain يُعمل لها serialize وتُنفَّذ لاحقًا بواسطة الـ queue في Laravel، فيجب ألا تستخدم المتغير `$this` داخلها.

<a name="customizing-the-queue-and-connection"></a>
### تخصيص الـ queue والاتصال

<a name="dispatching-to-a-particular-queue"></a>
#### الـ dispatch إلى queue معيّن

بوضع الـ jobs في queues مختلفة، يمكنك «تصنيف» الـ jobs الموضوعة في الـ queue، بل وترتيب أولوياتها من خلال عدد الـ workers التي تخصصها لكل queue. وتذكّر أن هذا لا يضع الـ jobs في «اتصالات» مختلفة بالـ queues كما هي معرَّفة في ملف إعدادات الـ queue، بل في queues محددة ضمن اتصال واحد فقط. ولتحديد الـ queue، استخدم الدالة `onQueue` عند عمل dispatch للـ job:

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

أو يمكنك تحديد الـ queue الخاص بالـ job باستدعاء الدالة `onQueue` داخل الـ constructor الخاص بالـ job:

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
#### الـ dispatch إلى اتصال معيّن

إذا كان تطبيقك يتعامل مع عدة اتصالات بالـ queues، فيمكنك تحديد الاتصال الذي يوضع فيه الـ job باستخدام الدالة `onConnection`:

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

ويمكنك استدعاء الدالتين `onConnection` و`onQueue` بالتسلسل معًا لتحديد الاتصال والـ queue للـ job:

```php
ProcessPodcast::dispatch($podcast)
    ->onConnection('sqs')
    ->onQueue('processing');
```

أو يمكنك تحديد اتصال الـ job باستدعاء الدالة `onConnection` داخل الـ constructor الخاص بالـ job:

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
#### الـ routing للـ queues

يمكنك استخدام الدالة `route` في الـ facade `Queue` لتعريف اتصال وqueue افتراضيين لأصناف (class) jobs محددة. ويفيد ذلك عندما تريد التأكد من أن jobs معيّنة تستخدم دائمًا queues محددة دون الحاجة إلى تحديد الاتصال أو الـ queue في الـ job نفسه.

وبالإضافة إلى توجيه أصناف jobs محددة، يمكنك أيضًا تمرير واجهة (interface) أو trait أو صنف أب (parent) إلى الدالة `route`. وعند ذلك، سيستخدم أي job ينفّذ (implement) الواجهة أو يستخدم الـ trait أو يوسّع الصنف الأب الاتصال والـ queue المضبوطين تلقائيًا.

وعادةً ما يجب أن تستدعي الدالة `route` من الدالة `boot` في أحد الـ service providers:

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

وعند تحديد اتصال دون queue، سيُرسَل الـ job إلى الـ queue الافتراضي:

```php
Queue::route(ProcessPodcast::class, connection: 'redis');
```

ويمكنك أيضًا توجيه عدة أصناف jobs دفعة واحدة بتمرير مصفوفة (array) إلى الدالة `route`:

```php
Queue::route([
    ProcessPodcast::class => ['redis', 'podcasts'], // Connection and queue
    ProcessVideo::class => 'videos', // Queue only (uses default connection)
]);
```

> [!NOTE]
> لا يزال بإمكان كل job على حدة أن يتجاوز الـ routing للـ queues.

يمكنك استخدام الدالة `forward` لتحويل الـ jobs من queue إلى queue آخر و/أو اتصال آخر. ويفيد ذلك عندما تحتاج إلى تغيير البنية التحتية للـ queues دون تعديل كل job أو كل موضع dispatch على حدة:

```php
Queue::forward('reports', 'reports.fifo', 'sqs');
Queue::forward('payments', connection: 'sqs');
Queue::forward('updates', 'notifications');
```

ويمكنك أيضًا تحويل عدة queues دفعة واحدة بتمرير مصفوفة:

```php
Queue::forward([
    'reports' => 'reports.fifo',
    'emails' => 'emails.fifo',
], connection: 'sqs');
```

وللاتصال الصريح المضبوط في الـ job الأسبقية على الاتصال المحوَّل إليه.

<a name="max-job-attempts-and-timeout"></a>
### تحديد الحد الأقصى لمحاولات الـ job وقيم الـ timeout

<a name="max-attempts"></a>
#### الحد الأقصى للمحاولات

محاولات الـ job مفهوم أساسي في نظام الـ queues في Laravel، ويعتمد عليها كثير من الميزات المتقدمة. وعلى الرغم من أنها قد تبدو مربكة في البداية، فمن المهم أن تفهم كيف تعمل قبل تعديل الإعدادات الافتراضية.

عند عمل dispatch لـ job، يوضع في الـ queue. ثم يلتقطه الـ worker ويحاول تنفيذه. وهذه هي محاولة الـ job.

ومع ذلك، فإن المحاولة لا تعني بالضرورة أن الدالة `handle` في الـ job قد نُفِّذت. إذ يمكن أيضًا «استهلاك» المحاولات بعدة طرق:

<div class="content-list" markdown="1">

- يواجه الـ job استثناءً (exception) غير معالَج أثناء التنفيذ.
- يُعاد الـ job إلى الـ queue يدويًا باستخدام `$this->release()`.
- يفشل middleware مثل `WithoutOverlapping` أو `RateLimited` في الحصول على قفل ويعيد الـ job إلى الـ queue.
- انقضى الـ timeout الخاص بالـ job.
- تعمل الدالة `handle` في الـ job وتكتمل دون أن ترمي استثناءً.

</div>

من المرجح أنك لا تريد الاستمرار في محاولة تنفيذ job إلى ما لا نهاية. لذلك يوفّر Laravel طرقًا متعددة لتحديد عدد مرات محاولة تنفيذ الـ job أو المدة التي يمكن خلالها محاولة تنفيذه.

> [!NOTE]
> افتراضيًا، لن يحاول Laravel تنفيذ الـ job إلا مرة واحدة. وإذا كان الـ job لديك يستخدم middleware مثل `WithoutOverlapping` أو `RateLimited`، أو إذا كنت تعيد الـ jobs يدويًا، فمن المرجح أنك ستحتاج إلى زيادة عدد المحاولات المسموح بها عبر الخيار `tries`.

من الطرق لتحديد الحد الأقصى لعدد مرات محاولة تنفيذ الـ job استخدام الخيار `--tries` في سطر أوامر Artisan. وسيسري هذا على جميع الـ jobs التي يعالجها الـ worker ما لم يحدّد الـ job الذي يجري معالجته عدد مرات محاولة تنفيذه:

```shell
php artisan queue:work --tries=3
```

إذا تجاوز الـ job الحد الأقصى لعدد محاولاته، فسيُعدّ الـ job «فاشلًا». ولمزيد من المعلومات حول التعامل مع الـ failed jobs، راجع [توثيق الـ failed jobs](#dealing-with-failed-jobs). وإذا مُرِّر `--tries=0` إلى الأمر `queue:work`، فستُعاد محاولة الـ job إلى ما لا نهاية.

ويمكنك اتباع أسلوب أكثر دقة بتحديد الحد الأقصى لعدد مرات محاولة تنفيذ الـ job في صنف (class) الـ job نفسه باستخدام سمة (attribute) PHP `Tries`. وإذا حُدِّد الحد الأقصى للمحاولات في الـ job، فستكون له الأسبقية على قيمة `--tries` الممرَّرة في سطر الأوامر:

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

وإذا كنت تحتاج إلى تحكم ديناميكي في الحد الأقصى لمحاولات job معيّن، فيمكنك تعريف الدالة `tries` في الـ job:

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

بدلًا من تحديد عدد مرات محاولة تنفيذ الـ job قبل أن يفشل، يمكنك تحديد وقت لا يُعاد بعده محاولة الـ job. وهذا يتيح محاولة تنفيذ الـ job أي عدد من المرات ضمن إطار زمني معيّن. ولتحديد الوقت الذي لا ينبغي بعده إعادة محاولة الـ job، أضف الدالة `retryUntil` إلى صنف (class) الـ job لديك. ويجب أن تُرجع هذه الدالة نسخة (instance) من `DateTime`:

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

وإذا عُرِّف كل من `retryUntil` و`tries`، فإن Laravel يعطي الأسبقية للدالة `retryUntil`.

أو يمكنك تعريف نافذة إعادة محاولة نسبية باستخدام سمة (attribute) PHP `RetryFor` في صنف الـ job لديك:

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

يحدد الوسيط (argument) الأول المدة بالثواني، أو يمكنك تمرير الوسيطين المسمَّيين `minutes` و`hours`:

```php
#[RetryFor(90)]
#[RetryFor(minutes: 10)]
#[RetryFor(hours: 4)]
#[RetryFor(hours: 1, minutes: 30)]
```

وإذا عُرِّفت الدالة `retryUntil` أو الخاصية `retryUntil` في صنف الـ job، فستكون لها الأسبقية على سمة PHP `RetryFor`.

> [!NOTE]
> يمكنك أيضًا تعريف سمة PHP `Tries` أو `RetryFor` أو الدالة `retryUntil` في [الـ listeners الخاصة بالأحداث (event) التي تعمل في الـ queue](/docs/{{version}}/events#queued-event-listeners) و[الإشعارات الموضوعة في الـ queue](/docs/{{version}}/notifications#queueing-notifications).

<a name="max-exceptions"></a>
#### الحد الأقصى للاستثناءات

قد ترغب أحيانًا في تحديد أنه يمكن محاولة تنفيذ الـ job مرات كثيرة، لكنه يجب أن يفشل إذا كانت إعادات المحاولة ناتجة عن عدد معيّن من الاستثناءات (exception) غير المعالَجة (بخلاف إعادته مباشرةً بالدالة `release`). ولتحقيق ذلك، يمكنك استخدام سمتَي (attribute) PHP `Tries` و`MaxExceptions` في صنف (class) الـ job لديك:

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

في هذا المثال، يُعاد الـ job إلى الـ queue لمدة عشر ثوانٍ إذا لم يتمكن التطبيق من الحصول على قفل Redis، وستستمر إعادة محاولته حتى 25 مرة. لكن الـ job سيفشل إذا رمى ثلاثة استثناءات غير معالَجة.

افتراضيًا، لا تُحتسب المحاولة التي تنتهي لأن عملية الـ worker تعطلت أو أُنهيت قسرًا، كما يحدث عند نفاد الذاكرة، ضمن الحد الأقصى لعدد استثناءات الـ job. وإذا أردتَ أن تُحتسب هذه المحاولات استثناءً، فيمكنك إضافة سمة PHP `CountCrashesAsExceptions` إلى صنف الـ job لديك:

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

عند وجود هذه السمة، يخزّن الـ worker علامة في الـ cache الخاص بتطبيقك أثناء معالجة الـ job. وإذا كانت العلامة لا تزال موجودة عند محاولة تنفيذ الـ job في المرة التالية، فستُحتسب المحاولة السابقة استثناءً.

<a name="stopping-retries-by-exception"></a>
#### إيقاف إعادة المحاولة بحسب الاستثناء

قد يدل استثناء (exception) أحيانًا على أن الـ job الموضوع في الـ queue يجب أن يفشل فورًا بدلًا من إعادته لمحاولة أخرى. ويمكنك ضبط أنواع الاستثناءات التي يجب أن توقف إعادة محاولة الـ jobs باستخدام دالة الاستثناءات `dontRetry` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use App\Exceptions\InvalidPodcastSourceException;
use Illuminate\Foundation\Configuration\Exceptions;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontRetry([
        InvalidPodcastSourceException::class,
    ]);
})
```

وإذا كنت تحتاج إلى مزيد من التحكم في وقت إيقاف إعادة المحاولة، فيمكنك تمرير closure إلى الدالة `dontRetryWhen`. وعندما يُرجع الـ closure القيمة `true`، سيُعلَّم الـ job بأنه فاشل ولن تُعاد محاولته:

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
#### الـ timeout

غالبًا ما تعرف تقريبًا المدة التي تتوقع أن تستغرقها الـ jobs الموضوعة في الـ queue لديك. ولهذا السبب، يتيح لك Laravel تحديد قيمة الـ timeout. وافتراضيًا، قيمة الـ timeout هي 60 ثانية. وإذا استمرت معالجة job لمدة تزيد على عدد الثواني المحدد في قيمة الـ timeout، فسيخرج الـ worker الذي يعالج الـ job بخطأ. وعادةً ما يُعاد تشغيل الـ worker تلقائيًا بواسطة [مدير عمليات](#supervisor-configuration) مضبوط على خادمك (server).

ويمكن تحديد الحد الأقصى لعدد الثواني التي يمكن أن تعمل فيها الـ jobs باستخدام الخيار `--timeout` في سطر أوامر Artisan:

```shell
php artisan queue:work --timeout=30
```

وإذا تجاوز الـ job الحد الأقصى لمحاولاته بسبب انقضاء الـ timeout الخاص به باستمرار، فسيُعلَّم بأنه فاشل.

ويمكنك أيضًا تحديد الحد الأقصى لعدد الثواني المسموح بها لتشغيل job باستخدام سمة (attribute) PHP `Timeout` في صنف (class) الـ job. وإذا حُدِّد الـ timeout في الـ job، فستكون له الأسبقية على أي timeout محدد في سطر الأوامر:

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

وقد لا تحترم أحيانًا العمليات التي تبقى محجوبة بانتظار الإدخال والإخراج (IO)، مثل المقابس (sockets) أو اتصالات HTTP الصادرة، الـ timeout الذي حددتَه. لذلك، عند استخدام هذه الميزات، يجب أن تحاول دائمًا تحديد timeout باستخدام الـ APIs الخاصة بها أيضًا. فعلى سبيل المثال، عند استخدام [Guzzle](https://docs.guzzlephp.org)، يجب أن تحدّد دائمًا قيمة timeout للاتصال وأخرى للطلب (request).

> [!WARNING]
> يجب تثبيت امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php) لتتمكن من تحديد قيم الـ timeout للـ jobs. وبالإضافة إلى ذلك، يجب أن تكون قيمة «الـ timeout» للـ job دائمًا أقل من قيمة [«إعادة المحاولة بعد»](#job-expiration) الخاصة به. وإلا فقد تُعاد محاولة الـ job قبل أن ينتهي من التنفيذ فعليًا أو ينقضي الـ timeout الخاص به. ولا يكون للخيار `--timeout` أي تأثير عند استدعاء الأمر `queue:work` مع الخيار `--once`.

<a name="failing-on-timeout"></a>
#### الفشل عند انقضاء الـ timeout

إذا أردتَ الإشارة إلى أن الـ job يجب أن يُعلَّم بأنه [فاشل](#dealing-with-failed-jobs) عند انقضاء الـ timeout، فيمكنك استخدام سمة (attribute) PHP `FailOnTimeout` في صنف (class) الـ job:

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
> افتراضيًا، عندما ينقضي timeout الـ job، فإنه يستهلك محاولة واحدة ويُعاد إلى الـ queue (إذا كانت إعادة المحاولة مسموحًا بها). لكن إذا ضبطتَ الـ job ليفشل عند انقضاء الـ timeout، فلن تُعاد محاولته بغض النظر عن القيمة المحددة لعدد المحاولات.

<a name="sqs-fifo-and-fair-queues"></a>
### الـ queues من نوع FIFO في SQS والـ queues العادلة

يدعم Laravel الـ queues من نوع [Amazon SQS FIFO (الداخل أولًا يخرج أولًا)](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fifo-queues.html) و[الـ queues العادلة](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html) (fair queues). تتيح لك الـ queues من نوع FIFO معالجة الـ jobs بالترتيب الدقيق الذي أُرسلت به، مع ضمان المعالجة مرة واحدة تمامًا عبر إزالة تكرار الرسائل (deduplication).

تتطلب الـ queues من نوع FIFO معرّف مجموعة رسائل (message group ID) لتحديد الـ jobs التي يمكن معالجتها بالتوازي (parallel). تُعالَج الـ jobs التي لها معرّف المجموعة نفسه بالتتابع، بينما يمكن معالجة الرسائل ذات معرّفات المجموعات المختلفة في الوقت نفسه (concurrent).

يوفّر Laravel الدالة السلسة (fluent) `onGroup` لتحديد معرّف مجموعة الرسائل عند عمل dispatch للـ jobs:

```php
ProcessOrder::dispatch($order)
    ->onGroup("customer-{$order->customer_id}");
```

وإذا عملتَ dispatch لـ job إلى queue من نوع FIFO في SQS دون تحديد مجموعة رسائل، فسيستخدم Laravel اسم الـ queue بوصفه معرّف مجموعة الرسائل.

تدعم الـ queues من نوع FIFO في SQS إزالة تكرار الرسائل لضمان المعالجة مرة واحدة تمامًا. نفّذ (implement) الدالة `deduplicationId` في صنف (class) الـ job لديك لتوفير معرّف مخصص لإزالة التكرار:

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
#### الـ queues العادلة

إذا كنت تستخدم queue قياسيًا في SQS، فإن تحديد مجموعة رسائل يفعّل التوزيع العادل. وبعبارة أخرى، بمجرد إسناد المجموعات، ستستخدمها SQS للحفاظ على توزيع عادل بين المستأجرين (tenants) / أحمال العمل. ولا حاجة إلى أي إعدادات إضافية في Laravel.

وبدلًا من استدعاء `onGroup` وقت الـ dispatch، يمكنك أيضًا تعريف الدالة `messageGroup` مباشرةً في الـ job:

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
#### الـ listeners والبريد والإشعارات مع الـ queues من نوع FIFO

عند استخدام الـ queues من نوع FIFO، ستحتاج أيضًا إلى تعريف مجموعات الرسائل في الـ listeners والبريد والإشعارات. أو يمكنك عمل dispatch لنسخ (instance) من هذه الكائنات (object) بوضعها في queue ليس من نوع FIFO.

ولتعريف مجموعة الرسائل للـ [listener الذي يعمل في الـ queue](/docs/{{version}}/events#queued-event-listeners)، عرّف الدالة `messageGroup` في الـ listener. ويمكنك أيضًا تعريف الدالة `deduplicator` اختياريًا، وهي تستقبل الحدث (event) ويجب أن تُرجع closure يولّد معرّف إزالة التكرار:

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

وعند إرسال [رسالة بريد](/docs/{{version}}/mail) ستوضع في queue من نوع FIFO، يجب أن تستدعي الدالة `onGroup` والدالة `withDeduplicator` اختياريًا عند إرسال الرسالة:

```php
use App\Mail\InvoicePaid;
use Illuminate\Support\Facades\Mail;

$invoicePaid = (new InvoicePaid($invoice))
    ->onGroup('invoices')
    ->withDeduplicator(fn () => 'invoices-'.$invoice->id);

Mail::to($request->user())->send($invoicePaid);
```

وعند إرسال [إشعار](/docs/{{version}}/notifications) سيوضع في queue من نوع FIFO، يجب أن تستدعي الدالة `onGroup` والدالة `withDeduplicator` اختياريًا عند إرسال الإشعار:

```php
use App\Notifications\InvoicePaid;

$invoicePaid = (new InvoicePaid($invoice))
    ->onGroup('invoices')
    ->withDeduplicator(fn () => 'invoices-'.$invoice->id);

$user->notify($invoicePaid);
```

<a name="queue-failover"></a>
### الـ failover في الـ queue

يوفّر الـ queue driver `failover` وظيفة الـ failover التلقائي عند وضع الـ jobs في الـ queue. فإذا فشل اتصال الـ queue الأساسي في إعدادات `failover` لأي سبب، فسيحاول Laravel تلقائيًا وضع الـ job في الاتصال التالي المضبوط في القائمة. ويفيد ذلك بصورة خاصة في ضمان التوافر العالي في بيئات الإنتاج التي تكون فيها موثوقية الـ queue أمرًا حاسمًا.

لضبط اتصال queue بالـ failover، حدّد الـ driver `failover` ووفّر مصفوفة (array) بأسماء الاتصالات التي يجب تجريبها بالترتيب. وافتراضيًا، يتضمن Laravel مثالًا لإعدادات الـ failover في ملف الإعدادات `config/queue.php` الخاص بتطبيقك:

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

بعد ضبط اتصال يستخدم الـ driver `failover`، ستحتاج إلى تعيين اتصال الـ failover بوصفه اتصال الـ queue الافتراضي في ملف `.env` الخاص بتطبيقك للاستفادة من وظيفة الـ failover:

```ini
QUEUE_CONNECTION=failover
```

بعد ذلك، شغّل worker واحدًا على الأقل لكل اتصال في قائمة اتصالات الـ failover:

```shell
php artisan queue:work redis
php artisan queue:work database
```

> [!NOTE]
> لا تحتاج إلى تشغيل worker للاتصالات التي تستخدم الـ queue drivers `sync` أو `background` أو `deferred`، لأن هذه الـ drivers تعالج الـ jobs داخل عملية PHP الحالية.

وعندما تفشل عملية على اتصال بالـ queue ويُفعَّل الـ failover، سيعمل Laravel dispatch للحدث (event) `Illuminate\Queue\Events\QueueFailedOver`، مما يتيح لك الإبلاغ عن فشل اتصال الـ queue أو تسجيله.

> [!NOTE]
> إذا كنت تستخدم Laravel Horizon، فتذكّر أن Horizon يدير الـ queues في Redis فقط. وإذا كانت قائمة الـ failover لديك تتضمن `database`، فيجب أن تشغّل عملية `php artisan queue:work database` عادية إلى جانب Horizon.

<a name="error-handling"></a>
### معالجة الأخطاء

إذا رُمي استثناء (exception) أثناء معالجة الـ job، فسيُعاد الـ job تلقائيًا إلى الـ queue لتُعاد محاولة تنفيذه. وستستمر إعادته إلى أن يبلغ الحد الأقصى لعدد المحاولات الذي يسمح به تطبيقك. ويُحدَّد الحد الأقصى لعدد المحاولات بالخيار `--tries` المستخدم في أمر Artisan `queue:work`. أو يمكن تحديد الحد الأقصى لعدد المحاولات في صنف (class) الـ job نفسه. ويمكن [الاطلاع أدناه](#running-the-queue-worker) على مزيد من المعلومات حول تشغيل الـ queue worker.

<a name="manually-releasing-a-job"></a>
#### إعادة job إلى الـ queue يدويًا

قد ترغب أحيانًا في إعادة job إلى الـ queue يدويًا لكي تُعاد محاولة تنفيذه في وقت لاحق. يمكنك ذلك باستدعاء الدالة `release`:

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

افتراضيًا، تعيد الدالة `release` الـ job إلى الـ queue لمعالجته فورًا. ومع ذلك، يمكنك توجيه الـ queue بألا يجعل الـ job متاحًا للمعالجة إلا بعد انقضاء عدد معيّن من الثواني، بتمرير عدد صحيح (integer) أو نسخة (instance) من تاريخ إلى الدالة `release`:

```php
$this->release(10);

$this->release(now()->plus(seconds: 10));
```

إذا عرّف الـ job لديك [backoff](#dealing-with-failed-jobs)، فيمكنك استخدام الدالة `releaseUsingBackoff` لإعادة الـ job بالتأخير الذي يحدده الـ backoff للمحاولة الحالية. وعندما يكون الـ backoff مصفوفة (array) ويزيد عدد محاولات الـ job على عدد قيم المصفوفة، تُستخدم القيمة الأخيرة. وإذا لم يعرّف الـ job backoff، فيُعاد ليُعالَج فورًا:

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
#### إفشال job يدويًا

قد تحتاج أحيانًا إلى تعليم job بأنه «فاشل» يدويًا. ولتحقيق ذلك، يمكنك استدعاء الدالة `fail`:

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

وإذا أردتَ تعليم الـ job لديك بأنه فاشل بسبب استثناء (exception) التقطتَه، فيمكنك تمرير الاستثناء إلى الدالة `fail`. أو، للتسهيل، يمكنك تمرير رسالة خطأ نصية، وسيحوّلها Laravel إلى استثناء نيابةً عنك:

```php
$this->fail($exception);

$this->fail('Something went wrong.');
```

> [!NOTE]
> لمزيد من المعلومات حول الـ failed jobs، اطّلع على [التوثيق الخاص بالتعامل مع فشل الـ jobs](#dealing-with-failed-jobs).

<a name="fail-jobs-on-exceptions"></a>
#### إفشال الـ jobs عند استثناءات محددة

تتيح لك [الـ job middleware](#job-middleware) `FailOnException` إيقاف إعادة المحاولة مبكرًا عند رمي استثناءات (exception) محددة. وهذا يتيح إعادة المحاولة عند الاستثناءات العابرة مثل أخطاء الـ APIs الخارجية، مع إفشال الـ job نهائيًا عند الاستثناءات الدائمة، مثل سحب صلاحيات (permission) المستخدم:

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
## تجميع الـ jobs في batches

تتيح لك ميزة تجميع الـ jobs في batches في Laravel تنفيذ مجموعة من الـ jobs بالتوازي (parallel) بسهولة، ثم تنفيذ إجراء ما عند اكتمال تنفيذ batch من الـ jobs.

قبل البدء، يجب أن تنشئ migration لقاعدة البيانات لبناء جدول يحتوي على الـ metadata الخاص بـ batches من الـ jobs لديك، مثل نسبة اكتمالها. ويمكن توليد هذا الـ migration باستخدام أمر Artisan `make:queue-batches-table`:

```shell
php artisan make:queue-batches-table

php artisan migrate
```

<a name="defining-batchable-jobs"></a>
### تعريف الـ jobs القابلة للتجميع في batches

لتعريف job قابل للتجميع في batch، يجب أن [تنشئ job قابلًا للوضع في الـ queue](#creating-jobs) كالمعتاد، لكن عليك إضافة الـ trait `Illuminate\Bus\Batchable` إلى صنف (class) الـ job. يوفّر هذا الـ trait وصولًا إلى الدالة `batch` التي يمكن استخدامها لجلب الـ batch الحالي الذي يُنفَّذ الـ job ضمنه:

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
### عمل dispatch للـ batches

لعمل dispatch لـ batch من الـ jobs، يجب أن تستخدم الدالة `batch` في الـ facade `Bus`. وبالطبع، يكون التجميع في batches مفيدًا أساسًا عند دمجه مع الـ callbacks الخاصة بالاكتمال. لذلك يمكنك استخدام الدوال `then` و`catch` و`finally` لتعريف الـ callbacks الخاصة بالاكتمال للـ batch. ويستقبل كل callback من هذه الـ callbacks نسخة (instance) من `Illuminate\Bus\Batch` عند استدعائه.

عند تشغيل عدة queue workers، ستُعالَج الـ jobs في الـ batch بالتوازي (parallel). لذلك قد لا يكون ترتيب اكتمال الـ jobs هو نفسه ترتيب إضافتها إلى الـ batch. راجع توثيقنا حول [chains الـ jobs والـ batches](#chains-and-batches) لمعرفة كيفية تشغيل سلسلة من الـ jobs بالتتابع.

في هذا المثال، سنفترض أننا نضع في الـ queue batch من الـ jobs، تعالج كل منها عددًا معيّنًا من صفوف ملف CSV:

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

يمكن استخدام معرّف الـ batch، الذي يمكن الوصول إليه عبر الخاصية `$batch->id`، من أجل [عمل query في ناقل أوامر Laravel](#inspecting-batches) للحصول على معلومات عن الـ batch بعد عمل dispatch له.

> [!WARNING]
> لأن الـ callbacks الخاصة بالـ batches يُعمل لها serialize وتُنفَّذ لاحقًا بواسطة الـ queue في Laravel، فيجب ألا تستخدم المتغير `$this` داخل الـ callbacks. وبالإضافة إلى ذلك، ولأن الـ jobs المجمَّعة في batches تُغلَّف داخل الـ database transactions، فيجب ألا تُنفَّذ داخل الـ jobs عبارات قاعدة بيانات تتسبب في اعتماد ضمني (implicit commit).

<a name="naming-batches"></a>
#### تسمية الـ batches

قد توفّر بعض الأدوات مثل [Laravel Horizon](/docs/{{version}}/horizon) و[Laravel Telescope](/docs/{{version}}/telescope) معلومات تصحيح أخطاء أكثر سهولة للمستخدم عن الـ batches إذا كانت الـ batches مسمّاة. ولإسناد أي اسم تختاره إلى batch، يمكنك استدعاء الدالة `name` أثناء تعريف الـ batch:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->name('Import CSV')->dispatch();
```

<a name="batch-connection-queue"></a>
#### اتصال الـ batch والـ queue الخاص به

إذا أردتَ تحديد الاتصال والـ queue اللذين يجب استخدامهما للـ jobs المجمَّعة في batch، فيمكنك استخدام الدالتين `onConnection` و`onQueue`. ويجب أن تُنفَّذ جميع الـ jobs المجمَّعة في batches ضمن الاتصال والـ queue نفسيهما:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->onConnection('redis')->onQueue('imports')->dispatch();
```

<a name="chains-and-batches"></a>
### الـ chains والـ batches

يمكنك تعريف مجموعة من [الـ jobs المرتبطة في chains](#job-chaining) داخل batch بوضع الـ jobs المرتبطة في chains داخل مصفوفة (array). فعلى سبيل المثال، يمكننا تنفيذ اثنين من chains الـ jobs بالتوازي (parallel) وتنفيذ callback عند انتهاء معالجة كلا الـ chains:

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

وعلى العكس، يمكنك تشغيل batches من الـ jobs داخل [chain](#job-chaining) بتعريف الـ batches داخل الـ chain. فعلى سبيل المثال، يمكنك أولًا تشغيل batch من الـ jobs لإصدار عدة بودكاست، ثم batch من الـ jobs لإرسال إشعارات الإصدار:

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
### إضافة jobs إلى الـ batches

قد يكون من المفيد أحيانًا إضافة jobs أخرى إلى batch من داخل job مجمَّع في الـ batch. ويفيد هذا النمط عندما تحتاج إلى تجميع آلاف الـ jobs في batch، وقد يستغرق عمل dispatch لها وقتًا طويلًا جدًا أثناء طلب ويب (request). لذلك يمكنك بدلًا من ذلك عمل dispatch لـ batch أولية من jobs «التحميل» تملأ الـ batch بمزيد من الـ jobs:

```php
$batch = Bus::batch([
    new LoadImportBatch,
    new LoadImportBatch,
    new LoadImportBatch,
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->name('Import Contacts')->dispatch();
```

في هذا المثال، سنستخدم الـ job `LoadImportBatch` لملء الـ batch بـ jobs إضافية. ولتحقيق ذلك، يمكننا استخدام الدالة `add` في نسخة (instance) الـ batch التي يمكن الوصول إليها عبر الدالة `batch` في الـ job:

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
> لا يمكنك إضافة jobs إلى batch إلا من داخل job ينتمي إلى الـ batch نفسه.

<a name="inspecting-batches"></a>
### فحص الـ batches

تحتوي نسخة (instance) من `Illuminate\Bus\Batch` المقدَّمة إلى الـ callbacks الخاصة باكتمال الـ batch على مجموعة متنوعة من الخصائص (property) والدوال التي تساعدك على التعامل مع batch معيّن من الـ jobs وفحصه:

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
#### إرجاع الـ batches من الـ routes

جميع نسخ (instance) من `Illuminate\Bus\Batch` قابلة للـ serialization بصيغة JSON، أي يمكنك إرجاعها مباشرةً من أحد routes تطبيقك للحصول على payload من JSON يحتوي على معلومات عن الـ batch، بما في ذلك تقدّم اكتماله. وهذا يجعل عرض معلومات تقدّم اكتمال الـ batch في واجهة المستخدم الخاصة بتطبيقك أمرًا مريحًا.

ولجلب batch بمعرّفه، يمكنك استخدام الدالة `findBatch` في الـ facade `Bus`:

```php
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Route;

Route::get('/batch/{batchId}', function (string $batchId) {
    return Bus::findBatch($batchId);
});
```

<a name="cancelling-batches"></a>
### إلغاء الـ batches

قد تحتاج أحيانًا إلى إلغاء تنفيذ batch معيّن. ويمكن تحقيق ذلك باستدعاء الدالة `cancel` في نسخة (instance) من `Illuminate\Bus\Batch`:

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

ربما لاحظتَ في الأمثلة السابقة أن الـ jobs المجمَّعة في batches يجب عادةً أن تتحقق مما إذا كان الـ batch المقابل لها قد أُلغي قبل متابعة التنفيذ. ومع ذلك، للتسهيل، يمكنك بدلًا من ذلك إسناد [الـ middleware](#job-middleware) `SkipIfBatchCancelled` إلى الـ job. وكما يوحي اسمه، سيوجّه هذا الـ middleware Laravel إلى عدم معالجة الـ job إذا أُلغي الـ batch المقابل له:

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
### فشل الـ batches

عندما يفشل job مجمَّع في batch، يُستدعى الـ callback `catch` (إن أُسند). ولا يُستدعى هذا الـ callback إلا لأول job يفشل في الـ batch.

<a name="allowing-failures"></a>
#### السماح بالفشل

عندما يفشل job داخل batch، يعلّم Laravel الـ batch تلقائيًا بأنه «ملغًى». وإذا أردتَ، يمكنك تعطيل هذا السلوك بحيث لا يؤدي فشل job إلى تعليم الـ batch بأنه ملغًى تلقائيًا. ويمكن تحقيق ذلك باستدعاء الدالة `allowFailures` أثناء عمل dispatch للـ batch:

```php
$batch = Bus::batch([
    // ...
])->then(function (Batch $batch) {
    // All jobs completed successfully...
})->allowFailures()->dispatch();
```

ويمكنك اختياريًا تمرير closure إلى الدالة `allowFailures`، وسيُنفَّذ عند كل فشل لـ job:

```php
$batch = Bus::batch([
    // ...
])->allowFailures(function (Batch $batch, $exception) {
    // Handle individual job failures...
})->dispatch();
```

<a name="retrying-failed-batch-jobs"></a>
#### إعادة محاولة الـ jobs الفاشلة في الـ batch

للتسهيل، يوفّر Laravel أمر Artisan `queue:retry-batch` الذي يتيح لك إعادة محاولة جميع الـ jobs الفاشلة في batch معيّن بسهولة. ويقبل هذا الأمر معرّف UUID للـ batch الذي يجب إعادة محاولة الـ jobs الفاشلة فيه:

```shell
php artisan queue:retry-batch 32dbc76c-4f82-4749-b610-a639fe0099b5
```

<a name="pruning-batches"></a>
### pruning الـ batches

من دون pruning، قد تتراكم السجلات في الجدول `job_batches` بسرعة كبيرة. وللتخفيف من ذلك، يجب أن [تجدول](/docs/{{version}}/scheduling) تشغيل أمر Artisan `queue:prune-batches` يوميًا:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches')->daily();
```

افتراضيًا، سيُعمل pruning لجميع الـ batches المنتهية التي مضى عليها أكثر من 24 ساعة. ويمكنك استخدام الخيار `hours` عند استدعاء الأمر لتحديد المدة التي تُحفظ فيها بيانات الـ batches. فعلى سبيل المثال، سيحذف الأمر التالي جميع الـ batches التي انتهت منذ أكثر من 48 ساعة:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48')->daily();
```

وقد تتراكم في الجدول `job_batches` أحيانًا سجلات لـ batches لم تكتمل بنجاح قط، مثل الـ batches التي فشل فيها job ولم تنجح إعادة محاولته أبدًا. ويمكنك توجيه الأمر `queue:prune-batches` إلى عمل pruning لسجلات الـ batches غير المنتهية هذه باستخدام الخيار `unfinished`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48 --unfinished=72')->daily();
```

وبالمثل، قد تتراكم في الجدول `job_batches` سجلات للـ batches الملغاة. ويمكنك توجيه الأمر `queue:prune-batches` إلى عمل pruning لسجلات الـ batches الملغاة هذه باستخدام الخيار `cancelled`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('queue:prune-batches --hours=48 --cancelled=72')->daily();
```

<a name="storing-batches-in-dynamodb"></a>
### تخزين الـ batches في DynamoDB

يوفّر Laravel أيضًا دعمًا لتخزين الـ metadata الخاص بالـ batches في [DynamoDB](https://aws.amazon.com/dynamodb) بدلًا من قاعدة بيانات علائقية. ومع ذلك، ستحتاج إلى إنشاء جدول DynamoDB يدويًا لتخزين جميع سجلات الـ batches.

وعادةً ما يجب تسمية هذا الجدول `job_batches`، لكن عليك تسمية الجدول بحسب قيمة إعداد `queue.batching.table` في ملف إعدادات `queue` الخاص بتطبيقك.

<a name="dynamodb-batch-table-configuration"></a>
#### إعداد جدول الـ batches في DynamoDB

يجب أن يحتوي الجدول `job_batches` على مفتاح تقسيم أساسي (partition key) من نوع سلسلة نصية (string) باسم `application` ومفتاح فرز أساسي (sort key) من نوع سلسلة نصية باسم `id`. وسيحتوي الجزء `application` من المفتاح على اسم تطبيقك كما هو معرَّف في قيمة الإعداد `name` ضمن ملف إعدادات `app` الخاص بتطبيقك. ولأن اسم التطبيق جزء من مفتاح جدول DynamoDB، يمكنك استخدام الجدول نفسه لتخزين batches من الـ jobs لعدة تطبيقات Laravel.

وبالإضافة إلى ذلك، يمكنك تعريف السمة (attribute) `ttl` لجدولك إذا أردتَ الاستفادة من [الـ pruning التلقائي للـ batches](#pruning-batches-in-dynamodb).

<a name="dynamodb-configuration"></a>
#### إعدادات DynamoDB

بعد ذلك، ثبّت AWS SDK ليتمكن تطبيق Laravel من التواصل مع Amazon DynamoDB:

```shell
composer require aws/aws-sdk-php
```

ثم اضبط قيمة خيار الإعدادات `queue.batching.driver` على `dynamodb`. وبالإضافة إلى ذلك، يجب أن تعرّف خيارات الإعدادات `key` و`secret` و`region` ضمن مصفوفة (array) إعدادات `batching`. وستُستخدم هذه الخيارات للمصادقة (authentication) مع AWS. وعند استخدام الـ driver `dynamodb`، لا حاجة إلى خيار الإعدادات `queue.batching.database`:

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
#### pruning الـ batches في DynamoDB

عند استخدام [DynamoDB](https://aws.amazon.com/dynamodb) لتخزين معلومات batches من الـ jobs، لن تعمل أوامر pruning المعتادة المستخدمة لعمل pruning للـ batches المخزَّنة في قاعدة بيانات علائقية. وبدلًا من ذلك، يمكنك الاستفادة من [وظيفة TTL الأصلية في DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) لإزالة سجلات الـ batches القديمة تلقائيًا.

وإذا عرّفتَ جدول DynamoDB بالسمة (attribute) `ttl`، فيمكنك تعريف معاملات (parameter) إعدادات توجّه Laravel إلى كيفية عمل pruning لسجلات الـ batches. تحدد قيمة الإعداد `queue.batching.ttl_attribute` اسم السمة التي تحمل TTL، بينما تحدد قيمة الإعداد `queue.batching.ttl` عدد الثواني التي يمكن بعدها إزالة سجل الـ batch من جدول DynamoDB، نسبةً إلى آخر مرة حُدِّث فيها السجل:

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
## وضع الـ closures في الـ queue

بدلًا من عمل dispatch لصنف (class) job إلى الـ queue، يمكنك أيضًا عمل dispatch لـ closure. وهذا رائع للمهام السريعة والبسيطة التي تحتاج إلى التنفيذ خارج دورة الطلب (request) الحالية. وعند عمل dispatch للـ closures إلى الـ queue، يُوقَّع محتوى شيفرة الـ closure تشفيريًا حتى لا يمكن تعديله أثناء النقل:

```php
use App\Models\Podcast;

$podcast = Podcast::find(1);

dispatch(function () use ($podcast) {
    $podcast->publish();
});
```

ويمكنك استخدام الدالة `name` لإسناد اسم إلى الـ closure الموضوع في الـ queue، كي تستخدمه لوحات التقارير الخاصة بالـ queues ويعرضه الأمر `queue:work`:

```php
dispatch(function () {
    // ...
})->name('Publish Podcast');
```

وباستخدام الدالة `catch`، يمكنك تمرير closure يُنفَّذ إذا فشل الـ closure الموضوع في الـ queue في الاكتمال بنجاح بعد استنفاد جميع [مرات إعادة المحاولة المضبوطة](#max-job-attempts-and-timeout) للـ queue لديك:

```php
use Throwable;

dispatch(function () use ($podcast) {
    $podcast->publish();
})->catch(function (Throwable $e) {
    // This job has failed...
});
```

> [!WARNING]
> لأن الـ callbacks الخاصة بـ `catch` يُعمل لها serialize وتُنفَّذ لاحقًا بواسطة الـ queue في Laravel، فيجب ألا تستخدم المتغير `$this` داخل callbacks `catch`.

<a name="running-the-queue-worker"></a>
## تشغيل الـ queue worker

<a name="the-queue-work-command"></a>
### الأمر `queue:work`

يتضمن Laravel أمر Artisan يبدأ queue worker ويعالج الـ jobs الجديدة فور وضعها في الـ queue. يمكنك تشغيل الـ worker باستخدام أمر Artisan `queue:work`. لاحظ أنه بمجرد بدء الأمر `queue:work`، سيستمر في العمل إلى أن يُوقَف يدويًا أو تغلق الطرفية (terminal):

```shell
php artisan queue:work
```

> [!NOTE]
> للإبقاء على عملية `queue:work` تعمل بصورة دائمة في الخلفية، يجب أن تستخدم مراقب عمليات مثل [Supervisor](#supervisor-configuration) لضمان عدم توقف الـ queue worker عن العمل.

يمكنك تضمين خيار سطر الأوامر `-v` عند استدعاء الأمر `queue:work` إذا أردتَ أن تُدرَج معرّفات الـ jobs المعالَجة وأسماء الاتصالات وأسماء الـ queues في مخرجات الأمر:

```shell
php artisan queue:work -v
```

تذكّر أن الـ queue workers عمليات طويلة التشغيل (long-lived) وتخزّن حالة (state) التطبيق بعد إقلاعه في الذاكرة. ونتيجةً لذلك، لن تلاحظ هذه العمليات التغييرات في شيفرتك بعد بدئها. لذلك، أثناء عملية النشر، احرص على [إعادة تشغيل الـ queue workers](#queue-workers-and-deployment). وبالإضافة إلى ذلك، تذكّر أن أي حالة ثابتة (static) ينشئها تطبيقك أو يعدّلها لن يُعاد ضبطها تلقائيًا بين الـ jobs.

أو يمكنك تشغيل الأمر `queue:listen`. عند استخدام الأمر `queue:listen`، لا تحتاج إلى إعادة تشغيل الـ worker يدويًا عندما تريد إعادة تحميل شيفرتك المحدَّثة أو إعادة ضبط حالة التطبيق، لكن هذا الأمر أقل كفاءة بكثير من الأمر `queue:work`:

```shell
php artisan queue:listen
```

<a name="running-multiple-queue-workers"></a>
#### تشغيل عدة queue workers

لإسناد عدة workers إلى queue ومعالجة الـ jobs في الوقت نفسه (concurrent)، ما عليك سوى بدء عدة عمليات `queue:work`. ويمكن فعل ذلك محليًا عبر عدة علامات تبويب في الطرفية (terminal)، أو في بيئة الإنتاج باستخدام إعدادات مدير العمليات لديك. و[عند استخدام Supervisor](#supervisor-configuration)، يمكنك استخدام قيمة الإعداد `numprocs`.

<a name="specifying-the-connection-queue"></a>
#### تحديد الاتصال والـ queue

يمكنك أيضًا تحديد اتصال الـ queue الذي يجب أن يستخدمه الـ worker. ويجب أن يطابق اسم الاتصال الممرَّر إلى الأمر `work` أحد الاتصالات المعرَّفة في ملف الإعدادات `config/queue.php`:

```shell
php artisan queue:work redis
```

افتراضيًا، يعالج الأمر `queue:work` الـ jobs الخاصة بالـ queue الافتراضي في اتصال معيّن فقط. ومع ذلك، يمكنك تخصيص الـ queue worker أكثر بمعالجة queues معيّنة فقط في اتصال معيّن. فعلى سبيل المثال، إذا كانت جميع رسائل بريدك تُعالَج في queue باسم `emails` في اتصال الـ queue `redis`، فيمكنك تنفيذ الأمر التالي لبدء worker يعالج ذلك الـ queue فقط:

```shell
php artisan queue:work redis --queue=emails
```

<a name="processing-a-specified-number-of-jobs"></a>
#### معالجة عدد محدد من الـ jobs

يمكن استخدام الخيار `--once` لتوجيه الـ worker إلى معالجة job واحد فقط من الـ queue:

```shell
php artisan queue:work --once
```

ويمكن استخدام الخيار `--max-jobs` لتوجيه الـ worker إلى معالجة عدد معيّن من الـ jobs ثم الخروج. وقد يفيد هذا الخيار عند دمجه مع [Supervisor](#supervisor-configuration) بحيث يُعاد تشغيل الـ workers لديك تلقائيًا بعد معالجة عدد معيّن من الـ jobs، فتتحرر أي ذاكرة تراكمت لديها:

```shell
php artisan queue:work --max-jobs=1000
```

<a name="processing-all-queued-jobs-then-exiting"></a>
#### معالجة جميع الـ jobs الموضوعة في الـ queue ثم الخروج

يمكن استخدام الخيار `--stop-when-empty` لتوجيه الـ worker إلى معالجة جميع الـ jobs ثم الخروج بسلاسة. وقد يفيد هذا الخيار عند معالجة الـ queues في Laravel داخل حاوية Docker إذا أردتَ إيقاف حاوية Docker بعد أن يفرغ الـ queue:

```shell
php artisan queue:work --stop-when-empty
```

<a name="processing-jobs-for-a-given-number-of-seconds"></a>
#### معالجة الـ jobs لعدد محدد من الثواني

يمكن استخدام الخيار `--max-time` لتوجيه الـ worker إلى معالجة الـ jobs لعدد معيّن من الثواني ثم الخروج. وقد يفيد هذا الخيار عند دمجه مع [Supervisor](#supervisor-configuration) بحيث يُعاد تشغيل الـ workers لديك تلقائيًا بعد معالجة الـ jobs لمدة زمنية معيّنة، فتتحرر أي ذاكرة تراكمت لديها:

```shell
# Process jobs for one hour and then exit...
php artisan queue:work --max-time=3600
```

<a name="worker-sleep-duration"></a>
#### مدة سكون الـ worker

عندما تتوفر jobs في الـ queue، يواصل الـ worker معالجة الـ jobs دون أي تأخير بينها. أما الخيار `sleep` فيحدد عدد الثواني التي «ينام» فيها الـ worker إذا لم تتوفر jobs. وبالطبع، لن يعالج الـ worker أي jobs جديدة أثناء نومه:

```shell
php artisan queue:work --sleep=3
```

<a name="maintenance-mode-queues"></a>
#### وضع الصيانة والـ queues

أثناء وجود تطبيقك في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لن تُعالَج أي jobs موضوعة في الـ queue. وستستمر معالجة الـ jobs بصورة طبيعية بمجرد خروج التطبيق من وضع الصيانة.

ولإجبار الـ queue workers على معالجة الـ jobs حتى لو كان وضع الصيانة مفعّلًا، يمكنك استخدام الخيار `--force`:

```shell
php artisan queue:work --force
```

<a name="resource-considerations"></a>
#### اعتبارات الموارد

يحدد الخيار `--memory` حد الذاكرة بالميغابايت الذي يجب أن يخرج الـ worker عند بلوغه. وافتراضيًا، هذا الحد هو 128 ميغابايت. ويمكنك أيضًا تحديد نسبة مئوية من `memory_limit` المضبوط في PHP:

```shell
php artisan queue:work --memory=60%
```

تتطلب الحدود القائمة على النسبة المئوية قيمة محدودة لـ`memory_limit` في PHP. وإذا كان حد الذاكرة في PHP غير محدود (`-1`)، فاستخدم حدًا بالميغابايت بدلًا من ذلك. ويمكن لمراقب عمليات مثل [Supervisor](#supervisor-configuration) إعادة تشغيل الـ worker تلقائيًا بعد خروجه.

لا «يعيد» الـ queue workers من نوع daemon إقلاع إطار العمل (framework) قبل معالجة كل job. لذلك يجب أن تحرر أي موارد ثقيلة بعد اكتمال كل job. فعلى سبيل المثال، إذا كنت تجري [معالجة صور](/docs/{{version}}/images) باستخدام [مكتبة GD](https://www.php.net/manual/en/book.image.php)، فيجب أن تحرر الذاكرة باستخدام `imagedestroy` عند الانتهاء من معالجة الصورة.

<a name="queue-priorities"></a>
### أولويات الـ queues

قد ترغب أحيانًا في ترتيب أولويات معالجة الـ queues لديك. فعلى سبيل المثال، في ملف الإعدادات `config/queue.php`، يمكنك ضبط الـ queue الافتراضي `queue` للاتصال `redis` على `low`. ومع ذلك، قد ترغب أحيانًا في وضع job في queue ذي أولوية عالية `high` على النحو التالي:

```php
dispatch((new Job)->onQueue('high'));
```

ولبدء worker يتحقق من معالجة جميع jobs الـ queue `high` قبل الانتقال إلى أي jobs في الـ queue `low`، مرّر قائمة بأسماء الـ queues مفصولة بفواصل إلى الأمر `work`:

```shell
php artisan queue:work --queue=high,low
```

<a name="queue-workers-and-deployment"></a>
### الـ queue workers والنشر

لأن الـ queue workers عمليات طويلة التشغيل، فلن تلاحظ هذه العمليات التغييرات في شيفرتك دون إعادة تشغيلها. لذلك فإن أبسط طريقة لنشر تطبيق يستخدم queue workers هي إعادة تشغيل الـ workers أثناء عملية النشر. ويمكنك إعادة تشغيل جميع الـ workers بسلاسة بتنفيذ الأمر `queue:restart`:

```shell
php artisan queue:restart
```

سيوجّه هذا الأمر جميع الـ queue workers إلى الخروج بسلاسة بعد أن ينتهي كل منها من معالجة الـ job الحالي، حتى لا تُفقَد أي jobs قائمة. ولأن الـ queue workers ستخرج عند تنفيذ الأمر `queue:restart`، فيجب أن يكون لديك مدير عمليات مثل [Supervisor](#supervisor-configuration) يعيد تشغيل الـ queue workers تلقائيًا.

> [!NOTE]
> يستخدم الـ queue [الـ cache](/docs/{{version}}/cache) لحفظ إشارات إعادة التشغيل، لذا يجب أن تتحقق من ضبط cache driver بصورة صحيحة لتطبيقك قبل استخدام هذه الميزة.

<a name="reacting-to-worker-signals"></a>
### الاستجابة لإشارات الـ worker

عندما يتلقى queue worker إشارة إنهاء مثل `SIGQUIT` أو `SIGTERM` أو `SIGINT` أثناء معالجة job، فإنه ينهي الـ job الحالي قبل الخروج. ومع ذلك، قد يحتاج الـ job لديك إلى الاستجابة للإشارة قبل أن يوقف خادمك (server) أو منسّق الحاويات العملية. فعلى سبيل المثال، قد يحتاج job استيراد طويل التشغيل إلى التوقف عن جلب سجلات جديدة وحفظ تقدمه الحالي.

للاستجابة لإشارات الـ worker من داخل job، نفّذ (implement) الواجهة `Illuminate\Contracts\Queue\Interruptible` وعرّف الدالة `interrupted` في الـ job لديك. وسيُمرَّر رقم الإشارة التي تلقاها الـ worker إلى الدالة `interrupted`:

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

لا تُستدعى الدالة `interrupted` إلا عندما يتلقى الـ worker إشارة عملية بينما الـ job قيد التشغيل. وهي ليست بديلًا عن [الـ timeouts](#worker-timeouts) ولا عن [الدالة `failed`](#cleaning-up-after-failed-jobs) في الـ job.

<a name="job-expirations-and-timeouts"></a>
### انتهاء صلاحية الـ jobs والـ timeouts

<a name="job-expiration"></a>
#### انتهاء صلاحية الـ job

في ملف الإعدادات `config/queue.php`، يعرّف كل اتصال بالـ queue الخيار `retry_after`. يحدد هذا الخيار عدد الثواني التي يجب أن ينتظرها اتصال الـ queue قبل إعادة محاولة job قيد المعالجة. فعلى سبيل المثال، إذا ضُبطت قيمة `retry_after` على `90`، فسيُعاد الـ job إلى الـ queue إذا ظل قيد المعالجة لمدة 90 ثانية دون أن يُعاد أو يُحذف. وعادةً ما يجب أن تضبط قيمة `retry_after` على الحد الأقصى لعدد الثواني التي يُتوقع بصورة معقولة أن تستغرقها الـ jobs لديك لإكمال المعالجة.

> [!WARNING]
> الاتصال الوحيد بالـ queue الذي لا يحتوي على القيمة `retry_after` هو Amazon SQS. ستعيد SQS محاولة الـ job بناءً على [مهلة الرؤية الافتراضية (Default Visibility Timeout)](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/AboutVT.html) التي تُدار من الـ console في AWS.

<a name="worker-timeouts"></a>
#### timeouts الـ worker

يوفّر أمر Artisan `queue:work` الخيار `--timeout`. وافتراضيًا، قيمة `--timeout` هي 60 ثانية. وإذا استمرت معالجة job لمدة تزيد على عدد الثواني المحدد في قيمة الـ timeout، فسيخرج الـ worker الذي يعالج الـ job بخطأ. وعادةً ما يُعاد تشغيل الـ worker تلقائيًا بواسطة [مدير عمليات](#supervisor-configuration) مضبوط على خادمك (server):

```shell
php artisan queue:work --timeout=60
```

خيار الإعدادات `retry_after` وخيار الـ CLI `--timeout` مختلفان، لكنهما يعملان معًا لضمان عدم فقدان الـ jobs ولضمان معالجة الـ jobs بنجاح مرة واحدة فقط.

> [!WARNING]
> يجب أن تكون قيمة `--timeout` دائمًا أقصر بعدة ثوانٍ على الأقل من قيمة الإعداد `retry_after`. سيضمن ذلك أن يُنهى دائمًا الـ worker الذي يعالج job متجمدًا قبل إعادة محاولة الـ job. وإذا كان الخيار `--timeout` أطول من قيمة الإعداد `retry_after`، فقد تُعالَج الـ jobs لديك مرتين.

<a name="pausing-and-resuming-queue-workers"></a>
### إيقاف الـ queue workers مؤقتًا واستئنافهم

قد تحتاج أحيانًا إلى منع queue worker مؤقتًا من معالجة jobs جديدة دون إيقاف الـ worker بالكامل. فعلى سبيل المثال، قد ترغب في إيقاف معالجة الـ jobs مؤقتًا أثناء صيانة النظام. يوفّر Laravel أمرَي Artisan `queue:pause` و`queue:continue` لإيقاف الـ queue workers مؤقتًا واستئنافهم.

ولإيقاف queue معيّن مؤقتًا، حدّد اسم اتصال الـ queue واسم الـ queue:

```shell
php artisan queue:pause database:default
```

في هذا المثال، `database` هو اسم اتصال الـ queue و`default` هو اسم الـ queue. وبمجرد إيقاف queue مؤقتًا، سيواصل أي workers يعالجون jobs من ذلك الـ queue إنهاء الـ job الحالي لكل منها، لكنها لن تلتقط أي jobs جديدة إلى أن يُستأنف الـ queue.

ولإيقاف معالجة الـ jobs مؤقتًا في كل queue في كل اتصال، استخدم الخيار `--all`:

```shell
php artisan queue:pause --all
```

ولاستئناف معالجة الـ jobs في queue موقوف مؤقتًا، استخدم الأمر `queue:continue`:

```shell
php artisan queue:continue database:default
```

ولاستئناف معالجة الـ jobs في كل queue في كل اتصال، استخدم الخيار `--all` مع الأمر `queue:resume`:

```shell
php artisan queue:resume --all
```

بعد استئناف queue، سيبدأ الـ workers معالجة الـ jobs الجديدة من ذلك الـ queue فورًا. ولا يؤدي استئناف جميع الـ queues إلى استئناف الـ queues التي أُوقفت مؤقتًا كلٌّ على حدة. لاحظ أن إيقاف queue مؤقتًا لا يوقف عملية الـ worker نفسها، بل يمنع الـ worker فقط من معالجة jobs جديدة من الـ queue المحدد.

<a name="worker-restart-and-pause-signals"></a>
#### إشارات إعادة تشغيل الـ worker وإيقافه مؤقتًا

افتراضيًا، يستطلع الـ queue workers الـ cache driver (polling) بحثًا عن إشارات إعادة التشغيل والإيقاف المؤقت في كل دورة job. وعلى الرغم من أن هذا الاستطلاع ضروري للاستجابة للأمرين `queue:restart` و`queue:pause`، فإنه يضيف حملًا صغيرًا على الأداء.

وإذا كنت تحتاج إلى تحسين الأداء ولا تحتاج إلى ميزات المقاطعة هذه، فيمكنك تعطيل هذا الاستطلاع على مستوى التطبيق بالكامل باستدعاء الدالة `withoutInterruptionPolling` في الـ facade `Queue`. وعادةً ما يجب فعل ذلك في الدالة `boot` ضمن `AppServiceProvider`:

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

أو يمكنك تعطيل استطلاع إشارات إعادة التشغيل أو الإيقاف المؤقت كلًّا على حدة بضبط الخاصية الثابتة (static) `$restartable` أو `$pausable` في الصنف (class) `Illuminate\Queue\Worker`:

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
> عند تعطيل استطلاع إشارات المقاطعة، لن تستجيب الـ workers للأمر `queue:restart` أو `queue:pause` (بحسب الميزات المعطَّلة).

<a name="supervisor-configuration"></a>
## إعدادات Supervisor

في بيئة الإنتاج، تحتاج إلى طريقة لإبقاء عمليات `queue:work` تعمل. فقد تتوقف عملية `queue:work` عن العمل لأسباب متعددة، مثل تجاوز timeout الـ worker أو تنفيذ الأمر `queue:restart`.

لهذا السبب، تحتاج إلى ضبط مراقب عمليات يستطيع اكتشاف خروج عمليات `queue:work` وإعادة تشغيلها تلقائيًا. وبالإضافة إلى ذلك، تتيح لك برامج مراقبة العمليات تحديد عدد عمليات `queue:work` التي تريد تشغيلها في الوقت نفسه (concurrent). وSupervisor مراقب عمليات يُستخدم عادةً في بيئات Linux، وسنناقش كيفية ضبطه فيما يلي.

<a name="installing-supervisor"></a>
#### تثبيت Supervisor

Supervisor مراقب عمليات لنظام التشغيل Linux، وسيعيد تشغيل عمليات `queue:work` تلقائيًا إذا فشلت. ولتثبيت Supervisor على Ubuntu، يمكنك استخدام الأمر التالي:

```shell
sudo apt-get install supervisor
```

> [!NOTE]
> إذا بدا لك ضبط Supervisor وإدارته بنفسك أمرًا مرهقًا، ففكّر في استخدام [Laravel Cloud](https://cloud.laravel.com)، الذي يوفّر منصة مُدارة بالكامل لتشغيل queue workers في Laravel.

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

في هذا المثال، سيوجّه الـ directive `numprocs` برنامج Supervisor إلى تشغيل ثماني عمليات `queue:work` ومراقبتها جميعًا، وإعادة تشغيلها تلقائيًا إذا فشلت. ويجب أن تغيّر الـ directive `command` في الإعدادات ليعكس اتصال الـ queue وخيارات الـ worker التي تريدها.

> [!WARNING]
> يجب أن تتأكد من أن قيمة `stopwaitsecs` أكبر من عدد الثواني التي يستهلكها أطول job لديك. وإلا فقد ينهي Supervisor الـ job قسرًا قبل أن تنتهي معالجته.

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
## التعامل مع الـ failed jobs

ستفشل الـ jobs الموضوعة في الـ queue لديك أحيانًا. لا تقلق، فالأمور لا تسير دائمًا كما هو مخطط لها! يتضمن Laravel طريقة مريحة لـ[تحديد الحد الأقصى لعدد مرات محاولة تنفيذ الـ job](#max-job-attempts-and-timeout). وبعد أن يتجاوز job غير متزامن (asynchronous) هذا العدد من المحاولات، سيُدرَج في جدول قاعدة البيانات `failed_jobs`. أما [الـ jobs التي يُعمل لها dispatch بصورة متزامنة (synchronous)](/docs/{{version}}/queues#synchronous-dispatching) والتي تفشل فلا تُخزَّن في هذا الجدول، ويعالج التطبيق استثناءاتها (exception) فورًا.

يكون الـ migration الخاص بإنشاء الجدول `failed_jobs` موجودًا عادةً في تطبيقات Laravel الجديدة. ومع ذلك، إذا كان تطبيقك لا يحتوي على migration لهذا الجدول، فيمكنك استخدام الأمر `make:queue-failed-table` لإنشاء الـ migration:

```shell
php artisan make:queue-failed-table

php artisan migrate
```

عند تشغيل عملية [الـ queue worker](#running-the-queue-worker)، يمكنك تحديد الحد الأقصى لعدد مرات محاولة تنفيذ الـ job باستخدام الخيار `--tries` في الأمر `queue:work`. وإذا لم تحدد قيمة للخيار `--tries`، فلن تُنفَّذ الـ jobs إلا بمحاولة واحدة أو بعدد المحاولات المحدد في سمة (attribute) PHP `Tries` في صنف (class) الـ job:

```shell
php artisan queue:work redis --tries=3
```

وباستخدام الخيار `--backoff`، يمكنك تحديد عدد الثواني التي يجب أن ينتظرها Laravel قبل إعادة محاولة job واجه استثناءً. وافتراضيًا، يُعاد الـ job فورًا إلى الـ queue لتُعاد محاولة تنفيذه:

```shell
php artisan queue:work redis --tries=3 --backoff=3
```

وإذا أردتَ ضبط عدد الثواني التي يجب أن ينتظرها Laravel قبل إعادة محاولة job واجه استثناءً، لكل job على حدة، فيمكنك استخدام سمة PHP `Backoff` في صنف الـ job لديك:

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

وإذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد مدة الـ backoff للـ job، فيمكنك تعريف الدالة `backoff` في صنف الـ job لديك:

```php
/**
 * Calculate the number of seconds to wait before retrying the job.
 */
public function backoff(): int
{
    return 3;
}
```

ويمكنك بسهولة ضبط قيم backoff «أُسّية» (exponential) بتعريف مصفوفة (array) بقيم الـ backoff. في هذا المثال، ستكون مدة التأخير 1 ثانية عند إعادة المحاولة الأولى، و5 ثوانٍ عند الثانية، و10 ثوانٍ عند الثالثة، و10 ثوانٍ عند كل إعادة محاولة لاحقة إذا بقيت محاولات أخرى:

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
> عند استخدام Amazon SQS، يمكن أن يصل backoff الـ job إلى 12 ساعة.

<a name="cleaning-up-after-failed-jobs"></a>
### التنظيف بعد الـ failed jobs

عندما يفشل job معيّن، قد ترغب في إرسال تنبيه إلى مستخدميك أو التراجع عن أي إجراءات أنجزها الـ job جزئيًا. ولتحقيق ذلك، يمكنك تعريف الدالة `failed` في صنف (class) الـ job لديك. وستُمرَّر نسخة (instance) من `Throwable` التي تسببت في فشل الـ job إلى الدالة `failed`:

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
> تُنشأ نسخة جديدة من الـ job قبل استدعاء الدالة `failed`؛ لذلك ستُفقَد أي تعديلات على خصائص (property) الصنف ربما حدثت داخل الدالة `handle`.

الـ failed job ليس بالضرورة job واجه استثناءً (exception) غير معالَج. فقد يُعدّ الـ job فاشلًا أيضًا عندما يستنفد جميع المحاولات المسموح بها. ويمكن استهلاك هذه المحاولات بعدة طرق:

<div class="content-list" markdown="1">

- انقضى الـ timeout الخاص بالـ job.
- يواجه الـ job استثناءً غير معالَج أثناء التنفيذ.
- يُعاد الـ job إلى الـ queue إما يدويًا أو بواسطة middleware.

</div>

إذا فشلت المحاولة الأخيرة بسبب استثناء رُمي أثناء تنفيذ الـ job، فسيُمرَّر ذلك الاستثناء إلى الدالة `failed` في الـ job. أما إذا فشل الـ job لأنه بلغ الحد الأقصى لعدد المحاولات المسموح بها، فسيكون `$exception` نسخة من `Illuminate\Queue\MaxAttemptsExceededException`. وبالمثل، إذا فشل الـ job بسبب تجاوز الـ timeout المضبوط، فسيكون `$exception` نسخة من `Illuminate\Queue\TimeoutExceededException`.

<a name="retrying-failed-jobs"></a>
### إعادة محاولة الـ failed jobs

لعرض جميع الـ failed jobs التي أُدرجت في جدول قاعدة البيانات `failed_jobs` لديك، يمكنك استخدام أمر Artisan `queue:failed`:

```shell
php artisan queue:failed
```

سيعرض الأمر `queue:failed` معرّف الـ job والاتصال والـ queue ووقت الفشل ومعلومات أخرى عن الـ job. ويمكن استخدام معرّف الـ job لإعادة محاولة الـ failed job. فعلى سبيل المثال، لإعادة محاولة failed job معرّفه `ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece`، نفّذ الأمر التالي:

```shell
php artisan queue:retry ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece
```

وإذا لزم الأمر، يمكنك تمرير عدة معرّفات إلى الأمر:

```shell
php artisan queue:retry ce7bb17c-cdd8-41f0-a8ec-7b4fef4e5ece 91401d2c-0784-4f43-824c-34f94a33c24d
```

ويمكنك أيضًا إعادة محاولة جميع الـ failed jobs في queue معيّن:

```shell
php artisan queue:retry --queue=name
```

ولإعادة محاولة جميع الـ failed jobs لديك، نفّذ الأمر `queue:retry` ومرّر `all` بوصفه المعرّف:

```shell
php artisan queue:retry all
```

وإذا أردتَ حذف failed job، فيمكنك استخدام الأمر `queue:forget`:

```shell
php artisan queue:forget 91401d2c-0784-4f43-824c-34f94a33c24d
```

> [!NOTE]
> عند استخدام [Horizon](/docs/{{version}}/horizon)، يجب أن تستخدم الأمر `horizon:forget` لحذف failed job بدلًا من الأمر `queue:forget`.

ولحذف جميع الـ failed jobs لديك من الجدول `failed_jobs`، يمكنك استخدام الأمر `queue:flush`:

```shell
php artisan queue:flush
```

يزيل الأمر `queue:flush` جميع سجلات الـ failed jobs من الـ queue لديك، مهما كان عمر الـ failed job. ويمكنك استخدام الخيار `--hours` لحذف الـ jobs التي فشلت منذ عدد معيّن من الساعات أو قبل ذلك فقط:

```shell
php artisan queue:flush --hours=48
```

<a name="ignoring-missing-models"></a>
### تجاهل الـ models المفقودة

عند حقن Eloquent model في job، يُعمل serialize للـ model تلقائيًا قبل وضعه في الـ queue، ويُجلب من قاعدة البيانات مرة أخرى عند معالجة الـ job. ومع ذلك، إذا حُذف الـ model بينما كان الـ job ينتظر أن يعالجه أحد الـ workers، فقد يفشل الـ job لديك بالاستثناء `ModelNotFoundException`.

وللتسهيل، يمكنك اختيار حذف الـ jobs ذات الـ models المفقودة تلقائيًا باستخدام سمة (attribute) PHP `DeleteWhenMissingModels` في صنف (class) الـ job لديك. وعند وجود هذه السمة، سيتخلص Laravel من الـ job بهدوء دون رمي استثناء (exception):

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
### الـ pruning للـ failed jobs

يمكنك عمل pruning للسجلات في جدول `failed_jobs` الخاص بتطبيقك باستدعاء أمر Artisan `queue:prune-failed`:

```shell
php artisan queue:prune-failed
```

افتراضيًا، سيُعمل pruning لجميع سجلات الـ failed jobs التي مضى عليها أكثر من 24 ساعة. وإذا مرّرتَ الخيار `--hours` إلى الأمر، فلن يُحتفظ إلا بسجلات الـ failed jobs التي أُدرجت خلال آخر N ساعة. فعلى سبيل المثال، سيحذف الأمر التالي جميع سجلات الـ failed jobs التي أُدرجت منذ أكثر من 48 ساعة:

```shell
php artisan queue:prune-failed --hours=48
```

<a name="storing-failed-jobs-in-dynamodb"></a>
### تخزين الـ failed jobs في DynamoDB

يوفّر Laravel أيضًا دعمًا لتخزين سجلات الـ failed jobs في [DynamoDB](https://aws.amazon.com/dynamodb) بدلًا من جدول في قاعدة بيانات علائقية. ومع ذلك، يجب أن تنشئ جدول DynamoDB يدويًا لتخزين جميع سجلات الـ failed jobs. وعادةً ما يجب تسمية هذا الجدول `failed_jobs`، لكن عليك تسمية الجدول بحسب قيمة إعداد `queue.failed.table` في ملف إعدادات `queue` الخاص بتطبيقك.

يجب أن يحتوي الجدول `failed_jobs` على مفتاح تقسيم أساسي (partition key) من نوع سلسلة نصية (string) باسم `application` ومفتاح فرز أساسي (sort key) من نوع سلسلة نصية باسم `uuid`. وسيحتوي الجزء `application` من المفتاح على اسم تطبيقك كما هو معرَّف في قيمة الإعداد `name` ضمن ملف إعدادات `app` الخاص بتطبيقك. ولأن اسم التطبيق جزء من مفتاح جدول DynamoDB، يمكنك استخدام الجدول نفسه لتخزين الـ failed jobs لعدة تطبيقات Laravel.

وبالإضافة إلى ذلك، احرص على تثبيت AWS SDK ليتمكن تطبيق Laravel من التواصل مع Amazon DynamoDB:

```shell
composer require aws/aws-sdk-php
```

بعد ذلك، اضبط قيمة خيار الإعدادات `queue.failed.driver` على `dynamodb`. وبالإضافة إلى ذلك، يجب أن تعرّف خيارات الإعدادات `key` و`secret` و`region` ضمن مصفوفة (array) إعدادات الـ failed jobs. وستُستخدم هذه الخيارات للمصادقة (authentication) مع AWS. وعند استخدام الـ driver `dynamodb`، لا حاجة إلى خيار الإعدادات `queue.failed.database`:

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
### تعطيل تخزين الـ failed jobs

يمكنك توجيه Laravel إلى التخلص من الـ failed jobs دون تخزينها بضبط قيمة خيار الإعدادات `queue.failed.driver` على `null`. وعادةً ما يمكن تحقيق ذلك عبر متغير البيئة (environment variable) `QUEUE_FAILED_DRIVER`:

```ini
QUEUE_FAILED_DRIVER=null
```

<a name="failed-job-events"></a>
### أحداث الـ failed jobs

إذا أردتَ تسجيل listener يُستدعى عند فشل job، فيمكنك استخدام الدالة `failing` في الـ facade `Queue`. فعلى سبيل المثال، يمكننا ربط closure بهذا الحدث (event) من الدالة `boot` في `AppServiceProvider` المضمَّن مع Laravel:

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
## تفريغ الـ jobs من الـ queues

> [!NOTE]
> عند استخدام [Horizon](/docs/{{version}}/horizon)، يجب أن تستخدم الأمر `horizon:clear` لتفريغ الـ jobs من الـ queue بدلًا من الأمر `queue:clear`.

إذا أردتَ حذف جميع الـ jobs من الـ queue الافتراضي للاتصال الافتراضي، فيمكنك ذلك باستخدام أمر Artisan `queue:clear`:

```shell
php artisan queue:clear
```

ويمكنك أيضًا تمرير الوسيط `connection` والخيار `queue` لحذف الـ jobs من اتصال وqueue محددين:

```shell
php artisan queue:clear redis --queue=emails
```

> [!WARNING]
> تفريغ الـ jobs من الـ queues متاح فقط للـ queue drivers الخاصة بـ SQS وRedis وقاعدة البيانات. وبالإضافة إلى ذلك، تستغرق عملية حذف رسائل SQS ما يصل إلى 60 ثانية، لذا قد تُحذف أيضًا الـ jobs المرسلة إلى queue SQS خلال 60 ثانية بعد تفريغ الـ queue.

<a name="monitoring-your-queues"></a>
## مراقبة الـ queues

إذا تلقى الـ queue لديك تدفقًا مفاجئًا من الـ jobs، فقد يُرهَق، مما يؤدي إلى وقت انتظار طويل لاكتمال الـ jobs. وإذا أردتَ، يمكن لـ Laravel تنبيهك عندما يتجاوز عدد الـ jobs في الـ queue حدًا معيّنًا.

للبدء، يجب أن تجدول الأمر `queue:monitor` ليعمل [كل دقيقة](/docs/{{version}}/scheduling). يقبل الأمر أسماء الـ queues التي تريد مراقبتها وحد عدد الـ jobs الذي تريده:

```shell
php artisan queue:monitor redis:default,redis:deployments --max=100
```

جدولة هذا الأمر وحدها لا تكفي لإطلاق إشعار ينبّهك إلى أن الـ queue مرهَق. فعندما يصادف الأمر queue يتجاوز عدد الـ jobs فيه الحد الذي حددتَه، سيُعمل dispatch للحدث `Illuminate\Queue\Events\QueueBusy`. ويمكنك الاستماع إلى هذا الحدث (event) داخل `AppServiceProvider` في تطبيقك لإرسال إشعار إليك أو إلى فريق التطوير لديك:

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

عند اختبار الشيفرة التي تعمل dispatch للـ jobs، قد ترغب في توجيه Laravel إلى عدم تنفيذ الـ job نفسه فعليًا، لأن شيفرة الـ job يمكن اختبارها مباشرةً ومنفصلةً عن الشيفرة التي تعمل dispatch له. وبالطبع، لاختبار الـ job نفسه، يمكنك إنشاء نسخة (instance) من الـ job واستدعاء الدالة `handle` مباشرةً في اختبارك.

يمكنك استخدام الدالة `fake` في الـ facade `Queue` لمنع وضع الـ jobs في الـ queue فعليًا. وبعد استدعاء الدالة `fake` في الـ facade `Queue`، يمكنك التأكد من أن التطبيق حاول وضع jobs في الـ queue:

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

يمكنك تمرير closure إلى الدوال `assertPushed` أو `assertNotPushed` أو `assertClosurePushed` أو `assertClosureNotPushed` للتأكد من أن job وُضع في الـ queue يجتاز «اختبار صحة» معيّنًا. وإذا وُضع job واحد على الأقل يجتاز اختبار الصحة المعطى، فسينجح الـ assertion:

```php
use Illuminate\Queue\CallQueuedClosure;

Queue::assertPushed(function (ShipOrder $job) use ($order) {
    return $job->order->id === $order->id;
});

Queue::assertClosurePushed(function (CallQueuedClosure $job) {
    return $job->name === 'validate-order';
});
```

أو يمكنك تمرير مصفوفة (array) بقيم الخصائص (property) المتوقعة بوصفها الوسيط (argument) الثاني إلى `assertPushed` أو `assertNotPushed`، أو بوصفها الوسيط الثالث إلى `assertPushedOn`:

```php
Queue::assertPushed(ShipOrder::class, ['order' => $order]);

Queue::assertPushedOn('shipping', ShipOrder::class, ['order' => $order]);
```

يجب أن تتطابق جميع الخصائص المحددة. وتُقارن القيم بالمساواة الصارمة، بينما تُقارن Eloquent models باستخدام الدالة `is` فيها. وتقبل الدوال `assertDispatched` و`assertNotDispatched` و`assertDispatchedSync` و`assertDispatchedAfterResponse` في الـ facade `Bus` أيضًا مصفوفة بقيم الخصائص المتوقعة بوصفها الوسيط الثاني.

<a name="faking-a-subset-of-jobs"></a>
### عمل fake لبعض الـ jobs فقط

إذا كنت تحتاج فقط إلى عمل fake لـ jobs محددة مع السماح بتنفيذ بقية الـ jobs بصورة طبيعية، فيمكنك تمرير أسماء أصناف (class) الـ jobs التي ينبغي عمل fake لها إلى الدالة `fake`:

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

ويمكنك عمل fake لجميع الـ jobs باستثناء مجموعة محددة منها باستخدام الدالة `except`:

```php
Queue::fake()->except([
    ShipOrder::class,
]);
```

<a name="testing-job-chains"></a>
### اختبار الـ job chains

لاختبار الـ job chains، ستحتاج إلى الاستفادة من إمكانات عمل fake في الـ facade `Bus`. ويمكن استخدام الدالة `assertChained` في الـ facade `Bus` للتأكد من عمل dispatch لـ [chain من الـ jobs](/docs/{{version}}/queues#job-chaining). تقبل الدالة `assertChained` مصفوفة (array) من الـ jobs المرتبطة في chain بوصفها الوسيط (argument) الأول:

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

كما ترى في المثال أعلاه، يمكن أن تكون مصفوفة الـ jobs المرتبطة في chain مصفوفة بأسماء أصناف (class) الـ jobs. ومع ذلك، يمكنك أيضًا تمرير مصفوفة من نسخ (instance) الـ jobs الفعلية. وعند فعل ذلك، سيتأكد Laravel من أن نسخ الـ jobs من الصنف نفسه ولها قيم الخصائص (property) نفسها التي في الـ jobs المرتبطة في chain التي عمل تطبيقك dispatch لها:

```php
Bus::assertChained([
    new ShipOrder,
    new RecordShipment,
    new UpdateInventory,
]);
```

ويمكنك استخدام الدالة `assertDispatchedWithoutChain` للتأكد من أن job وُضع في الـ queue دون chain من الـ jobs:

```php
Bus::assertDispatchedWithoutChain(ShipOrder::class);
```

<a name="testing-chain-modifications"></a>
#### اختبار تعديلات الـ chain

إذا كان job مرتبط في chain [يضيف jobs إلى بداية chain قائم أو نهايته](#adding-jobs-to-the-chain)، فيمكنك استخدام الدالة `assertHasChain` في الـ job للتأكد من أن لدى الـ job الـ chain المتوقع من الـ jobs المتبقية:

```php
$job = new ProcessPodcast;

$job->handle();

$job->assertHasChain([
    new TranscribePodcast,
    new OptimizePodcast,
    new ReleasePodcast,
]);
```

ويمكن استخدام الدالة `assertDoesntHaveChain` للتأكد من أن الـ chain المتبقي للـ job فارغ:

```php
$job->assertDoesntHaveChain();
```

<a name="testing-chained-batches"></a>
#### اختبار الـ batches المرتبطة في chains

إذا كان الـ job chain لديك [يحتوي على batch من الـ jobs](#chains-and-batches)، فيمكنك التأكد من أن الـ batch المرتبط في الـ chain يطابق توقعاتك بإدراج التعريف `Bus::chainedBatch` داخل assertion الـ chain:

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
### اختبار الـ job batches

يمكن استخدام الدالة `assertBatched` في الـ facade `Bus` للتأكد من عمل dispatch لـ [batch من الـ jobs](/docs/{{version}}/queues#job-batching). ويستقبل الـ closure الممرَّر إلى الدالة `assertBatched` نسخة (instance) من `Illuminate\Bus\PendingBatch`، ويمكن استخدامها لفحص الـ jobs داخل الـ batch:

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

ويمكن استخدام الدالة `hasJobs` في الـ batch المعلَّق للتحقق من أن الـ batch يحتوي على الـ jobs المتوقعة. وتقبل الدالة مصفوفة (array) من نسخ الـ jobs أو أسماء الأصناف (class) أو closures:

```php
Bus::assertBatched(function (PendingBatch $batch) {
    return $batch->hasJobs([
        new ProcessCsvRow(row: 1),
        new ProcessCsvRow(row: 2),
        new ProcessCsvRow(row: 3),
    ]);
});
```

وعند استخدام closures، سيستقبل الـ closure نسخة الـ job. وسيُستنتج نوع (type) الـ job المتوقع من النوع المحدَّد (type-hint) في الـ closure:

```php
Bus::assertBatched(function (PendingBatch $batch) {
    return $batch->hasJobs([
        fn (ProcessCsvRow $job) => $job->row === 1,
        fn (ProcessCsvRow $job) => $job->row === 2,
        fn (ProcessCsvRow $job) => $job->row === 3,
    ]);
});
```

وإذا كنت تحتاج فقط إلى التأكد من عمل dispatch لـ job معيّن ضمن batch، فيمكنك استخدام الدالة `assertBatchedJob`. تبحث هذه الدالة في الـ jobs الموجودة في كل batch عمل له dispatch، بما في ذلك الـ jobs داخل الـ chains. وعلى غرار الدالة `assertDispatched`، يمكنك تمرير عدد صحيح (integer) للتأكد من أن الـ job جُمع في batches عددًا معيّنًا من المرات، أو مصفوفة بقيم الخصائص (property) المتوقعة، أو closure يستقبل نسخة الـ job:

```php
Bus::assertBatchedJob(ProcessCsvRow::class, 3);

Bus::assertBatchedJob(ProcessCsvRow::class, ['row' => 1]);

Bus::assertBatchedJob(fn (ProcessCsvRow $job) => $job->row === 2);
```

ويمكنك استخدام الدالة `assertBatchCount` للتأكد من عمل dispatch لعدد معيّن من الـ batches:

```php
Bus::assertBatchCount(3);
```

ويمكنك استخدام `assertNothingBatched` للتأكد من عدم عمل dispatch لأي batches:

```php
Bus::assertNothingBatched();
```

<a name="testing-job-batch-interaction"></a>
#### اختبار التفاعل بين الـ job والـ batch

وبالإضافة إلى ذلك، قد تحتاج أحيانًا إلى اختبار تفاعل job فردي مع الـ batch الذي ينتمي إليه. فعلى سبيل المثال، قد تحتاج إلى اختبار ما إذا كان job ما قد ألغى المعالجة اللاحقة للـ batch الخاص به. ولتحقيق ذلك، تحتاج إلى إسناد fake batch إلى الـ job عبر الدالة `withFakeBatch`. تُرجع الدالة `withFakeBatch` صفًّا (tuple) يحتوي على نسخة (instance) الـ job والـ fake batch:

```php
[$job, $batch] = (new ShipOrder)->withFakeBatch();

$job->handle();

$this->assertTrue($batch->cancelled());
$this->assertEmpty($batch->added);
```

<a name="testing-job-queue-interactions"></a>
### اختبار التفاعل بين الـ job والـ queue

قد تحتاج أحيانًا إلى اختبار أن job موضوعًا في الـ queue [يعيد نفسه إلى الـ queue](#manually-releasing-a-job). أو قد تحتاج إلى اختبار أن الـ job حذف نفسه. يمكنك اختبار تفاعلات الـ queue هذه بإنشاء نسخة (instance) من الـ job واستدعاء الدالة `withFakeQueueInteractions`.

وبمجرد عمل fake لتفاعلات الـ job مع الـ queue، يمكنك استدعاء الدالة `handle` في الـ job. وبعد استدعاء الـ job، تتوفر عدة دوال assertion للتحقق من تفاعلات الـ job مع الـ queue:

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
## أحداث الـ jobs

باستخدام الدالتين `before` و`after` في [الـ facade](/docs/{{version}}/facades) `Queue`، يمكنك تحديد callbacks تُنفَّذ قبل معالجة job موضوع في الـ queue أو بعدها. وهذه الـ callbacks فرصة رائعة لإجراء تسجيل إضافي أو زيادة إحصاءات للوحة معلومات. وعادةً ما يجب أن تستدعي هاتين الدالتين من الدالة `boot` في [الـ service provider](/docs/{{version}}/providers). فعلى سبيل المثال، يمكننا استخدام `AppServiceProvider` المضمَّن مع Laravel:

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

وباستخدام الدالة `looping` في [الـ facade](/docs/{{version}}/facades) `Queue`، يمكنك تحديد callbacks تُنفَّذ قبل أن يحاول الـ worker جلب job من queue. فعلى سبيل المثال، يمكنك تسجيل closure للتراجع (rollback) عن أي transactions تُركت مفتوحة بسبب job فاشل سابق:

```php
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;

Queue::looping(function () {
    while (DB::transactionLevel() > 0) {
        DB::rollBack();
    }
});
```

ويعمل Laravel أيضًا dispatch للحدث (event) `Illuminate\Queue\Events\WorkerIdle` عندما يتعذر على queue worker جلب job من الـ queue:

```php
use Illuminate\Queue\Events\WorkerIdle;
use Illuminate\Support\Facades\Event;

Event::listen(function (WorkerIdle $event) {
    // $event->connectionName
    // $event->queue
    // $event->workerOptions
});
```
