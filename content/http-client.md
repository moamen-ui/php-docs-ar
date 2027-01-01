# عميل HTTP

- [مقدمة](#introduction)
- [إرسال الطلبات](#making-requests)
    - [بيانات الطلب](#request-data)
    - [الـ headers](#headers)
    - [المصادقة](#authentication)
    - [الـ timeout](#timeout)
    - [إعادة المحاولة](#retries)
    - [معالجة الأخطاء](#error-handling)
    - [الـ middleware في Guzzle](#guzzle-middleware)
    - [خيارات Guzzle](#guzzle-options)
- [إرسال الطلبات بالتزامن](#concurrent-requests)
    - [تجميع الطلبات](#request-pooling)
    - [تنفيذ الطلبات بالـ batch](#request-batching)
- [الـ macros](#macros)
- [الاختبار](#testing)
    - [عمل fake للاستجابات](#faking-responses)
    - [فحص الطلبات](#inspecting-requests)
    - [منع الطلبات الشاردة](#preventing-stray-requests)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel API معبّرًا ومبسّطًا حول [عميل (client) Guzzle HTTP](http://docs.guzzlephp.org/en/stable/)، يتيح لك إرسال طلبات (request) HTTP صادرة بسرعة للتواصل مع تطبيقات الويب الأخرى. ويركّز الـ wrapper الخاص بـ Laravel حول Guzzle على حالات الاستخدام الأكثر شيوعًا وعلى تجربة رائعة للمطوّر.

<a name="making-requests"></a>
## إرسال الطلبات

لإرسال الطلبات (request)، يمكنك استخدام الدوال `head` و`get` و`post` و`put` و`patch` و`delete` التي يوفّرها الـ facade `Http`. أولًا، لنتعرّف على كيفية إرسال طلب `GET` أساسي إلى رابط URL آخر:

```php
use Illuminate\Support\Facades\Http;

$response = Http::get('http://example.com');
```

تُرجع الدالة `get` نسخة (instance) من `Illuminate\Http\Client\Response`، التي توفّر مجموعة متنوعة من دوال الصنف (method) لفحص الاستجابة (response):

```php
$response->body() : string;
$response->json($key = null, $default = null, $flags = null) : mixed;
$response->object() : object;
$response->collect($key = null) : Illuminate\Support\Collection;
$response->resource() : resource;
$response->status() : int;
$response->successful() : bool;
$response->redirect(): bool;
$response->failed() : bool;
$response->clientError() : bool;
$response->header($header) : string;
$response->headers() : array;
```

كما ينفّذ الكائن `Illuminate\Http\Client\Response` الواجهة (interface) `ArrayAccess` في PHP، مما يتيح لك الوصول إلى بيانات استجابة JSON مباشرةً من الاستجابة:

```php
return Http::get('http://example.com/users/1')['name'];
```

بالإضافة إلى دوال الاستجابة المذكورة أعلاه، يمكن استخدام الدوال التالية لمعرفة ما إذا كانت الاستجابة تحمل رمز حالة (status code) معيّنًا:

```php
$response->ok() : bool;                  // 200 OK
$response->created() : bool;             // 201 Created
$response->accepted() : bool;            // 202 Accepted
$response->noContent() : bool;           // 204 No Content
$response->movedPermanently() : bool;    // 301 Moved Permanently
$response->found() : bool;               // 302 Found
$response->badRequest() : bool;          // 400 Bad Request
$response->unauthorized() : bool;        // 401 Unauthorized
$response->paymentRequired() : bool;     // 402 Payment Required
$response->forbidden() : bool;           // 403 Forbidden
$response->notFound() : bool;            // 404 Not Found
$response->requestTimeout() : bool;      // 408 Request Timeout
$response->conflict() : bool;            // 409 Conflict
$response->unprocessableEntity() : bool; // 422 Unprocessable Entity
$response->tooManyRequests() : bool;     // 429 Too Many Requests
$response->serverError() : bool;         // >= 500 Server Error
```

<a name="uri-templates"></a>
#### قوالب URI

يتيح لك عميل (client) HTTP أيضًا بناء روابط URL للطلبات (request) باستخدام [مواصفة قوالب URI](https://www.rfc-editor.org/rfc/rfc6570). ولتعريف معاملات (parameter) رابط URL التي يمكن لقالب URI توسيعها، يمكنك استخدام الدالة `withUrlParameters`:

```php
Http::withUrlParameters([
    'endpoint' => 'https://laravel.com',
    'page' => 'docs',
    'version' => '13.x',
    'topic' => 'validation',
])->get('{+endpoint}/{page}/{version}/{topic}');
```

<a name="dumping-requests"></a>
#### عرض الطلبات للتصحيح

إذا أردت عرض نسخة (instance) الطلب (request) الصادر قبل إرساله وإيقاف تنفيذ السكربت، فيمكنك إضافة الدالة `dd` في بداية تعريف الطلب:

```php
return Http::dd()->get('http://example.com');
```

<a name="request-data"></a>
### بيانات الطلب

من الشائع بالطبع عند إرسال طلبات (request) `POST` و`PUT` و`PATCH` إرسال بيانات إضافية مع الطلب، ولذلك تقبل هذه الدوال مصفوفة (array) من البيانات وسيطًا (argument) ثانيًا. افتراضيًا، تُرسَل البيانات بنوع المحتوى `application/json`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::post('http://example.com/users', [
    'name' => 'Steve',
    'role' => 'Network Administrator',
]);
```

<a name="get-request-query-parameters"></a>
#### معاملات الـ query في طلبات GET

عند إرسال طلبات (request) `GET`، يمكنك إما إلحاق query string برابط URL مباشرةً، أو تمرير مصفوفة (array) من أزواج مفتاح / قيمة وسيطًا (argument) ثانيًا إلى الدالة `get`:

```php
$response = Http::get('http://example.com/users', [
    'name' => 'Taylor',
    'page' => 1,
]);
```

وبدلًا من ذلك، يمكن استخدام الدالة `withQueryParameters`:

```php
Http::retry(3, 100)->withQueryParameters([
    'name' => 'Taylor',
    'page' => 1,
])->get('http://example.com/users');
```

<a name="sending-form-url-encoded-requests"></a>
#### إرسال طلبات Form URL Encoded

إذا أردت إرسال البيانات بنوع المحتوى `application/x-www-form-urlencoded`، فعليك استدعاء الدالة `asForm` قبل إرسال الطلب (request):

```php
$response = Http::asForm()->post('http://example.com/users', [
    'name' => 'Sara',
    'role' => 'Privacy Consultant',
]);
```

<a name="sending-a-raw-request-body"></a>
#### إرسال متن خام للطلب

يمكنك استخدام الدالة `withBody` إذا أردت تزويد الطلب (request) بمتن (body) خام. ويمكن تحديد نوع المحتوى عبر الوسيط (argument) الثاني للدالة:

```php
$response = Http::withBody(
    base64_encode($photo), 'image/jpeg'
)->post('http://example.com/photo');
```

<a name="multi-part-requests"></a>
#### الطلبات متعددة الأجزاء

إذا أردت إرسال ملفات بوصفها طلبات (request) متعددة الأجزاء (multi-part)، فعليك استدعاء الدالة `attach` قبل إرسال الطلب. تقبل هذه الدالة اسم الملف ومحتواه. وعند الحاجة، يمكنك تمرير وسيط (argument) ثالث يُعدّ اسم الملف (filename)، بينما يمكن استخدام وسيط رابع لتزويد الملف بـ headers مرتبطة به:

```php
$response = Http::attach(
    'attachment', file_get_contents('photo.jpg'), 'photo.jpg', ['Content-Type' => 'image/jpeg']
)->post('http://example.com/attachments');
```

وبدلًا من تمرير المحتوى الخام للملف، يمكنك تمرير مورد stream:

```php
$photo = fopen('photo.jpg', 'r');

$response = Http::attach(
    'attachment', $photo, 'photo.jpg'
)->post('http://example.com/attachments');
```

<a name="headers"></a>
### الـ headers

يمكن إضافة الـ headers إلى الطلبات (request) باستخدام الدالة `withHeaders`. تقبل هذه الدالة مصفوفة (array) من أزواج مفتاح / قيمة:

```php
$response = Http::withHeaders([
    'X-First' => 'foo',
    'X-Second' => 'bar'
])->post('http://example.com/users', [
    'name' => 'Taylor',
]);
```

يمكنك استخدام الدالة `accept` لتحديد نوع المحتوى الذي يتوقعه تطبيقك في استجابة (response) طلبك:

```php
$response = Http::accept('application/json')->get('http://example.com/users');
```

وللتسهيل، يمكنك استخدام الدالة `acceptJson` لتحدّد بسرعة أن تطبيقك يتوقع نوع المحتوى `application/json` في استجابة طلبك:

```php
$response = Http::acceptJson()->get('http://example.com/users');
```

تدمج الدالة `withHeaders` الـ headers الجديدة مع الـ headers الحالية للطلب. وعند الحاجة، يمكنك استبدال جميع الـ headers بالكامل باستخدام الدالة `replaceHeaders`:

```php
$response = Http::withHeaders([
    'X-Original' => 'foo',
])->replaceHeaders([
    'X-Replacement' => 'bar',
])->post('http://example.com/users', [
    'name' => 'Taylor',
]);
```

<a name="authentication"></a>
### المصادقة

يمكنك تحديد بيانات اعتماد المصادقة (authentication) الأساسية (basic) ومصادقة الملخّص (digest) باستخدام الدالتين `withBasicAuth` و`withDigestAuth` على التوالي:

```php
// Basic authentication...
$response = Http::withBasicAuth('taylor@laravel.com', 'secret')->post(/* ... */);

// Digest authentication...
$response = Http::withDigestAuth('taylor@laravel.com', 'secret')->post(/* ... */);
```

<a name="bearer-tokens"></a>
#### الـ Bearer tokens

إذا أردت إضافة Bearer token بسرعة إلى الـ header `Authorization` في الطلب (request)، فيمكنك استخدام الدالة `withToken`:

```php
$response = Http::withToken('token')->post(/* ... */);
```

<a name="timeout"></a>
### الـ timeout

يمكن استخدام الدالة `timeout` لتحديد الحد الأقصى لعدد الثواني التي تُنتظر فيها الاستجابة (response). افتراضيًا، ينتهي الـ timeout في عميل (client) HTTP بعد 30 ثانية:

```php
$response = Http::timeout(3)->get(/* ... */);
```

وإذا تجاوز الطلب (request) الـ timeout المحدد، فسيُرمى استثناء (exception) من النوع `Illuminate\Http\Client\ConnectionException`.

ويمكنك تحديد الحد الأقصى لعدد الثواني التي يُنتظر فيها أثناء محاولة الاتصال بخادم (server) باستخدام الدالة `connectTimeout`. والقيمة الافتراضية 10 ثوانٍ:

```php
$response = Http::connectTimeout(3)->get(/* ... */);
```

<a name="retries"></a>
### إعادة المحاولة

إذا أردت أن يعيد عميل (client) HTTP محاولة الطلب (request) تلقائيًا عند حدوث خطأ من جهة العميل أو الخادم (server)، فيمكنك استخدام الدالة `retry`. تقبل الدالة `retry` الحد الأقصى لعدد مرات محاولة الطلب، وعدد المللي ثانية التي ينتظرها Laravel بين المحاولات:

```php
$response = Http::retry(3, 100)->post(/* ... */);
```

وإذا أردت حساب عدد المللي ثانية للانتظار بين المحاولات يدويًا، فيمكنك تمرير closure وسيطًا (argument) ثانيًا إلى الدالة `retry`:

```php
use Exception;

$response = Http::retry(3, function (int $attempt, Exception $exception) {
    return $attempt * 100;
})->post(/* ... */);
```

وللتسهيل، يمكنك أيضًا تمرير مصفوفة (array) وسيطًا أول إلى الدالة `retry`. وتُستخدم هذه المصفوفة لتحديد عدد المللي ثانية للانتظار بين المحاولات اللاحقة:

```php
$response = Http::retry([100, 200])->post(/* ... */);
```

وعند الحاجة، يمكنك تمرير وسيط ثالث إلى الدالة `retry`. ينبغي أن يكون هذا الوسيط دالة قابلة للاستدعاء (callable) تحدد ما إذا كان ينبغي إجراء إعادة المحاولة فعلًا. فعلى سبيل المثال، قد ترغب في إعادة محاولة الطلب فقط إذا واجه الطلب الأول الاستثناء `ConnectionException`:

```php
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Throwable;

$response = Http::retry(3, 100, function (Throwable $exception, PendingRequest $request) {
    return $exception instanceof ConnectionException;
})->post(/* ... */);
```

وإذا فشلت إحدى محاولات الطلب، فقد ترغب في تعديل الطلب قبل إجراء محاولة جديدة. ويمكنك تحقيق ذلك بتعديل وسيط الطلب الممرَّر إلى الدالة القابلة للاستدعاء التي زوّدت بها الدالة `retry`. فعلى سبيل المثال، قد ترغب في إعادة محاولة الطلب بـ token تفويض (authorization) جديد إذا أرجعت المحاولة الأولى خطأ مصادقة (authentication):

```php
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Throwable;

$response = Http::withToken($this->getToken())->retry(2, 0, function (Throwable $exception, PendingRequest $request) {
    if (! $exception instanceof RequestException || $exception->response->status() !== 401) {
        return false;
    }

    $request->withToken($this->getNewToken());

    return true;
})->post(/* ... */);
```

وإذا فشلت جميع الطلبات، فسيُرمى استثناء (exception) من النوع `Illuminate\Http\Client\RequestException`. وإذا أردت تعطيل هذا السلوك، فيمكنك تمرير الوسيط `throw` بقيمة `false`. وعند تعطيله، ستُرجَع آخر استجابة (response) استلمها العميل بعد استنفاد جميع المحاولات:

```php
$response = Http::retry(3, 100, throw: false)->post(/* ... */);
```

> [!WARNING]
> إذا فشلت جميع الطلبات بسبب مشكلة في الاتصال، فسيظل الاستثناء `Illuminate\Http\Client\ConnectionException` يُرمى حتى عندما يكون الوسيط `throw` مضبوطًا على `false`.

<a name="error-handling"></a>
### معالجة الأخطاء

خلافًا للسلوك الافتراضي في Guzzle، لا يرمي الـ wrapper الخاص بعميل (client) HTTP في Laravel استثناءات (exception) عند حدوث أخطاء من جهة العميل أو الخادم (server) (استجابات الخادم من فئتَي `400` و`500`). ويمكنك معرفة ما إذا أُرجع أحد هذه الأخطاء باستخدام الدوال `successful` أو `clientError` أو `serverError`:

```php
// Determine if the status code is >= 200 and < 300...
$response->successful();

// Determine if the status code is >= 400...
$response->failed();

// Determine if the response has a 400 level status code...
$response->clientError();

// Determine if the response has a 500 level status code...
$response->serverError();

// Immediately execute the given callback if there was a client or server error...
$response->onError(callable $callback);
```

<a name="throwing-exceptions"></a>
#### رمي الاستثناءات

إذا كانت لديك نسخة (instance) من استجابة (response) وأردت رمي استثناء (exception) من النوع `Illuminate\Http\Client\RequestException` عندما يشير رمز حالة الاستجابة إلى خطأ من جهة العميل (client) أو الخادم (server)، فيمكنك استخدام الدالتين `throw` أو `throwIf`:

```php
use Illuminate\Http\Client\Response;

$response = Http::post(/* ... */);

// Throw an exception if a client or server error occurred...
$response->throw();

// Throw an exception if an error occurred and the given condition is true...
$response->throwIf($condition);

// Throw an exception if an error occurred and the given closure resolves to true...
$response->throwIf(fn (Response $response) => true);

// Throw an exception if an error occurred and the given condition is false...
$response->throwUnless($condition);

// Throw an exception if an error occurred and the given closure resolves to false...
$response->throwUnless(fn (Response $response) => false);

// Throw an exception if the response has a specific status code...
$response->throwIfStatus(403);

// Throw an exception unless the response has a specific status code...
$response->throwUnlessStatus(200);

// Throw an exception if a server error occurred (status >= 500)...
$response->throwIfServerError();

// Throw an exception if a client error occurred (status >= 400 and < 500)...
$response->throwIfClientError();

return $response['user']['id'];
```

تحتوي نسخة `Illuminate\Http\Client\RequestException` على الخاصية (property) العامة `$response`، التي تتيح لك فحص الاستجابة المُرجَعة.

تُرجع الدالة `throw` نسخة الاستجابة إذا لم يحدث خطأ، مما يتيح لك تسلسل عمليات أخرى بعد الدالة `throw`:

```php
return Http::post(/* ... */)->throw()->json();
```

وإذا أردت تنفيذ منطق إضافي قبل رمي الاستثناء، فيمكنك تمرير closure إلى الدالة `throw`. وسيُرمى الاستثناء تلقائيًا بعد استدعاء الـ closure، فلا حاجة إلى إعادة رمي الاستثناء من داخله:

```php
use Illuminate\Http\Client\Response;
use Illuminate\Http\Client\RequestException;

return Http::post(/* ... */)->throw(function (Response $response, RequestException $e) {
    // ...
})->json();
```

افتراضيًا، تُقتطع رسائل `RequestException` إلى 120 محرفًا عند تسجيلها أو الإبلاغ عنها. ولتخصيص هذا السلوك أو تعطيله، يمكنك استخدام الدالتين `truncateAt` و`dontTruncate` عند ضبط سلوك تطبيقك المسجَّل في الملف `bootstrap/app.php`:

```php
use Illuminate\Http\Client\RequestException;

->registered(function (): void {
    // Truncate request exception messages to 240 characters...
    RequestException::truncateAt(240);

    // Disable request exception message truncation...
    RequestException::dontTruncate();
})
```

وبدلًا من ذلك، يمكنك تخصيص سلوك اقتطاع الاستثناءات لكل طلب (request) على حدة باستخدام الدالة `truncateExceptionsAt`:

```php
return Http::truncateExceptionsAt(240)->post(/* ... */);
```

<a name="guzzle-middleware"></a>
### الـ middleware في Guzzle

بما أن عميل (client) HTTP في Laravel مبني على Guzzle، يمكنك الاستفادة من [الـ Guzzle Middleware](https://docs.guzzlephp.org/en/stable/handlers-and-middleware.html) لتعديل الطلب (request) الصادر أو فحص الاستجابة (response) الواردة. ولتعديل الطلب الصادر، سجّل Guzzle middleware عبر الدالة `withRequestMiddleware`:

```php
use Illuminate\Support\Facades\Http;
use Psr\Http\Message\RequestInterface;

$response = Http::withRequestMiddleware(
    function (RequestInterface $request) {
        return $request->withHeader('X-Example', 'Value');
    }
)->get('http://example.com');
```

وبالمثل، يمكنك فحص استجابة HTTP الواردة بتسجيل middleware عبر الدالة `withResponseMiddleware`:

```php
use Illuminate\Support\Facades\Http;
use Psr\Http\Message\ResponseInterface;

$response = Http::withResponseMiddleware(
    function (ResponseInterface $response) {
        $header = $response->getHeader('X-Example');

        // ...

        return $response;
    }
)->get('http://example.com');
```

<a name="global-middleware"></a>
#### الـ middleware العام

قد ترغب أحيانًا في تسجيل middleware يُطبَّق على كل طلب (request) صادر وكل استجابة (response) واردة. ولتحقيق ذلك، يمكنك استخدام الدالتين `globalRequestMiddleware` و`globalResponseMiddleware`. وعادةً ما ينبغي استدعاء هاتين الدالتين في الدالة `boot` الخاصة بالصنف `AppServiceProvider` في تطبيقك:

```php
use Illuminate\Support\Facades\Http;

Http::globalRequestMiddleware(fn ($request) => $request->withHeader(
    'User-Agent', 'Example Application/1.0'
));

Http::globalResponseMiddleware(fn ($response) => $response->withHeader(
    'X-Finished-At', now()->toDateTimeString()
));
```

<a name="guzzle-options"></a>
### خيارات Guzzle

يمكنك تحديد [خيارات طلبات Guzzle](http://docs.guzzlephp.org/en/stable/request-options.html) إضافية للطلب (request) الصادر باستخدام الدالة `withOptions`. تقبل الدالة `withOptions` مصفوفة (array) من أزواج مفتاح / قيمة:

```php
$response = Http::withOptions([
    'debug' => true,
])->get('http://example.com/users');
```

<a name="global-options"></a>
#### الخيارات العامة

لضبط خيارات افتراضية لكل طلب (request) صادر، يمكنك استخدام الدالة `globalOptions`. وعادةً ما ينبغي استدعاء هذه الدالة من الدالة `boot` الخاصة بالصنف `AppServiceProvider` في تطبيقك:

```php
use Illuminate\Support\Facades\Http;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Http::globalOptions([
        'allow_redirects' => false,
    ]);
}
```

<a name="concurrent-requests"></a>
## إرسال الطلبات بالتزامن

قد ترغب أحيانًا في إرسال عدة طلبات (request) HTTP بالتزامن (concurrently). أي أنك تريد إرسال عدة طلبات في الوقت نفسه بدلًا من إصدارها واحدًا تلو الآخر. وقد يؤدي ذلك إلى تحسينات كبيرة في الأداء عند التعامل مع الـ HTTP APIs البطيئة.

<a name="request-pooling"></a>
### تجميع الطلبات

لحسن الحظ، يمكنك تحقيق ذلك باستخدام الدالة `pool`. تقبل الدالة `pool` closure يتلقى نسخة (instance) من `Illuminate\Http\Client\Pool`، مما يتيح لك إضافة الطلبات (request) بسهولة إلى مجموعة الطلبات (request pool) لإرسالها:

```php
use Illuminate\Http\Client\Pool;
use Illuminate\Support\Facades\Http;

$responses = Http::pool(fn (Pool $pool) => [
    $pool->get('http://localhost/first'),
    $pool->get('http://localhost/second'),
    $pool->get('http://localhost/third'),
]);

return $responses[0]->ok() &&
       $responses[1]->ok() &&
       $responses[2]->ok();
```

كما ترى، يمكن الوصول إلى كل استجابة (response) بحسب ترتيب إضافتها إلى المجموعة. وإذا أردت، يمكنك تسمية الطلبات باستخدام الدالة `as`، مما يتيح لك الوصول إلى الاستجابات المقابلة بالاسم:

```php
use Illuminate\Http\Client\Pool;
use Illuminate\Support\Facades\Http;

$responses = Http::pool(fn (Pool $pool) => [
    $pool->as('first')->get('http://localhost/first'),
    $pool->as('second')->get('http://localhost/second'),
    $pool->as('third')->get('http://localhost/third'),
]);

return $responses['first']->ok();
```

ويمكن التحكم في الحد الأقصى للتزامن (concurrency) في مجموعة الطلبات بتمرير الوسيط `concurrency` إلى الدالة `pool`. تحدد هذه القيمة الحد الأقصى لعدد طلبات HTTP التي يمكن أن تكون قيد التنفيذ في الوقت نفسه أثناء معالجة مجموعة الطلبات:

```php
$responses = Http::pool(fn (Pool $pool) => [
    // ...
], concurrency: 5);
```

وإذا فشل أحد الطلبات في المجموعة على مستوى الاتصال (مثل حدوث timeout أو فشل DNS)، فسيكون العنصر المقابل في المصفوفة `$responses` نسخة من `Illuminate\Http\Client\ConnectionException` بدلًا من نسخة من `Response`:

```php
foreach ($responses as $response) {
    if ($response instanceof Throwable) {
        // The request failed to connect...
    } elseif ($response->failed()) {
        // The request connected but received an error response...
    }
}
```

<a name="customizing-concurrent-requests"></a>
#### تخصيص الطلبات المرسلة بالتزامن

لا يمكن ربط الدالة `pool` بدوال أخرى من عميل (client) HTTP مثل `withHeaders` أو `middleware` في سلسلة استدعاءات. وإذا أردت تطبيق headers أو middleware مخصصة على الطلبات (request) المجمّعة، فعليك ضبط هذه الخيارات على كل طلب داخل المجموعة:

```php
use Illuminate\Http\Client\Pool;
use Illuminate\Support\Facades\Http;

$headers = [
    'X-Example' => 'example',
];

$responses = Http::pool(fn (Pool $pool) => [
    $pool->withHeaders($headers)->get('http://laravel.test/test'),
    $pool->withHeaders($headers)->get('http://laravel.test/test'),
    $pool->withHeaders($headers)->get('http://laravel.test/test'),
]);
```

<a name="request-batching"></a>
### تنفيذ الطلبات بالـ batch

هناك طريقة أخرى للتعامل مع الطلبات (request) المرسلة بالتزامن في Laravel، وهي استخدام الدالة `batch`. وكما هو الحال مع الدالة `pool`، تقبل closure يتلقى نسخة (instance) من `Illuminate\Http\Client\Batch`، مما يتيح لك إضافة الطلبات بسهولة إلى مجموعة الطلبات لإرسالها، لكنها تتيح لك أيضًا تعريف الـ callbacks الخاصة بالإكمال:

```php
use Illuminate\Http\Client\Batch;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

$responses = Http::batch(fn (Batch $batch) => [
    $batch->get('http://localhost/first'),
    $batch->get('http://localhost/second'),
    $batch->get('http://localhost/third'),
])->before(function (Batch $batch) {
    // The batch has been created but no requests have been initialized...
})->progress(function (Batch $batch, int|string $key, Response $response) {
    // An individual request has completed successfully...
})->then(function (Batch $batch, array $results) {
    // All requests completed successfully...
})->catch(function (Batch $batch, int|string $key, Response|RequestException|ConnectionException $response) {
    // Batch request failure detected...
})->finally(function (Batch $batch, array $results) {
    // The batch has finished executing...
})->send();
```

وكما في الدالة `pool`، يمكنك استخدام الدالة `as` لتسمية طلباتك:

```php
$responses = Http::batch(fn (Batch $batch) => [
    $batch->as('first')->get('http://localhost/first'),
    $batch->as('second')->get('http://localhost/second'),
    $batch->as('third')->get('http://localhost/third'),
])->send();
```

بعد بدء الـ `batch` باستدعاء الدالة `send`، لا يمكنك إضافة طلبات جديدة إليه. ومحاولة ذلك ستؤدي إلى رمي الاستثناء `Illuminate\Http\Client\BatchInProgressException`.

ويمكن التحكم في الحد الأقصى للتزامن (concurrency) في الـ batch الخاص بالطلبات عبر الدالة `concurrency`. تحدد هذه القيمة الحد الأقصى لعدد طلبات HTTP التي يمكن أن تكون قيد التنفيذ في الوقت نفسه أثناء معالجة الـ batch الخاص بالطلبات:

```php
$responses = Http::batch(fn (Batch $batch) => [
    // ...
])->concurrency(5)->send();
```

<a name="inspecting-batches"></a>
#### فحص الـ batches

تحتوي نسخة (instance) `Illuminate\Http\Client\Batch` الممرَّرة إلى الـ callbacks الخاصة بإكمال الـ batch على مجموعة متنوعة من الخصائص (property) ودوال الصنف (method) التي تساعدك على التعامل مع batch معيّن من الطلبات (request) وفحصه:

```php
// The number of requests assigned to the batch...
$batch->totalRequests;

// The number of requests that have not been processed yet...
$batch->pendingRequests;

// The number of requests that have failed...
$batch->failedRequests;

// The number of requests that have been processed thus far...
$batch->processedRequests();

// Indicates if the batch has finished executing...
$batch->finished();

// Indicates if the batch has request failures...
$batch->hasFailures();
```
<a name="deferring-batches"></a>
#### تأجيل الـ batches

عند استدعاء الدالة `defer`، لا يُنفَّذ الـ batch الخاص بالطلبات فورًا. وبدلًا من ذلك، سينفّذ Laravel الـ batch بعد إرسال استجابة (response) HTTP الخاصة بطلب (request) التطبيق الحالي إلى المستخدم، مما يُبقي تطبيقك سريعًا ومتجاوبًا:

```php
use Illuminate\Http\Client\Batch;
use Illuminate\Support\Facades\Http;

$responses = Http::batch(fn (Batch $batch) => [
    $batch->get('http://localhost/first'),
    $batch->get('http://localhost/second'),
    $batch->get('http://localhost/third'),
])->then(function (Batch $batch, array $results) {
    // All requests completed successfully...
})->defer();
```

<a name="macros"></a>
## الـ macros

يتيح لك عميل (client) HTTP في Laravel تعريف الـ macros، وهي آلية سلسة (fluent) ومعبّرة لضبط مسارات الطلبات (request) والـ headers الشائعة عند التعامل مع الخدمات في أنحاء تطبيقك. وللبدء، يمكنك تعريف الـ macro داخل الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Http;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Http::macro('github', function () {
        return Http::withHeaders([
            'X-Example' => 'example',
        ])->baseUrl('https://github.com');
    });
}
```

وبعد ضبط الـ macro، يمكنك استدعاؤه من أي مكان في تطبيقك لإنشاء طلب معلّق (pending request) بالإعدادات المحددة:

```php
$response = Http::github()->get('/');
```

<a name="testing"></a>
## الاختبار

توفّر كثير من خدمات Laravel وظائف تساعدك على كتابة الاختبارات بسهولة ووضوح، وعميل (client) HTTP في Laravel ليس استثناءً. تتيح لك الدالة `fake` في الـ facade `Http` توجيه عميل HTTP لإرجاع استجابات (response) stub / وهمية عند إرسال الطلبات (request).

<a name="faking-responses"></a>
### عمل fake للاستجابات

فعلى سبيل المثال، لتوجيه عميل (client) HTTP لإرجاع استجابات (response) فارغة برمز الحالة `200` لكل طلب (request)، يمكنك استدعاء الدالة `fake` دون أي وسائط (argument):

```php
use Illuminate\Support\Facades\Http;

Http::fake();

$response = Http::post(/* ... */);
```

<a name="faking-specific-urls"></a>
#### عمل fake لروابط URL محددة

وبدلًا من ذلك، يمكنك تمرير مصفوفة (array) إلى الدالة `fake`. يجب أن تمثّل مفاتيح المصفوفة أنماط روابط URL التي تريد عمل fake لها، وقيمها الاستجابات (response) المرتبطة بها. ويمكن استخدام المحرف `*` محرفًا بديلًا (wildcard). ويمكنك استخدام الدالة `response` في الـ facade `Http` لإنشاء استجابات stub / fake لهذه الـ endpoints:

```php
Http::fake([
    // Stub a JSON response for GitHub endpoints...
    'github.com/*' => Http::response(['foo' => 'bar'], 200, $headers),

    // Stub a string response for Google endpoints...
    'google.com/*' => Http::response('Hello World', 200, $headers),
]);
```

وأي طلبات (request) تُرسَل إلى روابط URL لم يُعمل fake لها ستُنفَّذ فعليًا. وإذا أردت تحديد نمط رابط URL احتياطي يعمل stub لجميع روابط URL غير المطابقة، فيمكنك استخدام المحرف `*` وحده:

```php
Http::fake([
    // Stub a JSON response for GitHub endpoints...
    'github.com/*' => Http::response(['foo' => 'bar'], 200, ['Headers']),

    // Stub a string response for all other endpoints...
    '*' => Http::response('Hello World', 200, ['Headers']),
]);
```

وللتسهيل، يمكن إنشاء استجابات بسيطة نصية أو JSON أو فارغة بتمرير سلسلة نصية (string) أو مصفوفة أو عدد صحيح (integer) بوصفه الاستجابة:

```php
Http::fake([
    'google.com/*' => 'Hello World',
    'github.com/*' => ['foo' => 'bar'],
    'chatgpt.com/*' => 200,
]);
```

استدعاء `fake` مرة أخرى لا يستبدل الـ stubs التي سجّلتها بالفعل. تُضاف الـ stubs الجديدة بعد الموجودة، وأول stub يطابق رابط URL للطلب هو الذي يقدّم استجابته. لذا إذا عمل اختبار fake لرابط URL ثم استدعى `fake` لاحقًا بنمط الرابط نفسه، فسيظل الـ stub السابق هو الذي يرد. ومع ذلك، يُستدعى كل stub مطابق عند كل طلب، لذا فإن [تسلسل الاستجابات](#faking-response-sequences) المسجَّل للرابط نفسه يُستهلَك حتى عندما يقدّم stub سابق الرد.

<a name="faking-connection-exceptions"></a>
#### عمل fake للاستثناءات

قد تحتاج أحيانًا إلى اختبار سلوك تطبيقك إذا واجه عميل (client) HTTP الاستثناء `Illuminate\Http\Client\ConnectionException` عند محاولة إرسال طلب (request). ويمكنك توجيه عميل HTTP لرمي استثناء (exception) اتصال باستخدام الدالة `failedConnection`:

```php
Http::fake([
    'github.com/*' => Http::failedConnection(),
]);
```

ولاختبار سلوك تطبيقك إذا رُمي الاستثناء `Illuminate\Http\Client\RequestException`، يمكنك استخدام الدالة `failedRequest`:

```php
$this->mock(GithubService::class)
    ->shouldReceive('getUser')
    ->andThrow(
        Http::failedRequest(['code' => 'not_found'], 404)
    );
```

<a name="faking-response-sequences"></a>
#### عمل fake لتسلسل الاستجابات

قد تحتاج أحيانًا إلى تحديد أن رابط URL واحدًا ينبغي أن يُرجع سلسلة من استجابات (response) fake بترتيب معيّن. ويمكنك تحقيق ذلك باستخدام الدالة `Http::sequence` لبناء الاستجابات:

```php
Http::fake([
    // Stub a series of responses for GitHub endpoints...
    'github.com/*' => Http::sequence()
        ->push('Hello World', 200)
        ->push(['foo' => 'bar'], 200)
        ->pushStatus(404),
]);
```

وعندما تُستهلك جميع الاستجابات في تسلسل الاستجابات، فإن أي طلبات (request) أخرى ستجعل التسلسل يرمي استثناءً (exception). وإذا أردت تحديد استجابة افتراضية تُرجَع عندما يفرغ التسلسل، فيمكنك استخدام الدالة `whenEmpty`:

```php
Http::fake([
    // Stub a series of responses for GitHub endpoints...
    'github.com/*' => Http::sequence()
        ->push('Hello World', 200)
        ->push(['foo' => 'bar'], 200)
        ->whenEmpty(Http::response()),
]);
```

وإذا أردت عمل fake لتسلسل من الاستجابات دون الحاجة إلى تحديد نمط رابط URL معيّن، فيمكنك استخدام الدالة `Http::fakeSequence`:

```php
Http::fakeSequence()
    ->push('Hello World', 200)
    ->whenEmpty(Http::response());
```

<a name="fake-callback"></a>
#### الـ callback الخاص بـ fake

إذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد الاستجابات (response) التي ستُرجَع لـ endpoints معيّنة، فيمكنك تمرير closure إلى الدالة `fake`. سيتلقى هذا الـ closure نسخة (instance) من `Illuminate\Http\Client\Request` وينبغي أن يُرجع نسخة استجابة. وداخل الـ closure، يمكنك تنفيذ أي منطق لازم لتحديد نوع الاستجابة التي ستُرجَع:

```php
use Illuminate\Http\Client\Request;

Http::fake(function (Request $request) {
    return Http::response('Hello World', 200);
});
```

<a name="inspecting-requests"></a>
### فحص الطلبات

عند عمل fake للاستجابات (response)، قد ترغب أحيانًا في فحص الطلبات (request) التي يستلمها العميل (client) للتأكد من أن تطبيقك يرسل البيانات أو الـ headers الصحيحة. ويمكنك تحقيق ذلك باستدعاء الدالة `Http::assertSent` بعد استدعاء `Http::fake`.

تقبل الدالة `assertSent` closure يتلقى نسخة (instance) من `Illuminate\Http\Client\Request` وينبغي أن يُرجع قيمة منطقية (boolean) تشير إلى ما إذا كان الطلب يطابق توقعاتك. ولكي ينجح الاختبار، يجب أن يكون قد أُرسل طلب واحد على الأقل يطابق التوقعات المحددة:

```php
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

Http::fake();

Http::withHeaders([
    'X-First' => 'foo',
])->post('http://example.com/users', [
    'name' => 'Taylor',
    'role' => 'Developer',
]);

Http::assertSent(function (Request $request) {
    return $request->hasHeader('X-First', 'foo') &&
           $request->url() == 'http://example.com/users' &&
           $request['name'] == 'Taylor' &&
           $request['role'] == 'Developer';
});
```

وعند الحاجة، يمكنك التأكد من أن طلبًا معيّنًا لم يُرسَل باستخدام الدالة `assertNotSent`:

```php
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

Http::fake();

Http::post('http://example.com/users', [
    'name' => 'Taylor',
    'role' => 'Developer',
]);

Http::assertNotSent(function (Request $request) {
    return $request->url() === 'http://example.com/posts';
});
```

ويمكنك استخدام الدالة `assertSentCount` للتأكد من عدد الطلبات التي «أُرسلت» أثناء الاختبار:

```php
Http::fake();

Http::assertSentCount(5);
```

أو يمكنك استخدام الدالة `assertNothingSent` للتأكد من أنه لم يُرسَل أي طلب أثناء الاختبار:

```php
Http::fake();

Http::assertNothingSent();
```

<a name="recording-requests-and-responses"></a>
#### تسجيل الطلبات / الاستجابات

يمكنك استخدام الدالة `recorded` لجمع جميع الطلبات (request) واستجاباتها (response) المقابلة. تُرجع الدالة `recorded` collection من المصفوفات (array) تحتوي على نسخ (instance) من `Illuminate\Http\Client\Request` و`Illuminate\Http\Client\Response`:

```php
Http::fake([
    'https://laravel.com' => Http::response(status: 500),
    'https://nova.laravel.com/' => Http::response(),
]);

Http::get('https://laravel.com');
Http::get('https://nova.laravel.com/');

$recorded = Http::recorded();

[$request, $response] = $recorded[0];
```

بالإضافة إلى ذلك، تقبل الدالة `recorded` closure يتلقى نسخة من `Illuminate\Http\Client\Request` ونسخة من `Illuminate\Http\Client\Response`، ويمكن استخدامه لتصفية أزواج الطلب / الاستجابة بحسب توقعاتك:

```php
use Illuminate\Http\Client\Request;
use Illuminate\Http\Client\Response;

Http::fake([
    'https://laravel.com' => Http::response(status: 500),
    'https://nova.laravel.com/' => Http::response(),
]);

Http::get('https://laravel.com');
Http::get('https://nova.laravel.com/');

$recorded = Http::recorded(function (Request $request, Response $response) {
    return $request->url() !== 'https://laravel.com' &&
           $response->successful();
});
```

<a name="preventing-stray-requests"></a>
### منع الطلبات الشاردة

إذا أردت التأكد من أن جميع الطلبات (request) المرسلة عبر عميل (client) HTTP قد عُمل لها fake في اختبارك الفردي أو في الـ test suite بأكمله، فيمكنك استدعاء الدالة `preventStrayRequests`. وبعد استدعاء هذه الدالة، أي طلب ليس له استجابة (response) fake مقابلة سيرمي استثناءً (exception) بدلًا من إرسال طلب HTTP فعلي:

```php
use Illuminate\Support\Facades\Http;

Http::preventStrayRequests();

Http::fake([
    'github.com/*' => Http::response('ok'),
]);

// An "ok" response is returned...
Http::get('https://github.com/laravel/framework');

// An exception is thrown...
Http::get('https://laravel.com');
```

وقد ترغب أحيانًا في منع معظم الطلبات الشاردة مع السماح بتنفيذ طلبات محددة. ولتحقيق ذلك، يمكنك تمرير مصفوفة (array) من أنماط روابط URL إلى الدالة `allowStrayRequests`. وسيُسمح بأي طلب يطابق أحد الأنماط المعطاة، بينما تستمر بقية الطلبات في رمي استثناء:

```php
use Illuminate\Support\Facades\Http;

Http::preventStrayRequests();

Http::allowStrayRequests([
    'http://127.0.0.1:5000/*',
]);

// This request is executed...
Http::get('http://127.0.0.1:5000/generate');

// An exception is thrown...
Http::get('https://laravel.com');
```

<a name="events"></a>
## الأحداث

يطلق Laravel ثلاثة أحداث (event) أثناء عملية إرسال طلبات (request) HTTP. يُطلَق الحدث `RequestSending` قبل إرسال الطلب، ويُطلَق الحدث `ResponseReceived` بعد استلام استجابة (response) لطلب معيّن. أما الحدث `ConnectionFailed` فيُطلَق إذا لم تُستلم أي استجابة لطلب معيّن.

يحتوي الحدثان `RequestSending` و`ConnectionFailed` على الخاصية (property) العامة `$request` التي يمكنك استخدامها لفحص نسخة (instance) `Illuminate\Http\Client\Request`. وبالمثل، يحتوي الحدث `ResponseReceived` على الخاصية `$request` بالإضافة إلى الخاصية `$response` التي يمكن استخدامها لفحص نسخة `Illuminate\Http\Client\Response`. ويمكنك إنشاء [الـ event listeners](/docs/{{version}}/events) لهذه الأحداث داخل تطبيقك:

```php
use Illuminate\Http\Client\Events\RequestSending;

class LogRequest
{
    /**
     * Handle the event.
     */
    public function handle(RequestSending $event): void
    {
        // $event->request ...
    }
}
```
