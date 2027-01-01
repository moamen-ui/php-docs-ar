# الدوال المساعدة

- [مقدمة](#introduction)
- [الدوال المتاحة](#available-methods)
- [أدوات أخرى](#other-utilities)
    - [Benchmarking](#benchmarking)
    - [التواريخ والوقت](#dates)
    - [الدوال المؤجلة](#deferred-functions)
    - [Lottery](#lottery)
    - [Pipeline](#pipeline)
    - [Sleep](#sleep)
    - [Timebox](#timebox)
    - [URI](#uri)

<a name="introduction"></a>
## مقدمة

يتضمن Laravel مجموعة متنوعة من دوال (function) PHP المساعدة العامة. يستخدم الإطار نفسه كثيرًا من هذه الدوال، ومع ذلك يمكنك استخدامها في تطبيقاتك الخاصة إذا وجدتها مناسبة.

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
### المسارات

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
### الـ URLs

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

تحدد الدالة `Arr::accessible` ما إذا كانت القيمة المعطاة قابلة للوصول بوصفها مصفوفة (array):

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

تضيف الدالة `Arr::add` زوج مفتاح / قيمة إلى المصفوفة (array) إذا لم يكن المفتاح المعطى موجودًا فيها أو كانت قيمته `null`:

```php
use Illuminate\Support\Arr;

$array = Arr::add(['name' => 'Desk'], 'price', 100);

// ['name' => 'Desk', 'price' => 100]

$array = Arr::add(['name' => 'Desk', 'price' => null], 'price', 100);

// ['name' => 'Desk', 'price' => 100]
```

<a name="method-array-array"></a>
#### `Arr::array()` {.collection-method}

تجلب الدالة `Arr::array` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما تفعل [Arr::get()](#method-array-get)، لكنها ترمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `array`:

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

تجلب الدالة `Arr::boolean` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما تفعل [Arr::get()](#method-array-get)، لكنها ترمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `boolean`:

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

تدمج الدالة `Arr::collapse` مصفوفة (array) من المصفوفات أو الـ collections في مصفوفة واحدة:

```php
use Illuminate\Support\Arr;

$array = Arr::collapse([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);

// [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

<a name="method-array-crossjoin"></a>
#### `Arr::crossJoin()` {.collection-method}

تنفّذ الدالة `Arr::crossJoin` ضمًّا متقاطعًا للمصفوفات (array) المعطاة، فتُرجع جداءً ديكارتيًا يضم جميع التبديلات الممكنة:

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

تُرجع الدالة `Arr::divide` مصفوفتين (array): إحداهما تحتوي على مفاتيح المصفوفة المعطاة والأخرى على قيمها:

```php
use Illuminate\Support\Arr;

[$keys, $values] = Arr::divide(['name' => 'Desk']);

// $keys: ['name']

// $values: ['Desk']
```

<a name="method-array-dot"></a>
#### `Arr::dot()` {.collection-method}

تسطّح الدالة `Arr::dot` مصفوفة (array) متعددة الأبعاد إلى مصفوفة من مستوى واحد تستخدم صيغة النقاط (dot notation) للدلالة على العمق:

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

$flattened = Arr::dot($array);

// ['products.desk.price' => 100]
```

<a name="method-array-every"></a>
#### `Arr::every()` {.collection-method}

تتحقق الدالة `Arr::every` من أن جميع قيم المصفوفة (array) تجتاز اختبار صحة معيّنًا:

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

تزيل الدالة `Arr::except` أزواج المفتاح / القيمة المعطاة من المصفوفة (array):

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100];

$filtered = Arr::except($array, ['price']);

// ['name' => 'Desk']
```

<a name="method-array-except-values"></a>
#### `Arr::exceptValues()` {.collection-method}

تزيل الدالة `Arr::exceptValues` القيم المحددة من المصفوفة (array):

```php
use Illuminate\Support\Arr;

$array = ['foo', 'bar', 'baz', 'qux'];

$filtered = Arr::exceptValues($array, ['foo', 'baz']);

// ['bar', 'qux']
```

يمكنك أيضًا تمرير `true` إلى الوسيط `strict` لاستخدام مقارنة صارمة للأنواع (type) عند التصفية:

```php
use Illuminate\Support\Arr;

$array = [1, '1', 2, '2'];

$filtered = Arr::exceptValues($array, [1, 2], strict: true);

// ['1', '2']
```

<a name="method-array-exists"></a>
#### `Arr::exists()` {.collection-method}

تتحقق الدالة `Arr::exists` من وجود المفتاح المعطى في المصفوفة (array) المقدّمة:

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

تُرجع الدالة `Arr::first` أول عنصر في المصفوفة (array) يجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [100, 200, 300];

$first = Arr::first($array, function (int $value, int $key) {
    return $value >= 150;
});

// 200
```

يمكنك أيضًا تمرير قيمة افتراضية معاملًا (parameter) ثالثًا إلى الدالة. تُرجَع هذه القيمة إذا لم تجتز أي قيمة اختبار الصحة:

```php
use Illuminate\Support\Arr;

$first = Arr::first($array, $callback, $default);
```

<a name="method-array-flatten"></a>
#### `Arr::flatten()` {.collection-method}

تسطّح الدالة `Arr::flatten` مصفوفة (array) متعددة الأبعاد إلى مصفوفة من مستوى واحد:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Joe', 'languages' => ['PHP', 'Ruby']];

$flattened = Arr::flatten($array);

// ['Joe', 'PHP', 'Ruby']
```

<a name="method-array-float"></a>
#### `Arr::float()` {.collection-method}

تجلب الدالة `Arr::float` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما تفعل [Arr::get()](#method-array-get)، لكنها ترمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `float`:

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

تزيل الدالة `Arr::forget` زوج مفتاح / قيمة معيّنًا من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation):

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

Arr::forget($array, 'products.desk');

// ['products' => []]
```

<a name="method-array-from"></a>
#### `Arr::from()` {.collection-method}

تحوّل الدالة `Arr::from` أنواعًا (type) متعددة من المدخلات إلى مصفوفة (array) PHP عادية. تدعم مجموعة من أنواع المدخلات، منها المصفوفات والكائنات (object) وعدة واجهات (interface) شائعة في Laravel مثل `Arrayable` و`Enumerable` و`Jsonable` و`JsonSerializable`. وتتعامل كذلك مع نسخ `Traversable` و`WeakMap`:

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

تجلب الدالة `Arr::get` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation):

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

$price = Arr::get($array, 'products.desk.price');

// 100
```

تقبل الدالة `Arr::get` أيضًا قيمة افتراضية تُرجَع إذا لم يكن المفتاح المحدد موجودًا في المصفوفة:

```php
use Illuminate\Support\Arr;

$discount = Arr::get($array, 'products.desk.discount', 0);

// 0
```

<a name="method-array-has"></a>
#### `Arr::has()` {.collection-method}

تتحقق الدالة `Arr::has` من وجود عنصر معيّن أو عدة عناصر في المصفوفة (array) باستخدام صيغة النقاط (dot notation):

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

تحدد الدالة `Arr::hasAll` ما إذا كانت جميع المفاتيح المحددة موجودة في المصفوفة (array) المعطاة باستخدام صيغة النقاط (dot notation):

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Taylor', 'language' => 'PHP'];

Arr::hasAll($array, ['name']); // true
Arr::hasAll($array, ['name', 'language']); // true
Arr::hasAll($array, ['name', 'IDE']); // false
```

<a name="method-array-hasany"></a>
#### `Arr::hasAny()` {.collection-method}

تتحقق الدالة `Arr::hasAny` من وجود أي عنصر من مجموعة معطاة في المصفوفة (array) باستخدام صيغة النقاط (dot notation):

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

تجلب الدالة `Arr::integer` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما تفعل [Arr::get()](#method-array-get)، لكنها ترمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `int`:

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

تُرجع الدالة `Arr::isAssoc` القيمة `true` إذا كانت المصفوفة (array) المعطاة مصفوفة ترابطية (associative array). تُعدّ المصفوفة ترابطية إذا لم تكن مفاتيحها أعدادًا متسلسلة تبدأ من الصفر:

```php
use Illuminate\Support\Arr;

$isAssoc = Arr::isAssoc(['product' => ['name' => 'Desk', 'price' => 100]]);

// true

$isAssoc = Arr::isAssoc([1, 2, 3]);

// false
```

<a name="method-array-islist"></a>
#### `Arr::isList()` {.collection-method}

تُرجع الدالة `Arr::isList` القيمة `true` إذا كانت مفاتيح المصفوفة (array) المعطاة أعدادًا صحيحة (integer) متسلسلة تبدأ من الصفر:

```php
use Illuminate\Support\Arr;

$isList = Arr::isList(['foo', 'bar', 'baz']);

// true

$isList = Arr::isList(['product' => ['name' => 'Desk', 'price' => 100]]);

// false
```

<a name="method-array-join"></a>
#### `Arr::join()` {.collection-method}

تضم الدالة `Arr::join` عناصر المصفوفة (array) بسلسلة نصية (string). وباستخدام الوسيط (argument) الثالث للدالة يمكنك أيضًا تحديد السلسلة الفاصلة التي تسبق العنصر الأخير في المصفوفة:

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

تفهرس الدالة `Arr::keyBy` المصفوفة (array) بالمفتاح المعطى. وإذا كان لعدة عناصر المفتاح نفسه، فلن يظهر في المصفوفة الجديدة سوى العنصر الأخير:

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

تُرجع الدالة `Arr::last` آخر عنصر في المصفوفة (array) يجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [100, 200, 300, 110];

$last = Arr::last($array, function (int $value, int $key) {
    return $value >= 150;
});

// 300
```

يمكنك تمرير قيمة افتراضية وسيطًا (argument) ثالثًا إلى الدالة. تُرجَع هذه القيمة إذا لم تجتز أي قيمة اختبار الصحة:

```php
use Illuminate\Support\Arr;

$last = Arr::last($array, $callback, $default);
```

<a name="method-array-map"></a>
#### `Arr::map()` {.collection-method}

تمرّ الدالة `Arr::map` على عناصر المصفوفة (array) وتمرّر كل قيمة ومفتاحها إلى الـ callback المعطى. وتُستبدل قيمة العنصر بالقيمة التي يُرجعها الـ callback:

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

تمرّ الدالة `Arr::mapSpread` على المصفوفة (array) وتمرّر قيم كل عنصر متداخل (nested) إلى الـ closure المعطى. ويمكن للـ closure تعديل العنصر وإرجاعه، فتتكوّن بذلك مصفوفة جديدة من العناصر المعدّلة:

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

تمرّ الدالة `Arr::mapWithKeys` على المصفوفة (array) وتمرّر كل قيمة إلى الـ callback المعطى. ويجب أن يُرجع الـ callback مصفوفة ترابطية (associative array) تحتوي على زوج مفتاح / قيمة واحد:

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

تُرجع الدالة `Arr::only` أزواج المفتاح / القيمة المحددة فقط من المصفوفة (array) المعطاة:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100, 'orders' => 10];

$slice = Arr::only($array, ['name', 'price']);

// ['name' => 'Desk', 'price' => 100]
```

<a name="method-array-only-values"></a>
#### `Arr::onlyValues()` {.collection-method}

تُرجع الدالة `Arr::onlyValues` القيم المحددة فقط من المصفوفة (array):

```php
use Illuminate\Support\Arr;

$array = ['foo', 'bar', 'baz', 'qux'];

$filtered = Arr::onlyValues($array, ['foo', 'baz']);

// ['foo', 'baz']
```

يمكنك أيضًا تمرير `true` إلى الوسيط `strict` لاستخدام مقارنة صارمة للأنواع (type) عند التصفية:

```php
use Illuminate\Support\Arr;

$array = [1, '1', 2, '2'];

$filtered = Arr::onlyValues($array, [1, 2], strict: true);

// [1, 2]
```

<a name="method-array-partition"></a>
#### `Arr::partition()` {.collection-method}

يمكن الجمع بين الدالة `Arr::partition` وتفكيك المصفوفات (array destructuring) في PHP لفصل العناصر التي تجتاز اختبار صحة معيّنًا عن التي لا تجتازه:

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

تجلب الدالة `Arr::pluck` جميع القيم المرتبطة بمفتاح معيّن من المصفوفة (array):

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

تضع الدالة `Arr::prepend` عنصرًا في بداية المصفوفة (array):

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

تضيف الدالة `Arr::prependKeysWith` البادئة المعطاة إلى بداية أسماء جميع مفاتيح المصفوفة الترابطية (associative array):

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

تُرجع الدالة `Arr::pull` زوج مفتاح / قيمة من المصفوفة (array) وتزيله منها:

```php
use Illuminate\Support\Arr;

$array = ['name' => 'Desk', 'price' => 100];

$name = Arr::pull($array, 'name');

// $name: Desk

// $array: ['price' => 100]
```

يمكنك تمرير قيمة افتراضية وسيطًا (argument) ثالثًا إلى الدالة. تُرجَع هذه القيمة إذا لم يكن المفتاح موجودًا:

```php
use Illuminate\Support\Arr;

$value = Arr::pull($array, $key, $default);
```

<a name="method-array-push"></a>
#### `Arr::push()` {.collection-method}

تدفع الدالة `Arr::push` عنصرًا إلى مصفوفة (array) باستخدام صيغة النقاط (dot notation). وإذا لم تكن هناك مصفوفة عند المفتاح المعطى، فستُنشأ:

```php
use Illuminate\Support\Arr;

$array = [];

Arr::push($array, 'office.furniture', 'Desk');

// $array: ['office' => ['furniture' => ['Desk']]]
```

<a name="method-array-query"></a>
#### `Arr::query()` {.collection-method}

تحوّل الدالة `Arr::query` المصفوفة (array) إلى الـ query string:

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

تُرجع الدالة `Arr::random` قيمة عشوائية من المصفوفة (array):

```php
use Illuminate\Support\Arr;

$array = [1, 2, 3, 4, 5];

$random = Arr::random($array);

// 4 - (retrieved randomly)
```

ويمكنك أيضًا تحديد عدد العناصر المراد إرجاعها وسيطًا (argument) ثانيًا اختياريًا. لاحظ أن تمرير هذا الوسيط يُرجع مصفوفة حتى لو كنت تريد عنصرًا واحدًا فقط:

```php
use Illuminate\Support\Arr;

$items = Arr::random($array, 2);

// [2, 5] - (retrieved randomly)
```

<a name="method-array-reject"></a>
#### `Arr::reject()` {.collection-method}

تزيل الدالة `Arr::reject` عناصر من المصفوفة (array) باستخدام الـ closure المعطى:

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

تختار الدالة `Arr::select` مصفوفة (array) من القيم من داخل مصفوفة:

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

تضبط الدالة `Arr::set` قيمة داخل مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation):

```php
use Illuminate\Support\Arr;

$array = ['products' => ['desk' => ['price' => 100]]];

Arr::set($array, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 200]]]
```

<a name="method-array-shuffle"></a>
#### `Arr::shuffle()` {.collection-method}

تخلط الدالة `Arr::shuffle` عناصر المصفوفة (array) عشوائيًا:

```php
use Illuminate\Support\Arr;

$array = Arr::shuffle([1, 2, 3, 4, 5]);

// [3, 2, 5, 1, 4] - (generated randomly)
```

<a name="method-array-sole"></a>
#### `Arr::sole()` {.collection-method}

تجلب الدالة `Arr::sole` قيمة وحيدة من المصفوفة (array) باستخدام الـ closure المعطى. وإذا طابقت أكثر من قيمة في المصفوفة اختبار الصحة المعطى، فسيُرمى الاستثناء (exception) `Illuminate\Support\MultipleItemsFoundException`. وإذا لم تطابقه أي قيمة، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$value = Arr::sole($array, fn (string $value) => $value === 'Desk');

// 'Desk'
```

<a name="method-array-some"></a>
#### `Arr::some()` {.collection-method}

تتحقق الدالة `Arr::some` من أن قيمة واحدة على الأقل في المصفوفة (array) تجتاز اختبار صحة معيّنًا:

```php
use Illuminate\Support\Arr;

$array = [1, 2, 3];

Arr::some($array, fn ($i) => $i > 2);

// true
```

<a name="method-array-sort"></a>
#### `Arr::sort()` {.collection-method}

ترتّب الدالة `Arr::sort` المصفوفة (array) حسب قيمها:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$sorted = Arr::sort($array);

// ['Chair', 'Desk', 'Table']
```

ويمكنك أيضًا ترتيب المصفوفة حسب نتائج الـ closure المعطى:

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

ترتّب الدالة `Arr::sortDesc` المصفوفة (array) تنازليًا حسب قيمها:

```php
use Illuminate\Support\Arr;

$array = ['Desk', 'Table', 'Chair'];

$sorted = Arr::sortDesc($array);

// ['Table', 'Desk', 'Chair']
```

ويمكنك أيضًا ترتيب المصفوفة حسب نتائج الـ closure المعطى:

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

ترتّب الدالة `Arr::sortRecursive` المصفوفة (array) بصورة تعاودية باستخدام الدالة `sort` للمصفوفات الفرعية المفهرسة بأعداد، والدالة `ksort` للمصفوفات الفرعية الترابطية:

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

وإذا أردت أن تُرتَّب النتائج تنازليًا، فيمكنك استخدام الدالة `Arr::sortRecursiveDesc`.

```php
$sorted = Arr::sortRecursiveDesc($array);
```

<a name="method-array-string"></a>
#### `Arr::string()` {.collection-method}

تجلب الدالة `Arr::string` قيمة من مصفوفة (array) متداخلة (nested) بعمق باستخدام صيغة النقاط (dot notation) تمامًا كما تفعل [Arr::get()](#method-array-get)، لكنها ترمي `InvalidArgumentException` إذا لم تكن القيمة المطلوبة من النوع `string`:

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

تُرجع الدالة `Arr::take` مصفوفة (array) جديدة تحتوي على العدد المحدد من العناصر:

```php
use Illuminate\Support\Arr;

$array = [0, 1, 2, 3, 4, 5];

$chunk = Arr::take($array, 3);

// [0, 1, 2]
```

ويمكنك أيضًا تمرير عدد صحيح (integer) سالب لأخذ العدد المحدد من العناصر من نهاية المصفوفة:

```php
$array = [0, 1, 2, 3, 4, 5];

$chunk = Arr::take($array, -2);

// [4, 5]
```

<a name="method-array-to-css-classes"></a>
#### `Arr::toCssClasses()` {.collection-method}

تبني الدالة `Arr::toCssClasses` سلسلة نصية (string) من أصناف (class) CSS بصورة مشروطة. تقبل الدالة (function) مصفوفة (array) من الأصناف، يحتوي مفتاح العنصر فيها على الصنف أو الأصناف التي تريد إضافتها، وتكون قيمته تعبيرًا (expression) منطقيًا. وإذا كان مفتاح العنصر عددًا، فسيُضمَّن دائمًا في قائمة الأصناف المصيَّرة:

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

تبني الدالة `Arr::toCssStyles` سلسلة نصية (string) من أنماط CSS بصورة مشروطة. تقبل الدالة (function) مصفوفة (array) من تصريحات CSS، يحتوي مفتاح العنصر فيها على تصريح CSS الذي تريد إضافته، وتكون قيمته تعبيرًا (expression) منطقيًا. وإذا كان مفتاح العنصر عددًا، فسيُضمَّن دائمًا في سلسلة أنماط CSS النصية الناتجة:

```php
use Illuminate\Support\Arr;

$hasColor = true;

$array = ['background-color: blue', 'color: blue' => $hasColor];

$classes = Arr::toCssStyles($array);

/*
    'background-color: blue; color: blue;'
*/
```

تعتمد على هذه الدالة ميزة Laravel التي تتيح [دمج الأصناف (class) مع حقيبة سمات (attribute) الـ Blade component](/docs/{{version}}/blade#conditionally-merge-classes)، وكذلك [الـ Blade directive](/docs/{{version}}/blade#conditional-classes) المسمى `@class`.

<a name="method-array-undot"></a>
#### `Arr::undot()` {.collection-method}

توسّع الدالة `Arr::undot` مصفوفة (array) أحادية البعد تستخدم صيغة النقاط (dot notation) إلى مصفوفة متعددة الأبعاد:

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

تصفّي الدالة `Arr::where` المصفوفة (array) باستخدام الـ closure المعطى:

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

تزيل الدالة `Arr::whereNotNull` جميع قيم `null` من المصفوفة (array) المعطاة:

```php
use Illuminate\Support\Arr;

$array = [0, null];

$filtered = Arr::whereNotNull($array);

// [0 => 0]
```

<a name="method-array-wrap"></a>
#### `Arr::wrap()` {.collection-method}

تلفّ الدالة `Arr::wrap` القيمة المعطاة داخل مصفوفة (array). وإذا كانت القيمة المعطاة مصفوفة أصلًا فستُرجَع دون تعديل:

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

تضبط الدالة `data_fill` قيمة مفقودة داخل مصفوفة (array) أو كائن (object) متداخل (nested) باستخدام صيغة النقاط (dot notation):

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_fill($data, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 100]]]

data_fill($data, 'products.desk.discount', 10);

// ['products' => ['desk' => ['price' => 100, 'discount' => 10]]]
```

تقبل هذه الدالة (function) أيضًا علامات النجمة بوصفها محارف بديلة (wildcard) وتملأ الهدف وفقًا لذلك:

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

تجلب الدالة `data_get` قيمة من مصفوفة (array) أو كائن (object) متداخل (nested) باستخدام صيغة النقاط (dot notation):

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

وتقبل الدالة (function) كذلك محارف بديلة (wildcard) على شكل علامات نجمة، يمكنها استهداف أي مفتاح في المصفوفة أو الكائن:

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

تضبط الدالة `data_set` قيمة داخل مصفوفة (array) أو كائن (object) متداخل (nested) باستخدام صيغة النقاط (dot notation):

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_set($data, 'products.desk.price', 200);

// ['products' => ['desk' => ['price' => 200]]]
```

تقبل هذه الدالة (function) أيضًا محارف بديلة (wildcard) على شكل علامات نجمة وتضبط القيم على الهدف وفقًا لذلك:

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

افتراضيًا تُستبدل أي قيم موجودة. وإذا أردت ضبط القيمة فقط عندما لا تكون موجودة، فيمكنك تمرير `false` وسيطًا (argument) رابعًا إلى الدالة:

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_set($data, 'products.desk.price', 200, overwrite: false);

// ['products' => ['desk' => ['price' => 100]]]
```

<a name="method-data-forget"></a>
#### `data_forget()` {.collection-method}

تزيل الدالة `data_forget` قيمة من داخل مصفوفة (array) أو كائن (object) متداخل (nested) باستخدام صيغة النقاط (dot notation):

```php
$data = ['products' => ['desk' => ['price' => 100]]];

data_forget($data, 'products.desk.price');

// ['products' => ['desk' => []]]
```

تقبل هذه الدالة (function) أيضًا محارف بديلة (wildcard) على شكل علامات نجمة وتزيل القيم من الهدف وفقًا لذلك:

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

تُرجع الدالة `head` أول عنصر في المصفوفة (array) المعطاة. وإذا كانت المصفوفة فارغة، فستُرجَع القيمة `false`:

```php
$array = [100, 200, 300];

$first = head($array);

// 100
```

<a name="method-last"></a>
#### `last()` {.collection-method}

تُرجع الدالة `last` آخر عنصر في المصفوفة (array) المعطاة. وإذا كانت المصفوفة فارغة، فستُرجَع القيمة `false`:

```php
$array = [100, 200, 300];

$last = last($array);

// 300
```

<a name="numbers"></a>
## الأعداد

<a name="method-number-abbreviate"></a>
#### `Number::abbreviate()` {.collection-method}

تُرجع الدالة `Number::abbreviate` الصيغة المقروءة للإنسان للقيمة العددية المقدّمة، مع اختصار للوحدات:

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

تضمن الدالة `Number::clamp` بقاء العدد المعطى ضمن نطاق محدد. فإذا كان العدد أقل من الحد الأدنى، تُرجَع قيمة الحد الأدنى. وإذا كان أكبر من الحد الأقصى، تُرجَع قيمة الحد الأقصى:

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

تُرجع الدالة `Number::currency` تمثيل القيمة المعطاة بوصفها عملة، في صورة سلسلة نصية (string):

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

تُرجع الدالة `Number::defaultCurrency` العملة الافتراضية التي يستخدمها الصنف `Number`:

```php
use Illuminate\Support\Number;

$currency = Number::defaultCurrency();

// USD
```

<a name="method-default-locale"></a>
#### `Number::defaultLocale()` {.collection-method}

تُرجع الدالة `Number::defaultLocale` اللغة المحلية (locale) الافتراضية التي يستخدمها الصنف `Number`:

```php
use Illuminate\Support\Number;

$locale = Number::defaultLocale();

// en
```

<a name="method-number-file-size"></a>
#### `Number::fileSize()` {.collection-method}

تُرجع الدالة `Number::fileSize` تمثيل حجم الملف لقيمة البايتات المعطاة في صورة سلسلة نصية (string):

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

تُرجع الدالة `Number::forHumans` الصيغة المقروءة للإنسان للقيمة العددية المقدّمة:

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

تنسّق الدالة `Number::format` العدد المعطى في سلسلة نصية (string) خاصة باللغة المحلية (locale):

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

تُرجع الدالة `Number::ordinal` التمثيل الترتيبي للعدد:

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

تنشئ الدالة `Number::pairs` مصفوفة (array) من أزواج الأعداد (نطاقات فرعية) استنادًا إلى نطاق محدد وقيمة خطوة. تفيد هذه الدالة (function) في تقسيم نطاق كبير من الأعداد إلى نطاقات فرعية أصغر يسهل التعامل معها، كما في الـ pagination أو تنفيذ المهام في batches. تُرجع الدالة `pairs` مصفوفة من المصفوفات، تمثل كل مصفوفة داخلية زوجًا (نطاقًا فرعيًا) من الأعداد:

```php
use Illuminate\Support\Number;

$result = Number::pairs(25, 10);

// [[0, 9], [10, 19], [20, 25]]

$result = Number::pairs(25, 10, offset: 0);

// [[0, 10], [10, 20], [20, 25]]
```

<a name="method-number-parse"></a>
#### `Number::parse()` {.collection-method}

تحلّل الدالة `Number::parse` سلسلة نصية (string) عددية مكتوبة وفق لغة محلية (locale) باستخدام `NumberFormatter` في PHP:

```php
use Illuminate\Support\Number;

$result = Number::parse('10,123', locale: 'en');

// 10123.0

$result = Number::parse('10,123', locale: 'fr');

// 10.123
```

<a name="method-number-parse-int"></a>
#### `Number::parseInt()` {.collection-method}

تحلّل الدالة `Number::parseInt` سلسلة نصية (string) إلى عدد صحيح (integer) وفق اللغة المحلية (locale) المحددة:

```php
use Illuminate\Support\Number;

$result = Number::parseInt('10.123');

// (int) 10

$result = Number::parseInt('10,123', locale: 'fr');

// (int) 10
```

<a name="method-number-parse-float"></a>
#### `Number::parseFloat()` {.collection-method}

تحلّل الدالة `Number::parseFloat` سلسلة نصية (string) إلى عدد عشري (float) وفق اللغة المحلية (locale) المحددة:

```php
use Illuminate\Support\Number;

$result = Number::parseFloat('10');

// (float) 10.0

$result = Number::parseFloat('10', locale: 'fr');

// (float) 10.0
```

<a name="method-number-percentage"></a>
#### `Number::percentage()` {.collection-method}

تُرجع الدالة `Number::percentage` التمثيل المئوي للقيمة المعطاة في صورة سلسلة نصية (string):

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

تحوّل الدالة `Number::spell` العدد المعطى إلى سلسلة نصية (string) من الكلمات:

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

تُرجع الدالة `Number::spellOrdinal` التمثيل الترتيبي للعدد في صورة سلسلة نصية (string) من الكلمات:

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

تزيل الدالة `Number::trim` أي أصفار زائدة في آخر العدد المعطى بعد الفاصلة العشرية:

```php
use Illuminate\Support\Number;

$number = Number::trim(12.0);

// 12

$number = Number::trim(12.30);

// 12.3
```

<a name="method-number-use-locale"></a>
#### `Number::useLocale()` {.collection-method}

تضبط الدالة `Number::useLocale` اللغة المحلية (locale) الافتراضية للأعداد على المستوى العام، مما يؤثر في طريقة تنسيق الأعداد والعملات عند الاستدعاءات اللاحقة لدوال الصنف `Number`:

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

تنفّذ الدالة `Number::withLocale` الـ closure المعطى باستخدام اللغة المحلية (locale) المحددة، ثم تستعيد اللغة المحلية الأصلية بعد انتهاء تنفيذ الـ callback:

```php
use Illuminate\Support\Number;

$number = Number::withLocale('de', function () {
    return Number::format(1500);
});
```

<a name="method-number-use-currency"></a>
#### `Number::useCurrency()` {.collection-method}

تضبط الدالة `Number::useCurrency` عملة الأعداد الافتراضية على المستوى العام، مما يؤثر في طريقة تنسيق العملة عند الاستدعاءات اللاحقة لدوال الصنف `Number`:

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

تنفّذ الدالة `Number::withCurrency` الـ closure المعطى باستخدام العملة المحددة، ثم تستعيد العملة الأصلية بعد انتهاء تنفيذ الـ callback:

```php
use Illuminate\Support\Number;

$number = Number::withCurrency('GBP', function () {
    // ...
});
```

<a name="paths"></a>
## المسارات

<a name="method-app-path"></a>
#### `app_path()` {.collection-method}

تُرجع الدالة `app_path` المسار (path) الكامل إلى مجلد `app` في تطبيقك. ويمكنك أيضًا استخدام الدالة `app_path` لتوليد مسار كامل إلى ملف بالنسبة إلى مجلد التطبيق:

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
## الـ URLs

<a name="method-action"></a>
#### `action()` {.collection-method}

تولّد الدالة `action` رابط URL للـ action المعطى في الـ controller:

```php
use App\Http\Controllers\HomeController;

$url = action([HomeController::class, 'index']);
```

وإذا كان الـ action يقبل route parameters، فيمكنك تمريرها وسيطًا (argument) ثانيًا إليه:

```php
$url = action([UserController::class, 'profile'], ['id' => 1]);
```

<a name="method-asset"></a>
#### `asset()` {.collection-method}

تولّد الدالة `asset` رابط URL لأصل (asset) باستخدام بروتوكول الطلب (request) الحالي (HTTP أو HTTPS):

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

تولّد الدالة `route` رابط URL لـ [named route](/docs/{{version}}/routing#named-routes) معطى:

```php
$url = route('route.name');
```

وإذا كان الـ route يقبل معاملات (parameter)، فيمكنك تمريرها وسيطًا (argument) ثانيًا إلى الدالة (function):

```php
$url = route('route.name', ['id' => 1]);
```

تولّد الدالة `route` افتراضيًا رابط URL مطلقًا. وإذا أردت توليد رابط نسبي، فيمكنك تمرير `false` وسيطًا ثالثًا إلى الدالة:

```php
$url = route('route.name', ['id' => 1], false);
```

<a name="method-secure-asset"></a>
#### `secure_asset()` {.collection-method}

تولّد الدالة `secure_asset` رابط URL لأصل (asset) باستخدام HTTPS:

```php
$url = secure_asset('img/photo.jpg');
```

<a name="method-secure-url"></a>
#### `secure_url()` {.collection-method}

تولّد الدالة `secure_url` رابط HTTPS كاملًا إلى المسار (path) المعطى. ويمكن تمرير أجزاء إضافية من الرابط في الوسيط (argument) الثاني للدالة (function):

```php
$url = secure_url('user/profile');

$url = secure_url('user/profile', [1]);
```

<a name="method-to-action"></a>
#### `to_action()` {.collection-method}

تولّد الدالة `to_action` [استجابة (response) HTTP للـ redirect](/docs/{{version}}/responses#redirects) إلى الـ action المعطى في الـ controller:

```php
use App\Http\Controllers\UserController;

return to_action([UserController::class, 'show'], ['user' => 1]);
```

وإذا لزم الأمر، يمكنك تمرير رمز حالة HTTP الذي يجب إسناده إلى الـ redirect وأي headers إضافية للاستجابة وسيطين (argument) ثالثًا ورابعًا إلى الدالة `to_action`:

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

تولّد الدالة `to_route` [استجابة (response) HTTP للـ redirect](/docs/{{version}}/responses#redirects) إلى [named route](/docs/{{version}}/routing#named-routes) معطى:

```php
return to_route('users.show', ['user' => 1]);
```

وإذا لزم الأمر، يمكنك تمرير رمز حالة HTTP الذي يجب إسناده إلى الـ redirect وأي headers إضافية للاستجابة وسيطين (argument) ثالثًا ورابعًا إلى الدالة `to_route`:

```php
return to_route('users.show', ['user' => 1], 302, ['X-Framework' => 'Laravel']);
```

<a name="method-uri"></a>
#### `uri()` {.collection-method}

تولّد الدالة `uri` [نسخة (instance) URI سلسة (fluent)](#uri) لمعرّف URI المعطى:

```php
$uri = uri('https://example.com')
    ->withPath('/users')
    ->withQuery(['page' => 1]);
```

وإذا مُرّرت إلى الدالة `uri` مصفوفة (array) تحتوي على زوج من الـ controller ودالة الصنف (method) قابل للاستدعاء، فستنشئ الدالة (function) نسخة من `Uri` لمسار (path) دالة الصنف في الـ controller:

```php
use App\Http\Controllers\UserController;

$uri = uri([UserController::class, 'show'], ['user' => $user]);
```

وإذا كان الـ controller قابلًا للاستدعاء (invokable)، فيمكنك ببساطة تمرير اسم صنف (class) الـ controller:

```php
use App\Http\Controllers\UserIndexController;

$uri = uri(UserIndexController::class);
```

وإذا طابقت القيمة المعطاة للدالة `uri` اسم [named route](/docs/{{version}}/routing#named-routes)، فستُنشأ نسخة من `Uri` لمسار الـ named route:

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

وإذا لم يُمرَّر مسار، فستُرجَع نسخة (instance) من `Illuminate\Routing\UrlGenerator`:

```php
$current = url()->current();

$full = url()->full();

$previous = url()->previous();
```

لمزيد من المعلومات عن العمل مع الدالة `url`، راجع [توثيق توليد الـ URLs](/docs/{{version}}/urls#generating-urls).

<a name="miscellaneous"></a>
## متنوعة

<a name="method-abort"></a>
#### `abort()` {.collection-method}

ترمي الدالة `abort` [استثناء (exception) HTTP](/docs/{{version}}/errors#http-exceptions) يعمل render له [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions):

```php
abort(403);
```

ويمكنك أيضًا تحديد رسالة الاستثناء وheaders مخصصة لاستجابة (response) HTTP تُرسل إلى المتصفح:

```php
abort(403, 'Unauthorized.', $headers);
```

<a name="method-abort-if"></a>
#### `abort_if()` {.collection-method}

ترمي الدالة `abort_if` استثناء (exception) HTTP إذا كانت نتيجة التعبير (expression) المنطقي المعطى `true`:

```php
abort_if(! Auth::user()->isAdmin(), 403);
```

وكما في الدالة `abort`، يمكنك أيضًا تمرير نص استجابة (response) الاستثناء وسيطًا (argument) ثالثًا، ومصفوفة (array) من headers مخصصة للاستجابة وسيطًا رابعًا إلى الدالة (function).

<a name="method-abort-unless"></a>
#### `abort_unless()` {.collection-method}

ترمي الدالة `abort_unless` استثناء (exception) HTTP إذا كانت نتيجة التعبير (expression) المنطقي المعطى `false`:

```php
abort_unless(Auth::user()->isAdmin(), 403);
```

وكما في الدالة `abort`، يمكنك أيضًا تمرير نص استجابة (response) الاستثناء وسيطًا (argument) ثالثًا، ومصفوفة (array) من headers مخصصة للاستجابة وسيطًا رابعًا إلى الدالة (function).

<a name="method-app"></a>
#### `app()` {.collection-method}

تُرجع الدالة `app` نسخة (instance) من [الـ service container](/docs/{{version}}/container):

```php
$container = app();
```

ويمكنك تمرير اسم صنف (class) أو واجهة (interface) لاستخراجه من الـ service container:

```php
$api = app('HelpSpot\API');
```

<a name="method-auth"></a>
#### `auth()` {.collection-method}

تُرجع الدالة `auth` نسخة (instance) من [المصادِق (authenticator)](/docs/{{version}}/authentication). ويمكنك استخدامها بديلًا عن الـ facade `Auth`:

```php
$user = auth()->user();
```

وإذا لزم الأمر، يمكنك تحديد نسخة من الـ guard التي تريد الوصول إليها:

```php
$user = auth('admin')->user();
```

<a name="method-back"></a>
#### `back()` {.collection-method}

تولّد الدالة `back` [استجابة (response) HTTP للـ redirect](/docs/{{version}}/responses#redirects) إلى الصفحة السابقة التي كان فيها المستخدم:

```php
return back($status = 302, $headers = [], $fallback = '/');

return back();
```

<a name="method-bcrypt"></a>
#### `bcrypt()` {.collection-method}

تعمل الدالة `bcrypt` [hash](/docs/{{version}}/hashing) للقيمة المعطاة باستخدام Bcrypt. ويمكنك استخدام هذه الدالة (function) بديلًا عن الـ facade `Hash`:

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

وللاطلاع على الدالة (function) المعاكسة للدالة `blank`، راجع الدالة [filled](#method-filled).

<a name="method-broadcast"></a>
#### `broadcast()` {.collection-method}

تعمل الدالة `broadcast` [broadcast](/docs/{{version}}/broadcasting) [للحدث (event)](/docs/{{version}}/events) المعطى إلى الـ listeners الخاصة به:

```php
broadcast(new UserRegistered($user));

broadcast(new UserRegistered($user))->toOthers();
```

<a name="method-broadcast-if"></a>
#### `broadcast_if()` {.collection-method}

تعمل الدالة `broadcast_if` [broadcast](/docs/{{version}}/broadcasting) [للحدث (event)](/docs/{{version}}/events) المعطى إلى الـ listeners الخاصة به إذا كانت نتيجة التعبير (expression) المنطقي المعطى `true`:

```php
broadcast_if($user->isActive(), new UserRegistered($user));

broadcast_if($user->isActive(), new UserRegistered($user))->toOthers();
```

<a name="method-broadcast-unless"></a>
#### `broadcast_unless()` {.collection-method}

تعمل الدالة `broadcast_unless` [broadcast](/docs/{{version}}/broadcasting) [للحدث (event)](/docs/{{version}}/events) المعطى إلى الـ listeners الخاصة به إذا كانت نتيجة التعبير (expression) المنطقي المعطى `false`:

```php
broadcast_unless($user->isBanned(), new UserRegistered($user));

broadcast_unless($user->isBanned(), new UserRegistered($user))->toOthers();
```

<a name="method-cache"></a>
#### `cache()` {.collection-method}

يمكن استخدام الدالة `cache` لجلب القيم من [الـ cache](/docs/{{version}}/cache). وإذا لم يكن المفتاح المعطى موجودًا فيه، فستُرجَع قيمة افتراضية اختيارية:

```php
$value = cache('key');

$value = cache('key', 'default');
```

ويمكنك إضافة عناصر إلى الـ cache بتمرير مصفوفة (array) من أزواج المفتاح / القيمة إلى الدالة (function). كما يجب أن تمرر عدد الثواني أو المدة التي تُعدّ خلالها القيمة المحفوظة في الـ cache صالحة:

```php
cache(['key' => 'value'], 300);

cache(['key' => 'value'], now()->plus(seconds: 10));
```

<a name="method-class-uses-recursive"></a>
#### `class_uses_recursive()` {.collection-method}

تُرجع الدالة `class_uses_recursive` جميع الـ traits التي يستخدمها صنف (class)، بما فيها الـ traits التي تستخدمها جميع أصنافه الأب (parent):

```php
$traits = class_uses_recursive(App\Models\User::class);
```

<a name="method-collect"></a>
#### `collect()` {.collection-method}

تنشئ الدالة `collect` نسخة (instance) من [الـ collection](/docs/{{version}}/collections) من القيمة المعطاة:

```php
$collection = collect(['Taylor', 'Abigail']);
```

<a name="method-config"></a>
#### `config()` {.collection-method}

تجلب الدالة `config` قيمة متغير (variable) من [الإعدادات](/docs/{{version}}/configuration). يمكن الوصول إلى قيم الإعدادات باستخدام صيغة النقاط (dot notation)، التي تتضمن اسم الملف والخيار الذي تريد الوصول إليه. ويمكنك أيضًا تمرير قيمة افتراضية تُرجَع إذا لم يكن خيار الإعدادات موجودًا:

```php
$value = config('app.timezone');

$value = config('app.timezone', $default);
```

ويمكنك ضبط متغيرات الإعدادات في وقت التشغيل (runtime) بتمرير مصفوفة (array) من أزواج المفتاح / القيمة. لكن لاحظ أن هذه الدالة (function) تؤثر في قيمة الإعدادات للطلب (request) الحالي فقط ولا تحدّث قيم إعداداتك الفعلية:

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

ويمكنك ضبط قيم السياق بتمرير مصفوفة (array) من أزواج المفتاح / القيمة:

```php
use Illuminate\Support\Str;

context(['trace_id' => Str::uuid()->toString()]);
```

<a name="method-cookie"></a>
#### `cookie()` {.collection-method}

تنشئ الدالة `cookie` نسخة (instance) جديدة من [الـ cookie](/docs/{{version}}/requests#cookies):

```php
$cookie = cookie('name', 'value', $minutes);
```

<a name="method-csrf-field"></a>
#### `csrf_field()` {.collection-method}

تولّد الدالة `csrf_field` حقل إدخال HTML من النوع `hidden` يحتوي على قيمة الـ CSRF token. ومثال ذلك باستخدام [صياغة (syntax) Blade](/docs/{{version}}/blade):

```blade
{{ csrf_field() }}
```

<a name="method-csrf-token"></a>
#### `csrf_token()` {.collection-method}

تجلب الدالة `csrf_token` قيمة الـ CSRF token الحالي:

```php
$token = csrf_token();
```

<a name="method-decrypt"></a>
#### `decrypt()` {.collection-method}

تفكّ الدالة `decrypt` [تشفير (encryption)](/docs/{{version}}/encryption) القيمة المعطاة. ويمكنك استخدام هذه الدالة (function) بديلًا عن الـ facade `Crypt`:

```php
$password = decrypt($value);
```

وللاطلاع على الدالة المعاكسة للدالة `decrypt`، راجع الدالة [encrypt](#method-encrypt).

<a name="method-dd"></a>
#### `dd()` {.collection-method}

تعرض الدالة `dd` محتوى المتغيرات (variable) المعطاة وتنهي تنفيذ السكربت:

```php
dd($value);

dd($value1, $value2, $value3, ...);
```

وإذا كنت لا تريد إيقاف تنفيذ السكربت، فاستخدم الدالة (function) [dump](#method-dump) بدلًا منها.

<a name="method-dispatch"></a>
#### `dispatch()` {.collection-method}

تضع الدالة `dispatch` الـ [job](/docs/{{version}}/queues#creating-jobs) المعطى في [الـ job queue](/docs/{{version}}/queues) في Laravel:

```php
dispatch(new App\Jobs\SendEmails);
```

<a name="method-dispatch-sync"></a>
#### `dispatch_sync()` {.collection-method}

تضع الدالة `dispatch_sync` الـ job المعطى في [الـ sync queue](/docs/{{version}}/queues#synchronous-dispatching) ليُعالَج فورًا:

```php
dispatch_sync(new App\Jobs\SendEmails);
```

<a name="method-dump"></a>
#### `dump()` {.collection-method}

تعرض الدالة `dump` محتوى المتغيرات (variable) المعطاة:

```php
dump($value);

dump($value1, $value2, $value3, ...);
```

وإذا أردت إيقاف تنفيذ السكربت بعد عرض المتغيرات، فاستخدم الدالة (function) [dd](#method-dd) بدلًا منها.

<a name="method-encrypt"></a>
#### `encrypt()` {.collection-method}

تجري الدالة `encrypt` [التشفير (encryption)](/docs/{{version}}/encryption) للقيمة المعطاة. ويمكنك استخدام هذه الدالة (function) بديلًا عن الـ facade `Crypt`:

```php
$secret = encrypt('my-secret-value');
```

وللاطلاع على الدالة المعاكسة للدالة `encrypt`، راجع الدالة [decrypt](#method-decrypt).

<a name="method-env"></a>
#### `env()` {.collection-method}

تجلب الدالة `env` قيمة [متغير البيئة (environment variable)](/docs/{{version}}/configuration#environment-configuration) أو تُرجع قيمة افتراضية:

```php
$env = env('APP_ENV');

$env = env('APP_ENV', 'production');
```

> [!WARNING]
> إذا نفّذت الأمر `config:cache` أثناء عملية النشر، فتأكد من أنك تستدعي الدالة `env` من داخل ملفات الإعدادات فقط. فبعد حفظ الإعدادات في الـ cache لا يُحمَّل ملف `.env`، وتُرجع جميع استدعاءات الدالة `env` متغيرات البيئة الخارجية، مثل متغيرات البيئة على مستوى الخادم (server) أو النظام، أو `null`.

<a name="method-event"></a>
#### `event()` {.collection-method}

تعمل الدالة `event` dispatch [للحدث (event)](/docs/{{version}}/events) المعطى إلى الـ listeners الخاصة به:

```php
event(new UserRegistered($user));
```

<a name="method-fake"></a>
#### `fake()` {.collection-method}

تستخرج الدالة `fake` singleton خاصًا بـ [Faker](https://github.com/FakerPHP/Faker) من الـ service container، وهو ما يفيد في إنشاء بيانات وهمية في الـ model factories، والـ seeding لقاعدة البيانات، والاختبارات، وإعداد نماذج أولية للـ views:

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

تستخدم الدالة `fake` افتراضيًا خيار الإعدادات `app.faker_locale` في ملف الإعدادات `config/app.php`. وعادةً يُضبط هذا الخيار عبر متغير البيئة (environment variable) `APP_FAKER_LOCALE`. ويمكنك أيضًا تحديد اللغة المحلية (locale) بتمريرها إلى الدالة `fake`. وتستخرج كل لغة محلية singleton مستقلًا:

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

وللاطلاع على الدالة (function) المعاكسة للدالة `filled`، راجع الدالة [blank](#method-blank).

<a name="method-info"></a>
#### `info()` {.collection-method}

تكتب الدالة `info` معلومات في [سجل](/docs/{{version}}/logging) تطبيقك:

```php
info('Some helpful information!');
```

ويمكن أيضًا تمرير مصفوفة (array) من البيانات السياقية إلى الدالة (function):

```php
info('User login attempt failed.', ['id' => $user->id]);
```

<a name="method-literal"></a>
#### `literal()` {.collection-method}

تنشئ الدالة `literal` نسخة (instance) جديدة من [stdClass](https://www.php.net/manual/en/class.stdclass.php) تكون الوسائط (argument) المسمّاة المعطاة خصائص (property) لها:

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

ويمكن أيضًا تمرير مصفوفة (array) من البيانات السياقية إلى الدالة (function):

```php
logger('User has logged in.', ['id' => $user->id]);
```

وتُرجَع نسخة (instance) من [المسجّل (logger)](/docs/{{version}}/logging) إذا لم تُمرَّر أي قيمة إلى الدالة:

```php
logger()->error('You are not allowed here.');
```

<a name="method-method-field"></a>
#### `method_field()` {.collection-method}

تولّد الدالة `method_field` حقل إدخال HTML من النوع `hidden` يحتوي على القيمة المنتحَلة (spoofed) لطريقة HTTP (HTTP method) الخاصة بنموذج HTML. ومثال ذلك باستخدام [صياغة (syntax) Blade](/docs/{{version}}/blade):

```blade
<form method="POST">
    {{ method_field('DELETE') }}
</form>
```

<a name="method-now"></a>
#### `now()` {.collection-method}

تنشئ الدالة `now` نسخة (instance) جديدة من `Illuminate\Support\Carbon` للوقت الحالي:

```php
$now = now();
```

<a name="method-old"></a>
#### `old()` {.collection-method}

[تجلب](/docs/{{version}}/requests#retrieving-input) الدالة `old` قيمة [مدخلات سابقة](/docs/{{version}}/requests#old-input) مخزّنة في الـ session بصفتها flash data:

```php
$value = old('value');

$value = old('value', 'default');
```

ولأن «القيمة الافتراضية» الممرَّرة وسيطًا (argument) ثانيًا إلى الدالة `old` كثيرًا ما تكون سمة (attribute) من سمات الـ Eloquent model، يتيح لك Laravel تمرير الـ Eloquent model كاملًا وسيطًا ثانيًا إلى الدالة `old`. وعندئذٍ يفترض Laravel أن الوسيط الأول الممرَّر إلى الدالة `old` هو اسم سمة الـ Eloquent model التي يجب اعتبارها «القيمة الافتراضية»:

```blade
{{ old('name', $user->name) }}

// Is equivalent to...

{{ old('name', $user) }}
```

<a name="method-once"></a>
#### `once()` {.collection-method}

تنفّذ الدالة `once` الـ callback المعطى وتحفظ النتيجة في الـ cache داخل الذاكرة طوال مدة الطلب (request). وأي استدعاءات لاحقة للدالة `once` بالـ callback نفسه ستُرجع النتيجة المحفوظة سابقًا في الـ cache:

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

وعندما تُنفَّذ الدالة `once` من داخل نسخة (instance) من كائن (object)، تكون النتيجة المحفوظة في الـ cache خاصة بتلك النسخة من الكائن:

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

تقبل الدالة `optional` أي وسيط (argument) وتتيح لك الوصول إلى خصائص (property) ذلك الكائن (object) أو استدعاء دوال الصنف (method) عليه. وإذا كان الكائن المعطى `null`، فستُرجع الخصائص ودوال الصنف `null` بدلًا من التسبب في خطأ:

```php
return optional($user->address)->street;

{!! old('name', optional($user)->name) !!}
```

تقبل الدالة `optional` أيضًا closure وسيطًا ثانيًا. ويُستدعى الـ closure إذا لم تكن القيمة الممرَّرة وسيطًا أول هي `null`:

```php
return optional(User::find($id), function (User $user) {
    return $user->name;
});
```

<a name="method-policy"></a>
#### `policy()` {.collection-method}

تجلب الدالة `policy` نسخة (instance) من [الـ policy](/docs/{{version}}/authorization#creating-policies) لصنف (class) معطى:

```php
$policy = policy(App\Models\User::class);
```

<a name="method-redirect"></a>
#### `redirect()` {.collection-method}

تُرجع الدالة `redirect` [استجابة (response) HTTP للـ redirect](/docs/{{version}}/responses#redirects)، أو تُرجع نسخة (instance) من الـ redirector إذا استُدعيت دون وسائط (argument):

```php
return redirect($to = null, $status = 302, $headers = [], $secure = null);

return redirect('/home');

return redirect()->route('route.name');
```

<a name="method-report"></a>
#### `report()` {.collection-method}

تبلّغ الدالة `report` عن استثناء (exception) باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions):

```php
report($e);
```

تقبل الدالة `report` أيضًا سلسلة نصية (string) وسيطًا (argument). وعند تمرير سلسلة نصية إليها، تنشئ الدالة (function) استثناءً تكون السلسلة المعطاة رسالته:

```php
report('Something went wrong.');
```

<a name="method-report-if"></a>
#### `report_if()` {.collection-method}

تبلّغ الدالة `report_if` عن استثناء (exception) باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions) إذا كانت نتيجة التعبير (expression) المنطقي المعطى `true`:

```php
report_if($shouldReport, $e);

report_if($shouldReport, 'Something went wrong.');
```

<a name="method-report-unless"></a>
#### `report_unless()` {.collection-method}

تبلّغ الدالة `report_unless` عن استثناء (exception) باستخدام [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions) إذا كانت نتيجة التعبير (expression) المنطقي المعطى `false`:

```php
report_unless($reportingDisabled, $e);

report_unless($reportingDisabled, 'Something went wrong.');
```

<a name="method-request"></a>
#### `request()` {.collection-method}

تُرجع الدالة `request` نسخة (instance) [الطلب (request)](/docs/{{version}}/requests) الحالي، أو تجلب قيمة حقل إدخال من الطلب الحالي:

```php
$request = request();

$value = request('key', $default);
```

<a name="method-rescue"></a>
#### `rescue()` {.collection-method}

تنفّذ الدالة `rescue` الـ closure المعطى وتلتقط أي استثناءات (exception) تحدث أثناء تنفيذها. وتُرسل جميع الاستثناءات الملتقطة إلى [معالج الاستثناءات](/docs/{{version}}/errors#handling-exceptions)، لكن معالجة الطلب (request) تستمر:

```php
return rescue(function () {
    return $this->method();
});
```

ويمكنك أيضًا تمرير وسيط (argument) ثانٍ إلى الدالة `rescue`. يكون هذا الوسيط القيمة الافتراضية (default value) التي تُرجَع إذا حدث استثناء أثناء تنفيذ الـ closure:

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

تستخرج الدالة `resolve` نسخة (instance) من الصنف (class) أو الواجهة (interface) بالاسم المعطى باستخدام [الـ service container](/docs/{{version}}/container):

```php
$api = resolve('HelpSpot\API');
```

<a name="method-response"></a>
#### `response()` {.collection-method}

تنشئ الدالة `response` نسخة (instance) من [الاستجابة (response)](/docs/{{version}}/responses) أو تجلب نسخة من الـ response factory:

```php
return response('Hello World', 200, $headers);

return response()->json(['foo' => 'bar'], 200, $headers);
```

<a name="method-retry"></a>
#### `retry()` {.collection-method}

تحاول الدالة `retry` تنفيذ الـ callback المعطى إلى أن يُبلَغ الحد الأقصى المحدد لعدد المحاولات. فإذا لم يرمِ الـ callback استثناءً (exception)، فستُرجَع القيمة التي أرجعها. وإذا رمى الـ callback استثناءً، فستُعاد المحاولة تلقائيًا. وإذا تجاوز عدد المحاولات الحد الأقصى، فسيُرمى الاستثناء:

```php
return retry(5, function () {
    // Attempt 5 times while resting 100ms between attempts...
}, 100);
```

كما تقبل مدة الانتظار نسخة (instance) من `CarbonInterval`:

```php
use function Illuminate\Support\seconds;

return retry(5, function () {
    // Attempt 5 times while resting 5 seconds between attempts...
}, seconds(5));
```

وإذا أردت أن تحسب يدويًا مدة الانتظار بين المحاولات بالمللي ثانية، فيمكنك تمرير closure وسيطًا (argument) ثالثًا إلى الدالة `retry`:

```php
use Exception;

return retry(5, function () {
    // ...
}, function (int $attempt, Exception $exception) {
    return $attempt * 100;
});
```

وللتسهيل، يمكنك تمرير مصفوفة (array) وسيطًا أول إلى الدالة `retry`. تُستخدم هذه المصفوفة لتحديد مدة الانتظار بين المحاولات المتتالية بالمللي ثانية:

```php
return retry([100, 200], function () {
    // Sleep for 100ms on first retry, 200ms on second retry...
});
```

ولإعادة المحاولة في ظروف محددة فقط، يمكنك تمرير closure وسيطًا رابعًا إلى الدالة `retry`:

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

يمكن استخدام الدالة `session` لجلب قيم [الـ session](/docs/{{version}}/session) أو ضبطها:

```php
$value = session('key');
```

ويمكنك ضبط القيم بتمرير مصفوفة (array) من أزواج المفتاح / القيمة إلى الدالة (function):

```php
session(['chairs' => 7, 'instruments' => 3]);
```

وتُرجَع نسخة (instance) من مخزن الـ session إذا لم تُمرَّر أي قيمة إلى الدالة:

```php
$value = session()->get('key');

session()->put('key', $value);
```

<a name="method-tap"></a>
#### `tap()` {.collection-method}

تقبل الدالة `tap` وسيطين (argument): قيمة `$value` أيًا كانت، وclosure. تُمرَّر القيمة `$value` إلى الـ closure ثم تُرجعها الدالة `tap`. أما القيمة التي يُرجعها الـ closure فلا أهمية لها:

```php
$user = tap(User::first(), function (User $user) {
    $user->name = 'Taylor';

    $user->save();
});
```

وإذا لم يُمرَّر closure إلى الدالة `tap`، فيمكنك استدعاء أي دالة صنف (method) على القيمة `$value` المعطاة. وستكون القيمة التي تُرجعها دالة الصنف التي تستدعيها هي `$value` دائمًا، بغض النظر عمّا تُرجعه فعليًا في تعريفها. فعلى سبيل المثال، تُرجع الدالة `update` في Eloquent عادةً عددًا صحيحًا (integer). ومع ذلك يمكننا إجبارها على إرجاع الـ model نفسه بتسلسل استدعاء `update` عبر الدالة `tap`:

```php
$user = tap($user)->update([
    'name' => $name,
    'email' => $email,
]);
```

ولإضافة الدالة `tap` إلى صنف (class)، يمكنك إضافة الـ trait `Illuminate\Support\Traits\Tappable` إلى الصنف. تقبل الدالة `tap` في هذا الـ trait closure وسيطًا وحيدًا. وتُمرَّر نسخة (instance) الكائن (object) نفسها إلى الـ closure ثم تُرجعها الدالة `tap`:

```php
return $user->tap(function (User $user) {
    // ...
});
```

<a name="method-throw-if"></a>
#### `throw_if()` {.collection-method}

ترمي الدالة `throw_if` الاستثناء (exception) المعطى إذا كانت نتيجة التعبير (expression) المنطقي المعطى `true`:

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

ترمي الدالة `throw_unless` الاستثناء (exception) المعطى إذا كانت نتيجة التعبير (expression) المنطقي المعطى `false`:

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

تنشئ الدالة `today` نسخة (instance) جديدة من `Illuminate\Support\Carbon` للتاريخ الحالي:

```php
$today = today();
```

<a name="method-trait-uses-recursive"></a>
#### `trait_uses_recursive()` {.collection-method}

تُرجع الدالة `trait_uses_recursive` جميع الـ traits التي يستخدمها trait معيّن:

```php
$traits = trait_uses_recursive(\Illuminate\Notifications\Notifiable::class);
```

<a name="method-transform"></a>
#### `transform()` {.collection-method}

تنفّذ الدالة `transform` closure على قيمة معطاة إذا لم تكن القيمة [فارغة (blank)](#method-blank)، ثم تُرجع القيمة التي أرجعها الـ closure:

```php
$callback = function (int $value) {
    return $value * 2;
};

$result = transform(5, $callback);

// 10
```

ويمكن تمرير قيمة افتراضية أو closure وسيطًا (argument) ثالثًا إلى الدالة (function). تُرجَع هذه القيمة إذا كانت القيمة المعطاة فارغة:

```php
$result = transform(null, $callback, 'The value is blank');

// The value is blank
```

<a name="method-validator"></a>
#### `validator()` {.collection-method}

تنشئ الدالة `validator` نسخة (instance) جديدة من [الـ validator](/docs/{{version}}/validation) بالوسائط (argument) المعطاة. ويمكنك استخدامها بديلًا عن الـ facade `Validator`:

```php
$validator = validator($data, $rules, $messages);
```

<a name="method-value"></a>
#### `value()` {.collection-method}

تُرجع الدالة `value` القيمة التي أُعطيت لها. لكن إذا مرّرت closure إلى الدالة (function)، فسيُنفَّذ الـ closure وتُرجَع القيمة التي أرجعها:

```php
$result = value(true);

// true

$result = value(function () {
    return false;
});

// false
```

ويمكن تمرير وسائط (argument) إضافية إلى الدالة `value`. فإذا كان الوسيط الأول closure، فستُمرَّر المعاملات (parameter) الإضافية إلى الـ closure بوصفها وسائط، وإلا فستُتجاهَل:

```php
$result = value(function (string $name) {
    return $name;
}, 'Taylor');

// 'Taylor'
```

<a name="method-view"></a>
#### `view()` {.collection-method}

تجلب الدالة `view` نسخة (instance) من [الـ view](/docs/{{version}}/views):

```php
return view('auth.login');
```

<a name="method-with"></a>
#### `with()` {.collection-method}

تُرجع الدالة `with` القيمة التي أُعطيت لها. وإذا مُرّر closure وسيطًا (argument) ثانيًا إلى الدالة (function)، فسيُنفَّذ الـ closure وتُرجَع القيمة التي أرجعها:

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

تُرجع الدالة `when` القيمة التي أُعطيت لها إذا كانت نتيجة الشرط المعطى `true`، وإلا فتُرجَع `null`. وإذا مُرّر closure وسيطًا (argument) ثانيًا إلى الدالة (function)، فسيُنفَّذ الـ closure وتُرجَع القيمة التي أرجعها:

```php
$value = when(true, 'Hello World');

$value = when(true, fn () => 'Hello World');
```

تفيد الدالة `when` أساسًا في عمل render لسمات (attribute) HTML بصورة مشروطة:

```blade
<div {!! when($condition, 'wire:poll="calculate"') !!}>
    ...
</div>
```

<a name="other-utilities"></a>
## أدوات أخرى

<a name="benchmarking"></a>
### Benchmarking

قد ترغب أحيانًا في اختبار أداء أجزاء معيّنة من تطبيقك بسرعة. في هذه الحالات يمكنك استخدام الصنف (class) المساعد `Benchmark` لقياس عدد المللي ثانية التي تستغرقها الـ callbacks المعطاة حتى تكتمل:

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

تُنفَّذ الـ callbacks المعطاة افتراضيًا مرة واحدة (تكرار واحد)، وتُعرض مدتها في المتصفح / الـ console.

ولاستدعاء callback أكثر من مرة، يمكنك تحديد عدد التكرارات التي يجب أن يُستدعى فيها الـ callback بتمريره وسيطًا (argument) ثانيًا إلى الدالة (function). وعند تنفيذ الـ callback أكثر من مرة، يُرجع الصنف `Benchmark` متوسط عدد المللي ثانية التي استغرقها تنفيذ الـ callback عبر جميع التكرارات:

```php
Benchmark::dd(fn () => User::count(), iterations: 10); // 0.5 ms
```

وقد ترغب أحيانًا في قياس أداء تنفيذ الـ callback مع الحصول أيضًا على القيمة التي أرجعها. تُرجع الدالة `value` صفًّا (tuple) يحتوي على القيمة التي أرجعها الـ callback وعدد المللي ثانية التي استغرقها تنفيذ الـ callback:

```php
[$count, $duration] = Benchmark::value(fn () => User::count());
```

<a name="dates"></a>
### التواريخ والوقت

يتضمن Laravel مكتبة [Carbon](https://carbon.nesbot.com/guide/getting-started/introduction.html)، وهي مكتبة قوية للتعامل مع التواريخ والوقت. ولإنشاء نسخة (instance) جديدة من `Carbon` يمكنك استدعاء الدالة `now`. وهذه الدالة (function) متاحة في كل مكان داخل تطبيق Laravel:

```php
$now = now();
```

أو يمكنك إنشاء نسخة جديدة من `Carbon` باستخدام الصنف (class) `Illuminate\Support\Carbon`:

```php
use Illuminate\Support\Carbon;

$now = Carbon::now();
```

كما يضيف Laravel إلى نسخ `Carbon` الدالتين `plus` و`minus`، مما يتيح التعامل بسهولة مع تاريخ النسخة ووقتها:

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

يوفّر Laravel أيضًا الدوال (function) `milliseconds` و`seconds` و`minutes` و`hours` و`days` و`weeks` و`months` و`years`، وهي تُرجع نسخًا (instance) من `CarbonInterval` التي توسّع الصنف (class) [DateInterval](https://www.php.net/manual/en/class.dateinterval.php) في PHP. ويمكن استخدام هذه الدوال في أي مكان يقبل فيه Laravel نسخة من `DateInterval`:

```php
use Illuminate\Support\Facades\Cache;

use function Illuminate\Support\{minutes};

Cache::put('metrics', $metrics, minutes(10));
```

<a name="deferred-functions"></a>
### الدوال المؤجلة

تتيح لك [الـ jobs في الـ queue](/docs/{{version}}/queues) في Laravel وضع المهام في الـ queue لمعالجتها في الخلفية، لكن قد تكون لديك أحيانًا مهام بسيطة تريد تأجيلها دون إعداد queue worker طويل التشغيل أو صيانته.

تتيح لك الدوال (function) المؤجلة تأجيل تنفيذ closure إلى ما بعد إرسال استجابة (response) HTTP إلى المستخدم، فيبدو تطبيقك سريعًا ومستجيبًا. ولتأجيل تنفيذ closure، مرّره ببساطة إلى الدالة `Illuminate\Support\defer`:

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

لا تُنفَّذ الدوال المؤجلة افتراضيًا إلا إذا اكتملت بنجاح استجابة HTTP أو أمر Artisan أو الـ job في الـ queue الذي استُدعي منه `Illuminate\Support\defer`. وهذا يعني أن الدوال المؤجلة لن تُنفَّذ إذا انتهى طلب (request) باستجابة HTTP من الفئة `4xx` أو `5xx`. وإذا أردت أن تُنفَّذ دالة مؤجلة دائمًا، فيمكنك تسلسل استدعاء `always` على دالتك المؤجلة:

```php
defer(fn () => Metrics::reportOrder($order))->always();
```

> [!WARNING]
> إذا كان [امتداد Swoole لـ PHP](https://www.php.net/manual/en/book.swoole.php) مثبّتًا لديك، فقد تتعارض الدالة `defer` في Laravel مع الدالة العامة `defer` الخاصة بـ Swoole، مما يؤدي إلى أخطاء في خادم (server) الويب. تأكد من استدعاء الـ helper `defer` الخاص بـ Laravel بتحديد مساحة الأسماء (namespace) صراحةً: `use function Illuminate\Support\defer;`

<a name="cancelling-deferred-functions"></a>
#### إلغاء الدوال المؤجلة

إذا احتجت إلى إلغاء دالة (function) مؤجلة قبل تنفيذها، فيمكنك استخدام `forget` لإلغاء الدالة باسمها. ولتسمية دالة مؤجلة، مرّر وسيطًا (argument) ثانيًا إلى الدالة `Illuminate\Support\defer`:

```php
defer(fn () => Metrics::report(), 'reportMetrics');

defer()->forget('reportMetrics');
```

<a name="disabling-deferred-functions-in-tests"></a>
#### تعطيل الدوال المؤجلة في الاختبارات

قد يفيد تعطيل الدوال (function) المؤجلة عند كتابة الاختبارات. يمكنك استدعاء `withoutDefer` في اختبارك لتوجيه Laravel إلى استدعاء جميع الدوال المؤجلة فورًا:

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

وإذا أردت تعطيل الدوال المؤجلة في جميع الاختبارات داخل صنف اختبار، فيمكنك استدعاء `withoutDefer` من داخل `setUp` في الصنف (class) الأساسي `TestCase`:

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
### Lottery

يمكن استخدام الصنف (class) Lottery في Laravel لتنفيذ الـ callbacks بناءً على مجموعة من الاحتمالات المعطاة. ويفيد ذلك خصوصًا عندما تريد تنفيذ الشيفرة لنسبة مئوية فقط من الطلبات (request) الواردة:

```php
use Illuminate\Support\Lottery;

Lottery::odds(1, 20)
    ->winner(fn () => $user->won())
    ->loser(fn () => $user->lost())
    ->choose();
```

ويمكنك الجمع بين الصنف Lottery وميزات Laravel الأخرى. فعلى سبيل المثال، قد تريد الإبلاغ عن نسبة صغيرة فقط من queries بطيئة إلى معالج الاستثناءات (exception). ولأن الصنف Lottery قابل للاستدعاء (callable)، يمكننا تمرير نسخة (instance) منه إلى أي دالة صنف (method) تقبل قيمًا قابلة للاستدعاء:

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

يوفّر Laravel بعض دوال الصنف (method) البسيطة لاختبار استدعاءات Lottery في تطبيقك بسهولة:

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
### Pipeline

يوفّر الـ facade `Pipeline` في Laravel طريقة مريحة لتمرير مُدخل معيّن عبر سلسلة من الأصناف (class) القابلة للاستدعاء (invokable) أو الـ closures أو القيم القابلة للاستدعاء، بحيث تتاح لكل منها فرصة فحص المُدخل أو تعديله واستدعاء القيمة القابلة للاستدعاء التالية في خط المعالجة:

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

كما ترى، يُعطى كل صنف قابل للاستدعاء أو closure في خط المعالجة المُدخل وclosure مسمّى `$next`. ويؤدي استدعاء الـ closure `$next` إلى استدعاء القيمة القابلة للاستدعاء التالية في خط المعالجة. وكما لاحظت على الأرجح، يشبه هذا كثيرًا [الـ middleware](/docs/{{version}}/middleware).

وعندما تستدعي آخر قيمة قابلة للاستدعاء في خط المعالجة الـ closure `$next`، تُستدعى القيمة القابلة للاستدعاء الممرَّرة إلى الدالة `then`. وعادةً ما تُرجع هذه القيمة المُدخل المعطى ببساطة. وللتسهيل، إذا أردت ببساطة إرجاع المُدخل بعد معالجته، فيمكنك استخدام الدالة `thenReturn`.

وبالطبع، كما ذُكر سابقًا، لست مقيّدًا بتمرير الـ closures إلى خط المعالجة. يمكنك أيضًا تمرير أصناف قابلة للاستدعاء. وإذا مُرّر اسم صنف، فسيُنشأ الصنف عبر [الـ service container](/docs/{{version}}/container) في Laravel، مما يتيح حقن الـ dependencies في الصنف القابل للاستدعاء:

```php
$user = Pipeline::send($user)
    ->through([
        GenerateProfilePhoto::class,
        ActivateSubscription::class,
        SendWelcomeEmail::class,
    ])
    ->thenReturn();
```

ويمكن استدعاء `withinTransaction` على خط المعالجة لتغليف جميع خطواته تلقائيًا داخل transaction واحد في قاعدة البيانات:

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
### Sleep

الصنف (class) `Sleep` في Laravel غلاف خفيف حول الدالتين (function) الأصليتين `sleep` و`usleep` في PHP، يوفّر قابلية أكبر للاختبار، ويعرض في الوقت نفسه API سهلًا على المطوّر للتعامل مع الوقت:

```php
use Illuminate\Support\Sleep;

$waiting = true;

while ($waiting) {
    Sleep::for(1)->second();

    $waiting = /* ... */;
}
```

يوفّر الصنف `Sleep` مجموعة متنوعة من دوال الصنف (method) التي تتيح لك التعامل مع وحدات زمنية مختلفة:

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

ولدمج وحدات الوقت بسهولة، يمكنك استخدام الدالة `and`:

```php
Sleep::for(1)->second()->and(10)->milliseconds();
```

<a name="testing-sleep"></a>
#### اختبار Sleep

عند اختبار شيفرة تستخدم الصنف (class) `Sleep` أو الدوال (function) الأصلية للانتظار في PHP، يتوقف تنفيذ اختبارك مؤقتًا. وكما تتوقع، يجعل هذا الـ test suite أبطأ بكثير. فعلى سبيل المثال، تخيّل أنك تختبر الشيفرة التالية:

```php
$waiting = /* ... */;

$seconds = 1;

while ($waiting) {
    Sleep::for($seconds++)->seconds();

    $waiting = /* ... */;
}
```

عادةً سيستغرق اختبار هذه الشيفرة ثانية واحدة _على الأقل_. لحسن الحظ، يتيح لنا الصنف `Sleep` عمل fake للانتظار حتى يبقى الـ test suite سريعًا:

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

وعند عمل fake للصنف `Sleep`، يُتجاوز التوقف الفعلي عن التنفيذ، مما يجعل الاختبار أسرع بكثير.

وبعد عمل fake للصنف `Sleep`، يمكنك إجراء assertions على فترات «الانتظار» المتوقعة التي كان يجب أن تحدث. ولتوضيح ذلك، تخيّل أننا نختبر شيفرة توقف التنفيذ ثلاث مرات، تزداد مدة كل توقف بمقدار ثانية واحدة. وباستخدام `assertSequence` يمكننا التأكد من أن شيفرتنا «انتظرت» المدة الصحيحة مع إبقاء اختبارنا سريعًا:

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

وبالطبع، يوفّر الصنف `Sleep` مجموعة متنوعة من الـ assertions الأخرى التي يمكنك استخدامها عند الاختبار:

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

وقد يفيد أحيانًا تنفيذ إجراء كلما حدث انتظار وهمي. ولتحقيق ذلك، يمكنك تمرير callback إلى الدالة `whenFakingSleep`. في المثال التالي نستخدم [الـ helpers الخاصة بالتلاعب بالوقت](/docs/{{version}}/mocking#interacting-with-time) في Laravel لتقديم الوقت فورًا بمقدار مدة كل انتظار:

```php
use Carbon\CarbonInterval as Duration;

$this->freezeTime();

Sleep::fake();

Sleep::whenFakingSleep(function (Duration $duration) {
    // Progress time when faking sleep...
    $this->travel($duration->totalMilliseconds)->milliseconds();
});
```

ولأن تقديم الوقت حاجة شائعة، تقبل الدالة `fake` الوسيط (argument) `syncWithCarbon` للإبقاء على Carbon متزامنًا عند الانتظار داخل الاختبار:

```php
Sleep::fake(syncWithCarbon: true);

$start = now();

Sleep::for(1)->second();

$start->diffForHumans(); // 1 second ago
```

يستخدم Laravel الصنف `Sleep` داخليًا كلما أوقف التنفيذ مؤقتًا. فعلى سبيل المثال، تستخدم الـ helper [retry](#method-retry) الصنف `Sleep` عند الانتظار، مما يحسّن قابلية الاختبار عند استخدامه.

<a name="timebox"></a>
### Timebox

يضمن الصنف (class) `Timebox` في Laravel أن يستغرق الـ callback المعطى دائمًا مدة ثابتة من الوقت لتنفيذه، حتى لو اكتمل تنفيذه الفعلي أبكر من ذلك. ويفيد هذا خصوصًا في العمليات التشفيرية وفحوص المصادقة (authentication) للمستخدمين، حيث قد يستغل المهاجمون التفاوت في زمن التنفيذ لاستنتاج معلومات حساسة.

وإذا تجاوز التنفيذ المدة الثابتة، فلا يكون لـ`Timebox` أي أثر. ويعود إلى المطوّر اختيار مدة ثابتة طويلة بما يكفي لتغطية أسوأ الحالات.

تقبل الدالة `call` closure وحدًّا زمنيًا بالميكروثانية، ثم تنفّذ الـ closure وتنتظر حتى انقضاء الحد الزمني:

```php
use Illuminate\Support\Timebox;

(new Timebox)->call(function ($timebox) {
    // ...
}, microseconds: 10000);
```

وإذا رُمي استثناء (exception) داخل الـ closure، فسيحترم هذا الصنف التأخير المحدد ويعيد رمي الاستثناء بعد انقضائه.

<a name="uri"></a>
### URI

يوفّر الصنف (class) `Uri` في Laravel واجهة (interface) مريحة وسلسة (fluent) لإنشاء معرّفات URI والتعامل معها. ويغلّف هذا الصنف الوظائف التي يوفّرها الـ package League URI الأساسي، ويتكامل بسلاسة مع نظام الـ routing في Laravel.

يمكنك إنشاء نسخة (instance) من `Uri` بسهولة باستخدام دوال الصنف (method) الثابتة (static):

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

يتيح لك الصنف `Uri` أيضًا فحص الـ components المختلفة لمعرّف URI الأساسي بسهولة:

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
#### التعامل مع الـ query string

يوفّر الصنف (class) `Uri` عدة دوال صنف (method) يمكن استخدامها للتعامل مع الـ query string الخاص بمعرّف URI. يمكن استخدام الدالة `withQuery` لدمج معاملات (parameter) إضافية للـ query string في الـ query string الحالي:

```php
$uri = $uri->withQuery(['sort' => 'name']);
```

ويمكن استخدام `withQueryIfMissing` لدمج معاملات إضافية للـ query string في الـ query string الحالي إذا لم تكن المفاتيح المعطاة موجودة فيه أصلًا:

```php
$uri = $uri->withQueryIfMissing(['page' => 1]);
```

ويمكن استخدام `replaceQuery` لاستبدال الـ query string الحالي بالكامل بـ query string جديد:

```php
$uri = $uri->replaceQuery(['page' => 1]);
```

ويمكن استخدام `pushOntoQuery` لدفع معاملات إضافية إلى معامل في الـ query string قيمته مصفوفة (array):

```php
$uri = $uri->pushOntoQuery('filter', ['active', 'pending']);
```

ويمكن استخدام `withoutQuery` لإزالة معاملات من الـ query string:

```php
$uri = $uri->withoutQuery(['page']);
```

<a name="generating-responses-from-uris"></a>
#### توليد الاستجابات من معرّفات URI

يمكن استخدام `redirect` لتوليد نسخة (instance) من `RedirectResponse` تشير إلى معرّف URI المعطى:

```php
$uri = Uri::of('https://example.com');

return $uri->redirect();
```

أو يمكنك ببساطة إرجاع نسخة `Uri` من الـ route أو من الـ action الخاص بالـ controller، فيولّد ذلك تلقائيًا استجابة (response) للـ redirect إلى معرّف URI المُرجَع:

```php
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Uri;

Route::get('/redirect', function () {
    return Uri::to('/index')
        ->withQuery(['sort' => 'name']);
});
```
