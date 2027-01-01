# التوطين

- [مقدمة](#introduction)
    - [نشر ملفات اللغة](#publishing-the-language-files)
    - [إعداد اللغة المحلية](#configuring-the-locale)
    - [لغة صيغ الجمع](#pluralization-language)
- [تعريف نصوص الترجمة](#defining-translation-strings)
    - [استخدام المفاتيح القصيرة](#using-short-keys)
    - [استخدام نصوص الترجمة مفاتيح](#using-translation-strings-as-keys)
- [جلب نصوص الترجمة](#retrieving-translation-strings)
    - [استبدال المعاملات في نصوص الترجمة](#replacing-parameters-in-translation-strings)
    - [صيغ الجمع](#pluralization)
- [تجاوز ملفات اللغة في الـ packages](#overriding-package-language-files)

<a name="introduction"></a>
## مقدمة

> [!NOTE]
> لا يتضمن الهيكل الأساسي لتطبيق Laravel المجلد `lang` افتراضيًا. إذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها عبر أمر Artisan `lang:publish`.

توفّر ميزات التوطين (localization) في Laravel طريقة مريحة لجلب النصوص بلغات متعددة، مما يسهّل عليك دعم عدة لغات داخل تطبيقك.

يوفّر Laravel طريقتين لإدارة نصوص الترجمة. الأولى أن تُخزَّن نصوص اللغة في ملفات داخل المجلد `lang` في تطبيقك، وقد يضم هذا المجلد مجلدًا فرعيًا لكل لغة يدعمها التطبيق. وهذه هي الطريقة التي يستخدمها Laravel لإدارة نصوص الترجمة في ميزاته المدمجة، مثل رسائل أخطاء التحقق (validation):

```text
/lang
    /en
        messages.php
    /es
        messages.php
```

أما الطريقة الثانية فهي تعريف نصوص الترجمة داخل ملفات JSON توضع في المجلد `lang`. وعند اتباع هذه الطريقة، يكون لكل لغة يدعمها تطبيقك ملف JSON مقابل لها في هذا المجلد. ويُوصى بهذه الطريقة للتطبيقات التي تضم عددًا كبيرًا من النصوص القابلة للترجمة:

```text
/lang
    en.json
    es.json
```

سنتناول في هذا التوثيق كل طريقة من طرق إدارة نصوص الترجمة.

<a name="publishing-the-language-files"></a>
### نشر ملفات اللغة

لا يتضمن الهيكل الأساسي لتطبيق Laravel المجلد `lang` افتراضيًا. إذا أردت تخصيص ملفات اللغة في Laravel أو إنشاء ملفاتك الخاصة، فعليك تهيئة المجلد `lang` عبر أمر Artisan `lang:publish`. سينشئ الأمر `lang:publish` المجلد `lang` في تطبيقك وينشر فيه المجموعة الافتراضية من ملفات اللغة التي يستخدمها Laravel:

```shell
php artisan lang:publish
```

<a name="configuring-the-locale"></a>
### إعداد اللغة المحلية

تُخزَّن اللغة الافتراضية لتطبيقك في خيار الإعدادات `locale` في ملف الإعدادات `config/app.php`، ويُضبط عادةً عبر متغير البيئة `APP_LOCALE`. ويمكنك تعديل هذه القيمة بما يناسب احتياجات تطبيقك.

ويمكنك أيضًا إعداد «لغة احتياطية» (fallback language)، تُستخدم حين لا تتضمن اللغة الافتراضية نص ترجمة معيّنًا. وكما في اللغة الافتراضية، تُعدّ اللغة الاحتياطية في ملف الإعدادات `config/app.php`، وتُضبط قيمتها عادةً عبر متغير البيئة `APP_FALLBACK_LOCALE`.

ويمكنك تعديل اللغة الافتراضية لطلب (request) HTTP واحد في وقت التشغيل (runtime) باستخدام الدالة `setLocale` التي يوفّرها الـ facade `App`:

```php
use Illuminate\Support\Facades\App;

Route::get('/greeting/{locale}', function (string $locale) {
    if (! in_array($locale, ['en', 'es', 'fr'])) {
        abort(400);
    }

    App::setLocale($locale);

    // ...
});
```

<a name="determining-the-current-locale"></a>
#### معرفة اللغة المحلية الحالية

يمكنك استخدام الدالتين `currentLocale` و`isLocale` في الـ facade `App` لمعرفة اللغة المحلية (locale) الحالية أو للتحقق من أنها تساوي قيمة معيّنة:

```php
use Illuminate\Support\Facades\App;

$locale = App::currentLocale();

if (App::isLocale('en')) {
    // ...
}
```

<a name="pluralization-language"></a>
### لغة صيغ الجمع

<style>
.code-list-no-flex-break code {
    display: contents !important;
}
</style>

<div class="code-list-no-flex-break">

يمكنك توجيه «مُجمِّع» Laravel (pluralizer)، الذي يستخدمه Eloquent وأجزاء أخرى من إطار العمل (framework) لتحويل السلاسل النصية (string) من المفرد إلى الجمع، إلى استخدام لغة غير الإنجليزية. ويتم ذلك باستدعاء الدالة `useLanguage` داخل الدالة `boot` في أحد الـ service providers في تطبيقك. واللغات التي يدعمها المُجمِّع حاليًا هي: `french` و`norwegian-bokmal` و`portuguese` و`spanish` و`turkish`:

</div>

```php
use Illuminate\Support\Pluralizer;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Pluralizer::useLanguage('spanish');

    // ...
}
```

> [!WARNING]
> إذا خصّصت لغة المُجمِّع، فعليك تحديد [أسماء الجداول](/docs/{{version}}/eloquent#table-names) في الـ Eloquent models صراحةً.

<a name="defining-translation-strings"></a>
## تعريف نصوص الترجمة

<a name="using-short-keys"></a>
### استخدام المفاتيح القصيرة

تُخزَّن نصوص الترجمة عادةً في ملفات داخل المجلد `lang`. وينبغي أن يضم هذا المجلد مجلدًا فرعيًا لكل لغة يدعمها تطبيقك. وهذه هي الطريقة التي يستخدمها Laravel لإدارة نصوص الترجمة في ميزاته المدمجة، مثل رسائل أخطاء التحقق (validation):

```text
/lang
    /en
        messages.php
    /es
        messages.php
```

تُرجع جميع ملفات اللغة مصفوفة (array) من السلاسل النصية (string) ذات المفاتيح. على سبيل المثال:

```php
<?php

// lang/en/messages.php

return [
    'welcome' => 'Welcome to our application!',
];
```

> [!WARNING]
> بالنسبة إلى اللغات التي تختلف باختلاف المنطقة، ينبغي أن تسمّي مجلدات اللغة وفق المعيار ISO 15897. فمثلًا، يجب استخدام «en_GB» للإنجليزية البريطانية بدلًا من «en-gb».

<a name="using-translation-strings-as-keys"></a>
### استخدام نصوص الترجمة مفاتيح

في التطبيقات التي تضم عددًا كبيرًا من النصوص القابلة للترجمة، قد يصبح تعريف كل نص بـ«مفتاح قصير» مربكًا عند الإشارة إلى المفاتيح في الـ views، كما أن الاستمرار في ابتكار مفتاح لكل نص ترجمة يدعمه تطبيقك أمر مرهق.

ولهذا السبب، يدعم Laravel أيضًا تعريف نصوص الترجمة باستخدام الترجمة «الافتراضية» للنص مفتاحًا له. وتُخزَّن ملفات اللغة التي تستخدم نصوص الترجمة مفاتيح على هيئة ملفات JSON في المجلد `lang`. فمثلًا، إذا كان لتطبيقك ترجمة إسبانية، فعليك إنشاء الملف `lang/es.json`:

```json
{
    "I love programming.": "Me encanta programar."
}
```

#### تعارض المفاتيح مع الملفات

يجب ألا تعرّف مفاتيح نصوص ترجمة تتعارض مع أسماء ملفات ترجمة أخرى. فمثلًا، إذا ترجمت `__('Action')` للغة المحلية (locale) «NL» بينما يوجد الملف `nl/action.php` ولا يوجد الملف `nl.json`، فسيُرجع المترجم المحتوى الكامل للملف `nl/action.php`.

<a name="retrieving-translation-strings"></a>
## جلب نصوص الترجمة

يمكنك جلب نصوص الترجمة من ملفات اللغة باستخدام الدالة المساعدة `__`. وإذا كنت تستخدم «المفاتيح القصيرة» لتعريف نصوص الترجمة، فعليك تمرير الملف الذي يحتوي على المفتاح، ثم المفتاح نفسه، إلى الدالة `__` بصياغة (syntax) «النقاط». فمثلًا، لنجلب نص الترجمة `welcome` من ملف اللغة `lang/en/messages.php`:

```php
echo __('messages.welcome');
```

إذا لم يوجد نص الترجمة المحدد، فستُرجع الدالة `__` مفتاح نص الترجمة. ففي المثال أعلاه، ستُرجع الدالة `__` القيمة `messages.welcome` إذا لم يوجد نص الترجمة.

وإذا كنت تستخدم [نصوص الترجمة الافتراضية مفاتيح للترجمة](#using-translation-strings-as-keys)، فعليك تمرير الترجمة الافتراضية لنصك إلى الدالة `__`؛

```php
echo __('I love programming.');
```

ومرة أخرى، إذا لم يوجد نص الترجمة، فستُرجع الدالة `__` مفتاح نص الترجمة الذي مُرّر إليها.

وإذا كنت تستخدم [الـ Blade templating engine](/docs/{{version}}/blade)، فيمكنك استخدام صياغة الطباعة `{{ }}` لعرض نص الترجمة:

```blade
{{ __('messages.welcome') }}
```

<a name="replacing-parameters-in-translation-strings"></a>
### استبدال المعاملات في نصوص الترجمة

يمكنك إن شئت تعريف عناصر نائبة (placeholders) في نصوص الترجمة. وتبدأ جميع العناصر النائبة بالرمز `:`. فمثلًا، يمكنك تعريف رسالة ترحيب تتضمن عنصرًا نائبًا للاسم:

```php
'welcome' => 'Welcome, :name',
```

ولاستبدال العناصر النائبة عند جلب نص الترجمة، يمكنك تمرير مصفوفة (array) من القيم البديلة وسيطًا (argument) ثانيًا إلى الدالة `__`:

```php
echo __('messages.welcome', ['name' => 'dayle']);
```

وإذا كان العنصر النائب مكتوبًا بأحرف كبيرة بالكامل، أو كان حرفه الأول فقط كبيرًا، فستُكتب القيمة المترجمة بالحالة نفسها:

```php
'welcome' => 'Welcome, :NAME', // Welcome, DAYLE
'goodbye' => 'Goodbye, :Name', // Goodbye, Dayle
```

> [!WARNING]
> لا تهرّب الدالة `__` محارف نص الترجمة ولا قيمه البديلة (escape). وعند عرض نص ترجمة في الـ Blade template، ينبغي أن تستخدم صياغة (syntax) الطباعة `{{ }}` ليُهرَّب الخرج. أما الـ Blade directives `@lang` و`@choice` فتعرض نص الترجمة دون تهريب، مثل الصياغة `{!! !!}`، لذا عليك تهريب أي قيم بديلة يدخلها المستخدم بنفسك: `@lang('messages.welcome', ['name' => e($user->name)])`.

<a name="object-replacement-formatting"></a>
#### تنسيق الكائنات البديلة

إذا حاولت تمرير كائن (object) عنصرًا نائبًا في الترجمة، فستُستدعى الدالة `__toString` في ذلك الكائن. والدالة [__toString](https://www.php.net/manual/en/language.oop5.magic.php#object.tostring) هي إحدى «الدوال السحرية» (magic method) المدمجة في PHP. ومع ذلك، قد لا تتحكم أحيانًا في الدالة `__toString` لصنف (class) معيّن، كأن يكون الصنف الذي تتعامل معه جزءًا من مكتبة من طرف ثالث.

وفي هذه الحالات، يتيح لك Laravel تسجيل معالج تنسيق مخصص لذلك النوع (type) من الكائنات. ولتحقيق ذلك، عليك استدعاء الدالة `stringable` في المترجم. تقبل الدالة `stringable` الـ closure الذي ينبغي أن يحدّد النوع (type-hint) للكائن الذي يتولى تنسيقه. وعادةً ما تُستدعى الدالة `stringable` داخل الدالة `boot` في الصنف `AppServiceProvider` في تطبيقك:

```php
use Illuminate\Support\Facades\Lang;
use Money\Money;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Lang::stringable(function (Money $money) {
        return $money->formatTo('en_GB');
    });
}
```

<a name="pluralization"></a>
### صيغ الجمع

تُعدّ صيغ الجمع مسألة معقدة، إذ لكل لغة قواعد متنوعة ومعقدة للجمع؛ ومع ذلك يستطيع Laravel مساعدتك في ترجمة النصوص بصيغ مختلفة بحسب قواعد الجمع التي تحدّدها. وباستخدام المحرف `|` يمكنك التمييز بين صيغتي المفرد والجمع للنص:

```php
'apples' => 'There is one apple|There are many apples',
```

وبالطبع، تُدعم صيغ الجمع أيضًا عند استخدام [نصوص الترجمة مفاتيح](#using-translation-strings-as-keys):

```json
{
    "There is one apple|There are many apples": "Hay una manzana|Hay muchas manzanas"
}
```

ويمكنك حتى إنشاء قواعد جمع أكثر تعقيدًا تحدّد نصوص الترجمة لعدة نطاقات من القيم:

```php
'apples' => '{0} There are none|[1,19] There are some|[20,*] There are many',
```

وبعد تعريف نص ترجمة يتضمن خيارات الجمع، يمكنك استخدام الدالة `trans_choice` لجلب السطر المناسب لـ«عدد» معيّن. وفي هذا المثال، وبما أن العدد أكبر من واحد، تُرجع الدالة (function) صيغة الجمع من نص الترجمة:

```php
echo trans_choice('messages.apples', 10);
```

ويمكنك أيضًا تعريف عناصر نائبة في نصوص صيغ الجمع. ويمكن استبدال هذه العناصر بتمرير مصفوفة (array) وسيطًا (argument) ثالثًا إلى الدالة `trans_choice`:

```php
'minutes_ago' => '{1} :value minute ago|[2,*] :value minutes ago',

echo trans_choice('time.minutes_ago', 5, ['value' => 5]);
```

وإذا أردت عرض العدد الصحيح الذي مُرّر إلى الدالة `trans_choice`، فيمكنك استخدام العنصر النائب المدمج `:count`:

```php
'apples' => '{0} There are none|{1} There is one|[2,*] There are :count',
```

<a name="overriding-package-language-files"></a>
## تجاوز ملفات اللغة في الـ packages

قد تأتي بعض الـ packages مع ملفات لغة خاصة بها. وبدلًا من تعديل الملفات الأساسية للـ package لتغيير هذه السطور، يمكنك تجاوزها (override) بوضع ملفات في المجلد `lang/vendor/{package}/{locale}`.

فمثلًا، إذا احتجت إلى تجاوز نصوص الترجمة الإنجليزية في الملف `messages.php` لـ package اسمه `skyrim/hearthfire`، فعليك وضع ملف لغة في المسار: `lang/vendor/hearthfire/en/messages.php`. وفي هذا الملف، عرّف فقط نصوص الترجمة التي تريد تجاوزها. أما أي نصوص ترجمة لم تتجاوزها فستظل تُحمَّل من ملفات اللغة الأصلية في الـ package.
