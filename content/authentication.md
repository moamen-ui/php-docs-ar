# المصادقة

- [مقدمة](#introduction)
    - [الـ starter kits](#starter-kits)
    - [اعتبارات قاعدة البيانات](#introduction-database-considerations)
    - [نظرة عامة على المنظومة](#ecosystem-overview)
- [بداية سريعة للمصادقة](#authentication-quickstart)
    - [تثبيت starter kit](#install-a-starter-kit)
    - [جلب المستخدم المصادَق عليه](#retrieving-the-authenticated-user)
    - [حماية الـ routes](#protecting-routes)
    - [الـ throttling لمحاولات تسجيل الدخول](#login-throttling)
- [مصادقة المستخدمين يدويًا](#authenticating-users)
    - [تذكّر المستخدمين](#remembering-users)
    - [طرق مصادقة أخرى](#other-authentication-methods)
- [مصادقة HTTP الأساسية](#http-basic-authentication)
    - [مصادقة HTTP الأساسية عديمة الحالة](#stateless-http-basic-authentication)
- [تسجيل الخروج](#logging-out)
    - [إبطال الـ sessions على الأجهزة الأخرى](#invalidating-sessions-on-other-devices)
- [تأكيد كلمة المرور](#password-confirmation)
    - [الإعدادات](#password-confirmation-configuration)
    - [الـ routing](#password-confirmation-routing)
    - [حماية الـ routes](#password-confirmation-protecting-routes)
- [إضافة guards مخصصة](#adding-custom-guards)
    - [الـ guards الخاصة بالطلبات والقائمة على closure](#closure-request-guards)
- [إضافة user providers مخصصة](#adding-custom-user-providers)
    - [الـ contract الخاص بالـ user provider](#the-user-provider-contract)
    - [الـ contract Authenticatable](#the-authenticatable-contract)
- [إعادة عمل hash لكلمات المرور تلقائيًا](#automatic-password-rehashing)
- [المصادقة الاجتماعية](/docs/{{version}}/socialite)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

توفّر كثير من تطبيقات الويب لمستخدميها طريقة للمصادقة (authentication) مع التطبيق و«تسجيل الدخول». وقد يكون تنفيذ هذه الميزة في تطبيقات الويب أمرًا معقدًا ومحفوفًا بالمخاطر. ولهذا السبب يسعى Laravel إلى منحك الأدوات التي تحتاجها لتنفيذ المصادقة بسرعة وأمان وسهولة.

تتكوّن مرافق المصادقة في Laravel، في جوهرها، من الـ guards والـ providers. تحدّد الـ guards كيفية مصادقة المستخدمين في كل طلب (request). فعلى سبيل المثال، يأتي Laravel مع الـ guard `session` الذي يحافظ على الحالة (state) باستخدام تخزين الـ session والـ cookies.

أما الـ providers فتحدّد كيفية جلب المستخدمين من وسيط التخزين الدائم لديك. يدعم Laravel افتراضيًا جلب المستخدمين باستخدام [Eloquent](/docs/{{version}}/eloquent) والـ query builder الخاص بقاعدة البيانات. ومع ذلك، يمكنك تعريف providers إضافية حسب حاجة تطبيقك.

يقع ملف إعدادات المصادقة الخاص بتطبيقك في `config/auth.php`. ويحتوي هذا الملف على عدة خيارات موثّقة جيدًا لضبط سلوك خدمات المصادقة في Laravel.

> [!NOTE]
> لا ينبغي الخلط بين الـ guards والـ providers من جهة، و«الأدوار» و«الصلاحيات» (permissions) من جهة أخرى. لمعرفة المزيد عن تفويض (authorization) إجراءات المستخدم عبر الصلاحيات، راجع توثيق [التفويض](/docs/{{version}}/authorization).

<a name="starter-kits"></a>
### الـ starter kits

هل تريد البدء بسرعة؟ ثبّت [starter kit لتطبيقات Laravel](/docs/{{version}}/starter-kits) في تطبيق Laravel جديد. وبعد تشغيل الـ migrations لقاعدة بياناتك، انتقل في متصفحك إلى `/register` أو أي URL آخر مسند إلى تطبيقك. ستتكفّل الـ starter kits بتهيئة نظام المصادقة (authentication) كاملًا!

**حتى لو قررت ألّا تستخدم starter kit في تطبيق Laravel النهائي، فإن تثبيت [starter kit](/docs/{{version}}/starter-kits) فرصة رائعة لتتعلم كيف تُنفَّذ جميع وظائف المصادقة في Laravel داخل مشروع Laravel حقيقي.** وبما أن الـ starter kits في Laravel تحتوي على controllers وroutes وviews للمصادقة، يمكنك فحص الشيفرة في هذه الملفات لتتعلم كيف يمكن تنفيذ ميزات المصادقة في Laravel.

<a name="introduction-database-considerations"></a>
### اعتبارات قاعدة البيانات

يتضمن Laravel افتراضيًا [model من Eloquent](/docs/{{version}}/eloquent) باسم `App\Models\User` في المجلد `app/Models`. ويمكن استخدام هذا الـ model مع الـ driver الافتراضي لمصادقة (authentication) Eloquent.

وإذا كان تطبيقك لا يستخدم Eloquent، فيمكنك استخدام الـ provider `database` الخاص بالمصادقة، الذي يعتمد على الـ query builder في Laravel. وإذا كان تطبيقك يستخدم MongoDB، فراجع [توثيق مصادقة المستخدمين في Laravel](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/user-authentication/) الرسمي من MongoDB.

عند بناء الـ schema الخاص بقاعدة البيانات للـ model `App\Models\User`، تأكد من أن طول عمود كلمة المرور 60 محرفًا على الأقل. وبطبيعة الحال، فإن الـ migration الخاص بجدول `users` المضمَّن في تطبيقات Laravel الجديدة ينشئ عمودًا يتجاوز هذا الطول أصلًا.

كذلك، تحقق من أن جدول `users` (أو ما يعادله) يحتوي على عمود `remember_token` نصي يقبل القيمة `null` وبطول 100 محرف. يُستخدم هذا العمود لتخزين token للمستخدمين الذين يختارون خيار «تذكّرني» عند تسجيل الدخول إلى تطبيقك. ومرة أخرى، فإن الـ migration الخاص بجدول `users` الافتراضي المضمَّن في تطبيقات Laravel الجديدة يحتوي على هذا العمود أصلًا.

<a name="ecosystem-overview"></a>
### نظرة عامة على المنظومة

يقدّم Laravel عدة packages متعلقة بالمصادقة (authentication). وقبل المتابعة، سنراجع منظومة المصادقة العامة في Laravel ونوضّح الغرض من كل package.

لنفكّر أولًا في كيفية عمل المصادقة. عند استخدام متصفح ويب، يُدخل المستخدم اسم المستخدم وكلمة المرور عبر نموذج تسجيل الدخول. فإذا كانت بيانات الاعتماد صحيحة، يخزّن التطبيق معلومات عن المستخدم المصادَق عليه في [الـ session](/docs/{{version}}/session) الخاص بالمستخدم. ويحتوي الـ cookie الصادر إلى المتصفح على معرّف الـ session، حتى تتمكن الطلبات (request) اللاحقة إلى التطبيق من ربط المستخدم بالـ session الصحيح. وبعد أن يستلم التطبيق الـ session cookie، يجلب التطبيق بيانات الـ session بحسب معرّفه، ويلاحظ أن معلومات المصادقة مخزّنة في الـ session، ويعدّ المستخدم «مصادَقًا عليه».

وعندما تحتاج خدمة بعيدة إلى المصادقة للوصول إلى الـ API، لا تُستخدم الـ cookies عادةً للمصادقة لعدم وجود متصفح ويب. وبدلًا من ذلك، ترسل الخدمة البعيدة API token إلى الـ API مع كل طلب. ويمكن للتطبيق التحقق (validation) من الـ token الوارد بمقارنته بجدول الـ API tokens الصالحة، ثم «مصادقة» الطلب على أنه نُفّذ بواسطة المستخدم المرتبط بذلك الـ API token.

<a name="laravels-built-in-browser-authentication-services"></a>
#### خدمات مصادقة المتصفح المضمَّنة في Laravel

يتضمن Laravel خدمات المصادقة (authentication) والـ session المضمَّنة، يمكن الوصول إليها عادةً عبر الـ facades `Auth` و`Session`. توفّر هذه الميزات مصادقة قائمة على الـ cookies للطلبات (request) التي تبدأ من متصفحات الويب. وتقدّم دوال (method) تتيح لك التحقق (validation) من بيانات اعتماد المستخدم ومصادقته. إضافةً إلى ذلك، ستخزّن هذه الخدمات تلقائيًا بيانات المصادقة المناسبة في الـ session الخاص بالمستخدم وتُصدر الـ cookie الخاص بالـ session. ويرد في هذا التوثيق شرح كيفية استخدام هذه الخدمات.

**الـ starter kits الخاصة بالتطبيقات**

كما يوضّح هذا التوثيق، يمكنك التعامل مع خدمات المصادقة هذه يدويًا لبناء طبقة المصادقة الخاصة بتطبيقك. ومع ذلك، ولمساعدتك على البدء بسرعة أكبر، أصدرنا [starter kits مجانية](/docs/{{version}}/starter-kits) توفّر هيكلًا متينًا وحديثًا لطبقة المصادقة كاملة.

<a name="laravels-api-authentication-services"></a>
#### خدمات مصادقة API في Laravel

يوفّر Laravel اثنين من الـ packages الاختيارية لمساعدتك في إدارة الـ API tokens ومصادقة (authentication) الطلبات (request) المنفّذة بها: [Passport](/docs/{{version}}/passport) و[Sanctum](/docs/{{version}}/sanctum). لاحظ أن هاتين المكتبتين ومكتبات المصادقة المضمَّنة في Laravel القائمة على الـ cookies ليستا متنافيتين. فهاتان المكتبتان تركّزان أساسًا على مصادقة الـ API tokens، بينما تركّز خدمات المصادقة المضمَّنة على مصادقة المتصفح القائمة على الـ cookies. وستستخدم تطبيقات كثيرة خدمات المصادقة المضمَّنة في Laravel القائمة على الـ cookies مع إحدى الـ packages الخاصة بمصادقة API في Laravel.

**Passport**

Passport هو provider لمصادقة OAuth2، يقدّم مجموعة متنوعة من «أنواع المنح» (grant types) في OAuth2 تتيح لك إصدار أنواع مختلفة من الـ tokens. وهو عمومًا package قوي ومعقد لمصادقة API. غير أن معظم التطبيقات لا تحتاج إلى الميزات المعقدة التي تقدّمها مواصفة OAuth2، والتي قد تربك المستخدمين والمطورين معًا. إضافةً إلى ذلك، طالما احتار المطورون في كيفية مصادقة تطبيقات SPA أو تطبيقات الجوال باستخدام الـ providers الخاصة بمصادقة OAuth2 مثل Passport.

**Sanctum**

استجابةً لتعقيد OAuth2 وارتباك المطورين، شرعنا في بناء package مصادقة أبسط وأكثر انسيابية، قادر على التعامل مع طلبات الويب الخاصة بالتطبيق نفسه (first-party) الصادرة عن متصفح ويب، وكذلك مع طلبات API عبر الـ tokens. وقد تحقق هذا الهدف بإصدار [Laravel Sanctum](/docs/{{version}}/sanctum)، الذي ينبغي عدّه package المصادقة المفضّل والموصى به للتطبيقات التي ستقدّم واجهة مستخدم ويب خاصة بها إضافةً إلى API، أو التي ستعتمد على تطبيق صفحة واحدة (SPA) منفصل عن تطبيق Laravel الذي يعمل بوصفه الـ backend، أو التي تقدّم عميلًا (client) للجوال.

Laravel Sanctum هو package مصادقة هجين للويب وAPI، قادر على إدارة عملية المصادقة بأكملها في تطبيقك. وهذا ممكن لأنه عندما تستقبل التطبيقات المبنية على Sanctum طلبًا، يحدّد Sanctum أولًا ما إذا كان الطلب يتضمن session cookie يشير إلى session مصادَق عليه. ويحقّق Sanctum ذلك باستدعاء خدمات المصادقة المضمَّنة في Laravel التي ناقشناها سابقًا. وإذا لم تكن مصادقة الطلب تتم عبر الـ session cookie، فسيفحص Sanctum الطلب بحثًا عن API token. وإذا وُجد API token، فسيصادق Sanctum الطلب باستخدام ذلك الـ token. لمعرفة المزيد عن هذه العملية، راجع توثيق Sanctum بعنوان [«كيف يعمل»](/docs/{{version}}/sanctum#how-it-works).

<a name="summary-choosing-your-stack"></a>
#### الخلاصة واختيار الـ stack

باختصار، إذا كان تطبيقك سيُستخدم عبر المتصفح وكنت تبني تطبيق Laravel متكاملًا (monolithic)، فسيستخدم تطبيقك خدمات المصادقة (authentication) المضمَّنة في Laravel.

وإذا كان تطبيقك يقدّم API ستستهلكه جهات خارجية، فستختار بين [Passport](/docs/{{version}}/passport) و[Sanctum](/docs/{{version}}/sanctum) لتوفير مصادقة الـ API tokens لتطبيقك. وعمومًا، يُفضَّل استخدام Sanctum متى أمكن، لأنه حل بسيط وكامل لمصادقة API ومصادقة تطبيقات SPA ومصادقة تطبيقات الجوال، ويشمل دعم الـ scopes أو الـ abilities.

وإذا كنت تبني تطبيق صفحة واحدة (SPA) يعتمد على Laravel بوصفه الـ backend، فينبغي أن تستخدم [Laravel Sanctum](/docs/{{version}}/sanctum). وعند استخدام Sanctum، ستحتاج إما إلى [تنفيذ routes المصادقة في الـ backend الخاص بك يدويًا](#authenticating-users)، وإما إلى استخدام [Laravel Fortify](/docs/{{version}}/fortify) خدمة backend للمصادقة بلا واجهة (headless) توفّر routes وcontrollers لميزات مثل التسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها.

ويمكن اختيار Passport عندما يحتاج تطبيقك فعلًا إلى جميع الميزات التي تقدّمها مواصفة OAuth2. وإضافةً إلى ذلك، إذا كنت تبني [خادم (server) MCP](/docs/{{version}}/mcp) سيصل إليه عملاء (client) الذكاء الاصطناعي، فينبغي أن تستخدم Passport، لأن عملاء MCP يتوقعون عادةً [المصادقة باستخدام OAuth](/docs/{{version}}/mcp#oauth).

وإذا أردت البدء بسرعة، فيسعدنا أن نوصي بـ[starter kits التطبيقات الخاصة بنا](/docs/{{version}}/starter-kits) وسيلةً سريعة لبدء تطبيق Laravel جديد يستخدم أصلًا الـ stack المفضّل لدينا للمصادقة، وهو خدمات المصادقة المضمَّنة في Laravel.

<a name="authentication-quickstart"></a>
## بداية سريعة للمصادقة

> [!NOTE]
> يتناول هذا الجزء من التوثيق مصادقة (authentication) المستخدمين عبر [starter kits تطبيقات Laravel](/docs/{{version}}/starter-kits)، التي تتضمن هيكلًا لواجهة المستخدم لمساعدتك على البدء بسرعة. وإذا كنت تريد التكامل مع أنظمة المصادقة في Laravel مباشرةً، فراجع التوثيق الخاص بـ[مصادقة المستخدمين يدويًا](#authenticating-users).

<a name="install-a-starter-kit"></a>
### تثبيت starter kit

أولًا، ينبغي أن [تثبّت starter kit لتطبيقات Laravel](/docs/{{version}}/starter-kits). تقدّم الـ starter kits لدينا نقاط انطلاق مصمَّمة بأناقة لإضافة المصادقة (authentication) إلى تطبيق Laravel الجديد.

<a name="retrieving-the-authenticated-user"></a>
### جلب المستخدم المصادَق عليه

بعد إنشاء تطبيق من starter kit والسماح للمستخدمين بالتسجيل والمصادقة (authentication) مع تطبيقك، ستحتاج غالبًا إلى التعامل مع المستخدم المصادَق عليه حاليًا. وأثناء معالجة طلب (request) وارد، يمكنك الوصول إلى المستخدم المصادَق عليه عبر الدالة `user` في الـ facade `Auth`:

```php
use Illuminate\Support\Facades\Auth;

// Retrieve the currently authenticated user...
$user = Auth::user();

// Retrieve the currently authenticated user's ID...
$id = Auth::id();
```

وبدلًا من ذلك، وبعد مصادقة المستخدم، يمكنك الوصول إليه عبر نسخة (instance) من `Illuminate\Http\Request`. تذكّر أن الأصناف (class) التي يُحدَّد نوعها (type-hint) تُحقن تلقائيًا في دوال (method) الـ controllers. فبتحديد النوع للكائن `Illuminate\Http\Request`، يمكنك الوصول بسهولة إلى المستخدم المصادَق عليه من أي دالة في أي controller في تطبيقك عبر الدالة `user` في الطلب:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class FlightController extends Controller
{
    /**
     * Update the flight information for an existing flight.
     */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        // ...

        return redirect('/flights');
    }
}
```

<a name="determining-if-the-current-user-is-authenticated"></a>
#### معرفة ما إذا كان المستخدم الحالي مصادَقًا عليه

لمعرفة ما إذا كان المستخدم الذي يرسل طلب (request) HTTP الوارد مصادَقًا عليه، يمكنك استخدام الدالة `check` في الـ facade `Auth`. تُرجع هذه الدالة `true` إذا كان المستخدم مصادَقًا عليه:

```php
use Illuminate\Support\Facades\Auth;

if (Auth::check()) {
    // The user is logged in...
}
```

> [!NOTE]
> مع أنه يمكن معرفة ما إذا كان المستخدم مصادَقًا عليه باستخدام الدالة `check`، فإنك ستستخدم عادةً middleware للتحقق من مصادقة (authentication) المستخدم قبل السماح له بالوصول إلى routes / controllers معينة. لمعرفة المزيد، راجع التوثيق الخاص بـ[حماية الـ routes](/docs/{{version}}/authentication#protecting-routes).

<a name="protecting-routes"></a>
### حماية الـ routes

يمكن استخدام [الـ middleware الخاص بالـ routes](/docs/{{version}}/middleware) للسماح للمستخدمين المصادَق عليهم (authentication) فقط بالوصول إلى route معين. يأتي Laravel مع middleware باسم `auth`، وهو [اسم مستعار (alias) للـ middleware](/docs/{{version}}/middleware#middleware-aliases) للصنف `Illuminate\Auth\Middleware\Authenticate`. وبما أن Laravel يعرّف هذا الاسم المستعار داخليًا أصلًا، فكل ما عليك فعله هو إرفاق الـ middleware بتعريف الـ route:

```php
Route::get('/flights', function () {
    // Only authenticated users may access this route...
})->middleware('auth');
```

<a name="redirecting-unauthenticated-users"></a>
#### عمل redirect للمستخدمين غير المصادَق عليهم

عندما يكتشف الـ middleware `auth` مستخدمًا غير مصادَق عليه، فإنه يعمل redirect للمستخدم إلى [الـ named route](/docs/{{version}}/routing#named-routes) `login`. ويمكنك تعديل هذا السلوك باستخدام الدالة `redirectGuestsTo` داخل ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Http\Request;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->redirectGuestsTo('/login');

    // Using a closure...
    $middleware->redirectGuestsTo(fn (Request $request) => route('login'));
})
```

<a name="redirecting-authenticated-users"></a>
#### عمل redirect للمستخدمين المصادَق عليهم

عندما يكتشف الـ middleware `guest` مستخدمًا مصادَقًا عليه، فإنه يعمل redirect للمستخدم إلى الـ named route `dashboard` أو `home`. ويمكنك تعديل هذا السلوك باستخدام الدالة `redirectUsersTo` داخل ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Http\Request;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->redirectUsersTo('/panel');

    // Using a closure...
    $middleware->redirectUsersTo(fn (Request $request) => route('panel'));
})
```

<a name="specifying-a-guard"></a>
#### تحديد guard

عند إرفاق الـ middleware `auth` بـ route، يمكنك أيضًا تحديد الـ guard الذي ينبغي استخدامه لمصادقة (authentication) المستخدم. ويجب أن يطابق الـ guard المحدَّد أحد المفاتيح في مصفوفة `guards` في ملف الإعدادات `auth.php`:

```php
Route::get('/flights', function () {
    // Only authenticated users may access this route...
})->middleware('auth:admin');
```

<a name="login-throttling"></a>
### الـ throttling لمحاولات تسجيل الدخول

إذا كنت تستخدم إحدى [starter kits التطبيقات](/docs/{{version}}/starter-kits) لدينا، فسيُطبَّق الـ rate limiting تلقائيًا على محاولات تسجيل الدخول. وافتراضيًا، لن يتمكن المستخدم من تسجيل الدخول لمدة دقيقة واحدة إذا فشل في تقديم بيانات اعتماد صحيحة بعد عدة محاولات. ويكون الـ throttling خاصًا باسم المستخدم / عنوان بريده الإلكتروني وعنوان IP الخاص به.

> [!NOTE]
> إذا أردت تطبيق الـ rate limiting على routes أخرى في تطبيقك، فراجع [توثيق الـ rate limiting](/docs/{{version}}/routing#rate-limiting).

<a name="authenticating-users"></a>
## مصادقة المستخدمين يدويًا

لست مضطرًا إلى استخدام هيكل المصادقة المضمَّن في [starter kits التطبيقات](/docs/{{version}}/starter-kits) في Laravel. وإذا اخترت عدم استخدامه، فستحتاج إلى إدارة مصادقة (authentication) المستخدمين باستخدام أصناف (class) المصادقة في Laravel مباشرةً. لا تقلق، فالأمر في غاية السهولة!

سنصل إلى خدمات المصادقة في Laravel عبر [الـ facade](/docs/{{version}}/facades) `Auth`، لذا علينا التأكد من استيراده في أعلى الصنف. بعد ذلك، لننظر في الدالة `attempt`. تُستخدم الدالة `attempt` عادةً لمعالجة محاولات المصادقة القادمة من نموذج «تسجيل الدخول» في تطبيقك. وإذا نجحت المصادقة، فينبغي أن تجدّد (regenerate) [الـ session](/docs/{{version}}/session) الخاص بالمستخدم لمنع [تثبيت الـ session (session fixation)](https://en.wikipedia.org/wiki/Session_fixation):

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    /**
     * Handle an authentication attempt.
     */
    public function authenticate(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();

            return redirect()->intended('dashboard');
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }
}
```

تقبل الدالة `attempt` مصفوفة (array) من أزواج المفتاح / القيمة وسيطًا (argument) أول. تُستخدم القيم في المصفوفة للعثور على المستخدم في جدول قاعدة بياناتك. ففي المثال أعلاه، سيُجلب المستخدم بحسب قيمة العمود `email`. وإذا عُثر على المستخدم، فسيُقارن الـ hash الخاص بكلمة المرور المخزَّن في قاعدة البيانات بقيمة `password` الممرَّرة إلى الدالة عبر المصفوفة. ولا ينبغي أن تعمل hash لقيمة `password` القادمة من الطلب (request)، لأن إطار العمل (framework) يعمل hash للقيمة تلقائيًا قبل مقارنتها بالـ hash المخزَّن في قاعدة البيانات. وسيبدأ session مصادَق عليه للمستخدم إذا تطابقت كلمتا المرور بعد عمل hash لهما.

تذكّر أن خدمات المصادقة في Laravel تجلب المستخدمين من قاعدة بياناتك بحسب إعداد الـ provider الخاص بـ guard المصادقة. ففي ملف الإعدادات الافتراضي `config/auth.php`، يُحدَّد الـ user provider الخاص بـ Eloquent ويُوجَّه لاستخدام الـ model `App\Models\User` عند جلب المستخدمين. ويمكنك تغيير هذه القيم في ملف الإعدادات بحسب احتياجات تطبيقك.

تُرجع الدالة `attempt` القيمة `true` إذا نجحت المصادقة، وإلا فتُرجع `false`.

تعمل الدالة `intended` التي يوفّرها الـ redirector في Laravel redirect للمستخدم إلى الـ URL الذي كان يحاول الوصول إليه قبل أن يعترضه الـ middleware الخاص بالمصادقة. ويمكن تمرير URI احتياطي إلى هذه الدالة في حال تعذّر الوصول إلى الوجهة المقصودة.

<a name="specifying-additional-conditions"></a>
#### تحديد شروط إضافية

إذا رغبت، يمكنك أيضًا إضافة شروط query إضافية إلى الـ query الخاص بالمصادقة (authentication)، إلى جانب البريد الإلكتروني وكلمة المرور. ولتحقيق ذلك، يكفي أن نضيف شروط الـ query إلى المصفوفة (array) الممرَّرة إلى الدالة `attempt`. فمثلًا، يمكننا التحقق (validation) من أن المستخدم موسوم بأنه «نشط» (active):

```php
if (Auth::attempt(['email' => $email, 'password' => $password, 'active' => 1])) {
    // Authentication was successful...
}
```

وفي شروط الـ query المعقدة، يمكنك تمرير closure ضمن مصفوفة بيانات الاعتماد. سيُستدعى هذا الـ closure وتُمرَّر إليه نسخة (instance) الـ query، مما يتيح لك تخصيص الـ query بحسب احتياجات تطبيقك:

```php
use Illuminate\Database\Eloquent\Builder;

if (Auth::attempt([
    'email' => $email,
    'password' => $password,
    fn (Builder $query) => $query->has('activeSubscription'),
])) {
    // Authentication was successful...
}
```

> [!NOTE]
> في هذه الأمثلة، `email` ليس خيارًا مطلوبًا، بل هو مجرد مثال. استخدم اسم العمود الذي يقابل «اسم المستخدم» في جدول قاعدة بياناتك.

يمكن استخدام الدالة `attemptWhen`، التي تستقبل closure وسيطًا (argument) ثانيًا، لإجراء فحص أوسع للمستخدم المحتمل قبل مصادقته فعليًا. يستقبل الـ closure المستخدم المحتمل، وينبغي أن يُرجع `true` أو `false` للدلالة على إمكانية مصادقته:

```php
if (Auth::attemptWhen([
    'email' => $email,
    'password' => $password,
], function (User $user) {
    return $user->isNotBanned();
})) {
    // Authentication was successful...
}
```

<a name="accessing-specific-guard-instances"></a>
#### الوصول إلى نسخ محددة من الـ guards

عبر الدالة `guard` في الـ facade `Auth`، يمكنك تحديد نسخة (instance) الـ guard التي تريد استخدامها عند مصادقة (authentication) المستخدم. وهذا يتيح لك إدارة المصادقة لأجزاء منفصلة من تطبيقك باستخدام models قابلة للمصادقة أو جداول مستخدمين منفصلة تمامًا.

ويجب أن يطابق اسم الـ guard الممرَّر إلى الدالة `guard` أحد الـ guards المهيّأة في ملف الإعدادات `auth.php`:

```php
if (Auth::guard('admin')->attempt($credentials)) {
    // ...
}
```

<a name="remembering-users"></a>
### تذكّر المستخدمين

توفّر كثير من تطبيقات الويب خانة اختيار «تذكّرني» في نموذج تسجيل الدخول. وإذا أردت توفير وظيفة «تذكّرني» في تطبيقك، فيمكنك تمرير قيمة منطقية (boolean) وسيطًا (argument) ثانيًا إلى الدالة `attempt`.

عندما تكون هذه القيمة `true`، سيُبقي Laravel المستخدم مصادَقًا عليه إلى أجل غير محدد أو إلى أن يسجّل الخروج يدويًا. ويجب أن يحتوي جدول `users` على العمود النصي `remember_token`، الذي سيُستخدم لتخزين الـ token الخاص بـ«تذكّرني». ويتضمن الـ migration الخاص بجدول `users` المضمَّن في تطبيقات Laravel الجديدة هذا العمود أصلًا:

```php
use Illuminate\Support\Facades\Auth;

if (Auth::attempt(['email' => $email, 'password' => $password], $remember)) {
    // The user is being remembered...
}
```

وإذا كان تطبيقك يوفّر وظيفة «تذكّرني»، فيمكنك استخدام الدالة `viaRemember` لمعرفة ما إذا كان المستخدم المصادَق عليه حاليًا قد صودق عليه عبر الـ cookie الخاص بـ«تذكّرني»:

```php
use Illuminate\Support\Facades\Auth;

if (Auth::viaRemember()) {
    // ...
}
```

<a name="other-authentication-methods"></a>
### طرق مصادقة أخرى

<a name="authenticate-a-user-instance"></a>
#### مصادقة نسخة مستخدم

إذا احتجت إلى تعيين نسخة (instance) مستخدم موجودة بوصفها المستخدم المصادَق عليه حاليًا، فيمكنك تمرير نسخة المستخدم إلى الدالة `login` في الـ facade `Auth`. ويجب أن تكون نسخة المستخدم الممرَّرة تنفيذًا (implementation) [للـ contract](/docs/{{version}}/contracts) `Illuminate\Contracts\Auth\Authenticatable`. والـ model `App\Models\User` المضمَّن في Laravel ينفّذ (implement) هذه الواجهة (interface) أصلًا. وهذه الطريقة في المصادقة (authentication) مفيدة عندما تكون لديك نسخة مستخدم صالحة أصلًا، كما هي الحال مباشرةً بعد تسجيل مستخدم في تطبيقك:

```php
use Illuminate\Support\Facades\Auth;

Auth::login($user);
```

ويمكنك تمرير قيمة منطقية (boolean) وسيطًا (argument) ثانيًا إلى الدالة `login`. تدل هذه القيمة على ما إذا كانت وظيفة «تذكّرني» مطلوبة للـ session المصادَق عليه. تذكّر أن هذا يعني أن الـ session سيبقى مصادَقًا عليه إلى أجل غير محدد أو إلى أن يسجّل المستخدم الخروج من التطبيق يدويًا:

```php
Auth::login($user, $remember = true);
```

وإذا لزم الأمر، يمكنك تحديد guard مصادقة قبل استدعاء الدالة `login`:

```php
Auth::guard('admin')->login($user);
```

<a name="authenticate-a-user-by-id"></a>
#### مصادقة مستخدم بمعرّفه

لمصادقة (authentication) مستخدم باستخدام المفتاح الأساسي (primary key) لسجله في قاعدة البيانات، يمكنك استخدام الدالة `loginUsingId`. تقبل هذه الدالة المفتاح الأساسي للمستخدم الذي تريد مصادقته:

```php
Auth::loginUsingId(1);
```

ويمكنك تمرير قيمة منطقية (boolean) إلى الوسيط `remember` في الدالة `loginUsingId`. تدل هذه القيمة على ما إذا كانت وظيفة «تذكّرني» مطلوبة للـ session المصادَق عليه. تذكّر أن هذا يعني أن الـ session سيبقى مصادَقًا عليه إلى أجل غير محدد أو إلى أن يسجّل المستخدم الخروج من التطبيق يدويًا:

```php
Auth::loginUsingId(1, remember: true);
```

<a name="authenticate-a-user-once"></a>
#### مصادقة مستخدم مرة واحدة

يمكنك استخدام الدالة `once` لمصادقة (authentication) مستخدم مع التطبيق لطلب (request) واحد فقط. ولن تُستخدم أي sessions أو cookies عند استدعاء هذه الدالة، ولن يعمل Laravel dispatch للحدث `Login`:

```php
if (Auth::once($credentials)) {
    // ...
}
```

<a name="http-basic-authentication"></a>
## مصادقة HTTP الأساسية

توفّر [مصادقة HTTP الأساسية (HTTP Basic Authentication)](https://en.wikipedia.org/wiki/Basic_access_authentication) طريقة سريعة لمصادقة مستخدمي تطبيقك دون إعداد صفحة «تسجيل دخول» مخصصة. للبدء، أرفق [الـ middleware](/docs/{{version}}/middleware) `auth.basic` بأحد الـ routes. وهذا الـ middleware مضمَّن في إطار العمل (framework) Laravel، فلا تحتاج إلى تعريفه:

```php
Route::get('/profile', function () {
    // Only authenticated users may access this route...
})->middleware('auth.basic');
```

وبعد إرفاق الـ middleware بالـ route، ستُطلب منك بيانات الاعتماد تلقائيًا عند الوصول إلى الـ route في متصفحك. وافتراضيًا، يفترض الـ middleware `auth.basic` أن العمود `email` في جدول `users` بقاعدة بياناتك هو «اسم المستخدم».

<a name="a-note-on-fastcgi"></a>
#### ملاحظة بشأن FastCGI

إذا كنت تستخدم [PHP FastCGI](https://www.php.net/manual/en/install.fpm.php) مع Apache لتشغيل تطبيق Laravel، فقد لا تعمل مصادقة (authentication) HTTP الأساسية بصورة صحيحة. ولمعالجة هذه المشكلات، يمكنك إضافة الأسطر التالية إلى ملف `.htaccess` الخاص بتطبيقك:

```apache
RewriteCond %{HTTP:Authorization} ^(.+)$
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
```

<a name="stateless-http-basic-authentication"></a>
### مصادقة HTTP الأساسية عديمة الحالة

يمكنك أيضًا استخدام مصادقة (authentication) HTTP الأساسية دون تعيين cookie لمعرّف المستخدم في الـ session. وهذا مفيد خصوصًا إذا اخترت استخدام مصادقة HTTP لمصادقة الطلبات (request) إلى الـ API في تطبيقك. ولتحقيق ذلك، [عرّف middleware](/docs/{{version}}/middleware) يستدعي الدالة `onceBasic`. وإذا لم تُرجع الدالة `onceBasic` أي استجابة (response)، فيمكن متابعة تمرير الطلب داخل التطبيق:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateOnceWithBasicAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        return Auth::onceBasic() ?: $next($request);
    }

}
```

بعد ذلك، أرفق الـ middleware بـ route:

```php
Route::get('/api/user', function () {
    // Only authenticated users may access this route...
})->middleware(AuthenticateOnceWithBasicAuth::class);
```

<a name="logging-out"></a>
## تسجيل الخروج

لتسجيل خروج المستخدمين من تطبيقك يدويًا، يمكنك استخدام الدالة `logout` التي يوفّرها الـ facade `Auth`. سيزيل هذا معلومات المصادقة (authentication) من الـ session الخاص بالمستخدم، فلا تكون الطلبات (request) اللاحقة مصادَقًا عليها.

وإضافةً إلى استدعاء الدالة `logout`، يُوصى بإبطال الـ session الخاص بالمستخدم وتجديد [الـ CSRF token](/docs/{{version}}/csrf) الخاص به. وبعد تسجيل خروج المستخدم، تعمل عادةً redirect للمستخدم إلى جذر تطبيقك:

```php
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

/**
 * Log the user out of the application.
 */
public function logout(Request $request): RedirectResponse
{
    Auth::logout();

    $request->session()->invalidate();

    $request->session()->regenerateToken();

    return redirect('/');
}
```

<a name="invalidating-sessions-on-other-devices"></a>
### إبطال الـ sessions على الأجهزة الأخرى

يوفّر Laravel أيضًا آلية لإبطال الـ sessions النشطة للمستخدم على الأجهزة الأخرى و«تسجيل خروجه» منها، دون إبطال الـ session على جهازه الحالي. وتُستخدم هذه الميزة عادةً عندما يغيّر المستخدم كلمة المرور أو يحدّثها وتريد إبطال الـ sessions على الأجهزة الأخرى مع إبقاء الجهاز الحالي مصادَقًا عليه.

قبل البدء، تأكد من أن الـ middleware `Illuminate\Session\Middleware\AuthenticateSession` مطبَّق على الـ routes التي ينبغي أن تخضع لمصادقة (authentication) الـ session. وعادةً ما ينبغي وضع هذا الـ middleware في تعريف الـ route group ليُطبَّق على غالبية الـ routes في تطبيقك. وافتراضيًا، يمكن إرفاق الـ middleware `AuthenticateSession` بـ route باستخدام [الاسم المستعار (alias) للـ middleware](/docs/{{version}}/middleware#middleware-aliases) `auth.session`:

```php
Route::middleware(['auth', 'auth.session'])->group(function () {
    Route::get('/', function () {
        // ...
    });
});
```

بعد ذلك، يمكنك استخدام الدالة `logoutOtherDevices` التي يوفّرها الـ facade `Auth`. تتطلب هذه الدالة أن يؤكد المستخدم كلمة مروره الحالية، وينبغي أن يقبلها تطبيقك عبر نموذج إدخال:

```php
use Illuminate\Support\Facades\Auth;

Auth::logoutOtherDevices($currentPassword);
```

وعند استدعاء الدالة `logoutOtherDevices`، ستُبطَل الـ sessions الأخرى للمستخدم بالكامل، أي أنه سيُسجَّل خروجه من جميع الـ guards التي صودق عليه عبرها سابقًا.

<a name="password-confirmation"></a>
## تأكيد كلمة المرور

أثناء بناء تطبيقك، قد تكون لديك أحيانًا إجراءات ينبغي أن تتطلب من المستخدم تأكيد كلمة مروره قبل تنفيذها أو قبل عمل redirect له إلى منطقة حساسة في التطبيق. يتضمن Laravel middleware مضمَّنًا يجعل هذه العملية في غاية السهولة. ويتطلب تنفيذ هذه الميزة تعريف اثنين من الـ routes: route لعرض صفحة تطلب من المستخدم تأكيد كلمة مروره، وroute آخر للتأكد من صحة كلمة المرور وعمل redirect للمستخدم إلى وجهته المقصودة.

> [!NOTE]
> يشرح التوثيق التالي كيفية التكامل مع ميزات تأكيد كلمة المرور في Laravel مباشرةً؛ ومع ذلك، إذا أردت البدء بسرعة أكبر، فإن [starter kits تطبيقات Laravel](/docs/{{version}}/starter-kits) تتضمن دعمًا لهذه الميزة!

<a name="password-confirmation-configuration"></a>
### الإعدادات

بعد أن يؤكد المستخدم كلمة مروره، لن يُطلب منه تأكيدها مرة أخرى لمدة ثلاث ساعات. ومع ذلك، يمكنك ضبط المدة قبل أن يُطلب من المستخدم كلمة المرور مجددًا بتغيير قيمة الإعداد `password_timeout` في ملف الإعدادات `config/auth.php` الخاص بتطبيقك.

<a name="password-confirmation-routing"></a>
### الـ routing

<a name="the-password-confirmation-form"></a>
#### نموذج تأكيد كلمة المرور

أولًا، سنعرّف route لعرض صفحة تطلب من المستخدم تأكيد كلمة مروره:

```php
Route::get('/confirm-password', function () {
    return view('auth.confirm-password');
})->middleware('auth')->name('password.confirm');
```

وكما تتوقع، ينبغي أن يحتوي الـ view الذي يُرجعه هذا الـ route على نموذج HTML فيه حقل `password`. كما يمكنك إضافة نص داخل الـ view يوضّح أن المستخدم يدخل منطقة محمية في التطبيق وأن عليه تأكيد كلمة مروره.

<a name="confirming-the-password"></a>
#### تأكيد كلمة المرور

بعد ذلك، سنعرّف route يعالج طلب (request) النموذج القادم من الـ view «تأكيد كلمة المرور». سيكون هذا الـ route مسؤولًا عن التحقق (validation) من كلمة المرور وعمل redirect للمستخدم إلى وجهته المقصودة:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

Route::post('/confirm-password', function (Request $request) {
    if (! Hash::check($request->password, $request->user()->password)) {
        return back()->withErrors([
            'password' => ['The provided password does not match our records.']
        ]);
    }

    $request->session()->passwordConfirmed();

    return redirect()->intended();
})->middleware(['auth', 'throttle:6,1']);
```

قبل المتابعة، لنفحص هذا الـ route بمزيد من التفصيل. أولًا، يُتحقق من أن حقل `password` في الطلب يطابق فعلًا كلمة مرور المستخدم المصادَق عليه. وإذا كانت كلمة المرور صحيحة، فعلينا إبلاغ الـ session في Laravel بأن المستخدم قد أكّد كلمة مروره. ستضع الدالة `passwordConfirmed` طابعًا زمنيًا (timestamp) في الـ session الخاص بالمستخدم، يستخدمه Laravel لمعرفة آخر مرة أكّد فيها المستخدم كلمة مروره. وأخيرًا، يمكننا عمل redirect للمستخدم إلى وجهته المقصودة.

<a name="password-confirmation-protecting-routes"></a>
### حماية الـ routes

ينبغي أن تتأكد من إسناد الـ middleware `password.confirm` إلى أي route ينفّذ إجراءً يتطلب تأكيدًا حديثًا لكلمة المرور. يأتي هذا الـ middleware مع التثبيت الافتراضي لـ Laravel، وسيخزّن تلقائيًا الوجهة المقصودة للمستخدم في الـ session ليعمل Laravel redirect للمستخدم إليها بعد تأكيد كلمة مروره. وبعد تخزين الوجهة المقصودة في الـ session، سيعمل الـ middleware redirect للمستخدم إلى [الـ named route](/docs/{{version}}/routing#named-routes) `password.confirm`:

```php
Route::get('/settings', function () {
    // ...
})->middleware(['password.confirm']);

Route::post('/settings', function () {
    // ...
})->middleware(['password.confirm']);
```

<a name="adding-custom-guards"></a>
## إضافة guards مخصصة

يمكنك تعريف الـ guards الخاصة بك للمصادقة (authentication) باستخدام الدالة `extend` في الـ facade `Auth`. وينبغي أن تضع استدعاء الدالة `extend` داخل [الـ service provider](/docs/{{version}}/providers). وبما أن Laravel يأتي مع `AppServiceProvider` أصلًا، فيمكننا وضع الشيفرة في ذلك الـ provider:

```php
<?php

namespace App\Providers;

use App\Services\Auth\JwtGuard;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    // ...

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Auth::extend('jwt', function (Application $app, string $name, array $config) {
            // Return an instance of Illuminate\Contracts\Auth\Guard...

            return new JwtGuard(Auth::createUserProvider($config['provider']));
        });
    }
}
```

وكما ترى في المثال أعلاه، ينبغي أن يُرجع الـ callback الممرَّر إلى الدالة `extend` تنفيذًا (implementation) للواجهة `Illuminate\Contracts\Auth\Guard`. تحتوي هذه الواجهة (interface) على عدة دوال (method) ستحتاج إلى تنفيذها لتعريف guard مخصص. وبعد تعريف الـ guard المخصص، يمكنك الإشارة إليه في إعداد `guards` في ملف الإعدادات `auth.php`:

```php
'guards' => [
    'api' => [
        'driver' => 'jwt',
        'provider' => 'users',
    ],
],
```

<a name="closure-request-guards"></a>
### الـ guards الخاصة بالطلبات والقائمة على closure

أبسط طريقة لتنفيذ نظام مصادقة (authentication) مخصص قائم على طلبات (request) HTTP هي استخدام الدالة `Auth::viaRequest`. تتيح لك هذه الدالة تعريف عملية المصادقة بسرعة باستخدام closure واحد.

للبدء، استدعِ الدالة `Auth::viaRequest` داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك. تقبل الدالة `viaRequest` اسم الـ driver الخاص بالمصادقة وسيطًا (argument) أول. ويمكن أن يكون هذا الاسم أي سلسلة نصية (string) تصف الـ guard المخصص. أما الوسيط الثاني الممرَّر إلى الدالة فينبغي أن يكون closure يستقبل طلب HTTP الوارد ويُرجع نسخة (instance) مستخدم، أو `null` إذا فشلت المصادقة:

```php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Auth::viaRequest('custom-token', function (Request $request) {
        return User::where('token', (string) $request->token)->first();
    });
}
```

وبعد تعريف الـ driver المخصص للمصادقة، يمكنك إعداده بوصفه driver في إعداد `guards` في ملف الإعدادات `auth.php`:

```php
'guards' => [
    'api' => [
        'driver' => 'custom-token',
    ],
],
```

وأخيرًا، يمكنك الإشارة إلى الـ guard عند إسناد الـ middleware الخاص بالمصادقة إلى route:

```php
Route::middleware('auth:api')->group(function () {
    // ...
});
```

<a name="adding-custom-user-providers"></a>
## إضافة user providers مخصصة

إذا كنت لا تستخدم قاعدة بيانات علائقية تقليدية لتخزين مستخدميك، فستحتاج إلى توسيع Laravel بـ user provider خاص بك للمصادقة (authentication). سنستخدم الدالة `provider` في الـ facade `Auth` لتعريف user provider مخصص. وينبغي أن تُرجع دالة الاستخراج (resolver) الخاصة بالـ user provider تنفيذًا (implementation) للواجهة `Illuminate\Contracts\Auth\UserProvider`:

```php
<?php

namespace App\Providers;

use App\Extensions\MongoUserProvider;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    // ...

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Auth::provider('mongo', function (Application $app, array $config) {
            // Return an instance of Illuminate\Contracts\Auth\UserProvider...

            return new MongoUserProvider($app->make('mongo.connection'));
        });
    }
}
```

وبعد تسجيل الـ provider باستخدام الدالة `provider`، يمكنك الانتقال إلى الـ user provider الجديد في ملف الإعدادات `auth.php`. أولًا، عرّف `provider` يستخدم الـ driver الجديد:

```php
'providers' => [
    'users' => [
        'driver' => 'mongo',
    ],
],
```

وأخيرًا، يمكنك الإشارة إلى هذا الـ provider في إعداد `guards`:

```php
'guards' => [
    'web' => [
        'driver' => 'session',
        'provider' => 'users',
    ],
],
```

<a name="the-user-provider-contract"></a>
### الـ contract الخاص بالـ user provider

تتولى تنفيذات `Illuminate\Contracts\Auth\UserProvider` مسؤولية جلب تنفيذ للواجهة `Illuminate\Contracts\Auth\Authenticatable` من نظام تخزين دائم، مثل MySQL أو MongoDB وغيرهما. وتتيح هاتان الواجهتان لآليات المصادقة (authentication) في Laravel أن تواصل عملها بغضّ النظر عن كيفية تخزين بيانات المستخدم أو نوع الصنف (class) المستخدم لتمثيل المستخدم المصادَق عليه:

لنلقِ نظرة على الـ contract `Illuminate\Contracts\Auth\UserProvider`:

```php
<?php

namespace Illuminate\Contracts\Auth;

interface UserProvider
{
    public function retrieveById($identifier);
    public function retrieveByToken($identifier, $token);
    public function updateRememberToken(Authenticatable $user, $token);
    public function retrieveByCredentials(array $credentials);
    public function validateCredentials(Authenticatable $user, array $credentials);
    public function rehashPasswordIfRequired(Authenticatable $user, array $credentials, bool $force = false);
}
```

تستقبل الدالة `retrieveById` عادةً مفتاحًا يمثّل المستخدم، مثل معرّف يتزايد تلقائيًا من قاعدة بيانات MySQL. وينبغي أن تجلب الدالة تنفيذ `Authenticatable` المطابق للمعرّف وتُرجعه.

وتجلب الدالة `retrieveByToken` مستخدمًا بحسب `$identifier` الفريد الخاص به والـ token الخاص بـ«تذكّرني» `$token`، المخزَّن عادةً في عمود قاعدة بيانات مثل `remember_token`. وكما في الدالة السابقة، ينبغي أن تُرجع هذه الدالة تنفيذ `Authenticatable` الذي له قيمة token مطابقة.

وتحدّث الدالة `updateRememberToken` قيمة `remember_token` في نسخة `$user` بالـ token الجديد `$token`. ويُسند token جديد إلى المستخدمين عند نجاح محاولة مصادقة «تذكّرني» أو عند تسجيل خروج المستخدم.

وتستقبل الدالة `retrieveByCredentials` مصفوفة (array) بيانات الاعتماد الممرَّرة إلى الدالة `Auth::attempt` عند محاولة المصادقة مع التطبيق. وينبغي أن تُجري الدالة بعد ذلك «query» في وسيط التخزين الدائم عن المستخدم المطابق لبيانات الاعتماد تلك. وعادةً ستشغّل هذه الدالة query بشرط «where» يبحث عن سجل مستخدم يطابق «اسم المستخدم» فيه قيمة `$credentials['username']`. وينبغي أن تُرجع الدالة تنفيذًا للواجهة `Authenticatable`. **ينبغي ألا تحاول هذه الدالة إجراء أي تحقق (validation) من كلمة المرور أو مصادقة.**

وينبغي أن تقارن الدالة `validateCredentials` بين `$user` الممرَّر و`$credentials` لمصادقة المستخدم. فمثلًا، ستستخدم هذه الدالة عادةً الدالة `Hash::check` لمقارنة قيمة `$user->getAuthPassword()` بقيمة `$credentials['password']`. وينبغي أن تُرجع هذه الدالة `true` أو `false` للدلالة على صحة كلمة المرور.

وينبغي أن تعيد الدالة `rehashPasswordIfRequired` عمل hash لكلمة مرور `$user` الممرَّر إذا لزم الأمر وكان ذلك مدعومًا. فمثلًا، ستستخدم هذه الدالة عادةً الدالة `Hash::needsRehash` لتحديد ما إذا كانت قيمة `$credentials['password']` تحتاج إلى إعادة عمل hash. وإذا كانت كلمة المرور تحتاج إلى إعادة عمل hash، فينبغي أن تستخدم الدالة `Hash::make` لإعادة عمل hash لها وتحديث سجل المستخدم في وسيط التخزين الدائم.

<a name="the-authenticatable-contract"></a>
### الـ contract Authenticatable

بعد أن استكشفنا كل دالة (method) في `UserProvider`، لنلقِ نظرة على الـ contract `Authenticatable`. تذكّر أن الـ user providers ينبغي أن تُرجع تنفيذات لهذه الواجهة (interface) من الدوال `retrieveById` و`retrieveByToken` و`retrieveByCredentials`:

```php
<?php

namespace Illuminate\Contracts\Auth;

interface Authenticatable
{
    public function getAuthIdentifierName();
    public function getAuthIdentifier();
    public function getAuthPasswordName();
    public function getAuthPassword();
    public function getRememberToken();
    public function setRememberToken($value);
    public function getRememberTokenName();
}
```

هذه الواجهة بسيطة. ينبغي أن تُرجع الدالة `getAuthIdentifierName` اسم عمود «المفتاح الأساسي» (primary key) للمستخدم، وأن تُرجع الدالة `getAuthIdentifier` «المفتاح الأساسي» للمستخدم. وعند استخدام MySQL بوصفه نظام تخزين backend، سيكون هذا على الأرجح المفتاح الأساسي المتزايد تلقائيًا المسند إلى سجل المستخدم. وينبغي أن تُرجع الدالة `getAuthPasswordName` اسم عمود كلمة مرور المستخدم، وأن تُرجع الدالة `getAuthPassword` كلمة مرور المستخدم بعد عمل hash لها.

تتيح هذه الواجهة لنظام المصادقة (authentication) العمل مع أي صنف (class) «مستخدم»، بغضّ النظر عن أداة ORM أو طبقة تجريد التخزين المستخدمة. وافتراضيًا، يتضمن Laravel الصنف `App\Models\User` في المجلد `app/Models`، وهو ينفّذ (implement) هذه الواجهة.

<a name="automatic-password-rehashing"></a>
## إعادة عمل hash لكلمات المرور تلقائيًا

خوارزمية الـ hashing الافتراضية لكلمات المرور في Laravel هي bcrypt. ويمكن ضبط «عامل العمل» (work factor) للـ hashes الناتجة عن bcrypt عبر ملف الإعدادات `config/hashing.php` الخاص بتطبيقك أو عبر متغير البيئة `BCRYPT_ROUNDS`.

وعادةً ينبغي زيادة عامل العمل في bcrypt مع الوقت بزيادة قدرة المعالجة في وحدات CPU / GPU. وإذا زدت عامل العمل في bcrypt لتطبيقك، فسيعيد Laravel عمل hash لكلمات مرور المستخدمين تلقائيًا وبسلاسة عند مصادقتهم (authentication) مع تطبيقك عبر الـ starter kits في Laravel، أو عندما [تصادق المستخدمين يدويًا](#authenticating-users) عبر الدالة `attempt`.

وعادةً لا ينبغي أن تؤثر إعادة عمل hash التلقائية لكلمات المرور في عمل تطبيقك؛ ومع ذلك، يمكنك تعطيل هذا السلوك بنشر ملف إعدادات `hashing`:

```shell
php artisan config:publish hashing
```

وبعد نشر ملف الإعدادات، يمكنك ضبط قيمة الإعداد `rehash_on_login` على `false`:

```php
'rehash_on_login' => false,
```

<a name="events"></a>
## الأحداث

يعمل Laravel dispatch لـ[أحداث (event)](/docs/{{version}}/events) متنوعة أثناء عملية المصادقة (authentication). ويمكنك [تعريف listeners](/docs/{{version}}/events) لأي من الأحداث التالية:

<div class="overflow-auto">

| اسم الحدث                                      |
| ---------------------------------------------- |
| `Illuminate\Auth\Events\Registered`            |
| `Illuminate\Auth\Events\Attempting`            |
| `Illuminate\Auth\Events\Authenticated`         |
| `Illuminate\Auth\Events\Login`                 |
| `Illuminate\Auth\Events\Failed`                |
| `Illuminate\Auth\Events\Validated`             |
| `Illuminate\Auth\Events\Verified`              |
| `Illuminate\Auth\Events\Logout`                |
| `Illuminate\Auth\Events\CurrentDeviceLogout`   |
| `Illuminate\Auth\Events\OtherDeviceLogout`     |
| `Illuminate\Auth\Events\Lockout`               |
| `Illuminate\Auth\Events\PasswordReset`         |
| `Illuminate\Auth\Events\PasswordResetLinkSent` |

</div>
