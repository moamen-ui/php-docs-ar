# الدوال المساعدة

- [مقدمة](#introduction)
- [التوابع المتاحة](#available-methods)
- [أدوات أخرى](#other-utilities)
    - [قياس الأداء (Benchmarking)](#benchmarking)
    - [التواريخ والوقت](#dates)
    - [الدوال المؤجلة](#deferred-functions)
    - [اليانصيب (Lottery)](#lottery)
    - [خط المعالجة (Pipeline)](#pipeline)
    - [الانتظار (Sleep)](#sleep)
    - [Timebox](#timebox)
    - [URI](#uri)

<a name="introduction"></a>
## مقدمة

يتضمن Laravel مجموعة متنوعة من دوال PHP المساعدة (helper) العامة. يستخدم الإطار نفسه كثيرًا من هذه الدوال، ومع ذلك يمكنك استخدامها في تطبيقاتك الخاصة إذا وجدتها مناسبة.

<a name="available-methods"></a>
## التوابع المتاحة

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

<a name="arrays-and-objects-method-list"></a>
### المصفوفات والكائنات

<div class="collection-method-list" markdown="1">

[Arr::accessible](#method-array-accessible)
[Arr::add](#method-array-add)
[Arr::array](#method-array-array)
[Arr::boolean](#method-array-boolean)
[Arr::collapse](#method-array-collapse)
[Arr::crossJoin](#method-array-crossjoin)
[Arr::divide](#method-array-divide)
[Arr::dot](#method-array-dot)
[Arr::every](#method-array-every)
[Arr::except](#method-array-except)
[Arr::exceptValues](#method-array-except-values)
[Arr::exists](#method-array-exists)
[Arr::first](#method-array-first)
[Arr::flatten](#method-array-flatten)
[Arr::float](#method-array-float)
[Arr::forget](#method-array-forget)
[Arr::from](#method-array-from)
[Arr::get](#method-array-get)
[Arr::has](#method-array-has)
[Arr::hasAll](#method-array-hasall)
[Arr::hasAny](#method-array-hasany)
[Arr::integer](#method-array-integer)
[Arr::isAssoc](#method-array-isassoc)
[Arr::isList](#method-array-islist)
[Arr::join](#method-array-join)
[Arr::keyBy](#method-array-keyby)
[Arr::last](#method-array-last)
[Arr::map](#method-array-map)
[Arr::mapSpread](#method-array-map-spread)
[Arr::mapWithKeys](#method-array-map-with-keys)
[Arr::only](#method-array-only)
[Arr::onlyValues](#method-array-only-values)
[Arr::partition](#method-array-partition)
[Arr::pluck](#method-array-pluck)
[Arr::prepend](#method-array-prepend)
[Arr::prependKeysWith](#method-array-prependkeyswith)
[Arr::pull](#method-array-pull)
[Arr::push](#method-array-push)
[Arr::query](#method-array-query)
[Arr::random](#method-array-random)
[Arr::reject](#method-array-reject)
[Arr::select](#method-array-select)
[Arr::set](#method-array-set)
[Arr::shuffle](#method-array-shuffle)
[Arr::sole](#method-array-sole)
[Arr::some](#method-array-some)
[Arr::sort](#method-array-sort)
[Arr::sortDesc](#method-array-sort-desc)
[Arr::sortRecursive](#method-array-sort-recursive)
[Arr::string](#method-array-string)
[Arr::take](#method-array-take)
[Arr::toCssClasses](#method-array-to-css-classes)
[Arr::toCssStyles](#method-array-to-css-styles)
[Arr::undot](#method-array-undot)
[Arr::where](#method-array-where)
[Arr::whereNotNull](#method-array-where-not-null)
[Arr::wrap](#method-array-wrap)
[data_fill](#method-data-fill)
[data_get](#method-data-get)
[data_set](#method-data-set)
[data_forget](#method-data-forget)
[head](#method-head)
[last](#method-last)
</div>

<a name="numbers-method-list"></a>
### الأعداد

<div class="collection-method-list" markdown="1">

[Number::abbreviate](#method-number-abbreviate)
[Number::clamp](#method-number-clamp)
[Number::currency](#method-number-currency)
[Number::defaultCurrency](#method-default-currency)
[Number::defaultLocale](#method-default-locale)
[Number::fileSize](#method-number-file-size)
[Number::forHumans](#method-number-for-humans)
[Number::format](#method-number-format)
[Number::ordinal](#method-number-ordinal)
[Number::pairs](#method-number-pairs)
[Number::parse](#method-number-parse)
[Number::parseInt](#method-number-parse-int)
[Number::parseFloat](#method-number-parse-float)
[Number::percentage](#method-number-percentage)
[Number::spell](#method-number-spell)
[Number::spellOrdinal](#method-number-spell-ordinal)
[Number::trim](#method-number-trim)
[Number::useLocale](#method-number-use-locale)
[Number::withLocale](#method-number-with-locale)
[Number::useCurrency](#method-number-use-currency)
[Number::withCurrency](#method-number-with-currency)

</div>

<a name="paths-method-list"></a>
### المسارات (Paths)

<div class="collection-method-list" markdown="1">

[app_path](#method-app-path)
[base_path](#method-base-path)
[config_path](#method-config-path)
[database_path](#method-database-path)
[lang_path](#method-lang-path)
[public_path](#method-public-path)
[resource_path](#method-resource-path)
[storage_path](#method-storage-path)

</div>

<a name="urls-method-list"></a>
### الروابط

<div class="collection-method-list" markdown="1">

[action](#method-action)
[asset](#method-asset)
[route](#method-route)
[secure_asset](#method-secure-asset)
[secure_url](#method-secure-url)
[to_action](#method-to-action)
[to_route](#method-to-route)
[uri](#method-uri)
[url](#method-url)

</div>

<a name="miscellaneous-method-list"></a>
### متنوعة

<div class="collection-method-list" markdown="1">

[abort](#method-abort)
[abort_if](#method-abort-if)
[abort_unless](#method-abort-unless)
[app](#method-app)
[auth](#method-auth)
[back](#method-back)
[bcrypt](#method-bcrypt)
[blank](#method-blank)
[broadcast](#method-broadcast)
[broadcast_if](#method-broadcast-if)
[broadcast_unless](#method-broadcast-unless)
[cache](#method-cache)
[class_uses_recursive](#method-class-uses-recursive)
[collect](#method-collect)
[config](#method-config)
[context](#method-context)
[cookie](#method-cookie)
[csrf_field](#method-csrf-field)
[csrf_token](#method-csrf-token)
[decrypt](#method-decrypt)
[dd](#method-dd)
[dispatch](#method-dispatch)
[dispatch_sync](#method-dispatch-sync)
[dump](#method-dump)
[encrypt](#method-encrypt)
[env](#method-env)
[event](#method-event)
[fake](#method-fake)
[filled](#method-filled)
[info](#method-info)
[literal](#method-literal)
[logger](#method-logger)
[method_field](#method-method-field)
[now](#method-now)
[old](#method-old)
[once](#method-once)
[optional](#method-optional)
[policy](#method-policy)
[redirect](#method-redirect)
[report](#method-report)
[report_if](#method-report-if)
[report_unless](#method-report-unless)
[request](#method-request)
[rescue](#method-rescue)
[resolve](#method-resolve)
[response](#method-response)
[retry](#method-retry)
[session](#method-session)
[tap](#method-tap)
[throw_if](#method-throw-if)
[throw_unless](#method-throw-unless)
[today](#method-today)
[trait_uses_recursive](#method-trait-uses-recursive)
[transform](#method-transform)
[validator](#method-validator)
[value](#method-value)
[view](#method-view)
[with](#method-with)
[when](#method-when)

</div>

<a name="arrays"></a>
## المصفوفات والكائنات

<a name="method-array-accessible"></a>
#### `Arr::accessible()` {.collection-method .first-collection-method}

يحدد التابع `Arr::accessible` ما إذا كانت القيمة المعطاة قابلة للوصول بوصفها مصفوفة:

```php
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;

$isAccessible = Arr::accessible(['a' => 1, 'b' => 2]);

// true

$isAccessible = Arr::accessible(new Collection);

// true

$isAccessible = Arr::accessible('abc');

// false

$isAccessible = Arr::accessible(new stdClass);

// false
```

<a name="method-array-add"></a>
#### `Arr::add()` {.collection-method}

يضيف التابع `Arr::add` زوج مفتاح / قيمة إلى المصفوفة إذا لم يكن المفتاح المعطى موجودًا فيها أو كانت قيمته `null`:

```php
use Illuminate\Support\Arr;

$array = Arr::add(['name' => 'Desk'], 'price', 100);

// ['name' => 'Desk', 'price' => 100]

$array = Arr::add(['name' => 'Desk', 'price' => null], 'price', 100);

// ['name' => 'Desk', 'price' => 100]
```

<a name="method-array-array"></a>
#### `Arr::array()` {.collection-method}

يجلب التابع `Arr::array` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما يفعل [Arr::get()](#method-array-get)، لكنه يرمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `array`:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'languages' => ['PHP', 'Ruby']];

$value = Arr::array($array, 'languages');

// ['PHP', 'Ruby']

$value = Arr::array($array, 'name');

// throws InvalidArgumentException
```

<a name="method-array-boolean"></a>
#### `Arr::boolean()` {.collection-method}

يجلب التابع `Arr::boolean` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط تمامًا كما يفعل [Arr::get()](#method-array-get)، لكنه يرمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `boolean`:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'available' => true];

$value = Arr::boolean($array, 'available');

// true

$value = Arr::boolean($array, 'name');

// throws InvalidArgumentException
```


<a name="method-array-collapse"></a>
#### `Arr::collapse()` {.collection-method}

يدمج التابع `Arr::collapse` مصفوفة من المصفوفات أو المجموعات (collections) في مصفوفة واحدة:

```php
use Illuminate\Support\Arr;

$array = Arr::collapse([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);

// [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

<a name="method-array-crossjoin"></a>
#### `Arr::crossJoin()` {.collection-method}

ينفّذ التابع `Arr::crossJoin` ضمًّا متقاطعًا للمصفوفات المعطاة، فيُرجع جداءً ديكارتيًا يضم جميع التبديلات الممكنة:

```php
use Illuminate\Support\Arr;

$matrix = Arr::crossJoin([1, 2], ['a', 'b']);

/*
    [
        [1, 'a'],
        [1, 'b'],
        [2, 'a'],
        [2, 'b'],
    ]
*/

$matrix = Arr::crossJoin([1, 2], ['a', 'b'], ['I', 'II']);

/*
    [
        [1, 'a', 'I'],
        [1, 'a', 'II'],
        [1, 'b', 'I'],
        [1, 'b', 'II'],
        [2, 'a', 'I'],
        [2, 'a', 'II'],
        [2, 'b', 'I'],
        [2, 'b', 'II'],
    ]
*/
```

<a name="method-array-divide"></a>
#### `Arr::divide()` {.collection-method}

يُرجع التابع `Arr::divide` مصفوفتين: إحداهما تحتوي على مفاتيح المصفوفة المعطاة والأخرى على قيمها:

```php
use Illuminate\Support\Arr;

[$keys, $values] = Arr::divide(['name' => 'Desk']);

// $keys: ['name']

// $values: ['Desk']
```

<a name="method-array-dot"></a>
#### `Arr::dot()` {.collection-method}

يسطّح التابع `Arr::dot` مصفوفة متعددة الأبعاد إلى مصفوفة من مستوى واحد تستخدم صيغة النقاط للدلالة على العمق:

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

$flattened = Arr::dot($array);

// ['products.desk.price' => 100]
```

<a name="method-array-every"></a>
#### `Arr::every()` {.collection-method}

يتحقق التابع `Arr::every` من أن جميع قيم المصفوفة تجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [1, 2, 3];

Arr::every($array, fn ($i) => $i > 0);

// true

Arr::every($array, fn ($i) => $i > 2);

// false
```

<a name="method-array-except"></a>
#### `Arr::except()` {.collection-method}

يزيل التابع `Arr::except` أزواج المفتاح / القيمة المعطاة من المصفوفة:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100];

$filtered = Arr::except($array, ['price']);

// ['name' => 'Desk']
```

<a name="method-array-except-values"></a>
#### `Arr::exceptValues()` {.collection-method}

يزيل التابع `Arr::exceptValues` القيم المحددة من المصفوفة:

```php
use Illuminate\Support\Arr;

$array = ['foo', 'bar', 'baz', 'qux'];

$filtered = Arr::exceptValues($array, ['foo', 'baz']);

// ['bar', 'qux']
```

يمكنك أيضًا تمرير `true` إلى الوسيط `strict` لاستخدام مقارنة صارمة للأنواع عند التصفية:

```php
use Illuminate\Support\Arr;

$array = [1, '1', 2, '2'];

$filtered = Arr::exceptValues($array, [1, 2], strict: true);

// ['1', '2']
```

<a name="method-array-exists"></a>
#### `Arr::exists()` {.collection-method}

يتحقق التابع `Arr::exists` من وجود المفتاح المعطى في المصفوفة المقدّمة:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'John Doe', 'age' => 17];

$exists = Arr::exists($array, 'name');

// true

$exists = Arr::exists($array, 'salary');

// false
```

<a name="method-array-first"></a>
#### `Arr::first()` {.collection-method}

يُرجع التابع `Arr::first` أول عنصر في المصفوفة يجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [100, 200, 300];

$first = Arr::first($array, function (int $value, int $key) {
    return $value >= 150;
});

// 200
```

يمكنك أيضًا تمرير قيمة افتراضية وسيطًا ثالثًا إلى التابع. تُرجَع هذه القيمة إذا لم تجتز أي قيمة اختبار الصحة:

```php
use Illuminate\Support\Arr;

$first = Arr::first($array, $callback, $default);
```

<a name="method-array-flatten"></a>
#### `Arr::flatten()` {.collection-method}

يسطّح التابع `Arr::flatten` مصفوفة متعددة الأبعاد إلى مصفوفة من مستوى واحد:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'languages' => ['PHP', 'Ruby']];

$flattened = Arr::flatten($array);

// ['Joe', 'PHP', 'Ruby']
```

<a name="method-array-float"></a>
#### `Arr::float()` {.collection-method}

يجلب التابع `Arr::float` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط تمامًا كما يفعل [Arr::get()](#method-array-get)، لكنه يرمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `float`:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'balance' => 123.45];

$value = Arr::float($array, 'balance');

// 123.45

$value = Arr::float($array, 'name');

// throws InvalidArgumentException
```

<a name="method-array-forget"></a>
#### `Arr::forget()` {.collection-method}

يزيل التابع `Arr::forget` زوج مفتاح / قيمة معيّنًا من مصفوفة متداخلة بعمق باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

Arr::forget($array, 'products.desk');

// ['products' => []]
```

<a name="method-array-from"></a>
#### `Arr::from()` {.collection-method}

يحوّل التابع `Arr::from` أنواعًا متعددة من المدخلات إلى مصفوفة PHP عادية. يدعم مجموعة من أنواع المدخلات، منها المصفوفات والكائنات وعدة واجهات (interfaces) شائعة في Laravel مثل `Arrayable` و`Enumerable` و`Jsonable` و`JsonSerializable`. ويتعامل كذلك مع نسخ `Traversable` و`WeakMap`:

```php
use Illuminate\Support\Arr;

Arr::from((object) ['foo' => 'bar']); // ['foo' => 'bar']

class TestJsonableObject implements Jsonable
{
    public function toJson($options = 0)
    {
        return json_encode(['foo' => 'bar']);
    }
}

Arr::from(new TestJsonableObject); // ['foo' => 'bar']
```

<a name="method-array-get"></a>
#### `Arr::get()` {.collection-method}

يجلب التابع `Arr::get` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

$price = Arr::get($array, 'products.desk.price');

// 100
```

يقبل التابع `Arr::get` أيضًا قيمة افتراضية تُرجَع إذا لم يكن المفتاح المحدد موجودًا في المصفوفة:

```php
use Illuminate\Support\Arr;

$discount = Arr::get($array, 'products.desk.discount', 0);

// 0
```

<a name="method-array-has"></a>
#### `Arr::has()` {.collection-method}

يتحقق التابع `Arr::has` من وجود عنصر معيّن أو عدة عناصر في المصفوفة باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['product' => ['name' => 'Desk', 'price' => 100]];

$contains = Arr::has($array, 'product.name');

// true

$contains = Arr::has($array, ['product.price', 'product.discount']);

// false
```

<a name="method-array-hasall"></a>
#### `Arr::hasAll()` {.collection-method}

يحدد التابع `Arr::hasAll` ما إذا كانت جميع المفاتيح المحددة موجودة في المصفوفة المعطاة باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Taylor', 'language' => 'PHP'];

Arr::hasAll($array, ['name']); // true
Arr::hasAll($array, ['name', 'language']); // true
Arr::hasAll($array, ['name', 'IDE']); // false
```

<a name="method-array-hasany"></a>
#### `Arr::hasAny()` {.collection-method}

يتحقق التابع `Arr::hasAny` من وجود أي عنصر من مجموعة معطاة في المصفوفة باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['product' => ['name' => 'Desk', 'price' => 100]];

$contains = Arr::hasAny($array, 'product.name');

// true

$contains = Arr::hasAny($array, ['product.name', 'product.discount']);

// true

$contains = Arr::hasAny($array, ['category', 'product.discount']);

// false
```

<a name="method-array-integer"></a>
#### `Arr::integer()` {.collection-method}

يجلب التابع `Arr::integer` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط تمامًا كما يفعل [Arr::get()](#method-array-get)، لكنه يرمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `int`:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'age' => 42];

$value = Arr::integer($array, 'age');

// 42

$value = Arr::integer($array, 'name');

// throws InvalidArgumentException
```

<a name="method-array-isassoc"></a>
#### `Arr::isAssoc()` {.collection-method}

يُرجع التابع `Arr::isAssoc` القيمة `true` إذا كانت المصفوفة المعطاة مصفوفة ترابطية (associative). تُعدّ المصفوفة ترابطية إذا لم تكن مفاتيحها أعدادًا متسلسلة تبدأ من الصفر:

```php
use Illuminate\Support\Arr;

$isAssoc = Arr::isAssoc(['product' => ['name' => 'Desk', 'price' => 100]]);

// true

$isAssoc = Arr::isAssoc([1, 2, 3]);

// false
```

<a name="method-array-islist"></a>
#### `Arr::isList()` {.collection-method}

يُرجع التابع `Arr::isList` القيمة `true` إذا كانت مفاتيح المصفوفة المعطاة أعدادًا صحيحة متسلسلة تبدأ من الصفر:

```php
use Illuminate\Support\Arr;

$isList = Arr::isList(['foo', 'bar', 'baz']);

// true

$isList = Arr::isList(['product' => ['name' => 'Desk', 'price' => 100]]);

// false
```

<a name="method-array-join"></a>
#### `Arr::join()` {.collection-method}

يضم التابع `Arr::join` عناصر المصفوفة بسلسلة نصية. وباستخدام الوسيط الثالث للتابع يمكنك أيضًا تحديد السلسلة الفاصلة التي تسبق العنصر الأخير في المصفوفة:

```php
use Illuminate\Support\Arr;

$array = ['Tailwind', 'Alpine', 'Laravel', 'Livewire'];

$joined = Arr::join($array, ', ');

// Tailwind, Alpine, Laravel, Livewire

$joined = Arr::join($array, ', ', ', and ');

// Tailwind, Alpine, Laravel, and Livewire
```

<a name="method-array-keyby"></a>
#### `Arr::keyBy()` {.collection-method}

يفهرس التابع `Arr::keyBy` المصفوفة بالمفتاح المعطى. وإذا كان لعدة عناصر المفتاح نفسه، فلن يظهر في المصفوفة الجديدة سوى العنصر الأخير:

```php
use Illuminate\Support\Arr;

$array = [
    ['product_id' => 'prod-100', 'name' => 'Desk'],
    ['product_id' => 'prod-200', 'name' => 'Chair'],
];

$keyed = Arr::keyBy($array, 'product_id');

/*
    [
        'prod-100' => ['product_id' => 'prod-100', 'name' => 'Desk'],
        'prod-200' => ['product_id' => 'prod-200', 'name' => 'Chair'],
    ]
*/
```

<a name="method-array-last"></a>
#### `Arr::last()` {.collection-method}

يُرجع التابع `Arr::last` آخر عنصر في المصفوفة يجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [100, 200, 300, 110];

$last = Arr::last($array, function (int $value, int $key) {
    return $value >= 150;
});

// 300
```

يمكنك تمرير قيمة افتراضية وسيطًا ثالثًا إلى التابع. تُرجَع هذه القيمة إذا لم تجتز أي قيمة اختبار الصحة:

```php
use Illuminate\Support\Arr;

$last = Arr::last($array, $callback, $default);
```

<a name="method-array-map"></a>
#### `Arr::map()` {.collection-method}

يمرّ التابع `Arr::map` على عناصر المصفوفة ويمرّر كل قيمة ومفتاحها إلى دالة رد النداء (callback) المعطاة. وتُستبدل قيمة العنصر بالقيمة التي تُرجعها الدالة:

```php
use Illuminate\Support\Arr;

$array = ['first' => 'james', 'last' => 'kirk'];

$mapped = Arr::map($array, function (string $value, string $key) {
    return ucfirst($value);
});

// ['first' => 'James', 'last' => 'Kirk']
```

<a name="method-array-map-spread"></a>
#### `Arr::mapSpread()` {.collection-method}

يمرّ التابع `Arr::mapSpread` على المصفوفة ويمرّر قيم كل عنصر متداخل إلى الدالة المغلقة (closure) المعطاة. ويمكن للدالة المغلقة تعديل العنصر وإرجاعه، فتتكوّن بذلك مصفوفة جديدة من العناصر المعدّلة:

```php
use Illuminate\Support\Arr;

$array = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [8, 9],
];

$mapped = Arr::mapSpread($array, function (int $even, int $odd) {
    return $even + $odd;
});

/*
    [1, 5, 9, 13, 17]
*/
```

<a name="method-array-map-with-keys"></a>
#### `Arr::mapWithKeys()` {.collection-method}

يمرّ التابع `Arr::mapWithKeys` على المصفوفة ويمرّر كل قيمة إلى دالة رد النداء المعطاة. ويجب أن تُرجع الدالة مصفوفة ترابطية تحتوي على زوج مفتاح / قيمة واحد:

```php
use Illuminate\Support\Arr;

$array = [
    [
        'name' => 'John',
        'department' => 'Sales',
        'email' => 'john@example.com',
    ],
    [
        'name' => 'Jane',
        'department' => 'Marketing',
        'email' => 'jane@example.com',
    ]
];

$mapped = Arr::mapWithKeys($array, function (array $item, int $key) {
    return [$item['email'] => $item['name']];
});

/*
    [
        'john@example.com' => 'John',
        'jane@example.com' => 'Jane',
    ]
*/
```

<a name="method-array-only"></a>
#### `Arr::only()` {.collection-method}

يُرجع التابع `Arr::only` أزواج المفتاح / القيمة المحددة فقط من المصفوفة المعطاة:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100, 'orders' => 10];

$slice = Arr::only($array, ['name', 'price']);

// ['name' => 'Desk', 'price' => 100]
```

<a name="method-array-only-values"></a>
#### `Arr::onlyValues()` {.collection-method}

يُرجع التابع `Arr::onlyValues` القيم المحددة فقط من المصفوفة:

```php
use Illuminate\Support\Arr;

$array = ['foo', 'bar', 'baz', 'qux'];

$filtered = Arr::onlyValues($array, ['foo', 'baz']);

// ['foo', 'baz']
```

يمكنك أيضًا تمرير `true` إلى الوسيط `strict` لاستخدام مقارنة صارمة للأنواع عند التصفية:

```php
use Illuminate\Support\Arr;

$array = [1, '1', 2, '2'];

$filtered = Arr::onlyValues($array, [1, 2], strict: true);

// [1, 2]
```

<a name="method-array-partition"></a>
#### `Arr::partition()` {.collection-method}

يمكن الجمع بين التابع `Arr::partition` وتفكيك المصفوفات (array destructuring) في PHP لفصل العناصر التي تجتاز اختبار صحة معيّنًا عن التي لا تجتازه:

```php
<?php

use Illuminate\Support\Arr;

$numbers = [1, 2, 3, 4, 5, 6];

[$underThree, $equalOrAboveThree] = Arr::partition($numbers, function (int $i) {
    return $i < 3;
});

dump($underThree);

// [1, 2]

dump($equalOrAboveThree);

// [3, 4, 5, 6]
```

<a name="method-array-pluck"></a>
#### `Arr::pluck()` {.collection-method}

يجلب التابع `Arr::pluck` جميع القيم المرتبطة بمفتاح معيّن من المصفوفة:

```php
use Illuminate\Support\Arr;

$array = [
    ['developer' => ['id' => 1, 'name' => 'Taylor']],
    ['developer' => ['id' => 2, 'name' => 'Abigail']],
];

$names = Arr::pluck($array, 'developer.name');

// ['Taylor', 'Abigail']
```

ويمكنك أيضًا تحديد المفتاح الذي تريد فهرسة القائمة الناتجة به:

```php
use Illuminate\Support\Arr;

$names = Arr::pluck($array, 'developer.name', 'developer.id');

// [1 => 'Taylor', 2 => 'Abigail']
```

<a name="method-array-prepend"></a>
#### `Arr::prepend()` {.collection-method}

يضع التابع `Arr::prepend` عنصرًا في بداية المصفوفة:

```php
use Illuminate\Support\Arr;

$array = ['one', 'two', 'three', 'four'];

$array = Arr::prepend($array, 'zero');

// ['zero', 'one', 'two', 'three', 'four']
```

وإذا لزم الأمر، يمكنك تحديد المفتاح الذي يُستخدم للقيمة:

```php
use Illuminate\Support\Arr;

$array = ['price' => 100];

$array = Arr::prepend($array, 'Desk', 'name');

// ['name' => 'Desk', 'price' => 100]
```

<a name="method-array-prependkeyswith"></a>
#### `Arr::prependKeysWith()` {.collection-method}

يضيف التابع `Arr::prependKeysWith` البادئة المعطاة إلى بداية أسماء جميع مفاتيح المصفوفة الترابطية:

```php
use Illuminate\Support\Arr;

$array = [
    'name' => 'Desk',
    'price' => 100,
];

$keyed = Arr::prependKeysWith($array, 'product.');

/*
    [
        'product.name' => 'Desk',
        'product.price' => 100,
    ]
*/
```

<a name="method-array-pull"></a>
#### `Arr::pull()` {.collection-method}

يُرجع التابع `Arr::pull` زوج مفتاح / قيمة من المصفوفة ويزيله منها:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100];

$name = Arr::pull($array, 'name');

// $name: Desk

// $array: ['price' => 100]
```

يمكنك تمرير قيمة افتراضية وسيطًا ثالثًا إلى التابع. تُرجَع هذه القيمة إذا لم يكن المفتاح موجودًا:

```php
use Illuminate\Support\Arr;

$value = Arr::pull($array, $key, $default);
```

<a name="method-array-push"></a>
#### `Arr::push()` {.collection-method}

يدفع التابع `Arr::push` عنصرًا إلى مصفوفة باستخدام صيغة النقاط. وإذا لم تكن هناك مصفوفة عند المفتاح المعطى، فستُنشأ:

```php
use Illuminate\Support\Arr;

$array = [];

Arr::push($array, 'office.furniture', 'Desk');

// $array: ['office' => ['furniture' => ['Desk']]]
```

<a name="method-array-query"></a>
#### `Arr::query()` {.collection-method}

يحوّل التابع `Arr::query` المصفوفة إلى سلسلة استعلام (query string):

```php
use Illuminate\Support\Arr;

$array = [
    'name' => 'Taylor',
    'order' => [
        'column' => 'created_at',
        'direction' => 'desc'
    ]
];

Arr::query($array);

// name=Taylor&order%5Bcolumn%5D=created_at&order%5Bdirection%5D=desc
```

<a name="method-array-random"></a>
#### `Arr::random()` {.collection-method}

يُرجع التابع `Arr::random` قيمة عشوائية من المصفوفة:

```php
use Illuminate\Support\Arr;

$array = [1, 2, 3, 4, 5];

$random = Arr::random($array);

// 4 - (retrieved randomly)
```

ويمكنك أيضًا تحديد عدد العناصر المراد إرجاعها وسيطًا ثانيًا اختياريًا. لاحظ أن تمرير هذا الوسيط يُرجع مصفوفة حتى لو كنت تريد عنصرًا واحدًا فقط:

```php
use Illuminate\Support\Arr;

$items = Arr::random($array, 2);

// [2, 5] - (retrieved randomly)
```

<a name="method-array-reject"></a>
#### `Arr::reject()` {.collection-method}

يزيل التابع `Arr::reject` عناصر من المصفوفة باستخدام الدالة المغلقة المعطاة:

```php
use Illuminate\Support\Arr;

$array = [100, '200', 300, '400', 500];

$filtered = Arr::reject($array, function (string|int $value, int $key) {
    return is_string($value);
});

// [0 => 100, 2 => 300, 4 => 500]
```

<a name="method-array-select"></a>
#### `Arr::select()` {.collection-method}

يختار التابع `Arr::select` مصفوفة من القيم من داخل مصفوفة:

```php
use Illuminate\Support\Arr;

$array = [
    ['id' => 1, 'name' => 'Desk', 'price' => 200],
    ['id' => 2, 'name' => 'Table', 'price' => 150],
    ['id' => 3, 'name' => 'Chair', 'price' => 300],
];

Arr::select($array, ['name', 'price']);

// [['name' => 'Desk', 'price' => 200], ['name' => 'Table', 'price' => 150], ['name' => 'Chair', 'price' => 300]]
```

<a name="method-array-set"></a>
#### `Arr::set()` {.collection-method}

يضبط التابع `Arr::set` قيمة داخل مصفوفة متداخلة بعمق باستخدام صيغة النقاط:

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

Arr::set($array, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 200]]]
```

<a name="method-array-shuffle"></a>
#### `Arr::shuffle()` {.collection-method}

يخلط التابع `Arr::shuffle` عناصر المصفوفة عشوائيًا:

```php
use Illuminate\Support\Arr;

$array = Arr::shuffle([1, 2, 3, 4, 5]);

// [3, 2, 5, 1, 4] - (generated randomly)
```

<a name="method-array-sole"></a>
#### `Arr::sole()` {.collection-method}

يجلب التابع `Arr::sole` قيمة وحيدة من المصفوفة باستخدام الدالة المغلقة المعطاة. وإذا طابقت أكثر من قيمة في المصفوفة اختبار الصحة المعطى، فسيُرمى الاستثناء `Illuminate\Support\MultipleItemsFoundException`. وإذا لم تطابقه أي قيمة، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$value = Arr::sole($array, fn (string $value) => $value === 'Desk');

// 'Desk'
```

<a name="method-array-some"></a>
#### `Arr::some()` {.collection-method}

يتحقق التابع `Arr::some` من أن قيمة واحدة على الأقل في المصفوفة تجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [1, 2, 3];

Arr::some($array, fn ($i) => $i > 2);

// true
```

<a name="method-array-sort"></a>
#### `Arr::sort()` {.collection-method}

يرتّب التابع `Arr::sort` المصفوفة حسب قيمها:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$sorted = Arr::sort($array);

// ['Chair', 'Desk', 'Table']
```

ويمكنك أيضًا ترتيب المصفوفة حسب نتائج دالة مغلقة معطاة:

```php
use Illuminate\Support\Arr;

$array = [
    ['name' => 'Desk'],
    ['name' => 'Table'],
    ['name' => 'Chair'],
];

$sorted = array_values(Arr::sort($array, function (array $value) {
    return $value['name'];
}));

/*
    [
        ['name' => 'Chair'],
        ['name' => 'Desk'],
        ['name' => 'Table'],
    ]
*/
```

<a name="method-array-sort-desc"></a>
#### `Arr::sortDesc()` {.collection-method}

يرتّب التابع `Arr::sortDesc` المصفوفة تنازليًا حسب قيمها:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$sorted = Arr::sortDesc($array);

// ['Table', 'Desk', 'Chair']
```

ويمكنك أيضًا ترتيب المصفوفة حسب نتائج دالة مغلقة معطاة:

```php
use Illuminate\Support\Arr;

$array = [
    ['name' => 'Desk'],
    ['name' => 'Table'],
    ['name' => 'Chair'],
];

$sorted = array_values(Arr::sortDesc($array, function (array $value) {
    return $value['name'];
}));

/*
    [
        ['name' => 'Table'],
        ['name' => 'Desk'],
        ['name' => 'Chair'],
    ]
*/
```

<a name="method-array-sort-recursive"></a>
#### `Arr::sortRecursive()` {.collection-method}

يرتّب التابع `Arr::sortRecursive` المصفوفة بصورة تعاودية باستخدام الدالة `sort` للمصفوفات الفرعية المفهرسة بأعداد، والدالة `ksort` للمصفوفات الفرعية الترابطية:

```php
use Illuminate\Support\Arr;

$array = [
    ['Roman', 'Taylor', 'Li'],
    ['PHP', 'Ruby', 'JavaScript'],
    ['one' => 1, 'two' => 2, 'three' => 3],
];

$sorted = Arr::sortRecursive($array);

/*
    [
        ['JavaScript', 'PHP', 'Ruby'],
        ['one' => 1, 'three' => 3, 'two' => 2],
        ['Li', 'Roman', 'Taylor'],
    ]
*/
```

وإذا أردت أن تُرتَّب النتائج تنازليًا، فيمكنك استخدام التابع `Arr::sortRecursiveDesc`.

```php
$sorted = Arr::sortRecursiveDesc($array);
```

<a name="method-array-string"></a>
#### `Arr::string()` {.collection-method}

يجلب التابع `Arr::string` قيمة من مصفوفة متداخلة بعمق باستخدام صيغة النقاط تمامًا كما يفعل [Arr::get()](#method-array-get)، لكنه يرمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `string`:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'languages' => ['PHP', 'Ruby']];

$value = Arr::string($array, 'name');

// Joe

$value = Arr::string($array, 'languages');

// throws InvalidArgumentException
```

<a name="method-array-take"></a>
#### `Arr::take()` {.collection-method}

يُرجع التابع `Arr::take` مصفوفة جديدة تحتوي على العدد المحدد من العناصر:

```php
use Illuminate\Support\Arr;

$array = [0, 1, 2, 3, 4, 5];

$chunk = Arr::take($array, 3);

// [0, 1, 2]
```

ويمكنك أيضًا تمرير عدد صحيح سالب لأخذ العدد المحدد من العناصر من نهاية المصفوفة:

```php
$array = [0, 1, 2, 3, 4, 5];

$chunk = Arr::take($array, -2);

// [4, 5]
```

<a name="method-array-to-css-classes"></a>
#### `Arr::toCssClasses()` {.collection-method}

يبني التابع `Arr::toCssClasses` سلسلة أصناف CSS بصورة مشروطة. يقبل التابع مصفوفة من الأصناف، يحتوي مفتاح العنصر فيها على الصنف أو الأصناف التي تريد إضافتها، وتكون قيمته تعبيرًا منطقيًا. وإذا كان مفتاح العنصر عددًا، فسيُضمَّن دائمًا في قائمة الأصناف المصيَّرة:

```php
use Illuminate\Support\Arr;

$isActive = false;
$hasError = true;

$array = ['p-4', 'font-bold' => $isActive, 'bg-red' => $hasError];

$classes = Arr::toCssClasses($array);

/*
    'p-4 bg-red'
*/
```

<a name="method-array-to-css-styles"></a>
#### `Arr::toCssStyles()` {.collection-method}

يبني التابع `Arr::toCssStyles` سلسلة أنماط CSS بصورة مشروطة. يقبل التابع مصفوفة من تصريحات CSS، يحتوي مفتاح العنصر فيها على تصريح CSS الذي تريد إضافته، وتكون قيمته تعبيرًا منطقيًا. وإذا كان مفتاح العنصر عددًا، فسيُضمَّن دائمًا في سلسلة أنماط CSS الناتجة:

```php
use Illuminate\Support\Arr;

$hasColor = true;

$array = ['background-color: blue', 'color: blue' => $hasColor];

$classes = Arr::toCssStyles($array);

/*
    'background-color: blue; color: blue;'
*/
```

تعتمد على هذا التابع ميزة Laravel التي تتيح [دمج الأصناف مع حقيبة سمات مكوّن Blade](/docs/{{version}}/blade#conditionally-merge-classes)، وكذلك [توجيه Blade](/docs/{{version}}/blade#conditional-classes) المسمى `@class`.

<a name="method-array-undot"></a>
#### `Arr::undot()` {.collection-method}

يوسّع التابع `Arr::undot` مصفوفة أحادية البعد تستخدم صيغة النقاط إلى مصفوفة متعددة الأبعاد:

```php
use Illuminate\Support\Arr;

$array = [
    'user.name' => 'Kevin Malone',
    'user.occupation' => 'Accountant',
];

$array = Arr::undot($array);

// ['user' => ['name' => 'Kevin Malone', 'occupation' => 'Accountant']]
```

<a name="method-array-where"></a>
#### `Arr::where()` {.collection-method}

يصفّي التابع `Arr::where` المصفوفة باستخدام الدالة المغلقة المعطاة:

```php
use Illuminate\Support\Arr;

$array = [100, '200', 300, '400', 500];

$filtered = Arr::where($array, function (string|int $value, int $key) {
    return is_string($value);
});

// [1 => '200', 3 => '400']
```

<a name="method-array-where-not-null"></a>
#### `Arr::whereNotNull()` {.collection-method}

يزيل التابع `Arr::whereNotNull` جميع قيم `null` من المصفوفة المعطاة:

```php
use Illuminate\Support\Arr;

$array = [0, null];

$filtered = Arr::whereNotNull($array);

// [0 => 0]
```

<a name="method-array-wrap"></a>
#### `Arr::wrap()` {.collection-method}

يلفّ التابع `Arr::wrap` القيمة المعطاة داخل مصفوفة. وإذا كانت القيمة المعطاة مصفوفة أصلًا فستُرجَع دون تعديل:

```php
use Illuminate\Support\Arr;

$string = 'Laravel';

$array = Arr::wrap($string);

// ['Laravel']
```

وإذا كانت القيمة المعطاة `null`، فستُرجَع مصفوفة فارغة:

```php
use Illuminate\Support\Arr;

$array = Arr::wrap(null);

// []
```

<a name="method-data-fill"></a>
#### `data_fill()` {.collection-method}

تضبط الدالة `data_fill` قيمة مفقودة داخل مصفوفة أو كائن متداخل باستخدام صيغة النقاط:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_fill($data, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 100]]]

data_fill($data, 'products.desk.discount', 10);

// ['products' => ['desk' => ['price' => 100, 'discount' => 10]]]
```

تقبل هذه الدالة أيضًا علامات النجمة بوصفها محارف بديلة (wildcards) وتملأ الهدف وفقًا لذلك:

```php
$data = [
    'products' => [
        ['name' => 'Desk 1', 'price' => 100],
        ['name' => 'Desk 2'],
    ],
];

data_fill($data, 'products.*.price', 200);

/*
    [
        'products' => [
            ['name' => 'Desk 1', 'price' => 100],
            ['name' => 'Desk 2', 'price' => 200],
        ],
    ]
*/
```

<a name="method-data-get"></a>
#### `data_get()` {.collection-method}

تجلب الدالة `data_get` قيمة من مصفوفة أو كائن متداخل باستخدام صيغة النقاط:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

$price = data_get($data, 'products.desk.price');

// 100
```

تقبل الدالة `data_get` أيضًا قيمة افتراضية تُرجَع إذا لم يُعثر على المفتاح المحدد:

```php
$discount = data_get($data, 'products.desk.discount', 0);

// 0
```

وتقبل الدالة كذلك محارف بديلة على شكل علامات نجمة، يمكنها استهداف أي مفتاح في المصفوفة أو الكائن:

```php
$data = [
    'product-one' => ['name' => 'Desk 1', 'price' => 100],
    'product-two' => ['name' => 'Desk 2', 'price' => 150],
];

data_get($data, '*.name');

// ['Desk 1', 'Desk 2'];
```

ويمكن استخدام العنصرين النائبين `{first}` و`{last}` لجلب العنصر الأول أو الأخير في المصفوفة:

```php
$flight = [
    'segments' => [
        ['from' => 'LHR', 'departure' => '9:00', 'to' => 'IST', 'arrival' => '15:00'],
        ['from' => 'IST', 'departure' => '16:00', 'to' => 'PKX', 'arrival' => '20:00'],
    ],
];

data_get($flight, 'segments.{first}.arrival');

// 15:00
```

<a name="method-data-set"></a>
#### `data_set()` {.collection-method}

تضبط الدالة `data_set` قيمة داخل مصفوفة أو كائن متداخل باستخدام صيغة النقاط:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_set($data, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 200]]]
```

تقبل هذه الدالة أيضًا محارف بديلة على شكل علامات نجمة وتضبط القيم على الهدف وفقًا لذلك:

```php
$data = [
    'products' => [
        ['name' => 'Desk 1', 'price' => 100],
        ['name' => 'Desk 2', 'price' => 150],
    ],
];

data_set($data, 'products.*.price', 200);

/*
    [
        'products' => [
            ['name' => 'Desk 1', 'price' => 200],
            ['name' => 'Desk 2', 'price' => 200],
        ],
    ]
*/
```

افتراضيًا تُستبدل أي قيم موجودة. وإذا أردت ضبط القيمة فقط عندما لا تكون موجودة، فيمكنك تمرير `false` وسيطًا رابعًا إلى الدالة:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_set($data, 'products.desk.price', 200, overwrite: false);

// ['products' => ['desk' => ['price' => 100]]]
```

<a name="method-data-forget"></a>
#### `data_forget()` {.collection-method}

تزيل الدالة `data_forget` قيمة من داخل مصفوفة أو كائن متداخل باستخدام صيغة النقاط:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_forget($data, 'products.desk.price');

// ['products' => ['desk' => []]]
```

تقبل هذه الدالة أيضًا محارف بديلة على شكل علامات نجمة وتزيل القيم من الهدف وفقًا لذلك:

```php
$data = [
    'products' => [
        ['name' => 'Desk 1', 'price' => 100],
        ['name' => 'Desk 2', 'price' => 150],
    ],
];

data_forget($data, 'products.*.price');

/*
    [
        'products' => [
            ['name' => 'Desk 1'],
            ['name' => 'Desk 2'],
        ],
    ]
*/
```

<a name="method-head"></a>
#### `head()` {.collection-method}

تُرجع الدالة `head` أول عنصر في المصفوفة المعطاة. وإذا كانت المصفوفة فارغة، فستُرجَع القيمة `false`:

```php
$array = [100, 200, 300];

$first = head($array);

// 100
```

<a name="method-last"></a>
#### `last()` {.collection-method}

تُرجع الدالة `last` آخر عنصر في المصفوفة المعطاة. وإذا كانت المصفوفة فارغة، فستُرجَع القيمة `false`:

```php
$array = [100, 200, 300];

$last = last($array);

// 300
```

<a name="numbers"></a>
## الأعداد

<a name="method-number-abbreviate"></a>
#### `Number::abbreviate()` {.collection-method}

يُرجع التابع `Number::abbreviate` الصيغة المقروءة للإنسان للقيمة العددية المقدّمة، مع اختصار للوحدات:

```php
use Illuminate\Support\Number;

$number = Number::abbreviate(1000);

// 1K

$number = Number::abbreviate(489939);

// 490K

$number = Number::abbreviate(1230000, precision: 2);

// 1.23M
```

<a name="method-number-clamp"></a>
#### `Number::clamp()` {.collection-method}

يضمن التابع `Number::clamp` بقاء العدد المعطى ضمن نطاق محدد. فإذا كان العدد أقل من الحد الأدنى، تُرجَع قيمة الحد الأدنى. وإذا كان أكبر من الحد الأقصى، تُرجَع قيمة الحد الأقصى:

```php
use Illuminate\Support\Number;

$number = Number::clamp(105, min: 10, max: 100);

// 100

$number = Number::clamp(5, min: 10, max: 100);

// 10

$number = Number::clamp(10, min: 10, max: 100);

// 10

$number = Number::clamp(20, min: 10, max: 100);

// 20
```

<a name="method-number-currency"></a>
#### `Number::currency()` {.collection-method}

يُرجع التابع `Number::currency` تمثيل القيمة المعطاة بوصفها عملة، في صورة سلسلة نصية:

```php
use Illuminate\Support\Number;

$currency = Number::currency(1000);

// $1,000.00

$currency = Number::currency(1000, in: 'EUR');

// €1,000.00

$currency = Number::currency(1000, in: 'EUR', locale: 'de');

// 1.000,00 €

$currency = Number::currency(1000, in: 'EUR', locale: 'de', precision: 0);

// 1.000 €
```

<a name="method-default-currency"></a>
#### `Number::defaultCurrency()` {.collection-method}

يُرجع التابع `Number::defaultCurrency` العملة الافتراضية التي يستخدمها الصنف `Number`:

```php
use Illuminate\Support\Number;

$currency = Number::defaultCurrency();

// USD
```

<a name="method-default-locale"></a>
#### `Number::defaultLocale()` {.collection-method}

يُرجع التابع `Number::defaultLocale` اللغة المحلية (locale) الافتراضية التي يستخدمها الصنف `Number`:

```php
use Illuminate\Support\Number;

$locale = Number::defaultLocale();

// en
```

<a name="method-number-file-size"></a>
#### `Number::fileSize()` {.collection-method}

يُرجع التابع `Number::fileSize` تمثيل حجم الملف لقيمة البايتات المعطاة في صورة سلسلة نصية:

```php
use Illuminate\Support\Number;

$size = Number::fileSize(1024);

// 1 KB

$size = Number::fileSize(1024 * 1024);

// 1 MB

$size = Number::fileSize(1024, precision: 2);

// 1.00 KB
```

<a name="method-number-for-humans"></a>
#### `Number::forHumans()` {.collection-method}

يُرجع التابع `Number::forHumans` الصيغة المقروءة للإنسان للقيمة العددية المقدّمة:

```php
use Illuminate\Support\Number;

$number = Number::forHumans(1000);

// 1 thousand

$number = Number::forHumans(489939);

// 490 thousand

$number = Number::forHumans(1230000, precision: 2);

// 1.23 million
```

<a name="method-number-format"></a>
#### `Number::format()` {.collection-method}

ينسّق التابع `Number::format` العدد المعطى في سلسلة نصية خاصة باللغة المحلية:

```php
use Illuminate\Support\Number;

$number = Number::format(100000);

// 100,000

$number = Number::format(100000, precision: 2);

// 100,000.00

$number = Number::format(100000.123, maxPrecision: 2);

// 100,000.12

$number = Number::format(100000, locale: 'de');

// 100.000
```

<a name="method-number-ordinal"></a>
#### `Number::ordinal()` {.collection-method}

يُرجع التابع `Number::ordinal` التمثيل الترتيبي للعدد:

```php
use Illuminate\Support\Number;

$number = Number::ordinal(1);

// 1st

$number = Number::ordinal(2);

// 2nd

$number = Number::ordinal(21);

// 21st
```

<a name="method-number-pairs"></a>
#### `Number::pairs()` {.collection-method}

ينشئ التابع `Number::pairs` مصفوفة من أزواج الأعداد (نطاقات فرعية) استنادًا إلى نطاق محدد وقيمة خطوة. يفيد هذا التابع في تقسيم نطاق كبير من الأعداد إلى نطاقات فرعية أصغر يسهل التعامل معها، كما في التقسيم إلى صفحات أو تنفيذ المهام على دفعات. يُرجع التابع `pairs` مصفوفة من المصفوفات، تمثل كل مصفوفة داخلية زوجًا (نطاقًا فرعيًا) من الأعداد:

```php
use Illuminate\Support\Number;

$result = Number::pairs(25, 10);

// [[0, 9], [10, 19], [20, 25]]

$result = Number::pairs(25, 10, offset: 0);

// [[0, 10], [10, 20], [20, 25]]
```

<a name="method-number-parse"></a>
#### `Number::parse()` {.collection-method}

يحلّل التابع `Number::parse` سلسلة عددية مكتوبة وفق لغة محلية باستخدام `NumberFormatter` في PHP:

```php
use Illuminate\Support\Number;

$result = Number::parse('10,123', locale: 'en');

// 10123.0

$result = Number::parse('10,123', locale: 'fr');

// 10.123
```

<a name="method-number-parse-int"></a>
#### `Number::parseInt()` {.collection-method}

يحلّل التابع `Number::parseInt` سلسلة نصية إلى عدد صحيح وفق اللغة المحلية المحددة:

```php
use Illuminate\Support\Number;

$result = Number::parseInt('10.123');

// (int) 10

$result = Number::parseInt('10,123', locale: 'fr');

// (int) 10
```

<a name="method-number-parse-float"></a>
#### `Number::parseFloat()` {.collection-method}

يحلّل التابع `Number::parseFloat` سلسلة نصية إلى عدد عشري (float) وفق اللغة المحلية المحددة:

```php
use Illuminate\Support\Number;

$result = Number::parseFloat('10');

// (float) 10.0

$result = Number::parseFloat('10', locale: 'fr');

// (float) 10.0
```

<a name="method-number-percentage"></a>
#### `Number::percentage()` {.collection-method}

يُرجع التابع `Number::percentage` التمثيل المئوي للقيمة المعطاة في صورة سلسلة نصية:

```php
use Illuminate\Support\Number;

$percentage = Number::percentage(10);

// 10%

$percentage = Number::percentage(10, precision: 2);

// 10.00%

$percentage = Number::percentage(10.123, maxPrecision: 2);

// 10.12%

$percentage = Number::percentage(10, precision: 2, locale: 'de');

// 10,00%
```

<a name="method-number-spell"></a>
#### `Number::spell()` {.collection-method}

يحوّل التابع `Number::spell` العدد المعطى إلى سلسلة نصية من الكلمات:

```php
use Illuminate\Support\Number;

$number = Number::spell(102);

// one hundred and two

$number = Number::spell(88, locale: 'fr');

// quatre-vingt-huit
```

يتيح لك الوسيط `after` تحديد قيمة تُكتب بعدها جميع الأعداد بالحروف:

```php
$number = Number::spell(10, after: 10);

// 10

$number = Number::spell(11, after: 10);

// eleven
```

ويتيح لك الوسيط `until` تحديد قيمة تُكتب قبلها جميع الأعداد بالحروف:

```php
$number = Number::spell(5, until: 10);

// five

$number = Number::spell(10, until: 10);

// 10
```

<a name="method-number-spell-ordinal"></a>
#### `Number::spellOrdinal()` {.collection-method}

يُرجع التابع `Number::spellOrdinal` التمثيل الترتيبي للعدد في صورة سلسلة نصية من الكلمات:

```php
use Illuminate\Support\Number;

$number = Number::spellOrdinal(1);

// first

$number = Number::spellOrdinal(2);

// second

$number = Number::spellOrdinal(21);

// twenty-first
```

<a name="method-number-trim"></a>
#### `Number::trim()` {.collection-method}

يزيل التابع `Number::trim` أي أصفار زائدة في آخر العدد المعطى بعد الفاصلة العشرية:

```php
use Illuminate\Support\Number;

$number = Number::trim(12.0);

// 12

$number = Number::trim(12.30);

// 12.3
```

<a name="method-number-use-locale"></a>
#### `Number::useLocale()` {.collection-method}

يضبط التابع `Number::useLocale` اللغة المحلية الافتراضية للأعداد على المستوى العام، مما يؤثر في طريقة تنسيق الأعداد والعملات عند الاستدعاءات اللاحقة لتوابع الصنف `Number`:

```php
use Illuminate\Support\Number;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Number::useLocale('de');
}
```

<a name="method-number-with-locale"></a>
#### `Number::withLocale()` {.collection-method}

ينفّذ التابع `Number::withLocale` الدالة المغلقة المعطاة باستخدام اللغة المحلية المحددة، ثم يستعيد اللغة المحلية الأصلية بعد انتهاء تنفيذ دالة رد النداء:

```php
use Illuminate\Support\Number;

$number = Number::withLocale('de', function () {
    return Number::format(1500);
});
```

<a name="method-number-use-currency"></a>
#### `Number::useCurrency()` {.collection-method}

يضبط التابع `Number::useCurrency` عملة الأعداد الافتراضية على المستوى العام، مما يؤثر في طريقة تنسيق العملة عند الاستدعاءات اللاحقة لتوابع الصنف `Number`:

```php
use Illuminate\Support\Number;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Number::useCurrency('GBP');
}
```

<a name="method-number-with-currency"></a>
#### `Number::withCurrency()` {.collection-method}

ينفّذ التابع `Number::withCurrency` الدالة المغلقة المعطاة باستخدام العملة المحددة، ثم يستعيد العملة الأصلية بعد انتهاء تنفيذ دالة رد النداء:

```php
use Illuminate\Support\Number;

$number = Number::withCurrency('GBP', function () {
    // ...
});
```

<a name="paths"></a>
## المسارات (Paths)

<a name="method-app-path"></a>
#### `app_path()` {.collection-method}

تُرجع الدالة `app_path` المسار الكامل إلى مجلد `app` في تطبيقك. ويمكنك أيضًا استخدام الدالة `app_path` لتوليد مسار كامل إلى ملف بالنسبة إلى مجلد التطبيق:

```php
$path = app_path();

$path = app_path('Http/Controllers/Controller.php');
```

<a name="method-base-path"></a>
#### `base_path()` {.collection-method}

تُرجع الدالة `base_path` المسار الكامل إلى المجلد الجذر لتطبيقك. ويمكنك أيضًا استخدام الدالة `base_path` لتوليد مسار كامل إلى ملف معيّن بالنسبة إلى المجلد الجذر للمشروع:

```php
$path = base_path();

$path = base_path('vendor/bin');
```

<a name="method-config-path"></a>
#### `config_path()` {.collection-method}

تُرجع الدالة `config_path` المسار الكامل إلى مجلد `config` في تطبيقك. ويمكنك أيضًا استخدام الدالة `config_path` لتوليد مسار كامل إلى ملف معيّن داخل مجلد إعدادات التطبيق:

```php
$path = config_path();

$path = config_path('app.php');
```

<a name="method-database-path"></a>
#### `database_path()` {.collection-method}

تُرجع الدالة `database_path` المسار الكامل إلى مجلد `database` في تطبيقك. ويمكنك أيضًا استخدام الدالة `database_path` لتوليد مسار كامل إلى ملف معيّن داخل مجلد قاعدة البيانات:

```php
$path = database_path();

$path = database_path('factories/UserFactory.php');
```

<a name="method-lang-path"></a>
#### `lang_path()` {.collection-method}

تُرجع الدالة `lang_path` المسار الكامل إلى مجلد `lang` في تطبيقك. ويمكنك أيضًا استخدام الدالة `lang_path` لتوليد مسار كامل إلى ملف معيّن داخل هذا المجلد:

```php
$path = lang_path();

$path = lang_path('en/messages.php');
```

> [!NOTE]
> افتراضيًا، لا يتضمن هيكل تطبيق Laravel مجلد `lang`. وإذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها بأمر Artisan المسمى `lang:publish`.

<a name="method-public-path"></a>
#### `public_path()` {.collection-method}

تُرجع الدالة `public_path` المسار الكامل إلى مجلد `public` في تطبيقك. ويمكنك أيضًا استخدام الدالة `public_path` لتوليد مسار كامل إلى ملف معيّن داخل المجلد العام:

```php
$path = public_path();

$path = public_path('css/app.css');
```

<a name="method-resource-path"></a>
#### `resource_path()` {.collection-method}

تُرجع الدالة `resource_path` المسار الكامل إلى مجلد `resources` في تطبيقك. ويمكنك أيضًا استخدام الدالة `resource_path` لتوليد مسار كامل إلى ملف معيّن داخل مجلد الموارد:

```php
$path = resource_path();

$path = resource_path('sass/app.scss');
```

<a name="method-storage-path"></a>
#### `storage_path()` {.collection-method}

تُرجع الدالة `storage_path` المسار الكامل إلى مجلد `storage` في تطبيقك. ويمكنك أيضًا استخدام الدالة `storage_path` لتوليد مسار كامل إلى ملف معيّن داخل مجلد التخزين:

```php
$path = storage_path();

$path = storage_path('app/file.txt');
```

<a name="urls"></a>
## الروابط

<a name="method-action"></a>
#### `action()` {.collection-method}

تولّد الدالة `action` رابط URL لإجراء المتحكّم (controller) المعطى:

```php
use App\Http\Controllers\HomeController;

$url = action([HomeController::class, 'index']);
```

وإذا كان التابع يقبل معاملات المسار، فيمكنك تمريرها وسيطًا ثانيًا إلى التابع:

```php
$url = action([UserController::class, 'profile'], ['id' => 1]);
```

<a name="method-asset"></a>
#### `asset()` {.collection-method}

تولّد الدالة `asset` رابط URL لأصل (asset) باستخدام بروتوكول الطلب الحالي (HTTP أو HTTPS):

```php
$url = asset('img/photo.jpg');
```

يمكنك ضبط مضيف رابط الأصول بتعيين المتغير `ASSET_URL` في ملف `.env`. ويفيد ذلك إذا كنت تستضيف أصولك على خدمة خارجية مثل Amazon S3 أو على شبكة CDN أخرى:

```php
// ASSET_URL=http://example.com/assets

$url = asset('img/photo.jpg'); // http://example.com/assets/img/photo.jpg
```

<a name="method-route"></a>
#### `route()` {.collection-method}

تولّد الدالة `route` رابط URL لـ[مسار مسمّى](/docs/{{version}}/routing#named-routes) معطى:

```php
$url = route('route.name');
```

وإذا كان المسار يقبل معاملات، فيمكنك تمريرها وسيطًا ثانيًا إلى الدالة:

```php
$url = route('route.name', ['id' => 1]);
```

تولّد الدالة `route` افتراضيًا رابط URL مطلقًا. وإذا أردت توليد رابط نسبي، فيمكنك تمرير `false` وسيطًا ثالثًا إلى الدالة:

```php
$url = route('route.name', ['id' => 1], false);
```

<a name="method-secure-asset"></a>
#### `secure_asset()` {.collection-method}

تولّد الدالة `secure_asset` رابط URL لأصل باستخدام HTTPS:

```php
$url = secure_asset('img/photo.jpg');
```

<a name="method-secure-url"></a>
#### `secure_url()` {.collection-method}

تولّد الدالة `secure_url` رابط HTTPS كاملًا إلى المسار (path) المعطى. ويمكن تمرير أجزاء إضافية من الرابط في الوسيط الثاني للدالة:

```php
$url = secure_url('user/profile');

$url = secure_url('user/profile', [1]);
```

<a name="method-to-action"></a>
#### `to_action()` {.collection-method}

تولّد الدالة `to_action` [استجابة HTTP لإعادة التوجيه](/docs/{{version}}/responses#redirects) إلى إجراء متحكّم معطى:

```php
use App\Http\Controllers\UserController;

return to_action([UserController::class, 'show'], ['user' => 1]);
```

وإذا لزم الأمر، يمكنك تمرير رمز حالة HTTP الذي يجب إسناده إلى إعادة التوجيه وأي ترويسات إضافية للاستجابة وسيطين ثالثًا ورابعًا إلى الدالة `to_action`:

```php
return to_action(
    [UserController::class, 'show'],
    ['user' => 1],
    302,
    ['X-Framework' => 'Laravel']
);
```

<a name="method-to-route"></a>
#### `to_route()` {.collection-method}

تولّد الدالة `to_route` [استجابة HTTP لإعادة التوجيه](/docs/{{version}}/responses#redirects) إلى [مسار مسمّى](/docs/{{version}}/routing#named-routes) معطى:

```php
return to_route('users.show', ['user' => 1]);
```

وإذا لزم الأمر، يمكنك تمرير رمز حالة HTTP الذي يجب إسناده إلى إعادة التوجيه وأي ترويسات إضافية للاستجابة وسيطين ثالثًا ورابعًا إلى الدالة `to_route`:

```php
return to_route('users.show', ['user' => 1], 302, ['X-Framework' => 'Laravel']);
```

<a name="method-uri"></a>
#### `uri()` {.collection-method}

تولّد الدالة `uri` [نسخة URI سلسة](#uri) لمعرّف URI المعطى:

```php
$uri = uri('https://example.com')
    ->withPath('/users')
    ->withQuery(['page' => 1]);
```

وإذا مُرّرت إلى الدالة `uri` مصفوفة تحتوي على زوج من متحكّم وتابع قابل للاستدعاء، فستنشئ الدالة نسخة من `Uri` لمسار (path) التابع في المتحكّم:

```php
use App\Http\Controllers\UserController;

$uri = uri([UserController::class, 'show'], ['user' => $user]);
```

وإذا كان المتحكّم قابلًا للاستدعاء (invokable)، فيمكنك ببساطة تمرير اسم صنف المتحكّم:

```php
use App\Http\Controllers\UserIndexController;

$uri = uri(UserIndexController::class);
```

وإذا طابقت القيمة المعطاة للدالة `uri` اسم [مسار مسمّى](/docs/{{version}}/routing#named-routes)، فستُنشأ نسخة من `Uri` للمسار (path) الخاص به:

```php
$uri = uri('users.show', ['user' => $user]);
```

<a name="method-url"></a>
#### `url()` {.collection-method}

تولّد الدالة `url` رابط URL كاملًا إلى المسار (path) المعطى:

```php
$url = url('user/profile');

$url = url('user/profile', [1]);
```

وإذا لم يُمرَّر مسار (path)، فستُرجَع نسخة من `Illuminate\Routing\UrlGenerator`:

```php
$current = url()->current();

$full = url()->full();

$previous = url()->previous();
```

لمزيد من المعلومات عن العمل مع الدالة `url`، راجع [توثيق توليد الروابط](/docs/{{version}}/urls#generating-urls).

<a name="miscellaneous"></a>
## متنوعة

<a name="method-abort"></a>
#### `abort()` {.collection-method}

ترمي الدالة `abort` [استثناء HTTP](/docs/{{version}}/errors#http-exceptions) يصيّره [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions):

```php
abort(403);
```

ويمكنك أيضًا تحديد رسالة الاستثناء وترويسات استجابة HTTP مخصصة تُرسل إلى المتصفح:

```php
abort(403, 'Unauthorized.', $headers);
```

<a name="method-abort-if"></a>
#### `abort_if()` {.collection-method}

ترمي الدالة `abort_if` استثناء HTTP إذا كانت نتيجة التعبير المنطقي المعطى `true`:

```php
abort_if(! Auth::user()->isAdmin(), 403);
```

وكما في الدالة `abort`، يمكنك أيضًا تمرير نص استجابة الاستثناء وسيطًا ثالثًا، ومصفوفة ترويسات استجابة مخصصة وسيطًا رابعًا إلى الدالة.

<a name="method-abort-unless"></a>
#### `abort_unless()` {.collection-method}

ترمي الدالة `abort_unless` استثناء HTTP إذا كانت نتيجة التعبير المنطقي المعطى `false`:

```php
abort_unless(Auth::user()->isAdmin(), 403);
```

وكما في الدالة `abort`، يمكنك أيضًا تمرير نص استجابة الاستثناء وسيطًا ثالثًا، ومصفوفة ترويسات استجابة مخصصة وسيطًا رابعًا إلى الدالة.

<a name="method-app"></a>
#### `app()` {.collection-method}

تُرجع الدالة `app` نسخة [حاوية الخدمات (service container)](/docs/{{version}}/container):

```php
$container = app();
```

ويمكنك تمرير اسم صنف أو واجهة لاستخراجه من الحاوية:

```php
$api = app('HelpSpot\API');
```

<a name="method-auth"></a>
#### `auth()` {.collection-method}

تُرجع الدالة `auth` نسخة من [المصادِق](/docs/{{version}}/authentication). ويمكنك استخدامها بديلًا عن الواجهة الساكنة (facade) `Auth`:

```php
$user = auth()->user();
```

وإذا لزم الأمر، يمكنك تحديد نسخة الحارس (guard) التي تريد الوصول إليها:

```php
$user = auth('admin')->user();
```

<a name="method-back"></a>
#### `back()` {.collection-method}

تولّد الدالة `back` [استجابة HTTP لإعادة التوجيه](/docs/{{version}}/responses#redirects) إلى الصفحة السابقة التي كان فيها المستخدم:

```php
return back($status = 302, $headers = [], $fallback = '/');

return back();
```

<a name="method-bcrypt"></a>
#### `bcrypt()` {.collection-method}

تجري الدالة `bcrypt` [تجزئة (hashing)](/docs/{{version}}/hashing) للقيمة المعطاة باستخدام Bcrypt. ويمكنك استخدام هذه الدالة بديلًا عن الواجهة الساكنة `Hash`:

```php
$password = bcrypt('my-secret-password');
```

<a name="method-blank"></a>
#### `blank()` {.collection-method}

تحدد الدالة `blank` ما إذا كانت القيمة المعطاة «فارغة»:

```php
blank('');
blank('   ');
blank(null);
blank(collect());

// true

blank(0);
blank(true);
blank(false);

// false
```

وللاطلاع على الدالة المعاكسة للدالة `blank`، راجع الدالة [filled](#method-filled).

<a name="method-broadcast"></a>
#### `broadcast()` {.collection-method}

[تبثّ](/docs/{{version}}/broadcasting) الدالة `broadcast` [الحدث](/docs/{{version}}/events) المعطى إلى مستمعيه:

```php
broadcast(new UserRegistered($user));

broadcast(new UserRegistered($user))->toOthers();
```

<a name="method-broadcast-if"></a>
#### `broadcast_if()` {.collection-method}

[تبثّ](/docs/{{version}}/broadcasting) الدالة `broadcast_if` [الحدث](/docs/{{version}}/events) المعطى إلى مستمعيه إذا كانت نتيجة التعبير المنطقي المعطى `true`:

```php
broadcast_if($user->isActive(), new UserRegistered($user));

broadcast_if($user->isActive(), new UserRegistered($user))->toOthers();
```

<a name="method-broadcast-unless"></a>
#### `broadcast_unless()` {.collection-method}

[تبثّ](/docs/{{version}}/broadcasting) الدالة `broadcast_unless` [الحدث](/docs/{{version}}/events) المعطى إلى مستمعيه إذا كانت نتيجة التعبير المنطقي المعطى `false`:

```php
broadcast_unless($user->isBanned(), new UserRegistered($user));

broadcast_unless($user->isBanned(), new UserRegistered($user))->toOthers();
```

<a name="method-cache"></a>
#### `cache()` {.collection-method}

يمكن استخدام الدالة `cache` لجلب القيم من [ذاكرة التخزين المؤقت](/docs/{{version}}/cache). وإذا لم يكن المفتاح المعطى موجودًا فيها، فستُرجَع قيمة افتراضية اختيارية:

```php
$value = cache('key');

$value = cache('key', 'default');
```

ويمكنك إضافة عناصر إلى ذاكرة التخزين المؤقت بتمرير مصفوفة من أزواج المفتاح / القيمة إلى الدالة. كما يجب أن تمرر عدد الثواني أو المدة التي تُعدّ القيمة المخزنة خلالها صالحة:

```php
cache(['key' => 'value'], 300);

cache(['key' => 'value'], now()->plus(seconds: 10));
```

<a name="method-class-uses-recursive"></a>
#### `class_uses_recursive()` {.collection-method}

تُرجع الدالة `class_uses_recursive` جميع السمات (traits) التي يستخدمها صنف، بما فيها السمات التي تستخدمها جميع أصنافه الأم:

```php
$traits = class_uses_recursive(App\Models\User::class);
```

<a name="method-collect"></a>
#### `collect()` {.collection-method}

تنشئ الدالة `collect` نسخة من [مجموعة](/docs/{{version}}/collections) من القيمة المعطاة:

```php
$collection = collect(['Taylor', 'Abigail']);
```

<a name="method-config"></a>
#### `config()` {.collection-method}

تجلب الدالة `config` قيمة متغير من [الإعدادات](/docs/{{version}}/configuration). يمكن الوصول إلى قيم الإعدادات باستخدام صيغة النقاط، التي تتضمن اسم الملف والخيار الذي تريد الوصول إليه. ويمكنك أيضًا تمرير قيمة افتراضية تُرجَع إذا لم يكن خيار الإعدادات موجودًا:

```php
$value = config('app.timezone');

$value = config('app.timezone', $default);
```

ويمكنك ضبط متغيرات الإعدادات أثناء التشغيل بتمرير مصفوفة من أزواج المفتاح / القيمة. لكن لاحظ أن هذه الدالة تؤثر في قيمة الإعدادات للطلب الحالي فقط ولا تحدّث قيم إعداداتك الفعلية:

```php
config(['app.debug' => true]);
```

<a name="method-context"></a>
#### `context()` {.collection-method}

تجلب الدالة `context` قيمة من [السياق](/docs/{{version}}/context) الحالي. ويمكنك أيضًا تمرير قيمة افتراضية تُرجَع إذا لم يكن مفتاح السياق موجودًا:

```php
$value = context('trace_id');

$value = context('trace_id', $default);
```

ويمكنك ضبط قيم السياق بتمرير مصفوفة من أزواج المفتاح / القيمة:

```php
use Illuminate\Support\Str;

context(['trace_id' => Str::uuid()->toString()]);
```

<a name="method-cookie"></a>
#### `cookie()` {.collection-method}

تنشئ الدالة `cookie` نسخة جديدة من [ملف تعريف الارتباط (cookie)](/docs/{{version}}/requests#cookies):

```php
$cookie = cookie('name', 'value', $minutes);
```

<a name="method-csrf-field"></a>
#### `csrf_field()` {.collection-method}

تولّد الدالة `csrf_field` حقل إدخال HTML من النوع `hidden` يحتوي على قيمة رمز CSRF. ومثال ذلك باستخدام [صياغة Blade](/docs/{{version}}/blade):

```blade
{{ csrf_field() }}
```

<a name="method-csrf-token"></a>
#### `csrf_token()` {.collection-method}

تجلب الدالة `csrf_token` قيمة رمز CSRF الحالي:

```php
$token = csrf_token();
```

<a name="method-decrypt"></a>
#### `decrypt()` {.collection-method}

تفكّ الدالة `decrypt` [تشفير](/docs/{{version}}/encryption) القيمة المعطاة. ويمكنك استخدام هذه الدالة بديلًا عن الواجهة الساكنة `Crypt`:

```php
$password = decrypt($value);
```

وللاطلاع على الدالة المعاكسة للدالة `decrypt`، راجع الدالة [encrypt](#method-encrypt).

<a name="method-dd"></a>
#### `dd()` {.collection-method}

تعرض الدالة `dd` محتوى المتغيرات المعطاة وتنهي تنفيذ السكربت:

```php
dd($value);

dd($value1, $value2, $value3, ...);
```

وإذا كنت لا تريد إيقاف تنفيذ السكربت، فاستخدم الدالة [dump](#method-dump) بدلًا منها.

<a name="method-dispatch"></a>
#### `dispatch()` {.collection-method}

ترسل الدالة `dispatch` [المهمة (job)](/docs/{{version}}/queues#creating-jobs) المعطاة إلى [قائمة انتظار المهام (job queue)](/docs/{{version}}/queues) في Laravel:

```php
dispatch(new App\Jobs\SendEmails);
```

<a name="method-dispatch-sync"></a>
#### `dispatch_sync()` {.collection-method}

ترسل الدالة `dispatch_sync` المهمة المعطاة إلى قائمة الانتظار [المتزامنة (sync)](/docs/{{version}}/queues#synchronous-dispatching) لتُعالَج فورًا:

```php
dispatch_sync(new App\Jobs\SendEmails);
```

<a name="method-dump"></a>
#### `dump()` {.collection-method}

تعرض الدالة `dump` محتوى المتغيرات المعطاة:

```php
dump($value);

dump($value1, $value2, $value3, ...);
```

وإذا أردت إيقاف تنفيذ السكربت بعد عرض المتغيرات، فاستخدم الدالة [dd](#method-dd) بدلًا منها.

<a name="method-encrypt"></a>
#### `encrypt()` {.collection-method}

تجري الدالة `encrypt` [تشفيرًا](/docs/{{version}}/encryption) للقيمة المعطاة. ويمكنك استخدام هذه الدالة بديلًا عن الواجهة الساكنة `Crypt`:

```php
$secret = encrypt('my-secret-value');
```

وللاطلاع على الدالة المعاكسة للدالة `encrypt`، راجع الدالة [decrypt](#method-decrypt).

<a name="method-env"></a>
#### `env()` {.collection-method}

تجلب الدالة `env` قيمة [متغير بيئة](/docs/{{version}}/configuration#environment-configuration) أو تُرجع قيمة افتراضية:

```php
$env = env('APP_ENV');

$env = env('APP_ENV', 'production');
```

> [!WARNING]
> إذا نفّذت الأمر `config:cache` أثناء عملية النشر، فتأكد من أنك تستدعي الدالة `env` من داخل ملفات الإعدادات فقط. فبعد تخزين الإعدادات مؤقتًا لا يُحمَّل ملف `.env`، وتُرجع جميع استدعاءات الدالة `env` متغيرات البيئة الخارجية، مثل متغيرات البيئة على مستوى الخادم أو النظام، أو `null`.

<a name="method-event"></a>
#### `event()` {.collection-method}

تطلق الدالة `event` [الحدث](/docs/{{version}}/events) المعطى إلى مستمعيه:

```php
event(new UserRegistered($user));
```

<a name="method-fake"></a>
#### `fake()` {.collection-method}

تستخرج الدالة `fake` نسخة وحيدة (singleton) من [Faker](https://github.com/FakerPHP/Faker) من الحاوية، وهو ما يفيد في إنشاء بيانات وهمية في مصانع النماذج، وبذر قاعدة البيانات، والاختبارات، وإعداد نماذج أولية للعروض:

```blade
@for ($i = 0; $i < 10; $i++)
    <dl>
        <dt>Name</dt>
        <dd>{{ fake()->name() }}</dd>

        <dt>Email</dt>
        <dd>{{ fake()->unique()->safeEmail() }}</dd>
    </dl>
@endfor
```

تستخدم الدالة `fake` افتراضيًا خيار الإعدادات `app.faker_locale` في ملف الإعدادات `config/app.php`. وعادةً يُضبط هذا الخيار عبر متغير البيئة `APP_FAKER_LOCALE`. ويمكنك أيضًا تحديد اللغة المحلية بتمريرها إلى الدالة `fake`. وتُستخرج لكل لغة محلية نسخة وحيدة مستقلة:

```php
fake('nl_NL')->name();
```

<a name="method-filled"></a>
#### `filled()` {.collection-method}

تحدد الدالة `filled` ما إذا كانت القيمة المعطاة ليست «فارغة»:

```php
filled(0);
filled(true);
filled(false);

// true

filled('');
filled('   ');
filled(null);
filled(collect());

// false
```

وللاطلاع على الدالة المعاكسة للدالة `filled`، راجع الدالة [blank](#method-blank).

<a name="method-info"></a>
#### `info()` {.collection-method}

تكتب الدالة `info` معلومات في [سجل](/docs/{{version}}/logging) تطبيقك:

```php
info('Some helpful information!');
```

ويمكن أيضًا تمرير مصفوفة من البيانات السياقية إلى الدالة:

```php
info('User login attempt failed.', ['id' => $user->id]);
```

<a name="method-literal"></a>
#### `literal()` {.collection-method}

تنشئ الدالة `literal` نسخة جديدة من [stdClass](https://www.php.net/manual/en/class.stdclass.php) تكون الوسائط المسمّاة المعطاة خصائص لها:

```php
$obj = literal(
    name: 'Joe',
    languages: ['PHP', 'Ruby'],
);

$obj->name; // 'Joe'
$obj->languages; // ['PHP', 'Ruby']
```

<a name="method-logger"></a>
#### `logger()` {.collection-method}

يمكن استخدام الدالة `logger` لكتابة رسالة بمستوى `debug` في [السجل](/docs/{{version}}/logging):

```php
logger('Debug message');
```

ويمكن أيضًا تمرير مصفوفة من البيانات السياقية إلى الدالة:

```php
logger('User has logged in.', ['id' => $user->id]);
```

وتُرجَع نسخة من [المسجّل (logger)](/docs/{{version}}/logging) إذا لم تُمرَّر أي قيمة إلى الدالة:

```php
logger()->error('You are not allowed here.');
```

<a name="method-method-field"></a>
#### `method_field()` {.collection-method}

تولّد الدالة `method_field` حقل إدخال HTML من النوع `hidden` يحتوي على القيمة المنتحَلة (spoofed) لفعل HTTP الخاص بنموذج HTML. ومثال ذلك باستخدام [صياغة Blade](/docs/{{version}}/blade):

```blade
<form method="POST">
    {{ method_field('DELETE') }}
</form>
```

<a name="method-now"></a>
#### `now()` {.collection-method}

تنشئ الدالة `now` نسخة جديدة من `Illuminate\Support\Carbon` للوقت الحالي:

```php
$now = now();
```

<a name="method-old"></a>
#### `old()` {.collection-method}

[تجلب](/docs/{{version}}/requests#retrieving-input) الدالة `old` قيمة [مدخلات سابقة](/docs/{{version}}/requests#old-input) خُزّنت في الجلسة بوصفها بيانات ومضة (flash):

```php
$value = old('value');

$value = old('value', 'default');
```

ولأن «القيمة الافتراضية» الممرَّرة وسيطًا ثانيًا إلى الدالة `old` كثيرًا ما تكون سمة من سمات نموذج Eloquent، يتيح لك Laravel تمرير نموذج Eloquent كاملًا وسيطًا ثانيًا إلى الدالة `old`. وعندئذٍ يفترض Laravel أن الوسيط الأول الممرَّر إلى الدالة `old` هو اسم سمة Eloquent التي يجب اعتبارها «القيمة الافتراضية»:

```blade
{{ old('name', $user->name) }}

// Is equivalent to...

{{ old('name', $user) }}
```

<a name="method-once"></a>
#### `once()` {.collection-method}

تنفّذ الدالة `once` دالة رد النداء المعطاة وتخزّن النتيجة مؤقتًا في الذاكرة طوال مدة الطلب. وأي استدعاءات لاحقة للدالة `once` بدالة رد النداء نفسها ستُرجع النتيجة المخزّنة سابقًا:

```php
function random(): int
{
    return once(function () {
        return random_int(1, 1000);
    });
}

random(); // 123
random(); // 123 (cached result)
random(); // 123 (cached result)
```

وعندما تُنفَّذ الدالة `once` من داخل نسخة كائن، تكون النتيجة المخزّنة خاصة بتلك النسخة من الكائن:

```php
<?php

class NumberService
{
    public function all(): array
    {
        return once(fn () => [1, 2, 3]);
    }
}

$service = new NumberService;

$service->all();
$service->all(); // (cached result)

$secondService = new NumberService;

$secondService->all();
$secondService->all(); // (cached result)
```
<a name="method-optional"></a>
#### `optional()` {.collection-method}

تقبل الدالة `optional` أي وسيط وتتيح لك الوصول إلى خصائص ذلك الكائن أو استدعاء توابعه. وإذا كان الكائن المعطى `null`، فستُرجع الخصائص والتوابع `null` بدلًا من التسبب في خطأ:

```php
return optional($user->address)->street;

{!! old('name', optional($user)->name) !!}
```

تقبل الدالة `optional` أيضًا دالة مغلقة وسيطًا ثانيًا. وتُستدعى الدالة المغلقة إذا لم تكن القيمة الممرَّرة وسيطًا أول هي `null`:

```php
return optional(User::find($id), function (User $user) {
    return $user->name;
});
```

<a name="method-policy"></a>
#### `policy()` {.collection-method}

يجلب التابع `policy` نسخة من [السياسة (policy)](/docs/{{version}}/authorization#creating-policies) لصنف معطى:

```php
$policy = policy(App\Models\User::class);
```

<a name="method-redirect"></a>
#### `redirect()` {.collection-method}

تُرجع الدالة `redirect` [استجابة HTTP لإعادة التوجيه](/docs/{{version}}/responses#redirects)، أو تُرجع نسخة من الموجِّه (redirector) إذا استُدعيت دون وسائط:

```php
return redirect($to = null, $status = 302, $headers = [], $secure = null);

return redirect('/home');

return redirect()->route('route.name');
```

<a name="method-report"></a>
#### `report()` {.collection-method}

تبلّغ الدالة `report` عن استثناء باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions):

```php
report($e);
```

تقبل الدالة `report` أيضًا سلسلة نصية وسيطًا. وعند تمرير سلسلة نصية إليها، تنشئ الدالة استثناءً تكون السلسلة المعطاة رسالته:

```php
report('Something went wrong.');
```

<a name="method-report-if"></a>
#### `report_if()` {.collection-method}

تبلّغ الدالة `report_if` عن استثناء باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions) إذا كانت نتيجة التعبير المنطقي المعطى `true`:

```php
report_if($shouldReport, $e);

report_if($shouldReport, 'Something went wrong.');
```

<a name="method-report-unless"></a>
#### `report_unless()` {.collection-method}

تبلّغ الدالة `report_unless` عن استثناء باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions) إذا كانت نتيجة التعبير المنطقي المعطى `false`:

```php
report_unless($reportingDisabled, $e);

report_unless($reportingDisabled, 'Something went wrong.');
```

<a name="method-request"></a>
#### `request()` {.collection-method}

تُرجع الدالة `request` نسخة [الطلب](/docs/{{version}}/requests) الحالي، أو تجلب قيمة حقل إدخال من الطلب الحالي:

```php
$request = request();

$value = request('key', $default);
```

<a name="method-rescue"></a>
#### `rescue()` {.collection-method}

تنفّذ الدالة `rescue` الدالة المغلقة المعطاة وتلتقط أي استثناءات تحدث أثناء تنفيذها. وتُرسل جميع الاستثناءات الملتقطة إلى [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions)، لكن معالجة الطلب تستمر:

```php
return rescue(function () {
    return $this->method();
});
```

ويمكنك أيضًا تمرير وسيط ثانٍ إلى الدالة `rescue`. يكون هذا الوسيط القيمة «الافتراضية» التي تُرجَع إذا حدث استثناء أثناء تنفيذ الدالة المغلقة:

```php
return rescue(function () {
    return $this->method();
}, false);

return rescue(function () {
    return $this->method();
}, function () {
    return $this->failure();
});
```

ويمكن تمرير الوسيط `report` إلى الدالة `rescue` لتحديد ما إذا كان يجب الإبلاغ عن الاستثناء عبر الدالة `report`:

```php
return rescue(function () {
    return $this->method();
}, report: function (Throwable $throwable) {
    return $throwable instanceof InvalidArgumentException;
});
```

<a name="method-resolve"></a>
#### `resolve()` {.collection-method}

تستخرج الدالة `resolve` نسخة من الصنف أو الواجهة بالاسم المعطى باستخدام [حاوية الخدمات](/docs/{{version}}/container):

```php
$api = resolve('HelpSpot\API');
```

<a name="method-response"></a>
#### `response()` {.collection-method}

تنشئ الدالة `response` نسخة من [الاستجابة](/docs/{{version}}/responses) أو تجلب نسخة من مصنع الاستجابات (response factory):

```php
return response('Hello World', 200, $headers);

return response()->json(['foo' => 'bar'], 200, $headers);
```

<a name="method-retry"></a>
#### `retry()` {.collection-method}

تحاول الدالة `retry` تنفيذ دالة رد النداء المعطاة إلى أن يُبلَغ الحد الأقصى المحدد لعدد المحاولات. فإذا لم ترمِ دالة رد النداء استثناءً، فستُرجَع القيمة التي أرجعتها. وإذا رمت استثناءً، فستُعاد المحاولة تلقائيًا. وإذا تجاوز عدد المحاولات الحد الأقصى، فسيُرمى الاستثناء:

```php
return retry(5, function () {
    // Attempt 5 times while resting 100ms between attempts...
}, 100);
```

كما تقبل مدة الانتظار نسخة من `CarbonInterval`:

```php
use function Illuminate\Support\seconds;

return retry(5, function () {
    // Attempt 5 times while resting 5 seconds between attempts...
}, seconds(5));
```

وإذا أردت أن تحسب يدويًا مدة الانتظار بين المحاولات بالمللي ثانية، فيمكنك تمرير دالة مغلقة وسيطًا ثالثًا إلى الدالة `retry`:

```php
use Exception;

return retry(5, function () {
    // ...
}, function (int $attempt, Exception $exception) {
    return $attempt * 100;
});
```

وللتسهيل، يمكنك تمرير مصفوفة وسيطًا أول إلى الدالة `retry`. تُستخدم هذه المصفوفة لتحديد مدة الانتظار بين المحاولات المتتالية بالمللي ثانية:

```php
return retry([100, 200], function () {
    // Sleep for 100ms on first retry, 200ms on second retry...
});
```

ولإعادة المحاولة في ظروف محددة فقط، يمكنك تمرير دالة مغلقة وسيطًا رابعًا إلى الدالة `retry`:

```php
use App\Exceptions\TemporaryException;
use Exception;

return retry(5, function () {
    // ...
}, 100, function (Exception $exception) {
    return $exception instanceof TemporaryException;
});
```

<a name="method-session"></a>
#### `session()` {.collection-method}

يمكن استخدام الدالة `session` لجلب قيم [الجلسة](/docs/{{version}}/session) أو ضبطها:

```php
$value = session('key');
```

ويمكنك ضبط القيم بتمرير مصفوفة من أزواج المفتاح / القيمة إلى الدالة:

```php
session(['chairs' => 7, 'instruments' => 3]);
```

وتُرجَع نسخة مخزن الجلسة إذا لم تُمرَّر أي قيمة إلى الدالة:

```php
$value = session()->get('key');

session()->put('key', $value);
```

<a name="method-tap"></a>
#### `tap()` {.collection-method}

تقبل الدالة `tap` وسيطين: قيمة `$value` أيًا كانت، ودالة مغلقة. تُمرَّر القيمة `$value` إلى الدالة المغلقة ثم تُرجعها الدالة `tap`. أما القيمة التي تُرجعها الدالة المغلقة فلا أهمية لها:

```php
$user = tap(User::first(), function (User $user) {
    $user->name = 'Taylor';

    $user->save();
});
```

وإذا لم تُمرَّر دالة مغلقة إلى الدالة `tap`، فيمكنك استدعاء أي تابع على القيمة `$value` المعطاة. وستكون القيمة التي يُرجعها التابع الذي تستدعيه هي `$value` دائمًا، بغض النظر عمّا يُرجعه التابع فعليًا في تعريفه. فعلى سبيل المثال، يُرجع التابع `update` في Eloquent عادةً عددًا صحيحًا. ومع ذلك يمكننا إجباره على إرجاع النموذج نفسه بتسلسل استدعاء `update` عبر الدالة `tap`:

```php
$user = tap($user)->update([
    'name' => $name,
    'email' => $email,
]);
```

ولإضافة التابع `tap` إلى صنف، يمكنك إضافة السمة (trait) `Illuminate\Support\Traits\Tappable` إلى الصنف. يقبل التابع `tap` في هذه السمة دالة مغلقة وسيطًا وحيدًا. وتُمرَّر نسخة الكائن نفسها إلى الدالة المغلقة ثم يُرجعها التابع `tap`:

```php
return $user->tap(function (User $user) {
    // ...
});
```

<a name="method-throw-if"></a>
#### `throw_if()` {.collection-method}

ترمي الدالة `throw_if` الاستثناء المعطى إذا كانت نتيجة التعبير المنطقي المعطى `true`:

```php
throw_if(! Auth::user()->isAdmin(), AuthorizationException::class);

throw_if(
    ! Auth::user()->isAdmin(),
    AuthorizationException::class,
    'You are not allowed to access this page.'
);
```

<a name="method-throw-unless"></a>
#### `throw_unless()` {.collection-method}

ترمي الدالة `throw_unless` الاستثناء المعطى إذا كانت نتيجة التعبير المنطقي المعطى `false`:

```php
throw_unless(Auth::user()->isAdmin(), AuthorizationException::class);

throw_unless(
    Auth::user()->isAdmin(),
    AuthorizationException::class,
    'You are not allowed to access this page.'
);
```

<a name="method-today"></a>
#### `today()` {.collection-method}

تنشئ الدالة `today` نسخة جديدة من `Illuminate\Support\Carbon` للتاريخ الحالي:

```php
$today = today();
```

<a name="method-trait-uses-recursive"></a>
#### `trait_uses_recursive()` {.collection-method}

تُرجع الدالة `trait_uses_recursive` جميع السمات (traits) التي تستخدمها سمة معينة:

```php
$traits = trait_uses_recursive(\Illuminate\Notifications\Notifiable::class);
```

<a name="method-transform"></a>
#### `transform()` {.collection-method}

تنفّذ الدالة `transform` دالة مغلقة على قيمة معطاة إذا لم تكن القيمة [فارغة (blank)](#method-blank)، ثم تُرجع القيمة التي أرجعتها الدالة المغلقة:

```php
$callback = function (int $value) {
    return $value * 2;
};

$result = transform(5, $callback);

// 10
```

ويمكن تمرير قيمة افتراضية أو دالة مغلقة وسيطًا ثالثًا إلى الدالة. تُرجَع هذه القيمة إذا كانت القيمة المعطاة فارغة:

```php
$result = transform(null, $callback, 'The value is blank');

// The value is blank
```

<a name="method-validator"></a>
#### `validator()` {.collection-method}

تنشئ الدالة `validator` نسخة جديدة من [المدقّق (validator)](/docs/{{version}}/validation) بالوسائط المعطاة. ويمكنك استخدامها بديلًا عن الواجهة الساكنة `Validator`:

```php
$validator = validator($data, $rules, $messages);
```

<a name="method-value"></a>
#### `value()` {.collection-method}

تُرجع الدالة `value` القيمة التي أُعطيت لها. لكن إذا مرّرت دالة مغلقة إلى الدالة، فستُنفَّذ الدالة المغلقة وتُرجَع القيمة التي أرجعتها:

```php
$result = value(true);

// true

$result = value(function () {
    return false;
});

// false
```

ويمكن تمرير وسائط إضافية إلى الدالة `value`. فإذا كان الوسيط الأول دالة مغلقة، فستُمرَّر المعاملات الإضافية إلى الدالة المغلقة بوصفها وسائط، وإلا فستُتجاهَل:

```php
$result = value(function (string $name) {
    return $name;
}, 'Taylor');

// 'Taylor'
```

<a name="method-view"></a>
#### `view()` {.collection-method}

تجلب الدالة `view` نسخة من [العرض (view)](/docs/{{version}}/views):

```php
return view('auth.login');
```

<a name="method-with"></a>
#### `with()` {.collection-method}

تُرجع الدالة `with` القيمة التي أُعطيت لها. وإذا مُرّرت دالة مغلقة وسيطًا ثانيًا إلى الدالة، فستُنفَّذ الدالة المغلقة وتُرجَع القيمة التي أرجعتها:

```php
$callback = function (mixed $value) {
    return is_numeric($value) ? $value * 2 : 0;
};

$result = with(5, $callback);

// 10

$result = with(null, $callback);

// 0

$result = with(5, null);

// 5
```

<a name="method-when"></a>
#### `when()` {.collection-method}

تُرجع الدالة `when` القيمة التي أُعطيت لها إذا كانت نتيجة الشرط المعطى `true`، وإلا فتُرجَع `null`. وإذا مُرّرت دالة مغلقة وسيطًا ثانيًا إلى الدالة، فستُنفَّذ الدالة المغلقة وتُرجَع القيمة التي أرجعتها:

```php
$value = when(true, 'Hello World');

$value = when(true, fn () => 'Hello World');
```

تفيد الدالة `when` أساسًا في تصيير سمات HTML بصورة مشروطة:

```blade
<div {!! when($condition, 'wire:poll="calculate"') !!}>
    ...
</div>
```

<a name="other-utilities"></a>
## أدوات أخرى

<a name="benchmarking"></a>
### قياس الأداء (Benchmarking)

قد ترغب أحيانًا في اختبار أداء أجزاء معيّنة من تطبيقك بسرعة. في هذه الحالات يمكنك استخدام الصنف المساعد `Benchmark` لقياس عدد المللي ثانية التي تستغرقها دوال رد النداء المعطاة حتى تكتمل:

```php
<?php

use App\Models\User;
use Illuminate\Support\Benchmark;

Benchmark::dd(fn () => User::find(1)); // 0.1 ms

Benchmark::dd([
    'Scenario 1' => fn () => User::count(), // 0.5 ms
    'Scenario 2' => fn () => User::all()->count(), // 20.0 ms
]);
```

تُنفَّذ دوال رد النداء المعطاة افتراضيًا مرة واحدة (تكرار واحد)، وتُعرض مدتها في المتصفح / سطر الأوامر.

ولاستدعاء دالة رد نداء أكثر من مرة، يمكنك تحديد عدد التكرارات التي يجب أن تُستدعى فيها بتمريره وسيطًا ثانيًا إلى التابع. وعند تنفيذ دالة رد النداء أكثر من مرة، يُرجع الصنف `Benchmark` متوسط عدد المللي ثانية التي استغرقها تنفيذ الدالة عبر جميع التكرارات:

```php
Benchmark::dd(fn () => User::count(), iterations: 10); // 0.5 ms
```

وقد ترغب أحيانًا في قياس أداء تنفيذ دالة رد نداء مع الحصول أيضًا على القيمة التي أرجعتها. يُرجع التابع `value` صفًّا (tuple) يحتوي على القيمة التي أرجعتها دالة رد النداء وعدد المللي ثانية التي استغرقها تنفيذها:

```php
[$count, $duration] = Benchmark::value(fn () => User::count());
```

<a name="dates"></a>
### التواريخ والوقت

يتضمن Laravel مكتبة [Carbon](https://carbon.nesbot.com/guide/getting-started/introduction.html)، وهي مكتبة قوية للتعامل مع التواريخ والوقت. ولإنشاء نسخة جديدة من `Carbon` يمكنك استدعاء الدالة `now`. وهذه الدالة متاحة في كل مكان داخل تطبيق Laravel:

```php
$now = now();
```

أو يمكنك إنشاء نسخة جديدة من `Carbon` باستخدام الصنف `Illuminate\Support\Carbon`:

```php
use Illuminate\Support\Carbon;

$now = Carbon::now();
```

كما يضيف Laravel إلى نسخ `Carbon` التابعين `plus` و`minus`، مما يتيح التعامل بسهولة مع تاريخ النسخة ووقتها:

```php
return now()->plus(minutes: 5);
return now()->plus(hours: 8);
return now()->plus(weeks: 4);

return now()->minus(minutes: 5);
return now()->minus(hours: 8);
return now()->minus(weeks: 4);
```

وللاطلاع على شرح وافٍ لمكتبة Carbon وميزاتها، راجع [توثيق Carbon الرسمي](https://carbon.nesbot.com/guide/getting-started/introduction.html).

<a name="interval-functions"></a>
#### دوال الفترات الزمنية

يوفّر Laravel أيضًا الدوال `milliseconds` و`seconds` و`minutes` و`hours` و`days` و`weeks` و`months` و`years`، وهي تُرجع نسخًا من `CarbonInterval` التي توسّع الصنف [DateInterval](https://www.php.net/manual/en/class.dateinterval.php) في PHP. ويمكن استخدام هذه الدوال في أي مكان يقبل فيه Laravel نسخة من `DateInterval`:

```php
use Illuminate\Support\Facades\Cache;

use function Illuminate\Support\{minutes};

Cache::put('metrics', $metrics, minutes(10));
```

<a name="deferred-functions"></a>
### الدوال المؤجلة

تتيح [المهام في قائمة الانتظار](/docs/{{version}}/queues) في Laravel وضع المهام في قائمة انتظار لمعالجتها في الخلفية، لكن قد تكون لديك أحيانًا مهام بسيطة تريد تأجيلها دون إعداد عامل قائمة انتظار طويل التشغيل أو صيانته.

تتيح لك الدوال المؤجلة تأجيل تنفيذ دالة مغلقة إلى ما بعد إرسال استجابة HTTP إلى المستخدم، فيبقى تطبيقك سريعًا وسريع الاستجابة. ولتأجيل تنفيذ دالة مغلقة، مرّرها ببساطة إلى الدالة `Illuminate\Support\defer`:

```php
use App\Services\Metrics;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use function Illuminate\Support\defer;

Route::post('/orders', function (Request $request) {
    // Create order...

    defer(fn () => Metrics::reportOrder($order));

    return $order;
});
```

لا تُنفَّذ الدوال المؤجلة افتراضيًا إلا إذا اكتملت بنجاح استجابة HTTP أو أمر Artisan أو المهمة في قائمة الانتظار التي استُدعيت منها `Illuminate\Support\defer`. وهذا يعني أن الدوال المؤجلة لن تُنفَّذ إذا انتهى الطلب باستجابة HTTP من الفئة `4xx` أو `5xx`. وإذا أردت أن تُنفَّذ دالة مؤجلة دائمًا، فيمكنك تسلسل استدعاء التابع `always` على دالتك المؤجلة:

```php
defer(fn () => Metrics::reportOrder($order))->always();
```

> [!WARNING]
> إذا كان [امتداد Swoole لـPHP](https://www.php.net/manual/en/book.swoole.php) مثبّتًا لديك، فقد تتعارض الدالة `defer` في Laravel مع الدالة العامة `defer` الخاصة بـSwoole، مما يؤدي إلى أخطاء في خادم الويب. تأكد من استدعاء الدالة المساعدة `defer` الخاصة بـLaravel بتحديد مساحة الأسماء (namespace) صراحةً: `use function Illuminate\Support\defer;`

<a name="cancelling-deferred-functions"></a>
#### إلغاء الدوال المؤجلة

إذا احتجت إلى إلغاء دالة مؤجلة قبل تنفيذها، فيمكنك استخدام التابع `forget` لإلغاء الدالة باسمها. ولتسمية دالة مؤجلة، مرّر وسيطًا ثانيًا إلى الدالة `Illuminate\Support\defer`:

```php
defer(fn () => Metrics::report(), 'reportMetrics');

defer()->forget('reportMetrics');
```

<a name="disabling-deferred-functions-in-tests"></a>
#### تعطيل الدوال المؤجلة في الاختبارات

قد يفيد تعطيل الدوال المؤجلة عند كتابة الاختبارات. يمكنك استدعاء `withoutDefer` في اختبارك لتوجيه Laravel إلى استدعاء جميع الدوال المؤجلة فورًا:

```php tab=Pest
test('without defer', function () {
    $this->withoutDefer();

    // ...
});
```

```php tab=PHPUnit
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_without_defer(): void
    {
        $this->withoutDefer();

        // ...
    }
}
```

وإذا أردت تعطيل الدوال المؤجلة في جميع الاختبارات داخل صنف اختبار، فيمكنك استدعاء التابع `withoutDefer` من التابع `setUp` في الصنف الأساسي `TestCase`:

```php
<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void// [tl! add:start]
    {
        parent::setUp();

        $this->withoutDefer();
    }// [tl! add:end]
}
```

<a name="lottery"></a>
### اليانصيب (Lottery)

يمكن استخدام صنف Lottery في Laravel لتنفيذ دوال رد النداء بناءً على مجموعة من الاحتمالات المعطاة. ويفيد ذلك خصوصًا عندما تريد تنفيذ الشيفرة لنسبة مئوية فقط من الطلبات الواردة:

```php
use Illuminate\Support\Lottery;

Lottery::odds(1, 20)
    ->winner(fn () => $user->won())
    ->loser(fn () => $user->lost())
    ->choose();
```

ويمكنك الجمع بين صنف Lottery وميزات Laravel الأخرى. فعلى سبيل المثال، قد تريد الإبلاغ عن نسبة صغيرة فقط من الاستعلامات البطيئة إلى معالج الاستثناءات. ولأن صنف Lottery قابل للاستدعاء (callable)، يمكننا تمرير نسخة منه إلى أي تابع يقبل قيمًا قابلة للاستدعاء:

```php
use Carbon\CarbonInterval;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Lottery;

DB::whenQueryingForLongerThan(
    CarbonInterval::seconds(2),
    Lottery::odds(1, 100)->winner(fn () => report('Querying > 2 seconds.')),
);
```

<a name="testing-lotteries"></a>
#### اختبار Lottery

يوفّر Laravel بعض التوابع البسيطة لاختبار استدعاءات Lottery في تطبيقك بسهولة:

```php
// Lottery will always win...
Lottery::alwaysWin();

// Lottery will always lose...
Lottery::alwaysLose();

// Lottery will win then lose, and finally return to normal behavior...
Lottery::fix([true, false]);

// Lottery will return to normal behavior...
Lottery::determineResultsNormally();
```

<a name="pipeline"></a>
### خط المعالجة (Pipeline)

توفّر الواجهة الساكنة `Pipeline` في Laravel طريقة مريحة لتمرير مُدخل معيّن عبر سلسلة من الأصناف القابلة للاستدعاء (invokable) أو الدوال المغلقة أو القيم القابلة للاستدعاء، بحيث تتاح لكل منها فرصة فحص المُدخل أو تعديله واستدعاء القيمة القابلة للاستدعاء التالية في خط المعالجة:

```php
use Closure;
use App\Models\User;
use Illuminate\Support\Facades\Pipeline;

$user = Pipeline::send($user)
    ->through([
        function (User $user, Closure $next) {
            // ...

            return $next($user);
        },
        function (User $user, Closure $next) {
            // ...

            return $next($user);
        },
    ])
    ->then(fn (User $user) => $user);
```

كما ترى، يُعطى كل صنف قابل للاستدعاء أو دالة مغلقة في خط المعالجة المُدخل ودالة مغلقة `$next`. ويؤدي استدعاء الدالة المغلقة `$next` إلى استدعاء القيمة القابلة للاستدعاء التالية في خط المعالجة. وكما لاحظت على الأرجح، يشبه هذا كثيرًا [البرمجيات الوسيطة (middleware)](/docs/{{version}}/middleware).

وعندما تستدعي آخر قيمة قابلة للاستدعاء في خط المعالجة الدالة المغلقة `$next`، تُستدعى القيمة القابلة للاستدعاء الممرَّرة إلى التابع `then`. وعادةً ما تُرجع هذه القيمة المُدخل المعطى ببساطة. وللتسهيل، إذا أردت ببساطة إرجاع المُدخل بعد معالجته، فيمكنك استخدام التابع `thenReturn`.

وبالطبع، كما ذُكر سابقًا، لست مقيّدًا بتمرير دوال مغلقة إلى خط المعالجة. يمكنك أيضًا تمرير أصناف قابلة للاستدعاء. وإذا مُرّر اسم صنف، فسيُنشأ الصنف عبر [حاوية الخدمات](/docs/{{version}}/container) في Laravel، مما يتيح حقن التبعيات في الصنف القابل للاستدعاء:

```php
$user = Pipeline::send($user)
    ->through([
        GenerateProfilePhoto::class,
        ActivateSubscription::class,
        SendWelcomeEmail::class,
    ])
    ->thenReturn();
```

ويمكن استدعاء التابع `withinTransaction` على خط المعالجة لتغليف جميع خطواته تلقائيًا داخل معاملة (transaction) واحدة في قاعدة البيانات:

```php
$user = Pipeline::send($user)
    ->withinTransaction()
    ->through([
        ProcessOrder::class,
        TransferFunds::class,
        UpdateInventory::class,
    ])
    ->thenReturn();
```

<a name="sleep"></a>
### الانتظار (Sleep)

الصنف `Sleep` في Laravel غلاف خفيف حول الدالتين الأصليتين `sleep` و`usleep` في PHP، يوفّر قابلية أكبر للاختبار، ويعرض في الوقت نفسه واجهة برمجية سهلة على المطوّر للتعامل مع الوقت:

```php
use Illuminate\Support\Sleep;

$waiting = true;

while ($waiting) {
    Sleep::for(1)->second();

    $waiting = /* ... */;
}
```

يوفّر الصنف `Sleep` مجموعة متنوعة من التوابع التي تتيح لك التعامل مع وحدات زمنية مختلفة:

```php
// Return a value after sleeping...
$result = Sleep::for(1)->second()->then(fn () => 1 + 1);

// Sleep while a given value is true...
Sleep::for(1)->second()->while(fn () => shouldKeepSleeping());

// Pause execution for 90 seconds...
Sleep::for(1.5)->minutes();

// Pause execution for 2 seconds...
Sleep::for(2)->seconds();

// Pause execution for 500 milliseconds...
Sleep::for(500)->milliseconds();

// Pause execution for 5,000 microseconds...
Sleep::for(5000)->microseconds();

// Pause execution until a given time...
Sleep::until(now()->plus(minutes: 1));

// Alias of PHP's native "sleep" function...
Sleep::sleep(2);

// Alias of PHP's native "usleep" function...
Sleep::usleep(5000);
```

ولدمج وحدات الوقت بسهولة، يمكنك استخدام التابع `and`:

```php
Sleep::for(1)->second()->and(10)->milliseconds();
```

<a name="testing-sleep"></a>
#### اختبار Sleep

عند اختبار شيفرة تستخدم الصنف `Sleep` أو دوال الانتظار الأصلية في PHP، يتوقف تنفيذ اختبارك مؤقتًا. وكما تتوقع، يجعل هذا مجموعة اختباراتك أبطأ بكثير. فعلى سبيل المثال، تخيّل أنك تختبر الشيفرة التالية:

```php
$waiting = /* ... */;

$seconds = 1;

while ($waiting) {
    Sleep::for($seconds++)->seconds();

    $waiting = /* ... */;
}
```

عادةً سيستغرق اختبار هذه الشيفرة ثانية واحدة _على الأقل_. لحسن الحظ، يتيح لنا الصنف `Sleep` استخدام بديل «وهمي» (fake) للانتظار حتى تبقى مجموعة اختباراتنا سريعة:

```php tab=Pest
it('waits until ready', function () {
    Sleep::fake();

    // ...
});
```

```php tab=PHPUnit
public function test_it_waits_until_ready()
{
    Sleep::fake();

    // ...
}
```

وعند استخدام بديل وهمي للصنف `Sleep`، يُتجاوز التوقف الفعلي عن التنفيذ، مما يجعل الاختبار أسرع بكثير.

وبعد استخدام بديل وهمي للصنف `Sleep`، يمكنك إجراء تأكيدات (assertions) على فترات «الانتظار» المتوقعة التي كان يجب أن تحدث. ولتوضيح ذلك، تخيّل أننا نختبر شيفرة توقف التنفيذ ثلاث مرات، تزداد مدة كل توقف بمقدار ثانية واحدة. وباستخدام التابع `assertSequence` يمكننا التأكد من أن شيفرتنا «انتظرت» المدة الصحيحة مع إبقاء اختبارنا سريعًا:

```php tab=Pest
it('checks if ready three times', function () {
    Sleep::fake();

    // ...

    Sleep::assertSequence([
        Sleep::for(1)->second(),
        Sleep::for(2)->seconds(),
        Sleep::for(3)->seconds(),
    ]);
});
```

```php tab=PHPUnit
public function test_it_checks_if_ready_three_times()
{
    Sleep::fake();

    // ...

    Sleep::assertSequence([
        Sleep::for(1)->second(),
        Sleep::for(2)->seconds(),
        Sleep::for(3)->seconds(),
    ]);
}
```

وبالطبع، يوفّر الصنف `Sleep` مجموعة متنوعة من التأكيدات الأخرى التي يمكنك استخدامها عند الاختبار:

```php
use Carbon\CarbonInterval as Duration;
use Illuminate\Support\Sleep;

// Assert that sleep was called 3 times...
Sleep::assertSleptTimes(3);

// Assert against the duration of sleep...
Sleep::assertSlept(function (Duration $duration): bool {
    return /* ... */;
}, times: 1);

// Assert that the Sleep class was never invoked...
Sleep::assertNeverSlept();

// Assert that, even if Sleep was called, no execution paused occurred...
Sleep::assertInsomniac();
```

وقد يفيد أحيانًا تنفيذ إجراء كلما حدث انتظار وهمي. ولتحقيق ذلك، يمكنك تمرير دالة رد نداء إلى التابع `whenFakingSleep`. في المثال التالي نستخدم [الدوال المساعدة للتحكم في الوقت](/docs/{{version}}/mocking#interacting-with-time) في Laravel لتقديم الوقت فورًا بمقدار مدة كل انتظار:

```php
use Carbon\CarbonInterval as Duration;

$this->freezeTime();

Sleep::fake();

Sleep::whenFakingSleep(function (Duration $duration) {
    // Progress time when faking sleep...
    $this->travel($duration->totalMilliseconds)->milliseconds();
});
```

ولأن تقديم الوقت حاجة شائعة، يقبل التابع `fake` الوسيط `syncWithCarbon` للإبقاء على Carbon متزامنًا عند الانتظار داخل الاختبار:

```php
Sleep::fake(syncWithCarbon: true);

$start = now();

Sleep::for(1)->second();

$start->diffForHumans(); // 1 second ago
```

يستخدم Laravel الصنف `Sleep` داخليًا كلما أوقف التنفيذ مؤقتًا. فعلى سبيل المثال، تستخدم الدالة المساعدة [retry](#method-retry) الصنف `Sleep` عند الانتظار، مما يحسّن قابلية الاختبار عند استخدامها.

<a name="timebox"></a>
### Timebox

يضمن الصنف `Timebox` في Laravel أن تستغرق دالة رد النداء المعطاة دائمًا مدة ثابتة من الوقت لتنفيذها، حتى لو اكتمل تنفيذها الفعلي أبكر من ذلك. ويفيد هذا خصوصًا في العمليات التشفيرية وفحوص مصادقة المستخدمين، حيث قد يستغل المهاجمون التفاوت في زمن التنفيذ لاستنتاج معلومات حساسة.

وإذا تجاوز التنفيذ المدة الثابتة، فلا يكون لـ`Timebox` أي أثر. ويعود إلى المطوّر اختيار مدة ثابتة طويلة بما يكفي لتغطية أسوأ الحالات.

يقبل التابع `call` دالة مغلقة وحدًّا زمنيًا بالميكروثانية، ثم ينفّذ الدالة المغلقة وينتظر حتى انقضاء الحد الزمني:

```php
use Illuminate\Support\Timebox;

(new Timebox)->call(function ($timebox) {
    // ...
}, microseconds: 10000);
```

وإذا رُمي استثناء داخل الدالة المغلقة، فسيحترم هذا الصنف التأخير المحدد ويعيد رمي الاستثناء بعد انقضائه.

<a name="uri"></a>
### URI

يوفّر الصنف `Uri` في Laravel واجهة مريحة وسلسة (fluent) لإنشاء معرّفات URI والتعامل معها. ويغلّف هذا الصنف الوظائف التي توفّرها حزمة League URI الأساسية، ويتكامل بسلاسة مع نظام التوجيه في Laravel.

يمكنك إنشاء نسخة من `Uri` بسهولة باستخدام توابع ساكنة (static):

```php
use App\Http\Controllers\UserController;
use App\Http\Controllers\InvokableController;
use Illuminate\Support\Uri;

// Generate a URI instance from the given string...
$uri = Uri::of('https://example.com/path');

// Generate URI instances to paths, named routes, or controller actions...
$uri = Uri::to('/dashboard');
$uri = Uri::route('users.show', ['user' => 1]);
$uri = Uri::signedRoute('users.show', ['user' => 1]);
$uri = Uri::temporarySignedRoute('user.index', now()->plus(minutes: 5));
$uri = Uri::action([UserController::class, 'index']);
$uri = Uri::action(InvokableController::class);

// Generate a URI instance from the current request URL...
$uri = $request->uri();
```

وبعد أن تحصل على نسخة URI، يمكنك تعديلها بصورة سلسة:

```php
$uri = Uri::of('https://example.com')
    ->withScheme('http')
    ->withHost('test.com')
    ->withPort(8000)
    ->withPath('/users')
    ->withQuery(['page' => 2])
    ->withFragment('section-1');
```

<a name="inspecting-uris"></a>
#### فحص معرّفات URI

يتيح لك الصنف `Uri` أيضًا فحص المكوّنات المختلفة لمعرّف URI الأساسي بسهولة:

```php
$origin = $uri->origin();
$scheme = $uri->scheme();
$authority = $uri->authority();
$host = $uri->host();
$port = $uri->port();
$path = $uri->path();
$segments = $uri->pathSegments();
$query = $uri->query();
$fragment = $uri->fragment();
```

<a name="manipulating-query-strings"></a>
#### التعامل مع سلاسل الاستعلام

يوفّر الصنف `Uri` عدة توابع يمكن استخدامها للتعامل مع سلسلة الاستعلام (query string) في معرّف URI. يمكن استخدام التابع `withQuery` لدمج معاملات إضافية لسلسلة الاستعلام في سلسلة الاستعلام الحالية:

```php
$uri = $uri->withQuery(['sort' => 'name']);
```

ويمكن استخدام التابع `withQueryIfMissing` لدمج معاملات إضافية لسلسلة الاستعلام في سلسلة الاستعلام الحالية إذا لم تكن المفاتيح المعطاة موجودة فيها أصلًا:

```php
$uri = $uri->withQueryIfMissing(['page' => 1]);
```

ويمكن استخدام التابع `replaceQuery` لاستبدال سلسلة الاستعلام الحالية بالكامل بسلسلة جديدة:

```php
$uri = $uri->replaceQuery(['page' => 1]);
```

ويمكن استخدام التابع `pushOntoQuery` لدفع معاملات إضافية إلى معامل في سلسلة الاستعلام قيمته مصفوفة:

```php
$uri = $uri->pushOntoQuery('filter', ['active', 'pending']);
```

ويمكن استخدام التابع `withoutQuery` لإزالة معاملات من سلسلة الاستعلام:

```php
$uri = $uri->withoutQuery(['page']);
```

<a name="generating-responses-from-uris"></a>
#### توليد الاستجابات من معرّفات URI

يمكن استخدام التابع `redirect` لتوليد نسخة من `RedirectResponse` تشير إلى معرّف URI المعطى:

```php
$uri = Uri::of('https://example.com');

return $uri->redirect();
```

أو يمكنك ببساطة إرجاع نسخة `Uri` من مسار أو إجراء متحكّم، فيولّد ذلك تلقائيًا استجابة إعادة توجيه إلى معرّف URI المُرجَع:

```php
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Uri;

Route::get('/redirect', function () {
    return Uri::to('/index')
        ->withQuery(['sort' => 'name']);
});
```
