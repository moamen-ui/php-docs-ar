# Eloquent: البداية

- [مقدمة](#introduction)
- [إنشاء أصناف النماذج](#generating-model-classes)
- [اصطلاحات نماذج Eloquent](#eloquent-model-conventions)
    - [أسماء الجداول](#table-names)
    - [المفاتيح الأساسية](#primary-keys)
    - [مفاتيح UUID وULID](#uuid-and-ulid-keys)
    - [الطوابع الزمنية](#timestamps)
    - [اتصالات قاعدة البيانات](#database-connections)
    - [القيم الافتراضية للسمات](#default-attribute-values)
    - [تحديث السمات بعد الكتابة](#refreshing-attributes-after-writes)
    - [إعداد صرامة Eloquent](#configuring-eloquent-strictness)
- [جلب النماذج](#retrieving-models)
    - [المجموعات](#collections)
    - [تقسيم النتائج إلى دفعات](#chunking-results)
    - [المعالجة على دفعات باستخدام المجموعات الكسولة](#chunking-using-lazy-collections)
    - [المؤشرات](#cursors)
    - [الاستعلامات الفرعية المتقدمة](#advanced-subqueries)
- [جلب نموذج واحد / القيم التجميعية](#retrieving-single-models)
    - [جلب النماذج أو إنشاؤها](#retrieving-or-creating-models)
    - [جلب القيم التجميعية](#retrieving-aggregates)
- [إدراج النماذج وتحديثها](#inserting-and-updating-models)
    - [الإدراج](#inserts)
    - [التحديث](#updates)
    - [الإسناد الجماعي](#mass-assignment)
    - [الإدراج أو التحديث (Upserts)](#upserts)
- [حذف النماذج](#deleting-models)
    - [الحذف الناعم](#soft-deleting)
    - [الاستعلام عن النماذج المحذوفة حذفًا ناعمًا](#querying-soft-deleted-models)
- [تقليم النماذج](#pruning-models)
- [نسخ النماذج](#replicating-models)
- [نطاقات الاستعلام](#query-scopes)
    - [النطاقات العامة](#global-scopes)
    - [النطاقات المحلية](#local-scopes)
    - [السمات المعلّقة](#pending-attributes)
    - [دوال رد النداء بعد الاستعلام](#after-query-callbacks)
- [مقارنة النماذج](#comparing-models)
- [الأحداث](#events)
    - [استخدام الدوال المغلقة](#events-using-closures)
    - [المراقبون](#observers)
    - [كتم الأحداث](#muting-events)

<a name="introduction"></a>
## مقدمة

يتضمن Laravel أداة Eloquent، وهي مُعيِّن كائني علائقي (object-relational mapper أو ORM) يجعل التعامل مع قاعدة بياناتك أمرًا ممتعًا. عند استخدام Eloquent، يكون لكل جدول في قاعدة البيانات «نموذج» (Model) مقابل يُستخدم للتعامل مع ذلك الجدول. وبالإضافة إلى جلب السجلات من جدول قاعدة البيانات، تتيح لك نماذج Eloquent إدراج السجلات في الجدول وتحديثها وحذفها.

> [!NOTE]
> قبل البدء، تأكد من إعداد اتصال بقاعدة البيانات في ملف الإعدادات `config/database.php` في تطبيقك. لمزيد من المعلومات عن إعداد قاعدة بياناتك، راجع [توثيق إعدادات قاعدة البيانات](/docs/{{version}}/database#configuration).

<a name="generating-model-classes"></a>
## إنشاء أصناف النماذج

للبدء، لننشئ نموذج Eloquent. تُوضع النماذج عادةً في المجلد `app\Models` وتوسّع الصنف `Illuminate\Database\Eloquent\Model`. يمكنك استخدام [أمر Artisan](/docs/{{version}}/artisan) المسمى `make:model` لإنشاء نموذج جديد:

```shell
php artisan make:model Flight
```

وإذا أردت إنشاء [تهجير لقاعدة البيانات](/docs/{{version}}/migrations) (migration) عند إنشاء النموذج، فيمكنك استخدام الخيار `--migration` أو `-m`:

```shell
php artisan make:model Flight --migration
```

يمكنك إنشاء أنواع أخرى متعددة من الأصناف عند إنشاء النموذج، مثل المصانع (factories) والباذرات (seeders) والسياسات (policies) والمتحكّمات (controllers) وطلبات النماذج (form requests). كما يمكن الجمع بين هذه الخيارات لإنشاء عدة أصناف دفعة واحدة:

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
#### فحص النماذج

قد يصعب أحيانًا تحديد جميع سمات النموذج وعلاقاته المتاحة بمجرد تصفّح شيفرته. وبدلًا من ذلك، جرّب أمر Artisan المسمى `model:show`، الذي يقدّم نظرة عامة مريحة على جميع سمات النموذج وعلاقاته:

```shell
php artisan model:show Flight
```

<a name="eloquent-model-conventions"></a>
## اصطلاحات نماذج Eloquent

تُوضع النماذج التي ينشئها الأمر `make:model` في المجلد `app/Models`. لنتفحّص صنف نموذج أساسيًا ونناقش بعض اصطلاحات Eloquent الأساسية:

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

بعد إلقاء نظرة على المثال أعلاه، ربما لاحظت أننا لم نخبر Eloquent بأي جدول في قاعدة البيانات يقابل النموذج `Flight`. بحسب الاصطلاح، يُستخدم اسم الصنف بصيغة «snake case» وبصيغة الجمع اسمًا للجدول ما لم يُحدَّد اسم آخر صراحةً. وهكذا، في هذه الحالة، سيفترض Eloquent أن النموذج `Flight` يخزّن سجلاته في الجدول `flights`، بينما يخزّن النموذج `AirTrafficController` سجلاته في الجدول `air_traffic_controllers`.

وإذا كان جدول قاعدة البيانات المقابل لنموذجك لا يتبع هذا الاصطلاح، فيمكنك تحديد اسم جدول النموذج يدويًا باستخدام سمة PHP (attribute) `Table`:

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

سيفترض Eloquent أيضًا أن الجدول المقابل لكل نموذج يحتوي على عمود مفتاح أساسي اسمه `id`. وعند الحاجة، يمكنك تحديد عمود مختلف ليكون المفتاح الأساسي للنموذج باستخدام الوسيط `key` في السمة `Table`:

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

بالإضافة إلى ذلك، يفترض Eloquent أن المفتاح الأساسي قيمة عددية صحيحة متزايدة، مما يعني أن Eloquent سيحوّل المفتاح الأساسي تلقائيًا إلى عدد صحيح. وإذا أردت استخدام مفتاح أساسي غير متزايد أو غير رقمي، فعليك تحديد الوسيطين `keyType` و`incrementing` في السمة `Table`:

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

يتطلب Eloquent أن يكون لكل نموذج «معرّف» (ID) واحد على الأقل يحدّده بصورة فريدة ويمكن أن يكون مفتاحه الأساسي. ولا تدعم نماذج Eloquent المفاتيح الأساسية «المركّبة». ومع ذلك، يمكنك إضافة فهارس فريدة متعددة الأعمدة إلى جداول قاعدة بياناتك، إضافةً إلى المفتاح الأساسي الذي يحدّد كل سجل بصورة فريدة.

<a name="uuid-and-ulid-keys"></a>
### مفاتيح UUID وULID

بدلًا من استخدام أعداد صحيحة متزايدة تلقائيًا مفاتيحَ أساسية لنماذج Eloquent، يمكنك اختيار استخدام UUID. معرّفات UUID هي معرّفات أبجدية رقمية فريدة عالميًا، طول كل منها 36 محرفًا.

إذا أردت أن يستخدم النموذج مفتاح UUID بدلًا من مفتاح عددي صحيح متزايد تلقائيًا، فيمكنك استخدام السمة (trait) `Illuminate\Database\Eloquent\Concerns\HasUuids` في النموذج. وبالطبع، يجب أن تتأكد من أن للنموذج [عمود مفتاح أساسي مكافئًا لـUUID](/docs/{{version}}/migrations#column-method-uuid):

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

افتراضيًا، تنشئ السمة (trait) `HasUuids` معرّفات [UUIDv7](/docs/{{version}}/strings#method-str-uuid7) لنماذجك. وهذه المعرّفات أكثر كفاءة في التخزين المفهرس في قاعدة البيانات لأنه يمكن ترتيبها معجميًا.

يمكنك تجاوز (override) عملية إنشاء UUID لنموذج معيّن بتعريف التابع `newUniqueId` في النموذج. وبالإضافة إلى ذلك، يمكنك تحديد الأعمدة التي ينبغي أن تحصل على UUID بتعريف التابع `uniqueIds` في النموذج:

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

وإن شئت، يمكنك اختيار استخدام معرّفات «ULID» بدلًا من UUID. تشبه معرّفات ULID معرّفات UUID، لكن طول كل منها 26 محرفًا فقط. وكما في معرّفات UUID المرتّبة، يمكن ترتيب معرّفات ULID معجميًا لفهرسة فعّالة في قاعدة البيانات. ولاستخدام ULID، ينبغي أن تستخدم السمة (trait) `Illuminate\Database\Eloquent\Concerns\HasUlids` في نموذجك. كما ينبغي أن تتأكد من أن للنموذج [عمود مفتاح أساسي مكافئًا لـULID](/docs/{{version}}/migrations#column-method-ulid):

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

افتراضيًا، يتوقع Eloquent وجود العمودين `created_at` و`updated_at` في جدول قاعدة البيانات المقابل لنموذجك. وسيضبط Eloquent قيمتي هذين العمودين تلقائيًا عند إنشاء النماذج أو تحديثها. وإذا كنت لا تريد أن يديرهما Eloquent تلقائيًا، فيمكنك ضبط `timestamps` على `false` في السمة `Table` الخاصة بنموذجك:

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

وإذا أردت تخصيص صيغة الطوابع الزمنية في نموذجك، فيمكنك استخدام الوسيط `dateFormat` في السمة `Table`. ويحدد هذا كيفية تخزين سمات التاريخ في قاعدة البيانات:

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

وإذا أردت تخصيص أسماء الأعمدة المستخدمة لتخزين الطوابع الزمنية، فيمكنك تعريف الثابتين `CREATED_AT` و`UPDATED_AT` في نموذجك:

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

وإذا أردت تنفيذ عمليات على النموذج دون تعديل طابعه الزمني `updated_at`، فيمكنك العمل على النموذج داخل دالة مغلقة (closure) تُمرَّر إلى التابع `withoutTimestamps`:

```php
Model::withoutTimestamps(fn () => $post->increment('reads'));
```

<a name="database-connections"></a>
### اتصالات قاعدة البيانات

افتراضيًا، تستخدم جميع نماذج Eloquent اتصال قاعدة البيانات الافتراضي المُعدّ لتطبيقك. وإذا أردت تحديد اتصال مختلف يُستخدم عند التعامل مع نموذج معيّن، فيمكنك استخدام السمة `Connection`:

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

افتراضيًا، لا تحتوي نسخة النموذج المُنشأة حديثًا على أي قيم للسمات. وإذا أردت تعريف قيم افتراضية لبعض سمات نموذجك، فيمكنك تعريف الخاصية `$attributes` في نموذجك. ويجب أن تكون قيم السمات الموضوعة في المصفوفة `$attributes` بصيغتها الخام «القابلة للتخزين»، كما لو أنها قُرئت للتو من قاعدة البيانات:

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

إذا كانت قاعدة بياناتك تحتوي على أعمدة مولَّدة (generated columns)، فيمكنك إعداد Eloquent لتحديث سمات معيّنة بعد إدراج النموذج أو تحديثه. ولفعل ذلك، عرّف السمة `Refreshes` في نموذجك:

```php
use Illuminate\Database\Eloquent\Attributes\Refreshes;

#[Refreshes('name')]
class User extends Model
{
    // ...
}
```

ويمكنك تحديد عدة سمات في مصفوفة:

```php
#[Refreshes(['name', 'slug'])]
```

وبعد كتابة النموذج، ستُحدَّث السمات المحددة في هذا الإعداد بقيمها من قاعدة البيانات.

<a name="configuring-eloquent-strictness"></a>
### إعداد صرامة Eloquent

يوفّر Laravel عدة توابع تتيح لك ضبط سلوك Eloquent و«صرامته» في مواقف متنوعة.

أولًا، يقبل التابع `preventLazyLoading` وسيطًا منطقيًا (boolean) اختياريًا يحدد ما إذا كان ينبغي منع التحميل الكسول (lazy loading). فعلى سبيل المثال، قد ترغب في تعطيل التحميل الكسول في البيئات غير الإنتاجية فقط، ليستمر عمل بيئة الإنتاج لديك بصورة طبيعية حتى لو وُجدت علاقة محمّلة تحميلًا كسولًا عن طريق الخطأ في شيفرة الإنتاج. وعادةً ينبغي استدعاء هذا التابع في التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

كما يمكنك توجيه Laravel إلى رمي استثناء عند محاولة تعبئة سمة غير قابلة للتعبئة، وذلك باستدعاء التابع `preventSilentlyDiscardingAttributes`. وقد يساعد هذا في تجنّب الأخطاء غير المتوقعة أثناء التطوير المحلي عند محاولة ضبط سمة لم تُضف إلى مصفوفة `fillable` الخاصة بالنموذج:

```php
Model::preventSilentlyDiscardingAttributes(! $this->app->isProduction());
```

<a name="retrieving-models"></a>
## جلب النماذج

بعد أن تنشئ نموذجًا و[جدول قاعدة البيانات المرتبط به](/docs/{{version}}/migrations#generating-migrations)، تصبح جاهزًا لبدء جلب البيانات من قاعدة بياناتك. يمكنك اعتبار كل نموذج Eloquent [منشئ استعلامات (query builder)](/docs/{{version}}/queries) قويًا يتيح لك الاستعلام بأسلوب سلس (fluent) عن جدول قاعدة البيانات المرتبط بالنموذج. وسيجلب التابع `all` في النموذج جميع السجلات من الجدول المرتبط به:

```php
use App\Models\Flight;

foreach (Flight::all() as $flight) {
    echo $flight->name;
}
```

<a name="building-queries"></a>
#### بناء الاستعلامات

يُرجع التابع `all` في Eloquent جميع النتائج الموجودة في جدول النموذج. ومع ذلك، بما أن كل نموذج Eloquent يعمل بوصفه [منشئ استعلامات](/docs/{{version}}/queries)، فيمكنك إضافة قيود إضافية إلى الاستعلامات ثم استدعاء التابع `get` لجلب النتائج:

```php
$flights = Flight::where('active', 1)
    ->orderBy('name')
    ->limit(10)
    ->get();
```

> [!NOTE]
> بما أن نماذج Eloquent هي منشئات استعلامات، فعليك مراجعة جميع التوابع التي يوفّرها [منشئ الاستعلامات](/docs/{{version}}/queries) في Laravel. ويمكنك استخدام أي منها عند كتابة استعلامات Eloquent.

<a name="refreshing-models"></a>
#### تحديث النماذج

إذا كانت لديك نسخة من نموذج Eloquent جُلبت من قاعدة البيانات، فيمكنك «تحديث» النموذج باستخدام التابعين `fresh` و`refresh`. يعيد التابع `fresh` جلب النموذج من قاعدة البيانات، ولا تتأثر نسخة النموذج الموجودة:

```php
$flight = Flight::where('number', 'FR 900')->first();

$freshFlight = $flight->fresh();
```

أما التابع `refresh` فيعيد تعبئة (re-hydrate) النموذج الموجود بالبيانات الحديثة من قاعدة البيانات. وبالإضافة إلى ذلك، تُحدَّث أيضًا جميع علاقاته المحمّلة:

```php
$flight = Flight::where('number', 'FR 900')->first();

$flight->number = 'FR 456';

$flight->refresh();

$flight->number; // "FR 900"
```

وإذا احتجت إلى تحديث نموذج والحصول على قفل تشاؤمي (pessimistic lock) داخل معاملة (transaction)، فيمكنك استخدام التابع `refreshForUpdate`. يعيد هذا التابع تحميل النموذج باستخدام القفل `FOR UPDATE`:

```php
DB::transaction(function () use ($flight) {
    $flight->refreshForUpdate();

    // Update the locked model...
});
```

<a name="collections"></a>
### المجموعات

كما رأينا، تجلب توابع Eloquent مثل `all` و`get` عدة سجلات من قاعدة البيانات. ومع ذلك، لا تُرجع هذه التوابع مصفوفة PHP عادية، بل تُرجع نسخة من `Illuminate\Database\Eloquent\Collection`.

يوسّع الصنف `Collection` في Eloquent الصنف الأساسي `Illuminate\Support\Collection` في Laravel، الذي يوفّر [مجموعة متنوعة من التوابع المفيدة](/docs/{{version}}/collections#available-methods) للتعامل مع مجموعات البيانات (collections). فعلى سبيل المثال، يمكن استخدام التابع `reject` لإزالة نماذج من المجموعة بناءً على نتائج دالة مغلقة تُستدعى:

```php
$flights = Flight::where('destination', 'Paris')->get();

$flights = $flights->reject(function (Flight $flight) {
    return $flight->cancelled;
});
```

وبالإضافة إلى التوابع التي يوفّرها صنف المجموعة الأساسي في Laravel، يوفّر صنف مجموعة Eloquent [بضعة توابع إضافية](/docs/{{version}}/eloquent-collections#available-methods) مخصصة للتعامل مع مجموعات نماذج Eloquent.

بما أن جميع مجموعات Laravel تنفّذ واجهات التكرار (iterable) في PHP، فيمكنك المرور على المجموعات بحلقة كما لو كانت مصفوفة:

```php
foreach ($flights as $flight) {
    echo $flight->name;
}
```

<a name="chunking-results"></a>
### تقسيم النتائج إلى دفعات

قد تنفد ذاكرة تطبيقك إذا حاولت تحميل عشرات الآلاف من سجلات Eloquent عبر التابع `all` أو `get`. وبدلًا من استخدام هذين التابعين، يمكن استخدام التابع `chunk` لمعالجة أعداد كبيرة من النماذج بكفاءة أكبر.

يجلب التابع `chunk` مجموعة فرعية من نماذج Eloquent ويمرّرها إلى دالة مغلقة لمعالجتها. وبما أن دفعة (chunk) النماذج الحالية فقط هي التي تُجلب في كل مرة، فإن التابع `chunk` يقلّل استهلاك الذاكرة كثيرًا عند العمل مع عدد كبير من النماذج:

```php
use App\Models\Flight;
use Illuminate\Database\Eloquent\Collection;

Flight::chunk(200, function (Collection $flights) {
    foreach ($flights as $flight) {
        // ...
    }
});
```

الوسيط الأول الممرَّر إلى التابع `chunk` هو عدد السجلات التي تريد استلامها في كل «دفعة». وتُستدعى الدالة المغلقة الممرَّرة وسيطًا ثانيًا لكل دفعة تُجلب من قاعدة البيانات. وسيُنفَّذ استعلام على قاعدة البيانات لجلب كل دفعة من السجلات تُمرَّر إلى الدالة المغلقة.

وإذا كنت تصفّي نتائج التابع `chunk` بناءً على عمود ستحدّثه أيضًا أثناء المرور على النتائج، فعليك استخدام التابع `chunkById`. فاستخدام التابع `chunk` في هذه الحالات قد يؤدي إلى نتائج غير متوقعة وغير متسقة. وخلف الكواليس، يجلب التابع `chunkById` دائمًا النماذج التي يكون عمود `id` فيها أكبر من قيمته في آخر نموذج من الدفعة السابقة:

```php
Flight::where('departed', true)
    ->chunkById(200, function (Collection $flights) {
        $flights->each->update(['departed' => false]);
    }, column: 'id');
```

وبما أن التابعين `chunkById` و`lazyById` يضيفان شروط «where» الخاصة بهما إلى الاستعلام المنفَّذ، فعليك عادةً [تجميع شروطك منطقيًا](/docs/{{version}}/queries#logical-grouping) داخل دالة مغلقة:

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
### المعالجة على دفعات باستخدام المجموعات الكسولة

يعمل التابع `lazy` بصورة مشابهة [للتابع `chunk`](#chunking-results) من حيث إنه ينفّذ الاستعلام على دفعات خلف الكواليس. لكن بدلًا من تمرير كل دفعة كما هي إلى دالة رد نداء، يُرجع التابع `lazy` [مجموعة كسولة (LazyCollection)](/docs/{{version}}/collections#lazy-collections) مسطّحة من نماذج Eloquent، مما يتيح لك التعامل مع النتائج كدفق (stream) واحد:

```php
use App\Models\Flight;

foreach (Flight::lazy() as $flight) {
    // ...
}
```

وإذا كنت تصفّي نتائج التابع `lazy` بناءً على عمود ستحدّثه أيضًا أثناء المرور على النتائج، فعليك استخدام التابع `lazyById`. وخلف الكواليس، يجلب التابع `lazyById` دائمًا النماذج التي يكون عمود `id` فيها أكبر من قيمته في آخر نموذج من الدفعة السابقة:

```php
Flight::where('departed', true)
    ->lazyById(200, column: 'id')
    ->each->update(['departed' => false]);
```

ويمكنك تصفية النتائج بحسب الترتيب التنازلي للعمود `id` باستخدام التابع `lazyByIdDesc`.

<a name="cursors"></a>
### المؤشرات

على غرار التابع `lazy`، يمكن استخدام التابع `cursor` لتقليل استهلاك تطبيقك للذاكرة كثيرًا عند المرور على عشرات الآلاف من سجلات نماذج Eloquent.

ينفّذ التابع `cursor` استعلامًا واحدًا فقط على قاعدة البيانات؛ لكن نماذج Eloquent المفردة لا تُعبَّأ (hydrate) إلا عند المرور عليها فعليًا. ولذلك لا يُحتفظ في الذاكرة إلا بنموذج Eloquent واحد في أي لحظة أثناء المرور على المؤشر (cursor).

> [!WARNING]
> بما أن التابع `cursor` لا يحتفظ في الذاكرة إلا بنموذج Eloquent واحد في كل مرة، فلا يمكنه تحميل العلاقات تحميلًا مبكرًا (eager loading). وإذا كنت بحاجة إلى ذلك، ففكّر في استخدام [التابع `lazy`](#chunking-using-lazy-collections) بدلًا منه.

وخلف الكواليس، يستخدم التابع `cursor` [المولِّدات (generators)](https://www.php.net/manual/en/language.generators.overview.php) في PHP لتنفيذ هذه الوظيفة:

```php
use App\Models\Flight;

foreach (Flight::where('destination', 'Zurich')->cursor() as $flight) {
    // ...
}
```

يُرجع `cursor` نسخة من `Illuminate\Support\LazyCollection`. وتتيح لك [المجموعات الكسولة](/docs/{{version}}/collections#lazy-collections) استخدام كثير من توابع المجموعات المتاحة في مجموعات Laravel العادية، مع تحميل نموذج واحد فقط في الذاكرة في كل مرة:

```php
use App\Models\User;

$users = User::cursor()->filter(function (User $user) {
    return $user->id > 500;
});

foreach ($users as $user) {
    echo $user->id;
}
```

ورغم أن التابع `cursor` يستهلك ذاكرة أقل بكثير من الاستعلام العادي (إذ لا يحتفظ إلا بنموذج Eloquent واحد في الذاكرة في كل مرة)، فإن الذاكرة قد تنفد في النهاية. ويعود ذلك إلى [أن مشغّل PDO في PHP يخزّن داخليًا جميع نتائج الاستعلام الخام في مخزنه المؤقت](https://www.php.net/manual/en/mysqlinfo.concepts.buffering.php). وإذا كنت تتعامل مع عدد كبير جدًا من سجلات Eloquent، ففكّر في استخدام [التابع `lazy`](#chunking-using-lazy-collections) بدلًا منه.

<a name="advanced-subqueries"></a>
### الاستعلامات الفرعية المتقدمة

<a name="subquery-selects"></a>
#### الاختيار بالاستعلامات الفرعية

يوفّر Eloquent أيضًا دعمًا متقدمًا للاستعلامات الفرعية (subqueries)، مما يتيح لك جلب معلومات من جداول مرتبطة في استعلام واحد. فعلى سبيل المثال، لنفترض أن لدينا جدولًا للوجهات `destinations` وجدولًا للرحلات `flights` إلى هذه الوجهات. يحتوي جدول `flights` على العمود `arrived_at` الذي يحدد وقت وصول الرحلة إلى الوجهة.

وباستخدام إمكانات الاستعلامات الفرعية المتاحة في التابعين `select` و`addSelect` في منشئ الاستعلامات، يمكننا اختيار جميع الوجهات `destinations` مع اسم آخر رحلة وصلت إلى كل وجهة، وذلك في استعلام واحد:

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
#### الترتيب بالاستعلامات الفرعية

وبالإضافة إلى ذلك، تدعم الدالة `orderBy` الخاصة بمنشئ الاستعلامات استخدام الاستعلامات الفرعية. وبمواصلة استخدام مثال الرحلات، يمكننا استخدام هذه الإمكانية لترتيب جميع الوجهات بحسب وقت وصول آخر رحلة إلى كل وجهة. ومرة أخرى، يمكن فعل ذلك بتنفيذ استعلام واحد على قاعدة البيانات:

```php
return Destination::orderByDesc(
    Flight::select('arrived_at')
        ->whereColumn('destination_id', 'destinations.id')
        ->orderByDesc('arrived_at')
        ->limit(1)
)->get();
```

<a name="retrieving-single-models"></a>
## جلب نموذج واحد / القيم التجميعية

بالإضافة إلى جلب جميع السجلات المطابقة لاستعلام معيّن، يمكنك أيضًا جلب سجلات مفردة باستخدام التابع `find` أو `first` أو `firstWhere`. وبدلًا من إرجاع مجموعة من النماذج، تُرجع هذه التوابع نسخة نموذج واحدة:

```php
use App\Models\Flight;

// Retrieve a model by its primary key...
$flight = Flight::find(1);

// Retrieve the first model matching the query constraints...
$flight = Flight::where('active', 1)->first();

// Alternative to retrieving the first model matching the query constraints...
$flight = Flight::firstWhere('active', 1);
```

قد ترغب أحيانًا في تنفيذ إجراء آخر إذا لم تُوجد نتائج. يُرجع التابعان `findOr` و`firstOr` نسخة نموذج واحدة، أو ينفّذان الدالة المغلقة المعطاة إذا لم تُوجد نتائج. وتُعدّ القيمة التي تُرجعها الدالة المغلقة نتيجة التابع:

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

إذا كنت لا تحتاج إلى نموذج كامل، فيمكنك جلب قيمة عمود واحد من أول نموذج يطابق الاستعلام باستخدام التابع `value`. وإذا لم يُوجد نموذج مطابق، تُرجع القيمة `null`:

```php
$name = Flight::where('active', 1)->value('name');
```

يتصرّف التابع `valueOrFail` مثل `value`؛ لكن إذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`:

```php
$name = Flight::where('active', 1)->valueOrFail('name');
```

يجلب التابع `soleValue` قيمة العمود فقط إذا طابق الاستعلام نموذجًا واحدًا بالضبط. وإذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`. وإذا طابق أكثر من نموذج واحد، فسيُرمى الاستثناء `Illuminate\Database\MultipleRecordsFoundException`:

```php
$name = Flight::where('number', 'FR 900')->soleValue('name');
```

<a name="not-found-exceptions"></a>
#### استثناءات عدم العثور

قد ترغب أحيانًا في رمي استثناء إذا لم يُعثر على نموذج. وهذا مفيد خصوصًا في المسارات (routes) أو المتحكّمات. يجلب التابعان `findOrFail` و`firstOrFail` أول نتيجة للاستعلام؛ لكن إذا لم تُوجد نتيجة، فسيُرمى الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`:

```php
$flight = Flight::findOrFail(1);

$flight = Flight::where('legs', '>', 3)->firstOrFail();
```

وإذا لم يُلتقط الاستثناء `ModelNotFoundException`، فستُرسل استجابة HTTP برمز 404 تلقائيًا إلى العميل:

```php
use App\Models\Flight;

Route::get('/api/flights/{id}', function (string $id) {
    return Flight::findOrFail($id);
});
```

<a name="retrieving-or-creating-models"></a>
### جلب النماذج أو إنشاؤها

يحاول التابع `firstOrCreate` إيجاد سجل في قاعدة البيانات باستخدام أزواج العمود / القيمة المعطاة. وإذا تعذّر العثور على النموذج في قاعدة البيانات، فسيُدرج سجل بالسمات الناتجة عن دمج مصفوفة الوسيط الأول مع مصفوفة الوسيط الثاني الاختيارية.

ويحاول التابع `firstOrNew`، مثل `firstOrCreate`، إيجاد سجل في قاعدة البيانات يطابق السمات المعطاة. لكن إذا لم يُعثر على نموذج، فستُرجع نسخة نموذج جديدة. لاحظ أن النموذج الذي يُرجعه `firstOrNew` لم يُحفظ بعد في قاعدة البيانات. وعليك استدعاء التابع `save` يدويًا لحفظه:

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

عند التعامل مع نماذج Eloquent، يمكنك أيضًا استخدام التوابع `count` و`sum` و`max` وغيرها من [التوابع التجميعية](/docs/{{version}}/queries#aggregates) التي يوفّرها [منشئ الاستعلامات](/docs/{{version}}/queries) في Laravel. وكما تتوقع، تُرجع هذه التوابع قيمة مفردة (scalar) بدلًا من نسخة نموذج Eloquent:

```php
$count = Flight::where('active', 1)->count();

$max = Flight::where('active', 1)->max('price');
```

<a name="inserting-and-updating-models"></a>
## إدراج النماذج وتحديثها

<a name="inserts"></a>
### الإدراج

بالطبع، عند استخدام Eloquent، لا نحتاج فقط إلى جلب النماذج من قاعدة البيانات، بل نحتاج أيضًا إلى إدراج سجلات جديدة. ولحسن الحظ، يجعل Eloquent ذلك بسيطًا. لإدراج سجل جديد في قاعدة البيانات، ينبغي أن تنشئ نسخة نموذج جديدة وتضبط السمات عليها. ثم استدعِ التابع `save` على نسخة النموذج:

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

في هذا المثال، نسند الحقل `name` من طلب HTTP الوارد إلى السمة `name` في نسخة النموذج `App\Models\Flight`. وعندما نستدعي التابع `save`، سيُدرج سجل في قاعدة البيانات. وتُضبط الطوابع الزمنية `created_at` و`updated_at` للنموذج تلقائيًا عند استدعاء التابع `save`، فلا حاجة إلى ضبطها يدويًا.

وإذا أردت حفظ النموذج داخل معاملة في قاعدة البيانات، فيمكنك استخدام التابع `saveOrFail`. وإذا رُمي استثناء أثناء الحفظ، فسيجري التراجع عن المعاملة (rollback) تلقائيًا:

```php
$flight->saveOrFail();
```

أو يمكنك استخدام التابع `create` لـ«حفظ» نموذج جديد بعبارة PHP واحدة. وسيُرجع لك التابع `create` نسخة النموذج المُدرجة:

```php
use App\Models\Flight;

$flight = Flight::create([
    'name' => 'London to Paris',
]);
```

لكن قبل استخدام التابع `create`، ستحتاج إلى تحديد السمة `Fillable` أو `Guarded` في صنف نموذجك. وهاتان السمتان مطلوبتان لأن جميع نماذج Eloquent محمية افتراضيًا من ثغرات الإسناد الجماعي (mass assignment). لمعرفة المزيد عن الإسناد الجماعي، راجع [توثيق الإسناد الجماعي](#mass-assignment).

<a name="updates"></a>
### التحديث

يمكن أيضًا استخدام التابع `save` لتحديث النماذج الموجودة أصلًا في قاعدة البيانات. لتحديث نموذج، ينبغي أن تجلبه وتضبط أي سمات تريد تحديثها. ثم استدعِ التابع `save` الخاص بالنموذج. ومرة أخرى، يُحدَّث الطابع الزمني `updated_at` تلقائيًا، فلا حاجة إلى ضبط قيمته يدويًا:

```php
use App\Models\Flight;

$flight = Flight::find(1);

$flight->name = 'Paris to London';

$flight->save();
```

وإذا أردت تحديث النموذج داخل معاملة في قاعدة البيانات، فيمكنك استخدام التابع `updateOrFail`. وإذا رُمي استثناء أثناء التحديث، فسيجري التراجع عن المعاملة تلقائيًا:

```php
$flight->updateOrFail(['name' => 'Paris to London']);
```

قد تحتاج أحيانًا إلى تحديث نموذج موجود، أو إنشاء نموذج جديد إذا لم يوجد نموذج مطابق. وكما في التابع `firstOrCreate`، يحفظ التابع `updateOrCreate` النموذج، فلا حاجة إلى استدعاء التابع `save` يدويًا.

في المثال أدناه، إذا وُجدت رحلة موقع `departure` فيها هو `Oakland` وموقع `destination` فيها هو `San Diego`، فسيُحدَّث العمودان `price` و`discounted` فيها. وإذا لم توجد رحلة كهذه، فستُنشأ رحلة جديدة بالسمات الناتجة عن دمج مصفوفة الوسيط الأول مع مصفوفة الوسيط الثاني:

```php
$flight = Flight::updateOrCreate(
    ['departure' => 'Oakland', 'destination' => 'San Diego'],
    ['price' => 99, 'discounted' => 1]
);
```

عند استخدام توابع مثل `firstOrCreate` أو `updateOrCreate`، قد لا تعرف ما إذا أُنشئ نموذج جديد أم حُدّث نموذج موجود. تدل الخاصية `wasRecentlyCreated` على ما إذا كان النموذج قد أُنشئ خلال دورة حياته الحالية:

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

يمكن أيضًا تنفيذ التحديثات على النماذج التي تطابق استعلامًا معيّنًا. في هذا المثال، ستوسَم جميع الرحلات التي حالتها `active` ووجهتها `destination` هي `San Diego` بأنها متأخرة:

```php
Flight::where('active', 1)
    ->where('destination', 'San Diego')
    ->update(['delayed' => 1]);
```

يتوقع التابع `update` مصفوفة من أزواج العمود والقيمة تمثّل الأعمدة التي ينبغي تحديثها. ويُرجع التابع `update` عدد الصفوف المتأثرة.

> [!WARNING]
> عند إجراء تحديث جماعي عبر Eloquent، لا تُطلق أحداث النموذج `saving` و`saved` و`updating` و`updated` للنماذج المحدَّثة. ويعود ذلك إلى أن النماذج لا تُجلب فعليًا عند إجراء التحديث الجماعي.

<a name="examining-attribute-changes"></a>
#### فحص تغيّرات السمات

يوفّر Eloquent التوابع `isDirty` و`isClean` و`wasChanged` لفحص الحالة الداخلية لنموذجك ومعرفة كيف تغيّرت سماته منذ جُلب النموذج أول مرة.

يحدد التابع `isDirty` ما إذا كانت أي من سمات النموذج قد تغيّرت منذ جُلب النموذج. ويمكنك تمرير اسم سمة معيّنة أو مصفوفة من السمات إلى التابع `isDirty` لمعرفة ما إذا كانت أي من السمات «متسخة» (dirty). أما التابع `isClean` فيحدد ما إذا بقيت سمة دون تغيير منذ جُلب النموذج. ويقبل هذا التابع أيضًا وسيط سمة اختياريًا:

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

يحدد التابع `wasChanged` ما إذا تغيّرت أي سمات عند آخر حفظ للنموذج ضمن دورة الطلب الحالية. وعند الحاجة، يمكنك تمرير اسم سمة لمعرفة ما إذا تغيّرت سمة معيّنة:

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

يُرجع التابع `getOriginal` مصفوفة تحتوي على السمات الأصلية للنموذج بصرف النظر عن أي تغييرات طرأت عليه منذ جُلب. وعند الحاجة، يمكنك تمرير اسم سمة معيّنة للحصول على القيمة الأصلية لتلك السمة:

```php
$user = User::find(1);

$user->name; // John
$user->email; // john@example.com

$user->name = 'Jack';
$user->name; // Jack

$user->getOriginal('name'); // John
$user->getOriginal(); // Array of original attributes...
```

يُرجع التابع `getChanges` مصفوفة تحتوي على السمات التي تغيّرت عند آخر حفظ للنموذج، بينما يُرجع التابع `getPrevious` مصفوفة تحتوي على القيم الأصلية للسمات قبل آخر حفظ للنموذج:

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
### الإسناد الجماعي

يمكنك استخدام التابع `create` لـ«حفظ» نموذج جديد بعبارة PHP واحدة. وسيُرجع لك التابع نسخة النموذج المُدرجة:

```php
use App\Models\Flight;

$flight = Flight::create([
    'name' => 'London to Paris',
]);
```

لكن قبل استخدام التابع `create`، ستحتاج إلى تحديد السمة `Fillable` أو `Guarded` في صنف نموذجك. وهاتان السمتان مطلوبتان لأن جميع نماذج Eloquent محمية افتراضيًا من ثغرات الإسناد الجماعي.

تحدث ثغرة الإسناد الجماعي عندما يمرّر المستخدم حقلًا غير متوقع في طلب HTTP، فيغيّر هذا الحقل عمودًا في قاعدة بياناتك لم تكن تتوقع تغييره. فعلى سبيل المثال، قد يرسل مستخدم خبيث المعامل `is_admin` عبر طلب HTTP، فيُمرَّر إلى التابع `create` في نموذجك، مما يتيح للمستخدم رفع صلاحياته ليصبح مديرًا.

لذلك، للبدء، ينبغي أن تحدد سمات النموذج التي تريد جعلها قابلة للإسناد الجماعي. ويمكنك فعل ذلك باستخدام السمة `Fillable` في النموذج. فعلى سبيل المثال، لنجعل السمة `name` في النموذج `Flight` قابلة للإسناد الجماعي:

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

بعد أن تحدد السمات القابلة للإسناد الجماعي، يمكنك استخدام التابع `create` لإدراج سجل جديد في قاعدة البيانات. ويُرجع التابع `create` نسخة النموذج المُنشأة حديثًا:

```php
$flight = Flight::create(['name' => 'London to Paris']);
```

وإذا كانت لديك نسخة نموذج بالفعل، فيمكنك استخدام التابع `fill` لتعبئتها بمصفوفة من السمات:

```php
$flight->fill(['name' => 'Amsterdam to Frankfurt']);
```

<a name="mass-assignment-json-columns"></a>
#### الإسناد الجماعي وأعمدة JSON

عند إسناد قيم إلى أعمدة JSON، يجب تحديد المفتاح القابل للإسناد الجماعي لكل عمود في السمة `Fillable` الخاصة بنموذجك. ولأسباب أمنية، لا يدعم Laravel تحديث سمات JSON المتداخلة عند استخدام السمة `Guarded`:

```php
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['options->enabled'])]
class Flight extends Model
{
    // ...
}
```

<a name="allowing-mass-assignment"></a>
#### السماح بالإسناد الجماعي

إذا أردت جعل جميع سماتك قابلة للإسناد الجماعي، فيمكنك استخدام السمة `Unguarded` في نموذجك. وإذا اخترت رفع الحماية عن نموذجك، فعليك الحرص بوجه خاص على أن تبني يدويًا في كل مرة المصفوفات الممرَّرة إلى توابع Eloquent التالية: `fill` و`create` و`update`:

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
#### استثناءات الإسناد الجماعي

افتراضيًا، تُتجاهل بصمت السمات غير المضمّنة في السمة `Fillable` عند تنفيذ عمليات الإسناد الجماعي. وهذا سلوك متوقع في بيئة الإنتاج؛ لكنه قد يسبب لبسًا أثناء التطوير المحلي حول سبب عدم سريان تغييرات النموذج.

وإن شئت، يمكنك توجيه Laravel إلى رمي استثناء عند محاولة تعبئة سمة غير قابلة للتعبئة، وذلك باستدعاء التابع `preventSilentlyDiscardingAttributes`. وعادةً ينبغي استدعاء هذا التابع في التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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
### الإدراج أو التحديث (Upserts)

يمكن استخدام التابع `upsert` في Eloquent لتحديث السجلات أو إنشائها في عملية واحدة ذرّية (atomic). يتكون الوسيط الأول للتابع من القيم المراد إدراجها أو تحديثها، بينما يسرد الوسيط الثاني العمود أو الأعمدة التي تحدّد السجلات بصورة فريدة في الجدول المرتبط. أما الوسيط الثالث والأخير فهو مصفوفة بالأعمدة التي ينبغي تحديثها إذا كان سجل مطابق موجودًا في قاعدة البيانات. وسيضبط التابع `upsert` الطابعين الزمنيين `created_at` و`updated_at` تلقائيًا إذا كانت الطوابع الزمنية مفعّلة في النموذج:

```php
Flight::upsert([
    ['departure' => 'Oakland', 'destination' => 'San Diego', 'price' => 99],
    ['departure' => 'Chicago', 'destination' => 'New York', 'price' => 150]
], uniqueBy: ['departure', 'destination'], update: ['price']);
```

> [!WARNING]
> تتطلب جميع قواعد البيانات، باستثناء SQL Server، أن يكون للأعمدة في الوسيط الثاني للتابع `upsert` فهرس «أساسي» (primary) أو «فريد» (unique). وبالإضافة إلى ذلك، يتجاهل مشغّلا قاعدتي البيانات MariaDB وMySQL الوسيط الثاني للتابع `upsert` ويستخدمان دائمًا الفهارس «الأساسية» و«الفريدة» في الجدول لاكتشاف السجلات الموجودة.

<a name="deleting-models"></a>
## حذف النماذج

لحذف نموذج، يمكنك استدعاء التابع `delete` على نسخة النموذج:

```php
use App\Models\Flight;

$flight = Flight::find(1);

$flight->delete();
```

وإذا أردت حذف النموذج داخل معاملة في قاعدة البيانات، فيمكنك استخدام التابع `deleteOrFail`. وإذا رُمي استثناء أثناء الحذف، فسيجري التراجع عن المعاملة تلقائيًا:

```php
$flight->deleteOrFail();
```

<a name="deleting-an-existing-model-by-its-primary-key"></a>
#### حذف نموذج موجود بمفتاحه الأساسي

في المثال أعلاه، نجلب النموذج من قاعدة البيانات قبل استدعاء التابع `delete`. لكن إذا كنت تعرف المفتاح الأساسي للنموذج، فيمكنك حذفه دون جلبه صراحةً باستدعاء التابع `destroy`. وبالإضافة إلى قبول مفتاح أساسي واحد، يقبل التابع `destroy` عدة مفاتيح أساسية، أو مصفوفة من المفاتيح الأساسية، أو [مجموعة (collection)](/docs/{{version}}/collections) من المفاتيح الأساسية:

```php
Flight::destroy(1);

Flight::destroy(1, 2, 3);

Flight::destroy([1, 2, 3]);

Flight::destroy(collect([1, 2, 3]));
```

وإذا كنت تستخدم [النماذج ذات الحذف الناعم](#soft-deleting)، فيمكنك حذف النماذج نهائيًا عبر التابع `forceDestroy`:

```php
Flight::forceDestroy(1);
```

> [!NOTE]
> يحمّل التابع `destroy` كل نموذج على حدة ويستدعي التابع `delete` ليُطلَق الحدثان `deleting` و`deleted` بصورة صحيحة لكل نموذج.

<a name="deleting-models-using-queries"></a>
#### حذف النماذج باستخدام الاستعلامات

بالطبع، يمكنك بناء استعلام Eloquent لحذف جميع النماذج التي تطابق معايير استعلامك. في هذا المثال، سنحذف جميع الرحلات الموسومة بأنها غير نشطة. وكما في التحديثات الجماعية، لا تُطلق عمليات الحذف الجماعي أحداث النموذج للنماذج المحذوفة:

```php
$deleted = Flight::where('active', 0)->delete();
```

ولحذف جميع النماذج في جدول، ينبغي أن تنفّذ استعلامًا دون إضافة أي شروط:

```php
$deleted = Flight::query()->delete();
```

> [!WARNING]
> عند تنفيذ عبارة حذف جماعي عبر Eloquent، لا تُطلق أحداث النموذج `deleting` و`deleted` للنماذج المحذوفة. ويعود ذلك إلى أن النماذج لا تُجلب فعليًا عند تنفيذ عبارة الحذف.

<a name="soft-deleting"></a>
### الحذف الناعم

بالإضافة إلى إزالة السجلات فعليًا من قاعدة بياناتك، يمكن لـEloquent أيضًا تطبيق «الحذف الناعم» (soft delete) على النماذج. عند حذف النماذج حذفًا ناعمًا، لا تُزال فعليًا من قاعدة بياناتك. وبدلًا من ذلك، تُضبط السمة `deleted_at` في النموذج لتدل على تاريخ ووقت «حذف» النموذج. ولتفعيل الحذف الناعم لنموذج، أضف السمة (trait) `Illuminate\Database\Eloquent\SoftDeletes` إلى النموذج:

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
> تحوّل السمة (trait) `SoftDeletes` نوع السمة `deleted_at` تلقائيًا إلى نسخة `DateTime` / `Carbon`.

وينبغي أيضًا أن تضيف العمود `deleted_at` إلى جدول قاعدة بياناتك. ويحتوي [منشئ المخططات](/docs/{{version}}/migrations) (schema builder) في Laravel على تابع مساعد لإنشاء هذا العمود:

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

الآن، عندما تستدعي التابع `delete` على النموذج، سيُضبط العمود `deleted_at` على التاريخ والوقت الحاليين. لكن سجل النموذج في قاعدة البيانات سيبقى في الجدول. وعند الاستعلام عن نموذج يستخدم الحذف الناعم، تُستبعد النماذج المحذوفة حذفًا ناعمًا تلقائيًا من جميع نتائج الاستعلام.

ولمعرفة ما إذا كانت نسخة نموذج معيّنة قد حُذفت حذفًا ناعمًا، يمكنك استخدام التابع `trashed`:

```php
if ($flight->trashed()) {
    // ...
}
```

<a name="restoring-soft-deleted-models"></a>
#### استعادة النماذج المحذوفة حذفًا ناعمًا

قد ترغب أحيانًا في «إلغاء حذف» نموذج محذوف حذفًا ناعمًا. لاستعادة نموذج محذوف حذفًا ناعمًا، يمكنك استدعاء التابع `restore` على نسخة النموذج. وسيضبط التابع `restore` العمود `deleted_at` في النموذج على `null`:

```php
$flight->restore();
```

ويمكنك أيضًا استخدام التابع `restore` في استعلام لاستعادة عدة نماذج. ومرة أخرى، كما في غيرها من العمليات «الجماعية»، لن يطلق هذا أي أحداث نموذج للنماذج المستعادة:

```php
Flight::withTrashed()
    ->where('airline_id', 1)
    ->restore();
```

ويمكن أيضًا استخدام التابع `restore` عند بناء استعلامات [العلاقات](/docs/{{version}}/eloquent-relationships):

```php
$flight->history()->restore();
```

<a name="permanently-deleting-models"></a>
#### حذف النماذج نهائيًا

قد تحتاج أحيانًا إلى إزالة نموذج من قاعدة بياناتك إزالة حقيقية. يمكنك استخدام التابع `forceDelete` لإزالة نموذج محذوف حذفًا ناعمًا نهائيًا من جدول قاعدة البيانات:

```php
$flight->forceDelete();
```

ويمكنك أيضًا استخدام التابع `forceDelete` عند بناء استعلامات علاقات Eloquent:

```php
$flight->history()->forceDelete();
```

<a name="querying-soft-deleted-models"></a>
### الاستعلام عن النماذج المحذوفة حذفًا ناعمًا

<a name="including-soft-deleted-models"></a>
#### تضمين النماذج المحذوفة حذفًا ناعمًا

كما ذُكر أعلاه، تُستبعد النماذج المحذوفة حذفًا ناعمًا تلقائيًا من نتائج الاستعلام. لكن يمكنك إجبار الاستعلام على تضمين هذه النماذج في نتائجه باستدعاء التابع `withTrashed` على الاستعلام:

```php
use App\Models\Flight;

$flights = Flight::withTrashed()
    ->where('account_id', 1)
    ->get();
```

ويمكن أيضًا استدعاء التابع `withTrashed` عند بناء استعلام [علاقة](/docs/{{version}}/eloquent-relationships):

```php
$flight->history()->withTrashed()->get();
```

<a name="retrieving-only-soft-deleted-models"></a>
#### جلب النماذج المحذوفة حذفًا ناعمًا فقط

يجلب التابع `onlyTrashed` النماذج المحذوفة حذفًا ناعمًا **فقط**:

```php
$flights = Flight::onlyTrashed()
    ->where('airline_id', 1)
    ->get();
```

<a name="pruning-models"></a>
## تقليم النماذج

قد ترغب أحيانًا في أن تحذف دوريًا النماذج التي لم تعد مطلوبة. ولتحقيق ذلك، يمكنك إضافة السمة (trait) `Illuminate\Database\Eloquent\Prunable` أو `Illuminate\Database\Eloquent\MassPrunable` إلى النماذج التي تريد تقليمها (pruning) دوريًا. وبعد إضافة إحدى السمتين إلى النموذج، نفّذ (implement) التابع `prunable` الذي يُرجع منشئ استعلامات Eloquent يحدد النماذج التي لم تعد مطلوبة:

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

وعند وسم النماذج بالسمة (trait) `Prunable`، يمكنك أيضًا تعريف التابع `pruning` في النموذج. يُستدعى هذا التابع قبل حذف النموذج. وقد يكون هذا التابع مفيدًا لحذف أي موارد إضافية مرتبطة بالنموذج، مثل الملفات المخزّنة، قبل إزالة النموذج نهائيًا من قاعدة البيانات:

```php
/**
 * Prepare the model for pruning.
 */
protected function pruning(): void
{
    // ...
}
```

بعد إعداد نموذجك القابل للتقليم، ينبغي أن تجدول أمر Artisan المسمى `model:prune` في ملف `routes/console.php` في تطبيقك. ويمكنك اختيار الفاصل الزمني المناسب لتشغيل هذا الأمر:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('model:prune')->daily();
```

وخلف الكواليس، يكتشف الأمر `model:prune` تلقائيًا النماذج «القابلة للتقليم» (Prunable) في المجلد `app/Models` في تطبيقك. وإذا كانت نماذجك في مكان آخر، فيمكنك استخدام الخيار `--model` لتحديد أسماء أصناف النماذج:

```php
Schedule::command('model:prune', [
    '--model' => [Address::class, Flight::class],
])->daily();
```

وإذا أردت استثناء نماذج معيّنة من التقليم مع تقليم جميع النماذج الأخرى المكتشفة، فيمكنك استخدام الخيار `--except`:

```php
Schedule::command('model:prune', [
    '--except' => [Address::class, Flight::class],
])->daily();
```

ويمكنك اختبار استعلام `prunable` بتنفيذ الأمر `model:prune` مع الخيار `--pretend`. وفي هذا الوضع، يكتفي الأمر `model:prune` بالإبلاغ عن عدد السجلات التي كانت ستُقلَّم لو نُفّذ الأمر فعليًا:

```shell
php artisan model:prune --pretend
```

> [!WARNING]
> ستُحذف النماذج ذات الحذف الناعم حذفًا نهائيًا (`forceDelete`) إذا طابقت استعلام التقليم.

<a name="mass-pruning"></a>
#### التقليم الجماعي

عندما تُوسم النماذج بالسمة (trait) `Illuminate\Database\Eloquent\MassPrunable`، تُحذف النماذج من قاعدة البيانات باستخدام استعلامات حذف جماعي. ولذلك لن يُستدعى التابع `pruning`، ولن تُطلق أحداث النموذج `deleting` و`deleted`. ويعود ذلك إلى أن النماذج لا تُجلب فعليًا قبل الحذف، مما يجعل عملية التقليم أكثر كفاءة بكثير:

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
## نسخ النماذج

يمكنك إنشاء نسخة مكرّرة غير محفوظة من نسخة نموذج موجودة باستخدام التابع `replicate`. وهذا التابع مفيد خصوصًا عندما تكون لديك نسخ نماذج تشترك في كثير من السمات نفسها:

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

ولاستبعاد سمة واحدة أو أكثر من النسخ إلى النموذج الجديد، يمكنك تمرير مصفوفة إلى التابع `replicate`:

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
## نطاقات الاستعلام

<a name="global-scopes"></a>
### النطاقات العامة

تتيح لك النطاقات العامة (global scopes) إضافة قيود إلى جميع الاستعلامات الخاصة بنموذج معيّن. وتستخدم وظيفة [الحذف الناعم](#soft-deleting) في Laravel نفسه نطاقات عامة لجلب النماذج «غير المحذوفة» فقط من قاعدة البيانات. وقد توفّر لك كتابة نطاقاتك العامة طريقة مريحة وسهلة لضمان أن كل استعلام عن نموذج معيّن يحصل على قيود محددة.

<a name="generating-scopes"></a>
#### إنشاء النطاقات

لإنشاء نطاق عام جديد، يمكنك استدعاء أمر Artisan المسمى `make:scope`، الذي سيضع النطاق المُنشأ في المجلد `app/Models/Scopes` في تطبيقك:

```shell
php artisan make:scope AncientScope
```

<a name="writing-global-scopes"></a>
#### كتابة النطاقات العامة

كتابة نطاق عام أمر بسيط. أولًا، استخدم الأمر `make:scope` لإنشاء صنف ينفّذ الواجهة `Illuminate\Database\Eloquent\Scope`. وتتطلب الواجهة `Scope` أن تنفّذ تابعًا واحدًا هو `apply`. ويمكن للتابع `apply` إضافة قيود `where` أو أنواع أخرى من العبارات إلى الاستعلام حسب الحاجة:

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
> إذا كان نطاقك العام يضيف أعمدة إلى عبارة select في الاستعلام، فينبغي أن تستخدم التابع `addSelect` بدلًا من `select`. وهذا يمنع الاستبدال غير المقصود لعبارة select الموجودة في الاستعلام.

<a name="applying-global-scopes"></a>
#### تطبيق النطاقات العامة

لإسناد نطاق عام إلى نموذج، يمكنك ببساطة وضع السمة `ScopedBy` على النموذج:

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

أو يمكنك تسجيل النطاق العام يدويًا بتجاوز التابع `booted` في النموذج واستدعاء التابع `addGlobalScope` الخاص به. ويقبل التابع `addGlobalScope` نسخة من نطاقك وسيطًا وحيدًا:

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

بعد إضافة النطاق في المثال أعلاه إلى النموذج `App\Models\User`، سينفّذ استدعاء التابع `User::all()` استعلام SQL التالي:

```sql
select * from `users` where `created_at` < 0021-02-18 00:00:00
```

<a name="anonymous-global-scopes"></a>
#### النطاقات العامة المجهولة

يتيح لك Eloquent أيضًا تعريف النطاقات العامة باستخدام الدوال المغلقة، وهذا مفيد خصوصًا للنطاقات البسيطة التي لا تستدعي صنفًا مستقلًا خاصًا بها. وعند تعريف نطاق عام باستخدام دالة مغلقة، ينبغي أن تمرّر اسم نطاق من اختيارك وسيطًا أول إلى التابع `addGlobalScope`:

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
#### إزالة النطاقات العامة

إذا أردت إزالة نطاق عام من استعلام معيّن، فيمكنك استخدام التابع `withoutGlobalScope`. ويقبل هذا التابع اسم صنف النطاق العام وسيطًا وحيدًا:

```php
User::withoutGlobalScope(AncientScope::class)->get();
```

أو، إذا عرّفت النطاق العام باستخدام دالة مغلقة، فينبغي أن تمرّر الاسم النصي الذي أسندته إلى النطاق العام:

```php
User::withoutGlobalScope('ancient')->get();
```

وإذا أردت إزالة عدة نطاقات عامة من الاستعلام أو حتى جميعها، فيمكنك استخدام التابعين `withoutGlobalScopes` و`withoutGlobalScopesExcept`:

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
### النطاقات المحلية

تتيح لك النطاقات المحلية (local scopes) تعريف مجموعات مشتركة من قيود الاستعلام يمكنك إعادة استخدامها بسهولة في أنحاء تطبيقك. فعلى سبيل المثال، قد تحتاج كثيرًا إلى جلب جميع المستخدمين الذين يُعدّون «مشهورين». ولتعريف نطاق، أضف السمة `Scope` إلى تابع في نموذج Eloquent.

ينبغي أن تُرجع النطاقات دائمًا نسخة منشئ الاستعلامات نفسها أو `void`:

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
#### استخدام نطاق محلي

بعد تعريف النطاق، يمكنك استدعاء توابع النطاق عند الاستعلام عن النموذج. بل يمكنك أيضًا استدعاء عدة نطاقات بالتسلسل:

```php
use App\Models\User;

$users = User::popular()->active()->orderBy('created_at')->get();
```

وقد يتطلب الجمع بين عدة نطاقات لنموذج Eloquent عبر معامل العملية `or` (operator) في الاستعلام استخدام دوال مغلقة للحصول على [التجميع المنطقي](/docs/{{version}}/queries#logical-grouping) الصحيح:

```php
$users = User::popular()->orWhere(function (Builder $query) {
    $query->active();
})->get();
```

لكن بما أن ذلك قد يكون مرهقًا، يوفّر Laravel التابع `orWhere` «عالي الرتبة» (higher order) الذي يتيح لك ربط النطاقات معًا بتسلسل سلس دون استخدام دوال مغلقة:

```php
$users = User::popular()->orWhere->active()->get();
```

<a name="dynamic-scopes"></a>
#### النطاقات الديناميكية

قد ترغب أحيانًا في تعريف نطاق يقبل معاملات. للبدء، أضف معاملاتك الإضافية إلى توقيع تابع النطاق. وينبغي تعريف معاملات النطاق بعد المعامل `$query`:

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

وبعد إضافة الوسائط المتوقعة إلى توقيع تابع النطاق، يمكنك تمرير الوسائط عند استدعاء النطاق:

```php
$users = User::ofType('admin')->get();
```

ينبغي أن تكون توابع النطاق المعرَّفة بالسمة (attribute) محمية (`protected`). وعند استدعاء نطاق معرَّف بالسمة من داخل صنف النموذج، استدعِ النطاق عبر نسخة من منشئ الاستعلامات، مثل `static::query()->ofType('admin')`، لضمان مرور الاستدعاء عبر معالجة النطاقات في Eloquent.

<a name="pending-attributes"></a>
### السمات المعلّقة

إذا أردت استخدام النطاقات لإنشاء نماذج لها السمات نفسها المستخدمة لتقييد النطاق، فيمكنك استخدام التابع `withAttributes` عند بناء استعلام النطاق:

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

يضيف التابع `withAttributes` شروط `where` إلى الاستعلام باستخدام السمات المعطاة، كما يضيف السمات المعطاة إلى أي نماذج تُنشأ عبر النطاق:

```php
$draft = Post::draft()->create(['title' => 'In Progress']);

$draft->hidden; // true
```

ولتوجيه التابع `withAttributes` إلى عدم إضافة شروط `where` إلى الاستعلام، يمكنك ضبط الوسيط `asConditions` على `false`:

```php
$query->withAttributes([
    'hidden' => true,
], asConditions: false);
```

<a name="after-query-callbacks"></a>
### دوال رد النداء بعد الاستعلام

يتيح لك التابع `afterQuery` تسجيل دالة مغلقة تُستدعى بعد تنفيذ الاستعلام وتُمرَّر إليها نتائجه. وهذا مفيد خصوصًا داخل [النطاقات المحلية](#local-scopes)، إذ يتيح للنطاق تعديل النماذج التي يجلبها:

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
## مقارنة النماذج

قد تحتاج أحيانًا إلى تحديد ما إذا كان نموذجان «متطابقين» أم لا. يمكن استخدام التابعين `is` و`isNot` للتحقق سريعًا مما إذا كان للنموذجين المفتاح الأساسي نفسه والجدول نفسه واتصال قاعدة البيانات نفسه:

```php
if ($post->is($anotherPost)) {
    // ...
}

if ($post->isNot($anotherPost)) {
    // ...
}
```

والتابعان `is` و`isNot` متاحان أيضًا عند استخدام [العلاقات](/docs/{{version}}/eloquent-relationships) `belongsTo` و`hasOne` و`morphTo` و`morphOne`. وهذا التابع مفيد خصوصًا عندما تريد مقارنة نموذج مرتبط دون إصدار استعلام لجلب ذلك النموذج:

```php
if ($post->author()->is($user)) {
    // ...
}
```

<a name="events"></a>
## الأحداث

> [!NOTE]
> هل تريد بثّ أحداث Eloquent مباشرةً إلى تطبيق جهة العميل؟ اطّلع على [بثّ أحداث النماذج](/docs/{{version}}/broadcasting#model-broadcasting) في Laravel.

تُطلق نماذج Eloquent عدة أحداث، مما يتيح لك التدخّل في اللحظات التالية من دورة حياة النموذج: `retrieved` و`creating` و`created` و`updating` و`updated` و`saving` و`saved` و`deleting` و`deleted` و`trashed` و`forceDeleting` و`forceDeleted` و`restoring` و`restored` و`replicating`.

يُطلَق الحدث `retrieved` عند جلب نموذج موجود من قاعدة البيانات. وعند حفظ نموذج جديد لأول مرة، يُطلَق الحدثان `creating` و`created`. ويُطلَق الحدثان `updating` / `updated` عند تعديل نموذج موجود واستدعاء التابع `save`. ويُطلَق الحدثان `saving` / `saved` عند إنشاء نموذج أو تحديثه، حتى لو لم تتغير سمات النموذج. وتُطلَق الأحداث التي تنتهي أسماؤها بـ`-ing` قبل حفظ أي تغييرات على النموذج، بينما تُطلَق الأحداث التي تنتهي بـ`-ed` بعد حفظ التغييرات على النموذج.

لبدء الاستماع إلى أحداث النموذج، عرّف الخاصية `$dispatchesEvents` في نموذج Eloquent الخاص بك. تربط هذه الخاصية نقاطًا مختلفة من دورة حياة نموذج Eloquent بـ[أصناف الأحداث](/docs/{{version}}/events) الخاصة بك. وينبغي أن يكون كل صنف من أصناف أحداث النموذج مهيّأً لاستقبال نسخة من النموذج المتأثر عبر الدالة البانية (constructor):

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

بعد تعريف أحداث Eloquent وربطها، يمكنك استخدام [المستمعين إلى الأحداث](/docs/{{version}}/events#defining-listeners) لمعالجتها.

> [!WARNING]
> عند إصدار استعلام تحديث جماعي أو حذف جماعي عبر Eloquent، لا تُطلق أحداث النموذج `saved` و`updated` و`deleting` و`deleted` للنماذج المتأثرة. ويعود ذلك إلى أن النماذج لا تُجلب فعليًا عند تنفيذ عمليات التحديث أو الحذف الجماعي.

<a name="events-using-closures"></a>
### استخدام الدوال المغلقة

بدلًا من استخدام أصناف أحداث مخصصة، يمكنك تسجيل دوال مغلقة تُنفَّذ عند إطلاق أحداث النموذج المختلفة. وعادةً ينبغي تسجيل هذه الدوال المغلقة في التابع `booted` في نموذجك:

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

وعند الحاجة، يمكنك استخدام [مستمعات الأحداث المجهولة القابلة للإضافة إلى قائمة الانتظار](/docs/{{version}}/events#queueable-anonymous-event-listeners) عند تسجيل أحداث النموذج. وهذا يوجّه Laravel إلى تنفيذ مستمع حدث النموذج في الخلفية باستخدام [قائمة الانتظار (queue)](/docs/{{version}}/queues) في تطبيقك:

```php
use function Illuminate\Events\queueable;

static::created(queueable(function (User $user) {
    // ...
}));
```

<a name="observers"></a>
### المراقبون

<a name="defining-observers"></a>
#### تعريف المراقبين

إذا كنت تستمع إلى أحداث كثيرة في نموذج معيّن، فيمكنك استخدام المراقبين (observers) لتجميع جميع مستمعيك في صنف واحد. وتحمل توابع أصناف المراقبين أسماء تطابق أحداث Eloquent التي تريد الاستماع إليها. ويستقبل كل تابع من هذه التوابع النموذج المتأثر وسيطًا وحيدًا. وأسهل طريقة لإنشاء صنف مراقب جديد هي أمر Artisan المسمى `make:observer`:

```shell
php artisan make:observer UserObserver --model=User
```

سيضع هذا الأمر المراقب الجديد في المجلد `app/Observers`. وإذا لم يكن هذا المجلد موجودًا، فسينشئه Artisan لك. وسيبدو مراقبك الجديد كما يلي:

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

لتسجيل مراقب، يمكنك وضع السمة `ObservedBy` على النموذج المقابل:

```php
use App\Observers\UserObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;

#[ObservedBy([UserObserver::class])]
class User extends Authenticatable
{
    //
}
```

أو يمكنك تسجيل مراقب يدويًا باستدعاء التابع `observe` على النموذج الذي تريد مراقبته. ويمكنك تسجيل المراقبين في التابع `boot` في الصنف `AppServiceProvider` في تطبيقك:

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
> هناك أحداث إضافية يمكن للمراقب الاستماع إليها، مثل `saving` و`retrieved`. وتُشرح هذه الأحداث في توثيق [الأحداث](#events).

<a name="observers-and-database-transactions"></a>
#### المراقبون ومعاملات قاعدة البيانات

عندما تُنشأ النماذج داخل معاملة في قاعدة البيانات، قد ترغب في توجيه مراقب إلى ألا ينفّذ معالجات أحداثه إلا بعد اعتماد (commit) معاملة قاعدة البيانات. ويمكنك تحقيق ذلك بتنفيذ الواجهة `ShouldHandleEventsAfterCommit` في مراقبك. وإذا لم تكن هناك معاملة قاعدة بيانات جارية، فستُنفَّذ معالجات الأحداث فورًا:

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

قد تحتاج أحيانًا إلى أن «تكتم» مؤقتًا جميع الأحداث التي يطلقها نموذج. ويمكنك فعل ذلك باستخدام التابع `withoutEvents`. يقبل التابع `withoutEvents` دالة مغلقة وسيطًا وحيدًا. وأي شيفرة تُنفَّذ داخل هذه الدالة المغلقة لن تطلق أحداث النموذج، وأي قيمة تُرجعها الدالة المغلقة سيُرجعها التابع `withoutEvents`:

```php
use App\Models\User;

$user = User::withoutEvents(function () {
    User::findOrFail(1)->delete();

    return User::find(2);
});
```

<a name="saving-a-single-model-without-events"></a>
#### حفظ نموذج واحد دون أحداث

قد ترغب أحيانًا في «حفظ» نموذج معيّن دون إطلاق أي أحداث. ويمكنك فعل ذلك باستخدام التابع `saveQuietly`:

```php
$user = User::findOrFail(1);

$user->name = 'Victoria Faith';

$user->saveQuietly();
```

ويمكنك أيضًا «تحديث» نموذج معيّن و«حذفه» و«حذفه حذفًا ناعمًا» و«استعادته» و«نسخه» دون إطلاق أي أحداث:

```php
$user->deleteQuietly();
$user->forceDeleteQuietly();
$user->restoreQuietly();
```
