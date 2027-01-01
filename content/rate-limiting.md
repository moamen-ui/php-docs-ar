# الـ rate limiting

- [مقدمة](#introduction)
    - [إعدادات الـ cache](#cache-configuration)
- [الاستخدام الأساسي](#basic-usage)
    - [زيادة المحاولات يدويًا](#manually-incrementing-attempts)
    - [مسح المحاولات](#clearing-attempts)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel واجهة مجرّدة بسيطة الاستخدام لـ rate limiting، وهي تتيح بالتعاون مع [الـ cache](cache) في تطبيقك طريقة سهلة لتقييد أي إجراء خلال فترة زمنية محددة.

> [!NOTE]
> إذا كنت مهتمًا بتطبيق rate limiting على طلبات (request) HTTP الواردة، فراجع [توثيق الـ middleware الخاص بالـ rate limiter](/docs/{{version}}/routing#rate-limiting).

<a name="cache-configuration"></a>
### إعدادات الـ cache

يستخدم الـ rate limiter عادةً الـ cache الافتراضي لتطبيقك، كما يحدده المفتاح `default` في ملف الإعدادات `cache`. ومع ذلك، يمكنك تحديد الـ cache driver الذي يستخدمه الـ rate limiter عبر تعريف المفتاح `limiter` في ملف الإعدادات `cache` الخاص بتطبيقك:

```php
'default' => env('CACHE_STORE', 'database'),

'limiter' => 'redis', // [tl! add]
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

يمكنك استخدام الـ facade `Illuminate\Support\Facades\RateLimiter` للتعامل مع الـ rate limiter. وأبسط دالة يوفّرها الـ rate limiter هي الدالة `attempt`، التي تحدّ معدل تنفيذ callback معيّن خلال عدد محدد من الثواني.

تُرجع الدالة `attempt` القيمة `false` عندما لا تتبقى للـ callback أي محاولات متاحة؛ وإلا فإنها تُرجع نتيجة الـ callback أو `true`. الوسيط (argument) الأول الذي تقبله الدالة `attempt` هو «مفتاح» الـ rate limiter، ويمكن أن يكون أي سلسلة نصية (string) تختارها تمثّل الإجراء الذي يُحدَّد معدله:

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

عند الحاجة، يمكنك تمرير وسيط رابع إلى الدالة `attempt`، وهو «معدل الانقضاء» (decay rate)، أي عدد الثواني التي تمرّ قبل إعادة ضبط المحاولات المتاحة. على سبيل المثال، يمكننا تعديل المثال السابق للسماح بخمس محاولات كل دقيقتين:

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

إذا أردت التعامل مع الـ rate limiter يدويًا، فهناك عدة دوال أخرى متاحة. فعلى سبيل المثال، يمكنك استدعاء الدالة `tooManyAttempts` لمعرفة ما إذا كان مفتاح معيّن للـ rate limiter قد تجاوز الحد الأقصى لعدد المحاولات المسموح بها في الدقيقة:

```php
use Illuminate\Support\Facades\RateLimiter;

if (RateLimiter::tooManyAttempts('send-message:'.$user->id, $perMinute = 5)) {
    return 'Too many attempts!';
}

RateLimiter::increment('send-message:'.$user->id);

// Send message...
```

عند تطبيق rate limiting على endpoint قد يتلقى كثيرًا من الطلبات (request) في الوقت نفسه، قد ترغب في فحص القيمة التي تُرجعها الدالة `increment` بدلًا من استخدام `tooManyAttempts` و`increment` عمليتين منفصلتين. وعند استخدام `redis` أو `memcached` أو `database` من الـ cache stores، تُزاد هذه القيمة بصورة ذرّية (atomic)، مما يضمن أن يحصل كل طلب من هذه الطلبات على عدد فريد:

```php
use Illuminate\Support\Facades\RateLimiter;

$perMinute = 5;

if (RateLimiter::increment('send-message:'.$user->id) > $perMinute) {
    return 'Too many attempts!';
}

// Send message...
```

أو يمكنك استخدام الدالة `remaining` لجلب عدد المحاولات المتبقية لمفتاح معيّن. وإذا بقيت محاولات لهذا المفتاح، فيمكنك استدعاء الدالة `increment` لزيادة العدد الإجمالي للمحاولات:

```php
use Illuminate\Support\Facades\RateLimiter;

if (RateLimiter::remaining('send-message:'.$user->id, $perMinute = 5)) {
    RateLimiter::increment('send-message:'.$user->id);

    // Send message...
}
```

وإذا أردت زيادة قيمة مفتاح معيّن للـ rate limiter بأكثر من واحد، فيمكنك تمرير المقدار المطلوب إلى الدالة `increment`:

```php
RateLimiter::increment('send-message:'.$user->id, amount: 5);
```

<a name="determining-limiter-availability"></a>
#### تحديد توفّر الـ rate limiter

عندما لا تتبقى للمفتاح أي محاولات، تُرجع الدالة `availableIn` عدد الثواني المتبقية حتى تتاح محاولات جديدة:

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

يمكنك إعادة ضبط عدد المحاولات لمفتاح معيّن للـ rate limiter باستخدام الدالة `clear`. فعلى سبيل المثال، يمكنك إعادة ضبط عدد المحاولات عندما يقرأ المستلم رسالة معيّنة:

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
