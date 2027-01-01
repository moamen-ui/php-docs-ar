# Laravel Scout

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الـ queues](#queueing)
- [المتطلبات المسبقة للـ drivers](#driver-prerequisites)
    - [Algolia](#algolia)
    - [Meilisearch](#meilisearch)
    - [Typesense](#typesense)
    - [Turbopuffer](#turbopuffer)
- [الإعدادات](#configuration)
    - [ضبط البيانات القابلة للبحث](#configuring-searchable-data)
- [محركا قاعدة البيانات والـ collection](#database-and-collection-engines)
    - [محرك قاعدة البيانات](#database-engine)
    - [محرك الـ collection](#collection-engine)
- [إعدادات المحركات الخارجية](#third-party-engine-configuration)
    - [ضبط فهارس الـ models](#configuring-model-indexes)
    - [Algolia](#algolia-configuration)
    - [Meilisearch](#meilisearch-configuration)
    - [Typesense](#typesense-configuration)
    - [Turbopuffer](#turbopuffer-configuration)
- [فهرسة المحركات الخارجية](#indexing)
    - [الاستيراد في batches](#batch-import)
    - [إضافة السجلات](#adding-records)
    - [تحديث السجلات](#updating-records)
    - [إزالة السجلات](#removing-records)
    - [إيقاف الفهرسة مؤقتًا](#pausing-indexing)
    - [نُسخ الـ models القابلة للبحث بشروط](#conditionally-searchable-model-instances)
- [البحث](#searching)
    - [عبارات Where](#where-clauses)
    - [البحث الدلالي](#semantic-search)
    - [الـ pagination](#pagination)
    - [الـ soft delete](#soft-deleting)
    - [تخصيص عمليات بحث المحرك](#customizing-engine-searches)
- [المحركات المخصصة](#custom-engines)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Scout](https://github.com/laravel/scout) حلًا بسيطًا قائمًا على الـ drivers لإضافة البحث النصي الكامل إلى [الـ Eloquent models](/docs/{{version}}/eloquent). وباستخدام observers للـ models، يُبقي Scout فهارس (index) البحث متزامنة تلقائيًا مع سجلات Eloquent.

يأتي Scout مع محرك `database` مدمج يستخدم فهارس النص الكامل في MySQL / PostgreSQL وعبارات `LIKE` للبحث في قاعدة بياناتك الحالية، دون الحاجة إلى أي خدمة خارجية. وهذا يكفي معظم التطبيقات. وللاطلاع على نظرة عامة على جميع خيارات البحث المتاحة في Laravel، راجع [توثيق البحث](/docs/{{version}}/search).

ويتضمن Scout أيضًا drivers لـ[Algolia](https://www.algolia.com/) و[Meilisearch](https://www.meilisearch.com) و[Typesense](https://typesense.org) و[Turbopuffer](https://turbopuffer.com) لمن يحتاج إلى ميزات مثل التسامح مع الأخطاء الإملائية، أو التصفية بالأوجه (faceted filtering)، أو البحث المتجهي، أو البحث الجغرافي على نطاق واسع جدًا. كما يتوفر driver «collection» للتطوير المحلي، ويمكنك كتابة [محركات مخصصة](#custom-engines) أيضًا.

<a name="installation"></a>
## التثبيت

ثبّت Scout أولًا عبر مدير الـ packages Composer:

```shell
composer require laravel/scout
```

بعد تثبيت Scout، انشر ملف إعدادات Scout باستخدام أمر Artisan المسمى `vendor:publish`. سينشر هذا الأمر ملف الإعدادات `scout.php` في المجلد `config` بتطبيقك:

```shell
php artisan vendor:publish --provider="Laravel\Scout\ScoutServiceProvider"
```

وأخيرًا، أضف الـ trait `Laravel\Scout\Searchable` إلى الـ model الذي تريد جعله قابلًا للبحث. يسجّل هذا الـ trait observer للـ model يُبقي الـ model متزامنًا تلقائيًا مع driver البحث:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class Post extends Model
{
    use Searchable;
}
```

<a name="queueing"></a>
### الـ queues

عند استخدام محرك غير `database` أو `collection`، ننصحك بشدة بإعداد [queue driver](/docs/{{version}}/queues) قبل استخدام المكتبة. فتشغيل الـ queue worker يتيح لـ Scout وضع جميع العمليات التي تزامن بيانات الـ model مع فهارس (index) البحث في الـ queue، مما يحسّن أوقات استجابة (response) واجهة الويب في تطبيقك كثيرًا.

بعد إعداد الـ queue driver، اضبط قيمة الخيار `queue` في ملف الإعدادات `config/scout.php` على `true`:

```php
'queue' => true,
```

وحتى عندما يكون الخيار `queue` مضبوطًا على `false`، تذكّر أن بعض الـ drivers في Scout مثل Algolia وMeilisearch تفهرس السجلات بشكل غير متزامن (asynchronous) دائمًا. أي أنه حتى لو اكتملت عملية الفهرسة داخل تطبيق Laravel، فقد لا يعكس محرك البحث نفسه السجلات الجديدة والمحدَّثة فورًا.

ولتحديد الاتصال والـ queue اللذين تستخدمهما الـ jobs الخاصة بـ Scout، يمكنك تعريف خيار الإعداد `queue` على شكل مصفوفة (array):

```php
'queue' => [
    'connection' => 'redis',
    'queue' => 'scout'
],
```

وبالطبع، إذا خصصت الاتصال والـ queue اللذين تستخدمهما الـ jobs الخاصة بـ Scout، فعليك تشغيل queue worker لمعالجة الـ jobs على ذلك الاتصال وفي ذلك الـ queue:

```shell
php artisan queue:work redis --queue=scout
```

<a name="unique-jobs"></a>
#### الـ jobs الفريدة

في التطبيقات كثيرة عمليات الكتابة، قد ترغب في منع Scout من وضع jobs مكررة في الـ queue لسجلات الـ model نفسها. يمكنك تفعيل jobs الفهرسة الفريدة بتسجيل صنفَي (class) الـ jobs `MakeSearchableUniquely` و`RemoveFromSearchUniquely`، وعادةً ما يتم ذلك داخل الدالة `boot` في service provider:

```php
use Laravel\Scout\Jobs\MakeSearchableUniquely;
use Laravel\Scout\Jobs\RemoveFromSearchUniquely;
use Laravel\Scout\Scout;

Scout::makeSearchableUsing(MakeSearchableUniquely::class);
Scout::removeFromSearchUsing(RemoveFromSearchUniquely::class);
```

تستخدم هذه الـ jobs [أقفال الـ jobs الفريدة](/docs/{{version}}/queues#unique-jobs) في Laravel لتجنّب عمل dispatch لعمليات فهرسة مكررة في الـ queue لسجلات الـ model القابلة للبحث نفسها ما دام job مطابق موجودًا في الـ queue بالفعل.

<a name="job-attempts-and-backoff"></a>
#### محاولات الـ jobs والـ backoff

قد تكون بعض محركات البحث غير متاحة أحيانًا أو بطيئة في الاستجابة، مما يتسبب في فشل jobs الفهرسة في Scout. ولمنح محرك البحث وقتًا ليتعافى، يمكنك ضبط [الحد الأقصى للمحاولات](/docs/{{version}}/queues#max-attempts) و[الـ backoff](/docs/{{version}}/queues#dealing-with-failed-jobs) و[الحد الأقصى للاستثناءات](/docs/{{version}}/queues#max-exceptions) (exception) للـ jobs `MakeSearchable` و`RemoveFromSearch` بإضافة الخيار `jobs` إلى ملف الإعدادات `config/scout.php`:

```php
'jobs' => [
    'tries' => 3,
    'backoff' => [1, 5, 10],
    'max_exceptions' => 2,
],
```

وإذا سجلت أصناف (class) jobs مخصصة باستخدام الدالة `Scout::makeSearchableUsing` أو `Scout::removeFromSearchUsing`، فإن أي قيم لـ`tries` أو `backoff` أو `maxExceptions` تعرّفها تلك الأصناف تكون لها الأولوية على هذه الخيارات.

<a name="driver-prerequisites"></a>
## المتطلبات المسبقة للـ drivers

<a name="algolia"></a>
### Algolia

عند استخدام driver Algolia، اضبط بيانات اعتماد Algolia، أي `id` و`secret`، في ملف الإعدادات `config/scout.php`. وبعد ضبطها، ستحتاج أيضًا إلى تثبيت Algolia PHP SDK عبر مدير الـ packages Composer:

```shell
composer require algolia/algoliasearch-client-php
```

<a name="meilisearch"></a>
### Meilisearch

[Meilisearch](https://www.meilisearch.com) محرك بحث سريع ومفتوح المصدر يدعم البحث النصي الكامل والدلالي والهجين. وإذا لم تكن متأكدًا من كيفية تثبيت Meilisearch على جهازك المحلي، فيمكنك استخدام [Laravel Sail](/docs/{{version}}/sail#meilisearch)، وهي بيئة التطوير المعتمدة رسميًا من Laravel والمبنية على Docker. أما في بيئة الإنتاج، فيمكنك [استضافة](https://www.meilisearch.com/docs/learn/self_hosted/getting_started_with_self_hosted_meilisearch) Meilisearch بنفسك أو استخدام [Meilisearch Cloud](https://www.meilisearch.com/cloud).

عند استخدام driver Meilisearch ستحتاج إلى تثبيت Meilisearch PHP SDK عبر مدير الـ packages Composer:

```shell
composer require meilisearch/meilisearch-php http-interop/http-factory-guzzle
```

ثم اضبط متغير البيئة (environment variable) `SCOUT_DRIVER` وبيانات اعتماد Meilisearch، أي `host` و`key`، في ملف `.env` الخاص بتطبيقك:

```ini
SCOUT_DRIVER=meilisearch
MEILISEARCH_HOST=http://127.0.0.1:7700
MEILISEARCH_KEY=masterKey
```

لمزيد من المعلومات حول Meilisearch، راجع [توثيق Meilisearch](https://www.meilisearch.com/docs/getting_started/overview).

<a name="typesense"></a>
### Typesense

[Typesense](https://typesense.org) محرك بحث فائق السرعة ومفتوح المصدر، ويدعم البحث بالكلمات المفتاحية والبحث الدلالي والبحث الجغرافي والبحث المتجهي.

يمكنك [استضافة](https://typesense.org/docs/guide/install-typesense.html#option-2-local-machine-self-hosting) Typesense بنفسك أو استخدام [Typesense Cloud](https://cloud.typesense.org).

للبدء باستخدام Typesense مع Scout، ثبّت Typesense PHP SDK عبر مدير الـ packages Composer:

```shell
composer require typesense/typesense-php
```

ثم اضبط متغير البيئة (environment variable) `SCOUT_DRIVER` وبيانات اعتماد Typesense، أي المضيف ومفتاح API، في ملف .env الخاص بتطبيقك:

```ini
SCOUT_DRIVER=typesense
TYPESENSE_API_KEY=masterKey
TYPESENSE_HOST=localhost
```

إذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail)، فقد تحتاج إلى تعديل متغير البيئة `TYPESENSE_HOST` ليطابق اسم حاوية Docker. ويمكنك أيضًا تحديد المنفذ والمسار والبروتوكول الخاصة بتثبيتك إن شئت:

```ini
TYPESENSE_PORT=8108
TYPESENSE_PATH=
TYPESENSE_PROTOCOL=http
```

يمكنك العثور على إعدادات إضافية وتعريفات الـ schema للـ collections في Typesense ضمن ملف الإعدادات `config/scout.php` بتطبيقك. ولمزيد من المعلومات حول Typesense، راجع [توثيق Typesense](https://typesense.org/docs/guide/#quick-start).

<a name="turbopuffer"></a>
### Turbopuffer

[Turbopuffer](https://turbopuffer.com) محرك بحث يدعم البحث النصي الكامل والدلالي والهجين. لاستخدام driver Turbopuffer، اضبط متغير البيئة (environment variable) `SCOUT_DRIVER` وحدّد مفتاح API الخاص بـ Turbopuffer:

```ini
SCOUT_DRIVER=turbopuffer
TURBOPUFFER_API_KEY=tpuf_...
TURBOPUFFER_REGION=gcp-us-central1
```

متغير البيئة `TURBOPUFFER_REGION` اختياري، وقيمته الافتراضية `gcp-us-central1`.

<a name="configuration"></a>
## الإعدادات

<a name="configuring-searchable-data"></a>
### ضبط البيانات القابلة للبحث

افتراضيًا، تُحفظ الصيغة الكاملة الناتجة عن `toArray` للـ model في فهرس (index) البحث الخاص به. وإذا أردت تخصيص البيانات التي تُزامَن مع فهرس البحث، فيمكنك تجاوز (override) الدالة `toSearchableArray` في الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class Post extends Model
{
    use Searchable;

    /**
     * Get the indexable data array for the model.
     *
     * @return array<string, mixed>
     */
    public function toSearchableArray(): array
    {
        $array = $this->toArray();

        // Customize the data array...

        return $array;
    }
}
```

أو يمكنك سرد الحقول القابلة للبحث في الـ model باستخدام سمة PHP `SearchUsing`. سيبني Scout المصفوفة (array) القابلة للبحث للـ model من هذه الحقول، فلا تحتاج إلى تعريف الدالة `toSearchableArray`. ويمكنك تضمين سمات (attribute) الـ models المرتبطة بصيغة النقاط (dot notation)، والقيم داخل أعمدة JSON باستخدام معامل العملية (operator) `->`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Attributes\SearchUsing;
use Laravel\Scout\Searchable;

#[SearchUsing(['title', 'body', 'meta->subtitle', 'author.name', 'tags.name'])]
class Post extends Model
{
    use Searchable;
}
```

ستحتوي المصفوفة القابلة للبحث لهذا الـ model على `title` و`body` الخاصين بالمنشور، والقيمة `subtitle` داخل عمود JSON المسمى `meta`، واسم كاتبه، وقائمة بأسماء وسومه. وسيحمّل Scout علاقتَي (relationship) `author` و`tags` بأسلوب eager قبل فهرسة الـ models. وعند استخدام [محرك قاعدة البيانات](#database-engine)، يُبحث في الحقول المرتبطة باستخدام query «where exists» على جدول الـ model المرتبط.

وسمة PHP `SearchUsing` موروثة، لذا فإن الـ models التي توسّع `Post` سيُبحث فيها بالحقول نفسها.

تُفهرس الحقول المرتبطة وحقول JSON على شكل كائنات (object) متداخلة (nested)، لذا تحتوي المصفوفة القابلة للبحث أعلاه على كائن `author` فيه المفتاح `name`. وإذا أردت فهرسة حقل تحت اسم مسطّح بدلًا من ذلك، فامنحه اسمًا مستعارًا (alias) باستخدام مفتاح نصي:

```php
#[SearchUsing(['title', 'body', 'subtitle' => 'meta->subtitle', 'author' => 'author.name', 'tags' => 'tags.name'])]
class Post extends Model
{
    use Searchable;
}
```

يُفهرس الحقل ذو الاسم المستعار تحت اسمه المستعار، لذا تحتوي المصفوفة القابلة للبحث لهذا الـ model على المفاتيح `subtitle` و`author` و`tags`. ويمكنك استخدام الاسم المستعار في [عبارات Where](#where-clauses) على جميع المحركات، وفي أي موضع يقبل مسار الحقل، مثل سمة PHP `SearchUsingPrefix`. وعند استخدام محركَي database أو collection، يترجم Scout عبارة where المكتوبة على اسم مستعار إلى query على الـ model المرتبط أو على عمود JSON:

```php
$posts = Post::search('Laravel')->where('author', 'Taylor Otwell')->get();
```

> [!NOTE]
> لا تستطيع المحركات الخارجية التصفية إلا على الحقول الموجودة في المصفوفة القابلة للبحث للـ model، لذا يجب إدراج أي حقل تصفّي به في سمة PHP `SearchUsing`.

<a name="configuring-search-engines-per-model"></a>
#### ضبط محركات الـ models

عند البحث، يستخدم Scout عادةً محرك البحث الافتراضي المحدد في ملف الإعدادات `scout` بتطبيقك. لكن يمكن تغيير محرك البحث لـ model معيّن بتجاوز (override) الدالة `searchableUsing` في الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Engines\Engine;
use Laravel\Scout\Scout;
use Laravel\Scout\Searchable;

class User extends Model
{
    use Searchable;

    /**
     * Get the engine used to index the model.
     */
    public function searchableUsing(): Engine
    {
        return Scout::engine('meilisearch');
    }
}
```

<a name="database-and-collection-engines"></a>
## محركا قاعدة البيانات والـ collection

<a name="database-engine"></a>
### محرك قاعدة البيانات

> [!WARNING]
> يدعم محرك قاعدة البيانات حاليًا MySQL وPostgreSQL، وكلاهما يوفّر فهرسة سريعة للنص الكامل في الأعمدة.

يستخدم المحرك `database` فهارس (index) النص الكامل في MySQL / PostgreSQL وعبارات `LIKE` للبحث مباشرة في قاعدة بياناتك الحالية. وهو في كثير من التطبيقات أبسط الطرق وأكثرها عملية لإضافة البحث، دون الحاجة إلى خدمة خارجية أو بنية تحتية إضافية.

لاستخدام محرك قاعدة البيانات، اضبط متغير البيئة (environment variable) `SCOUT_DRIVER` على `database`:

```ini
SCOUT_DRIVER=database
```

بعد الإعداد، يمكنك [تعريف بياناتك القابلة للبحث](#configuring-searchable-data) والبدء في [تنفيذ queries البحث](#searching) على الـ models لديك. وعلى عكس المحركات الخارجية، لا يحتاج محرك قاعدة البيانات إلى خطوة فهرسة منفصلة، فهو يبحث في جداول قاعدة بياناتك مباشرة.

<a name="database-semantic-and-hybrid-search"></a>
#### البحث الدلالي والهجين

يدعم محرك قاعدة البيانات البحث الدلالي والهجين عند استخدام PostgreSQL مع الامتداد `pgvector`. للبدء، أضف إلى جدول الـ model لديك عمودًا متجهيًا يقبل القيمة `null` وفهرس (index) نص كامل. ويجب أن يقبل العمود المتجهي القيمة `null` لأن Scout يخزّن الـ embedding بعد حفظ الـ model:

```php
Schema::ensureVectorExtensionExists();

Schema::table('articles', function (Blueprint $table) {
    // ...

    $table->vector('embedding', dimensions: 1536)->nullable();
    $table->vectorIndex('embedding');
    $table->fullText(['title', 'body']);
});
```

بعد ذلك، عرّف الدالة `toSearchableEmbedding` في الـ model. يمكن لهذه الدالة أن تُرجع النص المصدر الذي ينبغي لـ Scout أن يولّد له الـ embedding، أو مصفوفة (array) embedding محسوبة مسبقًا. ويخزّن Scout الـ embeddings افتراضيًا في العمود `embedding`؛ ولاستخدام عمود آخر، عرّف الدالة `searchableEmbeddingColumn` في الـ model.

#### تخصيص استراتيجيات البحث في قاعدة البيانات

افتراضيًا، ينفّذ محرك قاعدة البيانات query `LIKE` على كل سمة (attribute) في الـ model [ضبطتها قابلة للبحث](#configuring-searchable-data). لكن يمكنك إسناد استراتيجيات بحث أكثر كفاءة إلى أعمدة محددة. فسمة PHP `SearchUsingFullText` تستخدم فهرس (index) النص الكامل في قاعدة بياناتك لذلك العمود، بينما تطابق `SearchUsingPrefix` بداية السلاسل النصية (string) فقط (`example%`) بدلًا من البحث داخل النص كله (`%example%`).

لتعريف هذا السلوك، أسند سمات PHP إلى الدالة `toSearchableArray` في الـ model لديك. وتستمر الأعمدة التي لا تحمل سمة في استخدام الاستراتيجية الافتراضية `LIKE`:

```php
use Laravel\Scout\Attributes\SearchUsingFullText;
use Laravel\Scout\Attributes\SearchUsingPrefix;

/**
 * Get the indexable data array for the model.
 *
 * @return array<string, mixed>
 */
#[SearchUsingPrefix(['id', 'email'])]
#[SearchUsingFullText(['bio'])]
public function toSearchableArray(): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'bio' => $this->bio,
    ];
}
```

ويمكن أيضًا إسناد هذه السمات إلى صنف (class) الـ model نفسه، إلى جانب سمة PHP [SearchUsing](#configuring-searchable-data). وعندما تُسنَد السمة نفسها إلى الدالة `toSearchableArray`، تكون الأولوية للسمة المسندة إلى الدالة:

```php
use Laravel\Scout\Attributes\SearchUsing;
use Laravel\Scout\Attributes\SearchUsingFullText;
use Laravel\Scout\Attributes\SearchUsingPrefix;

#[SearchUsing(['id', 'name', 'email', 'bio', 'company.name'])]
#[SearchUsingPrefix(['id', 'email', 'company.name'])]
#[SearchUsingFullText(['bio'])]
class User extends Model
{
    use Searchable;
}
```

وعند البحث في حقل مرتبط، مثل `company.name`، يستخدم Scout استراتيجيات البحث الخاصة بالـ model المرتبط. فمثلًا، إذا أسند الـ model `Company` سمة PHP `SearchUsingFullText` إلى عموده `name`، فسيُبحث في الحقل `company.name` باستخدام فهرس النص الكامل. ويمكنك أيضًا إسناد سمة PHP `SearchUsingPrefix` إلى حقل مرتبط مباشرةً.

> [!WARNING]
> قبل تحديد أن عمودًا ما يجب أن يستخدم قيود (constraint) الـ query للنص الكامل، تأكد من أنه مُسنَد إليه [فهرس نص كامل](/docs/{{version}}/migrations#available-index-types).

<a name="postgresql-full-text-search"></a>
#### البحث النصي الكامل في PostgreSQL

عند استخدام PostgreSQL، يستطيع Scout البحث في أعمدة `tsvector` المخزّنة لإجراء بحث نصي كامل مفهرس وموزون. للبدء، استخدم الدالة `searchable` في migration لإضافة العمود المولَّد `search_vector` وفهرس (index) GIN الخاص به:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('posts', function (Blueprint $table) {
    $table->searchable(['title' => 'A', 'body' => 'D']);
});
```

تتراوح أوزان الأعمدة من `A` (الأعلى) إلى `D` (الأدنى). ويمكنك أيضًا تمرير قائمة بأسماء الأعمدة دون أوزان، مثل `['title', 'body']`، لإسناد الوزن الافتراضي `D` إلى كل عمود. ويحدّث PostgreSQL العمود المولَّد تلقائيًا عند تغيّر الأعمدة المصدر.

بعد ذلك، طبّق سمة PHP `SearchUsingFullText` على الدالة `toSearchableArray` في الـ model لديك، مع ضبط الخيار `vector` على `true`:

```php
use Laravel\Scout\Attributes\SearchUsingFullText;

/**
 * Get the indexable data array for the model.
 *
 * @return array<string, mixed>
 */
#[SearchUsingFullText(['search_vector'], ['vector' => true])]
public function toSearchableArray(): array
{
    return ['search_vector' => null];
}
```

يكفي اسم العمود فقط؛ إذ يبحث Scout في القيمة المخزّنة مباشرة. أرجِع عمود المتجه وحده لتجنّب إضافة عبارات `LIKE` لسمات (attribute) أخرى، لأنها قد تمنع PostgreSQL من استخدام فهرس GIN.

وتقبل الدالة `searchable` أيضًا إعداد البحث النصي، وأعمدة فهارس trigram، واسمًا مخصصًا لعمود المتجه:

```php
$table->searchable(
    columns: ['title' => 'A', 'body' => 'D'],
    language: 'english',
    trigram: ['title'],
    tsvector: 'search_vector',
);
```

ولإزالة العمود المولَّد وفهارسه عند التراجع عن migration، استخدم الدالة `dropSearchable` مع تمرير أعمدة trigram نفسها واسم عمود المتجه نفسه:

```php
Schema::table('posts', function (Blueprint $table) {
    $table->dropSearchable(trigram: ['title'], tsvector: 'search_vector');
});
```

#### خيارات البحث في PostgreSQL

يمكنك تخصيص البحث النصي الكامل في PostgreSQL باستخدام الوسيط (argument) الثاني لسمة PHP `SearchUsingFullText`:

| الخيار | الوصف | الافتراضي |
| --- | --- | --- |
| `vector` | هل أعمدة النص الكامل هي أعمدة `tsvector` مخزّنة. | `false` |
| `language` | إعداد البحث النصي، مثل `english` أو `public.english_unaccent`. | `english` |
| `mode` | صياغة (syntax) الـ query: `plain` أو `phrase` أو `websearch` أو `raw`. | `plain` |
| `rank` | دالة (function) الترتيب: `ts_rank` أو `ts_rank_cd`. | `ts_rank` |
| `trigram` | اسم عمود أو مصفوفة (array) أعمدة للمطابقة المتسامحة مع الأخطاء الإملائية. | لا شيء |
| `trigram_mode` | هل تُستخدم مطابقة trigram احتياطيًا (`fallback`) أم تُمزج مع نتائج النص الكامل باستخدام `blend`. | `fallback` |

يبحث الوضع `plain` عن جميع مصطلحات الـ query، بينما يطابق الوضع `phrase` المصطلحات بالترتيب. ويدعم الوضع `websearch` صياغة البحث على الويب، مثل العبارات بين علامات الاقتباس والمصطلحات المستبعدة، ويقبل الوضع `raw` صياغة `tsquery` الخاصة بـ PostgreSQL. وعند البحث في عمود متجه مخزّن، يجب أن يطابق `language` إعداد البحث النصي المستخدم في توليد العمود.

ولتفعيل التسامح مع الأخطاء الإملائية، حدّد أعمدة trigram في الـ migration وفي خيارات السمة (attribute) معًا:

```php
#[SearchUsingFullText(['search_vector'], ['vector' => true, 'trigram' => ['title']])]
public function toSearchableArray(): array
{
    return ['search_vector' => null];
}
```

افتراضيًا، لا يعيد Scout محاولة البحث بمطابقة trigram إلا عندما لا يُرجع البحث الأولي أي نتائج. اضبط `trigram_mode` على `blend` لتضمين مطابقات trigram مع مطابقات النص الكامل وإدخال تشابه trigram في ترتيب الصلة.

> [!WARNING]
> تتطلب مطابقة trigram أن يكون الامتداد `pg_trgm` متاحًا في مسار البحث الخاص بالاتصال. وعند تحديد أعمدة trigram، تنشئ الدالة `searchable` في الـ migration هذا الامتداد، لذا يجب أن يملك مستخدم قاعدة البيانات الذي ينفّذ الـ migrations صلاحية (permission) إنشائه.

ويمكنك تجاوز (override) الخيارات `mode` و`language` و`rank` و`trigram` و`trigram_mode` لعملية بحث واحدة باستخدام الدالة `options`:

```php
$posts = Post::search('"laravel scout"')->options(['mode' => 'websearch'])->get();
```

<a name="collection-engine"></a>
### محرك الـ collection

صُمّم المحرك «collection» للنماذج الأولية السريعة، ومجموعات البيانات الصغيرة جدًا (بضع مئات من السجلات)، أو لتشغيل الاختبارات. فهو يجلب جميع السجلات الممكنة من قاعدة بياناتك ويستخدم الـ helper `Str::is` في Laravel لتصفيتها في PHP، لذا لا يتطلب أي فهرسة أو ميزات خاصة بقاعدة بيانات معيّنة. وفيما يتجاوز الحالات البسيطة، ينبغي استخدام [محرك قاعدة البيانات](#database-engine) بدلًا منه.

لاستخدام محرك الـ collection، يمكنك ببساطة ضبط قيمة متغير البيئة (environment variable) `SCOUT_DRIVER` على `collection`، أو تحديد الـ driver `collection` مباشرة في ملف الإعدادات `scout` بتطبيقك:

```ini
SCOUT_DRIVER=collection
```

بعد تحديد الـ collection driver بوصفه الـ driver المفضل لديك، يمكنك البدء في [تنفيذ queries البحث](#searching) على الـ models لديك. ولا حاجة إلى فهرسة محرك البحث عند استخدام محرك الـ collection، مثل الفهرسة اللازمة لتعبئة الفهارس (index) في Algolia أو Meilisearch أو Typesense.

#### الفروق عن محرك قاعدة البيانات

يستخدم محرك قاعدة البيانات فهارس (index) النص الكامل وعبارات `LIKE` للعثور على السجلات المطابقة بكفاءة، بينما يجلب محرك الـ collection جميع السجلات ويصفّيها في PHP. ومحرك الـ collection هو الخيار الأكثر قابلية للنقل لأنه يعمل مع جميع قواعد البيانات العلائقية التي يدعمها Laravel (بما فيها SQLite وSQL Server)؛ لكنه أقل كفاءة بكثير من محرك قاعدة البيانات ولا ينبغي استخدامه مع مجموعات البيانات الكبيرة.

<a name="third-party-engine-configuration"></a>
## إعدادات المحركات الخارجية

لا تنطبق خيارات الإعداد التالية إلا عند استخدام محرك بحث خارجي مثل Algolia أو Meilisearch أو Typesense. وإذا كنت تستخدم [محرك قاعدة البيانات](#database-engine)، فيمكنك تخطي هذا القسم.

<a name="configuring-model-indexes"></a>
### ضبط فهارس الـ models

عند استخدام محرك خارجي، يُزامَن كل Eloquent model مع فهرس (index) بحث معيّن يحتوي جميع السجلات القابلة للبحث لذلك الـ model. افتراضيًا، يُحفظ كل model في فهرس يطابق اسم «الجدول» المعتاد للـ model. وعادةً يكون ذلك صيغة الجمع لاسم الـ model؛ لكن يمكنك تخصيص فهرس الـ model بتجاوز (override) الدالة `searchableAs` فيه:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class Post extends Model
{
    use Searchable;

    /**
     * Get the name of the index associated with the model.
     */
    public function searchableAs(): string
    {
        return 'posts_index';
    }
}
```

أو يمكنك تحديد فهرس الـ model باستخدام سمة PHP `SearchableAs`. وعند استخدام هذه السمة (attribute)، تظل البادئة `prefix` المعرَّفة في ملف الإعدادات `scout` بتطبيقك تُضاف إلى بداية اسم الفهرس:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Attributes\SearchableAs;
use Laravel\Scout\Searchable;

#[SearchableAs('posts_index')]
class Post extends Model
{
    use Searchable;
}
```

> [!NOTE]
> لا يكون للدالة `searchableAs` ولا لسمة PHP `SearchableAs` أي تأثير عند استخدام محرك قاعدة البيانات، لأنه يبحث دائمًا في جدول الـ model في قاعدة البيانات مباشرة.

<a name="configuring-the-model-id"></a>
#### ضبط معرّف الـ model

افتراضيًا، يستخدم Scout المفتاح الأساسي (primary key) للـ model بوصفه المعرّف / المفتاح الفريد للـ model المخزَّن في فهرس (index) البحث. وإذا احتجت إلى تخصيص هذا السلوك عند استخدام محرك خارجي، فيمكنك تجاوز (override) الدوال `getScoutKey` و`getScoutKeyName` و`getScoutKeyType` في الـ model. وتخبر الدالة `getScoutKeyType` Scout بكيفية تنفيذ الـ query لجلب الـ models المطابقة لنتائج بحثك، لذا ينبغي أن يُرجع `string` عندما لا يكون مفتاحك المخصص عددًا صحيحًا (integer):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class User extends Model
{
    use Searchable;

    /**
     * Get the value used to index the model.
     */
    public function getScoutKey(): mixed
    {
        return $this->email;
    }

    /**
     * Get the key name used to index the model.
     */
    public function getScoutKeyName(): mixed
    {
        return 'email';
    }

    /**
     * Get the key type used to query the model.
     */
    public function getScoutKeyType(): string
    {
        return 'string';
    }
}
```

<a name="algolia-configuration"></a>
### Algolia

<a name="algolia-index-settings"></a>
#### إعدادات الفهرس

قد ترغب أحيانًا في ضبط إعدادات إضافية للفهارس (index) في Algolia. ورغم أنه يمكنك إدارة هذه الإعدادات عبر واجهة Algolia، فإن إدارة الحالة (state) المطلوبة لإعدادات الفهرس مباشرةً من ملف الإعدادات `config/scout.php` في تطبيقك تكون أحيانًا أكثر كفاءة.

يتيح لك هذا الأسلوب نشر هذه الإعدادات عبر مسار النشر الآلي في تطبيقك، فتتجنب الإعداد اليدوي وتضمن الاتساق بين البيئات المتعددة. ويمكنك ضبط السمات (attribute) القابلة للتصفية، والترتيب، والتقسيم إلى أوجه (faceting)، أو [أي إعدادات أخرى مدعومة](https://www.algolia.com/doc/rest-api/search/#tag/Indices/operation/setSettings).

للبدء، أضف إعدادات كل فهرس إلى ملف الإعدادات `config/scout.php` في تطبيقك:

```php
use App\Models\User;
use App\Models\Flight;

'algolia' => [
    'id' => env('ALGOLIA_APP_ID', ''),
    'secret' => env('ALGOLIA_SECRET', ''),
    'index-settings' => [
        User::class => [
            'searchableAttributes' => ['id', 'name', 'email'],
            'attributesForFaceting'=> ['filterOnly(email)'],
            // Other settings fields...
        ],
        Flight::class => [
            'searchableAttributes'=> ['id', 'destination'],
        ],
    ],
],
```

وإذا كان الـ model الذي يقوم عليه فهرس معيّن يدعم soft delete وكان مضمَّنًا في المصفوفة `index-settings`، فسيضيف Scout تلقائيًا دعم التقسيم إلى أوجه للـ models المحذوفة بأسلوب soft delete في ذلك الفهرس. وإذا لم تكن لديك سمات أخرى للتقسيم إلى أوجه لتعرّفها لفهرس model يدعم soft delete، فيمكنك ببساطة إضافة إدخال فارغ لذلك الـ model في المصفوفة `index-settings`:

```php
'index-settings' => [
    Flight::class => []
],
```

بعد ضبط إعدادات الفهرس في تطبيقك، يجب استدعاء أمر Artisan المسمى `scout:sync-index-settings`. يُخبر هذا الأمر Algolia بإعدادات الفهرس المضبوطة حاليًا. وتسهيلًا عليك، قد ترغب في جعل هذا الأمر جزءًا من عملية النشر:

```shell
php artisan scout:sync-index-settings
```

<a name="algolia-identifying-users"></a>
#### تعريف المستخدمين

يتيح لك Scout تعريف المستخدمين تلقائيًا عند استخدام Algolia. وقد يفيد ربط المستخدم المصادَق عليه بعمليات البحث عند الاطلاع على تحليلات البحث في لوحة تحكم Algolia. ويمكنك تفعيل تعريف المستخدمين بتعريف متغير البيئة (environment variable) `SCOUT_IDENTIFY` بالقيمة `true` في ملف `.env` بتطبيقك:

```ini
SCOUT_IDENTIFY=true
```

وسيؤدي تفعيل هذه الميزة أيضًا إلى تمرير عنوان IP الخاص بالطلب (request) والمعرّف الأساسي للمستخدم المصادَق عليه إلى Algolia، ليرتبط هذان المعطيان بأي طلب بحث يجريه المستخدم.

<a name="meilisearch-configuration"></a>
### Meilisearch

<a name="meilisearch-index-settings"></a>
#### إعدادات الفهرس

يتطلب Meilisearch منك تعريف إعدادات البحث في الفهرس (index) مسبقًا، مثل السمات (attribute) القابلة للتصفية والسمات القابلة للفرز، و[حقول الإعدادات الأخرى المدعومة](https://docs.meilisearch.com/reference/api/settings.html).

السمات القابلة للتصفية هي أي سمات تنوي التصفية عليها عند استدعاء الدالة `where` في Scout، بينما السمات القابلة للفرز هي أي سمات تنوي الفرز بها عند استدعاء الدالة `orderBy` في Scout. ولتعريف إعدادات الفهرس، عدّل الجزء `index-settings` من مدخل الإعداد `meilisearch` في ملف الإعدادات `scout` بتطبيقك:

```php
use App\Models\User;
use App\Models\Flight;

'meilisearch' => [
    'host' => env('MEILISEARCH_HOST', 'http://localhost:7700'),
    'key' => env('MEILISEARCH_KEY', null),
    'index-settings' => [
        User::class => [
            'filterableAttributes'=> ['id', 'name', 'email'],
            'sortableAttributes' => ['created_at'],
            // Other settings fields...
        ],
        Flight::class => [
            'filterableAttributes'=> ['id', 'destination'],
            'sortableAttributes' => ['updated_at'],
        ],
    ],
],
```

وإذا كان الـ model الذي يقوم عليه فهرس معيّن يدعم soft delete وكان مضمَّنًا في المصفوفة `index-settings`، فسيضيف Scout تلقائيًا دعم التصفية على الـ models المحذوفة بأسلوب soft delete في ذلك الفهرس. وإذا لم تكن لديك سمات أخرى قابلة للتصفية أو الفرز لتعرّفها لفهرس model يدعم soft delete، فيمكنك ببساطة إضافة إدخال فارغ لذلك الـ model في المصفوفة `index-settings`:

```php
'index-settings' => [
    Flight::class => []
],
```

بعد ضبط إعدادات الفهرس في تطبيقك، يجب استدعاء أمر Artisan المسمى `scout:sync-index-settings`. يُخبر هذا الأمر Meilisearch بإعدادات الفهرس المضبوطة حاليًا. وتسهيلًا عليك، قد ترغب في جعل هذا الأمر جزءًا من عملية النشر:

```shell
php artisan scout:sync-index-settings
```

<a name="meilisearch-semantic-and-hybrid-search"></a>
#### البحث الدلالي والهجين

لاستخدام البحث الدلالي أو الهجين مع Meilisearch، اضبط مُضمِّنًا (embedder) في إعدادات الفهرس (index)، وإعدادات الـ embedding لكل model قابل للبحث:

```php
'meilisearch' => [
    // ...
    'index-settings' => [
        Article::class => [
            'embedders' => [
                'default' => [
                    'source' => 'userProvided',
                    'dimensions' => 1536,
                ],
            ],
        ],
    ],
    'model-settings' => [
        Article::class => [
            'embedding' => [
                'embedder' => 'default',
                'dimensions' => 1536,
            ],
        ],
    ],
],
```

يمكن للدالة `toSearchableEmbedding` في الـ model أن تُرجع نصًا مصدرًا يحوّله Scout إلى embedding باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk)، أو مصفوفة (array) embedding محسوبة مسبقًا. وبعد تحديث الإعدادات، نفّذ الأمر `scout:sync-index-settings`.

أو يمكنك استخدام الـ embeddings الأصلية في Meilisearch بضبط `driver` الخاص بالـ embedding على `meilisearch`. في هذا الوضع، يولّد Meilisearch embeddings للمستندات والـ queries باستخدام المُضمِّن المضبوط، لذا لا حاجة إلى الخيار `dimensions` ولا إلى الدالة `toSearchableEmbedding`:

```php
'meilisearch' => [
    'index-settings' => [
        Article::class => [
            'embedders' => [
                'default' => [
                    'source' => 'openAi',
                    'apiKey' => env('OPENAI_API_KEY'),
                    'model' => 'text-embedding-3-small',
                    'documentTemplate' => 'An article titled {{ doc.title }}: {{ doc.body }}',
                ],
            ],
        ],
    ],
    'model-settings' => [
        Article::class => [
            'embedding' => [
                'embedder' => 'default',
                'driver' => 'meilisearch',
            ],
        ],
    ],
],
```

وعند استخدام الـ embeddings الأصلية، لا يولّد Scout متجهات ولا يضيفها إلى المستندات المفهرسة. ويمكنك مع ذلك تقديم متجه query محسوب مسبقًا باستخدام خيار البحث `vector`. وكما في إعدادات الفهرس الأخرى، نفّذ الأمر `scout:sync-index-settings` بعد تحديث إعدادات المُضمِّن.

لمزيد من المعلومات حول مصادر المُضمِّنات المتاحة وخياراتها، راجع [توثيق البحث الهجين في Meilisearch](https://www.meilisearch.com/docs/capabilities/hybrid_search/getting_started).

<a name="meilisearch-data-types"></a>
#### أنواع البيانات القابلة للبحث

لا ينفّذ Meilisearch عمليات التصفية (`>` و`<` وغيرها) إلا على البيانات ذات النوع (type) الصحيح. لذا عند تخصيص بياناتك القابلة للبحث، تأكد من تحويل القيم الرقمية إلى نوعها الصحيح:

```php
public function toSearchableArray()
{
    return [
        'id' => (int) $this->id,
        'name' => $this->name,
        'price' => (float) $this->price,
    ];
}
```

<a name="typesense-configuration"></a>
### Typesense

<a name="typesense-searchable-data"></a>
#### تجهيز البيانات القابلة للبحث

عند استخدام Typesense، يجب أن تعرّف الـ models القابلة للبحث لديك الدالة `toSearchableArray` التي تحوّل المفتاح الأساسي (primary key) للـ model إلى سلسلة نصية (string) وتاريخ الإنشاء إلى طابع زمني بصيغة UNIX:

```php
/**
 * Get the indexable data array for the model.
 *
 * @return array<string, mixed>
 */
public function toSearchableArray(): array
{
    return array_merge($this->toArray(),[
        'id' => (string) $this->id,
        'created_at' => $this->created_at->timestamp,
    ]);
}
```

وينبغي لك أيضًا تعريف الـ schemas الخاصة بالـ collections في Typesense ضمن ملف `config/scout.php` بتطبيقك. يصف الـ schema الخاص بالـ collection أنواع (type) البيانات لكل حقل قابل للبحث عبر Typesense. ولمزيد من المعلومات عن جميع خيارات الـ schema المتاحة، راجع [توثيق Typesense](https://typesense.org/docs/latest/api/collections.html#schema-parameters).

وإذا احتجت إلى تغيير الـ schema الخاص بالـ collection في Typesense بعد تعريفه، فيمكنك تنفيذ `scout:flush` ثم `scout:import`، وسيحذف ذلك جميع البيانات المفهرسة الحالية ويعيد إنشاء الـ schema. أو يمكنك استخدام الـ API الخاص بـ Typesense لتعديل الـ schema الخاص بالـ collection دون إزالة أي بيانات مفهرسة.

وإذا كان الـ model القابل للبحث لديك يدعم soft delete، فعرّف الحقل `__soft_deleted` في الـ schema المقابل للـ model في Typesense داخل ملف الإعدادات `config/scout.php` بتطبيقك:

```php
User::class => [
    'collection-schema' => [
        'fields' => [
            // ...
            [
                'name' => '__soft_deleted',
                'type' => 'int32',
                'optional' => true,
            ],
        ],
    ],
],
```

<a name="typesense-embeddings"></a>
#### الـ embeddings

لتفعيل البحث الدلالي والهجين، عرّف الإعداد `embedding` وحقل المتجه في إعدادات Typesense الخاصة بالـ model. افتراضيًا، يستخدم Scout [Laravel AI SDK](/docs/{{version}}/ai-sdk) لتوليد الـ embeddings:

```php
use App\Models\Article;

'model-settings' => [
    Article::class => [
        'collection-schema' => [
            'fields' => [
                ['name' => 'title', 'type' => 'string'],
                ['name' => 'embedding', 'type' => 'float[]', 'num_dim' => 1536],
            ],
        ],
        'search-parameters' => ['query_by' => 'title'],
        'embedding' => [
            'attribute' => 'embedding',
            'dimensions' => 1536,
        ],
    ],
],
```

وينبغي أن تُرجع الدالة `toSearchableEmbedding` في الـ model لديك النص المصدر الذي يجب أن يولّد له Scout الـ embedding، أو مصفوفة (array) embedding محسوبة مسبقًا:

```php
public function toSearchableEmbedding(): string|array
{
    return $this->title.' '.$this->body;
}
```

<a name="typesense-dynamic-search-parameters"></a>
#### معاملات البحث الديناميكية

يتيح لك Typesense تعديل [معاملات (parameter) البحث](https://typesense.org/docs/latest/api/search.html#search-parameters) ديناميكيًا عند تنفيذ عملية البحث عبر الدالة `options`:

```php
use App\Models\Todo;

Todo::search('Groceries')->options([
    'query_by' => 'title, description'
])->get();
```

<a name="turbopuffer-configuration"></a>
### Turbopuffer

يتطلب Turbopuffer schema وسمات (attribute) قابلة للبحث لكل model. عرّفها في المصفوفة `model-settings` ضمن إعدادات `turbopuffer` في ملف الإعدادات `scout`:

```php
use App\Models\Article;

'turbopuffer' => [
    // ...
    'model-settings' => [
        Article::class => [
            'searchable-attributes' => [
                'title' => 3,
                'body' => 1,
            ],
            'schema' => [
                'title' => ['type' => 'string', 'full_text_search' => true],
                'body' => ['type' => 'string', 'full_text_search' => true],
                'status' => ['type' => 'string'],
            ],
        ],
    ],
],
```

القيم الرقمية المسندة إلى `searchable-attributes` هي أوزان BM25 نسبية. ففي المثال أعلاه، تسهم المطابقات في عنوان المقال بثلاثة أضعاف ما تسهم به المطابقات في المتن.

ولتفعيل البحث الدلالي والهجين، أضف الإعداد `embedding` وschema المتجه إلى إعدادات الـ model:

```php
'turbopuffer' => [
    // ...
    'model-settings' => [
        Article::class => [
            'searchable-attributes' => [
                'title' => 3,
                'body' => 1,
            ],
            'embedding' => [
                'attribute' => 'embedding',
                'dimensions' => 1536,
            ],
            'schema' => [
                'title' => ['type' => 'string', 'full_text_search' => true],
                'body' => ['type' => 'string', 'full_text_search' => true],
                'embedding' => ['type' => '[1536]f32', 'ann' => true],
            ],
        ],
    ],
],
```

وينبغي أن تُرجع الدالة `toSearchableEmbedding` في الـ model لديك النص المصدر الذي يجب أن يولّد له Scout الـ embedding، أو مصفوفة (array) embedding محسوبة مسبقًا. ويولّد Scout الـ embeddings للنص المصدر باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk).

أو يمكنك استخدام الـ embeddings الأصلية في Turbopuffer دون تثبيت Laravel AI SDK ودون تعريف الدالة `toSearchableEmbedding`. اضبط driver الـ embedding على `turbopuffer` وعرّف schema `embed` على السمة المصدر القابلة للبحث:

```php
'embedding' => [
    'driver' => 'turbopuffer',
    'attribute' => 'embedding_text',
],

'schema' => [
    // ...
    'embedding_text' => [
        'type' => 'string',
        'embed' => [
            'model' => 'voyage/voyage-4',
            'dimensions' => 1024,
            'attribute' => 'embedding',
        ],
    ],
],
```

ويجب تضمين السمة المصدر في مخرجات `toSearchableArray` للـ model.

<a name="indexing"></a>
## فهرسة المحركات الخارجية

> [!NOTE]
> ميزات الفهرسة الموصوفة في هذا القسم تهمّ بالدرجة الأولى عند استخدام محرك خارجي (Algolia أو Meilisearch أو Typesense أو Turbopuffer). أما محرك قاعدة البيانات فيبحث في جداول قاعدة بياناتك مباشرة، فلا يحتاج إلى إدارة فهارس (index) يدوية.

<a name="batch-import"></a>
### الاستيراد في batches

إذا كنت تثبّت Scout في مشروع قائم، فقد تكون لديك أصلًا سجلات في قاعدة البيانات تحتاج إلى استيرادها إلى فهارسك (index). يوفّر Scout أمر Artisan المسمى `scout:import` الذي يمكنك استخدامه لاستيراد جميع سجلاتك الحالية إلى فهارس البحث:

```shell
php artisan scout:import "App\Models\Post"
```

ويمكن استخدام الأمر `scout:queue-import` لاستيراد جميع سجلاتك الحالية عبر [jobs في الـ queue](/docs/{{version}}/queues):

```shell
php artisan scout:queue-import "App\Models\Post" --chunk=500
```

ويمكن استخدام الأمر `flush` لإزالة جميع سجلات model ما من فهارس البحث:

```shell
php artisan scout:flush "App\Models\Post"
```

<a name="modifying-the-import-query"></a>
#### تعديل query الاستيراد

إذا أردت تعديل الـ query المستخدم لجلب جميع الـ models لديك لاستيرادها في batches، فيمكنك تعريف الدالة `makeAllSearchableUsing` في الـ model لديك. وهو مكان مناسب لإضافة أي تحميل للعلاقات (relationship) بأسلوب eager قد يلزم قبل استيراد الـ models لديك:

```php
use Illuminate\Database\Eloquent\Builder;

/**
 * Modify the query used to retrieve models when making all of the models searchable.
 */
protected function makeAllSearchableUsing(Builder $query): Builder
{
    return $query->with('author');
}
```

> [!WARNING]
> عند استخدام queue لاستيراد الـ models في batches، تُجلَب العلاقات المحمَّلة بأسلوب eager بواسطة الدالة `makeAllSearchableUsing` [مرة أخرى بالكامل](/docs/{{version}}/queues#handling-relationships) عند معالجة الـ job، لذا تضيع أي قيود (constraint) طُبّقت عليها. وإذا احتجت إلى تقييد علاقة، فحمّلها بأسلوب eager في الدالة [`makeSearchableUsing`](#modifying-records-before-importing) بدلًا من ذلك، لأنها تعمل داخل الـ job.

<a name="adding-records"></a>
### إضافة السجلات

بعد إضافة الـ trait `Laravel\Scout\Searchable` إلى model، كل ما عليك فعله هو حفظ نسخة (instance) من الـ model (`save`) أو إنشائها (`create`)، وستُضاف تلقائيًا إلى فهرس (index) البحث. وإذا ضبطت Scout [لاستخدام الـ queues](#queueing)، فسينفّذ الـ queue worker هذه العملية في الخلفية:

```php
use App\Models\Order;

$order = new Order;

// ...

$order->save();
```

<a name="adding-records-via-query"></a>
#### إضافة السجلات عبر query

إذا أردت إضافة collection من الـ models إلى فهرس (index) البحث عبر query Eloquent، فيمكنك إلحاق استدعاء الدالة `searchable` بـ query Eloquent. ستقسّم الدالة `searchable` [نتائج الـ query إلى chunks](/docs/{{version}}/eloquent#chunking-results) وتضيف السجلات إلى فهرس البحث. ومرة أخرى، إذا ضبطت Scout لاستخدام الـ queues، فستُستورَد جميع الـ chunks في الخلفية بواسطة الـ queue workers:

```php
use App\Models\Order;

Order::where('price', '>', 100)->searchable();
```

ويمكنك أيضًا استدعاء الدالة `searchable` على نسخة (instance) من علاقة (relationship) Eloquent:

```php
$user->orders()->searchable();
```

أو، إذا كان لديك collection من Eloquent models في الذاكرة بالفعل، فيمكنك استدعاء الدالة `searchable` على نسخة الـ collection لإضافة نسخ الـ models إلى الفهرس المقابل:

```php
$orders->searchable();
```

> [!NOTE]
> يمكن اعتبار الدالة `searchable` عملية «upsert»، أي أنه إذا كان سجل الـ model موجودًا في الفهرس فسيُحدَّث، وإذا لم يكن موجودًا في فهرس البحث فسيُضاف إليه.

<a name="updating-records"></a>
### تحديث السجلات

لتحديث model قابل للبحث، يكفي أن تحدّث خصائص (property) نسخة (instance) الـ model وتحفظه (`save`) في قاعدة بياناتك. وسيحفظ Scout التغييرات تلقائيًا في فهرس (index) البحث:

```php
use App\Models\Order;

$order = Order::find(1);

// Update the order...

$order->save();
```

ويمكنك أيضًا استدعاء الدالة `searchable` على نسخة من query Eloquent لتحديث collection من الـ models. وإذا لم تكن الـ models موجودة في فهرس البحث، فستُنشأ:

```php
Order::where('price', '>', 100)->searchable();
```

وإذا أردت تحديث سجلات فهرس البحث لجميع الـ models في علاقة (relationship) ما، فيمكنك استدعاء `searchable` على نسخة العلاقة:

```php
$user->orders()->searchable();
```

أو، إذا كان لديك collection من Eloquent models في الذاكرة بالفعل، فيمكنك استدعاء الدالة `searchable` على نسخة الـ collection لتحديث نسخ الـ models في الفهرس المقابل:

```php
$orders->searchable();
```

<a name="modifying-records-before-importing"></a>
#### تعديل السجلات قبل الاستيراد

قد تحتاج أحيانًا إلى تجهيز collection من الـ models قبل جعلها قابلة للبحث. فمثلًا، قد ترغب في تحميل علاقة (relationship) بأسلوب eager لتُضاف بيانات العلاقة إلى فهرس (index) البحث بكفاءة. ولتحقيق ذلك، عرّف الدالة `makeSearchableUsing` في الـ model المقابل:

```php
use Illuminate\Database\Eloquent\Collection;

/**
 * Modify the collection of models being made searchable.
 */
public function makeSearchableUsing(Collection $models): Collection
{
    return $models->load('author');
}
```

<a name="conditionally-updating-the-search-index"></a>
#### تحديث فهرس البحث بشروط

افتراضيًا، يعيد Scout فهرسة الـ model المحدَّث بغض النظر عن السمات (attribute) التي تغيّرت. وإذا أردت تخصيص هذا السلوك، فيمكنك تعريف الدالة `searchIndexShouldBeUpdated` في الـ model لديك:

```php
/**
 * Determine if the search index should be updated.
 */
public function searchIndexShouldBeUpdated(): bool
{
    return $this->wasRecentlyCreated || $this->wasChanged(['title', 'body']);
}
```

<a name="removing-records"></a>
### إزالة السجلات

لإزالة سجل من فهرسك (index)، يكفي أن تحذف (`delete`) الـ model من قاعدة البيانات. ويمكن فعل ذلك حتى لو كنت تستخدم [الـ models ذات الـ soft delete](/docs/{{version}}/eloquent#soft-deleting):

```php
use App\Models\Order;

$order = Order::find(1);

$order->delete();
```

وإذا كنت لا تريد جلب الـ model قبل حذف السجل، فيمكنك استخدام الدالة `unsearchable` على نسخة (instance) من query Eloquent:

```php
Order::where('price', '>', 100)->unsearchable();
```

وإذا أردت إزالة سجلات فهرس البحث لجميع الـ models في علاقة (relationship) ما، فيمكنك استدعاء `unsearchable` على نسخة العلاقة:

```php
$user->orders()->unsearchable();
```

أو، إذا كان لديك collection من Eloquent models في الذاكرة بالفعل، فيمكنك استدعاء الدالة `unsearchable` على نسخة الـ collection لإزالة نسخ الـ models من الفهرس المقابل:

```php
$orders->unsearchable();
```

ولإزالة جميع سجلات الـ model من فهرسه المقابل، يمكنك استدعاء الدالة `removeAllFromSearch`:

```php
Order::removeAllFromSearch();
```

<a name="pausing-indexing"></a>
### إيقاف الفهرسة مؤقتًا

قد تحتاج أحيانًا إلى تنفيذ batch من عمليات Eloquent على model دون مزامنة بياناته مع فهرس (index) البحث. يمكنك فعل ذلك باستخدام الدالة `withoutSyncingToSearch`. تقبل هذه الدالة closure واحدًا يُنفَّذ فورًا. ولا تُزامَن أي عمليات على الـ model تجري داخل الـ closure مع فهرس الـ model:

```php
use App\Models\Order;

Order::withoutSyncingToSearch(function () {
    // Perform model actions...
});
```

<a name="conditionally-searchable-model-instances"></a>
### نُسخ الـ models القابلة للبحث بشروط

قد تحتاج أحيانًا إلى جعل الـ model قابلًا للبحث في ظروف معينة فقط. فمثلًا، تخيّل أن لديك الـ model `App\Models\Post` الذي قد يكون في إحدى حالتين: «مسودة» و«منشور». وقد ترغب في السماح بالبحث في المنشورات «المنشورة» فقط. ولتحقيق ذلك، يمكنك تعريف الدالة `shouldBeSearchable` في الـ model لديك:

```php
/**
 * Determine if the model should be searchable.
 */
public function shouldBeSearchable(): bool
{
    return $this->isPublished();
}
```

لا تُطبَّق الدالة `shouldBeSearchable` إلا عند معالجة الـ models عبر الدالتين `save` و`create` أو الـ queries أو العلاقات (relationship). أما جعل الـ models أو الـ collections قابلة للبحث مباشرةً باستخدام الدالة `searchable` فيتجاوز نتيجة الدالة `shouldBeSearchable`.

> [!WARNING]
> لا تنطبق الدالة `shouldBeSearchable` عند استخدام محرك «database» في Scout، لأن جميع البيانات القابلة للبحث تُخزَّن دائمًا في قاعدة البيانات. ولتحقيق سلوك مماثل عند استخدام محرك قاعدة البيانات، استخدم [عبارات Where](#where-clauses) بدلًا من ذلك.

<a name="searching"></a>
## البحث

يمكنك بدء البحث في model باستخدام الدالة `search`. تقبل الدالة `search` سلسلة نصية (string) واحدة تُستخدم للبحث في الـ models لديك. ثم ألحق استدعاء الدالة `get` بـ query البحث لجلب الـ Eloquent models المطابقة للـ query المعطى:

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->get();
```

ولأن عمليات البحث في Scout تُرجع collection من الـ Eloquent models، يمكنك حتى إرجاع النتائج مباشرةً من route أو controller وستُحوَّل تلقائيًا إلى JSON:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/search', function (Request $request) {
    return Order::search($request->search)->get();
});
```

وإذا أردت الحصول على نتائج البحث الخام قبل تحويلها إلى Eloquent models، فيمكنك استخدام الدالة `raw`:

```php
$orders = Order::search('Star Trek')->raw();
```

<a name="semantic-search"></a>
### البحث الدلالي

تدعم محركات database وMeilisearch وTypesense وTurbopuffer البحث الدلالي، وهو يطابق السجلات بحسب معنى الـ query. وعندما يولّد Scout الـ embeddings، يتطلب البحث الدلالي والهجين [Laravel AI SDK](/docs/{{version}}/ai-sdk). أما [الـ embeddings الأصلية في Typesense](#typesense-embeddings) و[الـ embeddings الأصلية في Turbopuffer](#turbopuffer-configuration) ومتجهات الـ queries المحسوبة مسبقًا فلا تتطلب Laravel AI SDK.

بعد ضبط الـ embeddings للمحرك المختار، استدعِ الدالة `semantic` على query البحث:

```php
$articles = Article::search('staying cool in the summer')
    ->semantic()
    ->get();
```

ويمكنك تحديد حد أدنى للتشابه إذا كان المحرك المختار يدعمه:

```php
$articles = Article::search('renewable energy storage')
    ->semantic(minSimilarity: 0.6)
    ->get();
```

وللجمع بين البحث النصي الكامل والبحث الدلالي، استخدم الدالة `hybrid`. وتتحكم وسيطاها (argument) الأولان في الأوزان النسبية للنتائج النصية والدلالية:

```php
$articles = Article::search('renewable energy storage')
    ->hybrid(textWeight: 1, semanticWeight: 2)
    ->get();
```

<a name="custom-indexes"></a>
#### الفهارس المخصصة

عند البحث باستخدام محركات خارجية، تُنفَّذ queries البحث عادةً على الفهرس (index) الذي تحدده الدالة [searchableAs](#configuring-model-indexes) في الـ model. لكن يمكنك استخدام الدالة `within` لتحديد فهرس مخصص يُبحث فيه بدلًا من ذلك:

```php
$orders = Order::search('Star Trek')
    ->within('tv_shows_popularity_desc')
    ->get();
```

<a name="where-clauses"></a>
### عبارات Where

يتيح لك Scout إضافة عبارات «where» إلى queries البحث. فمثلًا، تفيد فحوص المساواة البسيطة في حصر queries البحث بمعرّف المالك:

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->where('user_id', 1)->get();
```

ويمكنك أيضًا استخدام معاملات المقارنة (operator) `=` و`!=` و`<` و`>` و`>=` و`<=` لبناء queries أكثر تقدمًا:

```php
Order::search('Star Trek')
  ->where('status', '=', 'completed')
  ->where('is_refunded', '!=', true)
  ->where('total_price', '>', 100)
  ->where('shipping_cost', '<', 20)
  ->where('discount_percent', '>=', 10)
  ->where('item_count', '<=', 5)
  ->get();
```

وإضافة إلى ذلك، يمكن استخدام الدالة `whereIn` للتحقق من أن قيمة عمود ما موجودة ضمن المصفوفة (array) المعطاة:

```php
$orders = Order::search('Star Trek')->whereIn(
    'status', ['open', 'paid']
)->get();
```

وتتحقق الدالة `whereNotIn` من أن قيمة العمود المعطى غير موجودة في المصفوفة المعطاة:

```php
$orders = Order::search('Star Trek')->whereNotIn(
    'status', ['closed']
)->get();
```

> [!WARNING]
> إذا كان تطبيقك يستخدم Meilisearch، فيجب أن تضبط [السمات (attribute) القابلة للتصفية](#meilisearch-index-settings) في تطبيقك قبل استخدام عبارات «where» في Scout.

<a name="customizing-the-eloquent-results-query"></a>
#### تخصيص query نتائج Eloquent

بعد أن يجلب Scout قائمة بالـ Eloquent models المطابقة من محرك البحث في تطبيقك، يُستخدم Eloquent لجلب جميع الـ models المطابقة بمفاتيحها الأساسية (primary key). ويمكنك تخصيص هذا الـ query باستدعاء الدالة `query`. تقبل الدالة `query` closure يستقبل نسخة (instance) من الـ query builder في Eloquent وسيطًا (argument):

```php
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;

$orders = Order::search('Star Trek')
    ->query(fn (Builder $query) => $query->with('invoices'))
    ->get();
```

وعند استخدام محرك خارجي، يُستدعى هذا الـ callback بعد أن تكون الـ models المعنية قد جُلبت بالفعل من محرك البحث، لذا لا ينبغي استخدامه في «تصفية» النتائج؛ استخدم [عبارات where في Scout](#where-clauses) بدلًا من ذلك. أما عند استخدام محرك قاعدة البيانات، فتُطبَّق قيود (constraint) الدالة `query` مباشرةً على query قاعدة البيانات، لذا يمكنك استخدامها للتصفية أيضًا.

<a name="pagination"></a>
### الـ pagination

إضافة إلى جلب collection من الـ models، يمكنك تقسيم نتائج البحث إلى صفحات باستخدام الدالة `paginate`. تُرجع هذه الدالة نسخة (instance) من `Illuminate\Pagination\LengthAwarePaginator` تمامًا كما لو [قسّمت query Eloquent تقليديًا إلى صفحات](/docs/{{version}}/pagination):

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->paginate();
```

ويمكنك تحديد عدد الـ models المطلوب جلبها في كل صفحة بتمرير العدد وسيطًا (argument) أول إلى الدالة `paginate`:

```php
$orders = Order::search('Star Trek')->paginate(15);
```

وعند استخدام محرك قاعدة البيانات، يمكنك أيضًا استخدام الدالة `simplePaginate`. فعلى عكس `paginate` الذي يجلب العدد الإجمالي للسجلات المطابقة لتتمكن من عرض أرقام الصفحات، يكتفي `simplePaginate` بتحديد ما إذا كانت هناك نتائج أخرى بعد الصفحة الحالية، مما يجعله أكثر كفاءة مع مجموعات البيانات الكبيرة التي تحتاج فيها إلى رابطي «السابق» و«التالي» فقط:

```php
$orders = Order::search('Star Trek')->simplePaginate(15);
```

وبعد جلب النتائج، يمكنك عرضها وإظهار روابط الصفحات باستخدام [Blade](/docs/{{version}}/blade) تمامًا كما لو قسّمت query Eloquent تقليديًا إلى صفحات:

```html
<div class="container">
    @foreach ($orders as $order)
        {{ $order->price }}
    @endforeach
</div>

{{ $orders->links() }}
```

وبالطبع، إذا أردت جلب نتائج الـ pagination بصيغة JSON، فيمكنك إرجاع نسخة الـ paginator مباشرةً من route أو controller:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/orders', function (Request $request) {
    return Order::search($request->input('query'))->paginate(15);
});
```

> [!WARNING]
> بما أن محركات البحث لا تعرف تعريفات الـ global scopes في الـ Eloquent models لديك، فلا ينبغي استخدام الـ global scopes في التطبيقات التي تستخدم الـ pagination في Scout. وإلا فأعد إنشاء قيود (constraint) الـ global scope عند البحث عبر Scout.

<a name="soft-deleting"></a>
### الـ soft delete

إذا كانت الـ models المفهرسة لديك [تستخدم الـ soft delete](/docs/{{version}}/eloquent#soft-deleting) وتحتاج إلى البحث في الـ models المحذوفة بأسلوب soft delete، فاضبط الخيار `soft_delete` في ملف الإعدادات `config/scout.php` على `true`:

```php
'soft_delete' => true,
```

وعندما يكون خيار الإعداد هذا `true`، لا يزيل Scout الـ models المحذوفة بأسلوب soft delete من فهرس (index) البحث. بل يضبط سمة (attribute) مخفية اسمها `__soft_deleted` على السجل المفهرس. وعندئذٍ يمكنك استخدام الدالة `withTrashed` أو `onlyTrashed` لجلب السجلات المحذوفة بأسلوب soft delete عند البحث:

```php
use App\Models\Order;

// Include trashed records when retrieving results...
$orders = Order::search('Star Trek')->withTrashed()->get();

// Only include trashed records when retrieving results...
$orders = Order::search('Star Trek')->onlyTrashed()->get();
```

> [!NOTE]
> عندما تستخدم `forceDelete` لتحذف نهائيًا model سبق حذفه بأسلوب soft delete، يزيله Scout من فهرس البحث تلقائيًا.

<a name="customizing-engine-searches"></a>
### تخصيص عمليات بحث المحرك

إذا احتجت إلى تخصيص متقدم لسلوك البحث في محرك ما، فيمكنك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `search`. فمثلًا، يمكنك استخدام هذا الـ callback لإضافة بيانات الموقع الجغرافي إلى خيارات البحث قبل تمرير query البحث إلى Algolia:

```php
use Algolia\AlgoliaSearch\SearchIndex;
use App\Models\Order;

Order::search(
    'Star Trek',
    function (SearchIndex $algolia, string $query, array $options) {
        $options['body']['query']['bool']['filter']['geo_distance'] = [
            'distance' => '1000km',
            'location' => ['lat' => 36, 'lon' => 111],
        ];

        return $algolia->search($query, $options);
    }
)->get();
```

<a name="custom-engines"></a>
## المحركات المخصصة

<a name="writing-the-engine"></a>
#### كتابة المحرك

إذا لم يلبِّ أيٌّ من محركات البحث المدمجة في Scout احتياجاتك، فيمكنك كتابة محركك المخصص وتسجيله لدى Scout. ينبغي أن يوسّع محركك الصنف (class) المجرّد `Laravel\Scout\Engines\Engine`. ويحتوي هذا الصنف المجرّد على ثماني دوال (method) يجب أن ينفّذها (implement) محركك المخصص:

```php
use Laravel\Scout\Builder;

abstract public function update($models);
abstract public function delete($models);
abstract public function search(Builder $builder);
abstract public function paginate(Builder $builder, $perPage, $page);
abstract public function mapIds($results);
abstract public function map(Builder $builder, $results, $model);
abstract public function getTotalCount($results);
abstract public function flush($model);
```

وقد يفيدك الاطلاع على تنفيذ هذه الدوال في الصنف `Laravel\Scout\Engines\AlgoliaEngine`. سيمنحك هذا الصنف نقطة انطلاق جيدة لتعلّم كيفية تنفيذ كل دالة منها في محركك الخاص.

<a name="registering-the-engine"></a>
#### تسجيل المحرك

بعد كتابة محركك المخصص، يمكنك تسجيله لدى Scout باستخدام الدالة `extend` في مدير محركات Scout. ويمكن استخراج مدير محركات Scout من الـ service container في Laravel. استدعِ الدالة `extend` من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` أو في أي service provider آخر يستخدمه تطبيقك:

```php
use App\ScoutExtensions\MySqlSearchEngine;
use Laravel\Scout\EngineManager;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    resolve(EngineManager::class)->extend('mysql', function () {
        return new MySqlSearchEngine;
    });
}
```

وبعد تسجيل محركك، يمكنك تحديده بوصفه `driver` الافتراضي لـ Scout في ملف الإعدادات `config/scout.php` بتطبيقك:

```php
'driver' => 'mysql',
```
