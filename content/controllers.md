# المتحكّمات (Controllers)

- [مقدمة](#introduction)
- [كتابة المتحكّمات](#writing-controllers)
    - [المتحكّمات الأساسية](#basic-controllers)
    - [متحكّمات الإجراء الواحد](#single-action-controllers)
- [البرمجيات الوسيطة للمتحكّم](#controller-middleware)
    - [سمات PHP للبرمجيات الوسيطة](#middleware-attributes)
    - [سمات PHP للتفويض](#authorization-attributes)
- [متحكّمات الموارد](#resource-controllers)
    - [مسارات الموارد الجزئية](#restful-partial-resource-routes)
    - [الموارد المتداخلة](#restful-nested-resources)
    - [تسمية مسارات الموارد](#restful-naming-resource-routes)
    - [تسمية معاملات مسارات الموارد](#restful-naming-resource-route-parameters)
    - [تحديد نطاق مسارات الموارد](#restful-scoping-resource-routes)
    - [ترجمة معرّفات URI للموارد](#restful-localizing-resource-uris)
    - [استكمال متحكّمات الموارد](#restful-supplementing-resource-controllers)
    - [متحكّمات الموارد المفردة](#singleton-resource-controllers)
    - [البرمجيات الوسيطة ومتحكّمات الموارد](#middleware-and-resource-controllers)
- [حقن التبعيات والمتحكّمات](#dependency-injection-and-controllers)

<a name="introduction"></a>
## مقدمة

بدلًا من تعريف كل منطق معالجة الطلبات على شكل دوال مغلقة (closures) في ملفات المسارات، قد ترغب في تنظيم هذا السلوك باستخدام أصناف «المتحكّمات» (controllers). يمكن للمتحكّمات تجميع منطق معالجة الطلبات المترابط في صنف واحد. فعلى سبيل المثال، قد يعالج الصنف `UserController` جميع الطلبات الواردة المتعلقة بالمستخدمين، بما في ذلك عرض المستخدمين وإنشاؤهم وتحديثهم وحذفهم. وافتراضيًا، تُخزَّن المتحكّمات في المجلد `app/Http/Controllers`.

<a name="writing-controllers"></a>
## كتابة المتحكّمات

<a name="basic-controllers"></a>
### المتحكّمات الأساسية

لإنشاء متحكّم جديد بسرعة، يمكنك تشغيل أمر Artisan `make:controller`. وافتراضيًا، تُخزَّن جميع متحكّمات تطبيقك في المجلد `app/Http/Controllers`:

```shell
php artisan make:controller UserController
```

لنلقِ نظرة على مثال لمتحكّم أساسي. يمكن أن يحتوي المتحكّم على أي عدد من التوابع العامة (public) التي تستجيب لطلبات HTTP الواردة:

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

بعد كتابة صنف المتحكّم وتابعه، يمكنك تعريف مسار يشير إلى تابع المتحكّم على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::get('/user/{id}', [UserController::class, 'show']);
```

عندما يطابق الطلب الوارد معرّف URI المحدد للمسار، يُستدعى التابع `show` في الصنف `App\Http\Controllers\UserController`، وتُمرَّر معاملات المسار إلى التابع.

> [!NOTE]
> ليس **مطلوبًا** أن توسّع المتحكّمات صنفًا أساسيًا. ومع ذلك، قد يكون من المناسب أحيانًا توسيع صنف متحكّم أساسي يحتوي على توابع ينبغي مشاركتها بين جميع متحكّماتك.

<a name="single-action-controllers"></a>
### متحكّمات الإجراء الواحد

إذا كان إجراء (action) المتحكّم معقدًا بوجه خاص، فقد تجد من المناسب تخصيص صنف متحكّم كامل لهذا الإجراء الواحد. ولتحقيق ذلك، يمكنك تعريف تابع `__invoke` واحد داخل المتحكّم:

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

عند تسجيل مسارات لمتحكّمات الإجراء الواحد، لا تحتاج إلى تحديد تابع للمتحكّم. بدلًا من ذلك، يمكنك ببساطة تمرير اسم المتحكّم إلى الموجّه (router):

```php
use App\Http\Controllers\ProvisionServer;

Route::post('/server', ProvisionServer::class);
```

يمكنك إنشاء متحكّم قابل للاستدعاء (invokable) باستخدام الخيار `--invokable` في أمر Artisan `make:controller`:

```shell
php artisan make:controller ProvisionServer --invokable
```

> [!NOTE]
> يمكن تخصيص الملفات النموذجية (stubs) للمتحكّمات عبر [نشر الملفات النموذجية](/docs/{{version}}/artisan#stub-customization).

<a name="controller-middleware"></a>
## البرمجيات الوسيطة للمتحكّم

يمكن إسناد [البرمجيات الوسيطة (middleware)](/docs/{{version}}/middleware) إلى مسارات المتحكّم في ملفات المسارات:

```php
Route::get('/profile', [UserController::class, 'show'])->middleware('auth');
```

أو قد تجد من المناسب تحديد البرمجيات الوسيطة داخل صنف المتحكّم نفسه. ولفعل ذلك، ينبغي أن ينفّذ المتحكّم الواجهة (interface) `HasMiddleware`، التي تشترط أن يحتوي المتحكّم على تابع ساكن (static) اسمه `middleware`. ومن هذا التابع، يمكنك إرجاع مصفوفة بالبرمجيات الوسيطة التي ينبغي تطبيقها على إجراءات المتحكّم:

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

يمكنك أيضًا تعريف البرمجيات الوسيطة للمتحكّم على شكل دوال مغلقة، وهي طريقة مناسبة لتعريف برمجية وسيطة مضمّنة دون كتابة صنف برمجية وسيطة كامل:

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
### سمات PHP للبرمجيات الوسيطة

يمكنك أيضًا إسناد البرمجيات الوسيطة إلى المتحكّمات باستخدام سمات PHP (attributes):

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

يمكنك كذلك وضع سمات PHP الخاصة بالبرمجيات الوسيطة على توابع بعينها في المتحكّم. وتُدمج البرمجيات الوسيطة المسندة إلى التوابع مع تلك المسندة على مستوى الصنف:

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

لاستثناء برمجية وسيطة من متحكّم أو من توابع معيّنة فيه، استخدم سمة PHP `WithoutMiddleware`. ويمكنك استخدام الوسيطين `only` و`except` لحصر سمة PHP معرّفة على مستوى الصنف في توابع معيّنة من المتحكّم:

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

ترث المتحكّمات الابنة سمات PHP `WithoutMiddleware` المعرّفة على مستوى الصنف. ولا تستطيع هذه السمة إلا إزالة البرمجيات الوسيطة الخاصة بالمسارات، ولا تنطبق على [البرمجيات الوسيطة العامة](/docs/{{version}}/middleware#global-middleware).

<a name="authorization-attributes"></a>
### سمات PHP للتفويض

إذا كنت تفوّض إجراءات المتحكّم عبر السياسات (policies)، فيمكنك استخدام سمة PHP `Authorize` اختصارًا مناسبًا للبرمجية الوسيطة `can`:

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

الوسيط الأول هو القدرة (ability) التي تريد التحقق من تفويضها. أما الوسيط الثاني فهو صنف النموذج أو معامل المسار أو المعاملات التي ينبغي تمريرها إلى السياسة.

<a name="resource-controllers"></a>
## متحكّمات الموارد

إذا نظرت إلى كل نموذج Eloquent في تطبيقك على أنه «مورد» (resource)، فمن المعتاد تنفيذ المجموعات نفسها من الإجراءات على كل مورد في تطبيقك. فعلى سبيل المثال، تخيّل أن تطبيقك يحتوي على النموذجين `Photo` و`Movie`. من المرجح أن يتمكن المستخدمون من إنشاء هذه الموارد وقراءتها وتحديثها وحذفها.

ولشيوع هذه الحالة، يسند توجيه الموارد في Laravel مسارات الإنشاء والقراءة والتحديث والحذف («CRUD») المعتادة إلى متحكّم بسطر واحد من الشيفرة. وللبدء، يمكننا استخدام الخيار `--resource` في أمر Artisan `make:controller` لنُنشئ بسرعة متحكّمًا يعالج هذه الإجراءات:

```shell
php artisan make:controller PhotoController --resource
```

سينشئ هذا الأمر متحكّمًا في `app/Http/Controllers/PhotoController.php`. وسيحتوي المتحكّم على تابع لكل عملية من عمليات الموارد المتاحة. بعد ذلك، يمكنك تسجيل مسار موارد يشير إلى المتحكّم:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class);
```

ينشئ هذا التصريح الواحد للمسار عدة مسارات تعالج مجموعة متنوعة من الإجراءات على المورد. وسيحتوي المتحكّم المُنشأ أصلًا على توابع فارغة (stubs) لكل من هذه الإجراءات. تذكّر أنه يمكنك دائمًا الحصول على نظرة سريعة على مسارات تطبيقك بتشغيل أمر Artisan `route:list`.

بل يمكنك تسجيل عدة متحكّمات موارد دفعة واحدة بتمرير مصفوفة إلى التابع `resources`:

```php
Route::resources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

يسجّل التابع `softDeletableResources` عدة متحكّمات موارد تستخدم جميعها التابع `withTrashed`:

```php
Route::softDeletableResources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

<a name="actions-handled-by-resource-controllers"></a>
#### الإجراءات التي تعالجها متحكّمات الموارد

<div class="overflow-auto">

| الفعل (Verb) | URI                    | الإجراء | اسم المسار     |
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
#### تخصيص السلوك عند عدم العثور على النموذج

عادةً، تُنشأ استجابة HTTP بالرمز 404 إذا لم يُعثر على نموذج المورد المرتبط ضمنيًا. ومع ذلك، يمكنك تخصيص هذا السلوك باستدعاء التابع `missing` عند تعريف مسار الموارد. يقبل التابع `missing` دالة مغلقة تُستدعى إذا تعذّر العثور على نموذج مرتبط ضمنيًا في أي من مسارات المورد:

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
#### النماذج المحذوفة حذفًا ناعمًا

عادةً، لا يجلب ربط النماذج الضمني (implicit model binding) النماذج التي [حُذفت حذفًا ناعمًا](/docs/{{version}}/eloquent#soft-deleting)، بل يُرجع استجابة HTTP بالرمز 404. ومع ذلك، يمكنك توجيه إطار العمل إلى السماح بالنماذج المحذوفة حذفًا ناعمًا باستدعاء التابع `withTrashed` عند تعريف مسار الموارد:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class)->withTrashed();
```

استدعاء `withTrashed` دون وسائط يسمح بالنماذج المحذوفة حذفًا ناعمًا في مسارات الموارد `show` و`edit` و`update`. ويمكنك تحديد مجموعة جزئية من هذه المسارات بتمرير مصفوفة إلى التابع `withTrashed`:

```php
Route::resource('photos', PhotoController::class)->withTrashed(['show']);
```

<a name="specifying-the-resource-model"></a>
#### تحديد نموذج المورد

إذا كنت تستخدم [ربط النماذج بالمسارات (route model binding)](/docs/{{version}}/routing#route-model-binding) وتريد أن تحدّد توابع متحكّم الموارد نوع نسخة النموذج (type-hint)، فيمكنك استخدام الخيار `--model` عند إنشاء المتحكّم:

```shell
php artisan make:controller PhotoController --model=Photo --resource
```

<a name="generating-form-requests"></a>
#### إنشاء طلبات النماذج

يمكنك تمرير الخيار `--requests` عند إنشاء متحكّم موارد لتوجيه Artisan إلى إنشاء [أصناف طلبات النماذج (form requests)](/docs/{{version}}/validation#form-request-validation) لتابعي التخزين والتحديث في المتحكّم:

```shell
php artisan make:controller PhotoController --model=Photo --resource --requests
```

<a name="restful-partial-resource-routes"></a>
### مسارات الموارد الجزئية

عند التصريح بمسار موارد، يمكنك تحديد مجموعة جزئية من الإجراءات التي ينبغي أن يعالجها المتحكّم بدلًا من المجموعة الكاملة من الإجراءات الافتراضية:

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
#### مسارات موارد API

عند التصريح بمسارات موارد ستستهلكها واجهات API، ستحتاج عادةً إلى استبعاد المسارات التي تعرض قوالب HTML مثل `create` و`edit`. وللتسهيل، يمكنك استخدام التابع `apiResource` لاستبعاد هذين المسارين تلقائيًا:

```php
use App\Http\Controllers\PhotoController;

Route::apiResource('photos', PhotoController::class);
```

يمكنك تسجيل عدة متحكّمات موارد API دفعة واحدة بتمرير مصفوفة إلى التابع `apiResources`:

```php
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\PostController;

Route::apiResources([
    'photos' => PhotoController::class,
    'posts' => PostController::class,
]);
```

لتنشئ بسرعة متحكّم موارد API لا يتضمن التابعين `create` و`edit`، استخدم المفتاح `--api` عند تنفيذ الأمر `make:controller`:

```shell
php artisan make:controller PhotoController --api
```

<a name="restful-nested-resources"></a>
### الموارد المتداخلة

قد تحتاج أحيانًا إلى تعريف مسارات لمورد متداخل. فعلى سبيل المثال، قد يكون لمورد الصور عدة تعليقات يمكن إلحاقها بالصورة. ولجعل متحكّمات الموارد متداخلة، يمكنك استخدام صيغة «النقاط» (dot notation) في تصريح المسار:

```php
use App\Http\Controllers\PhotoCommentController;

Route::resource('photos.comments', PhotoCommentController::class);
```

سيسجّل هذا المسار موردًا متداخلًا يمكن الوصول إليه بمعرّفات URI مثل التالي:

```text
/photos/{photo}/comments/{comment}
```

<a name="scoping-nested-resources"></a>
#### تحديد نطاق الموارد المتداخلة

يمكن لميزة [ربط النماذج الضمني](/docs/{{version}}/routing#implicit-model-binding-scoping) في Laravel أن تحدّد نطاق عمليات الربط المتداخلة تلقائيًا، بحيث يُتأكَّد من أن النموذج الابن المُستخرج ينتمي إلى النموذج الأب. وباستخدام التابع `scoped` عند تعريف المورد المتداخل، يمكنك تفعيل تحديد النطاق التلقائي، وأن تحدّد لـLaravel الحقل الذي ينبغي جلب المورد الابن بناءً عليه. لمزيد من المعلومات حول كيفية تحقيق ذلك، راجع التوثيق الخاص بـ[تحديد نطاق مسارات الموارد](#restful-scoping-resource-routes).

<a name="shallow-nesting"></a>
#### التداخل الضحل

غالبًا لا يكون من الضروري تمامًا وجود معرّفَي الأب والابن معًا في معرّف URI، لأن معرّف الابن هو أصلًا معرّف فريد. وعند استخدام معرّفات فريدة مثل المفاتيح الأساسية ذاتية الزيادة للدلالة على نماذجك في أجزاء معرّف URI، يمكنك اختيار «التداخل الضحل» (shallow nesting):

```php
use App\Http\Controllers\CommentController;

Route::resource('photos.comments', CommentController::class)->shallow();
```

سينتج عن تعريف المسار هذا المسارات التالية:

<div class="overflow-auto">

| الفعل (Verb) | URI                               | الإجراء | اسم المسار             |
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
### تسمية مسارات الموارد

افتراضيًا، يكون لكل إجراء من إجراءات متحكّم الموارد اسم مسار. ومع ذلك، يمكنك تجاوز (override) هذه الأسماء بتمرير مصفوفة `names` تحتوي على أسماء المسارات التي تريدها:

```php
use App\Http\Controllers\PhotoController;

Route::resource('photos', PhotoController::class)->names([
    'create' => 'photos.build'
]);
```

<a name="restful-naming-resource-route-parameters"></a>
### تسمية معاملات مسارات الموارد

افتراضيًا، ينشئ `Route::resource` معاملات المسار لمسارات مواردك بناءً على صيغة «المفرد» من اسم المورد. ويمكنك تجاوز ذلك بسهولة لكل مورد على حدة باستخدام التابع `parameters`. ينبغي أن تكون المصفوفة الممرَّرة إلى التابع `parameters` مصفوفة ترابطية (associative array) تربط أسماء الموارد بأسماء المعاملات:

```php
use App\Http\Controllers\AdminUserController;

Route::resource('users', AdminUserController::class)->parameters([
    'users' => 'admin_user'
]);
```

ينشئ المثال أعلاه معرّف URI التالي لمسار `show` الخاص بالمورد:

```text
/users/{admin_user}
```

<a name="restful-scoping-resource-routes"></a>
### تحديد نطاق مسارات الموارد

يمكن لميزة [ربط النماذج الضمني المحدَّد النطاق](/docs/{{version}}/routing#implicit-model-binding-scoping) في Laravel أن تحدّد نطاق عمليات الربط المتداخلة تلقائيًا، بحيث يُتأكَّد من أن النموذج الابن المُستخرج ينتمي إلى النموذج الأب. وباستخدام التابع `scoped` عند تعريف المورد المتداخل، يمكنك تفعيل تحديد النطاق التلقائي، وأن تحدّد لـLaravel الحقل الذي ينبغي جلب المورد الابن بناءً عليه:

```php
use App\Http\Controllers\PhotoCommentController;

Route::resource('photos.comments', PhotoCommentController::class)->scoped([
    'comment' => 'slug',
]);
```

سيسجّل هذا المسار موردًا متداخلًا محدَّد النطاق يمكن الوصول إليه بمعرّفات URI مثل التالي:

```text
/photos/{photo}/comments/{comment:slug}
```

عند استخدام ربط ضمني بمفتاح مخصص معاملًا في مسار متداخل، يحدّد Laravel نطاق الاستعلام تلقائيًا لجلب النموذج المتداخل عبر أبيه، مستعينًا بالأعراف لتخمين اسم العلاقة في النموذج الأب. وفي هذه الحالة، سيُفترض أن للنموذج `Photo` علاقة اسمها `comments` (جمع اسم معامل المسار) يمكن استخدامها لجلب النموذج `Comment`.

<a name="restful-localizing-resource-uris"></a>
### ترجمة معرّفات URI للموارد

افتراضيًا، ينشئ `Route::resource` معرّفات URI للموارد باستخدام أفعال إنجليزية وقواعد الجمع الإنجليزية. وإذا احتجت إلى ترجمة فعلَي الإجراءين `create` و`edit`، فيمكنك استخدام التابع `Route::resourceVerbs`. ويمكن فعل ذلك في بداية التابع `boot` داخل `App\Providers\AppServiceProvider` في تطبيقك:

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

يدعم محوّل صيغ الجمع (pluralizer) في Laravel [عدة لغات يمكنك ضبطها بحسب احتياجاتك](/docs/{{version}}/localization#pluralization-language). وبعد تخصيص الأفعال ولغة الجمع، فإن تسجيل مسار موارد مثل `Route::resource('publicacion', PublicacionController::class)` سينتج معرّفات URI التالية:

```text
/publicacion/crear

/publicacion/{publicacion}/editar
```

<a name="restful-supplementing-resource-controllers"></a>
### استكمال متحكّمات الموارد

إذا احتجت إلى إضافة مسارات أخرى إلى متحكّم موارد، زيادةً على المجموعة الافتراضية من مسارات الموارد، فعليك تعريف هذه المسارات قبل استدعاء التابع `Route::resource`؛ وإلا فقد تأخذ المسارات التي يعرّفها التابع `resource` الأولوية على مساراتك الإضافية دون قصد:

```php
use App\Http\Controllers\PhotoController;

Route::get('/photos/popular', [PhotoController::class, 'popular']);
Route::resource('photos', PhotoController::class);
```

> [!NOTE]
> تذكّر أن تُبقي متحكّماتك مركّزة. فإذا وجدت نفسك تحتاج باستمرار إلى توابع خارج المجموعة المعتادة من إجراءات الموارد، ففكّر في تقسيم المتحكّم إلى متحكّمين أصغر.

<a name="singleton-resource-controllers"></a>
### متحكّمات الموارد المفردة

أحيانًا يحتوي تطبيقك على موارد لا يمكن أن يكون لها إلا نسخة واحدة. فعلى سبيل المثال، يمكن تعديل «الملف الشخصي» للمستخدم أو تحديثه، لكن لا يمكن أن يكون للمستخدم أكثر من «ملف شخصي» واحد. وبالمثل، قد تكون للصورة «صورة مصغّرة» واحدة. تسمى هذه الموارد «الموارد المفردة» (singleton resources)، أي أنه لا يمكن وجود إلا نسخة واحدة من المورد. وفي هذه الحالات، يمكنك تسجيل متحكّم موارد «مفرد»:

```php
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::singleton('profile', ProfileController::class);
```

سيسجّل تعريف المورد المفرد أعلاه المسارات التالية. وكما ترى، لا تُسجَّل مسارات «الإنشاء» للموارد المفردة، ولا تقبل المسارات المسجّلة معرّفًا لأنه لا يمكن وجود إلا نسخة واحدة من المورد:

<div class="overflow-auto">

| الفعل (Verb) | URI             | الإجراء | اسم المسار     |
| --------- | --------------- | ------ | -------------- |
| GET       | `/profile`      | show   | profile.show   |
| GET       | `/profile/edit` | edit   | profile.edit   |
| PUT/PATCH | `/profile`      | update | profile.update |

</div>

يمكن أيضًا جعل الموارد المفردة متداخلة داخل مورد قياسي:

```php
Route::singleton('photos.thumbnail', ThumbnailController::class);
```

في هذا المثال، سيتلقى المورد `photos` جميع [مسارات الموارد القياسية](#actions-handled-by-resource-controllers)؛ أما المورد `thumbnail` فسيكون موردًا مفردًا بالمسارات التالية:

<div class="overflow-auto">

| الفعل (Verb) | URI                              | الإجراء | اسم المسار              |
| --------- | -------------------------------- | ------ | ----------------------- |
| GET       | `/photos/{photo}/thumbnail`      | show   | photos.thumbnail.show   |
| GET       | `/photos/{photo}/thumbnail/edit` | edit   | photos.thumbnail.edit   |
| PUT/PATCH | `/photos/{photo}/thumbnail`      | update | photos.thumbnail.update |

</div>

<a name="creatable-singleton-resources"></a>
#### الموارد المفردة القابلة للإنشاء

أحيانًا قد ترغب في تعريف مسارات للإنشاء والتخزين لمورد مفرد. ولتحقيق ذلك، يمكنك استدعاء التابع `creatable` عند تسجيل مسار المورد المفرد:

```php
Route::singleton('photos.thumbnail', ThumbnailController::class)->creatable();
```

في هذا المثال، ستُسجَّل المسارات التالية. وكما ترى، سيُسجَّل أيضًا مسار `DELETE` للموارد المفردة القابلة للإنشاء:

<div class="overflow-auto">

| الفعل (Verb) | URI                                | الإجراء | اسم المسار               |
| --------- | ---------------------------------- | ------- | ------------------------ |
| GET       | `/photos/{photo}/thumbnail/create` | create  | photos.thumbnail.create  |
| POST      | `/photos/{photo}/thumbnail`        | store   | photos.thumbnail.store   |
| GET       | `/photos/{photo}/thumbnail`        | show    | photos.thumbnail.show    |
| GET       | `/photos/{photo}/thumbnail/edit`   | edit    | photos.thumbnail.edit    |
| PUT/PATCH | `/photos/{photo}/thumbnail`        | update  | photos.thumbnail.update  |
| DELETE    | `/photos/{photo}/thumbnail`        | destroy | photos.thumbnail.destroy |

</div>

إذا أردت أن يسجّل Laravel مسار `DELETE` لمورد مفرد دون تسجيل مسارات الإنشاء أو التخزين، فيمكنك استخدام التابع `destroyable`:

```php
Route::singleton(...)->destroyable();
```

<a name="api-singleton-resources"></a>
#### الموارد المفردة لـAPI

يمكن استخدام التابع `apiSingleton` لتسجيل مورد مفرد سيُتعامل معه عبر API، ما يجعل المسارين `create` و`edit` غير ضروريين:

```php
Route::apiSingleton('profile', ProfileController::class);
```

وبالطبع، يمكن أيضًا أن تكون الموارد المفردة لـAPI قابلة للإنشاء (`creatable`)، فيسجّل ذلك المسارين `store` و`destroy` للمورد:

```php
Route::apiSingleton('photos.thumbnail', ProfileController::class)->creatable();
```
<a name="middleware-and-resource-controllers"></a>
### البرمجيات الوسيطة ومتحكّمات الموارد

يتيح لك Laravel إسناد البرمجيات الوسيطة إلى جميع توابع مسارات الموارد أو إلى توابع معيّنة منها فقط، باستخدام التوابع `middleware` و`middlewareFor` و`withoutMiddlewareFor`. وتوفّر هذه التوابع تحكّمًا دقيقًا في البرمجيات الوسيطة المطبّقة على كل إجراء من إجراءات المورد.

#### تطبيق البرمجيات الوسيطة على جميع التوابع

يمكنك استخدام التابع `middleware` لإسناد البرمجيات الوسيطة إلى جميع المسارات التي ينشئها مسار مورد أو مورد مفرد:

```php
Route::resource('users', UserController::class)
    ->middleware(['auth', 'verified']);

Route::singleton('profile', ProfileController::class)
    ->middleware('auth');
```

#### تطبيق البرمجيات الوسيطة على توابع معيّنة

يمكنك استخدام التابع `middlewareFor` لإسناد البرمجيات الوسيطة إلى تابع واحد أو أكثر من توابع متحكّم موارد معيّن:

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

يمكن أيضًا استخدام التابع `middlewareFor` مع متحكّمات الموارد المفردة ومتحكّمات الموارد المفردة لـAPI:

```php
Route::singleton('profile', ProfileController::class)
    ->middlewareFor('show', 'auth');

Route::apiSingleton('profile', ProfileController::class)
    ->middlewareFor(['show', 'update'], 'auth');
```

#### استثناء البرمجيات الوسيطة من توابع معيّنة

يمكنك استخدام التابع `withoutMiddlewareFor` لاستثناء البرمجيات الوسيطة من توابع معيّنة في متحكّم الموارد:

```php
Route::middleware(['auth', 'verified', 'subscribed'])->group(function () {
    Route::resource('users', UserController::class)
        ->withoutMiddlewareFor('index', ['auth', 'verified'])
        ->withoutMiddlewareFor(['create', 'store'], 'verified')
        ->withoutMiddlewareFor('destroy', 'subscribed');
});
```

<a name="dependency-injection-and-controllers"></a>
## حقن التبعيات والمتحكّمات

<a name="constructor-injection"></a>
#### الحقن عبر الدالة البانية

تُستخدم [حاوية الخدمات (service container)](/docs/{{version}}/container) في Laravel لاستخراج جميع متحكّمات Laravel. ونتيجة لذلك، يمكنك تحديد نوع (type-hint) أي تبعيات قد يحتاج إليها المتحكّم في دالته البانية (constructor). وتُستخرج التبعيات المعلنة وتُحقن تلقائيًا في نسخة المتحكّم:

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
#### الحقن عبر التوابع

إضافة إلى الحقن عبر الدالة البانية، يمكنك أيضًا تحديد نوع التبعيات في توابع المتحكّم. ومن الحالات الشائعة للحقن عبر التوابع حقن نسخة `Illuminate\Http\Request` في توابع المتحكّم:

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

إذا كان تابع المتحكّم يتوقع أيضًا مدخلات من معامل مسار، فاذكر وسائط المسار بعد تبعياتك الأخرى. فعلى سبيل المثال، إذا عُرِّف المسار على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::put('/user/{id}', [UserController::class, 'update']);
```

فيمكنك مع ذلك تحديد نوع `Illuminate\Http\Request` والوصول إلى المعامل `id` بتعريف تابع المتحكّم كما يلي:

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
