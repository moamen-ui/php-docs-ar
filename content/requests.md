# طلبات HTTP

- [مقدمة](#introduction)
- [التعامل مع الطلب](#interacting-with-the-request)
    - [الوصول إلى الطلب](#accessing-the-request)
    - [مسار الطلب ومضيفه وفعل HTTP](#request-path-and-method)
    - [الـ headers في الطلب](#request-headers)
    - [عنوان IP الخاص بالطلب](#request-ip-address)
    - [التفاوض على المحتوى](#content-negotiation)
    - [طلبات PSR-7](#psr7-requests)
- [المدخلات](#input)
    - [استرجاع المدخلات](#retrieving-input)
    - [وجود المدخلات](#input-presence)
    - [دمج مدخلات إضافية](#merging-additional-input)
    - [المدخلات السابقة](#old-input)
    - [الـ cookies](#cookies)
    - [اقتطاع المدخلات وتطبيعها](#input-trimming-and-normalization)
- [الملفات](#files)
    - [استرجاع الملفات المرفوعة](#retrieving-uploaded-files)
    - [تخزين الملفات المرفوعة](#storing-uploaded-files)
- [إعداد الوكلاء الموثوقين](#configuring-trusted-proxies)
- [إعداد المضيفين الموثوقين](#configuring-trusted-hosts)

<a name="introduction"></a>
## مقدمة

يوفّر الصنف `Illuminate\Http\Request` في Laravel طريقة موجّهة للكائنات (object) للتعامل مع طلب (request) HTTP الحالي الذي يعالجه تطبيقك، كما يتيح لك استرجاع المدخلات والـ cookies والملفات التي أُرسلت مع الطلب.

<a name="interacting-with-the-request"></a>
## التعامل مع الطلب

<a name="accessing-the-request"></a>
### الوصول إلى الطلب

للحصول على نسخة (instance) من طلب (request) HTTP الحالي عبر الـ dependency injection، يجب أن تحدّد نوع (type-hint) الصنف `Illuminate\Http\Request` في closure الـ route أو في دالة الـ controller. وسيحقن [الـ service container](/docs/{{version}}/container) في Laravel نسخة الطلب الوارد تلقائيًا:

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

وكما ذُكر، يمكنك أيضًا تحديد نوع الصنف `Illuminate\Http\Request` في closure الـ route. سيحقن الـ service container الطلب الوارد تلقائيًا في الـ closure عند تنفيذه:

```php
use Illuminate\Http\Request;

Route::get('/', function (Request $request) {
    // ...
});
```

<a name="dependency-injection-route-parameters"></a>
#### الـ dependency injection والـ route parameters

إذا كانت دالة الـ controller تتوقع أيضًا مدخلات من route parameter، فعليك سرد الـ route parameters بعد الـ dependencies الأخرى. فمثلًا، إذا عُرّف الـ route على النحو التالي:

```php
use App\Http\Controllers\UserController;

Route::put('/user/{id}', [UserController::class, 'update']);
```

فلا يزال بإمكانك تحديد نوع `Illuminate\Http\Request` والوصول إلى الـ route parameter `id` بتعريف دالة الـ controller كما يلي:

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
### مسار الطلب ومضيفه وفعل HTTP

توفّر نسخة `Illuminate\Http\Request` دوال متنوعة لفحص طلب (request) HTTP الوارد، وهي توسّع الصنف `Symfony\Component\HttpFoundation\Request`. سنناقش أدناه بعضًا من أهم هذه الدوال.

<a name="retrieving-the-request-path"></a>
#### استرجاع مسار الطلب

تُرجع الدالة `path` معلومات المسار (path) الخاص بالطلب (request). فإذا كان الطلب الوارد موجّهًا إلى `http://example.com/foo/bar`، فستُرجع الدالة `path` القيمة `foo/bar`:

```php
$uri = $request->path();
```

<a name="inspecting-the-request-path"></a>
#### فحص مسار الطلب / الـ named route

تتيح لك الدالة `is` التحقق من أن مسار (path) الطلب (request) الوارد يطابق نمطًا معينًا. ويمكنك استخدام المحرف `*` محرفًا بديلًا (wildcard) عند استخدام هذه الدالة:

```php
if ($request->is('admin/*')) {
    // ...
}
```

وباستخدام الدالة `routeIs` يمكنك معرفة ما إذا كان الطلب الوارد قد طابق [named route](/docs/{{version}}/routing#named-routes):

```php
if ($request->routeIs('admin.*')) {
    // ...
}
```

<a name="retrieving-the-request-url"></a>
#### استرجاع رابط URL للطلب

لاسترجاع رابط URL الكامل للطلب (request) الوارد يمكنك استخدام الدالة `url` أو `fullUrl`. تُرجع الدالة `url` الرابط دون الـ query string، بينما تتضمّن الدالة `fullUrl` الـ query string:

```php
$url = $request->url();

$urlWithQueryString = $request->fullUrl();
```

وإذا أردت إلحاق بيانات الـ query string برابط URL الحالي، يمكنك استدعاء الدالة `fullUrlWithQuery`. تدمج هذه الدالة مصفوفة (array) متغيرات (variable) الـ query string المعطاة مع الـ query string الحالية:

```php
$request->fullUrlWithQuery(['type' => 'phone']);
```

وإذا أردت الحصول على رابط URL الحالي دون معامل (parameter) معيّن من معاملات الـ query string، فيمكنك استخدام الدالة `fullUrlWithoutQuery`:

```php
$request->fullUrlWithoutQuery(['type']);
```

<a name="retrieving-the-request-host"></a>
#### استرجاع مضيف الطلب

يمكنك استرجاع «المضيف» (host) الخاص بالطلب (request) الوارد عبر الدوال `host` و`httpHost` و`schemeAndHttpHost`:

```php
// http://localhost:8000
$request->host(); // localhost
$request->httpHost(); // localhost:8000
$request->schemeAndHttpHost(); // http://localhost:8000
```

<a name="retrieving-the-request-method"></a>
#### استرجاع فعل HTTP للطلب

تُرجع الدالة `method` فعل HTTP الخاص بالطلب (request). ويمكنك استخدام الدالة `isMethod` للتحقق من أن فعل HTTP يطابق سلسلة نصية (string) معينة:

```php
$method = $request->method();

if ($request->isMethod('post')) {
    // ...
}
```

<a name="request-headers"></a>
### الـ headers في الطلب

يمكنك استرجاع header من الطلب (request) عبر الدالة `header` على نسخة `Illuminate\Http\Request`. وإذا لم يكن الـ header موجودًا في الطلب، فستُرجع القيمة `null`. غير أن الدالة `header` تقبل وسيطًا (argument) ثانيًا اختياريًا يُرجع إذا لم يكن الـ header موجودًا في الطلب:

```php
$value = $request->header('X-Header-Name');

$value = $request->header('X-Header-Name', 'default');
```

ويمكن استخدام الدالة `hasHeader` لمعرفة ما إذا كان الطلب يحتوي على header معيّن:

```php
if ($request->hasHeader('X-Header-Name')) {
    // ...
}
```

ولتسهيل الأمر، يمكن استخدام الدالة `bearerToken` لاسترجاع bearer token من الـ header `Authorization`. وإذا لم يكن هناك token، فستُرجع القيمة `null`:

```php
$token = $request->bearerToken();
```

<a name="request-ip-address"></a>
### عنوان IP الخاص بالطلب

يمكن استخدام الدالة `ip` لاسترجاع عنوان IP الخاص بالعميل (client) الذي أرسل الطلب (request) إلى تطبيقك:

```php
$ipAddress = $request->ip();
```

وإذا أردت استرجاع مصفوفة (array) من عناوين IP، بما في ذلك جميع عناوين IP الخاصة بالعميل التي مرّرها الوكلاء (proxies)، فيمكنك استخدام الدالة `ips`. سيكون عنوان IP «الأصلي» للعميل في نهاية المصفوفة:

```php
$ipAddresses = $request->ips();
```

وبوجه عام، ينبغي اعتبار عناوين IP مدخلات غير موثوقة يتحكم بها المستخدم، وألا تُستخدم إلا لأغراض معلوماتية.

<a name="content-negotiation"></a>
### التفاوض على المحتوى

يوفّر Laravel عدة دوال لفحص أنواع المحتوى التي يطلبها الطلب (request) الوارد عبر الـ header `Accept`. أولًا، تُرجع الدالة `getAcceptableContentTypes` مصفوفة (array) تحتوي على جميع أنواع المحتوى التي يقبلها الطلب:

```php
$contentTypes = $request->getAcceptableContentTypes();
```

تقبل الدالة `accepts` مصفوفة من أنواع المحتوى وتُرجع `true` إذا كان الطلب يقبل أيًّا منها. وفيما عدا ذلك تُرجع `false`:

```php
if ($request->accepts(['text/html', 'application/json'])) {
    // ...
}
```

ويمكنك استخدام الدالة `prefers` لمعرفة أيّ نوع محتوى من مصفوفة أنواع معطاة هو الأكثر تفضيلًا لدى الطلب. وإذا لم يقبل الطلب أيًّا من أنواع المحتوى المقدَّمة، فستُرجع القيمة `null`:

```php
$preferred = $request->prefers(['text/html', 'application/json']);
```

وبما أن كثيرًا من التطبيقات لا تقدّم سوى HTML أو JSON، يمكنك استخدام الدالة `expectsJson` لمعرفة سريعة بما إذا كان الطلب الوارد يتوقع استجابة (response) JSON:

```php
if ($request->expectsJson()) {
    // ...
}
```

وإذا احتجت إلى معرفة ما إذا كان الطلب يفضّل Markdown تحديدًا أو يقبله ضمن أنواع محتوى أخرى، كما في حالة خدمة الـ AI agents أو عملاء (client) آخرين يستهلكون استجابات Markdown، فيمكنك استخدام الدالتين `wantsMarkdown` و`acceptsMarkdown`:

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

يحدّد [معيار PSR-7](https://www.php-fig.org/psr/psr-7/) واجهات (interface) لرسائل HTTP، بما في ذلك الطلبات (request) والاستجابات (response). وإذا أردت الحصول على نسخة (instance) من طلب PSR-7 بدلًا من طلب Laravel، فعليك أولًا تثبيت بعض المكتبات. يستخدم Laravel الـ component *Symfony HTTP Message Bridge* لتحويل الطلبات والاستجابات المعتادة في Laravel إلى تنفيذات متوافقة مع PSR-7:

```shell
composer require symfony/psr-http-message-bridge
composer require nyholm/psr7
```

بعد تثبيت هذه المكتبات، يمكنك الحصول على طلب PSR-7 بتحديد نوع واجهة الطلب في closure الـ route أو في دالة الـ controller:

```php
use Psr\Http\Message\ServerRequestInterface;

Route::get('/', function (ServerRequestInterface $request) {
    // ...
});
```

> [!NOTE]
> إذا أرجعت نسخة استجابة PSR-7 من route أو controller، فسيجري تحويلها تلقائيًا إلى نسخة استجابة Laravel ويعرضها إطار العمل.

<a name="input"></a>
## المدخلات

<a name="retrieving-input"></a>
### استرجاع المدخلات

<a name="retrieving-all-input-data"></a>
#### استرجاع جميع بيانات المدخلات

يمكنك استرجاع جميع بيانات المدخلات الخاصة بالطلب (request) الوارد على شكل `array` باستخدام الدالة `all`. ويمكن استخدام هذه الدالة سواء كان الطلب الوارد من نموذج HTML أو طلب XHR:

```php
$input = $request->all();
```

وباستخدام الدالة `collect` يمكنك استرجاع جميع بيانات المدخلات الخاصة بالطلب الوارد على شكل [collection](/docs/{{version}}/collections):

```php
$input = $request->collect();
```

وتتيح لك الدالة `collect` أيضًا استرجاع جزء من مدخلات الطلب الوارد على شكل collection:

```php
$request->collect('users')->each(function (string $user) {
    // ...
});
```

<a name="retrieving-an-input-value"></a>
#### استرجاع قيمة مدخل

باستخدام بضعة دوال بسيطة يمكنك الوصول إلى جميع مدخلات المستخدم من نسخة `Illuminate\Http\Request` دون القلق بشأن فعل HTTP المستخدم في الطلب (request). وبصرف النظر عن فعل HTTP، يمكن استخدام الدالة `input` لاسترجاع مدخلات المستخدم:

```php
$name = $request->input('name');
```

ويمكنك تمرير قيمة افتراضية وسيطًا (argument) ثانيًا إلى الدالة `input`. ستُرجع هذه القيمة إذا لم تكن قيمة المدخل المطلوبة موجودة في الطلب:

```php
$name = $request->input('name', 'Sally');
```

وعند التعامل مع نماذج HTML تحتوي على مدخلات من نوع المصفوفات (array)، استخدم صيغة النقاط (dot notation) للوصول إلى المصفوفات:

```php
$name = $request->input('products.0.name');

$names = $request->input('products.*.name');
```

ويمكنك استدعاء الدالة `input` دون أي وسائط لاسترجاع جميع قيم المدخلات على شكل مصفوفة ترابطية (associative array):

```php
$input = $request->input();
```

<a name="retrieving-input-from-the-query-string"></a>
#### استرجاع المدخلات من الـ query string

بينما تسترجع الدالة `input` القيم من كامل الـ payload الخاص بالطلب (request)، بما فيها الـ query string، فإن الدالة `query` لا تسترجع إلا القيم من الـ query string:

```php
$name = $request->query('name');
```

وإذا لم تكن بيانات قيمة الـ query string المطلوبة موجودة، فسيُرجع الوسيط (argument) الثاني لهذه الدالة:

```php
$name = $request->query('name', 'Helen');
```

ويمكنك استدعاء الدالة `query` دون أي وسائط لاسترجاع جميع قيم الـ query string على شكل مصفوفة ترابطية (associative array):

```php
$query = $request->query();
```

<a name="retrieving-json-input-values"></a>
#### استرجاع قيم مدخلات JSON

عند إرسال طلبات (request) JSON إلى تطبيقك، يمكنك الوصول إلى بيانات JSON عبر الدالة `input` ما دام الـ header `Content-Type` الخاص بالطلب مضبوطًا بشكل صحيح على `application/json`. ويمكنك حتى استخدام صياغة (syntax) النقاط لاسترجاع القيم المتداخلة داخل مصفوفات (array) / كائنات (object) JSON:

```php
$name = $request->input('user.name');
```

<a name="retrieving-stringable-input-values"></a>
#### استرجاع قيم المدخلات على شكل Stringable

بدلًا من استرجاع بيانات مدخلات الطلب (request) على شكل `string` أولي، يمكنك استخدام الدالة `string` لاسترجاع بيانات الطلب على شكل نسخة (instance) من [Illuminate\Support\Stringable](/docs/{{version}}/strings):

```php
$name = $request->string('name')->trim();
```

<a name="retrieving-integer-input-values"></a>
#### استرجاع قيم المدخلات على شكل أعداد صحيحة

لاسترجاع قيم المدخلات على شكل أعداد صحيحة (integer)، يمكنك استخدام الدالة `integer`. ستحاول هذه الدالة تحويل قيمة المدخل إلى عدد صحيح. وإذا لم يكن المدخل موجودًا، فستُرجع القيمة الافتراضية التي تحدّدها. وهذا مفيد بشكل خاص للـ pagination أو للمدخلات الرقمية الأخرى:

```php
$perPage = $request->integer('per_page');
```

<a name="retrieving-boolean-input-values"></a>
#### استرجاع قيم المدخلات المنطقية

عند التعامل مع عناصر HTML مثل خانات الاختيار (checkbox)، قد يتلقى تطبيقك قيمًا «صائبة» (truthy) هي في الواقع سلاسل نصية (string)، مثل «true» أو «on». ولتسهيل الأمر، يمكنك استخدام الدالة `boolean` لاسترجاع هذه القيم على شكل قيم منطقية (boolean). تُرجع الدالة `boolean` القيمة `true` للقيم 1 و«1» وtrue و«true» و«on» و«yes». أما جميع القيم الأخرى فتُرجع `false`:

```php
$archived = $request->boolean('archived');
```

<a name="retrieving-input-values-strictly"></a>
#### استرجاع قيم المدخلات بصرامة

تحوّل الدوال `string` و`integer` و`float` و`boolean` نوع أي مدخل تتلقاه. فمثلًا، تحوّل الدالة `integer` القيمة `?count=abc` إلى `0`، بينما يتسبب `?name[]=taylor` في أن تطلق الدالة `string` الخطأ «Array to string conversion». وإذا كنت تفضّل الحصول على القيمة الافتراضية عندما لا يكون المدخل من النوع (type) المتوقع، فيمكنك تمرير `strict: true` إلى هذه الدوال:

```php
$count = $request->integer('count', 5, strict: true);

$price = $request->float('price', strict: true);

$name = $request->string('name', 'Guest', strict: true);

$archived = $request->boolean('archived', strict: true);
```

وعند تفعيل الوضع الصارم، تُرجع الدالتان `integer` و`float` القيمة الافتراضية ما لم يكن المدخل عددًا صحيحًا (integer) صالحًا أو رقمًا صالحًا، وتُرجع الدالة `string` القيمة الافتراضية ما لم يكن المدخل سلسلة نصية (string) أو رقمًا، وتُرجع الدالة `boolean` القيمة الافتراضية ما لم يكن المدخل إحدى القيم `1` أو `true` أو `on` أو `yes` أو `0` أو `false` أو `off` أو `no`.

<a name="retrieving-array-input-values"></a>
#### استرجاع قيم المدخلات المصفوفية

يمكن استرجاع قيم المدخلات التي تحتوي على مصفوفات (array) باستخدام الدالة `array`. ستحوّل هذه الدالة قيمة المدخل دائمًا إلى مصفوفة. وإذا لم يحتوِ الطلب (request) على قيمة مدخل بالاسم المعطى، فستُرجع مصفوفة فارغة:

```php
$versions = $request->array('versions');
```

<a name="retrieving-date-input-values"></a>
#### استرجاع قيم مدخلات التاريخ

لتسهيل الأمر، يمكن استرجاع قيم المدخلات التي تحتوي على تواريخ / أوقات على شكل نسخ (instance) من Carbon باستخدام الدالة `date`. وإذا لم يحتوِ الطلب (request) على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$birthday = $request->date('birthday');
```

ويمكن استخدام الوسيطين (argument) الثاني والثالث اللذين تقبلهما الدالة `date` لتحديد صيغة التاريخ والمنطقة الزمنية على التوالي:

```php
$elapsed = $request->date('elapsed', '!H:i', 'Europe/Madrid');
```

وإذا كانت قيمة المدخل موجودة لكن صيغتها غير صالحة، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق (validation) من صحة المدخل قبل استدعاء الدالة `date`.

<a name="retrieving-interval-input-values"></a>
#### استرجاع قيم مدخلات الفترات الزمنية

يمكن استرجاع قيم المدخلات التي تحتوي على مدد زمنية على شكل نسخ (instance) من `CarbonInterval` باستخدام الدالة `interval`. وإذا لم يحتوِ الطلب (request) على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$duration = $request->interval('duration');
```

وإذا كانت قيمة المدخل رقمية، يمكنك تقديم وحدة وسيطًا (argument) ثانيًا. قد تكون الوحدة سلسلة نصية (string) مثل `second` أو `minute` أو `day`، أو نسخة من الـ enum `Carbon\Unit`:

```php
use Carbon\Unit;

$timeout = $request->interval('timeout', 'second');

$delay = $request->interval('delay', Unit::Minute);
```

وإذا كانت قيمة المدخل موجودة لكن صيغتها غير صالحة، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق (validation) من صحة المدخل قبل استدعاء الدالة `interval`.

<a name="retrieving-uuid-input-values"></a>
#### استرجاع قيم مدخلات UUID وULID

يمكن استرجاع قيم المدخلات التي تحتوي على UUID أو ULID باستخدام الدالتين `uuid` و`ulid`، اللتين تُرجعان نسخًا (instance) من `Ramsey\Uuid\UuidInterface` و`Symfony\Component\Uid\Ulid` على التوالي. وإذا لم يحتوِ الطلب (request) على قيمة مدخل بالاسم المعطى، فستُرجع القيمة `null`:

```php
$orderId = $request->uuid('order_id');

$eventId = $request->ulid('event_id');
```

وإذا كانت قيمة المدخل موجودة لكنها ليست UUID أو ULID صالحًا، فسيُرمى استثناء `InvalidArgumentException`؛ ولذلك يُنصح بالتحقق (validation) من صحة المدخل قبل استدعاء هاتين الدالتين.

<a name="retrieving-enum-input-values"></a>
#### استرجاع قيم مدخلات الـ enum

يمكن أيضًا استرجاع قيم المدخلات التي تقابل [الـ enums في PHP](https://www.php.net/manual/en/language.types.enumerations.php) من الطلب (request). وإذا لم يحتوِ الطلب على قيمة مدخل بالاسم المعطى، أو لم يكن للـ enum قيمة مرتبطة تطابق قيمة المدخل، فستُرجع القيمة `null`. تقبل الدالة `enum` اسم قيمة المدخل وصنف (class) الـ enum وسيطًا (argument) أول ووسيطًا ثانيًا:

```php
use App\Enums\Status;

$status = $request->enum('status', Status::class);
```

ويمكنك أيضًا تقديم قيمة افتراضية تُرجع إذا كانت القيمة مفقودة أو غير صالحة:

```php
$status = $request->enum('status', Status::class, Status::Pending);
```

وإذا كانت قيمة المدخل مصفوفة (array) من القيم التي تقابل enum في PHP، فيمكنك استخدام الدالة `enums` لاسترجاع مصفوفة القيم على شكل نسخ (instance) من الـ enum:

```php
use App\Enums\Product;

$products = $request->enums('products', Product::class);
```

<a name="retrieving-model-input-values"></a>
#### استرجاع قيم مدخلات الـ model

عند استخدام [الـ form requests](/docs/{{version}}/validation#form-request-validation)، يمكنك جلب الـ Eloquent models باستخدام المعرّفات الموجودة في مدخلات الطلب (request). تُرجع الدالة `model` القيمة `null` إذا كان المدخل فارغًا أو لم يوجد سجل مطابق، بينما ترمي الدالة `modelOrFail` الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException`. وإذا كانت قيمة المدخل مصفوفة (array) من المعرّفات، فيمكنك استخدام الدالة `models` لجلب collection من Eloquent للسجلات المطابقة:

```php
use App\Models\User;

$user = $request->model('user_id', User::class);

$user = $request->modelOrFail('user_id', User::class);

$users = $request->models('user_ids', User::class);
```

وإذا حذفت صنف (class) الـ model، فسيستنتجه Laravel من مفتاح المدخل بإزالة اللاحقة `_id` أو `_ids` وتحويل الاسم المتبقي إلى صيغته المفردة بنمط «studly case». ويُستخرج الـ model من مساحة الأسماء `Models` في تطبيقك، ثم من مساحة الأسماء الجذرية (namespace) للتطبيق إذا لم يوجد model كهذا:

```php
$user = $request->model('user_id'); // App\Models\User

$users = $request->models('user_ids'); // Collection<App\Models\User>
```

ويمكنك أيضًا تمرير closure لتقييد الـ query المستخدم لجلب الـ models. يستقبل الـ closure نسخة (instance) من الـ query builder في Eloquent، وتُجمَّع شروطه معًا قبل تطبيق المعرّفات الواردة من مدخلات الطلب. ويمكن تمرير الـ closure وسيطًا (argument) ثانيًا، أو وسيطًا ثالثًا بعد صنف model صريح:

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

يمكنك أيضًا الوصول إلى مدخلات المستخدم باستخدام الخصائص (property) الديناميكية على نسخة `Illuminate\Http\Request`. فمثلًا، إذا كان أحد نماذج HTML في تطبيقك يحتوي على حقل `name`، فيمكنك الوصول إلى قيمة الحقل على النحو التالي:

```php
$name = $request->name;
```

وعند استخدام الخصائص الديناميكية، سيبحث Laravel أولًا عن قيمة المعامل (parameter) في الـ payload الخاص بالطلب (request). وإذا لم تكن موجودة، فسيبحث عن الحقل في الـ route parameters الخاصة بالـ route المطابق.

<a name="retrieving-a-portion-of-the-input-data"></a>
#### استرجاع جزء من بيانات المدخلات

إذا احتجت إلى استرجاع جزء من بيانات المدخلات، فيمكنك استخدام الدالتين `only` و`except`. تقبل كل من الدالتين `array` واحدة أو قائمة ديناميكية من الوسائط (argument):

```php
$input = $request->only(['username', 'password']);

$input = $request->only('username', 'password');

$input = $request->except(['credit_card']);

$input = $request->except('credit_card');
```

> [!WARNING]
> تُرجع الدالة `only` جميع أزواج المفتاح / القيمة التي تطلبها؛ لكنها لن تُرجع أزواج المفتاح / القيمة غير الموجودة في الطلب (request).

<a name="input-presence"></a>
### وجود المدخلات

يمكنك استخدام الدالة `has` لمعرفة ما إذا كانت قيمة موجودة في الطلب (request). تُرجع الدالة `has` القيمة `true` إذا كانت القيمة موجودة في الطلب:

```php
if ($request->has('name')) {
    // ...
}
```

وعند تمرير مصفوفة (array)، ستحقق الدالة `has` مما إذا كانت جميع القيم المحدّدة موجودة:

```php
if ($request->has(['name', 'email'])) {
    // ...
}
```

وتُرجع الدالة `hasAny` القيمة `true` إذا كانت أي من القيم المحدّدة موجودة:

```php
if ($request->hasAny(['name', 'email'])) {
    // ...
}
```

ستنفّذ الدالة `whenHas` الـ closure المعطى إذا كانت قيمة موجودة في الطلب:

```php
$request->whenHas('name', function (string $input) {
    // ...
});
```

ويمكن تمرير closure ثانٍ إلى الدالة `whenHas` يُنفَّذ إذا لم تكن القيمة المحدّدة موجودة في الطلب:

```php
$request->whenHas('name', function (string $input) {
    // The "name" value is present...
}, function () {
    // The "name" value is not present...
});
```

وإذا أردت معرفة ما إذا كانت قيمة موجودة في الطلب وليست سلسلة نصية (string) فارغة، فيمكنك استخدام الدالة `filled`:

```php
if ($request->filled('name')) {
    // ...
}
```

وإذا أردت معرفة ما إذا كانت قيمة مفقودة من الطلب أو سلسلة نصية فارغة، فيمكنك استخدام الدالة `isNotFilled`:

```php
if ($request->isNotFilled('name')) {
    // ...
}
```

وعند تمرير مصفوفة، ستحقق الدالة `isNotFilled` مما إذا كانت جميع القيم المحدّدة مفقودة أو فارغة:

```php
if ($request->isNotFilled(['name', 'email'])) {
    // ...
}
```

وتُرجع الدالة `anyFilled` القيمة `true` إذا كانت أي من القيم المحدّدة ليست سلسلة نصية فارغة:

```php
if ($request->anyFilled(['name', 'email'])) {
    // ...
}
```

ستنفّذ الدالة `whenFilled` الـ closure المعطى إذا كانت قيمة موجودة في الطلب وليست سلسلة نصية فارغة:

```php
$request->whenFilled('name', function (string $input) {
    // ...
});
```

ويمكن تمرير closure ثانٍ إلى الدالة `whenFilled` يُنفَّذ إذا لم تكن القيمة المحدّدة «معبّأة»:

```php
$request->whenFilled('name', function (string $input) {
    // The "name" value is filled...
}, function () {
    // The "name" value is not filled...
});
```

ولمعرفة ما إذا كان مفتاح معيّن غائبًا عن الطلب، يمكنك استخدام الدالتين `missing` و`whenMissing`:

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

قد تحتاج أحيانًا إلى دمج مدخلات إضافية يدويًا في بيانات مدخلات الطلب (request) الحالية. ولتحقيق ذلك يمكنك استخدام الدالة `merge`. وإذا كان مفتاح مدخل معيّن موجودًا أصلًا في الطلب، فستُستبدل قيمته بالبيانات المقدّمة إلى الدالة `merge`:

```php
$request->merge(['votes' => 0]);
```

ويمكن استخدام الدالة `mergeIfMissing` لدمج المدخلات في الطلب إذا لم تكن المفاتيح المقابلة موجودة أصلًا في بيانات مدخلات الطلب:

```php
$request->mergeIfMissing(['votes' => 0]);
```

<a name="old-input"></a>
### المدخلات السابقة

يتيح لك Laravel الاحتفاظ بمدخلات أحد الطلبات (request) أثناء الطلب التالي. وهذه الميزة مفيدة بشكل خاص لإعادة تعبئة النماذج بعد اكتشاف أخطاء في التحقق (validation). ومع ذلك، إذا كنت تستخدم [ميزات التحقق](/docs/{{version}}/validation) المضمّنة في Laravel، فمن المحتمل ألّا تحتاج إلى استخدام دوال flash المدخلات في الـ session هذه بنفسك مباشرةً، إذ تستدعيها بعض مرافق التحقق المدمجة في Laravel تلقائيًا.

<a name="flashing-input-to-the-session"></a>
#### عمل flash للمدخلات في الـ session

تعمل الدالة `flash` في الصنف `Illuminate\Http\Request` flash للمدخلات الحالية في [الـ session](/docs/{{version}}/session) لتكون متاحة أثناء الطلب (request) التالي للمستخدم إلى التطبيق:

```php
$request->flash();
```

ويمكنك أيضًا استخدام الدالتين `flashOnly` و`flashExcept` لعمل flash لجزء من بيانات الطلب في الـ session. وهاتان الدالتان مفيدتان لإبقاء المعلومات الحساسة مثل كلمات المرور خارج الـ session:

```php
$request->flashOnly(['username', 'email']);

$request->flashExcept('password');
```

<a name="flashing-input-then-redirecting"></a>
#### عمل flash للمدخلات ثم الـ redirect

بما أنك ستحتاج غالبًا إلى عمل flash للمدخلات في الـ session ثم الـ redirect إلى الصفحة السابقة، فيمكنك بسهولة ربط flash المدخلات بـ redirect باستخدام الدالة `withInput`:

```php
return redirect('/form')->withInput();

return redirect()->route('user.create')->withInput();

return redirect('/form')->withInput(
    $request->except('password')
);
```

<a name="retrieving-old-input"></a>
#### استرجاع المدخلات السابقة

لاسترجاع المدخلات المحفوظة بوصفها flash data من الطلب (request) السابق، استدعِ الدالة `old` على نسخة (instance) من `Illuminate\Http\Request`. ستسحب الدالة `old` بيانات المدخلات المحفوظة سابقًا بوصفها flash data من [الـ session](/docs/{{version}}/session):

```php
$username = $request->old('username');
```

كما يوفّر Laravel الـ helper العام `old`. وإذا كنت تعرض مدخلات سابقة داخل [الـ Blade template](/docs/{{version}}/blade)، فمن الأنسب استخدام الـ helper `old` لإعادة تعبئة النموذج. وإذا لم تكن هناك مدخلات سابقة للحقل المعطى، فستُرجع القيمة `null`:

```blade
<input type="text" name="username" value="{{ old('username') }}">
```

<a name="cookies"></a>
### الـ cookies

<a name="retrieving-cookies-from-requests"></a>
#### استرجاع الـ cookies من الطلبات

جميع الـ cookies التي ينشئها إطار عمل Laravel مشفّرة ومُوقَّعة برمز مصادقة (authentication)، أي أنها تُعتبر غير صالحة إذا غيّرها العميل (client). ولاسترجاع قيمة cookie من الطلب (request)، استخدم الدالة `cookie` على نسخة `Illuminate\Http\Request`:

```php
$value = $request->cookie('name');
```

<a name="input-trimming-and-normalization"></a>
## اقتطاع المدخلات وتطبيعها

افتراضيًا، يضمّ Laravel الـ middleware `Illuminate\Foundation\Http\Middleware\TrimStrings` و`Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull` في الـ stack العام للـ middleware في تطبيقك. ستقتطع هذه الـ middleware تلقائيًا المسافات الزائدة من جميع الحقول النصية الواردة في الطلب (request)، وتحوّل أي حقول نصية فارغة إلى `null`. وهذا يعفيك من الانشغال بمسائل التطبيع هذه في الـ routes والـ controllers لديك.

#### تعطيل تطبيع المدخلات

إذا أردت تعطيل هذا السلوك لجميع الطلبات (request)، فيمكنك إزالة كلا الـ middleware من الـ stack في تطبيقك باستدعاء الدالة `$middleware->remove` في الملف `bootstrap/app.php` الخاص بتطبيقك:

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

وإذا أردت تعطيل اقتطاع النصوص وتحويل النصوص الفارغة لمجموعة فرعية من الطلبات إلى تطبيقك، فيمكنك استخدام الدالتين `trimStrings` و`convertEmptyStringsToNull` الخاصتين بالـ middleware داخل الملف `bootstrap/app.php`. تقبل كل من الدالتين مصفوفة (array) من الـ closures، يجب أن تُرجع `true` أو `false` للإشارة إلى ما إذا كان ينبغي تخطي تطبيع المدخلات:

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

يمكنك استرجاع الملفات المرفوعة من نسخة `Illuminate\Http\Request` باستخدام الدالة `file` أو باستخدام الخصائص (property) الديناميكية. تُرجع الدالة `file` نسخة (instance) من الصنف `Illuminate\Http\UploadedFile`، الذي يوسّع الصنف `SplFileInfo` في PHP ويوفّر دوال متنوعة للتعامل مع الملف:

```php
$file = $request->file('photo');

$file = $request->photo;
```

ويمكنك معرفة ما إذا كان ملف موجودًا في الطلب (request) باستخدام الدالة `hasFile`:

```php
if ($request->hasFile('photo')) {
    // ...
}
```

وإذا كان الملف المرفوع صورة تحتاج إلى معالجتها قبل تخزينها، فيمكنك استخدام الدالة `image` لاسترجاع نسخة من `Illuminate\Image\Image`، أو `null` إذا لم يكن الملف موجودًا:

```php
$image = $request->image('photo');
```

لمزيد من المعلومات حول معالجة الصور، يُرجى الاطلاع على [توثيق معالجة الصور](/docs/{{version}}/images) الكامل.

<a name="validating-successful-uploads"></a>
#### التحقق من نجاح الرفع

بالإضافة إلى التحقق من وجود الملف، يمكنك التأكد من عدم حدوث مشكلات في رفعه عبر الدالة `isValid`:

```php
if ($request->file('photo')->isValid()) {
    // ...
}
```

<a name="file-paths-extensions"></a>
#### مسارات الملفات وامتداداتها

يحتوي الصنف `UploadedFile` أيضًا على دوال للوصول إلى المسار الكامل للملف وامتداده. ستحاول الدالة `extension` تخمين امتداد الملف بناءً على محتواه. وقد يختلف هذا الامتداد عن الامتداد الذي قدّمه العميل (client):

```php
$path = $request->photo->path();

$extension = $request->photo->extension();
```

<a name="other-file-methods"></a>
#### دوال الملفات الأخرى

هناك دوال أخرى متنوعة متاحة على نسخ `UploadedFile`. اطّلع على [توثيق الـ API الخاص بالصنف (class)](https://github.com/symfony/symfony/blob/6.0/src/Symfony/Component/HttpFoundation/File/UploadedFile.php) لمزيد من المعلومات حول هذه الدوال.

<a name="storing-uploaded-files"></a>
### تخزين الملفات المرفوعة

لتخزين ملف مرفوع، ستستخدم عادةً أحد [أنظمة الملفات](/docs/{{version}}/filesystem) المُعدّة لديك. يحتوي الصنف `UploadedFile` على الدالة `store` التي تنقل الملف المرفوع إلى أحد الـ disks لديك، وقد يكون موقعًا على نظام الملفات المحلي أو موقع تخزين سحابي مثل Amazon S3.

تقبل الدالة `store` المسار الذي ينبغي تخزين الملف فيه نسبةً إلى المجلد الجذر المُعدّ لنظام الملفات. ويجب ألّا يحتوي هذا المسار على اسم ملف، لأنه سيُولَّد معرّف فريد تلقائيًا ليكون اسم الملف.

وتقبل الدالة `store` أيضًا وسيطًا (argument) ثانيًا اختياريًا لاسم الـ disk الذي ينبغي استخدامه لتخزين الملف. وستُرجع الدالة مسار الملف نسبةً إلى جذر الـ disk:

```php
$path = $request->photo->store('images');

$path = $request->photo->store('images', 's3');
```

وإذا كنت لا تريد توليد اسم الملف تلقائيًا، فيمكنك استخدام الدالة `storeAs`، التي تقبل المسار واسم الملف واسم الـ disk وسائطَ لها:

```php
$path = $request->photo->storeAs('images', 'filename.jpg');

$path = $request->photo->storeAs('images', 'filename.jpg', 's3');
```

> [!NOTE]
> لمزيد من المعلومات حول تخزين الملفات في Laravel، اطّلع على [توثيق تخزين الملفات](/docs/{{version}}/filesystem) الكامل.

<a name="configuring-trusted-proxies"></a>
## إعداد الوكلاء الموثوقين

عند تشغيل تطبيقاتك خلف موزّع أحمال (load balancer) ينهي شهادات TLS / SSL، قد تلاحظ أن تطبيقك لا يولّد أحيانًا روابط HTTPS عند استخدام الـ helper `url`. ويحدث هذا عادةً لأن موزّع الأحمال يمرّر إلى تطبيقك الحركة عبر المنفذ 80، فلا يعرف تطبيقك أنه ينبغي أن يولّد روابط آمنة.

ولحل ذلك، يمكنك تفعيل الـ middleware `Illuminate\Http\Middleware\TrustProxies` المضمّن في تطبيق Laravel، الذي يتيح لك أن تخصّص بسرعة موزّعات الأحمال أو الوكلاء الذين ينبغي أن يثق بهم تطبيقك. ويجب تحديد الوكلاء الموثوقين باستخدام دالة الـ middleware `trustProxies` في الملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(at: [
        '192.168.1.1',
        '10.0.0.0/8',
    ]);
})
```

بالإضافة إلى إعداد الوكلاء الموثوقين، يمكنك أيضًا إعداد الـ headers الخاصة بالوكلاء التي ينبغي الوثوق بها:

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
> إذا كنت تستخدم AWS Elastic Load Balancing، فينبغي أن تكون قيمة `headers` هي `Request::HEADER_X_FORWARDED_AWS_ELB`. وإذا كان موزّع الأحمال لديك يستخدم الـ header القياسي `Forwarded` من [RFC 7239](https://www.rfc-editor.org/rfc/rfc7239#section-4)، فينبغي أن تكون قيمة `headers` هي `Request::HEADER_FORWARDED`. ولمزيد من المعلومات حول الثوابت (constant) التي يمكن استخدامها في قيمة `headers`، اطّلع على توثيق Symfony حول [الوثوق بالوكلاء](https://symfony.com/doc/current/deployment/proxies.html).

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

افتراضيًا، سيستجيب Laravel لجميع الطلبات (request) التي يتلقاها بصرف النظر عن محتوى الـ header `Host` في طلب HTTP. وبالإضافة إلى ذلك، ستُستخدم قيمة الـ header `Host` عند توليد روابط URL مطلقة إلى تطبيقك أثناء طلب ويب.

وعادةً ما ينبغي أن تُعدّ خادم الويب (server) لديك، مثل Nginx أو Apache، بحيث لا يرسل إلى تطبيقك إلا الطلبات المطابقة لاسم مضيف معيّن. ومع ذلك، إذا لم تكن لديك القدرة على تخصيص خادم الويب مباشرةً وأردت ألّا يستجيب Laravel إلا لأسماء مضيفين معيّنة، فيمكنك ذلك بتفعيل الـ middleware `Illuminate\Http\Middleware\TrustHosts` لتطبيقك.

ولتفعيل الـ middleware `TrustHosts`، ينبغي أن تستدعي دالة الـ middleware `trustHosts` في الملف `bootstrap/app.php` الخاص بتطبيقك. وباستخدام الوسيط `at` في هذه الدالة، يمكنك تحديد أسماء المضيفين التي ينبغي أن يستجيب لها تطبيقك. وتُعامل سلسلة اسم المضيف على أنها تعبير نمطي (regular expression). وسيُرفض أي طلب وارد يحمل في الـ header `Host` اسمًا آخر:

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

وإذا احتجت إلى الوصول إلى ملفات إعدادات تطبيقك أو قاعدة بياناته لتحديد المضيفين الموثوقين، فيمكنك تمرير closure إلى الوسيط `at`:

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
