# توليد الـ URLs

- [مقدمة](#introduction)
- [الأساسيات](#the-basics)
    - [توليد الـ URLs](#generating-urls)
    - [الوصول إلى الـ URL الحالي](#accessing-the-current-url)
- [الـ URLs الخاصة بالـ named routes](#urls-for-named-routes)
    - [الـ signed URLs](#signed-urls)
- [الـ URLs الخاصة بالـ controller actions](#urls-for-controller-actions)
- [كائنات URI السلسة](#fluent-uri-objects)
- [القيم الافتراضية](#default-values)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel عدة helpers تساعدك على توليد الـ URLs لتطبيقك. تفيد هذه الدوال أساسًا عند بناء الروابط في الـ templates واستجابات (response) الـ API، أو عند توليد استجابات الـ redirect إلى جزء آخر من تطبيقك.

<a name="the-basics"></a>
## الأساسيات

<a name="generating-urls"></a>
### توليد الـ URLs

يمكنك استخدام الـ helper `url` لتوليد أي URLs تريدها لتطبيقك. يستخدم الـ URL المولّد تلقائيًا البروتوكول (HTTP أو HTTPS) والمضيف المأخوذين من الطلب (request) الحالي الذي يعالجه التطبيق:

```php
$post = App\Models\Post::find(1);

echo url("/posts/{$post->id}");

// http://example.com/posts/1
```

لتوليد URL يتضمن معاملات (parameter) الـ query string، يمكنك استخدام الدالة `query`:

```php
echo url()->query('/posts', ['search' => 'Laravel']);

// https://example.com/posts?search=Laravel

echo url()->query('/posts?sort=latest', ['search' => 'Laravel']);

// http://example.com/posts?sort=latest&search=Laravel
```

إذا مررت معاملات الـ query string موجودة أصلًا في المسار (path)، فإن قيمتها الجديدة تستبدل قيمتها الحالية:

```php
echo url()->query('/posts?sort=latest', ['sort' => 'oldest']);

// http://example.com/posts?sort=oldest
```

يمكن أيضًا تمرير مصفوفات (array) من القيم بوصفها معاملات الـ query string. وستُعطى هذه القيم مفاتيحها الصحيحة وتُرمَّز كما ينبغي في الـ URL المولّد:

```php
echo $url = url()->query('/posts', ['columns' => ['title', 'body']]);

// http://example.com/posts?columns%5B0%5D=title&columns%5B1%5D=body

echo urldecode($url);

// http://example.com/posts?columns[0]=title&columns[1]=body
```

<a name="accessing-the-current-url"></a>
### الوصول إلى الـ URL الحالي

إذا لم تمرر مسارًا (path) إلى الـ helper `url`، فسيُرجَع نسخة (instance) من `Illuminate\Routing\UrlGenerator`، ما يتيح لك الوصول إلى معلومات عن الـ URL الحالي:

```php
// Get the current URL without the query string...
echo url()->current();

// Get the current URL including the query string...
echo url()->full();
```

يمكن أيضًا الوصول إلى كل من هذه الدوال عبر [الـ facade](/docs/{{version}}/facades) `URL`:

```php
use Illuminate\Support\Facades\URL;

echo URL::current();
```

<a name="accessing-the-previous-url"></a>
#### الوصول إلى الـ URL السابق

من المفيد أحيانًا معرفة الـ URL السابق الذي جاء منه المستخدم. يمكنك الوصول إلى الـ URL السابق عبر الدالتين `previous` و`previousPath` في الـ helper `url`:

```php
// Get the full URL for the previous request...
echo url()->previous();

// Get the path for the previous request...
echo url()->previousPath();
```

أو يمكنك، عبر [الـ session](/docs/{{version}}/session)، الوصول إلى الـ URL السابق بوصفه نسخة (instance) من [كائن URI سلس (fluent)](#fluent-uri-objects):

```php
use Illuminate\Http\Request;

Route::post('/users', function (Request $request) {
    $previousUri = $request->session()->previousUri();

    // ...
});
```

ويمكن أيضًا جلب اسم الـ route الخاص بالـ URL الذي زاره المستخدم سابقًا، وذلك عبر الـ session:

```php
$previousRoute = $request->session()->previousRoute();
```

<a name="urls-for-named-routes"></a>
## الـ URLs الخاصة بالـ named routes

يمكنك استخدام الـ helper `route` لتوليد الـ URLs إلى [الـ named routes](/docs/{{version}}/routing#named-routes). تتيح لك الـ named routes توليد الـ URLs دون التقيّد بالـ URL الفعلي المعرّف في الـ route. لذلك إذا تغيّر الـ URL الخاص بالـ route، فلا تحتاج إلى أي تعديل في استدعاءاتك للدالة `route`. فمثلًا، افترض أن تطبيقك يحتوي على route معرّف على النحو التالي:

```php
Route::get('/post/{post}', function (Post $post) {
    // ...
})->name('post.show');
```

لتوليد URL إلى هذا الـ route، يمكنك استخدام الـ helper `route` هكذا:

```php
echo route('post.show', ['post' => 1]);

// http://example.com/post/1
```

وبالطبع، يمكن استخدام الـ helper `route` أيضًا لتوليد الـ URLs للـ routes ذات المعاملات (parameter) المتعددة:

```php
Route::get('/post/{post}/comment/{comment}', function (Post $post, Comment $comment) {
    // ...
})->name('comment.show');

echo route('comment.show', ['post' => 1, 'comment' => 3]);

// http://example.com/post/1/comment/3
```

أي عناصر إضافية في المصفوفة (array) لا تقابل معاملات تعريف الـ route ستُضاف إلى الـ query string في الـ URL:

```php
echo route('post.show', ['post' => 1, 'search' => 'rocket']);

// http://example.com/post/1?search=rocket
```

<a name="eloquent-models"></a>
#### الـ Eloquent models

كثيرًا ما ستولّد الـ URLs باستخدام مفتاح الـ route (route key) في [الـ Eloquent models](/docs/{{version}}/eloquent)، وهو عادةً المفتاح الأساسي (primary key). لهذا السبب يمكنك تمرير الـ Eloquent models بوصفها قيمًا للمعاملات (parameter)، وسيستخرج الـ helper `route` مفتاح الـ route الخاص بالـ model تلقائيًا:

```php
echo route('post.show', ['post' => $post]);
```

<a name="signed-urls"></a>
### الـ signed URLs

يتيح لك Laravel إنشاء الـ signed URLs إلى الـ named routes بسهولة. تُلحق بالـ query string في هذه الـ URLs قيمة hash «التوقيع» (signature)، ما يسمح لـ Laravel بالتحقق من أن الـ URL لم يُعدَّل منذ إنشائه. الـ signed URLs مفيدة خصوصًا للـ routes المتاحة للعموم والتي تحتاج مع ذلك إلى طبقة حماية من التلاعب بالـ URL.

فمثلًا، يمكنك استخدام الـ signed URLs لتنفيذ رابط «إلغاء الاشتراك» العام الذي يُرسل بالبريد إلى عملائك. لإنشاء signed URL إلى named route، استخدم الدالة `signedRoute` في الـ facade `URL`:

```php
use Illuminate\Support\Facades\URL;

return URL::signedRoute('unsubscribe', ['user' => 1]);
```

يمكنك استبعاد النطاق (domain) من hash الـ signed URL بتمرير الوسيط `absolute` إلى الدالة `signedRoute`:

```php
return URL::signedRoute('unsubscribe', ['user' => 1], absolute: false);
```

وإذا أردت توليد URL موقّع مؤقت إلى route ينتهي بعد مدة محددة، فيمكنك استخدام الدالة `temporarySignedRoute`. وعندما يتحقق Laravel من URL موقّع مؤقت إلى route، فإنه يتأكد من أن الطابع الزمني للانتهاء المضمَّن في الـ signed URL لم يحِن بعد:

```php
use Illuminate\Support\Facades\URL;

return URL::temporarySignedRoute(
    'unsubscribe', now()->plus(minutes: 30), ['user' => 1]
);
```

<a name="validating-signed-route-requests"></a>
#### التحقق من طلبات الـ signed routes

للتحقق من أن الطلب (request) الوارد يحمل توقيعًا صالحًا، استدعِ الدالة `hasValidSignature` على نسخة `Illuminate\Http\Request` الواردة:

```php
use Illuminate\Http\Request;

Route::get('/unsubscribe/{user}', function (Request $request) {
    if (! $request->hasValidSignature()) {
        abort(401);
    }

    // ...
})->name('unsubscribe');
```

قد تحتاج أحيانًا إلى السماح للـ frontend الخاص بتطبيقك بإلحاق بيانات بـ signed URL، كما عند تنفيذ الـ pagination من جهة العميل (client). لذلك يمكنك تحديد معاملات (parameter) الـ query string في الطلب التي ينبغي تجاهلها عند التحقق من الـ signed URL باستخدام الدالة `hasValidSignatureWhileIgnoring`. تذكّر أن تجاهل المعاملات يتيح لأي شخص تعديلها في الطلب:

```php
if (! $request->hasValidSignatureWhileIgnoring(['page', 'order'])) {
    abort(401);
}
```

وبدلًا من التحقق من الـ signed URLs عبر نسخة (instance) الطلب الوارد، يمكنك إسناد [الـ middleware](/docs/{{version}}/middleware) `signed` (`Illuminate\Routing\Middleware\ValidateSignature`) إلى الـ route. إذا لم يحمل الطلب الوارد توقيعًا صالحًا، فسيُرجع الـ middleware تلقائيًا استجابة (response) HTTP بالرمز `403`:

```php
Route::post('/unsubscribe/{user}', function (Request $request) {
    // ...
})->name('unsubscribe')->middleware('signed');
```

وإذا كانت الـ signed URLs لا تتضمن النطاق في hash الـ URL، فعليك تمرير الوسيط `relative` إلى الـ middleware:

```php
Route::post('/unsubscribe/{user}', function (Request $request) {
    // ...
})->name('unsubscribe')->middleware('signed:relative');
```

> [!WARNING]
> يغطي التوقيع مسار الـ URL (path) والـ query string فقط. أما أي مدخلات أخرى في الطلب، مثل نموذج HTML أو متن طلب JSON، فليست موقّعة ويمكن للمستخدم تعديلها بحرية. ولأن Laravel يدمج مصادر المدخلات هذه معًا ويعطي متن الطلب الأولوية على الـ query string، فإن جلب المدخلات بأي دالة غير `query`، مثل `input` أو `all` أو خاصية (property) ديناميكية في الطلب، قد يُرجع قيمًا غير موقّعة تتجاوز قيم الـ query string الموقّعة الخاصة بك. لذلك ينبغي لك دائمًا جلب القيم الموقّعة باستخدام الدالة `query`، مثل `$request->query('email')`. ينطبق هذا حتى على طلبات `GET`، لأن طلب `GET` مصوغًا بطريقة خاصة قد يحتوي مع ذلك على متن طلب JSON.

<a name="responding-to-invalid-signed-routes"></a>
#### الاستجابة للـ signed routes غير الصالحة

عندما يزور شخص ما signed URL انتهت صلاحيته، فستظهر له صفحة خطأ عامة لرمز الحالة `403` في HTTP. ومع ذلك يمكنك تخصيص هذا السلوك بتعريف closure مخصص للـ render للاستثناء `InvalidSignatureException` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use Illuminate\Routing\Exceptions\InvalidSignatureException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->render(function (InvalidSignatureException $e) {
        return response()->view('errors.link-expired', status: 403);
    });
})
```

<a name="urls-for-controller-actions"></a>
## الـ URLs الخاصة بالـ controller actions

تولّد الدالة `action` URL للـ controller action المعطى:

```php
use App\Http\Controllers\HomeController;

$url = action([HomeController::class, 'index']);
```

إذا كانت دالة (function) الـ controller تقبل route parameters، فيمكنك تمرير مصفوفة ترابطية (associative array) من الـ route parameters وسيطًا (argument) ثانيًا إلى الدالة:

```php
$url = action([UserController::class, 'profile'], ['id' => 1]);
```

<a name="fluent-uri-objects"></a>
## كائنات URI السلسة

يوفّر الصنف `Uri` في Laravel واجهة سلسة (fluent) ومريحة لإنشاء معرّفات URI والتعامل معها عبر كائنات (object). يغلّف هذا الصنف الوظائف التي يوفرها الـ package League URI الذي يقوم عليه، ويتكامل بسلاسة مع نظام الـ routing في Laravel.

يمكنك إنشاء نسخة (instance) من `Uri` بسهولة باستخدام الدوال (method) الثابتة (static):

```php
use App\Http\Controllers\UserController;
use App\Http\Controllers\InvokableController;
use Illuminate\Support\Uri;

// Generate a URI instance from the given string...
$uri = Uri::of('https://example.com/path');

// Generate URI instances to paths, named routes, or controller actions...
$uri = Uri::to('/dashboard');
$uri = Uri::route('users.show', ['user' => 1]);
$uri = Uri::signedRoute('users.show', ['user' => 1]);
$uri = Uri::temporarySignedRoute('user.index', now()->plus(minutes: 5));
$uri = Uri::action([UserController::class, 'index']);
$uri = Uri::action(InvokableController::class);

// Generate a URI instance from the current request URL...
$uri = $request->uri();

// Generate a URI instance from the previous request URL...
$uri = $request->session()->previousUri();
```

وبعد أن تحصل على نسخة URI، يمكنك تعديلها بتسلسل الاستدعاءات:

```php
$uri = Uri::of('https://example.com')
    ->withScheme('http')
    ->withHost('test.com')
    ->withPort(8000)
    ->withPath('/users')
    ->withQuery(['page' => 2])
    ->withFragment('section-1');
```

لمزيد من المعلومات عن العمل مع كائنات URI السلسة، راجع [توثيق URI](/docs/{{version}}/helpers#uri).

<a name="default-values"></a>
## القيم الافتراضية

في بعض التطبيقات قد ترغب في تحديد قيم افتراضية على مستوى الطلب (request) كله لبعض معاملات (parameter) الـ URLs. فمثلًا، افترض أن كثيرًا من الـ routes لديك تعرّف معاملًا اسمه `{locale}`:

```php
Route::get('/{locale}/posts', function () {
    // ...
})->name('post.index');
```

من المزعج أن تمرر `locale` في كل مرة تستدعي فيها الـ helper `route`. لذلك يمكنك استخدام الدالة `URL::defaults` لتعريف قيمة افتراضية لهذا المعامل تُطبَّق دائمًا خلال الطلب الحالي. وقد يكون من المناسب استدعاء هذه الدالة من [الـ route middleware](/docs/{{version}}/middleware#assigning-middleware-to-routes) كي تتمكن من الوصول إلى الطلب الحالي:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class SetDefaultLocaleForUrls
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        URL::defaults(['locale' => $request->user()->locale]);

        return $next($request);
    }
}
```

وبعد ضبط القيمة الافتراضية للمعامل `locale`، لن تحتاج إلى تمرير قيمته عند توليد الـ URLs عبر الـ helper `route`.

<a name="url-defaults-middleware-priority"></a>
#### القيم الافتراضية للـ URLs وأولوية الـ middleware

قد يتعارض ضبط القيم الافتراضية للـ URLs مع طريقة معالجة Laravel للـ implicit model binding. لذلك ينبغي لك [إعطاء الأولوية للـ middleware](/docs/{{version}}/middleware#sorting-middleware) التي تضبط القيم الافتراضية للـ URLs، بحيث تُنفَّذ قبل الـ middleware `SubstituteBindings` الخاص بـ Laravel. ويمكنك تحقيق ذلك باستخدام الدالة `priority` للـ middleware في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->prependToPriorityList(
        before: \Illuminate\Routing\Middleware\SubstituteBindings::class,
        prepend: \App\Http\Middleware\SetDefaultLocaleForUrls::class,
    );
})
```
