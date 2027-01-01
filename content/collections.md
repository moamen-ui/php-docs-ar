# الـ collections

- [مقدمة](#introduction)
    - [إنشاء الـ collections](#creating-collections)
    - [توسيع الـ collections](#extending-collections)
- [الدوال المتاحة](#available-methods)
- [الرسائل عالية الرتبة](#higher-order-messages)
- [الـ lazy collections](#lazy-collections)
    - [مقدمة](#lazy-collection-introduction)
    - [إنشاء الـ lazy collections](#creating-lazy-collections)
    - [الـ contract Enumerable](#the-enumerable-contract)
    - [دوال الـ lazy collections](#lazy-collection-methods)

<a name="introduction"></a>
## مقدمة

يوفّر الصنف `Illuminate\Support\Collection` غلافًا سلسًا (fluent) وسهل الاستخدام للتعامل مع مصفوفات (array) البيانات. انظر مثلًا إلى الشيفرة التالية. سنستخدم الـ helper `collect` لإنشاء نسخة (instance) جديدة من الـ collection انطلاقًا من المصفوفة، ثم نطبّق الدالة `strtoupper` على كل عنصر، ثم نزيل جميع العناصر الفارغة:

```php
$collection = collect(['Taylor', 'Abigail', null])->map(function (?string $name) {
    return strtoupper($name);
})->reject(function (string $name) {
    return empty($name);
});
```

كما ترى، يتيح لك الصنف `Collection` ربط دوالّه (method) في تسلسل استدعاءات لتنفيذ عمليات التحويل والاختزال على المصفوفة الأساسية بأسلوب سلس. وعمومًا، الـ collections كائنات immutable، أي أن كل دالة من دوال `Collection` تُرجع نسخة جديدة تمامًا من `Collection`.

<a name="creating-collections"></a>
### إنشاء الـ collections

كما ذُكر أعلاه، يُرجع الـ helper `collect` نسخة (instance) جديدة من `Illuminate\Support\Collection` للمصفوفة (array) المعطاة. لذا فإن إنشاء collection بسيط للغاية:

```php
$collection = collect([1, 2, 3]);
```

يمكنك أيضًا إنشاء collection باستخدام الدالتين [make](#method-make) و[fromJson](#method-fromjson).

> [!NOTE]
> نتائج الـ queries في [Eloquent](/docs/{{version}}/eloquent) تُرجع دائمًا على هيئة نسخ من `Collection`.

<a name="extending-collections"></a>
### توسيع الـ collections

الـ collections «macroable»، مما يتيح لك إضافة دوال (method) جديدة إلى الصنف `Collection` أثناء التشغيل. تقبل الدالة `macro` في الصنف `Illuminate\Support\Collection` closure يُنفَّذ عند استدعاء الـ macro. ويمكن للـ closure الخاص بالـ macro الوصول إلى دوال الـ collection الأخرى عبر `$this`، تمامًا كما لو كان دالة حقيقية في صنف (class) الـ collection. على سبيل المثال، تضيف الشيفرة التالية الدالة `toUpper` إلى الصنف `Collection`:

```php
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

Collection::macro('toUpper', function () {
    return $this->map(function (string $value) {
        return Str::upper($value);
    });
});

$collection = collect(['first', 'second']);

$upper = $collection->toUpper();

// ['FIRST', 'SECOND']
```

ينبغي عادةً أن تصرّح عن الـ macros الخاصة بالـ collections داخل الدالة `boot` في [الـ service provider](/docs/{{version}}/providers).

<a name="macro-arguments"></a>
#### وسائط الـ macro

عند الحاجة، يمكنك تعريف macros تقبل وسائط (argument) إضافية:

```php
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Lang;

Collection::macro('toLocale', function (string $locale) {
    return $this->map(function (string $value) use ($locale) {
        return Lang::get($value, [], $locale);
    });
});

$collection = collect(['first', 'second']);

$translated = $collection->toLocale('es');

// ['primero', 'segundo'];
```

<a name="available-methods"></a>
## الدوال المتاحة

في معظم ما تبقّى من توثيق الـ collections، سنناقش كل دالة (method) متاحة في الصنف `Collection`. تذكّر أنه يمكن ربط جميع هذه الدوال في تسلسل استدعاءات للتعامل مع المصفوفة (array) الأساسية بأسلوب سلس. وعلاوة على ذلك، تُرجع كل دالة تقريبًا نسخة (instance) جديدة من `Collection`، مما يتيح لك الاحتفاظ بالنسخة الأصلية من الـ collection عند الحاجة:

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

<div class="collection-method-list" markdown="1">

[after](#method-after)
[all](#method-all)
[average](#method-average)
[avg](#method-avg)
[before](#method-before)
[chunk](#method-chunk)
[chunkBy](#method-chunkby)
[chunkWhile](#method-chunkwhile)
[collapse](#method-collapse)
[collapseWithKeys](#method-collapsewithkeys)
[collect](#method-collect)
[combine](#method-combine)
[concat](#method-concat)
[contains](#method-contains)
[containsStrict](#method-containsstrict)
[count](#method-count)
[countBy](#method-countBy)
[crossJoin](#method-crossjoin)
[dd](#method-dd)
[diff](#method-diff)
[diffAssoc](#method-diffassoc)
[diffAssocUsing](#method-diffassocusing)
[diffKeys](#method-diffkeys)
[doesntContain](#method-doesntcontain)
[doesntContainStrict](#method-doesntcontainstrict)
[dot](#method-dot)
[dump](#method-dump)
[duplicates](#method-duplicates)
[duplicatesStrict](#method-duplicatesstrict)
[each](#method-each)
[eachSpread](#method-eachspread)
[ensure](#method-ensure)
[every](#method-every)
[except](#method-except)
[filter](#method-filter)
[first](#method-first)
[firstOrFail](#method-first-or-fail)
[firstWhere](#method-first-where)
[flatMap](#method-flatmap)
[flatten](#method-flatten)
[flip](#method-flip)
[forget](#method-forget)
[forPage](#method-forpage)
[fromJson](#method-fromjson)
[get](#method-get)
[groupBy](#method-groupby)
[has](#method-has)
[hasAny](#method-hasany)
[hasMany](#method-hasmany)
[hasSole](#method-hassole)
[implode](#method-implode)
[intersect](#method-intersect)
[intersectUsing](#method-intersectusing)
[intersectAssoc](#method-intersectAssoc)
[intersectAssocUsing](#method-intersectassocusing)
[intersectByKeys](#method-intersectbykeys)
[isEmpty](#method-isempty)
[isNotEmpty](#method-isnotempty)
[join](#method-join)
[keyBy](#method-keyby)
[keys](#method-keys)
[last](#method-last)
[lazy](#method-lazy)
[macro](#method-macro)
[make](#method-make)
[map](#method-map)
[mapInto](#method-mapinto)
[mapSpread](#method-mapspread)
[mapToGroups](#method-maptogroups)
[mapWithKeys](#method-mapwithkeys)
[max](#method-max)
[median](#method-median)
[merge](#method-merge)
[mergeRecursive](#method-mergerecursive)
[min](#method-min)
[mode](#method-mode)
[multiply](#method-multiply)
[nth](#method-nth)
[only](#method-only)
[pad](#method-pad)
[partition](#method-partition)
[percentage](#method-percentage)
[pipe](#method-pipe)
[pipeInto](#method-pipeinto)
[pipeThrough](#method-pipethrough)
[pluck](#method-pluck)
[pop](#method-pop)
[prepend](#method-prepend)
[pull](#method-pull)
[push](#method-push)
[put](#method-put)
[random](#method-random)
[range](#method-range)
[reduce](#method-reduce)
[reduceInto](#method-reduce-into)
[reduceSpread](#method-reduce-spread)
[reject](#method-reject)
[replace](#method-replace)
[replaceRecursive](#method-replacerecursive)
[reverse](#method-reverse)
[search](#method-search)
[select](#method-select)
[shift](#method-shift)
[shuffle](#method-shuffle)
[skip](#method-skip)
[skipUntil](#method-skipuntil)
[skipWhile](#method-skipwhile)
[slice](#method-slice)
[sliding](#method-sliding)
[sole](#method-sole)
[some](#method-some)
[sort](#method-sort)
[sortBy](#method-sortby)
[sortByDesc](#method-sortbydesc)
[sortDesc](#method-sortdesc)
[sortKeys](#method-sortkeys)
[sortKeysDesc](#method-sortkeysdesc)
[sortKeysUsing](#method-sortkeysusing)
[splice](#method-splice)
[split](#method-split)
[splitIn](#method-splitin)
[sum](#method-sum)
[take](#method-take)
[takeUntil](#method-takeuntil)
[takeWhile](#method-takewhile)
[tap](#method-tap)
[times](#method-times)
[toArray](#method-toarray)
[toJson](#method-tojson)
[toPrettyJson](#method-to-pretty-json)
[transform](#method-transform)
[undot](#method-undot)
[union](#method-union)
[unique](#method-unique)
[uniqueStrict](#method-uniquestrict)
[unless](#method-unless)
[unlessEmpty](#method-unlessempty)
[unlessNotEmpty](#method-unlessnotempty)
[unwrap](#method-unwrap)
[value](#method-value)
[values](#method-values)
[when](#method-when)
[whenEmpty](#method-whenempty)
[whenNotEmpty](#method-whennotempty)
[where](#method-where)
[whereStrict](#method-wherestrict)
[whereBetween](#method-wherebetween)
[whereIn](#method-wherein)
[whereInStrict](#method-whereinstrict)
[whereInstanceOf](#method-whereinstanceof)
[whereNotBetween](#method-wherenotbetween)
[whereNotIn](#method-wherenotin)
[whereNotInStrict](#method-wherenotinstrict)
[whereNotNull](#method-wherenotnull)
[whereNull](#method-wherenull)
[wrap](#method-wrap)
[zip](#method-zip)

</div>

<a name="method-listing"></a>
## قائمة الدوال

<style>
    .collection-method code {
        font-size: 14px;
    }

    .collection-method:not(.first-collection-method) {
        margin-top: 50px;
    }
</style>

<a name="method-after"></a>
#### `after()` {.collection-method .first-collection-method}

تُرجع الدالة `after` العنصر الذي يلي العنصر المعطى. وتُرجَع القيمة `null` إذا لم يُعثر على العنصر المعطى أو كان هو العنصر الأخير:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->after(3);

// 4

$collection->after(5);

// null
```

يجري البحث عن العنصر المعطى باستخدام المقارنة «المرنة» (loose)، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. ولاستخدام المقارنة «الصارمة» (strict)، يمكنك تمرير الوسيط `strict` إليها:

```php
collect([2, 4, 6, 8])->after('4', strict: true);

// null
```

وبدلًا من ذلك، يمكنك تمرير closure خاص بك للبحث عن أول عنصر يجتاز اختبار صحة معيّنًا:

```php
collect([2, 4, 6, 8])->after(function (int $item, int $key) {
    return $item > 5;
});

// 8
```

<a name="method-all"></a>
#### `all()` {.collection-method}

تُرجع الدالة `all` المصفوفة (array) الأساسية التي يمثّلها الـ collection:

```php
collect([1, 2, 3])->all();

// [1, 2, 3]
```

<a name="method-average"></a>
#### `average()` {.collection-method}

اسم مستعار (alias) للدالة [avg](#method-avg).

<a name="method-avg"></a>
#### `avg()` {.collection-method}

تُرجع الدالة `avg` [القيمة المتوسطة](https://en.wikipedia.org/wiki/Average) لمفتاح معيّن:

```php
$average = collect([
    ['foo' => 10],
    ['foo' => 10],
    ['foo' => 20],
    ['foo' => 40]
])->avg('foo');

// 20

$average = collect([1, 1, 2, 4])->avg();

// 2
```

<a name="method-before"></a>
#### `before()` {.collection-method}

الدالة `before` هي عكس الدالة [after](#method-after). فهي تُرجع العنصر الذي يسبق العنصر المعطى. وتُرجَع القيمة `null` إذا لم يُعثر على العنصر المعطى أو كان هو العنصر الأول:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->before(3);

// 2

$collection->before(1);

// null

collect([2, 4, 6, 8])->before('4', strict: true);

// null

collect([2, 4, 6, 8])->before(function (int $item, int $key) {
    return $item > 5;
});

// 4
```

<a name="method-chunk"></a>
#### `chunk()` {.collection-method}

تقسّم الدالة `chunk` الـ collection إلى عدة collections أصغر بحجم معيّن:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7]);

$chunks = $collection->chunk(4);

$chunks->all();

// [[1, 2, 3, 4], [5, 6, 7]]
```

وهي مفيدة بوجه خاص في [الـ views](/docs/{{version}}/views) عند العمل مع نظام شبكة مثل [Bootstrap](https://getbootstrap.com/docs/5.3/layout/grid/). فعلى سبيل المثال، تخيّل أن لديك collection من الـ models في [Eloquent](/docs/{{version}}/eloquent) تريد عرضها في شبكة:

```blade
@foreach ($products->chunk(3) as $chunk)
    <div class="row">
        @foreach ($chunk as $product)
            <div class="col-xs-4">{{ $product->name }}</div>
        @endforeach
    </div>
@endforeach
```

<a name="method-chunkby"></a>
#### `chunkBy()` {.collection-method}

تقسّم الدالة `chunkBy` الـ collection إلى عدة collections أصغر عن طريق تجميع العناصر المتجاورة التي تحمل القيمة نفسها لمفتاح معيّن أو لنتيجة callback. فعلى سبيل المثال، يمكنك تجميع المنتجات المتجاورة التي تشترك في الأصل نفسه:

```php
$chunks = $products->chunkBy('parent');
```

وعلى خلاف الدالة `groupBy`، توضع العناصر التي لها القيمة نفسها ولكنها غير متجاورة في chunks منفصلة:

```php
$collection = collect([1, 1, 2, 2, 1]);

$chunks = $collection->chunkBy(fn (int $value) => $value);

$chunks->all();

// [[1, 1], [2, 2], [1]]
```

<a name="method-chunkwhile"></a>
#### `chunkWhile()` {.collection-method}

تقسّم الدالة `chunkWhile` الـ collection إلى عدة collections أصغر بناءً على نتيجة تقييم الـ callback المعطى. ويمكن استخدام المتغير `$chunk` الممرَّر إلى الـ closure لفحص العنصر السابق:

```php
$collection = collect(str_split('AABBCCCD'));

$chunks = $collection->chunkWhile(function (string $value, int $key, Collection $chunk) {
    return $value === $chunk->last();
});

$chunks->all();

// [['A', 'A'], ['B', 'B'], ['C', 'C', 'C'], ['D']]
```

<a name="method-collapse"></a>
#### `collapse()` {.collection-method}

تدمج الدالة `collapse` collection من المصفوفات (array) أو الـ collections في collection واحد مسطّح:

```php
$collection = collect([
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]);

$collapsed = $collection->collapse();

$collapsed->all();

// [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

<a name="method-collapsewithkeys"></a>
#### `collapseWithKeys()` {.collection-method}

تسطّح الدالة `collapseWithKeys` collection من المصفوفات (array) أو الـ collections في collection واحد مع الإبقاء على المفاتيح الأصلية كما هي. وإذا كان الـ collection مسطّحًا أصلًا، فستُرجع collection فارغًا:

```php
$collection = collect([
    ['first'  => collect([1, 2, 3])],
    ['second' => [4, 5, 6]],
    ['third'  => collect([7, 8, 9])]
]);

$collapsed = $collection->collapseWithKeys();

$collapsed->all();

// [
//     'first'  => [1, 2, 3],
//     'second' => [4, 5, 6],
//     'third'  => [7, 8, 9],
// ]
```

<a name="method-collect"></a>
#### `collect()` {.collection-method}

تُرجع الدالة `collect` نسخة (instance) جديدة من `Collection` تحتوي على العناصر الموجودة حاليًا في الـ collection:

```php
$collectionA = collect([1, 2, 3]);

$collectionB = $collectionA->collect();

$collectionB->all();

// [1, 2, 3]
```

تفيد الدالة `collect` أساسًا في تحويل [الـ lazy collections](#lazy-collections) إلى نسخ عادية من `Collection`:

```php
$lazyCollection = LazyCollection::make(function () {
    yield 1;
    yield 2;
    yield 3;
});

$collection = $lazyCollection->collect();

$collection::class;

// 'Illuminate\Support\Collection'

$collection->all();

// [1, 2, 3]
```

> [!NOTE]
> تفيد الدالة `collect` بوجه خاص عندما تكون لديك نسخة من `Enumerable` وتحتاج إلى نسخة من collection غير lazy. وبما أن `collect()` جزء من الـ contract `Enumerable`، يمكنك استخدامه بأمان للحصول على نسخة من `Collection`.

<a name="method-combine"></a>
#### `combine()` {.collection-method}

تدمج الدالة `combine` قيم الـ collection، بوصفها مفاتيح، مع قيم مصفوفة (array) أخرى أو collection آخر:

```php
$collection = collect(['name', 'age']);

$combined = $collection->combine(['George', 29]);

$combined->all();

// ['name' => 'George', 'age' => 29]
```

<a name="method-concat"></a>
#### `concat()` {.collection-method}

تُلحق الدالة `concat` قيم المصفوفة (array) أو الـ collection المعطى بنهاية collection آخر:

```php
$collection = collect(['John Doe']);

$concatenated = $collection->concat(['Jane Doe'])->concat(['name' => 'Johnny Doe']);

$concatenated->all();

// ['John Doe', 'Jane Doe', 'Johnny Doe']
```

تعيد الدالة `concat` ترقيم المفاتيح عدديًا للعناصر المضافة إلى الـ collection الأصلي. وللحفاظ على المفاتيح في الـ collections الترابطية، راجع الدالة [merge](#method-merge).

<a name="method-contains"></a>
#### `contains()` {.collection-method}

تحدّد الدالة `contains` ما إذا كان الـ collection يحتوي على عنصر معيّن. ويمكنك تمرير closure إلى الدالة `contains` لمعرفة ما إذا كان في الـ collection عنصر يطابق اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->contains(function (int $value, int $key) {
    return $value > 5;
});

// false
```

وبدلًا من ذلك، يمكنك تمرير سلسلة نصية (string) إلى الدالة `contains` لمعرفة ما إذا كان الـ collection يحتوي على قيمة عنصر معيّنة:

```php
$collection = collect(['name' => 'Desk', 'price' => 100]);

$collection->contains('Desk');

// true

$collection->contains('New York');

// false
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى الدالة `contains`، فتحدّد ما إذا كان الزوج المعطى موجودًا في الـ collection:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->contains('product', 'Bookcase');

// false
```

تستخدم الدالة `contains` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. استخدم الدالة [containsStrict](#method-containsstrict) للتصفية بالمقارنة «الصارمة».

ولمعرفة عكس `contains`، راجع الدالة [doesntContain](#method-doesntcontain).

<a name="method-containsstrict"></a>
#### `containsStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [contains](#method-contains)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-contains).

<a name="method-count"></a>
#### `count()` {.collection-method}

تُرجع الدالة `count` العدد الإجمالي للعناصر في الـ collection:

```php
$collection = collect([1, 2, 3, 4]);

$collection->count();

// 4
```

<a name="method-countBy"></a>
#### `countBy()` {.collection-method}

تحسب الدالة `countBy` عدد مرات ظهور القيم في الـ collection. وافتراضيًا تحسب الدالة عدد مرات ظهور كل عنصر، مما يتيح لك عدّ «أنواع» معيّنة من العناصر في الـ collection:

```php
$collection = collect([1, 2, 2, 2, 3]);

$counted = $collection->countBy();

$counted->all();

// [1 => 1, 2 => 3, 3 => 1]
```

ويمكنك تمرير closure إلى الدالة `countBy` لعدّ جميع العناصر حسب قيمة مخصّصة:

```php
$collection = collect(['alice@gmail.com', 'bob@yahoo.com', 'carlos@gmail.com']);

$counted = $collection->countBy(function (string $email) {
    return substr(strrchr($email, '@'), 1);
});

$counted->all();

// ['gmail.com' => 2, 'yahoo.com' => 1]
```

<a name="method-crossjoin"></a>
#### `crossJoin()` {.collection-method}

تجري الدالة `crossJoin` ضمًّا متقاطعًا (cross join) لقيم الـ collection مع المصفوفات (array) أو الـ collections المعطاة، فتُرجع الجداء الديكارتي مع جميع التراكيب الممكنة:

```php
$collection = collect([1, 2]);

$matrix = $collection->crossJoin(['a', 'b']);

$matrix->all();

/*
    [
        [1, 'a'],
        [1, 'b'],
        [2, 'a'],
        [2, 'b'],
    ]
*/

$collection = collect([1, 2]);

$matrix = $collection->crossJoin(['a', 'b'], ['I', 'II']);

$matrix->all();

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

<a name="method-dd"></a>
#### `dd()` {.collection-method}

تعرض الدالة `dd` عناصر الـ collection وتنهي تنفيذ السكربت:

```php
$collection = collect(['John Doe', 'Jane Doe']);

$collection->dd();

/*
    array:2 [
        0 => "John Doe"
        1 => "Jane Doe"
    ]
*/
```

إذا كنت لا تريد إيقاف تنفيذ السكربت، فاستخدم الدالة [dump](#method-dump) بدلًا من ذلك.

<a name="method-diff"></a>
#### `diff()` {.collection-method}

تقارن الدالة `diff` الـ collection بـ collection آخر أو بمصفوفة `array` عادية في PHP بناءً على القيم. وتُرجع القيم الموجودة في الـ collection الأصلي وغير الموجودة في الـ collection المعطى:

```php
$collection = collect([1, 2, 3, 4, 5]);

$diff = $collection->diff([2, 4, 6, 8]);

$diff->all();

// [1, 3, 5]
```

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-diff).

<a name="method-diffassoc"></a>
#### `diffAssoc()` {.collection-method}

تقارن الدالة `diffAssoc` الـ collection بـ collection آخر أو بمصفوفة `array` عادية في PHP بناءً على المفاتيح والقيم معًا. وتُرجع أزواج المفتاح / القيمة الموجودة في الـ collection الأصلي وغير الموجودة في الـ collection المعطى:

```php
$collection = collect([
    'color' => 'orange',
    'type' => 'fruit',
    'remain' => 6,
]);

$diff = $collection->diffAssoc([
    'color' => 'yellow',
    'type' => 'fruit',
    'remain' => 3,
    'used' => 6,
]);

$diff->all();

// ['color' => 'orange', 'remain' => 6]
```

<a name="method-diffassocusing"></a>
#### `diffAssocUsing()` {.collection-method}

على خلاف `diffAssoc`، تقبل `diffAssocUsing` callback يوفّره المستخدم لمقارنة الفهارس (index):

```php
$collection = collect([
    'color' => 'orange',
    'type' => 'fruit',
    'remain' => 6,
]);

$diff = $collection->diffAssocUsing([
    'Color' => 'yellow',
    'Type' => 'fruit',
    'Remain' => 3,
], 'strnatcasecmp');

$diff->all();

// ['color' => 'orange', 'remain' => 6]
```

يجب أن يكون الـ callback دالة (function) مقارنة تُرجع عددًا صحيحًا (integer) أصغر من الصفر أو يساويه أو أكبر منه. لمزيد من المعلومات، راجع توثيق PHP الخاص بالدالة [array_diff_uassoc](https://www.php.net/array_diff_uassoc#refsect1-function.array-diff-uassoc-parameters)، وهي دالة PHP التي تستخدمها الدالة `diffAssocUsing` داخليًا.

<a name="method-diffkeys"></a>
#### `diffKeys()` {.collection-method}

تقارن الدالة `diffKeys` الـ collection بـ collection آخر أو بمصفوفة `array` عادية في PHP بناءً على المفاتيح. وتُرجع أزواج المفتاح / القيمة الموجودة في الـ collection الأصلي وغير الموجودة في الـ collection المعطى:

```php
$collection = collect([
    'one' => 10,
    'two' => 20,
    'three' => 30,
    'four' => 40,
    'five' => 50,
]);

$diff = $collection->diffKeys([
    'two' => 2,
    'four' => 4,
    'six' => 6,
    'eight' => 8,
]);

$diff->all();

// ['one' => 10, 'three' => 30, 'five' => 50]
```

<a name="method-doesntcontain"></a>
#### `doesntContain()` {.collection-method}

تحدّد الدالة `doesntContain` ما إذا كان الـ collection لا يحتوي على عنصر معيّن. ويمكنك تمرير closure إلى الدالة `doesntContain` لمعرفة ما إذا كان لا يوجد في الـ collection عنصر يطابق اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->doesntContain(function (int $value, int $key) {
    return $value < 5;
});

// false
```

وبدلًا من ذلك، يمكنك تمرير سلسلة نصية (string) إلى الدالة `doesntContain` لمعرفة ما إذا كان الـ collection لا يحتوي على قيمة عنصر معيّنة:

```php
$collection = collect(['name' => 'Desk', 'price' => 100]);

$collection->doesntContain('Table');

// true

$collection->doesntContain('Desk');

// false
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى الدالة `doesntContain`، فتحدّد ما إذا كان الزوج المعطى غير موجود في الـ collection:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->doesntContain('product', 'Bookcase');

// true
```

تستخدم الدالة `doesntContain` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها.

<a name="method-doesntcontainstrict"></a>
#### `doesntContainStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [doesntContain](#method-doesntcontain)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-dot"></a>
#### `dot()` {.collection-method}

تسطّح الدالة `dot` collection متعدد الأبعاد في collection أحادي المستوى يستخدم صيغة «النقاط» (dot notation) للدلالة على العمق:

```php
$collection = collect(['products' => ['desk' => ['price' => 100]]]);

$flattened = $collection->dot();

$flattened->all();

// ['products.desk.price' => 100]
```

<a name="method-dump"></a>
#### `dump()` {.collection-method}

تعرض الدالة `dump` عناصر الـ collection:

```php
$collection = collect(['John Doe', 'Jane Doe']);

$collection->dump();

/*
    array:2 [
        0 => "John Doe"
        1 => "Jane Doe"
    ]
*/
```

إذا أردت إيقاف تنفيذ السكربت بعد عرض الـ collection، فاستخدم الدالة [dd](#method-dd) بدلًا من ذلك.

<a name="method-duplicates"></a>
#### `duplicates()` {.collection-method}

تجلب الدالة `duplicates` القيم المكرَّرة من الـ collection وتُرجعها:

```php
$collection = collect(['a', 'b', 'a', 'c', 'b']);

$collection->duplicates();

// [2 => 'a', 4 => 'b']
```

إذا كان الـ collection يحتوي على مصفوفات (array) أو كائنات (object)، فيمكنك تمرير مفتاح السمات (attribute) التي تريد فحص تكرار قيمها:

```php
$employees = collect([
    ['email' => 'abigail@example.com', 'position' => 'Developer'],
    ['email' => 'james@example.com', 'position' => 'Designer'],
    ['email' => 'victoria@example.com', 'position' => 'Developer'],
]);

$employees->duplicates('position');

// [2 => 'Developer']
```

<a name="method-duplicatesstrict"></a>
#### `duplicatesStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [duplicates](#method-duplicates)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-each"></a>
#### `each()` {.collection-method}

تمرّ الدالة `each` على عناصر الـ collection وتمرّر كل عنصر إلى closure:

```php
$collection = collect([1, 2, 3, 4]);

$collection->each(function (int $item, int $key) {
    // ...
});
```

إذا أردت التوقف عن المرور على العناصر، فيمكنك إرجاع `false` من الـ closure:

```php
$collection->each(function (int $item, int $key) {
    if (/* condition */) {
        return false;
    }
});
```

<a name="method-eachspread"></a>
#### `eachSpread()` {.collection-method}

تمرّ الدالة `eachSpread` على عناصر الـ collection، وتمرّر قيمة كل عنصر متداخل (nested) إلى الـ callback المعطى:

```php
$collection = collect([['John Doe', 35], ['Jane Doe', 33]]);

$collection->eachSpread(function (string $name, int $age) {
    // ...
});
```

يمكنك التوقف عن المرور على العناصر بإرجاع `false` من الـ callback:

```php
$collection->eachSpread(function (string $name, int $age) {
    return false;
});
```

<a name="method-ensure"></a>
#### `ensure()` {.collection-method}

يمكن استخدام الدالة `ensure` للتحقق من أن جميع عناصر الـ collection من نوع (type) معيّن أو من قائمة أنواع. وإلا سيُرمى الاستثناء `UnexpectedValueException`:

```php
return $collection->ensure(User::class);

return $collection->ensure([User::class, Customer::class]);
```

ويمكن أيضًا تحديد الأنواع الأولية مثل `string` و`int` و`float` و`bool` و`array`:

```php
return $collection->ensure('int');
```

> [!WARNING]
> لا تضمن الدالة `ensure` ألا تُضاف إلى الـ collection عناصر من أنواع مختلفة في وقت لاحق.

<a name="method-every"></a>
#### `every()` {.collection-method}

يمكن استخدام الدالة `every` للتحقق من أن جميع عناصر الـ collection تجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->every(function (int $value, int $key) {
    return $value > 2;
});

// false
```

إذا كان الـ collection فارغًا، فستُرجع الدالة `every` القيمة true:

```php
$collection = collect([]);

$collection->every(function (int $value, int $key) {
    return $value > 2;
});

// true
```

<a name="method-except"></a>
#### `except()` {.collection-method}

تُرجع الدالة `except` جميع عناصر الـ collection باستثناء العناصر ذات المفاتيح المحدّدة:

```php
$collection = collect(['product_id' => 1, 'price' => 100, 'discount' => false]);

$filtered = $collection->except(['price', 'discount']);

$filtered->all();

// ['product_id' => 1]
```

ولمعرفة عكس `except`، راجع الدالة [only](#method-only).

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-except).

<a name="method-filter"></a>
#### `filter()` {.collection-method}

تصفّي الدالة `filter` الـ collection باستخدام الـ callback المعطى، وتُبقي فقط على العناصر التي تجتاز اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4]);

$filtered = $collection->filter(function (int $value, int $key) {
    return $value > 2;
});

$filtered->all();

// [3, 4]
```

وإذا لم يُمرَّر callback، فستُزال جميع مداخل الـ collection التي تكافئ `false`:

```php
$collection = collect([1, 2, 3, null, false, '', 0, []]);

$collection->filter()->all();

// [1, 2, 3]
```

ولمعرفة عكس `filter`، راجع الدالة [reject](#method-reject).

<a name="method-first"></a>
#### `first()` {.collection-method}

تُرجع الدالة `first` أول عنصر في الـ collection يجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->first(function (int $value, int $key) {
    return $value > 2;
});

// 3
```

ويمكنك أيضًا استدعاء الدالة `first` دون أي وسائط (argument) للحصول على أول عنصر في الـ collection. وإذا كان الـ collection فارغًا، تُرجَع القيمة `null`:

```php
collect([1, 2, 3, 4])->first();

// 1
```

<a name="method-first-or-fail"></a>
#### `firstOrFail()` {.collection-method}

الدالة `firstOrFail` مطابقة للدالة `first`، غير أنه إذا لم يُعثر على أي نتيجة، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
collect([1, 2, 3, 4])->firstOrFail(function (int $value, int $key) {
    return $value > 5;
});

// Throws ItemNotFoundException...
```

ويمكنك أيضًا استدعاء الدالة `firstOrFail` دون أي وسائط (argument) للحصول على أول عنصر في الـ collection. وإذا كان الـ collection فارغًا، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
collect([])->firstOrFail();

// Throws ItemNotFoundException...
```

<a name="method-first-where"></a>
#### `firstWhere()` {.collection-method}

تُرجع الدالة `firstWhere` أول عنصر في الـ collection يحمل زوج المفتاح / القيمة المعطى:

```php
$collection = collect([
    ['name' => 'Regena', 'age' => null],
    ['name' => 'Linda', 'age' => 14],
    ['name' => 'Diego', 'age' => 23],
    ['name' => 'Linda', 'age' => 84],
]);

$collection->firstWhere('name', 'Linda');

// ['name' => 'Linda', 'age' => 14]
```

ويمكنك أيضًا استدعاء الدالة `firstWhere` مع معامل مقارنة (operator):

```php
$collection->firstWhere('age', '>=', 18);

// ['name' => 'Diego', 'age' => 23]
```

وكما في الدالة [where](#method-where)، يمكنك تمرير وسيط (argument) واحد إلى الدالة `firstWhere`. في هذه الحالة، ستُرجع الدالة `firstWhere` أول عنصر تكون قيمة مفتاحه المعطى «صحيحة» (truthy):

```php
$collection->firstWhere('age');

// ['name' => 'Linda', 'age' => 14]
```

<a name="method-flatmap"></a>
#### `flatMap()` {.collection-method}

تمرّ الدالة `flatMap` على الـ collection وتمرّر كل قيمة إلى الـ closure المعطى. وللـ closure حرية تعديل العنصر وإرجاعه، فيتكوّن بذلك collection جديد من العناصر المعدَّلة. ثم تُسطَّح المصفوفة (array) بمستوى واحد:

```php
$collection = collect([
    ['name' => 'Sally'],
    ['school' => 'Arkansas'],
    ['age' => 28]
]);

$flattened = $collection->flatMap(function (array $values) {
    return array_map('strtoupper', $values);
});

$flattened->all();

// ['name' => 'SALLY', 'school' => 'ARKANSAS', 'age' => '28'];
```

<a name="method-flatten"></a>
#### `flatten()` {.collection-method}

تسطّح الدالة `flatten` collection متعدد الأبعاد في بُعد واحد:

```php
$collection = collect([
    'name' => 'Taylor',
    'languages' => [
        'PHP', 'JavaScript'
    ]
]);

$flattened = $collection->flatten();

$flattened->all();

// ['Taylor', 'PHP', 'JavaScript'];
```

وعند الحاجة، يمكنك تمرير وسيط (argument) «العمق» (depth) إلى الدالة `flatten`:

```php
$collection = collect([
    'Apple' => [
        [
            'name' => 'iPhone 6S',
            'brand' => 'Apple'
        ],
    ],
    'Samsung' => [
        [
            'name' => 'Galaxy S7',
            'brand' => 'Samsung'
        ],
    ],
]);

$products = $collection->flatten(1);

$products->values()->all();

/*
    [
        ['name' => 'iPhone 6S', 'brand' => 'Apple'],
        ['name' => 'Galaxy S7', 'brand' => 'Samsung'],
    ]
*/
```

في هذا المثال، كان استدعاء `flatten` دون تحديد العمق سيسطّح المصفوفات (array) المتداخلة (nested) أيضًا، فتكون النتيجة `['iPhone 6S', 'Apple', 'Galaxy S7', 'Samsung']`. أما تحديد العمق فيتيح لك تحديد عدد المستويات التي ستُسطَّح فيها المصفوفات المتداخلة.

<a name="method-flip"></a>
#### `flip()` {.collection-method}

تبدّل الدالة `flip` بين مفاتيح الـ collection وقيمها المقابلة:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$flipped = $collection->flip();

$flipped->all();

// ['Taylor' => 'name', 'Laravel' => 'framework']
```

<a name="method-forget"></a>
#### `forget()` {.collection-method}

تزيل الدالة `forget` عنصرًا من الـ collection بحسب مفتاحه:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

// Forget a single key...
$collection->forget('name');

// ['framework' => 'Laravel']

// Forget multiple keys...
$collection->forget(['name', 'framework']);

// []
```

> [!WARNING]
> على خلاف معظم دوال (method) الـ collections الأخرى، لا تُرجع الدالة `forget` collection جديدًا معدَّلًا؛ بل تعدّل الـ collection الذي استُدعيت عليه وتُرجعه.

<a name="method-forpage"></a>
#### `forPage()` {.collection-method}

تُرجع الدالة `forPage` collection جديدًا يحتوي على العناصر التي ستظهر في رقم صفحة معيّن. وهي تقبل رقم الصفحة وسيطًا (argument) أول، وعدد العناصر المعروضة في كل صفحة وسيطًا ثانيًا:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9]);

$chunk = $collection->forPage(2, 3);

$chunk->all();

// [4, 5, 6]
```

<a name="method-fromjson"></a>
#### `fromJson()` {.collection-method}

تنشئ الدالة `fromJson` الثابتة (static) نسخة (instance) جديدة من الـ collection بفك ترميز سلسلة JSON نصية (string) معطاة باستخدام الدالة `json_decode` في PHP:

```php
use Illuminate\Support\Collection;

$json = json_encode([
    'name' => 'Taylor Otwell',
    'role' => 'Developer',
    'status' => 'Active',
]);

$collection = Collection::fromJson($json);
```

<a name="method-get"></a>
#### `get()` {.collection-method}

تُرجع الدالة `get` العنصر الموجود عند مفتاح معيّن. وإذا لم يكن المفتاح موجودًا، تُرجَع القيمة `null`:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$value = $collection->get('name');

// Taylor
```

ويمكنك اختياريًا تمرير قيمة افتراضية وسيطًا (argument) ثانيًا:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$value = $collection->get('age', 34);

// 34
```

بل يمكنك تمرير callback بوصفه قيمتها الافتراضية. وستُرجَع نتيجة الـ callback إذا لم يكن المفتاح المحدّد موجودًا:

```php
$collection->get('email', function () {
    return 'taylor@example.com';
});

// taylor@example.com
```

<a name="method-groupby"></a>
#### `groupBy()` {.collection-method}

تجمّع الدالة `groupBy` عناصر الـ collection بحسب مفتاح معيّن:

```php
$collection = collect([
    ['account_id' => 'account-x10', 'product' => 'Chair'],
    ['account_id' => 'account-x10', 'product' => 'Bookcase'],
    ['account_id' => 'account-x11', 'product' => 'Desk'],
]);

$grouped = $collection->groupBy('account_id');

$grouped->all();

/*
    [
        'account-x10' => [
            ['account_id' => 'account-x10', 'product' => 'Chair'],
            ['account_id' => 'account-x10', 'product' => 'Bookcase'],
        ],
        'account-x11' => [
            ['account_id' => 'account-x11', 'product' => 'Desk'],
        ],
    ]
*/
```

وبدلًا من تمرير `key` نصيًا، يمكنك تمرير callback. ويجب أن يُرجع الـ callback القيمة التي تريد تجميع العناصر بحسبها:

```php
$grouped = $collection->groupBy(function (array $item, int $key) {
    return substr($item['account_id'], -3);
});

$grouped->all();

/*
    [
        'x10' => [
            ['account_id' => 'account-x10', 'product' => 'Chair'],
            ['account_id' => 'account-x10', 'product' => 'Bookcase'],
        ],
        'x11' => [
            ['account_id' => 'account-x11', 'product' => 'Desk'],
        ],
    ]
*/
```

ويمكن تمرير عدة معايير للتجميع في مصفوفة (array). وسيُطبَّق كل عنصر من المصفوفة على المستوى المقابل له داخل المصفوفة متعددة الأبعاد:

```php
$data = new Collection([
    10 => ['user' => 1, 'skill' => 1, 'roles' => ['Role_1', 'Role_3']],
    20 => ['user' => 2, 'skill' => 1, 'roles' => ['Role_1', 'Role_2']],
    30 => ['user' => 3, 'skill' => 2, 'roles' => ['Role_1']],
    40 => ['user' => 4, 'skill' => 2, 'roles' => ['Role_2']],
]);

$result = $data->groupBy(['skill', function (array $item) {
    return $item['roles'];
}], preserveKeys: true);

/*
[
    1 => [
        'Role_1' => [
            10 => ['user' => 1, 'skill' => 1, 'roles' => ['Role_1', 'Role_3']],
            20 => ['user' => 2, 'skill' => 1, 'roles' => ['Role_1', 'Role_2']],
        ],
        'Role_3' => [
            10 => ['user' => 1, 'skill' => 1, 'roles' => ['Role_1', 'Role_3']],
        ],
        'Role_2' => [
            20 => ['user' => 2, 'skill' => 1, 'roles' => ['Role_1', 'Role_2']],
        ],
    ],
    2 => [
        'Role_1' => [
            30 => ['user' => 3, 'skill' => 2, 'roles' => ['Role_1']],
        ],
        'Role_2' => [
            40 => ['user' => 4, 'skill' => 2, 'roles' => ['Role_2']],
        ],
    ],
];
*/
```

<a name="method-has"></a>
#### `has()` {.collection-method}

تحدّد الدالة `has` ما إذا كان مفتاح معيّن موجودًا في الـ collection:

```php
$collection = collect(['account_id' => 1, 'product' => 'Desk', 'amount' => 5]);

$collection->has('product');

// true

$collection->has(['product', 'amount']);

// true

$collection->has(['amount', 'price']);

// false
```

<a name="method-hasany"></a>
#### `hasAny()` {.collection-method}

تحدّد الدالة `hasAny` ما إذا كان أي من المفاتيح المعطاة موجودًا في الـ collection:

```php
$collection = collect(['account_id' => 1, 'product' => 'Desk', 'amount' => 5]);

$collection->hasAny(['product', 'price']);

// true

$collection->hasAny(['name', 'price']);

// false
```

<a name="method-hasmany"></a>
#### `hasMany()` {.collection-method}

تحدّد الدالة `hasMany` ما إذا كان الـ collection يحتوي على عدة عناصر:

```php
collect([])->hasMany();

// false

collect(['1'])->hasMany();

// false

collect([1, 2, 3])->hasMany();

// true

collect([
    ['age' => 2],
    ['age' => 3],
])->hasMany(fn ($item) => $item['age'] === 2);

// false
```

<a name="method-hassole"></a>
#### `hasSole()` {.collection-method}

تحدّد الدالة `hasSole` ما إذا كان الـ collection يحتوي على عنصر واحد فقط، مع إمكانية مطابقة معايير معيّنة:

```php
collect([])->hasSole();

// false

collect(['1'])->hasSole();

// true

collect([1, 2, 3])->hasSole(fn (int $item) => $item === 2);

// true
```

<a name="method-implode"></a>
#### `implode()` {.collection-method}

تدمج الدالة `implode` عناصر الـ collection في سلسلة نصية (string). وتعتمد وسائطها (argument) على نوع (type) العناصر في الـ collection. فإذا كان الـ collection يحتوي على مصفوفات (array) أو كائنات (object)، فعليك تمرير مفتاح السمات (attribute) التي تريد دمجها، والسلسلة «الرابطة» (glue) التي تريد وضعها بين القيم:

```php
$collection = collect([
    ['account_id' => 1, 'product' => 'Desk'],
    ['account_id' => 2, 'product' => 'Chair'],
]);

$collection->implode('product', ', ');

// 'Desk, Chair'
```

وإذا كان الـ collection يحتوي على سلاسل نصية بسيطة أو قيم عددية، فعليك تمرير السلسلة «الرابطة» وسيطًا وحيدًا إليها:

```php
collect([1, 2, 3, 4, 5])->implode('-');

// '1-2-3-4-5'
```

ويمكنك تمرير closure إلى الدالة `implode` إذا أردت تنسيق القيم التي يجري دمجها:

```php
$collection->implode(function (array $item, int $key) {
    return strtoupper($item['product']);
}, ', ');

// 'DESK, CHAIR'
```

<a name="method-intersect"></a>
#### `intersect()` {.collection-method}

تزيل الدالة `intersect` من الـ collection الأصلي أي قيم غير موجودة في المصفوفة (array) أو الـ collection المعطى. ويحافظ الـ collection الناتج على مفاتيح الـ collection الأصلي:

```php
$collection = collect(['Desk', 'Sofa', 'Chair']);

$intersect = $collection->intersect(['Desk', 'Chair', 'Bookcase']);

$intersect->all();

// [0 => 'Desk', 2 => 'Chair']
```

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-intersect).

<a name="method-intersectusing"></a>
#### `intersectUsing()` {.collection-method}

تزيل الدالة `intersectUsing` من الـ collection الأصلي أي قيم غير موجودة في المصفوفة (array) أو الـ collection المعطى، مستخدمةً callback مخصّصًا لمقارنة القيم. ويحافظ الـ collection الناتج على مفاتيح الـ collection الأصلي:

```php
$collection = collect(['Desk', 'Sofa', 'Chair']);

$intersect = $collection->intersectUsing(['desk', 'chair', 'bookcase'], function (string $a, string $b) {
    return strcasecmp($a, $b);
});

$intersect->all();

// [0 => 'Desk', 2 => 'Chair']
```

<a name="method-intersectAssoc"></a>
#### `intersectAssoc()` {.collection-method}

تقارن الدالة `intersectAssoc` الـ collection الأصلي بـ collection آخر أو بمصفوفة (array)، فتُرجع أزواج المفتاح / القيمة الموجودة في جميع الـ collections المعطاة:

```php
$collection = collect([
    'color' => 'red',
    'size' => 'M',
    'material' => 'cotton'
]);

$intersect = $collection->intersectAssoc([
    'color' => 'blue',
    'size' => 'M',
    'material' => 'polyester'
]);

$intersect->all();

// ['size' => 'M']
```

<a name="method-intersectassocusing"></a>
#### `intersectAssocUsing()` {.collection-method}

تقارن الدالة `intersectAssocUsing` الـ collection الأصلي بـ collection آخر أو بمصفوفة (array)، فتُرجع أزواج المفتاح / القيمة الموجودة في كليهما، مستخدمةً callback مخصّصًا لمقارنة المفاتيح:

```php
$collection = collect([
    'color' => 'red',
    'Size' => 'M',
    'material' => 'cotton',
]);

$intersect = $collection->intersectAssocUsing([
    'color' => 'blue',
    'size' => 'M',
    'material' => 'polyester',
], function (string $a, string $b) {
    return strcasecmp($a, $b);
});

$intersect->all();

// ['Size' => 'M']
```

<a name="method-intersectbykeys"></a>
#### `intersectByKeys()` {.collection-method}

تزيل الدالة `intersectByKeys` من الـ collection الأصلي أي مفاتيح، مع قيمها المقابلة، غير موجودة في المصفوفة (array) أو الـ collection المعطى:

```php
$collection = collect([
    'serial' => 'UX301', 'type' => 'screen', 'year' => 2009,
]);

$intersect = $collection->intersectByKeys([
    'reference' => 'UX404', 'type' => 'tab', 'year' => 2011,
]);

$intersect->all();

// ['type' => 'screen', 'year' => 2009]
```

<a name="method-isempty"></a>
#### `isEmpty()` {.collection-method}

تُرجع الدالة `isEmpty` القيمة `true` إذا كان الـ collection فارغًا؛ وإلا تُرجَع القيمة `false`:

```php
collect([])->isEmpty();

// true
```

<a name="method-isnotempty"></a>
#### `isNotEmpty()` {.collection-method}

تُرجع الدالة `isNotEmpty` القيمة `true` إذا كان الـ collection غير فارغ؛ وإلا تُرجَع القيمة `false`:

```php
collect([])->isNotEmpty();

// false
```

<a name="method-join"></a>
#### `join()` {.collection-method}

تدمج الدالة `join` قيم الـ collection في سلسلة نصية (string). ومن خلال وسيطها (argument) الثاني، يمكنك أيضًا تحديد كيفية إلحاق العنصر الأخير بالسلسلة النصية:

```php
collect(['a', 'b', 'c'])->join(', '); // 'a, b, c'
collect(['a', 'b', 'c'])->join(', ', ', and '); // 'a, b, and c'
collect(['a', 'b'])->join(', ', ' and '); // 'a and b'
collect(['a'])->join(', ', ' and '); // 'a'
collect([])->join(', ', ' and '); // ''
```

<a name="method-keyby"></a>
#### `keyBy()` {.collection-method}

تجعل الدالة `keyBy` المفتاح المعطى مفتاحًا للـ collection. وإذا كان لعدة عناصر المفتاح نفسه، فلن يظهر في الـ collection الجديد سوى العنصر الأخير:

```php
$collection = collect([
    ['product_id' => 'prod-100', 'name' => 'Desk'],
    ['product_id' => 'prod-200', 'name' => 'Chair'],
]);

$keyed = $collection->keyBy('product_id');

$keyed->all();

/*
    [
        'prod-100' => ['product_id' => 'prod-100', 'name' => 'Desk'],
        'prod-200' => ['product_id' => 'prod-200', 'name' => 'Chair'],
    ]
*/
```

ويمكنك أيضًا تمرير callback إليها. ويجب أن يُرجع الـ callback القيمة التي ستُستخدم مفتاحًا للـ collection:

```php
$keyed = $collection->keyBy(function (array $item, int $key) {
    return strtoupper($item['product_id']);
});

$keyed->all();

/*
    [
        'PROD-100' => ['product_id' => 'prod-100', 'name' => 'Desk'],
        'PROD-200' => ['product_id' => 'prod-200', 'name' => 'Chair'],
    ]
*/
```

<a name="method-keys"></a>
#### `keys()` {.collection-method}

تُرجع الدالة `keys` جميع مفاتيح الـ collection:

```php
$collection = collect([
    'prod-100' => ['product_id' => 'prod-100', 'name' => 'Desk'],
    'prod-200' => ['product_id' => 'prod-200', 'name' => 'Chair'],
]);

$keys = $collection->keys();

$keys->all();

// ['prod-100', 'prod-200']
```

<a name="method-last"></a>
#### `last()` {.collection-method}

تُرجع الدالة `last` آخر عنصر في الـ collection يجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->last(function (int $value, int $key) {
    return $value < 3;
});

// 2
```

ويمكنك أيضًا استدعاء الدالة `last` دون أي وسائط (argument) للحصول على آخر عنصر في الـ collection. وإذا كان الـ collection فارغًا، تُرجَع القيمة `null`:

```php
collect([1, 2, 3, 4])->last();

// 4
```

<a name="method-lazy"></a>
#### `lazy()` {.collection-method}

تُرجع الدالة `lazy` نسخة (instance) جديدة من [LazyCollection](#lazy-collections) انطلاقًا من مصفوفة (array) العناصر الأساسية:

```php
$lazyCollection = collect([1, 2, 3, 4])->lazy();

$lazyCollection::class;

// Illuminate\Support\LazyCollection

$lazyCollection->all();

// [1, 2, 3, 4]
```

وهذا مفيد بوجه خاص عندما تحتاج إلى إجراء عمليات تحويل على `Collection` ضخم يحتوي على عناصر كثيرة:

```php
$count = $hugeCollection
    ->lazy()
    ->where('country', 'FR')
    ->where('balance', '>', '100')
    ->count();
```

بتحويل الـ collection إلى `LazyCollection`، نتجنّب الحاجة إلى حجز قدر هائل من الذاكرة الإضافية. ورغم أن الـ collection الأصلي ما زال يحتفظ بقيمه _هو_ في الذاكرة، فإن عمليات التصفية اللاحقة لن تفعل ذلك. ولذلك لن تُحجز عمليًا أي ذاكرة إضافية عند تصفية نتائج الـ collection.

<a name="method-macro"></a>
#### `macro()` {.collection-method}

تتيح لك الدالة `macro` الثابتة (static) إضافة دوال (method) إلى الصنف `Collection` أثناء التشغيل. راجع التوثيق الخاص بـ[توسيع الـ collections](#extending-collections) لمزيد من المعلومات.

<a name="method-make"></a>
#### `make()` {.collection-method}

تنشئ الدالة `make` الثابتة (static) نسخة (instance) جديدة من الـ collection. راجع قسم [إنشاء الـ collections](#creating-collections).

```php
use Illuminate\Support\Collection;

$collection = Collection::make([1, 2, 3]);
```

<a name="method-map"></a>
#### `map()` {.collection-method}

تمرّ الدالة `map` على الـ collection وتمرّر كل قيمة إلى الـ callback المعطى. وللـ callback حرية تعديل العنصر وإرجاعه، فيتكوّن بذلك collection جديد من العناصر المعدَّلة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$multiplied = $collection->map(function (int $item, int $key) {
    return $item * 2;
});

$multiplied->all();

// [2, 4, 6, 8, 10]
```

> [!NOTE]
> كما في معظم دوال (method) الـ collections الأخرى، تُرجع `map` نسخة (instance) جديدة من الـ collection؛ ولا تعدّل الـ collection الذي استُدعيت عليه. وإذا أردت تحويل الـ collection الأصلي، فاستخدم الدالة [transform](#method-transform).

<a name="method-mapinto"></a>
#### `mapInto()` {.collection-method}

تمرّ الدالة `mapInto()` على الـ collection، وتنشئ نسخة (instance) جديدة من الصنف (class) المعطى بتمرير القيمة إلى الـ constructor:

```php
class Currency
{
    /**
     * Create a new currency instance.
     */
    function __construct(
        public string $code,
    ) {}
}

$collection = collect(['USD', 'EUR', 'GBP']);

$currencies = $collection->mapInto(Currency::class);

$currencies->all();

// [Currency('USD'), Currency('EUR'), Currency('GBP')]
```

<a name="method-mapspread"></a>
#### `mapSpread()` {.collection-method}

تمرّ الدالة `mapSpread` على عناصر الـ collection، وتمرّر قيمة كل عنصر متداخل (nested) إلى الـ closure المعطى. وللـ closure حرية تعديل العنصر وإرجاعه، فيتكوّن بذلك collection جديد من العناصر المعدَّلة:

```php
$collection = collect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);

$chunks = $collection->chunk(2);

$sequence = $chunks->mapSpread(function (int $even, int $odd) {
    return $even + $odd;
});

$sequence->all();

// [1, 5, 9, 13, 17]
```

<a name="method-maptogroups"></a>
#### `mapToGroups()` {.collection-method}

تجمّع الدالة `mapToGroups` عناصر الـ collection بحسب الـ closure المعطى. ويجب أن يُرجع الـ closure مصفوفة ترابطية (associative array) تحتوي على زوج مفتاح / قيمة واحد، فيتكوّن بذلك collection جديد من القيم المجمّعة:

```php
$collection = collect([
    [
        'name' => 'John Doe',
        'department' => 'Sales',
    ],
    [
        'name' => 'Jane Doe',
        'department' => 'Sales',
    ],
    [
        'name' => 'Johnny Doe',
        'department' => 'Marketing',
    ]
]);

$grouped = $collection->mapToGroups(function (array $item, int $key) {
    return [$item['department'] => $item['name']];
});

$grouped->all();

/*
    [
        'Sales' => ['John Doe', 'Jane Doe'],
        'Marketing' => ['Johnny Doe'],
    ]
*/

$grouped->get('Sales')->all();

// ['John Doe', 'Jane Doe']
```

<a name="method-mapwithkeys"></a>
#### `mapWithKeys()` {.collection-method}

تمرّ الدالة `mapWithKeys` على الـ collection وتمرّر كل قيمة إلى الـ callback المعطى. ويجب أن يُرجع الـ callback مصفوفة ترابطية (associative array) تحتوي على زوج مفتاح / قيمة واحد:

```php
$collection = collect([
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
]);

$keyed = $collection->mapWithKeys(function (array $item, int $key) {
    return [$item['email'] => $item['name']];
});

$keyed->all();

/*
    [
        'john@example.com' => 'John',
        'jane@example.com' => 'Jane',
    ]
*/
```

<a name="method-max"></a>
#### `max()` {.collection-method}

تُرجع الدالة `max` القيمة العظمى لمفتاح معيّن:

```php
$max = collect([
    ['foo' => 10],
    ['foo' => 20]
])->max('foo');

// 20

$max = collect([1, 2, 3, 4, 5])->max();

// 5
```

<a name="method-median"></a>
#### `median()` {.collection-method}

تُرجع الدالة `median` [القيمة الوسيطة](https://en.wikipedia.org/wiki/Median) لمفتاح معيّن:

```php
$median = collect([
    ['foo' => 10],
    ['foo' => 10],
    ['foo' => 20],
    ['foo' => 40]
])->median('foo');

// 15

$median = collect([1, 1, 2, 4])->median();

// 1.5
```

<a name="method-merge"></a>
#### `merge()` {.collection-method}

تدمج الدالة `merge` المصفوفة (array) أو الـ collection المعطى مع الـ collection الأصلي. وإذا طابق مفتاح نصي في العناصر المعطاة مفتاحًا نصيًا في الـ collection الأصلي، فستحلّ قيمة العنصر المعطى محل القيمة في الـ collection الأصلي:

```php
$collection = collect(['product_id' => 1, 'price' => 100]);

$merged = $collection->merge(['price' => 200, 'discount' => false]);

$merged->all();

// ['product_id' => 1, 'price' => 200, 'discount' => false]
```

وإذا كانت مفاتيح العنصر المعطى عددية، فستُلحق القيم بنهاية الـ collection:

```php
$collection = collect(['Desk', 'Chair']);

$merged = $collection->merge(['Bookcase', 'Door']);

$merged->all();

// ['Desk', 'Chair', 'Bookcase', 'Door']
```

<a name="method-mergerecursive"></a>
#### `mergeRecursive()` {.collection-method}

تدمج الدالة `mergeRecursive` المصفوفة (array) أو الـ collection المعطى مع الـ collection الأصلي بصورة تعاودية (recursive). وإذا طابق مفتاح نصي في العناصر المعطاة مفتاحًا نصيًا في الـ collection الأصلي، فتُدمج قيم هذين المفتاحين معًا في مصفوفة، ويجري ذلك بصورة تعاودية:

```php
$collection = collect(['product_id' => 1, 'price' => 100]);

$merged = $collection->mergeRecursive([
    'product_id' => 2,
    'price' => 200,
    'discount' => false
]);

$merged->all();

// ['product_id' => [1, 2], 'price' => [100, 200], 'discount' => false]
```

<a name="method-min"></a>
#### `min()` {.collection-method}

تُرجع الدالة `min` القيمة الصغرى لمفتاح معيّن:

```php
$min = collect([
    ['foo' => 10],
    ['foo' => 20]
])->min('foo');

// 10

$min = collect([1, 2, 3, 4, 5])->min();

// 1
```

<a name="method-mode"></a>
#### `mode()` {.collection-method}

تُرجع الدالة `mode` [المنوال](https://en.wikipedia.org/wiki/Mode_(statistics)) لمفتاح معيّن:

```php
$mode = collect([
    ['foo' => 10],
    ['foo' => 10],
    ['foo' => 20],
    ['foo' => 40]
])->mode('foo');

// [10]

$mode = collect([1, 1, 2, 4])->mode();

// [1]

$mode = collect([1, 1, 2, 2])->mode();

// [1, 2]
```

<a name="method-multiply"></a>
#### `multiply()` {.collection-method}

تنشئ الدالة `multiply` العدد المحدّد من النسخ لجميع عناصر الـ collection:

```php
$users = collect([
    ['name' => 'User #1', 'email' => 'user1@example.com'],
    ['name' => 'User #2', 'email' => 'user2@example.com'],
])->multiply(3);

/*
    [
        ['name' => 'User #1', 'email' => 'user1@example.com'],
        ['name' => 'User #2', 'email' => 'user2@example.com'],
        ['name' => 'User #1', 'email' => 'user1@example.com'],
        ['name' => 'User #2', 'email' => 'user2@example.com'],
        ['name' => 'User #1', 'email' => 'user1@example.com'],
        ['name' => 'User #2', 'email' => 'user2@example.com'],
    ]
*/
```

<a name="method-nth"></a>
#### `nth()` {.collection-method}

تنشئ الدالة `nth` collection جديدًا يتكوّن من عنصر واحد من كل n عناصر:

```php
$collection = collect(['a', 'b', 'c', 'd', 'e', 'f']);

$collection->nth(4);

// ['a', 'e']
```

ويمكنك اختياريًا تمرير إزاحة بداية وسيطًا (argument) ثانيًا:

```php
$collection->nth(4, 1);

// ['b', 'f']
```

<a name="method-only"></a>
#### `only()` {.collection-method}

تُرجع الدالة `only` عناصر الـ collection ذات المفاتيح المحدّدة:

```php
$collection = collect([
    'product_id' => 1,
    'name' => 'Desk',
    'price' => 100,
    'discount' => false
]);

$filtered = $collection->only(['product_id', 'name']);

$filtered->all();

// ['product_id' => 1, 'name' => 'Desk']
```

ولمعرفة عكس `only`، راجع الدالة [except](#method-except).

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-only).

<a name="method-pad"></a>
#### `pad()` {.collection-method}

تملأ الدالة `pad` المصفوفة (array) بالقيمة المعطاة إلى أن تبلغ المصفوفة الحجم المحدّد. وتعمل مثل الدالة [array_pad](https://secure.php.net/manual/en/function.array-pad.php) في PHP.

وللحشو من اليسار، عليك تحديد حجم سالب. ولا يحدث أي حشو إذا كانت القيمة المطلقة للحجم المعطى أقل من طول المصفوفة أو تساويه:

```php
$collection = collect(['A', 'B', 'C']);

$filtered = $collection->pad(5, 0);

$filtered->all();

// ['A', 'B', 'C', 0, 0]

$filtered = $collection->pad(-5, 0);

$filtered->all();

// [0, 0, 'A', 'B', 'C']
```

<a name="method-partition"></a>
#### `partition()` {.collection-method}

يمكن الجمع بين الدالة `partition` وتفكيك المصفوفات (array destructuring) في PHP لفصل العناصر التي تجتاز اختبار صحة معيّنًا عن التي لا تجتازه:

```php
$collection = collect([1, 2, 3, 4, 5, 6]);

[$underThree, $equalOrAboveThree] = $collection->partition(function (int $i) {
    return $i < 3;
});

$underThree->all();

// [1, 2]

$equalOrAboveThree->all();

// [3, 4, 5, 6]
```

> [!NOTE]
> يتغيّر سلوكها عند التعامل مع [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-partition).

<a name="method-percentage"></a>
#### `percentage()` {.collection-method}

يمكن استخدام الدالة `percentage` لكي تعرف بسرعة النسبة المئوية لعناصر الـ collection التي تجتاز اختبار صحة معيّنًا:

```php
$collection = collect([1, 1, 2, 2, 2, 3]);

$percentage = $collection->percentage(fn (int $value) => $value === 1);

// 33.33
```

افتراضيًا، تُقرَّب النسبة المئوية إلى منزلتين عشريتين. ولكن يمكنك تخصيص هذا السلوك بتمرير وسيط (argument) ثانٍ إليها:

```php
$percentage = $collection->percentage(fn (int $value) => $value === 1, precision: 3);

// 33.333
```

<a name="method-pipe"></a>
#### `pipe()` {.collection-method}

تمرّر الدالة `pipe` الـ collection إلى الـ closure المعطى وتُرجع نتيجة تنفيذ ذلك الـ closure:

```php
$collection = collect([1, 2, 3]);

$piped = $collection->pipe(function (Collection $collection) {
    return $collection->sum();
});

// 6
```

<a name="method-pipeinto"></a>
#### `pipeInto()` {.collection-method}

تنشئ الدالة `pipeInto` نسخة (instance) جديدة من الصنف (class) المعطى وتمرّر الـ collection إلى الـ constructor:

```php
class ResourceCollection
{
    /**
     * Create a new ResourceCollection instance.
     */
    public function __construct(
        public Collection $collection,
    ) {}
}

$collection = collect([1, 2, 3]);

$resource = $collection->pipeInto(ResourceCollection::class);

$resource->collection->all();

// [1, 2, 3]
```

<a name="method-pipethrough"></a>
#### `pipeThrough()` {.collection-method}

تمرّر الدالة `pipeThrough` الـ collection إلى مصفوفة (array) من الـ closures المعطاة وتُرجع نتيجة تنفيذ تلك الـ closures:

```php
use Illuminate\Support\Collection;

$collection = collect([1, 2, 3]);

$result = $collection->pipeThrough([
    function (Collection $collection) {
        return $collection->merge([4, 5]);
    },
    function (Collection $collection) {
        return $collection->sum();
    },
]);

// 15
```

<a name="method-pluck"></a>
#### `pluck()` {.collection-method}

تجلب الدالة `pluck` جميع القيم المرتبطة بمفتاح معيّن:

```php
$collection = collect([
    ['product_id' => 'prod-100', 'name' => 'Desk'],
    ['product_id' => 'prod-200', 'name' => 'Chair'],
]);

$plucked = $collection->pluck('name');

$plucked->all();

// ['Desk', 'Chair']
```

ويمكنك أيضًا تحديد المفتاح الذي تريد أن يُفهرَس به الـ collection الناتج:

```php
$plucked = $collection->pluck('name', 'product_id');

$plucked->all();

// ['prod-100' => 'Desk', 'prod-200' => 'Chair']
```

وتدعم الدالة `pluck` أيضًا جلب القيم المتداخلة (nested) باستخدام صيغة «النقاط»:

```php
$collection = collect([
    [
        'name' => 'Laracon',
        'speakers' => [
            'first_day' => ['Rosa', 'Judith'],
        ],
    ],
    [
        'name' => 'VueConf',
        'speakers' => [
            'first_day' => ['Abigail', 'Joey'],
        ],
    ],
]);

$plucked = $collection->pluck('speakers.first_day');

$plucked->all();

// [['Rosa', 'Judith'], ['Abigail', 'Joey']]
```

وإذا وُجدت مفاتيح مكرَّرة، فسيُدرج آخر عنصر مطابق في الـ collection الناتج:

```php
$collection = collect([
    ['brand' => 'Tesla',  'color' => 'red'],
    ['brand' => 'Pagani', 'color' => 'white'],
    ['brand' => 'Tesla',  'color' => 'black'],
    ['brand' => 'Pagani', 'color' => 'orange'],
]);

$plucked = $collection->pluck('color', 'brand');

$plucked->all();

// ['Tesla' => 'black', 'Pagani' => 'orange']
```

<a name="method-pop"></a>
#### `pop()` {.collection-method}

تزيل الدالة `pop` آخر عنصر من الـ collection وتُرجعه. وإذا كان الـ collection فارغًا، فستُرجَع القيمة `null`:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->pop();

// 5

$collection->all();

// [1, 2, 3, 4]
```

ويمكنك تمرير عدد صحيح (integer) إلى الدالة `pop` لإزالة عدة عناصر من نهاية الـ collection وإرجاعها:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->pop(3);

// collect([5, 4, 3])

$collection->all();

// [1, 2]
```

<a name="method-prepend"></a>
#### `prepend()` {.collection-method}

تضيف الدالة `prepend` عنصرًا إلى بداية الـ collection:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->prepend(0);

$collection->all();

// [0, 1, 2, 3, 4, 5]
```

ويمكنك أيضًا تمرير وسيط (argument) ثانٍ لتحديد مفتاح العنصر المضاف:

```php
$collection = collect(['one' => 1, 'two' => 2]);

$collection->prepend(0, 'zero');

$collection->all();

// ['zero' => 0, 'one' => 1, 'two' => 2]
```

<a name="method-pull"></a>
#### `pull()` {.collection-method}

تزيل الدالة `pull` عنصرًا من الـ collection بحسب مفتاحه وتُرجعه:

```php
$collection = collect(['product_id' => 'prod-100', 'name' => 'Desk']);

$collection->pull('name');

// 'Desk'

$collection->all();

// ['product_id' => 'prod-100']
```

<a name="method-push"></a>
#### `push()` {.collection-method}

تُلحق الدالة `push` عنصرًا بنهاية الـ collection:

```php
$collection = collect([1, 2, 3, 4]);

$collection->push(5);

$collection->all();

// [1, 2, 3, 4, 5]
```

ويمكنك أيضًا تمرير عدة عناصر لإلحاقها بنهاية الـ collection:

```php
$collection = collect([1, 2, 3, 4]);

$collection->push(5, 6, 7);

$collection->all();

// [1, 2, 3, 4, 5, 6, 7]
```

<a name="method-put"></a>
#### `put()` {.collection-method}

تضبط الدالة `put` المفتاح والقيمة المعطيين في الـ collection:

```php
$collection = collect(['product_id' => 1, 'name' => 'Desk']);

$collection->put('price', 100);

$collection->all();

// ['product_id' => 1, 'name' => 'Desk', 'price' => 100]
```

<a name="method-random"></a>
#### `random()` {.collection-method}

تُرجع الدالة `random` عنصرًا عشوائيًا من الـ collection:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->random();

// 4 - (retrieved randomly)
```

ويمكنك تمرير عدد صحيح (integer) إلى `random` لتحديد عدد العناصر التي تريد جلبها عشوائيًا. وتُرجَع دائمًا collection من العناصر عندما تمرّر صراحةً عدد العناصر التي تريد الحصول عليها:

```php
$random = $collection->random(3);

$random->all();

// [2, 4, 5] - (retrieved randomly)
```

وإذا كان في نسخة (instance) الـ collection عناصر أقل مما هو مطلوب، فسترمي الدالة `random` الاستثناء `InvalidArgumentException`.

وتقبل الدالة `random` أيضًا closure، يتلقى نسخة الـ collection الحالية:

```php
use Illuminate\Support\Collection;

$random = $collection->random(fn (Collection $items) => min(10, count($items)));

$random->all();

// [1, 2, 3, 4, 5] - (retrieved randomly)
```

<a name="method-range"></a>
#### `range()` {.collection-method}

تُرجع الدالة `range` collection يحتوي على الأعداد الصحيحة (integer) الواقعة ضمن النطاق المحدّد:

```php
$collection = collect()->range(3, 6);

$collection->all();

// [3, 4, 5, 6]
```

<a name="method-reduce"></a>
#### `reduce()` {.collection-method}

تختزل الدالة `reduce` الـ collection إلى قيمة واحدة، مع تمرير نتيجة كل تكرار إلى التكرار الذي يليه:

```php
$collection = collect([1, 2, 3]);

$total = $collection->reduce(function (?int $carry, int $item) {
    return $carry + $item;
});

// 6
```

قيمة `$carry` في التكرار الأول هي `null`؛ ولكن يمكنك تحديد قيمتها الأولية بتمرير وسيط (argument) ثانٍ إلى `reduce`:

```php
$collection->reduce(function (int $carry, int $item) {
    return $carry + $item;
}, 4);

// 10
```

وتمرّر الدالة `reduce` أيضًا مفاتيح المصفوفة (array) إلى الـ callback المعطى:

```php
$collection = collect([
    'usd' => 1400,
    'gbp' => 1200,
    'eur' => 1000,
]);

$ratio = [
    'usd' => 1,
    'gbp' => 1.37,
    'eur' => 1.22,
];

$collection->reduce(function (int $carry, int $value, string $key) use ($ratio) {
    return $carry + ($value * $ratio[$key]);
}, 0);

// 4264
```

<a name="method-reduce-into"></a>
#### `reduceInto()` {.collection-method}

تختزل الدالة `reduceInto` الـ collection إلى قيمة واحدة عن طريق تعديل القيمة الأولية المعطاة مباشرةً. وعلى خلاف الدالة `reduce`، لا يحتاج الـ callback المعطى إلى إرجاع القيمة المتراكمة:

```php
class OrderStats
{
    public int $total = 0;

    public int $count = 0;
}

$orders = collect([
    ['amount' => 100],
    ['amount' => 250],
    ['amount' => 50],
]);

$stats = $orders->reduceInto(new OrderStats, function (OrderStats $stats, array $order) {
    $stats->total += $order['amount'];
    $stats->count++;
});

$stats->total;

// 400
```

وعند الاختزال إلى قيمة قياسية (scalar) أو إلى مصفوفة (array)، عليك استقبالها بالمرجع (by reference) في الـ callback كي تُطبَّق تعديلاتك على القيمة الأصلية:

```php
$collection = collect([1, 2, 3, 4, 5]);

$even = $collection->reduceInto([], function (array &$result, int $value) {
    if ($value % 2 === 0) {
        $result[] = $value;
    }
});

// [2, 4]
```

<a name="method-reduce-spread"></a>
#### `reduceSpread()` {.collection-method}

تختزل الدالة `reduceSpread` الـ collection إلى مصفوفة (array) من القيم، مع تمرير نتائج كل تكرار إلى التكرار الذي يليه. وهي تشبه الدالة `reduce`؛ غير أنها تقبل عدة قيم أولية:

```php
[$creditsRemaining, $batch] = Image::where('status', 'unprocessed')
    ->get()
    ->reduceSpread(function (int $creditsRemaining, Collection $batch, Image $image) {
        if ($creditsRemaining >= $image->creditsRequired()) {
            $batch->push($image);

            $creditsRemaining -= $image->creditsRequired();
        }

        return [$creditsRemaining, $batch];
    }, $creditsAvailable, collect());
```

<a name="method-reject"></a>
#### `reject()` {.collection-method}

تصفّي الدالة `reject` الـ collection باستخدام الـ closure المعطى. ويجب أن يُرجع الـ closure القيمة `true` إذا كان العنصر سيُزال من الـ collection الناتج:

```php
$collection = collect([1, 2, 3, 4]);

$filtered = $collection->reject(function (int $value, int $key) {
    return $value > 2;
});

$filtered->all();

// [1, 2]
```

ولمعرفة عكس الدالة `reject`، راجع الدالة [filter](#method-filter).

<a name="method-replace"></a>
#### `replace()` {.collection-method}

تعمل الدالة `replace` بصورة مشابهة للدالة `merge`؛ غير أنها، إضافةً إلى استبدال العناصر المطابقة ذات المفاتيح النصية، تستبدل أيضًا العناصر في الـ collection التي لها مفاتيح عددية مطابقة:

```php
$collection = collect(['Taylor', 'Abigail', 'James']);

$replaced = $collection->replace([1 => 'Victoria', 3 => 'Finn']);

$replaced->all();

// ['Taylor', 'Victoria', 'James', 'Finn']
```

<a name="method-replacerecursive"></a>
#### `replaceRecursive()` {.collection-method}

تعمل الدالة `replaceRecursive` بصورة مشابهة للدالة `replace`، لكنها تتعمّق في المصفوفات (array) وتطبّق عملية الاستبدال نفسها على القيم الداخلية:

```php
$collection = collect([
    'Taylor',
    'Abigail',
    [
        'James',
        'Victoria',
        'Finn'
    ]
]);

$replaced = $collection->replaceRecursive([
    'Charlie',
    2 => [1 => 'King']
]);

$replaced->all();

// ['Charlie', 'Abigail', ['James', 'King', 'Finn']]
```

<a name="method-reverse"></a>
#### `reverse()` {.collection-method}

تعكس الدالة `reverse` ترتيب عناصر الـ collection مع الحفاظ على المفاتيح الأصلية:

```php
$collection = collect(['a', 'b', 'c', 'd', 'e']);

$reversed = $collection->reverse();

$reversed->all();

/*
    [
        4 => 'e',
        3 => 'd',
        2 => 'c',
        1 => 'b',
        0 => 'a',
    ]
*/
```

<a name="method-search"></a>
#### `search()` {.collection-method}

تبحث الدالة `search` في الـ collection عن القيمة المعطاة وتُرجع مفتاحها إذا وجدتها. وإذا لم يُعثر على العنصر، تُرجَع القيمة `false`:

```php
$collection = collect([2, 4, 6, 8]);

$collection->search(4);

// 1
```

يجري البحث باستخدام المقارنة «المرنة»، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. ولاستخدام المقارنة «الصارمة»، مرّر `true` وسيطًا ثانيًا (argument) إليها:

```php
collect([2, 4, 6, 8])->search('4', strict: true);

// false
```

وبدلًا من ذلك، يمكنك تمرير closure خاص بك للبحث عن أول عنصر يجتاز اختبار صحة معيّنًا:

```php
collect([2, 4, 6, 8])->search(function (int $item, int $key) {
    return $item > 5;
});

// 2
```

<a name="method-select"></a>
#### `select()` {.collection-method}

تختار الدالة `select` المفاتيح المعطاة من الـ collection، على نحو مشابه لعبارة `SELECT` في SQL:

```php
$users = collect([
    ['name' => 'Taylor Otwell', 'role' => 'Developer', 'status' => 'active'],
    ['name' => 'Victoria Faith', 'role' => 'Researcher', 'status' => 'active'],
]);

$users->select(['name', 'role']);

/*
    [
        ['name' => 'Taylor Otwell', 'role' => 'Developer'],
        ['name' => 'Victoria Faith', 'role' => 'Researcher'],
    ],
*/
```

<a name="method-shift"></a>
#### `shift()` {.collection-method}

تزيل الدالة `shift` أول عنصر من الـ collection وتُرجعه:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->shift();

// 1

$collection->all();

// [2, 3, 4, 5]
```

ويمكنك تمرير عدد صحيح (integer) إلى الدالة `shift` لإزالة عدة عناصر من بداية الـ collection وإرجاعها:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->shift(3);

// collect([1, 2, 3])

$collection->all();

// [4, 5]
```

<a name="method-shuffle"></a>
#### `shuffle()` {.collection-method}

تخلط الدالة `shuffle` عناصر الـ collection عشوائيًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$shuffled = $collection->shuffle();

$shuffled->all();

// [3, 2, 5, 1, 4] - (generated randomly)
```

<a name="method-skip"></a>
#### `skip()` {.collection-method}

تُرجع الدالة `skip` collection جديدًا بعد إزالة العدد المعطى من العناصر من بداية الـ collection:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$collection = $collection->skip(4);

$collection->all();

// [5, 6, 7, 8, 9, 10]
```

<a name="method-skipuntil"></a>
#### `skipUntil()` {.collection-method}

تتخطى الدالة `skipUntil` عناصر الـ collection ما دام الـ callback المعطى يُرجع `false`. وما إن يُرجع الـ callback `true` حتى تُرجَع جميع العناصر المتبقية في الـ collection بوصفها collection جديدًا:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipUntil(function (int $item) {
    return $item >= 3;
});

$subset->all();

// [3, 4]
```

ويمكنك أيضًا تمرير قيمة بسيطة إلى الدالة `skipUntil` لتخطي جميع العناصر إلى أن يُعثر على القيمة المعطاة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipUntil(3);

$subset->all();

// [3, 4]
```

> [!WARNING]
> إذا لم يُعثر على القيمة المعطاة أو لم يُرجع الـ callback القيمة `true` أبدًا، فستُرجع الدالة `skipUntil` collection فارغًا.

<a name="method-skipwhile"></a>
#### `skipWhile()` {.collection-method}

تتخطى الدالة `skipWhile` عناصر الـ collection ما دام الـ callback المعطى يُرجع `true`. وما إن يُرجع الـ callback `false` حتى تُرجَع جميع العناصر المتبقية في الـ collection بوصفها collection جديدًا:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipWhile(function (int $item) {
    return $item <= 3;
});

$subset->all();

// [4]
```

> [!WARNING]
> إذا لم يُرجع الـ callback القيمة `false` أبدًا، فستُرجع الدالة `skipWhile` collection فارغًا.

<a name="method-slice"></a>
#### `slice()` {.collection-method}

تُرجع الدالة `slice` جزءًا من الـ collection ابتداءً من الفهرس (index) المعطى:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$slice = $collection->slice(4);

$slice->all();

// [5, 6, 7, 8, 9, 10]
```

وإذا أردت تحديد حجم الجزء المُرجَع، فمرّر الحجم المطلوب وسيطًا (argument) ثانيًا إليها:

```php
$slice = $collection->slice(4, 2);

$slice->all();

// [5, 6]
```

يحافظ الجزء المُرجَع على المفاتيح افتراضيًا. وإذا كنت لا تريد الحفاظ على المفاتيح الأصلية، فيمكنك استخدام الدالة [values](#method-values) لإعادة فهرستها.

<a name="method-sliding"></a>
#### `sliding()` {.collection-method}

تُرجع الدالة `sliding` collection جديدًا من الـ chunks يمثّل عرض «نافذة منزلقة» (sliding window) لعناصر الـ collection:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunks = $collection->sliding(2);

$chunks->toArray();

// [[1, 2], [2, 3], [3, 4], [4, 5]]
```

وهذا مفيد بوجه خاص عند استخدامه مع الدالة [eachSpread](#method-eachspread):

```php
$transactions->sliding(2)->eachSpread(function ($previous, $current) {
    $current->total = $previous->total + $current->amount;
});
```

ويمكنك اختياريًا تمرير قيمة «خطوة» (step) ثانية، تحدّد المسافة بين العنصر الأول في كل chunk:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunks = $collection->sliding(3, step: 2);

$chunks->toArray();

// [[1, 2, 3], [3, 4, 5]]
```

<a name="method-sole"></a>
#### `sole()` {.collection-method}

تُرجع الدالة `sole` أول عنصر في الـ collection يجتاز اختبار صحة معيّنًا، ولكن فقط إذا طابق الاختبار عنصرًا واحدًا بالضبط:

```php
collect([1, 2, 3, 4])->sole(function (int $value, int $key) {
    return $value === 2;
});

// 2
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى الدالة `sole`، فتُرجع أول عنصر في الـ collection يطابق الزوج المعطى، ولكن فقط إذا طابقه عنصر واحد بالضبط:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->sole('product', 'Chair');

// ['product' => 'Chair', 'price' => 100]
```

وبدلًا من ذلك، يمكنك أيضًا استدعاء الدالة `sole` دون أي وسيط (argument) للحصول على أول عنصر في الـ collection إذا لم يكن فيه سوى عنصر واحد:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
]);

$collection->sole();

// ['product' => 'Desk', 'price' => 200]
```

وإذا لم يكن في الـ collection أي عنصر يجب أن تُرجعه الدالة `sole`، فسيُرمى الاستثناء `\Illuminate\Support\ItemNotFoundException`. وإذا كان هناك أكثر من عنصر يجب إرجاعه، فسيُرمى الاستثناء `\Illuminate\Support\MultipleItemsFoundException`.

<a name="method-some"></a>
#### `some()` {.collection-method}

اسم مستعار (alias) للدالة [contains](#method-contains).

<a name="method-sort"></a>
#### `sort()` {.collection-method}

ترتّب الدالة `sort` الـ collection. ويحتفظ الـ collection المرتّب بمفاتيح المصفوفة (array) الأصلية، لذلك سنستخدم في المثال التالي الدالة [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس (index) مرقّمة تسلسليًا:

```php
$collection = collect([5, 3, 1, 2, 4]);

$sorted = $collection->sort();

$sorted->values()->all();

// [1, 2, 3, 4, 5]
```

وإذا كانت احتياجات الترتيب لديك أكثر تقدمًا، فيمكنك تمرير callback إلى `sort` يحتوي على خوارزميتك الخاصة. راجع توثيق PHP الخاص بالدالة [uasort](https://secure.php.net/manual/en/function.uasort.php#refsect1-function.uasort-parameters)، وهي ما تستدعيه الدالة `sort` في الـ collection داخليًا.

> [!NOTE]
> إذا كنت بحاجة إلى ترتيب collection من مصفوفات أو كائنات (object) متداخلة (nested)، فراجع الدالتين [sortBy](#method-sortby) و[sortByDesc](#method-sortbydesc).

<a name="method-sortby"></a>
#### `sortBy()` {.collection-method}

ترتّب الدالة `sortBy` الـ collection بحسب المفتاح المعطى. ويحتفظ الـ collection المرتّب بمفاتيح المصفوفة (array) الأصلية، لذلك سنستخدم في المثال التالي الدالة [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس (index) مرقّمة تسلسليًا:

```php
$collection = collect([
    ['name' => 'Desk', 'price' => 200],
    ['name' => 'Chair', 'price' => 100],
    ['name' => 'Bookcase', 'price' => 150],
]);

$sorted = $collection->sortBy('price');

$sorted->values()->all();

/*
    [
        ['name' => 'Chair', 'price' => 100],
        ['name' => 'Bookcase', 'price' => 150],
        ['name' => 'Desk', 'price' => 200],
    ]
*/
```

وتقبل الدالة `sortBy` [خيارات الترتيب](https://www.php.net/manual/en/function.sort.php) (sort flag) وسيطًا (argument) ثانيًا:

```php
$collection = collect([
    ['title' => 'Item 1'],
    ['title' => 'Item 12'],
    ['title' => 'Item 3'],
]);

$sorted = $collection->sortBy('title', SORT_NATURAL);

$sorted->values()->all();

/*
    [
        ['title' => 'Item 1'],
        ['title' => 'Item 3'],
        ['title' => 'Item 12'],
    ]
*/
```

وبدلًا من ذلك، يمكنك تمرير closure خاص بك لتحديد كيفية ترتيب قيم الـ collection:

```php
$collection = collect([
    ['name' => 'Desk', 'colors' => ['Black', 'Mahogany']],
    ['name' => 'Chair', 'colors' => ['Black']],
    ['name' => 'Bookcase', 'colors' => ['Red', 'Beige', 'Brown']],
]);

$sorted = $collection->sortBy(function (array $product, int $key) {
    return count($product['colors']);
});

$sorted->values()->all();

/*
    [
        ['name' => 'Chair', 'colors' => ['Black']],
        ['name' => 'Desk', 'colors' => ['Black', 'Mahogany']],
        ['name' => 'Bookcase', 'colors' => ['Red', 'Beige', 'Brown']],
    ]
*/
```

وإذا أردت ترتيب الـ collection بحسب عدة سمات (attribute)، فيمكنك تمرير مصفوفة من عمليات الترتيب إلى الدالة `sortBy`. ويجب أن تكون كل عملية ترتيب مصفوفة تتكوّن من السمة التي تريد الترتيب بحسبها واتجاه الترتيب المطلوب:

```php
$collection = collect([
    ['name' => 'Taylor Otwell', 'age' => 34],
    ['name' => 'Abigail Otwell', 'age' => 30],
    ['name' => 'Taylor Otwell', 'age' => 36],
    ['name' => 'Abigail Otwell', 'age' => 32],
]);

$sorted = $collection->sortBy([
    ['name', 'asc'],
    ['age', 'desc'],
]);

$sorted->values()->all();

/*
    [
        ['name' => 'Abigail Otwell', 'age' => 32],
        ['name' => 'Abigail Otwell', 'age' => 30],
        ['name' => 'Taylor Otwell', 'age' => 36],
        ['name' => 'Taylor Otwell', 'age' => 34],
    ]
*/
```

وعند ترتيب collection بحسب عدة سمات، يمكنك أيضًا تمرير closures تعرّف كل عملية ترتيب:

```php
$collection = collect([
    ['name' => 'Taylor Otwell', 'age' => 34],
    ['name' => 'Abigail Otwell', 'age' => 30],
    ['name' => 'Taylor Otwell', 'age' => 36],
    ['name' => 'Abigail Otwell', 'age' => 32],
]);

$sorted = $collection->sortBy([
    fn (array $a, array $b) => $a['name'] <=> $b['name'],
    fn (array $a, array $b) => $b['age'] <=> $a['age'],
]);

$sorted->values()->all();

/*
    [
        ['name' => 'Abigail Otwell', 'age' => 32],
        ['name' => 'Abigail Otwell', 'age' => 30],
        ['name' => 'Taylor Otwell', 'age' => 36],
        ['name' => 'Taylor Otwell', 'age' => 34],
    ]
*/
```

<a name="method-sortbydesc"></a>
#### `sortByDesc()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [sortBy](#method-sortby)، لكنها ترتّب الـ collection بالترتيب المعاكس.

<a name="method-sortdesc"></a>
#### `sortDesc()` {.collection-method}

يُرتَّب الـ collection بترتيب معاكس لترتيب الدالة [sort](#method-sort):

```php
$collection = collect([5, 3, 1, 2, 4]);

$sorted = $collection->sortDesc();

$sorted->values()->all();

// [5, 4, 3, 2, 1]
```

وعلى خلاف `sort`، لا يمكنك تمرير closure إلى `sortDesc`. وبدلًا من ذلك، عليك استخدام الدالة [sort](#method-sort) وعكس المقارنة.

<a name="method-sortkeys"></a>
#### `sortKeys()` {.collection-method}

ترتّب الدالة `sortKeys` الـ collection بحسب مفاتيح المصفوفة الترابطية (associative array) الأساسية:

```php
$collection = collect([
    'id' => 22345,
    'first' => 'John',
    'last' => 'Doe',
]);

$sorted = $collection->sortKeys();

$sorted->all();

/*
    [
        'first' => 'John',
        'id' => 22345,
        'last' => 'Doe',
    ]
*/
```

<a name="method-sortkeysdesc"></a>
#### `sortKeysDesc()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [sortKeys](#method-sortkeys)، لكنها ترتّب الـ collection بالترتيب المعاكس.

<a name="method-sortkeysusing"></a>
#### `sortKeysUsing()` {.collection-method}

ترتّب الدالة `sortKeysUsing` الـ collection بحسب مفاتيح المصفوفة الترابطية (associative array) الأساسية باستخدام callback:

```php
$collection = collect([
    'ID' => 22345,
    'first' => 'John',
    'last' => 'Doe',
]);

$sorted = $collection->sortKeysUsing('strnatcasecmp');

$sorted->all();

/*
    [
        'first' => 'John',
        'ID' => 22345,
        'last' => 'Doe',
    ]
*/
```

يجب أن يكون الـ callback دالة (function) مقارنة تُرجع عددًا صحيحًا (integer) أصغر من الصفر أو يساويه أو أكبر منه. لمزيد من المعلومات، راجع توثيق PHP الخاص بالدالة [uksort](https://www.php.net/manual/en/function.uksort.php#refsect1-function.uksort-parameters)، وهي دالة PHP التي تستخدمها الدالة `sortKeysUsing` داخليًا.

<a name="method-splice"></a>
#### `splice()` {.collection-method}

تزيل الدالة `splice` جزءًا من العناصر ابتداءً من الفهرس (index) المحدّد وتُرجعه:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunk = $collection->splice(2);

$chunk->all();

// [3, 4, 5]

$collection->all();

// [1, 2]
```

ويمكنك تمرير وسيط (argument) ثانٍ لتحديد حجم الـ collection الناتج:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunk = $collection->splice(2, 1);

$chunk->all();

// [3]

$collection->all();

// [1, 2, 4, 5]
```

وبالإضافة إلى ذلك، يمكنك تمرير وسيط ثالث يحتوي على العناصر الجديدة التي ستحلّ محل العناصر المزالة من الـ collection:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunk = $collection->splice(2, 1, [10, 11]);

$chunk->all();

// [3]

$collection->all();

// [1, 2, 10, 11, 4, 5]
```

<a name="method-split"></a>
#### `split()` {.collection-method}

تقسّم الدالة `split` الـ collection إلى العدد المعطى من المجموعات:

```php
$collection = collect([1, 2, 3, 4, 5]);

$groups = $collection->split(3);

$groups->all();

// [[1, 2], [3, 4], [5]]
```

<a name="method-splitin"></a>
#### `splitIn()` {.collection-method}

تقسّم الدالة `splitIn` الـ collection إلى العدد المعطى من المجموعات، فتملأ المجموعات غير الأخيرة بالكامل قبل أن تخصّص الباقي للمجموعة الأخيرة:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$groups = $collection->splitIn(3);

$groups->all();

// [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10]]
```

<a name="method-sum"></a>
#### `sum()` {.collection-method}

تُرجع الدالة `sum` مجموع جميع عناصر الـ collection:

```php
collect([1, 2, 3, 4, 5])->sum();

// 15
```

وإذا كان الـ collection يحتوي على مصفوفات (array) أو كائنات (object) متداخلة (nested)، فعليك تمرير مفتاح يُستخدم لتحديد القيم التي ستُجمع:

```php
$collection = collect([
    ['name' => 'JavaScript: The Good Parts', 'pages' => 176],
    ['name' => 'JavaScript: The Definitive Guide', 'pages' => 1096],
]);

$collection->sum('pages');

// 1272
```

وبالإضافة إلى ذلك، يمكنك تمرير closure خاص بك لتحديد قيم الـ collection التي ستُجمع:

```php
$collection = collect([
    ['name' => 'Chair', 'colors' => ['Black']],
    ['name' => 'Desk', 'colors' => ['Black', 'Mahogany']],
    ['name' => 'Bookcase', 'colors' => ['Red', 'Beige', 'Brown']],
]);

$collection->sum(function (array $product) {
    return count($product['colors']);
});

// 6
```

<a name="method-take"></a>
#### `take()` {.collection-method}

تُرجع الدالة `take` collection جديدًا يحتوي على العدد المحدّد من العناصر:

```php
$collection = collect([0, 1, 2, 3, 4, 5]);

$chunk = $collection->take(3);

$chunk->all();

// [0, 1, 2]
```

ويمكنك أيضًا تمرير عدد صحيح (integer) سالب لأخذ العدد المحدّد من العناصر من نهاية الـ collection:

```php
$collection = collect([0, 1, 2, 3, 4, 5]);

$chunk = $collection->take(-2);

$chunk->all();

// [4, 5]
```

<a name="method-takeuntil"></a>
#### `takeUntil()` {.collection-method}

تُرجع الدالة `takeUntil` عناصر الـ collection إلى أن يُرجع الـ callback المعطى القيمة `true`:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeUntil(function (int $item) {
    return $item >= 3;
});

$subset->all();

// [1, 2]
```

ويمكنك أيضًا تمرير قيمة بسيطة إلى الدالة `takeUntil` للحصول على العناصر إلى أن يُعثر على القيمة المعطاة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeUntil(3);

$subset->all();

// [1, 2]
```

> [!WARNING]
> إذا لم يُعثر على القيمة المعطاة أو لم يُرجع الـ callback القيمة `true` أبدًا، فستُرجع الدالة `takeUntil` جميع عناصر الـ collection.

<a name="method-takewhile"></a>
#### `takeWhile()` {.collection-method}

تُرجع الدالة `takeWhile` عناصر الـ collection إلى أن يُرجع الـ callback المعطى القيمة `false`:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeWhile(function (int $item) {
    return $item < 3;
});

$subset->all();

// [1, 2]
```

> [!WARNING]
> إذا لم يُرجع الـ callback القيمة `false` أبدًا، فستُرجع الدالة `takeWhile` جميع عناصر الـ collection.

<a name="method-tap"></a>
#### `tap()` {.collection-method}

تمرّر الدالة `tap` الـ collection إلى الـ callback المعطى، مما يتيح لك «التدخّل» في الـ collection عند نقطة معيّنة وتنفيذ عمل ما على العناصر دون التأثير في الـ collection نفسه. ثم تُرجع الدالة `tap` الـ collection:

```php
collect([2, 4, 3, 1, 5])
    ->sort()
    ->tap(function (Collection $collection) {
        Log::debug('Values after sorting', $collection->values()->all());
    })
    ->shift();

// 1
```

<a name="method-times"></a>
#### `times()` {.collection-method}

تنشئ الدالة `times` الثابتة (static) collection جديدًا باستدعاء الـ closure المعطى عددًا محدّدًا من المرات:

```php
$collection = Collection::times(10, function (int $number) {
    return $number * 9;
});

$collection->all();

// [9, 18, 27, 36, 45, 54, 63, 72, 81, 90]
```

<a name="method-toarray"></a>
#### `toArray()` {.collection-method}

تحوّل الدالة `toArray` الـ collection إلى مصفوفة `array` عادية في PHP. وإذا كانت قيم الـ collection هي الـ models في [Eloquent](/docs/{{version}}/eloquent)، فستُحوَّل الـ models أيضًا إلى مصفوفات (array):

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toArray();

// ['name' => 'Desk', 'price' => 200]
```

> [!WARNING]
> تحوّل `toArray` أيضًا جميع الكائنات (object) المتداخلة (nested) في الـ collection التي هي نسخ (instance) من `Arrayable` إلى مصفوفة. وإذا أردت الحصول على المصفوفة الخام الأساسية للـ collection، فاستخدم الدالة [all](#method-all) بدلًا من ذلك.

<a name="method-tojson"></a>
#### `toJson()` {.collection-method}

تحوّل الدالة `toJson` الـ collection إلى سلسلة JSON نصية (string) مسلسَلة (serialized):

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toJson();

// '{"name":"Desk","price":200}'
```

<a name="method-to-pretty-json"></a>
#### `toPrettyJson()` {.collection-method}

تحوّل الدالة `toPrettyJson` الـ collection إلى سلسلة JSON نصية (string) منسّقة باستخدام الخيار `JSON_PRETTY_PRINT`:

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toPrettyJson();
```

<a name="method-transform"></a>
#### `transform()` {.collection-method}

تمرّ الدالة `transform` على الـ collection وتستدعي الـ callback المعطى مع كل عنصر فيه. وتُستبدل عناصر الـ collection بالقيم التي يُرجعها الـ callback:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->transform(function (int $item, int $key) {
    return $item * 2;
});

$collection->all();

// [2, 4, 6, 8, 10]
```

> [!WARNING]
> على خلاف معظم دوال (method) الـ collections الأخرى، تعدّل `transform` الـ collection نفسه. وإذا أردت إنشاء collection جديد بدلًا من ذلك، فاستخدم الدالة [map](#method-map).

<a name="method-undot"></a>
#### `undot()` {.collection-method}

توسّع الدالة `undot` collection أحادي البعد يستخدم صيغة «النقاط» إلى collection متعدد الأبعاد:

```php
$person = collect([
    'name.first_name' => 'Marie',
    'name.last_name' => 'Valentine',
    'address.line_1' => '2992 Eagle Drive',
    'address.line_2' => '',
    'address.suburb' => 'Detroit',
    'address.state' => 'MI',
    'address.postcode' => '48219'
]);

$person = $person->undot();

$person->toArray();

/*
    [
        "name" => [
            "first_name" => "Marie",
            "last_name" => "Valentine",
        ],
        "address" => [
            "line_1" => "2992 Eagle Drive",
            "line_2" => "",
            "suburb" => "Detroit",
            "state" => "MI",
            "postcode" => "48219",
        ],
    ]
*/
```

<a name="method-union"></a>
#### `union()` {.collection-method}

تضيف الدالة `union` المصفوفة (array) المعطاة إلى الـ collection. وإذا كانت المصفوفة المعطاة تحتوي على مفاتيح موجودة أصلًا في الـ collection الأصلي، فستُفضَّل قيم الـ collection الأصلي:

```php
$collection = collect([1 => ['a'], 2 => ['b']]);

$union = $collection->union([3 => ['c'], 1 => ['d']]);

$union->all();

// [1 => ['a'], 2 => ['b'], 3 => ['c']]
```

<a name="method-unique"></a>
#### `unique()` {.collection-method}

تُرجع الدالة `unique` جميع العناصر الفريدة في الـ collection. ويحتفظ الـ collection المُرجَع بمفاتيح المصفوفة (array) الأصلية، لذلك سنستخدم في المثال التالي الدالة [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس (index) مرقّمة تسلسليًا:

```php
$collection = collect([1, 1, 2, 2, 3, 4, 2]);

$unique = $collection->unique();

$unique->values()->all();

// [1, 2, 3, 4]
```

وعند التعامل مع مصفوفات أو كائنات (object) متداخلة (nested)، يمكنك تحديد المفتاح المستخدم لتحديد التفرّد:

```php
$collection = collect([
    ['name' => 'iPhone 6', 'brand' => 'Apple', 'type' => 'phone'],
    ['name' => 'iPhone 5', 'brand' => 'Apple', 'type' => 'phone'],
    ['name' => 'Apple Watch', 'brand' => 'Apple', 'type' => 'watch'],
    ['name' => 'Galaxy S6', 'brand' => 'Samsung', 'type' => 'phone'],
    ['name' => 'Galaxy Gear', 'brand' => 'Samsung', 'type' => 'watch'],
]);

$unique = $collection->unique('brand');

$unique->values()->all();

/*
    [
        ['name' => 'iPhone 6', 'brand' => 'Apple', 'type' => 'phone'],
        ['name' => 'Galaxy S6', 'brand' => 'Samsung', 'type' => 'phone'],
    ]
*/
```

وأخيرًا، يمكنك أيضًا تمرير closure خاص بك إلى الدالة `unique` لتحديد القيمة التي تحدّد تفرّد العنصر:

```php
$unique = $collection->unique(function (array $item) {
    return $item['brand'].$item['type'];
});

$unique->values()->all();

/*
    [
        ['name' => 'iPhone 6', 'brand' => 'Apple', 'type' => 'phone'],
        ['name' => 'Apple Watch', 'brand' => 'Apple', 'type' => 'watch'],
        ['name' => 'Galaxy S6', 'brand' => 'Samsung', 'type' => 'phone'],
        ['name' => 'Galaxy Gear', 'brand' => 'Samsung', 'type' => 'watch'],
    ]
*/
```

تستخدم الدالة `unique` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. استخدم الدالة [uniqueStrict](#method-uniquestrict) للتصفية بالمقارنة «الصارمة».

> [!NOTE]
> يتغيّر سلوكها عند استخدام [الـ collections في Eloquent](/docs/{{version}}/eloquent-collections#method-unique).

<a name="method-uniquestrict"></a>
#### `uniqueStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [unique](#method-unique)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-unless"></a>
#### `unless()` {.collection-method}

تنفّذ الدالة `unless` الـ callback المعطى ما لم تكن نتيجة تقييم الوسيط (argument) الأول المعطى إليها هي `true`. وستُمرَّر إلى الـ closure نسخة (instance) الـ collection والوسيط الأول المعطى للدالة `unless`:

```php
$collection = collect([1, 2, 3]);

$collection->unless(true, function (Collection $collection, bool $value) {
    return $collection->push(4);
});

$collection->unless(false, function (Collection $collection, bool $value) {
    return $collection->push(5);
});

$collection->all();

// [1, 2, 3, 5]
```

ويمكن تمرير callback ثانٍ إلى الدالة `unless`. وسيُنفَّذ الـ callback الثاني عندما تكون نتيجة تقييم الوسيط الأول المعطى للدالة `unless` هي `true`:

```php
$collection = collect([1, 2, 3]);

$collection->unless(true, function (Collection $collection, bool $value) {
    return $collection->push(4);
}, function (Collection $collection, bool $value) {
    return $collection->push(5);
});

$collection->all();

// [1, 2, 3, 5]
```

ولمعرفة عكس `unless`، راجع الدالة [when](#method-when).

<a name="method-unlessempty"></a>
#### `unlessEmpty()` {.collection-method}

اسم مستعار (alias) للدالة [whenNotEmpty](#method-whennotempty).

<a name="method-unlessnotempty"></a>
#### `unlessNotEmpty()` {.collection-method}

اسم مستعار (alias) للدالة [whenEmpty](#method-whenempty).

<a name="method-unwrap"></a>
#### `unwrap()` {.collection-method}

تُرجع الدالة `unwrap` الثابتة (static) العناصر الأساسية للـ collection من القيمة المعطاة عندما يكون ذلك ممكنًا:

```php
Collection::unwrap(collect('John Doe'));

// ['John Doe']

Collection::unwrap(['John Doe']);

// ['John Doe']

Collection::unwrap('John Doe');

// 'John Doe'
```

<a name="method-value"></a>
#### `value()` {.collection-method}

تجلب الدالة `value` قيمة معيّنة من أول عنصر في الـ collection:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Speaker', 'price' => 400],
]);

$value = $collection->value('price');

// 200
```

<a name="method-values"></a>
#### `values()` {.collection-method}

تُرجع الدالة `values` collection جديدًا أُعيد ضبط مفاتيحه إلى أعداد صحيحة (integer) متتالية:

```php
$collection = collect([
    10 => ['product' => 'Desk', 'price' => 200],
    11 => ['product' => 'Speaker', 'price' => 400],
]);

$values = $collection->values();

$values->all();

/*
    [
        0 => ['product' => 'Desk', 'price' => 200],
        1 => ['product' => 'Speaker', 'price' => 400],
    ]
*/
```

<a name="method-when"></a>
#### `when()` {.collection-method}

تنفّذ الدالة `when` الـ callback المعطى عندما تكون نتيجة تقييم الوسيط (argument) الأول المعطى إليها هي `true`. وستُمرَّر إلى الـ closure نسخة (instance) الـ collection والوسيط الأول المعطى للدالة `when`:

```php
$collection = collect([1, 2, 3]);

$collection->when(true, function (Collection $collection, bool $value) {
    return $collection->push(4);
});

$collection->when(false, function (Collection $collection, bool $value) {
    return $collection->push(5);
});

$collection->all();

// [1, 2, 3, 4]
```

ويمكن تمرير callback ثانٍ إلى الدالة `when`. وسيُنفَّذ الـ callback الثاني عندما تكون نتيجة تقييم الوسيط الأول المعطى للدالة `when` هي `false`:

```php
$collection = collect([1, 2, 3]);

$collection->when(false, function (Collection $collection, bool $value) {
    return $collection->push(4);
}, function (Collection $collection, bool $value) {
    return $collection->push(5);
});

$collection->all();

// [1, 2, 3, 5]
```

ولمعرفة عكس `when`، راجع الدالة [unless](#method-unless).

<a name="method-whenempty"></a>
#### `whenEmpty()` {.collection-method}

تنفّذ الدالة `whenEmpty` الـ callback المعطى عندما يكون الـ collection فارغًا:

```php
$collection = collect(['Michael', 'Tom']);

$collection->whenEmpty(function (Collection $collection) {
    return $collection->push('Adam');
});

$collection->all();

// ['Michael', 'Tom']

$collection = collect();

$collection->whenEmpty(function (Collection $collection) {
    return $collection->push('Adam');
});

$collection->all();

// ['Adam']
```

ويمكن تمرير closure ثانٍ إلى الدالة `whenEmpty` يُنفَّذ عندما لا يكون الـ collection فارغًا:

```php
$collection = collect(['Michael', 'Tom']);

$collection->whenEmpty(function (Collection $collection) {
    return $collection->push('Adam');
}, function (Collection $collection) {
    return $collection->push('Taylor');
});

$collection->all();

// ['Michael', 'Tom', 'Taylor']
```

ولمعرفة عكس `whenEmpty`، راجع الدالة [whenNotEmpty](#method-whennotempty).

<a name="method-whennotempty"></a>
#### `whenNotEmpty()` {.collection-method}

تنفّذ الدالة `whenNotEmpty` الـ callback المعطى عندما لا يكون الـ collection فارغًا:

```php
$collection = collect(['Michael', 'Tom']);

$collection->whenNotEmpty(function (Collection $collection) {
    return $collection->push('Adam');
});

$collection->all();

// ['Michael', 'Tom', 'Adam']

$collection = collect();

$collection->whenNotEmpty(function (Collection $collection) {
    return $collection->push('Adam');
});

$collection->all();

// []
```

ويمكن تمرير closure ثانٍ إلى الدالة `whenNotEmpty` يُنفَّذ عندما يكون الـ collection فارغًا:

```php
$collection = collect();

$collection->whenNotEmpty(function (Collection $collection) {
    return $collection->push('Adam');
}, function (Collection $collection) {
    return $collection->push('Taylor');
});

$collection->all();

// ['Taylor']
```

ولمعرفة عكس `whenNotEmpty`، راجع الدالة [whenEmpty](#method-whenempty).

<a name="method-where"></a>
#### `where()` {.collection-method}

تصفّي الدالة `where` الـ collection بحسب زوج مفتاح / قيمة معيّن:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
    ['product' => 'Bookcase', 'price' => 150],
    ['product' => 'Door', 'price' => 100],
]);

$filtered = $collection->where('price', 100);

$filtered->all();

/*
    [
        ['product' => 'Chair', 'price' => 100],
        ['product' => 'Door', 'price' => 100],
    ]
*/
```

تستخدم الدالة `where` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. استخدم الدالة [whereStrict](#method-wherestrict) للتصفية بالمقارنة «الصارمة»، أو الدالتين [whereNull](#method-wherenull) و[whereNotNull](#method-wherenotnull) للتصفية بحسب القيم `null`.

ويمكنك اختياريًا تمرير معامل مقارنة (operator) معاملًا (parameter) ثانيًا. ومعاملات المقارنة المدعومة هي: '===' و'!==' و'!=' و'==' و'=' و'<>' و'>' و'<' و'>=' و'<=':

```php
$collection = collect([
    ['name' => 'Jim', 'platform' => 'Mac'],
    ['name' => 'Sally', 'platform' => 'Mac'],
    ['name' => 'Sue', 'platform' => 'Linux'],
]);

$filtered = $collection->where('platform', '!=', 'Linux');

$filtered->all();

/*
    [
        ['name' => 'Jim', 'platform' => 'Mac'],
        ['name' => 'Sally', 'platform' => 'Mac'],
    ]
*/
```

<a name="method-wherestrict"></a>
#### `whereStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [where](#method-where)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-wherebetween"></a>
#### `whereBetween()` {.collection-method}

تصفّي الدالة `whereBetween` الـ collection بتحديد ما إذا كانت قيمة عنصر معيّن تقع ضمن نطاق معطى:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 80],
    ['product' => 'Bookcase', 'price' => 150],
    ['product' => 'Pencil', 'price' => 30],
    ['product' => 'Door', 'price' => 100],
]);

$filtered = $collection->whereBetween('price', [100, 200]);

$filtered->all();

/*
    [
        ['product' => 'Desk', 'price' => 200],
        ['product' => 'Bookcase', 'price' => 150],
        ['product' => 'Door', 'price' => 100],
    ]
*/
```

<a name="method-wherein"></a>
#### `whereIn()` {.collection-method}

تزيل الدالة `whereIn` من الـ collection العناصر التي لا تحمل قيمة عنصر محدّدة موجودة ضمن المصفوفة (array) المعطاة:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
    ['product' => 'Bookcase', 'price' => 150],
    ['product' => 'Door', 'price' => 100],
]);

$filtered = $collection->whereIn('price', [150, 200]);

$filtered->all();

/*
    [
        ['product' => 'Desk', 'price' => 200],
        ['product' => 'Bookcase', 'price' => 150],
    ]
*/
```

تستخدم الدالة `whereIn` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. استخدم الدالة [whereInStrict](#method-whereinstrict) للتصفية بالمقارنة «الصارمة».

<a name="method-whereinstrict"></a>
#### `whereInStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [whereIn](#method-wherein)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-whereinstanceof"></a>
#### `whereInstanceOf()` {.collection-method}

تصفّي الدالة `whereInstanceOf` الـ collection بحسب نوع (type) صنف (class) معيّن:

```php
use App\Models\User;
use App\Models\Post;

$collection = collect([
    new User,
    new User,
    new Post,
]);

$filtered = $collection->whereInstanceOf(User::class);

$filtered->all();

// [App\Models\User, App\Models\User]
```

<a name="method-wherenotbetween"></a>
#### `whereNotBetween()` {.collection-method}

تصفّي الدالة `whereNotBetween` الـ collection بتحديد ما إذا كانت قيمة عنصر معيّن تقع خارج نطاق معطى:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 80],
    ['product' => 'Bookcase', 'price' => 150],
    ['product' => 'Pencil', 'price' => 30],
    ['product' => 'Door', 'price' => 100],
]);

$filtered = $collection->whereNotBetween('price', [100, 200]);

$filtered->all();

/*
    [
        ['product' => 'Chair', 'price' => 80],
        ['product' => 'Pencil', 'price' => 30],
    ]
*/
```

<a name="method-wherenotin"></a>
#### `whereNotIn()` {.collection-method}

تزيل الدالة `whereNotIn` من الـ collection العناصر التي تحمل قيمة عنصر محدّدة موجودة ضمن المصفوفة (array) المعطاة:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
    ['product' => 'Bookcase', 'price' => 150],
    ['product' => 'Door', 'price' => 100],
]);

$filtered = $collection->whereNotIn('price', [150, 200]);

$filtered->all();

/*
    [
        ['product' => 'Chair', 'price' => 100],
        ['product' => 'Door', 'price' => 100],
    ]
*/
```

تستخدم الدالة `whereNotIn` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية (string) تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح (integer) ذي القيمة نفسها. استخدم الدالة [whereNotInStrict](#method-wherenotinstrict) للتصفية بالمقارنة «الصارمة».

<a name="method-wherenotinstrict"></a>
#### `whereNotInStrict()` {.collection-method}

توقيعها هو نفسه توقيع الدالة [whereNotIn](#method-wherenotin)، غير أن جميع القيم تُقارَن فيها بالمقارنة «الصارمة».

<a name="method-wherenotnull"></a>
#### `whereNotNull()` {.collection-method}

تُرجع الدالة `whereNotNull` عناصر الـ collection التي لا يكون المفتاح المعطى فيها `null`:

```php
$collection = collect([
    ['name' => 'Desk'],
    ['name' => null],
    ['name' => 'Bookcase'],
    ['name' => 0],
    ['name' => ''],
]);

$filtered = $collection->whereNotNull('name');

$filtered->all();

/*
    [
        ['name' => 'Desk'],
        ['name' => 'Bookcase'],
        ['name' => 0],
        ['name' => ''],
    ]
*/
```

<a name="method-wherenull"></a>
#### `whereNull()` {.collection-method}

تُرجع الدالة `whereNull` عناصر الـ collection التي يكون المفتاح المعطى فيها `null`:

```php
$collection = collect([
    ['name' => 'Desk'],
    ['name' => null],
    ['name' => 'Bookcase'],
    ['name' => 0],
    ['name' => ''],
]);

$filtered = $collection->whereNull('name');

$filtered->all();

/*
    [
        ['name' => null],
    ]
*/
```

<a name="method-wrap"></a>
#### `wrap()` {.collection-method}

تغلّف الدالة `wrap` الثابتة (static) القيمة المعطاة في collection عندما يكون ذلك ممكنًا:

```php
use Illuminate\Support\Collection;

$collection = Collection::wrap('John Doe');

$collection->all();

// ['John Doe']

$collection = Collection::wrap(['John Doe']);

$collection->all();

// ['John Doe']

$collection = Collection::wrap(collect('John Doe'));

$collection->all();

// ['John Doe']
```

<a name="method-zip"></a>
#### `zip()` {.collection-method}

تدمج الدالة `zip` قيم المصفوفة (array) المعطاة مع قيم الـ collection الأصلي عند الفهرس (index) المقابل لكل منها:

```php
$collection = collect(['Chair', 'Desk']);

$zipped = $collection->zip([100, 200]);

$zipped->all();

// [['Chair', 100], ['Desk', 200]]
```

<a name="higher-order-messages"></a>
## الرسائل عالية الرتبة

توفّر الـ collections أيضًا دعمًا لـ«الرسائل عالية الرتبة» (higher order messages)، وهي اختصارات لتنفيذ إجراءات شائعة على الـ collections. ودوال (method) الـ collections التي توفّر رسائل عالية الرتبة هي: [average](#method-average) و[avg](#method-avg) و[contains](#method-contains) و[each](#method-each) و[every](#method-every) و[filter](#method-filter) و[first](#method-first) و[flatMap](#method-flatmap) و[groupBy](#method-groupby) و[keyBy](#method-keyby) و[map](#method-map) و[max](#method-max) و[min](#method-min) و[partition](#method-partition) و[reject](#method-reject) و[skipUntil](#method-skipuntil) و[skipWhile](#method-skipwhile) و[some](#method-some) و[sortBy](#method-sortby) و[sortByDesc](#method-sortbydesc) و[sum](#method-sum) و[takeUntil](#method-takeuntil) و[takeWhile](#method-takewhile) و[unique](#method-unique).

يمكن الوصول إلى كل رسالة عالية الرتبة بوصفها خاصية (property) ديناميكية في نسخة (instance) الـ collection. فعلى سبيل المثال، لنستخدم الرسالة عالية الرتبة `each` لاستدعاء دالة على كل كائن (object) داخل collection:

```php
use App\Models\User;

$users = User::where('votes', '>', 500)->get();

$users->each->markAsVip();
```

وبالمثل، يمكننا استخدام الرسالة عالية الرتبة `sum` لجمع العدد الإجمالي لـ«الأصوات» (votes) في collection من المستخدمين:

```php
$users = User::where('group', 'Development')->get();

return $users->sum->votes;
```

<a name="lazy-collections"></a>
## الـ lazy collections

<a name="lazy-collection-introduction"></a>
### مقدمة

> [!NOTE]
> قبل التعمّق في الـ lazy collections في Laravel، خصّص بعض الوقت للتعرّف على [مولّدات PHP (generators)](https://www.php.net/manual/en/language.generators.overview.php).

استكمالًا لما يقدّمه الصنف `Collection` القوي أصلًا، يستفيد الصنف `LazyCollection` من [المولّدات](https://www.php.net/manual/en/language.generators.overview.php) في PHP ليتيح لك العمل مع مجموعات بيانات ضخمة جدًا مع إبقاء استهلاك الذاكرة منخفضًا.

فعلى سبيل المثال، تخيّل أن تطبيقك يحتاج إلى معالجة ملف سجل حجمه عدة غيغابايت مع الاستفادة من دوال (method) الـ collections في Laravel لتحليل السجلات. فبدلًا من قراءة الملف بأكمله في الذاكرة دفعة واحدة، يمكن استخدام الـ lazy collections للإبقاء على جزء صغير فقط من الملف في الذاكرة في أي لحظة:

```php
use App\Models\LogEntry;
use Illuminate\Support\LazyCollection;

LazyCollection::make(function () {
    $handle = fopen('log.txt', 'r');

    while (($line = fgets($handle)) !== false) {
        yield $line;
    }

    fclose($handle);
})->chunk(4)->map(function (LazyCollection $lines) {
    return LogEntry::fromLines($lines);
})->each(function (LogEntry $logEntry) {
    // Process the log entry...
});
```

أو تخيّل أنك تحتاج إلى المرور على 10,000 model من Eloquent. فعند استخدام الـ collections التقليدية في Laravel، يجب تحميل جميع الـ models في Eloquent، وعددها 10,000، في الذاكرة في الوقت نفسه:

```php
use App\Models\User;

$users = User::all()->filter(function (User $user) {
    return $user->id > 500;
});
```

لكن الدالة `cursor` في الـ query builder تُرجع نسخة (instance) من `LazyCollection`. وهذا يتيح لك أن تنفّذ query واحدًا فقط على قاعدة البيانات، مع الإبقاء على model واحد فقط من Eloquent محمّلًا في الذاكرة في كل مرة. وفي هذا المثال، لا يُنفَّذ الـ callback `filter` إلا عندما نمرّ فعليًا على كل مستخدم على حدة، مما يخفّض استهلاك الذاكرة بدرجة كبيرة:

```php
use App\Models\User;

$users = User::cursor()->filter(function (User $user) {
    return $user->id > 500;
});

foreach ($users as $user) {
    echo $user->id;
}
```

<a name="creating-lazy-collections"></a>
### إنشاء الـ lazy collections

لإنشاء نسخة (instance) من lazy collection، عليك تمرير دالة (function) مولّد (generator) في PHP إلى الدالة `make` في الـ collection:

```php
use Illuminate\Support\LazyCollection;

LazyCollection::make(function () {
    $handle = fopen('log.txt', 'r');

    while (($line = fgets($handle)) !== false) {
        yield $line;
    }

    fclose($handle);
});
```

<a name="the-enumerable-contract"></a>
### الـ contract Enumerable

تتوفر تقريبًا جميع دوال (method) الصنف `Collection` في الصنف `LazyCollection` أيضًا. وكلا الصنفين (class) ينفّذ (implement) الـ contract `Illuminate\Support\Enumerable`، الذي يعرّف الدوال التالية:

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

<div class="collection-method-list" markdown="1">

[after](#method-after)
[all](#method-all)
[average](#method-average)
[avg](#method-avg)
[before](#method-before)
[chunk](#method-chunk)
[chunkBy](#method-chunkby)
[chunkWhile](#method-chunkwhile)
[collapse](#method-collapse)
[collect](#method-collect)
[combine](#method-combine)
[concat](#method-concat)
[contains](#method-contains)
[containsStrict](#method-containsstrict)
[count](#method-count)
[countBy](#method-countBy)
[crossJoin](#method-crossjoin)
[dd](#method-dd)
[diff](#method-diff)
[diffAssoc](#method-diffassoc)
[diffAssocUsing](#method-diffassocusing)
[diffKeys](#method-diffkeys)
[doesntContain](#method-doesntcontain)
[dump](#method-dump)
[duplicates](#method-duplicates)
[duplicatesStrict](#method-duplicatesstrict)
[each](#method-each)
[eachSpread](#method-eachspread)
[every](#method-every)
[except](#method-except)
[filter](#method-filter)
[first](#method-first)
[firstOrFail](#method-first-or-fail)
[firstWhere](#method-first-where)
[flatMap](#method-flatmap)
[flatten](#method-flatten)
[flip](#method-flip)
[forPage](#method-forpage)
[get](#method-get)
[groupBy](#method-groupby)
[has](#method-has)
[hasAny](#method-hasany)
[hasMany](#method-hasmany)
[hasSole](#method-hassole)
[implode](#method-implode)
[intersect](#method-intersect)
[intersectUsing](#method-intersectusing)
[intersectAssoc](#method-intersectAssoc)
[intersectAssocUsing](#method-intersectassocusing)
[intersectByKeys](#method-intersectbykeys)
[isEmpty](#method-isempty)
[isNotEmpty](#method-isnotempty)
[join](#method-join)
[keyBy](#method-keyby)
[keys](#method-keys)
[last](#method-last)
[macro](#method-macro)
[make](#method-make)
[map](#method-map)
[mapInto](#method-mapinto)
[mapSpread](#method-mapspread)
[mapToGroups](#method-maptogroups)
[mapWithKeys](#method-mapwithkeys)
[max](#method-max)
[median](#method-median)
[merge](#method-merge)
[mergeRecursive](#method-mergerecursive)
[min](#method-min)
[mode](#method-mode)
[nth](#method-nth)
[only](#method-only)
[pad](#method-pad)
[partition](#method-partition)
[pipe](#method-pipe)
[pipeInto](#method-pipeinto)
[pipeThrough](#method-pipethrough)
[pluck](#method-pluck)
[random](#method-random)
[range](#method-range)
[reduce](#method-reduce)
[reduceInto](#method-reduce-into)
[reduceSpread](#method-reduce-spread)
[reject](#method-reject)
[replace](#method-replace)
[replaceRecursive](#method-replacerecursive)
[reverse](#method-reverse)
[search](#method-search)
[shuffle](#method-shuffle)
[skip](#method-skip)
[skipUntil](#method-skipuntil)
[skipWhile](#method-skipwhile)
[slice](#method-slice)
[sliding](#method-sliding)
[sole](#method-sole)
[some](#method-some)
[sort](#method-sort)
[sortBy](#method-sortby)
[sortByDesc](#method-sortbydesc)
[sortDesc](#method-sortdesc)
[sortKeys](#method-sortkeys)
[sortKeysDesc](#method-sortkeysdesc)
[sortKeysUsing](#method-sortkeysusing)
[split](#method-split)
[splitIn](#method-splitin)
[sum](#method-sum)
[take](#method-take)
[takeUntil](#method-takeuntil)
[takeWhile](#method-takewhile)
[tap](#method-tap)
[times](#method-times)
[toArray](#method-toarray)
[toJson](#method-tojson)
[toPrettyJson](#method-to-pretty-json)
[undot](#method-undot)
[union](#method-union)
[unique](#method-unique)
[uniqueStrict](#method-uniquestrict)
[unless](#method-unless)
[unlessEmpty](#method-unlessempty)
[unlessNotEmpty](#method-unlessnotempty)
[unwrap](#method-unwrap)
[values](#method-values)
[when](#method-when)
[whenEmpty](#method-whenempty)
[whenNotEmpty](#method-whennotempty)
[where](#method-where)
[whereStrict](#method-wherestrict)
[whereBetween](#method-wherebetween)
[whereIn](#method-wherein)
[whereInStrict](#method-whereinstrict)
[whereInstanceOf](#method-whereinstanceof)
[whereNotBetween](#method-wherenotbetween)
[whereNotIn](#method-wherenotin)
[whereNotInStrict](#method-wherenotinstrict)
[whereNotNull](#method-wherenotnull)
[whereNull](#method-wherenull)
[wrap](#method-wrap)
[zip](#method-zip)

</div>

> [!WARNING]
> الدوال التي تعدّل الـ collection (مثل `shift` و`pop` و`prepend` وغيرها) **غير** متاحة في الصنف `LazyCollection`.

<a name="lazy-collection-methods"></a>
### دوال الـ lazy collections

بالإضافة إلى الدوال (method) المعرَّفة في الـ contract `Enumerable`، يحتوي الصنف `LazyCollection` على الدوال التالية:

<a name="method-takeUntilTimeout"></a>
#### `takeUntilTimeout()` {.collection-method}

تُرجع الدالة `takeUntilTimeout` lazy collection جديدًا يعدّد القيم حتى الوقت المحدّد. وبعد ذلك الوقت، يتوقف الـ collection عن التعداد:

```php
$lazyCollection = LazyCollection::times(INF)
    ->takeUntilTimeout(now()->plus(minutes: 1));

$lazyCollection->each(function (int $number) {
    dump($number);

    sleep(1);
});

// 1
// 2
// ...
// 58
// 59
```

ولتوضيح استخدامها، تخيّل تطبيقًا يرسل الفواتير من قاعدة البيانات باستخدام cursor. يمكنك تعريف [مهمة مجدولة](/docs/{{version}}/scheduling) تعمل كل 15 دقيقة ولا تعالج الفواتير إلا لمدة أقصاها 14 دقيقة:

```php
use App\Models\Invoice;
use Illuminate\Support\Carbon;

Invoice::pending()->cursor()
    ->takeUntilTimeout(
        Carbon::createFromTimestamp(LARAVEL_START)->add(14, 'minutes')
    )
    ->each(fn (Invoice $invoice) => $invoice->submit());
```

<a name="method-tapEach"></a>
#### `tapEach()` {.collection-method}

بينما تستدعي الدالة `each` الـ callback المعطى لكل عنصر في الـ collection فورًا، فإن الدالة `tapEach` لا تستدعي الـ callback المعطى إلا عند سحب العناصر من القائمة واحدًا تلو الآخر:

```php
// Nothing has been dumped so far...
$lazyCollection = LazyCollection::times(INF)->tapEach(function (int $value) {
    dump($value);
});

// Three items are dumped...
$array = $lazyCollection->take(3)->all();

// 1
// 2
// 3
```

<a name="method-throttle"></a>
#### `throttle()` {.collection-method}

تعمل الدالة `throttle` throttle للـ lazy collection بحيث تُرجَع كل قيمة بعد انقضاء عدد الثواني المحدّد. وهذا مفيد بوجه خاص في الحالات التي تتعامل فيها مع الـ APIs الخارجية التي تطبّق rate limiting على الطلبات (request) الواردة:

```php
use App\Models\User;

User::where('vip', true)
    ->cursor()
    ->throttle(seconds: 1)
    ->each(function (User $user) {
        // Call external API...
    });
```

<a name="method-remember"></a>
#### `remember()` {.collection-method}

تُرجع الدالة `remember` lazy collection جديدًا يتذكّر أي قيم سبق تعدادها ولا يجلبها مرة أخرى عند عمليات التعداد اللاحقة للـ collection:

```php
// No query has been executed yet...
$users = User::cursor()->remember();

// The query is executed...
// The first 5 users are hydrated from the database...
$users->take(5)->all();

// First 5 users come from the collection's cache...
// The rest are hydrated from the database...
$users->take(20)->all();
```

<a name="method-with-heartbeat"></a>
#### `withHeartbeat()` {.collection-method}

تتيح لك الدالة `withHeartbeat` تنفيذ callback على فترات زمنية منتظمة أثناء تعداد lazy collection. وهذا مفيد بوجه خاص للعمليات طويلة التشغيل التي تتطلب مهام صيانة دورية، مثل تمديد الأقفال أو إرسال تحديثات التقدم:

```php
use Carbon\CarbonInterval;
use Illuminate\Support\Facades\Cache;

$lock = Cache::lock('generate-reports', seconds: 60 * 5);

if ($lock->get()) {
    try {
        Report::where('status', 'pending')
            ->lazy()
            ->withHeartbeat(
                CarbonInterval::minutes(4),
                fn () => $lock->refresh()
            )
            ->each(fn ($report) => $report->process());
    } finally {
        $lock->release();
    }
}
```
