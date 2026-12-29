# العروض

- [مقدمة](#introduction)
    - [كتابة العروض باستخدام React أو Svelte أو Vue](#writing-views-in-react-svelte-or-vue)
- [إنشاء العروض وتصييرها](#creating-and-rendering-views)
    - [مجلدات العروض المتداخلة](#nested-view-directories)
    - [إنشاء أول عرض متاح](#creating-the-first-available-view)
    - [التحقق من وجود عرض](#determining-if-a-view-exists)
- [تمرير البيانات إلى العروض](#passing-data-to-views)
    - [مشاركة البيانات مع جميع العروض](#sharing-data-with-all-views)
- [مُركِّبات العروض](#view-composers)
    - [مُنشِئات العروض](#view-creators)
- [تحسين العروض](#optimizing-views)

<a name="introduction"></a>
## مقدمة

بالطبع، ليس من العملي إرجاع مستندات HTML كاملة على شكل سلاسل نصية مباشرةً من المسارات (routes) والمتحكّمات (controllers). لحسن الحظ، توفّر العروض (views) طريقة مريحة لوضع كل شيفرة HTML الخاصة بنا في ملفات منفصلة.

تفصل العروض منطق المتحكّم / التطبيق عن منطق العرض والتقديم، وتُخزَّن في المجلد `resources/views`. عند استخدام Laravel، تُكتب قوالب العروض عادةً بلغة القوالب [Blade](/docs/{{version}}/blade). قد يبدو العرض البسيط على النحو التالي:

```blade
<!-- View stored in resources/views/greeting.blade.php -->

<html>
    <body>
        <h1>Hello, {{ $name }}</h1>
    </body>
</html>
```

بما أن هذا العرض مخزَّن في `resources/views/greeting.blade.php`، يمكننا إرجاعه باستخدام الدالة المساعدة (helper) العامة `view` هكذا:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'James']);
});
```

> [!NOTE]
> هل تبحث عن مزيد من المعلومات حول كتابة قوالب Blade؟ اطّلع على [توثيق Blade](/docs/{{version}}/blade) الكامل للبدء.

<a name="writing-views-in-react-svelte-or-vue"></a>
### كتابة العروض باستخدام React أو Svelte أو Vue

بدلًا من كتابة قوالب الواجهة الأمامية بلغة PHP عبر Blade، أصبح كثير من المطورين يفضّلون كتابتها باستخدام React أو Svelte أو Vue. يجعل Laravel ذلك سهلًا بفضل [Inertia](https://inertiajs.com/)، وهي مكتبة تتيح ربط واجهتك الأمامية المبنية بـReact / Svelte / Vue بالواجهة الخلفية في Laravel بسهولة، ودون التعقيدات المعتادة في بناء تطبيقات الصفحة الواحدة (SPA).

توفّر [حزم البداية (starter kits) الخاصة بـReact وSvelte وVue](/docs/{{version}}/starter-kits) نقطة انطلاق ممتازة لتطبيق Laravel القادم المدعوم بـInertia.

<a name="creating-and-rendering-views"></a>
## إنشاء العروض وتصييرها

يمكنك إنشاء عرض بوضع ملف بالامتداد `.blade.php` في المجلد `resources/views` في تطبيقك، أو باستخدام أمر Artisan المسمى `make:view`:

```shell
php artisan make:view greeting
```

يُعلم الامتداد `.blade.php` إطار العمل بأن الملف يحتوي على [قالب Blade](/docs/{{version}}/blade). تحتوي قوالب Blade على HTML إضافةً إلى توجيهات (directives) Blade التي تتيح لك بسهولة طباعة القيم، وإنشاء عبارات «if»، والتكرار على البيانات، وغير ذلك.

بعد إنشاء العرض، يمكنك إرجاعه من أحد مسارات تطبيقك أو متحكّماته باستخدام الدالة المساعدة العامة `view`:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'James']);
});
```

يمكن أيضًا إرجاع العروض باستخدام الواجهة الساكنة (facade) المسماة `View`:

```php
use Illuminate\Support\Facades\View;

return View::make('greeting', ['name' => 'James']);
```

كما ترى، يقابل الوسيط الأول الممرَّر إلى الدالة المساعدة `view` اسم ملف العرض في المجلد `resources/views`. أما الوسيط الثاني فهو مصفوفة من البيانات التي يجب إتاحتها للعرض. في هذه الحالة نمرّر المتغير `name`، الذي يُعرض داخل العرض باستخدام [صياغة Blade](/docs/{{version}}/blade).

<a name="nested-view-directories"></a>
### مجلدات العروض المتداخلة

يمكن أيضًا وضع العروض داخل مجلدات فرعية من المجلد `resources/views`. ويمكن استخدام صيغة «النقاط» (dot notation) للإشارة إلى العروض المتداخلة. فمثلًا، إذا كان عرضك مخزَّنًا في `resources/views/admin/profile.blade.php`، يمكنك إرجاعه من أحد مسارات تطبيقك / متحكّماته هكذا:

```php
return view('admin.profile', $data);
```

> [!WARNING]
> يجب ألا تحتوي أسماء مجلدات العروض على المحرف `.`.

<a name="creating-the-first-available-view"></a>
### إنشاء أول عرض متاح

باستخدام التابع `first` في الواجهة الساكنة `View`، يمكنك إنشاء أول عرض موجود ضمن مصفوفة معيّنة من العروض. قد يفيد ذلك إذا كنت تسمح في تطبيقك أو حزمتك بتخصيص العروض أو استبدالها:

```php
use Illuminate\Support\Facades\View;

return View::first(['custom.admin', 'admin'], $data);
```

<a name="determining-if-a-view-exists"></a>
### التحقق من وجود عرض

إذا احتجت إلى معرفة ما إذا كان العرض موجودًا، يمكنك استخدام الواجهة الساكنة `View`. يُرجع التابع `exists` القيمة `true` إذا كان العرض موجودًا:

```php
use Illuminate\Support\Facades\View;

if (View::exists('admin.profile')) {
    // ...
}
```

<a name="passing-data-to-views"></a>
## تمرير البيانات إلى العروض

كما رأيت في الأمثلة السابقة، يمكنك تمرير مصفوفة من البيانات إلى العروض لإتاحتها داخل العرض:

```php
return view('greetings', ['name' => 'Victoria']);
```

عند تمرير المعلومات بهذه الطريقة، يجب أن تكون البيانات مصفوفة من أزواج مفتاح / قيمة. وبعد تزويد العرض بالبيانات، يمكنك الوصول إلى كل قيمة داخل العرض باستخدام مفاتيحها، مثل `<?php echo $name; ?>`.

بدلًا من تمرير مصفوفة بيانات كاملة إلى الدالة المساعدة `view`، يمكنك استخدام التابع `with` لإضافة البيانات إلى العرض عنصرًا عنصرًا. يُرجع التابع `with` نسخة من كائن العرض، بحيث يمكنك متابعة تسلسل الاستدعاءات قبل إرجاع العرض:

```php
return view('greeting')
    ->with('name', 'Victoria')
    ->with('occupation', 'Astronaut');
```

<a name="sharing-data-with-all-views"></a>
### مشاركة البيانات مع جميع العروض

قد تحتاج أحيانًا إلى مشاركة بيانات مع جميع العروض التي يصيّرها تطبيقك. يمكنك ذلك باستخدام التابع `share` في الواجهة الساكنة `View`. وعادةً ما ينبغي وضع استدعاءات `share` داخل التابع `boot` في مزوّد الخدمة (service provider). ولك حرية إضافتها إلى الصنف `App\Providers\AppServiceProvider` أو إنشاء مزوّد خدمة مستقل لاحتوائها:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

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
        View::share('key', 'value');
    }
}
```

<a name="view-composers"></a>
## مُركِّبات العروض

مُركِّبات العروض (view composers) هي دوال رد نداء (callbacks) أو توابع في أصناف تُستدعى عند تصيير العرض. إذا كانت لديك بيانات تريد ربطها بعرض ما في كل مرة يُصيَّر فيها، فيمكن لمُركِّب العرض أن يساعدك في تنظيم هذا المنطق في مكان واحد. وقد تكون مُركِّبات العروض مفيدة خصوصًا إذا كان العرض نفسه يُرجَع من عدة مسارات أو متحكّمات في تطبيقك ويحتاج دائمًا إلى بيانات معيّنة.

عادةً ما تُسجَّل مُركِّبات العروض داخل أحد [مزوّدي الخدمات](/docs/{{version}}/providers) في تطبيقك. في هذا المثال، سنفترض أن الصنف `App\Providers\AppServiceProvider` سيحتوي هذا المنطق.

سنستخدم التابع `composer` في الواجهة الساكنة `View` لتسجيل مُركِّب العرض. لا يتضمن Laravel مجلدًا افتراضيًا لمُركِّبات العروض المبنية على الأصناف، لذا لك حرية تنظيمها كما تشاء. فمثلًا، يمكنك إنشاء المجلد `app/View/Composers` لاحتواء جميع مُركِّبات العروض في تطبيقك:

```php
<?php

namespace App\Providers;

use App\View\Composers\ProfileComposer;
use Illuminate\Support\Facades;
use Illuminate\Support\ServiceProvider;
use Illuminate\View\View;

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
        // Using class-based composers...
        Facades\View::composer('profile', ProfileComposer::class);

        // Using closure-based composers...
        Facades\View::composer('welcome', function (View $view) {
            // ...
        });

        Facades\View::composer('dashboard', function (View $view) {
            // ...
        });
    }
}
```

الآن بعد أن سجّلنا المُركِّب، سيُنفَّذ التابع `compose` في الصنف `App\View\Composers\ProfileComposer` في كل مرة يُصيَّر فيها العرض `profile`. لنلقِ نظرة على مثال لصنف المُركِّب:

```php
<?php

namespace App\View\Composers;

use App\Repositories\UserRepository;
use Illuminate\View\View;

class ProfileComposer
{
    /**
     * Create a new profile composer.
     */
    public function __construct(
        protected UserRepository $users,
    ) {}

    /**
     * Bind data to the view.
     */
    public function compose(View $view): void
    {
        $view->with('count', $this->users->count());
    }
}
```

كما ترى، تُستخرج جميع مُركِّبات العروض عبر [حاوية الخدمات](/docs/{{version}}/container) (service container)، لذا يمكنك تحديد نوع (type-hint) أي تبعيات تحتاج إليها في الدالة البانية (constructor) الخاصة بالمُركِّب.

<a name="attaching-a-composer-to-multiple-views"></a>
#### ربط مُركِّب بعدة عروض

يمكنك ربط مُركِّب عرض بعدة عروض دفعة واحدة بتمرير مصفوفة من العروض وسيطًا أول إلى التابع `composer`:

```php
use App\Views\Composers\MultiComposer;
use Illuminate\Support\Facades\View;

View::composer(
    ['profile', 'dashboard'],
    MultiComposer::class
);
```

يقبل التابع `composer` أيضًا المحرف `*` كمحرف بديل (wildcard)، مما يتيح لك ربط المُركِّب بجميع العروض:

```php
use Illuminate\Support\Facades;
use Illuminate\View\View;

Facades\View::composer('*', function (View $view) {
    // ...
});
```

<a name="view-creators"></a>
### مُنشِئات العروض

تشبه «مُنشِئات» العروض (view creators) مُركِّبات العروض كثيرًا، لكنها تُنفَّذ مباشرةً بعد إنشاء نسخة العرض، بدلًا من انتظار اللحظة التي يوشك فيها العرض أن يُصيَّر. لتسجيل مُنشِئ عرض، استخدم التابع `creator`:

```php
use App\View\Creators\ProfileCreator;
use Illuminate\Support\Facades\View;

View::creator('profile', ProfileCreator::class);
```

<a name="optimizing-views"></a>
## تحسين العروض

افتراضيًا، تُصرَّف (compile) عروض قوالب Blade عند الطلب. فعند تنفيذ طلب يصيّر عرضًا، يتحقق Laravel مما إذا كانت هناك نسخة مصرَّفة من العرض. وإذا كان الملف موجودًا، يتحقق بعدها مما إذا كان العرض غير المصرَّف قد عُدّل بعد النسخة المصرَّفة. وإذا كان العرض المصرَّف غير موجود، أو كان العرض غير المصرَّف قد عُدّل، يعيد Laravel تصريف العرض.

قد يؤثر تصريف العروض أثناء الطلب تأثيرًا سلبيًا طفيفًا في الأداء، لذلك يوفّر Laravel أمر Artisan المسمى `view:cache` لتصريف جميع العروض التي يستخدمها تطبيقك مسبقًا. ولأداء أفضل، قد ترغب في تشغيل هذا الأمر ضمن عملية النشر:

```shell
php artisan view:cache
```

يمكنك استخدام الأمر `view:clear` لمسح ذاكرة التخزين المؤقت للعروض:

```shell
php artisan view:clear
```
