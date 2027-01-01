# Laravel Fortify

- [مقدمة](#introduction)
    - [ما هو Fortify؟](#what-is-fortify)
    - [متى أستخدم Fortify؟](#when-should-i-use-fortify)
- [التثبيت](#installation)
    - [ميزات Fortify](#fortify-features)
    - [تعطيل الـ views](#disabling-views)
- [المصادقة](#authentication)
    - [تخصيص مصادقة المستخدم](#customizing-user-authentication)
    - [تخصيص خط معالجة المصادقة](#customizing-the-authentication-pipeline)
    - [تخصيص الـ redirects](#customizing-authentication-redirects)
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

[Laravel Fortify](https://github.com/laravel/fortify) هو تنفيذ في الـ backend للمصادقة (authentication) في Laravel لا يرتبط بـ frontend معين. يسجّل Fortify الـ routes والـ controllers اللازمة لتنفيذ جميع ميزات المصادقة في Laravel، ومنها تسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها. وبعد تثبيت Fortify، يمكنك تشغيل أمر Artisan المسمى `route:list` لرؤية الـ routes التي سجّلها.

بما أن Fortify لا يوفّر واجهة مستخدم خاصة به، فهو مصمم ليُستخدم مع واجهة المستخدم الخاصة بك التي ترسل طلبات (request) إلى الـ routes التي يسجّلها. وسنشرح في بقية هذا التوثيق كيفية إرسال الطلبات إلى هذه الـ routes تحديدًا.

> [!NOTE]
> تذكّر أن Fortify هو package مصمم ليمنحك بداية سريعة في تنفيذ ميزات المصادقة في Laravel. **ولست مضطرًا إلى استخدامه.** يمكنك دائمًا التعامل يدويًا مع خدمات المصادقة في Laravel باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

<a name="what-is-fortify"></a>
### ما هو Fortify؟

كما ذكرنا سابقًا، Laravel Fortify هو تنفيذ في الـ backend للمصادقة (authentication) في Laravel لا يرتبط بـ frontend معين. يسجّل Fortify الـ routes والـ controllers اللازمة لتنفيذ جميع ميزات المصادقة في Laravel، ومنها تسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها.

**لا يلزمك استخدام Fortify لتستفيد من ميزات المصادقة في Laravel.** يمكنك دائمًا التعامل يدويًا مع خدمات المصادقة في Laravel باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

إذا كنت جديدًا على Laravel، فقد ترغب في استكشاف [الـ application starter kits لدينا](/docs/{{version}}/starter-kits). تستخدم الـ starter kits في Laravel الـ package Fortify داخليًا لتوفير هيكل المصادقة في تطبيقك، بما في ذلك واجهة مستخدم مبنية باستخدام [Tailwind CSS](https://tailwindcss.com). وهذا يتيح لك دراسة ميزات المصادقة في Laravel والتعوّد عليها.

يأخذ Laravel Fortify في جوهره الـ routes والـ controllers الخاصة بالـ starter kits ويقدّمها في package لا يتضمن واجهة مستخدم. وهذا يتيح لك أن تهيّئ بسرعة تنفيذ الـ backend لطبقة المصادقة في تطبيقك دون أن تتقيّد بأي خيارات محددة للـ frontend.

<a name="when-should-i-use-fortify"></a>
### متى أستخدم Fortify؟

قد تتساءل متى يكون استخدام Laravel Fortify مناسبًا. أولًا، إذا كنت تستخدم إحدى الـ [application starter kits](/docs/{{version}}/starter-kits) في Laravel، فلا حاجة إلى تثبيت Laravel Fortify، لأن جميع الـ starter kits تستخدمه وتوفّر بالفعل تنفيذًا كاملًا للمصادقة (authentication).

وإذا كنت لا تستخدم application starter kit وكان تطبيقك يحتاج إلى ميزات المصادقة، فلديك خياران: أن تنفّذ ميزات المصادقة في تطبيقك يدويًا، أو أن تستخدم Laravel Fortify ليوفّر تنفيذ الـ backend لهذه الميزات.

وإذا اخترت تثبيت Fortify، فستُرسل واجهة المستخدم الخاصة بك طلبات (request) إلى الـ routes الخاصة بالمصادقة في Fortify الموضّحة في هذا التوثيق من أجل مصادقة المستخدمين وتسجيلهم.

وإذا اخترت التعامل يدويًا مع خدمات المصادقة في Laravel بدل استخدام Fortify، فيمكنك ذلك باتباع التوثيق المتاح في [المصادقة](/docs/{{version}}/authentication) و[إعادة تعيين كلمات المرور](/docs/{{version}}/passwords) و[التحقق من البريد الإلكتروني](/docs/{{version}}/verification).

<a name="laravel-fortify-and-laravel-sanctum"></a>
#### Laravel Fortify وLaravel Sanctum

يلتبس على بعض المطورين الفرق بين [Laravel Sanctum](/docs/{{version}}/sanctum) وLaravel Fortify. فبما أن كلا الـ packages يحلّ مشكلة مختلفة لكنها مترابطة، فإن Laravel Fortify وLaravel Sanctum ليسا من الـ packages المتنافية ولا المتنافسة.

يقتصر دور Laravel Sanctum على إدارة الـ API tokens ومصادقة (authentication) المستخدمين الحاليين باستخدام الـ session cookies أو الـ tokens. ولا يوفّر Sanctum أي routes تتولى تسجيل المستخدمين أو إعادة تعيين كلمة المرور وما شابه.

وإذا كنت تحاول بناء طبقة المصادقة يدويًا لتطبيق يقدّم API أو يعمل كـ backend لتطبيق من صفحة واحدة (single-page application)، فمن الممكن تمامًا أن تستخدم الاثنين معًا: Laravel Fortify (لتسجيل المستخدمين وإعادة تعيين كلمة المرور وغيرها) وLaravel Sanctum (لإدارة الـ API tokens ومصادقة الـ session).

<a name="installation"></a>
## التثبيت

للبدء، ثبّت Fortify باستخدام مدير الـ packages Composer:

```shell
composer require laravel/fortify
```

بعد ذلك، انشر موارد Fortify باستخدام أمر Artisan المسمى `fortify:install`:

```shell
php artisan fortify:install
```

سينشر هذا الأمر الـ actions الخاصة بـ Fortify في المجلد `app/Actions` في تطبيقك، وسيُنشأ هذا المجلد إن لم يكن موجودًا. كما سيُنشر `FortifyServiceProvider` وملف الإعدادات وجميع الـ migrations اللازمة لقاعدة البيانات.

بعد ذلك، ينبغي أن تشغّل الـ migrations لقاعدة بياناتك:

```shell
php artisan migrate
```

<a name="fortify-features"></a>
### ميزات Fortify

يحتوي ملف الإعدادات `fortify` على مصفوفة (array) الإعدادات `features`. تحدد هذه المصفوفة الـ routes / الميزات الخاصة بالـ backend التي سيتيحها Fortify افتراضيًا. نوصي بتفعيل الميزات التالية فقط، وهي ميزات المصادقة (authentication) الأساسية التي توفرها معظم تطبيقات Laravel:

```php
'features' => [
    Features::registration(),
    Features::resetPasswords(),
    Features::emailVerification(),
],
```

<a name="disabling-views"></a>
### تعطيل الـ views

يعرّف Fortify افتراضيًا routes مخصصة لإرجاع views، مثل شاشة تسجيل الدخول وشاشة التسجيل. لكن إذا كنت تبني تطبيقًا من صفحة واحدة تقوده JavaScript، فقد لا تحتاج إلى هذه الـ routes. ولهذا يمكنك تعطيلها كليًا بضبط قيمة الإعداد `views` في ملف الإعدادات `config/fortify.php` الخاص بتطبيقك على `false`:

```php
'views' => false,
```

<a name="disabling-views-and-password-reset"></a>
#### تعطيل الـ views وإعادة تعيين كلمة المرور

إذا اخترت تعطيل الـ views الخاصة بـ Fortify وكنت ستنفّذ ميزات إعادة تعيين كلمة المرور في تطبيقك، فما زال عليك تعريف route باسم `password.reset` مسؤول عن عرض الـ view الخاص بـ «إعادة تعيين كلمة المرور» في تطبيقك. وهذا ضروري لأن إشعار `Illuminate\Auth\Notifications\ResetPassword` في Laravel يولّد الـ URL الخاص بإعادة تعيين كلمة المرور عبر الـ named route `password.reset`.

<a name="authentication"></a>
## المصادقة

للبدء، علينا إخبار Fortify كيف يُرجع الـ view الخاص بـ «تسجيل الدخول». تذكّر أن Fortify مكتبة مصادقة (authentication) بلا واجهة (headless). وإذا أردت تنفيذًا للـ frontend جاهزًا لميزات المصادقة في Laravel، فاستخدم [application starter kit](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق عمل render لجميع الـ views الخاصة بالمصادقة باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك. وسيتولى Fortify تعريف الـ route `/login` الذي يُرجع هذا الـ view:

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

ينبغي أن يتضمن الـ login template لديك نموذج HTML يرسل طلب (request) POST إلى `/login`. يتوقع الـ endpoint `/login` سلسلة نصية (string) `email` / `username` وحقل `password`. ويجب أن يطابق اسم حقل البريد الإلكتروني / اسم المستخدم القيمة `username` في ملف الإعدادات `config/fortify.php`. كما يمكن تمرير حقل `remember` بقيمة منطقية (boolean) للدلالة على أن المستخدم يريد استخدام ميزة «تذكّرني» التي يوفرها Laravel.

إذا نجحت محاولة تسجيل الدخول، فسيعمل Fortify redirect للمستخدم إلى الـ URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب تسجيل الدخول طلب XHR، فستُرجع استجابة (response) HTTP برمز 200.

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم مرة أخرى إلى شاشة تسجيل الدخول وستتوفر لك أخطاء التحقق (validation) عبر المتغير (variable) المشترك `$errors` في [الـ Blade templates](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.

<a name="customizing-user-authentication"></a>
### تخصيص مصادقة المستخدم

يجلب Fortify المستخدم ويصادق عليه تلقائيًا بناءً على بيانات الاعتماد المقدمة والـ guard الخاص بالمصادقة (authentication) المضبوط في تطبيقك. لكنك قد ترغب أحيانًا في التحكم الكامل بطريقة المصادقة على بيانات تسجيل الدخول وجلب المستخدمين. ولحسن الحظ، يتيح لك Fortify تحقيق ذلك بسهولة باستخدام الدالة `Fortify::authenticateUsing`.

تقبل هذه الدالة closure يستقبل طلب (request) HTTP الوارد. ويتولى الـ closure التحقق (validation) من بيانات تسجيل الدخول المرفقة بالطلب وإرجاع نسخة (instance) المستخدم المرتبطة بها. وإذا كانت بيانات الاعتماد غير صحيحة أو لم يُعثر على مستخدم، فينبغي أن يُرجع الـ closure `null` أو `false`. وعادةً ما ينبغي استدعاء هذه الدالة من الدالة `boot` في `FortifyServiceProvider`:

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
#### الـ guard الخاص بالمصادقة

يمكنك تخصيص الـ guard الخاص بالمصادقة (authentication) الذي يستخدمه Fortify في ملف الإعدادات `fortify` الخاص بتطبيقك. لكن عليك التأكد من أن الـ guard المضبوط ينفّذ (implement) الواجهة `Illuminate\Contracts\Auth\StatefulGuard`. وإذا كنت تحاول استخدام Laravel Fortify لمصادقة تطبيق SPA، فاستخدم الـ guard الافتراضي `web` في Laravel مع [Laravel Sanctum](https://laravel.com/docs/sanctum).

<a name="customizing-the-authentication-pipeline"></a>
### تخصيص خط معالجة المصادقة

يصادق Laravel Fortify على طلبات (request) تسجيل الدخول عبر خط معالجة (pipeline) من الأصناف (class) القابلة للاستدعاء (invokable). وإن شئت، يمكنك تعريف خط معالجة مخصص من الأصناف تُمرَّر عبره طلبات تسجيل الدخول. ينبغي أن يحتوي كل صنف على الدالة `__invoke` التي تستقبل النسخة (instance) الواردة من `Illuminate\Http\Request` ومتغيرًا `$next` يُستدعى لتمرير الطلب إلى الصنف التالي في خط المعالجة، وذلك على غرار [الـ middleware](/docs/{{version}}/middleware).

لتعريف خط المعالجة المخصص، يمكنك استخدام الدالة `Fortify::authenticateThrough`. تقبل هذه الدالة closure ينبغي أن يُرجع مصفوفة (array) الأصناف التي يُمرَّر عبرها طلب تسجيل الدخول. وعادةً ما ينبغي استدعاء هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك.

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

#### الـ throttling لمحاولات المصادقة

يعمل Fortify افتراضيًا throttle لمحاولات المصادقة (authentication) باستخدام الـ middleware `EnsureLoginIsNotThrottled`. ويعمل هذا الـ middleware throttle للمحاولات الخاصة بكل توليفة فريدة من اسم المستخدم وعنوان IP.

قد تحتاج بعض التطبيقات إلى أسلوب مختلف في الـ throttling لمحاولات المصادقة، كالـ throttling بعنوان IP وحده. لذلك يتيح لك Fortify تحديد [الـ rate limiter](/docs/{{version}}/routing#rate-limiting) الخاص بك عبر خيار الإعدادات `fortify.limiters.login`.

وعند ضبط rate limiter مخصص لتسجيل الدخول، يطبّق Fortify تلقائيًا الـ middleware `throttle` المقابل على الـ route الخاص بتسجيل الدخول فيه، فلا حاجة إلى إرفاق هذا الـ middleware يدويًا.

هذا الخيار متاح في ملف الإعدادات `config/fortify.php` الخاص بتطبيقك.

> [!NOTE]
> سيوفر الجمع بين الـ throttling و[المصادقة الثنائية](/docs/{{version}}/fortify#two-factor-authentication) وجدار حماية تطبيقات الويب الخارجي (WAF) أقوى دفاع لمستخدمي تطبيقك الشرعيين.

<a name="customizing-authentication-redirects"></a>
### تخصيص الـ redirects

إذا نجحت محاولة تسجيل الدخول، فسيعمل Fortify redirect للمستخدم إلى الـ URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب (request) تسجيل الدخول طلب XHR، فستُرجع استجابة (response) HTTP برمز 200. وبعد أن يسجّل المستخدم خروجه من التطبيق، سيعمل redirect للمستخدم إلى الـ URI `/`.

وإذا احتجت إلى تخصيص متقدم لهذا السلوك، فيمكنك ربط تنفيذات للـ contracts `LoginResponse` و`LogoutResponse` في [الـ service container](/docs/{{version}}/container) في Laravel. وعادةً ما ينبغي فعل ذلك داخل الدالة `register` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

عند تفعيل ميزة المصادقة (authentication) الثنائية في Fortify، يُطلب من المستخدم إدخال token رقمي من ستة أرقام أثناء عملية المصادقة. يُولَّد هذا الـ token باستخدام كلمة مرور لمرة واحدة قائمة على الوقت (TOTP)، ويمكن الحصول عليها من أي تطبيق مصادقة للجوال متوافق مع TOTP مثل Google Authenticator.

قبل البدء، تأكد أولًا من أن الـ model `App\Models\User` في تطبيقك يستخدم الـ trait `Laravel\Fortify\TwoFactorAuthenticatable`:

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

لبدء تفعيل المصادقة (authentication) الثنائية، ينبغي أن يرسل تطبيقك طلب (request) POST إلى الـ endpoint `/user/two-factor-authentication` الذي يعرّفه Fortify. إذا نجح الطلب، فسيعمل Fortify redirect للمستخدم إلى الـ URL السابق وسيُضبط متغير (variable) الـ session `status` على القيمة `two-factor-authentication-enabled`. يمكنك التحقق من متغير الـ session `status` هذا في الـ templates لديك لعرض رسالة النجاح المناسبة. وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز `200`.

بعد أن يختار المستخدم تفعيل المصادقة الثنائية، ما زال عليه «تأكيد» إعداداتها بتقديم رمز مصادقة ثنائية صالح. لذلك ينبغي أن توضح رسالة «النجاح» لديك للمستخدم أن تأكيد المصادقة الثنائية ما زال مطلوبًا:

```html
@if (session('status') == 'two-factor-authentication-enabled')
    <div class="mb-4 font-medium text-sm">
        Please finish configuring two-factor authentication below.
    </div>
@endif
```

بعد ذلك، ينبغي أن تعرض رمز QR الخاص بالمصادقة الثنائية ليمسحه المستخدم ضوئيًا في تطبيق المصادقة لديه. وإذا كنت تستخدم Blade لعمل render للـ frontend الخاص بتطبيقك، فيمكنك جلب رمز QR بصيغة SVG باستخدام الدالة `twoFactorQrCodeSvg` المتاحة في نسخة (instance) المستخدم:

```php
$request->user()->twoFactorQrCodeSvg();
```

وإذا كنت تبني frontend يعمل بـ JavaScript، فيمكنك إرسال طلب XHR من نوع GET إلى الـ endpoint `/user/two-factor-qr-code` لجلب رمز QR الخاص بالمصادقة الثنائية للمستخدم. سيُرجع هذا الـ endpoint كائن (object) JSON يحتوي على المفتاح `svg`.

<a name="confirming-two-factor-authentication"></a>
#### تأكيد المصادقة الثنائية

إلى جانب عرض رمز QR الخاص بالمصادقة (authentication) الثنائية للمستخدم، ينبغي أن توفر حقل إدخال نصي يقدّم فيه المستخدم رمز مصادقة صالحًا ليؤكد إعدادات المصادقة الثنائية. ينبغي أن يصل هذا الرمز إلى تطبيق Laravel عبر طلب (request) POST إلى الـ endpoint `/user/confirmed-two-factor-authentication` الذي يعرّفه Fortify.

إذا نجح الطلب، فسيعمل Fortify redirect للمستخدم إلى الـ URL السابق وسيُضبط متغير (variable) الـ session `status` على القيمة `two-factor-authentication-confirmed`:

```html
@if (session('status') == 'two-factor-authentication-confirmed')
    <div class="mb-4 font-medium text-sm">
        Two-factor authentication confirmed and enabled successfully.
    </div>
@endif
```

وإذا أُرسل الطلب إلى الـ endpoint الخاص بتأكيد المصادقة الثنائية عبر XHR، فستُرجع استجابة (response) HTTP برمز `200`.

<a name="displaying-the-recovery-codes"></a>
#### عرض رموز الاسترداد

ينبغي أن تعرض أيضًا رموز الاسترداد الخاصة بالمصادقة (authentication) الثنائية للمستخدم. تتيح هذه الرموز للمستخدم المصادقة إذا فقد الوصول إلى جهازه المحمول. وإذا كنت تستخدم Blade لعمل render للـ frontend الخاص بتطبيقك، فيمكنك الوصول إلى رموز الاسترداد عبر نسخة (instance) المستخدم المصادَق عليه:

```php
(array) $request->user()->recoveryCodes();
```

وإذا كنت تبني frontend يعمل بـ JavaScript، فيمكنك إرسال طلب (request) XHR من نوع GET إلى الـ endpoint `/user/two-factor-recovery-codes`. سيُرجع هذا الـ endpoint مصفوفة (array) JSON تحتوي على رموز الاسترداد الخاصة بالمستخدم.

ولإعادة توليد رموز الاسترداد للمستخدم، ينبغي أن يرسل تطبيقك طلب POST إلى الـ endpoint `/user/two-factor-recovery-codes`.

<a name="authenticating-with-two-factor-authentication"></a>
### المصادقة باستخدام المصادقة الثنائية

أثناء عملية المصادقة (authentication)، سيعمل Fortify redirect للمستخدم تلقائيًا إلى شاشة تحدي المصادقة الثنائية في تطبيقك. لكن إذا كان تطبيقك يرسل طلب (request) تسجيل دخول عبر XHR، فستحتوي استجابة (response) JSON المُرجعة بعد محاولة مصادقة ناجحة على كائن (object) JSON فيه خاصية (property) منطقية (boolean) `two_factor`. ينبغي أن تفحص هذه القيمة لتعرف هل عليك عمل redirect إلى شاشة تحدي المصادقة الثنائية في تطبيقك.

لبدء تنفيذ وظيفة المصادقة الثنائية، علينا إخبار Fortify كيف يُرجع الـ view الخاص بتحدي المصادقة الثنائية. يمكن تخصيص منطق عمل render لجميع الـ views الخاصة بالمصادقة في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

سيتولى Fortify تعريف الـ route `/two-factor-challenge` الذي يُرجع هذا الـ view. ينبغي أن يتضمن الـ template `two-factor-challenge` لديك نموذج HTML يرسل طلب POST إلى الـ endpoint `/two-factor-challenge`. يتوقع الـ action `/two-factor-challenge` حقل `code` يحتوي على token TOTP صالح، أو حقل `recovery_code` يحتوي على أحد رموز الاسترداد الخاصة بالمستخدم.

إذا نجحت محاولة تسجيل الدخول، فسيعمل Fortify redirect للمستخدم إلى الـ URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان طلب تسجيل الدخول طلب XHR، فستُرجع استجابة HTTP برمز 204.

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم مرة أخرى إلى شاشة تحدي المصادقة الثنائية وستتوفر لك أخطاء التحقق (validation) عبر المتغير (variable) المشترك `$errors` في [الـ Blade templates](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.

<a name="disabling-two-factor-authentication"></a>
### تعطيل المصادقة الثنائية

لتعطيل المصادقة (authentication) الثنائية، ينبغي أن يرسل تطبيقك طلب (request) DELETE إلى الـ endpoint `/user/two-factor-authentication`. تذكّر أن الـ endpoints الخاصة بالمصادقة الثنائية في Fortify تتطلب [تأكيد كلمة المرور](#password-confirmation) قبل استدعائها.

<a name="passkeys"></a>
## مفاتيح المرور

يدعم Fortify المصادقة (authentication) بمفاتيح المرور (passkeys) باستخدام WebAuthn. تتيح مفاتيح المرور للمستخدمين المصادقة دون كلمات مرور باستخدام أدوات المصادقة المدمجة في المنصة مثل Face ID وTouch ID وWindows Hello، أو مفاتيح الأمان المادية.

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

بعد ذلك، تأكد من أن الـ model `App\Models\User` في تطبيقك ينفّذ (implement) الواجهة `Laravel\Fortify\Contracts\PasskeyUser` ويستخدم الـ trait `Laravel\Fortify\PasskeyAuthenticatable`:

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

يمكن تخصيص خيارات إعدادات مفاتيح المرور في Fortify باستخدام مصفوفة (array) الإعدادات `passkeys` في ملف `config/fortify.php` الخاص بتطبيقك:

```php
'passkeys' => [
    'relying_party_id' => parse_url(config('app.url'), PHP_URL_HOST),
    'allowed_origins' => [config('app.url')],
    'user_handle_secret' => config('app.key'),
    'timeout' => 60000,
],
```

> [!NOTE]
> يغلّف Fortify الـ Composer package المسمى `laravel/passkeys` ويضبطه لك. وإذا كنت تستخدم ميزة مفاتيح المرور في Fortify، فاضبط مفاتيح المرور عبر ملف `config/fortify.php` في تطبيقك. لا حاجة إلى نشر ملف إعدادات `laravel/passkeys`، وأي قيم تُعرَّف فيه سيتجاوزها (override) Fortify.

ينبغي أن يطابق `relying_party_id` نطاق تطبيقك (domain). وتسرد المصفوفة `allowed_origins` الأصول (origins) التي يجوز للمتصفح أن يُكمل منها تسجيل مفاتيح المرور والمصادقة (authentication) بها. ويُستخدم `user_handle_secret` لاشتقاق معرّفات مستخدمين مبهمة (opaque)، بما يضمن التعرف على المستخدم نفسه عبر عمليات تسجيل مفاتيح المرور المختلفة. ويتحكم الخيار `timeout` في المدة التي يجوز أن تبقى فيها عمليات تسجيل مفاتيح المرور والمصادقة بها نشطة.

يطبّق Fortify rate limiter مخصصًا لمفاتيح المرور على الـ routes الخاصة بتسجيل الدخول بمفاتيح المرور وتأكيدها وتسجيلها. ويمكنك تخصيصه عند الحاجة عبر خيار الإعدادات `fortify.limiters.passkeys` وتعريف مقابل له باستخدام `RateLimiter::for(...)`.

<a name="passkeys-javascript-client"></a>
### عميل JavaScript

إذا كنت تبني frontend مخصصًا، بما في ذلك تطبيق Blade فيه سكربتات تعمل في المتصفح، فيمكنك استخدام الـ package الرسمي [`@laravel/passkeys`](https://www.npmjs.com/package/@laravel/passkeys). يتولى هذا الـ package إجراءات WebAuthn في المتصفح ويرسل الطلبات (request) إلى الـ endpoints الخاصة بمفاتيح المرور في Fortify.

ثبّت الـ package عبر npm:

```shell
npm install @laravel/passkeys
```

بعد ذلك، يمكنك بدء تسجيل مفاتيح المرور والتحقق منها من الـ frontend لديك:

```js
import { Passkeys } from "@laravel/passkeys";

await Passkeys.register({ name: "MacBook Pro" });
await Passkeys.verify();
```

وإذا كان تطبيقك يستخدم قيم URI مخصصة للـ endpoints الخاصة بمفاتيح المرور، فيمكنك تجاوز (override) الـ routes في كل استدعاء على حدة:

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

ويوفّر الـ package أيضًا helpers لـ React وVue وSvelte عبر `@laravel/passkeys/react` و`@laravel/passkeys/vue` و`@laravel/passkeys/svelte`.

<a name="authenticating-with-passkeys"></a>
### المصادقة باستخدام مفاتيح المرور

لمصادقة (authentication) مستخدم باستخدام مفتاح مرور، ينبغي أن يرسل تطبيقك أولًا طلب (request) GET إلى الـ endpoint `/passkeys/login/options`. يُرجع هذا الـ endpoint خيارات تحدي WebAuthn التي ينبغي أن يمررها الـ frontend لديك إلى `navigator.credentials.get(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/passkeys/login` مع الـ payload الخاص ببيانات الاعتماد. ويمكنك أيضًا تضمين حقل `remember` بقيمة منطقية (boolean).

إذا نجح الطلب، فسيسجّل Fortify دخول المستخدم في الـ guard المضبوط ويُرجع أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة (response) redirect إلى الوجهة المقصودة في الطلبات العادية.
- استجابة HTTP برمز `200` تحتوي على payload JSON فيه المفتاح `redirect` في طلبات XHR.

</div>

<a name="confirming-password-with-passkeys"></a>
### تأكيد كلمة المرور باستخدام مفاتيح المرور

في الـ sessions المصادَق عليها، يوفّر Fortify endpoints لتأكيد مفتاح المرور تلبّي متطلب تأكيد كلمة المرور في Laravel للـ session الحالي.

للتأكيد بمفتاح مرور، ينبغي أن يرسل تطبيقك أولًا طلب (request) GET إلى `/passkeys/confirm/options`. يُرجع هذا الـ endpoint خيارات تحدي WebAuthn التي ينبغي أن يمررها الـ frontend لديك إلى `navigator.credentials.get(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/passkeys/confirm` مع الـ payload الخاص ببيانات الاعتماد.

إذا نجح الطلب، فسيسجّل Fortify أن كلمة المرور مؤكَّدة في الـ session الحالي ويُرجع أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة (response) redirect إلى الوجهة المقصودة في الطلبات العادية.
- استجابة HTTP برمز `200` تحتوي على payload JSON فيه المفتاح `redirect` في طلبات XHR.

</div>

<a name="registering-passkeys"></a>
### تسجيل مفاتيح المرور

لتسجيل مفتاح مرور لمستخدم مصادَق عليه، ينبغي أن يرسل تطبيقك أولًا طلب (request) GET إلى `/user/passkeys/options`. يُرجع هذا الـ endpoint خيارات إنشاء WebAuthn التي ينبغي أن يمررها الـ frontend لديك إلى `navigator.credentials.create(...)`.

بعد أن يُرجع المتصفح بيانات الاعتماد، ينبغي أن يرسل تطبيقك طلب POST إلى `/user/passkeys` مع حقل `name` وحقل `credential` يحتوي على كائن [`PublicKeyCredential`](https://developer.mozilla.org/en-US/docs/Web/API/PublicKeyCredential) serialized الذي أرجعه `navigator.credentials.create(...)`.

إذا نجح الطلب، فسيُرجع Fortify أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة (response) redirect إلى الصفحة السابقة مع الحالة `passkey-registered` في الـ session في الطلبات العادية.
- استجابة HTTP برمز `200` مع payload JSON يحتوي على المفتاح `status`، إضافةً إلى `id` و`name` الخاصين بمفتاح المرور المسجَّل حديثًا.

</div>

<a name="deleting-passkeys"></a>
### حذف مفاتيح المرور

لحذف مفتاح مرور، ينبغي أن يرسل تطبيقك طلب (request) DELETE إلى `/user/passkeys/{passkey}`.

إذا نجح الطلب، فسيُرجع Fortify أحد الأمرين:

<div class="content-list" markdown="1">

- استجابة (response) redirect إلى الصفحة السابقة مع الحالة `passkey-deleted` في الـ session في الطلبات العادية.
- استجابة HTTP برمز `200` مع payload JSON يحتوي على المفتاح `status` في طلبات XHR.

</div>

<a name="registration"></a>
## التسجيل

لبدء تنفيذ وظيفة التسجيل في تطبيقنا، علينا إخبار Fortify كيف يُرجع الـ view الخاص بـ «التسجيل». تذكّر أن Fortify مكتبة مصادقة (authentication) بلا واجهة. وإذا أردت تنفيذًا للـ frontend جاهزًا لميزات المصادقة في Laravel، فاستخدم [application starter kit](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق عمل render لجميع الـ views في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider`:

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

سيتولى Fortify تعريف الـ route `/register` الذي يُرجع هذا الـ view. ينبغي أن يتضمن الـ template `register` لديك نموذج HTML يرسل طلب (request) POST إلى الـ endpoint `/register` الذي يعرّفه Fortify.

يتوقع الـ endpoint `/register` الحقول التالية: سلسلة نصية (string) `name`، وسلسلة نصية للبريد الإلكتروني / اسم المستخدم، و`password`، و`password_confirmation`. ويجب أن يطابق اسم حقل البريد الإلكتروني / اسم المستخدم قيمة الإعداد `username` المعرّفة في ملف الإعدادات `fortify` الخاص بتطبيقك.

إذا نجحت محاولة التسجيل، فسيعمل Fortify redirect للمستخدم إلى الـ URI المحدد في خيار الإعدادات `home` في ملف الإعدادات `fortify` الخاص بتطبيقك. وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز 201.

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم مرة أخرى إلى شاشة التسجيل وستتوفر لك أخطاء التحقق (validation) عبر المتغير (variable) المشترك `$errors` في [الـ Blade templates](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.

<a name="customizing-registration"></a>
### تخصيص التسجيل

يمكن تخصيص عملية التحقق (validation) من بيانات المستخدم وإنشائه بتعديل الـ action `App\Actions\Fortify\CreateNewUser` الذي أُنشئ عند تثبيت Laravel Fortify.

<a name="password-reset"></a>
## إعادة تعيين كلمة المرور

<a name="requesting-a-password-reset-link"></a>
### طلب رابط إعادة تعيين كلمة المرور

لبدء تنفيذ وظيفة إعادة تعيين كلمة المرور في تطبيقنا، علينا إخبار Fortify كيف يُرجع الـ view الخاص بـ «نسيت كلمة المرور». تذكّر أن Fortify مكتبة مصادقة (authentication) بلا واجهة. وإذا أردت تنفيذًا للـ frontend جاهزًا لميزات المصادقة في Laravel، فاستخدم [application starter kit](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق عمل render لجميع الـ views في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

سيتولى Fortify تعريف الـ endpoint `/forgot-password` الذي يُرجع هذا الـ view. ينبغي أن يتضمن الـ template `forgot-password` لديك نموذج HTML يرسل طلب (request) POST إلى الـ endpoint `/forgot-password`.

يتوقع الـ endpoint `/forgot-password` حقلًا نصيًا `email`. ويجب أن يطابق اسم هذا الحقل / عمود قاعدة البيانات قيمة الإعداد `email` في ملف الإعدادات `fortify` الخاص بتطبيقك.

<a name="handling-the-password-reset-link-request-response"></a>
#### معالجة استجابة طلب رابط إعادة تعيين كلمة المرور

إذا نجح طلب (request) رابط إعادة تعيين كلمة المرور، فسيعمل Fortify redirect للمستخدم إلى الـ endpoint `/forgot-password` ويرسل إليه بريدًا إلكترونيًا فيه رابط آمن يستطيع استخدامه لإعادة تعيين كلمة مروره. وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز 200.

بعد عمل redirect إلى الـ endpoint `/forgot-password` إثر طلب ناجح، يمكن استخدام متغير (variable) الـ session `status` لعرض حالة محاولة طلب رابط إعادة تعيين كلمة المرور.

ستطابق قيمة متغير الـ session `$status` أحد نصوص الترجمة المعرّفة في [ملف اللغة](/docs/{{version}}/localization) `passwords` الخاص بتطبيقك. وإذا أردت تخصيص هذه القيمة ولم تنشر ملفات اللغة في Laravel، فيمكنك ذلك عبر أمر Artisan المسمى `lang:publish`:

```html
@if (session('status'))
    <div class="mb-4 font-medium text-sm text-green-600">
        {{ session('status') }}
    </div>
@endif
```

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم إلى شاشة طلب رابط إعادة تعيين كلمة المرور وستتوفر لك أخطاء التحقق (validation) عبر المتغير المشترك `$errors` في [الـ Blade templates](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.

<a name="resetting-the-password"></a>
### إعادة تعيين كلمة المرور

لإكمال تنفيذ وظيفة إعادة تعيين كلمة المرور في تطبيقنا، علينا إخبار Fortify كيف يُرجع الـ view الخاص بـ «إعادة تعيين كلمة المرور».

يمكن تخصيص منطق عمل render لجميع الـ views في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

سيتولى Fortify تعريف الـ route الذي يعرض هذا الـ view. ينبغي أن يتضمن الـ template `reset-password` لديك نموذج HTML يرسل طلب (request) POST إلى `/reset-password`.

يتوقع الـ endpoint `/reset-password` حقلًا نصيًا `email`، وحقل `password`، وحقل `password_confirmation`، وحقلًا مخفيًا اسمه `token` يحتوي على قيمة `request()->route('token')`. ويجب أن يطابق اسم حقل «البريد الإلكتروني» / عمود قاعدة البيانات قيمة الإعداد `email` المعرّفة في ملف الإعدادات `fortify` الخاص بتطبيقك.

<a name="handling-the-password-reset-response"></a>
#### معالجة استجابة إعادة تعيين كلمة المرور

إذا نجح طلب (request) إعادة تعيين كلمة المرور، فسيعمل Fortify redirect إلى الـ route `/login` ليتمكن المستخدم من تسجيل الدخول بكلمة مروره الجديدة. كما سيُضبط متغير (variable) الـ session `status` لتتمكن من عرض حالة نجاح إعادة التعيين في شاشة تسجيل الدخول:

```blade
@if (session('status'))
    <div class="mb-4 font-medium text-sm text-green-600">
        {{ session('status') }}
    </div>
@endif
```

وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز 200.

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم مرة أخرى إلى شاشة إعادة تعيين كلمة المرور وستتوفر لك أخطاء التحقق (validation) عبر المتغير المشترك `$errors` في [الـ Blade templates](/docs/{{version}}/validation#quick-displaying-the-validation-errors). أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.

<a name="customizing-password-resets"></a>
### تخصيص إعادة تعيين كلمة المرور

يمكن تخصيص عملية إعادة تعيين كلمة المرور بتعديل الـ action `App\Actions\Fortify\ResetUserPassword` الذي أُنشئ عند تثبيت Laravel Fortify.

<a name="email-verification"></a>
## التحقق من البريد الإلكتروني

بعد التسجيل، قد ترغب في أن يتحقق المستخدمون من عناوين بريدهم الإلكتروني قبل أن يواصلوا استخدام تطبيقك. للبدء، تأكد من تفعيل الميزة `emailVerification` في المصفوفة `features` في ملف الإعدادات `fortify`. بعد ذلك، تأكد من أن الصنف `App\Models\User` ينفّذ (implement) الواجهة `Illuminate\Contracts\Auth\MustVerifyEmail`.

بمجرد إكمال خطوتي الإعداد هاتين، سيتلقى المستخدمون المسجَّلون حديثًا بريدًا إلكترونيًا يطلب منهم التحقق من ملكية عنوان بريدهم. لكن علينا إخبار Fortify كيف يعرض شاشة التحقق من البريد الإلكتروني التي تُعلم المستخدم بأن عليه النقر على رابط التحقق في البريد.

يمكن تخصيص منطق عمل render لجميع الـ views في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

سيتولى Fortify تعريف الـ route الذي يعرض هذا الـ view عندما يعمل الـ middleware `verified` المضمّن في Laravel redirect للمستخدم إلى الـ endpoint `/email/verify`.

ينبغي أن يتضمن الـ template `verify-email` لديك رسالة توضيحية تطلب من المستخدم النقر على رابط التحقق من البريد الإلكتروني الذي أُرسل إلى عنوان بريده.

<a name="resending-email-verification-links"></a>
#### إعادة إرسال روابط التحقق من البريد الإلكتروني

إن شئت، يمكنك إضافة زر في الـ template `verify-email` الخاص بتطبيقك يرسل طلب (request) POST إلى الـ endpoint `/email/verification-notification`. وعندما يستقبل هذا الـ endpoint طلبًا، يُرسل رابط تحقق جديد إلى بريد المستخدم، ما يتيح له الحصول على رابط جديد إذا حُذف الرابط السابق عن طريق الخطأ أو فُقد.

وإذا نجح طلب إعادة إرسال بريد رابط التحقق، فسيعمل Fortify redirect للمستخدم إلى الـ endpoint `/email/verify` مع متغير (variable) الـ session `status`، ما يتيح لك عرض رسالة توضيحية تُعلم المستخدم بنجاح العملية. وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز 202:

```blade
@if (session('status') == 'verification-link-sent')
    <div class="mb-4 font-medium text-sm text-green-600">
        A new email verification link has been emailed to you!
    </div>
@endif
```

<a name="protecting-routes"></a>
### حماية المسارات

لتحديد أن route أو مجموعة من الـ routes تتطلب أن يكون المستخدم قد تحقق من عنوان بريده الإلكتروني، ألحق الـ middleware `verified` المضمّن في Laravel بالـ route. يسجّل Laravel الاسم المستعار `verified` للـ middleware تلقائيًا، وهو اسم مستعار (alias) للـ middleware `Illuminate\Auth\Middleware\EnsureEmailIsVerified`:

```php
Route::get('/dashboard', function () {
    // ...
})->middleware(['verified']);
```

<a name="password-confirmation"></a>
## تأكيد كلمة المرور

أثناء بناء تطبيقك، قد تكون لديك أحيانًا إجراءات ينبغي أن تتطلب من المستخدم تأكيد كلمة مروره قبل تنفيذها. وعادةً ما تُحمى هذه الـ routes بالـ middleware `password.confirm` المضمّن في Laravel.

لبدء تنفيذ وظيفة تأكيد كلمة المرور، علينا إخبار Fortify كيف يُرجع الـ view الخاص بـ «تأكيد كلمة المرور» في تطبيقنا. تذكّر أن Fortify مكتبة مصادقة (authentication) بلا واجهة. وإذا أردت تنفيذًا للـ frontend جاهزًا لميزات المصادقة في Laravel، فاستخدم [application starter kit](/docs/{{version}}/starter-kits).

يمكن تخصيص منطق عمل render لجميع الـ views في Fortify باستخدام دوال الصنف (method) المناسبة المتاحة في الصنف `Laravel\Fortify\Fortify`. وعادةً ما ينبغي أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\FortifyServiceProvider` في تطبيقك:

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

سيتولى Fortify تعريف الـ endpoint `/user/confirm-password` الذي يُرجع هذا الـ view. ينبغي أن يتضمن الـ template `confirm-password` لديك نموذج HTML يرسل طلب (request) POST إلى الـ endpoint `/user/confirm-password`. يتوقع هذا الـ endpoint حقل `password` يحتوي على كلمة المرور الحالية للمستخدم.

إذا طابقت كلمة المرور كلمة مرور المستخدم الحالية، فسيعمل Fortify redirect للمستخدم إلى الـ route الذي كان يحاول الوصول إليه. وإذا كان الطلب طلب XHR، فستُرجع استجابة (response) HTTP برمز 201.

وإذا لم ينجح الطلب، فسيعمل Fortify redirect للمستخدم إلى شاشة تأكيد كلمة المرور وستتوفر لك أخطاء التحقق (validation) عبر المتغير (variable) المشترك `$errors` في الـ Blade templates. أما في حالة طلب XHR، فستُرجع أخطاء التحقق مع استجابة HTTP برمز 422.
