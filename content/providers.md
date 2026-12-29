# مزوّدو الخدمات

- [مقدمة](#introduction)
- [كتابة مزوّدي الخدمات](#writing-service-providers)
    - [التابع Register](#the-register-method)
    - [التابع Boot](#the-boot-method)
- [تسجيل المزوّدين](#registering-providers)
- [المزوّدون المؤجَّلون](#deferred-providers)

<a name="introduction"></a>
## مقدمة

مزوّدو الخدمات (service providers) هم المكان المركزي لتهيئة تطبيق Laravel بجميع أجزائه (bootstrap). يُهيَّأ تطبيقك، وكذلك جميع الخدمات الأساسية في Laravel، عبر مزوّدي الخدمات.

لكن ماذا نعني بعبارة «تهيئة التطبيق»؟ نعني بها عمومًا **تسجيل** الأشياء، ومنها تسجيل عمليات الربط في حاوية الخدمات (service container)، ومستمعي الأحداث، والبرمجيات الوسيطة (middleware)، وحتى المسارات. مزوّدو الخدمات هم المكان المركزي لإعداد تطبيقك.

يستخدم Laravel عشرات من مزوّدي الخدمات داخليًا لتهيئة خدماته الأساسية، مثل خدمة البريد وقائمة الانتظار والتخزين المؤقت وغيرها. كثير من هؤلاء المزوّدين «مؤجَّلون» (deferred)، أي إنهم لا يُحمَّلون مع كل طلب، بل فقط عند الحاجة الفعلية إلى الخدمات التي يوفّرونها.

يُسجَّل جميع مزوّدي الخدمات الذين يعرّفهم المستخدم في الملف `bootstrap/providers.php`. ستتعلم في التوثيق التالي كيف تكتب مزوّدي الخدمات الخاصين بك وكيف تسجّلهم في تطبيق Laravel.

> [!NOTE]
> إذا أردت معرفة المزيد عن كيفية معالجة Laravel للطلبات وعن عمله الداخلي، فاطّلع على توثيقنا حول [دورة حياة الطلب](/docs/{{version}}/lifecycle) في Laravel.

<a name="writing-service-providers"></a>
## كتابة مزوّدي الخدمات

يوسّع جميع مزوّدي الخدمات الصنف `Illuminate\Support\ServiceProvider`. يحتوي معظم مزوّدي الخدمات على التابعين `register` و`boot`. داخل التابع `register` يجب أن **تربط الأشياء في [حاوية الخدمات](/docs/{{version}}/container) فقط**. لا تحاول أبدًا تسجيل أي مستمعي أحداث أو مسارات أو أي وظيفة أخرى داخل التابع `register`.

يمكن لواجهة Artisan في سطر الأوامر توليد مزوّد جديد عبر الأمر `make:provider`. سيسجّل Laravel مزوّدك الجديد تلقائيًا في ملف `bootstrap/providers.php` الخاص بتطبيقك:

```shell
php artisan make:provider RiakServiceProvider
```

<a name="the-register-method"></a>
### التابع Register

كما ذُكر سابقًا، يجب ألا تفعل داخل التابع `register` سوى ربط الأشياء في [حاوية الخدمات](/docs/{{version}}/container). لا تحاول أبدًا تسجيل أي مستمعي أحداث أو مسارات أو أي وظيفة أخرى داخل التابع `register`. وإلا فقد تستخدم عن غير قصد خدمة يوفّرها مزوّد خدمة لم يُحمَّل بعد.

لنلقِ نظرة على مزوّد خدمة بسيط. داخل أي تابع من توابع مزوّد الخدمة، يمكنك دائمًا الوصول إلى الخاصية `$app` التي تتيح الوصول إلى حاوية الخدمات:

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

يعرّف مزوّد الخدمة هذا التابع `register` فقط، ويستخدمه لتعريف تنفيذ للصنف `App\Services\Riak\Connection` في حاوية الخدمات. إذا لم تكن مطّلعًا بعد على حاوية الخدمات في Laravel، فراجع [توثيقها](/docs/{{version}}/container).

<a name="the-bindings-and-singletons-properties"></a>
#### الخاصيتان `bindings` و`singletons`

إذا كان مزوّد الخدمة يسجّل كثيرًا من عمليات الربط البسيطة، فقد تفضّل استخدام الخاصيتين `bindings` و`singletons` بدلًا من تسجيل كل ربط في الحاوية يدويًا. عندما يحمّل إطار العمل مزوّد الخدمة، يتحقق تلقائيًا من وجود هاتين الخاصيتين ويسجّل ما فيهما من عمليات ربط:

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
### التابع Boot

ماذا لو احتجنا إلى تسجيل [مركّب عرض (view composer)](/docs/{{version}}/views#view-composers) داخل مزوّد الخدمة؟ يجب أن يتم ذلك داخل التابع `boot`. **يُستدعى هذا التابع بعد تسجيل جميع مزوّدي الخدمات الآخرين**، أي إنه يمكنك الوصول إلى جميع الخدمات الأخرى التي سجّلها إطار العمل:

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
#### حقن التبعيات في التابع Boot

يمكنك تحديد نوع (type-hint) التبعيات في التابع `boot` الخاص بمزوّد الخدمة. ستحقن [حاوية الخدمات](/docs/{{version}}/container) تلقائيًا أي تبعيات تحتاج إليها:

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
## تسجيل المزوّدين

يُسجَّل جميع مزوّدي الخدمات في ملف الإعدادات `bootstrap/providers.php`. يُرجع هذا الملف مصفوفة تحتوي على أسماء أصناف مزوّدي الخدمات في تطبيقك:

```php
<?php

return [
    App\Providers\AppServiceProvider::class,
];
```

عندما تستدعي الأمر `make:provider` في Artisan، يضيف Laravel المزوّد المولَّد تلقائيًا إلى الملف `bootstrap/providers.php`. أما إذا أنشأت صنف المزوّد يدويًا، فعليك إضافته إلى المصفوفة يدويًا:

```php
<?php

return [
    App\Providers\AppServiceProvider::class,
    App\Providers\ComposerServiceProvider::class, // [tl! add]
];
```

<a name="deferred-providers"></a>
## المزوّدون المؤجَّلون

إذا كان مزوّدك **يسجّل فقط** عمليات ربط في [حاوية الخدمات](/docs/{{version}}/container)، فيمكنك تأجيل تسجيله إلى أن تدعو الحاجة فعلًا إلى إحدى عمليات الربط المسجّلة. يحسّن تأجيل تحميل مزوّد كهذا أداء تطبيقك، لأنه لا يُحمَّل من نظام الملفات مع كل طلب.

يجمّع Laravel قائمة بجميع الخدمات التي يوفّرها مزوّدو الخدمات المؤجَّلون ويخزّنها، مع اسم صنف مزوّد الخدمة الخاص بكل منها. ثم لا يحمّل Laravel مزوّد الخدمة إلا عندما تحاول استخراج إحدى هذه الخدمات من الحاوية.

لتأجيل تحميل مزوّد، نفّذ (implement) الواجهة `\Illuminate\Contracts\Support\DeferrableProvider` وعرّف التابع `provides`. يجب أن يُرجع التابع `provides` عمليات ربط حاوية الخدمات التي يسجّلها المزوّد:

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
