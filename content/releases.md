# ملاحظات الإصدار

- [نظام الإصدارات](#versioning-scheme)
- [سياسة الدعم](#support-policy)
- [Laravel 13](#laravel-13)

<a name="versioning-scheme"></a>
## نظام الإصدارات

يتبع Laravel والـ packages الرسمية الأخرى التابعة له نظام [الإصدارات الدلالية (Semantic Versioning)](https://semver.org). تصدر الإصدارات الرئيسية من إطار العمل (framework) كل عام (في الربع الأول تقريبًا)، بينما قد تصدر الإصدارات الفرعية وإصدارات الإصلاح بمعدل قد يصل إلى مرة كل أسبوع. ولا ينبغي **أبدًا** أن تتضمن الإصدارات الفرعية وإصدارات الإصلاح تغييرات كاسرة (breaking change).

عند الإشارة إلى إطار عمل Laravel أو الـ components الخاصة به من تطبيقك أو من الـ package، استخدم دائمًا قيدًا (constraint) للإصدار مثل `^13.0`، لأن الإصدارات الرئيسية من Laravel تتضمن فعلًا تغييرات كاسرة. ومع ذلك، نحرص دائمًا على أن تتمكن من الانتقال إلى إصدار رئيسي جديد في يوم واحد أو أقل.

<a name="named-arguments"></a>
#### الوسائط المسمّاة

[الوسائط (argument) المسمّاة](https://www.php.net/manual/en/functions.arguments.php#functions.named-arguments) غير مشمولة بإرشادات التوافق مع الإصدارات السابقة في Laravel. فقد نختار إعادة تسمية وسائط الدوال (function) عند الحاجة لتحسين شيفرة Laravel. لذلك ينبغي استخدام الوسائط المسمّاة عند استدعاء دوال Laravel بحذر، مع إدراك أن أسماء المعاملات (parameter) قد تتغير في المستقبل.

<a name="support-policy"></a>
## سياسة الدعم

لكل إصدارات Laravel، تُوفَّر إصلاحات الأخطاء لمدة 18 شهرًا، وتُوفَّر الإصلاحات الأمنية لمدة عامين. أما المكتبات الإضافية كلها، فلا يتلقى إصلاحات الأخطاء منها إلا أحدث إصدار رئيسي. كما نرجو منك مراجعة إصدارات قواعد البيانات [المدعومة في Laravel](/docs/{{version}}/database#introduction).

<div class="overflow-auto">

| الإصدار | PHP (*)   | تاريخ الإصدار             | إصلاحات الأخطاء حتى     | الإصلاحات الأمنية حتى |
| ------- |-----------| ------------------- | ------------------- | -------------------- |
| 10      | 8.1 - 8.3 | 14 فبراير 2023 | 6 أغسطس 2024    | 4 فبراير 2025   |
| 11      | 8.2 - 8.4 | 12 مارس 2024    | 3 سبتمبر 2025 | 12 مارس 2026     |
| 12      | 8.2 - 8.5 | 24 فبراير 2025 | 13 أغسطس 2026   | 24 فبراير 2027  |
| 13      | 8.3 - 8.6 | 17 مارس 2026    | الربع الثالث من 2027             | 17 مارس 2028     |

</div>

<div class="version-colors">
    <div class="end-of-life">
        <div class="color-box"></div>
        <div>انتهاء العمر الافتراضي</div>
    </div>
    <div class="security-fixes">
        <div class="color-box"></div>
        <div>إصلاحات أمنية فقط</div>
    </div>
</div>

(*) إصدارات PHP المدعومة

<a name="laravel-13"></a>
## Laravel 13

يواصل Laravel 13 وتيرة الإصدار السنوية لـ Laravel، مع التركيز على سير العمل المعتمد على الذكاء الاصطناعي، وقيم افتراضية أقوى، وAPIs أكثر تعبيرًا للمطورين. ويتضمن هذا الإصدار عناصر أساسية رسمية للذكاء الاصطناعي، والـ JSON:API resources، وإمكانات البحث الدلالي / المتجهي، إضافةً إلى تحسينات تدريجية في الـ queues والـ cache والأمان.

<a name="minimal-breaking-changes"></a>
### الحد الأدنى من التغييرات الكاسرة

ركّزنا كثيرًا خلال دورة هذا الإصدار على تقليل التغييرات الكاسرة (breaking change). وبدلًا من ذلك، كرّسنا جهدنا لتقديم تحسينات مستمرة في جودة الاستخدام على مدار العام، لا تكسر التطبيقات القائمة.

لذلك يُعدّ الانتقال إلى Laravel 13 ترقية صغيرة نسبيًا من حيث الجهد، مع تقديمه إمكانات جديدة كبيرة. وعليه، يمكن لمعظم تطبيقات Laravel الانتقال إلى Laravel 13 دون تغيير الكثير من شيفرة التطبيق.

<a name="php-8"></a>
### PHP 8.3

يتطلب Laravel 13.x إصدار PHP 8.3 كحد أدنى.

<a name="ai-sdk"></a>
### Laravel AI SDK

يقدّم Laravel 13 الـ SDK الرسمي [Laravel AI SDK](https://laravel.com/ai)، الذي يوفّر API موحّدًا لتوليد النصوص، وagents تستدعي الأدوات، وembeddings، والصوت، والصور، والتكامل مع مخازن المتجهات.

بفضل AI SDK يمكنك بناء ميزات ذكاء اصطناعي مستقلة عن الـ provider، مع الحفاظ على تجربة مطوّر متّسقة وأصيلة في Laravel.

على سبيل المثال، يمكن إرسال prompt نصي إلى agent أساسي باستدعاء واحد:

```php
use App\Ai\Agents\SalesCoach;

$response = SalesCoach::make()->prompt('Analyze this sales transcript...');

return (string) $response;
```

كما يمكن لـ Laravel AI SDK توليد الصور والصوت وembeddings:

في حالات استخدام التوليد البصري، يوفّر الـ SDK API نظيفًا لإنشاء الصور من prompts نصية مكتوبة بلغة عادية:

```php
use Laravel\Ai\Image;

$image = Image::of('A donut sitting on the kitchen counter')->generate();

$rawContent = (string) $image;
```

وفي التجارب الصوتية، يمكنك تحويل النص إلى صوت طبيعي للمساعدات الذكية والسرد الصوتي وميزات إتاحة الوصول:

```php
use Laravel\Ai\Audio;

$audio = Audio::of('I love coding with Laravel.')->generate();

$rawContent = (string) $audio;
```

وفي سير عمل البحث الدلالي واسترجاع المعلومات، يمكنك توليد embeddings مباشرةً من سلاسل نصية (string):

```php
use Illuminate\Support\Str;

$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

<a name="json-api"></a>
### الـ JSON:API resources

يتضمن Laravel الآن [الـ JSON:API resources](/docs/{{version}}/eloquent-resources#jsonapi-resources) الرسمية، مما يجعل إرجاع استجابات (response) متوافقة مع مواصفة JSON:API أمرًا سهلًا.

تتولى الـ JSON:API resources عمل serialization لكائنات (object) الـ resources، وتضمين العلاقات (relationship)، والحقول الجزئية (sparse fieldsets)، والروابط، وheaders الاستجابة المتوافقة مع JSON:API.

<a name="request-forgery-protection"></a>
### الحماية من تزوير الطلبات

لأغراض الأمان، جرى تحسين الـ middleware الخاص [بالحماية من تزوير الطلبات (request)](/docs/{{version}}/csrf#preventing-csrf-requests) في Laravel واعتماده رسميًا باسم `PreventRequestForgery`، وهو يضيف تحققًا من الطلبات يراعي المصدر (origin)، مع الحفاظ على التوافق مع الحماية من CSRF المعتمدة على الـ tokens.

<a name="queue-routing"></a>
### الـ routing الخاص بالـ queues

يضيف Laravel 13 [routing الـ queues حسب الصنف (class)](/docs/{{version}}/queues#queue-routing) عبر `Queue::route(...)`، مما يتيح لك تعريف قواعد routing افتراضية للـ queue / الاتصال تخص jobs محددة في مكان مركزي واحد:

```php
Queue::route(ProcessPodcast::class, connection: 'redis', queue: 'podcasts');
```

<a name="php-attributes"></a>
### توسيع سمات PHP

يواصل Laravel 13 توسيع دعم سمات (attribute) PHP الرسمية في مختلف أجزاء إطار العمل (framework)، مما يجعل الإعدادات الشائعة والسلوكيات المتعلقة بها أكثر تصريحية وأقرب إلى الأصناف (class) والدوال التي تخصها.

ومن الإضافات البارزة سمات الـ controller والتفويض (authorization) مثل [`#[Middleware]`](/docs/{{version}}/controllers#controller-middleware) و[`#[Authorize]`](/docs/{{version}}/controllers#authorization-attributes)، إضافةً إلى سمات التحكم في الـ jobs المرتبطة بالـ queues مثل [`#[Tries]`](/docs/{{version}}/queues#max-job-attempts-and-timeout) و[`#[Backoff]`](/docs/{{version}}/queues#dealing-with-failed-jobs) و[`#[Timeout]`](/docs/{{version}}/queues#max-job-attempts-and-timeout) و[`#[FailOnTimeout]`](/docs/{{version}}/queues#failing-on-timeout).

على سبيل المثال، يمكن الآن تعريف الـ middleware الخاص بالـ controller وفحوصات الـ policies مباشرةً على الأصناف والدوال:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Post;
use Illuminate\Routing\Attributes\Controllers\Authorize;
use Illuminate\Routing\Attributes\Controllers\Middleware;

#[Middleware('auth')]
class CommentController
{
    #[Middleware('subscribed')]
    #[Authorize('create', [Comment::class, 'post'])]
    public function store(Post $post)
    {
        // ...
    }
}
```

وقد أُضيفت سمات أخرى أيضًا في APIs كل من Eloquent والأحداث (event) والإشعارات والتحقق (validation) من الصحة والاختبار وserialization الـ resources، لتمنحك خيارًا متّسقًا يعتمد على السمات أولًا في مزيد من مجالات إطار العمل.

<a name="cache-touch"></a>
### تمديد مدة بقاء الـ cache

يتضمن Laravel الآن الدالة [`Cache::touch(...)`](/docs/{{version}}/cache)، التي تتيح لك تمديد الـ TTL لعنصر موجود في الـ cache دون استرجاع قيمته وإعادة تخزينها.

<a name="semantic-search"></a>
### البحث الدلالي / المتجهي

يعمّق Laravel 13 إمكانات البحث الدلالي بدعم أصيل للـ queries المتجهة، وسير عمل الـ embeddings، وما يتصل بها من APIs موثّقة في [البحث](/docs/{{version}}/search#semantic-vector-search) و[الـ queries](/docs/{{version}}/queries#vector-similarity-clauses) و[AI SDK](/docs/{{version}}/ai-sdk#embeddings).

تسهّل هذه الميزات بناء تجارب بحث مدعومة بالذكاء الاصطناعي باستخدام PostgreSQL مع `pgvector`، بما في ذلك البحث بالتشابه مقابل embeddings مولَّدة مباشرةً من سلاسل نصية (string).

على سبيل المثال، يمكنك تنفيذ عمليات بحث دلالي بالتشابه مباشرةً من الـ query builder:

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', 'Best wineries in Napa Valley')
    ->limit(10)
    ->get();
```
