# Laravel Scout

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [استخدام قوائم الانتظار](#queueing)
- [المتطلبات المسبقة للمشغّلات](#driver-prerequisites)
    - [Algolia](#algolia)
    - [Meilisearch](#meilisearch)
    - [Typesense](#typesense)
    - [Turbopuffer](#turbopuffer)
- [الإعدادات](#configuration)
    - [ضبط البيانات القابلة للبحث](#configuring-searchable-data)
- [محركا قاعدة البيانات والمجموعة](#database-and-collection-engines)
    - [محرك قاعدة البيانات](#database-engine)
    - [محرك المجموعة](#collection-engine)
- [إعدادات المحركات الخارجية](#third-party-engine-configuration)
    - [ضبط فهارس النماذج](#configuring-model-indexes)
    - [Algolia](#algolia-configuration)
    - [Meilisearch](#meilisearch-configuration)
    - [Typesense](#typesense-configuration)
    - [Turbopuffer](#turbopuffer-configuration)
- [فهرسة المحركات الخارجية](#indexing)
    - [الاستيراد الدفعي](#batch-import)
    - [إضافة السجلات](#adding-records)
    - [تحديث السجلات](#updating-records)
    - [إزالة السجلات](#removing-records)
    - [إيقاف الفهرسة مؤقتًا](#pausing-indexing)
    - [نسخ النماذج القابلة للبحث بشروط](#conditionally-searchable-model-instances)
- [البحث](#searching)
    - [عبارات Where](#where-clauses)
    - [البحث الدلالي](#semantic-search)
    - [التقسيم إلى صفحات](#pagination)
    - [الحذف الناعم](#soft-deleting)
    - [تخصيص عمليات بحث المحرك](#customizing-engine-searches)
- [المحركات المخصصة](#custom-engines)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Scout](https://github.com/laravel/scout) حلًا بسيطًا قائمًا على المشغّلات (drivers) لإضافة البحث النصي الكامل إلى [نماذج Eloquent](/docs/{{version}}/eloquent). وباستخدام مراقبي النماذج (model observers)، يُبقي Scout فهارس البحث متزامنة تلقائيًا مع سجلات Eloquent.

يأتي Scout مع محرك `database` مدمج يستخدم فهارس النص الكامل في MySQL / PostgreSQL وعبارات `LIKE` للبحث في قاعدة بياناتك الحالية، دون الحاجة إلى أي خدمة خارجية. وهذا يكفي معظم التطبيقات. وللاطلاع على نظرة عامة على جميع خيارات البحث المتاحة في Laravel، راجع [توثيق البحث](/docs/{{version}}/search).

ويتضمن Scout أيضًا مشغّلات لـ[Algolia](https://www.algolia.com/) و[Meilisearch](https://www.meilisearch.com) و[Typesense](https://typesense.org) و[Turbopuffer](https://turbopuffer.com) لمن يحتاج إلى ميزات مثل التسامح مع الأخطاء الإملائية، أو التصفية بالأوجه (faceted filtering)، أو البحث المتجهي، أو البحث الجغرافي على نطاق واسع جدًا. كما يتوفر مشغّل «collection» للتطوير المحلي، ويمكنك كتابة [محركات مخصصة](#custom-engines) أيضًا.

<a name="installation"></a>
## التثبيت

ثبّت Scout أولًا عبر مدير الحزم Composer:

```shell
composer require laravel/scout
```

بعد تثبيت Scout، انشر ملف إعدادات Scout باستخدام أمر Artisan المسمى `vendor:publish`. سينشر هذا الأمر ملف الإعدادات `scout.php` في المجلد `config` بتطبيقك:

```shell
php artisan vendor:publish --provider="Laravel\Scout\ScoutServiceProvider"
```

وأخيرًا، أضف السمة (trait) `Laravel\Scout\Searchable` إلى النموذج الذي تريد جعله قابلًا للبحث. تسجّل هذه السمة مراقب نموذج يُبقي النموذج متزامنًا تلقائيًا مع مشغّل البحث:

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
### استخدام قوائم الانتظار

عند استخدام محرك غير `database` أو `collection`، ننصحك بشدة بإعداد [مشغّل قائمة انتظار](/docs/{{version}}/queues) (queue driver) قبل استخدام المكتبة. فتشغيل عامل قائمة الانتظار (queue worker) يتيح لـScout وضع جميع العمليات التي تزامن بيانات نموذجك مع فهارس البحث في قائمة الانتظار، مما يحسّن أوقات استجابة واجهة الويب في تطبيقك كثيرًا.

بعد إعداد مشغّل قائمة الانتظار، اضبط قيمة الخيار `queue` في ملف الإعدادات `config/scout.php` على `true`:

```php
'queue' => true,
```

وحتى عندما يكون الخيار `queue` مضبوطًا على `false`، تذكّر أن بعض مشغّلات Scout مثل Algolia وMeilisearch تفهرس السجلات بشكل غير متزامن دائمًا. أي أنه حتى لو اكتملت عملية الفهرسة داخل تطبيق Laravel، فقد لا يعكس محرك البحث نفسه السجلات الجديدة والمحدَّثة فورًا.

ولتحديد الاتصال وقائمة الانتظار اللذين تستخدمهما مهام Scout، يمكنك تعريف خيار الإعداد `queue` على شكل مصفوفة:

```php
'queue' => [
    'connection' => 'redis',
    'queue' => 'scout'
],
```

وبالطبع، إذا خصصت الاتصال وقائمة الانتظار اللذين تستخدمهما مهام Scout، فعليك تشغيل عامل قائمة انتظار لمعالجة المهام على ذلك الاتصال وتلك القائمة:

```shell
php artisan queue:work redis --queue=scout
```

<a name="unique-jobs"></a>
#### المهام الفريدة

في التطبيقات كثيرة عمليات الكتابة، قد ترغب في منع Scout من وضع مهام مكررة في قائمة الانتظار لسجلات النموذج نفسها. يمكنك تفعيل مهام الفهرسة الفريدة بتسجيل صنفَي المهام `MakeSearchableUniquely` و`RemoveFromSearchUniquely`، وعادةً ما يتم ذلك داخل التابع `boot` في مزوّد خدمة (service provider):

```php
use Laravel\Scout\Jobs\MakeSearchableUniquely;
use Laravel\Scout\Jobs\RemoveFromSearchUniquely;
use Laravel\Scout\Scout;

Scout::makeSearchableUsing(MakeSearchableUniquely::class);
Scout::removeFromSearchUsing(RemoveFromSearchUniquely::class);
```

تستخدم هذه المهام [أقفال المهام الفريدة](/docs/{{version}}/queues#unique-jobs) في Laravel لتجنّب إرسال عمليات فهرسة مكررة إلى قائمة الانتظار لسجلات النموذج القابلة للبحث نفسها ما دامت مهمة مطابقة موجودة فيها بالفعل.

<a name="job-attempts-and-backoff"></a>
#### محاولات المهام ومهلة التراجع

قد تكون بعض محركات البحث غير متاحة أحيانًا أو بطيئة في الاستجابة، مما يتسبب في فشل مهام الفهرسة في Scout. ولمنح محرك البحث وقتًا ليتعافى، يمكنك ضبط [الحد الأقصى للمحاولات](/docs/{{version}}/queues#max-attempts) و[مهلة التراجع](/docs/{{version}}/queues#dealing-with-failed-jobs) (backoff) و[الحد الأقصى للاستثناءات](/docs/{{version}}/queues#max-exceptions) للمهمتين `MakeSearchable` و`RemoveFromSearch` بإضافة الخيار `jobs` إلى ملف الإعدادات `config/scout.php`:

```php
'jobs' => [
    'tries' => 3,
    'backoff' => [1, 5, 10],
    'max_exceptions' => 2,
],
```

وإذا سجلت أصناف مهام مخصصة باستخدام التابع `Scout::makeSearchableUsing` أو `Scout::removeFromSearchUsing`، فإن أي قيم لـ`tries` أو `backoff` أو `maxExceptions` تعرّفها تلك الأصناف تكون لها الأولوية على هذه الخيارات.

<a name="driver-prerequisites"></a>
## المتطلبات المسبقة للمشغّلات

<a name="algolia"></a>
### Algolia

عند استخدام مشغّل Algolia، اضبط بيانات اعتماد Algolia، أي `id` و`secret`، في ملف الإعدادات `config/scout.php`. وبعد ضبطها، ستحتاج أيضًا إلى تثبيت حزمة Algolia PHP SDK عبر مدير الحزم Composer:

```shell
composer require algolia/algoliasearch-client-php
```

<a name="meilisearch"></a>
### Meilisearch

[Meilisearch](https://www.meilisearch.com) محرك بحث سريع ومفتوح المصدر يدعم البحث النصي الكامل والدلالي والهجين. وإذا لم تكن متأكدًا من كيفية تثبيت Meilisearch على جهازك المحلي، فيمكنك استخدام [Laravel Sail](/docs/{{version}}/sail#meilisearch)، وهي بيئة التطوير المعتمدة رسميًا من Laravel والمبنية على Docker. أما في بيئة الإنتاج، فيمكنك [استضافة](https://www.meilisearch.com/docs/learn/self_hosted/getting_started_with_self_hosted_meilisearch) Meilisearch بنفسك أو استخدام [Meilisearch Cloud](https://www.meilisearch.com/cloud).

عند استخدام مشغّل Meilisearch ستحتاج إلى تثبيت حزمة Meilisearch PHP SDK عبر مدير الحزم Composer:

```shell
composer require meilisearch/meilisearch-php http-interop/http-factory-guzzle
```

ثم اضبط متغير البيئة `SCOUT_DRIVER` وبيانات اعتماد Meilisearch، أي `host` و`key`، في ملف `.env` الخاص بتطبيقك:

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

للبدء باستخدام Typesense مع Scout، ثبّت حزمة Typesense PHP SDK عبر مدير الحزم Composer:

```shell
composer require typesense/typesense-php
```

ثم اضبط متغير البيئة `SCOUT_DRIVER` وبيانات اعتماد Typesense، أي المضيف ومفتاح API، في ملف .env الخاص بتطبيقك:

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

يمكنك العثور على إعدادات إضافية وتعريفات المخطط (schema) لمجموعات Typesense (collections) في ملف الإعدادات `config/scout.php` بتطبيقك. ولمزيد من المعلومات حول Typesense، راجع [توثيق Typesense](https://typesense.org/docs/guide/#quick-start).

<a name="turbopuffer"></a>
### Turbopuffer

[Turbopuffer](https://turbopuffer.com) محرك بحث يدعم البحث النصي الكامل والدلالي والهجين. لاستخدام مشغّل Turbopuffer، اضبط متغير البيئة `SCOUT_DRIVER` وحدّد مفتاح API الخاص بـTurbopuffer:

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

افتراضيًا، تُحفظ الصيغة الكاملة الناتجة عن `toArray` للنموذج في فهرس البحث الخاص به. وإذا أردت تخصيص البيانات التي تُزامَن مع فهرس البحث، فيمكنك تجاوز (override) التابع `toSearchableArray` في النموذج:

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

أو يمكنك سرد الحقول القابلة للبحث في النموذج باستخدام سمة PHP (attribute) `SearchUsing`. سيبني Scout المصفوفة القابلة للبحث للنموذج من هذه الحقول، فلا تحتاج إلى تعريف التابع `toSearchableArray`. ويمكنك تضمين سمات النماذج المرتبطة بصيغة «النقاط» (dot notation)، والقيم داخل أعمدة JSON باستخدام معامل العملية `->` (operator):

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

ستحتوي المصفوفة القابلة للبحث لهذا النموذج على `title` و`body` الخاصين بالمنشور، والقيمة `subtitle` داخل عمود JSON المسمى `meta`، واسم كاتبه، وقائمة بأسماء وسومه. وسيحمّل Scout علاقتَي `author` و`tags` تحميلًا مبكرًا (eager loading) قبل فهرسة النماذج. وعند استخدام [محرك قاعدة البيانات](#database-engine)، يُبحث في الحقول المرتبطة باستعلام «where exists» على جدول النموذج المرتبط.

وسمة PHP `SearchUsing` موروثة، لذا فإن النماذج التي توسّع `Post` سيُبحث فيها بالحقول نفسها.

تُفهرس الحقول المرتبطة وحقول JSON على شكل كائنات متداخلة، لذا تحتوي المصفوفة القابلة للبحث أعلاه على كائن `author` فيه المفتاح `name`. وإذا أردت فهرسة حقل تحت اسم مسطّح بدلًا من ذلك، فامنحه اسمًا مستعارًا (alias) باستخدام مفتاح نصي:

```php
#[SearchUsing(['title', 'body', 'subtitle' => 'meta->subtitle', 'author' => 'author.name', 'tags' => 'tags.name'])]
class Post extends Model
{
    use Searchable;
}
```

يُفهرس الحقل ذو الاسم المستعار تحت اسمه المستعار، لذا تحتوي المصفوفة القابلة للبحث لهذا النموذج على المفاتيح `subtitle` و`author` و`tags`. ويمكنك استخدام الاسم المستعار في [عبارات Where](#where-clauses) على جميع المحركات، وفي أي موضع يقبل مسار الحقل، مثل سمة PHP `SearchUsingPrefix`. وعند استخدام محركَي database أو collection، يترجم Scout عبارة where المكتوبة على اسم مستعار إلى استعلام على النموذج المرتبط أو على عمود JSON:

```php
$posts = Post::search('Laravel')->where('author', 'Taylor Otwell')->get();
```

> [!NOTE]
> لا تستطيع المحركات الخارجية التصفية إلا على الحقول الموجودة في المصفوفة القابلة للبحث للنموذج، لذا يجب إدراج أي حقل تصفّي به في سمة PHP `SearchUsing`.

<a name="configuring-search-engines-per-model"></a>
#### ضبط محرك كل نموذج

عند البحث، يستخدم Scout عادةً محرك البحث الافتراضي المحدد في ملف الإعدادات `scout` بتطبيقك. لكن يمكن تغيير محرك البحث لنموذج معيّن بتجاوز التابع `searchableUsing` في النموذج:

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
## محركا قاعدة البيانات والمجموعة

<a name="database-engine"></a>
### محرك قاعدة البيانات

> [!WARNING]
> يدعم محرك قاعدة البيانات حاليًا MySQL وPostgreSQL، وكلاهما يوفّر فهرسة سريعة للنص الكامل في الأعمدة.

يستخدم المحرك `database` فهارس النص الكامل في MySQL / PostgreSQL وعبارات `LIKE` للبحث مباشرة في قاعدة بياناتك الحالية. وهو في كثير من التطبيقات أبسط الطرق وأكثرها عملية لإضافة البحث، دون الحاجة إلى خدمة خارجية أو بنية تحتية إضافية.

لاستخدام محرك قاعدة البيانات، اضبط متغير البيئة `SCOUT_DRIVER` على `database`:

```ini
SCOUT_DRIVER=database
```

بعد الإعداد، يمكنك [تعريف بياناتك القابلة للبحث](#configuring-searchable-data) والبدء في [تنفيذ استعلامات البحث](#searching) على نماذجك. وعلى عكس المحركات الخارجية، لا يحتاج محرك قاعدة البيانات إلى خطوة فهرسة منفصلة، فهو يبحث في جداول قاعدة بياناتك مباشرة.

<a name="database-semantic-and-hybrid-search"></a>
#### البحث الدلالي والهجين

يدعم محرك قاعدة البيانات البحث الدلالي والهجين عند استخدام PostgreSQL مع الامتداد `pgvector`. للبدء، أضف إلى جدول نموذجك عمودًا متجهيًا يقبل القيمة `null` وفهرس نص كامل. ويجب أن يقبل العمود المتجهي القيمة `null` لأن Scout يخزّن التضمين (embedding) بعد حفظ النموذج:

```php
Schema::ensureVectorExtensionExists();

Schema::table('articles', function (Blueprint $table) {
    // ...

    $table->vector('embedding', dimensions: 1536)->nullable();
    $table->vectorIndex('embedding');
    $table->fullText(['title', 'body']);
});
```

بعد ذلك، عرّف التابع `toSearchableEmbedding` في النموذج. يمكن لهذا التابع أن يُرجع النص المصدر الذي ينبغي لـScout تضمينه، أو مصفوفة تضمين محسوبة مسبقًا. ويخزّن Scout التضمينات افتراضيًا في العمود `embedding`؛ ولاستخدام عمود آخر، عرّف التابع `searchableEmbeddingColumn` في النموذج.

#### تخصيص استراتيجيات البحث في قاعدة البيانات

افتراضيًا، ينفّذ محرك قاعدة البيانات استعلام `LIKE` على كل سمة في النموذج [ضبطتها قابلة للبحث](#configuring-searchable-data). لكن يمكنك إسناد استراتيجيات بحث أكثر كفاءة إلى أعمدة محددة. فسمة PHP `SearchUsingFullText` تستخدم فهرس النص الكامل في قاعدة بياناتك لذلك العمود، بينما تطابق `SearchUsingPrefix` بداية النصوص فقط (`example%`) بدلًا من البحث داخل النص كله (`%example%`).

لتعريف هذا السلوك، أسند سمات PHP (attributes) إلى التابع `toSearchableArray` في نموذجك. وتستمر الأعمدة التي لا تحمل سمة في استخدام الاستراتيجية الافتراضية `LIKE`:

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

ويمكن أيضًا إسناد هذه السمات إلى صنف النموذج نفسه، إلى جانب سمة PHP [SearchUsing](#configuring-searchable-data). وعندما تُسنَد السمة نفسها إلى التابع `toSearchableArray`، تكون الأولوية للسمة المسندة إلى التابع:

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

وعند البحث في حقل مرتبط، مثل `company.name`، يستخدم Scout استراتيجيات البحث الخاصة بالنموذج المرتبط. فمثلًا، إذا أسند النموذج `Company` سمة PHP `SearchUsingFullText` إلى عموده `name`، فسيُبحث في الحقل `company.name` باستخدام فهرس النص الكامل. ويمكنك أيضًا إسناد سمة PHP `SearchUsingPrefix` إلى حقل مرتبط مباشرةً.

> [!WARNING]
> قبل تحديد أن عمودًا ما يجب أن يستخدم قيود استعلام النص الكامل، تأكد من أنه مُسنَد إليه [فهرس نص كامل](/docs/{{version}}/migrations#available-index-types).

<a name="postgresql-full-text-search"></a>
#### البحث النصي الكامل في PostgreSQL

عند استخدام PostgreSQL، يستطيع Scout البحث في أعمدة `tsvector` المخزّنة لإجراء بحث نصي كامل مفهرس وموزون. للبدء، استخدم التابع `searchable` في تهجير (migration) لإضافة العمود المولَّد `search_vector` وفهرس GIN الخاص به:

```php
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

Schema::table('posts', function (Blueprint $table) {
    $table->searchable(['title' => 'A', 'body' => 'D']);
});
```

تتراوح أوزان الأعمدة من `A` (الأعلى) إلى `D` (الأدنى). ويمكنك أيضًا تمرير قائمة بأسماء الأعمدة دون أوزان، مثل `['title', 'body']`، لإسناد الوزن الافتراضي `D` إلى كل عمود. ويحدّث PostgreSQL العمود المولَّد تلقائيًا عند تغيّر الأعمدة المصدر.

بعد ذلك، طبّق سمة PHP `SearchUsingFullText` على التابع `toSearchableArray` في نموذجك، مع ضبط الخيار `vector` على `true`:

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

يكفي اسم العمود فقط؛ إذ يبحث Scout في القيمة المخزّنة مباشرة. أرجِع عمود المتجه وحده لتجنّب إضافة عبارات `LIKE` لسمات أخرى، لأنها قد تمنع PostgreSQL من استخدام فهرس GIN.

ويقبل التابع `searchable` أيضًا إعداد البحث النصي، وأعمدة فهارس trigram، واسمًا مخصصًا لعمود المتجه:

```php
$table->searchable(
    columns: ['title' => 'A', 'body' => 'D'],
    language: 'english',
    trigram: ['title'],
    tsvector: 'search_vector',
);
```

ولإزالة العمود المولَّد وفهارسه عند التراجع عن تهجير، استخدم التابع `dropSearchable` مع تمرير أعمدة trigram نفسها واسم عمود المتجه نفسه:

```php
Schema::table('posts', function (Blueprint $table) {
    $table->dropSearchable(trigram: ['title'], tsvector: 'search_vector');
});
```

#### خيارات البحث في PostgreSQL

يمكنك تخصيص البحث النصي الكامل في PostgreSQL باستخدام الوسيط الثاني لسمة PHP `SearchUsingFullText`:

| الخيار | الوصف | الافتراضي |
| --- | --- | --- |
| `vector` | هل أعمدة النص الكامل هي أعمدة `tsvector` مخزّنة. | `false` |
| `language` | إعداد البحث النصي، مثل `english` أو `public.english_unaccent`. | `english` |
| `mode` | صياغة الاستعلام: `plain` أو `phrase` أو `websearch` أو `raw`. | `plain` |
| `rank` | دالة الترتيب: `ts_rank` أو `ts_rank_cd`. | `ts_rank` |
| `trigram` | اسم عمود أو مصفوفة أعمدة للمطابقة المتسامحة مع الأخطاء الإملائية. | لا شيء |
| `trigram_mode` | هل تُستخدم مطابقة trigram احتياطيًا (`fallback`) أم تُمزج مع نتائج النص الكامل باستخدام `blend`. | `fallback` |

يبحث الوضع `plain` عن جميع مصطلحات الاستعلام، بينما يطابق الوضع `phrase` المصطلحات بالترتيب. ويدعم الوضع `websearch` صياغة البحث على الويب، مثل العبارات بين علامات الاقتباس والمصطلحات المستبعدة، ويقبل الوضع `raw` صياغة `tsquery` الخاصة بـPostgreSQL. وعند البحث في عمود متجه مخزّن، يجب أن يطابق `language` إعداد البحث النصي المستخدم في توليد العمود.

ولتفعيل التسامح مع الأخطاء الإملائية، حدّد أعمدة trigram في التهجير وفي خيارات السمة معًا:

```php
#[SearchUsingFullText(['search_vector'], ['vector' => true, 'trigram' => ['title']])]
public function toSearchableArray(): array
{
    return ['search_vector' => null];
}
```

افتراضيًا، لا يعيد Scout محاولة البحث بمطابقة trigram إلا عندما لا يُرجع البحث الأولي أي نتائج. اضبط `trigram_mode` على `blend` لتضمين مطابقات trigram مع مطابقات النص الكامل وإدخال تشابه trigram في ترتيب الصلة.

> [!WARNING]
> تتطلب مطابقة trigram أن يكون الامتداد `pg_trgm` متاحًا في مسار البحث الخاص بالاتصال. وعند تحديد أعمدة trigram، ينشئ تابع التهجير `searchable` هذا الامتداد، لذا يجب أن يملك مستخدم قاعدة البيانات الذي ينفّذ التهجيرات صلاحية إنشائه.

ويمكنك تجاوز الخيارات `mode` و`language` و`rank` و`trigram` و`trigram_mode` لعملية بحث واحدة باستخدام التابع `options`:

```php
$posts = Post::search('"laravel scout"')->options(['mode' => 'websearch'])->get();
```

<a name="collection-engine"></a>
### محرك المجموعة

صُمّم المحرك «collection» للنماذج الأولية السريعة، ومجموعات البيانات الصغيرة جدًا (بضع مئات من السجلات)، أو لتشغيل الاختبارات. فهو يجلب جميع السجلات الممكنة من قاعدة بياناتك ويستخدم الدالة المساعدة `Str::is` في Laravel لتصفيتها في PHP، لذا لا يتطلب أي فهرسة أو ميزات خاصة بقاعدة بيانات معيّنة. وفيما يتجاوز الحالات البسيطة، ينبغي استخدام [محرك قاعدة البيانات](#database-engine) بدلًا منه.

لاستخدام محرك المجموعة، يمكنك ببساطة ضبط قيمة متغير البيئة `SCOUT_DRIVER` على `collection`، أو تحديد المشغّل `collection` مباشرة في ملف الإعدادات `scout` بتطبيقك:

```ini
SCOUT_DRIVER=collection
```

بعد تحديد مشغّل المجموعة مشغّلًا مفضلًا، يمكنك البدء في [تنفيذ استعلامات البحث](#searching) على نماذجك. ولا حاجة إلى فهرسة محرك البحث عند استخدام محرك المجموعة، مثل الفهرسة اللازمة لتعبئة فهارس Algolia أو Meilisearch أو Typesense.

#### الفروق عن محرك قاعدة البيانات

يستخدم محرك قاعدة البيانات فهارس النص الكامل وعبارات `LIKE` للعثور على السجلات المطابقة بكفاءة، بينما يجلب محرك المجموعة جميع السجلات ويصفّيها في PHP. ومحرك المجموعة هو الخيار الأكثر قابلية للنقل لأنه يعمل مع جميع قواعد البيانات العلائقية التي يدعمها Laravel (بما فيها SQLite وSQL Server)؛ لكنه أقل كفاءة بكثير من محرك قاعدة البيانات ولا ينبغي استخدامه مع مجموعات البيانات الكبيرة.

<a name="third-party-engine-configuration"></a>
## إعدادات المحركات الخارجية

لا تنطبق خيارات الإعداد التالية إلا عند استخدام محرك بحث خارجي مثل Algolia أو Meilisearch أو Typesense. وإذا كنت تستخدم [محرك قاعدة البيانات](#database-engine)، فيمكنك تخطي هذا القسم.

<a name="configuring-model-indexes"></a>
### ضبط فهارس النماذج

عند استخدام محرك خارجي، يُزامَن كل نموذج Eloquent مع «فهرس» بحث معيّن يحتوي جميع السجلات القابلة للبحث لذلك النموذج. افتراضيًا، يُحفظ كل نموذج في فهرس يطابق اسم «الجدول» المعتاد للنموذج. وعادةً يكون ذلك صيغة الجمع لاسم النموذج؛ لكن يمكنك تخصيص فهرس النموذج بتجاوز التابع `searchableAs` فيه:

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

أو يمكنك تحديد فهرس النموذج باستخدام سمة PHP `SearchableAs`. وعند استخدام هذه السمة، تظل البادئة `prefix` المعرَّفة في ملف الإعدادات `scout` بتطبيقك تُضاف إلى بداية اسم الفهرس:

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
> لا يكون للتابع `searchableAs` ولا لسمة PHP `SearchableAs` أي تأثير عند استخدام محرك قاعدة البيانات، لأنه يبحث دائمًا في جدول النموذج في قاعدة البيانات مباشرة.

<a name="configuring-the-model-id"></a>
#### ضبط معرّف النموذج

افتراضيًا، يستخدم Scout المفتاح الأساسي للنموذج بوصفه المعرّف / المفتاح الفريد للنموذج المخزَّن في فهرس البحث. وإذا احتجت إلى تخصيص هذا السلوك عند استخدام محرك خارجي، فيمكنك تجاوز التوابع `getScoutKey` و`getScoutKeyName` و`getScoutKeyType` في النموذج. ويخبر التابع `getScoutKeyType` Scout بكيفية الاستعلام عن النماذج المطابقة لنتائج بحثك، لذا ينبغي أن يُرجع `string` عندما لا يكون مفتاحك المخصص عددًا صحيحًا:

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

قد ترغب أحيانًا في ضبط إعدادات إضافية لفهارس Algolia. ورغم أنه يمكنك إدارة هذه الإعدادات عبر واجهة Algolia، فإن إدارة الحالة المطلوبة لإعدادات الفهرس مباشرةً من ملف الإعدادات `config/scout.php` في تطبيقك تكون أحيانًا أكثر كفاءة.

يتيح لك هذا الأسلوب نشر هذه الإعدادات عبر مسار النشر الآلي في تطبيقك، فتتجنب الإعداد اليدوي وتضمن الاتساق بين البيئات المتعددة. ويمكنك ضبط السمات القابلة للتصفية، والترتيب، والتقسيم إلى أوجه (faceting)، أو [أي إعدادات أخرى مدعومة](https://www.algolia.com/doc/rest-api/search/#tag/Indices/operation/setSettings).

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

وإذا كان النموذج الذي يقوم عليه فهرس معيّن يدعم الحذف الناعم (soft delete) وكان مضمَّنًا في المصفوفة `index-settings`، فسيضيف Scout تلقائيًا دعم التقسيم إلى أوجه للنماذج المحذوفة حذفًا ناعمًا في ذلك الفهرس. وإذا لم تكن لديك سمات أخرى للتقسيم إلى أوجه لتعرّفها لفهرس نموذج يدعم الحذف الناعم، فيمكنك ببساطة إضافة إدخال فارغ لذلك النموذج في المصفوفة `index-settings`:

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

يتيح لك Scout تعريف المستخدمين تلقائيًا عند استخدام Algolia. وقد يفيد ربط المستخدم المصادَق عليه بعمليات البحث عند الاطلاع على تحليلات البحث في لوحة تحكم Algolia. ويمكنك تفعيل تعريف المستخدمين بتعريف متغير البيئة `SCOUT_IDENTIFY` بالقيمة `true` في ملف `.env` بتطبيقك:

```ini
SCOUT_IDENTIFY=true
```

وسيؤدي تفعيل هذه الميزة أيضًا إلى تمرير عنوان IP الخاص بالطلب والمعرّف الأساسي للمستخدم المصادَق عليه إلى Algolia، ليرتبط هذان المعطيان بأي طلب بحث يجريه المستخدم.

<a name="meilisearch-configuration"></a>
### Meilisearch

<a name="meilisearch-index-settings"></a>
#### إعدادات الفهرس

يتطلب Meilisearch منك تعريف إعدادات البحث في الفهرس مسبقًا، مثل السمات القابلة للتصفية والسمات القابلة للفرز، و[حقول الإعدادات الأخرى المدعومة](https://docs.meilisearch.com/reference/api/settings.html).

السمات القابلة للتصفية (filterable attributes) هي أي سمات تنوي التصفية عليها عند استدعاء التابع `where` في Scout، بينما السمات القابلة للفرز هي أي سمات تنوي الفرز بها عند استدعاء التابع `orderBy` في Scout. ولتعريف إعدادات الفهرس، عدّل الجزء `index-settings` من مدخل الإعداد `meilisearch` في ملف الإعدادات `scout` بتطبيقك:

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

وإذا كان النموذج الذي يقوم عليه فهرس معيّن يدعم الحذف الناعم وكان مضمَّنًا في المصفوفة `index-settings`، فسيضيف Scout تلقائيًا دعم التصفية على النماذج المحذوفة حذفًا ناعمًا في ذلك الفهرس. وإذا لم تكن لديك سمات أخرى قابلة للتصفية أو الفرز لتعرّفها لفهرس نموذج يدعم الحذف الناعم، فيمكنك ببساطة إضافة إدخال فارغ لذلك النموذج في المصفوفة `index-settings`:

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

لاستخدام البحث الدلالي أو الهجين مع Meilisearch، اضبط مُضمِّنًا (embedder) في إعدادات الفهرس، وإعدادات التضمين لكل نموذج قابل للبحث:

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

يمكن للتابع `toSearchableEmbedding` في النموذج أن يُرجع نصًا مصدرًا يضمّنه Scout باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk)، أو مصفوفة تضمين محسوبة مسبقًا. وبعد تحديث الإعدادات، نفّذ الأمر `scout:sync-index-settings`.

أو يمكنك استخدام التضمينات الأصلية في Meilisearch بضبط `driver` الخاص بالتضمين على `meilisearch`. في هذا الوضع، يولّد Meilisearch تضمينات المستندات والاستعلامات باستخدام المُضمِّن المضبوط، لذا لا حاجة إلى الخيار `dimensions` ولا إلى التابع `toSearchableEmbedding`:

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

وعند استخدام التضمينات الأصلية، لا يولّد Scout متجهات ولا يضيفها إلى المستندات المفهرسة. ويمكنك مع ذلك تقديم متجه استعلام محسوب مسبقًا باستخدام خيار البحث `vector`. وكما في إعدادات الفهرس الأخرى، نفّذ الأمر `scout:sync-index-settings` بعد تحديث إعدادات المُضمِّن.

لمزيد من المعلومات حول مصادر المُضمِّنات المتاحة وخياراتها، راجع [توثيق البحث الهجين في Meilisearch](https://www.meilisearch.com/docs/capabilities/hybrid_search/getting_started).

<a name="meilisearch-data-types"></a>
#### أنواع البيانات القابلة للبحث

لا ينفّذ Meilisearch عمليات التصفية (`>` و`<` وغيرها) إلا على البيانات ذات النوع الصحيح. لذا عند تخصيص بياناتك القابلة للبحث، تأكد من تحويل القيم الرقمية إلى نوعها الصحيح:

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

عند استخدام Typesense، يجب أن تعرّف نماذجك القابلة للبحث التابع `toSearchableArray` الذي يحوّل المفتاح الأساسي للنموذج إلى سلسلة نصية وتاريخ الإنشاء إلى طابع زمني بصيغة UNIX:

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

وينبغي لك أيضًا تعريف مخططات مجموعات Typesense (collection schemas) في ملف `config/scout.php` بتطبيقك. يصف مخطط المجموعة أنواع البيانات لكل حقل قابل للبحث عبر Typesense. ولمزيد من المعلومات عن جميع خيارات المخطط المتاحة، راجع [توثيق Typesense](https://typesense.org/docs/latest/api/collections.html#schema-parameters).

وإذا احتجت إلى تغيير مخطط مجموعة Typesense بعد تعريفه، فيمكنك تنفيذ `scout:flush` ثم `scout:import`، وسيحذف ذلك جميع البيانات المفهرسة الحالية ويعيد إنشاء المخطط. أو يمكنك استخدام واجهة Typesense البرمجية (API) لتعديل مخطط المجموعة دون إزالة أي بيانات مفهرسة.

وإذا كان نموذجك القابل للبحث يدعم الحذف الناعم، فعرّف الحقل `__soft_deleted` في مخطط Typesense المقابل للنموذج داخل ملف الإعدادات `config/scout.php` بتطبيقك:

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
#### التضمينات

لتفعيل البحث الدلالي والهجين، عرّف الإعداد `embedding` وحقل المتجه في إعدادات Typesense الخاصة بالنموذج. افتراضيًا، يستخدم Scout [Laravel AI SDK](/docs/{{version}}/ai-sdk) لتوليد التضمينات:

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

وينبغي أن يُرجع التابع `toSearchableEmbedding` في نموذجك النص المصدر الذي يجب أن يضمّنه Scout، أو مصفوفة تضمين محسوبة مسبقًا:

```php
public function toSearchableEmbedding(): string|array
{
    return $this->title.' '.$this->body;
}
```

<a name="typesense-dynamic-search-parameters"></a>
#### معاملات البحث الديناميكية

يتيح لك Typesense تعديل [معاملات البحث](https://typesense.org/docs/latest/api/search.html#search-parameters) ديناميكيًا عند تنفيذ عملية البحث عبر التابع `options`:

```php
use App\Models\Todo;

Todo::search('Groceries')->options([
    'query_by' => 'title, description'
])->get();
```

<a name="turbopuffer-configuration"></a>
### Turbopuffer

يتطلب Turbopuffer مخططًا وسمات قابلة للبحث لكل نموذج. عرّفها في المصفوفة `model-settings` ضمن إعدادات `turbopuffer` في ملف الإعدادات `scout`:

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

ولتفعيل البحث الدلالي والهجين، أضف الإعداد `embedding` ومخطط المتجه إلى إعدادات النموذج:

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

وينبغي أن يُرجع التابع `toSearchableEmbedding` في نموذجك النص المصدر الذي يجب أن يضمّنه Scout، أو مصفوفة تضمين محسوبة مسبقًا. ويولّد Scout تضمينات النص المصدر باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk).

أو يمكنك استخدام التضمينات الأصلية في Turbopuffer دون تثبيت Laravel AI SDK ودون تعريف التابع `toSearchableEmbedding`. اضبط مشغّل التضمين على `turbopuffer` وعرّف مخططًا `embed` على السمة المصدر القابلة للبحث:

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

ويجب تضمين السمة المصدر في مخرجات `toSearchableArray` للنموذج.

<a name="indexing"></a>
## فهرسة المحركات الخارجية

> [!NOTE]
> ميزات الفهرسة الموصوفة في هذا القسم تهمّ بالدرجة الأولى عند استخدام محرك خارجي (Algolia أو Meilisearch أو Typesense أو Turbopuffer). أما محرك قاعدة البيانات فيبحث في جداول قاعدة بياناتك مباشرة، فلا يحتاج إلى إدارة فهارس يدوية.

<a name="batch-import"></a>
### الاستيراد الدفعي

إذا كنت تثبّت Scout في مشروع قائم، فقد تكون لديك أصلًا سجلات في قاعدة البيانات تحتاج إلى استيرادها إلى فهارسك. يوفّر Scout أمر Artisan المسمى `scout:import` الذي يمكنك استخدامه لاستيراد جميع سجلاتك الحالية إلى فهارس البحث:

```shell
php artisan scout:import "App\Models\Post"
```

ويمكن استخدام الأمر `scout:queue-import` لاستيراد جميع سجلاتك الحالية عبر [مهام في قائمة الانتظار](/docs/{{version}}/queues):

```shell
php artisan scout:queue-import "App\Models\Post" --chunk=500
```

ويمكن استخدام الأمر `flush` لإزالة جميع سجلات نموذج ما من فهارس البحث:

```shell
php artisan scout:flush "App\Models\Post"
```

<a name="modifying-the-import-query"></a>
#### تعديل استعلام الاستيراد

إذا أردت تعديل الاستعلام المستخدم لجلب جميع نماذجك في الاستيراد الدفعي، فيمكنك تعريف التابع `makeAllSearchableUsing` في نموذجك. وهو مكان مناسب لإضافة أي تحميل مبكر للعلاقات قد يلزم قبل استيراد نماذجك:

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
> عند استخدام قائمة انتظار لاستيراد النماذج دفعيًا، تُجلَب العلاقات المحمَّلة تحميلًا مبكرًا بواسطة التابع `makeAllSearchableUsing` [مرة أخرى بالكامل](/docs/{{version}}/queues#handling-relationships) عند معالجة المهمة، لذا تضيع أي قيود طُبّقت عليها. وإذا احتجت إلى تقييد علاقة، فحمّلها تحميلًا مبكرًا في التابع [`makeSearchableUsing`](#modifying-records-before-importing) بدلًا من ذلك، لأنه يعمل داخل المهمة.

<a name="adding-records"></a>
### إضافة السجلات

بعد إضافة السمة (trait) `Laravel\Scout\Searchable` إلى نموذج، كل ما عليك فعله هو حفظ نسخة من النموذج (`save`) أو إنشاؤها (`create`)، وستُضاف تلقائيًا إلى فهرس البحث. وإذا ضبطت Scout [لاستخدام قوائم الانتظار](#queueing)، فسينفّذ عامل قائمة الانتظار هذه العملية في الخلفية:

```php
use App\Models\Order;

$order = new Order;

// ...

$order->save();
```

<a name="adding-records-via-query"></a>
#### إضافة السجلات عبر استعلام

إذا أردت إضافة مجموعة من النماذج إلى فهرس البحث عبر استعلام Eloquent، فيمكنك إلحاق استدعاء التابع `searchable` باستعلام Eloquent. سيقسّم التابع `searchable` [نتائج الاستعلام إلى دفعات](/docs/{{version}}/eloquent#chunking-results) ويضيف السجلات إلى فهرس البحث. ومرة أخرى، إذا ضبطت Scout لاستخدام قوائم الانتظار، فستُستورَد جميع الدفعات في الخلفية بواسطة عمّال قوائم الانتظار:

```php
use App\Models\Order;

Order::where('price', '>', 100)->searchable();
```

ويمكنك أيضًا استدعاء التابع `searchable` على نسخة من علاقة Eloquent:

```php
$user->orders()->searchable();
```

أو، إذا كانت لديك مجموعة من نماذج Eloquent في الذاكرة بالفعل، فيمكنك استدعاء التابع `searchable` على نسخة المجموعة لإضافة نسخ النماذج إلى الفهرس المقابل:

```php
$orders->searchable();
```

> [!NOTE]
> يمكن اعتبار التابع `searchable` عملية «upsert»، أي أنه إذا كان سجل النموذج موجودًا في الفهرس فسيُحدَّث، وإذا لم يكن موجودًا في فهرس البحث فسيُضاف إليه.

<a name="updating-records"></a>
### تحديث السجلات

لتحديث نموذج قابل للبحث، يكفي أن تحدّث خصائص نسخة النموذج وتحفظه (`save`) في قاعدة بياناتك. وسيحفظ Scout التغييرات تلقائيًا في فهرس البحث:

```php
use App\Models\Order;

$order = Order::find(1);

// Update the order...

$order->save();
```

ويمكنك أيضًا استدعاء التابع `searchable` على نسخة من استعلام Eloquent لتحديث مجموعة من النماذج. وإذا لم تكن النماذج موجودة في فهرس البحث، فستُنشأ:

```php
Order::where('price', '>', 100)->searchable();
```

وإذا أردت تحديث سجلات فهرس البحث لجميع النماذج في علاقة ما، فيمكنك استدعاء `searchable` على نسخة العلاقة:

```php
$user->orders()->searchable();
```

أو، إذا كانت لديك مجموعة من نماذج Eloquent في الذاكرة بالفعل، فيمكنك استدعاء التابع `searchable` على نسخة المجموعة لتحديث نسخ النماذج في الفهرس المقابل:

```php
$orders->searchable();
```

<a name="modifying-records-before-importing"></a>
#### تعديل السجلات قبل الاستيراد

قد تحتاج أحيانًا إلى تجهيز مجموعة النماذج قبل جعلها قابلة للبحث. فمثلًا، قد ترغب في تحميل علاقة تحميلًا مبكرًا لتُضاف بيانات العلاقة إلى فهرس البحث بكفاءة. ولتحقيق ذلك، عرّف التابع `makeSearchableUsing` في النموذج المقابل:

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

افتراضيًا، يعيد Scout فهرسة النموذج المحدَّث بغض النظر عن السمات التي تغيّرت. وإذا أردت تخصيص هذا السلوك، فيمكنك تعريف التابع `searchIndexShouldBeUpdated` في نموذجك:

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

لإزالة سجل من فهرسك، يكفي أن تحذف (`delete`) النموذج من قاعدة البيانات. ويمكن فعل ذلك حتى لو كنت تستخدم نماذج [محذوفة حذفًا ناعمًا](/docs/{{version}}/eloquent#soft-deleting):

```php
use App\Models\Order;

$order = Order::find(1);

$order->delete();
```

وإذا كنت لا تريد جلب النموذج قبل حذف السجل، فيمكنك استخدام التابع `unsearchable` على نسخة من استعلام Eloquent:

```php
Order::where('price', '>', 100)->unsearchable();
```

وإذا أردت إزالة سجلات فهرس البحث لجميع النماذج في علاقة ما، فيمكنك استدعاء `unsearchable` على نسخة العلاقة:

```php
$user->orders()->unsearchable();
```

أو، إذا كانت لديك مجموعة من نماذج Eloquent في الذاكرة بالفعل، فيمكنك استدعاء التابع `unsearchable` على نسخة المجموعة لإزالة نسخ النماذج من الفهرس المقابل:

```php
$orders->unsearchable();
```

ولإزالة جميع سجلات النموذج من فهرسه المقابل، يمكنك استدعاء التابع `removeAllFromSearch`:

```php
Order::removeAllFromSearch();
```

<a name="pausing-indexing"></a>
### إيقاف الفهرسة مؤقتًا

قد تحتاج أحيانًا إلى تنفيذ مجموعة من عمليات Eloquent على نموذج دون مزامنة بياناته مع فهرس البحث. يمكنك فعل ذلك باستخدام التابع `withoutSyncingToSearch`. يقبل هذا التابع دالة مغلقة (closure) واحدة تُنفَّذ فورًا. ولا تُزامَن أي عمليات على النموذج تجري داخل الدالة المغلقة مع فهرس النموذج:

```php
use App\Models\Order;

Order::withoutSyncingToSearch(function () {
    // Perform model actions...
});
```

<a name="conditionally-searchable-model-instances"></a>
### نسخ النماذج القابلة للبحث بشروط

قد تحتاج أحيانًا إلى جعل النموذج قابلًا للبحث في ظروف معينة فقط. فمثلًا، تخيّل أن لديك النموذج `App\Models\Post` الذي قد يكون في إحدى حالتين: «مسودة» و«منشور». وقد ترغب في السماح بالبحث في المنشورات «المنشورة» فقط. ولتحقيق ذلك، يمكنك تعريف التابع `shouldBeSearchable` في نموذجك:

```php
/**
 * Determine if the model should be searchable.
 */
public function shouldBeSearchable(): bool
{
    return $this->isPublished();
}
```

لا يُطبَّق التابع `shouldBeSearchable` إلا عند معالجة النماذج عبر التابعين `save` و`create` أو الاستعلامات أو العلاقات. أما جعل النماذج أو المجموعات قابلة للبحث مباشرةً باستخدام التابع `searchable` فيتجاوز نتيجة التابع `shouldBeSearchable`.

> [!WARNING]
> لا ينطبق التابع `shouldBeSearchable` عند استخدام محرك «database» في Scout، لأن جميع البيانات القابلة للبحث تُخزَّن دائمًا في قاعدة البيانات. ولتحقيق سلوك مماثل عند استخدام محرك قاعدة البيانات، استخدم [عبارات Where](#where-clauses) بدلًا من ذلك.

<a name="searching"></a>
## البحث

يمكنك بدء البحث في نموذج باستخدام التابع `search`. يقبل التابع `search` سلسلة نصية واحدة تُستخدم للبحث في نماذجك. ثم ألحق استدعاء التابع `get` باستعلام البحث لجلب نماذج Eloquent المطابقة لاستعلام البحث المعطى:

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->get();
```

ولأن عمليات البحث في Scout تُرجع مجموعة من نماذج Eloquent، يمكنك حتى إرجاع النتائج مباشرةً من مسار أو متحكّم وستُحوَّل تلقائيًا إلى JSON:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/search', function (Request $request) {
    return Order::search($request->search)->get();
});
```

وإذا أردت الحصول على نتائج البحث الخام قبل تحويلها إلى نماذج Eloquent، فيمكنك استخدام التابع `raw`:

```php
$orders = Order::search('Star Trek')->raw();
```

<a name="semantic-search"></a>
### البحث الدلالي

تدعم محركات database وMeilisearch وTypesense وTurbopuffer البحث الدلالي، وهو يطابق السجلات بحسب معنى الاستعلام. وعندما يولّد Scout التضمينات، يتطلب البحث الدلالي والهجين [Laravel AI SDK](/docs/{{version}}/ai-sdk). أما [التضمينات الأصلية في Typesense](#typesense-embeddings) و[التضمينات الأصلية في Turbopuffer](#turbopuffer-configuration) ومتجهات الاستعلام المحسوبة مسبقًا فلا تتطلب Laravel AI SDK.

بعد ضبط التضمينات للمحرك المختار، استدعِ التابع `semantic` على استعلام البحث:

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

وللجمع بين البحث النصي الكامل والبحث الدلالي، استخدم التابع `hybrid`. ويتحكم وسيطاه الأولان في الأوزان النسبية للنتائج النصية والدلالية:

```php
$articles = Article::search('renewable energy storage')
    ->hybrid(textWeight: 1, semanticWeight: 2)
    ->get();
```

<a name="custom-indexes"></a>
#### الفهارس المخصصة

عند البحث باستخدام محركات خارجية، تُنفَّذ استعلامات البحث عادةً على الفهرس الذي يحدده التابع [searchableAs](#configuring-model-indexes) في النموذج. لكن يمكنك استخدام التابع `within` لتحديد فهرس مخصص يُبحث فيه بدلًا من ذلك:

```php
$orders = Order::search('Star Trek')
    ->within('tv_shows_popularity_desc')
    ->get();
```

<a name="where-clauses"></a>
### عبارات Where

يتيح لك Scout إضافة عبارات «where» إلى استعلامات البحث. فمثلًا، تفيد فحوص المساواة البسيطة في حصر استعلامات البحث بمعرّف المالك:

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->where('user_id', 1)->get();
```

ويمكنك أيضًا استخدام معاملات المقارنة (operators) `=` و`!=` و`<` و`>` و`>=` و`<=` لبناء استعلامات أكثر تقدمًا:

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

وإضافة إلى ذلك، يمكن استخدام التابع `whereIn` للتحقق من أن قيمة عمود ما موجودة ضمن المصفوفة المعطاة:

```php
$orders = Order::search('Star Trek')->whereIn(
    'status', ['open', 'paid']
)->get();
```

ويتحقق التابع `whereNotIn` من أن قيمة العمود المعطى غير موجودة في المصفوفة المعطاة:

```php
$orders = Order::search('Star Trek')->whereNotIn(
    'status', ['closed']
)->get();
```

> [!WARNING]
> إذا كان تطبيقك يستخدم Meilisearch، فيجب أن تضبط [السمات القابلة للتصفية](#meilisearch-index-settings) في تطبيقك قبل استخدام عبارات «where» في Scout.

<a name="customizing-the-eloquent-results-query"></a>
#### تخصيص استعلام نتائج Eloquent

بعد أن يجلب Scout قائمة بنماذج Eloquent المطابقة من محرك البحث في تطبيقك، يُستخدم Eloquent لجلب جميع النماذج المطابقة بمفاتيحها الأساسية. ويمكنك تخصيص هذا الاستعلام باستدعاء التابع `query`. يقبل التابع `query` دالة مغلقة تستقبل نسخة منشئ استعلامات Eloquent وسيطًا:

```php
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;

$orders = Order::search('Star Trek')
    ->query(fn (Builder $query) => $query->with('invoices'))
    ->get();
```

وعند استخدام محرك خارجي، تُستدعى هذه الدالة بعد أن تكون النماذج المعنية قد جُلبت بالفعل من محرك البحث، لذا لا ينبغي استخدامها في «تصفية» النتائج؛ استخدم [عبارات where في Scout](#where-clauses) بدلًا من ذلك. أما عند استخدام محرك قاعدة البيانات، فتُطبَّق قيود التابع `query` مباشرةً على استعلام قاعدة البيانات، لذا يمكنك استخدامه للتصفية أيضًا.

<a name="pagination"></a>
### التقسيم إلى صفحات

إضافة إلى جلب مجموعة من النماذج، يمكنك تقسيم نتائج البحث إلى صفحات باستخدام التابع `paginate`. يُرجع هذا التابع نسخة من `Illuminate\Pagination\LengthAwarePaginator` تمامًا كما لو [قسّمت استعلام Eloquent تقليديًا إلى صفحات](/docs/{{version}}/pagination):

```php
use App\Models\Order;

$orders = Order::search('Star Trek')->paginate();
```

ويمكنك تحديد عدد النماذج المطلوب جلبها في كل صفحة بتمرير العدد وسيطًا أول إلى التابع `paginate`:

```php
$orders = Order::search('Star Trek')->paginate(15);
```

وعند استخدام محرك قاعدة البيانات، يمكنك أيضًا استخدام التابع `simplePaginate`. فعلى عكس `paginate` الذي يجلب العدد الإجمالي للسجلات المطابقة ليتمكن من عرض أرقام الصفحات، يكتفي `simplePaginate` بتحديد ما إذا كانت هناك نتائج أخرى بعد الصفحة الحالية، مما يجعله أكثر كفاءة مع مجموعات البيانات الكبيرة التي تحتاج فيها إلى رابطي «السابق» و«التالي» فقط:

```php
$orders = Order::search('Star Trek')->simplePaginate(15);
```

وبعد جلب النتائج، يمكنك عرضها وتصيير روابط الصفحات باستخدام [Blade](/docs/{{version}}/blade) تمامًا كما لو قسّمت استعلام Eloquent تقليديًا إلى صفحات:

```html
<div class="container">
    @foreach ($orders as $order)
        {{ $order->price }}
    @endforeach
</div>

{{ $orders->links() }}
```

وبالطبع، إذا أردت جلب نتائج التقسيم إلى صفحات بصيغة JSON، فيمكنك إرجاع نسخة المقسِّم (paginator) مباشرةً من مسار أو متحكّم:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/orders', function (Request $request) {
    return Order::search($request->input('query'))->paginate(15);
});
```

> [!WARNING]
> بما أن محركات البحث لا تعرف تعريفات النطاقات العامة (global scopes) في نماذج Eloquent، فلا ينبغي استخدام النطاقات العامة في التطبيقات التي تستخدم التقسيم إلى صفحات في Scout. وإلا فأعد إنشاء قيود النطاق العام عند البحث عبر Scout.

<a name="soft-deleting"></a>
### الحذف الناعم

إذا كانت نماذجك المفهرسة تدعم [الحذف الناعم](/docs/{{version}}/eloquent#soft-deleting) وتحتاج إلى البحث في النماذج المحذوفة حذفًا ناعمًا، فاضبط الخيار `soft_delete` في ملف الإعدادات `config/scout.php` على `true`:

```php
'soft_delete' => true,
```

وعندما يكون خيار الإعداد هذا `true`، لا يزيل Scout النماذج المحذوفة حذفًا ناعمًا من فهرس البحث. بل يضبط سمة مخفية اسمها `__soft_deleted` على السجل المفهرس. وعندئذٍ يمكنك استخدام التابع `withTrashed` أو `onlyTrashed` لجلب السجلات المحذوفة حذفًا ناعمًا عند البحث:

```php
use App\Models\Order;

// Include trashed records when retrieving results...
$orders = Order::search('Star Trek')->withTrashed()->get();

// Only include trashed records when retrieving results...
$orders = Order::search('Star Trek')->onlyTrashed()->get();
```

> [!NOTE]
> عندما تستخدم `forceDelete` لتحذف نهائيًا نموذجًا سبق حذفه حذفًا ناعمًا، يزيله Scout من فهرس البحث تلقائيًا.

<a name="customizing-engine-searches"></a>
### تخصيص عمليات بحث المحرك

إذا احتجت إلى تخصيص متقدم لسلوك البحث في محرك ما، فيمكنك تمرير دالة مغلقة وسيطًا ثانيًا إلى التابع `search`. فمثلًا، يمكنك استخدام دالة رد النداء هذه لإضافة بيانات الموقع الجغرافي إلى خيارات البحث قبل تمرير استعلام البحث إلى Algolia:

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

إذا لم يلبِّ أيٌّ من محركات البحث المدمجة في Scout احتياجاتك، فيمكنك كتابة محركك المخصص وتسجيله لدى Scout. ينبغي أن يوسّع محركك الصنف المجرّد `Laravel\Scout\Engines\Engine`. ويحتوي هذا الصنف المجرّد على ثمانية توابع يجب أن ينفّذها محركك المخصص:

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

وقد يفيدك الاطلاع على تنفيذ هذه التوابع في الصنف `Laravel\Scout\Engines\AlgoliaEngine`. سيمنحك هذا الصنف نقطة انطلاق جيدة لتعلّم كيفية تنفيذ كل تابع منها في محركك الخاص.

<a name="registering-the-engine"></a>
#### تسجيل المحرك

بعد كتابة محركك المخصص، يمكنك تسجيله لدى Scout باستخدام التابع `extend` في مدير محركات Scout. ويمكن استخراج مدير محركات Scout من حاوية الخدمات (service container) في Laravel. استدعِ التابع `extend` من التابع `boot` في الصنف `App\Providers\AppServiceProvider` أو في أي مزوّد خدمة آخر يستخدمه تطبيقك:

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

وبعد تسجيل محركك، يمكنك تحديده بوصفه `driver` الافتراضي لـScout في ملف الإعدادات `config/scout.php` بتطبيقك:

```php
'driver' => 'mysql',
```
