# قاعدة البيانات: الـ pagination

- [مقدمة](#introduction)
- [الاستخدام الأساسي](#basic-usage)
    - [تقسيم نتائج الـ query builder إلى صفحات](#paginating-query-builder-results)
    - [تقسيم نتائج Eloquent إلى صفحات](#paginating-eloquent-results)
    - [الـ cursor pagination](#cursor-pagination)
    - [إنشاء paginator يدويًا](#manually-creating-a-paginator)
    - [تخصيص روابط URL للـ pagination](#customizing-pagination-urls)
- [عرض نتائج الـ pagination](#displaying-pagination-results)
    - [ضبط نافذة روابط الـ pagination](#adjusting-the-pagination-link-window)
    - [تحويل النتائج إلى JSON](#converting-results-to-json)
- [تخصيص الـ pagination view](#customizing-the-pagination-view)
    - [استخدام Bootstrap](#using-bootstrap)
- [دوال نسخة Paginator / LengthAwarePaginator](#paginator-instance-methods)
- [دوال نسخة Cursor Paginator](#cursor-paginator-instance-methods)

<a name="introduction"></a>
## مقدمة

في أطر العمل (framework) الأخرى، قد يكون الـ pagination مرهقًا جدًا. نأمل أن يكون نهج Laravel في الـ pagination نسمة هواء منعشة. يتكامل الـ paginator في Laravel مع [الـ query builder](/docs/{{version}}/queries) ومع [Eloquent ORM](/docs/{{version}}/eloquent)، ويوفّر pagination مريحًا وسهل الاستخدام لسجلات قاعدة البيانات دون أي إعداد.

افتراضيًا، تتوافق شيفرة HTML التي يولّدها الـ paginator مع [إطار العمل Tailwind CSS](https://tailwindcss.com/)، ومع ذلك يتوفر أيضًا دعم للـ pagination في Bootstrap.

<a name="tailwind"></a>
#### Tailwind

إذا كنت تستخدم الـ pagination views الافتراضية في Laravel المبنية على Tailwind مع الإصدار 4.x منه، فإن ملف `resources/css/app.css` في تطبيقك مُعدّ مسبقًا بالشكل الصحيح لاستخدام `@source` مع الـ pagination views في Laravel:

```css
@import 'tailwindcss';

@source '../../vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php';
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

<a name="paginating-query-builder-results"></a>
### تقسيم نتائج الـ query builder إلى صفحات

هناك عدة طرق لتقسيم العناصر إلى صفحات. أبسطها استخدام الدالة `paginate` في [الـ query builder](/docs/{{version}}/queries) أو في [الـ Eloquent query](/docs/{{version}}/eloquent). تتولى الدالة `paginate` تلقائيًا ضبط «الحد» (limit) و«الإزاحة» (offset) في الـ query بحسب الصفحة التي يشاهدها المستخدم حاليًا. افتراضيًا، تُحدَّد الصفحة الحالية من قيمة الوسيط `page` في الـ query string الخاص بطلب (request) HTTP. يكتشف Laravel هذه القيمة تلقائيًا، ويُدرجها أيضًا تلقائيًا في الروابط التي يولّدها الـ paginator.

في هذا المثال، الوسيط (argument) الوحيد الممرَّر إلى الدالة `paginate` هو عدد العناصر التي تريد عرضها «في كل صفحة». وهنا سنحدد أننا نريد عرض `15` عنصرًا في كل صفحة:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show all application users.
     */
    public function index(): View
    {
        return view('user.index', [
            'users' => DB::table('users')->paginate(15)
        ]);
    }
}
```

<a name="simple-pagination"></a>
#### الـ pagination البسيط

تحسب الدالة `paginate` العدد الإجمالي للسجلات المطابقة للـ query قبل جلب السجلات من قاعدة البيانات. يتم ذلك ليعرف الـ paginator عدد صفحات السجلات الإجمالي. ولكن إذا كنت لا تنوي عرض العدد الإجمالي للصفحات في واجهة تطبيقك، فإن الـ query الخاص بعدّ السجلات غير ضروري.

لذلك، إذا احتجت فقط إلى عرض رابطَي «التالي» و«السابق» البسيطين في واجهة تطبيقك، فيمكنك استخدام الدالة `simplePaginate` لتنفيذ query واحد فعّال:

```php
$users = DB::table('users')->simplePaginate(15);
```

<a name="paginating-eloquent-results"></a>
### تقسيم نتائج Eloquent إلى صفحات

يمكنك أيضًا تقسيم الـ queries في [Eloquent](/docs/{{version}}/eloquent) إلى صفحات. في هذا المثال، سنقسّم الـ model `App\Models\User` إلى صفحات ونحدد أننا ننوي عرض 15 سجلًا في كل صفحة. كما ترى، الصياغة (syntax) شبه مطابقة لتقسيم نتائج الـ query builder:

```php
use App\Models\User;

$users = User::paginate(15);
```

وبالطبع، يمكنك استدعاء الدالة `paginate` بعد ضبط قيود (constraint) أخرى على الـ query، مثل عبارات `where`:

```php
$users = User::where('votes', '>', 100)->paginate(15);
```

ويمكنك كذلك استخدام الدالة `simplePaginate` عند تقسيم الـ Eloquent models إلى صفحات:

```php
$users = User::where('votes', '>', 100)->simplePaginate(15);
```

وبالمثل، يمكنك استخدام الدالة `cursorPaginate` لتقسيم الـ Eloquent models إلى صفحات بالـ cursor:

```php
$users = User::where('votes', '>', 100)->cursorPaginate(15);
```

<a name="multiple-paginator-instances-per-page"></a>
#### عدة نسخ من الـ paginator في الصفحة الواحدة

قد تحتاج أحيانًا إلى عرض اثنين من الـ paginators المنفصلة في شاشة واحدة يعرضها تطبيقك. لكن إذا كانت النسختان (instance) تستخدمان معامل (parameter) الـ query string `page` لتخزين الصفحة الحالية، فستتعارض الـ paginators. لحل هذا التعارض، يمكنك تمرير اسم معامل الـ query string الذي تريد استخدامه لتخزين الصفحة الحالية للـ paginator عبر الوسيط (argument) الثالث في الدوال `paginate` و`simplePaginate` و`cursorPaginate`:

```php
use App\Models\User;

$users = User::where('votes', '>', 100)->paginate(
    $perPage = 15, $columns = ['*'], $pageName = 'users'
);
```

<a name="cursor-pagination"></a>
### الـ cursor pagination

بينما يُنشئ `paginate` و`simplePaginate` الـ queries الخاصة بهما باستخدام عبارة «offset» في SQL، يعمل الـ cursor pagination ببناء عبارات «where» تقارن قيم أعمدة الترتيب الواردة في الـ query، مما يمنح أعلى كفاءة ممكنة لقاعدة البيانات بين جميع طرق الـ pagination في Laravel. وهذه الطريقة مناسبة بصورة خاصة لمجموعات البيانات الكبيرة ولواجهات المستخدم ذات التمرير «اللانهائي».

على عكس الـ pagination المعتمد على الإزاحة، الذي يضع رقم الصفحة في الـ query string الخاص بروابط URL التي يولّدها الـ paginator، يضع الـ pagination المعتمد على الـ cursor سلسلة نصية (string) «cursor» في الـ query string. والـ cursor سلسلة نصية مرمّزة تحتوي على الموضع الذي ينبغي أن يبدأ منه الـ query التالي في التقسيم، والاتجاه الذي يتبعه:

```text
http://localhost/users?cursor=eyJpZCI6MTUsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0
```

يمكنك إنشاء نسخة (instance) من الـ paginator المعتمد على الـ cursor عبر الدالة `cursorPaginate` التي يوفرها الـ query builder. تُرجع هذه الدالة نسخة من `Illuminate\Pagination\CursorPaginator`:

```php
$users = DB::table('users')->orderBy('id')->cursorPaginate(15);
```

بعد الحصول على نسخة الـ cursor paginator، يمكنك [عرض نتائج الـ pagination](#displaying-pagination-results) كما تفعل عادةً عند استخدام الدالتين `paginate` و`simplePaginate`. لمزيد من المعلومات عن دوال الصنف (method) التي توفرها نسخة الـ cursor paginator، راجع [توثيق دوال نسخة الـ cursor paginator](#cursor-paginator-instance-methods).

> [!WARNING]
> يجب أن يحتوي الـ query على عبارة «order by» حتى تستفيد من الـ cursor pagination. بالإضافة إلى ذلك، يجب أن تنتمي الأعمدة التي يُرتَّب بها الـ query إلى الجدول الذي تقسّمه إلى صفحات.

<a name="cursor-vs-offset-pagination"></a>
#### الـ cursor pagination مقابل الـ offset pagination

لتوضيح الفروق بين الـ offset pagination والـ cursor pagination، لنفحص بعض الـ queries في SQL على سبيل المثال. سيعرض كل واحد من الـ queries التالية «الصفحة الثانية» من نتائج جدول `users` مرتّبة بحسب `id`:

```sql
# Offset Pagination...
select * from users order by id asc limit 15 offset 15;

# Cursor Pagination...
select * from users where id > 15 order by id asc limit 15;
```

يوفّر الـ query الخاص بالـ cursor pagination المزايا التالية مقارنةً بالـ offset pagination:

- في مجموعات البيانات الكبيرة، يوفّر الـ cursor pagination أداءً أفضل إذا كانت أعمدة «order by» مفهرسة. والسبب أن عبارة «offset» تمسح جميع البيانات المطابقة سابقًا.
- في مجموعات البيانات كثيرة الكتابة، قد يتخطى الـ offset pagination بعض السجلات أو يعرض سجلات مكررة إذا أُضيفت نتائج إلى الصفحة التي يشاهدها المستخدم حاليًا أو حُذفت منها حديثًا.

ولكن للـ cursor pagination القيود التالية:

- مثل `simplePaginate`، لا يمكن استخدام الـ cursor pagination إلا لعرض رابطَي «التالي» و«السابق»، ولا يدعم توليد روابط بأرقام الصفحات.
- يتطلب أن يستند الترتيب إلى عمود فريد واحد على الأقل، أو إلى مجموعة أعمدة فريدة معًا. والأعمدة التي تحتوي على قيم `null` غير مدعومة.
- تعبيرات (expression) الـ query في عبارات «order by» مدعومة فقط إذا كانت لها أسماء مستعارة (alias) وأُضيفت أيضًا إلى عبارة «select».
- تعبيرات الـ query ذات المعاملات (parameter) غير مدعومة.

<a name="manually-creating-a-paginator"></a>
### إنشاء paginator يدويًا

قد ترغب أحيانًا في إنشاء نسخة (instance) للـ pagination يدويًا، بتمرير مصفوفة (array) من العناصر الموجودة لديك في الذاكرة. يمكنك ذلك بإنشاء نسخة من `Illuminate\Pagination\Paginator` أو `Illuminate\Pagination\LengthAwarePaginator` أو `Illuminate\Pagination\CursorPaginator`، بحسب حاجتك.

لا يحتاج الصنفان `Paginator` و`CursorPaginator` إلى معرفة العدد الإجمالي للعناصر في مجموعة النتائج؛ لكن لهذا السبب لا يحتويان على دوال الصنف (method) لجلب فهرس (index) الصفحة الأخيرة. أما `LengthAwarePaginator` فيقبل الوسائط (argument) نفسها تقريبًا التي يقبلها `Paginator`؛ لكنه يتطلب عدد العناصر الإجمالي في مجموعة النتائج.

بعبارة أخرى، يقابل `Paginator` الدالة `simplePaginate` في الـ query builder، ويقابل `CursorPaginator` الدالة `cursorPaginate`، ويقابل `LengthAwarePaginator` الدالة `paginate`.

> [!WARNING]
> عند إنشاء نسخة من الـ paginator يدويًا، ينبغي أن «تقتطع» بنفسك مصفوفة النتائج التي تمررها إلى الـ paginator. إذا لم تكن متأكدًا من كيفية ذلك، فراجع دالة (function) PHP [array_slice](https://secure.php.net/manual/en/function.array-slice.php).

<a name="customizing-pagination-urls"></a>
### تخصيص روابط URL للـ pagination

افتراضيًا، تطابق الروابط التي يولّدها الـ paginator الـ URI الخاص بالطلب (request) الحالي. ومع ذلك، تتيح لك الدالة `withPath` في الـ paginator تخصيص URI الذي يستخدمه الـ paginator عند توليد الروابط. فمثلًا، إذا أردت أن يولّد الـ paginator روابط مثل `http://example.com/admin/users?page=N`، فمرّر `/admin/users` إلى الدالة `withPath`:

```php
use App\Models\User;

Route::get('/users', function () {
    $users = User::paginate(15);

    $users->withPath('/admin/users');

    // ...
});
```

<a name="appending-query-string-values"></a>
#### إلحاق قيم بالـ query string

يمكنك إلحاق قيم بالـ query string في روابط الـ pagination باستخدام الدالة `appends`. فمثلًا، لإلحاق `sort=votes` بكل رابط pagination، ينبغي أن تستدعي `appends` على النحو التالي:

```php
use App\Models\User;

Route::get('/users', function () {
    $users = User::paginate(15);

    $users->appends(['sort' => 'votes']);

    // ...
});
```

يمكنك استخدام الدالة `withQueryString` إذا أردت إلحاق جميع قيم الـ query string في الطلب (request) الحالي بروابط الـ pagination:

```php
$users = User::paginate(15)->withQueryString();
```

<a name="appending-hash-fragments"></a>
#### إلحاق مقاطع الروابط

إذا احتجت إلى إلحاق «مقطع رابط» (hash fragment) بروابط URL التي يولّدها الـ paginator، فيمكنك استخدام الدالة `fragment`. فمثلًا، لإلحاق `#users` بنهاية كل رابط pagination، ينبغي أن تستدعي الدالة `fragment` هكذا:

```php
$users = User::paginate(15)->fragment('users');
```

<a name="displaying-pagination-results"></a>
## عرض نتائج الـ pagination

عند استدعاء الدالة `paginate` تحصل على نسخة (instance) من `Illuminate\Pagination\LengthAwarePaginator`، بينما يُرجع استدعاء الدالة `simplePaginate` نسخة من `Illuminate\Pagination\Paginator`. وأخيرًا، يُرجع استدعاء الدالة `cursorPaginate` نسخة من `Illuminate\Pagination\CursorPaginator`.

توفّر هذه الكائنات (object) عدة دوال تصف مجموعة النتائج. وإضافةً إلى هذه الدوال المساعدة، فإن نسخ الـ paginator قابلة للتكرار (iterators) ويمكن المرور عليها بحلقة كما في المصفوفة (array). لذا، بعد الحصول على النتائج، يمكنك عرضها وعمل render لروابط الصفحات باستخدام [Blade](/docs/{{version}}/blade):

```blade
<div class="container">
    @foreach ($users as $user)
        {{ $user->name }}
    @endforeach
</div>

{{ $users->links() }}
```

تعرض الدالة `links` روابط بقية صفحات مجموعة النتائج. ويحتوي كل رابط منها مسبقًا على متغير (variable) الـ query string `page` الصحيح. تذكّر أن شيفرة HTML التي تولّدها الدالة `links` متوافقة مع [إطار العمل (framework) Tailwind CSS](https://tailwindcss.com).

<a name="adjusting-the-pagination-link-window"></a>
### ضبط نافذة روابط الـ pagination

عندما يعرض الـ paginator روابط الـ pagination، يعرض رقم الصفحة الحالية إضافةً إلى روابط ثلاث صفحات قبل الصفحة الحالية وثلاث صفحات بعدها. وباستخدام الدالة `onEachSide` يمكنك التحكم في عدد الروابط الإضافية المعروضة على كل جانب من الصفحة الحالية، داخل النافذة الوسطى المنزلقة من الروابط التي يولّدها الـ paginator:

```blade
{{ $users->onEachSide(5)->links() }}
```

<a name="converting-results-to-json"></a>
### تحويل النتائج إلى JSON

تنفّذ (implement) أصناف (class) الـ paginator في Laravel الـ contract `Illuminate\Contracts\Support\Jsonable` وتوفّر الدالة `toJson`، لذا من السهل جدًا تحويل نتائج الـ pagination إلى JSON. ويمكنك أيضًا تحويل نسخة (instance) الـ paginator إلى JSON بإرجاعها من route أو من action في controller:

```php
use App\Models\User;

Route::get('/users', function () {
    return User::paginate();
});
```

سيتضمن JSON الصادر عن الـ paginator الـ metadata مثل `total` و`current_page` و`last_page` وغيرها. وتتوفر سجلات النتائج عبر المفتاح `data` في مصفوفة (array) JSON. وفيما يلي مثال على JSON الناتج عن إرجاع نسخة من الـ paginator من route:

```json
{
   "total": 50,
   "per_page": 15,
   "current_page": 1,
   "last_page": 4,
   "first_page_url": "http://laravel.app?page=1",
   "last_page_url": "http://laravel.app?page=4",
   "next_page_url": "http://laravel.app?page=2",
   "prev_page_url": null,
   "path": "http://laravel.app",
   "from": 1,
   "to": 15,
   "data":[
        {
            // Record...
        },
        {
            // Record...
        }
   ]
}
```

<a name="customizing-the-pagination-view"></a>
## تخصيص الـ pagination view

افتراضيًا، تتوافق الـ views التي تُعرض بها روابط الـ pagination مع إطار العمل (framework) [Tailwind CSS](https://tailwindcss.com). ومع ذلك، إذا كنت لا تستخدم Tailwind، فيمكنك تعريف الـ views الخاصة بك لعمل render لهذه الروابط. عند استدعاء الدالة `links` على نسخة (instance) الـ paginator، يمكنك تمرير اسم الـ view وسيطًا (argument) أول إلى الدالة:

```blade
{{ $paginator->links('view.name') }}

<!-- Passing additional data to the view... -->
{{ $paginator->links('view.name', ['foo' => 'bar']) }}
```

لكن أسهل طريقة لتخصيص الـ pagination views هي تصديرها إلى المجلد `resources/views/vendor` باستخدام الأمر `vendor:publish`:

```shell
php artisan vendor:publish --tag=laravel-pagination
```

سيضع هذا الأمر الـ views في المجلد `resources/views/vendor/pagination` في تطبيقك. يقابل الملف `tailwind.blade.php` في هذا المجلد الـ pagination view الافتراضي. يمكنك تعديل هذا الملف لتغيير شيفرة HTML الخاصة بالـ pagination.

إذا أردت تعيين ملف آخر ليكون الـ pagination view الافتراضي، فيمكنك استدعاء الدالتين `defaultView` و`defaultSimpleView` في الـ paginator داخل الدالة `boot` في الصنف `App\Providers\AppServiceProvider`:

```php
<?php

namespace App\Providers;

use Illuminate\Pagination\Paginator;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Paginator::defaultView('view-name');

        Paginator::defaultSimpleView('view-name');
    }
}
```

<a name="using-bootstrap"></a>
### استخدام Bootstrap

يتضمن Laravel pagination views مبنية باستخدام [Bootstrap CSS](https://getbootstrap.com/). لاستخدام هذه الـ views بدلًا من الـ views الافتراضية الخاصة بـ Tailwind، يمكنك استدعاء الدالة `useBootstrapFour` أو الدالة `useBootstrapFive` في الـ paginator داخل الدالة `boot` في الصنف `App\Providers\AppServiceProvider`:

```php
use Illuminate\Pagination\Paginator;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Paginator::useBootstrapFive();
    Paginator::useBootstrapFour();
}
```

<a name="paginator-instance-methods"></a>
## دوال نسخة Paginator / LengthAwarePaginator

توفّر كل نسخة (instance) من الـ paginator معلومات pagination إضافية عبر الدوال التالية:

<div class="overflow-auto">

| الدالة                                  | الوصف                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `$paginator->count()`                   | جلب عدد العناصر في الصفحة الحالية.                                                                           |
| `$paginator->currentPage()`             | جلب رقم الصفحة الحالية.                                                                                      |
| `$paginator->firstItem()`               | جلب رقم أول عنصر في النتائج.                                                                                 |
| `$paginator->getOptions()`              | جلب خيارات الـ paginator.                                                                                    |
| `$paginator->getUrlRange($start, $end)` | إنشاء نطاق من روابط URL للتقسيم.                                                                             |
| `$paginator->hasPages()`                | تحديد ما إذا كان هناك عناصر كافية للتقسيم إلى عدة صفحات.                                                     |
| `$paginator->hasMorePages()`            | تحديد ما إذا كان هناك مزيد من العناصر في مخزن البيانات.                                                      |
| `$paginator->items()`                   | جلب عناصر الصفحة الحالية.                                                                                    |
| `$paginator->lastItem()`                | جلب رقم آخر عنصر في النتائج.                                                                                 |
| `$paginator->lastPage()`                | جلب رقم آخر صفحة متاحة. (غير متاح عند استخدام `simplePaginate`).                                             |
| `$paginator->nextPageUrl()`             | جلب رابط URL للصفحة التالية.                                                                                |
| `$paginator->onFirstPage()`             | تحديد ما إذا كان الـ paginator في الصفحة الأولى.                                                             |
| `$paginator->onLastPage()`              | تحديد ما إذا كان الـ paginator في الصفحة الأخيرة.                                                            |
| `$paginator->perPage()`                 | عدد العناصر المراد عرضها في كل صفحة.                                                                         |
| `$paginator->previousPageUrl()`         | جلب رابط URL للصفحة السابقة.                                                                                |
| `$paginator->total()`                   | تحديد العدد الإجمالي للعناصر المطابقة في مخزن البيانات. (غير متاح عند استخدام `simplePaginate`).             |
| `$paginator->url($page)`                | جلب رابط URL لرقم صفحة معيّن.                                                                                |
| `$paginator->getPageName()`             | جلب متغير الـ query string المستخدم لتخزين الصفحة.                                                            |
| `$paginator->setPageName($name)`        | ضبط متغير الـ query string المستخدم لتخزين الصفحة.                                                            |
| `$paginator->through($callback)`        | تحويل كل عنصر باستخدام callback.                                                              |

</div>

<a name="cursor-paginator-instance-methods"></a>
## دوال نسخة Cursor Paginator

توفّر كل نسخة (instance) من الـ cursor paginator معلومات pagination إضافية عبر الدوال التالية:

<div class="overflow-auto">

| الدالة                          | الوصف                                                             |
| ------------------------------- | ----------------------------------------------------------------- |
| `$paginator->count()`           | جلب عدد العناصر في الصفحة الحالية.                                |
| `$paginator->cursor()`          | جلب نسخة الـ cursor الحالية.                                          |
| `$paginator->getOptions()`      | جلب خيارات الـ paginator.                                         |
| `$paginator->hasPages()`        | تحديد ما إذا كان هناك عناصر كافية للتقسيم إلى عدة صفحات.          |
| `$paginator->hasMorePages()`    | تحديد ما إذا كان هناك مزيد من العناصر في مخزن البيانات.           |
| `$paginator->getCursorName()`   | جلب متغير الـ query string المستخدم لتخزين الـ cursor.                 |
| `$paginator->items()`           | جلب عناصر الصفحة الحالية.                                         |
| `$paginator->nextCursor()`      | جلب نسخة الـ cursor لمجموعة العناصر التالية.                          |
| `$paginator->nextPageUrl()`     | جلب رابط URL للصفحة التالية.                                     |
| `$paginator->onFirstPage()`     | تحديد ما إذا كان الـ paginator في الصفحة الأولى.                  |
| `$paginator->onLastPage()`      | تحديد ما إذا كان الـ paginator في الصفحة الأخيرة.                 |
| `$paginator->perPage()`         | عدد العناصر المراد عرضها في كل صفحة.                              |
| `$paginator->previousCursor()`  | جلب نسخة الـ cursor لمجموعة العناصر السابقة.                          |
| `$paginator->previousPageUrl()` | جلب رابط URL للصفحة السابقة.                                     |
| `$paginator->setCursorName()`   | ضبط متغير الـ query string المستخدم لتخزين الـ cursor.                 |
| `$paginator->url($cursor)`      | جلب رابط URL لنسخة cursor معيّنة.                                   |

</div>
