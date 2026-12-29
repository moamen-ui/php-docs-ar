# الواجهات الساكنة (Facades)

- [مقدمة](#introduction)
- [متى تستخدم الواجهات الساكنة](#when-to-use-facades)
    - [الواجهات الساكنة مقابل حقن التبعيات](#facades-vs-dependency-injection)
    - [الواجهات الساكنة مقابل الدوال المساعدة](#facades-vs-helper-functions)
- [كيف تعمل الواجهات الساكنة](#how-facades-work)
- [الواجهات الساكنة الفورية](#real-time-facades)
- [مرجع أصناف الواجهات الساكنة](#facade-class-reference)

<a name="introduction"></a>
## مقدمة

سترى في توثيق Laravel أمثلة شيفرة تتفاعل مع ميزات Laravel عبر «الواجهات الساكنة» (facades). توفّر الواجهات الساكنة واجهة «ساكنة» (static) للأصناف المتاحة في [حاوية الخدمات](/docs/{{version}}/container) (service container) الخاصة بالتطبيق. يأتي Laravel مع عدد كبير من الواجهات الساكنة التي تتيح الوصول إلى جميع ميزاته تقريبًا.

تعمل واجهات Laravel الساكنة بوصفها «وكلاءً ساكنين» (static proxies) للأصناف الكامنة وراءها في حاوية الخدمات، فتمنحك صياغة موجزة وتعبيرية مع قابلية اختبار ومرونة أكبر مما توفّره التوابع الساكنة التقليدية. ولا بأس إن لم تفهم طريقة عمل الواجهات الساكنة فهمًا كاملًا، فاستمر في التعلم وسيتضح لك الأمر مع الوقت.

تُعرَّف جميع واجهات Laravel الساكنة في مساحة الأسماء (namespace) `Illuminate\Support\Facades`. لذلك يمكننا الوصول إلى واجهة ساكنة بسهولة على النحو التالي:

```php
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;

Route::get('/cache', function () {
    return Cache::get('key');
});
```

تستخدم أمثلة كثيرة في توثيق Laravel الواجهات الساكنة لتوضيح ميزات إطار العمل المختلفة.

<a name="helper-functions"></a>
#### الدوال المساعدة

استكمالًا للواجهات الساكنة، يقدّم Laravel مجموعة متنوعة من «الدوال المساعدة» (helper functions) العامة التي تجعل التعامل مع ميزات Laravel الشائعة أسهل. من الدوال المساعدة الشائعة التي قد تتعامل معها `view` و`response` و`url` و`config` وغيرها. وتُوثَّق كل دالة مساعدة يقدّمها Laravel مع الميزة المرتبطة بها، لكن القائمة الكاملة متاحة في [توثيق الدوال المساعدة](/docs/{{version}}/helpers) المخصص.

فمثلًا، بدلًا من استخدام الواجهة الساكنة `Illuminate\Support\Facades\Response` لتوليد استجابة JSON، يمكننا ببساطة استخدام الدالة `response`. ولأن الدوال المساعدة متاحة عالميًا، لا تحتاج إلى استيراد أي صنف لاستخدامها:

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
## متى تستخدم الواجهات الساكنة

للواجهات الساكنة فوائد كثيرة. فهي توفّر صياغة موجزة سهلة التذكّر تتيح لك استخدام ميزات Laravel دون تذكّر أسماء أصناف طويلة يجب حقنها أو إعدادها يدويًا. وفضلًا عن ذلك، فهي سهلة الاختبار بسبب استخدامها الفريد للتوابع الديناميكية في PHP.

لكن ينبغي توخي بعض الحذر عند استخدامها. الخطر الرئيسي للواجهات الساكنة هو «تضخّم نطاق» الصنف (scope creep). فبما أنها سهلة الاستخدام ولا تتطلب حقنًا، قد يسهل أن يستمر صنفك في النمو ويستخدم عدة واجهات ساكنة داخله. أما مع حقن التبعيات (dependency injection)، فيخفّ هذا الاحتمال لأن الدالة البانية (constructor) الكبيرة تنبّهك بصريًا إلى أن صنفك يكبر أكثر من اللازم. لذلك انتبه جيدًا إلى حجم صنفك عند استخدام الواجهات الساكنة كي يبقى نطاق مسؤوليته ضيقًا. وإذا كبر الصنف أكثر من اللازم، ففكّر في تقسيمه إلى عدة أصناف أصغر.

<a name="facades-vs-dependency-injection"></a>
### الواجهات الساكنة مقابل حقن التبعيات

من أهم فوائد حقن التبعيات القدرة على استبدال تنفيذ (implementation) الصنف المحقون. وهذا مفيد أثناء الاختبار لأنك تستطيع حقن محاكاة (mock) أو بديل تجريبي (stub) والتأكد من استدعاء توابع معينة عليه.

لا يمكن عادةً محاكاة تابع ساكن حقيقي في صنف أو وضع بديل تجريبي له. لكن بما أن الواجهات الساكنة تستخدم توابع ديناميكية لتمرير استدعاءات التوابع إلى كائنات تُستخرج من حاوية الخدمات، فيمكننا فعليًا اختبارها تمامًا كما نختبر نسخة صنف محقونة. فمثلًا، بافتراض المسار (route) التالي:

```php
use Illuminate\Support\Facades\Cache;

Route::get('/cache', function () {
    return Cache::get('key');
});
```

يمكننا باستخدام توابع اختبار الواجهات الساكنة في Laravel كتابة الاختبار التالي للتحقق من أن التابع `Cache::get` استُدعي بالوسيط الذي نتوقعه:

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
### الواجهات الساكنة مقابل الدوال المساعدة

إضافةً إلى الواجهات الساكنة، يتضمن Laravel مجموعة متنوعة من الدوال «المساعدة» التي تؤدي مهام شائعة مثل توليد العروض (views) وإطلاق الأحداث وإرسال المهام (jobs) وإرسال استجابات HTTP. وكثير من هذه الدوال المساعدة يؤدي الوظيفة نفسها التي تؤديها واجهة ساكنة مقابلة. فمثلًا، استدعاء الواجهة الساكنة واستدعاء الدالة المساعدة التاليان متكافئان:

```php
return Illuminate\Support\Facades\View::make('profile');

return view('profile');
```

لا يوجد أي فرق عملي بين الواجهات الساكنة والدوال المساعدة. وعند استخدام الدوال المساعدة، يمكنك اختبارها تمامًا كما تختبر الواجهة الساكنة المقابلة. فمثلًا، بافتراض المسار التالي:

```php
Route::get('/cache', function () {
    return cache('key');
});
```

ستستدعي الدالة المساعدة `cache` التابع `get` في الصنف الكامن وراء الواجهة الساكنة `Cache`. لذلك، رغم أننا نستخدم الدالة المساعدة، يمكننا كتابة الاختبار التالي للتحقق من أن التابع استُدعي بالوسيط الذي نتوقعه:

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
## كيف تعمل الواجهات الساكنة

في تطبيق Laravel، الواجهة الساكنة هي صنف يتيح الوصول إلى كائن من الحاوية. والآلية التي تحقق ذلك موجودة في الصنف `Facade`. وتوسّع واجهات Laravel الساكنة، وأي واجهات ساكنة مخصصة تنشئها، الصنف الأساسي `Illuminate\Support\Facades\Facade`.

يستخدم الصنف الأساسي `Facade` التابع السحري `__callStatic()` لتحويل الاستدعاءات من واجهتك الساكنة إلى كائن يُستخرج من الحاوية. في المثال التالي، يجري استدعاء نظام التخزين المؤقت في Laravel. وبمجرد النظر إلى هذه الشيفرة، قد يظن المرء أن التابع الساكن `get` يُستدعى في الصنف `Cache`:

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

لاحظ أننا «نستورد» الواجهة الساكنة `Cache` قرب أعلى الملف. تعمل هذه الواجهة الساكنة وكيلًا للوصول إلى التنفيذ الكامن وراء الواجهة (interface) `Illuminate\Contracts\Cache\Factory`، وتُمرَّر أي استدعاءات نجريها عبرها إلى النسخة الكامنة من خدمة التخزين المؤقت في Laravel.

وإذا نظرنا إلى الصنف `Illuminate\Support\Facades\Cache`، فسنرى أنه لا يحتوي على تابع ساكن اسمه `get`:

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

بدلًا من ذلك، توسّع الواجهة الساكنة `Cache` الصنف الأساسي `Facade` وتعرّف التابع `getFacadeAccessor()`. ومهمة هذا التابع إرجاع اسم ربط (binding) في حاوية الخدمات. وعندما يشير مستخدم إلى أي تابع ساكن في الواجهة الساكنة `Cache`، يستخرج Laravel الربط `cache` من [حاوية الخدمات](/docs/{{version}}/container) وينفّذ التابع المطلوب (وهو هنا `get`) على ذلك الكائن.

<a name="real-time-facades"></a>
## الواجهات الساكنة الفورية

باستخدام الواجهات الساكنة الفورية (real-time facades)، يمكنك التعامل مع أي صنف في تطبيقك كأنه واجهة ساكنة. ولتوضيح طريقة استخدامها، لننظر أولًا في شيفرة لا تستخدمها. فلنفترض مثلًا أن النموذج `Podcast` يحتوي على التابع `publish`، لكننا نحتاج إلى حقن نسخة من `Publisher` لنشر البودكاست:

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

حقن تنفيذ الناشر في التابع يتيح لنا اختبار التابع بمعزل عن غيره بسهولة، لأننا نستطيع محاكاة الناشر المحقون. لكنه يلزمنا بتمرير نسخة من الناشر في كل مرة نستدعي فيها التابع `publish`. أما باستخدام الواجهات الساكنة الفورية، فنحافظ على قابلية الاختبار نفسها دون أن نضطر إلى تمرير نسخة `Publisher` صراحةً. لتوليد واجهة ساكنة فورية، أضف البادئة `Facades` إلى مساحة أسماء الصنف المستورد:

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

عند استخدام الواجهة الساكنة الفورية، يُستخرج تنفيذ الناشر من حاوية الخدمات اعتمادًا على الجزء الذي يلي البادئة `Facades` من اسم الواجهة أو الصنف. وعند الاختبار، يمكننا استخدام الدوال المساعدة المضمّنة في Laravel لاختبار الواجهات الساكنة من أجل محاكاة هذا الاستدعاء:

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
## مرجع أصناف الواجهات الساكنة

ستجد أدناه كل واجهة ساكنة والصنف الكامن وراءها. وهذا مفيد للتعمق بسرعة في توثيق واجهة البرمجة (API) للصنف الجذر (facade root) لأي واجهة ساكنة. كما أُدرج مفتاح [الربط في حاوية الخدمات](/docs/{{version}}/container) حيثما انطبق ذلك.

<div class="overflow-auto">

| الواجهة الساكنة | الصنف | الربط في حاوية الخدمات |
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
