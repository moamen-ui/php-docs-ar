# الـ service providers

- [مقدمة](#introduction)
- [كتابة الـ service providers](#writing-service-providers)
    - [الدالة Register](#the-register-method)
    - [الدالة Boot](#the-boot-method)
- [تسجيل الـ providers](#registering-providers)
- [الـ providers المؤجَّلة](#deferred-providers)

<a name="introduction"></a>
## مقدمة

الـ service providers هي المكان المركزي لعمل bootstrap لتطبيق Laravel بجميع أجزائه. يُعمل bootstrap لتطبيقك، وكذلك لجميع الخدمات الأساسية في Laravel، عبر الـ service providers.

لكن ماذا نعني بعبارة «عمل bootstrap»؟ نعني بها عمومًا **تسجيل** الأشياء، ومنها تسجيل الـ bindings في الـ service container، وتسجيل الـ event listeners، والـ middleware، وحتى الـ routes. الـ service providers هي المكان المركزي لإعداد تطبيقك.

يستخدم Laravel عشرات من الـ service providers داخليًا لعمل bootstrap لخدماته الأساسية، مثل خدمة البريد والـ queue والـ cache وغيرها. كثير من هذه الـ providers «مؤجَّلة» (deferred)، أي أنها لا تُحمَّل مع كل طلب (request)، بل فقط عند الحاجة الفعلية إلى الخدمات التي توفرها.

يُسجَّل جميع الـ service providers التي يعرّفها المستخدم في الملف `bootstrap/providers.php`. ستتعلم في التوثيق التالي كيف تكتب الـ service providers الخاصة بك وكيف تسجّلها في تطبيق Laravel.

> [!NOTE]
> إذا أردت معرفة المزيد عن كيفية معالجة Laravel للطلبات وعن عمله الداخلي، فاطّلع على توثيقنا حول [دورة حياة الطلب](/docs/{{version}}/lifecycle) في Laravel.

<a name="writing-service-providers"></a>
## كتابة الـ service providers

يوسّع جميع الـ service providers الصنف `Illuminate\Support\ServiceProvider`. يحتوي معظم الـ service providers على الدالتين `register` و`boot`. داخل الدالة `register` يجب أن **تربط الأشياء في [الـ service container](/docs/{{version}}/container) فقط**. لا تحاول أبدًا تسجيل أي من الـ event listeners أو الـ routes أو أي وظيفة أخرى داخل الدالة `register`.

يمكن لـ Artisan CLI توليد provider جديد عبر الأمر `make:provider`. سيسجّل Laravel الـ provider الجديد تلقائيًا في ملف `bootstrap/providers.php` الخاص بتطبيقك:

```shell
php artisan make:provider RiakServiceProvider
```

<a name="the-register-method"></a>
### الدالة Register

كما ذُكر سابقًا، يجب ألا تفعل داخل الدالة `register` سوى ربط الأشياء في [الـ service container](/docs/{{version}}/container). لا تحاول أبدًا تسجيل أي من الـ event listeners أو الـ routes أو أي وظيفة أخرى داخل الدالة `register`. وإلا فقد تستخدم عن غير قصد خدمة يوفّرها service provider لم يُحمَّل بعد.

لنلقِ نظرة على service provider بسيط. داخل أي دالة من دوال الـ service provider، يمكنك دائمًا الوصول إلى الخاصية `$app` التي تتيح الوصول إلى الـ service container:

```php
<?php

namespace App\Providers;

use App\Services\Riak\Connection;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\ServiceProvider;

class RiakServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(Connection::class, function (Application $app) {
            return new Connection(config('riak'));
        });
    }
}
```

يعرّف الـ service provider هذا الدالة `register` فقط، ويستخدمها لتعريف تنفيذ للصنف `App\Services\Riak\Connection` في الـ service container. إذا لم تكن مطّلعًا بعد على الـ service container في Laravel، فراجع [توثيقه](/docs/{{version}}/container).

<a name="the-bindings-and-singletons-properties"></a>
#### الخاصيتان `bindings` و`singletons`

إذا كان الـ service provider يسجّل كثيرًا من الـ bindings البسيطة، فقد تفضّل استخدام الخاصيتين `bindings` و`singletons` بدلًا من تسجيل كل binding في الـ container يدويًا. عندما يحمّل إطار العمل (framework) الـ service provider، يتحقق تلقائيًا من وجود هاتين الخاصيتين (property) ويسجّل ما فيهما من bindings:

```php
<?php

namespace App\Providers;

use App\Contracts\DowntimeNotifier;
use App\Contracts\ServerProvider;
use App\Services\DigitalOceanServerProvider;
use App\Services\PingdomDowntimeNotifier;
use App\Services\ServerToolsProvider;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * All of the container bindings that should be registered.
     *
     * @var array
     */
    public $bindings = [
        ServerProvider::class => DigitalOceanServerProvider::class,
    ];

    /**
     * All of the container singletons that should be registered.
     *
     * @var array
     */
    public $singletons = [
        DowntimeNotifier::class => PingdomDowntimeNotifier::class,
        ServerProvider::class => ServerToolsProvider::class,
    ];
}
```

<a name="the-boot-method"></a>
### الدالة Boot

ماذا لو احتجنا إلى تسجيل [الـ view composer](/docs/{{version}}/views#view-composers) داخل الـ service provider؟ يجب أن يتم ذلك داخل الدالة `boot`. **تُستدعى هذه الدالة بعد تسجيل جميع الـ service providers الأخرى**، أي إنه يمكنك الوصول إلى جميع الخدمات الأخرى التي سجّلها إطار العمل (framework):

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class ComposerServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        View::composer('view', function () {
            // ...
        });
    }
}
```

<a name="boot-method-dependency-injection"></a>
#### الـ dependency injection في الدالة Boot

يمكنك تحديد نوع (type-hint) الـ dependencies في الدالة `boot` الخاص بالـ service provider. سيحقن [الـ service container](/docs/{{version}}/container) تلقائيًا أي dependencies تحتاج إليها:

```php
use Illuminate\Contracts\Routing\ResponseFactory;

/**
 * Bootstrap any application services.
 */
public function boot(ResponseFactory $response): void
{
    $response->macro('serialized', function (mixed $value) {
        // ...
    });
}
```

<a name="registering-providers"></a>
## تسجيل الـ providers

يُسجَّل جميع الـ service providers في ملف الإعدادات `bootstrap/providers.php`. يُرجع هذا الملف مصفوفة (array) تحتوي على أسماء أصناف (class) الـ service providers في تطبيقك:

```php
<?php

return [
    App\Providers\AppServiceProvider::class,
];
```

عندما تستدعي الأمر `make:provider` في Artisan، يضيف Laravel الـ provider المولَّد تلقائيًا إلى الملف `bootstrap/providers.php`. أما إذا أنشأت صنف الـ provider يدويًا، فعليك إضافته إلى المصفوفة يدويًا:

```php
<?php

return [
    App\Providers\AppServiceProvider::class,
    App\Providers\ComposerServiceProvider::class, // [tl! add]
];
```

<a name="deferred-providers"></a>
## الـ providers المؤجَّلة

إذا كان الـ provider **يسجّل فقط** bindings في [الـ service container](/docs/{{version}}/container)، فيمكنك تأجيل تسجيله إلى أن تدعو الحاجة فعلًا إلى أحد الـ bindings المسجّلة. يحسّن تأجيل تحميل provider كهذا أداء تطبيقك، لأنه لا يُحمَّل من نظام الملفات مع كل طلب (request).

يجمّع Laravel قائمة بجميع الخدمات التي توفرها الـ service providers المؤجَّلة ويخزّنها، مع اسم صنف (class) الـ service provider الخاص بكل منها. ثم لا يحمّل Laravel الـ service provider إلا عندما تحاول استخراج إحدى هذه الخدمات من الـ container.

لتأجيل تحميل provider، نفّذ (implement) الواجهة `\Illuminate\Contracts\Support\DeferrableProvider` وعرّف الدالة `provides`. يجب أن تُرجع الدالة `provides` الـ bindings التي يسجّلها الـ provider في الـ service container:

```php
<?php

namespace App\Providers;

use App\Services\Riak\Connection;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Support\DeferrableProvider;
use Illuminate\Support\ServiceProvider;

class RiakServiceProvider extends ServiceProvider implements DeferrableProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(Connection::class, function (Application $app) {
            return new Connection($app['config']['riak']);
        });
    }

    /**
     * Get the services provided by the provider.
     *
     * @return array<int, string>
     */
    public function provides(): array
    {
        return [Connection::class];
    }
}
```
