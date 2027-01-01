# البحث

- [مقدمة](#introduction)
    - [البحث في النص الكامل](#introduction-full-text-search)
    - [البحث الدلالي / المتجهي](#introduction-semantic-vector-search)
    - [إعادة الترتيب](#introduction-reranking)
    - [البحث عبر Laravel Scout](#introduction-scout-search-engines)
- [البحث في النص الكامل](#full-text-search)
    - [إضافة فهارس النص الكامل](#adding-full-text-indexes)
    - [تنفيذ queries النص الكامل](#running-full-text-queries)
- [البحث الدلالي / المتجهي](#semantic-vector-search)
    - [توليد الـ embeddings](#generating-embeddings)
    - [تخزين المتجهات وفهرستها](#storing-and-indexing-vectors)
    - [تنفيذ الـ queries بحسب التشابه](#querying-by-similarity)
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

عندما تحتاج إلى ترتيب النتائج بحسب صلة الكلمات المفتاحية، حيث تمنح قاعدة البيانات درجة لكل نتيجة وترتّبها بحسب مدى مطابقتها لمصطلحات البحث، تستفيد الدالة `whereFullText` في الـ query builder في Laravel من فهارس (index) النص الكامل الأصلية في MariaDB وMySQL وPostgreSQL. يفهم البحث في النص الكامل حدود الكلمات وردّ الكلمات إلى جذورها (stemming)، فالبحث عن «running» يمكن أن يطابق سجلات تحتوي على «run». ولا حاجة إلى أي خدمة خارجية.

<a name="introduction-semantic-vector-search"></a>
#### البحث الدلالي / المتجهي

للبحث الدلالي المدعوم بالذكاء الاصطناعي، الذي يطابق النتائج بحسب *المعنى* لا بحسب الكلمات المفتاحية الحرفية، تستخدم الدالة `whereVectorSimilarTo` في الـ query builder الـ embeddings المتجهية المخزّنة في PostgreSQL مع الامتداد `pgvector` أو في MariaDB. فعلى سبيل المثال، يمكن للبحث عن «best wineries in Napa Valley» أن يُظهر مقالًا بعنوان «Top Vineyards to Visit» حتى لو لم تتشارك الكلمات. يتطلب البحث المتجهي PostgreSQL مع الامتداد `pgvector` أو MariaDB 11.7 أو أحدث، إضافة إلى [Laravel AI SDK](/docs/{{version}}/ai-sdk).

<a name="introduction-reranking"></a>
#### إعادة الترتيب

توفّر [AI SDK](/docs/{{version}}/ai-sdk) في Laravel إمكانات إعادة الترتيب (reranking) التي تستخدم الـ AI models لإعادة ترتيب أي مجموعة من النتائج بحسب صلتها الدلالية بالـ query. وتكون إعادة الترتيب فعّالة بوجه خاص كمرحلة ثانية بعد خطوة استرجاع أولية سريعة مثل البحث في النص الكامل، فتحصل على السرعة والدقة الدلالية معًا.

<a name="introduction-scout-search-engines"></a>
#### البحث عبر Laravel Scout

للتطبيقات التي تريد trait `Searchable` يُبقي فهارس (index) البحث متزامنة تلقائيًا مع الـ Eloquent models، يقدّم [Laravel Scout](/docs/{{version}}/scout) محرك قاعدة بيانات مدمجًا وdrivers لخدمات الأطراف الثالثة مثل Algolia وMeilisearch وTypesense وTurbopuffer.

<a name="full-text-search"></a>
## البحث في النص الكامل

تعمل الـ queries التي تستخدم `LIKE` جيدًا في مطابقة النصوص الجزئية البسيطة، لكنها لا تفهم اللغة. فالبحث بـ`LIKE` عن «running» لن يجد سجلًا يحتوي على «run»، كما أن النتائج لا تُرتَّب بحسب الصلة، بل تُرجَع ببساطة بالترتيب الذي تجدها به قاعدة البيانات. يحل البحث في النص الكامل هاتين المشكلتين باستخدام فهارس (index) متخصصة تفهم حدود الكلمات وردّها إلى جذورها وتقييم الصلة، مما يتيح لقاعدة البيانات إرجاع النتائج الأكثر صلة أولًا.

البحث السريع في النص الكامل مدمج في MariaDB وMySQL وPostgreSQL، ولا حاجة إلى خدمة بحث خارجية. كل ما عليك هو إضافة فهرس نص كامل إلى الأعمدة التي تريد البحث فيها، ثم استخدام الدالة `whereFullText` في الـ query builder للبحث فيها.

> [!WARNING]
> البحث في النص الكامل مدعوم حاليًا في MariaDB وMySQL وPostgreSQL.

<a name="adding-full-text-indexes"></a>
### إضافة فهارس النص الكامل

لاستخدام البحث في النص الكامل، أضف أولًا فهرس (index) نص كامل إلى الأعمدة التي تريد البحث فيها. يمكنك إضافة الفهرس إلى عمود واحد، أو تمرير مصفوفة (array) من الأعمدة لإنشاء فهرس مركّب يبحث في عدة حقول في وقت واحد:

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

لمزيد من المعلومات حول إنشاء الفهارس، راجع [توثيق الـ migrations](/docs/{{version}}/migrations#available-index-types).

<a name="running-full-text-queries"></a>
### تنفيذ queries النص الكامل

بعد إنشاء الفهرس (index)، استخدم الدالة `whereFullText` في الـ query builder للبحث فيه. سيولّد Laravel صيغة SQL المناسبة للـ driver الخاص بقاعدة بياناتك، فمثلًا `MATCH(...) AGAINST(...)` في MariaDB وMySQL، و`to_tsvector(...) @@ plainto_tsquery(...)` في PostgreSQL:

```php
$articles = Article::whereFullText('body', 'web developer')->get();
```

عند استخدام MariaDB وMySQL، تُرتَّب النتائج تلقائيًا بحسب درجة الصلة. أما في PostgreSQL، فيصفّي `whereFullText` السجلات المطابقة لكنه لا يرتّبها بحسب الصلة؛ وإذا احتجت إلى ترتيب تلقائي بحسب الصلة في PostgreSQL، ففكّر في استخدام [محرك قاعدة بيانات Scout](#database-engine) الذي يتولى ذلك عنك.

إذا أنشأت فهرس نص كامل مركّبًا عبر عدة أعمدة، فيمكنك البحث في جميعها بتمرير مصفوفة (array) الأعمدة نفسها إلى `whereFullText`:

```php
$articles = Article::whereFullText(
    ['title', 'body'], 'web developer'
)->get();
```

يمكن استخدام الدالة `orWhereFullText` لإضافة شرط بحث في النص الكامل كشرط «or». للتفاصيل الكاملة، راجع [توثيق الـ query builder](/docs/{{version}}/queries#full-text-where-clauses).

<a name="semantic-vector-search"></a>
## البحث الدلالي / المتجهي

يعتمد البحث في النص الكامل على مطابقة الكلمات المفتاحية، إذ يجب أن تظهر كلمات الـ query (بشكل ما) في البيانات. أما البحث الدلالي فيتبع نهجًا مختلفًا جذريًا: فهو يستخدم الـ embeddings المتجهية المولّدة بالذكاء الاصطناعي لتمثيل *معنى* النص على هيئة مصفوفات (array) من الأرقام، ثم يجد النتائج التي يكون معناها الأقرب إلى الـ query. فعلى سبيل المثال، يمكن للبحث عن «best wineries in Napa Valley» أن يُظهر مقالًا بعنوان «Top Vineyards to Visit» حتى لو لم تتشارك الكلمات إطلاقًا.

سير العمل الأساسي للبحث المتجهي هو: توليد embedding (أي مصفوفة رقمية) لكل قطعة محتوى وتخزينه بجانب بياناتك، ثم عند البحث، توليد embedding لـ query المستخدم وإيجاد الـ embeddings المخزّنة الأقرب إليه في الفضاء المتجهي.

> [!NOTE]
> يتطلب البحث المتجهي [Laravel AI SDK](/docs/{{version}}/ai-sdk)، وهو مدعوم في PostgreSQL (ويتطلب الامتداد `pgvector`) وMariaDB 11.7 أو أحدث وMongoDB (ويتطلب الـ package [Laravel MongoDB](https://laravel.com/docs/13.x/mongodb)). جميع قواعد بيانات Postgres على [Laravel Cloud](https://laravel.com/cloud) مثبّت فيها `pgvector` مسبقًا.

<a name="generating-embeddings"></a>
### توليد الـ embeddings

الـ embedding مصفوفة (array) رقمية عالية الأبعاد (تضم عادةً مئات أو آلاف الأرقام) تمثّل المعنى الدلالي لقطعة نص. يمكنك توليد الـ embeddings لسلسلة نصية (string) باستخدام الدالة `toEmbeddings` المتاحة في الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$embedding = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

لتوليد الـ embeddings لعدة مدخلات دفعة واحدة، وهو أكفأ من توليدها واحدًا تلو الآخر لأنه يتطلب استدعاء API واحدًا فقط للـ provider الخاص بالـ embeddings، استخدم الصنف `Embeddings`:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for([
    'Napa Valley has great wine.',
    'Laravel is a PHP framework.',
])->generate();

$response->embeddings; // [[0.123, 0.456, ...], [0.789, 0.012, ...]]
```

لمزيد من التفاصيل حول إعداد الـ providers الخاصة بالـ embeddings وتخصيص الأبعاد والتخزين في الـ cache، راجع [توثيق AI SDK](/docs/{{version}}/ai-sdk#embeddings).

<a name="storing-and-indexing-vectors"></a>
### تخزين المتجهات وفهرستها

لتخزين الـ embeddings المتجهية، عرّف عمودًا من النوع `vector` في الـ migration، مع تحديد عدد الأبعاد الذي يطابق مخرجات الـ provider الخاص بالـ embeddings لديك (مثلًا 1536 للـ model `text-embedding-3-small` من OpenAI). ينبغي لك أيضًا استدعاء `index` على العمود لإنشاء فهرس (index) HNSW (Hierarchical Navigable Small World)، وهو يُسرّع بشكل كبير عمليات البحث عن التشابه في مجموعات البيانات الكبيرة:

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

تضمن الدالة `Schema::ensureVectorExtensionExists` تفعيل الامتداد `pgvector` في قاعدة بيانات PostgreSQL قبل إنشاء الجدول.

في الـ Eloquent model، استخدم الـ cast `AsVector` ليتولى Laravel تلقائيًا التحويل بين مصفوفات (array) PHP وصيغة المتجهات في قاعدة البيانات:

```php
use Illuminate\Database\Eloquent\Casts\AsVector;

protected function casts(): array
{
    return [
        'embedding' => AsVector::class,
    ];
}
```

لمزيد من التفاصيل حول أعمدة المتجهات وفهارسها، راجع [توثيق الـ migrations](/docs/{{version}}/migrations#available-column-types).

<a name="querying-by-similarity"></a>
### تنفيذ الـ queries بحسب التشابه

بعد تخزين الـ embeddings لمحتواك، يمكنك البحث عن سجلات مشابهة باستخدام الدالة `whereVectorSimilarTo`. تقارن هذه الدالة الـ embedding المعطى بالمتجهات المخزّنة باستخدام تشابه جيب التمام (cosine similarity)، وتستبعد النتائج التي تقل عن حدّ `minSimilarity`، وترتّب النتائج تلقائيًا بحسب الصلة، مع السجلات الأكثر تشابهًا أولًا. ينبغي أن يكون الحد قيمة بين `0.0` و`1.0`، حيث تعني `1.0` أن المتجهين متطابقان:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

للتيسير، عند تمرير سلسلة نصية (string) عادية بدلًا من embedding على هيئة مصفوفة (array)، سيولّد Laravel الـ embedding تلقائيًا نيابةً عنك باستخدام الـ provider الخاص بالـ embeddings المُعدّ لديك. وهذا يعني أنه يمكنك تمرير query بحث المستخدم مباشرة دون تحويله إلى embedding يدويًا أولًا:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', 'best wineries in Napa Valley')
    ->limit(10)
    ->get();
```

وللتحكم الأدق في الـ queries المتجهية، تتوفر أيضًا الدوال `whereVectorDistanceLessThan` و`selectVectorDistance` و`orderByVectorDistance`. تتيح لك هذه الدوال العمل مباشرة بقيم المسافة بدلًا من درجات التشابه، أو جلب المسافة المحسوبة كعمود في نتائجك، أو التحكم يدويًا في الترتيب. للتفاصيل الكاملة، راجع [توثيق الـ query builder](/docs/{{version}}/queries#vector-similarity-clauses) و[توثيق AI SDK](/docs/{{version}}/ai-sdk#querying-embeddings).

<a name="reranking-results"></a>
## إعادة ترتيب النتائج

إعادة الترتيب تقنية يعيد فيها AI model ترتيب مجموعة من النتائج بحسب مدى صلة كل نتيجة دلاليًا بـ query معيّن. وعلى خلاف البحث المتجهي الذي يتطلب منك حساب الـ embeddings وتخزينها مسبقًا، تعمل إعادة الترتيب على أي مجموعة من النصوص: فهي تأخذ المحتوى الخام والـ query كمدخلات وتُرجع العناصر مرتّبة بحسب الصلة.

تكون إعادة الترتيب فعّالة بوجه خاص كمرحلة ثانية بعد خطوة استرجاع أولية سريعة. فمثلًا، يمكنك استخدام البحث في النص الكامل لتضييق آلاف السجلات بسرعة إلى أفضل 50 نتيجة مرشّحة، ثم استخدام إعادة الترتيب لوضع النتائج الأكثر صلة في الأعلى. يمنحك نمط «الاسترجاع ثم إعادة الترتيب» هذا السرعة والدقة الدلالية معًا.

يمكنك إعادة ترتيب مصفوفة (array) من السلاسل النصية (string) باستخدام الصنف `Reranking`:

```php
use Laravel\Ai\Reranking;

$response = Reranking::of([
    'Django is a Python web framework.',
    'Laravel is a PHP web application framework.',
    'React is a JavaScript library for building user interfaces.',
])->rerank('PHP frameworks');

$response->first()->document; // "Laravel is a PHP web application framework."
```

تحتوي الـ collections في Laravel أيضًا على الـ macro `rerank` الذي يقبل اسم حقل (أو closure) والـ query، مما يسهّل إعادة ترتيب نتائج Eloquent:

```php
$articles = Article::all()
    ->rerank('body', 'Laravel tutorials');
```

للتفاصيل الكاملة حول إعداد الـ providers الخاصة بإعادة الترتيب والخيارات المتاحة، راجع [توثيق AI SDK](/docs/{{version}}/ai-sdk#reranking).

<a name="laravel-scout"></a>
## Laravel Scout

تقنيات البحث الموصوفة أعلاه كلها دوال في الـ query builder تستدعيها مباشرة في شيفرتك. أما [Laravel Scout](/docs/{{version}}/scout) فيتبع نهجًا مختلفًا: فهو يوفّر trait `Searchable` تضيفه إلى الـ Eloquent models، ويُبقي Scout فهارس (index) البحث متزامنة تلقائيًا عند إنشاء السجلات وتحديثها وحذفها. وهذا مريح بوجه خاص عندما تريد أن تكون الـ models لديك قابلة للبحث دائمًا دون إدارة تحديثات الفهارس يدويًا.

<a name="database-engine"></a>
### محرك قاعدة البيانات

يجري محرك قاعدة البيانات المدمج في Scout عمليات بحث بالنص الكامل وبـ`LIKE` في قاعدة بياناتك الحالية، دون خدمة خارجية أو بنية تحتية إضافية. أضف الـ trait `Searchable` إلى الـ model لديك ببساطة، وعرّف الدالة `toSearchableArray` التي تُرجع الأعمدة التي تريد أن تكون قابلة للبحث.

يمكنك استخدام سمات PHP (attribute) للتحكم في استراتيجية البحث لكل عمود. فـ`SearchUsingFullText` تستخدم فهرس (index) النص الكامل في قاعدة بياناتك، و`SearchUsingPrefix` تطابق من بداية السلسلة النصية (string) فقط (`example%`)، وأي أعمدة بلا سمة تستخدم استراتيجية `LIKE` الافتراضية مع محارف بديلة (wildcard) على الجانبين (`%example%`):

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
> قبل أن تحدّد استخدام قيود (constraint) الـ query للنص الكامل لعمود ما، تأكد من أن له [فهرس نص كامل](/docs/{{version}}/migrations#available-index-types).

بعد إضافة الـ trait، يمكنك البحث في الـ model لديك باستخدام الدالة `search` في Scout. وسيرتّب محرك قاعدة بيانات Scout النتائج تلقائيًا بحسب الصلة، حتى في PostgreSQL:

```php
$articles = Article::search('Laravel')->get();
```

محرك قاعدة البيانات خيار ممتاز عندما تكون احتياجات البحث لديك معتدلة وتريد سهولة المزامنة التلقائية للفهارس في Scout دون نشر خدمة خارجية. فهو يتعامل جيدًا مع أكثر حالات البحث شيوعًا، ومنها التصفية والـ pagination والتعامل مع السجلات المحذوفة بأسلوب soft delete. للتفاصيل الكاملة، راجع [توثيق Scout](/docs/{{version}}/scout#database-engine).

في PostgreSQL، يدعم Scout أيضًا [البحث الموزون في النص الكامل والتسامح مع الأخطاء الإملائية](/docs/{{version}}/scout#postgresql-full-text-search) باستخدام أعمدة `tsvector` المخزّنة والامتداد `pg_trgm`.

<a name="third-party-engines"></a>
### محركات الأطراف الثالثة

يدعم Scout أيضًا محركات بحث الأطراف الثالثة مثل [Algolia](https://www.algolia.com/) و[Meilisearch](https://www.meilisearch.com) و[Typesense](https://typesense.org). تقدّم خدمات البحث المتخصصة هذه ميزات متقدمة مثل التسامح مع الأخطاء الإملائية والتصفية بالأوجه والبحث الجغرافي وقواعد الترتيب المخصصة، وهي ميزات تصبح مهمة على نطاق كبير جدًا أو عندما تحتاج إلى تجربة بحث أثناء الكتابة متقنة للغاية.

ولأن Scout يوفّر API موحّدًا عبر جميع الـ drivers الخاصة به، فإن الانتقال لاحقًا من محرك قاعدة البيانات إلى محرك من الأطراف الثالثة لا يتطلب إلا تغييرات طفيفة في الشيفرة. يمكنك البدء بمحرك قاعدة البيانات، ثم الانتقال إلى خدمة من الأطراف الثالثة فقط إذا تجاوزت احتياجات تطبيقك ما تستطيع قاعدة البيانات تقديمه.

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

اجمع بين التشابه المتجهي وجمل `where` القياسية لحصر البحث الدلالي في مجموعة فرعية من السجلات. وهذا مفيد عندما تريد بحثًا قائمًا على المعنى لكن تحتاج إلى تقييد النتائج بحسب الملكية أو الفئة أو أي سمة (attribute) أخرى:

```php
$documents = Document::query()
    ->where('team_id', $user->team_id)
    ->whereVectorSimilarTo('embedding', $request->input('query'))
    ->limit(10)
    ->get();
```
