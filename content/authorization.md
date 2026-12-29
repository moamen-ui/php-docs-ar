# التفويض

- [مقدمة](#introduction)
- [البوابات](#gates)
    - [كتابة البوابات](#writing-gates)
    - [تفويض الإجراءات](#authorizing-actions-via-gates)
    - [استجابات البوابات](#gate-responses)
    - [اعتراض فحوص البوابات](#intercepting-gate-checks)
    - [التفويض المضمَّن](#inline-authorization)
- [إنشاء السياسات](#creating-policies)
    - [توليد السياسات](#generating-policies)
    - [تسجيل السياسات](#registering-policies)
- [كتابة السياسات](#writing-policies)
    - [توابع السياسة](#policy-methods)
    - [استجابات السياسات](#policy-responses)
    - [توابع بلا نماذج](#methods-without-models)
    - [المستخدمون الضيوف](#guest-users)
    - [مرشحات السياسات](#policy-filters)
- [تفويض الإجراءات باستخدام السياسات](#authorizing-actions-using-policies)
    - [عبر نموذج المستخدم](#via-the-user-model)
    - [عبر الواجهة الساكنة `Gate`](#via-the-gate-facade)
    - [عبر البرمجيات الوسيطة](#via-middleware)
    - [عبر قوالب Blade](#via-blade-templates)
    - [تمرير سياق إضافي](#supplying-additional-context)
- [التفويض وInertia](#authorization-and-inertia)

<a name="introduction"></a>
## مقدمة

إضافةً إلى خدمات [المصادقة](/docs/{{version}}/authentication) المدمجة، يوفّر Laravel طريقة بسيطة لتفويض إجراءات المستخدمين على مورد معيّن. فمثلًا، حتى لو كان المستخدم مصادَقًا عليه، فقد لا يكون مفوَّضًا بتحديث بعض نماذج Eloquent أو سجلات قاعدة البيانات التي يديرها تطبيقك أو حذفها. وتوفّر ميزات التفويض في Laravel طريقة سهلة ومنظمة لإدارة هذه الأنواع من فحوص التفويض.

يوفّر Laravel طريقتين أساسيتين لتفويض الإجراءات: [البوابات (gates)](#gates) و[السياسات (policies)](#creating-policies). يمكنك تشبيه البوابات والسياسات بالمسارات والمتحكّمات. فالبوابات تقدّم أسلوبًا بسيطًا للتفويض قائمًا على الدوال المغلقة (closures)، بينما تجمع السياسات، مثل المتحكّمات، المنطق المتعلق بنموذج أو مورد معيّن. وسنستعرض في هذا التوثيق البوابات أولًا ثم السياسات.

لا تحتاج إلى الاختيار بين استخدام البوابات وحدها أو السياسات وحدها عند بناء تطبيق. فمن المرجّح أن تضم معظم التطبيقات مزيجًا من البوابات والسياسات، وهذا أمر مقبول تمامًا! وتناسب البوابات الإجراءات غير المرتبطة بأي نموذج أو مورد، مثل عرض لوحة تحكم المسؤول. في المقابل، ينبغي استخدام السياسات عندما تريد تفويض إجراء على نموذج أو مورد معيّن.

<a name="gates"></a>
## البوابات

<a name="writing-gates"></a>
### كتابة البوابات

> [!WARNING]
> تُعدّ البوابات طريقة رائعة لتعلّم أساسيات ميزات التفويض في Laravel؛ غير أنه ينبغي أن تفكّر في استخدام [السياسات](#creating-policies) لتنظيم قواعد التفويض عند بناء تطبيقات Laravel متينة.

البوابات هي ببساطة دوال مغلقة تحدّد ما إذا كان المستخدم مفوَّضًا بتنفيذ إجراء معيّن. وتُعرَّف البوابات عادةً داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider` باستخدام الواجهة الساكنة `Gate`. وتستقبل البوابات دائمًا نسخة المستخدم وسيطًا أول، ويمكنها اختياريًا استقبال وسائط إضافية مثل نموذج Eloquent ذي صلة.

في هذا المثال، سنعرّف بوابة تحدّد ما إذا كان بإمكان المستخدم تحديث نموذج `App\Models\Post` معيّن. وتُنجز البوابة ذلك بمقارنة `id` المستخدم مع `user_id` للمستخدم الذي أنشأ المنشور:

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

وكما في المتحكّمات، يمكن أيضًا تعريف البوابات باستخدام مصفوفة صنف وتابع (class callback array):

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

لتفويض إجراء باستخدام البوابات، ينبغي أن تستخدم أحد التابعين `allows` أو `denies` اللذين توفّرهما الواجهة الساكنة `Gate`. لاحظ أنك لست مضطرًا إلى تمرير المستخدم المصادَق عليه حاليًا إلى هذين التابعين، فسيتولى Laravel تلقائيًا تمرير المستخدم إلى الدالة المغلقة للبوابة. ومن المعتاد استدعاء توابع التفويض الخاصة بالبوابات داخل متحكّمات تطبيقك قبل تنفيذ إجراء يتطلب تفويضًا:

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

وإذا أردت معرفة ما إذا كان مستخدم غير المستخدم المصادَق عليه حاليًا مفوَّضًا بتنفيذ إجراء ما، فيمكنك استخدام التابع `forUser` في الواجهة الساكنة `Gate`:

```php
if (Gate::forUser($user)->allows('update-post', $post)) {
    // The user can update the post...
}

if (Gate::forUser($user)->denies('update-post', $post)) {
    // The user can't update the post...
}
```

ويمكنك تفويض عدة إجراءات دفعة واحدة باستخدام التابع `any` أو `none`:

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

إذا أردت محاولة تفويض إجراء ورمي الاستثناء `Illuminate\Auth\Access\AuthorizationException` تلقائيًا في حال عدم السماح للمستخدم بتنفيذه، فيمكنك استخدام التابع `authorize` في الواجهة الساكنة `Gate`. ويحوّل Laravel نسخ `AuthorizationException` تلقائيًا إلى استجابة HTTP بالرمز 403:

```php
Gate::authorize('update-post', $post);

// The action is authorized...
```

<a name="gates-supplying-additional-context"></a>
#### تمرير سياق إضافي

يمكن لتوابع البوابات المخصصة لتفويض القدرات (abilities) وهي `allows` و`denies` و`check` و`any` و`none` و`authorize` و`can` و`cannot`، ولـ[توجيهات Blade](#via-blade-templates) الخاصة بالتفويض وهي `@can` و`@cannot` و`@canany`، أن تستقبل مصفوفة وسيطًا ثانيًا. وتُمرَّر عناصر هذه المصفوفة معاملات إلى الدالة المغلقة للبوابة، ويمكن استخدامها سياقًا إضافيًا عند اتخاذ قرارات التفويض:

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
### استجابات البوابات

حتى الآن، تناولنا فقط البوابات التي تُرجع قيمًا منطقية بسيطة. ومع ذلك، قد ترغب أحيانًا في إرجاع استجابة أكثر تفصيلًا، تتضمن رسالة خطأ. ولفعل ذلك، يمكنك إرجاع الكائن `Illuminate\Auth\Access\Response` من بوابتك:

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

وحتى عندما تُرجع استجابة تفويض من بوابتك، سيظل التابع `Gate::allows` يُرجع قيمة منطقية بسيطة؛ ومع ذلك يمكنك استخدام التابع `Gate::inspect` للحصول على استجابة التفويض الكاملة التي أرجعتها البوابة:

```php
$response = Gate::inspect('edit-settings');

if ($response->allowed()) {
    // The action is authorized...
} else {
    echo $response->message();
}
```

وعند استخدام التابع `Gate::authorize`، الذي يرمي الاستثناء `AuthorizationException` إذا لم يكن الإجراء مفوَّضًا، تُمرَّر رسالة الخطأ التي تقدّمها استجابة التفويض إلى استجابة HTTP:

```php
Gate::authorize('edit-settings');

// The action is authorized...
```

<a name="customizing-gate-response-status"></a>
#### تخصيص رمز حالة استجابة HTTP

عند رفض إجراء عبر بوابة، تُرجع استجابة HTTP بالرمز `403`؛ ومع ذلك قد يكون من المفيد أحيانًا إرجاع رمز حالة HTTP مختلف. ويمكنك تخصيص رمز حالة HTTP المُرجَع عند فشل فحص التفويض باستخدام الدالة البانية الساكنة (static constructor) `denyWithStatus` في الصنف `Illuminate\Auth\Access\Response`:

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

ولأن إخفاء الموارد عبر استجابة `404` نمط شائع جدًا في تطبيقات الويب، يتوفر التابع `denyAsNotFound` للتسهيل:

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
### اعتراض فحوص البوابات

قد ترغب أحيانًا في منح جميع القدرات لمستخدم معيّن. يمكنك استخدام التابع `before` لتعريف دالة مغلقة تُنفَّذ قبل جميع فحوص التفويض الأخرى:

```php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

Gate::before(function (User $user, string $ability) {
    if ($user->isAdministrator()) {
        return true;
    }
});
```

إذا أرجعت الدالة المغلقة `before` نتيجة غير `null`، فستُعدّ هذه النتيجة هي نتيجة فحص التفويض.

ويمكنك استخدام التابع `after` لتعريف دالة مغلقة تُنفَّذ بعد جميع فحوص التفويض الأخرى:

```php
use App\Models\User;

Gate::after(function (User $user, string $ability, bool|null $result, mixed $arguments) {
    if ($user->isAdministrator()) {
        return true;
    }
});
```

ولا تتجاوز القيم التي تُرجعها الدوال المغلقة `after` نتيجة فحص التفويض ما لم تكن البوابة أو السياسة قد أرجعت `null`.

<a name="inline-authorization"></a>
### التفويض المضمَّن

قد ترغب أحيانًا في معرفة ما إذا كان المستخدم المصادَق عليه حاليًا مفوَّضًا بتنفيذ إجراء معيّن دون كتابة بوابة مخصصة لذلك الإجراء. يتيح لك Laravel تنفيذ هذا النوع من فحوص التفويض «المضمَّن» (inline) عبر التابعين `Gate::allowIf` و`Gate::denyIf`. ولا ينفّذ التفويض المضمَّن أي [خطافات تفويض «before» أو «after»](#intercepting-gate-checks) معرَّفة:

```php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

Gate::allowIf(fn (User $user) => $user->isAdministrator());

Gate::denyIf(fn (User $user) => $user->banned());
```

إذا لم يكن الإجراء مفوَّضًا أو لم يكن هناك مستخدم مصادَق عليه حاليًا، فسيرمي Laravel تلقائيًا الاستثناء `Illuminate\Auth\Access\AuthorizationException`. ويحوّل معالج الاستثناءات في Laravel نسخ `AuthorizationException` تلقائيًا إلى استجابة HTTP بالرمز 403.

<a name="creating-policies"></a>
## إنشاء السياسات

<a name="generating-policies"></a>
### توليد السياسات

السياسات هي أصناف تنظّم منطق التفويض حول نموذج أو مورد معيّن. فمثلًا، إذا كان تطبيقك مدونة، فقد يكون لديك النموذج `App\Models\Post` والسياسة المقابلة له `App\Policies\PostPolicy` لتفويض إجراءات المستخدمين مثل إنشاء المنشورات أو تحديثها.

يمكنك توليد سياسة باستخدام أمر Artisan `make:policy`. وستوضع السياسة المولَّدة في المجلد `app/Policies`. وإذا لم يكن هذا المجلد موجودًا في تطبيقك، فسينشئه Laravel لك:

```shell
php artisan make:policy PostPolicy
```

يولّد الأمر `make:policy` صنف سياسة فارغًا. وإذا أردت توليد صنف يتضمن أمثلة على توابع السياسة المتعلقة بعرض المورد وإنشائه وتحديثه وحذفه، فيمكنك تمرير الخيار `--model` عند تنفيذ الأمر:

```shell
php artisan make:policy PostPolicy --model=Post
```

<a name="registering-policies"></a>
### تسجيل السياسات

<a name="policy-discovery"></a>
#### اكتشاف السياسات

افتراضيًا، يكتشف Laravel السياسات تلقائيًا ما دام النموذج والسياسة يتبعان اصطلاحات التسمية المعتمدة في Laravel. وتحديدًا، يجب أن تكون السياسات في مجلد `Policies` يقع في المجلد الذي يحتوي على نماذجك أو في مجلد أعلى منه. فمثلًا، قد توضع النماذج في المجلد `app/Models` بينما توضع السياسات في المجلد `app/Policies`. وفي هذه الحالة، سيبحث Laravel عن السياسات في `app/Models/Policies` ثم في `app/Policies`. إضافةً إلى ذلك، يجب أن يطابق اسم السياسة اسم النموذج وينتهي باللاحقة `Policy`. فالنموذج `User` يقابله صنف السياسة `UserPolicy`.

وإذا أردت تعريف منطق خاص بك لاكتشاف السياسات، فيمكنك تسجيل دالة رد نداء (callback) مخصصة لاكتشاف السياسات باستخدام التابع `Gate::guessPolicyNamesUsing`. وينبغي عادةً استدعاء هذا التابع من داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Gate;

Gate::guessPolicyNamesUsing(function (string $modelClass) {
    // Return the name of the policy class for the given model...
});
```

<a name="manually-registering-policies"></a>
#### تسجيل السياسات يدويًا

باستخدام الواجهة الساكنة `Gate`، يمكنك تسجيل السياسات والنماذج المقابلة لها يدويًا داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

وبدلًا من ذلك، يمكنك وضع سمة PHP (attribute) `UsePolicy` على صنف النموذج لإعلام Laravel بالسياسة المقابلة له:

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
## كتابة السياسات

<a name="policy-methods"></a>
### توابع السياسة

بعد تسجيل صنف السياسة، يمكنك إضافة توابع لكل إجراء تفوّضه. فمثلًا، لنعرّف تابعًا `update` في `PostPolicy` يحدّد ما إذا كان بإمكان `App\Models\User` معيّن تحديث نسخة `App\Models\Post` معيّنة.

سيستقبل التابع `update` نسخة من `User` ونسخة من `Post` وسيطين له، وينبغي أن يُرجع `true` أو `false` للدلالة على ما إذا كان المستخدم مفوَّضًا بتحديث المنشور `Post` المعطى. ففي هذا المثال، سنتحقق من أن `id` المستخدم يطابق `user_id` في المنشور:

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

ويمكنك مواصلة تعريف توابع إضافية في السياسة بحسب الحاجة للإجراءات المختلفة التي تفوّضها. فمثلًا، يمكنك تعريف توابع مثل `view` أو `delete` لتفويض إجراءات مختلفة متعلقة بـ`Post`، لكن تذكّر أنك حر في إعطاء توابع السياسة أي اسم تريده.

وإذا استخدمت الخيار `--model` عند توليد سياستك عبر سطر أوامر Artisan، فستتضمن بالفعل توابع للإجراءات `viewAny` و`view` و`create` و`update` و`delete` و`restore` و`forceDelete`.

> [!NOTE]
> تُستخرج جميع السياسات (resolve) عبر [حاوية الخدمات (service container)](/docs/{{version}}/container) في Laravel، مما يتيح لك تحديد نوع أي تبعيات مطلوبة (type-hint) في الدالة البانية للسياسة لتُحقن تلقائيًا.

<a name="policy-responses"></a>
### استجابات السياسات

حتى الآن، تناولنا فقط توابع السياسات التي تُرجع قيمًا منطقية بسيطة. ومع ذلك، قد ترغب أحيانًا في إرجاع استجابة أكثر تفصيلًا، تتضمن رسالة خطأ. ولفعل ذلك، يمكنك إرجاع نسخة من `Illuminate\Auth\Access\Response` من تابع السياسة:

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

وعند إرجاع استجابة تفويض من سياستك، سيظل التابع `Gate::allows` يُرجع قيمة منطقية بسيطة؛ ومع ذلك يمكنك استخدام التابع `Gate::inspect` للحصول على استجابة التفويض الكاملة التي أرجعتها البوابة:

```php
use Illuminate\Support\Facades\Gate;

$response = Gate::inspect('update', $post);

if ($response->allowed()) {
    // The action is authorized...
} else {
    echo $response->message();
}
```

وعند استخدام التابع `Gate::authorize`، الذي يرمي الاستثناء `AuthorizationException` إذا لم يكن الإجراء مفوَّضًا، تُمرَّر رسالة الخطأ التي تقدّمها استجابة التفويض إلى استجابة HTTP:

```php
Gate::authorize('update', $post);

// The action is authorized...
```

<a name="customizing-policy-response-status"></a>
#### تخصيص رمز حالة استجابة HTTP

عند رفض إجراء عبر تابع سياسة، تُرجع استجابة HTTP بالرمز `403`؛ ومع ذلك قد يكون من المفيد أحيانًا إرجاع رمز حالة HTTP مختلف. ويمكنك تخصيص رمز حالة HTTP المُرجَع عند فشل فحص التفويض باستخدام الدالة البانية الساكنة (static constructor) `denyWithStatus` في الصنف `Illuminate\Auth\Access\Response`:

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

ولأن إخفاء الموارد عبر استجابة `404` نمط شائع جدًا في تطبيقات الويب، يتوفر التابع `denyAsNotFound` للتسهيل:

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
### توابع بلا نماذج

تستقبل بعض توابع السياسات نسخة المستخدم المصادَق عليه حاليًا فقط. وتكثر هذه الحالة عند تفويض إجراءات `create`. فمثلًا، إذا كنت تنشئ مدونة، فقد ترغب في معرفة ما إذا كان المستخدم مفوَّضًا بإنشاء أي منشورات أصلًا. في هذه الحالات، ينبغي أن يتوقع تابع السياسة استقبال نسخة المستخدم فقط:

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

افتراضيًا، تُرجع جميع البوابات والسياسات `false` تلقائيًا إذا لم يكن طلب HTTP الوارد صادرًا عن مستخدم مصادَق عليه. ومع ذلك، يمكنك السماح لفحوص التفويض هذه بالوصول إلى بواباتك وسياساتك بتحديد نوع «اختياري» (optional type-hint) أو بوضع القيمة الافتراضية `null` في تعريف وسيط المستخدم:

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
### مرشحات السياسات

قد ترغب في تفويض جميع الإجراءات داخل سياسة معيّنة لبعض المستخدمين. ولتحقيق ذلك، عرّف تابعًا `before` في السياسة. سيُنفَّذ التابع `before` قبل أي تابع آخر في السياسة، مما يمنحك فرصة تفويض الإجراء قبل استدعاء تابع السياسة المقصود فعليًا. وتُستخدم هذه الميزة غالبًا لتفويض مسؤولي التطبيق بتنفيذ أي إجراء:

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

وإذا أردت رفض جميع فحوص التفويض لنوع معيّن من المستخدمين، فيمكنك إرجاع `false` من التابع `before`. أما إذا أُرجعت `null`، فسيمرّ فحص التفويض إلى تابع السياسة.

> [!WARNING]
> لن يُستدعى التابع `before` في صنف السياسة إذا لم يتضمن الصنف تابعًا يطابق اسمه اسم القدرة (ability) التي يجري فحصها.

<a name="authorizing-actions-using-policies"></a>
## تفويض الإجراءات باستخدام السياسات

<a name="via-the-user-model"></a>
### عبر نموذج المستخدم

يتضمن النموذج `App\Models\User` المرفق مع تطبيق Laravel تابعين مفيدين لتفويض الإجراءات: `can` و`cannot`. يستقبل التابعان `can` و`cannot` اسم الإجراء الذي تريد تفويضه والنموذج ذا الصلة. فمثلًا، لنحدّد ما إذا كان المستخدم مفوَّضًا بتحديث نموذج `App\Models\Post` معيّن. وعادةً ما يتم ذلك داخل تابع في متحكّم:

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

إذا كانت [هناك سياسة مسجَّلة](#registering-policies) للنموذج المعطى، فسيستدعي التابع `can` السياسة المناسبة تلقائيًا ويُرجع النتيجة المنطقية. وإذا لم تكن هناك سياسة مسجَّلة للنموذج، فسيحاول التابع `can` استدعاء البوابة القائمة على الدوال المغلقة التي تطابق اسم الإجراء المعطى.

<a name="user-model-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب نماذج

تذكّر أن بعض الإجراءات قد تقابل توابع سياسة مثل `create` لا تتطلب نسخة من نموذج. في هذه الحالات، يمكنك تمرير اسم صنف إلى التابع `can`. وسيُستخدم اسم الصنف لتحديد السياسة التي ستُستخدم عند تفويض الإجراء:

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
### عبر الواجهة الساكنة `Gate`

إضافةً إلى التوابع المفيدة التي يوفّرها النموذج `App\Models\User`، يمكنك دائمًا تفويض الإجراءات عبر التابع `authorize` في الواجهة الساكنة `Gate`.

وكالتابع `can`، يستقبل هذا التابع اسم الإجراء الذي تريد تفويضه والنموذج ذا الصلة. وإذا لم يكن الإجراء مفوَّضًا، فسيرمي التابع `authorize` الاستثناء `Illuminate\Auth\Access\AuthorizationException` الذي يحوّله معالج الاستثناءات في Laravel تلقائيًا إلى استجابة HTTP بالرمز 403:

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
#### الإجراءات التي لا تتطلب نماذج

كما سبق، لا تتطلب بعض توابع السياسات مثل `create` نسخة من نموذج. في هذه الحالات، ينبغي أن تمرّر اسم صنف إلى التابع `authorize`. وسيُستخدم اسم الصنف لتحديد السياسة التي ستُستخدم عند تفويض الإجراء:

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
### عبر البرمجيات الوسيطة

يتضمن Laravel برمجية وسيطة (middleware) قادرة على تفويض الإجراءات قبل أن يصل الطلب الوارد إلى مساراتك أو متحكّماتك. وافتراضيًا، يمكن ربط البرمجية الوسيطة `Illuminate\Auth\Middleware\Authorize` بمسار باستخدام [الاسم المستعار للبرمجية الوسيطة](/docs/{{version}}/middleware#middleware-aliases) `can`، الذي يسجّله Laravel تلقائيًا. لنستعرض مثالًا على استخدام البرمجية الوسيطة `can` للتحقق من أن المستخدم يستطيع تحديث منشور:

```php
use App\Models\Post;

Route::put('/post/{post}', function (Post $post) {
    // The current user may update the post...
})->middleware('can:update,post');
```

في هذا المثال، نمرّر إلى البرمجية الوسيطة `can` وسيطين. الأول هو اسم الإجراء الذي نريد تفويضه، والثاني هو معامل المسار الذي نريد تمريره إلى تابع السياسة. وفي هذه الحالة، وبما أننا نستخدم [الربط الضمني للنماذج](/docs/{{version}}/routing#implicit-binding)، فسيُمرَّر نموذج `App\Models\Post` إلى تابع السياسة. وإذا لم يكن المستخدم مفوَّضًا بتنفيذ الإجراء المعطى، فستُرجع البرمجية الوسيطة استجابة HTTP بالرمز 403.

وللتسهيل، يمكنك أيضًا ربط البرمجية الوسيطة `can` بمسارك باستخدام التابع `can`:

```php
use App\Models\Post;

Route::put('/post/{post}', function (Post $post) {
    // The current user may update the post...
})->can('update', 'post');
```

وإذا كنت تستخدم [سمات البرمجيات الوسيطة في المتحكّمات](/docs/{{version}}/controllers#middleware-attributes)، فيمكنك تطبيق البرمجية الوسيطة `can` عبر سمة PHP `Authorize`:

```php
use Illuminate\Routing\Attributes\Controllers\Authorize;

#[Authorize('update', 'post')]
public function update(Post $post)
{
    // The current user may update the post...
}
```

<a name="middleware-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب نماذج

مرة أخرى، لا تتطلب بعض توابع السياسات مثل `create` نسخة من نموذج. في هذه الحالات، يمكنك تمرير اسم صنف إلى البرمجية الوسيطة. وسيُستخدم اسم الصنف لتحديد السياسة التي ستُستخدم عند تفويض الإجراء:

```php
Route::post('/post', function () {
    // The current user may create posts...
})->middleware('can:create,App\Models\Post');
```

وقد يصبح تحديد اسم الصنف كاملًا داخل تعريف نصي للبرمجية الوسيطة مرهقًا. ولهذا السبب، يمكنك اختيار ربط البرمجية الوسيطة `can` بمسارك باستخدام التابع `can`:

```php
use App\Models\Post;

Route::post('/post', function () {
    // The current user may create posts...
})->can('create', Post::class);
```

<a name="via-blade-templates"></a>
### عبر قوالب Blade

عند كتابة قوالب Blade، قد ترغب في ألا يُعرض جزء من الصفحة إلا إذا كان المستخدم مفوَّضًا بتنفيذ إجراء معيّن. فمثلًا، قد ترغب في ألا يُعرض نموذج HTML (form) لتحديث منشور مدونة إلا إذا كان المستخدم يستطيع فعلًا تحديث المنشور. في هذه الحالة، يمكنك استخدام التوجيهين `@can` و`@cannot`:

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

هذان التوجيهان (directives) اختصاران مريحان لكتابة العبارتين `@if` و`@unless`. والعبارتان `@can` و`@cannot` أعلاه تعادلان العبارات التالية:

```blade
@if (Auth::user()->can('update', $post))
    <!-- The current user can update the post... -->
@endif

@unless (Auth::user()->can('update', $post))
    <!-- The current user cannot update the post... -->
@endunless
```

ويمكنك أيضًا معرفة ما إذا كان المستخدم مفوَّضًا بتنفيذ أي إجراء من مصفوفة إجراءات معطاة. ولتحقيق ذلك، استخدم التوجيه `@canany`:

```blade
@canany(['update', 'view', 'delete'], $post)
    <!-- The current user can update, view, or delete the post... -->
@elsecanany(['create'], \App\Models\Post::class)
    <!-- The current user can create a post... -->
@endcanany
```

<a name="blade-actions-that-dont-require-models"></a>
#### الإجراءات التي لا تتطلب نماذج

كمعظم توابع التفويض الأخرى، يمكنك تمرير اسم صنف إلى التوجيهين `@can` و`@cannot` إذا كان الإجراء لا يتطلب نسخة من نموذج:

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

عند تفويض الإجراءات باستخدام السياسات، يمكنك تمرير مصفوفة وسيطًا ثانيًا إلى دوال التفويض والدوال المساعدة المختلفة. وسيُستخدم العنصر الأول في المصفوفة لتحديد السياسة التي ينبغي استدعاؤها، بينما تُمرَّر بقية عناصر المصفوفة معاملات إلى تابع السياسة ويمكن استخدامها سياقًا إضافيًا عند اتخاذ قرارات التفويض. فمثلًا، لنتأمل تعريف التابع التالي في `PostPolicy` الذي يتضمن معاملًا إضافيًا هو `$category`:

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

وعند محاولة معرفة ما إذا كان المستخدم المصادَق عليه يستطيع تحديث منشور معيّن، يمكننا استدعاء تابع السياسة هذا كما يلي:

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

مع أن التفويض يجب أن يُعالَج دائمًا على الخادم، كثيرًا ما يكون من المفيد تزويد تطبيق الواجهة الأمامية ببيانات التفويض ليصيّر واجهة المستخدم في تطبيقك بشكل صحيح. ولا يحدّد Laravel اصطلاحًا إلزاميًا لإتاحة معلومات التفويض لواجهة أمامية تعمل بـInertia.

ومع ذلك، إذا كنت تستخدم إحدى [حزم البداية (starter kits)](/docs/{{version}}/starter-kits) المبنية على Inertia في Laravel، فإن تطبيقك يحتوي بالفعل على البرمجية الوسيطة `HandleInertiaRequests`. وداخل التابع `share` في هذه البرمجية الوسيطة، يمكنك إرجاع بيانات مشتركة تُتاح لجميع صفحات Inertia في تطبيقك. ويمكن أن تكون هذه البيانات المشتركة موضعًا مريحًا لتعريف معلومات التفويض الخاصة بالمستخدم:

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
