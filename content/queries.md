# قاعدة البيانات: منشئ الاستعلامات

- [مقدمة](#introduction)
- [تنفيذ استعلامات قاعدة البيانات](#running-database-queries)
    - [تقسيم النتائج إلى دفعات](#chunking-results)
    - [جلب النتائج كدفق كسول](#streaming-results-lazily)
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
    - [جمل Where الخاصة بـJSON](#json-where-clauses)
    - [جمل Where إضافية](#additional-where-clauses)
    - [التجميع المنطقي](#logical-grouping)
- [جمل Where المتقدمة](#advanced-where-clauses)
    - [جمل Where Exists](#where-exists-clauses)
    - [جمل Where للاستعلامات الفرعية](#subquery-where-clauses)
    - [جمل Where للنص الكامل](#full-text-where-clauses)
    - [جمل التشابه المتجهي](#vector-similarity-clauses)
- [الترتيب والتجميع والحد والإزاحة](#ordering-grouping-limit-and-offset)
    - [الترتيب](#ordering)
    - [التجميع](#grouping)
    - [الحد والإزاحة](#limit-and-offset)
- [الجمل الشرطية](#conditional-clauses)
- [جمل Insert](#insert-statements)
    - [الإدراج أو التحديث (Upserts)](#upserts)
- [جمل Update](#update-statements)
    - [تحديث أعمدة JSON](#updating-json-columns)
    - [الزيادة والإنقاص](#increment-and-decrement)
- [جمل Delete](#delete-statements)
- [القفل التشاؤمي](#pessimistic-locking)
- [مكونات الاستعلام القابلة لإعادة الاستخدام](#reusable-query-components)
- [تصحيح الأخطاء](#debugging)

<a name="introduction"></a>
## مقدمة

يوفّر منشئ الاستعلامات (query builder) في Laravel واجهة سلسة (fluent) ومريحة لإنشاء استعلامات قاعدة البيانات وتنفيذها. يمكن استخدامه لتنفيذ معظم عمليات قاعدة البيانات في تطبيقك، ويعمل بكفاءة مع جميع أنظمة قواعد البيانات التي يدعمها Laravel.

يستخدم منشئ الاستعلامات في Laravel ربط معاملات PDO (PDO parameter binding) لحماية تطبيقك من هجمات حقن SQL. ولا حاجة إلى تنظيف أو تعقيم السلاسل النصية التي تُمرَّر إلى منشئ الاستعلامات كقيم مربوطة بالاستعلام.

> [!WARNING]
> لا تدعم PDO ربط أسماء الأعمدة. لذلك لا ينبغي أبدًا أن تسمح لمدخلات المستخدم بتحديد أسماء الأعمدة التي تشير إليها استعلاماتك، بما في ذلك أعمدة «order by».

> [!WARNING]
> لا تُربط كمعامل استعلام إلا قيمة جملة where. وعند تمرير مدخلات المستخدم إلى تابع يقبل معامل مقارنة (operator) وقيمة معًا، مثل `whereNot` أو `whereRelation` أو `wherePivot`، ينبغي لك دائمًا تحديد معامل المقارنة صراحةً. فمثلًا، استخدم `whereNot('email', '=', $email)` بدلًا من `whereNot('email', $email)`. وعند حذف معامل المقارنة، قد تفسّر هذه التوابع قيمة مثل `<>` على أنها معامل المقارنة.

<a name="running-database-queries"></a>
## تنفيذ استعلامات قاعدة البيانات

<a name="retrieving-all-rows-from-a-table"></a>
#### جلب جميع الصفوف من جدول

يمكنك استخدام التابع `table` الذي توفّره الواجهة الساكنة (facade) المسماة `DB` لبدء استعلام. يُرجع التابع `table` نسخة من منشئ الاستعلامات السلس للجدول المعطى، مما يتيح لك تسلسل مزيد من القيود على الاستعلام ثم جلب نتائجه أخيرًا باستخدام التابع `get`:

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

يُرجع التابع `get` نسخة من `Illuminate\Support\Collection` تحتوي على نتائج الاستعلام، حيث تكون كل نتيجة نسخة من الكائن `stdClass` في PHP. يمكنك الوصول إلى قيمة كل عمود بالوصول إلى العمود كخاصية للكائن:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')->get();

foreach ($users as $user) {
    echo $user->name;
}
```

> [!NOTE]
> توفّر مجموعات (collections) Laravel مجموعة متنوعة من التوابع القوية للغاية لتحويل البيانات واختزالها. لمزيد من المعلومات عن مجموعات Laravel، راجع [توثيق المجموعات](/docs/{{version}}/collections).

<a name="retrieving-a-single-row-column-from-a-table"></a>
#### جلب صف / عمود واحد من جدول

إذا كنت تحتاج فقط إلى جلب صف واحد من جدول في قاعدة البيانات، فيمكنك استخدام التابع `first` في الواجهة الساكنة `DB`. سيُرجع هذا التابع كائنًا واحدًا من `stdClass`:

```php
$user = DB::table('users')->where('name', 'John')->first();

return $user->email;
```

إذا أردت جلب صف واحد من جدول لكن مع رمي الاستثناء `Illuminate\Database\RecordNotFoundException` إذا لم يوجد صف مطابق، فيمكنك استخدام التابع `firstOrFail`. وإذا لم يُلتقط `RecordNotFoundException`، تُرسَل استجابة HTTP برمز 404 تلقائيًا إلى العميل:

```php
$user = DB::table('users')->where('name', 'John')->firstOrFail();
```

إذا كنت لا تحتاج إلى صف كامل، فيمكنك استخراج قيمة واحدة من سجل باستخدام التابع `value`. يُرجع هذا التابع قيمة العمود مباشرة:

```php
$email = DB::table('users')->where('name', 'John')->value('email');
```

يجلب التابع `soleValue` قيمة العمود فقط إذا طابق الاستعلامَ صف واحد بالضبط. وإذا لم يوجد صف مطابق، يُرمى الاستثناء `Illuminate\Database\RecordsNotFoundException`. وإذا طابق أكثر من صف، يُرمى الاستثناء `Illuminate\Database\MultipleRecordsFoundException`:

```php
$email = DB::table('users')->where('name', 'John')->soleValue('email');
```

لجلب صف واحد بقيمة عموده `id`، استخدم التابع `find`:

```php
$user = DB::table('users')->find(3);
```

<a name="retrieving-a-list-of-column-values"></a>
#### جلب قائمة بقيم عمود

إذا أردت جلب نسخة من `Illuminate\Support\Collection` تحتوي على قيم عمود واحد، فيمكنك استخدام التابع `pluck`. في هذا المثال، سنجلب مجموعة من ألقاب المستخدمين:

```php
use Illuminate\Support\Facades\DB;

$titles = DB::table('users')->pluck('title');

foreach ($titles as $title) {
    echo $title;
}
```

يمكنك تحديد العمود الذي ستستخدمه المجموعة الناتجة كمفاتيح لها بتمرير وسيط ثانٍ إلى التابع `pluck`:

```php
$titles = DB::table('users')->pluck('title', 'name');

foreach ($titles as $name => $title) {
    echo $title;
}
```

<a name="chunking-results"></a>
### تقسيم النتائج إلى دفعات

إذا كنت تتعامل مع آلاف السجلات في قاعدة البيانات، ففكّر في استخدام التابع `chunk` الذي توفّره الواجهة الساكنة `DB`. يجلب هذا التابع دفعة (chunk) صغيرة من النتائج في كل مرة، ويمرّر كل دفعة إلى دالة مغلقة (closure) لمعالجتها. فعلى سبيل المثال، لنجلب الجدول `users` بأكمله على دفعات من 100 سجل في كل مرة:

```php
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

DB::table('users')->orderBy('id')->chunk(100, function (Collection $users) {
    foreach ($users as $user) {
        // ...
    }
});
```

يمكنك إيقاف معالجة بقية الدفعات بإرجاع `false` من الدالة المغلقة:

```php
DB::table('users')->orderBy('id')->chunk(100, function (Collection $users) {
    // Process the records...

    return false;
});
```

إذا كنت تحدّث سجلات في قاعدة البيانات أثناء تقسيم النتائج إلى دفعات، فقد تتغير نتائج الدفعات بطرق غير متوقعة. وإذا كنت تنوي تحديث السجلات المجلوبة أثناء التقسيم، فمن الأفضل دائمًا استخدام التابع `chunkById` بدلًا من ذلك. يقسّم هذا التابع النتائج تلقائيًا إلى صفحات بالاعتماد على المفتاح الأساسي للسجل:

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

بما أن التابعين `chunkById` و`lazyById` يضيفان شروط «where» خاصة بهما إلى الاستعلام المنفَّذ، فينبغي عادةً أن [تجمّع شروطك منطقيًا](#logical-grouping) داخل دالة مغلقة:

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
> عند تحديث السجلات أو حذفها داخل دالة رد النداء (callback) الخاصة بالدفعة، فإن أي تغييرات في المفتاح الأساسي أو المفاتيح الأجنبية قد تؤثر في استعلام الدفعة. وقد يؤدي ذلك إلى عدم تضمين بعض السجلات في نتائج الدفعات.

<a name="streaming-results-lazily"></a>
### جلب النتائج كدفق كسول

يعمل التابع `lazy` بطريقة مشابهة لـ[التابع chunk](#chunking-results) من حيث إنه ينفّذ الاستعلام على دفعات. لكن بدلًا من تمرير كل دفعة إلى دالة رد نداء، يُرجع التابع `lazy()` نسخة من [LazyCollection](/docs/{{version}}/collections#lazy-collections)، مما يتيح لك التعامل مع النتائج كدفق (stream) واحد:

```php
use Illuminate\Support\Facades\DB;

DB::table('users')->orderBy('id')->lazy()->each(function (object $user) {
    // ...
});
```

ومرة أخرى، إذا كنت تنوي تحديث السجلات المجلوبة أثناء التكرار عليها، فمن الأفضل استخدام التابع `lazyById` أو `lazyByIdDesc` بدلًا من ذلك. يقسّم هذان التابعان النتائج تلقائيًا إلى صفحات بالاعتماد على المفتاح الأساسي للسجل:

```php
DB::table('users')->where('active', false)
    ->lazyById()->each(function (object $user) {
        DB::table('users')
            ->where('id', $user->id)
            ->update(['active' => true]);
    });
```

> [!WARNING]
> عند تحديث السجلات أو حذفها أثناء التكرار عليها، فإن أي تغييرات في المفتاح الأساسي أو المفاتيح الأجنبية قد تؤثر في استعلام الدفعة. وقد يؤدي ذلك إلى عدم تضمين بعض السجلات في النتائج.

<a name="aggregates"></a>
### الدوال التجميعية

يوفّر منشئ الاستعلامات أيضًا مجموعة متنوعة من التوابع لجلب القيم التجميعية (aggregates) مثل `count` و`max` و`min` و`avg` و`sum`. يمكنك استدعاء أي من هذه التوابع بعد بناء استعلامك:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')->count();

$price = DB::table('orders')->max('price');
```

وبالطبع، يمكنك الجمع بين هذه التوابع وجمل أخرى لضبط طريقة حساب القيمة التجميعية بدقة:

```php
$price = DB::table('orders')
    ->where('finalized', 1)
    ->avg('price');
```

<a name="determining-if-records-exist"></a>
#### التحقق من وجود سجلات

بدلًا من استخدام التابع `count` لمعرفة ما إذا كانت هناك سجلات تطابق قيود استعلامك، يمكنك استخدام التابعين `exists` و`doesntExist`:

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

قد لا ترغب دائمًا في جلب جميع أعمدة الجدول. باستخدام التابع `select` يمكنك تحديد جملة «select» مخصصة للاستعلام:

```php
use Illuminate\Support\Facades\DB;

$users = DB::table('users')
    ->select('name', 'email as user_email')
    ->get();
```

يتيح لك التابع `distinct` إجبار الاستعلام على إرجاع نتائج غير مكررة:

```php
$users = DB::table('users')->distinct()->get();
```

إذا كانت لديك نسخة من منشئ الاستعلامات وتريد إضافة عمود إلى جملة select الموجودة فيها، فيمكنك استخدام التابع `addSelect`:

```php
$query = DB::table('users')->select('name');

$users = $query->addSelect('age')->get();
```

<a name="raw-expressions"></a>
## التعبيرات الخام

قد تحتاج أحيانًا إلى إدراج أي سلسلة نصية تريدها في استعلام. لإنشاء تعبير نصي خام (raw expression)، يمكنك استخدام التابع `raw` الذي توفّره الواجهة الساكنة `DB`:

```php
$users = DB::table('users')
    ->select(DB::raw('count(*) as user_count, status'))
    ->where('status', '<>', 1)
    ->groupBy('status')
    ->get();
```

> [!WARNING]
> تُحقن العبارات الخام في الاستعلام كسلاسل نصية، لذا ينبغي لك توخّي أقصى درجات الحذر لتجنب إنشاء ثغرات حقن SQL.

<a name="raw-methods"></a>
### التوابع الخام

بدلًا من استخدام التابع `DB::raw`، يمكنك أيضًا استخدام التوابع التالية لإدراج تعبير خام في أجزاء مختلفة من استعلامك. **تذكّر أن Laravel لا يستطيع ضمان حماية أي استعلام يستخدم تعبيرات خام من ثغرات حقن SQL.**

<a name="selectraw"></a>
#### `selectRaw`

يمكن استخدام التابع `selectRaw` بدلًا من `addSelect(DB::raw(/* ... */))`. يقبل هذا التابع مصفوفة اختيارية من القيم المربوطة وسيطًا ثانيًا:

```php
$orders = DB::table('orders')
    ->selectRaw('price * ? as price_with_tax', [1.0825])
    ->get();
```

<a name="whereraw-orwhereraw"></a>
#### `whereRaw / orWhereRaw`

يمكن استخدام التابعين `whereRaw` و`orWhereRaw` لحقن جملة «where» خام في استعلامك. يقبل هذان التابعان مصفوفة اختيارية من القيم المربوطة وسيطًا ثانيًا:

```php
$orders = DB::table('orders')
    ->whereRaw('price > IF(state = "TX", ?, 100)', [200])
    ->get();
```

<a name="havingraw-orhavingraw"></a>
#### `havingRaw / orHavingRaw`

يمكن استخدام التابعين `havingRaw` و`orHavingRaw` لتمرير سلسلة نصية خام كقيمة لجملة «having». يقبل هذان التابعان مصفوفة اختيارية من القيم المربوطة وسيطًا ثانيًا:

```php
$orders = DB::table('orders')
    ->select('department', DB::raw('SUM(price) as total_sales'))
    ->groupBy('department')
    ->havingRaw('SUM(price) > ?', [2500])
    ->get();
```

<a name="orderbyraw"></a>
#### `orderByRaw`

يمكن استخدام التابع `orderByRaw` لتمرير سلسلة نصية خام كقيمة لجملة «order by»:

```php
$orders = DB::table('orders')
    ->orderByRaw('updated_at - created_at DESC')
    ->get();
```

<a name="groupbyraw"></a>
#### `groupByRaw`

يمكن استخدام التابع `groupByRaw` لتمرير سلسلة نصية خام كقيمة لجملة `group by`:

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

يمكن استخدام منشئ الاستعلامات أيضًا لإضافة جمل الوصل (join) إلى استعلاماتك. لإجراء «وصل داخلي» (inner join) أساسي، يمكنك استخدام التابع `join` على نسخة من منشئ الاستعلامات. الوسيط الأول الذي يُمرَّر إلى التابع `join` هو اسم الجدول الذي تحتاج إلى الوصل معه، بينما تحدد الوسائط المتبقية قيود الأعمدة للوصل. ويمكنك حتى وصل عدة جداول في استعلام واحد:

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

إذا أردت إجراء «وصل أيسر» (left join) أو «وصل أيمن» (right join) بدلًا من «الوصل الداخلي»، فاستخدم التابع `leftJoin` أو `rightJoin`. لهذين التابعين التوقيع نفسه الخاص بالتابع `join`:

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

يمكنك استخدام التابع `crossJoin` لإجراء «وصل متقاطع» (cross join). يولّد الوصل المتقاطع جداءً ديكارتيًا بين الجدول الأول والجدول الموصول به:

```php
$sizes = DB::table('sizes')
    ->crossJoin('colors')
    ->get();
```

<a name="advanced-join-clauses"></a>
#### جمل الوصل المتقدمة

يمكنك أيضًا تحديد جمل وصل أكثر تقدمًا. للبدء، مرّر دالة مغلقة وسيطًا ثانيًا إلى التابع `join`. ستستقبل الدالة المغلقة نسخة من `Illuminate\Database\Query\JoinClause` تتيح لك تحديد قيود على جملة «join»:

```php
DB::table('users')
    ->join('contacts', function (JoinClause $join) {
        $join->on('users.id', '=', 'contacts.user_id')->orOn(/* ... */);
    })
    ->get();
```

إذا أردت استخدام جملة «where» في وصلاتك، فيمكنك استخدام التابعين `where` و`orWhere` اللذين توفّرهما نسخة `JoinClause`. وبدلًا من مقارنة عمودين، يقارن هذان التابعان العمود بقيمة:

```php
DB::table('users')
    ->join('contacts', function (JoinClause $join) {
        $join->on('users.id', '=', 'contacts.user_id')
            ->where('contacts.user_id', '>', 5);
    })
    ->get();
```

<a name="subquery-joins"></a>
#### وصلات الاستعلامات الفرعية

يمكنك استخدام التوابع `joinSub` و`leftJoinSub` و`rightJoinSub` لوصل استعلام باستعلام فرعي (subquery). يستقبل كل من هذه التوابع ثلاثة وسائط: الاستعلام الفرعي، والاسم المستعار لجدوله (alias)، ودالة مغلقة تعرّف الأعمدة ذات الصلة. في هذا المثال، سنجلب مجموعة من المستخدمين حيث يحتوي سجل كل مستخدم أيضًا على الطابع الزمني `created_at` لأحدث مقالة منشورة في مدونة المستخدم:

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

يمكنك استخدام التابعين `joinLateral` و`leftJoinLateral` لإجراء «وصل جانبي» مع استعلام فرعي. يستقبل كل من هذين التابعين وسيطين: الاستعلام الفرعي والاسم المستعار لجدوله. ينبغي تحديد شرط (أو شروط) الوصل داخل جملة `where` في الاستعلام الفرعي المعطى. تُقيَّم الوصلات الجانبية لكل صف ويمكنها الإشارة إلى أعمدة خارج الاستعلام الفرعي.

في هذا المثال، سنجلب مجموعة من المستخدمين مع أحدث ثلاث مقالات في مدونة كل مستخدم. يمكن أن ينتج كل مستخدم حتى ثلاثة صفوف في مجموعة النتائج: صف لكل واحدة من أحدث مقالاته. ويُحدَّد شرط الوصل بجملة `whereColumn` داخل الاستعلام الفرعي، تشير إلى صف المستخدم الحالي:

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

يوفّر منشئ الاستعلامات أيضًا تابعًا مريحًا لإجراء «اتحاد» (union) بين استعلامين أو أكثر. فعلى سبيل المثال، يمكنك إنشاء استعلام أولي ثم استخدام التابع `union` لضمّه إلى استعلامات أخرى:

```php
use Illuminate\Support\Facades\DB;

$usersWithoutFirstName = DB::table('users')
    ->whereNull('first_name');

$users = DB::table('users')
    ->whereNull('last_name')
    ->union($usersWithoutFirstName)
    ->get();
```

إضافة إلى التابع `union`، يوفّر منشئ الاستعلامات التابع `unionAll`. لا تُزال النتائج المكررة من الاستعلامات التي تُدمج باستخدام التابع `unionAll`. وللتابع `unionAll` توقيع التابع `union` نفسه.

<a name="basic-where-clauses"></a>
## جمل Where الأساسية

<a name="where-clauses"></a>
### جمل Where

يمكنك استخدام التابع `where` في منشئ الاستعلامات لإضافة جمل «where» إلى الاستعلام. يتطلب أبسط استدعاء للتابع `where` ثلاثة وسائط. الوسيط الأول هو اسم العمود. والوسيط الثاني معامل مقارنة (operator) يمكن أن يكون أيًّا من المعاملات التي تدعمها قاعدة البيانات. والوسيط الثالث هو القيمة التي تُقارَن بقيمة العمود.

فعلى سبيل المثال، يجلب الاستعلام التالي المستخدمين الذين قيمة العمود `votes` لديهم تساوي `100` وقيمة العمود `age` أكبر من `35`:

```php
$users = DB::table('users')
    ->where('votes', '=', 100)
    ->where('age', '>', 35)
    ->get();
```

للتيسير، إذا أردت التحقق من أن قيمة عمود ما تساوي (`=`) قيمة معطاة، فيمكنك تمرير القيمة وسيطًا ثانيًا إلى التابع `where`. وسيفترض Laravel أنك تريد استخدام معامل المقارنة `=`:

```php
$users = DB::table('users')->where('votes', 100)->get();
```

يمكنك أيضًا تمرير مصفوفة ترابطية إلى التابع `where` للاستعلام بسرعة عن عدة أعمدة:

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

يمكنك أيضًا تمرير مصفوفة من الشروط إلى الدالة `where`. ينبغي أن يكون كل عنصر في المصفوفة مصفوفة تحتوي على الوسائط الثلاثة التي تُمرَّر عادةً إلى التابع `where`:

```php
$users = DB::table('users')->where([
    ['status', '=', '1'],
    ['subscribed', '<>', '1'],
])->get();
```

> [!WARNING]
> لا تدعم PDO ربط أسماء الأعمدة. لذلك لا ينبغي أبدًا أن تسمح لمدخلات المستخدم بتحديد أسماء الأعمدة التي تشير إليها استعلاماتك، بما في ذلك أعمدة «order by».

> [!WARNING]
> تحوّل MySQL وMariaDB السلاسل النصية إلى أعداد صحيحة تلقائيًا عند مقارنة السلاسل بالأعداد. وفي هذه العملية، تتحول السلاسل غير الرقمية إلى `0`، مما قد يؤدي إلى نتائج غير متوقعة. فمثلًا، إذا كان في جدولك عمود `secret` بقيمة `aaa` ونفّذت `User::where('secret', 0)`، فسيُرجَع ذلك الصف. ولتجنب ذلك، تأكد من تحويل جميع القيم إلى أنواعها المناسبة قبل استخدامها في الاستعلامات.

<a name="or-where-clauses"></a>
### جمل Or Where

عند تسلسل استدعاءات التابع `where` في منشئ الاستعلامات، تُربط جمل «where» معًا باستخدام معامل العملية `and`. لكن يمكنك استخدام التابع `orWhere` لربط جملة بالاستعلام باستخدام معامل العملية `or`. يقبل التابع `orWhere` الوسائط نفسها التي يقبلها التابع `where`:

```php
$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhere('name', 'John')
    ->get();
```

إذا احتجت إلى تجميع شرط «or» بين قوسين، فيمكنك تمرير دالة مغلقة وسيطًا أول إلى التابع `orWhere`:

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
> ينبغي لك دائمًا تجميع استدعاءات `orWhere` لتجنب سلوك غير متوقع عند تطبيق النطاقات العامة (global scopes).

<a name="where-not-clauses"></a>
### جمل Where Not

يمكن استخدام التابعين `whereNot` و`orWhereNot` لنفي مجموعة معينة من قيود الاستعلام. فعلى سبيل المثال، يستبعد الاستعلام التالي المنتجات المعروضة للتصفية أو التي يقل سعرها عن عشرة:

```php
$products = DB::table('products')
    ->whereNot(function (Builder $query) {
        $query->where('clearance', true)
            ->orWhere('price', '<', 10);
        })
    ->get();
```

يقبل التابعان `whereNot` و`orWhereNot` أيضًا عمودًا وعاملًا وقيمة:

```php
$users = DB::table('users')
    ->whereNot('email', '=', $email)
    ->get();
```

<a name="where-any-all-none-clauses"></a>
### جمل Where Any / All / None

قد تحتاج أحيانًا إلى تطبيق قيود الاستعلام نفسها على عدة أعمدة. فمثلًا، قد ترغب في جلب جميع السجلات التي يطابق فيها أي عمود في قائمة معينة قيمةً معطاة باستخدام `LIKE`. يمكنك تحقيق ذلك باستخدام التابع `whereAny`:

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

سينتج الاستعلام أعلاه صيغة SQL التالية:

```sql
SELECT *
FROM users
WHERE active = true AND (
    name LIKE 'Example%' OR
    email LIKE 'Example%' OR
    phone LIKE 'Example%'
)
```

وبالمثل، يمكن استخدام التابع `whereAll` لجلب السجلات التي تطابق فيها جميع الأعمدة المعطاة قيدًا معينًا:

```php
$posts = DB::table('posts')
    ->where('published', true)
    ->whereAll([
        'title',
        'content',
    ], 'like', '%Laravel%')
    ->get();
```

سينتج الاستعلام أعلاه صيغة SQL التالية:

```sql
SELECT *
FROM posts
WHERE published = true AND (
    title LIKE '%Laravel%' AND
    content LIKE '%Laravel%'
)
```

يمكن استخدام التابع `whereNone` لجلب السجلات التي لا يطابق فيها أي من الأعمدة المعطاة قيدًا معينًا:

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

سينتج الاستعلام أعلاه صيغة SQL التالية:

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
### جمل Where الخاصة بـJSON

يدعم Laravel أيضًا الاستعلام عن أعمدة من نوع JSON في قواعد البيانات التي توفّر دعمًا لهذا النوع. ويشمل ذلك حاليًا MariaDB 10.3+ وMySQL 8.0+ وPostgreSQL 12.0+ وSQL Server 2017+ وSQLite 3.39.0+. للاستعلام عن عمود JSON، استخدم معامل العملية `->`:

```php
$users = DB::table('users')
    ->where('preferences->dining->meal', 'salad')
    ->get();

$users = DB::table('users')
    ->whereIn('preferences->dining->meal', ['pasta', 'salad', 'sandwiches'])
    ->get();
```

يمكنك استخدام التابعين `whereJsonContains` و`whereJsonDoesntContain` للاستعلام عن مصفوفات JSON:

```php
$users = DB::table('users')
    ->whereJsonContains('options->languages', 'en')
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContain('options->languages', 'en')
    ->get();
```

إذا كان تطبيقك يستخدم قواعد بيانات MariaDB أو MySQL أو PostgreSQL، فيمكنك تمرير مصفوفة من القيم إلى التابعين `whereJsonContains` و`whereJsonDoesntContain`:

```php
$users = DB::table('users')
    ->whereJsonContains('options->languages', ['en', 'de'])
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContain('options->languages', ['en', 'de'])
    ->get();
```

إضافة إلى ذلك، يمكنك استخدام التابع `whereJsonContainsKey` أو `whereJsonDoesntContainKey` لجلب النتائج التي تتضمن مفتاح JSON معيّنًا أو لا تتضمنه:

```php
$users = DB::table('users')
    ->whereJsonContainsKey('preferences->dietary_requirements')
    ->get();

$users = DB::table('users')
    ->whereJsonDoesntContainKey('preferences->dietary_requirements')
    ->get();
```

وأخيرًا، يمكنك استخدام التابع `whereJsonLength` للاستعلام عن مصفوفات JSON بحسب طولها:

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

يتيح لك التابع `whereLike` إضافة جمل «LIKE» إلى استعلامك لمطابقة الأنماط. توفّر هذه التوابع طريقة مستقلة عن نوع قاعدة البيانات لإجراء استعلامات مطابقة النصوص، مع إمكانية تفعيل حساسية حالة الأحرف أو تعطيلها. افتراضيًا، لا تراعي مطابقة النصوص حالة الأحرف:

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

يتيح لك التابع `orWhereLike` إضافة جملة «or» بشرط LIKE:

```php
$users = DB::table('users')
    ->where('votes', '>', 100)
    ->orWhereLike('name', '%John%')
    ->get();
```

يتيح لك التابع `whereNotLike` إضافة جمل «NOT LIKE» إلى استعلامك:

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

يتحقق التابع `whereIn` من أن قيمة العمود المعطى موجودة ضمن المصفوفة المعطاة:

```php
$users = DB::table('users')
    ->whereIn('id', [1, 2, 3])
    ->get();
```

يتحقق التابع `whereNotIn` من أن قيمة العمود المعطى غير موجودة في المصفوفة المعطاة:

```php
$users = DB::table('users')
    ->whereNotIn('id', [1, 2, 3])
    ->get();
```

يمكنك أيضًا تمرير كائن استعلام وسيطًا ثانيًا إلى التابع `whereIn`:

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
> إذا كنت تضيف مصفوفة كبيرة من القيم الصحيحة المربوطة إلى استعلامك، فيمكن استخدام التابع `whereIntegerInRaw` أو `whereIntegerNotInRaw` لتقليل استهلاك الذاكرة بدرجة كبيرة.

**whereBetween / orWhereBetween**

يتحقق التابع `whereBetween` من أن قيمة العمود تقع بين قيمتين:

```php
$users = DB::table('users')
    ->whereBetween('votes', [1, 100])
    ->get();
```

**whereNotBetween / orWhereNotBetween**

يتحقق التابع `whereNotBetween` من أن قيمة العمود تقع خارج نطاق قيمتين:

```php
$users = DB::table('users')
    ->whereNotBetween('votes', [1, 100])
    ->get();
```

**whereBetweenColumns / whereNotBetweenColumns / orWhereBetweenColumns / orWhereNotBetweenColumns**

يتحقق التابع `whereBetweenColumns` من أن قيمة العمود تقع بين قيمتي عمودين في صف الجدول نفسه:

```php
$patients = DB::table('patients')
    ->whereBetweenColumns('weight', ['minimum_allowed_weight', 'maximum_allowed_weight'])
    ->get();
```

يتحقق التابع `whereNotBetweenColumns` من أن قيمة العمود تقع خارج نطاق قيمتي عمودين في صف الجدول نفسه:

```php
$patients = DB::table('patients')
    ->whereNotBetweenColumns('weight', ['minimum_allowed_weight', 'maximum_allowed_weight'])
    ->get();
```

**whereValueBetween / whereValueNotBetween / orWhereValueBetween / orWhereValueNotBetween**

يتحقق التابع `whereValueBetween` من أن قيمة معطاة تقع بين قيمتي عمودين من النوع نفسه في صف الجدول نفسه:

```php
$products = DB::table('products')
    ->whereValueBetween(100, ['min_price', 'max_price'])
    ->get();
```

يتحقق التابع `whereValueNotBetween` من أن قيمة ما تقع خارج نطاق قيمتي عمودين في صف الجدول نفسه:

```php
$products = DB::table('products')
    ->whereValueNotBetween(100, ['min_price', 'max_price'])
    ->get();
```

**whereNull / whereNotNull / orWhereNull / orWhereNotNull**

يتحقق التابع `whereNull` من أن قيمة العمود المعطى هي `NULL`:

```php
$users = DB::table('users')
    ->whereNull('updated_at')
    ->get();
```

يتحقق التابع `whereNotNull` من أن قيمة العمود ليست `NULL`:

```php
$users = DB::table('users')
    ->whereNotNull('updated_at')
    ->get();
```

**whereNullSafeEquals / orWhereNullSafeEquals**

يمكن استخدام التابعين `whereNullSafeEquals` و`orWhereNullSafeEquals` لمقارنة قيمة عمود بقيمة معطاة مع اعتبار قيمتين `NULL` متساويتين:

```php
$lastLoginIp = $request->input('last_login_ip');

$users = DB::table('users')
    ->whereNullSafeEquals('last_login_ip', $lastLoginIp)
    ->get();
```

**whereDate / whereMonth / whereDay / whereYear / whereTime**

يمكن استخدام التابع `whereDate` لمقارنة قيمة عمود بتاريخ:

```php
$users = DB::table('users')
    ->whereDate('created_at', '2016-12-31')
    ->get();
```

يمكن استخدام التابع `whereMonth` لمقارنة قيمة عمود بشهر معيّن:

```php
$users = DB::table('users')
    ->whereMonth('created_at', '12')
    ->get();
```

يمكن استخدام التابع `whereDay` لمقارنة قيمة عمود بيوم معيّن من الشهر:

```php
$users = DB::table('users')
    ->whereDay('created_at', '31')
    ->get();
```

يمكن استخدام التابع `whereYear` لمقارنة قيمة عمود بسنة معيّنة:

```php
$users = DB::table('users')
    ->whereYear('created_at', '2016')
    ->get();
```

يمكن استخدام التابع `whereTime` لمقارنة قيمة عمود بوقت معيّن:

```php
$users = DB::table('users')
    ->whereTime('created_at', '=', '11:20:45')
    ->get();
```

**wherePast / whereFuture / whereToday / whereBeforeToday / whereAfterToday**

يمكن استخدام التابعين `wherePast` و`whereFuture` لمعرفة ما إذا كانت قيمة العمود في الماضي أو في المستقبل:

```php
$invoices = DB::table('invoices')
    ->wherePast('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereFuture('due_at')
    ->get();
```

يمكن استخدام التابعين `whereNowOrPast` و`whereNowOrFuture` لمعرفة ما إذا كانت قيمة العمود في الماضي أو في المستقبل، مع شمول التاريخ والوقت الحاليين:

```php
$invoices = DB::table('invoices')
    ->whereNowOrPast('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereNowOrFuture('due_at')
    ->get();
```

يمكن استخدام التوابع `whereToday` و`whereBeforeToday` و`whereAfterToday` لمعرفة ما إذا كانت قيمة العمود هي اليوم أو قبل اليوم أو بعد اليوم، على التوالي:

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

وبالمثل، يمكن استخدام التابعين `whereTodayOrBefore` و`whereTodayOrAfter` لمعرفة ما إذا كانت قيمة العمود قبل اليوم أو بعد اليوم، مع شمول تاريخ اليوم:

```php
$invoices = DB::table('invoices')
    ->whereTodayOrBefore('due_at')
    ->get();

$invoices = DB::table('invoices')
    ->whereTodayOrAfter('due_at')
    ->get();
```

**whereColumn / orWhereColumn**

يمكن استخدام التابع `whereColumn` للتحقق من تساوي عمودين:

```php
$users = DB::table('users')
    ->whereColumn('first_name', 'last_name')
    ->get();
```

يمكنك أيضًا تمرير معامل مقارنة إلى التابع `whereColumn`:

```php
$users = DB::table('users')
    ->whereColumn('updated_at', '>', 'created_at')
    ->get();
```

يمكنك أيضًا تمرير مصفوفة من مقارنات الأعمدة إلى التابع `whereColumn`. ستُربط هذه الشروط باستخدام معامل العملية `and`:

```php
$users = DB::table('users')
    ->whereColumn([
        ['first_name', '=', 'last_name'],
        ['updated_at', '>', 'created_at'],
    ])->get();
```

<a name="logical-grouping"></a>
### التجميع المنطقي

قد تحتاج أحيانًا إلى تجميع عدة جمل «where» بين قوسين لتحقيق التجميع المنطقي المطلوب لاستعلامك. بل ينبغي عمومًا أن تجمّع دائمًا استدعاءات التابع `orWhere` بين قوسين لتجنب سلوك غير متوقع للاستعلام. ولتحقيق ذلك، يمكنك تمرير دالة مغلقة إلى التابع `where`:

```php
$users = DB::table('users')
    ->where('name', '=', 'John')
    ->where(function (Builder $query) {
        $query->where('votes', '>', 100)
            ->orWhere('title', '=', 'Admin');
    })
    ->get();
```

كما ترى، فإن تمرير دالة مغلقة إلى التابع `where` يوجّه منشئ الاستعلامات إلى بدء مجموعة قيود. ستستقبل الدالة المغلقة نسخة من منشئ الاستعلامات يمكنك استخدامها لتحديد القيود التي ينبغي أن تكون داخل مجموعة الأقواس. سينتج المثال أعلاه صيغة SQL التالية:

```sql
select * from users where name = 'John' and (votes > 100 or title = 'Admin')
```

> [!WARNING]
> ينبغي لك دائمًا تجميع استدعاءات `orWhere` لتجنب سلوك غير متوقع عند تطبيق النطاقات العامة (global scopes).

<a name="advanced-where-clauses"></a>
## جمل Where المتقدمة

<a name="where-exists-clauses"></a>
### جمل Where Exists

يتيح لك التابع `whereExists` كتابة جمل SQL من نوع «where exists». يقبل التابع `whereExists` دالة مغلقة تستقبل نسخة من منشئ الاستعلامات، مما يتيح لك تعريف الاستعلام الذي ينبغي وضعه داخل جملة «exists»:

```php
$users = DB::table('users')
    ->whereExists(function (Builder $query) {
        $query->select(DB::raw(1))
            ->from('orders')
            ->whereColumn('orders.user_id', 'users.id');
    })
    ->get();
```

وبدلًا من ذلك، يمكنك تمرير كائن استعلام إلى التابع `whereExists` بدلًا من دالة مغلقة:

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
### جمل Where للاستعلامات الفرعية

قد تحتاج أحيانًا إلى بناء جملة «where» تقارن نتائج استعلام فرعي بقيمة معطاة. يمكنك تحقيق ذلك بتمرير دالة مغلقة وقيمة إلى التابع `where`. فعلى سبيل المثال، سيجلب الاستعلام التالي جميع المستخدمين الذين لديهم «عضوية» حديثة من نوع معيّن:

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

أو قد تحتاج إلى بناء جملة «where» تقارن عمودًا بنتائج استعلام فرعي. يمكنك تحقيق ذلك بتمرير عمود ومعامل مقارنة ودالة مغلقة إلى التابع `where`. فعلى سبيل المثال، سيجلب الاستعلام التالي جميع سجلات الدخل التي يقل مبلغها عن المتوسط:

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

يمكن استخدام التابعين `whereFullText` و`orWhereFullText` لإضافة جمل «where» للنص الكامل إلى استعلام، للأعمدة التي لها [فهارس نص كامل](/docs/{{version}}/migrations#available-index-types). يحوّل Laravel هذه التوابع إلى صيغة SQL المناسبة لنظام قاعدة البيانات المستخدَم. فعلى سبيل المثال، ستُولَّد جملة `MATCH AGAINST` للتطبيقات التي تستخدم MariaDB أو MySQL:

```php
$users = DB::table('users')
    ->whereFullText('bio', 'web developer')
    ->get();
```

<a name="vector-similarity-clauses"></a>
### جمل التشابه المتجهي

> [!NOTE]
> جمل التشابه المتجهي مدعومة حاليًا في اتصالات PostgreSQL التي تستخدم الامتداد `pgvector` وفي MariaDB 11.7 أو أحدث. لمعرفة كيفية تعريف أعمدة المتجهات وفهارسها، راجع [توثيق التهجيرات](/docs/{{version}}/migrations#available-column-types).

يصفّي التابع `whereVectorSimilarTo` النتائج بحسب تشابه جيب التمام مع متجه معطى، ويرتّب النتائج بحسب الصلة. ينبغي أن يكون حدّ `minSimilarity` قيمة بين `0.0` و`1.0`، حيث تعني `1.0` التطابق التام:

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

عند تمرير سلسلة نصية عادية وسيطًا للمتجه، سيولّد Laravel التضمينات (embeddings) لها تلقائيًا باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk#embeddings):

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

وإذا احتجت إلى تحكم أكبر، فيمكنك استخدام التوابع `selectVectorDistance` و`whereVectorDistanceLessThan` و`orderByVectorDistance` بشكل مستقل:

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
#### التابع `orderBy`

يتيح لك التابع `orderBy` ترتيب نتائج الاستعلام بحسب عمود معيّن. ينبغي أن يكون الوسيط الأول الذي يقبله التابع `orderBy` هو العمود الذي تريد الترتيب بحسبه، بينما يحدد الوسيط الثاني اتجاه الترتيب ويمكن أن يكون `asc` أو `desc`:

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

اتجاه الترتيب اختياري، وهو تصاعدي افتراضيًا. وإذا أردت الترتيب تنازليًا، فيمكنك تحديد المعامل الثاني للتابع `orderBy`، أو استخدام `orderByDesc` ببساطة:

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
#### التابعان `latest` و`oldest`

يتيح لك التابعان `latest` و`oldest` ترتيب النتائج بحسب التاريخ بسهولة. افتراضيًا، تُرتَّب النتيجة بحسب العمود `created_at` في الجدول. أو يمكنك تمرير اسم العمود الذي تريد الترتيب بحسبه:

```php
$user = DB::table('users')
    ->latest()
    ->first();
```

<a name="sequence-ordering"></a>
#### الترتيب بحسب تسلسل

يتيح لك التابع `inOrderOf` ترتيب نتائج الاستعلام باستخدام تسلسل من القيم، مثل السلاسل النصية أو التعدادات (enums):

```php
$orders = DB::table('orders')
    ->inOrderOf('status', [OrderStatus::Shipped, OrderStatus::Delivered, OrderStatus::Cancelled])
    ->get();
```

<a name="random-ordering"></a>
#### الترتيب العشوائي

يمكن استخدام التابع `inRandomOrder` لترتيب نتائج الاستعلام عشوائيًا. فعلى سبيل المثال، يمكنك استخدام هذا التابع لجلب مستخدم عشوائي:

```php
$randomUser = DB::table('users')
    ->inRandomOrder()
    ->first();
```

<a name="removing-existing-orderings"></a>
#### إزالة الترتيبات الموجودة

يزيل التابع `reorder` جميع جمل «order by» التي طُبّقت سابقًا على الاستعلام:

```php
$query = DB::table('users')->orderBy('name');

$unorderedUsers = $query->reorder()->get();
```

يمكنك تمرير عمود واتجاه عند استدعاء التابع `reorder` لإزالة جميع جمل «order by» الموجودة وتطبيق ترتيب جديد كليًا على الاستعلام:

```php
$query = DB::table('users')->orderBy('name');

$usersOrderedByEmail = $query->reorder('email', 'desc')->get();
```

للتيسير، يمكنك استخدام التابع `reorderDesc` لإعادة ترتيب نتائج الاستعلام تنازليًا:

```php
$query = DB::table('users')->orderBy('name');

$usersOrderedByEmail = $query->reorderDesc('email')->get();
```

<a name="grouping"></a>
### التجميع

<a name="groupby-having"></a>
#### التابعان `groupBy` و`having`

كما قد تتوقع، يمكن استخدام التابعين `groupBy` و`having` لتجميع نتائج الاستعلام. ويشبه توقيع التابع `having` توقيع التابع `where`:

```php
$users = DB::table('users')
    ->groupBy('account_id')
    ->having('account_id', '>', 100)
    ->get();
```

يمكنك استخدام التابع `havingBetween` لتصفية النتائج ضمن نطاق معيّن:

```php
$report = DB::table('orders')
    ->selectRaw('count(id) as number_of_orders, customer_id')
    ->groupBy('customer_id')
    ->havingBetween('number_of_orders', [5, 15])
    ->get();
```

يمكنك تمرير عدة وسائط إلى التابع `groupBy` للتجميع بحسب عدة أعمدة:

```php
$users = DB::table('users')
    ->groupBy('first_name', 'status')
    ->having('account_id', '>', 100)
    ->get();
```

لبناء عبارات `having` أكثر تقدمًا، راجع التابع [havingRaw](#raw-methods).

<a name="limit-and-offset"></a>
### الحد والإزاحة

يمكنك استخدام التابعين `limit` و`offset` للحد من عدد النتائج المُرجعة من الاستعلام أو لتخطي عدد معيّن من النتائج فيه:

```php
$users = DB::table('users')
    ->offset(10)
    ->limit(5)
    ->get();
```

<a name="conditional-clauses"></a>
## الجمل الشرطية

قد ترغب أحيانًا في أن تُطبَّق جمل معينة على الاستعلام بناءً على شرط آخر. فمثلًا، قد ترغب في تطبيق عبارة `where` فقط إذا كانت قيمة مُدخلة معينة موجودة في طلب HTTP الوارد. يمكنك تحقيق ذلك باستخدام التابع `when`:

```php
$role = $request->input('role');

$users = DB::table('users')
    ->when($role, function (Builder $query, string $role) {
        $query->where('role_id', $role);
    })
    ->get();
```

لا ينفّذ التابع `when` الدالة المغلقة المعطاة إلا عندما يكون الوسيط الأول `true`. وإذا كان الوسيط الأول `false`، فلن تُنفَّذ الدالة المغلقة. لذا، في المثال أعلاه، لن تُستدعى الدالة المغلقة الممرَّرة إلى التابع `when` إلا إذا كان الحقل `role` موجودًا في الطلب الوارد وكانت قيمته المنطقية `true`.

يمكنك تمرير دالة مغلقة أخرى وسيطًا ثالثًا إلى التابع `when`. لن تُنفَّذ هذه الدالة المغلقة إلا إذا كانت القيمة المنطقية للوسيط الأول `false`. ولتوضيح كيفية استخدام هذه الميزة، سنستخدمها لضبط الترتيب الافتراضي لاستعلام:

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

يوفّر منشئ الاستعلامات أيضًا التابع `insert` الذي يمكن استخدامه لإدراج سجلات في جدول قاعدة البيانات. يقبل التابع `insert` مصفوفة من أسماء الأعمدة وقيمها:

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

سيتجاهل التابع `insertOrIgnore` الأخطاء أثناء إدراج السجلات في قاعدة البيانات. وعند استخدام هذا التابع، ينبغي أن تدرك أن أخطاء السجلات المكررة ستُتجاهل، وقد تُتجاهل أنواع أخرى من الأخطاء أيضًا بحسب محرك قاعدة البيانات. فمثلًا، سيتجاوز `insertOrIgnore` [الوضع الصارم في MySQL](https://dev.mysql.com/doc/refman/en/sql-mode.html#ignore-effect-on-execution):

```php
DB::table('users')->insertOrIgnore([
    ['id' => 1, 'email' => 'sisko@example.com'],
    ['id' => 2, 'email' => 'archer@example.com'],
]);
```

سيُدرج التابع `insertUsing` سجلات جديدة في الجدول مع استخدام استعلام فرعي لتحديد البيانات التي ينبغي إدراجها:

```php
DB::table('pruned_users')->insertUsing([
    'id', 'name', 'email', 'email_verified_at'
], DB::table('users')->select(
    'id', 'name', 'email', 'email_verified_at'
)->where('updated_at', '<=', now()->minus(months: 1)));
```

<a name="auto-incrementing-ids"></a>
#### المعرّفات ذاتية الزيادة

إذا كان للجدول معرّف (id) ذاتي الزيادة، فاستخدم التابع `insertGetId` لإدراج سجل ثم جلب المعرّف:

```php
$id = DB::table('users')->insertGetId(
    ['email' => 'john@example.com', 'votes' => 0]
);
```

> [!WARNING]
> عند استخدام PostgreSQL، يتوقع التابع `insertGetId` أن يكون اسم العمود ذاتي الزيادة `id`. وإذا أردت جلب المعرّف من «تسلسل» (sequence) مختلف، فيمكنك تمرير اسم العمود معاملًا ثانيًا إلى التابع `insertGetId`.

<a name="upserts"></a>
### الإدراج أو التحديث (Upserts)

يُدرج التابع `upsert` السجلات غير الموجودة ويحدّث السجلات الموجودة بالفعل بقيم جديدة يمكنك تحديدها. يتألف الوسيط الأول للتابع من القيم المراد إدراجها أو تحديثها، بينما يسرد الوسيط الثاني العمود (أو الأعمدة) التي تحدّد السجلات بشكل فريد في الجدول المعني. أما الوسيط الثالث والأخير فهو مصفوفة بالأعمدة التي ينبغي تحديثها إذا كان هناك سجل مطابق موجود بالفعل في قاعدة البيانات:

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
> تتطلب جميع قواعد البيانات، باستثناء SQL Server، أن يكون للأعمدة في الوسيط الثاني للتابع `upsert` فهرس «أساسي» (primary) أو «فريد» (unique). إضافة إلى ذلك، تتجاهل مشغّلات قواعد بيانات MariaDB وMySQL الوسيط الثاني للتابع `upsert` وتستخدم دائمًا الفهارس «الأساسية» و«الفريدة» في الجدول لاكتشاف السجلات الموجودة.

<a name="update-statements"></a>
## جمل Update

إضافة إلى إدراج السجلات في قاعدة البيانات، يمكن لمنشئ الاستعلامات أيضًا تحديث السجلات الموجودة باستخدام التابع `update`. يقبل التابع `update`، مثل التابع `insert`، مصفوفة من أزواج الأعمدة والقيم تحدد الأعمدة المراد تحديثها. ويُرجع التابع `update` عدد الصفوف المتأثرة. ويمكنك تقييد استعلام `update` باستخدام جمل `where`:

```php
$affected = DB::table('users')
    ->where('id', 1)
    ->update(['votes' => 1]);
```

<a name="update-or-insert"></a>
#### التحديث أو الإدراج

قد ترغب أحيانًا في تحديث سجل موجود في قاعدة البيانات أو إنشائه إذا لم يوجد سجل مطابق. في هذه الحالة، يمكن استخدام التابع `updateOrInsert`. يقبل التابع `updateOrInsert` وسيطين: مصفوفة من الشروط التي يُبحث بها عن السجل، ومصفوفة من أزواج الأعمدة والقيم تحدد الأعمدة المراد تحديثها.

سيحاول التابع `updateOrInsert` إيجاد سجل مطابق في قاعدة البيانات باستخدام أزواج الأعمدة والقيم في الوسيط الأول. وإذا كان السجل موجودًا، فسيُحدَّث بالقيم الموجودة في الوسيط الثاني. وإذا تعذّر العثور عليه، فسيُدرج سجل جديد بالسمات المدمجة من الوسيطين معًا:

```php
DB::table('users')
    ->updateOrInsert(
        ['email' => 'john@example.com', 'name' => 'John'],
        ['votes' => '2']
    );
```

يمكنك تمرير دالة مغلقة إلى التابع `updateOrInsert` لتخصيص السمات التي تُحدَّث أو تُدرج في قاعدة البيانات بحسب وجود سجل مطابق:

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

عند تحديث عمود JSON، ينبغي لك استخدام صياغة `->` لتحديث المفتاح المناسب في كائن JSON. هذه العملية مدعومة في MariaDB 10.3+ وMySQL 5.7+ وPostgreSQL 9.5+:

```php
$affected = DB::table('users')
    ->where('id', 1)
    ->update(['options->enabled' => true]);
```

<a name="increment-and-decrement"></a>
### الزيادة والإنقاص

يوفّر منشئ الاستعلامات أيضًا توابع مريحة لزيادة قيمة عمود معيّن أو إنقاصها. يقبل كل من هذين التابعين وسيطًا واحدًا على الأقل: العمود المراد تعديله. ويمكن تمرير وسيط ثانٍ لتحديد المقدار الذي ينبغي زيادة العمود أو إنقاصه به:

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

إضافة إلى ذلك، يمكنك زيادة عدة أعمدة أو إنقاصها دفعة واحدة باستخدام التابعين `incrementEach` و`decrementEach`:

```php
DB::table('users')->incrementEach([
    'votes' => 5,
    'balance' => 100,
]);
```

<a name="delete-statements"></a>
## جمل Delete

يمكن استخدام التابع `delete` في منشئ الاستعلامات لحذف السجلات من الجدول. ويُرجع التابع `delete` عدد الصفوف المتأثرة. ويمكنك تقييد جمل `delete` بإضافة جمل «where» قبل استدعاء التابع `delete`:

```php
$deleted = DB::table('users')->delete();

$deleted = DB::table('users')->where('votes', '>', 100)->delete();
```

<a name="pessimistic-locking"></a>
## القفل التشاؤمي

يتضمن منشئ الاستعلامات أيضًا بضع دوال تساعدك على تحقيق «القفل التشاؤمي» (pessimistic locking) عند تنفيذ جمل `select`. لتنفيذ جملة مع «قفل مشترك» (shared lock)، يمكنك استدعاء التابع `sharedLock`. يمنع القفل المشترك تعديل الصفوف المحددة إلى أن تُعتمد معاملتك (transaction):

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->sharedLock()
    ->get();
```

أو يمكنك استخدام التابع `lockForUpdate`. يمنع قفل «for update» تعديل السجلات المحددة أو تحديدها بقفل مشترك آخر:

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->lockForUpdate()
    ->get();
```

عند استخدام PostgreSQL، يمكنك استخدام التابع `lockForNoKeyUpdate` للحصول على قفل «for no key update» الأضعف. لا يزال هذا القفل يمنع تعديل السجلات المحددة، لكنه لا يمنع الإدراج في جداول أخرى تشير مفاتيحها الأجنبية إلى تلك السجلات. وفي قواعد البيانات الأخرى، يتصرف هذا التابع مثل `lockForUpdate`:

```php
DB::table('users')
    ->where('votes', '>', 100)
    ->lockForNoKeyUpdate()
    ->get();
```

مع أنه ليس إلزاميًا، يُوصى بتغليف الأقفال التشاؤمية داخل [معاملة](/docs/{{version}}/database#database-transactions). يضمن ذلك بقاء البيانات المجلوبة دون تغيير في قاعدة البيانات إلى أن تكتمل العملية بأكملها. وفي حال الفشل، ستتراجع المعاملة عن أي تغييرات وتحرّر الأقفال تلقائيًا:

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
## مكونات الاستعلام القابلة لإعادة الاستخدام

إذا كان لديك منطق استعلام متكرر في أنحاء تطبيقك، فيمكنك استخراج هذا المنطق إلى كائنات قابلة لإعادة الاستخدام باستخدام التابعين `tap` و`pipe` في منشئ الاستعلامات. تخيّل أن لديك هذين الاستعلامين المختلفين في تطبيقك:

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

قد ترغب في استخراج تصفية الوجهة المشتركة بين الاستعلامين إلى كائن قابل لإعادة الاستخدام:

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

بعد ذلك، يمكنك استخدام التابع `tap` في منشئ الاستعلامات لتطبيق منطق الكائن على الاستعلام:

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
#### أنابيب الاستعلام

يُرجع التابع `tap` دائمًا منشئ الاستعلامات. وإذا أردت استخراج كائن ينفّذ الاستعلام ويُرجع قيمة أخرى، فيمكنك استخدام التابع `pipe` بدلًا من ذلك.

تأمّل كائن الاستعلام التالي الذي يحتوي على منطق [التقسيم إلى صفحات](/docs/{{version}}/pagination) المشترك المستخدم في أنحاء التطبيق. وعلى خلاف `DestinationFilter` الذي يطبّق شروطًا على الاستعلام، فإن الكائن `Paginate` ينفّذ الاستعلام ويُرجع نسخة من مقسِّم الصفحات (paginator):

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

باستخدام التابع `pipe` في منشئ الاستعلامات، يمكننا الاستفادة من هذا الكائن لتطبيق منطق التقسيم إلى صفحات المشترك:

```php
$flights = DB::table('flights')
    ->tap(new DestinationFilter($destination))
    ->pipe(new Paginate);
```

<a name="debugging"></a>
## تصحيح الأخطاء

يمكنك استخدام التابعين `dd` و`dump` أثناء بناء استعلام لعرض القيم المربوطة بالاستعلام وصيغة SQL الحالية. يعرض التابع `dd` معلومات التصحيح ثم يوقف تنفيذ الطلب. أما التابع `dump` فيعرض معلومات التصحيح لكنه يسمح بمواصلة تنفيذ الطلب:

```php
DB::table('users')->where('votes', '>', 100)->dd();

DB::table('users')->where('votes', '>', 100)->dump();
```

يمكن استدعاء التابعين `dumpRawSql` و`ddRawSql` على استعلام لعرض صيغة SQL الخاصة به مع وضع جميع القيم المربوطة في مواضعها الصحيحة:

```php
DB::table('users')->where('votes', '>', 100)->dumpRawSql();

DB::table('users')->where('votes', '>', 100)->ddRawSql();
```
