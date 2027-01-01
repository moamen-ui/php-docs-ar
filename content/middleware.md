# الـ middleware

- [مقدمة](#introduction)
- [تعريف الـ middleware](#defining-middleware)
- [تسجيل الـ middleware](#registering-middleware)
    - [الـ middleware العام](#global-middleware)
    - [تعيين الـ middleware للـ routes](#assigning-middleware-to-routes)
    - [الـ middleware groups](#middleware-groups)
    - [الأسماء المستعارة للـ middleware](#middleware-aliases)
    - [ترتيب الـ middleware](#sorting-middleware)
- [معاملات الـ middleware](#middleware-parameters)
- [الـ middleware القابل للإنهاء](#terminable-middleware)

<a name="introduction"></a>
## مقدمة

توفّر الـ middleware آلية مريحة لفحص طلبات (request) HTTP الداخلة إلى تطبيقك وتصفيتها. فعلى سبيل المثال، يتضمن Laravel middleware يتحقق من أن مستخدم تطبيقك مصادَق عليه. فإذا لم يكن المستخدم مصادَقًا عليه، فإن الـ middleware سيعمل redirect للمستخدم إلى شاشة تسجيل الدخول في تطبيقك. أما إذا كان مصادَقًا عليه، فسيسمح الـ middleware للطلب بمتابعة طريقه داخل التطبيق.

يمكن كتابة middleware إضافية لأداء مهام متنوعة غير المصادقة (authentication). فمثلًا، قد يدوّن middleware خاص بالسجلات جميع الطلبات الواردة إلى تطبيقك. ويتضمن Laravel عددًا من الـ middleware، منها الـ middleware الخاصة بالمصادقة والحماية من CSRF؛ أما الـ middleware التي يعرّفها المستخدم فتوجد عادةً في المجلد `app/Http/Middleware` في تطبيقك.

<a name="defining-middleware"></a>
## تعريف الـ middleware

لإنشاء middleware جديد، استخدم أمر Artisan `make:middleware`:

```shell
php artisan make:middleware EnsureTokenIsValid
```

سيضع هذا الأمر صنفًا (class) جديدًا باسم `EnsureTokenIsValid` في المجلد `app/Http/Middleware`. في هذا الـ middleware، لن نسمح بالوصول إلى الـ route إلا إذا طابق المدخل `token` المرسل قيمة محددة. وإلا فسنعمل redirect للمستخدمين إلى الـ URI `/home`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTokenIsValid
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->input('token') !== 'my-secret-token') {
            return redirect('/home');
        }

        return $next($request);
    }
}
```

كما ترى، إذا لم يطابق `token` المعطى الـ token السري الخاص بنا، فإن الـ middleware سيُرجع HTTP redirect إلى العميل (client)؛ وإلا فسيتابع الطلب (request) طريقه داخل التطبيق. ولتمرير الطلب إلى الطبقات الأعمق في التطبيق (أي السماح للـ middleware بـ«المرور»)، يجب أن تستدعي الـ callback `$next` وتمرّر إليه `$request`.

من الأفضل تخيّل الـ middleware على أنه سلسلة من «الطبقات» التي يجب أن تعبرها طلبات HTTP قبل أن تصل إلى تطبيقك. ويمكن لكل طبقة أن تفحص الطلب، بل أن ترفضه كليًا.

> [!NOTE]
> تُستخرج جميع الـ middleware من الـ [service container](/docs/{{version}}/container)، لذا يمكنك تحديد نوع (type-hint) أي dependencies تحتاج إليها في الـ constructor الخاص بأي middleware.

<a name="middleware-and-responses"></a>
#### الـ middleware والاستجابات

بالطبع، يمكن للـ middleware أن يؤدي مهام قبل تمرير الطلب (request) إلى الطبقات الأعمق في التطبيق أو بعده. فعلى سبيل المثال، سيؤدي الـ middleware التالي مهمة ما **قبل** أن يعالج التطبيق الطلب:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class BeforeMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        // Perform action

        return $next($request);
    }
}
```

أما هذا الـ middleware فسيؤدي مهمته **بعد** أن يعالج التطبيق الطلب:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AfterMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Perform action

        return $response;
    }
}
```

<a name="registering-middleware"></a>
## تسجيل الـ middleware

<a name="global-middleware"></a>
### الـ middleware العام

إذا أردت أن يعمل middleware في كل طلب (request) HTTP إلى تطبيقك، فيمكنك إضافته إلى الـ stack الخاص بالـ middleware العام في الملف `bootstrap/app.php` في تطبيقك:

```php
use App\Http\Middleware\EnsureTokenIsValid;

->withMiddleware(function (Middleware $middleware): void {
     $middleware->append(EnsureTokenIsValid::class);
})
```

الكائن `$middleware` الذي يتلقاه الـ closure الممرَّر إلى `withMiddleware` هو نسخة (instance) من `Illuminate\Foundation\Configuration\Middleware`، وهو مسؤول عن إدارة الـ middleware المعيّنة للـ routes في تطبيقك. تضيف الدالة `append` الـ middleware إلى نهاية قائمة الـ middleware العام. وإذا أردت إضافة middleware إلى بداية القائمة، فاستخدم الدالة `prepend`.

وإذا احتاج middleware إلى العمل عند موضع محدد في الـ stack الافتراضي الخاص بالـ middleware العام في Laravel، فيمكنك استخدام الدالتين `insertBefore` و`insertAfter`. تقبل كلتا الدالتين الـ middleware الموجود في الـ stack الذي تريد تحديد الموضع بالنسبة إليه، متبوعًا بالـ middleware الذي تريد إدراجه:

```php
use App\Http\Middleware\SanitizeInput;
use App\Http\Middleware\StripCrossOriginReferer;
use Illuminate\Foundation\Http\Middleware\TrimStrings;
use Illuminate\Http\Middleware\TrustProxies;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->insertAfter(TrustProxies::class, StripCrossOriginReferer::class);

    $middleware->insertBefore(TrimStrings::class, SanitizeInput::class);
})
```

ويمكنك أيضًا تمرير مصفوفة (array) من الـ middleware وسيطًا (argument) ثانيًا لأي من الدالتين.

> [!WARNING]
> إذا لم يكن الـ middleware الذي تحدد الموضع بالنسبة إليه جزءًا من الـ stack الخاص بالـ middleware العام، فلن يُدرَج شيء.

<a name="manually-managing-laravels-default-global-middleware"></a>
#### إدارة الـ middleware العام الافتراضي في Laravel يدويًا

إذا أردت إدارة الـ stack الخاص بالـ middleware العام في Laravel يدويًا، فيمكنك تمرير الـ stack الافتراضي للـ middleware العام في Laravel إلى الدالة `use`. بعد ذلك يمكنك تعديل الـ stack الافتراضي حسب الحاجة:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->use([
        \Illuminate\Http\Middleware\ValidatePathEncoding::class,
        \Illuminate\Foundation\Http\Middleware\InvokeDeferredCallbacks::class,
        // \Illuminate\Http\Middleware\TrustHosts::class,
        \Illuminate\Http\Middleware\TrustProxies::class,
        \Illuminate\Http\Middleware\HandleCors::class,
        \Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance::class,
        \Illuminate\Http\Middleware\ValidatePostSize::class,
        \Illuminate\Foundation\Http\Middleware\TrimStrings::class,
        \Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull::class,
    ]);
})
```

<a name="assigning-middleware-to-routes"></a>
### تعيين الـ middleware للـ routes

إذا أردت تعيين middleware لـ routes محددة، فيمكنك استدعاء الدالة `middleware` عند تعريف الـ route:

```php
use App\Http\Middleware\EnsureTokenIsValid;

Route::get('/profile', function () {
    // ...
})->middleware(EnsureTokenIsValid::class);
```

ويمكنك تعيين عدة middleware للـ route بتمرير مصفوفة (array) من أسماء الـ middleware إلى الدالة `middleware`:

```php
Route::get('/', function () {
    // ...
})->middleware([First::class, Second::class]);
```

<a name="excluding-middleware"></a>
#### استثناء الـ middleware

عند تعيين middleware لمجموعة routes، قد تحتاج أحيانًا إلى منع تطبيق الـ middleware على route بعينه داخل المجموعة. ويمكنك ذلك باستخدام الدالة `withoutMiddleware`:

```php
use App\Http\Middleware\EnsureTokenIsValid;

Route::middleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/', function () {
        // ...
    });

    Route::get('/profile', function () {
        // ...
    })->withoutMiddleware([EnsureTokenIsValid::class]);
});
```

ويمكنك أيضًا استثناء مجموعة معيّنة من الـ middleware من [مجموعة](/docs/{{version}}/routing#route-groups) كاملة من تعريفات الـ routes:

```php
use App\Http\Middleware\EnsureTokenIsValid;

Route::withoutMiddleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/profile', function () {
        // ...
    });
});
```

لا تستطيع الدالة `withoutMiddleware` إلا إزالة الـ middleware الخاصة بالـ routes، ولا تنطبق على [الـ middleware العام](#global-middleware).

<a name="middleware-groups"></a>
### الـ middleware groups

قد ترغب أحيانًا في تجميع عدة middleware تحت مفتاح واحد ليسهل تعيينها للـ routes. ويمكنك ذلك باستخدام الدالة `appendToGroup` في الملف `bootstrap/app.php` في تطبيقك:

```php
use App\Http\Middleware\First;
use App\Http\Middleware\Second;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->appendToGroup('group-name', [
        First::class,
        Second::class,
    ]);

    $middleware->prependToGroup('group-name', [
        First::class,
        Second::class,
    ]);
})
```

يمكن تعيين الـ middleware groups للـ routes والـ controller actions بالصياغة (syntax) نفسها المستخدمة مع الـ middleware الفردية:

```php
Route::get('/', function () {
    // ...
})->middleware('group-name');

Route::middleware(['group-name'])->group(function () {
    // ...
});
```

<a name="laravels-default-middleware-groups"></a>
#### الـ middleware groups الافتراضية في Laravel

يتضمن Laravel middleware groups جاهزة هي `web` و`api`، وتحتوي على middleware شائعة قد ترغب في تطبيقها على الـ routes الخاصة بالويب والـ API. تذكّر أن Laravel يطبّق هذه الـ middleware groups تلقائيًا على الملفين المقابلين `routes/web.php` و`routes/api.php`:

<div class="overflow-auto">

| الـ middleware group `web`                                |
| --------------------------------------------------------- |
| `Illuminate\Cookie\Middleware\EncryptCookies`             |
| `Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse` |
| `Illuminate\Session\Middleware\StartSession`              |
| `Illuminate\View\Middleware\ShareErrorsFromSession`       |
| `Illuminate\Foundation\Http\Middleware\PreventRequestForgery` |
| `Illuminate\Routing\Middleware\SubstituteBindings`        |

</div>

<div class="overflow-auto">

| الـ middleware group `api`                         |
| -------------------------------------------------- |
| `Illuminate\Routing\Middleware\SubstituteBindings` |

</div>

إذا أردت إضافة middleware إلى نهاية هذه الـ middleware groups أو بدايتها، فيمكنك استخدام الدالتين `web` و`api` في الملف `bootstrap/app.php` في تطبيقك. والدالتان `web` و`api` بديلتان مريحتان للدالة `appendToGroup`:

```php
use App\Http\Middleware\EnsureTokenIsValid;
use App\Http\Middleware\EnsureUserIsSubscribed;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [
        EnsureUserIsSubscribed::class,
    ]);

    $middleware->api(prepend: [
        EnsureTokenIsValid::class,
    ]);
})
```

بل يمكنك استبدال أحد عناصر الـ middleware groups الافتراضية في Laravel بـ middleware مخصص كتبته بنفسك:

```php
use App\Http\Middleware\StartCustomSession;
use Illuminate\Session\Middleware\StartSession;

$middleware->web(replace: [
    StartSession::class => StartCustomSession::class,
]);
```

أو يمكنك إزالة middleware بالكامل:

```php
$middleware->web(remove: [
    StartSession::class,
]);
```

وإذا احتجت إلى أن يعمل middleware عند موضع معيّن داخل مجموعة، فيمكنك استخدام الدالتين `insertBeforeInGroup` و`insertAfterInGroup`:

```php
use App\Http\Middleware\EnsureUserIsSubscribed;
use Illuminate\Session\Middleware\StartSession;

$middleware->insertAfterInGroup('web', StartSession::class, EnsureUserIsSubscribed::class);
```

<a name="manually-managing-laravels-default-middleware-groups"></a>
#### إدارة الـ middleware groups الافتراضية في Laravel يدويًا

إذا أردت إدارة جميع الـ middleware داخل الـ middleware groups الافتراضية `web` و`api` في Laravel يدويًا، فيمكنك إعادة تعريف المجموعتين بالكامل. يعرّف المثال أدناه الـ middleware groups `web` و`api` بالـ middleware الافتراضية الخاصة بهما، مما يتيح لك تخصيصها حسب الحاجة:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->group('web', [
        \Illuminate\Cookie\Middleware\EncryptCookies::class,
        \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
        \Illuminate\Session\Middleware\StartSession::class,
        \Illuminate\View\Middleware\ShareErrorsFromSession::class,
        \Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class,
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
        // \Illuminate\Session\Middleware\AuthenticateSession::class,
    ]);

    $middleware->group('api', [
        // \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        // 'throttle:api',
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
    ]);
})
```

> [!NOTE]
> افتراضيًا، يطبّق الملف `bootstrap/app.php` الـ middleware groups `web` و`api` تلقائيًا على الملفين المقابلين `routes/web.php` و`routes/api.php` في تطبيقك.

<a name="middleware-aliases"></a>
### الأسماء المستعارة للـ middleware

يمكنك تعيين أسماء مستعارة (alias) للـ middleware في الملف `bootstrap/app.php` في تطبيقك. تتيح لك الأسماء المستعارة تعريف اسم مستعار قصير لصنف (class) middleware معيّن، وهو أمر مفيد خاصةً للـ middleware ذات أسماء الأصناف الطويلة:

```php
use App\Http\Middleware\EnsureUserIsSubscribed;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'subscribed' => EnsureUserIsSubscribed::class
    ]);
})
```

وبعد تعريف الاسم المستعار للـ middleware في الملف `bootstrap/app.php` في تطبيقك، يمكنك استخدامه عند تعيين الـ middleware للـ routes:

```php
Route::get('/profile', function () {
    // ...
})->middleware('subscribed');
```

لتسهيل الاستخدام، لبعض الـ middleware المضمّنة في Laravel أسماء مستعارة افتراضيًا. فمثلًا، الـ middleware `auth` هو اسم مستعار للـ middleware `Illuminate\Auth\Middleware\Authenticate`. وفيما يلي قائمة بالأسماء المستعارة الافتراضية للـ middleware:

<div class="overflow-auto">

| الاسم المستعار     | الـ middleware                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `auth`             | `Illuminate\Auth\Middleware\Authenticate`                                                                     |
| `auth.basic`       | `Illuminate\Auth\Middleware\AuthenticateWithBasicAuth`                                                        |
| `auth.session`     | `Illuminate\Session\Middleware\AuthenticateSession`                                                           |
| `cache.headers`    | `Illuminate\Http\Middleware\SetCacheHeaders`                                                                  |
| `can`              | `Illuminate\Auth\Middleware\Authorize`                                                                        |
| `guest`            | `Illuminate\Auth\Middleware\RedirectIfAuthenticated`                                                          |
| `password.confirm` | `Illuminate\Auth\Middleware\RequirePassword`                                                                  |
| `precognitive`     | `Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests`                                            |
| `signed`           | `Illuminate\Routing\Middleware\ValidateSignature`                                                             |
| `subscribed`       | `\Spark\Http\Middleware\VerifyBillableIsSubscribed`                                                           |
| `throttle`         | `Illuminate\Routing\Middleware\ThrottleRequests` أو `Illuminate\Routing\Middleware\ThrottleRequestsWithRedis` |
| `verified`         | `Illuminate\Auth\Middleware\EnsureEmailIsVerified`                                                            |

</div>

<a name="sorting-middleware"></a>
### ترتيب الـ middleware

في حالات نادرة، قد تحتاج إلى أن تُنفَّذ الـ middleware لديك بترتيب معيّن بينما لا يمكنك التحكم في ترتيبها عند تعيينها للـ route. في هذه الحالات، يمكنك تحديد أولوية الـ middleware لديك باستخدام الدالة `priority` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->priority([
        \Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests::class,
        \Illuminate\Cookie\Middleware\EncryptCookies::class,
        \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
        \Illuminate\Session\Middleware\StartSession::class,
        \Illuminate\View\Middleware\ShareErrorsFromSession::class,
        \Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class,
        \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        \Illuminate\Routing\Middleware\ThrottleRequests::class,
        \Illuminate\Routing\Middleware\ThrottleRequestsWithRedis::class,
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
        \Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests::class,
        \Illuminate\Auth\Middleware\Authorize::class,
    ]);
})
```

