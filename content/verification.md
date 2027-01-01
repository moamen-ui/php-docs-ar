# التحقق من البريد الإلكتروني

- [مقدمة](#introduction)
    - [تجهيز الـ model](#model-preparation)
    - [تجهيز قاعدة البيانات](#database-preparation)
- [الـ routing](#verification-routing)
    - [إشعار التحقق من البريد الإلكتروني](#the-email-verification-notice)
    - [معالج التحقق من البريد الإلكتروني](#the-email-verification-handler)
    - [إعادة إرسال رسالة التحقق](#resending-the-verification-email)
    - [حماية الـ routes](#protecting-routes)
- [التخصيص](#customization)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

تتطلب كثير من تطبيقات الويب أن يتحقق المستخدمون من عناوين بريدهم الإلكتروني قبل استخدام التطبيق. وبدلًا من أن تضطر إلى إعادة تنفيذ هذه الميزة يدويًا في كل تطبيق تنشئه، يوفّر Laravel خدمات مدمجة ومريحة لإرسال طلبات (request) التحقق من البريد الإلكتروني والتحقق منها.

> [!NOTE]
> هل تريد البدء بسرعة؟ ثبّت إحدى [الـ starter kits الخاصة بتطبيقات Laravel](/docs/{{version}}/starter-kits) في تطبيق Laravel جديد. ستتولى الـ starter kits تهيئة نظام المصادقة (authentication) بالكامل، بما في ذلك دعم التحقق من البريد الإلكتروني.

<a name="model-preparation"></a>
### تجهيز الـ model

قبل البدء، تأكد من أن الـ model `App\Models\User` ينفّذ (implement) الـ contract `Illuminate\Contracts\Auth\MustVerifyEmail`:

```php
<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    use Notifiable;

    // ...
}
```

بعد إضافة هذه الواجهة (interface) إلى الـ model، سيُرسل تلقائيًا إلى المستخدمين المسجّلين حديثًا بريد إلكتروني يحتوي على رابط التحقق. ويحدث ذلك بسلاسة لأن Laravel يسجّل تلقائيًا [الـ listener](/docs/{{version}}/events) `Illuminate\Auth\Listeners\SendEmailVerificationNotification` للحدث (event) `Illuminate\Auth\Events\Registered`.

إذا كنت تنفّذ التسجيل يدويًا في تطبيقك بدلًا من استخدام [أحد الـ starter kits](/docs/{{version}}/starter-kits)، فعليك التأكد من أنك تعمل dispatch للحدث `Illuminate\Auth\Events\Registered` بعد نجاح تسجيل المستخدم:

```php
use Illuminate\Auth\Events\Registered;

event(new Registered($user));
```

<a name="database-preparation"></a>
### تجهيز قاعدة البيانات

بعد ذلك، يجب أن يحتوي جدول `users` على عمود `email_verified_at` لتخزين تاريخ ووقت التحقق من البريد الإلكتروني للمستخدم. وعادةً يكون هذا العمود مضمّنًا في الـ migration الافتراضي لقاعدة البيانات في Laravel، وهو `0001_01_01_000000_create_users_table.php`.

<a name="verification-routing"></a>
## الـ routing

لتنفيذ التحقق من البريد الإلكتروني بالشكل الصحيح، يجب تعريف ثلاثة routes. أولًا، route لعرض إشعار للمستخدم يطلب منه النقر على رابط التحقق في رسالة التحقق التي أرسلها Laravel إليه بعد التسجيل.

ثانيًا، route لمعالجة الطلبات (request) الناتجة عن نقر المستخدم على رابط التحقق في البريد الإلكتروني.

ثالثًا، route لإعادة إرسال رابط التحقق إذا فقد المستخدم الرابط الأول بالخطأ.

<a name="the-email-verification-notice"></a>
### إشعار التحقق من البريد الإلكتروني

كما ذُكر سابقًا، يجب تعريف route يُرجع view يطلب من المستخدم النقر على رابط التحقق الذي أرسله Laravel إلى بريده بعد التسجيل. ويُعرض هذا الـ view على المستخدمين عندما يحاولون الوصول إلى أجزاء أخرى من التطبيق دون التحقق من بريدهم الإلكتروني أولًا. تذكّر أن الرابط يُرسل تلقائيًا إلى المستخدم ما دام الـ model `App\Models\User` ينفّذ الواجهة `MustVerifyEmail`:

```php
Route::get('/email/verify', function () {
    return view('auth.verify-email');
})->middleware('auth')->name('verification.notice');
```

يجب تسمية الـ route الذي يُرجع إشعار التحقق من البريد الإلكتروني `verification.notice`. ومن المهم أن يُسند إلى الـ route هذا الاسم بالضبط، لأن الـ middleware `verified` [المضمّن مع Laravel](#protecting-routes) سيعمل redirect تلقائيًا إلى اسم هذا الـ route إذا لم يتحقق المستخدم من بريده الإلكتروني.

> [!NOTE]
> عند تنفيذ التحقق من البريد الإلكتروني يدويًا، عليك أنت تعريف محتوى view إشعار التحقق. وإذا أردت هيكلًا جاهزًا يتضمن جميع الـ views اللازمة للمصادقة (authentication) والتحقق، فاطّلع على [الـ starter kits الخاصة بتطبيقات Laravel](/docs/{{version}}/starter-kits).

<a name="the-email-verification-handler"></a>
### معالج التحقق من البريد الإلكتروني

بعد ذلك، نحتاج إلى تعريف route يعالج الطلبات (request) الناتجة عن نقر المستخدم على رابط التحقق المرسل إلى بريده. يجب تسمية هذا الـ route `verification.verify` وإسناد الـ middlewares `auth` و`signed` إليه:

```php
use Illuminate\Foundation\Auth\EmailVerificationRequest;

Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {
    $request->fulfill();

    return redirect('/home');
})->middleware(['auth', 'signed'])->name('verification.verify');
```

قبل المتابعة، لنلقِ نظرة أدق على هذا الـ route. أولًا، ستلاحظ أننا نستخدم نوع الطلب `EmailVerificationRequest` بدلًا من نسخة (instance) `Illuminate\Http\Request` المعتادة. والصنف (class) `EmailVerificationRequest` هو [form request](/docs/{{version}}/validation#form-request-validation) مضمّن مع Laravel. ويتولى هذا الطلب تلقائيًا التحقق (validation) من صحة المعاملين (parameter) `id` و`hash` في الطلب.

بعد ذلك، يمكننا الانتقال مباشرةً إلى استدعاء `fulfill` على الطلب. وتستدعي هذه الدالة `markEmailAsVerified` على المستخدم المصادَق عليه وتعمل dispatch للحدث (event) `Illuminate\Auth\Events\Verified`. والدالة `markEmailAsVerified` متاحة في الـ model الافتراضي `App\Models\User` عبر الصنف الأساسي `Illuminate\Foundation\Auth\User`. وبعد التحقق من البريد الإلكتروني للمستخدم، يمكنك عمل redirect له إلى أي مكان تشاء.

<a name="resending-the-verification-email"></a>
### إعادة إرسال رسالة التحقق

قد يضيّع المستخدم أحيانًا رسالة التحقق من عنوان البريد الإلكتروني أو يحذفها بالخطأ. ولمراعاة ذلك، يمكنك تعريف route يتيح للمستخدم طلب إعادة إرسال رسالة التحقق. ثم يمكنك إرسال طلب (request) إلى هذا الـ route بوضع زر إرسال نموذج بسيط داخل [view إشعار التحقق](#the-email-verification-notice):

```php
use Illuminate\Http\Request;

Route::post('/email/verification-notification', function (Request $request) {
    $request->user()->sendEmailVerificationNotification();

    return back()->with('message', 'Verification link sent!');
})->middleware(['auth', 'throttle:6,1'])->name('verification.send');
```

<a name="protecting-routes"></a>
### حماية الـ routes

يمكن استخدام [الـ route middleware](/docs/{{version}}/middleware) للسماح للمستخدمين الذين تحققوا من بريدهم فقط بالوصول إلى route معيّن. يتضمن Laravel [اسمًا مستعارًا (alias) للـ middleware](/docs/{{version}}/middleware#middleware-aliases) هو `verified`، وهو اسم مستعار لصنف (class) الـ middleware `Illuminate\Auth\Middleware\EnsureEmailIsVerified`. وبما أن Laravel يسجّل هذا الاسم المستعار تلقائيًا، فكل ما عليك فعله هو إلحاق الـ middleware `verified` بتعريف الـ route. وعادةً يُستخدم هذا الـ middleware مع `auth`:

```php
Route::get('/profile', function () {
    // Only verified users may access this route...
})->middleware(['auth', 'verified']);
```

إذا حاول مستخدم لم يتحقق من بريده الوصول إلى route أُسند إليه هذا الـ middleware، فسيُعمل له redirect تلقائيًا إلى [الـ named route](/docs/{{version}}/routing#named-routes) `verification.notice`.

<a name="customization"></a>
## التخصيص

<a name="verification-email-customization"></a>
#### تخصيص رسالة التحقق من البريد الإلكتروني

على الرغم من أن إشعار التحقق الافتراضي يُفترض أن يلبّي متطلبات معظم التطبيقات، يتيح لك Laravel تخصيص طريقة بناء رسالة البريد الخاصة بالتحقق.

للبدء، مرّر closure إلى الدالة `toMailUsing` التي يوفّرها الإشعار `Illuminate\Auth\Notifications\VerifyEmail`. وستستقبل الـ closure نسخة (instance) من الـ model الذي سيصله الإشعار (notifiable)، إضافةً إلى الـ signed URL الذي يجب على المستخدم زيارته للتحقق من بريده الإلكتروني. ويجب أن تُرجع الـ closure نسخة من `Illuminate\Notifications\Messages\MailMessage`. وعادةً يجب أن تستدعي الدالة `toMailUsing` من الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    // ...

    VerifyEmail::toMailUsing(function (object $notifiable, string $url) {
        return (new MailMessage)
            ->subject('Verify Email Address')
            ->line('Click the button below to verify your email address.')
            ->action('Verify Email Address', $url);
    });
}
```

> [!NOTE]
> لمعرفة المزيد عن إشعارات البريد، راجع [توثيق إشعارات البريد](/docs/{{version}}/notifications#mail-notifications).

<a name="events"></a>
## الأحداث

عند استخدام [الـ starter kits الخاصة بتطبيقات Laravel](/docs/{{version}}/starter-kits)، يعمل Laravel dispatch لـ[الحدث (event)](/docs/{{version}}/events) `Illuminate\Auth\Events\Verified` أثناء عملية التحقق من البريد الإلكتروني. وإذا كنت تتعامل مع التحقق من البريد الإلكتروني يدويًا في تطبيقك، فقد ترغب في عمل dispatch لهذه الأحداث يدويًا بعد اكتمال التحقق.
