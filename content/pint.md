# Laravel Pint

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [تشغيل Pint](#running-pint)
- [إعداد Pint](#configuring-pint)
    - [الإعدادات المسبقة](#presets)
    - [القواعد](#rules)
    - [استثناء الملفات أو المجلدات](#excluding-files-or-folders)
- [التكامل المستمر](#continuous-integration)
    - [GitHub Actions](#running-tests-on-github-actions)

<a name="introduction"></a>
## مقدمة

[Laravel Pint](https://github.com/laravel/pint) أداة لإصلاح أسلوب كتابة شيفرة PHP، تتبع أسلوبًا محدّدًا مسبقًا وموجّهة لمن يفضّلون البساطة. بُني Pint فوق [PHP CS Fixer](https://github.com/FriendsOfPHP/PHP-CS-Fixer)، ويسهّل عليك إبقاء أسلوب شيفرتك نظيفًا ومتّسقًا.

يُثبَّت Pint تلقائيًا مع كل تطبيقات Laravel الجديدة، فيمكنك البدء باستخدامه فورًا. افتراضيًا لا يحتاج Pint إلى أي إعدادات، وسيصلح مشكلات أسلوب الشيفرة في مشروعك باتباع أسلوب كتابة الشيفرة المحدّد الذي يعتمده Laravel.

<a name="installation"></a>
## التثبيت

يأتي Pint ضمن الإصدارات الحديثة من إطار العمل (framework) Laravel، لذلك لا يلزم عادةً تثبيته. أما في التطبيقات الأقدم فيمكنك تثبيت Laravel Pint عبر Composer:

```shell
composer require laravel/pint --dev
```

<a name="running-pint"></a>
## تشغيل Pint

يمكنك أن تطلب من Pint إصلاح مشكلات أسلوب الشيفرة بتشغيل الملف التنفيذي `pint` الموجود في المجلد `vendor/bin` داخل مشروعك:

```shell
./vendor/bin/pint
```

إذا أردت تشغيل Pint في الوضع التجريبي المتوازي (parallel) لتحسين الأداء، فاستخدم الخيار `--parallel`:

```shell
./vendor/bin/pint --parallel
```

يتيح لك الوضع المتوازي أيضًا تحديد الحد الأقصى لعدد العمليات التي تُشغَّل عبر الخيار `--max-processes`. وإذا لم تحدّد هذا الخيار، فسيستخدم Pint كل الأنوية المتاحة في جهازك:

```shell
./vendor/bin/pint --parallel --max-processes=4
```

يمكنك أيضًا تشغيل Pint على ملفات أو مجلدات محددة:

```shell
./vendor/bin/pint app/Models

./vendor/bin/pint app/Models/User.php
```

افتراضيًا لا ينسّق Pint الـ Blade templates. وإذا أردت تنسيق ملفات `.blade.php` أيضًا، فاستخدم الخيار `--blade`، وهو يفعّل القاعدة [`Pint/laravel_blade`](#laravel-blade) في التشغيل الحالي دون تعديل ملف `pint.json`:

```shell
./vendor/bin/pint --blade
```

سيعرض Pint قائمة مفصّلة بكل الملفات التي يعدّلها. ويمكنك الاطلاع على تفاصيل أكثر عن تغييرات Pint بتمرير الخيار `-v` عند تشغيله:

```shell
./vendor/bin/pint -v
```

إذا أردت أن يفحص Pint شيفرتك بحثًا عن أخطاء الأسلوب فقط دون تغيير الملفات فعليًا، فاستخدم الخيار `--test`. وسيُرجع Pint رمز خروج غير صفري إذا وجد أي أخطاء في الأسلوب:

```shell
./vendor/bin/pint --test
```

إذا أردت ألا يعدّل Pint إلا الملفات المختلفة عن الفرع المحدّد وفق Git، فاستخدم الخيار `--diff=[branch]`. ويفيد هذا كثيرًا في بيئة التكامل المستمر (CI) مثل GitHub Actions، إذ يوفّر الوقت بفحص الملفات الجديدة أو المعدّلة فقط:

```shell
./vendor/bin/pint --diff=main
```

إذا أردت ألا يعدّل Pint إلا الملفات التي فيها تغييرات غير مُودَعة وفق Git، فاستخدم الخيار `--dirty`:

```shell
./vendor/bin/pint --dirty
```

إذا أردت أن يصلح Pint أي ملفات فيها أخطاء في أسلوب الشيفرة، وأن ينهي التشغيل أيضًا برمز خروج غير صفري إذا أصلح أي خطأ، فاستخدم الخيار `--repair`:

```shell
./vendor/bin/pint --repair
```

<a name="configuring-pint"></a>
## إعداد Pint

كما ذُكر سابقًا، لا يحتاج Pint إلى أي إعدادات. ومع ذلك، إذا أردت تخصيص الإعدادات المسبقة (presets) أو القواعد أو المجلدات التي يفحصها، فيمكنك ذلك بإنشاء ملف `pint.json` في المجلد الجذر لمشروعك:

```json
{
    "preset": "laravel"
}
```

وإذا أردت استخدام ملف `pint.json` موجود في مجلد معيّن، فمرّر الخيار `--config` عند تشغيل Pint:

```shell
./vendor/bin/pint --config vendor/my-company/coding-style/pint.json
```

<a name="presets"></a>
### الإعدادات المسبقة

تعرّف الإعدادات المسبقة (presets) مجموعة من القواعد التي تُستخدم لإصلاح مشكلات أسلوب الشيفرة. يستخدم Pint افتراضيًا الإعداد المسبق `laravel`، وهو يصلح المشكلات باتباع أسلوب كتابة الشيفرة المحدّد الذي يعتمده Laravel. ومع ذلك يمكنك تحديد إعداد مسبق آخر بتمرير الخيار `--preset` إلى Pint:

```shell
./vendor/bin/pint --preset psr12
```

وإن شئت، يمكنك أيضًا تحديد الإعداد المسبق في ملف `pint.json` الخاص بمشروعك:

```json
{
    "preset": "psr12"
}
```

الإعدادات المسبقة المدعومة حاليًا في Pint هي: `laravel` و`per` و`psr12` و`symfony` و`empty`.

<a name="rules"></a>
### القواعد

القواعد إرشادات أسلوبية يستخدمها Pint لإصلاح مشكلات أسلوب الشيفرة. وكما ذُكر أعلاه، الإعدادات المسبقة (presets) مجموعات قواعد جاهزة تناسب معظم مشاريع PHP، لذلك لن تحتاج عادةً إلى الاهتمام بالقواعد الفردية التي تحتويها.

ومع ذلك، يمكنك إن شئت تفعيل قواعد محددة أو تعطيلها في ملف `pint.json`، أو استخدام الإعداد المسبق `empty` وتعريف القواعد من الصفر:

```json
{
    "preset": "laravel",
    "rules": {
        "simplified_null_return": true,
        "array_indentation": false,
        "new_with_parentheses": {
            "anonymous_class": true,
            "named_class": true
        }
    }
}
```

بُني Pint فوق [PHP CS Fixer](https://github.com/FriendsOfPHP/PHP-CS-Fixer)، ولذلك يمكنك استخدام أي من قواعده لإصلاح مشكلات أسلوب الشيفرة في مشروعك: [PHP CS Fixer Configurator](https://mlocati.github.io/php-cs-fixer-configurator).

<a name="custom-rules"></a>
#### القواعد المخصصة

إضافةً إلى قواعد PHP CS Fixer، يوفّر Pint قواعد مخصصة تبدأ بالبادئة `Pint/`. هذه القواعد غير مفعّلة افتراضيًا، لكن يمكنك تفعيلها في ملف `pint.json`.

<a name="laravel-blade"></a>
##### `Pint/laravel_blade`

تنسّق هذه القاعدة الـ Blade templates لديك، فتطبّق تنسيقًا متّسقًا للمسافات البادئة والمسافات الفاصلة وسمات (attribute) HTML في ملفات `.blade.php`. افتراضيًا لا ينسّق Pint ملفات Blade، لذلك عليك تفعيل هذه القاعدة في ملف `pint.json` إذا أردت تنسيقها:

```json
{
    "preset": "laravel",
    "rules": {
        "Pint/laravel_blade": true
    }
}
```

بعد التفعيل سينسّق Pint الـ Blade templates إضافةً إلى ملفات PHP في كل مرة يعمل فيها:

```shell
./vendor/bin/pint
```

وبدلًا من ذلك، إذا أردت تفعيل هذه القاعدة لتشغيل واحد دون تعديل ملف `pint.json`، فاستخدم الخيار `--blade`:

```shell
./vendor/bin/pint --blade
```

خلف الكواليس تستخدم هذه القاعدة [Prettier](https://prettier.io) مع الـ plugins `prettier-plugin-blade` و`prettier-plugin-tailwindcss`، لذلك يجب تثبيت [Node.js](https://nodejs.org) على جهازك. وعند تشغيل Pint لأول مرة مع تفعيل هذه القاعدة، سيكتشف Pint أي dependencies ناقصة لـ Prettier ويطلب منك تثبيتها.

> [!NOTE]
> تتخطى هذه القاعدة تلقائيًا الملفات التي تعتمد عادةً على تنسيقها الخاص، مثل إرشادات [Laravel Boost](https://github.com/laravel/boost) والـ views الخاصة بالبريد الإلكتروني الموجودة في المجلدين `resources/views/emails` و`resources/views/mail`.

<a name="phpdoc-type-annotations-only"></a>
##### `Pint/phpdoc_type_annotations_only`

تزيل هذه القاعدة كل التعليقات والنصوص الشرحية في docblock من شيفرتك، ولا تبقي إلا الأسطر التي تحتوي على توصيفات `@` مثل `@param` و`@return` و`@var` و`@phpstan-type` وغيرها:

```php
/**
 * Get the posts for the user. [tl! remove]
 * [tl! remove]
 * @return HasMany<Post, $this>
 */
public function posts(): HasMany
```

تُحذف التعليقات ذات السطر الواحد وتعليقات الكتل التي لا تحتوي على توصيفات `@` حذفًا كاملًا. وإذا أردت الإبقاء على تعليق معيّن، فيمكنك أن تبدأه بـ`@note` أو `@warning` أو `@todo`:

```php
// @note This comment will be preserved.
```

لتفعيل هذه القاعدة، أضفها إلى ملف `pint.json`:

```json
{
    "preset": "laravel",
    "rules": {
        "Pint/phpdoc_type_annotations_only": true
    }
}
```

> [!NOTE]
> تتخطى هذه القاعدة تلقائيًا الملفات الموجودة في المجلد `config`، لأن ملفات الإعدادات تعتمد عادةً على التعليقات للتوثيق.

<a name="excluding-files-or-folders"></a>
### استثناء الملفات أو المجلدات

افتراضيًا يفحص Pint كل ملفات `.php` في مشروعك عدا الموجودة في المجلد `vendor`. وإذا أردت استثناء مجلدات أخرى، فاستخدم خيار الإعداد `exclude`:

```json
{
    "exclude": [
        "my-specific/folder"
    ]
}
```

وإذا أردت استثناء كل الملفات التي يحتوي اسمها على نمط معيّن، فاستخدم خيار الإعداد `notName`:

```json
{
    "notName": [
        "*-my-file.php"
    ]
}
```

وإذا أردت استثناء ملف بتحديد مساره الدقيق، فاستخدم خيار الإعداد `notPath`:

```json
{
    "notPath": [
        "path/to/excluded-file.php"
    ]
}
```

<a name="continuous-integration"></a>
## التكامل المستمر

<a name="running-tests-on-github-actions"></a>
### GitHub Actions

لأتمتة فحص أسلوب شيفرة مشروعك باستخدام Laravel Pint، يمكنك إعداد [GitHub Actions](https://github.com/features/actions) لتشغيل Pint كلما دُفعت شيفرة جديدة إلى GitHub. أولًا، تأكد من منح سير العمل صلاحيات «Read and write permissions» في GitHub من **Settings > Actions > General > Workflow permissions**. ثم أنشئ الملف `.github/workflows/lint.yml` بالمحتوى التالي:

```yaml
name: Fix Code Style

on: [push]

jobs:
  lint:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: true
      matrix:
        php: [8.4]

    steps:
      - name: Checkout code
        uses: actions/checkout@v5

      - name: Setup PHP
        uses: shivammathur/setup-php@v2
        with:
          php-version: ${{ matrix.php }}
          tools: pint

      - name: Run Pint
        run: pint

      - name: Commit linted files
        uses: stefanzweifel/git-auto-commit-action@v6
```
