# Laravel Dusk

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [إدارة تثبيتات ChromeDriver](#managing-chromedriver-installations)
    - [استخدام متصفحات أخرى](#using-other-browsers)
- [البدء](#getting-started)
    - [إنشاء الاختبارات](#generating-tests)
    - [إعادة ضبط قاعدة البيانات بعد كل اختبار](#resetting-the-database-after-each-test)
    - [تشغيل الاختبارات](#running-tests)
    - [التعامل مع البيئة](#environment-handling)
- [أساسيات المتصفح](#browser-basics)
    - [إنشاء المتصفحات](#creating-browsers)
    - [التنقل](#navigation)
    - [تغيير حجم نوافذ المتصفح](#resizing-browser-windows)
    - [الـ macros في المتصفح](#browser-macros)
    - [المصادقة](#authentication)
    - [الـ cookies](#cookies)
    - [تنفيذ JavaScript](#executing-javascript)
    - [التقاط لقطة شاشة](#taking-a-screenshot)
    - [حفظ مخرجات الـ console على الـ disk](#storing-console-output-to-disk)
    - [حفظ مصدر الصفحة على الـ disk](#storing-page-source-to-disk)
- [التفاعل مع العناصر](#interacting-with-elements)
    - [محددات Dusk](#dusk-selectors)
    - [النصوص والقيم والسمات](#text-values-and-attributes)
    - [التفاعل مع النماذج](#interacting-with-forms)
    - [إرفاق الملفات](#attaching-files)
    - [الضغط على الأزرار](#pressing-buttons)
    - [النقر على الروابط](#clicking-links)
    - [استخدام لوحة المفاتيح](#using-the-keyboard)
    - [استخدام الفأرة](#using-the-mouse)
    - [مربعات حوار JavaScript](#javascript-dialogs)
    - [التفاعل مع الإطارات المضمّنة](#interacting-with-iframes)
    - [حصر نطاق المحددات](#scoping-selectors)
    - [انتظار العناصر](#waiting-for-elements)
    - [تمرير عنصر إلى منطقة العرض](#scrolling-an-element-into-view)
- [الـ assertions المتاحة](#available-assertions)
- [الصفحات](#pages)
    - [إنشاء الصفحات](#generating-pages)
    - [إعداد الصفحات](#configuring-pages)
    - [الانتقال إلى الصفحات](#navigating-to-pages)
    - [المحددات المختصرة](#shorthand-selectors)
    - [دوال الصفحة](#page-methods)
- [الـ components](#components)
    - [إنشاء الـ components](#generating-components)
    - [استخدام الـ components](#using-components)
- [التكامل المستمر](#continuous-integration)
    - [Heroku CI](#running-tests-on-heroku-ci)
    - [Travis CI](#running-tests-on-travis-ci)
    - [GitHub Actions](#running-tests-on-github-actions)
    - [Chipper CI](#running-tests-on-chipper-ci)

<a name="introduction"></a>
## مقدمة

> [!WARNING]
> يتضمّن [Pest 4](https://pestphp.com/) الآن اختبار المتصفح الآلي، وهو يوفّر تحسينات كبيرة في الأداء وسهولة الاستخدام مقارنةً بـ Laravel Dusk. لذا نوصي باستخدام Pest لاختبار المتصفح في المشاريع الجديدة.

يوفّر [Laravel Dusk](https://github.com/laravel/dusk) API معبّرًا وسهل الاستخدام لأتمتة المتصفح واختباره. افتراضيًا، لا يتطلب Dusk تثبيت JDK أو Selenium على جهازك المحلي. وبدلًا من ذلك، يستخدم Dusk نسخة مستقلة من [ChromeDriver](https://sites.google.com/chromium.org/driver). ومع ذلك، يمكنك استخدام أي driver آخر متوافق مع Selenium إن شئت.

<a name="installation"></a>
## التثبيت

للبدء، ثبّت [Google Chrome](https://www.google.com/chrome) وأضف الـ dependency `laravel/dusk` عبر Composer إلى مشروعك:

```shell
composer require laravel/dusk --dev
```

> [!WARNING]
> إذا كنت تسجّل الـ service provider الخاص بـ Dusk يدويًا، فيجب ألا تسجّله **أبدًا** في بيئة الإنتاج، لأن ذلك قد يتيح لأي مستخدم المصادقة (authentication) في تطبيقك.

بعد تثبيت الـ package الخاص بـ Dusk، نفّذ أمر Artisan `dusk:install`. سينشئ هذا الأمر المجلد `tests/Browser` واختبارًا تجريبيًا لـ Dusk، ويثبّت الملف التنفيذي لـ Chrome Driver المناسب لنظام التشغيل لديك:

```shell
php artisan dusk:install
```

بعد ذلك، عيّن متغير البيئة (environment variable) `APP_URL` في ملف `.env` الخاص بتطبيقك. يجب أن تطابق قيمته رابط URL الذي تستخدمه للوصول إلى تطبيقك في المتصفح.

> [!NOTE]
> إذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail) لإدارة بيئة التطوير المحلية، فراجع أيضًا توثيق Sail الخاص بـ[إعداد اختبارات Dusk وتشغيلها](/docs/{{version}}/sail#laravel-dusk).

<a name="managing-chromedriver-installations"></a>
### إدارة تثبيتات ChromeDriver

إذا أردت تثبيت إصدار من ChromeDriver مختلف عن الإصدار الذي يثبّته Laravel Dusk عبر الأمر `dusk:install`، فيمكنك استخدام الأمر `dusk:chrome-driver`:

```shell
# Install the latest version of ChromeDriver for your OS...
php artisan dusk:chrome-driver

# Install a given version of ChromeDriver for your OS...
php artisan dusk:chrome-driver 86

# Install a given version of ChromeDriver for all supported OSs...
php artisan dusk:chrome-driver --all

# Install the version of ChromeDriver that matches the detected version of Chrome / Chromium for your OS...
php artisan dusk:chrome-driver --detect
```

> [!WARNING]
> يتطلب Dusk أن تكون الملفات التنفيذية لـ`chromedriver` قابلة للتنفيذ. إذا واجهت مشكلات في تشغيل Dusk، فتأكد من أن هذه الملفات قابلة للتنفيذ باستخدام الأمر التالي: `chmod -R 0755 vendor/laravel/dusk/bin/`.

<a name="using-other-browsers"></a>
### استخدام متصفحات أخرى

افتراضيًا، يستخدم Dusk متصفح Google Chrome ونسخة مستقلة من [ChromeDriver](https://sites.google.com/chromium.org/driver) لتشغيل اختبارات المتصفح. ومع ذلك، يمكنك تشغيل خادم (server) Selenium خاص بك وتشغيل اختباراتك على أي متصفح تريده.

للبدء، افتح الملف `tests/DuskTestCase.php`، وهو صنف (class) الاختبار الأساسي لـ Dusk في تطبيقك. يمكنك داخل هذا الملف إزالة استدعاء الدالة `startChromeDriver`. سيمنع ذلك Dusk من تشغيل ChromeDriver تلقائيًا:

```php
/**
 * Prepare for Dusk test execution.
 *
 * @beforeClass
 */
public static function prepare(): void
{
    // static::startChromeDriver();
}
```

بعد ذلك، يمكنك تعديل الدالة `driver` ليتصل برابط URL والمنفذ اللذين تختارهما. كما يمكنك تعديل «القدرات المطلوبة» (desired capabilities) التي تُمرَّر إلى WebDriver:

```php
use Facebook\WebDriver\Remote\RemoteWebDriver;

/**
 * Create the RemoteWebDriver instance.
 */
protected function driver(): RemoteWebDriver
{
    return RemoteWebDriver::create(
        'http://localhost:4444/wd/hub', DesiredCapabilities::phantomjs()
    );
}
```

<a name="getting-started"></a>
## البدء

<a name="generating-tests"></a>
### إنشاء الاختبارات

لإنشاء اختبار Dusk، استخدم أمر Artisan `dusk:make`. سيوضع الاختبار المُنشأ في المجلد `tests/Browser`:

```shell
php artisan dusk:make LoginTest
```

<a name="resetting-the-database-after-each-test"></a>
### إعادة ضبط قاعدة البيانات بعد كل اختبار

تتفاعل معظم الاختبارات التي تكتبها مع صفحات تجلب البيانات من قاعدة بيانات تطبيقك؛ ومع ذلك، يجب ألا تستخدم اختبارات Dusk الـ trait `RefreshDatabase` أبدًا. يعتمد الـ trait `RefreshDatabase` على الـ transactions في قاعدة البيانات، وهذه لا تنطبق ولا تتوفر عبر طلبات (request) HTTP. وبدلًا من ذلك، لديك خياران: الـ trait `DatabaseMigrations` والـ trait `DatabaseTruncation`.

<a name="reset-migrations"></a>
#### استخدام الـ migrations في قاعدة البيانات

يشغّل الـ trait `DatabaseMigrations` الـ migrations الخاصة بقاعدة بياناتك قبل كل اختبار. لكن حذف جداول قاعدة البيانات وإعادة إنشائها لكل اختبار أبطأ عادةً من تفريغ الجداول:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\DatabaseMigrations;

pest()->use(DatabaseMigrations::class);

//
```

```php tab=PHPUnit
<?php

namespace Tests\Browser;

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class ExampleTest extends DuskTestCase
{
    use DatabaseMigrations;

    //
}
```

> [!WARNING]
> لا يمكن استخدام قواعد بيانات SQLite الموجودة في الذاكرة عند تنفيذ اختبارات Dusk. فبما أن المتصفح يعمل في عمليته الخاصة، فلن يتمكن من الوصول إلى قواعد البيانات الموجودة في ذاكرة العمليات الأخرى.

<a name="reset-truncation"></a>
#### استخدام تفريغ قاعدة البيانات

يشغّل الـ trait `DatabaseTruncation` الـ migrations الخاصة بقاعدة بياناتك في أول اختبار للتأكد من إنشاء جداولها بشكل صحيح. أما في الاختبارات اللاحقة، فتُفرَّغ جداول قاعدة البيانات فقط، مما يوفّر سرعة أكبر من إعادة تشغيل جميع الـ migrations:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\DatabaseTruncation;

pest()->use(DatabaseTruncation::class);

//
```

```php tab=PHPUnit
<?php

namespace Tests\Browser;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class ExampleTest extends DuskTestCase
{
    use DatabaseTruncation;

    //
}
```

افتراضيًا، يفرّغ هذا الـ trait جميع الجداول باستثناء الجدول `migrations`. وإذا أردت تخصيص الجداول التي يجب تفريغها، فيمكنك تعريف الخاصية `$tablesToTruncate` في صنف (class) الاختبار:

> [!NOTE]
> إذا كنت تستخدم Pest، فعرّف الخصائص (property) أو الدوال في الصنف الأساسي `DuskTestCase` أو في أي صنف يرثه ملف الاختبار.

```php
/**
 * Indicates which tables should be truncated.
 *
 * @var array
 */
protected $tablesToTruncate = ['users'];
```

بدلًا من ذلك، يمكنك تعريف الخاصية `$exceptTables` في صنف الاختبار لتحديد الجداول التي يجب استثناؤها من التفريغ:

```php
/**
 * Indicates which tables should be excluded from truncation.
 *
 * @var array
 */
protected $exceptTables = ['users'];
```

ولتحديد اتصالات قاعدة البيانات التي يجب تفريغ جداولها، يمكنك تعريف الخاصية `$connectionsToTruncate` في صنف الاختبار:

```php
/**
 * Indicates which connections should have their tables truncated.
 *
 * @var array
 */
protected $connectionsToTruncate = ['mysql'];
```

وإذا أردت تنفيذ شيفرة قبل تفريغ قاعدة البيانات أو بعده، فيمكنك تعريف الدالة `beforeTruncatingDatabase` أو `afterTruncatingDatabase` في صنف الاختبار:

```php
/**
 * Perform any work that should take place before the database has started truncating.
 */
protected function beforeTruncatingDatabase(): void
{
    //
}

/**
 * Perform any work that should take place after the database has finished truncating.
 */
protected function afterTruncatingDatabase(): void
{
    //
}
```

<a name="running-tests"></a>
### تشغيل الاختبارات

لتشغيل اختبارات المتصفح، نفّذ أمر Artisan `dusk`:

```shell
php artisan dusk
```

إذا فشلت بعض الاختبارات في آخر مرة شغّلت فيها الأمر `dusk`، فيمكنك توفير الوقت بإعادة تشغيل الاختبارات الفاشلة أولًا باستخدام الأمر `dusk:fails`:

```shell
php artisan dusk:fails
```

يقبل الأمر `dusk` أي وسيط (argument) يقبله عادةً مشغّل اختبارات Pest / PHPUnit، مثل تشغيل اختبارات [مجموعة](https://docs.phpunit.de/en/10.5/annotations.html#group) معينة فقط:

```shell
php artisan dusk --group=foo
```

> [!NOTE]
> إذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail) لإدارة بيئة التطوير المحلية، فراجع توثيق Sail الخاص بـ[إعداد اختبارات Dusk وتشغيلها](/docs/{{version}}/sail#laravel-dusk).

<a name="manually-starting-chromedriver"></a>
#### تشغيل ChromeDriver يدويًا

افتراضيًا، يحاول Dusk تشغيل ChromeDriver تلقائيًا. وإذا لم ينجح ذلك في نظامك، فيمكنك تشغيل ChromeDriver يدويًا قبل تنفيذ الأمر `dusk`. وإذا اخترت تشغيله يدويًا، فعليك تحويل السطر التالي في الملف `tests/DuskTestCase.php` إلى تعليق:

```php
/**
 * Prepare for Dusk test execution.
 *
 * @beforeClass
 */
public static function prepare(): void
{
    // static::startChromeDriver();
}
```

بالإضافة إلى ذلك، إذا شغّلت ChromeDriver على منفذ غير 9515، فعدّل الدالة `driver` في الصنف (class) نفسه ليعكس المنفذ الصحيح:

```php
use Facebook\WebDriver\Remote\RemoteWebDriver;

/**
 * Create the RemoteWebDriver instance.
 */
protected function driver(): RemoteWebDriver
{
    return RemoteWebDriver::create(
        'http://localhost:9515', DesiredCapabilities::chrome()
    );
}
```

<a name="environment-handling"></a>
### التعامل مع البيئة

لإجبار Dusk على استخدام ملف بيئة خاص به عند تشغيل الاختبارات، أنشئ ملف `.env.dusk.{environment}` في جذر مشروعك. فعلى سبيل المثال، إذا كنت ستشغّل الأمر `dusk` من البيئة `local`، فأنشئ الملف `.env.dusk.local`.

عند تشغيل الاختبارات، سينسخ Dusk ملف `.env` احتياطيًا ويعيد تسمية ملف بيئة Dusk إلى `.env`. وبعد انتهاء الاختبارات، سيُستعاد ملف `.env` الأصلي.

<a name="browser-basics"></a>
## أساسيات المتصفح

<a name="creating-browsers"></a>
### إنشاء المتصفحات

للبدء، لنكتب اختبارًا يتحقق من إمكانية تسجيل الدخول إلى تطبيقنا. بعد إنشاء الاختبار، يمكننا تعديله ليتنقل إلى صفحة تسجيل الدخول، ثم يدخل بعض بيانات الاعتماد، وينقر الزر «Login». لإنشاء نسخة (instance) متصفح، يمكنك استدعاء الدالة `browse` من داخل اختبار Dusk:

```php tab=Pest
<?php

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;

pest()->use(DatabaseMigrations::class);

test('basic example', function () {
    $user = User::factory()->create([
        'email' => 'taylor@laravel.com',
    ]);

    $this->browse(function (Browser $browser) use ($user) {
        $browser->visit('/login')
            ->type('email', $user->email)
            ->type('password', 'password')
            ->press('Login')
            ->assertPathIs('/home');
    });
});
```

```php tab=PHPUnit
<?php

namespace Tests\Browser;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class ExampleTest extends DuskTestCase
{
    use DatabaseMigrations;

    /**
     * A basic browser test example.
     */
    public function test_basic_example(): void
    {
        $user = User::factory()->create([
            'email' => 'taylor@laravel.com',
        ]);

        $this->browse(function (Browser $browser) use ($user) {
            $browser->visit('/login')
                ->type('email', $user->email)
                ->type('password', 'password')
                ->press('Login')
                ->assertPathIs('/home');
        });
    }
}
```

كما ترى في المثال أعلاه، تقبل الدالة `browse` closure. سيمرّر Dusk نسخة المتصفح تلقائيًا إلى هذا الـ closure، وهي الكائن (object) الرئيسي الذي تتفاعل به مع تطبيقك وتجري عليه الـ assertions.

<a name="creating-multiple-browsers"></a>
#### إنشاء عدة متصفحات

قد تحتاج أحيانًا إلى عدة متصفحات لتنفيذ اختبار ما بشكل صحيح. فمثلًا، قد تحتاج إلى عدة متصفحات لاختبار شاشة دردشة تتفاعل مع websockets. لإنشاء عدة متصفحات، أضف ببساطة مزيدًا من وسائط (argument) المتصفح إلى توقيع الـ closure الممرَّر إلى الدالة `browse`:

```php
$this->browse(function (Browser $first, Browser $second) {
    $first->loginAs(User::find(1))
        ->visit('/home')
        ->waitForText('Message');

    $second->loginAs(User::find(2))
        ->visit('/home')
        ->waitForText('Message')
        ->type('message', 'Hey Taylor')
        ->press('Send');

    $first->waitForText('Hey Taylor')
        ->assertSee('Jeffrey Way');
});
```

<a name="navigation"></a>
### التنقل

يمكن استخدام الدالة `visit` للانتقال إلى URI معين داخل تطبيقك:

```php
$browser->visit('/login');
```

يمكنك استخدام الدالة `visitRoute` للانتقال إلى الـ [named route](/docs/{{version}}/routing#named-routes):

```php
$browser->visitRoute($routeName, $parameters);
```

يمكنك التنقل «للخلف» و«للأمام» باستخدام الدالتين `back` و`forward`:

```php
$browser->back();

$browser->forward();
```

ويمكنك استخدام الدالة `refresh` لتحديث الصفحة:

```php
$browser->refresh();
```

<a name="resizing-browser-windows"></a>
### تغيير حجم نوافذ المتصفح

يمكنك استخدام الدالة `resize` لضبط حجم نافذة المتصفح:

```php
$browser->resize(1920, 1080);
```

ويمكن استخدام الدالة `maximize` لتكبير نافذة المتصفح إلى أقصى حجم:

```php
$browser->maximize();
```

وتغيّر الدالة `fitContent` حجم نافذة المتصفح ليطابق حجم محتواها:

```php
$browser->fitContent();
```

عند فشل اختبار ما، سيغيّر Dusk حجم المتصفح تلقائيًا ليناسب المحتوى قبل التقاط لقطة الشاشة. ويمكنك تعطيل هذه الميزة باستدعاء الدالة `disableFitOnFailure` داخل اختبارك:

```php
$browser->disableFitOnFailure();
```

يمكنك استخدام الدالة `move` لنقل نافذة المتصفح إلى موضع مختلف على شاشتك:

```php
$browser->move($x = 100, $y = 100);
```

<a name="browser-macros"></a>
### الـ macros في المتصفح

إذا أردت تعريف دالة (method) متصفح مخصصة يمكنك إعادة استخدامها في اختبارات متنوعة، فيمكنك استخدام الدالة `macro` في الصنف `Browser`. وعادةً يجب استدعاء هذه الدالة من الدالة `boot` في الـ [service provider](/docs/{{version}}/providers):

```php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Laravel\Dusk\Browser;

class DuskServiceProvider extends ServiceProvider
{
    /**
     * Register Dusk's browser macros.
     */
    public function boot(): void
    {
        Browser::macro('scrollToElement', function (string $element = null) {
            $this->script("$('html, body').animate({ scrollTop: $('$element').offset().top }, 0);");

            return $this;
        });
    }
}
```

تقبل الدالة `macro` الاسم وسيطًا (argument) أول والـ closure وسيطًا ثانيًا. سيُنفَّذ الـ closure الخاص بالـ macro عند استدعاء الـ macro كدالة على نسخة (instance) من `Browser`:

```php
$this->browse(function (Browser $browser) use ($user) {
    $browser->visit('/pay')
        ->scrollToElement('#credit-card-details')
        ->assertSee('Enter Credit Card Details');
});
```

<a name="authentication"></a>
### المصادقة

غالبًا ما ستختبر صفحات تتطلب المصادقة (authentication). يمكنك استخدام الدالة `loginAs` في Dusk لتجنّب التفاعل مع شاشة تسجيل الدخول في تطبيقك في كل اختبار. تقبل الدالة `loginAs` مفتاحًا أساسيًا مرتبطًا بالـ model القابل للمصادقة، أو نسخة (instance) من هذا الـ model:

```php
use App\Models\User;
use Laravel\Dusk\Browser;

$this->browse(function (Browser $browser) {
    $browser->loginAs(User::find(1))
        ->visit('/home');
});
```

> [!WARNING]
> بعد استخدام الدالة `loginAs`، سيبقى الـ session الخاص بالمستخدم محفوظًا في جميع الاختبارات داخل الملف.

<a name="cookies"></a>
### الـ cookies

يمكنك استخدام الدالة `cookie` لجلب قيمة cookie مشفّر أو تعيينها. افتراضيًا، تكون جميع الـ cookies التي ينشئها Laravel مشفّرة:

```php
$browser->cookie('name');

$browser->cookie('name', 'Taylor');
```

ويمكنك استخدام الدالة `plainCookie` لجلب قيمة cookie غير مشفّر أو تعيينها:

```php
$browser->plainCookie('name');

$browser->plainCookie('name', 'Taylor');
```

ويمكنك استخدام الدالة `deleteCookie` لحذف الـ cookie المحدد:

```php
$browser->deleteCookie('name');
```

<a name="executing-javascript"></a>
### تنفيذ JavaScript

يمكنك استخدام الدالة `script` لتنفيذ أي عبارات JavaScript تريدها داخل المتصفح:

```php
$browser->script('document.documentElement.scrollTop = 0');

$browser->script([
    'document.body.scrollTop = 0',
    'document.documentElement.scrollTop = 0',
]);

$output = $browser->script('return window.location.pathname');
```

<a name="taking-a-screenshot"></a>
### التقاط لقطة شاشة

يمكنك استخدام الدالة `screenshot` لالتقاط لقطة شاشة وحفظها بالاسم المحدد. تُحفظ جميع لقطات الشاشة في المجلد `tests/Browser/screenshots`:

```php
$browser->screenshot('filename');
```

يمكن استخدام الدالة `responsiveScreenshots` لالتقاط سلسلة من لقطات الشاشة عند نقاط توقف (breakpoints) مختلفة:

```php
$browser->responsiveScreenshots('filename');
```

ويمكن استخدام الدالة `screenshotElement` لالتقاط لقطة شاشة لعنصر محدد في الصفحة:

```php
$browser->screenshotElement('#selector', 'filename');
```

<a name="storing-console-output-to-disk"></a>
### حفظ مخرجات الـ console على الـ disk

يمكنك استخدام الدالة `storeConsoleLog` لكتابة مخرجات الـ console في المتصفح الحالي على الـ disk بالاسم المحدد. تُحفظ مخرجات الـ console في المجلد `tests/Browser/console`:

```php
$browser->storeConsoleLog('filename');
```

<a name="storing-page-source-to-disk"></a>
### حفظ مصدر الصفحة على الـ disk

يمكنك استخدام الدالة `storeSource` لكتابة مصدر الصفحة الحالية على الـ disk بالاسم المحدد. يُحفظ مصدر الصفحة في المجلد `tests/Browser/source`:

```php
$browser->storeSource('filename');
```

<a name="interacting-with-elements"></a>
## التفاعل مع العناصر

<a name="dusk-selectors"></a>
### محددات Dusk

يُعدّ اختيار محددات CSS جيدة للتفاعل مع العناصر من أصعب أجزاء كتابة اختبارات Dusk. فمع مرور الوقت، قد تتسبب تغييرات الـ frontend في كسر اختباراتك إذا كانت تعتمد على محددات CSS مثل التالي:

```html
// HTML...

<button>Login</button>
```

```php
// Test...

$browser->click('.login-page .container div > button');
```

تتيح لك محددات Dusk التركيز على كتابة اختبارات فعّالة بدلًا من تذكّر محددات CSS. لتعريف محدد، أضف السمة `dusk` إلى عنصر HTML. ثم عند التفاعل مع متصفح Dusk، ضع البادئة `@` قبل المحدد للتعامل مع العنصر المرتبط به داخل اختبارك:

```html
// HTML...

<button dusk="login-button">Login</button>
```

```php
// Test...

$browser->click('@login-button');
```

وإذا رغبت، يمكنك تخصيص سمة (attribute) HTML التي يستخدمها محدد Dusk عبر الدالة `selectorHtmlAttribute`. وعادةً يجب استدعاء هذه الدالة من الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Laravel\Dusk\Dusk;

Dusk::selectorHtmlAttribute('data-dusk');
```

<a name="text-values-and-attributes"></a>
### النصوص والقيم والسمات

<a name="retrieving-setting-values"></a>
#### جلب القيم وتعيينها

يوفّر Dusk عدة دوال للتفاعل مع القيمة الحالية للعناصر في الصفحة ونصها المعروض وسماتها (attribute). فمثلًا، للحصول على «قيمة» عنصر يطابق محدد CSS أو محدد Dusk معينًا، استخدم الدالة `value`:

```php
// Retrieve the value...
$value = $browser->value('selector');

// Set the value...
$browser->value('selector', 'value');
```

ويمكنك استخدام الدالة `inputValue` للحصول على «قيمة» عنصر إدخال له اسم حقل معين:

```php
$value = $browser->inputValue('field');
```

<a name="retrieving-text"></a>
#### جلب النص

يمكن استخدام الدالة `text` لجلب النص المعروض لعنصر يطابق المحدد المعطى:

```php
$text = $browser->text('selector');
```

<a name="retrieving-attributes"></a>
#### جلب السمات

أخيرًا، يمكن استخدام الدالة `attribute` لجلب قيمة سمة (attribute) لعنصر يطابق المحدد المعطى:

```php
$attribute = $browser->attribute('selector', 'value');
```

<a name="interacting-with-forms"></a>
### التفاعل مع النماذج

<a name="typing-values"></a>
#### كتابة القيم

يوفّر Dusk مجموعة متنوعة من الدوال للتفاعل مع النماذج (forms) وعناصر الإدخال. لنبدأ بمثال على كتابة نص في حقل إدخال:

```php
$browser->type('email', 'taylor@laravel.com');
```

لاحظ أنه رغم أن الدالة `type` تقبل محدد CSS عند الحاجة، فإننا لسنا ملزمين بتمريره إليه. فإذا لم يُمرَّر محدد CSS، سيبحث Dusk عن حقل `input` أو `textarea` يحمل السمة `name` المعطاة.

لإلحاق نص بحقل دون مسح محتواه، يمكنك استخدام الدالة `append`:

```php
$browser->type('tags', 'foo')
    ->append('tags', ', bar, baz');
```

ويمكنك مسح قيمة حقل إدخال باستخدام الدالة `clear`:

```php
$browser->clear('email');
```

ويمكنك أن تطلب من Dusk الكتابة ببطء باستخدام الدالة `typeSlowly`. افتراضيًا، يتوقف Dusk 100 مللي ثانية بين كل ضغطة مفتاح وأخرى. ولتخصيص المدة بين الضغطات، مرّر عدد المللي ثانية المناسب وسيطًا (argument) ثالثًا إلى الدالة:

```php
$browser->typeSlowly('mobile', '+1 (202) 555-5555');

$browser->typeSlowly('mobile', '+1 (202) 555-5555', 300);
```

ويمكنك استخدام الدالة `appendSlowly` لإلحاق النص ببطء:

```php
$browser->type('tags', 'foo')
    ->appendSlowly('tags', ', bar, baz');
```

<a name="dropdowns"></a>
#### القوائم المنسدلة

لاختيار قيمة متاحة في عنصر `select`، يمكنك استخدام الدالة `select`. وكما هو الحال مع الدالة `type`، لا تتطلب الدالة `select` محدد CSS كاملًا. وعند تمرير قيمة إلى الدالة `select`، يجب أن تمرّر قيمة الخيار الفعلية لا النص المعروض:

```php
$browser->select('size', 'Large');
```

يمكنك اختيار خيار عشوائي بحذف الوسيط (argument) الثاني:

```php
$browser->select('size');
```

وبتمرير مصفوفة (array) وسيطًا ثانيًا إلى الدالة `select`، يمكنك أن تطلب منه اختيار عدة خيارات:

```php
$browser->select('categories', ['Art', 'Music']);
```

<a name="checkboxes"></a>
#### مربعات الاختيار

لتحديد مربع اختيار (checkbox)، يمكنك استخدام الدالة `check`. وكما في كثير من دوال الإدخال الأخرى، لا يلزم محدد CSS كامل. وإذا لم يُعثر على عنصر يطابق محدد CSS، فسيبحث Dusk عن مربع اختيار له السمة `name` المطابقة:

```php
$browser->check('terms');
```

ويمكن استخدام الدالة `uncheck` لإلغاء تحديد مربع الاختيار:

```php
$browser->uncheck('terms');
```

<a name="radio-buttons"></a>
#### أزرار الاختيار

لاختيار أحد خيارات حقل `radio`، يمكنك استخدام الدالة `radio`. وكما في كثير من دوال الإدخال الأخرى، لا يلزم محدد CSS كامل. وإذا لم يُعثر على عنصر يطابق محدد CSS، فسيبحث Dusk عن حقل `radio` له السمتان `name` و`value` المطابقتان:

```php
$browser->radio('size', 'large');
```

<a name="attaching-files"></a>
### إرفاق الملفات

يمكن استخدام الدالة `attach` لإرفاق ملف بعنصر إدخال من نوع `file`. وكما في كثير من دوال الإدخال الأخرى، لا يلزم محدد CSS كامل. وإذا لم يُعثر على عنصر يطابق محدد CSS، فسيبحث Dusk عن حقل `file` له السمة `name` المطابقة:

```php
$browser->attach('photo', __DIR__.'/photos/mountains.png');
```

> [!WARNING]
> تتطلب دالة (function) الإرفاق تثبيت امتداد PHP المسمى `Zip` وتفعيله على خادمك (server).

<a name="pressing-buttons"></a>
### الضغط على الأزرار

يمكن استخدام الدالة `press` للنقر على عنصر زر في الصفحة. يمكن أن يكون الوسيط (argument) الممرَّر إلى الدالة `press` النص المعروض على الزر أو محدد CSS / Dusk:

```php
$browser->press('Login');
```

عند إرسال النماذج، تعطّل كثير من التطبيقات زر الإرسال بعد الضغط عليه ثم تعيد تفعيله عند اكتمال طلب (request) HTTP الخاص بإرسال النموذج. وللضغط على زر ثم انتظار إعادة تفعيله، يمكنك استخدام الدالة `pressAndWaitFor`:

```php
// Press the button and wait a maximum of 5 seconds for it to be enabled...
$browser->pressAndWaitFor('Save');

// Press the button and wait a maximum of 1 second for it to be enabled...
$browser->pressAndWaitFor('Save', 1);
```

<a name="clicking-links"></a>
### النقر على الروابط

للنقر على رابط، يمكنك استخدام الدالة `clickLink` في نسخة (instance) المتصفح. تنقر الدالة `clickLink` على الرابط الذي يحمل النص المعروض المعطى:

```php
$browser->clickLink($linkText);
```

يمكنك استخدام الدالة `seeLink` لمعرفة ما إذا كان رابط يحمل النص المعروض المعطى ظاهرًا في الصفحة:

```php
if ($browser->seeLink($linkText)) {
    // ...
}
```

> [!WARNING]
> تتفاعل هذه الدوال مع jQuery. وإذا لم يكن jQuery متاحًا في الصفحة، فسيحقنه Dusk فيها تلقائيًا ليكون متاحًا طوال مدة الاختبار.

<a name="using-the-keyboard"></a>
### استخدام لوحة المفاتيح

تتيح لك الدالة `keys` تمرير تسلسلات إدخال أكثر تعقيدًا إلى عنصر معين مما تسمح به الدالة `type` عادةً. فمثلًا، يمكنك أن تطلب من Dusk إبقاء مفاتيح التعديل (modifier keys) مضغوطة أثناء إدخال القيم. في هذا المثال، سيبقى المفتاح `shift` مضغوطًا أثناء إدخال `taylor` في العنصر الذي يطابق المحدد المعطى. وبعد كتابة `taylor`، ستُكتب `swift` دون أي مفاتيح تعديل:

```php
$browser->keys('selector', ['{shift}', 'taylor'], 'swift');
```

ومن حالات الاستخدام القيّمة الأخرى للدالة `keys` إرسال تركيبة «اختصار لوحة مفاتيح» إلى محدد CSS الرئيسي في تطبيقك:

```php
$browser->keys('.app', ['{command}', 'j']);
```

> [!NOTE]
> توضع جميع مفاتيح التعديل مثل `{command}` بين المحرفين `{}`، وتطابق الثوابت (constant) المعرّفة في الصنف `Facebook\WebDriver\WebDriverKeys`، ويمكنك [الاطلاع عليه في GitHub](https://github.com/php-webdriver/php-webdriver/blob/master/lib/WebDriverKeys.php).

<a name="fluent-keyboard-interactions"></a>
#### تفاعلات لوحة المفاتيح السلسة

يوفّر Dusk أيضًا الدالة `withKeyboard`، التي تتيح لك تنفيذ تفاعلات لوحة مفاتيح معقدة بأسلوب سلس (fluent) عبر الصنف `Laravel\Dusk\Keyboard`. يوفّر الصنف `Keyboard` الدوال `press` و`release` و`type` و`pause`:

```php
use Laravel\Dusk\Keyboard;

$browser->withKeyboard(function (Keyboard $keyboard) {
    $keyboard->press('c')
        ->pause(1000)
        ->release('c')
        ->type(['c', 'e', 'o']);
});
```

<a name="keyboard-macros"></a>
#### الـ macros في لوحة المفاتيح

إذا أردت تعريف تفاعلات لوحة مفاتيح مخصصة يمكنك إعادة استخدامها بسهولة في الـ test suite، فيمكنك استخدام الدالة `macro` التي يوفّرها الصنف `Keyboard`. وعادةً يجب استدعاء هذه الدالة من الدالة `boot` في الـ [service provider](/docs/{{version}}/providers):

```php
<?php

namespace App\Providers;

use Facebook\WebDriver\WebDriverKeys;
use Illuminate\Support\ServiceProvider;
use Laravel\Dusk\Keyboard;
use Laravel\Dusk\OperatingSystem;

class DuskServiceProvider extends ServiceProvider
{
    /**
     * Register Dusk's browser macros.
     */
    public function boot(): void
    {
        Keyboard::macro('copy', function (string $element = null) {
            $this->type([
                OperatingSystem::onMac() ? WebDriverKeys::META : WebDriverKeys::CONTROL, 'c',
            ]);

            return $this;
        });

        Keyboard::macro('paste', function (string $element = null) {
            $this->type([
                OperatingSystem::onMac() ? WebDriverKeys::META : WebDriverKeys::CONTROL, 'v',
            ]);

            return $this;
        });
    }
}
```

تقبل الدالة `macro` الاسم وسيطًا (argument) أول والـ closure وسيطًا ثانيًا. سيُنفَّذ الـ closure الخاص بالـ macro عند استدعاء الـ macro كدالة على نسخة (instance) من `Keyboard`:

```php
$browser->click('@textarea')
    ->withKeyboard(fn (Keyboard $keyboard) => $keyboard->copy())
    ->click('@another-textarea')
    ->withKeyboard(fn (Keyboard $keyboard) => $keyboard->paste());
```

<a name="using-the-mouse"></a>
### استخدام الفأرة

<a name="clicking-on-elements"></a>
#### النقر على العناصر

يمكن استخدام الدالة `click` للنقر على عنصر يطابق محدد CSS أو Dusk المعطى:

```php
$browser->click('.selector');
```

ويمكن استخدام الدالة `clickAtXPath` للنقر على عنصر يطابق تعبير (expression) XPath المعطى:

```php
$browser->clickAtXPath('//div[@class = "selector"]');
```

ويمكن استخدام الدالة `clickAtPoint` للنقر على العنصر الأعلى عند زوج من الإحداثيات بالنسبة إلى المنطقة المرئية من المتصفح:

```php
$browser->clickAtPoint($x = 0, $y = 0);
```

ويمكن استخدام الدالة `doubleClick` لمحاكاة النقر المزدوج بالفأرة:

```php
$browser->doubleClick();

$browser->doubleClick('.selector');
```

ويمكن استخدام الدالة `rightClick` لمحاكاة النقر بزر الفأرة الأيمن:

```php
$browser->rightClick();

$browser->rightClick('.selector');
```

ويمكن استخدام الدالة `clickAndHold` لمحاكاة النقر على زر الفأرة مع إبقائه مضغوطًا. واستدعاء الدالة `releaseMouse` بعد ذلك يلغي هذا السلوك ويحرّر زر الفأرة:

```php
$browser->clickAndHold('.selector');

$browser->clickAndHold()
    ->pause(1000)
    ->releaseMouse();
```

ويمكن استخدام الدالة `controlClick` لمحاكاة حدث `ctrl+click` داخل المتصفح:

```php
$browser->controlClick();

$browser->controlClick('.selector');
```

ويمكن استخدام الدالة `clickWhenVisible` أو `clickWhenEnabled` لانتظار جاهزية العنصر قبل النقر عليه مرة واحدة بالضبط:

```php
$browser->clickWhenVisible('@save-button');
$browser->clickWhenEnabled('@submit-button');
```

<a name="mouseover"></a>
#### تمرير الفأرة فوق العنصر

يمكن استخدام الدالة `mouseover` عندما تحتاج إلى تحريك الفأرة فوق عنصر يطابق محدد CSS أو Dusk المعطى:

```php
$browser->mouseover('.selector');
```

<a name="drag-drop"></a>
#### السحب والإفلات

يمكن استخدام الدالة `drag` لسحب عنصر يطابق المحدد المعطى إلى عنصر آخر:

```php
$browser->drag('.from-selector', '.to-selector');
```

أو يمكنك سحب عنصر في اتجاه واحد:

```php
$browser->dragLeft('.selector', $pixels = 10);
$browser->dragRight('.selector', $pixels = 10);
$browser->dragUp('.selector', $pixels = 10);
$browser->dragDown('.selector', $pixels = 10);
```

وأخيرًا، يمكنك سحب عنصر بمقدار إزاحة (offset) معين:

```php
$browser->dragOffset('.selector', $x = 10, $y = 10);
```

<a name="javascript-dialogs"></a>
### مربعات حوار JavaScript

يوفّر Dusk دوال متعددة للتفاعل مع مربعات حوار JavaScript. فمثلًا، يمكنك استخدام الدالة `waitForDialog` لانتظار ظهور مربع حوار JavaScript. تقبل هذه الدالة وسيطًا (argument) اختياريًا يحدد عدد الثواني التي يُنتظر فيها ظهور مربع الحوار:

```php
$browser->waitForDialog($seconds = null);
```

ويمكن استخدام الدالة `assertDialogOpened` للتأكد من ظهور مربع حوار يحتوي على الرسالة المعطاة:

```php
$browser->assertDialogOpened('Dialog message');
```

وإذا كان مربع حوار JavaScript يحتوي على prompt، فيمكنك استخدام الدالة `typeInDialog` لكتابة قيمة فيه:

```php
$browser->typeInDialog('Hello World');
```

ولإغلاق مربع حوار JavaScript مفتوح بالنقر على الزر «OK»، يمكنك استدعاء الدالة `acceptDialog`:

```php
$browser->acceptDialog();
```

ولإغلاق مربع حوار JavaScript مفتوح بالنقر على الزر «Cancel»، يمكنك استدعاء الدالة `dismissDialog`:

```php
$browser->dismissDialog();
```

<a name="interacting-with-iframes"></a>
### التفاعل مع الإطارات المضمّنة

إذا احتجت إلى التفاعل مع عناصر داخل iframe، فيمكنك استخدام الدالة `withinFrame`. ستنحصر جميع التفاعلات مع العناصر داخل الـ closure الممرَّر إلى الدالة `withinFrame` في سياق الإطار المحدد:

```php
$browser->withinFrame('#credit-card-details', function ($browser) {
    $browser->type('input[name="cardnumber"]', '4242424242424242')
        ->type('input[name="exp-date"]', '1224')
        ->type('input[name="cvc"]', '123')
        ->press('Pay');
});
```

<a name="scoping-selectors"></a>
### حصر نطاق المحددات

قد ترغب أحيانًا في تنفيذ عدة عمليات مع حصر نطاقها جميعًا داخل محدد معين. فمثلًا، قد ترغب في التأكد من وجود نص معين داخل جدول فقط، ثم النقر على زر داخل هذا الجدول. يمكنك استخدام الدالة `with` لتحقيق ذلك. ستنحصر جميع العمليات المنفَّذة داخل الـ closure الممرَّر إلى الدالة `with` في نطاق المحدد الأصلي:

```php
$browser->with('.table', function (Browser $table) {
    $table->assertSee('Hello World')
        ->clickLink('Delete');
});
```

وقد تحتاج أحيانًا إلى تنفيذ assertions خارج النطاق الحالي. يمكنك استخدام الدالتين `elsewhere` و`elsewhereWhenAvailable` لتحقيق ذلك:

```php
$browser->with('.table', function (Browser $table) {
    // Current scope is `body .table`...

    $browser->elsewhere('.page-title', function (Browser $title) {
        // Current scope is `body .page-title`...
        $title->assertSee('Hello World');
    });

    $browser->elsewhereWhenAvailable('.page-title', function (Browser $title) {
        // Current scope is `body .page-title`...
        $title->assertSee('Hello World');
    });
});
```

<a name="waiting-for-elements"></a>
### انتظار العناصر

عند اختبار التطبيقات التي تعتمد كثيرًا على JavaScript، يصبح من الضروري غالبًا «انتظار» توفّر عناصر أو بيانات معينة قبل متابعة الاختبار. يجعل Dusk ذلك سهلًا للغاية. فبمجموعة من الدوال، يمكنك انتظار ظهور العناصر في الصفحة، أو حتى انتظار أن تصبح نتيجة تعبير (expression) JavaScript معين `true`.

<a name="waiting"></a>
#### الانتظار

إذا أردت فقط إيقاف الاختبار مؤقتًا لعدد معين من المللي ثانية، فاستخدم الدالة `pause`:

```php
$browser->pause(1000);
```

وإذا أردت إيقاف الاختبار مؤقتًا فقط عندما يكون شرط معين `true`، فاستخدم الدالة `pauseIf`:

```php
$browser->pauseIf(App::environment('production'), 1000);
```

وبالمثل، إذا أردت إيقاف الاختبار مؤقتًا ما لم يكن شرط معين `true`، فيمكنك استخدام الدالة `pauseUnless`:

```php
$browser->pauseUnless(App::environment('testing'), 1000);
```

<a name="waiting-for-selectors"></a>
#### انتظار المحددات

يمكن استخدام الدالة `waitFor` لإيقاف تنفيذ الاختبار مؤقتًا حتى يظهر في الصفحة العنصر الذي يطابق محدد CSS أو Dusk المعطى. افتراضيًا، ستوقف الدالة الاختبار خمس ثوانٍ كحد أقصى قبل أن يرمي استثناءً (exception). وعند الحاجة، يمكنك تمرير حد مهلة مخصص وسيطًا (argument) ثانيًا إلى الدالة:

```php
// Wait a maximum of five seconds for the selector...
$browser->waitFor('.selector');

// Wait a maximum of one second for the selector...
$browser->waitFor('.selector', 1);
```

ويمكنك أيضًا الانتظار حتى يحتوي العنصر الذي يطابق المحدد المعطى على النص المعطى:

```php
// Wait a maximum of five seconds for the selector to contain the given text...
$browser->waitForTextIn('.selector', 'Hello World');

// Wait a maximum of one second for the selector to contain the given text...
$browser->waitForTextIn('.selector', 'Hello World', 1);
```

ويمكنك أيضًا الانتظار حتى يختفي من الصفحة العنصر الذي يطابق المحدد المعطى:

```php
// Wait a maximum of five seconds until the selector is missing...
$browser->waitUntilMissing('.selector');

// Wait a maximum of one second until the selector is missing...
$browser->waitUntilMissing('.selector', 1);
```

أو يمكنك الانتظار حتى يصبح العنصر الذي يطابق المحدد المعطى مفعّلًا أو معطّلًا:

```php
// Wait a maximum of five seconds until the selector is enabled...
$browser->waitUntilEnabled('.selector');

// Wait a maximum of one second until the selector is enabled...
$browser->waitUntilEnabled('.selector', 1);

// Wait a maximum of five seconds until the selector is disabled...
$browser->waitUntilDisabled('.selector');

// Wait a maximum of one second until the selector is disabled...
$browser->waitUntilDisabled('.selector', 1);
```

<a name="scoping-selectors-when-available"></a>
#### حصر نطاق المحددات عند توفر العنصر

قد ترغب أحيانًا في انتظار ظهور عنصر يطابق محددًا معينًا ثم التفاعل معه. فمثلًا، قد ترغب في الانتظار حتى تتوفر نافذة منبثقة (modal) ثم الضغط على الزر «OK» داخلها. يمكن استخدام الدالة `whenAvailable` لتحقيق ذلك. ستنحصر جميع عمليات العناصر المنفَّذة داخل الـ closure المعطى في نطاق المحدد الأصلي:

```php
$browser->whenAvailable('.modal', function (Browser $modal) {
    $modal->assertSee('Hello World')
        ->press('OK');
});
```

<a name="waiting-for-text"></a>
#### انتظار النص

يمكن استخدام الدالة `waitForText` للانتظار حتى يظهر النص المعطى في الصفحة:

```php
// Wait a maximum of five seconds for the text...
$browser->waitForText('Hello World');

// Wait a maximum of one second for the text...
$browser->waitForText('Hello World', 1);
```

ويمكنك استخدام الدالة `waitUntilMissingText` للانتظار حتى يُزال النص المعروض من الصفحة:

```php
// Wait a maximum of five seconds for the text to be removed...
$browser->waitUntilMissingText('Hello World');

// Wait a maximum of one second for the text to be removed...
$browser->waitUntilMissingText('Hello World', 1);
```

<a name="waiting-for-links"></a>
#### انتظار الروابط

يمكن استخدام الدالة `waitForLink` للانتظار حتى يظهر نص الرابط المعطى في الصفحة:

```php
// Wait a maximum of five seconds for the link...
$browser->waitForLink('Create');

// Wait a maximum of one second for the link...
$browser->waitForLink('Create', 1);
```

<a name="waiting-for-inputs"></a>
#### انتظار حقول الإدخال

يمكن استخدام الدالة `waitForInput` للانتظار حتى يصبح حقل الإدخال المعطى مرئيًا في الصفحة:

```php
// Wait a maximum of five seconds for the input...
$browser->waitForInput($field);

// Wait a maximum of one second for the input...
$browser->waitForInput($field, 1);
```

<a name="waiting-on-the-page-location"></a>
#### انتظار موقع الصفحة

عند إجراء assertion للمسار مثل `$browser->assertPathIs('/home')`، قد يفشل الـ assertion إذا كانت القيمة `window.location.pathname` تُحدَّث بشكل غير متزامن (asynchronous). يمكنك استخدام الدالة `waitForLocation` لانتظار أن يصبح الموقع مساويًا لقيمة معينة:

```php
$browser->waitForLocation('/secret');
```

ويمكن أيضًا استخدام الدالة `waitForLocation` لانتظار أن يصبح موقع النافذة الحالي رابط URL كاملًا:

```php
$browser->waitForLocation('https://example.com/path');
```

ويمكنك أيضًا انتظار موقع الـ [named route](/docs/{{version}}/routing#named-routes):

```php
$browser->waitForRoute($routeName, $parameters);
```

<a name="waiting-for-page-reloads"></a>
#### انتظار إعادة تحميل الصفحة

إذا احتجت إلى انتظار إعادة تحميل الصفحة بعد تنفيذ إجراء ما، فاستخدم الدالة `waitForReload`:

```php
use Laravel\Dusk\Browser;

$browser->waitForReload(function (Browser $browser) {
    $browser->press('Submit');
})
->assertSee('Success!');
```

وبما أن الحاجة إلى انتظار إعادة تحميل الصفحة تنشأ عادةً بعد النقر على زر، فيمكنك استخدام الدالة `clickAndWaitForReload` للتسهيل:

```php
$browser->clickAndWaitForReload('.selector')
    ->assertSee('something');
```

<a name="waiting-on-javascript-expressions"></a>
#### انتظار تعبيرات JavaScript

قد ترغب أحيانًا في إيقاف تنفيذ الاختبار مؤقتًا حتى تصبح نتيجة تعبير (expression) JavaScript معين `true`. يمكنك تحقيق ذلك بسهولة باستخدام الدالة `waitUntil`. وعند تمرير تعبير إلى هذه الدالة، لا حاجة إلى تضمين الكلمة `return` ولا الفاصلة المنقوطة في النهاية:

```php
// Wait a maximum of five seconds for the expression to be true...
$browser->waitUntil('App.data.servers.length > 0');

// Wait a maximum of one second for the expression to be true...
$browser->waitUntil('App.data.servers.length > 0', 1);
```

<a name="waiting-on-vue-expressions"></a>
#### انتظار تعبيرات Vue

يمكن استخدام الدالتين `waitUntilVue` و`waitUntilVueIsNot` للانتظار حتى تصبح قيمة سمة (attribute) في [Vue component](https://vuejs.org) مساوية لقيمة معينة:

```php
// Wait until the component attribute contains the given value...
$browser->waitUntilVue('user.name', 'Taylor', '@user');

// Wait until the component attribute doesn't contain the given value...
$browser->waitUntilVueIsNot('user.name', null, '@user');
```

<a name="waiting-for-javascript-events"></a>
#### انتظار أحداث JavaScript

يمكن استخدام الدالة `waitForEvent` لإيقاف تنفيذ الاختبار مؤقتًا حتى يقع حدث (event) JavaScript معين:

```php
$browser->waitForEvent('load');
```

يُربط الـ event listener بالنطاق الحالي، وهو افتراضيًا العنصر `body`. وعند استخدام محدد ذي نطاق، سيُربط الـ event listener بالعنصر المطابق:

```php
$browser->with('iframe', function (Browser $iframe) {
    // Wait for the iframe's load event...
    $iframe->waitForEvent('load');
});
```

ويمكنك أيضًا تمرير محدد وسيطًا (argument) ثانيًا إلى الدالة `waitForEvent` لربط الـ event listener بعنصر معين:

```php
$browser->waitForEvent('load', '.selector');
```

ويمكنك أيضًا انتظار أحداث الكائنين `document` و`window`:

```php
// Wait until the document is scrolled...
$browser->waitForEvent('scroll', 'document');

// Wait a maximum of five seconds until the window is resized...
$browser->waitForEvent('resize', 'window', 5);
```

<a name="waiting-with-a-callback"></a>
#### الانتظار باستخدام callback

تعتمد كثير من دوال «الانتظار» في Dusk على الدالة الأساسية `waitUsing`. يمكنك استخدام هذه الدالة مباشرةً لانتظار أن يُرجع closure معين `true`. تقبل الدالة `waitUsing` أقصى عدد من الثواني للانتظار، والفاصل الزمني الذي يُقيَّم عنده الـ closure، والـ closure نفسه، ورسالة فشل اختيارية:

```php
$browser->waitUsing(10, 1, function () use ($something) {
    return $something->isReady();
}, "Something wasn't ready in time.");
```

<a name="scrolling-an-element-into-view"></a>
### تمرير عنصر إلى منطقة العرض

قد لا تتمكن أحيانًا من النقر على عنصر لأنه خارج المنطقة المرئية من المتصفح. ستمرّر الدالة `scrollIntoView` نافذة المتصفح حتى يصبح العنصر الذي يطابق المحدد المعطى داخل منطقة العرض:

```php
$browser->scrollIntoView('.selector')
    ->click('.selector');
```

<a name="available-assertions"></a>
## الـ assertions المتاحة

يوفّر Dusk مجموعة متنوعة من الـ assertions التي يمكنك إجراؤها على تطبيقك. وجميع الـ assertions المتاحة موثّقة في القائمة التالية:

<style>
    .collection-method-list > p {
        columns: 10.8em 3; -moz-columns: 10.8em 3; -webkit-columns: 10.8em 3;
    }

    .collection-method-list a {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>

<div class="collection-method-list" markdown="1">

[assertTitle](#assert-title)
[assertTitleContains](#assert-title-contains)
[assertUrlIs](#assert-url-is)
[assertSchemeIs](#assert-scheme-is)
[assertSchemeIsNot](#assert-scheme-is-not)
[assertHostIs](#assert-host-is)
[assertHostIsNot](#assert-host-is-not)
[assertPortIs](#assert-port-is)
[assertPortIsNot](#assert-port-is-not)
[assertPathBeginsWith](#assert-path-begins-with)
[assertPathEndsWith](#assert-path-ends-with)
[assertPathContains](#assert-path-contains)
[assertPathIs](#assert-path-is)
[assertPathIsNot](#assert-path-is-not)
[assertRouteIs](#assert-route-is)
[assertQueryStringHas](#assert-query-string-has)
[assertQueryStringMissing](#assert-query-string-missing)
[assertFragmentIs](#assert-fragment-is)
[assertFragmentBeginsWith](#assert-fragment-begins-with)
[assertFragmentIsNot](#assert-fragment-is-not)
[assertHasCookie](#assert-has-cookie)
[assertHasPlainCookie](#assert-has-plain-cookie)
[assertCookieMissing](#assert-cookie-missing)
[assertPlainCookieMissing](#assert-plain-cookie-missing)
[assertCookieValue](#assert-cookie-value)
[assertPlainCookieValue](#assert-plain-cookie-value)
[assertSee](#assert-see)
[assertDontSee](#assert-dont-see)
[assertSeeIn](#assert-see-in)
[assertDontSeeIn](#assert-dont-see-in)
[assertSeeAnythingIn](#assert-see-anything-in)
[assertSeeNothingIn](#assert-see-nothing-in)
[assertCount](#assert-count)
[assertScript](#assert-script)
[assertSourceHas](#assert-source-has)
[assertSourceMissing](#assert-source-missing)
[assertSeeLink](#assert-see-link)
[assertDontSeeLink](#assert-dont-see-link)
[assertInputValue](#assert-input-value)
[assertInputValueIsNot](#assert-input-value-is-not)
[assertChecked](#assert-checked)
[assertNotChecked](#assert-not-checked)
[assertIndeterminate](#assert-indeterminate)
[assertRadioSelected](#assert-radio-selected)
[assertRadioNotSelected](#assert-radio-not-selected)
[assertSelected](#assert-selected)
[assertNotSelected](#assert-not-selected)
[assertSelectHasOptions](#assert-select-has-options)
[assertSelectMissingOptions](#assert-select-missing-options)
[assertSelectHasOption](#assert-select-has-option)
[assertSelectMissingOption](#assert-select-missing-option)
[assertValue](#assert-value)
[assertValueIsNot](#assert-value-is-not)
[assertAttribute](#assert-attribute)
[assertAttributeMissing](#assert-attribute-missing)
[assertAttributeContains](#assert-attribute-contains)
[assertAttributeDoesntContain](#assert-attribute-doesnt-contain)
[assertAriaAttribute](#assert-aria-attribute)
[assertDataAttribute](#assert-data-attribute)
[assertVisible](#assert-visible)
[assertPresent](#assert-present)
[assertNotPresent](#assert-not-present)
[assertMissing](#assert-missing)
[assertInputPresent](#assert-input-present)
[assertInputMissing](#assert-input-missing)
[assertDialogOpened](#assert-dialog-opened)
[assertEnabled](#assert-enabled)
[assertDisabled](#assert-disabled)
[assertButtonEnabled](#assert-button-enabled)
[assertButtonDisabled](#assert-button-disabled)
[assertFocused](#assert-focused)
[assertNotFocused](#assert-not-focused)
[assertAuthenticated](#assert-authenticated)
[assertGuest](#assert-guest)
[assertAuthenticatedAs](#assert-authenticated-as)
[assertVue](#assert-vue)
[assertVueIsNot](#assert-vue-is-not)
[assertVueContains](#assert-vue-contains)
[assertVueDoesntContain](#assert-vue-doesnt-contain)

</div>

<a name="assert-title"></a>
#### assertTitle

تأكّد من أن عنوان الصفحة يطابق النص المعطى:

```php
$browser->assertTitle($title);
```

<a name="assert-title-contains"></a>
#### assertTitleContains

تأكّد من أن عنوان الصفحة يحتوي على النص المعطى:

```php
$browser->assertTitleContains($title);
```

<a name="assert-url-is"></a>
#### assertUrlIs

تأكّد من أن رابط URL الحالي (دون الـ query string) يطابق السلسلة النصية (string) المعطاة:

```php
$browser->assertUrlIs($url);
```

<a name="assert-scheme-is"></a>
#### assertSchemeIs

تأكّد من أن بروتوكول (scheme) رابط URL الحالي يطابق البروتوكول المعطى:

```php
$browser->assertSchemeIs($scheme);
```

<a name="assert-scheme-is-not"></a>
#### assertSchemeIsNot

تأكّد من أن بروتوكول رابط URL الحالي لا يطابق البروتوكول المعطى:

```php
$browser->assertSchemeIsNot($scheme);
```

<a name="assert-host-is"></a>
#### assertHostIs

تأكّد من أن مضيف (host) رابط URL الحالي يطابق المضيف المعطى:

```php
$browser->assertHostIs($host);
```

<a name="assert-host-is-not"></a>
#### assertHostIsNot

تأكّد من أن مضيف رابط URL الحالي لا يطابق المضيف المعطى:

```php
$browser->assertHostIsNot($host);
```

<a name="assert-port-is"></a>
#### assertPortIs

تأكّد من أن منفذ (port) رابط URL الحالي يطابق المنفذ المعطى:

```php
$browser->assertPortIs($port);
```

<a name="assert-port-is-not"></a>
#### assertPortIsNot

تأكّد من أن منفذ رابط URL الحالي لا يطابق المنفذ المعطى:

```php
$browser->assertPortIsNot($port);
```

<a name="assert-path-begins-with"></a>
#### assertPathBeginsWith

تأكّد من أن مسار رابط URL الحالي يبدأ بالمسار المعطى:

```php
$browser->assertPathBeginsWith('/home');
```

<a name="assert-path-ends-with"></a>
#### assertPathEndsWith

تأكّد من أن مسار رابط URL الحالي ينتهي بالمسار المعطى:

```php
$browser->assertPathEndsWith('/home');
```

<a name="assert-path-contains"></a>
#### assertPathContains

تأكّد من أن مسار رابط URL الحالي يحتوي على المسار المعطى:

```php
$browser->assertPathContains('/home');
```

<a name="assert-path-is"></a>
#### assertPathIs

تأكّد من أن المسار (path) الحالي يطابق المسار المعطى:

```php
$browser->assertPathIs('/home');
```

<a name="assert-path-is-not"></a>
#### assertPathIsNot

تأكّد من أن المسار (path) الحالي لا يطابق المسار المعطى:

```php
$browser->assertPathIsNot('/home');
```

<a name="assert-route-is"></a>
#### assertRouteIs

تأكّد من أن رابط URL الحالي يطابق رابط URL الخاص بالـ [named route](/docs/{{version}}/routing#named-routes) المعطى:

```php
$browser->assertRouteIs($name, $parameters);
```

<a name="assert-query-string-has"></a>
#### assertQueryStringHas

تأكّد من وجود معامل (parameter) الـ query string المعطى:

```php
$browser->assertQueryStringHas($name);
```

تأكّد من وجود معامل الـ query string المعطى ومن أن له قيمة معينة:

```php
$browser->assertQueryStringHas($name, $value);
```

<a name="assert-query-string-missing"></a>
#### assertQueryStringMissing

تأكّد من غياب معامل (parameter) الـ query string المعطى:

```php
$browser->assertQueryStringMissing($name);
```

<a name="assert-fragment-is"></a>
#### assertFragmentIs

تأكّد من أن المقطع الحالي بعد علامة # (hash fragment) في رابط URL يطابق المقطع المعطى:

```php
$browser->assertFragmentIs('anchor');
```

<a name="assert-fragment-begins-with"></a>
#### assertFragmentBeginsWith

تأكّد من أن المقطع الحالي بعد علامة # في رابط URL يبدأ بالمقطع المعطى:

```php
$browser->assertFragmentBeginsWith('anchor');
```

<a name="assert-fragment-is-not"></a>
#### assertFragmentIsNot

تأكّد من أن المقطع الحالي بعد علامة # في رابط URL لا يطابق المقطع المعطى:

```php
$browser->assertFragmentIsNot('anchor');
```

<a name="assert-has-cookie"></a>
#### assertHasCookie

تأكّد من وجود الـ cookie المشفّر المعطى:

```php
$browser->assertHasCookie($name);
```

<a name="assert-has-plain-cookie"></a>
#### assertHasPlainCookie

تأكّد من وجود الـ cookie غير المشفّر المعطى:

```php
$browser->assertHasPlainCookie($name);
```

<a name="assert-cookie-missing"></a>
#### assertCookieMissing

تأكّد من غياب الـ cookie المشفّر المعطى:

```php
$browser->assertCookieMissing($name);
```

<a name="assert-plain-cookie-missing"></a>
#### assertPlainCookieMissing

تأكّد من غياب الـ cookie غير المشفّر المعطى:

```php
$browser->assertPlainCookieMissing($name);
```

<a name="assert-cookie-value"></a>
#### assertCookieValue

تأكّد من أن cookie مشفّرًا له قيمة معينة:

```php
$browser->assertCookieValue($name, $value);
```

<a name="assert-plain-cookie-value"></a>
#### assertPlainCookieValue

تأكّد من أن cookie غير مشفّر له قيمة معينة:

```php
$browser->assertPlainCookieValue($name, $value);
```

<a name="assert-see"></a>
#### assertSee

تأكّد من وجود النص المعطى في الصفحة:

```php
$browser->assertSee($text);
```

<a name="assert-dont-see"></a>
#### assertDontSee

تأكّد من غياب النص المعطى عن الصفحة:

```php
$browser->assertDontSee($text);
```

<a name="assert-see-in"></a>
#### assertSeeIn

تأكّد من وجود النص المعطى داخل المحدد:

```php
$browser->assertSeeIn($selector, $text);
```

<a name="assert-dont-see-in"></a>
#### assertDontSeeIn

تأكّد من عدم وجود النص المعطى داخل المحدد:

```php
$browser->assertDontSeeIn($selector, $text);
```

<a name="assert-see-anything-in"></a>
#### assertSeeAnythingIn

تأكّد من وجود أي نص داخل المحدد:

```php
$browser->assertSeeAnythingIn($selector);
```

<a name="assert-see-nothing-in"></a>
#### assertSeeNothingIn

تأكّد من عدم وجود أي نص داخل المحدد:

```php
$browser->assertSeeNothingIn($selector);
```

<a name="assert-count"></a>
#### assertCount

تأكّد من أن العناصر التي تطابق المحدد المعطى تظهر بعدد المرات المحدد:

```php
$browser->assertCount($selector, $count);
```

<a name="assert-script"></a>
#### assertScript

تأكّد من أن نتيجة تعبير (expression) JavaScript المعطى هي القيمة المعطاة:

```php
$browser->assertScript('window.isLoaded')
    ->assertScript('document.readyState', 'complete');
```

<a name="assert-source-has"></a>
#### assertSourceHas

تأكّد من وجود الشيفرة المصدرية المعطاة في الصفحة:

```php
$browser->assertSourceHas($code);
```

<a name="assert-source-missing"></a>
#### assertSourceMissing

تأكّد من غياب الشيفرة المصدرية المعطاة عن الصفحة:

```php
$browser->assertSourceMissing($code);
```

<a name="assert-see-link"></a>
#### assertSeeLink

تأكّد من وجود الرابط المعطى في الصفحة:

```php
$browser->assertSeeLink($linkText);
```

<a name="assert-dont-see-link"></a>
#### assertDontSeeLink

تأكّد من غياب الرابط المعطى عن الصفحة:

```php
$browser->assertDontSeeLink($linkText);
```

<a name="assert-input-value"></a>
#### assertInputValue

تأكّد من أن حقل الإدخال المعطى له القيمة المعطاة:

```php
$browser->assertInputValue($field, $value);
```

<a name="assert-input-value-is-not"></a>
#### assertInputValueIsNot

تأكّد من أن حقل الإدخال المعطى ليست له القيمة المعطاة:

```php
$browser->assertInputValueIsNot($field, $value);
```

<a name="assert-checked"></a>
#### assertChecked

تأكّد من أن مربع الاختيار المعطى محدد:

```php
$browser->assertChecked($field);
```

<a name="assert-not-checked"></a>
#### assertNotChecked

تأكّد من أن مربع الاختيار المعطى غير محدد:

```php
$browser->assertNotChecked($field);
```

<a name="assert-indeterminate"></a>
#### assertIndeterminate

تأكّد من أن مربع الاختيار المعطى في حالة غير محددة (indeterminate):

```php
$browser->assertIndeterminate($field);
```

<a name="assert-radio-selected"></a>
#### assertRadioSelected

تأكّد من أن حقل `radio` المعطى مختار:

```php
$browser->assertRadioSelected($field, $value);
```

<a name="assert-radio-not-selected"></a>
#### assertRadioNotSelected

تأكّد من أن حقل `radio` المعطى غير مختار:

```php
$browser->assertRadioNotSelected($field, $value);
```

<a name="assert-selected"></a>
#### assertSelected

تأكّد من أن القائمة المنسدلة المعطاة اختيرت فيها القيمة المعطاة:

```php
$browser->assertSelected($field, $value);
```

<a name="assert-not-selected"></a>
#### assertNotSelected

تأكّد من أن القائمة المنسدلة المعطاة لم تُختر فيها القيمة المعطاة:

```php
$browser->assertNotSelected($field, $value);
```

<a name="assert-select-has-options"></a>
#### assertSelectHasOptions

تأكّد من أن مصفوفة (array) القيم المعطاة متاحة للاختيار:

```php
$browser->assertSelectHasOptions($field, $values);
```

<a name="assert-select-missing-options"></a>
#### assertSelectMissingOptions

تأكّد من أن مصفوفة (array) القيم المعطاة غير متاحة للاختيار:

```php
$browser->assertSelectMissingOptions($field, $values);
```

<a name="assert-select-has-option"></a>
#### assertSelectHasOption

تأكّد من أن القيمة المعطاة متاحة للاختيار في الحقل المعطى:

```php
$browser->assertSelectHasOption($field, $value);
```

<a name="assert-select-missing-option"></a>
#### assertSelectMissingOption

تأكّد من أن القيمة المعطاة غير متاحة للاختيار:

```php
$browser->assertSelectMissingOption($field, $value);
```

<a name="assert-value"></a>
#### assertValue

تأكّد من أن العنصر الذي يطابق المحدد المعطى له القيمة المعطاة:

```php
$browser->assertValue($selector, $value);
```

<a name="assert-value-is-not"></a>
#### assertValueIsNot

تأكّد من أن العنصر الذي يطابق المحدد المعطى ليست له القيمة المعطاة:

```php
$browser->assertValueIsNot($selector, $value);
```

<a name="assert-attribute"></a>
#### assertAttribute

تأكّد من أن العنصر الذي يطابق المحدد المعطى له القيمة المعطاة في السمة (attribute) المحددة:

```php
$browser->assertAttribute($selector, $attribute, $value);
```

<a name="assert-attribute-missing"></a>
#### assertAttributeMissing

تأكّد من أن العنصر الذي يطابق المحدد المعطى لا يحتوي على السمة (attribute) المحددة:

```php
$browser->assertAttributeMissing($selector, $attribute);
```

<a name="assert-attribute-contains"></a>
#### assertAttributeContains

تأكّد من أن العنصر الذي يطابق المحدد المعطى يحتوي على القيمة المعطاة في السمة (attribute) المحددة:

```php
$browser->assertAttributeContains($selector, $attribute, $value);
```

<a name="assert-attribute-doesnt-contain"></a>
#### assertAttributeDoesntContain

تأكّد من أن العنصر الذي يطابق المحدد المعطى لا يحتوي على القيمة المعطاة في السمة (attribute) المحددة:

```php
$browser->assertAttributeDoesntContain($selector, $attribute, $value);
```

<a name="assert-aria-attribute"></a>
#### assertAriaAttribute

تأكّد من أن العنصر الذي يطابق المحدد المعطى له القيمة المعطاة في سمة (attribute) aria المحددة:

```php
$browser->assertAriaAttribute($selector, $attribute, $value);
```

فمثلًا، بافتراض الشيفرة `<button aria-label="Add"></button>`، يمكنك إجراء الـ assertion على السمة `aria-label` هكذا:

```php
$browser->assertAriaAttribute('button', 'label', 'Add');
```

<a name="assert-data-attribute"></a>
#### assertDataAttribute

تأكّد من أن العنصر الذي يطابق المحدد المعطى له القيمة المعطاة في سمة (attribute) data المحددة:

```php
$browser->assertDataAttribute($selector, $attribute, $value);
```

فمثلًا، بافتراض الشيفرة `<tr id="row-1" data-content="attendees"></tr>`، يمكنك إجراء الـ assertion على السمة `data-content` هكذا:

```php
$browser->assertDataAttribute('#row-1', 'content', 'attendees');
```

<a name="assert-visible"></a>
#### assertVisible

تأكّد من أن العنصر الذي يطابق المحدد المعطى مرئي:

```php
$browser->assertVisible($selector);
```

<a name="assert-present"></a>
#### assertPresent

تأكّد من أن العنصر الذي يطابق المحدد المعطى موجود في المصدر:

```php
$browser->assertPresent($selector);
```

<a name="assert-not-present"></a>
#### assertNotPresent

تأكّد من أن العنصر الذي يطابق المحدد المعطى غير موجود في المصدر:

```php
$browser->assertNotPresent($selector);
```

<a name="assert-missing"></a>
#### assertMissing

تأكّد من أن العنصر الذي يطابق المحدد المعطى غير مرئي:

```php
$browser->assertMissing($selector);
```

<a name="assert-input-present"></a>
#### assertInputPresent

تأكّد من وجود حقل إدخال بالاسم المعطى:

```php
$browser->assertInputPresent($name);
```

<a name="assert-input-missing"></a>
#### assertInputMissing

تأكّد من عدم وجود حقل إدخال بالاسم المعطى في المصدر:

```php
$browser->assertInputMissing($name);
```

<a name="assert-dialog-opened"></a>
#### assertDialogOpened

تأكّد من فتح مربع حوار JavaScript يحمل الرسالة المعطاة:

```php
$browser->assertDialogOpened($message);
```

<a name="assert-enabled"></a>
#### assertEnabled

تأكّد من أن الحقل المعطى مفعّل:

```php
$browser->assertEnabled($field);
```

<a name="assert-disabled"></a>
#### assertDisabled

تأكّد من أن الحقل المعطى معطّل:

```php
$browser->assertDisabled($field);
```

<a name="assert-button-enabled"></a>
#### assertButtonEnabled

تأكّد من أن الزر المعطى مفعّل:

```php
$browser->assertButtonEnabled($button);
```

<a name="assert-button-disabled"></a>
#### assertButtonDisabled

تأكّد من أن الزر المعطى معطّل:

```php
$browser->assertButtonDisabled($button);
```

<a name="assert-focused"></a>
#### assertFocused

تأكّد من أن التركيز على الحقل المعطى:

```php
$browser->assertFocused($field);
```

<a name="assert-not-focused"></a>
#### assertNotFocused

تأكّد من أن التركيز ليس على الحقل المعطى:

```php
$browser->assertNotFocused($field);
```

<a name="assert-authenticated"></a>
#### assertAuthenticated

تأكّد من أن المستخدم مصادَق عليه:

```php
$browser->assertAuthenticated();
```

<a name="assert-guest"></a>
#### assertGuest

تأكّد من أن المستخدم غير مصادَق عليه:

```php
$browser->assertGuest();
```

<a name="assert-authenticated-as"></a>
#### assertAuthenticatedAs

تأكّد من أن المستخدم مصادَق عليه بصفته المستخدم المعطى:

```php
$browser->assertAuthenticatedAs($user);
```

<a name="assert-vue"></a>
#### assertVue

بل يتيح لك Dusk أيضًا إجراء assertions على حالة (state) بيانات [Vue component](https://vuejs.org). فمثلًا، تخيّل أن تطبيقك يحتوي على Vue component التالي:

    // HTML...

    <profile dusk="profile-component"></profile>

    // Component Definition...

    Vue.component('profile', {
        template: '<div>{{ user.name }}</div>',

        data: function () {
            return {
                user: {
                    name: 'Taylor'
                }
            };
        }
    });

يمكنك إجراء assertion على حالة الـ Vue component هكذا:

```php tab=Pest
test('vue', function () {
    $this->browse(function (Browser $browser) {
        $browser->visit('/')
            ->assertVue('user.name', 'Taylor', '@profile-component');
    });
});
```

```php tab=PHPUnit
/**
 * A basic Vue test example.
 */
public function test_vue(): void
{
    $this->browse(function (Browser $browser) {
        $browser->visit('/')
            ->assertVue('user.name', 'Taylor', '@profile-component');
    });
}
```

<a name="assert-vue-is-not"></a>
#### assertVueIsNot

تأكّد من أن خاصية (property) بيانات معينة في الـ Vue component لا تطابق القيمة المعطاة:

```php
$browser->assertVueIsNot($property, $value, $componentSelector = null);
```

<a name="assert-vue-contains"></a>
#### assertVueContains

تأكّد من أن خاصية (property) بيانات معينة في الـ Vue component مصفوفة (array) وتحتوي على القيمة المعطاة:

```php
$browser->assertVueContains($property, $value, $componentSelector = null);
```

<a name="assert-vue-doesnt-contain"></a>
#### assertVueDoesntContain

تأكّد من أن خاصية (property) بيانات معينة في الـ Vue component مصفوفة (array) ولا تحتوي على القيمة المعطاة:

```php
$browser->assertVueDoesntContain($property, $value, $componentSelector = null);
```

<a name="pages"></a>
## الصفحات

تتطلب الاختبارات أحيانًا تنفيذ عدة إجراءات معقدة بالتسلسل، مما قد يجعل اختباراتك أصعب قراءةً وفهمًا. تتيح لك صفحات Dusk (Pages) تعريف إجراءات معبّرة يمكن تنفيذها بعد ذلك على صفحة معينة عبر دالة واحدة. كما تتيح لك الصفحات تعريف اختصارات لمحددات شائعة في تطبيقك أو في صفحة واحدة.

<a name="generating-pages"></a>
### إنشاء الصفحات

لإنشاء كائن (object) صفحة، نفّذ أمر Artisan `dusk:page`. توضع جميع كائنات الصفحات في المجلد `tests/Browser/Pages` في تطبيقك:

```shell
php artisan dusk:page Login
```

<a name="configuring-pages"></a>
### إعداد الصفحات

افتراضيًا، تحتوي الصفحات على ثلاث دوال: `url` و`assert` و`elements`. سنناقش الدالتين `url` و`assert` الآن، أما الدالة `elements` فستُشرح [بمزيد من التفصيل لاحقًا](#shorthand-selectors).

<a name="the-url-method"></a>
#### الدالة `url`

يجب أن تُرجع الدالة `url` مسار رابط URL الذي يمثّل الصفحة. سيستخدم Dusk هذا الرابط عند الانتقال إلى الصفحة في المتصفح:

```php
/**
 * Get the URL for the page.
 */
public function url(): string
{
    return '/login';
}
```

<a name="the-assert-method"></a>
#### الدالة `assert`

يمكن للدالة `assert` إجراء أي assertions لازمة للتحقق من أن المتصفح موجود فعلًا في الصفحة المعنية. ليس من الضروري وضع أي شيء داخل هذه الدالة، لكن يمكنك إجراء هذه الـ assertions إن شئت. ستُنفَّذ هذه الـ assertions تلقائيًا عند الانتقال إلى الصفحة:

```php
/**
 * Assert that the browser is on the page.
 */
public function assert(Browser $browser): void
{
    $browser->assertPathIs($this->url());
}
```

<a name="navigating-to-pages"></a>
### الانتقال إلى الصفحات

بعد تعريف الصفحة، يمكنك الانتقال إليها باستخدام الدالة `visit`:

```php
use Tests\Browser\Pages\Login;

$browser->visit(new Login);
```

قد تكون أحيانًا موجودًا بالفعل في صفحة معينة وتحتاج إلى «تحميل» محددات الصفحة ودوالها في سياق الاختبار الحالي. يحدث هذا عادةً عند الضغط على زر وعمل redirect للمستخدم إلى صفحة معينة دون الانتقال إليها صراحةً. في هذه الحالة، يمكنك استخدام الدالة `on` لتحميل الصفحة:

```php
use Tests\Browser\Pages\CreatePlaylist;

$browser->visit('/dashboard')
    ->clickLink('Create Playlist')
    ->on(new CreatePlaylist)
    ->assertSee('@create');
```

<a name="shorthand-selectors"></a>
### المحددات المختصرة

تتيح لك الدالة `elements` في أصناف (class) الصفحات تعريف اختصارات سريعة وسهلة التذكر لأي محدد CSS في صفحتك. فمثلًا، لنعرّف اختصارًا لحقل الإدخال «email» في صفحة تسجيل الدخول بالتطبيق:

```php
/**
 * Get the element shortcuts for the page.
 *
 * @return array<string, string>
 */
public function elements(): array
{
    return [
        '@email' => 'input[name=email]',
    ];
}
```

بعد تعريف الاختصار، يمكنك استخدام المحدد المختصر في أي مكان تستخدم فيه عادةً محدد CSS كاملًا:

```php
$browser->type('@email', 'taylor@laravel.com');
```

<a name="global-shorthand-selectors"></a>
#### المحددات المختصرة العامة

بعد تثبيت Dusk، يوضع صنف `Page` أساسي في المجلد `tests/Browser/Pages`. يحتوي هذا الصنف (class) على الدالة `siteElements` التي يمكن استخدامها لتعريف محددات مختصرة عامة تكون متاحة في كل صفحة من صفحات تطبيقك:

```php
/**
 * Get the global element shortcuts for the site.
 *
 * @return array<string, string>
 */
public static function siteElements(): array
{
    return [
        '@element' => '#selector',
    ];
}
```

<a name="page-methods"></a>
### دوال الصفحة

بالإضافة إلى الدوال الافتراضية المعرّفة في الصفحات، يمكنك تعريف دوال إضافية تُستخدم في اختباراتك. فمثلًا، لنتخيّل أننا نبني تطبيقًا لإدارة الموسيقى. قد يكون من الإجراءات الشائعة في إحدى صفحات التطبيق إنشاء قائمة تشغيل. وبدلًا من إعادة كتابة منطق إنشاء قائمة التشغيل في كل اختبار، يمكنك تعريف الدالة `createPlaylist` في صنف (class) الصفحة:

```php
<?php

namespace Tests\Browser\Pages;

use Laravel\Dusk\Browser;
use Laravel\Dusk\Page;

class Dashboard extends Page
{
    // Other page methods...

    /**
     * Create a new playlist.
     */
    public function createPlaylist(Browser $browser, string $name): void
    {
        $browser->type('name', $name)
            ->check('share')
            ->press('Create Playlist');
    }
}
```

بعد تعريف الدالة، يمكنك استخدامها في أي اختبار يستخدم هذه الصفحة. وستُمرَّر نسخة (instance) المتصفح تلقائيًا وسيطًا (argument) أول إلى دوال الصفحة المخصصة:

```php
use Tests\Browser\Pages\Dashboard;

$browser->visit(new Dashboard)
    ->createPlaylist('My Playlist')
    ->assertSee('My Playlist');
```

<a name="components"></a>
## الـ components

الـ components شبيهة بـ«كائنات (object) الصفحات» في Dusk، لكنها مخصصة لأجزاء الواجهة ووظائفها التي يُعاد استخدامها في أنحاء تطبيقك، مثل شريط التنقل أو نافذة الإشعارات. ولذلك لا ترتبط الـ components بروابط URL محددة.

<a name="generating-components"></a>
### إنشاء الـ components

لإنشاء component، نفّذ أمر Artisan `dusk:component`. توضع الـ components الجديدة في المجلد `tests/Browser/Components`:

```shell
php artisan dusk:component DatePicker
```

كما هو موضّح أعلاه، يُعدّ «منتقي التاريخ» (date picker) مثالًا على component قد يوجد في صفحات متنوعة من تطبيقك. وقد تصبح كتابة منطق أتمتة المتصفح لاختيار تاريخ في عشرات الاختبارات في الـ test suite أمرًا مرهقًا. وبدلًا من ذلك، يمكننا تعريف component في Dusk يمثّل منتقي التاريخ، مما يتيح لنا تغليف هذا المنطق داخل الـ component:

```php
<?php

namespace Tests\Browser\Components;

use Laravel\Dusk\Browser;
use Laravel\Dusk\Component as BaseComponent;

class DatePicker extends BaseComponent
{
    /**
     * Get the root selector for the component.
     */
    public function selector(): string
    {
        return '.date-picker';
    }

    /**
     * Assert that the browser page contains the component.
     */
    public function assert(Browser $browser): void
    {
        $browser->assertVisible($this->selector());
    }

    /**
     * Get the element shortcuts for the component.
     *
     * @return array<string, string>
     */
    public function elements(): array
    {
        return [
            '@date-field' => 'input.datepicker-input',
            '@year-list' => 'div > div.datepicker-years',
            '@month-list' => 'div > div.datepicker-months',
            '@day-list' => 'div > div.datepicker-days',
        ];
    }

    /**
     * Select the given date.
     */
    public function selectDate(Browser $browser, int $year, int $month, int $day): void
    {
        $browser->click('@date-field')
            ->within('@year-list', function (Browser $browser) use ($year) {
                $browser->click($year);
            })
            ->within('@month-list', function (Browser $browser) use ($month) {
                $browser->click($month);
            })
            ->within('@day-list', function (Browser $browser) use ($day) {
                $browser->click($day);
            });
    }
}
```

<a name="using-components"></a>
### استخدام الـ components

بعد تعريف الـ component، يمكننا بسهولة اختيار تاريخ في منتقي التاريخ من أي اختبار. وإذا تغيّر المنطق اللازم لاختيار تاريخ، فلن نحتاج إلا إلى تحديث الـ component:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Tests\Browser\Components\DatePicker;

pest()->use(DatabaseMigrations::class);

test('basic example', function () {
    $this->browse(function (Browser $browser) {
        $browser->visit('/')
            ->within(new DatePicker, function (Browser $browser) {
                $browser->selectDate(2019, 1, 30);
            })
            ->assertSee('January');
    });
});
```

```php tab=PHPUnit
<?php

namespace Tests\Browser;

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Laravel\Dusk\Browser;
use Tests\Browser\Components\DatePicker;
use Tests\DuskTestCase;

class ExampleTest extends DuskTestCase
{
    /**
     * A basic component test example.
     */
    public function test_basic_example(): void
    {
        $this->browse(function (Browser $browser) {
            $browser->visit('/')
                ->within(new DatePicker, function (Browser $browser) {
                    $browser->selectDate(2019, 1, 30);
                })
                ->assertSee('January');
        });
    }
}
```

يمكن استخدام الدالة `component` لجلب نسخة (instance) متصفح محصورة في نطاق الـ component المعطى:

```php
$datePicker = $browser->component(new DatePickerComponent);

$datePicker->selectDate(2019, 1, 30);

$datePicker->assertSee('January');
```

<a name="continuous-integration"></a>
## التكامل المستمر

> [!WARNING]
> تتوقع معظم إعدادات التكامل المستمر الخاصة بـ Dusk أن يُقدَّم تطبيق Laravel باستخدام خادم (server) التطوير المدمج في PHP على المنفذ 8000. لذلك، قبل المتابعة، تأكّد من أن بيئة التكامل المستمر لديك تحتوي على متغير البيئة (environment variable) `APP_URL` بالقيمة `http://127.0.0.1:8000`.

<a name="running-tests-on-heroku-ci"></a>
### Heroku CI

لتشغيل اختبارات Dusk على [Heroku CI](https://www.heroku.com/continuous-integration)، أضف حزمة البناء (buildpack) الخاصة بـ Google Chrome والسكربتات التالية إلى ملف `app.json` في Heroku:

```json
{
  "environments": {
    "test": {
      "buildpacks": [
        { "url": "heroku/php" },
        { "url": "https://github.com/heroku/heroku-buildpack-chrome-for-testing" }
      ],
      "scripts": {
        "test-setup": "cp .env.testing .env",
        "test": "nohup bash -c './vendor/laravel/dusk/bin/chromedriver-linux --port=9515 > /dev/null 2>&1 &' && nohup bash -c 'php artisan serve --no-reload > /dev/null 2>&1 &' && php artisan dusk"
      }
    }
  }
}
```

<a name="running-tests-on-travis-ci"></a>
### Travis CI

لتشغيل اختبارات Dusk على [Travis CI](https://travis-ci.org)، استخدم إعدادات `.travis.yml` التالية. وبما أن Travis CI ليست بيئة رسومية، سنحتاج إلى خطوات إضافية لتشغيل متصفح Chrome. بالإضافة إلى ذلك، سنستخدم الأمر `php artisan serve` لتشغيل خادم (server) الويب المدمج في PHP:

```yaml
language: php

php:
  - 8.2

addons:
  chrome: stable

install:
  - cp .env.testing .env
  - travis_retry composer install --no-interaction --prefer-dist
  - php artisan key:generate
  - php artisan dusk:chrome-driver

before_script:
  - google-chrome-stable --headless --disable-gpu --remote-debugging-port=9222 http://localhost &
  - php artisan serve --no-reload &

script:
  - php artisan dusk
```

<a name="running-tests-on-github-actions"></a>
### GitHub Actions

إذا كنت تستخدم [GitHub Actions](https://github.com/features/actions) لتشغيل اختبارات Dusk، فيمكنك استخدام ملف الإعدادات التالي نقطة انطلاق. وكما في Travis CI، سنستخدم الأمر `php artisan serve` لتشغيل خادم (server) الويب المدمج في PHP:

```yaml
name: CI
on: [push]
jobs:

  dusk-php:
    runs-on: ubuntu-latest
    env:
      APP_URL: "http://127.0.0.1:8000"
      DB_USERNAME: root
      DB_PASSWORD: root
      MAIL_MAILER: log
    steps:
      - uses: actions/checkout@v5
      - name: Prepare The Environment
        run: cp .env.example .env
      - name: Create Database
        run: |
          sudo systemctl start mysql
          mysql --user="root" --password="root" -e "CREATE DATABASE \`my-database\` character set UTF8mb4 collate utf8mb4_bin;"
      - name: Install Composer Dependencies
        run: composer install --no-progress --prefer-dist --optimize-autoloader
      - name: Generate Application Key
        run: php artisan key:generate
      - name: Upgrade Chrome Driver
        run: php artisan dusk:chrome-driver --detect
      - name: Start Chrome Driver
        run: ./vendor/laravel/dusk/bin/chromedriver-linux --port=9515 &
      - name: Run Laravel Server
        run: php artisan serve --no-reload &
      - name: Run Dusk Tests
        run: php artisan dusk
      - name: Upload Screenshots
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: screenshots
          path: tests/Browser/screenshots
      - name: Upload Console Logs
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: console
          path: tests/Browser/console
```

<a name="running-tests-on-chipper-ci"></a>
### Chipper CI

إذا كنت تستخدم [Chipper CI](https://chipperci.com) لتشغيل اختبارات Dusk، فيمكنك استخدام ملف الإعدادات التالي نقطة انطلاق. سنستخدم الخادم (server) المدمج في PHP لتشغيل Laravel حتى نتمكن من الاستماع إلى الطلبات (request):

```yaml
# file .chipperci.yml
version: 1

environment:
  php: 8.2
  node: 16

# Include Chrome in the build environment
services:
  - dusk

# Build all commits
on:
   push:
      branches: .*

pipeline:
  - name: Setup
    cmd: |
      cp -v .env.example .env
      composer install --no-interaction --prefer-dist --optimize-autoloader
      php artisan key:generate

      # Create a dusk env file, ensuring APP_URL uses BUILD_HOST
      cp -v .env .env.dusk.ci
      sed -i "s@APP_URL=.*@APP_URL=http://$BUILD_HOST:8000@g" .env.dusk.ci

  - name: Compile Assets
    cmd: |
      npm ci --no-audit
      npm run build

  - name: Browser Tests
    cmd: |
      php -S [::0]:8000 -t public 2>server.log &
      sleep 2
      php artisan dusk:chrome-driver $CHROME_DRIVER
      php artisan dusk --env=ci
```

لمعرفة المزيد عن تشغيل اختبارات Dusk على Chipper CI، بما في ذلك كيفية استخدام قواعد البيانات، راجع [توثيق Chipper CI الرسمي](https://chipperci.com/docs/testing/laravel-dusk-new/).
