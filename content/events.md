# الأحداث

- [مقدمة](#introduction)
- [توليد الأحداث والـ listeners](#generating-events-and-listeners)
- [تسجيل الأحداث والـ listeners](#registering-events-and-listeners)
    - [اكتشاف الأحداث](#event-discovery)
    - [تسجيل الأحداث يدويًا](#manually-registering-events)
    - [الـ closure listeners](#closure-listeners)
- [تعريف الأحداث](#defining-events)
- [تعريف الـ listeners](#defining-listeners)
- [الـ listeners الخاصة بالأحداث في الـ queue](#queued-event-listeners)
    - [التعامل مع الـ queue يدويًا](#manually-interacting-with-the-queue)
    - [الـ listeners الخاصة بالأحداث في الـ queue والـ database transactions](#queued-event-listeners-and-database-transactions)
    - [الـ middleware الخاصة بالـ listeners في الـ queue](#queued-listener-middleware)
    - [الـ listeners المشفّرة التي تعمل في الـ queue](#encrypted-queued-listeners)
    - [الـ listeners الفريدة للأحداث](#unique-event-listeners)
        - [إبقاء الـ listeners فريدة حتى تبدأ المعالجة](#keeping-listeners-unique-until-processing-begins)
        - [أقفال الـ listeners الفريدة](#unique-listener-locks)
    - [الـ listeners المؤجَّلة بالتجميع للأحداث](#debounced-event-listeners)
    - [معالجة الـ jobs الفاشلة](#handling-failed-jobs)
- [عمل dispatch للأحداث](#dispatching-events)
    - [عمل dispatch للأحداث بعد الـ database transactions](#dispatching-events-after-database-transactions)
    - [تأجيل الأحداث](#deferring-events)
- [الـ subscribers الخاصة بالأحداث](#event-subscribers)
    - [كتابة الـ subscribers الخاصة بالأحداث](#writing-event-subscribers)
    - [تسجيل الـ subscribers الخاصة بالأحداث](#registering-event-subscribers)
- [الاختبار](#testing)
    - [الـ fakes لبعض الأحداث فقط](#faking-a-subset-of-events)
    - [الـ fakes المحدودة النطاق للأحداث](#scoped-event-fakes)

<a name="introduction"></a>
## مقدمة

توفّر الأحداث (event) في Laravel تنفيذًا بسيطًا لنمط الـ observer، وتتيح لك عمل subscribe في الأحداث المختلفة التي تقع داخل تطبيقك والاستماع إليها. تُخزَّن أصناف (class) الأحداث عادةً في المجلد `app/Events`، بينما تُخزَّن الـ listeners الخاصة بها في `app/Listeners`. لا تقلق إن لم تجد هذين المجلدين في تطبيقك، فسيُنشآن لك تلقائيًا عند توليد الأحداث والـ listeners باستخدام أوامر الـ console في Artisan.

تُعدّ الأحداث وسيلة ممتازة لفصل جوانب التطبيق المختلفة بعضها عن بعض، إذ يمكن أن يكون للحدث الواحد عدة listeners لا يعتمد بعضها على بعض. فعلى سبيل المثال، قد ترغب في إرسال إشعار Slack إلى المستخدم كلما شُحن طلبه. وبدلًا من ربط شيفرة معالجة الطلبات بشيفرة إشعارات Slack، يمكنك إطلاق الحدث `App\Events\OrderShipped` ليستقبله listener ويستخدمه لإرسال إشعار Slack.

<a name="generating-events-and-listeners"></a>
## توليد الأحداث والـ listeners

لتوليد الأحداث والـ listeners بسرعة، يمكنك استخدام أمرَي Artisan `make:event` و`make:listener`:

```shell
php artisan make:event PodcastProcessed

php artisan make:listener SendPodcastNotification --event=PodcastProcessed
```

ولمزيد من الراحة، يمكنك أيضًا استدعاء الأمرين `make:event` و`make:listener` دون وسائط (argument) إضافية. وعندئذٍ سيسألك Laravel تلقائيًا عن اسم الصنف (class)، وإذا كنت تنشئ listener فسيسألك أيضًا عن الحدث (event) الذي ينبغي أن يستمع إليه:

```shell
php artisan make:event

php artisan make:listener
```

<a name="registering-events-and-listeners"></a>
## تسجيل الأحداث والـ listeners

<a name="event-discovery"></a>
### اكتشاف الأحداث

افتراضيًا، يعثر Laravel على الـ listeners الخاصة بالأحداث (event) ويسجّلها تلقائيًا بفحص المجلد `Listeners` في تطبيقك. وعندما يجد Laravel أي دالة من دوال الصنف (method) في صنف (class) listener يبدأ اسمها بـ`handle` أو `__invoke`، فإنه يسجّل هذه الدالة بوصفها listener للحدث الذي حُدّد نوعه (type-hint) في توقيع الدالة:

```php
use App\Events\PodcastProcessed;

class SendPodcastNotification
{
    /**
     * Handle the event.
     */
    public function handle(PodcastProcessed $event): void
    {
        // ...
    }
}
```

يمكنك الاستماع إلى عدة أحداث باستخدام الأنواع الاتحادية (union types) في PHP:

```php
/**
 * Handle the event.
 */
public function handle(PodcastProcessed|PodcastPublished $event): void
{
    // ...
}
```

إذا كنت تنوي تخزين الـ listeners في مجلد مختلف أو في عدة مجلدات، فيمكنك توجيه Laravel إلى فحص تلك المجلدات باستخدام الدالة `withEvents` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withEvents(discover: [
    __DIR__.'/../app/Domain/Orders/Listeners',
])
```

ويمكنك فحص عدة مجلدات متشابهة بحثًا عن الـ listeners باستخدام المحرف `*` محرفًا بديلًا (wildcard):

```php
->withEvents(discover: [
    __DIR__.'/../app/Domain/*/Listeners',
])
```

يمكن استخدام الأمر `event:list` لعرض جميع الـ listeners المسجّلة في تطبيقك:

```shell
php artisan event:list
```

<a name="event-discovery-in-production"></a>
#### اكتشاف الأحداث في بيئة الإنتاج

لتسريع تطبيقك، ينبغي أن تحفظ قائمة (manifest) بجميع الـ listeners في تطبيقك في الـ cache باستخدام الأمر `optimize` أو `event:cache` من أوامر Artisan. وعادةً ينبغي تشغيل هذا الأمر ضمن [عملية نشر](/docs/{{version}}/deployment#optimization) تطبيقك. وسيستخدم إطار العمل (framework) هذه القائمة لتسريع عملية تسجيل الأحداث (event). ويمكن استخدام الأمر `event:clear` لحذف الـ cache الخاص بالأحداث.

<a name="dynamic-event-discovery"></a>
#### الاكتشاف الديناميكي للأحداث

للتحكم ديناميكيًا في اكتشاف listener معيّن من عدمه، يمكنك تنفيذ (implement) الواجهة `ShouldBeDiscovered` في صنف (class) الـ listener وتعريف دالة `shouldBeDiscovered` تُرجع قيمة منطقية (boolean). وإذا أرجعت الدالة `false`، فلن يُسجَّل الـ listener أثناء اكتشاف الأحداث (event):

```php
use Illuminate\Contracts\Events\ShouldBeDiscovered;

class SendPodcastNotification implements ShouldBeDiscovered
{
    /**
     * Handle the event.
     */
    public function handle(PodcastProcessed $event): void
    {
        // ...
    }

    /**
     * Determine if the listener should be discovered.
     */
    public static function shouldBeDiscovered(): bool
    {
        return app()->environment('production');
    }
}
```

<a name="manually-registering-events"></a>
### تسجيل الأحداث يدويًا

باستخدام الـ facade `Event`، يمكنك تسجيل الأحداث (event) والـ listeners المقابلة لها يدويًا داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Domain\Orders\Events\PodcastProcessed;
use App\Domain\Orders\Listeners\SendPodcastNotification;
use Illuminate\Support\Facades\Event;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(
        PodcastProcessed::class,
        SendPodcastNotification::class,
    );
}
```

يمكن استخدام الأمر `event:list` لعرض جميع الـ listeners المسجّلة في تطبيقك:

```shell
php artisan event:list
```

<a name="closure-listeners"></a>
### الـ closure listeners

عادةً تُعرَّف الـ listeners أصنافًا (class)، ومع ذلك يمكنك أيضًا تسجيل listeners قائمة على الـ closures يدويًا في الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Events\PodcastProcessed;
use Illuminate\Support\Facades\Event;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(function (PodcastProcessed $event) {
        // ...
    });
}
```

<a name="queueable-anonymous-event-listeners"></a>
#### الـ listeners المجهولة للأحداث القابلة للإضافة إلى الـ queue

عند تسجيل الـ listeners القائمة على الـ closures، يمكنك تغليف الـ closure الخاص بالـ listener بالدالة `Illuminate\Events\queueable` لتوجيه Laravel إلى تنفيذ الـ listener باستخدام [الـ queue](/docs/{{version}}/queues):

```php
use App\Events\PodcastProcessed;
use function Illuminate\Events\queueable;
use Illuminate\Support\Facades\Event;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(queueable(function (PodcastProcessed $event) {
        // ...
    }));
}
```

وكما في الـ jobs في الـ queue، يمكنك استخدام الدوال `onConnection` و`onQueue` و`delay` لتخصيص تنفيذ الـ listener الذي يعمل في الـ queue:

```php
Event::listen(queueable(function (PodcastProcessed $event) {
    // ...
})->onConnection('redis')->onQueue('podcasts')->delay(now()->plus(seconds: 10)));
```

إذا أردت معالجة إخفاقات الـ listeners المجهولة التي تعمل في الـ queue، فيمكنك تمرير closure إلى الدالة `catch` أثناء تعريف الـ listener `queueable`. وسيستقبل هذا الـ closure نسخة (instance) الحدث (event) ونسخة `Throwable` التي تسبّبت في إخفاق الـ listener:

```php
use App\Events\PodcastProcessed;
use function Illuminate\Events\queueable;
use Illuminate\Support\Facades\Event;
use Throwable;

Event::listen(queueable(function (PodcastProcessed $event) {
    // ...
})->catch(function (PodcastProcessed $event, Throwable $e) {
    // The queued listener failed...
}));
```

<a name="wildcard-event-listeners"></a>
#### الـ listeners ذات المحرف البديل للأحداث

يمكنك أيضًا تسجيل الـ listeners باستخدام المحرف `*` معاملًا (parameter) بديلًا (wildcard)، مما يتيح لك التقاط عدة أحداث (event) في الـ listener نفسه. وتستقبل الـ listeners ذات المحرف البديل اسم الحدث وسيطًا (argument) أول، ومصفوفة (array) بيانات الحدث كاملةً وسيطًا ثانيًا:

```php
Event::listen('event.*', function (string $eventName, array $data) {
    // ...
});
```

<a name="defining-events"></a>
## تعريف الأحداث

صنف (class) الحدث (event) هو في جوهره حاوية بيانات تحمل المعلومات المتعلقة بالحدث. فعلى سبيل المثال، لنفترض أن الحدث `App\Events\OrderShipped` يستقبل كائن (object) [Eloquent ORM](/docs/{{version}}/eloquent):

```php
<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderShipped
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * Create a new event instance.
     */
    public function __construct(
        public Order $order,
    ) {}
}
```

كما ترى، لا يحتوي صنف الحدث هذا على أي منطق. فهو حاوية لنسخة `App\Models\Order` التي جرى شراؤها. ويعمل الـ trait `SerializesModels` المستخدم في الحدث serialize لأي Eloquent models بسلاسة إذا جرى serialize لكائن الحدث باستخدام الدالة `serialize` في PHP، كما يحدث عند استخدام [الـ listeners التي تعمل في الـ queue](#queued-event-listeners).

<a name="defining-listeners"></a>
## تعريف الـ listeners

لننتقل الآن إلى الـ listener الخاص بحدث (event) المثال. تستقبل الـ listeners نسخ (instance) الأحداث في الدالة `handle`. وعند استدعاء الأمر `make:listener` مع الخيار `--event`، فإنه يستورد صنف (class) الحدث المناسب تلقائيًا ويحدّد نوع الحدث (type-hint) في الدالة `handle`. وداخل الدالة `handle` يمكنك تنفيذ أي إجراءات لازمة للاستجابة للحدث:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;

class SendShipmentNotification
{
    /**
     * Create the event listener.
     */
    public function __construct() {}

    /**
     * Handle the event.
     */
    public function handle(OrderShipped $event): void
    {
        // Access the order using $event->order...
    }
}
```

> [!NOTE]
> يمكن للـ listeners الخاصة بالأحداث أيضًا أن تحدّد نوع أي dependencies تحتاجها في الـ constructors الخاصة بها. وتُستخرج جميع الـ listeners من الـ [service container](/docs/{{version}}/container) في Laravel، لذا تُحقن الـ dependencies تلقائيًا.

<a name="stopping-the-propagation-of-an-event"></a>
#### إيقاف انتشار الحدث

قد ترغب أحيانًا في إيقاف انتشار الحدث (event) إلى بقية الـ listeners. ويمكنك ذلك بإرجاع `false` من الدالة `handle` في الـ listener.

<a name="queued-event-listeners"></a>
## الـ listeners الخاصة بالأحداث في الـ queue

قد يكون وضع الـ listeners في الـ queue مفيدًا إذا كان الـ listener سينفّذ مهمة بطيئة، كإرسال بريد إلكتروني أو إجراء طلب (request) HTTP. وقبل استخدام الـ listeners التي تعمل في الـ queue، تأكد من [إعداد الـ queue](/docs/{{version}}/queues) وتشغيل الـ queue worker على خادمك (server) أو في بيئة التطوير المحلية.

لتحديد أن الـ listener يجب أن يُضاف إلى الـ queue، أضف الواجهة `ShouldQueue` إلى صنف (class) الـ listener. وتكون هذه الواجهة (interface) مستوردة أصلًا في مساحة الأسماء (namespace) الحالية في الـ listeners التي يولّدها أمر Artisan `make:listener`، فيمكنك استخدامها فورًا:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

هذا كل شيء! الآن، عند عمل dispatch لحدث (event) يعالجه هذا الـ listener، سيضيف الـ event dispatcher الـ listener إلى الـ queue تلقائيًا باستخدام [نظام الـ queues](/docs/{{version}}/queues) في Laravel. وإذا لم تُرمَ أي استثناءات (exception) عند تنفيذ الـ listener بواسطة الـ queue، فسيُحذف الـ job في الـ queue تلقائيًا بعد انتهاء معالجته.

<a name="customizing-the-queue-connection-queue-name"></a>
#### تخصيص اتصال الـ queue واسمه والتأخير

إذا أردت تخصيص اتصال الـ queue أو اسمه أو مدة تأخير الـ listener، فيمكنك استخدام سمات PHP (attribute) `Connection` و`Queue` و`Delay` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\Connection;
use Illuminate\Queue\Attributes\Delay;
use Illuminate\Queue\Attributes\Queue;

#[Connection('sqs')]
#[Queue('listeners')]
#[Delay(60)]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```
وإذا أردت تعريف اتصال الـ queue للـ listener أو اسمه أو تأخيره وقت التشغيل (runtime)، فيمكنك تعريف الدوال `viaConnection` أو `viaQueue` أو `withDelay` في الـ listener:

```php
/**
 * Get the name of the listener's queue connection.
 */
public function viaConnection(): string
{
    return 'sqs';
}

/**
 * Get the name of the listener's queue.
 */
public function viaQueue(): string
{
    return 'listeners';
}

/**
 * Get the number of seconds before the job should be processed.
 */
public function withDelay(OrderShipped $event): int
{
    return $event->highPriority ? 0 : 60;
}
```

وإذا أردت أن تعمل جميع الـ listeners في الـ queue نفسها دون تخصيص كل صنف listener، فيمكنك بدلًا من ذلك [توجيه الـ contract `ShouldQueue` إلى queue](/docs/{{version}}/queues#queue-routing).

<a name="conditionally-queueing-listeners"></a>
#### إضافة الـ listeners إلى الـ queue بشروط

قد تحتاج أحيانًا إلى تحديد ما إذا كان ينبغي إضافة الـ listener إلى الـ queue بناءً على بيانات لا تتوفر إلا وقت التشغيل (runtime). ولتحقيق ذلك، يمكن إضافة الدالة `shouldQueue` إلى الـ listener لتحديد ما إذا كان ينبغي إضافته إلى الـ queue. وإذا أرجعت الدالة `shouldQueue` القيمة `false`، فلن يُضاف الـ listener إلى الـ queue:

```php
<?php

namespace App\Listeners;

use App\Events\OrderCreated;
use Illuminate\Contracts\Queue\ShouldQueue;

class RewardGiftCard implements ShouldQueue
{
    /**
     * Reward a gift card to the customer.
     */
    public function handle(OrderCreated $event): void
    {
        // ...
    }

    /**
     * Determine whether the listener should be queued.
     */
    public function shouldQueue(OrderCreated $event): bool
    {
        return $event->order->subtotal >= 5000;
    }
}
```

<a name="manually-interacting-with-the-queue"></a>
### التعامل مع الـ queue يدويًا

إذا احتجت إلى الوصول يدويًا إلى الدالتين `delete` و`release` في الـ queue job الذي يقوم عليه الـ listener، فيمكنك ذلك باستخدام الـ trait `Illuminate\Queue\InteractsWithQueue`. وهذا الـ trait مستورد افتراضيًا في الـ listeners المولَّدة، ويتيح الوصول إلى هاتين الدالتين:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendShipmentNotification implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event.
     */
    public function handle(OrderShipped $event): void
    {
        if ($condition) {
            $this->release(30);
        }
    }
}
```

<a name="queued-event-listeners-and-database-transactions"></a>
### الـ listeners الخاصة بالأحداث في الـ queue والـ database transactions

عند عمل dispatch للـ listeners التي تعمل في الـ queue داخل الـ database transactions، فقد يعالجها الـ queue قبل اعتماد (commit) الـ database transaction. وعندئذٍ قد لا تنعكس في قاعدة البيانات بعدُ أي تحديثات أجريتها على الـ models أو السجلات أثناء الـ database transaction. وإضافة إلى ذلك، قد لا تكون الـ models أو السجلات التي أُنشئت داخل الـ transaction موجودة في قاعدة البيانات. وإذا كان الـ listener يعتمد على هذه الـ models، فقد تحدث أخطاء غير متوقعة عند معالجة الـ job الذي يعمل dispatch للـ listener الذي يعمل في الـ queue.

إذا كان خيار الإعدادات `after_commit` في اتصال الـ queue لديك مضبوطًا على `false`، فلا يزال بإمكانك تحديد أن listener معيّنًا في الـ queue يجب عمل dispatch له بعد اعتماد جميع الـ database transactions المفتوحة، وذلك بتنفيذ (implement) الواجهة `ShouldQueueAfterCommit` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Queue\InteractsWithQueue;

class SendShipmentNotification implements ShouldQueueAfterCommit
{
    use InteractsWithQueue;
}
```

> [!NOTE]
> لمعرفة المزيد عن طرق التعامل مع هذه المشكلات، يرجى مراجعة التوثيق المتعلق بـ[الـ jobs في الـ queue والـ database transactions](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="queued-listener-middleware"></a>
### الـ middleware الخاصة بالـ listeners في الـ queue

يمكن للـ listeners التي تعمل في الـ queue أيضًا استخدام الـ [middleware الخاصة بالـ jobs](/docs/{{version}}/queues#job-middleware). وتتيح لك الـ job middleware إحاطة تنفيذ الـ listeners التي تعمل في الـ queue بمنطق مخصص، مما يقلّل الـ boilerplate في الـ listeners نفسها. وبعد إنشاء الـ job middleware، يمكن إرفاقها بالـ listener بإرجاعها من الدالة `middleware` في الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use App\Jobs\Middleware\RateLimited;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendShipmentNotification implements ShouldQueue
{
    /**
     * Handle the event.
     */
    public function handle(OrderShipped $event): void
    {
        // Process the event...
    }

    /**
     * Get the middleware the listener should pass through.
     *
     * @return array<int, object>
     */
    public function middleware(OrderShipped $event): array
    {
        return [new RateLimited];
    }
}
```

<a name="encrypted-queued-listeners"></a>
#### الـ listeners المشفّرة التي تعمل في الـ queue

يتيح لك Laravel ضمان خصوصية بيانات الـ listener الذي يعمل في الـ queue وسلامتها عبر [التشفير](/docs/{{version}}/encryption) (encryption). وللبدء، أضف الواجهة `ShouldBeEncrypted` إلى صنف (class) الـ listener. وبعد إضافة هذه الواجهة (interface) إلى الصنف، سيشفّر Laravel الـ listener تلقائيًا قبل دفعه إلى الـ queue:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendShipmentNotification implements ShouldQueue, ShouldBeEncrypted
{
    // ...
}
```

<a name="unique-event-listeners"></a>
### الـ listeners الفريدة للأحداث

> [!WARNING]
> تتطلب الـ listeners الفريدة cache driver يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). وحاليًا تدعم الـ cache drivers `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الـ atomic locks.

قد ترغب أحيانًا في ضمان وجود نسخة (instance) واحدة فقط من listener معيّن في الـ queue في أي وقت. ويمكنك ذلك بتنفيذ (implement) الواجهة `ShouldBeUnique` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\LicenseSaved;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;

class AcquireProductKey implements ShouldQueue, ShouldBeUnique
{
    public function __invoke(LicenseSaved $event): void
    {
        // ...
    }
}
```

في المثال أعلاه، الـ listener `AcquireProductKey` فريد. لذلك لن يُضاف الـ listener إلى الـ queue إذا كانت هناك نسخة أخرى منه في الـ queue لم تنتهِ معالجتها بعد. وهذا يضمن الحصول على مفتاح منتج واحد فقط لكل ترخيص، حتى لو حُفظ الترخيص عدة مرات في تتابع سريع.

وفي بعض الحالات، قد ترغب في تحديد «مفتاح» معيّن يجعل الـ listener فريدًا، أو في تحديد timeout لا يبقى الـ listener بعده فريدًا. ولتحقيق ذلك، يمكنك تعريف الخاصيتين (property) أو الدالتين `uniqueId` و`uniqueFor` في صنف الـ listener. وتستقبل هذه الدوال نسخة الحدث (event)، مما يتيح لك استخدام بيانات الحدث لبناء القيمة المُرجعة:

```php
<?php

namespace App\Listeners;

use App\Events\LicenseSaved;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;

class AcquireProductKey implements ShouldQueue, ShouldBeUnique
{
    /**
     * The number of seconds after which the listener's unique lock will be released.
     *
     * @var int
     */
    public $uniqueFor = 3600;

    public function __invoke(LicenseSaved $event): void
    {
        // ...
    }

    /**
     * Get the unique ID for the listener.
     */
    public function uniqueId(LicenseSaved $event): string
    {
        return 'listener:'.$event->license->id;
    }
}
```

في المثال أعلاه، الـ listener `AcquireProductKey` فريد بحسب معرّف الترخيص. لذلك ستُتجاهل أي عمليات dispatch جديدة لهذا الـ listener تخص الترخيص نفسه إلى أن تنتهي معالجة الـ listener الحالي. وهذا يمنع الحصول على مفاتيح منتج مكررة للترخيص نفسه. وإضافة إلى ذلك، إذا لم يُعالَج الـ listener الحالي خلال ساعة واحدة، فسيُحرَّر القفل الفريد ويمكن إضافة listener آخر بالمفتاح الفريد نفسه إلى الـ queue.

> [!WARNING]
> إذا كان تطبيقك يعمل dispatch للأحداث من عدة خوادم (server) ويب أو containers، فعليك التأكد من أن جميع خوادمك تتصل بخادم الـ cache المركزي نفسه، حتى يتمكن Laravel من أن يحدّد بدقة ما إذا كان الـ listener فريدًا.

<a name="keeping-listeners-unique-until-processing-begins"></a>
#### إبقاء الـ listeners فريدة حتى تبدأ المعالجة

افتراضيًا، يُفتح قفل الـ listeners الفريدة بعد أن تنتهي معالجة الـ listener أو بعد أن تفشل جميع محاولات إعادة تنفيذه. ومع ذلك، قد تكون هناك حالات ترغب فيها في أن يُفتح قفل الـ listener مباشرةً قبل معالجته. ولتحقيق ذلك، ينبغي أن ينفّذ (implement) الـ listener الـ contract `ShouldBeUniqueUntilProcessing` بدلًا من الـ contract `ShouldBeUnique`:

```php
<?php

namespace App\Listeners;

use App\Events\LicenseSaved;
use Illuminate\Contracts\Queue\ShouldBeUniqueUntilProcessing;
use Illuminate\Contracts\Queue\ShouldQueue;

class AcquireProductKey implements ShouldQueue, ShouldBeUniqueUntilProcessing
{
    // ...
}
```

<a name="unique-listener-locks"></a>
#### أقفال الـ listeners الفريدة

خلف الكواليس، عندما يعمل Laravel dispatch لـ listener ينفّذ `ShouldBeUnique`، يحاول Laravel الحصول على [قفل](/docs/{{version}}/cache#atomic-locks) بالمفتاح `uniqueId`. وإذا كان القفل محجوزًا أصلًا، فلا يعمل Laravel dispatch للـ listener. ويُحرَّر هذا القفل عندما تنتهي معالجة الـ listener أو تفشل جميع محاولات إعادة تنفيذه. وافتراضيًا، يستخدم Laravel الـ cache driver الافتراضي للحصول على هذا القفل. ومع ذلك، إذا أردت استخدام driver آخر للحصول على القفل، فيمكنك تعريف الدالة `uniqueVia` التي تُرجع الـ cache driver الذي ينبغي استخدامه:

```php
<?php

namespace App\Listeners;

use App\Events\LicenseSaved;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

class AcquireProductKey implements ShouldQueue, ShouldBeUnique
{
    // ...

    /**
     * Get the cache driver for the unique listener lock.
     */
    public function uniqueVia(LicenseSaved $event): Repository
    {
        return Cache::driver('redis');
    }
}
```

> [!NOTE]
> إذا كنت تحتاج فقط إلى تقييد معالجة الـ listener في الوقت نفسه (concurrent)، فاستخدم بدلًا من ذلك الـ job middleware [WithoutOverlapping](/docs/{{version}}/queues#preventing-job-overlaps).

<a name="debounced-event-listeners"></a>
### الـ listeners المؤجَّلة بالتجميع للأحداث

قد ترغب أحيانًا في معالجة أحدث نسخة (instance) فقط من حدث (event) يتكرر عمل dispatch له خلال فترة قصيرة. ويمكنك ذلك بإضافة سمة PHP (attribute) `DebounceFor` إلى listener يعمل في الـ queue:

```php
<?php

namespace App\Listeners;

use App\Events\ProductUpdated;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\DebounceFor;

#[DebounceFor(30)]
class UpdateProductSearchIndex implements ShouldQueue
{
    /**
     * Handle the event.
     */
    public function handle(ProductUpdated $event): void
    {
        // Update the product's search index...
    }

    /**
     * Get the debounce ID for the listener.
     */
    public function debounceId(ProductUpdated $event): string
    {
        return (string) $event->product->getKey();
    }
}
```

في المثال أعلاه، يؤدي تكرار عمل dispatch لأحداث `ProductUpdated` للمنتج نفسه خلال `30` ثانية إلى تأجيل الـ listener بالتجميع (debounce)، بحيث يُعالَج أحدث حدث فقط. وتُعالَج معرّفات التجميع المختلفة كلٌّ منها على حدة.

وإذا أردت وضع حد أقصى للمدة التي يمكن أن يؤجّل فيها حدثٌ متكرر الـ dispatch تنفيذَ الـ listener، فيمكنك تمرير الوسيط `maxWait` إلى سمة PHP `DebounceFor`:

```php
#[DebounceFor(30, maxWait: 120)]
class UpdateProductSearchIndex implements ShouldQueue
{
    // ...
}
```

ويمكنك تخصيص الـ cache store المستخدم لتتبّع التجميع بتعريف الدالة `debounceVia` في الـ listener. وتستقبل هذه الدالة نسخة الحدث، وينبغي أن تُرجع الـ cache repository:

```php
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

public function debounceVia(ProductUpdated $event): Repository
{
    return Cache::driver('redis');
}
```

لا يمكن الجمع بين الـ listeners المؤجَّلة بالتجميع والـ listeners الفريدة. فلا ينبغي أن ينفّذ (implement) الـ listener الذي يستخدم سمة PHP `DebounceFor` الواجهة `ShouldBeUnique`.

> [!WARNING]
> إذا كان تطبيقك يعمل dispatch للأحداث من عدة خوادم (server) ويب أو containers، فعليك التأكد من أن جميع خوادمك تتصل بخادم الـ cache المركزي نفسه.

<a name="handling-failed-jobs"></a>
### معالجة الـ jobs الفاشلة

قد تفشل أحيانًا الـ listeners الخاصة بالأحداث (event) التي تعمل في الـ queue. فإذا تجاوز الـ listener العدد الأقصى للمحاولات الذي يحدده الـ queue worker، فستُستدعى الدالة `failed` في الـ listener. وتستقبل الدالة `failed` نسخة (instance) الحدث و`Throwable` الذي تسبّب في الفشل:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Throwable;

class SendShipmentNotification implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event.
     */
    public function handle(OrderShipped $event): void
    {
        // ...
    }

    /**
     * Handle a job failure.
     */
    public function failed(OrderShipped $event, Throwable $exception): void
    {
        // ...
    }
}
```

<a name="specifying-queued-listener-maximum-attempts"></a>
#### تحديد العدد الأقصى لمحاولات الـ listener الذي يعمل في الـ queue

إذا كان أحد الـ listeners التي تعمل في الـ queue يواجه خطأً، فلعلك لا تريد أن يظل يعيد المحاولة إلى ما لا نهاية. لذلك يوفّر Laravel عدة طرق لتحديد عدد مرات المحاولة أو المدة التي يمكن خلالها محاولة تنفيذ الـ listener.

يمكنك استخدام سمة PHP (attribute) `Tries` في صنف (class) الـ listener لتحديد عدد المرات التي يمكن فيها محاولة تنفيذ الـ listener قبل اعتباره فاشلًا:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\Tries;
use Illuminate\Queue\InteractsWithQueue;

#[Tries(5)]
class SendShipmentNotification implements ShouldQueue
{
    use InteractsWithQueue;

    // ...
}
```

وبدلًا من تحديد عدد مرات محاولة تنفيذ الـ listener قبل أن يفشل، يمكنك تحديد وقت لا تُجرى بعده أي محاولة أخرى. وهذا يتيح محاولة تنفيذ الـ listener أي عدد من المرات ضمن إطار زمني معيّن. ولتحديد الوقت الذي لا ينبغي بعده محاولة تنفيذ الـ listener، أضف الدالة `retryUntil` إلى صنف الـ listener. وينبغي أن تُرجع هذه الدالة نسخة (instance) من `DateTimeInterface`:

```php
use DateTimeInterface;

/**
 * Determine the time at which the listener should timeout.
 */
public function retryUntil(): DateTimeInterface
{
    return now()->plus(minutes: 5);
}
```

وإذا عُرّف كل من `retryUntil` و`tries`، فإن Laravel يعطي الأولوية للدالة `retryUntil`.

وبدلًا من ذلك، يمكنك تحديد مدة نسبية لإعادة المحاولة باستخدام سمة PHP `RetryFor` في صنف الـ listener:

```php
use Illuminate\Queue\Attributes\RetryFor;

#[RetryFor(minutes: 5)]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

<a name="specifying-queued-listener-backoff"></a>
#### تحديد الـ backoff للـ listener الذي يعمل في الـ queue

إذا أردت ضبط عدد الثواني التي ينتظرها Laravel قبل إعادة محاولة تنفيذ listener واجه استثناءً (exception)، فيمكنك استخدام سمة PHP (attribute) `Backoff` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\Backoff;

#[Backoff(3)]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

وإذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد مدة الـ backoff للـ listener، فيمكنك تعريف الدالة `backoff` في صنف الـ listener:

```php
/**
 * Calculate the number of seconds to wait before retrying the queued listener.
 */
public function backoff(OrderShipped $event): int
{
    return 3;
}
```

ويمكنك بسهولة ضبط الـ backoffs «المتصاعدة أُسّيًا» بإرجاع مصفوفة (array) من قيم الـ backoff من الدالة `backoff`. في هذا المثال، ستكون مدة التأخير ثانية واحدة في إعادة المحاولة الأولى، و5 ثوانٍ في الثانية، و10 ثوانٍ في الثالثة، و10 ثوانٍ في كل إعادة محاولة لاحقة إذا بقيت محاولات أخرى:

```php
/**
 * Calculate the number of seconds to wait before retrying the queued listener.
 *
 * @return list<int>
 */
public function backoff(OrderShipped $event): array
{
    return [1, 5, 10];
}
```

<a name="specifying-queued-listener-max-exceptions"></a>
#### تحديد العدد الأقصى للاستثناءات للـ listener الذي يعمل في الـ queue

قد ترغب أحيانًا في تحديد أن الـ listener الذي يعمل في الـ queue يمكن محاولة تنفيذه مرات كثيرة، لكن ينبغي أن يفشل إذا تسبّب في إعادة المحاولات عددٌ معيّن من الاستثناءات (exception) غير المعالجة (بخلاف إعادته مباشرةً إلى الـ queue بالدالة `release`). ولتحقيق ذلك، يمكنك استخدام سمتَي (attribute) PHP `Tries` و`MaxExceptions` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\MaxExceptions;
use Illuminate\Queue\Attributes\Tries;
use Illuminate\Queue\InteractsWithQueue;

#[Tries(25)]
#[MaxExceptions(3)]
class SendShipmentNotification implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event.
     */
    public function handle(OrderShipped $event): void
    {
        // Process the event...
    }
}
```

في هذا المثال، ستُعاد محاولة تنفيذ الـ listener حتى 25 مرة. ومع ذلك، سيفشل الـ listener إذا رمى ثلاثة استثناءات غير معالجة.

<a name="specifying-queued-listener-timeout"></a>
#### تحديد الـ timeout للـ listener الذي يعمل في الـ queue

غالبًا ما تعرف تقريبًا المدة التي تتوقعها للـ listeners التي تعمل في الـ queue. ولهذا يتيح لك Laravel تحديد قيمة الـ timeout. فإذا استغرقت معالجة الـ listener وقتًا أطول من عدد الثواني المحدد في قيمة الـ timeout، فسيخرج الـ worker الذي يعالج الـ listener بخطأ. ويمكنك تعريف العدد الأقصى للثواني المسموح بها لتشغيل الـ listener باستخدام سمة PHP (attribute) `Timeout` في صنف (class) الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\Timeout;

#[Timeout(120)]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

وإذا أردت الإشارة إلى أن الـ listener ينبغي أن يُعلَّم فاشلًا عند حدوث timeout، فيمكنك استخدام سمة PHP `FailOnTimeout` في صنف الـ listener:

```php
<?php

namespace App\Listeners;

use App\Events\OrderShipped;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\Attributes\FailOnTimeout;

#[FailOnTimeout]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

<a name="dispatching-events"></a>
## عمل dispatch للأحداث

لعمل dispatch لحدث (event)، يمكنك استدعاء الدالة `dispatch` الثابتة (static) في الحدث. وتصبح هذه الدالة متاحة في الحدث بفضل الـ trait `Illuminate\Foundation\Events\Dispatchable`. وأي وسائط (argument) تُمرَّر إلى الدالة `dispatch` تُمرَّر إلى الـ constructor الخاص بالحدث:

```php
<?php

namespace App\Http\Controllers;

use App\Events\OrderShipped;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class OrderShipmentController extends Controller
{
    /**
     * Ship the given order.
     */
    public function store(Request $request): RedirectResponse
    {
        $order = Order::findOrFail($request->order_id);

        // Order shipment logic...

        OrderShipped::dispatch($order);

        return redirect('/orders');
    }
}
```

وإذا أردت عمل dispatch لحدث بشرط، فيمكنك استخدام الدالتين `dispatchIf` و`dispatchUnless`:

```php
OrderShipped::dispatchIf($condition, $order);

OrderShipped::dispatchUnless($condition, $order);
```

> [!NOTE]
> عند الاختبار، قد يكون من المفيد التأكد من عمل dispatch لأحداث معيّنة دون تشغيل الـ listeners الخاصة بها فعليًا. وتجعل [الـ helpers المدمجة للاختبار](#testing) في Laravel ذلك أمرًا في غاية السهولة.

<a name="dispatching-events-after-database-transactions"></a>
### عمل dispatch للأحداث بعد الـ database transactions

قد ترغب أحيانًا في توجيه Laravel إلى عدم عمل dispatch للحدث (event) إلا بعد اعتماد (commit) الـ database transaction النشطة. ولتحقيق ذلك، يمكنك تنفيذ (implement) الواجهة `ShouldDispatchAfterCommit` في صنف (class) الحدث.

وتوجّه هذه الواجهة (interface) Laravel إلى عدم عمل dispatch للحدث حتى تُعتمد الـ database transaction الحالية. وإذا فشلت الـ transaction، فسيُتجاهل الحدث. وإذا لم تكن هناك database transaction جارية عند عمل dispatch للحدث، فسيعمل Laravel dispatch للحدث فورًا:

```php
<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderShipped implements ShouldDispatchAfterCommit
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * Create a new event instance.
     */
    public function __construct(
        public Order $order,
    ) {}
}
```

<a name="deferring-events"></a>
### تأجيل الأحداث

تتيح لك الأحداث (event) المؤجلة تأخير عمل dispatch لأحداث الـ models وتنفيذ الـ listeners الخاصة بالأحداث إلى ما بعد اكتمال كتلة شيفرة معيّنة. وهذا مفيد بصفة خاصة عندما تحتاج إلى التأكد من إنشاء جميع السجلات ذات الصلة قبل تشغيل الـ listeners الخاصة بالأحداث.

ولتأجيل الأحداث، مرّر closure إلى الدالة `Event::defer()`:

```php
use App\Models\User;
use Illuminate\Support\Facades\Event;

Event::defer(function () {
    $user = User::create(['name' => 'Victoria Otwell']);

    $user->posts()->create(['title' => 'My first post!']);
});
```

وسيعمل Laravel dispatch لجميع الأحداث التي تقع داخل الـ closure بعد تنفيذه. وهذا يضمن أن الـ listeners الخاصة بالأحداث تستطيع الوصول إلى جميع السجلات ذات الصلة التي أُنشئت أثناء التنفيذ المؤجل. وإذا وقع استثناء (exception) داخل الـ closure، فلن يعمل Laravel dispatch للأحداث المؤجلة.

ولتأجيل أحداث محددة فقط، مرّر مصفوفة (array) من الأحداث وسيطًا (argument) ثانيًا إلى الدالة `defer`:

```php
use App\Models\User;
use Illuminate\Support\Facades\Event;

Event::defer(function () {
    $user = User::create(['name' => 'Victoria Otwell']);

    $user->posts()->create(['title' => 'My first post!']);
}, ['eloquent.created: '.User::class]);
```

<a name="event-subscribers"></a>
## الـ subscribers الخاصة بالأحداث

<a name="writing-event-subscribers"></a>
### كتابة الـ subscribers الخاصة بالأحداث

الـ subscribers الخاصة بالأحداث هي أصناف (class) يمكنها عمل subscribe في عدة أحداث (event) من داخل صنف الـ subscriber نفسه، مما يتيح لك تعريف عدة معالجات للأحداث (event handler) في صنف واحد. وينبغي أن تعرّف الـ subscribers الدالة `subscribe`، التي تستقبل نسخة (instance) من الـ event dispatcher. ويمكنك استدعاء الدالة `listen` في الـ dispatcher الممرَّر لتسجيل الـ listeners الخاصة بالأحداث:

```php
<?php

namespace App\Listeners;

use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Events\Dispatcher;

class UserEventSubscriber
{
    /**
     * Handle user login events.
     */
    public function handleUserLogin(Login $event): void {}

    /**
     * Handle user logout events.
     */
    public function handleUserLogout(Logout $event): void {}

    /**
     * Register the listeners for the subscriber.
     */
    public function subscribe(Dispatcher $events): void
    {
        $events->listen(
            Login::class,
            [UserEventSubscriber::class, 'handleUserLogin']
        );

        $events->listen(
            Logout::class,
            [UserEventSubscriber::class, 'handleUserLogout']
        );
    }
}
```

وإذا كانت دوال الـ listeners الخاصة بالأحداث معرّفة داخل الـ subscriber نفسه، فقد تجد أنه من الأنسب إرجاع مصفوفة (array) من الأحداث وأسماء الدوال من الدالة `subscribe` في الـ subscriber. وسيحدد Laravel اسم صنف الـ subscriber تلقائيًا عند تسجيل الـ listeners الخاصة بالأحداث:

```php
<?php

namespace App\Listeners;

use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Events\Dispatcher;

class UserEventSubscriber
{
    /**
     * Handle user login events.
     */
    public function handleUserLogin(Login $event): void {}

    /**
     * Handle user logout events.
     */
    public function handleUserLogout(Logout $event): void {}

    /**
     * Register the listeners for the subscriber.
     *
     * @return array<string, string>
     */
    public function subscribe(Dispatcher $events): array
    {
        return [
            Login::class => 'handleUserLogin',
            Logout::class => 'handleUserLogout',
        ];
    }
}
```

<a name="registering-event-subscribers"></a>
### تسجيل الـ subscribers الخاصة بالأحداث

بعد كتابة الـ subscriber، سيسجّل Laravel تلقائيًا دوال المعالجة داخل الـ subscriber إذا اتبعت [اصطلاحات اكتشاف الأحداث](#event-discovery) (event) في Laravel. وبخلاف ذلك، يمكنك تسجيل الـ subscriber يدويًا باستخدام الدالة `subscribe` في الـ facade `Event`. وعادةً ينبغي فعل ذلك داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
<?php

namespace App\Providers;

use App\Listeners\UserEventSubscriber;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Event::subscribe(UserEventSubscriber::class);
    }
}
```

<a name="testing"></a>
## الاختبار

عند اختبار الشيفرة التي تعمل dispatch للأحداث (event)، قد ترغب في توجيه Laravel إلى عدم تنفيذ الـ listeners الخاصة بالحدث فعليًا، لأن شيفرة الـ listener يمكن اختبارها مباشرةً وبمعزل عن الشيفرة التي تعمل dispatch للحدث المقابل. وبالطبع، لاختبار الـ listener نفسه، يمكنك إنشاء نسخة (instance) من الـ listener واستدعاء الدالة `handle` مباشرةً في اختبارك.

وباستخدام الدالة `fake` في الـ facade `Event`، يمكنك منع الـ listeners من التنفيذ، ثم تشغيل الشيفرة قيد الاختبار، ثم التأكد من الأحداث التي عمل تطبيقك dispatch لها باستخدام الدوال `assertDispatched` و`assertNotDispatched` و`assertNothingDispatched`:

```php tab=Pest
<?php

use App\Events\OrderFailedToShip;
use App\Events\OrderShipped;
use Illuminate\Support\Facades\Event;

test('orders can be shipped', function () {
    Event::fake();

    // Perform order shipping...

    // Assert that an event was dispatched...
    Event::assertDispatched(OrderShipped::class);

    // Assert an event was dispatched twice...
    Event::assertDispatched(OrderShipped::class, 2);

    // Assert an event was dispatched once...
    Event::assertDispatchedOnce(OrderShipped::class);

    // Assert an event was not dispatched...
    Event::assertNotDispatched(OrderFailedToShip::class);

    // Assert that no events were dispatched...
    Event::assertNothingDispatched();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Events\OrderFailedToShip;
use App\Events\OrderShipped;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * Test order shipping.
     */
    public function test_orders_can_be_shipped(): void
    {
        Event::fake();

        // Perform order shipping...

        // Assert that an event was dispatched...
        Event::assertDispatched(OrderShipped::class);

        // Assert an event was dispatched twice...
        Event::assertDispatched(OrderShipped::class, 2);

        // Assert an event was dispatched once...
        Event::assertDispatchedOnce(OrderShipped::class);

        // Assert an event was not dispatched...
        Event::assertNotDispatched(OrderFailedToShip::class);

        // Assert that no events were dispatched...
        Event::assertNothingDispatched();
    }
}
```

يمكنك تمرير closure إلى الدالة `assertDispatched` أو `assertNotDispatched` للتأكد من عمل dispatch لحدث يجتاز «اختبار صحة» (truth test) معيّنًا. وإذا عمل التطبيق dispatch لحدث واحد على الأقل يجتاز اختبار الصحة المحدد، فسينجح الـ assertion:

```php
Event::assertDispatched(function (OrderShipped $event) use ($order) {
    return $event->order->id === $order->id;
});
```

وبدلًا من ذلك، يمكنك تمرير مصفوفة (array) من قيم الخصائص (property) المتوقعة وسيطًا (argument) ثانيًا إلى `assertDispatched` أو `assertNotDispatched`:

```php
Event::assertDispatched(OrderShipped::class, ['order' => $order]);
```

يجب أن تتطابق جميع الخصائص المحددة. وتُقارَن القيم بالمساواة الصارمة، بينما تُقارَن الـ Eloquent models باستخدام الدالة `is` فيها.

وإذا أردت ببساطة التأكد من أن listener يستمع إلى حدث معيّن، فيمكنك استخدام الدالة `assertListening`:

```php
Event::assertListening(
    OrderShipped::class,
    SendShipmentNotification::class
);
```

> [!WARNING]
> بعد استدعاء `Event::fake()`، لن يُنفَّذ أي listener خاص بالأحداث. لذا، إذا كانت اختباراتك تستخدم الـ model factories التي تعتمد على الأحداث، كإنشاء UUID أثناء الحدث `creating` للـ model، فعليك استدعاء `Event::fake()` **بعد** استخدام الـ factories.

<a name="faking-a-subset-of-events"></a>
### الـ fakes لبعض الأحداث فقط

إذا أردت عمل fake للـ listeners الخاصة بمجموعة محددة من الأحداث (event) فقط، فيمكنك تمريرها إلى الدالة `fake` أو `fakeFor`:

```php tab=Pest
test('orders can be processed', function () {
    Event::fake([
        OrderCreated::class,
    ]);

    $order = Order::factory()->create();

    Event::assertDispatched(OrderCreated::class);

    // Other events are dispatched as normal...
    $order->update([
        // ...
    ]);
});
```

```php tab=PHPUnit
/**
 * Test order process.
 */
public function test_orders_can_be_processed(): void
{
    Event::fake([
        OrderCreated::class,
    ]);

    $order = Order::factory()->create();

    Event::assertDispatched(OrderCreated::class);

    // Other events are dispatched as normal...
    $order->update([
        // ...
    ]);
}
```

ويمكنك عمل fake لجميع الأحداث باستثناء مجموعة محددة منها باستخدام الدالة `except`:

```php
Event::fake()->except([
    OrderCreated::class,
]);
```

<a name="scoped-event-fakes"></a>
### الـ fakes المحدودة النطاق للأحداث

إذا أردت عمل fake للـ listeners الخاصة بالأحداث (event) في جزء من اختبارك فقط، فيمكنك استخدام الدالة `fakeFor`:

```php tab=Pest
<?php

use App\Events\OrderCreated;
use App\Models\Order;
use Illuminate\Support\Facades\Event;

test('orders can be processed', function () {
    $order = Event::fakeFor(function () {
        $order = Order::factory()->create();

        Event::assertDispatched(OrderCreated::class);

        return $order;
    });

    // Events are dispatched as normal and observers will run...
    $order->update([
        // ...
    ]);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Events\OrderCreated;
use App\Models\Order;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * Test order process.
     */
    public function test_orders_can_be_processed(): void
    {
        $order = Event::fakeFor(function () {
            $order = Order::factory()->create();

            Event::assertDispatched(OrderCreated::class);

            return $order;
        });

        // Events are dispatched as normal and observers will run...
        $order->update([
            // ...
        ]);
    }
}
```
