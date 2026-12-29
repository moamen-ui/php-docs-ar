# المصادقة

- [مقدمة](#introduction)
    - [حزم البداية](#starter-kits)
    - [اعتبارات قاعدة البيانات](#introduction-database-considerations)
    - [نظرة عامة على المنظومة](#ecosystem-overview)
- [بداية سريعة للمصادقة](#authentication-quickstart)
    - [تثبيت حزمة بداية](#install-a-starter-kit)
    - [جلب المستخدم المصادَق عليه](#retrieving-the-authenticated-user)
    - [حماية المسارات](#protecting-routes)
    - [تقييد محاولات تسجيل الدخول](#login-throttling)
- [مصادقة المستخدمين يدويًا](#authenticating-users)
    - [تذكّر المستخدمين](#remembering-users)
    - [طرق مصادقة أخرى](#other-authentication-methods)
- [مصادقة HTTP الأساسية (HTTP Basic)](#http-basic-authentication)
    - [مصادقة HTTP الأساسية عديمة الحالة](#stateless-http-basic-authentication)
- [تسجيل الخروج](#logging-out)
    - [إبطال الجلسات على الأجهزة الأخرى](#invalidating-sessions-on-other-devices)
- [تأكيد كلمة المرور](#password-confirmation)
    - [الإعدادات](#password-confirmation-configuration)
    - [التوجيه](#password-confirmation-routing)
    - [حماية المسارات](#password-confirmation-protecting-routes)
- [إضافة حرّاس مخصصين](#adding-custom-guards)
    - [حرّاس الطلبات بالدوال المغلقة](#closure-request-guards)
- [إضافة مزوّدي مستخدمين مخصصين](#adding-custom-user-providers)
    - [عقد مزوّد المستخدمين](#the-user-provider-contract)
    - [عقد Authenticatable](#the-authenticatable-contract)
- [إعادة تجزئة كلمات المرور تلقائيًا](#automatic-password-rehashing)
- [المصادقة الاجتماعية](/docs/{{version}}/socialite)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

توفّر كثير من تطبيقات الويب لمستخدميها طريقة للمصادقة (authentication) مع التطبيق و«تسجيل الدخول». وقد يكون تنفيذ هذه الميزة في تطبيقات الويب أمرًا معقدًا ومحفوفًا بالمخاطر. ولهذا السبب يسعى Laravel إلى منحك الأدوات التي تحتاجها لتنفيذ المصادقة بسرعة وأمان وسهولة.

تتكوّن مرافق المصادقة في Laravel، في جوهرها، من «حرّاس» (guards) و«مزوّدين» (providers). يحدّد الحرّاس كيفية مصادقة المستخدمين في كل طلب. فعلى سبيل المثال، يأتي Laravel مع حارس `session` الذي يحافظ على الحالة باستخدام تخزين الجلسة وملفات تعريف الارتباط (cookies).

أما المزوّدون فيحدّدون كيفية جلب المستخدمين من وسيط التخزين الدائم لديك. يدعم Laravel افتراضيًا جلب المستخدمين باستخدام [Eloquent](/docs/{{version}}/eloquent) ومنشئ استعلامات قاعدة البيانات (query builder). ومع ذلك، يمكنك تعريف مزوّدين إضافيين حسب حاجة تطبيقك.

يقع ملف إعدادات المصادقة الخاص بتطبيقك في `config/auth.php`. ويحتوي هذا الملف على عدة خيارات موثّقة جيدًا لضبط سلوك خدمات المصادقة في Laravel.

> [!NOTE]
> لا ينبغي الخلط بين الحرّاس والمزوّدين من جهة، و«الأدوار» و«الصلاحيات» من جهة أخرى. لمعرفة المزيد عن تفويض إجراءات المستخدم عبر الصلاحيات، راجع توثيق [التفويض](/docs/{{version}}/authorization).

<a name="starter-kits"></a>
### حزم البداية

هل تريد البدء بسرعة؟ ثبّت [حزمة بداية (starter kit) لتطبيقات Laravel](/docs/{{version}}/starter-kits) في تطبيق Laravel جديد. وبعد تشغيل تهجيرات قاعدة بياناتك، انتقل في متصفحك إلى `/register` أو أي رابط URL آخر مسند إلى تطبيقك. ستتكفّل حزم البداية بتهيئة نظام المصادقة كاملًا!

**حتى لو قررت ألّا تستخدم حزمة بداية في تطبيق Laravel النهائي، فإن تثبيت [حزمة بداية](/docs/{{version}}/starter-kits) فرصة رائعة لتتعلم كيف تُنفَّذ جميع وظائف المصادقة في Laravel داخل مشروع Laravel حقيقي.** وبما أن حزم بداية Laravel تحتوي على متحكّمات (controllers) ومسارات (routes) وعروض (views) للمصادقة، يمكنك فحص الشيفرة في هذه الملفات لتتعلم كيف يمكن تنفيذ ميزات المصادقة في Laravel.

<a name="introduction-database-considerations"></a>
### اعتبارات قاعدة البيانات

يتضمن Laravel افتراضيًا [نموذج Eloquent](/docs/{{version}}/eloquent) باسم `App\Models\User` في المجلد `app/Models`. ويمكن استخدام هذا النموذج مع مشغّل (driver) مصادقة Eloquent الافتراضي.

وإذا كان تطبيقك لا يستخدم Eloquent، فيمكنك استخدام مزوّد المصادقة `database` الذي يعتمد على منشئ الاستعلامات في Laravel. وإذا كان تطبيقك يستخدم MongoDB، فراجع [توثيق مصادقة المستخدمين في Laravel](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/user-authentication/) الرسمي من MongoDB.

عند بناء مخطط (schema) قاعدة البيانات للنموذج `App\Models\User`، تأكد من أن طول عمود كلمة المرور 60 محرفًا على الأقل. وبطبيعة الحال، فإن تهجير (migration) جدول `users` المضمَّن في تطبيقات Laravel الجديدة ينشئ عمودًا يتجاوز هذا الطول أصلًا.

كذلك، تحقق من أن جدول `users` (أو ما يعادله) يحتوي على عمود `remember_token` نصي يقبل القيمة `null` وبطول 100 محرف. يُستخدم هذا العمود لتخزين رمز (token) للمستخدمين الذين يختارون خيار «تذكّرني» عند تسجيل الدخول إلى تطبيقك. ومرة أخرى، فإن تهجير جدول `users` الافتراضي المضمَّن في تطبيقات Laravel الجديدة يحتوي على هذا العمود أصلًا.

<a name="ecosystem-overview"></a>
### نظرة عامة على المنظومة

يقدّم Laravel عدة حزم متعلقة بالمصادقة. وقبل المتابعة، سنراجع منظومة المصادقة العامة في Laravel ونوضّح الغرض من كل حزمة.

لنفكّر أولًا في كيفية عمل المصادقة. عند استخدام متصفح ويب، يُدخل المستخدم اسم المستخدم وكلمة المرور عبر نموذج تسجيل الدخول. فإذا كانت بيانات الاعتماد صحيحة، يخزّن التطبيق معلومات عن المستخدم المصادَق عليه في [جلسة](/docs/{{version}}/session) المستخدم. ويحتوي ملف تعريف الارتباط الصادر إلى المتصفح على معرّف الجلسة، حتى تتمكن الطلبات اللاحقة إلى التطبيق من ربط المستخدم بالجلسة الصحيحة. وبعد استقبال ملف تعريف ارتباط الجلسة، يجلب التطبيق بيانات الجلسة بحسب معرّفها، ويلاحظ أن معلومات المصادقة مخزّنة في الجلسة، ويعدّ المستخدم «مصادَقًا عليه».

وعندما تحتاج خدمة بعيدة إلى المصادقة للوصول إلى واجهة API، لا تُستخدم ملفات تعريف الارتباط عادةً للمصادقة لعدم وجود متصفح ويب. وبدلًا من ذلك، ترسل الخدمة البعيدة رمز API إلى واجهة API مع كل طلب. ويمكن للتطبيق التحقق من الرمز الوارد بمقارنته بجدول رموز API الصالحة، ثم «مصادقة» الطلب على أنه نُفّذ بواسطة المستخدم المرتبط برمز API ذاك.

<a name="laravels-built-in-browser-authentication-services"></a>
#### خدمات مصادقة المتصفح المضمَّنة في Laravel

يتضمن Laravel خدمات مصادقة وجلسات مضمَّنة، يمكن الوصول إليها عادةً عبر الواجهتين الساكنتين (facades) `Auth` و`Session`. توفّر هذه الميزات مصادقة قائمة على ملفات تعريف الارتباط للطلبات التي تبدأ من متصفحات الويب. وتقدّم توابع تتيح لك التحقق من بيانات اعتماد المستخدم ومصادقته. إضافةً إلى ذلك، ستخزّن هذه الخدمات تلقائيًا بيانات المصادقة المناسبة في جلسة المستخدم وتُصدر ملف تعريف ارتباط الجلسة. ويرد في هذا التوثيق شرح كيفية استخدام هذه الخدمات.

**حزم بداية التطبيقات**

كما يوضّح هذا التوثيق، يمكنك التعامل مع خدمات المصادقة هذه يدويًا لبناء طبقة المصادقة الخاصة بتطبيقك. ومع ذلك، ولمساعدتك على البدء بسرعة أكبر، أصدرنا [حزم بداية مجانية](/docs/{{version}}/starter-kits) توفّر هيكلًا متينًا وحديثًا لطبقة المصادقة كاملة.

<a name="laravels-api-authentication-services"></a>
#### خدمات مصادقة API في Laravel

يوفّر Laravel حزمتين اختياريتين لمساعدتك في إدارة رموز API ومصادقة الطلبات المنفّذة بها: [Passport](/docs/{{version}}/passport) و[Sanctum](/docs/{{version}}/sanctum). لاحظ أن هاتين المكتبتين ومكتبات المصادقة المضمَّنة في Laravel القائمة على ملفات تعريف الارتباط ليستا متنافيتين. فهاتان المكتبتان تركّزان أساسًا على مصادقة رموز API، بينما تركّز خدمات المصادقة المضمَّنة على مصادقة المتصفح القائمة على ملفات تعريف الارتباط. وستستخدم تطبيقات كثيرة خدمات المصادقة المضمَّنة في Laravel القائمة على ملفات تعريف الارتباط مع إحدى حزم مصادقة API في Laravel.

**Passport**

Passport مزوّد مصادقة OAuth2، يقدّم مجموعة متنوعة من «أنواع المنح» (grant types) في OAuth2 تتيح لك إصدار أنواع مختلفة من الرموز. وهي عمومًا حزمة قوية ومعقدة لمصادقة API. غير أن معظم التطبيقات لا تحتاج إلى الميزات المعقدة التي تقدّمها مواصفة OAuth2، والتي قد تربك المستخدمين والمطورين معًا. إضافةً إلى ذلك، طالما احتار المطورون في كيفية مصادقة تطبيقات الصفحة الواحدة (SPA) أو تطبيقات الجوال باستخدام مزوّدي مصادقة OAuth2 مثل Passport.

**Sanctum**

استجابةً لتعقيد OAuth2 وارتباك المطورين، شرعنا في بناء حزمة مصادقة أبسط وأكثر انسيابية، قادرة على التعامل مع طلبات الويب الخاصة بالتطبيق نفسه (first-party) الصادرة عن متصفح ويب، وكذلك مع طلبات API عبر الرموز. وقد تحقق هذا الهدف بإصدار [Laravel Sanctum](/docs/{{version}}/sanctum)، الذي ينبغي عدّه حزمة المصادقة المفضّلة والموصى بها للتطبيقات التي ستقدّم واجهة مستخدم ويب خاصة بها إضافةً إلى API، أو التي ستعتمد على تطبيق صفحة واحدة (SPA) منفصل عن تطبيق Laravel الخلفي، أو التي تقدّم عميلًا للجوال.

Laravel Sanctum حزمة مصادقة هجينة للويب وAPI، قادرة على إدارة عملية المصادقة بأكملها في تطبيقك. وهذا ممكن لأنه عندما تستقبل التطبيقات المبنية على Sanctum طلبًا، يحدّد Sanctum أولًا ما إذا كان الطلب يتضمن ملف تعريف ارتباط جلسة يشير إلى جلسة مصادَق عليها. ويحقّق Sanctum ذلك باستدعاء خدمات المصادقة المضمَّنة في Laravel التي ناقشناها سابقًا. وإذا لم تكن مصادقة الطلب تتم عبر ملف تعريف ارتباط الجلسة، فسيفحص Sanctum الطلب بحثًا عن رمز API. وإذا وُجد رمز API، فسيصادق Sanctum الطلب باستخدام ذلك الرمز. لمعرفة المزيد عن هذه العملية، راجع توثيق Sanctum بعنوان [«كيف يعمل»](/docs/{{version}}/sanctum#how-it-works).

<a name="summary-choosing-your-stack"></a>
#### الخلاصة واختيار حزمتك التقنية

باختصار، إذا كان تطبيقك سيُستخدم عبر المتصفح وكنت تبني تطبيق Laravel متكاملًا (monolithic)، فسيستخدم تطبيقك خدمات المصادقة المضمَّنة في Laravel.

وإذا كان تطبيقك يقدّم API ستستهلكه جهات خارجية، فستختار بين [Passport](/docs/{{version}}/passport) و[Sanctum](/docs/{{version}}/sanctum) لتوفير مصادقة رموز API لتطبيقك. وعمومًا، يُفضَّل استخدام Sanctum متى أمكن، لأنه حل بسيط وكامل لمصادقة API ومصادقة تطبيقات SPA ومصادقة تطبيقات الجوال، ويشمل دعم «النطاقات» (scopes) أو «القدرات» (abilities).

وإذا كنت تبني تطبيق صفحة واحدة (SPA) يعتمد على واجهة Laravel خلفية، فينبغي أن تستخدم [Laravel Sanctum](/docs/{{version}}/sanctum). وعند استخدام Sanctum، ستحتاج إما إلى [تنفيذ مسارات المصادقة الخلفية الخاصة بك يدويًا](#authenticating-users)، وإما إلى استخدام [Laravel Fortify](/docs/{{version}}/fortify) خدمةً خلفية للمصادقة بلا واجهة (headless) توفّر مسارات ومتحكّمات لميزات مثل التسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها.

ويمكن اختيار Passport عندما يحتاج تطبيقك فعلًا إلى جميع الميزات التي تقدّمها مواصفة OAuth2. وإضافةً إلى ذلك، إذا كنت تبني [خادم MCP](/docs/{{version}}/mcp) سيصل إليه عملاء الذكاء الاصطناعي، فينبغي أن تستخدم Passport، لأن عملاء MCP يتوقعون عادةً [المصادقة باستخدام OAuth](/docs/{{version}}/mcp#oauth).

وإذا أردت البدء بسرعة، فيسعدنا أن نوصي بـ[حزم بداية التطبيقات لدينا](/docs/{{version}}/starter-kits) وسيلةً سريعة لبدء تطبيق Laravel جديد يستخدم أصلًا حزمة المصادقة التي نفضّلها، وهي خدمات المصادقة المضمَّنة في Laravel.

<a name="authentication-quickstart"></a>
## بداية سريعة للمصادقة

> [!NOTE]
> يتناول هذا الجزء من التوثيق مصادقة المستخدمين عبر [حزم بداية تطبيقات Laravel](/docs/{{version}}/starter-kits)، التي تتضمن هيكلًا لواجهة المستخدم لمساعدتك على البدء بسرعة. وإذا كنت تريد التكامل مع أنظمة المصادقة في Laravel مباشرةً، فراجع التوثيق الخاص بـ[مصادقة المستخدمين يدويًا](#authenticating-users).

<a name="install-a-starter-kit"></a>
### تثبيت حزمة بداية

أولًا، ينبغي أن [تثبّت حزمة بداية لتطبيقات Laravel](/docs/{{version}}/starter-kits). تقدّم حزم البداية لدينا نقاط انطلاق مصمَّمة بأناقة لإضافة المصادقة إلى تطبيق Laravel الجديد.

<a name="retrieving-the-authenticated-user"></a>
### جلب المستخدم المصادَق عليه

بعد إنشاء تطبيق من حزمة بداية والسماح للمستخدمين بالتسجيل والمصادقة مع تطبيقك، ستحتاج غالبًا إلى التعامل مع المستخدم المصادَق عليه حاليًا. وأثناء معالجة طلب وارد، يمكنك الوصول إلى المستخدم المصادَق عليه عبر التابع `user` في الواجهة الساكنة `Auth`:

```php
use Illuminate\Support\Facades\Auth;

// Retrieve the currently authenticated user...
$user = Auth::user();

// Retrieve the currently authenticated user's ID...
$id = Auth::id();
```

وبدلًا من ذلك، وبعد مصادقة المستخدم، يمكنك الوصول إليه عبر نسخة من `Illuminate\Http\Request`. تذكّر أن الأصناف المحدَّدة النوع (type-hinted) تُحقن تلقائيًا في توابع المتحكّمات. فبتحديد نوع الكائن `Illuminate\Http\Request`، يمكنك الوصول بسهولة إلى المستخدم المصادَق عليه من أي تابع متحكّم في تطبيقك عبر التابع `user` في الطلب:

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

لمعرفة ما إذا كان المستخدم الذي يرسل طلب HTTP الوارد مصادَقًا عليه، يمكنك استخدام التابع `check` في الواجهة الساكنة `Auth`. يُرجع هذا التابع `true` إذا كان المستخدم مصادَقًا عليه:

```php
use Illuminate\Support\Facades\Auth;

if (Auth::check()) {
    // The user is logged in...
}
```

> [!NOTE]
> مع أنه يمكن معرفة ما إذا كان المستخدم مصادَقًا عليه باستخدام التابع `check`، فإنك ستستخدم عادةً برمجية وسيطة (middleware) للتحقق من مصادقة المستخدم قبل السماح له بالوصول إلى مسارات / متحكّمات معينة. لمعرفة المزيد، راجع التوثيق الخاص بـ[حماية المسارات](/docs/{{version}}/authentication#protecting-routes).

<a name="protecting-routes"></a>
### حماية المسارات

يمكن استخدام [البرمجيات الوسيطة للمسارات](/docs/{{version}}/middleware) للسماح للمستخدمين المصادَق عليهم فقط بالوصول إلى مسار معين. يأتي Laravel مع برمجية وسيطة `auth`، وهي [اسم مستعار للبرمجية الوسيطة](/docs/{{version}}/middleware#middleware-aliases) للصنف `Illuminate\Auth\Middleware\Authenticate`. وبما أن Laravel يعرّف هذا الاسم المستعار داخليًا أصلًا، فكل ما عليك فعله هو إرفاق البرمجية الوسيطة بتعريف المسار:

```php
Route::get('/flights', function () {
    // Only authenticated users may access this route...
})->middleware('auth');
```

<a name="redirecting-unauthenticated-users"></a>
#### إعادة توجيه المستخدمين غير المصادَق عليهم

عندما تكتشف البرمجية الوسيطة `auth` مستخدمًا غير مصادَق عليه، فإنها تعيد توجيهه إلى [المسار المسمّى](/docs/{{version}}/routing#named-routes) `login`. ويمكنك تعديل هذا السلوك باستخدام التابع `redirectGuestsTo` داخل ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Http\Request;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->redirectGuestsTo('/login');

    // Using a closure...
    $middleware->redirectGuestsTo(fn (Request $request) => route('login'));
})
```

<a name="redirecting-authenticated-users"></a>
#### إعادة توجيه المستخدمين المصادَق عليهم

عندما تكتشف البرمجية الوسيطة `guest` مستخدمًا مصادَقًا عليه، فإنها تعيد توجيهه إلى المسار المسمّى `dashboard` أو `home`. ويمكنك تعديل هذا السلوك باستخدام التابع `redirectUsersTo` داخل ملف `bootstrap/app.php` في تطبيقك:

```php
use Illuminate\Http\Request;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->redirectUsersTo('/panel');

    // Using a closure...
    $middleware->redirectUsersTo(fn (Request $request) => route('panel'));
})
```

<a name="specifying-a-guard"></a>
#### تحديد حارس

عند إرفاق البرمجية الوسيطة `auth` بمسار، يمكنك أيضًا تحديد «الحارس» (guard) الذي ينبغي استخدامه لمصادقة المستخدم. ويجب أن يطابق الحارس المحدَّد أحد المفاتيح في مصفوفة `guards` في ملف الإعدادات `auth.php`:

```php
Route::get('/flights', function () {
    // Only authenticated users may access this route...
})->middleware('auth:admin');
```

<a name="login-throttling"></a>
### تقييد محاولات تسجيل الدخول

إذا كنت تستخدم إحدى [حزم بداية التطبيقات](/docs/{{version}}/starter-kits) لدينا، فسيُطبَّق تحديد المعدل (rate limiting) تلقائيًا على محاولات تسجيل الدخول. وافتراضيًا، لن يتمكن المستخدم من تسجيل الدخول لمدة دقيقة واحدة إذا فشل في تقديم بيانات اعتماد صحيحة بعد عدة محاولات. ويكون التقييد خاصًا باسم المستخدم / عنوان بريده الإلكتروني وعنوان IP الخاص به.

> [!NOTE]
> إذا أردت تحديد معدل الطلبات على مسارات أخرى في تطبيقك، فراجع [توثيق تحديد المعدل](/docs/{{version}}/routing#rate-limiting).

<a name="authenticating-users"></a>
## مصادقة المستخدمين يدويًا

لست مضطرًا إلى استخدام هيكل المصادقة المضمَّن في [حزم بداية التطبيقات](/docs/{{version}}/starter-kits) في Laravel. وإذا اخترت عدم استخدامه، فستحتاج إلى إدارة مصادقة المستخدمين باستخدام أصناف المصادقة في Laravel مباشرةً. لا تقلق، فالأمر في غاية السهولة!

سنصل إلى خدمات المصادقة في Laravel عبر [الواجهة الساكنة](/docs/{{version}}/facades) `Auth`، لذا علينا التأكد من استيرادها في أعلى الصنف. بعد ذلك، لننظر في التابع `attempt`. يُستخدم التابع `attempt` عادةً لمعالجة محاولات المصادقة القادمة من نموذج «تسجيل الدخول» في تطبيقك. وإذا نجحت المصادقة، فينبغي أن تجدّد [جلسة](/docs/{{version}}/session) المستخدم (regenerate) لمنع [تثبيت الجلسة (session fixation)](https://en.wikipedia.org/wiki/Session_fixation):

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

يقبل التابع `attempt` مصفوفة من أزواج المفتاح / القيمة وسيطًا أول. تُستخدم القيم في المصفوفة للعثور على المستخدم في جدول قاعدة بياناتك. ففي المثال أعلاه، سيُجلب المستخدم بحسب قيمة العمود `email`. وإذا عُثر على المستخدم، فستُقارن كلمة المرور المجزّأة (hashed) المخزنة في قاعدة البيانات بقيمة `password` الممرَّرة إلى التابع عبر المصفوفة. ولا ينبغي أن تجزّئ قيمة `password` القادمة من الطلب، لأن إطار العمل يجزّئ القيمة تلقائيًا قبل مقارنتها بكلمة المرور المجزّأة في قاعدة البيانات. وستبدأ جلسة مصادَق عليها للمستخدم إذا تطابقت كلمتا المرور المجزّأتان.

تذكّر أن خدمات المصادقة في Laravel تجلب المستخدمين من قاعدة بياناتك بحسب إعداد «المزوّد» (provider) الخاص بحارس المصادقة. ففي ملف الإعدادات الافتراضي `config/auth.php`، يُحدَّد مزوّد المستخدمين الخاص بـEloquent ويُوجَّه لاستخدام النموذج `App\Models\User` عند جلب المستخدمين. ويمكنك تغيير هذه القيم في ملف الإعدادات بحسب احتياجات تطبيقك.

يُرجع التابع `attempt` القيمة `true` إذا نجحت المصادقة، وإلا فيُرجع `false`.

يعيد التابع `intended` الذي يوفّره معيد التوجيه (redirector) في Laravel توجيه المستخدم إلى رابط URL الذي كان يحاول الوصول إليه قبل أن تعترضه البرمجية الوسيطة للمصادقة. ويمكن تمرير URI احتياطي إلى هذا التابع في حال تعذّر الوصول إلى الوجهة المقصودة.

<a name="specifying-additional-conditions"></a>
#### تحديد شروط إضافية

إذا رغبت، يمكنك أيضًا إضافة شروط استعلام إضافية إلى استعلام المصادقة، إلى جانب البريد الإلكتروني وكلمة المرور. ولتحقيق ذلك، يكفي أن نضيف شروط الاستعلام إلى المصفوفة الممرَّرة إلى التابع `attempt`. فمثلًا، يمكننا التحقق من أن المستخدم موسوم بأنه «نشط» (active):

```php
if (Auth::attempt(['email' => $email, 'password' => $password, 'active' => 1])) {
    // Authentication was successful...
}
```

وفي شروط الاستعلام المعقدة، يمكنك تمرير دالة مغلقة (closure) ضمن مصفوفة بيانات الاعتماد. ستُستدعى هذه الدالة المغلقة وتُمرَّر إليها نسخة الاستعلام، مما يتيح لك تخصيص الاستعلام بحسب احتياجات تطبيقك:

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

يمكن استخدام التابع `attemptWhen`، الذي يستقبل دالة مغلقة وسيطًا ثانيًا، لإجراء فحص أوسع للمستخدم المحتمل قبل مصادقته فعليًا. تستقبل الدالة المغلقة المستخدم المحتمل، وينبغي أن تُرجع `true` أو `false` للدلالة على إمكانية مصادقته:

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
#### الوصول إلى نسخ حرّاس محددة

عبر التابع `guard` في الواجهة الساكنة `Auth`، يمكنك تحديد نسخة الحارس التي تريد استخدامها عند مصادقة المستخدم. وهذا يتيح لك إدارة المصادقة لأجزاء منفصلة من تطبيقك باستخدام نماذج قابلة للمصادقة أو جداول مستخدمين منفصلة تمامًا.

ويجب أن يطابق اسم الحارس الممرَّر إلى التابع `guard` أحد الحرّاس المهيّأة في ملف الإعدادات `auth.php`:

```php
if (Auth::guard('admin')->attempt($credentials)) {
    // ...
}
```

<a name="remembering-users"></a>
### تذكّر المستخدمين

توفّر كثير من تطبيقات الويب خانة اختيار «تذكّرني» في نموذج تسجيل الدخول. وإذا أردت توفير وظيفة «تذكّرني» في تطبيقك، فيمكنك تمرير قيمة منطقية (boolean) وسيطًا ثانيًا إلى التابع `attempt`.

عندما تكون هذه القيمة `true`، سيُبقي Laravel المستخدم مصادَقًا عليه إلى أجل غير محدد أو إلى أن يسجّل الخروج يدويًا. ويجب أن يحتوي جدول `users` على العمود النصي `remember_token`، الذي سيُستخدم لتخزين رمز «تذكّرني». ويتضمن تهجير جدول `users` المضمَّن في تطبيقات Laravel الجديدة هذا العمود أصلًا:

```php
use Illuminate\Support\Facades\Auth;

if (Auth::attempt(['email' => $email, 'password' => $password], $remember)) {
    // The user is being remembered...
}
```

وإذا كان تطبيقك يوفّر وظيفة «تذكّرني»، فيمكنك استخدام التابع `viaRemember` لمعرفة ما إذا كان المستخدم المصادَق عليه حاليًا قد صودق عليه عبر ملف تعريف الارتباط الخاص بـ«تذكّرني»:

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

إذا احتجت إلى تعيين نسخة مستخدم موجودة بوصفها المستخدم المصادَق عليه حاليًا، فيمكنك تمرير نسخة المستخدم إلى التابع `login` في الواجهة الساكنة `Auth`. ويجب أن تكون نسخة المستخدم الممرَّرة تنفيذًا (implementation) [للعقد (contract)](/docs/{{version}}/contracts) `Illuminate\Contracts\Auth\Authenticatable`. والنموذج `App\Models\User` المضمَّن في Laravel ينفّذ هذه الواجهة أصلًا. وهذه الطريقة في المصادقة مفيدة عندما تكون لديك نسخة مستخدم صالحة أصلًا، كما هي الحال مباشرةً بعد تسجيل مستخدم في تطبيقك:

```php
use Illuminate\Support\Facades\Auth;

Auth::login($user);
```

ويمكنك تمرير قيمة منطقية وسيطًا ثانيًا إلى التابع `login`. تدل هذه القيمة على ما إذا كانت وظيفة «تذكّرني» مطلوبة للجلسة المصادَق عليها. تذكّر أن هذا يعني أن الجلسة ستبقى مصادَقًا عليها إلى أجل غير محدد أو إلى أن يسجّل المستخدم الخروج من التطبيق يدويًا:

```php
Auth::login($user, $remember = true);
```

وإذا لزم الأمر، يمكنك تحديد حارس مصادقة قبل استدعاء التابع `login`:

```php
Auth::guard('admin')->login($user);
```

<a name="authenticate-a-user-by-id"></a>
#### مصادقة مستخدم بمعرّفه

لمصادقة مستخدم باستخدام المفتاح الأساسي لسجله في قاعدة البيانات، يمكنك استخدام التابع `loginUsingId`. يقبل هذا التابع المفتاح الأساسي للمستخدم الذي تريد مصادقته:

```php
Auth::loginUsingId(1);
```

ويمكنك تمرير قيمة منطقية إلى الوسيط `remember` في التابع `loginUsingId`. تدل هذه القيمة على ما إذا كانت وظيفة «تذكّرني» مطلوبة للجلسة المصادَق عليها. تذكّر أن هذا يعني أن الجلسة ستبقى مصادَقًا عليها إلى أجل غير محدد أو إلى أن يسجّل المستخدم الخروج من التطبيق يدويًا:

```php
Auth::loginUsingId(1, remember: true);
```

<a name="authenticate-a-user-once"></a>
#### مصادقة مستخدم مرة واحدة

يمكنك استخدام التابع `once` لمصادقة مستخدم مع التطبيق لطلب واحد فقط. ولن تُستخدم أي جلسات أو ملفات تعريف ارتباط عند استدعاء هذا التابع، ولن يُطلَق الحدث `Login`:

```php
if (Auth::once($credentials)) {
    // ...
}
```

<a name="http-basic-authentication"></a>
## مصادقة HTTP الأساسية (HTTP Basic)

توفّر [مصادقة HTTP الأساسية (HTTP Basic Authentication)](https://en.wikipedia.org/wiki/Basic_access_authentication) طريقة سريعة لمصادقة مستخدمي تطبيقك دون إعداد صفحة «تسجيل دخول» مخصصة. للبدء، أرفق [البرمجية الوسيطة](/docs/{{version}}/middleware) `auth.basic` بأحد المسارات. وهذه البرمجية الوسيطة مضمَّنة في إطار عمل Laravel، فلا تحتاج إلى تعريفها:

```php
Route::get('/profile', function () {
    // Only authenticated users may access this route...
})->middleware('auth.basic');
```

وبعد إرفاق البرمجية الوسيطة بالمسار، ستُطلب منك بيانات الاعتماد تلقائيًا عند الوصول إلى المسار في متصفحك. وافتراضيًا، تفترض البرمجية الوسيطة `auth.basic` أن العمود `email` في جدول `users` بقاعدة بياناتك هو «اسم المستخدم».

<a name="a-note-on-fastcgi"></a>
#### ملاحظة بشأن FastCGI

إذا كنت تستخدم [PHP FastCGI](https://www.php.net/manual/en/install.fpm.php) مع Apache لتشغيل تطبيق Laravel، فقد لا تعمل مصادقة HTTP الأساسية بصورة صحيحة. ولمعالجة هذه المشكلات، يمكنك إضافة الأسطر التالية إلى ملف `.htaccess` الخاص بتطبيقك:

```apache
RewriteCond %{HTTP:Authorization} ^(.+)$
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
```

<a name="stateless-http-basic-authentication"></a>
### مصادقة HTTP الأساسية عديمة الحالة

يمكنك أيضًا استخدام مصادقة HTTP الأساسية دون تعيين ملف تعريف ارتباط لمعرّف المستخدم في الجلسة. وهذا مفيد خصوصًا إذا اخترت استخدام مصادقة HTTP لمصادقة الطلبات إلى واجهة API الخاصة بتطبيقك. ولتحقيق ذلك، [عرّف برمجية وسيطة](/docs/{{version}}/middleware) تستدعي التابع `onceBasic`. وإذا لم يُرجع التابع `onceBasic` أي استجابة، فيمكن متابعة تمرير الطلب داخل التطبيق:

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

بعد ذلك، أرفق البرمجية الوسيطة بمسار:

```php
Route::get('/api/user', function () {
    // Only authenticated users may access this route...
})->middleware(AuthenticateOnceWithBasicAuth::class);
```

<a name="logging-out"></a>
## تسجيل الخروج

لتسجيل خروج المستخدمين من تطبيقك يدويًا، يمكنك استخدام التابع `logout` الذي توفّره الواجهة الساكنة `Auth`. سيزيل هذا معلومات المصادقة من جلسة المستخدم، فلا تكون الطلبات اللاحقة مصادَقًا عليها.

وإضافةً إلى استدعاء التابع `logout`، يُوصى بإبطال جلسة المستخدم وتجديد [رمز CSRF](/docs/{{version}}/csrf) الخاص به. وبعد تسجيل خروج المستخدم، تعيد توجيهه عادةً إلى جذر تطبيقك:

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
### إبطال الجلسات على الأجهزة الأخرى

يوفّر Laravel أيضًا آلية لإبطال جلسات المستخدم النشطة على الأجهزة الأخرى و«تسجيل خروجه» منها، دون إبطال الجلسة على جهازه الحالي. وتُستخدم هذه الميزة عادةً عندما يغيّر المستخدم كلمة المرور أو يحدّثها وتريد إبطال الجلسات على الأجهزة الأخرى مع إبقاء الجهاز الحالي مصادَقًا عليه.

قبل البدء، تأكد من أن البرمجية الوسيطة `Illuminate\Session\Middleware\AuthenticateSession` مطبَّقة على المسارات التي ينبغي أن تخضع لمصادقة الجلسة. وعادةً ما ينبغي وضع هذه البرمجية الوسيطة في تعريف مجموعة مسارات (route group) لتُطبَّق على غالبية مسارات تطبيقك. وافتراضيًا، يمكن إرفاق البرمجية الوسيطة `AuthenticateSession` بمسار باستخدام [الاسم المستعار للبرمجية الوسيطة](/docs/{{version}}/middleware#middleware-aliases) `auth.session`:

```php
Route::middleware(['auth', 'auth.session'])->group(function () {
    Route::get('/', function () {
        // ...
    });
});
```

بعد ذلك، يمكنك استخدام التابع `logoutOtherDevices` الذي توفّره الواجهة الساكنة `Auth`. يتطلب هذا التابع أن يؤكد المستخدم كلمة مروره الحالية، وينبغي أن يقبلها تطبيقك عبر نموذج إدخال:

```php
use Illuminate\Support\Facades\Auth;

Auth::logoutOtherDevices($currentPassword);
```

وعند استدعاء التابع `logoutOtherDevices`، ستُبطَل جلسات المستخدم الأخرى بالكامل، أي أنه سيُسجَّل خروجه من جميع الحرّاس الذين صودق عليه عبرهم سابقًا.

<a name="password-confirmation"></a>
## تأكيد كلمة المرور

أثناء بناء تطبيقك، قد تكون لديك أحيانًا إجراءات ينبغي أن تتطلب من المستخدم تأكيد كلمة مروره قبل تنفيذها أو قبل إعادة توجيهه إلى منطقة حساسة في التطبيق. يتضمن Laravel برمجية وسيطة مضمَّنة تجعل هذه العملية في غاية السهولة. ويتطلب تنفيذ هذه الميزة تعريف مسارين: مسار لعرض صفحة تطلب من المستخدم تأكيد كلمة مروره، ومسار آخر للتأكد من صحة كلمة المرور وإعادة توجيه المستخدم إلى وجهته المقصودة.

> [!NOTE]
> يشرح التوثيق التالي كيفية التكامل مع ميزات تأكيد كلمة المرور في Laravel مباشرةً؛ ومع ذلك، إذا أردت البدء بسرعة أكبر، فإن [حزم بداية تطبيقات Laravel](/docs/{{version}}/starter-kits) تتضمن دعمًا لهذه الميزة!

<a name="password-confirmation-configuration"></a>
### الإعدادات

بعد أن يؤكد المستخدم كلمة مروره، لن يُطلب منه تأكيدها مرة أخرى لمدة ثلاث ساعات. ومع ذلك، يمكنك ضبط المدة قبل أن يُطلب من المستخدم كلمة المرور مجددًا بتغيير قيمة الإعداد `password_timeout` في ملف الإعدادات `config/auth.php` الخاص بتطبيقك.

<a name="password-confirmation-routing"></a>
### التوجيه

<a name="the-password-confirmation-form"></a>
#### نموذج تأكيد كلمة المرور

أولًا، سنعرّف مسارًا لعرض صفحة تطلب من المستخدم تأكيد كلمة مروره:

```php
Route::get('/confirm-password', function () {
    return view('auth.confirm-password');
})->middleware('auth')->name('password.confirm');
```

وكما تتوقع، ينبغي أن يحتوي العرض الذي يُرجعه هذا المسار على نموذج HTML فيه حقل `password`. كما يمكنك إضافة نص داخل العرض يوضّح أن المستخدم يدخل منطقة محمية في التطبيق وأن عليه تأكيد كلمة مروره.

<a name="confirming-the-password"></a>
#### تأكيد كلمة المرور

بعد ذلك، سنعرّف مسارًا يعالج طلب النموذج القادم من عرض «تأكيد كلمة المرور». سيكون هذا المسار مسؤولًا عن التحقق من كلمة المرور وإعادة توجيه المستخدم إلى وجهته المقصودة:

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

قبل المتابعة، لنفحص هذا المسار بمزيد من التفصيل. أولًا، يُتحقق من أن حقل `password` في الطلب يطابق فعلًا كلمة مرور المستخدم المصادَق عليه. وإذا كانت كلمة المرور صحيحة، فعلينا إبلاغ جلسة Laravel بأن المستخدم قد أكّد كلمة مروره. سيضع التابع `passwordConfirmed` طابعًا زمنيًا (timestamp) في جلسة المستخدم، يستخدمه Laravel لمعرفة آخر مرة أكّد فيها المستخدم كلمة مروره. وأخيرًا، يمكننا إعادة توجيه المستخدم إلى وجهته المقصودة.

<a name="password-confirmation-protecting-routes"></a>
### حماية المسارات

ينبغي أن تتأكد من إسناد البرمجية الوسيطة `password.confirm` إلى أي مسار ينفّذ إجراءً يتطلب تأكيدًا حديثًا لكلمة المرور. تأتي هذه البرمجية الوسيطة مع التثبيت الافتراضي لـLaravel، وستخزّن تلقائيًا الوجهة المقصودة للمستخدم في الجلسة ليُعاد توجيهه إليها بعد تأكيد كلمة مروره. وبعد تخزين الوجهة المقصودة في الجلسة، ستعيد البرمجية الوسيطة توجيه المستخدم إلى [المسار المسمّى](/docs/{{version}}/routing#named-routes) `password.confirm`:

```php
Route::get('/settings', function () {
    // ...
})->middleware(['password.confirm']);

Route::post('/settings', function () {
    // ...
})->middleware(['password.confirm']);
```

<a name="adding-custom-guards"></a>
## إضافة حرّاس مخصصين

يمكنك تعريف حرّاس المصادقة الخاصين بك باستخدام التابع `extend` في الواجهة الساكنة `Auth`. وينبغي أن تضع استدعاء التابع `extend` داخل [مزوّد خدمة (service provider)](/docs/{{version}}/providers). وبما أن Laravel يأتي مع `AppServiceProvider` أصلًا، فيمكننا وضع الشيفرة في ذلك المزوّد:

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

وكما ترى في المثال أعلاه، ينبغي أن تُرجع دالة رد النداء (callback) الممرَّرة إلى التابع `extend` تنفيذًا للواجهة `Illuminate\Contracts\Auth\Guard`. تحتوي هذه الواجهة على عدة توابع ستحتاج إلى تنفيذها لتعريف حارس مخصص. وبعد تعريف حارسك المخصص، يمكنك الإشارة إليه في إعداد `guards` في ملف الإعدادات `auth.php`:

```php
'guards' => [
    'api' => [
        'driver' => 'jwt',
        'provider' => 'users',
    ],
],
```

<a name="closure-request-guards"></a>
### حرّاس الطلبات بالدوال المغلقة

أبسط طريقة لتنفيذ نظام مصادقة مخصص قائم على طلبات HTTP هي استخدام التابع `Auth::viaRequest`. يتيح لك هذا التابع تعريف عملية المصادقة بسرعة باستخدام دالة مغلقة واحدة.

للبدء، استدعِ التابع `Auth::viaRequest` داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك. يقبل التابع `viaRequest` اسم مشغّل المصادقة وسيطًا أول. ويمكن أن يكون هذا الاسم أي سلسلة نصية تصف حارسك المخصص. أما الوسيط الثاني الممرَّر إلى التابع فينبغي أن يكون دالة مغلقة تستقبل طلب HTTP الوارد وتُرجع نسخة مستخدم، أو `null` إذا فشلت المصادقة:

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

وبعد تعريف مشغّل المصادقة المخصص، يمكنك إعداده بوصفه مشغّلًا في إعداد `guards` في ملف الإعدادات `auth.php`:

```php
'guards' => [
    'api' => [
        'driver' => 'custom-token',
    ],
],
```

وأخيرًا، يمكنك الإشارة إلى الحارس عند إسناد البرمجية الوسيطة للمصادقة إلى مسار:

```php
Route::middleware('auth:api')->group(function () {
    // ...
});
```

<a name="adding-custom-user-providers"></a>
## إضافة مزوّدي مستخدمين مخصصين

إذا كنت لا تستخدم قاعدة بيانات علائقية تقليدية لتخزين مستخدميك، فستحتاج إلى توسيع Laravel بمزوّد مستخدمين خاص بك للمصادقة. سنستخدم التابع `provider` في الواجهة الساكنة `Auth` لتعريف مزوّد مستخدمين مخصص. وينبغي أن تُرجع دالة استخراج مزوّد المستخدمين تنفيذًا للواجهة `Illuminate\Contracts\Auth\UserProvider`:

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

وبعد تسجيل المزوّد باستخدام التابع `provider`، يمكنك الانتقال إلى مزوّد المستخدمين الجديد في ملف الإعدادات `auth.php`. أولًا، عرّف `provider` يستخدم مشغّلك الجديد:

```php
'providers' => [
    'users' => [
        'driver' => 'mongo',
    ],
],
```

وأخيرًا، يمكنك الإشارة إلى هذا المزوّد في إعداد `guards`:

```php
'guards' => [
    'web' => [
        'driver' => 'session',
        'provider' => 'users',
    ],
],
```

<a name="the-user-provider-contract"></a>
### عقد مزوّد المستخدمين

تتولى تنفيذات `Illuminate\Contracts\Auth\UserProvider` مسؤولية جلب تنفيذ للواجهة `Illuminate\Contracts\Auth\Authenticatable` من نظام تخزين دائم، مثل MySQL أو MongoDB وغيرهما. وتتيح هاتان الواجهتان لآليات المصادقة في Laravel أن تواصل عملها بغضّ النظر عن كيفية تخزين بيانات المستخدم أو نوع الصنف المستخدم لتمثيل المستخدم المصادَق عليه:

لنلقِ نظرة على العقد `Illuminate\Contracts\Auth\UserProvider`:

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

تستقبل الدالة `retrieveById` عادةً مفتاحًا يمثّل المستخدم، مثل معرّف يتزايد تلقائيًا من قاعدة بيانات MySQL. وينبغي أن يجلب التابع تنفيذ `Authenticatable` المطابق للمعرّف ويُرجعه.

وتجلب الدالة `retrieveByToken` مستخدمًا بحسب `$identifier` الفريد الخاص به ورمز «تذكّرني» `$token`، المخزَّن عادةً في عمود قاعدة بيانات مثل `remember_token`. وكما في التابع السابق، ينبغي أن يُرجع هذا التابع تنفيذ `Authenticatable` الذي له قيمة رمز مطابقة.

ويحدّث التابع `updateRememberToken` قيمة `remember_token` في نسخة `$user` بالرمز الجديد `$token`. ويُسند رمز جديد إلى المستخدمين عند نجاح محاولة مصادقة «تذكّرني» أو عند تسجيل خروج المستخدم.

ويستقبل التابع `retrieveByCredentials` مصفوفة بيانات الاعتماد الممرَّرة إلى التابع `Auth::attempt` عند محاولة المصادقة مع التطبيق. وينبغي أن «يستعلم» التابع بعد ذلك عن المستخدم المطابق لبيانات الاعتماد تلك في وسيط التخزين الدائم. وعادةً سينفّذ هذا التابع استعلامًا بشرط «where» يبحث عن سجل مستخدم يطابق «اسم المستخدم» فيه قيمة `$credentials['username']`. وينبغي أن يُرجع التابع تنفيذًا للواجهة `Authenticatable`. **ينبغي ألا يحاول هذا التابع إجراء أي تحقق من كلمة المرور أو مصادقة.**

وينبغي أن يقارن التابع `validateCredentials` بين `$user` الممرَّر و`$credentials` لمصادقة المستخدم. فمثلًا، سيستخدم هذا التابع عادةً التابع `Hash::check` لمقارنة قيمة `$user->getAuthPassword()` بقيمة `$credentials['password']`. وينبغي أن يُرجع هذا التابع `true` أو `false` للدلالة على صحة كلمة المرور.

وينبغي أن يعيد التابع `rehashPasswordIfRequired` تجزئة كلمة مرور `$user` الممرَّر إذا لزم الأمر وكان ذلك مدعومًا. فمثلًا، سيستخدم هذا التابع عادةً التابع `Hash::needsRehash` لتحديد ما إذا كانت قيمة `$credentials['password']` تحتاج إلى إعادة تجزئة. وإذا كانت كلمة المرور تحتاج إلى إعادة تجزئة، فينبغي أن يستخدم التابع `Hash::make` لإعادة تجزئتها وتحديث سجل المستخدم في وسيط التخزين الدائم.

<a name="the-authenticatable-contract"></a>
### عقد Authenticatable

بعد أن استكشفنا كل تابع في `UserProvider`، لنلقِ نظرة على العقد `Authenticatable`. تذكّر أن مزوّدي المستخدمين ينبغي أن يُرجعوا تنفيذات لهذه الواجهة من التوابع `retrieveById` و`retrieveByToken` و`retrieveByCredentials`:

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

هذه الواجهة بسيطة. ينبغي أن يُرجع التابع `getAuthIdentifierName` اسم عمود «المفتاح الأساسي» للمستخدم، وأن يُرجع التابع `getAuthIdentifier` «المفتاح الأساسي» للمستخدم. وعند استخدام MySQL بوصفه نظام تخزين خلفي، سيكون هذا على الأرجح المفتاح الأساسي المتزايد تلقائيًا المسند إلى سجل المستخدم. وينبغي أن يُرجع التابع `getAuthPasswordName` اسم عمود كلمة مرور المستخدم، وأن يُرجع التابع `getAuthPassword` كلمة مرور المستخدم المجزّأة.

تتيح هذه الواجهة لنظام المصادقة العمل مع أي صنف «مستخدم»، بغضّ النظر عن أداة ORM أو طبقة تجريد التخزين المستخدمة. وافتراضيًا، يتضمن Laravel الصنف `App\Models\User` في المجلد `app/Models`، وهو ينفّذ هذه الواجهة.

<a name="automatic-password-rehashing"></a>
## إعادة تجزئة كلمات المرور تلقائيًا

خوارزمية تجزئة كلمات المرور الافتراضية في Laravel هي bcrypt. ويمكن ضبط «عامل العمل» (work factor) لتجزئات bcrypt عبر ملف الإعدادات `config/hashing.php` الخاص بتطبيقك أو عبر متغير البيئة `BCRYPT_ROUNDS`.

وعادةً ينبغي زيادة عامل العمل في bcrypt مع الوقت بزيادة قدرة المعالجة في وحدات CPU / GPU. وإذا زدت عامل العمل في bcrypt لتطبيقك، فسيعيد Laravel تجزئة كلمات مرور المستخدمين تلقائيًا وبسلاسة عند مصادقتهم مع تطبيقك عبر حزم بداية Laravel، أو عندما [تصادق المستخدمين يدويًا](#authenticating-users) عبر التابع `attempt`.

وعادةً لا ينبغي أن تؤثر إعادة التجزئة التلقائية لكلمات المرور في عمل تطبيقك؛ ومع ذلك، يمكنك تعطيل هذا السلوك بنشر ملف إعدادات `hashing`:

```shell
php artisan config:publish hashing
```

وبعد نشر ملف الإعدادات، يمكنك ضبط قيمة الإعداد `rehash_on_login` على `false`:

```php
'rehash_on_login' => false,
```

<a name="events"></a>
## الأحداث

يطلق Laravel [أحداثًا](/docs/{{version}}/events) متنوعة أثناء عملية المصادقة. ويمكنك [تعريف مستمعين](/docs/{{version}}/events) لأي من الأحداث التالية:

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
