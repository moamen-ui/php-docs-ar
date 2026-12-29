# التوجيه

- [التوجيه الأساسي](#basic-routing)
    - [ملفات المسارات الافتراضية](#the-default-route-files)
    - [مسارات إعادة التوجيه](#redirect-routes)
    - [مسارات العروض](#view-routes)
    - [عرض قائمة مساراتك](#listing-your-routes)
    - [تخصيص التوجيه](#routing-customization)
- [معاملات المسار](#route-parameters)
    - [المعاملات المطلوبة](#required-parameters)
    - [المعاملات الاختيارية](#parameters-optional-parameters)
    - [قيود التعبيرات النمطية](#parameters-regular-expression-constraints)
- [المسارات المسمّاة](#named-routes)
- [مجموعات المسارات](#route-groups)
    - [البرمجيات الوسيطة](#route-group-middleware)
    - [المتحكّمات](#route-group-controllers)
    - [توجيه النطاقات الفرعية](#route-group-subdomain-routing)
    - [بادئات المسارات](#route-group-prefixes)
    - [بادئات أسماء المسارات](#route-group-name-prefixes)
- [ربط النماذج بالمسارات](#route-model-binding)
    - [الربط الضمني](#implicit-binding)
    - [الربط الضمني للتعدادات](#implicit-enum-binding)
    - [الربط الصريح](#explicit-binding)
- [المسارات الاحتياطية](#fallback-routes)
- [تحديد المعدل](#rate-limiting)
    - [تعريف محدّدات المعدل](#defining-rate-limiters)
    - [ربط محدّدات المعدل بالمسارات](#attaching-rate-limiters-to-routes)
- [انتحال فعل HTTP في النماذج](#form-method-spoofing)
- [الوصول إلى المسار الحالي](#accessing-the-current-route)
- [مشاركة الموارد عبر الأصول المختلفة (CORS)](#cors)
- [التخزين المؤقت للمسارات](#route-caching)

<a name="basic-routing"></a>
## التوجيه الأساسي

أبسط مسارات Laravel (routes) تقبل URI ودالة مغلقة (closure)، مما يوفّر طريقة بسيطة ومعبّرة جدًا لتعريف المسارات وسلوكها دون ملفات إعدادات توجيه معقدة:

```php
use Illuminate\Support\Facades\Route;

Route::get('/greeting', function () {
    return 'Hello World';
});
```

<a name="the-default-route-files"></a>
### ملفات المسارات الافتراضية

تُعرَّف جميع مسارات Laravel في ملفات المسارات، الموجودة في المجلد `routes`. يحمّل Laravel هذه الملفات تلقائيًا باستخدام الإعدادات المحددة في ملف `bootstrap/app.php` في تطبيقك. يعرّف الملف `routes/web.php` المسارات الخاصة بواجهة الويب. وتُسند إلى هذه المسارات [مجموعة البرمجيات الوسيطة](/docs/{{version}}/middleware#laravels-default-middleware-groups) (middleware group) المسماة `web`، التي توفّر ميزات مثل حالة الجلسة والحماية من CSRF.

في معظم التطبيقات، ستبدأ بتعريف المسارات في الملف `routes/web.php`. ويمكن الوصول إلى المسارات المعرَّفة في `routes/web.php` بإدخال رابط المسار المعرَّف في متصفحك. فمثلًا، يمكنك الوصول إلى المسار التالي بالتوجّه إلى `http://example.com/user` في متصفحك:

```php
use App\Http\Controllers\UserController;

Route::get('/user', [UserController::class, 'index']);
```

<a name="api-routes"></a>
#### مسارات API

إذا كان تطبيقك سيوفّر أيضًا واجهة API عديمة الحالة (stateless)، فيمكنك تفعيل توجيه API باستخدام أمر Artisan `install:api`:

```shell
php artisan install:api
```

يثبّت الأمر `install:api` حزمة [Laravel Sanctum](/docs/{{version}}/sanctum)، التي توفّر حارس (guard) مصادقة برموز API قويًا وبسيطًا في آن واحد، يمكن استخدامه لمصادقة مستهلكي API من الأطراف الثالثة وتطبيقات الصفحة الواحدة (SPA) وتطبيقات الجوال. وبالإضافة إلى ذلك، ينشئ الأمر `install:api` الملف `routes/api.php`:

```php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

وبالطبع يمكنك حذف البرمجية الوسيطة `auth:sanctum` من المسارات التي يجب أن تكون متاحة للعموم.

المسارات في `routes/api.php` عديمة الحالة، وتُسند إلى [مجموعة البرمجيات الوسيطة](/docs/{{version}}/middleware#laravels-default-middleware-groups) `api`. كما تُطبَّق البادئة `/api` تلقائيًا على هذه المسارات، فلا تحتاج إلى تطبيقها يدويًا على كل مسار في الملف. ويمكنك تغيير البادئة بتعديل ملف `bootstrap/app.php` في تطبيقك:

```php
->withRouting(
    api: __DIR__.'/../routes/api.php',
    apiPrefix: 'api/admin',
    // ...
)
```

<a name="available-router-methods"></a>
#### توابع الموجّه المتاحة

يتيح لك الموجّه (router) تسجيل مسارات تستجيب لأي فعل HTTP:

```php
Route::get($uri, $callback);
Route::post($uri, $callback);
Route::put($uri, $callback);
Route::patch($uri, $callback);
Route::delete($uri, $callback);
Route::options($uri, $callback);
Route::query($uri, $callback);
```

يسجّل التابع `query` مسارًا يستجيب لفعل HTTP المسمى `QUERY`، ويتيح للعملاء إرسال متن طلب لاستعلام ما. وتخضع مسارات `QUERY` في مجموعة البرمجيات الوسيطة `web` إلى [الحماية من CSRF](/docs/{{version}}/csrf).

قد تحتاج أحيانًا إلى تسجيل مسار يستجيب لعدة أفعال HTTP. يمكنك ذلك باستخدام التابع `match`. أو يمكنك حتى تسجيل مسار يستجيب لجميع أفعال HTTP، بما فيها `QUERY`، باستخدام التابع `any`:

```php
Route::match(['get', 'post'], '/', function () {
    // ...
});

Route::any('/', function () {
    // ...
});
```

> [!NOTE]
> عند تعريف عدة مسارات تشترك في URI نفسه، ينبغي تعريف المسارات التي تستخدم التوابع `get` و`post` و`put` و`patch` و`delete` و`options` و`query` قبل المسارات التي تستخدم التوابع `any` و`match` و`redirect`. يضمن ذلك مطابقة الطلب الوارد مع المسار الصحيح.

<a name="dependency-injection"></a>
#### حقن التبعيات

يمكنك تحديد نوع (type-hint) أي تبعيات يحتاجها مسارك في توقيع دالة رد النداء الخاصة بالمسار. وستُستخرج التبعيات المعلنة وتُحقن تلقائيًا في دالة رد النداء بواسطة [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel. فمثلًا، يمكنك تحديد النوع بالصنف `Illuminate\Http\Request` ليُحقن طلب HTTP الحالي تلقائيًا في دالة رد نداء المسار:

```php
use Illuminate\Http\Request;

Route::get('/users', function (Request $request) {
    // ...
});
```

<a name="csrf-protection"></a>
#### الحماية من CSRF

تذكّر أن أي نماذج HTML (forms) تشير إلى مسارات `POST` أو `PUT` أو `PATCH` أو `DELETE` المعرَّفة في ملف مسارات `web` يجب أن تتضمن حقل رمز CSRF. وإلا فسيُرفض الطلب. يمكنك قراءة المزيد عن الحماية من CSRF في [توثيق CSRF](/docs/{{version}}/csrf):

```blade
<form method="POST" action="/profile">
    @csrf
    ...
</form>
```

<a name="redirect-routes"></a>
### مسارات إعادة التوجيه

إذا كنت تعرّف مسارًا يعيد التوجيه إلى URI آخر، فيمكنك استخدام التابع `Route::redirect`. يوفّر هذا التابع اختصارًا مريحًا لئلا تضطر إلى تعريف مسار كامل أو متحكّم (controller) لإجراء إعادة توجيه بسيطة:

```php
Route::redirect('/here', '/there');
```

افتراضيًا، يُرجع `Route::redirect` رمز الحالة `302`. ويمكنك تخصيص رمز الحالة باستخدام المعامل الثالث الاختياري:

```php
Route::redirect('/here', '/there', 301);
```

أو يمكنك استخدام التابع `Route::permanentRedirect` لإرجاع رمز الحالة `301`:

```php
Route::permanentRedirect('/here', '/there');
```

> [!WARNING]
> عند استخدام معاملات المسار في مسارات إعادة التوجيه، فإن المعاملين التاليين محجوزان في Laravel ولا يمكن استخدامهما: `destination` و`status`.

<a name="view-routes"></a>
### مسارات العروض

إذا كان مسارك يحتاج فقط إلى إرجاع [عرض](/docs/{{version}}/views) (view)، فيمكنك استخدام التابع `Route::view`. وكما في التابع `redirect`، يوفّر هذا التابع اختصارًا بسيطًا لئلا تضطر إلى تعريف مسار كامل أو متحكّم. يقبل التابع `view` الـURI وسيطًا أول، واسم العرض وسيطًا ثانيًا. وبالإضافة إلى ذلك، يمكنك تمرير مصفوفة من البيانات إلى العرض وسيطًا ثالثًا اختياريًا:

```php
Route::view('/welcome', 'welcome');

Route::view('/welcome', 'welcome', ['name' => 'Taylor']);
```

> [!WARNING]
> عند استخدام معاملات المسار في مسارات العروض، فإن المعاملات التالية محجوزة في Laravel ولا يمكن استخدامها: `view` و`data` و`status` و`headers`.

<a name="listing-your-routes"></a>
### عرض قائمة مساراتك

يمكن لأمر Artisan `route:list` أن يوفّر بسهولة نظرة عامة على جميع المسارات المعرَّفة في تطبيقك:

```shell
php artisan route:list
```

افتراضيًا، لا تُعرض البرمجيات الوسيطة المسندة إلى كل مسار في مخرجات `route:list`؛ لكن يمكنك توجيه Laravel إلى عرض البرمجيات الوسيطة وأسماء مجموعاتها بإضافة الخيار `-v` إلى الأمر:

```shell
php artisan route:list -v

# Expand middleware groups...
php artisan route:list -vv
```

ويمكنك أيضًا توجيه Laravel إلى الاقتصار على عرض المسارات التي يحتوي URI الخاص بها على سلسلة نصية معيّنة:

```shell
php artisan route:list --path=api
```

وبالإضافة إلى ذلك، يمكنك توجيه Laravel إلى إخفاء أي مسارات تعرّفها حزم الأطراف الثالثة بتمرير الخيار `--except-vendor` عند تنفيذ الأمر `route:list`:

```shell
php artisan route:list --except-vendor
```

وبالمثل، يمكنك توجيه Laravel إلى الاقتصار على عرض المسارات التي تعرّفها حزم الأطراف الثالثة بتمرير الخيار `--only-vendor` عند تنفيذ الأمر `route:list`:

```shell
php artisan route:list --only-vendor
```

<a name="routing-customization"></a>
### تخصيص التوجيه

افتراضيًا، تُهيَّأ مسارات تطبيقك وتُحمَّل بواسطة الملف `bootstrap/app.php`:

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

لكن قد ترغب أحيانًا في تعريف ملف جديد بالكامل ليحتوي مجموعة فرعية من مسارات تطبيقك. ولتحقيق ذلك، يمكنك تمرير دالة مغلقة `then` إلى التابع `withRouting`. وداخل هذه الدالة، يمكنك تسجيل أي مسارات إضافية يحتاجها تطبيقك:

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

أو يمكنك حتى تولّي التحكم الكامل في تسجيل المسارات بتمرير دالة مغلقة `using` إلى التابع `withRouting`. وعند تمرير هذا الوسيط، لن يسجّل إطار العمل أي مسارات HTTP وستكون مسؤولًا عن تسجيل جميع المسارات يدويًا:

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
## معاملات المسار

<a name="required-parameters"></a>
### المعاملات المطلوبة

ستحتاج أحيانًا إلى التقاط أجزاء من الـURI داخل مسارك. فمثلًا، قد تحتاج إلى التقاط معرّف المستخدم من الرابط. يمكنك ذلك بتعريف معاملات المسار (route parameters):

```php
Route::get('/user/{id}', function (string $id) {
    return 'User '.$id;
});
```

ويمكنك تعريف أي عدد من معاملات المسار يحتاجه مسارك:

```php
Route::get('/posts/{post}/comments/{comment}', function (string $postId, string $commentId) {
    // ...
});
```

تُحاط معاملات المسار دائمًا بالأقواس المعقوصة `{}` وينبغي أن تتكوّن من أحرف أبجدية. والشرطة السفلية (`_`) مقبولة أيضًا في أسماء معاملات المسار. وتُحقن معاملات المسار في دوال رد النداء / المتحكّمات بحسب ترتيبها - فأسماء وسائط دالة رد نداء المسار / المتحكّم لا تهم.

<a name="parameters-and-dependency-injection"></a>
#### المعاملات وحقن التبعيات

إذا كان لمسارك تبعيات تريد أن تحقنها حاوية خدمات Laravel تلقائيًا في دالة رد نداء المسار، فينبغي أن تسرد معاملات المسار بعد تبعياتك:

```php
use Illuminate\Http\Request;

Route::get('/user/{id}', function (Request $request, string $id) {
    return 'User '.$id;
});
```

<a name="parameters-optional-parameters"></a>
### المعاملات الاختيارية

قد تحتاج أحيانًا إلى تحديد معامل مسار قد لا يكون موجودًا دائمًا في الـURI. يمكنك ذلك بوضع علامة `?` بعد اسم المعامل. وتأكد من إعطاء المتغير المقابل في المسار قيمة افتراضية:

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

يمكنك تقييد صيغة معاملات المسار باستخدام التابع `where` على نسخة المسار. يقبل التابع `where` اسم المعامل وتعبيرًا نمطيًا (regular expression) يحدد كيفية تقييد المعامل:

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

وللتيسير، تضيف التوابع `whereNumber` و`whereAlpha` و`whereAlphaNumeric` و`whereUuid` و`whereUlid` و`whereIn` قيود أنماط شائعة إلى مساراتك:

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

وإذا لم يطابق الطلب الوارد قيود نمط المسار، تُرجَع استجابة HTTP برمز 404.

<a name="parameters-global-constraints"></a>
#### القيود العامة

إذا أردت أن يكون معامل المسار مقيّدًا دائمًا بتعبير نمطي معيّن، فيمكنك استخدام التابع `pattern`. ينبغي أن تعرّف هذه الأنماط في التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

وبمجرد تعريف النمط، يُطبَّق تلقائيًا على جميع المسارات التي تستخدم اسم المعامل ذاك:

```php
Route::get('/user/{id}', function (string $id) {
    // Only executed if {id} is numeric...
});
```

<a name="parameters-encoded-forward-slashes"></a>
#### الشرطات المائلة المرمّزة

يتيح مكوّن التوجيه في Laravel وجود جميع المحارف في قيم معاملات المسار عدا `/`. ويجب أن تسمح صراحةً بأن تكون `/` جزءًا من العنصر النائب باستخدام تعبير نمطي في الشرط `where`:

```php
Route::get('/search/{search}', function (string $search) {
    return $search;
})->where('search', '.*');
```

> [!WARNING]
> الشرطات المائلة المرمّزة مدعومة فقط في الجزء الأخير من المسار.

<a name="named-routes"></a>
## المسارات المسمّاة

تتيح المسارات المسمّاة (named routes) توليد الروابط أو إعادة التوجيه إلى مسارات محددة بسهولة. يمكنك تحديد اسم لمسار بإلحاق استدعاء التابع `name` بتعريف المسار:

```php
Route::get('/user/profile', function () {
    // ...
})->name('profile');
```

ويمكنك أيضًا تحديد أسماء المسارات لإجراءات المتحكّمات:

```php
Route::get(
    '/user/profile',
    [UserProfileController::class, 'show']
)->name('profile');
```

> [!WARNING]
> يجب أن تكون أسماء المسارات فريدة دائمًا.

<a name="generating-urls-to-named-routes"></a>
#### توليد الروابط إلى المسارات المسمّاة

بعد إسناد اسم إلى مسار معيّن، يمكنك استخدام اسم المسار عند توليد الروابط أو إعادة التوجيه عبر الدالتين المساعدتين `route` و`redirect` في Laravel:

```php
// Generating URLs...
$url = route('profile');

// Generating Redirects...
return redirect()->route('profile');

return to_route('profile');
```

وإذا كان المسار المسمّى يعرّف معاملات، فيمكنك تمريرها وسيطًا ثانيًا إلى الدالة `route`. وستُدرج المعاملات المعطاة تلقائيًا في الرابط المولَّد في مواضعها الصحيحة:

```php
Route::get('/user/{id}/profile', function (string $id) {
    // ...
})->name('profile');

$url = route('profile', ['id' => 1]);
```

وإذا مرّرت معاملات إضافية في المصفوفة، فستُضاف أزواج المفتاح / القيمة هذه تلقائيًا إلى سلسلة استعلام الرابط المولَّد:

```php
Route::get('/user/{id}/profile', function (string $id) {
    // ...
})->name('profile');

$url = route('profile', ['id' => 1, 'photos' => 'yes']);

// http://example.com/user/1/profile?photos=yes
```

> [!NOTE]
> قد ترغب أحيانًا في تحديد قيم افتراضية على مستوى الطلب كله لمعاملات الروابط، مثل اللغة المحلية (locale) الحالية. ولتحقيق ذلك، يمكنك استخدام [التابع URL::defaults](/docs/{{version}}/urls#default-values).

<a name="inspecting-the-current-route"></a>
#### فحص المسار الحالي

إذا أردت معرفة ما إذا كان الطلب الحالي قد وُجّه إلى مسار مسمّى معيّن، فيمكنك استخدام التابع `named` على نسخة Route. فمثلًا، يمكنك التحقق من اسم المسار الحالي من برمجية وسيطة (middleware) للمسار:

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
## مجموعات المسارات

تتيح لك مجموعات المسارات (route groups) مشاركة سمات المسار، مثل البرمجيات الوسيطة، عبر عدد كبير من المسارات دون الحاجة إلى تعريف هذه السمات على كل مسار على حدة.

تحاول المجموعات المتداخلة «دمج» السمات مع مجموعتها الأم بذكاء. تُدمج البرمجيات الوسيطة وشروط `where` بينما تُلحَق الأسماء والبادئات. وتُضاف فواصل مساحات الأسماء (namespaces) والشرطات المائلة في بادئات الـURI تلقائيًا حيثما يلزم.

<a name="route-group-middleware"></a>
### البرمجيات الوسيطة

لإسناد [البرمجيات الوسيطة](/docs/{{version}}/middleware) إلى جميع المسارات داخل مجموعة، يمكنك استخدام التابع `middleware` قبل تعريف المجموعة. وتُنفَّذ البرمجيات الوسيطة بالترتيب الذي وردت به في المصفوفة:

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
### المتحكّمات

إذا كانت مجموعة من المسارات كلها تستخدم [المتحكّم](/docs/{{version}}/controllers) نفسه، فيمكنك استخدام التابع `controller` لتعريف المتحكّم المشترك لجميع المسارات داخل المجموعة. وبعدها، عند تعريف المسارات، تحتاج فقط إلى تحديد تابع المتحكّم الذي تستدعيه:

```php
use App\Http\Controllers\OrderController;

Route::controller(OrderController::class)->group(function () {
    Route::get('/orders/{id}', 'show');
    Route::post('/orders', 'store');
});
```

<a name="route-group-subdomain-routing"></a>
### توجيه النطاقات الفرعية

يمكن أيضًا استخدام مجموعات المسارات لمعالجة توجيه النطاقات الفرعية (subdomains). يمكن إسناد معاملات مسار إلى النطاقات الفرعية تمامًا كما في URI المسارات، مما يتيح لك التقاط جزء من النطاق الفرعي لاستخدامه في مسارك أو متحكّمك. ويمكن تحديد النطاق الفرعي باستدعاء التابع `domain` قبل تعريف المجموعة:

```php
Route::domain('{account}.example.com')->group(function () {
    Route::get('/user/{id}', function (string $account, string $id) {
        // ...
    });
});
```

<a name="route-group-prefixes"></a>
### بادئات المسارات

يمكن استخدام التابع `prefix` لإضافة بادئة URI معيّنة إلى كل مسار في المجموعة. فمثلًا، قد ترغب في إضافة البادئة `admin` إلى جميع URI المسارات داخل المجموعة:

```php
Route::prefix('admin')->group(function () {
    Route::get('/users', function () {
        // Matches The "/admin/users" URL
    });
});
```

<a name="route-group-name-prefixes"></a>
### بادئات أسماء المسارات

يمكن استخدام التابع `name` لإضافة بادئة نصية معيّنة إلى اسم كل مسار في المجموعة. فمثلًا، قد ترغب في إضافة البادئة `admin` إلى أسماء جميع المسارات في المجموعة. تُضاف السلسلة المعطاة إلى اسم المسار تمامًا كما حُدّدت، لذا سنحرص على تضمين المحرف `.` في نهاية البادئة:

```php
Route::name('admin.')->group(function () {
    Route::get('/users', function () {
        // Route assigned name "admin.users"...
    })->name('users');
});
```

<a name="route-model-binding"></a>
## ربط النماذج بالمسارات

عند حقن معرّف نموذج في مسار أو إجراء متحكّم، كثيرًا ما تستعلم من قاعدة البيانات لاسترجاع النموذج المقابل لذلك المعرّف. يوفّر ربط النماذج بالمسارات (route model binding) في Laravel طريقة مريحة لحقن نسخ النماذج مباشرةً في مساراتك تلقائيًا. فمثلًا، بدلًا من حقن معرّف المستخدم، يمكنك حقن نسخة النموذج `User` الكاملة التي تطابق المعرّف المعطى.

<a name="implicit-binding"></a>
### الربط الضمني

يستخرج Laravel تلقائيًا نماذج Eloquent المعرَّفة في المسارات أو إجراءات المتحكّمات التي تطابق أسماء متغيراتها المحدَّدة النوع اسم جزء في المسار. فمثلًا:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    return $user->email;
});
```

بما أن المتغير `$user` محدَّد النوع بأنه نموذج Eloquent المسمى `App\Models\User`، وأن اسم المتغير يطابق جزء الـURI المسمى `{user}`، فسيحقن Laravel تلقائيًا نسخة النموذج التي يطابق معرّفها القيمة المقابلة من URI الطلب. وإذا لم يُعثر على نسخة نموذج مطابقة في قاعدة البيانات، فستُولَّد استجابة HTTP برمز 404 تلقائيًا.

وبالطبع، يمكن أيضًا استخدام الربط الضمني عند استخدام توابع المتحكّمات. ولاحظ مجددًا أن جزء الـURI المسمى `{user}` يطابق المتغير `$user` في المتحكّم الذي يحتوي على تحديد النوع `App\Models\User`:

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
#### النماذج المحذوفة حذفًا ناعمًا

عادةً، لا يسترجع الربط الضمني النماذج التي [حُذفت حذفًا ناعمًا](/docs/{{version}}/eloquent#soft-deleting) (soft deleted). لكن يمكنك توجيه الربط الضمني إلى استرجاع هذه النماذج بإلحاق استدعاء التابع `withTrashed` بتعريف مسارك:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    return $user->email;
})->withTrashed();
```

<a name="customizing-the-default-key-name"></a>
#### تخصيص المفتاح

قد ترغب أحيانًا في استخراج نماذج Eloquent باستخدام عمود غير `id`. ولتحقيق ذلك، يمكنك تحديد العمود في تعريف معامل المسار:

```php
use App\Models\Post;

Route::get('/posts/{post:slug}', function (Post $post) {
    return $post;
});
```

وإذا أردت أن يستخدم ربط النماذج دائمًا عمود قاعدة بيانات غير `id` عند استرجاع صنف نموذج معيّن، فيمكنك تطبيق سمة PHP (attribute) المسماة `RouteKey` على نموذج Eloquent:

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
#### المفاتيح المخصصة وتحديد النطاق

عند الربط الضمني لعدة نماذج Eloquent في تعريف مسار واحد، قد ترغب في تحديد نطاق (scope) النموذج الثاني بحيث يجب أن يكون ابنًا للنموذج السابق. فمثلًا، تأمل تعريف المسار هذا الذي يسترجع تدوينة بحسب الاسم المختصر (slug) لمستخدم معيّن:

```php
use App\Models\Post;
use App\Models\User;

Route::get('/users/{user}/posts/{post:slug}', function (User $user, Post $post) {
    return $post;
});
```

عند استخدام ربط ضمني بمفتاح مخصص في معامل مسار متداخل، سيحدّد Laravel تلقائيًا نطاق الاستعلام لاسترجاع النموذج المتداخل عبر أبيه، مستخدمًا اصطلاحات لتخمين اسم العلاقة في النموذج الأب. وفي هذه الحالة، سيُفترض أن للنموذج `User` علاقة اسمها `posts` (صيغة الجمع لاسم معامل المسار) يمكن استخدامها لاسترجاع النموذج `Post`.

وإذا أردت، يمكنك توجيه Laravel إلى تحديد نطاق ارتباطات النماذج «الفرعية» حتى عندما لا يُوفَّر مفتاح مخصص. ولتحقيق ذلك، يمكنك استدعاء التابع `scopeBindings` عند تعريف مسارك:

```php
use App\Models\Post;
use App\Models\User;

Route::get('/users/{user}/posts/{post}', function (User $user, Post $post) {
    return $post;
})->scopeBindings();
```

أو يمكنك توجيه مجموعة كاملة من تعريفات المسارات إلى استخدام الارتباطات محدّدة النطاق:

```php
Route::scopeBindings()->group(function () {
    Route::get('/users/{user}/posts/{post}', function (User $user, Post $post) {
        return $post;
    });
});
```

وبالمثل، يمكنك توجيه Laravel صراحةً إلى عدم تحديد نطاق الارتباطات باستدعاء التابع `withoutScopedBindings`:

```php
Route::get('/users/{user}/posts/{post:slug}', function (User $user, Post $post) {
    return $post;
})->withoutScopedBindings();
```

<a name="customizing-missing-model-behavior"></a>
#### تخصيص السلوك عند عدم العثور على النموذج

عادةً، تُولَّد استجابة HTTP برمز 404 إذا لم يُعثر على نموذج مربوط ضمنيًا. لكن يمكنك تخصيص هذا السلوك باستدعاء التابع `missing` عند تعريف مسارك. يقبل التابع `missing` دالة مغلقة تُستدعى إذا تعذّر العثور على نموذج مربوط ضمنيًا:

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
### الربط الضمني للتعدادات

أضافت PHP 8.1 دعمًا لـ[التعدادات (Enums)](https://www.php.net/manual/en/language.enumerations.backed.php). ولتكملة هذه الميزة، يتيح لك Laravel تحديد نوع [تعداد مدعوم بسلسلة نصية](https://www.php.net/manual/en/language.enumerations.backed.php) في تعريف مسارك، ولن يستدعي Laravel المسار إلا إذا طابق جزء المسار قيمة تعداد صالحة. وإلا فستُرجَع استجابة HTTP برمز 404 تلقائيًا. فمثلًا، إذا كان لدينا التعداد التالي:

```php
<?php

namespace App\Enums;

enum Category: string
{
    case Fruits = 'fruits';
    case People = 'people';
}
```

يمكنك تعريف مسار لن يُستدعى إلا إذا كان جزء المسار `{category}` هو `fruits` أو `people`. وإلا سيُرجع Laravel استجابة HTTP برمز 404:

```php
use App\Enums\Category;
use Illuminate\Support\Facades\Route;

Route::get('/categories/{category}', function (Category $category) {
    return $category->value;
});
```

<a name="explicit-binding"></a>
### الربط الصريح

لا يُشترط أن تعتمد على استخراج النماذج الضمني القائم على الاصطلاحات في Laravel كي تستخدم ربط النماذج. يمكنك أيضًا تعريف كيفية مطابقة معاملات المسار للنماذج تعريفًا صريحًا. ولتسجيل ربط صريح، استخدم التابع `model` في الموجّه لتحديد الصنف الخاص بمعامل معيّن. وينبغي أن تعرّف الارتباطات الصريحة للنماذج في بداية التابع `boot` في الصنف `AppServiceProvider`:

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

بعد ذلك، عرّف مسارًا يحتوي على المعامل `{user}`:

```php
use App\Models\User;

Route::get('/users/{user}', function (User $user) {
    // ...
});
```

بما أننا ربطنا جميع المعاملات `{user}` بالنموذج `App\Models\User`، ستُحقن نسخة من ذلك الصنف في المسار. فمثلًا، سيحقن طلب إلى `users/1` نسخة `User` من قاعدة البيانات التي معرّفها `1`.

وإذا لم يُعثر على نسخة نموذج مطابقة في قاعدة البيانات، فستُولَّد استجابة HTTP برمز 404 تلقائيًا.

<a name="customizing-the-resolution-logic"></a>
#### تخصيص منطق الاستخراج

إذا أردت تعريف منطق خاص بك لاستخراج النماذج في الربط، فيمكنك استخدام التابع `Route::bind`. ستستلم الدالة المغلقة التي تمرّرها إلى التابع `bind` قيمة جزء الـURI، وينبغي أن تُرجع نسخة الصنف التي يجب حقنها في المسار. ومجددًا، ينبغي أن يتم هذا التخصيص في التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

أو يمكنك تجاوز (override) التابع `resolveRouteBinding` في نموذج Eloquent. سيستلم هذا التابع قيمة جزء الـURI، وينبغي أن يُرجع نسخة الصنف التي يجب حقنها في المسار:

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

وإذا كان المسار يستخدم [تحديد نطاق الربط الضمني](#implicit-model-binding-scoping)، فسيُستخدم التابع `resolveChildRouteBinding` لاستخراج الربط الفرعي للنموذج الأب:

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
## المسارات الاحتياطية

باستخدام التابع `Route::fallback` يمكنك تعريف مسار يُنفَّذ عندما لا يطابق أي مسار آخر الطلب الوارد. عادةً، تؤدي الطلبات غير المعالَجة تلقائيًا إلى تصيير صفحة «404» عبر معالج الاستثناءات في تطبيقك. لكن بما أنك ستعرّف المسار `fallback` عادةً في الملف `routes/web.php`، فستنطبق على المسار جميع البرمجيات الوسيطة في مجموعة `web`. ويمكنك إضافة برمجيات وسيطة أخرى إلى هذا المسار عند الحاجة:

```php
Route::fallback(function () {
    // ...
});
```

<a name="rate-limiting"></a>
## تحديد المعدل

<a name="defining-rate-limiters"></a>
### تعريف محدّدات المعدل

يتضمن Laravel خدمات قوية وقابلة للتخصيص لتحديد المعدل (rate limiting) يمكنك استخدامها لتقييد حجم الزيارات إلى مسار معيّن أو مجموعة مسارات. وللبدء، ينبغي أن تعرّف إعدادات محدّدات المعدل التي تلبّي احتياجات تطبيقك.

يمكن تعريف محدّدات المعدل داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

تُعرَّف محدّدات المعدل باستخدام التابع `for` من الواجهة الساكنة (facade) `RateLimiter`. يقبل التابع `for` اسم محدّد المعدل ودالة مغلقة تُرجع إعدادات الحد التي ينبغي أن تنطبق على المسارات المسندة إلى محدّد المعدل. وإعدادات الحد هي نسخ من الصنف `Illuminate\Cache\RateLimiting\Limit`. يحتوي هذا الصنف على توابع «بناء» مفيدة لتعريف حدّك بسرعة. ويمكن أن يكون اسم محدّد المعدل أي سلسلة نصية تريدها:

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

وإذا تجاوز الطلب الوارد حد المعدل المحدد، فسيُرجع Laravel تلقائيًا استجابة برمز حالة HTTP 429. وإذا أردت تعريف استجابتك الخاصة التي يجب إرجاعها عند تجاوز حد المعدل، فيمكنك استخدام التابع `response`:

```php
RateLimiter::for('global', function (Request $request) {
    return Limit::perMinute(1000)->response(function (Request $request, array $headers) {
        return response('Custom response...', 429, $headers);
    });
});
```

وبما أن دوال رد النداء الخاصة بمحدّدات المعدل تستلم نسخة طلب HTTP الوارد، فيمكنك بناء حد المعدل المناسب ديناميكيًا بحسب الطلب الوارد أو المستخدم المصادَق عليه:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()?->vipCustomer()
        ? Limit::none()
        : Limit::perHour(10);
});
```

<a name="segmenting-rate-limits"></a>
#### تقسيم حدود المعدل

قد ترغب أحيانًا في تقسيم حدود المعدل بحسب قيمة تختارها. فمثلًا، قد ترغب في السماح للمستخدمين بالوصول إلى مسار معيّن 100 مرة في الدقيقة لكل عنوان IP. ولتحقيق ذلك، يمكنك استخدام التابع `by` عند بناء حد المعدل:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()->vipCustomer()
        ? Limit::none()
        : Limit::perMinute(100)->by($request->ip());
});
```

ولتوضيح هذه الميزة بمثال آخر، يمكننا تحديد الوصول إلى المسار بـ 100 مرة في الدقيقة لكل معرّف مستخدم مصادَق عليه، أو 10 مرات في الدقيقة لكل عنوان IP للزوار:

```php
RateLimiter::for('uploads', function (Request $request) {
    return $request->user()
        ? Limit::perMinute(100)->by($request->user()->id)
        : Limit::perMinute(10)->by($request->ip());
});
```

<a name="multiple-rate-limits"></a>
#### حدود معدل متعددة

عند الحاجة، يمكنك إرجاع مصفوفة من حدود المعدل في إعدادات محدّد معدل معيّن. وسيُقيَّم كل حد معدل على المسار بحسب ترتيبه في المصفوفة:

```php
RateLimiter::for('login', function (Request $request) {
    return [
        Limit::perMinute(500),
        Limit::perMinute(3)->by($request->input('email')),
    ];
});
```

وإذا كنت تسند عدة حدود معدل مقسّمة بقيم `by` متطابقة، فينبغي أن تضمن أن تكون كل قيمة `by` فريدة. وأسهل طريقة لتحقيق ذلك هي إضافة بادئة إلى القيم المعطاة للتابع `by`:

```php
RateLimiter::for('uploads', function (Request $request) {
    return [
        Limit::perMinute(10)->by('minute:'.$request->user()->id),
        Limit::perDay(1000)->by('day:'.$request->user()->id),
    ];
});
```

<a name="response-base-rate-limiting"></a>
#### تحديد المعدل بحسب الاستجابة

بالإضافة إلى تحديد معدل الطلبات الواردة، يتيح لك Laravel تحديد المعدل بحسب الاستجابة باستخدام التابع `after`. يفيد هذا عندما تريد احتساب استجابات معينة فقط ضمن حد المعدل، مثل أخطاء التحقق من الصحة أو استجابات 404 أو رموز حالة HTTP محددة أخرى.

يقبل التابع `after` دالة مغلقة تستلم الاستجابة، وينبغي أن تُرجع `true` إذا كان يجب احتساب الاستجابة ضمن حد المعدل، أو `false` إذا كان يجب تجاهلها. ويفيد هذا خصوصًا في منع هجمات التعداد (enumeration) بتحديد استجابات 404 المتتالية، أو في السماح للمستخدمين بإعادة محاولة الطلبات التي تفشل في التحقق من الصحة دون استنفاد حد المعدل في نقطة نهاية يجب ألا تقيّد إلا العمليات الناجحة:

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
### ربط محدّدات المعدل بالمسارات

يمكن ربط محدّدات المعدل بالمسارات أو مجموعات المسارات باستخدام [البرمجية الوسيطة](/docs/{{version}}/middleware) `throttle`. تقبل البرمجية الوسيطة throttle اسم محدّد المعدل الذي تريد إسناده إلى المسار:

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
#### التقييد باستخدام Redis

افتراضيًا، تُربط البرمجية الوسيطة `throttle` بالصنف `Illuminate\Routing\Middleware\ThrottleRequests`. لكن إذا كنت تستخدم Redis مشغّلًا لذاكرة التخزين المؤقت في تطبيقك، فقد ترغب في توجيه Laravel إلى استخدام Redis لإدارة تحديد المعدل. ولتحقيق ذلك، ينبغي أن تستخدم التابع `throttleWithRedis` في الملف `bootstrap/app.php` في تطبيقك. يربط هذا التابع البرمجية الوسيطة `throttle` بصنف البرمجية الوسيطة `Illuminate\Routing\Middleware\ThrottleRequestsWithRedis`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->throttleWithRedis();
    // ...
})
```

<a name="form-method-spoofing"></a>
## انتحال فعل HTTP في النماذج

لا تدعم نماذج HTML الإجراءات `PUT` أو `PATCH` أو `DELETE`. لذا عند تعريف مسارات `PUT` أو `PATCH` أو `DELETE` تُستدعى من نموذج HTML، ستحتاج إلى إضافة حقل مخفي `_method` إلى النموذج. وستُستخدم القيمة المرسلة مع الحقل `_method` بوصفها فعل HTTP للطلب:

```blade
<form action="/example" method="POST">
    <input type="hidden" name="_method" value="PUT">
    <input type="hidden" name="_token" value="{{ csrf_token() }}">
</form>
```

وللتيسير، يمكنك استخدام [توجيه Blade](/docs/{{version}}/blade) (directive) المسمى `@method` لتوليد حقل المدخلات `_method`:

```blade
<form action="/example" method="POST">
    @method('PUT')
    @csrf
</form>
```

<a name="accessing-the-current-route"></a>
## الوصول إلى المسار الحالي

يمكنك استخدام التوابع `current` و`currentRouteName` و`currentRouteAction` في الواجهة الساكنة `Route` للوصول إلى معلومات عن المسار الذي يعالج الطلب الوارد:

```php
use Illuminate\Support\Facades\Route;

$route = Route::current(); // Illuminate\Routing\Route
$name = Route::currentRouteName(); // string
$action = Route::currentRouteAction(); // string
```

ويمكنك الرجوع إلى توثيق API الخاص بكلٍّ من [الصنف الذي تستند إليه الواجهة الساكنة Route](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Router.html) و[نسخة Route](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Route.html) لمراجعة جميع التوابع المتاحة في صنفي الموجّه والمسار.

<a name="cors"></a>
## مشاركة الموارد عبر الأصول المختلفة (CORS)

يستطيع Laravel الاستجابة تلقائيًا لطلبات CORS من نوع `OPTIONS` في HTTP بالقيم التي تضبطها. وتُعالَج طلبات `OPTIONS` تلقائيًا بواسطة [البرمجية الوسيطة](/docs/{{version}}/middleware) `HandleCors` المضمّنة تلقائيًا في مكدّس البرمجيات الوسيطة العام في تطبيقك.

قد تحتاج أحيانًا إلى تخصيص قيم إعدادات CORS لتطبيقك. يمكنك ذلك بنشر ملف إعدادات `cors` باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish cors
```

سيضع هذا الأمر ملف إعدادات `cors.php` في المجلد `config` في تطبيقك.

> [!NOTE]
> لمزيد من المعلومات عن CORS وترويسات CORS، راجع [توثيق MDN للويب عن CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#The_HTTP_response_headers).

<a name="route-caching"></a>
## التخزين المؤقت للمسارات

عند نشر تطبيقك في بيئة الإنتاج، ينبغي أن تستفيد من التخزين المؤقت للمسارات في Laravel. فاستخدام التخزين المؤقت للمسارات يقلّل كثيرًا من الوقت اللازم لتسجيل جميع مسارات تطبيقك. ولتوليد ذاكرة تخزين مؤقت للمسارات، نفّذ أمر Artisan `route:cache`:

```shell
php artisan route:cache
```

بعد تشغيل هذا الأمر، سيُحمَّل ملف المسارات المخزّن مؤقتًا في كل طلب. تذكّر أنك إذا أضفت أي مسارات جديدة فستحتاج إلى توليد ذاكرة تخزين مؤقت جديدة للمسارات. ولهذا السبب، ينبغي ألا تشغّل الأمر `route:cache` إلا أثناء نشر مشروعك.

ويمكنك استخدام الأمر `route:clear` لمسح ذاكرة التخزين المؤقت للمسارات:

```shell
php artisan route:clear
```
