# الإشعارات

- [مقدمة](#introduction)
- [إنشاء الإشعارات](#generating-notifications)
- [إرسال الإشعارات](#sending-notifications)
    - [استخدام الـ trait Notifiable](#using-the-notifiable-trait)
    - [استخدام الـ facade Notification](#using-the-notification-facade)
    - [تحديد الـ delivery channels](#specifying-delivery-channels)
    - [وضع الإشعارات في الـ queue](#queueing-notifications)
    - [الإشعارات عند الطلب](#on-demand-notifications)
- [إشعارات البريد](#mail-notifications)
    - [تنسيق رسائل البريد](#formatting-mail-messages)
    - [تخصيص المرسِل](#customizing-the-sender)
    - [تخصيص المستلِم](#customizing-the-recipient)
    - [تخصيص الموضوع](#customizing-the-subject)
    - [تخصيص مرسِل البريد](#customizing-the-mailer)
    - [تخصيص الـ templates](#customizing-the-templates)
    - [المرفقات](#mail-attachments)
    - [إضافة الوسوم والـ metadata](#adding-tags-metadata)
    - [تخصيص رسالة Symfony](#customizing-the-symfony-message)
    - [استخدام الـ mailables](#using-mailables)
    - [معاينة إشعارات البريد](#previewing-mail-notifications)
- [إشعارات بريد Markdown](#markdown-mail-notifications)
    - [إنشاء الرسالة](#generating-the-message)
    - [كتابة الرسالة](#writing-the-message)
    - [تخصيص الـ components](#customizing-the-components)
- [إشعارات قاعدة البيانات](#database-notifications)
    - [المتطلبات المسبقة](#database-prerequisites)
    - [تنسيق إشعارات قاعدة البيانات](#formatting-database-notifications)
    - [الوصول إلى الإشعارات](#accessing-the-notifications)
    - [وسم الإشعارات بأنها مقروءة](#marking-notifications-as-read)
- [إشعارات الـ broadcast](#broadcast-notifications)
    - [المتطلبات المسبقة](#broadcast-prerequisites)
    - [تنسيق إشعارات الـ broadcast](#formatting-broadcast-notifications)
    - [الاستماع إلى الإشعارات](#listening-for-notifications)
- [إشعارات الرسائل النصية القصيرة](#sms-notifications)
    - [المتطلبات المسبقة](#sms-prerequisites)
    - [تنسيق إشعارات الرسائل النصية القصيرة](#formatting-sms-notifications)
    - [تخصيص رقم المرسِل «From»](#customizing-the-from-number)
    - [إضافة مرجع العميل](#adding-a-client-reference)
    - [توجيه إشعارات الرسائل النصية القصيرة](#routing-sms-notifications)
- [إشعارات Slack](#slack-notifications)
    - [المتطلبات المسبقة](#slack-prerequisites)
    - [تنسيق إشعارات Slack](#formatting-slack-notifications)
    - [التفاعلية في Slack](#slack-interactivity)
    - [توجيه إشعارات Slack](#routing-slack-notifications)
    - [إشعار مساحات عمل Slack الخارجية](#notifying-external-slack-workspaces)
- [توطين الإشعارات](#localizing-notifications)
- [الاختبار](#testing)
- [أحداث الإشعارات](#notification-events)
- [الـ channels المخصصة](#custom-channels)

<a name="introduction"></a>
## مقدمة

إضافة إلى دعم [إرسال البريد الإلكتروني](/docs/{{version}}/mail)، يدعم Laravel إرسال الإشعارات عبر مجموعة متنوعة من الـ delivery channels، منها البريد الإلكتروني والرسائل النصية القصيرة (SMS) عبر [Vonage](https://www.vonage.com/communications-apis/) (المعروفة سابقًا باسم Nexmo)، و[Slack](https://slack.com). كما أنشأ المجتمع مجموعة متنوعة من [الـ notification channels](https://laravel-notification-channels.com/about/#suggesting-a-new-channel) لإرسال الإشعارات عبر عشرات الـ channels المختلفة. ويمكن أيضًا تخزين الإشعارات في قاعدة بيانات لعرضها في واجهة الويب الخاصة بتطبيقك.

ينبغي عادةً أن تكون الإشعارات رسائل إعلامية قصيرة تخبر المستخدمين بشيء حدث في تطبيقك. فمثلًا، إذا كنت تبني تطبيق فوترة، فقد ترسل إلى المستخدمين إشعار «تم دفع الفاتورة» عبر الـ channels الخاصة بالبريد الإلكتروني والرسائل النصية القصيرة.

<a name="generating-notifications"></a>
## إنشاء الإشعارات

في Laravel، يُمثَّل كل إشعار بصنف (class) واحد يُخزَّن عادةً في المجلد `app/Notifications`. لا تقلق إن لم تجد هذا المجلد في تطبيقك، فسيُنشأ لك عند تشغيل أمر Artisan `make:notification`:

```shell
php artisan make:notification InvoicePaid
```

سيضع هذا الأمر صنف إشعار جديدًا في المجلد `app/Notifications`. يحتوي كل صنف إشعار على الدالة `via` وعدد متغير من دوال (method) بناء الرسائل، مثل `toMail` أو `toDatabase`، التي تحوّل الإشعار إلى رسالة مصمَّمة لذلك الـ channel بعينه.

<a name="sending-notifications"></a>
## إرسال الإشعارات

<a name="using-the-notifiable-trait"></a>
### استخدام الـ trait Notifiable

يمكن إرسال الإشعارات بطريقتين: باستخدام الدالة `notify` من الـ trait `Notifiable`، أو باستخدام [الـ facade](/docs/{{version}}/facades) `Notification`. الـ trait `Notifiable` مضمّن افتراضيًا في الـ model `App\Models\User` في تطبيقك:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;
}
```

تتوقع الدالة `notify` التي يوفّرها هذا الـ trait أن تستقبل نسخة (instance) من إشعار:

```php
use App\Notifications\InvoicePaid;

$user->notify(new InvoicePaid($invoice));
```

> [!NOTE]
> تذكّر أنه يمكنك استخدام الـ trait `Notifiable` في أي من الـ models لديك، فلست مقيَّدًا بتضمينه في الـ model `User` فقط.

<a name="using-the-notification-facade"></a>
### استخدام الـ facade Notification

بدلًا من ذلك، يمكنك إرسال الإشعارات عبر [الـ facade](/docs/{{version}}/facades) `Notification`. وهذا الأسلوب مفيد عندما تحتاج إلى إرسال إشعار إلى عدة كيانات قابلة للإشعار، مثل collection من المستخدمين. لإرسال الإشعارات عبر الـ facade، مرّر جميع الكيانات القابلة للإشعار ونسخة (instance) الإشعار إلى الدالة `send`:

```php
use Illuminate\Support\Facades\Notification;

Notification::send($users, new InvoicePaid($invoice));
```

يمكنك أيضًا إرسال الإشعارات فورًا باستخدام الدالة `sendNow`. سترسل هذه الدالة الإشعار فورًا حتى لو كان الإشعار ينفّذ (implement) الواجهة (interface) `ShouldQueue`:

```php
Notification::sendNow($developers, new DeploymentCompleted($deployment));
```

<a name="specifying-delivery-channels"></a>
### تحديد الـ delivery channels

يحتوي كل صنف (class) إشعار على الدالة `via` التي تحدد الـ channels التي سيُسلَّم الإشعار عبرها. يمكن إرسال الإشعارات عبر الـ channels `mail` و`database` و`broadcast` و`vonage` و`slack`.

> [!NOTE]
> إذا أردت استخدام delivery channels أخرى مثل Telegram أو Pusher، فاطّلع على [موقع Laravel Notification Channels](http://laravel-notification-channels.com) الذي يديره المجتمع.

تستقبل الدالة `via` نسخة (instance) `$notifiable`، وهي نسخة من الصنف الذي يُرسَل إليه الإشعار. يمكنك استخدام `$notifiable` لتحديد الـ channels التي يجب تسليم الإشعار عبرها:

```php
/**
 * Get the notification's delivery channels.
 *
 * @return array<int, string>
 */
public function via(object $notifiable): array
{
    return $notifiable->prefers_sms ? ['vonage'] : ['mail', 'database'];
}
```

<a name="queueing-notifications"></a>
### وضع الإشعارات في الـ queue

> [!WARNING]
> قبل وضع الإشعارات في الـ queue، يجب أن تضبط الـ queue و[تشغّل worker](/docs/{{version}}/queues#running-the-queue-worker).

قد يستغرق إرسال الإشعارات وقتًا، خصوصًا إذا احتاج الـ channel إلى استدعاء API خارجي لتسليم الإشعار. ولتسريع زمن استجابة (response) تطبيقك، اجعل إشعارك يُوضع في الـ queue بإضافة الواجهة (interface) `ShouldQueue` والـ trait `Queueable` إلى صنفك (class). الواجهة والـ trait مستوردان بالفعل في جميع الإشعارات المنشأة بالأمر `make:notification`، لذا يمكنك إضافتهما إلى صنف الإشعار مباشرة:

```php
<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoicePaid extends Notification implements ShouldQueue
{
    use Queueable;

    // ...
}
```

بعد إضافة الواجهة `ShouldQueue` إلى إشعارك، يمكنك إرسال الإشعار كالمعتاد. سيكتشف Laravel وجود الواجهة `ShouldQueue` في الصنف ويضع تسليم الإشعار في الـ queue تلقائيًا:

```php
$user->notify(new InvoicePaid($invoice));
```

عند وضع الإشعارات في الـ queue، يُنشأ job لكل توليفة من مستلم وchannel. فمثلًا، إذا كان لإشعارك ثلاثة مستلمين واثنان من الـ channels، فسيُعمل dispatch لست jobs إلى الـ queue.

<a name="delaying-notifications"></a>
#### تأخير الإشعارات

إذا أردت تأخير تسليم الإشعار، يمكنك إلحاق استدعاء الدالة `delay` بإنشاء نسخة (instance) الإشعار:

```php
$delay = now()->plus(minutes: 10);

$user->notify((new InvoicePaid($invoice))->delay($delay));
```

يمكنك تمرير مصفوفة (array) إلى الدالة `delay` لتحديد مدة التأخير لـ channels معيّنة:

```php
$user->notify((new InvoicePaid($invoice))->delay([
    'mail' => now()->plus(minutes: 5),
    'sms' => now()->plus(minutes: 10),
]));
```

بدلًا من ذلك، يمكنك تعريف الدالة `withDelay` في صنف (class) الإشعار نفسه. يجب أن تُرجع الدالة `withDelay` مصفوفة بأسماء الـ channels وقيم التأخير:

```php
/**
 * Determine the notification's delivery delay.
 *
 * @return array<string, \Illuminate\Support\Carbon>
 */
public function withDelay(object $notifiable): array
{
    return [
        'mail' => now()->plus(minutes: 5),
        'sms' => now()->plus(minutes: 10),
    ];
}
```

> [!WARNING]
> الحد الأقصى لمدة التأخير في خدمة الـ queue الخاصة بـ Amazon SQS هو 15 دقيقة.

<a name="customizing-the-notification-queue-connection"></a>
#### تخصيص اتصال الـ queue للإشعار

افتراضيًا، تُوضع الإشعارات في الـ queue عبر اتصال الـ queue الافتراضي في تطبيقك. وإذا أردت تحديد اتصال مختلف لإشعار معيّن، يمكنك استدعاء الدالة `onConnection` من الـ constructor الخاص بالإشعار:

```php
<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoicePaid extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct()
    {
        $this->onConnection('redis');
    }
}
```

أو، إذا أردت تحديد اتصال queue معيّن لكل notification channel يدعمه الإشعار، يمكنك تعريف الدالة `viaConnections` في إشعارك. يجب أن تُرجع هذه الدالة مصفوفة (array) من أزواج: اسم الـ channel / اسم اتصال الـ queue:

```php
/**
 * Determine which connections should be used for each notification channel.
 *
 * @return array<string, string>
 */
public function viaConnections(): array
{
    return [
        'mail' => 'redis',
        'database' => 'sync',
    ];
}
```

<a name="customizing-notification-channel-queues"></a>
#### تخصيص الـ queues للـ notification channels

إذا أردت تحديد queue معيّن لكل notification channel يدعمه الإشعار، يمكنك تعريف الدالة `viaQueues` في إشعارك. يجب أن تُرجع هذه الدالة مصفوفة (array) من أزواج: اسم الـ channel / اسم الـ queue:

```php
/**
 * Determine which queues should be used for each notification channel.
 *
 * @return array<string, string>
 */
public function viaQueues(): array
{
    return [
        'mail' => 'mail-queue',
        'slack' => 'slack-queue',
    ];
}
```

<a name="customizing-queued-notification-job-properties"></a>
#### تخصيص سمات الـ job الخاص بالإشعار في الـ queue

يمكنك تخصيص سلوك الـ job الأساسي في الـ queue بتعريف سمات PHP (attribute) الخاصة بالـ queue في صنف (class) الإشعار. وسيرث الـ job الذي يرسل الإشعار هذه السمات:

```php
<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\Attributes\FailOnTimeout;
use Illuminate\Queue\Attributes\MaxExceptions;
use Illuminate\Queue\Attributes\Timeout;
use Illuminate\Queue\Attributes\Tries;

#[Tries(5)]
#[Timeout(120)]
#[MaxExceptions(3)]
#[FailOnTimeout]
class InvoicePaid extends Notification implements ShouldQueue
{
    use Queueable;

    // ...
}
```

وإذا أردت ضمان خصوصية بيانات الإشعار في الـ queue وسلامتها عبر [التشفير](/docs/{{version}}/encryption) (encryption)، فأضف الواجهة (interface) `ShouldBeEncrypted` إلى صنف الإشعار:

```php
<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoicePaid extends Notification implements ShouldQueue, ShouldBeEncrypted
{
    use Queueable;

    // ...
}
```

وإضافة إلى تعريف هذه السمات مباشرة في صنف الإشعار، يمكنك أيضًا تعريف سمة PHP `RetryFor`، أو تعريف الدالتين `backoff` و`retryUntil` لتحديد استراتيجية الـ backoff والـ timeout الخاص بإعادة المحاولة للـ job الخاص بالإشعار في الـ queue:

```php
use DateTime;

/**
 * Calculate the number of seconds to wait before retrying the notification.
 */
public function backoff(): int
{
    return 3;
}

/**
 * Determine the time at which the notification should timeout.
 */
public function retryUntil(): DateTime
{
    return now()->plus(minutes: 5);
}
```

> [!NOTE]
> لمزيد من المعلومات عن سمات الـ jobs ودوالها هذه، راجع التوثيق الخاص بـ[الـ jobs في الـ queue](/docs/{{version}}/queues#max-job-attempts-and-timeout).

<a name="queued-notification-middleware"></a>
#### الـ middleware للإشعارات في الـ queue

يمكن للإشعارات في الـ queue تعريف middleware [تمامًا مثل الـ jobs في الـ queue](/docs/{{version}}/queues#job-middleware). للبدء، عرّف الدالة `middleware` في صنف (class) الإشعار. ستستقبل الدالة `middleware` المتغيرين (variable) `$notifiable` و`$channel`، مما يتيح لك تخصيص الـ middleware المُرجَعة بحسب وجهة الإشعار:

```php
use Illuminate\Queue\Middleware\RateLimited;

/**
 * Get the middleware the notification job should pass through.
 *
 * @return array<int, object>
 */
public function middleware(object $notifiable, string $channel)
{
    return match ($channel) {
        'mail' => [new RateLimited('postmark')],
        'slack' => [new RateLimited('slack')],
        default => [],
    };
}
```

<a name="queued-notifications-and-database-transactions"></a>
#### الإشعارات في الـ queue والـ database transactions

عندما يُعمل dispatch للإشعارات في الـ queue داخل الـ database transactions، قد يعالجها الـ queue قبل اعتماد (commit) الـ database transaction. وفي هذه الحالة، قد لا تنعكس بعد في قاعدة البيانات أي تحديثات أجريتها على الـ models أو السجلات أثناء الـ database transaction. وقد لا تكون الـ models أو السجلات المنشأة داخل الـ transaction موجودة في قاعدة البيانات أصلًا. وإذا كان إشعارك يعتمد على هذه الـ models، فقد تحدث أخطاء غير متوقعة عند معالجة الـ job الذي يرسل الإشعار.

إذا كان خيار الإعدادات `after_commit` في اتصال الـ queue لديك مضبوطًا على `false`، فلا يزال بإمكانك الإشارة إلى أن إشعارًا معيّنًا يجب أن يُعمل له dispatch بعد اعتماد جميع الـ database transactions المفتوحة، وذلك باستدعاء الدالة `afterCommit` عند إرسال الإشعار:

```php
use App\Notifications\InvoicePaid;

$user->notify((new InvoicePaid($invoice))->afterCommit());
```

بدلًا من ذلك، يمكنك استدعاء الدالة `afterCommit` من الـ constructor الخاص بالإشعار:

```php
<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoicePaid extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct()
    {
        $this->afterCommit();
    }
}
```

> [!NOTE]
> لمعرفة المزيد عن كيفية معالجة هذه المشكلات، راجع التوثيق الخاص بـ[الـ jobs في الـ queue والـ database transactions](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="determining-if-the-queued-notification-should-be-sent"></a>
#### تحديد ما إذا كان يجب إرسال الإشعار الموضوع في الـ queue

بعد أن يُعمل dispatch للإشعار إلى الـ queue للمعالجة في الخلفية، يلتقطه عادةً الـ queue worker ويرسله إلى مستلمه المقصود.

ومع ذلك، إذا أردت اتخاذ القرار النهائي بشأن إرسال الإشعار بعد أن يعالجه الـ queue worker، يمكنك تعريف الدالة `shouldSend` في صنف (class) الإشعار. إذا أرجعت هذه الدالة `false`، فلن يُرسَل الإشعار:

```php
/**
 * Determine if the notification should be sent.
 */
public function shouldSend(object $notifiable, string $channel): bool
{
    return $this->invoice->isPaid();
}
```

<a name="after-sending-notifications"></a>
#### بعد إرسال الإشعارات

إذا أردت تنفيذ شيفرة بعد إرسال الإشعار، يمكنك تعريف الدالة `afterSending` في صنف (class) الإشعار. ستستقبل هذه الدالة الكيان القابل للإشعار، واسم الـ channel، والاستجابة (response) الواردة من الـ channel:

```php
/**
 * Handle the notification after it has been sent.
 */
public function afterSending(object $notifiable, string $channel, mixed $response): void
{
    // ...
}
```

<a name="on-demand-notifications"></a>
### الإشعارات عند الطلب

قد تحتاج أحيانًا إلى إرسال إشعار إلى شخص غير مخزَّن بوصفه «مستخدمًا» في تطبيقك. باستخدام الدالة `route` في الـ facade `Notification`، يمكنك تحديد معلومات توجيه مخصصة للإشعار قبل إرساله:

```php
use Illuminate\Broadcasting\Channel;
use Illuminate\Support\Facades\Notification;

Notification::route('mail', 'taylor@example.com')
    ->route('vonage', '5555555555')
    ->route('slack', '#slack-channel')
    ->route('broadcast', [new Channel('channel-name')])
    ->notify(new InvoicePaid($invoice));
```

وإذا أردت تحديد اسم المستلم عند إرسال إشعار عند الطلب إلى الـ route `mail`، فيمكنك تمرير مصفوفة (array) يكون فيها عنوان البريد الإلكتروني هو المفتاح والاسم هو القيمة في العنصر الأول من المصفوفة:

```php
Notification::route('mail', [
    'barrett@example.com' => 'Barrett Blair',
])->notify(new InvoicePaid($invoice));
```

باستخدام الدالة `routes`، يمكنك تحديد معلومات توجيه مخصصة لعدة notification channels دفعة واحدة:

```php
Notification::routes([
    'mail' => ['barrett@example.com' => 'Barrett Blair'],
    'vonage' => '5555555555',
])->notify(new InvoicePaid($invoice));
```

<a name="mail-notifications"></a>
## إشعارات البريد

<a name="formatting-mail-messages"></a>
### تنسيق رسائل البريد

إذا كان الإشعار يدعم الإرسال بريدًا إلكترونيًا، فعليك تعريف الدالة `toMail` في صنف (class) الإشعار. ستستقبل هذه الدالة كيانًا قابلًا للإشعار `$notifiable` ويجب أن تُرجع نسخة (instance) من `Illuminate\Notifications\Messages\MailMessage`.

يحتوي الصنف `MailMessage` على بضع دوال (method) بسيطة تساعدك على بناء رسائل بريد المعاملات (transactional). يمكن أن تحتوي رسائل البريد على أسطر نصية إضافة إلى «دعوة إلى اتخاذ إجراء» (call to action). لنلقِ نظرة على مثال للدالة `toMail`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    $url = url('/invoice/'.$this->invoice->id);

    return (new MailMessage)
        ->greeting('Hello!')
        ->line('One of your invoices has been paid!')
        ->lineIf($this->amount > 0, "Amount paid: {$this->amount}")
        ->action('View Invoice', $url)
        ->line('Thank you for using our application!');
}
```

> [!NOTE]
> لاحظ أننا نستخدم `$this->invoice->id` في الدالة `toMail`. يمكنك تمرير أي بيانات يحتاجها إشعارك لتوليد رسالته إلى الـ constructor الخاص بالإشعار.

في هذا المثال، نسجّل تحية، وسطرًا نصيًا، ودعوة إلى اتخاذ إجراء، ثم سطرًا نصيًا آخر. تجعل هذه الدوال التي يوفّرها الكائن (object) `MailMessage` تنسيق رسائل البريد الصغيرة الخاصة بالمعاملات بسيطًا وسريعًا. ثم يحوّل الـ mail channel الـ message components إلى template بريد HTML جميل ومتجاوب، مع نسخة نصية بسيطة مقابلة. وفيما يلي مثال لبريد أنشأه الـ channel `mail`:

<img src="https://laravel.com/img/docs/notification-example-2.png">

> [!NOTE]
> عند إرسال إشعارات البريد، احرص على ضبط خيار الإعدادات `name` في ملف الإعدادات `config/app.php`. ستُستخدم هذه القيمة في ترويسة رسائل إشعارات البريد وتذييلها.

<a name="error-messages"></a>
#### رسائل الخطأ

تُعلم بعض الإشعارات المستخدمين بحدوث أخطاء، مثل فشل دفع فاتورة. يمكنك الإشارة إلى أن رسالة البريد تتعلق بخطأ باستدعاء الدالة `error` عند بناء الرسالة. وعند استخدام الدالة `error` في رسالة بريد، سيكون زر دعوة اتخاذ الإجراء أحمر بدلًا من أسود:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->error()
        ->subject('Invoice Payment Failed')
        ->line('...');
}
```

<a name="other-mail-notification-formatting-options"></a>
#### خيارات أخرى لتنسيق إشعارات البريد

بدلًا من تعريف «أسطر» النص في صنف (class) الإشعار، يمكنك استخدام الدالة `view` لتحديد template مخصص يُستخدم لعمل render لبريد الإشعار:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)->view(
        'mail.invoice.paid', ['invoice' => $this->invoice]
    );
}
```

يمكنك تحديد view نصي بسيط لرسالة البريد بتمرير اسم الـ view بوصفه العنصر الثاني في مصفوفة (array) تُعطى إلى الدالة `view`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)->view(
        ['mail.invoice.paid', 'mail.invoice.paid-text'],
        ['invoice' => $this->invoice]
    );
}
```

أو، إذا لم يكن لرسالتك سوى view نصي بسيط، فيمكنك استخدام الدالة `text`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)->text(
        'mail.invoice.paid-text', ['invoice' => $this->invoice]
    );
}
```

<a name="customizing-the-sender"></a>
### تخصيص المرسِل

افتراضيًا، يُعرَّف عنوان مرسِل البريد (from) في ملف الإعدادات `config/mail.php`. ومع ذلك، يمكنك تحديد عنوان المرسِل لإشعار معيّن باستخدام الدالة `from`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->from('barrett@example.com', 'Barrett Blair')
        ->line('...');
}
```

<a name="customizing-the-recipient"></a>
### تخصيص المستلِم

عند إرسال الإشعارات عبر الـ channel `mail`، يبحث نظام الإشعارات تلقائيًا عن الخاصية (property) `email` في الكيان القابل للإشعار. يمكنك تخصيص عنوان البريد المستخدم لتسليم الإشعار بتعريف الدالة `routeNotificationForMail` في الكيان القابل للإشعار:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Notifications\Notification;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * Route notifications for the mail channel.
     *
     * @return  array<string, string>|string
     */
    public function routeNotificationForMail(Notification $notification): array|string
    {
        // Return email address only...
        return $this->email_address;

        // Return email address and name...
        return [$this->email_address => $this->name];
    }
}
```

<a name="customizing-the-subject"></a>
### تخصيص الموضوع

افتراضيًا، يكون موضوع البريد هو اسم صنف (class) الإشعار بصيغة «Title Case» (أول حرف من كل كلمة كبير). فإذا كان اسم صنف إشعارك `InvoicePaid`، فسيكون موضوع البريد `Invoice Paid`. وإذا أردت تحديد موضوع مختلف للرسالة، يمكنك استدعاء الدالة `subject` عند بناء الرسالة:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->subject('Notification Subject')
        ->line('...');
}
```

<a name="customizing-the-mailer"></a>
### تخصيص مرسِل البريد

افتراضيًا، يُرسَل إشعار البريد باستخدام مرسِل البريد (mailer) الافتراضي المعرَّف في ملف الإعدادات `config/mail.php`. ومع ذلك، يمكنك تحديد مرسِل بريد مختلف وقت التشغيل (runtime) باستدعاء الدالة `mailer` عند بناء الرسالة:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->mailer('postmark')
        ->line('...');
}
```

<a name="customizing-the-templates"></a>
### تخصيص الـ templates

يمكنك تعديل الـ templates الخاصة بـ HTML والنص البسيط التي تستخدمها إشعارات البريد بنشر موارد الـ package الخاص بالإشعارات. بعد تشغيل هذا الأمر، ستجد الـ templates الخاصة بإشعارات البريد في المجلد `resources/views/vendor/notifications`:

```shell
php artisan vendor:publish --tag=laravel-notifications
```

<a name="mail-attachments"></a>
### المرفقات

لإضافة مرفقات إلى إشعار بريد، استخدم الدالة `attach` أثناء بناء الرسالة. تقبل الدالة `attach` المسار المطلق للملف وسيطًا (argument) أول:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->greeting('Hello!')
        ->attach('/path/to/file');
}
```

> [!NOTE]
> تقبل الدالة `attach` التي توفّرها رسائل بريد الإشعارات أيضًا [الكائنات (object) القابلة للإرفاق](/docs/{{version}}/mail#attachable-objects). راجع [توثيق الكائنات القابلة للإرفاق](/docs/{{version}}/mail#attachable-objects) الشامل لمعرفة المزيد.

عند إرفاق ملفات برسالة، يمكنك أيضًا تحديد اسم العرض و/أو نوع MIME بتمرير `array` وسيطًا ثانيًا إلى الدالة `attach`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->greeting('Hello!')
        ->attach('/path/to/file', [
            'as' => 'name.pdf',
            'mime' => 'application/pdf',
        ]);
}
```

وعند الحاجة، يمكن إرفاق عدة ملفات برسالة باستخدام الدالة `attachMany`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->greeting('Hello!')
        ->attachMany([
            '/path/to/forge.svg',
            '/path/to/vapor.svg' => [
                'as' => 'Logo.svg',
                'mime' => 'image/svg+xml',
            ],
        ]);
}
```

يمكنك استخدام الدالة `attachFromStorageDisk` لإرفاق ملف موجود على [filesystem disk](/docs/{{version}}/filesystem) معيّن. تقبل هذه الدالة اسم الـ disk ومسار الملف عليه:

```php
use App\Mail\InvoicePaid as InvoicePaidMailable;

/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): Mailable
{
    return (new InvoicePaidMailable($this->invoice))
        ->to($notifiable->email)
        ->attachFromStorageDisk('s3', '/path/to/file', 'invoice.pdf', [
            'mime' => 'application/pdf',
        ]);
}
```

<a name="raw-data-attachments"></a>
#### مرفقات البيانات الخام

يمكن استخدام الدالة `attachData` لإرفاق سلسلة (string) بايتات خام بوصفها مرفقًا. وعند استدعاء الدالة `attachData`، عليك تحديد اسم الملف الذي سيُسند إلى المرفق:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->greeting('Hello!')
        ->attachData($this->pdf, 'name.pdf', [
            'mime' => 'application/pdf',
        ]);
}
```

<a name="adding-tags-metadata"></a>
### إضافة الوسوم والـ metadata

يدعم بعض الـ providers الخارجية للبريد الإلكتروني، مثل Mailgun وPostmark، «وسوم» (tag) و«metadata» للرسائل، يمكن استخدامها لتجميع الرسائل التي يرسلها تطبيقك وتتبّعها. يمكنك إضافة الوسوم والـ metadata إلى رسالة بريد عبر الدالتين `tag` و`metadata`:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->greeting('Comment Upvoted!')
        ->tag('upvote')
        ->metadata('comment_id', $this->comment->id);
}
```

إذا كان تطبيقك يستخدم الـ Mailgun driver، فيمكنك مراجعة توثيق Mailgun لمعرفة المزيد عن [الوسوم](https://documentation.mailgun.com/docs/mailgun/user-manual/tracking-messages/#tags) و[الـ metadata](https://documentation.mailgun.com/docs/mailgun/user-manual/sending-messages/#attaching-metadata-to-messages). وبالمثل، يمكن مراجعة توثيق Postmark لمعرفة المزيد عن دعمه [للوسوم](https://postmarkapp.com/blog/tags-support-for-smtp) و[الـ metadata](https://postmarkapp.com/support/article/1125-custom-metadata-faq).

وإذا كان تطبيقك يستخدم Amazon SES لإرسال البريد، فعليك استخدام الدالة `metadata` لإرفاق [«وسوم» SES](https://docs.aws.amazon.com/ses/latest/APIReference/API_MessageTag.html) بالرسالة.

<a name="customizing-the-symfony-message"></a>
### تخصيص رسالة Symfony

تتيح لك الدالة `withSymfonyMessage` في الصنف (class) `MailMessage` تسجيل closure سيُستدعى مع نسخة (instance) رسالة Symfony قبل إرسال الرسالة. وهذا يمنحك فرصة لتخصيص الرسالة تخصيصًا عميقًا قبل تسليمها:

```php
use Symfony\Component\Mime\Email;

/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->withSymfonyMessage(function (Email $message) {
            $message->getHeaders()->addTextHeader(
                'Custom-Header', 'Header Value'
            );
        });
}
```

<a name="using-mailables"></a>
### استخدام الـ mailables

عند الحاجة، يمكنك إرجاع [كائن (object) mailable](/docs/{{version}}/mail) كامل من الدالة `toMail` في إشعارك. وعند إرجاع `Mailable` بدلًا من `MailMessage`، عليك تحديد مستلم الرسالة باستخدام الدالة `to` في كائن الـ mailable:

```php
use App\Mail\InvoicePaid as InvoicePaidMailable;
use Illuminate\Mail\Mailable;

/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): Mailable
{
    return (new InvoicePaidMailable($this->invoice))
        ->to($notifiable->email);
}
```

<a name="mailables-and-on-demand-notifications"></a>
#### الـ mailables والإشعارات عند الطلب

إذا كنت ترسل [إشعارًا عند الطلب](#on-demand-notifications)، فستكون النسخة (instance) `$notifiable` المعطاة إلى الدالة `toMail` نسخة من `Illuminate\Notifications\AnonymousNotifiable`، التي توفّر الدالة `routeNotificationFor` التي يمكن استخدامها لجلب عنوان البريد الذي يجب إرسال الإشعار عند الطلب إليه:

```php
use App\Mail\InvoicePaid as InvoicePaidMailable;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Mail\Mailable;

/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): Mailable
{
    $address = $notifiable instanceof AnonymousNotifiable
        ? $notifiable->routeNotificationFor('mail')
        : $notifiable->email;

    return (new InvoicePaidMailable($this->invoice))
        ->to($address);
}
```

<a name="previewing-mail-notifications"></a>
### معاينة إشعارات البريد

عند تصميم template إشعار بريد، من المريح أن تعاين بسرعة رسالة البريد بعد عمل render لها في متصفحك كما تفعل مع الـ Blade template العادي. ولهذا يتيح لك Laravel إرجاع أي رسالة بريد يولّدها إشعار بريد مباشرةً من closure في route أو من controller. وعند إرجاع `MailMessage`، سيُعمل render للرسالة وستُعرض في المتصفح، مما يتيح لك معاينة تصميمها بسرعة دون الحاجة إلى إرسالها إلى عنوان بريد فعلي:

```php
use App\Models\Invoice;
use App\Notifications\InvoicePaid;

Route::get('/notification', function () {
    $invoice = Invoice::find(1);

    return (new InvoicePaid($invoice))
        ->toMail($invoice->user);
});
```

<a name="markdown-mail-notifications"></a>
## إشعارات بريد Markdown

تتيح لك إشعارات بريد Markdown الاستفادة من الـ templates الجاهزة لإشعارات البريد، مع منحك حرية أكبر في كتابة رسائل أطول ومخصصة. ولأن الرسائل تُكتب بصيغة Markdown، يستطيع Laravel عمل render لـ templates HTML جميلة ومتجاوبة لها، مع توليد نسخة نصية بسيطة مقابلة تلقائيًا.

<a name="generating-the-message"></a>
### إنشاء الرسالة

لإنشاء إشعار مع Markdown template مقابل له، يمكنك استخدام الخيار `--markdown` مع أمر Artisan `make:notification`:

```shell
php artisan make:notification InvoicePaid --markdown=mail.invoice.paid
```

كما في جميع إشعارات البريد الأخرى، يجب أن تعرّف الإشعارات التي تستخدم الـ Markdown templates الدالة `toMail` في صنف (class) الإشعار. لكن بدلًا من استخدام الدالتين `line` و`action` لبناء الإشعار، استخدم الدالة `markdown` لتحديد اسم الـ Markdown template الذي يجب استخدامه. ويمكن تمرير مصفوفة (array) بالبيانات التي تريد إتاحتها للـ template وسيطًا (argument) ثانيًا للدالة:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    $url = url('/invoice/'.$this->invoice->id);

    return (new MailMessage)
        ->subject('Invoice Paid')
        ->markdown('mail.invoice.paid', ['url' => $url]);
}
```

<a name="writing-the-message"></a>
### كتابة الرسالة

تستخدم إشعارات بريد Markdown مزيجًا من الـ Blade components وصياغة (syntax) Markdown، مما يتيح لك بناء الإشعارات بسهولة مع الاستفادة من الـ notification components الجاهزة في Laravel:

```blade
<x-mail::message>
# Invoice Paid

Your invoice has been paid!

<x-mail::button :url="$url">
View Invoice
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
```

> [!NOTE]
> لا تستخدم إزاحة زائدة عند كتابة رسائل Markdown. وفقًا لمعايير Markdown، ستعرض مفسّرات Markdown المحتوى المُزاح على أنه كتل شيفرة.

<a name="button-component"></a>
#### الـ button component

يعرض الـ button component رابطًا على شكل زر في المنتصف. يقبل الـ component وسيطين (argument): `url` و`color` الاختياري. الألوان المدعومة هي `primary` و`green` و`red`. يمكنك إضافة عدد ما تشاء من الـ button components إلى الإشعار:

```blade
<x-mail::button :url="$url" color="green">
View Invoice
</x-mail::button>
```

<a name="panel-component"></a>
#### الـ panel component

يعرض الـ panel component كتلة النص المعطاة داخل لوحة لون خلفيتها يختلف قليلًا عن بقية الإشعار. وهذا يتيح لك لفت الانتباه إلى كتلة نصية معينة:

```blade
<x-mail::panel>
This is the panel content.
</x-mail::panel>
```

<a name="table-component"></a>
#### الـ table component

يتيح لك الـ table component تحويل جدول Markdown إلى جدول HTML. يقبل الـ component جدول Markdown بوصفه محتواه. وتُدعم محاذاة أعمدة الجدول باستخدام صياغة (syntax) محاذاة جداول Markdown الافتراضية:

```blade
<x-mail::table>
| Laravel       | Table         | Example       |
| ------------- | :-----------: | ------------: |
| Col 2 is      | Centered      | $10           |
| Col 3 is      | Right-Aligned | $20           |
</x-mail::table>
```

<a name="customizing-the-components"></a>
### تخصيص الـ components

يمكنك تصدير جميع الـ components الخاصة بإشعارات Markdown إلى تطبيقك لتخصيصها. لتصدير الـ components، استخدم أمر Artisan `vendor:publish` لنشر وسم الأصول `laravel-mail`:

```shell
php artisan vendor:publish --tag=laravel-mail
```

سينشر هذا الأمر الـ components الخاصة ببريد Markdown في المجلد `resources/views/vendor/mail`. سيحتوي المجلد `mail` على مجلدين: `html` و`text`، يضم كل منهما التمثيل الخاص به لكل component متاح. وأنت حر في تخصيص هذه الـ components كما تشاء.

<a name="customizing-the-css"></a>
#### تخصيص CSS

بعد تصدير الـ components، سيحتوي المجلد `resources/views/vendor/mail/html/themes` على الملف `default.css`. يمكنك تخصيص CSS في هذا الملف، وستُضمَّن أنماطك تلقائيًا (in-lined) داخل تمثيلات HTML لإشعارات Markdown.

وإذا أردت بناء مظهر (theme) جديد كليًا لـ Markdown components في Laravel، فيمكنك وضع ملف CSS في المجلد `html/themes`. وبعد تسمية ملف CSS وحفظه، حدّث الخيار `theme` في ملف إعدادات `mail` ليطابق اسم مظهرك الجديد.

ولتخصيص المظهر لإشعار بعينه، يمكنك استدعاء الدالة `theme` عند بناء رسالة بريد الإشعار. تقبل الدالة `theme` اسم المظهر الذي يجب استخدامه عند إرسال الإشعار:

```php
/**
 * Get the mail representation of the notification.
 */
public function toMail(object $notifiable): MailMessage
{
    return (new MailMessage)
        ->theme('invoice')
        ->subject('Invoice Paid')
        ->markdown('mail.invoice.paid', ['url' => $url]);
}
```

<a name="database-notifications"></a>
## إشعارات قاعدة البيانات

<a name="database-prerequisites"></a>
### المتطلبات المسبقة

يخزّن الـ channel `database` معلومات الإشعار في جدول بقاعدة البيانات. سيحتوي هذا الجدول على معلومات مثل نوع الإشعار، إضافة إلى بنية بيانات JSON تصف الإشعار.

يمكنك تنفيذ query على الجدول لعرض الإشعارات في واجهة المستخدم الخاصة بتطبيقك. لكن قبل ذلك، عليك إنشاء جدول في قاعدة البيانات لحفظ إشعاراتك. يمكنك استخدام الأمر `make:notifications-table` لتوليد [migration](/docs/{{version}}/migrations) بالـ schema المناسب للجدول:

```shell
php artisan make:notifications-table

php artisan migrate
```

> [!NOTE]
> إذا كانت الـ models القابلة للإشعار لديك تستخدم [مفاتيح أساسية (primary key) من نوع UUID أو ULID](/docs/{{version}}/eloquent#uuid-and-ulid-keys)، فعليك استبدال الدالة `morphs` بالدالة [uuidMorphs](/docs/{{version}}/migrations#column-method-uuidMorphs) أو [ulidMorphs](/docs/{{version}}/migrations#column-method-ulidMorphs) في الـ migration الخاص بجدول الإشعارات.

<a name="formatting-database-notifications"></a>
### تنسيق إشعارات قاعدة البيانات

إذا كان الإشعار يدعم التخزين في جدول بقاعدة البيانات، فعليك تعريف الدالة `toDatabase` أو `toArray` في صنف (class) الإشعار. ستستقبل هذه الدالة كيانًا قابلًا للإشعار `$notifiable` ويجب أن تُرجع مصفوفة (array) PHP عادية. ستُرمَّز المصفوفة المُرجَعة بصيغة JSON وتُخزَّن في العمود `data` من جدول `notifications`. لنلقِ نظرة على مثال للدالة `toArray`:

```php
/**
 * Get the array representation of the notification.
 *
 * @return array<string, mixed>
 */
public function toArray(object $notifiable): array
{
    return [
        'invoice_id' => $this->invoice->id,
        'amount' => $this->invoice->amount,
    ];
}
```

عند تخزين إشعار في قاعدة بيانات تطبيقك، يُضبط العمود `type` افتراضيًا على اسم صنف الإشعار، ويكون العمود `read_at` بقيمة `null`. ومع ذلك، يمكنك تخصيص هذا السلوك بتعريف الدالتين `databaseType` و`initialDatabaseReadAtValue` في صنف الإشعار:

```php
use Illuminate\Support\Carbon;

/**
 * Get the notification's database type.
 */
public function databaseType(object $notifiable): string
{
    return 'invoice-paid';
}

/**
 * Get the initial value for the "read_at" column.
 */
public function initialDatabaseReadAtValue(): ?Carbon
{
    return null;
}
```

<a name="todatabase-vs-toarray"></a>
#### `toDatabase` مقابل `toArray`

يستخدم الـ channel `broadcast` الدالة `toArray` أيضًا لتحديد البيانات التي سيُعمل لها broadcast إلى الـ frontend العامل بـ JavaScript. وإذا أردت تمثيلين مختلفين للمصفوفة (array) للـ channels `database` و`broadcast`، فعرّف الدالة `toDatabase` بدلًا من الدالة `toArray`.

<a name="accessing-the-notifications"></a>
### الوصول إلى الإشعارات

بعد تخزين الإشعارات في قاعدة البيانات، تحتاج إلى طريقة مريحة للوصول إليها من كياناتك القابلة للإشعار. يتضمن الـ trait `Illuminate\Notifications\Notifiable`، المضمّن في الـ model الافتراضي `App\Models\User` في Laravel، [علاقة (relationship) Eloquent](/docs/{{version}}/eloquent-relationships) باسم `notifications` تُرجع إشعارات الكيان. ولجلب الإشعارات، يمكنك الوصول إلى هذه الدالة كما تصل إلى أي علاقة Eloquent أخرى. افتراضيًا، تُرتَّب الإشعارات بحسب الطابع الزمني `created_at`، وتأتي أحدث الإشعارات في بداية الـ collection:

```php
$user = App\Models\User::find(1);

foreach ($user->notifications as $notification) {
    echo $notification->type;
}
```

وإذا أردت جلب الإشعارات «غير المقروءة» فقط، يمكنك استخدام العلاقة `unreadNotifications`. وهنا أيضًا تُرتَّب هذه الإشعارات بحسب الطابع الزمني `created_at`، وتأتي أحدث الإشعارات في بداية الـ collection:

```php
$user = App\Models\User::find(1);

foreach ($user->unreadNotifications as $notification) {
    echo $notification->type;
}
```

وإذا أردت جلب الإشعارات «المقروءة» فقط، يمكنك استخدام العلاقة `readNotifications`:

```php
$user = App\Models\User::find(1);

foreach ($user->readNotifications as $notification) {
    echo $notification->type;
}
```

> [!NOTE]
> للوصول إلى إشعاراتك من عميل (client) JavaScript، عليك تعريف controller للإشعارات في تطبيقك يُرجع إشعارات كيان قابل للإشعار، مثل المستخدم الحالي. ويمكنك بعد ذلك إرسال طلب (request) HTTP إلى رابط URL لذلك الـ controller من عميل JavaScript.

<a name="marking-notifications-as-read"></a>
### وسم الإشعارات بأنها مقروءة

عادةً ما تريد وسم الإشعار بأنه «مقروء» عندما يطّلع عليه المستخدم. يوفّر الـ trait `Illuminate\Notifications\Notifiable` الدالة `markAsRead`، التي تحدّث العمود `read_at` في سجل الإشعار بقاعدة البيانات:

```php
$user = App\Models\User::find(1);

foreach ($user->unreadNotifications as $notification) {
    $notification->markAsRead();
}
```

ومع ذلك، بدلًا من المرور على كل إشعار بحلقة تكرارية، يمكنك استخدام الدالة `markAsRead` مباشرة على collection من الإشعارات:

```php
$user->unreadNotifications->markAsRead();
```

ويمكنك أيضًا استخدام query تحديث جماعي لوسم جميع الإشعارات بأنها مقروءة دون جلبها من قاعدة البيانات:

```php
$user = App\Models\User::find(1);

$user->unreadNotifications()->update(['read_at' => now()]);
```

ويمكنك حذف الإشعارات بالدالة `delete` لإزالتها من الجدول تمامًا:

```php
$user->notifications()->delete();
```

<a name="broadcast-notifications"></a>
## إشعارات الـ broadcast

<a name="broadcast-prerequisites"></a>
### المتطلبات المسبقة

قبل عمل broadcast للإشعارات، عليك ضبط خدمات [الـ event broadcasting](/docs/{{version}}/broadcasting) في Laravel والإلمام بها. يوفّر الـ event broadcasting طريقة للتفاعل مع أحداث (event) Laravel الجارية على الخادم (server) من الـ frontend العامل بـ JavaScript.

<a name="formatting-broadcast-notifications"></a>
### تنسيق إشعارات الـ broadcast

يقوم الـ channel `broadcast` بعمل broadcast للإشعارات باستخدام خدمات [الـ event broadcasting](/docs/{{version}}/broadcasting) في Laravel، مما يتيح للـ frontend العامل بـ JavaScript التقاط الإشعارات فور حدوثها. وإذا كان الإشعار يدعم الـ broadcasting، يمكنك تعريف الدالة `toBroadcast` في صنف (class) الإشعار. ستستقبل هذه الدالة كيانًا قابلًا للإشعار `$notifiable` ويجب أن تُرجع نسخة (instance) من `BroadcastMessage`. وإذا لم تكن الدالة `toBroadcast` موجودة، فستُستخدم الدالة `toArray` لجمع البيانات التي يجب عمل broadcast لها. ستُرمَّز البيانات المُرجَعة بصيغة JSON وسيُعمل لها broadcast إلى الـ frontend العامل بـ JavaScript. لنلقِ نظرة على مثال للدالة `toBroadcast`:

```php
use Illuminate\Notifications\Messages\BroadcastMessage;

/**
 * Get the broadcastable representation of the notification.
 */
public function toBroadcast(object $notifiable): BroadcastMessage
{
    return new BroadcastMessage([
        'invoice_id' => $this->invoice->id,
        'amount' => $this->invoice->amount,
    ]);
}
```

<a name="broadcast-queue-configuration"></a>
#### إعدادات الـ queue الخاصة بالـ broadcast

تُوضع جميع إشعارات الـ broadcast في الـ queue قبل عمل broadcast لها. وإذا أردت ضبط اتصال الـ queue أو اسم الـ queue الذي تُوضع فيه عملية الـ broadcast، يمكنك استخدام الدالتين `onConnection` و`onQueue` في `BroadcastMessage`:

```php
return (new BroadcastMessage($data))
    ->onConnection('sqs')
    ->onQueue('broadcasts');
```

<a name="customizing-the-notification-type"></a>
#### تخصيص نوع الإشعار

إضافة إلى البيانات التي تحددها، يحتوي كل إشعار من إشعارات الـ broadcast على الحقل `type` الذي يضم الاسم الكامل لصنف (class) الإشعار. وإذا أردت تخصيص `type` الإشعار، يمكنك تعريف الدالة `broadcastType` في صنف الإشعار:

```php
/**
 * Get the type of the notification being broadcast.
 */
public function broadcastType(): string
{
    return 'broadcast.message';
}
```

<a name="listening-for-notifications"></a>
### الاستماع إلى الإشعارات

يعمل Laravel broadcast للإشعارات على private channel صيغة اسمها `{notifiable}.{id}`. فإذا كنت ترسل إشعارًا إلى نسخة (instance) من `App\Models\User` معرّفها `1`، فسيعمل Laravel broadcast للإشعار على الـ private channel `App.Models.User.1`. وعند استخدام [Laravel Echo](/docs/{{version}}/broadcasting#client-side-installation)، يمكنك بسهولة الاستماع إلى الإشعارات على channel ما باستخدام الدالة `notification`:

```js
Echo.private('App.Models.User.' + userId)
    .notification((notification) => {
        console.log(notification.type);
    });
```

<a name="using-react-or-vue"></a>
#### استخدام React أو Vue أو Svelte

يتضمن Laravel Echo hooks لـ React وVue وSvelte تجعل الاستماع إلى الإشعارات سهلًا. للبدء، استدعِ الـ hook `useEchoNotification` المستخدم للاستماع إلى الإشعارات. سيغادر الـ hook `useEchoNotification` الـ channels تلقائيًا عند إزالة الـ component المستهلِك له من الصفحة:

```js tab=React
import { useEchoNotification } from "@laravel/echo-react";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
);
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoNotification } from "@laravel/echo-vue";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
);
</script>
```

```svelte tab=Svelte
<script>
import { useEchoNotification } from "@laravel/echo-svelte";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
);
</script>
```

افتراضيًا، يستمع الـ hook إلى جميع الإشعارات. ولتحديد أنواع (type) الإشعارات التي تريد الاستماع إليها، يمكنك تمرير سلسلة نصية (string) أو مصفوفة (array) من الأنواع إلى `useEchoNotification`:

```js tab=React
import { useEchoNotification } from "@laravel/echo-react";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
    'App.Notifications.InvoicePaid',
);
```

```vue tab=Vue
<script setup lang="ts">
import { useEchoNotification } from "@laravel/echo-vue";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
    'App.Notifications.InvoicePaid',
);
</script>
```

```svelte tab=Svelte
<script>
import { useEchoNotification } from "@laravel/echo-svelte";

useEchoNotification(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.type);
    },
    'App.Notifications.InvoicePaid',
);
</script>
```

ويمكنك أيضًا تحديد شكل بيانات الـ payload الخاصة بالإشعار، مما يوفّر أمانًا أكبر في الأنواع وراحة أكبر في التحرير:

```ts
type InvoicePaidNotification = {
    invoice_id: number;
    created_at: string;
};

useEchoNotification<InvoicePaidNotification>(
    `App.Models.User.${userId}`,
    (notification) => {
        console.log(notification.invoice_id);
        console.log(notification.created_at);
        console.log(notification.type);
    },
    'App.Notifications.InvoicePaid',
);
```

<a name="customizing-the-notification-channel"></a>
#### تخصيص الـ notification channel

إذا أردت تخصيص الـ channel الذي تُرسَل عبره إشعارات الـ broadcast الخاصة بكيان ما، يمكنك تعريف الدالة `receivesBroadcastNotificationsOn` في الكيان القابل للإشعار:

```php
<?php

namespace App\Models;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * The channels the user receives notification broadcasts on.
     */
    public function receivesBroadcastNotificationsOn(): string
    {
        return 'users.'.$this->id;
    }
}
```

<a name="sms-notifications"></a>
## إشعارات الرسائل النصية القصيرة

<a name="sms-prerequisites"></a>
### المتطلبات المسبقة

يعتمد إرسال إشعارات الرسائل النصية القصيرة في Laravel على [Vonage](https://www.vonage.com/) (المعروفة سابقًا باسم Nexmo). وقبل أن تتمكن من إرسال الإشعارات عبر Vonage، عليك تثبيت الـ packages `laravel/vonage-notification-channel` و`guzzlehttp/guzzle`:

```shell
composer require laravel/vonage-notification-channel guzzlehttp/guzzle
```

يتضمن الـ package [ملف إعدادات](https://github.com/laravel/vonage-notification-channel/blob/3.x/config/vonage.php). ومع ذلك، لا يلزمك تصدير ملف الإعدادات هذا إلى تطبيقك. يمكنك ببساطة استخدام متغيرَي البيئة (environment variable) `VONAGE_KEY` و`VONAGE_SECRET` لتحديد مفتاحَي Vonage العام والسري.

وبعد تحديد المفتاحين، عليك ضبط متغير البيئة `VONAGE_SMS_FROM` الذي يحدد رقم الهاتف الذي سترسَل منه رسائلك النصية القصيرة افتراضيًا. يمكنك توليد رقم الهاتف هذا من لوحة تحكم Vonage:

```ini
VONAGE_SMS_FROM=15556666666
```

<a name="formatting-sms-notifications"></a>
### تنسيق إشعارات الرسائل النصية القصيرة

إذا كان الإشعار يدعم الإرسال رسالةً نصية قصيرة، فعليك تعريف الدالة `toVonage` في صنف (class) الإشعار. ستستقبل هذه الدالة كيانًا قابلًا للإشعار `$notifiable` ويجب أن تُرجع نسخة (instance) من `Illuminate\Notifications\Messages\VonageMessage`:

```php
use Illuminate\Notifications\Messages\VonageMessage;

/**
 * Get the Vonage / SMS representation of the notification.
 */
public function toVonage(object $notifiable): VonageMessage
{
    return (new VonageMessage)
        ->content('Your SMS message content');
}
```

<a name="unicode-content"></a>
#### محتوى Unicode

إذا كانت رسالتك النصية ستحتوي على محارف Unicode، فعليك استدعاء الدالة `unicode` عند إنشاء نسخة (instance) `VonageMessage`:

```php
use Illuminate\Notifications\Messages\VonageMessage;

/**
 * Get the Vonage / SMS representation of the notification.
 */
public function toVonage(object $notifiable): VonageMessage
{
    return (new VonageMessage)
        ->content('Your unicode message')
        ->unicode();
}
```

<a name="customizing-the-from-number"></a>
### تخصيص رقم المرسِل «From»

إذا أردت إرسال بعض الإشعارات من رقم هاتف مختلف عن الرقم المحدد في متغير البيئة (environment variable) `VONAGE_SMS_FROM`، يمكنك استدعاء الدالة `from` على نسخة (instance) `VonageMessage`:

```php
use Illuminate\Notifications\Messages\VonageMessage;

/**
 * Get the Vonage / SMS representation of the notification.
 */
public function toVonage(object $notifiable): VonageMessage
{
    return (new VonageMessage)
        ->content('Your SMS message content')
        ->from('15554443333');
}
```

<a name="adding-a-client-reference"></a>
### إضافة مرجع العميل

إذا أردت تتبّع التكاليف لكل مستخدم أو فريق أو عميل، يمكنك إضافة «مرجع عميل» (client reference) إلى الإشعار. ستتيح لك Vonage توليد تقارير باستخدام مرجع العميل هذا لتفهم بصورة أفضل استخدام عميل معيّن للرسائل النصية القصيرة. يمكن أن يكون مرجع العميل أي سلسلة نصية (string) لا يتجاوز طولها 40 محرفًا:

```php
use Illuminate\Notifications\Messages\VonageMessage;

/**
 * Get the Vonage / SMS representation of the notification.
 */
public function toVonage(object $notifiable): VonageMessage
{
    return (new VonageMessage)
        ->clientReference((string) $notifiable->id)
        ->content('Your SMS message content');
}
```

<a name="routing-sms-notifications"></a>
### توجيه إشعارات الرسائل النصية القصيرة

لتوجيه إشعارات Vonage إلى رقم الهاتف الصحيح، عرّف الدالة `routeNotificationForVonage` في كيانك القابل للإشعار:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Notifications\Notification;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * Route notifications for the Vonage channel.
     */
    public function routeNotificationForVonage(Notification $notification): string
    {
        return $this->phone_number;
    }
}
```

<a name="slack-notifications"></a>
## إشعارات Slack

<a name="slack-prerequisites"></a>
### المتطلبات المسبقة

قبل إرسال إشعارات Slack، عليك تثبيت الـ Slack notification channel عبر Composer:

```shell
composer require laravel/slack-notification-channel
```

وإضافة إلى ذلك، يجب أن تنشئ [تطبيق Slack](https://api.slack.com/apps?new_app=1) (Slack App) لمساحة عمل Slack الخاصة بك.

إذا كنت تحتاج فقط إلى إرسال الإشعارات إلى مساحة عمل Slack نفسها التي أُنشئ فيها التطبيق، فتأكد من أن تطبيقك يملك الـ scopes التالية: `chat:write` و`chat:write.public` و`chat:write.customize`. يمكن إضافة هذه الـ scopes من تبويب إدارة التطبيق «OAuth & Permissions» داخل Slack.

بعد ذلك، انسخ «Bot User OAuth Token» الخاص بالتطبيق وضعه داخل مصفوفة (array) الإعدادات `slack` في ملف الإعدادات `services.php` في تطبيقك. يمكنك إيجاد هذا الـ token في تبويب «OAuth & Permissions» داخل Slack:

```php
'slack' => [
    'notifications' => [
        'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
        'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
    ],
],
```

<a name="slack-app-distribution"></a>
#### توزيع التطبيق

إذا كان تطبيقك سيرسل إشعارات إلى مساحات عمل Slack خارجية يملكها مستخدمو تطبيقك، فعليك «توزيع» تطبيقك عبر Slack. يمكن إدارة توزيع التطبيق من تبويب «Manage Distribution» الخاص بتطبيقك داخل Slack. وبعد توزيع تطبيقك، يمكنك استخدام [Socialite](/docs/{{version}}/socialite) [للحصول على Slack Bot tokens](/docs/{{version}}/socialite#slack-bot-scopes) نيابةً عن مستخدمي تطبيقك.

<a name="formatting-slack-notifications"></a>
### تنسيق إشعارات Slack

إذا كان الإشعار يدعم الإرسال على شكل رسالة Slack، فعليك تعريف الدالة `toSlack` في صنف (class) الإشعار. ستستقبل هذه الدالة كيانًا قابلًا للإشعار `$notifiable` ويجب أن تُرجع نسخة (instance) من `Illuminate\Notifications\Slack\SlackMessage`. يمكنك بناء إشعارات غنية باستخدام [الـ Block Kit API في Slack](https://api.slack.com/block-kit). يمكن معاينة المثال التالي في [منشئ Block Kit من Slack](https://app.slack.com/block-kit-builder/T01KWS6K23Z#%7B%22blocks%22:%5B%7B%22type%22:%22header%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Invoice%20Paid%22%7D%7D,%7B%22type%22:%22context%22,%22elements%22:%5B%7B%22type%22:%22plain_text%22,%22text%22:%22Customer%20%231234%22%7D%5D%7D,%7B%22type%22:%22section%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22An%20invoice%20has%20been%20paid.%22%7D,%22fields%22:%5B%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Invoice%20No:*%5Cn1000%22%7D,%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Invoice%20Recipient:*%5Cntaylor@laravel.com%22%7D%5D%7D,%7B%22type%22:%22divider%22%7D,%7B%22type%22:%22section%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Congratulations!%22%7D%7D%5D%7D):

```php
use Illuminate\Notifications\Slack\BlockKit\Blocks\ContextBlock;
use Illuminate\Notifications\Slack\BlockKit\Blocks\SectionBlock;
use Illuminate\Notifications\Slack\SlackMessage;

/**
 * Get the Slack representation of the notification.
 */
public function toSlack(object $notifiable): SlackMessage
{
    return (new SlackMessage)
        ->text('One of your invoices has been paid!')
        ->headerBlock('Invoice Paid')
        ->contextBlock(function (ContextBlock $block) {
            $block->text('Customer #1234');
        })
        ->sectionBlock(function (SectionBlock $block) {
            $block->text('An invoice has been paid.');
            $block->field("*Invoice No:*\n1000")->markdown();
            $block->field("*Invoice Recipient:*\ntaylor@laravel.com")->markdown();
        })
        ->dividerBlock()
        ->sectionBlock(function (SectionBlock $block) {
            $block->text('Congratulations!');
        });
}
```

<a name="using-slacks-block-kit-builder-template"></a>
#### استخدام الـ template الخاص بمنشئ Block Kit من Slack

بدلًا من استخدام دوال بناء الرسائل السلسة (fluent) لإنشاء رسالة Block Kit، يمكنك تمرير الـ payload الخام بصيغة JSON الذي يولّده منشئ Block Kit من Slack إلى الدالة `usingBlockKitTemplate`:

```php
use Illuminate\Notifications\Slack\SlackMessage;
use Illuminate\Support\Str;

/**
 * Get the Slack representation of the notification.
 */
public function toSlack(object $notifiable): SlackMessage
{
    $template = <<<JSON
        {
          "blocks": [
            {
              "type": "header",
              "text": {
                "type": "plain_text",
                "text": "Team Announcement"
              }
            },
            {
              "type": "section",
              "text": {
                "type": "plain_text",
                "text": "We are hiring!"
              }
            }
          ]
        }
    JSON;

    return (new SlackMessage)
        ->usingBlockKitTemplate($template);
}
```

<a name="slack-interactivity"></a>
### التفاعلية في Slack

يوفّر نظام إشعارات Block Kit في Slack ميزات قوية [للتعامل مع تفاعل المستخدم](https://api.slack.com/interactivity/handling). للاستفادة من هذه الميزات، يجب تفعيل «Interactivity» في تطبيق Slack الخاص بك وضبط «Request URL» يشير إلى رابط URL يقدّمه تطبيقك. يمكن إدارة هذه الإعدادات من تبويب إدارة التطبيق «Interactivity & Shortcuts» داخل Slack.

في المثال التالي، الذي يستخدم الدالة `actionsBlock`، سترسل Slack طلب (request) `POST` إلى «Request URL» الخاص بك بـ payload يتضمن مستخدم Slack الذي نقر الزر، ومعرّف الزر المنقور، وغير ذلك. ويمكن لتطبيقك بعدها تحديد الإجراء الذي يجب اتخاذه بناءً على الـ payload. كما يجب أن [تتحقق من أن الطلب](https://api.slack.com/authentication/verifying-requests-from-slack) صادر فعلًا من Slack:

```php
use Illuminate\Notifications\Slack\BlockKit\Blocks\ActionsBlock;
use Illuminate\Notifications\Slack\BlockKit\Blocks\ContextBlock;
use Illuminate\Notifications\Slack\BlockKit\Blocks\SectionBlock;
use Illuminate\Notifications\Slack\SlackMessage;

/**
 * Get the Slack representation of the notification.
 */
public function toSlack(object $notifiable): SlackMessage
{
    return (new SlackMessage)
        ->text('One of your invoices has been paid!')
        ->headerBlock('Invoice Paid')
        ->contextBlock(function (ContextBlock $block) {
            $block->text('Customer #1234');
        })
        ->sectionBlock(function (SectionBlock $block) {
            $block->text('An invoice has been paid.');
        })
        ->actionsBlock(function (ActionsBlock $block) {
             // ID defaults to "button_acknowledge_invoice"...
            $block->button('Acknowledge Invoice')->primary();

            // Manually configure the ID...
            $block->button('Deny')->danger()->id('deny_invoice');
        });
}
```

<a name="slack-confirmation-modals"></a>
#### نوافذ التأكيد المنبثقة

إذا أردت إلزام المستخدمين بتأكيد إجراء ما قبل تنفيذه، يمكنك استدعاء الدالة `confirm` عند تعريف الزر. تقبل الدالة `confirm` رسالة وclosure يستقبل نسخة (instance) `ConfirmObject`:

```php
use Illuminate\Notifications\Slack\BlockKit\Blocks\ActionsBlock;
use Illuminate\Notifications\Slack\BlockKit\Blocks\ContextBlock;
use Illuminate\Notifications\Slack\BlockKit\Blocks\SectionBlock;
use Illuminate\Notifications\Slack\BlockKit\Composites\ConfirmObject;
use Illuminate\Notifications\Slack\SlackMessage;

/**
 * Get the Slack representation of the notification.
 */
public function toSlack(object $notifiable): SlackMessage
{
    return (new SlackMessage)
        ->text('One of your invoices has been paid!')
        ->headerBlock('Invoice Paid')
        ->contextBlock(function (ContextBlock $block) {
            $block->text('Customer #1234');
        })
        ->sectionBlock(function (SectionBlock $block) {
            $block->text('An invoice has been paid.');
        })
        ->actionsBlock(function (ActionsBlock $block) {
            $block->button('Acknowledge Invoice')
                ->primary()
                ->confirm(
                    'Acknowledge the payment and send a thank you email?',
                    function (ConfirmObject $dialog) {
                        $dialog->confirm('Yes');
                        $dialog->deny('No');
                    }
                );
        });
}
```

<a name="inspecting-slack-blocks"></a>
#### فحص كتل Slack

إذا أردت أن تفحص بسرعة الكتل (blocks) التي تبنيها، يمكنك استدعاء الدالة `dd` على نسخة (instance) `SlackMessage`. ستولّد الدالة `dd` رابط URL إلى [منشئ Block Kit](https://app.slack.com/block-kit-builder/) في Slack وتطبعه، وهو يعرض معاينة للـ payload والإشعار في متصفحك. ويمكنك تمرير `true` إلى الدالة `dd` لطباعة الـ payload الخام:

```php
return (new SlackMessage)
    ->text('One of your invoices has been paid!')
    ->headerBlock('Invoice Paid')
    ->dd();
```

<a name="routing-slack-notifications"></a>
### توجيه إشعارات Slack

لتوجيه إشعارات Slack إلى فريق Slack والـ channel المناسبين، عرّف الدالة `routeNotificationForSlack` في الـ model القابل للإشعار لديك. يمكن لهذه الدالة إرجاع إحدى ثلاث قيم:

- `null`: وتعني إحالة التوجيه إلى الـ channel المضبوط في الإشعار نفسه. يمكنك استخدام الدالة `to` عند بناء `SlackMessage` لضبط الـ channel داخل الإشعار.
- سلسلة نصية (string) تحدد الـ Slack channel الذي سيُرسَل إليه الإشعار، مثل `#support-channel`.
- نسخة (instance) من `SlackRoute`، تتيح لك تحديد OAuth token واسم الـ channel، مثل `SlackRoute::make($this->slack_channel, $this->slack_token)`. يجب استخدام هذه الطريقة لإرسال الإشعارات إلى مساحات العمل الخارجية.

فمثلًا، إرجاع `#support-channel` من الدالة `routeNotificationForSlack` سيرسل الإشعار إلى الـ channel `#support-channel` في مساحة العمل المرتبطة بـ«Bot User OAuth Token» الموجود في ملف الإعدادات `services.php` في تطبيقك:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Notifications\Notification;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * Route notifications for the Slack channel.
     */
    public function routeNotificationForSlack(Notification $notification): mixed
    {
        return '#support-channel';
    }
}
```

<a name="notifying-external-slack-workspaces"></a>
### إشعار مساحات عمل Slack الخارجية

> [!NOTE]
> قبل إرسال الإشعارات إلى مساحات عمل Slack الخارجية، يجب [توزيع](#slack-app-distribution) تطبيق Slack الخاص بك.

بالطبع، ستحتاج كثيرًا إلى إرسال الإشعارات إلى مساحات عمل Slack التي يملكها مستخدمو تطبيقك. ولفعل ذلك، عليك أولًا الحصول على Slack OAuth token للمستخدم. لحسن الحظ، يتضمن [Laravel Socialite](/docs/{{version}}/socialite) driver خاصًا بـ Slack يتيح لك مصادقة (authentication) مستخدمي تطبيقك مع Slack بسهولة و[الحصول على bot token](/docs/{{version}}/socialite#slack-bot-scopes).

وبعد الحصول على الـ bot token وتخزينه في قاعدة بيانات تطبيقك، يمكنك استخدام الدالة `SlackRoute::make` لتوجيه الإشعار إلى مساحة عمل المستخدم. وإضافة إلى ذلك، سيحتاج تطبيقك على الأرجح إلى إتاحة الفرصة للمستخدم لتحديد الـ channel الذي يجب إرسال الإشعارات إليه:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Slack\SlackRoute;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * Route notifications for the Slack channel.
     */
    public function routeNotificationForSlack(Notification $notification): mixed
    {
        return SlackRoute::make($this->slack_channel, $this->slack_token);
    }
}
```

<a name="localizing-notifications"></a>
## توطين الإشعارات

يتيح لك Laravel إرسال الإشعارات بلغة محلية (locale) مختلفة عن اللغة المحلية الحالية لطلب (request) HTTP، بل ويتذكر هذه اللغة إذا وُضع الإشعار في الـ queue.

ولتحقيق ذلك، يوفّر الصنف (class) `Illuminate\Notifications\Notification` الدالة `locale` لضبط اللغة المطلوبة. سيتحول التطبيق إلى هذه اللغة أثناء معالجة الإشعار، ثم يعود إلى اللغة السابقة عند اكتمال المعالجة:

```php
$user->notify((new InvoicePaid($invoice))->locale('es'));
```

ويمكن أيضًا تحقيق التوطين (localization) لإشعارات عدة كيانات قابلة للإشعار عبر الـ facade `Notification`:

```php
Notification::locale('es')->send(
    $users, new InvoicePaid($invoice)
);
```

<a name="user-preferred-locales"></a>
#### اللغات المحلية المفضلة للمستخدمين

تخزّن التطبيقات أحيانًا اللغة المفضلة لكل مستخدم. بتنفيذ (implement) الـ contract `HasLocalePreference` في الـ model القابل للإشعار لديك، يمكنك توجيه Laravel إلى استخدام هذه اللغة المخزّنة عند إرسال الإشعار:

```php
use Illuminate\Contracts\Translation\HasLocalePreference;

class User extends Model implements HasLocalePreference
{
    /**
     * Get the user's preferred locale.
     */
    public function preferredLocale(): string
    {
        return $this->locale;
    }
}
```

وبعد تنفيذ الواجهة (interface)، سيستخدم Laravel اللغة المفضلة تلقائيًا عند إرسال الإشعارات والـ mailables إلى الـ model. ولذلك لا حاجة إلى استدعاء الدالة `locale` عند استخدام هذه الواجهة:

```php
$user->notify(new InvoicePaid($invoice));
```

<a name="testing"></a>
## الاختبار

يمكنك استخدام الدالة `fake` في الـ facade `Notification` لمنع إرسال الإشعارات. فعادةً لا يتعلق إرسال الإشعارات بالشيفرة التي تختبرها فعلًا. وفي الغالب يكفي أن تتأكد ببساطة من أن Laravel أُمر بإرسال إشعار معيّن.

بعد استدعاء الدالة `fake` في الـ facade `Notification`، يمكنك التأكد من صدور الأمر بإرسال الإشعارات إلى المستخدمين، بل وفحص البيانات التي استقبلتها الإشعارات:

```php tab=Pest
<?php

use App\Notifications\OrderShipped;
use Illuminate\Support\Facades\Notification;

test('orders can be shipped', function () {
    Notification::fake();

    // Perform order shipping...

    // Assert that no notifications were sent...
    Notification::assertNothingSent();

    // Assert a notification was sent to the given users...
    Notification::assertSentTo(
        [$user], OrderShipped::class
    );

    // Assert a notification was not sent...
    Notification::assertNotSentTo(
        [$user], AnotherNotification::class
    );

    // Assert a notification was sent twice...
    Notification::assertSentTimes(WeeklyReminder::class, 2);

    // Assert that a notification was sent to a user exactly once...
    Notification::assertSentToOnce($user, OrderShipped::class);

    // Assert that a given number of notifications were sent...
    Notification::assertCount(3);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Notifications\OrderShipped;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_orders_can_be_shipped(): void
    {
        Notification::fake();

        // Perform order shipping...

        // Assert that no notifications were sent...
        Notification::assertNothingSent();

        // Assert a notification was sent to the given users...
        Notification::assertSentTo(
            [$user], OrderShipped::class
        );

        // Assert a notification was not sent...
        Notification::assertNotSentTo(
            [$user], AnotherNotification::class
        );

        // Assert a notification was sent twice...
        Notification::assertSentTimes(WeeklyReminder::class, 2);

        // Assert that a notification was sent to a user exactly once...
        Notification::assertSentToOnce($user, OrderShipped::class);

        // Assert that a given number of notifications were sent...
        Notification::assertCount(3);
    }
}
```

يمكنك تمرير closure إلى الدالة `assertSentTo` أو `assertNotSentTo` للتأكد من إرسال إشعار يجتاز «اختبار صحة» (truth test) معيّنًا. وإذا أُرسل إشعار واحد على الأقل يجتاز اختبار الصحة المعطى، فسينجح الـ assertion:

```php
Notification::assertSentTo(
    $user,
    function (OrderShipped $notification, array $channels) use ($order) {
        return $notification->order->id === $order->id;
    }
);
```

وبدلًا من ذلك، يمكنك تمرير مصفوفة (array) بقيم الخصائص (property) المتوقعة وسيطًا (argument) ثالثًا إلى `assertSentTo` أو `assertNotSentTo`:

```php
Notification::assertSentTo($user, OrderShipped::class, ['order' => $order]);
```

يجب أن تتطابق جميع الخصائص المحددة. تُقارَن القيم بالمساواة الصارمة، بينما تُقارَن الـ models في Eloquent باستخدام دالتها `is`. ويمكنك أيضًا تمرير مصفوفة بقيم الخصائص المتوقعة وسيطًا ثانيًا إلى `assertSentOnDemand`.

<a name="testing-on-demand-notifications"></a>
#### الإشعارات عند الطلب

إذا كانت الشيفرة التي تختبرها ترسل [إشعارات عند الطلب](#on-demand-notifications)، فيمكنك اختبار إرسال الإشعار عند الطلب عبر الدالة `assertSentOnDemand`:

```php
Notification::assertSentOnDemand(OrderShipped::class);
Notification::assertSentOnDemandOnce(OrderShipped::class);
```

بتمرير closure وسيطًا (argument) ثانيًا إلى الدالة `assertSentOnDemand`، يمكنك معرفة ما إذا كان الإشعار عند الطلب قد أُرسل إلى عنوان الـ route الصحيح:

```php
Notification::assertSentOnDemand(
    OrderShipped::class,
    function (OrderShipped $notification, array $channels, object $notifiable) use ($user) {
        return $notifiable->routes['mail'] === $user->email;
    }
);
```

<a name="notification-events"></a>
## أحداث الإشعارات

<a name="notification-sending-event"></a>
#### حدث بدء إرسال الإشعار

عند بدء إرسال إشعار، يعمل نظام الإشعارات dispatch للحدث (event) `Illuminate\Notifications\Events\NotificationSending`. ويحتوي هذا الحدث على الكيان «القابل للإشعار» ونسخة (instance) الإشعار نفسها. يمكنك إنشاء [الـ event listeners](/docs/{{version}}/events) لهذا الحدث داخل تطبيقك:

```php
use Illuminate\Notifications\Events\NotificationSending;

class CheckNotificationStatus
{
    /**
     * Handle the event.
     */
    public function handle(NotificationSending $event): void
    {
        // ...
    }
}
```

لن يُرسَل الإشعار إذا أرجع الـ event listener الخاص بالحدث `NotificationSending` القيمة `false` من دالته `handle`:

```php
/**
 * Handle the event.
 */
public function handle(NotificationSending $event): bool
{
    return false;
}
```

داخل الـ event listener، يمكنك الوصول إلى الخصائص (property) `notifiable` و`notification` و`channel` في الحدث لمعرفة المزيد عن مستلم الإشعار أو عن الإشعار نفسه:

```php
/**
 * Handle the event.
 */
public function handle(NotificationSending $event): void
{
    // $event->channel
    // $event->notifiable
    // $event->notification
}
```

<a name="notification-sent-event"></a>
#### حدث اكتمال إرسال الإشعار

بعد إرسال إشعار، يعمل نظام الإشعارات dispatch لـ[الحدث](/docs/{{version}}/events) (event) `Illuminate\Notifications\Events\NotificationSent`. ويحتوي هذا الحدث على الكيان «القابل للإشعار» ونسخة (instance) الإشعار نفسها. يمكنك إنشاء [الـ event listeners](/docs/{{version}}/events) لهذا الحدث داخل تطبيقك:

```php
use Illuminate\Notifications\Events\NotificationSent;

class LogNotification
{
    /**
     * Handle the event.
     */
    public function handle(NotificationSent $event): void
    {
        // ...
    }
}
```

داخل الـ event listener، يمكنك الوصول إلى الخصائص (property) `notifiable` و`notification` و`channel` و`response` في الحدث لمعرفة المزيد عن مستلم الإشعار أو عن الإشعار نفسه:

```php
/**
 * Handle the event.
 */
public function handle(NotificationSent $event): void
{
    // $event->channel
    // $event->notifiable
    // $event->notification
    // $event->response
}
```

<a name="custom-channels"></a>
## الـ channels المخصصة

يأتي Laravel مع عدد قليل من الـ notification channels، لكنك قد ترغب في كتابة drivers خاصة بك لتسليم الإشعارات عبر channels أخرى. وLaravel يجعل ذلك بسيطًا. للبدء، عرّف صنفًا (class) يحتوي على الدالة `send`. يجب أن تستقبل الدالة وسيطين (argument): `$notifiable` و`$notification`.

داخل الدالة `send`، يمكنك استدعاء دوال (method) الإشعار لجلب كائن (object) رسالة يفهمه الـ channel، ثم إرسال الإشعار إلى النسخة (instance) `$notifiable` بالطريقة التي تراها:

```php
<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class VoiceChannel
{
    /**
     * Send the given notification.
     */
    public function send(object $notifiable, Notification $notification): void
    {
        $message = $notification->toVoice($notifiable);

        // Send notification to the $notifiable instance...
    }
}
```

بعد تعريف صنف الـ notification channel، يمكنك إرجاع اسم الصنف من الدالة `via` في أي من إشعاراتك. في هذا المثال، يمكن للدالة `toVoice` في إشعارك أن تُرجع أي كائن تختاره لتمثيل الرسائل الصوتية. فمثلًا، يمكنك تعريف صنفك `VoiceMessage` لتمثيل هذه الرسائل:

```php
<?php

namespace App\Notifications;

use App\Notifications\Messages\VoiceMessage;
use App\Notifications\VoiceChannel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoicePaid extends Notification
{
    use Queueable;

    /**
     * Get the notification channels.
     */
    public function via(object $notifiable): string
    {
        return VoiceChannel::class;
    }

    /**
     * Get the voice representation of the notification.
     */
    public function toVoice(object $notifiable): VoiceMessage
    {
        // ...
    }
}
```
