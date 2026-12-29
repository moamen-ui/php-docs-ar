# الاختبار: البداية

- [مقدمة](#introduction)
- [البيئة](#environment)
- [إنشاء الاختبارات](#creating-tests)
- [تشغيل الاختبارات](#running-tests)
    - [تشغيل الاختبارات بالتوازي](#running-tests-in-parallel)
    - [الإبلاغ عن تغطية الاختبارات](#reporting-test-coverage)
    - [تحليل أداء الاختبارات](#profiling-tests)
- [التخزين المؤقت للإعدادات](#configuration-caching)

<a name="introduction"></a>
## مقدمة

بُني Laravel مع وضع الاختبار في الحسبان. فدعم الاختبار باستخدام [Pest](https://pestphp.com) و[PHPUnit](https://phpunit.de) مضمّن دون إعداد مسبق، وملف `phpunit.xml` مُعدّ مسبقًا لتطبيقك. كما يأتي إطار العمل بتوابع مساعدة مريحة تتيح لك اختبار تطبيقاتك بأسلوب معبّر.

افتراضيًا، يحتوي المجلد `tests` في تطبيقك على مجلدين: `Feature` و`Unit`. اختبارات الوحدة (unit tests) هي اختبارات تركّز على جزء صغير جدًا ومعزول من شيفرتك. وفي الواقع، تركّز معظم اختبارات الوحدة على تابع واحد. والاختبارات الموجودة في مجلد اختبارات «Unit» لا تُشغّل تطبيق Laravel، ولذلك لا يمكنها الوصول إلى قاعدة بيانات تطبيقك أو إلى خدمات إطار العمل الأخرى.

أما اختبارات الميزة (feature tests) فيمكنها اختبار جزء أكبر من شيفرتك، بما في ذلك تفاعل عدة كائنات مع بعضها، أو حتى طلب HTTP كامل إلى نقطة نهاية JSON. **عمومًا، ينبغي أن تكون معظم اختباراتك اختبارات ميزة. فهذا النوع من الاختبارات يمنحك أكبر قدر من الثقة بأن نظامك ككل يعمل كما هو مقصود.**

يوجد ملف `ExampleTest.php` في كل من مجلدي الاختبارات `Feature` و`Unit`. وبعد تثبيت تطبيق Laravel جديد، نفّذ الأمر `vendor/bin/pest` أو `vendor/bin/phpunit` أو `php artisan test` لتشغيل اختباراتك.

<a name="environment"></a>
## البيئة

عند تشغيل الاختبارات، يضبط Laravel [بيئة الإعدادات](/docs/{{version}}/configuration#environment-configuration) تلقائيًا على `testing` بفضل متغيرات البيئة المعرّفة في الملف `phpunit.xml`. كما يضبط Laravel الجلسة وذاكرة التخزين المؤقت تلقائيًا على المشغّل (driver) `array`، بحيث لا تُحفظ أي بيانات للجلسة أو للتخزين المؤقت أثناء الاختبار.

يمكنك تعريف قيم إعدادات أخرى لبيئة الاختبار حسب الحاجة. ويمكن ضبط متغيرات البيئة `testing` في ملف `phpunit.xml` الخاص بتطبيقك، لكن احرص على مسح ذاكرة التخزين المؤقت للإعدادات باستخدام أمر Artisan `config:clear` قبل تشغيل اختباراتك!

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

وإذا كان لديك صنف اختبار يعتمد في معظمه على ميزات الاختبار في Laravel، لكن تابع اختبار معيّنًا لا يحتاج إلى تشغيل إطار العمل، فيمكنك تطبيق سمة PHP (attribute) `#[UnitTest]` على ذلك التابع لتخطّي تشغيل التطبيق لذلك الاختبار وحده.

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
> يمكن تخصيص الملفات النموذجية (stubs) للاختبارات باستخدام [نشر الملفات النموذجية](/docs/{{version}}/artisan#stub-customization).

بعد إنشاء الاختبار، يمكنك تعريفه كما تفعل عادةً باستخدام Pest أو PHPUnit. ولتشغيل اختباراتك، نفّذ الأمر `vendor/bin/pest` أو `vendor/bin/phpunit` أو `php artisan test` من الطرفية:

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
> إذا عرّفت التابعين `setUp` و`tearDown` الخاصين بك داخل صنف اختبار، فتأكد من استدعاء التابعين المقابلين `parent::setUp()` و`parent::tearDown()` في الصنف الأب. وعادةً ينبغي أن تستدعي `parent::setUp()` في بداية التابع `setUp` الخاص بك، وأن تستدعي `parent::tearDown()` في نهاية التابع `tearDown`.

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

وكل وسيط يمكن تمريره إلى الأمر `pest` أو `phpunit` يمكن تمريره أيضًا إلى أمر Artisan `test`:

```shell
php artisan test --testsuite=Feature --stop-on-failure
```

<a name="running-tests-in-parallel"></a>
### تشغيل الاختبارات بالتوازي

افتراضيًا، ينفّذ Laravel وPest / PHPUnit اختباراتك بالتتابع داخل عملية واحدة. ومع ذلك، يمكنك تقليل الوقت اللازم لتشغيل اختباراتك كثيرًا بتشغيلها بالتوازي عبر عدة عمليات. للبدء، ثبّت حزمة Composer باسم `brianium/paratest` بوصفها تبعية «تطوير» (dev). ثم أضف الخيار `--parallel` عند تنفيذ أمر Artisan `test`:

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

ما دمت قد أعددت اتصالًا أساسيًا بقاعدة البيانات، يتولى Laravel تلقائيًا إنشاء قاعدة بيانات اختبار وتشغيل التهجيرات (migrations) عليها لكل عملية متوازية تشغّل اختباراتك. وتُلحق بأسماء قواعد بيانات الاختبار لاحقة هي رمز العملية (process token) الفريد لكل عملية. فعلى سبيل المثال، إذا كانت لديك عمليتا اختبار متوازيتان، فسينشئ Laravel قاعدتي بيانات الاختبار `your_db_test_1` و`your_db_test_2` ويستخدمهما.

افتراضيًا، تبقى قواعد بيانات الاختبار محفوظة بين استدعاءات أمر Artisan `test` ليمكن إعادة استخدامها في استدعاءات `test` اللاحقة. ومع ذلك، يمكنك إعادة إنشائها باستخدام الخيار `--recreate-databases`:

```shell
php artisan test --parallel --recreate-databases
```

<a name="parallel-testing-hooks"></a>
#### خطافات الاختبار المتوازي

في بعض الأحيان، قد تحتاج إلى تجهيز موارد معيّنة تستخدمها اختبارات تطبيقك بحيث يمكن لعدة عمليات اختبار استخدامها بأمان.

باستخدام الواجهة الساكنة `ParallelTesting`، يمكنك تحديد شيفرة تُنفَّذ عند `setUp` و`tearDown` لعملية أو لحالة اختبار. وتستقبل الدوال المغلقة (closures) المعطاة المتغيرين `$token` و`$testCase` اللذين يحتويان على رمز العملية وحالة الاختبار الحالية على التوالي:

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
#### الوصول إلى رمز الاختبار المتوازي

إذا أردت الوصول إلى «رمز» العملية المتوازية الحالية من أي مكان آخر في شيفرة اختبارات تطبيقك، فيمكنك استخدام التابع `token`. هذا الرمز معرّف نصي فريد لعملية اختبار بعينها، ويمكن استخدامه لفصل الموارد بين عمليات الاختبار المتوازية. فعلى سبيل المثال، يُلحق Laravel هذا الرمز تلقائيًا بنهاية أسماء قواعد بيانات الاختبار التي تنشئها كل عملية اختبار متوازية:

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

يمكنك استخدام الخيار `--min` لتحديد حد أدنى لتغطية الاختبارات في تطبيقك. وسيفشل تشغيل مجموعة الاختبارات إذا لم يتحقق هذا الحد:

```shell
php artisan test --coverage --min=80.3
```

<a name="profiling-tests"></a>
### تحليل أداء الاختبارات

يتضمن مشغّل الاختبارات في Artisan أيضًا آلية مريحة لعرض أبطأ اختبارات تطبيقك. استدعِ الأمر `test` مع الخيار `--profile` لتحصل على قائمة بأبطأ عشرة اختبارات، مما يسهّل عليك معرفة الاختبارات التي يمكن تحسينها لتسريع مجموعة اختباراتك:

```shell
php artisan test --profile
```

<a name="configuration-caching"></a>
## التخزين المؤقت للإعدادات

عند تشغيل الاختبارات، يشغّل Laravel التطبيق لكل تابع اختبار على حدة. وبدون ملف إعدادات مخزَّن مؤقتًا، يجب تحميل كل ملف إعدادات في تطبيقك عند بداية كل اختبار. ولبناء الإعدادات مرة واحدة وإعادة استخدامها في جميع الاختبارات ضمن تشغيل واحد، يمكنك استخدام السمة (trait) `Illuminate\Foundation\Testing\WithCachedConfig`:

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