وإذا أردت إضافة middleware إلى قائمة الأولويات الحالية دون استبدالها، فيمكنك استخدام الدالة `prependToPriorityList` أو `appendToPriorityList`. تُدرج الدالة `prependToPriorityList` الـ middleware المعطى قبل middleware آخر، بينما تُدرجه الدالة `appendToPriorityList` بعد middleware آخر:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->prependToPriorityList(
        before: \Illuminate\Routing\Middleware\SubstituteBindings::class,
        prepend: \App\Http\Middleware\EnsureTokenIsValid::class,
    );

    $middleware->appendToPriorityList(
        after: \Illuminate\Routing\Middleware\SubstituteBindings::class,
        append: \App\Http\Middleware\EnsureUserIsSubscribed::class,
    );
})
```

ويمكن أيضًا أن يكون كل من الوسيطين (argument) `before` و`after` مصفوفة (array) من أصناف (class) الـ middleware.

<a name="middleware-parameters"></a>
## معاملات الـ middleware

يمكن للـ middleware أيضًا أن تستقبل معاملات (parameter) إضافية. فمثلًا، إذا احتاج تطبيقك إلى التحقق من أن المستخدم المصادَق عليه يملك «دورًا» معيّنًا قبل تنفيذ إجراء معيّن، فيمكنك إنشاء middleware `EnsureUserHasRole` يستقبل اسم الدور وسيطًا (argument) إضافيًا.

تُمرَّر معاملات الـ middleware الإضافية إلى الـ middleware بعد الوسيط `$next`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        if (! $request->user()->hasRole($role)) {
            // Redirect...
        }

        return $next($request);
    }
}
```

