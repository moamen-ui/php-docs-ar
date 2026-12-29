# المحاكاة (Mocking)

- [مقدمة](#introduction)
- [محاكاة الكائنات](#mocking-objects)
- [محاكاة الواجهات الساكنة](#mocking-facades)
    - [جواسيس الواجهات الساكنة](#facade-spies)
- [التعامل مع الوقت](#interacting-with-time)

<a name="introduction"></a>
## مقدمة

عند اختبار تطبيقات Laravel، قد ترغب في «محاكاة» (mock) بعض أجزاء تطبيقك كي لا تُنفَّذ فعليًا أثناء اختبار معيّن. فمثلًا، عند اختبار متحكّم (controller) يطلق حدثًا، قد ترغب في محاكاة مستمعي الحدث كي لا يُنفَّذوا أثناء الاختبار. هذا يتيح لك اختبار استجابة HTTP الخاصة بالمتحكّم فقط دون الانشغال بتنفيذ المستمعين، إذ يمكن اختبار المستمعين في حالات اختبار مستقلة بهم.

يوفّر Laravel دون إعداد مسبق توابع مفيدة لمحاكاة الأحداث والمهام (jobs) وغيرها من الواجهات الساكنة (facades). وتوفّر هذه الدوال المساعدة في الأساس طبقة تسهيل فوق Mockery، فلا تضطر إلى كتابة استدعاءات Mockery المعقدة يدويًا.

<a name="mocking-objects"></a>
## محاكاة الكائنات

عند محاكاة كائن سيُحقن في تطبيقك عبر [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel، عليك ربط النسخة المحاكاة بالحاوية بوصفها ربطًا من نوع `instance`. وهذا يوجّه الحاوية إلى استخدام النسخة المحاكاة من الكائن بدلًا من إنشاء الكائن بنفسها:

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

ولتسهيل ذلك، يمكنك استخدام التابع `mock` الذي يوفّره صنف الاختبار الأساسي في Laravel. فالمثال التالي مثلًا مكافئ للمثال السابق:

```php
use App\Service;
use Mockery\MockInterface;

$mock = $this->mock(Service::class, function (MockInterface $mock) {
    $mock->expects('process');
});
```

يمكنك استخدام التابع `partialMock` عندما تحتاج إلى محاكاة بعض توابع الكائن فقط. أما التوابع التي لم تُحاكَ فستُنفَّذ بشكل طبيعي عند استدعائها:

```php
use App\Service;
use Mockery\MockInterface;

$mock = $this->partialMock(Service::class, function (MockInterface $mock) {
    $mock->expects('process');
});
```

وبالمثل، إذا أردت [مراقبة](http://docs.mockery.io/en/latest/reference/spies.html) كائن بجاسوس (spy)، فإن صنف الاختبار الأساسي في Laravel يوفّر التابع `spy` غلافًا مريحًا حول التابع `Mockery::spy`. الجواسيس تشبه المحاكيات (mocks)، لكنها تسجّل كل تفاعل بين الجاسوس والشيفرة قيد الاختبار، مما يتيح لك كتابة التأكيدات (assertions) بعد تنفيذ الشيفرة:

```php
use App\Service;

$spy = $this->spy(Service::class);

// ...

$spy->shouldHaveReceived('process');
```

<a name="mocking-facades"></a>
## محاكاة الواجهات الساكنة

على خلاف استدعاءات التوابع الساكنة التقليدية، يمكن محاكاة [الواجهات الساكنة](/docs/{{version}}/facades) (facades)، بما فيها [الواجهات الساكنة الفورية](/docs/{{version}}/facades#real-time-facades). وهذه ميزة كبيرة على التوابع الساكنة التقليدية، إذ تمنحك قابلية الاختبار نفسها التي تحصل عليها عند استخدام حقن التبعيات (dependency injection) التقليدي. وعند الاختبار، قد ترغب كثيرًا في محاكاة استدعاء لواجهة ساكنة في Laravel يحدث داخل أحد المتحكّمات. فلنأخذ مثلًا الإجراء التالي في متحكّم:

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

يمكننا محاكاة استدعاء الواجهة الساكنة `Cache` باستخدام التابع `expects`، الذي يُرجع نسخة من محاكي [Mockery](https://github.com/padraic/mockery). ولأن Laravel هو من يستخرج الواجهات الساكنة ويديرها عبر [حاوية الخدمات](/docs/{{version}}/container)، فإن قابليتها للاختبار أعلى بكثير من الصنف الساكن المعتاد. فلنحاكِ مثلًا استدعاءنا للتابع `get` في الواجهة الساكنة `Cache`:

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
> يجب ألا تحاكي الواجهة الساكنة `Request`. بدلًا من ذلك، مرّر المدخلات التي تريدها إلى [توابع اختبار HTTP](/docs/{{version}}/http-tests) مثل `get` و`post` عند تشغيل الاختبار. وبالمثل، بدلًا من محاكاة الواجهة الساكنة `Config`، استدعِ التابع `Config::set` في اختباراتك.

<a name="facade-spies"></a>
### جواسيس الواجهات الساكنة

إذا أردت [مراقبة](http://docs.mockery.io/en/latest/reference/spies.html) واجهة ساكنة بجاسوس، يمكنك استدعاء التابع `spy` على الواجهة الساكنة المعنية. الجواسيس تشبه المحاكيات، لكنها تسجّل كل تفاعل بين الجاسوس والشيفرة قيد الاختبار، مما يتيح لك كتابة التأكيدات بعد تنفيذ الشيفرة:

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

عند الاختبار، قد تحتاج أحيانًا إلى تعديل الوقت الذي تُرجعه دوال مساعدة مثل `now` أو `Illuminate\Support\Carbon::now()`. لحسن الحظ، يتضمن صنف اختبار الميزات الأساسي في Laravel دوال مساعدة تتيح لك التحكم في الوقت الحالي:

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

يمكنك أيضًا تمرير دالة مغلقة (closure) إلى توابع السفر عبر الزمن المختلفة. ستُستدعى الدالة المغلقة والوقت مجمَّد عند اللحظة المحددة. وبعد انتهاء تنفيذها يعود الوقت إلى مجراه الطبيعي:

```php
$this->travel(5)->days(function () {
    // Test something five days into the future...
});

$this->travelTo(now()->minus(days: 10), function () {
    // Test something during a given moment...
});
```

يمكن استخدام التابع `freezeTime` لتجميد الوقت الحالي. وبالمثل، يجمّد التابع `freezeSecond` الوقت الحالي لكن عند بداية الثانية الحالية:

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

وكما تتوقع، فإن جميع التوابع المذكورة أعلاه مفيدة أساسًا لاختبار سلوك التطبيق المرتبط بالوقت، مثل قفل المنشورات الخاملة في منتدى نقاش:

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
