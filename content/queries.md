# قاعدة البيانات: الـ query builder

- [مقدمة](#introduction)
- [تنفيذ queries قاعدة البيانات](#running-database-queries)
    - [تقسيم النتائج إلى chunks](#chunking-results)
    - [جلب النتائج كـ stream بأسلوب lazy](#streaming-results-lazily)
    - [الدوال التجميعية](#aggregates)
- [جمل Select](#select-statements)
- [التعبيرات الخام](#raw-expressions)
- [الوصلات](#joins)
- [الاتحادات](#unions)
- [جمل Where الأساسية](#basic-where-clauses)
    - [جمل Where](#where-clauses)
    - [جمل Or Where](#or-where-clauses)
    - [جمل Where Not](#where-not-clauses)
    - [جمل Where Any / All / None](#where-any-all-none-clauses)
    - [جمل Where الخاصة بـ JSON](#json-where-clauses)
    - [جمل Where إضافية](#additional-where-clauses)
    - [التجميع المنطقي](#logical-grouping)
- [جمل Where المتقدمة](#advanced-where-clauses)
    - [جمل Where Exists](#where-exists-clauses)
    - [جمل Where للـ subqueries](#subquery-where-clauses)
    - [جمل Where للنص الكامل](#full-text-where-clauses)
    - [جمل التشابه المتجهي](#vector-similarity-clauses)
- [الترتيب والتجميع والحد والإزاحة](#ordering-grouping-limit-and-offset)
    - [الترتيب](#ordering)
    - [التجميع](#grouping)
    - [الحد والإزاحة](#limit-and-offset)
- [الجمل الشرطية](#conditional-clauses)
- [جمل Insert](#insert-statements)
    - [الإدراج أو التحديث](#upserts)
- [جمل Update](#update-statements)
    - [تحديث أعمدة JSON](#updating-json-columns)
    - [الزيادة والإنقاص](#increment-and-decrement)
- [جمل Delete](#delete-statements)
- [القفل التشاؤمي](#pessimistic-locking)
- [الـ query components القابلة لإعادة الاستخدام](#reusable-query-components)
- [تصحيح الأخطاء](#debugging)

<a name="introduction"></a>
## مقدمة

يوفّر الـ query builder في Laravel واجهة (interface) سلسة (fluent) ومريحة لإنشاء queries قاعدة البيانات وتنفيذها. يمكن استخدامه لتنفيذ معظم عمليات قاعدة البيانات في تطبيقك، ويعمل بكفاءة مع جميع أنظمة قواعد البيانات التي يدعمها Laravel.

يستخدم الـ query builder في Laravel ربط معاملات PDO (PDO parameter binding) لحماية تطبيقك من هجمات حقن SQL. ولا حاجة إلى تنظيف أو تعقيم السلاسل النصية (string) التي تُمرَّر إلى الـ query builder كـ bindings للـ query.

> [!WARNING]
> لا تدعم PDO ربط أسماء الأعمدة. لذلك لا ينبغي أبدًا أن تسمح لمدخلات المستخدم بتحديد أسماء الأعمدة التي تشير إليها الـ queries، بما في ذلك أعمدة «order by».

> [!WARNING]
> لا تُربط كمعامل للـ query إلا قيمة جملة where. وعند تمرير مدخلات المستخدم إلى دالة تقبل معامل مقارنة (operator) وقيمة معًا، مثل `whereNot` أو `whereRelation` أو `wherePivot`، ينبغي لك دائمًا تحديد معامل المقارنة صراحةً. فمثلًا، استخدم `whereNot('email', '=', $email)` بدلًا من `whereNot('email', $email)`. وعند حذف معامل المقارنة، قد تفسّر هذه الدوال قيمة مثل `<>` على أنها معامل المقارنة.

<a name="running-database-queries"></a>
## تنفيذ queries قاعدة البيانات

<a name="retrieving-all-rows-from-a-table"></a>
#### جلب جميع الصفوف من جدول

يمكنك استخدام الدالة `table` التي يوفّرها الـ facade `DB` لبدء query. تُرجع الدالة `table` نسخة (instance) من الـ query builder السلس (fluent) للجدول المعطى، مما يتيح لك تسلسل مزيد من القيود (constraint) على الـ query ثم جلب نتائجه أخيرًا باستخدام الدالة `get`:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show a list of all of the application's users.
     */
    public function index(): View
    {
        $users = DB::table('users')->get();

        return view('user.index', ['users' => $users]);
    }
}
```

تُرجع الدالة `get` نسخة من `Illuminate\Support\Collection` تحتوي على نتائج الـ query، حيث تكون كل نتيجة نسخة من الكائن `stdClass` في PHP. يمكنك الوصول إلى قيمة كل عمود بالوصول إلى العمود كخاصية (property) للكائن (object):

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')->get();

foreach ($users as $user) {
    echo $user->name;
}
```

> [!NOTE]
> توفّر الـ collections في Laravel مجموعة متنوعة من الدوال القوية للغاية لتحويل البيانات واختزالها. لمزيد من المعلومات عن الـ collections في Laravel، راجع [توثيق الـ collections](/docs/{{version}}/collections).

<a name="retrieving-a-single-row-column-from-a-table"></a>
#### جلب صف / عمود واحد من جدول

إذا كنت تحتاج فقط إلى جلب صف واحد من جدول في قاعدة البيانات، فيمكنك استخدام الدالة `first` في الـ facade `DB`. ستُرجع هذه الدالة كائنًا (object) واحدًا من `stdClass`:

```php
$user = DB::table('users')->where('name', 'John')->first();

return $user->email;
```

إذا أردت جلب صف واحد من جدول لكن مع رمي الاستثناء `Illuminate\Database\RecordNotFoundException` إذا لم يوجد صف مطابق، فيمكنك استخدام الدالة `firstOrFail`. وإذا لم يُلتقط `RecordNotFoundException`، تُرسَل استجابة (response) HTTP برمز 404 تلقائيًا إلى العميل (client):

```php
$user = DB::table('users')->where('name', 'John')->firstOrFail();
```

إذا كنت لا تحتاج إلى صف كامل، فيمكنك استخراج قيمة واحدة من سجل باستخدام الدالة `value`. تُرجع هذه الدالة قيمة العمود مباشرة:

```php
$email = DB::table('users')->where('name', 'John')->value('email');
```

تجلب الدالة `soleValue` قيمة العمود فقط إذا طابق صف واحد بالضبط الـ query. وإذا لم يوجد صف مطابق، يُرمى الاستثناء `Illuminate\Database\RecordsNotFoundException`. وإذا طابق أكثر من صف، يُرمى الاستثناء `Illuminate\Database\MultipleRecordsFoundException`:

```php
$email = DB::table('users')->where('name', 'John')->soleValue('email');
```

لجلب صف واحد بقيمة عموده `id`، استخدم الدالة `find`:

```php
$user = DB::table('users')->find(3);
```

<a name="retrieving-a-list-of-column-values"></a>
#### جلب قائمة بقيم عمود

إذا أردت جلب نسخة (instance) من `Illuminate\Support\Collection` تحتوي على قيم عمود واحد، فيمكنك استخدام الدالة `pluck`. في هذا المثال، سنجلب collection من ألقاب المستخدمين:

```php
use Illuminate\Support\Facades\DB;

$titles = DB::table('users')->pluck('title');

foreach ($titles as $title) {
    echo $title;
}
```

يمكنك تحديد العمود الذي سيستخدمه الـ collection الناتج كمفاتيح له بتمرير وسيط (argument) ثانٍ إلى الدالة `pluck`:

```php
$titles = DB::table('users')->pluck('title', 'name');

foreach ($titles as $name => $title) {
    echo $title;
}
```

<a name="chunking-results"></a>
### تقسيم النتائج إلى chunks

إذا كنت تتعامل مع آلاف السجلات في قاعدة البيانات، ففكّر في استخدام الدالة `chunk` التي يوفّرها الـ facade `DB`. تجلب هذه الدالة chunk صغيرًا من النتائج في كل مرة، وتمرّر كل chunk إلى closure لمعالجته. فعلى سبيل المثال، لنجلب الجدول `users` بأكمله على شكل chunks من 100 سجل في كل مرة:

```php
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

DB::table('users')->orderBy('id')->chunk(100, function (Collection $users) {
    foreach ($users as $user) {
        // ...
    }
});
```

يمكنك إيقاف معالجة بقية الـ chunks بإرجاع `false` من الـ closure:

```php
DB::table('users')->orderBy('id')->chunk(100, function (Collection $users) {
    // Process the records...

    return false;
});
```

إذا كنت تحدّث سجلات في قاعدة البيانات أثناء تقسيم النتائج إلى chunks، فقد تتغير نتائج الـ chunks بطرق غير متوقعة. وإذا كنت تنوي تحديث السجلات المجلوبة أثناء التقسيم، فمن الأفضل دائمًا استخدام الدالة `chunkById` بدلًا من ذلك. ستقسّم هذه الدالة النتائج تلقائيًا إلى صفحات بالاعتماد على المفتاح الأساسي (primary key) للسجل:

```php
DB::table('users')->where('active', false)
    ->chunkById(100, function (Collection $users) {
        foreach ($users as $user) {
            DB::table('users')
                ->where('id', $user->id)
                ->update(['active' => true]);
        }
    });
```

بما أن الدالتين `chunkById` و`lazyById` تضيفان شروط «where» خاصة بهما إلى الـ query المنفَّذ، فينبغي عادةً أن [تجمّع شروطك منطقيًا](#logical-grouping) داخل closure:

```php
DB::table('users')->where(function ($query) {
    $query->where('credits', 1)->orWhere('credits', 2);
})->chunkById(100, function (Collection $users) {
    foreach ($users as $user) {
        DB::table('users')
            ->where('id', $user->id)
            ->update(['credits' => 3]);
    }
});
```

> [!WARNING]
> عند تحديث السجلات أو حذفها داخل الـ callback الخاص بالـ chunk، فإن أي تغييرات في المفتاح الأساسي أو المفاتيح الأجنبية (foreign key) قد تؤثر في الـ query الخاص بالـ chunk. وقد يؤدي ذلك إلى عدم تضمين بعض السجلات في نتائج الـ chunks.

<a name="streaming-results-lazily"></a>
### جلب النتائج كـ stream بأسلوب lazy

تعمل الدالة `lazy` بطريقة مشابهة لـ[الدالة chunk](#chunking-results) من حيث إنها تنفّذ الـ query على شكل chunks. لكن بدلًا من تمرير كل chunk إلى callback، تُرجع الدالة `lazy()` نسخة من [LazyCollection](/docs/{{version}}/collections#lazy-collections)، مما يتيح لك التعامل مع النتائج كـ stream واحد:

```php
use Illuminate\Support\Facades\DB;

DB::table('users')->orderBy('id')->lazy()->each(function (object $user) {
    // ...
});
```

ومرة أخرى، إذا كنت تنوي تحديث السجلات المجلوبة أثناء التكرار عليها، فمن الأفضل استخدام الدالة `lazyById` أو `lazyByIdDesc` بدلًا من ذلك. ستقسّم هاتان الدالتان النتائج تلقائيًا إلى صفحات بالاعتماد على المفتاح الأساسي (primary key) للسجل:

```php
DB::table('users')->where('active', false)
    ->lazyById()->each(function (object $user) {
        DB::table('users')
            ->where('id', $user->id)
            ->update(['active' => true]);
    });
```

> [!WARNING]
> عند تحديث السجلات أو حذفها أثناء التكرار عليها، فإن أي تغييرات في المفتاح الأساسي أو المفاتيح الأجنبية (foreign key) قد تؤثر في الـ query الخاص بالـ chunk. وقد يؤدي ذلك إلى عدم تضمين بعض السجلات في النتائج.

<a name="aggregates"></a>
### الدوال التجميعية

يوفّر الـ query builder أيضًا مجموعة متنوعة من الدوال لجلب القيم التجميعية (aggregates) مثل `count` و`max` و`min` و`avg` و`sum`. يمكنك استدعاء أي من هذه الدوال بعد بناء الـ query:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')->count();

$price = DB::table('orders')->max('price');
```

وبالطبع، يمكنك الجمع بين هذه الدوال وجمل أخرى لضبط طريقة حساب القيمة التجميعية بدقة:

```php
$price = DB::table('orders')
    ->where('finalized', 1)
    ->avg('price');
```

<a name="determining-if-records-exist"></a>
#### التحقق من وجود سجلات

بدلًا من استخدام الدالة `count` لمعرفة ما إذا كانت هناك سجلات تطابق قيود (constraint) الـ query، يمكنك استخدام الدالتين `exists` و`doesntExist`:

```php
if (DB::table('orders')->where('finalized', 1)->exists()) {
    // ...
}

if (DB::table('orders')->where('finalized', 1)->doesntExist()) {
    // ...
}
```

<a name="select-statements"></a>
## جمل Select

<a name="specifying-a-select-clause"></a>
#### تحديد جملة Select

قد لا ترغب دائمًا في جلب جميع أعمدة الجدول. باستخدام الدالة `select` يمكنك تحديد جملة «select» مخصصة للـ query:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')
    ->select('name', 'email as user_email')
    ->get();
```

تتيح لك الدالة `distinct` إجبار الـ query على إرجاع نتائج غير مكررة:

```php
$users = DB::table('users')->distinct()->get();
```

إذا كانت لديك نسخة (instance) من الـ query builder وتريد إضافة عمود إلى جملة select الموجودة فيها، فيمكنك استخدام الدالة `addSelect`:

```php
$query = DB::table('users')->select('name');

$users = $query->addSelect('age')->get();
```

<a name="raw-expressions"></a>
## التعبيرات الخام

قد تحتاج أحيانًا إلى إدراج أي سلسلة نصية (string) تريدها في query. لإنشاء تعبير نصي خام (raw expression)، يمكنك استخدام الدالة `raw` التي يوفّرها الـ facade `DB`:

```php
$users = DB::table('users')
    ->select(DB::raw('count(*) as user_count, status'))
    ->where('status', '<>', 1)
    ->groupBy('status')
    ->get();
```

> [!WARNING]
> تُحقن العبارات الخام في الـ query كسلاسل نصية، لذا ينبغي لك توخّي أقصى درجات الحذر لتجنب إنشاء ثغرات حقن SQL.

<a name="raw-methods"></a>
### الدوال الخام

بدلًا من استخدام الدالة `DB::raw`، يمكنك أيضًا استخدام الدوال التالية لإدراج تعبير (expression) خام في أجزاء مختلفة من الـ query. **تذكّر أن Laravel لا يستطيع ضمان حماية أي query يستخدم تعبيرات خام من ثغرات حقن SQL.**

<a name="selectraw"></a>
#### `selectRaw`

يمكن استخدام الدالة `selectRaw` بدلًا من `addSelect(DB::raw(/* ... */))`. تقبل هذه الدالة مصفوفة (array) اختيارية من الـ bindings وسيطًا (argument) ثانيًا:

```php
$orders = DB::table('orders')
    ->selectRaw('price * ? as price_with_tax', [1.0825])
    ->get();
```

<a name="whereraw-orwhereraw"></a>
#### `whereRaw / orWhereRaw`

يمكن استخدام الدالتين `whereRaw` و`orWhereRaw` لحقن جملة «where» خام في الـ query. تقبل هاتان الدالتان مصفوفة (array) اختيارية من الـ bindings وسيطًا (argument) ثانيًا:

```php
$orders = DB::table('orders')
    ->whereRaw('price > IF(state = "TX", ?, 100)', [200])
    ->get();
```

<a name="havingraw-orhavingraw"></a>
#### `havingRaw / orHavingRaw`

يمكن استخدام الدالتين `havingRaw` و`orHavingRaw` لتمرير سلسلة نصية (string) خام كقيمة لجملة «having». تقبل هاتان الدالتان مصفوفة (array) اختيارية من الـ bindings وسيطًا (argument) ثانيًا:

```php
$orders = DB::table('orders')
    ->select('department', DB::raw('SUM(price) as total_sales'))
    ->groupBy('department')
    ->havingRaw('SUM(price) > ?', [2500])
    ->get();
```

<a name="orderbyraw"></a>
#### `orderByRaw`

يمكن استخدام الدالة `orderByRaw` لتمرير سلسلة نصية (string) خام كقيمة لجملة «order by»:

```php
$orders = DB::table('orders')
    ->orderByRaw('updated_at - created_at DESC')
    ->get();
```

<a name="groupbyraw"></a>
#### `groupByRaw`

يمكن استخدام الدالة `groupByRaw` لتمرير سلسلة نصية (string) خام كقيمة لجملة `group by`:

```php
$orders = DB::table('orders')
    ->select('city', 'state')
    ->groupByRaw('city, state')
    ->get();
```

<a name="joins"></a>
## الوصلات

<a name="inner-join-clause"></a>
#### جملة الوصل الداخلي

يمكن استخدام الـ query builder أيضًا لإضافة جمل الوصل (join) إلى الـ queries. لإجراء «وصل داخلي» (inner join) أساسي، يمكنك استخدام الدالة `join` على نسخة (instance) من الـ query builder. الوسيط (argument) الأول الذي يُمرَّر إلى الدالة `join` هو اسم الجدول الذي تحتاج إلى الوصل معه، بينما تحدد الوسائط المتبقية قيود (constraint) الأعمدة للوصل. ويمكنك حتى وصل عدة جداول في query واحد:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')
    ->join('contacts', 'users.id', '=', 'contacts.user_id')
    ->join('orders', 'users.id', '=', 'orders.user_id')
    ->select('users.*', 'contacts.phone', 'orders.price')
    ->get();
```

<a name="left-join-right-join-clause"></a>
#### جملة الوصل الأيسر / الوصل الأيمن

إذا أردت إجراء «وصل أيسر» (left join) أو «وصل أيمن» (right join) بدلًا من «الوصل الداخلي»، فاستخدم الدالة `leftJoin` أو `rightJoin`. لهاتين الدالتين التوقيع نفسه الخاص بالدالة `join`:

```php
$users = DB::table('users')
    ->leftJoin('posts', 'users.id', '=', 'posts.user_id')
    ->get();

$users = DB::table('users')
    ->rightJoin('posts', 'users.id', '=', 'posts.user_id')
    ->get();
```

<a name="cross-join-clause"></a>
#### جملة الوصل المتقاطع

يمكنك استخدام الدالة `crossJoin` لإجراء «وصل متقاطع» (cross join). يولّد الوصل المتقاطع جداءً ديكارتيًا بين الجدول الأول والجدول الموصول به:

```php
$sizes = DB::table('sizes')
    ->crossJoin('colors')
    ->get();
```

<a name="advanced-join-clauses"></a>
#### جمل الوصل المتقدمة

يمكنك أيضًا تحديد جمل وصل (join) أكثر تقدمًا. للبدء، مرّر closure وسيطًا (argument) ثانيًا إلى الدالة `join`. سيستقبل الـ closure نسخة (instance) من `Illuminate\Database\Query\JoinClause` تتيح لك تحديد قيود (constraint) على جملة «join»:

```php
DB::table('users')
    ->join('contacts', function (JoinClause $join) {
        $join->on('users.id', '=', 'contacts.user_id')->orOn(/* ... */);
    })
    ->get();
```

إذا أردت استخدام جملة «where» في وصلاتك، فيمكنك استخدام الدالتين `where` و`orWhere` اللتين توفّرهما نسخة `JoinClause`. وبدلًا من مقارنة عمودين، تقارن هاتان الدالتان العمود بقيمة:

```php
DB::table('users')
    ->join('contacts', function (JoinClause $join) {
        $join->on('users.id', '=', 'contacts.user_id')
            ->where('contacts.user_id', '>', 5);
    })
    ->get();
```

<a name="subquery-joins"></a>
#### وصلات الـ subqueries

يمكنك استخدام الدوال `joinSub` و`leftJoinSub` و`rightJoinSub` لوصل query بـ subquery. يستقبل كل من هذه الدوال ثلاثة وسائط (argument): الـ subquery، والاسم المستعار (alias) لجدوله، وclosure يعرّف الأعمدة ذات الصلة. في هذا المثال، سنجلب collection من المستخدمين حيث يحتوي سجل كل مستخدم أيضًا على الطابع الزمني `created_at` لأحدث مقالة منشورة في مدونة المستخدم:

```php
$latestPosts = DB::table('posts')
    ->select('user_id', DB::raw('MAX(created_at) as last_post_created_at'))
    ->where('is_published', true)
    ->groupBy('user_id');

$users = DB::table('users')
    ->joinSub($latestPosts, 'latest_posts', function (JoinClause $join) {
        $join->on('users.id', '=', 'latest_posts.user_id');
    })->get();
```

<a name="lateral-joins"></a>
#### الوصلات الجانبية

> [!WARNING]
> الوصلات الجانبية (lateral joins) مدعومة حاليًا في PostgreSQL وMySQL >= 8.0.14 وSQL Server.

يمكنك استخدام الدالتين `joinLateral` و`leftJoinLateral` لإجراء «وصل جانبي» مع subquery. يستقبل كل من هاتين الدالتين وسيطين (argument): الـ subquery والاسم المستعار (alias) لجدوله. ينبغي تحديد شرط (أو شروط) الوصل داخل جملة `where` في الـ subquery المعطى. تُقيَّم الوصلات الجانبية لكل صف ويمكنها الإشارة إلى أعمدة خارج الـ subquery.

في هذا المثال، سنجلب collection من المستخدمين مع أحدث ثلاث مقالات في مدونة كل مستخدم. يمكن أن ينتج كل مستخدم حتى ثلاثة صفوف في مجموعة النتائج: صف لكل واحدة من أحدث مقالاته. ويُحدَّد شرط الوصل بجملة `whereColumn` داخل الـ subquery، تشير إلى صف المستخدم الحالي:

```php
$latestPosts = DB::table('posts')
    ->select('id as post_id', 'title as post_title', 'created_at as post_created_at')
    ->whereColumn('user_id', 'users.id')
    ->orderBy('created_at', 'desc')
    ->limit(3);

$users = DB::table('users')
    ->joinLateral($latestPosts, 'latest_posts')
    ->get();
```

<a name="unions"></a>
## الاتحادات

يوفّر الـ query builder أيضًا دالة مريحة لإجراء «اتحاد» (union) بين اثنين من الـ queries أو أكثر. فعلى سبيل المثال، يمكنك إنشاء query أولي ثم استخدام الدالة `union` لضمّه إلى queries أخرى:

```php
use Illuminate\Support\Facades\DB;

$usersWithoutFirstName = DB::table('users')
    ->whereNull('first_name');

$users = DB::table('users')
    ->whereNull('last_name')
    ->union($usersWithoutFirstName)
    ->get();
```

إضافة إلى الدالة `union`، يوفّر الـ query builder الدالة `unionAll`. لا تُزال النتائج المكررة من الـ queries التي تُدمج باستخدام الدالة `unionAll`. وللدالة `unionAll` توقيع الدالة `union` نفسه.

<a name="basic-where-clauses"></a>
## جمل Where الأساسية

<a name="where-clauses"></a>
### جمل Where

يمكنك استخدام الدالة `where` في الـ query builder لإضافة جمل «where» إلى الـ query. يتطلب أبسط استدعاء للدالة `where` ثلاثة وسائط (argument). الوسيط الأول هو اسم العمود. والوسيط الثاني معامل مقارنة (operator) يمكن أن يكون أيًّا من المعاملات التي تدعمها قاعدة البيانات. والوسيط الثالث هو القيمة التي تُقارَن بقيمة العمود.

فعلى سبيل المثال، يجلب الـ query التالي المستخدمين الذين قيمة العمود `votes` لديهم تساوي `100` وقيمة العمود `age` أكبر من `35`:

```php
$users = DB::table('users')
    ->where('votes', '=', 100)
    ->where('age', '>', 35)
    ->get();
```

للتيسير، إذا أردت التحقق من أن قيمة عمود ما تساوي (`=`) قيمة معطاة، فيمكنك تمرير القيمة وسيطًا ثانيًا إلى الدالة `where`. وسيفترض Laravel أنك تريد استخدام معامل المقارنة `=`:

```php
$users = DB::table('users')->where('votes', 100)->get();
```

يمكنك أيضًا تمرير مصفوفة ترابطية (associative array) إلى الدالة `where` لعمل query بسرعة على عدة أعمدة:

```php
$users = DB::table('users')->where([
    'first_name' => 'Jane',
    'last_name' => 'Doe',
])->get();
```

وكما ذُكر سابقًا، يمكنك استخدام أي معامل مقارنة يدعمه نظام قاعدة بياناتك:

```php
$users = DB::table('users')
    ->where('votes', '>=', 100)
    ->get();

$users = DB::table('users')
    ->where('votes', '<>', 100)
    ->get();

$users = DB::table('users')
    ->where('name', 'like', 'T%')
    ->get();
```

يمكنك أيضًا تمرير مصفوفة من الشروط إلى الدالة `where`. ينبغي أن يكون كل عنصر في المصفوفة مصفوفة تحتوي على الوسائط الثلاثة التي تُمرَّر عادةً إلى الدالة `where`:

```php
$users = DB::table('users')->where([
    ['status', '=', '1'],
    ['subscribed', '<>', '1'],
])->get();
```

> [!WARNING]
> لا تدعم PDO ربط أسماء الأعمدة. لذلك لا ينبغي أبدًا أن تسمح لمدخلات المستخدم بتحديد أسماء الأعمدة التي تشير إليها الـ queries، بما في ذلك أعمدة «order by».

> [!WARNING]
> تحوّل MySQL وMariaDB السلاسل النصية (string) إلى أعداد صحيحة (integer) تلقائيًا عند مقارنة السلاسل بالأعداد. وفي هذه العملية، تتحول السلاسل غير الرقمية إلى `0`، مما قد يؤدي إلى نتائج غير متوقعة. فمثلًا، إذا كان في جدولك عمود `secret` بقيمة `aaa` ونفّذت `User::where('secret', 0)`، فسيُرجَع ذلك الصف. ولتجنب ذلك، تأكد من تحويل جميع القيم إلى أنواعها (type) المناسبة قبل استخدامها في الـ queries.

<a name="or-where-clauses"></a>
### جمل Or Where

عند تسلسل استدعاءات الدالة `where` في الـ query builder، تُربط جمل «where» معًا باستخدام معامل العملية `and`. لكن يمكنك استخدام الدالة `orWhere` لربط جملة بالـ query باستخدام معامل العملية `or`. تقبل الدالة `orWhere` الوسائط (argument) نفسها التي تقبلها الدالة `where`:

```php
$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhere('name', 'John')
    ->get();
```

إذا احتجت إلى تجميع شرط «or» بين قوسين، فيمكنك تمرير closure وسيطًا أول إلى الدالة `orWhere`:

```php
use Illuminate\Database\Query\Builder;

$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhere(function (Builder $query) {
        $query->where('name', 'Abigail')
            ->where('votes', '>', 50);
        })
    ->get();
```

سينتج المثال أعلاه صيغة SQL التالية:

```sql
select * from users where votes > 100 or (name = 'Abigail' and votes > 50)
```

> [!WARNING]
> ينبغي لك دائمًا تجميع استدعاءات `orWhere` لتجنب سلوك غير متوقع عند تطبيق الـ global scopes.

<a name="where-not-clauses"></a>
### جمل Where Not

يمكن استخدام الدالتين `whereNot` و`orWhereNot` لنفي مجموعة معينة من قيود (constraint) الـ query. فعلى سبيل المثال، يستبعد الـ query التالي المنتجات المعروضة للتصفية أو التي يقل سعرها عن عشرة:

```php
$products = DB::table('products')
    ->whereNot(function (Builder $query) {
        $query->where('clearance', true)
            ->orWhere('price', '<', 10);
        })
    ->get();
```

تقبل الدالتان `whereNot` و`orWhereNot` أيضًا عمودًا ومعامل مقارنة (operator) وقيمة:

```php
$users = DB::table('users')
    ->whereNot('email', '=', $email)
    ->get();
```

<a name="where-any-all-none-clauses"></a>
### جمل Where Any / All / None

قد تحتاج أحيانًا إلى تطبيق قيود (constraint) الـ query نفسها على عدة أعمدة. فمثلًا، قد ترغب في جلب جميع السجلات التي يطابق فيها أي عمود في قائمة معينة قيمةً معطاة باستخدام `LIKE`. يمكنك تحقيق ذلك باستخدام الدالة `whereAny`:

```php
$users = DB::table('users')
    ->where('active', true)
    ->whereAny([
        'name',
        'email',
        'phone',
    ], 'like', 'Example%')
    ->get();
```

سينتج الـ query أعلاه صيغة SQL التالية:

```sql
SELECT *
FROM users
WHERE active = true AND (
    name LIKE 'Example%' OR
    email LIKE 'Example%' OR
    phone LIKE 'Example%'
)
```

وبالمثل، يمكن استخدام الدالة `whereAll` لجلب السجلات التي تطابق فيها جميع الأعمدة المعطاة قيدًا معينًا:

```php
$posts = DB::table('posts')
    ->where('published', true)
    ->whereAll([
        'title',
        'content',
    ], 'like', '%Laravel%')
    ->get();
```

سينتج الـ query أعلاه صيغة SQL التالية:

```sql
SELECT *
FROM posts
WHERE published = true AND (
    title LIKE '%Laravel%' AND
    content LIKE '%Laravel%'
)
```

يمكن استخدام الدالة `whereNone` لجلب السجلات التي لا يطابق فيها أي من الأعمدة المعطاة قيدًا معينًا:

```php
$albums = DB::table('albums')
    ->where('published', true)
    ->whereNone([
        'title',
        'lyrics',
        'tags',
    ], 'like', '%explicit%')
    ->get();
```

سينتج الـ query أعلاه صيغة SQL التالية:

```sql
SELECT *
FROM albums
WHERE published = true AND NOT (
    title LIKE '%explicit%' OR
    lyrics LIKE '%explicit%' OR
    tags LIKE '%explicit%'
)
```

<a name="json-where-clauses"></a>
### جمل Where الخاصة بـ JSON

يدعم Laravel أيضًا عمل queries على أعمدة من نوع (type) JSON في قواعد البيانات التي توفّر دعمًا لهذا النوع. ويشمل ذلك حاليًا MariaDB 10.3+ وMySQL 8.0+ وPostgreSQL 12.0+ وSQL Server 2017+ وSQLite 3.39.0+. لعمل query عن عمود JSON، استخدم معامل العملية `->`:

```php
$users = DB::table('users')
    ->where('preferences->dining->meal', 'salad')
    ->get();

$users = DB::table('users')
    ->whereIn('preferences->dining->meal', ['pasta', 'salad', 'sandwiches'])
    ->get();
```

يمكنك استخدام الدالتين `whereJsonContains` و`whereJsonDoesntContain` لعمل query عن مصفوفات (array) JSON:

```php
$users = DB::table('users')
    ->whereJsonContains('options->languages', 'en')
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContain('options->languages', 'en')
    ->get();
```

إذا كان تطبيقك يستخدم قواعد بيانات MariaDB أو MySQL أو PostgreSQL، فيمكنك تمرير مصفوفة من القيم إلى الدالتين `whereJsonContains` و`whereJsonDoesntContain`:

```php
$users = DB::table('users')
    ->whereJsonContains('options->languages', ['en', 'de'])
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContain('options->languages', ['en', 'de'])
    ->get();
```

إضافة إلى ذلك، يمكنك استخدام الدالة `whereJsonContainsKey` أو `whereJsonDoesntContainKey` لجلب النتائج التي تتضمن مفتاح JSON معيّنًا أو لا تتضمنه:

```php
$users = DB::table('users')
    ->whereJsonContainsKey('preferences->dietary_requirements')
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContainKey('preferences->dietary_requirements')
    ->get();
```

وأخيرًا، يمكنك استخدام الدالة `whereJsonLength` لعمل query عن مصفوفات JSON بحسب طولها:

```php
$users = DB::table('users')
    ->whereJsonLength('options->languages', 0)
    ->get();

$users = DB::table('users')
    ->whereJsonLength('options->languages', '>', 1)
    ->get();
```

<a name="additional-where-clauses"></a>
### جمل Where إضافية

**whereLike / orWhereLike / whereNotLike / orWhereNotLike**

تتيح لك الدالة `whereLike` إضافة جمل «LIKE» إلى الـ query لمطابقة الأنماط. توفّر هذه الدوال طريقة مستقلة عن نوع قاعدة البيانات لإجراء queries لمطابقة السلاسل النصية (string)، مع إمكانية تفعيل حساسية حالة الأحرف أو تعطيلها. افتراضيًا، لا تراعي مطابقة النصوص حالة الأحرف:

```php
$users = DB::table('users')
    ->whereLike('name', '%John%')
    ->get();
```

يمكنك تفعيل بحث يراعي حالة الأحرف عبر الوسيط `caseSensitive`:

```php
$users = DB::table('users')
    ->whereLike('name', '%John%', caseSensitive: true)
    ->get();
```

تتيح لك الدالة `orWhereLike` إضافة جملة «or» بشرط LIKE:

```php
$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhereLike('name', '%John%')
    ->get();
```

تتيح لك الدالة `whereNotLike` إضافة جمل «NOT LIKE» إلى الـ query:

```php
$users = DB::table('users')
    ->whereNotLike('name', '%John%')
    ->get();
```

وبالمثل، يمكنك استخدام `orWhereNotLike` لإضافة جملة «or» بشرط NOT LIKE:

```php
$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhereNotLike('name', '%John%')
    ->get();
```

> [!WARNING]
> خيار البحث الذي يراعي حالة الأحرف في `whereLike` غير مدعوم حاليًا في SQL Server.

**whereIn / whereNotIn / orWhereIn / orWhereNotIn**

تتحقق الدالة `whereIn` من أن قيمة العمود المعطى موجودة ضمن المصفوفة (array) المعطاة:

```php
$users = DB::table('users')
    ->whereIn('id', [1, 2, 3])
    ->get();
```

تتحقق الدالة `whereNotIn` من أن قيمة العمود المعطى غير موجودة في المصفوفة المعطاة:

```php
$users = DB::table('users')
    ->whereNotIn('id', [1, 2, 3])
    ->get();
```

يمكنك أيضًا تمرير كائن (object) query وسيطًا (argument) ثانيًا إلى الدالة `whereIn`:

```php
$activeUsers = DB::table('users')->select('id')->where('is_active', 1);

$comments = DB::table('comments')
    ->whereIn('user_id', $activeUsers)
    ->get();
```

سينتج المثال أعلاه صيغة SQL التالية:

```sql
select * from comments where user_id in (
    select id
    from users
    where is_active = 1
)
```

> [!NOTE]
> إذا كنت تضيف مصفوفة كبيرة من الـ bindings الصحيحة (integer) إلى الـ query، فيمكن استخدام الدالة `whereIntegerInRaw` أو `whereIntegerNotInRaw` لتقليل استهلاك الذاكرة بدرجة كبيرة.

**whereBetween / orWhereBetween**

تتحقق الدالة `whereBetween` من أن قيمة العمود تقع بين قيمتين:

```php
$users = DB::table('users')
    ->whereBetween('votes', [1, 100])
    ->get();
```

**whereNotBetween / orWhereNotBetween**

تتحقق الدالة `whereNotBetween` من أن قيمة العمود تقع خارج نطاق قيمتين:

```php
$users = DB::table('users')
    ->whereNotBetween('votes', [1, 100])
    ->get();
```

**whereBetweenColumns / whereNotBetweenColumns / orWhereBetweenColumns / orWhereNotBetweenColumns**

تتحقق الدالة `whereBetweenColumns` من أن قيمة العمود تقع بين قيمتي عمودين في صف الجدول نفسه:

```php
$patients = DB::table('patients')
    ->whereBetweenColumns('weight', ['minimum_allowed_weight', 'maximum_allowed_weight'])
    ->get();
```

تتحقق الدالة `whereNotBetweenColumns` من أن قيمة العمود تقع خارج نطاق قيمتي عمودين في صف الجدول نفسه:

```php
$patients = DB::table('patients')
    ->whereNotBetweenColumns('weight', ['minimum_allowed_weight', 'maximum_allowed_weight'])
    ->get();
```

**whereValueBetween / whereValueNotBetween / orWhereValueBetween / orWhereValueNotBetween**

تتحقق الدالة `whereValueBetween` من أن قيمة معطاة تقع بين قيمتي عمودين من النوع (type) نفسه في صف الجدول نفسه:

```php
$products = DB::table('products')
    ->whereValueBetween(100, ['min_price', 'max_price'])
    ->get();
```

تتحقق الدالة `whereValueNotBetween` من أن قيمة ما تقع خارج نطاق قيمتي عمودين في صف الجدول نفسه:

```php
$products = DB::table('products')
    ->whereValueNotBetween(100, ['min_price', 'max_price'])
    ->get();
```

**whereNull / whereNotNull / orWhereNull / orWhereNotNull**

تتحقق الدالة `whereNull` من أن قيمة العمود المعطى هي `NULL`:

```php
$users = DB::table('users')
    ->whereNull('updated_at')
    ->get();
```

تتحقق الدالة `whereNotNull` من أن قيمة العمود ليست `NULL`:

```php
$users = DB::table('users')
    ->whereNotNull('updated_at')
    ->get();
```

**whereNullSafeEquals / orWhereNullSafeEquals**

يمكن استخدام الدالتين `whereNullSafeEquals` و`orWhereNullSafeEquals` لمقارنة قيمة عمود بقيمة معطاة مع اعتبار قيمتين `NULL` متساويتين:

```php
$lastLoginIp = $request->input('last_login_ip');

$users = DB::table('users')
    ->whereNullSafeEquals('last_login_ip', $lastLoginIp)
    ->get();
```

**whereDate / whereMonth / whereDay / whereYear / whereTime**

يمكن استخدام الدالة `whereDate` لمقارنة قيمة عمود بتاريخ:

```php
$users = DB::table('users')
    ->whereDate('created_at', '2016-12-31')
    ->get();
```

يمكن استخدام الدالة `whereMonth` لمقارنة قيمة عمود بشهر معيّن:

```php
$users = DB::table('users')
    ->whereMonth('created_at', '12')
    ->get();
```

يمكن استخدام الدالة `whereDay` لمقارنة قيمة عمود بيوم معيّن من الشهر:

```php
$users = DB::table('users')
    ->whereDay('created_at', '31')
    ->get();
```

يمكن استخدام الدالة `whereYear` لمقارنة قيمة عمود بسنة معيّنة:

```php
$users = DB::table('users')
    ->whereYear('created_at', '2016')
    ->get();
```

يمكن استخدام الدالة `whereTime` لمقارنة قيمة عمود بوقت معيّن:

```php
$users = DB::table('users')
    ->whereTime('created_at', '=', '11:20:45')
    ->get();
```

**wherePast / whereFuture / whereToday / whereBeforeToday / whereAfterToday**

يمكن استخدام الدالتين `wherePast` و`whereFuture` لمعرفة ما إذا كانت قيمة العمود في الماضي أو في المستقبل:

```php
$invoices = DB::table('invoices')
    ->wherePast('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereFuture('due_at')
    ->get();
```

يمكن استخدام الدالتين `whereNowOrPast` و`whereNowOrFuture` لمعرفة ما إذا كانت قيمة العمود في الماضي أو في المستقبل، مع شمول التاريخ والوقت الحاليين:

```php
$invoices = DB::table('invoices')
    ->whereNowOrPast('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereNowOrFuture('due_at')
    ->get();
```

يمكن استخدام الدوال `whereToday` و`whereBeforeToday` و`whereAfterToday` لمعرفة ما إذا كانت قيمة العمود هي اليوم أو قبل اليوم أو بعد اليوم، على التوالي:

```php
$invoices = DB::table('invoices')
    ->whereToday('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereBeforeToday('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereAfterToday('due_at')
    ->get();
```

وبالمثل، يمكن استخدام الدالتين `whereTodayOrBefore` و`whereTodayOrAfter` لمعرفة ما إذا كانت قيمة العمود قبل اليوم أو بعد اليوم، مع شمول تاريخ اليوم:

```php
$invoices = DB::table('invoices')
    ->whereTodayOrBefore('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereTodayOrAfter('due_at')
    ->get();
```

**whereColumn / orWhereColumn**

يمكن استخدام الدالة `whereColumn` للتحقق من تساوي عمودين:

```php
$users = DB::table('users')
    ->whereColumn('first_name', 'last_name')
    ->get();
```

يمكنك أيضًا تمرير معامل مقارنة (operator) إلى الدالة `whereColumn`:

```php
$users = DB::table('users')
    ->whereColumn('updated_at', '>', 'created_at')
    ->get();
```

يمكنك أيضًا تمرير مصفوفة من مقارنات الأعمدة إلى الدالة `whereColumn`. ستُربط هذه الشروط باستخدام معامل العملية `and`:

```php
$users = DB::table('users')
    ->whereColumn([
        ['first_name', '=', 'last_name'],
        ['updated_at', '>', 'created_at'],
    ])->get();
```

<a name="logical-grouping"></a>
### التجميع المنطقي

قد تحتاج أحيانًا إلى تجميع عدة جمل «where» بين قوسين لتحقيق التجميع المنطقي المطلوب للـ query. بل ينبغي عمومًا أن تجمّع دائمًا استدعاءات الدالة `orWhere` بين قوسين لتجنب سلوك غير متوقع للـ query. ولتحقيق ذلك، يمكنك تمرير closure إلى الدالة `where`:

```php
$users = DB::table('users')
    ->where('name', '=', 'John')
    ->where(function (Builder $query) {
        $query->where('votes', '>', 100)
            ->orWhere('title', '=', 'Admin');
    })
    ->get();
```

كما ترى، فإن تمرير closure إلى الدالة `where` يوجّه الـ query builder إلى بدء مجموعة قيود (constraint). سيستقبل الـ closure نسخة (instance) من الـ query builder يمكنك استخدامها لتحديد القيود التي ينبغي أن تكون داخل مجموعة الأقواس. سينتج المثال أعلاه صيغة SQL التالية:

```sql
select * from users where name = 'John' and (votes > 100 or title = 'Admin')
```

> [!WARNING]
> ينبغي لك دائمًا تجميع استدعاءات `orWhere` لتجنب سلوك غير متوقع عند تطبيق الـ global scopes.

<a name="advanced-where-clauses"></a>
## جمل Where المتقدمة

<a name="where-exists-clauses"></a>
### جمل Where Exists

تتيح لك الدالة `whereExists` كتابة جمل SQL من نوع «where exists». تقبل الدالة `whereExists` closure يستقبل نسخة (instance) من الـ query builder، مما يتيح لك تعريف الـ query الذي ينبغي وضعه داخل جملة «exists»:

```php
$users = DB::table('users')
    ->whereExists(function (Builder $query) {
        $query->select(DB::raw(1))
            ->from('orders')
            ->whereColumn('orders.user_id', 'users.id');
    })
    ->get();
```

وبدلًا من ذلك، يمكنك تمرير كائن (object) query إلى الدالة `whereExists` بدلًا من closure:

```php
$orders = DB::table('orders')
    ->select(DB::raw(1))
    ->whereColumn('orders.user_id', 'users.id');

$users = DB::table('users')
    ->whereExists($orders)
    ->get();
```

سينتج المثالان أعلاه صيغة SQL التالية:

```sql
select * from users
where exists (
    select 1
    from orders
    where orders.user_id = users.id
)
```

<a name="subquery-where-clauses"></a>
### جمل Where للـ subqueries

قد تحتاج أحيانًا إلى بناء جملة «where» تقارن نتائج subquery بقيمة معطاة. يمكنك تحقيق ذلك بتمرير closure وقيمة إلى الدالة `where`. فعلى سبيل المثال، سيجلب الـ query التالي جميع المستخدمين الذين لديهم «عضوية» حديثة من نوع (type) معيّن:

```php
use App\Models\User;
use Illuminate\Database\Query\Builder;

$users = User::where(function (Builder $query) {
    $query->select('type')
        ->from('membership')
        ->whereColumn('membership.user_id', 'users.id')
        ->orderByDesc('membership.start_date')
        ->limit(1);
}, 'Pro')->get();
```

أو قد تحتاج إلى بناء جملة «where» تقارن عمودًا بنتائج subquery. يمكنك تحقيق ذلك بتمرير عمود ومعامل مقارنة (operator) وclosure إلى الدالة `where`. فعلى سبيل المثال، سيجلب الـ query التالي جميع سجلات الدخل التي يقل مبلغها عن المتوسط:

```php
use App\Models\Income;
use Illuminate\Database\Query\Builder;

$incomes = Income::where('amount', '<', function (Builder $query) {
    $query->selectRaw('avg(i.amount)')->from('incomes as i');
})->get();
```

<a name="full-text-where-clauses"></a>
### جمل Where للنص الكامل

> [!WARNING]
> جمل where للنص الكامل مدعومة حاليًا في MariaDB وMySQL وPostgreSQL.

يمكن استخدام الدالتين `whereFullText` و`orWhereFullText` لإضافة جمل «where» للنص الكامل إلى query، للأعمدة التي لها [فهارس (index) نص كامل](/docs/{{version}}/migrations#available-index-types). يحوّل Laravel هذه الدوال إلى صيغة SQL المناسبة لنظام قاعدة البيانات المستخدَم. فعلى سبيل المثال، ستُولَّد جملة `MATCH AGAINST` للتطبيقات التي تستخدم MariaDB أو MySQL:

```php
$users = DB::table('users')
    ->whereFullText('bio', 'web developer')
    ->get();
```

<a name="vector-similarity-clauses"></a>
### جمل التشابه المتجهي

> [!NOTE]
> جمل التشابه المتجهي مدعومة حاليًا في اتصالات PostgreSQL التي تستخدم الامتداد `pgvector` وفي MariaDB 11.7 أو أحدث. لمعرفة كيفية تعريف أعمدة المتجهات وفهارسها (index)، راجع [توثيق الـ migrations](/docs/{{version}}/migrations#available-column-types).

تصفّي الدالة `whereVectorSimilarTo` النتائج بحسب تشابه جيب التمام مع متجه معطى، وترتّب النتائج بحسب الصلة. ينبغي أن يكون حدّ `minSimilarity` قيمة بين `0.0` و`1.0`، حيث تعني `1.0` التطابق التام:

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

عند تمرير سلسلة نصية (string) عادية وسيطًا (argument) للمتجه، سيولّد Laravel الـ embeddings لها تلقائيًا باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk#embeddings):

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', 'Best wineries in Napa Valley')
    ->limit(10)
    ->get();
```

افتراضيًا، يرتّب `whereVectorSimilarTo` النتائج أيضًا بحسب المسافة (الأكثر تشابهًا أولًا). يمكنك تعطيل هذا الترتيب بتمرير `false` قيمةً للوسيط `order`:

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4, order: false)
    ->orderBy('created_at', 'desc')
    ->limit(10)
    ->get();
```

وإذا احتجت إلى تحكم أكبر، فيمكنك استخدام الدوال `selectVectorDistance` و`whereVectorDistanceLessThan` و`orderByVectorDistance` بشكل مستقل:

```php
$documents = DB::table('documents')
    ->select('*')
    ->selectVectorDistance('embedding', $queryEmbedding, as: 'distance')
    ->whereVectorDistanceLessThan('embedding', $queryEmbedding, maxDistance: 0.3)
    ->orderByVectorDistance('embedding', $queryEmbedding)
    ->limit(10)
    ->get();
```

عند استخدام PostgreSQL، يجب تحميل الامتداد `pgvector` قبل إنشاء أعمدة `vector`:

```php
Schema::ensureVectorExtensionExists();
```

<a name="ordering-grouping-limit-and-offset"></a>
## الترتيب والتجميع والحد والإزاحة

<a name="ordering"></a>
### الترتيب

<a name="orderby"></a>
#### الدالة `orderBy`

تتيح لك الدالة `orderBy` ترتيب نتائج الـ query بحسب عمود معيّن. ينبغي أن يكون الوسيط (argument) الأول الذي تقبله الدالة `orderBy` هو العمود الذي تريد الترتيب بحسبه، بينما يحدد الوسيط الثاني اتجاه الترتيب ويمكن أن يكون `asc` أو `desc`:

```php
$users = DB::table('users')
    ->orderBy('name', 'desc')
    ->get();
```

للترتيب بحسب عدة أعمدة، يمكنك ببساطة استدعاء `orderBy` بقدر ما تحتاج من المرات:

```php
$users = DB::table('users')
    ->orderBy('name', 'desc')
    ->orderBy('email', 'asc')
    ->get();
```

اتجاه الترتيب اختياري، وهو تصاعدي افتراضيًا. وإذا أردت الترتيب تنازليًا، فيمكنك تحديد المعامل (parameter) الثاني للدالة `orderBy`، أو استخدام `orderByDesc` ببساطة:

```php
$users = DB::table('users')
    ->orderByDesc('verified_at')
    ->get();
```

وأخيرًا، باستخدام معامل العملية `->` يمكن ترتيب النتائج بحسب قيمة داخل عمود JSON:

```php
$corporations = DB::table('corporations')
    ->where('country', 'US')
    ->orderBy('location->state')
    ->get();
```

<a name="latest-oldest"></a>
#### الدالتان `latest` و`oldest`

تتيح لك الدالتان `latest` و`oldest` ترتيب النتائج بحسب التاريخ بسهولة. افتراضيًا، تُرتَّب النتيجة بحسب العمود `created_at` في الجدول. أو يمكنك تمرير اسم العمود الذي تريد الترتيب بحسبه:

```php
$user = DB::table('users')
    ->latest()
    ->first();
```

<a name="sequence-ordering"></a>
#### الترتيب بحسب تسلسل

تتيح لك الدالة `inOrderOf` ترتيب نتائج الـ query باستخدام تسلسل من القيم، مثل السلاسل النصية (string) أو الـ enums:

```php
$orders = DB::table('orders')
    ->inOrderOf('status', [OrderStatus::Shipped, OrderStatus::Delivered, OrderStatus::Cancelled])
    ->get();
```

<a name="random-ordering"></a>
#### الترتيب العشوائي

يمكن استخدام الدالة `inRandomOrder` لترتيب نتائج الـ query عشوائيًا. فعلى سبيل المثال، يمكنك استخدام هذه الدالة لجلب مستخدم عشوائي:

```php
$randomUser = DB::table('users')
    ->inRandomOrder()
    ->first();
```

<a name="removing-existing-orderings"></a>
#### إزالة الترتيبات الموجودة

تزيل الدالة `reorder` جميع جمل «order by» التي طُبّقت سابقًا على الـ query:

```php
$query = DB::table('users')->orderBy('name');

$unorderedUsers = $query->reorder()->get();
```

يمكنك تمرير عمود واتجاه عند استدعاء الدالة `reorder` لإزالة جميع جمل «order by» الموجودة وتطبيق ترتيب جديد كليًا على الـ query:

```php
$query = DB::table('users')->orderBy('name');

$usersOrderedByEmail = $query->reorder('email', 'desc')->get();
```

للتيسير، يمكنك استخدام الدالة `reorderDesc` لإعادة ترتيب نتائج الـ query تنازليًا:

```php
$query = DB::table('users')->orderBy('name');

$usersOrderedByEmail = $query->reorderDesc('email')->get();
```

<a name="grouping"></a>
### التجميع

<a name="groupby-having"></a>
#### الدالتان `groupBy` و`having`

كما قد تتوقع، يمكن استخدام الدالتين `groupBy` و`having` لتجميع نتائج الـ query. ويشبه توقيع الدالة `having` توقيع الدالة `where`:

```php
$users = DB::table('users')
    ->groupBy('account_id')
    ->having('account_id', '>', 100)
    ->get();
```

يمكنك استخدام الدالة `havingBetween` لتصفية النتائج ضمن نطاق معيّن:

```php
$report = DB::table('orders')
    ->selectRaw('count(id) as number_of_orders, customer_id')
    ->groupBy('customer_id')
    ->havingBetween('number_of_orders', [5, 15])
    ->get();
```

يمكنك تمرير عدة وسائط (argument) إلى الدالة `groupBy` للتجميع بحسب عدة أعمدة:

```php
$users = DB::table('users')
    ->groupBy('first_name', 'status')
    ->having('account_id', '>', 100)
    ->get();
```

لبناء عبارات `having` أكثر تقدمًا، راجع الدالة [havingRaw](#raw-methods).

<a name="limit-and-offset"></a>
### الحد والإزاحة

يمكنك استخدام الدالتين `limit` و`offset` للحد من عدد النتائج المُرجعة من الـ query أو لتخطي عدد معيّن من النتائج فيه:

```php
$users = DB::table('users')
    ->offset(10)
    ->limit(5)
    ->get();
```

<a name="conditional-clauses"></a>
## الجمل الشرطية

قد ترغب أحيانًا في أن تُطبَّق جمل query معينة على query بناءً على شرط آخر. فمثلًا، قد ترغب في تطبيق عبارة `where` فقط إذا كانت قيمة مُدخلة معينة موجودة في طلب (request) HTTP الوارد. يمكنك تحقيق ذلك باستخدام الدالة `when`:

```php
$role = $request->input('role');

$users = DB::table('users')
    ->when($role, function (Builder $query, string $role) {
        $query->where('role_id', $role);
    })
    ->get();
```

لا تنفّذ الدالة `when` الـ closure المعطى إلا عندما يكون الوسيط (argument) الأول `true`. وإذا كان الوسيط الأول `false`، فلن يُنفَّذ الـ closure. لذا، في المثال أعلاه، لن يُستدعى الـ closure الممرَّر إلى الدالة `when` إلا إذا كان الحقل `role` موجودًا في الطلب الوارد وكانت قيمته المنطقية `true`.

يمكنك تمرير closure آخر وسيطًا ثالثًا إلى الدالة `when`. لن يُنفَّذ هذا الـ closure إلا إذا كانت القيمة المنطقية للوسيط الأول `false`. ولتوضيح كيفية استخدام هذه الميزة، سنستخدمها لضبط الترتيب الافتراضي لـ query:

```php
$sortByVotes = $request->boolean('sort_by_votes');

$users = DB::table('users')
    ->when($sortByVotes, function (Builder $query, bool $sortByVotes) {
        $query->orderBy('votes');
    }, function (Builder $query) {
        $query->orderBy('name');
    })
    ->get();
```

<a name="insert-statements"></a>
## جمل Insert

يوفّر الـ query builder أيضًا الدالة `insert` التي يمكن استخدامها لإدراج سجلات في جدول قاعدة البيانات. تقبل الدالة `insert` مصفوفة (array) من أسماء الأعمدة وقيمها:

```php
DB::table('users')->insert([
    'email' => 'kayla@example.com',
    'votes' => 0
]);
```

يمكنك إدراج عدة سجلات دفعة واحدة بتمرير مصفوفة من المصفوفات. تمثّل كل مصفوفة سجلًا ينبغي إدراجه في الجدول:

```php
DB::table('users')->insert([
    ['email' => 'picard@example.com', 'votes' => 0],
    ['email' => 'janeway@example.com', 'votes' => 0],
]);
```

ستتجاهل الدالة `insertOrIgnore` الأخطاء أثناء إدراج السجلات في قاعدة البيانات. وعند استخدام هذه الدالة، ينبغي أن تدرك أن أخطاء السجلات المكررة ستُتجاهل، وقد تُتجاهل أنواع (type) أخرى من الأخطاء أيضًا بحسب محرك قاعدة البيانات. فمثلًا، سيتجاوز `insertOrIgnore` [الوضع الصارم في MySQL](https://dev.mysql.com/doc/refman/en/sql-mode.html#ignore-effect-on-execution):

```php
DB::table('users')->insertOrIgnore([
    ['id' => 1, 'email' => 'sisko@example.com'],
    ['id' => 2, 'email' => 'archer@example.com'],
]);
```

ستُدرج الدالة `insertUsing` سجلات جديدة في الجدول مع استخدام subquery لتحديد البيانات التي ينبغي إدراجها:

```php
DB::table('pruned_users')->insertUsing([
    'id', 'name', 'email', 'email_verified_at'
], DB::table('users')->select(
    'id', 'name', 'email', 'email_verified_at'
)->where('updated_at', '<=', now()->minus(months: 1)));
```

<a name="auto-incrementing-ids"></a>
#### المعرّفات ذاتية الزيادة

إذا كان للجدول معرّف (id) ذاتي الزيادة، فاستخدم الدالة `insertGetId` لإدراج سجل ثم جلب المعرّف:

```php
$id = DB::table('users')->insertGetId(
    ['email' => 'john@example.com', 'votes' => 0]
);
```

> [!WARNING]
> عند استخدام PostgreSQL، تتوقع الدالة `insertGetId` أن يكون اسم العمود ذاتي الزيادة `id`. وإذا أردت جلب المعرّف من «تسلسل» (sequence) مختلف، فيمكنك تمرير اسم العمود معاملًا (parameter) ثانيًا إلى الدالة `insertGetId`.

<a name="upserts"></a>
### الإدراج أو التحديث

ستُدرج الدالة `upsert` السجلات غير الموجودة وتحدّث السجلات الموجودة بالفعل بقيم جديدة يمكنك تحديدها. يتألف الوسيط (argument) الأول للدالة من القيم المراد إدراجها أو تحديثها، بينما يسرد الوسيط الثاني العمود (أو الأعمدة) التي تحدّد السجلات بشكل فريد في الجدول المعني. أما الوسيط الثالث والأخير فهو مصفوفة (array) بالأعمدة التي ينبغي تحديثها إذا كان هناك سجل مطابق موجود بالفعل في قاعدة البيانات:

```php
DB::table('flights')->upsert(
    [
        ['departure' => 'Oakland', 'destination' => 'San Diego', 'price' => 99],
        ['departure' => 'Chicago', 'destination' => 'New York', 'price' => 150]
    ],
    ['departure', 'destination'],
    ['price']
);
```

في المثال أعلاه، سيحاول Laravel إدراج سجلين. وإذا كان هناك سجل موجود بالفعل بقيمتي العمودين `departure` و`destination` نفسيهما، فسيحدّث Laravel العمود `price` في ذلك السجل.

> [!WARNING]
> تتطلب جميع قواعد البيانات، باستثناء SQL Server، أن يكون للأعمدة في الوسيط الثاني للدالة `upsert` فهرس (index) «أساسي» (primary) أو «فريد» (unique). إضافة إلى ذلك، تتجاهل الـ drivers لقواعد بيانات MariaDB وMySQL الوسيط الثاني للدالة `upsert` وتستخدم دائمًا الفهارس «الأساسية» و«الفريدة» في الجدول لاكتشاف السجلات الموجودة.

<a name="update-statements"></a>
## جمل Update

إضافة إلى إدراج السجلات في قاعدة البيانات، يمكن للـ query builder أيضًا تحديث السجلات الموجودة باستخدام الدالة `update`. تقبل الدالة `update`، مثل الدالة `insert`، مصفوفة (array) من أزواج الأعمدة والقيم تحدد الأعمدة المراد تحديثها. وتُرجع الدالة `update` عدد الصفوف المتأثرة. ويمكنك تقييد query `update` باستخدام جمل `where`:

```php
$affected = DB::table('users')
    ->where('id', 1)
    ->update(['votes' => 1]);
```

<a name="update-or-insert"></a>
#### التحديث أو الإدراج

قد ترغب أحيانًا في تحديث سجل موجود في قاعدة البيانات أو إنشائه إذا لم يوجد سجل مطابق. في هذه الحالة، يمكن استخدام الدالة `updateOrInsert`. تقبل الدالة `updateOrInsert` وسيطين (argument): مصفوفة (array) من الشروط التي يُبحث بها عن السجل، ومصفوفة من أزواج الأعمدة والقيم تحدد الأعمدة المراد تحديثها.

ستحاول الدالة `updateOrInsert` إيجاد سجل مطابق في قاعدة البيانات باستخدام أزواج الأعمدة والقيم في الوسيط الأول. وإذا كان السجل موجودًا، فسيُحدَّث بالقيم الموجودة في الوسيط الثاني. وإذا تعذّر العثور عليه، فسيُدرج سجل جديد بالسمات (attribute) المدمجة من الوسيطين معًا:

```php
DB::table('users')
    ->updateOrInsert(
        ['email' => 'john@example.com', 'name' => 'John'],
        ['votes' => '2']
    );
```

يمكنك تمرير closure إلى الدالة `updateOrInsert` لتخصيص السمات التي تُحدَّث أو تُدرج في قاعدة البيانات بحسب وجود سجل مطابق:

```php
DB::table('users')->updateOrInsert(
    ['user_id' => $user_id],
    fn ($exists) => $exists ? [
        'name' => $data['name'],
        'email' => $data['email'],
    ] : [
        'name' => $data['name'],
        'email' => $data['email'],
        'marketable' => true,
    ],
);
```

<a name="updating-json-columns"></a>
### تحديث أعمدة JSON

عند تحديث عمود JSON، ينبغي لك استخدام الصياغة (syntax) `->` لتحديث المفتاح المناسب في كائن (object) JSON. هذه العملية مدعومة في MariaDB 10.3+ وMySQL 5.7+ وPostgreSQL 9.5+:

```php
$affected = DB::table('users')
    ->where('id', 1)
    ->update(['options->enabled' => true]);
```

<a name="increment-and-decrement"></a>
### الزيادة والإنقاص

يوفّر الـ query builder أيضًا دوال مريحة لزيادة قيمة عمود معيّن أو إنقاصها. تقبل كلتا الدالتين وسيطًا (argument) واحدًا على الأقل: العمود المراد تعديله. ويمكن تمرير وسيط ثانٍ لتحديد المقدار الذي ينبغي زيادة العمود أو إنقاصه به:

```php
DB::table('users')->increment('votes');

DB::table('users')->increment('votes', 5);

DB::table('users')->decrement('votes');

DB::table('users')->decrement('votes', 5);
```

وإذا لزم الأمر، يمكنك أيضًا تحديد أعمدة إضافية لتحديثها أثناء عملية الزيادة أو الإنقاص:

```php
DB::table('users')->increment('votes', 1, ['name' => 'John']);
```

إضافة إلى ذلك، يمكنك زيادة عدة أعمدة أو إنقاصها دفعة واحدة باستخدام الدالتين `incrementEach` و`decrementEach`:

```php
DB::table('users')->incrementEach([
    'votes' => 5,
    'balance' => 100,
]);
```

<a name="delete-statements"></a>
## جمل Delete

يمكن استخدام الدالة `delete` في الـ query builder لحذف السجلات من الجدول. وتُرجع الدالة `delete` عدد الصفوف المتأثرة. ويمكنك تقييد جمل `delete` بإضافة جمل «where» قبل استدعاء الدالة `delete`:

```php
$deleted = DB::table('users')->delete();

$deleted = DB::table('users')->where('votes', '>', 100)->delete();
```

<a name="pessimistic-locking"></a>
## القفل التشاؤمي

يتضمن الـ query builder أيضًا بضع دوال (function) تساعدك على تحقيق «القفل التشاؤمي» (pessimistic locking) عند تنفيذ جمل `select`. لتنفيذ جملة مع «قفل مشترك» (shared lock)، يمكنك استدعاء الدالة `sharedLock`. يمنع القفل المشترك تعديل الصفوف المحددة إلى أن يُعتمد (commit) الـ transaction:

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->sharedLock()
    ->get();
```

أو يمكنك استخدام الدالة `lockForUpdate`. يمنع قفل «for update» تعديل السجلات المحددة أو تحديدها بقفل مشترك آخر:

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->lockForUpdate()
    ->get();
```

عند استخدام PostgreSQL، يمكنك استخدام الدالة `lockForNoKeyUpdate` للحصول على قفل «for no key update» الأضعف. لا يزال هذا القفل يمنع تعديل السجلات المحددة، لكنه لا يمنع الإدراج في جداول أخرى تشير مفاتيحها الأجنبية (foreign key) إلى تلك السجلات. وفي قواعد البيانات الأخرى، تتصرف هذه الدالة مثل `lockForUpdate`:

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->lockForNoKeyUpdate()
    ->get();
```

مع أنه ليس إلزاميًا، يُوصى بتغليف الأقفال التشاؤمية داخل [الـ transaction](/docs/{{version}}/database#database-transactions). يضمن ذلك بقاء البيانات المجلوبة دون تغيير في قاعدة البيانات إلى أن تكتمل العملية بأكملها. وفي حال الفشل، ستتراجع (rollback) الـ transaction عن أي تغييرات وتحرّر الأقفال تلقائيًا:

```php
DB::transaction(function () {
    $sender = DB::table('users')
        ->lockForUpdate()
        ->find(1);

    $receiver = DB::table('users')
        ->lockForUpdate()
        ->find(2);

    if ($sender->balance < 100) {
        throw new RuntimeException('Balance too low.');
    }

    DB::table('users')
        ->where('id', $sender->id)
        ->update([
            'balance' => $sender->balance - 100
        ]);

    DB::table('users')
        ->where('id', $receiver->id)
        ->update([
            'balance' => $receiver->balance + 100
        ]);
});
```

<a name="reusable-query-components"></a>
## الـ query components القابلة لإعادة الاستخدام

إذا كان لديك منطق query متكرر في أنحاء تطبيقك، فيمكنك استخراج هذا المنطق إلى كائنات (object) قابلة لإعادة الاستخدام باستخدام الدالتين `tap` و`pipe` في الـ query builder. تخيّل أن لديك اثنين من الـ queries المختلفة في تطبيقك:

```php
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

$destination = $request->query('destination');

DB::table('flights')
    ->when($destination, function (Builder $query, string $destination) {
        $query->where('destination', $destination);
    })
    ->orderByDesc('price')
    ->get();

// ...

$destination = $request->query('destination');

DB::table('flights')
    ->when($destination, function (Builder $query, string $destination) {
        $query->where('destination', $destination);
    })
    ->where('user', $request->user()->id)
    ->orderBy('destination')
    ->get();
```

قد ترغب في استخراج تصفية الوجهة المشتركة بين الـ queries إلى كائن قابل لإعادة الاستخدام:

```php
<?php

namespace App\Scopes;

use Illuminate\Database\Query\Builder;

class DestinationFilter
{
    public function __construct(
        private ?string $destination,
    ) {
        //
    }

    public function __invoke(Builder $query): void
    {
        $query->when($this->destination, function (Builder $query) {
            $query->where('destination', $this->destination);
        });
    }
}
```

بعد ذلك، يمكنك استخدام الدالة `tap` في الـ query builder لتطبيق منطق الكائن على الـ query:

```php
use App\Scopes\DestinationFilter;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

DB::table('flights')
    ->when($destination, function (Builder $query, string $destination) { // [tl! remove]
        $query->where('destination', $destination); // [tl! remove]
    }) // [tl! remove]
    ->tap(new DestinationFilter($destination)) // [tl! add]
    ->orderByDesc('price')
    ->get();

// ...

DB::table('flights')
    ->when($destination, function (Builder $query, string $destination) { // [tl! remove]
        $query->where('destination', $destination); // [tl! remove]
    }) // [tl! remove]
    ->tap(new DestinationFilter($destination)) // [tl! add]
    ->where('user', $request->user()->id)
    ->orderBy('destination')
    ->get();
```

<a name="query-pipes"></a>
#### أنابيب الـ queries

تُرجع الدالة `tap` دائمًا الـ query builder. وإذا أردت استخراج كائن (object) ينفّذ الـ query ويُرجع قيمة أخرى، فيمكنك استخدام الدالة `pipe` بدلًا من ذلك.

تأمّل كائن query التالي الذي يحتوي على منطق [الـ pagination](/docs/{{version}}/pagination) المشترك المستخدم في أنحاء التطبيق. وعلى خلاف `DestinationFilter` الذي يطبّق شروطًا على الـ query، فإن الكائن `Paginate` ينفّذ الـ query ويُرجع نسخة (instance) من الـ paginator:

```php
<?php

namespace App\Scopes;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Query\Builder;

class Paginate
{
    public function __construct(
        private string $sortBy = 'timestamp',
        private string $sortDirection = 'desc',
        private int $perPage = 25,
    ) {
        //
    }

    public function __invoke(Builder $query): LengthAwarePaginator
    {
        return $query->orderBy($this->sortBy, $this->sortDirection)
            ->paginate($this->perPage, pageName: 'p');
    }
}
```

باستخدام الدالة `pipe` في الـ query builder، يمكننا الاستفادة من هذا الكائن لتطبيق منطق الـ pagination المشترك:

```php
$flights = DB::table('flights')
    ->tap(new DestinationFilter($destination))
    ->pipe(new Paginate);
```

<a name="debugging"></a>
## تصحيح الأخطاء

يمكنك استخدام الدالتين `dd` و`dump` أثناء بناء query لعرض bindings الـ query وصيغة SQL الحالية. تعرض الدالة `dd` معلومات التصحيح ثم توقف تنفيذ الطلب (request). أما الدالة `dump` فتعرض معلومات التصحيح لكنها تسمح بمواصلة تنفيذ الطلب:

```php
DB::table('users')->where('votes', '>', 100)->dd();

DB::table('users')->where('votes', '>', 100)->dump();
```

يمكن استدعاء الدالتين `dumpRawSql` و`ddRawSql` على query لعرض صيغة SQL الخاصة به مع وضع جميع الـ bindings الخاصة بالمعاملات (parameter) في مواضعها الصحيحة:

```php
DB::table('users')->where('votes', '>', 100)->dumpRawSql();

DB::table('users')->where('votes', '>', 100)->ddRawSql();
```
