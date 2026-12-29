# قاعدة البيانات: التقسيم إلى صفحات

- [مقدمة](#introduction)
- [الاستخدام الأساسي](#basic-usage)
    - [تقسيم نتائج منشئ الاستعلامات إلى صفحات](#paginating-query-builder-results)
    - [تقسيم نتائج Eloquent إلى صفحات](#paginating-eloquent-results)
    - [التقسيم إلى صفحات بالمؤشر](#cursor-pagination)
    - [إنشاء مقسّم صفحات يدويًا](#manually-creating-a-paginator)
    - [تخصيص روابط URL للتقسيم إلى صفحات](#customizing-pagination-urls)
- [عرض نتائج التقسيم إلى صفحات](#displaying-pagination-results)
    - [ضبط نافذة روابط التقسيم](#adjusting-the-pagination-link-window)
    - [تحويل النتائج إلى JSON](#converting-results-to-json)
- [تخصيص عرض التقسيم إلى صفحات](#customizing-the-pagination-view)
    - [استخدام Bootstrap](#using-bootstrap)
- [توابع نسخة Paginator / LengthAwarePaginator](#paginator-instance-methods)
- [توابع نسخة Cursor Paginator](#cursor-paginator-instance-methods)

<a name="introduction"></a>
## مقدمة

في أطر العمل الأخرى، قد يكون التقسيم إلى صفحات (pagination) مرهقًا جدًا. نأمل أن يكون نهج Laravel في التقسيم إلى صفحات نسمة هواء منعشة. يتكامل مقسّم الصفحات (paginator) في Laravel مع [منشئ الاستعلامات (query builder)](/docs/{{version}}/queries) ومع [Eloquent ORM](/docs/{{version}}/eloquent)، ويوفّر تقسيمًا مريحًا وسهل الاستخدام لسجلات قاعدة البيانات دون أي إعداد.

افتراضيًا، تتوافق شيفرة HTML التي يولّدها مقسّم الصفحات مع [إطار Tailwind CSS](https://tailwindcss.com/)، ومع ذلك يتوفر أيضًا دعم للتقسيم إلى صفحات بإطار Bootstrap.

<a name="tailwind"></a>
#### Tailwind

إذا كنت تستخدم عروض (views) التقسيم إلى صفحات الافتراضية في Laravel المبنية على Tailwind مع الإصدار 4.x منه، فإن ملف `resources/css/app.css` في تطبيقك مُعدّ مسبقًا بالشكل الصحيح لاستخدام `@source` مع عروض التقسيم إلى صفحات في Laravel:

```css
@import 'tailwindcss';

@source '../../vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php';
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

<a name="paginating-query-builder-results"></a>
### تقسيم نتائج منشئ الاستعلامات إلى صفحات

هناك عدة طرق لتقسيم العناصر إلى صفحات. أبسطها استخدام التابع `paginate` في [منشئ الاستعلامات](/docs/{{version}}/queries) أو في [استعلام Eloquent](/docs/{{version}}/eloquent). يتولى التابع `paginate` تلقائيًا ضبط «الحد» (limit) و«الإزاحة» (offset) في الاستعلام بحسب الصفحة التي يشاهدها المستخدم حاليًا. افتراضيًا، تُحدَّد الصفحة الحالية من قيمة وسيط سلسلة الاستعلام (query string) `page` في طلب HTTP. يكتشف Laravel هذه القيمة تلقائيًا، ويُدرجها أيضًا تلقائيًا في الروابط التي يولّدها مقسّم الصفحات.

في هذا المثال، الوسيط الوحيد الممرَّر إلى التابع `paginate` هو عدد العناصر التي تريد عرضها «في كل صفحة». وهنا سنحدد أننا نريد عرض `15` عنصرًا في كل صفحة:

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
#### التقسيم البسيط إلى صفحات

يحسب التابع `paginate` العدد الإجمالي للسجلات المطابقة للاستعلام قبل جلب السجلات من قاعدة البيانات. يتم ذلك ليعرف مقسّم الصفحات عدد صفحات السجلات الإجمالي. ولكن إذا كنت لا تنوي عرض العدد الإجمالي للصفحات في واجهة تطبيقك، فإن استعلام عدّ السجلات غير ضروري.

لذلك، إذا احتجت فقط إلى عرض رابطَي «التالي» و«السابق» البسيطين في واجهة تطبيقك، فيمكنك استخدام التابع `simplePaginate` لتنفيذ استعلام واحد فعّال:

```php
$users = DB::table('users')->simplePaginate(15);
```

<a name="paginating-eloquent-results"></a>
### تقسيم نتائج Eloquent إلى صفحات

يمكنك أيضًا تقسيم استعلامات [Eloquent](/docs/{{version}}/eloquent) إلى صفحات. في هذا المثال، سنقسّم نموذج `App\Models\User` إلى صفحات ونحدد أننا ننوي عرض 15 سجلًا في كل صفحة. كما ترى، الصياغة شبه مطابقة لتقسيم نتائج منشئ الاستعلامات:

```php
use App\Models\User;

$users = User::paginate(15);
```

وبالطبع، يمكنك استدعاء التابع `paginate` بعد ضبط قيود أخرى على الاستعلام، مثل عبارات `where`:

```php
$users = User::where('votes', '>', 100)->paginate(15);
```

ويمكنك كذلك استخدام التابع `simplePaginate` عند تقسيم نماذج Eloquent إلى صفحات:

```php
$users = User::where('votes', '>', 100)->simplePaginate(15);
```

وبالمثل، يمكنك استخدام التابع `cursorPaginate` لتقسيم نماذج Eloquent إلى صفحات بالمؤشر (cursor):

```php
$users = User::where('votes', '>', 100)->cursorPaginate(15);
```

<a name="multiple-paginator-instances-per-page"></a>
#### عدة نسخ من مقسّم الصفحات في الصفحة الواحدة

قد تحتاج أحيانًا إلى عرض مقسّمَي صفحات منفصلين في شاشة واحدة يصيّرها تطبيقك. لكن إذا كانت النسختان تستخدمان معامل سلسلة الاستعلام `page` لتخزين الصفحة الحالية، فسيتعارض المقسّمان. لحل هذا التعارض، يمكنك تمرير اسم معامل سلسلة الاستعلام الذي تريد استخدامه لتخزين الصفحة الحالية للمقسّم عبر الوسيط الثالث في التوابع `paginate` و`simplePaginate` و`cursorPaginate`:

```php
use App\Models\User;

$users = User::where('votes', '>', 100)->paginate(
    $perPage = 15, $columns = ['*'], $pageName = 'users'
);
```

<a name="cursor-pagination"></a>
### التقسيم إلى صفحات بالمؤشر

بينما يُنشئ `paginate` و`simplePaginate` استعلاماتهما باستخدام عبارة «offset» في SQL، يعمل التقسيم بالمؤشر (cursor pagination) ببناء عبارات «where» تقارن قيم أعمدة الترتيب الواردة في الاستعلام، مما يمنح أعلى كفاءة ممكنة لقاعدة البيانات بين جميع طرق التقسيم إلى صفحات في Laravel. وهذه الطريقة مناسبة بصورة خاصة لمجموعات البيانات الكبيرة ولواجهات المستخدم ذات التمرير «اللانهائي».

على عكس التقسيم المعتمد على الإزاحة، الذي يضع رقم الصفحة في سلسلة الاستعلام لروابط URL التي يولّدها مقسّم الصفحات، يضع التقسيم المعتمد على المؤشر سلسلة «مؤشر» في سلسلة الاستعلام. والمؤشر سلسلة مرمّزة تحتوي على الموضع الذي ينبغي أن يبدأ منه الاستعلام التالي في التقسيم، والاتجاه الذي يتبعه:

```text
http://localhost/users?cursor=eyJpZCI6MTUsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0
```

يمكنك إنشاء نسخة مقسّم صفحات بالمؤشر عبر التابع `cursorPaginate` الذي يوفره منشئ الاستعلامات. يُرجع هذا التابع نسخة من `Illuminate\Pagination\CursorPaginator`:

```php
$users = DB::table('users')->orderBy('id')->cursorPaginate(15);
```

بعد الحصول على نسخة مقسّم الصفحات بالمؤشر، يمكنك [عرض نتائج التقسيم](#displaying-pagination-results) كما تفعل عادةً عند استخدام التابعين `paginate` و`simplePaginate`. لمزيد من المعلومات عن توابع النسخة التي يوفرها مقسّم الصفحات بالمؤشر، راجع [توثيق توابع نسخة مقسّم الصفحات بالمؤشر](#cursor-paginator-instance-methods).

> [!WARNING]
> يجب أن يحتوي استعلامك على عبارة «order by» حتى تستفيد من التقسيم بالمؤشر. بالإضافة إلى ذلك، يجب أن تنتمي الأعمدة التي يُرتَّب بها الاستعلام إلى الجدول الذي تقسّمه إلى صفحات.

<a name="cursor-vs-offset-pagination"></a>
#### التقسيم بالمؤشر مقابل التقسيم بالإزاحة

لتوضيح الفروق بين التقسيم بالإزاحة والتقسيم بالمؤشر، لنفحص بعض استعلامات SQL على سبيل المثال. سيعرض الاستعلامان التاليان كلاهما «الصفحة الثانية» من نتائج جدول `users` مرتّبة بحسب `id`:

```sql
# Offset Pagination...
select * from users order by id asc limit 15 offset 15;

# Cursor Pagination...
select * from users where id > 15 order by id asc limit 15;
```

يوفّر استعلام التقسيم بالمؤشر المزايا التالية مقارنةً بالتقسيم بالإزاحة:

- في مجموعات البيانات الكبيرة، يوفّر التقسيم بالمؤشر أداءً أفضل إذا كانت أعمدة «order by» مفهرسة. والسبب أن عبارة «offset» تمسح جميع البيانات المطابقة سابقًا.
- في مجموعات البيانات كثيرة الكتابة، قد يتخطى التقسيم بالإزاحة بعض السجلات أو يعرض سجلات مكررة إذا أُضيفت نتائج إلى الصفحة التي يشاهدها المستخدم حاليًا أو حُذفت منها حديثًا.

ولكن للتقسيم بالمؤشر القيود التالية:

- مثل `simplePaginate`، لا يمكن استخدام التقسيم بالمؤشر إلا لعرض رابطَي «التالي» و«السابق»، ولا يدعم توليد روابط بأرقام الصفحات.
- يتطلب أن يستند الترتيب إلى عمود فريد واحد على الأقل، أو إلى مجموعة أعمدة فريدة معًا. والأعمدة التي تحتوي على قيم `null` غير مدعومة.
- التعبيرات (query expressions) في عبارات «order by» مدعومة فقط إذا كانت لها أسماء مستعارة (alias) وأُضيفت أيضًا إلى عبارة «select».
- التعبيرات ذات المعاملات غير مدعومة.

<a name="manually-creating-a-paginator"></a>
### إنشاء مقسّم صفحات يدويًا

قد ترغب أحيانًا في إنشاء نسخة تقسيم إلى صفحات يدويًا، بتمرير مصفوفة من العناصر الموجودة لديك في الذاكرة. يمكنك ذلك بإنشاء نسخة من `Illuminate\Pagination\Paginator` أو `Illuminate\Pagination\LengthAwarePaginator` أو `Illuminate\Pagination\CursorPaginator`، بحسب حاجتك.

لا يحتاج الصنفان `Paginator` و`CursorPaginator` إلى معرفة العدد الإجمالي للعناصر في مجموعة النتائج؛ لكن لهذا السبب لا يحتويان على توابع لجلب فهرس الصفحة الأخيرة. أما `LengthAwarePaginator` فيقبل الوسائط نفسها تقريبًا التي يقبلها `Paginator`؛ لكنه يتطلب عدد العناصر الإجمالي في مجموعة النتائج.

بعبارة أخرى، يقابل `Paginator` التابع `simplePaginate` في منشئ الاستعلامات، ويقابل `CursorPaginator` التابع `cursorPaginate`، ويقابل `LengthAwarePaginator` التابع `paginate`.

> [!WARNING]
> عند إنشاء نسخة مقسّم صفحات يدويًا، ينبغي أن «تقتطع» بنفسك مصفوفة النتائج التي تمررها إلى مقسّم الصفحات. إذا لم تكن متأكدًا من كيفية ذلك، فراجع دالة PHP [array_slice](https://secure.php.net/manual/en/function.array-slice.php).

<a name="customizing-pagination-urls"></a>
### تخصيص روابط URL للتقسيم إلى صفحات

افتراضيًا، تطابق الروابط التي يولّدها مقسّم الصفحات URI الطلب الحالي. ومع ذلك، يتيح لك التابع `withPath` في مقسّم الصفحات تخصيص URI الذي يستخدمه المقسّم عند توليد الروابط. فمثلًا، إذا أردت أن يولّد المقسّم روابط مثل `http://example.com/admin/users?page=N`، فمرّر `/admin/users` إلى التابع `withPath`:

```php
use App\Models\User;

Route::get('/users', function () {
    $users = User::paginate(15);

    $users->withPath('/admin/users');

    // ...
});
```

<a name="appending-query-string-values"></a>
#### إلحاق قيم بسلسلة الاستعلام

يمكنك إلحاق قيم بسلسلة الاستعلام في روابط التقسيم باستخدام التابع `appends`. فمثلًا، لإلحاق `sort=votes` بكل رابط تقسيم، ينبغي أن تستدعي `appends` على النحو التالي:

```php
use App\Models\User;

Route::get('/users', function () {
    $users = User::paginate(15);

    $users->appends(['sort' => 'votes']);

    // ...
});
```

يمكنك استخدام التابع `withQueryString` إذا أردت إلحاق جميع قيم سلسلة الاستعلام في الطلب الحالي بروابط التقسيم:

```php
$users = User::paginate(15)->withQueryString();
```

<a name="appending-hash-fragments"></a>
#### إلحاق مقاطع الروابط (hash fragments)

إذا احتجت إلى إلحاق «مقطع رابط» (hash fragment) بروابط URL التي يولّدها مقسّم الصفحات، فيمكنك استخدام التابع `fragment`. فمثلًا، لإلحاق `#users` بنهاية كل رابط تقسيم، ينبغي أن تستدعي التابع `fragment` هكذا:

```php
$users = User::paginate(15)->fragment('users');
```

<a name="displaying-pagination-results"></a>
## عرض نتائج التقسيم إلى صفحات

عند استدعاء التابع `paginate` تحصل على نسخة من `Illuminate\Pagination\LengthAwarePaginator`، بينما يُرجع استدعاء التابع `simplePaginate` نسخة من `Illuminate\Pagination\Paginator`. وأخيرًا، يُرجع استدعاء التابع `cursorPaginate` نسخة من `Illuminate\Pagination\CursorPaginator`.

توفّر هذه الكائنات عدة توابع تصف مجموعة النتائج. وإضافةً إلى هذه التوابع المساعدة، فإن نسخ مقسّم الصفحات قابلة للتكرار (iterators) ويمكن المرور عليها بحلقة كما في المصفوفة. لذا، بعد الحصول على النتائج، يمكنك عرضها وتصيير روابط الصفحات باستخدام [Blade](/docs/{{version}}/blade):

```blade
<div class="container">
    @foreach ($users as $user)
        {{ $user->name }}
    @endforeach
</div>

{{ $users->links() }}
```

يصيّر التابع `links` روابط بقية صفحات مجموعة النتائج. ويحتوي كل رابط منها مسبقًا على متغير سلسلة الاستعلام `page` الصحيح. تذكّر أن شيفرة HTML التي يولّدها التابع `links` متوافقة مع [إطار Tailwind CSS](https://tailwindcss.com).

<a name="adjusting-the-pagination-link-window"></a>
### ضبط نافذة روابط التقسيم

عندما يعرض مقسّم الصفحات روابط التقسيم، يعرض رقم الصفحة الحالية إضافةً إلى روابط ثلاث صفحات قبل الصفحة الحالية وثلاث صفحات بعدها. وباستخدام التابع `onEachSide` يمكنك التحكم في عدد الروابط الإضافية المعروضة على كل جانب من الصفحة الحالية، داخل النافذة الوسطى المنزلقة من الروابط التي يولّدها مقسّم الصفحات:

```blade
{{ $users->onEachSide(5)->links() }}
```

<a name="converting-results-to-json"></a>
### تحويل النتائج إلى JSON

تنفّذ أصناف مقسّم الصفحات في Laravel العقد (contract) `Illuminate\Contracts\Support\Jsonable` وتوفّر التابع `toJson`، لذا من السهل جدًا تحويل نتائج التقسيم إلى JSON. ويمكنك أيضًا تحويل نسخة مقسّم الصفحات إلى JSON بإرجاعها من مسار أو من إجراء في متحكّم (controller):

```php
use App\Models\User;

Route::get('/users', function () {
    return User::paginate();
});
```

سيتضمن JSON الصادر عن مقسّم الصفحات معلومات وصفية (meta) مثل `total` و`current_page` و`last_page` وغيرها. وتتوفر سجلات النتائج عبر المفتاح `data` في مصفوفة JSON. وفيما يلي مثال على JSON الناتج عن إرجاع نسخة مقسّم صفحات من مسار:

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
## تخصيص عرض التقسيم إلى صفحات

افتراضيًا، تتوافق العروض التي تُصيَّر لعرض روابط التقسيم مع إطار [Tailwind CSS](https://tailwindcss.com). ومع ذلك، إذا كنت لا تستخدم Tailwind، فيمكنك تعريف عروضك الخاصة لتصيير هذه الروابط. عند استدعاء التابع `links` على نسخة مقسّم الصفحات، يمكنك تمرير اسم العرض وسيطًا أول إلى التابع:

```blade
{{ $paginator->links('view.name') }}

<!-- Passing additional data to the view... -->
{{ $paginator->links('view.name', ['foo' => 'bar']) }}
```

لكن أسهل طريقة لتخصيص عروض التقسيم هي تصديرها إلى المجلد `resources/views/vendor` باستخدام الأمر `vendor:publish`:

```shell
php artisan vendor:publish --tag=laravel-pagination
```

سيضع هذا الأمر العروض في المجلد `resources/views/vendor/pagination` في تطبيقك. يقابل الملف `tailwind.blade.php` في هذا المجلد عرض التقسيم الافتراضي. يمكنك تعديل هذا الملف لتغيير شيفرة HTML الخاصة بالتقسيم.

إذا أردت تعيين ملف آخر ليكون عرض التقسيم الافتراضي، فيمكنك استدعاء التابعين `defaultView` و`defaultSimpleView` في مقسّم الصفحات داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider`:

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

يتضمن Laravel عروض تقسيم مبنية باستخدام [Bootstrap CSS](https://getbootstrap.com/). لاستخدام هذه العروض بدلًا من عروض Tailwind الافتراضية، يمكنك استدعاء التابع `useBootstrapFour` أو التابع `useBootstrapFive` في مقسّم الصفحات داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider`:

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
## توابع نسخة Paginator / LengthAwarePaginator

توفّر كل نسخة من مقسّم الصفحات معلومات تقسيم إضافية عبر التوابع التالية:

<div class="overflow-auto">

| التابع                                  | الوصف                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `$paginator->count()`                   | جلب عدد العناصر في الصفحة الحالية.                                                                           |
| `$paginator->currentPage()`             | جلب رقم الصفحة الحالية.                                                                                      |
| `$paginator->firstItem()`               | جلب رقم أول عنصر في النتائج.                                                                                 |
| `$paginator->getOptions()`              | جلب خيارات مقسّم الصفحات.                                                                                    |
| `$paginator->getUrlRange($start, $end)` | إنشاء نطاق من روابط URL للتقسيم.                                                                             |
| `$paginator->hasPages()`                | تحديد ما إذا كان هناك عناصر كافية للتقسيم إلى عدة صفحات.                                                     |
| `$paginator->hasMorePages()`            | تحديد ما إذا كان هناك مزيد من العناصر في مخزن البيانات.                                                      |
| `$paginator->items()`                   | جلب عناصر الصفحة الحالية.                                                                                    |
| `$paginator->lastItem()`                | جلب رقم آخر عنصر في النتائج.                                                                                 |
| `$paginator->lastPage()`                | جلب رقم آخر صفحة متاحة. (غير متاح عند استخدام `simplePaginate`).                                             |
| `$paginator->nextPageUrl()`             | جلب رابط URL للصفحة التالية.                                                                                |
| `$paginator->onFirstPage()`             | تحديد ما إذا كان مقسّم الصفحات في الصفحة الأولى.                                                             |
| `$paginator->onLastPage()`              | تحديد ما إذا كان مقسّم الصفحات في الصفحة الأخيرة.                                                            |
| `$paginator->perPage()`                 | عدد العناصر المراد عرضها في كل صفحة.                                                                         |
| `$paginator->previousPageUrl()`         | جلب رابط URL للصفحة السابقة.                                                                                |
| `$paginator->total()`                   | تحديد العدد الإجمالي للعناصر المطابقة في مخزن البيانات. (غير متاح عند استخدام `simplePaginate`).             |
| `$paginator->url($page)`                | جلب رابط URL لرقم صفحة معيّن.                                                                                |
| `$paginator->getPageName()`             | جلب متغير سلسلة الاستعلام المستخدم لتخزين الصفحة.                                                            |
| `$paginator->setPageName($name)`        | ضبط متغير سلسلة الاستعلام المستخدم لتخزين الصفحة.                                                            |
| `$paginator->through($callback)`        | تحويل كل عنصر باستخدام دالة رد نداء (callback).                                                              |

</div>

<a name="cursor-paginator-instance-methods"></a>
## توابع نسخة Cursor Paginator

توفّر كل نسخة من مقسّم الصفحات بالمؤشر معلومات تقسيم إضافية عبر التوابع التالية:

<div class="overflow-auto">

| التابع                          | الوصف                                                             |
| ------------------------------- | ----------------------------------------------------------------- |
| `$paginator->count()`           | جلب عدد العناصر في الصفحة الحالية.                                |
| `$paginator->cursor()`          | جلب نسخة المؤشر الحالية.                                          |
| `$paginator->getOptions()`      | جلب خيارات مقسّم الصفحات.                                         |
| `$paginator->hasPages()`        | تحديد ما إذا كان هناك عناصر كافية للتقسيم إلى عدة صفحات.          |
| `$paginator->hasMorePages()`    | تحديد ما إذا كان هناك مزيد من العناصر في مخزن البيانات.           |
| `$paginator->getCursorName()`   | جلب متغير سلسلة الاستعلام المستخدم لتخزين المؤشر.                 |
| `$paginator->items()`           | جلب عناصر الصفحة الحالية.                                         |
| `$paginator->nextCursor()`      | جلب نسخة المؤشر لمجموعة العناصر التالية.                          |
| `$paginator->nextPageUrl()`     | جلب رابط URL للصفحة التالية.                                     |
| `$paginator->onFirstPage()`     | تحديد ما إذا كان مقسّم الصفحات في الصفحة الأولى.                  |
| `$paginator->onLastPage()`      | تحديد ما إذا كان مقسّم الصفحات في الصفحة الأخيرة.                 |
| `$paginator->perPage()`         | عدد العناصر المراد عرضها في كل صفحة.                              |
| `$paginator->previousCursor()`  | جلب نسخة المؤشر لمجموعة العناصر السابقة.                          |
| `$paginator->previousPageUrl()` | جلب رابط URL للصفحة السابقة.                                     |
| `$paginator->setCursorName()`   | ضبط متغير سلسلة الاستعلام المستخدم لتخزين المؤشر.                 |
| `$paginator->url($cursor)`      | جلب رابط URL لنسخة مؤشر معيّنة.                                   |

</div>
