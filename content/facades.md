# الـ facades

- [مقدمة](#introduction)
- [متى تستخدم الـ facades](#when-to-use-facades)
    - [الـ facades مقابل الـ dependency injection](#facades-vs-dependency-injection)
    - [الـ facades مقابل الدوال المساعدة](#facades-vs-helper-functions)
- [كيف تعمل الـ facades](#how-facades-work)
- [الـ facades الفورية](#real-time-facades)
- [مرجع أصناف الـ facades](#facade-class-reference)

<a name="introduction"></a>
## مقدمة

سترى في توثيق Laravel أمثلة شيفرة تتفاعل مع ميزات Laravel عبر الـ facades. توفّر الـ facades واجهة (interface) «ثابتة» (static) للأصناف (class) المتاحة في [الـ service container](/docs/{{version}}/container) الخاص بالتطبيق. يأتي Laravel مع عدد كبير من الـ facades التي تتيح الوصول إلى جميع ميزاته تقريبًا.

تعمل الـ facades في Laravel بوصفها «وكلاء ثابتين» (static proxies) للأصناف الكامنة وراءها في الـ service container، فتمنحك صياغة (syntax) موجزة وتعبيرية مع قابلية اختبار ومرونة أكبر مما توفّره دوال الأصناف (method) الثابتة التقليدية. ولا بأس إن لم تفهم طريقة عمل الـ facades فهمًا كاملًا، فاستمر في التعلم وسيتضح لك الأمر مع الوقت.

تُعرَّف جميع الـ facades في Laravel في مساحة الأسماء (namespace) `Illuminate\Support\Facades`. لذلك يمكننا الوصول إلى الـ facade بسهولة على النحو التالي:

```php
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;

Route::get('/cache', function () {
    return Cache::get('key');
});
```

تستخدم أمثلة كثيرة في توثيق Laravel الـ facades لتوضيح ميزات إطار العمل (framework) المختلفة.

<a name="helper-functions"></a>
#### الدوال المساعدة

استكمالًا للـ facades، يقدّم Laravel مجموعة متنوعة من «الدوال المساعدة» (helper function) العامة التي تجعل التعامل مع ميزات Laravel الشائعة أسهل. من الدوال المساعدة الشائعة التي قد تتعامل معها `view` و`response` و`url` و`config` وغيرها. وتُوثَّق كل دالة مساعدة يقدّمها Laravel مع الميزة المرتبطة بها، لكن القائمة الكاملة متاحة في [توثيق الدوال المساعدة](/docs/{{version}}/helpers) المخصص.

فمثلًا، بدلًا من استخدام الـ facade `Illuminate\Support\Facades\Response` لتوليد استجابة (response) JSON، يمكننا ببساطة استخدام الدالة `response`. ولأن الدوال المساعدة متاحة عالميًا، لا تحتاج إلى استيراد أي صنف (class) لاستخدامها:

```php
use Illuminate\Support\Facades\Response;

Route::get('/users', function () {
    return Response::json([
        // ...
    ]);
});

Route::get('/users', function () {
    return response()->json([
        // ...
    ]);
});
```

<a name="when-to-use-facades"></a>
## متى تستخدم الـ facades

للـ facades فوائد كثيرة. فهي توفّر صياغة (syntax) موجزة سهلة التذكّر تتيح لك استخدام ميزات Laravel دون تذكّر أسماء أصناف (class) طويلة يجب حقنها أو إعدادها يدويًا. وفضلًا عن ذلك، فهي سهلة الاختبار بسبب استخدامها الفريد لدوال الأصناف (method) الديناميكية في PHP.

لكن ينبغي توخي بعض الحذر عند استخدامها. الخطر الرئيسي للـ facades هو «تضخّم نطاق» الصنف (scope creep). فبما أنها سهلة الاستخدام ولا تتطلب حقنًا، قد يسهل أن يستمر صنفك في النمو ويستخدم عدة facades داخله. أما مع الـ dependency injection، فيخفّ هذا الاحتمال لأن الـ constructor الكبير ينبّهك بصريًا إلى أن صنفك يكبر أكثر من اللازم. لذلك انتبه جيدًا إلى حجم صنفك عند استخدام الـ facades كي يبقى نطاق مسؤوليته ضيقًا. وإذا كبر الصنف أكثر من اللازم، ففكّر في تقسيمه إلى عدة أصناف أصغر.

<a name="facades-vs-dependency-injection"></a>
### الـ facades مقابل الـ dependency injection

من أهم فوائد الـ dependency injection القدرة على استبدال تنفيذ (implementation) الصنف (class) المحقون. وهذا مفيد أثناء الاختبار لأنك تستطيع حقن mock أو stub والتأكد من استدعاء بعض دوال الصنف (method) عليه.

لا يمكن عادةً عمل mock أو stub لدالة ثابتة (static) حقيقية في صنف. لكن بما أن الـ facades تستخدم دوالًا ديناميكية لتمرير استدعاءات الدوال إلى كائنات (object) تُستخرج من الـ service container، فيمكننا فعليًا اختبارها تمامًا كما نختبر نسخة (instance) صنف محقون. فمثلًا، بافتراض الـ route التالي:

```php
use Illuminate\Support\Facades\Cache;

Route::get('/cache', function () {
    return Cache::get('key');
});
```

يمكننا باستخدام دوال اختبار الـ facades في Laravel كتابة الاختبار التالي للتحقق من أن الدالة `Cache::get` استُدعيت بالوسيط (argument) الذي نتوقعه:

```php tab=Pest
use Illuminate\Support\Facades\Cache;

test('basic example', function () {
    Cache::shouldReceive('get')
        ->with('key')
        ->andReturn('value');

    $response = $this->get('/cache');

    $response->assertSee('value');
});
```

```php tab=PHPUnit
use Illuminate\Support\Facades\Cache;

/**
 * A basic functional test example.
 */
public function test_basic_example(): void
{
    Cache::shouldReceive('get')
        ->with('key')
        ->andReturn('value');

    $response = $this->get('/cache');

    $response->assertSee('value');
}
```

<a name="facades-vs-helper-functions"></a>
### الـ facades مقابل الدوال المساعدة

إضافةً إلى الـ facades، يتضمن Laravel مجموعة متنوعة من الدوال (function) «المساعدة» التي تؤدي مهام شائعة مثل توليد الـ views وإطلاق الأحداث (event) وعمل dispatch للـ jobs وإرسال استجابات (response) HTTP. وكثير من هذه الدوال المساعدة يؤدي الوظيفة نفسها التي يؤديها facade مقابل. فمثلًا، استدعاء الـ facade واستدعاء الدالة المساعدة التاليان متكافئان:

```php
return Illuminate\Support\Facades\View::make('profile');

return view('profile');
```

لا يوجد أي فرق عملي بين الـ facades والدوال المساعدة. وعند استخدام الدوال المساعدة، يمكنك اختبارها تمامًا كما تختبر الـ facade المقابل. فمثلًا، بافتراض الـ route التالي:

```php
Route::get('/cache', function () {
    return cache('key');
});
```

سيستدعي الـ helper `cache` الدالة `get` في الصنف (class) الكامن وراء الـ facade `Cache`. لذلك، رغم أننا نستخدم الدالة المساعدة، يمكننا كتابة الاختبار التالي للتحقق من أن دالة الصنف (method) استُدعيت بالوسيط (argument) الذي نتوقعه:

```php
use Illuminate\Support\Facades\Cache;

/**
 * A basic functional test example.
 */
public function test_basic_example(): void
{
    Cache::shouldReceive('get')
        ->with('key')
        ->andReturn('value');

    $response = $this->get('/cache');

    $response->assertSee('value');
}
```

<a name="how-facades-work"></a>
## كيف تعمل الـ facades

في تطبيق Laravel، الـ facade هو صنف (class) يتيح الوصول إلى كائن (object) من الـ container. والآلية التي تحقق ذلك موجودة في الصنف `Facade`. وتوسّع الـ facades في Laravel، وأي facades مخصصة تنشئها، الصنف الأساسي `Illuminate\Support\Facades\Facade`.

يستخدم الصنف الأساسي `Facade` الدالة السحرية `__callStatic()` لتحويل الاستدعاءات من الـ facade إلى كائن يُستخرج من الـ container. في المثال التالي، يجري استدعاء نظام الـ cache في Laravel. وبمجرد النظر إلى هذه الشيفرة، قد يظن المرء أن الدالة الثابتة `get` تُستدعى في الصنف `Cache`:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Cache;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show the profile for the given user.
     */
    public function showProfile(string $id): View
    {
        $user = Cache::get('user:'.$id);

        return view('profile', ['user' => $user]);
    }
}
```

لاحظ أننا «نستورد» الـ facade `Cache` قرب أعلى الملف. يعمل هذا الـ facade وكيلًا للوصول إلى التنفيذ (implementation) الكامن وراء الواجهة (interface) `Illuminate\Contracts\Cache\Factory`، وتُمرَّر أي استدعاءات نجريها عبره إلى النسخة (instance) الكامنة من خدمة الـ cache في Laravel.

وإذا نظرنا إلى الصنف `Illuminate\Support\Facades\Cache`، فسنرى أنه لا يحتوي على دالة ثابتة (static) اسمها `get`:

```php
class Cache extends Facade
{
    /**
     * Get the registered name of the component.
     */
    protected static function getFacadeAccessor(): string
    {
        return 'cache';
    }
}
```

بدلًا من ذلك، يوسّع الـ facade `Cache` الصنف الأساسي `Facade` ويعرّف الدالة `getFacadeAccessor()`. ومهمتها إرجاع اسم binding في الـ service container. وعندما يشير مستخدم إلى أي دالة ثابتة في الـ facade `Cache`، يستخرج Laravel الـ binding `cache` من [الـ service container](/docs/{{version}}/container) وينفّذ الدالة المطلوبة (وهي هنا `get`) على ذلك الكائن.

<a name="real-time-facades"></a>
## الـ facades الفورية

باستخدام الـ facades الفورية (real-time facades)، يمكنك التعامل مع أي صنف (class) في تطبيقك كأنه facade. ولتوضيح طريقة استخدامها، لننظر أولًا في شيفرة لا تستخدمها. فلنفترض مثلًا أن الـ model `Podcast` يحتوي على الدالة `publish`، لكننا نحتاج إلى حقن نسخة (instance) من `Publisher` لنشر البودكاست:

```php
<?php

namespace App\Models;

use App\Contracts\Publisher;
use Illuminate\Database\Eloquent\Model;

class Podcast extends Model
{
    /**
     * Publish the podcast.
     */
    public function publish(Publisher $publisher): void
    {
        $this->update(['publishing' => now()]);

        $publisher->publish($this);
    }
}
```

حقن تنفيذ (implementation) الناشر في دالة الصنف (method) يتيح لنا اختبارها بمعزل عن غيرها بسهولة، لأننا نستطيع عمل mock للناشر المحقون. لكنه يلزمنا بتمرير نسخة من الناشر في كل مرة نستدعي فيها الدالة `publish`. أما باستخدام الـ facades الفورية، فنحافظ على قابلية الاختبار نفسها دون أن نضطر إلى تمرير نسخة `Publisher` صراحةً. لتوليد facade فوري، أضف البادئة `Facades` إلى مساحة أسماء (namespace) الصنف المستورد:

```php
<?php

namespace App\Models;

use App\Contracts\Publisher; // [tl! remove]
use Facades\App\Contracts\Publisher; // [tl! add]
use Illuminate\Database\Eloquent\Model;

class Podcast extends Model
{
    /**
     * Publish the podcast.
     */
    public function publish(Publisher $publisher): void // [tl! remove]
    public function publish(): void // [tl! add]
    {
        $this->update(['publishing' => now()]);

        $publisher->publish($this); // [tl! remove]
        Publisher::publish($this); // [tl! add]
    }
}
```

عند استخدام الـ facade الفوري، يُستخرج تنفيذ الناشر من الـ service container اعتمادًا على الجزء الذي يلي البادئة `Facades` من اسم الواجهة (interface) أو الصنف. وعند الاختبار، يمكننا استخدام الـ helpers المضمّنة في Laravel لاختبار الـ facades من أجل عمل mock لهذا الاستدعاء:

```php tab=Pest
<?php

use App\Models\Podcast;
use Facades\App\Contracts\Publisher;
use Illuminate\Foundation\Testing\RefreshDatabase;

pest()->use(RefreshDatabase::class);

test('podcast can be published', function () {
    $podcast = Podcast::factory()->create();

    Publisher::shouldReceive('publish')->once()->with($podcast);

    $podcast->publish();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Models\Podcast;
use Facades\App\Contracts\Publisher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PodcastTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A test example.
     */
    public function test_podcast_can_be_published(): void
    {
        $podcast = Podcast::factory()->create();

        Publisher::shouldReceive('publish')->once()->with($podcast);

        $podcast->publish();
    }
}
```

<a name="facade-class-reference"></a>
## مرجع أصناف الـ facades

ستجد أدناه كل facade والصنف (class) الكامن وراءه. وهذا مفيد للتعمق بسرعة في توثيق الـ API للـ facade root لأي facade. كما أُدرج مفتاح [الـ binding في الـ service container](/docs/{{version}}/container) حيثما انطبق ذلك.

<div class="overflow-auto">

| الـ facade | الصنف | الـ binding في الـ service container |
| --- | --- | --- |
| App | [Illuminate\Foundation\Application](https://api.laravel.com/docs/{{version}}/Illuminate/Foundation/Application.html) | `app` |
| Artisan | [Illuminate\Contracts\Console\Kernel](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Console/Kernel.html) | &nbsp; |
| Auth (نسخة) | [Illuminate\Contracts\Auth\Guard](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Auth/Guard.html) | `auth.driver` |
| Auth | [Illuminate\Auth\AuthManager](https://api.laravel.com/docs/{{version}}/Illuminate/Auth/AuthManager.html) | `auth` |
| Blade | [Illuminate\View\Compilers\BladeCompiler](https://api.laravel.com/docs/{{version}}/Illuminate/View/Compilers/BladeCompiler.html) | `blade.compiler` |
| Broadcast (نسخة) | [Illuminate\Contracts\Broadcasting\Broadcaster](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Broadcasting/Broadcaster.html) | &nbsp; |
| Broadcast | [Illuminate\Contracts\Broadcasting\Factory](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Broadcasting/Factory.html) | &nbsp; |
| Bus | [Illuminate\Contracts\Bus\Dispatcher](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Bus/Dispatcher.html) | &nbsp; |
| Cache (نسخة) | [Illuminate\Cache\Repository](https://api.laravel.com/docs/{{version}}/Illuminate/Cache/Repository.html) | `cache.store` |
| Cache | [Illuminate\Cache\CacheManager](https://api.laravel.com/docs/{{version}}/Illuminate/Cache/CacheManager.html) | `cache` |
| Cloud | [Illuminate\Foundation\Cloud\CloudManager](https://api.laravel.com/docs/{{version}}/Illuminate/Foundation/Cloud/CloudManager.html) | &nbsp; |
| Config | [Illuminate\Config\Repository](https://api.laravel.com/docs/{{version}}/Illuminate/Config/Repository.html) | `config` |
| Context | [Illuminate\Log\Context\Repository](https://api.laravel.com/docs/{{version}}/Illuminate/Log/Context/Repository.html) | &nbsp; |
| Cookie | [Illuminate\Cookie\CookieJar](https://api.laravel.com/docs/{{version}}/Illuminate/Cookie/CookieJar.html) | `cookie` |
| Crypt | [Illuminate\Encryption\Encrypter](https://api.laravel.com/docs/{{version}}/Illuminate/Encryption/Encrypter.html) | `encrypter` |
| Date | [Illuminate\Support\DateFactory](https://api.laravel.com/docs/{{version}}/Illuminate/Support/DateFactory.html) | `date` |
| DB (نسخة) | [Illuminate\Database\Connection](https://api.laravel.com/docs/{{version}}/Illuminate/Database/Connection.html) | `db.connection` |
| DB | [Illuminate\Database\DatabaseManager](https://api.laravel.com/docs/{{version}}/Illuminate/Database/DatabaseManager.html) | `db` |
| Event | [Illuminate\Events\Dispatcher](https://api.laravel.com/docs/{{version}}/Illuminate/Events/Dispatcher.html) | `events` |
| Exceptions (نسخة) | [Illuminate\Contracts\Debug\ExceptionHandler](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Debug/ExceptionHandler.html) | &nbsp; |
| Exceptions | [Illuminate\Foundation\Exceptions\Handler](https://api.laravel.com/docs/{{version}}/Illuminate/Foundation/Exceptions/Handler.html) | &nbsp; |
| File | [Illuminate\Filesystem\Filesystem](https://api.laravel.com/docs/{{version}}/Illuminate/Filesystem/Filesystem.html) | `files` |
| Gate | [Illuminate\Contracts\Auth\Access\Gate](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Auth/Access/Gate.html) | &nbsp; |
| Hash | [Illuminate\Contracts\Hashing\Hasher](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Hashing/Hasher.html) | `hash` |
| Http | [Illuminate\Http\Client\Factory](https://api.laravel.com/docs/{{version}}/Illuminate/Http/Client/Factory.html) | &nbsp; |
| Lang | [Illuminate\Translation\Translator](https://api.laravel.com/docs/{{version}}/Illuminate/Translation/Translator.html) | `translator` |
| Log | [Illuminate\Log\LogManager](https://api.laravel.com/docs/{{version}}/Illuminate/Log/LogManager.html) | `log` |
| Mail (نسخة) | [Illuminate\Mail\Mailer](https://api.laravel.com/docs/{{version}}/Illuminate/Mail/Mailer.html) | `mailer` |
| Mail | [Illuminate\Mail\MailManager](https://api.laravel.com/docs/{{version}}/Illuminate/Mail/MailManager.html) | `mail.manager` |
| Notification | [Illuminate\Notifications\ChannelManager](https://api.laravel.com/docs/{{version}}/Illuminate/Notifications/ChannelManager.html) | &nbsp; |
| Password (نسخة) | [Illuminate\Auth\Passwords\PasswordBroker](https://api.laravel.com/docs/{{version}}/Illuminate/Auth/Passwords/PasswordBroker.html) | `auth.password.broker` |
| Password | [Illuminate\Auth\Passwords\PasswordBrokerManager](https://api.laravel.com/docs/{{version}}/Illuminate/Auth/Passwords/PasswordBrokerManager.html) | `auth.password` |
| Pipeline (نسخة) | [Illuminate\Pipeline\Pipeline](https://api.laravel.com/docs/{{version}}/Illuminate/Pipeline/Pipeline.html) | &nbsp; |
| Process | [Illuminate\Process\Factory](https://api.laravel.com/docs/{{version}}/Illuminate/Process/Factory.html) | &nbsp; |
| Queue (الصنف الأساسي) | [Illuminate\Queue\Queue](https://api.laravel.com/docs/{{version}}/Illuminate/Queue/Queue.html) | &nbsp; |
| Queue (نسخة) | [Illuminate\Contracts\Queue\Queue](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Queue/Queue.html) | `queue.connection` |
| Queue | [Illuminate\Queue\QueueManager](https://api.laravel.com/docs/{{version}}/Illuminate/Queue/QueueManager.html) | `queue` |
| RateLimiter | [Illuminate\Cache\RateLimiter](https://api.laravel.com/docs/{{version}}/Illuminate/Cache/RateLimiter.html) | &nbsp; |
| Redirect | [Illuminate\Routing\Redirector](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Redirector.html) | `redirect` |
| Redis (نسخة) | [Illuminate\Redis\Connections\Connection](https://api.laravel.com/docs/{{version}}/Illuminate/Redis/Connections/Connection.html) | `redis.connection` |
| Redis | [Illuminate\Redis\RedisManager](https://api.laravel.com/docs/{{version}}/Illuminate/Redis/RedisManager.html) | `redis` |
| Request | [Illuminate\Http\Request](https://api.laravel.com/docs/{{version}}/Illuminate/Http/Request.html) | `request` |
| Response (نسخة) | [Illuminate\Http\Response](https://api.laravel.com/docs/{{version}}/Illuminate/Http/Response.html) | &nbsp; |
| Response | [Illuminate\Contracts\Routing\ResponseFactory](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Routing/ResponseFactory.html) | &nbsp; |
| Route | [Illuminate\Routing\Router](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/Router.html) | `router` |
| Schedule | [Illuminate\Console\Scheduling\Schedule](https://api.laravel.com/docs/{{version}}/Illuminate/Console/Scheduling/Schedule.html) | &nbsp; |
| Schema | [Illuminate\Database\Schema\Builder](https://api.laravel.com/docs/{{version}}/Illuminate/Database/Schema/Builder.html) | &nbsp; |
| Session (نسخة) | [Illuminate\Session\Store](https://api.laravel.com/docs/{{version}}/Illuminate/Session/Store.html) | `session.store` |
| Session | [Illuminate\Session\SessionManager](https://api.laravel.com/docs/{{version}}/Illuminate/Session/SessionManager.html) | `session` |
| Storage (نسخة) | [Illuminate\Contracts\Filesystem\Filesystem](https://api.laravel.com/docs/{{version}}/Illuminate/Contracts/Filesystem/Filesystem.html) | `filesystem.disk` |
| Storage | [Illuminate\Filesystem\FilesystemManager](https://api.laravel.com/docs/{{version}}/Illuminate/Filesystem/FilesystemManager.html) | `filesystem` |
| URL | [Illuminate\Routing\UrlGenerator](https://api.laravel.com/docs/{{version}}/Illuminate/Routing/UrlGenerator.html) | `url` |
| Validator (نسخة) | [Illuminate\Validation\Validator](https://api.laravel.com/docs/{{version}}/Illuminate/Validation/Validator.html) | &nbsp; |
| Validator | [Illuminate\Validation\Factory](https://api.laravel.com/docs/{{version}}/Illuminate/Validation/Factory.html) | `validator` |
| View (نسخة) | [Illuminate\View\View](https://api.laravel.com/docs/{{version}}/Illuminate/View/View.html) | &nbsp; |
| View | [Illuminate\View\Factory](https://api.laravel.com/docs/{{version}}/Illuminate/View/Factory.html) | `view` |
| Vite | [Illuminate\Foundation\Vite](https://api.laravel.com/docs/{{version}}/Illuminate/Foundation/Vite.html) | &nbsp; |

</div>
