# معالجة الأخطاء

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
- [معالجة الاستثناءات](#handling-exceptions)
    - [الإبلاغ عن الاستثناءات](#reporting-exceptions)
    - [مستويات سجل الاستثناءات](#exception-log-levels)
    - [تجاهل الاستثناءات بحسب النوع](#ignoring-exceptions-by-type)
    - [تصيير الاستثناءات](#rendering-exceptions)
    - [الاستثناءات القابلة للإبلاغ والقابلة للتصيير](#renderable-exceptions)
- [تقييد الاستثناءات المُبلَّغ عنها](#throttling-reported-exceptions)
- [استثناءات HTTP](#http-exceptions)
    - [صفحات أخطاء HTTP المخصصة](#custom-http-error-pages)

<a name="introduction"></a>
## مقدمة

عندما تبدأ مشروع Laravel جديدًا، تكون معالجة الأخطاء والاستثناءات مُعدّة لك أصلًا؛ ومع ذلك، يمكنك في أي وقت استخدام التابع `withExceptions` في الملف `bootstrap/app.php` في تطبيقك لإدارة كيفية الإبلاغ عن الاستثناءات وتصييرها في تطبيقك.

والكائن `$exceptions` الممرَّر إلى الدالة المغلقة (closure) الخاصة بالتابع `withExceptions` هو نسخة من `Illuminate\Foundation\Configuration\Exceptions`، وهو المسؤول عن إدارة معالجة الاستثناءات في تطبيقك. وسنتعمق في هذا الكائن على امتداد هذا التوثيق.

<a name="configuration"></a>
## الإعدادات

يحدد الخيار `debug` في ملف الإعدادات `config/app.php` مقدار المعلومات التي تُعرض فعليًا للمستخدم عن الخطأ. وافتراضيًا، يلتزم هذا الخيار بقيمة متغير البيئة `APP_DEBUG` المخزَّنة في الملف `.env`.

أثناء التطوير المحلي، ينبغي أن تضبط متغير البيئة `APP_DEBUG` على `true`.

> [!WARNING]
> في بيئة الإنتاج، ينبغي أن تكون قيمة `APP_DEBUG` دائمًا `false`. فإذا ضُبطت القيمة على `true` في بيئة الإنتاج، فإنك تُعرّض قيم الإعدادات الحساسة للانكشاف أمام المستخدمين النهائيين لتطبيقك.

<a name="handling-exceptions"></a>
## معالجة الاستثناءات

<a name="reporting-exceptions"></a>
### الإبلاغ عن الاستثناءات

في Laravel، يُستخدم الإبلاغ عن الاستثناءات (exception reporting) لتسجيل الاستثناءات في السجلات أو إرسالها إلى خدمة خارجية مثل [Laravel Nightwatch](https://nightwatch.laravel.com) أو [Sentry](https://github.com/getsentry/sentry-laravel) أو [Flare](https://flareapp.io). وافتراضيًا، تُسجَّل الاستثناءات بحسب إعدادات [التسجيل](/docs/{{version}}/logging) (logging) لديك. ومع ذلك، لك حرية تسجيل الاستثناءات بالطريقة التي تريدها.

إذا احتجت إلى الإبلاغ عن أنواع مختلفة من الاستثناءات بطرق مختلفة، فيمكنك استخدام تابع الاستثناءات `report` في الملف `bootstrap/app.php` في تطبيقك لتسجيل دالة مغلقة تُنفَّذ عندما يلزم الإبلاغ عن استثناء من نوع معيّن. وسيحدد Laravel نوع الاستثناء الذي تُبلغ عنه الدالة المغلقة بفحص النوع المحدَّد (type-hint) في الدالة:

```php
use App\Exceptions\InvalidOrderException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->report(function (InvalidOrderException $e) {
        // ...
    });
})
```

عندما تسجّل دالة رد نداء (callback) مخصصة للإبلاغ عن الاستثناءات باستخدام التابع `report`، سيظل Laravel يسجّل الاستثناء باستخدام إعدادات التسجيل الافتراضية للتطبيق. وإذا أردت إيقاف انتشار الاستثناء إلى مكدّس التسجيل (logging stack) الافتراضي، فيمكنك استخدام التابع `stop` عند تعريف دالة الإبلاغ، أو إرجاع `false` من الدالة:

```php
use App\Exceptions\InvalidOrderException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->report(function (InvalidOrderException $e) {
        // ...
    })->stop();

    $exceptions->report(function (InvalidOrderException $e) {
        return false;
    });
})
```

> [!NOTE]
> لتخصيص الإبلاغ عن استثناء معيّن، يمكنك أيضًا استخدام [الاستثناءات القابلة للإبلاغ](/docs/{{version}}/errors#renderable-exceptions) (reportable exceptions).

<a name="global-log-context"></a>
#### سياق السجل العام

يضيف Laravel تلقائيًا معرّف المستخدم الحالي، إن كان متاحًا، إلى رسالة السجل الخاصة بكل استثناء بوصفه بيانات سياقية. ويمكنك تعريف بياناتك السياقية العامة باستخدام تابع الاستثناءات `context` في الملف `bootstrap/app.php` في تطبيقك. وستُضمَّن هذه المعلومات في رسالة السجل الخاصة بكل استثناء يكتبه تطبيقك:

```php
->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->context(fn () => [
        'foo' => 'bar',
    ]);
})
```

<a name="exception-log-context"></a>
#### سياق سجل الاستثناء

مع أن إضافة السياق إلى كل رسالة سجل قد تكون مفيدة، فقد يكون لاستثناء معيّن سياق فريد ترغب في تضمينه في سجلاتك. وبتعريف تابع `context` في أحد استثناءات تطبيقك، يمكنك تحديد أي بيانات متعلقة بذلك الاستثناء لتُضاف إلى إدخال ذلك الاستثناء في السجل:

```php
<?php

namespace App\Exceptions;

use Exception;

class InvalidOrderException extends Exception
{
    // ...

    /**
     * Get the exception's context information.
     *
     * @return array<string, mixed>
     */
    public function context(): array
    {
        return ['order_id' => $this->orderId];
    }
}
```

<a name="the-report-helper"></a>
#### الدالة المساعدة `report`

قد تحتاج أحيانًا إلى الإبلاغ عن استثناء مع مواصلة معالجة الطلب الحالي. وتتيح لك الدالة المساعدة `report` الإبلاغ عن استثناء بسرعة دون تصيير صفحة خطأ للمستخدم:

```php
public function isValid(string $value): bool
{
    try {
        // Validate the value...
    } catch (Throwable $e) {
        report($e);

        return false;
    }
}
```

<a name="deduplicating-reported-exceptions"></a>
#### إزالة التكرار من الاستثناءات المُبلَّغ عنها

إذا كنت تستخدم الدالة `report` في أنحاء تطبيقك، فقد تُبلغ أحيانًا عن الاستثناء نفسه عدة مرات، مما يُنشئ إدخالات مكررة في سجلاتك.

وإذا أردت التأكد من أن نسخة الاستثناء الواحدة لا يُبلَّغ عنها إلا مرة واحدة، فيمكنك استدعاء تابع الاستثناءات `dontReportDuplicates` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontReportDuplicates();
})
```

الآن، عند استدعاء الدالة المساعدة `report` مع نسخة الاستثناء نفسها، لن يُبلَّغ إلا عن الاستدعاء الأول:

```php
$original = new RuntimeException('Whoops!');

report($original); // reported

try {
    throw $original;
} catch (Throwable $caught) {
    report($caught); // ignored
}

report($original); // ignored
report($caught); // ignored
```

<a name="exception-log-levels"></a>
### مستويات سجل الاستثناءات

عندما تُكتب الرسائل في [سجلات](/docs/{{version}}/logging) تطبيقك، فإنها تُكتب بمستوى محدد من [مستويات السجل](/docs/{{version}}/logging#log-levels)، وهو يشير إلى خطورة الرسالة المسجَّلة أو أهميتها.

وكما ذُكر أعلاه، حتى عندما تسجّل دالة رد نداء مخصصة للإبلاغ عن الاستثناءات باستخدام التابع `report`، سيظل Laravel يسجّل الاستثناء باستخدام إعدادات التسجيل الافتراضية للتطبيق؛ ولكن بما أن مستوى السجل قد يؤثر أحيانًا في القنوات (channels) التي تُسجَّل عليها الرسالة، فقد ترغب في ضبط مستوى السجل الذي تُسجَّل به استثناءات معيّنة.

ولتحقيق ذلك، يمكنك استخدام تابع الاستثناءات `level` في الملف `bootstrap/app.php` في تطبيقك. ويستقبل هذا التابع نوع الاستثناء وسيطًا أول، ومستوى السجل وسيطًا ثانيًا:

```php
use PDOException;
use Psr\Log\LogLevel;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->level(PDOException::class, LogLevel::CRITICAL);
})
```

<a name="ignoring-exceptions-by-type"></a>
### تجاهل الاستثناءات بحسب النوع

عند بناء تطبيقك، ستكون هناك أنواع من الاستثناءات لا تريد الإبلاغ عنها أبدًا. ولتجاهل هذه الاستثناءات، يمكنك استخدام تابع الاستثناءات `dontReport` في الملف `bootstrap/app.php` في تطبيقك. فأي صنف يُمرَّر إلى هذا التابع لن يُبلَّغ عنه أبدًا؛ ومع ذلك قد يظل له منطق تصيير مخصص:

```php
use App\Exceptions\InvalidOrderException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontReport([
        InvalidOrderException::class,
    ]);
})
```

وبدلًا من ذلك، يمكنك ببساطة «وسم» صنف الاستثناء بالواجهة `Illuminate\Contracts\Debug\ShouldntReport`. وعندما يُوسَم استثناء بهذه الواجهة، فلن يبلّغ عنه معالج الاستثناءات في Laravel أبدًا:

```php
<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Contracts\Debug\ShouldntReport;

class PodcastProcessingException extends Exception implements ShouldntReport
{
    //
}
```

وإذا احتجت إلى تحكم أكبر في وقت تجاهل نوع معيّن من الاستثناءات، فيمكنك تمرير دالة مغلقة إلى التابع `dontReportWhen`:

```php
use App\Exceptions\InvalidOrderException;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontReportWhen(function (Throwable $e) {
        return $e instanceof PodcastProcessingException &&
               $e->reason() === 'Subscription expired';
    });
})
```

داخليًا، يتجاهل Laravel أصلًا بعض أنواع الأخطاء نيابةً عنك، مثل الاستثناءات الناتجة عن أخطاء HTTP برمز 404، واستجابات HTTP برمز 403 الناتجة عن عدم تطابق الأصل (origin)، واستجابات HTTP برمز 419 الناتجة عن رموز CSRF غير الصالحة. وإذا أردت توجيه Laravel إلى التوقف عن تجاهل نوع معيّن من الاستثناءات، فيمكنك استخدام تابع الاستثناءات `stopIgnoring` في الملف `bootstrap/app.php` في تطبيقك:

```php
use Symfony\Component\HttpKernel\Exception\HttpException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->stopIgnoring(HttpException::class);
})
```

<a name="rendering-exceptions"></a>
### تصيير الاستثناءات

افتراضيًا، يحوّل معالج الاستثناءات في Laravel الاستثناءات إلى استجابة HTTP نيابةً عنك. ومع ذلك، لك حرية تسجيل دالة مغلقة مخصصة لتصيير الاستثناءات من نوع معيّن. ويمكنك ذلك باستخدام تابع الاستثناءات `render` في الملف `bootstrap/app.php` في تطبيقك.

وينبغي أن تُرجع الدالة المغلقة الممرَّرة إلى التابع `render` نسخة من `Illuminate\Http\Response`، ويمكن إنشاؤها عبر الدالة المساعدة `response`. وسيحدد Laravel نوع الاستثناء الذي تصيّره الدالة المغلقة بفحص النوع المحدَّد (type-hint) فيها:

```php
use App\Exceptions\InvalidOrderException;
use Illuminate\Http\Request;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->render(function (InvalidOrderException $e, Request $request) {
        return response()->view('errors.invalid-order', status: 500);
    });
})
```

ويمكنك أيضًا استخدام التابع `render` لتجاوز (override) سلوك التصيير لاستثناءات Laravel أو Symfony المدمجة مثل `NotFoundHttpException`. وإذا لم تُرجع الدالة المغلقة الممرَّرة إلى التابع `render` قيمة، فسيُستخدم التصيير الافتراضي للاستثناءات في Laravel:

```php
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->render(function (NotFoundHttpException $e, Request $request) {
        if ($request->is('api/*')) {
            return response()->json([
                'message' => 'Record not found.'
            ], 404);
        }
    });
})
```

<a name="rendering-exceptions-as-json"></a>
#### تصيير الاستثناءات بصيغة JSON

عند تصيير استثناء، يحدد Laravel تلقائيًا ما إذا كان ينبغي تصييره في صورة استجابة HTML أو JSON بناءً على الترويسة `Accept` في الطلب. وإذا أردت تخصيص الطريقة التي يحدد بها Laravel ما إذا كان سيصيّر استجابات الاستثناءات بصيغة HTML أو JSON، فيمكنك استخدام التابع `shouldRenderJsonWhen`:

```php
use Illuminate\Http\Request;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->shouldRenderJsonWhen(function (Request $request, Throwable $e) {
        if ($request->is('admin/*')) {
            return true;
        }

        return $request->expectsJson();
    });
})
```

<a name="customizing-the-exception-response"></a>
#### تخصيص استجابة الاستثناء

قد تحتاج في حالات نادرة إلى تخصيص كامل استجابة HTTP التي يصيّرها معالج الاستثناءات في Laravel. ولتحقيق ذلك، يمكنك تسجيل دالة مغلقة لتخصيص الاستجابة باستخدام التابع `respond`:

```php
use Symfony\Component\HttpFoundation\Response;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->respond(function (Response $response) {
        if ($response->getStatusCode() === 419) {
            return back()->with([
                'message' => 'The page expired, please try again.',
            ]);
        }

        return $response;
    });
})
```

<a name="renderable-exceptions"></a>
### الاستثناءات القابلة للإبلاغ والقابلة للتصيير

بدلًا من تعريف سلوك الإبلاغ والتصيير المخصص في الملف `bootstrap/app.php` في تطبيقك، يمكنك تعريف التابعين `report` و`render` مباشرةً في استثناءات تطبيقك. وعندما يوجد هذان التابعان، سيستدعيهما إطار العمل (framework) تلقائيًا:

```php
<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class InvalidOrderException extends Exception
{
    /**
     * Report the exception.
     */
    public function report(): void
    {
        // ...
    }

    /**
     * Render the exception as an HTTP response.
     */
    public function render(Request $request): Response
    {
        return response(/* ... */);
    }
}
```

وإذا كان استثناؤك يوسّع استثناءً قابلًا للتصيير أصلًا، مثل استثناء مدمج في Laravel أو Symfony، فيمكنك إرجاع `false` من التابع `render` في الاستثناء لتصيير استجابة HTTP الافتراضية للاستثناء:

```php
/**
 * Render the exception as an HTTP response.
 */
