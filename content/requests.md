# طلبات HTTP

- [مقدمة](#introduction)
- [التعامل مع الطلب](#interacting-with-the-request)
    - [الوصول إلى الطلب](#accessing-the-request)
    - [مسار الطلب (path) ومضيفه وفعل HTTP](#request-path-and-method)
    - [ترويسات الطلب](#request-headers)
    - [عنوان IP الخاص بالطلب](#request-ip-address)
    - [التفاوض على المحتوى](#content-negotiation)
    - [طلبات PSR-7](#psr7-requests)
- [المدخلات](#input)
    - [استرجاع المدخلات](#retrieving-input)
    - [وجود المدخلات](#input-presence)
    - [دمج مدخلات إضافية](#merging-additional-input)
    - [المدخلات السابقة](#old-input)
    - [ملفات تعريف الارتباط](#cookies)
    - [اقتطاع المدخلات وتطبيعها](#input-trimming-and-normalization)
- [الملفات](#files)
    - [استرجاع الملفات المرفوعة](#retrieving-uploaded-files)
    - [تخزين الملفات المرفوعة](#storing-uploaded-files)
- [إعداد الوكلاء الموثوقين](#configuring-trusted-proxies)
- [إعداد المضيفين الموثوقين](#configuring-trusted-hosts)

<a name="introduction"></a>
## مقدمة

يوفّر الصنف `Illuminate\Http\Request` في Laravel طريقة موجّهة للكائنات للتعامل مع طلب HTTP الحالي الذي يعالجه تطبيقك، كما يتيح لك استرجاع المدخلات وملفات تعريف الارتباط (cookies) والملفات التي أُرسلت مع الطلب.

<a name="interacting-with-the-request"></a>
## التعامل مع الطلب

<a name="accessing-the-request"></a>
### الوصول إلى الطلب

للحصول على نسخة من طلب HTTP الحالي عبر حقن التبعيات (dependency injection)، يجب أن تحدّد نوع (type-hint) الصنف `Illuminate\Http\Request` في دالة المسار المغلقة (closure) أو في تابع المتحكّم (controller). وستحقن [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel نسخة الطلب الوارد تلقائيًا:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Store a new user.
     */
    public function store(Request $request): RedirectResponse
    {
        $name = $request->input('name');

        // Store the user...

        return redirect('/users');
    }
}
```

وكما ذُكر، يمكنك أيضًا تحديد نوع الصنف `Illuminate\Http\Request` في دالة المسار المغلقة. ستحقن حاوية الخدمات الطلب الوارد تلقائيًا في الدالة المغلقة عند تنفيذها:

```php
use Illuminate\Http\Request;

Route::get('/', function (Request $request) {
    // ...
});
```

<a name="dependency-injection-route-parameters"></a>
#### حقن التبعيات ومعاملات المسار

إذا كان تابع المتحكّم يتوقع أيضًا مدخلات من معامل مسار (route parameter)، فعليك سرد معاملات المسار بعد تبعياتك الأخرى. فمثلًا، إذا عُرّف المسار على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::put('/user/{id}', [UserController::class, 'update']);
```

فلا يزال بإمكانك تحديد نوع `Illuminate\Http\Request` والوصول إلى معامل المسار `id` بتعريف تابع المتحكّم كما يلي:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Update the specified user.
     */
    public function update(Request $request, string $id): RedirectResponse
    {
        // Update the user...

        return redirect('/users');
    }
}
```

<a name="request-path-and-method"></a>
### مسار الطلب (path) ومضيفه وفعل HTTP

توفّر نسخة `Illuminate\Http\Request` توابع متنوعة لفحص طلب HTTP الوارد، وهي توسّع الصنف `Symfony\Component\HttpFoundation\Request`. سنناقش أدناه بعضًا من أهم هذه التوابع.

<a name="retrieving-the-request-path"></a>
#### استرجاع مسار الطلب (path)

يُرجع التابع `path` معلومات مسار الطلب (path). فإذا كان الطلب الوارد موجّهًا إلى `http://example.com/foo/bar`، فسيُرجع التابع `path` القيمة `foo/bar`:

```php
$uri = $request->path();
```

<a name="inspecting-the-request-path"></a>
#### فحص مسار الطلب (path) / المسار المسمّى (route)

يتيح لك التابع `is` التحقق من أن مسار الطلب (path) الوارد يطابق نمطًا معينًا. ويمكنك استخدام المحرف `*` محرفًا بديلًا (wildcard) عند استخدام هذا التابع:

```php
if ($request->is('admin/*')) {
    // ...
}
```

وباستخدام التابع `routeIs` يمكنك معرفة ما إذا كان الطلب الوارد قد طابق [مسارًا مسمّى](/docs/{{version}}/routing#named-routes) (named route):

```php
if ($request->routeIs('admin.*')) {
    // ...
}
```

<a name="retrieving-the-request-url"></a>
#### استرجاع رابط URL للطلب

لاسترجاع رابط URL الكامل للطلب الوارد يمكنك استخدام التابع `url` أو `fullUrl`. يُرجع التابع `url` الرابط دون سلسلة الاستعلام (query string)، بينما يتضمّن التابع `fullUrl` سلسلة الاستعلام:

```php
$url = $request->url();

$urlWithQueryString = $request->fullUrl();
```

وإذا أردت إلحاق بيانات سلسلة استعلام برابط URL الحالي، يمكنك استدعاء التابع `fullUrlWithQuery`. يدمج هذا التابع مصفوفة متغيرات سلسلة الاستعلام المعطاة مع سلسلة الاستعلام الحالية:

```php
$request->fullUrlWithQuery(['type' => 'phone']);
```

وإذا أردت الحصول على رابط URL الحالي دون معامل معيّن من معاملات سلسلة الاستعلام، فيمكنك استخدام التابع `fullUrlWithoutQuery`:

```php
$request->fullUrlWithoutQuery(['type']);
```

<a name="retrieving-the-request-host"></a>
#### استرجاع مضيف الطلب

يمكنك استرجاع «المضيف» (host) الخاص بالطلب الوارد عبر التوابع `host` و`httpHost` و`schemeAndHttpHost`:

```php
// http://localhost:8000
$request->host(); // localhost
$request->httpHost(); // localhost:8000
$request->schemeAndHttpHost(); // http://localhost:8000
```

<a name="retrieving-the-request-method"></a>
#### استرجاع فعل HTTP للطلب

يُرجع التابع `method` فعل HTTP الخاص بالطلب. ويمكنك استخدام التابع `isMethod` للتحقق من أن فعل HTTP يطابق سلسلة نصية معينة:

```php
$method = $request->method();

if ($request->isMethod('post')) {
    // ...
}
```

<a name="request-headers"></a>
### ترويسات الطلب

يمكنك استرجاع ترويسة طلب (header) من نسخة `Illuminate\Http\Request` باستخدام التابع `header`. وإذا لم تكن الترويسة موجودة في الطلب، فستُرجع القيمة `null`. غير أن التابع `header` يقبل وسيطًا ثانيًا اختياريًا يُرجع إذا لم تكن الترويسة موجودة في الطلب:

```php
$value = $request->header('X-Header-Name');

$value = $request->header('X-Header-Name', 'default');
```

ويمكن استخدام التابع `hasHeader` لمعرفة ما إذا كان الطلب يحتوي على ترويسة معينة:

```php
if ($request->hasHeader('X-Header-Name')) {
    // ...
}
```

ولتسهيل الأمر، يمكن استخدام التابع `bearerToken` لاسترجاع رمز حامل (bearer token) من الترويسة `Authorization`. وإذا لم يكن هناك رمز، فستُرجع القيمة `null`:

```php
$token = $request->bearerToken();
```

<a name="request-ip-address"></a>
### عنوان IP الخاص بالطلب

يمكن استخدام التابع `ip` لاسترجاع عنوان IP الخاص بالعميل الذي أرسل الطلب إلى تطبيقك:

```php
$ipAddress = $request->ip();
```

وإذا أردت استرجاع مصفوفة من عناوين IP، بما في ذلك جميع عناوين IP الخاصة بالعميل التي مرّرها الوكلاء (proxies)، فيمكنك استخدام التابع `ips`. سيكون عنوان IP «الأصلي» للعميل في نهاية المصفوفة:

```php
$ipAddresses = $request->ips();
```

وبوجه عام، ينبغي اعتبار عناوين IP مدخلات غير موثوقة يتحكم بها المستخدم، وألا تُستخدم إلا لأغراض معلوماتية.

<a name="content-negotiation"></a>
### التفاوض على المحتوى

يوفّر Laravel عدة توابع لفحص أنواع المحتوى التي يطلبها الطلب الوارد عبر الترويسة `Accept`. أولًا، يُرجع التابع `getAcceptableContentTypes` مصفوفة تحتوي على جميع أنواع المحتوى التي يقبلها الطلب:

```php
$contentTypes = $request->getAcceptableContentTypes();
```

يقبل التابع `accepts` مصفوفة من أنواع المحتوى ويُرجع `true` إذا كان الطلب يقبل أيًّا منها. وفيما عدا ذلك يُرجع `false`:

```php
if ($request->accepts(['text/html', 'application/json'])) {
    // ...
}
```

ويمكنك استخدام التابع `prefers` لمعرفة أيّ نوع محتوى من مصفوفة أنواع معطاة هو الأكثر تفضيلًا لدى الطلب. وإذا لم يقبل الطلب أيًّا من أنواع المحتوى المقدَّمة، فستُرجع القيمة `null`:

```php
$preferred = $request->prefers(['text/html', 'application/json']);
```

وبما أن كثيرًا من التطبيقات لا تقدّم سوى HTML أو JSON، يمكنك استخدام التابع `expectsJson` لمعرفة سريعة بما إذا كان الطلب الوارد يتوقع استجابة JSON:

```php
if ($request->expectsJson()) {
    // ...
}
```

وإذا احتجت إلى معرفة ما إذا كان الطلب يفضّل Markdown تحديدًا أو يقبله ضمن أنواع محتوى أخرى، كما في حالة خدمة وكلاء الذكاء الاصطناعي أو عملاء آخرين يستهلكون استجابات Markdown، فيمكنك استخدام التابعين `wantsMarkdown` و`acceptsMarkdown`:

```php
if ($request->wantsMarkdown()) {
    // The client's most preferred content type is text/markdown...
}

if ($request->acceptsMarkdown()) {
    // The client accepts Markdown responses...
}
```

<a name="psr7-requests"></a>
### طلبات PSR-7

يحدّد [معيار PSR-7](https://www.php-fig.org/psr/psr-7/) واجهات (interfaces) لرسائل HTTP، بما في ذلك الطلبات والاستجابات. وإذا أردت الحصول على نسخة من طلب PSR-7 بدلًا من طلب Laravel، فعليك أولًا تثبيت بعض المكتبات. يستخدم Laravel مكوّن *Symfony HTTP Message Bridge* لتحويل الطلبات والاستجابات المعتادة في Laravel إلى تنفيذات متوافقة مع PSR-7:

```shell
composer require symfony/psr-http-message-bridge
composer require nyholm/psr7
```

بعد تثبيت هذه المكتبات، يمكنك الحصول على طلب PSR-7 بتحديد نوع واجهة الطلب في دالة المسار المغلقة أو في تابع المتحكّم:

```php
use Psr\Http\Message\ServerRequestInterface;

Route::get('/', function (ServerRequestInterface $request) {
    // ...
});
```

> [!NOTE]
> إذا أرجعت نسخة استجابة PSR-7 من مسار أو متحكّم، فسيجري تحويلها تلقائيًا إلى نسخة استجابة Laravel ويعرضها إطار العمل.

<a name="input"></a>
## المدخلات

<a name="retrieving-input"></a>
### استرجاع المدخلات

<a name="retrieving-all-input-data"></a>
#### استرجاع جميع بيانات المدخلات

يمكنك استرجاع جميع بيانات المدخلات الخاصة بالطلب الوارد على شكل `array` باستخدام التابع `all`. ويمكن استخدام هذا التابع سواء كان الطلب الوارد من نموذج HTML (form) أو طلب XHR:

```php
$input = $request->all();
```

وباستخدام التابع `collect` يمكنك استرجاع جميع بيانات المدخلات الخاصة بالطلب الوارد على شكل [مجموعة](/docs/{{version}}/collections) (collection):

```php
$input = $request->collect();
```

ويتيح لك التابع `collect` أيضًا استرجاع جزء من مدخلات الطلب الوارد على شكل مجموعة:

```php
$request->collect('users')->each(function (string $user) {
    // ...
});
```

<a name="retrieving-an-input-value"></a>
#### استرجاع قيمة مدخل

باستخدام بضعة توابع بسيطة يمكنك الوصول إلى جميع مدخلات المستخدم من نسخة `Illuminate\Http\Request` دون القلق بشأن فعل HTTP المستخدم في الطلب. وبصرف النظر عن فعل HTTP، يمكن استخدام التابع `input` لاسترجاع مدخلات المستخدم:

```php
$name = $request->input('name');
```

ويمكنك تمرير قيمة افتراضية وسيطًا ثانيًا إلى التابع `input`. ستُرجع هذه القيمة إذا لم تكن قيمة المدخل المطلوبة موجودة في الطلب:

```php
$name = $request->input('name', 'Sally');
```

وعند التعامل مع نماذج HTML تحتوي على مدخلات من نوع المصفوفات، استخدم صيغة النقاط (dot notation) للوصول إلى المصفوفات:

```php
$name = $request->input('products.0.name');

$names = $request->input('products.*.name');
```

ويمكنك استدعاء التابع `input` دون أي وسائط لاسترجاع جميع قيم المدخلات على شكل مصفوفة ترابطية:

```php
$input = $request->input();
```

<a name="retrieving-input-from-the-query-string"></a>
#### استرجاع المدخلات من سلسلة الاستعلام

بينما يسترجع التابع `input` القيم من كامل حمولة الطلب (payload) بما فيها سلسلة الاستعلام، فإن التابع `query` لا يسترجع إلا القيم من سلسلة الاستعلام:

```php
$name = $request->query('name');
```

وإذا لم تكن بيانات قيمة سلسلة الاستعلام المطلوبة موجودة، فسيُرجع الوسيط الثاني لهذا التابع:

```php
$name = $request->query('name', 'Helen');
```

ويمكنك استدعاء التابع `query` دون أي وسائط لاسترجاع جميع قيم سلسلة الاستعلام على شكل مصفوفة ترابطية:

```php
$query = $request->query();
```

<a name="retrieving-json-input-values"></a>
#### استرجاع قيم مدخلات JSON

عند إرسال طلبات JSON إلى تطبيقك، يمكنك الوصول إلى بيانات JSON عبر التابع `input` ما دامت ترويسة `Content-Type` الخاصة بالطلب مضبوطة بشكل صحيح على `application/json`. ويمكنك حتى استخدام صيغة النقاط لاسترجاع القيم المتداخلة داخل مصفوفات / كائنات JSON:

```php
$name = $request->input('user.name');
```

<a name="retrieving-stringable-input-values"></a>
#### استرجاع قيم المدخلات على شكل Stringable

بدلًا من استرجاع بيانات مدخلات الطلب على شكل `string` أولي، يمكنك استخدام التابع `string` لاسترجاع بيانات الطلب على شكل نسخة من [Illuminate\Support\Stringable](/docs/{{version}}/strings):

```php
$name = $request->string('name')->trim();
```

<a name="retrieving-integer-input-values"></a>
#### استرجاع قيم المدخلات على شكل أعداد صحيحة

لاسترجاع قيم المدخلات على شكل أعداد صحيحة، يمكنك استخدام التابع `integer`. سيحاول هذا التابع تحويل نوع قيمة المدخل (cast) إلى عدد صحيح. وإذا لم يكن المدخل موجودًا، فسيُرجع القيمة الافتراضية التي تحدّدها. وهذا مفيد بشكل خاص للتقسيم إلى صفحات (pagination) أو للمدخلات الرقمية الأخرى:

```php
$perPage = $request->integer('per_page');
```

<a name="retrieving-boolean-input-values"></a>
#### استرجاع قيم المدخلات المنطقية

عند التعامل مع عناصر HTML مثل خانات الاختيار (checkboxes)، قد يتلقى تطبيقك قيمًا «صائبة» (truthy) هي في الواقع سلاسل نصية، مثل «true» أو «on». ولتسهيل الأمر، يمكنك استخدام التابع `boolean` لاسترجاع هذه القيم على شكل قيم منطقية. يُرجع التابع `boolean` القيمة `true` للقيم 1 و«1» وtrue و«true» و«on» و«yes». أما جميع القيم الأخرى فتُرجع `false`:

```php
$archived = $request->boolean('archived');
```

<a name="retrieving-input-values-strictly"></a>
#### استرجاع قيم المدخلات بصرامة

تحوّل التوابع `string` و`integer` و`float` و`boolean` نوع أي مدخل تتلقاه. فمثلًا، يحوّل التابع `integer` القيمة `?count=abc` إلى `0`، بينما يتسبب `?name[]=taylor` في أن يطلق التابع `string` الخطأ «Array to string conversion». وإذا كنت تفضّل الحصول على القيمة الافتراضية عندما لا يكون المدخل من النوع المتوقع، فيمكنك تمرير `strict: true` إلى هذه التوابع:

```php
$count = $request->integer('count', 5, strict: true);

$price = $request->float('price', strict: true);

$name = $request->string('name', 'Guest', strict: true);

$archived = $request->boolean('archived', strict: true);
```

وعند تفعيل الوضع الصارم، يُرجع التابعان `integer` و`float` القيمة الافتراضية ما لم يكن المدخل عددًا صحيحًا أو رقمًا صالحًا، ويُرجع التابع `string` القيمة الافتراضية ما لم يكن المدخل سلسلة نصية أو رقمًا، ويُرجع التابع `boolean` القيمة الافتراضية ما لم يكن المدخل إحدى القيم `1` أو `true` أو `on` أو `yes` أو `0` أو `false` أو `off` أو `no`.

<a name="retrieving-array-input-values"></a>
#### استرجاع قيم المدخلات المصفوفية

يمكن استرجاع قيم المدخلات التي تحتوي على مصفوفات باستخدام التابع `array`. سيحوّل هذا التابع قيمة المدخل دائمًا إلى مصفوفة. وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، فستُرجع مصفوفة فارغة:

```php
$versions = $request->array('versions');
```

<a name="retrieving-date-input-values"></a>
#### استرجاع قيم مدخلات التاريخ

لتسهيل الأمر، يمكن استرجاع قيم المدخلات التي تحتوي على تواريخ / أوقات على شكل نسخ Carbon باستخدام التابع `date`. وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$birthday = $request->date('birthday');
```

ويمكن استخدام الوسيطين الثاني والثالث اللذين يقبلهما التابع `date` لتحديد صيغة التاريخ والمنطقة الزمنية على التوالي:

```php
$elapsed = $request->date('elapsed', '!H:i', 'Europe/Madrid');
```

وإذا كانت قيمة المدخل موجودة لكن صيغتها غير صالحة، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق من صحة المدخل قبل استدعاء التابع `date`.

<a name="retrieving-interval-input-values"></a>
#### استرجاع قيم مدخلات الفترات الزمنية

يمكن استرجاع قيم المدخلات التي تحتوي على مدد زمنية على شكل نسخ `CarbonInterval` باستخدام التابع `interval`. وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$duration = $request->interval('duration');
```

وإذا كانت قيمة المدخل رقمية، يمكنك تقديم وحدة وسيطًا ثانيًا. قد تكون الوحدة سلسلة نصية مثل `second` أو `minute` أو `day`، أو نسخة من التعداد (enum) `Carbon\Unit`:

```php
use Carbon\Unit;

$timeout = $request->interval('timeout', 'second');

$delay = $request->interval('delay', Unit::Minute);
```

وإذا كانت قيمة المدخل موجودة لكن صيغتها غير صالحة، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق من صحة المدخل قبل استدعاء التابع `interval`.

<a name="retrieving-uuid-input-values"></a>
#### استرجاع قيم مدخلات UUID وULID

يمكن استرجاع قيم المدخلات التي تحتوي على UUID أو ULID باستخدام التابعين `uuid` و`ulid`، اللذين يُرجعان نسخًا من `Ramsey\Uuid\UuidInterface` و`Symfony\Component\Uid\Ulid` على التوالي. وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$orderId = $request->uuid('order_id');

$eventId = $request->ulid('event_id');
```

وإذا كانت قيمة المدخل موجودة لكنها ليست UUID أو ULID صالحًا، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق من صحة المدخل قبل استدعاء هذين التابعين.

<a name="retrieving-enum-input-values"></a>
#### استرجاع قيم مدخلات التعداد

يمكن أيضًا استرجاع قيم المدخلات التي تقابل [تعدادات PHP](https://www.php.net/manual/en/language.types.enumerations.php) (enums) من الطلب. وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، أو لم تكن للتعداد قيمة مرتبطة تطابق قيمة المدخل، فستُرجع القيمة `null`. يقبل التابع `enum` اسم قيمة المدخل وسيطًا أول وصنف التعداد وسيطًا ثانيًا:

```php
use App\Enums\Status;

$status = $request->enum('status', Status::class);
```

ويمكنك أيضًا تقديم قيمة افتراضية تُرجع إذا كانت القيمة مفقودة أو غير صالحة:

```php
$status = $request->enum('status', Status::class, Status::Pending);
```

وإذا كانت قيمة المدخل مصفوفة من القيم التي تقابل تعداد PHP، فيمكنك استخدام التابع `enums` لاسترجاع مصفوفة القيم على شكل نسخ من التعداد:

```php
use App\Enums\Product;

$products = $request->enums('products', Product::class);
```

<a name="retrieving-model-input-values"></a>
#### استرجاع قيم مدخلات النماذج

عند استخدام [طلبات النماذج](/docs/{{version}}/validation#form-request-validation) (form requests)، يمكنك استرجاع نماذج Eloquent باستخدام المعرّفات الموجودة في مدخلات الطلب. يُرجع التابع `model` القيمة `null` إذا كان المدخل فارغًا أو لم يوجد سجل مطابق، بينما يرمي التابع `modelOrFail` الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`. وإذا كانت قيمة المدخل مصفوفة من المعرّفات، فيمكنك استخدام التابع `models` لاسترجاع مجموعة Eloquent من السجلات المطابقة:

```php
use App\Models\User;

$user = $request->model('user_id', User::class);

$user = $request->modelOrFail('user_id', User::class);

$users = $request->models('user_ids', User::class);
```

وإذا حذفت صنف النموذج، فسيستنتجه Laravel من مفتاح المدخل بإزالة اللاحقة `_id` أو `_ids` وتحويل الاسم المتبقي إلى صيغته المفردة بنمط «studly case». ويُستخرج النموذج من مساحة الأسماء `Models` في تطبيقك، ثم من مساحة الأسماء الجذرية للتطبيق إذا لم يوجد نموذج كهذا:

```php
$user = $request->model('user_id'); // App\Models\User

$users = $request->models('user_ids'); // Collection<App\Models\User>
```

ويمكنك أيضًا تمرير دالة مغلقة لتقييد الاستعلام المستخدم لاسترجاع النماذج. تستقبل الدالة المغلقة نسخة من منشئ استعلامات Eloquent، وتُجمَّع شروطها معًا قبل تطبيق المعرّفات الواردة من مدخلات الطلب. ويمكن تمرير الدالة المغلقة وسيطًا ثانيًا، أو وسيطًا ثالثًا بعد صنف نموذج صريح:

```php
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

$user = $request->model('user_id', function (Builder $query) use ($request) {
    $query->where('team_id', $request->user()->team_id);
});

$author = $request->modelOrFail('author_id', User::class, function (Builder $query) use ($request) {
    $query->where('team_id', $request->user()->team_id);
});
```

<a name="retrieving-input-via-dynamic-properties"></a>
#### استرجاع المدخلات عبر الخصائص الديناميكية

يمكنك أيضًا الوصول إلى مدخلات المستخدم باستخدام الخصائص الديناميكية على نسخة `Illuminate\Http\Request`. فمثلًا، إذا كان أحد نماذج HTML في تطبيقك يحتوي على حقل `name`، فيمكنك الوصول إلى قيمة الحقل على النحو التالي:

```php
$name = $request->name;
```

وعند استخدام الخصائص الديناميكية، سيبحث Laravel أولًا عن قيمة المعامل في حمولة الطلب. وإذا لم تكن موجودة، فسيبحث عن الحقل في معاملات المسار المطابق.

<a name="retrieving-a-portion-of-the-input-data"></a>
#### استرجاع جزء من بيانات المدخلات

إذا احتجت إلى استرجاع جزء من بيانات المدخلات، فيمكنك استخدام التابعين `only` و`except`. يقبل كلا التابعين `array` واحدة أو قائمة ديناميكية من الوسائط:

```php
$input = $request->only(['username', 'password']);

$input = $request->only('username', 'password');

$input = $request->except(['credit_card']);

$input = $request->except('credit_card');
```

> [!WARNING]
> يُرجع التابع `only` جميع أزواج المفتاح / القيمة التي تطلبها؛ لكنه لن يُرجع أزواج المفتاح / القيمة غير الموجودة في الطلب.

<a name="input-presence"></a>
### وجود المدخلات

يمكنك استخدام التابع `has` لمعرفة ما إذا كانت قيمة موجودة في الطلب. يُرجع التابع `has` القيمة `true` إذا كانت القيمة موجودة في الطلب:

```php
if ($request->has('name')) {
    // ...
}
```

وعند تمرير مصفوفة، سيتحقق التابع `has` مما إذا كانت جميع القيم المحدّدة موجودة:

```php
if ($request->has(['name', 'email'])) {
    // ...
}
```

ويُرجع التابع `hasAny` القيمة `true` إذا كانت أي من القيم المحدّدة موجودة:

```php
if ($request->hasAny(['name', 'email'])) {
    // ...
}
```

وينفّذ التابع `whenHas` الدالة المغلقة المعطاة إذا كانت القيمة موجودة في الطلب:

```php
$request->whenHas('name', function (string $input) {
    // ...
});
```

ويمكن تمرير دالة مغلقة ثانية إلى التابع `whenHas` تُنفَّذ إذا لم تكن القيمة المحدّدة موجودة في الطلب:

```php
$request->whenHas('name', function (string $input) {
    // The "name" value is present...
}, function () {
    // The "name" value is not present...
});
```

وإذا أردت معرفة ما إذا كانت قيمة موجودة في الطلب وليست سلسلة نصية فارغة، فيمكنك استخدام التابع `filled`:

```php
if ($request->filled('name')) {
    // ...
}
```

وإذا أردت معرفة ما إذا كانت قيمة مفقودة من الطلب أو سلسلة نصية فارغة، فيمكنك استخدام التابع `isNotFilled`:

```php
if ($request->isNotFilled('name')) {
    // ...
}
```

وعند تمرير مصفوفة، سيتحقق التابع `isNotFilled` مما إذا كانت جميع القيم المحدّدة مفقودة أو فارغة:

```php
if ($request->isNotFilled(['name', 'email'])) {
    // ...
}
```

ويُرجع التابع `anyFilled` القيمة `true` إذا كانت أي من القيم المحدّدة ليست سلسلة نصية فارغة:

```php
if ($request->anyFilled(['name', 'email'])) {
    // ...
}
```

وينفّذ التابع `whenFilled` الدالة المغلقة المعطاة إذا كانت القيمة موجودة في الطلب وليست سلسلة نصية فارغة:

```php
$request->whenFilled('name', function (string $input) {
    // ...
});
```

ويمكن تمرير دالة مغلقة ثانية إلى التابع `whenFilled` تُنفَّذ إذا لم تكن القيمة المحدّدة «معبّأة»:

```php
$request->whenFilled('name', function (string $input) {
    // The "name" value is filled...
}, function () {
    // The "name" value is not filled...
});
```

ولمعرفة ما إذا كان مفتاح معيّن غائبًا عن الطلب، يمكنك استخدام التابعين `missing` و`whenMissing`:

```php
if ($request->missing('name')) {
    // ...
}

$request->whenMissing('name', function () {
    // The "name" value is missing...
}, function () {
    // The "name" value is present...
});
```

<a name="merging-additional-input"></a>
### دمج مدخلات إضافية

قد تحتاج أحيانًا إلى دمج مدخلات إضافية يدويًا في بيانات مدخلات الطلب الحالية. ولتحقيق ذلك يمكنك استخدام التابع `merge`. وإذا كان مفتاح مدخل معيّن موجودًا أصلًا في الطلب، فستُستبدل قيمته بالبيانات المقدّمة إلى التابع `merge`:

```php
$request->merge(['votes' => 0]);
```

ويمكن استخدام التابع `mergeIfMissing` لدمج المدخلات في الطلب إذا لم تكن المفاتيح المقابلة موجودة أصلًا في بيانات مدخلات الطلب:

```php
$request->mergeIfMissing(['votes' => 0]);
```

<a name="old-input"></a>
### المدخلات السابقة

يتيح لك Laravel الاحتفاظ بمدخلات أحد الطلبات أثناء الطلب التالي. وهذه الميزة مفيدة بشكل خاص لإعادة تعبئة نماذج HTML بعد اكتشاف أخطاء في التحقق من الصحة. ومع ذلك، إذا كنت تستخدم [ميزات التحقق من الصحة](/docs/{{version}}/validation) المضمّنة في Laravel، فمن المحتمل ألّا تحتاج إلى أن تستخدم بنفسك مباشرةً توابع ومض المدخلات (flash) إلى الجلسة هذه، إذ تستدعيها بعض مرافق التحقق المدمجة في Laravel تلقائيًا.

<a name="flashing-input-to-the-session"></a>
#### ومض المدخلات إلى الجلسة

يومض التابع `flash` في الصنف `Illuminate\Http\Request` المدخلات الحالية إلى [الجلسة](/docs/{{version}}/session) (session) لتكون متاحة أثناء الطلب التالي للمستخدم إلى التطبيق:

```php
$request->flash();
```

ويمكنك أيضًا استخدام التابعين `flashOnly` و`flashExcept` لومض جزء من بيانات الطلب إلى الجلسة. وهذان التابعان مفيدان لإبقاء المعلومات الحساسة مثل كلمات المرور خارج الجلسة:

```php
$request->flashOnly(['username', 'email']);

$request->flashExcept('password');
```

<a name="flashing-input-then-redirecting"></a>
#### ومض المدخلات ثم إعادة التوجيه

بما أنك ستحتاج غالبًا إلى ومض المدخلات إلى الجلسة ثم إعادة التوجيه إلى الصفحة السابقة، فيمكنك بسهولة ربط ومض المدخلات بإعادة التوجيه باستخدام التابع `withInput`:

```php
return redirect('/form')->withInput();

return redirect()->route('user.create')->withInput();

return redirect('/form')->withInput(
    $request->except('password')
);
```

<a name="retrieving-old-input"></a>
#### استرجاع المدخلات السابقة

لاسترجاع المدخلات التي وُمضت من الطلب السابق، استدعِ التابع `old` على نسخة من `Illuminate\Http\Request`. سيسحب التابع `old` بيانات المدخلات التي وُمضت سابقًا من [الجلسة](/docs/{{version}}/session):

```php
$username = $request->old('username');
```

كما يوفّر Laravel الدالة المساعدة العامة `old`. وإذا كنت تعرض مدخلات سابقة داخل [قالب Blade](/docs/{{version}}/blade)، فمن الأنسب استخدام الدالة المساعدة `old` لإعادة تعبئة النموذج. وإذا لم تكن هناك مدخلات سابقة للحقل المعطى، فستُرجع القيمة `null`:

```blade
<input type="text" name="username" value="{{ old('username') }}">
```

<a name="cookies"></a>
### ملفات تعريف الارتباط

<a name="retrieving-cookies-from-requests"></a>
#### استرجاع ملفات تعريف الارتباط من الطلبات

جميع ملفات تعريف الارتباط التي ينشئها إطار عمل Laravel مشفّرة ومُوقَّعة برمز مصادقة، أي أنها تُعتبر غير صالحة إذا غيّرها العميل. ولاسترجاع قيمة ملف تعريف ارتباط من الطلب، استخدم التابع `cookie` على نسخة `Illuminate\Http\Request`:

```php
$value = $request->cookie('name');
```

<a name="input-trimming-and-normalization"></a>
## اقتطاع المدخلات وتطبيعها

افتراضيًا، يضمّ Laravel البرمجيتين الوسيطتين (middleware) `Illuminate\Foundation\Http\Middleware\TrimStrings` و`Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull` في مكدّس البرمجيات الوسيطة العامة لتطبيقك. ستقتطع هاتان البرمجيتان الوسيطتان تلقائيًا المسافات الزائدة من جميع الحقول النصية الواردة في الطلب، وتحوّل أي حقول نصية فارغة إلى `null`. وهذا يعفيك من الانشغال بمسائل التطبيع هذه في مساراتك ومتحكّماتك.

#### تعطيل تطبيع المدخلات

إذا أردت تعطيل هذا السلوك لجميع الطلبات، فيمكنك إزالة البرمجيتين الوسيطتين من مكدّس البرمجيات الوسيطة في تطبيقك باستدعاء التابع `$middleware->remove` في الملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull;
use Illuminate\Foundation\Http\Middleware\TrimStrings;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->remove([
        ConvertEmptyStringsToNull::class,
        TrimStrings::class,
    ]);
})
```

وإذا أردت تعطيل اقتطاع النصوص وتحويل النصوص الفارغة لمجموعة فرعية من الطلبات إلى تطبيقك، فيمكنك استخدام التابعين `trimStrings` و`convertEmptyStringsToNull` الخاصين بالبرمجيات الوسيطة داخل الملف `bootstrap/app.php`. يقبل كلا التابعين مصفوفة من الدوال المغلقة، يجب أن تُرجع `true` أو `false` للإشارة إلى ما إذا كان ينبغي تخطي تطبيع المدخلات:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->convertEmptyStringsToNull(except: [
        fn (Request $request) => $request->is('admin/*'),
    ]);

    $middleware->trimStrings(except: [
        fn (Request $request) => $request->is('admin/*'),
    ]);
})
```

<a name="files"></a>
## الملفات

<a name="retrieving-uploaded-files"></a>
### استرجاع الملفات المرفوعة

يمكنك استرجاع الملفات المرفوعة من نسخة `Illuminate\Http\Request` باستخدام التابع `file` أو باستخدام الخصائص الديناميكية. يُرجع التابع `file` نسخة من الصنف `Illuminate\Http\UploadedFile`، الذي يوسّع الصنف `SplFileInfo` في PHP ويوفّر توابع متنوعة للتعامل مع الملف:

```php
$file = $request->file('photo');

$file = $request->photo;
```

ويمكنك معرفة ما إذا كان ملف موجودًا في الطلب باستخدام التابع `hasFile`:

```php
if ($request->hasFile('photo')) {
    // ...
}
```

وإذا كان الملف المرفوع صورة تحتاج إلى معالجتها قبل تخزينها، فيمكنك استخدام التابع `image` لاسترجاع نسخة من `Illuminate\Image\Image`، أو `null` إذا لم يكن الملف موجودًا:

```php
$image = $request->image('photo');
```

لمزيد من المعلومات حول معالجة الصور، يُرجى الاطلاع على [توثيق معالجة الصور](/docs/{{version}}/images) الكامل.

<a name="validating-successful-uploads"></a>
#### التحقق من نجاح الرفع

بالإضافة إلى التحقق من وجود الملف، يمكنك التأكد من عدم حدوث مشكلات في رفعه عبر التابع `isValid`:

```php
if ($request->file('photo')->isValid()) {
    // ...
}
```

<a name="file-paths-extensions"></a>
#### مسارات الملفات وامتداداتها

يحتوي الصنف `UploadedFile` أيضًا على توابع للوصول إلى المسار الكامل للملف وامتداده. سيحاول التابع `extension` تخمين امتداد الملف بناءً على محتواه. وقد يختلف هذا الامتداد عن الامتداد الذي قدّمه العميل:

```php
$path = $request->photo->path();

$extension = $request->photo->extension();
```

<a name="other-file-methods"></a>
#### توابع الملفات الأخرى

هناك توابع أخرى متنوعة متاحة على نسخ `UploadedFile`. اطّلع على [توثيق API الخاص بالصنف](https://github.com/symfony/symfony/blob/6.0/src/Symfony/Component/HttpFoundation/File/UploadedFile.php) لمزيد من المعلومات حول هذه التوابع.

<a name="storing-uploaded-files"></a>
### تخزين الملفات المرفوعة

لتخزين ملف مرفوع، ستستخدم عادةً أحد [أنظمة الملفات](/docs/{{version}}/filesystem) المُعدّة لديك. يحتوي الصنف `UploadedFile` على التابع `store` الذي ينقل الملف المرفوع إلى أحد أقراصك (disks)، وقد يكون موقعًا على نظام الملفات المحلي أو موقع تخزين سحابي مثل Amazon S3.

يقبل التابع `store` المسار الذي ينبغي تخزين الملف فيه نسبةً إلى المجلد الجذر المُعدّ لنظام الملفات. ويجب ألّا يحتوي هذا المسار على اسم ملف، لأنه سيُولَّد معرّف فريد تلقائيًا ليكون اسم الملف.

ويقبل التابع `store` أيضًا وسيطًا ثانيًا اختياريًا لاسم القرص الذي ينبغي استخدامه لتخزين الملف. وسيُرجع التابع مسار الملف نسبةً إلى جذر القرص:

```php
$path = $request->photo->store('images');

$path = $request->photo->store('images', 's3');
```

وإذا كنت لا تريد توليد اسم الملف تلقائيًا، فيمكنك استخدام التابع `storeAs` الذي يقبل المسار واسم الملف واسم القرص وسائطَ له:

```php
$path = $request->photo->storeAs('images', 'filename.jpg');

$path = $request->photo->storeAs('images', 'filename.jpg', 's3');
```

> [!NOTE]
> لمزيد من المعلومات حول تخزين الملفات في Laravel، اطّلع على [توثيق تخزين الملفات](/docs/{{version}}/filesystem) الكامل.

<a name="configuring-trusted-proxies"></a>
## إعداد الوكلاء الموثوقين

عند تشغيل تطبيقاتك خلف موزّع أحمال (load balancer) ينهي شهادات TLS / SSL، قد تلاحظ أن تطبيقك لا يولّد أحيانًا روابط HTTPS عند استخدام الدالة المساعدة `url`. ويحدث هذا عادةً لأن موزّع الأحمال يمرّر إلى تطبيقك الحركة عبر المنفذ 80، فلا يعرف تطبيقك أنه ينبغي أن يولّد روابط آمنة.

ولحل ذلك، يمكنك تفعيل البرمجية الوسيطة `Illuminate\Http\Middleware\TrustProxies` المضمّنة في تطبيق Laravel، التي تتيح لك أن تخصّص بسرعة موزّعات الأحمال أو الوكلاء الذين ينبغي أن يثق بهم تطبيقك. ويجب تحديد الوكلاء الموثوقين باستخدام التابع `trustProxies` الخاص بالبرمجيات الوسيطة في الملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(at: [
        '192.168.1.1',
        '10.0.0.0/8',
    ]);
})
```

بالإضافة إلى إعداد الوكلاء الموثوقين، يمكنك أيضًا إعداد ترويسات الوكيل التي ينبغي الوثوق بها:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(headers: Request::HEADER_X_FORWARDED_FOR |
        Request::HEADER_X_FORWARDED_HOST |
        Request::HEADER_X_FORWARDED_PORT |
        Request::HEADER_X_FORWARDED_PROTO |
        Request::HEADER_X_FORWARDED_AWS_ELB
    );
})
```

> [!NOTE]
> إذا كنت تستخدم AWS Elastic Load Balancing، فينبغي أن تكون قيمة `headers` هي `Request::HEADER_X_FORWARDED_AWS_ELB`. وإذا كان موزّع الأحمال لديك يستخدم الترويسة القياسية `Forwarded` من [RFC 7239](https://www.rfc-editor.org/rfc/rfc7239#section-4)، فينبغي أن تكون قيمة `headers` هي `Request::HEADER_FORWARDED`. ولمزيد من المعلومات حول الثوابت التي يمكن استخدامها في قيمة `headers`، اطّلع على توثيق Symfony حول [الوثوق بالوكلاء](https://symfony.com/doc/current/deployment/proxies.html).

<a name="trusting-all-proxies"></a>
#### الوثوق بجميع الوكلاء

إذا كنت تستخدم Amazon AWS أو مزوّدًا آخر لموزّعات الأحمال «السحابية»، فقد لا تعرف عناوين IP الخاصة بموزّعاتك الفعلية. وفي هذه الحالة يمكنك استخدام `*` للوثوق بجميع الوكلاء:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(at: '*');
})
```

<a name="configuring-trusted-hosts"></a>
## إعداد المضيفين الموثوقين

افتراضيًا، سيستجيب Laravel لجميع الطلبات التي يتلقاها بصرف النظر عن محتوى ترويسة `Host` في طلب HTTP. وبالإضافة إلى ذلك، ستُستخدم قيمة ترويسة `Host` عند توليد روابط URL مطلقة إلى تطبيقك أثناء طلب ويب.

وعادةً ما ينبغي أن تُعدّ خادم الويب لديك، مثل Nginx أو Apache، بحيث لا يرسل إلى تطبيقك إلا الطلبات المطابقة لاسم مضيف معيّن. ومع ذلك، إذا لم تكن لديك القدرة على تخصيص خادم الويب مباشرةً وأردت ألّا يستجيب Laravel إلا لأسماء مضيفين معيّنة، فيمكنك ذلك بتفعيل البرمجية الوسيطة `Illuminate\Http\Middleware\TrustHosts` لتطبيقك.

ولتفعيل البرمجية الوسيطة `TrustHosts`، ينبغي أن تستدعي التابع `trustHosts` الخاص بالبرمجيات الوسيطة في الملف `bootstrap/app.php` الخاص بتطبيقك. وباستخدام الوسيط `at` في هذا التابع، يمكنك تحديد أسماء المضيفين التي ينبغي أن يستجيب لها تطبيقك. وتُعامل سلسلة اسم المضيف على أنها تعبير نمطي (regular expression). وسيُرفض أي طلب وارد تحمل ترويسة `Host` فيه اسمًا آخر:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustHosts(at: ['^laravel\.test$']);
})
```

وافتراضيًا، تُعتبر الطلبات القادمة من النطاقات الفرعية لرابط URL الخاص بالتطبيق موثوقة تلقائيًا أيضًا. وإذا أردت تعطيل هذا السلوك، فيمكنك استخدام الوسيط `subdomains`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustHosts(at: ['^laravel\.test$'], subdomains: false);
})
```

وإذا احتجت إلى الوصول إلى ملفات إعدادات تطبيقك أو قاعدة بياناته لتحديد المضيفين الموثوقين، فيمكنك تمرير دالة مغلقة إلى الوسيط `at`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustHosts(at: fn () => config('app.trusted_hosts'));
})
```

وإذا كنت تحتاج فقط إلى الوثوق بمضيف تطبيقك نفسه، فيمكنك حذف الوسيط `at`. عندها سيثق Laravel بالمضيف المحدّد في قيمة الإعداد `app.url` الخاصة بتطبيقك، مع جميع نطاقاته الفرعية:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustHosts(subdomains: true);
})
```

وإذا أردت الوثوق بالمضيف المحدّد في قيمة الإعداد `app.url` فقط دون أي من نطاقاته الفرعية، فيمكنك تمرير `false` إلى الوسيط `subdomains`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustHosts(subdomains: false);
})
```
