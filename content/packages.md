# تطوير الحزم

- [مقدمة](#introduction)
    - [إنشاء حزمة](#creating-a-package)
    - [ملاحظة حول الواجهات الساكنة](#a-note-on-facades)
- [اكتشاف الحزم](#package-discovery)
- [مزوّدو الخدمات](#service-providers)
- [الموارد](#resources)
    - [الإعدادات](#configuration)
    - [المسارات](#routes)
    - [التهجيرات](#migrations)
    - [ملفات اللغة](#language-files)
    - [العروض](#views)
    - [مكوّنات العروض](#view-components)
    - [أمر Artisan المسمّى «about»](#about-artisan-command)
- [الأوامر](#commands)
    - [أوامر التحسين](#optimize-commands)
    - [أوامر إعادة التحميل](#reload-commands)
- [الأصول العامة](#public-assets)
- [نشر مجموعات الملفات](#publishing-file-groups)

<a name="introduction"></a>
## مقدمة

الحزم (packages) هي الوسيلة الأساسية لإضافة الوظائف إلى Laravel. وقد تكون الحزمة أي شيء، من أداة ممتازة للتعامل مع التواريخ مثل [Carbon](https://github.com/briannesbitt/Carbon)، إلى حزمة تتيح ربط الملفات بنماذج Eloquent مثل [Laravel Media Library](https://github.com/spatie/laravel-medialibrary) من Spatie.

هناك أنواع مختلفة من الحزم. بعضها مستقل، أي أنه يعمل مع أي إطار عمل PHP. وتُعدّ Carbon وPest مثالين على الحزم المستقلة. ويمكن استخدام أي من هذه الحزم مع Laravel بإضافتها إلى المتطلبات في ملف `composer.json`.

وفي المقابل، هناك حزم مخصصة للاستخدام مع Laravel تحديدًا. قد تحتوي هذه الحزم على مسارات (routes) ومتحكّمات (controllers) وعروض (views) وإعدادات مخصصة لتحسين تطبيق Laravel. يتناول هذا الدليل بصورة أساسية تطوير الحزم الخاصة بـLaravel.

<a name="creating-a-package"></a>
### إنشاء حزمة

أسهل طريقة لبدء بناء حزمة Laravel جديدة هي استخدام [الهيكل الرسمي لحزم Laravel (package skeleton)](https://github.com/laravel/package-skeleton). يوفّر هذا الهيكل كل ما تحتاجه لبناء حزمة Laravel، بما في ذلك مزوّد خدمة (service provider)، والاختبار عبر Pest، والتحليل الساكن عبر Larastan، وتنسيق الشيفرة عبر Pint، وتطبيق workbench لتطوير الحزمة وتجربتها من البداية إلى النهاية. يمكنك إنشاء حزمة جديدة باستخدام الأمر `package` من [أداة تثبيت Laravel (Laravel installer CLI)](/docs/{{version}}/installation#creating-a-laravel-project):

```shell
laravel package my-package
```

سيعمل سكربت إعداد تفاعلي على تخصيص الهيكل لحزمتك، فيضبط مساحة الأسماء (namespace) ومزوّد الخدمة، ويضيف فقط الميزات التي تحتاجها، مثل ملفات الإعدادات والمسارات والعروض والترجمات والتهجيرات (migrations) والأصول والأوامر والواجهة الساكنة (facade).

<a name="a-note-on-facades"></a>
### ملاحظة حول الواجهات الساكنة

عند كتابة تطبيق Laravel، لا يهمّ عمومًا ما إذا كنت تستخدم العقود (contracts) أو الواجهات الساكنة (facades)، فكلاهما يوفّر المستوى نفسه تقريبًا من قابلية الاختبار. أما عند كتابة الحزم، فلن تتوفر لحزمتك عادةً جميع دوال Laravel المساعدة الخاصة بالاختبار. وإذا أردت أن تكتب اختبارات حزمتك كما لو كانت الحزمة مثبّتة داخل تطبيق Laravel عادي، فيمكنك استخدام حزمة [Orchestral Testbench](https://github.com/orchestral/testbench).

<a name="package-discovery"></a>
## اكتشاف الحزم

يحتوي الملف `bootstrap/providers.php` في تطبيق Laravel على قائمة مزوّدي الخدمات التي ينبغي أن يحمّلها Laravel. لكن بدلًا من مطالبة المستخدمين بإضافة مزوّد الخدمة الخاص بك إلى القائمة يدويًا، يمكنك تعريف المزوّد في القسم `extra` من ملف `composer.json` الخاص بحزمتك ليحمّله Laravel تلقائيًا. وإضافة إلى مزوّدي الخدمات، يمكنك أيضًا إدراج أي [واجهات ساكنة](/docs/{{version}}/facades) تريد تسجيلها:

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

بعد إعداد حزمتك للاكتشاف التلقائي، سيسجّل Laravel مزوّدي الخدمات والواجهات الساكنة الخاصة بها تلقائيًا عند تثبيتها، مما يوفّر لمستخدمي حزمتك تجربة تثبيت مريحة.

<a name="opting-out-of-package-discovery"></a>
#### إيقاف اكتشاف الحزم

إذا كنت مستخدمًا لحزمة وتريد تعطيل اكتشافها التلقائي، فيمكنك إدراج اسم الحزمة في القسم `extra` من ملف `composer.json` الخاص بتطبيقك:

```json
"extra": {
    "laravel": {
        "dont-discover": [
            "barryvdh/laravel-debugbar"
        ]
    }
},
```

ويمكنك تعطيل الاكتشاف التلقائي لجميع الحزم باستخدام المحرف `*` داخل التوجيه `dont-discover` في تطبيقك:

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
## مزوّدو الخدمات

[مزوّدو الخدمات](/docs/{{version}}/providers) هم نقطة الربط بين حزمتك وLaravel. ويتولى مزوّد الخدمة ربط الأشياء في [حاوية الخدمات (service container)](/docs/{{version}}/container) الخاصة بـLaravel، وإبلاغ Laravel بمكان تحميل موارد الحزمة مثل العروض والإعدادات وملفات اللغة.

يوسّع مزوّد الخدمة الصنف `Illuminate\Support\ServiceProvider` ويحتوي على تابعين هما `register` و`boot`. يوجد الصنف الأساسي `ServiceProvider` في حزمة Composer المسمّاة `illuminate/support`، التي ينبغي أن تضيفها إلى تبعيات حزمتك. وللمزيد حول بنية مزوّدي الخدمات والغاية منهم، راجع [توثيقهم](/docs/{{version}}/providers).

<a name="resources"></a>
## الموارد

<a name="configuration"></a>
### الإعدادات

ستحتاج عادةً إلى نشر ملف إعدادات حزمتك إلى المجلد `config` في التطبيق. يتيح هذا لمستخدمي حزمتك تجاوز خيارات الإعدادات الافتراضية بسهولة. ولكي يصبح ممكنًا نشر ملفات الإعدادات، استدعِ التابع `publishes` من التابع `boot` في مزوّد الخدمة:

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

الآن، عندما ينفّذ مستخدمو حزمتك الأمر `vendor:publish` من Laravel، سيُنسخ ملفك إلى موقع النشر المحدد. وبعد نشر الإعدادات، يمكن الوصول إلى قيمها مثل أي ملف إعدادات آخر:

```php
$value = config('courier.option');
```

> [!WARNING]
> يجب ألا تعرّف دوالًا مغلقة (closures) في ملفات الإعدادات، إذ لا يمكن تسلسلها (serialize) على نحو صحيح عندما ينفّذ المستخدمون أمر Artisan المسمّى `config:cache`.

<a name="default-package-configuration"></a>
#### الإعدادات الافتراضية للحزمة

يمكنك أيضًا دمج ملف إعدادات حزمتك مع النسخة المنشورة في التطبيق. يتيح هذا لمستخدميك تعريف الخيارات التي يريدون تجاوزها فقط في النسخة المنشورة من ملف الإعدادات. ولدمج قيم ملف الإعدادات، استخدم التابع `mergeConfigFrom` داخل التابع `register` في مزوّد الخدمة.

يقبل التابع `mergeConfigFrom` مسار ملف إعدادات حزمتك وسيطًا أول، واسم نسخة التطبيق من ملف الإعدادات وسيطًا ثانيًا:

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
> يدمج هذا التابع المستوى الأول فقط من مصفوفة الإعدادات. وإذا عرّف مستخدموك جزءًا فقط من مصفوفة إعدادات متعددة الأبعاد، فلن تُدمج الخيارات الناقصة.

<a name="routes"></a>
### المسارات

إذا كانت حزمتك تحتوي على مسارات، فيمكنك تحميلها باستخدام التابع `loadRoutesFrom`. يحدد هذا التابع تلقائيًا ما إذا كانت مسارات التطبيق مخزّنة مؤقتًا، ولن يحمّل ملف مساراتك إذا كانت المسارات قد خُزّنت مؤقتًا بالفعل:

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
### التهجيرات

إذا كانت حزمتك تحتوي على [تهجيرات قاعدة البيانات](/docs/{{version}}/migrations)، فيمكنك استخدام التابع `publishesMigrations` لإبلاغ Laravel بأن المجلد أو الملف المعطى يحتوي على تهجيرات. وعندما ينشر Laravel التهجيرات، سيحدّث تلقائيًا الطابع الزمني (timestamp) في أسماء ملفاتها ليعكس التاريخ والوقت الحاليين:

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

إذا كانت حزمتك تحتوي على [ملفات لغة](/docs/{{version}}/localization)، فيمكنك استخدام التابع `loadTranslationsFrom` لإبلاغ Laravel بكيفية تحميلها. فمثلًا، إذا كان اسم حزمتك `courier`، فأضف الشيفرة التالية إلى التابع `boot` في مزوّد الخدمة:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadTranslationsFrom(__DIR__.'/../lang', 'courier');
}
```

يُشار إلى نصوص ترجمة الحزمة باستخدام الصيغة `package::file.line`. وهكذا يمكنك تحميل النص `welcome` من حزمة `courier` من الملف `messages` على النحو التالي:

```php
echo trans('courier::messages.welcome');
```

يمكنك تسجيل ملفات ترجمة JSON لحزمتك باستخدام التابع `loadJsonTranslationsFrom`. يقبل هذا التابع مسار المجلد الذي يحتوي على ملفات ترجمة JSON الخاصة بحزمتك:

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

إذا أردت نشر ملفات لغة حزمتك إلى المجلد `lang/vendor` في التطبيق، فيمكنك استخدام التابع `publishes` في مزوّد الخدمة. يقبل التابع `publishes` مصفوفة من مسارات الحزمة ومواقع النشر المطلوبة لها. فمثلًا، لنشر ملفات اللغة الخاصة بحزمة `courier`، يمكنك فعل التالي:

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

الآن، عندما ينفّذ مستخدمو حزمتك أمر Artisan المسمّى `vendor:publish` من Laravel، ستُنشر ملفات لغة حزمتك إلى موقع النشر المحدد.

<a name="views"></a>
### العروض

لتسجيل [عروض (views)](/docs/{{version}}/views) حزمتك في Laravel، عليك إبلاغ Laravel بمكان وجودها. يمكنك فعل ذلك باستخدام التابع `loadViewsFrom` في مزوّد الخدمة. يقبل هذا التابع وسيطين: مسار قوالب العروض، واسم حزمتك. فمثلًا، إذا كان اسم حزمتك `courier`، فأضف ما يلي إلى التابع `boot` في مزوّد الخدمة:

```php
/**
 * Bootstrap any package services.
 */
public function boot(): void
{
    $this->loadViewsFrom(__DIR__.'/../resources/views', 'courier');
}
```

يُشار إلى عروض الحزمة باستخدام الصيغة `package::view`. وهكذا، بعد تسجيل مسار العروض في مزوّد الخدمة، يمكنك تحميل العرض `dashboard` من حزمة `courier` على النحو التالي:

```php
Route::get('/dashboard', function () {
    return view('courier::dashboard');
});
```

<a name="overriding-package-views"></a>
#### تجاوز عروض الحزمة

عند استخدام التابع `loadViewsFrom`، يسجّل Laravel في الواقع موقعين لعروضك: المجلد `resources/views/vendor` في التطبيق، والمجلد الذي تحدده. فبأخذ حزمة `courier` مثالًا، سيتحقق Laravel أولًا مما إذا كان المطوّر قد وضع نسخة مخصصة من العرض في المجلد `resources/views/vendor/courier`. ثم، إن لم يكن العرض قد خُصّص، سيبحث Laravel في مجلد عروض الحزمة الذي حدّدته في استدعاء `loadViewsFrom`. وهذا يسهّل على مستخدمي الحزمة تخصيص عروضها أو تجاوزها.

<a name="publishing-views"></a>
#### نشر العروض

إذا أردت إتاحة عروضك للنشر إلى المجلد `resources/views/vendor` في التطبيق، فيمكنك استخدام التابع `publishes` في مزوّد الخدمة. يقبل التابع `publishes` مصفوفة من مسارات عروض الحزمة ومواقع النشر المطلوبة لها:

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

الآن، عندما ينفّذ مستخدمو حزمتك أمر Artisan المسمّى `vendor:publish` من Laravel، ستُنسخ عروض حزمتك إلى موقع النشر المحدد.

<a name="view-components"></a>
### مكوّنات العروض

إذا كنت تبني حزمة تستخدم مكوّنات (components) Blade، أو تضع المكوّنات في مجلدات غير تقليدية، فعليك تسجيل صنف المكوّن واسمه المستعار كوسم HTML يدويًا ليعرف Laravel مكان العثور على المكوّن. وينبغي عادةً تسجيل مكوّناتك في التابع `boot` في مزوّد خدمة حزمتك:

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

بعد تسجيل المكوّن، يمكن تصييره (render) باستخدام اسمه المستعار كوسم:

```blade
<x-package-alert/>
```

<a name="autoloading-package-components"></a>
#### التحميل التلقائي لمكوّنات الحزم

وبدلًا من ذلك، يمكنك استخدام التابع `componentNamespace` لتحميل أصناف المكوّنات تلقائيًا وفق اصطلاح التسمية. فمثلًا، قد تحتوي حزمة `Nightshade` على المكوّنين `Calendar` و`ColorPicker` الموجودين في مساحة الأسماء `Nightshade\Views\Components`:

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

سيتيح هذا استخدام مكوّنات الحزمة عبر مساحة أسماء المزوّد (vendor) باستخدام الصيغة `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا المكوّن عبر تحويل اسم المكوّن إلى صيغة PascalCase. كما تُدعم المجلدات الفرعية باستخدام صيغة النقاط (dot notation).

<a name="anonymous-components"></a>
#### المكوّنات المجهولة

إذا كانت حزمتك تحتوي على مكوّنات مجهولة (anonymous components)، فيجب وضعها داخل مجلد `components` في مجلد «views» الخاص بحزمتك (كما يحدّده [التابع loadViewsFrom](#views)). عندها يمكنك تصييرها بإضافة مساحة أسماء عروض الحزمة بادئةً لاسم المكوّن:

```blade
<x-courier::alert />
```

<a name="about-artisan-command"></a>
### أمر Artisan المسمّى «about»

يوفّر أمر Artisan المضمّن `about` ملخصًا لبيئة التطبيق وإعداداته. ويمكن للحزم إدراج معلومات إضافية في مخرجات هذا الأمر عبر الصنف `AboutCommand`. وتُضاف هذه المعلومات عادةً من التابع `boot` في مزوّد خدمة حزمتك:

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

لتسجيل أوامر Artisan الخاصة بحزمتك في Laravel، يمكنك استخدام التابع `commands`. يتوقع هذا التابع مصفوفة من أسماء أصناف الأوامر. وبعد تسجيل الأوامر، يمكنك تنفيذها باستخدام [واجهة Artisan لسطر الأوامر](/docs/{{version}}/artisan):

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

يخزّن [أمر التحسين (optimize)](/docs/{{version}}/deployment#optimization) في Laravel إعدادات التطبيق وأحداثه ومساراته وعروضه مؤقتًا. وباستخدام التابع `optimizes` يمكنك تسجيل أوامر Artisan الخاصة بحزمتك التي ينبغي استدعاؤها عند تنفيذ الأمرين `optimize` و`optimize:clear`:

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

ينهي [أمر إعادة التحميل (reload)](/docs/{{version}}/deployment#reloading-services) في Laravel أي خدمات قيد التشغيل ليعيد مراقب العمليات في النظام تشغيلها تلقائيًا. وباستخدام التابع `reloads` يمكنك تسجيل أوامر Artisan الخاصة بحزمتك التي ينبغي استدعاؤها عند تنفيذ الأمر `reload`:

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

قد تحتوي حزمتك على أصول (assets) مثل JavaScript وCSS والصور. ولنشر هذه الأصول إلى المجلد `public` في التطبيق، استخدم التابع `publishes` في مزوّد الخدمة. وفي هذا المثال سنضيف أيضًا وسم مجموعة أصول باسم `public`، يمكن استخدامه لنشر مجموعات الأصول المترابطة بسهولة:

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

الآن، عندما ينفّذ مستخدمو حزمتك الأمر `vendor:publish`، ستُنسخ أصولك إلى موقع النشر المحدد. ولأن المستخدمين سيحتاجون عادةً إلى الكتابة فوق الأصول في كل مرة تُحدَّث فيها الحزمة، يمكنهم استخدام الراية (flag) `--force`:

```shell
php artisan vendor:publish --tag=public --force
```

<a name="publishing-file-groups"></a>
## نشر مجموعات الملفات

قد ترغب في نشر مجموعات من أصول الحزمة ومواردها، كلٌّ على حدة. فمثلًا، قد تريد السماح لمستخدميك بنشر ملفات إعدادات حزمتك دون إجبارهم على نشر أصولها. ويمكنك فعل ذلك بـ«وسمها» (tagging) عند استدعاء التابع `publishes` من مزوّد خدمة الحزمة. فمثلًا، لنستخدم الوسوم لتعريف مجموعتي نشر لحزمة `courier` (هما `courier-config` و`courier-migrations`) في التابع `boot` في مزوّد خدمة الحزمة:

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

ويمكن لمستخدميك أيضًا نشر جميع الملفات القابلة للنشر التي يعرّفها مزوّد خدمة حزمتك باستخدام الراية `--provider`:

```shell
php artisan vendor:publish --provider="Your\Package\ServiceProvider"
```
