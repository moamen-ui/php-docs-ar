# تطوير الـ packages

- [مقدمة](#introduction)
    - [إنشاء package](#creating-a-package)
    - [ملاحظة حول الـ facades](#a-note-on-facades)
- [اكتشاف الـ packages](#package-discovery)
- [الـ service providers](#service-providers)
- [الموارد](#resources)
    - [الإعدادات](#configuration)
    - [الـ routes](#routes)
    - [الـ migrations](#migrations)
    - [ملفات اللغة](#language-files)
    - [الـ views](#views)
    - [الـ view components](#view-components)
    - [أمر Artisan المسمّى «about»](#about-artisan-command)
- [الأوامر](#commands)
    - [أوامر التحسين](#optimize-commands)
    - [أوامر إعادة التحميل](#reload-commands)
- [الأصول العامة](#public-assets)
- [نشر مجموعات الملفات](#publishing-file-groups)

<a name="introduction"></a>
## مقدمة

الـ packages هي الوسيلة الأساسية لإضافة الوظائف إلى Laravel. وقد يكون الـ package أي شيء، من أداة ممتازة للتعامل مع التواريخ مثل [Carbon](https://github.com/briannesbitt/Carbon)، إلى package يتيح ربط الملفات بالـ models في Eloquent مثل [Laravel Media Library](https://github.com/spatie/laravel-medialibrary) من Spatie.

هناك أنواع مختلفة من الـ packages. بعضها مستقل، أي أنه يعمل مع أي إطار عمل (framework) PHP. وتُعدّ Carbon وPest مثالين على الـ packages المستقلة. ويمكن استخدام أي من هذه الـ packages مع Laravel بإضافتها إلى المتطلبات في ملف `composer.json`.

وفي المقابل، هناك packages مخصصة للاستخدام مع Laravel تحديدًا. قد تحتوي هذه الـ packages على routes وcontrollers وviews وإعدادات مخصصة لتحسين تطبيق Laravel. يتناول هذا الدليل بصورة أساسية تطوير الـ packages الخاصة بـ Laravel.

<a name="creating-a-package"></a>
### إنشاء package

أسهل طريقة لبدء بناء package جديد في Laravel هي استخدام [الهيكل الرسمي لـ package في Laravel (package skeleton)](https://github.com/laravel/package-skeleton). يوفّر هذا الهيكل كل ما تحتاجه لبناء package في Laravel، بما في ذلك الـ service provider، والاختبار عبر Pest، والتحليل الساكن عبر Larastan، وتنسيق الشيفرة عبر Pint، وتطبيق workbench لتطوير الـ package وتجربته من البداية إلى النهاية. يمكنك إنشاء package جديد باستخدام الأمر `package` من [Laravel installer CLI](/docs/{{version}}/installation#creating-a-laravel-project):

```shell
laravel package my-package
```

سيعمل سكربت إعداد تفاعلي على تخصيص الهيكل للـ package، فيضبط مساحة الأسماء (namespace) والـ service provider، ويضيف فقط الميزات التي تحتاجها، مثل ملفات الإعدادات والـ routes والـ views والترجمات والـ migrations والأصول والأوامر والـ facade.

<a name="a-note-on-facades"></a>
### ملاحظة حول الـ facades

عند كتابة تطبيق Laravel، لا يهمّ عمومًا ما إذا كنت تستخدم الـ contracts أو الـ facades، فكلاهما يوفّر المستوى نفسه تقريبًا من قابلية الاختبار. أما عند كتابة الـ packages، فلن تتوفر للـ package عادةً جميع الـ helpers الخاصة بالاختبار في Laravel. وإذا أردت أن تكتب اختبارات الـ package كما لو كان مثبّتًا داخل تطبيق Laravel عادي، فيمكنك استخدام الـ package [Orchestral Testbench](https://github.com/orchestral/testbench).

<a name="package-discovery"></a>
## اكتشاف الـ packages

يحتوي الملف `bootstrap/providers.php` في تطبيق Laravel على قائمة الـ service providers التي ينبغي أن يحمّلها Laravel. لكن بدلًا من مطالبة المستخدمين بإضافة الـ service provider إلى القائمة يدويًا، يمكنك تعريف الـ provider في القسم `extra` من ملف `composer.json` الخاص بالـ package ليحمّله Laravel تلقائيًا. وإضافة إلى الـ service providers، يمكنك أيضًا إدراج أي [facades](/docs/{{version}}/facades) تريد تسجيلها:

```json
"extra": {
    "laravel": {
        "providers": [
            "Barryvdh\\Debugbar\\ServiceProvider"
        ],
        "aliases": {
            "Debugbar": "Barryvdh\\Debugbar\\Facade"
        }
    }
},
```

بعد إعداد الـ package للاكتشاف التلقائي، سيسجّل Laravel الـ service providers والـ facades الخاصة به تلقائيًا عند تثبيته، مما يوفّر لمستخدمي الـ package تجربة تثبيت مريحة.

<a name="opting-out-of-package-discovery"></a>
#### إيقاف اكتشاف الـ packages

إذا كنت مستخدمًا لـ package وتريد تعطيل اكتشافه التلقائي، فيمكنك إدراج اسم الـ package في القسم `extra` من ملف `composer.json` الخاص بتطبيقك:

```json
"extra": {
    "laravel": {
        "dont-discover": [
            "barryvdh/laravel-debugbar"
        ]
    }
},
```

ويمكنك تعطيل الاكتشاف التلقائي لجميع الـ packages باستخدام المحرف `*` داخل الـ directive `dont-discover` في تطبيقك:

```json
"extra": {
    "laravel": {
        "dont-discover": [
            "*"
        ]
    }
},
```

<a name="service-providers"></a>
## الـ service providers

[الـ service providers](/docs/{{version}}/providers) هي نقطة الربط بين الـ package وLaravel. ويتولى الـ service provider ربط الأشياء في [الـ service container](/docs/{{version}}/container) الخاص بـ Laravel، وإبلاغ Laravel بمكان تحميل موارد الـ package مثل الـ views والإعدادات وملفات اللغة.

يوسّع الـ service provider الصنف (class) `Illuminate\Support\ServiceProvider` ويحتوي على الدالتين `register` و`boot`. يوجد الصنف الأساسي `ServiceProvider` في الـ package المسمّى `illuminate/support` من Composer، الذي ينبغي أن تضيفه إلى الـ dependencies الخاصة بالـ package. وللمزيد حول بنية الـ service providers والغاية منها، راجع [توثيقها](/docs/{{version}}/providers).

<a name="resources"></a>
## الموارد

<a name="configuration"></a>
### الإعدادات

ستحتاج عادةً إلى نشر ملف إعدادات الـ package إلى المجلد `config` في التطبيق. يتيح هذا لمستخدمي الـ package تجاوز (override) خيارات الإعدادات الافتراضية بسهولة. ولكي يصبح ممكنًا نشر ملفات الإعدادات، استدعِ الدالة `publishes` من الدالة `boot` في الـ service provider:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->publishes([
        __DIR__.'/../config/courier.php' => config_path('courier.php'),
    ]);
}
```

الآن، عندما ينفّذ مستخدمو الـ package الأمر `vendor:publish` من Laravel، سيُنسخ ملفك إلى موقع النشر المحدد. وبعد نشر الإعدادات، يمكن الوصول إلى قيمها مثل أي ملف إعدادات آخر:

```php
$value = config('courier.option');
```

> [!WARNING]
> يجب ألا تعرّف closures في ملفات الإعدادات، إذ لا يمكن عمل serialization لها على نحو صحيح عندما ينفّذ المستخدمون أمر Artisan المسمّى `config:cache`.

<a name="default-package-configuration"></a>
#### الإعدادات الافتراضية للـ package

يمكنك أيضًا دمج ملف إعدادات الـ package مع النسخة المنشورة في التطبيق. يتيح هذا لمستخدميك تعريف الخيارات التي يريدون تجاوزها (override) فقط في النسخة المنشورة من ملف الإعدادات. ولدمج قيم ملف الإعدادات، استخدم الدالة `mergeConfigFrom` داخل الدالة `register` في الـ service provider.

تقبل الدالة `mergeConfigFrom` مسار ملف إعدادات الـ package وسيطًا (argument) أول، واسم نسخة التطبيق من ملف الإعدادات وسيطًا ثانيًا:

```php
/**
 * Register any package services.
 */
public function register(): void
{
    $this->mergeConfigFrom(
        __DIR__.'/../config/courier.php', 'courier'
    );
}
```

> [!WARNING]
> تدمج هذه الدالة المستوى الأول فقط من مصفوفة (array) الإعدادات. وإذا عرّف مستخدموك جزءًا فقط من مصفوفة إعدادات متعددة الأبعاد، فلن تُدمج الخيارات الناقصة.

<a name="routes"></a>
### الـ routes

إذا كان الـ package يحتوي على routes، فيمكنك تحميلها باستخدام الدالة `loadRoutesFrom`. تحدد هذه الدالة تلقائيًا ما إذا كانت الـ routes الخاصة بالتطبيق محفوظة في الـ cache، ولن تحمّل ملف الـ routes إذا كانت الـ routes قد حُفظت في الـ cache بالفعل:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadRoutesFrom(__DIR__.'/../routes/web.php');
}
```

<a name="migrations"></a>
### الـ migrations

إذا كان الـ package يحتوي على [الـ migrations الخاصة بقاعدة البيانات](/docs/{{version}}/migrations)، فيمكنك استخدام الدالة `publishesMigrations` لإبلاغ Laravel بأن المجلد أو الملف المعطى يحتوي على migrations. وعندما ينشر Laravel الـ migrations، سيحدّث تلقائيًا الطابع الزمني (timestamp) في أسماء ملفاتها ليعكس التاريخ والوقت الحاليين:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->publishesMigrations([
        __DIR__.'/../database/migrations' => database_path('migrations'),
    ]);
}
```

<a name="language-files"></a>
### ملفات اللغة

إذا كان الـ package يحتوي على [ملفات لغة](/docs/{{version}}/localization)، فيمكنك استخدام الدالة `loadTranslationsFrom` لإبلاغ Laravel بكيفية تحميلها. فمثلًا، إذا كان اسم الـ package هو `courier`، فأضف الشيفرة التالية إلى الدالة `boot` في الـ service provider:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadTranslationsFrom(__DIR__.'/../lang', 'courier');
}
```

يُشار إلى نصوص ترجمة الـ package باستخدام الصياغة `package::file.line`. وهكذا يمكنك تحميل النص `welcome` من الـ package `courier` من الملف `messages` على النحو التالي:

```php
echo trans('courier::messages.welcome');
```

يمكنك تسجيل ملفات ترجمة JSON للـ package باستخدام الدالة `loadJsonTranslationsFrom`. تقبل هذه الدالة مسار المجلد الذي يحتوي على ملفات ترجمة JSON الخاصة بالـ package:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadJsonTranslationsFrom(__DIR__.'/../lang');
}
```

<a name="publishing-language-files"></a>
#### نشر ملفات اللغة

إذا أردت نشر ملفات لغة الـ package إلى المجلد `lang/vendor` في التطبيق، فيمكنك استخدام الدالة `publishes` في الـ service provider. تقبل الدالة `publishes` مصفوفة (array) من مسارات الـ package ومواقع النشر المطلوبة لها. فمثلًا، لنشر ملفات اللغة الخاصة بالـ package `courier`، يمكنك فعل التالي:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadTranslationsFrom(__DIR__.'/../lang', 'courier');

    $this->publishes([
        __DIR__.'/../lang' => $this->app->langPath('vendor/courier'),
    ]);
}
```

الآن، عندما ينفّذ مستخدمو الـ package أمر Artisan المسمّى `vendor:publish` من Laravel، ستُنشر ملفات لغة الـ package إلى موقع النشر المحدد.

<a name="views"></a>
### الـ views

لتسجيل [الـ views](/docs/{{version}}/views) الخاصة بالـ package في Laravel، عليك إبلاغ Laravel بمكان وجودها. يمكنك فعل ذلك باستخدام الدالة `loadViewsFrom` في الـ service provider. تقبل هذه الدالة وسيطين (argument): مسار الـ view templates، واسم الـ package. فمثلًا، إذا كان اسم الـ package هو `courier`، فأضف ما يلي إلى الدالة `boot` في الـ service provider:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadViewsFrom(__DIR__.'/../resources/views', 'courier');
}
```

يُشار إلى الـ views الخاصة بالـ package باستخدام الصياغة `package::view`. وهكذا، بعد تسجيل مسار الـ views في الـ service provider، يمكنك تحميل الـ view `dashboard` من الـ package `courier` على النحو التالي:

```php
Route::get('/dashboard', function () {
    return view('courier::dashboard');
});
```

<a name="overriding-package-views"></a>
#### تجاوز الـ views الخاصة بالـ package

عند استخدام الدالة `loadViewsFrom`، يسجّل Laravel في الواقع موقعين للـ views: المجلد `resources/views/vendor` في التطبيق، والمجلد الذي تحدده. فبأخذ الـ package `courier` مثالًا، سيتحقق Laravel أولًا مما إذا كان المطوّر قد وضع نسخة مخصصة من الـ view في المجلد `resources/views/vendor/courier`. ثم، إن لم يكن الـ view قد خُصّص، سيبحث Laravel في مجلد الـ views الخاص بالـ package الذي حدّدته في استدعاء `loadViewsFrom`. وهذا يسهّل على مستخدمي الـ package تخصيص الـ views الخاصة به أو تجاوزها (override).

<a name="publishing-views"></a>
#### نشر الـ views

إذا أردت إتاحة الـ views للنشر إلى المجلد `resources/views/vendor` في التطبيق، فيمكنك استخدام الدالة `publishes` في الـ service provider. تقبل الدالة `publishes` مصفوفة (array) من مسارات الـ views الخاصة بالـ package ومواقع النشر المطلوبة لها:

```php
/**
 * Bootstrap the package services.
 */
public function boot(): void
{
    $this->loadViewsFrom(__DIR__.'/../resources/views', 'courier');

    $this->publishes([
        __DIR__.'/../resources/views' => resource_path('views/vendor/courier'),
    ]);
}
```

الآن، عندما ينفّذ مستخدمو الـ package أمر Artisan المسمّى `vendor:publish` من Laravel، ستُنسخ الـ views الخاصة بالـ package إلى موقع النشر المحدد.

<a name="view-components"></a>
### الـ view components

إذا كنت تبني package يستخدم الـ Blade components، أو تضع الـ components في مجلدات غير تقليدية، فعليك تسجيل صنف (class) الـ component واسمه المستعار (alias) كوسم HTML يدويًا ليعرف Laravel مكان العثور على الـ component. وينبغي عادةً تسجيل الـ components في الدالة `boot` في الـ service provider الخاص بالـ package:

```php
use Illuminate\Support\Facades\Blade;
use VendorPackage\View\Components\AlertComponent;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::component('package-alert', AlertComponent::class);
}
```

بعد تسجيل الـ component، يمكن عمل render له باستخدام اسمه المستعار كوسم:

```blade
<x-package-alert/>
```

<a name="autoloading-package-components"></a>
#### التحميل التلقائي للـ components الخاصة بالـ packages

وبدلًا من ذلك، يمكنك استخدام الدالة `componentNamespace` لتحميل أصناف (class) الـ components تلقائيًا وفق اصطلاح التسمية. فمثلًا، قد يحتوي الـ package `Nightshade` على الـ components `Calendar` و`ColorPicker` الموجودة في مساحة الأسماء `Nightshade\Views\Components`:

```php
use Illuminate\Support\Facades\Blade;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::componentNamespace('Nightshade\\Views\\Components', 'nightshade');
}
```

سيتيح هذا استخدام الـ components الخاصة بالـ package عبر مساحة الأسماء (namespace) الخاصة بالـ vendor باستخدام الصياغة `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا الـ component عبر تحويل اسم الـ component إلى صيغة PascalCase. كما تُدعم المجلدات الفرعية باستخدام صيغة النقاط (dot notation).

<a name="anonymous-components"></a>
#### الـ components المجهولة

إذا كان الـ package يحتوي على components مجهولة (anonymous)، فيجب وضعها داخل مجلد `components` في مجلد «views» الخاص بالـ package (كما تحدّده [الدالة loadViewsFrom](#views)). عندها يمكنك عمل render لها بإضافة مساحة أسماء (namespace) الـ views الخاصة بالـ package بادئةً لاسم الـ component:

```blade
<x-courier::alert />
```

<a name="about-artisan-command"></a>
### أمر Artisan المسمّى «about»

يوفّر أمر Artisan المضمّن `about` ملخصًا لبيئة التطبيق وإعداداته. ويمكن للـ packages إدراج معلومات إضافية في مخرجات هذا الأمر عبر الصنف `AboutCommand`. وتُضاف هذه المعلومات عادةً من الدالة `boot` في الـ service provider الخاص بالـ package:

```php
use Illuminate\Foundation\Console\AboutCommand;

/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    AboutCommand::add('My Package', fn () => ['Version' => '1.0.0']);
}
```

<a name="commands"></a>
## الأوامر

لتسجيل أوامر Artisan الخاصة بالـ package في Laravel، يمكنك استخدام الدالة `commands`. تتوقع هذه الدالة مصفوفة (array) من أسماء أصناف (class) الأوامر. وبعد تسجيل الأوامر، يمكنك تنفيذها باستخدام [Artisan CLI](/docs/{{version}}/artisan):

```php
use Courier\Console\Commands\InstallCommand;
use Courier\Console\Commands\NetworkCommand;

/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    if ($this->app->runningInConsole()) {
        $this->commands([
            InstallCommand::class,
            NetworkCommand::class,
        ]);
    }
}
```

<a name="optimize-commands"></a>
### أوامر التحسين

يحفظ [أمر التحسين (optimize)](/docs/{{version}}/deployment#optimization) في Laravel إعدادات التطبيق والأحداث (event) والـ routes والـ views الخاصة به في الـ cache. وباستخدام الدالة `optimizes` يمكنك تسجيل أوامر Artisan الخاصة بالـ package التي ينبغي استدعاؤها عند تنفيذ الأمرين `optimize` و`optimize:clear`:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    if ($this->app->runningInConsole()) {
        $this->optimizes(
            optimize: 'package:optimize',
            clear: 'package:clear-optimizations',
        );
    }
}
```

<a name="reload-commands"></a>
### أوامر إعادة التحميل

ينهي [أمر إعادة التحميل (reload)](/docs/{{version}}/deployment#reloading-services) في Laravel أي خدمات قيد التشغيل ليعيد مراقب العمليات في النظام تشغيلها تلقائيًا. وباستخدام الدالة `reloads` يمكنك تسجيل أوامر Artisan الخاصة بالـ package التي ينبغي استدعاؤها عند تنفيذ الأمر `reload`:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    if ($this->app->runningInConsole()) {
        $this->reloads('package:reload');
    }
}
```

<a name="public-assets"></a>
## الأصول العامة

قد يحتوي الـ package على أصول (asset) مثل JavaScript وCSS والصور. ولنشر هذه الأصول إلى المجلد `public` في التطبيق، استخدم الدالة `publishes` في الـ service provider. وفي هذا المثال سنضيف أيضًا وسم مجموعة أصول باسم `public`، يمكن استخدامه لنشر مجموعات الأصول المترابطة بسهولة:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->publishes([
        __DIR__.'/../public' => public_path('vendor/courier'),
    ], 'public');
}
```

الآن، عندما ينفّذ مستخدمو الـ package الأمر `vendor:publish`، ستُنسخ أصولك إلى موقع النشر المحدد. ولأن المستخدمين سيحتاجون عادةً إلى الكتابة فوق الأصول في كل مرة يُحدَّث فيها الـ package، يمكنهم استخدام خيار سطر الأوامر `--force`:

```shell
php artisan vendor:publish --tag=public --force
```

<a name="publishing-file-groups"></a>
## نشر مجموعات الملفات

قد ترغب في نشر مجموعات من أصول الـ package ومواردها، كلٌّ على حدة. فمثلًا، قد تريد السماح لمستخدميك بنشر ملفات إعدادات الـ package دون إجبارهم على نشر أصوله. ويمكنك فعل ذلك بـ«وسمها» (tagging) عند استدعاء الدالة `publishes` من الـ service provider الخاص بالـ package. فمثلًا، لنستخدم الوسوم لتعريف مجموعتي نشر للـ package `courier` (هما `courier-config` و`courier-migrations`) في الدالة `boot` في الـ service provider الخاص بالـ package:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->publishes([
        __DIR__.'/../config/package.php' => config_path('package.php')
    ], 'courier-config');

    $this->publishesMigrations([
        __DIR__.'/../database/migrations/' => database_path('migrations')
    ], 'courier-migrations');
}
```

الآن يمكن لمستخدميك نشر هذه المجموعات كلٌّ على حدة بالإشارة إلى وسمها عند تنفيذ الأمر `vendor:publish`:

```shell
php artisan vendor:publish --tag=courier-config
```

ويمكن لمستخدميك أيضًا نشر جميع الملفات القابلة للنشر التي يعرّفها الـ service provider الخاص بالـ package باستخدام خيار سطر الأوامر `--provider`:

```shell
php artisan vendor:publish --provider="Your\Package\ServiceProvider"
```
