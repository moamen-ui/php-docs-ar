# المجموعات

- [مقدمة](#introduction)
    - [إنشاء المجموعات](#creating-collections)
    - [توسيع المجموعات](#extending-collections)
- [التوابع المتاحة](#available-methods)
- [الرسائل عالية الرتبة](#higher-order-messages)
- [المجموعات الكسولة](#lazy-collections)
    - [مقدمة](#lazy-collection-introduction)
    - [إنشاء المجموعات الكسولة](#creating-lazy-collections)
    - [العقد Enumerable](#the-enumerable-contract)
    - [توابع المجموعات الكسولة](#lazy-collection-methods)

<a name="introduction"></a>
## مقدمة

يوفّر الصنف `Illuminate\Support\Collection` غلافًا سلسًا (fluent) وسهل الاستخدام للتعامل مع مصفوفات البيانات. انظر مثلًا إلى الشيفرة التالية. سنستخدم الدالة المساعدة `collect` لإنشاء نسخة جديدة من المجموعة (collection) انطلاقًا من المصفوفة، ثم نطبّق الدالة `strtoupper` على كل عنصر، ثم نزيل جميع العناصر الفارغة:

```php
$collection = collect(['Taylor', 'Abigail', null])->map(function (?string $name) {
    return strtoupper($name);
})->reject(function (string $name) {
    return empty($name);
});
```

كما ترى، يتيح لك الصنف `Collection` ربط توابعه في تسلسل استدعاءات لتنفيذ عمليات التحويل والاختزال على المصفوفة الأساسية بأسلوب سلس. وعمومًا، المجموعات غير قابلة للتعديل (immutable)، أي أن كل تابع من توابع `Collection` يُرجع نسخة جديدة تمامًا من `Collection`.

<a name="creating-collections"></a>
### إنشاء المجموعات

كما ذُكر أعلاه، تُرجع الدالة المساعدة `collect` نسخة جديدة من `Illuminate\Support\Collection` للمصفوفة المعطاة. لذا فإن إنشاء مجموعة بسيط للغاية:

```php
$collection = collect([1, 2, 3]);
```

يمكنك أيضًا إنشاء مجموعة باستخدام التابعين [make](#method-make) و[fromJson](#method-fromjson).

> [!NOTE]
> نتائج استعلامات [Eloquent](/docs/{{version}}/eloquent) تُرجع دائمًا على هيئة نسخ من `Collection`.

<a name="extending-collections"></a>
### توسيع المجموعات

المجموعات «قابلة للتوسيع بالماكرو» (macroable)، مما يتيح لك إضافة توابع جديدة إلى الصنف `Collection` أثناء التشغيل. يقبل التابع `macro` في الصنف `Illuminate\Support\Collection` دالة مغلقة (closure) تُنفَّذ عند استدعاء الماكرو (macro). ويمكن للدالة المغلقة الخاصة بالماكرو الوصول إلى التوابع الأخرى في المجموعة عبر `$this`، تمامًا كما لو كانت تابعًا حقيقيًا في صنف المجموعة. على سبيل المثال، تضيف الشيفرة التالية التابع `toUpper` إلى الصنف `Collection`:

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

ينبغي عادةً أن تعرّف ماكرو المجموعات داخل التابع `boot` في [مزوّد الخدمة (service provider)](/docs/{{version}}/providers).

<a name="macro-arguments"></a>
#### وسائط الماكرو

عند الحاجة، يمكنك تعريف ماكرو يقبل وسائط إضافية:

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
## التوابع المتاحة

في معظم ما تبقّى من توثيق المجموعات، سنناقش كل تابع متاح في الصنف `Collection`. تذكّر أنه يمكن ربط جميع هذه التوابع في تسلسل استدعاءات للتعامل مع المصفوفة الأساسية بأسلوب سلس. وعلاوة على ذلك، يُرجع كل تابع تقريبًا نسخة جديدة من `Collection`، مما يتيح لك الاحتفاظ بالنسخة الأصلية من المجموعة عند الحاجة:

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
## قائمة التوابع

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

يُرجع التابع `after` العنصر الذي يلي العنصر المعطى. وتُرجَع القيمة `null` إذا لم يُعثر على العنصر المعطى أو كان هو العنصر الأخير:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->after(3);

// 4

$collection->after(5);

// null
```

يبحث هذا التابع عن العنصر المعطى باستخدام المقارنة «المرنة» (loose)، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. ولاستخدام المقارنة «الصارمة» (strict)، يمكنك تمرير الوسيط `strict` إلى التابع:

```php
collect([2, 4, 6, 8])->after('4', strict: true);

// null
```

وبدلًا من ذلك، يمكنك تمرير دالة مغلقة خاصة بك للبحث عن أول عنصر يجتاز اختبار صحة معيّنًا:

```php
collect([2, 4, 6, 8])->after(function (int $item, int $key) {
    return $item > 5;
});

// 8
```

<a name="method-all"></a>
#### `all()` {.collection-method}

يُرجع التابع `all` المصفوفة الأساسية التي تمثّلها المجموعة:

```php
collect([1, 2, 3])->all();

// [1, 2, 3]
```

<a name="method-average"></a>
#### `average()` {.collection-method}

اسم مستعار للتابع [avg](#method-avg).

<a name="method-avg"></a>
#### `avg()` {.collection-method}

يُرجع التابع `avg` [القيمة المتوسطة](https://en.wikipedia.org/wiki/Average) لمفتاح معيّن:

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

التابع `before` هو عكس التابع [after](#method-after). فهو يُرجع العنصر الذي يسبق العنصر المعطى. وتُرجَع القيمة `null` إذا لم يُعثر على العنصر المعطى أو كان هو العنصر الأول:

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

يقسّم التابع `chunk` المجموعة إلى عدة مجموعات أصغر بحجم معيّن:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7]);

$chunks = $collection->chunk(4);

$chunks->all();

// [[1, 2, 3, 4], [5, 6, 7]]
```

هذا التابع مفيد بوجه خاص في [العروض (views)](/docs/{{version}}/views) عند العمل مع نظام شبكة مثل [Bootstrap](https://getbootstrap.com/docs/5.3/layout/grid/). فعلى سبيل المثال، تخيّل أن لديك مجموعة من نماذج [Eloquent](/docs/{{version}}/eloquent) تريد عرضها في شبكة:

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

يقسّم التابع `chunkBy` المجموعة إلى عدة مجموعات أصغر عن طريق تجميع العناصر المتجاورة التي تحمل القيمة نفسها لمفتاح معيّن أو لنتيجة دالة رد نداء (callback). فعلى سبيل المثال، يمكنك تجميع المنتجات المتجاورة التي تشترك في الأصل نفسه:

```php
$chunks = $products->chunkBy('parent');
```

وعلى خلاف التابع `groupBy`، توضع العناصر التي لها القيمة نفسها ولكنها غير متجاورة في دفعات (chunks) منفصلة:

```php
$collection = collect([1, 1, 2, 2, 1]);

$chunks = $collection->chunkBy(fn (int $value) => $value);

$chunks->all();

// [[1, 1], [2, 2], [1]]
```

<a name="method-chunkwhile"></a>
#### `chunkWhile()` {.collection-method}

يقسّم التابع `chunkWhile` المجموعة إلى عدة مجموعات أصغر بناءً على نتيجة تقييم دالة رد النداء المعطاة. ويمكن استخدام المتغير `$chunk` الممرَّر إلى الدالة المغلقة لفحص العنصر السابق:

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

يدمج التابع `collapse` مجموعة من المصفوفات أو المجموعات في مجموعة واحدة مسطّحة:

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

يسطّح التابع `collapseWithKeys` مجموعة من المصفوفات أو المجموعات في مجموعة واحدة مع الإبقاء على المفاتيح الأصلية كما هي. وإذا كانت المجموعة مسطّحة أصلًا، فسيُرجع مجموعة فارغة:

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

يُرجع التابع `collect` نسخة جديدة من `Collection` تحتوي على العناصر الموجودة حاليًا في المجموعة:

```php
$collectionA = collect([1, 2, 3]);

$collectionB = $collectionA->collect();

$collectionB->all();

// [1, 2, 3]
```

يفيد التابع `collect` أساسًا في تحويل [المجموعات الكسولة](#lazy-collections) إلى نسخ عادية من `Collection`:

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
> يفيد التابع `collect` بوجه خاص عندما تكون لديك نسخة من `Enumerable` وتحتاج إلى نسخة مجموعة غير كسولة. وبما أن `collect()` جزء من العقد (contract) `Enumerable`، يمكنك استخدامه بأمان للحصول على نسخة من `Collection`.

<a name="method-combine"></a>
#### `combine()` {.collection-method}

يدمج التابع `combine` قيم المجموعة، بوصفها مفاتيح، مع قيم مصفوفة أخرى أو مجموعة أخرى:

```php
$collection = collect(['name', 'age']);

$combined = $collection->combine(['George', 29]);

$combined->all();

// ['name' => 'George', 'age' => 29]
```

<a name="method-concat"></a>
#### `concat()` {.collection-method}

يُلحق التابع `concat` قيم المصفوفة أو المجموعة المعطاة بنهاية مجموعة أخرى:

```php
$collection = collect(['John Doe']);

$concatenated = $collection->concat(['Jane Doe'])->concat(['name' => 'Johnny Doe']);

$concatenated->all();

// ['John Doe', 'Jane Doe', 'Johnny Doe']
```

يعيد التابع `concat` ترقيم المفاتيح عدديًا للعناصر المضافة إلى المجموعة الأصلية. وللحفاظ على المفاتيح في المجموعات الترابطية، راجع التابع [merge](#method-merge).

<a name="method-contains"></a>
#### `contains()` {.collection-method}

يحدّد التابع `contains` ما إذا كانت المجموعة تحتوي على عنصر معيّن. ويمكنك تمرير دالة مغلقة إلى التابع `contains` لمعرفة ما إذا كان في المجموعة عنصر يطابق اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->contains(function (int $value, int $key) {
    return $value > 5;
});

// false
```

وبدلًا من ذلك، يمكنك تمرير سلسلة نصية إلى التابع `contains` لمعرفة ما إذا كانت المجموعة تحتوي على قيمة عنصر معيّنة:

```php
$collection = collect(['name' => 'Desk', 'price' => 100]);

$collection->contains('Desk');

// true

$collection->contains('New York');

// false
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى التابع `contains`، فيحدّد ما إذا كان الزوج المعطى موجودًا في المجموعة:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->contains('product', 'Bookcase');

// false
```

يستخدم التابع `contains` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. استخدم التابع [containsStrict](#method-containsstrict) للتصفية بالمقارنة «الصارمة».

ولمعرفة عكس `contains`، راجع التابع [doesntContain](#method-doesntcontain).

<a name="method-containsstrict"></a>
#### `containsStrict()` {.collection-method}

لهذا التابع التوقيع نفسه الخاص بالتابع [contains](#method-contains)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-contains).

<a name="method-count"></a>
#### `count()` {.collection-method}

يُرجع التابع `count` العدد الإجمالي للعناصر في المجموعة:

```php
$collection = collect([1, 2, 3, 4]);

$collection->count();

// 4
```

<a name="method-countBy"></a>
#### `countBy()` {.collection-method}

يحسب التابع `countBy` عدد مرات ظهور القيم في المجموعة. وافتراضيًا يحسب التابع عدد مرات ظهور كل عنصر، مما يتيح لك عدّ «أنواع» معيّنة من العناصر في المجموعة:

```php
$collection = collect([1, 2, 2, 2, 3]);

$counted = $collection->countBy();

$counted->all();

// [1 => 1, 2 => 3, 3 => 1]
```

ويمكنك تمرير دالة مغلقة إلى التابع `countBy` لعدّ جميع العناصر حسب قيمة مخصّصة:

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

يجري التابع `crossJoin` ضمًّا متقاطعًا (cross join) لقيم المجموعة مع المصفوفات أو المجموعات المعطاة، فيُرجع الجداء الديكارتي مع جميع التراكيب الممكنة:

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

يعرض التابع `dd` عناصر المجموعة وينهي تنفيذ السكربت:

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

إذا كنت لا تريد إيقاف تنفيذ السكربت، فاستخدم التابع [dump](#method-dump) بدلًا من ذلك.

<a name="method-diff"></a>
#### `diff()` {.collection-method}

يقارن التابع `diff` المجموعة بمجموعة أخرى أو بمصفوفة `array` عادية في PHP بناءً على القيم. ويُرجع هذا التابع القيم الموجودة في المجموعة الأصلية وغير الموجودة في المجموعة المعطاة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$diff = $collection->diff([2, 4, 6, 8]);

$diff->all();

// [1, 3, 5]
```

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-diff).

<a name="method-diffassoc"></a>
#### `diffAssoc()` {.collection-method}

يقارن التابع `diffAssoc` المجموعة بمجموعة أخرى أو بمصفوفة `array` عادية في PHP بناءً على المفاتيح والقيم معًا. ويُرجع هذا التابع أزواج المفتاح / القيمة الموجودة في المجموعة الأصلية وغير الموجودة في المجموعة المعطاة:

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

على خلاف `diffAssoc`، يقبل `diffAssocUsing` دالة رد نداء يوفّرها المستخدم لمقارنة الفهارس:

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

يجب أن تكون دالة رد النداء دالة مقارنة تُرجع عددًا صحيحًا أصغر من الصفر أو يساويه أو أكبر منه. لمزيد من المعلومات، راجع توثيق PHP الخاص بالدالة [array_diff_uassoc](https://www.php.net/array_diff_uassoc#refsect1-function.array-diff-uassoc-parameters)، وهي دالة PHP التي يستخدمها التابع `diffAssocUsing` داخليًا.

<a name="method-diffkeys"></a>
#### `diffKeys()` {.collection-method}

يقارن التابع `diffKeys` المجموعة بمجموعة أخرى أو بمصفوفة `array` عادية في PHP بناءً على المفاتيح. ويُرجع هذا التابع أزواج المفتاح / القيمة الموجودة في المجموعة الأصلية وغير الموجودة في المجموعة المعطاة:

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

يحدّد التابع `doesntContain` ما إذا كانت المجموعة لا تحتوي على عنصر معيّن. ويمكنك تمرير دالة مغلقة إلى التابع `doesntContain` لمعرفة ما إذا كان لا يوجد في المجموعة عنصر يطابق اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->doesntContain(function (int $value, int $key) {
    return $value < 5;
});

// false
```

وبدلًا من ذلك، يمكنك تمرير سلسلة نصية إلى التابع `doesntContain` لمعرفة ما إذا كانت المجموعة لا تحتوي على قيمة عنصر معيّنة:

```php
$collection = collect(['name' => 'Desk', 'price' => 100]);

$collection->doesntContain('Table');

// true

$collection->doesntContain('Desk');

// false
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى التابع `doesntContain`، فيحدّد ما إذا كان الزوج المعطى غير موجود في المجموعة:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->doesntContain('product', 'Bookcase');

// true
```

يستخدم التابع `doesntContain` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها.

<a name="method-doesntcontainstrict"></a>
#### `doesntContainStrict()` {.collection-method}

لهذا التابع التوقيع نفسه الخاص بالتابع [doesntContain](#method-doesntcontain)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-dot"></a>
#### `dot()` {.collection-method}

يسطّح التابع `dot` مجموعة متعددة الأبعاد في مجموعة أحادية المستوى تستخدم صيغة «النقاط» (dot notation) للدلالة على العمق:

```php
$collection = collect(['products' => ['desk' => ['price' => 100]]]);

$flattened = $collection->dot();

$flattened->all();

// ['products.desk.price' => 100]
```

<a name="method-dump"></a>
#### `dump()` {.collection-method}

يعرض التابع `dump` عناصر المجموعة:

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

إذا أردت إيقاف تنفيذ السكربت بعد عرض المجموعة، فاستخدم التابع [dd](#method-dd) بدلًا من ذلك.

<a name="method-duplicates"></a>
#### `duplicates()` {.collection-method}

يجلب التابع `duplicates` القيم المكرَّرة من المجموعة ويُرجعها:

```php
$collection = collect(['a', 'b', 'a', 'c', 'b']);

$collection->duplicates();

// [2 => 'a', 4 => 'b']
```

إذا كانت المجموعة تحتوي على مصفوفات أو كائنات، فيمكنك تمرير مفتاح السمات التي تريد فحص تكرار قيمها:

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

لهذا التابع التوقيع نفسه الخاص بالتابع [duplicates](#method-duplicates)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-each"></a>
#### `each()` {.collection-method}

يمرّ التابع `each` على عناصر المجموعة ويمرّر كل عنصر إلى دالة مغلقة:

```php
$collection = collect([1, 2, 3, 4]);

$collection->each(function (int $item, int $key) {
    // ...
});
```

إذا أردت التوقف عن المرور على العناصر، فيمكنك إرجاع `false` من الدالة المغلقة:

```php
$collection->each(function (int $item, int $key) {
    if (/* condition */) {
        return false;
    }
});
```

<a name="method-eachspread"></a>
#### `eachSpread()` {.collection-method}

يمرّ التابع `eachSpread` على عناصر المجموعة، ويمرّر قيمة كل عنصر متداخل إلى دالة رد النداء المعطاة:

```php
$collection = collect([['John Doe', 35], ['Jane Doe', 33]]);

$collection->eachSpread(function (string $name, int $age) {
    // ...
});
```

يمكنك التوقف عن المرور على العناصر بإرجاع `false` من دالة رد النداء:

```php
$collection->eachSpread(function (string $name, int $age) {
    return false;
});
```

<a name="method-ensure"></a>
#### `ensure()` {.collection-method}

يمكن استخدام التابع `ensure` للتحقق من أن جميع عناصر المجموعة من نوع معيّن أو من قائمة أنواع. وإلا سيُرمى الاستثناء `UnexpectedValueException`:

```php
return $collection->ensure(User::class);

return $collection->ensure([User::class, Customer::class]);
```

ويمكن أيضًا تحديد الأنواع الأولية مثل `string` و`int` و`float` و`bool` و`array`:

```php
return $collection->ensure('int');
```

> [!WARNING]
> لا يضمن التابع `ensure` ألا تُضاف إلى المجموعة عناصر من أنواع مختلفة في وقت لاحق.

<a name="method-every"></a>
#### `every()` {.collection-method}

يمكن استخدام التابع `every` للتحقق من أن جميع عناصر المجموعة تجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->every(function (int $value, int $key) {
    return $value > 2;
});

// false
```

إذا كانت المجموعة فارغة، فسيُرجع التابع `every` القيمة true:

```php
$collection = collect([]);

$collection->every(function (int $value, int $key) {
    return $value > 2;
});

// true
```

<a name="method-except"></a>
#### `except()` {.collection-method}

يُرجع التابع `except` جميع عناصر المجموعة باستثناء العناصر ذات المفاتيح المحدّدة:

```php
$collection = collect(['product_id' => 1, 'price' => 100, 'discount' => false]);

$filtered = $collection->except(['price', 'discount']);

$filtered->all();

// ['product_id' => 1]
```

ولمعرفة عكس `except`، راجع التابع [only](#method-only).

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-except).

<a name="method-filter"></a>
#### `filter()` {.collection-method}

يصفّي التابع `filter` المجموعة باستخدام دالة رد النداء المعطاة، ويُبقي فقط على العناصر التي تجتاز اختبار صحة معيّنًا:

```php
$collection = collect([1, 2, 3, 4]);

$filtered = $collection->filter(function (int $value, int $key) {
    return $value > 2;
});

$filtered->all();

// [3, 4]
```

وإذا لم تُمرَّر دالة رد نداء، فستُزال جميع مداخل المجموعة التي تكافئ `false`:

```php
$collection = collect([1, 2, 3, null, false, '', 0, []]);

$collection->filter()->all();

// [1, 2, 3]
```

ولمعرفة عكس `filter`، راجع التابع [reject](#method-reject).

<a name="method-first"></a>
#### `first()` {.collection-method}

يُرجع التابع `first` أول عنصر في المجموعة يجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->first(function (int $value, int $key) {
    return $value > 2;
});

// 3
```

ويمكنك أيضًا استدعاء التابع `first` دون أي وسائط للحصول على أول عنصر في المجموعة. وإذا كانت المجموعة فارغة، تُرجَع القيمة `null`:

```php
collect([1, 2, 3, 4])->first();

// 1
```

<a name="method-first-or-fail"></a>
#### `firstOrFail()` {.collection-method}

التابع `firstOrFail` مطابق للتابع `first`، غير أنه إذا لم يُعثر على أي نتيجة، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
collect([1, 2, 3, 4])->firstOrFail(function (int $value, int $key) {
    return $value > 5;
});

// Throws ItemNotFoundException...
```

ويمكنك أيضًا استدعاء التابع `firstOrFail` دون أي وسائط للحصول على أول عنصر في المجموعة. وإذا كانت المجموعة فارغة، فسيُرمى الاستثناء `Illuminate\Support\ItemNotFoundException`:

```php
collect([])->firstOrFail();

// Throws ItemNotFoundException...
```

<a name="method-first-where"></a>
#### `firstWhere()` {.collection-method}

يُرجع التابع `firstWhere` أول عنصر في المجموعة يحمل زوج المفتاح / القيمة المعطى:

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

ويمكنك أيضًا استدعاء التابع `firstWhere` مع معامل مقارنة (operator):

```php
$collection->firstWhere('age', '>=', 18);

// ['name' => 'Diego', 'age' => 23]
```

وكما في التابع [where](#method-where)، يمكنك تمرير وسيط واحد إلى التابع `firstWhere`. في هذه الحالة، سيُرجع التابع `firstWhere` أول عنصر تكون قيمة مفتاحه المعطى «صحيحة» (truthy):

```php
$collection->firstWhere('age');

// ['name' => 'Linda', 'age' => 14]
```

<a name="method-flatmap"></a>
#### `flatMap()` {.collection-method}

يمرّ التابع `flatMap` على المجموعة ويمرّر كل قيمة إلى الدالة المغلقة المعطاة. وللدالة المغلقة حرية تعديل العنصر وإرجاعه، فتتكوّن بذلك مجموعة جديدة من العناصر المعدَّلة. ثم تُسطَّح المصفوفة بمستوى واحد:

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

يسطّح التابع `flatten` مجموعة متعددة الأبعاد في بُعد واحد:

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

وعند الحاجة، يمكنك تمرير وسيط «العمق» (depth) إلى التابع `flatten`:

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

في هذا المثال، كان استدعاء `flatten` دون تحديد العمق سيسطّح المصفوفات المتداخلة أيضًا، فتكون النتيجة `['iPhone 6S', 'Apple', 'Galaxy S7', 'Samsung']`. أما تحديد العمق فيتيح لك تحديد عدد المستويات التي ستُسطَّح فيها المصفوفات المتداخلة.

<a name="method-flip"></a>
#### `flip()` {.collection-method}

يبدّل التابع `flip` بين مفاتيح المجموعة وقيمها المقابلة:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$flipped = $collection->flip();

$flipped->all();

// ['Taylor' => 'name', 'Laravel' => 'framework']
```

<a name="method-forget"></a>
#### `forget()` {.collection-method}

يزيل التابع `forget` عنصرًا من المجموعة بحسب مفتاحه:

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
> على خلاف معظم توابع المجموعات الأخرى، لا يُرجع التابع `forget` مجموعة جديدة معدَّلة؛ بل يعدّل المجموعة التي استُدعي عليها ويُرجعها.

<a name="method-forpage"></a>
#### `forPage()` {.collection-method}

يُرجع التابع `forPage` مجموعة جديدة تحتوي على العناصر التي ستظهر في رقم صفحة معيّن. يقبل التابع رقم الصفحة وسيطًا أول، وعدد العناصر المعروضة في كل صفحة وسيطًا ثانيًا:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9]);

$chunk = $collection->forPage(2, 3);

$chunk->all();

// [4, 5, 6]
```

<a name="method-fromjson"></a>
#### `fromJson()` {.collection-method}

ينشئ التابع الساكن `fromJson` نسخة جديدة من المجموعة بفك ترميز سلسلة JSON نصية معطاة باستخدام الدالة `json_decode` في PHP:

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

يُرجع التابع `get` العنصر الموجود عند مفتاح معيّن. وإذا لم يكن المفتاح موجودًا، تُرجَع القيمة `null`:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$value = $collection->get('name');

// Taylor
```

ويمكنك اختياريًا تمرير قيمة افتراضية وسيطًا ثانيًا:

```php
$collection = collect(['name' => 'Taylor', 'framework' => 'Laravel']);

$value = $collection->get('age', 34);

// 34
```

بل يمكنك تمرير دالة رد نداء بوصفها القيمة الافتراضية للتابع. وستُرجَع نتيجة دالة رد النداء إذا لم يكن المفتاح المحدّد موجودًا:

```php
$collection->get('email', function () {
    return 'taylor@example.com';
});

// taylor@example.com
```

<a name="method-groupby"></a>
#### `groupBy()` {.collection-method}

يجمّع التابع `groupBy` عناصر المجموعة بحسب مفتاح معيّن:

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

وبدلًا من تمرير `key` نصيًا، يمكنك تمرير دالة رد نداء. ويجب أن تُرجع دالة رد النداء القيمة التي تريد تجميع العناصر بحسبها:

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

ويمكن تمرير عدة معايير للتجميع في مصفوفة. وسيُطبَّق كل عنصر من المصفوفة على المستوى المقابل له داخل المصفوفة متعددة الأبعاد:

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

يحدّد التابع `has` ما إذا كان مفتاح معيّن موجودًا في المجموعة:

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

يحدّد التابع `hasAny` ما إذا كان أي من المفاتيح المعطاة موجودًا في المجموعة:

```php
$collection = collect(['account_id' => 1, 'product' => 'Desk', 'amount' => 5]);

$collection->hasAny(['product', 'price']);

// true

$collection->hasAny(['name', 'price']);

// false
```

<a name="method-hasmany"></a>
#### `hasMany()` {.collection-method}

يحدّد التابع `hasMany` ما إذا كانت المجموعة تحتوي على عدة عناصر:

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

يحدّد التابع `hasSole` ما إذا كانت المجموعة تحتوي على عنصر واحد فقط، مع إمكانية مطابقة معايير معيّنة:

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

يدمج التابع `implode` عناصر المجموعة في سلسلة نصية. وتعتمد وسائطه على نوع العناصر في المجموعة. فإذا كانت المجموعة تحتوي على مصفوفات أو كائنات، فعليك تمرير مفتاح السمات التي تريد دمجها، والسلسلة «الرابطة» (glue) التي تريد وضعها بين القيم:

```php
$collection = collect([
    ['account_id' => 1, 'product' => 'Desk'],
    ['account_id' => 2, 'product' => 'Chair'],
]);

$collection->implode('product', ', ');

// 'Desk, Chair'
```

وإذا كانت المجموعة تحتوي على سلاسل نصية بسيطة أو قيم عددية، فعليك تمرير السلسلة «الرابطة» وسيطًا وحيدًا إلى التابع:

```php
collect([1, 2, 3, 4, 5])->implode('-');

// '1-2-3-4-5'
```

ويمكنك تمرير دالة مغلقة إلى التابع `implode` إذا أردت تنسيق القيم التي يجري دمجها:

```php
$collection->implode(function (array $item, int $key) {
    return strtoupper($item['product']);
}, ', ');

// 'DESK, CHAIR'
```

<a name="method-intersect"></a>
#### `intersect()` {.collection-method}

يزيل التابع `intersect` من المجموعة الأصلية أي قيم غير موجودة في المصفوفة أو المجموعة المعطاة. وتحافظ المجموعة الناتجة على مفاتيح المجموعة الأصلية:

```php
$collection = collect(['Desk', 'Sofa', 'Chair']);

$intersect = $collection->intersect(['Desk', 'Chair', 'Bookcase']);

$intersect->all();

// [0 => 'Desk', 2 => 'Chair']
```

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-intersect).

<a name="method-intersectusing"></a>
#### `intersectUsing()` {.collection-method}

يزيل التابع `intersectUsing` من المجموعة الأصلية أي قيم غير موجودة في المصفوفة أو المجموعة المعطاة، مستخدمًا دالة رد نداء مخصّصة لمقارنة القيم. وتحافظ المجموعة الناتجة على مفاتيح المجموعة الأصلية:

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

يقارن التابع `intersectAssoc` المجموعة الأصلية بمجموعة أخرى أو بمصفوفة، فيُرجع أزواج المفتاح / القيمة الموجودة في جميع المجموعات المعطاة:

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

يقارن التابع `intersectAssocUsing` المجموعة الأصلية بمجموعة أخرى أو بمصفوفة، فيُرجع أزواج المفتاح / القيمة الموجودة في كليهما، مستخدمًا دالة مقارنة مخصّصة لمقارنة المفاتيح:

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

يزيل التابع `intersectByKeys` من المجموعة الأصلية أي مفاتيح، مع قيمها المقابلة، غير موجودة في المصفوفة أو المجموعة المعطاة:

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

يُرجع التابع `isEmpty` القيمة `true` إذا كانت المجموعة فارغة؛ وإلا تُرجَع القيمة `false`:

```php
collect([])->isEmpty();

// true
```

<a name="method-isnotempty"></a>
#### `isNotEmpty()` {.collection-method}

يُرجع التابع `isNotEmpty` القيمة `true` إذا كانت المجموعة غير فارغة؛ وإلا تُرجَع القيمة `false`:

```php
collect([])->isNotEmpty();

// false
```

<a name="method-join"></a>
#### `join()` {.collection-method}

يدمج التابع `join` قيم المجموعة في سلسلة نصية. ومن خلال الوسيط الثاني لهذا التابع، يمكنك أيضًا تحديد كيفية إلحاق العنصر الأخير بالسلسلة النصية:

```php
collect(['a', 'b', 'c'])->join(', '); // 'a, b, c'
collect(['a', 'b', 'c'])->join(', ', ', and '); // 'a, b, and c'
collect(['a', 'b'])->join(', ', ' and '); // 'a and b'
collect(['a'])->join(', ', ' and '); // 'a'
collect([])->join(', ', ' and '); // ''
```

<a name="method-keyby"></a>
#### `keyBy()` {.collection-method}

يجعل التابع `keyBy` المفتاح المعطى مفتاحًا للمجموعة. وإذا كان لعدة عناصر المفتاح نفسه، فلن يظهر في المجموعة الجديدة سوى العنصر الأخير:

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

ويمكنك أيضًا تمرير دالة رد نداء إلى التابع. ويجب أن تُرجع دالة رد النداء القيمة التي ستُستخدم مفتاحًا للمجموعة:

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

يُرجع التابع `keys` جميع مفاتيح المجموعة:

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

يُرجع التابع `last` آخر عنصر في المجموعة يجتاز اختبار صحة معيّنًا:

```php
collect([1, 2, 3, 4])->last(function (int $value, int $key) {
    return $value < 3;
});

// 2
```

ويمكنك أيضًا استدعاء التابع `last` دون أي وسائط للحصول على آخر عنصر في المجموعة. وإذا كانت المجموعة فارغة، تُرجَع القيمة `null`:

```php
collect([1, 2, 3, 4])->last();

// 4
```

<a name="method-lazy"></a>
#### `lazy()` {.collection-method}

يُرجع التابع `lazy` نسخة جديدة من [LazyCollection](#lazy-collections) انطلاقًا من مصفوفة العناصر الأساسية:

```php
$lazyCollection = collect([1, 2, 3, 4])->lazy();

$lazyCollection::class;

// Illuminate\Support\LazyCollection

$lazyCollection->all();

// [1, 2, 3, 4]
```

وهذا مفيد بوجه خاص عندما تحتاج إلى إجراء عمليات تحويل على `Collection` ضخمة تحتوي على عناصر كثيرة:

```php
$count = $hugeCollection
    ->lazy()
    ->where('country', 'FR')
    ->where('balance', '>', '100')
    ->count();
```

بتحويل المجموعة إلى `LazyCollection`، نتجنّب الحاجة إلى حجز قدر هائل من الذاكرة الإضافية. ورغم أن المجموعة الأصلية ما زالت تحتفظ بقيمها _هي_ في الذاكرة، فإن عمليات التصفية اللاحقة لن تفعل ذلك. ولذلك لن تُحجز عمليًا أي ذاكرة إضافية عند تصفية نتائج المجموعة.

<a name="method-macro"></a>
#### `macro()` {.collection-method}

يتيح لك التابع الساكن `macro` إضافة توابع إلى الصنف `Collection` أثناء التشغيل. راجع التوثيق الخاص بـ[توسيع المجموعات](#extending-collections) لمزيد من المعلومات.

<a name="method-make"></a>
#### `make()` {.collection-method}

ينشئ التابع الساكن `make` نسخة جديدة من المجموعة. راجع قسم [إنشاء المجموعات](#creating-collections).

```php
use Illuminate\Support\Collection;

$collection = Collection::make([1, 2, 3]);
```

<a name="method-map"></a>
#### `map()` {.collection-method}

يمرّ التابع `map` على المجموعة ويمرّر كل قيمة إلى دالة رد النداء المعطاة. ولدالة رد النداء حرية تعديل العنصر وإرجاعه، فتتكوّن بذلك مجموعة جديدة من العناصر المعدَّلة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$multiplied = $collection->map(function (int $item, int $key) {
    return $item * 2;
});

$multiplied->all();

// [2, 4, 6, 8, 10]
```

> [!NOTE]
> كما في معظم توابع المجموعات الأخرى، يُرجع `map` نسخة جديدة من المجموعة؛ ولا يعدّل المجموعة التي استُدعي عليها. وإذا أردت تحويل المجموعة الأصلية، فاستخدم التابع [transform](#method-transform).

<a name="method-mapinto"></a>
#### `mapInto()` {.collection-method}

يمرّ التابع `mapInto()` على المجموعة، وينشئ نسخة جديدة من الصنف المعطى بتمرير القيمة إلى الدالة البانية (constructor):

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

يمرّ التابع `mapSpread` على عناصر المجموعة، ويمرّر قيمة كل عنصر متداخل إلى الدالة المغلقة المعطاة. ولهذه الدالة حرية تعديل العنصر وإرجاعه، فتتكوّن بذلك مجموعة جديدة من العناصر المعدَّلة:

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

يجمّع التابع `mapToGroups` عناصر المجموعة بحسب الدالة المغلقة المعطاة. ويجب أن تُرجع الدالة المغلقة مصفوفة ترابطية تحتوي على زوج مفتاح / قيمة واحد، فتتكوّن بذلك مجموعة جديدة من القيم المجمّعة:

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

يمرّ التابع `mapWithKeys` على المجموعة ويمرّر كل قيمة إلى دالة رد النداء المعطاة. ويجب أن تُرجع دالة رد النداء مصفوفة ترابطية تحتوي على زوج مفتاح / قيمة واحد:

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

يُرجع التابع `max` القيمة العظمى لمفتاح معيّن:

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

يُرجع التابع `median` [القيمة الوسيطة](https://en.wikipedia.org/wiki/Median) لمفتاح معيّن:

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

يدمج التابع `merge` المصفوفة أو المجموعة المعطاة مع المجموعة الأصلية. وإذا طابق مفتاح نصي في العناصر المعطاة مفتاحًا نصيًا في المجموعة الأصلية، فستحلّ قيمة العنصر المعطى محل القيمة في المجموعة الأصلية:

```php
$collection = collect(['product_id' => 1, 'price' => 100]);

$merged = $collection->merge(['price' => 200, 'discount' => false]);

$merged->all();

// ['product_id' => 1, 'price' => 200, 'discount' => false]
```

وإذا كانت مفاتيح العنصر المعطى عددية، فستُلحق القيم بنهاية المجموعة:

```php
$collection = collect(['Desk', 'Chair']);

$merged = $collection->merge(['Bookcase', 'Door']);

$merged->all();

// ['Desk', 'Chair', 'Bookcase', 'Door']
```

<a name="method-mergerecursive"></a>
#### `mergeRecursive()` {.collection-method}

يدمج التابع `mergeRecursive` المصفوفة أو المجموعة المعطاة مع المجموعة الأصلية بصورة تعاودية (recursive). وإذا طابق مفتاح نصي في العناصر المعطاة مفتاحًا نصيًا في المجموعة الأصلية، فتُدمج قيم هذين المفتاحين معًا في مصفوفة، ويجري ذلك بصورة تعاودية:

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

يُرجع التابع `min` القيمة الصغرى لمفتاح معيّن:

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

يُرجع التابع `mode` [المنوال](https://en.wikipedia.org/wiki/Mode_(statistics)) لمفتاح معيّن:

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

ينشئ التابع `multiply` العدد المحدّد من النسخ لجميع عناصر المجموعة:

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

ينشئ التابع `nth` مجموعة جديدة تتكوّن من عنصر واحد من كل n عناصر:

```php
$collection = collect(['a', 'b', 'c', 'd', 'e', 'f']);

$collection->nth(4);

// ['a', 'e']
```

ويمكنك اختياريًا تمرير إزاحة بداية وسيطًا ثانيًا:

```php
$collection->nth(4, 1);

// ['b', 'f']
```

<a name="method-only"></a>
#### `only()` {.collection-method}

يُرجع التابع `only` عناصر المجموعة ذات المفاتيح المحدّدة:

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

ولمعرفة عكس `only`، راجع التابع [except](#method-except).

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-only).

<a name="method-pad"></a>
#### `pad()` {.collection-method}

يملأ التابع `pad` المصفوفة بالقيمة المعطاة إلى أن تبلغ المصفوفة الحجم المحدّد. ويعمل هذا التابع مثل الدالة [array_pad](https://secure.php.net/manual/en/function.array-pad.php) في PHP.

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

يمكن الجمع بين التابع `partition` وتفكيك المصفوفات (destructuring) في PHP لفصل العناصر التي تجتاز اختبار صحة معيّنًا عن التي لا تجتازه:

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
> يتغيّر سلوك هذا التابع عند التعامل مع [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-partition).

<a name="method-percentage"></a>
#### `percentage()` {.collection-method}

يمكن استخدام التابع `percentage` لكي تعرف بسرعة النسبة المئوية لعناصر المجموعة التي تجتاز اختبار صحة معيّنًا:

```php
$collection = collect([1, 1, 2, 2, 2, 3]);

$percentage = $collection->percentage(fn (int $value) => $value === 1);

// 33.33
```

افتراضيًا، تُقرَّب النسبة المئوية إلى منزلتين عشريتين. ولكن يمكنك تخصيص هذا السلوك بتمرير وسيط ثانٍ إلى التابع:

```php
$percentage = $collection->percentage(fn (int $value) => $value === 1, precision: 3);

// 33.333
```

<a name="method-pipe"></a>
#### `pipe()` {.collection-method}

يمرّر التابع `pipe` المجموعة إلى الدالة المغلقة المعطاة ويُرجع نتيجة تنفيذ تلك الدالة:

```php
$collection = collect([1, 2, 3]);

$piped = $collection->pipe(function (Collection $collection) {
    return $collection->sum();
});

// 6
```

<a name="method-pipeinto"></a>
#### `pipeInto()` {.collection-method}

ينشئ التابع `pipeInto` نسخة جديدة من الصنف المعطى ويمرّر المجموعة إلى الدالة البانية:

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

يمرّر التابع `pipeThrough` المجموعة إلى مصفوفة الدوال المغلقة المعطاة ويُرجع نتيجة تنفيذ تلك الدوال:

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

يجلب التابع `pluck` جميع القيم المرتبطة بمفتاح معيّن:

```php
$collection = collect([
    ['product_id' => 'prod-100', 'name' => 'Desk'],
    ['product_id' => 'prod-200', 'name' => 'Chair'],
]);

$plucked = $collection->pluck('name');

$plucked->all();

// ['Desk', 'Chair']
```

ويمكنك أيضًا تحديد المفتاح الذي تريد أن تُفهرَس به المجموعة الناتجة:

```php
$plucked = $collection->pluck('name', 'product_id');

$plucked->all();

// ['prod-100' => 'Desk', 'prod-200' => 'Chair']
```

ويدعم التابع `pluck` أيضًا جلب القيم المتداخلة باستخدام صيغة «النقاط»:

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

وإذا وُجدت مفاتيح مكرَّرة، فسيُدرج آخر عنصر مطابق في المجموعة الناتجة:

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

يزيل التابع `pop` آخر عنصر من المجموعة ويُرجعه. وإذا كانت المجموعة فارغة، فستُرجَع القيمة `null`:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->pop();

// 5

$collection->all();

// [1, 2, 3, 4]
```

ويمكنك تمرير عدد صحيح إلى التابع `pop` لإزالة عدة عناصر من نهاية المجموعة وإرجاعها:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->pop(3);

// collect([5, 4, 3])

$collection->all();

// [1, 2]
```

<a name="method-prepend"></a>
#### `prepend()` {.collection-method}

يضيف التابع `prepend` عنصرًا إلى بداية المجموعة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->prepend(0);

$collection->all();

// [0, 1, 2, 3, 4, 5]
```

ويمكنك أيضًا تمرير وسيط ثانٍ لتحديد مفتاح العنصر المضاف:

```php
$collection = collect(['one' => 1, 'two' => 2]);

$collection->prepend(0, 'zero');

$collection->all();

// ['zero' => 0, 'one' => 1, 'two' => 2]
```

<a name="method-pull"></a>
#### `pull()` {.collection-method}

يزيل التابع `pull` عنصرًا من المجموعة بحسب مفتاحه ويُرجعه:

```php
$collection = collect(['product_id' => 'prod-100', 'name' => 'Desk']);

$collection->pull('name');

// 'Desk'

$collection->all();

// ['product_id' => 'prod-100']
```

<a name="method-push"></a>
#### `push()` {.collection-method}

يُلحق التابع `push` عنصرًا بنهاية المجموعة:

```php
$collection = collect([1, 2, 3, 4]);

$collection->push(5);

$collection->all();

// [1, 2, 3, 4, 5]
```

ويمكنك أيضًا تمرير عدة عناصر لإلحاقها بنهاية المجموعة:

```php
$collection = collect([1, 2, 3, 4]);

$collection->push(5, 6, 7);

$collection->all();

// [1, 2, 3, 4, 5, 6, 7]
```

<a name="method-put"></a>
#### `put()` {.collection-method}

يضبط التابع `put` المفتاح والقيمة المعطيين في المجموعة:

```php
$collection = collect(['product_id' => 1, 'name' => 'Desk']);

$collection->put('price', 100);

$collection->all();

// ['product_id' => 1, 'name' => 'Desk', 'price' => 100]
```

<a name="method-random"></a>
#### `random()` {.collection-method}

يُرجع التابع `random` عنصرًا عشوائيًا من المجموعة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->random();

// 4 - (retrieved randomly)
```

ويمكنك تمرير عدد صحيح إلى `random` لتحديد عدد العناصر التي تريد جلبها عشوائيًا. وتُرجَع دائمًا مجموعة من العناصر عندما تمرّر صراحةً عدد العناصر التي تريد الحصول عليها:

```php
$random = $collection->random(3);

$random->all();

// [2, 4, 5] - (retrieved randomly)
```

وإذا كان في نسخة المجموعة عناصر أقل مما هو مطلوب، فسيرمي التابع `random` الاستثناء `InvalidArgumentException`.

ويقبل التابع `random` أيضًا دالة مغلقة، تتلقى نسخة المجموعة الحالية:

```php
use Illuminate\Support\Collection;

$random = $collection->random(fn (Collection $items) => min(10, count($items)));

$random->all();

// [1, 2, 3, 4, 5] - (retrieved randomly)
```

<a name="method-range"></a>
#### `range()` {.collection-method}

يُرجع التابع `range` مجموعة تحتوي على الأعداد الصحيحة الواقعة ضمن النطاق المحدّد:

```php
$collection = collect()->range(3, 6);

$collection->all();

// [3, 4, 5, 6]
```

<a name="method-reduce"></a>
#### `reduce()` {.collection-method}

يختزل التابع `reduce` المجموعة إلى قيمة واحدة، مع تمرير نتيجة كل تكرار إلى التكرار الذي يليه:

```php
$collection = collect([1, 2, 3]);

$total = $collection->reduce(function (?int $carry, int $item) {
    return $carry + $item;
});

// 6
```

قيمة `$carry` في التكرار الأول هي `null`؛ ولكن يمكنك تحديد قيمتها الأولية بتمرير وسيط ثانٍ إلى `reduce`:

```php
$collection->reduce(function (int $carry, int $item) {
    return $carry + $item;
}, 4);

// 10
```

ويمرّر التابع `reduce` أيضًا مفاتيح المصفوفة إلى دالة رد النداء المعطاة:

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

يختزل التابع `reduceInto` المجموعة إلى قيمة واحدة عن طريق تعديل القيمة الأولية المعطاة مباشرةً. وعلى خلاف التابع `reduce`، لا تحتاج دالة رد النداء المعطاة إلى إرجاع القيمة المتراكمة:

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

وعند الاختزال إلى قيمة قياسية (scalar) أو إلى مصفوفة، عليك استقبالها بالمرجع (by reference) في دالة رد النداء كي تُطبَّق تعديلاتك على القيمة الأصلية:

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

يختزل التابع `reduceSpread` المجموعة إلى مصفوفة من القيم، مع تمرير نتائج كل تكرار إلى التكرار الذي يليه. وهذا التابع يشبه التابع `reduce`؛ غير أنه يقبل عدة قيم أولية:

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

يصفّي التابع `reject` المجموعة باستخدام الدالة المغلقة المعطاة. ويجب أن تُرجع الدالة المغلقة القيمة `true` إذا كان العنصر سيُزال من المجموعة الناتجة:

```php
$collection = collect([1, 2, 3, 4]);

$filtered = $collection->reject(function (int $value, int $key) {
    return $value > 2;
});

$filtered->all();

// [1, 2]
```

ولمعرفة عكس التابع `reject`، راجع التابع [filter](#method-filter).

<a name="method-replace"></a>
#### `replace()` {.collection-method}

يعمل التابع `replace` بصورة مشابهة للتابع `merge`؛ غير أنه، إضافةً إلى استبدال العناصر المطابقة ذات المفاتيح النصية، يستبدل أيضًا العناصر في المجموعة التي لها مفاتيح عددية مطابقة:

```php
$collection = collect(['Taylor', 'Abigail', 'James']);

$replaced = $collection->replace([1 => 'Victoria', 3 => 'Finn']);

$replaced->all();

// ['Taylor', 'Victoria', 'James', 'Finn']
```

<a name="method-replacerecursive"></a>
#### `replaceRecursive()` {.collection-method}

يعمل التابع `replaceRecursive` بصورة مشابهة للتابع `replace`، لكنه يتعمّق في المصفوفات ويطبّق عملية الاستبدال نفسها على القيم الداخلية:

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

يعكس التابع `reverse` ترتيب عناصر المجموعة مع الحفاظ على المفاتيح الأصلية:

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

يبحث التابع `search` في المجموعة عن القيمة المعطاة ويُرجع مفتاحها إذا وجدها. وإذا لم يُعثر على العنصر، تُرجَع القيمة `false`:

```php
$collection = collect([2, 4, 6, 8]);

$collection->search(4);

// 1
```

يجري البحث باستخدام المقارنة «المرنة»، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. ولاستخدام المقارنة «الصارمة»، مرّر `true` وسيطًا ثانيًا إلى التابع:

```php
collect([2, 4, 6, 8])->search('4', strict: true);

// false
```

وبدلًا من ذلك، يمكنك تمرير دالة مغلقة خاصة بك للبحث عن أول عنصر يجتاز اختبار صحة معيّنًا:

```php
collect([2, 4, 6, 8])->search(function (int $item, int $key) {
    return $item > 5;
});

// 2
```

<a name="method-select"></a>
#### `select()` {.collection-method}

يختار التابع `select` المفاتيح المعطاة من المجموعة، على نحو مشابه لعبارة `SELECT` في SQL:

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

يزيل التابع `shift` أول عنصر من المجموعة ويُرجعه:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->shift();

// 1

$collection->all();

// [2, 3, 4, 5]
```

ويمكنك تمرير عدد صحيح إلى التابع `shift` لإزالة عدة عناصر من بداية المجموعة وإرجاعها:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->shift(3);

// collect([1, 2, 3])

$collection->all();

// [4, 5]
```

<a name="method-shuffle"></a>
#### `shuffle()` {.collection-method}

يخلط التابع `shuffle` عناصر المجموعة عشوائيًا:

```php
$collection = collect([1, 2, 3, 4, 5]);

$shuffled = $collection->shuffle();

$shuffled->all();

// [3, 2, 5, 1, 4] - (generated randomly)
```

<a name="method-skip"></a>
#### `skip()` {.collection-method}

يُرجع التابع `skip` مجموعة جديدة بعد إزالة العدد المعطى من العناصر من بداية المجموعة:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$collection = $collection->skip(4);

$collection->all();

// [5, 6, 7, 8, 9, 10]
```

<a name="method-skipuntil"></a>
#### `skipUntil()` {.collection-method}

يتخطى التابع `skipUntil` عناصر المجموعة ما دامت دالة رد النداء المعطاة تُرجع `false`. وما إن تُرجع دالة رد النداء `true` حتى تُرجَع جميع العناصر المتبقية في المجموعة بوصفها مجموعة جديدة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipUntil(function (int $item) {
    return $item >= 3;
});

$subset->all();

// [3, 4]
```

ويمكنك أيضًا تمرير قيمة بسيطة إلى التابع `skipUntil` لتخطي جميع العناصر إلى أن يُعثر على القيمة المعطاة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipUntil(3);

$subset->all();

// [3, 4]
```

> [!WARNING]
> إذا لم يُعثر على القيمة المعطاة أو لم تُرجع دالة رد النداء القيمة `true` أبدًا، فسيُرجع التابع `skipUntil` مجموعة فارغة.

<a name="method-skipwhile"></a>
#### `skipWhile()` {.collection-method}

يتخطى التابع `skipWhile` عناصر المجموعة ما دامت دالة رد النداء المعطاة تُرجع `true`. وما إن تُرجع دالة رد النداء `false` حتى تُرجَع جميع العناصر المتبقية في المجموعة بوصفها مجموعة جديدة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->skipWhile(function (int $item) {
    return $item <= 3;
});

$subset->all();

// [4]
```

> [!WARNING]
> إذا لم تُرجع دالة رد النداء القيمة `false` أبدًا، فسيُرجع التابع `skipWhile` مجموعة فارغة.

<a name="method-slice"></a>
#### `slice()` {.collection-method}

يُرجع التابع `slice` جزءًا من المجموعة ابتداءً من الفهرس المعطى:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$slice = $collection->slice(4);

$slice->all();

// [5, 6, 7, 8, 9, 10]
```

وإذا أردت تحديد حجم الجزء المُرجَع، فمرّر الحجم المطلوب وسيطًا ثانيًا إلى التابع:

```php
$slice = $collection->slice(4, 2);

$slice->all();

// [5, 6]
```

يحافظ الجزء المُرجَع على المفاتيح افتراضيًا. وإذا كنت لا تريد الحفاظ على المفاتيح الأصلية، فيمكنك استخدام التابع [values](#method-values) لإعادة فهرستها.

<a name="method-sliding"></a>
#### `sliding()` {.collection-method}

يُرجع التابع `sliding` مجموعة جديدة من الدفعات تمثّل عرض «نافذة منزلقة» (sliding window) لعناصر المجموعة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunks = $collection->sliding(2);

$chunks->toArray();

// [[1, 2], [2, 3], [3, 4], [4, 5]]
```

وهذا مفيد بوجه خاص عند استخدامه مع التابع [eachSpread](#method-eachspread):

```php
$transactions->sliding(2)->eachSpread(function ($previous, $current) {
    $current->total = $previous->total + $current->amount;
});
```

ويمكنك اختياريًا تمرير قيمة «خطوة» (step) ثانية، تحدّد المسافة بين العنصر الأول في كل دفعة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunks = $collection->sliding(3, step: 2);

$chunks->toArray();

// [[1, 2, 3], [3, 4, 5]]
```

<a name="method-sole"></a>
#### `sole()` {.collection-method}

يُرجع التابع `sole` أول عنصر في المجموعة يجتاز اختبار صحة معيّنًا، ولكن فقط إذا طابق الاختبار عنصرًا واحدًا بالضبط:

```php
collect([1, 2, 3, 4])->sole(function (int $value, int $key) {
    return $value === 2;
});

// 2
```

ويمكنك أيضًا تمرير زوج مفتاح / قيمة إلى التابع `sole`، فيُرجع أول عنصر في المجموعة يطابق الزوج المعطى، ولكن فقط إذا طابقه عنصر واحد بالضبط:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
    ['product' => 'Chair', 'price' => 100],
]);

$collection->sole('product', 'Chair');

// ['product' => 'Chair', 'price' => 100]
```

وبدلًا من ذلك، يمكنك أيضًا استدعاء التابع `sole` دون أي وسيط للحصول على أول عنصر في المجموعة إذا لم يكن فيها سوى عنصر واحد:

```php
$collection = collect([
    ['product' => 'Desk', 'price' => 200],
]);

$collection->sole();

// ['product' => 'Desk', 'price' => 200]
```

وإذا لم يكن في المجموعة أي عنصر يجب أن يُرجعه التابع `sole`، فسيُرمى الاستثناء `\Illuminate\Support\ItemNotFoundException`. وإذا كان هناك أكثر من عنصر يجب إرجاعه، فسيُرمى الاستثناء `\Illuminate\Support\MultipleItemsFoundException`.

<a name="method-some"></a>
#### `some()` {.collection-method}

اسم مستعار للتابع [contains](#method-contains).

<a name="method-sort"></a>
#### `sort()` {.collection-method}

يرتّب التابع `sort` المجموعة. وتحتفظ المجموعة المرتّبة بمفاتيح المصفوفة الأصلية، لذلك سنستخدم في المثال التالي التابع [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس مرقّمة تسلسليًا:

```php
$collection = collect([5, 3, 1, 2, 4]);

$sorted = $collection->sort();

$sorted->values()->all();

// [1, 2, 3, 4, 5]
```

وإذا كانت احتياجات الترتيب لديك أكثر تقدمًا، فيمكنك تمرير دالة رد نداء إلى `sort` تحتوي على خوارزميتك الخاصة. راجع توثيق PHP الخاص بالدالة [uasort](https://secure.php.net/manual/en/function.uasort.php#refsect1-function.uasort-parameters)، وهي ما يستدعيه التابع `sort` في المجموعة داخليًا.

> [!NOTE]
> إذا كنت بحاجة إلى ترتيب مجموعة من المصفوفات أو الكائنات المتداخلة، فراجع التابعين [sortBy](#method-sortby) و[sortByDesc](#method-sortbydesc).

<a name="method-sortby"></a>
#### `sortBy()` {.collection-method}

يرتّب التابع `sortBy` المجموعة بحسب المفتاح المعطى. وتحتفظ المجموعة المرتّبة بمفاتيح المصفوفة الأصلية، لذلك سنستخدم في المثال التالي التابع [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس مرقّمة تسلسليًا:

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

ويقبل التابع `sortBy` [رايات الترتيب](https://www.php.net/manual/en/function.sort.php) (sort flags) وسيطًا ثانيًا:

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

وبدلًا من ذلك، يمكنك تمرير دالة مغلقة خاصة بك لتحديد كيفية ترتيب قيم المجموعة:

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

وإذا أردت ترتيب المجموعة بحسب عدة سمات، فيمكنك تمرير مصفوفة من عمليات الترتيب إلى التابع `sortBy`. ويجب أن تكون كل عملية ترتيب مصفوفة تتكوّن من السمة التي تريد الترتيب بحسبها واتجاه الترتيب المطلوب:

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

وعند ترتيب مجموعة بحسب عدة سمات، يمكنك أيضًا تمرير دوال مغلقة تعرّف كل عملية ترتيب:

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

لهذا التابع التوقيع نفسه الخاص بالتابع [sortBy](#method-sortby)، لكنه يرتّب المجموعة بالترتيب المعاكس.

<a name="method-sortdesc"></a>
#### `sortDesc()` {.collection-method}

يرتّب هذا التابع المجموعة بالترتيب المعاكس للتابع [sort](#method-sort):

```php
$collection = collect([5, 3, 1, 2, 4]);

$sorted = $collection->sortDesc();

$sorted->values()->all();

// [5, 4, 3, 2, 1]
```

وعلى خلاف `sort`، لا يمكنك تمرير دالة مغلقة إلى `sortDesc`. وبدلًا من ذلك، عليك استخدام التابع [sort](#method-sort) وعكس المقارنة.

<a name="method-sortkeys"></a>
#### `sortKeys()` {.collection-method}

يرتّب التابع `sortKeys` المجموعة بحسب مفاتيح المصفوفة الترابطية الأساسية:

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

لهذا التابع التوقيع نفسه الخاص بالتابع [sortKeys](#method-sortkeys)، لكنه يرتّب المجموعة بالترتيب المعاكس.

<a name="method-sortkeysusing"></a>
#### `sortKeysUsing()` {.collection-method}

يرتّب التابع `sortKeysUsing` المجموعة بحسب مفاتيح المصفوفة الترابطية الأساسية باستخدام دالة رد نداء:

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

يجب أن تكون دالة رد النداء دالة مقارنة تُرجع عددًا صحيحًا أصغر من الصفر أو يساويه أو أكبر منه. لمزيد من المعلومات، راجع توثيق PHP الخاص بالدالة [uksort](https://www.php.net/manual/en/function.uksort.php#refsect1-function.uksort-parameters)، وهي دالة PHP التي يستخدمها التابع `sortKeysUsing` داخليًا.

<a name="method-splice"></a>
#### `splice()` {.collection-method}

يزيل التابع `splice` جزءًا من العناصر ابتداءً من الفهرس المحدّد ويُرجعه:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunk = $collection->splice(2);

$chunk->all();

// [3, 4, 5]

$collection->all();

// [1, 2]
```

ويمكنك تمرير وسيط ثانٍ لتحديد حجم المجموعة الناتجة:

```php
$collection = collect([1, 2, 3, 4, 5]);

$chunk = $collection->splice(2, 1);

$chunk->all();

// [3]

$collection->all();

// [1, 2, 4, 5]
```

وبالإضافة إلى ذلك، يمكنك تمرير وسيط ثالث يحتوي على العناصر الجديدة التي ستحلّ محل العناصر المزالة من المجموعة:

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

يقسّم التابع `split` المجموعة إلى العدد المعطى من المجموعات:

```php
$collection = collect([1, 2, 3, 4, 5]);

$groups = $collection->split(3);

$groups->all();

// [[1, 2], [3, 4], [5]]
```

<a name="method-splitin"></a>
#### `splitIn()` {.collection-method}

يقسّم التابع `splitIn` المجموعة إلى العدد المعطى من المجموعات، فيملأ المجموعات غير الأخيرة بالكامل قبل أن يخصّص الباقي للمجموعة الأخيرة:

```php
$collection = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

$groups = $collection->splitIn(3);

$groups->all();

// [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10]]
```

<a name="method-sum"></a>
#### `sum()` {.collection-method}

يُرجع التابع `sum` مجموع جميع عناصر المجموعة:

```php
collect([1, 2, 3, 4, 5])->sum();

// 15
```

وإذا كانت المجموعة تحتوي على مصفوفات أو كائنات متداخلة، فعليك تمرير مفتاح يُستخدم لتحديد القيم التي ستُجمع:

```php
$collection = collect([
    ['name' => 'JavaScript: The Good Parts', 'pages' => 176],
    ['name' => 'JavaScript: The Definitive Guide', 'pages' => 1096],
]);

$collection->sum('pages');

// 1272
```

وبالإضافة إلى ذلك، يمكنك تمرير دالة مغلقة خاصة بك لتحديد قيم المجموعة التي ستُجمع:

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

يُرجع التابع `take` مجموعة جديدة تحتوي على العدد المحدّد من العناصر:

```php
$collection = collect([0, 1, 2, 3, 4, 5]);

$chunk = $collection->take(3);

$chunk->all();

// [0, 1, 2]
```

ويمكنك أيضًا تمرير عدد صحيح سالب لأخذ العدد المحدّد من العناصر من نهاية المجموعة:

```php
$collection = collect([0, 1, 2, 3, 4, 5]);

$chunk = $collection->take(-2);

$chunk->all();

// [4, 5]
```

<a name="method-takeuntil"></a>
#### `takeUntil()` {.collection-method}

يُرجع التابع `takeUntil` عناصر المجموعة إلى أن تُرجع دالة رد النداء المعطاة القيمة `true`:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeUntil(function (int $item) {
    return $item >= 3;
});

$subset->all();

// [1, 2]
```

ويمكنك أيضًا تمرير قيمة بسيطة إلى التابع `takeUntil` للحصول على العناصر إلى أن يُعثر على القيمة المعطاة:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeUntil(3);

$subset->all();

// [1, 2]
```

> [!WARNING]
> إذا لم يُعثر على القيمة المعطاة أو لم تُرجع دالة رد النداء القيمة `true` أبدًا، فسيُرجع التابع `takeUntil` جميع عناصر المجموعة.

<a name="method-takewhile"></a>
#### `takeWhile()` {.collection-method}

يُرجع التابع `takeWhile` عناصر المجموعة إلى أن تُرجع دالة رد النداء المعطاة القيمة `false`:

```php
$collection = collect([1, 2, 3, 4]);

$subset = $collection->takeWhile(function (int $item) {
    return $item < 3;
});

$subset->all();

// [1, 2]
```

> [!WARNING]
> إذا لم تُرجع دالة رد النداء القيمة `false` أبدًا، فسيُرجع التابع `takeWhile` جميع عناصر المجموعة.

<a name="method-tap"></a>
#### `tap()` {.collection-method}

يمرّر التابع `tap` المجموعة إلى دالة رد النداء المعطاة، مما يتيح لك «التدخّل» في المجموعة عند نقطة معيّنة وتنفيذ عمل ما على العناصر دون التأثير في المجموعة نفسها. ثم يُرجع التابع `tap` المجموعة:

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

ينشئ التابع الساكن `times` مجموعة جديدة باستدعاء الدالة المغلقة المعطاة عددًا محدّدًا من المرات:

```php
$collection = Collection::times(10, function (int $number) {
    return $number * 9;
});

$collection->all();

// [9, 18, 27, 36, 45, 54, 63, 72, 81, 90]
```

<a name="method-toarray"></a>
#### `toArray()` {.collection-method}

يحوّل التابع `toArray` المجموعة إلى مصفوفة `array` عادية في PHP. وإذا كانت قيم المجموعة نماذج [Eloquent](/docs/{{version}}/eloquent)، فستُحوَّل النماذج أيضًا إلى مصفوفات:

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toArray();

// ['name' => 'Desk', 'price' => 200]
```

> [!WARNING]
> يحوّل `toArray` أيضًا جميع الكائنات المتداخلة في المجموعة التي هي نسخ من `Arrayable` إلى مصفوفة. وإذا أردت الحصول على المصفوفة الخام الأساسية للمجموعة، فاستخدم التابع [all](#method-all) بدلًا من ذلك.

<a name="method-tojson"></a>
#### `toJson()` {.collection-method}

يحوّل التابع `toJson` المجموعة إلى سلسلة JSON نصية مسلسَلة (serialized):

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toJson();

// '{"name":"Desk","price":200}'
```

<a name="method-to-pretty-json"></a>
#### `toPrettyJson()` {.collection-method}

يحوّل التابع `toPrettyJson` المجموعة إلى سلسلة JSON نصية منسّقة باستخدام الخيار `JSON_PRETTY_PRINT`:

```php
$collection = collect(['name' => 'Desk', 'price' => 200]);

$collection->toPrettyJson();
```

<a name="method-transform"></a>
#### `transform()` {.collection-method}

يمرّ التابع `transform` على المجموعة ويستدعي دالة رد النداء المعطاة مع كل عنصر فيها. وتُستبدل عناصر المجموعة بالقيم التي تُرجعها دالة رد النداء:

```php
$collection = collect([1, 2, 3, 4, 5]);

$collection->transform(function (int $item, int $key) {
    return $item * 2;
});

$collection->all();

// [2, 4, 6, 8, 10]
```

> [!WARNING]
> على خلاف معظم توابع المجموعات الأخرى، يعدّل `transform` المجموعة نفسها. وإذا أردت إنشاء مجموعة جديدة بدلًا من ذلك، فاستخدم التابع [map](#method-map).

<a name="method-undot"></a>
#### `undot()` {.collection-method}

يوسّع التابع `undot` مجموعة أحادية البعد تستخدم صيغة «النقاط» إلى مجموعة متعددة الأبعاد:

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

يضيف التابع `union` المصفوفة المعطاة إلى المجموعة. وإذا كانت المصفوفة المعطاة تحتوي على مفاتيح موجودة أصلًا في المجموعة الأصلية، فستُفضَّل قيم المجموعة الأصلية:

```php
$collection = collect([1 => ['a'], 2 => ['b']]);

$union = $collection->union([3 => ['c'], 1 => ['d']]);

$union->all();

// [1 => ['a'], 2 => ['b'], 3 => ['c']]
```

<a name="method-unique"></a>
#### `unique()` {.collection-method}

يُرجع التابع `unique` جميع العناصر الفريدة في المجموعة. وتحتفظ المجموعة المُرجَعة بمفاتيح المصفوفة الأصلية، لذلك سنستخدم في المثال التالي التابع [values](#method-values) لإعادة ضبط المفاتيح إلى فهارس مرقّمة تسلسليًا:

```php
$collection = collect([1, 1, 2, 2, 3, 4, 2]);

$unique = $collection->unique();

$unique->values()->all();

// [1, 2, 3, 4]
```

وعند التعامل مع مصفوفات أو كائنات متداخلة، يمكنك تحديد المفتاح المستخدم لتحديد التفرّد:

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

وأخيرًا، يمكنك أيضًا تمرير دالة مغلقة خاصة بك إلى التابع `unique` لتحديد القيمة التي تحدّد تفرّد العنصر:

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

يستخدم التابع `unique` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. استخدم التابع [uniqueStrict](#method-uniquestrict) للتصفية بالمقارنة «الصارمة».

> [!NOTE]
> يتغيّر سلوك هذا التابع عند استخدام [مجموعات Eloquent](/docs/{{version}}/eloquent-collections#method-unique).

<a name="method-uniquestrict"></a>
#### `uniqueStrict()` {.collection-method}

لهذا التابع التوقيع نفسه الخاص بالتابع [unique](#method-unique)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-unless"></a>
#### `unless()` {.collection-method}

ينفّذ التابع `unless` دالة رد النداء المعطاة ما لم تكن نتيجة تقييم الوسيط الأول المعطى للتابع هي `true`. وستُمرَّر إلى الدالة المغلقة نسخة المجموعة والوسيط الأول المعطى للتابع `unless`:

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

ويمكن تمرير دالة رد نداء ثانية إلى التابع `unless`. وستُنفَّذ دالة رد النداء الثانية عندما تكون نتيجة تقييم الوسيط الأول المعطى للتابع `unless` هي `true`:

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

ولمعرفة عكس `unless`، راجع التابع [when](#method-when).

<a name="method-unlessempty"></a>
#### `unlessEmpty()` {.collection-method}

اسم مستعار للتابع [whenNotEmpty](#method-whennotempty).

<a name="method-unlessnotempty"></a>
#### `unlessNotEmpty()` {.collection-method}

اسم مستعار للتابع [whenEmpty](#method-whenempty).

<a name="method-unwrap"></a>
#### `unwrap()` {.collection-method}

يُرجع التابع الساكن `unwrap` العناصر الأساسية للمجموعة من القيمة المعطاة عندما يكون ذلك ممكنًا:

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

يجلب التابع `value` قيمة معيّنة من أول عنصر في المجموعة:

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

يُرجع التابع `values` مجموعة جديدة أُعيد ضبط مفاتيحها إلى أعداد صحيحة متتالية:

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

ينفّذ التابع `when` دالة رد النداء المعطاة عندما تكون نتيجة تقييم الوسيط الأول المعطى للتابع هي `true`. وستُمرَّر إلى الدالة المغلقة نسخة المجموعة والوسيط الأول المعطى للتابع `when`:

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

ويمكن تمرير دالة رد نداء ثانية إلى التابع `when`. وستُنفَّذ دالة رد النداء الثانية عندما تكون نتيجة تقييم الوسيط الأول المعطى للتابع `when` هي `false`:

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

ولمعرفة عكس `when`، راجع التابع [unless](#method-unless).

<a name="method-whenempty"></a>
#### `whenEmpty()` {.collection-method}

ينفّذ التابع `whenEmpty` دالة رد النداء المعطاة عندما تكون المجموعة فارغة:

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

ويمكن تمرير دالة مغلقة ثانية إلى التابع `whenEmpty` تُنفَّذ عندما لا تكون المجموعة فارغة:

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

ولمعرفة عكس `whenEmpty`، راجع التابع [whenNotEmpty](#method-whennotempty).

<a name="method-whennotempty"></a>
#### `whenNotEmpty()` {.collection-method}

ينفّذ التابع `whenNotEmpty` دالة رد النداء المعطاة عندما لا تكون المجموعة فارغة:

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

ويمكن تمرير دالة مغلقة ثانية إلى التابع `whenNotEmpty` تُنفَّذ عندما تكون المجموعة فارغة:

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

ولمعرفة عكس `whenNotEmpty`، راجع التابع [whenEmpty](#method-whenempty).

<a name="method-where"></a>
#### `where()` {.collection-method}

يصفّي التابع `where` المجموعة بحسب زوج مفتاح / قيمة معيّن:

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

يستخدم التابع `where` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. استخدم التابع [whereStrict](#method-wherestrict) للتصفية بالمقارنة «الصارمة»، أو التابعين [whereNull](#method-wherenull) و[whereNotNull](#method-wherenotnull) للتصفية بحسب القيم `null`.

ويمكنك اختياريًا تمرير معامل مقارنة معاملًا ثانيًا. ومعاملات المقارنة المدعومة هي: '===' و'!==' و'!=' و'==' و'=' و'<>' و'>' و'<' و'>=' و'<=':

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

لهذا التابع التوقيع نفسه الخاص بالتابع [where](#method-where)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-wherebetween"></a>
#### `whereBetween()` {.collection-method}

يصفّي التابع `whereBetween` المجموعة بتحديد ما إذا كانت قيمة عنصر معيّن تقع ضمن نطاق معطى:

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

يزيل التابع `whereIn` من المجموعة العناصر التي لا تحمل قيمة عنصر محدّدة موجودة ضمن المصفوفة المعطاة:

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

يستخدم التابع `whereIn` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. استخدم التابع [whereInStrict](#method-whereinstrict) للتصفية بالمقارنة «الصارمة».

<a name="method-whereinstrict"></a>
#### `whereInStrict()` {.collection-method}

لهذا التابع التوقيع نفسه الخاص بالتابع [whereIn](#method-wherein)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-whereinstanceof"></a>
#### `whereInstanceOf()` {.collection-method}

يصفّي التابع `whereInstanceOf` المجموعة بحسب نوع صنف معيّن:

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

يصفّي التابع `whereNotBetween` المجموعة بتحديد ما إذا كانت قيمة عنصر معيّن تقع خارج نطاق معطى:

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

يزيل التابع `whereNotIn` من المجموعة العناصر التي تحمل قيمة عنصر محدّدة موجودة ضمن المصفوفة المعطاة:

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

يستخدم التابع `whereNotIn` المقارنة «المرنة» عند فحص قيم العناصر، أي أن سلسلة نصية تحتوي على قيمة عددية صحيحة تُعدّ مساوية للعدد الصحيح ذي القيمة نفسها. استخدم التابع [whereNotInStrict](#method-wherenotinstrict) للتصفية بالمقارنة «الصارمة».

<a name="method-wherenotinstrict"></a>
#### `whereNotInStrict()` {.collection-method}

لهذا التابع التوقيع نفسه الخاص بالتابع [whereNotIn](#method-wherenotin)، غير أن جميع القيم تُقارَن فيه بالمقارنة «الصارمة».

<a name="method-wherenotnull"></a>
#### `whereNotNull()` {.collection-method}

يُرجع التابع `whereNotNull` عناصر المجموعة التي لا يكون المفتاح المعطى فيها `null`:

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

يُرجع التابع `whereNull` عناصر المجموعة التي يكون المفتاح المعطى فيها `null`:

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

يغلّف التابع الساكن `wrap` القيمة المعطاة في مجموعة عندما يكون ذلك ممكنًا:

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

يدمج التابع `zip` قيم المصفوفة المعطاة مع قيم المجموعة الأصلية عند الفهرس المقابل لكل منها:

```php
$collection = collect(['Chair', 'Desk']);

$zipped = $collection->zip([100, 200]);

$zipped->all();

// [['Chair', 100], ['Desk', 200]]
```

<a name="higher-order-messages"></a>
## الرسائل عالية الرتبة

توفّر المجموعات أيضًا دعمًا لـ«الرسائل عالية الرتبة» (higher order messages)، وهي اختصارات لتنفيذ إجراءات شائعة على المجموعات. والتوابع التي توفّر رسائل عالية الرتبة هي: [average](#method-average) و[avg](#method-avg) و[contains](#method-contains) و[each](#method-each) و[every](#method-every) و[filter](#method-filter) و[first](#method-first) و[flatMap](#method-flatmap) و[groupBy](#method-groupby) و[keyBy](#method-keyby) و[map](#method-map) و[max](#method-max) و[min](#method-min) و[partition](#method-partition) و[reject](#method-reject) و[skipUntil](#method-skipuntil) و[skipWhile](#method-skipwhile) و[some](#method-some) و[sortBy](#method-sortby) و[sortByDesc](#method-sortbydesc) و[sum](#method-sum) و[takeUntil](#method-takeuntil) و[takeWhile](#method-takewhile) و[unique](#method-unique).

يمكن الوصول إلى كل رسالة عالية الرتبة بوصفها خاصية ديناميكية في نسخة المجموعة. فعلى سبيل المثال، لنستخدم الرسالة عالية الرتبة `each` لاستدعاء تابع على كل كائن داخل مجموعة:

```php
use App\Models\User;

$users = User::where('votes', '>', 500)->get();

$users->each->markAsVip();
```

وبالمثل، يمكننا استخدام الرسالة عالية الرتبة `sum` لجمع العدد الإجمالي لـ«الأصوات» (votes) في مجموعة من المستخدمين:

```php
$users = User::where('group', 'Development')->get();

return $users->sum->votes;
```

<a name="lazy-collections"></a>
## المجموعات الكسولة

<a name="lazy-collection-introduction"></a>
### مقدمة

> [!NOTE]
> قبل التعمّق في المجموعات الكسولة (lazy collections) في Laravel، خصّص بعض الوقت للتعرّف على [مولّدات PHP (generators)](https://www.php.net/manual/en/language.generators.overview.php).

استكمالًا لما يقدّمه الصنف `Collection` القوي أصلًا، يستفيد الصنف `LazyCollection` من [المولّدات](https://www.php.net/manual/en/language.generators.overview.php) في PHP ليتيح لك العمل مع مجموعات بيانات ضخمة جدًا مع إبقاء استهلاك الذاكرة منخفضًا.

فعلى سبيل المثال، تخيّل أن تطبيقك يحتاج إلى معالجة ملف سجل حجمه عدة غيغابايت مع الاستفادة من توابع المجموعات في Laravel لتحليل السجلات. فبدلًا من قراءة الملف بأكمله في الذاكرة دفعة واحدة، يمكن استخدام المجموعات الكسولة للإبقاء على جزء صغير فقط من الملف في الذاكرة في أي لحظة:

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

أو تخيّل أنك تحتاج إلى المرور على 10,000 نموذج Eloquent. فعند استخدام مجموعات Laravel التقليدية، يجب تحميل جميع نماذج Eloquent البالغ عددها 10,000 في الذاكرة في الوقت نفسه:

```php
use App\Models\User;

$users = User::all()->filter(function (User $user) {
    return $user->id > 500;
});
```

لكن التابع `cursor` في منشئ الاستعلامات (query builder) يُرجع نسخة من `LazyCollection`. وهذا يتيح لك أن تنفّذ استعلامًا واحدًا فقط على قاعدة البيانات، مع الإبقاء على نموذج Eloquent واحد فقط محمّلًا في الذاكرة في كل مرة. وفي هذا المثال، لا تُنفَّذ دالة رد النداء `filter` إلا عندما نمرّ فعليًا على كل مستخدم على حدة، مما يخفّض استهلاك الذاكرة بدرجة كبيرة:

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
### إنشاء المجموعات الكسولة

لإنشاء نسخة من مجموعة كسولة، عليك تمرير دالة مولّد (generator) في PHP إلى التابع `make` الخاص بالمجموعة:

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
### العقد Enumerable

تتوفر تقريبًا جميع التوابع المتاحة في الصنف `Collection` في الصنف `LazyCollection` أيضًا. وكلا الصنفين ينفّذ (implement) العقد `Illuminate\Support\Enumerable`، الذي يعرّف التوابع التالية:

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
> التوابع التي تعدّل المجموعة (مثل `shift` و`pop` و`prepend` وغيرها) **غير** متاحة في الصنف `LazyCollection`.

<a name="lazy-collection-methods"></a>
### توابع المجموعات الكسولة

بالإضافة إلى التوابع المعرَّفة في العقد `Enumerable`، يحتوي الصنف `LazyCollection` على التوابع التالية:

<a name="method-takeUntilTimeout"></a>
#### `takeUntilTimeout()` {.collection-method}

يُرجع التابع `takeUntilTimeout` مجموعة كسولة جديدة تعدّد القيم حتى الوقت المحدّد. وبعد ذلك الوقت، تتوقف المجموعة عن التعداد:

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

ولتوضيح استخدام هذا التابع، تخيّل تطبيقًا يرسل الفواتير من قاعدة البيانات باستخدام مؤشر (cursor). يمكنك تعريف [مهمة مجدولة](/docs/{{version}}/scheduling) تعمل كل 15 دقيقة ولا تعالج الفواتير إلا لمدة أقصاها 14 دقيقة:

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

بينما يستدعي التابع `each` دالة رد النداء المعطاة لكل عنصر في المجموعة فورًا، فإن التابع `tapEach` لا يستدعي دالة رد النداء المعطاة إلا عند سحب العناصر من القائمة واحدًا تلو الآخر:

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

يقيّد التابع `throttle` المجموعة الكسولة بحيث تُرجَع كل قيمة بعد انقضاء عدد الثواني المحدّد. وهذا التابع مفيد بوجه خاص في الحالات التي تتعامل فيها مع واجهات API خارجية تحدّد معدل الطلبات الواردة (rate limit):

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

يُرجع التابع `remember` مجموعة كسولة جديدة تتذكّر أي قيم سبق تعدادها ولا تجلبها مرة أخرى عند عمليات التعداد اللاحقة للمجموعة:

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

يتيح لك التابع `withHeartbeat` تنفيذ دالة رد نداء على فترات زمنية منتظمة أثناء تعداد مجموعة كسولة. وهذا مفيد بوجه خاص للعمليات طويلة التشغيل التي تتطلب مهام صيانة دورية، مثل تمديد الأقفال أو إرسال تحديثات التقدم:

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
