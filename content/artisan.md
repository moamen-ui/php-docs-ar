# الـ console في Artisan

- [مقدمة](#introduction)
    - [Tinker (REPL)](#tinker)
- [كتابة الأوامر](#writing-commands)
    - [توليد الأوامر](#generating-commands)
    - [بنية الأمر](#command-structure)
    - [أوامر الـ closures](#closure-commands)
    - [الأوامر القابلة للعزل](#isolatable-commands)
- [تعريف المدخلات المتوقعة](#defining-input-expectations)
    - [الوسائط](#arguments)
    - [الخيارات](#options)
    - [مصفوفات المدخلات](#input-arrays)
    - [أوصاف المدخلات](#input-descriptions)
    - [طلب المدخلات المفقودة](#prompting-for-missing-input)
- [الإدخال والإخراج في الأوامر](#command-io)
    - [استرجاع المدخلات](#retrieving-input)
    - [طلب المدخلات من المستخدم](#prompting-for-input)
    - [كتابة المخرجات](#writing-output)
- [تسجيل الأوامر](#registering-commands)
- [تنفيذ الأوامر برمجيًا](#programmatically-executing-commands)
    - [استدعاء الأوامر من أوامر أخرى](#calling-commands-from-other-commands)
- [معالجة الإشارات](#signal-handling)
- [الأمر Dev](#the-dev-command)
    - [تخصيص عمليات Dev](#customizing-dev-processes)
    - [تصفية عمليات Dev](#filtering-dev-processes)
- [تخصيص الـ stubs](#stub-customization)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

Artisan هي واجهة (interface) سطر الأوامر المضمّنة مع Laravel. توجد Artisan في جذر تطبيقك على شكل السكربت `artisan`، وتوفّر عددًا من الأوامر المفيدة التي يمكنك استخدامها أثناء بناء تطبيقك. لعرض قائمة بجميع أوامر Artisan المتاحة، يمكنك استخدام الأمر `list`:

```shell
php artisan list
```

يتضمن كل أمر أيضًا شاشة «مساعدة» (help) تعرض الوسائط (argument) والخيارات المتاحة للأمر وتصفها. لعرض شاشة المساعدة، اكتب `help` قبل اسم الأمر:

```shell
php artisan help migrate
```

<a name="laravel-sail"></a>
#### Laravel Sail

إذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail) بيئةَ تطوير محلية، فتذكّر أن تستخدم الأمر `sail` لاستدعاء أوامر Artisan. سينفّذ Sail أوامر Artisan داخل حاويات Docker الخاصة بتطبيقك:

```shell
./vendor/bin/sail artisan list
```

<a name="tinker"></a>
### Tinker (REPL)

[Laravel Tinker](https://github.com/laravel/tinker) بيئة REPL قوية لإطار عمل (framework) Laravel، تعتمد على الـ package [PsySH](https://github.com/bobthecow/psysh).

<a name="installation"></a>
#### التثبيت

تتضمن جميع تطبيقات Laravel الأداة Tinker افتراضيًا. لكن يمكنك تثبيت Tinker باستخدام Composer إذا كنت قد أزلتها من تطبيقك سابقًا:

```shell
composer require laravel/tinker
```

> [!NOTE]
> هل تبحث عن التحديث الفوري وتحرير الشيفرة متعددة الأسطر والإكمال التلقائي عند التفاعل مع تطبيق Laravel؟ جرّب [Tinkerwell](https://tinkerwell.app)!

<a name="usage"></a>
#### الاستخدام

يتيح لك Tinker التفاعل مع تطبيق Laravel كاملًا من سطر الأوامر، بما في ذلك الـ Eloquent models والـ jobs والأحداث (event) وغيرها. للدخول إلى بيئة Tinker، شغّل الأمر `tinker` في Artisan:

```shell
php artisan tinker
```

يمكنك نشر ملف إعدادات Tinker باستخدام الأمر `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Tinker\TinkerServiceProvider"
```

> [!WARNING]
> تعتمد الدالة المساعدة `dispatch` والدالة `dispatch` في الصنف `Dispatchable` على جمع المهملات (garbage collection) لوضع الـ job في الـ queue. لذلك، عند استخدام Tinker، ينبغي أن تستخدم `Bus::dispatch` أو `Queue::push` لعمل dispatch للـ jobs.

<a name="command-allow-list"></a>
#### قائمة الأوامر المسموح بها

يستخدم Tinker قائمة «سماح» (allow list) لتحديد أوامر Artisan المسموح بتشغيلها داخل صدفته (shell). افتراضيًا، يمكنك تشغيل الأوامر `clear-compiled` و`down` و`env` و`inspire` و`migrate` و`migrate:install` و`up` و`optimize`. إذا أردت السماح بمزيد من الأوامر، فيمكنك إضافتها إلى المصفوفة `commands` في ملف الإعدادات `tinker.php`:

```php
'commands' => [
    // App\Console\Commands\ExampleCommand::class,
],
```

<a name="classes-that-should-not-be-aliased"></a>
#### الأصناف التي لا ينبغي إنشاء اسم مستعار لها

يُنشئ Tinker عادةً أسماء مستعارة (alias) للأصناف (class) تلقائيًا أثناء تفاعلك معها فيه. لكن قد ترغب في ألا يُنشأ اسم مستعار لبعض الأصناف أبدًا. يمكنك تحقيق ذلك بسرد هذه الأصناف في المصفوفة `dont_alias` في ملف الإعدادات `tinker.php`:

```php
'dont_alias' => [
    App\Models\User::class,
],
```

<a name="writing-commands"></a>
## كتابة الأوامر

إلى جانب الأوامر التي توفّرها Artisan، يمكنك بناء أوامرك المخصصة. تُخزَّن الأوامر عادةً في المجلد `app/Console/Commands`؛ لكن يمكنك اختيار مكان التخزين الذي تريده، ما دمت تطلب من Laravel [فحص مجلدات أخرى بحثًا عن أوامر Artisan](#registering-commands).

<a name="generating-commands"></a>
### توليد الأوامر

لإنشاء أمر جديد، يمكنك استخدام الأمر `make:command` في Artisan. سينشئ هذا الأمر صنف (class) أمر جديدًا في المجلد `app/Console/Commands`. لا تقلق إذا لم يكن هذا المجلد موجودًا في تطبيقك، فسيُنشأ عند أول تشغيل للأمر `make:command`:

```shell
php artisan make:command SendEmails
```

<a name="command-structure"></a>
### بنية الأمر

بعد توليد الأمر، ينبغي أن تعرّف توقيع الأمر ووصفه باستخدام السمتين (attribute) `Signature` و`Description`. تتيح لك السمة `Signature` أيضًا تعريف [المدخلات المتوقعة لأمرك](#defining-input-expectations). ستُستدعى الدالة `handle` عند تنفيذ الأمر، ويمكنك وضع منطق الأمر في هذه الدالة.

لنلقِ نظرة على مثال لأمر. لاحظ أنه يمكننا طلب أي dependencies نحتاج إليها عبر الدالة `handle` في الأمر. ستحقن [الـ service container](/docs/{{version}}/container) في Laravel تلقائيًا جميع الـ dependencies المحدَّدة الأنواع (type-hint) في توقيع هذه الدالة:

```php
<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\DripEmailer;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('mail:send {user}')]
#[Description('Send a marketing email to a user')]
class SendEmails extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(DripEmailer $drip): void
    {
        $drip->send(User::find($this->argument('user')));
    }
}
```

> [!NOTE]
> لزيادة إعادة استخدام الشيفرة، من الممارسات الجيدة إبقاء أوامر Artisan خفيفة وترك إنجاز مهامها لخدمات التطبيق. في المثال أعلاه، لاحظ أننا نحقن صنف (class) خدمة ليقوم بـ«العمل الشاق» المتمثل في إرسال رسائل البريد الإلكتروني.

<a name="exit-codes"></a>
#### رموز الخروج

إذا لم تُرجع الدالة `handle` شيئًا ونُفِّذ الأمر بنجاح، فسينتهي الأمر برمز الخروج `0` الدال على النجاح. لكن يمكن للدالة `handle` اختياريًا أن تُرجع عددًا صحيحًا (integer) لتحديد رمز خروج الأمر يدويًا:

```php
$this->error('Something went wrong.');

return 1;
```

إذا أردت «إفشال» الأمر من أي دالة داخله، فيمكنك استخدام الدالة `fail`. ستنهي الدالة `fail` تنفيذ الأمر فورًا وتُرجع رمز الخروج `1`:

```php
$this->fail('Something went wrong.');
```

<a name="closure-commands"></a>
### أوامر الـ closures

توفّر الأوامر المبنية على الـ closures بديلًا عن تعريف أوامر Artisan على شكل أصناف (class). وكما أن الـ closures في الـ routes بديل عن الـ controllers، فكّر في الـ closures في الأوامر على أنها بديل عن أصناف الأوامر.

مع أن الملف `routes/console.php` لا يعرّف HTTP routes، فإنه يعرّف routes هي نقاط دخول إلى تطبيقك من سطر الأوامر. يمكنك في هذا الملف تعريف جميع أوامر Artisan المبنية على الـ closures باستخدام الدالة `Artisan::command`. تقبل الدالة `command` وسيطين (argument): [توقيع الأمر](#defining-input-expectations) وclosure يتلقى وسائط الأمر وخياراته:

```php
Artisan::command('mail:send {user}', function (string $user) {
    $this->info("Sending email to: {$user}!");
});
```

يُربط الـ closure بنسخة (instance) الأمر التي يقوم عليها، لذا تتاح لك جميع الدوال المساعدة التي تستطيع عادةً الوصول إليها في صنف أمر كامل.

<a name="type-hinting-dependencies"></a>
#### تحديد أنواع الـ dependencies

إلى جانب تلقّي وسائط (argument) الأمر وخياراته، يمكن للـ closures الخاصة بالأوامر أيضًا أن تحدّد أنواع (type-hint) dependencies إضافية تريد استخراجها (resolve) من [الـ service container](/docs/{{version}}/container):

```php
use App\Models\User;
use App\Support\DripEmailer;
use Illuminate\Support\Facades\Artisan;

Artisan::command('mail:send {user}', function (DripEmailer $drip, string $user) {
    $drip->send(User::find($user));
});
```

<a name="closure-command-descriptions"></a>
#### أوصاف أوامر الـ closures

عند تعريف أمر مبني على closure، يمكنك استخدام الدالة `purpose` لإضافة وصف للأمر. سيُعرض هذا الوصف عند تشغيل الأمر `php artisan list` أو الأمر `php artisan help`:

```php
Artisan::command('mail:send {user}', function (string $user) {
    // ...
})->purpose('Send a marketing email to a user');
```

<a name="isolatable-commands"></a>
### الأوامر القابلة للعزل

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يستخدم تطبيقك أحد الـ cache drivers `memcached` أو `redis` أو `dynamodb` أو `database` أو `file` أو `array` بوصفه الـ cache driver الافتراضي. بالإضافة إلى ذلك، يجب أن تتصل جميع الخوادم (server) بخادم الـ cache المركزي نفسه.

قد ترغب أحيانًا في ضمان ألا تعمل أكثر من نسخة (instance) واحدة من أمر ما في الوقت نفسه. لتحقيق ذلك، يمكنك تنفيذ (implement) الواجهة `Illuminate\Contracts\Console\Isolatable` في صنف (class) الأمر:

```php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Contracts\Console\Isolatable;

class SendEmails extends Command implements Isolatable
{
    // ...
}
```

عندما تحدّد أمرًا على أنه `Isolatable`، يتيح Laravel تلقائيًا الخيار `--isolated` لهذا الأمر دون الحاجة إلى تعريفه صراحةً ضمن خيارات الأمر. وعند استدعاء الأمر بهذا الخيار، يتأكد Laravel من عدم وجود نسخ أخرى من الأمر قيد التشغيل. ويحقق ذلك بمحاولة الحصول على atomic lock باستخدام الـ cache driver الافتراضي في تطبيقك. فإذا كانت هناك نسخ أخرى من الأمر تعمل، فلن يُنفَّذ الأمر؛ لكنه سينتهي مع ذلك برمز خروج يدل على النجاح:

```shell
php artisan mail:send 1 --isolated
```

إذا أردت تحديد رمز الخروج الذي يجب أن يُرجعه الأمر عندما لا يستطيع التنفيذ، فيمكنك تمرير رمز الحالة المطلوب عبر الخيار `isolated`:

```shell
php artisan mail:send 1 --isolated=12
```

<a name="lock-id"></a>
#### معرّف القفل

افتراضيًا، يستخدم Laravel اسم الأمر لتوليد المفتاح النصي المستخدم للحصول على الـ atomic lock في الـ cache لتطبيقك. لكن يمكنك تخصيص هذا المفتاح بتعريف الدالة `isolatableId` في صنف (class) أمر Artisan، مما يتيح لك دمج وسائط (argument) الأمر أو خياراته في المفتاح:

```php
/**
 * Get the isolatable ID for the command.
 */
public function isolatableId(): string
{
    return $this->argument('user');
}
```

<a name="lock-expiration-time"></a>
#### مدة صلاحية القفل

افتراضيًا، تنتهي صلاحية أقفال العزل بعد انتهاء الأمر. أما إذا قُطع الأمر ولم يتمكن من الانتهاء، فستنتهي صلاحية القفل بعد ساعة واحدة. لكن يمكنك ضبط مدة صلاحية القفل بتعريف الدالة `isolationLockExpiresAt` في أمرك:

```php
use DateTimeInterface;
use DateInterval;

/**
 * Determine when an isolation lock expires for the command.
 */
public function isolationLockExpiresAt(): DateTimeInterface|DateInterval
{
    return now()->plus(minutes: 5);
}
```

<a name="defining-input-expectations"></a>
## تعريف المدخلات المتوقعة

عند كتابة أوامر Artisan، من الشائع جمع المدخلات من المستخدم عبر الوسائط (argument) أو الخيارات. يسهّل Laravel كثيرًا تعريف المدخلات التي تتوقعها من المستخدم باستخدام الخاصية `signature` في أوامرك. تتيح لك الخاصية `signature` تعريف اسم الأمر ووسائطه وخياراته في صياغة (syntax) واحدة معبّرة تشبه صياغة الـ routes.

<a name="arguments"></a>
### الوسائط

تُحاط جميع الوسائط (argument) والخيارات التي يوفّرها المستخدم بأقواس معقوفة. في المثال التالي، يعرّف الأمر وسيطًا واحدًا مطلوبًا هو `user`:

```php
/**
 * The name and signature of the console command.
 *
 * @var string
 */
protected $signature = 'mail:send {user}';
```

يمكنك أيضًا جعل الوسائط اختيارية أو تعريف قيم افتراضية لها:

```php
// Optional argument...
'mail:send {user?}'

// Optional argument with default value...
'mail:send {user=foo}'
```

<a name="options"></a>
### الخيارات

الخيارات، مثل الوسائط (argument)، شكل آخر من مدخلات المستخدم. تُسبق الخيارات بشرطتين (`--`) عند تمريرها عبر سطر الأوامر. هناك نوعان من الخيارات: ما يستقبل قيمة وما لا يستقبلها. تعمل الخيارات التي لا تستقبل قيمة كـ«مفتاح تبديل» منطقي (boolean). لنلقِ نظرة على مثال لهذا النوع من الخيارات:

```php
/**
 * The name and signature of the console command.
 *
 * @var string
 */
protected $signature = 'mail:send {user} {--queue}';
```

في هذا المثال، يمكن تحديد مفتاح التبديل `--queue` عند استدعاء أمر Artisan. إذا مُرِّر المفتاح `--queue`، فستكون قيمة الخيار `true`. وإلا فستكون القيمة `false`:

```shell
php artisan mail:send 1 --queue
```

<a name="options-with-values"></a>
#### الخيارات ذات القيم

لنلقِ نظرة الآن على خيار يتوقع قيمة. إذا كان على المستخدم تحديد قيمة للخيار، فألحق العلامة `=` باسم الخيار:

```php
/**
 * The name and signature of the console command.
 *
 * @var string
 */
protected $signature = 'mail:send {user} {--queue=}';
```

في هذا المثال، يمكن للمستخدم تمرير قيمة للخيار على النحو التالي. وإذا لم يُحدَّد الخيار عند استدعاء الأمر، فستكون قيمته `null`:

```shell
php artisan mail:send 1 --queue=default
```

يمكنك تعيين قيم افتراضية للخيارات بتحديد القيمة الافتراضية بعد اسم الخيار. وإذا لم يمرّر المستخدم قيمة للخيار، فستُستخدم القيمة الافتراضية:

```php
'mail:send {user} {--queue=default}'
```

<a name="option-shortcuts"></a>
#### اختصارات الخيارات

لتعيين اختصار عند تعريف خيار، يمكنك تحديده قبل اسم الخيار واستخدام المحرف `|` فاصلًا بين الاختصار واسم الخيار الكامل:

```php
'mail:send {user} {--Q|queue=}'
```

عند استدعاء الأمر في الطرفية (terminal)، ينبغي أن تُسبق اختصارات الخيارات بشرطة واحدة، ويجب ألا تُضاف العلامة `=` عند تحديد قيمة للخيار:

```shell
php artisan mail:send 1 -Qdefault
```

<a name="input-arrays"></a>
### مصفوفات المدخلات

إذا أردت تعريف وسائط (argument) أو خيارات تتوقع قيم إدخال متعددة، فيمكنك استخدام المحرف `*`. لنلقِ نظرة أولًا على مثال يحدّد وسيطًا كهذا:

```php
'mail:send {user*}'
```

عند تشغيل هذا الأمر، يمكن تمرير الوسائط `user` بالترتيب في سطر الأوامر. فمثلًا، سيضبط الأمر التالي قيمة `user` على مصفوفة (array) قيمها `1` و`2`:

```shell
php artisan mail:send 1 2
```

يمكن دمج المحرف `*` مع تعريف وسيط اختياري للسماح بعدم تمرير الوسيط أو بتمريره مرة أو أكثر:

```php
'mail:send {user?*}'
```

<a name="option-arrays"></a>
#### مصفوفات الخيارات

عند تعريف خيار يتوقع قيم إدخال متعددة، ينبغي أن تُسبق كل قيمة خيار تُمرَّر إلى الأمر باسم الخيار:

```php
'mail:send {--id=*}'
```

يمكن استدعاء أمر كهذا بتمرير عدة وسائط (argument) `--id`:

```shell
php artisan mail:send --id=1 --id=2
```

<a name="input-descriptions"></a>
### أوصاف المدخلات

يمكنك تعيين أوصاف لوسائط (argument) الإدخال وخياراته بفصل اسم الوسيط عن الوصف بنقطتين رأسيتين. وإذا احتجت إلى مساحة إضافية لتعريف أمرك، فلا بأس بتوزيع التعريف على عدة أسطر:

```php
/**
 * The name and signature of the console command.
 *
 * @var string
 */
protected $signature = 'mail:send
                        {user : The ID of the user}
                        {--queue : Whether the job should be queued}';
```

<a name="prompting-for-missing-input"></a>
### طلب المدخلات المفقودة

إذا كان أمرك يتضمن وسائط (argument) مطلوبة، فسيتلقى المستخدم رسالة خطأ عند عدم تمريرها. وبدلًا من ذلك، يمكنك ضبط أمرك ليسأل المستخدم تلقائيًا عند غياب الوسائط المطلوبة، بتنفيذ (implement) الواجهة `PromptsForMissingInput`:

```php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Contracts\Console\PromptsForMissingInput;

class SendEmails extends Command implements PromptsForMissingInput
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'mail:send {user}';

    // ...
}
```

إذا احتاج Laravel إلى جمع وسيط مطلوب من المستخدم، فسيسأله عنه تلقائيًا بصياغة ذكية للسؤال تعتمد على اسم الوسيط أو وصفه. وإذا أردت تخصيص السؤال المستخدم لجمع الوسيط المطلوب، فيمكنك تنفيذ الدالة `promptForMissingArgumentsUsing` وإرجاع مصفوفة (array) أسئلة مفهرسة بأسماء الوسائط:

```php
/**
 * Prompt for missing input arguments using the returned questions.
 *
 * @return array<string, string>
 */
protected function promptForMissingArgumentsUsing(): array
{
    return [
        'user' => 'Which user ID should receive the mail?',
    ];
}
```

يمكنك أيضًا توفير نص توضيحي (placeholder) باستخدام صف (tuple) يحتوي على السؤال والنص التوضيحي:

```php
return [
    'user' => ['Which user ID should receive the mail?', 'E.g. 123'],
];
```

وإذا أردت تحكمًا كاملًا في السؤال التفاعلي، فيمكنك توفير closure يسأل المستخدم ويُرجع إجابته:

```php
use App\Models\User;
use function Laravel\Prompts\search;

// ...

return [
    'user' => fn () => search(
        label: 'Search for a user:',
        placeholder: 'E.g. Taylor Otwell',
        options: fn ($value) => strlen($value) > 0
            ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
            : []
    ),
];
```

> [!NOTE]
توثيق [Laravel Prompts](/docs/{{version}}/prompts) الشامل يتضمن مزيدًا من المعلومات عن الأسئلة التفاعلية المتاحة وطريقة استخدامها.

إذا أردت أن تطلب من المستخدم اختيار [خيارات](#options) أو إدخالها، فيمكنك تضمين أسئلة تفاعلية في الدالة `handle` في أمرك. لكن إذا أردت سؤال المستخدم فقط عندما يُسأل أيضًا تلقائيًا عن الوسائط المفقودة، فيمكنك تنفيذ الدالة `afterPromptingForMissingArguments`:

```php
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use function Laravel\Prompts\confirm;

// ...

/**
 * Perform actions after the user was prompted for missing arguments.
 */
protected function afterPromptingForMissingArguments(InputInterface $input, OutputInterface $output): void
{
    $input->setOption('queue', confirm(
        label: 'Would you like to queue the mail?',
        default: $this->option('queue')
    ));
}
```

<a name="command-io"></a>
## الإدخال والإخراج في الأوامر

<a name="retrieving-input"></a>
### استرجاع المدخلات

أثناء تنفيذ أمرك، ستحتاج غالبًا إلى الوصول إلى قيم الوسائط (argument) والخيارات التي يقبلها الأمر. للقيام بذلك، يمكنك استخدام الدالتين `argument` و`option`. وإذا لم يكن الوسيط أو الخيار موجودًا، فستُرجَع القيمة `null`:

```php
/**
 * Execute the console command.
 */
public function handle(): void
{
    $userId = $this->argument('user');
}
```

إذا أردت استرجاع جميع الوسائط على شكل مصفوفة (`array`)، فاستدعِ الدالة `arguments`:

```php
$arguments = $this->arguments();
```

يمكن استرجاع الخيارات بالسهولة نفسها التي تُسترجع بها الوسائط باستخدام الدالة `option`. ولاسترجاع جميع الخيارات في مصفوفة، استدعِ الدالة `options`:

```php
// Retrieve a specific option...
$queueName = $this->option('queue');

// Retrieve all options as an array...
$options = $this->options();
```

يمكنك استخدام الدالة `input` لاسترجاع وسائط الأمر وخياراته على شكل نسخة (instance) من `Illuminate\Console\CommandInput`، التي توفّر الـ typed accessors نفسها المتاحة في طلبات (request) HTTP وحاويات البيانات الأخرى:

```php
use App\Enums\ReportType;

/**
 * Execute the console command.
 */
public function handle(): void
{
    $input = $this->input()->date('from');

    // ...
}
```

ويمكن استخدام الدالة `input` أيضًا لاسترجاع قيمة إدخال واحدة من الوسائط أو الخيارات:

```php
$queue = $this->input('queue', 'default');
```

<a name="prompting-for-input"></a>
### طلب المدخلات من المستخدم

> [!NOTE]
> [Laravel Prompts](/docs/{{version}}/prompts) package PHP لإضافة نماذج إدخال (forms) جميلة وسهلة الاستخدام إلى تطبيقات سطر الأوامر، بميزات تشبه ميزات المتصفح مثل النص التوضيحي (placeholder) والتحقق من الصحة (validation).

إلى جانب عرض المخرجات، يمكنك أيضًا أن تطلب من المستخدم تقديم مدخلات أثناء تنفيذ أمرك. تعرض الدالة `ask` السؤال المعطى على المستخدم، وتقبل إجابته، ثم تُرجعها إلى أمرك:

```php
/**
 * Execute the console command.
 */
public function handle(): void
{
    $name = $this->ask('What is your name?');

    // ...
}
```

تقبل الدالة `ask` أيضًا وسيطًا (argument) ثانيًا اختياريًا يحدّد القيمة الافتراضية التي تُرجَع إذا لم يقدّم المستخدم أي إدخال:

```php
$name = $this->ask('What is your name?', 'Taylor');
```

تشبه الدالة `secret` الدالة `ask`، لكن إدخال المستخدم لا يكون مرئيًا له أثناء كتابته في سطر الأوامر. هذه الدالة مفيدة عند طلب معلومات حساسة مثل كلمات المرور:

```php
$password = $this->secret('What is the password?');
```

<a name="asking-for-confirmation"></a>
#### طلب التأكيد

إذا احتجت إلى طلب تأكيد بسيط من المستخدم بـ«نعم أو لا»، فيمكنك استخدام الدالة `confirm`. افتراضيًا، تُرجع هذه الدالة `false`. لكن إذا أدخل المستخدم `y` أو `yes` ردًا على السؤال، فستُرجع الدالة `true`.

```php
if ($this->confirm('Do you wish to continue?')) {
    // ...
}
```

عند الحاجة، يمكنك جعل سؤال التأكيد يُرجع `true` افتراضيًا بتمرير `true` وسيطًا (argument) ثانيًا إلى الدالة `confirm`:

```php
if ($this->confirm('Do you wish to continue?', true)) {
    // ...
}
```

<a name="auto-completion"></a>
#### الإكمال التلقائي

يمكن استخدام الدالة `anticipate` لتوفير إكمال تلقائي للخيارات الممكنة. ويظل بإمكان المستخدم تقديم أي إجابة، بصرف النظر عن تلميحات الإكمال التلقائي:

```php
$name = $this->anticipate('What is your name?', ['Taylor', 'Dayle']);
```

بدلًا من ذلك، يمكنك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `anticipate`. سيُستدعى الـ closure في كل مرة يكتب فيها المستخدم محرفًا. ينبغي أن يقبل الـ closure معاملًا (parameter) نصيًا يحتوي على ما أدخله المستخدم حتى الآن، وأن يُرجع مصفوفة (array) بخيارات الإكمال التلقائي:

```php
use App\Models\Address;

$name = $this->anticipate('What is your address?', function (string $input) {
    return Address::whereLike('name', "{$input}%")
        ->limit(5)
        ->pluck('name')
        ->all();
});
```

<a name="multiple-choice-questions"></a>
#### أسئلة الاختيار من متعدد

إذا احتجت إلى منح المستخدم مجموعة محدّدة سلفًا من الخيارات عند طرح سؤال، فيمكنك استخدام الدالة `choice`. ويمكنك تحديد فهرس القيمة الافتراضية في المصفوفة (array)، التي تُرجَع إذا لم يُختر أي خيار، بتمرير الفهرس وسيطًا (argument) ثالثًا إلى الدالة:

```php
$name = $this->choice(
    'What is your name?',
    ['Taylor', 'Dayle'],
    $defaultIndex
);
```

بالإضافة إلى ذلك، تقبل الدالة `choice` وسيطين اختياريين رابعًا وخامسًا لتحديد الحد الأقصى لعدد المحاولات لاختيار إجابة صالحة، ولتحديد ما إذا كان الاختيار المتعدد مسموحًا:

```php
$name = $this->choice(
    'What is your name?',
    ['Taylor', 'Dayle'],
    $defaultIndex,
    $maxAttempts = null,
    $allowMultipleSelections = false
);
```

<a name="writing-output"></a>
### كتابة المخرجات

لإرسال مخرجات إلى سطر الأوامر، يمكنك استخدام الدوال `line` و`newLine` و`info` و`comment` و`question` و`warn` و`alert` و`error`. تستخدم كل دالة من هذه الدوال ألوان ANSI المناسبة لغرضها. فمثلًا، لنعرض بعض المعلومات العامة للمستخدم. عادةً تظهر الدالة `info` في سطر الأوامر نصًا أخضر اللون:

```php
/**
 * Execute the console command.
 */
public function handle(): void
{
    // ...

    $this->info('The command was successful!');
}
```

لعرض رسالة خطأ، استخدم الدالة `error`. يظهر نص رسالة الخطأ عادةً باللون الأحمر:

```php
$this->error('Something went wrong!');
```

يمكنك استخدام الدالة `line` لعرض نص عادي بلا ألوان:

```php
$this->line('Display this on the screen');
```

ويمكنك استخدام الدالة `newLine` لعرض سطر فارغ:

```php
// Write a single blank line...
$this->newLine();

// Write three blank lines...
$this->newLine(3);
```

<a name="tables"></a>
#### الجداول

تسهّل الدالة `table` تنسيق عدة صفوف / أعمدة من البيانات تنسيقًا صحيحًا. كل ما عليك هو توفير أسماء الأعمدة وبيانات الجدول، وسيحسب Laravel تلقائيًا العرض والارتفاع المناسبين للجدول:

```php
use App\Models\User;

$this->table(
    ['Name', 'Email'],
    User::all(['name', 'email'])->toArray()
);
```

<a name="progress-bars"></a>
#### أشرطة التقدم

في المهام طويلة التشغيل، قد يكون مفيدًا عرض شريط تقدم يُعلم المستخدمين بمقدار ما أُنجز من المهمة. باستخدام الدالة `withProgressBar`، سيعرض Laravel شريط تقدم ويقدّمه مع كل تكرار على قيمة قابلة للتكرار (iterable) معطاة:

```php
use App\Models\User;

$users = $this->withProgressBar(User::all(), function (User $user) {
    $this->performTask($user);
});
```

قد تحتاج أحيانًا إلى تحكم يدوي أكبر في طريقة تقدّم شريط التقدم. حدّد أولًا العدد الإجمالي للخطوات التي ستمر بها العملية. ثم قدّم شريط التقدم بعد معالجة كل عنصر:

```php
$users = App\Models\User::all();

$bar = $this->output->createProgressBar(count($users));

$bar->start();

foreach ($users as $user) {
    $this->performTask($user);

    $bar->advance();
}

$bar->finish();
```

> [!NOTE]
> لمزيد من الخيارات المتقدمة، اطّلع على [توثيق الـ component لشريط التقدم في Symfony](https://symfony.com/doc/current/components/console/helpers/progressbar.html).

<a name="registering-commands"></a>
## تسجيل الأوامر

افتراضيًا، يسجّل Laravel تلقائيًا جميع الأوامر الموجودة في المجلد `app/Console/Commands`. لكن يمكنك أن تطلب من Laravel فحص مجلدات أخرى بحثًا عن أوامر Artisan باستخدام الدالة `withCommands` في ملف `bootstrap/app.php` في تطبيقك:

```php
->withCommands([
    __DIR__.'/../app/Domain/Orders/Commands',
])
```

وعند الحاجة، يمكنك أيضًا تسجيل الأوامر يدويًا بتمرير اسم صنف (class) الأمر إلى الدالة `withCommands`:

```php
use App\Domain\Orders\Commands\SendEmails;

->withCommands([
    SendEmails::class,
])
```

عندما تُقلع Artisan، ستُستخرج جميع الأوامر في تطبيقك من [الـ service container](/docs/{{version}}/container) وتُسجَّل في Artisan.

<a name="programmatically-executing-commands"></a>
## تنفيذ الأوامر برمجيًا

قد ترغب أحيانًا في تنفيذ أمر Artisan خارج سطر الأوامر. فمثلًا، قد ترغب في تنفيذ أمر Artisan من route أو controller. يمكنك استخدام الدالة `call` في الـ facade `Artisan` لتحقيق ذلك. تقبل الدالة `call` اسم توقيع الأمر أو اسم صنفه (class) وسيطًا (argument) أول، ومصفوفة (array) بمعاملات (parameter) الأمر وسيطًا ثانيًا. وسيُرجَع رمز الخروج:

```php
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::post('/user/{user}/mail', function (string $user) {
    $exitCode = Artisan::call('mail:send', [
        'user' => $user, '--queue' => 'default'
    ]);

    // ...
});
```

بدلًا من ذلك، يمكنك تمرير أمر Artisan كاملًا إلى الدالة `call` في صورة سلسلة نصية (string):

```php
Artisan::call('mail:send 1 --queue=default');
```

<a name="passing-array-values"></a>
#### تمرير قيم المصفوفات

إذا كان أمرك يعرّف خيارًا يقبل مصفوفة (array)، فيمكنك تمرير مصفوفة من القيم إلى هذا الخيار:

```php
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::post('/mail', function () {
    $exitCode = Artisan::call('mail:send', [
        '--id' => [5, 13]
    ]);
});
```

<a name="passing-boolean-values"></a>
#### تمرير القيم المنطقية

إذا احتجت إلى تحديد قيمة خيار لا يقبل قيمًا نصية، مثل خيار سطر الأوامر (flag) `--force` في الأمر `migrate:refresh`، فيجب أن تمرّر `true` أو `false` قيمةً للخيار:

```php
$exitCode = Artisan::call('migrate:refresh', [
    '--force' => true,
]);
```

<a name="queueing-artisan-commands"></a>
#### إضافة أوامر Artisan إلى الـ queue

باستخدام الدالة `queue` في الـ facade `Artisan`، يمكنك أيضًا إضافة أوامر Artisan إلى الـ queue لتُعالَج في الخلفية بواسطة [الـ queue workers](/docs/{{version}}/queues). قبل استخدام هذه الدالة، تأكد من أنك أعددت الـ queue وأنك تشغّل الـ queue listener:

```php
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::post('/user/{user}/mail', function (string $user) {
    Artisan::queue('mail:send', [
        'user' => $user, '--queue' => 'default'
    ]);

    // ...
});
```

باستخدام الدالتين `onConnection` و`onQueue`، يمكنك تحديد الاتصال أو الـ queue الذي يجب عمل dispatch لأمر Artisan إليه:

```php
Artisan::queue('mail:send', [
    'user' => 1, '--queue' => 'default'
])->onConnection('redis')->onQueue('commands');
```

<a name="calling-commands-from-other-commands"></a>
### استدعاء الأوامر من أوامر أخرى

قد ترغب أحيانًا في استدعاء أوامر أخرى من داخل أمر Artisan موجود. يمكنك ذلك باستخدام الدالة `call`. تقبل هذه الدالة اسم الأمر ومصفوفة (array) بوسائط (argument) الأمر / خياراته:

```php
/**
 * Execute the console command.
 */
public function handle(): void
{
    $this->call('mail:send', [
        'user' => 1, '--queue' => 'default'
    ]);

    // ...
}
```

إذا أردت استدعاء أمر Artisan آخر وكتم جميع مخرجاته، فيمكنك استخدام الدالة `callSilently`. للدالة `callSilently` التوقيع نفسه الخاص بالدالة `call`:

```php
$this->callSilently('mail:send', [
    'user' => 1, '--queue' => 'default'
]);
```

<a name="signal-handling"></a>
## معالجة الإشارات

كما تعلم، تتيح أنظمة التشغيل إرسال إشارات (signals) إلى العمليات الجارية. فمثلًا، الإشارة `SIGTERM` هي الطريقة التي تطلب بها أنظمة التشغيل من برنامج أن ينتهي بسلاسة. إذا أردت الاستماع إلى الإشارات في أوامر Artisan وتنفيذ شيفرة عند حدوثها، فيمكنك استخدام الدالة `trap`:

```php
/**
 * Execute the console command.
 */
public function handle(): void
{
    $this->trap(SIGTERM, fn () => $this->shouldKeepRunning = false);

    while ($this->shouldKeepRunning) {
        // ...
    }
}
```

للاستماع إلى عدة إشارات في وقت واحد، يمكنك تمرير مصفوفة (array) من الإشارات إلى الدالة `trap`:

```php
$this->trap([SIGTERM, SIGQUIT], function (int $signal) {
    $this->shouldKeepRunning = false;

    dump($signal); // SIGTERM / SIGQUIT
});
```

<a name="the-dev-command"></a>
## الأمر Dev

يشغّل الأمر `dev` في Artisan جميع العمليات اللازمة للتطوير المحلي في نافذة طرفية (terminal) واحدة. وهو افتراضيًا يشغّل في الوقت نفسه (concurrent) خادم (server) التطوير في PHP، وqueue worker، ومتابعة السجلات عبر [Pail](/docs/{{version}}/logging#tailing-log-messages-using-pail)، وتصريف (compile) الأصول بواسطة Vite:

```shell
php artisan dev
```

خلف الكواليس، يستخدم الأمر `dev` package npm المسمى `@laravel/multiplex` لإدارة العمليات، فيمنح كل عملية تبويبًا خاصًا بها بمخرجات قابلة للبحث والتمرير. ولكل عملية تسمية ولون مميز لتسهل التفرقة بين العمليات. وإذا تعطلت عملية، فسيُعاد تشغيلها تلقائيًا، وعند الخروج تُكتب كل المخرجات مجددًا في طرفيتك فلا يضيع شيء.

> [!NOTE]
> يتطلب الأمر `dev` الإصدار 22.13 من Node أو أحدث. وعلى Windows يعود إلى package npm المسمى `concurrently` ولا تتوفر الواجهة ذات التبويبات.

العمليات الافتراضية هي:

| الاسم | الأمر |
| --- | --- |
| `server` | `php artisan serve` |
| `queue` | `php artisan queue:listen --tries=1 --timeout=0` |
| `logs` | `php artisan pail --timeout=0` |
| `vite` | `npm run dev` |

> [!NOTE]
> تكتشف العملية `vite` تلقائيًا مدير الـ packages في Node لديك (npm أو pnpm أو Yarn أو Bun) وتستخدم أمر التشغيل المناسب.

<a name="customizing-dev-processes"></a>
### تخصيص عمليات Dev

يمكنك تخصيص العمليات التي يشغّلها الأمر `dev` باستخدام الصنف `DevCommands`، عادةً داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك. تقبل الدالة `register` سلسلة نصية (string) تمثّل الأمر واسمًا اختياريًا:

```php
use Illuminate\Foundation\DevCommands;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    DevCommands::register('some-command --flag', 'my-process');
}
```

عند تسجيل أمر Artisan، يمكنك استخدام الدالة `artisan` التي تضيف تلقائيًا البادئة `php artisan` إلى الأمر:

```php
DevCommands::artisan('horizon', 'horizon');
```

وبالمثل، تضيف الدالة `node` إلى الأمر بادئة هي أمر التشغيل الخاص بمدير الـ packages المكتشف لديك (مثل `npm run`)، وتضيف الدالة `nodeExec` بادئة هي أمر التنفيذ (exec) الخاص بمدير الـ packages (مثل `npx`):

```php
DevCommands::node('storybook', 'storybook');

DevCommands::nodeExec('tailwindcss -i resources/css/app.css -o public/css/app.css --watch', 'tailwind');
```

إذا سجّلت عملية بالاسم نفسه لعملية افتراضية، فستحلّ عمليتك محل الافتراضية. فمثلًا، يمكنك تخصيص عملية الخادم (server) لتستخدم منفذًا مختلفًا:

```php
DevCommands::artisan('serve --host=localhost --port=9000', 'server');
```

ويمكنك أيضًا تخصيص لون تسمية العملية في طرفيتك (terminal). دوال الألوان المتاحة هي `blue` و`purple` و`pink` و`orange` و`green` و`yellow`. ويمكنك أيضًا تمرير لون سداسي عشري (hex) مخصص إلى الدالة `color`:

```php
DevCommands::register('my-command', 'my-process')->green();

DevCommands::register('my-command', 'my-process')->color('#ff6347');
```

لعرض جميع عمليات dev المسجّلة دون تشغيلها، استخدم الأمر `dev:list`:

```shell
php artisan dev:list
```

<a name="restarting-failed-processes"></a>
#### إعادة تشغيل العمليات الفاشلة

إذا تعطلت عملية، فسيعيد Laravel تشغيلها بعد مهلة قصيرة، حتى خمس مرات، قبل أن يضعها في حالة الفشل. ولا يُعاد تشغيل العملية التي تتوقف خلال ثانية من بدايتها، لأنها على الأرجح لم تبدأ بنجاح أصلًا. وتؤدي إعادة تشغيل عملية يدويًا بالمفتاح `r` إلى تصفير العدّاد.

يمكنك تعطيل هذا السلوك لتشغيلة واحدة باستخدام الخيار `--no-restart`:

```shell
php artisan dev --no-restart
```

أو يمكنك تعطيله لتطبيقك كله باستخدام الدالة `disableAutoRestart`:

```php
DevCommands::disableAutoRestart();
```

<a name="filtering-dev-processes"></a>
### تصفية عمليات Dev

يمكنك أن تطلب من الأمر `dev` تشغيل عمليات محددة فقط عند استدعائه باستخدام الدالة `only`. وبالمثل، يمكنك استبعاد عمليات محددة باستخدام الدالة `except`:

```php
// Only run the server and vite processes...
DevCommands::only('server', 'vite');

// Run all processes except the queue worker...
DevCommands::except('queue');
```

ويمكنك استبعاد الأوامر التي سجّلتها الـ packages أو أوامر Laravel الافتراضية باستخدام الدالتين `withoutVendorCommands` و`withoutDefaultCommands`:

```php
DevCommands::withoutVendorCommands();

DevCommands::withoutDefaultCommands();
```

<a name="stub-customization"></a>
## تخصيص الـ stubs

تُستخدم أوامر `make` في سطر أوامر Artisan لإنشاء أصناف (class) متنوعة، مثل الـ controllers والـ jobs والـ migrations والاختبارات. تُولَّد هذه الأصناف باستخدام stubs تُملأ بقيم مبنية على مدخلاتك. لكن قد ترغب في إجراء تعديلات صغيرة على الملفات التي تولّدها Artisan. لتحقيق ذلك، يمكنك استخدام الأمر `stub:publish` لنشر أكثر الـ stubs شيوعًا في تطبيقك لتتمكن من تخصيصها:

```shell
php artisan stub:publish
```

ستكون الـ stubs المنشورة داخل المجلد `stubs` في جذر تطبيقك. وستنعكس أي تغييرات تجريها على هذه الملفات عند توليد الأصناف المقابلة لها باستخدام أوامر `make` في Artisan.

<a name="events"></a>
## الأحداث

تعمل Artisan dispatch لثلاثة أحداث (event) عند تشغيل الأوامر: `Illuminate\Console\Events\ArtisanStarting` و`Illuminate\Console\Events\CommandStarting` و`Illuminate\Console\Events\CommandFinished`. تعمل Artisan dispatch للحدث `ArtisanStarting` فور بدء تشغيلها. بعد ذلك تعمل dispatch للحدث `CommandStarting` قبل تشغيل الأمر مباشرةً. وأخيرًا تعمل dispatch للحدث `CommandFinished` عند انتهاء تنفيذ الأمر.
