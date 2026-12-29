# قاعدة البيانات: البداية

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [اتصالات القراءة والكتابة](#read-and-write-connections)
    - [اتصالات PostgreSQL المجمّعة](#pooled-postgresql-connections)
- [تنفيذ استعلامات SQL](#running-queries)
    - [استخدام عدة اتصالات بقواعد البيانات](#using-multiple-database-connections)
    - [تنفيذ الاستعلامات التحليلية على Vitess](#running-analytical-queries-on-vitess)
    - [الاستماع إلى أحداث الاستعلام](#listening-for-query-events)
    - [مراقبة الزمن التراكمي للاستعلامات](#monitoring-cumulative-query-time)
- [معاملات قاعدة البيانات](#database-transactions)
- [الاتصال بواجهة سطر أوامر قاعدة البيانات](#connecting-to-the-database-cli)
- [فحص قواعد بياناتك](#inspecting-your-databases)
- [مراقبة قواعد بياناتك](#monitoring-your-databases)

<a name="introduction"></a>
## مقدمة

يكاد كل تطبيق ويب حديث يتفاعل مع قاعدة بيانات. ويجعل Laravel التعامل مع قواعد البيانات بسيطًا للغاية عبر مجموعة متنوعة من قواعد البيانات المدعومة، سواء باستخدام SQL الخام، أو [منشئ الاستعلامات السلس](/docs/{{version}}/queries) (fluent query builder)، أو [Eloquent ORM](/docs/{{version}}/eloquent). ويوفّر Laravel حاليًا دعمًا رسميًا لخمس قواعد بيانات:

<div class="content-list" markdown="1">

- MariaDB 10.3+ ([سياسة الإصدارات](https://mariadb.org/about/#maintenance-policy))
- MySQL 5.7+ ([سياسة الإصدارات](https://en.wikipedia.org/wiki/MySQL#Release_history))
- PostgreSQL 10.0+ ([سياسة الإصدارات](https://www.postgresql.org/support/versioning/))
- SQLite 3.26.0+
- SQL Server 2017+ ([سياسة الإصدارات](https://docs.microsoft.com/en-us/lifecycle/products/?products=sql-server))

</div>

بالإضافة إلى ذلك، تُدعم MongoDB عبر الحزمة `mongodb/laravel-mongodb` التي تتولى MongoDB صيانتها رسميًا. راجع توثيق [Laravel MongoDB](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/) لمزيد من المعلومات.

<a name="configuration"></a>
### الإعدادات

توجد إعدادات خدمات قاعدة البيانات في Laravel داخل ملف الإعدادات `config/database.php` في تطبيقك. ويمكنك في هذا الملف تعريف جميع اتصالات قاعدة البيانات، وتحديد الاتصال الذي ينبغي استخدامه افتراضيًا. وتعتمد معظم خيارات الإعدادات في هذا الملف على قيم متغيرات البيئة في تطبيقك. ويحتوي الملف على أمثلة لمعظم أنظمة قواعد البيانات التي يدعمها Laravel.

افتراضيًا، تكون [إعدادات البيئة](/docs/{{version}}/configuration#environment-configuration) النموذجية في Laravel جاهزة للعمل مع [Laravel Sail](/docs/{{version}}/sail)، وهو إعداد Docker لتطوير تطبيقات Laravel على جهازك المحلي. ومع ذلك، يمكنك تعديل إعدادات قاعدة البيانات بحسب حاجتك لقاعدة بياناتك المحلية.

<a name="sqlite-configuration"></a>
#### إعدادات SQLite

تُحفظ قواعد بيانات SQLite في ملف واحد على نظام الملفات لديك. ويمكنك إنشاء قاعدة بيانات SQLite جديدة باستخدام الأمر `touch` في الطرفية: `touch database/database.sqlite`. وبعد إنشاء قاعدة البيانات، يمكنك بسهولة ضبط متغيرات البيئة لتشير إليها، وذلك بوضع المسار المطلق لقاعدة البيانات في متغير البيئة `DB_DATABASE`:

```ini
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/database.sqlite
```

افتراضيًا، تكون قيود المفاتيح الأجنبية مفعّلة في اتصالات SQLite. وإذا أردت تعطيلها، فعليك ضبط متغير البيئة `DB_FOREIGN_KEYS` على القيمة `false`:

```ini
DB_FOREIGN_KEYS=false
```

> [!NOTE]
> إذا استخدمت [مثبّت Laravel](/docs/{{version}}/installation#creating-a-laravel-project) لإنشاء تطبيق Laravel واخترت SQLite قاعدةً للبيانات، فسينشئ Laravel تلقائيًا الملف `database/database.sqlite` وينفّذ [تهجيرات قاعدة البيانات](/docs/{{version}}/migrations) الافتراضية نيابةً عنك.

<a name="mssql-configuration"></a>
#### إعدادات Microsoft SQL Server

لاستخدام قاعدة بيانات Microsoft SQL Server، عليك التأكد من تثبيت امتدادَي PHP `sqlsrv` و`pdo_sqlsrv`، إضافةً إلى أي تبعيات قد يحتاجان إليها مثل مشغّل Microsoft SQL ODBC.

<a name="configuration-using-urls"></a>
#### الإعدادات باستخدام الروابط

عادةً تُضبط اتصالات قاعدة البيانات باستخدام عدة قيم إعدادات مثل `host` و`database` و`username` و`password` وغيرها. ولكل قيمة من هذه القيم متغير بيئة مقابل لها. وهذا يعني أنك عند ضبط معلومات اتصال قاعدة البيانات على خادم الإنتاج تحتاج إلى إدارة عدة متغيرات بيئة.

يوفّر بعض مزوّدي قواعد البيانات المُدارة مثل AWS وHeroku «رابط URL» واحدًا لقاعدة البيانات، يحتوي على جميع معلومات الاتصال بها في سلسلة نصية واحدة. وقد يبدو رابط قاعدة البيانات النموذجي كما يلي:

```html
mysql://root:password@127.0.0.1/forge?charset=UTF-8
```

وتتبع هذه الروابط عادةً صيغة قياسية متعارفًا عليها:

```html
driver://username:password@host:port/database?options
```

ولتسهيل الأمر، يدعم Laravel هذه الروابط بديلًا عن ضبط قاعدة البيانات بعدة خيارات إعدادات. فإذا وُجد خيار الإعدادات `url` (أو متغير البيئة المقابل `DB_URL`)، فسيُستخدم لاستخراج معلومات الاتصال بقاعدة البيانات وبيانات الاعتماد.

<a name="read-and-write-connections"></a>
### اتصالات القراءة والكتابة

قد ترغب أحيانًا في استخدام اتصال واحد بقاعدة البيانات لعبارات SELECT، واتصال آخر لعبارات INSERT وUPDATE وDELETE. ويجعل Laravel ذلك أمرًا سهلًا، وسيُستخدم الاتصال المناسب دائمًا سواء كنت تستخدم الاستعلامات الخام أو منشئ الاستعلامات أو Eloquent ORM.

ولمعرفة كيفية ضبط اتصالات القراءة/الكتابة، لنلقِ نظرة على هذا المثال:

```php
'mysql' => [
    'driver' => 'mysql',
    
    'read' => [
        'host' => [
            '192.168.1.1',
            '196.168.1.2',
        ],
    ],
    'write' => [
        'host' => [
            '192.168.1.3',
        ],
    ],
    'sticky' => true,
    
    'port' => env('DB_PORT', '3306'),
    'database' => env('DB_DATABASE', 'laravel'),
    'username' => env('DB_USERNAME', 'root'),
    'password' => env('DB_PASSWORD', ''),
    'unix_socket' => env('DB_SOCKET', ''),
    'charset' => env('DB_CHARSET', 'utf8mb4'),
    'collation' => env('DB_COLLATION', 'utf8mb4_unicode_ci'),
    'prefix' => '',
    'prefix_indexes' => true,
    'strict' => true,
    'engine' => null,
    'options' => extension_loaded('pdo_mysql') ? array_filter([
        (PHP_VERSION_ID >= 80500 ? \Pdo\Mysql::ATTR_SSL_CA : \PDO::MYSQL_ATTR_SSL_CA) => env('MYSQL_ATTR_SSL_CA'),
    ]) : [],
],
```

لاحظ أنه أُضيفت ثلاثة مفاتيح إلى مصفوفة الإعدادات: `read` و`write` و`sticky`. وقيمة كل من المفتاحين `read` و`write` مصفوفة تحتوي على مفتاح واحد هو `host`. أما بقية خيارات قاعدة البيانات لاتصالَي `read` و`write` فستُدمج من مصفوفة إعدادات `mysql` الرئيسية.

لا تحتاج إلى وضع عناصر في المصفوفتين `read` و`write` إلا إذا أردت تجاوز (override) القيم الموجودة في مصفوفة `mysql` الرئيسية. لذلك سيُستخدم في هذه الحالة العنوان `192.168.1.1` مضيفًا لاتصال «القراءة»، بينما سيُستخدم `192.168.1.3` لاتصال «الكتابة». وستُشارَك بيانات اعتماد قاعدة البيانات والبادئة ومجموعة المحارف وجميع الخيارات الأخرى في مصفوفة `mysql` الرئيسية بين الاتصالين. وعندما توجد عدة قيم في مصفوفة الإعدادات `host`، سيُختار مضيف قاعدة البيانات عشوائيًا لكل طلب.

<a name="the-sticky-option"></a>
#### الخيار `sticky`

الخيار `sticky` قيمة *اختيارية* تتيح قراءة السجلات التي كُتبت في قاعدة البيانات خلال دورة الطلب الحالية فور كتابتها. فإذا كان الخيار `sticky` مفعّلًا وجرت عملية «كتابة» على قاعدة البيانات خلال دورة الطلب الحالية، فستستخدم أي عمليات «قراءة» لاحقة اتصال «الكتابة». وهذا يضمن إمكانية قراءة أي بيانات كُتبت خلال دورة الطلب مباشرةً من قاعدة البيانات في الطلب نفسه. وأنت من يقرر ما إذا كان هذا السلوك مناسبًا لتطبيقك.

وإذا أردت تنفيذ عمليات كتابة دون تفعيل سلوك الالتصاق (stickiness) لعمليات القراءة اللاحقة (مثل تحديث تقدّم مهمة أو تسجيل طوابع زمنية للتدقيق)، فيمكنك تنفيذ العمليات داخل التابع `withoutAffectingStickiness`:

```php
use Illuminate\Support\Facades\DB;

DB::withoutAffectingStickiness(function () {
    DB::table('jobs')->where('id', $jobId)->update(['started_at' => now()]);
});

// Subsequent reads will continue using the read connection...
```

<a name="preventing-stale-database-reads"></a>
#### منع قراءة بيانات قديمة من قاعدة البيانات

بينما يؤثر الخيار `sticky` في الطلب الحالي فقط، تتيح البرمجية الوسيطة `Illuminate\Foundation\Http\Middleware\PreventStaleDatabaseReads` للطلبات اللاحقة ضمن الجلسة نفسها قراءة البيانات المكتوبة حديثًا من اتصال الكتابة. ويساعد هذا في منع المستخدمين من رؤية بيانات قديمة ريثما تلحق نسخ القراءة المتماثلة (read replicas) بقاعدة بيانات الكتابة.

ولتفعيل هذا السلوك، أضف البرمجية الوسيطة إلى مجموعة البرمجيات الوسيطة `web` في ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\PreventStaleDatabaseReads;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [
        PreventStaleDatabaseReads::class,
    ]);
})
```

تتتبع البرمجية الوسيطة عمليات الكتابة على اتصال قاعدة البيانات الافتراضي في جلسة المستخدم. وافتراضيًا، تستخدم الطلبات اتصال الكتابة لعمليات القراءة على ذلك الاتصال إذا جاءت خلال ثانيتين من عملية كتابة. ويمكنك تخصيص هذه المدة باستخدام التابع `for` في البرمجية الوسيطة:

```php
$middleware->web(append: [
    PreventStaleDatabaseReads::for(5),
]);
```

ولأن هذه البرمجية الوسيطة تعتمد على الجلسة، فيجب أن تعمل بعد البرمجية الوسيطة `Illuminate\Session\Middleware\StartSession`. ولا تؤثر في عمليات القراءة التي تجريها جلسات أخرى أو التي تجري على اتصالات قواعد بيانات أخرى.

<a name="using-the-write-connection-for-reads"></a>
#### استخدام اتصال الكتابة لعمليات القراءة

إذا أردت التأكد من أن جميع عمليات القراءة على اتصال معيّن تستخدم قاعدة بيانات الكتابة أثناء تنفيذ دالة رد نداء (callback)، فيمكنك استخدام التابع `usingWritePdo` في الاتصال:

```php
use Illuminate\Support\Facades\DB;

$users = DB::connection()->usingWritePdo(fn ($connection) => $connection->table('users')->get());
```

وينطبق هذا أيضًا على استعلامات Eloquent واستعلامات العلاقات المنفَّذة داخل دالة رد النداء عبر الاتصال نفسه. ويُرجع التابع نتيجة دالة رد النداء، ويستعيد تفضيل القراءة السابق للاتصال عند انتهائها، حتى لو رُمي استثناء.

<a name="pooled-postgresql-connections"></a>
### اتصالات PostgreSQL المجمّعة

يوفّر كثير من مزوّدي PostgreSQL المُدارة تجميعًا للاتصالات (connection pooling) بنمط المعاملات عبر خدمات مثل PgBouncer أو توسيط الاتصالات (connection proxying). وهذه المجمّعات مثالية لاستعلامات التطبيق، لكن بعض عمليات المخطط والتهجيرات وأوامر الصيانة تتطلب اتصالًا مباشرًا بقاعدة البيانات.

ولاستخدام مجمّع معاملات مع PostgreSQL، اضبط الاتصال المجمّع كالمعتاد وقدّم تفاصيل الاتصال المباشر عبر خيار الإعدادات `direct`:

```php
'pgsql' => [
    'driver' => 'pgsql',
    // ...
    'pooled' => env('DB_POOLED', false),
    'direct' => array_filter([
        'host' => env('DB_DIRECT_HOST'),
        'port' => env('DB_DIRECT_PORT'),
        'username' => env('DB_DIRECT_USERNAME'),
        'password' => env('DB_DIRECT_PASSWORD'),
        'sslmode' => env('DB_DIRECT_SSLMODE'),
    ]),
],
```

عندما يُضبط اتصال PostgreSQL على أنه مجمّع، يفعّل Laravel تلقائيًا العبارات المُعدّة المحاكاة (emulated prepares) للاتصال المجمّع. ويرث الاتصال المباشر أي خيارات لم تُعرَّف صراحةً في إعدادات `direct`، ويستخدم افتراضيًا العبارات المُعدّة الأصلية (native prepares).

ويستخدم Laravel الاتصال المباشر تلقائيًا للتهجيرات، وتفريغ المخطط واستعادته (schema dumps and restores)، والأوامر `db:wipe` و`db:show` و`db:table`. ويستخدم الأمر `db` أيضًا الاتصال المباشر افتراضيًا عندما يكون وضع التجميع مفعّلًا ويكون اتصال مباشر مضبوطًا؛ ويمكنك تمرير الخيار `--pooled` لاستخدام الاتصال المجمّع بدلًا من ذلك:

```shell
php artisan db --pooled
```

وإذا احتجت إلى استخدام الاتصال المباشر صراحةً في تطبيقك، فأضف اللاحقة `::direct` إلى اسم الاتصال:

```php
DB::connection('pgsql::direct')->statement('create extension if not exists "uuid-ossp"');
```

<a name="running-queries"></a>
## تنفيذ استعلامات SQL

بعد ضبط اتصال قاعدة البيانات، يمكنك تنفيذ الاستعلامات باستخدام الواجهة الساكنة `DB`. وتوفّر هذه الواجهة توابع لكل نوع من الاستعلامات: `select` و`update` و`insert` و`delete` و`statement`.

<a name="running-a-select-query"></a>
#### تنفيذ استعلام select

لتنفيذ استعلام SELECT أساسي، يمكنك استخدام التابع `select` في الواجهة الساكنة `DB`:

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
        $users = DB::select('select * from users where active = ?', [1]);

        return view('user.index', ['users' => $users]);
    }
}
```

الوسيط الأول الممرَّر إلى التابع `select` هو استعلام SQL، أما الوسيط الثاني فهو قيم المعاملات (parameter bindings) التي يلزم ربطها بالاستعلام. وتكون هذه عادةً قيم قيود عبارة `where`. ويوفّر ربط المعاملات الحماية من حقن SQL (SQL injection).

يُرجع التابع `select` دائمًا مصفوفة `array` من النتائج. وكل نتيجة داخل المصفوفة كائن PHP من النوع `stdClass` يمثّل سجلًا من قاعدة البيانات:

```php
use Illuminate\Support\Facades\DB;

$users = DB::select('select * from users');

foreach ($users as $user) {
    echo $user->name;
}
```

<a name="selecting-scalar-values"></a>
#### جلب القيم المفردة

قد يُنتج استعلام قاعدة البيانات أحيانًا قيمة مفردة (scalar) واحدة. وبدلًا من اضطرارك إلى استخراج هذه القيمة من كائن السجل، يتيح لك Laravel جلبها مباشرةً باستخدام التابع `scalar`:

```php
$burgers = DB::scalar(
    "select count(case when food = 'burger' then 1 end) as burgers from menu"
);
```

<a name="selecting-multiple-result-sets"></a>
#### جلب عدة مجموعات نتائج

إذا كان تطبيقك يستدعي إجراءات مخزّنة (stored procedures) تُرجع عدة مجموعات نتائج، فيمكنك استخدام التابع `selectResultSets` لجلب جميع مجموعات النتائج التي يُرجعها الإجراء المخزّن:

```php
[$options, $notifications] = DB::selectResultSets(
    "CALL get_user_options_and_notifications(?)", [$request->user()->id]
);
```

<a name="using-named-bindings"></a>
#### استخدام الربط المسمّى

بدلًا من استخدام `?` لتمثيل ربط المعاملات، يمكنك تنفيذ استعلام باستخدام الربط المسمّى (named bindings):

```php
$results = DB::select('select * from users where id = :id', ['id' => 1]);
```

<a name="running-an-insert-statement"></a>
#### تنفيذ عبارة insert

لتنفيذ عبارة `insert`، يمكنك استخدام التابع `insert` في الواجهة الساكنة `DB`. وكما في `select`، يقبل هذا التابع استعلام SQL وسيطًا أول، وقيم الربط وسيطًا ثانيًا:

```php
use Illuminate\Support\Facades\DB;

DB::insert('insert into users (id, name) values (?, ?)', [1, 'Marc']);
```

<a name="running-an-update-statement"></a>
#### تنفيذ عبارة update

يُستخدم التابع `update` لتحديث السجلات الموجودة في قاعدة البيانات. ويُرجع التابع عدد الصفوف التي تأثرت بالعبارة:

```php
use Illuminate\Support\Facades\DB;

$affected = DB::update(
    'update users set votes = 100 where name = ?',
    ['Anita']
);
```

<a name="running-a-delete-statement"></a>
#### تنفيذ عبارة delete

يُستخدم التابع `delete` لحذف السجلات من قاعدة البيانات. وكما في `update`، يُرجع التابع عدد الصفوف المتأثرة:

```php
use Illuminate\Support\Facades\DB;

$deleted = DB::delete('delete from users');
```

<a name="running-a-general-statement"></a>
#### تنفيذ عبارة عامة

بعض عبارات قاعدة البيانات لا تُرجع أي قيمة. ولهذا النوع من العمليات يمكنك استخدام التابع `statement` في الواجهة الساكنة `DB`:

```php
DB::statement('drop table users');
```

<a name="running-an-unprepared-statement"></a>
#### تنفيذ عبارة غير مُعدّة

قد ترغب أحيانًا في تنفيذ عبارة SQL دون ربط أي قيم. ويمكنك لذلك استخدام التابع `unprepared` في الواجهة الساكنة `DB`:

```php
DB::unprepared('update users set votes = 100 where name = "Dries"');
```

> [!WARNING]
> بما أن العبارات غير المُعدّة لا تربط المعاملات، فقد تكون عرضة لحقن SQL. ولا ينبغي أبدًا أن تسمح بوجود قيم يتحكم فيها المستخدم داخل عبارة غير مُعدّة.

<a name="implicit-commits-in-transactions"></a>
#### الاعتماد الضمني

عند استخدام التابعين `statement` و`unprepared` في الواجهة الساكنة `DB` داخل المعاملات (transactions)، يجب أن تحرص على تجنّب العبارات التي تسبب [اعتمادًا ضمنيًا](https://dev.mysql.com/doc/refman/8.0/en/implicit-commit.html) (implicit commit). تجعل هذه العبارات محرك قاعدة البيانات يعتمد المعاملة بأكملها بشكل غير مباشر، فيبقى Laravel غير مدرك لمستوى المعاملة في قاعدة البيانات. ومن أمثلة هذه العبارات إنشاء جدول في قاعدة البيانات:

```php
DB::unprepared('create table a (col varchar(1) null)');
```

يُرجى مراجعة دليل MySQL للاطلاع على [قائمة بجميع العبارات](https://dev.mysql.com/doc/refman/8.0/en/implicit-commit.html) التي تسبب اعتمادًا ضمنيًا.

<a name="using-multiple-database-connections"></a>
### استخدام عدة اتصالات بقواعد البيانات

إذا عرّف تطبيقك عدة اتصالات في ملف الإعدادات `config/database.php`، فيمكنك الوصول إلى كل اتصال عبر التابع `connection` الذي توفّره الواجهة الساكنة `DB`. ويجب أن يطابق اسم الاتصال الممرَّر إلى التابع `connection` أحد الاتصالات المدرجة في ملف الإعدادات `config/database.php`، أو اتصالًا مضبوطًا وقت التشغيل باستخدام الدالة المساعدة `config`:

```php
use Illuminate\Support\Facades\DB;

$users = DB::connection('sqlite')->select(/* ... */);
```

ويمكنك الوصول إلى نسخة PDO الخام التي يقوم عليها الاتصال باستخدام التابع `getPdo` على نسخة الاتصال:

```php
$pdo = DB::connection()->getPdo();
```

<a name="running-analytical-queries-on-vitess"></a>
### تنفيذ الاستعلامات التحليلية على Vitess

عند استخدام قاعدة بيانات Vitess، مثل PlanetScale، يمكنك استخدام التابع `olap` لتنفيذ استعلامات تحليلية باستخدام حِمل عمل OLAP:

```php
use Illuminate\Support\Facades\DB;

$totals = DB::connection('mysql')->olap(fn ($connection) => $connection->table('orders')
    ->selectRaw('customer_id, sum(total) as total')
    ->groupBy('customer_id')
    ->get()
);
```

يضبط Laravel حِمل العمل على اتصالَي القراءة والكتابة معًا، ثم يعيده إلى OLTP عند انتهاء دالة رد النداء، حتى لو رُمي استثناء. ويُرجع التابع `olap` نتيجة دالة رد النداء. وفي اتصالات MySQL التي لا تستخدم Vitess، تُنفَّذ دالة رد النداء دون تغيير حِمل العمل.

ويمكنك معرفة ما إذا كان اتصال MySQL يستخدم Vitess عبر التابع `isVitess`:

```php
$isVitess = DB::connection('mysql')->isVitess();
```

<a name="listening-for-query-events"></a>
### الاستماع إلى أحداث الاستعلام

إذا أردت تحديد دالة مغلقة (closure) تُستدعى عند كل استعلام SQL ينفّذه تطبيقك، فيمكنك استخدام التابع `listen` في الواجهة الساكنة `DB`. ويمكن أن يكون هذا التابع مفيدًا لتسجيل الاستعلامات أو تصحيح الأخطاء. ويمكنك تسجيل الدالة المغلقة المستمعة للاستعلامات في التابع `boot` داخل [مزوّد خدمة](/docs/{{version}}/providers) (service provider):

```php
<?php

namespace App\Providers;

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        DB::listen(function (QueryExecuted $query) {
            // $query->sql;
            // $query->bindings;
            // $query->time;
            // $query->toRawSql();
        });
    }
}
```

<a name="monitoring-cumulative-query-time"></a>
### مراقبة الزمن التراكمي للاستعلامات

من اختناقات الأداء الشائعة في تطبيقات الويب الحديثة الوقت الذي تقضيه في الاستعلام من قواعد البيانات. ولحسن الحظ، يمكن لـLaravel استدعاء دالة مغلقة أو دالة رد نداء من اختيارك عندما يقضي وقتًا أطول من اللازم في الاستعلام من قاعدة البيانات خلال طلب واحد. وللبدء، مرّر حدًّا لزمن الاستعلام (بالميلي ثانية) ودالة مغلقة إلى التابع `whenQueryingForLongerThan`. ويمكنك استدعاء هذا التابع في التابع `boot` داخل [مزوّد خدمة](/docs/{{version}}/providers):

```php
<?php

namespace App\Providers;

use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Database\Events\QueryExecuted;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        DB::whenQueryingForLongerThan(500, function (Connection $connection, QueryExecuted $event) {
            // Notify development team...
        });
    }
}
```

<a name="database-transactions"></a>
## معاملات قاعدة البيانات

يمكنك استخدام التابع `transaction` الذي توفّره الواجهة الساكنة `DB` لتنفيذ مجموعة من العمليات داخل معاملة (transaction) في قاعدة البيانات. فإذا رُمي استثناء داخل الدالة المغلقة للمعاملة، فسيُتراجع عن المعاملة تلقائيًا (rollback) ويُعاد رمي الاستثناء. وإذا نُفّذت الدالة المغلقة بنجاح، فستُعتمد المعاملة تلقائيًا (commit). ولا داعي للقلق بشأن التراجع أو الاعتماد يدويًا عند استخدام التابع `transaction`:

```php
use Illuminate\Support\Facades\DB;

DB::transaction(function () {
    DB::update('update users set votes = 1');

    DB::delete('delete from posts');
});
```

<a name="handling-deadlocks"></a>
#### التعامل مع الجمود

يقبل التابع `transaction` وسيطًا ثانيًا اختياريًا يحدد عدد المرات التي ينبغي فيها إعادة محاولة المعاملة عند حدوث الجمود (deadlock). وعند استنفاد هذه المحاولات، سيُرمى استثناء:

```php
use Illuminate\Support\Facades\DB;

DB::transaction(function () {
    DB::update('update users set votes = 1');

    DB::delete('delete from posts');
}, attempts: 5);
```

<a name="manually-using-transactions"></a>
#### استخدام المعاملات يدويًا

إذا أردت بدء معاملة يدويًا والتحكم الكامل في عمليات التراجع والاعتماد، فيمكنك استخدام التابع `beginTransaction` الذي توفّره الواجهة الساكنة `DB`:

```php
use Illuminate\Support\Facades\DB;

DB::beginTransaction();
```

ويمكنك التراجع عن المعاملة عبر التابع `rollBack`:

```php
DB::rollBack();
```

وأخيرًا، يمكنك اعتماد المعاملة عبر التابع `commit`:

```php
DB::commit();
```

> [!NOTE]
> تتحكم توابع المعاملات في الواجهة الساكنة `DB` في المعاملات الخاصة بكل من [منشئ الاستعلامات](/docs/{{version}}/queries) و[Eloquent ORM](/docs/{{version}}/eloquent).

<a name="connecting-to-the-database-cli"></a>
## الاتصال بواجهة سطر أوامر قاعدة البيانات

إذا أردت الاتصال بواجهة سطر أوامر قاعدة بياناتك (CLI)، فيمكنك استخدام أمر Artisan `db`:

```shell
php artisan db
```

وإذا لزم الأمر، يمكنك تحديد اسم اتصال قاعدة البيانات لاستخدام اتصال غير الاتصال الافتراضي:

```shell
php artisan db mysql
```

<a name="inspecting-your-databases"></a>
## فحص قواعد بياناتك

باستخدام أمرَي Artisan `db:show` و`db:table` يمكنك الحصول على نظرة قيّمة إلى قاعدة بياناتك وجداولها. ولعرض نظرة عامة على قاعدة بياناتك، تشمل حجمها ونوعها وعدد الاتصالات المفتوحة وملخصًا لجداولها، يمكنك استخدام الأمر `db:show`:

```shell
php artisan db:show
```

ويمكنك تحديد اتصال قاعدة البيانات الذي ينبغي فحصه بتمرير اسم الاتصال إلى الأمر عبر الخيار `--database`:

```shell
php artisan db:show --database=pgsql
```

وإذا أردت تضمين أعداد صفوف الجداول وتفاصيل عروض قاعدة البيانات (views) في مخرجات الأمر، فيمكنك تمرير الخيارين `--counts` و`--views` على التوالي. وفي قواعد البيانات الكبيرة قد يكون جلب أعداد الصفوف وتفاصيل العروض بطيئًا:

```shell
php artisan db:show --counts --views
```

بالإضافة إلى ذلك، يمكنك استخدام توابع `Schema` التالية لفحص قاعدة بياناتك:

```php
use Illuminate\Support\Facades\Schema;

$tables = Schema::getTables();
$views = Schema::getViews();
$columns = Schema::getColumns('users');
$indexes = Schema::getIndexes('users');
$foreignKeys = Schema::getForeignKeys('users');
```

وإذا أردت فحص اتصال بقاعدة بيانات غير الاتصال الافتراضي لتطبيقك، فيمكنك استخدام التابع `connection`:

```php
$columns = Schema::connection('sqlite')->getColumns('users');
```

<a name="table-overview"></a>
#### نظرة عامة على الجدول

إذا أردت الحصول على نظرة عامة على جدول بعينه في قاعدة بياناتك، فيمكنك تنفيذ أمر Artisan `db:table`. ويوفّر هذا الأمر نظرة عامة على جدول قاعدة البيانات، تشمل أعمدته وأنواعها وسماتها ومفاتيحه وفهارسه:

```shell
php artisan db:table users
```

<a name="monitoring-your-databases"></a>
## مراقبة قواعد بياناتك

باستخدام أمر Artisan `db:monitor` يمكنك توجيه Laravel إلى إطلاق الحدث `Illuminate\Database\Events\DatabaseBusy` إذا كانت قاعدة بياناتك تدير عددًا من الاتصالات المفتوحة يتجاوز حدًّا معيّنًا.

وللبدء، عليك جدولة الأمر `db:monitor` ليعمل [كل دقيقة](/docs/{{version}}/scheduling). ويقبل الأمر أسماء إعدادات اتصالات قواعد البيانات التي تريد مراقبتها، إضافةً إلى الحد الأقصى لعدد الاتصالات المفتوحة المسموح به قبل إطلاق الحدث:

```shell
php artisan db:monitor --databases=mysql,pgsql --max=100
```

لا تكفي جدولة هذا الأمر وحده لإطلاق إشعار ينبّهك إلى عدد الاتصالات المفتوحة. فعندما يصادف الأمر قاعدة بيانات يتجاوز عدد اتصالاتها المفتوحة الحد الذي حددته، سيُطلَق الحدث `DatabaseBusy`. وعليك الاستماع إلى هذا الحدث داخل `AppServiceProvider` في تطبيقك لإرسال إشعار إليك أو إلى فريق التطوير لديك:

```php
use App\Notifications\DatabaseApproachingMaxConnections;
use Illuminate\Database\Events\DatabaseBusy;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(function (DatabaseBusy $event) {
        Notification::route('mail', 'dev@example.com')
            ->notify(new DatabaseApproachingMaxConnections(
                $event->connectionName,
                $event->connections
            ));
    });
}
```
