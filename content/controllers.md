# الـ controllers

- [مقدمة](#introduction)
- [كتابة الـ controllers](#writing-controllers)
    - [الـ controllers الأساسية](#basic-controllers)
    - [الـ controllers ذات الـ action الواحد](#single-action-controllers)
- [الـ middleware الخاصة بالـ controller](#controller-middleware)
    - [سمات PHP للـ middleware](#middleware-attributes)
    - [سمات PHP للتفويض](#authorization-attributes)
- [الـ resource controllers](#resource-controllers)
    - [الـ resource routes الجزئية](#restful-partial-resource-routes)
    - [الـ resources المتداخلة](#restful-nested-resources)
    - [تسمية الـ resource routes](#restful-naming-resource-routes)
    - [تسمية الـ route parameters للـ resources](#restful-naming-resource-route-parameters)
    - [عمل scope للـ resource routes](#restful-scoping-resource-routes)
    - [ترجمة معرّفات URI للـ resources](#restful-localizing-resource-uris)
    - [استكمال الـ resource controllers](#restful-supplementing-resource-controllers)
    - [الـ singleton resource controllers](#singleton-resource-controllers)
    - [الـ middleware والـ resource controllers](#middleware-and-resource-controllers)
- [الـ dependency injection والـ controllers](#dependency-injection-and-controllers)

<a name="introduction"></a>
## مقدمة

بدلًا من تعريف كل منطق معالجة الطلبات (request) على شكل closures في ملفات الـ routes، قد ترغب في تنظيم هذا السلوك باستخدام أصناف (class) «controller». يمكن للـ controllers تجميع منطق معالجة الطلبات المترابط في صنف واحد. فعلى سبيل المثال، قد يعالج الصنف `UserController` جميع الطلبات الواردة المتعلقة بالمستخدمين، بما في ذلك عرض المستخدمين وإنشاؤهم وتحديثهم وحذفهم. وافتراضيًا، تُخزَّن الـ controllers في المجلد `app/Http/Controllers`.

<a name="writing-controllers"></a>
## كتابة الـ controllers

<a name="basic-controllers"></a>
### الـ controllers الأساسية

لإنشاء controller جديد بسرعة، يمكنك تشغيل أمر Artisan `make:controller`. وافتراضيًا، تُخزَّن جميع الـ controllers في المجلد `app/Http/Controllers`:

```shell
php artisan make:controller UserController
```

لنلقِ نظرة على مثال لـ controller أساسي. يمكن أن يحتوي الـ controller على أي عدد من دوال الصنف (method) العامة (public) التي تستجيب لطلبات (request) HTTP الواردة:

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show the profile for a given user.
     */
    public function show(string $id): View
    {
        return view('user.profile', [
            'user' => User::findOrFail($id)
        ]);
    }
}
```

بعد كتابة صنف (class) الـ controller ودالة الصنف فيه، يمكنك تعريف route يشير إلى دالة الصنف في الـ controller على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::get('/user/{id}', [UserController::class, 'show']);
```

عندما يطابق الطلب الوارد معرّف URI المحدد للـ route، تُستدعى الدالة `show` في الصنف `App\Http\Controllers\UserController`، وتُمرَّر الـ route parameters إلى الدالة.

> [!NOTE]
> ليس **مطلوبًا** أن توسّع الـ controllers صنفًا أساسيًا. ومع ذلك، قد يكون من المناسب أحيانًا توسيع صنف controller أساسي يحتوي على دوال الصنف التي ينبغي مشاركتها بين جميع الـ controllers.

<a name="single-action-controllers"></a>
### الـ controllers ذات الـ action الواحد

إذا كان الـ action في الـ controller معقدًا بوجه خاص، فقد تجد من المناسب تخصيص صنف (class) كامل للـ controller لهذا الـ action الواحد. ولتحقيق ذلك، يمكنك تعريف دالة `__invoke` واحدة داخل الـ controller:

```php
<?php

namespace App\Http\Controllers;

class ProvisionServer extends Controller
{
    /**
     * Provision a new web server.
     */
    public function __invoke()
    {
        // ...
    }
}
```

عند تسجيل الـ routes للـ controllers ذات الـ action الواحد، لا تحتاج إلى تحديد دالة الصنف (method) للـ controller. بدلًا من ذلك، يمكنك ببساطة تمرير اسم الـ controller إلى الـ router:

```php
use App\Http\Controllers\ProvisionServer;

Route::post('/server', ProvisionServer::class);
```

يمكنك إنشاء controller قابل للاستدعاء (invokable) باستخدام الخيار `--invokable` في أمر Artisan `make:controller`:

```shell
php artisan make:controller ProvisionServer --invokable
```

> [!NOTE]
> يمكن تخصيص الـ stubs الخاصة بالـ controllers عبر [نشر الـ stubs](/docs/{{version}}/artisan#stub-customization).

<a name="controller-middleware"></a>
## الـ middleware الخاصة بالـ controller

يمكن إسناد [الـ middleware](/docs/{{version}}/middleware) إلى الـ routes الخاصة بالـ controller في ملفات الـ routes:

```php
Route::get('/profile', [UserController::class, 'show'])->middleware('auth');
```

أو قد تجد من المناسب تحديد الـ middleware داخل صنف (class) الـ controller نفسه. ولفعل ذلك، ينبغي أن ينفّذ (implement) الـ controller الواجهة (interface) `HasMiddleware`، التي تشترط أن يحتوي الـ controller على دالة ثابتة (static) اسمها `middleware`. ومن هذه الدالة، يمكنك إرجاع مصفوفة (array) بالـ middleware التي ينبغي تطبيقها على الـ actions في الـ controller:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class UserController implements HasMiddleware
{
    /**
     * Get the middleware that should be assigned to the controller.
     */
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('log', only: ['index']),
            new Middleware('subscribed', except: ['store']),
        ];
    }

    // ...
}
```

يمكنك أيضًا تعريف الـ middleware الخاصة بالـ controller على شكل closures، وهي طريقة مناسبة لتعريف middleware مضمّن دون كتابة صنف middleware كامل:

```php
use Closure;
use Illuminate\Http\Request;

/**
 * Get the middleware that should be assigned to the controller.
 */
public static function middleware(): array
{
    return [
        function (Request $request, Closure $next) {
            return $next($request);
        },
    ];
}
```

<a name="middleware-attributes"></a>
### سمات PHP للـ middleware

يمكنك أيضًا إسناد الـ middleware إلى الـ controllers باستخدام سمات PHP (attribute):

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Routing\Attributes\Controllers\Middleware;

#[Middleware('auth')]
#[Middleware('log', only: ['index'])]
#[Middleware('subscribed', except: ['store'])]
class UserController
{
    // ...
}
```

يمكنك كذلك وضع سمات PHP الخاصة بالـ middleware على دوال الصنف (method) الفردية في الـ controller. وتُدمج الـ middleware المسندة إلى دوال الصنف مع تلك المسندة على مستوى الصنف (class):

```php
<?php

namespace App\Http\Controllers;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Attributes\Controllers\Middleware;

#[Middleware('auth')]
class UserController
{
    #[Middleware('log')]
    #[Middleware('subscribed')]
    public function index()
    {
        // ...
    }

    #[Middleware(static function (Request $request, Closure $next) {
        // ...

        return $next($request);
    })]
    public function store()
    {
        // ...
    }
}
```

لاستثناء middleware من controller أو من دوال الصنف الفردية فيه، استخدم سمة PHP `WithoutMiddleware`. ويمكنك استخدام الوسيطين (argument) `only` و`except` لحصر سمة PHP معرّفة على مستوى الصنف في دوال صنف معيّنة من الـ controller:

```php
<?php

namespace App\Http\Controllers;

use App\Http\Middleware\EnsureTokenIsValid;
use Illuminate\Routing\Attributes\Controllers\WithoutMiddleware;

#[WithoutMiddleware('subscribed', except: ['index'])]
class UserController
{
    #[WithoutMiddleware(EnsureTokenIsValid::class)]
    public function index()
    {
        // ...
    }

    public function show()
    {
        // ...
    }
}
```

ترث الـ controllers الابنة (child) سمات PHP `WithoutMiddleware` المعرّفة على مستوى الصنف. ولا تستطيع هذه السمة إلا إزالة الـ middleware الخاصة بالـ routes، ولا تنطبق على [الـ middleware العام](/docs/{{version}}/middleware#global-middleware).

<a name="authorization-attributes"></a>
### سمات PHP للتفويض

إذا كنت تتولى التفويض (authorization) للـ actions في الـ controller عبر الـ policies، فيمكنك استخدام سمة PHP `Authorize` اختصارًا مناسبًا للـ middleware `can`:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Post;
use Illuminate\Routing\Attributes\Controllers\Authorize;

class CommentController
{
    #[Authorize('create', [Comment::class, 'post'])]
    public function store(Post $post)
    {
        // ...
    }

    #[Authorize('delete', 'comment')]
    public function destroy(Comment $comment)
    {
        // ...
    }
}
```

الوسيط (argument) الأول هو الـ ability الذي تريد التحقق من تفويضه. أما الوسيط الثاني فهو صنف (class) الـ model أو الـ route parameter أو المعاملات (parameter) التي ينبغي تمريرها إلى الـ policy.

<a name="resource-controllers"></a>
## الـ resource controllers

إذا نظرت إلى كل model في Eloquent في تطبيقك على أنه «resource»، فمن المعتاد تنفيذ المجموعات نفسها من الإجراءات على كل resource في تطبيقك. فعلى سبيل المثال، تخيّل أن تطبيقك يحتوي على الـ models `Photo` و`Movie`. من المرجح أن يتمكن المستخدمون من إنشاء هذه الـ resources وقراءتها وتحديثها وحذفها.

ولشيوع هذه الحالة، يسند الـ resource routing في Laravel الـ routes المعتادة للإنشاء والقراءة والتحديث والحذف («CRUD») إلى controller بسطر واحد من الشيفرة. وللبدء، يمكننا استخدام الخيار `--resource` في أمر Artisan `make:controller` لنُنشئ بسرعة controller يعالج هذه الـ actions:

```shell
php artisan make:controller PhotoController --resource
```

سينشئ هذا الأمر controller في `app/Http/Controllers/PhotoController.php`. وسيحتوي الـ controller على دالة صنف (method) لكل عملية من عمليات الـ resource المتاحة. بعد ذلك، يمكنك تسجيل resource route يشير إلى الـ controller:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class);
```

ينشئ هذا التصريح الواحد للـ route عدة routes تعالج مجموعة متنوعة من الـ actions على الـ resource. وسيحتوي الـ controller المُنشأ أصلًا على stubs لدوال الصنف الخاصة بكل من هذه الـ actions. تذكّر أنه يمكنك دائمًا الحصول على نظرة سريعة على الـ routes في تطبيقك بتشغيل أمر Artisan `route:list`.

بل يمكنك تسجيل عدة resource controllers دفعة واحدة بتمرير مصفوفة (array) إلى الدالة `resources`:

```php
Route::resources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

تسجّل الدالة `softDeletableResources` عدة resource controllers تستخدم جميعها الدالة `withTrashed`:

```php
Route::softDeletableResources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

<a name="actions-handled-by-resource-controllers"></a>
#### الـ actions التي تعالجها الـ resource controllers

<div class="overflow-auto">

| طريقة HTTP (HTTP method) | URI                    | الـ Action | اسم الـ route  |
| --------- | ---------------------- | ------- | -------------- |
| GET       | `/photos`              | index   | photos.index   |
| GET       | `/photos/create`       | create  | photos.create  |
| POST      | `/photos`              | store   | photos.store   |
| GET       | `/photos/{photo}`      | show    | photos.show    |
| GET       | `/photos/{photo}/edit` | edit    | photos.edit    |
| PUT/PATCH | `/photos/{photo}`      | update  | photos.update  |
| DELETE    | `/photos/{photo}`      | destroy | photos.destroy |

</div>

<a name="customizing-missing-model-behavior"></a>
#### تخصيص السلوك عند عدم العثور على الـ model

عادةً، تُنشأ استجابة (response) HTTP بالرمز 404 إذا لم يُعثر على الـ model الخاص بالـ resource المرتبط ضمنيًا. ومع ذلك، يمكنك تخصيص هذا السلوك باستدعاء الدالة `missing` عند تعريف resource route. تقبل الدالة `missing` closure تُستدعى إذا تعذّر العثور على model مرتبط ضمنيًا في أي من الـ routes الخاصة بالـ resource:

```php
use App\Http\Controllers\PhotoController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;

Route::resource('photos', PhotoController::class)
    ->missing(function (Request $request) {
        return Redirect::route('photos.index');
    });
```

<a name="soft-deleted-models"></a>
#### الـ models المحذوفة بأسلوب soft delete

عادةً، لا يجلب الـ implicit model binding الـ models التي [حُذفت بأسلوب soft delete](/docs/{{version}}/eloquent#soft-deleting)، بل يُرجع استجابة (response) HTTP بالرمز 404. ومع ذلك، يمكنك توجيه إطار العمل (framework) إلى السماح بالـ models المحذوفة بأسلوب soft delete باستدعاء الدالة `withTrashed` عند تعريف resource route:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class)->withTrashed();
```

استدعاء `withTrashed` دون وسائط (argument) يسمح بالـ models المحذوفة بأسلوب soft delete في الـ resource routes `show` و`edit` و`update`. ويمكنك تحديد مجموعة جزئية من هذه الـ routes بتمرير مصفوفة (array) إلى الدالة `withTrashed`:

```php
Route::resource('photos', PhotoController::class)->withTrashed(['show']);
```

<a name="specifying-the-resource-model"></a>
#### تحديد الـ model الخاص بالـ resource

إذا كنت تستخدم [الـ route model binding](/docs/{{version}}/routing#route-model-binding) وتريد أن تحدّد دوال الصنف (method) في الـ resource controller نوع (type-hint) نسخة (instance) الـ model، فيمكنك استخدام الخيار `--model` عند إنشاء الـ controller:

```shell
php artisan make:controller PhotoController --model=Photo --resource
```

<a name="generating-form-requests"></a>
#### إنشاء الـ form requests

يمكنك تمرير الخيار `--requests` عند إنشاء resource controller لتوجيه Artisan إلى إنشاء [أصناف (class) الـ form requests](/docs/{{version}}/validation#form-request-validation) لدالتي الصنف الخاصتين بالتخزين والتحديث في الـ controller:

```shell
php artisan make:controller PhotoController --model=Photo --resource --requests
```

<a name="restful-partial-resource-routes"></a>
### الـ resource routes الجزئية

عند التصريح بـ resource route، يمكنك تحديد مجموعة جزئية من الـ actions التي ينبغي أن يعالجها الـ controller بدلًا من المجموعة الكاملة من الـ actions الافتراضية:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class)->only([
    'index', 'show'
]);

Route::resource('photos', PhotoController::class)->except([
    'create', 'store', 'update', 'destroy'
]);
```

<a name="api-resource-routes"></a>
#### الـ API resource routes

عند التصريح بـ resource routes ستستهلكها الـ APIs، ستحتاج عادةً إلى استبعاد الـ routes التي تعرض الـ templates الخاصة بـ HTML مثل `create` و`edit`. وللتسهيل، يمكنك استخدام الدالة `apiResource` لاستبعاد اثنين من الـ routes تلقائيًا:

```php
use App\Http\Controllers\PhotoController;

Route::apiResource('photos', PhotoController::class);
```

يمكنك تسجيل عدة API resource controllers دفعة واحدة بتمرير مصفوفة (array) إلى الدالة `apiResources`:

```php
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\PostController;

Route::apiResources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

لإنشاء API resource controller بسرعة لا يتضمن الدالتين `create` و`edit`، استخدم الخيار `--api` عند تنفيذ الأمر `make:controller`:

```shell
php artisan make:controller PhotoController --api
```

<a name="restful-nested-resources"></a>
### الـ resources المتداخلة

قد تحتاج أحيانًا إلى تعريف routes لـ resource متداخل (nested). فعلى سبيل المثال، قد يكون لـ photo resource عدة تعليقات يمكن إلحاقها بالصورة. ولجعل الـ resource controllers متداخلة، يمكنك استخدام صيغة «النقاط» (dot notation) في تصريح الـ route:

```php
use App\Http\Controllers\PhotoCommentController;

Route::resource('photos.comments', PhotoCommentController::class);
```

سيسجّل هذا الـ route resource متداخلًا يمكن الوصول إليه بمعرّفات URI مثل التالي:

```text
/photos/{photo}/comments/{comment}
```

<a name="scoping-nested-resources"></a>
#### عمل scope للـ resources المتداخلة

يمكن لميزة [الـ implicit model binding](/docs/{{version}}/routing#implicit-model-binding-scoping) في Laravel أن تعمل scope للـ bindings المتداخلة (nested) تلقائيًا، بحيث يُتأكَّد من أن الـ model الابن (child) المُستخرج ينتمي إلى الـ model الأب (parent). وباستخدام الدالة `scoped` عند تعريف الـ resource المتداخل، يمكنك تفعيل عمل scope تلقائي، وأن تحدّد لـ Laravel الحقل الذي ينبغي جلب الـ resource الابن بناءً عليه. لمزيد من المعلومات حول كيفية تحقيق ذلك، راجع التوثيق الخاص بـ[عمل scope للـ resource routes](#restful-scoping-resource-routes).

<a name="shallow-nesting"></a>
#### التداخل الضحل

غالبًا لا يكون من الضروري تمامًا وجود معرّفَي الأب (parent) والابن (child) معًا في معرّف URI، لأن معرّف الابن هو أصلًا معرّف فريد. وعند استخدام معرّفات فريدة مثل المفاتيح الأساسية (primary key) ذاتية الزيادة للدلالة على الـ models في أجزاء معرّف URI، يمكنك اختيار «التداخل الضحل» (shallow nesting):

```php
use App\Http\Controllers\CommentController;

Route::resource('photos.comments', CommentController::class)->shallow();
```

سينتج عن تعريف الـ route هذا الـ routes التالية:

<div class="overflow-auto">

| طريقة HTTP (HTTP method) | URI                               | الـ Action | اسم الـ route          |
| --------- | --------------------------------- | ------- | ---------------------- |
| GET       | `/photos/{photo}/comments`        | index   | photos.comments.index  |
| GET       | `/photos/{photo}/comments/create` | create  | photos.comments.create |
| POST      | `/photos/{photo}/comments`        | store   | photos.comments.store  |
| GET       | `/comments/{comment}`             | show    | comments.show          |
| GET       | `/comments/{comment}/edit`        | edit    | comments.edit          |
| PUT/PATCH | `/comments/{comment}`             | update  | comments.update        |
| DELETE    | `/comments/{comment}`             | destroy | comments.destroy       |

</div>

<a name="restful-naming-resource-routes"></a>
### تسمية الـ resource routes

افتراضيًا، يكون لكل action في الـ resource controller اسم route. ومع ذلك، يمكنك تجاوز (override) هذه الأسماء بتمرير مصفوفة (array) `names` تحتوي على أسماء الـ routes التي تريدها:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class)->names([
    'create' => 'photos.build'
]);
```

<a name="restful-naming-resource-route-parameters"></a>
### تسمية الـ route parameters للـ resources

افتراضيًا، ينشئ `Route::resource` الـ route parameters للـ resource routes بناءً على صيغة «المفرد» من اسم الـ resource. ويمكنك تجاوز (override) ذلك بسهولة لكل resource على حدة باستخدام الدالة `parameters`. ينبغي أن تكون المصفوفة (array) الممرَّرة إلى الدالة `parameters` مصفوفة ترابطية (associative array) تربط أسماء الـ resources بأسماء الـ route parameters:

```php
use App\Http\Controllers\AdminUserController;

Route::resource('users', AdminUserController::class)->parameters([
    'users' => 'admin_user'
]);
```

ينشئ المثال أعلاه معرّف URI التالي للـ route `show` الخاص بالـ resource:

```text
/users/{admin_user}
```

<a name="restful-scoping-resource-routes"></a>
### عمل scope للـ resource routes

يمكن لميزة [الـ scoped implicit model binding](/docs/{{version}}/routing#implicit-model-binding-scoping) في Laravel أن تعمل scope للـ bindings المتداخلة (nested) تلقائيًا، بحيث يُتأكَّد من أن الـ model الابن (child) المُستخرج ينتمي إلى الـ model الأب (parent). وباستخدام الدالة `scoped` عند تعريف الـ resource المتداخل، يمكنك تفعيل عمل scope تلقائي، وأن تحدّد لـ Laravel الحقل الذي ينبغي جلب الـ resource الابن بناءً عليه:

```php
use App\Http\Controllers\PhotoCommentController;

Route::resource('photos.comments', PhotoCommentController::class)->scoped([
    'comment' => 'slug',
]);
```

سيسجّل هذا الـ route scoped nested resource يمكن الوصول إليه بمعرّفات URI مثل التالي:

```text
/photos/{photo}/comments/{comment:slug}
```

عند استخدام implicit binding بمفتاح مخصص كـ route parameter متداخل، يعمل Laravel scope للـ query تلقائيًا لجلب الـ model المتداخل عبر الأب، مستعينًا بالأعراف لتخمين اسم العلاقة (relationship) في الـ model الأب. وفي هذه الحالة، سيُفترض أن للـ model `Photo` علاقة اسمها `comments` (جمع اسم الـ route parameter) يمكن استخدامها لجلب الـ model `Comment`.

<a name="restful-localizing-resource-uris"></a>
### ترجمة معرّفات URI للـ resources

افتراضيًا، ينشئ `Route::resource` معرّفات URI للـ resources باستخدام أفعال إنجليزية وقواعد الجمع الإنجليزية. وإذا احتجت إلى ترجمة فعلَي الـ actions `create` و`edit`، فيمكنك استخدام الدالة `Route::resourceVerbs`. ويمكن فعل ذلك في بداية الدالة `boot` داخل `App\Providers\AppServiceProvider` في تطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Route::resourceVerbs([
        'create' => 'crear',
        'edit' => 'editar',
    ]);
}
```

يدعم محوّل صيغ الجمع (pluralizer) في Laravel [عدة لغات يمكنك ضبطها بحسب احتياجاتك](/docs/{{version}}/localization#pluralization-language). وبعد تخصيص الأفعال ولغة الجمع، فإن تسجيل resource route مثل `Route::resource('publicacion', PublicacionController::class)` سينتج معرّفات URI التالية:

```text
/publicacion/crear

/publicacion/{publicacion}/editar
```

<a name="restful-supplementing-resource-controllers"></a>
### استكمال الـ resource controllers

إذا احتجت إلى إضافة routes أخرى إلى resource controller، زيادةً على المجموعة الافتراضية من الـ resource routes، فعليك تعريف هذه الـ routes قبل استدعاء الدالة `Route::resource`؛ وإلا فقد تأخذ الـ routes التي تعرّفها الدالة `resource` الأولوية على الـ routes الإضافية دون قصد:

```php
use App\Http\Controllers\PhotoController;

Route::get('/photos/popular', [PhotoController::class, 'popular']);
Route::resource('photos', PhotoController::class);
```

> [!NOTE]
> تذكّر أن تُبقي الـ controllers مركّزة. فإذا وجدت نفسك تحتاج باستمرار إلى دوال الصنف (method) خارج المجموعة المعتادة من الـ resource actions، ففكّر في تقسيم الـ controller إلى اثنين من الـ controllers الأصغر.

<a name="singleton-resource-controllers"></a>
### الـ singleton resource controllers

أحيانًا يحتوي تطبيقك على resources لا يمكن أن يكون لها إلا نسخة (instance) واحدة. فعلى سبيل المثال، يمكن تعديل «الملف الشخصي» للمستخدم أو تحديثه، لكن لا يمكن أن يكون للمستخدم أكثر من «ملف شخصي» واحد. وبالمثل، قد تكون للصورة «صورة مصغّرة» واحدة. تسمى هذه الـ resources «singleton resources»، أي أنه لا يمكن وجود إلا نسخة واحدة من الـ resource. وفي هذه الحالات، يمكنك تسجيل resource controller من نوع «singleton»:

```php
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::singleton('profile', ProfileController::class);
```

سيسجّل تعريف الـ singleton resource أعلاه الـ routes التالية. وكما ترى، لا تُسجَّل routes «الإنشاء» للـ singleton resources، ولا تقبل الـ routes المسجّلة معرّفًا لأنه لا يمكن وجود إلا نسخة واحدة من الـ resource:

<div class="overflow-auto">

| طريقة HTTP (HTTP method) | URI             | الـ Action | اسم الـ route  |
| --------- | --------------- | ------ | -------------- |
| GET       | `/profile`      | show   | profile.show   |
| GET       | `/profile/edit` | edit   | profile.edit   |
| PUT/PATCH | `/profile`      | update | profile.update |

</div>

يمكن أيضًا جعل الـ singleton resources متداخلة داخل resource قياسي:

```php
Route::singleton('photos.thumbnail', ThumbnailController::class);
```

في هذا المثال، سيتلقى الـ resource `photos` جميع [الـ standard resource routes](#actions-handled-by-resource-controllers)؛ أما الـ resource `thumbnail` فسيكون singleton resource بالـ routes التالية:

<div class="overflow-auto">

| طريقة HTTP | URI                              | الـ Action | اسم الـ route           |
| --------- | -------------------------------- | ------ | ----------------------- |
| GET       | `/photos/{photo}/thumbnail`      | show   | photos.thumbnail.show   |
| GET       | `/photos/{photo}/thumbnail/edit` | edit   | photos.thumbnail.edit   |
| PUT/PATCH | `/photos/{photo}/thumbnail`      | update | photos.thumbnail.update |

</div>

<a name="creatable-singleton-resources"></a>
#### الـ singleton resources القابلة للإنشاء

أحيانًا قد ترغب في تعريف routes للإنشاء والتخزين لـ singleton resource. ولتحقيق ذلك، يمكنك استدعاء الدالة `creatable` عند تسجيل الـ route الخاص بالـ singleton resource:

```php
Route::singleton('photos.thumbnail', ThumbnailController::class)->creatable();
```

في هذا المثال، ستُسجَّل الـ routes التالية. وكما ترى، سيُسجَّل أيضًا route `DELETE` للـ singleton resources القابلة للإنشاء:

<div class="overflow-auto">

| طريقة HTTP (HTTP method) | URI                                | الـ Action | اسم الـ route            |
| --------- | ---------------------------------- | ------- | ------------------------ |
| GET       | `/photos/{photo}/thumbnail/create` | create  | photos.thumbnail.create  |
| POST      | `/photos/{photo}/thumbnail`        | store   | photos.thumbnail.store   |
| GET       | `/photos/{photo}/thumbnail`        | show    | photos.thumbnail.show    |
| GET       | `/photos/{photo}/thumbnail/edit`   | edit    | photos.thumbnail.edit    |
| PUT/PATCH | `/photos/{photo}/thumbnail`        | update  | photos.thumbnail.update  |
| DELETE    | `/photos/{photo}/thumbnail`        | destroy | photos.thumbnail.destroy |

</div>

إذا أردت أن يسجّل Laravel route `DELETE` لـ singleton resource دون تسجيل routes الإنشاء أو التخزين، فيمكنك استخدام الدالة `destroyable`:

```php
Route::singleton(...)->destroyable();
```

<a name="api-singleton-resources"></a>
#### الـ API singleton resources

يمكن استخدام الدالة `apiSingleton` لتسجيل singleton resource سيُتعامل معه عبر API، ما يجعل الـ routes `create` و`edit` غير ضرورية:

```php
Route::apiSingleton('profile', ProfileController::class);
```

وبالطبع، يمكن أيضًا أن تكون الـ API singleton resources قابلة للإنشاء (`creatable`)، فيسجّل ذلك الـ routes `store` و`destroy` للـ resource:

```php
Route::apiSingleton('photos.thumbnail', ProfileController::class)->creatable();
```
<a name="middleware-and-resource-controllers"></a>
### الـ middleware والـ resource controllers

يتيح لك Laravel إسناد الـ middleware إلى جميع دوال الصنف (method) الخاصة بالـ resource routes أو إلى دوال صنف معيّنة منها فقط، باستخدام الدوال `middleware` و`middlewareFor` و`withoutMiddlewareFor`. وتوفّر هذه الدوال تحكّمًا دقيقًا في الـ middleware المطبّقة على كل action في الـ resource.

#### تطبيق الـ middleware على جميع دوال الصنف

يمكنك استخدام الدالة `middleware` لإسناد الـ middleware إلى جميع الـ routes التي ينشئها resource route أو singleton resource route:

```php
Route::resource('users', UserController::class)
    ->middleware(['auth', 'verified']);

Route::singleton('profile', ProfileController::class)
    ->middleware('auth');
```

#### تطبيق الـ middleware على دوال صنف معيّنة

يمكنك استخدام الدالة `middlewareFor` لإسناد الـ middleware إلى دالة صنف (method) واحدة أو أكثر في resource controller معيّن:

```php
Route::resource('users', UserController::class)
    ->middlewareFor('show', 'auth');

Route::apiResource('users', UserController::class)
    ->middlewareFor(['show', 'update'], 'auth');

Route::resource('users', UserController::class)
    ->middlewareFor('show', 'auth')
    ->middlewareFor('update', 'auth');

Route::apiResource('users', UserController::class)
    ->middlewareFor(['show', 'update'], ['auth', 'verified']);
```

يمكن أيضًا استخدام الدالة `middlewareFor` مع الـ singleton resource controllers والـ API singleton resource controllers:

```php
Route::singleton('profile', ProfileController::class)
    ->middlewareFor('show', 'auth');

Route::apiSingleton('profile', ProfileController::class)
    ->middlewareFor(['show', 'update'], 'auth');
```

#### استثناء الـ middleware من دوال صنف معيّنة

يمكنك استخدام الدالة `withoutMiddlewareFor` لاستثناء الـ middleware من دوال صنف (method) معيّنة في resource controller:

```php
Route::middleware(['auth', 'verified', 'subscribed'])->group(function () {
    Route::resource('users', UserController::class)
        ->withoutMiddlewareFor('index', ['auth', 'verified'])
        ->withoutMiddlewareFor(['create', 'store'], 'verified')
        ->withoutMiddlewareFor('destroy', 'subscribed');
});
```

<a name="dependency-injection-and-controllers"></a>
## الـ dependency injection والـ controllers

<a name="constructor-injection"></a>
#### الحقن عبر الـ constructor

يُستخدم [الـ service container](/docs/{{version}}/container) في Laravel لاستخراج جميع الـ controllers. ونتيجة لذلك، يمكنك تحديد نوع (type-hint) أي dependencies قد يحتاج إليها الـ controller في الـ constructor. وتُستخرج الـ dependencies المصرَّح عنها وتُحقن تلقائيًا في نسخة (instance) الـ controller:

```php
<?php

namespace App\Http\Controllers;

use App\Repositories\UserRepository;

class UserController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        protected UserRepository $users,
    ) {}
}
```

<a name="method-injection"></a>
#### الحقن عبر دوال الصنف

إضافة إلى الحقن عبر الـ constructor، يمكنك أيضًا تحديد نوع (type-hint) الـ dependencies في دوال الصنف (method) في الـ controller. ومن الحالات الشائعة للحقن عبر دوال الصنف حقن نسخة (instance) `Illuminate\Http\Request` في دوال الصنف في الـ controller:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Store a new user.
     */
    public function store(Request $request): RedirectResponse
    {
        $name = $request->name;

        // Store the user...

        return redirect('/users');
    }
}
```

إذا كانت دالة الصنف في الـ controller تتوقع أيضًا مدخلات من route parameter، فاذكر وسائط (argument) الـ route بعد الـ dependencies الأخرى. فعلى سبيل المثال، إذا عُرِّف الـ route على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::put('/user/{id}', [UserController::class, 'update']);
```

فيمكنك مع ذلك تحديد نوع `Illuminate\Http\Request` والوصول إلى الـ route parameter `id` بتعريف دالة الصنف في الـ controller كما يلي:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Update the given user.
     */
    public function update(Request $request, string $id): RedirectResponse
    {
        // Update the user...

        return redirect('/users');
    }
}
```
