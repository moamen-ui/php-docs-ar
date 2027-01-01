# الـ mocking

- [مقدمة](#introduction)
- [عمل mock للكائنات](#mocking-objects)
- [عمل mock للـ facades](#mocking-facades)
    - [الـ spies للـ facades](#facade-spies)
- [التعامل مع الوقت](#interacting-with-time)

<a name="introduction"></a>
## مقدمة

عند اختبار تطبيقات Laravel، قد ترغب في عمل mock لبعض أجزاء تطبيقك كي لا تُنفَّذ فعليًا أثناء اختبار معيّن. فمثلًا، عند اختبار الـ controller الذي يعمل dispatch لحدث (event)، قد ترغب في عمل mock للـ listeners الخاصة بالحدث كي لا تُنفَّذ أثناء الاختبار. هذا يتيح لك اختبار استجابة (response) HTTP الخاصة بالـ controller فقط دون الانشغال بتنفيذ الـ listeners، إذ يمكن اختبار الـ listeners في حالات اختبار مستقلة بها.

يوفّر Laravel دون إعداد مسبق دوال (method) مفيدة لعمل mock للأحداث والـ jobs وغيرها من الـ facades. وتوفّر هذه الـ helpers في الأساس طبقة تسهيل فوق Mockery، فلا تضطر إلى كتابة استدعاءات Mockery المعقدة يدويًا.

<a name="mocking-objects"></a>
## عمل mock للكائنات

عند عمل mock لكائن (object) سيُحقن في تطبيقك عبر [الـ service container](/docs/{{version}}/container) في Laravel، عليك ربط نسخة (instance) الـ mock بالـ container بوصفها binding من نوع `instance`. وهذا يوجّه الـ container إلى استخدام نسخة الـ mock من الكائن بدلًا من إنشاء الكائن بنفسه:

```php tab=Pest
use App\Service;
use Mockery;
use Mockery\MockInterface;

test('something can be mocked', function () {
    $this->instance(
        Service::class,
        Mockery::mock(Service::class, function (MockInterface $mock) {
            $mock->expects('process');
        })
    );
});
```

```php tab=PHPUnit
use App\Service;
use Mockery;
use Mockery\MockInterface;

public function test_something_can_be_mocked(): void
{
    $this->instance(
        Service::class,
        Mockery::mock(Service::class, function (MockInterface $mock) {
            $mock->expects('process');
        })
    );
}
```

ولتسهيل ذلك، يمكنك استخدام الدالة `mock` التي يوفّرها صنف (class) الاختبار الأساسي في Laravel. فالمثال التالي مثلًا مكافئ للمثال السابق:

```php
use App\Service;
use Mockery\MockInterface;

$mock = $this->mock(Service::class, function (MockInterface $mock) {
    $mock->expects('process');
});
```

يمكنك استخدام الدالة `partialMock` عندما تحتاج إلى عمل mock لبعض دوال الكائن فقط. أما الدوال التي لا يشملها الـ mock فستُنفَّذ بشكل طبيعي عند استدعائها:

```php
use App\Service;
use Mockery\MockInterface;

$mock = $this->partialMock(Service::class, function (MockInterface $mock) {
    $mock->expects('process');
});
```

وبالمثل، إذا أردت عمل [spy](http://docs.mockery.io/en/latest/reference/spies.html) لكائن، فإن صنف الاختبار الأساسي في Laravel يوفّر الدالة `spy` بوصفها wrapper مريحًا حول الدالة `Mockery::spy`. الـ spies تشبه الـ mocks، لكنها تسجّل كل تفاعل بين الـ spy والشيفرة قيد الاختبار، مما يتيح لك كتابة الـ assertions بعد تنفيذ الشيفرة:

```php
use App\Service;

$spy = $this->spy(Service::class);

// ...

$spy->shouldHaveReceived('process');
```

<a name="mocking-facades"></a>
## عمل mock للـ facades

على خلاف استدعاءات الدوال الثابتة (static) التقليدية، يمكن عمل mock للـ [facades](/docs/{{version}}/facades)، بما فيها [الـ facades الفورية](/docs/{{version}}/facades#real-time-facades) (real-time facades). وهذه ميزة كبيرة على الدوال الثابتة التقليدية، إذ تمنحك قابلية الاختبار نفسها التي تحصل عليها عند استخدام الـ dependency injection التقليدي. وعند الاختبار، قد ترغب كثيرًا في عمل mock لاستدعاء facade في Laravel يحدث داخل أحد الـ controllers. فلنأخذ مثلًا الـ action التالي في الـ controller:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Cache;

class UserController extends Controller
{
    /**
     * Retrieve a list of all users of the application.
     */
    public function index(): array
    {
        $value = Cache::get('key');

        return [
            // ...
        ];
    }
}
```

يمكننا عمل mock لاستدعاء الـ facade `Cache` باستخدام الدالة `expects`، التي تُرجع نسخة (instance) من الـ mock الذي توفّره [Mockery](https://github.com/padraic/mockery). ولأن Laravel هو من يستخرج الـ facades من [الـ service container](/docs/{{version}}/container) ويديرها، فإن قابليتها للاختبار أعلى بكثير من الصنف (class) الثابت المعتاد. فلنعمل mock مثلًا لاستدعائنا الدالة `get` في الـ facade `Cache`:

```php tab=Pest
<?php

use Illuminate\Support\Facades\Cache;

test('get index', function () {
    Cache::expects('get')
        ->with('key')
        ->andReturn('value');

    $response = $this->get('/users');

    // ...
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class UserControllerTest extends TestCase
{
    public function test_get_index(): void
    {
        Cache::expects('get')
            ->with('key')
            ->andReturn('value');

        $response = $this->get('/users');

        // ...
    }
}
```

> [!WARNING]
> يجب ألا تعمل mock للـ facade `Request`. بدلًا من ذلك، مرّر المدخلات التي تريدها إلى [دوال اختبار HTTP](/docs/{{version}}/http-tests) مثل `get` و`post` عند تشغيل الاختبار. وبالمثل، بدلًا من عمل mock للـ facade `Config`، استدعِ الدالة `Config::set` في اختباراتك.

<a name="facade-spies"></a>
### الـ spies للـ facades

إذا أردت عمل [spy](http://docs.mockery.io/en/latest/reference/spies.html) لـ facade، يمكنك استدعاء الدالة `spy` على الـ facade المقابل. الـ spies تشبه الـ mocks، لكنها تسجّل كل تفاعل بين الـ spy والشيفرة قيد الاختبار، مما يتيح لك كتابة الـ assertions بعد تنفيذ الشيفرة:

```php tab=Pest
<?php

use Illuminate\Support\Facades\Cache;

test('values are stored in cache', function () {
    Cache::spy();

    $response = $this->get('/');

    $response->assertStatus(200);

    Cache::shouldHaveReceived('put')->with('name', 'Taylor', 10);
});
```

```php tab=PHPUnit
use Illuminate\Support\Facades\Cache;

public function test_values_are_stored_in_cache(): void
{
    Cache::spy();

    $response = $this->get('/');

    $response->assertStatus(200);

    Cache::shouldHaveReceived('put')->with('name', 'Taylor', 10);
}
```

<a name="interacting-with-time"></a>
## التعامل مع الوقت

عند الاختبار، قد تحتاج أحيانًا إلى تعديل الوقت الذي تُرجعه الـ helpers مثل `now` أو `Illuminate\Support\Carbon::now()`. لحسن الحظ، يتضمن صنف (class) اختبار الميزات الأساسي في Laravel helpers تتيح لك التحكم في الوقت الحالي:

```php tab=Pest
test('time can be manipulated', function () {
    // Travel into the future...
    $this->travel(5)->milliseconds();
    $this->travel(5)->seconds();
    $this->travel(5)->minutes();
    $this->travel(5)->hours();
    $this->travel(5)->days();
    $this->travel(5)->weeks();
    $this->travel(5)->years();

    // Travel into the past...
    $this->travel(-5)->hours();

    // Travel to an explicit time...
    $this->travelTo(now()->minus(hours: 6));

    // Return back to the present time...
    $this->travelBack();
});
```

```php tab=PHPUnit
public function test_time_can_be_manipulated(): void
{
    // Travel into the future...
    $this->travel(5)->milliseconds();
    $this->travel(5)->seconds();
    $this->travel(5)->minutes();
    $this->travel(5)->hours();
    $this->travel(5)->days();
    $this->travel(5)->weeks();
    $this->travel(5)->years();

    // Travel into the past...
    $this->travel(-5)->hours();

    // Travel to an explicit time...
    $this->travelTo(now()->minus(hours: 6));

    // Return back to the present time...
    $this->travelBack();
}
```

يمكنك أيضًا تمرير closure إلى دوال (method) السفر عبر الزمن المختلفة. سيُستدعى الـ closure والوقت مجمَّد عند اللحظة المحددة. وبعد انتهاء تنفيذه يعود الوقت إلى مجراه الطبيعي:

```php
$this->travel(5)->days(function () {
    // Test something five days into the future...
});

$this->travelTo(now()->minus(days: 10), function () {
    // Test something during a given moment...
});
```

يمكن استخدام الدالة `freezeTime` لتجميد الوقت الحالي. وبالمثل، تجمّد الدالة `freezeSecond` الوقت الحالي لكن عند بداية الثانية الحالية:

```php
use Illuminate\Support\Carbon;

// Freeze time and resume normal time after executing closure...
$this->freezeTime(function (Carbon $time) {
    // ...
});

// Freeze time at the current second and resume normal time after executing closure...
$this->freezeSecond(function (Carbon $time) {
    // ...
});
```

وكما تتوقع، فإن جميع الدوال المذكورة أعلاه مفيدة أساسًا لاختبار سلوك التطبيق المرتبط بالوقت، مثل قفل المنشورات الخاملة في منتدى نقاش:

```php tab=Pest
use App\Models\Thread;

test('forum threads lock after one week of inactivity', function () {
    $thread = Thread::factory()->create();

    $this->travel(1)->week();

    expect($thread->isLockedByInactivity())->toBeTrue();
});
```

```php tab=PHPUnit
use App\Models\Thread;

public function test_forum_threads_lock_after_one_week_of_inactivity()
{
    $thread = Thread::factory()->create();

    $this->travel(1)->week();

    $this->assertTrue($thread->isLockedByInactivity());
}
```
