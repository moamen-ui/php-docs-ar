# البحث

- [مقدمة](#introduction)
    - [البحث في النص الكامل](#introduction-full-text-search)
    - [البحث الدلالي / المتجهي](#introduction-semantic-vector-search)
    - [إعادة الترتيب](#introduction-reranking)
    - [البحث عبر Laravel Scout](#introduction-scout-search-engines)
- [البحث في النص الكامل](#full-text-search)
    - [إضافة فهارس النص الكامل](#adding-full-text-indexes)
    - [تنفيذ استعلامات النص الكامل](#running-full-text-queries)
- [البحث الدلالي / المتجهي](#semantic-vector-search)
    - [توليد التضمينات](#generating-embeddings)
    - [تخزين المتجهات وفهرستها](#storing-and-indexing-vectors)
    - [الاستعلام بحسب التشابه](#querying-by-similarity)
- [إعادة ترتيب النتائج](#reranking-results)
- [Laravel Scout](#laravel-scout)
    - [محرك قاعدة البيانات](#database-engine)
    - [محركات الأطراف الثالثة](#third-party-engines)
- [الجمع بين التقنيات](#combining-techniques)

<a name="introduction"></a>
## مقدمة

يحتاج كل تطبيق تقريبًا إلى البحث. سواء كان مستخدموك يبحثون في قاعدة معرفة عن مقالات ذات صلة، أو يستكشفون كتالوج منتجات، أو يطرحون أسئلة بلغة طبيعية على مجموعة من المستندات، يوفّر Laravel أدوات مدمجة للتعامل مع كل واحد من هذه السيناريوهات، وغالبًا لا تحتاج إلى أي خدمات خارجية للوصول إلى ذلك.

الخيارات المدمجة التي يوفّرها Laravel والمعتمدة على قاعدة البيانات أكثر من كافية لمعظم التطبيقات، ولا تلزم خدمات البحث الخارجية إلا عندما تحتاج إلى ميزات مثل التصفية بالأوجه (faceted filtering) أو البحث الجغرافي (geo-search) على نطاق ضخم.

<a name="introduction-full-text-search"></a>
#### البحث في النص الكامل

عندما تحتاج إلى ترتيب النتائج بحسب صلة الكلمات المفتاحية، حيث تمنح قاعدة البيانات درجة لكل نتيجة وترتّبها بحسب مدى مطابقتها لمصطلحات البحث، يستفيد التابع `whereFullText` في منشئ الاستعلامات (query builder) في Laravel من فهارس النص الكامل الأصلية في MariaDB وMySQL وPostgreSQL. يفهم البحث في النص الكامل حدود الكلمات وردّ الكلمات إلى جذورها (stemming)، فالبحث عن «running» يمكن أن يطابق سجلات تحتوي على «run». ولا حاجة إلى أي خدمة خارجية.

<a name="introduction-semantic-vector-search"></a>
#### البحث الدلالي / المتجهي

للبحث الدلالي المدعوم بالذكاء الاصطناعي، الذي يطابق النتائج بحسب *المعنى* لا بحسب الكلمات المفتاحية الحرفية، يستخدم التابع `whereVectorSimilarTo` في منشئ الاستعلامات تضمينات متجهية (vector embeddings) مخزّنة في PostgreSQL مع الامتداد `pgvector` أو في MariaDB. فعلى سبيل المثال، يمكن للبحث عن «best wineries in Napa Valley» أن يُظهر مقالًا بعنوان «Top Vineyards to Visit» حتى لو لم تتشارك الكلمات. يتطلب البحث المتجهي PostgreSQL مع الامتداد `pgvector` أو MariaDB 11.7 أو أحدث، إضافة إلى [Laravel AI SDK](/docs/{{version}}/ai-sdk).

<a name="introduction-reranking"></a>
#### إعادة الترتيب

توفّر [AI SDK](/docs/{{version}}/ai-sdk) في Laravel إمكانات إعادة الترتيب (reranking) التي تستخدم نماذج الذكاء الاصطناعي لإعادة ترتيب أي مجموعة من النتائج بحسب صلتها الدلالية بالاستعلام. وتكون إعادة الترتيب فعّالة بوجه خاص كمرحلة ثانية بعد خطوة استرجاع أولية سريعة مثل البحث في النص الكامل، فتحصل على السرعة والدقة الدلالية معًا.

<a name="introduction-scout-search-engines"></a>
#### البحث عبر Laravel Scout

للتطبيقات التي تريد سمة `Searchable` (trait) تُبقي فهارس البحث متزامنة تلقائيًا مع نماذج Eloquent، يقدّم [Laravel Scout](/docs/{{version}}/scout) محرك قاعدة بيانات مدمجًا ومشغّلات (drivers) لخدمات الأطراف الثالثة مثل Algolia وMeilisearch وTypesense وTurbopuffer.

<a name="full-text-search"></a>
## البحث في النص الكامل

تعمل استعلامات `LIKE` جيدًا في مطابقة النصوص الجزئية البسيطة، لكنها لا تفهم اللغة. فالبحث بـ`LIKE` عن «running» لن يجد سجلًا يحتوي على «run»، كما أن النتائج لا تُرتَّب بحسب الصلة، بل تُرجَع ببساطة بالترتيب الذي تجدها به قاعدة البيانات. يحل البحث في النص الكامل هاتين المشكلتين باستخدام فهارس متخصصة تفهم حدود الكلمات وردّها إلى جذورها وتقييم الصلة، مما يتيح لقاعدة البيانات إرجاع النتائج الأكثر صلة أولًا.

البحث السريع في النص الكامل مدمج في MariaDB وMySQL وPostgreSQL، ولا حاجة إلى خدمة بحث خارجية. كل ما عليك هو إضافة فهرس نص كامل إلى الأعمدة التي تريد البحث فيها، ثم استخدام التابع `whereFullText` في منشئ الاستعلامات للبحث فيها.

> [!WARNING]
> البحث في النص الكامل مدعوم حاليًا في MariaDB وMySQL وPostgreSQL.

<a name="adding-full-text-indexes"></a>
### إضافة فهارس النص الكامل

لاستخدام البحث في النص الكامل، أضف أولًا فهرس نص كامل إلى الأعمدة التي تريد البحث فيها. يمكنك إضافة الفهرس إلى عمود واحد، أو تمرير مصفوفة من الأعمدة لإنشاء فهرس مركّب يبحث في عدة حقول في وقت واحد:

```php
Schema::create('articles', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->text('body');
    $table->timestamps();

    $table->fullText(['title', 'body']);
});
```

في PostgreSQL، يمكنك تحديد إعداد اللغة للفهرس، وهو يتحكم في طريقة ردّ الكلمات إلى جذورها:

```php
$table->fullText('body')->language('english');
```

لمزيد من المعلومات حول إنشاء الفهارس، راجع [توثيق التهجيرات](/docs/{{version}}/migrations#available-index-types).

<a name="running-full-text-queries"></a>
### تنفيذ استعلامات النص الكامل

بعد إنشاء الفهرس، استخدم التابع `whereFullText` في منشئ الاستعلامات للبحث فيه. سيولّد Laravel صيغة SQL المناسبة لمشغّل قاعدة بياناتك، فمثلًا `MATCH(...) AGAINST(...)` في MariaDB وMySQL، و`to_tsvector(...) @@ plainto_tsquery(...)` في PostgreSQL:

```php
$articles = Article::whereFullText('body', 'web developer')->get();
```

عند استخدام MariaDB وMySQL، تُرتَّب النتائج تلقائيًا بحسب درجة الصلة. أما في PostgreSQL، فيصفّي `whereFullText` السجلات المطابقة لكنه لا يرتّبها بحسب الصلة؛ وإذا احتجت إلى ترتيب تلقائي بحسب الصلة في PostgreSQL، ففكّر في استخدام [محرك قاعدة بيانات Scout](#database-engine) الذي يتولى ذلك عنك.

إذا أنشأت فهرس نص كامل مركّبًا عبر عدة أعمدة، فيمكنك البحث في جميعها بتمرير مصفوفة الأعمدة نفسها إلى `whereFullText`:

```php
$articles = Article::whereFullText(
    ['title', 'body'], 'web developer'
)->get();
```

يمكن استخدام التابع `orWhereFullText` لإضافة شرط بحث في النص الكامل كشرط «or». للتفاصيل الكاملة، راجع [توثيق منشئ الاستعلامات](/docs/{{version}}/queries#full-text-where-clauses).

<a name="semantic-vector-search"></a>
## البحث الدلالي / المتجهي

يعتمد البحث في النص الكامل على مطابقة الكلمات المفتاحية، إذ يجب أن تظهر كلمات الاستعلام (بشكل ما) في البيانات. أما البحث الدلالي فيتبع نهجًا مختلفًا جذريًا: فهو يستخدم تضمينات متجهية مولّدة بالذكاء الاصطناعي لتمثيل *معنى* النص على هيئة مصفوفات من الأرقام، ثم يجد النتائج التي يكون معناها الأقرب إلى الاستعلام. فعلى سبيل المثال، يمكن للبحث عن «best wineries in Napa Valley» أن يُظهر مقالًا بعنوان «Top Vineyards to Visit» حتى لو لم تتشارك الكلمات إطلاقًا.

سير العمل الأساسي للبحث المتجهي هو: توليد تضمين (embedding، أي مصفوفة رقمية) لكل قطعة محتوى وتخزينه بجانب بياناتك، ثم عند البحث، توليد تضمين لاستعلام المستخدم وإيجاد التضمينات المخزّنة الأقرب إليه في الفضاء المتجهي.

> [!NOTE]
> يتطلب البحث المتجهي [Laravel AI SDK](/docs/{{version}}/ai-sdk)، وهو مدعوم في PostgreSQL (ويتطلب الامتداد `pgvector`) وMariaDB 11.7 أو أحدث وMongoDB (ويتطلب [حزمة Laravel MongoDB](https://laravel.com/docs/13.x/mongodb)). جميع قواعد بيانات Postgres على [Laravel Cloud](https://laravel.com/cloud) مثبّت فيها `pgvector` مسبقًا.

<a name="generating-embeddings"></a>
### توليد التضمينات

التضمين مصفوفة رقمية عالية الأبعاد (تضم عادةً مئات أو آلاف الأرقام) تمثّل المعنى الدلالي لقطعة نص. يمكنك توليد تضمينات لسلسلة نصية باستخدام التابع `toEmbeddings` المتاح في الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$embedding = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

لتوليد تضمينات لعدة مدخلات دفعة واحدة، وهو أكفأ من توليدها واحدًا تلو الآخر لأنه يتطلب استدعاء API واحدًا فقط لمزوّد التضمينات، استخدم الصنف `Embeddings`:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for([
    'Napa Valley has great wine.',
    'Laravel is a PHP framework.',
])->generate();

$response->embeddings; // [[0.123, 0.456, ...], [0.789, 0.012, ...]]
```

لمزيد من التفاصيل حول إعداد مزوّدي التضمينات وتخصيص الأبعاد والتخزين المؤقت، راجع [توثيق AI SDK](/docs/{{version}}/ai-sdk#embeddings).

<a name="storing-and-indexing-vectors"></a>
### تخزين المتجهات وفهرستها

لتخزين التضمينات المتجهية، عرّف عمودًا من النوع `vector` في التهجير (migration)، مع تحديد عدد الأبعاد الذي يطابق مخرجات مزوّد التضمينات لديك (مثلًا 1536 لنموذج `text-embedding-3-small` من OpenAI). ينبغي لك أيضًا استدعاء `index` على العمود لإنشاء فهرس HNSW (Hierarchical Navigable Small World)، وهو يُسرّع بشكل كبير عمليات البحث عن التشابه في مجموعات البيانات الكبيرة:

```php
Schema::ensureVectorExtensionExists();

Schema::create('documents', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->text('content');
    $table->vector('embedding', dimensions: 1536)->index();
    $table->timestamps();
});
```

يضمن التابع `Schema::ensureVectorExtensionExists` تفعيل الامتداد `pgvector` في قاعدة بيانات PostgreSQL قبل إنشاء الجدول.

في نموذج Eloquent الخاص بك، استخدم التحويل (cast) `AsVector` ليتولى Laravel تلقائيًا التحويل بين مصفوفات PHP وصيغة المتجهات في قاعدة البيانات:

```php
use Illuminate\Database\Eloquent\Casts\AsVector;

protected function casts(): array
{
    return [
        'embedding' => AsVector::class,
    ];
}
```

لمزيد من التفاصيل حول أعمدة المتجهات وفهارسها، راجع [توثيق التهجيرات](/docs/{{version}}/migrations#available-column-types).

<a name="querying-by-similarity"></a>
### الاستعلام بحسب التشابه

بعد تخزين التضمينات لمحتواك، يمكنك البحث عن سجلات مشابهة باستخدام التابع `whereVectorSimilarTo`. يقارن هذا التابع التضمين المعطى بالمتجهات المخزّنة باستخدام تشابه جيب التمام (cosine similarity)، ويستبعد النتائج التي تقل عن حدّ `minSimilarity`، ويرتّب النتائج تلقائيًا بحسب الصلة، مع السجلات الأكثر تشابهًا أولًا. ينبغي أن يكون الحد قيمة بين `0.0` و`1.0`، حيث تعني `1.0` أن المتجهين متطابقان:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

للتيسير، عند تمرير سلسلة نصية عادية بدلًا من مصفوفة تضمين، سيولّد Laravel التضمين تلقائيًا نيابةً عنك باستخدام مزوّد التضمينات المُعدّ لديك. وهذا يعني أنه يمكنك تمرير استعلام بحث المستخدم مباشرة دون تحويله إلى تضمين يدويًا أولًا:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', 'best wineries in Napa Valley')
    ->limit(10)
    ->get();
```

وللتحكم الأدق في استعلامات المتجهات، تتوفر أيضًا التوابع `whereVectorDistanceLessThan` و`selectVectorDistance` و`orderByVectorDistance`. تتيح لك هذه التوابع العمل مباشرة بقيم المسافة بدلًا من درجات التشابه، أو جلب المسافة المحسوبة كعمود في نتائجك، أو التحكم يدويًا في الترتيب. للتفاصيل الكاملة، راجع [توثيق منشئ الاستعلامات](/docs/{{version}}/queries#vector-similarity-clauses) و[توثيق AI SDK](/docs/{{version}}/ai-sdk#querying-embeddings).

<a name="reranking-results"></a>
## إعادة ترتيب النتائج

إعادة الترتيب تقنية يعيد فيها نموذج ذكاء اصطناعي ترتيب مجموعة من النتائج بحسب مدى صلة كل نتيجة دلاليًا باستعلام معيّن. وعلى خلاف البحث المتجهي الذي يتطلب منك حساب التضمينات وتخزينها مسبقًا، تعمل إعادة الترتيب على أي مجموعة من النصوص: فهي تأخذ المحتوى الخام والاستعلام كمدخلات وتُرجع العناصر مرتّبة بحسب الصلة.

تكون إعادة الترتيب فعّالة بوجه خاص كمرحلة ثانية بعد خطوة استرجاع أولية سريعة. فمثلًا، يمكنك استخدام البحث في النص الكامل لتضييق آلاف السجلات بسرعة إلى أفضل 50 نتيجة مرشّحة، ثم استخدام إعادة الترتيب لوضع النتائج الأكثر صلة في الأعلى. يمنحك نمط «الاسترجاع ثم إعادة الترتيب» هذا السرعة والدقة الدلالية معًا.

يمكنك إعادة ترتيب مصفوفة من السلاسل النصية باستخدام الصنف `Reranking`:

```php
use Laravel\Ai\Reranking;

$response = Reranking::of([
    'Django is a Python web framework.',
    'Laravel is a PHP web application framework.',
    'React is a JavaScript library for building user interfaces.',
])->rerank('PHP frameworks');

$response->first()->document; // "Laravel is a PHP web application framework."
```

تحتوي مجموعات (collections) Laravel أيضًا على ماكرو (macro) باسم `rerank` يقبل اسم حقل (أو دالة مغلقة) واستعلامًا، مما يسهّل إعادة ترتيب نتائج Eloquent:

```php
$articles = Article::all()
    ->rerank('body', 'Laravel tutorials');
```

للتفاصيل الكاملة حول إعداد مزوّدي إعادة الترتيب والخيارات المتاحة، راجع [توثيق AI SDK](/docs/{{version}}/ai-sdk#reranking).

<a name="laravel-scout"></a>
## Laravel Scout

تقنيات البحث الموصوفة أعلاه كلها توابع في منشئ الاستعلامات تستدعيها مباشرة في شيفرتك. أما [Laravel Scout](/docs/{{version}}/scout) فيتبع نهجًا مختلفًا: فهو يوفّر سمة `Searchable` (trait) تضيفها إلى نماذج Eloquent، ويُبقي Scout فهارس البحث متزامنة تلقائيًا عند إنشاء السجلات وتحديثها وحذفها. وهذا مريح بوجه خاص عندما تريد أن تكون نماذجك قابلة للبحث دائمًا دون إدارة تحديثات الفهارس يدويًا.

<a name="database-engine"></a>
### محرك قاعدة البيانات

يجري محرك قاعدة البيانات المدمج في Scout عمليات بحث بالنص الكامل وبـ`LIKE` في قاعدة بياناتك الحالية، دون خدمة خارجية أو بنية تحتية إضافية. أضف السمة (trait) `Searchable` إلى نموذجك ببساطة، وعرّف التابع `toSearchableArray` الذي يُرجع الأعمدة التي تريد أن تكون قابلة للبحث.

يمكنك استخدام سمات PHP (attributes) للتحكم في استراتيجية البحث لكل عمود. فـ`SearchUsingFullText` تستخدم فهرس النص الكامل في قاعدة بياناتك، و`SearchUsingPrefix` تطابق من بداية السلسلة النصية فقط (`example%`)، وأي أعمدة بلا سمة تستخدم استراتيجية `LIKE` الافتراضية مع محارف بديلة (wildcards) على الجانبين (`%example%`):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Attributes\SearchUsingFullText;
use Laravel\Scout\Attributes\SearchUsingPrefix;
use Laravel\Scout\Searchable;

class Article extends Model
{
    use Searchable;

    #[SearchUsingPrefix(['id'])]
    #[SearchUsingFullText(['title', 'body'])]
    public function toSearchableArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
        ];
    }
}
```

> [!WARNING]
> قبل أن تحدّد استخدام قيود استعلام النص الكامل لعمود ما، تأكد من أن له [فهرس نص كامل](/docs/{{version}}/migrations#available-index-types).

بعد إضافة السمة (trait)، يمكنك البحث في نموذجك باستخدام التابع `search` في Scout. وسيرتّب محرك قاعدة بيانات Scout النتائج تلقائيًا بحسب الصلة، حتى في PostgreSQL:

```php
$articles = Article::search('Laravel')->get();
```

محرك قاعدة البيانات خيار ممتاز عندما تكون احتياجات البحث لديك معتدلة وتريد سهولة المزامنة التلقائية للفهارس في Scout دون نشر خدمة خارجية. فهو يتعامل جيدًا مع أكثر حالات البحث شيوعًا، ومنها التصفية والتقسيم إلى صفحات والتعامل مع السجلات المحذوفة حذفًا ناعمًا. للتفاصيل الكاملة، راجع [توثيق Scout](/docs/{{version}}/scout#database-engine).

في PostgreSQL، يدعم Scout أيضًا [البحث الموزون في النص الكامل والتسامح مع الأخطاء الإملائية](/docs/{{version}}/scout#postgresql-full-text-search) باستخدام أعمدة `tsvector` المخزّنة والامتداد `pg_trgm`.

<a name="third-party-engines"></a>
### محركات الأطراف الثالثة

يدعم Scout أيضًا محركات بحث الأطراف الثالثة مثل [Algolia](https://www.algolia.com/) و[Meilisearch](https://www.meilisearch.com) و[Typesense](https://typesense.org). تقدّم خدمات البحث المتخصصة هذه ميزات متقدمة مثل التسامح مع الأخطاء الإملائية والتصفية بالأوجه والبحث الجغرافي وقواعد الترتيب المخصصة، وهي ميزات تصبح مهمة على نطاق كبير جدًا أو عندما تحتاج إلى تجربة بحث أثناء الكتابة متقنة للغاية.

ولأن Scout يوفّر واجهة برمجية موحّدة عبر جميع مشغّلاته، فإن الانتقال لاحقًا من محرك قاعدة البيانات إلى محرك من الأطراف الثالثة لا يتطلب إلا تغييرات طفيفة في الشيفرة. يمكنك البدء بمحرك قاعدة البيانات، ثم الانتقال إلى خدمة من الأطراف الثالثة فقط إذا تجاوزت احتياجات تطبيقك ما تستطيع قاعدة البيانات تقديمه.

للتفاصيل الكاملة حول إعداد محركات الأطراف الثالثة، راجع [توثيق Scout](/docs/{{version}}/scout).

> [!NOTE]
> كثير من التطبيقات لا تحتاج أبدًا إلى محرك بحث خارجي. فالتقنيات المدمجة الموصوفة في هذه الصفحة تغطي الغالبية العظمى من حالات الاستخدام.

<a name="combining-techniques"></a>
## الجمع بين التقنيات

تقنيات البحث الموصوفة في هذه الصفحة ليست متنافية، فالجمع بينها يعطي غالبًا أفضل النتائج. فيما يلي نمطان شائعان يوضحان كيف تعمل هذه الأدوات معًا.

**الاسترجاع بالبحث في النص الكامل + إعادة الترتيب**

استخدم البحث في النص الكامل لتضييق مجموعة بيانات كبيرة بسرعة إلى مجموعة من النتائج المرشّحة، ثم طبّق إعادة الترتيب لفرز هذه النتائج بحسب الصلة الدلالية. يمنحك هذا سرعة البحث الأصلي في النص الكامل في قاعدة البيانات مع دقة تقييم الصلة المدعوم بالذكاء الاصطناعي:

```php
$articles = Article::query()
    ->whereFullText('body', $request->input('query'))
    ->limit(50)
    ->get()
    ->rerank('body', $request->input('query'), limit: 10);
```

**البحث المتجهي + عوامل التصفية التقليدية**

اجمع بين التشابه المتجهي وجمل `where` القياسية لحصر البحث الدلالي في مجموعة فرعية من السجلات. وهذا مفيد عندما تريد بحثًا قائمًا على المعنى لكن تحتاج إلى تقييد النتائج بحسب الملكية أو الفئة أو أي سمة أخرى:

```php
$documents = Document::query()
    ->where('team_id', $user->team_id)
    ->whereVectorSimilarTo('embedding', $request->input('query'))
    ->limit(10)
    ->get();
```
