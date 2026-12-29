# تحديد المعدل

- [مقدمة](#introduction)
    - [إعدادات ذاكرة التخزين المؤقت](#cache-configuration)
- [الاستخدام الأساسي](#basic-usage)
    - [زيادة المحاولات يدويًا](#manually-incrementing-attempts)
    - [مسح المحاولات](#clearing-attempts)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel واجهة مجرّدة بسيطة الاستخدام لتحديد المعدل (rate limiting)، وهي تتيح بالتعاون مع [ذاكرة التخزين المؤقت](cache) في تطبيقك طريقة سهلة لتقييد أي إجراء خلال فترة زمنية محددة.

> [!NOTE]
> إذا كنت تريد تحديد معدل طلبات HTTP الواردة، فراجع [توثيق البرمجية الوسيطة لتحديد المعدل](/docs/{{version}}/routing#rate-limiting).

<a name="cache-configuration"></a>
### إعدادات ذاكرة التخزين المؤقت

يستخدم محدِّد المعدل عادةً ذاكرة التخزين المؤقت الافتراضية لتطبيقك، كما يحددها المفتاح `default` في ملف الإعدادات `cache`. ومع ذلك، يمكنك تحديد مشغّل ذاكرة التخزين المؤقت (driver) الذي يستخدمه محدِّد المعدل عبر تعريف المفتاح `limiter` في ملف الإعدادات `cache` الخاص بتطبيقك:

```php
'default' => env('CACHE_STORE', 'database'),

'limiter' => 'redis', // [tl! add]
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

يمكنك استخدام الواجهة الساكنة (facade) `Illuminate\Support\Facades\RateLimiter` للتعامل مع محدِّد المعدل. وأبسط تابع يوفّره محدِّد المعدل هو التابع `attempt`، الذي يحدّ معدل تنفيذ دالة رد نداء (callback) معيّنة خلال عدد محدد من الثواني.

يُرجع التابع `attempt` القيمة `false` عندما لا تتبقى للدالة أي محاولات متاحة؛ وإلا فإنه يُرجع نتيجة الدالة أو `true`. الوسيط الأول الذي يقبله التابع `attempt` هو «مفتاح» محدِّد المعدل، ويمكن أن يكون أي سلسلة نصية تختارها تمثّل الإجراء الذي يُحدَّد معدله:

```php
use Illuminate\Support\Facades\RateLimiter;

$executed = RateLimiter::attempt(
    'send-message:'.$user->id,
    $perMinute = 5,
    function() {
        // Send message...
    }
);

if (! $executed) {
    return 'Too many messages sent!';
}
```

عند الحاجة، يمكنك تمرير وسيط رابع إلى التابع `attempt`، وهو «معدل الانقضاء» (decay rate)، أي عدد الثواني التي تمرّ قبل إعادة ضبط المحاولات المتاحة. على سبيل المثال، يمكننا تعديل المثال السابق للسماح بخمس محاولات كل دقيقتين:

```php
$executed = RateLimiter::attempt(
    'send-message:'.$user->id,
    $perTwoMinutes = 5,
    function() {
        // Send message...
    },
    $decayRate = 120,
);
```

<a name="manually-incrementing-attempts"></a>
### زيادة المحاولات يدويًا

إذا أردت التعامل مع محدِّد المعدل يدويًا، فهناك عدة توابع أخرى متاحة. فعلى سبيل المثال، يمكنك استدعاء التابع `tooManyAttempts` لمعرفة ما إذا كان مفتاح معيّن لمحدِّد المعدل قد تجاوز الحد الأقصى لعدد المحاولات المسموح بها في الدقيقة:

```php
use Illuminate\Support\Facades\RateLimiter;

if (RateLimiter::tooManyAttempts('send-message:'.$user->id, $perMinute = 5)) {
    return 'Too many attempts!';
}

RateLimiter::increment('send-message:'.$user->id);

// Send message...
```

عند تحديد معدل نقطة نهاية قد تتلقى كثيرًا من الطلبات في الوقت نفسه، قد ترغب في فحص القيمة التي يُرجعها التابع `increment` بدلًا من استخدام `tooManyAttempts` و`increment` عمليتين منفصلتين. وعند استخدام مخازن التخزين المؤقت `redis` أو `memcached` أو `database`، تُزاد هذه القيمة بصورة ذرّية (atomic)، مما يضمن أن يحصل كل طلب من هذه الطلبات على عدد فريد:

```php
use Illuminate\Support\Facades\RateLimiter;

$perMinute = 5;

if (RateLimiter::increment('send-message:'.$user->id) > $perMinute) {
    return 'Too many attempts!';
}

// Send message...
```

أو يمكنك استخدام التابع `remaining` لجلب عدد المحاولات المتبقية لمفتاح معيّن. وإذا بقيت محاولات لهذا المفتاح، فيمكنك استدعاء التابع `increment` لزيادة العدد الإجمالي للمحاولات:

```php
use Illuminate\Support\Facades\RateLimiter;

if (RateLimiter::remaining('send-message:'.$user->id, $perMinute = 5)) {
    RateLimiter::increment('send-message:'.$user->id);

    // Send message...
}
```

وإذا أردت زيادة قيمة مفتاح محدِّد المعدل بأكثر من واحد، فيمكنك تمرير المقدار المطلوب إلى التابع `increment`:

```php
RateLimiter::increment('send-message:'.$user->id, amount: 5);
```

<a name="determining-limiter-availability"></a>
#### تحديد توفّر المحاولات

عندما لا تتبقى للمفتاح أي محاولات، يُرجع التابع `availableIn` عدد الثواني المتبقية حتى تتاح محاولات جديدة:

```php
use Illuminate\Support\Facades\RateLimiter;

if (RateLimiter::tooManyAttempts('send-message:'.$user->id, $perMinute = 5)) {
    $seconds = RateLimiter::availableIn('send-message:'.$user->id);

    return 'You may try again in '.$seconds.' seconds.';
}

RateLimiter::increment('send-message:'.$user->id);

// Send message...
```

<a name="clearing-attempts"></a>
### مسح المحاولات

يمكنك إعادة ضبط عدد المحاولات لمفتاح محدِّد معدل معيّن باستخدام التابع `clear`. فعلى سبيل المثال، يمكنك إعادة ضبط عدد المحاولات عندما يقرأ المستلم رسالة معيّنة:

```php
use App\Models\Message;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Mark the message as read.
 */
public function read(Message $message): Message
{
    $message->markAsRead();

    RateLimiter::clear('send-message:'.$message->user_id);

    return $message;
}
```
