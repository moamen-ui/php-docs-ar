# اختبارات سطر الأوامر

- [مقدمة](#introduction)
- [توقعات النجاح والفشل](#success-failure-expectations)
- [توقعات المدخلات والمخرجات](#input-output-expectations)
- [أحداث سطر الأوامر](#console-events)

<a name="introduction"></a>
## مقدمة

بالإضافة إلى تبسيط اختبارات HTTP، يوفّر Laravel واجهة برمجية بسيطة لاختبار [أوامر سطر الأوامر المخصصة](/docs/{{version}}/artisan) في تطبيقك.

<a name="success-failure-expectations"></a>
## توقعات النجاح والفشل

لنبدأ باستكشاف كيفية كتابة التأكيدات (assertions) المتعلقة برمز الخروج لأمر Artisan. لتحقيق ذلك، سنستخدم التابع `artisan` لاستدعاء أمر Artisan من داخل الاختبار. ثم سنستخدم التابع `assertExitCode` للتأكد من أن الأمر انتهى برمز الخروج المحدد:

```php tab=Pest
test('console command', function () {
    $this->artisan('inspire')->assertExitCode(0);
});
```

```php tab=PHPUnit
/**
 * Test a console command.
 */
public function test_console_command(): void
{
    $this->artisan('inspire')->assertExitCode(0);
}
```

يمكنك استخدام التابع `assertNotExitCode` للتأكد من أن الأمر لم ينتهِ برمز خروج معيّن:

```php
$this->artisan('inspire')->assertNotExitCode(1);
```

بطبيعة الحال، تنتهي أوامر الطرفية جميعها عادةً برمز الحالة `0` عند نجاحها، وبرمز غير صفري عند فشلها. لذلك، وتسهيلًا عليك، يمكنك استخدام التأكيدين `assertSuccessful` و`assertFailed` للتأكد من أن الأمر انتهى برمز خروج ناجح أو غير ناجح:

```php
$this->artisan('inspire')->assertSuccessful();

$this->artisan('inspire')->assertFailed();
```

<a name="input-output-expectations"></a>
## توقعات المدخلات والمخرجات

يتيح لك Laravel محاكاة (mock) مدخلات المستخدم لأوامر سطر الأوامر بسهولة باستخدام التابع `expectsQuestion`. كما يمكنك تحديد رمز الخروج والنص الذي تتوقع أن يُخرجه الأمر باستخدام التابعين `assertExitCode` و`expectsOutput`. فعلى سبيل المثال، لنفترض أن لديك أمر سطر الأوامر التالي:

```php
Artisan::command('question', function () {
    $name = $this->ask('What is your name?');

    $language = $this->choice('Which language do you prefer?', [
        'PHP',
        'Ruby',
        'Python',
    ]);

    $this->line('Your name is '.$name.' and you prefer '.$language.'.');
});
```

يمكنك اختبار هذا الأمر بالاختبار التالي:

```php tab=Pest
test('console command', function () {
    $this->artisan('question')
        ->expectsQuestion('What is your name?', 'Taylor Otwell')
        ->expectsQuestion('Which language do you prefer?', 'PHP')
        ->expectsOutput('Your name is Taylor Otwell and you prefer PHP.')
        ->doesntExpectOutput('Your name is Taylor Otwell and you prefer Ruby.')
        ->assertExitCode(0);
});
```

```php tab=PHPUnit
/**
 * Test a console command.
 */
public function test_console_command(): void
{
    $this->artisan('question')
        ->expectsQuestion('What is your name?', 'Taylor Otwell')
        ->expectsQuestion('Which language do you prefer?', 'PHP')
        ->expectsOutput('Your name is Taylor Otwell and you prefer PHP.')
        ->doesntExpectOutput('Your name is Taylor Otwell and you prefer Ruby.')
        ->assertExitCode(0);
}
```

إذا كنت تستخدم إحدى الدالتين `search` و`multisearch` المتوفرتين في [Laravel Prompts](/docs/{{version}}/prompts)، فيمكنك استخدام التأكيد `expectsSearch` لمحاكاة مدخلات المستخدم ونتائج البحث والعنصر المختار:

```php tab=Pest
test('console command', function () {
    $this->artisan('example')
        ->expectsSearch('What is your name?', search: 'Tay', answers: [
            'Taylor Otwell',
            'Taylor Swift',
            'Darian Taylor'
        ], answer: 'Taylor Otwell')
        ->assertExitCode(0);
});
```

```php tab=PHPUnit
/**
 * Test a console command.
 */
public function test_console_command(): void
{
    $this->artisan('example')
        ->expectsSearch('What is your name?', search: 'Tay', answers: [
            'Taylor Otwell',
            'Taylor Swift',
            'Darian Taylor'
        ], answer: 'Taylor Otwell')
        ->assertExitCode(0);
}
```

ويمكنك أيضًا التأكد من أن أمر سطر الأوامر لا يُخرج أي نص باستخدام التابع `doesntExpectOutput`:

```php tab=Pest
test('console command', function () {
    $this->artisan('example')
        ->doesntExpectOutput()
        ->assertExitCode(0);
});
```

```php tab=PHPUnit
/**
 * Test a console command.
 */
public function test_console_command(): void
{
    $this->artisan('example')
        ->doesntExpectOutput()
        ->assertExitCode(0);
}
```

يمكن استخدام التابعين `expectsOutputToContain` و`doesntExpectOutputToContain` لكتابة تأكيدات على جزء من المخرجات:

```php tab=Pest
test('console command', function () {
    $this->artisan('example')
        ->expectsOutputToContain('Taylor')
        ->assertExitCode(0);
});
```

```php tab=PHPUnit
/**
 * Test a console command.
 */
public function test_console_command(): void
{
    $this->artisan('example')
        ->expectsOutputToContain('Taylor')
        ->assertExitCode(0);
}
```

<a name="confirmation-expectations"></a>
#### توقعات أسئلة التأكيد

عند كتابة أمر ينتظر تأكيدًا على شكل إجابة بـ«نعم» أو «لا»، يمكنك استخدام التابع `expectsConfirmation`:

```php
$this->artisan('module:import')
    ->expectsConfirmation('Do you really wish to run this command?', 'no')
    ->assertExitCode(1);
```

<a name="table-expectations"></a>
#### توقعات الجداول

إذا كان أمرك يعرض جدول معلومات باستخدام التابع `table` في Artisan، فقد يكون من المرهق كتابة توقعات المخرجات للجدول بأكمله. بدلًا من ذلك، يمكنك استخدام التابع `expectsTable`. يقبل هذا التابع ترويسات الجدول وسيطًا أول، وبيانات الجدول وسيطًا ثانيًا:

```php
$this->artisan('users:all')
    ->expectsTable([
        'ID',
        'Email',
    ], [
        [1, 'taylor@example.com'],
        [2, 'abigail@example.com'],
    ]);
```

<a name="console-events"></a>
## أحداث سطر الأوامر

افتراضيًا، لا يُطلق الحدثان `Illuminate\Console\Events\CommandStarting` و`Illuminate\Console\Events\CommandFinished` أثناء تشغيل اختبارات تطبيقك. لكن يمكنك تفعيلهما لصنف اختبار معيّن بإضافة السمة (trait) `Illuminate\Foundation\Testing\WithConsoleEvents` إلى الصنف:

```php tab=Pest
<?php

use Illuminate\Foundation\Testing\WithConsoleEvents;

pest()->use(WithConsoleEvents::class);

// ...
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\WithConsoleEvents;
use Tests\TestCase;

class ConsoleEventTest extends TestCase
{
    use WithConsoleEvents;

    // ...
}
```
