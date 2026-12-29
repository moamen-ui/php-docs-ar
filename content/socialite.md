# Laravel Socialite

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [ترقية Socialite](#upgrading-socialite)
- [الإعدادات](#configuration)
- [المصادقة](#authentication)
    - [التوجيه](#routing)
    - [المصادقة والتخزين](#authentication-and-storage)
    - [نطاقات الوصول](#access-scopes)
    - [نطاقات بوت Slack](#slack-bot-scopes)
    - [المعاملات الاختيارية](#optional-parameters)
- [جلب تفاصيل المستخدم](#retrieving-user-details)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

بالإضافة إلى المصادقة التقليدية المعتمدة على نماذج HTML (forms)، يوفّر Laravel أيضًا طريقة بسيطة ومريحة للمصادقة عبر مزوّدي OAuth باستخدام [Laravel Socialite](https://github.com/laravel/socialite). يدعم Socialite حاليًا المصادقة عبر Facebook وX وLinkedIn وGoogle وGitHub وGitLab وBitbucket وSlack.

> [!NOTE]
> تتوفر محوّلات (adapters) لمنصات أخرى عبر موقع [Socialite Providers](https://socialiteproviders.com/) الذي يديره المجتمع.

<a name="installation"></a>
## التثبيت

للبدء باستخدام Socialite، استخدم مدير الحزم Composer لإضافة الحزمة إلى تبعيات مشروعك:

```shell
composer require laravel/socialite
```

<a name="upgrading-socialite"></a>
## ترقية Socialite

عند الترقية إلى إصدار رئيسي جديد من Socialite، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/socialite/blob/master/UPGRADE.md) بعناية.

<a name="configuration"></a>
## الإعدادات

قبل استخدام Socialite، ستحتاج إلى إضافة بيانات الاعتماد الخاصة بمزوّدي OAuth الذين يستخدمهم تطبيقك. وعادةً يمكنك الحصول على هذه البيانات بإنشاء «تطبيق مطوّر» (developer application) في لوحة تحكم الخدمة التي ستتم المصادقة عبرها.

يجب وضع بيانات الاعتماد هذه في ملف الإعدادات `config/services.php` الخاص بتطبيقك، واستخدام المفتاح `facebook` أو `x` أو `linkedin-openid` أو `google` أو `github` أو `gitlab` أو `bitbucket` أو `slack` أو `slack-openid`، بحسب المزوّدين الذين يحتاج إليهم تطبيقك:

```php
'github' => [
    'client_id' => env('GITHUB_CLIENT_ID'),
    'client_secret' => env('GITHUB_CLIENT_SECRET'),
    'redirect' => 'http://example.com/callback-url',
],
```

> [!NOTE]
> إذا كان الخيار `redirect` يحتوي على مسار نسبي، فسيتم تحويله تلقائيًا إلى رابط URL كامل.

<a name="authentication"></a>
## المصادقة

<a name="routing"></a>
### التوجيه

لمصادقة المستخدمين عبر مزوّد OAuth، ستحتاج إلى مسارين (routes): الأول لإعادة توجيه المستخدم إلى مزوّد OAuth، والثاني لاستقبال الاستدعاء الراجع (callback) من المزوّد بعد المصادقة. توضّح الأمثلة التالية تنفيذ كلا المسارين:

```php
use Laravel\Socialite\Socialite;

Route::get('/auth/redirect', function () {
    return Socialite::driver('github')->redirect();
});

Route::get('/auth/callback', function () {
    $user = Socialite::driver('github')->user();

    // $user->token
});
```

يتولى التابع `redirect` الذي توفّره الواجهة الساكنة (facade) `Socialite` إعادة توجيه المستخدم إلى مزوّد OAuth، بينما يفحص التابع `user` الطلب الوارد ويجلب معلومات المستخدم من المزوّد بعد موافقته على طلب المصادقة.

<a name="authentication-and-storage"></a>
### المصادقة والتخزين

بعد جلب المستخدم من مزوّد OAuth، يمكنك التحقق مما إذا كان المستخدم موجودًا في قاعدة بيانات تطبيقك و[مصادقته](/docs/{{version}}/authentication#authenticate-a-user-instance). وإذا لم يكن المستخدم موجودًا في قاعدة بيانات تطبيقك، فستنشئ عادةً سجلًا جديدًا في قاعدة البيانات يمثّله:

```php
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Socialite;

Route::get('/auth/callback', function () {
    $githubUser = Socialite::driver('github')->user();

    $user = User::updateOrCreate([
        'github_id' => $githubUser->id,
    ], [
        'name' => $githubUser->name,
        'email' => $githubUser->email,
        'github_token' => $githubUser->token,
        'github_refresh_token' => $githubUser->refreshToken,
    ]);

    Auth::login($user);

    return redirect('/dashboard');
});
```

> [!NOTE]
> لمزيد من المعلومات حول بيانات المستخدم التي يوفّرها كل مزوّد OAuth، راجع التوثيق الخاص بـ[جلب تفاصيل المستخدم](#retrieving-user-details).

<a name="access-scopes"></a>
### نطاقات الوصول

قبل إعادة توجيه المستخدم، يمكنك استخدام التابع `scopes` لتحديد «النطاقات» (scopes) التي يجب تضمينها في طلب المصادقة. يدمج هذا التابع جميع النطاقات المحددة سابقًا مع النطاقات التي تحدّدها:

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('github')
    ->scopes(['read:user', 'public_repo'])
    ->redirect();
```

ويمكنك استبدال جميع النطاقات الموجودة في طلب المصادقة باستخدام التابع `setScopes`:

```php
return Socialite::driver('github')
    ->setScopes(['read:user', 'public_repo'])
    ->redirect();
```

<a name="slack-bot-scopes"></a>
### نطاقات بوت Slack

توفّر واجهة Slack البرمجية [أنواعًا مختلفة من رموز الوصول (access tokens)](https://api.slack.com/authentication/token-types)، ولكل نوع مجموعته الخاصة من [نطاقات الصلاحيات](https://api.slack.com/scopes). يتوافق Socialite مع نوعي رموز الوصول التاليين في Slack:

<div class="content-list" markdown="1">

- رمز البوت (يبدأ بالبادئة `xoxb-`)
- رمز المستخدم (يبدأ بالبادئة `xoxp-`)

</div>

افتراضيًا، يولّد المشغّل (driver) `slack` رمزًا من نوع `user`، واستدعاء التابع `user` الخاص بالمشغّل يُرجع تفاصيل المستخدم.

رموز البوت مفيدة أساسًا إذا كان تطبيقك سيرسل إشعارات إلى مساحات عمل Slack خارجية يملكها مستخدمو تطبيقك. لتوليد رمز بوت، استدعِ التابع `asBotUser` قبل إعادة توجيه المستخدم إلى Slack للمصادقة:

```php
return Socialite::driver('slack')
    ->asBotUser()
    ->setScopes(['chat:write', 'chat:write.public', 'chat:write.customize'])
    ->redirect();
```

وبالإضافة إلى ذلك، يجب استدعاء التابع `asBotUser` قبل استدعاء التابع `user` بعد أن يعيد Slack توجيه المستخدم إلى تطبيقك عقب المصادقة:

```php
$user = Socialite::driver('slack')->asBotUser()->user();
```

عند توليد رمز بوت، سيظل التابع `user` يُرجع نسخة من `Laravel\Socialite\Two\User`، لكن الخاصية `token` وحدها هي التي تُملأ. يمكن تخزين هذا الرمز من أجل [إرسال إشعارات إلى مساحات عمل Slack الخاصة بالمستخدم الذي تمت مصادقته](/docs/{{version}}/notifications#notifying-external-slack-workspaces).

<a name="optional-parameters"></a>
### المعاملات الاختيارية

يدعم عدد من مزوّدي OAuth معاملات اختيارية أخرى في طلب إعادة التوجيه. لتضمين أي معاملات اختيارية في الطلب، استدعِ التابع `with` ومرّر إليه مصفوفة ترابطية (associative array):

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('google')
    ->with(['hd' => 'example.com'])
    ->redirect();
```

> [!WARNING]
> عند استخدام التابع `with`، احرص على ألا تمرّر أي كلمات محجوزة مثل `state` أو `response_type`.

<a name="retrieving-user-details"></a>
## جلب تفاصيل المستخدم

بعد إعادة توجيه المستخدم إلى مسار الاستدعاء الراجع للمصادقة في تطبيقك، يمكنك جلب تفاصيله باستخدام التابع `user` في Socialite. يوفّر الكائن الذي يُرجعه التابع `user` مجموعة متنوعة من الخصائص والتوابع التي يمكنك استخدامها لتخزين معلومات المستخدم في قاعدة بياناتك.

قد تختلف الخصائص والتوابع المتاحة في هذا الكائن بحسب ما إذا كان مزوّد OAuth الذي تصادق عبره يدعم OAuth 1.0 أو OAuth 2.0:

```php
use Laravel\Socialite\Socialite;

Route::get('/auth/callback', function () {
    $user = Socialite::driver('github')->user();

    // OAuth 2.0 providers...
    $token = $user->token;
    $refreshToken = $user->refreshToken;
    $expiresIn = $user->expiresIn;

    // OAuth 1.0 providers...
    $token = $user->token;
    $tokenSecret = $user->tokenSecret;

    // All providers...
    $user->getId();
    $user->getNickname();
    $user->getName();
    $user->getEmail();
    $user->getAvatar();
});
```

<a name="retrieving-user-details-from-a-token-oauth2"></a>
#### جلب تفاصيل المستخدم من رمز

إذا كان لديك رمز وصول صالح لمستخدم، يمكنك جلب تفاصيله باستخدام التابع `userFromToken` في Socialite:

```php
use Laravel\Socialite\Socialite;

$user = Socialite::driver('github')->userFromToken($token);
```

إذا كنت تستخدم Facebook Limited Login عبر تطبيق iOS، فسيُرجع Facebook رمز OIDC بدلًا من رمز وصول. لجلب تفاصيل المستخدم من رمز OIDC، مرّر إلى التابع `userFromToken` قيمة nonce المستخدمة لبدء تسجيل الدخول:

```php
$user = Socialite::driver('facebook')->userFromToken($token, $nonce);
```

<a name="stateless-authentication"></a>
#### المصادقة عديمة الحالة

يمكن استخدام التابع `stateless` لتعطيل التحقق من حالة الجلسة. وهذا مفيد عند إضافة المصادقة الاجتماعية إلى واجهة API عديمة الحالة لا تعتمد على جلسات قائمة على ملفات تعريف الارتباط (cookies):

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('google')->stateless()->user();
```

<a name="testing"></a>
## الاختبار

يوفّر Laravel Socialite طريقة مريحة لاختبار خطوات مصادقة OAuth دون إرسال طلبات فعلية إلى مزوّدي OAuth. يتيح لك التابع `fake` محاكاة (mock) سلوك مزوّد OAuth وتحديد بيانات المستخدم التي يجب إرجاعها.

<a name="faking-the-redirect"></a>
#### البديل الوهمي لإعادة التوجيه

لاختبار أن تطبيقك يعيد توجيه المستخدمين إلى مزوّد OAuth بشكل صحيح، يمكنك استدعاء التابع `fake` قبل إرسال طلب إلى مسار إعادة التوجيه. سيجعل ذلك Socialite يُرجع إعادة توجيه إلى رابط تفويض وهمي بدلًا من إعادة التوجيه إلى مزوّد OAuth الفعلي:

```php
use Laravel\Socialite\Socialite;

test('user is redirected to github', function () {
    Socialite::fake('github');

    $response = $this->get('/auth/github/redirect');

    $response->assertRedirect();
});
```

<a name="faking-the-callback"></a>
#### البديل الوهمي للاستدعاء الراجع

لاختبار مسار الاستدعاء الراجع في تطبيقك، يمكنك استدعاء التابع `fake` وتمرير نسخة من `User` لتُرجع عندما يطلب تطبيقك تفاصيل المستخدم من المزوّد. ويمكن إنشاء نسخة `User` باستخدام التابع `fake`:

```php
use Laravel\Socialite\Socialite;
use Laravel\Socialite\Two\User;

test('user can login with github', function () {
    Socialite::fake('github', User::fake([
        'id' => 'github-123',
        'name' => 'Jason Beggs',
        'email' => 'jason@example.com',
    ]));

    $response = $this->get('/auth/github/callback');

    $response->assertRedirect('/dashboard');

    $this->assertDatabaseHas('users', [
        'name' => 'Jason Beggs',
        'email' => 'jason@example.com',
        'github_id' => 'github-123',
    ]);
});
```

افتراضيًا، ستتضمن نسخة `User` قيمًا وهمية لرموز OAuth. وإذا لزم الأمر، يمكنك تجاوز (override) هذه القيم بتمرير سمات إضافية إلى التابع `fake`:

```php
$fakeUser = User::fake([
    'id' => 'github-123',
    'name' => 'Jason Beggs',
    'email' => 'jason@example.com',
    'token' => 'fake-token',
    'refreshToken' => 'fake-refresh-token',
    'expiresIn' => 3600,
    'approvedScopes' => ['read', 'write'],
]);
```

يمكن استخدام بدائل وهمية (fakes) لمستخدمي OAuth 1 باستخدام الصنف `Laravel\Socialite\One\User`.
