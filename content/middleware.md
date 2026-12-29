# البرمجيات الوسيطة (Middleware)

- [مقدمة](#introduction)
- [تعريف البرمجيات الوسيطة](#defining-middleware)
- [تسجيل البرمجيات الوسيطة](#registering-middleware)
    - [البرمجيات الوسيطة العامة](#global-middleware)
    - [تعيين البرمجيات الوسيطة للمسارات](#assigning-middleware-to-routes)
    - [مجموعات البرمجيات الوسيطة](#middleware-groups)
    - [الأسماء المستعارة للبرمجيات الوسيطة](#middleware-aliases)
    - [ترتيب البرمجيات الوسيطة](#sorting-middleware)
- [معاملات البرمجيات الوسيطة](#middleware-parameters)
- [البرمجيات الوسيطة القابلة للإنهاء](#terminable-middleware)

<a name="introduction"></a>
## مقدمة

توفّر البرمجيات الوسيطة (middleware) آلية مريحة لفحص طلبات HTTP الداخلة إلى تطبيقك وتصفيتها. فعلى سبيل المثال، يتضمن Laravel برمجية وسيطة تتحقق من أن مستخدم تطبيقك مصادَق عليه. فإذا لم يكن المستخدم مصادَقًا عليه، فإن البرمجية الوسيطة ستعيد توجيهه إلى شاشة تسجيل الدخول في تطبيقك. أما إذا كان مصادَقًا عليه، فستسمح البرمجية الوسيطة للطلب بمتابعة طريقه داخل التطبيق.

يمكن كتابة برمجيات وسيطة إضافية لأداء مهام متنوعة غير المصادقة. فمثلًا، قد تدوّن برمجية وسيطة خاصة بالسجلات (logging) جميع الطلبات الواردة إلى تطبيقك. ويتضمن Laravel عددًا من البرمجيات الوسيطة، منها برمجيات المصادقة والحماية من CSRF؛ أما البرمجيات الوسيطة التي يعرّفها المستخدم فتوجد عادةً في المجلد `app/Http/Middleware` في تطبيقك.

<a name="defining-middleware"></a>
## تعريف البرمجيات الوسيطة

لإنشاء برمجية وسيطة جديدة، استخدم أمر Artisan `make:middleware`:

```shell
php artisan make:middleware EnsureTokenIsValid
```

سيضع هذا الأمر صنفًا جديدًا باسم `EnsureTokenIsValid` في المجلد `app/Http/Middleware`. في هذه البرمجية الوسيطة، لن نسمح بالوصول إلى المسار (route) إلا إذا طابق المدخل `token` المرسل قيمة محددة. وإلا فسنعيد توجيه المستخدمين إلى URI `/home`:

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

كما ترى، إذا لم يطابق `token` المعطى رمزنا السري، فإن البرمجية الوسيطة ستُرجع إعادة توجيه HTTP إلى العميل؛ وإلا فسيتابع الطلب طريقه داخل التطبيق. ولتمرير الطلب إلى الطبقات الأعمق في التطبيق (أي السماح للبرمجية الوسيطة بـ«المرور»)، يجب أن تستدعي دالة رد النداء (callback) `$next` وتمرّر إليها `$request`.

من الأفضل تخيّل البرمجية الوسيطة على أنها سلسلة من «الطبقات» التي يجب أن تعبرها طلبات HTTP قبل أن تصل إلى تطبيقك. ويمكن لكل طبقة أن تفحص الطلب، بل أن ترفضه كليًا.

> [!NOTE]
> تُستخرج جميع البرمجيات الوسيطة عبر [حاوية الخدمات](/docs/{{version}}/container) (service container)، لذا يمكنك تحديد نوع (type-hint) أي تبعيات تحتاج إليها في الدالة البانية (constructor) لأي برمجية وسيطة.

<a name="middleware-and-responses"></a>
#### البرمجيات الوسيطة والاستجابات

بالطبع، يمكن للبرمجية الوسيطة أن تؤدي مهام قبل تمرير الطلب إلى الطبقات الأعمق في التطبيق أو بعده. فعلى سبيل المثال، ستؤدي البرمجية الوسيطة التالية مهمة ما **قبل** أن يعالج التطبيق الطلب:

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

أما هذه البرمجية الوسيطة فستؤدي مهمتها **بعد** أن يعالج التطبيق الطلب:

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
## تسجيل البرمجيات الوسيطة

<a name="global-middleware"></a>
### البرمجيات الوسيطة العامة

إذا أردت أن تعمل برمجية وسيطة في كل طلب HTTP إلى تطبيقك، فيمكنك إضافتها إلى مكدّس البرمجيات الوسيطة العامة في الملف `bootstrap/app.php` في تطبيقك:

```php
use App\Http\Middleware\EnsureTokenIsValid;

->withMiddleware(function (Middleware $middleware): void {
     $middleware->append(EnsureTokenIsValid::class);
})
```

الكائن `$middleware` الذي تتلقاه الدالة المغلقة (closure) الممرَّرة إلى `withMiddleware` هو نسخة من `Illuminate\Foundation\Configuration\Middleware`، وهو مسؤول عن إدارة البرمجيات الوسيطة المعيّنة لمسارات تطبيقك. يضيف التابع `append` البرمجية الوسيطة إلى نهاية قائمة البرمجيات الوسيطة العامة. وإذا أردت إضافة برمجية وسيطة إلى بداية القائمة، فاستخدم التابع `prepend`.

وإذا احتاجت برمجية وسيطة إلى العمل عند موضع محدد في مكدّس البرمجيات الوسيطة العامة الافتراضي في Laravel، فيمكنك استخدام التابعين `insertBefore` و`insertAfter`. يقبل كلا التابعين البرمجية الوسيطة الموجودة في المكدّس التي تريد تحديد الموضع بالنسبة إليها، متبوعةً بالبرمجية الوسيطة التي تريد إدراجها:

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

ويمكنك أيضًا تمرير مصفوفة من البرمجيات الوسيطة وسيطًا ثانيًا لأي من التابعين.

> [!WARNING]
> إذا لم تكن البرمجية الوسيطة التي تحدد الموضع بالنسبة إليها جزءًا من مكدّس البرمجيات الوسيطة العامة، فلن يُدرَج شيء.

<a name="manually-managing-laravels-default-global-middleware"></a>
#### إدارة البرمجيات الوسيطة العامة الافتراضية في Laravel يدويًا

إذا أردت إدارة مكدّس البرمجيات الوسيطة العامة في Laravel يدويًا، فيمكنك تمرير المكدّس الافتراضي للبرمجيات الوسيطة العامة في Laravel إلى التابع `use`. بعد ذلك يمكنك تعديل المكدّس الافتراضي حسب الحاجة:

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
### تعيين البرمجيات الوسيطة للمسارات

إذا أردت تعيين برمجيات وسيطة لمسارات محددة، فيمكنك استدعاء التابع `middleware` عند تعريف المسار:

```php
use App\Http\Middleware\EnsureTokenIsValid;

Route::get('/profile', function () {
    // ...
})->middleware(EnsureTokenIsValid::class);
```

ويمكنك تعيين عدة برمجيات وسيطة للمسار بتمرير مصفوفة من أسماء البرمجيات الوسيطة إلى التابع `middleware`:

```php
Route::get('/', function () {
    // ...
})->middleware([First::class, Second::class]);
```

<a name="excluding-middleware"></a>
#### استثناء البرمجيات الوسيطة

عند تعيين برمجيات وسيطة لمجموعة مسارات، قد تحتاج أحيانًا إلى منع تطبيق البرمجية الوسيطة على مسار بعينه داخل المجموعة. ويمكنك ذلك باستخدام التابع `withoutMiddleware`:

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

ويمكنك أيضًا استثناء مجموعة معيّنة من البرمجيات الوسيطة من [مجموعة](/docs/{{version}}/routing#route-groups) كاملة من تعريفات المسارات:

```php
use App\Http\Middleware\EnsureTokenIsValid;

Route::withoutMiddleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/profile', function () {
        // ...
    });
});
```

لا يستطيع التابع `withoutMiddleware` إلا إزالة البرمجيات الوسيطة الخاصة بالمسارات، ولا ينطبق على [البرمجيات الوسيطة العامة](#global-middleware).

<a name="middleware-groups"></a>
### مجموعات البرمجيات الوسيطة

قد ترغب أحيانًا في تجميع عدة برمجيات وسيطة تحت مفتاح واحد ليسهل تعيينها للمسارات. ويمكنك ذلك باستخدام التابع `appendToGroup` في الملف `bootstrap/app.php` في تطبيقك:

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

يمكن تعيين مجموعات البرمجيات الوسيطة للمسارات وإجراءات المتحكّمات (controllers) بالصياغة نفسها المستخدمة مع البرمجيات الوسيطة الفردية:

```php
Route::get('/', function () {
    // ...
})->middleware('group-name');

Route::middleware(['group-name'])->group(function () {
    // ...
});
```

<a name="laravels-default-middleware-groups"></a>
#### مجموعات البرمجيات الوسيطة الافتراضية في Laravel

يتضمن Laravel مجموعتين جاهزتين من البرمجيات الوسيطة هما `web` و`api`، وتحتويان على برمجيات وسيطة شائعة قد ترغب في تطبيقها على مسارات الويب ومسارات API. تذكّر أن Laravel يطبّق هاتين المجموعتين تلقائيًا على الملفين المقابلين `routes/web.php` و`routes/api.php`:

<div class="overflow-auto">

| مجموعة البرمجيات الوسيطة `web`                            |
| --------------------------------------------------------- |
| `Illuminate\Cookie\Middleware\EncryptCookies`             |
| `Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse` |
| `Illuminate\Session\Middleware\StartSession`              |
| `Illuminate\View\Middleware\ShareErrorsFromSession`       |
| `Illuminate\Foundation\Http\Middleware\PreventRequestForgery` |
| `Illuminate\Routing\Middleware\SubstituteBindings`        |

</div>

<div class="overflow-auto">

| مجموعة البرمجيات الوسيطة `api`                     |
| -------------------------------------------------- |
| `Illuminate\Routing\Middleware\SubstituteBindings` |

</div>

إذا أردت إضافة برمجيات وسيطة إلى نهاية هاتين المجموعتين أو بدايتهما، فيمكنك استخدام التابعين `web` و`api` في الملف `bootstrap/app.php` في تطبيقك. والتابعان `web` و`api` بديلان مريحان للتابع `appendToGroup`:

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

بل يمكنك استبدال أحد عناصر مجموعات البرمجيات الوسيطة الافتراضية في Laravel ببرمجية وسيطة مخصصة كتبتها بنفسك:

```php
use App\Http\Middleware\StartCustomSession;
use Illuminate\Session\Middleware\StartSession;

$middleware->web(replace: [
    StartSession::class => StartCustomSession::class,
]);
```

أو يمكنك إزالة برمجية وسيطة بالكامل:

```php
$middleware->web(remove: [
    StartSession::class,
]);
```

وإذا احتجت إلى أن تعمل برمجية وسيطة عند موضع معيّن داخل مجموعة، فيمكنك استخدام التابعين `insertBeforeInGroup` و`insertAfterInGroup`:

```php
use App\Http\Middleware\EnsureUserIsSubscribed;
use Illuminate\Session\Middleware\StartSession;

$middleware->insertAfterInGroup('web', StartSession::class, EnsureUserIsSubscribed::class);
```

<a name="manually-managing-laravels-default-middleware-groups"></a>
#### إدارة مجموعات البرمجيات الوسيطة الافتراضية في Laravel يدويًا

إذا أردت إدارة جميع البرمجيات الوسيطة داخل مجموعتي `web` و`api` الافتراضيتين في Laravel يدويًا، فيمكنك إعادة تعريف المجموعتين بالكامل. يعرّف المثال أدناه مجموعتي `web` و`api` ببرمجياتهما الوسيطة الافتراضية، مما يتيح لك تخصيصها حسب الحاجة:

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
> افتراضيًا، يطبّق الملف `bootstrap/app.php` مجموعتي `web` و`api` تلقائيًا على الملفين المقابلين `routes/web.php` و`routes/api.php` في تطبيقك.

<a name="middleware-aliases"></a>
### الأسماء المستعارة للبرمجيات الوسيطة

يمكنك تعيين أسماء مستعارة للبرمجيات الوسيطة في الملف `bootstrap/app.php` في تطبيقك. تتيح لك الأسماء المستعارة تعريف اسم مستعار قصير لصنف برمجية وسيطة معيّنة، وهو أمر مفيد خاصةً للبرمجيات الوسيطة ذات أسماء الأصناف الطويلة:

```php
use App\Http\Middleware\EnsureUserIsSubscribed;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'subscribed' => EnsureUserIsSubscribed::class
    ]);
})
```

وبعد تعريف الاسم المستعار للبرمجية الوسيطة في الملف `bootstrap/app.php` في تطبيقك، يمكنك استخدامه عند تعيين البرمجية الوسيطة للمسارات:

```php
Route::get('/profile', function () {
    // ...
})->middleware('subscribed');
```

لتسهيل الاستخدام، لبعض البرمجيات الوسيطة المضمّنة في Laravel أسماء مستعارة افتراضيًا. فمثلًا، البرمجية الوسيطة `auth` هي اسم مستعار للبرمجية الوسيطة `Illuminate\Auth\Middleware\Authenticate`. وفيما يلي قائمة بالأسماء المستعارة الافتراضية للبرمجيات الوسيطة:

<div class="overflow-auto">

| الاسم المستعار     | البرمجية الوسيطة                                                                                              |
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
### ترتيب البرمجيات الوسيطة

في حالات نادرة، قد تحتاج إلى أن تُنفَّذ برمجياتك الوسيطة بترتيب معيّن بينما لا يمكنك التحكم في ترتيبها عند تعيينها للمسار. في هذه الحالات، يمكنك تحديد أولوية برمجياتك الوسيطة باستخدام التابع `priority` في الملف `bootstrap/app.php` في تطبيقك:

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

وإذا أردت إضافة برمجيات وسيطة إلى قائمة الأولويات الحالية دون استبدالها، فيمكنك استخدام التابع `prependToPriorityList` أو `appendToPriorityList`. يُدرج التابع `prependToPriorityList` البرمجية الوسيطة المعطاة قبل برمجية وسيطة أخرى، بينما يُدرجها التابع `appendToPriorityList` بعد برمجية وسيطة أخرى:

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

ويمكن أيضًا أن يكون كل من الوسيطين `before` و`after` مصفوفة من أصناف البرمجيات الوسيطة.

<a name="middleware-parameters"></a>
## معاملات البرمجيات الوسيطة

يمكن للبرمجيات الوسيطة أيضًا أن تستقبل معاملات إضافية. فمثلًا، إذا احتاج تطبيقك إلى التحقق من أن المستخدم المصادَق عليه يملك «دورًا» معيّنًا قبل تنفيذ إجراء معيّن، فيمكنك إنشاء برمجية وسيطة `EnsureUserHasRole` تستقبل اسم الدور وسيطًا إضافيًا.

تُمرَّر معاملات البرمجية الوسيطة الإضافية إلى البرمجية الوسيطة بعد الوسيط `$next`:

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

ويمكن تحديد معاملات البرمجية الوسيطة عند تعريف المسار بفصل اسم البرمجية الوسيطة عن المعاملات بالنقطتين `:`:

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
## البرمجيات الوسيطة القابلة للإنهاء

قد تحتاج البرمجية الوسيطة أحيانًا إلى أداء عمل ما بعد إرسال استجابة HTTP إلى المتصفح. فإذا عرّفت التابع `terminate` في برمجيتك الوسيطة وكان خادم الويب لديك يستخدم [FastCGI](https://www.php.net/manual/en/install.fpm.php)، فسيُستدعى التابع `terminate` تلقائيًا بعد إرسال الاستجابة إلى المتصفح:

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

يجب أن يستقبل التابع `terminate` الطلب والاستجابة معًا. وبعد تعريف برمجية وسيطة قابلة للإنهاء، ينبغي أن تضيفها إلى قائمة المسارات أو إلى البرمجيات الوسيطة العامة في الملف `bootstrap/app.php` في تطبيقك.

وعند استدعاء التابع `terminate` في برمجيتك الوسيطة، سيستخرج Laravel نسخة جديدة من البرمجية الوسيطة من [حاوية الخدمات](/docs/{{version}}/container). وإذا أردت استخدام نسخة البرمجية الوسيطة نفسها عند استدعاء التابعين `handle` و`terminate`، فسجّل البرمجية الوسيطة في الحاوية باستخدام التابع `singleton` الخاص بها. وينبغي عادةً فعل ذلك في التابع `register` في `AppServiceProvider`:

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
