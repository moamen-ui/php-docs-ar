# استجابات HTTP

- [إنشاء الاستجابات](#creating-responses)
    - [إرفاق الترويسات بالاستجابات](#attaching-headers-to-responses)
    - [إرفاق ملفات تعريف الارتباط بالاستجابات](#attaching-cookies-to-responses)
    - [ملفات تعريف الارتباط والتشفير](#cookies-and-encryption)
- [إعادة التوجيه](#redirects)
    - [إعادة التوجيه إلى المسارات المسمّاة](#redirecting-named-routes)
    - [إعادة التوجيه إلى إجراءات المتحكّم](#redirecting-controller-actions)
    - [إعادة التوجيه إلى نطاقات خارجية](#redirecting-external-domains)
    - [إعادة التوجيه مع بيانات الومضة في الجلسة](#redirecting-with-flashed-session-data)
- [أنواع أخرى من الاستجابات](#other-response-types)
    - [استجابات العروض](#view-responses)
    - [استجابات JSON](#json-responses)
    - [استجابات Markdown](#markdown-responses)
    - [تنزيل الملفات](#file-downloads)
    - [استجابات الملفات](#file-responses)
- [الاستجابات المتدفقة](#streamed-responses)
    - [استهلاك الاستجابات المتدفقة](#consuming-streamed-responses)
    - [استجابات JSON المتدفقة](#streamed-json-responses)
    - [تدفقات الأحداث (SSE)](#event-streams)
    - [التنزيلات المتدفقة](#streamed-downloads)
- [ماكرو الاستجابة](#response-macros)

<a name="creating-responses"></a>
## إنشاء الاستجابات

<a name="strings-arrays"></a>
#### السلاسل النصية والمصفوفات

يجب أن يُرجع كل مسار (route) ومتحكّم (controller) استجابة تُرسل إلى متصفح المستخدم. يوفّر Laravel عدة طرق مختلفة لإرجاع الاستجابات. وأبسط استجابة هي إرجاع سلسلة نصية من مسار أو متحكّم. سيحوّل إطار العمل السلسلة النصية تلقائيًا إلى استجابة HTTP كاملة:

```php
Route::get('/', function () {
    return 'Hello World';
});
```

إضافةً إلى إرجاع السلاسل النصية من مساراتك ومتحكّماتك، يمكنك أيضًا إرجاع مصفوفات. سيحوّل إطار العمل المصفوفة تلقائيًا إلى استجابة JSON:

```php
Route::get('/', function () {
    return [1, 2, 3];
});
```

> [!NOTE]
> هل تعلم أنه يمكنك أيضًا إرجاع [مجموعات Eloquent](/docs/{{version}}/eloquent-collections) من مساراتك أو متحكّماتك؟ ستُحوَّل تلقائيًا إلى JSON. جرّب ذلك!

<a name="response-objects"></a>
#### كائنات الاستجابة

عادةً لن تكتفي بإرجاع سلاسل نصية أو مصفوفات بسيطة من إجراءات المسارات. بل ستُرجع نسخًا كاملة من `Illuminate\Http\Response` أو [عروضًا (views)](/docs/{{version}}/views).

يتيح لك إرجاع نسخة `Response` كاملة تخصيص رمز حالة HTTP والترويسات (headers) الخاصة بالاستجابة. ترث نسخة `Response` من الصنف `Symfony\Component\HttpFoundation\Response`، الذي يوفّر مجموعة متنوعة من التوابع لبناء استجابات HTTP:

```php
Route::get('/home', function () {
    return response('Hello World', 200)
        ->header('Content-Type', 'text/plain');
});
```

<a name="eloquent-models-and-collections"></a>
#### نماذج Eloquent ومجموعاتها

يمكنك أيضًا إرجاع نماذج [Eloquent ORM](/docs/{{version}}/eloquent) ومجموعاتها مباشرةً من مساراتك ومتحكّماتك. عندها سيحوّل Laravel النماذج والمجموعات تلقائيًا إلى استجابات JSON مع احترام [السمات المخفية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) في النموذج:

```php
use App\Models\User;

Route::get('/user/{user}', function (User $user) {
    return $user;
});
```

<a name="attaching-headers-to-responses"></a>
### إرفاق الترويسات بالاستجابات

تذكّر أن معظم توابع الاستجابة تدعم تسلسل الاستدعاءات، مما يتيح بناء نسخ الاستجابة بأسلوب سلس (fluent). فعلى سبيل المثال، يمكنك استخدام التابع `header` لإضافة سلسلة من الترويسات إلى الاستجابة قبل إرسالها إلى المستخدم:

```php
return response($content)
    ->header('Content-Type', $type)
    ->header('X-Header-One', 'Header Value')
    ->header('X-Header-Two', 'Header Value');
```

أو يمكنك استخدام التابع `withHeaders` لتحديد مصفوفة من الترويسات تُضاف إلى الاستجابة:

```php
return response($content)
    ->withHeaders([
        'Content-Type' => $type,
        'X-Header-One' => 'Header Value',
        'X-Header-Two' => 'Header Value',
    ]);
```

ويمكنك إزالة ترويسات محددة من استجابة صادرة باستخدام التابع `withoutHeader`:

```php
return response($content)->withoutHeader('X-Debug');

return response($content)->withoutHeader(['X-Debug', 'X-Powered-By']);
```

<a name="cache-control-middleware"></a>
#### البرمجية الوسيطة للتحكم في التخزين المؤقت

يتضمن Laravel برمجية وسيطة (middleware) باسم `cache.headers`، يمكن استخدامها لضبط ترويسة `Cache-Control` بسرعة لمجموعة من المسارات. يجب تقديم التوجيهات (directives) بصيغة «snake case» المكافئة لتوجيه cache-control المقابل، وأن يُفصل بينها بفاصلة منقوطة. وإذا حُدّد `etag` في قائمة التوجيهات، فستُضبط تلقائيًا تجزئة xxh128 لمحتوى الاستجابة بوصفها معرّف ETag:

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
### إرفاق ملفات تعريف الارتباط بالاستجابات

يمكنك إرفاق ملف تعريف ارتباط (cookie) بنسخة `Illuminate\Http\Response` صادرة باستخدام التابع `cookie`. يجب أن تمرّر إلى هذا التابع الاسم والقيمة وعدد الدقائق التي يُعدّ ملف تعريف الارتباط صالحًا خلالها:

```php
return response('Hello World')->cookie(
    'name', 'value', $minutes
);
```

يقبل التابع `cookie` أيضًا بعض الوسائط الإضافية الأقل استخدامًا. وعمومًا، لهذه الوسائط الغرض والمعنى نفسهما اللذان للوسائط التي تُمرَّر إلى التابع الأصلي [setcookie](https://secure.php.net/manual/en/function.setcookie.php) في PHP:

```php
return response('Hello World')->cookie(
    'name', 'value', $minutes, $path, $domain, $secure, $httpOnly
);
```

إذا أردت التأكد من إرسال ملف تعريف ارتباط مع الاستجابة الصادرة ولم تكن لديك نسخة من تلك الاستجابة بعد، فيمكنك استخدام الواجهة الساكنة (facade) المسماة `Cookie` لوضع ملفات تعريف الارتباط في «قائمة انتظار» لتُرفق بالاستجابة عند إرسالها. يقبل التابع `queue` الوسائط اللازمة لإنشاء نسخة ملف تعريف ارتباط. وستُرفق ملفات تعريف الارتباط هذه بالاستجابة الصادرة قبل إرسالها إلى المتصفح:

```php
use Illuminate\Support\Facades\Cookie;

Cookie::queue('name', 'value', $minutes);
```

<a name="generating-cookie-instances"></a>
#### إنشاء نسخ ملفات تعريف الارتباط

إذا أردت إنشاء نسخة `Symfony\Component\HttpFoundation\Cookie` يمكن إرفاقها بنسخة استجابة في وقت لاحق، فيمكنك استخدام الدالة المساعدة العامة `cookie`. لن يُرسل ملف تعريف الارتباط هذا إلى العميل ما لم يُرفق بنسخة استجابة:

```php
$cookie = cookie('name', 'value', $minutes);

return response('Hello World')->cookie($cookie);
```

<a name="expiring-cookies-early"></a>
#### إنهاء صلاحية ملفات تعريف الارتباط مبكرًا

يمكنك إزالة ملف تعريف ارتباط بإنهاء صلاحيته عبر التابع `withoutCookie` أو `withoutCookies` في الاستجابة الصادرة:

```php
return response('Hello World')->withoutCookie('name');

return response('Hello World')->withoutCookies([
    'name',
    'email',
    'preferences',
]);
```

وإذا لم تكن لديك نسخة من الاستجابة الصادرة بعد، فيمكنك استخدام التابع `expire` في الواجهة الساكنة `Cookie` لإنهاء صلاحية ملف تعريف ارتباط:

```php
Cookie::expire('name');
```

<a name="cookies-and-encryption"></a>
### ملفات تعريف الارتباط والتشفير

افتراضيًا، وبفضل البرمجية الوسيطة `Illuminate\Cookie\Middleware\EncryptCookies`، تُشفَّر جميع ملفات تعريف الارتباط التي يولّدها Laravel وتُوقَّع حتى لا يتمكن العميل من تعديلها أو قراءتها. وإذا أردت تعطيل التشفير لمجموعة فرعية من ملفات تعريف الارتباط التي يولّدها تطبيقك، فيمكنك استخدام التابع `encryptCookies` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->encryptCookies(except: [
        'cookie_name',
    ]);
})
```

> [!NOTE]
> عمومًا، يجب ألا يُعطَّل تشفير ملفات تعريف الارتباط أبدًا، لأن ذلك يعرّض ملفات تعريف الارتباط لخطر انكشاف البيانات والتلاعب بها من جهة العميل.

<a name="redirects"></a>
## إعادة التوجيه

استجابات إعادة التوجيه هي نسخ من الصنف `Illuminate\Http\RedirectResponse`، وتحتوي على الترويسات اللازمة لإعادة توجيه المستخدم إلى رابط URL آخر. توجد عدة طرق لإنشاء نسخة `RedirectResponse`. وأبسطها استخدام الدالة المساعدة العامة `redirect`:

```php
Route::get('/dashboard', function () {
    return redirect('/home/dashboard');
});
```

قد ترغب أحيانًا في إعادة المستخدم إلى موقعه السابق، كما يحدث عندما يكون نموذج HTML (form) المُرسَل غير صالح. يمكنك فعل ذلك باستخدام الدالة المساعدة العامة `back`. وبما أن هذه الميزة تستخدم [الجلسة](/docs/{{version}}/session)، فتأكد من أن المسار الذي يستدعي الدالة `back` يستخدم مجموعة البرمجيات الوسيطة `web`:

```php
Route::post('/user/profile', function () {
    // Validate the request...

    return back()->withInput();
});
```

<a name="redirecting-named-routes"></a>
### إعادة التوجيه إلى المسارات المسمّاة

عندما تستدعي الدالة المساعدة `redirect` دون أي معاملات، تُرجع نسخة من `Illuminate\Routing\Redirector`، مما يتيح لك استدعاء أي تابع في نسخة `Redirector`. فعلى سبيل المثال، لإنشاء `RedirectResponse` إلى مسار مسمّى، يمكنك استخدام التابع `route`:

```php
return redirect()->route('login');
```

وإذا كان لمسارك معاملات، فيمكنك تمريرها وسيطًا ثانيًا إلى التابع `route`:

```php
// For a route with the following URI: /profile/{id}

return redirect()->route('profile', ['id' => 1]);
```

<a name="populating-parameters-via-eloquent-models"></a>
#### تعبئة المعاملات عبر نماذج Eloquent

إذا كنت تعيد التوجيه إلى مسار فيه معامل «ID» يُعبَّأ من نموذج Eloquent، فيمكنك تمرير النموذج نفسه، وسيُستخرج المعرّف تلقائيًا:

```php
// For a route with the following URI: /profile/{id}

return redirect()->route('profile', [$user]);
```

وإذا أردت تخصيص القيمة الموضوعة في معامل المسار، فيمكنك تحديد العمود في تعريف معامل المسار (`/profile/{id:slug}`)، أو يمكنك تجاوز (override) التابع `getRouteKey` في نموذج Eloquent:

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
### إعادة التوجيه إلى إجراءات المتحكّم

يمكنك أيضًا إنشاء عمليات إعادة توجيه إلى [إجراءات المتحكّم](/docs/{{version}}/controllers). ولفعل ذلك، مرّر اسم المتحكّم والإجراء إلى التابع `action`:

```php
use App\Http\Controllers\UserController;

return redirect()->action([UserController::class, 'index']);
```

وإذا كان مسار المتحكّم يتطلب معاملات، فيمكنك تمريرها وسيطًا ثانيًا إلى التابع `action`:

```php
return redirect()->action(
    [UserController::class, 'profile'], ['id' => 1]
);
```

<a name="redirecting-external-domains"></a>
### إعادة التوجيه إلى نطاقات خارجية

قد تحتاج أحيانًا إلى إعادة التوجيه إلى نطاق خارج تطبيقك. يمكنك ذلك باستدعاء التابع `away`، الذي ينشئ `RedirectResponse` دون أي ترميز إضافي لرابط URL ودون تحقق من الصحة أو فحص:

```php
return redirect()->away('https://www.google.com');
```

<a name="redirecting-with-flashed-session-data"></a>
### إعادة التوجيه مع بيانات الومضة في الجلسة

غالبًا ما تتم إعادة التوجيه إلى رابط URL جديد و[حفظ بيانات الومضة (flash) في الجلسة](/docs/{{version}}/session#flash-data) في وقت واحد. وعادةً يحدث ذلك بعد تنفيذ إجراء بنجاح، حين تحفظ رسالة نجاح في الجلسة. وللتسهيل، يمكنك إنشاء نسخة `RedirectResponse` وحفظ البيانات في الجلسة في تسلسل استدعاءات سلس واحد:

```php
Route::post('/user/profile', function () {
    // ...

    return redirect('/dashboard')->with('status', 'Profile updated!');
});
```

بعد إعادة توجيه المستخدم، يمكنك عرض الرسالة المحفوظة من [الجلسة](/docs/{{version}}/session). فعلى سبيل المثال، باستخدام [صياغة Blade](/docs/{{version}}/blade):

```blade
@if (session('status'))
    <div class="alert alert-success">
        {{ session('status') }}
    </div>
@endif
```

<a name="redirecting-with-input"></a>
#### إعادة التوجيه مع المدخلات

يمكنك استخدام التابع `withInput` المتوفر في نسخة `RedirectResponse` لحفظ بيانات مدخلات الطلب الحالي في الجلسة قبل إعادة توجيه المستخدم إلى موقع جديد. وعادةً يتم ذلك إذا واجه المستخدم خطأ في التحقق من الصحة. وبعد حفظ المدخلات في الجلسة، يمكنك بسهولة [استرجاعها](/docs/{{version}}/requests#retrieving-old-input) في الطلب التالي لإعادة تعبئة النموذج:

```php
return back()->withInput();
```

<a name="other-response-types"></a>
## أنواع أخرى من الاستجابات

يمكن استخدام الدالة المساعدة `response` لإنشاء أنواع أخرى من نسخ الاستجابة. وعند استدعاء الدالة `response` دون وسائط، تُرجع تنفيذًا (implementation) للـ[عقد (contract)](/docs/{{version}}/contracts) المسمى `Illuminate\Contracts\Routing\ResponseFactory`. يوفّر هذا العقد عدة توابع مفيدة لإنشاء الاستجابات.

<a name="view-responses"></a>
### استجابات العروض

إذا احتجت إلى التحكم في حالة الاستجابة وترويساتها، مع الحاجة أيضًا إلى إرجاع [عرض (view)](/docs/{{version}}/views) بوصفه محتوى الاستجابة، فيجب أن تستخدم التابع `view`:

```php
return response()
    ->view('hello', $data, 200)
    ->header('Content-Type', $type);
```

وبالطبع، إذا لم تكن بحاجة إلى تمرير رمز حالة HTTP مخصص أو ترويسات مخصصة، فيمكنك استخدام الدالة المساعدة العامة `view`.

<a name="json-responses"></a>
### استجابات JSON

يضبط التابع `json` ترويسة `Content-Type` تلقائيًا على `application/json`، ويحوّل المصفوفة المعطاة إلى JSON باستخدام الدالة `json_encode` في PHP:

```php
return response()->json([
    'name' => 'Abigail',
    'state' => 'CA',
]);
```

وإذا أردت إنشاء استجابة JSONP، فيمكنك استخدام التابع `json` مع التابع `withCallback`:

```php
return response()
    ->json(['name' => 'Abigail', 'state' => 'CA'])
    ->withCallback($request->input('callback'));
```

<a name="markdown-responses"></a>
### استجابات Markdown

يمكن استخدام التابع `markdown` لإرجاع محتوى Markdown مع ضبط ترويسة `Content-Type` على `text/markdown`:

```php
return response()->markdown("# Hello\n\nWorld");
```

ويمكنك تمرير رمز حالة HTTP مخصص ومصفوفة من الترويسات الإضافية وسيطين ثانيًا وثالثًا:

```php
return response()->markdown('# Not Found', 404, ['X-Custom-Header' => 'Value']);
```

<a name="file-downloads"></a>
### تنزيل الملفات

يمكن استخدام التابع `download` لإنشاء استجابة تُجبر متصفح المستخدم على تنزيل الملف الموجود في المسار المعطى. يقبل التابع `download` اسم ملف وسيطًا ثانيًا، وهو الذي يحدد اسم الملف الذي يراه المستخدم الذي ينزّله. وأخيرًا، يمكنك تمرير مصفوفة من ترويسات HTTP وسيطًا ثالثًا إلى التابع:

```php
return response()->download($pathToFile);

return response()->download($pathToFile, $name, $headers);
```

> [!WARNING]
> تشترط مكتبة Symfony HttpFoundation، التي تدير تنزيل الملفات، أن يكون اسم الملف المنزَّل بمحارف ASCII.

<a name="file-responses"></a>
### استجابات الملفات

يمكن استخدام التابع `file` لعرض ملف، مثل صورة أو ملف PDF، مباشرةً في متصفح المستخدم بدلًا من بدء التنزيل. يقبل هذا التابع المسار المطلق للملف وسيطًا أول، ومصفوفة من الترويسات وسيطًا ثانيًا:

```php
return response()->file($pathToFile);

return response()->file($pathToFile, $headers);
```

<a name="streamed-responses"></a>
## الاستجابات المتدفقة

بإرسال البيانات إلى العميل فور توليدها (streaming)، يمكنك تقليل استهلاك الذاكرة بدرجة كبيرة وتحسين الأداء، خصوصًا في الاستجابات الكبيرة جدًا. تتيح الاستجابات المتدفقة للعميل أن يبدأ معالجة البيانات قبل أن ينتهي الخادم من إرسالها:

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

وللتسهيل، إذا أرجعت الدالة المغلقة (closure) التي تمررها إلى التابع `stream` كائن [مولّد (Generator)](https://www.php.net/manual/en/language.generators.overview.php)، فسيفرّغ Laravel مخزن الإخراج المؤقت تلقائيًا بين السلاسل النصية التي يُرجعها المولّد، كما سيعطّل التخزين المؤقت للإخراج في Nginx:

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
### استهلاك الاستجابات المتدفقة

يمكن استهلاك الاستجابات المتدفقة باستخدام حزمة npm المسماة `stream` من Laravel، وهي توفّر واجهة برمجية مريحة للتعامل مع استجابات Laravel وتدفقات الأحداث. للبدء، ثبّت الحزمة `@laravel/stream-react` أو `@laravel/stream-vue` أو `@laravel/stream-svelte`:

```shell tab=React
npm install @laravel/stream-react
```

```shell tab=Vue
npm install @laravel/stream-vue
```

```shell tab=Svelte
npm install @laravel/stream-svelte
```

بعد ذلك، يمكن استخدام `useStream` لاستهلاك تدفق الأحداث. بعد تقديم رابط URL الخاص بالتدفق، ستحدّث الدالة (hook) المتغير `data` تلقائيًا بالاستجابة المجمّعة كلما أُرجع محتوى من تطبيق Laravel الخاص بك:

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

عند إرسال بيانات إلى التدفق عبر `send`، يُلغى الاتصال النشط بالتدفق قبل إرسال البيانات الجديدة. وتُرسل جميع الطلبات بوصفها طلبات `POST` بصيغة JSON.

> [!WARNING]
> بما أن الدالة `useStream` ترسل طلب `POST` إلى تطبيقك، فيجب توفير رمز CSRF صالح. وأسهل طريقة لتوفير رمز CSRF هي [تضمينه عبر وسم meta في قسم head من تخطيط تطبيقك](/docs/{{version}}/csrf#csrf-x-csrf-token).

الوسيط الثاني الذي يُمرَّر إلى `useStream` هو كائن خيارات يمكنك استخدامه لتخصيص سلوك استهلاك التدفق. وفيما يلي القيم الافتراضية لهذا الكائن:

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

يُستدعى `onResponse` بعد وصول استجابة أولية ناجحة من التدفق، ويُمرَّر إلى دالة رد النداء (callback) كائن [Response](https://developer.mozilla.org/en-US/docs/Web/API/Response) الخام. ويُستدعى `onData` عند استلام كل جزء من البيانات، ويُمرَّر إليه الجزء الحالي. ويُستدعى `onFinish` عند انتهاء التدفق وعند رمي خطأ أثناء دورة الجلب / القراءة.

افتراضيًا، لا يُرسل طلب إلى التدفق عند التهيئة. ويمكنك تمرير حمولة (payload) أولية إلى التدفق باستخدام الخيار `initialInput`:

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

لإلغاء تدفق يدويًا، يمكنك استخدام الدالة `cancel` التي تُرجعها الدالة (hook):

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

في كل مرة تُستخدم فيها الدالة `useStream`، يُولَّد `id` عشوائي لتعريف التدفق. ويُرسل هذا المعرّف إلى الخادم مع كل طلب في الترويسة `X-STREAM-ID`. وعند استهلاك التدفق نفسه من عدة مكوّنات، يمكنك القراءة من التدفق والكتابة إليه بتقديم `id` خاص بك:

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
### استجابات JSON المتدفقة

إذا احتجت إلى دفق بيانات JSON تدريجيًا، فيمكنك استخدام التابع `streamJson`. هذا التابع مفيد خصوصًا لمجموعات البيانات الكبيرة التي يجب إرسالها إلى المتصفح تدريجيًا بصيغة يسهل على JavaScript تحليلها:

```php
use App\Models\User;

Route::get('/users.json', function () {
    return response()->streamJson([
        'users' => User::cursor(),
    ]);
});
```

الدالة `useJsonStream` مطابقة لـ[الدالة useStream](#consuming-streamed-responses) إلا أنها تحاول تحليل البيانات بوصفها JSON بعد انتهاء التدفق:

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
### تدفقات الأحداث (SSE)

يمكن استخدام التابع `eventStream` لإرجاع استجابة متدفقة من نوع الأحداث المرسلة من الخادم (server-sent events، أو SSE) باستخدام نوع المحتوى `text/event-stream`. يقبل التابع `eventStream` دالة مغلقة يجب أن [تُنتج (yield)](https://www.php.net/manual/en/language.generators.overview.php) الاستجابات إلى التدفق كلما أصبحت متاحة:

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

وإذا أردت تخصيص اسم الحدث، فيمكنك إنتاج (yield) نسخة من الصنف `StreamedEvent`:

```php
use Illuminate\Http\StreamedEvent;

yield new StreamedEvent(
    event: 'update',
    data: $response->choices[0],
);
```

<a name="consuming-event-streams"></a>
#### استهلاك تدفقات الأحداث

يمكن استهلاك تدفقات الأحداث باستخدام حزمة npm المسماة `stream` من Laravel، وهي توفّر واجهة برمجية مريحة للتعامل مع تدفقات الأحداث في Laravel. للبدء، ثبّت الحزمة `@laravel/stream-react` أو `@laravel/stream-vue` أو `@laravel/stream-svelte`:

```shell tab=React
npm install @laravel/stream-react
```

```shell tab=Vue
npm install @laravel/stream-vue
```

```shell tab=Svelte
npm install @laravel/stream-svelte
```

بعد ذلك، يمكن استخدام `useEventStream` لاستهلاك تدفق الأحداث. بعد تقديم رابط URL الخاص بالتدفق، ستحدّث الدالة (hook) المتغير `message` تلقائيًا بالاستجابة المجمّعة كلما أُرجعت الرسائل من تطبيق Laravel الخاص بك:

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

الوسيط الثاني الذي يُمرَّر إلى `useEventStream` هو كائن خيارات يمكنك استخدامه لتخصيص سلوك استهلاك التدفق. وفيما يلي القيم الافتراضية لهذا الكائن:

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

يمكن أيضًا استهلاك تدفقات الأحداث يدويًا عبر كائن [EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) في الواجهة الأمامية لتطبيقك. سيرسل التابع `eventStream` تلقائيًا تحديثًا بالقيمة `</stream>` إلى تدفق الأحداث عند اكتمال التدفق:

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

ولتخصيص الحدث الأخير الذي يُرسل إلى تدفق الأحداث، يمكنك تمرير نسخة `StreamedEvent` إلى الوسيط `endStreamWith` في التابع `eventStream`:

```php
return response()->eventStream(function () {
    // ...
}, endStreamWith: new StreamedEvent(event: 'update', data: '</stream>'));
```

<a name="streamed-downloads"></a>
### التنزيلات المتدفقة

قد ترغب أحيانًا في تحويل الاستجابة النصية لعملية معيّنة إلى استجابة قابلة للتنزيل دون الحاجة إلى كتابة محتوى العملية على القرص. يمكنك استخدام التابع `streamDownload` في هذه الحالة. يقبل هذا التابع دالة رد نداء (callback) واسم ملف ومصفوفة اختيارية من الترويسات وسائط له:

```php
use App\Services\GitHub;

return response()->streamDownload(function () {
    echo GitHub::api('repo')
        ->contents()
        ->readme('laravel', 'laravel')['contents'];
}, 'laravel-readme.md');
```

<a name="response-macros"></a>
## ماكرو الاستجابة

إذا أردت تعريف استجابة مخصصة يمكنك إعادة استخدامها في مجموعة متنوعة من مساراتك ومتحكّماتك، فيمكنك استخدام التابع `macro` في الواجهة الساكنة `Response`. وعادةً يجب استدعاء هذا التابع من التابع `boot` في أحد [مزوّدي الخدمات (service providers)](/docs/{{version}}/providers) في تطبيقك، مثل مزوّد الخدمة `App\Providers\AppServiceProvider`:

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

تقبل الدالة `macro` اسمًا وسيطًا أول ودالة مغلقة وسيطًا ثانيًا. ستُنفَّذ الدالة المغلقة الخاصة بالماكرو (macro) عند استدعاء اسم الماكرو من تنفيذ لـ`ResponseFactory` أو من الدالة المساعدة `response`:

```php
return response()->caps('foo');
```
