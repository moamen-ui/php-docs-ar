# اختبارات HTTP

- [مقدمة](#introduction)
- [إرسال الطلبات](#making-requests)
    - [تخصيص الـ headers الخاصة بالطلب](#customizing-request-headers)
    - [الـ cookies](#cookies)
    - [الـ session / المصادقة](#session-and-authentication)
    - [تصحيح أخطاء الاستجابات](#debugging-responses)
    - [معالجة الاستثناءات](#exception-handling)
- [اختبار JSON APIs](#testing-json-apis)
    - [اختبار JSON بأسلوب سلس](#fluent-json-testing)
- [اختبار رفع الملفات](#testing-file-uploads)
- [اختبار الـ views](#testing-views)
    - [عمل render لـ Blade والـ components](#rendering-blade-and-components)
- [حفظ الـ routes في الـ cache](#caching-routes)
- [الـ assertions المتاحة](#available-assertions)
    - [الـ assertions الخاصة بالاستجابة](#response-assertions)
    - [الـ assertions الخاصة بالمصادقة](#authentication-assertions)
    - [الـ assertions الخاصة بالتحقق](#validation-assertions)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel API سلسًا (fluent) جدًا لإرسال طلبات (request) HTTP إلى تطبيقك وفحص الاستجابات (response). فمثلًا، ألقِ نظرة على اختبار الميزة (feature test) المعرّف أدناه:

```php tab=Pest
<?php

test('the application returns a successful response', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }
}
```

ترسل الدالة `get` طلب `GET` إلى التطبيق، بينما تتأكد الدالة `assertStatus` من أن الاستجابة المُرجَعة ينبغي أن تحمل رمز حالة HTTP المعطى. وإضافة إلى هذا الـ assertion البسيط، يحتوي Laravel أيضًا على مجموعة متنوعة من الـ assertions لفحص الـ headers الخاصة بالاستجابة ومحتواها وبنية JSON وغير ذلك.

<a name="making-requests"></a>
## إرسال الطلبات

لإرسال طلب (request) إلى تطبيقك، يمكنك استدعاء إحدى الدوال `get` أو `post` أو `put` أو `patch` أو `delete` داخل اختبارك. لا ترسل هذه الدوال في الحقيقة طلب HTTP «حقيقيًا» إلى تطبيقك، بل يُحاكى طلب الشبكة بأكمله داخليًا.

وبدلًا من إرجاع نسخة (instance) من `Illuminate\Http\Response`، تُرجع دوال طلبات الاختبار نسخة من `Illuminate\Testing\TestResponse`، التي توفّر [مجموعة متنوعة من الـ assertions المفيدة](#available-assertions) تتيح لك فحص استجابات (response) تطبيقك:

```php tab=Pest
<?php

test('basic request', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_a_basic_request(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }
}
```

وعمومًا، ينبغي أن يرسل كل اختبار من اختباراتك طلبًا واحدًا فقط إلى تطبيقك. فقد يحدث سلوك غير متوقع إذا نُفّذت عدة طلبات داخل دالة اختبار واحدة.

> [!NOTE]
> لتسهيل العمل، يُعطَّل الـ middleware الخاص بـ CSRF تلقائيًا عند تشغيل الاختبارات.

<a name="customizing-request-headers"></a>
### تخصيص الـ headers الخاصة بالطلب

يمكنك استخدام الدالة `withHeaders` لتخصيص الـ headers الخاصة بالطلب (request) قبل إرساله إلى التطبيق. تتيح لك هذه الدالة إضافة أي headers مخصصة تريدها إلى الطلب:

```php tab=Pest
<?php

test('interacting with headers', function () {
    $response = $this->withHeaders([
        'X-Header' => 'Value',
    ])->post('/user', ['name' => 'Sally']);

    $response->assertStatus(201);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic functional test example.
     */
    public function test_interacting_with_headers(): void
    {
        $response = $this->withHeaders([
            'X-Header' => 'Value',
        ])->post('/user', ['name' => 'Sally']);

        $response->assertStatus(201);
    }
}
```

<a name="cookies"></a>
### الـ cookies

يمكنك استخدام الدالة `withCookie` أو الدالة `withCookies` لتعيين قيم الـ cookies قبل إرسال الطلب (request). تقبل الدالة `withCookie` اسم الـ cookie وقيمته وسيطين (argument)، بينما تقبل الدالة `withCookies` مصفوفة (array) من أزواج الاسم / القيمة:

```php tab=Pest
<?php

test('interacting with cookies', function () {
    $response = $this->withCookie('color', 'blue')->get('/');

    $response = $this->withCookies([
        'color' => 'blue',
        'name' => 'Taylor',
    ])->get('/');

    //
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_interacting_with_cookies(): void
    {
        $response = $this->withCookie('color', 'blue')->get('/');

        $response = $this->withCookies([
            'color' => 'blue',
            'name' => 'Taylor',
        ])->get('/');

        //
    }
}
```

<a name="session-and-authentication"></a>
### الـ session / المصادقة

يوفّر Laravel عدة helpers للتعامل مع الـ session أثناء اختبارات HTTP. أولًا، يمكنك ضبط بيانات الـ session على مصفوفة (array) معطاة باستخدام الدالة `withSession`. وهذا مفيد لملء الـ session بالبيانات قبل إرسال طلب (request) إلى تطبيقك:

```php tab=Pest
<?php

test('interacting with the session', function () {
    $response = $this->withSession(['banned' => false])->get('/');

    //
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_interacting_with_the_session(): void
    {
        $response = $this->withSession(['banned' => false])->get('/');

        //
    }
}
```

يُستخدم الـ session في Laravel عادةً للحفاظ على حالة (state) المستخدم المصادَق عليه حاليًا. لذلك يوفّر الـ helper `actingAs` طريقة بسيطة لمصادقة (authentication) مستخدم معيّن بوصفه المستخدم الحالي. فمثلًا، يمكننا استخدام [الـ model factory](/docs/{{version}}/eloquent-factories) لتوليد مستخدم ومصادقته:

```php tab=Pest
<?php

use App\Models\User;

test('an action that requires authentication', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->withSession(['banned' => false])
        ->get('/');

    //
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_an_action_that_requires_authentication(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->withSession(['banned' => false])
            ->get('/');

        //
    }
}
```

ويمكنك أيضًا تحديد الـ guard الذي ينبغي استخدامه لمصادقة المستخدم المعطى بتمرير اسم الـ guard وسيطًا (argument) ثانيًا إلى الدالة `actingAs`. وسيصبح الـ guard الممرَّر إلى الدالة `actingAs` أيضًا هو الـ guard الافتراضي طوال مدة الاختبار:

```php
$this->actingAs($user, 'web');
```

وإذا أردت التأكد من أن الطلب غير مصادَق عليه، فيمكنك استخدام الدالة `actingAsGuest`:

```php
$this->actingAsGuest();
```

<a name="debugging-responses"></a>
### تصحيح أخطاء الاستجابات

بعد إرسال طلب (request) اختبار إلى تطبيقك، يمكن استخدام الدوال `dump` و`dumpHeaders` و`dumpSession` لفحص محتويات الاستجابة (response) وتصحيح أخطائها:

```php tab=Pest
<?php

test('basic test', function () {
    $response = $this->get('/');

    $response->dump();
    $response->dumpHeaders();
    $response->dumpSession();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_basic_test(): void
    {
        $response = $this->get('/');

        $response->dump();
        $response->dumpHeaders();
        $response->dumpSession();
    }
}
```

وبدلًا من ذلك، يمكنك استخدام الدوال `dd` و`ddHeaders` و`ddBody` و`ddJson` و`ddSession` لعرض معلومات عن الاستجابة ثم إيقاف التنفيذ:

```php tab=Pest
<?php

test('basic test', function () {
    $response = $this->get('/');

    $response->dd();
    $response->ddHeaders();
    $response->ddBody();
    $response->ddJson();
    $response->ddSession();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_basic_test(): void
    {
        $response = $this->get('/');

        $response->dd();
        $response->ddHeaders();
        $response->ddBody();
        $response->ddJson();
        $response->ddSession();
    }
}
```

<a name="exception-handling"></a>
### معالجة الاستثناءات

قد تحتاج أحيانًا إلى اختبار أن تطبيقك يرمي استثناءً (exception) معيّنًا. ولتحقيق ذلك، يمكنك عمل fake لمعالج الاستثناءات عبر الـ facade `Exceptions`. وبعد عمل fake لمعالج الاستثناءات، يمكنك استخدام الدالتين `assertReported` و`assertNotReported` لإجراء assertions على الاستثناءات التي رُميت أثناء الطلب (request):

```php tab=Pest
<?php

use App\Exceptions\InvalidOrderException;
use Illuminate\Support\Facades\Exceptions;

test('exception is thrown', function () {
    Exceptions::fake();

    $response = $this->get('/order/1');

    // Assert an exception was thrown...
    Exceptions::assertReported(InvalidOrderException::class);

    // Assert against the exception...
    Exceptions::assertReported(function (InvalidOrderException $e) {
        return $e->getMessage() === 'The order was invalid.';
    });
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Exceptions\InvalidOrderException;
use Illuminate\Support\Facades\Exceptions;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_exception_is_thrown(): void
    {
        Exceptions::fake();

        $response = $this->get('/');

        // Assert an exception was thrown...
        Exceptions::assertReported(InvalidOrderException::class);

        // Assert against the exception...
        Exceptions::assertReported(function (InvalidOrderException $e) {
            return $e->getMessage() === 'The order was invalid.';
        });
    }
}
```

يمكن استخدام الدالتين `assertNotReported` و`assertNothingReported` للتأكد من أن استثناءً معيّنًا لم يُرمَ أثناء الطلب، أو من أنه لم يُرمَ أي استثناء:

```php
Exceptions::assertNotReported(InvalidOrderException::class);

Exceptions::assertNothingReported();
```

ويمكنك تعطيل معالجة الاستثناءات كليًا لطلب معيّن باستدعاء الدالة `withoutExceptionHandling` قبل إرسال طلبك:

```php
$response = $this->withoutExceptionHandling()->get('/');
```

وإضافة إلى ذلك، إذا أردت التأكد من أن تطبيقك لا يستخدم ميزات أصبحت مهملة (deprecated) في لغة PHP أو في المكتبات التي يستخدمها تطبيقك، فيمكنك استدعاء الدالة `withoutDeprecationHandling` قبل إرسال طلبك. وعند تعطيل معالجة الميزات المهملة، تُحوَّل تحذيرات الإهمال إلى استثناءات، فيفشل اختبارك:

```php
$response = $this->withoutDeprecationHandling()->get('/');
```

يمكن استخدام الدالة `assertThrows` للتأكد من أن الشيفرة داخل closure معطى ترمي استثناءً من النوع (type) المحدد:

```php
$this->assertThrows(
    fn () => (new ProcessOrder)->execute(),
    OrderInvalid::class
);
```

وإذا أردت فحص الاستثناء المرمي وإجراء assertions عليه، فيمكنك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `assertThrows`:

```php
$this->assertThrows(
    fn () => (new ProcessOrder)->execute(),
    fn (OrderInvalid $e) => $e->orderId() === 123
);
```

يمكن استخدام الدالة `assertDoesntThrow` للتأكد من أن الشيفرة داخل closure معطى لا ترمي أي استثناء:

```php
$this->assertDoesntThrow(fn () => (new ProcessOrder)->execute());
```

<a name="testing-json-apis"></a>
## اختبار JSON APIs

يوفّر Laravel أيضًا عدة helpers لاختبار الـ JSON APIs واستجاباتها (response). فمثلًا، يمكن استخدام الدوال `json` و`getJson` و`postJson` و`putJson` و`patchJson` و`deleteJson` و`optionsJson` لإرسال طلبات (request) JSON بطرق HTTP (HTTP method) مختلفة. كما يمكنك بسهولة تمرير البيانات والـ headers إلى هذه الدوال. ولنبدأ بكتابة اختبار يرسل طلب `POST` إلى `/api/user` ويتأكد من أن بيانات JSON المتوقعة قد أُرجعت:

```php tab=Pest
<?php

test('making an api request', function () {
    $response = $this->postJson('/api/user', ['name' => 'Sally']);

    $response
        ->assertStatus(201)
        ->assertJson([
            'created' => true,
        ]);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic functional test example.
     */
    public function test_making_an_api_request(): void
    {
        $response = $this->postJson('/api/user', ['name' => 'Sally']);

        $response
            ->assertStatus(201)
            ->assertJson([
                'created' => true,
            ]);
    }
}
```

وإضافة إلى ذلك، يمكن الوصول إلى بيانات استجابة JSON كأنها متغيرات (variable) مصفوفة (array) على الاستجابة، مما يسهّل عليك فحص القيم الفردية المُرجَعة داخل استجابة JSON:

```php tab=Pest
expect($response['created'])->toBeTrue();
```

```php tab=PHPUnit
$this->assertTrue($response['created']);
```

> [!NOTE]
> تحوّل الدالة `assertJson` الاستجابة إلى مصفوفة ليتحقق من وجود المصفوفة المعطاة داخل استجابة JSON التي أرجعها التطبيق. وبذلك، إذا كانت هناك خصائص (property) أخرى في استجابة JSON، فسيظل هذا الاختبار ينجح ما دام المقطع المعطى موجودًا.

<a name="verifying-exact-match"></a>
#### التأكد من تطابق JSON تطابقًا تامًا

كما ذُكر سابقًا، يمكن استخدام الدالة `assertJson` للتأكد من وجود مقطع من JSON داخل استجابة (response) JSON. وإذا أردت التحقق من أن مصفوفة (array) معطاة **تطابق تمامًا** JSON الذي أرجعه تطبيقك، فينبغي أن تستخدم الدالة `assertExactJson`:

```php tab=Pest
<?php

test('asserting an exact json match', function () {
    $response = $this->postJson('/user', ['name' => 'Sally']);

    $response
        ->assertStatus(201)
        ->assertExactJson([
            'created' => true,
        ]);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic functional test example.
     */
    public function test_asserting_an_exact_json_match(): void
    {
        $response = $this->postJson('/user', ['name' => 'Sally']);

        $response
            ->assertStatus(201)
            ->assertExactJson([
                'created' => true,
            ]);
    }
}
```

<a name="verifying-json-paths"></a>
#### التأكد من مسارات JSON

إذا أردت التحقق من أن استجابة (response) JSON تحتوي على البيانات المعطاة عند مسار محدد، فينبغي أن تستخدم الدالة `assertJsonPath`:

```php tab=Pest
<?php

test('asserting a json path value', function () {
    $response = $this->postJson('/user', ['name' => 'Sally']);

    $response
        ->assertStatus(201)
        ->assertJsonPath('team.owner.name', 'Darian');
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic functional test example.
     */
    public function test_asserting_a_json_paths_value(): void
    {
        $response = $this->postJson('/user', ['name' => 'Sally']);

        $response
            ->assertStatus(201)
            ->assertJsonPath('team.owner.name', 'Darian');
    }
}
```

تقبل الدالة `assertJsonPath` أيضًا closure، يمكن استخدامه ليحدّد ديناميكيًا ما إذا كان ينبغي أن ينجح الـ assertion:

```php
$response->assertJsonPath('team.owner.name', fn (string $name) => strlen($name) >= 3);
```

وإذا احتجت إلى التأكد من عدة مسارات JSON دفعة واحدة، فيمكنك استخدام الدالة `assertJsonPaths`. ويمكن أن تكون القيمة المتوقعة لكل مسار closure أيضًا:

```php
$response->assertJsonPaths([
    'team.owner.name' => 'Darian',
    'team.owner.email' => fn (string $email) => str($email)->is('*@laravel.com'),
    'team.members.0.name' => 'Sally',
]);
```

ويمكنك استخدام الدالة `assertJsonMissingPaths` للتأكد من غياب عدة مسارات JSON من الاستجابة:

```php
$response->assertJsonMissingPaths([
    'team.owner.password',
    'team.members.0.api_token',
]);
```

<a name="fluent-json-testing"></a>
### اختبار JSON بأسلوب سلس

يقدّم Laravel أيضًا طريقة أنيقة لاختبار استجابات (response) JSON في تطبيقك بأسلوب سلس (fluent). للبدء، مرّر closure إلى الدالة `assertJson`. سيُستدعى هذا الـ closure وتُمرَّر إليه نسخة (instance) من `Illuminate\Testing\Fluent\AssertableJson` يمكن استخدامها لإجراء assertions على JSON الذي أرجعه تطبيقك. يمكن استخدام الدالة `where` لإجراء assertions على سمة (attribute) معيّنة في JSON، بينما يمكن استخدام الدالة `missing` للتأكد من غياب سمة معيّنة من JSON:

```php tab=Pest
use Illuminate\Testing\Fluent\AssertableJson;

test('fluent json', function () {
    $response = $this->getJson('/users/1');

    $response
        ->assertJson(fn (AssertableJson $json) =>
            $json->where('id', 1)
                ->where('name', 'Victoria Faith')
                ->where('email', fn (string $email) => str($email)->is('victoria@gmail.com'))
                ->whereNot('status', 'pending')
                ->missing('password')
                ->etc()
        );
});
```

```php tab=PHPUnit
use Illuminate\Testing\Fluent\AssertableJson;

/**
 * A basic functional test example.
 */
public function test_fluent_json(): void
{
    $response = $this->getJson('/users/1');

    $response
        ->assertJson(fn (AssertableJson $json) =>
            $json->where('id', 1)
                ->where('name', 'Victoria Faith')
                ->where('email', fn (string $email) => str($email)->is('victoria@gmail.com'))
                ->whereNot('status', 'pending')
                ->missing('password')
                ->etc()
        );
}
```

#### فهم الدالة `etc`

في المثال أعلاه، ربما لاحظت أننا استدعينا الدالة `etc` في نهاية سلسلة الـ assertions. تُعلم هذه الدالة Laravel بأنه قد توجد سمات (attribute) أخرى في كائن (object) JSON. وإذا لم تُستخدم الدالة `etc`، فسيفشل الاختبار إذا وُجدت في كائن JSON سمات أخرى لم تُجرِ عليها assertions.

والغاية من هذا السلوك حمايتك من كشف معلومات حساسة في استجابات (response) JSON دون قصد، بإجبارك إما على إجراء assertion صريح على السمة، وإما على السماح صراحةً بسمات إضافية عبر الدالة `etc`.

ومع ذلك، ينبغي أن تعلم أن عدم تضمين الدالة `etc` في سلسلة الـ assertions لا يضمن عدم إضافة سمات أخرى إلى المصفوفات (array) المتداخلة (nested) داخل كائن JSON. فالدالة `etc` تضمن فقط عدم وجود سمات إضافية عند مستوى التداخل الذي تُستدعى فيه الدالة `etc`.

<a name="asserting-json-attribute-presence-and-absence"></a>
#### التأكد من وجود السمات / غيابها

للتأكد من وجود سمة (attribute) أو غيابها، يمكنك استخدام الدالتين `has` و`missing`:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->has('data')
        ->missing('message')
);
```

وإضافة إلى ذلك، تتيح الدالتان `hasAll` و`missingAll` التأكد من وجود عدة سمات أو غيابها في وقت واحد:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->hasAll(['status', 'data'])
        ->missingAll(['message', 'code'])
);
```

ويمكنك استخدام الدالة `hasAny` لتحديد ما إذا كانت سمة واحدة على الأقل من قائمة معطاة موجودة:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->has('status')
        ->hasAny('data', 'message', 'code')
);
```

<a name="asserting-against-json-collections"></a>
#### التأكد من مجموعات JSON

كثيرًا ما يُرجع الـ route في تطبيقك استجابة (response) JSON تحتوي على عدة عناصر، مثل عدة مستخدمين:

```php
Route::get('/users', function () {
    return User::all();
});
```

في هذه الحالات، يمكننا استخدام الدالة `has` من كائن (object) JSON السلس لإجراء assertions على المستخدمين الموجودين في الاستجابة. فمثلًا، لنتأكد من أن استجابة JSON تحتوي على ثلاثة مستخدمين. بعد ذلك سنجري بعض الـ assertions على المستخدم الأول في المجموعة باستخدام الدالة `first`. تقبل الدالة `first` closure يتلقى سلسلة JSON نصية (string) أخرى يمكن إجراء assertions عليها، يمكننا استخدامها لإجراء assertions على الكائن الأول في مجموعة JSON:

```php
$response
    ->assertJson(fn (AssertableJson $json) =>
        $json->has(3)
            ->first(fn (AssertableJson $json) =>
                $json->where('id', 1)
                    ->where('name', 'Victoria Faith')
                    ->where('email', fn (string $email) => str($email)->is('victoria@gmail.com'))
                    ->missing('password')
                    ->etc()
            )
    );
```

وإذا أردت إجراء الـ assertions نفسها على كل عنصر في مجموعة JSON، فيمكنك استخدام الدالة `each`:

```php
$response
  ->assertJson(fn (AssertableJson $json) =>
      $json->has(3)
          ->each(fn (AssertableJson $json) =>
              $json->whereType('id', 'integer')
                  ->whereType('name', 'string')
                  ->whereType('email', 'string')
                  ->missing('password')
                  ->etc()
          )
  );
```

<a name="scoping-json-collection-assertions"></a>
#### تحديد نطاق الـ assertions الخاصة بمجموعات JSON

أحيانًا تُرجع الـ routes في تطبيقك مجموعات JSON مسندة إلى مفاتيح مسمّاة:

```php
Route::get('/users', function () {
    return [
        'meta' => [...],
        'users' => User::all(),
    ];
});
```

عند اختبار هذه الـ routes، يمكنك استخدام الدالة `has` للتأكد من عدد العناصر في المجموعة. وإضافة إلى ذلك، يمكنك استخدام الدالة `has` لتحديد نطاق سلسلة من الـ assertions:

```php
$response
    ->assertJson(fn (AssertableJson $json) =>
        $json->has('meta')
            ->has('users', 3)
            ->has('users.0', fn (AssertableJson $json) =>
                $json->where('id', 1)
                    ->where('name', 'Victoria Faith')
                    ->where('email', fn (string $email) => str($email)->is('victoria@gmail.com'))
                    ->missing('password')
                    ->etc()
            )
    );
```

ومع ذلك، وبدلًا من استدعاء الدالة `has` مرتين منفصلتين للتأكد من المجموعة `users`، يمكنك إجراء استدعاء واحد تمرّر فيه closure معاملًا (parameter) ثالثًا. وعند ذلك سيُستدعى الـ closure تلقائيًا ويُحدَّد نطاقه بالعنصر الأول في المجموعة:

```php
$response
    ->assertJson(fn (AssertableJson $json) =>
        $json->has('meta')
            ->has('users', 3, fn (AssertableJson $json) =>
                $json->where('id', 1)
                    ->where('name', 'Victoria Faith')
                    ->where('email', fn (string $email) => str($email)->is('victoria@gmail.com'))
                    ->missing('password')
                    ->etc()
            )
    );
```

<a name="asserting-json-types"></a>
#### التأكد من أنواع JSON

قد ترغب فقط في التأكد من أن الخصائص (property) في استجابة (response) JSON من نوع (type) معيّن. يوفّر الصنف `Illuminate\Testing\Fluent\AssertableJson` الدالتين `whereType` و`whereAllType` لهذا الغرض بالتحديد:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->whereType('id', 'integer')
        ->whereAllType([
            'users.0.name' => 'string',
            'meta' => 'array'
        ])
);
```

يمكنك تحديد عدة أنواع باستخدام المحرف `|`، أو بتمرير مصفوفة (array) من الأنواع معاملًا (parameter) ثانيًا إلى الدالة `whereType`. وسينجح الـ assertion إذا كانت قيمة الاستجابة من أي من الأنواع المدرجة:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->whereType('name', 'string|null')
        ->whereType('id', ['string', 'integer'])
);
```

تتعرّف الدالتان `whereType` و`whereAllType` على الأنواع التالية: `string` و`integer` و`double` و`boolean` و`array` و`null`.

<a name="testing-file-uploads"></a>
## اختبار رفع الملفات

يوفّر الصنف `Illuminate\Http\UploadedFile` الدالة `fake` التي يمكن استخدامها لتوليد ملفات أو صور وهمية للاختبار. وهذا، مع الدالة `fake` في الـ facade `Storage`، يبسّط اختبار رفع الملفات كثيرًا. فمثلًا، يمكنك الجمع بين هاتين الميزتين لاختبار نموذج HTML لرفع صورة شخصية بسهولة:

```php tab=Pest
<?php

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('avatars can be uploaded', function () {
    Storage::fake('avatars');

    $file = UploadedFile::fake()->image('avatar.jpg');

    $response = $this->post('/avatar', [
        'avatar' => $file,
    ]);

    Storage::disk('avatars')->assertExists($file->hashName());
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_avatars_can_be_uploaded(): void
    {
        Storage::fake('avatars');

        $file = UploadedFile::fake()->image('avatar.jpg');

        $response = $this->post('/avatar', [
            'avatar' => $file,
        ]);

        Storage::disk('avatars')->assertExists($file->hashName());
    }
}
```

وإذا أردت التأكد من أن ملفًا معيّنًا غير موجود، فيمكنك استخدام الدالة `assertMissing` التي يوفّرها الـ facade `Storage`:

```php
Storage::fake('avatars');

// ...

Storage::disk('avatars')->assertMissing('missing.jpg');
```

<a name="fake-file-customization"></a>
#### تخصيص الملفات الوهمية

عند إنشاء الملفات باستخدام الدالة `fake` التي يوفّرها الصنف `UploadedFile`، يمكنك تحديد عرض الصورة وارتفاعها وحجمها (بالكيلوبايت) لاختبار قواعد تحقق (validation rule) في تطبيقك على نحو أفضل:

```php
UploadedFile::fake()->image('avatar.jpg', $width, $height)->size(100);
```

وإضافة إلى إنشاء الصور، يمكنك إنشاء ملفات من أي نوع آخر باستخدام الدالة `create`:

```php
UploadedFile::fake()->create('document.pdf', $sizeInKilobytes);
```

وعند الحاجة، يمكنك تمرير الوسيط `$mimeType` إلى الدالة لتحديد نوع MIME الذي ينبغي أن يُرجعه الملف تحديدًا صريحًا:

```php
UploadedFile::fake()->create(
    'document.pdf', $sizeInKilobytes, 'application/pdf'
);
```

<a name="testing-views"></a>
## اختبار الـ views

يتيح لك Laravel أيضًا عمل render للـ view دون إرسال طلب (request) HTTP محاكى إلى التطبيق. ولتحقيق ذلك، يمكنك استدعاء الدالة `view` داخل اختبارك. تقبل الدالة `view` اسم الـ view ومصفوفة (array) اختيارية من البيانات. وتُرجع الدالة نسخة (instance) من `Illuminate\Testing\TestView`، التي توفّر عدة دوال لإجراء assertions على محتويات الـ view بسهولة:

```php tab=Pest
<?php

test('a welcome view can be rendered', function () {
    $view = $this->view('welcome', ['name' => 'Taylor']);

    $view->assertSee('Taylor');
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_a_welcome_view_can_be_rendered(): void
    {
        $view = $this->view('welcome', ['name' => 'Taylor']);

        $view->assertSee('Taylor');
    }
}
```

يوفّر الصنف `TestView` دوال الـ assertion التالية: `assertSee` و`assertSeeHtml` و`assertSeeHtmlInOrder` و`assertSeeInOrder` و`assertSeeText` و`assertSeeTextInOrder` و`assertDontSee` و`assertDontSeeHtml` و`assertDontSeeText`.

وعند الحاجة، يمكنك الحصول على محتويات الـ view الخام بعد عمل render لها بتحويل نسخة `TestView` إلى سلسلة نصية (string):

```php
$contents = (string) $this->view('welcome');
```

<a name="sharing-errors"></a>
#### مشاركة الأخطاء

قد تعتمد بعض الـ views على أخطاء مشتركة في [الـ error bag العام الذي يوفّره Laravel](/docs/{{version}}/validation#quick-displaying-the-validation-errors). ولعمل hydrate للـ error bag برسائل الخطأ، يمكنك استخدام الدالة `withViewErrors`:

```php
$view = $this->withViewErrors([
    'name' => ['Please provide a valid name.']
])->view('form');

$view->assertSee('Please provide a valid name.');
```

<a name="rendering-blade-and-components"></a>
### عمل render لـ Blade والـ components

عند الضرورة، يمكنك استخدام الدالة `blade` لتقييم سلسلة نصية (string) [Blade](/docs/{{version}}/blade) خام وعمل render لها. وكما هو الحال مع الدالة `view`، تُرجع الدالة `blade` نسخة (instance) من `Illuminate\Testing\TestView`:

```php
$view = $this->blade(
    '<x-component :name="$name" />',
    ['name' => 'Taylor']
);

$view->assertSee('Taylor');
```

ويمكنك استخدام الدالة `component` لتقييم [الـ Blade component](/docs/{{version}}/blade#components) وعمل render له. تُرجع الدالة `component` نسخة من `Illuminate\Testing\TestComponent`:

```php
$view = $this->component(Profile::class, ['name' => 'Taylor']);

$view->assertSee('Taylor');
```

<a name="caching-routes"></a>
## حفظ الـ routes في الـ cache

قبل تشغيل كل اختبار، يهيّئ Laravel نسخة (instance) جديدة من التطبيق، بما في ذلك جمع جميع الـ routes المعرّفة. وإذا كان في تطبيقاتك ملفات routes كثيرة، فقد ترغب في إضافة الـ trait `Illuminate\Foundation\Testing\WithCachedRoutes` إلى أصناف (class) الاختبار لديك. في الاختبارات التي تستخدم هذا الـ trait، تُبنى الـ routes مرة واحدة وتُخزَّن في الذاكرة، أي أن عملية جمع الـ routes تُنفَّذ مرة واحدة فقط لجميع اختبارات الـ test suite:

```php tab=Pest
<?php

use App\Http\Controllers\UserController;
use Illuminate\Foundation\Testing\WithCachedRoutes;

pest()->use(WithCachedRoutes::class);

test('basic example', function () {
    $this->get(action([UserController::class, 'index']));

    // ...
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Http\Controllers\UserController;
use Illuminate\Foundation\Testing\WithCachedRoutes;
use Tests\TestCase;

class BasicTest extends TestCase
{
    use WithCachedRoutes;

    /**
     * A basic functional test example.
     */
    public function test_basic_example(): void
    {
        $response = $this->get(action([UserController::class, 'index']));

        // ...
    }
}
```

<a name="available-assertions"></a>
## الـ assertions المتاحة

<a name="response-assertions"></a>
### الـ assertions الخاصة بالاستجابة

يوفّر الصنف `Illuminate\Testing\TestResponse` في Laravel مجموعة متنوعة من دوال الـ assertion المخصصة التي يمكنك استخدامها عند اختبار تطبيقك. ويمكن الوصول إلى هذه الـ assertions على الاستجابة (response) التي تُرجعها دوال الاختبار `json` و`get` و`post` و`put` و`delete`:

<style>
    .collection-method-list > p {
        columns: 14.4em 2; -moz-columns: 14.4em 2; -webkit-columns: 14.4em 2;
    }

    .collection-method-list a {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>

<div class="collection-method-list" markdown="1">

[assertAccepted](#assert-accepted)
[assertBadRequest](#assert-bad-request)
[assertClientError](#assert-client-error)
[assertConflict](#assert-conflict)
[assertCookie](#assert-cookie)
[assertCookieExpired](#assert-cookie-expired)
[assertCookieNotExpired](#assert-cookie-not-expired)
[assertCookieMissing](#assert-cookie-missing)
[assertCreated](#assert-created)
[assertDontSee](#assert-dont-see)
[assertDontSeeHtml](#assert-dont-see-html)
[assertDontSeeText](#assert-dont-see-text)
[assertDownload](#assert-download)
[assertExactJson](#assert-exact-json)
[assertExactJsonStructure](#assert-exact-json-structure)
[assertFailedDependency](#assert-failed-dependency)
[assertForbidden](#assert-forbidden)
[assertFound](#assert-found)
[assertGone](#assert-gone)
[assertHeader](#assert-header)
[assertHeaderContains](#assert-header-contains)
[assertHeaderMissing](#assert-header-missing)
[assertInternalServerError](#assert-internal-server-error)
[assertJson](#assert-json)
[assertJsonCount](#assert-json-count)
[assertJsonFragment](#assert-json-fragment)
[assertJsonIsArray](#assert-json-is-array)
[assertJsonIsObject](#assert-json-is-object)
[assertJsonMissing](#assert-json-missing)
[assertJsonMissingExact](#assert-json-missing-exact)
[assertJsonMissingValidationErrors](#assert-json-missing-validation-errors)
[assertJsonPath](#assert-json-path)
[assertJsonPaths](#assert-json-paths)
[assertJsonMissingPath](#assert-json-missing-path)
[assertJsonMissingPaths](#assert-json-missing-paths)
[assertJsonStructure](#assert-json-structure)
[assertJsonValidationErrors](#assert-json-validation-errors)
[assertJsonValidationErrorFor](#assert-json-validation-error-for)
[assertLocation](#assert-location)
[assertMethodNotAllowed](#assert-method-not-allowed)
[assertMovedPermanently](#assert-moved-permanently)
[assertContent](#assert-content)
[assertNoContent](#assert-no-content)
[assertStreamed](#assert-streamed)
[assertNotStreamed](#assert-not-streamed)
[assertStreamedContent](#assert-streamed-content)
[assertStreamedJsonContent](#assert-streamed-json-content)
[assertNotFound](#assert-not-found)
[assertOk](#assert-ok)
[assertPaymentRequired](#assert-payment-required)
[assertPlainCookie](#assert-plain-cookie)
[assertRedirect](#assert-redirect)
[assertRedirectBack](#assert-redirect-back)
[assertRedirectBackWithErrors](#assert-redirect-back-with-errors)
[assertRedirectBackWithoutErrors](#assert-redirect-back-without-errors)
[assertRedirectContains](#assert-redirect-contains)
[assertRedirectToAction](#assert-redirect-to-action)
[assertRedirectToRoute](#assert-redirect-to-route)
[assertRedirectToSignedRoute](#assert-redirect-to-signed-route)
[assertRequestTimeout](#assert-request-timeout)
[assertSee](#assert-see)
[assertSeeHtml](#assert-see-html)
[assertSeeHtmlInOrder](#assert-see-html-in-order)
[assertSeeInOrder](#assert-see-in-order)
[assertSeeText](#assert-see-text)
[assertSeeTextInOrder](#assert-see-text-in-order)
[assertServerError](#assert-server-error)
[assertServiceUnavailable](#assert-service-unavailable)
[assertSessionHas](#assert-session-has)
[assertSessionHasInput](#assert-session-has-input)
[assertSessionHasAll](#assert-session-has-all)
[assertSessionHasErrors](#assert-session-has-errors)
[assertSessionHasErrorsIn](#assert-session-has-errors-in)
[assertSessionHasNoErrors](#assert-session-has-no-errors)
[assertSessionDoesntHaveErrors](#assert-session-doesnt-have-errors)
[assertSessionMissing](#assert-session-missing)
[assertSessionMissingInput](#assert-session-missing-input)
[assertStatus](#assert-status)
[assertSuccessful](#assert-successful)
[assertTooManyRequests](#assert-too-many-requests)
[assertUnauthorized](#assert-unauthorized)
[assertUnprocessable](#assert-unprocessable)
[assertUnsupportedMediaType](#assert-unsupported-media-type)
[assertValid](#assert-valid)
[assertInvalid](#assert-invalid)
[assertViewHas](#assert-view-has)
[assertViewHasAll](#assert-view-has-all)
[assertViewIs](#assert-view-is)
[assertViewMissing](#assert-view-missing)

</div>

<a name="assert-accepted"></a>
#### assertAccepted

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للقبول (202):

```php
$response->assertAccepted();
```

<a name="assert-bad-request"></a>
#### assertBadRequest

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للطلب (request) الخاطئ (400):

```php
$response->assertBadRequest();
```

<a name="assert-client-error"></a>
#### assertClientError

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لخطأ من جهة العميل (client) (>= 400 و< 500):

```php
$response->assertClientError();
```

<a name="assert-conflict"></a>
#### assertConflict

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للتعارض (409):

```php
$response->assertConflict();
```

<a name="assert-cookie"></a>
#### assertCookie

التأكد من أن الاستجابة (response) تحتوي على الـ cookie المعطى:

```php
$response->assertCookie($cookieName, $value = null);
```

<a name="assert-cookie-expired"></a>
#### assertCookieExpired

التأكد من أن الاستجابة (response) تحتوي على الـ cookie المعطى وأنه منتهي الصلاحية:

```php
$response->assertCookieExpired($cookieName);
```

<a name="assert-cookie-not-expired"></a>
#### assertCookieNotExpired

التأكد من أن الاستجابة (response) تحتوي على الـ cookie المعطى وأنه غير منتهي الصلاحية:

```php
$response->assertCookieNotExpired($cookieName);
```

<a name="assert-cookie-missing"></a>
#### assertCookieMissing

التأكد من أن الاستجابة (response) لا تحتوي على الـ cookie المعطى:

```php
$response->assertCookieMissing($cookieName);
```

<a name="assert-created"></a>
#### assertCreated

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP 201:

```php
$response->assertCreated();
```

<a name="assert-dont-see"></a>
#### assertDontSee

التأكد من أن السلسلة النصية (string) المعطاة غير موجودة ضمن الاستجابة (response) التي أرجعها التطبيق. يهرّب هذا الـ assertion المحارف (escape) في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`:

```php
$response->assertDontSee($value, $escape = true);
```

<a name="assert-dont-see-html"></a>
#### assertDontSeeHtml

التأكد من أن سلسلة (string) HTML المعطاة غير موجودة ضمن الاستجابة (response) التي أرجعها التطبيق. هذا الـ assertion اسم مستعار (alias) للدالة `assertDontSee` مع ضبط وسيط (argument) التهريب (escape) على `false`:

```php
$response->assertDontSeeHtml($value);
```

<a name="assert-dont-see-text"></a>
#### assertDontSeeText

التأكد من أن السلسلة النصية (string) المعطاة غير موجودة ضمن نص الاستجابة (response). يهرّب هذا الـ assertion المحارف (escape) في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`. وستمرّر هذه الدالة محتوى الاستجابة إلى دالة (function) PHP المسمّاة `strip_tags` قبل إجراء الـ assertion:

```php
$response->assertDontSeeText($value, $escape = true);
```

<a name="assert-download"></a>
#### assertDownload

التأكد من أن الاستجابة (response) «تنزيل» (download). ويعني هذا عادةً أن الـ route المستدعى الذي أرجع الاستجابة أرجع استجابة `Response::download` أو `BinaryFileResponse` أو `Storage::download`:

```php
$response->assertDownload();
```

وإن شئت، يمكنك التأكد من أن الملف القابل للتنزيل أُسند إليه اسم ملف معيّن:

```php
$response->assertDownload('image.jpg');
```

<a name="assert-exact-json"></a>
#### assertExactJson

التأكد من أن الاستجابة (response) تطابق تمامًا بيانات JSON المعطاة:

```php
$response->assertExactJson(array $data);
```

<a name="assert-exact-json-structure"></a>
#### assertExactJsonStructure

التأكد من أن الاستجابة (response) تطابق تمامًا بنية JSON المعطاة:

```php
$response->assertExactJsonStructure(array $data);
```

هذه الدالة صيغة أكثر صرامة من [assertJsonStructure](#assert-json-structure). وعلى خلاف `assertJsonStructure`، ستفشل هذه الدالة إذا احتوت الاستجابة على أي مفاتيح غير مدرجة صراحةً في بنية JSON المتوقعة.

<a name="assert-failed-dependency"></a>
#### assertFailedDependency

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لفشل الـ dependency (424):

```php
$response->assertFailedDependency();
```

<a name="assert-forbidden"></a>
#### assertForbidden

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للوصول المحظور (403):

```php
$response->assertForbidden();
```

<a name="assert-found"></a>
#### assertFound

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP «عُثر عليه» (302):

```php
$response->assertFound();
```

<a name="assert-gone"></a>
#### assertGone

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للمورد المحذوف نهائيًا (410):

```php
$response->assertGone();
```

<a name="assert-header"></a>
#### assertHeader

التأكد من وجود الـ header والقيمة المعطيين في الاستجابة (response):

```php
$response->assertHeader($headerName, $value = null);
```

<a name="assert-header-contains"></a>
#### assertHeaderContains

التأكد من أن الـ header المعطى يحتوي على قيمة جزئية (substring) معطاة:

```php
$response->assertHeaderContains($headerName, $value);
```

<a name="assert-header-missing"></a>
#### assertHeaderMissing

التأكد من أن الـ header المعطى غير موجود في الاستجابة (response):

```php
$response->assertHeaderMissing($headerName);
```

<a name="assert-internal-server-error"></a>
#### assertInternalServerError

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP «خطأ داخلي في الخادم (server)» (500):

```php
$response->assertInternalServerError();
```

<a name="assert-json"></a>
#### assertJson

التأكد من أن الاستجابة (response) تحتوي على بيانات JSON المعطاة:

```php
$response->assertJson(array $data, $strict = false);
```

تحوّل الدالة `assertJson` الاستجابة إلى مصفوفة (array) لتتحقق من وجود المصفوفة المعطاة داخل استجابة JSON التي أرجعها التطبيق. وبذلك، إذا كانت هناك خصائص (property) أخرى في استجابة JSON، فسيظل هذا الاختبار ينجح ما دام المقطع المعطى موجودًا.

<a name="assert-json-count"></a>
#### assertJsonCount

التأكد من أن JSON الاستجابة (response) يحتوي عند المفتاح المعطى على مصفوفة (array) بعدد العناصر المتوقع:

```php
$response->assertJsonCount($count, $key = null);
```

<a name="assert-json-fragment"></a>
#### assertJsonFragment

التأكد من أن الاستجابة (response) تحتوي على بيانات JSON المعطاة في أي موضع منها:

```php
Route::get('/users', function () {
    return [
        'users' => [
            [
                'name' => 'Taylor Otwell',
            ],
        ],
    ];
});

$response->assertJsonFragment(['name' => 'Taylor Otwell']);
```

<a name="assert-json-is-array"></a>
#### assertJsonIsArray

التأكد من أن JSON الاستجابة (response) مصفوفة (array):

```php
$response->assertJsonIsArray();
```

<a name="assert-json-is-object"></a>
#### assertJsonIsObject

التأكد من أن JSON الاستجابة (response) كائن (object):

```php
$response->assertJsonIsObject();
```

<a name="assert-json-missing"></a>
#### assertJsonMissing

التأكد من أن الاستجابة (response) لا تحتوي على بيانات JSON المعطاة:

```php
$response->assertJsonMissing(array $data);
```

<a name="assert-json-missing-exact"></a>
#### assertJsonMissingExact

التأكد من أن الاستجابة (response) لا تحتوي على بيانات JSON المعطاة بتطابق تام:

```php
$response->assertJsonMissingExact(array $data);
```

<a name="assert-json-missing-validation-errors"></a>
#### assertJsonMissingValidationErrors

التأكد من أن الاستجابة (response) لا تحتوي على أخطاء تحقق (validation) بصيغة JSON للمفاتيح المعطاة:

```php
$response->assertJsonMissingValidationErrors($keys);
```

> [!NOTE]
> يمكن استخدام الدالة الأعمّ [assertValid](#assert-valid) للتأكد من أن الاستجابة لا تحتوي على أخطاء تحقق أُرجعت بصيغة JSON، **ومن** أنه لم تُخزَّن أي أخطاء في الـ session بوصفها flash data.

<a name="assert-json-path"></a>
#### assertJsonPath

التأكد من أن الاستجابة (response) تحتوي على البيانات المعطاة عند المسار المحدد:

```php
$response->assertJsonPath($path, $expectedValue);
```

فمثلًا، إذا أرجع تطبيقك استجابة JSON التالية:

```json
{
    "user": {
        "name": "Steve Schoger"
    }
}
```

فيمكنك التأكد من أن الخاصية (property) `name` في الكائن `user` تطابق قيمة معطاة على النحو التالي:

```php
$response->assertJsonPath('user.name', 'Steve Schoger');
```

<a name="assert-json-paths"></a>
#### assertJsonPaths

التأكد من أن الاستجابة (response) تحتوي على البيانات المعطاة عند المسارات المحددة:

```php
$response->assertJsonPaths(array $paths);
```

فمثلًا، يمكنك التأكد من عدة قيم داخل الاستجابة دفعة واحدة:

```php
$response->assertJsonPaths([
    'user.name' => 'Steve Schoger',
    'user.email' => fn (string $email) => str($email)->endsWith('@laravel.com'),
]);
```

<a name="assert-json-missing-path"></a>
#### assertJsonMissingPath

التأكد من أن الاستجابة (response) لا تحتوي على المسار المعطى:

```php
$response->assertJsonMissingPath($path);
```

فمثلًا، إذا أرجع تطبيقك استجابة JSON التالية:

```json
{
    "user": {
        "name": "Steve Schoger"
    }
}
```

فيمكنك التأكد من أنها لا تحتوي على الخاصية (property) `email` في الكائن `user`:

```php
$response->assertJsonMissingPath('user.email');
```

<a name="assert-json-missing-paths"></a>
#### assertJsonMissingPaths

التأكد من أن الاستجابة (response) لا تحتوي على المسارات المعطاة:

```php
$response->assertJsonMissingPaths($paths);
```

فمثلًا، يمكنك التأكد من غياب عدة مسارات من الاستجابة:

```php
$response->assertJsonMissingPaths([
    'user.email',
    'user.password',
]);
```

<a name="assert-json-structure"></a>
#### assertJsonStructure

التأكد من أن الاستجابة (response) تحمل بنية JSON معطاة:

```php
$response->assertJsonStructure(array $structure);
```

فمثلًا، إذا كانت استجابة JSON التي أرجعها تطبيقك تحتوي على البيانات التالية:

```json
{
    "user": {
        "name": "Steve Schoger"
    }
}
```

فيمكنك التأكد من أن بنية JSON تطابق توقعاتك على النحو التالي:

```php
$response->assertJsonStructure([
    'user' => [
        'name',
    ]
]);
```

أحيانًا قد تحتوي استجابات JSON التي يُرجعها تطبيقك على مصفوفات (array) من الكائنات (object):

```json
{
    "user": [
        {
            "name": "Steve Schoger",
            "age": 55,
            "location": "Earth"
        },
        {
            "name": "Mary Schoger",
            "age": 60,
            "location": "Earth"
        }
    ]
}
```

في هذه الحالة، يمكنك استخدام المحرف `*` للتأكد من بنية جميع الكائنات في المصفوفة:

```php
$response->assertJsonStructure([
    'user' => [
        '*' => [
             'name',
             'age',
             'location'
        ]
    ]
]);
```

<a name="assert-json-validation-errors"></a>
#### assertJsonValidationErrors

التأكد من أن الاستجابة (response) تحتوي على أخطاء التحقق (validation) بصيغة JSON المعطاة للمفاتيح المعطاة. ينبغي استخدام هذه الدالة عند التأكد من استجابات تُرجَع فيها أخطاء التحقق ببنية JSON بدلًا من تخزينها في الـ session بوصفها flash data:

```php
$response->assertJsonValidationErrors(array $data, $responseKey = 'errors');
```

> [!NOTE]
> يمكن استخدام الدالة الأعمّ [assertInvalid](#assert-invalid) للتأكد من أن الاستجابة تحتوي على أخطاء تحقق أُرجعت بصيغة JSON **أو** من أن أخطاء خُزّنت في الـ session بوصفها flash data.

<a name="assert-json-validation-error-for"></a>
#### assertJsonValidationErrorFor

التأكد من أن الاستجابة (response) تحتوي على أي أخطاء تحقق (validation) بصيغة JSON للمفتاح المعطى:

```php
$response->assertJsonValidationErrorFor(string $key, $responseKey = 'errors');
```

<a name="assert-method-not-allowed"></a>
#### assertMethodNotAllowed

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لطريقة HTTP (HTTP method) غير المسموح بها (405):

```php
$response->assertMethodNotAllowed();
```

<a name="assert-moved-permanently"></a>
#### assertMovedPermanently

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للنقل الدائم (301):

```php
$response->assertMovedPermanently();
```

<a name="assert-location"></a>
#### assertLocation

التأكد من أن الاستجابة (response) تحتوي على قيمة الـ URI المعطاة في الـ header `Location`:

```php
$response->assertLocation($uri);
```

<a name="assert-content"></a>
#### assertContent

التأكد من أن السلسلة النصية (string) المعطاة تطابق محتوى الاستجابة (response):

```php
$response->assertContent($value);
```

<a name="assert-no-content"></a>
#### assertNoContent

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP المعطى ولا تحتوي على محتوى:

```php
$response->assertNoContent($status = 204);
```

<a name="assert-streamed"></a>
#### assertStreamed

التأكد من أن الاستجابة (response) كانت استجابة streaming:

```php
$response->assertStreamed();
```

<a name="assert-not-streamed"></a>
#### assertNotStreamed

التأكد من أن الاستجابة (response) لم تكن استجابة streaming:

```php
$response->assertNotStreamed();
```

<a name="assert-streamed-content"></a>
#### assertStreamedContent

التأكد من أن السلسلة النصية (string) المعطاة تطابق محتوى الاستجابة (response) المُرسَلة بأسلوب streaming:

```php
$response->assertStreamedContent($value);
```

<a name="assert-streamed-json-content"></a>
#### assertStreamedJsonContent

التأكد من أن البيانات المعطاة تطابق محتوى استجابة (response) JSON المُرسَلة بأسلوب streaming:

```php
$response->assertStreamedJsonContent($value);
```

<a name="assert-not-found"></a>
#### assertNotFound

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لعدم العثور (404):

```php
$response->assertNotFound();
```

<a name="assert-ok"></a>
#### assertOk

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP 200:

```php
$response->assertOk();
```

<a name="assert-payment-required"></a>
#### assertPaymentRequired

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للدفع المطلوب (402):

```php
$response->assertPaymentRequired();
```

<a name="assert-plain-cookie"></a>
#### assertPlainCookie

التأكد من أن الاستجابة (response) تحتوي على الـ cookie المعطى غير المشفّر:

```php
$response->assertPlainCookie($cookieName, $value = null);
```

<a name="assert-redirect"></a>
#### assertRedirect

التأكد من أن الاستجابة (response) تعمل redirect إلى الـ URI المعطى:

```php
$response->assertRedirect($uri = null);
```

<a name="assert-redirect-back"></a>
#### assertRedirectBack

التأكد من أن الاستجابة (response) تعمل redirect إلى الصفحة السابقة:

```php
$response->assertRedirectBack();
```

<a name="assert-redirect-back-with-errors"></a>
#### assertRedirectBackWithErrors

التأكد من أن الاستجابة (response) تعمل redirect إلى الصفحة السابقة وأن [الـ session يحتوي على الأخطاء المعطاة](#assert-session-has-errors):

```php
$response->assertRedirectBackWithErrors(
    array $keys = [], $format = null, $errorBag = 'default'
);
```

<a name="assert-redirect-back-without-errors"></a>
#### assertRedirectBackWithoutErrors

التأكد من أن الاستجابة (response) تعمل redirect إلى الصفحة السابقة وأن الـ session لا يحتوي على أي رسائل خطأ:

```php
$response->assertRedirectBackWithoutErrors();
```

<a name="assert-redirect-contains"></a>
#### assertRedirectContains

التأكد من أن الاستجابة (response) تعمل redirect إلى URI يحتوي على السلسلة النصية (string) المعطاة:

```php
$response->assertRedirectContains($string);
```

<a name="assert-redirect-to-action"></a>
#### assertRedirectToAction

التأكد من أن الاستجابة (response) تعمل redirect إلى [الـ controller action](/docs/{{version}}/controllers) المعطى:

```php
$response->assertRedirectToAction($name, parameters: []);
```

<a name="assert-redirect-to-route"></a>
#### assertRedirectToRoute

التأكد من أن الاستجابة (response) تعمل redirect إلى [الـ named route](/docs/{{version}}/routing#named-routes) المعطى:

```php
$response->assertRedirectToRoute($name, $parameters = []);
```

<a name="assert-redirect-to-signed-route"></a>
#### assertRedirectToSignedRoute

التأكد من أن الاستجابة (response) تعمل redirect إلى [الـ signed route](/docs/{{version}}/urls#signed-urls) المعطى:

```php
$response->assertRedirectToSignedRoute($name = null, $parameters = []);
```

<a name="assert-request-timeout"></a>
#### assertRequestTimeout

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لانتهاء مهلة الطلب (request) (408):

```php
$response->assertRequestTimeout();
```

<a name="assert-see"></a>
#### assertSee

التأكد من أن السلسلة النصية (string) المعطاة موجودة ضمن الاستجابة (response). يهرّب هذا الـ assertion المحارف (escape) في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`:

```php
$response->assertSee($value, $escape = true);
```

<a name="assert-see-html"></a>
#### assertSeeHtml

التأكد من أن سلسلة (string) HTML المعطاة أو مصفوفة (array) من سلاسل HTML موجودة ضمن الاستجابة (response). هذا الـ assertion اسم مستعار (alias) للدالة `assertSee` مع ضبط وسيط (argument) التهريب (escape) على `false`:

```php
$response->assertSeeHtml($value);
```

<a name="assert-see-html-in-order"></a>
#### assertSeeHtmlInOrder

التأكد من أن سلاسل HTML (string) المعطاة موجودة ضمن الاستجابة (response) بالترتيب نفسه. هذا الـ assertion اسم مستعار (alias) للدالة `assertSeeInOrder` مع ضبط وسيط (argument) التهريب (escape) على `false`:

```php
$response->assertSeeHtmlInOrder(array $values);
```

<a name="assert-see-in-order"></a>
#### assertSeeInOrder

التأكد من أن السلاسل النصية (string) المعطاة موجودة ضمن الاستجابة (response) بالترتيب نفسه. يهرّب هذا الـ assertion المحارف (escape) في السلاسل المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`:

```php
$response->assertSeeInOrder(array $values, $escape = true);
```

<a name="assert-see-text"></a>
#### assertSeeText

التأكد من أن السلسلة النصية (string) المعطاة موجودة ضمن نص الاستجابة (response). يهرّب هذا الـ assertion المحارف (escape) في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`. وستمرّر هذه الدالة محتوى الاستجابة إلى دالة (function) PHP المسمّاة `strip_tags` قبل إجراء الـ assertion:

```php
$response->assertSeeText($value, $escape = true);
```

<a name="assert-see-text-in-order"></a>
#### assertSeeTextInOrder

التأكد من أن السلاسل النصية (string) المعطاة موجودة ضمن نص الاستجابة (response) بالترتيب نفسه. يهرّب هذا الـ assertion المحارف (escape) في السلاسل المعطاة تلقائيًا ما لم تمرّر وسيطًا (argument) ثانيًا بالقيمة `false`. وستمرّر هذه الدالة محتوى الاستجابة إلى دالة (function) PHP المسمّاة `strip_tags` قبل إجراء الـ assertion:

```php
$response->assertSeeTextInOrder(array $values, $escape = true);
```

<a name="assert-server-error"></a>
#### assertServerError

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لخطأ من جهة الخادم (server) (>= 500 و< 600):

```php
$response->assertServerError();
```

<a name="assert-service-unavailable"></a>
#### assertServiceUnavailable

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP «الخدمة غير متاحة» (503):

```php
$response->assertServiceUnavailable();
```

<a name="assert-session-has"></a>
#### assertSessionHas

التأكد من أن الـ session يحتوي على جزء البيانات المعطى:

```php
$response->assertSessionHas($key, $value = null);
```

وعند الحاجة، يمكن تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `assertSessionHas`. وسينجح الـ assertion إذا أرجع الـ closure القيمة `true`:

```php
$response->assertSessionHas($key, function (User $value) {
    return $value->name === 'Taylor Otwell';
});
```

<a name="assert-session-has-input"></a>
#### assertSessionHasInput

التأكد من أن الـ session يحتوي على قيمة معطاة في [مصفوفة (array) المدخلات المخزّنة بوصفها flash data](/docs/{{version}}/responses#redirecting-with-flashed-session-data):

```php
$response->assertSessionHasInput($key, $value = null);
```

وعند الحاجة، يمكن تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `assertSessionHasInput`. وسينجح الـ assertion إذا أرجع الـ closure القيمة `true`:

```php
use Illuminate\Support\Facades\Crypt;

$response->assertSessionHasInput($key, function (string $value) {
    return Crypt::decryptString($value) === 'secret';
});
```

<a name="assert-session-has-all"></a>
#### assertSessionHasAll

التأكد من أن الـ session يحتوي على مصفوفة (array) معطاة من أزواج المفتاح / القيمة:

```php
$response->assertSessionHasAll(array $data);
```

فمثلًا، إذا كان الـ session في تطبيقك يحتوي على المفتاحين `name` و`status`، فيمكنك التأكد من وجودهما ومن أن لهما القيمتين المحددتين على النحو التالي:

```php
$response->assertSessionHasAll([
    'name' => 'Taylor Otwell',
    'status' => 'active',
]);
```

<a name="assert-session-has-errors"></a>
#### assertSessionHasErrors

التأكد من أن الـ session يحتوي على خطأ للمفاتيح `$keys` المعطاة. وإذا كانت `$keys` مصفوفة ترابطية (associative array)، فالتأكد من أن الـ session يحتوي على رسالة خطأ محددة (القيمة) لكل حقل (المفتاح). ينبغي استخدام هذه الدالة عند اختبار الـ routes التي تخزّن أخطاء التحقق (validation) في الـ session بوصفها flash data بدلًا من إرجاعها ببنية JSON:

```php
$response->assertSessionHasErrors(
    array $keys = [], $format = null, $errorBag = 'default'
);
```

فمثلًا، للتأكد من أن الحقلين `name` و`email` لهما رسائل أخطاء تحقق خُزّنت في الـ session بوصفها flash data، يمكنك استدعاء الدالة `assertSessionHasErrors` على النحو التالي:

```php
$response->assertSessionHasErrors(['name', 'email']);
```

أو يمكنك التأكد من أن حقلًا معيّنًا له رسالة خطأ تحقق محددة:

```php
$response->assertSessionHasErrors([
    'name' => 'The given name was invalid.'
]);
```

> [!NOTE]
> يمكن استخدام الدالة الأعمّ [assertInvalid](#assert-invalid) للتأكد من أن الاستجابة (response) تحتوي على أخطاء تحقق أُرجعت بصيغة JSON **أو** من أن أخطاء خُزّنت في الـ session بوصفها flash data.

<a name="assert-session-has-errors-in"></a>
#### assertSessionHasErrorsIn

التأكد من أن الـ session يحتوي على خطأ للمفاتيح `$keys` المعطاة داخل [الـ error bag](/docs/{{version}}/validation#named-error-bags) المحدد. وإذا كانت `$keys` مصفوفة ترابطية (associative array)، فالتأكد من أن الـ session يحتوي على رسالة خطأ محددة (القيمة) لكل حقل (المفتاح) داخل الـ error bag:

```php
$response->assertSessionHasErrorsIn($errorBag, $keys = [], $format = null);
```

<a name="assert-session-has-no-errors"></a>
#### assertSessionHasNoErrors

التأكد من أن الـ session لا يحتوي على أي أخطاء تحقق (validation):

```php
$response->assertSessionHasNoErrors();
```

<a name="assert-session-doesnt-have-errors"></a>
#### assertSessionDoesntHaveErrors

التأكد من أن الـ session لا يحتوي على أخطاء تحقق (validation) للمفاتيح المعطاة:

```php
$response->assertSessionDoesntHaveErrors($keys = [], $format = null, $errorBag = 'default');
```

> [!NOTE]
> يمكن استخدام الدالة الأعمّ [assertValid](#assert-valid) للتأكد من أن الاستجابة (response) لا تحتوي على أخطاء تحقق أُرجعت بصيغة JSON، **ومن** أنه لم تُخزَّن أي أخطاء في الـ session بوصفها flash data.

<a name="assert-session-missing"></a>
#### assertSessionMissing

التأكد من أن الـ session لا يحتوي على المفتاح المعطى:

```php
$response->assertSessionMissing($key);
```

<a name="assert-session-missing-input"></a>
#### assertSessionMissingInput

التأكد من أن الـ session يخلو من مفتاح المدخلات المعطى في مصفوفة (array) المدخلات المخزّنة بوصفها flash data:

```php
$response->assertSessionMissingInput($key);
```

<a name="assert-status"></a>
#### assertStatus

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP معطى:

```php
$response->assertStatus($code);
```

<a name="assert-successful"></a>
#### assertSuccessful

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للنجاح (>= 200 و< 300):

```php
$response->assertSuccessful();
```

<a name="assert-too-many-requests"></a>
#### assertTooManyRequests

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لكثرة الطلبات (request) (429):

```php
$response->assertTooManyRequests();
```

<a name="assert-unauthorized"></a>
#### assertUnauthorized

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للوصول غير المصرّح به (401):

```php
$response->assertUnauthorized();
```

<a name="assert-unprocessable"></a>
#### assertUnprocessable

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP للكيان الذي تتعذّر معالجته (422):

```php
$response->assertUnprocessable();
```

<a name="assert-unsupported-media-type"></a>
#### assertUnsupportedMediaType

التأكد من أن الاستجابة (response) تحمل رمز حالة HTTP لنوع ملفات الوسائط (media) غير المدعوم (415):

```php
$response->assertUnsupportedMediaType();
```

<a name="assert-valid"></a>
#### assertValid

التأكد من أن الاستجابة (response) لا تحتوي على أخطاء تحقق (validation) للمفاتيح المعطاة. يمكن استخدام هذه الدالة للتأكد من استجابات تُرجَع فيها أخطاء التحقق ببنية JSON، أو تُخزَّن فيها في الـ session بوصفها flash data:

```php
// Assert that no validation errors are present...
$response->assertValid();

// Assert that the given keys do not have validation errors...
$response->assertValid(['name', 'email']);
```

<a name="assert-invalid"></a>
#### assertInvalid

التأكد من أن الاستجابة (response) تحتوي على أخطاء تحقق (validation) للمفاتيح المعطاة. يمكن استخدام هذه الدالة للتأكد من استجابات تُرجَع فيها أخطاء التحقق ببنية JSON، أو تُخزَّن فيها في الـ session بوصفها flash data:

```php
$response->assertInvalid(['name', 'email']);
```

ويمكنك أيضًا التأكد من أن مفتاحًا معيّنًا له رسالة خطأ تحقق محددة. وعند ذلك يمكنك تقديم الرسالة كاملة أو جزء صغير منها فقط:

```php
$response->assertInvalid([
    'name' => 'The name field is required.',
    'email' => 'valid email address',
]);
```

وإذا أردت التأكد من أن الحقول المعطاة هي الحقول الوحيدة التي بها أخطاء تحقق، فيمكنك استخدام الدالة `assertOnlyInvalid`:

```php
$response->assertOnlyInvalid(['name', 'email']);
```

<a name="assert-view-has"></a>
#### assertViewHas

التأكد من أن الـ view في الاستجابة (response) يحتوي على جزء البيانات المعطى:

```php
$response->assertViewHas($key, $value = null);
```

يتيح لك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `assertViewHas` فحص جزء معيّن من بيانات الـ view وإجراء assertions عليه:

```php
$response->assertViewHas('user', function (User $user) {
    return $user->name === 'Taylor';
});
```

وإضافة إلى ذلك، يمكن الوصول إلى بيانات الـ view كأنها متغيرات (variable) مصفوفة (array) على الاستجابة، مما يتيح لك فحصها بسهولة:

```php tab=Pest
expect($response['name'])->toBe('Taylor');
```

```php tab=PHPUnit
$this->assertEquals('Taylor', $response['name']);
```

<a name="assert-view-has-all"></a>
#### assertViewHasAll

التأكد من أن الـ view في الاستجابة (response) يحتوي على قائمة بيانات معطاة:

```php
$response->assertViewHasAll(array $data);
```

يمكن استخدام هذه الدالة للتأكد فقط من أن الـ view يحتوي على بيانات تطابق المفاتيح المعطاة:

```php
$response->assertViewHasAll([
    'name',
    'email',
]);
```

أو يمكنك التأكد من أن بيانات الـ view موجودة وأن لها قيمًا محددة:

```php
$response->assertViewHasAll([
    'name' => 'Taylor Otwell',
    'email' => 'taylor@example.com,',
]);
```

<a name="assert-view-is"></a>
#### assertViewIs

التأكد من أن الـ route أرجع الـ view المعطى:

```php
$response->assertViewIs($value);
```

<a name="assert-view-missing"></a>
#### assertViewMissing

التأكد من أن مفتاح البيانات المعطى لم يُتَح للـ view الذي أرجعته استجابة (response) التطبيق:

```php
$response->assertViewMissing($key);
```

<a name="authentication-assertions"></a>
### الـ assertions الخاصة بالمصادقة

يوفّر Laravel أيضًا مجموعة متنوعة من الـ assertions المتعلقة بالمصادقة (authentication) التي يمكنك استخدامها في اختبارات الميزات (feature test) في تطبيقك. لاحظ أن هذه الدوال تُستدعى على صنف (class) الاختبار نفسه، وليس على نسخة (instance) من `Illuminate\Testing\TestResponse` التي تُرجعها دوال مثل `get` و`post`.

<a name="assert-authenticated"></a>
#### assertAuthenticated

التأكد من وجود مستخدم مصادَق عليه:

```php
$this->assertAuthenticated($guard = null);
```

<a name="assert-guest"></a>
#### assertGuest

التأكد من أن المستخدم غير مصادَق عليه:

```php
$this->assertGuest($guard = null);
```

<a name="assert-authenticated-as"></a>
#### assertAuthenticatedAs

التأكد من أن مستخدمًا محددًا مصادَق عليه:

```php
$this->assertAuthenticatedAs($user, $guard = null);
```

<a name="validation-assertions"></a>
## الـ assertions الخاصة بالتحقق

يوفّر Laravel اثنين من الـ assertions الأساسية المتعلقة بالتحقق (validation) يمكنك استخدامهما للتأكد من أن البيانات المقدَّمة في طلبك (request) كانت صحيحة أو غير صحيحة.

<a name="validation-assert-valid"></a>
#### assertValid

التأكد من أن الاستجابة (response) لا تحتوي على أخطاء تحقق (validation) للمفاتيح المعطاة. يمكن استخدام هذه الدالة للتأكد من استجابات تُرجَع فيها أخطاء التحقق ببنية JSON، أو تُخزَّن فيها في الـ session بوصفها flash data:

```php
// Assert that no validation errors are present...
$response->assertValid();

// Assert that the given keys do not have validation errors...
$response->assertValid(['name', 'email']);
```

<a name="validation-assert-invalid"></a>
#### assertInvalid

التأكد من أن الاستجابة (response) تحتوي على أخطاء تحقق (validation) للمفاتيح المعطاة. يمكن استخدام هذه الدالة للتأكد من استجابات تُرجَع فيها أخطاء التحقق ببنية JSON، أو تُخزَّن فيها في الـ session بوصفها flash data:

```php
$response->assertInvalid(['name', 'email']);
```

ويمكنك أيضًا التأكد من أن مفتاحًا معيّنًا له رسالة خطأ تحقق محددة. وعند ذلك يمكنك تقديم الرسالة كاملة أو جزء صغير منها فقط:

```php
$response->assertInvalid([
    'name' => 'The name field is required.',
    'email' => 'valid email address',
]);
```
