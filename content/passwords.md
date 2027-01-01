# إعادة تعيين كلمات المرور

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للـ drivers](#driver-prerequisites)
    - [تجهيز الـ model](#model-preparation)
    - [إعداد المضيفين الموثوقين](#configuring-trusted-hosts)
- [الـ routing](#routing)
    - [طلب رابط إعادة تعيين كلمة المرور](#requesting-the-password-reset-link)
    - [إعادة تعيين كلمة المرور](#resetting-the-password)
- [حذف الـ tokens المنتهية الصلاحية](#deleting-expired-tokens)
- [التخصيص](#password-customization)

<a name="introduction"></a>
## مقدمة

توفّر معظم تطبيقات الويب طريقة تتيح للمستخدمين إعادة تعيين كلمات المرور التي نسوها. وبدلًا من أن تضطر إلى إعادة تنفيذ ذلك يدويًا في كل تطبيق تنشئه، يوفّر Laravel خدمات مريحة لإرسال روابط إعادة تعيين كلمة المرور وإعادة تعيينها بأمان.

> [!NOTE]
> هل تريد البدء بسرعة؟ ثبّت [application starter kit](/docs/{{version}}/starter-kits) من Laravel في تطبيق Laravel جديد. ستتولى الـ starter kits في Laravel تهيئة نظام المصادقة (authentication) بالكامل، بما في ذلك إعادة تعيين كلمات المرور المنسية.

<a name="configuration"></a>
### الإعدادات

يُخزَّن ملف إعدادات إعادة تعيين كلمة المرور في تطبيقك في `config/auth.php`. احرص على مراجعة الخيارات المتاحة لك في هذا الملف. افتراضيًا، يُهيَّأ Laravel لاستخدام الـ driver `database` لإعادة تعيين كلمة المرور.

يحدّد خيار الإعدادات `driver` الخاص بإعادة تعيين كلمة المرور المكان الذي ستُخزَّن فيه بيانات إعادة التعيين. يتضمن Laravel اثنين من الـ drivers:

<div class="content-list" markdown="1">

- `database` - تُخزَّن بيانات إعادة تعيين كلمة المرور في قاعدة بيانات علائقية.
- `cache` - تُخزَّن بيانات إعادة تعيين كلمة المرور في أحد الـ cache stores لديك.

</div>

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للـ drivers

<a name="database"></a>
#### قاعدة البيانات

عند استخدام الـ driver الافتراضي `database`، يجب إنشاء جدول لتخزين الـ tokens الخاصة بإعادة تعيين كلمة المرور في تطبيقك. وعادةً يكون ذلك مضمّنًا في الـ migration الافتراضي لقاعدة البيانات `0001_01_01_000000_create_users_table.php` في Laravel.

<a name="cache"></a>
#### الـ cache

يتوفر أيضًا cache driver لمعالجة إعادة تعيين كلمات المرور، ولا يحتاج إلى جدول مخصص في قاعدة البيانات. ومفتاح كل إدخال هو hash من نوع SHA-256 لعنوان البريد الإلكتروني للمستخدم:

```php
'passwords' => [
    'users' => [
        'driver' => 'cache',
        'provider' => 'users',
        'store' => 'passwords', // Optional...
        'expire' => 60,
        'throttle' => 60,
    ],
],
```

ولمنع استدعاء `artisan cache:clear` من مسح بيانات إعادة تعيين كلمات المرور، يمكنك اختياريًا تحديد cache store منفصل عبر مفتاح الإعدادات `store`. يجب أن تطابق القيمة cache store مهيّأً في ملف الإعدادات `config/cache.php`.

<a name="model-preparation"></a>
### تجهيز الـ model

قبل استخدام ميزات إعادة تعيين كلمة المرور في Laravel، يجب أن يستخدم الـ model `App\Models\User` في تطبيقك الـ trait `Illuminate\Notifications\Notifiable`. وعادةً يكون هذا الـ trait مضمّنًا بالفعل في الـ model `App\Models\User` الافتراضي الذي يُنشأ مع تطبيقات Laravel الجديدة.

بعد ذلك، تحقق من أن الـ model `App\Models\User` ينفّذ (implement) الـ contract `Illuminate\Contracts\Auth\CanResetPassword`. الـ model `App\Models\User` المضمّن مع إطار العمل (framework) ينفّذ هذه الواجهة (interface) بالفعل، ويستخدم الـ trait `Illuminate\Auth\Passwords\CanResetPassword` لتضمين دوال الصنف (method) اللازمة لتنفيذها.

<a name="configuring-trusted-hosts"></a>
### إعداد المضيفين الموثوقين

افتراضيًا، يستجيب Laravel لجميع الطلبات (request) التي يتلقاها بغض النظر عن محتوى الـ header `Host` في طلب HTTP. إضافةً إلى ذلك، تُستخدم قيمة الـ header `Host` عند توليد الـ URLs المطلقة لتطبيقك أثناء طلب ويب.

عادةً ينبغي أن تُعدّ خادم الويب (server) لديك، مثل Nginx أو Apache، بحيث يرسل إلى تطبيقك فقط الطلبات التي تطابق اسم مضيف معيّنًا. لكن إن لم تكن قادرًا على تخصيص خادم الويب مباشرة وأردت أن تأمر Laravel بالاستجابة لأسماء مضيفين محددة فقط، فيمكنك ذلك باستخدام الدالة `trustHosts` الخاصة بالـ middleware في ملف `bootstrap/app.php` في تطبيقك. وهذا مهم بشكل خاص عندما يوفّر تطبيقك وظيفة إعادة تعيين كلمة المرور.

لمعرفة المزيد عن هذه الدالة (method)، راجع [توثيق الـ middleware TrustHosts](/docs/{{version}}/requests#configuring-trusted-hosts).

<a name="routing"></a>
## الـ routing

لدعم إعادة تعيين المستخدمين لكلمات مرورهم على نحو صحيح، سنحتاج إلى تعريف عدة routes. أولًا، نحتاج إلى زوج من الـ routes يتيح للمستخدم طلب رابط إعادة تعيين كلمة المرور عبر بريده الإلكتروني. ثانيًا، نحتاج إلى زوج من الـ routes لإعادة تعيين كلمة المرور فعليًا بعد أن يزور المستخدم رابط إعادة التعيين المرسل إليه بالبريد ويُكمل نموذج إعادة التعيين.

<a name="requesting-the-password-reset-link"></a>
### طلب رابط إعادة تعيين كلمة المرور

<a name="the-password-reset-link-request-form"></a>
#### نموذج طلب رابط إعادة تعيين كلمة المرور

أولًا، سنعرّف الـ routes اللازمة لطلب روابط إعادة تعيين كلمة المرور. نبدأ بتعريف route يُرجع view يحتوي على نموذج طلب رابط إعادة التعيين:

```php
Route::get('/forgot-password', function () {
    return view('auth.forgot-password');
})->middleware('guest')->name('password.request');
```

يجب أن يحتوي الـ view الذي يُرجعه هذا الـ route على نموذج HTML فيه حقل `email`، ليتيح للمستخدم طلب رابط إعادة تعيين كلمة المرور لعنوان بريد إلكتروني معيّن.

<a name="password-reset-link-handling-the-form-submission"></a>
#### معالجة إرسال النموذج

بعد ذلك، سنعرّف route يعالج طلب (request) إرسال النموذج من الـ view «نسيت كلمة المرور». سيتولى هذا الـ route التحقق (validation) من صحة عنوان البريد الإلكتروني وإرسال طلب إعادة التعيين إلى المستخدم المقابل:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;

Route::post('/forgot-password', function (Request $request) {
    $request->validate(['email' => 'required|email']);

    $status = Password::sendResetLink(
        $request->only('email')
    );

    return $status === Password::ResetLinkSent
        ? back()->with(['status' => __($status)])
        : back()->withErrors(['email' => __($status)]);
})->middleware('guest')->name('password.email');
```

قبل المتابعة، لنفحص هذا الـ route بمزيد من التفصيل. أولًا، يجري التحقق من صحة السمة `email` في الطلب. بعد ذلك، نستخدم «وسيط كلمات المرور» (password broker) المدمج في Laravel، عبر الـ facade `Password`، لإرسال رابط إعادة تعيين كلمة المرور إلى المستخدم. يتولى وسيط كلمات المرور استرجاع المستخدم بالحقل المعطى (هنا عنوان البريد الإلكتروني) وإرسال رابط إعادة التعيين إليه عبر [نظام الإشعارات](/docs/{{version}}/notifications) المدمج في Laravel.

يُرجع `sendResetLink` قيمة slug تمثّل «الحالة» (status). ويمكن ترجمة هذه الحالة باستخدام الـ helpers الخاصة بـ[التوطين (localization)](/docs/{{version}}/localization) في Laravel لعرض رسالة سهلة الفهم للمستخدم عن حالة طلبه. وتتحدد ترجمة حالة إعادة تعيين كلمة المرور من ملف اللغة `lang/{lang}/passwords.php` في تطبيقك. ويوجد في ملف اللغة `passwords` إدخال لكل قيمة ممكنة من قيم الـ slug الخاص بالحالة.

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel المجلد `lang`. إذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها عبر أمر Artisan `lang:publish`.

قد تتساءل كيف يعرف Laravel كيفية استرجاع سجل المستخدم من قاعدة بيانات تطبيقك عند استدعاء `sendResetLink` من الـ facade `Password`. يستخدم وسيط كلمات المرور في Laravel الـ user providers في نظام المصادقة (authentication) لديك لاسترجاع سجلات قاعدة البيانات. ويُضبط الـ user provider الذي يستخدمه وسيط كلمات المرور ضمن مصفوفة (array) الإعدادات `passwords` في ملف الإعدادات `config/auth.php`. لمعرفة المزيد عن كتابة user providers مخصصة، راجع [توثيق المصادقة](/docs/{{version}}/authentication#adding-custom-user-providers).

> [!NOTE]
> عند تنفيذ إعادة تعيين كلمات المرور يدويًا، يجب أن تعرّف محتوى الـ views والـ routes بنفسك. إذا أردت هيكلًا جاهزًا يتضمن كل منطق المصادقة والتحقق اللازم، فاطّلع على [Laravel application starter kits](/docs/{{version}}/starter-kits).

<a name="resetting-the-password"></a>
### إعادة تعيين كلمة المرور

<a name="the-password-reset-form"></a>
#### نموذج إعادة تعيين كلمة المرور

بعد ذلك، سنعرّف الـ routes اللازمة لإعادة تعيين كلمة المرور فعليًا بعد أن ينقر المستخدم رابط إعادة التعيين المرسل إليه بالبريد ويُدخل كلمة مرور جديدة. أولًا، لنعرّف الـ route الذي يعرض نموذج إعادة تعيين كلمة المرور حين ينقر المستخدم الرابط. سيتلقى هذا الـ route معاملًا (parameter) اسمه `token` سنستخدمه لاحقًا للتحقق من طلب إعادة التعيين:

```php
Route::get('/reset-password/{token}', function (string $token) {
    return view('auth.reset-password', ['token' => $token]);
})->middleware('guest')->name('password.reset');
```

يجب أن يُظهر الـ view الذي يُرجعه هذا الـ route نموذجًا يحتوي على حقل `email` وحقل `password` وحقل `password_confirmation` وحقل `token` مخفي، يجب أن يحمل قيمة `$token` السرية التي استلمها الـ route الخاص بنا.

<a name="password-reset-handling-the-form-submission"></a>
#### معالجة إرسال النموذج

بالطبع، نحتاج إلى تعريف route يعالج إرسال نموذج إعادة تعيين كلمة المرور فعليًا. سيتولى هذا الـ route التحقق (validation) من صحة الطلب (request) الوارد وتحديث كلمة مرور المستخدم في قاعدة البيانات:

```php
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

Route::post('/reset-password', function (Request $request) {
    $request->validate([
        'token' => 'required',
        'email' => 'required|email',
        'password' => 'required|min:8|confirmed',
    ]);

    $status = Password::reset(
        $request->only('email', 'password', 'password_confirmation', 'token'),
        function (User $user, string $password) {
            $user->forceFill([
                'password' => Hash::make($password)
            ])->setRememberToken(Str::random(60));

            $user->save();

            event(new PasswordReset($user));
        }
    );

    return $status === Password::PasswordReset
        ? redirect()->route('login')->with('status', __($status))
        : back()->withErrors(['email' => [__($status)]]);
})->middleware('guest')->name('password.update');
```

قبل المتابعة، لنفحص هذا الـ route بمزيد من التفصيل. أولًا، يجري التحقق من صحة السمات `token` و`email` و`password` في الطلب. بعد ذلك، نستخدم «وسيط كلمات المرور» (password broker) المدمج في Laravel، عبر الـ facade `Password`، للتحقق من بيانات اعتماد طلب إعادة التعيين.

إذا كان الـ token وعنوان البريد الإلكتروني وكلمة المرور المعطاة لوسيط كلمات المرور صالحة، فسيُستدعى الـ closure الممرَّر إلى الدالة `reset`. وفي داخل هذا الـ closure، الذي يستلم نسخة (instance) المستخدم وكلمة المرور النصية الصريحة المُدخلة في نموذج إعادة التعيين، يمكننا تحديث كلمة مرور المستخدم في قاعدة البيانات.

يُرجع `reset` قيمة slug تمثّل «الحالة» (status). ويمكن ترجمة هذه الحالة باستخدام الـ helpers الخاصة بـ[التوطين (localization)](/docs/{{version}}/localization) في Laravel لعرض رسالة سهلة الفهم للمستخدم عن حالة طلبه. وتتحدد ترجمة حالة إعادة تعيين كلمة المرور من ملف اللغة `lang/{lang}/passwords.php` في تطبيقك. ويوجد في ملف اللغة `passwords` إدخال لكل قيمة ممكنة من قيم الـ slug الخاص بالحالة. وإذا لم يحتوِ تطبيقك على المجلد `lang`، فيمكنك إنشاؤه باستخدام أمر Artisan `lang:publish`.

قبل المتابعة، قد تتساءل كيف يعرف Laravel كيفية استرجاع سجل المستخدم من قاعدة بيانات تطبيقك عند استدعاء `reset` من الـ facade `Password`. يستخدم وسيط كلمات المرور في Laravel الـ user providers في نظام المصادقة (authentication) لديك لاسترجاع سجلات قاعدة البيانات. ويُضبط الـ user provider الذي يستخدمه وسيط كلمات المرور ضمن مصفوفة (array) الإعدادات `passwords` في ملف الإعدادات `config/auth.php`. لمعرفة المزيد عن كتابة user providers مخصصة، راجع [توثيق المصادقة](/docs/{{version}}/authentication#adding-custom-user-providers).

<a name="deleting-expired-tokens"></a>
## حذف الـ tokens المنتهية الصلاحية

إذا كنت تستخدم الـ driver `database`، فستبقى الـ tokens المنتهية الصلاحية لإعادة تعيين كلمة المرور موجودة في قاعدة بياناتك. لكن يمكنك حذف هذه السجلات بسهولة باستخدام أمر Artisan `auth:clear-resets`:

```shell
php artisan auth:clear-resets
```

وإذا أردت أتمتة هذه العملية، ففكّر في إضافة الأمر إلى الـ [scheduler](/docs/{{version}}/scheduling) في تطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('auth:clear-resets')->everyFifteenMinutes();
```

<a name="password-customization"></a>
## التخصيص

<a name="reset-link-customization"></a>
#### تخصيص رابط إعادة التعيين

يمكنك تخصيص الـ URL الخاص برابط إعادة تعيين كلمة المرور باستخدام الدالة `createUrlUsing` التي يوفّرها صنف (class) الإشعار `ResetPassword`. تقبل هذه الدالة closure يستلم نسخة (instance) المستخدم الذي يتلقى الإشعار والـ token الخاص برابط إعادة التعيين. وعادةً ينبغي أن تستدعيها من `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    ResetPassword::createUrlUsing(function (User $user, string $token) {
        return 'https://example.com/reset-password?token='.$token;
    });
}
```

<a name="reset-email-customization"></a>
#### تخصيص بريد إعادة التعيين

يمكنك بسهولة تعديل صنف (class) الإشعار المستخدم لإرسال رابط إعادة تعيين كلمة المرور إلى المستخدم. للبدء، تجاوَز (override) الدالة `sendPasswordResetNotification` في الـ model `App\Models\User`. وداخلها، يمكنك إرسال الإشعار باستخدام أي [صنف إشعار](/docs/{{version}}/notifications) من تصميمك. والـ token الخاص بإعادة التعيين `$token` هو الوسيط (argument) الأول الذي تستلمه. ويمكنك استخدام `$token` لبناء رابط إعادة التعيين الذي تريده وإرسال إشعارك إلى المستخدم:

```php
use App\Notifications\ResetPasswordNotification;

/**
 * Send a password reset notification to the user.
 *
 * @param  string  $token
 */
public function sendPasswordResetNotification($token): void
{
    $url = 'https://example.com/reset-password?token='.$token;

    $this->notify(new ResetPasswordNotification($url));
}
```
