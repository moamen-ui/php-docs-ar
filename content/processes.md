# العمليات

- [مقدمة](#introduction)
- [استدعاء العمليات](#invoking-processes)
    - [خيارات العملية](#process-options)
    - [مخرجات العملية](#process-output)
    - [خطوط الأنابيب](#process-pipelines)
- [العمليات غير المتزامنة](#asynchronous-processes)
    - [معرّفات العمليات والإشارات](#process-ids-and-signals)
    - [مخرجات العمليات غير المتزامنة](#asynchronous-process-output)
    - [الـ timeouts للعمليات غير المتزامنة](#asynchronous-process-timeouts)
- [تشغيل العمليات بالتزامن](#concurrent-processes)
    - [تسمية عمليات المجمّع](#naming-pool-processes)
    - [معرّفات عمليات المجمّع وإشاراتها](#pool-process-ids-and-signals)
- [الاختبار](#testing)
    - [عمل fake للعمليات](#faking-processes)
    - [عمل fake لعمليات محددة](#faking-specific-processes)
    - [عمل fake لتسلسلات العمليات](#faking-process-sequences)
    - [عمل fake لدورات حياة العمليات غير المتزامنة](#faking-asynchronous-process-lifecycles)
    - [الـ assertions المتاحة](#available-assertions)
    - [منع العمليات الشاردة](#preventing-stray-processes)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel API معبّرًا ومختصرًا فوق [component Symfony Process](https://symfony.com/doc/current/components/process.html)، يتيح لك استدعاء عمليات (processes) خارجية من تطبيق Laravel بسهولة. وتركّز ميزات العمليات في Laravel على أكثر حالات الاستخدام شيوعًا وعلى تجربة مطوّر ممتازة.

<a name="invoking-processes"></a>
## استدعاء العمليات

لاستدعاء عملية، يمكنك استخدام الدالتين `run` و`start` اللتين يوفّرهما الـ facade `Process`. تستدعي الدالة `run` العملية وتنتظر حتى تنتهي من التنفيذ، بينما تُستخدم الدالة `start` لتنفيذ العمليات بشكل غير متزامن (asynchronous). سنتناول الأسلوبين في هذا التوثيق. لنبدأ أولًا باستدعاء عملية متزامنة (synchronous) بسيطة وفحص نتيجتها:

```php
use Illuminate\Support\Facades\Process;

$result = Process::run('ls -la');

return $result->output();
```

وبطبيعة الحال، تتيح النسخة (instance) من `Illuminate\Contracts\Process\ProcessResult` التي تُرجعها الدالة `run` مجموعة من الدوال المفيدة لفحص نتيجة العملية:

```php
$result = Process::run('ls -la');

$result->command();
$result->successful();
$result->failed();
$result->output();
$result->errorOutput();
$result->exitCode();
```

<a name="throwing-exceptions"></a>
#### رمي الاستثناءات

إذا كانت لديك نتيجة عملية وأردت رمي نسخة (instance) من `Illuminate\Process\Exceptions\ProcessFailedException` عندما يكون رمز الخروج (exit code) أكبر من الصفر (أي أن العملية فشلت)، فيمكنك استخدام الدالتين `throw` و`throwIf`. وإذا لم تفشل العملية، فستُرجَع نسخة `ProcessResult`:

```php
$result = Process::run('ls -la')->throw();

$result = Process::run('ls -la')->throwIf($condition);
```

<a name="process-options"></a>
### خيارات العملية

قد تحتاج بالطبع إلى تخصيص سلوك العملية قبل استدعائها. ولحسن الحظ، يتيح لك Laravel ضبط عدة جوانب في العملية، مثل مجلد العمل والـ timeout ومتغيرات البيئة (environment variable).

<a name="working-directory-path"></a>
#### مسار مجلد العمل

يمكنك استخدام الدالة `path` لتحديد مجلد العمل الخاص بالعملية. وإذا لم تُستدعَ هذه الدالة، فسترث العملية مجلد العمل الخاص بسكربت PHP الذي يعمل حاليًا:

```php
$result = Process::path(__DIR__)->run('ls -la');
```

<a name="input"></a>
#### المدخلات

يمكنك تمرير مدخلات عبر «الدخل القياسي» (standard input) للعملية باستخدام الدالة `input`:

```php
$result = Process::input('Hello World')->run('cat');
```

<a name="timeouts"></a>
#### الـ timeouts

افتراضيًا، سترمي العمليات نسخة (instance) من `Illuminate\Process\Exceptions\ProcessTimedOutException` بعد تنفيذ يتجاوز 60 ثانية. ومع ذلك، يمكنك تخصيص هذا السلوك عبر الدالة `timeout`:

```php
$result = Process::timeout(120)->run('bash import.sh');
```

كما تقبل الدالتان `timeout` و`idleTimeout` نسخًا من `CarbonInterval`:

```php
use function Illuminate\Support\minutes;

$result = Process::timeout(minutes(2))->run('bash import.sh');
```

أو، إذا أردت تعطيل الـ timeout الخاص بالعملية بالكامل، فيمكنك استدعاء الدالة `forever`:

```php
$result = Process::forever()->run('bash import.sh');
```

ويمكن استخدام الدالة `idleTimeout` لتحديد أقصى عدد من الثواني يمكن أن تعمل فيها العملية دون أن تُخرج أي مخرجات:

```php
$result = Process::timeout(60)->idleTimeout(30)->run('bash import.sh');
```

<a name="environment-variables"></a>
#### متغيرات البيئة

يمكنك تمرير متغيرات البيئة (environment variable) إلى العملية عبر الدالة `env`. وسترث العملية المستدعاة أيضًا جميع متغيرات البيئة المعرّفة في نظامك:

```php
$result = Process::forever()
    ->env(['IMPORT_PATH' => __DIR__])
    ->run('bash import.sh');
```

وإذا أردت إزالة متغير بيئة موروث من العملية المستدعاة، فيمكنك إعطاء ذلك المتغير القيمة `false`:

```php
$result = Process::forever()
    ->env(['LOAD_PATH' => false])
    ->run('bash import.sh');
```

<a name="tty-mode"></a>
#### وضع TTY

يمكن استخدام الدالة `tty` لتفعيل وضع TTY للعملية. يربط وضع TTY مدخلات العملية ومخرجاتها بمدخلات برنامجك ومخرجاته، مما يتيح لعمليتك فتح محرر مثل Vim أو Nano بوصفه عملية:

```php
Process::forever()->tty()->run('vim');
```

> [!WARNING]
> وضع TTY غير مدعوم على Windows.

<a name="process-output"></a>
### مخرجات العملية

كما ذكرنا سابقًا، يمكنك الوصول إلى مخرجات العملية باستخدام الدالتين `output` (المخرجات القياسية stdout) و`errorOutput` (مخرجات الأخطاء stderr) في نتيجة العملية:

```php
use Illuminate\Support\Facades\Process;

$result = Process::run('ls -la');

echo $result->output();
echo $result->errorOutput();
```

ومع ذلك، يمكن أيضًا جمع المخرجات لحظة صدورها بتمرير closure وسيطًا (argument) ثانيًا إلى الدالة `run`. يستقبل الـ closure وسيطين: «نوع» المخرجات (`stdout` أو `stderr`) والسلسلة النصية (string) للمخرجات نفسها:

```php
$result = Process::run('ls -la', function (string $type, string $output) {
    echo $output;
});
```

ويوفّر Laravel أيضًا الدالتين `seeInOutput` و`seeInErrorOutput`، وهما وسيلة مريحة لمعرفة ما إذا كانت سلسلة نصية معينة موجودة في مخرجات العملية:

```php
if (Process::run('ls -la')->seeInOutput('laravel')) {
    // ...
}
```

<a name="disabling-process-output"></a>
#### تعطيل مخرجات العملية

إذا كانت عمليتك تكتب كمية كبيرة من المخرجات لا تهمّك، فيمكنك توفير الذاكرة بتعطيل استرجاع المخرجات بالكامل. ولفعل ذلك، استدعِ الدالة `quietly` أثناء بناء العملية:

```php
use Illuminate\Support\Facades\Process;

$result = Process::quietly()->run('bash import.sh');
```

<a name="process-pipelines"></a>
### خطوط الأنابيب

قد ترغب أحيانًا في جعل مخرجات عملية ما مدخلات لعملية أخرى. يُشار إلى هذا غالبًا بـ«تمرير» مخرجات عملية إلى أخرى (piping). وتسهّل الدالة `pipe` التي يوفّرها الـ facade `Process` تحقيق ذلك. تنفّذ الدالة `pipe` العمليات الممرَّرة بشكل متزامن (synchronous)، وتُرجع نتيجة آخر عملية في خط الأنابيب (pipeline):

```php
use Illuminate\Process\Pipe;
use Illuminate\Support\Facades\Process;

$result = Process::pipe(function (Pipe $pipe) {
    $pipe->command('cat example.txt');
    $pipe->command('grep -i "laravel"');
});

if ($result->successful()) {
    // ...
}
```

وإذا لم تكن بحاجة إلى تخصيص العمليات الفردية المكوّنة لخط الأنابيب، فيمكنك ببساطة تمرير مصفوفة (array) من سلاسل الأوامر النصية (string) إلى الدالة `pipe`:

```php
$result = Process::pipe([
    'cat example.txt',
    'grep -i "laravel"',
]);
```

ويمكن جمع مخرجات العملية لحظة صدورها بتمرير closure وسيطًا (argument) ثانيًا إلى الدالة `pipe`. يستقبل الـ closure وسيطين: «نوع» المخرجات (`stdout` أو `stderr`) والسلسلة النصية للمخرجات نفسها:

```php
$result = Process::pipe(function (Pipe $pipe) {
    $pipe->command('cat example.txt');
    $pipe->command('grep -i "laravel"');
}, function (string $type, string $output) {
    echo $output;
});
```

ويتيح لك Laravel أيضًا إسناد مفاتيح نصية إلى كل عملية داخل خط الأنابيب عبر الدالة `as`. وسيُمرَّر هذا المفتاح كذلك إلى closure المخرجات الذي تمرّره إلى الدالة `pipe`، مما يتيح لك معرفة العملية التي تعود إليها المخرجات:

```php
$result = Process::pipe(function (Pipe $pipe) {
    $pipe->as('first')->command('cat example.txt');
    $pipe->as('second')->command('grep -i "laravel"');
}, function (string $type, string $output, string $key) {
    // ...
});
```

<a name="asynchronous-processes"></a>
## العمليات غير المتزامنة

بينما تستدعي الدالة `run` العمليات بشكل متزامن (synchronous)، يمكن استخدام الدالة `start` لاستدعاء عملية بشكل غير متزامن (asynchronous). وهذا يتيح لتطبيقك متابعة تنفيذ مهام أخرى أثناء عمل العملية في الخلفية. وبعد استدعاء العملية، يمكنك استخدام الدالة `running` لمعرفة ما إذا كانت لا تزال تعمل:

```php
$process = Process::timeout(120)->start('bash import.sh');

while ($process->running()) {
    // ...
}

$result = $process->wait();
```

وكما لاحظت، يمكنك استدعاء الدالة `wait` لانتظار انتهاء تنفيذ العملية والحصول على نسخة `ProcessResult`:

```php
$process = Process::timeout(120)->start('bash import.sh');

// ...

$result = $process->wait();
```

<a name="process-ids-and-signals"></a>
### معرّفات العمليات والإشارات

يمكن استخدام الدالة `id` لجلب معرّف العملية (process ID) الذي أسنده نظام التشغيل إلى العملية الجارية:

```php
$process = Process::start('bash import.sh');

return $process->id();
```

ويمكنك استخدام الدالة `signal` لإرسال «إشارة» (signal) إلى العملية الجارية. وتجد قائمة بثوابت الإشارات المعرَّفة مسبقًا في [توثيق PHP](https://www.php.net/manual/en/pcntl.constants.php):

```php
$process->signal(SIGUSR2);
```

<a name="asynchronous-process-output"></a>
### مخرجات العمليات غير المتزامنة

أثناء عمل عملية غير متزامنة (asynchronous)، يمكنك الوصول إلى كامل مخرجاتها الحالية باستخدام الدالتين `output` و`errorOutput`؛ لكن يمكنك استخدام `latestOutput` و`latestErrorOutput` للوصول إلى المخرجات التي صدرت عن العملية منذ آخر مرة جُلبت فيها المخرجات:

```php
$process = Process::timeout(120)->start('bash import.sh');

while ($process->running()) {
    echo $process->latestOutput();
    echo $process->latestErrorOutput();

    sleep(1);
}
```

وكما في الدالة `run`، يمكن أيضًا جمع مخرجات العمليات غير المتزامنة لحظة صدورها بتمرير closure وسيطًا (argument) ثانيًا إلى الدالة `start`. يستقبل الـ closure وسيطين: «نوع» المخرجات (`stdout` أو `stderr`) والسلسلة النصية (string) للمخرجات نفسها:

```php
$process = Process::start('bash import.sh', function (string $type, string $output) {
    echo $output;
});

$result = $process->wait();
```

وبدلًا من الانتظار حتى تنتهي العملية، يمكنك استخدام الدالة `waitUntil` لإيقاف الانتظار بناءً على مخرجات العملية. سيتوقف Laravel عن انتظار انتهاء العملية عندما يُرجع الـ closure الممرَّر إلى الدالة `waitUntil` القيمة `true`:

```php
$process = Process::start('bash import.sh');

$process->waitUntil(function (string $type, string $output) {
    return $output === 'Ready...';
});
```

<a name="asynchronous-process-timeouts"></a>
### الـ timeouts للعمليات غير المتزامنة

أثناء عمل عملية غير متزامنة (asynchronous)، يمكنك التحقق من أنها لم تتجاوز الـ timeout الخاص بها باستخدام الدالة `ensureNotTimedOut`. ترمي هذه الدالة [استثناء (exception) الـ timeout](#timeouts) إذا تجاوزت العملية الـ timeout الخاص بها:

```php
$process = Process::timeout(120)->start('bash import.sh');

while ($process->running()) {
    $process->ensureNotTimedOut();

    // ...

    sleep(1);
}
```

<a name="concurrent-processes"></a>
## تشغيل العمليات بالتزامن

يسهّل Laravel أيضًا إدارة مجمّع (pool) من العمليات غير المتزامنة (asynchronous) التي تعمل بالتزامن (concurrent)، مما يتيح لك تنفيذ مهام كثيرة في آن واحد بسهولة. للبدء، استدعِ الدالة `pool`، التي تقبل closure يستقبل نسخة (instance) من `Illuminate\Process\Pool`.

داخل هذا الـ closure، يمكنك تعريف العمليات التي تنتمي إلى المجمّع. وبعد بدء مجمّع العمليات عبر الدالة `start`، يمكنك الوصول إلى [الـ collection](/docs/{{version}}/collections) الخاص بالعمليات الجارية عبر الدالة `running`:

```php
use Illuminate\Process\Pool;
use Illuminate\Support\Facades\Process;

$pool = Process::pool(function (Pool $pool) {
    $pool->path(__DIR__)->command('bash import-1.sh');
    $pool->path(__DIR__)->command('bash import-2.sh');
    $pool->path(__DIR__)->command('bash import-3.sh');
})->start(function (string $type, string $output, int $key) {
    // ...
});

while ($pool->running()->isNotEmpty()) {
    // ...
}

$results = $pool->wait();
```

وكما ترى، يمكنك انتظار انتهاء تنفيذ جميع عمليات المجمّع واستخراج نتائجها عبر الدالة `wait`. تُرجع الدالة `wait` كائنًا (object) يمكن الوصول إليه كمصفوفة (array)، ويتيح لك الوصول إلى نسخة `ProcessResult` الخاصة بكل عملية في المجمّع عبر مفتاحها:

```php
$results = $pool->wait();

echo $results[0]->output();
```

أو، للتيسير، يمكن استخدام الدالة `concurrently` لبدء مجمّع عمليات غير متزامنة وانتظار نتائجه فورًا. وقد يمنحك هذا صياغة (syntax) معبّرة جدًا عند دمجه مع إمكانية تفكيك المصفوفات (array destructuring) في PHP:

```php
[$first, $second, $third] = Process::concurrently(function (Pool $pool) {
    $pool->path(__DIR__)->command('ls -la');
    $pool->path(app_path())->command('ls -la');
    $pool->path(storage_path())->command('ls -la');
});

echo $first->output();
```

<a name="naming-pool-processes"></a>
### تسمية عمليات المجمّع

الوصول إلى نتائج مجمّع العمليات عبر مفتاح رقمي ليس معبّرًا كثيرًا؛ لذلك يتيح لك Laravel إسناد مفاتيح نصية (string) إلى كل عملية داخل المجمّع عبر الدالة `as`. وسيُمرَّر هذا المفتاح كذلك إلى الـ closure الممرَّر إلى الدالة `start`، مما يتيح لك معرفة العملية التي تعود إليها المخرجات:

```php
$pool = Process::pool(function (Pool $pool) {
    $pool->as('first')->command('bash import-1.sh');
    $pool->as('second')->command('bash import-2.sh');
    $pool->as('third')->command('bash import-3.sh');
})->start(function (string $type, string $output, string $key) {
    // ...
});

$results = $pool->wait();

return $results['first']->output();
```

<a name="pool-process-ids-and-signals"></a>
### معرّفات عمليات المجمّع وإشاراتها

بما أن الدالة `running` في مجمّع العمليات توفّر collection بجميع العمليات المستدعاة داخل المجمّع، فيمكنك بسهولة الوصول إلى معرّفات عمليات المجمّع:

```php
$processIds = $pool->running()->map->id();
```

وللتيسير، يمكنك استدعاء الدالة `signal` على مجمّع العمليات لإرسال إشارة إلى كل عملية داخل المجمّع:

```php
$pool->signal(SIGUSR2);
```

<a name="testing"></a>
## الاختبار

توفّر كثير من خدمات Laravel وظائف تساعدك على كتابة الاختبارات بسهولة وبصياغة معبّرة، وخدمة العمليات في Laravel ليست استثناءً. تتيح لك الدالة `fake` في الـ facade `Process` أن تأمر Laravel بإرجاع نتائج stub / dummy عند استدعاء العمليات.

<a name="faking-processes"></a>
### عمل fake للعمليات

لاستكشاف قدرة Laravel على عمل fake للعمليات، لنتخيّل route يستدعي عملية:

```php
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Route;

Route::get('/import', function () {
    Process::run('bash import.sh');

    return 'Import complete!';
});
```

عند اختبار هذا الـ route، يمكننا أن نأمر Laravel بإرجاع نتيجة عملية fake ناجحة لكل عملية مستدعاة، وذلك باستدعاء الدالة `fake` في الـ facade `Process` دون وسائط (argument). بل يمكننا أيضًا [عمل assertion](#available-assertions) على أن عملية معينة قد «شُغّلت»:

```php tab=Pest
<?php

use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\Process;

test('process is invoked', function () {
    Process::fake();

    $response = $this->get('/import');

    // Simple process assertion...
    Process::assertRan('bash import.sh');

    // Or, inspecting the process configuration...
    Process::assertRan(function (PendingProcess $process, ProcessResult $result) {
        return $process->command === 'bash import.sh' &&
               $process->timeout === 60;
    });
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\Process;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_process_is_invoked(): void
    {
        Process::fake();

        $response = $this->get('/import');

        // Simple process assertion...
        Process::assertRan('bash import.sh');

        // Or, inspecting the process configuration...
        Process::assertRan(function (PendingProcess $process, ProcessResult $result) {
            return $process->command === 'bash import.sh' &&
                   $process->timeout === 60;
        });
    }
}
```

وكما ذكرنا، فإن استدعاء الدالة `fake` في الـ facade `Process` يأمر Laravel بإرجاع نتيجة عملية ناجحة دائمًا دون أي مخرجات. ومع ذلك، يمكنك بسهولة تحديد المخرجات ورمز الخروج للعمليات التي عُمل لها fake باستخدام الدالة `result` في الـ facade `Process`:

```php
Process::fake([
    '*' => Process::result(
        output: 'Test output',
        errorOutput: 'Test error output',
        exitCode: 1,
    ),
]);
```

<a name="faking-specific-processes"></a>
### عمل fake لعمليات محددة

كما لاحظت في مثال سابق، يتيح لك الـ facade `Process` تحديد نتائج fake مختلفة لكل عملية بتمرير مصفوفة (array) إلى الدالة `fake`.

ينبغي أن تمثّل مفاتيح المصفوفة أنماط الأوامر التي تريد عمل fake لها، وقيمها نتائجها المرتبطة بها. ويمكن استخدام المحرف `*` كمحرف بديل (wildcard). وأي أوامر عمليات لم يُعمل لها fake ستُستدعى فعليًا. ويمكنك استخدام الدالة `result` في الـ facade `Process` لبناء نتائج stub / fake لهذه الأوامر:

```php
Process::fake([
    'cat *' => Process::result(
        output: 'Test "cat" output',
    ),
    'ls *' => Process::result(
        output: 'Test "ls" output',
    ),
]);
```

وإذا لم تكن بحاجة إلى تخصيص رمز الخروج أو مخرجات الأخطاء لعملية عُمل لها fake، فقد يكون أيسر أن تحدد نتائج fake للعمليات على هيئة سلاسل نصية (string) بسيطة:

```php
Process::fake([
    'cat *' => 'Test "cat" output',
    'ls *' => 'Test "ls" output',
]);
```

<a name="faking-process-sequences"></a>
### عمل fake لتسلسلات العمليات

إذا كانت الشيفرة التي تختبرها تستدعي عدة عمليات بالأمر نفسه، فقد ترغب في إسناد نتيجة عملية fake مختلفة لكل استدعاء. ويمكنك تحقيق ذلك عبر الدالة `sequence` في الـ facade `Process`:

```php
Process::fake([
    'ls *' => Process::sequence()
        ->push(Process::result('First invocation'))
        ->push(Process::result('Second invocation')),
]);
```

<a name="faking-asynchronous-process-lifecycles"></a>
### عمل fake لدورات حياة العمليات غير المتزامنة

ناقشنا حتى الآن بالدرجة الأولى عمل fake للعمليات المستدعاة بشكل متزامن (synchronous) عبر الدالة `run`. لكن إذا كنت تحاول اختبار شيفرة تتعامل مع عمليات غير متزامنة (asynchronous) مستدعاة عبر `start`، فقد تحتاج إلى أسلوب أكثر تطورًا لوصف عملياتك التي عُمل لها fake.

فلنتخيّل مثلًا الـ route التالي الذي يتعامل مع عملية غير متزامنة:

```php
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;

Route::get('/import', function () {
    $process = Process::start('bash import.sh');

    while ($process->running()) {
        Log::info($process->latestOutput());
        Log::info($process->latestErrorOutput());
    }

    return 'Done';
});
```

ولعمل fake لهذه العملية كما ينبغي، نحتاج إلى وصف عدد المرات التي يجب أن تُرجع فيها الدالة `running` القيمة `true`. وقد نرغب أيضًا في تحديد عدة أسطر من المخرجات تُرجَع بالتسلسل. ولتحقيق ذلك، يمكننا استخدام الدالة `describe` في الـ facade `Process`:

```php
Process::fake([
    'bash import.sh' => Process::describe()
        ->output('First line of standard output')
        ->errorOutput('First line of error output')
        ->output('Second line of standard output')
        ->exitCode(0)
        ->iterations(3),
]);
```

لنفهم المثال أعلاه بتفصيل أكبر. باستخدام الدالتين `output` و`errorOutput`، يمكننا تحديد عدة أسطر من المخرجات تُرجَع بالتسلسل. ويمكن استخدام الدالة `exitCode` لتحديد رمز الخروج النهائي للعملية التي عُمل لها fake. وأخيرًا، يمكن استخدام الدالة `iterations` لتحديد عدد المرات التي يجب أن تُرجع فيها الدالة `running` القيمة `true`.

<a name="available-assertions"></a>
### الـ assertions المتاحة

كما [ذكرنا سابقًا](#faking-processes)، يوفّر Laravel عدة assertions للعمليات لاستخدامها في اختبارات الميزة (feature test). وسنتناول كلًّا منها فيما يلي.

<a name="assert-process-ran"></a>
#### assertRan

تؤكد أن عملية معينة قد استُدعيت:

```php
use Illuminate\Support\Facades\Process;

Process::assertRan('ls -la');
```

وعندما تُستدعى العملية بمصفوفة (array) من الوسائط (argument)، يمكنك تمرير المصفوفة نفسها إلى الـ assertion:

```php
Process::assertRan(['php', 'artisan', 'migrate']);
```

وتقبل الدالتان `assertRanTimes` و`assertDidntRun` أيضًا أوامر على هيئة مصفوفات.

وتقبل الدالة `assertRan` كذلك closure يستقبل نسخة (instance) من العملية ونتيجة العملية، مما يتيح لك فحص الخيارات المضبوطة للعملية. وإذا أرجع هذا الـ closure `true`، فسينجح الـ assertion:

```php
Process::assertRan(fn ($process, $result) =>
    $process->command === 'ls -la' &&
    $process->path === __DIR__ &&
    $process->timeout === 60
);
```

والمتغير `$process` الممرَّر إلى الـ closure في `assertRan` هو نسخة من `Illuminate\Process\PendingProcess`، بينما `$result` نسخة من `Illuminate\Contracts\Process\ProcessResult`.

<a name="assert-process-didnt-run"></a>
#### assertDidntRun

تؤكد أن عملية معينة لم تُستدعَ:

```php
use Illuminate\Support\Facades\Process;

Process::assertDidntRun('ls -la');
```

وكما في الدالة `assertRan`، تقبل الدالة `assertDidntRun` أيضًا closure يستقبل نسخة (instance) من العملية ونتيجة العملية، مما يتيح لك فحص الخيارات المضبوطة للعملية. وإذا أرجع هذا الـ closure `true`، فسيفشل الـ assertion:

```php
Process::assertDidntRun(fn (PendingProcess $process, ProcessResult $result) =>
    $process->command === 'ls -la'
);
```

<a name="assert-process-ran-times"></a>
#### assertRanTimes

تؤكد أن عملية معينة استُدعيت عددًا محددًا من المرات:

```php
use Illuminate\Support\Facades\Process;

Process::assertRanTimes('ls -la', times: 3);
```

وتقبل الدالة `assertRanTimes` أيضًا closure يستقبل نسخة (instance) من `PendingProcess` و`ProcessResult`، مما يتيح لك فحص الخيارات المضبوطة للعملية. وإذا أرجع هذا الـ closure `true` وكانت العملية قد استُدعيت العدد المحدد من المرات، فسينجح الـ assertion:

```php
Process::assertRanTimes(function (PendingProcess $process, ProcessResult $result) {
    return $process->command === 'ls -la';
}, times: 3);
```

<a name="assert-processes-ran-in-order"></a>
#### assertRanInOrder

تؤكد أن العمليات استُدعيت بترتيب معين:

```php
Process::assertRanInOrder([
    'git fetch',
    'composer install',
]);
```

تقبل الدالة `assertRanInOrder` سلاسل أوامر نصية (string)، أو مصفوفات (array) من وسائط (argument) الأوامر، أو closures، مثل بقية الـ assertions الخاصة بالعمليات.

<a name="preventing-stray-processes"></a>
### منع العمليات الشاردة

إذا أردت التأكد من أن جميع العمليات المستدعاة قد عُمل لها fake في اختبارك الفردي أو في الـ test suite كاملًا، فيمكنك استدعاء الدالة `preventStrayProcesses`. وبعد استدعائها، ستؤدي أي عملية ليس لها نتيجة fake مقابلة إلى رمي استثناء (exception) بدلًا من بدء عملية حقيقية:

```php
use Illuminate\Support\Facades\Process;

Process::preventStrayProcesses();

Process::fake([
    'ls *' => 'Test output...',
]);

// Fake response is returned...
Process::run('ls -la');

// An exception is thrown...
Process::run('bash import.sh');
```
