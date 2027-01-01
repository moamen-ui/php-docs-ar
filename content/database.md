# قاعدة البيانات: البداية

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [اتصالات القراءة والكتابة](#read-and-write-connections)
    - [اتصالات PostgreSQL المجمّعة](#pooled-postgresql-connections)
- [تنفيذ الـ SQL queries](#running-queries)
    - [استخدام عدة اتصالات بقواعد البيانات](#using-multiple-database-connections)
    - [تنفيذ الـ queries التحليلية على Vitess](#running-analytical-queries-on-vitess)
    - [الاستماع إلى أحداث الـ query](#listening-for-query-events)
    - [مراقبة الزمن التراكمي للـ queries](#monitoring-cumulative-query-time)
- [الـ transactions في قاعدة البيانات](#database-transactions)
- [الاتصال بالـ CLI الخاص بقاعدة البيانات](#connecting-to-the-database-cli)
- [فحص قواعد بياناتك](#inspecting-your-databases)
- [مراقبة قواعد بياناتك](#monitoring-your-databases)

<a name="introduction"></a>
## مقدمة

يكاد كل تطبيق ويب حديث يتفاعل مع قاعدة بيانات. ويجعل Laravel التعامل مع قواعد البيانات بسيطًا للغاية عبر مجموعة متنوعة من قواعد البيانات المدعومة، سواء باستخدام SQL الخام، أو [الـ query builder السلس (fluent)](/docs/{{version}}/queries)، أو [Eloquent ORM](/docs/{{version}}/eloquent). ويوفّر Laravel حاليًا دعمًا رسميًا لخمس قواعد بيانات:

<div class="content-list" markdown="1">

- MariaDB 10.3+ ([سياسة الإصدارات](https://mariadb.org/about/#maintenance-policy))
- MySQL 5.7+ ([سياسة الإصدارات](https://en.wikipedia.org/wiki/MySQL#Release_history))
- PostgreSQL 10.0+ ([سياسة الإصدارات](https://www.postgresql.org/support/versioning/))
- SQLite 3.26.0+
- SQL Server 2017+ ([سياسة الإصدارات](https://docs.microsoft.com/en-us/lifecycle/products/?products=sql-server))

</div>

بالإضافة إلى ذلك، تُدعم MongoDB عبر الـ package `mongodb/laravel-mongodb` الذي تتولى MongoDB صيانته رسميًا. راجع توثيق [Laravel MongoDB](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/) لمزيد من المعلومات.

<a name="configuration"></a>
### الإعدادات

توجد إعدادات خدمات قاعدة البيانات في Laravel داخل ملف الإعدادات `config/database.php` في تطبيقك. ويمكنك في هذا الملف تعريف جميع اتصالات قاعدة البيانات، وتحديد الاتصال الذي ينبغي استخدامه افتراضيًا. وتعتمد معظم خيارات الإعدادات في هذا الملف على قيم متغيرات البيئة (environment variable) في تطبيقك. ويحتوي الملف على أمثلة لمعظم أنظمة قواعد البيانات التي يدعمها Laravel.

افتراضيًا، تكون [إعدادات البيئة](/docs/{{version}}/configuration#environment-configuration) النموذجية في Laravel جاهزة للعمل مع [Laravel Sail](/docs/{{version}}/sail)، وهو إعداد Docker لتطوير تطبيقات Laravel على جهازك المحلي. ومع ذلك، يمكنك تعديل إعدادات قاعدة البيانات بحسب حاجتك لقاعدة بياناتك المحلية.

<a name="sqlite-configuration"></a>
#### إعدادات SQLite

تُحفظ قواعد بيانات SQLite في ملف واحد على نظام الملفات لديك. ويمكنك إنشاء قاعدة بيانات SQLite جديدة باستخدام الأمر `touch` في الطرفية (terminal): `touch database/database.sqlite`. وبعد إنشاء قاعدة البيانات، يمكنك بسهولة ضبط متغيرات البيئة (environment variable) لتشير إليها، وذلك بوضع المسار المطلق لقاعدة البيانات في متغير البيئة `DB_DATABASE`:

```ini
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/database.sqlite
```

افتراضيًا، تكون قيود (constraint) المفاتيح الأجنبية (foreign key) مفعّلة في اتصالات SQLite. وإذا أردت تعطيلها، فعليك ضبط متغير البيئة `DB_FOREIGN_KEYS` على القيمة `false`:

```ini
DB_FOREIGN_KEYS=false
```

> [!NOTE]
> إذا استخدمت [مثبّت Laravel](/docs/{{version}}/installation#creating-a-laravel-project) لإنشاء تطبيق Laravel واخترت SQLite قاعدةً للبيانات، فسينشئ Laravel تلقائيًا الملف `database/database.sqlite` ويشغّل [الـ database migrations](/docs/{{version}}/migrations) الافتراضية نيابةً عنك.

<a name="mssql-configuration"></a>
#### إعدادات Microsoft SQL Server

لاستخدام قاعدة بيانات Microsoft SQL Server، عليك التأكد من تثبيت امتدادَي PHP `sqlsrv` و`pdo_sqlsrv`، إضافةً إلى أي dependencies قد يحتاجان إليها مثل الـ Microsoft SQL ODBC driver.

<a name="configuration-using-urls"></a>
#### الإعدادات باستخدام الـ URLs

عادةً تُضبط اتصالات قاعدة البيانات باستخدام عدة قيم إعدادات مثل `host` و`database` و`username` و`password` وغيرها. ولكل قيمة من هذه القيم متغير بيئة (environment variable) مقابل لها. وهذا يعني أنك عند ضبط معلومات اتصال قاعدة البيانات على خادم (server) الإنتاج تحتاج إلى إدارة عدة متغيرات بيئة.

يوفّر بعض الـ providers لقواعد البيانات المُدارة مثل AWS وHeroku «URL» واحدًا لقاعدة البيانات، يحتوي على جميع معلومات الاتصال بها في سلسلة نصية (string) واحدة. وقد يبدو الـ database URL النموذجي كما يلي:

```html
mysql://root:password@127.0.0.1/forge?charset=UTF-8
```

وتتبع هذه الـ URLs عادةً صيغة قياسية متعارفًا عليها:

```html
driver://username:password@host:port/database?options
```

ولتسهيل الأمر، يدعم Laravel هذه الـ URLs بديلًا عن ضبط قاعدة البيانات بعدة خيارات إعدادات. فإذا وُجد خيار الإعدادات `url` (أو متغير البيئة المقابل `DB_URL`)، فسيُستخدم لاستخراج معلومات الاتصال بقاعدة البيانات وبيانات الاعتماد.

<a name="read-and-write-connections"></a>
### اتصالات القراءة والكتابة

قد ترغب أحيانًا في استخدام اتصال واحد بقاعدة البيانات لعبارات SELECT، واتصال آخر لعبارات INSERT وUPDATE وDELETE. ويجعل Laravel ذلك أمرًا سهلًا، وسيُستخدم الاتصال المناسب دائمًا سواء كنت تستخدم الـ queries الخام أو الـ query builder أو Eloquent ORM.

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

لاحظ أنه أُضيفت ثلاثة مفاتيح إلى مصفوفة (array) الإعدادات: `read` و`write` و`sticky`. وقيمة كل من المفتاحين `read` و`write` مصفوفة تحتوي على مفتاح واحد هو `host`. أما بقية خيارات قاعدة البيانات لاتصالَي `read` و`write` فستُدمج من مصفوفة إعدادات `mysql` الرئيسية.

لا تحتاج إلى وضع عناصر في المصفوفتين `read` و`write` إلا إذا أردت تجاوز (override) القيم الموجودة في مصفوفة `mysql` الرئيسية. لذلك سيُستخدم في هذه الحالة العنوان `192.168.1.1` مضيفًا لاتصال «القراءة»، بينما سيُستخدم `192.168.1.3` لاتصال «الكتابة». وستُشارَك بيانات اعتماد قاعدة البيانات والبادئة ومجموعة المحارف وجميع الخيارات الأخرى في مصفوفة `mysql` الرئيسية بين الاتصالين. وعندما توجد عدة قيم في مصفوفة الإعدادات `host`، سيُختار مضيف قاعدة البيانات عشوائيًا لكل طلب (request).

<a name="the-sticky-option"></a>
#### الخيار `sticky`

الخيار `sticky` قيمة *اختيارية* تتيح قراءة السجلات التي كُتبت في قاعدة البيانات خلال دورة الطلب (request) الحالية فور كتابتها. فإذا كان الخيار `sticky` مفعّلًا وجرت عملية «كتابة» على قاعدة البيانات خلال دورة الطلب الحالية، فستستخدم أي عمليات «قراءة» لاحقة اتصال «الكتابة». وهذا يضمن إمكانية قراءة أي بيانات كُتبت خلال دورة الطلب مباشرةً من قاعدة البيانات في الطلب نفسه. وأنت من يقرر ما إذا كان هذا السلوك مناسبًا لتطبيقك.

وإذا أردت تنفيذ عمليات كتابة دون تفعيل سلوك الالتصاق (stickiness) لعمليات القراءة اللاحقة (مثل تحديث تقدّم الـ job أو تسجيل طوابع زمنية للتدقيق)، فيمكنك تنفيذ العمليات داخل الدالة `withoutAffectingStickiness`:

```php
use Illuminate\Support\Facades\DB;

DB::withoutAffectingStickiness(function () {
    DB::table('jobs')->where('id', $jobId)->update(['started_at' => now()]);
});

// Subsequent reads will continue using the read connection...
```

<a name="preventing-stale-database-reads"></a>
#### منع قراءة بيانات قديمة من قاعدة البيانات

بينما يؤثر الخيار `sticky` في الطلب (request) الحالي فقط، يتيح الـ middleware `Illuminate\Foundation\Http\Middleware\PreventStaleDatabaseReads` للطلبات اللاحقة ضمن الـ session نفسه قراءة البيانات المكتوبة حديثًا من اتصال الكتابة. ويساعد هذا في منع المستخدمين من رؤية بيانات قديمة ريثما تلحق نسخ القراءة المتماثلة (read replicas) بقاعدة بيانات الكتابة.

ولتفعيل هذا السلوك، أضف الـ middleware إلى الـ middleware group `web` في ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\PreventStaleDatabaseReads;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [
        PreventStaleDatabaseReads::class,
    ]);
})
```

يتتبع الـ middleware عمليات الكتابة على اتصال قاعدة البيانات الافتراضي في الـ session الخاص بالمستخدم. وافتراضيًا، تستخدم الطلبات اتصال الكتابة لعمليات القراءة على ذلك الاتصال إذا جاءت خلال ثانيتين من عملية كتابة. ويمكنك تخصيص هذه المدة باستخدام الدالة `for` في الـ middleware:

```php
$middleware->web(append: [
    PreventStaleDatabaseReads::for(5),
]);
```

ولأن هذا الـ middleware يعتمد على الـ session، فيجب أن يعمل بعد الـ middleware `Illuminate\Session\Middleware\StartSession`. ولا يؤثر في عمليات القراءة التي تجريها sessions أخرى أو التي تجري على اتصالات قواعد بيانات أخرى.

<a name="using-the-write-connection-for-reads"></a>
#### استخدام اتصال الكتابة لعمليات القراءة

إذا أردت التأكد من أن جميع عمليات القراءة على اتصال معيّن تستخدم قاعدة بيانات الكتابة أثناء تنفيذ الـ callback، فيمكنك استخدام الدالة `usingWritePdo` في الاتصال:

```php
use Illuminate\Support\Facades\DB;

$users = DB::connection()->usingWritePdo(fn ($connection) => $connection->table('users')->get());
```

وينطبق هذا أيضًا على الـ queries في Eloquent وعلى الـ queries الخاصة بالعلاقات (relationship) المنفَّذة داخل الـ callback عبر الاتصال نفسه. وتُرجع الدالة نتيجة الـ callback، وتستعيد تفضيل القراءة السابق للاتصال عند انتهاء الـ callback، حتى لو رُمي استثناء (exception).

<a name="pooled-postgresql-connections"></a>
### اتصالات PostgreSQL المجمّعة

يوفّر كثير من الـ providers المُدارة لـ PostgreSQL تجميعًا للاتصالات (connection pooling) بنمط الـ transaction عبر خدمات مثل PgBouncer أو توسيط الاتصالات (connection proxying). وهذه المجمّعات مثالية للـ queries في التطبيق، لكن بعض عمليات الـ schema والـ migrations وأوامر الصيانة تتطلب اتصالًا مباشرًا بقاعدة البيانات.

ولاستخدام مجمّع بنمط الـ transaction مع PostgreSQL، اضبط الاتصال المجمّع كالمعتاد وقدّم تفاصيل الاتصال المباشر عبر خيار الإعدادات `direct`:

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

ويستخدم Laravel الاتصال المباشر تلقائيًا للـ migrations، وتفريغ الـ schema واستعادته (dumps and restores)، والأوامر `db:wipe` و`db:show` و`db:table`. ويستخدم الأمر `db` أيضًا الاتصال المباشر افتراضيًا عندما يكون وضع التجميع مفعّلًا ويكون اتصال مباشر مضبوطًا؛ ويمكنك تمرير الخيار `--pooled` لاستخدام الاتصال المجمّع بدلًا من ذلك:

```shell
php artisan db --pooled
```

وإذا احتجت إلى استخدام الاتصال المباشر صراحةً في تطبيقك، فأضف اللاحقة `::direct` إلى اسم الاتصال:

```php
DB::connection('pgsql::direct')->statement('create extension if not exists "uuid-ossp"');
```

<a name="running-queries"></a>
## تنفيذ الـ SQL queries

بعد ضبط اتصال قاعدة البيانات، يمكنك تنفيذ الـ queries باستخدام الـ facade `DB`. ويغطي هذا الـ facade كل نوع من الـ queries: `select` و`update` و`insert` و`delete` و`statement`.

<a name="running-a-select-query"></a>
#### تنفيذ select query

لتنفيذ SELECT query أساسي، يمكنك استخدام الدالة `select` في الـ facade `DB`:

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

الوسيط (argument) الأول الممرَّر إلى الدالة `select` هو الـ SQL query، أما الوسيط الثاني فهو الـ parameter bindings التي يلزم ربطها بالـ query. وتكون هذه عادةً قيم قيود (constraint) عبارة `where`. ويوفّر الـ parameter binding الحماية من حقن SQL (SQL injection).

تُرجع الدالة `select` دائمًا مصفوفة `array` من النتائج. وكل نتيجة داخل المصفوفة كائن (object) PHP من النوع `stdClass` يمثّل سجلًا من قاعدة البيانات:

```php
use Illuminate\Support\Facades\DB;

$users = DB::select('select * from users');

foreach ($users as $user) {
    echo $user->name;
}
```

<a name="selecting-scalar-values"></a>
#### جلب القيم المفردة

قد يُنتج الـ query في قاعدة البيانات أحيانًا قيمة مفردة (scalar) واحدة. وبدلًا من اضطرارك إلى استخراج هذه القيمة من كائن (object) السجل، يتيح لك Laravel جلبها مباشرةً باستخدام الدالة `scalar`:

```php
$burgers = DB::scalar(
    "select count(case when food = 'burger' then 1 end) as burgers from menu"
);
```

<a name="selecting-multiple-result-sets"></a>
#### جلب عدة مجموعات نتائج

إذا كان تطبيقك يستدعي إجراءات مخزّنة (stored procedures) تُرجع عدة مجموعات نتائج، فيمكنك استخدام الدالة `selectResultSets` لجلب جميع مجموعات النتائج التي يُرجعها الإجراء المخزّن:

```php
[$options, $notifications] = DB::selectResultSets(
    "CALL get_user_options_and_notifications(?)", [$request->user()->id]
);
```

<a name="using-named-bindings"></a>
#### استخدام الـ named bindings

بدلًا من استخدام `?` لتمثيل الـ parameter bindings، يمكنك تنفيذ query باستخدام الـ named bindings:

```php
$results = DB::select('select * from users where id = :id', ['id' => 1]);
```

<a name="running-an-insert-statement"></a>
#### تنفيذ عبارة insert

لتنفيذ عبارة `insert`، يمكنك استخدام الدالة `insert` في الـ facade `DB`. وكما في `select`، تقبل هذه الدالة الـ SQL query وسيطًا (argument) أول، والـ bindings وسيطًا ثانيًا:

```php
use Illuminate\Support\Facades\DB;

DB::insert('insert into users (id, name) values (?, ?)', [1, 'Marc']);
```

<a name="running-an-update-statement"></a>
#### تنفيذ عبارة update

تُستخدم الدالة `update` لتحديث السجلات الموجودة في قاعدة البيانات. وتُرجع الدالة عدد الصفوف التي تأثرت بالعبارة:

```php
use Illuminate\Support\Facades\DB;

$affected = DB::update(
    'update users set votes = 100 where name = ?',
    ['Anita']
);
```

<a name="running-a-delete-statement"></a>
#### تنفيذ عبارة delete

تُستخدم الدالة `delete` لحذف السجلات من قاعدة البيانات. وكما في `update`، تُرجع الدالة عدد الصفوف المتأثرة:

```php
use Illuminate\Support\Facades\DB;

$deleted = DB::delete('delete from users');
```

<a name="running-a-general-statement"></a>
#### تنفيذ عبارة عامة

بعض عبارات قاعدة البيانات لا تُرجع أي قيمة. ولهذا النوع من العمليات يمكنك استخدام الدالة `statement` في الـ facade `DB`:

```php
DB::statement('drop table users');
```

<a name="running-an-unprepared-statement"></a>
#### تنفيذ عبارة غير مُعدّة

قد ترغب أحيانًا في تنفيذ عبارة SQL دون ربط أي قيم. ويمكنك لذلك استخدام الدالة `unprepared` في الـ facade `DB`:

```php
DB::unprepared('update users set votes = 100 where name = "Dries"');
```

> [!WARNING]
> بما أن العبارات غير المُعدّة لا تربط المعاملات (parameter)، فقد تكون عرضة لحقن SQL. ولا ينبغي أبدًا أن تسمح بوجود قيم يتحكم فيها المستخدم داخل عبارة غير مُعدّة.

<a name="implicit-commits-in-transactions"></a>
#### الاعتماد الضمني

عند استخدام الدالتين `statement` و`unprepared` في الـ facade `DB` داخل الـ transactions، يجب أن تحرص على تجنّب العبارات التي تسبب [اعتمادًا ضمنيًا](https://dev.mysql.com/doc/refman/8.0/en/implicit-commit.html) (implicit commit). تجعل هذه العبارات محرك قاعدة البيانات يعتمد الـ transaction بأكمله بشكل غير مباشر، فيبقى Laravel غير مدرك لمستوى الـ transaction في قاعدة البيانات. ومن أمثلة هذه العبارات إنشاء جدول في قاعدة البيانات:

```php
DB::unprepared('create table a (col varchar(1) null)');
```

يُرجى مراجعة دليل MySQL للاطلاع على [قائمة بجميع العبارات](https://dev.mysql.com/doc/refman/8.0/en/implicit-commit.html) التي تسبب اعتمادًا ضمنيًا.

<a name="using-multiple-database-connections"></a>
### استخدام عدة اتصالات بقواعد البيانات

إذا عرّف تطبيقك عدة اتصالات في ملف الإعدادات `config/database.php`، فيمكنك الوصول إلى كل اتصال عبر الدالة `connection` التي يوفّرها الـ facade `DB`. ويجب أن يطابق اسم الاتصال الممرَّر إلى الدالة `connection` أحد الاتصالات المدرجة في ملف الإعدادات `config/database.php`، أو اتصالًا مضبوطًا وقت التشغيل (runtime) باستخدام الـ helper `config`:

```php
use Illuminate\Support\Facades\DB;

$users = DB::connection('sqlite')->select(/* ... */);
```

ويمكنك الوصول إلى نسخة (instance) PDO الخام التي يقوم عليها الاتصال باستخدام الدالة `getPdo` على نسخة الاتصال:

```php
$pdo = DB::connection()->getPdo();
```

<a name="running-analytical-queries-on-vitess"></a>
### تنفيذ الـ queries التحليلية على Vitess

عند استخدام قاعدة بيانات Vitess، مثل PlanetScale، يمكنك استخدام الدالة `olap` لتنفيذ queries تحليلية باستخدام حِمل عمل OLAP:

```php
use Illuminate\Support\Facades\DB;

$totals = DB::connection('mysql')->olap(fn ($connection) => $connection->table('orders')
    ->selectRaw('customer_id, sum(total) as total')
    ->groupBy('customer_id')
    ->get()
);
```

يضبط Laravel حِمل العمل على اتصالَي القراءة والكتابة معًا، ثم يعيده إلى OLTP عند انتهاء الـ callback، حتى لو رُمي استثناء (exception). وتُرجع الدالة `olap` نتيجة الـ callback. وفي اتصالات MySQL التي لا تستخدم Vitess، يُنفَّذ الـ callback دون تغيير حِمل العمل.

ويمكنك معرفة ما إذا كان اتصال MySQL يستخدم Vitess عبر الدالة `isVitess`:

```php
$isVitess = DB::connection('mysql')->isVitess();
```

<a name="listening-for-query-events"></a>
### الاستماع إلى أحداث الـ query

إذا أردت تحديد closure يُستدعى عند كل SQL query ينفّذه تطبيقك، فيمكنك استخدام الدالة `listen` في الـ facade `DB`. ويمكن أن تكون هذه الدالة مفيدة لتسجيل الـ queries أو تصحيح الأخطاء. ويمكنك تسجيل الـ closure الذي يستمع إلى الـ queries في الدالة `boot` داخل [الـ service provider](/docs/{{version}}/providers):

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
### مراقبة الزمن التراكمي للـ queries

من اختناقات الأداء الشائعة في تطبيقات الويب الحديثة الوقت الذي تقضيه في تنفيذ الـ queries على قواعد البيانات. ولحسن الحظ، يمكن لـ Laravel استدعاء closure أو callback من اختيارك عندما يقضي وقتًا أطول من اللازم في تنفيذ الـ queries على قاعدة البيانات خلال طلب (request) واحد. وللبدء، مرّر حدًّا لزمن الـ query (بالميلي ثانية) مع closure إلى الدالة `whenQueryingForLongerThan`. ويمكنك استدعاءها داخل الدالة `boot` في [الـ service provider](/docs/{{version}}/providers):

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
## الـ transactions في قاعدة البيانات

يمكنك استخدام الدالة `transaction` التي يوفّرها الـ facade `DB` لتنفيذ مجموعة من العمليات داخل transaction في قاعدة البيانات. فإذا رُمي استثناء (exception) داخل الـ closure الخاص بالـ transaction، فسيُتراجع عن الـ transaction تلقائيًا (rollback) ويُعاد رمي الاستثناء. وإذا نُفّذ الـ closure بنجاح، فسيُعتمد الـ transaction تلقائيًا (commit). ولا داعي للقلق بشأن التراجع أو الاعتماد يدويًا عند استخدام الدالة `transaction`:

```php
use Illuminate\Support\Facades\DB;

DB::transaction(function () {
    DB::update('update users set votes = 1');

    DB::delete('delete from posts');
});
```

<a name="handling-deadlocks"></a>
#### التعامل مع الـ deadlocks

تقبل الدالة `transaction` وسيطًا (argument) ثانيًا اختياريًا يحدد عدد المرات التي ينبغي فيها إعادة محاولة الـ transaction عند حدوث deadlock. وعند استنفاد هذه المحاولات، سيُرمى استثناء (exception):

```php
use Illuminate\Support\Facades\DB;

DB::transaction(function () {
    DB::update('update users set votes = 1');

    DB::delete('delete from posts');
}, attempts: 5);
```

<a name="manually-using-transactions"></a>
#### استخدام الـ transactions يدويًا

إذا أردت بدء transaction يدويًا والتحكم الكامل في عمليات التراجع (rollback) والاعتماد (commit)، فيمكنك استخدام الدالة `beginTransaction` التي يوفّرها الـ facade `DB`:

```php
use Illuminate\Support\Facades\DB;

DB::beginTransaction();
```

ويمكنك التراجع عن الـ transaction عبر الدالة `rollBack`:

```php
DB::rollBack();
```

وأخيرًا، يمكنك اعتماد الـ transaction عبر الدالة `commit`:

```php
DB::commit();
```

> [!NOTE]
> تتحكم دوال الصنف (method) الخاصة بالـ transactions في الـ facade `DB` في الـ transactions الخاصة بكل من [الـ query builder](/docs/{{version}}/queries) و[Eloquent ORM](/docs/{{version}}/eloquent).

<a name="connecting-to-the-database-cli"></a>
## الاتصال بالـ CLI الخاص بقاعدة البيانات

إذا أردت الاتصال بالـ CLI الخاص بقاعدة بياناتك، فيمكنك استخدام أمر Artisan `db`:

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

وإذا أردت تضمين أعداد صفوف الجداول وتفاصيل الـ views في قاعدة البيانات في مخرجات الأمر، فيمكنك تمرير الخيارين `--counts` و`--views` على التوالي. وفي قواعد البيانات الكبيرة قد يكون جلب أعداد الصفوف وتفاصيل الـ views بطيئًا:

```shell
php artisan db:show --counts --views
```

بالإضافة إلى ذلك، يمكنك استخدام الدوال التالية في `Schema` لفحص قاعدة بياناتك:

```php
use Illuminate\Support\Facades\Schema;

$tables = Schema::getTables();
$views = Schema::getViews();
$columns = Schema::getColumns('users');
$indexes = Schema::getIndexes('users');
$foreignKeys = Schema::getForeignKeys('users');
```

وإذا أردت فحص اتصال بقاعدة بيانات غير الاتصال الافتراضي لتطبيقك، فيمكنك استخدام الدالة `connection`:

```php
$columns = Schema::connection('sqlite')->getColumns('users');
```

<a name="table-overview"></a>
#### نظرة عامة على الجدول

إذا أردت الحصول على نظرة عامة على جدول بعينه في قاعدة بياناتك، فيمكنك تنفيذ أمر Artisan `db:table`. ويوفّر هذا الأمر نظرة عامة على جدول قاعدة البيانات، تشمل أعمدته وأنواعها (type) وسماتها (attribute) ومفاتيحه وفهارسه (index):

```shell
php artisan db:table users
```

<a name="monitoring-your-databases"></a>
## مراقبة قواعد بياناتك

باستخدام أمر Artisan `db:monitor` يمكنك توجيه Laravel إلى عمل dispatch لحدث (event) `Illuminate\Database\Events\DatabaseBusy` إذا كانت قاعدة بياناتك تدير عددًا من الاتصالات المفتوحة يتجاوز حدًّا معيّنًا.

وللبدء، عليك جدولة الأمر `db:monitor` ليعمل [كل دقيقة](/docs/{{version}}/scheduling). ويقبل الأمر أسماء إعدادات اتصالات قواعد البيانات التي تريد مراقبتها، إضافةً إلى الحد الأقصى لعدد الاتصالات المفتوحة المسموح به قبل عمل dispatch للحدث:

```shell
php artisan db:monitor --databases=mysql,pgsql --max=100
```

لا تكفي جدولة هذا الأمر وحده لإطلاق إشعار ينبّهك إلى عدد الاتصالات المفتوحة. فعندما يصادف الأمر قاعدة بيانات يتجاوز عدد اتصالاتها المفتوحة الحد الذي حددته، سيجري عمل dispatch للحدث `DatabaseBusy`. وعليك الاستماع إلى هذا الحدث داخل `AppServiceProvider` في تطبيقك لإرسال إشعار إليك أو إلى فريق التطوير لديك:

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
