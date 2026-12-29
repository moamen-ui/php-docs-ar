# ملاحظات الإصدار

- [نظام الإصدارات](#versioning-scheme)
- [سياسة الدعم](#support-policy)
- [Laravel 13](#laravel-13)

<a name="versioning-scheme"></a>
## نظام الإصدارات

يتبع Laravel وحزمه الرسمية الأخرى نظام [الإصدارات الدلالية (Semantic Versioning)](https://semver.org). تصدر الإصدارات الرئيسية من إطار العمل كل عام (في الربع الأول تقريبًا)، بينما قد تصدر الإصدارات الفرعية وإصدارات الإصلاح بمعدل قد يصل إلى مرة كل أسبوع. ولا ينبغي **أبدًا** أن تتضمن الإصدارات الفرعية وإصدارات الإصلاح تغييرات كاسرة (breaking changes).

عند الإشارة إلى إطار عمل Laravel أو أحد مكوّناته من تطبيقك أو من حزمتك، استخدم دائمًا قيد إصدار مثل `^13.0`، لأن الإصدارات الرئيسية من Laravel تتضمن فعلًا تغييرات كاسرة. ومع ذلك، نحرص دائمًا على أن تتمكن من الانتقال إلى إصدار رئيسي جديد في يوم واحد أو أقل.

<a name="named-arguments"></a>
#### الوسائط المسمّاة

[الوسائط المسمّاة (Named arguments)](https://www.php.net/manual/en/functions.arguments.php#functions.named-arguments) غير مشمولة بإرشادات التوافق مع الإصدارات السابقة في Laravel. فقد نختار إعادة تسمية معاملات الدوال عند الحاجة لتحسين شيفرة Laravel. لذلك ينبغي استخدام الوسائط المسمّاة عند استدعاء توابع Laravel بحذر، مع إدراك أن أسماء المعاملات قد تتغير في المستقبل.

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

يواصل Laravel 13 وتيرة الإصدار السنوية لـLaravel، مع التركيز على سير العمل المعتمد على الذكاء الاصطناعي، وقيم افتراضية أقوى، وواجهات برمجية للمطورين أكثر تعبيرًا. ويتضمن هذا الإصدار مكوّنات أساسية رسمية للذكاء الاصطناعي، وموارد JSON:API، وإمكانات البحث الدلالي / المتجهي، إضافةً إلى تحسينات تدريجية في قوائم الانتظار (queues) والتخزين المؤقت والأمان.

<a name="minimal-breaking-changes"></a>
### الحد الأدنى من التغييرات الكاسرة

ركّزنا كثيرًا خلال دورة هذا الإصدار على تقليل التغييرات الكاسرة. وبدلًا من ذلك، كرّسنا جهدنا لتقديم تحسينات مستمرة في جودة الاستخدام على مدار العام، لا تكسر التطبيقات القائمة.

لذلك يُعدّ الانتقال إلى Laravel 13 ترقية صغيرة نسبيًا من حيث الجهد، مع تقديمه إمكانات جديدة كبيرة. وعليه، يمكن لمعظم تطبيقات Laravel الانتقال إلى Laravel 13 دون تغيير الكثير من شيفرة التطبيق.

<a name="php-8"></a>
### PHP 8.3

يتطلب Laravel 13.x إصدار PHP 8.3 كحد أدنى.

<a name="ai-sdk"></a>
### Laravel AI SDK

يقدّم Laravel 13 حزمة [Laravel AI SDK](https://laravel.com/ai) الرسمية، التي توفّر واجهة برمجية موحّدة لتوليد النصوص، والوكلاء (agents) الذين يستدعون الأدوات، والتضمينات (embeddings)، والصوت، والصور، والتكامل مع مخازن المتجهات.

بفضل AI SDK يمكنك بناء ميزات ذكاء اصطناعي مستقلة عن المزوّد، مع الحفاظ على تجربة مطوّر متّسقة وأصيلة في Laravel.

على سبيل المثال، يمكن إرسال موجّه نصي (prompt) إلى وكيل أساسي باستدعاء واحد:

```php
use App\Ai\Agents\SalesCoach;

$response = SalesCoach::make()->prompt('Analyze this sales transcript...');

return (string) $response;
```

كما يمكن لـLaravel AI SDK توليد الصور والصوت والتضمينات:

في حالات استخدام التوليد البصري، توفّر الحزمة واجهة برمجية نظيفة لإنشاء الصور من موجّهات نصية مكتوبة بلغة عادية:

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

وفي سير عمل البحث الدلالي واسترجاع المعلومات، يمكنك توليد التضمينات مباشرةً من السلاسل النصية:

```php
use Illuminate\Support\Str;

$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

<a name="json-api"></a>
### موارد JSON:API

يتضمن Laravel الآن [موارد JSON:API](/docs/{{version}}/eloquent-resources#jsonapi-resources) الرسمية، مما يجعل إرجاع استجابات متوافقة مع مواصفة JSON:API أمرًا سهلًا.

تتولى موارد JSON:API تسلسل كائنات الموارد، وتضمين العلاقات، والحقول الجزئية (sparse fieldsets)، والروابط، وترويسات الاستجابة المتوافقة مع JSON:API.

<a name="request-forgery-protection"></a>
### الحماية من تزوير الطلبات

لأغراض الأمان، جرى تحسين البرمجية الوسيطة (middleware) الخاصة [بالحماية من تزوير الطلبات](/docs/{{version}}/csrf#preventing-csrf-requests) في Laravel واعتمادها رسميًا باسم `PreventRequestForgery`، وهي تضيف تحققًا من الطلبات يراعي المصدر (origin)، مع الحفاظ على التوافق مع الحماية من CSRF المعتمدة على الرموز.

<a name="queue-routing"></a>
### توجيه قوائم الانتظار

يضيف Laravel 13 [توجيه قوائم الانتظار حسب الصنف](/docs/{{version}}/queues#queue-routing) عبر `Queue::route(...)`، مما يتيح لك تعريف قواعد توجيه افتراضية لقائمة الانتظار / الاتصال لمهام محددة في مكان مركزي واحد:

```php
Queue::route(ProcessPodcast::class, connection: 'redis', queue: 'podcasts');
```

<a name="php-attributes"></a>
### توسيع سمات PHP

يواصل Laravel 13 توسيع دعم سمات PHP (attributes) الرسمية في مختلف أجزاء إطار العمل، مما يجعل الإعدادات الشائعة والسلوكيات المتعلقة بها أكثر تصريحية وأقرب إلى الأصناف والتوابع التي تخصها.

ومن الإضافات البارزة سمات المتحكّمات (controllers) والتفويض مثل [`#[Middleware]`](/docs/{{version}}/controllers#controller-middleware) و[`#[Authorize]`](/docs/{{version}}/controllers#authorization-attributes)، إضافةً إلى سمات التحكم في المهام الموجّهة لقوائم الانتظار مثل [`#[Tries]`](/docs/{{version}}/queues#max-job-attempts-and-timeout) و[`#[Backoff]`](/docs/{{version}}/queues#dealing-with-failed-jobs) و[`#[Timeout]`](/docs/{{version}}/queues#max-job-attempts-and-timeout) و[`#[FailOnTimeout]`](/docs/{{version}}/queues#failing-on-timeout).

على سبيل المثال، يمكن الآن تعريف البرمجيات الوسيطة للمتحكّم وفحوصات السياسات (policies) مباشرةً على الأصناف والتوابع:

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

وقد أُضيفت سمات أخرى أيضًا في واجهات Eloquent والأحداث والإشعارات والتحقق من الصحة والاختبار وتسلسل الموارد، لتمنحك خيارًا متّسقًا يعتمد على السمات أولًا في مزيد من مجالات إطار العمل.

<a name="cache-touch"></a>
### تمديد مدة بقاء التخزين المؤقت

يتضمن Laravel الآن التابع [`Cache::touch(...)`](/docs/{{version}}/cache)، الذي يتيح لك تمديد مدة البقاء (TTL) لعنصر موجود في ذاكرة التخزين المؤقت دون استرجاع قيمته وإعادة تخزينها.

<a name="semantic-search"></a>
### البحث الدلالي / المتجهي

يعمّق Laravel 13 إمكانات البحث الدلالي بدعم أصيل لاستعلامات المتجهات، وسير عمل التضمينات، وما يتصل بها من واجهات برمجية موثّقة في [البحث](/docs/{{version}}/search#semantic-vector-search) و[الاستعلامات](/docs/{{version}}/queries#vector-similarity-clauses) و[AI SDK](/docs/{{version}}/ai-sdk#embeddings).

تسهّل هذه الميزات بناء تجارب بحث مدعومة بالذكاء الاصطناعي باستخدام PostgreSQL مع `pgvector`، بما في ذلك البحث بالتشابه مقابل تضمينات مولَّدة مباشرةً من السلاسل النصية.

على سبيل المثال، يمكنك تنفيذ عمليات بحث دلالي بالتشابه مباشرةً من منشئ الاستعلامات (query builder):

```php
$documents = DB::table('documents')
    ->whereVectorSimilarTo('embedding', 'Best wineries in Napa Valley')
    ->limit(10)
    ->get();
```
