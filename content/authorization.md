# التفويض

- [مقدمة](#introduction)
- [الـ gates](#gates)
    - [كتابة الـ gates](#writing-gates)
    - [تفويض الإجراءات](#authorizing-actions-via-gates)
    - [استجابات الـ gates](#gate-responses)
    - [اعتراض فحوص الـ gates](#intercepting-gate-checks)
    - [التفويض المضمَّن](#inline-authorization)
- [إنشاء الـ policies](#creating-policies)
    - [توليد الـ policies](#generating-policies)
    - [تسجيل الـ policies](#registering-policies)
- [كتابة الـ policies](#writing-policies)
    - [دوال الـ policy](#policy-methods)
    - [استجابات الـ policy](#policy-responses)
    - [دوال بلا models](#methods-without-models)
    - [المستخدمون الضيوف](#guest-users)
    - [مرشحات الـ policy](#policy-filters)
- [تفويض الإجراءات باستخدام الـ policies](#authorizing-actions-using-policies)
    - [عبر الـ model الخاص بالمستخدم](#via-the-user-model)
    - [عبر الـ facade `Gate`](#via-the-gate-facade)
    - [عبر الـ middleware](#via-middleware)
    - [عبر Blade templates](#via-blade-templates)
    - [تمرير سياق إضافي](#supplying-additional-context)
- [التفويض وInertia](#authorization-and-inertia)

<a name="introduction"></a>
## مقدمة

إضافةً إلى خدمات [المصادقة (authentication)](/docs/{{version}}/authentication) المدمجة، يوفّر Laravel طريقة بسيطة لتفويض (authorization) إجراءات المستخدمين على مورد معيّن. فمثلًا، حتى لو كان المستخدم مصادَقًا عليه، فقد لا يكون مفوَّضًا بتحديث بعض الـ models في Eloquent أو سجلات قاعدة البيانات التي يديرها تطبيقك أو حذفها. وتوفّر ميزات التفويض في Laravel طريقة سهلة ومنظمة لإدارة هذه الأنواع من فحوص التفويض.

يوفّر Laravel طريقتين أساسيتين لتفويض الإجراءات: [الـ gates](#gates) و[الـ policies](#creating-policies). يمكنك تشبيه الـ gates والـ policies بالـ routes والـ controllers. فالـ gates تقدّم أسلوبًا بسيطًا للتفويض قائمًا على الـ closures، بينما تجمع الـ policies، مثل الـ controllers، المنطق المتعلق بـ model أو مورد معيّن. وسنستعرض في هذا التوثيق الـ gates أولًا ثم الـ policies.

لا تحتاج إلى الاختيار بين استخدام الـ gates وحدها أو الـ policies وحدها عند بناء تطبيق. فمن المرجّح أن تضم معظم التطبيقات مزيجًا من الـ gates والـ policies، وهذا أمر مقبول تمامًا! وتناسب الـ gates الإجراءات غير المرتبطة بأي model أو مورد، مثل عرض لوحة تحكم المسؤول. في المقابل، ينبغي استخدام الـ policies عندما تريد تفويض إجراء على model أو مورد معيّن.

<a name="gates"></a>
## الـ gates

<a name="writing-gates"></a>
### كتابة الـ gates

> [!WARNING]
> تُعدّ الـ gates طريقة رائعة لتعلّم أساسيات ميزات التفويض (authorization) في Laravel؛ غير أنه ينبغي أن تفكّر في استخدام [الـ policies](#creating-policies) لتنظيم قواعد التفويض عند بناء تطبيقات Laravel متينة.

الـ gates هي ببساطة closures تحدّد ما إذا كان المستخدم مفوَّضًا بتنفيذ إجراء معيّن. وتُعرَّف الـ gates عادةً داخل الدالة `boot` في الصنف `App\Providers\AppServiceProvider` باستخدام الـ facade `Gate`. وتستقبل الـ gates دائمًا نسخة (instance) المستخدم وسيطًا (argument) أول، ويمكنها اختياريًا استقبال وسائط إضافية مثل model ذي صلة في Eloquent.

في هذا المثال، سنعرّف gate يحدّد ما إذا كان بإمكان المستخدم تحديث الـ model `App\Models\Post` المعطى. وينجز الـ gate ذلك بمقارنة `id` المستخدم مع `user_id` للمستخدم الذي أنشأ المنشور:

```php
use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Gate::define('update-post', function (User $user, Post $post) {
        return $user->id === $post->user_id;
    });
}
```

وكما في الـ controllers، يمكن أيضًا تعريف الـ gates باستخدام مصفوفة (array) تتألف من اسم الصنف (class) واسم الدالة:

```php
use App\Policies\PostPolicy;
use Illuminate\Support\Facades\Gate;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Gate::define('update-post', [PostPolicy::class, 'update']);
}
```

<a name="authorizing-actions-via-gates"></a>
### تفويض الإجراءات

لتفويض (authorization) إجراء باستخدام الـ gates، ينبغي أن تستخدم إحدى الدالتين `allows` أو `denies` اللتين توفّرهما الـ facade `Gate`. لاحظ أنك لست مضطرًا إلى تمرير المستخدم المصادَق عليه حاليًا إلى هاتين الدالتين، فسيتولى Laravel تلقائيًا تمرير المستخدم إلى الـ closure الخاص بالـ gate. ومن المعتاد استدعاء دوال (method) التفويض الخاصة بالـ gates داخل الـ controllers في تطبيقك قبل تنفيذ إجراء يتطلب تفويضًا:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    /**
     * Update the given post.
     */
    public function update(Request $request, Post $post): RedirectResponse
    {
        if (! Gate::allows('update-post', $post)) {
            abort(403);
        }

        // Update the post...

        return redirect('/posts');
    }
}
```

وإذا أردت معرفة ما إذا كان مستخدم غير المستخدم المصادَق عليه حاليًا مفوَّضًا بتنفيذ إجراء ما، فيمكنك استخدام الدالة `forUser` في الـ facade `Gate`:

```php
if (Gate::forUser($user)->allows('update-post', $post)) {
    // The user can update the post...
}

if (Gate::forUser($user)->denies('update-post', $post)) {
    // The user can't update the post...
}
```

ويمكنك تفويض عدة إجراءات دفعة واحدة باستخدام الدالة `any` أو `none`:

```php
if (Gate::any(['update-post', 'delete-post'], $post)) {
    // The user can update or delete the post...
}

if (Gate::none(['update-post', 'delete-post'], $post)) {
    // The user can't update or delete the post...
}
```

<a name="authorizing-or-throwing-exceptions"></a>
#### التفويض أو رمي الاستثناءات

إذا أردت محاولة تفويض (authorization) إجراء ورمي الاستثناء `Illuminate\Auth\Access\AuthorizationException` تلقائيًا في حال عدم السماح للمستخدم بتنفيذه، فيمكنك استخدام الدالة `authorize` في الـ facade `Gate`. ويحوّل Laravel نسخ `AuthorizationException` تلقائيًا إلى استجابة (response) HTTP بالرمز 403:

```php
Gate::authorize('update-post', $post);

// The action is authorized...
```

<a name="gates-supplying-additional-context"></a>
#### تمرير سياق إضافي

يمكن لدوال (method) الـ gates المخصصة لتفويض (authorization) الـ abilities وهي `allows` و`denies` و`check` و`any` و`none` و`authorize` و`can` و`cannot`، ولـ[Blade directives](#via-blade-templates) الخاصة بالتفويض وهي `@can` و`@cannot` و`@canany`، أن تستقبل مصفوفة (array) وسيطًا (argument) ثانيًا. وتُمرَّر عناصر هذه المصفوفة معاملات (parameter) إلى الـ closure الخاص بالـ gate، ويمكن استخدامها سياقًا إضافيًا عند اتخاذ قرارات التفويض:

```php
use App\Models\Category;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

Gate::define('create-post', function (User $user, Category $category, bool $pinned) {
    if (! $user->canPublishToGroup($category->group)) {
        return false;
    } elseif ($pinned && ! $user->canPinPosts()) {
        return false;
    }

    return true;
});

if (Gate::check('create-post', [$category, $pinned])) {
    // The user can create the post...
}
```

<a name="gate-responses"></a>
### استجابات الـ gates

حتى الآن، تناولنا فقط الـ gates التي تُرجع قيمًا منطقية (boolean) بسيطة. ومع ذلك، قد ترغب أحيانًا في إرجاع استجابة (response) أكثر تفصيلًا، تتضمن رسالة خطأ. ولفعل ذلك، يمكنك إرجاع الكائن `Illuminate\Auth\Access\Response` من الـ gate:

```php
use App\Models\User;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Facades\Gate;

Gate::define('edit-settings', function (User $user) {
    return $user->isAdmin
        ? Response::allow()
        : Response::deny('You must be an administrator.');
});
```

وحتى عندما تُرجع استجابة تفويض (authorization) من الـ gate، ستظل الدالة `Gate::allows` تُرجع قيمة منطقية بسيطة؛ ومع ذلك يمكنك استخدام الدالة `Gate::inspect` للحصول على استجابة التفويض الكاملة التي أرجعها الـ gate:

```php
$response = Gate::inspect('edit-settings');

if ($response->allowed()) {
    // The action is authorized...
} else {
    echo $response->message();
}
```

وعند استخدام الدالة `Gate::authorize`، التي ترمي الاستثناء `AuthorizationException` إذا لم يكن الإجراء مفوَّضًا، تُمرَّر رسالة الخطأ التي تقدّمها استجابة التفويض إلى استجابة HTTP:

```php
Gate::authorize('edit-settings');

// The action is authorized...
```

<a name="customizing-gate-response-status"></a>
#### تخصيص رمز حالة استجابة HTTP

عند رفض إجراء عبر gate، تُرجع استجابة (response) HTTP بالرمز `403`؛ ومع ذلك قد يكون من المفيد أحيانًا إرجاع رمز حالة HTTP مختلف. ويمكنك تخصيص رمز حالة HTTP المُرجَع عند فشل فحص التفويض (authorization) باستخدام الـ constructor الثابت (static) `denyWithStatus` في الصنف `Illuminate\Auth\Access\Response`:

```php
use App\Models\User;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Facades\Gate;

Gate::define('edit-settings', function (User $user) {
    return $user->isAdmin
        ? Response::allow()
        : Response::denyWithStatus(404);
});
```

ولأن إخفاء الموارد عبر استجابة `404` نمط شائع جدًا في تطبيقات الويب، تتوفر الدالة `denyAsNotFound` للتسهيل:

```php
use App\Models\User;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Facades\Gate;

Gate::define('edit-settings', function (User $user) {
    return $user->isAdmin
        ? Response::allow()
        : Response::denyAsNotFound();
});
```

<a name="intercepting-gate-checks"></a>
### اعتراض فحوص الـ gates

قد ترغب أحيانًا في منح جميع الـ abilities لمستخدم معيّن. يمكنك استخدام الدالة `before` لتعريف closure يُنفَّذ قبل جميع فحوص التفويض (authorization) الأخرى:

```php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

Gate::before(function (User $user, string $ability) {
    if ($user->isAdministrator()) {
        return true;
    }
});
```

إذا أرجع الـ closure `before` نتيجة غير `null`، فستُعدّ هذه النتيجة هي نتيجة فحص التفويض.

ويمكنك استخدام الدالة `after` لتعريف closure يُنفَّذ بعد جميع فحوص التفويض الأخرى:

```php
use App\Models\User;

Gate::after(function (User $user, string $ability, bool|null $result, mixed $arguments) {
    if ($user->isAdministrator()) {
        return true;
    }
});
```

ولا تتجاوز القيم التي تُرجعها الـ closures `after` نتيجة فحص التفويض ما لم يكن الـ gate أو الـ policy قد أرجع `null`.

<a name="inline-authorization"></a>
### التفويض المضمَّن

قد ترغب أحيانًا في معرفة ما إذا كان المستخدم المصادَق عليه حاليًا مفوَّضًا بتنفيذ إجراء معيّن دون كتابة gate مخصص لذلك الإجراء. يتيح لك Laravel تنفيذ هذا النوع من فحوص التفويض (authorization) «المضمَّن» (inline) عبر الدالتين `Gate::allowIf` و`Gate::denyIf`. ولا ينفّذ التفويض المضمَّن أي [hooks التفويض «before» أو «after»](#intercepting-gate-checks) معرَّفة:

```php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

Gate::allowIf(fn (User $user) => $user->isAdministrator());

Gate::denyIf(fn (User $user) => $user->banned());
```

إذا لم يكن الإجراء مفوَّضًا أو لم يكن هناك مستخدم مصادَق عليه حاليًا، فسيرمي Laravel تلقائيًا الاستثناء `Illuminate\Auth\Access\AuthorizationException`. ويحوّل معالج الاستثناءات (exception) في Laravel نسخ `AuthorizationException` تلقائيًا إلى استجابة (response) HTTP بالرمز 403.

<a name="creating-policies"></a>
## إنشاء الـ policies

<a name="generating-policies"></a>
### توليد الـ policies

الـ policies هي أصناف (class) تنظّم منطق التفويض (authorization) حول model أو مورد معيّن. فمثلًا، إذا كان تطبيقك مدونة، فقد يكون لديك الـ model `App\Models\Post` والـ policy المقابل له `App\Policies\PostPolicy` لتفويض إجراءات المستخدمين مثل إنشاء المنشورات أو تحديثها.

يمكنك توليد policy باستخدام أمر Artisan `make:policy`. وسيوضع الـ policy المولَّد في المجلد `app/Policies`. وإذا لم يكن هذا المجلد موجودًا في تطبيقك، فسينشئه Laravel لك:

```shell
php artisan make:policy PostPolicy
```

يولّد الأمر `make:policy` صنفًا فارغًا للـ policy. وإذا أردت توليد صنف يتضمن أمثلة على دوال (method) الـ policy المتعلقة بعرض المورد وإنشائه وتحديثه وحذفه، فيمكنك تمرير الخيار `--model` عند تنفيذ الأمر:

```shell
php artisan make:policy PostPolicy --model=Post
```

<a name="registering-policies"></a>
### تسجيل الـ policies

<a name="policy-discovery"></a>
#### اكتشاف الـ policies

افتراضيًا، يكتشف Laravel الـ policies تلقائيًا ما دام الـ model والـ policy يتبعان اصطلاحات التسمية المعتمدة في Laravel. وتحديدًا، يجب أن تكون الـ policies في مجلد `Policies` يقع في المجلد الذي يحتوي على الـ models أو في مجلد أعلى منه. فمثلًا، قد توضع الـ models في المجلد `app/Models` بينما توضع الـ policies في المجلد `app/Policies`. وفي هذه الحالة، سيبحث Laravel عن الـ policies في `app/Models/Policies` ثم في `app/Policies`. إضافةً إلى ذلك، يجب أن يطابق اسم الـ policy اسم الـ model وينتهي باللاحقة `Policy`. فالـ model `User` يقابله صنف (class) الـ policy `UserPolicy`.

وإذا أردت تعريف منطق خاص بك لاكتشاف الـ policies، فيمكنك تسجيل callback مخصص لاكتشاف الـ policies باستخدام الدالة `Gate::guessPolicyNamesUsing`. وينبغي عادةً استدعاء هذه الدالة من داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Gate;

Gate::guessPolicyNamesUsing(function (string $modelClass) {
    // Return the name of the policy class for the given model...
});
```

<a name="manually-registering-policies"></a>
#### تسجيل الـ policies يدويًا

باستخدام الـ facade `Gate`، يمكنك تسجيل الـ policies والـ models المقابلة لها يدويًا داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\Order;
use App\Policies\OrderPolicy;
use Illuminate\Support\Facades\Gate;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Gate::policy(Order::class, OrderPolicy::class);
}
```

وبدلًا من ذلك، يمكنك وضع سمة PHP (attribute) `UsePolicy` على صنف (class) الـ model لإعلام Laravel بالـ policy المقابل له:

```php
<?php

namespace App\Models;

use App\Policies\OrderPolicy;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;

#[UsePolicy(OrderPolicy::class)]
class Order extends Model
{
    //
}
```

<a name="writing-policies"></a>
## كتابة الـ policies

<a name="policy-methods"></a>
### دوال الـ policy

بعد تسجيل صنف (class) الـ policy، يمكنك إضافة دوال (method) لكل إجراء يفوّضه. فمثلًا، لنعرّف الدالة `update` في `PostPolicy` التي تحدّد ما إذا كان بإمكان `App\Models\User` معيّن تحديث نسخة `App\Models\Post` معيّنة.

ستستقبل الدالة `update` نسخة (instance) من `User` ونسخة من `Post` وسيطين (argument) لها، وينبغي أن تُرجع `true` أو `false` للدلالة على ما إذا كان المستخدم مفوَّضًا بتحديث المنشور `Post` المعطى. ففي هذا المثال، سنتحقق من أن `id` المستخدم يطابق `user_id` في المنشور:

```php
<?php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    /**
     * Determine if the given post can be updated by the user.
     */
    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }
}
```

ويمكنك مواصلة تعريف دوال إضافية في الـ policy بحسب الحاجة للإجراءات المختلفة التي يفوّضها. فمثلًا، يمكنك تعريف دوال مثل `view` أو `delete` لتفويض (authorization) إجراءات مختلفة متعلقة بـ `Post`، لكن تذكّر أنك حر في إعطاء دوال الـ policy أي اسم تريده.

وإذا استخدمت الخيار `--model` عند توليد الـ policy عبر الـ console الخاص بـ Artisan، فسيتضمن بالفعل دوال للإجراءات `viewAny` و`view` و`create` و`update` و`delete` و`restore` و`forceDelete`.

> [!NOTE]
> تُستخرج جميع الـ policies من [الـ service container](/docs/{{version}}/container) في Laravel، مما يتيح لك تحديد النوع (type-hint) لأي dependencies مطلوبة في الـ constructor الخاص بالـ policy لتُحقن تلقائيًا.

<a name="policy-responses"></a>
### استجابات الـ policy

حتى الآن، تناولنا فقط دوال (method) الـ policy التي تُرجع قيمًا منطقية (boolean) بسيطة. ومع ذلك، قد ترغب أحيانًا في إرجاع استجابة (response) أكثر تفصيلًا، تتضمن رسالة خطأ. ولفعل ذلك، يمكنك إرجاع نسخة (instance) من `Illuminate\Auth\Access\Response` من دالة الـ policy:

```php
use App\Models\Post;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Determine if the given post can be updated by the user.
 */
public function update(User $user, Post $post): Response
{
    return $user->id === $post->user_id
        ? Response::allow()
        : Response::deny('You do not own this post.');
}
```

وعند إرجاع استجابة تفويض (authorization) من الـ policy، ستظل الدالة `Gate::allows` تُرجع قيمة منطقية بسيطة؛ ومع ذلك يمكنك استخدام الدالة `Gate::inspect` للحصول على استجابة التفويض الكاملة التي أرجعها الـ gate:

```php
use Illuminate\Support\Facades\Gate;

$response = Gate::inspect('update', $post);

if ($response->allowed()) {
    // The action is authorized...
} else {
    echo $response->message();
}
```

وعند استخدام الدالة `Gate::authorize`، التي ترمي الاستثناء `AuthorizationException` إذا لم يكن الإجراء مفوَّضًا، تُمرَّر رسالة الخطأ التي تقدّمها استجابة التفويض إلى استجابة HTTP:

```php
Gate::authorize('update', $post);

// The action is authorized...
```

<a name="customizing-policy-response-status"></a>
#### تخصيص رمز حالة استجابة HTTP

عند رفض إجراء عبر دالة (method) الـ policy، تُرجع استجابة (response) HTTP بالرمز `403`؛ ومع ذلك قد يكون من المفيد أحيانًا إرجاع رمز حالة HTTP مختلف. ويمكنك تخصيص رمز حالة HTTP المُرجَع عند فشل فحص التفويض (authorization) باستخدام الـ constructor الثابت (static) `denyWithStatus` في الصنف `Illuminate\Auth\Access\Response`:

```php
use App\Models\Post;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Determine if the given post can be updated by the user.
 */
public function update(User $user, Post $post): Response
{
    return $user->id === $post->user_id
        ? Response::allow()
        : Response::denyWithStatus(404);
}
```

ولأن إخفاء الموارد عبر استجابة `404` نمط شائع جدًا في تطبيقات الويب، تتوفر الدالة `denyAsNotFound` للتسهيل:

```php
use App\Models\Post;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Determine if the given post can be updated by the user.
 */
public function update(User $user, Post $post): Response
{
    return $user->id === $post->user_id
        ? Response::allow()
        : Response::denyAsNotFound();
}
```

<a name="methods-without-models"></a>
### دوال بلا models

تستقبل بعض دوال (method) الـ policy نسخة (instance) المستخدم المصادَق عليه حاليًا فقط. وتكثر هذه الحالة عند تفويض (authorization) إجراءات `create`. فمثلًا، إذا كنت تنشئ مدونة، فقد ترغب في معرفة ما إذا كان المستخدم مفوَّضًا بإنشاء أي منشورات أصلًا. في هذه الحالات، ينبغي أن تتوقع دالة الـ policy استقبال نسخة المستخدم فقط:

```php
/**
 * Determine if the given user can create posts.
 */
public function create(User $user): bool
{
    return $user->role == 'writer';
}
```

<a name="guest-users"></a>
### المستخدمون الضيوف

افتراضيًا، تُرجع جميع الـ gates والـ policies `false` تلقائيًا إذا لم يكن طلب (request) HTTP الوارد صادرًا عن مستخدم مصادَق عليه. ومع ذلك، يمكنك السماح لفحوص التفويض (authorization) هذه بالوصول إلى الـ gates والـ policies بتحديد النوع (type-hint) على أنه «اختياري» أو بوضع القيمة الافتراضية `null` في تعريف وسيط (argument) المستخدم:

```php
<?php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    /**
     * Determine if the given post can be updated by the user.
     */
    public function update(?User $user, Post $post): bool
    {
        return $user?->id === $post->user_id;
    }
}
```

<a name="policy-filters"></a>
### مرشحات الـ policy

قد ترغب في تفويض (authorization) جميع الإجراءات داخل policy معيّن لبعض المستخدمين. ولتحقيق ذلك، عرّف الدالة `before` في الـ policy. ستُنفَّذ الدالة `before` قبل أي دالة أخرى في الـ policy، مما يمنحك فرصة تفويض الإجراء قبل استدعاء دالة (method) الـ policy المقصودة فعليًا. وتُستخدم هذه الميزة غالبًا لتفويض مسؤولي التطبيق بتنفيذ أي إجراء:

```php
use App\Models\User;

/**
 * Perform pre-authorization checks.
 */
public function before(User $user, string $ability): bool|null
{
    if ($user->isAdministrator()) {
        return true;
    }

    return null;
}
```

وإذا أردت رفض جميع فحوص التفويض لنوع معيّن من المستخدمين، فيمكنك إرجاع `false` من الدالة `before`. أما إذا أُرجعت `null`، فسيمرّ فحص التفويض إلى دالة الـ policy.

> [!WARNING]
> لن تُستدعى الدالة `before` في صنف (class) الـ policy إذا لم يتضمن الصنف دالة يطابق اسمها اسم الـ ability الذي يجري فحصه.

<a name="authorizing-actions-using-policies"></a>
## تفويض الإجراءات باستخدام الـ policies

<a name="via-the-user-model"></a>
### عبر الـ model الخاص بالمستخدم

يتضمن الـ model `App\Models\User` المرفق مع تطبيق Laravel دالتين مفيدتين لتفويض (authorization) الإجراءات: `can` و`cannot`. تستقبل الدالتان `can` و`cannot` اسم الإجراء الذي تريد تفويضه والـ model ذا الصلة. فمثلًا، لنحدّد ما إذا كان المستخدم مفوَّضًا بتحديث الـ model `App\Models\Post` المعطى. وعادةً ما يتم ذلك داخل دالة (method) في الـ controller:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    /**
     * Update the given post.
     */
    public function update(Request $request, Post $post): RedirectResponse
    {
        if ($request->user()->cannot('update', $post)) {
            abort(403);
        }

        // Update the post...

        return redirect('/posts');
    }
}
```

إذا كان [هناك policy مسجَّل](#registering-policies) للـ model المعطى، فستستدعي الدالة `can` الـ policy المناسب تلقائيًا وتُرجع النتيجة المنطقية. وإذا لم يكن هناك policy مسجَّل للـ model، فستحاول الدالة `can` استدعاء الـ gate القائم على closure ويطابق اسم الإجراء المعطى.

<a name="user-model-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب models

تذكّر أن بعض الإجراءات قد تقابل دوال (method) الـ policy مثل `create` لا تتطلب نسخة (instance) من model. في هذه الحالات، يمكنك تمرير اسم صنف (class) إلى الدالة `can`. وسيُستخدم اسم الصنف لتحديد الـ policy الذي سيُستخدم عند تفويض (authorization) الإجراء:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    /**
     * Create a post.
     */
    public function store(Request $request): RedirectResponse
    {
        if ($request->user()->cannot('create', Post::class)) {
            abort(403);
        }

        // Create the post...

        return redirect('/posts');
    }
}
```

<a name="via-the-gate-facade"></a>
### عبر الـ facade `Gate`

إضافةً إلى الدوال (method) المفيدة التي يوفّرها الـ model `App\Models\User`، يمكنك دائمًا تفويض (authorization) الإجراءات عبر الدالة `authorize` في الـ facade `Gate`.

وكالدالة `can`، تستقبل هذه الدالة اسم الإجراء الذي تريد تفويضه والـ model ذا الصلة. وإذا لم يكن الإجراء مفوَّضًا، فسترمي الدالة `authorize` الاستثناء `Illuminate\Auth\Access\AuthorizationException` الذي يحوّله معالج الاستثناءات (exception) في Laravel تلقائيًا إلى استجابة (response) HTTP بالرمز 403:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    /**
     * Update the given blog post.
     *
     * @throws \Illuminate\Auth\Access\AuthorizationException
     */
    public function update(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('update', $post);

        // The current user can update the blog post...

        return redirect('/posts');
    }
}
```

<a name="controller-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب models

كما سبق، لا تتطلب بعض دوال (method) الـ policy مثل `create` نسخة (instance) من model. في هذه الحالات، ينبغي أن تمرّر اسم صنف (class) إلى الدالة `authorize`. وسيُستخدم اسم الصنف لتحديد الـ policy الذي سيُستخدم عند تفويض (authorization) الإجراء:

```php
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * Create a new blog post.
 *
 * @throws \Illuminate\Auth\Access\AuthorizationException
 */
public function create(Request $request): RedirectResponse
{
    Gate::authorize('create', Post::class);

    // The current user can create blog posts...

    return redirect('/posts');
}
```

<a name="via-middleware"></a>
### عبر الـ middleware

يتضمن Laravel middleware قادرًا على تفويض (authorization) الإجراءات قبل أن يصل الطلب (request) الوارد إلى الـ routes أو الـ controllers. وافتراضيًا، يمكن ربط الـ middleware `Illuminate\Auth\Middleware\Authorize` بـ route باستخدام [الاسم المستعار (alias) للـ middleware](/docs/{{version}}/middleware#middleware-aliases) `can`، الذي يسجّله Laravel تلقائيًا. لنستعرض مثالًا على استخدام الـ middleware `can` للتحقق من أن المستخدم يستطيع تحديث منشور:

```php
use App\Models\Post;

Route::put('/post/{post}', function (Post $post) {
    // The current user may update the post...
})->middleware('can:update,post');
```

في هذا المثال، نمرّر إلى الـ middleware `can` وسيطين (argument). الأول هو اسم الإجراء الذي نريد تفويضه، والثاني هو الـ route parameter الذي نريد تمريره إلى دالة (method) الـ policy. وفي هذه الحالة، وبما أننا نستخدم [الـ implicit model binding](/docs/{{version}}/routing#implicit-binding)، فسيُمرَّر الـ model `App\Models\Post` إلى دالة الـ policy. وإذا لم يكن المستخدم مفوَّضًا بتنفيذ الإجراء المعطى، فسيُرجع الـ middleware استجابة (response) HTTP بالرمز 403.

وللتسهيل، يمكنك أيضًا ربط الـ middleware `can` بالـ route باستخدام الدالة `can`:

```php
use App\Models\Post;

Route::put('/post/{post}', function (Post $post) {
    // The current user may update the post...
})->can('update', 'post');
```

وإذا كنت تستخدم [سمات (attribute) الـ middleware في الـ controllers](/docs/{{version}}/controllers#middleware-attributes)، فيمكنك تطبيق الـ middleware `can` عبر سمة PHP `Authorize`:

```php
use Illuminate\Routing\Attributes\Controllers\Authorize;

#[Authorize('update', 'post')]
public function update(Post $post)
{
    // The current user may update the post...
}
```

<a name="middleware-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب models

مرة أخرى، لا تتطلب بعض دوال (method) الـ policy مثل `create` نسخة (instance) من model. في هذه الحالات، يمكنك تمرير اسم صنف (class) إلى الـ middleware. وسيُستخدم اسم الصنف لتحديد الـ policy الذي سيُستخدم عند تفويض (authorization) الإجراء:

```php
Route::post('/post', function () {
    // The current user may create posts...
})->middleware('can:create,App\Models\Post');
```

وقد يصبح تحديد اسم الصنف كاملًا داخل تعريف الـ middleware بسلسلة نصية (string) مرهقًا. ولهذا السبب، يمكنك اختيار ربط الـ middleware `can` بالـ route باستخدام الدالة `can`:

```php
use App\Models\Post;

Route::post('/post', function () {
    // The current user may create posts...
})->can('create', Post::class);
```

<a name="via-blade-templates"></a>
### عبر Blade templates

عند كتابة templates في Blade، قد ترغب في ألا يُعرض جزء من الصفحة إلا إذا كان المستخدم مفوَّضًا بتنفيذ إجراء معيّن. فمثلًا، قد ترغب في ألا يُعرض نموذج HTML لتحديث منشور مدونة إلا إذا كان المستخدم يستطيع فعلًا تحديث المنشور. في هذه الحالة، يمكنك استخدام الـ directives `@can` و`@cannot`:

```blade
@can('update', $post)
    <!-- The current user can update the post... -->
@elsecan('create', App\Models\Post::class)
    <!-- The current user can create new posts... -->
@else
    <!-- ... -->
@endcan

@cannot('update', $post)
    <!-- The current user cannot update the post... -->
@elsecannot('create', App\Models\Post::class)
    <!-- The current user cannot create new posts... -->
@endcannot
```

هذه الـ directives اختصارات مريحة لكتابة العبارتين `@if` و`@unless`. والعبارتان `@can` و`@cannot` أعلاه تعادلان العبارات التالية:

```blade
@if (Auth::user()->can('update', $post))
    <!-- The current user can update the post... -->
@endif

@unless (Auth::user()->can('update', $post))
    <!-- The current user cannot update the post... -->
@endunless
```

ويمكنك أيضًا معرفة ما إذا كان المستخدم مفوَّضًا بتنفيذ أي إجراء من مصفوفة (array) إجراءات معطاة. ولتحقيق ذلك، استخدم الـ directive `@canany`:

```blade
@canany(['update', 'view', 'delete'], $post)
    <!-- The current user can update, view, or delete the post... -->
@elsecanany(['create'], \App\Models\Post::class)
    <!-- The current user can create a post... -->
@endcanany
```

<a name="blade-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب models

كمعظم دوال (method) التفويض (authorization) الأخرى، يمكنك تمرير اسم صنف (class) إلى الـ directives `@can` و`@cannot` إذا كان الإجراء لا يتطلب نسخة (instance) من model:

```blade
@can('create', App\Models\Post::class)
    <!-- The current user can create posts... -->
@endcan

@cannot('create', App\Models\Post::class)
    <!-- The current user can't create posts... -->
@endcannot
```

<a name="supplying-additional-context"></a>
### تمرير سياق إضافي

عند تفويض (authorization) الإجراءات باستخدام الـ policies، يمكنك تمرير مصفوفة (array) وسيطًا (argument) ثانيًا إلى دوال (function) التفويض والـ helpers المختلفة. وسيُستخدم العنصر الأول في المصفوفة لتحديد الـ policy الذي ينبغي استدعاؤه، بينما تُمرَّر بقية عناصر المصفوفة معاملات (parameter) إلى دالة (method) الـ policy ويمكن استخدامها سياقًا إضافيًا عند اتخاذ قرارات التفويض. فمثلًا، لنتأمل تعريف الدالة التالية في `PostPolicy` التي تتضمن معاملًا إضافيًا هو `$category`:

```php
/**
 * Determine if the given post can be updated by the user.
 */
public function update(User $user, Post $post, int $category): bool
{
    return $user->id === $post->user_id &&
           $user->canUpdateCategory($category);
}
```

وعند محاولة معرفة ما إذا كان المستخدم المصادَق عليه يستطيع تحديث منشور معيّن، يمكننا استدعاء دالة الـ policy هذه كما يلي:

```php
/**
 * Update the given blog post.
 *
 * @throws \Illuminate\Auth\Access\AuthorizationException
 */
public function update(Request $request, Post $post): RedirectResponse
{
    Gate::authorize('update', [$post, $request->category]);

    // The current user can update the blog post...

    return redirect('/posts');
}
```

<a name="authorization-and-inertia"></a>
## التفويض وInertia

مع أن التفويض (authorization) يجب أن يُعالَج دائمًا على الخادم (server)، كثيرًا ما يكون من المفيد تزويد تطبيق الـ frontend ببيانات التفويض ليعمل render لواجهة المستخدم في تطبيقك بشكل صحيح. ولا يحدّد Laravel اصطلاحًا إلزاميًا لإتاحة معلومات التفويض لـ frontend يعمل بـ Inertia.

ومع ذلك، إذا كنت تستخدم إحدى [الـ starter kits](/docs/{{version}}/starter-kits) المبنية على Inertia في Laravel، فإن تطبيقك يحتوي بالفعل على الـ middleware `HandleInertiaRequests`. وداخل الدالة `share` في هذا الـ middleware، يمكنك إرجاع بيانات مشتركة تُتاح لجميع صفحات Inertia في تطبيقك. ويمكن أن تكون هذه البيانات المشتركة موضعًا مريحًا لتعريف معلومات التفويض الخاصة بالمستخدم:

```php
<?php

namespace App\Http\Middleware;

use App\Models\Post;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    // ...

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request)
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
                'permissions' => [
                    'post' => [
                        'create' => $request->user()->can('create', Post::class),
                    ],
                ],
            ],
        ];
    }
}
```
