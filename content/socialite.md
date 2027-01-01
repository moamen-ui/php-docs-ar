# Laravel Socialite

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [ترقية Socialite](#upgrading-socialite)
- [الإعدادات](#configuration)
- [المصادقة](#authentication)
    - [الـ routing](#routing)
    - [المصادقة والتخزين](#authentication-and-storage)
    - [الـ access scopes](#access-scopes)
    - [الـ scopes الخاصة ببوت Slack](#slack-bot-scopes)
    - [المعاملات الاختيارية](#optional-parameters)
- [جلب تفاصيل المستخدم](#retrieving-user-details)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

بالإضافة إلى المصادقة (authentication) التقليدية المعتمدة على نماذج HTML، يوفّر Laravel أيضًا طريقة بسيطة ومريحة للمصادقة عبر OAuth providers باستخدام [Laravel Socialite](https://github.com/laravel/socialite). يدعم Socialite حاليًا المصادقة عبر Facebook وX وLinkedIn وGoogle وGitHub وGitLab وBitbucket وSlack.

> [!NOTE]
> تتوفر محوّلات (adapters) لمنصات أخرى عبر موقع [Socialite Providers](https://socialiteproviders.com/) الذي يديره المجتمع.

<a name="installation"></a>
## التثبيت

للبدء باستخدام Socialite، استخدم مدير الـ packages Composer لإضافة الـ package إلى dependencies مشروعك:

```shell
composer require laravel/socialite
```

<a name="upgrading-socialite"></a>
## ترقية Socialite

عند الترقية إلى إصدار رئيسي جديد من Socialite، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/socialite/blob/master/UPGRADE.md) بعناية.

<a name="configuration"></a>
## الإعدادات

قبل استخدام Socialite، ستحتاج إلى إضافة بيانات الاعتماد الخاصة بالـ OAuth providers التي يستخدمها تطبيقك. وعادةً يمكنك الحصول على هذه البيانات بإنشاء «تطبيق مطوّر» (developer application) في لوحة تحكم الخدمة التي ستتم المصادقة (authentication) عبرها.

يجب وضع بيانات الاعتماد هذه في ملف الإعدادات `config/services.php` الخاص بتطبيقك، واستخدام المفتاح `facebook` أو `x` أو `linkedin-openid` أو `google` أو `github` أو `gitlab` أو `bitbucket` أو `slack` أو `slack-openid`، بحسب الـ providers التي يحتاج إليها تطبيقك:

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
### الـ routing

لمصادقة المستخدمين عبر OAuth provider، ستحتاج إلى اثنين من الـ routes: الأول لعمل redirect للمستخدم إلى الـ OAuth provider، والثاني لتلقّي الـ callback من الـ provider بعد المصادقة (authentication). توضّح الأمثلة التالية تنفيذ كلا الـ routes:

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

تتولى الدالة `redirect` التي يوفّرها الـ facade `Socialite` عمل redirect للمستخدم إلى الـ OAuth provider، بينما تفحص الدالة `user` الطلب (request) الوارد وتجلب معلومات المستخدم من الـ provider بعد موافقته على طلب المصادقة.

<a name="authentication-and-storage"></a>
### المصادقة والتخزين

بعد جلب المستخدم من الـ OAuth provider، يمكنك التحقق مما إذا كان المستخدم موجودًا في قاعدة بيانات تطبيقك و[مصادقته](/docs/{{version}}/authentication#authenticate-a-user-instance). وإذا لم يكن المستخدم موجودًا في قاعدة بيانات تطبيقك، فستنشئ عادةً سجلًا جديدًا في قاعدة البيانات يمثّله:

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
> لمزيد من المعلومات حول بيانات المستخدم التي يوفّرها كل OAuth provider، راجع التوثيق الخاص بـ[جلب تفاصيل المستخدم](#retrieving-user-details).

<a name="access-scopes"></a>
### الـ access scopes

قبل عمل redirect للمستخدم، يمكنك استخدام الدالة `scopes` لتحديد «الـ scopes» التي يجب تضمينها في طلب (request) المصادقة (authentication). تدمج هذه الدالة جميع الـ scopes المحددة سابقًا مع الـ scopes التي تحدّدها:

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('github')
    ->scopes(['read:user', 'public_repo'])
    ->redirect();
```

ويمكنك استبدال جميع الـ scopes الموجودة في طلب المصادقة باستخدام الدالة `setScopes`:

```php
return Socialite::driver('github')
    ->setScopes(['read:user', 'public_repo'])
    ->redirect();
```

<a name="slack-bot-scopes"></a>
### الـ scopes الخاصة ببوت Slack

يوفّر الـ API الخاص بـ Slack [أنواعًا مختلفة من الـ access tokens](https://api.slack.com/authentication/token-types)، ولكل نوع مجموعته الخاصة من [الـ scopes الخاصة بالصلاحيات (permission)](https://api.slack.com/scopes). يتوافق Socialite مع كلا نوعي الـ access tokens التاليين في Slack:

<div class="content-list" markdown="1">

- رمز البوت (يبدأ بالبادئة `xoxb-`)
- رمز المستخدم (يبدأ بالبادئة `xoxp-`)

</div>

افتراضيًا، يولّد الـ driver `slack` token من نوع `user`، واستدعاء الدالة `user` الخاصة بالـ driver يُرجع تفاصيل المستخدم.

تفيد tokens البوت أساسًا إذا كان تطبيقك سيرسل إشعارات إلى مساحات عمل Slack خارجية يملكها مستخدمو تطبيقك. لتوليد token بوت، استدعِ الدالة `asBotUser` قبل عمل redirect للمستخدم إلى Slack للمصادقة (authentication):

```php
return Socialite::driver('slack')
    ->asBotUser()
    ->setScopes(['chat:write', 'chat:write.public', 'chat:write.customize'])
    ->redirect();
```

وبالإضافة إلى ذلك، يجب استدعاء الدالة `asBotUser` قبل استدعاء الدالة `user` بعد أن يعمل Slack redirect للمستخدم إلى تطبيقك عقب المصادقة:

```php
$user = Socialite::driver('slack')->asBotUser()->user();
```

عند توليد token بوت، ستظل الدالة `user` تُرجع نسخة (instance) من `Laravel\Socialite\Two\User`، لكن الخاصية `token` وحدها هي التي تُملأ. يمكن تخزين هذا الـ token من أجل [إرسال إشعارات إلى مساحات عمل Slack الخاصة بالمستخدم الذي تمت مصادقته](/docs/{{version}}/notifications#notifying-external-slack-workspaces).

<a name="optional-parameters"></a>
### المعاملات الاختيارية

يدعم عدد من OAuth providers معاملات (parameter) اختيارية أخرى في طلب (request) الـ redirect. لتضمين أي معاملات اختيارية في الطلب، استدعِ الدالة `with` ومرّر إليه مصفوفة ترابطية (associative array):

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('google')
    ->with(['hd' => 'example.com'])
    ->redirect();
```

> [!WARNING]
> عند استخدام الدالة `with`، احرص على ألا تمرّر أي كلمات محجوزة مثل `state` أو `response_type`.

<a name="retrieving-user-details"></a>
## جلب تفاصيل المستخدم

بعد عمل redirect للمستخدم إلى الـ callback route الخاص بالمصادقة (authentication) في تطبيقك، يمكنك جلب تفاصيله باستخدام الدالة `user` في Socialite. يوفّر الكائن (object) الذي تُرجعه الدالة `user` مجموعة متنوعة من الخصائص (property) والدوال التي يمكنك استخدامها لتخزين معلومات المستخدم في قاعدة بياناتك.

قد تختلف الخصائص والدوال المتاحة في هذا الكائن بحسب ما إذا كان الـ OAuth provider الذي تصادق عبره يدعم OAuth 1.0 أو OAuth 2.0:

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
#### جلب تفاصيل المستخدم من token

إذا كان لديك access token صالح لمستخدم، يمكنك جلب تفاصيله باستخدام الدالة `userFromToken` في Socialite:

```php
use Laravel\Socialite\Socialite;

$user = Socialite::driver('github')->userFromToken($token);
```

إذا كنت تستخدم Facebook Limited Login عبر تطبيق iOS، فسيُرجع Facebook OIDC token بدلًا من access token. لجلب تفاصيل المستخدم من الـ OIDC token، مرّر إلى الدالة `userFromToken` قيمة nonce المستخدمة لبدء تسجيل الدخول:

```php
$user = Socialite::driver('facebook')->userFromToken($token, $nonce);
```

<a name="stateless-authentication"></a>
#### المصادقة عديمة الحالة

يمكن استخدام الدالة `stateless` لتعطيل التحقق من حالة (state) الـ session. وهذا مفيد عند إضافة المصادقة (authentication) الاجتماعية إلى API عديم الحالة لا يعتمد على sessions قائمة على الـ cookies:

```php
use Laravel\Socialite\Socialite;

return Socialite::driver('google')->stateless()->user();
```

<a name="testing"></a>
## الاختبار

يوفّر Laravel Socialite طريقة مريحة لاختبار خطوات مصادقة (authentication) OAuth دون إرسال طلبات (request) فعلية إلى OAuth providers. تتيح لك الدالة `fake` عمل mock لسلوك الـ OAuth provider وتحديد بيانات المستخدم التي يجب إرجاعها.

<a name="faking-the-redirect"></a>
#### عمل fake للـ redirect

لاختبار أن تطبيقك يعمل redirect للمستخدمين إلى OAuth provider بشكل صحيح، يمكنك استدعاء الدالة `fake` قبل إرسال طلب (request) إلى الـ redirect route. سيجعل ذلك Socialite يُرجع redirect إلى رابط تفويض (authorization) وهمي بدلًا من عمل redirect إلى الـ OAuth provider الفعلي:

```php
use Laravel\Socialite\Socialite;

test('user is redirected to github', function () {
    Socialite::fake('github');

    $response = $this->get('/auth/github/redirect');

    $response->assertRedirect();
});
```

<a name="faking-the-callback"></a>
#### عمل fake للـ callback

لاختبار الـ callback route في تطبيقك، يمكنك استدعاء الدالة `fake` وتمرير نسخة (instance) من `User` لتُرجع عندما يطلب تطبيقك تفاصيل المستخدم من الـ provider. ويمكن إنشاء نسخة `User` باستخدام الدالة `fake`:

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

افتراضيًا، ستتضمن نسخة `User` قيمًا وهمية لـ OAuth tokens. وإذا لزم الأمر، يمكنك تجاوز (override) هذه القيم بتمرير سمات (attribute) إضافية إلى الدالة `fake`:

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

يمكن عمل fake لمستخدمي OAuth 1 باستخدام الصنف `Laravel\Socialite\One\User`.
