# Laravel Pennant

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
- [تعريف الميزات](#defining-features)
    - [الميزات المبنية على الأصناف](#class-based-features)
- [فحص الميزات](#checking-features)
    - [التنفيذ الشرطي](#conditional-execution)
    - [الـ trait `HasFeatures`](#the-has-features-trait)
    - [الـ Blade directive](#blade-directive)
    - [الـ middleware](#middleware)
    - [اعتراض فحوصات الميزات](#intercepting-feature-checks)
    - [الـ cache داخل الذاكرة](#in-memory-cache)
- [الـ scope](#scope)
    - [تحديد الـ scope](#specifying-the-scope)
    - [الـ scope العام](#global-scope)
    - [الـ scope الافتراضي](#default-scope)
    - [الـ scope القابل لأن يكون null](#nullable-scope)
    - [تعريف الـ scope](#identifying-scope)
    - [تسلسل الـ scope](#serializing-scope)
- [قيم الميزات الغنية](#rich-feature-values)
- [جلب عدة ميزات](#retrieving-multiple-features)
- [الـ eager loading](#eager-loading)
- [تحديث القيم](#updating-values)
    - [التحديثات الجماعية](#bulk-updates)
    - [إزالة الميزات](#purging-features)
- [الاختبار](#testing)
- [إضافة drivers مخصصة إلى Pennant](#adding-custom-pennant-drivers)
    - [تنفيذ الـ driver](#implementing-the-driver)
    - [تسجيل الـ driver](#registering-the-driver)
    - [تعريف الميزات خارجيًا](#defining-features-externally)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

[Laravel Pennant](https://github.com/laravel/pennant) package بسيط وخفيف الوزن للـ feature flags، بلا أي تعقيدات زائدة. تتيح لك الـ feature flags طرح ميزات التطبيق الجديدة تدريجيًا بثقة، واختبار تصاميم الواجهات الجديدة اختبار A/B، ودعم استراتيجية التطوير القائمة على الفرع الرئيسي (trunk-based development)، وغير ذلك الكثير.

<a name="installation"></a>
## التثبيت

أولًا، ثبّت Pennant في مشروعك باستخدام Composer، مدير الـ packages:

```shell
composer require laravel/pennant
```

بعد ذلك، عليك نشر ملفات إعدادات Pennant وملفات الـ migration الخاصة به باستخدام أمر Artisan المسمى `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Pennant\PennantServiceProvider"
```

وأخيرًا، عليك تشغيل الـ migrations الخاصة بقاعدة بيانات تطبيقك. سيُنشئ ذلك الجدول `features` الذي يستخدمه Pennant لتشغيل الـ driver `database`:

```shell
php artisan migrate
```

<a name="configuration"></a>
## الإعدادات

بعد نشر ملفات Pennant، سيكون ملف الإعدادات الخاص به في `config/pennant.php`. يتيح لك هذا الملف تحديد آلية التخزين الافتراضية التي يستخدمها Pennant لتخزين القيم المستخرجة للـ feature flags.

يدعم Pennant تخزين القيم المستخرجة للـ feature flags في مصفوفة (array) داخل الذاكرة عبر الـ driver `array`. أو يمكنه تخزينها بصورة دائمة في قاعدة بيانات علائقية عبر الـ driver `database`، وهو آلية التخزين الافتراضية في Pennant.

<a name="defining-features"></a>
## تعريف الميزات

لتعريف ميزة، يمكنك استخدام الدالة `define` التي يوفّرها الـ facade `Feature`. ستحتاج إلى تزويده باسم للميزة، وبـ closure يُستدعى لاستخراج القيمة الأولية للميزة.

عادةً، تُعرَّف الميزات في service provider باستخدام الـ facade `Feature`. ويتلقى الـ closure الـ scope الخاص بفحص الميزة. وغالبًا ما يكون الـ scope هو المستخدم المصادَق عليه حاليًا. في هذا المثال، سنعرّف ميزة لطرح API جديد تدريجيًا على مستخدمي تطبيقنا:

```php
<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Lottery;
use Illuminate\Support\ServiceProvider;
use Laravel\Pennant\Feature;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Feature::define('new-api', fn (User $user) => match (true) {
            $user->isInternalTeamMember() => true,
            $user->isHighTrafficCustomer() => false,
            default => Lottery::odds(1 / 100),
        });
    }
}
```

كما ترى، لدينا القواعد التالية لميزتنا:

- يجب أن يستخدم جميع أعضاء الفريق الداخلي الـ API الجديد.
- يجب ألا يستخدم أي عملاء ذوي حركة مرور عالية الـ API الجديد.
- وفيما عدا ذلك، تُسند الميزة عشوائيًا إلى المستخدمين باحتمال 1 من 100 أن تكون مفعّلة.

عند فحص الميزة `new-api` لأول مرة لمستخدم معيّن، يخزّن driver التخزين نتيجة الـ closure. وفي المرة التالية التي تُفحص فيها الميزة للمستخدم نفسه، تُجلب القيمة من التخزين ولا يُستدعى الـ closure.

وللتسهيل، إذا كان تعريف الميزة يُرجع يانصيبًا (lottery) فقط، فيمكنك حذف الـ closure تمامًا:

    Feature::define('site-redesign', Lottery::odds(1, 1000));

<a name="class-based-features"></a>
### الميزات المبنية على الأصناف

يتيح لك Pennant أيضًا تعريف ميزات مبنية على الأصناف (class). وخلافًا لتعريفات الميزات المبنية على الـ closures، لا حاجة إلى تسجيل الميزة المبنية على صنف في service provider. ولإنشاء ميزة مبنية على صنف، يمكنك استدعاء أمر Artisan المسمى `pennant:feature`. افتراضيًا، سيوضع صنف الميزة في المجلد `app/Features` في تطبيقك:

```shell
php artisan pennant:feature NewApi
```

عند كتابة صنف ميزة، تحتاج فقط إلى تعريف الدالة `resolve`، التي تُستدعى لاستخراج القيمة الأولية للميزة لـ scope معيّن. ومرة أخرى، يكون الـ scope عادةً هو المستخدم المصادَق عليه حاليًا:

```php
<?php

namespace App\Features;

use App\Models\User;
use Illuminate\Support\Lottery;

class NewApi
{
    /**
     * Resolve the feature's initial value.
     */
    public function resolve(User $user): mixed
    {
        return match (true) {
            $user->isInternalTeamMember() => true,
            $user->isHighTrafficCustomer() => false,
            default => Lottery::odds(1 / 100),
        };
    }
}
```

وإذا أردت استخراج نسخة (instance) من ميزة مبنية على صنف يدويًا، فيمكنك استدعاء الدالة `instance` على الـ facade `Feature`:

```php
use App\Features\NewApi;
use Laravel\Pennant\Feature;

$instance = Feature::instance(NewApi::class);
```

> [!NOTE]
> تُستخرج أصناف الميزات عبر [الـ service container](/docs/{{version}}/container)، لذا يمكنك حقن الـ dependencies في الـ constructor الخاص بصنف الميزة عند الحاجة.

#### تخصيص اسم الميزة المخزَّن

افتراضيًا، سيخزّن Pennant الاسم الكامل المؤهَّل (fully qualified) لصنف (class) الميزة. وإذا أردت فصل اسم الميزة المخزَّن عن البنية الداخلية لتطبيقك، فيمكنك إضافة سمة PHP (attribute) `Name` إلى صنف الميزة. وستُخزَّن قيمة هذه السمة بدلًا من اسم الصنف:

```php
<?php

namespace App\Features;

use Laravel\Pennant\Attributes\Name;

#[Name('new-api')]
class NewApi
{
    // ...
}
```

<a name="checking-features"></a>
## فحص الميزات

لمعرفة ما إذا كانت ميزة مفعّلة، يمكنك استخدام الدالة `active` على الـ facade `Feature`. افتراضيًا، تُفحص الميزات بالنسبة إلى المستخدم المصادَق عليه حاليًا:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Pennant\Feature;

class PodcastController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        return Feature::active('new-api')
            ? $this->resolveNewApiResponse($request)
            : $this->resolveLegacyApiResponse($request);
    }

    // ...
}
```

ورغم أن الميزات تُفحص افتراضيًا بالنسبة إلى المستخدم المصادَق عليه حاليًا، يمكنك بسهولة فحص الميزة بالنسبة إلى مستخدم آخر أو [scope](#scope) آخر. ولتحقيق ذلك، استخدم الدالة `for` التي يوفّرها الـ facade `Feature`:

```php
return Feature::for($user)->active('new-api')
    ? $this->resolveNewApiResponse($request)
    : $this->resolveLegacyApiResponse($request);
```

ويوفّر Pennant أيضًا بعض الدوال المريحة الإضافية التي قد تفيدك عند تحديد ما إذا كانت الميزة مفعّلة أم لا:

```php
// Determine if all of the given features are active...
Feature::allAreActive(['new-api', 'site-redesign']);

// Determine if any of the given features are active...
Feature::someAreActive(['new-api', 'site-redesign']);

// Determine if a feature is inactive...
Feature::inactive('new-api');

// Determine if all of the given features are inactive...
Feature::allAreInactive(['new-api', 'site-redesign']);

// Determine if any of the given features are inactive...
Feature::someAreInactive(['new-api', 'site-redesign']);
```

> [!NOTE]
> عند استخدام Pennant خارج سياق HTTP، كما في أمر Artisan أو job في الـ queue، ينبغي عادةً أن [تحدد الـ scope الخاص بالميزة صراحةً](#specifying-the-scope). وبدلًا من ذلك، يمكنك تعريف [scope افتراضي](#default-scope) يراعي سياقات HTTP المصادَق عليها والسياقات غير المصادَق عليها معًا.

<a name="checking-class-based-features"></a>
#### فحص الميزات المبنية على الأصناف

بالنسبة إلى الميزات المبنية على الأصناف (class)، ينبغي أن تمرّر اسم الصنف عند فحص الميزة:

```php
<?php

namespace App\Http\Controllers;

use App\Features\NewApi;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Pennant\Feature;

class PodcastController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        return Feature::active(NewApi::class)
            ? $this->resolveNewApiResponse($request)
            : $this->resolveLegacyApiResponse($request);
    }

    // ...
}
```

<a name="conditional-execution"></a>
### التنفيذ الشرطي

يمكن استخدام الدالة `when` لتنفيذ closure معيّن بصورة سلسة (fluent) إذا كانت الميزة مفعّلة. وبالإضافة إلى ذلك، يمكن تمرير closure ثانٍ يُنفَّذ إذا كانت الميزة غير مفعّلة:

```php
<?php

namespace App\Http\Controllers;

use App\Features\NewApi;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Pennant\Feature;

class PodcastController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        return Feature::when(NewApi::class,
            fn () => $this->resolveNewApiResponse($request),
            fn () => $this->resolveLegacyApiResponse($request),
        );
    }

    // ...
}
```

وتعمل الدالة `unless` عكس الدالة `when`، إذ تنفّذ الـ closure الأول إذا كانت الميزة غير مفعّلة:

```php
return Feature::unless(NewApi::class,
    fn () => $this->resolveLegacyApiResponse($request),
    fn () => $this->resolveNewApiResponse($request),
);
```

<a name="the-has-features-trait"></a>
### الـ trait `HasFeatures`

يمكن إضافة الـ trait `HasFeatures` الخاص بـ Pennant إلى الـ model `User` في تطبيقك (أو أي model آخر له ميزات)، لتوفير طريقة سلسة (fluent) ومريحة لفحص الميزات مباشرةً من الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Pennant\Concerns\HasFeatures;

class User extends Authenticatable
{
    use HasFeatures;

    // ...
}
```

وبعد إضافة الـ trait إلى الـ model، يمكنك بسهولة فحص الميزات باستدعاء الدالة `features`:

```php
if ($user->features()->active('new-api')) {
    // ...
}
```

وبالطبع، تتيح لك الدالة `features` الوصول إلى كثير من الدوال المريحة الأخرى للتعامل مع الميزات:

```php
// Values...
$value = $user->features()->value('purchase-button');
$values = $user->features()->values(['new-api', 'purchase-button']);

// State...
$user->features()->active('new-api');
$user->features()->allAreActive(['new-api', 'server-api']);
$user->features()->someAreActive(['new-api', 'server-api']);

$user->features()->inactive('new-api');
$user->features()->allAreInactive(['new-api', 'server-api']);
$user->features()->someAreInactive(['new-api', 'server-api']);

// Conditional execution...
$user->features()->when('new-api',
    fn () => /* ... */,
    fn () => /* ... */,
);

$user->features()->unless('new-api',
    fn () => /* ... */,
    fn () => /* ... */,
);
```

<a name="blade-directive"></a>
### الـ Blade directive

لجعل فحص الميزات في Blade تجربة سلسة، يوفّر Pennant الـ Blade directives `@feature` و`@featureany`:

```blade
@feature('site-redesign')
    <!-- 'site-redesign' is active -->
@else
    <!-- 'site-redesign' is inactive -->
@endfeature

@featureany(['site-redesign', 'beta'])
    <!-- 'site-redesign' or `beta` is active -->
@endfeatureany
```

<a name="middleware"></a>
### الـ middleware

يتضمن Pennant أيضًا [middleware](/docs/{{version}}/middleware) يمكن استخدامه للتحقق من أن المستخدم المصادَق عليه حاليًا يملك حق الوصول إلى ميزة ما قبل استدعاء الـ route أصلًا. يمكنك إسناد الـ middleware إلى route وتحديد الميزات المطلوبة للوصول إليه. وإذا كانت أي من الميزات المحددة غير مفعّلة للمستخدم المصادَق عليه حاليًا، فسيُرجع الـ route استجابة (response) HTTP برمز `400 Bad Request`. ويمكن تمرير عدة ميزات إلى الدالة الثابتة (static) `using`.

```php
use Illuminate\Support\Facades\Route;
use Laravel\Pennant\Middleware\EnsureFeaturesAreActive;

Route::get('/api/servers', function () {
    // ...
})->middleware(EnsureFeaturesAreActive::using('new-api', 'servers-api'));
```

<a name="customizing-the-response"></a>
#### تخصيص الاستجابة

إذا أردت تخصيص الاستجابة (response) التي يُرجعها الـ middleware عندما تكون إحدى الميزات المدرجة غير مفعّلة، فيمكنك استخدام الدالة `whenInactive` التي يوفّرها الـ middleware `EnsureFeaturesAreActive`. وعادةً ما ينبغي استدعاء هذه الدالة داخل الدالة `boot` في أحد الـ service providers في تطبيقك:

```php
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Pennant\Middleware\EnsureFeaturesAreActive;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    EnsureFeaturesAreActive::whenInactive(
        function (Request $request, array $features) {
            return new Response(status: 403);
        }
    );

    // ...
}
```

<a name="intercepting-feature-checks"></a>
### اعتراض فحوصات الميزات

قد يكون من المفيد أحيانًا إجراء بعض الفحوصات داخل الذاكرة قبل جلب القيمة المخزَّنة لميزة معيّنة. تخيّل أنك تطوّر API جديدًا خلف feature flag، وتريد القدرة على تعطيله دون فقدان أي من القيم المستخرجة للميزة في التخزين. فإذا لاحظت خطأً في الـ API الجديد، يمكنك بسهولة تعطيله للجميع باستثناء أعضاء الفريق الداخلي، ثم إصلاح الخطأ، ثم إعادة تفعيل الـ API الجديد للمستخدمين الذين كانوا يملكون حق الوصول إلى الميزة سابقًا.

يمكنك تحقيق ذلك عبر الدالة `before` في [الميزة المبنية على صنف (class)](#class-based-features). عند وجودها، تُشغَّل الدالة `before` دائمًا داخل الذاكرة قبل جلب القيمة من التخزين. وإذا أرجعت الدالة قيمة غير `null`، فستُستخدم بدلًا من القيمة المخزَّنة للميزة طوال مدة الطلب (request):

```php
<?php

namespace App\Features;

use App\Models\User;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Lottery;

class NewApi
{
    /**
     * Run an always-in-memory check before the stored value is retrieved.
     */
    public function before(User $user): mixed
    {
        if (Config::get('features.new-api.disabled')) {
            return $user->isInternalTeamMember();
        }
    }

    /**
     * Resolve the feature's initial value.
     */
    public function resolve(User $user): mixed
    {
        return match (true) {
            $user->isInternalTeamMember() => true,
            $user->isHighTrafficCustomer() => false,
            default => Lottery::odds(1 / 100),
        };
    }
}
```

ويمكنك أيضًا استخدام هذه الإمكانية لجدولة الطرح العام لميزة كانت سابقًا خلف feature flag:

```php
<?php

namespace App\Features;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Config;

class NewApi
{
    /**
     * Run an always-in-memory check before the stored value is retrieved.
     */
    public function before(User $user): mixed
    {
        if (Config::get('features.new-api.disabled')) {
            return $user->isInternalTeamMember();
        }

        if (Carbon::parse(Config::get('features.new-api.rollout-date'))->isPast()) {
            return true;
        }
    }

    // ...
}
```

<a name="in-memory-cache"></a>
### الـ cache داخل الذاكرة

عند فحص ميزة، سينشئ Pennant cache داخل الذاكرة (in-memory) للنتيجة. وإذا كنت تستخدم الـ driver `database`، فهذا يعني أن إعادة فحص الـ feature flag نفسه ضمن طلب (request) واحد لن تؤدي إلى queries إضافية على قاعدة البيانات. كما يضمن ذلك أن تكون نتيجة الميزة متسقة طوال مدة الطلب.

وإذا احتجت إلى تفريغ الـ cache داخل الذاكرة يدويًا، فيمكنك استخدام الدالة `flushCache` التي يوفّرها الـ facade `Feature`:

```php
Feature::flushCache();
```

<a name="scope"></a>
## الـ scope

<a name="specifying-the-scope"></a>
### تحديد الـ scope

كما ذكرنا، تُفحص الميزات عادةً بالنسبة إلى المستخدم المصادَق عليه حاليًا. لكن ذلك قد لا يناسب احتياجاتك دائمًا. لذلك يمكنك تحديد الـ scope الذي تريد فحص ميزة معيّنة بالنسبة إليه عبر الدالة `for` في الـ facade `Feature`:

```php
return Feature::for($user)->active('new-api')
    ? $this->resolveNewApiResponse($request)
    : $this->resolveLegacyApiResponse($request);
```

وبالطبع، لا تقتصر الـ scopes الخاصة بالميزات على «المستخدمين». تخيّل أنك بنيت تجربة فوترة جديدة تطرحها لفرق كاملة بدلًا من مستخدمين أفراد. وربما تريد أن يكون الطرح للفرق الأقدم أبطأ منه للفرق الأحدث. قد يبدو الـ closure الذي يستخرج قيمة الميزة كما يلي:

```php
use App\Models\Team;
use Illuminate\Support\Carbon;
use Illuminate\Support\Lottery;
use Laravel\Pennant\Feature;

Feature::define('billing-v2', function (Team $team) {
    if ($team->created_at->isAfter(new Carbon('1st Jan, 2023'))) {
        return true;
    }

    if ($team->created_at->isAfter(new Carbon('1st Jan, 2019'))) {
        return Lottery::odds(1 / 100);
    }

    return Lottery::odds(1 / 1000);
});
```

ستلاحظ أن الـ closure الذي عرّفناه لا يتوقع `User`، بل يتوقع الـ model `Team`. ولمعرفة ما إذا كانت هذه الميزة مفعّلة لفريق مستخدم ما، ينبغي أن تمرّر الفريق إلى الدالة `for` التي يوفّرها الـ facade `Feature`:

```php
if (Feature::for($user->team)->active('billing-v2')) {
    return redirect('/billing/v2');
}

// ...
```

<a name="global-scope"></a>
### الـ scope العام

لفحص ميزة أو التعامل معها باستخدام scope عام، بغضّ النظر عن مستخرج الـ scope الافتراضي المضبوط، استخدم الدالة `globally`. ويفيد ذلك في الـ feature flags على مستوى التطبيق كله، مثل تفعيل سلوك الصيانة مؤقتًا أو طرح ميزة لكل المستخدمين:

```php
Feature::globally()->active('new-api');

Feature::globally()->activate('new-api');
```

<a name="default-scope"></a>
### الـ scope الافتراضي

يمكنك أيضًا تخصيص الـ scope الافتراضي الذي يستخدمه Pennant لفحص الميزات. فمثلًا، قد تُفحص جميع ميزاتك بالنسبة إلى فريق المستخدم المصادَق عليه حاليًا بدلًا من المستخدم نفسه. وبدلًا من استدعاء `Feature::for($user->team)` في كل مرة تفحص فيها ميزة، يمكنك تحديد الفريق بوصفه الـ scope الافتراضي. وعادةً ما ينبغي فعل ذلك في أحد الـ service providers في تطبيقك:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;
use Laravel\Pennant\Feature;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Feature::resolveScopeUsing(fn ($driver) => Auth::user()?->team);

        // ...
    }
}
```

وإذا لم يُحدَّد scope صراحةً عبر الدالة `for`، فسيستخدم فحص الميزة الآن فريق المستخدم المصادَق عليه حاليًا بوصفه الـ scope الافتراضي:

```php
Feature::active('billing-v2');

// Is now equivalent to...

Feature::for($user->team)->active('billing-v2');
```

<a name="nullable-scope"></a>
### الـ scope القابل لأن يكون null

إذا كان الـ scope الذي تمرّره عند فحص ميزة هو `null`، ولم يكن تعريف الميزة يدعم `null` عبر نوع (type) يقبل `null` أو بتضمين `null` في نوع اتحادي (union type)، فسيُرجع Pennant تلقائيًا `false` قيمةً لنتيجة الميزة.

لذا، إذا كان الـ scope الذي تمرّره إلى ميزة قد يكون `null` وتريد أن يُستدعى مستخرج قيمة الميزة، فعليك مراعاة ذلك في تعريف الميزة. وقد يظهر scope `null` إذا فحصت ميزة داخل أمر Artisan أو job في الـ queue أو route غير مصادَق عليه. وبما أنه لا يوجد عادةً مستخدم مصادَق عليه في هذه السياقات، فسيكون الـ scope الافتراضي `null`.

وإذا كنت لا [تحدد الـ scope الخاص بميزتك صراحةً](#specifying-the-scope) في كل مرة، فعليك التأكد من أن نوع الـ scope «يقبل null» ومعالجة قيمة الـ scope `null` داخل منطق تعريف الميزة:

```php
use App\Models\User;
use Illuminate\Support\Lottery;
use Laravel\Pennant\Feature;

Feature::define('new-api', fn (User $user) => match (true) {// [tl! remove]
Feature::define('new-api', fn (User|null $user) => match (true) {// [tl! add]
    $user === null => true,// [tl! add]
    $user->isInternalTeamMember() => true,
    $user->isHighTrafficCustomer() => false,
    default => Lottery::odds(1 / 100),
});
```

<a name="identifying-scope"></a>
### تعريف الـ scope

تعرف الـ drivers المدمجة للتخزين `array` و`database` في Pennant كيف تخزّن معرّفات الـ scope بالشكل الصحيح لجميع أنواع بيانات PHP وللـ Eloquent models. لكن إذا كان تطبيقك يستخدم driver Pennant من طرف ثالث، فقد لا يعرف ذلك الـ driver كيف يخزّن معرّفًا لـ Eloquent model أو لأنواع مخصصة أخرى في تطبيقك.

ولهذا، يتيح لك Pennant تنسيق قيم الـ scope للتخزين بتنفيذ (implement) الـ contract `FeatureScopeable` على الكائنات (object) في تطبيقك التي تُستخدم بوصفها scopes في Pennant.

فعلى سبيل المثال، تخيّل أنك تستخدم اثنين من الـ drivers المختلفة للميزات في تطبيق واحد: الـ driver المدمج `database` وdriver من طرف ثالث اسمه «Flag Rocket». لا يعرف driver «Flag Rocket» كيف يخزّن Eloquent model، بل يتطلب نسخة (instance) من `FlagRocketUser`. وبتنفيذ الدالة `toFeatureIdentifier` المعرَّفة في الـ contract `FeatureScopeable`، يمكننا تخصيص قيمة الـ scope القابلة للتخزين المقدَّمة إلى كل driver يستخدمه تطبيقنا:

```php
<?php

namespace App\Models;

use FlagRocket\FlagRocketUser;
use Illuminate\Database\Eloquent\Model;
use Laravel\Pennant\Contracts\FeatureScopeable;

class User extends Model implements FeatureScopeable
{
    /**
     * Cast the object to a feature scope identifier for the given driver.
     */
    public function toFeatureIdentifier(string $driver): mixed
    {
        return match($driver) {
            'database' => $this,
            'flag-rocket' => FlagRocketUser::fromId($this->flag_rocket_id),
        };
    }
}
```

<a name="serializing-scope"></a>
### تسلسل الـ scope

افتراضيًا، سيستخدم Pennant الاسم الكامل المؤهَّل لصنف (class) عند تخزين ميزة مرتبطة بـ Eloquent model. وإذا كنت تستخدم بالفعل [خريطة الأنواع متعددة الأشكال (morph map) في Eloquent](/docs/{{version}}/eloquent-relationships#custom-polymorphic-types)، فيمكنك أن تجعل Pennant يستخدمها أيضًا لفصل الميزة المخزَّنة عن بنية تطبيقك.

ولتحقيق ذلك، بعد تعريف خريطة الأنواع متعددة الأشكال في Eloquent داخل service provider، يمكنك استدعاء الدالة `useMorphMap` في الـ facade `Feature`:

```php
use Illuminate\Database\Eloquent\Relations\Relation;
use Laravel\Pennant\Feature;

Relation::enforceMorphMap([
    'post' => 'App\Models\Post',
    'video' => 'App\Models\Video',
]);

Feature::useMorphMap();
```

<a name="rich-feature-values"></a>
## قيم الميزات الغنية

حتى الآن، عرضنا الميزات في الأساس على أنها ذات حالة (state) ثنائية، أي أنها إما «مفعّلة» أو «غير مفعّلة»، لكن Pennant يتيح لك أيضًا تخزين قيم غنية (rich values).

فعلى سبيل المثال، تخيّل أنك تختبر ثلاثة ألوان جديدة لزر «اشترِ الآن» في تطبيقك. وبدلًا من إرجاع `true` أو `false` من تعريف الميزة، يمكنك إرجاع سلسلة نصية (string):

```php
use Illuminate\Support\Arr;
use Laravel\Pennant\Feature;

Feature::define('purchase-button', fn (User $user) => Arr::random([
    'blue-sapphire',
    'seafoam-green',
    'tart-orange',
]));
```

ويمكنك جلب قيمة الميزة `purchase-button` باستخدام الدالة `value`:

```php
$color = Feature::value('purchase-button');
```

كما يسهّل الـ Blade directive المضمَّن في Pennant عرض المحتوى بصورة شرطية بناءً على القيمة الحالية للميزة:

```blade
@feature('purchase-button', 'blue-sapphire')
    <!-- 'blue-sapphire' is active -->
@elsefeature('purchase-button', 'seafoam-green')
    <!-- 'seafoam-green' is active -->
@elsefeature('purchase-button', 'tart-orange')
    <!-- 'tart-orange' is active -->
@endfeature
```

> [!NOTE]
> عند استخدام القيم الغنية، من المهم أن تعرف أن الميزة تُعدّ «مفعّلة» عندما تكون لها أي قيمة غير `false`.

وعند استدعاء الدالة الشرطية [`when`](#conditional-execution)، ستُمرَّر القيمة الغنية للميزة إلى الـ closure الأول:

```php
Feature::when('purchase-button',
    fn ($color) => /* ... */,
    fn () => /* ... */,
);
```

وبالمثل، عند استدعاء الدالة الشرطية `unless`، ستُمرَّر القيمة الغنية للميزة إلى الـ closure الثاني الاختياري:

```php
Feature::unless('purchase-button',
    fn () => /* ... */,
    fn ($color) => /* ... */,
);
```

<a name="retrieving-multiple-features"></a>
## جلب عدة ميزات

تتيح الدالة `values` جلب عدة ميزات لـ scope معيّن:

```php
Feature::values(['billing-v2', 'purchase-button']);

// [
//     'billing-v2' => false,
//     'purchase-button' => 'blue-sapphire',
// ]
```

أو يمكنك استخدام الدالة `all` لجلب قيم جميع الميزات المعرَّفة لـ scope معيّن:

```php
Feature::all();

// [
//     'billing-v2' => false,
//     'purchase-button' => 'blue-sapphire',
//     'site-redesign' => true,
// ]
```

لكن الميزات المبنية على الأصناف (class) تُسجَّل ديناميكيًا ولا يعرفها Pennant حتى تُفحص صراحةً. وهذا يعني أن الميزات المبنية على الأصناف في تطبيقك قد لا تظهر في النتائج التي تُرجعها الدالة `all` إذا لم تُفحص بعد خلال الطلب (request) الحالي.

وإذا أردت التأكد من تضمين أصناف الميزات دائمًا عند استخدام الدالة `all`، فيمكنك استخدام إمكانيات اكتشاف الميزات (feature discovery) في Pennant. وللبدء، استدعِ الدالة `discover` في أحد الـ service providers في تطبيقك:

```php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Laravel\Pennant\Feature;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Feature::discover();

        // ...
    }
}
```

ستسجّل الدالة `discover` جميع أصناف الميزات الموجودة في المجلد `app/Features` في تطبيقك. وستضم الدالة `all` هذه الأصناف الآن في نتائجها، سواء فُحصت خلال الطلب الحالي أم لا:

```php
Feature::all();

// [
//     'App\Features\NewApi' => true,
//     'billing-v2' => false,
//     'purchase-button' => 'blue-sapphire',
//     'site-redesign' => true,
// ]
```

<a name="eager-loading"></a>
## الـ eager loading

رغم أن Pennant يحتفظ بـ cache داخل الذاكرة لجميع الميزات المستخرجة ضمن طلب (request) واحد، فقد تظل تواجه مشكلات في الأداء. ولتخفيف ذلك، يتيح Pennant تحميل قيم الميزات بأسلوب eager.

ولتوضيح ذلك، تخيّل أننا نفحص ما إذا كانت ميزة مفعّلة داخل حلقة تكرارية:

```php
use Laravel\Pennant\Feature;

foreach ($users as $user) {
    if (Feature::for($user)->active('notifications-beta')) {
        $user->notify(new RegistrationSuccess);
    }
}
```

بافتراض أننا نستخدم الـ driver الخاص بقاعدة البيانات، ستنفّذ هذه الشيفرة query على قاعدة البيانات لكل مستخدم في الحلقة، أي ربما مئات الـ queries. لكن باستخدام الدالة `load` في Pennant، يمكننا إزالة هذا الاختناق المحتمل في الأداء بتحميل قيم الميزات بأسلوب eager لـ collection من المستخدمين أو الـ scopes:

```php
Feature::for($users)->load(['notifications-beta']);

foreach ($users as $user) {
    if (Feature::for($user)->active('notifications-beta')) {
        $user->notify(new RegistrationSuccess);
    }
}
```

ولتحميل قيم الميزات فقط عندما لا تكون محمَّلة بعد، يمكنك استخدام الدالة `loadMissing`:

```php
Feature::for($users)->loadMissing([
    'new-api',
    'purchase-button',
    'notifications-beta',
]);
```

ويمكنك تحميل جميع الميزات المعرَّفة باستخدام الدالة `loadAll`:

```php
Feature::for($users)->loadAll();
```

<a name="updating-values"></a>
## تحديث القيم

عندما تُستخرج قيمة ميزة للمرة الأولى، يخزّن الـ driver الأساسي النتيجة في التخزين. وكثيرًا ما يكون ذلك ضروريًا لضمان تجربة متسقة لمستخدميك عبر الطلبات (request). لكنك قد ترغب أحيانًا في تحديث القيمة المخزَّنة للميزة يدويًا.

ولتحقيق ذلك، يمكنك استخدام الدالتين `activate` و`deactivate` لتبديل الميزة إلى حالة «التشغيل» أو «الإيقاف»:

```php
use Laravel\Pennant\Feature;

// Activate the feature for the default scope...
Feature::activate('new-api');

// Deactivate the feature for the given scope...
Feature::for($user->team)->deactivate('billing-v2');
```

ويمكنك أيضًا تعيين قيمة غنية للميزة يدويًا بتمرير وسيط (argument) ثانٍ إلى الدالة `activate`:

```php
Feature::activate('purchase-button', 'seafoam-green');
```

ولتوجيه Pennant إلى نسيان القيمة المخزَّنة لميزة ما، يمكنك استخدام الدالة `forget`. وعند فحص الميزة مرة أخرى، سيستخرج Pennant قيمتها من تعريف الميزة:

```php
Feature::forget('purchase-button');
```

<a name="bulk-updates"></a>
### التحديثات الجماعية

لتحديث قيم الميزات المخزَّنة جماعيًا، يمكنك استخدام الدالتين `activateForEveryone` و`deactivateForEveryone`.

فعلى سبيل المثال، تخيّل أنك صرت واثقًا من استقرار الميزة `new-api` وانتهيت إلى أفضل لون للزر `'purchase-button'` في مسار الدفع (checkout) لديك، فيمكنك تحديث القيمة المخزَّنة لجميع المستخدمين وفقًا لذلك:

```php
use Laravel\Pennant\Feature;

Feature::activateForEveryone('new-api');

Feature::activateForEveryone('purchase-button', 'seafoam-green');
```

وبدلًا من ذلك، يمكنك تعطيل الميزة لجميع المستخدمين:

```php
Feature::deactivateForEveryone('new-api');
```

> [!NOTE]
> سيحدّث ذلك فقط قيم الميزات المستخرجة التي خزّنها driver التخزين في Pennant. وستحتاج أيضًا إلى تحديث تعريف الميزة في تطبيقك.

<a name="purging-features"></a>
### إزالة الميزات

قد يكون من المفيد أحيانًا إزالة ميزة كاملة من التخزين (purge). وغالبًا ما يلزم ذلك إذا أزلت الميزة من تطبيقك، أو أجريت تعديلات على تعريف الميزة تريد طرحها لجميع المستخدمين.

يمكنك إزالة جميع القيم المخزَّنة لميزة ما باستخدام الدالة `purge`:

```php
// Purging a single feature...
Feature::purge('new-api');

// Purging multiple features...
Feature::purge(['new-api', 'purchase-button']);
```

وإذا أردت إزالة _جميع_ الميزات من التخزين، فيمكنك استدعاء الدالة `purge` دون أي وسائط (argument):

```php
Feature::purge();
```

ولأن إزالة الميزات قد يكون مفيدًا ضمن خط النشر (deployment pipeline) الخاص بتطبيقك، يتضمن Pennant أمر Artisan المسمى `pennant:purge` الذي يزيل الميزات المحددة من التخزين:

```shell
php artisan pennant:purge new-api

php artisan pennant:purge new-api purchase-button
```

ويمكنك أيضًا إزالة جميع الميزات _باستثناء_ الميزات الواردة في قائمة معيّنة. فمثلًا، تخيّل أنك تريد إزالة جميع الميزات مع الإبقاء على قيم الميزتين «new-api» و«purchase-button» في التخزين. ولتحقيق ذلك، يمكنك تمرير أسماء هاتين الميزتين إلى الخيار `--except`:

```shell
php artisan pennant:purge --except=new-api --except=purchase-button
```

وللتسهيل، يدعم الأمر `pennant:purge` أيضًا خيار سطر الأوامر (flag) `--except-registered`. يشير هذا الخيار إلى أنه ينبغي إزالة جميع الميزات باستثناء تلك المسجَّلة صراحةً في service provider:

```shell
php artisan pennant:purge --except-registered
```

<a name="testing"></a>
## الاختبار

عند اختبار الشيفرة التي تتعامل مع الـ feature flags، فإن أسهل طريقة للتحكم في القيمة التي يُرجعها الـ feature flag في اختباراتك هي إعادة تعريف الميزة ببساطة. فعلى سبيل المثال، تخيّل أن لديك الميزة التالية معرَّفة في أحد الـ service providers في تطبيقك:

```php
use Illuminate\Support\Arr;
use Laravel\Pennant\Feature;

Feature::define('purchase-button', fn () => Arr::random([
    'blue-sapphire',
    'seafoam-green',
    'tart-orange',
]));
```

ولتعديل القيمة التي تُرجعها الميزة في اختباراتك، يمكنك إعادة تعريف الميزة في بداية الاختبار. وسينجح الاختبار التالي دائمًا، رغم أن تنفيذ `Arr::random()` لا يزال موجودًا في الـ service provider:

```php tab=Pest
use Laravel\Pennant\Feature;

test('it can control feature values', function () {
    Feature::define('purchase-button', 'seafoam-green');

    expect(Feature::value('purchase-button'))->toBe('seafoam-green');
});
```

```php tab=PHPUnit
use Laravel\Pennant\Feature;

public function test_it_can_control_feature_values()
{
    Feature::define('purchase-button', 'seafoam-green');

    $this->assertSame('seafoam-green', Feature::value('purchase-button'));
}
```

ويمكن استخدام الأسلوب نفسه للميزات المبنية على الأصناف (class):

```php tab=Pest
use Laravel\Pennant\Feature;

test('it can control feature values', function () {
    Feature::define(NewApi::class, true);

    expect(Feature::value(NewApi::class))->toBeTrue();
});
```

```php tab=PHPUnit
use App\Features\NewApi;
use Laravel\Pennant\Feature;

public function test_it_can_control_feature_values()
{
    Feature::define(NewApi::class, true);

    $this->assertTrue(Feature::value(NewApi::class));
}
```

وإذا كانت ميزتك تُرجع نسخة (instance) من `Lottery`، فهناك عدد من [الـ helpers المفيدة المتاحة للاختبار](/docs/{{version}}/helpers#testing-lotteries).

<a name="store-configuration"></a>
#### إعدادات المخزن

يمكنك ضبط المخزن الذي سيستخدمه Pennant أثناء الاختبار بتعريف متغير البيئة (environment variable) `PENNANT_STORE` في الملف `phpunit.xml` الخاص بتطبيقك:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit colors="true">
    <!-- ... -->
    <php>
        <env name="PENNANT_STORE" value="array"/>
        <!-- ... -->
    </php>
</phpunit>
```

<a name="adding-custom-pennant-drivers"></a>
## إضافة drivers مخصصة إلى Pennant

<a name="implementing-the-driver"></a>
#### تنفيذ الـ driver

إذا لم يناسب أي من الـ drivers الموجودة للتخزين في Pennant احتياجات تطبيقك، فيمكنك كتابة driver تخزين خاص بك. ينبغي أن ينفّذ (implement) الـ driver المخصص لديك الواجهة `Laravel\Pennant\Contracts\Driver`:

```php
<?php

namespace App\Extensions;

use Laravel\Pennant\Contracts\Driver;

class RedisFeatureDriver implements Driver
{
    public function define(string $feature, callable $resolver): void {}
    public function defined(): array {}
    public function getAll(array $features): array {}
    public function get(string $feature, mixed $scope): mixed {}
    public function set(string $feature, mixed $scope, mixed $value): void {}
    public function setForAllScopes(string $feature, mixed $value): void {}
    public function delete(string $feature, mixed $scope): void {}
    public function purge(array|null $features): void {}
}
```

والآن، كل ما علينا هو تنفيذ كل من هذه الدوال باستخدام اتصال Redis. وللاطلاع على مثال لكيفية تنفيذ كل من هذه الدوال، ألقِ نظرة على `Laravel\Pennant\Drivers\DatabaseDriver` في [الشيفرة المصدرية لـ Pennant](https://github.com/laravel/pennant/blob/1.x/src/Drivers/DatabaseDriver.php)

> [!NOTE]
> لا يأتي Laravel مع مجلد مخصص لاحتواء امتداداتك. ولك حرية وضعها في أي مكان تشاء. في هذا المثال، أنشأنا مجلد `Extensions` ليضم `RedisFeatureDriver`.

<a name="registering-the-driver"></a>
#### تسجيل الـ driver

بعد تنفيذ (implement) الـ driver، تكون جاهزًا لتسجيله في Laravel. ولإضافة drivers إضافية إلى Pennant، يمكنك استخدام الدالة `extend` التي يوفّرها الـ facade `Feature`. وينبغي أن تستدعي الدالة `extend` من الدالة `boot` في أحد [الـ service providers](/docs/{{version}}/providers) في تطبيقك:

```php
<?php

namespace App\Providers;

use App\Extensions\RedisFeatureDriver;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\ServiceProvider;
use Laravel\Pennant\Feature;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Feature::extend('redis', function (Application $app) {
            return new RedisFeatureDriver($app->make('redis'), $app->make('events'), []);
        });
    }
}
```

وبعد تسجيل الـ driver، يمكنك استخدام الـ driver `redis` في ملف الإعدادات `config/pennant.php` الخاص بتطبيقك:

```php
'stores' => [

    'redis' => [
        'driver' => 'redis',
        'connection' => null,
    ],

    // ...

],
```

<a name="defining-features-externally"></a>
### تعريف الميزات خارجيًا

إذا كان الـ driver wrapper حول منصة feature flags من طرف ثالث، فمن المرجح أنك ستعرّف الميزات على تلك المنصة بدلًا من استخدام الدالة `Feature::define` في Pennant. وفي هذه الحالة، ينبغي أن ينفّذ (implement) الـ driver المخصص الواجهة `Laravel\Pennant\Contracts\DefinesFeaturesExternally`:

```php
<?php

namespace App\Extensions;

use Laravel\Pennant\Contracts\Driver;
use Laravel\Pennant\Contracts\DefinesFeaturesExternally;

class FeatureFlagServiceDriver implements Driver, DefinesFeaturesExternally
{
    /**
     * Get the features defined for the given scope.
     */
    public function definedFeaturesForScope(mixed $scope): array {}

    /* ... */
}
```

ينبغي أن تُرجع الدالة `definedFeaturesForScope` قائمة بأسماء الميزات المعرَّفة للـ scope المقدَّم.

<a name="events"></a>
## الأحداث

يعمل Pennant dispatch لمجموعة متنوعة من الأحداث (event) التي قد تفيد في تتبّع الـ feature flags في أنحاء تطبيقك.

### `Laravel\Pennant\Events\FeatureRetrieved`

يُعمل dispatch لهذا الحدث (event) كلما [فُحصت ميزة](#checking-features). وقد يفيد هذا الحدث في إنشاء مقاييس وتتبّعها لاستخدام feature flag في أنحاء تطبيقك.

### `Laravel\Pennant\Events\FeatureResolved`

يُعمل dispatch لهذا الحدث (event) عند استخراج قيمة ميزة لأول مرة لـ scope معيّن.

### `Laravel\Pennant\Events\UnknownFeatureResolved`

يُعمل dispatch لهذا الحدث (event) عند استخراج ميزة غير معروفة لأول مرة لـ scope معيّن. وقد يفيد الاستماع إلى هذا الحدث إذا كنت قد نويت إزالة feature flag لكنك تركت عن غير قصد إشارات متفرقة إليه في أنحاء تطبيقك:

```php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Laravel\Pennant\Events\UnknownFeatureResolved;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Event::listen(function (UnknownFeatureResolved $event) {
            Log::error("Resolving unknown feature [{$event->feature}].");
        });
    }
}
```

### `Laravel\Pennant\Events\DynamicallyRegisteringFeatureClass`

يُعمل dispatch لهذا الحدث (event) عندما تُفحص [ميزة مبنية على صنف (class)](#class-based-features) ديناميكيًا لأول مرة خلال طلب (request).

### `Laravel\Pennant\Events\UnexpectedNullScopeEncountered`

يُعمل dispatch لهذا الحدث (event) عندما يُمرَّر scope `null` إلى تعريف ميزة [لا يدعم null](#nullable-scope).

يُعالَج هذا الوضع بسلاسة وستُرجع الميزة `false`. لكن إذا أردت الاستغناء عن هذا السلوك الافتراضي السلس الخاص بالميزة، فيمكنك تسجيل listener لهذا الحدث في الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Log;
use Laravel\Pennant\Events\UnexpectedNullScopeEncountered;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(UnexpectedNullScopeEncountered::class, fn () => abort(500));
}
```

### `Laravel\Pennant\Events\FeatureUpdated`

يُعمل dispatch لهذا الحدث (event) عند تحديث ميزة لـ scope معيّن، وعادةً ما يكون ذلك باستدعاء `activate` أو `deactivate`.

### `Laravel\Pennant\Events\FeatureUpdatedForAllScopes`

يُعمل dispatch لهذا الحدث (event) عند تحديث ميزة لجميع الـ scopes، وعادةً ما يكون ذلك باستدعاء `activateForEveryone` أو `deactivateForEveryone`.

### `Laravel\Pennant\Events\FeatureDeleted`

يُعمل dispatch لهذا الحدث (event) عند حذف ميزة لـ scope معيّن، وعادةً ما يكون ذلك باستدعاء `forget`.

### `Laravel\Pennant\Events\FeaturesPurged`

يُعمل dispatch لهذا الحدث (event) عند إزالة ميزات محددة.

### `Laravel\Pennant\Events\AllFeaturesPurged`

يُعمل dispatch لهذا الحدث (event) عند إزالة جميع الميزات.
