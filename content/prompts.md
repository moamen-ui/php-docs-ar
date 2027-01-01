# الـ prompts

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الـ prompts المتاحة](#available-prompts)
    - [النص](#text)
    - [منطقة النص](#textarea)
    - [الرقم](#number)
    - [كلمة المرور](#password)
    - [التأكيد](#confirm)
    - [الاختيار](#select)
    - [الاختيار المتعدد](#multiselect)
    - [الاقتراح](#suggest)
    - [البحث](#search)
    - [البحث المتعدد](#multisearch)
    - [الإيقاف المؤقت](#pause)
    - [الإكمال التلقائي](#autocomplete)
- [تحويل المدخلات قبل التحقق](#transforming-input-before-validation)
- [النماذج](#forms)
- [الرسائل المعلوماتية](#informational-messages)
- [مربعات التنبيه](#callouts)
- [الجداول](#tables)
- [مؤشر الانتظار](#spin)
- [أشرطة التقدم](#progress)
- [المهمة](#task)
- [الـ stream](#stream)
- [عنوان الطرفية](#terminal-title)
- [مسح الطرفية](#clear)
- [اعتبارات الطرفية](#terminal-considerations)
- [البيئات غير المدعومة والبدائل](#fallbacks)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

[Laravel Prompts](https://github.com/laravel/prompts) package بلغة PHP لإضافة نماذج جميلة وسهلة الاستخدام إلى تطبيقات سطر الأوامر، بميزات تشبه ما في المتصفحات مثل النص التوضيحي (placeholder) والتحقق (validation).

<img src="https://laravel.com/img/docs/prompts-example.png">

تُعدّ Laravel Prompts مثالية لاستقبال مدخلات المستخدم في [أوامر الـ console في Artisan](/docs/{{version}}/artisan#writing-commands)، لكن يمكن استخدامها أيضًا في أي مشروع PHP يعمل في سطر الأوامر.

> [!NOTE]
> تدعم Laravel Prompts أنظمة macOS وLinux وWindows عبر WSL. لمزيد من المعلومات، راجع توثيقنا حول [البيئات غير المدعومة والبدائل](#fallbacks).

<a name="installation"></a>
## التثبيت

تأتي Laravel Prompts مضمَّنة مسبقًا في أحدث إصدار من Laravel.

ويمكن أيضًا تثبيت Laravel Prompts في مشاريع PHP الأخرى لديك باستخدام مدير الـ packages Composer:

```shell
composer require laravel/prompts
```

<a name="available-prompts"></a>
## الـ prompts المتاحة

<a name="text"></a>
### النص

تعرض الدالة `text` على المستخدم السؤال المعطى، وتستقبل إجابته، ثم تُرجعها:

```php
use function Laravel\Prompts\text;

$name = text('What is your name?');
```

ويمكنك أيضًا إضافة نص توضيحي (placeholder) وقيمة افتراضية وتلميح معلوماتي:

```php
$name = text(
    label: 'What is your name?',
    placeholder: 'E.g. Taylor Otwell',
    default: $user?->name,
    hint: 'This will be displayed on your profile.'
);
```

<a name="text-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$name = text(
    label: 'What is your name?',
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$name = text(
    label: 'What is your name?',
    required: 'Your name is required.'
);
```

<a name="text-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$name = text(
    label: 'What is your name?',
    validate: fn (string $value) => match (true) {
        strlen($value) < 3 => 'The name must be at least 3 characters.',
        strlen($value) > 255 => 'The name must not exceed 255 characters.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

وبدلًا من ذلك، يمكنك الاستفادة من قوة [الـ validator](/docs/{{version}}/validation) في Laravel. وللقيام بذلك، مرّر إلى الوسيط `validate` مصفوفة (array) تحتوي على اسم السمة (attribute) وقواعد التحقق المطلوبة:

```php
$name = text(
    label: 'What is your name?',
    validate: ['name' => 'required|max:255|unique:users']
);
```

<a name="textarea"></a>
### منطقة النص

تعرض الدالة `textarea` على المستخدم السؤال المعطى، وتستقبل إجابته عبر منطقة نص متعددة الأسطر، ثم تُرجعها:

```php
use function Laravel\Prompts\textarea;

$story = textarea('Tell me a story.');
```

ويمكنك أيضًا إضافة نص توضيحي وقيمة افتراضية وتلميح معلوماتي:

```php
$story = textarea(
    label: 'Tell me a story.',
    placeholder: 'This is a story about...',
    hint: 'This will be displayed on your profile.'
);
```

<a name="textarea-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$story = textarea(
    label: 'Tell me a story.',
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$story = textarea(
    label: 'Tell me a story.',
    required: 'A story is required.'
);
```

<a name="textarea-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$story = textarea(
    label: 'Tell me a story.',
    validate: fn (string $value) => match (true) {
        strlen($value) < 250 => 'The story must be at least 250 characters.',
        strlen($value) > 10000 => 'The story must not exceed 10,000 characters.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

وبدلًا من ذلك، يمكنك الاستفادة من قوة [الـ validator](/docs/{{version}}/validation) في Laravel. وللقيام بذلك، مرّر إلى الوسيط `validate` مصفوفة (array) تحتوي على اسم السمة (attribute) وقواعد التحقق المطلوبة:

```php
$story = textarea(
    label: 'Tell me a story.',
    validate: ['story' => 'required|max:10000']
);
```

<a name="number"></a>
### الرقم

تعرض الدالة `number` على المستخدم السؤال المعطى، وتستقبل إدخاله الرقمي، ثم تُرجعه. وتتيح الدالة `number` للمستخدم استخدام مفتاحَي السهم لأعلى ولأسفل لتغيير الرقم:

```php
use function Laravel\Prompts\number;

$number = number('How many copies would you like?');
```

ويمكنك أيضًا إضافة نص توضيحي وقيمة افتراضية وتلميح معلوماتي:

```php
$name = number(
    label: 'How many copies would you like?',
    placeholder: '5',
    default: 1,
    hint: 'This will be determine how many copies to create.'
);
```

<a name="number-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$copies = number(
    label: 'How many copies would you like?',
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$copies = number(
    label: 'How many copies would you like?',
    required: 'A number of copies is required.'
);
```

<a name="number-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$copies = number(
    label: 'How many copies would you like?',
    validate: fn (?int $value) => match (true) {
        $value < 1 => 'At least one copy is required.',
        $value > 100 => 'You may not create more than 100 copies.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

وبدلًا من ذلك، يمكنك الاستفادة من قوة [الـ validator](/docs/{{version}}/validation) في Laravel. وللقيام بذلك، مرّر إلى الوسيط `validate` مصفوفة (array) تحتوي على اسم السمة (attribute) وقواعد التحقق المطلوبة:

```php
$copies = number(
    label: 'How many copies would you like?',
    validate: ['copies' => 'required|integer|min:1|max:100']
);
```

<a name="password"></a>
### كلمة المرور

الدالة `password` مشابهة للدالة `text`، لكن ما يُدخله المستخدم يُحجب أثناء كتابته في الطرفية (terminal). وهذا مفيد عند طلب معلومات حساسة مثل كلمات المرور:

```php
use function Laravel\Prompts\password;

$password = password('What is your password?');
```

ويمكنك أيضًا إضافة نص توضيحي وتلميح معلوماتي:

```php
$password = password(
    label: 'What is your password?',
    placeholder: 'password',
    hint: 'Minimum 8 characters.'
);
```

<a name="password-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$password = password(
    label: 'What is your password?',
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$password = password(
    label: 'What is your password?',
    required: 'The password is required.'
);
```

<a name="password-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$password = password(
    label: 'What is your password?',
    validate: fn (string $value) => match (true) {
        strlen($value) < 8 => 'The password must be at least 8 characters.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

وبدلًا من ذلك، يمكنك الاستفادة من قوة [الـ validator](/docs/{{version}}/validation) في Laravel. وللقيام بذلك، مرّر إلى الوسيط `validate` مصفوفة (array) تحتوي على اسم السمة (attribute) وقواعد التحقق المطلوبة:

```php
$password = password(
    label: 'What is your password?',
    validate: ['password' => 'min:8']
);
```

<a name="confirm"></a>
### التأكيد

إذا احتجت إلى طلب تأكيد «نعم أو لا» من المستخدم، فيمكنك استخدام الدالة `confirm`. ويمكن للمستخدمين استخدام مفاتيح الأسهم أو الضغط على `y` أو `n` لاختيار إجابتهم. وتُرجع هذه الدالة (function) إما `true` أو `false`.

```php
use function Laravel\Prompts\confirm;

$confirmed = confirm('Do you accept the terms?');
```

ويمكنك أيضًا إضافة قيمة افتراضية، وصياغة مخصصة لتسميتَي «نعم» و«لا»، وتلميح معلوماتي:

```php
$confirmed = confirm(
    label: 'Do you accept the terms?',
    default: false,
    yes: 'I accept',
    no: 'I decline',
    hint: 'The terms must be accepted to continue.'
);
```

<a name="confirm-required"></a>
#### اشتراط «نعم»

عند الحاجة، يمكنك إلزام المستخدمين باختيار «نعم» بتمرير الوسيط `required`:

```php
$confirmed = confirm(
    label: 'Do you accept the terms?',
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$confirmed = confirm(
    label: 'Do you accept the terms?',
    required: 'You must accept the terms to continue.'
);
```

<a name="select"></a>
### الاختيار

إذا احتجت إلى أن يختار المستخدم من مجموعة محددة مسبقًا من الخيارات، فيمكنك استخدام الدالة `select`:

```php
use function Laravel\Prompts\select;

$role = select(
    label: 'What role should the user have?',
    options: ['Member', 'Contributor', 'Owner']
);
```

ويمكنك أيضًا تحديد الخيار الافتراضي وتلميح معلوماتي:

```php
$role = select(
    label: 'What role should the user have?',
    options: ['Member', 'Contributor', 'Owner'],
    default: 'Owner',
    hint: 'The role may be changed at any time.'
);
```

ويمكنك أيضًا تمرير مصفوفة ترابطية (associative array) إلى الوسيط `options` ليُرجَع المفتاح المختار بدلًا من قيمته:

```php
$role = select(
    label: 'What role should the user have?',
    options: [
        'member' => 'Member',
        'contributor' => 'Contributor',
        'owner' => 'Owner',
    ],
    default: 'owner'
);
```

يُعرض ما يصل إلى خمسة خيارات قبل أن تبدأ القائمة بالتمرير. ويمكنك تخصيص ذلك بتمرير الوسيط `scroll`:

```php
$role = select(
    label: 'Which category would you like to assign?',
    options: Category::pluck('name', 'id'),
    scroll: 10
);
```

<a name="select-info"></a>
#### معلومات ثانوية

يمكن استخدام الوسيط `info` لعرض معلومات إضافية عن الخيار المميَّز (highlighted) حاليًا. وعند تمرير closure، فإنه يتلقى قيمة الخيار المميَّز حاليًا، وينبغي أن يُرجع سلسلة نصية (string) أو `null`:

```php
$role = select(
    label: 'What role should the user have?',
    options: [
        'member' => 'Member',
        'contributor' => 'Contributor',
        'owner' => 'Owner',
    ],
    info: fn (string $value) => match ($value) {
        'member' => 'Can view and comment.',
        'contributor' => 'Can view, comment, and edit.',
        'owner' => 'Full access to all resources.',
        default => null,
    }
);
```

ويمكنك أيضًا تمرير سلسلة نصية ثابتة إلى الوسيط `info` إذا كانت المعلومات لا تعتمد على الخيار المميَّز:

```php
$role = select(
    label: 'What role should the user have?',
    options: ['Member', 'Contributor', 'Owner'],
    info: 'The role may be changed at any time.'
);
```

<a name="select-validation"></a>
#### تحقق إضافي

بخلاف دوال (function) الـ prompts الأخرى، لا تقبل الدالة `select` الوسيط `required` لأنه لا يمكن ألّا يختار المستخدم شيئًا. ومع ذلك، يمكنك تمرير closure إلى الوسيط `validate` إذا أردت عرض خيار ما مع منع اختياره:

```php
$role = select(
    label: 'What role should the user have?',
    options: [
        'member' => 'Member',
        'contributor' => 'Contributor',
        'owner' => 'Owner',
    ],
    validate: fn (string $value) =>
        $value === 'owner' && User::where('role', 'owner')->exists()
            ? 'An owner already exists.'
            : null
);
```

إذا كان الوسيط `options` مصفوفة ترابطية (associative array)، فسيتلقى الـ closure المفتاح المختار، وإلا فسيتلقى القيمة المختارة. ويمكن للـ closure أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق (validation).

<a name="multiselect"></a>
### الاختيار المتعدد

إذا أردت أن يتمكن المستخدم من اختيار عدة خيارات، فيمكنك استخدام الدالة `multiselect`:

```php
use function Laravel\Prompts\multiselect;

$permissions = multiselect(
    label: 'What permissions should be assigned?',
    options: ['Read', 'Create', 'Update', 'Delete']
);
```

ويمكنك أيضًا تحديد الخيارات الافتراضية وتلميح معلوماتي:

```php
use function Laravel\Prompts\multiselect;

$permissions = multiselect(
    label: 'What permissions should be assigned?',
    options: ['Read', 'Create', 'Update', 'Delete'],
    default: ['Read', 'Create'],
    hint: 'Permissions may be updated at any time.'
);
```

ويمكنك أيضًا تمرير مصفوفة ترابطية (associative array) إلى الوسيط `options` لإرجاع مفاتيح الخيارات المختارة بدلًا من قيمها:

```php
$permissions = multiselect(
    label: 'What permissions should be assigned?',
    options: [
        'read' => 'Read',
        'create' => 'Create',
        'update' => 'Update',
        'delete' => 'Delete',
    ],
    default: ['read', 'create']
);
```

يُعرض ما يصل إلى خمسة خيارات قبل أن تبدأ القائمة بالتمرير. ويمكنك تخصيص ذلك بتمرير الوسيط `scroll`:

```php
$categories = multiselect(
    label: 'What categories should be assigned?',
    options: Category::pluck('name', 'id'),
    scroll: 10
);
```

<a name="multiselect-info"></a>
#### معلومات ثانوية

يمكن استخدام الوسيط `info` لعرض معلومات إضافية عن الخيار المميَّز حاليًا. وعند تمرير closure، فإنه يتلقى قيمة الخيار المميَّز حاليًا، وينبغي أن يُرجع سلسلة نصية (string) أو `null`:

```php
$permissions = multiselect(
    label: 'What permissions should be assigned?',
    options: [
        'read' => 'Read',
        'create' => 'Create',
        'update' => 'Update',
        'delete' => 'Delete',
    ],
    info: fn (string $value) => match ($value) {
        'read' => 'View resources and their properties.',
        'create' => 'Create new resources.',
        'update' => 'Modify existing resources.',
        'delete' => 'Permanently remove resources.',
        default => null,
    }
);
```

<a name="multiselect-required"></a>
#### اشتراط قيمة

افتراضيًا، يمكن للمستخدم ألّا يختار شيئًا أو أن يختار خيارًا واحدًا أو أكثر. ويمكنك تمرير الوسيط `required` لإلزامه باختيار خيار واحد على الأقل:

```php
$categories = multiselect(
    label: 'What categories should be assigned?',
    options: Category::pluck('name', 'id'),
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك تمرير سلسلة نصية (string) إلى الوسيط `required`:

```php
$categories = multiselect(
    label: 'What categories should be assigned?',
    options: Category::pluck('name', 'id'),
    required: 'You must select at least one category'
);
```

<a name="multiselect-validation"></a>
#### تحقق إضافي

يمكنك تمرير closure إلى الوسيط `validate` إذا أردت عرض خيار ما مع منع اختياره:

```php
$permissions = multiselect(
    label: 'What permissions should the user have?',
    options: [
        'read' => 'Read',
        'create' => 'Create',
        'update' => 'Update',
        'delete' => 'Delete',
    ],
    validate: fn (array $values) => ! in_array('read', $values)
        ? 'All users require the read permission.'
        : null
);
```

إذا كان الوسيط `options` مصفوفة ترابطية (associative array)، فسيتلقى الـ closure المفاتيح المختارة، وإلا فسيتلقى القيم المختارة. ويمكن للـ closure أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق (validation).

<a name="suggest"></a>
### الاقتراح

يمكن استخدام الدالة `suggest` لتوفير الإكمال التلقائي للخيارات الممكنة. وما زال بإمكان المستخدم تقديم أي إجابة، بغض النظر عن تلميحات الإكمال التلقائي:

```php
use function Laravel\Prompts\suggest;

$name = suggest('What is your name?', ['Taylor', 'Dayle']);
```

وبدلًا من ذلك، يمكنك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `suggest`. ويُستدعى الـ closure كلما كتب المستخدم حرفًا. وينبغي أن يقبل الـ closure معاملًا (parameter) نصيًا يحتوي على ما أدخله المستخدم حتى الآن، وأن يُرجع مصفوفة (array) من الخيارات للإكمال التلقائي:

```php
$name = suggest(
    label: 'What is your name?',
    options: fn ($value) => collect(['Taylor', 'Dayle'])
        ->filter(fn ($name) => Str::contains($name, $value, ignoreCase: true))
);
```

ويمكنك أيضًا إضافة نص توضيحي وقيمة افتراضية وتلميح معلوماتي:

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    placeholder: 'E.g. Taylor',
    default: $user?->name,
    hint: 'This will be displayed on your profile.'
);
```

<a name="suggest-info"></a>
#### معلومات ثانوية

يمكن استخدام الوسيط `info` لعرض معلومات إضافية عن الخيار المميَّز حاليًا. وعند تمرير closure، فإنه يتلقى قيمة الخيار المميَّز حاليًا، وينبغي أن يُرجع سلسلة نصية (string) أو `null`:

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    info: fn (string $value) => match ($value) {
        'Taylor' => 'Administrator',
        'Dayle' => 'Contributor',
        default => null,
    }
);
```

<a name="suggest-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    required: 'Your name is required.'
);
```

<a name="suggest-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    validate: fn (string $value) => match (true) {
        strlen($value) < 3 => 'The name must be at least 3 characters.',
        strlen($value) > 255 => 'The name must not exceed 255 characters.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

وبدلًا من ذلك، يمكنك الاستفادة من قوة [الـ validator](/docs/{{version}}/validation) في Laravel. وللقيام بذلك، مرّر إلى الوسيط `validate` مصفوفة (array) تحتوي على اسم السمة (attribute) وقواعد التحقق المطلوبة:

```php
$name = suggest(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle'],
    validate: ['name' => 'required|min:3|max:255']
);
```

<a name="search"></a>
### البحث

إذا كان لديك كثير من الخيارات ليختار منها المستخدم، فإن الدالة `search` تتيح له كتابة query للبحث لتصفية النتائج قبل استخدام مفاتيح الأسهم لاختيار أحد الخيارات:

```php
use function Laravel\Prompts\search;

$id = search(
    label: 'Search for the user that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : []
);
```

يتلقى الـ closure النص الذي كتبه المستخدم حتى الآن، ويجب أن يُرجع مصفوفة (array) من الخيارات. وإذا أرجعت مصفوفة ترابطية (associative array) فسيُرجَع مفتاح الخيار المختار، وإلا فستُرجَع قيمته.

وعند تصفية مصفوفة تنوي إرجاع قيمها، ينبغي استخدام الدالة `array_values` أو الدالة `values` في الـ collection لضمان ألّا تصبح المصفوفة ترابطية:

```php
$names = collect(['Taylor', 'Abigail']);

$selected = search(
    label: 'Search for the user that should receive the mail',
    options: fn (string $value) => $names
        ->filter(fn ($name) => Str::contains($name, $value, ignoreCase: true))
        ->values()
        ->all(),
);
```

ويمكنك أيضًا إضافة نص توضيحي وتلميح معلوماتي:

```php
$id = search(
    label: 'Search for the user that should receive the mail',
    placeholder: 'E.g. Taylor Otwell',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    hint: 'The user will receive an email immediately.'
);
```

يُعرض ما يصل إلى خمسة خيارات قبل أن تبدأ القائمة بالتمرير. ويمكنك تخصيص ذلك بتمرير الوسيط `scroll`:

```php
$id = search(
    label: 'Search for the user that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    scroll: 10
);
```

<a name="search-info"></a>
#### معلومات ثانوية

يمكن استخدام الوسيط `info` لعرض معلومات إضافية عن الخيار المميَّز حاليًا. وعند تمرير closure، فإنه يتلقى قيمة الخيار المميَّز حاليًا، وينبغي أن يُرجع سلسلة نصية (string) أو `null`:

```php
$id = search(
    label: 'Search for the user that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    info: fn (int $userId) => User::find($userId)?->email
);
```

<a name="search-validation"></a>
#### تحقق إضافي

إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$id = search(
    label: 'Search for the user that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    validate: function (int|string $value) {
        $user = User::findOrFail($value);

        if ($user->opted_out) {
            return 'This user has opted-out of receiving mail.';
        }
    }
);
```

إذا أرجع الـ closure الخاص بـ`options` مصفوفة ترابطية (associative array)، فسيتلقى الـ closure المفتاح المختار، وإلا فسيتلقى القيمة المختارة. ويمكن للـ closure أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

<a name="multisearch"></a>
### البحث المتعدد

إذا كان لديك كثير من الخيارات القابلة للبحث وأردت أن يتمكن المستخدم من اختيار عدة عناصر، فإن الدالة `multisearch` تتيح له كتابة query للبحث لتصفية النتائج قبل استخدام مفاتيح الأسهم ومفتاح المسافة لاختيار الخيارات:

```php
use function Laravel\Prompts\multisearch;

$ids = multisearch(
    'Search for users who should receive the mail',
    fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : []
);
```

يتلقى الـ closure النص الذي كتبه المستخدم حتى الآن، ويجب أن يُرجع مصفوفة (array) من الخيارات. وإذا أرجعت مصفوفة ترابطية (associative array) فستُرجَع مفاتيح الخيارات المختارة، وإلا فستُرجَع قيمها.

وعند تصفية مصفوفة تنوي إرجاع قيمها، ينبغي استخدام الدالة `array_values` أو الدالة `values` في الـ collection لضمان ألّا تصبح المصفوفة ترابطية:

```php
$names = collect(['Taylor', 'Abigail']);

$selected = multisearch(
    label: 'Search for users who should receive the mail',
    options: fn (string $value) => $names
        ->filter(fn ($name) => Str::contains($name, $value, ignoreCase: true))
        ->values()
        ->all(),
);
```

ويمكنك أيضًا إضافة نص توضيحي وتلميح معلوماتي:

```php
$ids = multisearch(
    label: 'Search for users who should receive the mail',
    placeholder: 'E.g. Taylor Otwell',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    hint: 'The user will receive an email immediately.'
);
```

يُعرض ما يصل إلى خمسة خيارات قبل أن تبدأ القائمة بالتمرير. ويمكنك تخصيص ذلك بتمرير الوسيط `scroll`:

```php
$ids = multisearch(
    label: 'Search for the users that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    scroll: 10
);
```

<a name="multisearch-info"></a>
#### معلومات ثانوية

يمكن استخدام الوسيط `info` لعرض معلومات إضافية عن الخيار المميَّز حاليًا. وعند تمرير closure، فإنه يتلقى قيمة الخيار المميَّز حاليًا، وينبغي أن يُرجع سلسلة نصية (string) أو `null`:

```php
$ids = multisearch(
    label: 'Search for the users that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    info: fn (int $userId) => User::find($userId)?->email
);
```

<a name="multisearch-required"></a>
#### اشتراط قيمة

افتراضيًا، يمكن للمستخدم ألّا يختار شيئًا أو أن يختار خيارًا واحدًا أو أكثر. ويمكنك تمرير الوسيط `required` لإلزامه باختيار خيار واحد على الأقل:

```php
$ids = multisearch(
    label: 'Search for the users that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string) إلى الوسيط `required`:

```php
$ids = multisearch(
    label: 'Search for the users that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    required: 'You must select at least one user.'
);
```

<a name="multisearch-validation"></a>
#### تحقق إضافي

إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$ids = multisearch(
    label: 'Search for the users that should receive the mail',
    options: fn (string $value) => strlen($value) > 0
        ? User::whereLike('name', "%{$value}%")->pluck('name', 'id')->all()
        : [],
    validate: function (array $values) {
        $optedOut = User::whereLike('name', '%a%')->findMany($values);

        if ($optedOut->isNotEmpty()) {
            return $optedOut->pluck('name')->join(', ', ', and ').' have opted out.';
        }
    }
);
```

إذا أرجع الـ closure الخاص بـ`options` مصفوفة ترابطية (associative array)، فسيتلقى الـ closure المفاتيح المختارة، وإلا فسيتلقى القيم المختارة. ويمكن للـ closure أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

<a name="pause"></a>
### الإيقاف المؤقت

يمكن استخدام الدالة `pause` لعرض نص معلوماتي للمستخدم وانتظار تأكيده رغبته في المتابعة بالضغط على مفتاح Enter / Return:

```php
use function Laravel\Prompts\pause;

pause('Press ENTER to continue.');
```

<a name="autocomplete"></a>
### الإكمال التلقائي

يمكن استخدام الدالة `autocomplete` لتوفير إكمال تلقائي مضمَّن في السطر للخيارات الممكنة. وأثناء كتابة المستخدم، تظهر الاقتراحات المطابقة لما أدخله على هيئة نص شبحي (ghost text) يمكن قبوله بالضغط على `Tab` أو مفتاح السهم الأيمن:

```php
use function Laravel\Prompts\autocomplete;

$name = autocomplete(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle', 'Jess', 'Nuno', 'Tim']
);
```

ويمكنك أيضًا إضافة نص توضيحي وقيمة افتراضية وتلميح معلوماتي:

```php
$name = autocomplete(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle', 'Jess', 'Nuno', 'Tim'],
    placeholder: 'E.g. Taylor',
    default: $user?->name,
    hint: 'Use tab to accept, up/down to cycle.'
);
```

<a name="autocomplete-closure"></a>
#### الخيارات الديناميكية

ويمكنك أيضًا تمرير closure لتوليد الخيارات ديناميكيًا بحسب ما يدخله المستخدم. ويُستدعى الـ closure كلما كتب المستخدم حرفًا، وينبغي أن يُرجع مصفوفة (array) من الخيارات للإكمال التلقائي:

```php
$file = autocomplete(
    label: 'Which file?',
    options: fn (string $value) => collect($files)
        ->filter(fn ($file) => str_starts_with(strtolower($file), strtolower($value)))
        ->values()
        ->all(),
);
```

<a name="autocomplete-required"></a>
#### القيم المطلوبة

إذا كنت تشترط إدخال قيمة، فيمكنك تمرير الوسيط `required`:

```php
$name = autocomplete(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle', 'Jess', 'Nuno', 'Tim'],
    required: true
);
```

وإذا أردت تخصيص رسالة التحقق (validation)، فيمكنك أيضًا تمرير سلسلة نصية (string):

```php
$name = autocomplete(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle', 'Jess', 'Nuno', 'Tim'],
    required: 'Your name is required.'
);
```

<a name="autocomplete-validation"></a>
#### تحقق إضافي

وأخيرًا، إذا أردت تنفيذ منطق تحقق (validation) إضافي، فيمكنك تمرير closure إلى الوسيط `validate`:

```php
$name = autocomplete(
    label: 'What is your name?',
    options: ['Taylor', 'Dayle', 'Jess', 'Nuno', 'Tim'],
    validate: fn (string $value) => match (true) {
        strlen($value) < 3 => 'The name must be at least 3 characters.',
        strlen($value) > 255 => 'The name must not exceed 255 characters.',
        default => null
    }
);
```

يتلقى الـ closure القيمة التي أُدخلت، ويمكنه أن يُرجع رسالة خطأ، أو `null` إذا نجح التحقق.

<a name="transforming-input-before-validation"></a>
## تحويل المدخلات قبل التحقق

قد ترغب أحيانًا في تحويل مدخلات الـ prompt قبل إجراء التحقق (validation). فمثلًا، قد تريد إزالة المسافات البيضاء من أي سلاسل نصية (string) مُدخلة. ولتحقيق ذلك، توفّر كثير من دوال (function) الـ prompts الوسيط `transform` الذي يقبل closure:

```php
$name = text(
    label: 'What is your name?',
    transform: fn (string $value) => trim($value),
    validate: fn (string $value) => match (true) {
        strlen($value) < 3 => 'The name must be at least 3 characters.',
        strlen($value) > 255 => 'The name must not exceed 255 characters.',
        default => null
    }
);
```

<a name="forms"></a>
## النماذج

غالبًا ما يكون لديك عدة prompts تُعرض بالتتابع لجمع المعلومات قبل تنفيذ إجراءات إضافية. ويمكنك استخدام الدالة `form` لإنشاء مجموعة من الـ prompts يُكملها المستخدم معًا:

```php
use function Laravel\Prompts\form;

$responses = form()
    ->text('What is your name?', required: true)
    ->password('What is your password?', validate: ['password' => 'min:8'])
    ->confirm('Do you accept the terms?')
    ->submit();
```

تُرجع الدالة `submit` مصفوفة (array) مفهرسة رقميًا تحتوي على جميع إجابات الـ prompts في النموذج. ومع ذلك، يمكنك تحديد اسم لكل prompt عبر الوسيط `name`. وعند تحديد الاسم، يمكن الوصول إلى إجابة الـ prompt المسمّى عبر ذلك الاسم:

```php
use App\Models\User;
use function Laravel\Prompts\form;

$responses = form()
    ->text('What is your name?', required: true, name: 'name')
    ->password(
        label: 'What is your password?',
        validate: ['password' => 'min:8'],
        name: 'password'
    )
    ->confirm('Do you accept the terms?')
    ->submit();

User::create([
    'name' => $responses['name'],
    'password' => $responses['password'],
]);
```

الفائدة الرئيسية من استخدام الدالة `form` هي قدرة المستخدم على العودة إلى الـ prompts السابقة في النموذج باستخدام `CTRL + U`. وهذا يتيح للمستخدم تصحيح الأخطاء أو تغيير اختياراته دون الحاجة إلى إلغاء النموذج بالكامل وإعادة تشغيله.

وإذا احتجت إلى تحكم أدق في prompt داخل نموذج، فيمكنك استدعاء الدالة `add` بدلًا من استدعاء إحدى دوال (function) الـ prompts مباشرةً. وتُمرَّر إلى الدالة `add` جميع الإجابات السابقة التي قدّمها المستخدم:

```php
use function Laravel\Prompts\form;
use function Laravel\Prompts\outro;
use function Laravel\Prompts\text;

$responses = form()
    ->text('What is your name?', required: true, name: 'name')
    ->add(function ($responses) {
        return text("How old are you, {$responses['name']}?");
    }, name: 'age')
    ->submit();

outro("Your name is {$responses['name']} and you are {$responses['age']} years old.");
```

<a name="informational-messages"></a>
## الرسائل المعلوماتية

يمكن استخدام الدوال `note` و`info` و`warning` و`error` و`alert` لعرض الرسائل المعلوماتية:

```php
use function Laravel\Prompts\info;

info('Package installed successfully.');
```

<a name="callouts"></a>
## مربعات التنبيه

تعرض الدالة `callout` رسالة داخل مربع مع تسمية ومحتوى. وتفيد مربعات التنبيه في عرض المعلومات المهمة التي ينبغي أن تبرز، مثل ملخصات النشر وتفاصيل الأخطاء وتحديثات الحالة:

```php
use function Laravel\Prompts\callout;

callout(
    label: 'Environment Configured',
    content: 'Your application is running in production mode with 4 workers.',
);
```

ويمكنك تمرير `warning` أو `error` قيمةً للوسيط `type` لتغيير الشكل المرئي لمربع التنبيه:

```php
callout(
    label: 'Deprecation Notice',
    content: 'The `--prefer-stable` flag will be removed in v4.0. Use `--stability=stable` instead.',
    type: 'warning',
);

callout(
    label: 'Database Connection Failed',
    content: 'Could not connect to MySQL on 127.0.0.1:3306.',
    type: 'error',
);
```

يضيف الوسيط `info` سطرًا ختاميًا إلى مربع التنبيه، وهو مفيد لعرض metadata مثل المعرّفات أو الطوابع الزمنية:

```php
callout(
    label: 'Deployment Summary',
    content: 'Your application was deployed to production.',
    info: 'deploy-id: d4f8a2c',
);
```

<a name="callout-rich-content"></a>
#### المحتوى الغني

بدلًا من تمرير سلسلة نصية (string)، يمكنك تمرير مصفوفة (array) من السلاسل النصية والعناصر لبناء مربعات تنبيه غنية ومنظّمة. ويوفّر الصنف `Element` factory methods لإنشاء العناوين والقوائم النقطية والقوائم المرقّمة وقوائم المفتاح والقيمة والروابط:

```php
use Laravel\Prompts\Elements\Element;

use function Laravel\Prompts\callout;

callout('Deployment Summary', [
    'Your application was deployed to production at 2024-03-15 14:32 UTC.',
    Element::heading('What Changed'),
    Element::bulletedList([
        'Migrated 3 pending database migrations',
        'Cleared and rebuilt route cache',
        'Restarted 4 queue workers',
    ]),
    Element::heading('Next Steps'),
    Element::numberedList([
        'Verify the health check endpoint at /up',
        'Monitor error rates for the next 15 minutes',
        'Confirm background jobs are processing',
    ]),
]);
```

ويمكنك أيضًا استخدام `Element::keyValueList` لعرض بيانات ذات تسميات:

```php
callout('Database Connection Failed', [
    'Could not connect to the database server.',
    Element::keyValueList([
        'Host' => '127.0.0.1',
        'Port' => '3306',
        'Database' => 'forge',
        'Status' => 'Connection refused',
    ]),
], type: 'error');
```

تنشئ الدالة `Element::link` رابطًا تشعبيًا قابلًا للنقر في الطرفيات (terminal) التي تدعم [OSC 8](https://gist.github.com/egmontkob/eb114294efbcd5adb1944c9f3cb5feda). ويمكنك تقديم رابط URL وحده، أو رابط URL مع تسمية مخصصة:

```php
callout('Server Health Check', [
    'Multiple services are reporting degraded performance.',
    Element::heading('Affected Services'),
    'Look here: '.Element::link('https://example.com/health', 'Health Dashboard'),
    Element::link('https://example.com/health'),
]);
```

وإذا لم تُقدَّم تسمية، فسيُعرض رابط URL نفسه نصًا للرابط التشعبي.

<a name="tables"></a>
## الجداول

تسهّل الدالة `table` عرض عدة صفوف وأعمدة من البيانات. وكل ما عليك فعله هو تقديم أسماء الأعمدة وبيانات الجدول:

```php
use function Laravel\Prompts\table;

table(
    headers: ['Name', 'Email'],
    rows: User::all(['name', 'email'])->toArray()
);
```

<a name="spin"></a>
## مؤشر الانتظار

تعرض الدالة `spin` مؤشر انتظار دوّارًا (spinner) مع رسالة اختيارية أثناء تنفيذ callback محدَّد. وهي تُستخدم للدلالة على العمليات الجارية، وتُرجع نتائج الـ callback عند اكتماله:

```php
use function Laravel\Prompts\spin;

$response = spin(
    callback: fn () => Http::get('http://example.com'),
    message: 'Fetching response...'
);
```

> [!WARNING]
> تتطلب الدالة `spin` امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php) لتحريك المؤشر. وعندما لا يكون هذا الامتداد متاحًا، ستظهر نسخة ثابتة من المؤشر بدلًا من ذلك.

<a name="progress"></a>
## أشرطة التقدم

في المهام طويلة التشغيل، قد يفيد عرض شريط تقدم يُعلم المستخدمين بمدى اكتمال المهمة. وباستخدام الدالة `progress` سيعرض Laravel شريط تقدم ويقدّمه مع كل تكرار على قيمة قابلة للتكرار (iterable) معطاة:

```php
use function Laravel\Prompts\progress;

$users = progress(
    label: 'Updating users',
    steps: User::all(),
    callback: fn ($user) => $this->performTask($user)
);
```

تعمل الدالة `progress` عمل دالة (function) map، وتُرجع مصفوفة (array) تحتوي على القيمة المُرجَعة من كل تكرار للـ callback.

ويمكن للـ callback أيضًا أن يقبل نسخة `Laravel\Prompts\Progress`، ما يتيح لك تعديل التسمية والتلميح في كل تكرار:

```php
$users = progress(
    label: 'Updating users',
    steps: User::all(),
    callback: function ($user, $progress) {
        $progress
            ->label("Updating {$user->name}")
            ->hint("Created on {$user->created_at}");

        return $this->performTask($user);
    },
    hint: 'This may take some time.'
);
```

قد تحتاج أحيانًا إلى تحكم يدوي أكبر في كيفية تقدّم شريط التقدم. أولًا، حدّد العدد الكلي للخطوات التي ستمرّ بها العملية. ثم قدّم الشريط عبر الدالة `advance` بعد معالجة كل عنصر:

```php
$progress = progress(label: 'Updating users', steps: 10);

$users = User::all();

$progress->start();

foreach ($users as $user) {
    $this->performTask($user);

    $progress->advance();
}

$progress->finish();
```

<a name="task"></a>
## المهمة

تعرض الدالة `task` مهمة ذات تسمية مع مؤشر انتظار دوّار ومنطقة مخرجات حية متمرّرة أثناء تنفيذ callback معطى. وهي مثالية لتغليف العمليات طويلة التشغيل مثل تثبيت الـ dependencies أو سكربتات النشر، إذ تتيح رؤية فورية لما يحدث:

```php
use function Laravel\Prompts\task;

task(
    label: 'Installing dependencies',
    callback: function ($logger) {
        // Long-running process...
    }
);
```

يتلقى الـ callback نسخة `Logger` يمكنك استخدامها لعرض أسطر السجل ورسائل الحالة والنص الذي يصل عبر streaming في منطقة مخرجات المهمة.

> [!WARNING]
> تتطلب الدالة `task` امتداد PHP [PCNTL](https://www.php.net/manual/en/book.pcntl.php) لتحريك المؤشر. وعندما لا يكون هذا الامتداد متاحًا، ستظهر نسخة ثابتة من المهمة بدلًا من ذلك.

<a name="task-logging"></a>
#### تسجيل الأسطر

تكتب الدالة `line` سطر سجل واحدًا في منطقة المخرجات المتمرّرة الخاصة بالمهمة:

```php
task(
    label: 'Installing dependencies',
    callback: function ($logger) {
        $logger->line('Resolving packages...');
        // ...
        $logger->line('Downloading laravel/framework');
        // ...
    }
);
```

<a name="task-status-messages"></a>
#### رسائل الحالة

يمكنك استخدام الدوال `success` و`warning` و`error` لعرض رسائل الحالة. وتظهر هذه الرسائل ثابتة ومميّزة فوق منطقة السجل المتمرّرة:

```php
task(
    label: 'Deploying application',
    callback: function ($logger) {
        $logger->line('Pulling latest changes...');
        // ...
        $logger->success('Changes pulled!');

        $logger->line('Running migrations...');
        // ...
        $logger->warning('No new migrations to run.');

        $logger->line('Clearing cache...');
        // ...
        $logger->success('Cache cleared!');
    }
);
```

<a name="task-label"></a>
#### تحديث التسمية

تتيح لك الدالة `label` تحديث تسمية المهمة أثناء تشغيلها:

```php
task(
    label: 'Starting deployment...',
    callback: function ($logger) {
        $logger->label('Pulling latest changes...');
        // ...
        $logger->label('Running migrations...');
        // ...
        $logger->label('Clearing cache...');
        // ...
    }
);
```

<a name="task-sub-label"></a>
#### عرض تسمية فرعية

تعرض الدالة `subLabel` سطرًا خافتًا تحت التسمية الرئيسية للمهمة، وهو مفيد لإيصال حالة مؤقتة مثل الخطوة الجارية حاليًا. مرّر سلسلة نصية (string) فارغة لمسح التسمية الفرعية:

```php
task(
    label: 'Deploying',
    callback: function ($logger) {
        $logger->subLabel('Building assets...');
        // ...
        $logger->subLabel('Running migrations...');
        // ...
        $logger->subLabel('');
    }
);
```

ويمكنك أيضًا تقديم تسمية فرعية أولية عبر الوسيط `subLabel`:

```php
task(
    label: 'Deploying',
    callback: function ($logger) {
        // ...
    },
    subLabel: 'Preparing...'
);
```

<a name="task-streaming"></a>
#### عمل streaming للنص

في العمليات التي تنتج مخرجاتها تدريجيًا، مثل الاستجابات التي يولّدها الذكاء الاصطناعي، تتيح لك الدالة `partial` بثّ النص بأسلوب streaming كلمة بكلمة أو جزءًا بجزء. وبعد اكتمال الـ stream، استدعِ `commitPartial` لإنهاء المخرجات:

```php
task(
    label: 'Generating response...',
    callback: function ($logger) {
        foreach ($words as $word) {
            $logger->partial($word . ' ');
        }

        $logger->commitPartial();
    }
);
```

<a name="task-limit"></a>
#### تخصيص حد المخرجات

افتراضيًا، تعرض المهمة حتى 10 أسطر من المخرجات المتمرّرة. ويمكنك تخصيص ذلك عبر الوسيط `limit`:

```php
task(
    label: 'Installing dependencies',
    callback: function ($logger) {
        // ...
    },
    limit: 20
);
```

<a name="task-keep-summary"></a>
#### الاحتفاظ بالملخص

افتراضيًا، تُمسح مخرجات المهمة بمجرد انتهاء الـ callback. وإذا أردت إبقاء رسائل الحالة على الشاشة بعد اكتمال المهمة، فيمكنك تمرير الوسيط `keepSummary`:

```php
task(
    label: 'Deploying',
    callback: function ($logger) {
        $logger->success('Assets built');
        // ...
        $logger->success('Migrations complete');
    },
    keepSummary: true,
);
```

<a name="stream"></a>
## الـ stream

تعرض الدالة `stream` نصًا يصل إلى الطرفية (terminal) بأسلوب streaming، وهي مثالية لعرض المحتوى الذي يولّده الذكاء الاصطناعي أو أي نص يصل تدريجيًا:

```php
use function Laravel\Prompts\stream;

$stream = stream();

foreach ($words as $word) {
    $stream->append($word . ' ');
    usleep(25_000); // Simulate delay between chunks...
}

$stream->close();
```

تضيف الدالة `append` نصًا إلى الـ stream، وتعرضه بتأثير ظهور تدريجي. وبعد اكتمال الـ stream، استدعِ الدالة `close` لإنهاء المخرجات واستعادة الـ cursor.

<a name="terminal-title"></a>
## عنوان الطرفية

تحدّث الدالة `title` عنوان نافذة الطرفية (terminal) الخاصة بالمستخدم أو علامة التبويب فيها:

```php
use function Laravel\Prompts\title;

title('Installing Dependencies');
```

ولإعادة عنوان الطرفية إلى قيمته الافتراضية، مرّر سلسلة نصية (string) فارغة:

```php
title('');
```

<a name="clear"></a>
## مسح الطرفية

يمكن استخدام الدالة `clear` لمسح الطرفية (terminal) الخاصة بالمستخدم:

```php
use function Laravel\Prompts\clear;

clear();
```

<a name="terminal-considerations"></a>
## اعتبارات الطرفية

<a name="terminal-width"></a>
#### عرض الطرفية

إذا تجاوز طول أي تسمية أو خيار أو رسالة تحقق (validation) عدد «الأعمدة» في الطرفية (terminal) الخاصة بالمستخدم، فسيُقتطع تلقائيًا ليناسبها. فكّر في تقليل طول هذه النصوص إذا كان مستخدموك قد يستخدمون طرفيات أضيق. والحد الأقصى الآمن عادةً هو 74 حرفًا لدعم طرفية بعرض 80 حرفًا.

<a name="terminal-height"></a>
#### ارتفاع الطرفية

في أي من الـ prompts التي تقبل الوسيط `scroll`، تُخفَّض القيمة المضبوطة تلقائيًا لتناسب ارتفاع الطرفية (terminal) الخاصة بالمستخدم، مع ترك مساحة لرسالة تحقق (validation).

<a name="fallbacks"></a>
## البيئات غير المدعومة والبدائل

تدعم Laravel Prompts أنظمة macOS وLinux وWindows عبر WSL. وبسبب قيود في إصدار PHP لنظام Windows، لا يمكن حاليًا استخدام Laravel Prompts على Windows خارج WSL.

ولهذا السبب، تدعم Laravel Prompts الرجوع إلى تنفيذ بديل مثل [Symfony Console Question Helper](https://symfony.com/doc/current/components/console/helpers/questionhelper.html).

> [!NOTE]
> عند استخدام Laravel Prompts مع إطار العمل (framework) Laravel، تكون البدائل الخاصة بكل prompt مضبوطة لك وتُفعَّل تلقائيًا في البيئات غير المدعومة.

<a name="fallback-conditions"></a>
#### شروط الرجوع إلى البديل

إذا كنت لا تستخدم Laravel أو احتجت إلى تخصيص وقت استخدام سلوك البديل، فيمكنك تمرير قيمة منطقية (boolean) إلى الدالة `fallbackWhen` الثابتة (static) في الصنف `Prompt`:

```php
use Laravel\Prompts\Prompt;

Prompt::fallbackWhen(
    ! $input->isInteractive() || windows_os() || app()->runningUnitTests()
);
```

<a name="fallback-behavior"></a>
#### سلوك البديل

إذا كنت لا تستخدم Laravel أو احتجت إلى تخصيص سلوك البديل، فيمكنك تمرير closure إلى الدالة `fallbackUsing` الثابتة (static) في كل صنف (class) من أصناف الـ prompts:

```php
use Laravel\Prompts\TextPrompt;
use Symfony\Component\Console\Question\Question;
use Symfony\Component\Console\Style\SymfonyStyle;

TextPrompt::fallbackUsing(function (TextPrompt $prompt) use ($input, $output) {
    $question = (new Question($prompt->label, $prompt->default ?: null))
        ->setValidator(function ($answer) use ($prompt) {
            if ($prompt->required && $answer === null) {
                throw new \RuntimeException(
                    is_string($prompt->required) ? $prompt->required : 'Required.'
                );
            }

            if ($prompt->validate) {
                $error = ($prompt->validate)($answer ?? '');

                if ($error) {
                    throw new \RuntimeException($error);
                }
            }

            return $answer;
        });

    return (new SymfonyStyle($input, $output))
        ->askQuestion($question);
});
```

يجب ضبط البدائل بشكل منفصل لكل صنف من أصناف الـ prompts. ويتلقى الـ closure نسخة (instance) من صنف الـ prompt، ويجب أن يُرجع قيمة من نوع (type) مناسب لذلك الـ prompt.

<a name="testing"></a>
## الاختبار

يوفّر Laravel مجموعة متنوعة من الدوال لاختبار ما إذا كان أمرك يعرض رسائل الـ prompts المتوقعة:

```php tab=Pest
test('report generation', function () {
    $this->artisan('report:generate')
        ->expectsPromptsInfo('Welcome to the application!')
        ->expectsPromptsWarning('This action cannot be undone')
        ->expectsPromptsError('Something went wrong')
        ->expectsPromptsAlert('Important notice!')
        ->expectsPromptsIntro('Starting process...')
        ->expectsPromptsOutro('Process completed!')
        ->expectsPromptsTable(
            headers: ['Name', 'Email'],
            rows: [
                ['Taylor Otwell', 'taylor@example.com'],
                ['Jason Beggs', 'jason@example.com'],
            ]
        )
        ->assertExitCode(0);
});
```

```php tab=PHPUnit
public function test_report_generation(): void
{
    $this->artisan('report:generate')
        ->expectsPromptsInfo('Welcome to the application!')
        ->expectsPromptsWarning('This action cannot be undone')
        ->expectsPromptsError('Something went wrong')
        ->expectsPromptsAlert('Important notice!')
        ->expectsPromptsIntro('Starting process...')
        ->expectsPromptsOutro('Process completed!')
        ->expectsPromptsTable(
            headers: ['Name', 'Email'],
            rows: [
                ['Taylor Otwell', 'taylor@example.com'],
                ['Jason Beggs', 'jason@example.com'],
            ]
        )
        ->assertExitCode(0);
}
```
