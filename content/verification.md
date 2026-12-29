# التحقق من البريد الإلكتروني

- [مقدمة](#introduction)
    - [تجهيز النموذج](#model-preparation)
    - [تجهيز قاعدة البيانات](#database-preparation)
- [التوجيه](#verification-routing)
    - [إشعار التحقق من البريد الإلكتروني](#the-email-verification-notice)
    - [معالج التحقق من البريد الإلكتروني](#the-email-verification-handler)
    - [إعادة إرسال رسالة التحقق](#resending-the-verification-email)
    - [حماية المسارات](#protecting-routes)
- [التخصيص](#customization)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

تتطلب كثير من تطبيقات الويب أن يتحقق المستخدمون من عناوين بريدهم الإلكتروني قبل استخدام التطبيق. وبدلًا من أن تضطر إلى إعادة تنفيذ هذه الميزة يدويًا في كل تطبيق تنشئه، يوفّر Laravel خدمات مدمجة ومريحة لإرسال طلبات التحقق من البريد الإلكتروني والتحقق منها.

> [!NOTE]
> هل تريد البدء بسرعة؟ ثبّت إحدى [حزم بداية تطبيقات Laravel (starter kits)](/docs/{{version}}/starter-kits) في تطبيق Laravel جديد. ستتولى حزم البداية تهيئة نظام المصادقة بالكامل، بما في ذلك دعم التحقق من البريد الإلكتروني.

<a name="model-preparation"></a>
### تجهيز النموذج

قبل البدء، تأكد من أن النموذج `App\Models\User` ينفّذ (implement) العقد (contract) `Illuminate\Contracts\Auth\MustVerifyEmail`:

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

بعد إضافة هذه الواجهة (interface) إلى النموذج، سيُرسل تلقائيًا إلى المستخدمين المسجّلين حديثًا بريد إلكتروني يحتوي على رابط التحقق. ويحدث ذلك بسلاسة لأن Laravel يسجّل تلقائيًا [المستمع](/docs/{{version}}/events) `Illuminate\Auth\Listeners\SendEmailVerificationNotification` للحدث `Illuminate\Auth\Events\Registered`.

إذا كنت تنفّذ التسجيل يدويًا في تطبيقك بدلًا من استخدام [إحدى حزم البداية](/docs/{{version}}/starter-kits)، فعليك التأكد من أنك تطلق الحدث `Illuminate\Auth\Events\Registered` بعد نجاح تسجيل المستخدم:

```php
use Illuminate\Auth\Events\Registered;

event(new Registered($user));
```

<a name="database-preparation"></a>
### تجهيز قاعدة البيانات

بعد ذلك، يجب أن يحتوي جدول `users` على عمود `email_verified_at` لتخزين تاريخ ووقت التحقق من البريد الإلكتروني للمستخدم. وعادةً يكون هذا العمود مضمّنًا في تهجير (migration) قاعدة البيانات الافتراضي في Laravel، وهو `0001_01_01_000000_create_users_table.php`.

<a name="verification-routing"></a>
## التوجيه

لتنفيذ التحقق من البريد الإلكتروني بالشكل الصحيح، يجب تعريف ثلاثة مسارات (routes). أولًا، مسار لعرض إشعار للمستخدم يطلب منه النقر على رابط التحقق في رسالة التحقق التي أرسلها Laravel إليه بعد التسجيل.

ثانيًا، مسار لمعالجة الطلبات الناتجة عن نقر المستخدم على رابط التحقق في البريد الإلكتروني.

ثالثًا، مسار لإعادة إرسال رابط التحقق إذا فقد المستخدم الرابط الأول بالخطأ.

<a name="the-email-verification-notice"></a>
### إشعار التحقق من البريد الإلكتروني

كما ذُكر سابقًا، يجب تعريف مسار يُرجع عرضًا (view) يطلب من المستخدم النقر على رابط التحقق الذي أرسله Laravel إلى بريده بعد التسجيل. ويُعرض هذا العرض على المستخدمين عندما يحاولون الوصول إلى أجزاء أخرى من التطبيق دون التحقق من بريدهم الإلكتروني أولًا. تذكّر أن الرابط يُرسل تلقائيًا إلى المستخدم ما دام النموذج `App\Models\User` ينفّذ الواجهة `MustVerifyEmail`:

```php
Route::get('/email/verify', function () {
    return view('auth.verify-email');
})->middleware('auth')->name('verification.notice');
```

يجب تسمية المسار الذي يُرجع إشعار التحقق من البريد الإلكتروني `verification.notice`. ومن المهم أن يُسند إلى المسار هذا الاسم بالضبط، لأن البرمجية الوسيطة (middleware) `verified` [المضمّنة مع Laravel](#protecting-routes) ستعيد التوجيه تلقائيًا إلى هذا الاسم إذا لم يتحقق المستخدم من بريده الإلكتروني.

> [!NOTE]
> عند تنفيذ التحقق من البريد الإلكتروني يدويًا، عليك أنت تعريف محتوى عرض الإشعار. وإذا أردت هيكلًا جاهزًا يتضمن جميع عروض المصادقة والتحقق اللازمة، فاطّلع على [حزم بداية تطبيقات Laravel](/docs/{{version}}/starter-kits).

<a name="the-email-verification-handler"></a>
### معالج التحقق من البريد الإلكتروني

بعد ذلك، نحتاج إلى تعريف مسار يعالج الطلبات الناتجة عن نقر المستخدم على رابط التحقق المرسل إلى بريده. يجب تسمية هذا المسار `verification.verify` وإسناد البرمجيتين الوسيطتين `auth` و`signed` إليه:

```php
use Illuminate\Foundation\Auth\EmailVerificationRequest;

Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {
    $request->fulfill();

    return redirect('/home');
})->middleware(['auth', 'signed'])->name('verification.verify');
```

قبل المتابعة، لنلقِ نظرة أدق على هذا المسار. أولًا، ستلاحظ أننا نستخدم نوع الطلب `EmailVerificationRequest` بدلًا من نسخة `Illuminate\Http\Request` المعتادة. والصنف `EmailVerificationRequest` هو [طلب نموذج (form request)](/docs/{{version}}/validation#form-request-validation) مضمّن مع Laravel. ويتولى هذا الطلب تلقائيًا التحقق من صحة المعاملين `id` و`hash` في الطلب.

بعد ذلك، يمكننا الانتقال مباشرةً إلى استدعاء التابع `fulfill` على الطلب. يستدعي هذا التابع التابع `markEmailAsVerified` على المستخدم المصادَق عليه ويطلق الحدث `Illuminate\Auth\Events\Verified`. والتابع `markEmailAsVerified` متاح في النموذج الافتراضي `App\Models\User` عبر الصنف الأساسي `Illuminate\Foundation\Auth\User`. وبعد التحقق من البريد الإلكتروني للمستخدم، يمكنك إعادة توجيهه إلى أي مكان تشاء.

<a name="resending-the-verification-email"></a>
### إعادة إرسال رسالة التحقق

قد يضيّع المستخدم أحيانًا رسالة التحقق من عنوان البريد الإلكتروني أو يحذفها بالخطأ. ولمراعاة ذلك، يمكنك تعريف مسار يتيح للمستخدم طلب إعادة إرسال رسالة التحقق. ثم يمكنك إرسال طلب إلى هذا المسار بوضع زر إرسال نموذج بسيط داخل [عرض إشعار التحقق](#the-email-verification-notice):

```php
use Illuminate\Http\Request;

Route::post('/email/verification-notification', function (Request $request) {
    $request->user()->sendEmailVerificationNotification();

    return back()->with('message', 'Verification link sent!');
})->middleware(['auth', 'throttle:6,1'])->name('verification.send');
```

<a name="protecting-routes"></a>
### حماية المسارات

يمكن استخدام [البرمجية الوسيطة للمسارات](/docs/{{version}}/middleware) للسماح للمستخدمين الذين تحققوا من بريدهم فقط بالوصول إلى مسار معيّن. يتضمن Laravel [اسمًا مستعارًا للبرمجية الوسيطة](/docs/{{version}}/middleware#middleware-aliases) هو `verified`، وهو اسم مستعار لصنف البرمجية الوسيطة `Illuminate\Auth\Middleware\EnsureEmailIsVerified`. وبما أن Laravel يسجّل هذا الاسم المستعار تلقائيًا، فكل ما عليك فعله هو إلحاق البرمجية الوسيطة `verified` بتعريف المسار. وعادةً تُستخدم هذه البرمجية الوسيطة مع `auth`:

```php
Route::get('/profile', function () {
    // Only verified users may access this route...
})->middleware(['auth', 'verified']);
```

إذا حاول مستخدم لم يتحقق من بريده الوصول إلى مسار أُسندت إليه هذه البرمجية الوسيطة، فسيُعاد توجيهه تلقائيًا إلى [المسار المسمّى](/docs/{{version}}/routing#named-routes) `verification.notice`.

<a name="customization"></a>
## التخصيص

<a name="verification-email-customization"></a>
#### تخصيص رسالة التحقق من البريد الإلكتروني

على الرغم من أن إشعار التحقق الافتراضي يُفترض أن يلبّي متطلبات معظم التطبيقات، يتيح لك Laravel تخصيص طريقة بناء رسالة البريد الخاصة بالتحقق.

للبدء، مرّر دالة مغلقة (closure) إلى التابع `toMailUsing` الذي يوفّره الإشعار `Illuminate\Auth\Notifications\VerifyEmail`. ستستقبل الدالة المغلقة نسخة النموذج الذي سيصله الإشعار (notifiable)، إضافةً إلى رابط التحقق الموقّع (signed URL) الذي يجب على المستخدم زيارته للتحقق من بريده الإلكتروني. ويجب أن تُرجع الدالة المغلقة نسخة من `Illuminate\Notifications\Messages\MailMessage`. وعادةً يجب أن تستدعي التابع `toMailUsing` من التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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

عند استخدام [حزم بداية تطبيقات Laravel](/docs/{{version}}/starter-kits)، يطلق Laravel [الحدث](/docs/{{version}}/events) `Illuminate\Auth\Events\Verified` أثناء عملية التحقق من البريد الإلكتروني. وإذا كنت تتعامل مع التحقق من البريد الإلكتروني يدويًا في تطبيقك، فقد ترغب في إطلاق هذا الحدث يدويًا بعد اكتمال التحقق.
