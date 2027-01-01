# استجابات HTTP

- [إنشاء الاستجابات](#creating-responses)
    - [إرفاق الـ headers بالاستجابات](#attaching-headers-to-responses)
    - [إرفاق الـ cookies بالاستجابات](#attaching-cookies-to-responses)
    - [الـ cookies والتشفير](#cookies-and-encryption)
- [الـ redirects](#redirects)
    - [عمل redirect إلى الـ named routes](#redirecting-named-routes)
    - [عمل redirect إلى controller actions](#redirecting-controller-actions)
    - [عمل redirect إلى نطاقات خارجية](#redirecting-external-domains)
    - [عمل redirect مع بيانات flash في الـ session](#redirecting-with-flashed-session-data)
- [أنواع أخرى من الاستجابات](#other-response-types)
    - [استجابات الـ views](#view-responses)
    - [استجابات JSON](#json-responses)
    - [استجابات Markdown](#markdown-responses)
    - [تنزيل الملفات](#file-downloads)
    - [استجابات الملفات](#file-responses)
- [استجابات بـ streaming](#streamed-responses)
    - [استهلاك الاستجابات بـ streaming](#consuming-streamed-responses)
    - [استجابات JSON بـ streaming](#streamed-json-responses)
    - [الـ event streams (SSE)](#event-streams)
    - [التنزيلات بـ streaming](#streamed-downloads)
- [الـ macros الخاصة بالاستجابة](#response-macros)

<a name="creating-responses"></a>
## إنشاء الاستجابات

<a name="strings-arrays"></a>
#### السلاسل النصية والمصفوفات

يجب أن تُرجع جميع الـ routes والـ controllers استجابة (response) تُرسل إلى متصفح المستخدم. يوفّر Laravel عدة طرق مختلفة لإرجاع الاستجابات. وأبسط استجابة هي إرجاع سلسلة نصية (string) من route أو controller. سيحوّل إطار العمل (framework) السلسلة النصية تلقائيًا إلى استجابة HTTP كاملة:

```php
Route::get('/', function () {
    return 'Hello World';
});
```

إضافةً إلى إرجاع السلاسل النصية من الـ routes والـ controllers في تطبيقك، يمكنك أيضًا إرجاع مصفوفات (array). سيحوّل إطار العمل المصفوفة تلقائيًا إلى استجابة JSON:

```php
Route::get('/', function () {
    return [1, 2, 3];
});
```

> [!NOTE]
> هل تعلم أنه يمكنك أيضًا إرجاع [الـ Eloquent collections](/docs/{{version}}/eloquent-collections) من الـ routes أو الـ controllers في تطبيقك؟ ستُحوَّل تلقائيًا إلى JSON. جرّب ذلك!

<a name="response-objects"></a>
#### كائنات الاستجابة

عادةً لن تكتفي بإرجاع سلاسل نصية (string) أو مصفوفات (array) بسيطة من الـ route actions. بل ستُرجع نسخًا (instance) كاملة من `Illuminate\Http\Response` أو [views](/docs/{{version}}/views).

يتيح لك إرجاع نسخة `Response` كاملة تخصيص رمز حالة HTTP والـ headers الخاصة بالاستجابة (response). ترث نسخة `Response` من الصنف `Symfony\Component\HttpFoundation\Response`، الذي يوفّر مجموعة متنوعة من الدوال لبناء استجابات HTTP:

```php
Route::get('/home', function () {
    return response('Hello World', 200)
        ->header('Content-Type', 'text/plain');
});
```

<a name="eloquent-models-and-collections"></a>
#### الـ Eloquent models والـ collections

يمكنك أيضًا إرجاع الـ models والـ collections الخاصة بـ [Eloquent ORM](/docs/{{version}}/eloquent) مباشرةً من الـ routes أو الـ controllers في تطبيقك. عندها سيحوّل Laravel الـ models والـ collections تلقائيًا إلى استجابات (response) JSON مع احترام [السمات (attribute) المخفية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) في الـ model:

```php
use App\Models\User;

Route::get('/user/{user}', function (User $user) {
    return $user;
});
```

<a name="attaching-headers-to-responses"></a>
### إرفاق الـ headers بالاستجابات

تذكّر أن معظم دوال الاستجابة تدعم تسلسل الاستدعاءات، مما يتيح بناء نسخ (instance) الاستجابة بأسلوب سلس (fluent). فعلى سبيل المثال، يمكنك استخدام الدالة `header` لإضافة سلسلة من الـ headers إلى الاستجابة (response) قبل إرسالها إلى المستخدم:

```php
return response($content)
    ->header('Content-Type', $type)
    ->header('X-Header-One', 'Header Value')
    ->header('X-Header-Two', 'Header Value');
```

أو يمكنك استخدام الدالة `withHeaders` لتحديد مصفوفة (array) من الـ headers تُضاف إلى الاستجابة:

```php
return response($content)
    ->withHeaders([
        'Content-Type' => $type,
        'X-Header-One' => 'Header Value',
        'X-Header-Two' => 'Header Value',
    ]);
```

ويمكنك إزالة headers معيّنة من استجابة صادرة باستخدام الدالة `withoutHeader`:

```php
return response($content)->withoutHeader('X-Debug');

return response($content)->withoutHeader(['X-Debug', 'X-Powered-By']);
```

<a name="cache-control-middleware"></a>
#### الـ middleware للتحكم في الـ cache

يتضمن Laravel middleware باسم `cache.headers`، ويمكن استخدامه لضبط الـ header `Cache-Control` بسرعة لمجموعة من الـ routes. يجب تقديم الـ directives بصيغة «snake case» المكافئة للـ directive المقابل في cache-control، وأن يُفصل بينها بفاصلة منقوطة. وإذا حُدّد `etag` في قائمة الـ directives، فسيُضبط تلقائيًا hash xxh128 لمحتوى الاستجابة (response) بوصفه معرّف ETag:

```php
Route::middleware('cache.headers:public;max_age=30;s_maxage=300;stale_while_revalidate=600;etag')->group(function () {
    Route::get('/privacy', function () {
        // ...
    });

    Route::get('/terms', function () {
        // ...
    });
});
```

<a name="attaching-cookies-to-responses"></a>
### إرفاق الـ cookies بالاستجابات

يمكنك إرفاق cookie بنسخة `Illuminate\Http\Response` صادرة باستخدام الدالة `cookie`. يجب أن تمرّر إلى هذه الدالة الاسم والقيمة وعدد الدقائق التي يُعدّ فيها الـ cookie صالحًا:

```php
return response('Hello World')->cookie(
    'name', 'value', $minutes
);
```

تقبل الدالة `cookie` أيضًا بعض الوسائط (argument) الإضافية الأقل استخدامًا. وعمومًا، لهذه الوسائط الغرض والمعنى نفسهما اللذان للوسائط التي تُمرَّر إلى الدالة الأصلية [setcookie](https://secure.php.net/manual/en/function.setcookie.php) في PHP:

```php
return response('Hello World')->cookie(
    'name', 'value', $minutes, $path, $domain, $secure, $httpOnly
);
```

إذا أردت التأكد من إرسال cookie مع الاستجابة (response) الصادرة ولم تكن لديك نسخة (instance) من تلك الاستجابة بعد، فيمكنك استخدام الـ facade `Cookie` لوضع الـ cookies في الـ queue كي تُرفق بالاستجابة عند إرسالها. تقبل الدالة `queue` الوسائط اللازمة لإنشاء نسخة cookie. وستُرفق هذه الـ cookies بالاستجابة الصادرة قبل إرسالها إلى المتصفح:

```php
use Illuminate\Support\Facades\Cookie;

Cookie::queue('name', 'value', $minutes);
```

<a name="generating-cookie-instances"></a>
#### إنشاء نسخ الـ cookies

إذا أردت إنشاء نسخة `Symfony\Component\HttpFoundation\Cookie` يمكن إرفاقها بنسخة (instance) من استجابة (response) في وقت لاحق، فيمكنك استخدام الـ helper العام `cookie`. لن يُرسل الـ cookie هذا إلى العميل (client) ما لم يُرفق بنسخة استجابة:

```php
$cookie = cookie('name', 'value', $minutes);

return response('Hello World')->cookie($cookie);
```

<a name="expiring-cookies-early"></a>
#### إنهاء صلاحية الـ cookies مبكرًا

يمكنك إزالة cookie بإنهاء صلاحيته عبر الدالة `withoutCookie` أو `withoutCookies` في الاستجابة (response) الصادرة:

```php
return response('Hello World')->withoutCookie('name');

return response('Hello World')->withoutCookies([
    'name',
    'email',
    'preferences',
]);
```

وإذا لم تكن لديك نسخة (instance) من الاستجابة الصادرة بعد، فيمكنك استخدام الدالة `expire` في الـ facade `Cookie` لإنهاء صلاحية cookie:

```php
Cookie::expire('name');
```

<a name="cookies-and-encryption"></a>
### الـ cookies والتشفير

افتراضيًا، وبفضل الـ middleware `Illuminate\Cookie\Middleware\EncryptCookies`، تُشفَّر جميع الـ cookies التي يولّدها Laravel وتُوقَّع حتى لا يتمكن العميل (client) من تعديلها أو قراءتها. وإذا أردت تعطيل التشفير (encryption) لمجموعة فرعية من الـ cookies التي يولّدها تطبيقك، فيمكنك استخدام الدالة `encryptCookies` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->encryptCookies(except: [
        'cookie_name',
    ]);
})
```

> [!NOTE]
> عمومًا، يجب ألا يُعطَّل تشفير الـ cookies أبدًا، لأن ذلك يعرّض الـ cookies لخطر انكشاف البيانات والتلاعب بها من جهة العميل.

<a name="redirects"></a>
## الـ redirects

استجابات (response) الـ redirect هي نسخ (instance) من الصنف `Illuminate\Http\RedirectResponse`، وتحتوي على الـ headers اللازمة لعمل redirect للمستخدم إلى رابط URL آخر. توجد عدة طرق لإنشاء نسخة `RedirectResponse`. وأبسطها استخدام الـ helper العام `redirect`:

```php
Route::get('/dashboard', function () {
    return redirect('/home/dashboard');
});
```

قد ترغب أحيانًا في عمل redirect للمستخدم إلى موقعه السابق، كما يحدث عندما يكون نموذج HTML المُرسَل غير صالح. يمكنك فعل ذلك باستخدام الدالة المساعدة العامة `back`. وبما أن هذه الميزة تستخدم [الـ session](/docs/{{version}}/session)، فتأكد من أن الـ route الذي يستدعي الدالة `back` يستخدم الـ middleware group `web`:

```php
Route::post('/user/profile', function () {
    // Validate the request...

    return back()->withInput();
});
```

<a name="redirecting-named-routes"></a>
### عمل redirect إلى الـ named routes

عندما تستدعي الـ helper `redirect` دون أي معاملات (parameter)، تُرجع نسخة (instance) من `Illuminate\Routing\Redirector`، مما يتيح لك استدعاء أي دالة في نسخة `Redirector`. فعلى سبيل المثال، لإنشاء `RedirectResponse` إلى named route، يمكنك استخدام الدالة `route`:

```php
return redirect()->route('login');
```

وإذا كان للـ route في تطبيقك معاملات، فيمكنك تمريرها وسيطًا (argument) ثانيًا إلى الدالة `route`:

```php
// For a route with the following URI: /profile/{id}

return redirect()->route('profile', ['id' => 1]);
```

<a name="populating-parameters-via-eloquent-models"></a>
#### تعبئة المعاملات عبر Eloquent models

إذا كنت تعمل redirect إلى route فيه معامل (parameter) «ID» يُعبَّأ من model في Eloquent، فيمكنك تمرير الـ model نفسه، وسيُستخرج المعرّف تلقائيًا:

```php
// For a route with the following URI: /profile/{id}

return redirect()->route('profile', [$user]);
```

وإذا أردت تخصيص القيمة الموضوعة في الـ route parameter، فيمكنك تحديد العمود في تعريف الـ route parameter (`/profile/{id:slug}`)، أو يمكنك تجاوز (override) الدالة `getRouteKey` في الـ model في Eloquent:

```php
/**
 * Get the value of the model's route key.
 */
public function getRouteKey(): mixed
{
    return $this->slug;
}
```

<a name="redirecting-controller-actions"></a>
### عمل redirect إلى controller actions

يمكنك أيضًا إنشاء redirects إلى [الـ controller actions](/docs/{{version}}/controllers). ولفعل ذلك، مرّر اسم الـ controller والـ action إلى الدالة `action`:

```php
use App\Http\Controllers\UserController;

return redirect()->action([UserController::class, 'index']);
```

وإذا كان route الـ controller يتطلب معاملات (parameter)، فيمكنك تمريرها وسيطًا (argument) ثانيًا إلى الدالة `action`:

```php
return redirect()->action(
    [UserController::class, 'profile'], ['id' => 1]
);
```

<a name="redirecting-external-domains"></a>
### عمل redirect إلى نطاقات خارجية

قد تحتاج أحيانًا إلى عمل redirect إلى نطاق خارج تطبيقك. يمكنك ذلك باستدعاء الدالة `away`، التي تنشئ `RedirectResponse` دون أي ترميز إضافي لرابط URL ودون تحقق (validation) من الصحة أو فحص:

```php
return redirect()->away('https://www.google.com');
```

<a name="redirecting-with-flashed-session-data"></a>
### عمل redirect مع بيانات flash في الـ session

غالبًا ما يتم عمل redirect إلى رابط URL جديد و[عمل flash للبيانات في الـ session](/docs/{{version}}/session#flash-data) في وقت واحد. وعادةً يحدث ذلك بعد تنفيذ إجراء بنجاح، حين تعمل flash لرسالة نجاح في الـ session. وللتسهيل، يمكنك إنشاء نسخة `RedirectResponse` وعمل flash للبيانات في الـ session في تسلسل استدعاءات سلس (fluent) واحد:

```php
Route::post('/user/profile', function () {
    // ...

    return redirect('/dashboard')->with('status', 'Profile updated!');
});
```

بعد عمل redirect للمستخدم، يمكنك عرض الرسالة المحفوظة بوصفها flash data من [الـ session](/docs/{{version}}/session). فعلى سبيل المثال، باستخدام [صياغة (syntax) Blade](/docs/{{version}}/blade):

```blade
@if (session('status'))
    <div class="alert alert-success">
        {{ session('status') }}
    </div>
@endif
```

<a name="redirecting-with-input"></a>
#### عمل redirect مع المدخلات

يمكنك استخدام الدالة `withInput` المتوفرة في نسخة `RedirectResponse` لعمل flash لبيانات مدخلات الطلب (request) الحالي في الـ session قبل عمل redirect للمستخدم إلى موقع جديد. وعادةً يتم ذلك إذا واجه المستخدم خطأ في التحقق (validation). وبعد عمل flash للمدخلات في الـ session، يمكنك بسهولة [استرجاعها](/docs/{{version}}/requests#retrieving-old-input) في الطلب التالي لإعادة تعبئة النموذج:

```php
return back()->withInput();
```

<a name="other-response-types"></a>
## أنواع أخرى من الاستجابات

يمكن استخدام الـ helper `response` لإنشاء أنواع أخرى من نسخ (instance) الاستجابة (response). وعند استدعاء الدالة `response` دون وسائط (argument)، تُرجع تنفيذًا (implementation) للـ[contract](/docs/{{version}}/contracts) المسمى `Illuminate\Contracts\Routing\ResponseFactory`. يوفّر هذا الـ contract عدة دوال مفيدة لإنشاء الاستجابات.

<a name="view-responses"></a>
### استجابات الـ views

إذا احتجت إلى التحكم في حالة الاستجابة (response) والـ headers الخاصة بها، مع الحاجة أيضًا إلى إرجاع [view](/docs/{{version}}/views) بوصفه محتوى الاستجابة، فيجب أن تستخدم الدالة `view`:

```php
return response()
    ->view('hello', $data, 200)
    ->header('Content-Type', $type);
```

وبالطبع، إذا لم تكن بحاجة إلى تمرير رمز حالة HTTP مخصص أو headers مخصصة، فيمكنك استخدام الدالة المساعدة العامة `view`.

<a name="json-responses"></a>
### استجابات JSON

تضبط الدالة `json` الـ header `Content-Type` تلقائيًا على `application/json`، وتحوّل المصفوفة (array) المعطاة إلى JSON باستخدام الدالة `json_encode` في PHP:

```php
return response()->json([
    'name' => 'Abigail',
    'state' => 'CA',
]);
```

وإذا أردت إنشاء استجابة (response) JSONP، فيمكنك استخدام الدالة `json` مع الدالة `withCallback`:

```php
return response()
    ->json(['name' => 'Abigail', 'state' => 'CA'])
    ->withCallback($request->input('callback'));
```

<a name="markdown-responses"></a>
### استجابات Markdown

يمكن استخدام الدالة `markdown` لإرجاع محتوى Markdown مع ضبط الـ header `Content-Type` على `text/markdown`:

```php
return response()->markdown("# Hello\n\nWorld");
```

ويمكنك تمرير رمز حالة HTTP مخصص ومصفوفة (array) من الـ headers الإضافية وسيطين (argument) ثانيًا وثالثًا:

```php
return response()->markdown('# Not Found', 404, ['X-Custom-Header' => 'Value']);
```

<a name="file-downloads"></a>
### تنزيل الملفات

يمكن استخدام الدالة `download` لإنشاء استجابة (response) تُجبر متصفح المستخدم على تنزيل الملف الموجود في المسار المعطى. تقبل الدالة `download` اسم ملف وسيطًا (argument) ثانيًا، وهو الذي يحدد اسم الملف الذي يراه المستخدم الذي ينزّله. وأخيرًا، يمكنك تمرير مصفوفة (array) من الـ HTTP headers وسيطًا ثالثًا إلى الدالة:

```php
return response()->download($pathToFile);

return response()->download($pathToFile, $name, $headers);
```

> [!WARNING]
> تشترط مكتبة Symfony HttpFoundation، التي تدير تنزيل الملفات، أن يكون اسم الملف المنزَّل بمحارف ASCII.

<a name="file-responses"></a>
### استجابات الملفات

يمكن استخدام الدالة `file` لعرض ملف، مثل صورة أو ملف PDF، مباشرةً في متصفح المستخدم بدلًا من بدء التنزيل. تقبل هذه الدالة المسار المطلق للملف وسيطًا (argument) أول، ومصفوفة (array) من الـ headers وسيطًا ثانيًا:

```php
return response()->file($pathToFile);

return response()->file($pathToFile, $headers);
```

<a name="streamed-responses"></a>
## استجابات بـ streaming

بعمل streaming للبيانات إلى العميل (client) فور توليدها، يمكنك تقليل استهلاك الذاكرة بدرجة كبيرة وتحسين الأداء، خصوصًا في الاستجابات (response) الكبيرة جدًا. تتيح استجابات بـ streaming للعميل أن يبدأ معالجة البيانات قبل أن ينتهي الخادم (server) من إرسالها:

```php
Route::get('/stream', function () {
    return response()->stream(function (): void {
        foreach (['developer', 'admin'] as $string) {
            echo $string;
            ob_flush();
            flush();
            sleep(2); // Simulate delay between chunks...
        }
    }, 200, ['X-Accel-Buffering' => 'no']);
});
```

وللتسهيل، إذا أرجعت الـ closure الذي تمرّره إلى الدالة `stream` كائنًا (object) من [Generator](https://www.php.net/manual/en/language.generators.overview.php)، فسيفرّغ Laravel مخزن الإخراج المؤقت تلقائيًا بين السلاسل النصية (string) التي يُرجعها الـ generator، كما سيعطّل تخزين المخرجات في مخزن مؤقت في Nginx:

```php
Route::post('/chat', function () {
    return response()->stream(function (): Generator {
        $stream = OpenAI::client()->chat()->createStreamed(...);

        foreach ($stream as $response) {
            yield $response->choices[0];
        }
    });
});
```

<a name="consuming-streamed-responses"></a>
### استهلاك الاستجابات بـ streaming

يمكن استهلاك الاستجابات بـ streaming باستخدام package npm المسمّى `stream` من Laravel، وهو يوفّر API مريحًا للتعامل مع استجابات (response) Laravel والـ event streams. للبدء، ثبّت الـ package `@laravel/stream-react` أو `@laravel/stream-vue` أو `@laravel/stream-svelte`:

```shell tab=React
npm install @laravel/stream-react
```

```shell tab=Vue
npm install @laravel/stream-vue
```

```shell tab=Svelte
npm install @laravel/stream-svelte
```

بعد ذلك، يمكن استخدام `useStream` لاستهلاك الـ event stream. بعد تقديم رابط URL الخاص بالـ stream، سيحدّث الـ hook المتغير `data` تلقائيًا بالاستجابة المجمّعة كلما أُرجع محتوى من تطبيق Laravel الخاص بك:

```tsx tab=React
import { useStream } from "@laravel/stream-react";

function App() {
    const { data, isFetching, isStreaming, send } = useStream("chat");

    const sendMessage = () => {
        send({
            message: `Current timestamp: ${Date.now()}`,
        });
    };

    return (
        <div>
            <div>{data}</div>
            {isFetching && <div>Connecting...</div>}
            {isStreaming && <div>Generating...</div>}
            <button onClick={sendMessage}>Send Message</button>
        </div>
    );
}
```

```vue tab=Vue
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";

const { data, isFetching, isStreaming, send } = useStream("chat");

const sendMessage = () => {
    send({
        message: `Current timestamp: ${Date.now()}`,
    });
};
</script>

<template>
    <div>
        <div>{{ data }}</div>
        <div v-if="isFetching">Connecting...</div>
        <div v-if="isStreaming">Generating...</div>
        <button @click="sendMessage">Send Message</button>
    </div>
</template>
```

```svelte tab=Svelte
<script>
import { useStream } from "@laravel/stream-svelte";

const stream = useStream("chat");

const sendMessage = () => {
    stream.send({
        message: `Current timestamp: ${Date.now()}`,
    });
};
</script>

<div>
    <div>{$stream.data}</div>
    {#if $stream.isFetching}
        <div>Connecting...</div>
    {/if}
    {#if $stream.isStreaming}
        <div>Generating...</div>
    {/if}
    <button onclick={sendMessage}>Send Message</button>
</div>
```

عند إرسال بيانات إلى الـ stream عبر `send`، يُلغى الاتصال النشط بالـ stream قبل إرسال البيانات الجديدة. وتُرسل جميع الطلبات (request) بوصفها طلبات `POST` بصيغة JSON.

> [!WARNING]
> بما أن الـ hook `useStream` يرسل طلب `POST` إلى تطبيقك، فيجب توفير CSRF token صالح. وأسهل طريقة لتوفير الـ CSRF token هي [تضمينه عبر وسم meta في قسم head من الـ layout الخاص بتطبيقك](/docs/{{version}}/csrf#csrf-x-csrf-token).

الوسيط (argument) الثاني الذي يُمرَّر إلى `useStream` هو كائن (object) خيارات يمكنك استخدامه لتخصيص سلوك استهلاك الـ stream. وفيما يلي القيم الافتراضية لهذا الكائن:

```tsx tab=React
import { useStream } from "@laravel/stream-react";

function App() {
    const { data } = useStream("chat", {
        id: undefined,
        initialInput: undefined,
        headers: undefined,
        csrfToken: undefined,
        onResponse: (response: Response) => void,
        onData: (data: string) => void,
        onCancel: () => void,
        onFinish: () => void,
        onError: (error: Error) => void,
    });

    return <div>{data}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";

const { data } = useStream("chat", {
    id: undefined,
    initialInput: undefined,
    headers: undefined,
    csrfToken: undefined,
    onResponse: (response: Response) => void,
    onData: (data: string) => void,
    onCancel: () => void,
    onFinish: () => void,
    onError: (error: Error) => void,
});
</script>

<template>
    <div>{{ data }}</div>
</template>
```

```svelte tab=Svelte
<script>
import { useStream } from "@laravel/stream-svelte";

const stream = useStream("chat", {
    id: undefined,
    initialInput: undefined,
    headers: undefined,
    csrfToken: undefined,
    onResponse: (response) => {},
    onData: (data) => {},
    onCancel: () => {},
    onFinish: () => {},
    onError: (error) => {},
});
</script>

<div>{$stream.data}</div>
```

يُستدعى `onResponse` بعد وصول استجابة أولية ناجحة من الـ stream، ويُمرَّر إلى الـ callback كائن [Response](https://developer.mozilla.org/en-US/docs/Web/API/Response) الخام. ويُستدعى `onData` عند استلام كل chunk من البيانات، ويُمرَّر إليه الـ chunk الحالي. ويُستدعى `onFinish` عند انتهاء الـ stream وعند رمي خطأ أثناء دورة الجلب / القراءة.

افتراضيًا، لا يُرسل طلب إلى الـ stream عند التهيئة. ويمكنك تمرير payload أولي إلى الـ stream باستخدام الخيار `initialInput`:

```tsx tab=React
import { useStream } from "@laravel/stream-react";

function App() {
    const { data } = useStream("chat", {
        initialInput: {
            message: "Introduce yourself.",
        },
    });

    return <div>{data}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";

const { data } = useStream("chat", {
    initialInput: {
        message: "Introduce yourself.",
    },
});
</script>

<template>
    <div>{{ data }}</div>
</template>
```

```svelte tab=Svelte
<script>
import { useStream } from "@laravel/stream-svelte";

const stream = useStream("chat", {
    initialInput: {
        message: "Introduce yourself.",
    },
});
</script>

<div>{$stream.data}</div>
```

لإلغاء stream يدويًا، يمكنك استخدام الدالة `cancel` التي يُرجعها الـ hook:

```tsx tab=React
import { useStream } from "@laravel/stream-react";

function App() {
    const { data, cancel } = useStream("chat");

    return (
        <div>
            <div>{data}</div>
            <button onClick={cancel}>Cancel</button>
        </div>
    );
}
```

```vue tab=Vue
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";

const { data, cancel } = useStream("chat");
</script>

<template>
    <div>
        <div>{{ data }}</div>
        <button @click="cancel">Cancel</button>
    </div>
</template>
```

```svelte tab=Svelte
<script>
import { useStream } from "@laravel/stream-svelte";

const stream = useStream("chat");
</script>

<div>
    <div>{$stream.data}</div>
    <button onclick={() => stream.cancel()}>Cancel</button>
</div>
```

في كل مرة يُستخدم فيها الـ hook `useStream`، يُولَّد `id` عشوائي لتعريف الـ stream. ويُرسل هذا المعرّف إلى الخادم (server) مع كل طلب في الـ header `X-STREAM-ID`. وعند استهلاك الـ stream نفسه من عدة components، يمكنك القراءة من الـ stream والكتابة إليه بتقديم `id` خاص بك:

```tsx tab=React
// App.tsx
import { useStream } from "@laravel/stream-react";

function App() {
    const { data, id } = useStream("chat");

    return (
        <div>
            <div>{data}</div>
            <StreamStatus id={id} />
        </div>
    );
}

// StreamStatus.tsx
import { useStream } from "@laravel/stream-react";

function StreamStatus({ id }) {
    const { isFetching, isStreaming } = useStream("chat", { id });

    return (
        <div>
            {isFetching && <div>Connecting...</div>}
            {isStreaming && <div>Generating...</div>}
        </div>
    );
}
```

```vue tab=Vue
<!-- App.vue -->
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";
import StreamStatus from "./StreamStatus.vue";

const { data, id } = useStream("chat");
</script>

<template>
    <div>
        <div>{{ data }}</div>
        <StreamStatus :id="id" />
    </div>
</template>

<!-- StreamStatus.vue -->
<script setup lang="ts">
import { useStream } from "@laravel/stream-vue";

const props = defineProps<{
    id: string;
}>();

const { isFetching, isStreaming } = useStream("chat", { id: props.id });
</script>

<template>
    <div>
        <div v-if="isFetching">Connecting...</div>
        <div v-if="isStreaming">Generating...</div>
    </div>
</template>
```

```svelte tab=Svelte
<!-- App.svelte -->
<script>
import { useStream } from "@laravel/stream-svelte";
import StreamStatus from "./StreamStatus.svelte";

const stream = useStream("chat");
</script>

<div>
    <div>{$stream.data}</div>
    <StreamStatus id={stream.id} />
</div>

<!-- StreamStatus.svelte -->
<script>
import { useStream } from "@laravel/stream-svelte";

let { id } = $props();

const stream = useStream("chat", { id });
</script>

<div>
    {#if $stream.isFetching}
        <div>Connecting...</div>
    {/if}
    {#if $stream.isStreaming}
        <div>Generating...</div>
    {/if}
</div>
```

<a name="streamed-json-responses"></a>
### استجابات JSON بـ streaming

إذا احتجت إلى عمل streaming لبيانات JSON تدريجيًا، فيمكنك استخدام الدالة `streamJson`. هذه الدالة مفيدة خصوصًا لمجموعات البيانات الكبيرة التي يجب إرسالها إلى المتصفح تدريجيًا بصيغة يسهل على JavaScript تحليلها:

```php
use App\Models\User;

Route::get('/users.json', function () {
    return response()->streamJson([
        'users' => User::cursor(),
    ]);
});
```

الـ hook `useJsonStream` مطابق للـ [hook useStream](#consuming-streamed-responses) إلا أنه يحاول تحليل البيانات بوصفها JSON بعد انتهاء الـ streaming:

```tsx tab=React
import { useJsonStream } from "@laravel/stream-react";

type User = {
    id: number;
    name: string;
    email: string;
};

function App() {
    const { data, send } = useJsonStream<{ users: User[] }>("users");

    const loadUsers = () => {
        send({
            query: "taylor",
        });
    };

    return (
        <div>
            <ul>
                {data?.users.map((user) => (
                    <li>
                        {user.id}: {user.name}
                    </li>
                ))}
            </ul>
            <button onClick={loadUsers}>Load Users</button>
        </div>
    );
}
```

```vue tab=Vue
<script setup lang="ts">
import { useJsonStream } from "@laravel/stream-vue";

type User = {
    id: number;
    name: string;
    email: string;
};

const { data, send } = useJsonStream<{ users: User[] }>("users");

const loadUsers = () => {
    send({
        query: "taylor",
    });
};
</script>

<template>
    <div>
        <ul>
            <li v-for="user in data?.users" :key="user.id">
                {{ user.id }}: {{ user.name }}
            </li>
        </ul>
        <button @click="loadUsers">Load Users</button>
    </div>
</template>
```

```svelte tab=Svelte
<script>
import { useJsonStream } from "@laravel/stream-svelte";

const stream = useJsonStream("users");

const loadUsers = () => {
    stream.send({
        query: "taylor",
    });
};
</script>

<div>
    <ul>
        {#if $stream.data?.users}
            {#each $stream.data.users as user (user.id)}
                <li>{user.id}: {user.name}</li>
            {/each}
        {/if}
    </ul>
    <button onclick={loadUsers}>Load Users</button>
</div>
```

<a name="event-streams"></a>
### الـ event streams (SSE)

يمكن استخدام الدالة `eventStream` لإرجاع استجابة (response) تُرسل بـ streaming من نوع الأحداث المرسلة من الخادم (server-sent events، أو SSE) باستخدام نوع المحتوى `text/event-stream`. تقبل الدالة `eventStream` closure يجب أن [يُنتج (yield)](https://www.php.net/manual/en/language.generators.overview.php) الاستجابات إلى الـ stream كلما أصبحت متاحة:

```php
Route::get('/chat', function () {
    return response()->eventStream(function () {
        $stream = OpenAI::client()->chat()->createStreamed(...);

        foreach ($stream as $response) {
            yield $response->choices[0];
        }
    });
});
```

وإذا أردت تخصيص اسم الحدث (event)، فيمكنك إنتاج نسخة (instance) من الصنف `StreamedEvent`:

```php
use Illuminate\Http\StreamedEvent;

yield new StreamedEvent(
    event: 'update',
    data: $response->choices[0],
);
```

<a name="consuming-event-streams"></a>
#### استهلاك الـ event streams

يمكن استهلاك الـ event streams باستخدام package npm المسمّى `stream` من Laravel، وهو يوفّر API مريحًا للتعامل مع الـ event streams في Laravel. للبدء، ثبّت الـ package `@laravel/stream-react` أو `@laravel/stream-vue` أو `@laravel/stream-svelte`:

```shell tab=React
npm install @laravel/stream-react
```

```shell tab=Vue
npm install @laravel/stream-vue
```

```shell tab=Svelte
npm install @laravel/stream-svelte
```

بعد ذلك، يمكن استخدام `useEventStream` لاستهلاك الـ event stream. بعد تقديم رابط URL الخاص بالـ stream، سيحدّث الـ hook المتغير `message` تلقائيًا بالاستجابة (response) المجمّعة كلما أُرجعت الرسائل من تطبيق Laravel الخاص بك:

```jsx tab=React
import { useEventStream } from "@laravel/stream-react";

function App() {
  const { message } = useEventStream("/chat");

  return <div>{message}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useEventStream } from "@laravel/stream-vue";

const { message } = useEventStream("/chat");
</script>

<template>
  <div>{{ message }}</div>
</template>
```

```svelte tab=Svelte
<script>
import { useEventStream } from "@laravel/stream-svelte";

const eventStream = useEventStream("/chat");
</script>

<div>{$eventStream.message}</div>
```

الوسيط (argument) الثاني الذي يُمرَّر إلى `useEventStream` هو كائن (object) خيارات يمكنك استخدامه لتخصيص سلوك استهلاك الـ stream. وفيما يلي القيم الافتراضية لهذا الكائن:

```jsx tab=React
import { useEventStream } from "@laravel/stream-react";

function App() {
  const { message } = useEventStream("/stream", {
    eventName: "update",
    onMessage: (message) => {
      //
    },
    onError: (error) => {
      //
    },
    onComplete: () => {
      //
    },
    endSignal: "</stream>",
    glue: " ",
  });

  return <div>{message}</div>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { useEventStream } from "@laravel/stream-vue";

const { message } = useEventStream("/chat", {
  eventName: "update",
  onMessage: (message) => {
    // ...
  },
  onError: (error) => {
    // ...
  },
  onComplete: () => {
    // ...
  },
  endSignal: "</stream>",
  glue: " ",
});
</script>
```

```svelte tab=Svelte
<script>
import { useEventStream } from "@laravel/stream-svelte";

const eventStream = useEventStream("/chat", {
    eventName: "update",
    onMessage: (event) => {
        //
    },
    onError: (error) => {
        //
    },
    onComplete: () => {
        //
    },
    endSignal: "</stream>",
    glue: " ",
    replace: false,
});
</script>
```

يمكن أيضًا استهلاك الـ event streams يدويًا عبر كائن [EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) في الـ frontend الخاص بتطبيقك. سترسل الدالة `eventStream` تلقائيًا تحديثًا بالقيمة `</stream>` إلى الـ event stream عند اكتمال الـ stream:

```js
const source = new EventSource('/chat');

source.addEventListener('update', (event) => {
    if (event.data === '</stream>') {
        source.close();

        return;
    }

    console.log(event.data);
});
```

ولتخصيص الحدث (event) الأخير الذي يُرسل إلى الـ event stream، يمكنك تمرير نسخة `StreamedEvent` إلى الوسيط `endStreamWith` في الدالة `eventStream`:

```php
return response()->eventStream(function () {
    // ...
}, endStreamWith: new StreamedEvent(event: 'update', data: '</stream>'));
```

<a name="streamed-downloads"></a>
### التنزيلات بـ streaming

قد ترغب أحيانًا في تحويل الاستجابة (response) النصية لعملية معيّنة إلى استجابة قابلة للتنزيل دون الحاجة إلى كتابة محتوى العملية على القرص. يمكنك استخدام الدالة `streamDownload` في هذه الحالة. تقبل هذه الدالة callback واسم ملف ومصفوفة (array) اختيارية من الـ headers وسائط (argument) لها:

```php
use App\Services\GitHub;

return response()->streamDownload(function () {
    echo GitHub::api('repo')
        ->contents()
        ->readme('laravel', 'laravel')['contents'];
}, 'laravel-readme.md');
```

<a name="response-macros"></a>
## الـ macros الخاصة بالاستجابة

إذا أردت تعريف استجابة (response) مخصصة يمكنك إعادة استخدامها في مجموعة متنوعة من الـ routes والـ controllers في تطبيقك، فيمكنك استخدام الدالة `macro` في الـ facade `Response`. وعادةً يجب استدعاء هذه الدالة من الدالة `boot` في أحد [الـ service providers](/docs/{{version}}/providers) في تطبيقك، مثل الـ service provider `App\Providers\AppServiceProvider`:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Response;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Response::macro('caps', function (string $value) {
            return Response::make(strtoupper($value));
        });
    }
}
```

تقبل الدالة `macro` اسمًا وسيطًا (argument) أول، وclosure وسيطًا ثانيًا. سيُنفَّذ الـ closure الخاص بالـ macro عند استدعاء اسم الـ macro من تنفيذ (implementation) لـ`ResponseFactory` أو من الـ helper `response`:

```php
return response()->caps('foo');
```
