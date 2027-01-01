# معالجة الأخطاء

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
- [معالجة الاستثناءات](#handling-exceptions)
    - [الإبلاغ عن الاستثناءات](#reporting-exceptions)
    - [مستويات سجل الاستثناءات](#exception-log-levels)
    - [تجاهل الاستثناءات بحسب النوع](#ignoring-exceptions-by-type)
    - [عمل render للاستثناءات](#rendering-exceptions)
    - [الاستثناءات القابلة للإبلاغ والقابلة لعمل render](#renderable-exceptions)
- [عمل throttle للاستثناءات المُبلَّغ عنها](#throttling-reported-exceptions)
- [استثناءات HTTP](#http-exceptions)
    - [صفحات أخطاء HTTP المخصصة](#custom-http-error-pages)

<a name="introduction"></a>
## مقدمة

عندما تبدأ مشروع Laravel جديدًا، تكون معالجة الأخطاء والاستثناءات (exception) مُعدّة لك أصلًا؛ ومع ذلك، يمكنك في أي وقت استخدام الدالة `withExceptions` في الملف `bootstrap/app.php` في تطبيقك لإدارة كيفية الإبلاغ عن الاستثناءات وعمل render لها في تطبيقك.

والكائن `$exceptions` الممرَّر إلى الـ closure الخاص بالدالة `withExceptions` هو نسخة (instance) من `Illuminate\Foundation\Configuration\Exceptions`، وهو المسؤول عن إدارة معالجة الاستثناءات في تطبيقك. وسنتعمق في هذا الكائن (object) على امتداد هذا التوثيق.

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

إذا احتجت إلى الإبلاغ عن أنواع مختلفة من الاستثناءات بطرق مختلفة، فيمكنك استخدام دالة الاستثناءات `report` في الملف `bootstrap/app.php` في تطبيقك لتسجيل closure يُنفَّذ عندما يلزم الإبلاغ عن استثناء من نوع معيّن. وسيحدد Laravel نوع الاستثناء الذي يُبلغ عنه الـ closure بفحص النوع المحدَّد (type-hint) في الـ closure:

```php
use App\Exceptions\InvalidOrderException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->report(function (InvalidOrderException $e) {
        // ...
    });
})
```

عندما تسجّل callback مخصصًا للإبلاغ عن الاستثناءات باستخدام الدالة `report`، سيظل Laravel يسجّل الاستثناء باستخدام إعدادات التسجيل الافتراضية للتطبيق. وإذا أردت إيقاف انتشار الاستثناء إلى الـ logging stack الافتراضي، فيمكنك استخدام الدالة `stop` عند تعريف الـ callback الخاص بالإبلاغ، أو إرجاع `false` من الـ callback:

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

يضيف Laravel تلقائيًا معرّف المستخدم الحالي، إن كان متاحًا، إلى رسالة السجل الخاصة بكل استثناء (exception) بوصفه بيانات سياقية. ويمكنك تعريف بياناتك السياقية العامة باستخدام دالة الاستثناءات `context` في الملف `bootstrap/app.php` في تطبيقك. وستُضمَّن هذه المعلومات في رسالة السجل الخاصة بكل استثناء يكتبه تطبيقك:

```php
->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->context(fn () => [
        'foo' => 'bar',
    ]);
})
```

<a name="exception-log-context"></a>
#### سياق سجل الاستثناء

مع أن إضافة السياق إلى كل رسالة سجل قد تكون مفيدة، فقد يكون لاستثناء (exception) معيّن سياق فريد ترغب في تضمينه في سجلاتك. وبتعريف دالة `context` في أحد استثناءات تطبيقك، يمكنك تحديد أي بيانات متعلقة بذلك الاستثناء لتُضاف إلى إدخال ذلك الاستثناء في السجل:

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
#### الـ helper `report`

قد تحتاج أحيانًا إلى الإبلاغ عن استثناء (exception) مع مواصلة معالجة الطلب (request) الحالي. وتتيح لك الدالة المساعدة `report` الإبلاغ عن استثناء بسرعة دون عرض صفحة خطأ للمستخدم:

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

إذا كنت تستخدم الدالة `report` في أنحاء تطبيقك، فقد تُبلغ أحيانًا عن الاستثناء (exception) نفسه عدة مرات، مما يُنشئ إدخالات مكررة في سجلاتك.

وإذا أردت التأكد من أن نسخة (instance) الاستثناء الواحدة لا يُبلَّغ عنها إلا مرة واحدة، فيمكنك استدعاء دالة الاستثناءات `dontReportDuplicates` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontReportDuplicates();
})
```

الآن، عند استدعاء الـ helper `report` مع نسخة الاستثناء نفسها، لن يُبلَّغ إلا عن الاستدعاء الأول:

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

وكما ذُكر أعلاه، حتى عندما تسجّل callback مخصصًا للإبلاغ عن الاستثناءات (exception) باستخدام الدالة `report`، سيظل Laravel يسجّل الاستثناء باستخدام إعدادات التسجيل الافتراضية للتطبيق؛ ولكن بما أن مستوى السجل قد يؤثر أحيانًا في الـ channels التي تُسجَّل عليها الرسالة، فقد ترغب في ضبط مستوى السجل الذي تُسجَّل به استثناءات معيّنة.

ولتحقيق ذلك، يمكنك استخدام دالة الاستثناءات `level` في الملف `bootstrap/app.php` في تطبيقك. وتستقبل هذه الدالة نوع الاستثناء وسيطًا (argument) أول، ومستوى السجل وسيطًا ثانيًا:

```php
use PDOException;
use Psr\Log\LogLevel;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->level(PDOException::class, LogLevel::CRITICAL);
})
```

<a name="ignoring-exceptions-by-type"></a>
### تجاهل الاستثناءات بحسب النوع

عند بناء تطبيقك، ستكون هناك أنواع من الاستثناءات (exception) لا تريد الإبلاغ عنها أبدًا. ولتجاهل هذه الاستثناءات، يمكنك استخدام دالة الاستثناءات `dontReport` في الملف `bootstrap/app.php` في تطبيقك. فأي صنف (class) يُمرَّر إلى هذه الدالة لن يُبلَّغ عنه أبدًا؛ ومع ذلك قد يظل له منطق render مخصص:

```php
use App\Exceptions\InvalidOrderException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->dontReport([
        InvalidOrderException::class,
    ]);
})
```

وبدلًا من ذلك، يمكنك ببساطة «وسم» صنف الاستثناء بالواجهة `Illuminate\Contracts\Debug\ShouldntReport`. وعندما يُوسَم استثناء بهذه الواجهة (interface)، فلن يبلّغ عنه معالج الاستثناءات في Laravel أبدًا:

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

وإذا احتجت إلى تحكم أكبر في وقت تجاهل نوع معيّن من الاستثناءات، فيمكنك تمرير closure إلى الدالة `dontReportWhen`:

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

داخليًا، يتجاهل Laravel أصلًا بعض أنواع الأخطاء نيابةً عنك، مثل الاستثناءات الناتجة عن أخطاء HTTP برمز 404، واستجابات HTTP برمز 403 الناتجة عن عدم تطابق الأصل (origin)، واستجابات HTTP برمز 419 الناتجة عن الـ CSRF tokens غير الصالحة. وإذا أردت توجيه Laravel إلى التوقف عن تجاهل نوع معيّن من الاستثناءات، فيمكنك استخدام دالة الاستثناءات `stopIgnoring` في الملف `bootstrap/app.php` في تطبيقك:

```php
use Symfony\Component\HttpKernel\Exception\HttpException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->stopIgnoring(HttpException::class);
})
```

<a name="rendering-exceptions"></a>
### عمل render للاستثناءات

افتراضيًا، يحوّل معالج الاستثناءات في Laravel الاستثناءات (exception) إلى استجابة (response) HTTP نيابةً عنك. ومع ذلك، لك حرية تسجيل closure مخصص لعمل render للاستثناءات من نوع معيّن. ويمكنك ذلك باستخدام دالة الاستثناءات `render` في الملف `bootstrap/app.php` في تطبيقك.

وينبغي أن يُرجع الـ closure الممرَّر إلى الدالة `render` نسخة (instance) من `Illuminate\Http\Response`، ويمكن إنشاؤها عبر الـ helper `response`. وسيحدد Laravel نوع الاستثناء الذي يتولى الـ closure عمل render له بفحص النوع المحدَّد (type-hint) فيه:

```php
use App\Exceptions\InvalidOrderException;
use Illuminate\Http\Request;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->render(function (InvalidOrderException $e, Request $request) {
        return response()->view('errors.invalid-order', status: 500);
    });
})
```

ويمكنك أيضًا استخدام الدالة `render` لتجاوز (override) سلوك الـ render لاستثناءات Laravel أو Symfony المدمجة مثل `NotFoundHttpException`. وإذا لم يُرجع الـ closure الممرَّر إلى الدالة `render` قيمة، فسيُستخدم الـ render الافتراضي للاستثناءات في Laravel:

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
#### عمل render للاستثناءات بصيغة JSON

عند عمل render لاستثناء (exception)، يحدد Laravel تلقائيًا ما إذا كان ينبغي عمل render له في صورة استجابة (response) HTML أو JSON بناءً على الـ header `Accept` في الطلب (request). وإذا أردت تخصيص الطريقة التي يحدد بها Laravel ما إذا كان سيعمل render لاستجابات الاستثناءات بصيغة HTML أو JSON، فيمكنك استخدام الدالة `shouldRenderJsonWhen`:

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

قد تحتاج في حالات نادرة إلى تخصيص كامل استجابة (response) HTTP التي يعرضها معالج الاستثناءات (exception) في Laravel. ولتحقيق ذلك، يمكنك تسجيل closure لتخصيص الاستجابة باستخدام الدالة `respond`:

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
### الاستثناءات القابلة للإبلاغ والقابلة لعمل render

بدلًا من تعريف سلوك الإبلاغ والـ render المخصص في الملف `bootstrap/app.php` في تطبيقك، يمكنك تعريف الدالتين `report` و`render` مباشرةً في استثناءات (exception) تطبيقك. وعندما توجد هاتان الدالتان، سيستدعيهما إطار العمل (framework) تلقائيًا:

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

وإذا كان استثناؤك يوسّع استثناءً قابلًا لعمل render أصلًا، مثل استثناء مدمج في Laravel أو Symfony، فيمكنك إرجاع `false` من الدالة `render` في الاستثناء لعمل render لاستجابة (response) HTTP الافتراضية للاستثناء:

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

وإذا كان استثناؤك يحتوي على منطق إبلاغ مخصص لا يلزم إلا عند تحقق شروط معيّنة، فقد تحتاج إلى توجيه Laravel إلى الإبلاغ عن الاستثناء أحيانًا باستخدام إعدادات معالجة الاستثناءات الافتراضية. ولتحقيق ذلك، يمكنك إرجاع `false` من الدالة `report` في الاستثناء:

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
> يمكنك تحديد نوع (type-hint) أي dependencies تحتاج إليها الدالة `report`، وسيحقنها Laravel تلقائيًا في الدالة عبر الـ [service container](/docs/{{version}}/container).

<a name="throttling-reported-exceptions"></a>
### عمل throttle للاستثناءات المُبلَّغ عنها

إذا كان تطبيقك يبلّغ عن عدد كبير جدًا من الاستثناءات (exception)، فقد ترغب في عمل throttle لعدد الاستثناءات التي تُسجَّل فعليًا أو تُرسَل إلى خدمة تتبع الأخطاء الخارجية الخاصة بتطبيقك.

ولأخذ عيّنة عشوائية من الاستثناءات بمعدل معيّن، يمكنك استخدام دالة الاستثناءات `throttle` في الملف `bootstrap/app.php` في تطبيقك. وتستقبل الدالة `throttle` closure ينبغي أن يُرجع نسخة (instance) من `Lottery`:

```php
use Illuminate\Support\Lottery;
use Throwable;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->throttle(function (Throwable $e) {
        return Lottery::odds(1, 1000);
    });
})
```

ومن الممكن أيضًا أخذ العيّنات بشرط بناءً على نوع الاستثناء. فإذا أردت أخذ عيّنات من نسخ صنف (class) استثناء محدد فقط، فيمكنك إرجاع نسخة من `Lottery` لذلك الصنف وحده:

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

ويمكنك أيضًا تطبيق rate limiting على الاستثناءات المسجَّلة أو المرسَلة إلى خدمة تتبع أخطاء خارجية بإرجاع نسخة من `Limit` بدلًا من `Lottery`. وهذا مفيد إذا أردت الحماية من اندفاعات مفاجئة من الاستثناءات تغمر سجلاتك، كما في حال تعطل خدمة خارجية يستخدمها تطبيقك:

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

افتراضيًا، ستستخدم الحدود صنف الاستثناء مفتاحًا (key) للـ rate limit. ويمكنك تخصيص ذلك بتحديد مفتاحك الخاص باستخدام الدالة `by` في `Limit`:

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

تصف بعض الاستثناءات (exception) رموز أخطاء HTTP الصادرة من الخادم (server). فقد يكون ذلك مثلًا خطأ «الصفحة غير موجودة» (404)، أو «خطأ عدم التفويض» (401)، أو حتى خطأ 500 يولّده المطوّر. ولتوليد استجابة (response) كهذه من أي مكان في تطبيقك، يمكنك استخدام الـ helper `abort`:

```php
abort(404);
```

<a name="custom-http-error-pages"></a>
### صفحات أخطاء HTTP المخصصة

يسهّل Laravel عرض صفحات أخطاء مخصصة لمختلف رموز حالة HTTP. فمثلًا، لتخصيص صفحة الخطأ لرمز الحالة 404، أنشئ الـ view template `resources/views/errors/404.blade.php`. وسيعمل Laravel render لهذا الـ view لجميع أخطاء 404 التي يولّدها تطبيقك. وينبغي أن تُسمّى الـ views داخل هذا المجلد بما يطابق رمز حالة HTTP الذي تقابله. وستُمرَّر نسخة `Symfony\Component\HttpKernel\Exception\HttpException` التي ترميها الدالة `abort` إلى الـ view في المتغير `$exception`:

```blade
<h2>{{ $exception->getMessage() }}</h2>
```

يمكنك نشر الـ templates الافتراضية لصفحات الأخطاء في Laravel باستخدام أمر Artisan `vendor:publish`. وبعد نشر الـ templates، يمكنك تخصيصها كما تشاء:

```shell
php artisan vendor:publish --tag=laravel-errors
```

<a name="fallback-http-error-pages"></a>
#### صفحات أخطاء HTTP الاحتياطية

يمكنك أيضًا تعريف صفحة خطأ «احتياطية» (fallback) لسلسلة معيّنة من رموز حالة HTTP. وستُعرض هذه الصفحة إذا لم تكن هناك صفحة مقابلة لرمز حالة HTTP الذي نتج تحديدًا. ولتحقيق ذلك، عرّف الـ template `4xx.blade.php` والـ template `5xx.blade.php` في المجلد `resources/views/errors` في تطبيقك.

وعند تعريف صفحات الأخطاء الاحتياطية، لن تؤثر هذه الصفحات في استجابات (response) الأخطاء `401` و`402` و`403` و`404` و`419` و`429` و`500` و`503`، لأن لدى Laravel صفحات داخلية مخصصة لرموز الحالة هذه. ولتخصيص الصفحات التي تُعرض لرموز الحالة هذه، ينبغي أن تعرّف صفحة خطأ مخصصة لكل منها على حدة.
