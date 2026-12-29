# إعادة تعيين كلمات المرور

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للمشغّلات](#driver-prerequisites)
    - [تجهيز النموذج](#model-preparation)
    - [إعداد المضيفين الموثوقين](#configuring-trusted-hosts)
- [التوجيه](#routing)
    - [طلب رابط إعادة تعيين كلمة المرور](#requesting-the-password-reset-link)
    - [إعادة تعيين كلمة المرور](#resetting-the-password)
- [حذف الرموز المنتهية الصلاحية](#deleting-expired-tokens)
- [التخصيص](#password-customization)

<a name="introduction"></a>
## مقدمة

توفّر معظم تطبيقات الويب طريقة تتيح للمستخدمين إعادة تعيين كلمات المرور التي نسوها. وبدلًا من أن تضطر إلى إعادة تنفيذ ذلك يدويًا في كل تطبيق تنشئه، يوفّر Laravel خدمات مريحة لإرسال روابط إعادة تعيين كلمة المرور وإعادة تعيينها بأمان.

> [!NOTE]
> هل تريد البدء بسرعة؟ ثبّت [حزمة بداية](/docs/{{version}}/starter-kits) (starter kit) من Laravel في تطبيق Laravel جديد. ستتولى حزم البداية في Laravel تهيئة نظام المصادقة بالكامل، بما في ذلك إعادة تعيين كلمات المرور المنسية.

<a name="configuration"></a>
### الإعدادات

يُخزَّن ملف إعدادات إعادة تعيين كلمة المرور في تطبيقك في `config/auth.php`. احرص على مراجعة الخيارات المتاحة لك في هذا الملف. افتراضيًا، يُهيَّأ Laravel لاستخدام مشغّل (driver) إعادة تعيين كلمة المرور `database`.

يحدّد خيار الإعدادات `driver` الخاص بإعادة تعيين كلمة المرور المكان الذي ستُخزَّن فيه بيانات إعادة التعيين. يتضمن Laravel مشغّلين:

<div class="content-list" markdown="1">

- `database` - تُخزَّن بيانات إعادة تعيين كلمة المرور في قاعدة بيانات علائقية.
- `cache` - تُخزَّن بيانات إعادة تعيين كلمة المرور في أحد مخازن ذاكرة التخزين المؤقت لديك.

</div>

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للمشغّلات

<a name="database"></a>
#### قاعدة البيانات

عند استخدام المشغّل الافتراضي `database`، يجب إنشاء جدول لتخزين رموز (tokens) إعادة تعيين كلمة المرور في تطبيقك. وعادةً يكون ذلك مضمّنًا في تهجير (migration) قاعدة البيانات الافتراضي `0001_01_01_000000_create_users_table.php` في Laravel.

<a name="cache"></a>
#### التخزين المؤقت

يتوفر أيضًا مشغّل ذاكرة تخزين مؤقت لمعالجة إعادة تعيين كلمات المرور، ولا يحتاج إلى جدول مخصص في قاعدة البيانات. ومفتاح كل إدخال هو تجزئة SHA-256 لعنوان البريد الإلكتروني للمستخدم:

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

ولمنع استدعاء `artisan cache:clear` من مسح بيانات إعادة تعيين كلمات المرور، يمكنك اختياريًا تحديد مخزن منفصل للتخزين المؤقت عبر مفتاح الإعدادات `store`. يجب أن تطابق القيمة مخزنًا مهيّأً في ملف الإعدادات `config/cache.php`.

<a name="model-preparation"></a>
### تجهيز النموذج

قبل استخدام ميزات إعادة تعيين كلمة المرور في Laravel، يجب أن يستخدم النموذج `App\Models\User` في تطبيقك السمة (trait) `Illuminate\Notifications\Notifiable`. وعادةً تكون هذه السمة (trait) مضمّنة بالفعل في النموذج `App\Models\User` الافتراضي الذي يُنشأ مع تطبيقات Laravel الجديدة.

بعد ذلك، تحقق من أن النموذج `App\Models\User` ينفّذ (implements) العقد (contract) `Illuminate\Contracts\Auth\CanResetPassword`. النموذج `App\Models\User` المضمّن مع إطار العمل ينفّذ هذه الواجهة بالفعل، ويستخدم السمة (trait) `Illuminate\Auth\Passwords\CanResetPassword` لتضمين التوابع اللازمة لتنفيذها.

<a name="configuring-trusted-hosts"></a>
### إعداد المضيفين الموثوقين

افتراضيًا، يستجيب Laravel لجميع الطلبات التي يتلقاها بغض النظر عن محتوى ترويسة `Host` في طلب HTTP. إضافةً إلى ذلك، تُستخدم قيمة ترويسة `Host` عند توليد الروابط المطلقة لتطبيقك أثناء طلب ويب.

عادةً ينبغي أن تُعدّ خادم الويب لديك، مثل Nginx أو Apache، بحيث يرسل إلى تطبيقك فقط الطلبات التي تطابق اسم مضيف معيّنًا. لكن إن لم تكن قادرًا على تخصيص خادم الويب مباشرة وأردت أن تأمر Laravel بالاستجابة لأسماء مضيفين محددة فقط، فيمكنك ذلك باستخدام التابع `trustHosts` الخاص بالبرمجية الوسيطة (middleware) في ملف `bootstrap/app.php` في تطبيقك. وهذا مهم بشكل خاص عندما يوفّر تطبيقك وظيفة إعادة تعيين كلمة المرور.

لمعرفة المزيد عن هذا التابع، راجع [توثيق البرمجية الوسيطة TrustHosts](/docs/{{version}}/requests#configuring-trusted-hosts).

<a name="routing"></a>
## التوجيه

لدعم إعادة تعيين المستخدمين لكلمات مرورهم على نحو صحيح، سنحتاج إلى تعريف عدة مسارات (routes). أولًا، نحتاج إلى مسارين يتيحان للمستخدم طلب رابط إعادة تعيين كلمة المرور عبر بريده الإلكتروني. ثانيًا، نحتاج إلى مسارين لإعادة تعيين كلمة المرور فعليًا بعد أن يزور المستخدم رابط إعادة التعيين المرسل إليه بالبريد ويُكمل نموذج إعادة التعيين.

<a name="requesting-the-password-reset-link"></a>
### طلب رابط إعادة تعيين كلمة المرور

<a name="the-password-reset-link-request-form"></a>
#### نموذج طلب رابط إعادة تعيين كلمة المرور

أولًا، سنعرّف المسارات اللازمة لطلب روابط إعادة تعيين كلمة المرور. نبدأ بتعريف مسار يُرجع عرضًا (view) يحتوي على نموذج طلب رابط إعادة التعيين:

```php
Route::get('/forgot-password', function () {
    return view('auth.forgot-password');
})->middleware('guest')->name('password.request');
```

يجب أن يحتوي العرض الذي يُرجعه هذا المسار على نموذج HTML (form) فيه حقل `email`، ليتيح للمستخدم طلب رابط إعادة تعيين كلمة المرور لعنوان بريد إلكتروني معيّن.

<a name="password-reset-link-handling-the-form-submission"></a>
#### معالجة إرسال النموذج

بعد ذلك، سنعرّف مسارًا يعالج طلب إرسال النموذج من عرض «نسيت كلمة المرور». سيتولى هذا المسار التحقق من صحة عنوان البريد الإلكتروني وإرسال طلب إعادة التعيين إلى المستخدم المقابل:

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

قبل المتابعة، لنفحص هذا المسار بمزيد من التفصيل. أولًا، يجري التحقق من صحة السمة `email` في الطلب. بعد ذلك، نستخدم «وسيط كلمات المرور» (password broker) المدمج في Laravel، عبر الواجهة الساكنة (facade) `Password`، لإرسال رابط إعادة تعيين كلمة المرور إلى المستخدم. يتولى وسيط كلمات المرور استرجاع المستخدم بالحقل المعطى (هنا عنوان البريد الإلكتروني) وإرسال رابط إعادة التعيين إليه عبر [نظام الإشعارات](/docs/{{version}}/notifications) المدمج في Laravel.

يُرجع التابع `sendResetLink` اسمًا مختصرًا (slug) يمثّل «الحالة» (status). ويمكن ترجمة هذه الحالة باستخدام دوال [التعريب والترجمة (localization)](/docs/{{version}}/localization) المساعدة في Laravel لعرض رسالة سهلة الفهم للمستخدم عن حالة طلبه. وتتحدد ترجمة حالة إعادة تعيين كلمة المرور من ملف اللغة `lang/{lang}/passwords.php` في تطبيقك. ويوجد في ملف اللغة `passwords` إدخال لكل قيمة ممكنة من قيم الاسم المختصر للحالة.

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel المجلد `lang`. إذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها عبر أمر Artisan `lang:publish`.

قد تتساءل كيف يعرف Laravel كيفية استرجاع سجل المستخدم من قاعدة بيانات تطبيقك عند استدعاء التابع `sendResetLink` من الواجهة الساكنة `Password`. يستخدم وسيط كلمات المرور في Laravel «مزوّدي المستخدمين» (user providers) في نظام المصادقة لديك لاسترجاع سجلات قاعدة البيانات. ويُضبط مزوّد المستخدمين الذي يستخدمه وسيط كلمات المرور ضمن مصفوفة الإعدادات `passwords` في ملف الإعدادات `config/auth.php`. لمعرفة المزيد عن كتابة مزوّدي مستخدمين مخصصين، راجع [توثيق المصادقة](/docs/{{version}}/authentication#adding-custom-user-providers).

> [!NOTE]
> عند تنفيذ إعادة تعيين كلمات المرور يدويًا، يجب أن تعرّف محتوى العروض والمسارات بنفسك. إذا أردت هيكلًا جاهزًا يتضمن كل منطق المصادقة والتحقق اللازم، فاطّلع على [حزم بداية تطبيقات Laravel](/docs/{{version}}/starter-kits).

<a name="resetting-the-password"></a>
### إعادة تعيين كلمة المرور

<a name="the-password-reset-form"></a>
#### نموذج إعادة تعيين كلمة المرور

بعد ذلك، سنعرّف المسارات اللازمة لإعادة تعيين كلمة المرور فعليًا بعد أن ينقر المستخدم رابط إعادة التعيين المرسل إليه بالبريد ويُدخل كلمة مرور جديدة. أولًا، لنعرّف المسار الذي يعرض نموذج إعادة تعيين كلمة المرور حين ينقر المستخدم الرابط. سيتلقى هذا المسار معاملًا (parameter) اسمه `token` سنستخدمه لاحقًا للتحقق من طلب إعادة التعيين:

```php
Route::get('/reset-password/{token}', function (string $token) {
    return view('auth.reset-password', ['token' => $token]);
})->middleware('guest')->name('password.reset');
```

يجب أن يُظهر العرض الذي يُرجعه هذا المسار نموذجًا يحتوي على حقل `email` وحقل `password` وحقل `password_confirmation` وحقل `token` مخفي، يجب أن يحمل قيمة `$token` السرية التي استلمها مسارنا.

<a name="password-reset-handling-the-form-submission"></a>
#### معالجة إرسال النموذج

بالطبع، نحتاج إلى تعريف مسار يعالج إرسال نموذج إعادة تعيين كلمة المرور فعليًا. سيتولى هذا المسار التحقق من صحة الطلب الوارد وتحديث كلمة مرور المستخدم في قاعدة البيانات:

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

قبل المتابعة، لنفحص هذا المسار بمزيد من التفصيل. أولًا، يجري التحقق من صحة السمات `token` و`email` و`password` في الطلب. بعد ذلك، نستخدم «وسيط كلمات المرور» المدمج في Laravel، عبر الواجهة الساكنة `Password`، للتحقق من بيانات اعتماد طلب إعادة التعيين.

إذا كان الرمز وعنوان البريد الإلكتروني وكلمة المرور المعطاة لوسيط كلمات المرور صالحة، فستُستدعى الدالة المغلقة (closure) الممرَّرة إلى التابع `reset`. وفي داخل هذه الدالة، التي تستلم نسخة المستخدم وكلمة المرور النصية الصريحة المُدخلة في نموذج إعادة التعيين، يمكننا تحديث كلمة مرور المستخدم في قاعدة البيانات.

يُرجع التابع `reset` اسمًا مختصرًا (slug) يمثّل «الحالة» (status). ويمكن ترجمة هذه الحالة باستخدام دوال [التعريب والترجمة](/docs/{{version}}/localization) المساعدة في Laravel لعرض رسالة سهلة الفهم للمستخدم عن حالة طلبه. وتتحدد ترجمة حالة إعادة تعيين كلمة المرور من ملف اللغة `lang/{lang}/passwords.php` في تطبيقك. ويوجد في ملف اللغة `passwords` إدخال لكل قيمة ممكنة من قيم الاسم المختصر للحالة. وإذا لم يحتوِ تطبيقك على المجلد `lang`، فيمكنك إنشاؤه باستخدام أمر Artisan `lang:publish`.

قبل المتابعة، قد تتساءل كيف يعرف Laravel كيفية استرجاع سجل المستخدم من قاعدة بيانات تطبيقك عند استدعاء التابع `reset` من الواجهة الساكنة `Password`. يستخدم وسيط كلمات المرور في Laravel «مزوّدي المستخدمين» في نظام المصادقة لديك لاسترجاع سجلات قاعدة البيانات. ويُضبط مزوّد المستخدمين الذي يستخدمه وسيط كلمات المرور ضمن مصفوفة الإعدادات `passwords` في ملف الإعدادات `config/auth.php`. لمعرفة المزيد عن كتابة مزوّدي مستخدمين مخصصين، راجع [توثيق المصادقة](/docs/{{version}}/authentication#adding-custom-user-providers).

<a name="deleting-expired-tokens"></a>
## حذف الرموز المنتهية الصلاحية

إذا كنت تستخدم المشغّل `database`، فستبقى رموز إعادة تعيين كلمة المرور المنتهية الصلاحية موجودة في قاعدة بياناتك. لكن يمكنك حذف هذه السجلات بسهولة باستخدام أمر Artisan `auth:clear-resets`:

```shell
php artisan auth:clear-resets
```

وإذا أردت أتمتة هذه العملية، ففكّر في إضافة الأمر إلى [المجدوِل](/docs/{{version}}/scheduling) (scheduler) في تطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('auth:clear-resets')->everyFifteenMinutes();
```

<a name="password-customization"></a>
## التخصيص

<a name="reset-link-customization"></a>
#### تخصيص رابط إعادة التعيين

يمكنك تخصيص رابط URL لإعادة تعيين كلمة المرور باستخدام التابع `createUrlUsing` الذي يوفّره صنف الإشعار `ResetPassword`. يقبل هذا التابع دالة مغلقة تستلم نسخة المستخدم الذي يتلقى الإشعار ورمز رابط إعادة التعيين. وعادةً ينبغي أن تستدعي هذا التابع من التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

يمكنك بسهولة تعديل صنف الإشعار المستخدم لإرسال رابط إعادة تعيين كلمة المرور إلى المستخدم. للبدء، تجاوَز (override) التابع `sendPasswordResetNotification` في النموذج `App\Models\User`. وداخل هذا التابع، يمكنك إرسال الإشعار باستخدام أي [صنف إشعار](/docs/{{version}}/notifications) من تصميمك. ورمز إعادة التعيين `$token` هو الوسيط الأول الذي يستلمه التابع. ويمكنك استخدام `$token` لبناء رابط إعادة التعيين الذي تريده وإرسال إشعارك إلى المستخدم:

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
