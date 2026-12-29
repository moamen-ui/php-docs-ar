# Laravel Folio

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [مسارات الصفحات (Paths) / معرّفات URI](#page-paths-uris)
    - [توجيه النطاقات الفرعية](#subdomain-routing)
- [إنشاء المسارات](#creating-routes)
    - [المسارات المتداخلة](#nested-routes)
    - [مسارات الفهرس](#index-routes)
- [معاملات المسار](#route-parameters)
- [ربط النماذج بالمسارات](#route-model-binding)
    - [النماذج المحذوفة حذفًا ناعمًا](#soft-deleted-models)
- [خطافات التصيير](#render-hooks)
- [المسارات المسمّاة](#named-routes)
- [البرمجيات الوسيطة](#middleware)
- [التخزين المؤقت للمسارات](#route-caching)

<a name="introduction"></a>
## مقدمة

[Laravel Folio](https://github.com/laravel/folio) موجّه (router) قوي قائم على الصفحات، صُمّم لتبسيط التوجيه (routing) في تطبيقات Laravel. مع Laravel Folio يصبح إنشاء مسار (route) بسهولة إنشاء قالب Blade داخل المجلد `resources/views/pages` في تطبيقك.

على سبيل المثال، لإنشاء صفحة يمكن الوصول إليها عبر الرابط `/greeting`، يكفي أن تنشئ الملف `greeting.blade.php` في المجلد `resources/views/pages` في تطبيقك:

```blade
<div>
    Hello World
</div>
```

<a name="installation"></a>
## التثبيت

للبدء، ثبّت Folio في مشروعك باستخدام مدير الحزم Composer:

```shell
composer require laravel/folio
```

بعد تثبيت Folio، يمكنك تنفيذ أمر Artisan المسمّى `folio:install`، وهو يثبّت مزوّد خدمة (service provider) Folio في تطبيقك. يسجّل مزوّد الخدمة هذا المجلد الذي يبحث فيه Folio عن المسارات / الصفحات:

```shell
php artisan folio:install
```

<a name="page-paths-uris"></a>
### مسارات الصفحات (Paths) / معرّفات URI

افتراضيًا، يقدّم Folio الصفحات من المجلد `resources/views/pages` في تطبيقك، لكن يمكنك تخصيص هذه المجلدات في التابع `boot` الخاص بمزوّد خدمة Folio.

فعلى سبيل المثال، قد يكون من المفيد أحيانًا تحديد عدة مسارات لـFolio في تطبيق Laravel نفسه. فقد ترغب في مجلد منفصل لصفحات Folio الخاصة بمنطقة «الإدارة» (admin) في تطبيقك، مع استخدام مجلد آخر لبقية صفحات التطبيق.

يمكنك تحقيق ذلك باستخدام التابعين `Folio::path` و`Folio::uri`. يسجّل التابع `path` مجلدًا يفحصه Folio بحثًا عن الصفحات عند توجيه طلبات HTTP الواردة، بينما يحدد التابع `uri` «معرّف URI الأساسي» (base URI) لذلك المجلد من الصفحات:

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
### توجيه النطاقات الفرعية

يمكنك أيضًا توجيه الطلبات إلى الصفحات بحسب النطاق الفرعي (subdomain) للطلب الوارد. فعلى سبيل المثال، قد ترغب في توجيه الطلبات القادمة عبر `admin.example.com` إلى مجلد صفحات غير مجلد بقية صفحات Folio. يمكنك تحقيق ذلك باستدعاء التابع `domain` بعد استدعاء التابع `Folio::path`:

```php
use Laravel\Folio\Folio;

Folio::domain('admin.example.com')
    ->path(resource_path('views/pages/admin'));
```

كما يتيح لك التابع `domain` التقاط أجزاء من النطاق أو النطاق الفرعي على هيئة معاملات. وتُحقن هذه المعاملات في قالب الصفحة:

```php
use Laravel\Folio\Folio;

Folio::domain('{account}.example.com')
    ->path(resource_path('views/pages/admin'));
```

<a name="creating-routes"></a>
## إنشاء المسارات

يمكنك إنشاء مسار Folio بوضع قالب Blade في أي من المجلدات المركّبة (mounted) في Folio. افتراضيًا يركّب Folio المجلد `resources/views/pages`، لكن يمكنك تخصيص هذه المجلدات في التابع `boot` الخاص بمزوّد خدمة Folio.

بمجرد وضع قالب Blade في مجلد مركّب في Folio، يمكنك الوصول إليه فورًا عبر المتصفح. فعلى سبيل المثال، يمكن الوصول إلى صفحة موضوعة في `pages/schedule.blade.php` في المتصفح عبر `http://example.com/schedule`.

لعرض قائمة بجميع صفحات / مسارات Folio بسرعة، يمكنك استدعاء أمر Artisan المسمّى `folio:list`:

```shell
php artisan folio:list
```

<a name="nested-routes"></a>
### المسارات المتداخلة

يمكنك إنشاء مسار متداخل بإنشاء مجلد واحد أو أكثر داخل أحد مجلدات Folio. فمثلًا، لإنشاء صفحة يمكن الوصول إليها عبر `/user/profile`، أنشئ القالب `profile.blade.php` داخل المجلد `pages/user`:

```shell
php artisan folio:page user/profile

# pages/user/profile.blade.php → /user/profile
```

<a name="index-routes"></a>
### مسارات الفهرس

قد ترغب أحيانًا في جعل صفحة معيّنة «فهرس» (index) المجلد. بوضع القالب `index.blade.php` داخل مجلد Folio، تُوجَّه أي طلبات إلى جذر ذلك المجلد إلى هذه الصفحة:

```shell
php artisan folio:page index
# pages/index.blade.php → /

php artisan folio:page users/index
# pages/users/index.blade.php → /users
```

<a name="route-parameters"></a>
## معاملات المسار

كثيرًا ما تحتاج إلى حقن أجزاء من رابط الطلب الوارد في صفحتك لتتعامل معها. فعلى سبيل المثال، قد تحتاج إلى الوصول إلى «المعرّف» (ID) الخاص بالمستخدم الذي يُعرض ملفه الشخصي. لتحقيق ذلك، يمكنك وضع جزء من اسم ملف الصفحة بين أقواس مربعة:

```shell
php artisan folio:page "users/[id]"

# pages/users/[id].blade.php → /users/1
```

يمكن الوصول إلى الأجزاء الملتقطة كمتغيرات داخل قالب Blade:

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

عند التقاط عدة أجزاء، تُحقن الأجزاء الملتقطة في الصفحة على هيئة مصفوفة:

```html
<ul>
    @foreach ($ids as $id)
        <li>User {{ $id }}</li>
    @endforeach
</ul>
```

<a name="route-model-binding"></a>
## ربط النماذج بالمسارات

إذا كان جزء بديل (wildcard) من اسم ملف قالب الصفحة يقابل أحد نماذج Eloquent في تطبيقك، فسيستفيد Folio تلقائيًا من إمكانات ربط النماذج بالمسارات (route model binding) في Laravel، ويحاول حقن نسخة النموذج المستخرجة في الصفحة:

```shell
php artisan folio:page "users/[User]"

# pages/users/[User].blade.php → /users/1
```

يمكن الوصول إلى النماذج الملتقطة كمتغيرات داخل قالب Blade. ويُحوَّل اسم متغير النموذج إلى نمط «camel case»:

```html
<div>
    User {{ $user->id }}
</div>
```

#### تخصيص المفتاح

قد ترغب أحيانًا في استخراج نماذج Eloquent المربوطة باستخدام عمود غير `id`. للقيام بذلك، يمكنك تحديد العمود في اسم ملف الصفحة. فعلى سبيل المثال، ستحاول الصفحة ذات اسم الملف `[Post:slug].blade.php` استخراج النموذج المربوط عبر العمود `slug` بدلًا من العمود `id`.

في Windows، استخدم `-` للفصل بين اسم النموذج والمفتاح: `[Post-slug].blade.php`.

#### موقع النموذج

افتراضيًا، يبحث Folio عن نموذجك داخل المجلد `app/Models` في تطبيقك. لكن يمكنك عند الحاجة تحديد الاسم الكامل لصنف النموذج (fully-qualified) في اسم ملف القالب:

```shell
php artisan folio:page "users/[.App.Models.User]"

# pages/users/[.App.Models.User].blade.php → /users/1
```

<a name="soft-deleted-models"></a>
### النماذج المحذوفة حذفًا ناعمًا

افتراضيًا، لا تُجلب النماذج المحذوفة حذفًا ناعمًا (soft delete) عند استخراج الربط الضمني للنماذج. لكن يمكنك عند الرغبة توجيه Folio إلى جلب هذه النماذج باستدعاء الدالة `withTrashed` داخل قالب الصفحة:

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
## خطافات التصيير

افتراضيًا، يُرجع Folio محتوى قالب Blade الخاص بالصفحة كاستجابة للطلب الوارد. لكن يمكنك تخصيص الاستجابة باستدعاء الدالة `render` داخل قالب الصفحة.

تقبل الدالة `render` دالة مغلقة (closure) تستقبل نسخة `View` التي يصيّرها Folio، مما يتيح لك إضافة بيانات إضافية إلى العرض أو تخصيص الاستجابة بالكامل. وإلى جانب نسخة `View`، تُمرَّر إلى الدالة المغلقة الخاصة بـ`render` أيضًا أي معاملات مسار إضافية أو نماذج مربوطة:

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
## المسارات المسمّاة

يمكنك تحديد اسم لمسار صفحة معيّنة باستخدام الدالة `name`:

```php
<?php

use function Laravel\Folio\name;

name('users.index');
```

مثل المسارات المسمّاة في Laravel، يمكنك استخدام الدالة `route` لتوليد روابط إلى صفحات Folio التي أُسند إليها اسم:

```blade
<a href="{{ route('users.index') }}">
    All Users
</a>
```

إذا كانت للصفحة معاملات، فيمكنك ببساطة تمرير قيمها إلى الدالة `route`:

```php
route('users.show', ['user' => $user]);
```

<a name="middleware"></a>
## البرمجيات الوسيطة

يمكنك تطبيق برمجية وسيطة (middleware) على صفحة معيّنة باستدعاء الدالة `middleware` داخل قالب الصفحة:

```php
<?php

use function Laravel\Folio\{middleware};

middleware(['auth', 'verified']);

?>

<div>
    Dashboard
</div>
```

أو، لإسناد برمجيات وسيطة إلى مجموعة من الصفحات، يمكنك تسلسل استدعاء التابع `middleware` بعد استدعاء التابع `Folio::path`.

لتحديد الصفحات التي تُطبَّق عليها البرمجيات الوسيطة، يمكن جعل مفاتيح مصفوفة البرمجيات الوسيطة أنماط الروابط المقابلة للصفحات المراد تطبيقها عليها. ويمكن استخدام المحرف `*` كمحرف بديل (wildcard):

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

يمكنك تضمين دوال مغلقة في مصفوفة البرمجيات الوسيطة لتعريف برمجيات وسيطة مضمّنة ومجهولة الاسم:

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
## التخزين المؤقت للمسارات

عند استخدام Folio، ينبغي لك دائمًا الاستفادة من [إمكانات التخزين المؤقت للمسارات في Laravel](/docs/{{version}}/routing#route-caching). يستمع Folio إلى أمر Artisan المسمّى `route:cache` ليضمن تخزين تعريفات صفحات Folio وأسماء المسارات مؤقتًا على النحو الصحيح لتحقيق أفضل أداء.
