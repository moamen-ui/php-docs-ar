# الـ service container

- [مقدمة](#introduction)
    - [الاستخراج دون إعدادات](#zero-configuration-resolution)
    - [متى تستخدم الـ container](#when-to-use-the-container)
- [الـ binding](#binding)
    - [أساسيات الـ binding](#binding-basics)
    - [ربط الواجهات بتنفيذاتها](#binding-interfaces-to-implementations)
    - [الـ binding السياقي](#contextual-binding)
    - [السمات السياقية](#contextual-attributes)
    - [ربط القيم الأولية](#binding-primitives)
    - [ربط الوسائط المتغيرة العدد المحدَّدة النوع](#binding-typed-variadics)
    - [الوسم](#tagging)
    - [توسيع الـ bindings](#extending-bindings)
- [الاستخراج](#resolving)
    - [الدالة `make`](#the-make-method)
    - [الحقن التلقائي](#automatic-injection)
- [استدعاء دوال الصنف والحقن فيها](#method-invocation-and-injection)
- [أحداث الـ container](#container-events)
    - [إعادة الربط](#rebinding)
- [PSR-11](#psr-11)

<a name="introduction"></a>
## مقدمة

الـ service container في Laravel أداة قوية لإدارة الـ dependencies الخاصة بالأصناف (class) وتنفيذ الـ dependency injection. الـ dependency injection عبارة منمّقة تعني ببساطة ما يلي: تُحقن الـ dependencies الخاصة بالصنف فيه عبر الـ constructor أو، في بعض الحالات، عبر دوال الصنف (method) من نوع «setter».

لنلقِ نظرة على مثال بسيط:

```php
<?php

namespace App\Http\Controllers;

use App\Services\AppleMusic;
use Illuminate\View\View;

class PodcastController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        protected AppleMusic $apple,
    ) {}

    /**
     * Show information about the given podcast.
     */
    public function show(string $id): View
    {
        return view('podcasts.show', [
            'podcast' => $this->apple->findPodcast($id)
        ]);
    }
}
```

في هذا المثال، يحتاج `PodcastController` إلى جلب البودكاست من مصدر بيانات مثل Apple Music. لذلك **سنحقن** (inject) خدمة قادرة على جلب البودكاست. ولأن الخدمة تُحقن، يسهل علينا عمل mock للخدمة `AppleMusic`، أي إنشاء تنفيذ وهمي لها، عند اختبار تطبيقنا.

الفهم العميق للـ service container في Laravel ضروري لبناء تطبيق كبير وقوي، وكذلك للمساهمة في نواة Laravel نفسها.

<a name="zero-configuration-resolution"></a>
### الاستخراج دون إعدادات

إذا لم يكن للصنف (class) أي dependencies، أو كان يعتمد فقط على أصناف فعلية أخرى، وليس على واجهات (interface)، فلا يحتاج الـ container إلى توجيه بشأن كيفية استخراج (resolve) ذلك الصنف. فعلى سبيل المثال، يمكنك وضع الشيفرة التالية في ملف `routes/web.php`:

```php
<?php

class Service
{
    // ...
}

Route::get('/', function (Service $service) {
    dd($service::class);
});
```

في هذا المثال، سيؤدي الوصول إلى الـ route `/` في تطبيقك إلى استخراج الصنف `Service` تلقائيًا وحقنه في دالة معالجة الـ route. وهذه نقلة نوعية؛ فهي تعني أن بإمكانك تطوير تطبيقك والاستفادة من الـ dependency injection دون القلق من ملفات إعدادات متضخمة.

ولحسن الحظ، فإن كثيرًا من الأصناف التي ستكتبها عند بناء تطبيق Laravel تتلقى الـ dependencies الخاصة بها تلقائيًا عبر الـ container، ومنها [الـ controllers](/docs/{{version}}/controllers) و[الـ event listeners](/docs/{{version}}/events) و[الـ middleware](/docs/{{version}}/middleware) وغيرها. كما يمكنك تحديد نوع الـ dependencies (type-hint) في الدالة `handle` الخاصة بـ[الـ jobs في الـ queue](/docs/{{version}}/queues). وبمجرد أن تجرّب قوة الـ dependency injection التلقائي دون إعدادات، سيبدو من المستحيل التطوير بدونه.

<a name="when-to-use-the-container"></a>
### متى تستخدم الـ container

بفضل الاستخراج دون إعدادات، ستحدّد غالبًا نوع الـ dependencies (type-hint) في الـ routes والـ controllers والـ event listeners وغيرها دون أن تتعامل مع الـ container يدويًا أبدًا. فعلى سبيل المثال، يمكنك تحديد نوع الكائن `Illuminate\Http\Request` في تعريف الـ route لتصل بسهولة إلى الطلب (request) الحالي. ورغم أننا لا نحتاج إلى التعامل مع الـ container لكتابة هذه الشيفرة، فإنه يدير حقن هذه الـ dependencies خلف الكواليس:

```php
use Illuminate\Http\Request;

Route::get('/', function (Request $request) {
    // ...
});
```

وفي كثير من الحالات، وبفضل الـ dependency injection التلقائي و[الـ facades](/docs/{{version}}/facades)، يمكنك بناء تطبيقات Laravel دون أن تضطر **أبدًا** إلى ربط أي شيء في الـ container أو استخراجه منه يدويًا. **إذًا، متى ستتعامل مع الـ container يدويًا؟** لنفحص حالتين.

أولًا، إذا كتبت صنفًا (class) ينفّذ (implement) واجهة (interface) وأردت تحديد نوع تلك الواجهة في route أو في الـ constructor لصنف، فعليك [إخبار الـ container بكيفية استخراج تلك الواجهة](#binding-interfaces-to-implementations). وثانيًا، إذا كنت [تكتب package في Laravel](/docs/{{version}}/packages) تنوي مشاركته مع مطوّري Laravel الآخرين، فقد تحتاج إلى ربط الخدمات الخاصة بالـ package في الـ container.

<a name="binding"></a>
## الـ binding

<a name="binding-basics"></a>
### أساسيات الـ binding

<a name="simple-bindings"></a>
#### الـ bindings البسيطة

ستُسجَّل كل الـ bindings في الـ service container لديك تقريبًا داخل [الـ service providers](/docs/{{version}}/providers)، لذا ستوضّح معظم هذه الأمثلة استخدام الـ container في ذلك السياق.

داخل الـ service provider، يمكنك دائمًا الوصول إلى الـ container عبر الخاصية `$this->app`. ويمكننا تسجيل binding باستخدام الدالة `bind`، بتمرير اسم الصنف (class) أو الواجهة (interface) التي نريد تسجيلها مع closure يُرجع نسخة (instance) من الصنف:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

لاحظ أننا نتلقى الـ container نفسه وسيطًا (argument) في دالة الاستخراج. ويمكننا حينئذٍ استخدام الـ container لاستخراج الـ dependencies الفرعية للكائن (object) الذي نبنيه.

وكما ذُكر، ستتعامل مع الـ container عادةً داخل الـ service providers؛ لكن إذا أردت التعامل معه خارج الـ service provider، يمكنك ذلك عبر [الـ facade](/docs/{{version}}/facades) `App`:

```php
use App\Services\Transistor;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\App;

App::bind(Transistor::class, function (Application $app) {
    // ...
});
```

يمكنك استخدام الدالة `bindIf` لتسجيل binding في الـ container فقط إذا لم يكن قد سُجّل binding للنوع (type) المعطى من قبل:

```php
$this->app->bindIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

وللتسهيل، يمكنك عدم تمرير اسم الصنف أو الواجهة المراد تسجيلها وسيطًا منفصلًا، وترك Laravel يستنتج النوع من نوع الإرجاع (return type) للـ closure الذي تمرّره إلى الدالة `bind`:

```php
App::bind(function (Application $app): Transistor {
    return new Transistor($app->make(PodcastParser::class));
});
```

> [!NOTE]
> لا حاجة إلى ربط الأصناف في الـ container إذا لم تكن تعتمد على أي واجهات. فالـ container لا يحتاج إلى توجيه بشأن كيفية بناء هذه الكائنات، إذ يمكنه استخراجها تلقائيًا باستخدام الانعكاس (reflection).

<a name="binding-a-singleton"></a>
#### ربط singleton

تربط الدالة `singleton` صنفًا (class) أو واجهة (interface) في الـ container بحيث لا يُستخرج إلا مرة واحدة. وبعد استخراج الـ binding من نوع singleton، تُرجَع نسخة (instance) الكائن (object) نفسها في الاستدعاءات اللاحقة للـ container:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->singleton(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

يمكنك استخدام الدالة `singletonIf` لتسجيل singleton binding في الـ container فقط إذا لم يكن قد سُجّل binding للنوع (type) المعطى من قبل:

```php
$this->app->singletonIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

<a name="singleton-attribute"></a>
#### السمة Singleton

بدلًا من ذلك، يمكنك وسم واجهة (interface) أو صنف (class) بسمة PHP (attribute) `#[Singleton]` لإبلاغ الـ container بأنه يجب استخراجه مرة واحدة:

```php
<?php

namespace App\Services;

use Illuminate\Container\Attributes\Singleton;

#[Singleton]
class Transistor
{
    // ...
}
```

<a name="binding-scoped"></a>
#### ربط الـ scoped singletons

تربط الدالة `scoped` صنفًا (class) أو واجهة (interface) في الـ container بحيث لا يُستخرج إلا مرة واحدة ضمن دورة حياة (lifecycle) الطلب (request) الواحد أو الـ job الواحد في Laravel. ورغم أن هذه الدالة تشبه الدالة `singleton`، فإن النسخ (instance) المسجَّلة باستخدام `scoped` تُفرَّغ كلما بدأ تطبيق Laravel «دورة حياة» جديدة، كأن يعالج الـ worker في [Laravel Octane](/docs/{{version}}/octane) طلبًا جديدًا، أو يبدأ [الـ queue worker](/docs/{{version}}/queues) في Laravel معالجة job جديد:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->scoped(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

يمكنك استخدام الدالة `scopedIf` لتسجيل scoped binding في الـ container فقط إذا لم يكن قد سُجّل binding للنوع (type) المعطى من قبل:

```php
$this->app->scopedIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

<a name="scoped-attribute"></a>
#### السمة Scoped

بدلًا من ذلك، يمكنك وسم واجهة (interface) أو صنف (class) بالسمة `#[Scoped]` لإبلاغ الـ container بأنه يجب استخراجه مرة واحدة ضمن دورة حياة (lifecycle) الطلب (request) الواحد أو الـ job الواحد في Laravel:

```php
<?php

namespace App\Services;

use Illuminate\Container\Attributes\Scoped;

#[Scoped]
class Transistor
{
    // ...
}
```

<a name="binding-instances"></a>
#### ربط النسخ الجاهزة

يمكنك أيضًا ربط نسخة (instance) كائن (object) موجودة في الـ container باستخدام الدالة `instance`. وستُرجَع النسخة المعطاة دائمًا في الاستدعاءات اللاحقة للـ container:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;

$service = new Transistor(new PodcastParser);

$this->app->instance(Transistor::class, $service);
```

<a name="binding-interfaces-to-implementations"></a>
### ربط الواجهات بتنفيذاتها

من أقوى ميزات الـ service container قدرته على ربط واجهة (interface) بتنفيذ (implementation) معيّن. فعلى سبيل المثال، لنفترض أن لدينا واجهة `EventPusher` وتنفيذًا لها هو `RedisEventPusher`. بعد أن نكتب التنفيذ `RedisEventPusher` لهذه الواجهة، يمكننا تسجيله في الـ service container هكذا:

```php
use App\Contracts\EventPusher;
use App\Services\RedisEventPusher;

$this->app->bind(EventPusher::class, RedisEventPusher::class);
```

تخبر هذه العبارة الـ container بأن يحقن `RedisEventPusher` عندما يحتاج صنف (class) إلى تنفيذ للواجهة `EventPusher`. والآن يمكننا تحديد نوع (type-hint) الواجهة `EventPusher` في الـ constructor لصنف يستخرجه الـ container. تذكّر أن الـ controllers والـ event listeners والـ middleware وأنواعًا متعددة أخرى من الأصناف في تطبيقات Laravel تُستخرج دائمًا باستخدام الـ container:

```php
use App\Contracts\EventPusher;

/**
 * Create a new class instance.
 */
public function __construct(
    protected EventPusher $pusher,
) {}
```

<a name="bind-attribute"></a>
#### السمة Bind

يوفّر Laravel أيضًا السمة `Bind` لمزيد من الراحة. يمكنك تطبيق هذه السمة (attribute) على أي واجهة (interface) لإخبار Laravel بالتنفيذ الذي ينبغي حقنه تلقائيًا كلما طُلبت تلك الواجهة. وعند استخدام السمة `Bind`، لا حاجة إلى أي تسجيل إضافي للخدمات في الـ service providers في تطبيقك.

بالإضافة إلى ذلك، يمكن وضع عدة سمات `Bind` على واجهة واحدة لضبط تنفيذ مختلف يُحقن لكل مجموعة من البيئات:

```php
<?php

namespace App\Contracts;

use App\Services\FakeEventPusher;
use App\Services\RedisEventPusher;
use Illuminate\Container\Attributes\Bind;

#[Bind(RedisEventPusher::class)]
#[Bind(FakeEventPusher::class, environments: ['local', 'testing'])]
interface EventPusher
{
    // ...
}
```

وعلاوة على ذلك، يمكن تطبيق السمتين [Singleton](#singleton-attribute) و[Scoped](#scoped-attribute) للإشارة إلى ما إذا كان ينبغي استخراج الـ bindings في الـ container مرة واحدة أو مرة واحدة لكل دورة حياة (lifecycle) طلب (request) أو job:

```php
use App\Services\RedisEventPusher;
use Illuminate\Container\Attributes\Bind;
use Illuminate\Container\Attributes\Singleton;

#[Bind(RedisEventPusher::class)]
#[Singleton]
interface EventPusher
{
    // ...
}
```

وبالنسبة إلى الـ bindings التي تعتمد على أي شرط تحدّده، يمكنك استخدام السمة `BindWhen`. يمكن للـ closure أن يستقبل الـ container، وينبغي أن يُرجع `true` عندما يجب تطبيق الـ binding. وتُقيَّم السمتان `Bind` و`BindWhen` بالترتيب الذي صُرِّح عنهما به:

```php
use App\Services\BetaEventPusher;
use Illuminate\Container\Attributes\BindWhen;
use Laravel\Pennant\Feature;

#[BindWhen(BetaEventPusher::class, static fn () => Feature::active('beta-events'))]
interface EventPusher
{
    // ...
}
```

> [!NOTE]
> تتطلب السمة `BindWhen` الإصدار 8.5 من PHP أو أحدث.

<a name="contextual-binding"></a>
### الـ binding السياقي

قد يكون لديك أحيانًا صنفان (class) يستخدمان الواجهة (interface) نفسها، لكنك تريد حقن تنفيذ مختلف في كل منهما. فعلى سبيل المثال، قد يعتمد اثنان من الـ controllers على تنفيذين مختلفين للـ [contract](/docs/{{version}}/contracts) `Illuminate\Contracts\Filesystem\Filesystem`. يوفّر Laravel واجهة بسيطة وسلسة (fluent) لتعريف هذا السلوك:

```php
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\VideoController;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

$this->app->when(PhotoController::class)
    ->needs(Filesystem::class)
    ->give(function () {
        return Storage::disk('local');
    });

$this->app->when([VideoController::class, UploadController::class])
    ->needs(Filesystem::class)
    ->give(function () {
        return Storage::disk('s3');
    });
```

<a name="contextual-attributes"></a>
### السمات السياقية

بما أن الـ binding السياقي يُستخدم كثيرًا لحقن تنفيذات الـ drivers أو قيم الإعدادات، يوفّر Laravel مجموعة متنوعة من سمات (attribute) الـ binding السياقي التي تتيح حقن هذه الأنواع من القيم دون تعريف الـ bindings السياقية يدويًا في الـ service providers.

فعلى سبيل المثال، يمكن استخدام السمة `Storage` لحقن [storage disk](/docs/{{version}}/filesystem) محدد:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Container\Attributes\Storage;
use Illuminate\Contracts\Filesystem\Filesystem;

class PhotoController extends Controller
{
    public function __construct(
        #[Storage('local')] protected Filesystem $filesystem
    ) {
        // ...
    }
}
```

وإلى جانب السمة `Storage`، يوفّر Laravel السمات `Auth` و`Cache` و`Config` و`Context` و`DB` و`Give` و`Log` و`RequestAttribute` و`RouteParameter`، والسمة [Tag](#tagging):

```php
<?php

namespace App\Http\Controllers;

use App\Contracts\UserRepository;
use App\Models\Organization;
use App\Models\Photo;
use App\Repositories\DatabaseRepository;
use Illuminate\Container\Attributes\Auth;
use Illuminate\Container\Attributes\Cache;
use Illuminate\Container\Attributes\Config;
use Illuminate\Container\Attributes\Context;
use Illuminate\Container\Attributes\DB;
use Illuminate\Container\Attributes\Give;
use Illuminate\Container\Attributes\Log;
use Illuminate\Container\Attributes\RequestAttribute;
use Illuminate\Container\Attributes\RouteParameter;
use Illuminate\Container\Attributes\Tag;
use Illuminate\Contracts\Auth\Guard;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Database\Connection;
use Psr\Log\LoggerInterface;

class PhotoController extends Controller
{
    public function __construct(
        #[Auth('web')] protected Guard $auth,
        #[Cache('redis')] protected Repository $cache,
        #[Config('app.timezone')] protected string $timezone,
        #[Context('uuid')] protected string $uuid,
        #[Context('ulid', hidden: true)] protected string $ulid,
        #[DB('mysql')] protected Connection $connection,
        #[Give(DatabaseRepository::class)] protected UserRepository $users,
        #[Log('daily')] protected LoggerInterface $log,
        #[RequestAttribute('organization')] protected Organization $organization,
        #[RouteParameter] protected Photo $photo,
        #[Tag('reports')] protected iterable $reports,
    ) {
        // ...
    }
}
```

تستخرج السمة `RouteParameter` الـ route parameter المطابق لاسم المتغير (variable). وإذا لزم الأمر، يمكنك تحديد اسم الـ route parameter صراحةً: `#[RouteParameter('photo')]`.

وتستخرج السمة `RequestAttribute` القيمة المخزّنة تحت المفتاح المعطى في [attribute bag](https://symfony.com/doc/current/components/http_foundation.html#accessing-request-data) الخاص بالطلب (request) الحالي: `#[RequestAttribute('organization')]`.

وبالإضافة إلى ذلك، يوفّر Laravel السمة `CurrentUser` لحقن المستخدم المصادَق عليه حاليًا في route أو صنف (class) معيّن:

```php
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

Route::get('/user', function (#[CurrentUser] User $user) {
    return $user;
})->middleware('auth');
```

<a name="defining-custom-attributes"></a>
#### تعريف سمات مخصصة

يمكنك إنشاء سماتك (attribute) السياقية الخاصة عبر تنفيذ (implement) الـ contract `Illuminate\Contracts\Container\ContextualAttribute`. وسيستدعي الـ container الدالة `resolve` في سمتك، والتي ينبغي أن تستخرج القيمة التي يجب حقنها في الصنف (class) الذي يستخدم السمة. في المثال أدناه، سنعيد تنفيذ السمة `Config` المدمجة في Laravel:

```php
<?php

namespace App\Attributes;

use Attribute;
use Illuminate\Contracts\Container\Container;
use Illuminate\Contracts\Container\ContextualAttribute;
use ReflectionParameter;

#[Attribute(Attribute::TARGET_PARAMETER)]
class Config implements ContextualAttribute
{
    /**
     * Create a new attribute instance.
     */
    public function __construct(public string $key, public mixed $default = null)
    {
    }

    /**
     * Resolve the configuration value.
     *
     * @param  self  $attribute
     * @param  \Illuminate\Contracts\Container\Container  $container
     * @param  \ReflectionParameter  $parameter
     * @return mixed
     */
    public static function resolve(self $attribute, Container $container, ReflectionParameter $parameter)
    {
        return $container->make('config')->get($attribute->key, $attribute->default);
    }
}
```

<a name="binding-primitives"></a>
### ربط القيم الأولية

قد يكون لديك أحيانًا صنف (class) يتلقى بعض الأصناف المحقونة، لكنه يحتاج أيضًا إلى قيمة أولية (primitive) محقونة مثل عدد صحيح (integer). يمكنك بسهولة استخدام الـ binding السياقي لحقن أي قيمة يحتاجها صنفك:

```php
use App\Http\Controllers\UserController;

$this->app->when(UserController::class)
    ->needs('$variableName')
    ->give($value);
```

وقد يعتمد صنف أحيانًا على مصفوفة (array) من النسخ (instance) [الموسومة](#tagging). وباستخدام الدالة `giveTagged`، يمكنك بسهولة حقن جميع الـ bindings في الـ container التي تحمل ذلك الوسم:

```php
$this->app->when(ReportAggregator::class)
    ->needs('$reports')
    ->giveTagged('reports');
```

وإذا احتجت إلى حقن قيمة من أحد ملفات الإعدادات في تطبيقك، يمكنك استخدام الدالة `giveConfig`:

```php
$this->app->when(ReportAggregator::class)
    ->needs('$timezone')
    ->giveConfig('app.timezone');
```

<a name="binding-typed-variadics"></a>
### ربط الوسائط المتغيرة العدد المحدَّدة النوع

قد يكون لديك أحيانًا صنف (class) يتلقى مصفوفة (array) من الكائنات (object) المحدَّدة النوع عبر وسيط (argument) متغير العدد (variadic) في الـ constructor:

```php
<?php

use App\Models\Filter;
use App\Services\Logger;

class Firewall
{
    /**
     * The filter instances.
     *
     * @var array
     */
    protected $filters;

    /**
     * Create a new class instance.
     */
    public function __construct(
        protected Logger $logger,
        Filter ...$filters,
    ) {
        $this->filters = $filters;
    }
}
```

وباستخدام الـ binding السياقي، يمكنك استخراج هذا الـ dependency بتمرير closure إلى الدالة `give` يُرجع مصفوفة من نسخ (instance) `Filter` المستخرجة:

```php
$this->app->when(Firewall::class)
    ->needs(Filter::class)
    ->give(function (Application $app) {
          return [
              $app->make(NullFilter::class),
              $app->make(ProfanityFilter::class),
              $app->make(TooLongFilter::class),
          ];
    });
```

وللتسهيل، يمكنك أيضًا تمرير مصفوفة من أسماء الأصناف فقط ليستخرجها الـ container كلما احتاج `Firewall` إلى نسخ من `Filter`:

```php
$this->app->when(Firewall::class)
    ->needs(Filter::class)
    ->give([
        NullFilter::class,
        ProfanityFilter::class,
        TooLongFilter::class,
    ]);
```

<a name="variadic-tag-dependencies"></a>
#### الـ dependencies الخاصة بالوسوم المتغيرة العدد

قد يكون لصنف (class) أحيانًا dependency متغير العدد يُحدَّد نوعه (type-hint) بصنف معيّن (`Report ...$reports`). وباستخدام الدالتين `needs` و`giveTagged`، يمكنك بسهولة حقن جميع الـ bindings في الـ container التي تحمل ذلك [الوسم](#tagging) لهذا الـ dependency:

```php
$this->app->when(ReportAggregator::class)
    ->needs(Report::class)
    ->giveTagged('reports');
```

<a name="tagging"></a>
### الوسم

قد تحتاج أحيانًا إلى استخراج جميع الـ bindings التي تنتمي إلى «فئة» معيّنة. فعلى سبيل المثال، ربما تبني محلّل تقارير يتلقى مصفوفة (array) من تنفيذات مختلفة عديدة للواجهة (interface) `Report`. وبعد تسجيل تنفيذات `Report`، يمكنك تعيين وسم لها باستخدام الدالة `tag`:

```php
$this->app->bind(CpuReport::class, function () {
    // ...
});

$this->app->bind(MemoryReport::class, function () {
    // ...
});

$this->app->tag([CpuReport::class, MemoryReport::class], 'reports');
```

وبعد وسم الخدمات، يمكنك استخراجها جميعًا بسهولة عبر الدالة `tagged` في الـ container:

```php
$this->app->bind(ReportAnalyzer::class, function (Application $app) {
    return new ReportAnalyzer($app->tagged('reports'));
});
```

<a name="extending-bindings"></a>
### توسيع الـ bindings

تتيح الدالة `extend` تعديل الخدمات المستخرجة. فعلى سبيل المثال، عند استخراج خدمة، يمكنك تشغيل شيفرة إضافية لتزيينها (decorate) أو إعدادها. تقبل الدالة `extend` وسيطين (argument): صنف (class) الخدمة التي توسّعها، والـ closure الذي ينبغي أن يُرجع الخدمة المعدّلة. ويتلقى الـ closure الخدمة التي يجري استخراجها ونسخة (instance) الـ container:

```php
$this->app->extend(Service::class, function (Service $service, Application $app) {
    return new DecoratedService($service);
});
```

<a name="resolving"></a>
## الاستخراج

<a name="the-make-method"></a>
### الدالة `make`

يمكنك استخدام الدالة `make` لاستخراج نسخة (instance) صنف (class) من الـ container. تقبل الدالة `make` اسم الصنف أو الواجهة (interface) التي تريد استخراجها:

```php
use App\Services\Transistor;

$transistor = $this->app->make(Transistor::class);
```

وإذا كانت بعض الـ dependencies الخاصة بصنفك غير قابلة للاستخراج عبر الـ container، يمكنك حقنها بتمريرها كمصفوفة ترابطية (associative array) إلى الدالة `makeWith`. فعلى سبيل المثال، يمكننا تمرير وسيط (argument) الـ constructor `$id` الذي تتطلبه الخدمة `Transistor` يدويًا:

```php
use App\Services\Transistor;

$transistor = $this->app->makeWith(Transistor::class, ['id' => 1]);
```

ويمكن استخدام الدالة `bound` لمعرفة ما إذا كان صنف أو واجهة قد رُبط صراحةً في الـ container:

```php
if ($this->app->bound(Transistor::class)) {
    // ...
}
```

وإذا كنت خارج الـ service provider، في موضع من شيفرتك لا يتوفر فيه المتغير (variable) `$app`، فيمكنك استخدام [الـ facade](/docs/{{version}}/facades) `App` أو [الـ helper](/docs/{{version}}/helpers#method-app) `app` لاستخراج نسخة صنف من الـ container:

```php
use App\Services\Transistor;
use Illuminate\Support\Facades\App;

$transistor = App::make(Transistor::class);

$transistor = app(Transistor::class);
```

وإذا أردت حقن نسخة الـ container في Laravel نفسها في صنف يستخرجه الـ container، يمكنك تحديد نوع (type-hint) الصنف `Illuminate\Container\Container` في الـ constructor لصنفك:

```php
use Illuminate\Container\Container;

/**
 * Create a new class instance.
 */
public function __construct(
    protected Container $container,
) {}
```

<a name="automatic-injection"></a>
### الحقن التلقائي

وبدلًا من ذلك، وهو الأهم، يمكنك تحديد نوع (type-hint) الـ dependency في الـ constructor لصنف (class) يستخرجه الـ container، ويشمل ذلك [الـ controllers](/docs/{{version}}/controllers) و[الـ event listeners](/docs/{{version}}/events) و[الـ middleware](/docs/{{version}}/middleware) وغيرها. كما يمكنك تحديد نوع الـ dependencies في الدالة `handle` الخاصة بـ[الـ jobs في الـ queue](/docs/{{version}}/queues). وعمليًا، هذه هي الطريقة التي ينبغي أن تُستخرج بها معظم كائناتك (object) عبر الـ container.

فعلى سبيل المثال، يمكنك تحديد نوع خدمة يعرّفها تطبيقك في الـ constructor الخاص بـ controller. وستُستخرج الخدمة وتُحقن في الصنف تلقائيًا:

```php
<?php

namespace App\Http\Controllers;

use App\Services\AppleMusic;

class PodcastController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        protected AppleMusic $apple,
    ) {}

    /**
     * Show information about the given podcast.
     */
    public function show(string $id): Podcast
    {
        return $this->apple->findPodcast($id);
    }
}
```

<a name="method-invocation-and-injection"></a>
## استدعاء دوال الصنف والحقن فيها

قد ترغب أحيانًا في استدعاء دالة الصنف (method) على نسخة (instance) كائن (object) مع السماح للـ container بحقن الـ dependencies الخاصة بتلك الدالة تلقائيًا. فعلى سبيل المثال، لنفترض الصنف (class) التالي:

```php
<?php

namespace App;

use App\Services\AppleMusic;

class PodcastStats
{
    /**
     * Generate a new podcast stats report.
     */
    public function generate(AppleMusic $apple): array
    {
        return [
            // ...
        ];
    }
}
```

يمكنك استدعاء الدالة `generate` عبر الـ container هكذا:

```php
use App\PodcastStats;
use Illuminate\Support\Facades\App;

$stats = App::call([new PodcastStats, 'generate']);
```

تقبل الدالة `call` أي قيمة PHP قابلة للاستدعاء (callable). ويمكن حتى استخدام الدالة `call` في الـ container لاستدعاء closure مع حقن الـ dependencies الخاصة به تلقائيًا:

```php
use App\Services\AppleMusic;
use Illuminate\Support\Facades\App;

$result = App::call(function (AppleMusic $apple) {
    // ...
});
```

<a name="container-events"></a>
## أحداث الـ container

يُطلق الـ service container حدثًا (event) في كل مرة يستخرج فيها كائنًا (object). ويمكنك الاستماع إلى هذا الحدث باستخدام الدالة `resolving`:

```php
use App\Services\Transistor;
use Illuminate\Contracts\Foundation\Application;

$this->app->resolving(Transistor::class, function (Transistor $transistor, Application $app) {
    // Called when container resolves objects of type "Transistor"...
});

$this->app->resolving(function (mixed $object, Application $app) {
    // Called when container resolves object of any type...
});
```

وكما ترى، يُمرَّر الكائن الذي يجري استخراجه إلى الـ callback، مما يتيح لك ضبط أي خصائص (property) إضافية عليه قبل تسليمه إلى مستهلكه.

<a name="rebinding"></a>
### إعادة الربط

تتيح لك الدالة `rebinding` الاستماع إلى لحظة إعادة ربط خدمة في الـ container، أي تسجيلها مرة أخرى أو تجاوزها (override) بعد ربطها الأول. وقد يفيد ذلك عندما تحتاج إلى تحديث الـ dependencies أو تعديل السلوك في كل مرة يُحدَّث فيها binding معيّن:

```php
use App\Contracts\PodcastPublisher;
use App\Services\SpotifyPublisher;
use App\Services\TransistorPublisher;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(PodcastPublisher::class, SpotifyPublisher::class);

$this->app->rebinding(
    PodcastPublisher::class,
    function (Application $app, PodcastPublisher $newInstance) {
        //
    },
);

// New binding will trigger rebinding closure...
$this->app->bind(PodcastPublisher::class, TransistorPublisher::class);
```

<a name="psr-11"></a>
## PSR-11

ينفّذ (implement) الـ service container في Laravel الواجهة (interface) [PSR-11](https://github.com/php-fig/fig-standards/blob/master/accepted/PSR-11-container.md). لذلك يمكنك تحديد نوع (type-hint) واجهة الـ container في PSR-11 للحصول على نسخة (instance) من الـ container في Laravel:

```php
use App\Services\Transistor;
use Psr\Container\ContainerInterface;

Route::get('/', function (ContainerInterface $container) {
    $service = $container->get(Transistor::class);

    // ...
});
```

يُرمى استثناء (exception) إذا تعذّر استخراج المعرّف المعطى. وسيكون الاستثناء نسخة من `Psr\Container\NotFoundExceptionInterface` إذا لم يُربط المعرّف أبدًا. وإذا كان المعرّف مربوطًا لكن تعذّر استخراجه، فسيُرمى استثناء من نوع `Psr\Container\ContainerExceptionInterface`.
