# Laravel Pennant

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
- [تعريف الميزات](#defining-features)
    - [الميزات المبنية على الأصناف](#class-based-features)
- [فحص الميزات](#checking-features)
    - [التنفيذ الشرطي](#conditional-execution)
    - [السمة (Trait) `HasFeatures`](#the-has-features-trait)
    - [توجيه Blade](#blade-directive)
    - [البرمجيات الوسيطة](#middleware)
    - [اعتراض فحوصات الميزات](#intercepting-feature-checks)
    - [ذاكرة التخزين المؤقت داخل الذاكرة](#in-memory-cache)
- [النطاق](#scope)
    - [تحديد النطاق](#specifying-the-scope)
    - [النطاق العام](#global-scope)
    - [النطاق الافتراضي](#default-scope)
    - [النطاق القابل لأن يكون null](#nullable-scope)
    - [تعريف النطاق](#identifying-scope)
    - [تسلسل النطاق](#serializing-scope)
- [قيم الميزات الغنية](#rich-feature-values)
- [جلب عدة ميزات](#retrieving-multiple-features)
- [التحميل المبكر](#eager-loading)
- [تحديث القيم](#updating-values)
    - [التحديثات الجماعية](#bulk-updates)
    - [إزالة الميزات](#purging-features)
- [الاختبار](#testing)
- [إضافة مشغّلات Pennant مخصصة](#adding-custom-pennant-drivers)
    - [تنفيذ المشغّل](#implementing-the-driver)
    - [تسجيل المشغّل](#registering-the-driver)
    - [تعريف الميزات خارجيًا](#defining-features-externally)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

[Laravel Pennant](https://github.com/laravel/pennant) حزمة بسيطة وخفيفة الوزن لأعلام الميزات (feature flags)، بلا أي تعقيدات زائدة. تتيح لك أعلام الميزات طرح ميزات التطبيق الجديدة تدريجيًا بثقة، واختبار تصاميم الواجهات الجديدة اختبار A/B، ودعم استراتيجية التطوير القائمة على الفرع الرئيسي (trunk-based development)، وغير ذلك الكثير.

<a name="installation"></a>
## التثبيت

أولًا، ثبّت Pennant في مشروعك باستخدام مدير الحزم Composer:

```shell
composer require laravel/pennant
```

بعد ذلك، عليك نشر ملفات إعدادات Pennant وملفات التهجير (migration) الخاصة به باستخدام أمر Artisan المسمى `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Pennant\PennantServiceProvider"
```

وأخيرًا، عليك تشغيل تهجيرات قاعدة بيانات تطبيقك. سيُنشئ ذلك الجدول `features` الذي يستخدمه Pennant لتشغيل مشغّل `database`:

```shell
php artisan migrate
```

<a name="configuration"></a>
## الإعدادات

بعد نشر ملفات Pennant، سيكون ملف الإعدادات الخاص به في `config/pennant.php`. يتيح لك هذا الملف تحديد آلية التخزين الافتراضية التي يستخدمها Pennant لتخزين القيم المستخرجة لأعلام الميزات.

يدعم Pennant تخزين القيم المستخرجة لأعلام الميزات في مصفوفة داخل الذاكرة عبر المشغّل (driver) `array`. أو يمكنه تخزينها بصورة دائمة في قاعدة بيانات علائقية عبر المشغّل `database`، وهو آلية التخزين الافتراضية في Pennant.

<a name="defining-features"></a>
## تعريف الميزات

لتعريف ميزة، يمكنك استخدام التابع `define` الذي توفّره الواجهة الساكنة (facade) `Feature`. ستحتاج إلى تزويده باسم للميزة، وبدالة مغلقة (closure) تُستدعى لاستخراج القيمة الأولية للميزة.

عادةً، تُعرَّف الميزات في مزوّد خدمة (service provider) باستخدام الواجهة الساكنة `Feature`. وتتلقى الدالة المغلقة «النطاق» (scope) الخاص بفحص الميزة. وغالبًا ما يكون النطاق هو المستخدم المصادَق عليه حاليًا. في هذا المثال، سنعرّف ميزة لطرح واجهة API جديدة تدريجيًا على مستخدمي تطبيقنا:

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

- يجب أن يستخدم جميع أعضاء الفريق الداخلي واجهة API الجديدة.
- يجب ألا يستخدم أي عملاء ذوي حركة مرور عالية واجهة API الجديدة.
- وفيما عدا ذلك، تُسند الميزة عشوائيًا إلى المستخدمين باحتمال 1 من 100 أن تكون مفعّلة.

عند فحص الميزة `new-api` لأول مرة لمستخدم معيّن، يخزّن مشغّل التخزين نتيجة الدالة المغلقة. وفي المرة التالية التي تُفحص فيها الميزة للمستخدم نفسه، تُجلب القيمة من التخزين ولا تُستدعى الدالة المغلقة.

وللتسهيل، إذا كان تعريف الميزة يُرجع يانصيبًا (lottery) فقط، فيمكنك حذف الدالة المغلقة تمامًا:

    Feature::define('site-redesign', Lottery::odds(1, 1000));

<a name="class-based-features"></a>
### الميزات المبنية على الأصناف

يتيح لك Pennant أيضًا تعريف ميزات مبنية على الأصناف. وخلافًا لتعريفات الميزات المبنية على الدوال المغلقة، لا حاجة إلى تسجيل الميزة المبنية على صنف في مزوّد خدمة. ولإنشاء ميزة مبنية على صنف، يمكنك استدعاء أمر Artisan المسمى `pennant:feature`. افتراضيًا، سيوضع صنف الميزة في المجلد `app/Features` في تطبيقك:

```shell
php artisan pennant:feature NewApi
```

عند كتابة صنف ميزة، تحتاج فقط إلى تعريف التابع `resolve`، الذي يُستدعى لاستخراج القيمة الأولية للميزة لنطاق معيّن. ومرة أخرى، يكون النطاق عادةً هو المستخدم المصادَق عليه حاليًا:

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

وإذا أردت استخراج نسخة من ميزة مبنية على صنف يدويًا، فيمكنك استدعاء التابع `instance` على الواجهة الساكنة `Feature`:

```php
use App\Features\NewApi;
use Laravel\Pennant\Feature;

$instance = Feature::instance(NewApi::class);
```

> [!NOTE]
> تُستخرج أصناف الميزات عبر [الحاوية (container)](/docs/{{version}}/container)، لذا يمكنك حقن التبعيات في الدالة البانية (constructor) لصنف الميزة عند الحاجة.

#### تخصيص اسم الميزة المخزَّن

افتراضيًا، سيخزّن Pennant الاسم الكامل المؤهَّل (fully qualified) لصنف الميزة. وإذا أردت فصل اسم الميزة المخزَّن عن البنية الداخلية لتطبيقك، فيمكنك إضافة سمة PHP (attribute) `Name` إلى صنف الميزة. وستُخزَّن قيمة هذه السمة بدلًا من اسم الصنف:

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

لمعرفة ما إذا كانت ميزة مفعّلة، يمكنك استخدام التابع `active` على الواجهة الساكنة `Feature`. افتراضيًا، تُفحص الميزات بالنسبة إلى المستخدم المصادَق عليه حاليًا:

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

ورغم أن الميزات تُفحص افتراضيًا بالنسبة إلى المستخدم المصادَق عليه حاليًا، يمكنك بسهولة فحص الميزة بالنسبة إلى مستخدم آخر أو [نطاق](#scope) آخر. ولتحقيق ذلك، استخدم التابع `for` الذي توفّره الواجهة الساكنة `Feature`:

```php
return Feature::for($user)->active('new-api')
    ? $this->resolveNewApiResponse($request)
    : $this->resolveLegacyApiResponse($request);
```

ويوفّر Pennant أيضًا بعض التوابع المريحة الإضافية التي قد تفيدك عند تحديد ما إذا كانت الميزة مفعّلة أم لا:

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
> عند استخدام Pennant خارج سياق HTTP، كما في أمر Artisan أو مهمة (job) في قائمة الانتظار، ينبغي عادةً أن [تحدد نطاق الميزة صراحةً](#specifying-the-scope). وبدلًا من ذلك، يمكنك تعريف [نطاق افتراضي](#default-scope) يراعي سياقات HTTP المصادَق عليها والسياقات غير المصادَق عليها معًا.

<a name="checking-class-based-features"></a>
#### فحص الميزات المبنية على الأصناف

بالنسبة إلى الميزات المبنية على الأصناف، ينبغي أن تمرّر اسم الصنف عند فحص الميزة:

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

يمكن استخدام التابع `when` لتنفيذ دالة مغلقة معيّنة بصورة سلسة (fluent) إذا كانت الميزة مفعّلة. وبالإضافة إلى ذلك، يمكن تمرير دالة مغلقة ثانية تُنفَّذ إذا كانت الميزة غير مفعّلة:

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

ويعمل التابع `unless` عكس التابع `when`، إذ ينفّذ الدالة المغلقة الأولى إذا كانت الميزة غير مفعّلة:

```php
return Feature::unless(NewApi::class,
    fn () => $this->resolveLegacyApiResponse($request),
    fn () => $this->resolveNewApiResponse($request),
);
```

<a name="the-has-features-trait"></a>
### السمة (Trait) `HasFeatures`

يمكن إضافة السمة (trait) `HasFeatures` الخاصة بـPennant إلى النموذج `User` في تطبيقك (أو أي نموذج آخر له ميزات)، لتوفير طريقة سلسة ومريحة لفحص الميزات مباشرةً من النموذج:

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

وبعد إضافة السمة (trait) إلى نموذجك، يمكنك بسهولة فحص الميزات باستدعاء التابع `features`:

```php
if ($user->features()->active('new-api')) {
    // ...
}
```

وبالطبع، يتيح لك التابع `features` الوصول إلى كثير من التوابع المريحة الأخرى للتعامل مع الميزات:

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
### توجيه Blade

لجعل فحص الميزات في Blade تجربة سلسة، يوفّر Pennant التوجيهين (directives) `@feature` و`@featureany`:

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
### البرمجيات الوسيطة

يتضمن Pennant أيضًا [برمجية وسيطة (middleware)](/docs/{{version}}/middleware) يمكن استخدامها للتحقق من أن المستخدم المصادَق عليه حاليًا يملك حق الوصول إلى ميزة ما قبل استدعاء المسار (route) أصلًا. يمكنك إسناد البرمجية الوسيطة إلى مسار وتحديد الميزات المطلوبة للوصول إليه. وإذا كانت أي من الميزات المحددة غير مفعّلة للمستخدم المصادَق عليه حاليًا، فسيُرجع المسار استجابة HTTP برمز `400 Bad Request`. ويمكن تمرير عدة ميزات إلى التابع الساكن `using`.

```php
use Illuminate\Support\Facades\Route;
use Laravel\Pennant\Middleware\EnsureFeaturesAreActive;

Route::get('/api/servers', function () {
    // ...
})->middleware(EnsureFeaturesAreActive::using('new-api', 'servers-api'));
```

<a name="customizing-the-response"></a>
#### تخصيص الاستجابة

إذا أردت تخصيص الاستجابة التي تُرجعها البرمجية الوسيطة عندما تكون إحدى الميزات المدرجة غير مفعّلة، فيمكنك استخدام التابع `whenInactive` الذي توفّره البرمجية الوسيطة `EnsureFeaturesAreActive`. وعادةً ما ينبغي استدعاء هذا التابع داخل التابع `boot` في أحد مزوّدي الخدمات في تطبيقك:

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

قد يكون من المفيد أحيانًا إجراء بعض الفحوصات داخل الذاكرة قبل جلب القيمة المخزَّنة لميزة معيّنة. تخيّل أنك تطوّر واجهة API جديدة خلف علم ميزة، وتريد القدرة على تعطيلها دون فقدان أي من القيم المستخرجة للميزة في التخزين. فإذا لاحظت خطأً في واجهة API الجديدة، يمكنك بسهولة تعطيلها للجميع باستثناء أعضاء الفريق الداخلي، ثم إصلاح الخطأ، ثم إعادة تفعيل واجهة API الجديدة للمستخدمين الذين كانوا يملكون حق الوصول إلى الميزة سابقًا.

يمكنك تحقيق ذلك عبر التابع `before` في [الميزة المبنية على صنف](#class-based-features). عند وجوده، يُشغَّل التابع `before` دائمًا داخل الذاكرة قبل جلب القيمة من التخزين. وإذا أرجع التابع قيمة غير `null`، فستُستخدم بدلًا من القيمة المخزَّنة للميزة طوال مدة الطلب:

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

ويمكنك أيضًا استخدام هذه الإمكانية لجدولة الطرح العام لميزة كانت سابقًا خلف علم ميزة:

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
### ذاكرة التخزين المؤقت داخل الذاكرة

عند فحص ميزة، سينشئ Pennant ذاكرة تخزين مؤقت داخل الذاكرة (in-memory) للنتيجة. وإذا كنت تستخدم المشغّل `database`، فهذا يعني أن إعادة فحص علم الميزة نفسه ضمن طلب واحد لن تؤدي إلى استعلامات إضافية على قاعدة البيانات. كما يضمن ذلك أن تكون نتيجة الميزة متسقة طوال مدة الطلب.

وإذا احتجت إلى تفريغ ذاكرة التخزين المؤقت داخل الذاكرة يدويًا، فيمكنك استخدام التابع `flushCache` الذي توفّره الواجهة الساكنة `Feature`:

```php
Feature::flushCache();
```

<a name="scope"></a>
## النطاق

<a name="specifying-the-scope"></a>
### تحديد النطاق

كما ذكرنا، تُفحص الميزات عادةً بالنسبة إلى المستخدم المصادَق عليه حاليًا. لكن ذلك قد لا يناسب احتياجاتك دائمًا. لذلك يمكنك تحديد النطاق الذي تريد فحص ميزة معيّنة بالنسبة إليه عبر التابع `for` في الواجهة الساكنة `Feature`:

```php
return Feature::for($user)->active('new-api')
    ? $this->resolveNewApiResponse($request)
    : $this->resolveLegacyApiResponse($request);
```

وبالطبع، لا تقتصر نطاقات الميزات على «المستخدمين». تخيّل أنك بنيت تجربة فوترة جديدة تطرحها لفرق كاملة بدلًا من مستخدمين أفراد. وربما تريد أن يكون الطرح للفرق الأقدم أبطأ منه للفرق الأحدث. قد تبدو الدالة المغلقة التي تستخرج قيمة الميزة كما يلي:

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

ستلاحظ أن الدالة المغلقة التي عرّفناها لا تتوقع `User`، بل تتوقع نموذج `Team`. ولمعرفة ما إذا كانت هذه الميزة مفعّلة لفريق مستخدم ما، ينبغي أن تمرّر الفريق إلى التابع `for` الذي توفّره الواجهة الساكنة `Feature`:

```php
if (Feature::for($user->team)->active('billing-v2')) {
    return redirect('/billing/v2');
}

// ...
```

<a name="global-scope"></a>
### النطاق العام

لفحص ميزة أو التعامل معها باستخدام نطاق عام، بغضّ النظر عن مستخرج النطاق الافتراضي المضبوط، استخدم التابع `globally`. ويفيد ذلك في أعلام الميزات على مستوى التطبيق كله، مثل تفعيل سلوك الصيانة مؤقتًا أو طرح ميزة لكل المستخدمين:

```php
Feature::globally()->active('new-api');

Feature::globally()->activate('new-api');
```

<a name="default-scope"></a>
### النطاق الافتراضي

يمكنك أيضًا تخصيص النطاق الافتراضي الذي يستخدمه Pennant لفحص الميزات. فمثلًا، قد تُفحص جميع ميزاتك بالنسبة إلى فريق المستخدم المصادَق عليه حاليًا بدلًا من المستخدم نفسه. وبدلًا من استدعاء `Feature::for($user->team)` في كل مرة تفحص فيها ميزة، يمكنك تحديد الفريق نطاقًا افتراضيًا. وعادةً ما ينبغي فعل ذلك في أحد مزوّدي الخدمات في تطبيقك:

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

وإذا لم يُحدَّد نطاق صراحةً عبر التابع `for`، فسيستخدم فحص الميزة الآن فريق المستخدم المصادَق عليه حاليًا نطاقًا افتراضيًا:

```php
Feature::active('billing-v2');

// Is now equivalent to...

Feature::for($user->team)->active('billing-v2');
```

<a name="nullable-scope"></a>
### النطاق القابل لأن يكون null

إذا كان النطاق الذي تمرّره عند فحص ميزة هو `null`، ولم يكن تعريف الميزة يدعم `null` عبر نوع يقبل `null` أو بتضمين `null` في نوع اتحادي (union type)، فسيُرجع Pennant تلقائيًا `false` قيمةً لنتيجة الميزة.

لذا، إذا كان النطاق الذي تمرّره إلى ميزة قد يكون `null` وتريد أن يُستدعى مستخرج قيمة الميزة، فعليك مراعاة ذلك في تعريف الميزة. وقد يظهر نطاق `null` إذا فحصت ميزة داخل أمر Artisan أو مهمة في قائمة الانتظار أو مسار غير مصادَق عليه. وبما أنه لا يوجد عادةً مستخدم مصادَق عليه في هذه السياقات، فسيكون النطاق الافتراضي `null`.

وإذا كنت لا [تحدد نطاق الميزة صراحةً](#specifying-the-scope) في كل مرة، فعليك التأكد من أن نوع النطاق «يقبل null» ومعالجة قيمة النطاق `null` داخل منطق تعريف الميزة:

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
### تعريف النطاق

يعرف مشغّلا التخزين المدمجان `array` و`database` في Pennant كيف يخزّنان معرّفات النطاق بالشكل الصحيح لجميع أنواع بيانات PHP ولنماذج Eloquent. لكن إذا كان تطبيقك يستخدم مشغّل Pennant من طرف ثالث، فقد لا يعرف ذلك المشغّل كيف يخزّن معرّفًا لنموذج Eloquent أو لأنواع مخصصة أخرى في تطبيقك.

ولهذا، يتيح لك Pennant تنسيق قيم النطاق للتخزين بتنفيذ العقد (contract) `FeatureScopeable` في الكائنات التي تُستخدم نطاقاتٍ في Pennant داخل تطبيقك.

فعلى سبيل المثال، تخيّل أنك تستخدم مشغّلين مختلفين للميزات في تطبيق واحد: المشغّل المدمج `database` ومشغّلًا من طرف ثالث اسمه «Flag Rocket». لا يعرف مشغّل «Flag Rocket» كيف يخزّن نموذج Eloquent، بل يتطلب نسخة من `FlagRocketUser`. وبتنفيذ التابع `toFeatureIdentifier` المعرَّف في العقد `FeatureScopeable`، يمكننا تخصيص قيمة النطاق القابلة للتخزين المقدَّمة إلى كل مشغّل يستخدمه تطبيقنا:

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
### تسلسل النطاق

افتراضيًا، سيستخدم Pennant الاسم الكامل المؤهَّل للصنف عند تخزين ميزة مرتبطة بنموذج Eloquent. وإذا كنت تستخدم بالفعل [خريطة الأنواع متعددة الأشكال (morph map) في Eloquent](/docs/{{version}}/eloquent-relationships#custom-polymorphic-types)، فيمكنك أن تجعل Pennant يستخدمها أيضًا لفصل الميزة المخزَّنة عن بنية تطبيقك.

ولتحقيق ذلك، بعد تعريف خريطة الأنواع متعددة الأشكال في Eloquent داخل مزوّد خدمة، يمكنك استدعاء التابع `useMorphMap` في الواجهة الساكنة `Feature`:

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

حتى الآن، عرضنا الميزات في الأساس على أنها ذات حالة ثنائية، أي أنها إما «مفعّلة» أو «غير مفعّلة»، لكن Pennant يتيح لك أيضًا تخزين قيم غنية (rich values).

فعلى سبيل المثال، تخيّل أنك تختبر ثلاثة ألوان جديدة لزر «اشترِ الآن» في تطبيقك. وبدلًا من إرجاع `true` أو `false` من تعريف الميزة، يمكنك إرجاع سلسلة نصية:

```php
use Illuminate\Support\Arr;
use Laravel\Pennant\Feature;

Feature::define('purchase-button', fn (User $user) => Arr::random([
    'blue-sapphire',
    'seafoam-green',
    'tart-orange',
]));
```

ويمكنك جلب قيمة الميزة `purchase-button` باستخدام التابع `value`:

```php
$color = Feature::value('purchase-button');
```

كما يسهّل توجيه Blade المضمَّن في Pennant عرض المحتوى بصورة شرطية بناءً على القيمة الحالية للميزة:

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

وعند استدعاء التابع الشرطي [`when`](#conditional-execution)، ستُمرَّر القيمة الغنية للميزة إلى الدالة المغلقة الأولى:

```php
Feature::when('purchase-button',
    fn ($color) => /* ... */,
    fn () => /* ... */,
);
```

وبالمثل، عند استدعاء التابع الشرطي `unless`، ستُمرَّر القيمة الغنية للميزة إلى الدالة المغلقة الثانية الاختيارية:

```php
Feature::unless('purchase-button',
    fn () => /* ... */,
    fn ($color) => /* ... */,
);
```

<a name="retrieving-multiple-features"></a>
## جلب عدة ميزات

يتيح التابع `values` جلب عدة ميزات لنطاق معيّن:

```php
Feature::values(['billing-v2', 'purchase-button']);

// [
//     'billing-v2' => false,
//     'purchase-button' => 'blue-sapphire',
// ]
```

أو يمكنك استخدام التابع `all` لجلب قيم جميع الميزات المعرَّفة لنطاق معيّن:

```php
Feature::all();

// [
//     'billing-v2' => false,
//     'purchase-button' => 'blue-sapphire',
//     'site-redesign' => true,
// ]
```

لكن الميزات المبنية على الأصناف تُسجَّل ديناميكيًا ولا يعرفها Pennant حتى تُفحص صراحةً. وهذا يعني أن الميزات المبنية على الأصناف في تطبيقك قد لا تظهر في النتائج التي يُرجعها التابع `all` إذا لم تُفحص بعد خلال الطلب الحالي.

وإذا أردت التأكد من تضمين أصناف الميزات دائمًا عند استخدام التابع `all`، فيمكنك استخدام إمكانيات اكتشاف الميزات (feature discovery) في Pennant. وللبدء، استدعِ التابع `discover` في أحد مزوّدي الخدمات في تطبيقك:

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

سيسجّل التابع `discover` جميع أصناف الميزات الموجودة في المجلد `app/Features` في تطبيقك. وسيضم التابع `all` هذه الأصناف الآن في نتائجه، سواء فُحصت خلال الطلب الحالي أم لا:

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
## التحميل المبكر

رغم أن Pennant يحتفظ بذاكرة تخزين مؤقت داخل الذاكرة لجميع الميزات المستخرجة ضمن طلب واحد، فقد تظل تواجه مشكلات في الأداء. ولتخفيف ذلك، يتيح Pennant تحميل قيم الميزات تحميلًا مبكرًا (eager loading).

ولتوضيح ذلك، تخيّل أننا نفحص ما إذا كانت ميزة مفعّلة داخل حلقة تكرارية:

```php
use Laravel\Pennant\Feature;

foreach ($users as $user) {
    if (Feature::for($user)->active('notifications-beta')) {
        $user->notify(new RegistrationSuccess);
    }
}
```

بافتراض أننا نستخدم مشغّل قاعدة البيانات، ستنفّذ هذه الشيفرة استعلامًا على قاعدة البيانات لكل مستخدم في الحلقة، أي ربما مئات الاستعلامات. لكن باستخدام التابع `load` في Pennant، يمكننا إزالة هذا الاختناق المحتمل في الأداء بتحميل قيم الميزات تحميلًا مبكرًا لمجموعة (collection) من المستخدمين أو النطاقات:

```php
Feature::for($users)->load(['notifications-beta']);

foreach ($users as $user) {
    if (Feature::for($user)->active('notifications-beta')) {
        $user->notify(new RegistrationSuccess);
    }
}
```

ولتحميل قيم الميزات فقط عندما لا تكون محمَّلة بعد، يمكنك استخدام التابع `loadMissing`:

```php
Feature::for($users)->loadMissing([
    'new-api',
    'purchase-button',
    'notifications-beta',
]);
```

ويمكنك تحميل جميع الميزات المعرَّفة باستخدام التابع `loadAll`:

```php
Feature::for($users)->loadAll();
```

<a name="updating-values"></a>
## تحديث القيم

عندما تُستخرج قيمة ميزة للمرة الأولى، يخزّن المشغّل الأساسي النتيجة في التخزين. وكثيرًا ما يكون ذلك ضروريًا لضمان تجربة متسقة لمستخدميك عبر الطلبات. لكنك قد ترغب أحيانًا في تحديث القيمة المخزَّنة للميزة يدويًا.

ولتحقيق ذلك، يمكنك استخدام التابعين `activate` و`deactivate` لتبديل الميزة إلى حالة «التشغيل» أو «الإيقاف»:

```php
use Laravel\Pennant\Feature;

// Activate the feature for the default scope...
Feature::activate('new-api');

// Deactivate the feature for the given scope...
Feature::for($user->team)->deactivate('billing-v2');
```

ويمكنك أيضًا تعيين قيمة غنية للميزة يدويًا بتمرير وسيط ثانٍ إلى التابع `activate`:

```php
Feature::activate('purchase-button', 'seafoam-green');
```

ولتوجيه Pennant إلى نسيان القيمة المخزَّنة لميزة ما، يمكنك استخدام التابع `forget`. وعند فحص الميزة مرة أخرى، سيستخرج Pennant قيمتها من تعريف الميزة:

```php
Feature::forget('purchase-button');
```

<a name="bulk-updates"></a>
### التحديثات الجماعية

لتحديث قيم الميزات المخزَّنة جماعيًا، يمكنك استخدام التابعين `activateForEveryone` و`deactivateForEveryone`.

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
> سيحدّث ذلك فقط قيم الميزات المستخرجة التي خزّنها مشغّل التخزين في Pennant. وستحتاج أيضًا إلى تحديث تعريف الميزة في تطبيقك.

<a name="purging-features"></a>
### إزالة الميزات

قد يكون من المفيد أحيانًا إزالة ميزة كاملة من التخزين (purge). وغالبًا ما يلزم ذلك إذا أزلت الميزة من تطبيقك، أو أجريت تعديلات على تعريف الميزة تريد طرحها لجميع المستخدمين.

يمكنك إزالة جميع القيم المخزَّنة لميزة ما باستخدام التابع `purge`:

```php
// Purging a single feature...
Feature::purge('new-api');

// Purging multiple features...
Feature::purge(['new-api', 'purchase-button']);
```

وإذا أردت إزالة _جميع_ الميزات من التخزين، فيمكنك استدعاء التابع `purge` دون أي وسائط:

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

وللتسهيل، يدعم الأمر `pennant:purge` أيضًا الراية (flag) `--except-registered`. تشير هذه الراية إلى أنه ينبغي إزالة جميع الميزات باستثناء تلك المسجَّلة صراحةً في مزوّد خدمة:

```shell
php artisan pennant:purge --except-registered
```

<a name="testing"></a>
## الاختبار

عند اختبار الشيفرة التي تتعامل مع أعلام الميزات، فإن أسهل طريقة للتحكم في القيمة التي يُرجعها علم الميزة في اختباراتك هي إعادة تعريف الميزة ببساطة. فعلى سبيل المثال، تخيّل أن لديك الميزة التالية معرَّفة في أحد مزوّدي الخدمات في تطبيقك:

```php
use Illuminate\Support\Arr;
use Laravel\Pennant\Feature;

Feature::define('purchase-button', fn () => Arr::random([
    'blue-sapphire',
    'seafoam-green',
    'tart-orange',
]));
```

ولتعديل القيمة التي تُرجعها الميزة في اختباراتك، يمكنك إعادة تعريف الميزة في بداية الاختبار. وسينجح الاختبار التالي دائمًا، رغم أن تنفيذ `Arr::random()` لا يزال موجودًا في مزوّد الخدمة:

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

ويمكن استخدام الأسلوب نفسه للميزات المبنية على الأصناف:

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

وإذا كانت ميزتك تُرجع نسخة من `Lottery`، فهناك عدد من [دوال الاختبار المساعدة المتاحة](/docs/{{version}}/helpers#testing-lotteries).

<a name="store-configuration"></a>
#### إعدادات المخزن

يمكنك ضبط المخزن الذي سيستخدمه Pennant أثناء الاختبار بتعريف متغير البيئة `PENNANT_STORE` في الملف `phpunit.xml` الخاص بتطبيقك:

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
## إضافة مشغّلات Pennant مخصصة

<a name="implementing-the-driver"></a>
#### تنفيذ المشغّل

إذا لم يناسب أي من مشغّلات التخزين الموجودة في Pennant احتياجات تطبيقك، فيمكنك كتابة مشغّل تخزين خاص بك. ينبغي أن ينفّذ مشغّلك المخصص الواجهة (interface) `Laravel\Pennant\Contracts\Driver`:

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

والآن، كل ما علينا هو تنفيذ كل من هذه التوابع باستخدام اتصال Redis. وللاطلاع على مثال لكيفية تنفيذ كل من هذه التوابع، ألقِ نظرة على `Laravel\Pennant\Drivers\DatabaseDriver` في [الشيفرة المصدرية لـPennant](https://github.com/laravel/pennant/blob/1.x/src/Drivers/DatabaseDriver.php)

> [!NOTE]
> لا يأتي Laravel مع مجلد مخصص لاحتواء امتداداتك. ولك حرية وضعها في أي مكان تشاء. في هذا المثال، أنشأنا مجلد `Extensions` ليضم `RedisFeatureDriver`.

<a name="registering-the-driver"></a>
#### تسجيل المشغّل

بعد تنفيذ مشغّلك، تكون جاهزًا لتسجيله في Laravel. ولإضافة مشغّلات إضافية إلى Pennant، يمكنك استخدام التابع `extend` الذي توفّره الواجهة الساكنة `Feature`. وينبغي أن تستدعي التابع `extend` من التابع `boot` في أحد [مزوّدي الخدمات](/docs/{{version}}/providers) في تطبيقك:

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

وبعد تسجيل المشغّل، يمكنك استخدام المشغّل `redis` في ملف الإعدادات `config/pennant.php` الخاص بتطبيقك:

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

إذا كان مشغّلك غلافًا (wrapper) حول منصة أعلام ميزات من طرف ثالث، فمن المرجح أنك ستعرّف الميزات على تلك المنصة بدلًا من استخدام التابع `Feature::define` في Pennant. وفي هذه الحالة، ينبغي أن ينفّذ مشغّلك المخصص أيضًا الواجهة `Laravel\Pennant\Contracts\DefinesFeaturesExternally`:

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

ينبغي أن يُرجع التابع `definedFeaturesForScope` قائمة بأسماء الميزات المعرَّفة للنطاق المقدَّم.

<a name="events"></a>
## الأحداث

يطلق Pennant مجموعة متنوعة من الأحداث التي قد تفيد في تتبّع أعلام الميزات في أنحاء تطبيقك.

### `Laravel\Pennant\Events\FeatureRetrieved`

يُطلَق هذا الحدث كلما [فُحصت ميزة](#checking-features). وقد يفيد هذا الحدث في إنشاء مقاييس وتتبّعها لاستخدام علم ميزة في أنحاء تطبيقك.

### `Laravel\Pennant\Events\FeatureResolved`

يُطلَق هذا الحدث عند استخراج قيمة ميزة لأول مرة لنطاق معيّن.

### `Laravel\Pennant\Events\UnknownFeatureResolved`

يُطلَق هذا الحدث عند استخراج ميزة غير معروفة لأول مرة لنطاق معيّن. وقد يفيد الاستماع إلى هذا الحدث إذا كنت قد نويت إزالة علم ميزة لكنك تركت عن غير قصد إشارات متفرقة إليه في أنحاء تطبيقك:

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

يُطلَق هذا الحدث عندما تُفحص [ميزة مبنية على صنف](#class-based-features) ديناميكيًا لأول مرة خلال طلب.

### `Laravel\Pennant\Events\UnexpectedNullScopeEncountered`

يُطلَق هذا الحدث عندما يُمرَّر نطاق `null` إلى تعريف ميزة [لا يدعم null](#nullable-scope).

يُعالَج هذا الوضع بسلاسة وستُرجع الميزة `false`. لكن إذا أردت الاستغناء عن هذا السلوك الافتراضي السلس، فيمكنك تسجيل مستمع لهذا الحدث في التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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

يُطلَق هذا الحدث عند تحديث ميزة لنطاق معيّن، وعادةً ما يكون ذلك باستدعاء `activate` أو `deactivate`.

### `Laravel\Pennant\Events\FeatureUpdatedForAllScopes`

يُطلَق هذا الحدث عند تحديث ميزة لجميع النطاقات، وعادةً ما يكون ذلك باستدعاء `activateForEveryone` أو `deactivateForEveryone`.

### `Laravel\Pennant\Events\FeatureDeleted`

يُطلَق هذا الحدث عند حذف ميزة لنطاق معيّن، وعادةً ما يكون ذلك باستدعاء `forget`.

### `Laravel\Pennant\Events\FeaturesPurged`

يُطلَق هذا الحدث عند إزالة ميزات محددة.

### `Laravel\Pennant\Events\AllFeaturesPurged`

يُطلَق هذا الحدث عند إزالة جميع الميزات.
