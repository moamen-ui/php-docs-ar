# Eloquent: البداية

- [مقدمة](#introduction)
- [إنشاء أصناف الـ models](#generating-model-classes)
- [اصطلاحات الـ Eloquent models](#eloquent-model-conventions)
    - [أسماء الجداول](#table-names)
    - [المفاتيح الأساسية](#primary-keys)
    - [مفاتيح UUID وULID](#uuid-and-ulid-keys)
    - [الطوابع الزمنية](#timestamps)
    - [اتصالات قاعدة البيانات](#database-connections)
    - [القيم الافتراضية للسمات](#default-attribute-values)
    - [تحديث السمات بعد الكتابة](#refreshing-attributes-after-writes)
    - [إعداد صرامة Eloquent](#configuring-eloquent-strictness)
- [جلب الـ models](#retrieving-models)
    - [الـ collections](#collections)
    - [تقسيم النتائج إلى chunks](#chunking-results)
    - [المعالجة بالـ chunks باستخدام الـ lazy collections](#chunking-using-lazy-collections)
    - [الـ cursors](#cursors)
    - [الـ subqueries المتقدمة](#advanced-subqueries)
- [جلب model واحد / القيم التجميعية](#retrieving-single-models)
    - [جلب الـ models أو إنشاؤها](#retrieving-or-creating-models)
    - [جلب القيم التجميعية](#retrieving-aggregates)
- [إدراج الـ models وتحديثها](#inserting-and-updating-models)
    - [الإدراج](#inserts)
    - [التحديث](#updates)
    - [الـ mass assignment](#mass-assignment)
    - [الإدراج أو التحديث](#upserts)
- [حذف الـ models](#deleting-models)
    - [الـ soft delete](#soft-deleting)
    - [تنفيذ الـ queries على الـ models المحذوفة بأسلوب soft delete](#querying-soft-deleted-models)
- [الـ pruning للـ models](#pruning-models)
- [نسخ الـ models](#replicating-models)
- [الـ query scopes](#query-scopes)
    - [الـ global scopes](#global-scopes)
    - [الـ local scopes](#local-scopes)
    - [السمات المعلّقة](#pending-attributes)
    - [الـ callbacks بعد الـ query](#after-query-callbacks)
- [مقارنة الـ models](#comparing-models)
- [الأحداث](#events)
    - [استخدام الـ closures](#events-using-closures)
    - [الـ observers](#observers)
    - [كتم الأحداث](#muting-events)

<a name="introduction"></a>
## مقدمة

يتضمن Laravel أداة Eloquent، وهي مُعيِّن كائني علائقي (object-relational mapper أو ORM) يجعل التعامل مع قاعدة بياناتك أمرًا ممتعًا. عند استخدام Eloquent، يكون لكل جدول في قاعدة البيانات «Model» مقابل يُستخدم للتعامل مع ذلك الجدول. وبالإضافة إلى جلب السجلات من جدول قاعدة البيانات، تتيح لك الـ Eloquent models إدراج السجلات في الجدول وتحديثها وحذفها.

> [!NOTE]
> قبل البدء، تأكد من إعداد اتصال بقاعدة البيانات في ملف الإعدادات `config/database.php` في تطبيقك. لمزيد من المعلومات عن إعداد قاعدة بياناتك، راجع [توثيق إعدادات قاعدة البيانات](/docs/{{version}}/database#configuration).

<a name="generating-model-classes"></a>
## إنشاء أصناف الـ models

للبدء، لننشئ Eloquent model. تُوضع الـ models عادةً في المجلد `app\Models` وتوسّع الصنف `Illuminate\Database\Eloquent\Model`. يمكنك استخدام [أمر Artisan](/docs/{{version}}/artisan) المسمى `make:model` لإنشاء model جديد:

```shell
php artisan make:model Flight
```

وإذا أردت إنشاء [migration لقاعدة البيانات](/docs/{{version}}/migrations) عند إنشاء الـ model، فيمكنك استخدام الخيار `--migration` أو `-m`:

```shell
php artisan make:model Flight --migration
```

يمكنك إنشاء أنواع أخرى متعددة من الأصناف (class) عند إنشاء الـ model، مثل الـ factories والـ seeders والـ policies والـ controllers والـ form requests. كما يمكن الجمع بين هذه الخيارات لإنشاء عدة أصناف دفعة واحدة:

```shell
# Generate a model and a FlightFactory class...
php artisan make:model Flight --factory
php artisan make:model Flight -f

# Generate a model and a FlightSeeder class...
php artisan make:model Flight --seed
php artisan make:model Flight -s

# Generate a model and a FlightController class...
php artisan make:model Flight --controller
php artisan make:model Flight -c

# Generate a model, FlightController resource class, and form request classes...
php artisan make:model Flight --controller --resource --requests
php artisan make:model Flight -crR

# Generate a model and a FlightPolicy class...
php artisan make:model Flight --policy

# Generate a model and a migration, factory, seeder, and controller...
php artisan make:model Flight -mfsc

# Shortcut to generate a model, migration, factory, seeder, policy, controller, and form requests...
php artisan make:model Flight --all
php artisan make:model Flight -a

# Generate a pivot model...
php artisan make:model Member --pivot
php artisan make:model Member -p
```

<a name="inspecting-models"></a>
#### فحص الـ models

قد يصعب أحيانًا تحديد جميع سمات (attribute) الـ model وعلاقاته (relationship) المتاحة بمجرد تصفّح شيفرته. وبدلًا من ذلك، جرّب أمر Artisan المسمى `model:show`، الذي يقدّم نظرة عامة مريحة على جميع سمات الـ model وعلاقاته:

```shell
php artisan model:show Flight
```

<a name="eloquent-model-conventions"></a>
## اصطلاحات الـ Eloquent models

تُوضع الـ models التي ينشئها الأمر `make:model` في المجلد `app/Models`. لنتفحّص صنف (class) model أساسيًا ونناقش بعض اصطلاحات Eloquent الأساسية:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Flight extends Model
{
    // ...
}
```

<a name="table-names"></a>
### أسماء الجداول

بعد إلقاء نظرة على المثال أعلاه، ربما لاحظت أننا لم نخبر Eloquent بأي جدول في قاعدة البيانات يقابل الـ model `Flight`. بحسب الاصطلاح، يُستخدم اسم الصنف (class) بصيغة «snake case» وبصيغة الجمع اسمًا للجدول ما لم يُحدَّد اسم آخر صراحةً. وهكذا، في هذه الحالة، سيفترض Eloquent أن الـ model `Flight` يخزّن سجلاته في الجدول `flights`، بينما يخزّن الـ model `AirTrafficController` سجلاته في الجدول `air_traffic_controllers`.

وإذا كان جدول قاعدة البيانات المقابل للـ model لا يتبع هذا الاصطلاح، فيمكنك تحديد اسم جدول الـ model يدويًا باستخدام سمة PHP (attribute) `Table`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table('my_flights')]
class Flight extends Model
{
    // ...
}
```


<a name="primary-keys"></a>
### المفاتيح الأساسية

سيفترض Eloquent أيضًا أن الجدول المقابل لكل model يحتوي على عمود مفتاح أساسي (primary key) اسمه `id`. وعند الحاجة، يمكنك تحديد عمود مختلف ليكون المفتاح الأساسي للـ model باستخدام الوسيط `key` في السمة `Table`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table(key: 'flight_id')]
class Flight extends Model
{
    // ...
}
```

بالإضافة إلى ذلك، يفترض Eloquent أن المفتاح الأساسي قيمة عددية صحيحة (integer) متزايدة، مما يعني أن Eloquent سيحوّل المفتاح الأساسي تلقائيًا إلى عدد صحيح. وإذا أردت استخدام مفتاح أساسي غير متزايد أو غير رقمي، فعليك تحديد الوسيطين `keyType` و`incrementing` في السمة `Table`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table(key: 'uuid', keyType: 'string', incrementing: false)]
class Flight extends Model
{
    // ...
}
```

وإذا كنت تحتاج فقط إلى تعطيل المعرّفات المتزايدة تلقائيًا، فيمكنك استخدام السمة `WithoutIncrementing`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\WithoutIncrementing;
use Illuminate\Database\Eloquent\Model;

#[WithoutIncrementing]
class Flight extends Model
{
    // ...
}
```

<a name="composite-primary-keys"></a>
#### المفاتيح الأساسية «المركّبة»

يتطلب Eloquent أن يكون لكل model «معرّف» (ID) واحد على الأقل يحدّده بصورة فريدة ويمكن أن يكون مفتاحه الأساسي (primary key). ولا تدعم الـ Eloquent models المفاتيح الأساسية «المركّبة». ومع ذلك، يمكنك إضافة فهارس (index) فريدة متعددة الأعمدة إلى جداول قاعدة بياناتك، إضافةً إلى المفتاح الأساسي الذي يحدّد كل سجل بصورة فريدة.

<a name="uuid-and-ulid-keys"></a>
### مفاتيح UUID وULID

بدلًا من استخدام أعداد صحيحة (integer) متزايدة تلقائيًا مفاتيحَ أساسية (primary key) للـ Eloquent models، يمكنك اختيار استخدام UUID. معرّفات UUID هي معرّفات أبجدية رقمية فريدة عالميًا، طول كل منها 36 محرفًا.

إذا أردت أن يستخدم الـ model مفتاح UUID بدلًا من مفتاح عددي صحيح متزايد تلقائيًا، فيمكنك استخدام الـ trait `Illuminate\Database\Eloquent\Concerns\HasUuids` في الـ model. وبالطبع، يجب أن تتأكد من أن للـ model [عمود مفتاح أساسي مكافئًا لـ UUID](/docs/{{version}}/migrations#column-method-uuid):

```php
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasUuids;

    // ...
}

$article = Article::create(['title' => 'Traveling to Europe']);

$article->id; // "018f2b5c-6a7f-7b12-9d6f-2f8a4e0c9c11"
```

افتراضيًا، ينشئ الـ trait `HasUuids` معرّفات [UUIDv7](/docs/{{version}}/strings#method-str-uuid7) للـ models. وهذه المعرّفات أكثر كفاءة في التخزين المفهرس في قاعدة البيانات لأنه يمكن ترتيبها معجميًا.

يمكنك تجاوز (override) عملية إنشاء UUID لـ model معيّن بتعريف الدالة `newUniqueId` في الـ model. وبالإضافة إلى ذلك، يمكنك تحديد الأعمدة التي ينبغي أن تحصل على UUID بتعريف الدالة `uniqueIds` في الـ model:

```php
use Ramsey\Uuid\Uuid;

/**
 * Generate a new UUID for the model.
 */
public function newUniqueId(): string
{
    return (string) Uuid::uuid4();
}

/**
 * Get the columns that should receive a unique identifier.
 *
 * @return array<int, string>
 */
public function uniqueIds(): array
{
    return ['id', 'discount_code'];
}
```

وإن شئت، يمكنك اختيار استخدام معرّفات «ULID» بدلًا من UUID. تشبه معرّفات ULID معرّفات UUID، لكن طول كل منها 26 محرفًا فقط. وكما في معرّفات UUID المرتّبة، يمكن ترتيب معرّفات ULID معجميًا لفهرسة فعّالة في قاعدة البيانات. ولاستخدام ULID، ينبغي أن تستخدم الـ trait `Illuminate\Database\Eloquent\Concerns\HasUlids` في الـ model. كما ينبغي أن تتأكد من أن للـ model [عمود مفتاح أساسي مكافئًا لـ ULID](/docs/{{version}}/migrations#column-method-ulid):

```php
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasUlids;

    // ...
}

$article = Article::create(['title' => 'Traveling to Asia']);

$article->id; // "01gd4d3tgrrfqeda94gdbtdk5c"
```

<a name="timestamps"></a>
### الطوابع الزمنية

افتراضيًا، يتوقع Eloquent وجود العمودين `created_at` و`updated_at` في جدول قاعدة البيانات المقابل للـ model. وسيضبط Eloquent قيمتي هذين العمودين تلقائيًا عند إنشاء الـ models أو تحديثها. وإذا كنت لا تريد أن يديرهما Eloquent تلقائيًا، فيمكنك ضبط `timestamps` على `false` في السمة `Table` الخاصة بالـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table(timestamps: false)]
class Flight extends Model
{
    // ...
}
```

وإذا كنت تحتاج فقط إلى تعطيل الطوابع الزمنية، فيمكنك استخدام السمة `WithoutTimestamps`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\WithoutTimestamps;
use Illuminate\Database\Eloquent\Model;

#[WithoutTimestamps]
class Flight extends Model
{
    // ...
}
```

وإذا أردت تخصيص صيغة الطوابع الزمنية في الـ model، فيمكنك استخدام الوسيط `dateFormat` في السمة `Table`. ويحدد هذا كيفية تخزين سمات (attribute) التاريخ في قاعدة البيانات:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table(dateFormat: 'U')]
class Flight extends Model
{
    // ...
}
```

وإذا كنت تحتاج فقط إلى تحديد صيغة التاريخ، فيمكنك استخدام السمة `DateFormat`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\DateFormat;
use Illuminate\Database\Eloquent\Model;

#[DateFormat('U')]
class Flight extends Model
{
    // ...
}
```

وإذا أردت تخصيص أسماء الأعمدة المستخدمة لتخزين الطوابع الزمنية، فيمكنك تعريف الثابتين `CREATED_AT` و`UPDATED_AT` في الـ model:

```php
<?php

class Flight extends Model
{
    /**
     * The name of the "created at" column.
     *
     * @var string|null
     */
    public const CREATED_AT = 'creation_date';

    /**
     * The name of the "updated at" column.
     *
     * @var string|null
     */
    public const UPDATED_AT = 'updated_date';
}
```

وإذا أردت تنفيذ عمليات على الـ model دون تعديل طابعه الزمني `updated_at`، فيمكنك العمل على الـ model داخل closure يُمرَّر إلى الدالة `withoutTimestamps`:

```php
Model::withoutTimestamps(fn () => $post->increment('reads'));
```

<a name="database-connections"></a>
### اتصالات قاعدة البيانات

افتراضيًا، تستخدم جميع الـ Eloquent models اتصال قاعدة البيانات الافتراضي المُعدّ لتطبيقك. وإذا أردت تحديد اتصال مختلف يُستخدم عند التعامل مع model معيّن، فيمكنك استخدام السمة `Connection`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Connection;
use Illuminate\Database\Eloquent\Model;

#[Connection('mysql')]
class Flight extends Model
{
    // ...
}
```

<a name="default-attribute-values"></a>
### القيم الافتراضية للسمات

افتراضيًا، لا تحتوي نسخة (instance) الـ model المُنشأة حديثًا على أي قيم للسمات (attribute). وإذا أردت تعريف قيم افتراضية لبعض سمات الـ model، فيمكنك تعريف الخاصية `$attributes` في الـ model. ويجب أن تكون قيم السمات الموضوعة في المصفوفة `$attributes` بصيغتها الخام «القابلة للتخزين»، كما لو أنها قُرئت للتو من قاعدة البيانات:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Flight extends Model
{
    /**
     * The model's default values for attributes.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'options' => '[]',
        'delayed' => false,
    ];
}
```

<a name="refreshing-attributes-after-writes"></a>
### تحديث السمات بعد الكتابة

إذا كانت قاعدة بياناتك تحتوي على أعمدة مولَّدة (generated columns)، فيمكنك إعداد Eloquent لتحديث سمات (attribute) معيّنة بعد إدراج الـ model أو تحديثه. ولفعل ذلك، عرّف السمة `Refreshes` في الـ model:

```php
use Illuminate\Database\Eloquent\Attributes\Refreshes;

#[Refreshes('name')]
class User extends Model
{
    // ...
}
```

ويمكنك تحديد عدة سمات في مصفوفة (array):

```php
#[Refreshes(['name', 'slug'])]
```

وبعد كتابة الـ model، ستُحدَّث السمات المحددة في هذا الإعداد بقيمها من قاعدة البيانات.

<a name="configuring-eloquent-strictness"></a>
### إعداد صرامة Eloquent

يوفّر Laravel عدة دوال (method) تتيح لك ضبط سلوك Eloquent و«صرامته» في مواقف متنوعة.

أولًا، تقبل الدالة `preventLazyLoading` وسيطًا (argument) منطقيًا (boolean) اختياريًا يحدد ما إذا كان ينبغي منع الـ lazy loading. فعلى سبيل المثال، قد ترغب في تعطيل الـ lazy loading في البيئات غير الإنتاجية فقط، ليستمر عمل بيئة الإنتاج لديك بصورة طبيعية حتى لو وُجدت علاقة (relationship) محمّلة بأسلوب lazy عن طريق الخطأ في شيفرة الإنتاج. وعادةً ينبغي استدعاء هذه الدالة في الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Database\Eloquent\Model;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Model::preventLazyLoading(! $this->app->isProduction());
}
```

كما يمكنك توجيه Laravel إلى رمي استثناء (exception) عند محاولة تعبئة سمة (attribute) غير قابلة للتعبئة، وذلك باستدعاء الدالة `preventSilentlyDiscardingAttributes`. وقد يساعد هذا في تجنّب الأخطاء غير المتوقعة أثناء التطوير المحلي عند محاولة ضبط سمة لم تُضف إلى مصفوفة `fillable` الخاصة بالـ model:

```php
Model::preventSilentlyDiscardingAttributes(! $this->app->isProduction());
```

<a name="retrieving-models"></a>
## جلب الـ models

بعد أن تنشئ model و[جدول قاعدة البيانات المرتبط به](/docs/{{version}}/migrations#generating-migrations)، تصبح جاهزًا لبدء جلب البيانات من قاعدة بياناتك. يمكنك اعتبار كل Eloquent model [query builder](/docs/{{version}}/queries) قويًا يتيح لك تنفيذ query بأسلوب سلس (fluent) على جدول قاعدة البيانات المرتبط بالـ model. وستجلب الدالة `all` في الـ model جميع السجلات من الجدول المرتبط به:

```php
use App\Models\Flight;

foreach (Flight::all() as $flight) {
    echo $flight->name;
}
```

<a name="building-queries"></a>
#### بناء الـ queries

تُرجع الدالة `all` في Eloquent جميع النتائج الموجودة في جدول الـ model. ومع ذلك، بما أن كل Eloquent model يعمل بوصفه [query builder](/docs/{{version}}/queries)، فيمكنك إضافة قيود (constraint) إضافية إلى الـ queries ثم استدعاء الدالة `get` لجلب النتائج:

```php
$flights = Flight::where('active', 1)
    ->orderBy('name')
    ->limit(10)
    ->get();
```

> [!NOTE]
> بما أن الـ Eloquent models هي query builders، فعليك مراجعة جميع الدوال (method) التي يوفّرها [query builder](/docs/{{version}}/queries) في Laravel. ويمكنك استخدام أي منها عند كتابة Eloquent queries.

<a name="refreshing-models"></a>
#### تحديث الـ models

إذا كانت لديك نسخة (instance) من Eloquent model جُلبت من قاعدة البيانات، فيمكنك «تحديث» الـ model باستخدام الدالتين `fresh` و`refresh`. تعيد الدالة `fresh` جلب الـ model من قاعدة البيانات، ولا تتأثر نسخة الـ model الموجودة:

```php
$flight = Flight::where('number', 'FR 900')->first();

$freshFlight = $flight->fresh();
```

أما الدالة `refresh` فتعيد عمل hydrate للـ model الموجود بالبيانات الحديثة من قاعدة البيانات. وبالإضافة إلى ذلك، تُحدَّث أيضًا جميع علاقاته (relationship) المحمّلة:

```php
$flight = Flight::where('number', 'FR 900')->first();

$flight->number = 'FR 456';

$flight->refresh();

$flight->number; // "FR 900"
```

وإذا احتجت إلى تحديث model والحصول على قفل تشاؤمي (pessimistic lock) داخل transaction، فيمكنك استخدام الدالة `refreshForUpdate`. تعيد هذه الدالة تحميل الـ model باستخدام القفل `FOR UPDATE`:

```php
DB::transaction(function () use ($flight) {
    $flight->refreshForUpdate();

    // Update the locked model...
});
```

<a name="collections"></a>
### الـ collections

كما رأينا، تجلب دوال Eloquent مثل `all` و`get` عدة سجلات من قاعدة البيانات. ومع ذلك، لا تُرجع هذه الدوال مصفوفة (array) PHP عادية، بل تُرجع نسخة (instance) من `Illuminate\Database\Eloquent\Collection`.

يوسّع الصنف `Collection` في Eloquent الصنف الأساسي `Illuminate\Support\Collection` في Laravel، الذي يوفّر [مجموعة متنوعة من دوال (method) مفيدة](/docs/{{version}}/collections#available-methods) للتعامل مع الـ collections. فعلى سبيل المثال، يمكن استخدام الدالة `reject` لإزالة models من الـ collection بناءً على نتائج closure يُستدعى:

```php
$flights = Flight::where('destination', 'Paris')->get();

$flights = $flights->reject(function (Flight $flight) {
    return $flight->cancelled;
});
```

وبالإضافة إلى الدوال التي يوفّرها صنف (class) الـ collection الأساسي في Laravel، يوفّر صنف الـ collection في Eloquent [بضع دوال إضافية](/docs/{{version}}/eloquent-collections#available-methods) مخصصة للتعامل مع الـ collections الخاصة بالـ Eloquent models.

بما أن جميع الـ collections في Laravel تنفّذ (implement) واجهات (interface) iterable في PHP، فيمكنك المرور على الـ collections بحلقة كما لو كانت مصفوفة:

```php
foreach ($flights as $flight) {
    echo $flight->name;
}
```

<a name="chunking-results"></a>
### تقسيم النتائج إلى chunks

قد تنفد ذاكرة تطبيقك إذا حاولت تحميل عشرات الآلاف من سجلات Eloquent عبر الدالة `all` أو `get`. وبدلًا من استخدام هاتين الدالتين، يمكن استخدام الدالة `chunk` لمعالجة أعداد كبيرة من الـ models بكفاءة أكبر.

تجلب الدالة `chunk` مجموعة فرعية من Eloquent models وتمرّرها إلى closure لمعالجتها. وبما أن الـ chunk الحالي من الـ models فقط هو الذي يُجلب في كل مرة، فإن الدالة `chunk` تقلّل استهلاك الذاكرة كثيرًا عند العمل مع عدد كبير من الـ models:

```php
use App\Models\Flight;
use Illuminate\Database\Eloquent\Collection;

Flight::chunk(200, function (Collection $flights) {
    foreach ($flights as $flight) {
        // ...
    }
});
```

الوسيط (argument) الأول الممرَّر إلى الدالة `chunk` هو عدد السجلات التي تريد استلامها في كل «chunk». ويُستدعى الـ closure الممرَّر وسيطًا ثانيًا لكل chunk يُجلب من قاعدة البيانات. وسيُنفَّذ query على قاعدة البيانات لجلب كل chunk من السجلات يُمرَّر إلى الـ closure.

وإذا كنت تصفّي نتائج الدالة `chunk` بناءً على عمود ستحدّثه أيضًا أثناء المرور على النتائج، فعليك استخدام الدالة `chunkById`. فاستخدام الدالة `chunk` في هذه الحالات قد يؤدي إلى نتائج غير متوقعة وغير متسقة. وخلف الكواليس، تجلب الدالة `chunkById` دائمًا الـ models التي يكون عمود `id` فيها أكبر من قيمته في آخر model من الـ chunk السابق:

```php
Flight::where('departed', true)
    ->chunkById(200, function (Collection $flights) {
        $flights->each->update(['departed' => false]);
    }, column: 'id');
```

وبما أن الدالتين `chunkById` و`lazyById` تضيفان شروط «where» الخاصة بهما إلى الـ query المنفَّذ، فعليك عادةً [تجميع شروطك منطقيًا](/docs/{{version}}/queries#logical-grouping) داخل closure:

```php
Flight::where(function ($query) {
    $query->where('delayed', true)->orWhere('cancelled', true);
})->chunkById(200, function (Collection $flights) {
    $flights->each->update([
        'departed' => false,
        'cancelled' => true
    ]);
}, column: 'id');
```

<a name="chunking-using-lazy-collections"></a>
### المعالجة بالـ chunks باستخدام الـ lazy collections

تعمل الدالة `lazy` بصورة مشابهة [للدالة `chunk`](#chunking-results) من حيث إنها تنفّذ الـ query على chunks خلف الكواليس. لكن بدلًا من تمرير كل chunk كما هو إلى callback، تُرجع الدالة `lazy` [LazyCollection](/docs/{{version}}/collections#lazy-collections) مسطّحًا من Eloquent models، مما يتيح لك التعامل مع النتائج بوصفها stream واحدًا:

```php
use App\Models\Flight;

foreach (Flight::lazy() as $flight) {
    // ...
}
```

وإذا كنت تصفّي نتائج الدالة `lazy` بناءً على عمود ستحدّثه أيضًا أثناء المرور على النتائج، فعليك استخدام الدالة `lazyById`. وخلف الكواليس، تجلب الدالة `lazyById` دائمًا الـ models التي يكون عمود `id` فيها أكبر من قيمته في آخر model من الـ chunk السابق:

```php
Flight::where('departed', true)
    ->lazyById(200, column: 'id')
    ->each->update(['departed' => false]);
```

ويمكنك تصفية النتائج بحسب الترتيب التنازلي للعمود `id` باستخدام الدالة `lazyByIdDesc`.

<a name="cursors"></a>
### الـ cursors

على غرار الدالة `lazy`، يمكن استخدام الدالة `cursor` لتقليل استهلاك تطبيقك للذاكرة كثيرًا عند المرور على عشرات الآلاف من سجلات الـ Eloquent models.

تنفّذ الدالة `cursor` query واحدًا فقط على قاعدة البيانات؛ لكن لا يُعمل hydrate للـ Eloquent models المفردة إلا عند المرور عليها فعليًا. ولذلك لا يُحتفظ في الذاكرة إلا بـ Eloquent model واحد في أي لحظة أثناء المرور على الـ cursor.

> [!WARNING]
> بما أن الدالة `cursor` لا تحتفظ في الذاكرة إلا بـ Eloquent model واحد في كل مرة، فلا يمكنها تحميل العلاقات (relationship) بأسلوب eager. وإذا كنت بحاجة إلى ذلك، ففكّر في استخدام [الدالة `lazy`](#chunking-using-lazy-collections) بدلًا منها.

وخلف الكواليس، تستخدم الدالة `cursor` [الـ generators](https://www.php.net/manual/en/language.generators.overview.php) في PHP لتنفيذ هذه الوظيفة:

```php
use App\Models\Flight;

foreach (Flight::where('destination', 'Zurich')->cursor() as $flight) {
    // ...
}
```

يُرجع `cursor` نسخة (instance) من `Illuminate\Support\LazyCollection`. وتتيح لك [الـ lazy collections](/docs/{{version}}/collections#lazy-collections) استخدام كثير من دوال (method) الـ collections المتاحة في الـ collections العادية في Laravel، مع تحميل model واحد فقط في الذاكرة في كل مرة:

```php
use App\Models\User;

$users = User::cursor()->filter(function (User $user) {
    return $user->id > 500;
});

foreach ($users as $user) {
    echo $user->id;
}
```

ورغم أن الدالة `cursor` تستهلك ذاكرة أقل بكثير من الـ query العادي (إذ لا تحتفظ إلا بـ Eloquent model واحد في الذاكرة في كل مرة)، فإن الذاكرة قد تنفد في النهاية. ويعود ذلك إلى [أن الـ PDO driver في PHP يخزّن داخليًا جميع نتائج الـ query الخام في الـ buffer الخاص به](https://www.php.net/manual/en/mysqlinfo.concepts.buffering.php). وإذا كنت تتعامل مع عدد كبير جدًا من سجلات Eloquent، ففكّر في استخدام [الدالة `lazy`](#chunking-using-lazy-collections) بدلًا منها.

<a name="advanced-subqueries"></a>
### الـ subqueries المتقدمة

<a name="subquery-selects"></a>
#### الاختيار بالـ subqueries

يوفّر Eloquent أيضًا دعمًا متقدمًا للـ subqueries، مما يتيح لك جلب معلومات من جداول مرتبطة في query واحد. فعلى سبيل المثال، لنفترض أن لدينا جدولًا للوجهات `destinations` وجدولًا للرحلات `flights` إلى هذه الوجهات. يحتوي جدول `flights` على العمود `arrived_at` الذي يحدد وقت وصول الرحلة إلى الوجهة.

وباستخدام إمكانات الـ subqueries المتاحة في الدالتين `select` و`addSelect` في الـ query builder، يمكننا اختيار جميع الوجهات `destinations` مع اسم آخر رحلة وصلت إلى كل وجهة، وذلك في query واحد:

```php
use App\Models\Destination;
use App\Models\Flight;

return Destination::addSelect(['last_flight' => Flight::select('name')
    ->whereColumn('destination_id', 'destinations.id')
    ->orderByDesc('arrived_at')
    ->limit(1)
])->get();
```

<a name="subquery-ordering"></a>
#### الترتيب بالـ subqueries

وبالإضافة إلى ذلك، تدعم الدالة `orderBy` الخاصة بالـ query builder استخدام الـ subqueries. وبمواصلة استخدام مثال الرحلات، يمكننا استخدام هذه الإمكانية لترتيب جميع الوجهات بحسب وقت وصول آخر رحلة إلى كل وجهة. ومرة أخرى، يمكن فعل ذلك بتنفيذ query واحد على قاعدة البيانات:

```php
return Destination::orderByDesc(
    Flight::select('arrived_at')
        ->whereColumn('destination_id', 'destinations.id')
        ->orderByDesc('arrived_at')
        ->limit(1)
)->get();
```

<a name="retrieving-single-models"></a>
## جلب model واحد / القيم التجميعية

بالإضافة إلى جلب جميع السجلات المطابقة لـ query معيّن، يمكنك أيضًا جلب سجلات مفردة باستخدام الدالة `find` أو `first` أو `firstWhere`. وبدلًا من إرجاع collection من الـ models، تُرجع هذه الدوال نسخة (instance) model واحدة:

```php
use App\Models\Flight;

// Retrieve a model by its primary key...
$flight = Flight::find(1);

// Retrieve the first model matching the query constraints...
$flight = Flight::where('active', 1)->first();

// Alternative to retrieving the first model matching the query constraints...
$flight = Flight::firstWhere('active', 1);
```

قد ترغب أحيانًا في تنفيذ إجراء آخر إذا لم تُوجد نتائج. تُرجع الدالتان `findOr` و`firstOr` نسخة model واحدة، أو تنفّذان الـ closure المعطى إذا لم تُوجد نتائج. وتُعدّ القيمة التي يُرجعها الـ closure نتيجة الدالة:

```php
$flight = Flight::findOr(1, function () {
    // ...
});

$flight = Flight::where('legs', '>', 3)->firstOr(function () {
    // ...
});
```

<a name="retrieving-single-column-values"></a>
#### جلب قيم عمود واحد

إذا كنت لا تحتاج إلى model كامل، فيمكنك جلب قيمة عمود واحد من أول model يطابق الـ query باستخدام الدالة `value`. وإذا لم يُوجد model مطابق، تُرجع القيمة `null`:

```php
$name = Flight::where('active', 1)->value('name');
```

تتصرّف الدالة `valueOrFail` مثل `value`؛ لكن إذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`:

```php
$name = Flight::where('active', 1)->valueOrFail('name');
```

تجلب الدالة `soleValue` قيمة العمود فقط إذا طابق الـ query model واحدًا بالضبط. وإذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`. وإذا طابق أكثر من model واحد، فسيُرمى الاستثناء `Illuminate\Database\MultipleRecordsFoundException`:

```php
$name = Flight::where('number', 'FR 900')->soleValue('name');
```

<a name="not-found-exceptions"></a>
#### استثناءات عدم العثور

قد ترغب أحيانًا في رمي استثناء (exception) إذا لم يُعثر على model. وهذا مفيد خصوصًا في الـ routes أو الـ controllers. تجلب الدالتان `findOrFail` و`firstOrFail` أول نتيجة للـ query؛ لكن إذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`:

```php
$flight = Flight::findOrFail(1);

$flight = Flight::where('legs', '>', 3)->firstOrFail();
```

وإذا لم يُلتقط الاستثناء `ModelNotFoundException`، فستُرسل استجابة (response) HTTP برمز 404 تلقائيًا إلى العميل (client):

```php
use App\Models\Flight;

Route::get('/api/flights/{id}', function (string $id) {
    return Flight::findOrFail($id);
});
```

<a name="retrieving-or-creating-models"></a>
### جلب الـ models أو إنشاؤها

تحاول الدالة `firstOrCreate` إيجاد سجل في قاعدة البيانات باستخدام أزواج العمود / القيمة المعطاة. وإذا تعذّر العثور على الـ model في قاعدة البيانات، فسيُدرج سجل بالسمات (attribute) الناتجة عن دمج مصفوفة (array) الوسيط (argument) الأول مع مصفوفة الوسيط الثاني الاختيارية.

وتحاول الدالة `firstOrNew`، مثل `firstOrCreate`، إيجاد سجل في قاعدة البيانات يطابق السمات المعطاة. لكن إذا لم يُعثر على model، فستُرجع نسخة (instance) جديدة من الـ model. لاحظ أن الـ model الذي يُرجعه `firstOrNew` لم يُحفظ بعد في قاعدة البيانات. وعليك استدعاء الدالة `save` يدويًا لحفظه:

```php
use App\Models\Flight;

// Retrieve flight by name or create it if it doesn't exist...
$flight = Flight::firstOrCreate([
    'name' => 'London to Paris'
]);

// Retrieve flight by name or create it with the name, delayed, and arrival_time attributes...
$flight = Flight::firstOrCreate(
    ['name' => 'London to Paris'],
    ['delayed' => 1, 'arrival_time' => '11:30']
);

// Retrieve flight by name or instantiate a new Flight instance...
$flight = Flight::firstOrNew([
    'name' => 'London to Paris'
]);

// Retrieve flight by name or instantiate with the name, delayed, and arrival_time attributes...
$flight = Flight::firstOrNew(
    ['name' => 'Tokyo to Sydney'],
    ['delayed' => 1, 'arrival_time' => '11:30']
);
```

<a name="retrieving-aggregates"></a>
### جلب القيم التجميعية

عند التعامل مع Eloquent models، يمكنك أيضًا استخدام الدوال `count` و`sum` و`max` وغيرها من [الدوال التجميعية](/docs/{{version}}/queries#aggregates) التي يوفّرها [query builder](/docs/{{version}}/queries) في Laravel. وكما تتوقع، تُرجع هذه الدوال قيمة مفردة (scalar) بدلًا من نسخة (instance) Eloquent model:

```php
$count = Flight::where('active', 1)->count();

$max = Flight::where('active', 1)->max('price');
```

<a name="inserting-and-updating-models"></a>
## إدراج الـ models وتحديثها

<a name="inserts"></a>
### الإدراج

بالطبع، عند استخدام Eloquent، لا نحتاج فقط إلى جلب الـ models من قاعدة البيانات، بل نحتاج أيضًا إلى إدراج سجلات جديدة. ولحسن الحظ، يجعل Eloquent ذلك بسيطًا. لإدراج سجل جديد في قاعدة البيانات، ينبغي أن تنشئ نسخة (instance) جديدة من الـ model وتضبط السمات (attribute) عليها. ثم استدعِ الدالة `save` على نسخة الـ model:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Flight;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class FlightController extends Controller
{
    /**
     * Store a new flight in the database.
     */
    public function store(Request $request): RedirectResponse
    {
        // Validate the request...

        $flight = new Flight;

        $flight->name = $request->name;

        $flight->save();

        return redirect('/flights');
    }
}
```

في هذا المثال، نسند الحقل `name` من طلب (request) HTTP الوارد إلى السمة `name` في نسخة الـ model `App\Models\Flight`. وعندما نستدعي الدالة `save`، سيُدرج سجل في قاعدة البيانات. وتُضبط الطوابع الزمنية `created_at` و`updated_at` للـ model تلقائيًا عند استدعاء الدالة `save`، فلا حاجة إلى ضبطها يدويًا.

وإذا أردت حفظ الـ model داخل transaction في قاعدة البيانات، فيمكنك استخدام الدالة `saveOrFail`. وإذا رُمي استثناء (exception) أثناء الحفظ، فسيجري التراجع (rollback) عن الـ transaction تلقائيًا:

```php
$flight->saveOrFail();
```

أو يمكنك استخدام الدالة `create` لـ«حفظ» model جديد بعبارة PHP واحدة. وستُرجع لك الدالة `create` نسخة الـ model المُدرجة:

```php
use App\Models\Flight;

$flight = Flight::create([
    'name' => 'London to Paris',
]);
```

لكن قبل استخدام الدالة `create`، ستحتاج إلى تحديد السمة `Fillable` أو `Guarded` في صنف (class) الـ model. وهاتان السمتان مطلوبتان لأن جميع الـ Eloquent models محمية افتراضيًا من ثغرات الـ mass assignment. لمعرفة المزيد عن الـ mass assignment، راجع [توثيق الـ mass assignment](#mass-assignment).

<a name="updates"></a>
### التحديث

يمكن أيضًا استخدام الدالة `save` لتحديث الـ models الموجودة أصلًا في قاعدة البيانات. لتحديث model، ينبغي أن تجلبه وتضبط أي سمات (attribute) تريد تحديثها. ثم استدعِ الدالة `save` الخاصة بالـ model. ومرة أخرى، يُحدَّث الطابع الزمني `updated_at` تلقائيًا، فلا حاجة إلى ضبط قيمته يدويًا:

```php
use App\Models\Flight;

$flight = Flight::find(1);

$flight->name = 'Paris to London';

$flight->save();
```

وإذا أردت تحديث الـ model داخل transaction في قاعدة البيانات، فيمكنك استخدام الدالة `updateOrFail`. وإذا رُمي استثناء (exception) أثناء التحديث، فسيجري التراجع (rollback) عن الـ transaction تلقائيًا:

```php
$flight->updateOrFail(['name' => 'Paris to London']);
```

قد تحتاج أحيانًا إلى تحديث model موجود، أو إنشاء model جديد إذا لم يوجد model مطابق. وكما في الدالة `firstOrCreate`، تحفظ الدالة `updateOrCreate` الـ model، فلا حاجة إلى استدعاء الدالة `save` يدويًا.

في المثال أدناه، إذا وُجدت رحلة موقع `departure` فيها هو `Oakland` وموقع `destination` فيها هو `San Diego`، فسيُحدَّث العمودان `price` و`discounted` فيها. وإذا لم توجد رحلة كهذه، فستُنشأ رحلة جديدة بالسمات الناتجة عن دمج مصفوفة (array) الوسيط (argument) الأول مع مصفوفة الوسيط الثاني:

```php
$flight = Flight::updateOrCreate(
    ['departure' => 'Oakland', 'destination' => 'San Diego'],
    ['price' => 99, 'discounted' => 1]
);
```

عند استخدام دوال مثل `firstOrCreate` أو `updateOrCreate`، قد لا تعرف ما إذا أُنشئ model جديد أم حُدّث model موجود. تدل الخاصية `wasRecentlyCreated` على ما إذا كان الـ model قد أُنشئ خلال دورة حياته (lifecycle) الحالية:

```php
$flight = Flight::updateOrCreate(
    // ...
);

if ($flight->wasRecentlyCreated) {
    // New flight record was inserted...
}
```

<a name="mass-updates"></a>
#### التحديثات الجماعية

يمكن أيضًا تنفيذ التحديثات على الـ models التي تطابق query معيّنًا. في هذا المثال، ستوسَم جميع الرحلات التي حالتها `active` ووجهتها `destination` هي `San Diego` بأنها متأخرة:

```php
Flight::where('active', 1)
    ->where('destination', 'San Diego')
    ->update(['delayed' => 1]);
```

تتوقع الدالة `update` مصفوفة (array) من أزواج العمود والقيمة تمثّل الأعمدة التي ينبغي تحديثها. وتُرجع الدالة `update` عدد الصفوف المتأثرة.

> [!WARNING]
> عند إجراء تحديث جماعي عبر Eloquent، لا يُعمل dispatch لأحداث (event) الـ model `saving` و`saved` و`updating` و`updated` للـ models المحدَّثة. ويعود ذلك إلى أن الـ models لا تُجلب فعليًا عند إجراء التحديث الجماعي.

<a name="examining-attribute-changes"></a>
#### فحص تغيّرات السمات

يوفّر Eloquent الدوال `isDirty` و`isClean` و`wasChanged` لفحص الحالة (state) الداخلية للـ model ومعرفة كيف تغيّرت سماته (attribute) منذ جُلب الـ model أول مرة.

تحدد الدالة `isDirty` ما إذا كانت أي من سمات الـ model قد تغيّرت منذ جُلب الـ model. ويمكنك تمرير اسم سمة معيّنة أو مصفوفة (array) من السمات إلى الدالة `isDirty` لمعرفة ما إذا كانت أي من السمات «متسخة» (dirty). أما الدالة `isClean` فتحدد ما إذا بقيت سمة دون تغيير منذ جُلب الـ model. وتقبل هذه الدالة أيضًا وسيط (argument) سمة اختياريًا:

```php
use App\Models\User;

$user = User::create([
    'first_name' => 'Taylor',
    'last_name' => 'Otwell',
    'title' => 'Developer',
]);

$user->title = 'Painter';

$user->isDirty(); // true
$user->isDirty('title'); // true
$user->isDirty('first_name'); // false
$user->isDirty(['first_name', 'title']); // true

$user->isClean(); // false
$user->isClean('title'); // false
$user->isClean('first_name'); // true
$user->isClean(['first_name', 'title']); // false

$user->save();

$user->isDirty(); // false
$user->isClean(); // true
```

تحدد الدالة `wasChanged` ما إذا تغيّرت أي سمات عند آخر حفظ للـ model ضمن دورة الطلب (request) الحالية. وعند الحاجة، يمكنك تمرير اسم سمة لمعرفة ما إذا تغيّرت سمة معيّنة:

```php
$user = User::create([
    'first_name' => 'Taylor',
    'last_name' => 'Otwell',
    'title' => 'Developer',
]);

$user->title = 'Painter';

$user->save();

$user->wasChanged(); // true
$user->wasChanged('title'); // true
$user->wasChanged(['title', 'slug']); // true
$user->wasChanged('first_name'); // false
$user->wasChanged(['first_name', 'title']); // true
```

تُرجع الدالة `getOriginal` مصفوفة تحتوي على السمات الأصلية للـ model بصرف النظر عن أي تغييرات طرأت عليه منذ جُلب. وعند الحاجة، يمكنك تمرير اسم سمة معيّنة للحصول على القيمة الأصلية لتلك السمة:

```php
$user = User::find(1);

$user->name; // John
$user->email; // john@example.com

$user->name = 'Jack';
$user->name; // Jack

$user->getOriginal('name'); // John
$user->getOriginal(); // Array of original attributes...
```

تُرجع الدالة `getChanges` مصفوفة تحتوي على السمات التي تغيّرت عند آخر حفظ للـ model، بينما تُرجع الدالة `getPrevious` مصفوفة تحتوي على القيم الأصلية للسمات قبل آخر حفظ للـ model:

```php
$user = User::find(1);

$user->name; // John
$user->email; // john@example.com

$user->update([
    'name' => 'Jack',
    'email' => 'jack@example.com',
]);

$user->getChanges();

/*
    [
        'name' => 'Jack',
        'email' => 'jack@example.com',
    ]
*/

$user->getPrevious();

/*
    [
        'name' => 'John',
        'email' => 'john@example.com',
    ]
*/
```

<a name="mass-assignment"></a>
### الـ mass assignment

يمكنك استخدام الدالة `create` لـ«حفظ» model جديد بعبارة PHP واحدة. وستُرجع لك الدالة نسخة (instance) الـ model المُدرجة:

```php
use App\Models\Flight;

$flight = Flight::create([
    'name' => 'London to Paris',
]);
```

لكن قبل استخدام الدالة `create`، ستحتاج إلى تحديد السمة `Fillable` أو `Guarded` في صنف (class) الـ model. وهاتان السمتان مطلوبتان لأن جميع الـ Eloquent models محمية افتراضيًا من ثغرات الـ mass assignment.

تحدث ثغرة الـ mass assignment عندما يمرّر المستخدم حقلًا غير متوقع في طلب (request) HTTP، فيغيّر هذا الحقل عمودًا في قاعدة بياناتك لم تكن تتوقع تغييره. فعلى سبيل المثال، قد يرسل مستخدم خبيث المعامل `is_admin` عبر طلب HTTP، فيُمرَّر إلى الدالة `create` في الـ model، مما يتيح للمستخدم رفع صلاحياته ليصبح مديرًا.

لذلك، للبدء، ينبغي أن تحدد سمات (attribute) الـ model التي تريد جعلها قابلة للـ mass assignment. ويمكنك فعل ذلك باستخدام السمة `Fillable` في الـ model. فعلى سبيل المثال، لنجعل السمة `name` في الـ model `Flight` قابلة للـ mass assignment:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name'])]
class Flight extends Model
{
    // ...
}
```

بعد أن تحدد السمات القابلة للـ mass assignment، يمكنك استخدام الدالة `create` لإدراج سجل جديد في قاعدة البيانات. وتُرجع الدالة `create` نسخة الـ model المُنشأة حديثًا:

```php
$flight = Flight::create(['name' => 'London to Paris']);
```

وإذا كانت لديك نسخة من الـ model بالفعل، فيمكنك استخدام الدالة `fill` لتعبئتها بمصفوفة (array) من السمات:

```php
$flight->fill(['name' => 'Amsterdam to Frankfurt']);
```

<a name="mass-assignment-json-columns"></a>
#### الـ mass assignment وأعمدة JSON

عند إسناد قيم إلى أعمدة JSON، يجب تحديد المفتاح القابل للـ mass assignment لكل عمود في السمة `Fillable` الخاصة بالـ model. ولأسباب أمنية، لا يدعم Laravel تحديث سمات (attribute) JSON المتداخلة (nested) عند استخدام السمة `Guarded`:

```php
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['options->enabled'])]
class Flight extends Model
{
    // ...
}
```

<a name="allowing-mass-assignment"></a>
#### السماح بالـ mass assignment

إذا أردت جعل جميع سماتك (attribute) قابلة للـ mass assignment، فيمكنك استخدام السمة `Unguarded` في الـ model. وإذا اخترت رفع الحماية عن الـ model، فعليك الحرص بوجه خاص على أن تبني يدويًا في كل مرة المصفوفات (array) الممرَّرة إلى دوال Eloquent التالية: `fill` و`create` و`update`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;

#[Unguarded]
class Flight extends Model
{
    // ...
}
```

<a name="mass-assignment-exceptions"></a>
#### استثناءات الـ mass assignment

افتراضيًا، تُتجاهل بصمت السمات (attribute) غير المضمّنة في السمة `Fillable` عند تنفيذ عمليات الـ mass assignment. وهذا سلوك متوقع في بيئة الإنتاج؛ لكنه قد يسبب لبسًا أثناء التطوير المحلي حول سبب عدم سريان تغييرات الـ model.

وإن شئت، يمكنك توجيه Laravel إلى رمي استثناء (exception) عند محاولة تعبئة سمة غير قابلة للتعبئة، وذلك باستدعاء الدالة `preventSilentlyDiscardingAttributes`. وعادةً ينبغي استدعاء هذه الدالة في الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Database\Eloquent\Model;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Model::preventSilentlyDiscardingAttributes($this->app->isLocal());
}
```

<a name="upserts"></a>
### الإدراج أو التحديث

يمكن استخدام الدالة `upsert` في Eloquent لتحديث السجلات أو إنشائها في عملية واحدة ذرّية (atomic). يتكون الوسيط (argument) الأول للدالة من القيم المراد إدراجها أو تحديثها، بينما يسرد الوسيط الثاني العمود أو الأعمدة التي تحدّد السجلات بصورة فريدة في الجدول المرتبط. أما الوسيط الثالث والأخير فهو مصفوفة (array) بالأعمدة التي ينبغي تحديثها إذا كان سجل مطابق موجودًا في قاعدة البيانات. وستضبط الدالة `upsert` الطابعين الزمنيين `created_at` و`updated_at` تلقائيًا إذا كانت الطوابع الزمنية مفعّلة في الـ model:

```php
Flight::upsert([
    ['departure' => 'Oakland', 'destination' => 'San Diego', 'price' => 99],
    ['departure' => 'Chicago', 'destination' => 'New York', 'price' => 150]
], uniqueBy: ['departure', 'destination'], update: ['price']);
```

> [!WARNING]
> تتطلب جميع قواعد البيانات، باستثناء SQL Server، أن يكون للأعمدة في الوسيط الثاني للدالة `upsert` فهرس (index) «أساسي» (primary) أو «فريد» (unique). وبالإضافة إلى ذلك، تتجاهل الـ drivers الخاصة بقاعدتي البيانات MariaDB وMySQL الوسيط الثاني للدالة `upsert` وتستخدم دائمًا الفهارس «الأساسية» و«الفريدة» في الجدول لاكتشاف السجلات الموجودة.

<a name="deleting-models"></a>
## حذف الـ models

لحذف model، يمكنك استدعاء الدالة `delete` على نسخة (instance) الـ model:

```php
use App\Models\Flight;

$flight = Flight::find(1);

$flight->delete();
```

وإذا أردت حذف الـ model داخل transaction في قاعدة البيانات، فيمكنك استخدام الدالة `deleteOrFail`. وإذا رُمي استثناء (exception) أثناء الحذف، فسيجري التراجع (rollback) عن الـ transaction تلقائيًا:

```php
$flight->deleteOrFail();
```

<a name="deleting-an-existing-model-by-its-primary-key"></a>
#### حذف model موجود بمفتاحه الأساسي

في المثال أعلاه، نجلب الـ model من قاعدة البيانات قبل استدعاء الدالة `delete`. لكن إذا كنت تعرف المفتاح الأساسي (primary key) للـ model، فيمكنك حذفه دون جلبه صراحةً باستدعاء الدالة `destroy`. وبالإضافة إلى قبول مفتاح أساسي واحد، تقبل الدالة `destroy` عدة مفاتيح أساسية، أو مصفوفة (array) من المفاتيح الأساسية، أو [collection](/docs/{{version}}/collections) من المفاتيح الأساسية:

```php
Flight::destroy(1);

Flight::destroy(1, 2, 3);

Flight::destroy([1, 2, 3]);

Flight::destroy(collect([1, 2, 3]));
```

وإذا كنت تستخدم [الـ models ذات الـ soft delete](#soft-deleting)، فيمكنك حذف الـ models نهائيًا عبر الدالة `forceDestroy`:

```php
Flight::forceDestroy(1);
```

> [!NOTE]
> تحمّل الدالة `destroy` كل model على حدة وتستدعي الدالة `delete` ليُعمل dispatch للحدثين `deleting` و`deleted` بصورة صحيحة لكل model.

<a name="deleting-models-using-queries"></a>
#### حذف الـ models باستخدام الـ queries

بالطبع، يمكنك بناء Eloquent query لحذف جميع الـ models التي تطابق معايير الـ query. في هذا المثال، سنحذف جميع الرحلات الموسومة بأنها غير نشطة. وكما في التحديثات الجماعية، لا تعمل عمليات الحذف الجماعي dispatch لأحداث (event) الـ model للـ models المحذوفة:

```php
$deleted = Flight::where('active', 0)->delete();
```

ولحذف جميع الـ models في جدول، ينبغي أن تنفّذ query دون إضافة أي شروط:

```php
$deleted = Flight::query()->delete();
```

> [!WARNING]
> عند تنفيذ عبارة حذف جماعي عبر Eloquent، لا يُعمل dispatch لأحداث الـ model `deleting` و`deleted` للـ models المحذوفة. ويعود ذلك إلى أن الـ models لا تُجلب فعليًا عند تنفيذ عبارة الحذف.

<a name="soft-deleting"></a>
### الـ soft delete

بالإضافة إلى إزالة السجلات فعليًا من قاعدة بياناتك، يمكن لـ Eloquent أيضًا تنفيذ «soft delete» على الـ models. عند عمل soft delete للـ models، لا تُزال فعليًا من قاعدة بياناتك. وبدلًا من ذلك، تُضبط السمة `deleted_at` في الـ model لتدل على تاريخ ووقت «حذف» الـ model. ولتفعيل الـ soft delete لـ model، أضف الـ trait `Illuminate\Database\Eloquent\SoftDeletes` إلى الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Flight extends Model
{
    use SoftDeletes;
}
```

> [!NOTE]
> يحوّل الـ trait `SoftDeletes` نوع السمة `deleted_at` تلقائيًا إلى نسخة `DateTime` / `Carbon`.

وينبغي أيضًا أن تضيف العمود `deleted_at` إلى جدول قاعدة بياناتك. ويحتوي [الـ schema builder](/docs/{{version}}/migrations) في Laravel على دالة مساعدة لإنشاء هذا العمود:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('flights', function (Blueprint $table) {
    $table->softDeletes();
});

Schema::table('flights', function (Blueprint $table) {
    $table->dropSoftDeletes();
});
```

الآن، عندما تستدعي الدالة `delete` على الـ model، سيُضبط العمود `deleted_at` على التاريخ والوقت الحاليين. لكن سجل الـ model في قاعدة البيانات سيبقى في الجدول. وعند تنفيذ query على model يستخدم الـ soft delete، تُستبعد الـ models المحذوفة بأسلوب soft delete تلقائيًا من جميع نتائج الـ query.

ولمعرفة ما إذا كانت نسخة (instance) من model معيّن قد حُذفت بأسلوب soft delete، يمكنك استخدام الدالة `trashed`:

```php
if ($flight->trashed()) {
    // ...
}
```

<a name="restoring-soft-deleted-models"></a>
#### استعادة الـ models المحذوفة بأسلوب soft delete

قد ترغب أحيانًا في «إلغاء حذف» model محذوف بأسلوب soft delete. لاستعادة model محذوف بأسلوب soft delete، يمكنك استدعاء الدالة `restore` على نسخة (instance) الـ model. وستضبط الدالة `restore` العمود `deleted_at` في الـ model على `null`:

```php
$flight->restore();
```

ويمكنك أيضًا استخدام الدالة `restore` في query لاستعادة عدة models. ومرة أخرى، كما في غيرها من العمليات «الجماعية»، لن يعمل هذا dispatch لأي أحداث (event) خاصة بالـ models المستعادة:

```php
Flight::withTrashed()
    ->where('airline_id', 1)
    ->restore();
```

ويمكن أيضًا استخدام الدالة `restore` عند بناء queries [العلاقات (relationship)](/docs/{{version}}/eloquent-relationships):

```php
$flight->history()->restore();
```

<a name="permanently-deleting-models"></a>
#### حذف الـ models نهائيًا

قد تحتاج أحيانًا إلى إزالة model من قاعدة بياناتك إزالة حقيقية. يمكنك استخدام الدالة `forceDelete` لإزالة model محذوف بأسلوب soft delete نهائيًا من جدول قاعدة البيانات:

```php
$flight->forceDelete();
```

ويمكنك أيضًا استخدام الدالة `forceDelete` عند بناء queries علاقات (relationship) Eloquent:

```php
$flight->history()->forceDelete();
```

<a name="querying-soft-deleted-models"></a>
### تنفيذ الـ queries على الـ models المحذوفة بأسلوب soft delete

<a name="including-soft-deleted-models"></a>
#### تضمين الـ models المحذوفة بأسلوب soft delete

كما ذُكر أعلاه، تُستبعد الـ models المحذوفة بأسلوب soft delete تلقائيًا من نتائج الـ query. لكن يمكنك إجبار الـ query على تضمين هذه الـ models في نتائجه باستدعاء الدالة `withTrashed` على الـ query:

```php
use App\Models\Flight;

$flights = Flight::withTrashed()
    ->where('account_id', 1)
    ->get();
```

ويمكن أيضًا استدعاء الدالة `withTrashed` عند بناء query [علاقة (relationship)](/docs/{{version}}/eloquent-relationships):

```php
$flight->history()->withTrashed()->get();
```

<a name="retrieving-only-soft-deleted-models"></a>
#### جلب الـ models المحذوفة بأسلوب soft delete فقط

تجلب الدالة `onlyTrashed` الـ models المحذوفة بأسلوب soft delete **فقط**:

```php
$flights = Flight::onlyTrashed()
    ->where('airline_id', 1)
    ->get();
```

<a name="pruning-models"></a>
## الـ pruning للـ models

قد ترغب أحيانًا في أن تحذف دوريًا الـ models التي لم تعد مطلوبة. ولتحقيق ذلك، يمكنك إضافة الـ trait `Illuminate\Database\Eloquent\Prunable` أو `Illuminate\Database\Eloquent\MassPrunable` إلى الـ models التي تريد عمل pruning لها دوريًا. وبعد إضافة أحد الـ traits إلى الـ model، نفّذ (implement) الدالة `prunable` التي تُرجع Eloquent query builder يحدد الـ models التي لم تعد مطلوبة:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;

class Flight extends Model
{
    use Prunable;

    /**
     * Get the prunable model query.
     */
    public function prunable(): Builder
    {
        return static::where('created_at', '<=', now()->minus(months: 1));
    }
}
```

وعند وسم الـ models بالـ trait `Prunable`، يمكنك أيضًا تعريف الدالة `pruning` في الـ model. تُستدعى هذه الدالة قبل حذف الـ model. وقد تكون هذه الدالة مفيدة لحذف أي موارد إضافية مرتبطة بالـ model، مثل الملفات المخزّنة، قبل إزالة الـ model نهائيًا من قاعدة البيانات:

```php
/**
 * Prepare the model for pruning.
 */
protected function pruning(): void
{
    // ...
}
```

بعد إعداد الـ prunable model، ينبغي أن تجدول أمر Artisan المسمى `model:prune` في ملف `routes/console.php` في تطبيقك. ويمكنك اختيار الفاصل الزمني المناسب لتشغيل هذا الأمر:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('model:prune')->daily();
```

وخلف الكواليس، يكتشف الأمر `model:prune` تلقائيًا الـ models «Prunable» في المجلد `app/Models` في تطبيقك. وإذا كانت الـ models في مكان آخر، فيمكنك استخدام الخيار `--model` لتحديد أسماء أصناف (class) الـ models:

```php
Schedule::command('model:prune', [
    '--model' => [Address::class, Flight::class],
])->daily();
```

وإذا أردت استثناء models معيّنة من الـ pruning مع عمل pruning لجميع الـ models الأخرى المكتشفة، فيمكنك استخدام الخيار `--except`:

```php
Schedule::command('model:prune', [
    '--except' => [Address::class, Flight::class],
])->daily();
```

ويمكنك اختبار الـ query `prunable` بتنفيذ الأمر `model:prune` مع الخيار `--pretend`. وفي هذا الوضع، يكتفي الأمر `model:prune` بالإبلاغ عن عدد السجلات التي كان سيُعمل pruning لها لو نُفّذ الأمر فعليًا:

```shell
php artisan model:prune --pretend
```

> [!WARNING]
> ستُحذف الـ models ذات الـ soft delete حذفًا نهائيًا (`forceDelete`) إذا طابقت query الـ pruning.

<a name="mass-pruning"></a>
#### الـ mass pruning

عندما تُوسم الـ models بالـ trait `Illuminate\Database\Eloquent\MassPrunable`، تُحذف الـ models من قاعدة البيانات باستخدام queries حذف جماعي. ولذلك لن تُستدعى الدالة `pruning`، ولن يُعمل dispatch لأحداث (event) الـ model `deleting` و`deleted`. ويعود ذلك إلى أن الـ models لا تُجلب فعليًا قبل الحذف، مما يجعل عملية الـ pruning أكثر كفاءة بكثير:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\MassPrunable;

class Flight extends Model
{
    use MassPrunable;

    /**
     * Get the prunable model query.
     */
    public function prunable(): Builder
    {
        return static::where('created_at', '<=', now()->minus(months: 1));
    }
}
```

<a name="replicating-models"></a>
## نسخ الـ models

يمكنك إنشاء نسخة مكرّرة غير محفوظة من نسخة (instance) model موجودة باستخدام الدالة `replicate`. وهذه الدالة مفيدة خصوصًا عندما تكون لديك نسخ models تشترك في كثير من السمات (attribute) نفسها:

```php
use App\Models\Address;

$shipping = Address::create([
    'type' => 'shipping',
    'line_1' => '123 Example Street',
    'city' => 'Victorville',
    'state' => 'CA',
    'postcode' => '90001',
]);

$billing = $shipping->replicate()->fill([
    'type' => 'billing'
]);

$billing->save();
```

ولاستبعاد سمة واحدة أو أكثر من النسخ إلى الـ model الجديد، يمكنك تمرير مصفوفة (array) إلى الدالة `replicate`:

```php
$flight = Flight::create([
    'destination' => 'LAX',
    'origin' => 'LHR',
    'last_flown' => '2020-03-04 11:00:00',
    'last_pilot_id' => 747,
]);

$flight = $flight->replicate([
    'last_flown',
    'last_pilot_id'
]);
```

<a name="query-scopes"></a>
## الـ query scopes

<a name="global-scopes"></a>
### الـ global scopes

تتيح لك الـ global scopes إضافة قيود (constraint) إلى جميع الـ queries الخاصة بـ model معيّن. وتستخدم وظيفة [الـ soft delete](#soft-deleting) في Laravel نفسه global scopes لجلب الـ models «غير المحذوفة» فقط من قاعدة البيانات. وقد توفّر لك كتابة global scopes الخاصة بك طريقة مريحة وسهلة لضمان أن كل query عن model معيّن يحصل على قيود محددة.

<a name="generating-scopes"></a>
#### إنشاء الـ scopes

لإنشاء global scope جديد، يمكنك استدعاء أمر Artisan المسمى `make:scope`، الذي سيضع الـ scope المُنشأ في المجلد `app/Models/Scopes` في تطبيقك:

```shell
php artisan make:scope AncientScope
```

<a name="writing-global-scopes"></a>
#### كتابة الـ global scopes

كتابة global scope أمر بسيط. أولًا، استخدم الأمر `make:scope` لإنشاء صنف (class) ينفّذ (implement) الواجهة `Illuminate\Database\Eloquent\Scope`. وتتطلب الواجهة `Scope` أن تنفّذ دالة واحدة هي `apply`. ويمكن للدالة `apply` إضافة قيود `where` أو أنواع أخرى من العبارات إلى الـ query حسب الحاجة:

```php
<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class AncientScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     */
    public function apply(Builder $builder, Model $model): void
    {
        $builder->where('created_at', '<', now()->minus(years: 2000));
    }
}
```

> [!NOTE]
> إذا كان الـ global scope يضيف أعمدة إلى عبارة select في الـ query، فينبغي أن تستخدم الدالة `addSelect` بدلًا من `select`. وهذا يمنع الاستبدال غير المقصود لعبارة select الموجودة في الـ query.

<a name="applying-global-scopes"></a>
#### تطبيق الـ global scopes

لإسناد global scope إلى model، يمكنك ببساطة وضع السمة `ScopedBy` على الـ model:

```php
<?php

namespace App\Models;

use App\Models\Scopes\AncientScope;
use Illuminate\Database\Eloquent\Attributes\ScopedBy;

#[ScopedBy([AncientScope::class])]
class User extends Model
{
    //
}
```

أو يمكنك تسجيل الـ global scope يدويًا بتجاوز (override) الدالة `booted` في الـ model واستدعاء الدالة `addGlobalScope` الخاصة به. وتقبل الدالة `addGlobalScope` نسخة (instance) من الـ scope وسيطًا (argument) وحيدًا:

```php
<?php

namespace App\Models;

use App\Models\Scopes\AncientScope;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::addGlobalScope(new AncientScope);
    }
}
```

بعد إضافة الـ scope في المثال أعلاه إلى الـ model `App\Models\User`، سينفّذ استدعاء الدالة `User::all()` الـ SQL query التالي:

```sql
select * from `users` where `created_at` < 0021-02-18 00:00:00
```

<a name="anonymous-global-scopes"></a>
#### الـ anonymous global scopes

يتيح لك Eloquent أيضًا تعريف الـ global scopes باستخدام الـ closures، وهذا مفيد خصوصًا للـ scopes البسيطة التي لا تستدعي صنفًا (class) مستقلًا خاصًا بها. وعند تعريف global scope باستخدام closure، ينبغي أن تمرّر اسم scope من اختيارك وسيطًا (argument) أول إلى الدالة `addGlobalScope`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::addGlobalScope('ancient', function (Builder $builder) {
            $builder->where('created_at', '<', now()->minus(years: 2000));
        });
    }
}
```

<a name="removing-global-scopes"></a>
#### إزالة الـ global scopes

إذا أردت إزالة global scope من query معيّن، فيمكنك استخدام الدالة `withoutGlobalScope`. وتقبل هذه الدالة اسم صنف (class) الـ global scope وسيطًا (argument) وحيدًا:

```php
User::withoutGlobalScope(AncientScope::class)->get();
```

أو، إذا عرّفت الـ global scope باستخدام closure، فينبغي أن تمرّر الاسم النصي (string) الذي أسندته إلى الـ global scope:

```php
User::withoutGlobalScope('ancient')->get();
```

وإذا أردت إزالة عدة global scopes من الـ query أو حتى جميعها، فيمكنك استخدام الدالتين `withoutGlobalScopes` و`withoutGlobalScopesExcept`:

```php
// Remove all of the global scopes...
User::withoutGlobalScopes()->get();

// Remove some of the global scopes...
User::withoutGlobalScopes([
    FirstScope::class, SecondScope::class
])->get();

// Remove all global scopes except the given ones...
User::withoutGlobalScopesExcept([
    SecondScope::class,
])->get();
```

<a name="local-scopes"></a>
### الـ local scopes

تتيح لك الـ local scopes تعريف مجموعات مشتركة من قيود (constraint) الـ query يمكنك إعادة استخدامها بسهولة في أنحاء تطبيقك. فعلى سبيل المثال، قد تحتاج كثيرًا إلى جلب جميع المستخدمين الذين يُعدّون «مشهورين». ولتعريف scope، أضف السمة `Scope` إلى دالة (method) في Eloquent model.

ينبغي أن تُرجع الـ scopes دائمًا نسخة (instance) الـ query builder نفسها أو `void`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Scope a query to only include popular users.
     */
    #[Scope]
    protected function popular(Builder $query): void
    {
        $query->where('votes', '>', 100);
    }

    /**
     * Scope a query to only include active users.
     */
    #[Scope]
    protected function active(Builder $query): void
    {
        $query->where('active', 1);
    }
}
```

<a name="utilizing-a-local-scope"></a>
#### استخدام local scope

بعد تعريف الـ scope، يمكنك استدعاء دوال (method) الـ scope عند تنفيذ query على الـ model. بل يمكنك أيضًا استدعاء عدة scopes بالتسلسل:

```php
use App\Models\User;

$users = User::popular()->active()->orderBy('created_at')->get();
```

وقد يتطلب الجمع بين عدة scopes لـ Eloquent model عبر معامل العملية `or` (operator) في الـ query استخدام closures للحصول على [التجميع المنطقي](/docs/{{version}}/queries#logical-grouping) الصحيح:

```php
$users = User::popular()->orWhere(function (Builder $query) {
    $query->active();
})->get();
```

لكن بما أن ذلك قد يكون مرهقًا، يوفّر Laravel الدالة `orWhere` «عالية الرتبة» (higher order) التي تتيح لك ربط الـ scopes معًا بتسلسل سلس دون استخدام closures:

```php
$users = User::popular()->orWhere->active()->get();
```

<a name="dynamic-scopes"></a>
#### الـ dynamic scopes

قد ترغب أحيانًا في تعريف scope يقبل معاملات (parameter). للبدء، أضف معاملاتك الإضافية إلى توقيع دالة (method) الـ scope. وينبغي تعريف معاملات الـ scope بعد المعامل `$query`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Scope a query to only include users of a given type.
     */
    #[Scope]
    protected function ofType(Builder $query, string $type): void
    {
        $query->where('type', $type);
    }
}
```

وبعد إضافة الوسائط (argument) المتوقعة إلى توقيع دالة الـ scope، يمكنك تمرير الوسائط عند استدعاء الـ scope:

```php
$users = User::ofType('admin')->get();
```

ينبغي أن تكون دوال الـ scope المعرَّفة بالسمة (attribute) محمية (`protected`). وعند استدعاء scope معرَّف بالسمة من داخل صنف (class) الـ model، استدعِ الـ scope عبر نسخة (instance) من الـ query builder، مثل `static::query()->ofType('admin')`، لضمان مرور الاستدعاء عبر معالجة الـ scopes في Eloquent.

<a name="pending-attributes"></a>
### السمات المعلّقة

إذا أردت استخدام الـ scopes لإنشاء models لها السمات (attribute) نفسها المستخدمة لتقييد الـ scope، فيمكنك استخدام الدالة `withAttributes` عند بناء query الـ scope:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    /**
     * Scope the query to only include drafts.
     */
    #[Scope]
    protected function draft(Builder $query): void
    {
        $query->withAttributes([
            'hidden' => true,
        ]);
    }
}
```

تضيف الدالة `withAttributes` شروط `where` إلى الـ query باستخدام السمات المعطاة، كما تضيف السمات المعطاة إلى أي models تُنشأ عبر الـ scope:

```php
$draft = Post::draft()->create(['title' => 'In Progress']);

$draft->hidden; // true
```

ولتوجيه الدالة `withAttributes` إلى عدم إضافة شروط `where` إلى الـ query، يمكنك ضبط الوسيط `asConditions` على `false`:

```php
$query->withAttributes([
    'hidden' => true,
], asConditions: false);
```

<a name="after-query-callbacks"></a>
### الـ callbacks بعد الـ query

تتيح لك الدالة `afterQuery` تسجيل closure يُستدعى بعد تنفيذ الـ query وتُمرَّر إليه نتائجه. وهذا مفيد خصوصًا داخل [الـ local scopes](#local-scopes)، إذ يتيح للـ scope تعديل الـ models التي يجلبها:

```php
#[Scope]
protected function matching(Builder $query, string $term): void
{
    // Add a blog post excerpt property on each Post in the resulting collection...
    $query->whereFullText('body', $term)->afterQuery(function (Collection $posts) use ($term) {
        $posts->each(fn (Post $post) => $post->excerpt = Str::excerpt($post->body, $term));
    });
}
```

<a name="comparing-models"></a>
## مقارنة الـ models

قد تحتاج أحيانًا إلى تحديد ما إذا كان اثنان من الـ models «متطابقين» أم لا. يمكن استخدام الدالتين `is` و`isNot` للتحقق سريعًا مما إذا كان لكلا الـ models المفتاح الأساسي (primary key) نفسه والجدول نفسه واتصال قاعدة البيانات نفسه:

```php
if ($post->is($anotherPost)) {
    // ...
}

if ($post->isNot($anotherPost)) {
    // ...
}
```

والدالتان `is` و`isNot` متاحتان أيضًا عند استخدام [العلاقات (relationship)](/docs/{{version}}/eloquent-relationships) `belongsTo` و`hasOne` و`morphTo` و`morphOne`. وهذه الدالة مفيدة خصوصًا عندما تريد مقارنة model مرتبط دون إصدار query لجلب ذلك الـ model:

```php
if ($post->author()->is($user)) {
    // ...
}
```

<a name="events"></a>
## الأحداث

> [!NOTE]
> هل تريد عمل broadcast لأحداث (event) Eloquent مباشرةً إلى تطبيق جهة العميل (client)؟ اطّلع على [الـ model event broadcasting](/docs/{{version}}/broadcasting#model-broadcasting) في Laravel.

تعمل الـ Eloquent models dispatch لعدة أحداث، مما يتيح لك التدخّل في اللحظات التالية من دورة حياة (lifecycle) الـ model: `retrieved` و`creating` و`created` و`updating` و`updated` و`saving` و`saved` و`deleting` و`deleted` و`trashed` و`forceDeleting` و`forceDeleted` و`restoring` و`restored` و`replicating`.

يُعمل dispatch للحدث `retrieved` عند جلب model موجود من قاعدة البيانات. وعند حفظ model جديد لأول مرة، يُعمل dispatch للحدثين `creating` و`created`. ويُعمل dispatch للحدثين `updating` / `updated` عند تعديل model موجود واستدعاء الدالة `save`. ويُعمل dispatch للحدثين `saving` / `saved` عند إنشاء model أو تحديثه، حتى لو لم تتغير سمات (attribute) الـ model. ويُعمل dispatch للأحداث التي تنتهي أسماؤها بـ`-ing` قبل حفظ أي تغييرات على الـ model، بينما يُعمل dispatch للأحداث التي تنتهي بـ`-ed` بعد حفظ التغييرات على الـ model.

لبدء الاستماع إلى أحداث الـ model، عرّف الخاصية `$dispatchesEvents` في Eloquent model الخاص بك. تربط هذه الخاصية (property) نقاطًا مختلفة من دورة حياة Eloquent model بـ[أصناف (class) الأحداث](/docs/{{version}}/events) الخاصة بك. وينبغي أن يكون كل صنف من أصناف أحداث الـ model مهيّأً لاستقبال نسخة (instance) من الـ model المتأثر عبر الـ constructor:

```php
<?php

namespace App\Models;

use App\Events\UserDeleted;
use App\Events\UserSaved;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;

    /**
     * The event map for the model.
     *
     * @var array<string, string>
     */
    protected $dispatchesEvents = [
        'saved' => UserSaved::class,
        'deleted' => UserDeleted::class,
    ];
}
```

بعد تعريف أحداث Eloquent وربطها، يمكنك استخدام [الـ event listeners](/docs/{{version}}/events#defining-listeners) لمعالجتها.

> [!WARNING]
> عند إصدار query تحديث جماعي أو حذف جماعي عبر Eloquent، لا يُعمل dispatch لأحداث الـ model `saved` و`updated` و`deleting` و`deleted` للـ models المتأثرة. ويعود ذلك إلى أن الـ models لا تُجلب فعليًا عند تنفيذ عمليات التحديث أو الحذف الجماعي.

<a name="events-using-closures"></a>
### استخدام الـ closures

بدلًا من استخدام أصناف (class) أحداث (event) مخصصة، يمكنك تسجيل closures تُنفَّذ عند عمل dispatch لأحداث الـ model المختلفة. وعادةً ينبغي تسجيل هذه الـ closures في الدالة `booted` في الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::created(function (User $user) {
            // ...
        });
    }
}
```

وعند الحاجة، يمكنك استخدام [الـ queueable anonymous event listeners](/docs/{{version}}/events#queueable-anonymous-event-listeners) عند تسجيل أحداث الـ model. وهذا يوجّه Laravel إلى تنفيذ الـ listener الخاص بحدث الـ model في الخلفية باستخدام [الـ queue](/docs/{{version}}/queues) في تطبيقك:

```php
use function Illuminate\Events\queueable;

static::created(queueable(function (User $user) {
    // ...
}));
```

<a name="observers"></a>
### الـ observers

<a name="defining-observers"></a>
#### تعريف الـ observers

إذا كنت تستمع إلى أحداث (event) كثيرة في model معيّن، فيمكنك استخدام الـ observers لتجميع جميع الـ listeners في صنف (class) واحد. وتحمل دوال (method) أصناف الـ observers أسماء تطابق أحداث Eloquent التي تريد الاستماع إليها. وتستقبل كل دالة من هذه الدوال الـ model المتأثر وسيطًا (argument) وحيدًا. وأسهل طريقة لإنشاء صنف observer جديد هي أمر Artisan المسمى `make:observer`:

```shell
php artisan make:observer UserObserver --model=User
```

سيضع هذا الأمر الـ observer الجديد في المجلد `app/Observers`. وإذا لم يكن هذا المجلد موجودًا، فسينشئه Artisan لك. وسيبدو الـ observer الجديد كما يلي:

```php
<?php

namespace App\Observers;

use App\Models\User;

class UserObserver
{
    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        // ...
    }

    /**
     * Handle the User "updated" event.
     */
    public function updated(User $user): void
    {
        // ...
    }

    /**
     * Handle the User "deleted" event.
     */
    public function deleted(User $user): void
    {
        // ...
    }

    /**
     * Handle the User "restored" event.
     */
    public function restored(User $user): void
    {
        // ...
    }

    /**
     * Handle the User "forceDeleted" event.
     */
    public function forceDeleted(User $user): void
    {
        // ...
    }
}
```

لتسجيل observer، يمكنك وضع السمة `ObservedBy` على الـ model المقابل:

```php
use App\Observers\UserObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;

#[ObservedBy([UserObserver::class])]
class User extends Authenticatable
{
    //
}
```

أو يمكنك تسجيل observer يدويًا باستدعاء الدالة `observe` على الـ model الذي تريد مراقبته. ويمكنك تسجيل الـ observers في الدالة `boot` في الصنف `AppServiceProvider` في تطبيقك:

```php
use App\Models\User;
use App\Observers\UserObserver;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    User::observe(UserObserver::class);
}
```

> [!NOTE]
> هناك أحداث إضافية يمكن للـ observer الاستماع إليها، مثل `saving` و`retrieved`. وتُشرح هذه الأحداث في توثيق [الأحداث](#events).

<a name="observers-and-database-transactions"></a>
#### الـ observers والـ transactions في قاعدة البيانات

عندما تُنشأ الـ models داخل transaction في قاعدة البيانات، قد ترغب في توجيه observer إلى ألا ينفّذ معالجات الحدث (event handler) إلا بعد اعتماد (commit) الـ transaction. ويمكنك تحقيق ذلك بتنفيذ (implement) الواجهة `ShouldHandleEventsAfterCommit` في الـ observer. وإذا لم يكن هناك transaction جارٍ في قاعدة البيانات، فستُنفَّذ معالجات الحدث فورًا:

```php
<?php

namespace App\Observers;

use App\Models\User;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;

class UserObserver implements ShouldHandleEventsAfterCommit
{
    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        // ...
    }
}
```

<a name="muting-events"></a>
### كتم الأحداث

قد تحتاج أحيانًا إلى أن «تكتم» مؤقتًا جميع الأحداث (event) التي يُطلقها model. ويمكنك فعل ذلك باستخدام الدالة `withoutEvents`. تقبل الدالة `withoutEvents` closure وسيطًا (argument) وحيدًا. وأي شيفرة تُنفَّذ داخل هذا الـ closure لن تعمل dispatch لأحداث الـ model، وأي قيمة يُرجعها الـ closure ستُرجعها الدالة `withoutEvents`:

```php
use App\Models\User;

$user = User::withoutEvents(function () {
    User::findOrFail(1)->delete();

    return User::find(2);
});
```

<a name="saving-a-single-model-without-events"></a>
#### حفظ model واحد دون أحداث

قد ترغب أحيانًا في «حفظ» model معيّن دون عمل dispatch لأي أحداث (event). ويمكنك فعل ذلك باستخدام الدالة `saveQuietly`:

```php
$user = User::findOrFail(1);

$user->name = 'Victoria Faith';

$user->saveQuietly();
```

ويمكنك أيضًا «تحديث» model معيّن و«حذفه» و«عمل soft delete له» و«استعادته» و«نسخه» دون عمل dispatch لأي أحداث:

```php
$user->deleteQuietly();
$user->forceDeleteQuietly();
$user->restoreQuietly();
```
