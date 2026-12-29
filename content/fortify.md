# Laravel Fortify

- [مقدمة](#introduction)
    - [ما هو Fortify؟](#what-is-fortify)
    - [متى أستخدم Fortify؟](#when-should-i-use-fortify)
- [التثبيت](#installation)
    - [ميزات Fortify](#fortify-features)
    - [تعطيل العروض](#disabling-views)
- [المصادقة](#authentication)
    - [تخصيص مصادقة المستخدم](#customizing-user-authentication)
    - [تخصيص خط معالجة المصادقة](#customizing-the-authentication-pipeline)
    - [تخصيص إعادة التوجيه](#customizing-authentication-redirects)
- [المصادقة الثنائية](#two-factor-authentication)
    - [تفعيل المصادقة الثنائية](#enabling-two-factor-authentication)
    - [المصادقة باستخدام المصادقة الثنائية](#authenticating-with-two-factor-authentication)
    - [تعطيل المصادقة الثنائية](#disabling-two-factor-authentication)
- [مفاتيح المرور](#passkeys)
    - [تفعيل مفاتيح المرور](#enabling-passkeys)
    - [عميل JavaScript](#passkeys-javascript-client)
    - [المصادقة باستخدام مفاتيح المرور](#authenticating-with-passkeys)
    - [تأكيد كلمة المرور باستخدام مفاتيح المرور](#confirming-password-with-passkeys)
    - [تسجيل مفاتيح المرور](#registering-passkeys)
    - [حذف مفاتيح المرور](#deleting-passkeys)
- [التسجيل](#registration)
    - [تخصيص التسجيل](#customizing-registration)
- [إعادة تعيين كلمة المرور](#password-reset)
    - [طلب رابط إعادة تعيين كلمة المرور](#requesting-a-password-reset-link)
    - [إعادة تعيين كلمة المرور](#resetting-the-password)
    - [تخصيص إعادة تعيين كلمة المرور](#customizing-password-resets)
- [التحقق من البريد الإلكتروني](#email-verification)
    - [حماية المسارات](#protecting-routes)
- [تأكيد كلمة المرور](#password-confirmation)

<a name="introduction"></a>
## مقدمة

[Laravel Fortify](https://github.com/laravel/fortify) هو تنفيذ خلفي (backend) للمصادقة في Laravel لا يرتبط بواجهة أمامية معينة. يسجّل Fortify المسارات (routes) والمتحكّمات (controllers) اللازمة لتنفيذ جميع ميزات المصادقة في Laravel، ومنها تسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها. وبعد تثبيت Fortify، يمكنك تشغيل أمر Artisan المسمى `route:list` لرؤية المسارات التي سجّلها.

بما أن Fortify لا يوفّر واجهة مستخدم خاصة به، فهو مصمم ليُستخدم مع واجهة المستخدم الخاصة بك التي ترسل طلبات إلى المسارات التي يسجّلها. وسنشرح في بقية هذا التوثيق كيفية إرسال الطلبات إلى هذه المسارات تحديدًا.

> [!NOTE]
> تذكّر أن Fortify حزمة (package) مصممة لتمنحك بداية سريعة في تنفيذ ميزات المصادقة في Laravel. **ولست مضطرًا إلى استخدامها.** يمكنك دائمًا التعامل يدويًا مع خدمات المصادقة في Laravel باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

<a name="what-is-fortify"></a>
### ما هو Fortify؟

كما ذكرنا سابقًا، Laravel Fortify هو تنفيذ خلفي للمصادقة في Laravel لا يرتبط بواجهة أمامية معينة. يسجّل Fortify المسارات والمتحكّمات اللازمة لتنفيذ جميع ميزات المصادقة في Laravel، ومنها تسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها.

**لا يلزمك استخدام Fortify لتستفيد من ميزات المصادقة في Laravel.** يمكنك دائمًا التعامل يدويًا مع خدمات المصادقة في Laravel باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

إذا كنت جديدًا على Laravel، فقد ترغب في استكشاف [حزم بداية التطبيقات لدينا](/docs/{{version}}/starter-kits) (starter kits). تستخدم حزم البداية في Laravel حزمة Fortify داخليًا لتوفير هيكل المصادقة في تطبيقك، بما في ذلك واجهة مستخدم مبنية باستخدام [Tailwind CSS](https://tailwindcss.com). وهذا يتيح لك دراسة ميزات المصادقة في Laravel والتعوّد عليها.

يأخذ Laravel Fortify في جوهره مسارات حزم البداية ومتحكّماتها ويقدّمها في حزمة لا تتضمن واجهة مستخدم. وهذا يتيح لك أن تهيّئ بسرعة التنفيذ الخلفي لطبقة المصادقة في تطبيقك دون أن تتقيّد بأي خيارات محددة للواجهة الأمامية.

<a name="when-should-i-use-fortify"></a>
### متى أستخدم Fortify؟

قد تتساءل متى يكون استخدام Laravel Fortify مناسبًا. أولًا، إذا كنت تستخدم إحدى [حزم بداية التطبيقات](/docs/{{version}}/starter-kits) في Laravel، فلا حاجة إلى تثبيت Laravel Fortify، لأن جميع حزم البداية تستخدمه وتوفّر بالفعل تنفيذًا كاملًا للمصادقة.

وإذا كنت لا تستخدم حزمة بداية وكان تطبيقك يحتاج إلى ميزات المصادقة، فلديك خياران: أن تنفّذ ميزات المصادقة في تطبيقك يدويًا، أو أن تستخدم Laravel Fortify ليوفّر التنفيذ الخلفي لهذه الميزات.

وإذا اخترت تثبيت Fortify، فستُرسل واجهة المستخدم الخاصة بك طلبات إلى مسارات المصادقة في Fortify الموضّحة في هذا التوثيق من أجل مصادقة المستخدمين وتسجيلهم.

وإذا اخترت التعامل يدويًا مع خدمات المصادقة في Laravel بدل استخدام Fortify، فيمكنك ذلك باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

<a name="laravel-fortify-and-laravel-sanctum"></a>
#### Laravel Fortify وLaravel Sanctum

يلتبس على بعض المطورين الفرق بين [Laravel Sanctum](/docs/{{version}}/sanctum) وLaravel Fortify. فبما أن الحزمتين تحلّان مشكلتين مختلفتين لكنهما مترابطتان، فإن Laravel Fortify وLaravel Sanctum ليستا حزمتين متنافيتين ولا متنافستين.

يقتصر دور Laravel Sanctum على إدارة رموز API (API tokens) ومصادقة المستخدمين الحاليين باستخدام ملفات تعريف الارتباط (cookies) الخاصة بالجلسة أو الرموز. ولا يوفّر Sanctum أي مسارات تتولى تسجيل المستخدمين أو إعادة تعيين كلمة المرور وما شابه.

وإذا كنت تحاول بناء طبقة المصادقة يدويًا لتطبيق يقدّم API أو يعمل خلفيةً لتطبيق من صفحة واحدة (single-page application)، فمن الممكن تمامًا أن تستخدم الحزمتين معًا: Laravel Fortify (لتسجيل المستخدمين وإعادة تعيين كلمة المرور وغيرها) وLaravel Sanctum (لإدارة رموز API ومصادقة الجلسات).

<a name="installation"></a>
## التثبيت

للبدء، ثبّت Fortify باستخدام مدير الحزم Composer:

```shell
composer require laravel/fortify
```

بعد ذلك، انشر موارد Fortify باستخدام أمر Artisan المسمى `fortify:install`:

```shell
php artisan fortify:install
```

سينشر هذا الأمر إجراءات (actions) Fortify في المجلد `app/Actions` في تطبيقك، وسيُنشأ هذا المجلد إن لم يكن موجودًا. كما سيُنشر `FortifyServiceProvider` وملف الإعدادات وجميع تهجيرات (migrations) قاعدة البيانات اللازمة.

بعد ذلك، ينبغي أن تشغّل تهجيرات قاعدة بياناتك:

```shell
php artisan migrate
```

<a name="fortify-features"></a>
### ميزات Fortify

يحتوي ملف الإعدادات `fortify` على مصفوفة الإعدادات `features`. تحدد هذه المصفوفة مسارات / ميزات الواجهة الخلفية التي سيتيحها Fortify افتراضيًا. نوصي بتفعيل الميزات التالية فقط، وهي ميزات المصادقة الأساسية التي توفرها معظم تطبيقات Laravel:

```php
'features' => [
    Features::registration(),
    Features::resetPasswords(),
    Features::emailVerification(),
],
```

<a name="disabling-views"></a>
### تعطيل العروض

يعرّف Fortify افتراضيًا مسارات مخصصة لإرجاع عروض (views)، مثل شاشة تسجيل الدخول وشاشة التسجيل. لكن إذا كنت تبني تطبيقًا من صفحة واحدة تقوده JavaScript، فقد لا تحتاج إلى هذه المسارات. ولهذا يمكنك تعطيلها كليًا بضبط قيمة الإعداد `views` في ملف الإعدادات `config/fortify.php` الخاص بتطبيقك على `false`:

```php
'views' => false,
```

<a name="disabling-views-and-password-reset"></a>
#### تعطيل العروض وإعادة تعيين كلمة المرور

إذا اخترت تعطيل عروض Fortify وكنت ستنفّذ ميزات إعادة تعيين كلمة المرور في تطبيقك، فما زال عليك تعريف مسار باسم `password.reset` مسؤول عن عرض صفحة «إعادة تعيين كلمة المرور» في تطبيقك. وهذا ضروري لأن إشعار `Illuminate\Auth\Notifications\ResetPassword` في Laravel يولّد رابط إعادة تعيين كلمة المرور عبر المسار المسمّى `password.reset`.

<a name="authentication"></a>
## المصادقة

للبدء، علينا إخبار Fortify كيف يُرجع عرض «تسجيل الدخول». تذكّر أن Fortify مكتبة مصادقة بلا واجهة (headless). وإذا أردت تنفيذًا جاهزًا للواجهة الأمامية لميزات المصادقة في Laravel، فاستخدم [حزمة بداية](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق تصيير جميع عروض المصادقة باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك. وسيتولى Fortify تعريف المسار `/login` الذي يُرجع هذا العرض:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::loginView(function () {
        return view('auth.login');
    });

    // ...
}
```

ينبغي أن يتضمن قالب تسجيل الدخول لديك نموذج HTML (form) يرسل طلب POST إلى `/login`. تتوقع نقطة النهاية `/login` سلسلة نصية `email` / `username` وحقل `password`. ويجب أن يطابق اسم حقل البريد الإلكتروني / اسم المستخدم القيمة `username` في ملف الإعدادات `config/fortify.php`. كما يمكن تمرير حقل منطقي `remember` للدلالة على أن المستخدم يريد استخدام ميزة «تذكّرني» التي يوفرها Laravel.

إذا نجحت محاولة تسجيل الدخول، فسيعيد Fortify توجيهك إلى URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب تسجيل الدخول طلب XHR، فستُرجع استجابة HTTP برمز 200.

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة تسجيل الدخول وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في [قوالب Blade](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.

<a name="customizing-user-authentication"></a>
### تخصيص مصادقة المستخدم

يجلب Fortify المستخدم ويصادق عليه تلقائيًا بناءً على بيانات الاعتماد المقدمة وحارس المصادقة (guard) المضبوط في تطبيقك. لكنك قد ترغب أحيانًا في التحكم الكامل بطريقة المصادقة على بيانات تسجيل الدخول وجلب المستخدمين. ولحسن الحظ، يتيح لك Fortify تحقيق ذلك بسهولة باستخدام التابع `Fortify::authenticateUsing`.

يقبل هذا التابع دالة مغلقة (closure) تستقبل طلب HTTP الوارد. وتتولى الدالة المغلقة التحقق من بيانات تسجيل الدخول المرفقة بالطلب وإرجاع نسخة المستخدم المرتبطة بها. وإذا كانت بيانات الاعتماد غير صحيحة أو لم يُعثر على مستخدم، فينبغي أن تُرجع الدالة المغلقة `null` أو `false`. وعادةً ما ينبغي استدعاء هذا التابع من التابع `boot` في `FortifyServiceProvider`:

```php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::authenticateUsing(function (Request $request) {
        $user = User::where('email', $request->email)->first();

        if ($user &&
            Hash::check($request->password, $user->password)) {
            return $user;
        }
    });

    // ...
}
```

<a name="authentication-guard"></a>
#### حارس المصادقة

يمكنك تخصيص حارس المصادقة الذي يستخدمه Fortify في ملف الإعدادات `fortify` الخاص بتطبيقك. لكن عليك التأكد من أن الحارس المضبوط ينفّذ (implement) الواجهة `Illuminate\Contracts\Auth\StatefulGuard`. وإذا كنت تحاول استخدام Laravel Fortify لمصادقة تطبيق SPA، فاستخدم الحارس الافتراضي `web` في Laravel مع [Laravel Sanctum](https://laravel.com/docs/sanctum).

<a name="customizing-the-authentication-pipeline"></a>
### تخصيص خط معالجة المصادقة

يصادق Laravel Fortify على طلبات تسجيل الدخول عبر خط معالجة (pipeline) من الأصناف القابلة للاستدعاء (invokable). وإن شئت، يمكنك تعريف خط معالجة مخصص من الأصناف تُمرَّر عبره طلبات تسجيل الدخول. ينبغي أن يحتوي كل صنف على التابع `__invoke` الذي يستقبل النسخة الواردة من `Illuminate\Http\Request` ومتغيرًا `$next` يُستدعى لتمرير الطلب إلى الصنف التالي في خط المعالجة، وذلك على غرار [البرمجيات الوسيطة](/docs/{{version}}/middleware) (middleware).

لتعريف خط المعالجة المخصص، يمكنك استخدام التابع `Fortify::authenticateThrough`. يقبل هذا التابع دالة مغلقة ينبغي أن تُرجع مصفوفة الأصناف التي يُمرَّر عبرها طلب تسجيل الدخول. وعادةً ما ينبغي استدعاء هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك.

يتضمن المثال التالي التعريف الافتراضي لخط المعالجة، ويمكنك استخدامه نقطة انطلاق عند إجراء تعديلاتك الخاصة:

```php
use Laravel\Fortify\Actions\AttemptToAuthenticate;
use Laravel\Fortify\Actions\CanonicalizeUsername;
use Laravel\Fortify\Actions\EnsureLoginIsNotThrottled;
use Laravel\Fortify\Actions\PrepareAuthenticatedSession;
use Laravel\Fortify\Actions\RedirectIfTwoFactorAuthenticatable;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;
use Illuminate\Http\Request;

Fortify::authenticateThrough(function (Request $request) {
    return array_filter([
            config('fortify.limiters.login') ? null : EnsureLoginIsNotThrottled::class,
            config('fortify.lowercase_usernames') ? CanonicalizeUsername::class : null,
            Features::enabled(Features::twoFactorAuthentication()) ? RedirectIfTwoFactorAuthenticatable::class : null,
            AttemptToAuthenticate::class,
            PrepareAuthenticatedSession::class,
    ]);
});
```

#### تقييد محاولات المصادقة

يقيّد Fortify افتراضيًا محاولات المصادقة باستخدام البرمجية الوسيطة `EnsureLoginIsNotThrottled`. تقيّد هذه البرمجية المحاولات الخاصة بكل توليفة فريدة من اسم المستخدم وعنوان IP.

قد تحتاج بعض التطبيقات إلى أسلوب مختلف في تقييد محاولات المصادقة، كالتقييد بعنوان IP وحده. لذلك يتيح لك Fortify تحديد [محدِّد المعدل](/docs/{{version}}/routing#rate-limiting) (rate limiter) الخاص بك عبر خيار الإعدادات `fortify.limiters.login`.

وعند ضبط محدد معدل مخصص لتسجيل الدخول، يطبّق Fortify تلقائيًا البرمجية الوسيطة `throttle` المقابلة على مسار تسجيل الدخول فيه، فلا حاجة إلى إرفاق هذه البرمجية يدويًا.

هذا الخيار متاح في ملف الإعدادات `config/fortify.php` الخاص بتطبيقك.

> [!NOTE]
> سيوفر الجمع بين تقييد المحاولات و[المصادقة الثنائية](/docs/{{version}}/fortify#two-factor-authentication) وجدار حماية تطبيقات الويب الخارجي (WAF) أقوى دفاع لمستخدمي تطبيقك الشرعيين.

<a name="customizing-authentication-redirects"></a>
### تخصيص إعادة التوجيه

إذا نجحت محاولة تسجيل الدخول، فسيعيد Fortify توجيهك إلى URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب تسجيل الدخول طلب XHR، فستُرجع استجابة HTTP برمز 200. وبعد أن يسجّل المستخدم خروجه من التطبيق، سيُعاد توجيهه إلى URI `/`.

وإذا احتجت إلى تخصيص متقدم لهذا السلوك، فيمكنك ربط (bind) تنفيذات للعقدين (contracts) `LoginResponse` و`LogoutResponse` في [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel. وعادةً ما ينبغي فعل ذلك داخل التابع `register` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Contracts\LogoutResponse;

/**
 * Register any application services.
 */
public function register(): void
{
    $this->app->instance(LogoutResponse::class, new class implements LogoutResponse {
        public function toResponse($request)
        {
            return redirect('/');
        }
    });
}
```

<a name="two-factor-authentication"></a>
## المصادقة الثنائية

عند تفعيل ميزة المصادقة الثنائية في Fortify، يُطلب من المستخدم إدخال رمز (token) رقمي من ستة أرقام أثناء عملية المصادقة. يُولَّد هذا الرمز باستخدام كلمة مرور لمرة واحدة قائمة على الوقت (TOTP)، ويمكن الحصول عليها من أي تطبيق مصادقة للجوال متوافق مع TOTP مثل Google Authenticator.

قبل البدء، تأكد أولًا من أن النموذج `App\Models\User` في تطبيقك يستخدم السمة (trait) `Laravel\Fortify\TwoFactorAuthenticatable`:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
    use Notifiable, TwoFactorAuthenticatable;
}
```

بعد ذلك، ينبغي أن تبني في تطبيقك شاشة يدير فيها المستخدمون إعدادات المصادقة الثنائية. يجب أن تتيح هذه الشاشة للمستخدم تفعيل المصادقة الثنائية وتعطيلها، وإعادة توليد رموز الاسترداد (recovery codes) الخاصة بها.

> افتراضيًا، تشترط مصفوفة `features` في ملف الإعدادات `fortify` تأكيد كلمة المرور قبل تعديل إعدادات المصادقة الثنائية في Fortify. لذلك ينبغي أن ينفّذ تطبيقك ميزة [تأكيد كلمة المرور](#password-confirmation) في Fortify قبل المتابعة.

<a name="enabling-two-factor-authentication"></a>
### تفعيل المصادقة الثنائية

لبدء تفعيل المصادقة الثنائية، ينبغي أن يرسل تطبيقك طلب POST إلى نقطة النهاية `/user/two-factor-authentication` التي يعرّفها Fortify. إذا نجح الطلب، فسيُعاد توجيه المستخدم إلى الرابط السابق وسيُضبط متغير الجلسة `status` على القيمة `two-factor-authentication-enabled`. يمكنك التحقق من متغير الجلسة `status` هذا في قوالبك لعرض رسالة النجاح المناسبة. وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز `200`.

بعد أن يختار المستخدم تفعيل المصادقة الثنائية، ما زال عليه «تأكيد» إعداداتها بتقديم رمز مصادقة ثنائية صالح. لذلك ينبغي أن توضح رسالة «النجاح» لديك للمستخدم أن تأكيد المصادقة الثنائية ما زال مطلوبًا:

```html
@if (session('status') == 'two-factor-authentication-enabled')
    <div class="mb-4 font-medium text-sm">
        Please finish configuring two-factor authentication below.
    </div>
@endif
```

بعد ذلك، ينبغي أن تعرض رمز QR الخاص بالمصادقة الثنائية ليمسحه المستخدم ضوئيًا في تطبيق المصادقة لديه. وإذا كنت تستخدم Blade لتصيير الواجهة الأمامية لتطبيقك، فيمكنك جلب رمز QR بصيغة SVG باستخدام التابع `twoFactorQrCodeSvg` المتاح في نسخة المستخدم:

```php
$request->user()->twoFactorQrCodeSvg();
```

وإذا كنت تبني واجهة أمامية تعمل بـJavaScript، فيمكنك إرسال طلب XHR من نوع GET إلى نقطة النهاية `/user/two-factor-qr-code` لجلب رمز QR الخاص بالمصادقة الثنائية للمستخدم. ستُرجع نقطة النهاية هذه كائن JSON يحتوي على المفتاح `svg`.

<a name="confirming-two-factor-authentication"></a>
#### تأكيد المصادقة الثنائية

إلى جانب عرض رمز QR الخاص بالمصادقة الثنائية للمستخدم، ينبغي أن توفر حقل إدخال نصي يقدّم فيه المستخدم رمز مصادقة صالحًا ليؤكد إعدادات المصادقة الثنائية. ينبغي أن يصل هذا الرمز إلى تطبيق Laravel عبر طلب POST إلى نقطة النهاية `/user/confirmed-two-factor-authentication` التي يعرّفها Fortify.

إذا نجح الطلب، فسيُعاد توجيه المستخدم إلى الرابط السابق وسيُضبط متغير الجلسة `status` على القيمة `two-factor-authentication-confirmed`:

```html
@if (session('status') == 'two-factor-authentication-confirmed')
    <div class="mb-4 font-medium text-sm">
        Two-factor authentication confirmed and enabled successfully.
    </div>
@endif
```

وإذا أُرسل الطلب إلى نقطة نهاية تأكيد المصادقة الثنائية عبر XHR، فستُرجع استجابة HTTP برمز `200`.

<a name="displaying-the-recovery-codes"></a>
#### عرض رموز الاسترداد

ينبغي أن تعرض أيضًا رموز الاسترداد الخاصة بالمصادقة الثنائية للمستخدم. تتيح هذه الرموز للمستخدم المصادقة إذا فقد الوصول إلى جهازه المحمول. وإذا كنت تستخدم Blade لتصيير الواجهة الأمامية لتطبيقك، فيمكنك الوصول إلى رموز الاسترداد عبر نسخة المستخدم المصادَق عليه:

```php
(array) $request->user()->recoveryCodes();
```

وإذا كنت تبني واجهة أمامية تعمل بـJavaScript، فيمكنك إرسال طلب XHR من نوع GET إلى نقطة النهاية `/user/two-factor-recovery-codes`. ستُرجع نقطة النهاية هذه مصفوفة JSON تحتوي على رموز الاسترداد الخاصة بالمستخدم.

ولإعادة توليد رموز الاسترداد للمستخدم، ينبغي أن يرسل تطبيقك طلب POST إلى نقطة النهاية `/user/two-factor-recovery-codes`.

<a name="authenticating-with-two-factor-authentication"></a>
### المصادقة باستخدام المصادقة الثنائية

أثناء عملية المصادقة، سيعيد Fortify توجيه المستخدم تلقائيًا إلى شاشة تحدي المصادقة الثنائية في تطبيقك. لكن إذا كان تطبيقك يرسل طلب تسجيل دخول عبر XHR، فستحتوي استجابة JSON المُرجعة بعد محاولة مصادقة ناجحة على كائن JSON فيه خاصية منطقية `two_factor`. ينبغي أن تفحص هذه القيمة لتعرف هل عليك إعادة التوجيه إلى شاشة تحدي المصادقة الثنائية في تطبيقك.

لبدء تنفيذ وظيفة المصادقة الثنائية، علينا إخبار Fortify كيف يُرجع عرض تحدي المصادقة الثنائية. يمكن تخصيص منطق تصيير جميع عروض المصادقة في Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::twoFactorChallengeView(function () {
        return view('auth.two-factor-challenge');
    });

    // ...
}
```

سيتولى Fortify تعريف المسار `/two-factor-challenge` الذي يُرجع هذا العرض. ينبغي أن يتضمن القالب `two-factor-challenge` لديك نموذج HTML يرسل طلب POST إلى نقطة النهاية `/two-factor-challenge`. يتوقع الإجراء `/two-factor-challenge` حقل `code` يحتوي على رمز TOTP صالح، أو حقل `recovery_code` يحتوي على أحد رموز الاسترداد الخاصة بالمستخدم.

إذا نجحت محاولة تسجيل الدخول، فسيعيد Fortify توجيه المستخدم إلى URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب تسجيل الدخول طلب XHR، فستُرجع استجابة HTTP برمز 204.

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة تحدي المصادقة الثنائية وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في [قوالب Blade](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.

<a name="disabling-two-factor-authentication"></a>
### تعطيل المصادقة الثنائية

لتعطيل المصادقة الثنائية، ينبغي أن يرسل تطبيقك طلب DELETE إلى نقطة النهاية `/user/two-factor-authentication`. تذكّر أن نقاط نهاية المصادقة الثنائية في Fortify تتطلب [تأكيد كلمة المرور](#password-confirmation) قبل استدعائها.

<a name="passkeys"></a>
## مفاتيح المرور

يدعم Fortify المصادقة بمفاتيح المرور (passkeys) باستخدام WebAuthn. تتيح مفاتيح المرور للمستخدمين المصادقة دون كلمات مرور باستخدام أدوات المصادقة المدمجة في المنصة مثل Face ID وTouch ID وWindows Hello، أو مفاتيح الأمان المادية.

<a name="enabling-passkeys"></a>
### تفعيل مفاتيح المرور

للبدء، تأكد من تفعيل الميزة `passkeys` في ملف الإعدادات `fortify` الخاص بتطبيقك:

```php
use Laravel\Fortify\Features;

'features' => [
    // ...
    Features::passkeys([
        'confirmPassword' => true,
    ]),
],
```

يحدد الخيار `confirmPassword` ما إذا كان Fortify يتطلب [تأكيد كلمة المرور](#password-confirmation) قبل السماح بتسجيل مفاتيح المرور أو حذفها.

بعد ذلك، تأكد من أن النموذج `App\Models\User` في تطبيقك ينفّذ الواجهة `Laravel\Fortify\Contracts\PasskeyUser` ويستخدم السمة (trait) `Laravel\Fortify\PasskeyAuthenticatable`:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;

class User extends Authenticatable implements PasskeyUser
{
    use Notifiable, PasskeyAuthenticatable;
}
```

يمكن تخصيص خيارات إعدادات مفاتيح المرور في Fortify باستخدام مصفوفة الإعدادات `passkeys` في ملف `config/fortify.php` الخاص بتطبيقك:

```php
'passkeys' => [
    'relying_party_id' => parse_url(config('app.url'), PHP_URL_HOST),
    'allowed_origins' => [config('app.url')],
    'user_handle_secret' => config('app.key'),
    'timeout' => 60000,
],
```

> [!NOTE]
> يغلّف Fortify حزمة Composer المسماة `laravel/passkeys` ويضبطها لك. وإذا كنت تستخدم ميزة مفاتيح المرور في Fortify، فاضبط مفاتيح المرور عبر ملف `config/fortify.php` في تطبيقك. لا حاجة إلى نشر ملف إعدادات `laravel/passkeys`، وأي قيم تُعرَّف فيه سيتجاوزها (override) Fortify.

ينبغي أن يطابق `relying_party_id` نطاق تطبيقك (domain). وتسرد المصفوفة `allowed_origins` الأصول (origins) التي يجوز للمتصفح أن يُكمل منها تسجيل مفاتيح المرور والمصادقة بها. ويُستخدم `user_handle_secret` لاشتقاق معرّفات مستخدمين مبهمة (opaque)، بما يضمن التعرف على المستخدم نفسه عبر عمليات تسجيل مفاتيح المرور المختلفة. ويتحكم الخيار `timeout` في المدة التي يجوز أن تبقى فيها عمليات تسجيل مفاتيح المرور والمصادقة بها نشطة.

يطبّق Fortify محدد معدل مخصصًا لمفاتيح المرور على مسارات تسجيل الدخول بمفاتيح المرور وتأكيدها وتسجيلها. ويمكنك تخصيصه عند الحاجة عبر خيار الإعدادات `fortify.limiters.passkeys` وتعريف مقابل له باستخدام `RateLimiter::for(...)`.

<a name="passkeys-javascript-client"></a>
### عميل JavaScript

إذا كنت تبني واجهة أمامية مخصصة، بما في ذلك تطبيق Blade فيه سكربتات تعمل في المتصفح، فيمكنك استخدام الحزمة الرسمية [`@laravel/passkeys`](https://www.npmjs.com/package/@laravel/passkeys). تتولى هذه الحزمة إجراءات WebAuthn في المتصفح وترسل الطلبات إلى نقاط نهاية مفاتيح المرور في Fortify.

ثبّت الحزمة عبر npm:

```shell
npm install @laravel/passkeys
```

بعد ذلك، يمكنك بدء تسجيل مفاتيح المرور والتحقق منها من واجهتك الأمامية:

```js
import { Passkeys } from "@laravel/passkeys";

await Passkeys.register({ name: "MacBook Pro" });
await Passkeys.verify();
```

وإذا كان تطبيقك يستخدم قيم URI مخصصة لنقاط نهاية مفاتيح المرور، فيمكنك تجاوز المسارات في كل استدعاء على حدة:

```js
await Passkeys.verify({
    routes: {
        options: "/passkeys/confirm/options",
        submit: "/passkeys/confirm",
    },
});

await Passkeys.register({
    name: "MacBook Pro",
    routes: {
        options: "/user/passkeys/options",
        submit: "/user/passkeys",
    },
});
```

وتوفّر الحزمة أيضًا دوال مساعدة لـReact وVue وSvelte عبر `@laravel/passkeys/react` و`@laravel/passkeys/vue` و`@laravel/passkeys/svelte`.

<a name="authenticating-with-passkeys"></a>
### المصادقة باستخدام مفاتيح المرور

لمصادقة مستخدم باستخدام مفتاح مرور، ينبغي أن يرسل تطبيقك أولًا طلب GET إلى نقطة النهاية `/passkeys/login/options`. تُرجع هذه النقطة خيارات تحدي WebAuthn التي ينبغي أن تمررها واجهتك الأمامية إلى `navigator.credentials.get(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/passkeys/login` مع حمولة (payload) بيانات الاعتماد. ويمكنك أيضًا تضمين حقل منطقي `remember`.

إذا نجح الطلب، فسيسجّل Fortify دخول المستخدم في الحارس المضبوط ويُرجع أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة إعادة توجيه إلى الوجهة المقصودة في الطلبات العادية.
- استجابة HTTP برمز `200` تحتوي على حمولة JSON فيها المفتاح `redirect` في طلبات XHR.

</div>

<a name="confirming-password-with-passkeys"></a>
### تأكيد كلمة المرور باستخدام مفاتيح المرور

في الجلسات المصادَق عليها، يوفّر Fortify نقاط نهاية لتأكيد مفتاح المرور تلبّي متطلب تأكيد كلمة المرور في Laravel للجلسة الحالية.

للتأكيد بمفتاح مرور، ينبغي أن يرسل تطبيقك أولًا طلب GET إلى `/passkeys/confirm/options`. تُرجع هذه النقطة خيارات تحدي WebAuthn التي ينبغي أن تمررها واجهتك الأمامية إلى `navigator.credentials.get(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/passkeys/confirm` مع حمولة بيانات الاعتماد.

إذا نجح الطلب، فسيسجّل Fortify أن كلمة المرور مؤكَّدة في الجلسة الحالية ويُرجع أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة إعادة توجيه إلى الوجهة المقصودة في الطلبات العادية.
- استجابة HTTP برمز `200` تحتوي على حمولة JSON فيها المفتاح `redirect` في طلبات XHR.

</div>

<a name="registering-passkeys"></a>
### تسجيل مفاتيح المرور

لتسجيل مفتاح مرور لمستخدم مصادَق عليه، ينبغي أن يرسل تطبيقك أولًا طلب GET إلى `/user/passkeys/options`. تُرجع هذه النقطة خيارات إنشاء WebAuthn التي ينبغي أن تمررها واجهتك الأمامية إلى `navigator.credentials.create(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/user/passkeys` مع حقل `name` وحقل `credential` يحتوي على الكائن [`PublicKeyCredential`](https://developer.mozilla.org/en-US/docs/Web/API/PublicKeyCredential) المُسلسَل (serialized) الذي أرجعه `navigator.credentials.create(...)`.

إذا نجح الطلب، فسيُرجع Fortify أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة إعادة توجيه إلى الصفحة السابقة مع الحالة `passkey-registered` في الجلسة في الطلبات العادية.
- استجابة HTTP برمز `200` مع حمولة JSON تحتوي على المفتاح `status`، إضافةً إلى `id` و`name` الخاصين بمفتاح المرور المسجَّل حديثًا.

</div>

<a name="deleting-passkeys"></a>
### حذف مفاتيح المرور

لحذف مفتاح مرور، ينبغي أن يرسل تطبيقك طلب DELETE إلى `/user/passkeys/{passkey}`.

إذا نجح الطلب، فسيُرجع Fortify أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة إعادة توجيه إلى الصفحة السابقة مع الحالة `passkey-deleted` في الجلسة في الطلبات العادية.
- استجابة HTTP برمز `200` مع حمولة JSON تحتوي على المفتاح `status` في طلبات XHR.

</div>

<a name="registration"></a>
## التسجيل

لبدء تنفيذ وظيفة التسجيل في تطبيقنا، علينا إخبار Fortify كيف يُرجع عرض «التسجيل». تذكّر أن Fortify مكتبة مصادقة بلا واجهة. وإذا أردت تنفيذًا جاهزًا للواجهة الأمامية لميزات المصادقة في Laravel، فاستخدم [حزمة بداية](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق تصيير جميع عروض Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider`:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::registerView(function () {
        return view('auth.register');
    });

    // ...
}
```

سيتولى Fortify تعريف المسار `/register` الذي يُرجع هذا العرض. ينبغي أن يتضمن القالب `register` لديك نموذج HTML يرسل طلب POST إلى نقطة النهاية `/register` التي يعرّفها Fortify.

تتوقع نقطة النهاية `/register` الحقول التالية: سلسلة نصية `name`، وسلسلة نصية للبريد الإلكتروني / اسم المستخدم، و`password`، و`password_confirmation`. ويجب أن يطابق اسم حقل البريد الإلكتروني / اسم المستخدم قيمة الإعداد `username` المعرّفة في ملف الإعدادات `fortify` الخاص بتطبيقك.

إذا نجحت محاولة التسجيل، فسيعيد Fortify توجيه المستخدم إلى URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز 201.

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة التسجيل وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في [قوالب Blade](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.

<a name="customizing-registration"></a>
### تخصيص التسجيل

يمكن تخصيص عملية التحقق من بيانات المستخدم وإنشائه بتعديل الإجراء `App\Actions\Fortify\CreateNewUser` الذي أُنشئ عند تثبيت Laravel Fortify.

<a name="password-reset"></a>
## إعادة تعيين كلمة المرور

<a name="requesting-a-password-reset-link"></a>
### طلب رابط إعادة تعيين كلمة المرور

لبدء تنفيذ وظيفة إعادة تعيين كلمة المرور في تطبيقنا، علينا إخبار Fortify كيف يُرجع عرض «نسيت كلمة المرور». تذكّر أن Fortify مكتبة مصادقة بلا واجهة. وإذا أردت تنفيذًا جاهزًا للواجهة الأمامية لميزات المصادقة في Laravel، فاستخدم [حزمة بداية](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق تصيير جميع عروض Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::requestPasswordResetLinkView(function () {
        return view('auth.forgot-password');
    });

    // ...
}
```

سيتولى Fortify تعريف نقطة النهاية `/forgot-password` التي تُرجع هذا العرض. ينبغي أن يتضمن القالب `forgot-password` لديك نموذج HTML يرسل طلب POST إلى نقطة النهاية `/forgot-password`.

تتوقع نقطة النهاية `/forgot-password` حقلًا نصيًا `email`. ويجب أن يطابق اسم هذا الحقل / عمود قاعدة البيانات قيمة الإعداد `email` في ملف الإعدادات `fortify` الخاص بتطبيقك.

<a name="handling-the-password-reset-link-request-response"></a>
#### معالجة استجابة طلب رابط إعادة تعيين كلمة المرور

إذا نجح طلب رابط إعادة تعيين كلمة المرور، فسيعيد Fortify توجيه المستخدم إلى نقطة النهاية `/forgot-password` ويرسل إليه بريدًا إلكترونيًا فيه رابط آمن يستطيع استخدامه لإعادة تعيين كلمة مروره. وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز 200.

بعد إعادة التوجيه إلى نقطة النهاية `/forgot-password` إثر طلب ناجح، يمكن استخدام متغير الجلسة `status` لعرض حالة محاولة طلب رابط إعادة تعيين كلمة المرور.

ستطابق قيمة متغير الجلسة `$status` أحد نصوص الترجمة المعرّفة في [ملف اللغة](/docs/{{version}}/localization) `passwords` الخاص بتطبيقك. وإذا أردت تخصيص هذه القيمة ولم تنشر ملفات اللغة في Laravel، فيمكنك ذلك عبر أمر Artisan المسمى `lang:publish`:

```html
@if (session('status'))
    <div class="mb-4 font-medium text-sm text-green-600">
        {{ session('status') }}
    </div>
@endif
```

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة طلب رابط إعادة تعيين كلمة المرور وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في [قوالب Blade](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.

<a name="resetting-the-password"></a>
### إعادة تعيين كلمة المرور

لإكمال تنفيذ وظيفة إعادة تعيين كلمة المرور في تطبيقنا، علينا إخبار Fortify كيف يُرجع عرض «إعادة تعيين كلمة المرور».

يمكن تخصيص منطق تصيير جميع عروض Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Fortify;
use Illuminate\Http\Request;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::resetPasswordView(function (Request $request) {
        return view('auth.reset-password', ['request' => $request]);
    });

    // ...
}
```

سيتولى Fortify تعريف المسار الذي يعرض هذا العرض. ينبغي أن يتضمن القالب `reset-password` لديك نموذج HTML يرسل طلب POST إلى `/reset-password`.

تتوقع نقطة النهاية `/reset-password` حقلًا نصيًا `email`، وحقل `password`، وحقل `password_confirmation`، وحقلًا مخفيًا اسمه `token` يحتوي على قيمة `request()->route('token')`. ويجب أن يطابق اسم حقل «البريد الإلكتروني» / عمود قاعدة البيانات قيمة الإعداد `email` المعرّفة في ملف الإعدادات `fortify` الخاص بتطبيقك.

<a name="handling-the-password-reset-response"></a>
#### معالجة استجابة إعادة تعيين كلمة المرور

إذا نجح طلب إعادة تعيين كلمة المرور، فسيعيد Fortify التوجيه إلى المسار `/login` ليتمكن المستخدم من تسجيل الدخول بكلمة مروره الجديدة. كما سيُضبط متغير الجلسة `status` لتتمكن من عرض حالة نجاح إعادة التعيين في شاشة تسجيل الدخول:

```blade
@if (session('status'))
    <div class="mb-4 font-medium text-sm text-green-600">
        {{ session('status') }}
    </div>
@endif
```

وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز 200.

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة إعادة تعيين كلمة المرور وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في [قوالب Blade](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.

<a name="customizing-password-resets"></a>
### تخصيص إعادة تعيين كلمة المرور

يمكن تخصيص عملية إعادة تعيين كلمة المرور بتعديل الإجراء `App\Actions\Fortify\ResetUserPassword` الذي أُنشئ عند تثبيت Laravel Fortify.

<a name="email-verification"></a>
## التحقق من البريد الإلكتروني

بعد التسجيل، قد ترغب في أن يتحقق المستخدمون من عناوين بريدهم الإلكتروني قبل أن يواصلوا استخدام تطبيقك. للبدء، تأكد من تفعيل الميزة `emailVerification` في المصفوفة `features` في ملف الإعدادات `fortify`. بعد ذلك، تأكد من أن الصنف `App\Models\User` ينفّذ الواجهة `Illuminate\Contracts\Auth\MustVerifyEmail`.

بمجرد إكمال خطوتي الإعداد هاتين، سيتلقى المستخدمون المسجَّلون حديثًا بريدًا إلكترونيًا يطلب منهم التحقق من ملكية عنوان بريدهم. لكن علينا إخبار Fortify كيف يعرض شاشة التحقق من البريد الإلكتروني التي تُعلم المستخدم بأن عليه النقر على رابط التحقق في البريد.

يمكن تخصيص منطق تصيير جميع عروض Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::verifyEmailView(function () {
        return view('auth.verify-email');
    });

    // ...
}
```

سيتولى Fortify تعريف المسار الذي يعرض هذا العرض عندما تعيد البرمجية الوسيطة `verified` المضمّنة في Laravel توجيه المستخدم إلى نقطة النهاية `/email/verify`.

ينبغي أن يتضمن القالب `verify-email` لديك رسالة توضيحية تطلب من المستخدم النقر على رابط التحقق من البريد الإلكتروني الذي أُرسل إلى عنوان بريده.

<a name="resending-email-verification-links"></a>
#### إعادة إرسال روابط التحقق من البريد الإلكتروني

إن شئت، يمكنك إضافة زر في القالب `verify-email` الخاص بتطبيقك يرسل طلب POST إلى نقطة النهاية `/email/verification-notification`. وعندما تستقبل هذه النقطة طلبًا، يُرسل رابط تحقق جديد إلى بريد المستخدم، ما يتيح له الحصول على رابط جديد إذا حُذف الرابط السابق عن طريق الخطأ أو فُقد.

وإذا نجح طلب إعادة إرسال بريد رابط التحقق، فسيعيد Fortify توجيه المستخدم إلى نقطة النهاية `/email/verify` مع متغير الجلسة `status`، ما يتيح لك عرض رسالة توضيحية تُعلم المستخدم بنجاح العملية. وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز 202:

```blade
@if (session('status') == 'verification-link-sent')
    <div class="mb-4 font-medium text-sm text-green-600">
        A new email verification link has been emailed to you!
    </div>
@endif
```

<a name="protecting-routes"></a>
### حماية المسارات

لتحديد أن مسارًا أو مجموعة مسارات تتطلب أن يكون المستخدم قد تحقق من عنوان بريده الإلكتروني، ألحق البرمجية الوسيطة `verified` المضمّنة في Laravel بالمسار. يسجّل Laravel الاسم المستعار `verified` للبرمجية الوسيطة تلقائيًا، وهو اسم مستعار للبرمجية الوسيطة `Illuminate\Auth\Middleware\EnsureEmailIsVerified`:

```php
Route::get('/dashboard', function () {
    // ...
})->middleware(['verified']);
```

<a name="password-confirmation"></a>
## تأكيد كلمة المرور

أثناء بناء تطبيقك، قد تكون لديك أحيانًا إجراءات ينبغي أن تتطلب من المستخدم تأكيد كلمة مروره قبل تنفيذها. وعادةً ما تُحمى هذه المسارات بالبرمجية الوسيطة `password.confirm` المضمّنة في Laravel.

لبدء تنفيذ وظيفة تأكيد كلمة المرور، علينا إخبار Fortify كيف يُرجع عرض «تأكيد كلمة المرور» في تطبيقنا. تذكّر أن Fortify مكتبة مصادقة بلا واجهة. وإذا أردت تنفيذًا جاهزًا للواجهة الأمامية لميزات المصادقة في Laravel، فاستخدم [حزمة بداية](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق تصيير جميع عروض Fortify باستخدام التوابع المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

```php
use Laravel\Fortify\Fortify;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Fortify::confirmPasswordView(function () {
        return view('auth.confirm-password');
    });

    // ...
}
```

سيتولى Fortify تعريف نقطة النهاية `/user/confirm-password` التي تُرجع هذا العرض. ينبغي أن يتضمن القالب `confirm-password` لديك نموذج HTML يرسل طلب POST إلى نقطة النهاية `/user/confirm-password`. تتوقع هذه النقطة حقل `password` يحتوي على كلمة المرور الحالية للمستخدم.

إذا طابقت كلمة المرور كلمة مرور المستخدم الحالية، فسيعيد Fortify توجيه المستخدم إلى المسار الذي كان يحاول الوصول إليه. وإذا كان الطلب طلب XHR، فستُرجع استجابة HTTP برمز 201.

وإذا لم ينجح الطلب، فسيُعاد توجيه المستخدم إلى شاشة تأكيد كلمة المرور وستتوفر لك أخطاء التحقق من الصحة عبر المتغير المشترك `$errors` في قوالب Blade. أما في حالة طلب XHR، فستُرجع أخطاء التحقق من الصحة مع استجابة HTTP برمز 422.
