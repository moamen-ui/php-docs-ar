# اختبار قاعدة البيانات

- [مقدمة](#introduction)
    - [إعادة ضبط قاعدة البيانات بعد كل اختبار](#resetting-the-database-after-each-test)
- [الـ model factories](#model-factories)
- [تشغيل الـ seeders](#running-seeders)
- [الـ assertions المتاحة](#available-assertions)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel مجموعة متنوعة من الأدوات والـ assertions المفيدة لتسهيل اختبار التطبيقات التي تعتمد على قاعدة البيانات. كما أن الـ model factories والـ seeders في Laravel تجعل إنشاء سجلات اختبار في قاعدة البيانات أمرًا يسيرًا باستخدام الـ Eloquent models وعلاقاتها (relationship) في تطبيقك. وسنناقش كل هذه الميزات القوية في التوثيق التالي.

<a name="resetting-the-database-after-each-test"></a>
### إعادة ضبط قاعدة البيانات بعد كل اختبار

قبل أن نمضي أبعد، لنناقش كيفية إعادة ضبط قاعدة البيانات بعد كل اختبار، حتى لا تؤثر بيانات اختبار سابق في الاختبارات اللاحقة. يتولى ذلك عنك الـ trait المضمّن في Laravel وهو `Illuminate\Foundation\Testing\RefreshDatabase`. ما عليك سوى استخدام هذا الـ trait في صنف (class) الاختبار:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

pest()->use(RefreshDatabase::class);

test('basic example', function () {
    $response = $this->get('/');

    // ...
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic functional test example.
     */
    public function test_basic_example(): void
    {
        $response = $this->get('/');

        // ...
    }
}
```

لا يشغّل الـ trait `Illuminate\Foundation\Testing\RefreshDatabase` الـ migrations على قاعدة بياناتك إذا كان الـ schema محدّثًا. وبدلًا من ذلك، يكتفي بتنفيذ الاختبار داخل transaction في قاعدة البيانات. لذلك قد تبقى في قاعدة البيانات أي سجلات أضافتها حالات اختبار لا تستخدم هذا الـ trait.

وإذا أردت إعادة ضبط قاعدة البيانات بالكامل، فيمكنك استخدام الـ trait `Illuminate\Foundation\Testing\DatabaseMigrations` أو الـ trait `Illuminate\Foundation\Testing\DatabaseTruncation` بدلًا منه. غير أن كلا الخيارين أبطأ بكثير من الـ trait `RefreshDatabase`.

<a name="model-factories"></a>
## الـ model factories

قد تحتاج عند الاختبار إلى إدخال بعض السجلات في قاعدة بياناتك قبل تنفيذ الاختبار. وبدلًا من تحديد قيمة كل عمود يدويًا عند إنشاء بيانات الاختبار هذه، يتيح لك Laravel تعريف مجموعة من السمات (attribute) الافتراضية لكل [Eloquent model](/docs/{{version}}/eloquent) لديك باستخدام [الـ model factories](/docs/{{version}}/eloquent-factories).

لمعرفة المزيد عن إنشاء الـ model factories واستخدامها لإنشاء الـ models، راجع [توثيق الـ model factories](/docs/{{version}}/eloquent-factories) الكامل. وبعد تعريف model factory، يمكنك استخدام الـ factory داخل اختبارك لإنشاء الـ models:

```php tab=Pest
use App\Models\User;

test('models can be instantiated', function () {
    $user = User::factory()->create();

    // ...
});
```

```php tab=PHPUnit
use App\Models\User;

public function test_models_can_be_instantiated(): void
{
    $user = User::factory()->create();

    // ...
}
```

<a name="running-seeders"></a>
## تشغيل الـ seeders

إذا أردت استخدام [الـ database seeders](/docs/{{version}}/seeding) لملء قاعدة بياناتك أثناء اختبار ميزة (feature test)، فيمكنك استدعاء الدالة `seed`. افتراضيًا تنفّذ الدالة `seed` الصنف `DatabaseSeeder`، الذي ينبغي أن ينفّذ باقي الـ seeders لديك. وبدلًا من ذلك، يمكنك تمرير اسم صنف (class) الـ seeder المحدد إلى الدالة `seed`:

```php tab=Pest
<?php

use Database\Seeders\OrderStatusSeeder;
use Database\Seeders\TransactionStatusSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

pest()->use(RefreshDatabase::class);

test('orders can be created', function () {
    // Run the DatabaseSeeder...
    $this->seed();

    // Run a specific seeder...
    $this->seed(OrderStatusSeeder::class);

    // ...

    // Run an array of specific seeders...
    $this->seed([
        OrderStatusSeeder::class,
        TransactionStatusSeeder::class,
        // ...
    ]);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Database\Seeders\OrderStatusSeeder;
use Database\Seeders\TransactionStatusSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test creating a new order.
     */
    public function test_orders_can_be_created(): void
    {
        // Run the DatabaseSeeder...
        $this->seed();

        // Run a specific seeder...
        $this->seed(OrderStatusSeeder::class);

        // ...

        // Run an array of specific seeders...
        $this->seed([
            OrderStatusSeeder::class,
            TransactionStatusSeeder::class,
            // ...
        ]);
    }
}
```

أو يمكنك توجيه Laravel إلى عمل seed لقاعدة البيانات تلقائيًا قبل كل اختبار يستخدم الـ trait `RefreshDatabase`. ويتحقق ذلك بإضافة سمة PHP (attribute) باسم `Seed` إلى صنف الاختبار الأساسي لديك:

```php
<?php

namespace Tests;

use Illuminate\Foundation\Testing\Attributes\Seed;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

#[Seed]
abstract class TestCase extends BaseTestCase
{
}
```

عندما تكون السمة `Seed` موجودة، سيشغّل الاختبار الصنف `Database\Seeders\DatabaseSeeder` قبل كل اختبار يستخدم الـ trait `RefreshDatabase`. ومع ذلك يمكنك تحديد seeder معيّن لتنفيذه باستخدام السمة `Seeder` على صنف الاختبار:

```php
<?php

namespace Tests\Feature;

use Database\Seeders\OrderStatusSeeder;
use Illuminate\Foundation\Testing\Attributes\Seeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

#[Seeder(OrderStatusSeeder::class)]
class OrderTest extends TestCase
{
    use RefreshDatabase;

    // ...
}
```

<a name="available-assertions"></a>
## الـ assertions المتاحة

يوفّر Laravel عدة assertions لقاعدة البيانات لاختبارات الميزة (feature test) التي تكتبها بـ[Pest](https://pestphp.com) أو [PHPUnit](https://phpunit.de). وسنناقش كل assertion منها فيما يلي.

<a name="assert-database-count"></a>
#### assertDatabaseCount

التأكد من أن جدولًا في قاعدة البيانات يحتوي على العدد المعطى من السجلات:

```php
$this->assertDatabaseCount('users', 5);
```

يمكنك أيضًا تمرير مصفوفة (array) من الجداول وعدد السجلات المتوقع لكل منها، للتأكد من أعداد السجلات في عدة جداول دفعة واحدة. ويمكن استخدام أسماء أصناف (class) الـ models بدلًا من أسماء الجداول:

```php
$this->assertDatabaseCount([
    'users' => 5,
    Post::class => 10,
]);
```

<a name="assert-database-empty"></a>
#### assertDatabaseEmpty

التأكد من أن جدولًا في قاعدة البيانات لا يحتوي على أي سجلات:

```php
$this->assertDatabaseEmpty('users');
```

<a name="assert-database-has"></a>
#### assertDatabaseHas

التأكد من أن جدولًا في قاعدة البيانات يحتوي على سجلات تطابق قيود (constraint) الـ query المعطاة بصيغة مفتاح / قيمة:

```php
$this->assertDatabaseHas('users', [
    'email' => 'sally@example.com',
]);
```

<a name="assert-database-missing"></a>
#### assertDatabaseMissing

التأكد من أن جدولًا في قاعدة البيانات لا يحتوي على سجلات تطابق قيود (constraint) الـ query المعطاة بصيغة مفتاح / قيمة:

```php
$this->assertDatabaseMissing('users', [
    'email' => 'sally@example.com',
]);
```

<a name="assert-deleted"></a>
#### assertSoftDeleted

يمكن استخدام الدالة `assertSoftDeleted` للتأكد من أن الـ Eloquent model المعطى قد خضع لـ soft delete:

```php
$this->assertSoftDeleted($user);
```

<a name="assert-not-deleted"></a>
#### assertNotSoftDeleted

يمكن استخدام الدالة `assertNotSoftDeleted` للتأكد من أن الـ Eloquent model المعطى لم يخضع لـ soft delete:

```php
$this->assertNotSoftDeleted($user);
```

<a name="assert-model-exists"></a>
#### assertModelExists

التأكد من أن model معيّنًا أو collection من الـ models موجود في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->create();

$this->assertModelExists($user);
```

<a name="assert-model-missing"></a>
#### assertModelMissing

التأكد من أن model معيّنًا أو collection من الـ models غير موجود في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->create();

$user->delete();

$this->assertModelMissing($user);
```

<a name="expects-database-query-count"></a>
#### expectsDatabaseQueryCount

يمكن استدعاء الدالة `expectsDatabaseQueryCount` في بداية اختبارك لتحديد العدد الإجمالي للـ queries التي تتوقع تنفيذها في قاعدة البيانات أثناء الاختبار. وإذا لم يطابق عدد الـ queries المنفّذة فعليًا هذا التوقع تمامًا، فسيفشل الاختبار:

```php
$this->expectsDatabaseQueryCount(5);

// Test...
```
