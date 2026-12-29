# اختبار قاعدة البيانات

- [مقدمة](#introduction)
    - [إعادة ضبط قاعدة البيانات بعد كل اختبار](#resetting-the-database-after-each-test)
- [مصانع النماذج](#model-factories)
- [تشغيل الباذرات](#running-seeders)
- [التأكيدات المتاحة](#available-assertions)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel مجموعة متنوعة من الأدوات والتأكيدات (assertions) المفيدة لتسهيل اختبار التطبيقات التي تعتمد على قاعدة البيانات. كما أن مصانع النماذج (factories) والباذرات (seeders) في Laravel تجعل إنشاء سجلات اختبار في قاعدة البيانات أمرًا يسيرًا باستخدام نماذج Eloquent وعلاقاتها في تطبيقك. وسنناقش كل هذه الميزات القوية في التوثيق التالي.

<a name="resetting-the-database-after-each-test"></a>
### إعادة ضبط قاعدة البيانات بعد كل اختبار

قبل أن نمضي أبعد، لنناقش كيفية إعادة ضبط قاعدة البيانات بعد كل اختبار، حتى لا تؤثر بيانات اختبار سابق في الاختبارات اللاحقة. تتولى ذلك عنك السمة (trait) المضمّنة في Laravel وهي `Illuminate\Foundation\Testing\RefreshDatabase`. ما عليك سوى استخدام هذه السمة (trait) في صنف الاختبار:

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

لا تُجري السمة (trait) `Illuminate\Foundation\Testing\RefreshDatabase` تهجيرًا (migration) لقاعدة بياناتك إذا كان المخطط (schema) محدّثًا. وبدلًا من ذلك، تكتفي بتنفيذ الاختبار داخل معاملة (transaction) في قاعدة البيانات. لذلك قد تبقى في قاعدة البيانات أي سجلات أضافتها حالات اختبار لا تستخدم هذه السمة (trait).

وإذا أردت إعادة ضبط قاعدة البيانات بالكامل، فيمكنك استخدام إحدى السمتين (traits) `Illuminate\Foundation\Testing\DatabaseMigrations` أو `Illuminate\Foundation\Testing\DatabaseTruncation` بدلًا منها. غير أن كلا الخيارين أبطأ بكثير من السمة (trait) `RefreshDatabase`.

<a name="model-factories"></a>
## مصانع النماذج

قد تحتاج عند الاختبار إلى إدخال بعض السجلات في قاعدة بياناتك قبل تنفيذ الاختبار. وبدلًا من تحديد قيمة كل عمود يدويًا عند إنشاء بيانات الاختبار هذه، يتيح لك Laravel تعريف مجموعة من السمات الافتراضية لكل نموذج من نماذج [Eloquent](/docs/{{version}}/eloquent) باستخدام [مصانع النماذج](/docs/{{version}}/eloquent-factories).

لمعرفة المزيد عن إنشاء مصانع النماذج واستخدامها لإنشاء النماذج، راجع [توثيق مصانع النماذج](/docs/{{version}}/eloquent-factories) الكامل. وبعد تعريف مصنع للنموذج، يمكنك استخدامه داخل اختبارك لإنشاء النماذج:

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
## تشغيل الباذرات

إذا أردت استخدام [باذرات قاعدة البيانات](/docs/{{version}}/seeding) لملء قاعدة بياناتك أثناء اختبار ميزة (feature test)، فيمكنك استدعاء التابع `seed`. افتراضيًا ينفّذ التابع `seed` الصنف `DatabaseSeeder`، الذي ينبغي أن ينفّذ باقي الباذرات لديك. وبدلًا من ذلك، يمكنك تمرير اسم صنف باذر محدد إلى التابع `seed`:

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

أو يمكنك توجيه Laravel إلى بذر قاعدة البيانات تلقائيًا قبل كل اختبار يستخدم السمة (trait) `RefreshDatabase`. ويتحقق ذلك بإضافة سمة PHP (attribute) باسم `Seed` إلى صنف الاختبار الأساسي لديك:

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

عندما تكون السمة `Seed` موجودة، سيشغّل الاختبار الصنف `Database\Seeders\DatabaseSeeder` قبل كل اختبار يستخدم السمة (trait) `RefreshDatabase`. ومع ذلك يمكنك تحديد باذر معيّن لتنفيذه باستخدام السمة `Seeder` على صنف الاختبار:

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
## التأكيدات المتاحة

يوفّر Laravel عدة تأكيدات لقاعدة البيانات لاختبارات الميزة التي تكتبها بـ[Pest](https://pestphp.com) أو [PHPUnit](https://phpunit.de). وسنناقش كل تأكيد منها فيما يلي.

<a name="assert-database-count"></a>
#### assertDatabaseCount

التأكد من أن جدولًا في قاعدة البيانات يحتوي على العدد المعطى من السجلات:

```php
$this->assertDatabaseCount('users', 5);
```

يمكنك أيضًا تمرير مصفوفة من الجداول وعدد السجلات المتوقع لكل منها، للتأكد من أعداد السجلات في عدة جداول دفعة واحدة. ويمكن استخدام أسماء أصناف النماذج بدلًا من أسماء الجداول:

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

التأكد من أن جدولًا في قاعدة البيانات يحتوي على سجلات تطابق قيود الاستعلام المعطاة بصيغة مفتاح / قيمة:

```php
$this->assertDatabaseHas('users', [
    'email' => 'sally@example.com',
]);
```

<a name="assert-database-missing"></a>
#### assertDatabaseMissing

التأكد من أن جدولًا في قاعدة البيانات لا يحتوي على سجلات تطابق قيود الاستعلام المعطاة بصيغة مفتاح / قيمة:

```php
$this->assertDatabaseMissing('users', [
    'email' => 'sally@example.com',
]);
```

<a name="assert-deleted"></a>
#### assertSoftDeleted

يمكن استخدام التابع `assertSoftDeleted` للتأكد من أن نموذج Eloquent معيّنًا قد خضع لـ«الحذف الناعم» (soft delete):

```php
$this->assertSoftDeleted($user);
```

<a name="assert-not-deleted"></a>
#### assertNotSoftDeleted

يمكن استخدام التابع `assertNotSoftDeleted` للتأكد من أن نموذج Eloquent معيّنًا لم يخضع لـ«الحذف الناعم»:

```php
$this->assertNotSoftDeleted($user);
```

<a name="assert-model-exists"></a>
#### assertModelExists

التأكد من أن نموذجًا معيّنًا أو مجموعة (collection) من النماذج موجودة في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->create();

$this->assertModelExists($user);
```

<a name="assert-model-missing"></a>
#### assertModelMissing

التأكد من أن نموذجًا معيّنًا أو مجموعة من النماذج غير موجودة في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->create();

$user->delete();

$this->assertModelMissing($user);
```

<a name="expects-database-query-count"></a>
#### expectsDatabaseQueryCount

يمكن استدعاء التابع `expectsDatabaseQueryCount` في بداية اختبارك لتحديد العدد الإجمالي لاستعلامات قاعدة البيانات التي تتوقع تنفيذها أثناء الاختبار. وإذا لم يطابق عدد الاستعلامات المنفّذة فعليًا هذا التوقع تمامًا، فسيفشل الاختبار:

```php
$this->expectsDatabaseQueryCount(5);

// Test...
```
