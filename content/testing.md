# الاختبار: البداية

- [مقدمة](#introduction)
- [البيئة](#environment)
- [إنشاء الاختبارات](#creating-tests)
- [تشغيل الاختبارات](#running-tests)
    - [تشغيل الاختبارات بالتوازي](#running-tests-in-parallel)
    - [الإبلاغ عن تغطية الاختبارات](#reporting-test-coverage)
    - [تحليل أداء الاختبارات](#profiling-tests)
- [حفظ الإعدادات في الـ cache](#configuration-caching)

<a name="introduction"></a>
## مقدمة

بُني Laravel مع وضع الاختبار في الحسبان. فدعم الاختبار باستخدام [Pest](https://pestphp.com) و[PHPUnit](https://phpunit.de) مضمّن دون إعداد مسبق، وملف `phpunit.xml` مُعدّ مسبقًا لتطبيقك. كما يأتي إطار العمل (framework) بدوال مساعدة (helper function) مريحة تتيح لك اختبار تطبيقاتك بأسلوب معبّر.

افتراضيًا، يحتوي المجلد `tests` في تطبيقك على مجلدين: `Feature` و`Unit`. اختبارات الوحدة (unit test) هي اختبارات تركّز على جزء صغير جدًا ومعزول من شيفرتك. وفي الواقع، تركّز معظم اختبارات الوحدة على دالة واحدة. والاختبارات الموجودة في مجلد اختبارات «Unit» لا تُشغّل تطبيق Laravel، ولذلك لا يمكنها الوصول إلى قاعدة بيانات تطبيقك أو إلى خدمات إطار العمل الأخرى.

أما اختبارات الميزة (feature test) فيمكنها اختبار جزء أكبر من شيفرتك، بما في ذلك تفاعل عدة كائنات (object) مع بعضها، أو حتى طلب (request) HTTP كامل إلى endpoint JSON. **عمومًا، ينبغي أن تكون معظم اختباراتك اختبارات ميزة. فهذا النوع من الاختبارات يمنحك أكبر قدر من الثقة بأن نظامك ككل يعمل كما هو مقصود.**

يوجد ملف `ExampleTest.php` في كل من مجلدي الاختبارات `Feature` و`Unit`. وبعد تثبيت تطبيق Laravel جديد، نفّذ الأمر `vendor/bin/pest` أو `vendor/bin/phpunit` أو `php artisan test` لتشغيل اختباراتك.

<a name="environment"></a>
## البيئة

عند تشغيل الاختبارات، يضبط Laravel [بيئة الإعدادات](/docs/{{version}}/configuration#environment-configuration) تلقائيًا على `testing` بفضل متغيرات البيئة (environment variable) المعرّفة في الملف `phpunit.xml`. كما يضبط Laravel الـ session والـ cache تلقائيًا على الـ driver `array`، بحيث لا تُحفظ أي بيانات للـ session أو للـ cache أثناء الاختبار.

يمكنك تعريف قيم إعدادات أخرى لبيئة الاختبار حسب الحاجة. ويمكن ضبط متغيرات البيئة `testing` في ملف `phpunit.xml` الخاص بتطبيقك، لكن احرص على مسح الـ cache الخاص بالإعدادات باستخدام أمر Artisan `config:clear` قبل تشغيل اختباراتك!

<a name="the-env-testing-environment-file"></a>
#### ملف البيئة `.env.testing`

بالإضافة إلى ذلك، يمكنك إنشاء ملف `.env.testing` في جذر مشروعك. وسيُستخدم هذا الملف بدلًا من ملف `.env` عند تشغيل اختبارات Pest وPHPUnit، أو عند تنفيذ أوامر Artisan مع الخيار `--env=testing`.

<a name="creating-tests"></a>
## إنشاء الاختبارات

لإنشاء حالة اختبار جديدة، استخدم أمر Artisan `make:test`. افتراضيًا، تُوضع الاختبارات في المجلد `tests/Feature`:

```shell
php artisan make:test UserTest
```

وإذا أردت إنشاء اختبار داخل المجلد `tests/Unit`، فيمكنك استخدام الخيار `--unit` عند تنفيذ الأمر `make:test`:

```shell
php artisan make:test UserTest --unit
```

وإذا كان لديك صنف (class) اختبار يعتمد في معظمه على ميزات الاختبار في Laravel، لكن دالة اختبار معيّنة لا تحتاج إلى تشغيل إطار العمل (framework)، فيمكنك تطبيق سمة (attribute) PHP `#[UnitTest]` على تلك الدالة لتخطّي تشغيل التطبيق لذلك الاختبار وحده.

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\Attributes\UnitTest;
use Tests\TestCase;

class LocationServiceTest extends TestCase
{
    public function test_get_coordinates_resolves_address(): void
    {
        // This test uses Laravel's testing features...
    }

    #[UnitTest]
    public function test_get_state_returns_state_from_abbreviation(): void
    {
        // This test runs without booting the application...
    }
}
```

> [!NOTE]
> يمكن تخصيص الـ stubs الخاصة بالاختبارات باستخدام [نشر الـ stubs](/docs/{{version}}/artisan#stub-customization).

بعد إنشاء الاختبار، يمكنك تعريفه كما تفعل عادةً باستخدام Pest أو PHPUnit. ولتشغيل اختباراتك، نفّذ الأمر `vendor/bin/pest` أو `vendor/bin/phpunit` أو `php artisan test` من الطرفية (terminal):

```php tab=Pest
<?php

test('basic', function () {
    expect(true)->toBeTrue();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_basic_test(): void
    {
        $this->assertTrue(true);
    }
}
```

> [!WARNING]
> إذا عرّفت الدالتين `setUp` و`tearDown` الخاصتين بك داخل صنف اختبار، فتأكد من استدعاء الدالتين المقابلتين `parent::setUp()` و`parent::tearDown()` في الصنف الأب (parent). وعادةً ينبغي أن تستدعي `parent::setUp()` في بداية الدالة `setUp` الخاصة بك، وأن تستدعي `parent::tearDown()` في نهاية الدالة `tearDown`.

<a name="running-tests"></a>
## تشغيل الاختبارات

كما ذُكر سابقًا، بعد كتابة الاختبارات يمكنك تشغيلها باستخدام `pest` أو `phpunit`:

```shell tab=Pest
./vendor/bin/pest
```

```shell tab=PHPUnit
./vendor/bin/phpunit
```

بالإضافة إلى الأمرين `pest` و`phpunit`، يمكنك استخدام أمر Artisan `test` لتشغيل اختباراتك. يقدّم مشغّل الاختبارات في Artisan تقارير مفصّلة عن الاختبارات لتسهيل التطوير وتصحيح الأخطاء:

```shell
php artisan test
```

وكل وسيط (argument) يمكن تمريره إلى الأمر `pest` أو `phpunit` يمكن تمريره أيضًا إلى أمر Artisan `test`:

```shell
php artisan test --testsuite=Feature --stop-on-failure
```

<a name="running-tests-in-parallel"></a>
### تشغيل الاختبارات بالتوازي

افتراضيًا، ينفّذ Laravel وPest / PHPUnit اختباراتك بالتتابع داخل عملية واحدة. ومع ذلك، يمكنك تقليل الوقت اللازم لتشغيل اختباراتك كثيرًا بتشغيلها بالتوازي (parallel) عبر عدة عمليات. للبدء، ثبّت الـ package `brianium/paratest` من Composer بوصفه dependency «تطوير» (dev). ثم أضف الخيار `--parallel` عند تنفيذ أمر Artisan `test`:

```shell
composer require brianium/paratest --dev

php artisan test --parallel
```

افتراضيًا، ينشئ Laravel عددًا من العمليات يساوي عدد أنوية المعالج المتاحة في جهازك. ومع ذلك، يمكنك تعديل عدد العمليات باستخدام الخيار `--processes`:

```shell
php artisan test --parallel --processes=4
```

> [!WARNING]
> عند تشغيل الاختبارات بالتوازي، قد لا تتوفر بعض خيارات Pest / PHPUnit (مثل `--do-not-cache-result`).

<a name="parallel-testing-and-databases"></a>
#### الاختبار المتوازي وقواعد البيانات

ما دمت قد أعددت اتصالًا أساسيًا بقاعدة البيانات، يتولى Laravel تلقائيًا إنشاء قاعدة بيانات اختبار وتشغيل الـ migrations عليها لكل عملية متوازية تشغّل اختباراتك. وتُلحق بأسماء قواعد بيانات الاختبار لاحقة هي token فريد لكل عملية. فعلى سبيل المثال، إذا كانت لديك عمليتا اختبار متوازيتان، فسينشئ Laravel قاعدتي بيانات الاختبار `your_db_test_1` و`your_db_test_2` ويستخدمهما.

افتراضيًا، تبقى قواعد بيانات الاختبار محفوظة بين استدعاءات أمر Artisan `test` ليمكن إعادة استخدامها في استدعاءات `test` اللاحقة. ومع ذلك، يمكنك إعادة إنشائها باستخدام الخيار `--recreate-databases`:

```shell
php artisan test --parallel --recreate-databases
```

<a name="parallel-testing-hooks"></a>
#### الـ hooks الخاصة بالاختبار المتوازي

في بعض الأحيان، قد تحتاج إلى تجهيز موارد معيّنة تستخدمها اختبارات تطبيقك بحيث يمكن لعدة عمليات اختبار استخدامها بأمان.

باستخدام الـ facade `ParallelTesting`، يمكنك تحديد شيفرة تُنفَّذ عند `setUp` و`tearDown` لعملية أو لحالة اختبار. وتستقبل الـ closures المعطاة المتغيرين (variable) `$token` و`$testCase` اللذين يحتويان على الـ token الخاص بالعملية وحالة الاختبار الحالية على التوالي:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\ParallelTesting;
use Illuminate\Support\ServiceProvider;
use PHPUnit\Framework\TestCase;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ParallelTesting::setUpProcess(function (int $token) {
            // ...
        });

        ParallelTesting::setUpTestCase(function (int $token, TestCase $testCase) {
            // ...
        });

        // Executed when a test database is created...
        ParallelTesting::setUpTestDatabase(function (string $database, int $token) {
            Artisan::call('db:seed');
        });

        ParallelTesting::tearDownTestCase(function (int $token, TestCase $testCase) {
            // ...
        });

        ParallelTesting::tearDownProcess(function (int $token) {
            // ...
        });
    }
}
```

<a name="accessing-the-parallel-testing-token"></a>
#### الوصول إلى token الاختبار المتوازي

إذا أردت الوصول إلى «token» العملية المتوازية الحالية من أي مكان آخر في شيفرة اختبارات تطبيقك، فيمكنك استخدام الدالة `token`. هذا الـ token معرّف نصي فريد لعملية اختبار بعينها، ويمكن استخدامه لفصل الموارد بين عمليات الاختبار المتوازية. فعلى سبيل المثال، يُلحق Laravel هذا الـ token تلقائيًا بنهاية أسماء قواعد بيانات الاختبار التي تنشئها كل عملية اختبار متوازية:

    $token = ParallelTesting::token();

<a name="reporting-test-coverage"></a>
### الإبلاغ عن تغطية الاختبارات

> [!WARNING]
> تتطلب هذه الميزة [Xdebug](https://xdebug.org) أو [PCOV](https://pecl.php.net/package/pcov).

عند تشغيل اختبارات تطبيقك، قد ترغب في معرفة ما إذا كانت حالات الاختبار تغطي شيفرة التطبيق فعلًا، وكم من شيفرة التطبيق تُستخدم أثناء تشغيل الاختبارات. ولتحقيق ذلك، يمكنك تمرير الخيار `--coverage` عند استدعاء الأمر `test`:

```shell
php artisan test --coverage
```

<a name="enforcing-a-minimum-coverage-threshold"></a>
#### فرض حد أدنى للتغطية

يمكنك استخدام الخيار `--min` لتحديد حد أدنى لتغطية الاختبارات في تطبيقك. وسيفشل الـ test suite إذا لم يتحقق هذا الحد:

```shell
php artisan test --coverage --min=80.3
```

<a name="profiling-tests"></a>
### تحليل أداء الاختبارات

يتضمن مشغّل الاختبارات في Artisan أيضًا آلية مريحة لعرض أبطأ اختبارات تطبيقك. استدعِ الأمر `test` مع الخيار `--profile` لتحصل على قائمة بأبطأ عشرة اختبارات، مما يسهّل عليك معرفة الاختبارات التي يمكن تحسينها لتسريع الـ test suite:

```shell
php artisan test --profile
```

<a name="configuration-caching"></a>
## حفظ الإعدادات في الـ cache

عند تشغيل الاختبارات، يشغّل Laravel التطبيق لكل دالة اختبار على حدة. وبدون ملف إعدادات محفوظ في الـ cache، يجب تحميل كل ملف إعدادات في تطبيقك عند بداية كل اختبار. ولبناء الإعدادات مرة واحدة وإعادة استخدامها في جميع الاختبارات ضمن تشغيل واحد، يمكنك استخدام الـ trait `Illuminate\Foundation\Testing\WithCachedConfig`:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\WithCachedConfig;

pest()->use(WithCachedConfig::class);

// ...
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\WithCachedConfig;
use Tests\TestCase;

class ConfigTest extends TestCase
{
    use WithCachedConfig;

    // ...
}
```