public function render(Request $request): Response|bool
{
    if (/** Determine if the exception needs custom rendering */) {

        return response(/* ... */);
    }

    return false;
}
```

وإذا كان استثناؤك يحتوي على منطق إبلاغ مخصص لا يلزم إلا عند تحقق شروط معيّنة، فقد تحتاج إلى توجيه Laravel إلى الإبلاغ عن الاستثناء أحيانًا باستخدام إعدادات معالجة الاستثناءات الافتراضية. ولتحقيق ذلك، يمكنك إرجاع `false` من التابع `report` في الاستثناء:

```php
/**
 * Report the exception.
 */
public function report(): bool
{
    if (/** Determine if the exception needs custom reporting */) {

        // ...

        return true;
    }

    return false;
}
```

> [!NOTE]
> يمكنك تحديد نوع (type-hint) أي تبعيات (dependencies) يحتاج إليها التابع `report`، وسيحقنها Laravel تلقائيًا في التابع عبر [حاوية الخدمات](/docs/{{version}}/container) (service container).

<a name="throttling-reported-exceptions"></a>
### تقييد الاستثناءات المُبلَّغ عنها

إذا كان تطبيقك يبلّغ عن عدد كبير جدًا من الاستثناءات، فقد ترغب في تقييد عدد الاستثناءات التي تُسجَّل فعليًا أو تُرسَل إلى خدمة تتبع الأخطاء الخارجية الخاصة بتطبيقك.

ولأخذ عيّنة عشوائية من الاستثناءات بمعدل معيّن، يمكنك استخدام تابع الاستثناءات `throttle` في الملف `bootstrap/app.php` في تطبيقك. ويستقبل التابع `throttle` دالة مغلقة ينبغي أن تُرجع نسخة من `Lottery`:

```php
use Illuminate\Support\Lottery;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        return Lottery::odds(1, 1000);
    });
})
```

ومن الممكن أيضًا أخذ العيّنات بشرط بناءً على نوع الاستثناء. فإذا أردت أخذ عيّنات من نسخ صنف استثناء محدد فقط، فيمكنك إرجاع نسخة من `Lottery` لذلك الصنف وحده:

```php
use App\Exceptions\ApiMonitoringException;
use Illuminate\Support\Lottery;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        if ($e instanceof ApiMonitoringException) {
            return Lottery::odds(1, 1000);
        }
    });
})
```

ويمكنك أيضًا تحديد معدل (rate limit) الاستثناءات المسجَّلة أو المرسَلة إلى خدمة تتبع أخطاء خارجية بإرجاع نسخة من `Limit` بدلًا من `Lottery`. وهذا مفيد إذا أردت الحماية من اندفاعات مفاجئة من الاستثناءات تغمر سجلاتك، كما في حال تعطل خدمة خارجية يستخدمها تطبيقك:

```php
use Illuminate\Broadcasting\BroadcastException;
use Illuminate\Cache\RateLimiting\Limit;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        if ($e instanceof BroadcastException) {
            return Limit::perMinute(300);
        }
    });
})
```

افتراضيًا، ستستخدم الحدود صنف الاستثناء مفتاحًا (key) لتحديد المعدل. ويمكنك تخصيص ذلك بتحديد مفتاحك الخاص باستخدام التابع `by` في `Limit`:

```php
use Illuminate\Broadcasting\BroadcastException;
use Illuminate\Cache\RateLimiting\Limit;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        if ($e instanceof BroadcastException) {
            return Limit::perMinute(300)->by($e->getMessage());
        }
    });
})
```

وبالطبع، يمكنك إرجاع مزيج من نسخ `Lottery` و`Limit` لاستثناءات مختلفة:

```php
use App\Exceptions\ApiMonitoringException;
use Illuminate\Broadcasting\BroadcastException;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Lottery;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        return match (true) {
            $e instanceof BroadcastException => Limit::perMinute(300),
            $e instanceof ApiMonitoringException => Lottery::odds(1, 1000),
            default => Limit::none(),
        };
    });
})
```

<a name="http-exceptions"></a>
## استثناءات HTTP

تصف بعض الاستثناءات رموز أخطاء HTTP الصادرة من الخادم. فقد يكون ذلك مثلًا خطأ «الصفحة غير موجودة» (404)، أو «خطأ عدم التفويض» (401)، أو حتى خطأ 500 يولّده المطوّر. ولتوليد استجابة كهذه من أي مكان في تطبيقك، يمكنك استخدام الدالة المساعدة `abort`:

```php
abort(404);
```

<a name="custom-http-error-pages"></a>
### صفحات أخطاء HTTP المخصصة

يسهّل Laravel عرض صفحات أخطاء مخصصة لمختلف رموز حالة HTTP. فمثلًا، لتخصيص صفحة الخطأ لرمز الحالة 404، أنشئ قالب العرض `resources/views/errors/404.blade.php`. وسيُصيَّر هذا العرض (view) لجميع أخطاء 404 التي يولّدها تطبيقك. وينبغي أن تُسمّى العروض داخل هذا المجلد بما يطابق رمز حالة HTTP الذي تقابله. وستُمرَّر نسخة `Symfony\Component\HttpKernel\Exception\HttpException` التي ترميها الدالة `abort` إلى العرض في المتغير `$exception`:

```blade
<h2>{{ $exception->getMessage() }}</h2>
```

يمكنك نشر قوالب صفحات الأخطاء الافتراضية في Laravel باستخدام أمر Artisan `vendor:publish`. وبعد نشر القوالب، يمكنك تخصيصها كما تشاء:

```shell
php artisan vendor:publish --tag=laravel-errors
```

<a name="fallback-http-error-pages"></a>
#### صفحات أخطاء HTTP الاحتياطية

يمكنك أيضًا تعريف صفحة خطأ «احتياطية» (fallback) لسلسلة معيّنة من رموز حالة HTTP. وستُصيَّر هذه الصفحة إذا لم تكن هناك صفحة مقابلة لرمز حالة HTTP الذي نتج تحديدًا. ولتحقيق ذلك، عرّف القالب `4xx.blade.php` والقالب `5xx.blade.php` في المجلد `resources/views/errors` في تطبيقك.

وعند تعريف صفحات الأخطاء الاحتياطية، لن تؤثر هذه الصفحات في استجابات الأخطاء `401` و`402` و`403` و`404` و`419` و`429` و`500` و`503`، لأن لدى Laravel صفحات داخلية مخصصة لرموز الحالة هذه. ولتخصيص الصفحات المصيَّرة لرموز الحالة هذه، ينبغي أن تعرّف صفحة خطأ مخصصة لكل منها على حدة.
