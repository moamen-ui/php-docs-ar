# السلاسل النصية

- [مقدمة](#introduction)
- [الدوال المتاحة](#available-methods)

<a name="introduction"></a>
## مقدمة

يتضمّن Laravel مجموعة متنوعة من الدوال (function) للتعامل مع القيم النصية (string). يستخدم إطار العمل (framework) نفسه كثيرًا من هذه الدوال، لكن يمكنك استخدامها في تطبيقاتك أيضًا إن وجدتها مناسبة.

<a name="available-methods"></a>
## الدوال المتاحة

<style>
    .collection-method-list > p {
        columns: 10.8em 3; -moz-columns: 10.8em 3; -webkit-columns: 10.8em 3;
    }

    .collection-method-list a {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>

<a name="strings-method-list"></a>
### السلاسل النصية

<div class="collection-method-list" markdown="1">

[\__](#method-__)
[class_basename](#method-class-basename)
[e](#method-e)
[preg_replace_array](#method-preg-replace-array)
[Str::after](#method-str-after)
[Str::afterLast](#method-str-after-last)
[Str::apa](#method-str-apa)
[Str::ascii](#method-str-ascii)
[Str::before](#method-str-before)
[Str::beforeLast](#method-str-before-last)
[Str::between](#method-str-between)
[Str::betweenFirst](#method-str-between-first)
[Str::camel](#method-camel-case)
[Str::charAt](#method-char-at)
[Str::chopStart](#method-str-chop-start)
[Str::chopEnd](#method-str-chop-end)
[Str::contains](#method-str-contains)
[Str::containsAll](#method-str-contains-all)
[Str::counted](#method-str-counted)
[Str::doesntContain](#method-str-doesnt-contain)
[Str::doesntEndWith](#method-str-doesnt-end-with)
[Str::doesntStartWith](#method-str-doesnt-start-with)
[Str::deduplicate](#method-deduplicate)
[Str::endsWith](#method-ends-with)
[Str::excerpt](#method-excerpt)
[Str::finish](#method-str-finish)
[Str::fromBase64](#method-str-from-base64)
[Str::headline](#method-str-headline)
[Str::initials](#method-str-initials)
[Str::inlineMarkdown](#method-str-inline-markdown)
[Str::is](#method-str-is)
[Str::isAscii](#method-str-is-ascii)
[Str::isJson](#method-str-is-json)
[Str::isUlid](#method-str-is-ulid)
[Str::isUrl](#method-str-is-url)
[Str::isUuid](#method-str-is-uuid)
[Str::kebab](#method-kebab-case)
[Str::lcfirst](#method-str-lcfirst)
[Str::length](#method-str-length)
[Str::limit](#method-str-limit)
[Str::lower](#method-str-lower)
[Str::markdown](#method-str-markdown)
[Str::mask](#method-str-mask)
[Str::match](#method-str-match)
[Str::matchAll](#method-str-match-all)
[Str::isMatch](#method-str-is-match)
[Str::orderedUuid](#method-str-ordered-uuid)
[Str::padBoth](#method-str-padboth)
[Str::padLeft](#method-str-padleft)
[Str::padRight](#method-str-padright)
[Str::password](#method-str-password)
[Str::plural](#method-str-plural)
[Str::pluralStudly](#method-str-plural-studly)
[Str::position](#method-str-position)
[Str::random](#method-str-random)
[Str::remove](#method-str-remove)
[Str::repeat](#method-str-repeat)
[Str::replace](#method-str-replace)
[Str::replaceArray](#method-str-replace-array)
[Str::replaceFirst](#method-str-replace-first)
[Str::replaceLast](#method-str-replace-last)
[Str::replaceMatches](#method-str-replace-matches)
[Str::replaceStart](#method-str-replace-start)
[Str::replaceEnd](#method-str-replace-end)
[Str::reverse](#method-str-reverse)
[Str::singular](#method-str-singular)
[Str::slug](#method-str-slug)
[Str::snake](#method-snake-case)
[Str::squish](#method-str-squish)
[Str::start](#method-str-start)
[Str::startsWith](#method-starts-with)
[Str::studly](#method-studly-case)
[Str::substr](#method-str-substr)
[Str::substrCount](#method-str-substrcount)
[Str::substrReplace](#method-str-substrreplace)
[Str::swap](#method-str-swap)
[Str::take](#method-take)
[Str::title](#method-title-case)
[Str::toBase64](#method-str-to-base64)
[Str::transliterate](#method-str-transliterate)
[Str::trim](#method-str-trim)
[Str::ltrim](#method-str-ltrim)
[Str::rtrim](#method-str-rtrim)
[Str::ucfirst](#method-str-ucfirst)
[Str::ucsplit](#method-str-ucsplit)
[Str::ucwords](#method-str-ucwords)
[Str::upper](#method-str-upper)
[Str::ulid](#method-str-ulid)
[Str::unwrap](#method-str-unwrap)
[Str::uuid](#method-str-uuid)
[Str::uuid7](#method-str-uuid7)
[Str::wordCount](#method-str-word-count)
[Str::wordWrap](#method-str-word-wrap)
[Str::words](#method-str-words)
[Str::wrap](#method-str-wrap)
[str](#method-str)
[trans](#method-trans)
[trans_choice](#method-trans-choice)

</div>

<a name="fluent-strings-method-list"></a>
### السلاسل النصية السلسة

<div class="collection-method-list" markdown="1">

[after](#method-fluent-str-after)
[afterLast](#method-fluent-str-after-last)
[apa](#method-fluent-str-apa)
[append](#method-fluent-str-append)
[ascii](#method-fluent-str-ascii)
[basename](#method-fluent-str-basename)
[before](#method-fluent-str-before)
[beforeLast](#method-fluent-str-before-last)
[between](#method-fluent-str-between)
[betweenFirst](#method-fluent-str-between-first)
[camel](#method-fluent-str-camel)
[charAt](#method-fluent-str-char-at)
[classBasename](#method-fluent-str-class-basename)
[chopStart](#method-fluent-str-chop-start)
[chopEnd](#method-fluent-str-chop-end)
[contains](#method-fluent-str-contains)
[containsAll](#method-fluent-str-contains-all)
[counted](#method-fluent-str-counted)
[decrypt](#method-fluent-str-decrypt)
[deduplicate](#method-fluent-str-deduplicate)
[dirname](#method-fluent-str-dirname)
[doesntContain](#method-fluent-str-doesnt-contain)
[doesntEndWith](#method-fluent-str-doesnt-end-with)
[doesntStartWith](#method-fluent-str-doesnt-start-with)
[encrypt](#method-fluent-str-encrypt)
[endsWith](#method-fluent-str-ends-with)
[exactly](#method-fluent-str-exactly)
[excerpt](#method-fluent-str-excerpt)
[explode](#method-fluent-str-explode)
[finish](#method-fluent-str-finish)
[fromBase64](#method-fluent-str-from-base64)
[hash](#method-fluent-str-hash)
[headline](#method-fluent-str-headline)
[initials](#method-fluent-str-initials)
[inlineMarkdown](#method-fluent-str-inline-markdown)
[is](#method-fluent-str-is)
[isAscii](#method-fluent-str-is-ascii)
[isBlank](#method-fluent-str-is-blank)
[isNotBlank](#method-fluent-str-is-not-blank)
[isEmpty](#method-fluent-str-is-empty)
[isNotEmpty](#method-fluent-str-is-not-empty)
[isJson](#method-fluent-str-is-json)
[isUlid](#method-fluent-str-is-ulid)
[isUrl](#method-fluent-str-is-url)
[isUuid](#method-fluent-str-is-uuid)
[kebab](#method-fluent-str-kebab)
[lcfirst](#method-fluent-str-lcfirst)
[length](#method-fluent-str-length)
[limit](#method-fluent-str-limit)
[lower](#method-fluent-str-lower)
[markdown](#method-fluent-str-markdown)
[mask](#method-fluent-str-mask)
[match](#method-fluent-str-match)
[matchAll](#method-fluent-str-match-all)
[isMatch](#method-fluent-str-is-match)
[newLine](#method-fluent-str-new-line)
[padBoth](#method-fluent-str-padboth)
[padLeft](#method-fluent-str-padleft)
[padRight](#method-fluent-str-padright)
[pipe](#method-fluent-str-pipe)
[plural](#method-fluent-str-plural)
[position](#method-fluent-str-position)
[prepend](#method-fluent-str-prepend)
[remove](#method-fluent-str-remove)
[repeat](#method-fluent-str-repeat)
[replace](#method-fluent-str-replace)
[replaceArray](#method-fluent-str-replace-array)
[replaceFirst](#method-fluent-str-replace-first)
[replaceLast](#method-fluent-str-replace-last)
[replaceMatches](#method-fluent-str-replace-matches)
[replaceStart](#method-fluent-str-replace-start)
[replaceEnd](#method-fluent-str-replace-end)
[scan](#method-fluent-str-scan)
[singular](#method-fluent-str-singular)
[slug](#method-fluent-str-slug)
[snake](#method-fluent-str-snake)
[split](#method-fluent-str-split)
[squish](#method-fluent-str-squish)
[start](#method-fluent-str-start)
[startsWith](#method-fluent-str-starts-with)
[stripTags](#method-fluent-str-strip-tags)
[studly](#method-fluent-str-studly)
[substr](#method-fluent-str-substr)
[substrReplace](#method-fluent-str-substrreplace)
[swap](#method-fluent-str-swap)
[take](#method-fluent-str-take)
[tap](#method-fluent-str-tap)
[test](#method-fluent-str-test)
[title](#method-fluent-str-title)
[toBase64](#method-fluent-str-to-base64)
[toHtmlString](#method-fluent-str-to-html-string)
[toUri](#method-fluent-str-to-uri)
[transliterate](#method-fluent-str-transliterate)
[trim](#method-fluent-str-trim)
[ltrim](#method-fluent-str-ltrim)
[rtrim](#method-fluent-str-rtrim)
[ucfirst](#method-fluent-str-ucfirst)
[ucsplit](#method-fluent-str-ucsplit)
[ucwords](#method-fluent-str-ucwords)
[unwrap](#method-fluent-str-unwrap)
[upper](#method-fluent-str-upper)
[when](#method-fluent-str-when)
[whenContains](#method-fluent-str-when-contains)
[whenContainsAll](#method-fluent-str-when-contains-all)
[whenDoesntEndWith](#method-fluent-str-when-doesnt-end-with)
[whenDoesntStartWith](#method-fluent-str-when-doesnt-start-with)
[whenEmpty](#method-fluent-str-when-empty)
[whenNotEmpty](#method-fluent-str-when-not-empty)
[whenStartsWith](#method-fluent-str-when-starts-with)
[whenEndsWith](#method-fluent-str-when-ends-with)
[whenExactly](#method-fluent-str-when-exactly)
[whenNotExactly](#method-fluent-str-when-not-exactly)
[whenIs](#method-fluent-str-when-is)
[whenIsAscii](#method-fluent-str-when-is-ascii)
[whenIsUlid](#method-fluent-str-when-is-ulid)
[whenIsUuid](#method-fluent-str-when-is-uuid)
[whenTest](#method-fluent-str-when-test)
[wordCount](#method-fluent-str-word-count)
[words](#method-fluent-str-words)
[wrap](#method-fluent-str-wrap)

</div>

<a name="strings"></a>
## السلاسل النصية

<a name="method-__"></a>
#### `__()` {.collection-method}

تترجم الدالة `__` نص الترجمة أو مفتاح الترجمة المُعطى باستخدام [ملفات اللغة](/docs/{{version}}/localization):

```php
echo __('Welcome to our application');

echo __('messages.welcome');
```

إذا لم يكن نص الترجمة أو المفتاح المحدد موجودًا، تُرجع الدالة `__` القيمة المُعطاة نفسها. فبحسب المثال أعلاه، ستُرجع الدالة `__` القيمة `messages.welcome` إذا لم يكن مفتاح الترجمة هذا موجودًا.

<a name="method-class-basename"></a>
#### `class_basename()` {.collection-method}

تُرجع الدالة `class_basename` اسم الصنف (class) المُعطى بعد إزالة مساحة الأسماء (namespace) منه:

```php
$class = class_basename('Foo\Bar\Baz');

// Baz
```

<a name="method-e"></a>
#### `e()` {.collection-method}

تشغّل الدالة `e` الدالة `htmlspecialchars` في PHP مع ضبط الخيار `double_encode` على `true` افتراضيًا:

```php
echo e('<html>foo</html>');

// &lt;html&gt;foo&lt;/html&gt;
```

<a name="method-preg-replace-array"></a>
#### `preg_replace_array()` {.collection-method}

تستبدل الدالة `preg_replace_array` نمطًا معيّنًا داخل السلسلة النصية (string) بالتتابع باستخدام مصفوفة (array):

```php
$string = 'The event will take place between :start and :end';

$replaced = preg_replace_array('/:[a-z_]+/', ['8:30', '9:00'], $string);

// The event will take place between 8:30 and 9:00
```

<a name="method-str-after"></a>
#### `Str::after()` {.collection-method}

تُرجع الدالة `Str::after` كل ما يأتي بعد القيمة المُعطاة في السلسلة النصية (string). وتُرجَع السلسلة كاملة إذا لم تكن القيمة موجودة داخلها:

```php
use Illuminate\Support\Str;

$slice = Str::after('This is my name', 'This is');

// ' my name'
```

<a name="method-str-after-last"></a>
#### `Str::afterLast()` {.collection-method}

تُرجع الدالة `Str::afterLast` كل ما يأتي بعد آخر ظهور للقيمة المُعطاة في السلسلة النصية (string). وتُرجَع السلسلة كاملة إذا لم تكن القيمة موجودة داخلها:

```php
use Illuminate\Support\Str;

$slice = Str::afterLast('App\Http\Controllers\Controller', '\\');

// 'Controller'
```

<a name="method-str-apa"></a>
#### `Str::apa()` {.collection-method}

تحوّل الدالة `Str::apa` السلسلة النصية (string) المُعطاة إلى صيغة العناوين (title case) وفق [إرشادات APA](https://apastyle.apa.org/style-grammar-guidelines/capitalization/title-case):

```php
use Illuminate\Support\Str;

$title = Str::apa('Creating A Project');

// 'Creating a Project'
```

<a name="method-str-ascii"></a>
#### `Str::ascii()` {.collection-method}

تحاول الدالة `Str::ascii` تحويل السلسلة النصية (string) إلى قيمة ASCII بنقل حروفها إلى ما يقابلها (transliterate):

```php
use Illuminate\Support\Str;

$slice = Str::ascii('û');

// 'u'
```

<a name="method-str-before"></a>
#### `Str::before()` {.collection-method}

تُرجع الدالة `Str::before` كل ما يأتي قبل القيمة المُعطاة في السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$slice = Str::before('This is my name', 'my name');

// 'This is '
```

<a name="method-str-before-last"></a>
#### `Str::beforeLast()` {.collection-method}

تُرجع الدالة `Str::beforeLast` كل ما يأتي قبل آخر ظهور للقيمة المُعطاة في السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$slice = Str::beforeLast('This is my name', 'is');

// 'This '
```

<a name="method-str-between"></a>
#### `Str::between()` {.collection-method}

تُرجع الدالة `Str::between` الجزء من السلسلة النصية (string) الواقع بين قيمتين:

```php
use Illuminate\Support\Str;

$slice = Str::between('This is my name', 'This', 'name');

// ' is my '
```

<a name="method-str-between-first"></a>
#### `Str::betweenFirst()` {.collection-method}

تُرجع الدالة `Str::betweenFirst` أصغر جزء ممكن من السلسلة النصية (string) يقع بين قيمتين:

```php
use Illuminate\Support\Str;

$slice = Str::betweenFirst('[a] bc [d]', '[', ']');

// 'a'
```

<a name="method-camel-case"></a>
#### `Str::camel()` {.collection-method}

تحوّل الدالة `Str::camel` السلسلة النصية (string) المُعطاة إلى صيغة `camelCase`:

```php
use Illuminate\Support\Str;

$converted = Str::camel('foo_bar');

// 'fooBar'
```

<a name="method-char-at"></a>
#### `Str::charAt()` {.collection-method}

تُرجع الدالة `Str::charAt` الحرف الموجود عند الفهرس (index) المحدد. وإذا كان الفهرس خارج الحدود، تُرجَع القيمة `false`:

```php
use Illuminate\Support\Str;

$character = Str::charAt('This is my name.', 6);

// 's'
```

<a name="method-str-chop-start"></a>
#### `Str::chopStart()` {.collection-method}

تزيل الدالة `Str::chopStart` أول ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$url = Str::chopStart('https://laravel.com', 'https://');

// 'laravel.com'
```

يمكنك أيضًا تمرير مصفوفة (array) وسيطًا (argument) ثانيًا. وإذا بدأت السلسلة بأي قيمة من قيم المصفوفة، فستُزال تلك القيمة من السلسلة:

```php
use Illuminate\Support\Str;

$url = Str::chopStart('http://laravel.com', ['https://', 'http://']);

// 'laravel.com'
```

<a name="method-str-chop-end"></a>
#### `Str::chopEnd()` {.collection-method}

تزيل الدالة `Str::chopEnd` آخر ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في نهاية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$url = Str::chopEnd('app/Models/Photograph.php', '.php');

// 'app/Models/Photograph'
```

يمكنك أيضًا تمرير مصفوفة (array) وسيطًا (argument) ثانيًا. وإذا انتهت السلسلة بأي قيمة من قيم المصفوفة، فستُزال تلك القيمة من السلسلة:

```php
use Illuminate\Support\Str;

$url = Str::chopEnd('laravel.com/index.php', ['/index.html', '/index.php']);

// 'laravel.com'
```

<a name="method-str-contains"></a>
#### `Str::contains()` {.collection-method}

تتحقق الدالة `Str::contains` مما إذا كانت السلسلة النصية (string) المُعطاة تحتوي على القيمة المُعطاة. وهي افتراضيًا حسّاسة لحالة الأحرف:

```php
use Illuminate\Support\Str;

$contains = Str::contains('This is my name', 'my');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تحتوي على أي قيمة منها:

```php
use Illuminate\Support\Str;

$contains = Str::contains('This is my name', ['my', 'foo']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$contains = Str::contains('This is my name', 'MY', ignoreCase: true);

// true
```

<a name="method-str-contains-all"></a>
#### `Str::containsAll()` {.collection-method}

تتحقق الدالة `Str::containsAll` مما إذا كانت السلسلة النصية (string) المُعطاة تحتوي على جميع القيم الموجودة في مصفوفة (array) معيّنة:

```php
use Illuminate\Support\Str;

$containsAll = Str::containsAll('This is my name', ['my', 'name']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$containsAll = Str::containsAll('This is my name', ['MY', 'NAME'], ignoreCase: true);

// true
```

<a name="method-str-doesnt-contain"></a>
#### `Str::doesntContain()` {.collection-method}

تتحقق الدالة `Str::doesntContain` مما إذا كانت السلسلة النصية (string) المُعطاة لا تحتوي على القيمة المُعطاة. وهي افتراضيًا حسّاسة لحالة الأحرف:

```php
use Illuminate\Support\Str;

$doesntContain = Str::doesntContain('This is name', 'my');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة لا تحتوي على أي قيمة منها:

```php
use Illuminate\Support\Str;

$doesntContain = Str::doesntContain('This is name', ['my', 'framework']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$doesntContain = Str::doesntContain('This is name', 'MY', ignoreCase: true);

// true
```

<a name="method-deduplicate"></a>
#### `Str::deduplicate()` {.collection-method}

تستبدل الدالة `Str::deduplicate` التكرارات المتتالية لحرف ما في السلسلة النصية (string) المُعطاة بنسخة واحدة من ذلك الحرف. وافتراضيًا يزيل تكرار المسافات:

```php
use Illuminate\Support\Str;

$result = Str::deduplicate('The   Laravel   Framework');

// The Laravel Framework
```

يمكنك تحديد حرف آخر لإزالة تكراره بتمريره وسيطًا (argument) ثانيًا إلى الدالة:

```php
use Illuminate\Support\Str;

$result = Str::deduplicate('The---Laravel---Framework', '-');

// The-Laravel-Framework
```

<a name="method-str-doesnt-end-with"></a>
#### `Str::doesntEndWith()` {.collection-method}

تتحقق الدالة `Str::doesntEndWith` مما إذا كانت السلسلة النصية (string) المُعطاة لا تنتهي بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::doesntEndWith('This is my name', 'dog');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة لا تنتهي بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::doesntEndWith('This is my name', ['this', 'foo']);

// true

$result = Str::doesntEndWith('This is my name', ['name', 'foo']);

// false
```

<a name="method-str-doesnt-start-with"></a>
#### `Str::doesntStartWith()` {.collection-method}

تتحقق الدالة `Str::doesntStartWith` مما إذا كانت السلسلة النصية (string) المُعطاة لا تبدأ بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::doesntStartWith('This is my name', 'That');

// true
```

وإذا مُرّرت مصفوفة (array) من القيم المحتملة، فستُرجع الدالة `doesntStartWith` القيمة `true` إذا لم تبدأ السلسلة بأي قيمة منها:

```php
$result = Str::doesntStartWith('This is my name', ['What', 'That', 'There']);

// true
```

<a name="method-ends-with"></a>
#### `Str::endsWith()` {.collection-method}

تتحقق الدالة `Str::endsWith` مما إذا كانت السلسلة النصية (string) المُعطاة تنتهي بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::endsWith('This is my name', 'name');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تنتهي بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::endsWith('This is my name', ['name', 'foo']);

// true

$result = Str::endsWith('This is my name', ['this', 'foo']);

// false
```

<a name="method-excerpt"></a>
#### `Str::excerpt()` {.collection-method}

تستخرج الدالة `Str::excerpt` مقتطفًا من السلسلة النصية (string) المُعطاة يطابق أول ظهور لعبارة معيّنة داخلها:

```php
use Illuminate\Support\Str;

$excerpt = Str::excerpt('This is my name', 'my', [
    'radius' => 3
]);

// '...is my na...'
```

يتيح لك الخيار `radius`، وقيمته الافتراضية `100`، تحديد عدد الأحرف التي تظهر على جانبي السلسلة المقتطعة.

وبالإضافة إلى ذلك، يمكنك استخدام الخيار `omission` لتحديد السلسلة النصية التي تُضاف إلى بداية السلسلة المقتطعة ونهايتها:

```php
use Illuminate\Support\Str;

$excerpt = Str::excerpt('This is my name', 'name', [
    'radius' => 3,
    'omission' => '(...) '
]);

// '(...) my name'
```

<a name="method-str-finish"></a>
#### `Str::finish()` {.collection-method}

تضيف الدالة `Str::finish` نسخة واحدة من القيمة المُعطاة إلى نهاية السلسلة النصية (string) إذا لم تكن تنتهي بها أصلًا:

```php
use Illuminate\Support\Str;

$adjusted = Str::finish('this/string', '/');

// this/string/

$adjusted = Str::finish('this/string/', '/');

// this/string/
```

<a name="method-str-from-base64"></a>
#### `Str::fromBase64()` {.collection-method}

تفك الدالة `Str::fromBase64` ترميز سلسلة Base64 المُعطاة:

```php
use Illuminate\Support\Str;

$decoded = Str::fromBase64('TGFyYXZlbA==');

// Laravel
```

<a name="method-str-headline"></a>
#### `Str::headline()` {.collection-method}

تحوّل الدالة `Str::headline` السلاسل النصية (string) المفصولة بتغيّر حالة الأحرف أو بالشرطات أو بالشرطات السفلية إلى سلسلة مفصولة بمسافات، مع كتابة الحرف الأول من كل كلمة بحرف كبير:

```php
use Illuminate\Support\Str;

$headline = Str::headline('steve_jobs');

// Steve Jobs

$headline = Str::headline('EmailNotificationSent');

// Email Notification Sent
```

<a name="method-str-initials"></a>
#### `Str::initials()` {.collection-method}

تُرجع الدالة `Str::initials` الأحرف الأولى من كلمات السلسلة النصية (string) المُعطاة، مع إمكانية كتابتها بأحرف كبيرة:

```php
use Illuminate\Support\Str;

$initials = Str::initials('taylor otwell');

// to

$initials = Str::initials('taylor otwell', capitalize: true);

// TO
```

<a name="method-str-inline-markdown"></a>
#### `Str::inlineMarkdown()` {.collection-method}

تحوّل الدالة `Str::inlineMarkdown` صيغة Markdown الخاصة بـ GitHub إلى HTML مضمّن (inline) باستخدام [CommonMark](https://commonmark.thephpleague.com/). لكنها، بخلاف الدالة `markdown`، لا تغلّف شيفرة HTML الناتجة كلها بعنصر من مستوى الكتلة (block-level):

```php
use Illuminate\Support\Str;

$html = Str::inlineMarkdown('**Laravel**');

// <strong>Laravel</strong>
```

#### أمان Markdown

يدعم Markdown افتراضيًا شيفرة HTML الخام، مما يعرّض التطبيق لثغرات البرمجة عبر المواقع (XSS) عند استخدامه مع مدخلات المستخدم الخام. ووفق [توثيق الأمان في CommonMark](https://commonmark.thephpleague.com/security/)، يمكنك استخدام الخيار `html_input` لتهريب (escape) شيفرة HTML الخام أو إزالتها، واستخدام الخيار `allow_unsafe_links` لتحديد ما إذا كانت الروابط غير الآمنة مسموحة. وإذا احتجت إلى السماح ببعض شيفرة HTML الخام، فمرّر شيفرة Markdown المصرَّفة (compile) عبر HTML Purifier:

```php
use Illuminate\Support\Str;

Str::inlineMarkdown('Inject: <script>alert("Hello XSS!");</script>', [
    'html_input' => 'strip',
    'allow_unsafe_links' => false,
]);

// Inject: alert(&quot;Hello XSS!&quot;);
```

<a name="method-str-is"></a>
#### `Str::is()` {.collection-method}

تتحقق الدالة `Str::is` مما إذا كانت السلسلة النصية (string) المُعطاة تطابق نمطًا معيّنًا. ويمكن استخدام النجمة محرفًا بديلًا (wildcard):

```php
use Illuminate\Support\Str;

$matches = Str::is('foo*', 'foobar');

// true

$matches = Str::is('baz*', 'foobar');

// false
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$matches = Str::is('*.jpg', 'photo.JPG', ignoreCase: true);

// true
```

<a name="method-str-is-ascii"></a>
#### `Str::isAscii()` {.collection-method}

تتحقق الدالة `Str::isAscii` مما إذا كانت السلسلة النصية (string) المُعطاة بترميز ASCII من 7 بتات:

```php
use Illuminate\Support\Str;

$isAscii = Str::isAscii('Taylor');

// true

$isAscii = Str::isAscii('ü');

// false
```

<a name="method-str-is-json"></a>
#### `Str::isJson()` {.collection-method}

تتحقق الدالة `Str::isJson` مما إذا كانت السلسلة النصية (string) المُعطاة بصيغة JSON صالحة:

```php
use Illuminate\Support\Str;

$result = Str::isJson('[1,2,3]');

// true

$result = Str::isJson('{"first": "John", "last": "Doe"}');

// true

$result = Str::isJson('{first: "John", last: "Doe"}');

// false
```

<a name="method-str-is-url"></a>
#### `Str::isUrl()` {.collection-method}

تتحقق الدالة `Str::isUrl` مما إذا كانت السلسلة النصية (string) المُعطاة رابط URL صالحًا:

```php
use Illuminate\Support\Str;

$isUrl = Str::isUrl('http://example.com');

// true

$isUrl = Str::isUrl('laravel');

// false
```

تعدّ الدالة `isUrl` طيفًا واسعًا من البروتوكولات صالحًا. لكن يمكنك تحديد البروتوكولات التي تُعدّ صالحة بتمريرها إلى الدالة `isUrl`:

```php
$isUrl = Str::isUrl('http://example.com', ['http', 'https']);
```

<a name="method-str-is-ulid"></a>
#### `Str::isUlid()` {.collection-method}

تتحقق الدالة `Str::isUlid` مما إذا كانت السلسلة النصية (string) المُعطاة معرّف ULID صالحًا:

```php
use Illuminate\Support\Str;

$isUlid = Str::isUlid('01gd6r360bp37zj17nxb55yv40');

// true

$isUlid = Str::isUlid('laravel');

// false
```

<a name="method-str-is-uuid"></a>
#### `Str::isUuid()` {.collection-method}

تتحقق الدالة `Str::isUuid` مما إذا كانت السلسلة النصية (string) المُعطاة معرّف UUID صالحًا:

```php
use Illuminate\Support\Str;

$isUuid = Str::isUuid('a0a2a2d2-0b87-4a18-83f2-2529882be2de');

// true

$isUuid = Str::isUuid('laravel');

// false
```

يمكنك أيضًا التحقق من أن معرّف UUID المُعطى يطابق مواصفة UUID بحسب الإصدار (1 أو 3 أو 4 أو 5 أو 6 أو 7 أو 8):

```php
use Illuminate\Support\Str;

$isUuid = Str::isUuid('a0a2a2d2-0b87-4a18-83f2-2529882be2de', version: 4);

// true

$isUuid = Str::isUuid('a0a2a2d2-0b87-4a18-83f2-2529882be2de', version: 1);

// false
```

<a name="method-kebab-case"></a>
#### `Str::kebab()` {.collection-method}

تحوّل الدالة `Str::kebab` السلسلة النصية (string) المُعطاة إلى صيغة `kebab-case`:

```php
use Illuminate\Support\Str;

$converted = Str::kebab('fooBar');

// foo-bar
```

<a name="method-str-lcfirst"></a>
#### `Str::lcfirst()` {.collection-method}

تُرجع الدالة `Str::lcfirst` السلسلة النصية (string) المُعطاة بعد تحويل حرفها الأول إلى حرف صغير:

```php
use Illuminate\Support\Str;

$string = Str::lcfirst('Foo Bar');

// foo Bar
```

<a name="method-str-length"></a>
#### `Str::length()` {.collection-method}

تُرجع الدالة `Str::length` طول السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$length = Str::length('Laravel');

// 7
```

<a name="method-str-limit"></a>
#### `Str::limit()` {.collection-method}

تقتطع الدالة `Str::limit` السلسلة النصية (string) المُعطاة إلى الطول المحدد:

```php
use Illuminate\Support\Str;

$truncated = Str::limit('The quick brown fox jumps over the lazy dog', 20);

// The quick brown fox...
```

يمكنك تمرير وسيط (argument) ثالث إلى الدالة لتغيير السلسلة التي تُلحق بنهاية السلسلة المقتطعة:

```php
$truncated = Str::limit('The quick brown fox jumps over the lazy dog', 20, ' (...)');

// The quick brown fox (...)
```

وإذا أردت الحفاظ على الكلمات كاملة عند اقتطاع السلسلة، فيمكنك استخدام الوسيط `preserveWords`. فعندما تكون قيمته `true`، تُقتطع السلسلة عند حدود أقرب كلمة كاملة:

```php
$truncated = Str::limit('The quick brown fox', 12, preserveWords: true);

// The quick...
```

<a name="method-str-lower"></a>
#### `Str::lower()` {.collection-method}

تحوّل الدالة `Str::lower` السلسلة النصية (string) المُعطاة إلى أحرف صغيرة:

```php
use Illuminate\Support\Str;

$converted = Str::lower('LARAVEL');

// laravel
```

<a name="method-str-markdown"></a>
#### `Str::markdown()` {.collection-method}

تحوّل الدالة `Str::markdown` صيغة Markdown الخاصة بـ GitHub إلى HTML باستخدام [CommonMark](https://commonmark.thephpleague.com/):

```php
use Illuminate\Support\Str;

$html = Str::markdown('# Laravel');

// <h1>Laravel</h1>

$html = Str::markdown('# Taylor <b>Otwell</b>', [
    'html_input' => 'strip',
]);

// <h1>Taylor Otwell</h1>
```

#### أمان Markdown

يدعم Markdown افتراضيًا شيفرة HTML الخام، مما يعرّض التطبيق لثغرات البرمجة عبر المواقع (XSS) عند استخدامه مع مدخلات المستخدم الخام. ووفق [توثيق الأمان في CommonMark](https://commonmark.thephpleague.com/security/)، يمكنك استخدام الخيار `html_input` لتهريب (escape) شيفرة HTML الخام أو إزالتها، واستخدام الخيار `allow_unsafe_links` لتحديد ما إذا كانت الروابط غير الآمنة مسموحة. وإذا احتجت إلى السماح ببعض شيفرة HTML الخام، فمرّر شيفرة Markdown المصرَّفة (compile) عبر HTML Purifier:

```php
use Illuminate\Support\Str;

Str::markdown('Inject: <script>alert("Hello XSS!");</script>', [
    'html_input' => 'strip',
    'allow_unsafe_links' => false,
]);

// <p>Inject: alert(&quot;Hello XSS!&quot;);</p>
```

<a name="method-str-mask"></a>
#### `Str::mask()` {.collection-method}

تخفي الدالة `Str::mask` جزءًا من السلسلة النصية (string) بحرف مكرّر، ويمكن استخدامها لإخفاء أجزاء من سلاسل مثل عناوين البريد الإلكتروني وأرقام الهواتف:

```php
use Illuminate\Support\Str;

$string = Str::mask('taylor@example.com', '*', 3);

// tay***************
```

وإذا لزم الأمر، يمكنك تمرير عدد سالب وسيطًا (argument) ثالثًا إلى الدالة `mask`، فيبدأ الإخفاء من موضع يبعد المسافة المحددة عن نهاية السلسلة:

```php
$string = Str::mask('taylor@example.com', '*', -15, 3);

// tay***@example.com
```

<a name="method-str-match"></a>
#### `Str::match()` {.collection-method}

تُرجع الدالة `Str::match` الجزء من السلسلة النصية (string) الذي يطابق تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::match('/bar/', 'foo bar');

// 'bar'

$result = Str::match('/foo (.*)/', 'foo bar');

// 'bar'
```

<a name="method-str-match-all"></a>
#### `Str::matchAll()` {.collection-method}

تُرجع الدالة `Str::matchAll` collection يحتوي على أجزاء السلسلة النصية (string) التي تطابق تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::matchAll('/bar/', 'bar foo bar');

// collect(['bar', 'bar'])
```

وإذا حدّدت مجموعة التقاط (matching group) داخل التعبير، فسيرجع Laravel collection يضم نتائج المطابقة لأول مجموعة التقاط:

```php
use Illuminate\Support\Str;

$result = Str::matchAll('/f(\w*)/', 'bar fun bar fly');

// collect(['un', 'ly']);
```

وإذا لم يُعثر على أي مطابقة، فستُرجَع collection فارغ.

<a name="method-str-is-match"></a>
#### `Str::isMatch()` {.collection-method}

تُرجع الدالة `Str::isMatch` القيمة `true` إذا طابقت السلسلة النصية تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::isMatch('/foo (.*)/', 'foo bar');

// true

$result = Str::isMatch('/foo (.*)/', 'laravel');

// false
```

<a name="method-str-ordered-uuid"></a>
#### `Str::orderedUuid()` {.collection-method}

تولّد الدالة `Str::orderedUuid` معرّف UUID يبدأ بالطابع الزمني (timestamp first)، ويمكن تخزينه بكفاءة في عمود مفهرس (index) في قاعدة البيانات. وكل معرّف UUID يُولَّد بهذه الدالة يأتي ترتيبه بعد المعرّفات التي وُلّدت بها سابقًا:

```php
use Illuminate\Support\Str;

return (string) Str::orderedUuid();
```

<a name="method-str-padboth"></a>
#### `Str::padBoth()` {.collection-method}

تغلّف الدالة `Str::padBoth` الدالة `str_pad` في PHP، فتحشو جانبَي السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::padBoth('James', 10, '_');

// '__James___'

$padded = Str::padBoth('James', 10);

// '  James   '
```

<a name="method-str-padleft"></a>
#### `Str::padLeft()` {.collection-method}

تغلّف الدالة `Str::padLeft` الدالة `str_pad` في PHP، فتحشو الجانب الأيسر من السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::padLeft('James', 10, '-=');

// '-=-=-James'

$padded = Str::padLeft('James', 10);

// '     James'
```

<a name="method-str-padright"></a>
#### `Str::padRight()` {.collection-method}

تغلّف الدالة `Str::padRight` الدالة `str_pad` في PHP، فتحشو الجانب الأيمن من السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::padRight('James', 10, '-');

// 'James-----'

$padded = Str::padRight('James', 10);

// 'James     '
```

<a name="method-str-password"></a>
#### `Str::password()` {.collection-method}

يمكن استخدام الدالة `Str::password` لتوليد كلمة مرور عشوائية وآمنة بطول معيّن. وتتكوّن كلمة المرور من خليط من الحروف والأرقام والرموز. وطولها افتراضيًا 32 حرفًا:

```php
use Illuminate\Support\Str;

$password = Str::password();

// 'EbJo2vE-AS:U,$%_gkrV4n,q~1xy/-_4'

$password = Str::password(12);

// 'qwuar>#V|i]N'
```

<a name="method-str-counted"></a>
#### `Str::counted()` {.collection-method}

تحوّل الدالة `Str::counted` الكلمة المفردة إلى صيغة المفرد أو الجمع بحسب العدد المُعطى، وتضع العدد المنسّق قبل النتيجة:

```php
use Illuminate\Support\Str;

$label = Str::counted('order', 1);

// 1 order

$label = Str::counted('order', 1000);

// 1,000 orders
```

<a name="method-str-plural"></a>
#### `Str::plural()` {.collection-method}

تحوّل الدالة `Str::plural` الكلمة المفردة إلى صيغة الجمع. وتدعم هذه الدالة (function) [أي لغة يدعمها مولّد صيغ الجمع في Laravel](/docs/{{version}}/localization#pluralization-language):

```php
use Illuminate\Support\Str;

$plural = Str::plural('car');

// cars

$plural = Str::plural('child');

// children
```

يمكنك تمرير عدد صحيح (integer) وسيطًا (argument) ثانيًا إلى الدالة للحصول على صيغة المفرد أو الجمع للسلسلة النصية (string):

```php
use Illuminate\Support\Str;

$plural = Str::plural('child', 2);

// children

$singular = Str::plural('child', 1);

// child
```

ويمكن تمرير الوسيط `prependCount` لإضافة العدد المنسّق `$count` قبل السلسلة بصيغة الجمع:

```php
use Illuminate\Support\Str;

$label = Str::plural('car', 1000, prependCount: true);

// 1,000 cars
```

<a name="method-str-plural-studly"></a>
#### `Str::pluralStudly()` {.collection-method}

تحوّل الدالة `Str::pluralStudly` الكلمة المفردة المكتوبة بصيغة studly caps إلى صيغة الجمع. وتدعم هذه الدالة (function) [أي لغة يدعمها مولّد صيغ الجمع في Laravel](/docs/{{version}}/localization#pluralization-language):

```php
use Illuminate\Support\Str;

$plural = Str::pluralStudly('VerifiedHuman');

// VerifiedHumans

$plural = Str::pluralStudly('UserFeedback');

// UserFeedback
```

يمكنك تمرير عدد صحيح (integer) وسيطًا (argument) ثانيًا إلى الدالة للحصول على صيغة المفرد أو الجمع للسلسلة النصية (string):

```php
use Illuminate\Support\Str;

$plural = Str::pluralStudly('VerifiedHuman', 2);

// VerifiedHumans

$singular = Str::pluralStudly('VerifiedHuman', 1);

// VerifiedHuman
```

<a name="method-str-position"></a>
#### `Str::position()` {.collection-method}

تُرجع الدالة `Str::position` موضع أول ظهور لسلسلة فرعية داخل سلسلة نصية (string). وإذا لم تكن السلسلة الفرعية موجودة في السلسلة المُعطاة، تُرجَع القيمة `false`:

```php
use Illuminate\Support\Str;

$position = Str::position('Hello, World!', 'Hello');

// 0

$position = Str::position('Hello, World!', 'W');

// 7
```

<a name="method-str-random"></a>
#### `Str::random()` {.collection-method}

تولّد الدالة `Str::random` سلسلة نصية (string) عشوائية بالطول المحدد. وتستخدم هذه الدالة (function) الدالة `random_bytes` في PHP:

```php
use Illuminate\Support\Str;

$random = Str::random(40);
```

قد يفيدك أثناء الاختبار عمل fake للقيمة التي تُرجعها الدالة `Str::random`. ولتحقيق ذلك، يمكنك استخدام الدالة `createRandomStringsUsing`:

```php
Str::createRandomStringsUsing(function () {
    return 'fake-random-string';
});
```

ولإعادة الدالة `random` إلى توليد السلاسل العشوائية بالطريقة المعتادة، يمكنك استدعاء الدالة `createRandomStringsNormally`:

```php
Str::createRandomStringsNormally();
```

<a name="method-str-remove"></a>
#### `Str::remove()` {.collection-method}

تزيل الدالة `Str::remove` القيمة المُعطاة أو مصفوفة (array) القيم من السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$string = 'Peter Piper picked a peck of pickled peppers.';

$removed = Str::remove('e', $string);

// Ptr Pipr pickd a pck of pickld ppprs.
```

يمكنك أيضًا تمرير `false` وسيطًا (argument) ثالثًا إلى الدالة `remove` لتجاهل حالة الأحرف عند إزالة السلاسل.

<a name="method-str-repeat"></a>
#### `Str::repeat()` {.collection-method}

تكرّر الدالة `Str::repeat` السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$string = 'a';

$repeat = Str::repeat($string, 5);

// aaaaa
```

<a name="method-str-replace"></a>
#### `Str::replace()` {.collection-method}

تستبدل الدالة `Str::replace` سلسلة (string) معيّنة داخل السلسلة النصية:

```php
use Illuminate\Support\Str;

$string = 'Laravel 11.x';

$replaced = Str::replace('11.x', '12.x', $string);

// Laravel 12.x
```

تقبل الدالة `replace` أيضًا الوسيط `caseSensitive`. وافتراضيًا تكون الدالة `replace` حسّاسة لحالة الأحرف:

```php
$replaced = Str::replace(
    'php',
    'Laravel',
    'PHP Framework for Web Artisans',
    caseSensitive: false
);

// Laravel Framework for Web Artisans
```

<a name="method-str-replace-array"></a>
#### `Str::replaceArray()` {.collection-method}

تستبدل الدالة `Str::replaceArray` قيمة معيّنة داخل السلسلة النصية (string) بالتتابع باستخدام مصفوفة (array):

```php
use Illuminate\Support\Str;

$string = 'The event will take place between ? and ?';

$replaced = Str::replaceArray('?', ['8:30', '9:00'], $string);

// The event will take place between 8:30 and 9:00
```

<a name="method-str-replace-first"></a>
#### `Str::replaceFirst()` {.collection-method}

تستبدل الدالة `Str::replaceFirst` أول ظهور لقيمة معيّنة داخل السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::replaceFirst('the', 'a', 'the quick brown fox jumps over the lazy dog');

// a quick brown fox jumps over the lazy dog
```

<a name="method-str-replace-last"></a>
#### `Str::replaceLast()` {.collection-method}

تستبدل الدالة `Str::replaceLast` آخر ظهور لقيمة معيّنة داخل السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::replaceLast('the', 'a', 'the quick brown fox jumps over the lazy dog');

// the quick brown fox jumps over a lazy dog
```

<a name="method-str-replace-matches"></a>
#### `Str::replaceMatches()` {.collection-method}

تستبدل الدالة `Str::replaceMatches` جميع أجزاء السلسلة النصية (string) المطابقة لنمط معيّن بسلسلة الاستبدال المُعطاة:

```php
use Illuminate\Support\Str;

$replaced = Str::replaceMatches(
    pattern: '/[^A-Za-z0-9]++/',
    replace: '',
    subject: '(+1) 501-555-1000'
);

// '15015551000'
```

وتقبل الدالة `replaceMatches` أيضًا closure يُستدعى مع كل جزء من السلسلة يطابق النمط المُعطى، مما يتيح لك تنفيذ منطق الاستبدال داخل الـ closure وإرجاع القيمة المستبدَلة:

```php
use Illuminate\Support\Str;

$replaced = Str::replaceMatches('/\d/', function (array $matches) {
    return '['.$matches[0].']';
}, '123');

// '[1][2][3]'
```

<a name="method-str-replace-start"></a>
#### `Str::replaceStart()` {.collection-method}

تستبدل الدالة `Str::replaceStart` أول ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::replaceStart('Hello', 'Laravel', 'Hello World');

// Laravel World

$replaced = Str::replaceStart('World', 'Laravel', 'Hello World');

// Hello World
```

<a name="method-str-replace-end"></a>
#### `Str::replaceEnd()` {.collection-method}

تستبدل الدالة `Str::replaceEnd` آخر ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في نهاية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::replaceEnd('World', 'Laravel', 'Hello World');

// Hello Laravel

$replaced = Str::replaceEnd('Hello', 'Laravel', 'Hello World');

// Hello World
```

<a name="method-str-reverse"></a>
#### `Str::reverse()` {.collection-method}

تعكس الدالة `Str::reverse` السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$reversed = Str::reverse('Hello World');

// dlroW olleH
```

<a name="method-str-singular"></a>
#### `Str::singular()` {.collection-method}

تحوّل الدالة `Str::singular` السلسلة النصية (string) إلى صيغة المفرد. وتدعم هذه الدالة (function) [أي لغة يدعمها مولّد صيغ الجمع في Laravel](/docs/{{version}}/localization#pluralization-language):

```php
use Illuminate\Support\Str;

$singular = Str::singular('cars');

// car

$singular = Str::singular('children');

// child
```

<a name="method-str-slug"></a>
#### `Str::slug()` {.collection-method}

تولّد الدالة `Str::slug` slug مناسبًا لروابط URL من السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$slug = Str::slug('Laravel 5 Framework', '-');

// laravel-5-framework
```

<a name="method-snake-case"></a>
#### `Str::snake()` {.collection-method}

تحوّل الدالة `Str::snake` السلسلة النصية (string) المُعطاة إلى صيغة `snake_case`:

```php
use Illuminate\Support\Str;

$converted = Str::snake('fooBar');

// foo_bar

$converted = Str::snake('fooBar', '-');

// foo-bar
```

<a name="method-str-squish"></a>
#### `Str::squish()` {.collection-method}

تزيل الدالة `Str::squish` جميع المسافات الزائدة من السلسلة النصية (string)، بما فيها المسافات الزائدة بين الكلمات:

```php
use Illuminate\Support\Str;

$string = Str::squish('    laravel    framework    ');

// laravel framework
```

<a name="method-str-start"></a>
#### `Str::start()` {.collection-method}

تضيف الدالة `Str::start` نسخة واحدة من القيمة المُعطاة إلى بداية السلسلة النصية (string) إذا لم تكن تبدأ بها أصلًا:

```php
use Illuminate\Support\Str;

$adjusted = Str::start('this/string', '/');

// /this/string

$adjusted = Str::start('/this/string', '/');

// /this/string
```

<a name="method-starts-with"></a>
#### `Str::startsWith()` {.collection-method}

تتحقق الدالة `Str::startsWith` مما إذا كانت السلسلة النصية (string) المُعطاة تبدأ بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::startsWith('This is my name', 'This');

// true
```

وإذا مُرّرت مصفوفة (array) من القيم المحتملة، فستُرجع الدالة `startsWith` القيمة `true` إذا بدأت السلسلة بأي قيمة منها:

```php
$result = Str::startsWith('This is my name', ['This', 'That', 'There']);

// true
```

<a name="method-studly-case"></a>
#### `Str::studly()` {.collection-method}

تحوّل الدالة `Str::studly` السلسلة النصية (string) المُعطاة إلى صيغة `StudlyCase`:

```php
use Illuminate\Support\Str;

$converted = Str::studly('foo_bar');

// FooBar
```

<a name="method-str-substr"></a>
#### `Str::substr()` {.collection-method}

تُرجع الدالة `Str::substr` جزء السلسلة النصية (string) المحدد بمعاملَي (parameter) البداية والطول:

```php
use Illuminate\Support\Str;

$converted = Str::substr('The Laravel Framework', 4, 7);

// Laravel
```

<a name="method-str-substrcount"></a>
#### `Str::substrCount()` {.collection-method}

تُرجع الدالة `Str::substrCount` عدد مرات ظهور قيمة معيّنة في السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$count = Str::substrCount('If you like ice cream, you will like snow cones.', 'like');

// 2
```

<a name="method-str-substrreplace"></a>
#### `Str::substrReplace()` {.collection-method}

تستبدل الدالة `Str::substrReplace` نصًا داخل جزء من السلسلة النصية (string)، بادئًا من الموضع المحدد بالوسيط (argument) الثالث، ومستبدلًا عدد الأحرف المحدد بالوسيط الرابع. وتمرير `0` وسيطًا رابعًا إلى الدالة يُدرج السلسلة في الموضع المحدد دون استبدال أي حرف من الأحرف الموجودة في السلسلة:

```php
use Illuminate\Support\Str;

$result = Str::substrReplace('1300', ':', 2);
// 13:

$result = Str::substrReplace('1300', ':', 2, 0);
// 13:00
```

<a name="method-str-swap"></a>
#### `Str::swap()` {.collection-method}

تستبدل الدالة `Str::swap` عدة قيم في السلسلة النصية (string) المُعطاة باستخدام الدالة `strtr` في PHP:

```php
use Illuminate\Support\Str;

$string = Str::swap([
    'Tacos' => 'Burritos',
    'great' => 'fantastic',
], 'Tacos are great!');

// Burritos are fantastic!
```

<a name="method-take"></a>
#### `Str::take()` {.collection-method}

تُرجع الدالة `Str::take` عددًا محددًا من الأحرف من بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$taken = Str::take('Build something amazing!', 5);

// Build
```

<a name="method-title-case"></a>
#### `Str::title()` {.collection-method}

تحوّل الدالة `Str::title` السلسلة النصية (string) المُعطاة إلى صيغة `Title Case`:

```php
use Illuminate\Support\Str;

$converted = Str::title('a nice title uses the correct case');

// A Nice Title Uses The Correct Case
```

<a name="method-str-to-base64"></a>
#### `Str::toBase64()` {.collection-method}

تحوّل الدالة `Str::toBase64` السلسلة النصية (string) المُعطاة إلى Base64:

```php
use Illuminate\Support\Str;

$base64 = Str::toBase64('Laravel');

// TGFyYXZlbA==
```

<a name="method-str-transliterate"></a>
#### `Str::transliterate()` {.collection-method}

تحاول الدالة `Str::transliterate` تحويل السلسلة النصية (string) المُعطاة إلى أقرب تمثيل لها بحروف ASCII:

```php
use Illuminate\Support\Str;

$email = Str::transliterate('ⓣⓔⓢⓣ@ⓛⓐⓡⓐⓥⓔⓛ.ⓒⓞⓜ');

// 'test@laravel.com'
```

<a name="method-str-trim"></a>
#### `Str::trim()` {.collection-method}

تزيل الدالة `Str::trim` المسافات (أو أحرفًا أخرى) من بداية السلسلة النصية (string) المُعطاة ونهايتها. وبخلاف الدالة `trim` الأصلية في PHP، تزيل الدالة `Str::trim` أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::trim(' foo bar ');

// 'foo bar'
```

<a name="method-str-ltrim"></a>
#### `Str::ltrim()` {.collection-method}

تزيل الدالة `Str::ltrim` المسافات (أو أحرفًا أخرى) من بداية السلسلة النصية (string) المُعطاة. وبخلاف الدالة `ltrim` الأصلية في PHP، تزيل الدالة `Str::ltrim` أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::ltrim('  foo bar  ');

// 'foo bar  '
```

<a name="method-str-rtrim"></a>
#### `Str::rtrim()` {.collection-method}

تزيل الدالة `Str::rtrim` المسافات (أو أحرفًا أخرى) من نهاية السلسلة النصية (string) المُعطاة. وبخلاف الدالة `rtrim` الأصلية في PHP، تزيل الدالة `Str::rtrim` أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::rtrim('  foo bar  ');

// '  foo bar'
```

<a name="method-str-ucfirst"></a>
#### `Str::ucfirst()` {.collection-method}

تُرجع الدالة `Str::ucfirst` السلسلة النصية (string) المُعطاة بعد تحويل حرفها الأول إلى حرف كبير:

```php
use Illuminate\Support\Str;

$string = Str::ucfirst('foo bar');

// Foo bar
```

<a name="method-str-ucsplit"></a>
#### `Str::ucsplit()` {.collection-method}

تقسّم الدالة `Str::ucsplit` السلسلة النصية (string) المُعطاة إلى مصفوفة (array) عند الأحرف الكبيرة:

```php
use Illuminate\Support\Str;

$segments = Str::ucsplit('FooBar');

// [0 => 'Foo', 1 => 'Bar']
```

<a name="method-str-ucwords"></a>
#### `Str::ucwords()` {.collection-method}

تحوّل الدالة `Str::ucwords` الحرف الأول من كل كلمة في السلسلة النصية (string) المُعطاة إلى حرف كبير:

```php
use Illuminate\Support\Str;

$string = Str::ucwords('laravel framework');

// Laravel Framework
```

<a name="method-str-upper"></a>
#### `Str::upper()` {.collection-method}

تحوّل الدالة `Str::upper` السلسلة النصية (string) المُعطاة إلى أحرف كبيرة:

```php
use Illuminate\Support\Str;

$string = Str::upper('laravel');

// LARAVEL
```

<a name="method-str-ulid"></a>
#### `Str::ulid()` {.collection-method}

تولّد الدالة `Str::ulid` معرّف ULID، وهو معرّف فريد مضغوط ومرتّب بحسب الزمن:

```php
use Illuminate\Support\Str;

return (string) Str::ulid();

// 01gd6r360bp37zj17nxb55yv40
```

وإذا أردت الحصول على نسخة (instance) تاريخ من `Illuminate\Support\Carbon` تمثّل تاريخ إنشاء معرّف ULID معيّن ووقته، فيمكنك استخدام الدالة `createFromId` التي يوفّرها تكامل Laravel مع Carbon:

```php
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

$date = Carbon::createFromId((string) Str::ulid());
```

قد يفيدك أثناء الاختبار عمل fake للقيمة التي تُرجعها الدالة `Str::ulid`. ولتحقيق ذلك، يمكنك استخدام الدالة `createUlidsUsing`:

```php
use Symfony\Component\Uid\Ulid;

Str::createUlidsUsing(function () {
    return new Ulid('01HRDBNHHCKNW2AK4Z29SN82T9');
});
```

ولإعادة الدالة `ulid` إلى توليد معرّفات ULID بالطريقة المعتادة، يمكنك استدعاء الدالة `createUlidsNormally`:

```php
Str::createUlidsNormally();
```

<a name="method-str-unwrap"></a>
#### `Str::unwrap()` {.collection-method}

تزيل الدالة `Str::unwrap` السلاسل (string) المحددة من بداية السلسلة النصية المُعطاة ونهايتها:

```php
use Illuminate\Support\Str;

Str::unwrap('-Laravel-', '-');

// Laravel

Str::unwrap('{framework: "Laravel"}', '{', '}');

// framework: "Laravel"
```

<a name="method-str-uuid"></a>
#### `Str::uuid()` {.collection-method}

تولّد الدالة `Str::uuid` معرّف UUID (الإصدار 4):

```php
use Illuminate\Support\Str;

return (string) Str::uuid();
```

قد يفيدك أثناء الاختبار عمل fake للقيمة التي تُرجعها الدالة `Str::uuid`. ولتحقيق ذلك، يمكنك استخدام الدالة `createUuidsUsing`:

```php
use Ramsey\Uuid\Uuid;

Str::createUuidsUsing(function () {
    return Uuid::fromString('eadbfeac-5258-45c2-bab7-ccb9b5ef74f9');
});
```

ولإعادة الدالة `uuid` إلى توليد معرّفات UUID بالطريقة المعتادة، يمكنك استدعاء الدالة `createUuidsNormally`:

```php
Str::createUuidsNormally();
```

<a name="method-str-uuid7"></a>
#### `Str::uuid7()` {.collection-method}

تولّد الدالة `Str::uuid7` معرّف UUID (الإصدار 7):

```php
use Illuminate\Support\Str;

return (string) Str::uuid7();
```

يمكن تمرير كائن `DateTimeInterface` معاملًا (parameter) اختياريًا يُستخدم في توليد معرّف UUID المرتّب:

```php
return (string) Str::uuid7(time: now());
```

<a name="method-str-word-count"></a>
#### `Str::wordCount()` {.collection-method}

تُرجع الدالة `Str::wordCount` عدد الكلمات التي تحتويها السلسلة النصية (string):

```php
use Illuminate\Support\Str;

Str::wordCount('Hello, world!'); // 2
```

<a name="method-str-word-wrap"></a>
#### `Str::wordWrap()` {.collection-method}

تلفّ الدالة `Str::wordWrap` السلسلة النصية (string) إلى أسطر عند بلوغ عدد معيّن من الأحرف:

```php
use Illuminate\Support\Str;

$text = "The quick brown fox jumped over the lazy dog.";

Str::wordWrap($text, characters: 20, break: "<br />\n");

/*
The quick brown fox<br />
jumped over the lazy<br />
dog.
*/
```

<a name="method-str-words"></a>
#### `Str::words()` {.collection-method}

تحدّ الدالة `Str::words` من عدد الكلمات في السلسلة النصية (string). ويمكن تمرير سلسلة إضافية إلى هذه الدالة عبر وسيطها (argument) الثالث لتحديد السلسلة التي تُلحق بنهاية السلسلة المقتطعة:

```php
use Illuminate\Support\Str;

return Str::words('Perfectly balanced, as all things should be.', 3, ' >>>');

// Perfectly balanced, as >>>
```

<a name="method-str-wrap"></a>
#### `Str::wrap()` {.collection-method}

تغلّف الدالة `Str::wrap` السلسلة النصية (string) المُعطاة بسلسلة إضافية أو بزوج من السلاسل:

```php
use Illuminate\Support\Str;

Str::wrap('Laravel', '"');

// "Laravel"

Str::wrap('is', before: 'This ', after: ' Laravel!');

// This is Laravel!
```

<a name="method-str"></a>
#### `str()` {.collection-method}

تُرجع الدالة `str` نسخة (instance) جديدة من `Illuminate\Support\Stringable` للسلسلة النصية (string) المُعطاة. وهذه الدالة (function) مكافئة للدالة `Str::of`:

```php
$string = str('Taylor')->append(' Otwell');

// 'Taylor Otwell'
```

وإذا لم يُمرَّر أي وسيط (argument) إلى الدالة `str`، فإنها تُرجع كائنًا (object) يمرّر استدعاءات الدوال إلى `Illuminate\Support\Str`:

```php
$snake = str()->snake('FooBar');

// 'foo_bar'
```

<a name="method-trans"></a>
#### `trans()` {.collection-method}

تترجم الدالة `trans` مفتاح الترجمة المُعطى باستخدام [ملفات اللغة](/docs/{{version}}/localization):

```php
echo trans('messages.welcome');
```

إذا لم يكن مفتاح الترجمة المحدد موجودًا، تُرجع الدالة `trans` المفتاح المُعطى نفسه. فبحسب المثال أعلاه، ستُرجع الدالة `trans` القيمة `messages.welcome` إذا لم يكن مفتاح الترجمة موجودًا.

<a name="method-trans-choice"></a>
#### `trans_choice()` {.collection-method}

تترجم الدالة `trans_choice` مفتاح الترجمة المُعطى مع مراعاة صيغة الجمع:

```php
echo trans_choice('messages.notifications', $unreadCount);
```

إذا لم يكن مفتاح الترجمة المحدد موجودًا، تُرجع الدالة `trans_choice` المفتاح المُعطى نفسه. فبحسب المثال أعلاه، ستُرجع الدالة `trans_choice` القيمة `messages.notifications` إذا لم يكن مفتاح الترجمة موجودًا.

<a name="fluent-strings"></a>
## السلاسل النصية السلسة

توفّر السلاسل النصية السلسة (fluent) واجهة (interface) أكثر سلاسة وتوجّهًا نحو الكائنات (object) للتعامل مع القيم النصية، وتتيح لك ربط عدة عمليات نصية معًا في سلسلة استدعاءات بصياغة (syntax) أوضح من العمليات النصية التقليدية.

<a name="method-fluent-str-after"></a>
#### `after` {.collection-method}

تُرجع الدالة `after` كل ما يأتي بعد القيمة المُعطاة في السلسلة النصية (string). وتُرجَع السلسلة كاملة إذا لم تكن القيمة موجودة داخلها:

```php
use Illuminate\Support\Str;

$slice = Str::of('This is my name')->after('This is');

// ' my name'
```

<a name="method-fluent-str-after-last"></a>
#### `afterLast` {.collection-method}

تُرجع الدالة `afterLast` كل ما يأتي بعد آخر ظهور للقيمة المُعطاة في السلسلة النصية (string). وتُرجَع السلسلة كاملة إذا لم تكن القيمة موجودة داخلها:

```php
use Illuminate\Support\Str;

$slice = Str::of('App\Http\Controllers\Controller')->afterLast('\\');

// 'Controller'
```

<a name="method-fluent-str-apa"></a>
#### `apa` {.collection-method}

تحوّل الدالة `apa` السلسلة النصية (string) المُعطاة إلى صيغة العناوين (title case) وفق [إرشادات APA](https://apastyle.apa.org/style-grammar-guidelines/capitalization/title-case):

```php
use Illuminate\Support\Str;

$converted = Str::of('a nice title uses the correct case')->apa();

// A Nice Title Uses the Correct Case
```

<a name="method-fluent-str-append"></a>
#### `append` {.collection-method}

تضيف الدالة `append` القيم المُعطاة إلى نهاية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$string = Str::of('Taylor')->append(' Otwell');

// 'Taylor Otwell'
```

<a name="method-fluent-str-ascii"></a>
#### `ascii` {.collection-method}

تحاول الدالة `ascii` تحويل السلسلة النصية (string) إلى قيمة ASCII بنقل حروفها إلى ما يقابلها (transliterate):

```php
use Illuminate\Support\Str;

$string = Str::of('ü')->ascii();

// 'u'
```

<a name="method-fluent-str-basename"></a>
#### `basename` {.collection-method}

تُرجع الدالة `basename` الجزء الأخير من اسم المسار في السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$string = Str::of('/foo/bar/baz')->basename();

// 'baz'
```

وإذا لزم الأمر، يمكنك تمرير «امتداد» (extension) ليُزال من الجزء الأخير:

```php
use Illuminate\Support\Str;

$string = Str::of('/foo/bar/baz.jpg')->basename('.jpg');

// 'baz'
```

<a name="method-fluent-str-before"></a>
#### `before` {.collection-method}

تُرجع الدالة `before` كل ما يأتي قبل القيمة المُعطاة في السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$slice = Str::of('This is my name')->before('my name');

// 'This is '
```

<a name="method-fluent-str-before-last"></a>
#### `beforeLast` {.collection-method}

تُرجع الدالة `beforeLast` كل ما يأتي قبل آخر ظهور للقيمة المُعطاة في السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$slice = Str::of('This is my name')->beforeLast('is');

// 'This '
```

<a name="method-fluent-str-between"></a>
#### `between` {.collection-method}

تُرجع الدالة `between` الجزء من السلسلة النصية (string) الواقع بين قيمتين:

```php
use Illuminate\Support\Str;

$converted = Str::of('This is my name')->between('This', 'name');

// ' is my '
```

<a name="method-fluent-str-between-first"></a>
#### `betweenFirst` {.collection-method}

تُرجع الدالة `betweenFirst` أصغر جزء ممكن من السلسلة النصية (string) يقع بين قيمتين:

```php
use Illuminate\Support\Str;

$converted = Str::of('[a] bc [d]')->betweenFirst('[', ']');

// 'a'
```

<a name="method-fluent-str-camel"></a>
#### `camel` {.collection-method}

تحوّل الدالة `camel` السلسلة النصية (string) المُعطاة إلى صيغة `camelCase`:

```php
use Illuminate\Support\Str;

$converted = Str::of('foo_bar')->camel();

// 'fooBar'
```

<a name="method-fluent-str-char-at"></a>
#### `charAt` {.collection-method}

تُرجع الدالة `charAt` الحرف الموجود عند الفهرس (index) المحدد. وإذا كان الفهرس خارج الحدود، تُرجَع القيمة `false`:

```php
use Illuminate\Support\Str;

$character = Str::of('This is my name.')->charAt(6);

// 's'
```

<a name="method-fluent-str-class-basename"></a>
#### `classBasename` {.collection-method}

تُرجع الدالة `classBasename` اسم الصنف (class) المُعطى بعد إزالة مساحة الأسماء (namespace) منه:

```php
use Illuminate\Support\Str;

$class = Str::of('Foo\Bar\Baz')->classBasename();

// 'Baz'
```

<a name="method-fluent-str-chop-start"></a>
#### `chopStart` {.collection-method}

تزيل الدالة `chopStart` أول ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$url = Str::of('https://laravel.com')->chopStart('https://');

// 'laravel.com'
```

يمكنك أيضًا تمرير مصفوفة (array). وإذا بدأت السلسلة بأي قيمة من قيم المصفوفة، فستُزال تلك القيمة من السلسلة:

```php
use Illuminate\Support\Str;

$url = Str::of('http://laravel.com')->chopStart(['https://', 'http://']);

// 'laravel.com'
```

<a name="method-fluent-str-chop-end"></a>
#### `chopEnd` {.collection-method}

تزيل الدالة `chopEnd` آخر ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في نهاية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$url = Str::of('https://laravel.com')->chopEnd('.com');

// 'https://laravel'
```

يمكنك أيضًا تمرير مصفوفة (array). وإذا انتهت السلسلة بأي قيمة من قيم المصفوفة، فستُزال تلك القيمة من السلسلة:

```php
use Illuminate\Support\Str;

$url = Str::of('http://laravel.com')->chopEnd(['.com', '.io']);

// 'http://laravel'
```

<a name="method-fluent-str-contains"></a>
#### `contains` {.collection-method}

تتحقق الدالة `contains` مما إذا كانت السلسلة النصية (string) المُعطاة تحتوي على القيمة المُعطاة. وهي افتراضيًا حسّاسة لحالة الأحرف:

```php
use Illuminate\Support\Str;

$contains = Str::of('This is my name')->contains('my');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تحتوي على أي قيمة منها:

```php
use Illuminate\Support\Str;

$contains = Str::of('This is my name')->contains(['my', 'foo']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$contains = Str::of('This is my name')->contains('MY', ignoreCase: true);

// true
```

<a name="method-fluent-str-contains-all"></a>
#### `containsAll` {.collection-method}

تتحقق الدالة `containsAll` مما إذا كانت السلسلة النصية (string) المُعطاة تحتوي على جميع القيم الموجودة في المصفوفة (array) المُعطاة:

```php
use Illuminate\Support\Str;

$containsAll = Str::of('This is my name')->containsAll(['my', 'name']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$containsAll = Str::of('This is my name')->containsAll(['MY', 'NAME'], ignoreCase: true);

// true
```

<a name="method-fluent-str-decrypt"></a>
#### `decrypt` {.collection-method}

تفك الدالة `decrypt` [تشفير](/docs/{{version}}/encryption) السلسلة النصية (string) المشفّرة:

```php
use Illuminate\Support\Str;

$decrypted = $encrypted->decrypt();

// 'secret'
```

وللاطلاع على عكس الدالة `decrypt`، راجع الدالة [encrypt](#method-fluent-str-encrypt).

<a name="method-fluent-str-deduplicate"></a>
#### `deduplicate` {.collection-method}

تستبدل الدالة `deduplicate` التكرارات المتتالية لحرف ما في السلسلة النصية (string) المُعطاة بنسخة واحدة من ذلك الحرف. وافتراضيًا يزيل تكرار المسافات:

```php
use Illuminate\Support\Str;

$result = Str::of('The   Laravel   Framework')->deduplicate();

// The Laravel Framework
```

يمكنك تحديد حرف آخر لإزالة تكراره بتمريره وسيطًا (argument) أول إلى الدالة:

```php
use Illuminate\Support\Str;

$result = Str::of('The---Laravel---Framework')->deduplicate('-');

// The-Laravel-Framework
```

<a name="method-fluent-str-dirname"></a>
#### `dirname` {.collection-method}

تُرجع الدالة `dirname` جزء المجلد الأب (parent) من السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$string = Str::of('/foo/bar/baz')->dirname();

// '/foo/bar'
```

وإذا لزم الأمر، يمكنك تحديد عدد مستويات المجلدات التي تريد اقتطاعها من السلسلة:

```php
use Illuminate\Support\Str;

$string = Str::of('/foo/bar/baz')->dirname(2);

// '/foo'
```

<a name="method-fluent-str-doesnt-contain"></a>
#### `doesntContain()` {.collection-method}

تتحقق الدالة `doesntContain` مما إذا كانت السلسلة النصية (string) المُعطاة لا تحتوي على القيمة المُعطاة. وهذه الدالة هي عكس الدالة [contains](#method-fluent-str-contains). وهي افتراضيًا حسّاسة لحالة الأحرف:

```php
use Illuminate\Support\Str;

$doesntContain = Str::of('This is name')->doesntContain('my');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة لا تحتوي على أي قيمة منها:

```php
use Illuminate\Support\Str;

$doesntContain = Str::of('This is name')->doesntContain(['my', 'framework']);

// true
```

يمكنك تعطيل حساسية حالة الأحرف بضبط الوسيط `ignoreCase` على `true`:

```php
use Illuminate\Support\Str;

$doesntContain = Str::of('This is my name')->doesntContain('MY', ignoreCase: true);

// false
```

<a name="method-fluent-str-doesnt-end-with"></a>
#### `doesntEndWith` {.collection-method}

تتحقق الدالة `doesntEndWith` مما إذا كانت السلسلة النصية (string) المُعطاة لا تنتهي بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->doesntEndWith('dog');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة لا تنتهي بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->doesntEndWith(['this', 'foo']);

// true

$result = Str::of('This is my name')->doesntEndWith(['name', 'foo']);

// false
```

<a name="method-fluent-str-doesnt-start-with"></a>
#### `doesntStartWith` {.collection-method}

تتحقق الدالة `doesntStartWith` مما إذا كانت السلسلة النصية (string) المُعطاة لا تبدأ بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->doesntStartWith('That');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة لا تبدأ بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->doesntStartWith(['What', 'That', 'There']);

// true
```

<a name="method-fluent-str-encrypt"></a>
#### `encrypt` {.collection-method}

[تشفّر](/docs/{{version}}/encryption) الدالة `encrypt` السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$encrypted = Str::of('secret')->encrypt();
```

وللاطلاع على عكس الدالة `encrypt`، راجع الدالة [decrypt](#method-fluent-str-decrypt).

<a name="method-fluent-str-ends-with"></a>
#### `endsWith` {.collection-method}

تتحقق الدالة `endsWith` مما إذا كانت السلسلة النصية (string) المُعطاة تنتهي بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->endsWith('name');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تنتهي بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->endsWith(['name', 'foo']);

// true

$result = Str::of('This is my name')->endsWith(['this', 'foo']);

// false
```

<a name="method-fluent-str-exactly"></a>
#### `exactly` {.collection-method}

تتحقق الدالة `exactly` مما إذا كانت السلسلة النصية (string) المُعطاة تطابق سلسلة أخرى تطابقًا تامًا:

```php
use Illuminate\Support\Str;

$result = Str::of('Laravel')->exactly('Laravel');

// true
```

<a name="method-fluent-str-excerpt"></a>
#### `excerpt` {.collection-method}

تستخرج الدالة `excerpt` مقتطفًا من السلسلة النصية (string) يطابق أول ظهور لعبارة معيّنة داخلها:

```php
use Illuminate\Support\Str;

$excerpt = Str::of('This is my name')->excerpt('my', [
    'radius' => 3
]);

// '...is my na...'
```

يتيح لك الخيار `radius`، وقيمته الافتراضية `100`، تحديد عدد الأحرف التي تظهر على جانبي السلسلة المقتطعة.

وبالإضافة إلى ذلك، يمكنك استخدام الخيار `omission` لتغيير السلسلة النصية التي تُضاف إلى بداية السلسلة المقتطعة ونهايتها:

```php
use Illuminate\Support\Str;

$excerpt = Str::of('This is my name')->excerpt('name', [
    'radius' => 3,
    'omission' => '(...) '
]);

// '(...) my name'
```

<a name="method-fluent-str-explode"></a>
#### `explode` {.collection-method}

تقسّم الدالة `explode` السلسلة النصية (string) بالفاصل المُعطى، وتُرجع collection يحتوي على كل جزء من أجزاء السلسلة المقسّمة:

```php
use Illuminate\Support\Str;

$collection = Str::of('foo bar baz')->explode(' ');

// collect(['foo', 'bar', 'baz'])
```

<a name="method-fluent-str-finish"></a>
#### `finish` {.collection-method}

تضيف الدالة `finish` نسخة واحدة من القيمة المُعطاة إلى نهاية السلسلة النصية (string) إذا لم تكن تنتهي بها أصلًا:

```php
use Illuminate\Support\Str;

$adjusted = Str::of('this/string')->finish('/');

// this/string/

$adjusted = Str::of('this/string/')->finish('/');

// this/string/
```

<a name="method-fluent-str-from-base64"></a>
#### `fromBase64` {.collection-method}

تفك الدالة `fromBase64` ترميز سلسلة Base64 المُعطاة:

```php
use Illuminate\Support\Str;

$decoded = Str::of('TGFyYXZlbA==')->fromBase64();

// Laravel
```

<a name="method-fluent-str-hash"></a>
#### `hash` {.collection-method}

تعمل الدالة `hash` hash للسلسلة النصية (string) باستخدام [الخوارزمية](https://www.php.net/manual/en/function.hash-algos.php) المُعطاة:

```php
use Illuminate\Support\Str;

$hashed = Str::of('secret')->hash(algorithm: 'sha256');

// '2bb80d537b1da3e38bd30361aa855686bde0eacd7162fef6a25fe97bf527a25b'
```

<a name="method-fluent-str-headline"></a>
#### `headline` {.collection-method}

تحوّل الدالة `headline` السلاسل النصية (string) المفصولة بتغيّر حالة الأحرف أو بالشرطات أو بالشرطات السفلية إلى سلسلة مفصولة بمسافات، مع كتابة الحرف الأول من كل كلمة بحرف كبير:

```php
use Illuminate\Support\Str;

$headline = Str::of('taylor_otwell')->headline();

// Taylor Otwell

$headline = Str::of('EmailNotificationSent')->headline();

// Email Notification Sent
```

<a name="method-fluent-str-initials"></a>
#### `initials` {.collection-method}

تحوّل الدالة `initials` السلسلة النصية (string) إلى الأحرف الأولى من كلماتها:

```php
use Illuminate\Support\Str;

$initials = Str::of('Taylor Otwell')->initials()->upper();

// TO
```

<a name="method-fluent-str-inline-markdown"></a>
#### `inlineMarkdown` {.collection-method}

تحوّل الدالة `inlineMarkdown` صيغة Markdown الخاصة بـ GitHub إلى HTML مضمّن (inline) باستخدام [CommonMark](https://commonmark.thephpleague.com/). لكنها، بخلاف الدالة `markdown`، لا تغلّف شيفرة HTML الناتجة كلها بعنصر من مستوى الكتلة (block-level):

```php
use Illuminate\Support\Str;

$html = Str::of('**Laravel**')->inlineMarkdown();

// <strong>Laravel</strong>
```

#### أمان Markdown

يدعم Markdown افتراضيًا شيفرة HTML الخام، مما يعرّض التطبيق لثغرات البرمجة عبر المواقع (XSS) عند استخدامه مع مدخلات المستخدم الخام. ووفق [توثيق الأمان في CommonMark](https://commonmark.thephpleague.com/security/)، يمكنك استخدام الخيار `html_input` لتهريب (escape) شيفرة HTML الخام أو إزالتها، واستخدام الخيار `allow_unsafe_links` لتحديد ما إذا كانت الروابط غير الآمنة مسموحة. وإذا احتجت إلى السماح ببعض شيفرة HTML الخام، فمرّر شيفرة Markdown المصرَّفة (compile) عبر HTML Purifier:

```php
use Illuminate\Support\Str;

Str::of('Inject: <script>alert("Hello XSS!");</script>')->inlineMarkdown([
    'html_input' => 'strip',
    'allow_unsafe_links' => false,
]);

// Inject: alert(&quot;Hello XSS!&quot;);
```

<a name="method-fluent-str-is"></a>
#### `is` {.collection-method}

تتحقق الدالة `is` مما إذا كانت السلسلة النصية (string) المُعطاة تطابق نمطًا معيّنًا. ويمكن استخدام النجمة محرفًا بديلًا (wildcard)

```php
use Illuminate\Support\Str;

$matches = Str::of('foobar')->is('foo*');

// true

$matches = Str::of('foobar')->is('baz*');

// false
```

<a name="method-fluent-str-is-ascii"></a>
#### `isAscii` {.collection-method}

تتحقق الدالة `isAscii` مما إذا كانت السلسلة النصية (string) المُعطاة سلسلة ASCII:

```php
use Illuminate\Support\Str;

$result = Str::of('Taylor')->isAscii();

// true

$result = Str::of('ü')->isAscii();

// false
```

<a name="method-fluent-str-is-blank"></a>
#### `isBlank` {.collection-method}

تتحقق الدالة `isBlank` مما إذا كانت السلسلة النصية (string) المُعطاة فارغة المحتوى (blank). وتُعدّ السلسلة كذلك إذا كانت فارغة أو لا تحتوي إلا على مسافات:

```php
use Illuminate\Support\Str;

$result = Str::of('   ')->isBlank();

// true

$result = Str::of('<p> </p>')->stripTags()->isBlank();

// true

$result = Str::of('0')->isBlank();

// false
```

<a name="method-fluent-str-is-not-blank"></a>
#### `isNotBlank` {.collection-method}

تتحقق الدالة `isNotBlank` مما إذا كانت السلسلة النصية (string) المُعطاة ليست فارغة المحتوى:

```php
use Illuminate\Support\Str;

$result = Str::of('   ')->isNotBlank();

// false

$result = Str::of('Laravel')->isNotBlank();

// true
```

<a name="method-fluent-str-is-empty"></a>
#### `isEmpty` {.collection-method}

تتحقق الدالة `isEmpty` مما إذا كانت السلسلة النصية (string) المُعطاة فارغة:

```php
use Illuminate\Support\Str;

$result = Str::of('  ')->trim()->isEmpty();

// true

$result = Str::of('Laravel')->trim()->isEmpty();

// false
```

<a name="method-fluent-str-is-not-empty"></a>
#### `isNotEmpty` {.collection-method}

تتحقق الدالة `isNotEmpty` مما إذا كانت السلسلة النصية (string) المُعطاة غير فارغة:

```php
use Illuminate\Support\Str;

$result = Str::of('  ')->trim()->isNotEmpty();

// false

$result = Str::of('Laravel')->trim()->isNotEmpty();

// true
```

<a name="method-fluent-str-is-json"></a>
#### `isJson` {.collection-method}

تتحقق الدالة `isJson` مما إذا كانت السلسلة النصية (string) المُعطاة بصيغة JSON صالحة:

```php
use Illuminate\Support\Str;

$result = Str::of('[1,2,3]')->isJson();

// true

$result = Str::of('{"first": "John", "last": "Doe"}')->isJson();

// true

$result = Str::of('{first: "John", last: "Doe"}')->isJson();

// false
```

<a name="method-fluent-str-is-ulid"></a>
#### `isUlid` {.collection-method}

تتحقق الدالة `isUlid` مما إذا كانت السلسلة النصية (string) المُعطاة معرّف ULID:

```php
use Illuminate\Support\Str;

$result = Str::of('01gd6r360bp37zj17nxb55yv40')->isUlid();

// true

$result = Str::of('Taylor')->isUlid();

// false
```

<a name="method-fluent-str-is-url"></a>
#### `isUrl` {.collection-method}

تتحقق الدالة `isUrl` مما إذا كانت السلسلة النصية (string) المُعطاة رابط URL:

```php
use Illuminate\Support\Str;

$result = Str::of('http://example.com')->isUrl();

// true

$result = Str::of('Taylor')->isUrl();

// false
```

تعدّ الدالة `isUrl` طيفًا واسعًا من البروتوكولات صالحًا. لكن يمكنك تحديد البروتوكولات التي تُعدّ صالحة بتمريرها إلى الدالة `isUrl`:

```php
$result = Str::of('http://example.com')->isUrl(['http', 'https']);
```

<a name="method-fluent-str-is-uuid"></a>
#### `isUuid` {.collection-method}

تتحقق الدالة `isUuid` مما إذا كانت السلسلة النصية (string) المُعطاة معرّف UUID:

```php
use Illuminate\Support\Str;

$result = Str::of('5ace9ab9-e9cf-4ec6-a19d-5881212a452c')->isUuid();

// true

$result = Str::of('Taylor')->isUuid();

// false
```

يمكنك أيضًا التحقق من أن معرّف UUID المُعطى يطابق مواصفة UUID بحسب الإصدار (1 أو 3 أو 4 أو 5 أو 6 أو 7 أو 8):

```php
use Illuminate\Support\Str;

$isUuid = Str::of('a0a2a2d2-0b87-4a18-83f2-2529882be2de')->isUuid(version: 4);

// true

$isUuid = Str::of('a0a2a2d2-0b87-4a18-83f2-2529882be2de')->isUuid(version: 1);

// false
```

<a name="method-fluent-str-kebab"></a>
#### `kebab` {.collection-method}

تحوّل الدالة `kebab` السلسلة النصية (string) المُعطاة إلى صيغة `kebab-case`:

```php
use Illuminate\Support\Str;

$converted = Str::of('fooBar')->kebab();

// foo-bar
```

<a name="method-fluent-str-lcfirst"></a>
#### `lcfirst` {.collection-method}

تُرجع الدالة `lcfirst` السلسلة النصية (string) المُعطاة بعد تحويل حرفها الأول إلى حرف صغير:

```php
use Illuminate\Support\Str;

$string = Str::of('Foo Bar')->lcfirst();

// foo Bar
```

<a name="method-fluent-str-length"></a>
#### `length` {.collection-method}

تُرجع الدالة `length` طول السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$length = Str::of('Laravel')->length();

// 7
```

<a name="method-fluent-str-limit"></a>
#### `limit` {.collection-method}

تقتطع الدالة `limit` السلسلة النصية (string) المُعطاة إلى الطول المحدد:

```php
use Illuminate\Support\Str;

$truncated = Str::of('The quick brown fox jumps over the lazy dog')->limit(20);

// The quick brown fox...
```

يمكنك أيضًا تمرير وسيط (argument) ثانٍ لتغيير السلسلة التي تُلحق بنهاية السلسلة المقتطعة:

```php
$truncated = Str::of('The quick brown fox jumps over the lazy dog')->limit(20, ' (...)');

// The quick brown fox (...)
```

وإذا أردت الحفاظ على الكلمات كاملة عند اقتطاع السلسلة، فيمكنك استخدام الوسيط `preserveWords`. فعندما تكون قيمته `true`، تُقتطع السلسلة عند حدود أقرب كلمة كاملة:

```php
$truncated = Str::of('The quick brown fox')->limit(12, preserveWords: true);

// The quick...
```

<a name="method-fluent-str-lower"></a>
#### `lower` {.collection-method}

تحوّل الدالة `lower` السلسلة النصية (string) المُعطاة إلى أحرف صغيرة:

```php
use Illuminate\Support\Str;

$result = Str::of('LARAVEL')->lower();

// 'laravel'
```

<a name="method-fluent-str-markdown"></a>
#### `markdown` {.collection-method}

تحوّل الدالة `markdown` صيغة Markdown الخاصة بـ GitHub إلى HTML:

```php
use Illuminate\Support\Str;

$html = Str::of('# Laravel')->markdown();

// <h1>Laravel</h1>

$html = Str::of('# Taylor <b>Otwell</b>')->markdown([
    'html_input' => 'strip',
]);

// <h1>Taylor Otwell</h1>
```

#### أمان Markdown

يدعم Markdown افتراضيًا شيفرة HTML الخام، مما يعرّض التطبيق لثغرات البرمجة عبر المواقع (XSS) عند استخدامه مع مدخلات المستخدم الخام. ووفق [توثيق الأمان في CommonMark](https://commonmark.thephpleague.com/security/)، يمكنك استخدام الخيار `html_input` لتهريب (escape) شيفرة HTML الخام أو إزالتها، واستخدام الخيار `allow_unsafe_links` لتحديد ما إذا كانت الروابط غير الآمنة مسموحة. وإذا احتجت إلى السماح ببعض شيفرة HTML الخام، فمرّر شيفرة Markdown المصرَّفة (compile) عبر HTML Purifier:

```php
use Illuminate\Support\Str;

Str::of('Inject: <script>alert("Hello XSS!");</script>')->markdown([
    'html_input' => 'strip',
    'allow_unsafe_links' => false,
]);

// <p>Inject: alert(&quot;Hello XSS!&quot;);</p>
```

<a name="method-fluent-str-mask"></a>
#### `mask` {.collection-method}

تخفي الدالة `mask` جزءًا من السلسلة النصية (string) بحرف مكرّر، ويمكن استخدامها لإخفاء أجزاء من سلاسل مثل عناوين البريد الإلكتروني وأرقام الهواتف:

```php
use Illuminate\Support\Str;

$string = Str::of('taylor@example.com')->mask('*', 3);

// tay***************
```

وإذا لزم الأمر، يمكنك تمرير أعداد سالبة وسيطًا (argument) ثانيًا أو ثالثًا إلى الدالة `mask`، فيبدأ الإخفاء من موضع يبعد المسافة المحددة عن نهاية السلسلة:

```php
$string = Str::of('taylor@example.com')->mask('*', -15, 3);

// tay***@example.com

$string = Str::of('taylor@example.com')->mask('*', 4, -4);

// tayl**********.com
```

<a name="method-fluent-str-match"></a>
#### `match` {.collection-method}

تُرجع الدالة `match` الجزء من السلسلة النصية (string) الذي يطابق تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::of('foo bar')->match('/bar/');

// 'bar'

$result = Str::of('foo bar')->match('/foo (.*)/');

// 'bar'
```

<a name="method-fluent-str-match-all"></a>
#### `matchAll` {.collection-method}

تُرجع الدالة `matchAll` collection يحتوي على أجزاء السلسلة النصية (string) التي تطابق تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::of('bar foo bar')->matchAll('/bar/');

// collect(['bar', 'bar'])
```

وإذا حدّدت مجموعة التقاط (matching group) داخل التعبير، فسيرجع Laravel collection يضم نتائج المطابقة لأول مجموعة التقاط:

```php
use Illuminate\Support\Str;

$result = Str::of('bar fun bar fly')->matchAll('/f(\w*)/');

// collect(['un', 'ly']);
```

وإذا لم يُعثر على أي مطابقة، فستُرجَع collection فارغ.

<a name="method-fluent-str-is-match"></a>
#### `isMatch` {.collection-method}

تُرجع الدالة `isMatch` القيمة `true` إذا طابقت السلسلة النصية تعبيرًا نمطيًا (regular expression) معيّنًا:

```php
use Illuminate\Support\Str;

$result = Str::of('foo bar')->isMatch('/foo (.*)/');

// true

$result = Str::of('laravel')->isMatch('/foo (.*)/');

// false
```

<a name="method-fluent-str-new-line"></a>
#### `newLine` {.collection-method}

تضيف الدالة `newLine` محرف «نهاية السطر» إلى السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$padded = Str::of('Laravel')->newLine()->append('Framework');

// 'Laravel
//  Framework'
```

<a name="method-fluent-str-padboth"></a>
#### `padBoth` {.collection-method}

تغلّف الدالة `padBoth` الدالة `str_pad` في PHP، فتحشو جانبَي السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::of('James')->padBoth(10, '_');

// '__James___'

$padded = Str::of('James')->padBoth(10);

// '  James   '
```

<a name="method-fluent-str-padleft"></a>
#### `padLeft` {.collection-method}

تغلّف الدالة `padLeft` الدالة `str_pad` في PHP، فتحشو الجانب الأيسر من السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::of('James')->padLeft(10, '-=');

// '-=-=-James'

$padded = Str::of('James')->padLeft(10);

// '     James'
```

<a name="method-fluent-str-padright"></a>
#### `padRight` {.collection-method}

تغلّف الدالة `padRight` الدالة `str_pad` في PHP، فتحشو الجانب الأيمن من السلسلة النصية (string) بسلسلة أخرى حتى تبلغ السلسلة الناتجة الطول المطلوب:

```php
use Illuminate\Support\Str;

$padded = Str::of('James')->padRight(10, '-');

// 'James-----'

$padded = Str::of('James')->padRight(10);

// 'James     '
```

<a name="method-fluent-str-pipe"></a>
#### `pipe` {.collection-method}

تتيح لك الدالة `pipe` تحويل السلسلة النصية (string) بتمرير قيمتها الحالية إلى الدالة القابلة للاستدعاء (callable) المُعطاة:

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$hash = Str::of('Laravel')->pipe('md5')->prepend('Checksum: ');

// 'Checksum: a5c95b86291ea299fcbe64458ed12702'

$closure = Str::of('foo')->pipe(function (Stringable $str) {
    return 'bar';
});

// 'bar'
```

<a name="method-fluent-str-counted"></a>
#### `counted` {.collection-method}

تحوّل الدالة `counted` الكلمة المفردة إلى صيغة المفرد أو الجمع بحسب العدد المُعطى، وتضع العدد المنسّق قبل النتيجة:

```php
use Illuminate\Support\Str;

$label = Str::of('order')->counted(1);

// 1 order

$label = Str::of('order')->counted(1000);

// 1,000 orders
```

<a name="method-fluent-str-plural"></a>
#### `plural` {.collection-method}

تحوّل الدالة `plural` الكلمة المفردة إلى صيغة الجمع. وتدعم هذه الدالة (function) [أي لغة يدعمها مولّد صيغ الجمع في Laravel](/docs/{{version}}/localization#pluralization-language):

```php
use Illuminate\Support\Str;

$plural = Str::of('car')->plural();

// cars

$plural = Str::of('child')->plural();

// children
```

يمكنك تمرير عدد صحيح (integer) وسيطًا (argument) إلى الدالة للحصول على صيغة المفرد أو الجمع للسلسلة النصية (string):

```php
use Illuminate\Support\Str;

$plural = Str::of('child')->plural(2);

// children

$plural = Str::of('child')->plural(1);

// child
```

ويمكنك تمرير الوسيط `prependCount` لإضافة العدد المنسّق `$count` قبل السلسلة بصيغة الجمع:

```php
use Illuminate\Support\Str;

$label = Str::of('car')->plural(1000, prependCount: true);

// 1,000 cars
```

<a name="method-fluent-str-position"></a>
#### `position` {.collection-method}

تُرجع الدالة `position` موضع أول ظهور لسلسلة فرعية داخل سلسلة نصية (string). وإذا لم تكن السلسلة الفرعية موجودة في السلسلة، تُرجَع القيمة `false`:

```php
use Illuminate\Support\Str;

$position = Str::of('Hello, World!')->position('Hello');

// 0

$position = Str::of('Hello, World!')->position('W');

// 7
```

<a name="method-fluent-str-prepend"></a>
#### `prepend` {.collection-method}

تضيف الدالة `prepend` القيم المُعطاة إلى بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$string = Str::of('Framework')->prepend('Laravel ');

// Laravel Framework
```

<a name="method-fluent-str-remove"></a>
#### `remove` {.collection-method}

تزيل الدالة `remove` القيمة المُعطاة أو مصفوفة (array) القيم من السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$string = Str::of('Arkansas is quite beautiful!')->remove('quite ');

// Arkansas is beautiful!
```

يمكنك أيضًا تمرير `false` معاملًا (parameter) ثانيًا لتجاهل حالة الأحرف عند إزالة السلاسل.

<a name="method-fluent-str-repeat"></a>
#### `repeat` {.collection-method}

تكرّر الدالة `repeat` السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$repeated = Str::of('a')->repeat(5);

// aaaaa
```

<a name="method-fluent-str-replace"></a>
#### `replace` {.collection-method}

تستبدل الدالة `replace` سلسلة (string) معيّنة داخل السلسلة النصية:

```php
use Illuminate\Support\Str;

$replaced = Str::of('Laravel 6.x')->replace('6.x', '7.x');

// Laravel 7.x
```

تقبل الدالة `replace` أيضًا الوسيط `caseSensitive`. وافتراضيًا تكون الدالة `replace` حسّاسة لحالة الأحرف:

```php
$replaced = Str::of('macOS 13.x')->replace(
    'macOS', 'iOS', caseSensitive: false
);
```

<a name="method-fluent-str-replace-array"></a>
#### `replaceArray` {.collection-method}

تستبدل الدالة `replaceArray` قيمة معيّنة داخل السلسلة النصية (string) بالتتابع باستخدام مصفوفة (array):

```php
use Illuminate\Support\Str;

$string = 'The event will take place between ? and ?';

$replaced = Str::of($string)->replaceArray('?', ['8:30', '9:00']);

// The event will take place between 8:30 and 9:00
```

<a name="method-fluent-str-replace-first"></a>
#### `replaceFirst` {.collection-method}

تستبدل الدالة `replaceFirst` أول ظهور لقيمة معيّنة داخل السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::of('the quick brown fox jumps over the lazy dog')->replaceFirst('the', 'a');

// a quick brown fox jumps over the lazy dog
```

<a name="method-fluent-str-replace-last"></a>
#### `replaceLast` {.collection-method}

تستبدل الدالة `replaceLast` آخر ظهور لقيمة معيّنة داخل السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::of('the quick brown fox jumps over the lazy dog')->replaceLast('the', 'a');

// the quick brown fox jumps over a lazy dog
```

<a name="method-fluent-str-replace-matches"></a>
#### `replaceMatches` {.collection-method}

تستبدل الدالة `replaceMatches` جميع أجزاء السلسلة النصية (string) المطابقة لنمط معيّن بسلسلة الاستبدال المُعطاة:

```php
use Illuminate\Support\Str;

$replaced = Str::of('(+1) 501-555-1000')->replaceMatches('/[^A-Za-z0-9]++/', '');

// '15015551000'
```

وتقبل الدالة `replaceMatches` أيضًا closure يُستدعى مع كل جزء من السلسلة يطابق النمط المُعطى، مما يتيح لك تنفيذ منطق الاستبدال داخل الـ closure وإرجاع القيمة المستبدَلة:

```php
use Illuminate\Support\Str;

$replaced = Str::of('123')->replaceMatches('/\d/', function (array $matches) {
    return '['.$matches[0].']';
});

// '[1][2][3]'
```

<a name="method-fluent-str-replace-start"></a>
#### `replaceStart` {.collection-method}

تستبدل الدالة `replaceStart` أول ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::of('Hello World')->replaceStart('Hello', 'Laravel');

// Laravel World

$replaced = Str::of('Hello World')->replaceStart('World', 'Laravel');

// Hello World
```

<a name="method-fluent-str-replace-end"></a>
#### `replaceEnd` {.collection-method}

تستبدل الدالة `replaceEnd` آخر ظهور للقيمة المُعطاة، لكن فقط إذا كانت القيمة في نهاية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$replaced = Str::of('Hello World')->replaceEnd('World', 'Laravel');

// Hello Laravel

$replaced = Str::of('Hello World')->replaceEnd('Hello', 'Laravel');

// Hello World
```

<a name="method-fluent-str-scan"></a>
#### `scan` {.collection-method}

تحلّل الدالة `scan` المدخلات من سلسلة نصية (string) إلى collection وفق صيغة تدعمها [الدالة `sscanf` في PHP](https://www.php.net/manual/en/function.sscanf.php):

```php
use Illuminate\Support\Str;

$collection = Str::of('filename.jpg')->scan('%[^.].%s');

// collect(['filename', 'jpg'])
```

<a name="method-fluent-str-singular"></a>
#### `singular` {.collection-method}

تحوّل الدالة `singular` السلسلة النصية (string) إلى صيغة المفرد. وتدعم هذه الدالة (function) [أي لغة يدعمها مولّد صيغ الجمع في Laravel](/docs/{{version}}/localization#pluralization-language):

```php
use Illuminate\Support\Str;

$singular = Str::of('cars')->singular();

// car

$singular = Str::of('children')->singular();

// child
```

<a name="method-fluent-str-slug"></a>
#### `slug` {.collection-method}

تولّد الدالة `slug` slug مناسبًا لروابط URL من السلسلة النصية (string) المُعطاة:

```php
use Illuminate\Support\Str;

$slug = Str::of('Laravel Framework')->slug('-');

// laravel-framework
```

<a name="method-fluent-str-snake"></a>
#### `snake` {.collection-method}

تحوّل الدالة `snake` السلسلة النصية (string) المُعطاة إلى صيغة `snake_case`:

```php
use Illuminate\Support\Str;

$converted = Str::of('fooBar')->snake();

// foo_bar
```

<a name="method-fluent-str-split"></a>
#### `split` {.collection-method}

تقسّم الدالة `split` السلسلة النصية (string) إلى collection باستخدام تعبير نمطي (regular expression):

```php
use Illuminate\Support\Str;

$segments = Str::of('one, two, three')->split('/[\s,]+/');

// collect(["one", "two", "three"])
```

<a name="method-fluent-str-squish"></a>
#### `squish` {.collection-method}

تزيل الدالة `squish` جميع المسافات الزائدة من السلسلة النصية (string)، بما فيها المسافات الزائدة بين الكلمات:

```php
use Illuminate\Support\Str;

$string = Str::of('    laravel    framework    ')->squish();

// laravel framework
```

<a name="method-fluent-str-start"></a>
#### `start` {.collection-method}

تضيف الدالة `start` نسخة واحدة من القيمة المُعطاة إلى بداية السلسلة النصية (string) إذا لم تكن تبدأ بها أصلًا:

```php
use Illuminate\Support\Str;

$adjusted = Str::of('this/string')->start('/');

// /this/string

$adjusted = Str::of('/this/string')->start('/');

// /this/string
```

<a name="method-fluent-str-starts-with"></a>
#### `startsWith` {.collection-method}

تتحقق الدالة `startsWith` مما إذا كانت السلسلة النصية (string) المُعطاة تبدأ بالقيمة المُعطاة:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->startsWith('This');

// true
```

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تبدأ بأي قيمة منها:

```php
use Illuminate\Support\Str;

$result = Str::of('This is my name')->startsWith(['This', 'That']);

// true
```

<a name="method-fluent-str-strip-tags"></a>
#### `stripTags` {.collection-method}

تزيل الدالة `stripTags` جميع وسوم HTML وPHP من السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$result = Str::of('<a href="https://laravel.com">Taylor <b>Otwell</b></a>')->stripTags();

// Taylor Otwell

$result = Str::of('<a href="https://laravel.com">Taylor <b>Otwell</b></a>')->stripTags('<b>');

// Taylor <b>Otwell</b>
```

<a name="method-fluent-str-studly"></a>
#### `studly` {.collection-method}

تحوّل الدالة `studly` السلسلة النصية (string) المُعطاة إلى صيغة `StudlyCase`:

```php
use Illuminate\Support\Str;

$converted = Str::of('foo_bar')->studly();

// FooBar
```

<a name="method-fluent-str-substr"></a>
#### `substr` {.collection-method}

تُرجع الدالة `substr` جزء السلسلة النصية (string) المحدد بمعاملَي (parameter) البداية والطول المُعطيين:

```php
use Illuminate\Support\Str;

$string = Str::of('Laravel Framework')->substr(8);

// Framework

$string = Str::of('Laravel Framework')->substr(8, 5);

// Frame
```

<a name="method-fluent-str-substrreplace"></a>
#### `substrReplace` {.collection-method}

تستبدل الدالة `substrReplace` نصًا داخل جزء من السلسلة النصية (string)، بادئًا من الموضع المحدد بالوسيط (argument) الثاني، ومستبدلًا عدد الأحرف المحدد بالوسيط الثالث. وتمرير `0` وسيطًا ثالثًا إلى الدالة يُدرج السلسلة في الموضع المحدد دون استبدال أي حرف من الأحرف الموجودة في السلسلة:

```php
use Illuminate\Support\Str;

$string = Str::of('1300')->substrReplace(':', 2);

// 13:

$string = Str::of('The Framework')->substrReplace(' Laravel', 3, 0);

// The Laravel Framework
```

<a name="method-fluent-str-swap"></a>
#### `swap` {.collection-method}

تستبدل الدالة `swap` عدة قيم في السلسلة النصية (string) باستخدام الدالة `strtr` في PHP:

```php
use Illuminate\Support\Str;

$string = Str::of('Tacos are great!')
    ->swap([
        'Tacos' => 'Burritos',
        'great' => 'fantastic',
    ]);

// Burritos are fantastic!
```

<a name="method-fluent-str-take"></a>
#### `take` {.collection-method}

تُرجع الدالة `take` عددًا محددًا من الأحرف من بداية السلسلة النصية (string):

```php
use Illuminate\Support\Str;

$taken = Str::of('Build something amazing!')->take(5);

// Build
```

<a name="method-fluent-str-tap"></a>
#### `tap` {.collection-method}

تمرّر الدالة `tap` السلسلة النصية (string) إلى الـ closure المُعطى، مما يتيح لك فحص السلسلة والتعامل معها دون التأثير فيها. وتُرجع الدالة `tap` السلسلة الأصلية بغض النظر عمّا يُرجعه الـ closure:

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('Laravel')
    ->append(' Framework')
    ->tap(function (Stringable $string) {
        dump('String after append: '.$string);
    })
    ->upper();

// LARAVEL FRAMEWORK
```

<a name="method-fluent-str-test"></a>
#### `test` {.collection-method}

تتحقق الدالة `test` مما إذا كانت السلسلة النصية (string) تطابق التعبير النمطي (regular expression) المُعطى:

```php
use Illuminate\Support\Str;

$result = Str::of('Laravel Framework')->test('/Laravel/');

// true
```

<a name="method-fluent-str-title"></a>
#### `title` {.collection-method}

تحوّل الدالة `title` السلسلة النصية (string) المُعطاة إلى صيغة `Title Case`:

```php
use Illuminate\Support\Str;

$converted = Str::of('a nice title uses the correct case')->title();

// A Nice Title Uses The Correct Case
```

<a name="method-fluent-str-to-base64"></a>
#### `toBase64` {.collection-method}

تحوّل الدالة `toBase64` السلسلة النصية (string) المُعطاة إلى Base64:

```php
use Illuminate\Support\Str;

$base64 = Str::of('Laravel')->toBase64();

// TGFyYXZlbA==
```

<a name="method-fluent-str-to-html-string"></a>
#### `toHtmlString` {.collection-method}

تحوّل الدالة `toHtmlString` السلسلة النصية (string) المُعطاة إلى نسخة (instance) من `Illuminate\Support\HtmlString`، التي لا تُهرَّب محارفها (escape) عند عمل render لها في الـ Blade templates:

```php
use Illuminate\Support\Str;

$htmlString = Str::of('Nuno Maduro')->toHtmlString();
```

<a name="method-fluent-str-to-uri"></a>
#### `toUri` {.collection-method}

تحوّل الدالة `toUri` السلسلة النصية (string) المُعطاة إلى نسخة (instance) من [Illuminate\Support\Uri](/docs/{{version}}/helpers#uri):

```php
use Illuminate\Support\Str;

$uri = Str::of('https://example.com')->toUri();
```

<a name="method-fluent-str-transliterate"></a>
#### `transliterate` {.collection-method}

تحاول الدالة `transliterate` تحويل السلسلة النصية (string) المُعطاة إلى أقرب تمثيل لها بحروف ASCII:

```php
use Illuminate\Support\Str;

$email = Str::of('ⓣⓔⓢⓣ@ⓛⓐⓡⓐⓥⓔⓛ.ⓒⓞⓜ')->transliterate();

// 'test@laravel.com'
```

<a name="method-fluent-str-trim"></a>
#### `trim` {.collection-method}

تزيل الدالة `trim` المسافات من طرفي السلسلة النصية (string) المُعطاة. وبخلاف الدالة `trim` الأصلية في PHP، تزيل الدالة `trim` في Laravel أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::of('  Laravel  ')->trim();

// 'Laravel'

$string = Str::of('/Laravel/')->trim('/');

// 'Laravel'
```

<a name="method-fluent-str-ltrim"></a>
#### `ltrim` {.collection-method}

تزيل الدالة `ltrim` المسافات من الجانب الأيسر للسلسلة النصية (string). وبخلاف الدالة `ltrim` الأصلية في PHP، تزيل الدالة `ltrim` في Laravel أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::of('  Laravel  ')->ltrim();

// 'Laravel  '

$string = Str::of('/Laravel/')->ltrim('/');

// 'Laravel/'
```

<a name="method-fluent-str-rtrim"></a>
#### `rtrim` {.collection-method}

تزيل الدالة `rtrim` المسافات من الجانب الأيمن للسلسلة النصية (string) المُعطاة. وبخلاف الدالة `rtrim` الأصلية في PHP، تزيل الدالة `rtrim` في Laravel أيضًا محارف المسافات في Unicode:

```php
use Illuminate\Support\Str;

$string = Str::of('  Laravel  ')->rtrim();

// '  Laravel'

$string = Str::of('/Laravel/')->rtrim('/');

// '/Laravel'
```

<a name="method-fluent-str-ucfirst"></a>
#### `ucfirst` {.collection-method}

تُرجع الدالة `ucfirst` السلسلة النصية (string) المُعطاة بعد تحويل حرفها الأول إلى حرف كبير:

```php
use Illuminate\Support\Str;

$string = Str::of('foo bar')->ucfirst();

// Foo bar
```

<a name="method-fluent-str-ucsplit"></a>
#### `ucsplit` {.collection-method}

تقسّم الدالة `ucsplit` السلسلة النصية (string) المُعطاة إلى collection عند الأحرف الكبيرة:

```php
use Illuminate\Support\Str;

$string = Str::of('Foo Bar')->ucsplit();

// collect(['Foo ', 'Bar'])
```

<a name="method-fluent-str-ucwords"></a>
#### `ucwords` {.collection-method}

تحوّل الدالة `ucwords` الحرف الأول من كل كلمة في السلسلة النصية (string) المُعطاة إلى حرف كبير:

```php
use Illuminate\Support\Str;

$string = Str::of('laravel framework')->ucwords();

// Laravel Framework
```

<a name="method-fluent-str-unwrap"></a>
#### `unwrap` {.collection-method}

تزيل الدالة `unwrap` السلاسل (string) المحددة من بداية السلسلة النصية المُعطاة ونهايتها:

```php
use Illuminate\Support\Str;

Str::of('-Laravel-')->unwrap('-');

// Laravel

Str::of('{framework: "Laravel"}')->unwrap('{', '}');

// framework: "Laravel"
```

<a name="method-fluent-str-upper"></a>
#### `upper` {.collection-method}

تحوّل الدالة `upper` السلسلة النصية (string) المُعطاة إلى أحرف كبيرة:

```php
use Illuminate\Support\Str;

$adjusted = Str::of('laravel')->upper();

// LARAVEL
```

<a name="method-fluent-str-when"></a>
#### `when` {.collection-method}

تستدعي الدالة `when` الـ closure المُعطى إذا كان الشرط المُعطى `true`. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('Taylor')
    ->when(true, function (Stringable $string) {
        return $string->append(' Otwell');
    });

// 'Taylor Otwell'
```

وإذا لزم الأمر، يمكنك تمرير closure آخر معاملًا (parameter) ثالثًا إلى الدالة `when`. ويُنفَّذ هذا الـ closure إذا كانت قيمة معامل الشرط `false`.

<a name="method-fluent-str-when-contains"></a>
#### `whenContains` {.collection-method}

تستدعي الدالة `whenContains` الـ closure المُعطى إذا كانت السلسلة النصية (string) تحتوي على القيمة المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('tony stark')
    ->whenContains('tony', function (Stringable $string) {
        return $string->title();
    });

// 'Tony Stark'
```

وإذا لزم الأمر، يمكنك تمرير closure آخر معاملًا (parameter) ثالثًا. ويُستدعى هذا الـ closure إذا كانت السلسلة لا تحتوي على القيمة المُعطاة.

يمكنك أيضًا تمرير مصفوفة (array) من القيم للتحقق مما إذا كانت السلسلة تحتوي على أي قيمة منها:

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('tony stark')
    ->whenContains(['tony', 'hulk'], function (Stringable $string) {
        return $string->title();
    });

// Tony Stark
```

<a name="method-fluent-str-when-contains-all"></a>
#### `whenContainsAll` {.collection-method}

تستدعي الدالة `whenContainsAll` الـ closure المُعطى إذا كانت السلسلة النصية (string) تحتوي على جميع السلاسل الفرعية المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('tony stark')
    ->whenContainsAll(['tony', 'stark'], function (Stringable $string) {
        return $string->title();
    });

// 'Tony Stark'
```

وإذا لزم الأمر، يمكنك تمرير closure آخر معاملًا (parameter) ثالثًا. ويُستدعى هذا الـ closure إذا كانت قيمة معامل الشرط `false`.

<a name="method-fluent-str-when-doesnt-end-with"></a>
#### `whenDoesntEndWith` {.collection-method}

تستدعي الدالة `whenDoesntEndWith` الـ closure المُعطى إذا كانت السلسلة النصية (string) لا تنتهي بالسلسلة الفرعية المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('disney world')->whenDoesntEndWith('land', function (Stringable $string) {
    return $string->title();
});

// 'Disney World'
```

<a name="method-fluent-str-when-doesnt-start-with"></a>
#### `whenDoesntStartWith` {.collection-method}

تستدعي الدالة `whenDoesntStartWith` الـ closure المُعطى إذا كانت السلسلة النصية (string) لا تبدأ بالسلسلة الفرعية المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('disney world')->whenDoesntStartWith('sea', function (Stringable $string) {
    return $string->title();
});

// 'Disney World'
```

<a name="method-fluent-str-when-empty"></a>
#### `whenEmpty` {.collection-method}

تستدعي الدالة `whenEmpty` الـ closure المُعطى إذا كانت السلسلة النصية (string) فارغة. وإذا أرجع الـ closure قيمة، فستُرجع الدالة `whenEmpty` هذه القيمة أيضًا. وإذا لم يُرجع الـ closure قيمة، فستُرجَع نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('  ')->trim()->whenEmpty(function (Stringable $string) {
    return $string->prepend('Laravel');
});

// 'Laravel'
```

<a name="method-fluent-str-when-not-empty"></a>
#### `whenNotEmpty` {.collection-method}

تستدعي الدالة `whenNotEmpty` الـ closure المُعطى إذا كانت السلسلة النصية (string) غير فارغة. وإذا أرجع الـ closure قيمة، فستُرجع الدالة `whenNotEmpty` هذه القيمة أيضًا. وإذا لم يُرجع الـ closure قيمة، فستُرجَع نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('Framework')->whenNotEmpty(function (Stringable $string) {
    return $string->prepend('Laravel ');
});

// 'Laravel Framework'
```

<a name="method-fluent-str-when-starts-with"></a>
#### `whenStartsWith` {.collection-method}

تستدعي الدالة `whenStartsWith` الـ closure المُعطى إذا كانت السلسلة النصية (string) تبدأ بالسلسلة الفرعية المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('disney world')->whenStartsWith('disney', function (Stringable $string) {
    return $string->title();
});

// 'Disney World'
```

<a name="method-fluent-str-when-ends-with"></a>
#### `whenEndsWith` {.collection-method}

تستدعي الدالة `whenEndsWith` الـ closure المُعطى إذا كانت السلسلة النصية (string) تنتهي بالسلسلة الفرعية المُعطاة. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('disney world')->whenEndsWith('world', function (Stringable $string) {
    return $string->title();
});

// 'Disney World'
```

<a name="method-fluent-str-when-exactly"></a>
#### `whenExactly` {.collection-method}

تستدعي الدالة `whenExactly` الـ closure المُعطى إذا طابقت السلسلة النصية (string) السلسلة المُعطاة تطابقًا تامًا. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('laravel')->whenExactly('laravel', function (Stringable $string) {
    return $string->title();
});

// 'Laravel'
```

<a name="method-fluent-str-when-not-exactly"></a>
#### `whenNotExactly` {.collection-method}

تستدعي الدالة `whenNotExactly` الـ closure المُعطى إذا لم تطابق السلسلة النصية (string) السلسلة المُعطاة تطابقًا تامًا. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('framework')->whenNotExactly('laravel', function (Stringable $string) {
    return $string->title();
});

// 'Framework'
```

<a name="method-fluent-str-when-is"></a>
#### `whenIs` {.collection-method}

تستدعي الدالة `whenIs` الـ closure المُعطى إذا طابقت السلسلة النصية (string) نمطًا معيّنًا. ويمكن استخدام النجمة محرفًا بديلًا (wildcard). ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('foo/bar')->whenIs('foo/*', function (Stringable $string) {
    return $string->append('/baz');
});

// 'foo/bar/baz'
```

<a name="method-fluent-str-when-is-ascii"></a>
#### `whenIsAscii` {.collection-method}

تستدعي الدالة `whenIsAscii` الـ closure المُعطى إذا كانت السلسلة النصية (string) بترميز ASCII من 7 بتات. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('laravel')->whenIsAscii(function (Stringable $string) {
    return $string->title();
});

// 'Laravel'
```

<a name="method-fluent-str-when-is-ulid"></a>
#### `whenIsUlid` {.collection-method}

تستدعي الدالة `whenIsUlid` الـ closure المُعطى إذا كانت السلسلة النصية (string) معرّف ULID صالحًا. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;

$string = Str::of('01gd6r360bp37zj17nxb55yv40')->whenIsUlid(function (Stringable $string) {
    return $string->substr(0, 8);
});

// '01gd6r36'
```

<a name="method-fluent-str-when-is-uuid"></a>
#### `whenIsUuid` {.collection-method}

تستدعي الدالة `whenIsUuid` الـ closure المُعطى إذا كانت السلسلة النصية (string) معرّف UUID صالحًا. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('a0a2a2d2-0b87-4a18-83f2-2529882be2de')->whenIsUuid(function (Stringable $string) {
    return $string->substr(0, 8);
});

// 'a0a2a2d2'
```

<a name="method-fluent-str-when-test"></a>
#### `whenTest` {.collection-method}

تستدعي الدالة `whenTest` الـ closure المُعطى إذا طابقت السلسلة النصية (string) التعبير النمطي (regular expression) المُعطى. ويتلقى الـ closure نسخة (instance) السلسلة النصية السلسة (fluent):

```php
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;

$string = Str::of('laravel framework')->whenTest('/laravel/', function (Stringable $string) {
    return $string->title();
});

// 'Laravel Framework'
```

<a name="method-fluent-str-word-count"></a>
#### `wordCount` {.collection-method}

تُرجع الدالة `wordCount` عدد الكلمات التي تحتويها السلسلة النصية (string):

```php
use Illuminate\Support\Str;

Str::of('Hello, world!')->wordCount(); // 2
```

<a name="method-fluent-str-words"></a>
#### `words` {.collection-method}

تحدّ الدالة `words` من عدد الكلمات في السلسلة النصية (string). وإذا لزم الأمر، يمكنك تحديد سلسلة إضافية تُلحق بنهاية السلسلة المقتطعة:

```php
use Illuminate\Support\Str;

$string = Str::of('Perfectly balanced, as all things should be.')->words(3, ' >>>');

// Perfectly balanced, as >>>
```

<a name="method-fluent-str-wrap"></a>
#### `wrap` {.collection-method}

تغلّف الدالة `wrap` السلسلة النصية (string) المُعطاة بسلسلة إضافية أو بزوج من السلاسل:

```php
use Illuminate\Support\Str;

Str::of('Laravel')->wrap('"');

// "Laravel"

Str::of('is')->wrap(before: 'This ', after: ' Laravel!');

// This is Laravel!
```
