# الـ views

- [مقدمة](#introduction)
    - [كتابة الـ views باستخدام React أو Svelte أو Vue](#writing-views-in-react-svelte-or-vue)
- [إنشاء الـ views وعمل render لها](#creating-and-rendering-views)
    - [مجلدات الـ views المتداخلة](#nested-view-directories)
    - [إنشاء أول view متاح](#creating-the-first-available-view)
    - [التحقق من وجود view](#determining-if-a-view-exists)
- [تمرير البيانات إلى الـ views](#passing-data-to-views)
    - [مشاركة البيانات مع جميع الـ views](#sharing-data-with-all-views)
- [مُركِّبات العروض](#view-composers)
    - [مُنشِئات العروض](#view-creators)
- [تحسين الـ views](#optimizing-views)

<a name="introduction"></a>
## مقدمة

بالطبع، ليس من العملي إرجاع مستندات HTML كاملة على شكل سلاسل نصية (string) مباشرةً من الـ routes والـ controllers. لحسن الحظ، توفّر الـ views طريقة مريحة لوضع كل شيفرة HTML الخاصة بنا في ملفات منفصلة.

تفصل الـ views منطق الـ controller / التطبيق عن منطق العرض والتقديم، وتُخزَّن في المجلد `resources/views`. عند استخدام Laravel، تُكتب الـ templates الخاصة بالـ views عادةً بلغة الـ templating [Blade](/docs/{{version}}/blade). قد يبدو الـ view البسيط على النحو التالي:

```blade
<!-- View stored in resources/views/greeting.blade.php -->

<html>
    <body>
        <h1>Hello, {{ $name }}</h1>
    </body>
</html>
```

بما أن هذا الـ view مخزَّن في `resources/views/greeting.blade.php`، يمكننا إرجاعه باستخدام الـ helper العام `view` هكذا:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'James']);
});
```

> [!NOTE]
> هل تبحث عن مزيد من المعلومات حول كتابة الـ Blade templates؟ اطّلع على [توثيق Blade](/docs/{{version}}/blade) الكامل للبدء.

<a name="writing-views-in-react-svelte-or-vue"></a>
### كتابة الـ views باستخدام React أو Svelte أو Vue

بدلًا من كتابة الـ templates الخاصة بالـ frontend بلغة PHP عبر Blade، أصبح كثير من المطورين يفضّلون كتابتها باستخدام React أو Svelte أو Vue. يجعل Laravel ذلك سهلًا بفضل [Inertia](https://inertiajs.com/)، وهي مكتبة تتيح ربط الـ frontend المبني بـ React / Svelte / Vue بالـ backend في Laravel بسهولة، ودون التعقيدات المعتادة في بناء تطبيقات الصفحة الواحدة (SPA).

توفّر [الـ starter kits الخاصة بتطبيقات React وSvelte وVue](/docs/{{version}}/starter-kits) نقطة انطلاق ممتازة لتطبيق Laravel القادم المدعوم بـ Inertia.

<a name="creating-and-rendering-views"></a>
## إنشاء الـ views وعمل render لها

يمكنك إنشاء view بوضع ملف بالامتداد `.blade.php` في المجلد `resources/views` في تطبيقك، أو باستخدام أمر Artisan المسمى `make:view`:

```shell
php artisan make:view greeting
```

يُعلم الامتداد `.blade.php` إطار العمل (framework) بأن الملف يحتوي على [Blade template](/docs/{{version}}/blade). تحتوي الـ Blade templates على HTML إضافةً إلى الـ Blade directives التي تتيح لك بسهولة طباعة القيم، وإنشاء عبارات «if»، والتكرار على البيانات، وغير ذلك.

بعد إنشاء الـ view، يمكنك إرجاعه من أحد الـ routes أو الـ controllers في تطبيقك باستخدام الـ helper العام `view`:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'James']);
});
```

يمكن أيضًا إرجاع الـ views باستخدام الـ facade `View`:

```php
use Illuminate\Support\Facades\View;

return View::make('greeting', ['name' => 'James']);
```

كما ترى، يقابل الوسيط (argument) الأول الممرَّر إلى الـ helper `view` اسم ملف الـ view في المجلد `resources/views`. أما الوسيط الثاني فهو مصفوفة (array) من البيانات التي يجب إتاحتها للـ view. في هذه الحالة نمرّر المتغير (variable) `name`، الذي يُعرض داخل الـ view باستخدام [صياغة (syntax) Blade](/docs/{{version}}/blade).

<a name="nested-view-directories"></a>
### مجلدات الـ views المتداخلة

يمكن أيضًا وضع الـ views داخل مجلدات فرعية من المجلد `resources/views`. ويمكن استخدام صيغة «النقاط» (dot notation) للإشارة إلى الـ views المتداخلة (nested). فمثلًا، إذا كان الـ view مخزَّنًا في `resources/views/admin/profile.blade.php`، يمكنك إرجاعه من أحد الـ routes / الـ controllers في تطبيقك هكذا:

```php
return view('admin.profile', $data);
```

> [!WARNING]
> يجب ألا تحتوي أسماء مجلدات الـ views على المحرف `.`.

<a name="creating-the-first-available-view"></a>
### إنشاء أول view متاح

باستخدام الدالة `first` في الـ facade `View`، يمكنك إنشاء أول view موجود ضمن مصفوفة (array) معيّنة من الـ views. قد يفيد ذلك إذا كنت تسمح في تطبيقك أو الـ package بتخصيص الـ views أو استبدالها:

```php
use Illuminate\Support\Facades\View;

return View::first(['custom.admin', 'admin'], $data);
```

<a name="determining-if-a-view-exists"></a>
### التحقق من وجود view

إذا احتجت إلى معرفة ما إذا كان الـ view موجودًا، يمكنك استخدام الـ facade `View`. تُرجع الدالة `exists` القيمة `true` إذا كان الـ view موجودًا:

```php
use Illuminate\Support\Facades\View;

if (View::exists('admin.profile')) {
    // ...
}
```

<a name="passing-data-to-views"></a>
## تمرير البيانات إلى الـ views

كما رأيت في الأمثلة السابقة، يمكنك تمرير مصفوفة (array) من البيانات إلى الـ views لإتاحتها داخل الـ view:

```php
return view('greetings', ['name' => 'Victoria']);
```

عند تمرير المعلومات بهذه الطريقة، يجب أن تكون البيانات مصفوفة من أزواج مفتاح / قيمة. وبعد تزويد الـ view بالبيانات، يمكنك الوصول إلى كل قيمة داخل الـ view باستخدام مفاتيحها، مثل `<?php echo $name; ?>`.

بدلًا من تمرير مصفوفة بيانات كاملة إلى الدالة المساعدة `view`، يمكنك استخدام الدالة `with` لإضافة البيانات إلى الـ view عنصرًا عنصرًا. تُرجع الدالة `with` نسخة (instance) من كائن (object) الـ view، بحيث يمكنك متابعة تسلسل الاستدعاءات قبل إرجاع الـ view:

```php
return view('greeting')
    ->with('name', 'Victoria')
    ->with('occupation', 'Astronaut');
```

<a name="sharing-data-with-all-views"></a>
### مشاركة البيانات مع جميع الـ views

قد تحتاج أحيانًا إلى مشاركة بيانات مع جميع الـ views التي يعمل تطبيقك render لها. يمكنك ذلك باستخدام الدالة `share` في الـ facade `View`. وعادةً ما ينبغي وضع استدعاءات `share` داخل الدالة `boot` في الـ service provider. ولك حرية إضافتها إلى الصنف `App\Providers\AppServiceProvider` أو إنشاء service provider مستقل لاحتوائها:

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

مُركِّبات العروض (view composers) هي callbacks أو دوال في أصناف (class) تُستدعى عند عمل render للـ view. إذا كانت لديك بيانات تريد ربطها بـ view ما في كل مرة يُعمل فيها render له، فيمكن لمُركِّب العرض أن يساعدك في تنظيم هذا المنطق في مكان واحد. وقد تكون مُركِّبات العروض مفيدة خصوصًا إذا كان الـ view نفسه يُرجَع من عدة routes أو controllers في تطبيقك ويحتاج دائمًا إلى بيانات معيّنة.

عادةً ما تُسجَّل مُركِّبات العروض داخل أحد [الـ service providers](/docs/{{version}}/providers) في تطبيقك. في هذا المثال، سنفترض أن الصنف `App\Providers\AppServiceProvider` سيحتوي هذا المنطق.

سنستخدم الدالة `composer` في الـ facade `View` لتسجيل مُركِّب العرض. لا يتضمن Laravel مجلدًا افتراضيًا لمُركِّبات العروض المبنية على الأصناف، لذا لك حرية تنظيمها كما تشاء. فمثلًا، يمكنك إنشاء المجلد `app/View/Composers` لاحتواء جميع مُركِّبات العروض في تطبيقك:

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

الآن بعد أن سجّلنا المُركِّب، ستُنفَّذ الدالة `compose` في الصنف `App\View\Composers\ProfileComposer` في كل مرة يُعمل فيها render للـ view `profile`. لنلقِ نظرة على مثال لصنف المُركِّب:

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

كما ترى، تُستخرج جميع مُركِّبات العروض عبر [الـ service container](/docs/{{version}}/container)، لذا يمكنك تحديد نوع (type-hint) أي dependencies تحتاج إليها في الـ constructor الخاص بالمُركِّب.

<a name="attaching-a-composer-to-multiple-views"></a>
#### ربط مُركِّب بعدة views

يمكنك ربط مُركِّب عرض (view composer) بعدة views دفعة واحدة بتمرير مصفوفة (array) من الـ views وسيطًا (argument) أول إلى الدالة `composer`:

```php
use App\Views\Composers\MultiComposer;
use Illuminate\Support\Facades\View;

View::composer(
    ['profile', 'dashboard'],
    MultiComposer::class
);
```

تقبل الدالة `composer` أيضًا المحرف `*` كمحرف بديل (wildcard)، مما يتيح لك ربط المُركِّب بجميع الـ views:

```php
use Illuminate\Support\Facades;
use Illuminate\View\View;

Facades\View::composer('*', function (View $view) {
    // ...
});
```

<a name="view-creators"></a>
### مُنشِئات العروض

تشبه «مُنشِئات» العروض (view creators) مُركِّبات العروض (view composers) كثيرًا، لكنها تُنفَّذ مباشرةً بعد إنشاء نسخة (instance) من الـ view، بدلًا من انتظار اقتراب لحظة عمل render للـ view. لتسجيل مُنشِئ عرض، استخدم الدالة `creator`:

```php
use App\View\Creators\ProfileCreator;
use Illuminate\Support\Facades\View;

View::creator('profile', ProfileCreator::class);
```

<a name="optimizing-views"></a>
## تحسين الـ views

افتراضيًا، تُصرَّف (compile) الـ views المبنية على Blade templates عند الطلب. فعند تنفيذ طلب (request) يعمل render لـ view، يتحقق Laravel مما إذا كانت هناك نسخة مصرَّفة من الـ view. وإذا كان الملف موجودًا، يتحقق بعدها مما إذا كان الـ view غير المصرَّف قد عُدّل بعد الـ view المصرَّف. وإذا كان الـ view المصرَّف غير موجود، أو كان الـ view غير المصرَّف قد عُدّل، يعيد Laravel تصريف الـ view.

قد يؤثر تصريف الـ views أثناء الطلب تأثيرًا سلبيًا طفيفًا في الأداء، لذلك يوفّر Laravel أمر Artisan المسمى `view:cache` لتصريف جميع الـ views التي يستخدمها تطبيقك مسبقًا. ولأداء أفضل، قد ترغب في تشغيل هذا الأمر ضمن عملية النشر:

```shell
php artisan view:cache
```

يمكنك استخدام الأمر `view:clear` لمسح الـ cache الخاص بالـ views:

```shell
php artisan view:clear
```
