# عميل HTTP

- [مقدمة](#introduction)
- [إرسال الطلبات](#making-requests)
    - [بيانات الطلب](#request-data)
    - [الترويسات](#headers)
    - [المصادقة](#authentication)
    - [المهلة](#timeout)
    - [إعادة المحاولة](#retries)
    - [معالجة الأخطاء](#error-handling)
    - [البرمجيات الوسيطة في Guzzle](#guzzle-middleware)
    - [خيارات Guzzle](#guzzle-options)
- [إرسال الطلبات بالتزامن](#concurrent-requests)
    - [تجميع الطلبات](#request-pooling)
    - [تنفيذ الطلبات على دفعات](#request-batching)
- [الماكرو](#macros)
- [الاختبار](#testing)
    - [البدائل الوهمية للاستجابات](#faking-responses)
    - [فحص الطلبات](#inspecting-requests)
    - [منع الطلبات الشاردة](#preventing-stray-requests)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel واجهة برمجية معبّرة ومبسّطة حول [عميل Guzzle HTTP](http://docs.guzzlephp.org/en/stable/)، تتيح لك إرسال طلبات HTTP صادرة بسرعة للتواصل مع تطبيقات الويب الأخرى. ويركّز غلاف (wrapper) Laravel حول Guzzle على حالات الاستخدام الأكثر شيوعًا وعلى تجربة رائعة للمطوّر.

<a name="making-requests"></a>
## إرسال الطلبات

لإرسال الطلبات، يمكنك استخدام التوابع `head` و`get` و`post` و`put` و`patch` و`delete` التي توفّرها الواجهة الساكنة (facade) `Http`. أولًا، لنتعرّف على كيفية إرسال طلب `GET` أساسي إلى رابط URL آخر:

```php
use Illuminate\Support\Facades\Http;

$response = Http::get('http://example.com');
```

يُرجع التابع `get` نسخة من `Illuminate\Http\Client\Response`، التي توفّر مجموعة متنوعة من التوابع لفحص الاستجابة:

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

بالإضافة إلى توابع الاستجابة المذكورة أعلاه، يمكن استخدام التوابع التالية لمعرفة ما إذا كانت الاستجابة تحمل رمز حالة (status code) معيّنًا:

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

يتيح لك عميل HTTP أيضًا بناء روابط URL للطلبات باستخدام [مواصفة قوالب URI](https://www.rfc-editor.org/rfc/rfc6570). ولتعريف معاملات رابط URL التي يمكن لقالب URI توسيعها، يمكنك استخدام التابع `withUrlParameters`:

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

إذا أردت عرض نسخة الطلب الصادر قبل إرساله وإيقاف تنفيذ السكربت، فيمكنك إضافة التابع `dd` في بداية تعريف الطلب:

```php
return Http::dd()->get('http://example.com');
```

<a name="request-data"></a>
### بيانات الطلب

من الشائع بالطبع عند إرسال طلبات `POST` و`PUT` و`PATCH` إرسال بيانات إضافية مع الطلب، ولذلك تقبل هذه التوابع مصفوفة من البيانات وسيطًا ثانيًا. افتراضيًا، تُرسَل البيانات بنوع المحتوى `application/json`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::post('http://example.com/users', [
    'name' => 'Steve',
    'role' => 'Network Administrator',
]);
```

<a name="get-request-query-parameters"></a>
#### معاملات الاستعلام في طلبات GET

عند إرسال طلبات `GET`، يمكنك إما إلحاق سلسلة استعلام (query string) برابط URL مباشرةً، أو تمرير مصفوفة من أزواج مفتاح / قيمة وسيطًا ثانيًا إلى التابع `get`:

```php
$response = Http::get('http://example.com/users', [
    'name' => 'Taylor',
    'page' => 1,
]);
```

وبدلًا من ذلك، يمكن استخدام التابع `withQueryParameters`:

```php
Http::retry(3, 100)->withQueryParameters([
    'name' => 'Taylor',
    'page' => 1,
])->get('http://example.com/users');
```

<a name="sending-form-url-encoded-requests"></a>
#### إرسال طلبات بترميز النموذج (Form URL Encoded)

إذا أردت إرسال البيانات بنوع المحتوى `application/x-www-form-urlencoded`، فعليك استدعاء التابع `asForm` قبل إرسال الطلب:

```php
$response = Http::asForm()->post('http://example.com/users', [
    'name' => 'Sara',
    'role' => 'Privacy Consultant',
]);
```

<a name="sending-a-raw-request-body"></a>
#### إرسال متن خام للطلب

يمكنك استخدام التابع `withBody` إذا أردت تزويد الطلب بمتن (body) خام. ويمكن تحديد نوع المحتوى عبر الوسيط الثاني للتابع:

```php
$response = Http::withBody(
    base64_encode($photo), 'image/jpeg'
)->post('http://example.com/photo');
```

<a name="multi-part-requests"></a>
#### الطلبات متعددة الأجزاء

إذا أردت إرسال ملفات بوصفها طلبات متعددة الأجزاء (multi-part)، فعليك استدعاء التابع `attach` قبل إرسال الطلب. يقبل هذا التابع اسم الملف ومحتواه. وعند الحاجة، يمكنك تمرير وسيط ثالث يُعدّ اسم الملف (filename)، بينما يمكن استخدام وسيط رابع لتزويد الملف بترويسات (headers) مرتبطة به:

```php
$response = Http::attach(
    'attachment', file_get_contents('photo.jpg'), 'photo.jpg', ['Content-Type' => 'image/jpeg']
)->post('http://example.com/attachments');
```

وبدلًا من تمرير المحتوى الخام للملف، يمكنك تمرير مورد دفق (stream resource):

```php
$photo = fopen('photo.jpg', 'r');

$response = Http::attach(
    'attachment', $photo, 'photo.jpg'
)->post('http://example.com/attachments');
```

<a name="headers"></a>
### الترويسات

يمكن إضافة الترويسات إلى الطلبات باستخدام التابع `withHeaders`. يقبل هذا التابع مصفوفة من أزواج مفتاح / قيمة:

```php
$response = Http::withHeaders([
    'X-First' => 'foo',
    'X-Second' => 'bar'
])->post('http://example.com/users', [
    'name' => 'Taylor',
]);
```

يمكنك استخدام التابع `accept` لتحديد نوع المحتوى الذي يتوقعه تطبيقك في استجابة طلبك:

```php
$response = Http::accept('application/json')->get('http://example.com/users');
```

وللتسهيل، يمكنك استخدام التابع `acceptJson` لتحدّد بسرعة أن تطبيقك يتوقع نوع المحتوى `application/json` في استجابة طلبك:

```php
$response = Http::acceptJson()->get('http://example.com/users');
```

يدمج التابع `withHeaders` الترويسات الجديدة مع ترويسات الطلب الحالية. وعند الحاجة، يمكنك استبدال جميع الترويسات بالكامل باستخدام التابع `replaceHeaders`:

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

يمكنك تحديد بيانات اعتماد المصادقة الأساسية (basic) ومصادقة الملخّص (digest) باستخدام التابعين `withBasicAuth` و`withDigestAuth` على التوالي:

```php
// Basic authentication...
$response = Http::withBasicAuth('taylor@laravel.com', 'secret')->post(/* ... */);

// Digest authentication...
$response = Http::withDigestAuth('taylor@laravel.com', 'secret')->post(/* ... */);
```

<a name="bearer-tokens"></a>
#### رموز Bearer

إذا أردت إضافة رمز Bearer (bearer token) بسرعة إلى ترويسة `Authorization` في الطلب، فيمكنك استخدام التابع `withToken`:

```php
$response = Http::withToken('token')->post(/* ... */);
```

<a name="timeout"></a>
### المهلة

يمكن استخدام التابع `timeout` لتحديد الحد الأقصى لعدد الثواني التي تُنتظر فيها الاستجابة. افتراضيًا، تنتهي مهلة عميل HTTP بعد 30 ثانية:

```php
$response = Http::timeout(3)->get(/* ... */);
```

وإذا تجاوز الطلب المهلة المحددة، فسيُرمى استثناء من النوع `Illuminate\Http\Client\ConnectionException`.

ويمكنك تحديد الحد الأقصى لعدد الثواني التي يُنتظر فيها أثناء محاولة الاتصال بخادم باستخدام التابع `connectTimeout`. والقيمة الافتراضية 10 ثوانٍ:

```php
$response = Http::connectTimeout(3)->get(/* ... */);
```

<a name="retries"></a>
### إعادة المحاولة

إذا أردت أن يعيد عميل HTTP محاولة الطلب تلقائيًا عند حدوث خطأ من جهة العميل أو الخادم، فيمكنك استخدام التابع `retry`. يقبل التابع `retry` الحد الأقصى لعدد مرات محاولة الطلب، وعدد المللي ثانية التي ينتظرها Laravel بين المحاولات:

```php
$response = Http::retry(3, 100)->post(/* ... */);
```

وإذا أردت حساب عدد المللي ثانية للانتظار بين المحاولات يدويًا، فيمكنك تمرير دالة مغلقة (closure) وسيطًا ثانيًا إلى التابع `retry`:

```php
use Exception;

$response = Http::retry(3, function (int $attempt, Exception $exception) {
    return $attempt * 100;
})->post(/* ... */);
```

وللتسهيل، يمكنك أيضًا تمرير مصفوفة وسيطًا أول إلى التابع `retry`. وتُستخدم هذه المصفوفة لتحديد عدد المللي ثانية للانتظار بين المحاولات اللاحقة:

```php
$response = Http::retry([100, 200])->post(/* ... */);
```

وعند الحاجة، يمكنك تمرير وسيط ثالث إلى التابع `retry`. ينبغي أن يكون هذا الوسيط دالة قابلة للاستدعاء (callable) تحدد ما إذا كان ينبغي إجراء إعادة المحاولة فعلًا. فعلى سبيل المثال، قد ترغب في إعادة محاولة الطلب فقط إذا واجه الطلب الأول الاستثناء `ConnectionException`:

```php
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Throwable;

$response = Http::retry(3, 100, function (Throwable $exception, PendingRequest $request) {
    return $exception instanceof ConnectionException;
})->post(/* ... */);
```

وإذا فشلت إحدى محاولات الطلب، فقد ترغب في تعديل الطلب قبل إجراء محاولة جديدة. ويمكنك تحقيق ذلك بتعديل وسيط الطلب الممرَّر إلى الدالة القابلة للاستدعاء التي زوّدت بها التابع `retry`. فعلى سبيل المثال، قد ترغب في إعادة محاولة الطلب برمز تفويض جديد إذا أرجعت المحاولة الأولى خطأ مصادقة:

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

وإذا فشلت جميع الطلبات، فسيُرمى استثناء من النوع `Illuminate\Http\Client\RequestException`. وإذا أردت تعطيل هذا السلوك، فيمكنك تمرير الوسيط `throw` بقيمة `false`. وعند تعطيله، ستُرجَع آخر استجابة استلمها العميل بعد استنفاد جميع المحاولات:

```php
$response = Http::retry(3, 100, throw: false)->post(/* ... */);
```

> [!WARNING]
> إذا فشلت جميع الطلبات بسبب مشكلة في الاتصال، فسيظل الاستثناء `Illuminate\Http\Client\ConnectionException` يُرمى حتى عندما يكون الوسيط `throw` مضبوطًا على `false`.

<a name="error-handling"></a>
### معالجة الأخطاء

خلافًا للسلوك الافتراضي في Guzzle، لا يرمي غلاف عميل HTTP في Laravel استثناءات عند حدوث أخطاء من جهة العميل أو الخادم (استجابات الخادم من فئتَي `400` و`500`). ويمكنك معرفة ما إذا أُرجع أحد هذه الأخطاء باستخدام التوابع `successful` أو `clientError` أو `serverError`:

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

إذا كانت لديك نسخة من استجابة وأردت رمي استثناء من النوع `Illuminate\Http\Client\RequestException` عندما يشير رمز حالة الاستجابة إلى خطأ من جهة العميل أو الخادم، فيمكنك استخدام التابع `throw` أو `throwIf`:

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

تحتوي نسخة `Illuminate\Http\Client\RequestException` على الخاصية العامة `$response`، التي تتيح لك فحص الاستجابة المُرجَعة.

يُرجع التابع `throw` نسخة الاستجابة إذا لم يحدث خطأ، مما يتيح لك تسلسل عمليات أخرى بعد التابع `throw`:

```php
return Http::post(/* ... */)->throw()->json();
```

وإذا أردت تنفيذ منطق إضافي قبل رمي الاستثناء، فيمكنك تمرير دالة مغلقة إلى التابع `throw`. وسيُرمى الاستثناء تلقائيًا بعد استدعاء الدالة المغلقة، فلا حاجة إلى إعادة رمي الاستثناء من داخلها:

```php
use Illuminate\Http\Client\Response;
use Illuminate\Http\Client\RequestException;

return Http::post(/* ... */)->throw(function (Response $response, RequestException $e) {
    // ...
})->json();
```

افتراضيًا، تُقتطع رسائل `RequestException` إلى 120 محرفًا عند تسجيلها أو الإبلاغ عنها. ولتخصيص هذا السلوك أو تعطيله، يمكنك استخدام التابعين `truncateAt` و`dontTruncate` عند ضبط سلوك تطبيقك المسجَّل في الملف `bootstrap/app.php`:

```php
use Illuminate\Http\Client\RequestException;

->registered(function (): void {
    // Truncate request exception messages to 240 characters...
    RequestException::truncateAt(240);

    // Disable request exception message truncation...
    RequestException::dontTruncate();
})
```

وبدلًا من ذلك، يمكنك تخصيص سلوك اقتطاع الاستثناءات لكل طلب على حدة باستخدام التابع `truncateExceptionsAt`:

```php
return Http::truncateExceptionsAt(240)->post(/* ... */);
```

<a name="guzzle-middleware"></a>
### البرمجيات الوسيطة في Guzzle

بما أن عميل HTTP في Laravel مبني على Guzzle، يمكنك الاستفادة من [البرمجيات الوسيطة في Guzzle (Guzzle Middleware)](https://docs.guzzlephp.org/en/stable/handlers-and-middleware.html) لتعديل الطلب الصادر أو فحص الاستجابة الواردة. ولتعديل الطلب الصادر، سجّل برمجية وسيطة من Guzzle عبر التابع `withRequestMiddleware`:

```php
use Illuminate\Support\Facades\Http;
use Psr\Http\Message\RequestInterface;

$response = Http::withRequestMiddleware(
    function (RequestInterface $request) {
        return $request->withHeader('X-Example', 'Value');
    }
)->get('http://example.com');
```

وبالمثل، يمكنك فحص استجابة HTTP الواردة بتسجيل برمجية وسيطة عبر التابع `withResponseMiddleware`:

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
#### البرمجيات الوسيطة العامة

قد ترغب أحيانًا في تسجيل برمجية وسيطة تُطبَّق على كل طلب صادر وكل استجابة واردة. ولتحقيق ذلك، يمكنك استخدام التابعين `globalRequestMiddleware` و`globalResponseMiddleware`. وعادةً ما ينبغي استدعاء هذين التابعين في التابع `boot` الخاص بالصنف `AppServiceProvider` في تطبيقك:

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

يمكنك تحديد [خيارات طلبات Guzzle](http://docs.guzzlephp.org/en/stable/request-options.html) إضافية للطلب الصادر باستخدام التابع `withOptions`. يقبل التابع `withOptions` مصفوفة من أزواج مفتاح / قيمة:

```php
$response = Http::withOptions([
    'debug' => true,
])->get('http://example.com/users');
```

<a name="global-options"></a>
#### الخيارات العامة

لضبط خيارات افتراضية لكل طلب صادر، يمكنك استخدام التابع `globalOptions`. وعادةً ما ينبغي استدعاء هذا التابع من التابع `boot` الخاص بالصنف `AppServiceProvider` في تطبيقك:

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

قد ترغب أحيانًا في إرسال عدة طلبات HTTP بالتزامن (concurrently). أي أنك تريد إرسال عدة طلبات في الوقت نفسه بدلًا من إصدارها واحدًا تلو الآخر. وقد يؤدي ذلك إلى تحسينات كبيرة في الأداء عند التعامل مع واجهات HTTP البرمجية البطيئة.

<a name="request-pooling"></a>
### تجميع الطلبات

لحسن الحظ، يمكنك تحقيق ذلك باستخدام التابع `pool`. يقبل التابع `pool` دالة مغلقة تتلقى نسخة من `Illuminate\Http\Client\Pool`، مما يتيح لك إضافة الطلبات بسهولة إلى مجموعة الطلبات (request pool) لإرسالها:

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

كما ترى، يمكن الوصول إلى كل استجابة بحسب ترتيب إضافتها إلى المجموعة. وإذا أردت، يمكنك تسمية الطلبات باستخدام التابع `as`، مما يتيح لك الوصول إلى الاستجابات المقابلة بالاسم:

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

ويمكن التحكم في الحد الأقصى للتزامن في مجموعة الطلبات بتمرير الوسيط `concurrency` إلى التابع `pool`. تحدد هذه القيمة الحد الأقصى لعدد طلبات HTTP التي يمكن أن تكون قيد التنفيذ في الوقت نفسه أثناء معالجة مجموعة الطلبات:

```php
$responses = Http::pool(fn (Pool $pool) => [
    // ...
], concurrency: 5);
```

وإذا فشل أحد الطلبات في المجموعة على مستوى الاتصال (مثل انتهاء المهلة أو فشل DNS)، فسيكون العنصر المقابل في المصفوفة `$responses` نسخة من `Illuminate\Http\Client\ConnectionException` بدلًا من نسخة من `Response`:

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

لا يمكن ربط التابع `pool` بتوابع أخرى من عميل HTTP مثل `withHeaders` أو `middleware` في سلسلة استدعاءات. وإذا أردت تطبيق ترويسات أو برمجيات وسيطة مخصصة على الطلبات المجمّعة، فعليك ضبط هذه الخيارات على كل طلب داخل المجموعة:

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
### تنفيذ الطلبات على دفعات

هناك طريقة أخرى للتعامل مع الطلبات المرسلة بالتزامن في Laravel، وهي استخدام التابع `batch`. وكما هو الحال مع التابع `pool`، يقبل دالة مغلقة تتلقى نسخة من `Illuminate\Http\Client\Batch`، مما يتيح لك إضافة الطلبات بسهولة إلى مجموعة الطلبات لإرسالها، لكنه يتيح لك أيضًا تعريف دوال رد نداء (callbacks) للإكمال:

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

وكما في التابع `pool`، يمكنك استخدام التابع `as` لتسمية طلباتك:

```php
$responses = Http::batch(fn (Batch $batch) => [
    $batch->as('first')->get('http://localhost/first'),
    $batch->as('second')->get('http://localhost/second'),
    $batch->as('third')->get('http://localhost/third'),
])->send();
```

بعد بدء الدفعة (`batch`) باستدعاء التابع `send`، لا يمكنك إضافة طلبات جديدة إليها. ومحاولة ذلك ستؤدي إلى رمي الاستثناء `Illuminate\Http\Client\BatchInProgressException`.

ويمكن التحكم في الحد الأقصى للتزامن في دفعة الطلبات عبر التابع `concurrency`. تحدد هذه القيمة الحد الأقصى لعدد طلبات HTTP التي يمكن أن تكون قيد التنفيذ في الوقت نفسه أثناء معالجة دفعة الطلبات:

```php
$responses = Http::batch(fn (Batch $batch) => [
    // ...
])->concurrency(5)->send();
```

<a name="inspecting-batches"></a>
#### فحص الدفعات

تحتوي نسخة `Illuminate\Http\Client\Batch` الممرَّرة إلى دوال رد نداء إكمال الدفعة على مجموعة متنوعة من الخصائص والتوابع التي تساعدك على التعامل مع دفعة معيّنة من الطلبات وفحصها:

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
#### تأجيل الدفعات

عند استدعاء التابع `defer`، لا تُنفَّذ دفعة الطلبات فورًا. وبدلًا من ذلك، سينفّذ Laravel الدفعة بعد إرسال استجابة HTTP الخاصة بطلب التطبيق الحالي إلى المستخدم، مما يُبقي تطبيقك سريعًا ومتجاوبًا:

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
## الماكرو

يتيح لك عميل HTTP في Laravel تعريف «ماكرو» (macros)، وهي آلية سلسة ومعبّرة لضبط مسارات الطلبات والترويسات الشائعة عند التعامل مع الخدمات في أنحاء تطبيقك. وللبدء، يمكنك تعريف الماكرو داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

وبعد ضبط الماكرو، يمكنك استدعاؤه من أي مكان في تطبيقك لإنشاء طلب معلّق (pending request) بالإعدادات المحددة:

```php
$response = Http::github()->get('/');
```

<a name="testing"></a>
## الاختبار

توفّر كثير من خدمات Laravel وظائف تساعدك على كتابة الاختبارات بسهولة ووضوح، وعميل HTTP في Laravel ليس استثناءً. يتيح لك التابع `fake` في الواجهة الساكنة `Http` توجيه عميل HTTP لإرجاع استجابات تجريبية (stubbed) / وهمية عند إرسال الطلبات.

<a name="faking-responses"></a>
### البدائل الوهمية للاستجابات

فعلى سبيل المثال، لتوجيه عميل HTTP لإرجاع استجابات فارغة برمز الحالة `200` لكل طلب، يمكنك استدعاء التابع `fake` دون أي وسائط:

```php
use Illuminate\Support\Facades\Http;

Http::fake();

$response = Http::post(/* ... */);
```

<a name="faking-specific-urls"></a>
#### البدائل الوهمية لروابط URL محددة

وبدلًا من ذلك، يمكنك تمرير مصفوفة إلى التابع `fake`. يجب أن تمثّل مفاتيح المصفوفة أنماط روابط URL التي تريد استخدام بديل وهمي (fake) لها، وقيمها الاستجابات المرتبطة بها. ويمكن استخدام المحرف `*` محرفًا بديلًا (wildcard). ويمكنك استخدام التابع `response` في الواجهة الساكنة `Http` لإنشاء استجابات تجريبية / وهمية لنقاط النهاية هذه (endpoints):

```php
Http::fake([
    // Stub a JSON response for GitHub endpoints...
    'github.com/*' => Http::response(['foo' => 'bar'], 200, $headers),

    // Stub a string response for Google endpoints...
    'google.com/*' => Http::response('Hello World', 200, $headers),
]);
```

وأي طلبات تُرسَل إلى روابط URL ليس لها بديل وهمي ستُنفَّذ فعليًا. وإذا أردت تحديد نمط رابط URL احتياطي يكون بديلًا وهميًا لجميع روابط URL غير المطابقة، فيمكنك استخدام المحرف `*` وحده:

```php
Http::fake([
    // Stub a JSON response for GitHub endpoints...
    'github.com/*' => Http::response(['foo' => 'bar'], 200, ['Headers']),

    // Stub a string response for all other endpoints...
    '*' => Http::response('Hello World', 200, ['Headers']),
]);
```

وللتسهيل، يمكن إنشاء استجابات بسيطة نصية أو JSON أو فارغة بتمرير سلسلة نصية أو مصفوفة أو عدد صحيح بوصفه الاستجابة:

```php
Http::fake([
    'google.com/*' => 'Hello World',
    'github.com/*' => ['foo' => 'bar'],
    'chatgpt.com/*' => 200,
]);
```

استدعاء `fake` مرة أخرى لا يستبدل الاستجابات التجريبية التي سجّلتها بالفعل. تُضاف الاستجابات الجديدة بعد الموجودة، وأول استجابة تجريبية تطابق رابط URL للطلب هي التي تقدّم استجابته. لذا إذا استخدم اختبار بديلًا وهميًا لرابط URL ثم استدعى `fake` لاحقًا بنمط الرابط نفسه، فستظل الاستجابة السابقة هي التي ترد. ومع ذلك، تُستدعى كل استجابة تجريبية مطابقة عند كل طلب، لذا فإن [تسلسل الاستجابات](#faking-response-sequences) المسجَّل للرابط نفسه يُستهلَك حتى عندما تقدّم استجابة سابقة الرد.

<a name="faking-connection-exceptions"></a>
#### البدائل الوهمية للاستثناءات

قد تحتاج أحيانًا إلى اختبار سلوك تطبيقك إذا واجه عميل HTTP الاستثناء `Illuminate\Http\Client\ConnectionException` عند محاولة إرسال طلب. ويمكنك توجيه عميل HTTP لرمي استثناء اتصال باستخدام التابع `failedConnection`:

```php
Http::fake([
    'github.com/*' => Http::failedConnection(),
]);
```

ولاختبار سلوك تطبيقك إذا رُمي الاستثناء `Illuminate\Http\Client\RequestException`، يمكنك استخدام التابع `failedRequest`:

```php
$this->mock(GithubService::class)
    ->shouldReceive('getUser')
    ->andThrow(
        Http::failedRequest(['code' => 'not_found'], 404)
    );
```

<a name="faking-response-sequences"></a>
#### البدائل الوهمية لتسلسل الاستجابات

قد تحتاج أحيانًا إلى تحديد أن رابط URL واحدًا ينبغي أن يُرجع سلسلة من الاستجابات الوهمية بترتيب معيّن. ويمكنك تحقيق ذلك باستخدام التابع `Http::sequence` لبناء الاستجابات:

```php
Http::fake([
    // Stub a series of responses for GitHub endpoints...
    'github.com/*' => Http::sequence()
        ->push('Hello World', 200)
        ->push(['foo' => 'bar'], 200)
        ->pushStatus(404),
]);
```

وعندما تُستهلك جميع الاستجابات في تسلسل الاستجابات، فإن أي طلبات أخرى ستجعل التسلسل يرمي استثناءً. وإذا أردت تحديد استجابة افتراضية تُرجَع عندما يفرغ التسلسل، فيمكنك استخدام التابع `whenEmpty`:

```php
Http::fake([
    // Stub a series of responses for GitHub endpoints...
    'github.com/*' => Http::sequence()
        ->push('Hello World', 200)
        ->push(['foo' => 'bar'], 200)
        ->whenEmpty(Http::response()),
]);
```

وإذا أردت استخدام بديل وهمي لتسلسل من الاستجابات دون الحاجة إلى تحديد نمط رابط URL معيّن، فيمكنك استخدام التابع `Http::fakeSequence`:

```php
Http::fakeSequence()
    ->push('Hello World', 200)
    ->whenEmpty(Http::response());
```

<a name="fake-callback"></a>
#### دالة رد نداء للبدائل الوهمية

إذا كنت تحتاج إلى منطق أكثر تعقيدًا لتحديد الاستجابات التي ستُرجَع لنقاط نهاية معيّنة، فيمكنك تمرير دالة مغلقة إلى التابع `fake`. ستتلقى هذه الدالة نسخة من `Illuminate\Http\Client\Request` وينبغي أن تُرجع نسخة استجابة. وداخل الدالة المغلقة، يمكنك تنفيذ أي منطق لازم لتحديد نوع الاستجابة التي ستُرجَع:

```php
use Illuminate\Http\Client\Request;

Http::fake(function (Request $request) {
    return Http::response('Hello World', 200);
});
```

<a name="inspecting-requests"></a>
### فحص الطلبات

عند استخدام بدائل وهمية للاستجابات، قد ترغب أحيانًا في فحص الطلبات التي يستلمها العميل للتأكد من أن تطبيقك يرسل البيانات أو الترويسات الصحيحة. ويمكنك تحقيق ذلك باستدعاء التابع `Http::assertSent` بعد استدعاء `Http::fake`.

يقبل التابع `assertSent` دالة مغلقة تتلقى نسخة من `Illuminate\Http\Client\Request` وينبغي أن تُرجع قيمة منطقية تشير إلى ما إذا كان الطلب يطابق توقعاتك. ولكي ينجح الاختبار، يجب أن يكون قد أُرسل طلب واحد على الأقل يطابق التوقعات المحددة:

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

وعند الحاجة، يمكنك التأكد من أن طلبًا معيّنًا لم يُرسَل باستخدام التابع `assertNotSent`:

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

ويمكنك استخدام التابع `assertSentCount` للتأكد من عدد الطلبات التي «أُرسلت» أثناء الاختبار:

```php
Http::fake();

Http::assertSentCount(5);
```

أو يمكنك استخدام التابع `assertNothingSent` للتأكد من أنه لم يُرسَل أي طلب أثناء الاختبار:

```php
Http::fake();

Http::assertNothingSent();
```

<a name="recording-requests-and-responses"></a>
#### تسجيل الطلبات / الاستجابات

يمكنك استخدام التابع `recorded` لجمع جميع الطلبات واستجاباتها المقابلة. يُرجع التابع `recorded` مجموعة (collection) من المصفوفات تحتوي على نسخ من `Illuminate\Http\Client\Request` و`Illuminate\Http\Client\Response`:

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

بالإضافة إلى ذلك، يقبل التابع `recorded` دالة مغلقة تتلقى نسخة من `Illuminate\Http\Client\Request` ونسخة من `Illuminate\Http\Client\Response`، ويمكن استخدامها لتصفية أزواج الطلب / الاستجابة بحسب توقعاتك:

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

إذا أردت التأكد من أن جميع الطلبات المرسلة عبر عميل HTTP قد استُخدمت لها بدائل وهمية في اختبارك الفردي أو في مجموعة اختباراتك كاملة، فيمكنك استدعاء التابع `preventStrayRequests`. وبعد استدعاء هذا التابع، أي طلب ليس له استجابة وهمية مقابلة سيرمي استثناءً بدلًا من إرسال طلب HTTP فعلي:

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

وقد ترغب أحيانًا في منع معظم الطلبات الشاردة مع السماح بتنفيذ طلبات محددة. ولتحقيق ذلك، يمكنك تمرير مصفوفة من أنماط روابط URL إلى التابع `allowStrayRequests`. وسيُسمح بأي طلب يطابق أحد الأنماط المعطاة، بينما تستمر بقية الطلبات في رمي استثناء:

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

يطلق Laravel ثلاثة أحداث أثناء عملية إرسال طلبات HTTP. يُطلَق الحدث `RequestSending` قبل إرسال الطلب، ويُطلَق الحدث `ResponseReceived` بعد استلام استجابة لطلب معيّن. أما الحدث `ConnectionFailed` فيُطلَق إذا لم تُستلم أي استجابة لطلب معيّن.

يحتوي الحدثان `RequestSending` و`ConnectionFailed` على الخاصية العامة `$request` التي يمكنك استخدامها لفحص نسخة `Illuminate\Http\Client\Request`. وبالمثل، يحتوي الحدث `ResponseReceived` على الخاصية `$request` بالإضافة إلى الخاصية `$response` التي يمكن استخدامها لفحص نسخة `Illuminate\Http\Client\Response`. ويمكنك إنشاء [مستمعي أحداث](/docs/{{version}}/events) لهذه الأحداث داخل تطبيقك:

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
