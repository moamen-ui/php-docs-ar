# حاوية الخدمات (Service Container)

- [مقدمة](#introduction)
    - [الاستخراج دون إعدادات](#zero-configuration-resolution)
    - [متى تستخدم الحاوية](#when-to-use-the-container)
- [الربط](#binding)
    - [أساسيات الربط](#binding-basics)
    - [ربط الواجهات بتنفيذاتها](#binding-interfaces-to-implementations)
    - [الربط السياقي](#contextual-binding)
    - [السمات السياقية](#contextual-attributes)
    - [ربط القيم الأولية](#binding-primitives)
    - [ربط الوسائط المتغيرة العدد المحدَّدة النوع](#binding-typed-variadics)
    - [الوسم](#tagging)
    - [توسيع الخدمات المربوطة](#extending-bindings)
- [الاستخراج](#resolving)
    - [التابع `make`](#the-make-method)
    - [الحقن التلقائي](#automatic-injection)
- [استدعاء التوابع والحقن فيها](#method-invocation-and-injection)
- [أحداث الحاوية](#container-events)
    - [إعادة الربط](#rebinding)
- [PSR-11](#psr-11)

<a name="introduction"></a>
## مقدمة

حاوية الخدمات (service container) في Laravel أداة قوية لإدارة تبعيات الأصناف وتنفيذ حقن التبعيات (dependency injection). حقن التبعيات عبارة منمّقة تعني ببساطة ما يلي: تُحقن تبعيات الصنف فيه عبر الدالة البانية (constructor) أو، في بعض الحالات، عبر توابع «الضبط» (setter).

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

في هذا المثال، يحتاج `PodcastController` إلى جلب البودكاست من مصدر بيانات مثل Apple Music. لذلك **سنحقن** (inject) خدمة قادرة على جلب البودكاست. ولأن الخدمة تُحقن، يسهل علينا «محاكاة» الخدمة `AppleMusic` (mock)، أي إنشاء تنفيذ وهمي لها، عند اختبار تطبيقنا.

الفهم العميق لحاوية الخدمات في Laravel ضروري لبناء تطبيق كبير وقوي، وكذلك للمساهمة في نواة Laravel نفسها.

<a name="zero-configuration-resolution"></a>
### الاستخراج دون إعدادات

إذا لم يكن للصنف أي تبعيات، أو كان يعتمد فقط على أصناف فعلية أخرى (وليس واجهات)، فلا تحتاج الحاوية إلى توجيه بشأن كيفية استخراج (resolve) ذلك الصنف. فعلى سبيل المثال، يمكنك وضع الشيفرة التالية في ملف `routes/web.php`:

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

في هذا المثال، سيؤدي الوصول إلى المسار `/` في تطبيقك إلى استخراج الصنف `Service` تلقائيًا وحقنه في دالة معالجة المسار. وهذه نقلة نوعية؛ فهي تعني أن بإمكانك تطوير تطبيقك والاستفادة من حقن التبعيات دون القلق من ملفات إعدادات متضخمة.

ولحسن الحظ، فإن كثيرًا من الأصناف التي ستكتبها عند بناء تطبيق Laravel تتلقى تبعياتها تلقائيًا عبر الحاوية، ومنها [المتحكّمات (controllers)](/docs/{{version}}/controllers) و[مستمعو الأحداث](/docs/{{version}}/events) و[البرمجيات الوسيطة (middleware)](/docs/{{version}}/middleware) وغيرها. كما يمكنك تحديد نوع التبعيات (type-hint) في التابع `handle` الخاص بـ[مهام قائمة الانتظار](/docs/{{version}}/queues). وبمجرد أن تجرّب قوة حقن التبعيات التلقائي دون إعدادات، سيبدو من المستحيل التطوير بدونه.

<a name="when-to-use-the-container"></a>
### متى تستخدم الحاوية

بفضل الاستخراج دون إعدادات، ستحدّد غالبًا نوع التبعيات في المسارات والمتحكّمات ومستمعي الأحداث وغيرها دون أن تتعامل مع الحاوية يدويًا أبدًا. فعلى سبيل المثال، يمكنك تحديد نوع الكائن `Illuminate\Http\Request` في تعريف مسارك لتصل بسهولة إلى الطلب الحالي. ورغم أننا لا نحتاج إلى التعامل مع الحاوية لكتابة هذه الشيفرة، فإنها تدير حقن هذه التبعيات خلف الكواليس:

```php
use Illuminate\Http\Request;

Route::get('/', function (Request $request) {
    // ...
});
```

وفي كثير من الحالات، وبفضل حقن التبعيات التلقائي و[الواجهات الساكنة (facades)](/docs/{{version}}/facades)، يمكنك بناء تطبيقات Laravel دون أن تضطر **أبدًا** إلى ربط أي شيء في الحاوية أو استخراجه منها يدويًا. **إذًا، متى ستتعامل مع الحاوية يدويًا؟** لنفحص حالتين.

أولًا، إذا كتبت صنفًا ينفّذ واجهة (interface) وأردت تحديد نوع تلك الواجهة في مسار أو في الدالة البانية لصنف، فعليك [إخبار الحاوية بكيفية استخراج تلك الواجهة](#binding-interfaces-to-implementations). وثانيًا، إذا كنت [تكتب حزمة Laravel](/docs/{{version}}/packages) تنوي مشاركتها مع مطوّري Laravel الآخرين، فقد تحتاج إلى ربط خدمات حزمتك في الحاوية.

<a name="binding"></a>
## الربط

<a name="binding-basics"></a>
### أساسيات الربط

<a name="simple-bindings"></a>
#### الربط البسيط

ستُسجَّل كل روابط حاوية الخدمات لديك تقريبًا داخل [مزوّدي الخدمات (service providers)](/docs/{{version}}/providers)، لذا ستوضّح معظم هذه الأمثلة استخدام الحاوية في ذلك السياق.

داخل مزوّد الخدمة، يمكنك دائمًا الوصول إلى الحاوية عبر الخاصية `$this->app`. ويمكننا تسجيل ربط باستخدام التابع `bind`، بتمرير اسم الصنف أو الواجهة التي نريد تسجيلها مع دالة مغلقة (closure) تُرجع نسخة من الصنف:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->bind(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

لاحظ أننا نتلقى الحاوية نفسها وسيطًا في دالة الاستخراج. ويمكننا حينئذٍ استخدام الحاوية لاستخراج التبعيات الفرعية للكائن الذي نبنيه.

وكما ذُكر، ستتعامل مع الحاوية عادةً داخل مزوّدي الخدمات؛ لكن إذا أردت التعامل معها خارج مزوّد الخدمة، يمكنك ذلك عبر [الواجهة الساكنة](/docs/{{version}}/facades) `App`:

```php
use App\Services\Transistor;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\App;

App::bind(Transistor::class, function (Application $app) {
    // ...
});
```

يمكنك استخدام التابع `bindIf` لتسجيل ربط في الحاوية فقط إذا لم يكن قد سُجّل ربط للنوع المعطى من قبل:

```php
$this->app->bindIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

وللتسهيل، يمكنك عدم تمرير اسم الصنف أو الواجهة المراد تسجيلها وسيطًا منفصلًا، وترك Laravel يستنتج النوع من نوع الإرجاع (return type) للدالة المغلقة التي تمرّرها إلى التابع `bind`:

```php
App::bind(function (Application $app): Transistor {
    return new Transistor($app->make(PodcastParser::class));
});
```

> [!NOTE]
> لا حاجة إلى ربط الأصناف في الحاوية إذا لم تكن تعتمد على أي واجهات. فالحاوية لا تحتاج إلى توجيه بشأن كيفية بناء هذه الكائنات، إذ يمكنها استخراجها تلقائيًا باستخدام الانعكاس (reflection).

<a name="binding-a-singleton"></a>
#### ربط نسخة وحيدة (Singleton)

يربط التابع `singleton` صنفًا أو واجهة في الحاوية بحيث لا يُستخرج إلا مرة واحدة. وبعد استخراج ربط النسخة الوحيدة (singleton)، تُرجَع نسخة الكائن نفسها في الاستدعاءات اللاحقة للحاوية:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->singleton(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

يمكنك استخدام التابع `singletonIf` لتسجيل ربط نسخة وحيدة في الحاوية فقط إذا لم يكن قد سُجّل ربط للنوع المعطى من قبل:

```php
$this->app->singletonIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

<a name="singleton-attribute"></a>
#### السمة Singleton

بدلًا من ذلك، يمكنك وسم واجهة أو صنف بسمة PHP (attribute) `#[Singleton]` لإبلاغ الحاوية بأنه يجب استخراجه مرة واحدة:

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
#### ربط النسخ الوحيدة محدودة النطاق

يربط التابع `scoped` صنفًا أو واجهة في الحاوية بحيث لا يُستخرج إلا مرة واحدة ضمن دورة حياة الطلب الواحد أو المهمة الواحدة في Laravel. ورغم أن هذا التابع يشبه التابع `singleton`، فإن النسخ المسجَّلة باستخدام `scoped` تُفرَّغ كلما بدأ تطبيق Laravel «دورة حياة» جديدة، كأن يعالج عامل (worker) في [Laravel Octane](/docs/{{version}}/octane) طلبًا جديدًا، أو يعالج [عامل قائمة الانتظار](/docs/{{version}}/queues) في Laravel مهمة جديدة:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;
use Illuminate\Contracts\Foundation\Application;

$this->app->scoped(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

يمكنك استخدام التابع `scopedIf` لتسجيل ربط محدود النطاق في الحاوية فقط إذا لم يكن قد سُجّل ربط للنوع المعطى من قبل:

```php
$this->app->scopedIf(Transistor::class, function (Application $app) {
    return new Transistor($app->make(PodcastParser::class));
});
```

<a name="scoped-attribute"></a>
#### السمة Scoped

بدلًا من ذلك، يمكنك وسم واجهة أو صنف بالسمة `#[Scoped]` لإبلاغ الحاوية بأنه يجب استخراجه مرة واحدة ضمن دورة حياة الطلب الواحد أو المهمة الواحدة في Laravel:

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

يمكنك أيضًا ربط نسخة كائن موجودة في الحاوية باستخدام التابع `instance`. وستُرجَع النسخة المعطاة دائمًا في الاستدعاءات اللاحقة للحاوية:

```php
use App\Services\Transistor;
use App\Services\PodcastParser;

$service = new Transistor(new PodcastParser);

$this->app->instance(Transistor::class, $service);
```

<a name="binding-interfaces-to-implementations"></a>
### ربط الواجهات بتنفيذاتها

من أقوى ميزات حاوية الخدمات قدرتها على ربط واجهة بتنفيذ (implementation) معيّن. فعلى سبيل المثال، لنفترض أن لدينا واجهة `EventPusher` وتنفيذًا لها هو `RedisEventPusher`. بعد أن نكتب التنفيذ `RedisEventPusher` لهذه الواجهة، يمكننا تسجيله في حاوية الخدمات هكذا:

```php
use App\Contracts\EventPusher;
use App\Services\RedisEventPusher;

$this->app->bind(EventPusher::class, RedisEventPusher::class);
```

تخبر هذه العبارة الحاوية بأن تحقن `RedisEventPusher` عندما يحتاج صنف إلى تنفيذ للواجهة `EventPusher`. والآن يمكننا تحديد نوع الواجهة `EventPusher` في الدالة البانية لصنف تستخرجه الحاوية. تذكّر أن المتحكّمات ومستمعي الأحداث والبرمجيات الوسيطة وأنواعًا متعددة أخرى من الأصناف في تطبيقات Laravel تُستخرج دائمًا باستخدام الحاوية:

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

يوفّر Laravel أيضًا السمة `Bind` لمزيد من الراحة. يمكنك تطبيق هذه السمة على أي واجهة لإخبار Laravel بالتنفيذ الذي ينبغي حقنه تلقائيًا كلما طُلبت تلك الواجهة. وعند استخدام السمة `Bind`، لا حاجة إلى أي تسجيل إضافي للخدمات في مزوّدي الخدمات في تطبيقك.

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

وعلاوة على ذلك، يمكن تطبيق السمتين [Singleton](#singleton-attribute) و[Scoped](#scoped-attribute) للإشارة إلى ما إذا كان ينبغي استخراج روابط الحاوية مرة واحدة أو مرة واحدة لكل دورة حياة طلب أو مهمة:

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

وبالنسبة إلى الروابط التي تعتمد على أي شرط تحدّده، يمكنك استخدام السمة `BindWhen`. يمكن للدالة المغلقة أن تستقبل الحاوية، وينبغي أن تُرجع `true` عندما يجب تطبيق الربط. وتُقيَّم السمتان `Bind` و`BindWhen` بالترتيب الذي أُعلنتا به:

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
### الربط السياقي

قد يكون لديك أحيانًا صنفان يستخدمان الواجهة نفسها، لكنك تريد حقن تنفيذ مختلف في كل منهما. فعلى سبيل المثال، قد يعتمد متحكّمان على تنفيذين مختلفين لـ[العقد (contract)](/docs/{{version}}/contracts) `Illuminate\Contracts\Filesystem\Filesystem`. يوفّر Laravel واجهة بسيطة وسلسة (fluent) لتعريف هذا السلوك:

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

بما أن الربط السياقي يُستخدم كثيرًا لحقن تنفيذات المشغّلات (drivers) أو قيم الإعدادات، يوفّر Laravel مجموعة متنوعة من سمات الربط السياقي التي تتيح حقن هذه الأنواع من القيم دون تعريف الروابط السياقية يدويًا في مزوّدي الخدمات.

فعلى سبيل المثال، يمكن استخدام السمة `Storage` لحقن [قرص تخزين](/docs/{{version}}/filesystem) محدد:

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

تستخرج السمة `RouteParameter` معامل المسار المطابق لاسم المتغير. وإذا لزم الأمر، يمكنك تحديد اسم معامل المسار صراحةً: `#[RouteParameter('photo')]`.

وتستخرج السمة `RequestAttribute` القيمة المخزّنة تحت المفتاح المعطى في [حقيبة سمات](https://symfony.com/doc/current/components/http_foundation.html#accessing-request-data) الطلب الحالي: `#[RequestAttribute('organization')]`.

وبالإضافة إلى ذلك، يوفّر Laravel السمة `CurrentUser` لحقن المستخدم المصادَق عليه حاليًا في مسار أو صنف معيّن:

```php
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

Route::get('/user', function (#[CurrentUser] User $user) {
    return $user;
})->middleware('auth');
```

<a name="defining-custom-attributes"></a>
#### تعريف سمات مخصصة

يمكنك إنشاء سماتك السياقية الخاصة بتنفيذ العقد `Illuminate\Contracts\Container\ContextualAttribute`. وستستدعي الحاوية التابع `resolve` في سمتك، والذي ينبغي أن يستخرج القيمة التي يجب حقنها في الصنف الذي يستخدم السمة. في المثال أدناه، سنعيد تنفيذ السمة `Config` المدمجة في Laravel:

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

قد يكون لديك أحيانًا صنف يتلقى بعض الأصناف المحقونة، لكنه يحتاج أيضًا إلى قيمة أولية (primitive) محقونة مثل عدد صحيح. يمكنك بسهولة استخدام الربط السياقي لحقن أي قيمة يحتاجها صنفك:

```php
use App\Http\Controllers\UserController;

$this->app->when(UserController::class)
    ->needs('$variableName')
    ->give($value);
```

وقد يعتمد صنف أحيانًا على مصفوفة من النسخ [الموسومة](#tagging). وباستخدام التابع `giveTagged`، يمكنك بسهولة حقن جميع روابط الحاوية التي تحمل ذلك الوسم:

```php
$this->app->when(ReportAggregator::class)
    ->needs('$reports')
    ->giveTagged('reports');
```

وإذا احتجت إلى حقن قيمة من أحد ملفات الإعدادات في تطبيقك، يمكنك استخدام التابع `giveConfig`:

```php
$this->app->when(ReportAggregator::class)
    ->needs('$timezone')
    ->giveConfig('app.timezone');
```

<a name="binding-typed-variadics"></a>
### ربط الوسائط المتغيرة العدد المحدَّدة النوع

قد يكون لديك أحيانًا صنف يتلقى مصفوفة من الكائنات المحدَّدة النوع عبر وسيط متغير العدد (variadic) في الدالة البانية:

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

وباستخدام الربط السياقي، يمكنك استخراج هذه التبعية بتمرير دالة مغلقة إلى التابع `give` تُرجع مصفوفة من نسخ `Filter` المستخرجة:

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

وللتسهيل، يمكنك أيضًا تمرير مصفوفة من أسماء الأصناف فقط لتستخرجها الحاوية كلما احتاج `Firewall` إلى نسخ من `Filter`:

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
#### تبعيات الوسوم المتغيرة العدد

قد يكون لصنف أحيانًا تبعية متغيرة العدد محدَّد نوعها بصنف معيّن (`Report ...$reports`). وباستخدام التابعين `needs` و`giveTagged`، يمكنك بسهولة حقن جميع روابط الحاوية التي تحمل ذلك [الوسم](#tagging) لهذه التبعية:

```php
$this->app->when(ReportAggregator::class)
    ->needs(Report::class)
    ->giveTagged('reports');
```

<a name="tagging"></a>
### الوسم

قد تحتاج أحيانًا إلى استخراج جميع الروابط التي تنتمي إلى «فئة» معيّنة. فعلى سبيل المثال، ربما تبني محلّل تقارير يتلقى مصفوفة من تنفيذات مختلفة عديدة للواجهة `Report`. وبعد تسجيل تنفيذات `Report`، يمكنك تعيين وسم لها باستخدام التابع `tag`:

```php
$this->app->bind(CpuReport::class, function () {
    // ...
});

$this->app->bind(MemoryReport::class, function () {
    // ...
});

$this->app->tag([CpuReport::class, MemoryReport::class], 'reports');
```

وبعد وسم الخدمات، يمكنك استخراجها جميعًا بسهولة عبر التابع `tagged` في الحاوية:

```php
$this->app->bind(ReportAnalyzer::class, function (Application $app) {
    return new ReportAnalyzer($app->tagged('reports'));
});
```

<a name="extending-bindings"></a>
### توسيع الخدمات المربوطة

يتيح التابع `extend` تعديل الخدمات المستخرجة. فعلى سبيل المثال، عند استخراج خدمة، يمكنك تشغيل شيفرة إضافية لتزيينها (decorate) أو إعدادها. يقبل التابع `extend` وسيطين: صنف الخدمة التي توسّعها، ودالة مغلقة ينبغي أن تُرجع الخدمة المعدّلة. وتتلقى الدالة المغلقة الخدمة التي يجري استخراجها ونسخة الحاوية:

```php
$this->app->extend(Service::class, function (Service $service, Application $app) {
    return new DecoratedService($service);
});
```

<a name="resolving"></a>
## الاستخراج

<a name="the-make-method"></a>
### التابع `make`

يمكنك استخدام التابع `make` لاستخراج نسخة صنف من الحاوية. يقبل التابع `make` اسم الصنف أو الواجهة التي تريد استخراجها:

```php
use App\Services\Transistor;

$transistor = $this->app->make(Transistor::class);
```

وإذا كانت بعض تبعيات صنفك غير قابلة للاستخراج عبر الحاوية، يمكنك حقنها بتمريرها كمصفوفة ترابطية إلى التابع `makeWith`. فعلى سبيل المثال، يمكننا تمرير وسيط الدالة البانية `$id` الذي تتطلبه الخدمة `Transistor` يدويًا:

```php
use App\Services\Transistor;

$transistor = $this->app->makeWith(Transistor::class, ['id' => 1]);
```

ويمكن استخدام التابع `bound` لمعرفة ما إذا كان صنف أو واجهة قد رُبط صراحةً في الحاوية:

```php
if ($this->app->bound(Transistor::class)) {
    // ...
}
```

وإذا كنت خارج مزوّد الخدمة، في موضع من شيفرتك لا يتوفر فيه المتغير `$app`، فيمكنك استخدام [الواجهة الساكنة](/docs/{{version}}/facades) `App` أو [الدالة المساعدة](/docs/{{version}}/helpers#method-app) `app` لاستخراج نسخة صنف من الحاوية:

```php
use App\Services\Transistor;
use Illuminate\Support\Facades\App;

$transistor = App::make(Transistor::class);

$transistor = app(Transistor::class);
```

وإذا أردت حقن نسخة حاوية Laravel نفسها في صنف تستخرجه الحاوية، يمكنك تحديد نوع الصنف `Illuminate\Container\Container` في الدالة البانية لصنفك:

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

وبدلًا من ذلك، وهو الأهم، يمكنك تحديد نوع التبعية في الدالة البانية لصنف تستخرجه الحاوية، ويشمل ذلك [المتحكّمات](/docs/{{version}}/controllers) و[مستمعي الأحداث](/docs/{{version}}/events) و[البرمجيات الوسيطة](/docs/{{version}}/middleware) وغيرها. كما يمكنك تحديد نوع التبعيات في التابع `handle` الخاص بـ[مهام قائمة الانتظار](/docs/{{version}}/queues). وعمليًا، هذه هي الطريقة التي ينبغي أن تُستخرج بها معظم كائناتك عبر الحاوية.

فعلى سبيل المثال، يمكنك تحديد نوع خدمة يعرّفها تطبيقك في الدالة البانية لمتحكّم. وستُستخرج الخدمة وتُحقن في الصنف تلقائيًا:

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
## استدعاء التوابع والحقن فيها

قد ترغب أحيانًا في استدعاء تابع على نسخة كائن مع السماح للحاوية بحقن تبعيات ذلك التابع تلقائيًا. فعلى سبيل المثال، لنفترض الصنف التالي:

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

يمكنك استدعاء التابع `generate` عبر الحاوية هكذا:

```php
use App\PodcastStats;
use Illuminate\Support\Facades\App;

$stats = App::call([new PodcastStats, 'generate']);
```

يقبل التابع `call` أي قيمة PHP قابلة للاستدعاء (callable). ويمكن حتى استخدام التابع `call` في الحاوية لاستدعاء دالة مغلقة مع حقن تبعياتها تلقائيًا:

```php
use App\Services\AppleMusic;
use Illuminate\Support\Facades\App;

$result = App::call(function (AppleMusic $apple) {
    // ...
});
```

<a name="container-events"></a>
## أحداث الحاوية

تُطلق حاوية الخدمات حدثًا في كل مرة تستخرج فيها كائنًا. ويمكنك الاستماع إلى هذا الحدث باستخدام التابع `resolving`:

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

وكما ترى، يُمرَّر الكائن الذي يجري استخراجه إلى دالة رد النداء (callback)، مما يتيح لك ضبط أي خصائص إضافية عليه قبل تسليمه إلى مستهلكه.

<a name="rebinding"></a>
### إعادة الربط

يتيح لك التابع `rebinding` الاستماع إلى لحظة إعادة ربط خدمة في الحاوية، أي تسجيلها مرة أخرى أو تجاوزها بعد ربطها الأول. وقد يفيد ذلك عندما تحتاج إلى تحديث التبعيات أو تعديل السلوك في كل مرة يُحدَّث فيها ربط معيّن:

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

تنفّذ حاوية الخدمات في Laravel الواجهة [PSR-11](https://github.com/php-fig/fig-standards/blob/master/accepted/PSR-11-container.md). لذلك يمكنك تحديد نوع واجهة حاوية PSR-11 للحصول على نسخة من حاوية Laravel:

```php
use App\Services\Transistor;
use Psr\Container\ContainerInterface;

Route::get('/', function (ContainerInterface $container) {
    $service = $container->get(Transistor::class);

    // ...
});
```

يُرمى استثناء إذا تعذّر استخراج المعرّف المعطى. وسيكون الاستثناء نسخة من `Psr\Container\NotFoundExceptionInterface` إذا لم يُربط المعرّف أبدًا. وإذا كان المعرّف مربوطًا لكن تعذّر استخراجه، فسيُرمى استثناء من نوع `Psr\Container\ContainerExceptionInterface`.
