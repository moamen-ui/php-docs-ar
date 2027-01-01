# Laravel Folio

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [مسارات الصفحات / معرّفات URI](#page-paths-uris)
    - [الـ routing للنطاقات الفرعية](#subdomain-routing)
- [إنشاء الـ routes](#creating-routes)
    - [الـ routes المتداخلة](#nested-routes)
    - [الـ routes الخاصة بالفهرس](#index-routes)
- [الـ route parameters](#route-parameters)
- [الـ route model binding](#route-model-binding)
    - [الـ models المحذوفة بأسلوب soft delete](#soft-deleted-models)
- [الـ render hooks](#render-hooks)
- [الـ named routes](#named-routes)
- [الـ middleware](#middleware)
- [الـ route caching](#route-caching)

<a name="introduction"></a>
## مقدمة

[Laravel Folio](https://github.com/laravel/folio) router قوي قائم على الصفحات، صُمّم لتبسيط الـ routing في تطبيقات Laravel. مع Laravel Folio يصبح إنشاء route بسهولة إنشاء Blade template داخل المجلد `resources/views/pages` في تطبيقك.

على سبيل المثال، لإنشاء صفحة يمكن الوصول إليها عبر الرابط `/greeting`، يكفي أن تنشئ الملف `greeting.blade.php` في المجلد `resources/views/pages` في تطبيقك:

```blade
<div>
    Hello World
</div>
```

<a name="installation"></a>
## التثبيت

للبدء، ثبّت Folio في مشروعك باستخدام الـ package manager Composer:

```shell
composer require laravel/folio
```

بعد تثبيت Folio، يمكنك تنفيذ أمر Artisan المسمّى `folio:install`، وهو يثبّت الـ service provider الخاص بـ Folio في تطبيقك. يسجّل هذا الـ service provider المجلد الذي يبحث فيه Folio عن الـ routes / الصفحات:

```shell
php artisan folio:install
```

<a name="page-paths-uris"></a>
### مسارات الصفحات / معرّفات URI

افتراضيًا، يقدّم Folio الصفحات من المجلد `resources/views/pages` في تطبيقك، لكن يمكنك تخصيص هذه المجلدات في الدالة `boot` في الـ service provider الخاص بـ Folio.

فعلى سبيل المثال، قد يكون من المفيد أحيانًا تحديد عدة مسارات لـ Folio في تطبيق Laravel نفسه. فقد ترغب في مجلد منفصل لصفحات Folio الخاصة بمنطقة «الإدارة» (admin) في تطبيقك، مع استخدام مجلد آخر لبقية صفحات التطبيق.

يمكنك تحقيق ذلك باستخدام الدالتين `Folio::path` و`Folio::uri`. تسجّل الدالة `path` مجلدًا يفحصه Folio بحثًا عن الصفحات عند عمل routing لطلبات (request) HTTP الواردة، بينما تحدد الدالة `uri` «معرّف URI الأساسي» (base URI) لذلك المجلد من الصفحات:

```php
use Laravel\Folio\Folio;

Folio::path(resource_path('views/pages/guest'))->uri('/');

Folio::path(resource_path('views/pages/admin'))
    ->uri('/admin')
    ->middleware([
        '*' => [
            'auth',
            'verified',

            // ...
        ],
    ]);
```

<a name="subdomain-routing"></a>
### الـ routing للنطاقات الفرعية

يمكنك أيضًا عمل routing للطلبات (request) إلى الصفحات بحسب النطاق الفرعي (subdomain) للطلب الوارد. فعلى سبيل المثال، قد ترغب في عمل routing للطلبات القادمة عبر `admin.example.com` إلى مجلد صفحات غير مجلد بقية صفحات Folio. يمكنك تحقيق ذلك باستدعاء الدالة `domain` بعد استدعاء الدالة `Folio::path`:

```php
use Laravel\Folio\Folio;

Folio::domain('admin.example.com')
    ->path(resource_path('views/pages/admin'));
```

كما تتيح لك الدالة `domain` التقاط أجزاء من النطاق أو النطاق الفرعي على هيئة معاملات (parameter). وتُحقن هذه المعاملات في الـ template الخاص بالصفحة:

```php
use Laravel\Folio\Folio;

Folio::domain('{account}.example.com')
    ->path(resource_path('views/pages/admin'));
```

<a name="creating-routes"></a>
## إنشاء الـ routes

يمكنك إنشاء Folio route بوضع Blade template في أي من المجلدات المركّبة (mounted) في Folio. افتراضيًا يركّب Folio المجلد `resources/views/pages`، لكن يمكنك تخصيص هذه المجلدات في الدالة `boot` في الـ service provider الخاص بـ Folio.

بمجرد وضع Blade template في مجلد مركّب في Folio، يمكنك الوصول إليه فورًا عبر المتصفح. فعلى سبيل المثال، يمكن الوصول إلى صفحة موضوعة في `pages/schedule.blade.php` في المتصفح عبر `http://example.com/schedule`.

لعرض قائمة بجميع الصفحات / الـ routes في Folio بسرعة، يمكنك استدعاء أمر Artisan المسمّى `folio:list`:

```shell
php artisan folio:list
```

<a name="nested-routes"></a>
### الـ routes المتداخلة

يمكنك إنشاء route متداخل (nested) بإنشاء مجلد واحد أو أكثر داخل أحد مجلدات Folio. فمثلًا، لإنشاء صفحة يمكن الوصول إليها عبر `/user/profile`، أنشئ الـ template `profile.blade.php` داخل المجلد `pages/user`:

```shell
php artisan folio:page user/profile

# pages/user/profile.blade.php → /user/profile
```

<a name="index-routes"></a>
### الـ routes الخاصة بالفهرس

قد ترغب أحيانًا في جعل صفحة معيّنة «فهرس» (index) المجلد. بوضع الـ template `index.blade.php` داخل مجلد Folio، تُوجَّه أي طلبات (request) إلى جذر ذلك المجلد إلى هذه الصفحة:

```shell
php artisan folio:page index
# pages/index.blade.php → /

php artisan folio:page users/index
# pages/users/index.blade.php → /users
```

<a name="route-parameters"></a>
## الـ route parameters

كثيرًا ما تحتاج إلى حقن أجزاء من رابط الطلب (request) الوارد في صفحتك لتتعامل معها. فعلى سبيل المثال، قد تحتاج إلى الوصول إلى «المعرّف» (ID) الخاص بالمستخدم الذي يُعرض ملفه الشخصي. لتحقيق ذلك، يمكنك وضع جزء من اسم ملف الصفحة بين أقواس مربعة:

```shell
php artisan folio:page "users/[id]"

# pages/users/[id].blade.php → /users/1
```

يمكن الوصول إلى الأجزاء الملتقطة كمتغيرات (variable) داخل Blade template:

```html
<div>
    User {{ $id }}
</div>
```

لالتقاط عدة أجزاء، يمكنك إضافة ثلاث نقاط `...` قبل الجزء الموضوع بين الأقواس:

```shell
php artisan folio:page "users/[...ids]"

# pages/users/[...ids].blade.php → /users/1/2/3
```

عند التقاط عدة أجزاء، تُحقن الأجزاء الملتقطة في الصفحة على هيئة مصفوفة (array):

```html
<ul>
    @foreach ($ids as $id)
        <li>User {{ $id }}</li>
    @endforeach
</ul>
```

<a name="route-model-binding"></a>
## الـ route model binding

إذا كان جزء بديل (wildcard) من اسم ملف الـ template الخاص بالصفحة يقابل أحد Eloquent models في تطبيقك، فسيستفيد Folio تلقائيًا من إمكانات الـ route model binding في Laravel، ويحاول حقن نسخة (instance) الـ model المستخرجة في الصفحة:

```shell
php artisan folio:page "users/[User]"

# pages/users/[User].blade.php → /users/1
```

يمكن الوصول إلى الـ models الملتقطة كمتغيرات (variable) داخل Blade template. ويُحوَّل اسم متغير الـ model إلى نمط «camel case»:

```html
<div>
    User {{ $user->id }}
</div>
```

#### تخصيص المفتاح

قد ترغب أحيانًا في استخراج الـ Eloquent models المربوطة باستخدام عمود غير `id`. للقيام بذلك، يمكنك تحديد العمود في اسم ملف الصفحة. فعلى سبيل المثال، ستحاول الصفحة ذات اسم الملف `[Post:slug].blade.php` استخراج الـ model المربوط عبر العمود `slug` بدلًا من العمود `id`.

في Windows، استخدم `-` للفصل بين اسم الـ model والمفتاح: `[Post-slug].blade.php`.

#### موقع الـ model

افتراضيًا، يبحث Folio عن الـ model داخل المجلد `app/Models` في تطبيقك. لكن يمكنك عند الحاجة تحديد الاسم الكامل لصنف (class) الـ model (fully-qualified) في اسم ملف الـ template:

```shell
php artisan folio:page "users/[.App.Models.User]"

# pages/users/[.App.Models.User].blade.php → /users/1
```

<a name="soft-deleted-models"></a>
### الـ models المحذوفة بأسلوب soft delete

افتراضيًا، لا تُجلب الـ models المحذوفة بأسلوب soft delete عند استخراج الـ implicit model bindings. لكن يمكنك عند الرغبة توجيه Folio إلى جلب هذه الـ models باستدعاء الدالة `withTrashed` داخل الـ template الخاص بالصفحة:

```php
<?php

use function Laravel\Folio\{withTrashed};

withTrashed();

?>

<div>
    User {{ $user->id }}
</div>
```

<a name="render-hooks"></a>
## الـ render hooks

افتراضيًا، يُرجع Folio محتوى Blade template الخاص بالصفحة كاستجابة (response) للطلب (request) الوارد. لكن يمكنك تخصيص الاستجابة باستدعاء الدالة `render` داخل الـ template الخاص بالصفحة.

تقبل الدالة `render` closure يستقبل نسخة (instance) `View` التي يعمل Folio render لها، مما يتيح لك إضافة بيانات إضافية إلى الـ view أو تخصيص الاستجابة بالكامل. وإلى جانب نسخة `View`، تُمرَّر إلى الـ closure الخاص بالدالة `render` أيضًا أي معاملات (parameter) إضافية للـ route أو models مربوطة:

```php
<?php

use App\Models\Post;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

use function Laravel\Folio\render;

render(function (View $view, Post $post) {
    if (! Auth::user()->can('view', $post)) {
        return response('Unauthorized', 403);
    }

    return $view->with('photos', $post->author->photos);
}); ?>

<div>
    {{ $post->content }}
</div>

<div>
    This author has also taken {{ count($photos) }} photos.
</div>
```

<a name="named-routes"></a>
## الـ named routes

يمكنك تحديد اسم لـ route صفحة معيّنة باستخدام الدالة `name`:

```php
<?php

use function Laravel\Folio\name;

name('users.index');
```

مثل الـ named routes في Laravel، يمكنك استخدام الدالة `route` لتوليد روابط إلى صفحات Folio التي أُسند إليها اسم:

```blade
<a href="{{ route('users.index') }}">
    All Users
</a>
```

إذا كانت للصفحة معاملات (parameter)، فيمكنك ببساطة تمرير قيمها إلى الدالة `route`:

```php
route('users.show', ['user' => $user]);
```

<a name="middleware"></a>
## الـ middleware

يمكنك تطبيق middleware على صفحة معيّنة باستدعاء الدالة `middleware` داخل الـ template الخاص بالصفحة:

```php
<?php

use function Laravel\Folio\{middleware};

middleware(['auth', 'verified']);

?>

<div>
    Dashboard
</div>
```

أو، لإسناد middleware إلى مجموعة من الصفحات، يمكنك تسلسل استدعاء الدالة `middleware` بعد استدعاء الدالة `Folio::path`.

لتحديد الصفحات التي تُطبَّق عليها الـ middleware، يمكن جعل مفاتيح مصفوفة (array) الـ middleware أنماط الروابط المقابلة للصفحات المراد تطبيقها عليها. ويمكن استخدام المحرف `*` كمحرف بديل (wildcard):

```php
use Laravel\Folio\Folio;

Folio::path(resource_path('views/pages'))->middleware([
    'admin/*' => [
        'auth',
        'verified',

        // ...
    ],
]);
```

يمكنك تضمين closures في مصفوفة الـ middleware لتعريف middleware مضمّنة ومجهولة الاسم:

```php
use Closure;
use Illuminate\Http\Request;
use Laravel\Folio\Folio;

Folio::path(resource_path('views/pages'))->middleware([
    'admin/*' => [
        'auth',
        'verified',

        function (Request $request, Closure $next) {
            // ...

            return $next($request);
        },
    ],
]);
```

<a name="route-caching"></a>
## الـ route caching

عند استخدام Folio، ينبغي لك دائمًا الاستفادة من [إمكانات الـ route caching في Laravel](/docs/{{version}}/routing#route-caching). يستمع Folio إلى أمر Artisan المسمّى `route:cache` ليضمن حفظ تعريفات صفحات Folio وأسماء الـ routes في الـ cache على النحو الصحيح لتحقيق أفضل أداء.