ويمكن تحديد معاملات الـ middleware عند تعريف الـ route بفصل اسم الـ middleware عن المعاملات بالنقطتين `:`:

```php
use App\Http\Middleware\EnsureUserHasRole;

Route::put('/post/{id}', function (string $id) {
    // ...
})->middleware(EnsureUserHasRole::class.':editor');
```

ويمكن فصل المعاملات المتعددة بفواصل:

```php
Route::put('/post/{id}', function (string $id) {
    // ...
})->middleware(EnsureUserHasRole::class.':editor,publisher');
```

<a name="terminable-middleware"></a>
## الـ middleware القابل للإنهاء

قد يحتاج الـ middleware أحيانًا إلى أداء عمل ما بعد إرسال استجابة (response) HTTP إلى المتصفح. فإذا عرّفت الدالة `terminate` في الـ middleware لديك وكان خادم (server) الويب لديك يستخدم [FastCGI](https://www.php.net/manual/en/install.fpm.php)، فستُستدعى الدالة `terminate` تلقائيًا بعد إرسال الاستجابة إلى المتصفح:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TerminatingMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        return $next($request);
    }

    /**
     * Handle tasks after the response has been sent to the browser.
     */
    public function terminate(Request $request, Response $response): void
    {
        // ...
    }
}
```

يجب أن تستقبل الدالة `terminate` الطلب (request) والاستجابة معًا. وبعد تعريف middleware قابل للإنهاء (terminable)، ينبغي أن تضيفه إلى قائمة الـ routes أو إلى الـ middleware العام في الملف `bootstrap/app.php` في تطبيقك.

وعند استدعاء الدالة `terminate` في الـ middleware لديك، سيستخرج Laravel نسخة (instance) جديدة من الـ middleware من الـ [service container](/docs/{{version}}/container). وإذا أردت استخدام نسخة الـ middleware نفسها عند استدعاء الدالتين `handle` و`terminate`، فسجّل الـ middleware في الـ container باستخدام الدالة `singleton` الخاصة به. وينبغي عادةً فعل ذلك في الدالة `register` في `AppServiceProvider`:

```php
use App\Http\Middleware\TerminatingMiddleware;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->app->singleton(TerminatingMiddleware::class);
}
```
