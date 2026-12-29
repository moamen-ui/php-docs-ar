# Laravel Passport

- [مقدمة](#introduction)
    - [Passport أم Sanctum؟](#passport-or-sanctum)
- [التثبيت](#installation)
    - [نشر Passport](#deploying-passport)
    - [ترقية Passport](#upgrading-passport)
- [الإعدادات](#configuration)
    - [مدة صلاحية الرموز](#token-lifetimes)
    - [تجاوز النماذج الافتراضية](#overriding-default-models)
    - [تجاوز المسارات](#overriding-routes)
- [منح رمز التفويض (Authorization Code Grant)](#authorization-code-grant)
    - [إدارة العملاء](#managing-clients)
    - [طلب الرموز](#requesting-tokens)
    - [إدارة الرموز](#managing-tokens)
    - [تجديد الرموز](#refreshing-tokens)
    - [إلغاء الرموز](#revoking-tokens)
    - [إزالة الرموز](#purging-tokens)
- [منح رمز التفويض مع PKCE](#code-grant-pkce)
    - [إنشاء العميل](#creating-a-auth-pkce-grant-client)
    - [طلب الرموز](#requesting-auth-pkce-grant-tokens)
- [منح تفويض الجهاز (Device Authorization Grant)](#device-authorization-grant)
    - [إنشاء عميل لمنح تفويض الجهاز](#creating-a-device-authorization-grant-client)
    - [طلب الرموز](#requesting-device-authorization-grant-tokens)
- [منح كلمة المرور (Password Grant)](#password-grant)
    - [إنشاء عميل لمنح كلمة المرور](#creating-a-password-grant-client)
    - [طلب الرموز](#requesting-password-grant-tokens)
    - [طلب جميع النطاقات](#requesting-all-scopes)
    - [تخصيص مزوّد المستخدمين](#customizing-the-user-provider)
    - [تخصيص حقل اسم المستخدم](#customizing-the-username-field)
    - [تخصيص التحقق من كلمة المرور](#customizing-the-password-validation)
- [المنح الضمني (Implicit Grant)](#implicit-grant)
- [منح بيانات اعتماد العميل (Client Credentials Grant)](#client-credentials-grant)
    - [جلب الرموز](#retrieving-tokens)
- [رموز الوصول الشخصية](#personal-access-tokens)
    - [إنشاء عميل وصول شخصي](#creating-a-personal-access-client)
    - [تخصيص مزوّد المستخدمين](#customizing-the-user-provider-for-pat)
    - [إدارة رموز الوصول الشخصية](#managing-personal-access-tokens)
- [حماية المسارات](#protecting-routes)
    - [عبر البرمجية الوسيطة](#via-middleware)
    - [تمرير رمز الوصول](#passing-the-access-token)
- [نطاقات الرموز](#token-scopes)
    - [تعريف النطاقات](#defining-scopes)
    - [النطاق الافتراضي](#default-scope)
    - [إسناد النطاقات إلى الرموز](#assigning-scopes-to-tokens)
    - [فحص النطاقات](#checking-scopes)
- [مصادقة SPA](#spa-authentication)
- [الأحداث](#events)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Passport](https://github.com/laravel/passport) تنفيذًا كاملًا لخادم OAuth2 لتطبيق Laravel الخاص بك في دقائق معدودة. بُني Passport فوق [خادم League OAuth2](https://github.com/thephpleague/oauth2-server) الذي يتولى صيانته Andy Millington وSimon Hamp.

> [!NOTE]
> يفترض هذا التوثيق أنك على دراية بـOAuth2. وإن كنت لا تعرف شيئًا عن OAuth2، فننصحك بالتعرّف على [المصطلحات](https://oauth2.thephpleague.com/terminology/) والميزات العامة لـOAuth2 قبل أن تتابع.

<a name="passport-or-sanctum"></a>
### Passport أم Sanctum؟

قبل أن تبدأ، قد ترغب في تحديد ما إذا كان تطبيقك سيستفيد أكثر من Laravel Passport أم من [Laravel Sanctum](/docs/{{version}}/sanctum). إذا كان تطبيقك يحتاج حتمًا إلى دعم OAuth2، فعليك استخدام Laravel Passport.

أما إذا كنت تريد مصادقة تطبيق من صفحة واحدة (SPA) أو تطبيق جوال، أو إصدار رموز API، فعليك استخدام [Laravel Sanctum](/docs/{{version}}/sanctum). لا يدعم Laravel Sanctum بروتوكول OAuth2، لكنه يوفّر تجربة تطوير أبسط بكثير لمصادقة واجهات API.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Passport عبر أمر Artisan المسمّى `install:api`:

```shell
php artisan install:api --passport
```

ينشر هذا الأمر تهجيرات (migrations) قاعدة البيانات اللازمة لإنشاء الجداول التي يحتاجها تطبيقك لتخزين عملاء OAuth2 ورموز الوصول، ثم يشغّلها. كما ينشئ الأمر مفاتيح التشفير المطلوبة لتوليد رموز وصول آمنة.

بعد تشغيل الأمر `install:api`، أضف السمة (trait) `Laravel\Passport\HasApiTokens` والواجهة (interface) `Laravel\Passport\Contracts\OAuthenticatable` إلى النموذج `App\Models\User`. توفّر هذه السمة لنموذجك بعض التوابع المساعدة التي تتيح لك فحص رمز المستخدم المصادَق عليه ونطاقاته (scopes):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passport\Contracts\OAuthenticatable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable implements OAuthenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

وأخيرًا، في ملف إعدادات تطبيقك `config/auth.php`، يجب أن تعرّف حارس مصادقة (guard) باسم `api` وتضبط الخيار `driver` على القيمة `passport`. سيوجّه هذا تطبيقك إلى استخدام `TokenGuard` الخاص بـPassport عند مصادقة طلبات API الواردة:

```php
'guards' => [
    'web' => [
        'driver' => 'session',
        'provider' => 'users',
    ],

    'api' => [
        'driver' => 'passport',
        'provider' => 'users',
    ],
],
```

<a name="deploying-passport"></a>
### نشر Passport

عند نشر Passport على خوادم تطبيقك للمرة الأولى، ستحتاج غالبًا إلى تشغيل الأمر `passport:keys`. يولّد هذا الأمر مفاتيح التشفير التي يحتاجها Passport لتوليد رموز الوصول. وعادةً لا تُحفظ المفاتيح المولَّدة في نظام التحكم بالإصدارات:

```shell
php artisan passport:keys
```

وعند الحاجة، يمكنك تحديد المسار (path) الذي تُحمَّل منه مفاتيح Passport، وذلك باستخدام التابع `Passport::loadKeysFrom`. وعادةً يُستدعى هذا التابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::loadKeysFrom(__DIR__.'/../secrets/oauth');
}
```

<a name="loading-keys-from-the-environment"></a>
#### تحميل المفاتيح من البيئة

وبدلًا من ذلك، يمكنك نشر ملف إعدادات Passport باستخدام أمر Artisan المسمّى `vendor:publish`:

```shell
php artisan vendor:publish --tag=passport-config
```

بعد نشر ملف الإعدادات، يمكنك تحميل مفاتيح التشفير الخاصة بتطبيقك بتعريفها بوصفها متغيرات بيئة:

```ini
PASSPORT_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
<private key here>
-----END RSA PRIVATE KEY-----"

PASSPORT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----
<public key here>
-----END PUBLIC KEY-----"
```

<a name="upgrading-passport"></a>
### ترقية Passport

عند الترقية إلى إصدار رئيسي جديد من Passport، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/passport/blob/master/UPGRADE.md) بعناية.

<a name="configuration"></a>
## الإعدادات

<a name="token-lifetimes"></a>
### مدة صلاحية الرموز

افتراضيًا، يُصدر Passport رموز وصول طويلة الأمد تنتهي صلاحيتها بعد سنة واحدة. وإذا أردت ضبط مدة صلاحية أطول أو أقصر، فيمكنك استخدام التوابع `tokensExpireIn` و`refreshTokensExpireIn` و`personalAccessTokensExpireIn`. ويجب استدعاء هذه التوابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Carbon\CarbonInterval;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::tokensExpireIn(CarbonInterval::days(15));
    Passport::refreshTokensExpireIn(CarbonInterval::days(30));
    Passport::personalAccessTokensExpireIn(CarbonInterval::months(6));
}
```

> [!WARNING]
> الأعمدة `expires_at` في جداول قاعدة بيانات Passport للقراءة فقط وللعرض فحسب. فعند إصدار الرموز، يخزّن Passport معلومات انتهاء الصلاحية داخل الرموز الموقّعة والمشفّرة. وإذا احتجت إلى إبطال رمز ما، فعليك [إلغاءه](#revoking-tokens).

<a name="overriding-default-models"></a>
### تجاوز النماذج الافتراضية

يمكنك توسيع النماذج التي يستخدمها Passport داخليًا، وذلك بتعريف نموذج خاص بك يوسّع نموذج Passport المقابل:

```php
use Laravel\Passport\Client as PassportClient;

class Client extends PassportClient
{
    // ...
}
```

بعد تعريف نموذجك، يمكنك توجيه Passport إلى استخدام نموذجك المخصص عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تُعلم Passport بنماذجك المخصصة في التابع `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\Passport\AuthCode;
use App\Models\Passport\Client;
use App\Models\Passport\DeviceCode;
use App\Models\Passport\RefreshToken;
use App\Models\Passport\Token;
use Laravel\Passport\Passport;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::useTokenModel(Token::class);
    Passport::useRefreshTokenModel(RefreshToken::class);
    Passport::useAuthCodeModel(AuthCode::class);
    Passport::useClientModel(Client::class);
    Passport::useDeviceCodeModel(DeviceCode::class);
}
```

<a name="overriding-routes"></a>
### تجاوز المسارات

قد ترغب أحيانًا في تخصيص المسارات التي يعرّفها Passport. ولتحقيق ذلك، عليك أولًا تجاهل المسارات التي يسجّلها Passport بإضافة `Passport::ignoreRoutes` إلى التابع `register` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Laravel\Passport\Passport;

/**
 * Register any application services.
 */
public function register(): void
{
    Passport::ignoreRoutes();
}
```

بعد ذلك، يمكنك نسخ المسارات التي يعرّفها Passport في [ملف مساراته](https://github.com/laravel/passport/blob/master/routes/web.php) إلى ملف `routes/web.php` في تطبيقك وتعديلها كما تشاء:

```php
Route::group([
    'as' => 'passport.',
    'prefix' => config('passport.path', 'oauth'),
    'namespace' => '\Laravel\Passport\Http\Controllers',
], function () {
    // Passport routes...
});
```

<a name="authorization-code-grant"></a>
## منح رمز التفويض (Authorization Code Grant)

استخدام OAuth2 عبر رموز التفويض هو الطريقة التي يعرفها معظم المطورين في OAuth2. فعند استخدام رموز التفويض، يعيد تطبيق العميل توجيه المستخدم إلى خادمك حيث يوافق على طلب إصدار رمز وصول للعميل أو يرفضه.

للبدء، علينا أن نخبر Passport كيف يُرجع عرض «التفويض» (authorization view) الخاص بنا.

يمكن تخصيص منطق تصيير عرض التفويض بالكامل باستخدام التوابع المناسبة المتاحة عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Inertia\Inertia;
use Laravel\Passport\Passport;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    // By providing a view name...
    Passport::authorizationView('auth.oauth.authorize');

    // By providing a closure...
    Passport::authorizationView(
        fn ($parameters) => Inertia::render('Auth/OAuth/Authorize', [
            'request' => $parameters['request'],
            'authToken' => $parameters['authToken'],
            'client' => $parameters['client'],
            'user' => $parameters['user'],
            'scopes' => $parameters['scopes'],
        ])
    );
}
```

سيعرّف Passport تلقائيًا المسار `/oauth/authorize` الذي يُرجع هذا العرض. ويجب أن يتضمن القالب `auth.oauth.authorize` نموذج HTML (form) يرسل طلب POST إلى المسار `passport.authorizations.approve` للموافقة على التفويض، ونموذجًا آخر يرسل طلب DELETE إلى المسار `passport.authorizations.deny` لرفضه. ويتوقع المساران `passport.authorizations.approve` و`passport.authorizations.deny` الحقول `state` و`client_id` و`auth_token`.

<a name="managing-clients"></a>
### إدارة العملاء

يحتاج المطورون الذين يبنون تطبيقات تتفاعل مع واجهة API الخاصة بتطبيقك إلى تسجيل تطبيقاتهم لديك بإنشاء «عميل» (client). وعادةً يتألف ذلك من تزويدك باسم تطبيقهم ومعرّف URI يمكن لتطبيقك إعادة التوجيه إليه بعد موافقة المستخدمين على طلب التفويض.

<a name="managing-first-party-clients"></a>
#### عملاء الطرف الأول

أبسط طريقة لإنشاء عميل هي استخدام أمر Artisan المسمّى `passport:client`. ويمكن استخدام هذا الأمر لإنشاء عملاء الطرف الأول أو لاختبار وظائف OAuth2 لديك. وعند تشغيل الأمر `passport:client`، سيطلب منك Passport مزيدًا من المعلومات عن عميلك، ثم يزوّدك بمعرّف العميل (client ID) وسرّه (secret):

```shell
php artisan passport:client
```

وإذا أردت السماح بعدة معرّفات URI لإعادة التوجيه لعميلك، فيمكنك تحديدها في قائمة مفصولة بفواصل عندما يطلب منك الأمر `passport:client` إدخال معرّف URI. ويجب ترميز أي معرّفات URI تحتوي على فواصل (URI encoding):

```shell
https://third-party-app.com/callback,https://example.com/oauth/redirect
```

<a name="managing-third-party-clients"></a>
#### عملاء الطرف الثالث

بما أن مستخدمي تطبيقك لن يتمكنوا من استخدام الأمر `passport:client`، فيمكنك استخدام التابع `createAuthorizationCodeGrantClient` في الصنف `Laravel\Passport\ClientRepository` لتسجيل عميل لمستخدم معيّن:

```php
use App\Models\User;
use Laravel\Passport\ClientRepository;

$user = User::find($userId);

// Creating an OAuth app client that belongs to the given user...
$client = app(ClientRepository::class)->createAuthorizationCodeGrantClient(
    user: $user,
    name: 'Example App',
    redirectUris: ['https://third-party-app.com/callback'],
    confidential: false,
    enableDeviceFlow: true
);

// Retrieving all the OAuth app clients that belong to the user...
$clients = $user->oauthApps()->get();
```

يُرجع التابع `createAuthorizationCodeGrantClient` نسخة من `Laravel\Passport\Client`. ويمكنك عرض `$client->id` للمستخدم بوصفه معرّف العميل، و`$client->plainSecret` بوصفه سرّ العميل.

<a name="requesting-tokens"></a>
### طلب الرموز

<a name="requesting-tokens-redirecting-for-authorization"></a>
#### إعادة التوجيه للتفويض

بعد إنشاء العميل، يمكن للمطورين استخدام معرّف العميل وسرّه لطلب رمز تفويض ورمز وصول من تطبيقك. أولًا، يجب أن يرسل التطبيق المستهلك طلب إعادة توجيه إلى المسار `/oauth/authorize` في تطبيقك على النحو التالي:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Str;

Route::get('/redirect', function (Request $request) {
    $request->session()->put('state', $state = Str::random(40));

    $query = http_build_query([
        'client_id' => 'your-client-id',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'response_type' => 'code',
        'scope' => 'user:read orders:create',
        'state' => $state,
        // 'prompt' => '', // "none", "consent", or "login"
    ]);

    return redirect('https://passport-app.test/oauth/authorize?'.$query);
});
```

يمكن استخدام المعامل `prompt` لتحديد سلوك المصادقة في تطبيق Passport.

إذا كانت قيمة `prompt` هي `none`، فسيرمي Passport دائمًا خطأ مصادقة إذا لم يكن المستخدم مصادَقًا عليه بالفعل في تطبيق Passport. وإذا كانت القيمة `consent`، فسيعرض Passport دائمًا شاشة الموافقة على التفويض، حتى لو سبق منح جميع النطاقات للتطبيق المستهلك. أما عندما تكون القيمة `login`، فسيطلب تطبيق Passport دائمًا من المستخدم تسجيل الدخول مجددًا إلى التطبيق، حتى لو كانت لديه جلسة قائمة.

وإذا لم تُمرَّر قيمة للمعامل `prompt`، فلن يُطلب من المستخدم التفويض إلا إذا لم يكن قد فوّض سابقًا وصول التطبيق المستهلك إلى النطاقات المطلوبة.

> [!NOTE]
> تذكّر أن Passport يعرّف المسار `/oauth/authorize` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="approving-the-request"></a>
#### الموافقة على الطلب

عند استقبال طلبات التفويض، يستجيب Passport تلقائيًا بحسب قيمة المعامل `prompt` (إن وُجد)، وقد يعرض للمستخدم قالبًا يتيح له الموافقة على طلب التفويض أو رفضه. وإذا وافق على الطلب، فسيُعاد توجيهه إلى `redirect_uri` الذي حدده التطبيق المستهلك. ويجب أن يطابق `redirect_uri` رابط `redirect` الذي حُدد عند إنشاء العميل.

قد ترغب أحيانًا في تخطي سؤال المستخدم عن التفويض، كما عند تفويض عميل من الطرف الأول. ويمكنك ذلك بـ[توسيع النموذج `Client`](#overriding-default-models) وتعريف التابع `skipsAuthorization`. فإذا أرجع `skipsAuthorization` القيمة `true`، فسيُوافَق على العميل ويُعاد توجيه المستخدم فورًا إلى `redirect_uri`، ما لم يكن التطبيق المستهلك قد ضبط المعامل `prompt` صراحةً عند إعادة التوجيه للتفويض:

```php
<?php

namespace App\Models\Passport;

use Illuminate\Contracts\Auth\Authenticatable;
use Laravel\Passport\Client as BaseClient;

class Client extends BaseClient
{
    /**
     * Determine if the client should skip the authorization prompt.
     *
     * @param  \Laravel\Passport\Scope[]  $scopes
     */
    public function skipsAuthorization(Authenticatable $user, array $scopes): bool
    {
        return $this->firstParty();
    }
}
```

<a name="requesting-tokens-converting-authorization-codes-to-access-tokens"></a>
#### تحويل رموز التفويض إلى رموز وصول

إذا وافق المستخدم على طلب التفويض، فسيُعاد توجيهه إلى التطبيق المستهلك. وعلى المستهلك أن يتحقق أولًا من المعامل `state` بمقارنته بالقيمة التي خزّنها قبل إعادة التوجيه. فإذا تطابق المعامل `state`، فعلى المستهلك إرسال طلب `POST` إلى تطبيقك لطلب رمز وصول. ويجب أن يتضمن الطلب رمز التفويض الذي أصدره تطبيقك عندما وافق المستخدم على طلب التفويض:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

Route::get('/callback', function (Request $request) {
    $state = $request->session()->pull('state');

    throw_unless(
        strlen($state) > 0 && $state === $request->state,
        InvalidArgumentException::class,
        'Invalid state value.'
    );

    $response = Http::asForm()->post('https://passport-app.test/oauth/token', [
        'grant_type' => 'authorization_code',
        'client_id' => 'your-client-id',
        'client_secret' => 'your-client-secret',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'code' => $request->code,
    ]);

    return $response->json();
});
```

سيُرجع المسار `/oauth/token` استجابة JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية رمز الوصول.

> [!NOTE]
> كما هي الحال مع المسار `/oauth/authorize`، يعرّف Passport المسار `/oauth/token` لك، فلا حاجة إلى تعريفه يدويًا.

<a name="managing-tokens"></a>
### إدارة الرموز

يمكنك جلب رموز المستخدم المفوَّضة باستخدام التابع `tokens` في السمة (trait) `Laravel\Passport\HasApiTokens`. ويمكن استخدام ذلك مثلًا لتوفير لوحة تحكم لمستخدميك يتتبعون فيها اتصالاتهم بتطبيقات الأطراف الثالثة:

```php
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Date;
use Laravel\Passport\Token;

$user = User::find($userId);

// Retrieving all of the valid tokens for the user...
$tokens = $user->tokens()
    ->where('revoked', false)
    ->where('expires_at', '>', Date::now())
    ->get();

// Retrieving all the user's connections to third-party OAuth app clients...
$connections = $tokens->load('client')
    ->reject(fn (Token $token) => $token->client->firstParty())
    ->groupBy('client_id')
    ->map(fn (Collection $tokens) => [
        'client' => $tokens->first()->client,
        'scopes' => $tokens->pluck('scopes')->flatten()->unique()->values()->all(),
        'tokens_count' => $tokens->count(),
    ])
    ->values();
```

<a name="refreshing-tokens"></a>
### تجديد الرموز

إذا كان تطبيقك يصدر رموز وصول قصيرة الأمد، فسيحتاج المستخدمون إلى تجديد رموز الوصول عبر رمز التجديد (refresh token) الذي زُوّدوا به عند إصدار رمز الوصول:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/token', [
    'grant_type' => 'refresh_token',
    'refresh_token' => 'the-refresh-token',
    'client_id' => 'your-client-id',
    'client_secret' => 'your-client-secret', // Required for confidential clients only...
    'scope' => 'user:read orders:create',
]);

return $response->json();
```

سيُرجع المسار `/oauth/token` استجابة JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية رمز الوصول.

<a name="revoking-tokens"></a>
### إلغاء الرموز

يمكنك إلغاء رمز باستخدام التابع `revoke` في النموذج `Laravel\Passport\Token`. ويمكنك إلغاء رمز التجديد الخاص بالرمز باستخدام التابع `revoke` في النموذج `Laravel\Passport\RefreshToken`:

```php
use Laravel\Passport\Passport;
use Laravel\Passport\Token;

$token = Passport::token()->find($tokenId);

// Revoke an access token...
$token->revoke();

// Revoke the token's refresh token...
$token->refreshToken?->revoke();

// Revoke all of the user's tokens...
User::find($userId)->tokens()->each(function (Token $token) {
    $token->revoke();
    $token->refreshToken?->revoke();
});
```

<a name="purging-tokens"></a>
### إزالة الرموز

عندما تُلغى الرموز أو تنتهي صلاحيتها، قد ترغب في إزالتها من قاعدة البيانات. ويمكن لأمر Artisan المسمّى `passport:purge` المضمَّن في Passport أن يفعل ذلك نيابةً عنك:

```shell
# Purge revoked and expired tokens, auth codes, and device codes...
php artisan passport:purge

# Only purge tokens expired for more than 6 hours...
php artisan passport:purge --expired --hours=6

# Only purge revoked tokens, auth codes, and device codes...
php artisan passport:purge --revoked

# Only purge expired tokens, auth codes, and device codes...
php artisan passport:purge --expired
```

ويمكنك أيضًا ضبط [مهمة مجدولة](/docs/{{version}}/scheduling) في الملف `routes/console.php` الخاص بتطبيقك لتقليم رموزك تلقائيًا وفق جدول زمني:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('passport:purge')->hourly();
```

<a name="code-grant-pkce"></a>
## منح رمز التفويض مع PKCE

منح رمز التفويض مع «مفتاح الإثبات لتبادل الرمز» (Proof Key for Code Exchange، أي PKCE) طريقة آمنة لمصادقة التطبيقات ذات الصفحة الواحدة أو تطبيقات الجوال للوصول إلى واجهة API الخاصة بك. ويجب استخدام هذا النوع من المنح عندما لا يمكنك ضمان تخزين سرّ العميل بسرية، أو للتخفيف من خطر اعتراض مهاجم لرمز التفويض. ويحلّ مزيج من «مُتحقِّق الرمز» (code verifier) و«تحدّي الرمز» (code challenge) محل سرّ العميل عند استبدال رمز التفويض برمز وصول.

<a name="creating-a-auth-pkce-grant-client"></a>
### إنشاء العميل

قبل أن يتمكن تطبيقك من إصدار رموز عبر منح رمز التفويض مع PKCE، ستحتاج إلى إنشاء عميل يدعم PKCE. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--public`:

```shell
php artisan passport:client --public
```

<a name="requesting-auth-pkce-grant-tokens"></a>
### طلب الرموز

<a name="code-verifier-code-challenge"></a>
#### مُتحقِّق الرمز وتحدّي الرمز

بما أن هذا النوع من المنح لا يوفّر سرّ عميل، فسيحتاج المطورون إلى توليد مزيج من مُتحقِّق الرمز وتحدّي الرمز من أجل طلب رمز.

يجب أن يكون مُتحقِّق الرمز سلسلة نصية عشوائية طولها بين 43 و128 محرفًا، تحتوي على أحرف وأرقام والمحارف `"-"` و`"."` و`"_"` و`"~"`، كما هو محدد في [مواصفة RFC 7636](https://tools.ietf.org/html/rfc7636).

ويجب أن يكون تحدّي الرمز سلسلة نصية مرمّزة بـBase64 تستخدم محارف آمنة للروابط وأسماء الملفات. ويجب حذف محارف `'='` الواقعة في نهايتها، وألّا توجد أي فواصل أسطر أو مسافات بيضاء أو محارف إضافية أخرى.

```php
$encoded = base64_encode(hash('sha256', $codeVerifier, true));

$codeChallenge = strtr(rtrim($encoded, '='), '+/', '-_');
```

<a name="code-grant-pkce-redirecting-for-authorization"></a>
#### إعادة التوجيه للتفويض

بعد إنشاء العميل، يمكنك استخدام معرّف العميل ومُتحقِّق الرمز وتحدّي الرمز المولَّدين لطلب رمز تفويض ورمز وصول من تطبيقك. أولًا، يجب أن يرسل التطبيق المستهلك طلب إعادة توجيه إلى المسار `/oauth/authorize` في تطبيقك:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Str;

Route::get('/redirect', function (Request $request) {
    $request->session()->put('state', $state = Str::random(40));

    $request->session()->put(
        'code_verifier', $codeVerifier = Str::random(128)
    );

    $codeChallenge = strtr(rtrim(
        base64_encode(hash('sha256', $codeVerifier, true))
    , '='), '+/', '-_');

    $query = http_build_query([
        'client_id' => 'your-client-id',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'response_type' => 'code',
        'scope' => 'user:read orders:create',
        'state' => $state,
        'code_challenge' => $codeChallenge,
        'code_challenge_method' => 'S256',
        // 'prompt' => '', // "none", "consent", or "login"
    ]);

    return redirect('https://passport-app.test/oauth/authorize?'.$query);
});
```

<a name="code-grant-pkce-converting-authorization-codes-to-access-tokens"></a>
#### تحويل رموز التفويض إلى رموز وصول

إذا وافق المستخدم على طلب التفويض، فسيُعاد توجيهه إلى التطبيق المستهلك. وعلى المستهلك أن يتحقق من المعامل `state` بمقارنته بالقيمة التي خزّنها قبل إعادة التوجيه، كما في منح رمز التفويض القياسي.

فإذا تطابق المعامل `state`، فعلى المستهلك إرسال طلب `POST` إلى تطبيقك لطلب رمز وصول. ويجب أن يتضمن الطلب رمز التفويض الذي أصدره تطبيقك عندما وافق المستخدم على طلب التفويض، مع مُتحقِّق الرمز الذي وُلّد في الأصل:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

Route::get('/callback', function (Request $request) {
    $state = $request->session()->pull('state');

    $codeVerifier = $request->session()->pull('code_verifier');

    throw_unless(
        strlen($state) > 0 && $state === $request->state,
        InvalidArgumentException::class
    );

    $response = Http::asForm()->post('https://passport-app.test/oauth/token', [
        'grant_type' => 'authorization_code',
        'client_id' => 'your-client-id',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'code_verifier' => $codeVerifier,
        'code' => $request->code,
    ]);

    return $response->json();
});
```

<a name="device-authorization-grant"></a>
## منح تفويض الجهاز (Device Authorization Grant)

يتيح منح تفويض الجهاز في OAuth2 للأجهزة التي لا تملك متصفحًا أو ذات الإدخال المحدود، مثل أجهزة التلفاز وأجهزة الألعاب، الحصول على رمز وصول عبر استبدال «رمز الجهاز» (device code). وعند استخدام تدفق الجهاز، يوجّه عميل الجهاز المستخدم إلى استخدام جهاز ثانٍ، مثل حاسوب أو هاتف ذكي، والاتصال بخادمك حيث يدخل «رمز المستخدم» (user code) المقدَّم له، ثم يوافق على طلب الوصول أو يرفضه.

للبدء، علينا أن نخبر Passport كيف يُرجع عرضَي «رمز المستخدم» و«التفويض» لدينا.

يمكن تخصيص منطق تصيير عرض التفويض بالكامل باستخدام التوابع المناسبة المتاحة عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك.

```php
use Inertia\Inertia;
use Laravel\Passport\Passport;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    // By providing a view name...
    Passport::deviceUserCodeView('auth.oauth.device.user-code');
    Passport::deviceAuthorizationView('auth.oauth.device.authorize');

    // By providing a closure...
    Passport::deviceUserCodeView(
        fn ($parameters) => Inertia::render('Auth/OAuth/Device/UserCode')
    );

    Passport::deviceAuthorizationView(
        fn ($parameters) => Inertia::render('Auth/OAuth/Device/Authorize', [
            'request' => $parameters['request'],
            'authToken' => $parameters['authToken'],
            'client' => $parameters['client'],
            'user' => $parameters['user'],
            'scopes' => $parameters['scopes'],
        ])
    );

    // ...
}
```

سيعرّف Passport تلقائيًا المسارات التي تُرجع هذه العروض. ويجب أن يتضمن القالب `auth.oauth.device.user-code` نموذج HTML يرسل طلب GET إلى المسار `passport.device.authorizations.authorize`. ويتوقع المسار `passport.device.authorizations.authorize` معاملَ استعلام باسم `user_code`.

ويجب أن يتضمن القالب `auth.oauth.device.authorize` نموذج HTML يرسل طلب POST إلى المسار `passport.device.authorizations.approve` للموافقة على التفويض، ونموذجًا آخر يرسل طلب DELETE إلى المسار `passport.device.authorizations.deny` لرفضه. ويتوقع المساران `passport.device.authorizations.approve` و`passport.device.authorizations.deny` الحقول `state` و`client_id` و`auth_token`.

<a name="creating-a-device-authorization-grant-client"></a>
### إنشاء عميل لمنح تفويض الجهاز

قبل أن يتمكن تطبيقك من إصدار رموز عبر منح تفويض الجهاز، ستحتاج إلى إنشاء عميل يدعم تدفق الجهاز. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--device`. سينشئ هذا الأمر عميلًا من الطرف الأول يدعم تدفق الجهاز، ويزوّدك بمعرّف العميل وسرّه:

```shell
php artisan passport:client --device
```

وبالإضافة إلى ذلك، يمكنك استخدام التابع `createDeviceAuthorizationGrantClient` في الصنف `ClientRepository` لتسجيل عميل من طرف ثالث يتبع المستخدم المحدد:

```php
use App\Models\User;
use Laravel\Passport\ClientRepository;

$user = User::find($userId);

$client = app(ClientRepository::class)->createDeviceAuthorizationGrantClient(
    user: $user,
    name: 'Example Device',
    confidential: false,
);
```

<a name="requesting-device-authorization-grant-tokens"></a>
### طلب الرموز

<a name="device-code"></a>
#### طلب رمز الجهاز

بعد إنشاء العميل، يمكن للمطورين استخدام معرّف العميل لطلب رمز جهاز من تطبيقك. أولًا، يجب أن يرسل الجهاز المستهلك طلب `POST` إلى المسار `/oauth/device/code` في تطبيقك لطلب رمز الجهاز:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/device/code', [
    'client_id' => 'your-client-id',
    'scope' => 'user:read orders:create',
]);

return $response->json();
```

سيُرجع هذا الطلب استجابة JSON تحتوي على السمات `device_code` و`user_code` و`verification_uri` و`interval` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية رمز الجهاز. أما السمة `interval` فتحتوي على عدد الثواني التي يجب أن ينتظرها الجهاز المستهلك بين الطلبات عند استطلاع المسار `/oauth/token` (polling)، وذلك لتجنب أخطاء تجاوز حد المعدل.

> [!NOTE]
> تذكّر أن Passport يعرّف المسار `/oauth/device/code` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="user-code"></a>
#### عرض عنوان التحقق ورمز المستخدم

بعد الحصول على رمز الجهاز، يجب أن يوجّه الجهاز المستهلك المستخدم إلى استخدام جهاز آخر وزيارة `verification_uri` المقدَّم، وإدخال `user_code` للموافقة على طلب التفويض.

<a name="polling-token-request"></a>
#### استطلاع طلب الرمز

بما أن المستخدم سيستخدم جهازًا منفصلًا لمنح الوصول (أو رفضه)، فيجب أن يستطلع الجهاز المستهلك المسار `/oauth/token` في تطبيقك ليعرف متى ردّ المستخدم على الطلب. وعلى الجهاز المستهلك أن يستخدم الحد الأدنى لفترة الاستطلاع `interval` الواردة في استجابة JSON عند طلب رمز الجهاز، لتجنب أخطاء تجاوز حد المعدل:

```php
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;

$interval = 5;

do {
    Sleep::for($interval)->seconds();

    $response = Http::asForm()->post('https://passport-app.test/oauth/token', [
        'grant_type' => 'urn:ietf:params:oauth:grant-type:device_code',
        'client_id' => 'your-client-id',
        'client_secret' => 'your-client-secret', // Required for confidential clients only...
        'device_code' => 'the-device-code',
    ]);

    if ($response->json('error') === 'slow_down') {
        $interval += 5;
    }
} while (in_array($response->json('error'), ['authorization_pending', 'slow_down']));

return $response->json();
```

وإذا وافق المستخدم على طلب التفويض، فسيُرجع هذا الطلب استجابة JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية رمز الوصول.

<a name="password-grant"></a>
## منح كلمة المرور (Password Grant)

> [!WARNING]
> لم نعد نوصي باستخدام رموز منح كلمة المرور. وبدلًا من ذلك، اختر [نوع منح يوصي به خادم OAuth2 حاليًا](https://oauth2.thephpleague.com/authorization-server/which-grant/).

يتيح منح كلمة المرور في OAuth2 لعملائك الآخرين من الطرف الأول، مثل تطبيق جوال، الحصول على رمز وصول باستخدام عنوان بريد إلكتروني / اسم مستخدم وكلمة مرور. وهذا يتيح لك إصدار رموز وصول لعملائك من الطرف الأول بأمان دون أن يمر مستخدموك بتدفق إعادة التوجيه الكامل لرمز التفويض في OAuth2.

لتفعيل منح كلمة المرور، استدعِ التابع `enablePasswordGrant` في التابع `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::enablePasswordGrant();
}
```

<a name="creating-a-password-grant-client"></a>
### إنشاء عميل لمنح كلمة المرور

قبل أن يتمكن تطبيقك من إصدار رموز عبر منح كلمة المرور، ستحتاج إلى إنشاء عميل لمنح كلمة المرور. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--password`.

```shell
php artisan passport:client --password
```

<a name="requesting-password-grant-tokens"></a>
### طلب الرموز

بعد تفعيل نوع المنح وإنشاء عميل لمنح كلمة المرور، يمكنك طلب رمز وصول بإرسال طلب `POST` إلى المسار `/oauth/token` مع البريد الإلكتروني للمستخدم وكلمة مروره. تذكّر أن Passport يسجّل هذا المسار بالفعل، فلا حاجة إلى تعريفه يدويًا. وإذا نجح الطلب، فستتلقى `access_token` و`refresh_token` في استجابة JSON من الخادم:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/token', [
    'grant_type' => 'password',
    'client_id' => 'your-client-id',
    'client_secret' => 'your-client-secret', // Required for confidential clients only...
    'username' => 'taylor@laravel.com',
    'password' => 'my-password',
    'scope' => 'user:read orders:create',
]);

return $response->json();
```

> [!NOTE]
> تذكّر أن رموز الوصول طويلة الأمد افتراضيًا. ومع ذلك، يمكنك [ضبط أقصى مدة صلاحية لرمز الوصول](#configuration) إذا لزم الأمر.

<a name="requesting-all-scopes"></a>
### طلب جميع النطاقات

عند استخدام منح كلمة المرور أو منح بيانات اعتماد العميل، قد ترغب في تفويض الرمز لجميع النطاقات التي يدعمها تطبيقك. ويمكنك ذلك بطلب النطاق `*`. وإذا طلبت النطاق `*`، فسيُرجع التابع `can` في نسخة الرمز القيمة `true` دائمًا. ولا يمكن إسناد هذا النطاق إلا إلى رمز صادر عبر منح `password` أو `client_credentials`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/token', [
    'grant_type' => 'password',
    'client_id' => 'your-client-id',
    'client_secret' => 'your-client-secret', // Required for confidential clients only...
    'username' => 'taylor@laravel.com',
    'password' => 'my-password',
    'scope' => '*',
]);
```

<a name="customizing-the-user-provider"></a>
### تخصيص مزوّد المستخدمين

إذا كان تطبيقك يستخدم أكثر من [مزوّد مستخدمين للمصادقة](/docs/{{version}}/authentication#introduction)، فيمكنك تحديد مزوّد المستخدمين الذي يستخدمه عميل منح كلمة المرور بتمرير الخيار `--provider` عند إنشاء العميل عبر الأمر `artisan passport:client --password`. ويجب أن يطابق اسم المزوّد المحدد مزوّدًا صالحًا معرَّفًا في ملف إعدادات تطبيقك `config/auth.php`. وبعد ذلك يمكنك [حماية مسارك باستخدام برمجية وسيطة (middleware)](#multiple-authentication-guards) لضمان ألّا يُفوَّض إلا المستخدمون التابعون للمزوّد المحدد في الحارس.

<a name="customizing-the-username-field"></a>
### تخصيص حقل اسم المستخدم

عند المصادقة باستخدام منح كلمة المرور، يستخدم Passport السمة `email` في نموذجك القابل للمصادقة بوصفها «اسم المستخدم». ومع ذلك، يمكنك تخصيص هذا السلوك بتعريف التابع `findForPassport` في نموذجك:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passport\Bridge\Client;
use Laravel\Passport\Contracts\OAuthenticatable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable implements OAuthenticatable
{
    use HasApiTokens, Notifiable;

    /**
     * Find the user instance for the given username.
     */
    public function findForPassport(string $username, Client $client): User
    {
        return $this->where('username', $username)->first();
    }
}
```

<a name="customizing-the-password-validation"></a>
### تخصيص التحقق من كلمة المرور

عند المصادقة باستخدام منح كلمة المرور، يستخدم Passport السمة `password` في نموذجك للتحقق من كلمة المرور المعطاة. وإذا لم تكن لنموذجك السمة `password` أو أردت تخصيص منطق التحقق من كلمة المرور، فيمكنك تعريف التابع `validateForPassportPasswordGrant` في نموذجك:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
use Laravel\Passport\Contracts\OAuthenticatable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable implements OAuthenticatable
{
    use HasApiTokens, Notifiable;

    /**
     * Validate the password of the user for the Passport password grant.
     */
    public function validateForPassportPasswordGrant(string $password): bool
    {
        return Hash::check($password, $this->password);
    }
}
```

<a name="implicit-grant"></a>
## المنح الضمني (Implicit Grant)

> [!WARNING]
> لم نعد نوصي باستخدام رموز المنح الضمني. وبدلًا من ذلك، اختر [نوع منح يوصي به خادم OAuth2 حاليًا](https://oauth2.thephpleague.com/authorization-server/which-grant/).

المنح الضمني يشبه منح رمز التفويض، لكن الرمز يُعاد إلى العميل دون استبدال رمز تفويض. ويُستخدم هذا النوع من المنح غالبًا في تطبيقات JavaScript أو تطبيقات الجوال التي لا يمكن فيها تخزين بيانات اعتماد العميل بأمان. ولتفعيل هذا النوع، استدعِ التابع `enableImplicitGrant` في التابع `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::enableImplicitGrant();
}
```

قبل أن يتمكن تطبيقك من إصدار رموز عبر المنح الضمني، ستحتاج إلى إنشاء عميل للمنح الضمني. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--implicit`.

```shell
php artisan passport:client --implicit
```

بعد تفعيل نوع المنح وإنشاء عميل ضمني، يمكن للمطورين استخدام معرّف العميل لطلب رمز وصول من تطبيقك. ويجب أن يرسل التطبيق المستهلك طلب إعادة توجيه إلى المسار `/oauth/authorize` في تطبيقك على النحو التالي:

```php
use Illuminate\Http\Request;

Route::get('/redirect', function (Request $request) {
    $request->session()->put('state', $state = Str::random(40));

    $query = http_build_query([
        'client_id' => 'your-client-id',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'response_type' => 'token',
        'scope' => 'user:read orders:create',
        'state' => $state,
        // 'prompt' => '', // "none", "consent", or "login"
    ]);

    return redirect('https://passport-app.test/oauth/authorize?'.$query);
});
```

> [!NOTE]
> تذكّر أن Passport يعرّف المسار `/oauth/authorize` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="client-credentials-grant"></a>
## منح بيانات اعتماد العميل (Client Credentials Grant)

يناسب منح بيانات اعتماد العميل المصادقة بين الآلات (machine-to-machine). فمثلًا، يمكنك استخدام هذا النوع من المنح في مهمة مجدولة تنفّذ مهام صيانة عبر واجهة API.

قبل أن يتمكن تطبيقك من إصدار رموز عبر منح بيانات اعتماد العميل، ستحتاج إلى إنشاء عميل لهذا النوع من المنح. ويمكنك ذلك باستخدام الخيار `--client` في أمر Artisan المسمّى `passport:client`:

```shell
php artisan passport:client --client
```

بعد ذلك، أسند البرمجية الوسيطة `Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner` إلى مسار:

```php
use Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner;

Route::get('/orders', function (Request $request) {
    // Access token is valid and the client is resource owner...
})->middleware(EnsureClientIsResourceOwner::class);
```

ولتقييد الوصول إلى المسار بنطاقات محددة، يمكنك تمرير قائمة بالنطاقات المطلوبة إلى التابع `using`:

```php
Route::get('/orders', function (Request $request) {
    // Access token is valid, the client is resource owner, and has both "servers:read" and "servers:create" scopes...
})->middleware(EnsureClientIsResourceOwner::using('servers:read', 'servers:create'));
```

> [!WARNING]
> يضبط [خادم OAuth2 الذي يعتمد عليه Passport](https://oauth2.thephpleague.com/database-setup/#:~:text=Please%20note%20that,the%20bearer%20token.) المطالبة `sub` في الرمز على معرّف العميل في رموز بيانات اعتماد العميل. وافتراضيًا يستخدم Passport معرّفات UUID للعملاء، فلا يمكن أن تتعارض مع المفتاح الأساسي للمستخدم حين يكون عددًا صحيحًا. لكن إذا ضبطت `Passport::$clientUuids` على `false`، فقد يؤدي رمز بيانات اعتماد العميل عن غير قصد إلى جلب مستخدم يطابق معرّفه معرّف العميل. وفي هذه الحالات، لا يمكن لاستخدام هذه البرمجية الوسيطة أن يضمن أن الرمز الوارد هو رمز بيانات اعتماد عميل.

<a name="retrieving-tokens"></a>
### جلب الرموز

لجلب رمز باستخدام نوع المنح هذا، أرسل طلبًا إلى نقطة النهاية `oauth/token`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/token', [
    'grant_type' => 'client_credentials',
    'client_id' => 'your-client-id',
    'client_secret' => 'your-client-secret',
    'scope' => 'servers:read servers:create',
]);

return $response->json()['access_token'];
```

<a name="personal-access-tokens"></a>
## رموز الوصول الشخصية

قد يرغب مستخدموك أحيانًا في إصدار رموز وصول لأنفسهم دون المرور بتدفق إعادة التوجيه المعتاد لرمز التفويض. والسماح للمستخدمين بإصدار رموز لأنفسهم عبر واجهة المستخدم في تطبيقك قد يفيدهم في تجربة واجهة API الخاصة بك، وقد يكون أيضًا أسلوبًا أبسط لإصدار رموز الوصول عمومًا.

> [!NOTE]
> إذا كان تطبيقك يستخدم Passport بصورة أساسية لإصدار رموز الوصول الشخصية، ففكّر في استخدام [Laravel Sanctum](/docs/{{version}}/sanctum)، وهي مكتبة Laravel الرسمية الخفيفة لإصدار رموز الوصول إلى API.

<a name="creating-a-personal-access-client"></a>
### إنشاء عميل وصول شخصي

قبل أن يتمكن تطبيقك من إصدار رموز وصول شخصية، ستحتاج إلى إنشاء عميل وصول شخصي. ويمكنك ذلك بتنفيذ أمر Artisan المسمّى `passport:client` مع الخيار `--personal`. وإذا كنت قد شغّلت الأمر `passport:install` بالفعل، فلا حاجة إلى تشغيل هذا الأمر:

```shell
php artisan passport:client --personal
```

<a name="customizing-the-user-provider-for-pat"></a>
### تخصيص مزوّد المستخدمين

إذا كان تطبيقك يستخدم أكثر من [مزوّد مستخدمين للمصادقة](/docs/{{version}}/authentication#introduction)، فيمكنك تحديد مزوّد المستخدمين الذي يستخدمه عميل منح الوصول الشخصي بتمرير الخيار `--provider` عند إنشاء العميل عبر الأمر `artisan passport:client --personal`. ويجب أن يطابق اسم المزوّد المحدد مزوّدًا صالحًا معرَّفًا في ملف إعدادات تطبيقك `config/auth.php`. وبعد ذلك يمكنك [حماية مسارك باستخدام برمجية وسيطة](#multiple-authentication-guards) لضمان ألّا يُفوَّض إلا المستخدمون التابعون للمزوّد المحدد في الحارس.

<a name="managing-personal-access-tokens"></a>
### إدارة رموز الوصول الشخصية

بعد إنشاء عميل وصول شخصي، يمكنك إصدار رموز لمستخدم معيّن باستخدام التابع `createToken` في نسخة النموذج `App\Models\User`. يقبل التابع `createToken` اسم الرمز وسيطًا أول، ومصفوفة اختيارية من [النطاقات](#token-scopes) وسيطًا ثانيًا:

```php
use App\Models\User;
use Illuminate\Support\Facades\Date;
use Laravel\Passport\Token;

$user = User::find($userId);

// Creating a token without scopes...
$token = $user->createToken('My Token')->accessToken;

// Creating a token with scopes...
$token = $user->createToken('My Token', ['user:read', 'orders:create'])->accessToken;

// Creating a token with all scopes...
$token = $user->createToken('My Token', ['*'])->accessToken;

// Retrieving all the valid personal access tokens that belong to the user...
$tokens = $user->tokens()
    ->with('client')
    ->where('revoked', false)
    ->where('expires_at', '>', Date::now())
    ->get()
    ->filter(fn (Token $token) => $token->client->hasGrantType('personal_access'));
```

<a name="protecting-routes"></a>
## حماية المسارات

<a name="via-middleware"></a>
### عبر البرمجية الوسيطة

يتضمن Passport [حارس مصادقة](/docs/{{version}}/authentication#adding-custom-guards) يتحقق من رموز الوصول في الطلبات الواردة. وبعد ضبط الحارس `api` على استخدام المشغّل `passport`، لا تحتاج إلا إلى تحديد البرمجية الوسيطة `auth:api` على أي مسارات تتطلب رمز وصول صالحًا:

```php
Route::get('/user', function () {
    // Only API authenticated users may access this route...
})->middleware('auth:api');
```

> [!WARNING]
> إذا كنت تستخدم [منح بيانات اعتماد العميل](#client-credentials-grant)، فعليك استخدام [البرمجية الوسيطة `Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner`](#client-credentials-grant) لحماية مساراتك بدلًا من البرمجية الوسيطة `auth:api`.

<a name="multiple-authentication-guards"></a>
#### حرّاس مصادقة متعددون

إذا كان تطبيقك يصادق أنواعًا مختلفة من المستخدمين قد تستخدم نماذج Eloquent مختلفة تمامًا، فستحتاج غالبًا إلى تعريف إعدادات حارس لكل نوع من مزوّدي المستخدمين في تطبيقك. وهذا يتيح لك حماية الطلبات الموجّهة إلى مزوّدي مستخدمين محددين. فمثلًا، بافتراض إعدادات الحارس التالية في ملف الإعدادات `config/auth.php`:

```php
'guards' => [
    'api' => [
        'driver' => 'passport',
        'provider' => 'users',
    ],

    'api-customers' => [
        'driver' => 'passport',
        'provider' => 'customers',
    ],
],
```

سيستخدم المسار التالي الحارس `api-customers`، الذي يستخدم مزوّد المستخدمين `customers`، لمصادقة الطلبات الواردة:

```php
Route::get('/customer', function () {
    // ...
})->middleware('auth:api-customers');
```

> [!NOTE]
> لمزيد من المعلومات عن استخدام عدة مزوّدي مستخدمين مع Passport، راجع [توثيق رموز الوصول الشخصية](#customizing-the-user-provider-for-pat) و[توثيق منح كلمة المرور](#customizing-the-user-provider).

<a name="passing-the-access-token"></a>
### تمرير رمز الوصول

عند استدعاء المسارات التي يحميها Passport، يجب أن يحدد مستهلكو واجهة API في تطبيقك رمز الوصول بوصفه رمز `Bearer` في ترويسة `Authorization` لطلبهم. فمثلًا، عند استخدام الواجهة الساكنة (facade) المسمّاة `Http`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::withHeaders([
    'Accept' => 'application/json',
    'Authorization' => "Bearer $accessToken",
])->get('https://passport-app.test/api/user');

return $response->json();
```

<a name="token-scopes"></a>
## نطاقات الرموز

تتيح النطاقات (scopes) لعملاء API طلب مجموعة محددة من الصلاحيات عند طلب التفويض بالوصول إلى حساب. فمثلًا، إذا كنت تبني تطبيق تجارة إلكترونية، فلن يحتاج جميع مستهلكي API إلى القدرة على تقديم طلبات الشراء. وبدلًا من ذلك، يمكنك السماح للمستهلكين بطلب التفويض بالوصول إلى حالات شحن طلبات الشراء فقط. وبعبارة أخرى، تتيح النطاقات لمستخدمي تطبيقك تقييد الإجراءات التي يمكن لتطبيق طرف ثالث تنفيذها نيابةً عنهم.

<a name="defining-scopes"></a>
### تعريف النطاقات

يمكنك تعريف نطاقات واجهة API الخاصة بك باستخدام التابع `Passport::tokensCan` في التابع `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك. يقبل التابع `tokensCan` مصفوفة من أسماء النطاقات وأوصافها. ويمكن أن يكون وصف النطاق أي نص تريده، وسيُعرض للمستخدمين في شاشة الموافقة على التفويض:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::tokensCan([
        'user:read' => 'Retrieve the user info',
        'orders:create' => 'Place orders',
        'orders:read:status' => 'Check order status',
    ]);
}
```

<a name="default-scope"></a>
### النطاق الافتراضي

إذا لم يطلب العميل أي نطاقات محددة، فيمكنك ضبط خادم Passport ليلحق نطاقات افتراضية بالرمز باستخدام التابع `defaultScopes`. وينبغي عادةً أن تستدعي هذا التابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Laravel\Passport\Passport;

Passport::tokensCan([
    'user:read' => 'Retrieve the user info',
    'orders:create' => 'Place orders',
    'orders:read:status' => 'Check order status',
]);

Passport::defaultScopes([
    'user:read',
    'orders:create',
]);
```

<a name="assigning-scopes-to-tokens"></a>
### إسناد النطاقات إلى الرموز

<a name="when-requesting-authorization-codes"></a>
#### عند طلب رموز التفويض

عند طلب رمز وصول باستخدام منح رمز التفويض، يجب على المستهلكين تحديد النطاقات التي يريدونها في معامل سلسلة الاستعلام `scope`. ويجب أن يكون المعامل `scope` قائمة نطاقات مفصولة بمسافات:

```php
Route::get('/redirect', function () {
    $query = http_build_query([
        'client_id' => 'your-client-id',
        'redirect_uri' => 'https://third-party-app.com/callback',
        'response_type' => 'code',
        'scope' => 'user:read orders:create',
    ]);

    return redirect('https://passport-app.test/oauth/authorize?'.$query);
});
```

<a name="when-issuing-personal-access-tokens"></a>
#### عند إصدار رموز الوصول الشخصية

إذا كنت تصدر رموز وصول شخصية باستخدام التابع `createToken` في النموذج `App\Models\User`، فيمكنك تمرير مصفوفة النطاقات المطلوبة وسيطًا ثانيًا إلى التابع:

```php
$token = $user->createToken('My Token', ['orders:create'])->accessToken;
```

<a name="checking-scopes"></a>
### فحص النطاقات

يتضمن Passport برمجيتين وسيطتين يمكن استخدامهما للتحقق من أن الطلب الوارد مصادَق عليه برمز مُنح نطاقًا معيّنًا.

<a name="check-for-all-scopes"></a>
#### التحقق من وجود جميع النطاقات

يمكن إسناد البرمجية الوسيطة `Laravel\Passport\Http\Middleware\CheckToken` إلى مسار للتحقق من أن رمز الوصول في الطلب الوارد يملك جميع النطاقات المذكورة:

```php
use Laravel\Passport\Http\Middleware\CheckToken;

Route::get('/orders', function () {
    // Access token has both "orders:read" and "orders:create" scopes...
})->middleware(['auth:api', CheckToken::using('orders:read', 'orders:create')]);
```

<a name="check-for-any-scopes"></a>
#### التحقق من وجود أي من النطاقات

يمكن إسناد البرمجية الوسيطة `Laravel\Passport\Http\Middleware\CheckTokenForAnyScope` إلى مسار للتحقق من أن رمز الوصول في الطلب الوارد يملك *نطاقًا واحدًا على الأقل* من النطاقات المذكورة:

```php
use Laravel\Passport\Http\Middleware\CheckTokenForAnyScope;

Route::get('/orders', function () {
    // Access token has either "orders:read" or "orders:create" scope...
})->middleware(['auth:api', CheckTokenForAnyScope::using('orders:read', 'orders:create')]);
```

<a name="scope-attributes"></a>
#### سمات النطاقات

إذا كان تطبيقك يستخدم [سمات البرمجية الوسيطة في المتحكّمات](/docs/{{version}}/controllers#middleware-attributes)، فيمكنك استخدام سمة PHP (attribute) المسمّاة `Laravel\Passport\Attributes\AuthorizeToken` اختصارًا مناسبًا للبرمجية الوسيطة الخاصة بالنطاقات في Passport:

```php
<?php

namespace App\Http\Controllers;

use Laravel\Passport\Attributes\AuthorizeToken;

#[AuthorizeToken('orders:read')]
#[AuthorizeToken('orders:create', only: ['store'])]
class OrderController
{
    #[AuthorizeToken(['orders:read', 'orders:create'], anyScope: true)]
    public function index()
    {
        // Access token has either "orders:read" or "orders:create" scope...
    }

    public function store()
    {
        // Access token has both "orders:read" and "orders:create" scopes...
    }
}
```

افتراضيًا، تتطلب السمة `AuthorizeToken` جميع النطاقات المعطاة. وإذا مررت `anyScope: true`، فسيُفوَّض الطلب عندما يملك الرمز نطاقًا واحدًا على الأقل من النطاقات المعطاة.

<a name="checking-scopes-on-a-token-instance"></a>
#### فحص النطاقات على نسخة رمز

بعد أن يدخل تطبيقك طلبٌ مصادَق عليه برمز وصول، يظل بإمكانك التحقق مما إذا كان الرمز يملك نطاقًا معيّنًا باستخدام التابع `tokenCan` في نسخة `App\Models\User` المصادَق عليها:

```php
use Illuminate\Http\Request;

Route::get('/orders', function (Request $request) {
    if ($request->user()->tokenCan('orders:create')) {
        // ...
    }
});
```

<a name="additional-scope-methods"></a>
#### توابع إضافية للنطاقات

يُرجع التابع `scopeIds` مصفوفة بجميع المعرّفات / الأسماء المعرَّفة:

```php
use Laravel\Passport\Passport;

Passport::scopeIds();
```

ويُرجع التابع `scopes` مصفوفة بجميع النطاقات المعرَّفة على هيئة نسخ من `Laravel\Passport\Scope`:

```php
Passport::scopes();
```

ويُرجع التابع `scopesFor` مصفوفة من نسخ `Laravel\Passport\Scope` المطابقة للمعرّفات / الأسماء المعطاة:

```php
Passport::scopesFor(['user:read', 'orders:create']);
```

ويمكنك معرفة ما إذا كان نطاق معيّن قد عُرّف باستخدام التابع `hasScope`:

```php
Passport::hasScope('orders:create');
```

<a name="spa-authentication"></a>
## مصادقة SPA

عند بناء واجهة API، قد يكون من المفيد جدًا أن تستهلك واجهتك من تطبيق JavaScript الخاص بك. فهذا الأسلوب في تطوير واجهات API يتيح لتطبيقك استهلاك الواجهة نفسها التي تشاركها مع العالم. ويمكن أن يستهلك هذه الواجهة كلٌّ من تطبيق الويب الخاص بك وتطبيقات الجوال وتطبيقات الأطراف الثالثة وأي حزم SDK قد تنشرها على مختلف مديري الحزم.

عادةً، إذا أردت استهلاك واجهة API الخاصة بك من تطبيق JavaScript، فستحتاج إلى إرسال رمز وصول إلى التطبيق يدويًا وتمريره مع كل طلب يوجَّه إلى تطبيقك. لكن Passport يتضمن برمجية وسيطة يمكنها التعامل مع هذا نيابةً عنك. كل ما عليك فعله هو إلحاق البرمجية الوسيطة `CreateFreshApiToken` بمجموعة البرمجيات الوسيطة `web` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use Laravel\Passport\Http\Middleware\CreateFreshApiToken;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [
        CreateFreshApiToken::class,
    ]);
})
```

> [!WARNING]
> يجب أن تتأكد من أن البرمجية الوسيطة `CreateFreshApiToken` هي آخر برمجية وسيطة مذكورة في مكدّس البرمجيات الوسيطة لديك.

ستُلحق هذه البرمجية الوسيطة ملف تعريف ارتباط (cookie) باسم `laravel_token` باستجاباتك الصادرة. يحتوي هذا الملف على JWT مشفّر يستخدمه Passport لمصادقة طلبات API الواردة من تطبيق JavaScript الخاص بك. وتساوي مدة صلاحية JWT قيمة الإعداد `session.lifetime` لديك. والآن، بما أن المتصفح سيرسل ملف تعريف الارتباط تلقائيًا مع جميع الطلبات اللاحقة، فيمكنك إرسال طلبات إلى واجهة API الخاصة بتطبيقك دون تمرير رمز وصول صراحةً:

```js
axios.get('/api/user')
    .then(response => {
        console.log(response.data);
    });
```

<a name="customizing-the-cookie-name"></a>
#### تخصيص اسم ملف تعريف الارتباط

إذا لزم الأمر، يمكنك تخصيص اسم ملف تعريف الارتباط `laravel_token` باستخدام التابع `Passport::cookie`. وينبغي عادةً استدعاء هذا التابع من التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::cookie('custom_name');
}
```

<a name="csrf-protection"></a>
#### الحماية من CSRF

عند استخدام هذه الطريقة في المصادقة، ستحتاج إلى التأكد من تضمين ترويسة رمز CSRF صالحة في طلباتك. تتضمن شيفرة JavaScript الأولية الافتراضية في Laravel، المضمَّنة مع التطبيق الهيكلي (skeleton) وجميع حزم البداية (starter kits)، نسخة من [Axios](https://github.com/axios/axios) تستخدم تلقائيًا قيمة ملف تعريف الارتباط المشفَّر `XSRF-TOKEN` لإرسال ترويسة `X-XSRF-TOKEN` في الطلبات ذات المصدر نفسه.

> [!NOTE]
> إذا اخترت إرسال الترويسة `X-CSRF-TOKEN` بدلًا من `X-XSRF-TOKEN`، فستحتاج إلى استخدام الرمز غير المشفَّر الذي توفّره الدالة `csrf_token()`.

<a name="events"></a>
## الأحداث

يطلق Passport أحداثًا عند إصدار رموز الوصول ورموز التجديد. ويمكنك [الاستماع إلى هذه الأحداث](/docs/{{version}}/events) لتقليم رموز وصول أخرى في قاعدة بياناتك أو إلغائها:

<div class="overflow-auto">

| اسم الحدث                                     |
| --------------------------------------------- |
| `Laravel\Passport\Events\AccessTokenCreated`  |
| `Laravel\Passport\Events\AccessTokenRevoked`  |
| `Laravel\Passport\Events\RefreshTokenCreated` |

</div>

<a name="testing"></a>
## الاختبار

يمكن استخدام التابع `actingAs` في Passport لتحديد المستخدم المصادَق عليه حاليًا ونطاقاته. الوسيط الأول الذي يُمرَّر إلى التابع `actingAs` هو نسخة المستخدم، والثاني مصفوفة النطاقات التي يجب منحها لرمز المستخدم:

```php tab=Pest
use App\Models\User;
use Laravel\Passport\Passport;

test('orders can be created', function () {
    Passport::actingAs(
        User::factory()->create(),
        ['orders:create']
    );

    $response = $this->post('/api/orders');

    $response->assertStatus(201);
});
```

```php tab=PHPUnit
use App\Models\User;
use Laravel\Passport\Passport;

public function test_orders_can_be_created(): void
{
    Passport::actingAs(
        User::factory()->create(),
        ['orders:create']
    );

    $response = $this->post('/api/orders');

    $response->assertStatus(201);
}
```

ويمكن استخدام التابع `actingAsClient` في Passport لتحديد العميل المصادَق عليه حاليًا ونطاقاته. الوسيط الأول الذي يُمرَّر إلى التابع `actingAsClient` هو نسخة العميل، والثاني مصفوفة النطاقات التي يجب منحها لرمز العميل:

```php tab=Pest
use Laravel\Passport\Client;
use Laravel\Passport\Passport;

test('servers can be retrieved', function () {
    Passport::actingAsClient(
        Client::factory()->create(),
        ['servers:read']
    );

    $response = $this->get('/api/servers');

    $response->assertStatus(200);
});
```

```php tab=PHPUnit
use Laravel\Passport\Client;
use Laravel\Passport\Passport;

public function test_servers_can_be_retrieved(): void
{
    Passport::actingAsClient(
        Client::factory()->create(),
        ['servers:read']
    );

    $response = $this->get('/api/servers');

    $response->assertStatus(200);
}
```
