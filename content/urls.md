# توليد الروابط

- [مقدمة](#introduction)
- [الأساسيات](#the-basics)
    - [توليد الروابط](#generating-urls)
    - [الوصول إلى الرابط الحالي](#accessing-the-current-url)
- [روابط المسارات المسمّاة](#urls-for-named-routes)
    - [الروابط الموقّعة (Signed URLs)](#signed-urls)
- [روابط إجراءات المتحكّم](#urls-for-controller-actions)
- [كائنات URI السلسة](#fluent-uri-objects)
- [القيم الافتراضية](#default-values)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel عدة دوال مساعدة تساعدك على توليد روابط URL لتطبيقك. تفيد هذه الدوال أساسًا عند بناء الروابط في القوالب واستجابات API، أو عند توليد استجابات إعادة التوجيه إلى جزء آخر من تطبيقك.

<a name="the-basics"></a>
## الأساسيات

<a name="generating-urls"></a>
### توليد الروابط

يمكنك استخدام الدالة المساعدة `url` لتوليد أي روابط URL تريدها لتطبيقك. يستخدم الرابط المولّد تلقائيًا البروتوكول (HTTP أو HTTPS) والمضيف المأخوذين من الطلب الحالي الذي يعالجه التطبيق:

```php
$post = App\Models\Post::find(1);

echo url("/posts/{$post->id}");

// http://example.com/posts/1
```

لتوليد رابط يتضمن معاملات سلسلة الاستعلام (query string)، يمكنك استخدام التابع `query`:

```php
echo url()->query('/posts', ['search' => 'Laravel']);

// https://example.com/posts?search=Laravel

echo url()->query('/posts?sort=latest', ['search' => 'Laravel']);

// http://example.com/posts?sort=latest&search=Laravel
```

إذا مررت معاملات سلسلة استعلام موجودة أصلًا في المسار (path)، فإن قيمتها الجديدة تستبدل قيمتها الحالية:

```php
echo url()->query('/posts?sort=latest', ['sort' => 'oldest']);

// http://example.com/posts?sort=oldest
```

يمكن أيضًا تمرير مصفوفات من القيم بوصفها معاملات استعلام. وستُعطى هذه القيم مفاتيحها الصحيحة وتُرمَّز كما ينبغي في الرابط المولّد:

```php
echo $url = url()->query('/posts', ['columns' => ['title', 'body']]);

// http://example.com/posts?columns%5B0%5D=title&columns%5B1%5D=body

echo urldecode($url);

// http://example.com/posts?columns[0]=title&columns[1]=body
```

<a name="accessing-the-current-url"></a>
### الوصول إلى الرابط الحالي

إذا لم تمرر مسارًا (path) إلى الدالة المساعدة `url`، فسيُرجَع نسخة من `Illuminate\Routing\UrlGenerator`، ما يتيح لك الوصول إلى معلومات عن الرابط الحالي:

```php
// Get the current URL without the query string...
echo url()->current();

// Get the current URL including the query string...
echo url()->full();
```

يمكن أيضًا الوصول إلى كل من هذه التوابع عبر [الواجهة الساكنة (facade)](/docs/{{version}}/facades) المسماة `URL`:

```php
use Illuminate\Support\Facades\URL;

echo URL::current();
```

<a name="accessing-the-previous-url"></a>
#### الوصول إلى الرابط السابق

من المفيد أحيانًا معرفة الرابط السابق الذي جاء منه المستخدم. يمكنك الوصول إلى الرابط السابق عبر التابعين `previous` و`previousPath` في الدالة المساعدة `url`:

```php
// Get the full URL for the previous request...
echo url()->previous();

// Get the path for the previous request...
echo url()->previousPath();
```

أو يمكنك، عبر [الجلسة](/docs/{{version}}/session)، الوصول إلى الرابط السابق بوصفه نسخة من [كائن URI السلس](#fluent-uri-objects):

```php
use Illuminate\Http\Request;

Route::post('/users', function (Request $request) {
    $previousUri = $request->session()->previousUri();

    // ...
});
```

ويمكن أيضًا جلب اسم مسار الرابط الذي زاره المستخدم سابقًا، وذلك عبر الجلسة:

```php
$previousRoute = $request->session()->previousRoute();
```

<a name="urls-for-named-routes"></a>
## روابط المسارات المسمّاة

يمكنك استخدام الدالة المساعدة `route` لتوليد روابط إلى [المسارات المسمّاة](/docs/{{version}}/routing#named-routes). تتيح لك المسارات المسمّاة توليد الروابط دون التقيّد بالرابط الفعلي المعرّف في المسار. لذلك إذا تغيّر رابط المسار، فلا تحتاج إلى أي تعديل في استدعاءاتك للدالة `route`. فمثلًا، افترض أن تطبيقك يحتوي على مسار معرّف على النحو التالي:

```php
Route::get('/post/{post}', function (Post $post) {
    // ...
})->name('post.show');
```

لتوليد رابط إلى هذا المسار، يمكنك استخدام الدالة المساعدة `route` هكذا:

```php
echo route('post.show', ['post' => 1]);

// http://example.com/post/1
```

وبالطبع، يمكن استخدام الدالة المساعدة `route` أيضًا لتوليد روابط للمسارات ذات المعاملات المتعددة:

```php
Route::get('/post/{post}/comment/{comment}', function (Post $post, Comment $comment) {
    // ...
})->name('comment.show');

echo route('comment.show', ['post' => 1, 'comment' => 3]);

// http://example.com/post/1/comment/3
```

أي عناصر إضافية في المصفوفة لا تقابل معاملات تعريف المسار ستُضاف إلى سلسلة الاستعلام في الرابط:

```php
echo route('post.show', ['post' => 1, 'search' => 'rocket']);

// http://example.com/post/1?search=rocket
```

<a name="eloquent-models"></a>
#### نماذج Eloquent

كثيرًا ما ستولّد الروابط باستخدام مفتاح المسار (route key) في نماذج [Eloquent](/docs/{{version}}/eloquent)، وهو عادةً المفتاح الأساسي. لهذا السبب يمكنك تمرير نماذج Eloquent بوصفها قيمًا للمعاملات، وستستخرج الدالة المساعدة `route` مفتاح المسار الخاص بالنموذج تلقائيًا:

```php
echo route('post.show', ['post' => $post]);
```

<a name="signed-urls"></a>
### الروابط الموقّعة (Signed URLs)

يتيح لك Laravel إنشاء روابط «موقّعة» (signed) للمسارات المسمّاة بسهولة. تُلحق بسلسلة الاستعلام في هذه الروابط تجزئة «توقيع» (signature)، ما يسمح لـLaravel بالتحقق من أن الرابط لم يُعدَّل منذ إنشائه. الروابط الموقّعة مفيدة خصوصًا للمسارات المتاحة للعموم والتي تحتاج مع ذلك إلى طبقة حماية من التلاعب بالرابط.

فمثلًا، يمكنك استخدام الروابط الموقّعة لتنفيذ رابط «إلغاء الاشتراك» العام الذي يُرسل بالبريد إلى عملائك. لإنشاء رابط موقّع إلى مسار مسمّى، استخدم التابع `signedRoute` في الواجهة الساكنة `URL`:

```php
use Illuminate\Support\Facades\URL;

return URL::signedRoute('unsubscribe', ['user' => 1]);
```

يمكنك استبعاد النطاق (domain) من تجزئة الرابط الموقّع بتمرير الوسيط `absolute` إلى التابع `signedRoute`:

```php
return URL::signedRoute('unsubscribe', ['user' => 1], absolute: false);
```

وإذا أردت توليد رابط مسار موقّع مؤقت ينتهي بعد مدة محددة، فيمكنك استخدام التابع `temporarySignedRoute`. وعندما يتحقق Laravel من رابط مسار موقّع مؤقت، فإنه يتأكد من أن الطابع الزمني للانتهاء المضمَّن في الرابط الموقّع لم يحِن بعد:

```php
use Illuminate\Support\Facades\URL;

return URL::temporarySignedRoute(
    'unsubscribe', now()->plus(minutes: 30), ['user' => 1]
);
```

<a name="validating-signed-route-requests"></a>
#### التحقق من طلبات المسارات الموقّعة

للتحقق من أن الطلب الوارد يحمل توقيعًا صالحًا، استدعِ التابع `hasValidSignature` على نسخة `Illuminate\Http\Request` الواردة:

```php
use Illuminate\Http\Request;

Route::get('/unsubscribe/{user}', function (Request $request) {
    if (! $request->hasValidSignature()) {
        abort(401);
    }

    // ...
})->name('unsubscribe');
```

قد تحتاج أحيانًا إلى السماح للواجهة الأمامية لتطبيقك بإلحاق بيانات برابط موقّع، كما في التقسيم إلى صفحات من جهة العميل. لذلك يمكنك تحديد معاملات الاستعلام التي ينبغي تجاهلها عند التحقق من الرابط الموقّع باستخدام التابع `hasValidSignatureWhileIgnoring`. تذكّر أن تجاهل المعاملات يتيح لأي شخص تعديلها في الطلب:

```php
if (! $request->hasValidSignatureWhileIgnoring(['page', 'order'])) {
    abort(401);
}
```

وبدلًا من التحقق من الروابط الموقّعة عبر نسخة الطلب الوارد، يمكنك إسناد [البرمجية الوسيطة (middleware)](/docs/{{version}}/middleware) `signed` (`Illuminate\Routing\Middleware\ValidateSignature`) إلى المسار. إذا لم يحمل الطلب الوارد توقيعًا صالحًا، فستُرجع البرمجية الوسيطة تلقائيًا استجابة HTTP بالرمز `403`:

```php
Route::post('/unsubscribe/{user}', function (Request $request) {
    // ...
})->name('unsubscribe')->middleware('signed');
```

وإذا كانت روابطك الموقّعة لا تتضمن النطاق في تجزئة الرابط، فعليك تمرير الوسيط `relative` إلى البرمجية الوسيطة:

```php
Route::post('/unsubscribe/{user}', function (Request $request) {
    // ...
})->name('unsubscribe')->middleware('signed:relative');
```

> [!WARNING]
> يغطي التوقيع مسار الرابط (path) وسلسلة الاستعلام فقط. أما أي مدخلات أخرى في الطلب، مثل نموذج HTML أو متن طلب JSON، فليست موقّعة ويمكن للمستخدم تعديلها بحرية. ولأن Laravel يدمج مصادر المدخلات هذه معًا ويعطي متن الطلب الأولوية على سلسلة الاستعلام، فإن جلب المدخلات بأي تابع غير `query`، مثل `input` أو `all` أو خاصية ديناميكية في الطلب، قد يُرجع قيمًا غير موقّعة تتجاوز قيم سلسلة الاستعلام الموقّعة. لذلك ينبغي لك دائمًا جلب القيم الموقّعة باستخدام التابع `query`، مثل `$request->query('email')`. ينطبق هذا حتى على طلبات `GET`، لأن طلب `GET` مصوغًا بطريقة خاصة قد يحتوي مع ذلك على متن طلب JSON.

<a name="responding-to-invalid-signed-routes"></a>
#### الاستجابة للمسارات الموقّعة غير الصالحة

عندما يزور شخص ما رابطًا موقّعًا انتهت صلاحيته، فستظهر له صفحة خطأ عامة لرمز الحالة `403` في HTTP. ومع ذلك يمكنك تخصيص هذا السلوك بتعريف دالة مغلقة (closure) مخصصة للتصيير («render») للاستثناء `InvalidSignatureException` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use Illuminate\Routing\Exceptions\InvalidSignatureException;

->withExceptions(function (Exceptions $exceptions): void {
    $exceptions->render(function (InvalidSignatureException $e) {
        return response()->view('errors.link-expired', status: 403);
    });
})
```

<a name="urls-for-controller-actions"></a>
## روابط إجراءات المتحكّم

تولّد الدالة `action` رابطًا لإجراء المتحكّم (controller) المعطى:

```php
use App\Http\Controllers\HomeController;

$url = action([HomeController::class, 'index']);
```

إذا كان تابع المتحكّم يقبل معاملات المسار، فيمكنك تمرير مصفوفة ترابطية (associative array) من معاملات المسار وسيطًا ثانيًا إلى الدالة:

```php
$url = action([UserController::class, 'profile'], ['id' => 1]);
```

<a name="fluent-uri-objects"></a>
## كائنات URI السلسة

يوفّر الصنف `Uri` في Laravel واجهة سلسة (fluent) ومريحة لإنشاء معرّفات URI والتعامل معها عبر الكائنات. يغلّف هذا الصنف الوظائف التي توفرها حزمة League URI التي يقوم عليها، ويتكامل بسلاسة مع نظام التوجيه في Laravel.

يمكنك إنشاء نسخة من `Uri` بسهولة باستخدام التوابع الساكنة:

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

في بعض التطبيقات قد ترغب في تحديد قيم افتراضية على مستوى الطلب كله لبعض معاملات الروابط. فمثلًا، افترض أن كثيرًا من مساراتك تعرّف معاملًا اسمه `{locale}`:

```php
Route::get('/{locale}/posts', function () {
    // ...
})->name('post.index');
```

من المزعج أن تمرر `locale` في كل مرة تستدعي فيها الدالة المساعدة `route`. لذلك يمكنك استخدام التابع `URL::defaults` لتعريف قيمة افتراضية لهذا المعامل تُطبَّق دائمًا خلال الطلب الحالي. وقد يكون من المناسب استدعاء هذا التابع من [برمجية وسيطة للمسار](/docs/{{version}}/middleware#assigning-middleware-to-routes) كي تتمكن من الوصول إلى الطلب الحالي:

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

وبعد ضبط القيمة الافتراضية للمعامل `locale`، لن تحتاج إلى تمرير قيمته عند توليد الروابط عبر الدالة المساعدة `route`.

<a name="url-defaults-middleware-priority"></a>
#### القيم الافتراضية للروابط وأولوية البرمجيات الوسيطة

قد يتعارض ضبط القيم الافتراضية للروابط مع طريقة معالجة Laravel لربط النماذج الضمني. لذلك ينبغي لك [إعطاء الأولوية لبرمجياتك الوسيطة](/docs/{{version}}/middleware#sorting-middleware) التي تضبط القيم الافتراضية للروابط، بحيث تُنفَّذ قبل البرمجية الوسيطة `SubstituteBindings` الخاصة بـLaravel. ويمكنك تحقيق ذلك باستخدام التابع `priority` للبرمجيات الوسيطة في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->prependToPriorityList(
        before: \Illuminate\Routing\Middleware\SubstituteBindings::class,
        prepend: \App\Http\Middleware\SetDefaultLocaleForUrls::class,
    );
})
```
