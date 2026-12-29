# الأحداث

- [مقدمة](#introduction)
- [توليد الأحداث والمستمعات](#generating-events-and-listeners)
- [تسجيل الأحداث والمستمعات](#registering-events-and-listeners)
    - [اكتشاف الأحداث](#event-discovery)
    - [تسجيل الأحداث يدويًا](#manually-registering-events)
    - [مستمعات الدوال المغلقة](#closure-listeners)
- [تعريف الأحداث](#defining-events)
- [تعريف المستمعات](#defining-listeners)
- [مستمعات الأحداث في قائمة الانتظار](#queued-event-listeners)
    - [التعامل مع قائمة الانتظار يدويًا](#manually-interacting-with-the-queue)
    - [مستمعات الأحداث في قائمة الانتظار ومعاملات قاعدة البيانات](#queued-event-listeners-and-database-transactions)
    - [البرمجيات الوسيطة للمستمعات في قائمة الانتظار](#queued-listener-middleware)
    - [المستمعات المشفّرة في قائمة الانتظار](#encrypted-queued-listeners)
    - [مستمعات الأحداث الفريدة](#unique-event-listeners)
        - [إبقاء المستمعات فريدة حتى تبدأ المعالجة](#keeping-listeners-unique-until-processing-begins)
        - [أقفال المستمعات الفريدة](#unique-listener-locks)
    - [مستمعات الأحداث المؤجَّلة بالتجميع](#debounced-event-listeners)
    - [معالجة المهام الفاشلة](#handling-failed-jobs)
- [إطلاق الأحداث](#dispatching-events)
    - [إطلاق الأحداث بعد معاملات قاعدة البيانات](#dispatching-events-after-database-transactions)
    - [تأجيل الأحداث](#deferring-events)
- [مشتركو الأحداث](#event-subscribers)
    - [كتابة مشتركي الأحداث](#writing-event-subscribers)
    - [تسجيل مشتركي الأحداث](#registering-event-subscribers)
- [الاختبار](#testing)
    - [البدائل الوهمية لبعض الأحداث فقط](#faking-a-subset-of-events)
    - [البدائل الوهمية المحدودة النطاق للأحداث](#scoped-event-fakes)

<a name="introduction"></a>
## مقدمة

توفّر الأحداث (events) في Laravel تنفيذًا بسيطًا لنمط المراقب (observer pattern)، وتتيح لك الاشتراك في الأحداث المختلفة التي تقع داخل تطبيقك والاستماع إليها. تُخزَّن أصناف الأحداث عادةً في المجلد `app/Events`، بينما تُخزَّن مستمعاتها (listeners) في `app/Listeners`. لا تقلق إن لم تجد هذين المجلدين في تطبيقك، فسيُنشآن لك تلقائيًا عند توليد الأحداث والمستمعات باستخدام أوامر Artisan.

تُعدّ الأحداث وسيلة ممتازة لفصل جوانب التطبيق المختلفة بعضها عن بعض، إذ يمكن أن يكون للحدث الواحد عدة مستمعات لا يعتمد بعضها على بعض. فعلى سبيل المثال، قد ترغب في إرسال إشعار Slack إلى المستخدم كلما شُحن طلبه. وبدلًا من ربط شيفرة معالجة الطلبات بشيفرة إشعارات Slack، يمكنك إطلاق الحدث `App\Events\OrderShipped` ليستقبله مستمع ويستخدمه لإرسال إشعار Slack.

<a name="generating-events-and-listeners"></a>
## توليد الأحداث والمستمعات

لتوليد الأحداث والمستمعات بسرعة، يمكنك استخدام أمرَي Artisan `make:event` و`make:listener`:

```shell
php artisan make:event PodcastProcessed

php artisan make:listener SendPodcastNotification --event=PodcastProcessed
```

ولمزيد من الراحة، يمكنك أيضًا استدعاء الأمرين `make:event` و`make:listener` دون وسائط إضافية. وعندئذٍ سيسألك Laravel تلقائيًا عن اسم الصنف، وإذا كنت تنشئ مستمعًا فسيسألك أيضًا عن الحدث الذي ينبغي أن يستمع إليه:

```shell
php artisan make:event

php artisan make:listener
```

<a name="registering-events-and-listeners"></a>
## تسجيل الأحداث والمستمعات

<a name="event-discovery"></a>
### اكتشاف الأحداث

افتراضيًا، يعثر Laravel على مستمعات الأحداث ويسجّلها تلقائيًا بفحص المجلد `Listeners` في تطبيقك. وعندما يجد Laravel أي تابع في صنف مستمع يبدأ اسمه بـ`handle` أو `__invoke`، فإنه يسجّل هذا التابع مستمعًا للحدث الذي حُدّد نوعه (type-hint) في توقيع التابع:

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

إذا كنت تنوي تخزين مستمعاتك في مجلد مختلف أو في عدة مجلدات، فيمكنك توجيه Laravel إلى فحص تلك المجلدات باستخدام التابع `withEvents` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withEvents(discover: [
    __DIR__.'/../app/Domain/Orders/Listeners',
])
```

ويمكنك فحص عدة مجلدات متشابهة بحثًا عن المستمعات باستخدام المحرف `*` محرفًا بديلًا (wildcard):

```php
->withEvents(discover: [
    __DIR__.'/../app/Domain/*/Listeners',
])
```

يمكن استخدام الأمر `event:list` لعرض جميع المستمعات المسجّلة في تطبيقك:

```shell
php artisan event:list
```

<a name="event-discovery-in-production"></a>
#### اكتشاف الأحداث في بيئة الإنتاج

لتسريع تطبيقك، ينبغي أن تخزّن مؤقتًا قائمة (manifest) بجميع مستمعات تطبيقك باستخدام الأمر `optimize` أو `event:cache` من أوامر Artisan. وعادةً ينبغي تشغيل هذا الأمر ضمن [عملية نشر](/docs/{{version}}/deployment#optimization) تطبيقك. وسيستخدم إطار العمل (framework) هذه القائمة لتسريع عملية تسجيل الأحداث. ويمكن استخدام الأمر `event:clear` لحذف ذاكرة التخزين المؤقت للأحداث.

<a name="dynamic-event-discovery"></a>
#### الاكتشاف الديناميكي للأحداث

للتحكم ديناميكيًا في اكتشاف مستمع معيّن من عدمه، يمكنك تنفيذ الواجهة (interface) `ShouldBeDiscovered` في صنف المستمع وتعريف تابع `shouldBeDiscovered` يُرجع قيمة منطقية. وإذا أرجع التابع `false`، فلن يُسجَّل المستمع أثناء اكتشاف الأحداث:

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

باستخدام الواجهة الساكنة (facade) `Event`، يمكنك تسجيل الأحداث ومستمعاتها المقابلة يدويًا داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

يمكن استخدام الأمر `event:list` لعرض جميع المستمعات المسجّلة في تطبيقك:

```shell
php artisan event:list
```

<a name="closure-listeners"></a>
### مستمعات الدوال المغلقة

عادةً تُعرَّف المستمعات أصنافًا، ومع ذلك يمكنك أيضًا تسجيل مستمعات قائمة على الدوال المغلقة (closures) يدويًا في التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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
#### مستمعات الأحداث المجهولة القابلة للإضافة إلى قائمة الانتظار

عند تسجيل مستمعات قائمة على الدوال المغلقة، يمكنك تغليف الدالة المغلقة للمستمع بالدالة `Illuminate\Events\queueable` لتوجيه Laravel إلى تنفيذ المستمع باستخدام [قائمة الانتظار](/docs/{{version}}/queues) (queue):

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

وكما في المهام (jobs) المُضافة إلى قائمة الانتظار، يمكنك استخدام التوابع `onConnection` و`onQueue` و`delay` لتخصيص تنفيذ المستمع المُضاف إلى قائمة الانتظار:

```php
Event::listen(queueable(function (PodcastProcessed $event) {
    // ...
})->onConnection('redis')->onQueue('podcasts')->delay(now()->plus(seconds: 10)));
```

إذا أردت معالجة إخفاقات المستمعات المجهولة المُضافة إلى قائمة الانتظار، فيمكنك تمرير دالة مغلقة إلى التابع `catch` أثناء تعريف المستمع `queueable`. وستستقبل هذه الدالة نسخة الحدث ونسخة `Throwable` التي تسبّبت في إخفاق المستمع:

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
#### مستمعات الأحداث ذات المحرف البديل

يمكنك أيضًا تسجيل المستمعات باستخدام المحرف `*` معاملًا بديلًا (wildcard)، مما يتيح لك التقاط عدة أحداث في المستمع نفسه. وتستقبل المستمعات ذات المحرف البديل اسم الحدث وسيطًا أول، ومصفوفة بيانات الحدث كاملةً وسيطًا ثانيًا:

```php
Event::listen('event.*', function (string $eventName, array $data) {
    // ...
});
```

<a name="defining-events"></a>
## تعريف الأحداث

صنف الحدث هو في جوهره حاوية بيانات تحمل المعلومات المتعلقة بالحدث. فعلى سبيل المثال، لنفترض أن الحدث `App\Events\OrderShipped` يستقبل كائن [Eloquent ORM](/docs/{{version}}/eloquent):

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

كما ترى، لا يحتوي صنف الحدث هذا على أي منطق. فهو حاوية لنسخة `App\Models\Order` التي جرى شراؤها. وتُسلسل (serialize) السمة (trait) `SerializesModels` المستخدمة في الحدث أي نماذج Eloquent بسلاسة إذا سُلسل كائن الحدث باستخدام الدالة `serialize` في PHP، كما يحدث عند استخدام [المستمعات المُضافة إلى قائمة الانتظار](#queued-event-listeners).

<a name="defining-listeners"></a>
## تعريف المستمعات

لننتقل الآن إلى المستمع الخاص بحدث المثال. تستقبل المستمعات نسخ الأحداث في التابع `handle`. وعند استدعاء الأمر `make:listener` مع الخيار `--event`، فإنه يستورد صنف الحدث المناسب تلقائيًا ويحدّد نوع الحدث (type-hint) في التابع `handle`. وداخل التابع `handle` يمكنك تنفيذ أي إجراءات لازمة للاستجابة للحدث:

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
> يمكن لمستمعات الأحداث أيضًا أن تحدّد نوع أي تبعيات (dependencies) تحتاجها في دوالها البانية (constructors). وتُستخرج جميع مستمعات الأحداث عبر [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel، لذا تُحقن التبعيات تلقائيًا.

<a name="stopping-the-propagation-of-an-event"></a>
#### إيقاف انتشار الحدث

قد ترغب أحيانًا في إيقاف انتشار الحدث إلى بقية المستمعات. ويمكنك ذلك بإرجاع `false` من التابع `handle` في المستمع.

<a name="queued-event-listeners"></a>
## مستمعات الأحداث في قائمة الانتظار

قد يكون وضع المستمعات في قائمة الانتظار مفيدًا إذا كان المستمع سينفّذ مهمة بطيئة، كإرسال بريد إلكتروني أو إجراء طلب HTTP. وقبل استخدام المستمعات في قائمة الانتظار، تأكد من [إعداد قائمة الانتظار](/docs/{{version}}/queues) وتشغيل عامل (worker) لقائمة الانتظار على خادمك أو في بيئة التطوير المحلية.

لتحديد أن المستمع يجب أن يُضاف إلى قائمة الانتظار، أضف الواجهة `ShouldQueue` إلى صنف المستمع. وتكون هذه الواجهة مستوردة أصلًا في مساحة الأسماء (namespace) الحالية في المستمعات التي يولّدها أمر Artisan `make:listener`، فيمكنك استخدامها فورًا:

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

هذا كل شيء! الآن، عندما يُطلَق حدث يعالجه هذا المستمع، سيضيف مُطلِق الأحداث (event dispatcher) المستمع إلى قائمة الانتظار تلقائيًا باستخدام [نظام قوائم الانتظار](/docs/{{version}}/queues) في Laravel. وإذا لم تُرمَ أي استثناءات عند تنفيذ المستمع بواسطة قائمة الانتظار، فستُحذف المهمة تلقائيًا من القائمة بعد انتهاء معالجتها.

<a name="customizing-the-queue-connection-queue-name"></a>
#### تخصيص اتصال قائمة الانتظار واسمها والتأخير

إذا أردت تخصيص اتصال قائمة الانتظار أو اسمها أو مدة تأخير المستمع، فيمكنك استخدام سمات PHP (attributes) `Connection` و`Queue` و`Delay` في صنف المستمع:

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
وإذا أردت تعريف اتصال قائمة الانتظار للمستمع أو اسمها أو تأخيره وقت التشغيل، فيمكنك تعريف التوابع `viaConnection` أو `viaQueue` أو `withDelay` في المستمع:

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

وإذا أردت أن تستخدم جميع مستمعاتك المُضافة إلى قائمة الانتظار القائمة نفسها دون تخصيص كل صنف مستمع، فيمكنك بدلًا من ذلك [توجيه العقد `ShouldQueue` إلى قائمة انتظار](/docs/{{version}}/queues#queue-routing).

<a name="conditionally-queueing-listeners"></a>
#### إضافة المستمعات إلى قائمة الانتظار بشروط

قد تحتاج أحيانًا إلى تحديد ما إذا كان ينبغي إضافة المستمع إلى قائمة الانتظار بناءً على بيانات لا تتوفر إلا وقت التشغيل. ولتحقيق ذلك، يمكن إضافة التابع `shouldQueue` إلى المستمع لتحديد ما إذا كان ينبغي إضافته إلى قائمة الانتظار. وإذا أرجع التابع `shouldQueue` القيمة `false`، فلن يُضاف المستمع إلى قائمة الانتظار:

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
### التعامل مع قائمة الانتظار يدويًا

إذا احتجت إلى الوصول يدويًا إلى التابعين `delete` و`release` في مهمة قائمة الانتظار التي يقوم عليها المستمع، فيمكنك ذلك باستخدام السمة (trait) `Illuminate\Queue\InteractsWithQueue`. وتكون هذه السمة (trait) مستوردة افتراضيًا في المستمعات المولَّدة، وتتيح الوصول إلى هذين التابعين:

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
### مستمعات الأحداث في قائمة الانتظار ومعاملات قاعدة البيانات

عندما تُرسَل المستمعات إلى قائمة الانتظار داخل معاملات (transactions) قاعدة البيانات، فقد تعالجها قائمة الانتظار قبل أن تُعتمد المعاملة (commit). وعندئذٍ قد لا تنعكس في قاعدة البيانات بعدُ أي تحديثات أجريتها على النماذج أو السجلات أثناء المعاملة. وإضافة إلى ذلك، قد لا تكون النماذج أو السجلات التي أُنشئت داخل المعاملة موجودة في قاعدة البيانات. وإذا كان المستمع يعتمد على هذه النماذج، فقد تحدث أخطاء غير متوقعة عند معالجة المهمة التي ترسل المستمع إلى قائمة الانتظار.

إذا كان خيار الإعدادات `after_commit` في اتصال قائمة الانتظار لديك مضبوطًا على `false`، فلا يزال بإمكانك تحديد أن مستمعًا معيّنًا في قائمة الانتظار يجب إرساله بعد اعتماد جميع معاملات قاعدة البيانات المفتوحة، وذلك بتنفيذ الواجهة `ShouldQueueAfterCommit` في صنف المستمع:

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
> لمعرفة المزيد عن طرق التعامل مع هذه المشكلات، يرجى مراجعة التوثيق المتعلق بـ[المهام في قائمة الانتظار ومعاملات قاعدة البيانات](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="queued-listener-middleware"></a>
### البرمجيات الوسيطة للمستمعات في قائمة الانتظار

يمكن للمستمعات في قائمة الانتظار أيضًا استخدام [البرمجيات الوسيطة للمهام](/docs/{{version}}/queues#job-middleware) (job middleware). وتتيح لك البرمجيات الوسيطة للمهام إحاطة تنفيذ المستمعات في قائمة الانتظار بمنطق مخصص، مما يقلّل الشيفرة المتكررة في المستمعات نفسها. وبعد إنشاء البرمجية الوسيطة للمهام، يمكن إرفاقها بالمستمع بإرجاعها من التابع `middleware` في المستمع:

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
#### المستمعات المشفّرة في قائمة الانتظار

يتيح لك Laravel ضمان خصوصية بيانات المستمع في قائمة الانتظار وسلامتها عبر [التشفير](/docs/{{version}}/encryption). وللبدء، أضف الواجهة `ShouldBeEncrypted` إلى صنف المستمع. وبعد إضافة هذه الواجهة إلى الصنف، سيشفّر Laravel المستمع تلقائيًا قبل دفعه إلى قائمة الانتظار:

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
### مستمعات الأحداث الفريدة

> [!WARNING]
> تتطلب المستمعات الفريدة مشغّل (driver) ذاكرة تخزين مؤقت يدعم [الأقفال](/docs/{{version}}/cache#atomic-locks). وحاليًا تدعم مشغّلات ذاكرة التخزين المؤقت `memcached` و`redis` و`dynamodb` و`database` و`file` و`array` الأقفال الذرّية (atomic locks).

قد ترغب أحيانًا في ضمان وجود نسخة واحدة فقط من مستمع معيّن في قائمة الانتظار في أي وقت. ويمكنك ذلك بتنفيذ الواجهة `ShouldBeUnique` في صنف المستمع:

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

في المثال أعلاه، المستمع `AcquireProductKey` فريد. لذلك لن يُضاف المستمع إلى قائمة الانتظار إذا كانت هناك نسخة أخرى منه في القائمة لم تنتهِ معالجتها بعد. وهذا يضمن الحصول على مفتاح منتج واحد فقط لكل ترخيص، حتى لو حُفظ الترخيص عدة مرات في تتابع سريع.

وفي بعض الحالات، قد ترغب في تحديد «مفتاح» معيّن يجعل المستمع فريدًا، أو في تحديد مهلة (timeout) لا يبقى المستمع بعدها فريدًا. ولتحقيق ذلك، يمكنك تعريف الخاصيتين أو التابعين `uniqueId` و`uniqueFor` في صنف المستمع. وتستقبل هذه التوابع نسخة الحدث، مما يتيح لك استخدام بيانات الحدث لبناء القيمة المُرجعة:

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

في المثال أعلاه، المستمع `AcquireProductKey` فريد بحسب معرّف الترخيص. لذلك ستُتجاهل أي عمليات إرسال جديدة لهذا المستمع تخص الترخيص نفسه إلى أن تنتهي معالجة المستمع الحالي. وهذا يمنع الحصول على مفاتيح منتج مكررة للترخيص نفسه. وإضافة إلى ذلك، إذا لم يُعالَج المستمع الحالي خلال ساعة واحدة، فسيُحرَّر القفل الفريد ويمكن إضافة مستمع آخر بالمفتاح الفريد نفسه إلى قائمة الانتظار.

> [!WARNING]
> إذا كان تطبيقك يطلق الأحداث من عدة خوادم ويب أو حاويات (containers)، فعليك التأكد من أن جميع خوادمك تتصل بخادم ذاكرة التخزين المؤقت المركزي نفسه، حتى يتمكن Laravel من أن يحدّد بدقة ما إذا كان المستمع فريدًا.

<a name="keeping-listeners-unique-until-processing-begins"></a>
#### إبقاء المستمعات فريدة حتى تبدأ المعالجة

افتراضيًا، يُفتح قفل المستمعات الفريدة بعد أن تنتهي معالجة المستمع أو بعد أن تفشل جميع محاولات إعادة تنفيذه. ومع ذلك، قد تكون هناك حالات ترغب فيها في أن يُفتح قفل المستمع مباشرةً قبل معالجته. ولتحقيق ذلك، ينبغي أن ينفّذ المستمع العقد `ShouldBeUniqueUntilProcessing` بدلًا من العقد `ShouldBeUnique`:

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
#### أقفال المستمعات الفريدة

خلف الكواليس، عندما يُرسَل مستمع ينفّذ `ShouldBeUnique`، يحاول Laravel الحصول على [قفل](/docs/{{version}}/cache#atomic-locks) بالمفتاح `uniqueId`. وإذا كان القفل محجوزًا أصلًا، فلا يُرسَل المستمع. ويُحرَّر هذا القفل عندما تنتهي معالجة المستمع أو تفشل جميع محاولات إعادة تنفيذه. وافتراضيًا، يستخدم Laravel مشغّل ذاكرة التخزين المؤقت الافتراضي للحصول على هذا القفل. ومع ذلك، إذا أردت استخدام مشغّل آخر للحصول على القفل، فيمكنك تعريف التابع `uniqueVia` الذي يُرجع مشغّل ذاكرة التخزين المؤقت الذي ينبغي استخدامه:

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
> إذا كنت تحتاج فقط إلى تقييد معالجة المستمع بالتزامن (concurrently)، فاستخدم بدلًا من ذلك البرمجية الوسيطة للمهام [WithoutOverlapping](/docs/{{version}}/queues#preventing-job-overlaps).

<a name="debounced-event-listeners"></a>
### مستمعات الأحداث المؤجَّلة بالتجميع

قد ترغب أحيانًا في معالجة أحدث نسخة فقط من حدث يُطلَق مرارًا خلال فترة قصيرة. ويمكنك ذلك بإضافة سمة PHP `DebounceFor` إلى مستمع في قائمة الانتظار:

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

في المثال أعلاه، يؤدي إطلاق أحداث `ProductUpdated` مرارًا للمنتج نفسه خلال `30` ثانية إلى تأجيل المستمع بالتجميع (debounce)، بحيث يُعالَج أحدث حدث فقط. وتُعالَج معرّفات التجميع المختلفة كلٌّ منها على حدة.

وإذا أردت وضع حد أقصى للمدة التي يمكن أن يؤجّل فيها حدثٌ متكرر الإطلاق تنفيذَ المستمع، فيمكنك تمرير الوسيط `maxWait` إلى سمة PHP `DebounceFor`:

```php
#[DebounceFor(30, maxWait: 120)]
class UpdateProductSearchIndex implements ShouldQueue
{
    // ...
}
```

ويمكنك تخصيص مخزن (store) ذاكرة التخزين المؤقت المستخدم لتتبّع التجميع بتعريف التابع `debounceVia` في المستمع. ويستقبل التابع نسخة الحدث، وينبغي أن يُرجع مستودع تخزين مؤقت (cache repository):

```php
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

public function debounceVia(ProductUpdated $event): Repository
{
    return Cache::driver('redis');
}
```

لا يمكن الجمع بين المستمعات المؤجَّلة بالتجميع والمستمعات الفريدة. فلا ينبغي أن ينفّذ المستمع الذي يستخدم سمة PHP `DebounceFor` الواجهة `ShouldBeUnique`.

> [!WARNING]
> إذا كان تطبيقك يطلق الأحداث من عدة خوادم ويب أو حاويات، فعليك التأكد من أن جميع خوادمك تتصل بخادم ذاكرة التخزين المؤقت المركزي نفسه.

<a name="handling-failed-jobs"></a>
### معالجة المهام الفاشلة

قد تفشل أحيانًا مستمعات الأحداث في قائمة الانتظار. فإذا تجاوز المستمع العدد الأقصى للمحاولات الذي يحدده عامل قائمة الانتظار، فسيُستدعى التابع `failed` في المستمع. ويستقبل التابع `failed` نسخة الحدث و`Throwable` الذي تسبّب في الفشل:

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
#### تحديد العدد الأقصى لمحاولات المستمع في قائمة الانتظار

إذا كان أحد مستمعاتك في قائمة الانتظار يواجه خطأً، فلعلك لا تريد أن يظل يعيد المحاولة إلى ما لا نهاية. لذلك يوفّر Laravel عدة طرق لتحديد عدد مرات المحاولة أو المدة التي يمكن خلالها محاولة تنفيذ المستمع.

يمكنك استخدام سمة PHP `Tries` في صنف المستمع لتحديد عدد المرات التي يمكن فيها محاولة تنفيذ المستمع قبل اعتباره فاشلًا:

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

وبدلًا من تحديد عدد مرات محاولة تنفيذ المستمع قبل أن يفشل، يمكنك تحديد وقت لا تُجرى بعده أي محاولة أخرى. وهذا يتيح محاولة تنفيذ المستمع أي عدد من المرات ضمن إطار زمني معيّن. ولتحديد الوقت الذي لا ينبغي بعده محاولة تنفيذ المستمع، أضف التابع `retryUntil` إلى صنف المستمع. وينبغي أن يُرجع هذا التابع نسخة من `DateTimeInterface`:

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

وإذا عُرّف كل من `retryUntil` و`tries`، فإن Laravel يعطي الأولوية للتابع `retryUntil`.

وبدلًا من ذلك، يمكنك تحديد مدة نسبية لإعادة المحاولة باستخدام سمة PHP `RetryFor` في صنف المستمع:

```php
use Illuminate\Queue\Attributes\RetryFor;

#[RetryFor(minutes: 5)]
class SendShipmentNotification implements ShouldQueue
{
    // ...
}
```

<a name="specifying-queued-listener-backoff"></a>
#### تحديد مهلة التراجع (backoff) للمستمع في قائمة الانتظار

إذا أردت ضبط عدد الثواني التي ينتظرها Laravel قبل إعادة محاولة تنفيذ مستمع واجه استثناءً، فيمكنك استخدام سمة PHP `Backoff` في صنف المستمع:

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

وإذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد مدة التراجع للمستمع، فيمكنك تعريف التابع `backoff` في صنف المستمع:

```php
/**
 * Calculate the number of seconds to wait before retrying the queued listener.
 */
public function backoff(OrderShipped $event): int
{
    return 3;
}
```

ويمكنك بسهولة ضبط مهل تراجع «متصاعدة أُسّيًا» بإرجاع مصفوفة من قيم التراجع من التابع `backoff`. في هذا المثال، ستكون مدة التأخير ثانية واحدة في إعادة المحاولة الأولى، و5 ثوانٍ في الثانية، و10 ثوانٍ في الثالثة، و10 ثوانٍ في كل إعادة محاولة لاحقة إذا بقيت محاولات أخرى:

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
#### تحديد العدد الأقصى للاستثناءات للمستمع في قائمة الانتظار

قد ترغب أحيانًا في تحديد أن المستمع في قائمة الانتظار يمكن محاولة تنفيذه مرات كثيرة، لكن ينبغي أن يفشل إذا تسبّب في إعادة المحاولات عددٌ معيّن من الاستثناءات غير المعالجة (بخلاف إعادته مباشرةً إلى قائمة الانتظار بالتابع `release`). ولتحقيق ذلك، يمكنك استخدام سمتَي PHP `Tries` و`MaxExceptions` في صنف المستمع:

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

في هذا المثال، ستُعاد محاولة تنفيذ المستمع حتى 25 مرة. ومع ذلك، سيفشل المستمع إذا رمى ثلاثة استثناءات غير معالجة.

<a name="specifying-queued-listener-timeout"></a>
#### تحديد مهلة المستمع في قائمة الانتظار

غالبًا ما تعرف تقريبًا المدة التي تتوقعها لمستمعاتك في قائمة الانتظار. ولهذا يتيح لك Laravel تحديد قيمة «مهلة» (timeout). فإذا استغرقت معالجة المستمع وقتًا أطول من عدد الثواني المحدد في المهلة، فسيخرج العامل الذي يعالج المستمع بخطأ. ويمكنك تعريف العدد الأقصى للثواني المسموح بها لتشغيل المستمع باستخدام سمة PHP `Timeout` في صنف المستمع:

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

وإذا أردت الإشارة إلى أن المستمع ينبغي أن يُعلَّم فاشلًا عند انتهاء المهلة، فيمكنك استخدام سمة PHP `FailOnTimeout` في صنف المستمع:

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
## إطلاق الأحداث

لإطلاق حدث، يمكنك استدعاء التابع الساكن `dispatch` في الحدث. ويصبح هذا التابع متاحًا في الحدث بفضل السمة (trait) `Illuminate\Foundation\Events\Dispatchable`. وأي وسائط تُمرَّر إلى التابع `dispatch` تُمرَّر إلى الدالة البانية (constructor) للحدث:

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

وإذا أردت إطلاق حدث بشرط، فيمكنك استخدام التابعين `dispatchIf` و`dispatchUnless`:

```php
OrderShipped::dispatchIf($condition, $order);

OrderShipped::dispatchUnless($condition, $order);
```

> [!NOTE]
> عند الاختبار، قد يكون من المفيد التأكد من أن أحداثًا معيّنة أُطلقت دون تشغيل مستمعاتها فعليًا. وتجعل [دوال الاختبار المساعدة المدمجة](#testing) في Laravel ذلك أمرًا في غاية السهولة.

<a name="dispatching-events-after-database-transactions"></a>
### إطلاق الأحداث بعد معاملات قاعدة البيانات

قد ترغب أحيانًا في توجيه Laravel إلى عدم إطلاق الحدث إلا بعد اعتماد معاملة قاعدة البيانات النشطة. ولتحقيق ذلك، يمكنك تنفيذ الواجهة `ShouldDispatchAfterCommit` في صنف الحدث.

وتوجّه هذه الواجهة Laravel إلى عدم إطلاق الحدث حتى تُعتمد معاملة قاعدة البيانات الحالية. وإذا فشلت المعاملة، فسيُتجاهل الحدث. وإذا لم تكن هناك معاملة قاعدة بيانات جارية عند إطلاق الحدث، فسيُطلَق الحدث فورًا:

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

تتيح لك الأحداث المؤجلة تأخير إطلاق أحداث النماذج وتنفيذ مستمعات الأحداث إلى ما بعد اكتمال كتلة شيفرة معيّنة. وهذا مفيد بصفة خاصة عندما تحتاج إلى التأكد من إنشاء جميع السجلات ذات الصلة قبل تشغيل مستمعات الأحداث.

ولتأجيل الأحداث، مرّر دالة مغلقة إلى التابع `Event::defer()`:

```php
use App\Models\User;
use Illuminate\Support\Facades\Event;

Event::defer(function () {
    $user = User::create(['name' => 'Victoria Otwell']);

    $user->posts()->create(['title' => 'My first post!']);
});
```

وستُطلَق جميع الأحداث التي تقع داخل الدالة المغلقة بعد تنفيذها. وهذا يضمن أن مستمعات الأحداث تستطيع الوصول إلى جميع السجلات ذات الصلة التي أُنشئت أثناء التنفيذ المؤجل. وإذا وقع استثناء داخل الدالة المغلقة، فلن تُطلَق الأحداث المؤجلة.

ولتأجيل أحداث محددة فقط، مرّر مصفوفة من الأحداث وسيطًا ثانيًا إلى التابع `defer`:

```php
use App\Models\User;
use Illuminate\Support\Facades\Event;

Event::defer(function () {
    $user = User::create(['name' => 'Victoria Otwell']);

    $user->posts()->create(['title' => 'My first post!']);
}, ['eloquent.created: '.User::class]);
```

<a name="event-subscribers"></a>
## مشتركو الأحداث

<a name="writing-event-subscribers"></a>
### كتابة مشتركي الأحداث

المشتركون في الأحداث (event subscribers) أصناف يمكنها الاشتراك في عدة أحداث من داخل صنف المشترك نفسه، مما يتيح لك تعريف عدة معالجات للأحداث في صنف واحد. وينبغي أن يعرّف المشتركون التابع `subscribe`، الذي يستقبل نسخة من مُطلِق الأحداث. ويمكنك استدعاء التابع `listen` في المُطلِق الممرَّر لتسجيل مستمعات الأحداث:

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

وإذا كانت توابع مستمعات الأحداث معرّفة داخل المشترك نفسه، فقد تجد أنه من الأنسب إرجاع مصفوفة من الأحداث وأسماء التوابع من التابع `subscribe` في المشترك. وسيحدد Laravel اسم صنف المشترك تلقائيًا عند تسجيل مستمعات الأحداث:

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
### تسجيل مشتركي الأحداث

بعد كتابة المشترك، سيسجّل Laravel تلقائيًا توابع المعالجة داخل المشترك إذا اتبعت [اصطلاحات اكتشاف الأحداث](#event-discovery) في Laravel. وبخلاف ذلك، يمكنك تسجيل المشترك يدويًا باستخدام التابع `subscribe` في الواجهة الساكنة `Event`. وعادةً ينبغي فعل ذلك داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

عند اختبار الشيفرة التي تطلق الأحداث، قد ترغب في توجيه Laravel إلى عدم تنفيذ مستمعات الحدث فعليًا، لأن شيفرة المستمع يمكن اختبارها مباشرةً وبمعزل عن الشيفرة التي تطلق الحدث المقابل. وبالطبع، لاختبار المستمع نفسه، يمكنك إنشاء نسخة من المستمع واستدعاء التابع `handle` مباشرةً في اختبارك.

وباستخدام التابع `fake` في الواجهة الساكنة `Event`، يمكنك منع المستمعات من التنفيذ، ثم تشغيل الشيفرة قيد الاختبار، ثم التأكد من الأحداث التي أطلقها تطبيقك باستخدام التوابع `assertDispatched` و`assertNotDispatched` و`assertNothingDispatched`:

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

يمكنك تمرير دالة مغلقة إلى التابع `assertDispatched` أو `assertNotDispatched` للتأكد من إطلاق حدث يجتاز «اختبار صحة» (truth test) معيّنًا. وإذا أُطلق حدث واحد على الأقل يجتاز اختبار الصحة المحدد، فسينجح التأكيد (assertion):

```php
Event::assertDispatched(function (OrderShipped $event) use ($order) {
    return $event->order->id === $order->id;
});
```

وبدلًا من ذلك، يمكنك تمرير مصفوفة من قيم الخصائص المتوقعة وسيطًا ثانيًا إلى `assertDispatched` أو `assertNotDispatched`:

```php
Event::assertDispatched(OrderShipped::class, ['order' => $order]);
```

يجب أن تتطابق جميع الخصائص المحددة. وتُقارَن القيم بالمساواة الصارمة، بينما تُقارَن نماذج Eloquent باستخدام التابع `is` فيها.

وإذا أردت ببساطة التأكد من أن مستمع حدث يستمع إلى حدث معيّن، فيمكنك استخدام التابع `assertListening`:

```php
Event::assertListening(
    OrderShipped::class,
    SendShipmentNotification::class
);
```

> [!WARNING]
> بعد استدعاء `Event::fake()`، لن يُنفَّذ أي من مستمعات الأحداث. لذا، إذا كانت اختباراتك تستخدم مصانع النماذج (model factories) التي تعتمد على الأحداث، كإنشاء UUID أثناء الحدث `creating` للنموذج، فعليك استدعاء `Event::fake()` **بعد** استخدام مصانعك.

<a name="faking-a-subset-of-events"></a>
### البدائل الوهمية لبعض الأحداث فقط

إذا أردت استخدام بديل وهمي (fake) لمستمعات مجموعة محددة من الأحداث فقط، فيمكنك تمريرها إلى التابع `fake` أو `fakeFor`:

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

ويمكنك استخدام بدائل وهمية لجميع الأحداث باستثناء مجموعة محددة منها باستخدام التابع `except`:

```php
Event::fake()->except([
    OrderCreated::class,
]);
```

<a name="scoped-event-fakes"></a>
### البدائل الوهمية المحدودة النطاق للأحداث

إذا أردت استخدام بديل وهمي لمستمعات الأحداث في جزء من اختبارك فقط، فيمكنك استخدام التابع `fakeFor`:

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
