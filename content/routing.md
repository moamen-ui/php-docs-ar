# الـ routing

- [الـ routing الأساسي](#basic-routing)
    - [ملفات الـ routes الافتراضية](#the-default-route-files)
    - [الـ routes الخاصة بالـ redirect](#redirect-routes)
    - [الـ routes الخاصة بالـ views](#view-routes)
    - [عرض قائمة الـ routes في تطبيقك](#listing-your-routes)
    - [تخصيص الـ routing](#routing-customization)
- [الـ route parameters](#route-parameters)
    - [المعاملات المطلوبة](#required-parameters)
    - [المعاملات الاختيارية](#parameters-optional-parameters)
    - [قيود التعبيرات النمطية](#parameters-regular-expression-constraints)
- [الـ named routes](#named-routes)
- [الـ route groups](#route-groups)
    - [الـ middleware](#route-group-middleware)
    - [الـ controllers](#route-group-controllers)
    - [الـ routing للنطاقات الفرعية](#route-group-subdomain-routing)
    - [بادئات الـ routes](#route-group-prefixes)
    - [بادئات أسماء الـ routes](#route-group-name-prefixes)
- [الـ route model binding](#route-model-binding)
    - [الـ binding الضمني](#implicit-binding)
    - [الـ binding الضمني للـ enums](#implicit-enum-binding)
    - [الـ binding الصريح](#explicit-binding)
- [الـ fallback routes](#fallback-routes)
- [الـ rate limiting](#rate-limiting)
    - [تعريف الـ rate limiters](#defining-rate-limiters)
    - [ربط الـ rate limiters بالـ routes](#attaching-rate-limiters-to-routes)
- [انتحال طريقة HTTP في النماذج](#form-method-spoofing)
- [الوصول إلى الـ route الحالي](#accessing-the-current-route)
- [مشاركة الموارد عبر الأصول المختلفة (CORS)](#cors)
- [حفظ الـ routes في الـ cache](#route-caching)

<a name="basic-routing"></a>
## الـ routing الأساسي

تقبل أبسط الـ routes في Laravel URI وclosure، مما يوفّر طريقة بسيطة ومعبّرة جدًا لتعريف الـ routes وسلوكها دون ملفات إعدادات routing معقدة:

```php
use Illuminate\Support\Facades\Route;

Route::get('/greeting', function () {
    return 'Hello World';
});
```

<a name="the-default-route-files"></a>
### ملفات الـ routes الافتراضية

تُعرَّف جميع الـ routes في Laravel في ملفات الـ routes، الموجودة في المجلد `routes`. يحمّل Laravel هذه الملفات تلقائيًا باستخدام الإعدادات المحددة في ملف `bootstrap/app.php` في تطبيقك. يعرّف الملف `routes/web.php` الـ routes الخاصة بواجهة الويب. وتُسند إلى هذه الـ routes [الـ middleware group](/docs/{{version}}/middleware#laravels-default-middleware-groups) المسمّى `web`، الذي يوفّر ميزات مثل حالة (state) الـ session والحماية من CSRF.

في معظم التطبيقات، ستبدأ بتعريف الـ routes في الملف `routes/web.php`. ويمكن الوصول إلى الـ routes المعرَّفة في `routes/web.php` بإدخال URL الـ route المعرَّف في متصفحك. فمثلًا، يمكنك الوصول إلى الـ route التالي بالتوجّه إلى `http://example.com/user` في متصفحك:

```php
use App\Http\Controllers\UserController;

Route::get('/user', [UserController::class, 'index']);
```

<a name="api-routes"></a>
#### الـ routes الخاصة بالـ API

إذا كان تطبيقك سيوفّر أيضًا API عديم الحالة (stateless)، فيمكنك تفعيل routing الـ API باستخدام أمر Artisan `install:api`:

```shell
php artisan install:api
```

يثبّت الأمر `install:api` الـ package [Laravel Sanctum](/docs/{{version}}/sanctum)، الذي يوفّر guard مصادقة (authentication) بـ API token قويًا وبسيطًا في آن واحد، يمكن استخدامه لمصادقة مستهلكي API من الأطراف الثالثة وتطبيقات الصفحة الواحدة (SPA) وتطبيقات الجوال. وبالإضافة إلى ذلك، ينشئ الأمر `install:api` الملف `routes/api.php`:

```php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

وبالطبع يمكنك حذف الـ middleware `auth:sanctum` من الـ routes التي يجب أن تكون متاحة للعموم.

الـ routes في `routes/api.php` عديمة الحالة، وتُسند إلى [الـ middleware group](/docs/{{version}}/middleware#laravels-default-middleware-groups) `api`. كما تُطبَّق البادئة `/api` تلقائيًا على هذه الـ routes، فلا تحتاج إلى تطبيقها يدويًا على كل route في الملف. ويمكنك تغيير البادئة بتعديل ملف `bootstrap/app.php` في تطبيقك:

```php
->withRouting(
    api: __DIR__.'/../routes/api.php',
    apiPrefix: 'api/admin',
    // ...
)
```

<a name="available-router-methods"></a>
#### دوال الـ router المتاحة

يتيح لك الـ router تسجيل routes تستجيب لأي طريقة HTTP (HTTP method):

```php
Route::get($uri, $callback);
Route::post($uri, $callback);
Route::put($uri, $callback);
Route::patch($uri, $callback);
Route::delete($uri, $callback);
Route::options($uri, $callback);
Route::query($uri, $callback);
```

تسجّل الدالة `query` route يستجيب لطريقة HTTP المسمّاة `QUERY`، ويتيح للعملاء (client) إرسال متن طلب (request) مع query. وتخضع routes `QUERY` في الـ middleware group `web` إلى [الحماية من CSRF](/docs/{{version}}/csrf).

قد تحتاج أحيانًا إلى تسجيل route يستجيب لعدة طرق HTTP. يمكنك ذلك باستخدام الدالة `match`. أو يمكنك حتى تسجيل route يستجيب لجميع طرق HTTP، بما فيها `QUERY`، باستخدام الدالة `any`:

```php
Route::match(['get', 'post'], '/', function () {
    // ...
});

Route::any('/', function () {
    // ...
});
```

> [!NOTE]
> عند تعريف عدة routes تشترك في URI نفسه، ينبغي تعريف الـ routes التي تستخدم الدوال `get` و`post` و`put` و`patch` و`delete` و`options` و`query` قبل الـ routes التي تستخدم الدوال `any` و`match` و`redirect`. يضمن ذلك مطابقة الطلب الوارد مع الـ route الصحيح.

<a name="dependency-injection"></a>
#### الـ dependency injection

يمكنك تحديد النوع (type-hint) لأي dependencies يحتاجها الـ route في توقيع الـ callback الخاص به. وستُستخرج الـ dependencies المصرَّح عنها وتُحقن تلقائيًا في الـ callback بواسطة [الـ service container](/docs/{{version}}/container) في Laravel. فمثلًا، يمكنك تحديد النوع بالصنف `Illuminate\Http\Request` ليُحقن طلب (request) HTTP الحالي تلقائيًا في callback الـ route:

```php
use Illuminate\Http\Request;

Route::get('/users', function (Request $request) {
    // ...
});
```

<a name="csrf-protection"></a>
#### الحماية من CSRF

تذكّر أن أي نماذج HTML تشير إلى routes `POST` أو `PUT` أو `PATCH` أو `DELETE` المعرَّفة في ملف الـ routes `web` يجب أن تتضمن حقل CSRF token. وإلا فسيُرفض الطلب (request). يمكنك قراءة المزيد عن الحماية من CSRF في [توثيق CSRF](/docs/{{version}}/csrf):

```blade
<form method="POST" action="/profile">
    @csrf
    ...
</form>
```

<a name="redirect-routes"></a>
### الـ routes الخاصة بالـ redirect

إذا كنت تعرّف route يعمل redirect إلى URI آخر، فيمكنك استخدام الدالة `Route::redirect`. توفّر هذه الدالة اختصارًا مريحًا لئلا تضطر إلى تعريف route كامل أو controller لعمل redirect بسيط:

```php
Route::redirect('/here', '/there');
```

افتراضيًا، يُرجع `Route::redirect` رمز الحالة `302`. ويمكنك تخصيص رمز الحالة باستخدام المعامل (parameter) الثالث الاختياري:

```php
Route::redirect('/here', '/there', 301);
```

أو يمكنك استخدام الدالة `Route::permanentRedirect` لإرجاع رمز الحالة `301`:

```php
Route::permanentRedirect('/here', '/there');
```

> [!WARNING]
> عند استخدام الـ route parameters في routes الـ redirect، فإن المعاملات التالية محجوزة في Laravel ولا يمكن استخدامها: `destination` و`status`.

<a name="view-routes"></a>
### الـ routes الخاصة بالـ views

إذا كان الـ route يحتاج فقط إلى إرجاع [view](/docs/{{version}}/views)، فيمكنك استخدام الدالة `Route::view`. وكما في الدالة `redirect`، توفّر هذه الدالة اختصارًا بسيطًا لئلا تضطر إلى تعريف route كامل أو controller. تقبل الدالة `view` الـ URI وسيطًا (argument) أول، واسم الـ view وسيطًا ثانيًا. وبالإضافة إلى ذلك، يمكنك تمرير مصفوفة (array) من البيانات إلى الـ view وسيطًا ثالثًا اختياريًا:

```php
Route::view('/welcome', 'welcome');

Route::view('/welcome', 'welcome', ['name' => 'Taylor']);
```

> [!WARNING]
> عند استخدام الـ route parameters في routes الـ views، فإن المعاملات (parameter) التالية محجوزة في Laravel ولا يمكن استخدامها: `view` و`data` و`status` و`headers`.

<a name="listing-your-routes"></a>
### عرض قائمة الـ routes في تطبيقك

يمكن لأمر Artisan `route:list` أن يوفّر بسهولة نظرة عامة على جميع الـ routes المعرَّفة في تطبيقك:

```shell
php artisan route:list
```

افتراضيًا، لا تُعرض الـ middleware المسندة إلى كل route في مخرجات `route:list`؛ لكن يمكنك توجيه Laravel إلى عرض الـ middleware وأسماء الـ middleware groups بإضافة الخيار `-v` إلى الأمر:

```shell
php artisan route:list -v

# Expand middleware groups...
php artisan route:list -vv
```

ويمكنك أيضًا توجيه Laravel إلى الاقتصار على عرض الـ routes التي يحتوي URI الخاص بها على سلسلة نصية (string) معيّنة:

```shell
php artisan route:list --path=api
```

وبالإضافة إلى ذلك، يمكنك توجيه Laravel إلى إخفاء أي routes تعرّفها الـ packages الخاصة بالأطراف الثالثة بتمرير الخيار `--except-vendor` عند تنفيذ الأمر `route:list`:

```shell
php artisan route:list --except-vendor
```

وبالمثل، يمكنك توجيه Laravel إلى الاقتصار على عرض الـ routes التي تعرّفها الـ packages الخاصة بالأطراف الثالثة بتمرير الخيار `--only-vendor` عند تنفيذ الأمر `route:list`:

```shell
php artisan route:list --only-vendor
```

<a name="routing-customization"></a>
### تخصيص الـ routing

افتراضيًا، تُهيَّأ الـ routes في تطبيقك وتُحمَّل بواسطة الملف `bootstrap/app.php`:

```php
<?php

use Illuminate\Foundation\Application;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )->create();
```

لكن قد ترغب أحيانًا في تعريف ملف جديد بالكامل ليحتوي مجموعة فرعية من الـ routes في تطبيقك. ولتحقيق ذلك، يمكنك تمرير closure `then` إلى الدالة `withRouting`. وداخل هذا الـ closure، يمكنك تسجيل أي routes إضافية يحتاجها تطبيقك:

```php
use Illuminate\Support\Facades\Route;

->withRouting(
    web: __DIR__.'/../routes/web.php',
    commands: __DIR__.'/../routes/console.php',
    health: '/up',
    then: function () {
        Route::middleware('api')
            ->prefix('webhooks')
            ->name('webhooks.')
            ->group(base_path('routes/webhooks.php'));
    },
)
```

أو يمكنك حتى تولّي التحكم الكامل في تسجيل الـ routes بتمرير closure `using` إلى الدالة `withRouting`. وعند تمرير هذا الوسيط (argument)، لن يسجّل إطار العمل (framework) أي HTTP routes وستكون مسؤولًا عن تسجيل جميع الـ routes يدويًا:

```php
use Illuminate\Support\Facades\Route;

->withRouting(
    commands: __DIR__.'/../routes/console.php',
    using: function () {
        Route::middleware('api')
            ->prefix('api')
            ->group(base_path('routes/api.php'));

        Route::middleware('web')
            ->group(base_path('routes/web.php'));
    },
)
```

<a name="route-parameters"></a>
## الـ route parameters

<a name="required-parameters"></a>
### المعاملات المطلوبة

ستحتاج أحيانًا إلى التقاط أجزاء من الـ URI داخل الـ route. فمثلًا، قد تحتاج إلى التقاط معرّف المستخدم من الـ URL. يمكنك ذلك بتعريف الـ route parameters:

```php
Route::get('/user/{id}', function (string $id) {
    return 'User '.$id;
});
```

ويمكنك تعريف أي عدد من الـ route parameters يحتاجه الـ route:

```php
Route::get('/posts/{post}/comments/{comment}', function (string $postId, string $commentId) {
    // ...
});
```

تُحاط الـ route parameters دائمًا بالأقواس المعقوصة `{}` وينبغي أن تتكوّن من أحرف أبجدية. والشرطة السفلية (`_`) مقبولة أيضًا في أسماء الـ route parameters. وتُحقن الـ route parameters في الـ route callbacks / الـ controllers بحسب ترتيبها - فأسماء وسائط (argument) الـ route callback / الـ controller لا تهم.

<a name="parameters-and-dependency-injection"></a>
#### الـ parameters والـ dependency injection

إذا كان لدى الـ route dependencies تريد أن يحقنها الـ service container في Laravel تلقائيًا في الـ callback الخاص به، فينبغي أن تسرد الـ route parameters بعد الـ dependencies:

```php
use Illuminate\Http\Request;

Route::get('/user/{id}', function (Request $request, string $id) {
    return 'User '.$id;
});
```

<a name="parameters-optional-parameters"></a>
### المعاملات الاختيارية

قد تحتاج أحيانًا إلى تحديد route parameter قد لا يكون موجودًا دائمًا في الـ URI. يمكنك ذلك بوضع علامة `?` بعد اسم المعامل (parameter). وتأكد من إعطاء المتغير (variable) المقابل في الـ route قيمة افتراضية:

```php
Route::get('/user/{name?}', function (?string $name = null) {
    return $name;
});

Route::get('/user/{name?}', function (?string $name = 'John') {
    return $name;
});
```

<a name="parameters-regular-expression-constraints"></a>
### قيود التعبيرات النمطية

يمكنك تقييد صيغة الـ route parameters باستخدام الدالة `where` على نسخة (instance) من الـ route. تقبل الدالة `where` اسم المعامل (parameter) وتعبيرًا نمطيًا (regular expression) يحدد كيفية تقييد المعامل:

```php
Route::get('/user/{name}', function (string $name) {
    // ...
})->where('name', '[A-Za-z]+');

Route::get('/user/{id}', function (string $id) {
    // ...
})->where('id', '[0-9]+');

Route::get('/user/{id}/{name}', function (string $id, string $name) {
    // ...
})->where(['id' => '[0-9]+', 'name' => '[a-z]+']);
```

وللتيسير، تضيف الدوال `whereNumber` و`whereAlpha` و`whereAlphaNumeric` و`whereUuid` و`whereUlid` و`whereIn` قيود (constraint) أنماط شائعة إلى الـ routes في تطبيقك:

```php
Route::get('/user/{id}/{name}', function (string $id, string $name) {
    // ...
})->whereNumber('id')->whereAlpha('name');

Route::get('/user/{name}', function (string $name) {
    // ...
})->whereAlphaNumeric('name');

Route::get('/user/{id}', function (string $id) {
    // ...
})->whereUuid('id');

Route::get('/user/{id}', function (string $id) {
    // ...
})->whereUlid('id');

Route::get('/category/{category}', function (string $category) {
    // ...
})->whereIn('category', ['movie', 'song', 'painting']);

Route::get('/category/{category}', function (string $category) {
    // ...
})->whereIn('category', CategoryEnum::cases());
```

وإذا لم يطابق الطلب (request) الوارد قيود نمط الـ route، تُرجَع استجابة (response) HTTP برمز 404.

<a name="parameters-global-constraints"></a>
#### القيود العامة

إذا أردت أن يكون route parameter مقيّدًا دائمًا بتعبير نمطي (regular expression) معيّن، فيمكنك استخدام الدالة `pattern`. ينبغي أن تعرّف هذه الأنماط في الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Route;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Route::pattern('id', '[0-9]+');
}
```

وبمجرد تعريف النمط، يُطبَّق تلقائيًا على جميع الـ routes التي تستخدم اسم المعامل (parameter) ذاك:

```php
Route::get('/user/{id}', function (string $id) {
    // Only executed if {id} is numeric...
});
```

<a name="parameters-encoded-forward-slashes"></a>
#### الشرطات المائلة المرمّزة

يتيح الـ routing component في Laravel وجود جميع المحارف في قيم الـ route parameters عدا `/`. ويجب أن تسمح صراحةً بأن تكون `/` جزءًا من العنصر النائب باستخدام تعبير نمطي (regular expression) في شرط `where`:

```php
Route::get('/search/{search}', function (string $search) {
    return $search;
})->where('search', '.*');
```

> [!WARNING]
> الشرطات المائلة المرمّزة مدعومة فقط في الجزء الأخير من الـ route.

<a name="named-routes"></a>
## الـ named routes

تتيح الـ named routes توليد روابط URL أو redirects لـ routes محددة بسهولة. يمكنك تحديد اسم route بإلحاق استدعاء الدالة `name` بتعريف الـ route:

```php
Route::get('/user/profile', function () {
    // ...
})->name('profile');
```

ويمكنك أيضًا تحديد أسماء routes للـ controller actions:

```php
Route::get(
    '/user/profile',
    [UserProfileController::class, 'show']
)->name('profile');
```

> [!WARNING]
> يجب أن تكون أسماء الـ routes فريدة دائمًا.

<a name="generating-urls-to-named-routes"></a>
#### توليد الروابط إلى الـ named routes

بعد إسناد اسم إلى route معيّن، يمكنك استخدام اسم الـ route عند توليد الروابط أو عمل redirect عبر الدالتين المساعدتين `route` و`redirect` في Laravel:

```php
// Generating URLs...
$url = route('profile');

// Generating Redirects...
return redirect()->route('profile');

return to_route('profile');
```

وإذا كان الـ named route يعرّف معاملات (parameter)، فيمكنك تمريرها وسيطًا (argument) ثانيًا إلى الدالة `route`. وستُدرج المعاملات المعطاة تلقائيًا في URL المولَّد في مواضعها الصحيحة:

```php
Route::get('/user/{id}/profile', function (string $id) {
    // ...
})->name('profile');

$url = route('profile', ['id' => 1]);
```

وإذا مرّرت معاملات إضافية في المصفوفة (array)، فستُضاف أزواج المفتاح / القيمة هذه تلقائيًا إلى الـ query string الخاص بـ URL المولَّد:

```php
Route::get('/user/{id}/profile', function (string $id) {
    // ...
})->name('profile');

$url = route('profile', ['id' => 1, 'photos' => 'yes']);

// http://example.com/user/1/profile?photos=yes
```

> [!NOTE]
> قد ترغب أحيانًا في تحديد قيم افتراضية على مستوى الطلب (request) كله لمعاملات URL، مثل اللغة المحلية (locale) الحالية. ولتحقيق ذلك، يمكنك استخدام [الدالة URL::defaults](/docs/{{version}}/urls#default-values).

<a name="inspecting-the-current-route"></a>
#### فحص الـ route الحالي

إذا أردت معرفة ما إذا كان الطلب (request) الحالي قد وُجّه إلى named route معيّن، فيمكنك استخدام الدالة `named` على نسخة (instance) من Route. فمثلًا، يمكنك التحقق من اسم الـ route الحالي من route middleware:

```php
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Handle an incoming request.
 *
 * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
 */
public function handle(Request $request, Closure $next): Response
{
    if ($request->route()->named('profile')) {
        // ...
    }

    return $next($request);
}
```

<a name="route-groups"></a>
## الـ route groups

تتيح لك الـ route groups مشاركة سمات (attribute) الـ routes، مثل الـ middleware، عبر عدد كبير من الـ routes دون الحاجة إلى تعريف هذه السمات على كل route على حدة.

تحاول المجموعات المتداخلة (nested) «دمج» السمات مع مجموعتها الأم بذكاء. تُدمج الـ middleware وشروط `where` بينما تُلحَق الأسماء والبادئات. وتُضاف فواصل مساحات الأسماء (namespace) والشرطات المائلة في بادئات URIs الـ routes تلقائيًا حيثما يلزم.

<a name="route-group-middleware"></a>
### الـ middleware

لإسناد [الـ middleware](/docs/{{version}}/middleware) إلى جميع الـ routes داخل مجموعة، يمكنك استخدام الدالة `middleware` قبل تعريف المجموعة. وتُنفَّذ الـ middleware بالترتيب الذي وردت به في المصفوفة (array):

```php
Route::middleware(['first', 'second'])->group(function () {
    Route::get('/', function () {
        // Uses first & second middleware...
    });

    Route::get('/user/profile', function () {
        // Uses first & second middleware...
    });
});
```

<a name="route-group-controllers"></a>
### الـ controllers

إذا كانت مجموعة من الـ routes تستخدم كلها [الـ controller](/docs/{{version}}/controllers) نفسه، فيمكنك استخدام الدالة `controller` لتعريف الـ controller المشترك لجميع الـ routes داخل المجموعة. وبعدها، عند تعريف الـ routes، تحتاج فقط إلى تحديد دالة الـ controller التي تستدعيها:

```php
use App\Http\Controllers\OrderController;

Route::controller(OrderController::class)->group(function () {
    Route::get('/orders/{id}', 'show');
    Route::post('/orders', 'store');
});
```

<a name="route-group-subdomain-routing"></a>
### الـ routing للنطاقات الفرعية

يمكن أيضًا استخدام الـ route groups لمعالجة الـ routing للنطاقات الفرعية (subdomain). يمكن إسناد route parameters إلى النطاقات الفرعية تمامًا كما في URIs الـ routes، مما يتيح لك التقاط جزء من النطاق الفرعي لاستخدامه في الـ route أو الـ controller. ويمكن تحديد النطاق الفرعي باستدعاء الدالة `domain` قبل تعريف المجموعة:

```php
Route::domain('{account}.example.com')->group(function () {
    Route::get('/user/{id}', function (string $account, string $id) {
        // ...
    });
});
```

<a name="route-group-prefixes"></a>
### بادئات الـ routes

يمكن استخدام الدالة `prefix` لإضافة بادئة URI معيّنة إلى كل route في المجموعة. فمثلًا، قد ترغب في إضافة البادئة `admin` إلى جميع URIs الـ routes داخل المجموعة:

```php
Route::prefix('admin')->group(function () {
    Route::get('/users', function () {
        // Matches The "/admin/users" URL
    });
});
```

<a name="route-group-name-prefixes"></a>
### بادئات أسماء الـ routes

يمكن استخدام الدالة `name` لإضافة سلسلة نصية (string) معيّنة كبادئة لاسم كل route في المجموعة. فمثلًا، قد ترغب في إضافة البادئة `admin` إلى أسماء جميع الـ routes في المجموعة. تُضاف السلسلة المعطاة إلى اسم الـ route تمامًا كما حُدّدت، لذا سنحرص على تضمين المحرف `.` في نهاية البادئة:

```php
Route::name('admin.')->group(function () {
    Route::get('/users', function () {
        // Route assigned name "admin.users"...
    })->name('users');
});
```

<a name="route-model-binding"></a>
## الـ route model binding

عند حقن معرّف model في route أو controller action، كثيرًا ما تنفّذ query على قاعدة البيانات لجلب الـ model المقابل لذلك المعرّف. يوفّر الـ route model binding في Laravel طريقة مريحة لحقن نسخ (instance) الـ models مباشرةً في الـ routes في تطبيقك. فمثلًا، بدلًا من حقن معرّف المستخدم، يمكنك حقن نسخة الـ model `User` الكاملة التي تطابق المعرّف المعطى.

<a name="implicit-binding"></a>
### الـ binding الضمني

يستخرج Laravel تلقائيًا الـ Eloquent models المعرَّفة في الـ routes أو الـ controller actions التي تطابق أسماء متغيراتها (variable) المحدَّدة النوع (type-hint) اسم جزء في الـ route. فمثلًا:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    return $user->email;
});
```

بما أن المتغير `$user` محدَّد النوع بالـ Eloquent model `App\Models\User`، وأن اسم المتغير يطابق جزء الـ URI المسمى `{user}`، فسيحقن Laravel تلقائيًا نسخة (instance) الـ model التي يطابق معرّفها القيمة المقابلة من URI الطلب (request). وإذا لم يُعثر على نسخة model مطابقة في قاعدة البيانات، فستُولَّد استجابة (response) HTTP برمز 404 تلقائيًا.

وبالطبع، يمكن أيضًا استخدام الـ binding الضمني عند استخدام دوال الـ controller. ولاحظ مجددًا أن جزء الـ URI المسمى `{user}` يطابق المتغير `$user` في الـ controller الذي يحتوي على تحديد النوع `App\Models\User`:

```php
use App\Http\Controllers\UserController;
use App\Models\User;

// Route definition...
Route::get('/users/{user}', [UserController::class, 'show']);

// Controller method definition...
public function show(User $user)
{
    return view('user.profile', ['user' => $user]);
}
```

<a name="implicit-soft-deleted-models"></a>
#### الـ models المحذوفة بأسلوب soft delete

عادةً، لا يجلب الـ binding الضمني الـ models التي [حُذفت بأسلوب soft delete](/docs/{{version}}/eloquent#soft-deleting). لكن يمكنك توجيه الـ binding الضمني إلى جلب هذه الـ models بإلحاق استدعاء الدالة `withTrashed` بتعريف الـ route:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    return $user->email;
})->withTrashed();
```

<a name="customizing-the-default-key-name"></a>
#### تخصيص المفتاح

قد ترغب أحيانًا في استخراج Eloquent models باستخدام عمود غير `id`. ولتحقيق ذلك، يمكنك تحديد العمود في تعريف الـ route parameter:

```php
use App\Models\Post;

Route::get('/posts/{post:slug}', function (Post $post) {
    return $post;
});
```

وإذا أردت أن يستخدم model binding عمود قاعدة بيانات غير `id` دائمًا عند جلب صنف (class) model معيّن، فيمكنك تطبيق سمة (attribute) PHP المسماة `RouteKey` على الـ Eloquent model:

```php
use Illuminate\Database\Eloquent\Attributes\RouteKey;
use Illuminate\Database\Eloquent\Model;

#[RouteKey('slug')]
class Post extends Model
{
    // ...
}
```

<a name="implicit-model-binding-scoping"></a>
#### المفاتيح المخصصة وتحديد الـ scope

عند الـ binding الضمني لعدة Eloquent models في تعريف route واحد، قد ترغب في تحديد scope الـ model الثاني بحيث يجب أن يكون الـ model الابن (child) للـ model السابق. فمثلًا، تأمل تعريف الـ route هذا الذي يجلب تدوينة بحسب slug لمستخدم معيّن:

```php
use App\Models\Post;
use App\Models\User;

Route::get('/users/{user}/posts/{post:slug}', function (User $user, Post $post) {
    return $post;
});
```

عند استخدام binding ضمني بمفتاح مخصص كـ route parameter متداخل (nested)، سيحدّد Laravel تلقائيًا scope الـ query لجلب الـ model المتداخل عبر الـ model الأب (parent)، مستخدمًا اصطلاحات لتخمين اسم العلاقة (relationship) في الـ model الأب. وفي هذه الحالة، سيُفترض أن للـ model `User` علاقة اسمها `posts` (صيغة الجمع لاسم الـ route parameter) يمكن استخدامها لجلب الـ model `Post`.

وإذا أردت، يمكنك توجيه Laravel إلى تحديد scope للـ bindings الخاصة بالـ model الابن حتى عندما لا يُوفَّر مفتاح مخصص. ولتحقيق ذلك، يمكنك استدعاء الدالة `scopeBindings` عند تعريف الـ route:

```php
use App\Models\Post;
use App\Models\User;

Route::get('/users/{user}/posts/{post}', function (User $user, Post $post) {
    return $post;
})->scopeBindings();
```

أو يمكنك توجيه مجموعة كاملة من تعريفات الـ routes إلى استخدام bindings محدَّدة الـ scope:

```php
Route::scopeBindings()->group(function () {
    Route::get('/users/{user}/posts/{post}', function (User $user, Post $post) {
        return $post;
    });
});
```

وبالمثل، يمكنك توجيه Laravel صراحةً إلى عدم تحديد scope للـ bindings باستدعاء الدالة `withoutScopedBindings`:

```php
Route::get('/users/{user}/posts/{post:slug}', function (User $user, Post $post) {
    return $post;
})->withoutScopedBindings();
```

<a name="customizing-missing-model-behavior"></a>
#### تخصيص السلوك عند عدم العثور على الـ model

عادةً، تُولَّد استجابة (response) HTTP برمز 404 إذا لم يُعثر على model مربوط ضمنيًا. لكن يمكنك تخصيص هذا السلوك باستدعاء الدالة `missing` عند تعريف الـ route. تقبل الدالة `missing` closure يُستدعى إذا تعذّر العثور على model مربوط ضمنيًا:

```php
use App\Http\Controllers\LocationsController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;

Route::get('/locations/{location:slug}', [LocationsController::class, 'show'])
    ->name('locations.view')
    ->missing(function (Request $request) {
        return Redirect::route('locations.index');
    });
```

<a name="implicit-enum-binding"></a>
### الـ binding الضمني للـ enums

أضافت PHP 8.1 دعمًا للـ [Enums](https://www.php.net/manual/en/language.enumerations.backed.php). ولتكملة هذه الميزة، يتيح لك Laravel تحديد النوع (type-hint) [enum مدعوم بسلسلة نصية (string)](https://www.php.net/manual/en/language.enumerations.backed.php) في تعريف الـ route، ولن يستدعي Laravel الـ route إلا إذا طابق جزء الـ route قيمة enum صالحة. وإلا فستُرجَع استجابة (response) HTTP برمز 404 تلقائيًا. فمثلًا، إذا كان لدينا الـ enum التالي:

```php
<?php

namespace App\Enums;

enum Category: string
{
    case Fruits = 'fruits';
    case People = 'people';
}
```

يمكنك تعريف route لن يُستدعى إلا إذا كان جزء الـ route `{category}` هو `fruits` أو `people`. وإلا سيُرجع Laravel استجابة HTTP برمز 404:

```php
use App\Enums\Category;
use Illuminate\Support\Facades\Route;

Route::get('/categories/{category}', function (Category $category) {
    return $category->value;
});
```

<a name="explicit-binding"></a>
### الـ binding الصريح

لا يُشترط أن تعتمد على استخراج الـ models الضمني القائم على الاصطلاحات في Laravel كي تستخدم الـ model binding. يمكنك أيضًا تعريف كيفية مطابقة الـ route parameters للـ models تعريفًا صريحًا. ولتسجيل binding صريح، استخدم الدالة `model` في الـ router لتحديد الصنف (class) الخاص بمعامل (parameter) معيّن. وينبغي أن تعرّف الـ model bindings الصريحة في بداية الدالة `boot` في الصنف `AppServiceProvider`:

```php
use App\Models\User;
use Illuminate\Support\Facades\Route;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Route::model('user', User::class);
}
```

بعد ذلك، عرّف route يحتوي على المعامل `{user}`:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    // ...
});
```

بما أننا ربطنا جميع المعاملات `{user}` بالـ model `App\Models\User`، ستُحقن نسخة (instance) من ذلك الصنف في الـ route. فمثلًا، سيحقن طلب (request) إلى `users/1` نسخة `User` التي معرّفها `1` من قاعدة البيانات.

وإذا لم يُعثر على نسخة model مطابقة في قاعدة البيانات، فستُولَّد استجابة (response) HTTP برمز 404 تلقائيًا.

<a name="customizing-the-resolution-logic"></a>
#### تخصيص منطق الاستخراج

إذا أردت تعريف منطق خاص بك لاستخراج الـ models في الـ binding، فيمكنك استخدام الدالة `Route::bind`. سيستلم الـ closure الذي تمرّره إلى الدالة `bind` قيمة جزء الـ URI، وينبغي أن يُرجع نسخة (instance) الصنف (class) التي يجب حقنها في الـ route. ومجددًا، ينبغي أن يتم هذا التخصيص في الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\User;
use Illuminate\Support\Facades\Route;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Route::bind('user', function (string $value) {
        return User::where('name', $value)->firstOrFail();
    });
}
```

أو يمكنك تجاوز (override) الدالة `resolveRouteBinding` في الـ Eloquent model. ستستلم هذه الدالة قيمة جزء الـ URI، وينبغي أن تُرجع نسخة الصنف التي يجب حقنها في الـ route:

```php
/**
 * Retrieve the model for a bound value.
 *
 * @param  mixed  $value
 * @param  string|null  $field
 * @return \Illuminate\Database\Eloquent\Model|null
 */
public function resolveRouteBinding($value, $field = null)
{
    return $this->where('name', $value)->firstOrFail();
}
```

وإذا كان الـ route يستخدم [تحديد scope للـ binding الضمني](#implicit-model-binding-scoping)، فستُستخدم الدالة `resolveChildRouteBinding` لاستخراج binding الابن (child) الخاص بالـ model الأب (parent):

```php
/**
 * Retrieve the child model for a bound value.
 *
 * @param  string  $childType
 * @param  mixed  $value
 * @param  string|null  $field
 * @return \Illuminate\Database\Eloquent\Model|null
 */
public function resolveChildRouteBinding($childType, $value, $field)
{
    return parent::resolveChildRouteBinding($childType, $value, $field);
}
```

<a name="fallback-routes"></a>
## الـ fallback routes

باستخدام الدالة `Route::fallback` يمكنك تعريف route يُنفَّذ عندما لا يطابق أي route آخر الطلب (request) الوارد. عادةً، تؤدي الطلبات غير المعالَجة تلقائيًا إلى عرض صفحة «404» عبر معالج الاستثناءات (exception) في تطبيقك. لكن بما أنك ستعرّف الـ route `fallback` عادةً في الملف `routes/web.php`، فستنطبق على الـ route جميع الـ middleware في الـ middleware group `web`. ويمكنك إضافة middleware أخرى إلى هذا الـ route عند الحاجة:

```php
Route::fallback(function () {
    // ...
});
```

<a name="rate-limiting"></a>
## الـ rate limiting

<a name="defining-rate-limiters"></a>
### تعريف الـ rate limiters

يتضمن Laravel خدمات rate limiting قوية وقابلة للتخصيص يمكنك استخدامها لتقييد حجم الزيارات إلى route معيّن أو مجموعة routes. وللبدء، ينبغي أن تعرّف إعدادات rate limiters التي تلبّي احتياجات تطبيقك.

يمكن تعريف الـ rate limiters داخل الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    RateLimiter::for('api', function (Request $request) {
        return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
    });
}
```

تُعرَّف الـ rate limiters باستخدام الدالة `for` في الـ facade `RateLimiter`. تقبل الدالة `for` اسم rate limiter وclosure يُرجع إعدادات الحد التي ينبغي أن تنطبق على الـ routes المسندة إلى الـ rate limiter. وإعدادات الحد هي نسخ (instance) من الصنف `Illuminate\Cache\RateLimiting\Limit`. يحتوي هذا الصنف على دوال «بناء» مفيدة لتعريف حدّك بسرعة. ويمكن أن يكون اسم الـ rate limiter أي سلسلة نصية (string) تريدها:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    RateLimiter::for('global', function (Request $request) {
        return Limit::perMinute(1000);
    });
}
```

وإذا تجاوز الطلب (request) الوارد حد المعدل المحدد، فسيُرجع Laravel تلقائيًا استجابة (response) برمز حالة HTTP 429. وإذا أردت تعريف استجابتك الخاصة التي يجب إرجاعها عند تجاوز حد المعدل، فيمكنك استخدام الدالة `response`:

```php
RateLimiter::for('global', function (Request $request) {
    return Limit::perMinute(1000)->response(function (Request $request, array $headers) {
        return response('Custom response...', 429, $headers);
    });
});
```

وبما أن callbacks الـ rate limiters تستلم نسخة طلب HTTP الوارد، فيمكنك بناء حد المعدل المناسب ديناميكيًا بحسب الطلب الوارد أو المستخدم المصادَق عليه:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()?->vipCustomer()
        ? Limit::none()
        : Limit::perHour(10);
});
```

<a name="segmenting-rate-limits"></a>
#### تقسيم حدود المعدل

قد ترغب أحيانًا في تقسيم حدود المعدل بحسب قيمة تختارها. فمثلًا، قد ترغب في السماح للمستخدمين بالوصول إلى route معيّن 100 مرة في الدقيقة لكل عنوان IP. ولتحقيق ذلك، يمكنك استخدام الدالة `by` عند بناء حد المعدل:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()->vipCustomer()
        ? Limit::none()
        : Limit::perMinute(100)->by($request->ip());
});
```

ولتوضيح هذه الميزة بمثال آخر، يمكننا تحديد الوصول إلى الـ route بـ 100 مرة في الدقيقة لكل معرّف مستخدم مصادَق عليه، أو 10 مرات في الدقيقة لكل عنوان IP للزوار:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()
        ? Limit::perMinute(100)->by($request->user()->id)
        : Limit::perMinute(10)->by($request->ip());
});
```

<a name="multiple-rate-limits"></a>
#### حدود معدل متعددة

عند الحاجة، يمكنك إرجاع مصفوفة (array) من حدود المعدل في إعدادات rate limiter معيّن. وسيُقيَّم كل حد معدل على الـ route بحسب ترتيبه في المصفوفة:

```php
RateLimiter::for('login', function (Request $request) {
    return [
        Limit::perMinute(500),
        Limit::perMinute(3)->by($request->input('email')),
    ];
});
```

وإذا كنت تسند عدة حدود معدل مقسّمة بقيم `by` متطابقة، فينبغي أن تضمن أن تكون كل قيمة `by` فريدة. وأسهل طريقة لتحقيق ذلك هي إضافة بادئة إلى القيم المعطاة للدالة `by`:

```php
RateLimiter::for('uploads', function (Request $request) {
    return [
        Limit::perMinute(10)->by('minute:'.$request->user()->id),
        Limit::perDay(1000)->by('day:'.$request->user()->id),
    ];
});
```

<a name="response-base-rate-limiting"></a>
#### الـ rate limiting بحسب الاستجابة

بالإضافة إلى rate limiting للطلبات (request) الواردة، يتيح لك Laravel تطبيق rate limiting بحسب الاستجابة (response) باستخدام الدالة `after`. يفيد هذا عندما تريد احتساب استجابات معينة فقط ضمن حد المعدل، مثل أخطاء التحقق (validation) أو استجابات 404 أو رموز حالة HTTP محددة أخرى.

تقبل الدالة `after` closure يستلم الاستجابة وينبغي أن يُرجع `true` إذا كان يجب احتساب الاستجابة ضمن حد المعدل، أو `false` إذا كان يجب تجاهلها. ويفيد هذا خصوصًا في منع هجمات التعداد (enumeration) بتحديد استجابات 404 المتتالية، أو في السماح للمستخدمين بإعادة محاولة الطلبات التي تفشل في التحقق دون استنفاد حد المعدل في endpoint يجب ألا يقيّد إلا العمليات الناجحة:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

RateLimiter::for('resource-not-found', function (Request $request) {
    return Limit::perMinute(10)
        ->by($request->user()?->id ?: $request->ip())
        ->after(function (Response $response) {
            // Only count 404 responses toward the rate limit to prevent enumeration...
            return $response->status() === 404;
        });
});
```

<a name="attaching-rate-limiters-to-routes"></a>
### ربط الـ rate limiters بالـ routes

يمكن ربط الـ rate limiters بالـ routes أو بمجموعات الـ routes باستخدام [الـ middleware](/docs/{{version}}/middleware) `throttle`. يقبل الـ middleware throttle اسم الـ rate limiter الذي تريد إسناده إلى الـ route:

```php
Route::middleware(['throttle:uploads'])->group(function () {
    Route::post('/audio', function () {
        // ...
    });

    Route::post('/video', function () {
        // ...
    });
});
```

<a name="throttling-with-redis"></a>
#### الـ throttling باستخدام Redis

افتراضيًا، يُربط الـ middleware `throttle` بالصنف `Illuminate\Routing\Middleware\ThrottleRequests`. لكن إذا كنت تستخدم Redis بوصفه الـ cache driver في تطبيقك، فقد ترغب في توجيه Laravel إلى استخدام Redis لإدارة الـ rate limiting. ولتحقيق ذلك، ينبغي أن تستخدم الدالة `throttleWithRedis` في الملف `bootstrap/app.php` في تطبيقك. تربط هذه الدالة الـ middleware `throttle` بصنف الـ middleware `Illuminate\Routing\Middleware\ThrottleRequestsWithRedis`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->throttleWithRedis();
    // ...
})
```

<a name="form-method-spoofing"></a>
## انتحال طريقة HTTP في النماذج

لا تدعم نماذج HTML الإجراءات `PUT` أو `PATCH` أو `DELETE`. لذا عند تعريف routes `PUT` أو `PATCH` أو `DELETE` تُستدعى من نموذج HTML، ستحتاج إلى إضافة حقل مخفي `_method` إلى النموذج. وستُستخدم القيمة المرسلة مع الحقل `_method` بوصفها طريقة HTTP (HTTP method) للطلب (request):

```blade
<form action="/example" method="POST">
    <input type="hidden" name="_method" value="PUT">
    <input type="hidden" name="_token" value="{{ csrf_token() }}">
</form>
```

وللتيسير، يمكنك استخدام [الـ Blade directive](/docs/{{version}}/blade) المسمى `@method` لتوليد حقل المدخلات `_method`:

```blade
<form action="/example" method="POST">
    @method('PUT')
    @csrf
</form>
```

<a name="accessing-the-current-route"></a>
## الوصول إلى الـ route الحالي

يمكنك استخدام الدوال `current` و`currentRouteName` و`currentRouteAction` في الـ facade `Route` للوصول إلى معلومات عن الـ route الذي يعالج الطلب (request) الوارد:

```php
use Illuminate\Support\Facades\Route;

$route = Route::current(); // Illuminate\Routing\Route
$name = Route::currentRouteName(); // string
$action = Route::currentRouteAction(); // string
```

ويمكنك الرجوع إلى توثيق API الخاص بكلٍّ من [الصنف (class) الذي تستند إليه الـ facade Route](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Router.html) و[نسخة (instance) Route](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Route.html) لمراجعة جميع الدوال المتاحة في صنفي الـ router والـ route.

<a name="cors"></a>
## مشاركة الموارد عبر الأصول المختلفة (CORS)

يستطيع Laravel الاستجابة تلقائيًا لطلبات (request) CORS من نوع `OPTIONS` في HTTP بالقيم التي تضبطها. وتُعالَج طلبات `OPTIONS` تلقائيًا بواسطة [الـ middleware](/docs/{{version}}/middleware) `HandleCors` المضمّن تلقائيًا في الـ stack العام للـ middleware في تطبيقك.

قد تحتاج أحيانًا إلى تخصيص قيم إعدادات CORS لتطبيقك. يمكنك ذلك بنشر ملف إعدادات `cors` باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish cors
```

سيضع هذا الأمر ملف إعدادات `cors.php` في المجلد `config` في تطبيقك.

> [!NOTE]
> لمزيد من المعلومات عن CORS والـ CORS headers، راجع [توثيق MDN للويب عن CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#The_HTTP_response_headers).

<a name="route-caching"></a>
## حفظ الـ routes في الـ cache

عند نشر تطبيقك في بيئة الإنتاج، ينبغي أن تستفيد من الـ route cache في Laravel. فاستخدام الـ route cache يقلّل كثيرًا من الوقت اللازم لتسجيل جميع الـ routes في تطبيقك. ولتوليد route cache، نفّذ أمر Artisan `route:cache`:

```shell
php artisan route:cache
```

بعد تشغيل هذا الأمر، سيُحمَّل ملف الـ routes المحفوظ في الـ cache في كل طلب (request). تذكّر أنك إذا أضفت أي routes جديدة فستحتاج إلى توليد route cache جديد. ولهذا السبب، ينبغي ألا تشغّل الأمر `route:cache` إلا أثناء نشر مشروعك.

ويمكنك استخدام الأمر `route:clear` لمسح الـ route cache:

```shell
php artisan route:clear
```
