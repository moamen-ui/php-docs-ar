# اختبارات HTTP

- [مقدمة](#introduction)
- [إرسال الطلبات](#making-requests)
    - [تخصيص ترويسات الطلب](#customizing-request-headers)
    - [ملفات تعريف الارتباط](#cookies)
    - [الجلسة / المصادقة](#session-and-authentication)
    - [تصحيح أخطاء الاستجابات](#debugging-responses)
    - [معالجة الاستثناءات](#exception-handling)
- [اختبار واجهات JSON البرمجية](#testing-json-apis)
    - [اختبار JSON بأسلوب سلس](#fluent-json-testing)
- [اختبار رفع الملفات](#testing-file-uploads)
- [اختبار العروض](#testing-views)
    - [تصيير Blade والمكوّنات](#rendering-blade-and-components)
- [تخزين المسارات مؤقتًا](#caching-routes)
- [التأكيدات المتاحة](#available-assertions)
    - [تأكيدات الاستجابة](#response-assertions)
    - [تأكيدات المصادقة](#authentication-assertions)
    - [تأكيدات التحقق من الصحة](#validation-assertions)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel واجهة برمجية سلسة (fluent) جدًا لإرسال طلبات HTTP إلى تطبيقك وفحص الاستجابات. فمثلًا، ألقِ نظرة على اختبار الميزة (feature test) المعرّف أدناه:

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

يرسل التابع `get` طلب `GET` إلى التطبيق، بينما يتأكد التابع `assertStatus` من أن الاستجابة المُرجَعة ينبغي أن تحمل رمز حالة HTTP المعطى. وإضافة إلى هذا التأكيد البسيط، يحتوي Laravel أيضًا على مجموعة متنوعة من التأكيدات (assertions) لفحص ترويسات الاستجابة ومحتواها وبنية JSON وغير ذلك.

<a name="making-requests"></a>
## إرسال الطلبات

لإرسال طلب إلى تطبيقك، يمكنك استدعاء أحد التوابع `get` أو `post` أو `put` أو `patch` أو `delete` داخل اختبارك. لا ترسل هذه التوابع في الحقيقة طلب HTTP «حقيقيًا» إلى تطبيقك، بل يُحاكى طلب الشبكة بأكمله داخليًا.

وبدلًا من إرجاع نسخة من `Illuminate\Http\Response`، تُرجع توابع طلبات الاختبار نسخة من `Illuminate\Testing\TestResponse`، التي توفّر [مجموعة متنوعة من التأكيدات المفيدة](#available-assertions) تتيح لك فحص استجابات تطبيقك:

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

وعمومًا، ينبغي أن يرسل كل اختبار من اختباراتك طلبًا واحدًا فقط إلى تطبيقك. فقد يحدث سلوك غير متوقع إذا نُفّذت عدة طلبات داخل تابع اختبار واحد.

> [!NOTE]
> لتسهيل العمل، تُعطَّل البرمجية الوسيطة (middleware) الخاصة بـCSRF تلقائيًا عند تشغيل الاختبارات.

<a name="customizing-request-headers"></a>
### تخصيص ترويسات الطلب

يمكنك استخدام التابع `withHeaders` لتخصيص ترويسات الطلب قبل إرساله إلى التطبيق. يتيح لك هذا التابع إضافة أي ترويسات مخصصة تريدها إلى الطلب:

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
### ملفات تعريف الارتباط

يمكنك استخدام التابع `withCookie` أو التابع `withCookies` لتعيين قيم ملفات تعريف الارتباط (cookies) قبل إرسال الطلب. يقبل التابع `withCookie` اسم ملف تعريف الارتباط وقيمته وسيطين، بينما يقبل التابع `withCookies` مصفوفة من أزواج الاسم / القيمة:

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
### الجلسة / المصادقة

يوفّر Laravel عدة توابع مساعدة للتعامل مع الجلسة (session) أثناء اختبارات HTTP. أولًا، يمكنك ضبط بيانات الجلسة على مصفوفة معطاة باستخدام التابع `withSession`. وهذا مفيد لملء الجلسة بالبيانات قبل إرسال طلب إلى تطبيقك:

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

تُستخدم جلسة Laravel عادةً للحفاظ على حالة المستخدم المصادَق عليه حاليًا. لذلك يوفّر التابع المساعد `actingAs` طريقة بسيطة لمصادقة مستخدم معيّن بوصفه المستخدم الحالي. فمثلًا، يمكننا استخدام [مصنع نماذج (model factory)](/docs/{{version}}/eloquent-factories) لتوليد مستخدم ومصادقته:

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

ويمكنك أيضًا تحديد الحارس (guard) الذي ينبغي استخدامه لمصادقة المستخدم المعطى بتمرير اسم الحارس وسيطًا ثانيًا إلى التابع `actingAs`. وسيصبح الحارس الممرَّر إلى التابع `actingAs` أيضًا هو الحارس الافتراضي طوال مدة الاختبار:

```php
$this->actingAs($user, 'web');
```

وإذا أردت التأكد من أن الطلب غير مصادَق عليه، فيمكنك استخدام التابع `actingAsGuest`:

```php
$this->actingAsGuest();
```

<a name="debugging-responses"></a>
### تصحيح أخطاء الاستجابات

بعد إرسال طلب اختبار إلى تطبيقك، يمكن استخدام التوابع `dump` و`dumpHeaders` و`dumpSession` لفحص محتويات الاستجابة وتصحيح أخطائها:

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

وبدلًا من ذلك، يمكنك استخدام التوابع `dd` و`ddHeaders` و`ddBody` و`ddJson` و`ddSession` لعرض معلومات عن الاستجابة ثم إيقاف التنفيذ:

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

قد تحتاج أحيانًا إلى اختبار أن تطبيقك يرمي استثناءً معيّنًا. ولتحقيق ذلك، يمكنك استخدام «بديل وهمي» (fake) لمعالج الاستثناءات عبر الواجهة الساكنة (facade) `Exceptions`. وبعد إحلال البديل الوهمي محل معالج الاستثناءات، يمكنك استخدام التابعين `assertReported` و`assertNotReported` لإجراء تأكيدات على الاستثناءات التي رُميت أثناء الطلب:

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

يمكن استخدام التابعين `assertNotReported` و`assertNothingReported` للتأكد من أن استثناءً معيّنًا لم يُرمَ أثناء الطلب، أو من أنه لم يُرمَ أي استثناء:

```php
Exceptions::assertNotReported(InvalidOrderException::class);

Exceptions::assertNothingReported();
```

ويمكنك تعطيل معالجة الاستثناءات كليًا لطلب معيّن باستدعاء التابع `withoutExceptionHandling` قبل إرسال طلبك:

```php
$response = $this->withoutExceptionHandling()->get('/');
```

وإضافة إلى ذلك، إذا أردت التأكد من أن تطبيقك لا يستخدم ميزات أصبحت مهملة (deprecated) في لغة PHP أو في المكتبات التي يستخدمها تطبيقك، فيمكنك استدعاء التابع `withoutDeprecationHandling` قبل إرسال طلبك. وعند تعطيل معالجة الميزات المهملة، تُحوَّل تحذيرات الإهمال إلى استثناءات، فيفشل اختبارك:

```php
$response = $this->withoutDeprecationHandling()->get('/');
```

يمكن استخدام التابع `assertThrows` للتأكد من أن الشيفرة داخل دالة مغلقة (closure) معطاة ترمي استثناءً من النوع المحدد:

```php
$this->assertThrows(
    fn () => (new ProcessOrder)->execute(),
    OrderInvalid::class
);
```

وإذا أردت فحص الاستثناء المرمي وإجراء تأكيدات عليه، فيمكنك تمرير دالة مغلقة وسيطًا ثانيًا إلى التابع `assertThrows`:

```php
$this->assertThrows(
    fn () => (new ProcessOrder)->execute(),
    fn (OrderInvalid $e) => $e->orderId() === 123
);
```

يمكن استخدام التابع `assertDoesntThrow` للتأكد من أن الشيفرة داخل دالة مغلقة معطاة لا ترمي أي استثناء:

```php
$this->assertDoesntThrow(fn () => (new ProcessOrder)->execute());
```

<a name="testing-json-apis"></a>
## اختبار واجهات JSON البرمجية

يوفّر Laravel أيضًا عدة توابع مساعدة لاختبار واجهات JSON البرمجية واستجاباتها. فمثلًا، يمكن استخدام التوابع `json` و`getJson` و`postJson` و`putJson` و`patchJson` و`deleteJson` و`optionsJson` لإرسال طلبات JSON بأفعال HTTP مختلفة. كما يمكنك بسهولة تمرير البيانات والترويسات إلى هذه التوابع. ولنبدأ بكتابة اختبار يرسل طلب `POST` إلى `/api/user` ويتأكد من أن بيانات JSON المتوقعة قد أُرجعت:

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

وإضافة إلى ذلك، يمكن الوصول إلى بيانات استجابة JSON كأنها متغيرات مصفوفة على الاستجابة، مما يسهّل عليك فحص القيم الفردية المُرجَعة داخل استجابة JSON:

```php tab=Pest
expect($response['created'])->toBeTrue();
```

```php tab=PHPUnit
$this->assertTrue($response['created']);
```

> [!NOTE]
> يحوّل التابع `assertJson` الاستجابة إلى مصفوفة ليتحقق من وجود المصفوفة المعطاة داخل استجابة JSON التي أرجعها التطبيق. وبذلك، إذا كانت هناك خصائص أخرى في استجابة JSON، فسيظل هذا الاختبار ينجح ما دام المقطع المعطى موجودًا.

<a name="verifying-exact-match"></a>
#### التأكد من تطابق JSON تطابقًا تامًا

كما ذُكر سابقًا، يمكن استخدام التابع `assertJson` للتأكد من وجود مقطع من JSON داخل استجابة JSON. وإذا أردت التحقق من أن مصفوفة معطاة **تطابق تمامًا** JSON الذي أرجعه تطبيقك، فينبغي أن تستخدم التابع `assertExactJson`:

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

إذا أردت التحقق من أن استجابة JSON تحتوي على البيانات المعطاة عند مسار محدد، فينبغي أن تستخدم التابع `assertJsonPath`:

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

يقبل التابع `assertJsonPath` أيضًا دالة مغلقة، يمكن استخدامها لتحدّد ديناميكيًا ما إذا كان ينبغي أن ينجح التأكيد:

```php
$response->assertJsonPath('team.owner.name', fn (string $name) => strlen($name) >= 3);
```

وإذا احتجت إلى التأكد من عدة مسارات JSON دفعة واحدة، فيمكنك استخدام التابع `assertJsonPaths`. ويمكن أن تكون القيمة المتوقعة لكل مسار دالة مغلقة أيضًا:

```php
$response->assertJsonPaths([
    'team.owner.name' => 'Darian',
    'team.owner.email' => fn (string $email) => str($email)->is('*@laravel.com'),
    'team.members.0.name' => 'Sally',
]);
```

ويمكنك استخدام التابع `assertJsonMissingPaths` للتأكد من غياب عدة مسارات JSON من الاستجابة:

```php
$response->assertJsonMissingPaths([
    'team.owner.password',
    'team.members.0.api_token',
]);
```

<a name="fluent-json-testing"></a>
### اختبار JSON بأسلوب سلس

يقدّم Laravel أيضًا طريقة أنيقة لاختبار استجابات JSON في تطبيقك بأسلوب سلس (fluent). للبدء، مرّر دالة مغلقة إلى التابع `assertJson`. ستُستدعى هذه الدالة وتُمرَّر إليها نسخة من `Illuminate\Testing\Fluent\AssertableJson` يمكن استخدامها لإجراء تأكيدات على JSON الذي أرجعه تطبيقك. يمكن استخدام التابع `where` لإجراء تأكيدات على سمة معيّنة في JSON، بينما يمكن استخدام التابع `missing` للتأكد من غياب سمة معيّنة من JSON:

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

#### فهم التابع `etc`

في المثال أعلاه، ربما لاحظت أننا استدعينا التابع `etc` في نهاية سلسلة التأكيدات. يُعلم هذا التابع Laravel بأنه قد توجد سمات أخرى في كائن JSON. وإذا لم يُستخدم التابع `etc`، فسيفشل الاختبار إذا وُجدت في كائن JSON سمات أخرى لم تُجرِ عليها تأكيدات.

والغاية من هذا السلوك حمايتك من كشف معلومات حساسة في استجابات JSON دون قصد، بإجبارك إما على إجراء تأكيد صريح على السمة، وإما على السماح صراحةً بسمات إضافية عبر التابع `etc`.

ومع ذلك، ينبغي أن تعلم أن عدم تضمين التابع `etc` في سلسلة التأكيدات لا يضمن عدم إضافة سمات أخرى إلى المصفوفات المتداخلة داخل كائن JSON. فالتابع `etc` يضمن فقط عدم وجود سمات إضافية عند مستوى التداخل الذي يُستدعى فيه التابع `etc`.

<a name="asserting-json-attribute-presence-and-absence"></a>
#### التأكد من وجود السمات / غيابها

للتأكد من وجود سمة أو غيابها، يمكنك استخدام التابعين `has` و`missing`:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->has('data')
        ->missing('message')
);
```

وإضافة إلى ذلك، يتيح التابعان `hasAll` و`missingAll` التأكد من وجود عدة سمات أو غيابها في وقت واحد:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->hasAll(['status', 'data'])
        ->missingAll(['message', 'code'])
);
```

ويمكنك استخدام التابع `hasAny` لتحديد ما إذا كانت سمة واحدة على الأقل من قائمة معطاة موجودة:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->has('status')
        ->hasAny('data', 'message', 'code')
);
```

<a name="asserting-against-json-collections"></a>
#### التأكد من مجموعات JSON

كثيرًا ما يُرجع مسارك استجابة JSON تحتوي على عدة عناصر، مثل عدة مستخدمين:

```php
Route::get('/users', function () {
    return User::all();
});
```

في هذه الحالات، يمكننا استخدام التابع `has` من كائن JSON السلس لإجراء تأكيدات على المستخدمين الموجودين في الاستجابة. فمثلًا، لنتأكد من أن استجابة JSON تحتوي على ثلاثة مستخدمين. بعد ذلك سنجري بعض التأكيدات على المستخدم الأول في المجموعة باستخدام التابع `first`. يقبل التابع `first` دالة مغلقة تتلقى كائن JSON آخر قابلًا للتأكيد، يمكننا استخدامه لإجراء تأكيدات على الكائن الأول في مجموعة JSON:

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

وإذا أردت إجراء التأكيدات نفسها على كل عنصر في مجموعة JSON، فيمكنك استخدام التابع `each`:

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
#### تحديد نطاق تأكيدات مجموعات JSON

أحيانًا تُرجع مسارات تطبيقك مجموعات JSON مسندة إلى مفاتيح مسمّاة:

```php
Route::get('/users', function () {
    return [
        'meta' => [...],
        'users' => User::all(),
    ];
});
```

عند اختبار هذه المسارات، يمكنك استخدام التابع `has` للتأكد من عدد العناصر في المجموعة. وإضافة إلى ذلك، يمكنك استخدام التابع `has` لتحديد نطاق سلسلة من التأكيدات:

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

ومع ذلك، وبدلًا من استدعاء التابع `has` مرتين منفصلتين للتأكد من المجموعة `users`، يمكنك إجراء استدعاء واحد تمرّر فيه دالة مغلقة معاملًا ثالثًا. وعند ذلك ستُستدعى الدالة المغلقة تلقائيًا ويُحدَّد نطاقها بالعنصر الأول في المجموعة:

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

قد ترغب فقط في التأكد من أن الخصائص في استجابة JSON من نوع معيّن. يوفّر الصنف `Illuminate\Testing\Fluent\AssertableJson` التابعين `whereType` و`whereAllType` لهذا الغرض بالتحديد:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->whereType('id', 'integer')
        ->whereAllType([
            'users.0.name' => 'string',
            'meta' => 'array'
        ])
);
```

يمكنك تحديد عدة أنواع باستخدام المحرف `|`، أو بتمرير مصفوفة من الأنواع معاملًا ثانيًا إلى التابع `whereType`. وسينجح التأكيد إذا كانت قيمة الاستجابة من أي من الأنواع المدرجة:

```php
$response->assertJson(fn (AssertableJson $json) =>
    $json->whereType('name', 'string|null')
        ->whereType('id', ['string', 'integer'])
);
```

يتعرّف التابعان `whereType` و`whereAllType` على الأنواع التالية: `string` و`integer` و`double` و`boolean` و`array` و`null`.

<a name="testing-file-uploads"></a>
## اختبار رفع الملفات

يوفّر الصنف `Illuminate\Http\UploadedFile` التابع `fake` الذي يمكن استخدامه لتوليد ملفات أو صور وهمية للاختبار. وهذا، مع التابع `fake` في الواجهة الساكنة `Storage`، يبسّط اختبار رفع الملفات كثيرًا. فمثلًا، يمكنك الجمع بين هاتين الميزتين لاختبار نموذج HTML (form) لرفع صورة شخصية بسهولة:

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

وإذا أردت التأكد من أن ملفًا معيّنًا غير موجود، فيمكنك استخدام التابع `assertMissing` الذي توفّره الواجهة الساكنة `Storage`:

```php
Storage::fake('avatars');

// ...

Storage::disk('avatars')->assertMissing('missing.jpg');
```

<a name="fake-file-customization"></a>
#### تخصيص الملفات الوهمية

عند إنشاء الملفات باستخدام التابع `fake` الذي يوفّره الصنف `UploadedFile`، يمكنك تحديد عرض الصورة وارتفاعها وحجمها (بالكيلوبايت) لاختبار قواعد التحقق من الصحة في تطبيقك على نحو أفضل:

```php
UploadedFile::fake()->image('avatar.jpg', $width, $height)->size(100);
```

وإضافة إلى إنشاء الصور، يمكنك إنشاء ملفات من أي نوع آخر باستخدام التابع `create`:

```php
UploadedFile::fake()->create('document.pdf', $sizeInKilobytes);
```

وعند الحاجة، يمكنك تمرير الوسيط `$mimeType` إلى التابع لتحديد نوع MIME الذي ينبغي أن يُرجعه الملف تحديدًا صريحًا:

```php
UploadedFile::fake()->create(
    'document.pdf', $sizeInKilobytes, 'application/pdf'
);
```

<a name="testing-views"></a>
## اختبار العروض

يتيح لك Laravel أيضًا تصيير (render) عرض دون إرسال طلب HTTP محاكى إلى التطبيق. ولتحقيق ذلك، يمكنك استدعاء التابع `view` داخل اختبارك. يقبل التابع `view` اسم العرض ومصفوفة اختيارية من البيانات. ويُرجع التابع نسخة من `Illuminate\Testing\TestView`، التي توفّر عدة توابع لإجراء تأكيدات على محتويات العرض بسهولة:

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

يوفّر الصنف `TestView` توابع التأكيد التالية: `assertSee` و`assertSeeHtml` و`assertSeeHtmlInOrder` و`assertSeeInOrder` و`assertSeeText` و`assertSeeTextInOrder` و`assertDontSee` و`assertDontSeeHtml` و`assertDontSeeText`.

وعند الحاجة، يمكنك الحصول على محتويات العرض الخام المصيَّرة بتحويل نسخة `TestView` إلى سلسلة نصية:

```php
$contents = (string) $this->view('welcome');
```

<a name="sharing-errors"></a>
#### مشاركة الأخطاء

قد تعتمد بعض العروض على أخطاء مشتركة في [حقيبة الأخطاء العامة (error bag) التي يوفّرها Laravel](/docs/{{version}}/validation#quick-displaying-the-validation-errors). ولملء حقيبة الأخطاء برسائل الخطأ، يمكنك استخدام التابع `withViewErrors`:

```php
$view = $this->withViewErrors([
    'name' => ['Please provide a valid name.']
])->view('form');

$view->assertSee('Please provide a valid name.');
```

<a name="rendering-blade-and-components"></a>
### تصيير Blade والمكوّنات

عند الضرورة، يمكنك استخدام التابع `blade` لتقييم سلسلة [Blade](/docs/{{version}}/blade) خام وتصييرها. وكما هو الحال مع التابع `view`، يُرجع التابع `blade` نسخة من `Illuminate\Testing\TestView`:

```php
$view = $this->blade(
    '<x-component :name="$name" />',
    ['name' => 'Taylor']
);

$view->assertSee('Taylor');
```

ويمكنك استخدام التابع `component` لتقييم [مكوّن Blade](/docs/{{version}}/blade#components) وتصييره. يُرجع التابع `component` نسخة من `Illuminate\Testing\TestComponent`:

```php
$view = $this->component(Profile::class, ['name' => 'Taylor']);

$view->assertSee('Taylor');
```

<a name="caching-routes"></a>
## تخزين المسارات مؤقتًا

قبل تشغيل كل اختبار، يهيّئ Laravel نسخة جديدة من التطبيق، بما في ذلك جمع جميع المسارات المعرّفة. وإذا كان في تطبيقاتك ملفات مسارات كثيرة، فقد ترغب في إضافة السمة (trait) `Illuminate\Foundation\Testing\WithCachedRoutes` إلى أصناف الاختبار لديك. في الاختبارات التي تستخدم هذه السمة (trait)، تُبنى المسارات مرة واحدة وتُخزَّن في الذاكرة، أي أن عملية جمع المسارات تُنفَّذ مرة واحدة فقط لجميع اختبارات مجموعتك:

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
## التأكيدات المتاحة

<a name="response-assertions"></a>
### تأكيدات الاستجابة

يوفّر الصنف `Illuminate\Testing\TestResponse` في Laravel مجموعة متنوعة من توابع التأكيد المخصصة التي يمكنك استخدامها عند اختبار تطبيقك. ويمكن الوصول إلى هذه التأكيدات على الاستجابة التي تُرجعها توابع الاختبار `json` و`get` و`post` و`put` و`delete`:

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

التأكد من أن الاستجابة تحمل رمز حالة HTTP للقبول (202):

```php
$response->assertAccepted();
```

<a name="assert-bad-request"></a>
#### assertBadRequest

التأكد من أن الاستجابة تحمل رمز حالة HTTP للطلب الخاطئ (400):

```php
$response->assertBadRequest();
```

<a name="assert-client-error"></a>
#### assertClientError

التأكد من أن الاستجابة تحمل رمز حالة HTTP لخطأ من جهة العميل (>= 400 و< 500):

```php
$response->assertClientError();
```

<a name="assert-conflict"></a>
#### assertConflict

التأكد من أن الاستجابة تحمل رمز حالة HTTP للتعارض (409):

```php
$response->assertConflict();
```

<a name="assert-cookie"></a>
#### assertCookie

التأكد من أن الاستجابة تحتوي على ملف تعريف الارتباط المعطى:

```php
$response->assertCookie($cookieName, $value = null);
```

<a name="assert-cookie-expired"></a>
#### assertCookieExpired

التأكد من أن الاستجابة تحتوي على ملف تعريف الارتباط المعطى وأنه منتهي الصلاحية:

```php
$response->assertCookieExpired($cookieName);
```

<a name="assert-cookie-not-expired"></a>
#### assertCookieNotExpired

التأكد من أن الاستجابة تحتوي على ملف تعريف الارتباط المعطى وأنه غير منتهي الصلاحية:

```php
$response->assertCookieNotExpired($cookieName);
```

<a name="assert-cookie-missing"></a>
#### assertCookieMissing

التأكد من أن الاستجابة لا تحتوي على ملف تعريف الارتباط المعطى:

```php
$response->assertCookieMissing($cookieName);
```

<a name="assert-created"></a>
#### assertCreated

التأكد من أن الاستجابة تحمل رمز حالة HTTP 201:

```php
$response->assertCreated();
```

<a name="assert-dont-see"></a>
#### assertDontSee

التأكد من أن السلسلة النصية المعطاة غير موجودة ضمن الاستجابة التي أرجعها التطبيق. يهرّب هذا التأكيد المحارف (escape) في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`:

```php
$response->assertDontSee($value, $escape = true);
```

<a name="assert-dont-see-html"></a>
#### assertDontSeeHtml

التأكد من أن سلسلة HTML المعطاة غير موجودة ضمن الاستجابة التي أرجعها التطبيق. هذا التأكيد اسم مستعار للتأكيد `assertDontSee` مع ضبط وسيط التهريب على `false`:

```php
$response->assertDontSeeHtml($value);
```

<a name="assert-dont-see-text"></a>
#### assertDontSeeText

التأكد من أن السلسلة النصية المعطاة غير موجودة ضمن نص الاستجابة. يهرّب هذا التأكيد المحارف في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`. وسيمرّر هذا التابع محتوى الاستجابة إلى دالة PHP المسمّاة `strip_tags` قبل إجراء التأكيد:

```php
$response->assertDontSeeText($value, $escape = true);
```

<a name="assert-download"></a>
#### assertDownload

التأكد من أن الاستجابة «تنزيل» (download). ويعني هذا عادةً أن المسار المستدعى الذي أرجع الاستجابة أرجع استجابة `Response::download` أو `BinaryFileResponse` أو `Storage::download`:

```php
$response->assertDownload();
```

وإن شئت، يمكنك التأكد من أن الملف القابل للتنزيل أُسند إليه اسم ملف معيّن:

```php
$response->assertDownload('image.jpg');
```

<a name="assert-exact-json"></a>
#### assertExactJson

التأكد من أن الاستجابة تطابق تمامًا بيانات JSON المعطاة:

```php
$response->assertExactJson(array $data);
```

<a name="assert-exact-json-structure"></a>
#### assertExactJsonStructure

التأكد من أن الاستجابة تطابق تمامًا بنية JSON المعطاة:

```php
$response->assertExactJsonStructure(array $data);
```

هذا التابع صيغة أكثر صرامة من [assertJsonStructure](#assert-json-structure). وعلى خلاف `assertJsonStructure`، سيفشل هذا التابع إذا احتوت الاستجابة على أي مفاتيح غير مدرجة صراحةً في بنية JSON المتوقعة.

<a name="assert-failed-dependency"></a>
#### assertFailedDependency

التأكد من أن الاستجابة تحمل رمز حالة HTTP لفشل التبعية (424):

```php
$response->assertFailedDependency();
```

<a name="assert-forbidden"></a>
#### assertForbidden

التأكد من أن الاستجابة تحمل رمز حالة HTTP للوصول المحظور (403):

```php
$response->assertForbidden();
```

<a name="assert-found"></a>
#### assertFound

التأكد من أن الاستجابة تحمل رمز حالة HTTP «عُثر عليه» (302):

```php
$response->assertFound();
```

<a name="assert-gone"></a>
#### assertGone

التأكد من أن الاستجابة تحمل رمز حالة HTTP للمورد المحذوف نهائيًا (410):

```php
$response->assertGone();
```

<a name="assert-header"></a>
#### assertHeader

التأكد من أن الترويسة والقيمة المعطاتين موجودتان في الاستجابة:

```php
$response->assertHeader($headerName, $value = null);
```

<a name="assert-header-contains"></a>
#### assertHeaderContains

التأكد من أن الترويسة المعطاة تحتوي على قيمة جزئية (substring) معطاة:

```php
$response->assertHeaderContains($headerName, $value);
```

<a name="assert-header-missing"></a>
#### assertHeaderMissing

التأكد من أن الترويسة المعطاة غير موجودة في الاستجابة:

```php
$response->assertHeaderMissing($headerName);
```

<a name="assert-internal-server-error"></a>
#### assertInternalServerError

التأكد من أن الاستجابة تحمل رمز حالة HTTP «خطأ داخلي في الخادم» (500):

```php
$response->assertInternalServerError();
```

<a name="assert-json"></a>
#### assertJson

التأكد من أن الاستجابة تحتوي على بيانات JSON المعطاة:

```php
$response->assertJson(array $data, $strict = false);
```

يحوّل التابع `assertJson` الاستجابة إلى مصفوفة ليتحقق من وجود المصفوفة المعطاة داخل استجابة JSON التي أرجعها التطبيق. وبذلك، إذا كانت هناك خصائص أخرى في استجابة JSON، فسيظل هذا الاختبار ينجح ما دام المقطع المعطى موجودًا.

<a name="assert-json-count"></a>
#### assertJsonCount

التأكد من أن JSON الاستجابة يحتوي عند المفتاح المعطى على مصفوفة بعدد العناصر المتوقع:

```php
$response->assertJsonCount($count, $key = null);
```

<a name="assert-json-fragment"></a>
#### assertJsonFragment

التأكد من أن الاستجابة تحتوي على بيانات JSON المعطاة في أي موضع منها:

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

التأكد من أن JSON الاستجابة مصفوفة:

```php
$response->assertJsonIsArray();
```

<a name="assert-json-is-object"></a>
#### assertJsonIsObject

التأكد من أن JSON الاستجابة كائن:

```php
$response->assertJsonIsObject();
```

<a name="assert-json-missing"></a>
#### assertJsonMissing

التأكد من أن الاستجابة لا تحتوي على بيانات JSON المعطاة:

```php
$response->assertJsonMissing(array $data);
```

<a name="assert-json-missing-exact"></a>
#### assertJsonMissingExact

التأكد من أن الاستجابة لا تحتوي على بيانات JSON المعطاة بتطابق تام:

```php
$response->assertJsonMissingExact(array $data);
```

<a name="assert-json-missing-validation-errors"></a>
#### assertJsonMissingValidationErrors

التأكد من أن الاستجابة لا تحتوي على أخطاء تحقق من الصحة بصيغة JSON للمفاتيح المعطاة:

```php
$response->assertJsonMissingValidationErrors($keys);
```

> [!NOTE]
> يمكن استخدام التابع الأعمّ [assertValid](#assert-valid) للتأكد من أن الاستجابة لا تحتوي على أخطاء تحقق من الصحة أُرجعت بصيغة JSON، **ومن** أنه لم تُخزَّن أي أخطاء بوصفها بيانات ومضة (flash) في الجلسة.

<a name="assert-json-path"></a>
#### assertJsonPath

التأكد من أن الاستجابة تحتوي على البيانات المعطاة عند المسار المحدد:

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

فيمكنك التأكد من أن الخاصية `name` في الكائن `user` تطابق قيمة معطاة على النحو التالي:

```php
$response->assertJsonPath('user.name', 'Steve Schoger');
```

<a name="assert-json-paths"></a>
#### assertJsonPaths

التأكد من أن الاستجابة تحتوي على البيانات المعطاة عند المسارات المحددة:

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

التأكد من أن الاستجابة لا تحتوي على المسار المعطى:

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

فيمكنك التأكد من أنها لا تحتوي على الخاصية `email` في الكائن `user`:

```php
$response->assertJsonMissingPath('user.email');
```

<a name="assert-json-missing-paths"></a>
#### assertJsonMissingPaths

التأكد من أن الاستجابة لا تحتوي على المسارات المعطاة:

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

التأكد من أن الاستجابة تحمل بنية JSON معطاة:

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

أحيانًا قد تحتوي استجابات JSON التي يُرجعها تطبيقك على مصفوفات من الكائنات:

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

التأكد من أن الاستجابة تحتوي على أخطاء التحقق من الصحة بصيغة JSON المعطاة للمفاتيح المعطاة. ينبغي استخدام هذا التابع عند التأكد من استجابات تُرجَع فيها أخطاء التحقق من الصحة ببنية JSON بدلًا من تخزينها بوصفها بيانات ومضة في الجلسة:

```php
$response->assertJsonValidationErrors(array $data, $responseKey = 'errors');
```

> [!NOTE]
> يمكن استخدام التابع الأعمّ [assertInvalid](#assert-invalid) للتأكد من أن الاستجابة تحتوي على أخطاء تحقق من الصحة أُرجعت بصيغة JSON **أو** من أن أخطاء خُزّنت بوصفها بيانات ومضة في الجلسة.

<a name="assert-json-validation-error-for"></a>
#### assertJsonValidationErrorFor

التأكد من أن الاستجابة تحتوي على أي أخطاء تحقق من الصحة بصيغة JSON للمفتاح المعطى:

```php
$response->assertJsonValidationErrorFor(string $key, $responseKey = 'errors');
```

<a name="assert-method-not-allowed"></a>
#### assertMethodNotAllowed

التأكد من أن الاستجابة تحمل رمز حالة HTTP لفعل HTTP غير المسموح به (405):

```php
$response->assertMethodNotAllowed();
```

<a name="assert-moved-permanently"></a>
#### assertMovedPermanently

التأكد من أن الاستجابة تحمل رمز حالة HTTP للنقل الدائم (301):

```php
$response->assertMovedPermanently();
```

<a name="assert-location"></a>
#### assertLocation

التأكد من أن الاستجابة تحتوي على قيمة URI المعطاة في الترويسة `Location`:

```php
$response->assertLocation($uri);
```

<a name="assert-content"></a>
#### assertContent

التأكد من أن السلسلة النصية المعطاة تطابق محتوى الاستجابة:

```php
$response->assertContent($value);
```

<a name="assert-no-content"></a>
#### assertNoContent

التأكد من أن الاستجابة تحمل رمز حالة HTTP المعطى ولا تحتوي على محتوى:

```php
$response->assertNoContent($status = 204);
```

<a name="assert-streamed"></a>
#### assertStreamed

التأكد من أن الاستجابة كانت استجابة متدفقة (streamed):

```php
$response->assertStreamed();
```

<a name="assert-not-streamed"></a>
#### assertNotStreamed

التأكد من أن الاستجابة لم تكن استجابة متدفقة:

```php
$response->assertNotStreamed();
```

<a name="assert-streamed-content"></a>
#### assertStreamedContent

التأكد من أن السلسلة النصية المعطاة تطابق محتوى الاستجابة المتدفقة:

```php
$response->assertStreamedContent($value);
```

<a name="assert-streamed-json-content"></a>
#### assertStreamedJsonContent

التأكد من أن البيانات المعطاة تطابق محتوى استجابة JSON المتدفقة:

```php
$response->assertStreamedJsonContent($value);
```

<a name="assert-not-found"></a>
#### assertNotFound

التأكد من أن الاستجابة تحمل رمز حالة HTTP لعدم العثور (404):

```php
$response->assertNotFound();
```

<a name="assert-ok"></a>
#### assertOk

التأكد من أن الاستجابة تحمل رمز حالة HTTP 200:

```php
$response->assertOk();
```

<a name="assert-payment-required"></a>
#### assertPaymentRequired

التأكد من أن الاستجابة تحمل رمز حالة HTTP للدفع المطلوب (402):

```php
$response->assertPaymentRequired();
```

<a name="assert-plain-cookie"></a>
#### assertPlainCookie

التأكد من أن الاستجابة تحتوي على ملف تعريف الارتباط المعطى غير المشفّر:

```php
$response->assertPlainCookie($cookieName, $value = null);
```

<a name="assert-redirect"></a>
#### assertRedirect

التأكد من أن الاستجابة إعادة توجيه إلى URI المعطى:

```php
$response->assertRedirect($uri = null);
```

<a name="assert-redirect-back"></a>
#### assertRedirectBack

التأكد من أن الاستجابة تعيد التوجيه إلى الصفحة السابقة:

```php
$response->assertRedirectBack();
```

<a name="assert-redirect-back-with-errors"></a>
#### assertRedirectBackWithErrors

التأكد من أن الاستجابة تعيد التوجيه إلى الصفحة السابقة وأن [الجلسة تحتوي على الأخطاء المعطاة](#assert-session-has-errors):

```php
$response->assertRedirectBackWithErrors(
    array $keys = [], $format = null, $errorBag = 'default'
);
```

<a name="assert-redirect-back-without-errors"></a>
#### assertRedirectBackWithoutErrors

التأكد من أن الاستجابة تعيد التوجيه إلى الصفحة السابقة وأن الجلسة لا تحتوي على أي رسائل خطأ:

```php
$response->assertRedirectBackWithoutErrors();
```

<a name="assert-redirect-contains"></a>
#### assertRedirectContains

التأكد من أن الاستجابة تعيد التوجيه إلى URI يحتوي على السلسلة النصية المعطاة:

```php
$response->assertRedirectContains($string);
```

<a name="assert-redirect-to-action"></a>
#### assertRedirectToAction

التأكد من أن الاستجابة إعادة توجيه إلى [إجراء المتحكّم (controller action)](/docs/{{version}}/controllers) المعطى:

```php
$response->assertRedirectToAction($name, parameters: []);
```

<a name="assert-redirect-to-route"></a>
#### assertRedirectToRoute

التأكد من أن الاستجابة إعادة توجيه إلى [المسار المسمّى (named route)](/docs/{{version}}/routing#named-routes) المعطى:

```php
$response->assertRedirectToRoute($name, $parameters = []);
```

<a name="assert-redirect-to-signed-route"></a>
#### assertRedirectToSignedRoute

التأكد من أن الاستجابة إعادة توجيه إلى [المسار الموقّع (signed route)](/docs/{{version}}/urls#signed-urls) المعطى:

```php
$response->assertRedirectToSignedRoute($name = null, $parameters = []);
```

<a name="assert-request-timeout"></a>
#### assertRequestTimeout

التأكد من أن الاستجابة تحمل رمز حالة HTTP لانتهاء مهلة الطلب (408):

```php
$response->assertRequestTimeout();
```

<a name="assert-see"></a>
#### assertSee

التأكد من أن السلسلة النصية المعطاة موجودة ضمن الاستجابة. يهرّب هذا التأكيد المحارف في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`:

```php
$response->assertSee($value, $escape = true);
```

<a name="assert-see-html"></a>
#### assertSeeHtml

التأكد من أن سلسلة HTML المعطاة أو مصفوفة سلاسل HTML موجودة ضمن الاستجابة. هذا التأكيد اسم مستعار للتأكيد `assertSee` مع ضبط وسيط التهريب على `false`:

```php
$response->assertSeeHtml($value);
```

<a name="assert-see-html-in-order"></a>
#### assertSeeHtmlInOrder

التأكد من أن سلاسل HTML المعطاة موجودة ضمن الاستجابة بالترتيب نفسه. هذا التأكيد اسم مستعار للتأكيد `assertSeeInOrder` مع ضبط وسيط التهريب على `false`:

```php
$response->assertSeeHtmlInOrder(array $values);
```

<a name="assert-see-in-order"></a>
#### assertSeeInOrder

التأكد من أن السلاسل النصية المعطاة موجودة ضمن الاستجابة بالترتيب نفسه. يهرّب هذا التأكيد المحارف في السلاسل المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`:

```php
$response->assertSeeInOrder(array $values, $escape = true);
```

<a name="assert-see-text"></a>
#### assertSeeText

التأكد من أن السلسلة النصية المعطاة موجودة ضمن نص الاستجابة. يهرّب هذا التأكيد المحارف في السلسلة المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`. وسيُمرَّر محتوى الاستجابة إلى دالة PHP المسمّاة `strip_tags` قبل إجراء التأكيد:

```php
$response->assertSeeText($value, $escape = true);
```

<a name="assert-see-text-in-order"></a>
#### assertSeeTextInOrder

التأكد من أن السلاسل النصية المعطاة موجودة ضمن نص الاستجابة بالترتيب نفسه. يهرّب هذا التأكيد المحارف في السلاسل المعطاة تلقائيًا ما لم تمرّر وسيطًا ثانيًا بالقيمة `false`. وسيُمرَّر محتوى الاستجابة إلى دالة PHP المسمّاة `strip_tags` قبل إجراء التأكيد:

```php
$response->assertSeeTextInOrder(array $values, $escape = true);
```

<a name="assert-server-error"></a>
#### assertServerError

التأكد من أن الاستجابة تحمل رمز حالة HTTP لخطأ من جهة الخادم (>= 500 و< 600):

```php
$response->assertServerError();
```

<a name="assert-service-unavailable"></a>
#### assertServiceUnavailable

التأكد من أن الاستجابة تحمل رمز حالة HTTP «الخدمة غير متاحة» (503):

```php
$response->assertServiceUnavailable();
```

<a name="assert-session-has"></a>
#### assertSessionHas

التأكد من أن الجلسة تحتوي على جزء البيانات المعطى:

```php
$response->assertSessionHas($key, $value = null);
```

وعند الحاجة، يمكن تمرير دالة مغلقة وسيطًا ثانيًا إلى التابع `assertSessionHas`. وسينجح التأكيد إذا أرجعت الدالة المغلقة القيمة `true`:

```php
$response->assertSessionHas($key, function (User $value) {
    return $value->name === 'Taylor Otwell';
});
```

<a name="assert-session-has-input"></a>
#### assertSessionHasInput

التأكد من أن الجلسة تحتوي على قيمة معطاة في [مصفوفة المدخلات المخزّنة بوصفها بيانات ومضة (flashed input)](/docs/{{version}}/responses#redirecting-with-flashed-session-data):

```php
$response->assertSessionHasInput($key, $value = null);
```

وعند الحاجة، يمكن تمرير دالة مغلقة وسيطًا ثانيًا إلى التابع `assertSessionHasInput`. وسينجح التأكيد إذا أرجعت الدالة المغلقة القيمة `true`:

```php
use Illuminate\Support\Facades\Crypt;

$response->assertSessionHasInput($key, function (string $value) {
    return Crypt::decryptString($value) === 'secret';
});
```

<a name="assert-session-has-all"></a>
#### assertSessionHasAll

التأكد من أن الجلسة تحتوي على مصفوفة معطاة من أزواج المفتاح / القيمة:

```php
$response->assertSessionHasAll(array $data);
```

فمثلًا، إذا كانت جلسة تطبيقك تحتوي على المفتاحين `name` و`status`، فيمكنك التأكد من وجودهما ومن أن لهما القيمتين المحددتين على النحو التالي:

```php
$response->assertSessionHasAll([
    'name' => 'Taylor Otwell',
    'status' => 'active',
]);
```

<a name="assert-session-has-errors"></a>
#### assertSessionHasErrors

التأكد من أن الجلسة تحتوي على خطأ للمفاتيح `$keys` المعطاة. وإذا كانت `$keys` مصفوفة ترابطية، فالتأكد من أن الجلسة تحتوي على رسالة خطأ محددة (القيمة) لكل حقل (المفتاح). ينبغي استخدام هذا التابع عند اختبار المسارات التي تخزّن أخطاء التحقق من الصحة في الجلسة بوصفها بيانات ومضة بدلًا من إرجاعها ببنية JSON:

```php
$response->assertSessionHasErrors(
    array $keys = [], $format = null, $errorBag = 'default'
);
```

فمثلًا، للتأكد من أن الحقلين `name` و`email` لهما رسائل أخطاء تحقق من الصحة خُزّنت في الجلسة بوصفها بيانات ومضة، يمكنك استدعاء التابع `assertSessionHasErrors` على النحو التالي:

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
> يمكن استخدام التابع الأعمّ [assertInvalid](#assert-invalid) للتأكد من أن الاستجابة تحتوي على أخطاء تحقق من الصحة أُرجعت بصيغة JSON **أو** من أن أخطاء خُزّنت بوصفها بيانات ومضة في الجلسة.

<a name="assert-session-has-errors-in"></a>
#### assertSessionHasErrorsIn

التأكد من أن الجلسة تحتوي على خطأ للمفاتيح `$keys` المعطاة داخل [حقيبة أخطاء (error bag)](/docs/{{version}}/validation#named-error-bags) محددة. وإذا كانت `$keys` مصفوفة ترابطية، فالتأكد من أن الجلسة تحتوي على رسالة خطأ محددة (القيمة) لكل حقل (المفتاح) داخل حقيبة الأخطاء:

```php
$response->assertSessionHasErrorsIn($errorBag, $keys = [], $format = null);
```

<a name="assert-session-has-no-errors"></a>
#### assertSessionHasNoErrors

التأكد من أن الجلسة لا تحتوي على أي أخطاء تحقق من الصحة:

```php
$response->assertSessionHasNoErrors();
```

<a name="assert-session-doesnt-have-errors"></a>
#### assertSessionDoesntHaveErrors

التأكد من أن الجلسة لا تحتوي على أخطاء تحقق من الصحة للمفاتيح المعطاة:

```php
$response->assertSessionDoesntHaveErrors($keys = [], $format = null, $errorBag = 'default');
```

> [!NOTE]
> يمكن استخدام التابع الأعمّ [assertValid](#assert-valid) للتأكد من أن الاستجابة لا تحتوي على أخطاء تحقق من الصحة أُرجعت بصيغة JSON، **ومن** أنه لم تُخزَّن أي أخطاء بوصفها بيانات ومضة في الجلسة.

<a name="assert-session-missing"></a>
#### assertSessionMissing

التأكد من أن الجلسة لا تحتوي على المفتاح المعطى:

```php
$response->assertSessionMissing($key);
```

<a name="assert-session-missing-input"></a>
#### assertSessionMissingInput

التأكد من أن الجلسة تخلو من مفتاح المدخلات المعطى في مصفوفة المدخلات المخزّنة بوصفها بيانات ومضة:

```php
$response->assertSessionMissingInput($key);
```

<a name="assert-status"></a>
#### assertStatus

التأكد من أن الاستجابة تحمل رمز حالة HTTP معطى:

```php
$response->assertStatus($code);
```

<a name="assert-successful"></a>
#### assertSuccessful

التأكد من أن الاستجابة تحمل رمز حالة HTTP للنجاح (>= 200 و< 300):

```php
$response->assertSuccessful();
```

<a name="assert-too-many-requests"></a>
#### assertTooManyRequests

التأكد من أن الاستجابة تحمل رمز حالة HTTP لكثرة الطلبات (429):

```php
$response->assertTooManyRequests();
```

<a name="assert-unauthorized"></a>
#### assertUnauthorized

التأكد من أن الاستجابة تحمل رمز حالة HTTP للوصول غير المصرّح به (401):

```php
$response->assertUnauthorized();
```

<a name="assert-unprocessable"></a>
#### assertUnprocessable

التأكد من أن الاستجابة تحمل رمز حالة HTTP للكيان الذي تتعذّر معالجته (422):

```php
$response->assertUnprocessable();
```

<a name="assert-unsupported-media-type"></a>
#### assertUnsupportedMediaType

التأكد من أن الاستجابة تحمل رمز حالة HTTP لنوع ملفات الوسائط (media) غير المدعوم (415):

```php
$response->assertUnsupportedMediaType();
```

<a name="assert-valid"></a>
#### assertValid

التأكد من أن الاستجابة لا تحتوي على أخطاء تحقق من الصحة للمفاتيح المعطاة. يمكن استخدام هذا التابع للتأكد من استجابات تُرجَع فيها أخطاء التحقق من الصحة ببنية JSON، أو تُخزَّن فيها بوصفها بيانات ومضة في الجلسة:

```php
// Assert that no validation errors are present...
$response->assertValid();

// Assert that the given keys do not have validation errors...
$response->assertValid(['name', 'email']);
```

<a name="assert-invalid"></a>
#### assertInvalid

التأكد من أن الاستجابة تحتوي على أخطاء تحقق من الصحة للمفاتيح المعطاة. يمكن استخدام هذا التابع للتأكد من استجابات تُرجَع فيها أخطاء التحقق من الصحة ببنية JSON، أو تُخزَّن فيها بوصفها بيانات ومضة في الجلسة:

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

وإذا أردت التأكد من أن الحقول المعطاة هي الحقول الوحيدة التي بها أخطاء تحقق من الصحة، فيمكنك استخدام التابع `assertOnlyInvalid`:

```php
$response->assertOnlyInvalid(['name', 'email']);
```

<a name="assert-view-has"></a>
#### assertViewHas

التأكد من أن عرض الاستجابة يحتوي على جزء البيانات المعطى:

```php
$response->assertViewHas($key, $value = null);
```

يتيح لك تمرير دالة مغلقة وسيطًا ثانيًا إلى التابع `assertViewHas` فحص جزء معيّن من بيانات العرض وإجراء تأكيدات عليه:

```php
$response->assertViewHas('user', function (User $user) {
    return $user->name === 'Taylor';
});
```

وإضافة إلى ذلك، يمكن الوصول إلى بيانات العرض كأنها متغيرات مصفوفة على الاستجابة، مما يتيح لك فحصها بسهولة:

```php tab=Pest
expect($response['name'])->toBe('Taylor');
```

```php tab=PHPUnit
$this->assertEquals('Taylor', $response['name']);
```

<a name="assert-view-has-all"></a>
#### assertViewHasAll

التأكد من أن عرض الاستجابة يحتوي على قائمة بيانات معطاة:

```php
$response->assertViewHasAll(array $data);
```

يمكن استخدام هذا التابع للتأكد فقط من أن العرض يحتوي على بيانات تطابق المفاتيح المعطاة:

```php
$response->assertViewHasAll([
    'name',
    'email',
]);
```

أو يمكنك التأكد من أن بيانات العرض موجودة وأن لها قيمًا محددة:

```php
$response->assertViewHasAll([
    'name' => 'Taylor Otwell',
    'email' => 'taylor@example.com,',
]);
```

<a name="assert-view-is"></a>
#### assertViewIs

التأكد من أن المسار أرجع العرض المعطى:

```php
$response->assertViewIs($value);
```

<a name="assert-view-missing"></a>
#### assertViewMissing

التأكد من أن مفتاح البيانات المعطى لم يُتَح للعرض الذي أرجعته استجابة التطبيق:

```php
$response->assertViewMissing($key);
```

<a name="authentication-assertions"></a>
### تأكيدات المصادقة

يوفّر Laravel أيضًا مجموعة متنوعة من التأكيدات المتعلقة بالمصادقة التي يمكنك استخدامها في اختبارات الميزات في تطبيقك. لاحظ أن هذه التوابع تُستدعى على صنف الاختبار نفسه، وليس على نسخة `Illuminate\Testing\TestResponse` التي تُرجعها توابع مثل `get` و`post`.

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
## تأكيدات التحقق من الصحة

يوفّر Laravel تأكيدين أساسيين متعلقين بالتحقق من الصحة يمكنك استخدامهما للتأكد من أن البيانات المقدَّمة في طلبك كانت صحيحة أو غير صحيحة.

<a name="validation-assert-valid"></a>
#### assertValid

التأكد من أن الاستجابة لا تحتوي على أخطاء تحقق من الصحة للمفاتيح المعطاة. يمكن استخدام هذا التابع للتأكد من استجابات تُرجَع فيها أخطاء التحقق من الصحة ببنية JSON، أو تُخزَّن فيها بوصفها بيانات ومضة في الجلسة:

```php
// Assert that no validation errors are present...
$response->assertValid();

// Assert that the given keys do not have validation errors...
$response->assertValid(['name', 'email']);
```

<a name="validation-assert-invalid"></a>
#### assertInvalid

التأكد من أن الاستجابة تحتوي على أخطاء تحقق من الصحة للمفاتيح المعطاة. يمكن استخدام هذا التابع للتأكد من استجابات تُرجَع فيها أخطاء التحقق من الصحة ببنية JSON، أو تُخزَّن فيها بوصفها بيانات ومضة في الجلسة:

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
