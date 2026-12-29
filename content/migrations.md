# قاعدة البيانات: التهجيرات

- [مقدمة](#introduction)
- [إنشاء التهجيرات](#generating-migrations)
    - [دمج التهجيرات](#squashing-migrations)
- [بنية التهجير](#migration-structure)
- [تنفيذ التهجيرات](#running-migrations)
    - [التراجع عن التهجيرات](#rolling-back-migrations)
- [الجداول](#tables)
    - [إنشاء الجداول](#creating-tables)
    - [تحديث الجداول](#updating-tables)
    - [إعادة تسمية الجداول وحذفها](#renaming-and-dropping-tables)
- [الأعمدة](#columns)
    - [إنشاء الأعمدة](#creating-columns)
    - [أنواع الأعمدة المتاحة](#available-column-types)
    - [معدّلات الأعمدة](#column-modifiers)
    - [تعديل الأعمدة](#modifying-columns)
    - [إعادة تسمية الأعمدة](#renaming-columns)
    - [حذف الأعمدة](#dropping-columns)
- [الفهارس](#indexes)
    - [إنشاء الفهارس](#creating-indexes)
    - [إعادة تسمية الفهارس](#renaming-indexes)
    - [حذف الفهارس](#dropping-indexes)
    - [قيود المفاتيح الأجنبية](#foreign-key-constraints)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

التهجيرات (migrations) أشبه بنظام التحكم في الإصدارات لقاعدة بياناتك، فهي تتيح لفريقك تعريف مخطط (schema) قاعدة بيانات التطبيق ومشاركته. إذا اضطررت يومًا إلى أن تطلب من زميل أن يضيف عمودًا يدويًا إلى مخطط قاعدة بياناته المحلية بعد سحب تغييراتك من نظام التحكم في المصدر، فقد واجهت المشكلة التي تحلّها تهجيرات قاعدة البيانات.

توفّر [الواجهة الساكنة (facade)](/docs/{{version}}/facades) المسماة `Schema` في Laravel دعمًا لإنشاء الجداول والتعامل معها بصورة مستقلة عن نوع قاعدة البيانات، وذلك في جميع أنظمة قواعد البيانات التي يدعمها Laravel. وعادةً تستخدم التهجيرات هذه الواجهة الساكنة لإنشاء جداول قاعدة البيانات وأعمدتها وتعديلها.

<a name="generating-migrations"></a>
## إنشاء التهجيرات

يمكنك استخدام [أمر Artisan](/docs/{{version}}/artisan) المسمى `make:migration` لإنشاء تهجير لقاعدة البيانات. سيوضع التهجير الجديد في المجلد `database/migrations`. ويحتوي اسم كل ملف تهجير على طابع زمني يتيح لـLaravel تحديد ترتيب التهجيرات:

```shell
php artisan make:migration create_flights_table
```

سيستخدم Laravel اسم التهجير لمحاولة تخمين اسم الجدول، وتخمين ما إذا كان التهجير سينشئ جدولًا جديدًا. فإن استطاع Laravel استنتاج اسم الجدول من اسم التهجير، فسيضع هذا الجدول مسبقًا في ملف التهجير المُنشأ. وإلا فيمكنك ببساطة تحديد الجدول يدويًا في ملف التهجير.

إذا أردت تحديد مسار مخصص للتهجير المُنشأ، فيمكنك استخدام الخيار `--path` عند تنفيذ الأمر `make:migration`. ويجب أن يكون المسار المعطى نسبيًا إلى المسار الأساسي لتطبيقك.

> [!NOTE]
> يمكن تخصيص الملفات النموذجية (stubs) الخاصة بالتهجيرات باستخدام [نشر الملفات النموذجية](/docs/{{version}}/artisan#stub-customization).

<a name="squashing-migrations"></a>
### دمج التهجيرات

أثناء تطوير تطبيقك، قد تتراكم لديك تهجيرات أكثر فأكثر مع الوقت. وقد يؤدي ذلك إلى تضخم المجلد `database/migrations` بمئات التهجيرات. وإذا شئت، يمكنك «دمج» (squash) تهجيراتك في ملف SQL واحد. للبدء، نفّذ الأمر `schema:dump`:

```shell
php artisan schema:dump

# Dump the current database schema and prune all existing migrations...
php artisan schema:dump --prune
```

عند تنفيذ هذا الأمر سيكتب Laravel ملف «مخطط» (schema) في المجلد `database/schema` داخل تطبيقك. ويطابق اسم ملف المخطط اسم اتصال قاعدة البيانات. وعندئذ، حين تحاول تهجير قاعدة بياناتك ولم يكن قد نُفّذ أي تهجير آخر، سينفّذ Laravel أولًا عبارات SQL الموجودة في ملف المخطط الخاص باتصال قاعدة البيانات الذي تستخدمه. وبعد تنفيذ عبارات SQL في ملف المخطط، سينفّذ Laravel ما تبقّى من التهجيرات التي لم تكن جزءًا من تفريغ المخطط.

إذا كانت اختبارات تطبيقك تستخدم اتصال قاعدة بيانات مختلفًا عن الذي تستخدمه عادةً أثناء التطوير المحلي، فتأكد من أنك فرّغت ملف مخطط باستخدام ذلك الاتصال حتى تتمكن اختباراتك من بناء قاعدة بياناتك. وقد يناسبك فعل ذلك بعد تفريغ اتصال قاعدة البيانات الذي تستخدمه عادةً أثناء التطوير المحلي:

```shell
php artisan schema:dump
php artisan schema:dump --database=testing --prune
```

يجب أن تُودع ملف مخطط قاعدة بياناتك في نظام التحكم في المصدر، حتى يتمكن المطورون الجدد في فريقك من إنشاء البنية الأولية لقاعدة بيانات تطبيقك بسرعة.

> [!WARNING]
> دمج التهجيرات متاح فقط لقواعد بيانات MariaDB وMySQL وPostgreSQL وSQLite، ويستخدم عميل سطر الأوامر الخاص بقاعدة البيانات.

<a name="migration-structure"></a>
## بنية التهجير

يحتوي صنف التهجير على تابعين: `up` و`down`. يُستخدم التابع `up` لإضافة جداول أو أعمدة أو فهارس جديدة إلى قاعدة بياناتك، بينما يجب أن يعكس التابع `down` العمليات التي نفّذها التابع `up`.

وداخل كلا التابعين يمكنك استخدام منشئ المخططات (schema builder) في Laravel لإنشاء الجداول وتعديلها بصياغة معبّرة. ولمعرفة جميع التوابع المتاحة في منشئ `Schema`، [اطّلع على توثيقه](#creating-tables). فعلى سبيل المثال، ينشئ التهجير التالي جدولًا اسمه `flights`:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('flights', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('airline');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::drop('flights');
    }
};
```

<a name="setting-the-migration-connection"></a>
#### تحديد اتصال التهجير

إذا كان تهجيرك سيتعامل مع اتصال قاعدة بيانات غير اتصال قاعدة البيانات الافتراضي في تطبيقك، فيجب أن تضبط الخاصية `$connection` في التهجير:

```php
/**
 * The database connection that should be used by the migration.
 *
 * @var string
 */
protected $connection = 'pgsql';

/**
 * Run the migrations.
 */
public function up(): void
{
    // ...
}
```

<a name="skipping-migrations"></a>
#### تخطي التهجيرات

أحيانًا يكون التهجير مخصصًا لدعم ميزة لم تُفعَّل بعد، ولا تريد تنفيذه الآن. في هذه الحالة يمكنك تعريف التابع `shouldRun` في التهجير. فإذا أرجع التابع `shouldRun` القيمة `false`، فسيُتخطّى التهجير:

```php
use App\Models\Flight;
use Laravel\Pennant\Feature;

/**
 * Determine if this migration should run.
 */
public function shouldRun(): bool
{
    return Feature::active(Flight::class);
}
```

<a name="running-migrations"></a>
## تنفيذ التهجيرات

لتنفيذ جميع التهجيرات المعلّقة لديك، نفّذ أمر Artisan المسمى `migrate`:

```shell
php artisan migrate
```

إذا أردت معرفة التهجيرات التي نُفّذت بالفعل والتي ما زالت معلّقة، فيمكنك استخدام أمر Artisan المسمى `migrate:status`:

```shell
php artisan migrate:status
```

إذا مرّرت الخيار `--step` إلى الأمر `migrate`، فسينفّذ الأمر كل تهجير في دفعة (batch) مستقلة، مما يتيح لك لاحقًا التراجع عن تهجيرات فردية باستخدام الأمر `migrate:rollback`:

```shell
php artisan migrate --step
```

إذا أردت الاطلاع على عبارات SQL التي ستنفّذها التهجيرات دون تنفيذها فعليًا، فيمكنك تمرير الراية `--pretend` إلى الأمر `migrate`:

```shell
php artisan migrate --pretend
```

<a name="isolating-migration-execution"></a>
#### عزل تنفيذ التهجيرات

إذا كنت تنشر تطبيقك على عدة خوادم وتنفّذ التهجيرات ضمن عملية النشر، فمن المرجح أنك لا تريد أن يحاول خادمان تهجير قاعدة البيانات في الوقت نفسه. ولتجنب ذلك، يمكنك استخدام الخيار `isolated` عند استدعاء الأمر `migrate`.

عند تمرير الخيار `isolated`، سيحصل Laravel على قفل ذرّي (atomic lock) باستخدام مشغّل (driver) ذاكرة التخزين المؤقت في تطبيقك قبل محاولة تنفيذ التهجيرات. وأي محاولات أخرى لتنفيذ الأمر `migrate` أثناء بقاء هذا القفل لن تُنفَّذ، لكن الأمر سينتهي مع ذلك برمز خروج يدل على النجاح:

```shell
php artisan migrate --isolated
```

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يكون مشغّل ذاكرة التخزين المؤقت الافتراضي في تطبيقك `memcached` أو `redis` أو `dynamodb` أو `database` أو `file` أو `array`. إضافةً إلى ذلك، يجب أن تتصل جميع الخوادم بخادم ذاكرة التخزين المؤقت المركزي نفسه.

<a name="forcing-migrations-to-run-in-production"></a>
#### فرض تنفيذ التهجيرات في بيئة الإنتاج

بعض عمليات التهجير مدمّرة، أي إنها قد تتسبب في فقدان البيانات. وحمايةً لك من تنفيذ هذه الأوامر على قاعدة بيانات بيئة الإنتاج، سيُطلب منك تأكيد التنفيذ قبل تشغيلها. ولفرض تنفيذ الأوامر دون هذا السؤال، استخدم الراية `--force`:

```shell
php artisan migrate --force
```

<a name="rolling-back-migrations"></a>
### التراجع عن التهجيرات

للتراجع عن آخر عملية تهجير، يمكنك استخدام أمر Artisan المسمى `rollback`. يتراجع هذا الأمر عن آخر «دفعة» (batch) من التهجيرات، وقد تضم عدة ملفات تهجير:

```shell
php artisan migrate:rollback
```

يمكنك التراجع عن عدد محدود من التهجيرات بتمرير الخيار `step` إلى الأمر `rollback`. فعلى سبيل المثال، سيتراجع الأمر التالي عن آخر خمسة تهجيرات:

```shell
php artisan migrate:rollback --step=5
```

ويمكنك التراجع عن «دفعة» معينة من التهجيرات بتمرير الخيار `batch` إلى الأمر `rollback`، حيث يقابل الخيار `batch` قيمة دفعة في جدول `migrations` بقاعدة بيانات تطبيقك. فعلى سبيل المثال، سيتراجع الأمر التالي عن جميع تهجيرات الدفعة الثالثة:

```shell
php artisan migrate:rollback --batch=3
```

إذا أردت الاطلاع على عبارات SQL التي ستنفّذها التهجيرات دون تنفيذها فعليًا، فيمكنك تمرير الراية `--pretend` إلى الأمر `migrate:rollback`:

```shell
php artisan migrate:rollback --pretend
```

يتراجع الأمر `migrate:reset` عن جميع تهجيرات تطبيقك:

```shell
php artisan migrate:reset
```

<a name="roll-back-migrate-using-a-single-command"></a>
#### التراجع وإعادة التهجير بأمر واحد

يتراجع الأمر `migrate:refresh` عن جميع تهجيراتك ثم ينفّذ الأمر `migrate`. وهذا الأمر يعيد عمليًا إنشاء قاعدة بياناتك بالكامل:

```shell
php artisan migrate:refresh

# Refresh the database and run all database seeds...
php artisan migrate:refresh --seed
```

يمكنك التراجع عن عدد محدود من التهجيرات وإعادة تنفيذها بتمرير الخيار `step` إلى الأمر `refresh`. فعلى سبيل المثال، سيتراجع الأمر التالي عن آخر خمسة تهجيرات ثم يعيد تنفيذها:

```shell
php artisan migrate:refresh --step=5
```

<a name="drop-all-tables-migrate"></a>
#### حذف جميع الجداول ثم التهجير

يحذف الأمر `migrate:fresh` جميع الجداول من قاعدة البيانات ثم ينفّذ الأمر `migrate`:

```shell
php artisan migrate:fresh

php artisan migrate:fresh --seed
```

افتراضيًا لا يحذف الأمر `migrate:fresh` إلا جداول اتصال قاعدة البيانات الافتراضي. ومع ذلك يمكنك استخدام الخيار `--database` لتحديد اتصال قاعدة البيانات الذي يجب تهجيره. ويجب أن يطابق اسم الاتصال اتصالًا معرّفًا في [ملف إعدادات](/docs/{{version}}/configuration) قاعدة البيانات `database` في تطبيقك:

```shell
php artisan migrate:fresh --database=admin
```

> [!WARNING]
> يحذف الأمر `migrate:fresh` جميع جداول قاعدة البيانات بغض النظر عن بادئتها. لذا يجب استخدام هذا الأمر بحذر عند التطوير على قاعدة بيانات مشتركة مع تطبيقات أخرى.

<a name="tables"></a>
## الجداول

<a name="creating-tables"></a>
### إنشاء الجداول

لإنشاء جدول جديد في قاعدة البيانات، استخدم التابع `create` في الواجهة الساكنة `Schema`. يقبل التابع `create` وسيطين: الأول اسم الجدول، والثاني دالة مغلقة (closure) تستقبل كائن `Blueprint` يمكن استخدامه لتعريف الجدول الجديد:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email');
    $table->timestamps();
});
```

عند إنشاء الجدول، يمكنك استخدام أي من [توابع الأعمدة](#creating-columns) في منشئ المخططات لتعريف أعمدة الجدول.

<a name="determining-table-column-existence"></a>
#### التحقق من وجود جدول أو عمود

يمكنك التحقق من وجود جدول أو عمود أو فهرس باستخدام التوابع `hasTable` و`hasColumn` و`hasIndex`:

```php
if (Schema::hasTable('users')) {
    // The "users" table exists...
}

if (Schema::hasColumn('users', 'email')) {
    // The "users" table exists and has an "email" column...
}

if (Schema::hasIndex('users', ['email'], 'unique')) {
    // The "users" table exists and has a unique index on the "email" column...
}
```

<a name="database-connection-table-options"></a>
#### اتصال قاعدة البيانات وخيارات الجدول

إذا أردت تنفيذ عملية على المخطط عبر اتصال قاعدة بيانات غير الاتصال الافتراضي في تطبيقك، فاستخدم التابع `connection`:

```php
Schema::connection('sqlite')->create('users', function (Blueprint $table) {
    $table->id();
});
```

إضافةً إلى ذلك، يمكن استخدام عدد من الخصائص والتوابع الأخرى لتحديد جوانب أخرى من إنشاء الجدول. فيمكن استخدام الخاصية `engine` لتحديد محرك التخزين للجدول عند استخدام MariaDB أو MySQL:

```php
Schema::create('users', function (Blueprint $table) {
    $table->engine('InnoDB');

    // ...
});
```

ويمكن استخدام الخاصيتين `charset` و`collation` لتحديد مجموعة المحارف وترتيب المقارنة للجدول المُنشأ عند استخدام MariaDB أو MySQL:

```php
Schema::create('users', function (Blueprint $table) {
    $table->charset('utf8mb4');
    $table->collation('utf8mb4_unicode_ci');

    // ...
});
```

ويمكن استخدام التابع `temporary` للإشارة إلى أن الجدول يجب أن يكون «مؤقتًا». والجداول المؤقتة لا تظهر إلا لجلسة قاعدة البيانات الخاصة بالاتصال الحالي، وتُحذف تلقائيًا عند إغلاق الاتصال:

```php
Schema::create('calculations', function (Blueprint $table) {
    $table->temporary();

    // ...
});
```

إذا أردت إضافة «تعليق» إلى جدول في قاعدة البيانات، فيمكنك استدعاء التابع `comment` على نسخة الجدول. وتعليقات الجداول مدعومة حاليًا في MariaDB وMySQL وPostgreSQL فقط:

```php
Schema::create('calculations', function (Blueprint $table) {
    $table->comment('Business calculations');

    // ...
});
```

<a name="updating-tables"></a>
### تحديث الجداول

يمكن استخدام التابع `table` في الواجهة الساكنة `Schema` لتحديث الجداول الموجودة. وكالتابع `create`، يقبل التابع `table` وسيطين: اسم الجدول، ودالة مغلقة تستقبل نسخة من `Blueprint` يمكنك استخدامها لإضافة أعمدة أو فهارس إلى الجدول:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('users', function (Blueprint $table) {
    $table->integer('votes');
});
```

<a name="renaming-and-dropping-tables"></a>
### إعادة تسمية الجداول وحذفها

لإعادة تسمية جدول موجود في قاعدة البيانات، استخدم التابع `rename`:

```php
use Illuminate\Support\Facades\Schema;

Schema::rename($from, $to);
```

ولحذف جدول موجود، يمكنك استخدام التابع `drop` أو `dropIfExists`:

```php
Schema::drop('users');

Schema::dropIfExists('users');
```

<a name="renaming-tables-with-foreign-keys"></a>
#### إعادة تسمية الجداول التي تحتوي على مفاتيح أجنبية

قبل إعادة تسمية جدول، تأكد من أن أي قيود مفاتيح أجنبية في الجدول لها اسم صريح في ملفات التهجير، بدلًا من ترك Laravel يعيّن اسمًا مبنيًا على الاصطلاح. وإلا فسيشير اسم قيد المفتاح الأجنبي إلى اسم الجدول القديم.

<a name="columns"></a>
## الأعمدة

<a name="creating-columns"></a>
### إنشاء الأعمدة

يمكن استخدام التابع `table` في الواجهة الساكنة `Schema` لتحديث الجداول الموجودة. وكالتابع `create`، يقبل التابع `table` وسيطين: اسم الجدول، ودالة مغلقة تستقبل نسخة من `Illuminate\Database\Schema\Blueprint` يمكنك استخدامها لإضافة أعمدة إلى الجدول:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('users', function (Blueprint $table) {
    $table->integer('votes');
});
```

<a name="available-column-types"></a>
### أنواع الأعمدة المتاحة

يوفّر مخطط الجدول (blueprint) في منشئ المخططات توابع متنوعة تقابل أنواع الأعمدة المختلفة التي يمكنك إضافتها إلى جداول قاعدة بياناتك. وجميع التوابع المتاحة مدرجة في الجدول أدناه:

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

    .collection-method code {
        font-size: 14px;
    }

    .collection-method:not(.first-collection-method) {
        margin-top: 50px;
    }
</style>

<a name="booleans-method-list"></a>
#### الأنواع المنطقية

<div class="collection-method-list" markdown="1">

[boolean](#column-method-boolean)

</div>

<a name="strings-and-texts-method-list"></a>
#### أنواع السلاسل النصية والنصوص

<div class="collection-method-list" markdown="1">

[char](#column-method-char)
[longText](#column-method-longText)
[mediumText](#column-method-mediumText)
[string](#column-method-string)
[text](#column-method-text)
[tinyText](#column-method-tinyText)

</div>

<a name="numbers--method-list"></a>
#### الأنواع الرقمية

<div class="collection-method-list" markdown="1">

[bigIncrements](#column-method-bigIncrements)
[bigInteger](#column-method-bigInteger)
[decimal](#column-method-decimal)
[double](#column-method-double)
[float](#column-method-float)
[id](#column-method-id)
[increments](#column-method-increments)
[integer](#column-method-integer)
[mediumIncrements](#column-method-mediumIncrements)
[mediumInteger](#column-method-mediumInteger)
[smallIncrements](#column-method-smallIncrements)
[smallInteger](#column-method-smallInteger)
[tinyIncrements](#column-method-tinyIncrements)
[tinyInteger](#column-method-tinyInteger)
[unsignedBigInteger](#column-method-unsignedBigInteger)
[unsignedInteger](#column-method-unsignedInteger)
[unsignedMediumInteger](#column-method-unsignedMediumInteger)
[unsignedSmallInteger](#column-method-unsignedSmallInteger)
[unsignedTinyInteger](#column-method-unsignedTinyInteger)

</div>

<a name="dates-and-times-method-list"></a>
#### أنواع التاريخ والوقت

<div class="collection-method-list" markdown="1">

[dateTime](#column-method-dateTime)
[dateTimeTz](#column-method-dateTimeTz)
[date](#column-method-date)
[time](#column-method-time)
[timeTz](#column-method-timeTz)
[timestamp](#column-method-timestamp)
[timestamps](#column-method-timestamps)
[timestampsTz](#column-method-timestampsTz)
[softDeletes](#column-method-softDeletes)
[softDeletesTz](#column-method-softDeletesTz)
[year](#column-method-year)

</div>

<a name="binaries-method-list"></a>
#### الأنواع الثنائية

<div class="collection-method-list" markdown="1">

[binary](#column-method-binary)

</div>

<a name="object-and-jsons-method-list"></a>
#### أنواع الكائنات وJSON

<div class="collection-method-list" markdown="1">

[json](#column-method-json)
[jsonb](#column-method-jsonb)

</div>

<a name="uuids-and-ulids-method-list"></a>
#### أنواع UUID وULID

<div class="collection-method-list" markdown="1">

[ulid](#column-method-ulid)
[ulidMorphs](#column-method-ulidMorphs)
[uuid](#column-method-uuid)
[uuidMorphs](#column-method-uuidMorphs)
[nullableUlidMorphs](#column-method-nullableUlidMorphs)
[nullableUuidMorphs](#column-method-nullableUuidMorphs)

</div>

<a name="spatials-method-list"></a>
#### الأنواع المكانية

<div class="collection-method-list" markdown="1">

[geography](#column-method-geography)
[geometry](#column-method-geometry)

</div>

<a name="relationship-method-list"></a>
#### أنواع العلاقات

<div class="collection-method-list" markdown="1">

[foreignId](#column-method-foreignId)
[foreignIdFor](#column-method-foreignIdFor)
[foreignUlid](#column-method-foreignUlid)
[foreignUuid](#column-method-foreignUuid)
[foreignUuidFor](#column-method-foreignUuidFor)
[morphs](#column-method-morphs)
[nullableMorphs](#column-method-nullableMorphs)

</div>

<a name="specifics-method-list"></a>
#### الأنواع الخاصة

<div class="collection-method-list" markdown="1">

[enum](#column-method-enum)
[set](#column-method-set)
[macAddress](#column-method-macAddress)
[ipAddress](#column-method-ipAddress)
[rememberToken](#column-method-rememberToken)
[vector](#column-method-vector)

</div>

<a name="column-method-bigIncrements"></a>
#### `bigIncrements()` {.collection-method .first-collection-method}

ينشئ التابع `bigIncrements` عمودًا مكافئًا لـ`UNSIGNED BIGINT` (مفتاح أساسي) ذا ترقيم تلقائي:

```php
$table->bigIncrements('id');
```

<a name="column-method-bigInteger"></a>
#### `bigInteger()` {.collection-method}

ينشئ التابع `bigInteger` عمودًا مكافئًا لـ`BIGINT`:

```php
$table->bigInteger('votes');
```

<a name="column-method-binary"></a>
#### `binary()` {.collection-method}

ينشئ التابع `binary` عمودًا مكافئًا لـ`BLOB`:

```php
$table->binary('photo');
```

عند استخدام MySQL أو MariaDB أو SQL Server، يمكنك تمرير الوسيطين `length` و`fixed` لإنشاء عمود مكافئ لـ`VARBINARY` أو `BINARY`:

```php
$table->binary('data', length: 16); // VARBINARY(16)

$table->binary('data', length: 16, fixed: true); // BINARY(16)
```

<a name="column-method-boolean"></a>
#### `boolean()` {.collection-method}

ينشئ التابع `boolean` عمودًا مكافئًا لـ`BOOLEAN`:

```php
$table->boolean('confirmed');
```

<a name="column-method-char"></a>
#### `char()` {.collection-method}

ينشئ التابع `char` عمودًا مكافئًا لـ`CHAR` بطول معيّن:

```php
$table->char('name', length: 100);
```

<a name="column-method-dateTimeTz"></a>
#### `dateTimeTz()` {.collection-method}

ينشئ التابع `dateTimeTz` عمودًا مكافئًا لـ`DATETIME` (مع المنطقة الزمنية) بدقة اختيارية لأجزاء الثانية:

```php
$table->dateTimeTz('created_at', precision: 0);
```

<a name="column-method-dateTime"></a>
#### `dateTime()` {.collection-method}

ينشئ التابع `dateTime` عمودًا مكافئًا لـ`DATETIME` بدقة اختيارية لأجزاء الثانية:

```php
$table->dateTime('created_at', precision: 0);
```

<a name="column-method-date"></a>
#### `date()` {.collection-method}

ينشئ التابع `date` عمودًا مكافئًا لـ`DATE`:

```php
$table->date('created_at');
```

<a name="column-method-decimal"></a>
#### `decimal()` {.collection-method}

ينشئ التابع `decimal` عمودًا مكافئًا لـ`DECIMAL` بالدقة (إجمالي الأرقام) والمقياس (المنازل العشرية) المعطيين:

```php
$table->decimal('amount', total: 8, places: 2);
```

<a name="column-method-double"></a>
#### `double()` {.collection-method}

ينشئ التابع `double` عمودًا مكافئًا لـ`DOUBLE`:

```php
$table->double('amount');
```

<a name="column-method-enum"></a>
#### `enum()` {.collection-method}

ينشئ التابع `enum` عمودًا مكافئًا لـ`ENUM` بالقيم الصالحة المعطاة:

```php
$table->enum('difficulty', ['easy', 'hard']);
```

وبالطبع يمكنك استخدام التابع `Enum::cases()` بدلًا من تعريف مصفوفة القيم المسموح بها يدويًا:

```php
use App\Enums\Difficulty;

$table->enum('difficulty', Difficulty::cases());
```

<a name="column-method-float"></a>
#### `float()` {.collection-method}

ينشئ التابع `float` عمودًا مكافئًا لـ`FLOAT` بالدقة المعطاة:

```php
$table->float('amount', precision: 53);
```

<a name="column-method-foreignId"></a>
#### `foreignId()` {.collection-method}

ينشئ التابع `foreignId` عمودًا مكافئًا لـ`UNSIGNED BIGINT`:

```php
$table->foreignId('user_id');
```

<a name="column-method-foreignIdFor"></a>
#### `foreignIdFor()` {.collection-method}

يضيف التابع `foreignIdFor` عمودًا مكافئًا باسم `{column}_id` لصنف نموذج معيّن. ويكون نوع العمود `UNSIGNED BIGINT` أو `CHAR(36)` أو `CHAR(26)` بحسب نوع مفتاح النموذج:

```php
$table->foreignIdFor(User::class);
```

<a name="column-method-foreignUlid"></a>
#### `foreignUlid()` {.collection-method}

ينشئ التابع `foreignUlid` عمودًا مكافئًا لـ`ULID`:

```php
$table->foreignUlid('user_id');
```

<a name="column-method-foreignUuid"></a>
#### `foreignUuid()` {.collection-method}

ينشئ التابع `foreignUuid` عمودًا مكافئًا لـ`UUID`:

```php
$table->foreignUuid('user_id');
```

<a name="column-method-foreignUuidFor"></a>
#### `foreignUuidFor()` {.collection-method}

يضيف التابع `foreignUuidFor` عمودًا مكافئًا لـUUID باسم `{column}_id` لصنف نموذج معيّن:

```php
$table->foreignUuidFor(User::class);
```

<a name="column-method-geography"></a>
#### `geography()` {.collection-method}

ينشئ التابع `geography` عمودًا مكافئًا لـ`GEOGRAPHY` بالنوع المكاني ومعرّف SRID (معرّف النظام المرجعي المكاني) المعطيين:

```php
$table->geography('coordinates', subtype: 'point', srid: 4326);
```

> [!NOTE]
> يعتمد دعم الأنواع المكانية على مشغّل (driver) قاعدة بياناتك. يُرجى مراجعة توثيق قاعدة بياناتك. وإذا كان تطبيقك يستخدم قاعدة بيانات PostgreSQL، فيجب تثبيت الامتداد [PostGIS](https://postgis.net) قبل أن تتمكن من استخدام التابع `geography`.

<a name="column-method-geometry"></a>
#### `geometry()` {.collection-method}

ينشئ التابع `geometry` عمودًا مكافئًا لـ`GEOMETRY` بالنوع المكاني ومعرّف SRID (معرّف النظام المرجعي المكاني) المعطيين:

```php
$table->geometry('positions', subtype: 'point', srid: 0);
```

> [!NOTE]
> يعتمد دعم الأنواع المكانية على مشغّل قاعدة بياناتك. يُرجى مراجعة توثيق قاعدة بياناتك. وإذا كان تطبيقك يستخدم قاعدة بيانات PostgreSQL، فيجب تثبيت الامتداد [PostGIS](https://postgis.net) قبل أن تتمكن من استخدام التابع `geometry`.

<a name="column-method-id"></a>
#### `id()` {.collection-method}

التابع `id` اسم مستعار (alias) للتابع `bigIncrements`. وافتراضيًا سينشئ التابع عمودًا باسم `id`، لكن يمكنك تمرير اسم عمود إذا أردت إعطاء العمود اسمًا مختلفًا:

```php
$table->id();
```

<a name="column-method-increments"></a>
#### `increments()` {.collection-method}

ينشئ التابع `increments` عمودًا مكافئًا لـ`UNSIGNED INTEGER` ذا ترقيم تلقائي بوصفه مفتاحًا أساسيًا:

```php
$table->increments('id');
```

<a name="column-method-integer"></a>
#### `integer()` {.collection-method}

ينشئ التابع `integer` عمودًا مكافئًا لـ`INTEGER`:

```php
$table->integer('votes');
```

<a name="column-method-ipAddress"></a>
#### `ipAddress()` {.collection-method}

ينشئ التابع `ipAddress` عمودًا مكافئًا لـ`VARCHAR`:

```php
$table->ipAddress('visitor');
```

وعند استخدام PostgreSQL سيُنشأ عمود من النوع `INET`.

<a name="column-method-json"></a>
#### `json()` {.collection-method}

ينشئ التابع `json` عمودًا مكافئًا لـ`JSON`:

```php
$table->json('options');
```

وعند استخدام SQLite سيُنشأ عمود من النوع `TEXT`.

<a name="column-method-jsonb"></a>
#### `jsonb()` {.collection-method}

ينشئ التابع `jsonb` عمودًا مكافئًا لـ`JSONB`:

```php
$table->jsonb('options');
```

وعند استخدام SQLite سيُنشأ عمود من النوع `TEXT`.

<a name="column-method-longText"></a>
#### `longText()` {.collection-method}

ينشئ التابع `longText` عمودًا مكافئًا لـ`LONGTEXT`:

```php
$table->longText('description');
```

وعند استخدام MySQL أو MariaDB، يمكنك تطبيق مجموعة المحارف `binary` على العمود لإنشاء عمود مكافئ لـ`LONGBLOB`:

```php
$table->longText('data')->charset('binary'); // LONGBLOB
```

<a name="column-method-macAddress"></a>
#### `macAddress()` {.collection-method}

ينشئ التابع `macAddress` عمودًا مخصصًا لتخزين عنوان MAC. وفي بعض أنظمة قواعد البيانات، مثل PostgreSQL، يوجد نوع عمود مخصص لهذا النوع من البيانات، بينما تستخدم أنظمة أخرى عمودًا مكافئًا للسلسلة النصية:

```php
$table->macAddress('device');
```

<a name="column-method-mediumIncrements"></a>
#### `mediumIncrements()` {.collection-method}

ينشئ التابع `mediumIncrements` عمودًا مكافئًا لـ`UNSIGNED MEDIUMINT` ذا ترقيم تلقائي بوصفه مفتاحًا أساسيًا:

```php
$table->mediumIncrements('id');
```

<a name="column-method-mediumInteger"></a>
#### `mediumInteger()` {.collection-method}

ينشئ التابع `mediumInteger` عمودًا مكافئًا لـ`MEDIUMINT`:

```php
$table->mediumInteger('votes');
```

<a name="column-method-mediumText"></a>
#### `mediumText()` {.collection-method}

ينشئ التابع `mediumText` عمودًا مكافئًا لـ`MEDIUMTEXT`:

```php
$table->mediumText('description');
```

وعند استخدام MySQL أو MariaDB، يمكنك تطبيق مجموعة المحارف `binary` على العمود لإنشاء عمود مكافئ لـ`MEDIUMBLOB`:

```php
$table->mediumText('data')->charset('binary'); // MEDIUMBLOB
```

<a name="column-method-morphs"></a>
#### `morphs()` {.collection-method}

التابع `morphs` تابع مساعد يضيف عمودًا مكافئًا لـ`VARCHAR` باسم `{column}_type` وعمودًا مكافئًا باسم `{column}_id`. ويكون نوع العمود `{column}_id` هو `UNSIGNED BIGINT` أو `CHAR(36)` أو `CHAR(26)` بحسب نوع مفتاح النموذج.

هذا التابع مخصص لتعريف الأعمدة اللازمة لـ[علاقة Eloquent](/docs/{{version}}/eloquent-relationships) متعددة الأشكال (polymorphic). في المثال التالي سيُنشأ العمودان `taggable_type` و`taggable_id`:

```php
$table->morphs('taggable');
```

<a name="column-method-nullableMorphs"></a>
#### `nullableMorphs()` {.collection-method}

هذا التابع مشابه للتابع [morphs](#column-method-morphs)، لكن الأعمدة التي ينشئها تقبل القيمة `null`:

```php
$table->nullableMorphs('taggable');
```

<a name="column-method-nullableUlidMorphs"></a>
#### `nullableUlidMorphs()` {.collection-method}

هذا التابع مشابه للتابع [ulidMorphs](#column-method-ulidMorphs)، لكن الأعمدة التي ينشئها تقبل القيمة `null`:

```php
$table->nullableUlidMorphs('taggable');
```

<a name="column-method-nullableUuidMorphs"></a>
#### `nullableUuidMorphs()` {.collection-method}

هذا التابع مشابه للتابع [uuidMorphs](#column-method-uuidMorphs)، لكن الأعمدة التي ينشئها تقبل القيمة `null`:

```php
$table->nullableUuidMorphs('taggable');
```

<a name="column-method-rememberToken"></a>
#### `rememberToken()` {.collection-method}

ينشئ التابع `rememberToken` عمودًا يقبل `null` ومكافئًا لـ`VARCHAR(100)`، مخصصًا لتخزين [رمز المصادقة](/docs/{{version}}/authentication#remembering-users) الحالي الخاص بميزة «تذكّرني»:

```php
$table->rememberToken();
```

<a name="column-method-set"></a>
#### `set()` {.collection-method}

ينشئ التابع `set` عمودًا مكافئًا لـ`SET` بقائمة القيم الصالحة المعطاة:

```php
$table->set('flavors', ['strawberry', 'vanilla']);
```

<a name="column-method-smallIncrements"></a>
#### `smallIncrements()` {.collection-method}

ينشئ التابع `smallIncrements` عمودًا مكافئًا لـ`UNSIGNED SMALLINT` ذا ترقيم تلقائي بوصفه مفتاحًا أساسيًا:

```php
$table->smallIncrements('id');
```

<a name="column-method-smallInteger"></a>
#### `smallInteger()` {.collection-method}

ينشئ التابع `smallInteger` عمودًا مكافئًا لـ`SMALLINT`:

```php
$table->smallInteger('votes');
```

<a name="column-method-softDeletesTz"></a>
#### `softDeletesTz()` {.collection-method}

يضيف التابع `softDeletesTz` عمودًا باسم `deleted_at` يقبل `null` ومكافئًا لـ`TIMESTAMP` (مع المنطقة الزمنية) بدقة اختيارية لأجزاء الثانية. وهذا العمود مخصص لتخزين الطابع الزمني `deleted_at` اللازم لوظيفة «الحذف الناعم» (soft delete) في Eloquent:

```php
$table->softDeletesTz('deleted_at', precision: 0);
```

<a name="column-method-softDeletes"></a>
#### `softDeletes()` {.collection-method}

يضيف التابع `softDeletes` عمودًا باسم `deleted_at` يقبل `null` ومكافئًا لـ`TIMESTAMP` بدقة اختيارية لأجزاء الثانية. وهذا العمود مخصص لتخزين الطابع الزمني `deleted_at` اللازم لوظيفة «الحذف الناعم» في Eloquent:

```php
$table->softDeletes('deleted_at', precision: 0);
```

<a name="column-method-string"></a>
#### `string()` {.collection-method}

ينشئ التابع `string` عمودًا مكافئًا لـ`VARCHAR` بالطول المعطى:

```php
$table->string('name', length: 100);
```

<a name="column-method-text"></a>
#### `text()` {.collection-method}

ينشئ التابع `text` عمودًا مكافئًا لـ`TEXT`:

```php
$table->text('description');
```

وعند استخدام MySQL أو MariaDB، يمكنك تطبيق مجموعة المحارف `binary` على العمود لإنشاء عمود مكافئ لـ`BLOB`:

```php
$table->text('data')->charset('binary'); // BLOB
```

<a name="column-method-timeTz"></a>
#### `timeTz()` {.collection-method}

ينشئ التابع `timeTz` عمودًا مكافئًا لـ`TIME` (مع المنطقة الزمنية) بدقة اختيارية لأجزاء الثانية:

```php
$table->timeTz('sunrise', precision: 0);
```

<a name="column-method-time"></a>
#### `time()` {.collection-method}

ينشئ التابع `time` عمودًا مكافئًا لـ`TIME` بدقة اختيارية لأجزاء الثانية:

```php
$table->time('sunrise', precision: 0);
```

<a name="column-method-timestampTz"></a>
#### `timestampTz()` {.collection-method}

ينشئ التابع `timestampTz` عمودًا مكافئًا لـ`TIMESTAMP` (مع المنطقة الزمنية) بدقة اختيارية لأجزاء الثانية:

```php
$table->timestampTz('added_at', precision: 0);
```

<a name="column-method-timestamp"></a>
#### `timestamp()` {.collection-method}

ينشئ التابع `timestamp` عمودًا مكافئًا لـ`TIMESTAMP` بدقة اختيارية لأجزاء الثانية:

```php
$table->timestamp('added_at', precision: 0);
```

<a name="column-method-timestampsTz"></a>
#### `timestampsTz()` {.collection-method}

ينشئ التابع `timestampsTz` العمودين `created_at` و`updated_at` المكافئين لـ`TIMESTAMP` (مع المنطقة الزمنية) بدقة اختيارية لأجزاء الثانية:

```php
$table->timestampsTz(precision: 0);
```

<a name="column-method-timestamps"></a>
#### `timestamps()` {.collection-method}

ينشئ التابع `timestamps` العمودين `created_at` و`updated_at` المكافئين لـ`TIMESTAMP` بدقة اختيارية لأجزاء الثانية:

```php
$table->timestamps(precision: 0);
```

<a name="column-method-tinyIncrements"></a>
#### `tinyIncrements()` {.collection-method}

ينشئ التابع `tinyIncrements` عمودًا مكافئًا لـ`UNSIGNED TINYINT` ذا ترقيم تلقائي بوصفه مفتاحًا أساسيًا:

```php
$table->tinyIncrements('id');
```

<a name="column-method-tinyInteger"></a>
#### `tinyInteger()` {.collection-method}

ينشئ التابع `tinyInteger` عمودًا مكافئًا لـ`TINYINT`:

```php
$table->tinyInteger('votes');
```

<a name="column-method-tinyText"></a>
#### `tinyText()` {.collection-method}

ينشئ التابع `tinyText` عمودًا مكافئًا لـ`TINYTEXT`:

```php
$table->tinyText('notes');
```

وعند استخدام MySQL أو MariaDB، يمكنك تطبيق مجموعة المحارف `binary` على العمود لإنشاء عمود مكافئ لـ`TINYBLOB`:

```php
$table->tinyText('data')->charset('binary'); // TINYBLOB
```

<a name="column-method-unsignedBigInteger"></a>
#### `unsignedBigInteger()` {.collection-method}

ينشئ التابع `unsignedBigInteger` عمودًا مكافئًا لـ`UNSIGNED BIGINT`:

```php
$table->unsignedBigInteger('votes');
```

<a name="column-method-unsignedInteger"></a>
#### `unsignedInteger()` {.collection-method}

ينشئ التابع `unsignedInteger` عمودًا مكافئًا لـ`UNSIGNED INTEGER`:

```php
$table->unsignedInteger('votes');
```

<a name="column-method-unsignedMediumInteger"></a>
#### `unsignedMediumInteger()` {.collection-method}

ينشئ التابع `unsignedMediumInteger` عمودًا مكافئًا لـ`UNSIGNED MEDIUMINT`:

```php
$table->unsignedMediumInteger('votes');
```

<a name="column-method-unsignedSmallInteger"></a>
#### `unsignedSmallInteger()` {.collection-method}

ينشئ التابع `unsignedSmallInteger` عمودًا مكافئًا لـ`UNSIGNED SMALLINT`:

```php
$table->unsignedSmallInteger('votes');
```

<a name="column-method-unsignedTinyInteger"></a>
#### `unsignedTinyInteger()` {.collection-method}

ينشئ التابع `unsignedTinyInteger` عمودًا مكافئًا لـ`UNSIGNED TINYINT`:

```php
$table->unsignedTinyInteger('votes');
```

<a name="column-method-ulidMorphs"></a>
#### `ulidMorphs()` {.collection-method}

التابع `ulidMorphs` تابع مساعد يضيف عمودًا مكافئًا لـ`VARCHAR` باسم `{column}_type` وعمودًا مكافئًا لـ`CHAR(26)` باسم `{column}_id`.

هذا التابع مخصص لتعريف الأعمدة اللازمة لـ[علاقة Eloquent](/docs/{{version}}/eloquent-relationships) متعددة الأشكال (polymorphic) تستخدم معرّفات ULID. في المثال التالي سيُنشأ العمودان `taggable_type` و`taggable_id`:

```php
$table->ulidMorphs('taggable');
```

<a name="column-method-uuidMorphs"></a>
#### `uuidMorphs()` {.collection-method}

التابع `uuidMorphs` تابع مساعد يضيف عمودًا مكافئًا لـ`VARCHAR` باسم `{column}_type` وعمودًا مكافئًا لـ`CHAR(36)` باسم `{column}_id`.

هذا التابع مخصص لتعريف الأعمدة اللازمة لـ[علاقة Eloquent متعددة الأشكال](/docs/{{version}}/eloquent-relationships#polymorphic-relationships) تستخدم معرّفات UUID. في المثال التالي سيُنشأ العمودان `taggable_type` و`taggable_id`:

```php
$table->uuidMorphs('taggable');
```

<a name="column-method-ulid"></a>
#### `ulid()` {.collection-method}

ينشئ التابع `ulid` عمودًا مكافئًا لـ`ULID`:

```php
$table->ulid('id');
```

<a name="column-method-uuid"></a>
#### `uuid()` {.collection-method}

ينشئ التابع `uuid` عمودًا مكافئًا لـ`UUID`:

```php
$table->uuid('id');
```

<a name="column-method-vector"></a>
#### `vector()` {.collection-method}

ينشئ التابع `vector` عمودًا مكافئًا لـ`vector`:

```php
$table->vector('embedding', dimensions: 1536);
```

أعمدة المتجهات (vector) مدعومة في اتصالات PostgreSQL التي تستخدم الامتداد `pgvector`، وفي MariaDB الإصدار 11.7 أو الأحدث. وعند استخدام PostgreSQL، يجب تحميل `pgvector` قبل أن تتمكن من إنشاء أعمدة `vector`:

```php
Schema::ensureVectorExtensionExists();
```

ولتسريع [استعلامات تشابه المتجهات](/docs/{{version}}/queries#vector-similarity-clauses)، يمكنك إضافة فهرس متجهات إلى العمود. فاستدعاء التابع `index` على عمود `vector` ينشئ فهرس متجهات يستخدم مسافة جيب التمام (cosine distance):

```php
$table->vector('embedding', dimensions: 1536)->index();
```

<a name="column-method-year"></a>
#### `year()` {.collection-method}

ينشئ التابع `year` عمودًا مكافئًا لـ`YEAR`:

```php
$table->year('birth_year');
```

<a name="column-modifiers"></a>
### معدّلات الأعمدة

إضافةً إلى أنواع الأعمدة المذكورة أعلاه، توجد عدة «معدّلات» (modifiers) للأعمدة يمكنك استخدامها عند إضافة عمود إلى جدول في قاعدة البيانات. فعلى سبيل المثال، لجعل العمود «يقبل `null`» يمكنك استخدام التابع `nullable`:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('users', function (Blueprint $table) {
    $table->string('email')->nullable();
});
```

يحتوي الجدول التالي على جميع معدّلات الأعمدة المتاحة. ولا تشمل هذه القائمة [معدّلات الفهارس](#creating-indexes):

<div class="overflow-auto">

| المعدّل                             | الوصف                                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `->after('column')`                 | يضع العمود «بعد» عمود آخر (MariaDB / MySQL).                                                   |
| `->autoIncrement()`                 | يجعل أعمدة `INTEGER` ذات ترقيم تلقائي (مفتاح أساسي).                                           |
| `->charset('utf8mb4')`              | يحدّد مجموعة محارف للعمود (MariaDB / MySQL).                                                   |
| `->collation('utf8mb4_unicode_ci')` | يحدّد ترتيب مقارنة (collation) للعمود.                                                         |
| `->comment('my comment')`           | يضيف تعليقًا إلى عمود (MariaDB / MySQL / PostgreSQL).                                          |
| `->default($value)`                 | يحدّد قيمة «افتراضية» للعمود.                                                                  |
| `->first()`                         | يضع العمود «أولًا» في الجدول (MariaDB / MySQL).                                                |
| `->from($integer)`                  | يحدّد القيمة الابتدائية لحقل الترقيم التلقائي (MariaDB / MySQL / PostgreSQL).                   |
| `->instant()`                       | يضيف العمود أو يعدّله بعملية فورية (MySQL).                                                    |
| `->invisible()`                     | يجعل العمود «غير مرئي» لاستعلامات `SELECT *` (MariaDB / MySQL).                                |
| `->lock($mode)`                     | يحدّد وضع القفل لعملية العمود (MySQL).                                                         |
| `->nullable($value = true)`         | يسمح بإدراج قيم `NULL` في العمود.                                                              |
| `->storedAs($expression)`           | ينشئ عمودًا مولّدًا مخزَّنًا (MariaDB / MySQL / PostgreSQL / SQLite).                          |
| `->unsigned()`                      | يجعل أعمدة `INTEGER` من النوع `UNSIGNED` (MariaDB / MySQL).                                    |
| `->using($expression)`              | يحدّد تعبير تحويل نوع عند تغيير نوع العمود (PostgreSQL).                                       |
| `->useCurrent()`                    | يجعل أعمدة `TIMESTAMP` تستخدم `CURRENT_TIMESTAMP` قيمةً افتراضية.                              |
| `->useCurrentOnUpdate()`            | يجعل أعمدة `TIMESTAMP` تستخدم `CURRENT_TIMESTAMP` عند تحديث السجل (MariaDB / MySQL).           |
| `->virtualAs($expression)`          | ينشئ عمودًا مولّدًا افتراضيًا (virtual) (MariaDB / MySQL / SQLite).                            |
| `->generatedAs($expression)`        | ينشئ عمود هوية (identity) بخيارات تسلسل محددة (PostgreSQL).                                    |
| `->always()`                        | يحدّد أسبقية قيم التسلسل على المدخلات في عمود الهوية (PostgreSQL).                             |

</div>

<a name="default-expressions"></a>
#### التعبيرات الافتراضية

يقبل المعدّل `default` قيمة أو نسخة من `Illuminate\Database\Query\Expression`. واستخدام نسخة `Expression` يمنع Laravel من وضع القيمة بين علامتي اقتباس، ويتيح لك استخدام دوال خاصة بقاعدة البيانات. ومن الحالات التي يفيد فيها ذلك بوجه خاص حين تحتاج إلى تعيين قيم افتراضية لأعمدة JSON:

```php
<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Query\Expression;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('flights', function (Blueprint $table) {
            $table->id();
            $table->json('movies')->default(new Expression('(JSON_ARRAY())'));
            $table->timestamps();
        });
    }
};
```

> [!NOTE]
> يعتمد دعم التعبيرات الافتراضية على مشغّل قاعدة بياناتك وإصدارها ونوع الحقل. يُرجى مراجعة توثيق قاعدة بياناتك.

<a name="column-order"></a>
#### ترتيب الأعمدة

عند استخدام قاعدة بيانات MariaDB أو MySQL، يمكن استخدام التابع `after` لإضافة أعمدة بعد عمود موجود في المخطط:

```php
$table->after('password', function (Blueprint $table) {
    $table->string('address_line1');
    $table->string('address_line2');
    $table->string('city');
});
```

<a name="instant-column-operations"></a>
#### عمليات الأعمدة الفورية

عند استخدام MySQL، يمكنك ربط المعدّل `instant` بتعريف العمود للإشارة إلى أن العمود يجب أن يُضاف أو يُعدَّل باستخدام خوارزمية «instant» في MySQL. تتيح هذه الخوارزمية تنفيذ بعض تغييرات المخطط دون إعادة بناء الجدول بالكامل، فتصبح شبه فورية مهما كان حجم الجدول:

```php
$table->string('name')->nullable()->instant();
```

لا تستطيع الإضافة الفورية للأعمدة إلا إلحاق الأعمدة بنهاية الجدول، لذلك لا يمكن دمج المعدّل `instant` مع المعدّل `after` أو `first`. إضافةً إلى ذلك، لا تدعم هذه الخوارزمية جميع أنواع الأعمدة أو العمليات. فإذا كانت العملية المطلوبة غير متوافقة، فسيرمي MySQL خطأً.

يُرجى مراجعة [توثيق MySQL](https://dev.mysql.com/doc/refman/8.0/en/innodb-online-ddl-operations.html) لمعرفة العمليات المتوافقة مع تعديلات الأعمدة الفورية.

<a name="ddl-locking"></a>
#### قفل DDL

عند استخدام MySQL، يمكنك ربط المعدّل `lock` بتعريفات الأعمدة أو الفهارس أو المفاتيح الأجنبية للتحكم في قفل الجدول أثناء عمليات المخطط. يدعم MySQL عدة أوضاع للقفل: يسمح `none` بالقراءة والكتابة بالتزامن (concurrently)، ويسمح `shared` بالقراءة بالتزامن ويمنع الكتابة، ويمنع `exclusive` كل وصول بالتزامن، ويترك `default` لـMySQL اختيار الوضع الأنسب:

```php
$table->string('name')->lock('none');

$table->index('email')->lock('shared');
```

إذا كان وضع القفل المطلوب غير متوافق مع العملية، فسيرمي MySQL خطأً. ويمكن دمج المعدّل `lock` مع المعدّل `instant` لتحسين تغييرات المخطط أكثر:

```php
$table->string('name')->instant()->lock('none');
```

<a name="modifying-columns"></a>
### تعديل الأعمدة

يتيح لك التابع `change` تعديل نوع الأعمدة الموجودة وخصائصها. فمثلًا، قد ترغب في زيادة حجم عمود `string`. ولنرَ التابع `change` عمليًا، سنزيد حجم العمود `name` من 25 إلى 50. وللقيام بذلك، نعرّف الحالة الجديدة للعمود ثم نستدعي التابع `change`:

```php
Schema::table('users', function (Blueprint $table) {
    $table->string('name', 50)->change();
});
```

عند تعديل عمود، يجب أن تضمّن في تعريف العمود صراحةً جميع المعدّلات التي تريد الإبقاء عليها، فأي خاصية لا تذكرها ستُحذف. فعلى سبيل المثال، للإبقاء على الخصائص `unsigned` و`default` و`comment`، يجب استدعاء كل معدّل صراحةً عند تغيير العمود:

```php
Schema::table('users', function (Blueprint $table) {
    $table->integer('votes')->unsigned()->default(1)->comment('my comment')->change();
});
```

لا يغيّر التابع `change` فهارس العمود. لذلك يمكنك استخدام معدّلات الفهارس لإضافة فهرس أو حذفه صراحةً عند تعديل العمود:

```php
// Add an index...
$table->bigIncrements('id')->primary()->change();

// Drop an index...
$table->char('postal_code', 10)->unique(false)->change();
```

<a name="postgresql-column-modifications"></a>
#### تعديلات الأعمدة في PostgreSQL

عند تغيير نوع عمود في PostgreSQL، يمكنك استخدام المعدّل `using` لتحديد التعبير المستخدم في تحويل القيم الموجودة:

```php
Schema::table('users', function (Blueprint $table) {
    $table->date('birthday')->using('birthday::date')->change();
});
```

<a name="renaming-columns"></a>
### إعادة تسمية الأعمدة

لإعادة تسمية عمود، يمكنك استخدام التابع `renameColumn` الذي يوفّره منشئ المخططات:

```php
Schema::table('users', function (Blueprint $table) {
    $table->renameColumn('from', 'to');
});
```

<a name="dropping-columns"></a>
### حذف الأعمدة

لحذف عمود، يمكنك استخدام التابع `dropColumn` في منشئ المخططات:

```php
Schema::table('users', function (Blueprint $table) {
    $table->dropColumn('votes');
});
```

ويمكنك حذف عدة أعمدة من جدول بتمرير مصفوفة بأسماء الأعمدة إلى التابع `dropColumn`:

```php
Schema::table('users', function (Blueprint $table) {
    $table->dropColumn(['votes', 'avatar', 'location']);
});
```

<a name="available-command-aliases"></a>
#### الأسماء المستعارة المتاحة للأوامر

يوفّر Laravel عدة توابع مريحة تتعلق بحذف الأنواع الشائعة من الأعمدة. ويرد وصف كل من هذه التوابع في الجدول التالي:

<div class="overflow-auto">

| الأمر                               | الوصف                                                 |
| ----------------------------------- | ----------------------------------------------------- |
| `$table->dropMorphs('morphable');`  | يحذف العمودين `morphable_type` و`morphable_id`.       |
| `$table->dropRememberToken();`      | يحذف العمود `remember_token`.                         |
| `$table->dropSoftDeletes();`        | يحذف العمود `deleted_at`.                             |
| `$table->dropSoftDeletesTz();`      | اسم مستعار للتابع `dropSoftDeletes()`.                 |
| `$table->dropTimestamps();`         | يحذف العمودين `created_at` و`updated_at`.             |
| `$table->dropTimestampsTz();`       | اسم مستعار للتابع `dropTimestamps()`.                 |

</div>

<a name="indexes"></a>
## الفهارس

<a name="creating-indexes"></a>
### إنشاء الفهارس

يدعم منشئ المخططات في Laravel عدة أنواع من الفهارس. ينشئ المثال التالي عمودًا جديدًا باسم `email` ويحدّد أن قيمه يجب أن تكون فريدة. ولإنشاء الفهرس، يمكننا ربط التابع `unique` بتعريف العمود:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('users', function (Blueprint $table) {
    $table->string('email')->unique();
});
```

وبدلًا من ذلك، يمكنك إنشاء الفهرس بعد تعريف العمود. وللقيام بذلك، استدعِ التابع `unique` على مخطط الجدول (blueprint) في منشئ المخططات. يقبل هذا التابع اسم العمود الذي يجب أن يحصل على فهرس فريد:

```php
$table->unique('email');
```

بل يمكنك تمرير مصفوفة من الأعمدة إلى تابع الفهرس لإنشاء فهرس مركّب (compound أو composite):

```php
$table->index(['account_id', 'created_at']);
```

عند إنشاء فهرس، سيولّد Laravel تلقائيًا اسمًا له بناءً على الجدول وأسماء الأعمدة ونوع الفهرس، لكن يمكنك تمرير وسيط ثانٍ إلى التابع لتحديد اسم الفهرس بنفسك:

```php
$table->unique('email', 'unique_email');
```

<a name="available-index-types"></a>
#### أنواع الفهارس المتاحة

يوفّر صنف مخطط الجدول (blueprint) في منشئ المخططات توابع لإنشاء كل نوع من الفهارس التي يدعمها Laravel. ويقبل كل تابع فهرس وسيطًا ثانيًا اختياريًا لتحديد اسم الفهرس. فإذا حُذف، فسيُشتق الاسم من اسم الجدول وأسماء العمود أو الأعمدة المستخدمة في الفهرس ومن نوع الفهرس. ويرد وصف كل توابع الفهارس المتاحة في الجدول التالي:

<div class="overflow-auto">

| الأمر                                            | الوصف                                                          |
| ------------------------------------------------ | -------------------------------------------------------------- |
| `$table->primary('id');`                         | يضيف مفتاحًا أساسيًا.                                          |
| `$table->primary(['id', 'parent_id']);`          | يضيف مفاتيح مركّبة.                                            |
| `$table->unique('email');`                       | يضيف فهرسًا فريدًا.                                            |
| `$table->index('state');`                        | يضيف فهرسًا.                                                   |
| `$table->fullText('body');`                      | يضيف فهرس بحث نصي كامل (MariaDB / MySQL / PostgreSQL).         |
| `$table->fullText('body')->language('english');` | يضيف فهرس بحث نصي كامل للغة المحددة (PostgreSQL).              |
| `$table->spatialIndex('location');`              | يضيف فهرسًا مكانيًا (عدا SQLite).                              |
| `$table->vectorIndex('embedding');`              | يضيف فهرس متجهات (MariaDB / PostgreSQL).                       |

</div>

<a name="online-index-creation"></a>
#### إنشاء الفهارس أثناء عمل الجدول

افتراضيًا، قد يؤدي إنشاء فهرس على جدول كبير إلى قفل الجدول ومنع القراءة أو الكتابة أثناء بناء الفهرس. وعند استخدام PostgreSQL أو SQL Server، يمكنك ربط التابع `online` بتعريف الفهرس لإنشائه دون قفل الجدول، فيستمر تطبيقك في قراءة البيانات وكتابتها أثناء إنشاء الفهرس:

```php
$table->unique('email')->online();
```

عند استخدام PostgreSQL يضيف ذلك الخيار `CONCURRENTLY` إلى عبارة إنشاء الفهرس. وعند استخدام SQL Server يضيف الخيار `WITH (online = on)`.

وعند استخدام MySQL، يمكنك ربط المعدّل `inplace` بتعريف فهرس أو مفتاح أجنبي لتحديد أن العملية يجب أن تستخدم الخوارزمية `INPLACE`:

```php
$table->index('email')->inplace();

$table->foreign('user_id')->references('id')->on('users')->inplace();
```

ويمكن دمج المعدّل `inplace` مع المعدّل `lock` للتحكم في قفل الجدول أثناء العملية:

```php
$table->index('email')->inplace()->lock('none');
```

وعند استخدام المعدّل `inplace` في عملية على مفتاح أجنبي، يجب تعطيل فحوصات المفاتيح الأجنبية.

راجع [توثيق MySQL](https://dev.mysql.com/doc/refman/8.0/en/innodb-online-ddl-operations.html) لمعرفة العمليات التي تدعم الخوارزمية `INPLACE` وأوضاع القفل.

<a name="renaming-indexes"></a>
### إعادة تسمية الفهارس

لإعادة تسمية فهرس، يمكنك استخدام التابع `renameIndex` الذي يوفّره مخطط الجدول (blueprint) في منشئ المخططات. يقبل هذا التابع اسم الفهرس الحالي وسيطًا أول، والاسم المطلوب وسيطًا ثانيًا:

```php
$table->renameIndex('from', 'to');
```

<a name="dropping-indexes"></a>
### حذف الفهارس

لحذف فهرس، يجب أن تحدد اسمه. وافتراضيًا يعيّن Laravel تلقائيًا اسمًا للفهرس بناءً على اسم الجدول واسم العمود المفهرس ونوع الفهرس. وفيما يلي بعض الأمثلة:

<div class="overflow-auto">

| الأمر                                                         | الوصف                                                       |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `$table->dropPrimary('users_id_primary');`                    | يحذف مفتاحًا أساسيًا من الجدول «users».                     |
| `$table->dropUnique('users_email_unique');`                   | يحذف فهرسًا فريدًا من الجدول «users».                       |
| `$table->dropIndex('geo_state_index');`                       | يحذف فهرسًا أساسيًا (basic) من الجدول «geo».                |
| `$table->dropFullText('posts_body_fulltext');`                | يحذف فهرس بحث نصي كامل من الجدول «posts».                   |
| `$table->dropSpatialIndex('geo_location_spatialindex');`      | يحذف فهرسًا مكانيًا من الجدول «geo» (عدا SQLite).           |
| `$table->dropVectorIndex('documents_embedding_vectorindex');` | يحذف فهرس متجهات من الجدول «documents».                     |

</div>

إذا مرّرت مصفوفة من الأعمدة إلى تابع يحذف الفهارس، فسيُولَّد اسم الفهرس وفق الاصطلاح بناءً على اسم الجدول والأعمدة ونوع الفهرس:

```php
Schema::table('geo', function (Blueprint $table) {
    $table->dropIndex(['state']); // Drops index 'geo_state_index'
});
```

<a name="foreign-key-constraints"></a>
### قيود المفاتيح الأجنبية

يدعم Laravel أيضًا إنشاء قيود المفاتيح الأجنبية، وهي تُستخدم لفرض سلامة المراجع (referential integrity) على مستوى قاعدة البيانات. فعلى سبيل المثال، لنعرّف عمودًا باسم `user_id` في الجدول `posts` يشير إلى العمود `id` في الجدول `users`:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('posts', function (Blueprint $table) {
    $table->unsignedBigInteger('user_id');

    $table->foreign('user_id')->references('id')->on('users');
});
```

وبما أن هذه الصياغة مطوّلة نوعًا ما، يوفّر Laravel توابع إضافية أكثر اختصارًا تعتمد على الاصطلاحات لتوفير تجربة أفضل للمطور. فعند استخدام التابع `foreignId` لإنشاء العمود، يمكن إعادة كتابة المثال أعلاه هكذا:

```php
Schema::table('posts', function (Blueprint $table) {
    $table->foreignId('user_id')->constrained();
});
```

ينشئ التابع `foreignId` عمودًا مكافئًا لـ`UNSIGNED BIGINT`، بينما يستخدم التابع `constrained` الاصطلاحات لتحديد الجدول والعمود المشار إليهما. وإذا كان اسم جدولك لا يطابق اصطلاحات Laravel، فيمكنك تمريره يدويًا إلى التابع `constrained`. وإضافةً إلى ذلك، يمكنك تحديد الاسم الذي يجب إسناده إلى الفهرس المُولَّد:

```php
Schema::table('posts', function (Blueprint $table) {
    $table->foreignId('user_id')->constrained(
        table: 'users', indexName: 'posts_user_id'
    );
});
```

ويمكنك أيضًا تحديد الإجراء المطلوب للخاصيتين «on delete» و«on update» في القيد:

```php
$table->foreignId('user_id')
    ->constrained()
    ->onUpdate('cascade')
    ->onDelete('cascade');
```

وتتوفر أيضًا صياغة بديلة معبّرة لهذه الإجراءات:

<div class="overflow-auto">

| التابع                        | الوصف                                             |
| ----------------------------- | ------------------------------------------------- |
| `$table->cascadeOnUpdate();`  | تنتقل التحديثات تتابعيًا (cascade).               |
| `$table->restrictOnUpdate();` | تُقيَّد التحديثات.                                |
| `$table->nullOnUpdate();`     | تضبط التحديثات قيمة المفتاح الأجنبي على null.     |
| `$table->noActionOnUpdate();` | لا إجراء عند التحديثات.                           |
| `$table->cascadeOnDelete();`  | تنتقل عمليات الحذف تتابعيًا (cascade).            |
| `$table->restrictOnDelete();` | تُقيَّد عمليات الحذف.                             |
| `$table->nullOnDelete();`     | تضبط عمليات الحذف قيمة المفتاح الأجنبي على null.  |
| `$table->noActionOnDelete();` | يمنع الحذف إذا وُجدت سجلات تابعة.                 |

</div>

يجب استدعاء أي [معدّلات أعمدة](#column-modifiers) إضافية قبل التابع `constrained`:

```php
$table->foreignId('user_id')
    ->nullable()
    ->constrained();
```

<a name="dropping-foreign-keys"></a>
#### حذف المفاتيح الأجنبية

لحذف مفتاح أجنبي، يمكنك استخدام التابع `dropForeign` مع تمرير اسم قيد المفتاح الأجنبي المراد حذفه وسيطًا. تستخدم قيود المفاتيح الأجنبية اصطلاح التسمية نفسه المستخدم في الفهارس. أي أن اسم قيد المفتاح الأجنبي يعتمد على اسم الجدول وأعمدة القيد، متبوعًا باللاحقة «\_foreign»:

```php
$table->dropForeign('posts_user_id_foreign');
```

وبدلًا من ذلك، يمكنك تمرير مصفوفة تحتوي على اسم العمود الذي يحمل المفتاح الأجنبي إلى التابع `dropForeign`. وستُحوَّل المصفوفة إلى اسم قيد مفتاح أجنبي وفق اصطلاحات تسمية القيود في Laravel:

```php
$table->dropForeign(['user_id']);
```

<a name="toggling-foreign-key-constraints"></a>
#### تفعيل قيود المفاتيح الأجنبية وتعطيلها

يمكنك تفعيل قيود المفاتيح الأجنبية أو تعطيلها داخل تهجيراتك باستخدام التوابع التالية:

```php
Schema::enableForeignKeyConstraints();

Schema::disableForeignKeyConstraints();

Schema::withoutForeignKeyConstraints(function () {
    // Constraints disabled within this closure...
});
```

> [!WARNING]
> يعطّل SQLite قيود المفاتيح الأجنبية افتراضيًا. وعند استخدام SQLite، تأكد من [تفعيل دعم المفاتيح الأجنبية](/docs/{{version}}/database#configuration) في إعدادات قاعدة بياناتك قبل محاولة إنشائها في تهجيراتك.

<a name="events"></a>
## الأحداث

للتيسير، تطلق كل عملية تهجير [حدثًا](/docs/{{version}}/events). وباستثناء `SchemaDumped` و`SchemaLoaded`، تنفّذ (implement) جميع الأحداث التالية الواجهة (interface) المسماة `Illuminate\Contracts\Database\Events\MigrationEvent`:

<div class="overflow-auto">

| الصنف                                            | الوصف                                            |
| ------------------------------------------------ | ------------------------------------------------ |
| `Illuminate\Database\Events\DatabaseRefreshed`   | انتهى تنفيذ الأمر `migrate:fresh` أو `migrate:refresh`. |
| `Illuminate\Database\Events\MigrationsStarted`   | دفعة من التهجيرات على وشك التنفيذ.                 |
| `Illuminate\Database\Events\MigrationsEnded`     | انتهت دفعة من التهجيرات.                         |
| `Illuminate\Database\Events\MigrationStarted`    | تهجير واحد على وشك التنفيذ.                        |
| `Illuminate\Database\Events\MigrationEnded`      | انتهى تهجير واحد.                                |
| `Illuminate\Database\Events\MigrationFailed`     | فشل تهجير واحد.                                  |
| `Illuminate\Database\Events\NoPendingMigrations` | لم يجد أمر التهجير أي تهجيرات معلّقة.            |
| `Illuminate\Database\Events\SchemaDumped`        | انتهى تفريغ مخطط قاعدة البيانات.                 |
| `Illuminate\Database\Events\SchemaLoaded`        | حُمِّل تفريغ موجود لمخطط قاعدة البيانات.         |

</div>
